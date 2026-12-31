// Fog of war for the simulation. See tech/55.md for the design notes.
// One pass per tick: find viewers whose (cell, sight, owner, eye height) changed -> recompute their 64-bit window mask ->
// XOR against the mask they contributed before -> touch only the cells that really changed.
using System;
using System.IO;
using System.Numerics;
using System.Runtime.CompilerServices;
using System.Runtime.Intrinsics;
using Rts.Core;
namespace Rts.Vision;

public sealed class VisionConfig {
    public float HeightDelta = 0.8f;      // ground higher than the viewer's eye level by more than this is hidden and blocks sight (= rules.json combat.heightDelta)
    public float WaterStep = 0.25f;       // floating viewers are re-evaluated each time the water crosses a multiple of this
    public float Hysteresis = 0.1f;       // a unit must leave its cell by this much before its view moves; stops flicker from jostling
    public int Budget = 700;              // work units per tick: 1 per viewer update + 1 per 16 opaque cells examined
    public int StaticCapacity = 512;      // buildings, wards, ... (grows if exceeded)
}

public sealed unsafe class VisionSystem : IVision {
    const int R = VisionTables.MaxRadius, N = VisionTables.N, Mid = VisionTables.Mid, Pad = 32, Q = 64; const short SeesAll = short.MaxValue;
    public const float MaxSight = R - 1;
    public readonly int W, H, Players, AgentCapacity, ChunksX, ChunksY;
    readonly VisionConfig cfg; readonly VisionTables tab = VisionTables.Shared; readonly int tol;
    // terrain mirror: 1/64 m, padded by 32 cells so that windows never need clipping while reading
    readonly int pw; readonly short[] ground, wall; readonly short[] blockerH; readonly float[] seenHeight; readonly int[] seenVersion;
    readonly int bx, by; readonly short[] blockMax; int blockers; bool resync = true;
    readonly ulong[] colMask; // [cx] in-map columns of a window centred on cx
    // per player
    readonly ushort[][] count; readonly byte[][] layer; readonly int[][] chunkSeq; readonly ushort[][] chunkVisible; readonly int[][] chunkLast;
    readonly int[] recipients, explored, visibleCells; int seq;
    // viewers: [0, AgentCapacity) mirror Agents slots, the rest are static viewers
    int slots; short[] vx, vy; short[] vLevel; byte[] vq, vr, vpl; int[] vrec; bool[] on, force, inUrgent, inLazy; ulong[] vmask;
    // static viewer inputs
    bool[] sUsed; float[] sx, sy, sSight, sEye; byte[] sPlayer; int staticHigh;
    readonly Ring urgent, lazy;
    // temporary reveals
    int revN; int[] revPlayers, revX, revY, revQ, revEnd;
    float water = float.NegativeInfinity; int waterQ = int.MinValue; int tick;
    readonly ulong[] scratch = new ulong[N], partial = new ulong[N], opaque = new ulong[N];

    sealed class Ring {
        public int[] A; public int Head, Count; public Ring(int cap) { A = new int[cap]; }
        public void Push(int v) { int i = Head + Count++; if (i >= A.Length) i -= A.Length; A[i] = v; }
        public int Pop() { int v = A[Head]; if (++Head == A.Length) Head = 0; Count--; return v; }
        public void Grow(int cap) { var b = new int[cap]; int n = Count; for (int i = 0; i < n; i++) b[i] = A[(Head + i) % A.Length]; A = b; Head = 0; }
    }

