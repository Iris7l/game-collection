using System;
using System.Collections.Generic;
using System.Numerics;
using System.Runtime.CompilerServices;
using Rts.Core;
namespace Rts.Pathing;

/// Extra cost painted on top of the terrain (danger from towers, firefights). 1 unit = +1/8 of normal ground cost.
/// One overlay per player or per purpose. Change it at a low rate (a few times a second), not every tick.
public sealed class CostOverlay {
    readonly GridMap map; internal readonly byte[] Extra; internal readonly int[] ChunkVersion; internal int Version; internal readonly int Id; static int nextId;
    public CostOverlay(GridMap m) { map = m; Extra = new byte[m.W * m.H]; ChunkVersion = new int[m.ChunksX * m.ChunksY]; Id = ++nextId; }
    public byte this[int x, int y] {
        get => Extra[y * map.W + x];
        set { int i = y * map.W + x; if (Extra[i] != value) { Extra[i] = value; Version++; ChunkVersion[(y / GridMap.ChunkSize) * map.ChunksX + x / GridMap.ChunkSize]++; } }
    }
    /// Paints a disc that fades from `centre` cost to zero at the rim; keeps the larger value where discs overlap.
    public void Stamp(Vector2 c, float r, byte centre) {
        int x0 = Math.Max(0, (int)(c.X - r)), x1 = Math.Min(map.W - 1, (int)(c.X + r)), y0 = Math.Max(0, (int)(c.Y - r)), y1 = Math.Min(map.H - 1, (int)(c.Y + r));
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
            float dx = x + .5f - c.X, dy = y + .5f - c.Y, q = 1f - MathF.Sqrt(dx * dx + dy * dy) / r; if (q <= 0) continue;
            byte v = (byte)(centre * q + .5f); if (v > this[x, y]) this[x, y] = v;
        }
    }
    public void Clear() { for (int y = 0; y < map.H; y++) for (int x = 0; x < map.W; x++) this[x, y] = 0; }
}

public enum WallKind : byte { None, Wall, Gate }

/// How a request looks at the world. default(PathOptions) = neutral: every occupied cell blocks, no danger.
public struct PathOptions {
    public CostOverlay Overlay;
    /// Bit p set = gates of player p open for these units. 0 = gates are solid.
    public byte FriendlyMask;
    /// Enemy walls and gates become passable at their registered price, so a force chooses between breaking in and walking round.
    public bool BreakWalls;
}

