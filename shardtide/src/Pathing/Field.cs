using System;
using System.Numerics;
using System.Runtime.CompilerServices;
using Rts.Core;
namespace Rts.Pathing;

/// One shared travel-time field over a PathLayer. T = working solution, Pub = what units read. Every node keeps
/// Val = one-step lookahead from its neighbours; a node with Val != T waits in the bucket queue at min(T, Val). Processing buckets in
/// ascending order therefore covers all three jobs with one loop: the first wave, extending a paused wave, and repairing after a change.
/// Everything below S is exact and published; the wave is paused there until somebody asks for more.
internal sealed unsafe class Field {
    const byte InQ = 1, Dirty = 2, Touched = 4, Seed = 8; const int NB = 8192, Inf = Stencil.Inf, Stale = 1 << 29, Mask = Stale - 1, Margin2 = 256;
    public PathLayer L; readonly PathingConfig cfg; readonly int N; readonly int* T, Val, Pub, Next, Prev, head, touched; readonly byte* Fl; readonly ulong* bm; readonly int[][] keep = new int[7][]; readonly byte[] flA; readonly ulong[] bmA;
    int baseB, cur, nTouched, queued; long cursor; bool absorbing; public int S;
    // identity and demand
    public enum Kinds : byte { Point, Cells, Evac } public Kinds Kind; public int GoalCell; public float Horizon; public int[] Cells = new int[64]; public int NCells;
    public int Refs, Order, LastUse, Pri; public bool Used, Filled, Asked; int topoSeen; int dA, dB; readonly int[] want = new int[64]; public int NWant;
    int[] seeds = new int[128]; int nSeeds; readonly int[] mainRoots = new int[16]; int nMain; readonly int[] probe = new int[32], proxyRoot = new int[32], proxySeed = new int[32]; int nProxy; int evacRow; float evacLevel;
    public long Settled, Repairs, Extensions, Absorbed;

    public Field(int n, PathingConfig c) {
        N = n; cfg = c; int*[] p = new int*[7]; for (int i = 0; i < 7; i++) { keep[i] = GC.AllocateArray<int>(i == 5 ? NB + 1 : n, pinned: true); p[i] = (int*)Unsafe.AsPointer(ref keep[i][0]); }
        T = p[0]; Val = p[1]; Pub = p[2]; Next = p[3]; Prev = p[4]; head = p[5]; touched = p[6];
        flA = GC.AllocateArray<byte>(n, pinned: true); Fl = (byte*)Unsafe.AsPointer(ref flA[0]); bmA = GC.AllocateArray<ulong>(NB / 64, pinned: true); bm = (ulong*)Unsafe.AsPointer(ref bmA[0]);
    }
    public void Bind(PathLayer l) { L = l; NWant = 0; nProxy = 0; nSeeds = 0; dA = dB = 0; Asked = false; }
    public void Reset(PathingService svc) {
        new Span<int>(T, N).Fill(Inf); new Span<int>(Val, N).Fill(Inf); new Span<int>(Pub, N).Fill(Inf); new Span<int>(head, NB + 1).Fill(-1); Array.Clear(flA); Array.Clear(bmA);
        baseB = 0; cur = 0; nTouched = queued = 0; S = 0; absorbing = false; Filled = false; cursor = L.LogEnd; nSeeds = 0;
        if (Kind == Kinds.Evac) { evacLevel = svc.Forecast.MaxLevelWithin(Horizon); evacRow = 0; for (int y = 0; y < L.H; y++) ScanEvac(svc, y); } else Reseed();
    }