    public VisionSystem(int w, int h, int players, int agentCapacity, VisionConfig config = null) {
        if (players < 1 || players > SimConst.MaxPlayers) throw new ArgumentOutOfRangeException(nameof(players));
        cfg = config ?? new VisionConfig(); W = w; H = h; Players = players; AgentCapacity = agentCapacity; tol = Quant(cfg.HeightDelta);
        ChunksX = (w + 15) >> 4; ChunksY = (h + 15) >> 4; pw = w + 2 * Pad; bx = (w + 7) >> 3; by = (h + 7) >> 3;
        ground = new short[pw * (h + 2 * Pad)]; Array.Fill(ground, short.MinValue); wall = (short[])ground.Clone(); blockerH = new short[w * h];
        seenHeight = new float[w * h]; Array.Fill(seenHeight, float.NaN); seenVersion = new int[ChunksX * ChunksY]; Array.Fill(seenVersion, -1);
        blockMax = new short[bx * by]; Array.Fill(blockMax, short.MinValue);
        colMask = new ulong[w]; for (int c = 0; c < w; c++) for (int b = 0; b < 64; b++) if ((uint)(c - Mid + b) < (uint)w) colMask[c] |= 1UL << b;
        count = new ushort[players][]; layer = new byte[players][]; chunkSeq = new int[players][]; chunkVisible = new ushort[players][]; chunkLast = new int[players][];
        recipients = new int[players]; explored = new int[players]; visibleCells = new int[players];
        for (int p = 0; p < players; p++) { count[p] = new ushort[w * h]; layer[p] = new byte[w * h]; chunkSeq[p] = new int[ChunksX * ChunksY]; chunkVisible[p] = new ushort[ChunksX * ChunksY]; chunkLast[p] = new int[ChunksX * ChunksY]; Array.Fill(chunkLast[p], -1); recipients[p] = 1 << p; }
        slots = agentCapacity + cfg.StaticCapacity; urgent = new Ring(slots); lazy = new Ring(slots); Resize(slots);
        int rc = 256; revPlayers = new int[rc]; revX = new int[rc]; revY = new int[rc]; revQ = new int[rc]; revEnd = new int[rc];
    }
    void Resize(int n) {
        Array.Resize(ref vx, n); Array.Resize(ref vy, n); Array.Resize(ref vLevel, n); Array.Resize(ref vq, n); Array.Resize(ref vr, n); Array.Resize(ref vpl, n); Array.Resize(ref vrec, n); Array.Resize(ref on, n);
        Array.Resize(ref force, n); Array.Resize(ref inUrgent, n); Array.Resize(ref inLazy, n); Array.Resize(ref vmask, n * N); int s = n - AgentCapacity;
        Array.Resize(ref sUsed, s); Array.Resize(ref sx, s); Array.Resize(ref sy, s); Array.Resize(ref sSight, s); Array.Resize(ref sEye, s); Array.Resize(ref sPlayer, s);
        urgent.Grow(n); lazy.Grow(n); slots = n;
    }
    static short Quant(float metres) => (short)Math.Clamp((int)MathF.Floor(metres * Q + .5f), -32000, 32000);
    static int QuarterRadius(float sight) { if (!(sight > 0)) return 0; if (sight > MaxSight) throw new ArgumentOutOfRangeException(nameof(sight), "sight above " + MaxSight); return (int)(sight * 4 + .5f); }

    // ───────────── queries ─────────────
    public int CurrentTick => tick;
    public byte[] Layer(int player) => layer[player];
    public byte State(int player, int cell) => layer[player][cell];
    public bool Visible(int player, Vector2 p) => layer[player][Cell(p)] == 2;
    public bool Explored(int player, Vector2 p) => layer[player][Cell(p)] != 0;
    int Cell(Vector2 p) => Math.Clamp((int)p.Y, 0, H - 1) * W + Math.Clamp((int)p.X, 0, W - 1);
    /// True when any cell of the rectangle is visible now (use for buildings: one visible corner is enough).
    public bool AnyVisible(int player, int x, int y, int w, int h) {
        var l = layer[player]; int x1 = Math.Min(W, x + w), y1 = Math.Min(H, y + h); x = Math.Max(0, x);
        for (int j = Math.Max(0, y); j < y1; j++) for (int i = x; i < x1; i++) if (l[j * W + i] == 2) return true; return false;
    }
    /// Changes whenever any cell of the 16x16 chunk changes state for this player. Compare with the value you saw last.
    public int ChunkStamp(int player, int chunk) => chunkSeq[player][chunk];
    /// Changes whenever anything changed for anybody.
    public int ChangeStamp => seq;
    /// Tick at which any cell of the chunk was last visible; the current tick while it is; -1 = never. For scouting decisions.
    public int ChunkLastSeen(int player, int chunk) => chunkVisible[player][chunk] > 0 ? tick : chunkLast[player][chunk];
    public int VisibleCells(int player) => visibleCells[player];
    public int ExploredCells(int player) => explored[player];
    /// Players who receive this player's sight (bit mask).
    public int Recipients(int player) => (uint)player < (uint)Players ? recipients[player] : 0;
    public int Pending => urgent.Count + lazy.Count; public int LastUpdates { get; private set; } public int LastWork { get; private set; }
    /// The state a viewer currently contributes; for tests and debug drawing.
    public bool ViewerInfo(int slot, out int cellX, out int cellY, out int quarterRadius, out int level, out int recipientMask) { cellX = vx[slot]; cellY = vy[slot]; quarterRadius = vq[slot]; level = vLevel[slot]; recipientMask = vrec[slot]; return on[slot]; }
    public int SlotCount => slots;