/// Per-cell cost multiplier (1/16 units, 0 = blocked) for one movement class seen through one PathOptions.
internal sealed unsafe class CellGrid {
    public readonly MoveClass Move; public readonly PathOptions Opt; readonly PathingService svc; readonly GridMap map;
    public readonly ushort[] Mul; public readonly ulong[] Bits; public readonly int BitStride; const int Pad = 4;
    readonly int[] seen, seenOverlay, seenWall; readonly ushort[] scale; readonly byte[] rawCost; readonly ushort[] rawOcc; int seenMap = -1, seenOv = -1, seenW = -1;
    public readonly List<int> Changed = new(4096); public readonly List<bool> Toggled = new(4096);
    public CellGrid(PathingService s, GridMap m, MoveClass mv, PathOptions o) {
        svc = s; map = m; Move = mv; Opt = o; scale = s.Cfg.Scale[(int)mv]; Mul = new ushort[m.W * m.H]; BitStride = (m.W + 2 * Pad + 63) / 64 + 1; Bits = new ulong[BitStride * (m.H + 2 * Pad)];
        Array.Fill(Bits, ulong.MaxValue); int nc = m.ChunksX * m.ChunksY; seen = new int[nc]; seenOverlay = new int[nc]; seenWall = new int[nc]; rawCost = new byte[m.W * m.H]; rawOcc = new ushort[m.W * m.H];
        for (int i = 0; i < Mul.Length; i++) { rawCost[i] = m.Cost[(int)mv][i]; rawOcc[i] = m.Occupied[i]; Mul[i] = Eval(i); if (Mul[i] != 0) SetBit(i % m.W, i / m.W, false); }
        Array.Copy(m.ChunkVersion, seen, nc); if (o.Overlay != null) { Array.Copy(o.Overlay.ChunkVersion, seenOverlay, nc); seenOv = o.Overlay.Version; } Array.Copy(svc.WallChunk, seenWall, nc); seenMap = m.Version; seenW = svc.WallVersion;
    }
    ushort Eval(int i) {
        byte c = map.Cost[(int)Move][i]; if (c == GridMap.Blocked) return 0; int mul = scale[c];
        if (map.Occupied[i] > 0) {
            var k = svc.WallKinds[i]; if (k == WallKind.None) return 0; bool friend = (Opt.FriendlyMask >> svc.WallOwner[i] & 1) != 0;
            if (friend) { if (k != WallKind.Gate) return 0; } else { if (!Opt.BreakWalls) return 0; mul += svc.WallPrice[i]; }
        }
        if (Opt.Overlay != null) mul += Opt.Overlay.Extra[i] * 2;
        return (ushort)Math.Clamp(mul, 16, Stencil.MaxMul);
    }
    void SetBit(int x, int y, bool blocked) { int p = x + Pad; ref ulong w = ref Bits[(y + Pad) * BitStride + (p >> 6)]; ulong b = 1UL << (p & 63); if (blocked) w |= b; else w &= ~b; }
    /// `len` (<= 9) blocked bits of row y starting at x.
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static uint Window(ulong* row, int x, uint mask) { int p = x + Pad, w = p >> 6, s = p & 63; return (uint)((row[w] >> s) | ((row[w + 1] << 1) << (63 - s))) & mask; }
    public int RowOffset(int y) => (y + Pad) * BitStride;
    /// Compares with the last snapshot and lists the cells whose multiplier really changed. Only dirty chunks are looked at.
    public bool Update() {
        Changed.Clear(); Toggled.Clear(); var ov = Opt.Overlay;
        if (seenMap == map.Version && seenW == svc.WallVersion && (ov == null || seenOv == ov.Version)) return false;
        bool special = Opt.FriendlyMask != 0 || Opt.BreakWalls; int CS = GridMap.ChunkSize, W = map.W; var cost = map.Cost[(int)Move];
        for (int c = 0; c < seen.Length; c++) {
            bool soft = (ov != null && seenOverlay[c] != ov.ChunkVersion[c]) || (special && seenWall[c] != svc.WallChunk[c]);
            if (seen[c] == map.ChunkVersion[c] && !soft) continue;
            seen[c] = map.ChunkVersion[c]; if (ov != null) seenOverlay[c] = ov.ChunkVersion[c]; seenWall[c] = svc.WallChunk[c];
            int x0 = c % map.ChunksX * CS, y0 = c / map.ChunksX * CS, n = Math.Min(CS, W - x0), y1 = Math.Min(map.H, y0 + CS);
            for (int y = y0; y < y1; y++) {
                int r = y * W + x0;
                if (!soft && new ReadOnlySpan<byte>(cost, r, n).SequenceEqual(new ReadOnlySpan<byte>(rawCost, r, n)) && new ReadOnlySpan<ushort>(map.Occupied, r, n).SequenceEqual(new ReadOnlySpan<ushort>(rawOcc, r, n))) continue;
                for (int i = r; i < r + n; i++) {
                    if (!soft && cost[i] == rawCost[i] && map.Occupied[i] == rawOcc[i]) continue;
                    rawCost[i] = cost[i]; rawOcc[i] = map.Occupied[i]; ushort m = Eval(i), o = Mul[i]; if (m == o) continue;
                    Mul[i] = m; bool t = (m == 0) != (o == 0); if (t) SetBit(i - y * W, y, m == 0); Changed.Add(i); Toggled.Add(t);
                }
            }
        }
        seenMap = map.Version; seenW = svc.WallVersion; if (ov != null) seenOv = ov.Version; return Changed.Count > 0;
    }
}

/// Node lattice for one size tier over a CellGrid. Tier k (1, 2, 3) stands for a k x k footprint: gaps of k cells are exactly passable.
/// Tiers 1 and 3 sit on cell centres, tier 2 sits on cell corners, so a 2-wide gap is walked down its middle.
internal sealed unsafe class PathLayer {
    public readonly CellGrid Grid; public readonly int K, W, H, SW, N; public readonly float Org;   // node (x,y) sits at (x+Org, y+Org)
    public readonly byte[] WtA; public readonly byte* Wt;                                          // weight class per node, 0 = blocked
    readonly int a0; readonly int[] stamp; int epoch; readonly List<int> dirty = new(8192); readonly PathingConfig cfg;
    // change log, read by flows; ~n marks a node that switched between open and blocked
    public int[] Log = new int[1 << 17]; public long LogEnd; public int Topo;                      // Topo: bumped when connectivity may have changed
    // connected regions
    public const int CS = 16; public readonly int CX, CY; readonly byte[] lab; readonly int[] parent; readonly int[] regions; readonly bool[] chunkDirty; readonly int[] stack = new int[CS * CS];
    