    // ---- bucket queue (doubly linked lists; head nodes store ~slot in Prev) ----
    void Link(int n, int key) {
        if ((Fl[n] & InQ) != 0) Unlink(n);
        int b = (key >> Stencil.BucketShift) - baseB; if (b < 0) { Rebase(key >> Stencil.BucketShift); b = 0; }
        if (b >= NB) b = NB; else { bm[b >> 6] |= 1UL << (b & 63); if (b < cur) cur = b; }
        int h = head[b]; Next[n] = h; Prev[n] = ~b; if (h >= 0) Prev[h] = n; head[b] = n; Fl[n] |= InQ; queued++;
    }
    void Unlink(int n) {
        int p = Prev[n], x = Next[n]; if (x >= 0) Prev[x] = p;
        if (p >= 0) Next[p] = x; else { int b = ~p; head[b] = x; if (x < 0 && b < NB) bm[b >> 6] &= ~(1UL << (b & 63)); }
        Fl[n] &= unchecked((byte)~InQ); queued--;
    }
    /// Moves the window so that it starts at absolute bucket b. Rare: only for detours longer than 4 km or changes below the window.
    void Rebase(int b) {
        int chain = -1; for (int i = 0; i <= NB; i++) while (head[i] >= 0) { int n = head[i]; Unlink(n); Next[n] = chain; chain = n; }
        baseB = b; cur = NB; while (chain >= 0) { int n = chain; chain = Next[n]; Link(n, Math.Min(T[n], Val[n])); }
    }
    /// Absolute index of the lowest non-empty bucket, int.MaxValue when the queue is empty.
    int MinBucket() {
        if (queued == 0) return int.MaxValue;
        for (int w = cur >> 6; w < NB / 64; w++) { ulong v = bm[w]; if (v != 0) { cur = (w << 6) + BitOperations.TrailingZeroCount(v); return baseB + cur; } }
        int m = int.MaxValue; for (int n = head[NB]; n >= 0; n = Next[n]) m = Math.Min(m, Math.Min(T[n], Val[n])); Rebase(m >> Stencil.BucketShift); return MinBucket();
    }