    // ───────────── inputs ─────────────
    /// Water surface in metres. Submerged ground never blocks sight; floating viewers look from the surface. Call before Tick.
    public void SetWaterLevel(float level) {
        water = level; int q = float.IsNegativeInfinity(level) ? int.MinValue : (int)MathF.Floor(level / cfg.WaterStep + 1e-3f) * Quant(cfg.WaterStep);
        if (q == waterQ) return; int hi = Math.Max(q, waterQ); waterQ = q;
        for (int s = 0; s < slots; s++) if (on[s] && vLevel[s] != SeesAll && ground[Pi(vx[s], vy[s])] < hi) QueueLazy(s);
    }
    /// Sight-blocking object standing on the ground (smoke, thicket, a wall if wanted). Cells that carry it stay visible themselves, what is behind does not. 0 removes.
    public void SetBlocker(int x, int y, int w, int h, float height) {
        short q = Quant(height); bool any = false; int x0 = Math.Max(0, x), y0 = Math.Max(0, y), x1 = Math.Min(W, x + w), y1 = Math.Min(H, y + h);
        for (int j = y0; j < y1; j++) for (int i = x0; i < x1; i++) { int c = j * W + i; if (blockerH[c] == q) continue; blockers += (q != 0 ? 1 : 0) - (blockerH[c] != 0 ? 1 : 0); blockerH[c] = q; int k = Pi(i, j); if (ground[k] != short.MinValue) wall[k] = Sat(ground[k] + q); any = true; }
        if (any) { RebuildBlocks(x0, y0, x1, y1); TouchArea(x0, y0, x1, y1); }
    }
    /// Building or other fixed viewer. `centre` may lie on a cell border (even footprints): the view is then the union over the central cells, so it stays symmetric.
    /// eyeBonus lifts the eye (metres); pass float.PositiveInfinity for a lighthouse that nothing hides from.
    public int AddStatic(int player, Vector2 centre, float sight, float eyeBonus = 0) {
        QuarterRadius(sight); int s = 0; while (s < sUsed.Length && sUsed[s]) s++; if (s == sUsed.Length) Resize(AgentCapacity + Math.Max(16, s * 2));
        sUsed[s] = true; staticHigh = Math.Max(staticHigh, s + 1); sPlayer[s] = (byte)player; sx[s] = centre.X; sy[s] = centre.Y; sSight[s] = sight; sEye[s] = eyeBonus; int v = AgentCapacity + s; force[v] = true; QueueUrgent(v); return s;
    }
    public void UpdateStatic(int handle, int player, Vector2 centre, float sight, float eyeBonus = 0) {
        if (!sUsed[handle]) throw new InvalidOperationException("vision: unknown static viewer"); QuarterRadius(sight);
        sPlayer[handle] = (byte)player; sx[handle] = centre.X; sy[handle] = centre.Y; sSight[handle] = sight; sEye[handle] = eyeBonus; force[AgentCapacity + handle] = true; QueueUrgent(AgentCapacity + handle);
    }
    public void RemoveStatic(int handle) { if (!sUsed[handle]) return; sUsed[handle] = false; Process(AgentCapacity + handle, null); }
    /// Bit mask of the players who share what `player` sees (always includes the player). For teams set it on every member.
    public void SetSharing(int player, int recipientMask) {
        recipientMask = (recipientMask | 1 << player) & ((1 << Players) - 1); if (recipients[player] == recipientMask) return; recipients[player] = recipientMask;
        for (int s = 0; s < slots; s++) if (on[s] && vpl[s] == player) { force[s] = true; QueueUrgent(s); }
    }
    /// Shows a disc regardless of height for `ticks` ticks, effective immediately. Any radius.
    public void Reveal(int player, Vector2 p, float radius, int ticks) {
        if (ticks <= 0 || !(radius >= 0) || (uint)player >= (uint)Players) return;
        if (revN == revEnd.Length) { int n = revN * 2; Array.Resize(ref revPlayers, n); Array.Resize(ref revX, n); Array.Resize(ref revY, n); Array.Resize(ref revQ, n); Array.Resize(ref revEnd, n); }
        int i = revN++; revPlayers[i] = recipients[player]; revX[i] = Math.Clamp((int)p.X, 0, W - 1); revY[i] = Math.Clamp((int)p.Y, 0, H - 1); revQ[i] = (int)(MathF.Min(radius, 4096) * 4 + .5f); revEnd[i] = tick + ticks;
        RevealDisc(i, true);
    }
    /// Marks a disc as explored without showing what is there now (map knowledge at the start, scripted hints).
    public void Explore(int player, Vector2 p, float radius) {
        int cx = Math.Clamp((int)p.X, 0, W - 1), cy = Math.Clamp((int)p.Y, 0, H - 1), q = (int)(MathF.Min(radius, 4096) * 4 + .5f), rr = q / 4 + 1; var l = layer[player];
        for (int y = Math.Max(0, cy - rr); y <= Math.Min(H - 1, cy + rr); y++) { int e = HalfWidth(y - cy, q); if (e < 0) continue; for (int x = Math.Max(0, cx - e); x <= Math.Min(W - 1, cx + e); x++) if (l[y * W + x] == 0) { l[y * W + x] = 1; explored[player]++; chunkSeq[player][(y >> 4) * ChunksX + (x >> 4)] = ++seq; } }
    }

