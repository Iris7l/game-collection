// 数值表的只读视图：从 units.json、buildings.json、techs.json、rules.json 直接读出，电脑不写死任何兵种数字。
// “Kind” 是单位与带武器建筑的统一编号：单位在前，建筑在后。
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using Rts.Core;
namespace Rts.AI;

public enum BRole : byte { Main, Supply, Depot, Barracks, Works, Lab, Tower, Age2, Age3, Special, Heat, Wall, Gate }

public sealed class Weapon {
    public float Damage, Period, Range, MinRange, Area = 1, VsCharge, Burn; public bool Deployed;
    public float Thin, Thick, Grand, Machine, Building, Worker; public float SplashR, ConeR, Push;
}
public sealed class UnitDef {
    public string Id, Name; public int Index, Faction, Tier, Clay, Glaze, Supply; public float Hp, Armor, Speed, Radius, Sight, Mass, Time, Range;
    public bool Worker, Army, Support, Thin, Thick, Grand, Machine, Brace, Deploy, Mend, Charge, Surge, Ambush; public MoveClass Move;
    public int[] BuiltAt = Array.Empty<int>(); public BRole[] Requires = Array.Empty<BRole>(); public Weapon[] Weapons = Array.Empty<Weapon>();
    public float Value;                                    // 造价折算：1 釉料约合 1.6 陶土
}
public sealed class BuildingDef {
    public string Id, Name; public int Index, Faction, W, H, Clay, Glaze, Supply; public BRole Role; public float Hp, Armor, Time, Sight;
    public bool Dropoff, Lowland, Military; public BRole[] Requires = Array.Empty<BRole>(); public Weapon[] Weapons = Array.Empty<Weapon>(); public float Value;
}
public sealed class TechDef {
    public string Id, Name; public int Index, Faction, Tier, At, Clay, Glaze; public float Time; public bool Age; public BRole[] Requires = Array.Empty<BRole>();
    public float[] UnitGain;                               // 每个兵种从这项科技得益的程度，0 到 1
    public JsonElement Effects;
}
public sealed class TideRulesLite { public float Shallow = .5f, WadeSpeed = .7f; }

public sealed class GameDb {
    public const float GlazeWorth = 1.6f;
    public UnitDef[] Units; public BuildingDef[] Buildings; public TechDef[] Techs; public JsonElement Rules;
    public int U, B, K;                                    // 单位数、建筑数、Kind 总数
    public float[] Dps;                                    // [攻击方 * K + 受击方] 有效秒伤，含溅射估计
    public float[] KHp, KRange, KValue;
    public float UplandTrip, FlatTrip, GlazeTrip, MineTime, BatchFactor, KilnHold, Slot3; public int MaxBatch, MaxSupply, ShardCarry;
    public const int Factions = 3; public static int Fac(string s) => s == "xt" ? 0 : s == "js" ? 1 : 2; public float UnderGather = 1, UnderGatherAge = 1;
    public int[] WorkerOf = new int[Factions]; public int[][] RoleOf = new int[Factions][];       // [阵营][角色] 首个该角色建筑，-1 表示没有
    public TideRulesLite Tide = new();

