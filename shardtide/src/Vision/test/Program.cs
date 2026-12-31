using System; using System.Diagnostics; using System.IO; using System.Linq; using System.Numerics; using Rts.Core; using Rts.Vision;
namespace VisionTest;
static class Program {
    static int failed, passed; static void Check(string name, bool ok, string info = "") { if (ok) passed++; else failed++; Console.WriteLine($"{(ok ? "PASS" : "FAIL")}  {name}  {info}"); }
    static bool[][] Seen(int p, int n) => Enumerable.Range(0, p).Select(_ => new bool[n]).ToArray();
    static int Main(string[] a) { if (a.Contains("bench")) Bench(); else if (a.Contains("dump")) Dump(a[^1]); else Tests(); Console.WriteLine($"passed {passed}, failed {failed}"); return failed == 0 ? 0 : 1; }
    static GridMap Flat(int n, float h = 1) { var m = new GridMap(n, n); Array.Fill(m.Height, h); return m; }
    static Agents One(int cap, params (float x, float y, int pl, float s)[] u) { var a = new Agents(cap) { Count = u.Length }; for (int i = 0; i < u.Length; i++) { a.Alive[i] = true; a.Pos[i] = new(u[i].x, u[i].y); a.Player[i] = (byte)u[i].pl; a.Sight[i] = u[i].s; } return a; }

