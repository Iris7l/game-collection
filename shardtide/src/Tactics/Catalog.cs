// 从 units.json / buildings.json / rules.json 读出战术层需要的数值，并预先算好两两之间的伤害表。
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using Rts.Core;
namespace Rts.Tactics;

[Flags] public enum Tag : byte { None = 0, Thin = 1, Thick = 2, Grand = 4, Machine = 8, Building = 16, Worker = 32 }
[Flags] public enum Ability : ushort { None = 0, Brace = 1, Deploy = 2, Mend = 4, Surge = 8, Charge = 16, FieldKiln = 32, AuraHeat = 64 }
public enum UnitRole : byte { Worker, Army, Support, Building }

public sealed class WeaponDef {
    public float Damage, Period, Range, MinRange, Windup, Backswing, Projectile, Push, BurnDps, BurnSeconds, BonusVsCharge;
    public float ConeRadius, ConeHalfAngle;                    // 弧度
    public float[] SplashR = Array.Empty<float>(), SplashM = Array.Empty<float>();
    public readonly float[] Bonus = new float[6];              // 下标即 Tag 的位序
    public bool Deployed, GroundAim;                           // 架起后才能用；飞向地面、可以躲开
    public int PeriodTicks, WindupTicks, BackswingTicks;
    public float SplashRadius => SplashR.Length == 0 ? 0 : SplashR[^1];
    public bool HasSplash => SplashR.Length > 0;
    /// 说明.md 结算约定第 1 条：建筑只算 building 键，其余标签累加。
    public float BonusAgainst(Tag t) { if ((t & Tag.Building) != 0) return Bonus[4]; float b = 0; for (int i = 0; i < 6; i++) if (((int)t >> i & 1) != 0) b += Bonus[i]; return b; }
}

public sealed class UnitDef {
    public string Id, Name, Faction; public int Index;
    public UnitRole Role; public Tag Tags; public Ability Abilities; public MoveClass Move;
    public float Hp, Armor, Speed, Radius, Mass, Sight, TurnDeg;
    public int Clay, Glaze, Supply;
    public WeaponDef[] Weapons = Array.Empty<WeaponDef>();
    /// 釉料稀缺，按 1.6 倍陶土折算；全模块统一用它衡量“值多少”。
    public float Value => Clay + 1.6f * Glaze;
    public bool Can(Ability a) => (Abilities & a) != 0;
    public bool Is(Tag t) => (Tags & t) != 0;
    public WeaponDef Weapon(bool deployed) {
        foreach (var w in Weapons) if (w.Deployed == deployed) return w;
        return deployed ? null : (Weapons.Length > 0 ? Weapons[0] : null);
    }
    public WeaponDef Main => Weapons.Length == 0 ? null : Weapons[0];
    public float LongestRange { get { float r = 0; foreach (var w in Weapons) r = MathF.Max(r, w.Range); return r; } }
    public bool Ranged => Weapons.Length > 0 && Weapons[0].Range >= 3f;
    public bool Melee => Weapons.Length > 0 && Weapons[0].Range < 3f;
}

/// rules.json 的战斗与潮汐部分。
public sealed class CombatRules {
    public float MinDamagePct = .2f, HighGround = 1.25f, LowGround = .8f, HeightDelta = .8f, CrackPct = .4f, GoldBonus = .1f;
    public int GoldMax = 3; public float RetreatSpeed = 1.3f, RetreatDamage = .5f, HeatDamage = 1.15f, HeatArmor = 1f, BrazierRadius = 8f;
    public float TideLow = 90, TideRise = 30, TideHigh = 90, TideFall = 30, LowLevel = 0, HighLevel = 2, HighStep = .25f, LowStep = -.2f;
    public float ShallowDepth = .5f, DrownPct = .04f, DrownSpeed = .5f, ShallowSpeed = .7f;
}

