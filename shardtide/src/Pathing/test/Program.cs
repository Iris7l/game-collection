using System; using System.Collections.Generic; using System.Diagnostics; using System.Linq; using System.Numerics; using Rts.Core; using Rts.Pathing; using Rts.Pathing.Test;
static class P {
    static int fails; static void Ok(bool c, string m) { if (!c) fails++; Console.WriteLine($"  [{(c ? "ok" : "FAIL")}] {m}"); }
    static double Ms(long t) => t * 1000.0 / Stopwatch.Frequency; static double Pct(List<double> l, double p) { var a = l.OrderBy(x => x).ToArray(); return a.Length == 0 ? 0 : a[(int)Math.Min(a.Length - 1, p * a.Length)]; }
    static List<int> Seeds(Field f) { var s = new List<int>(); for (int n = 0; n < f.L.N; n++) if (f.IsSeed(n)) s.Add(n); return s; }
    /// Everything the field claims to know must equal a from-scratch solution. Returns (checked, wrong).
    static (int, int) Verify(Field f) { var r = Ref.Solve(f.L, Seeds(f), false); int c = 0, w = 0; for (int n = 0; n < f.L.N; n++) { if (f.L.WtA[n] == 0) continue; int v = f.PubT(n); if (r[n] < f.S || v < f.S) { c++; if (v != r[n]) w++; } } return (c, w); }
    static Vector2 RandomOpen(PathLayer l, Rng r, int root = -1) { for (int i = 0; i < 100000; i++) { int n = l.Idx(r.Range(0, l.W), r.Range(0, l.H)); if (l.WtA[n] != 0 && (root < 0 || l.Root(n) == root)) return l.PosOf(n); } return default; }
    static int MainRoot(PathLayer l) { var d = new Dictionary<int, int>(); for (int y = 0; y < l.H; y += 3) for (int x = 0; x < l.W; x += 3) { int q = l.Root(l.Idx(x, y)); if (q >= 0) d[q] = d.GetValueOrDefault(q) + 1; } return d.OrderByDescending(p => p.Value).ThenBy(p => p.Key).First().Key; }

