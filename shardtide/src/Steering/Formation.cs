// Slot planning for group orders. Ranks: short range in front, long range behind; inside a rank the units keep their present
// left-right and front-back order, so nobody has to cross a comrade. Slots avoid blocked ground and stay connected to the goal.
// Runs once per order, allocates nothing after construction.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Steering;

public enum FormationMode : byte { Loose, Ranks }

public sealed class Formation {
    readonly int cap; readonly int[] ord; readonly float[] key; readonly Vector2[] pos; readonly int[] head, nextOf, seenCell, queue; readonly float[] rad; int stamp; readonly GridMap map; readonly int[] headStamp;
    public Formation(GridMap map, int capacity) { this.map = map; cap = capacity; ord = new int[cap]; key = new float[cap]; pos = new Vector2[cap]; nextOf = new int[cap]; rad = new float[cap]; int c = map.W * map.H; head = new int[c]; headStamp = new int[c]; seenCell = new int[c]; queue = new int[c]; }

    /// 0 melee, 1 short range, 2 long range, 3 siege and healers. range in metres; support = unarmed helper or deployable gun.
    public static byte RankOf(float range, bool support) => support ? (byte)3 : range < 3f ? (byte)0 : range < 5.6f ? (byte)1 : (byte)2;

    /// Free move: keep relative places; a scattered group is drawn together, a compact one keeps its shape.
    /// Ranks: rows by rank facing `dir` (zero = from the group towards the goal). width 0 = automatic (about 2.2 : 1).
    public void Plan(Agents a, ReadOnlySpan<int> units, ReadOnlySpan<byte> rank, FormationMode mode, Vector2 goal, Vector2 dir, float width, float gap, Span<Vector2> slot) {
        int n = units.Length; if (n == 0) return; Vector2 c = Vector2.Zero; float area = 0; for (int k = 0; k < n; k++) { c += a.Pos[units[k]]; float d = 2 * a.Radius[units[k]] + gap; area += d * d; } c /= n;
        Vector2 f = DetMath.Norm(dir); if (f == Vector2.Zero) f = DetMath.Norm(goal - c); if (f == Vector2.Zero) f = Vector2.UnitX;
        if (mode == FormationMode.Loose) Loose(a, units, goal, c, area, gap); else Ranks(a, units, rank, goal, c, f, width > 0 ? width : MathF.Sqrt(area * 2.2f), gap, false);
        Repair(a, units, goal, gap); for (int k = 0; k < n; k++) slot[k] = pos[k];
    }

    /// Drag a line on the ground: the front row stands on it, facing the side away from the group's present place unless `flip`.
    public void PlanLine(Agents a, ReadOnlySpan<int> units, ReadOnlySpan<byte> rank, Vector2 from, Vector2 to, bool flip, float gap, Span<Vector2> slot, out Vector2 facing) {
        int n = units.Length; Vector2 c = Vector2.Zero; for (int k = 0; k < n; k++) c += a.Pos[units[k]]; c /= Math.Max(1, n); Vector2 l = DetMath.Norm(to - from), mid = (from + to) * .5f; if (l == Vector2.Zero) l = Vector2.UnitY;
        Vector2 f = new(-l.Y, l.X); if (DetMath.Dot(f, mid - c) < 0) f = -f; if (flip) f = -f; facing = f;
        Ranks(a, units, rank, mid, c, f, MathF.Max(1f, Vector2.Distance(from, to)), gap, true); Repair(a, units, mid, gap); for (int k = 0; k < n; k++) slot[k] = pos[k];
    }