    public static GameDb Load(string dir) {
        var db = new GameDb();
        JsonElement J(string f) => JsonDocument.Parse(File.ReadAllText(Path.Combine(dir, f))).RootElement;
        db.Rules = J("rules.json"); var g = db.Rules.GetProperty("gather");
        db.UplandTrip = F(g, "uplandTrip"); db.FlatTrip = F(g, "flatTrip"); db.GlazeTrip = F(g, "glazeTrip"); db.MineTime = F(g, "mineTime"); db.Slot3 = g.GetProperty("slotEfficiency")[2].GetSingle();
        db.BatchFactor = F(db.Rules.GetProperty("kiln"), "batchFactor"); db.MaxBatch = (int)F(db.Rules.GetProperty("kiln"), "maxBatch");
        db.MaxSupply = (int)F(db.Rules.GetProperty("start"), "maxSupply"); db.KilnHold = F(db.Rules.GetProperty("victory"), "sunkenKilnHold"); db.ShardCarry = (int)F(db.Rules.GetProperty("shards"), "carry");
        db.Tide.Shallow = F(db.Rules.GetProperty("tide"), "shallowDepth"); db.Tide.WadeSpeed = F(db.Rules.GetProperty("tide"), "shallowSpeed");
        var bl = new List<BuildingDef>(); var bid = new Dictionary<string, int>();
        foreach (var e in J("buildings.json").EnumerateArray()) {
            var d = new BuildingDef { Index = bl.Count, Id = S(e, "id"), Name = S(e, "name"), Faction = Fac(S(e, "faction")), W = e.GetProperty("size")[0].GetInt32(), H = e.GetProperty("size")[1].GetInt32(),
                Hp = F(e, "hp"), Armor = F(e, "armor"), Time = F(e, "buildTime"), Sight = F(e, "sight"), Supply = (int)F(e, "supply"), Dropoff = e.TryGetProperty("dropoff", out var dr) && dr.GetBoolean(),
                Lowland = S(e, "placement") == "lowland", Military = S(e, "path") == "military", Requires = Roles(e), Weapons = Weps(e) };
            Cost(e, out d.Clay, out d.Glaze); d.Value = d.Clay + d.Glaze * GlazeWorth;
            d.Role = S(e, "role") switch { "main" => BRole.Main, "supply" => BRole.Supply, "depot" => BRole.Depot, "production" => d.Id.EndsWith("barracks") ? BRole.Barracks : BRole.Works, "research" => BRole.Lab,
                "defense" => BRole.Tower, "age2" => BRole.Age2, "age3" => BRole.Age3, "heat" => BRole.Heat, "wall" => BRole.Wall, "gate" => BRole.Gate, _ => BRole.Special };
            bid[d.Id] = d.Index; bl.Add(d);
        }
        db.Buildings = bl.ToArray(); db.B = bl.Count;
        var ul = new List<UnitDef>(); var uid = new Dictionary<string, int>();
        foreach (var e in J("units.json").EnumerateArray()) {
            var d = new UnitDef { Index = ul.Count, Id = S(e, "id"), Name = S(e, "name"), Faction = Fac(S(e, "faction")), Tier = (int)F(e, "tier"), Hp = F(e, "hp"), Armor = F(e, "armor"), Speed = F(e, "speed"),
                Radius = F(e, "radius"), Sight = F(e, "sight"), Mass = F(e, "mass"), Time = F(e, "buildTime"), Supply = (int)F(e, "supply"), Move = Enum.Parse<MoveClass>(S(e, "move")), Requires = Roles(e), Weapons = Weps(e) };
            Cost(e, out d.Clay, out d.Glaze); d.Value = d.Clay + d.Glaze * GlazeWorth;
            string role = S(e, "role"); d.Worker = role == "worker"; d.Army = role == "army"; d.Support = role == "support";
            foreach (var t in e.GetProperty("tags").EnumerateArray()) switch (t.GetString()) { case "thin": d.Thin = true; break; case "thick": d.Thick = true; break; case "grand": d.Grand = true; break; case "machine": d.Machine = true; break; }
            foreach (var a in e.GetProperty("abilities").EnumerateArray()) switch (a.GetString()) { case "brace": d.Brace = true; break; case "deploy": d.Deploy = true; break; case "mend": d.Mend = true; break; case "charge": d.Charge = true; break; case "surge": d.Surge = true; break; case "ambush": d.Ambush = true; break; }
            var at = new List<int>(); foreach (var a in e.GetProperty("builtAt").EnumerateArray()) if (bid.TryGetValue(a.GetString(), out int bi)) at.Add(bi); d.BuiltAt = at.ToArray();
            foreach (var w in d.Weapons) d.Range = MathF.Max(d.Range, w.Range);
            uid[d.Id] = d.Index; ul.Add(d); if (d.Worker) db.WorkerOf[d.Faction] = d.Index;
        }
        db.Units = ul.ToArray(); db.U = ul.Count; db.K = db.U + db.B;
        for (int f = 0; f < Factions; f++) { db.RoleOf[f] = new int[13]; Array.Fill(db.RoleOf[f], -1); foreach (var b in bl) if (b.Faction == f && db.RoleOf[f][(int)b.Role] < 0) db.RoleOf[f][(int)b.Role] = b.Index; }
        db.BuildMatrix();
        if (db.Rules.GetProperty("factions").TryGetProperty("ny", out var nr)) { db.UnderGather = F(nr, "underGather"); db.UnderGatherAge = .9f; }
        var tl = new List<TechDef>();
        foreach (var e in J("techs.json").EnumerateArray()) {
            var d = new TechDef { Index = tl.Count, Id = S(e, "id"), Name = S(e, "name"), Faction = Fac(S(e, "faction")), Tier = (int)F(e, "tier"), Age = S(e, "kind") == "age", Time = F(e, "time"), Requires = Roles(e), At = bid.TryGetValue(S(e, "at"), out int a) ? a : -1, Effects = e.GetProperty("effects"), UnitGain = new float[db.U] };
            Cost(e, out d.Clay, out d.Glaze); db.TechGain(d, uid); tl.Add(d);
        }
        db.Techs = tl.ToArray(); return db;
    }
    static float F(JsonElement e, string k) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetSingle() : 0;
    static string S(JsonElement e, string k) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : "";
    static void Cost(JsonElement e, out int c, out int g) { var k = e.GetProperty("cost"); c = (int)F(k, "clay"); g = (int)F(k, "glaze"); }
    static BRole[] Roles(JsonElement e) {
        var l = new List<BRole>(); if (e.TryGetProperty("requires", out var r)) foreach (var x in r.EnumerateArray()) l.Add(x.GetString() switch { "age2" => BRole.Age2, "age3" => BRole.Age3, "barracks" => BRole.Barracks, "works" => BRole.Works, "lab" => BRole.Lab, _ => BRole.Main }); return l.ToArray();
    }
    static Weapon[] Weps(JsonElement e) {
        var l = new List<Weapon>(); if (!e.TryGetProperty("weapons", out var ws)) return l.ToArray();
        foreach (var w in ws.EnumerateArray()) {
            var d = new Weapon { Damage = F(w, "damage"), Period = F(w, "period"), Range = F(w, "range"), MinRange = F(w, "minRange"), VsCharge = F(w, "bonusVsCharge"), Push = F(w, "push"), Deployed = w.TryGetProperty("deployed", out var dp) && dp.GetBoolean() };
            var b = w.GetProperty("bonus"); d.Thin = F(b, "thin"); d.Thick = F(b, "thick"); d.Grand = F(b, "grand"); d.Machine = F(b, "machine"); d.Building = F(b, "building"); d.Worker = F(b, "worker");
            // 溅射按“落点附近每 1.6 平方米一人”的常见会战密度折算成等效目标数，上限三人；锥形同理。
            if (w.TryGetProperty("splash", out var sp)) { float a = 1, pr = 0; foreach (var ring in sp.EnumerateArray()) { float r = ring[0].GetSingle(), k = ring[1].GetSingle(); a += k * MathF.PI * ((r + .3f) * (r + .3f) - pr * pr) / 4f; pr = r + .3f; d.SplashR = r; } d.Area = MathF.Min(3f, a); }
            if (w.TryGetProperty("cone", out var co)) { d.ConeR = co[0].GetSingle(); d.Area = MathF.Min(3f, 1 + d.ConeR * d.ConeR * co[1].GetSingle() * .0087f / 3f); }
            if (w.TryGetProperty("burn", out var bu)) d.Burn = bu[0].GetSingle();
            l.Add(d);
        }
        return l.ToArray();
    }
    /// 说明.md 结算约定第 1 条，不含金缮、余温与高差。
    public float Hit(Weapon w, int kind) {
        if (kind >= U) { var b = Buildings[kind - U]; return MathF.Max(w.Damage * .2f, w.Damage + w.Building - b.Armor); }
        var d = Units[kind]; float x = w.Damage; if (d.Thin) x += w.Thin; if (d.Thick) x += w.Thick; if (d.Grand) x += w.Grand; if (d.Machine) x += w.Machine; if (d.Worker) x += w.Worker; if (d.Charge) x += w.VsCharge;
        return MathF.Max(w.Damage * .2f, x - d.Armor);
    }
    void BuildMatrix() {
        Dps = new float[K * K]; KHp = new float[K]; KRange = new float[K]; KValue = new float[K];
        for (int i = 0; i < K; i++) {
            var ws = i < U ? Units[i].Weapons : Buildings[i - U].Weapons; KHp[i] = i < U ? Units[i].Hp : Buildings[i - U].Hp; KValue[i] = i < U ? Units[i].Value : Buildings[i - U].Value;
            foreach (var w in ws) KRange[i] = MathF.Max(KRange[i], w.Range);
            for (int j = 0; j < K; j++) {
                float best = 0; foreach (var w in ws) { float d = (Hit(w, j) * (j < U ? w.Area : 1) + w.Burn * 1.2f) / w.Period; if (w.Deployed) d *= .8f; best = MathF.Max(best, d); }
                // 射程优势折成多打的时间；近战打远程要先挨几下。
                Dps[i * K + j] = best * (1 + MathF.Min(.35f, (i < U ? KRange[i] : 8) * .035f));
            }
        }
    }
    void TechGain(TechDef d, Dictionary<string, int> uid) {
        foreach (var fx in d.Effects.EnumerateArray()) {
            string target = S(fx, "target"), path = S(fx, "path");
            if (target == "unit") {
                if (fx.TryGetProperty("ids", out var ids)) foreach (var x in ids.EnumerateArray()) { if (uid.TryGetValue(x.GetString(), out int u)) d.UnitGain[u] += .5f; }
                else if (fx.TryGetProperty("tags", out var tags)) foreach (var x in tags.EnumerateArray()) for (int u = 0; u < U; u++) { var q = Units[u]; if (q.Faction == d.Faction && !q.Worker && (x.GetString() == "thin" ? q.Thin : q.Thick)) d.UnitGain[u] += .55f; }
            } else if (target == "rule") for (int u = 0; u < U; u++) {
                var q = Units[u]; if (q.Faction != d.Faction || q.Worker) continue;
                if (path.StartsWith("abilities.deploy") && q.Deploy || path.StartsWith("abilities.mend") && q.Mend || path.StartsWith("abilities.charge") && q.Charge || path.StartsWith("abilities.surge") && q.Surge) d.UnitGain[u] += .4f;
                else if (path.StartsWith("combat.heat") || path.StartsWith("factions.js")) d.UnitGain[u] += .12f;
                else if (path.StartsWith("tide.shallowSpeed") || path.StartsWith("factions.xt")) d.UnitGain[u] += .1f; else if (path.StartsWith("factions.ny.ambush")) d.UnitGain[u] += q.Ambush ? .5f : 0; else if (path.StartsWith("factions.ny")) d.UnitGain[u] += .12f;
            }
        }
    }
    /// 兰彻斯特平方律的分兵种近似：返回 a 对 b 的战力比，1 为均势。hpScale 是平均剩余生命比例。
    public float Ratio(ReadOnlySpan<float> a, ReadOnlySpan<float> b, float aHp = 1, float bHp = 1) {
        float ha = 0, hb = 0; for (int i = 0; i < K; i++) { ha += a[i] * MathF.Min(KHp[i], 900); hb += b[i] * MathF.Min(KHp[i], 900); }
        if (hb <= 0) return 9; if (ha <= 0) return .05f;
        float da = 0, dbb = 0;
        for (int i = 0; i < K; i++) if (a[i] > 0) for (int j = 0; j < K; j++) if (b[j] > 0) { da += a[i] * Dps[i * K + j] * b[j] * MathF.Min(KHp[j], 900) / hb; dbb += b[j] * Dps[j * K + i] * a[i] * MathF.Min(KHp[i], 900) / ha; }
        return Math.Clamp(MathF.Sqrt((da * ha * aHp + .01f) / (dbb * hb * bHp + .01f)), .05f, 9f);
    }
}