    // ───────────── tick ─────────────
    public void Tick(Agents a, GridMap map) {
        if (map.W != W || map.H != H || a.Capacity > AgentCapacity) throw new ArgumentException("vision: map or agent capacity differs from construction");
        tick++;
        for (int i = 0; i < revN;) if (revEnd[i] < tick) { RevealDisc(i, false); revN--; revPlayers[i] = revPlayers[revN]; revX[i] = revX[revN]; revY[i] = revY[revN]; revQ[i] = revQ[revN]; revEnd[i] = revEnd[revN]; } else i++;
        SyncTerrain(map);
        // detect changed viewers
        float keep = .5f + cfg.Hysteresis; int n = AgentCapacity;
        for (int i = 0; i < n; i++) {
            bool alive = i < a.Count && a.Alive[i];
            if (!alive) { if (on[i]) QueueUrgent(i); continue; }
            if (!on[i]) { QueueUrgent(i); continue; }
            Vector2 p = a.Pos[i];
            if (MathF.Abs(p.X - vx[i] - .5f) > keep || MathF.Abs(p.Y - vy[i] - .5f) > keep || a.Player[i] != vpl[i] || QuarterRadius(a.Sight[i]) != vq[i] || (a.Move[i] == MoveClass.Air) != (vLevel[i] == SeesAll)) QueueUrgent(i);
        }
        // work through the queues; the count-based budget is deterministic. The first tick is complete so that a match starts with correct sight.
        LastUpdates = 0; LastWork = 0; int budget = tick == 1 ? int.MaxValue : cfg.Budget, firstShare = lazy.Count > 0 ? budget - budget / 4 : budget;
        while (urgent.Count > 0 && LastWork < firstShare) { int s = urgent.Pop(); inUrgent[s] = false; LastWork += Process(s, a); }
        while (lazy.Count > 0 && LastWork < budget) { int s = lazy.Pop(); inLazy[s] = false; LastWork += Process(s, a); }
        while (urgent.Count > 0 && LastWork < budget) { int s = urgent.Pop(); inUrgent[s] = false; LastWork += Process(s, a); }
    }
    void QueueUrgent(int s) { if (inUrgent[s]) return; inUrgent[s] = true; urgent.Push(s); }
    void QueueLazy(int s) { force[s] = true; if (inUrgent[s] || inLazy[s]) return; inLazy[s] = true; lazy.Push(s); }

    /// Brings one viewer up to date with its source. Returns the work spent.
    int Process(int s, Agents a) {
        bool alive; int player; float x, y, sight, eye;
        if (s < AgentCapacity) { alive = s < a.Count && a.Alive[s]; player = a.Player[s]; x = a.Pos[s].X; y = a.Pos[s].Y; sight = a.Sight[s]; eye = a.Move[s] == MoveClass.Air ? float.PositiveInfinity : 0; }
        else { int k = s - AgentCapacity; alive = sUsed[k]; player = sPlayer[k]; x = sx[k]; y = sy[k]; sight = sSight[k]; eye = sEye[k]; }
        int rec = alive && sight > 0 && (uint)player < (uint)Players ? recipients[player] : 0; int q = QuarterRadius(sight);
        int cx = Math.Clamp((int)x, 0, W - 1), cy = Math.Clamp((int)y, 0, H - 1);
        if (!alive) { force[s] = false; if (on[s]) { Commit(s, 0, vx[s], vy[s], 0, scratch); on[s] = false; LastUpdates++; } return 1; }
        // hysteresis: a unit still within reach of its old cell keeps it unless something else changed too
        if (s < AgentCapacity && on[s] && MathF.Abs(x - vx[s] - .5f) <= .5f + cfg.Hysteresis && MathF.Abs(y - vy[s] - .5f) <= .5f + cfg.Hysteresis) { cx = vx[s]; cy = vy[s]; }
        int level = float.IsPositiveInfinity(eye) ? SeesAll : Math.Min(SeesAll - 1, Math.Max(ground[Pi(cx, cy)], waterQ) + tol + Quant(eye));
        if (on[s] && !force[s] && cx == vx[s] && cy == vy[s] && level == vLevel[s] && q == vq[s] && rec == vrec[s]) { vpl[s] = (byte)player; return 0; }
        force[s] = false; int work = 1, rr = 0; Array.Clear(scratch);
        if (rec != 0) {
            rr = Math.Min(R, q / 4 + 1);
            bool twoX = false, twoY = false; if (s >= AgentCapacity) { twoX = x == cx && cx > 0; twoY = y == cy && cy > 0; }  // centre on a cell border
            if (!twoX && !twoY) work += Look(cx, cy, level, q, rr, scratch);
            else {
                for (int j = twoY ? -1 : 0; j <= 0; j++) for (int i = twoX ? -1 : 0; i <= 0; i++) {
                    int lv = level == SeesAll ? SeesAll : Math.Min(SeesAll - 1, Math.Max(ground[Pi(cx + i, cy + j)], waterQ) + tol + Quant(eye)); work += Look(cx + i, cy + j, lv, q, rr, partial);
                    for (int r = 0; r < N; r++) if (partial[r] != 0) scratch[r + j] |= i < 0 ? partial[r] >> 1 : partial[r];
                }
                rr = Math.Min(R, rr + 1);
            }
        }
        Commit(s, rec, cx, cy, rr, scratch); on[s] = true; vpl[s] = (byte)player; vq[s] = (byte)q; vLevel[s] = (short)level; LastUpdates++; return work;
    }