    static void Exact() {
        Console.WriteLine("== 1 对照逐格 Dijkstra：随机地图、三档体型、反复改路"); long checkedN = 0, wrong = 0, fullN = 0; double worst = 0, sumR = 0, sumE = 0; int nr = 0;
        for (int seed = 1; seed <= 12; seed++) {
            var r = new Rng((ulong)seed * 77); int w = 64 + seed * 7, h = 70 + seed * 5; var m = new GridMap(w, h); for (int i = 0; i < w * h; i++) { int q = r.Range(0, 100); byte c = q < 6 + seed ? (byte)255 : q < 40 ? (byte)r.Range(2, 9) : (byte)1; m.SetCost(MoveClass.Light, i % w, i / w, c); }
            var s = new PathingService(m, new PathingConfig { PrewarmFields = 4 }); var fl = new int[6]; float[] rad = { .4f, .8f, 1.3f }; for (int i = 0; i < 6; i++) fl[i] = s.Request(new Vector2(r.Range(4, w - 4) + .3f, r.Range(4, h - 4) + .6f), MoveClass.Light, rad[i % 3]);
            for (int t = 0; t < 400; t++) {
                if (t % 7 == 3) { int n = r.Range(1, 60); for (int i = 0; i < n; i++) m.SetCost(MoveClass.Light, r.Range(0, w), r.Range(0, h), r.Range(0, 3) == 0 ? (byte)255 : (byte)r.Range(1, 6)); }
                if (t % 31 == 5) m.Occupy(r.Range(2, w - 8), r.Range(2, h - 8), r.Range(1, 6), r.Range(1, 6), (ushort)(r.Range(0, 2)));
                foreach (int f in fl) for (int u = 0; u < 5; u++) s.Direction(f, new Vector2(r.Range(0, w) + r.Float(), r.Range(0, h) + r.Float())); s.Tick(r.Range(300, 4000));
                if (t % 50 == 49) foreach (int f in fl) { var F = s.FieldOf(f); if (F.TopoStale || F.MidRepair) continue; var (c, b) = Verify(F); checkedN += c; wrong += b; }
            }
            for (int t = 0; t < 400; t++) { foreach (int f in fl) s.Distance(f, new Vector2(w - 2, h - 2)); s.Tick(20000); }
            foreach (int f in fl) { var F = s.FieldOf(f); var (c, b) = Verify(F); fullN += c; wrong += b; if (F.S != Stencil.Inf) continue; var e = Ref.Solve(F.L, Seeds(F), true); for (int n = 0; n < F.L.N; n++) if (e[n] < Stencil.Inf && e[n] > 1500) { double q = F.PubT(n) / (double)e[n]; worst = Math.Max(worst, q); sumR += q; nr++; } }
        }
        Ok(wrong == 0, $"与从零求解逐格一致：途中抽查 {checkedN} 格，收尾 {fullN} 格，不一致 {wrong}"); Ok(worst <= 1.0001, $"行程不劣于八邻接 Dijkstra：平均比值 {sumR / nr:F4}，最大 {worst:F4}（小于 1 即任意角度走法更短）");
        // open plain: compare with the true straight-line distance
        var o = new GridMap(256, 256); var os = new PathingService(o, new PathingConfig { PrewarmFields = 1 }); int of = os.Request(new Vector2(128.5f, 128.5f), MoveClass.Light, .4f); while (!os.Ready(of)) os.Tick(20000); double me = 0, se = 0, sa = 0, ma = 0, s8 = 0; int k = 0; var FF = os.FieldOf(of); var e8 = Ref.Solve(FF.L, Seeds(FF), true);
        for (int y = 4; y < 252; y += 3) for (int x = 4; x < 252; x += 3) { double d = Math.Sqrt((x - 128) * (x - 128) + (y - 128) * (y - 128)); if (d < 20) continue; int n = FF.L.Idx(x, y); double q = Math.Abs(FF.PubT(n) / 128.0 / d - 1); me = Math.Max(me, q); se += q; s8 += e8[n] / 128.0 / d - 1; FF.NodeDir(n, out var dv); double an = Math.Acos(Math.Clamp((dv.X * (128 - x) + dv.Y * (128 - y)) / d, -1, 1)) * 57.29578; sa += an; ma = Math.Max(ma, an); k++; }
        Ok(me < .06 && ma < 8, $"空旷平原对直线距离：误差平均 {se / k:P2}、最大 {me:P2}（八邻接 Dijkstra 平均 {s8 / k:P2}）；方向误差平均 {sa / k:F2}°、最大 {ma:F2}°");
    }

    static void Walk() {
        Console.WriteLine("== 2 沿方向行走：到达、长度、抖动"); var w = World.Shore(256, 5); var s = new PathingService(w.M); var r = new Rng(9); int arrive = 0, total = 0, blocked = 0; double ratio = 0, worst = 0; long flips = 0, steps = 0; double maxTurn = 0; float[] rad = { .42f, .85f, 1.35f };
        for (int g = 0; g < 9; g++) {
            float R = rad[g % 3]; var mv = g % 3 == 0 ? MoveClass.Light : MoveClass.Amphibious; var L = s.LayerFor(mv, R, default); int root = MainRoot(L); var goal = RandomOpen(L, r, root); int f = s.Request(goal, mv, R); while (!s.Ready(f)) s.Tick(20000);
            for (int u = 0; u < 60; u++) {
                var p = RandomOpen(L, r, root); float d0 = s.Distance(f, p), len = 0; var pd = Vector2.Zero; int side = 0; total++; bool ok = false;
                for (int t = 0; t < 12000; t++) { var d = s.Direction(f, p); if (d == Vector2.Zero) { ok = Vector2.Distance(p, goal) < .2f; break; } float st = MathF.Min(.17f, MathF.Max(.02f, Vector2.Distance(p, goal))); p += d * st; int nn = L.NodeAt(p); float mul = nn < 0 ? 1 : (L.WtA[nn] >= 16 ? L.WtA[nn] / 16f : 1); len += st * mul; if (nn < 0) blocked++;
                    if (pd != Vector2.Zero) { float cr = pd.X * d.Y - pd.Y * d.X; int sg = cr > .12f ? 1 : cr < -.12f ? -1 : 0; if (sg != 0) { if (side == -sg) flips++; side = sg; } else if (t % 6 == 0) side = 0; maxTurn = Math.Max(maxTurn, Math.Abs(Math.Asin(Math.Clamp(cr, -1f, 1f))) * 57.3); } pd = d; steps++; }
                if (ok) { arrive++; if (d0 > 5) { ratio += len / d0; worst = Math.Max(worst, len / d0); } }
            }
        }
        Ok(arrive == total, $"540 条随机路线，到达 {arrive}/{total}"); Ok(blocked == 0, $"踏入不可走之处 {blocked} 步 / {steps} 步"); Ok(ratio / arrive < 1.05, $"实走花费与场值之比：平均 {ratio / arrive:F3}，最大 {worst:F3}"); Ok(flips * 1000 < steps, $"左右反复折向（每步 7° 以上且方向相反）{flips} 次 / {steps} 步");
    }