    // ---- the local solver ----
    int Rhs(int n) {
        int c = L.Wt[n]; if (c == 0) return Inf; if ((Fl[n] & Seed) != 0) return 0; int sw = L.SW; byte* W = L.Wt; int best = Inf;
        int e = T[n + 1], u = T[n + sw], w = T[n - 1], d = T[n - sw]; bool oe = W[n + 1] != 0, ou = W[n + sw] != 0, ow = W[n - 1] != 0, od = W[n - sw] != 0;
        if (!oe) e = Inf; if (!ou) u = Inf; if (!ow) w = Inf; if (!od) d = Inf;                 // a node that was just blocked still holds its old value until its turn comes: never lean on it
        Quad(c, e, u, T[n + sw + 1], oe & ou && W[n + sw + 1] != 0, ref best); Quad(c, u, w, T[n + sw - 1], ou & ow && W[n + sw - 1] != 0, ref best); Quad(c, w, d, T[n - sw - 1], ow & od && W[n - sw - 1] != 0, ref best); Quad(c, d, e, T[n - sw + 1], od & oe && W[n - sw + 1] != 0, ref best);
        return best;
    }
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    static void Quad(int c, int a, int b, int d, bool open, ref int best) {
        if (a > b) a = b;                                  // Step is monotone in a, so the smaller axis value wins
        if (!open) d = Inf; if (Math.Min(a, d) + 64 >= best) return; int v = Stencil.Step(c, a, d); if (v < best) best = v;
    }
    void Recalc(int n) {
        int v = Rhs(n); Val[n] = v; Fl[n] &= unchecked((byte)~Dirty); if (v != T[n]) Link(n, Math.Min(v, T[n])); else if ((Fl[n] & InQ) != 0) Unlink(n);
    }
    /// Offers the value v of node n to its eight neighbours. raise = n is losing that value, so whoever relied on it must look again.
    void Spread(int n, int v, bool raise) {
        int sw = L.SW; byte* W = L.Wt; int lim = v + 64;
        int e = n + 1, u = n + sw, w = n - 1, d = n - sw, ue = u + 1, uw = u - 1, dw = d - 1, de = d + 1;
        int te = T[e], tu = T[u], tw = T[w], td = T[d]; bool oe = W[e] != 0, ou = W[u] != 0, ow = W[w] != 0, od = W[d] != 0; if (!oe) te = Inf; if (!ou) tu = Inf; if (!ow) tw = Inf; if (!od) td = Inf;
        if (oe && Val[e] > lim) Offer(e, Stencil.Step(W[e], v, Math.Min(W[ue] != 0 ? tu : Inf, W[de] != 0 ? td : Inf)), raise);
        if (ou && Val[u] > lim) Offer(u, Stencil.Step(W[u], v, Math.Min(W[ue] != 0 ? te : Inf, W[uw] != 0 ? tw : Inf)), raise);
        if (ow && Val[w] > lim) Offer(w, Stencil.Step(W[w], v, Math.Min(W[uw] != 0 ? tu : Inf, W[dw] != 0 ? td : Inf)), raise);
        if (od && Val[d] > lim) Offer(d, Stencil.Step(W[d], v, Math.Min(W[de] != 0 ? te : Inf, W[dw] != 0 ? tw : Inf)), raise);
        if (oe & ou && W[ue] != 0 && Val[ue] > lim) Offer(ue, Stencil.Step(W[ue], Math.Min(te, tu), v), raise);
        if (ou & ow && W[uw] != 0 && Val[uw] > lim) Offer(uw, Stencil.Step(W[uw], Math.Min(tu, tw), v), raise);
        if (ow & od && W[dw] != 0 && Val[dw] > lim) Offer(dw, Stencil.Step(W[dw], Math.Min(tw, td), v), raise);
        if (od & oe && W[de] != 0 && Val[de] > lim) Offer(de, Stencil.Step(W[de], Math.Min(td, te), v), raise);
    }
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    void Offer(int m, int cand, bool raise) {
        if (!raise) { if (cand < Val[m]) { Val[m] = cand; Link(m, Math.Min(cand, T[m])); } }
        else if (cand == Val[m] && (Fl[m] & (Dirty | Seed)) == 0) { Fl[m] |= Dirty; Link(m, Math.Min(cand, T[m])); }   // Val stays as a lower bound for the key
    }
    void SetT(int n, int v, bool live) {
        T[n] = v; if (live) { int o = Pub[n]; Pub[n] = v < Inf ? v : o < Inf ? o | Stale : Inf; } else if ((Fl[n] & Touched) == 0) { Fl[n] |= Touched; touched[nTouched++] = n; }
    }
    void Pop(int b, bool live) {
        int n = head[b - baseB]; Unlink(n); int v = Val[n]; if ((Fl[n] & Dirty) != 0) { v = Rhs(n); Val[n] = v; Fl[n] &= unchecked((byte)~Dirty); }
        int g = T[n]; if (v == g) return; int key = Math.Min(v, g); if (key >> Stencil.BucketShift > b) { Link(n, key); return; }
        if (v < g) { SetT(n, v, live); Spread(n, v, false); } else { SetT(n, Inf, live); Spread(n, g, true); if (v < Inf) Link(n, v); }
    }
    /// Publishes finished repairs. Nodes whose new value is not known yet keep the old one, marked stale: still good enough to walk by.
    void Flush() {
        int mb = MinBucket(); S = mb == int.MaxValue ? Inf : Math.Min(S, mb << Stencil.BucketShift); int k = 0;
        for (int i = 0; i < nTouched; i++) {
            int n = touched[i], t = T[n]; if (t < S || (t >= Inf && (Fl[n] & InQ) == 0)) { Pub[n] = t; Fl[n] &= unchecked((byte)~Touched); }
            else { if (Pub[n] < Inf) Pub[n] |= Stale; touched[k++] = n; }
        }
        nTouched = k; if (S == Inf) Filled = true; Repairs++;
    }