    /// Visibility window of one cell. Row r of `dst` is map row cy - R + r, bit b is map column cx - 31 + b.
    int Look(int cx, int cy, int level, int q, int rr, ulong[] dst) {
        Array.Clear(dst); int r0 = Math.Max(R - rr, R - cy), r1 = Math.Min(R + rr, R + H - 1 - cy); ulong cols = colMask[cx]; int disc = q * N;
        bool open = level == SeesAll;
        if (!open) { open = true; int b0 = Math.Max(0, cx - rr) >> 3, b1 = Math.Min(W - 1, cx + rr) >> 3, c1 = Math.Min(H - 1, cy + rr) >> 3; for (int j = Math.Max(0, cy - rr) >> 3; j <= c1 && open; j++) for (int i = b0; i <= b1; i++) if (blockMax[j * bx + i] > level) { open = false; break; } }
        if (open) { for (int r = r0; r <= r1; r++) dst[r] = tab.Disc[disc + r] & cols; return 0; }
        int found = 0; var limit = Vector256.Create((short)level);
        fixed (short* w0 = &wall[Pi(cx, cy) - R * pw - Mid]) fixed (short* g0 = &ground[Pi(cx, cy) - R * pw - Mid]) fixed (ulong* shadow = tab.Shadow) fixed (ulong* shade = dst) fixed (ulong* op = opaque) {
            for (int r = r0; r <= r1; r++) { ulong m = Above(w0 + r * pw, limit) & tab.Disc[disc + r] & cols; op[r] = m; }
            for (int r = r0; r <= r1; r++) {
                ulong m = op[r]; int rowBase = r * N - (Mid - R);
                while (m != 0) {
                    int o = rowBase + BitOperations.TrailingZeroCount(m); m &= m - 1; found++; int f = Math.Max(r0, tab.First[o]), l = Math.Min(r1, tab.Last[o]); ulong* t = shadow + o * N;
                    for (; f + 3 <= l; f += 4) Vector256.Store(Vector256.Load(shade + f) | Vector256.Load(t + f), shade + f);
                    for (; f <= l; f++) shade[f] |= t[f];
                }
            }
            if (found > 1) for (int d = 0; d < 4; d++) {   // corner pairs on the four exact diagonals
                int dx = (d & 1) * 2 - 1, dy = (d & 2) - 1; bool shut = false; int e = Math.Min(rr, dy < 0 ? R - r0 : r1 - R);
                for (int k = 1; k <= e; k++) { int r = R + dy * k; if (!shut) shut = (op[r - dy] >> (Mid + dx * k) & op[r] >> (Mid + dx * (k - 1)) & 1) != 0; if (shut) shade[r] |= 1UL << (Mid + dx * k); }
            }
            for (int r = r0; r <= r1; r++) { ulong hidden = blockers == 0 ? op[r] : Above(g0 + r * pw, limit); shade[r] = tab.Disc[disc + r] & cols & ~shade[r] & ~hidden; }
            shade[R] |= 1UL << Mid;
        }
        return (found + 15) >> 4;
    }
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    static ulong Above(short* p, Vector256<short> limit) {
        ulong a = Vector256.GreaterThan(Vector256.Load(p), limit).ExtractMostSignificantBits(), b = Vector256.GreaterThan(Vector256.Load(p + 16), limit).ExtractMostSignificantBits();
        ulong c = Vector256.GreaterThan(Vector256.Load(p + 32), limit).ExtractMostSignificantBits(), d = Vector256.GreaterThan(Vector256.Load(p + 48), limit).ExtractMostSignificantBits();
        return a | b << 16 | c << 32 | d << 48;
    }