/// rules.json 的 abilities 一节。
public sealed class AbilityRules {
    public float BraceStill = 1f, BraceMult = 1.5f, DeploySetup = 1.5f, DeployPack = 1f, MendRange = 4f, MendRate = 9f, GildSeconds = 4f;
    public float SurgeCooldown = 14f, SurgeWindup = .6f, SurgeRange = 5.5f, SurgeAngle = 70f, SurgeDamage = 30f, SurgePush = 3f, SurgeStun = .6f;
    public float ChargeCooldown = 12f, ChargeMin = 3f, ChargeMax = 9f, ChargeSpeed = 2f, ChargeDamage = 24f, ChargePush = 1.4f, ChargeStun = .6f, ChargeMassLimit = 2.5f;
    public float HeatRadius = 8f;
}

public sealed class Catalog {
    public readonly List<UnitDef> Units = new();
    public CombatRules Rules = new(); public AbilityRules Ability = new();
    readonly Dictionary<string, int> byId = new();
    float[] braceExtra;                                        // [攻方][守方] 架枪后多出的攻击值
    float[] raw;                                               // [攻方][武器 0/1][守方] 不含等级、高差的攻击值（攻击 + 标签加成）
    int n;
    public int Count => n;
    public UnitDef this[int i] => Units[i];
    public int IndexOf(string id) => byId.TryGetValue(id, out int i) ? i : -1;

    public static Catalog Load(string dir) {
        var c = new Catalog();
        c.ReadUnits(File.ReadAllText(Path.Combine(dir, "units.json")), false);
        string b = Path.Combine(dir, "buildings.json"); if (File.Exists(b)) c.ReadUnits(File.ReadAllText(b), true);
        string r = Path.Combine(dir, "rules.json"); if (File.Exists(r)) c.ReadRules(File.ReadAllText(r));
        c.Bake(); return c;
    }

    static float F(JsonElement e, string k, float d) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetSingle() : d;
    static readonly string[] TagNames = { "thin", "thick", "grand", "machine", "building", "worker" };

    void ReadUnits(string json, bool building) {
        using var doc = JsonDocument.Parse(json);
        foreach (var e in doc.RootElement.EnumerateArray()) {
            var u = new UnitDef { Id = e.GetProperty("id").GetString(), Name = e.GetProperty("name").GetString(), Faction = e.GetProperty("faction").GetString(), Index = Units.Count };
            string role = e.TryGetProperty("role", out var rl) ? rl.GetString() : "army";
            u.Role = building ? UnitRole.Building : role == "worker" ? UnitRole.Worker : role == "support" ? UnitRole.Support : UnitRole.Army;
            if (e.TryGetProperty("tags", out var tags)) foreach (var t in tags.EnumerateArray()) { int k = Array.IndexOf(TagNames, t.GetString()); if (k >= 0) u.Tags |= (Tag)(1 << k); }
            if (u.Role == UnitRole.Worker) u.Tags |= Tag.Worker;
            u.Move = e.TryGetProperty("move", out var mv) ? Enum.Parse<MoveClass>(mv.GetString()) : MoveClass.Heavy;
            u.Hp = F(e, "hp", 100); u.Armor = F(e, "armor", 0); u.Speed = F(e, "speed", 0); u.Mass = F(e, "mass", 1); u.Sight = F(e, "sight", 9); u.TurnDeg = F(e, "turn", 720);
            u.Radius = building && e.TryGetProperty("size", out var sz) ? .25f * (sz[0].GetSingle() + sz[1].GetSingle()) : F(e, "radius", .4f);
            u.Supply = (int)F(e, "supply", 0);
            if (e.TryGetProperty("cost", out var cost)) { u.Clay = (int)F(cost, "clay", 0); u.Glaze = (int)F(cost, "glaze", 0); }
            if (e.TryGetProperty("abilities", out var ab)) foreach (var a in ab.EnumerateArray()) u.Abilities |= a.GetString() switch {
                "brace" => Tactics.Ability.Brace, "deploy" => Tactics.Ability.Deploy, "mend" => Tactics.Ability.Mend, "surge" => Tactics.Ability.Surge, "charge" => Tactics.Ability.Charge,
                "field_kiln" => Tactics.Ability.FieldKiln, "aura_heat" => Tactics.Ability.AuraHeat, _ => Tactics.Ability.None };
            if (e.TryGetProperty("weapons", out var ws)) {
                var list = new List<WeaponDef>(); foreach (var w in ws.EnumerateArray()) list.Add(ReadWeapon(w)); u.Weapons = list.ToArray();
            }
            byId[u.Id] = u.Index; Units.Add(u);
        }
    }

