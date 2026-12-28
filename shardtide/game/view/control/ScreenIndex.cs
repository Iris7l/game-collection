// 屏幕空间索引：每帧把看得见的实体投影一次，点选、框选、悬停都查它，所以点到的一定是眼睛看到的。
using System;
using System.Collections.Generic;
using Godot;
namespace Rts.View.Control;

public sealed class ScreenIndex {
    struct Item { public int Id; public EntFlags F; public Relation Rel; public int Type; public Vector2 A, B; public float R, Depth; public Vector3 Lo, Hi; public bool Box; }
    Item[] items = new Item[256]; int n; Lens lens; float slopPx; readonly Dictionary<int, int> byId = new();
    public int Count => n;
    public void Rebuild(ReadOnlySpan<EntityView> es, in Lens l, float slop, Func<int, float> bodyOfBuilding = null) {
        lens = l; slopPx = slop; n = 0; byId.Clear(); if (items.Length < es.Length) items = new Item[es.Length * 2];
        foreach (ref readonly var e in es) {
            var head = e.Pos; head.Y += MathF.Max(.3f, e.Body);
            if (!l.Project(e.Pos, out var a, out float da) || !l.Project(head, out var b, out float db)) continue;
            float px = l.PxPerM(da), r = MathF.Max(e.Radius, .3f) * px * 1.12f; bool box = e.Size.X > 0; float big = box ? (e.Size.X + e.Size.Y) * .5f * px : r;
            if (MathF.Max(a.X, b.X) + big < 0 || MathF.Min(a.X, b.X) - big > l.V.X || MathF.Max(a.Y, b.Y) + big < 0 || MathF.Min(a.Y, b.Y) - big > l.V.Y) continue;
            ref var it = ref items[n]; it = new Item { Id = e.Id, F = e.Flags, Rel = e.Rel, Type = e.Type, A = a.Lerp(b, .12f), B = b, R = r, Depth = da, Box = box };
            if (box) { it.Lo = new(e.Cell.X, e.Pos.Y - .2f, e.Cell.Y); it.Hi = new(e.Cell.X + e.Size.X, e.Pos.Y + e.Body * .85f, e.Cell.Y + e.Size.Y); }
            byId[e.Id] = n++;
        }
    }
    static float SegDist(Vector2 p, Vector2 a, Vector2 b) { var d = b - a; float t = d.LengthSquared() < 1e-6f ? 0 : Mathf.Clamp((p - a).Dot(d) / d.LengthSquared(), 0, 1); return p.DistanceTo(a + d * t); }
    static float RayBox(Vector3 o, Vector3 d, Vector3 lo, Vector3 hi) {
        float t0 = 0, t1 = 1e9f;
        for (int i = 0; i < 3; i++) { float k = 1 / (MathF.Abs(d[i]) < 1e-7f ? 1e-7f : d[i]), a = (lo[i] - o[i]) * k, b = (hi[i] - o[i]) * k; if (a > b) (a, b) = (b, a); t0 = MathF.Max(t0, a); t1 = MathF.Min(t1, b); }
        return t0 <= t1 ? t0 : -1;
    }
    /// 返回实体编号，零为空。prefer 是当前命令偏爱的一方（例如攻击时偏向敌人），重叠时先选它。
    public int Pick(Vector2 s, Relation? prefer = null, Func<EntFlags, Relation, bool> accept = null) {
        int unit = 0, bld = 0; float us = 1e9f, bt = 1e9f, ut = 0; bool inside = false; var ray = lens.Ray(s); float cos = -ray.Dot(lens.Z);
        for (int i = 0; i < n; i++) {
            ref readonly var it = ref items[i]; if ((it.F & EntFlags.Untargetable) != 0 || accept != null && !accept(it.F, it.Rel)) continue;
            if (it.Box) { float t = RayBox(lens.Eye, ray, it.Lo, it.Hi); if (t >= 0) { t -= prefer == it.Rel ? 2 : 0; if (t < bt) { bt = t; bld = it.Id; } } continue; }
            if (MathF.Abs(s.X - it.A.X) > it.R + slopPx) continue; float d = SegDist(s, it.A, it.B); if (d > it.R + slopPx) continue;
            float score = d <= it.R ? d / it.R : 2 + (d - it.R) / slopPx; score += it.Depth * .02f; if ((it.F & EntFlags.Resource) != 0) score += .7f; if (prefer == it.Rel) score -= .8f;
            if (score < us) { us = score; unit = it.Id; ut = it.Depth / cos; inside = d <= it.R; }
        }
        if (unit == 0) return bld; if (bld == 0) return unit;
        return inside && ut < bt + 1.5f || !inside && ut < bt ? unit : bld;      // 站在建筑前面的兵优先；藏在建筑后面的不抢
    }
    public bool ScreenOf(int id, out Vector2 mid) { if (byId.TryGetValue(id, out int i)) { mid = (items[i].A + items[i].B) * .5f; return true; } mid = default; return false; }