    /// Replaces the contribution of a viewer. Only cells in the symmetric difference are touched.
    void Commit(int s, int rec, int cx, int cy, int rr, ulong[] nm) {
        int ox = vx[s], oy = vy[s], or = on[s] ? vr[s] : 0, oldRec = on[s] ? vrec[s] : 0; var old = new Span<ulong>(vmask, s * N, N); int sh = cx - ox;
        if (oldRec != 0 && oldRec == rec && Math.Abs(sh) <= 7 && Math.Abs(cy - oy) <= 2 * R) {
            int y0 = Math.Max(0, Math.Min(oy - or, cy - rr)), y1 = Math.Min(H - 1, Math.Max(oy + or, cy + rr));
            for (int y = y0; y <= y1; y++) {
                int ro = y - oy + R, rn = y - cy + R; ulong o = (uint)ro < N ? old[ro] : 0, m = (uint)rn < N ? nm[rn] : 0; o = sh >= 0 ? o >> sh : o << -sh; ulong diff = o ^ m; if (diff == 0) continue;
                for (int b = rec; b != 0; b &= b - 1) { int p = BitOperations.TrailingZeroCount(b); if ((diff & m) != 0) AddRow(p, y, cx - Mid, diff & m); if ((diff & o) != 0) RemoveRow(p, y, cx - Mid, diff & o); }
            }
        } else {
            for (int r = R - rr; r <= R + rr; r++) if (nm[r] != 0) for (int b = rec; b != 0; b &= b - 1) AddRow(BitOperations.TrailingZeroCount(b), cy - R + r, cx - Mid, nm[r]);
            for (int r = R - or; r <= R + or; r++) if (old[r] != 0) for (int b = oldRec; b != 0; b &= b - 1) RemoveRow(BitOperations.TrailingZeroCount(b), oy - R + r, ox - Mid, old[r]);
        }
        new Span<ulong>(nm).CopyTo(old); vx[s] = (short)cx; vy[s] = (short)cy; vr[s] = (byte)rr; vrec[s] = rec;
    }
    void AddRow(int p, int y, int x0, ulong bits) { var c = count[p]; int row = y * W + x0; while (bits != 0) { int b = BitOperations.TrailingZeroCount(bits); bits &= bits - 1; if (c[row + b]++ == 0) Show(p, x0 + b, y); } }
    void RemoveRow(int p, int y, int x0, ulong bits) { var c = count[p]; int row = y * W + x0; while (bits != 0) { int b = BitOperations.TrailingZeroCount(bits); bits &= bits - 1; if (--c[row + b] == 0) Hide(p, x0 + b, y); } }
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    void Show(int p, int x, int y) { ref byte l = ref layer[p][y * W + x]; if (l == 0) explored[p]++; l = 2; visibleCells[p]++; int k = (y >> 4) * ChunksX + (x >> 4); chunkSeq[p][k] = ++seq; chunkVisible[p][k]++; }
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    void Hide(int p, int x, int y) { layer[p][y * W + x] = 1; visibleCells[p]--; int k = (y >> 4) * ChunksX + (x >> 4); chunkSeq[p][k] = ++seq; if (--chunkVisible[p][k] == 0) chunkLast[p][k] = tick - 1; }

    static int HalfWidth(int dy, int q) { int lim = (q * q + 4 * q) / 16 - dy * dy; if (lim < 0) return -1; int e = (int)Math.Sqrt(lim); while (e * e > lim) e--; while ((e + 1) * (e + 1) <= lim) e++; return e; }
    void RevealDisc(int i, bool add) {
        int cx = revX[i], cy = revY[i], q = revQ[i], rr = q / 4 + 1;
        for (int b = revPlayers[i]; b != 0; b &= b - 1) {
            int p = BitOperations.TrailingZeroCount(b); var c = count[p];
            for (int y = Math.Max(0, cy - rr); y <= Math.Min(H - 1, cy + rr); y++) { int e = HalfWidth(y - cy, q); if (e < 0) continue; int x1 = Math.Min(W - 1, cx + e); for (int x = Math.Max(0, cx - e); x <= x1; x++) if (add) { if (c[y * W + x]++ == 0) Show(p, x, y); } else if (--c[y * W + x] == 0) Hide(p, x, y); }
        }
    }