    // ---- scheduling ----
    int Limit() => dA == 0 && dB == 0 ? 0 : Math.Max(dA, dB) + cfg.DemandMargin * Stencil.Unit;
    public void RollDemand() { dB = dA; dA = 0; }
    void TrimWants() { int k = 0; for (int i = 0; i < NWant; i++) { int n = want[i], v = Pub[n]; if (L.Wt[n] != 0 && (S < Inf ? v + Margin2 > S : v >= Inf && (absorbing || cursor < L.LogEnd || queued > 0))) want[k++] = n;   // cut off so far, but the map has changed since: the answer may be different now
            else if (v < Inf) dA = Math.Max(dA, v & Mask); } NWant = k; }
    bool Changed => cursor < L.LogEnd || absorbing || (S > 0 && queued > 0 && (long)MinBucket() << Stencil.BucketShift < S);
    /// 0 = nothing to do, 1 = background fill, 2 = repair of a field in use, 3 = a unit is waiting for a first answer
    public int Priority() {
        if (NWant > 0) TrimWants(); if (NWant > 0) return 3; int lim = Limit(); if (lim > 0 && (Changed || (S < Inf && S < lim))) return 2; return !Filled && Refs > 0 ? 1 : 0;
    }
    public void Prepare(PathingService svc) {
        if (L.LogEnd - cursor > L.Log.Length - 16) { Reset(svc); svc.Stat.Resets++; }
        if (topoSeen != L.Topo && Kind != Kinds.Evac) Reseed();
    }
    /// Spends up to `budget` units, returns the number used.
    public int Run(int budget, bool fill) {
        int used = 0;
        while (used < budget) {
            if ((cursor < L.LogEnd && nTouchedIdle()) || absorbing) {
                absorbing = true; int half = 0;
                while (cursor < L.LogEnd && used < budget) {
                    int e = L.Log[(int)(cursor++ & (L.Log.Length - 1))]; if (e >= 0) { Recalc(e); half++; } else { e = ~e; Recalc(e); Recalc(e + 1); Recalc(e - 1); Recalc(e + L.SW); Recalc(e - L.SW); Recalc(e + L.SW + 1); Recalc(e + L.SW - 1); Recalc(e - L.SW + 1); Recalc(e - L.SW - 1); half += 9; }
                    Absorbed++; if (half >= 4) { used += half >> 2; half &= 3; }
                }
                if (cursor < L.LogEnd) return used; absorbing = false; used++; continue;
            }
            if (NWant > 0) TrimWants(); int mb = MinBucket(); long mk = mb == int.MaxValue ? Inf : Math.Min((long)Inf, (long)mb << Stencil.BucketShift); int lim = NWant > 0 || fill ? Inf : Limit();
            if (mk < S && mk < lim) { long to = Math.Min(S, lim); used += Drain(mb, to, budget - used, false); if (used >= budget && MinBucket() is var q && (long)q << Stencil.BucketShift < to) return used; Flush(); continue; }
            if (mk < S) { Flush(); if (mk < Inf && S >= lim) return used + 1; continue; }
            if (mb == int.MaxValue) { S = Inf; Filled = true; TrimWants(); return used + 1; }
            if (S >= lim) return used; Extensions++; S = (int)mk; used += Drain(mb, Math.Min(lim, mk + 1024), budget - used, true);
        }
        return used;
    }
    bool nTouchedIdle() => queued == 0 || S == 0 || (long)MinBucket() << Stencil.BucketShift >= S || nTouched == 0;
       int Drain(int mb, long to, int budget, bool live) {
        int used = 0; while (used < budget && mb != int.MaxValue && (long)mb << Stencil.BucketShift < to) { if (live) S = mb << Stencil.BucketShift; int slot; do { Pop(mb, live); used++; slot = mb - baseB; } while (used < budget && (uint)slot < NB && head[slot] >= 0); mb = MinBucket(); }
        Settled += used; if (live && mb != int.MaxValue) S = (int)Math.Min((long)Inf, (long)mb << Stencil.BucketShift); return used;
    }