    static WeaponDef ReadWeapon(JsonElement w) {
        var d = new WeaponDef {
            Damage = F(w, "damage", 0), Period = F(w, "period", 1), Range = F(w, "range", 1), MinRange = F(w, "minRange", 0), Windup = F(w, "windup", .2f), Backswing = F(w, "backswing", .3f),
            Projectile = F(w, "projectile", 0), Push = F(w, "push", 0), BonusVsCharge = F(w, "bonusVsCharge", 0), Deployed = w.TryGetProperty("deployed", out var dp) && dp.ValueKind == JsonValueKind.True,
            GroundAim = w.TryGetProperty("aim", out var am) && am.ValueKind == JsonValueKind.String && am.GetString() == "ground" };
        if (w.TryGetProperty("bonus", out var b)) for (int k = 0; k < 6; k++) d.Bonus[k] = F(b, TagNames[k], 0);
        if (w.TryGetProperty("splash", out var s)) {
            int m = s.GetArrayLength(); d.SplashR = new float[m]; d.SplashM = new float[m];
            for (int i = 0; i < m; i++) { d.SplashR[i] = s[i][0].GetSingle(); d.SplashM[i] = s[i][1].GetSingle(); }
        }
        if (w.TryGetProperty("cone", out var c)) { d.ConeRadius = c[0].GetSingle(); d.ConeHalfAngle = c[1].GetSingle() * .5f * DetMath.Pi / 180f; }
        if (w.TryGetProperty("burn", out var bn)) { d.BurnDps = bn[0].GetSingle(); d.BurnSeconds = bn[1].GetSingle(); }
        d.PeriodTicks = Math.Max(1, DetMath.Ticks(d.Period)); d.WindupTicks = Math.Max(1, DetMath.Ticks(d.Windup)); d.BackswingTicks = DetMath.Ticks(d.Backswing);
        return d;
    }