    // ───────────── terrain ─────────────
    int Pi(int x, int y) => (y + Pad) * pw + x + Pad;
    static short Sat(int v) => (short)Math.Clamp(v, -32000, 32000);
    void SyncTerrain(GridMap map) {
        for (int k = 0; k < seenVersion.Length; k++) {
            if (!resync && map.ChunkVersion[k] == seenVersion[k]) continue; seenVersion[k] = map.ChunkVersion[k];
            int x0 = k % ChunksX * 16, y0 = k / ChunksX * 16, x1 = Math.Min(W, x0 + 16), y1 = Math.Min(H, y0 + 16); bool changed = false;
            for (int y = y0; y < y1; y++) {
                var src = new ReadOnlySpan<float>(map.Height, y * W + x0, x1 - x0); var mine = new Span<float>(seenHeight, y * W + x0, x1 - x0); if (src.SequenceEqual(mine)) continue; src.CopyTo(mine);
                for (int x = x0; x < x1; x++) { short g = Quant(map.Height[y * W + x]); int i = Pi(x, y); if (ground[i] == g) continue; ground[i] = g; wall[i] = Sat(g + blockerH[y * W + x]); changed = true; }
            }
            if (changed) { RebuildBlocks(x0, y0, x1, y1); TouchArea(x0, y0, x1, y1); }
        }
        resync = false;
    }
    void RebuildBlocks(int x0, int y0, int x1, int y1) {
        for (int j = y0 >> 3; j <= (y1 - 1) >> 3; j++) for (int i = x0 >> 3; i <= (x1 - 1) >> 3; i++) { short m = short.MinValue; for (int y = j * 8; y < Math.Min(H, j * 8 + 8); y++) for (int x = i * 8; x < Math.Min(W, i * 8 + 8); x++) m = Math.Max(m, wall[Pi(x, y)]); blockMax[j * bx + i] = m; }
    }
    void TouchArea(int x0, int y0, int x1, int y1) { for (int s = 0; s < slots; s++) if (on[s] && vx[s] + vr[s] >= x0 && vx[s] - vr[s] < x1 && vy[s] + vr[s] >= y0 && vy[s] - vr[s] < y1) QueueLazy(s); }