    public PathLayer(CellGrid g, GridMap m, int k, PathingConfig c) {
        Grid = g; K = k; W = m.W; H = m.H; SW = W + 2; N = SW * (H + 2); Org = k == 2 ? 1f : .5f; a0 = k == 3 ? -1 : 0; cfg = c;
        WtA = GC.AllocateArray<byte>(N, pinned: true); Wt = (byte*)Unsafe.AsPointer(ref WtA[0]); stamp = new int[N];
        CX = (W + CS - 1) / CS; CY = (H + CS - 1) / CS; lab = new byte[N]; parent = new int[CX * CY << 7]; regions = new int[CX * CY]; chunkDirty = new bool[CX * CY];
        fixed (ulong* bits = g.Bits) for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) Wt[Idx(x, y)] = Eval(bits, x, y);
        for (int i = 0; i < chunkDirty.Length; i++) Relabel(i); Join();
    }
    public int Idx(int x, int y) => (y + 1) * SW + x + 1;
    public int ChunkOf(int n) { int y = n / SW - 1, x = n % SW - 1; return (y / CS) * CX + x / CS; }
    public Vector2 PosOf(int n) => new(n % SW - 1 + Org, n / SW - 1 + Org);
    byte Eval(ulong* bits, int x, int y) {
        int k = K, a = a0; uint inner = (1u << k) - 1, r1 = (1u << (k + 2)) - 1, r2 = (1u << (k + 4)) - 1; int st = Grid.BitStride;
        ulong* row = bits + Grid.RowOffset(y + a);
        for (int j = 0; j < k; j++) if (CellGrid.Window(row + j * st, x + a, inner) != 0) return 0;
        int sum = 0; var mul = Grid.Mul; for (int j = 0; j < k; j++) { int o = (y + a + j) * W + x + a; for (int i = 0; i < k; i++) sum += mul[o + i]; }
        if (k == 2) sum = (sum + 2) >> 2; else if (k == 3) sum = (sum + 4) / 9;
        uint near = 0; for (int j = -1; j <= k; j++) near |= CellGrid.Window(row + j * st, x + a - 1, r1);
        if (near != 0) sum += cfg.WallCost1;
        else { for (int j = -2; j <= k + 1; j++) near |= CellGrid.Window(row + j * st, x + a - 2, r2); if (near != 0) sum += cfg.WallCost2; }
        return Stencil.ClassOf(sum);
    }
    /// Applies Grid.Changed. Returns the number of nodes re-evaluated.
    public int Update() {
        dirty.Clear(); epoch++; bool topo = false; var ch = Grid.Changed; var tg = Grid.Toggled;
        for (int q = 0; q < ch.Count; q++) {
            int cx = ch[q] % W, cy = ch[q] / W, ring = tg[q] ? 2 : 0;
            int x0 = Math.Max(0, cx - (a0 + K - 1 + ring)), x1 = Math.Min(W - 1, cx - a0 + ring), y0 = Math.Max(0, cy - (a0 + K - 1 + ring)), y1 = Math.Min(H - 1, cy - a0 + ring);
            for (int y = y0; y <= y1; y++) { int n = Idx(x0, y); for (int x = x0; x <= x1; x++, n++) if (stamp[n] != epoch) { stamp[n] = epoch; dirty.Add(n); } }
        }
        fixed (ulong* bits = Grid.Bits) foreach (int n in dirty) {
            int x = n % SW - 1, y = n / SW - 1; byte w = Eval(bits, x, y), o = Wt[n]; if (w == o) continue; Wt[n] = w; bool tog = (w == 0) != (o == 0); Push(tog ? ~n : n);
            if (tog) { topo = true; chunkDirty[(y / CS) * CX + x / CS] = true; }
        }
        if (topo) { for (int c = 0; c < chunkDirty.Length; c++) if (chunkDirty[c]) { chunkDirty[c] = false; Relabel(c); } Join(); Topo++; }
        return dirty.Count;
    }
    void Push(int n) { Log[(int)(LogEnd & (Log.Length - 1))] = n; LogEnd++; }

    // ---- connectivity: 4-connected regions inside each 16x16 chunk, joined by union-find across chunk borders ----
    void Relabel(int c) {
        int x0 = c % CX * CS, y0 = c / CX * CS, x1 = Math.Min(W, x0 + CS) - 1, y1 = Math.Min(H, y0 + CS) - 1, count = 0;
        for (int y = y0; y <= y1; y++) Array.Clear(lab, Idx(x0, y), x1 - x0 + 1);
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
            int n = Idx(x, y); if (Wt[n] == 0 || lab[n] != 0) continue; byte l = (byte)++count; int sp = 0; stack[sp++] = n; lab[n] = l;
            while (sp > 0) {
                int m = stack[--sp], mx = m % SW - 1, my = m / SW - 1;
                if (mx > x0 && Wt[m - 1] != 0 && lab[m - 1] == 0) { lab[m - 1] = l; stack[sp++] = m - 1; }
                if (mx < x1 && Wt[m + 1] != 0 && lab[m + 1] == 0) { lab[m + 1] = l; stack[sp++] = m + 1; }
                if (my > y0 && Wt[m - SW] != 0 && lab[m - SW] == 0) { lab[m - SW] = l; stack[sp++] = m - SW; }
                if (my < y1 && Wt[m + SW] != 0 && lab[m + SW] == 0) { lab[m + SW] = l; stack[sp++] = m + SW; }
            }
        }
        regions[c] = count;
    }
    int Find(int r) { while (parent[r] != r) { parent[r] = parent[parent[r]]; r = parent[r]; } return r; }
    void Union(int a, int b) { a = Find(a); b = Find(b); if (a < b) parent[b] = a; else if (b < a) parent[a] = b; }
    void Join() {
        for (int c = 0; c < regions.Length; c++) for (int r = 0; r < regions[c]; r++) parent[(c << 7) + r] = (c << 7) + r;
        for (int c = 0; c < regions.Length; c++) {
            int cx = c % CX, cy = c / CX, x0 = cx * CS, y0 = cy * CS;
            if (cx + 1 < CX) { int n = Idx(x0 + CS - 1, y0), e = Math.Min(H, y0 + CS), last = -1; for (int y = y0; y < e; y++, n += SW) { int a = lab[n], b = lab[n + 1]; if (a == 0 || b == 0) continue; int key = a << 8 | b; if (key == last) continue; last = key; Union((c << 7) + a - 1, (c + 1 << 7) + b - 1); } }
            if (cy + 1 < CY) { int n = Idx(x0, y0 + CS - 1), e = Math.Min(W, x0 + CS), last = -1; for (int x = x0; x < e; x++, n++) { int a = lab[n], b = lab[n + SW]; if (a == 0 || b == 0) continue; int key = a << 8 | b; if (key == last) continue; last = key; Union((c << 7) + a - 1, (c + CX << 7) + b - 1); } }
        }
        for (int c = 0; c < regions.Length; c++) for (int r = 0; r < regions[c]; r++) parent[(c << 7) + r] = Find((c << 7) + r);
    }
    /// Connected component of a node, -1 when blocked. Two nodes can reach each other exactly when the values are equal.
    public int Root(int n) { int l = lab[n]; return l == 0 ? -1 : parent[(ChunkOf(n) << 7) + l - 1]; }

    /// Valid node closest to p (straight distance); root = -1 accepts any component. -1 if none.
    public int Nearest(Vector2 p, int root, float maxDist = float.MaxValue) {
        float ux = p.X - Org, uy = p.Y - Org, best = maxDist == float.MaxValue ? float.MaxValue : maxDist * maxDist; int bi = -1;
        int pcx = Math.Clamp((int)ux / CS, 0, CX - 1), pcy = Math.Clamp((int)uy / CS, 0, CY - 1), rings = Math.Max(CX, CY);
        for (int r = 0; r < rings; r++) {
            if (r > 0) { float gap = (r - 1) * CS; if (gap * gap > best) break; }
            for (int cy = Math.Max(0, pcy - r); cy <= Math.Min(CY - 1, pcy + r); cy++) for (int cx = Math.Max(0, pcx - r); cx <= Math.Min(CX - 1, pcx + r); cx++) {
                if (Math.Max(Math.Abs(cx - pcx), Math.Abs(cy - pcy)) != r) continue; int c = cy * CX + cx; bool any = false;
                for (int q = 0; q < regions[c]; q++) if (root < 0 || parent[(c << 7) + q] == root) { any = true; break; }
                if (!any) continue; int x0 = cx * CS, y0 = cy * CS, x1 = Math.Min(W, x0 + CS) - 1, y1 = Math.Min(H, y0 + CS) - 1;
                float ex = Math.Max(0, Math.Max(x0 - ux, ux - x1)), ey = Math.Max(0, Math.Max(y0 - uy, uy - y1)); if (ex * ex + ey * ey >= best) continue;
                for (int y = y0; y <= y1; y++) { float dy = y - uy; if (dy * dy >= best) continue; int n = Idx(x0, y); for (int x = x0; x <= x1; x++, n++) { int l = lab[n]; if (l == 0) continue; float dx = x - ux, d = dx * dx + dy * dy; if (d < best && (root < 0 || parent[(c << 7) + l - 1] == root)) { best = d; bi = n; } } }
            }
        }
        return bi;
    }
    /// The node a body standing at p belongs to: the closest valid one of the four around it, otherwise -1.
    public int NodeAt(Vector2 p) {
        float ux = Math.Clamp(p.X - Org, 0, W - 1.001f), uy = Math.Clamp(p.Y - Org, 0, H - 1.001f); int x = (int)ux, y = (int)uy; float fx = ux - x, fy = uy - y; int b = Idx(x, y), best = -1; float bw = -1;
        for (int q = 0; q < 4; q++) { int n = b + (q & 1) + (q >> 1) * SW; if (Wt[n] == 0) continue; float w = ((q & 1) != 0 ? fx : 1 - fx) * ((q & 2) != 0 ? fy : 1 - fy); if (w > bw) { bw = w; best = n; } }
        return best;
    }
}