    static bool SegRect(Vector2 a, Vector2 b, Rect2 r) {
        float t0 = 0, t1 = 1; var d = b - a;
        for (int k = 0; k < 2; k++) {
            float lo = r.Position[k], hi = r.Position[k] + r.Size[k];
            if (MathF.Abs(d[k]) < 1e-5f) { if (a[k] < lo || a[k] > hi) return false; continue; }
            float u = (lo - a[k]) / d[k], v = (hi - a[k]) / d[k]; if (u > v) (u, v) = (v, u); t0 = MathF.Max(t0, u); t1 = MathF.Min(t1, v); if (t0 > t1) return false;
        }
        return true;
    }
    /// 框选只取本方。有军队或工人时不取建筑。
    public void Box(Rect2 r, List<int> into, bool armyOnly) {
        into.Clear(); bool anyArmy = false, anyUnit = false; Span<Vector2> q = stackalloc Vector2[4];
        for (int pass = 0; pass < 2; pass++) for (int i = 0; i < n; i++) {
            ref readonly var it = ref items[i]; if (it.Rel != Relation.Own) continue; bool bld = (it.F & EntFlags.Building) != 0;
            if (bld != (pass == 1) || pass == 1 && anyUnit) continue; bool hit;
            if (!bld) hit = SegRect(it.A, it.B, r.Grow(it.R * .55f));
            else { var y = it.Lo.Y + .2f; for (int c = 0; c < 4; c++) lens.Project(new(c is 1 or 2 ? it.Hi.X : it.Lo.X, y, c >= 2 ? it.Hi.Z : it.Lo.Z), out q[c], out _); hit = QuadRect(q, r); }
            if (!hit) continue; into.Add(it.Id); if (!bld) { anyUnit = true; anyArmy |= (it.F & EntFlags.Worker) == 0; }
        }
        if (armyOnly && anyArmy) into.RemoveAll(id => (items[byId[id]].F & EntFlags.Worker) != 0);
    }
    static bool QuadRect(ReadOnlySpan<Vector2> q, Rect2 r) {
        Vector2 lo = q[0], hi = q[0]; for (int i = 1; i < 4; i++) { lo = lo.Min(q[i]); hi = hi.Max(q[i]); }
        if (hi.X < r.Position.X || lo.X > r.End.X || hi.Y < r.Position.Y || lo.Y > r.End.Y) return false;
        Span<Vector2> c = stackalloc Vector2[] { r.Position, new(r.End.X, r.Position.Y), r.End, new(r.Position.X, r.End.Y) };
        for (int i = 0; i < 4; i++) { var e = q[(i + 1) & 3] - q[i]; var m = new Vector2(-e.Y, e.X); float a0 = 1e9f, a1 = -1e9f, b0 = 1e9f, b1 = -1e9f; for (int k = 0; k < 4; k++) { float u = q[k].Dot(m), v = c[k].Dot(m); a0 = MathF.Min(a0, u); a1 = MathF.Max(a1, u); b0 = MathF.Min(b0, v); b1 = MathF.Max(b1, v); } if (a1 < b0 || b1 < a0) return false; }
        return true;
    }
    /// 画面里与某个类型相同的本方实体。
    public void SameType(int type, List<int> into) { into.Clear(); var full = new Rect2(0, 0, lens.V); for (int i = 0; i < n; i++) if (items[i].Rel == Relation.Own && items[i].Type == type && full.HasPoint((items[i].A + items[i].B) * .5f)) into.Add(items[i].Id); }
    public void OnScreen(Func<EntFlags, bool> f, List<int> into) { into.Clear(); var full = new Rect2(0, 0, lens.V); for (int i = 0; i < n; i++) if (items[i].Rel == Relation.Own && f(items[i].F) && full.HasPoint((items[i].A + items[i].B) * .5f)) into.Add(items[i].Id); }
}