    void ReadRules(string json) {
        using var doc = JsonDocument.Parse(json); var R = Rules;
        if (doc.RootElement.TryGetProperty("combat", out var c)) {
            R.MinDamagePct = F(c, "minDamagePct", R.MinDamagePct); R.HighGround = F(c, "highGround", R.HighGround); R.LowGround = F(c, "lowGround", R.LowGround); R.HeightDelta = F(c, "heightDelta", R.HeightDelta);
            R.CrackPct = F(c, "crackPct", R.CrackPct); R.GoldBonus = F(c, "goldBonus", R.GoldBonus); R.GoldMax = (int)F(c, "goldMax", R.GoldMax);
            R.RetreatSpeed = F(c, "retreatSpeed", R.RetreatSpeed); R.RetreatDamage = F(c, "retreatDamage", R.RetreatDamage);
            R.HeatDamage = F(c, "heatDamage", R.HeatDamage); R.HeatArmor = F(c, "heatArmor", R.HeatArmor); R.BrazierRadius = F(c, "brazierRadius", R.BrazierRadius);
        }
        if (doc.RootElement.TryGetProperty("abilities", out var ab)) {
            var A = Ability; JsonElement g;
            if (ab.TryGetProperty("brace", out g)) { A.BraceStill = F(g, "still", A.BraceStill); A.BraceMult = F(g, "bonusMult", A.BraceMult); }
            if (ab.TryGetProperty("deploy", out g)) { A.DeploySetup = F(g, "setup", A.DeploySetup); A.DeployPack = F(g, "pack", A.DeployPack); }
            if (ab.TryGetProperty("mend", out g)) { A.MendRange = F(g, "range", A.MendRange); A.MendRate = F(g, "rate", A.MendRate); A.GildSeconds = F(g, "gildSeconds", A.GildSeconds); }
            if (ab.TryGetProperty("surge", out g)) { A.SurgeCooldown = F(g, "cooldown", A.SurgeCooldown); A.SurgeWindup = F(g, "windup", A.SurgeWindup); A.SurgeRange = F(g, "range", A.SurgeRange); A.SurgeAngle = F(g, "angle", A.SurgeAngle); A.SurgeDamage = F(g, "damage", A.SurgeDamage); A.SurgePush = F(g, "push", A.SurgePush); A.SurgeStun = F(g, "stun", A.SurgeStun); }
            if (ab.TryGetProperty("charge", out g)) { A.ChargeCooldown = F(g, "cooldown", A.ChargeCooldown); A.ChargeMin = F(g, "minDist", A.ChargeMin); A.ChargeMax = F(g, "maxDist", A.ChargeMax); A.ChargeSpeed = F(g, "speedMult", A.ChargeSpeed); A.ChargeDamage = F(g, "damage", A.ChargeDamage); A.ChargePush = F(g, "push", A.ChargePush); A.ChargeStun = F(g, "stun", A.ChargeStun); A.ChargeMassLimit = F(g, "massLimit", A.ChargeMassLimit); }
            if (ab.TryGetProperty("aura_heat", out g)) A.HeatRadius = F(g, "radius", A.HeatRadius);
        }
        if (doc.RootElement.TryGetProperty("tide", out var t)) {
            R.TideLow = F(t, "low", R.TideLow); R.TideRise = F(t, "rise", R.TideRise); R.TideHigh = F(t, "high", R.TideHigh); R.TideFall = F(t, "fall", R.TideFall);
            R.LowLevel = F(t, "lowLevel", R.LowLevel); R.HighLevel = F(t, "highLevel", R.HighLevel); R.HighStep = F(t, "highStep", R.HighStep); R.LowStep = F(t, "lowStep", R.LowStep);
            R.ShallowDepth = F(t, "shallowDepth", R.ShallowDepth); R.DrownPct = F(t, "drownPctPerSec", R.DrownPct); R.DrownSpeed = F(t, "drownSpeed", R.DrownSpeed); R.ShallowSpeed = F(t, "shallowSpeed", R.ShallowSpeed);
        }
    }

    /// 改过数值后再调用一次即可。
    public void Bake() {
        n = Units.Count; raw = new float[n * 2 * n]; braceExtra = new float[n * n];
        for (int a = 0; a < n; a++) for (int d = 0; d < 2; d++) {
            var w = Units[a].Weapon(d == 1); if (w == null) continue;
            for (int b = 0; b < n; b++) {
                bool building = Units[b].Is(Tag.Building); float vsCharge = Units[b].Can(Tactics.Ability.Charge) ? w.BonusVsCharge : 0;
                raw[(a * 2 + d) * n + b] = w.Damage + w.BonusAgainst(Units[b].Tags) + vsCharge;
                if (Units[a].Can(Tactics.Ability.Brace) && !building) braceExtra[a * n + b] = (vsCharge + (Units[b].Is(Tag.Grand) ? w.Bonus[2] : 0)) * (Ability.BraceMult - 1f);
            }
        }
    }
    public float RawAttack(int a, bool deployed, int b) => raw[(a * 2 + (deployed ? 1 : 0)) * n + b];

    /// 单次伤害，完全照设计定案第五节：max(攻击两成, 攻击 + 标签 − 护胎) × 高低差。
    public float Damage(int a, bool deployed, int b, int gold = 0, bool heatA = false, bool heatB = false, float heightDiff = 0, bool braced = false) {
        float atk = (RawAttack(a, deployed, b) + (braced ? braceExtra[a * n + b] : 0f)) * (1f + Rules.GoldBonus * gold) * (heatA ? Rules.HeatDamage : 1f);
        float d = MathF.Max(Rules.MinDamagePct * atk, atk - Units[b].Armor - (heatB ? Rules.HeatArmor : 0f));
        return d * HeightFactor(heightDiff);
    }
    public float HeightFactor(float attackerMinusTarget) => attackerMinusTarget >= Rules.HeightDelta ? Rules.HighGround : attackerMinusTarget <= -Rules.HeightDelta ? Rules.LowGround : 1f;
}