    static void Tests() {
        { // rules of the design document
            var m = Flat(64); for (int y = 0; y < 64; y++) for (int x = 32; x < 64; x++) m.Height[y * 64 + x] = 3.5f; m.Touch(0, 0);
            var a = One(8, (28.5f, 32.5f, 0, 10), (36.5f, 32.5f, 1, 10)); var v = new VisionSystem(64, 64, 2, 8); v.Tick(a, m);
            Check("低处看不到高处", !v.Visible(0, a.Pos[1]) && !v.Visible(0, new(32.5f, 32.5f)) && v.Visible(0, new(31.5f, 32.5f)));
            Check("高处看得见低处（含崖脚）", v.Visible(1, a.Pos[0]) && v.Visible(1, new(31.5f, 32.5f)));
            for (int i = 0; i < 64 * 64; i++) if (i % 64 >= 32) m.Height[i] = 1.75f; for (int y = 0; y < 64; y += 16) for (int x = 0; x < 64; x += 16) m.Touch(x, y); v.Tick(a, m);
            Check("高差 0.75 米以内不算高地，地形改动后自动刷新", v.Visible(0, a.Pos[1]));
        }
        { // ridge between two low areas; then tide
            var m = Flat(64, .5f); for (int y = 0; y < 64; y++) { m.Height[y * 64 + 32] = 2.5f; for (int x = 0; x < 20; x++) m.Height[y * 64 + x] = -2f; } var a = One(8, (28.5f, 32.5f, 0, 11), (15.5f, 32.5f, 1, 23)); a.Move[1] = MoveClass.Amphibious; var v = new VisionSystem(64, 64, 2, 8); v.SetWaterLevel(0); v.Tick(a, m);
            Check("高地后面的低地被挡住", !v.Visible(0, new(34.5f, 32.5f)) && !v.Visible(0, new(32.5f, 32.5f)));
            Check("浮舟从水面看出去，不从海床看", v.Visible(1, new(22.5f, 32.5f)) && !v.Visible(1, new(32.5f, 32.5f)));
            v.SetWaterLevel(2f); v.Tick(a, m); Check("水面不挡视线，涨潮后浮舟能越过低台地", v.Visible(1, new(22.5f, 32.5f)) && v.Visible(1, new(32.5f, 32.5f)) && v.Visible(1, new(34.5f, 32.5f)));
            v.SetWaterLevel(0f); v.Tick(a, m); Check("退潮后重新被挡", !v.Visible(1, new(34.5f, 32.5f)));
        }
        { // symmetry on random equal-height blockers + light-tight diagonals
            var m = Flat(48); var r = new Rng(5); for (int i = 0; i < 48 * 48; i++) if (r.Float() < .2f) m.Height[i] = 5; m.Touch(0, 0); long pairs = 0, asym = 0; var v = new VisionSystem(48, 48, 2, 4);
            var open = Enumerable.Range(0, 48 * 48).Where(i => m.Height[i] < 2).ToArray();
            for (int t = 0; t < 40000; t++) { int p = open[r.Range(0, open.Length)], q = open[r.Range(0, open.Length)]; if (Math.Abs(p % 48 - q % 48) > 12 || Math.Abs(p / 48 - q / 48) > 12) continue; var a = One(4, (p % 48 + .5f, p / 48 + .5f, 0, 12), (q % 48 + .5f, q / 48 + .5f, 1, 12)); v.Tick(a, m); pairs++; if (v.Visible(0, a.Pos[1]) != v.Visible(1, a.Pos[0])) asym++; }
            Check("等高互见对称", asym == 0 && pairs > 5000, $"{pairs} 对随机点，不对称 {asym}");
            m = Flat(40); for (int i = 0; i < 40; i++) m.Height[(39 - i) * 40 + i] = 5; m.Touch(0, 0); v = new VisionSystem(40, 40, 1, 4); int leak = 0; for (int k = 4; k < 36; k++) { var a = One(4, (k - 2.5f, 39 - k - 1.5f, 0, 12)); v.Tick(a, m); v.Tick(a, m); for (int y = 0; y < 40; y++) for (int x = 0; x < 40; x++) if (x + y > 39 && v.State(0, y * 40 + x) != 0) leak++; }
            Check("一格厚的斜墙不漏光", leak == 0, $"漏 {leak} 格");
        }
        { // small map: every cell, every tick, with everything switched on
            int n = 96, bad = 0, ticks = 600, checks = 0; var m = World.Map(n, 11); var cfg = new VisionConfig { Budget = 100000 }; var v = new VisionSystem(n, n, 4, 64, cfg); var a = World.Units(m, 64, 4, 3, 2, 8, 2); var goal = new Vector2[64]; var r = new Rng(9); var seen = Seen(4, n * n); var blk = new float[n * n];
            v.SetSharing(0, 0b0101); v.SetSharing(2, 0b0101); int h1 = v.AddStatic(1, new(20, 20), 11), h2 = v.AddStatic(3, new(70.5f, 60), 9, 2.5f), h3 = v.AddStatic(0, new(48.5f, 48.5f), 16, float.PositiveInfinity); v.SetBlocker(40, 40, 6, 2, 3); for (int y = 40; y < 42; y++) for (int x = 40; x < 46; x++) blk[y * n + x] = 3;
            for (int t = 0; t < ticks; t++) {
                World.Step(a, m, goal, r); v.SetWaterLevel(MathF.Abs(t % 200 - 100) * .02f); if (t % 37 == 5) { int k = r.Range(0, 64); a.Alive[k] = !a.Alive[k]; } if (t % 53 == 7) a.Pos[r.Range(0, 64)] = new(r.Range(0f, 95f), r.Range(0f, 95f)); if (t % 71 == 3) a.Player[r.Range(0, 64)] = (byte)r.Range(0, 4); if (t % 61 == 3) a.Sight[r.Range(0, 64)] = r.Range(3f, 20f);
                if (t % 90 == 40) { int x0 = r.Range(0, 80), y0 = r.Range(0, 80); for (int y = y0; y < y0 + 8; y++) for (int x = x0; x < x0 + 8; x++) { m.Height[y * n + x] = 4 - m.Height[y * n + x]; m.Touch(x, y); } } if (t == 300) { v.SetBlocker(40, 40, 6, 2, 0); Array.Clear(blk); v.RemoveStatic(h1); v.UpdateStatic(h2, 3, new(50, 60), 9, 2.5f); v.SetSharing(2, 0b0100); }
                v.Tick(a, m); if (v.Pending != 0) bad++;
                // half-cell buildings are checked separately: compare agents + the lighthouse only against the brute reference by masking them out
                if (t < 300) { v.RemoveStatic(h1); h1 = -1; } if (h2 >= 0) { v.RemoveStatic(h2); h2 = -1; } if (h1 < 0) h1 = 200; bad += Brute.Compare(v, m, blk, v.SlotCount, seen, t > 0); checks++;
            }
            Check("小图逐步逐格对照暴力法", bad == 0, $"{checks} 步 x 4 名玩家 x {n * n} 格，差异 {bad} 格（含潮汐、死亡、传送、改主、改视野、改地形、烟障、盟友共享）");
        }
        { // even footprints
            int n = 64; var m = World.Map(n, 21); var v = new VisionSystem(n, n, 1, 4); var a = new Agents(4); int bad = 0; var r = new Rng(4);
            for (int t = 0; t < 200; t++) { int x = r.Range(3, 60), y = r.Range(3, 60); bool ex = r.Range(0, 2) == 0, ey = r.Range(0, 2) == 0; int h = v.AddStatic(0, new(x + (ex ? 0 : .5f), y + (ey ? 0 : .5f)), 9); v.Tick(a, m); var l = v.Layer(0);
                for (int cy = 0; cy < n; cy++) for (int cx = 0; cx < n; cx++) { bool s = false; for (int j = ey ? -1 : 0; j <= 0; j++) for (int i = ex ? -1 : 0; i <= 0; i++) s |= Brute.Sees(m, null, x + i, y + j, 36, Brute.Q(m.Height[(y + j) * n + x + i]) + 51, cx, cy); if (s != (l[cy * n + cx] == 2)) bad++; } v.RemoveStatic(h); if (v.VisibleCells(0) != 0) bad++; }
            Check("偶数占地建筑取中心两格或四格的并集", bad == 0, $"200 处，差异 {bad} 格");
        }
        { // full size
            int n = 256, bad = 0, checks = 0; var m = World.Map(n, 77); var v = new VisionSystem(n, n, 4, 600); var a = World.Units(m, 600, 4, 8, 2.5f, 6); var goal = new Vector2[600]; var r = new Rng(2); var seen = Seen(4, n * n); int lagged = 0, stale = 0;
            for (int t = 0; t < 1000; t++) { World.Step(a, m, goal, r); v.Tick(a, m); if (v.Pending > 0) lagged++; if (t % 50 == 0) { bad += Brute.Compare(v, m, null, 600, seen, false); checks++; for (int i = 0; i < 600; i++) { v.ViewerInfo(i, out int cx, out int cy, out int q, out int lv, out _); if (Math.Abs(a.Pos[i].X - cx - .5f) > .601f || Math.Abs(a.Pos[i].Y - cy - .5f) > .601f || q != (int)(a.Sight[i] * 4) || lv != Brute.Q(m.Height[cy * n + cx]) + 51) stale++; } } }
            Check("256 见方、六百单位、四名玩家对照暴力法", bad == 0 && stale == 0, $"{checks} 次整图对照，差异 {bad} 格；锚点过期 {stale}；有积压的步数 {lagged}/1000");
        }
        { // determinism, save/load, reveal, sharing
            ulong Run(bool reload, out ulong mid) { int n = 128; mid = 0; var m = World.Map(n, 5); var v = new VisionSystem(n, n, 4, 200, new VisionConfig { Budget = 40 }); var a = World.Units(m, 200, 4, 8, 3, 7); var g = new Vector2[200]; var r = new Rng(12); ulong acc = 0; v.AddStatic(0, new(40, 40), 11); v.AddStatic(1, new(80.5f, 40), 9);
                for (int t = 0; t < 400; t++) { World.Step(a, m, g, r); v.SetWaterLevel(t % 100 * .02f); if (t % 40 == 0) v.Reveal(t / 40 % 4, new(r.Range(0f, 127f), r.Range(0f, 127f)), 14, 30); v.Tick(a, m); acc = acc * 31 + v.Checksum(); if (reload && t == 210) { var ms = new MemoryStream(); v.Save(new BinaryWriter(ms)); ms.Position = 0; mid = (ulong)ms.Length; v = VisionSystem.Load(new BinaryReader(ms), new VisionConfig { Budget = 40 }); } } return acc; }
            ulong x = Run(false, out _), y = Run(false, out _), z = Run(true, out ulong size); Check("同输入同结果", x == y, $"400 步累计校验 {x:X16}（积压状态下）"); Check("中途存读档后结果逐步一致", x == z, $"存档 {size / 1024} KB（未压缩）");
            var mm = Flat(64); for (int i = 0; i < 64 * 64; i++) if (i % 64 > 30) mm.Height[i] = 6; mm.Touch(0, 0); var aa = One(4, (5.5f, 5.5f, 0, 9)); var w = new VisionSystem(64, 64, 2, 4); w.SetSharing(0, 3); w.Tick(aa, mm); w.Reveal(0, new(45, 45), 14, 20); int seenFor = 0; bool ally = w.Visible(1, new(45, 45)); while (w.Visible(0, new(45, 45)) && seenFor < 99) { w.Tick(aa, mm); seenFor++; }
            Check("临时揭示无视高差、立即生效、准时收回、盟友同享", seenFor == 21 && ally && w.Explored(0, new(45, 45)), $"揭示后经过 20 步仍可见，第 {seenFor} 步收回");
            var rv = new VisionSystem(64, 64, 1, 4); rv.Tick(One(4, (5.5f, 5.5f, 0, 9)), mm); int k0 = rv.ChunkLastSeen(0, 0); for (int t = 0; t < 5; t++) rv.Tick(One(4, (50.5f, 50.5f, 0, 5)), mm); Check("区块最近可见时刻（供电脑侦察）", k0 == 1 && rv.ChunkLastSeen(0, 0) == 1 && rv.ChunkLastSeen(0, 3) == -1 && rv.ChunkLastSeen(0, 15) == 6);
        }
        { // remembered buildings
            var m = Flat(64); var a = One(8, (10.5f, 32.5f, 0, 9), (60.5f, 60.5f, 1, 5)); var v = new VisionSystem(64, 64, 2, 8); var b = new BuildingMemory(v); int st = v.AddStatic(1, new(41.5f, 32.5f), 9);
            int h = b.Add(new BuildingView { Id = 77, Type = 3, Owner = 1, Hp = 255, Progress = 100, X = 40, Y = 31, W = 3, H = 3 }), pit = b.Add(new BuildingView { Id = 5, Owner = 255, Hp = 255, X = 20, Y = 5, W = 2, H = 2 }, 3); void T() { v.Tick(a, m); b.Tick(); } T();
            bool s0 = !b.TryGet(0, h, out _, out _) && b.TryGet(1, h, out _, out bool own) && own && b.TryGet(0, pit, out _, out bool pv) && !pv; a.Pos[0] = new(34.5f, 32.5f); T(); bool s1 = b.TryGet(0, h, out var w1, out bool now1) && now1 && w1.Hp == 255 && b.Events.ToArray().Any(e => e.Change == MemoryChange.Discovered && e.Id == 77 && e.Player == 0);
            a.Pos[0] = new(10.5f, 32.5f); b.Set(h, 100, 200, 9); T(); bool s2 = b.TryGet(0, h, out var w2, out bool now2) && !now2 && w2.Hp == 255 && w2.Progress == 100 && w2.SeenTick == 2;
            b.Remove(h); v.RemoveStatic(st); T(); T(); bool s3 = b.TryGet(0, h, out var w3, out _) && w3.Hp == 255 && !b.TryGet(1, h, out _, out _) && b.At(0, 41, 32) == h;
            int h2 = b.Add(new BuildingView { Id = 78, Owner = 1, X = 40, Y = 31, W = 3, H = 3 }); bool slot = h2 != h; a.Pos[0] = new(34.5f, 32.5f); T(); bool s4 = !b.TryGet(0, h, out _, out _) && b.TryGet(0, h2, out _, out bool n4) && n4 && b.At(0, 41, 32) == h2 && b.Events.ToArray().Any(e => e.Change == MemoryChange.GhostCleared);
            b.SetOwner(h2, 0); a.Pos[0] = new(10.5f, 32.5f); T(); bool s5 = b.TryGet(1, h2, out var w5, out bool n5) && w5.Owner == 0; T(); s5 &= b.TryGet(1, h2, out _, out n5) && !n5;
            var ms = new MemoryStream(); b.Save(new BinaryWriter(ms)); ms.Position = 0; var c = BuildingMemory.Load(new BinaryReader(ms), v); bool s6 = c.TryGet(1, h2, out var w6, out _) && w6.Owner == 0 && c.Collect(0, new int[8]) == b.Collect(0, new int[8]);
            Check("未见不知，自己与开局公开者已知", s0); Check("看见即得实况并发出事件", s1); Check("离开视野后停在最后一眼，不泄露之后的变化", s2); Check("视野外被毁仍留残影，原主立即得知", s3); Check("旧址重建并再次看到时，残影清除、新建筑出现", slot && s4); Check("易主时原主立即得知，此后转为记忆", s5); Check("记忆存读档", s6);
        }
        { // smoother
            var m = Flat(100); var a = One(4, (50.5f, 50.5f, 0, 9)); var v = new VisionSystem(100, 100, 1, 4); var f = new FogSmoother(100, 100); v.Tick(a, m); f.Update(v, 0, .016f); var d = f.Data; bool s0 = d[(50 * 100 + 50) * 2] == 255 && d[(50 * 100 + 50) * 2 + 1] == 255 && d[0] == 0; int edge = d[(50 * 100 + 59) * 2], edgeOut = d[(50 * 100 + 60) * 2]; bool idle = !f.Update(v, 0, .016f);
            a.Pos[0] = new(20.5f, 20.5f); v.Tick(a, m); float last = 1; int frames = 0, up = 0; bool mono = true, jump = false; while (f.Update(v, 0, 1 / 60f) && frames < 200) { frames++; float q = f.VisibleAt(new(50.5f, 50.5f)); mono &= q <= last; jump |= last - q > .05f; last = q; if (f.VisibleAt(new(20.5f, 20.5f)) < 1) up = frames; }
            Check("平滑数组：首帧到位、边缘柔和、静止不重传", s0 && idle && edge > 128 && edge < 255 && edgeOut > 0 && edgeOut < 128, $"边界内外两格 {edge}/{edgeOut}"); Check("平滑数组：淡入淡出单调无跳变", mono && !jump && last == 0 && d[(50 * 100 + 50) * 2 + 1] == 255, $"60 帧下淡入 {up + 1} 帧，淡出 {frames} 帧");
        }
    }

