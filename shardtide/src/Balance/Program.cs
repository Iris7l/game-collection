// Command line for the balance tools. Results go to OUT (default ./out) as CSV; tools/plot.py draws them.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Rts.Balance;
static class Program {
    public static string Out = Environment.GetEnvironmentVariable("OUT") ?? "out";
    static int Main(string[] a) {
        Directory.CreateDirectory(Out); var sw = Stopwatch.StartNew(); var d = GameData.Load(); string c = a.Length > 0 ? a[0] : "help";
        switch (c) {
            case "matrix": Matrix(d, a.Length > 1 && a[1] == "full"); break;
            case "tune": new Tuner(d).Run(1000000, double.Parse(a[1]), Out + "/tuned.json"); break;
            case "duel": { var q = new Duel(); if (a.Length > 6) { q.MicroA = a[6].Contains('m'); q.HeatA = a[6].Contains('h') ? 1 : 0; q.HeatB = a[6].Contains('H') ? 1 : 0; q.MicroB = a[6].Contains('M'); } for (ulong s = 1; s <= 3; s++) { var r = q.Run(d, d.Unit(a[1]), int.Parse(a[2]), d, d.Unit(a[3]), int.Parse(a[4]), Enum.Parse<Arena>(a[5]), s); Console.WriteLine($"{r.NA}x{a[1]} vs {r.NB}x{a[3]}: score {r.Score:F2} left {r.LeftA:F2}/{r.LeftB:F2} {r.Seconds:F1}s"); } break; }
            default: Console.WriteLine("matrix [full] | duel a na b nb Open|Choke|High [mhMH]"); break;
        }
        Console.WriteLine($"[{sw.Elapsed.TotalSeconds:F1}s]"); return 0;
    }
    public static void Matrix(GameData d, bool full) {
        var us = new List<UnitDef>(); foreach (var u in d.Units) if (u.Army) us.Add(u); int n = us.Count; var scales = full ? new[] { 5, 20, 60 } : new[] { 20 }; var fields = full ? new[] { Arena.Open, Arena.Choke, Arena.High } : new[] { Arena.Open };
        var jobs = new List<(int, int, int, int)>(); for (int s = 0; s < scales.Length; s++) for (int f = 0; f < fields.Length; f++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) if (fields[f] != Arena.Open || i <= j) jobs.Add((s, f, i, j));
        var res = new float[scales.Length, fields.Length, n, n];
        Parallel.ForEach(jobs, new ParallelOptions { MaxDegreeOfParallelism = 4 }, () => new Duel(), (q, _, duel) => { var (s, f, i, j) = q; float v = i == j && fields[f] == Arena.Open ? 1 : duel.BreakEven(d, us[i], d, us[j], scales[s] * 65f, fields[f], scales[s] == 60 ? 1 : 2); res[s, f, i, j] = v; if (fields[f] == Arena.Open) res[s, f, j, i] = 1 / MathF.Max(v, .01f); return duel; }, _ => { });
        for (int s = 0; s < scales.Length; s++) for (int f = 0; f < fields.Length; f++) {
            var sb = new StringBuilder("id"); foreach (var u in us) sb.Append(',').Append(u.Id); sb.AppendLine(); for (int i = 0; i < n; i++) { sb.Append(us[i].Id); for (int j = 0; j < n; j++) sb.Append(',').Append(res[s, f, i, j].ToString("F3")); sb.AppendLine(); } File.WriteAllText($"{Out}/even_{scales[s]}_{fields[f]}.csv", sb.ToString());
            Console.WriteLine($"-- {scales[s]} 人 {fields[f]}（行方需要列方几倍造价才打平；小于 1 占优）"); Console.Write("          "); foreach (var u in us) Console.Write($"{u.Id[3..],7}"); Console.WriteLine();
            for (int i = 0; i < n; i++) { Console.Write($"{us[i].Id,-10}"); for (int j = 0; j < n; j++) Console.Write($"{res[s, f, i, j],7:F2}"); Console.WriteLine(); }
        }
    }
}
