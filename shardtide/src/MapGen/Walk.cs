// Travel times. Sixteen-direction shortest paths with a bucket queue; integer costs (100 = one metre), so every machine agrees.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public sealed class Walk {
    public const int Far = int.MaxValue / 4; public const float LightSpeed = 3.5f, HeavySpeed = 2.6f, AmphSpeed = 3.6f;
    readonly int W, H, n; readonly MapData m; readonly bool[] solid; readonly int[] head = new int[1024]; int[] next, item; int used; readonly byte[] mul;
    static readonly int[] DX = { 1, 0, -1, 0, 1, -1, -1, 1, 2, 1, -1, -2, -2, -1, 1, 2 }, DY = { 0, 1, 0, -1, 1, 1, -1, -1, 1, 2, 2, 1, -1, -2, -2, -1 }, DC = { 100, 100, 100, 100, 141, 141, 141, 141, 224, 224, 224, 224, 224, 224, 224, 224 };
    public Walk(MapData map) {
        m = map; W = m.W; H = m.H; n = W * H; solid = new bool[n]; mul = new byte[n]; next = new int[n * 6]; item = new int[n * 6];
        for (int i = 0; i < n; i++) solid[i] = m.Solid(i);
        foreach (var o in m.Objects) for (int y = o.Y; y < o.Y + o.H; y++) for (int x = o.X; x < o.X + o.W; x++) if (m.In(x, y)) solid[y * W + x] = true;
    }
    public static float Speed(MoveClass c) => c == MoveClass.Heavy ? HeavySpeed : c == MoveClass.Amphibious ? AmphSpeed : LightSpeed;
    public bool SolidAt(int i) => solid[i];
    /// Percent of normal cost, 0 = closed. The walking rules of rules.json "tide".
    public int Mult(int i, MoveClass c, float level) {
        if (solid[i]) return 0; if (c == MoveClass.Amphibious || c == MoveClass.Air) return 100; float d = level - m.Height[i];
        if (c == MoveClass.Naval) return d > .5f ? 100 : 0;
        if (d > .5f) return 0; if (d > 0) return c == MoveClass.Heavy ? 0 : 143; return c == MoveClass.Heavy && m.Height[i] < 2f ? 125 : 100;
    }
    public void Prepare(MoveClass c, float level) { for (int i = 0; i < n; i++) mul[i] = (byte)Mult(i, c, level); }
    public bool Open(int i) => mul[i] != 0;
    /// Shortest distance from every source to every cell. `penalty` (percent extra, may be null) discourages cells, e.g. those of an earlier route.
    public void Run(ReadOnlySpan<int> sources, int[] dist, int[] from = null, int[] penalty = null) {
        Array.Fill(dist, Far); if (from != null) Array.Fill(from, -1); Array.Fill(head, -1); used = 0; int pending = 0;
        foreach (int s in sources) if (mul[s] != 0) { dist[s] = 0; Push(0, s); pending++; }
        for (int d = 0; pending > 0; d++) {
            int slot = d & 1023;
            while (head[slot] >= 0) {
                int e = head[slot], c = item[e]; head[slot] = next[e]; pending--; if (dist[c] != d) continue; int x = c % W, y = c / W, mc = mul[c] + (penalty == null ? 0 : penalty[c]);
                for (int k = 0; k < 16; k++) {
                    int nx = x + DX[k], ny = y + DY[k]; if ((uint)nx >= (uint)W || (uint)ny >= (uint)H) continue; int j = ny * W + nx; if (mul[j] == 0) continue;
                    if (k >= 4) {
                        if (k < 8) { if (mul[c + DX[k]] == 0 || mul[c + DY[k] * W] == 0) continue; }
                        else { int sx = Math.Sign(DX[k]), sy = Math.Sign(DY[k]); bool wide = Math.Abs(DX[k]) == 2; int a = c + (wide ? sx : sy * W), b = c + sx + sy * W; if (mul[a] == 0 || mul[b] == 0) continue; }
                    }
                    int nd = d + DC[k] * (mc + mul[j] + (penalty == null ? 0 : penalty[j])) / 200; if (nd < dist[j]) { dist[j] = nd; if (from != null) from[j] = c; Push(nd, j); pending++; }
                }
            }
        }
    }
    void Push(int d, int c) { if (used == item.Length) { Array.Resize(ref item, used * 2); Array.Resize(ref next, used * 2); } int s = d & 1023; item[used] = c; next[used] = head[s]; head[s] = used++; }
    /// Clearance: distance from each open cell to the nearest closed one (100 = one cell).
    public void Clearance(int[] outv) {
        const int A = 100, B = 141;
        for (int i = 0; i < n; i++) outv[i] = mul[i] == 0 ? 0 : Far;
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = y * W + x; if (outv[i] == 0) continue; int v = x == 0 || y == 0 ? A : Math.Min(outv[i - 1] + A, outv[i - W] + A); if (y > 0 && x > 0) v = Math.Min(v, outv[i - W - 1] + B); if (y > 0 && x < W - 1) v = Math.Min(v, outv[i - W + 1] + B); outv[i] = Math.Min(outv[i], v); }
        for (int y = H - 1; y >= 0; y--) for (int x = W - 1; x >= 0; x--) { int i = y * W + x; if (outv[i] == 0) continue; int v = x == W - 1 || y == H - 1 ? A : Math.Min(outv[i + 1] + A, outv[i + W] + A); if (y < H - 1 && x < W - 1) v = Math.Min(v, outv[i + W + 1] + B); if (y < H - 1 && x > 0) v = Math.Min(v, outv[i + W - 1] + B); outv[i] = Math.Min(outv[i], v); }
    }
    /// Nearest open cell to a point (ring search), -1 when none within r.
    public int Near(Vector2 p, int r = 8) {
        int cx = (int)p.X, cy = (int)p.Y, best = -1; float bd = 1e9f;
        for (int y = Math.Max(0, cy - r); y <= Math.Min(H - 1, cy + r); y++) for (int x = Math.Max(0, cx - r); x <= Math.Min(W - 1, cx + r); x++) { int i = y * W + x; if (mul[i] == 0) continue; float ex = x + .5f - p.X, ey = y + .5f - p.Y, d = ex * ex + ey * ey; if (d < bd) { bd = d; best = i; } }
        return best;
    }
}