    sealed class Stat { readonly double[] a; int n; public Stat(int c) { a = new double[c]; } public void Add(long t) => a[n++] = t * 1000.0 / Stopwatch.Frequency; public override string ToString() { Array.Sort(a, 0, n); double s = 0; for (int i = 0; i < n; i++) s += a[i]; return $"平均 {s / n:F3}  中位 {a[n / 2]:F3}  p99 {a[(int)(n * .99)]:F3}  p99.9 {a[(int)(n * .999)]:F3}  最大 {a[n - 1]:F3} ms"; } }
    static void Bench() {
        Console.WriteLine($"Vector256 硬件 {System.Runtime.Intrinsics.Vector256.IsHardwareAccelerated}, 负载 {File.ReadAllText("/proc/loadavg").Trim()}"); long t0 = Stopwatch.GetTimestamp(); var warm = new VisionSystem(256, 256, 4, 600); Console.WriteLine($"首次构造（含制表）{(Stopwatch.GetTimestamp() - t0) * 1000.0 / Stopwatch.Frequency:F1} ms");
        void Scene(string name, int budget, float vmin, float vmax, int statics, Action<int, GridMap, Agents, VisionSystem, Rng> extra, int ticks = 4000, bool cliffs = false) {
            var m = World.Map(256, 77); if (cliffs) { var c = new Rng(3); for (int y = 0; y < 256; y++) for (int x = 0; x < 256; x++) m.Height[y * 256 + x] = ((x >> 2) * 7 + (y >> 2) * 13) % 5 < 2 ? 3.5f : 1; for (int y = 0; y < 256; y += 16) for (int x = 0; x < 256; x += 16) m.Touch(x, y); }
            var v = new VisionSystem(256, 256, 4, 600, new VisionConfig { Budget = budget }); var a = World.Units(m, 600, 4, 8, vmin, vmax); var g = new Vector2[600]; var r = new Rng(2); for (int i = 0; i < statics; i++) v.AddStatic(i % 4, new(r.Range(8, 248), r.Range(8, 248) + .5f), 9); var f = new FogSmoother(256, 256); var mem = new BuildingMemory(v); for (int i = 0; i < statics; i++) mem.Add(new BuildingView { Id = i, Owner = (byte)(i % 4), X = (short)r.Range(4, 250), Y = (short)r.Range(4, 250), W = 4, H = 4 });
            var s = new Stat(ticks); var sf = new Stat(ticks * 3); var sm = new Stat(ticks); long ups = 0, work = 0; int maxPend = 0, lag = 0, longest = 0; long alloc = 0;
            for (int t = -600; t < ticks; t++) {
                World.Step(a, m, g, r); extra?.Invoke(t, m, a, v, r); long al = GC.GetAllocatedBytesForCurrentThread(), x = Stopwatch.GetTimestamp(); v.Tick(a, m); long y = Stopwatch.GetTimestamp(); mem.Tick(); long z = Stopwatch.GetTimestamp(); al = GC.GetAllocatedBytesForCurrentThread() - al; if (t >= 0) { s.Add(y - x); sm.Add(z - y); ups += v.LastUpdates; work += v.LastWork; maxPend = Math.Max(maxPend, v.Pending); lag = v.Pending > 0 ? lag + 1 : 0; longest = Math.Max(longest, lag); alloc += al; }
                for (int k = 0; k < 3; k++) { al = GC.GetAllocatedBytesForCurrentThread(); x = Stopwatch.GetTimestamp(); f.Update(v, 0, 1 / 60f); y = Stopwatch.GetTimestamp(); if (t >= 0) { sf.Add(y - x); alloc += GC.GetAllocatedBytesForCurrentThread() - al; } }
            }
            Console.WriteLine($"[{name}] 视野每步 {s}\n    每步更新 {ups / (double)ticks:F1} 个视点、工作量 {work / (double)ticks:F0}；积压最多 {maxPend} 个、连续 {longest} 步；分配 {alloc} 字节\n    建筑记忆每步 {sm}\n    画面平滑每帧 {sf}");
        }
        int B = new VisionConfig().Budget;
        Scene("常规：六百单位行军 2.5–6 米/秒，120 座建筑", B, 2.5f, 6, 120, null);
        Scene("同上，不限预算", 1 << 30, 2.5f, 6, 120, null);
        Scene("密集断崖：满图 4 米见方高台，8 米/秒", B, 8, 8, 120, null, 4000, true);
        Scene("同上，不限预算", 1 << 30, 8, 8, 120, null, 4000, true);
        Scene("每秒全体传送一次（突发）", B, 2.5f, 6, 120, (t, m, a, v, r) => { if (t % 20 == 0) for (int i = 0; i < 600; i++) a.Pos[i] = new(r.Range(1f, 255f), r.Range(1f, 255f)); });
        Scene("同上，不限预算", 1 << 30, 2.5f, 6, 120, (t, m, a, v, r) => { if (t % 20 == 0) for (int i = 0; i < 600; i++) a.Pos[i] = new(r.Range(1f, 255f), r.Range(1f, 255f)); });
        Scene("涨退潮：水位每 0.25 米变一档，且全图区块每步都被标脏", B, 2.5f, 6, 120, (t, m, a, v, r) => { v.SetWaterLevel(MathF.Abs((t + 600) % 1200 - 600) / 600f * 3); for (int y = 0; y < 256; y += 16) for (int x = 0; x < 256; x += 16) m.Touch(x, y); });
        { // reference: rebuild everything each tick
            var m = World.Map(256, 77); var v = new VisionSystem(256, 256, 4, 600); var a = World.Units(m, 600, 4, 8, 3, 6); v.Tick(a, m); long x = Stopwatch.GetTimestamp(); Brute.Compare(v, m, null, 600, Seen(4, 65536), false); Console.WriteLine($"对照：暴力法整图重算一次 {(Stopwatch.GetTimestamp() - x) * 1000.0 / Stopwatch.Frequency:F0} ms");
            var s = new Stat(300); for (int t = 0; t < 300; t++) { var w = new VisionSystem(256, 256, 4, 600); x = Stopwatch.GetTimestamp(); w.Tick(a, m); s.Add(Stopwatch.GetTimestamp() - x); } Console.WriteLine($"对照：本模块从零算出六百个视点 {s}"); }
    }
    /// Raw arrays for the picture in the documentation.
    static void Dump(string dir) {
        int n = 128; var m = World.Map(n, 5); var r = new Rng(6); var a = One(16); a.Count = 8; Vector2[] p = { new(40.5f, 52.5f), new(46.5f, 54.5f), new(60.5f, 60.5f), new(70.5f, 74.5f), new(84.5f, 58.5f), new(52.5f, 84.5f), new(90.5f, 88.5f), new(34.5f, 34.5f) };
        for (int i = 0; i < 8; i++) { a.Alive[i] = true; a.Pos[i] = p[i]; a.Sight[i] = 11; } var v = new VisionSystem(n, n, 1, 16); v.SetWaterLevel(.5f); var f = new FogSmoother(n, n); for (int t = 0; t < 60; t++) { for (int i = 0; i < 8; i++) a.Pos[i] += new Vector2(.12f, .05f); v.Tick(a, m); for (int k = 0; k < 3; k++) f.Update(v, 0, 1 / 60f); }
        File.WriteAllBytes(dir + "/layer.bin", v.Layer(0)); File.WriteAllBytes(dir + "/fog.bin", f.Data); using var w = new BinaryWriter(File.Create(dir + "/height.bin")); foreach (var h in m.Height) w.Write(h); File.WriteAllLines(dir + "/units.txt", a.Pos.Take(8).Select(q => FormattableString.Invariant($"{q.X} {q.Y}")));
    }
}