    static void Tidal(int budget, bool print, bool verify) {
        Console.WriteLine($"== 3 完整潮汐两轮（480 秒，9600 步）、256x256、200 单位、8 个目标、每步预算 {budget}"); var w = World.Shore(256, 5); var s = new PathingService(w.M) { Forecast = w.C }; (MoveClass, float)[] cls = { (MoveClass.Light, .42f), (MoveClass.Light, .42f), (MoveClass.Heavy, .85f), (MoveClass.Amphibious, .75f), (MoveClass.Light, .45f), (MoveClass.Heavy, 1.35f), (MoveClass.Light, .38f), (MoveClass.Amphibious, 1.25f) };
        var sw0 = Stopwatch.GetTimestamp(); foreach (var (m, r0) in cls) s.Prewarm(m, r0); double pre = Ms(Stopwatch.GetTimestamp() - sw0); var r = new Rng(4); var fl = new int[8]; var goal = new Vector2[8]; const int N = 200; var pos = new Vector2[N]; var speed = 3.4f;
        void Order(int g) { if (fl[g] != 0) s.Release(fl[g]); var L = s.LayerFor(cls[g].Item1, cls[g].Item2, default); goal[g] = RandomOpen(L, r); long a = Stopwatch.GetTimestamp(); fl[g] = s.Request(goal[g], cls[g].Item1, cls[g].Item2); reqMs.Add(Ms(Stopwatch.GetTimestamp() - a)); }
        reqMs.Clear(); for (int g = 0; g < 8; g++) Order(g); for (int u = 0; u < N; u++) pos[u] = RandomOpen(s.LayerFor(cls[u % 8].Item1, cls[u % 8].Item2, default), r);
        // warm the JIT, then measure
        var tk = new List<double>(); var tkTide = new List<double>(); var dir = new List<double>(); long bad = 0, chk = 0; int maxLag = 0, lag = 0; var lagL = new List<double>(); int[] wait = new int[N]; var waitL = new List<double>(); long mem0 = 0; long cells = 0; var ord = new Rng(11); int gc0 = 0;
        for (int t = 0; t < 9600; t++) {
            if (t == 400) { mem0 = GC.GetAllocatedBytesForCurrentThread(); gc0 = GC.CollectionCount(0); }
            bool tide = false; if (t % 5 == 0) { w.SetTime(t / 20f); tide = w.LastChanged > 0; cells += w.LastChanged; }
            if (t % 100 == 60) Order(ord.Range(0, 8));
            long a = Stopwatch.GetTimestamp(); s.Tick(budget); long b = Stopwatch.GetTimestamp(); for (int u = 0; u < N; u++) { var d = s.Direction(fl[u % 8], pos[u]); var (mv, rr) = cls[u % 8]; pos[u] += d * (speed / 20); } long c = Stopwatch.GetTimestamp();
            if (t >= 400) { tk.Add(Ms(b - a)); if (tide) tkTide.Add(Ms(b - a)); dir.Add(Ms(c - b)); }
            bool any = false; for (int g = 0; g < 8; g++) any |= s.FieldOf(fl[g]).Pri >= 2 && s.FieldOf(fl[g]).Behind; if (any) lag++; else { if (lag > 0) lagL.Add(lag); lag = 0; } maxLag = Math.Max(maxLag, lag);
            if (verify && t % 200 == 199) for (int g = 0; g < 8; g++) { var F = s.FieldOf(fl[g]); if (F.TopoStale || F.MidRepair) continue; var (cc, bb) = Verify(F); chk += cc; bad += bb; }
        }
        if (!print) return; var st = s.Snapshot(); long alloc = GC.GetAllocatedBytesForCurrentThread() - mem0;
        Console.WriteLine($"  预建 5 张通行图 {pre:F1} ms；请求 {reqMs.Count} 次，平均 {reqMs.Average():F3} ms，最大 {reqMs.Max():F3} ms；潮汐共改 {cells} 格次；修复 {st.Repairs} 次，结清 {st.Settled} 点，读变更 {st.Absorbed}，重置 {st.Resets}");
        Ok(Pct(tk, .99) < 2, $"寻路 Tick：平均 {tk.Average():F3}，95% {Pct(tk, .95):F3}，99% {Pct(tk, .99):F3}，最大 {tk.Max():F3} ms（潮位变动的步：平均 {tkTide.Average():F3}，99% {Pct(tkTide, .99):F3}）"); Console.WriteLine($"  超过 2 ms 的步 {tk.Count(x => x > 2)}/{tk.Count}");
        Ok(true, $"200 次 Direction：平均 {dir.Average():F3}，99% {Pct(dir, .99):F3} ms"); Ok(maxLag <= 20, $"改路滞后（有未修完的在用流场的连续步数）：中位 {Pct(lagL, .5):F0}，95% {Pct(lagL, .95):F0}，最长 {maxLag} 步（20 步 = 1 秒）"); if (verify) Ok(bad == 0, $"途中抽查 {chk} 格，与从零求解不一致 {bad}"); else Ok(alloc < 200000, $"9200 步分配 {alloc} 字节（含测试自身的统计表），0 代回收 {GC.CollectionCount(0) - gc0} 次");
    }
    static readonly List<double> reqMs = new();

