// JSON 节点 → 定义对象。缺省值集中在这里；凡是数值表里还没有、由内核补上的参数都在行尾注明“缺省”。
using System;
using System.Text.Json.Nodes;
using Rts.Core;
using static Rts.Sim.GameData;
namespace Rts.Sim;

static class Baker {
    static readonly string[] TagNames = { "thin", "thick", "grand", "machine", "building", "worker" };
    static readonly string[] AbilityNames = { "brace", "deploy", "mend", "surge", "charge", "field_kiln", "aura_heat", "build_wall", "brazier", "reveal", "plunge", "aura_damp", "ambush", "burrow" };
    static readonly string[] RoleNames = { "", "worker", "army", "support", "main", "supply", "depot", "production", "research", "defense", "age2", "age3", "special", "heat", "wall", "gate" };

    static void Common(JsonNode n, EntityDef d, int index) {
        d.Id = S(n, "id"); d.Name = S(n, "name"); d.Faction = S(n, "faction"); d.Index = index; d.Role = (Role)Math.Max(0, Array.IndexOf(RoleNames, S(n, "role")));
        foreach (var t in Strs(n["tags"])) { int k = Array.IndexOf(TagNames, t); if (k >= 0) d.Tags |= (Tag)(1 << k); }
        if (d.Role == Role.Worker) d.Tags |= Tag.Worker;
        foreach (var a in Strs(n["abilities"])) { int k = Array.IndexOf(AbilityNames, a); if (k >= 0) d.Abilities |= (Ability)(1 << k); }
        d.Hp = F(n, "hp"); d.Armor = F(n, "armor"); d.Sight = F(n, "sight", 9); d.Clay = (int)F(n["cost"], "clay"); d.Glaze = (int)F(n["cost"], "glaze"); d.BuildTime = Math.Max(1, Det.Ticks(F(n, "buildTime")));
        d.Requires = Strs(n["requires"]); var w = n["weapons"] as JsonArray; d.Weapons = new WeaponDef[w?.Count ?? 0];
        for (int i = 0; i < d.Weapons.Length; i++) { d.Weapons[i] = Weapon(w[i]); if (d.Weapons[i].Deployed) d.Deployed = i; else if (d.Packed < 0) d.Packed = i; }
    }
    public static UnitDef Unit(JsonNode n, int i) {
        var d = new UnitDef(); Common(n, d, i); d.Move = Enum.Parse<MoveClass>(S(n, "move", "Light")); d.Speed = F(n, "speed"); d.Radius = F(n, "radius"); d.Mass = F(n, "mass", 1); d.Turn = F(n, "turn", 720) * Det.Deg;
        d.Supply = (int)F(n, "supply"); d.BuiltAt = Strs(n["builtAt"]); if (n["split"] is JsonArray sp) { d.Split = sp[0].GetValue<string>(); d.SplitN = (int)Num(sp[1]); } return d;
    }
    public static BuildingDef Building(JsonNode n, int i) {
        var d = new BuildingDef(); Common(n, d, i); d.Tags = Tag.Building; d.W = (int)Num(n["size"][0]); d.H = (int)Num(n["size"][1]); d.Supply = (int)F(n, "supply"); d.Dropoff = Bo(n, "dropoff"); d.Lowland = S(n, "placement") == "lowland"; return d;
    }
    static WeaponDef Weapon(JsonNode n) {
        var w = new WeaponDef { Damage = F(n, "damage"), Range = F(n, "range"), MinRange = F(n, "minRange"), Projectile = F(n, "projectile"), Push = F(n, "push"), BonusVsCharge = F(n, "bonusVsCharge"),
            Period = Math.Max(1, Det.Ticks(F(n, "period"))), Windup = Math.Max(1, Det.Ticks(F(n, "windup"))), Backswing = Det.Ticks(F(n, "backswing")), Deployed = Bo(n, "deployed"), GroundAim = S(n, "aim") == "ground" };
        for (int k = 0; k < 6; k++) w.Bonus[k] = F(n["bonus"], TagNames[k]);
        if (n["cone"] is JsonArray c) { w.ConeRadius = Num(c[0]); w.ConeCos = Det.Dir(Num(c[1]) * .5f * Det.Deg).X; }
        w.SlowTicks = Det.Ticks(F(n, "slow")); if (n["burn"] is JsonArray b) { w.BurnDps = Num(b[0]); w.BurnTicks = Det.Ticks(Num(b[1])); }
        if (n["splash"] is JsonArray s) { w.SplashR = new float[s.Count]; w.SplashM = new float[s.Count]; for (int i = 0; i < s.Count; i++) { w.SplashR[i] = Num(s[i][0]); w.SplashM[i] = Num(s[i][1]); } }
        return w;
    }
    public static Rules Rules(JsonNode r) {
        JsonNode t = r["tide"], s = r["start"], g = r["gather"], h = r["shards"], k = r["kiln"], c = r["combat"], v = r["victory"], a = r["abilities"], xt = r["factions"]?["xt"], js = r["factions"]?["js"], ny = r["factions"]?["ny"], bu = r["abilities"]?["burrow"], pl = r["placement"];
        JsonNode br = a?["brace"], de = a?["deploy"], me = a?["mend"], su = a?["surge"], ch = a?["charge"], fk = a?["field_kiln"], re = a?["reveal"], pg = a?["plunge"], bz = a?["brazier"];
        var o = new Rules {
            ShallowDepth = F(t, "shallowDepth", .5f), DrownPct = F(t, "drownPctPerSec", .04f), DrownSpeed = F(t, "drownSpeed", .5f), ShallowSpeed = F(t, "shallowSpeed", .7f), WetHeavySpeed = F(t, "wetSandHeavySpeed", .8f),
            StartWorkers = (int)F(s, "workers", 10), StartClay = (int)F(s, "clay"), StartGlaze = (int)F(s, "glaze"), StartSupply = (int)F(s, "supplyCap", 20), MaxSupply = (int)F(s, "maxSupply", 160),
            UplandTrip = F(g, "uplandTrip"), FlatTrip = F(g, "flatTrip"), GlazeTrip = F(g, "glazeTrip"), ShallowGather = F(g, "shallowGather"), MineTicks = Det.Ticks(F(g, "mineTime")), UplandPit = F(g, "uplandPit"), FlatPit = F(g, "flatPit"), GlazeNode = F(g, "glazeNode"),
            ShardPct = F(h, "valuePct"), ShardCarry = F(h, "carry", 20), ShardGlaze = F(h, "toGlaze"), ShardClay = F(h, "toClay"), ShardDecay = Det.Ticks(F(h, "decay", 90)),
            MaxBatch = (int)F(k, "maxBatch", 5), BatchFactor = F(k, "batchFactor", .55f), SealTicks = Det.Ticks(F(k, "sealSeconds", 1.5f)),                                    // sealSeconds 缺省 1.5
            MinDamagePct = F(c, "minDamagePct"), HighGround = F(c, "highGround"), LowGround = F(c, "lowGround"), HeightDelta = F(c, "heightDelta"), CrackPct = F(c, "crackPct"), GoldBonus = F(c, "goldBonus"), GoldGlazePct = F(c, "goldGlazePctOfCost"),
            RetreatSpeed = F(c, "retreatSpeed"), RetreatDamage = F(c, "retreatDamage"), BrazierRadius = F(c, "brazierRadius", 8), HeatDamage = F(c, "heatDamage", 1), HeatArmor = F(c, "heatArmor"), GoldMax = (int)F(c, "goldMax", 3), HeatTicks = Det.Ticks(F(c, "heatSeconds")),
            KilnHoldTicks = Det.Ticks(F(v, "sunkenKilnHold", 150)),
            BraceStill = Det.Ticks(F(br, "still", 1)), BraceMult = F(br, "bonusMult", 1.5f), BraceStops = Bo(br, "stopsCharge", true), DeploySetup = Det.Ticks(F(de, "setup", 1.5f)), DeployPack = Det.Ticks(F(de, "pack", 1)),
            MendRange = F(me, "range", 4), MendRate = F(me, "rate", 9), MendBuildingRate = F(me, "buildingRate", 20), MendTargets = (int)F(me, "maxTargets", 1), GildTicks = Det.Ticks(F(me, "gildSeconds", 4)), WorkerMend = F(me, "workerFactor", .5f), KilnMend = F(me, "kilnRate", 5), KilnMendRange = F(me, "kilnRange", 4), KilnMendTargets = (int)F(me, "kilnTargets", 2), RepairCost = F(me, "repairCostPct", .3f),   // workerFactor 缺省 0.5
            SurgeCool = Det.Ticks(F(su, "cooldown", 14)), SurgeWindup = Math.Max(1, Det.Ticks(F(su, "windup", .6f))), SurgeRange = F(su, "range", 5.5f), SurgeCos = Det.Dir(F(su, "angle", 70) * .5f * Det.Deg).X, SurgeDamage = F(su, "damage", 30), SurgePush = F(su, "push", 3), SurgeStun = Det.Ticks(F(su, "stun", .6f)),
            ChargeCool = Det.Ticks(F(ch, "cooldown", 12)), ChargeMin = F(ch, "minDist", 3), ChargeMax = F(ch, "maxDist", 9), ChargeSpeed = F(ch, "speedMult", 2), ChargeDamage = F(ch, "damage", 24), ChargePush = F(ch, "push", 1.4f), ChargeStun = Det.Ticks(F(ch, "stun", .6f)), ChargeMass = F(ch, "massLimit", 2.5f),
            FieldUnits = Strs(fk?["units"]), FieldTime = F(fk, "timeFactor", 1.4f), FieldStop = Bo(fk, "mustStop", true), AuraRadius = F(a?["aura_heat"], "radius", 8), WallReach = F(a?["build_wall"], "range", 1.5f), BrazierReach = F(bz, "range", 2), BrazierCool = Det.Ticks(F(bz, "cooldown", 20)),
            RevealCool = Det.Ticks(F(re, "cooldown", 60)), RevealTicks = Det.Ticks(F(re, "seconds", 10)), RevealRadius = F(re, "radius", 14), RevealRange = F(re, "range", 60), PlungeTicks = Det.Ticks(F(pg, "moveSeconds", 1.5f)), PlungeDamage = F(pg, "damage", 14),
            EbbTicks = Det.Ticks(F(xt, "ebbWindow", 30)), EbbSpeed = F(xt, "ebbSpeed", 1.1f), EbbRegen = F(xt, "ebbRegenPct", .01f), WaterRegen = F(xt, "waterRegenPct"), Quench = Bo(js, "shallowQuenchesHeat", true), HeatBuild = F(js, "heatBuildMult", 1.25f),   // heatBuildMult 缺省 1.25
            LandMin = F(pl, "landMin", 2.1f), LowlandMin = F(pl, "lowlandMin", 1.6f),                                                                                          // placement 缺省 2.1 与 1.6
            DampTicks = Det.Ticks(F(ny, "dampSeconds", 40)), DampRegen = F(ny, "dampRegen"), DrySpeed = F(ny, "drySpeed", 1), SwimSpeed = F(ny, "swimSpeed", 1), LurkDepth = F(ny, "lurkDepth", .5f), LurkStill = Det.Ticks(F(ny, "lurkStill", 1)), LurkShown = Det.Ticks(F(ny, "lurkShown", 2.5f)), LurkSee = F(ny, "lurkSee", 4.5f), LurkMove = Bo(ny, "lurkMove"), FireMult = F(ny, "fireMult", 1), SlowMult = F(ny, "slowMult", .7f), AmbushDamage = F(ny, "ambushDamage"), UnderGather = F(ny, "underGather", 1), Refund = F(ny, "refund"), FloodMend = F(ny, "floodMend"), DampRadius = F(ny, "dampRadius", 7), PoolRadius = F(ny, "poolRadius", 9),
            BurrowCool = Det.Ticks(F(bu, "cooldown", 40)), BurrowReach = F(bu, "reach", 6), BurrowSupply = (int)F(bu, "supply", 24),
        };
        if (g?["slotEfficiency"] is JsonArray e) { o.SlotEfficiency = new float[e.Count]; for (int i = 0; i < e.Count; i++) o.SlotEfficiency[i] = Num(e[i]); } else o.SlotEfficiency = new[] { 1f, 1f, .4f };
        return o;
    }
}