    // ---- seeds ----
    void AddSeed(int n) { if (n < 0 || (Fl[n] & Seed) != 0) return; if (nSeeds == seeds.Length) Array.Resize(ref seeds, nSeeds * 2); Fl[n] |= Seed; seeds[nSeeds++] = n; }
    void Reseed() {
        topoSeen = L.Topo; int old = nSeeds; var prev = seeds; Span<int> tmp = old <= 512 ? stackalloc int[old] : new int[old]; for (int i = 0; i < old; i++) { tmp[i] = seeds[i]; Fl[seeds[i]] &= unchecked((byte)~Seed); }
        nSeeds = 0; nMain = 0;
        if (Kind == Kinds.Point) AddSeed(L.Nearest(GoalPos, -1));
        else { for (int i = 0; i < NCells; i++) AddSeed(L.Nearest(new Vector2(Cells[i] % L.W + .5f, Cells[i] / L.W + .5f), -1, L.K * .5f + .75f)); if (nSeeds == 0) AddSeed(L.Nearest(GoalPos, -1)); }
        for (int i = 0; i < nSeeds; i++) { int r = L.Root(seeds[i]); if (Array.IndexOf(mainRoots, r, 0, nMain) < 0 && nMain < mainRoots.Length) mainRoots[nMain++] = r; }
        int k = 0; for (int i = 0; i < nProxy; i++) { int r = L.Root(probe[i]); if (r < 0 || Array.IndexOf(mainRoots, r, 0, nMain) >= 0 || Array.IndexOf(proxyRoot, r, 0, k) >= 0) continue; int s = L.Nearest(GoalPos, r); probe[k] = probe[i]; proxyRoot[k] = r; proxySeed[k++] = s; AddSeed(s); } nProxy = k;
        for (int i = 0; i < old; i++) if ((Fl[tmp[i]] & Seed) == 0) Recalc(tmp[i]); for (int i = 0; i < nSeeds; i++) Recalc(seeds[i]);
    }
    public Vector2 GoalPos => new(GoalCell % L.W + .5f, GoalCell / L.W + .5f);
    public int MainSeed => nSeeds > 0 ? seeds[0] : -1;
    public bool IsMain(int root) { for (int i = 0; i < nMain; i++) if (mainRoots[i] == root) return true; return false; }
    /// The substitute goal for units that cannot reach the real one: the point of their own region closest to it.
    public int Proxy(int root, int node) {
        for (int i = 0; i < nProxy; i++) if (proxyRoot[i] == root) return proxySeed[i]; if (nProxy == proxyRoot.Length) return -1;
        int s = L.Nearest(GoalPos, root); probe[nProxy] = node; proxyRoot[nProxy] = root; proxySeed[nProxy++] = s; AddSeed(s); Recalc(s); return s;
    }
    public bool IsSeed(int n) => (Fl[n] & Seed) != 0;
    public void TopoCheck() { if (topoSeen != L.Topo && Kind != Kinds.Evac) Reseed(); }

    void ScanEvac(PathingService svc, int y) {
        var h = svc.Map.Height; int K = L.K, a = K == 3 ? -1 : 0, W = L.W, H = L.H; float lv = evacLevel;
        for (int x = 0; x < W; x++) {
            int n = L.Idx(x, y); bool safe = h[y * W + x] >= lv; if (safe && K > 1) for (int j = a; j < a + K && safe; j++) for (int i = a; i < a + K; i++) { int cx = x + i, cy = y + j; if (!((uint)cx < (uint)W && (uint)cy < (uint)H) || h[cy * W + cx] < lv) { safe = false; break; } }
            if (safe == ((Fl[n] & Seed) != 0)) continue; Fl[n] ^= Seed; Recalc(n);
        }
    }
    public int StepEvac(PathingService svc) {
        if (nTouched > 0 && !nTouchedIdle()) return 0; int rows = Math.Max(1, L.H / 10); if (evacRow >= L.H) { evacRow = 0; }
        if (evacRow == 0) { float lv = svc.Forecast.MaxLevelWithin(Horizon); if (lv == evacLevel) return 0; evacLevel = lv; }
        for (int i = 0; i < rows && evacRow < L.H; i++) ScanEvac(svc, evacRow++); return rows * L.W / 16;
    }