    // ───────────── persistence ─────────────
    /// FNV-1a over everything that influences later results. Equal checksums = equal state.
    public ulong Checksum() {
        ulong h = 14695981039346656037UL; void Mix(long v) { h = (h ^ (ulong)v) * 1099511628211UL; h ^= h >> 29; }
        Mix(tick); Mix(waterQ); for (int p = 0; p < Players; p++) { Mix(recipients[p]); foreach (var b in layer[p]) Mix(b); foreach (var c in count[p]) Mix(c); foreach (var t in chunkLast[p]) Mix(t); }
        for (int s = 0; s < slots; s++) if (on[s]) { Mix(s); Mix(vx[s]); Mix(vy[s]); Mix(vLevel[s]); Mix(vq[s]); Mix(vrec[s]); Mix(force[s] ? 1 : 0); }
        for (int i = 0; i < urgent.Count; i++) Mix(urgent.A[(urgent.Head + i) % urgent.A.Length]); for (int i = 0; i < lazy.Count; i++) Mix(lazy.A[(lazy.Head + i) % lazy.A.Length]);
        for (int i = 0; i < revN; i++) { Mix(revX[i]); Mix(revY[i]); Mix(revQ[i]); Mix(revEnd[i]); Mix(revPlayers[i]); } return h;
    }
    const int SaveVersion = 1;
    public void Save(BinaryWriter w) {
        w.Write(SaveVersion); w.Write(W); w.Write(H); w.Write(Players); w.Write(AgentCapacity); w.Write(slots); w.Write(tick); w.Write(water); w.Write(waterQ); w.Write(blockers); w.Write(staticHigh);
        foreach (var g in ground) w.Write(g); foreach (var b in blockerH) w.Write(b);
        for (int p = 0; p < Players; p++) { w.Write(recipients[p]); w.Write(layer[p]); foreach (var t in chunkLast[p]) w.Write(t); }
        for (int s = 0; s < slots; s++) { w.Write((byte)((on[s] ? 1 : 0) | (force[s] ? 2 : 0) | (inUrgent[s] ? 4 : 0) | (inLazy[s] ? 8 : 0))); if (!on[s]) continue; w.Write(vx[s]); w.Write(vy[s]); w.Write(vLevel[s]); w.Write(vq[s]); w.Write(vr[s]); w.Write(vpl[s]); w.Write(vrec[s]); for (int r = R - vr[s]; r <= R + vr[s]; r++) w.Write(vmask[s * N + r]); }
        for (int s = 0; s < sUsed.Length; s++) { w.Write(sUsed[s]); if (sUsed[s]) { w.Write(sx[s]); w.Write(sy[s]); w.Write(sSight[s]); w.Write(sEye[s]); w.Write(sPlayer[s]); } }
        foreach (var q in new[] { urgent, lazy }) { w.Write(q.Count); for (int i = 0; i < q.Count; i++) w.Write(q.A[(q.Head + i) % q.A.Length]); }
        w.Write(revN); for (int i = 0; i < revN; i++) { w.Write(revPlayers[i]); w.Write(revX[i]); w.Write(revY[i]); w.Write(revQ[i]); w.Write(revEnd[i]); }
    }
    public static VisionSystem Load(BinaryReader r, VisionConfig config = null) {
        if (r.ReadInt32() != SaveVersion) throw new InvalidDataException("vision: save version"); int w = r.ReadInt32(), h = r.ReadInt32(), pl = r.ReadInt32(), cap = r.ReadInt32(), n = r.ReadInt32();
        var v = new VisionSystem(w, h, pl, cap, config); if (n != v.slots) v.Resize(n); v.tick = r.ReadInt32(); v.water = r.ReadSingle(); v.waterQ = r.ReadInt32(); v.blockers = r.ReadInt32(); v.staticHigh = r.ReadInt32();
        for (int i = 0; i < v.ground.Length; i++) v.ground[i] = r.ReadInt16(); for (int i = 0; i < v.blockerH.Length; i++) v.blockerH[i] = r.ReadInt16();
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int i = v.Pi(x, y); v.wall[i] = v.ground[i] == short.MinValue ? short.MinValue : Sat(v.ground[i] + v.blockerH[y * w + x]); } v.RebuildBlocks(0, 0, w, h);
        for (int p = 0; p < pl; p++) { v.recipients[p] = r.ReadInt32(); v.layer[p] = r.ReadBytes(w * h); foreach (var b in v.layer[p]) if (b != 0) v.explored[p]++; for (int i = 0; i < v.chunkLast[p].Length; i++) v.chunkLast[p][i] = r.ReadInt32(); }
        for (int s = 0; s < n; s++) { int f = r.ReadByte(); v.on[s] = (f & 1) != 0; v.force[s] = (f & 2) != 0; v.inUrgent[s] = (f & 4) != 0; v.inLazy[s] = (f & 8) != 0; if (!v.on[s]) continue; v.vx[s] = r.ReadInt16(); v.vy[s] = r.ReadInt16(); v.vLevel[s] = r.ReadInt16(); v.vq[s] = r.ReadByte(); v.vr[s] = r.ReadByte(); v.vpl[s] = r.ReadByte(); v.vrec[s] = r.ReadInt32(); for (int k = R - v.vr[s]; k <= R + v.vr[s]; k++) v.vmask[s * N + k] = r.ReadUInt64(); }
        for (int s = 0; s < v.sUsed.Length; s++) { v.sUsed[s] = r.ReadBoolean(); if (v.sUsed[s]) { v.sx[s] = r.ReadSingle(); v.sy[s] = r.ReadSingle(); v.sSight[s] = r.ReadSingle(); v.sEye[s] = r.ReadSingle(); v.sPlayer[s] = r.ReadByte(); } }
        foreach (var q in new[] { v.urgent, v.lazy }) { int c = r.ReadInt32(); for (int i = 0; i < c; i++) q.Push(r.ReadInt32()); }
        int rn = r.ReadInt32(); while (v.revEnd.Length < rn) { int m = v.revEnd.Length * 2; Array.Resize(ref v.revPlayers, m); Array.Resize(ref v.revX, m); Array.Resize(ref v.revY, m); Array.Resize(ref v.revQ, m); Array.Resize(ref v.revEnd, m); }
        v.revN = rn; for (int i = 0; i < rn; i++) { v.revPlayers[i] = r.ReadInt32(); v.revX[i] = r.ReadInt32(); v.revY[i] = r.ReadInt32(); v.revQ[i] = r.ReadInt32(); v.revEnd[i] = r.ReadInt32(); }
        // counts are derived data
        for (int s = 0; s < n; s++) if (v.on[s]) for (int k = R - v.vr[s]; k <= R + v.vr[s]; k++) for (int b = v.vrec[s]; b != 0; b &= b - 1) v.Count(BitOperations.TrailingZeroCount(b), v.vy[s] - R + k, v.vx[s] - Mid, v.vmask[s * N + k]);
        for (int i = 0; i < rn; i++) for (int b = v.revPlayers[i]; b != 0; b &= b - 1) { int p = BitOperations.TrailingZeroCount(b), q = v.revQ[i], rr = q / 4 + 1; for (int y = Math.Max(0, v.revY[i] - rr); y <= Math.Min(h - 1, v.revY[i] + rr); y++) { int e = HalfWidth(y - v.revY[i], q); for (int x = Math.Max(0, v.revX[i] - e); x <= Math.Min(w - 1, v.revX[i] + e); x++) v.CountCell(p, x, y); } }
        return v;
    }
    void Count(int p, int y, int x0, ulong bits) { while (bits != 0) { int b = BitOperations.TrailingZeroCount(bits); bits &= bits - 1; CountCell(p, x0 + b, y); } }
    void CountCell(int p, int x, int y) { if (count[p][y * W + x]++ == 0) { visibleCells[p]++; int k = (y >> 4) * ChunksX + (x >> 4); chunkVisible[p][k]++; chunkSeq[p][k] = ++seq; } }
}
