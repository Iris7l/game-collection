// 难度、性格、开局全部来自 data/ 下的 JSON。难度只含反应、指令上限、战线数、可用战术与失误率，没有任何资源字段。
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;
namespace Rts.AI;

[Flags] public enum Tac : uint {
    None = 0, Scout = 1, Rescout = 2, Batch = 4, Flats = 8, Expand = 16, Counter = 32, Harass = 64, Cover = 128, Evacuate = 256, TideWindow = 512, FightEval = 1024, Regroup = 2048,
    SafeRoute = 4096, Shards = 8192, Wreck = 16384, Kiln = 32768, Pincer = 65536, Ambush = 131072, WorkerFlee = 262144, Tech = 524288, Repair = 1048576, Towers = 2097152, Learn = 4194304
}
public sealed class Difficulty {
    public string Id { get; set; } public string Name { get; set; } public string Desc { get; set; }
    public float Reaction { get; set; } = .5f;             // 秒：从看见到下令
    public float Glance { get; set; } = 1;                 // 秒：多久回头看一眼家里（生产、采集、建造）
    public float Apm { get; set; } = 100; public float Burst { get; set; } = 4;
    public int Fronts { get; set; } = 1;                   // 同时照看的战线数（不含守家）
    public float Lapse { get; set; } = 0;                  // 每次决策走神的概率
    public float TideMargin { get; set; } = 8;             // 涨潮前撤离预留的秒数，负数表示会撤晚
    public float FightNoise { get; set; } = 0;             // 估计胜算的误差幅度
    public string[] Tactics { get; set; } = Array.Empty<string>();
    [JsonIgnore] public Tac Flags;
}
public sealed class Personality {
    public string Id { get; set; } public string Name { get; set; } public string Motto { get; set; }
    public float Expand { get; set; } = 1; public float Harass { get; set; } = 1; public float Assault { get; set; } = 1; public float Defend { get; set; } = 1; public float Tech { get; set; } = 1;
    public float AttackRatio { get; set; } = 1.2f; public float RetreatRatio { get; set; } = .75f; public float Risk { get; set; } = .5f;
    public int FirstAttackArmy { get; set; } = 10; public float WorkerShare { get; set; } = .4f; public float TowerWish { get; set; } = 1; public string Age2 { get; set; } = "economy"; public string Age3 { get; set; } = "military";
    public Dictionary<string, float> Openings { get; set; } = new(); public Dictionary<string, float> UnitTaste { get; set; } = new();
    public string[] Resign { get; set; } = Array.Empty<string>();
}
public sealed class OpeningStep { public string Do { get; set; } public int At { get; set; } public int N { get; set; } = 1; [JsonIgnore] public BRole Role; }
public sealed class Opening {
    public string Id { get; set; } public string Name { get; set; } public OpeningStep[] Steps { get; set; } public int Workers { get; set; } = 20;
    public float Until { get; set; } = 300; public bool Shore { get; set; }     // Shore：第一次低潮就把兵压上滩涂
}
public sealed class AiConfig {
    public Difficulty[] Levels; public Personality[] Styles; public Opening[] Openings; public Dictionary<string, string[]> LogText;
    public static AiConfig Load(string dir) {
        var o = new JsonSerializerOptions { PropertyNameCaseInsensitive = true, ReadCommentHandling = JsonCommentHandling.Skip, AllowTrailingCommas = true };
        T L<T>(string f) => JsonSerializer.Deserialize<T>(File.ReadAllText(Path.Combine(dir, f)), o);
        var c = new AiConfig { Levels = L<Difficulty[]>("difficulty.json"), Styles = L<Personality[]>("personality.json"), Openings = L<Opening[]>("openings.json"), LogText = L<Dictionary<string, string[]>>("log_zh.json") };
        foreach (var d in c.Levels) foreach (var t in d.Tactics) d.Flags |= Enum.Parse<Tac>(t, true);
        foreach (var p in c.Openings) foreach (var s in p.Steps) s.Role = Enum.Parse<BRole>(s.Do, true);
        return c;
    }
    public Personality Style(string id) { foreach (var s in Styles) if (s.Id == id) return s; throw new ArgumentException("没有这种性格：" + id); }
}