    /// 自检：低于 S 的每个节点都应当与邻居一致；返回第一个不一致的节点，没有则 -1。
    public int Verify(out int rhs) { rhs = 0; for (int y = 0; y < L.H; y++) for (int x = 0; x < L.W; x++) { int n = L.Idx(x, y); if (T[n] >= S || (Fl[n] & InQ) != 0) continue; rhs = Rhs(n); if (rhs != T[n]) return n; } return -1; }
    public string Guts() => $"queued{queued} touched{nTouched} mb{(queued > 0 ? ((long)MinBucket() << Stencil.BucketShift) / (double)Stencil.Unit : -1):0.0} lag{L.LogEnd - cursor} absorb{absorbing} limit{Limit() / (double)Stencil.Unit:0.0} dA{dA / (double)Stencil.Unit:0.0} dB{dB / (double)Stencil.Unit:0.0} changed{Changed} repairs{Repairs} ext{Extensions} settled{Settled}";
    public bool TopoStale => topoSeen != L.Topo && Kind != Kinds.Evac; public bool MidRepair => absorbing || (S > 0 && queued > 0 && nTouched > 0 && (long)MinBucket() << Stencil.BucketShift < S) || cursor < L.LogEnd;
    public bool Behind => NWant > 0 || (Changed && (absorbing || cursor < L.LogEnd || (long)MinBucket() << Stencil.BucketShift < Limit()));
    // ---- queries ----
    public bool Known(int n) { int v = Pub[n]; return v < S || (S == Inf && v < Inf); }
    public bool Settled_(int n) => Known(n) || S == Inf;
    public void Demand(int n) { Asked = true; int v = Pub[n]; if (v < S) { if (v > dA) dA = v; } else if (S < Inf || v == Inf) { if (NWant < want.Length && (NWant == 0 || want[NWant - 1] != n)) want[NWant++] = n; } }
    public int Raw(int n) { int v = Pub[n]; return v >= Inf ? Inf : v & Mask; }
    public int WorkT(int n) => T[n]; public int WorkVal(int n) => Val[n]; public int PubT(int n) => Pub[n];
    /// Direction of travel at a node, from the triangle that produced its value. False when nothing is known around it.
    public bool NodeDir(int n, out Vector2 dir) {
        dir = default; int c = L.Wt[n]; if (c == 0) return false; if ((Fl[n] & Seed) != 0) return true; int sw = L.SW; byte* W = L.Wt; int best = Inf; float bx = 0, by = 0;
        int e = Raw(n + 1), u = Raw(n + sw), w = Raw(n - 1), d = Raw(n - sw); bool oe = W[n + 1] != 0, ou = W[n + sw] != 0, ow = W[n - 1] != 0, od = W[n - sw] != 0;
        if (!oe) e = Inf; if (!ou) u = Inf; if (!ow) w = Inf; if (!od) d = Inf;
        int ue = oe & ou && W[n + sw + 1] != 0 ? Raw(n + sw + 1) : Inf, uw = ow & ou && W[n + sw - 1] != 0 ? Raw(n + sw - 1) : Inf, dw = ow & od && W[n - sw - 1] != 0 ? Raw(n - sw - 1) : Inf, de = oe & od && W[n - sw + 1] != 0 ? Raw(n - sw + 1) : Inf;
        void Tri(int a, int g, float ax, float ay, float px, float py) {
            if (Math.Min(a, g) + 64 >= best) return; int v = Stencil.Step(c, a, g); if (v >= best) return; best = v; float al, pe;
            if (a <= g) { al = 1; pe = 0; } else { int k = Math.Min(a - g, Stencil.Dm[c]); al = Stencil.H[Stencil.Off[c] + k]; pe = k; }
            bx = ax * al + px * pe; by = ay * al + py * pe;
        }
        Tri(e, ue, 1, 0, 0, 1); Tri(e, de, 1, 0, 0, -1); Tri(u, ue, 0, 1, 1, 0); Tri(u, uw, 0, 1, -1, 0); Tri(w, uw, -1, 0, 0, 1); Tri(w, dw, -1, 0, 0, -1); Tri(d, de, 0, -1, 1, 0); Tri(d, dw, 0, -1, -1, 0);
        if (best >= Inf) return false; float len = MathF.Sqrt(bx * bx + by * by); dir = new Vector2(bx / len, by / len); return true;
    }
}
