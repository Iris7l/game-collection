using System; using System.Numerics; using Rts.Core; using Rts.Vision;
namespace VisionTest;
/// Synthetic tidal map in the height bands of the design document, point-symmetric, plus wandering units.
static class World {
    public static GridMap Map(int n, ulong seed) {
        var m = new GridMap(n, n); var r = new Rng(seed); int gn = 9; var g = new float[gn * gn]; for (int i = 0; i < g.Length; i++) g[i] = r.Float();
        for (int i = 0; i < g.Length / 2; i++) { float a = (g[i] + g[g.Length - 1 - i]) / 2; g[i] = g[g.Length - 1 - i] = a; }
        float S(float u, float v) { int i = Math.Min((int)u, gn - 2), j = Math.Min((int)v, gn - 2); float fu = u - i, fv = v - j; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv); float a = g[j * gn + i] * (1 - fu) + g[j * gn + i + 1] * fu, b = g[(j + 1) * gn + i] * (1 - fu) + g[(j + 1) * gn + i + 1] * fu; return a * (1 - fv) + b * fv; }
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) {
            float v = S((float)x / (n - 1) * (gn - 1), (float)y / (n - 1) * (gn - 1));
            float h = v < .3f ? -2.5f + v * 4 : v < .56f ? .2f + (v - .3f) / .26f * 1.6f : v < .62f ? 2.4f : 3.5f;
            if (v >= .54f && v < .62f && ((x + y) / 24 % 3) == 0) h = 1.8f + (v - .54f) / .08f * 1.7f;   // ramps
            m.Height[y * n + x] = h;
        }
        for (int y = 0; y < n; y += 16) for (int x = 0; x < n; x += 16) m.Touch(x, y); return m;
    }
    public static Agents Units(GridMap m, int n, int players, ulong seed, float vmin, float vmax, int air = 0) {
        var a = new Agents(n) { Count = n }; var r = new Rng(seed); float[] sight = { 9, 9, 9, 10, 10, 11 };
        for (int i = 0; i < n; i++) { a.Alive[i] = true; a.Player[i] = (byte)(i % players); a.Pos[i] = new(r.Range(1f, m.W - 1f), r.Range(1f, m.H - 1f)); a.Sight[i] = sight[r.Range(0, 6)]; a.MaxSpeed[i] = r.Range(vmin, vmax); a.Move[i] = i < air ? MoveClass.Air : MoveClass.Light; }
        return a;
    }
    /// Units travel in squads between random goals.
    public static void Step(Agents a, GridMap m, Vector2[] goal, Rng r) {
        for (int i = 0; i < a.Count; i++) { if (!a.Alive[i]) continue; var d = goal[i] - a.Pos[i]; float l = d.Length(), s = a.MaxSpeed[i] * SimConst.Dt; if (l < 2) { goal[i] = new(r.Range(1f, m.W - 1f), r.Range(1f, m.H - 1f)); continue; } a.Pos[i] += d / l * s; }
    }
}
/// Reference written separately from the production code: for every target test every opaque cell, straight from the definition.
static class Brute {
    public static bool Sees(GridMap m, float[] blocker, int vx, int vy, int quarterR, int level, int tx, int ty) {
        long dx = tx - vx, dy = ty - vy, len = dx * dx + dy * dy; if (dx == 0 && dy == 0) return true; double rad = quarterR / 4.0; if (len > rad * rad + rad) return false; if (level == short.MaxValue) return true;
        if (Q(m.Height[ty * m.W + tx]) > level) return false;
        int x0 = Math.Min(vx, tx) - 1, x1 = Math.Max(vx, tx) + 1, y0 = Math.Min(vy, ty) - 1, y1 = Math.Max(vy, ty) + 1;
        for (int y = Math.Max(0, y0); y <= Math.Min(m.H - 1, y1); y++) for (int x = Math.Max(0, x0); x <= Math.Min(m.W - 1, x1); x++) {
            if (!High(m, blocker, x, y, level)) continue; long ox = x - vx, oy = y - vy, t = ox * dx + oy * dy; if (t <= 0 || t >= len) continue;
            if (2 * ((ox * ox + oy * oy) * len - t * t) < len) return false;                       // squared distance to the line < 1/2
        }
        if (Math.Abs(dx) == Math.Abs(dy)) { int sx = Math.Sign(dx), sy = Math.Sign(dy); for (int k = 0; k < Math.Abs(dx); k++) if (High(m, blocker, vx + sx * (k + 1), vy + sy * k, level) && High(m, blocker, vx + sx * k, vy + sy * (k + 1), level)) return false; }
        return true;
    }
    static bool High(GridMap m, float[] b, int x, int y, int level) => Q(m.Height[y * m.W + x]) + (b == null ? 0 : Q(b[y * m.W + x])) > level;
    public static int Q(float h) => (int)Math.Floor(h * 64f + .5f);
    /// Everything player p should see now, from the viewers' anchors. Returns the number of wrong cells.
    public static int Compare(VisionSystem v, GridMap m, float[] blocker, int slots, bool[][] everSeen, bool full) {
        int bad = 0; var see = new bool[v.Players][]; for (int p = 0; p < v.Players; p++) see[p] = new bool[m.W * m.H];
        for (int s = 0; s < slots; s++) { if (!v.ViewerInfo(s, out int cx, out int cy, out int q, out int lv, out int rec) || rec == 0) continue; int r = q / 4 + 2;
            for (int y = Math.Max(0, cy - r); y <= Math.Min(m.H - 1, cy + r); y++) for (int x = Math.Max(0, cx - r); x <= Math.Min(m.W - 1, cx + r); x++) { bool need = false; for (int p = 0; p < v.Players; p++) if ((rec >> p & 1) != 0 && !see[p][y * m.W + x]) need = true; if (need && Sees(m, blocker, cx, cy, q, lv, x, y)) for (int p = 0; p < v.Players; p++) if ((rec >> p & 1) != 0) see[p][y * m.W + x] = true; } }
        for (int p = 0; p < v.Players; p++) { var l = v.Layer(p); int vis = 0, exp = 0; for (int i = 0; i < l.Length; i++) { if (see[p][i]) everSeen[p][i] = true; bool okV = l[i] == 2 == see[p][i], okE = full ? l[i] != 0 == everSeen[p][i] : !everSeen[p][i] || l[i] != 0; if (!okV || !okE) bad++; if (l[i] == 2) vis++; if (l[i] != 0) exp++; } if (vis != v.VisibleCells(p) || exp != v.ExploredCells(p)) bad++; }
        return bad;
    }
}