    void Ranks(Agents a, ReadOnlySpan<int> units, ReadOnlySpan<byte> rank, Vector2 goal, Vector2 c, Vector2 f, float width, float gap, bool frontOnGoal) {
        int n = units.Length; Vector2 l = new(-f.Y, f.X);
        for (int k = 0; k < n; k++) { ord[k] = k; key[k] = rank[k] * 10000f - DetMath.Dot(a.Pos[units[k]] - c, f); } Sort(0, n);
        float depth = 0, first = 0; int at = 0; bool any = false;
        while (at < n) {
            int e = at; float tot = 0; byte rk = rank[ord[at]]; while (e < n && rank[ord[e]] == rk) { tot += 2 * a.Radius[units[ord[e]]] + gap; e++; }
            int rows = Math.Max(1, (int)MathF.Ceiling(tot / width - .15f)); int b = at;
            for (int r = 0; r < rows && b < e; r++) {
                float share = tot / (rows - r), w = 0, big = 0; int s = b; while (b < e && (r == rows - 1 || b == s || w + a.Radius[units[ord[b]]] + gap * .5f <= share)) { float d = 2 * a.Radius[units[ord[b]]] + gap; w += d; big = MathF.Max(big, d); b++; }
                tot -= w; for (int k = s; k < b; k++) key[ord[k]] = DetMath.Dot(a.Pos[units[ord[k]]] - c, l); Sort(s, b);
                if (any) depth += big * .5f; else { any = true; first = 0; } float x = -w * .5f;
                for (int k = s; k < b; k++) { float d = 2 * a.Radius[units[ord[k]]] + gap; pos[ord[k]] = goal + l * (x + d * .5f) - f * depth; x += d; }
                depth += big * .5f;
            }
            at = e;
        }
        if (!frontOnGoal) for (int k = 0; k < n; k++) pos[k] += f * ((depth - first) * .5f);
    }

    void Loose(Agents a, ReadOnlySpan<int> units, Vector2 goal, Vector2 c, float area, float gap) {
        int n = units.Length; float spread = 0; for (int k = 0; k < n; k++) spread += Vector2.DistanceSquared(a.Pos[units[k]], c); spread = MathF.Sqrt(spread / n); float ideal = MathF.Sqrt(area * .42f) * .7072f, s = spread > ideal * 1.35f ? ideal * 1.1f / spread : 1f;
        for (int k = 0; k < n; k++) { pos[k] = goal + (a.Pos[units[k]] - c) * s; ord[k] = k; }
        for (int it = 0; it < 24; it++) {   // push overlapping places apart; sweep along x keeps it near-linear
            for (int k = 0; k < n; k++) key[ord[k]] = pos[ord[k]].X; if (it % 4 == 0) Sort(0, n); float worst = 0;
            for (int x = 0; x < n; x++) for (int y = x + 1; y < n; y++) {
                int i = ord[x], j = ord[y]; float R = a.Radius[units[i]] + a.Radius[units[j]] + gap; if (pos[j].X - pos[i].X > 3.4f) break; Vector2 d = pos[j] - pos[i]; float dd = d.LengthSquared(); if (dd >= R * R) continue;
                float len = MathF.Sqrt(dd); if (len < 1e-3f) { d = new Vector2((i & 1) == 0 ? 1 : 0, (i & 1) == 0 ? 0 : 1); len = 1; dd = 0; } float o = (R - (dd == 0 ? 0 : len)) * .5f; worst = MathF.Max(worst, o); d *= o / len; pos[i] -= d; pos[j] += d;
            }
            if (worst < .02f) break;
        }
    }

