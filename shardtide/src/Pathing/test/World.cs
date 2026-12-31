using System; using System.Collections.Generic; using System.Diagnostics; using System.Numerics; using Rts.Core;
namespace Rts.Pathing.Test;

/// The tide of design/data/rules.json, plus the adapter pathing asks for.
sealed class Clock : IFloodForecast {
    public float Now; const float LowT = 90, Rise = 30, High = 90, Fall = 30, Round = 240;
    static float Lo(int n) => -.2f * n; static float Hi(int n) => 2f + .25f * n; static float Sm(float x) => x * x * (3 - 2 * x);
    public static float Level(float t) { int n = (int)(t / Round); float u = t - n * Round; if (u < LowT) return Lo(n); u -= LowT; if (u < Rise) return Lo(n) + (Hi(n) - Lo(n)) * Sm(u / Rise); u -= Rise; if (u < High) return Hi(n); u -= High; return Hi(n) + (Lo(n + 1) - Hi(n)) * Sm(u / Fall); }
    public float MaxLevelWithin(float s) { float m = MathF.Max(Level(Now), Level(Now + s)); for (int n = (int)(Now / Round); n * Round < Now + s; n++) { float a = n * Round + LowT + Rise, b = a + High; if (a <= Now + s && b >= Now) m = MathF.Max(m, Hi(n)); } return m; }
    public float SecondsUntilAbove(float h) { if (Level(Now) > h) return 0; for (int n = (int)(Now / Round); n < 60; n++) { if (Hi(n) <= h) continue; float a = MathF.Max(Now, n * Round + LowT), b = n * Round + LowT + Rise; if (b < Now) continue; if (Level(a) > h) return a - Now; for (int i = 0; i < 24; i++) { float m = (a + b) / 2; if (Level(m) > h) b = m; else a = m; } return b - Now; } return float.PositiveInfinity; }
}
sealed class World {
    public GridMap M; public Clock C = new(); public bool[] Solid; float last = float.NaN; public int LastChanged; int[] order; float[] sorted;
    public World(int w, int h) { M = new GridMap(w, h); Solid = new bool[w * h]; }
    static float Hash(int x, int y, int s) { uint h = (uint)(x * 374761393 + y * 668265263 + s * 974711); h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) & 0xFFFFFF) / (float)0x1000000; }
    static float Noise(float x, float y, int s) { int ix = (int)MathF.Floor(x), iy = (int)MathF.Floor(y); float fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); float a = Hash(ix, iy, s), b = Hash(ix + 1, iy, s), c = Hash(ix, iy + 1, s), d = Hash(ix + 1, iy + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
    /// Two plateaus (home bases), a tidal flat with creeks between them, rocks, cliffs with ramps, buildings.
    public static World Shore(int n, int seed) {
        var w = new World(n, n); var m = w.M; float k = 256f / n;
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) {
            int i = m.Idx(x, y); float u = (x + y) / (2f * n), v = (Noise(x * .06f, y * .06f, seed) - .5f) * .6f + (Noise(x * .17f, y * .17f, seed + 1) - .5f) * .3f, d = MathF.Abs(u - .5f) * 2; float h;
            if (d > .52f) h = 3.2f; else if (d > .36f) h = 2.5f + v * .5f; else h = .35f + d * 4.2f + v * 1.4f;
            float creek = MathF.Abs(Noise(x * .035f, y * .035f, seed + 2) - .5f); if (d < .36f && creek < .03f) h = -1.2f + creek * 40; m.Height[i] = h;
            bool cliff = d > .50f && d < .535f && Noise(x * .05f, y * .05f, seed + 3) < .62f, rock = Noise(x * .13f, y * .13f, seed + 4) > .80f; w.Solid[i] = cliff || rock || x == 0 || y == 0 || x == n - 1 || y == n - 1;
        }
        var r = new Rng((ulong)seed); for (int b = 0; b < 60; b++) { int s = r.Range(2, 5), x = r.Range(4, n - 8), y = r.Range(4, n - 8); if (m.Height[m.Idx(x, y)] > 3) m.Occupy(x, y, s, s, (ushort)(b + 1)); }
        w.order = new int[n * n]; w.sorted = new float[n * n]; for (int i = 0; i < n * n; i++) { w.order[i] = i; w.sorted[i] = m.Height[i]; } Array.Sort(w.sorted, w.order); w.SetTime(0); return w;
    }
    void Apply(int i, float l) { int x = i % M.W, y = i / M.W; float d = l - M.Height[i]; bool flat = M.Height[i] < 2f; var s = Solid[i]; int v = M.Version;
        M.SetCost(MoveClass.Light, x, y, s || d > .5f ? (byte)255 : d > 0 ? (byte)2 : (byte)1); M.SetCost(MoveClass.Heavy, x, y, s || d > 0 ? (byte)255 : flat ? (byte)2 : (byte)1); M.SetCost(MoveClass.Amphibious, x, y, s ? (byte)255 : (byte)1); if (M.Version != v) LastChanged++; }
    int Low(float h) { int a = 0, b = sorted.Length; while (a < b) { int q = (a + b) / 2; if (sorted[q] < h) a = q + 1; else b = q; } return a; }
    public void SetTime(float t) { C.Now = t; float l = Clock.Level(t); LastChanged = 0; if (l == last) return; if (float.IsNaN(last)) { for (int i = 0; i < order.Length; i++) Apply(i, l); last = l; return; } float lo = MathF.Min(l, last) - .5f, hi = MathF.Max(l, last); int e = Low(hi); for (int i = Low(lo); i < e; i++) Apply(order[i], l); last = l; }
}
/// Independent references: a plain heap Dijkstra, once over the same local equation, once as ordinary 8-neighbour shortest path.
static class Ref {
    public static int[] Solve(PathLayer L, IEnumerable<int> seeds, bool eight) {
        var t = new int[L.N]; Array.Fill(t, Stencil.Inf); var pq = new PriorityQueue<int, long>(); foreach (int s in seeds) if (L.WtA[s] != 0) { t[s] = 0; pq.Enqueue(s, 0); } var W = L.WtA; int sw = L.SW; int[] ax = { 1, sw, -1, -sw }; var done = new bool[L.N];
        while (pq.TryDequeue(out int n, out _)) {
            if (done[n]) continue; done[n] = true;
            for (int i = 0; i < 4; i++) for (int j = 0; j < 2; j++) {
                int m = j == 0 ? n + ax[i] : n + ax[i] + ax[(i + 1) & 3]; if (W[m] == 0 || done[m]) continue; if (j == 1 && (W[n + ax[i]] == 0 || W[n + ax[(i + 1) & 3]] == 0)) continue; int v;
                double f = Stencil.F[W[m]];
                if (eight) v = t[n] + (j == 0 ? (int)f : (int)Math.Round(f * Math.Sqrt(2)));
                else { v = Stencil.Inf; for (int q = 0; q < 4; q++) for (int o = 1; o < 4; o += 2) { int a = m + ax[q], b = m + ax[(q + o) & 3], d = a + ax[(q + o) & 3]; int A = W[a] != 0 && t[a] < Stencil.Inf ? t[a] : Stencil.Inf, D = W[a] != 0 && W[b] != 0 && W[d] != 0 ? t[d] : Stencil.Inf; if (A < Stencil.Inf || D < Stencil.Inf) v = Math.Min(v, Stencil.Step(W[m], A, D)); } }
                if (v < t[m]) { t[m] = v; pq.Enqueue(m, v); }
            }
        }
        return t;
    }
}
