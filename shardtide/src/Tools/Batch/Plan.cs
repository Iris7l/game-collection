// A plan says which matches to play. It expands to a fixed list, so the same plan file always produces the same matches in the same order.
using System;
using System.Collections.Generic;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
namespace Rts.Tools;

public static class J {
    public static readonly JsonSerializerOptions Line = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase, DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping, ReadCommentHandling = JsonCommentHandling.Skip, AllowTrailingCommas = true };
    public static readonly JsonSerializerOptions Pretty = new(Line) { WriteIndented = true };
    public static string ToLine<T>(T v) => JsonSerializer.Serialize(v, Line);
    public static T Read<T>(string text) => JsonSerializer.Deserialize<T>(text, Line);
}

public sealed class MatchupSpec { public string Group { get; set; } public SeatSpec A { get; set; } public SeatSpec B { get; set; } public int Pairs { get; set; } = 100; public string[] Maps { get; set; } }

public sealed class Plan {
    public string Name { get; set; } = "plan";
    public string Dll { get; set; }                        // assembly holding the factory; null = the built-in stand-in
    public string Factory { get; set; } = "stub";          // full type name, or "stub"
    public string MasterSeed { get; set; } = "1";
    public bool Swap { get; set; } = true;                 // play each seed twice with swapped seats
    public string[] Maps { get; set; } = { "default" };
    public int MaxTicks { get; set; } = 48000; public int SampleTicks { get; set; } = 200;
    public int RecheckEvery { get; set; } = 20;            // every n-th match is run again to prove determinism; 0 = off
    public double TimeoutSec { get; set; } = 600;
    public Dictionary<string, string> Options { get; set; } = new();
    public Dictionary<string, Dictionary<string, string>> MatchOptions { get; set; } = new();   // per match id, used by tests and for reproductions
    public List<MatchupSpec> Matchups { get; set; } = new();

    public static Plan Load(string path) {
        var p = J.Read<Plan>(File.ReadAllText(path)) ?? throw new InvalidDataException("empty plan"); if (p.Matchups.Count == 0) throw new InvalidDataException("plan has no matchups");
        if (p.Dll != null) p.Dll = Path.GetFullPath(p.Dll, Path.GetDirectoryName(Path.GetFullPath(path))); return p;
    }

    /// SplitMix64 over (master, matchup, pair): seeds never repeat between matchups and do not move when another matchup is added at the end or gets more pairs.
    public static ulong SeedFor(ulong master, int matchup, int pair) { ulong z = master + 0x9E3779B97F4A7C15UL * (ulong)(matchup * 1000003L + pair + 1); z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL; z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL; z ^= z >> 31; return z == 0 ? 1 : z; }

    public List<MatchSpec> Expand() {
        ulong master = MasterSeed.StartsWith("0x") ? Convert.ToUInt64(MasterSeed[2..], 16) : ulong.Parse(MasterSeed); var list = new List<MatchSpec>(); int id = 0, pairId = 0;
        for (int m = 0; m < Matchups.Count; m++) {
            var mu = Matchups[m]; var maps = mu.Maps ?? Maps;
            for (int p = 0; p < mu.Pairs; p++, pairId++) for (int s = 0; s < (Swap ? 2 : 1); s++) {
                var opt = new Dictionary<string, string>(Options); if (MatchOptions.TryGetValue(id.ToString(), out var extra)) foreach (var kv in extra) opt[kv.Key] = kv.Value;
                list.Add(new MatchSpec { Id = id++, Pair = pairId, Swapped = s == 1, Group = mu.Group ?? $"{mu.A.Faction}-{mu.B.Faction}", Map = maps[p % maps.Length], Seed = SeedFor(master, m, p), Seats = s == 1 ? new[] { mu.B, mu.A } : new[] { mu.A, mu.B }, MaxTicks = MaxTicks, SampleTicks = SampleTicks, Options = opt });
            }
        }
        return list;
    }

    /// Everything that can change a result: the plan itself and the bytes of every dll beside the factory. Resuming with a different fingerprint is refused.
    public string Fingerprint() {
        using var h = IncrementalHash.CreateHash(HashAlgorithmName.SHA256); h.AppendData(Encoding.UTF8.GetBytes(J.ToLine(new { Factory, MasterSeed, Swap, Maps, MaxTicks, SampleTicks, Options, MatchOptions, Matchups })));
        if (Dll != null) { var files = Directory.GetFiles(Path.GetDirectoryName(Dll), "*.dll"); Array.Sort(files, StringComparer.Ordinal); foreach (var f in files) { h.AppendData(Encoding.UTF8.GetBytes(Path.GetFileName(f))); h.AppendData(SHA256.HashData(File.ReadAllBytes(f))); } }
        else h.AppendData(typeof(Plan).Module.ModuleVersionId.ToByteArray());
        return Convert.ToHexString(h.GetHashAndReset())[..16].ToLowerInvariant();
    }

    public IMatchFactory CreateFactory() {
        if (Dll == null && Factory == "stub") return new StubFactory();
        var asm = PluginLoader.Load(Dll ?? throw new InvalidDataException("plan.dll is required for " + Factory)); var t = asm.GetType(Factory, false) ?? throw new InvalidDataException($"{Factory} not found in {Dll}");
        return Activator.CreateInstance(t) as IMatchFactory ?? throw new InvalidDataException($"{Factory} does not implement Rts.Tools.IMatchFactory");
    }
}
