// Local search over a short list of unit numbers. Every wish is a range for a break-even ratio; the loss is how far
// outside its range each pair lies, plus pull towards the current value so that nothing drifts without a reason.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Rts.Core;
namespace Rts.Balance;
public sealed class Tuner {
    public sealed class Knob { public string Kind, Id, Path; public double Lo, Hi, Step, V, V0; }
    public readonly List<Knob> Knobs = new(); public readonly List<UnitDef> Us = new(); readonly GameData basis; readonly float[,] lo, hi, wt; readonly int n; const float Budget = 1300;
    /// Who is meant to beat whom. "a>b" = a is a counter of b: wins with 80% of the money, loses with 50%.
    public static readonly string[] Counters = {
        "xt_spear>js_jar","xt_lotus>js_jar","xt_urn>js_jar", "xt_sling>js_ember","xt_gourd>js_ember", "xt_spear>js_tile","xt_sling>js_tile","xt_heron>js_tile", "xt_spear>js_rhino","xt_gourd>js_rhino", "xt_heron>js_dragon","xt_gourd>js_dragon", "xt_spear>js_walker","xt_gourd>js_walker",
        "js_ember>xt_spear","js_walker>xt_spear","js_dragon>xt_spear", "js_jar>xt_sling","js_rhino>xt_sling","js_walker>xt_sling", "js_jar>xt_heron","js_ember>xt_heron", "js_tile>xt_lotus","js_rhino>xt_lotus", "js_tile>xt_gourd","js_dragon>xt_gourd", "js_tile>xt_urn","js_dragon>xt_urn",
        "xt_sling>xt_spear","xt_heron>xt_sling","xt_spear>xt_heron","xt_heron>xt_lotus","xt_lotus>xt_gourd","xt_spear>xt_urn","js_tile>js_jar","js_jar>js_ember","js_ember>js_tile","js_tile>js_rhino","js_rhino>js_dragon","js_tile>js_walker" };
    public Tuner(GameData d) {
        basis = d; foreach (var u in d.Units) if (u.Army) Us.Add(u); n = Us.Count; lo = new float[n, n]; hi = new float[n, n]; wt = new float[n, n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { lo[i, j] = .56f; hi[i, j] = 1.8f; wt[i, j] = .5f; }
        int I(string s) => Us.FindIndex(u => u.Id == s); foreach (var c in Counters) { var p = c.Split('>'); int i = I(p[0]), j = I(p[1]); lo[i, j] = .56f; hi[i, j] = .76f; wt[i, j] = Us[i].Faction != Us[j].Faction ? 3 : 1.2f; lo[j, i] = 1 / .76f; hi[j, i] = 1 / .56f; wt[j, i] = 0; }
        void K(string id, string path, double a, double b, double st) { double v; if (id == null) v = d.R(path); else { var u = d.Unit(id); v = Get(u, path); } Knobs.Add(new Knob { Kind = id == null ? "rule" : "unit", Id = id, Path = path, Lo = a, Hi = b, Step = st, V = v, V0 = v }); }
        const string W0 = "weapons.0.", W1 = "weapons.1."; 
        K("xt_spear", "hp", 80, 120, 5); K("xt_spear", W0 + "damage", 9, 13, 1); K("xt_spear", W0 + "bonus.thick", 0, 5, 1); K("xt_spear", W0 + "bonus.grand", 6, 20, 1); K("xt_spear", W0 + "bonusVsCharge", 3, 16, 1);
        K("xt_sling", "hp", 50, 75, 2); K("xt_sling", W0 + "damage", 7, 11, 1); K("xt_sling", W0 + "bonus.thin", 3, 10, 1); K("xt_sling", W0 + "period", 1.2, 1.7, .1);
        K("xt_heron", "hp", 110, 190, 5); K("xt_heron", W0 + "damage", 11, 19, 1); K("xt_heron", W0 + "bonus.machine", 0, 14, 2);
        K("xt_lotus", "hp", 110, 190, 5); K("xt_lotus", W1 + "damage", 24, 44, 2); K("xt_lotus", W1 + "bonus.thick", 10, 40, 2); K("xt_lotus", W0 + "damage", 9, 15, 1);
        K("xt_gourd", "hp", 170, 270, 10); K("xt_gourd", W0 + "damage", 12, 22, 1); K("xt_gourd", W0 + "bonus.grand", 4, 24, 1); K("xt_gourd", W0 + "bonus.machine", 2, 16, 1); K("xt_gourd", W0 + "period", 1.2, 1.7, .1);
        K("xt_urn", "hp", 500, 800, 20); K("xt_urn", W0 + "damage", 32, 60, 2); K("xt_urn", W0 + "bonus.building", 20, 50, 5);
        K("js_jar", "hp", 115, 175, 5); K("js_jar", W0 + "damage", 9, 14, 1); K("js_ember", "hp", 60, 100, 5); K("js_ember", W0 + "damage", 6, 12, 1); K("js_ember", W0 + "bonus.thin", 2, 9, 1);
        K("js_tile", "hp", 70, 110, 5); K("js_tile", W0 + "damage", 12, 22, 1); K("js_tile", W0 + "bonus.thick", 8, 26, 1); K("js_tile", W0 + "bonus.grand", 0, 22, 1);
        K("js_rhino", "hp", 210, 330, 10); K("js_rhino", W0 + "damage", 14, 26, 1); K(null, "abilities.charge.damage", 14, 40, 2); K("js_dragon", "hp", 150, 260, 10); K("js_dragon", W0 + "damage", 36, 56, 2); K("js_dragon", W0 + "bonus.grand", 0, 44, 4);
        K("js_walker", "hp", 600, 960, 20); K("js_walker", W0 + "damage", 16, 28, 1); K("js_walker", W0 + "bonus.thin", 0, 12, 1);
    }
    static double Get(UnitDef u, string p) { if (p == "hp") return u.Hp; var w = u.Weapons[p[8] - '0']; return Math.Round(p[10..] switch { "damage" => w.Damage, "period" => w.Period, "bonusVsCharge" => w.VsCharge, "bonus.thin" => w.BThin, "bonus.thick" => w.BThick, "bonus.grand" => w.BGrand, "bonus.machine" => w.BMachine, "bonus.building" => w.BBuilding, _ => throw new Exception(p) }, 3); }
    public GameData Build() { var g = basis; foreach (var k in Knobs) if (k.V != k.V0) g = g.Edit(k.Kind, k.Id, k.Path, "set", k.V); return g; }
    readonly Duel[] duels = { new(), new(), new(), new() };
    public void Eval(GameData g, float[,] m, int only) {
        var jobs = new List<(int, int)>(); for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (only < 0 || i == only || j == only) jobs.Add((i, j)); int next = -1;
        Parallel.For(0, 4, new ParallelOptions { MaxDegreeOfParallelism = 4 }, t => { int q; while ((q = System.Threading.Interlocked.Increment(ref next)) < jobs.Count) { var (i, j) = jobs[q]; var a = g.Unit(Us[i].Id); var b = g.Unit(Us[j].Id); float v = MathF.Sqrt(duels[t].BreakEven(g, a, g, b, Budget, Arena.Open, 2) / MathF.Max(.01f, duels[t].BreakEven(g, b, g, a, Budget, Arena.Open, 2))); m[i, j] = v; m[j, i] = 1 / MathF.Max(.05f, v); } });
    }
    public float Loss(GameData g, float[,] m) {
        float L = 0; for (int i = 0; i < n; i++) { float row = 0; for (int j = 0; j < n; j++) { if (i == j) continue; float v = MathF.Log(m[i, j]); row += v; float o = v < MathF.Log(lo[i, j]) ? MathF.Log(lo[i, j]) - v : v > MathF.Log(hi[i, j]) ? v - MathF.Log(hi[i, j]) : 0; L += wt[i, j] * (o * o * 8 + o); } row /= n - 1; float r = MathF.Max(0, MathF.Abs(row) - .12f); L += 14 * r * r * 4; }
        // pace: a unit hitting its own kind should fell it in about 8 to 12 seconds
        foreach (var u0 in Us) { var u = g.Unit(u0.Id); if (u.Tier > 2 || u.Deploy) continue; var w = u.Weapons[0]; float d = MathF.Max(w.Damage * .2f, w.Damage + w.Bonus(u) - u.Armor), t = u.Hp / d * w.Period, top = (u.Tags & Tag.Thick) != 0 ? 16 : 11, bot = 5.5f; float o = MathF.Max(0, MathF.Max(MathF.Log(t / top), MathF.Log(bot / t))); L += 6 * o * o * 3; }
        foreach (var k in Knobs) { double span = (k.Hi - k.Lo); float q = (float)((k.V - k.V0) / span); L += .12f * q * q; } return L;
    }
    public void Run(int iters, double seconds, string outFile) {
        var rng = new Rng(20261224); var m = new float[n, n]; for (int i = 0; i < n; i++) m[i, i] = 1; var g = Build(); Eval(g, m, -1); float best = Loss(g, m); Console.WriteLine($"start {best:F3}"); var sw = System.Diagnostics.Stopwatch.StartNew(); int acc = 0, it = 0;
        for (; it < iters && sw.Elapsed.TotalSeconds < seconds; it++) {
            var k = Knobs[rng.Range(0, Knobs.Count)]; var k2 = rng.Range(0, 3) == 0 ? Knobs[rng.Range(0, Knobs.Count)] : null; if (k2 != null && k2.Id != k.Id) k2 = null; double o1 = k.V, o2 = k2?.V ?? 0;
            int st = rng.Range(1, 4); k.V = Math.Round(Math.Clamp(k.V + (rng.Range(0, 2) * 2 - 1) * st * k.Step, k.Lo, k.Hi), 3); if (k2 != null && k2 != k) k2.V = Math.Round(Math.Clamp(k2.V + (rng.Range(0, 2) * 2 - 1) * k2.Step, k2.Lo, k2.Hi), 3); if (k.V == o1 && (k2 == null || k2.V == o2)) continue;
            var m2 = (float[,])m.Clone(); var g2 = Build(); int only = Us.FindIndex(u => u.Id == (k.Id ?? "js_rhino")); Eval(g2, m2, only); float L = Loss(g2, m2); float temp = .06f * MathF.Max(0, 1 - (float)(sw.Elapsed.TotalSeconds / seconds) * 1.3f);
            if (L < best + temp * rng.Float()) { best = L; m = m2; acc++; } else { k.V = o1; if (k2 != null) k2.V = o2; } if (it % 100 == 0) Console.WriteLine($"{it} {best:F3}");
        }
        g = Build(); Eval(g, m, -1); Console.WriteLine($"end {Loss(g, m):F3} after {it} tries, {acc} kept");
        var sb = new StringBuilder("{\"title\":\"调平\",\"changes\":[\n"); bool first = true; foreach (var k in Knobs) if (k.V != k.V0) { Console.WriteLine($"  {k.Id ?? "rule"} {k.Path}: {k.V0} -> {k.V}"); if (!first) sb.Append(",\n"); first = false; sb.Append($"{{\"file\":\"{(k.Kind == "rule" ? "rules" : "units")}\",{(k.Id == null ? "" : $"\"id\":\"{k.Id}\",")}\"path\":\"{k.Path}\",\"value\":{k.V}}}"); } sb.Append("\n]}"); File.WriteAllText(outFile, sb.ToString());
        Console.Write("          "); foreach (var u in Us) Console.Write($"{u.Id[3..],7}"); Console.WriteLine(); for (int i = 0; i < n; i++) { Console.Write($"{Us[i].Id,-10}"); for (int j = 0; j < n; j++) Console.Write(wt[i, j] > 1 ? $"{(m[i, j] <= .8f && m[i, j] >= .5f ? " " : "!") + m[i, j].ToString("F2") + "*",7}" : $"{m[i, j],7:F2}"); Console.WriteLine(); }
    }
}
