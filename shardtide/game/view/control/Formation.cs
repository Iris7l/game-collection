// 拖线布阵：沿拖出的线排成横队，射程短的站前排。从左往右拖，队伍面朝画面上方；反过来拖就朝下。
using System;
using System.Collections.Generic;
using Godot;
using Rts.Core;
using GridMap = Rts.Core.GridMap;
namespace Rts.View.Control;

public sealed class Formation {
    public int[] Units = Array.Empty<int>(); public Vector2[] Slots = Array.Empty<Vector2>(); public float Facing; public int Ranks; public Vector2 A, B;
    struct M { public int Id; public float Range, R; public MoveClass Move; public Vector2 P; }
    readonly List<M> ms = new(); readonly HashSet<int> used = new();

    public bool Compute(IControlWorld w, IReadOnlyList<int> ids, Vector2 a, Vector2 b) {
        ms.Clear(); used.Clear(); A = a; B = b; float maxR = .3f;
        foreach (int id in ids) if (w.TryGet(id, out var e) && e.Is(EntFlags.Unit) && e.Rel == Relation.Own) { var t = w.TypeOf(e.Type); ms.Add(new M { Id = id, Range = e.Is(EntFlags.Support) || e.Is(EntFlags.Worker) ? 50 : t.Range, R = e.Radius, Move = t.Move, P = e.Ground }); maxR = MathF.Max(maxR, e.Radius); }
        int n = ms.Count; if (n == 0) return false; if (Units.Length != n) { Units = new int[n]; Slots = new Vector2[n]; }
        var d = b - a; float len = d.Length(); if (len < .01f) return false; d /= len; var face = new Vector2(d.Y, -d.X);   // 屏幕上从左往右拖时指向画面上方
        if (n == 1) { Units[0] = ms[0].Id; Slots[0] = Free(w.Terrain.Map, ms[0].Move, a, b); Facing = MathF.Atan2(d.Y, d.X); Ranks = 1; return true; }
        Facing = MathF.Atan2(face.Y, face.X); ms.Sort((x, y) => x.Range != y.Range ? x.Range.CompareTo(y.Range) : x.Id.CompareTo(y.Id));
        int i = 0; float depth = 0; Ranks = 0;
        while (i < n) {
            float gapR = ms[i].R; int k = 0; float width = 0; int j = i;      // 按每人的体宽装满一排，至少一人；大器与步兵混排也不重叠
            while (j < n) { float need = ms[j].R * 2 + .45f; if (k > 0 && width + need > len + .45f) break; width += need; gapR = MathF.Max(gapR, ms[j].R); j++; k++; }
            if (Ranks > 0) depth += gapR; var row = ms.GetRange(i, k); row.Sort((x, y) => { int c = x.P.Dot(d).CompareTo(y.P.Dot(d)); return c != 0 ? c : x.Id.CompareTo(y.Id); });
            float slack = k > 1 && j < n ? MathF.Max(0, len + .45f - width) / (k - 1) : k > 1 && Ranks == 0 ? MathF.Min(MathF.Max(0, len + .45f - width) / (k - 1), 3f) : 0, span = width - .45f + slack * (k - 1), x0 = (len - span) * .5f;
            foreach (var m in row) { Units[i] = m.Id; var p = a + d * (x0 + m.R) - face * depth; Slots[i] = Free(w.Terrain.Map, m.Move, p, (a + b) * .5f); x0 += m.R * 2 + .45f + slack; i++; }
            depth += gapR + .45f; Ranks++;
        }
        return true;
    }
    /// 站位落在走不到的格子上时，螺旋向外找最近的空格，不让两人抢同一点。
    Vector2 Free(GridMap m, MoveClass mv, Vector2 p, Vector2 mid) {
        int cx = Mathf.FloorToInt(p.X), cy = Mathf.FloorToInt(p.Y); if (m.In(cx, cy) && m.Passable(mv, m.Idx(cx, cy))) return p;
        for (int r = 1; r < 14; r++) { float best = 1e9f; int bi = -1; for (int y = cy - r; y <= cy + r; y++) for (int x = cx - r; x <= cx + r; x++) { if (Math.Max(Math.Abs(x - cx), Math.Abs(y - cy)) != r || !m.In(x, y)) continue; int i = m.Idx(x, y); if (used.Contains(i) || !m.Passable(mv, i)) continue; float q = new Vector2(x + .5f, y + .5f).DistanceSquaredTo(p) + .05f * new Vector2(x + .5f, y + .5f).DistanceSquaredTo(mid); if (q < best) { best = q; bi = i; } } if (bi >= 0) { used.Add(bi); return new(bi % m.W + .5f, bi / m.W + .5f); } }
        return new(Mathf.Clamp(mid.X, .5f, m.W - .5f), Mathf.Clamp(mid.Y, .5f, m.H - .5f));
    }
}