    static void Reroute() {
        Console.WriteLine("== 4 改路、不可达、共享、墙、火力、撤离"); var m = new GridMap(128, 128); for (int y = 0; y < 128; y++) if (y != 20 && y != 21 && (y < 90 || y > 93)) m.SetCost(MoveClass.Light, 64, y, 255); var s = new PathingService(m); int f = s.Request(new Vector2(100, 20), MoveClass.Light, .4f); var p = new Vector2(40, 20.9f); var first = s.Direction(f, p); Ok(Vector2.Dot(first, Vector2.Normalize(new Vector2(100, 20) - p)) > .999f, "请求当步即给出直线方向"); int t = 0; while (!s.Ready(f)) { s.Tick(12000); t++; } float d1 = s.Distance(f, p);
        m.Occupy(64, 20, 1, 2, 7); t = 0; float d2; do { s.Tick(12000); s.Direction(f, p); d2 = s.Distance(f, p); t++; } while (d2 < d1 + 20 && t < 100); Ok(t <= 20 && d2 > 100, $"北口被堵后 {t} 步改道南口：行程 {d1:F1} → {d2:F1} 米"); m.Occupy(64, 20, 1, 2, 0); t = 0; do { s.Tick(12000); s.Direction(f, p); d2 = s.Distance(f, p); t++; } while (d2 > d1 + 1 && t < 100); Ok(t <= 20, $"北口重开后 {t} 步改回：行程 {d2:F1} 米");
        m.Occupy(64, 20, 1, 2, 7); m.Occupy(64, 90, 1, 4, 7); for (int i = 0; i < 10; i++) { s.Tick(12000); s.Direction(f, p); } Ok(float.IsPositiveInfinity(s.Distance(f, p)), "两口都堵死：Distance 为无穷大"); for (int i = 0; i < 2000; i++) { p += s.Direction(f, p) * .15f; s.Tick(12000); } var nr = s.NearestReachable(new Vector2(40, 20), new Vector2(100, 20), MoveClass.Light); Ok(Vector2.Distance(p, nr) < .3f && nr.X > 63 && nr.X < 64, $"单位停在最近可达点 {p.X:F1},{p.Y:F1}（NearestReachable {nr.X:F1},{nr.Y:F1}），末步方向 {s.Direction(f, p)}");
        int g2 = s.Request(new Vector2(100.4f, 20.3f), MoveClass.Light, .3f); Ok(s.FieldOf(g2) == s.FieldOf(f), "同格目标共用一张流场"); s.Release(g2); Ok(!s.Ready(g2) && s.Direction(g2, p) == Vector2.Zero, "已释放的编号安全失效"); m.Occupy(64, 90, 1, 4, 0); m.Occupy(64, 20, 1, 2, 0);
        // walls: seen by default as solid, by BreakWalls as expensive, by the owner through the gate
        var m2 = new GridMap(64, 64); m2.Occupy(32, 0, 1, 60, 9); var s2 = new PathingService(m2); s2.SetWall(32, 0, 1, 60, WallKind.Wall, 1, 12); s2.SetWall(32, 5, 1, 3, WallKind.Gate, 1, 12); var a = new Vector2(20, 6.5f); var b = new Vector2(44, 6.5f); int n0 = s2.Request(b, MoveClass.Light, .4f), n1 = s2.Request(b, MoveClass.Light, .4f, new PathOptions { BreakWalls = true }), n2 = s2.Request(b, MoveClass.Light, .4f, new PathOptions { FriendlyMask = 2 }); for (int i = 0; i < 20; i++) { s2.Distance(n0, a); s2.Distance(n1, a); s2.Distance(n2, a); s2.Tick(12000); }
        float w0 = s2.Distance(n0, a), w1 = s2.Distance(n1, a), w2 = s2.Distance(n2, a); int hit = s2.WallAhead(n1, a, 40); Ok(w0 > 90 && w1 > 30 && w1 < 45 && w2 < 27, $"绕墙 {w0:F1}，破墙 {w1:F1}（墙价 12 米），主人走门 {w2:F1}；破墙路线撞上的第一格 {hit % 64},{hit / 64}");
        var m3 = new GridMap(64, 64); m3.Occupy(30, 28, 4, 8, 1); var ov = new CostOverlay(m3); var s3 = new PathingService(m3); int h0 = s3.Request(new Vector2(50, 30), MoveClass.Light, .4f, new PathOptions { Overlay = ov }); void Go(int n, Vector2 q) { for (int i = 0; i < n; i++) { s3.Direction(h0, q); s3.Tick(12000); } } bool North() { var q = new Vector2(12, 30f); for (int i = 0; i < 400 && q.X < 32; i++) q += s3.Direction(h0, q) * .15f; return q.Y < 32; } Go(10, new Vector2(12, 30)); bool n_ = North(); ov.Stamp(new Vector2(32, 24), 9, 60); Go(20, new Vector2(12, 30)); bool n3 = North(); Ok(n_ && !n3, "北侧标为火力危险后，改从南侧绕过建筑");
        // evacuation
        var w = World.Shore(256, 5); var s4 = new PathingService(w.M) { Forecast = w.C }; w.SetTime(60); int ev = s4.RequestEvacuation(MoveClass.Light, .4f, 90); var L = s4.LayerFor(MoveClass.Light, .4f, default); var r = new Rng(3); var us = new List<Vector2>(); while (us.Count < 100) { var q = RandomOpen(L, r); if (w.M.Height[w.M.CellOf(q)] < 1.4f) us.Add(q); } var pos = us.ToArray(); var go = new bool[100]; var evt = new List<double>(); int caught = 0, early = 0;
        var trapped = new bool[100]; for (int k = 0; k < 30; k++) { for (int i = 0; i < 100; i++) s4.Direction(ev, pos[i]); s4.Tick(12000); } for (int i = 0; i < 100; i++) trapped[i] = float.IsPositiveInfinity(s4.Distance(ev, pos[i])); int nt = trapped.Count(x => x), hopeless = 0; float leave = 0;
        for (int k = 0; k < 1500; k++) { if (k % 5 == 0) w.SetTime(60 + k / 20f); long t0 = Stopwatch.GetTimestamp(); s4.Tick(12000); evt.Add(Ms(Stopwatch.GetTimestamp() - t0)); for (int i = 0; i < 100; i++) { if (trapped[i]) continue; if (!go[i] && k % 20 == i % 20) { float sl = s4.SlackSeconds(ev, pos[i], 3.4f); if (sl < 3) { go[i] = true; early++; leave += k / 20f; if (sl < 0) hopeless++; } } if (go[i]) { int c = w.M.CellOf(pos[i]); pos[i] += s4.Direction(ev, pos[i]) * (3.4f / 20 / (w.M.Cost[0][c] == 2 ? 1.43f : 1)); } if (s4.SecondsUntilFlooded(w.M.CellOf(pos[i]), MoveClass.Light) <= 0) { caught++; trapped[i] = true; } } }
        Ok(caught <= hopeless, $"滩上 100 人只在余量不足 3 秒时才动身：动身 {early} 人（平均在涨潮开始后 {leave / Math.Max(1, early) - 30:F1} 秒），出发时已来不及 {hopeless}，中途被淹 {caught}，原本就无路可退 {nt}；撤离场 Tick 平均 {evt.Average():F3}，最大 {evt.Max():F3} ms");
    }