    // move slots off blocked ground, keep them connected to the goal and apart from each other
    void Repair(Agents a, ReadOnlySpan<int> units, Vector2 goal, float gap) {
        int n = units.Length; int occ = ++stamp; int mask = 0; for (int k = 0; k < n; k++) mask |= 1 << (int)a.Move[units[k]];
        for (int mc = 0; mc < 5; mc++) {
            if ((mask >> mc & 1) == 0) continue; MoveClass m = (MoveClass)mc; int st = ++stamp; float reach = 0; for (int k = 0; k < n; k++) reach = MathF.Max(reach, Vector2.Distance(pos[k], goal)); Flood(m, goal, reach + 8f, st);
            for (int pass = 0; pass < 2; pass++) for (int k = 0; k < n; k++) {
                if (a.Move[units[k]] != m) continue; float r = a.Radius[units[k]]; bool good = Fits(m, pos[k], r, st);
                if (pass == 0) { if (good) Put(k, r, occ); continue; }
                if (good) continue;
                Vector2 at = pos[k], best = goal; float bd = 1e9f; Vector2 toGoal = DetMath.Norm(goal - at);
                for (int ring = 1; ring <= 40 && bd > 1e8f; ring++) { float R = ring * .5f; int cnt = Math.Min(48, 6 * ring); for (int q = 0; q < cnt; q++) { Vector2 p = at + DetMath.Dir(DetMath.TwoPi * q / cnt - DetMath.Pi) * R; if (!Fits(m, p, r, st) || !Alone(p, r + gap * .5f, occ)) continue; float d = R - .15f * DetMath.Dot(p - at, toGoal); if (d < bd) { bd = d; best = p; } } }
                pos[k] = best; Put(k, r, occ);
            }
        }
    }
    void Flood(MoveClass m, Vector2 goal, float reach, int st) {
        int s = map.CellOf(goal), W = map.W; if (!map.Passable(m, s)) { float bd = 1e9f; int b = -1, cx = s % W, cy = s / W; for (int y = Math.Max(0, cy - 12); y <= Math.Min(map.H - 1, cy + 12); y++) for (int x = Math.Max(0, cx - 12); x <= Math.Min(W - 1, cx + 12); x++) if (map.Passable(m, y * W + x)) { float d = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (d < bd) { bd = d; b = y * W + x; } } if (b < 0) return; s = b; }
        int h = 0, t = 0; queue[t++] = s; seenCell[s] = st; float rr = reach * reach;
        while (h < t) { int c = queue[h++], x = c % W, y = c / W; for (int d = 0; d < 4; d++) { int X = x + (d == 0 ? 1 : d == 1 ? -1 : 0), Y = y + (d == 2 ? 1 : d == 3 ? -1 : 0); if (!map.In(X, Y)) continue; int e = Y * W + X; if (seenCell[e] == st || !map.Passable(m, e)) continue; float ddx = X + .5f - goal.X, ddy = Y + .5f - goal.Y; if (ddx * ddx + ddy * ddy > rr) continue; seenCell[e] = st; queue[t++] = e; } }
    }
    bool Fits(MoveClass m, Vector2 p, float r, int st) {
        if (p.X < r || p.Y < r || p.X > map.W - r || p.Y > map.H - r || seenCell[map.CellOf(p)] != st) return false; int x0 = (int)(p.X - r), x1 = (int)(p.X + r), y0 = (int)(p.Y - r), y1 = (int)(p.Y + r);
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { if ((uint)x >= (uint)map.W || (uint)y >= (uint)map.H) return false; if (map.Passable(m, y * map.W + x)) continue; float qx = Math.Clamp(p.X, x, x + 1f) - p.X, qy = Math.Clamp(p.Y, y, y + 1f) - p.Y; if (qx * qx + qy * qy < r * r) return false; }
        return true;
    }
    void Put(int k, float r, int occ) { int c = map.CellOf(pos[k]); if (headStamp[c] != occ) { headStamp[c] = occ; head[c] = -1; } nextOf[k] = head[c]; head[c] = k; rad[k] = r; }
    bool Alone(Vector2 p, float r, int occ) {
        float R = r + 1.5f; int x0 = Math.Max(0, (int)(p.X - R)), x1 = Math.Min(map.W - 1, (int)(p.X + R)), y0 = Math.Max(0, (int)(p.Y - R)), y1 = Math.Min(map.H - 1, (int)(p.Y + R));
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { int c = y * map.W + x; if (headStamp[c] != occ) continue; for (int k = head[c]; k >= 0; k = nextOf[k]) { float m = r + rad[k]; if (Vector2.DistanceSquared(p, pos[k]) < m * m) return false; } }
        return true;
    }
    // heap sort of ord[s..e) by key, ties by index: deterministic and allocation-free
    void Sort(int s, int e) { int n = e - s; for (int i = n / 2 - 1; i >= 0; i--) Sift(s, i, n); for (int i = n - 1; i > 0; i--) { (ord[s], ord[s + i]) = (ord[s + i], ord[s]); Sift(s, 0, i); } }
    void Sift(int s, int i, int n) { while (true) { int c = 2 * i + 1; if (c >= n) return; if (c + 1 < n && Less(ord[s + c], ord[s + c + 1])) c++; if (!Less(ord[s + i], ord[s + c])) return; (ord[s + i], ord[s + c]) = (ord[s + c], ord[s + i]); i = c; } }
    bool Less(int x, int y) => key[x] < key[y] || (key[x] == key[y] && x < y);
}
