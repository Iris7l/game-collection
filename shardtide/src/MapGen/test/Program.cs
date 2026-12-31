using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.Numerics; using Rts.Core; using Rts.MapGen;
static class P {
    static void Save(string dir, string name, MapData m, MapReport r) { Directory.CreateDirectory(dir); File.WriteAllText(Path.Combine(dir, name + ".json"), MapJson.Write(m, r)); File.WriteAllText(Path.Combine(dir, name + ".analysis.json"), MapJson.Write(MapAnalysis.Build(m))); }
    static int Main(string[] a) {
        string cmd = a.Length > 0 ? a[0] : "test";
        if (cmd == "sheet") {            // sheet <dir> <seed> [attempts] : one of everything
            foreach (Template t in Enum.GetValues<Template>()) for (int n = 2; n <= 4; n++) if (Layouts.Supports(t, n)) { var sw = Stopwatch.StartNew(); var m = MapMaker.Make(new MapSpec { Template = t, Players = n, Seed = ulong.Parse(a[2]), Attempts = a.Length > 3 ? int.Parse(a[3]) : 14, Uneven = a.Length > 4 }, out var r); Console.WriteLine($"{t}-{n} {m.W}x{m.H} {sw.ElapsedMilliseconds}ms {r}"); Save(a[1], $"{(int)t}{t}-{n}", m, r); }
            return 0;
        }
        return Tests.Run(a);
    }
}