    /// 200 bodies through a gap, minimal crowd rules (follow flow, push overlaps apart). Proves the field side of the acceptance line.
    static void Gap(int width, float R, int N) {
        var m = new GridMap(128, 96); int g0 = 48 - width / 2; for (int y = 0; y < 96; y++) if (y < g0 || y >= g0 + width) for (int x = 62; x < 66; x++) m.SetCost(MoveClass.Light, x, y, 255); var s = new PathingService(m); var goal = new Vector2(104, 48); int f = s.Request(goal, MoveClass.Light, R); var L = s.LayerFor(MoveClass.Light, R, default); var p = new Vector2[N]; var v = new Vector2[N]; var done = new bool[N]; var stall = new int[N]; var best = new float[N]; Array.Fill(best, 1e9f); int side = (int)MathF.Ceiling(MathF.Sqrt(N)); float gap = R * 2.2f; for (int i = 0; i < N; i++) p[i] = new Vector2(20 + (i % side) * gap, 48 - side * gap / 2 + (i / side) * gap); int maxStall = 0, t = 0, arrived = 0; float speed = 3.4f, ring = MathF.Sqrt(N) * R * 1.35f; var bins = new List<int>[128 * 96]; for (int i = 0; i < bins.Length; i++) bins[i] = new(); long rev = 0, mv = 0; var pd = new Vector2[N];
        for (; t < 20 * 180 && arrived < N; t++) {
            s.Tick(12000); for (int i = 0; i < N; i++) { var d = done[i] ? Vector2.Zero : s.Direction(f, p[i]); if (!done[i]) { mv++; if (pd[i] != Vector2.Zero && Vector2.Dot(pd[i], d) < 0) rev++; pd[i] = d; } v[i] += (d * speed - v[i]) * .5f; p[i] += v[i] / 20; }
            for (int it = 0; it < 4; it++) { foreach (var q in bins) q.Clear(); for (int i = 0; i < N; i++) bins[m.CellOf(p[i])].Add(i); int rr = (int)MathF.Ceiling(2 * R); for (int i = 0; i < N; i++) { int c = m.CellOf(p[i]), cx = c % 128, cy = c / 128; for (int y = Math.Max(0, cy - rr); y <= Math.Min(95, cy + rr); y++) for (int x = Math.Max(0, cx - rr); x <= Math.Min(127, cx + rr); x++) foreach (int j in bins[y * 128 + x]) { if (j <= i) continue; var d = p[j] - p[i]; float l = d.Length(), o = 2 * R - l; if (o <= 0) continue; var u = l < 1e-4f ? new Vector2(1, 0) : d / l; p[i] -= u * o * .5f; p[j] += u * o * .5f; } } for (int i = 0; i < N; i++) if (L.NodeAt(p[i]) < 0 || m.Cost[0][m.CellOf(p[i])] == 255) { int n = L.Nearest(p[i], -1); p[i] = L.PosOf(n); } for (int i = 0; i < N; i++) { int cx = (int)p[i].X, cy = (int)p[i].Y; if (m.Cost[0][m.Idx(Math.Min(127, cx + 1), cy)] == 255) p[i].X = Math.Min(p[i].X, cx + 1 - R); if (m.Cost[0][m.Idx(cx - 1, cy)] == 255) p[i].X = Math.Max(p[i].X, cx + R); if (m.Cost[0][m.Idx(cx, cy + 1)] == 255) p[i].Y = Math.Min(p[i].Y, cy + 1 - R); if (m.Cost[0][m.Idx(cx, cy - 1)] == 255) p[i].Y = Math.Max(p[i].Y, cy + R); } }
            for (int i = 0; i < N; i++) { if (done[i]) continue; if (Vector2.Distance(p[i], goal) < ring) { done[i] = true; arrived++; continue; } float d = s.Distance(f, p[i]); if (d < best[i] - .1f) { best[i] = d; stall[i] = 0; } else maxStall = Math.Max(maxStall, ++stall[i]); }
        }
        Ok(arrived == N && maxStall <= 60, $"{N} 单位（半径 {R}）过 {width} 格口：到达 {arrived}，用时 {t / 20f:F1} 秒，单人最长无进展 {maxStall / 20f:F2} 秒，方向突然反转 {rev}/{mv} 步");
    }

    static ulong Hash() { var w = World.Shore(128, 3); var s = new PathingService(w.M) { Forecast = w.C }; ulong h = 14695981039346656037; var r = new Rng(8); var f = new int[6]; var p = new Vector2[60]; for (int i = 0; i < 6; i++) f[i] = i == 5 ? s.RequestEvacuation(MoveClass.Light, .4f, 60) : s.Request(new Vector2(r.Range(5, 120), r.Range(5, 120)), (MoveClass)(i % 3), .4f + i * .2f); for (int i = 0; i < 60; i++) p[i] = new Vector2(r.Range(5, 120), r.Range(5, 120)); for (int t = 0; t < 4800; t++) { if (t % 5 == 0) w.SetTime(t / 20f); s.Tick(4000); for (int i = 0; i < 60; i++) { p[i] += s.Direction(f[i % 6], p[i]) * .15f; h = (h ^ (uint)BitConverter.SingleToInt32Bits(p[i].X)) * 1099511628211; h = (h ^ (uint)BitConverter.SingleToInt32Bits(p[i].Y)) * 1099511628211; } } return h; }
    static void Speed() { Console.WriteLine("== 6 单张整图流场从零求解（256x256 潮滩图）"); var w = World.Shore(256, 5); var s = new PathingService(w.M); s.Prewarm(MoveClass.Light, .4f); var r = new Rng(2); var L = s.LayerFor(MoveClass.Light, .4f, default); int root = MainRoot(L); var l = new List<double>(); long st = 0; for (int i = 0; i < 60; i++) { int f = s.Request(RandomOpen(L, r, root), MoveClass.Light, .4f); long a = Stopwatch.GetTimestamp(), z = s.Snapshot().Settled; while (!s.Ready(f)) s.Tick(1 << 20); if (i >= 20) { l.Add(Ms(Stopwatch.GetTimestamp() - a)); st += s.Snapshot().Settled - z; } s.Release(f); } Console.WriteLine($"  平均 {l.Average():F2} ms，最小 {l.Min():F2} ms；每点 {l.Sum() * 1e6 / st:F0} ns（平均 {st / l.Count} 点）"); }

    static int Main(string[] a) {
        string only = a.Length > 0 ? a[0] : "all"; bool all = only == "all"; if (all || only == "exact") Exact(); if (all || only == "walk") Walk(); if (all || only == "case") Reroute();
        if (all || only == "gap") { Console.WriteLine("== 5 过隘口（测试自带的最简挤让，正式转向见 54 号）"); Gap(4, .42f, 200); Gap(2, .42f, 100); Gap(6, .85f, 60); Gap(4, 1.35f, 30); }
        if (all || only == "speed") Speed(); int bud = a.Length > 1 ? int.Parse(a[1]) : 12000; if (all || only == "tide") { Tidal(bud, false, false); Tidal(bud, true, false); } if (all || only == "tidev") Tidal(bud, true, true);
        if (all || only == "det") { ulong x = Hash(), y = Hash(); Console.WriteLine("== 7 确定性"); Ok(x == y, $"同种子两次运行逐位一致：{x:X16}"); }
        Console.WriteLine(fails == 0 ? "全部通过" : $"未通过 {fails} 项"); return fails;
    }
}
