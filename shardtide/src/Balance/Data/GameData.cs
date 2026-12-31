// Loads units / buildings / rules / techs, applies techs, and turns the JSON into flat typed records.
// Loading allocates freely; the simulations only ever touch the typed records.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json.Nodes;
namespace Rts.Balance;

[Flags] public enum Tag : byte { None = 0, Thin = 1, Thick = 2, Grand = 4, Machine = 8, Building = 16, Worker = 32 }

public sealed class Weapon {
    public float Damage, Period, Range, Windup, Backswing, Projectile, MinRange, Push, VsCharge, BThin, BThick, BGrand, BMachine, BWorker, BBuilding, ConeR, ConeCos, BurnDps, BurnSec;
    public float[] SplashR, SplashM; public bool Deployed, Ground;
    /// Settlement rule 1: bonuses of every tag the target carries add up; buildings only use the building key.
    public float Bonus(UnitDef t) {
        if ((t.Tags & Tag.Building) != 0) return BBuilding;
        float b = 0; if ((t.Tags & Tag.Thin) != 0) b += BThin; if ((t.Tags & Tag.Thick) != 0) b += BThick; if ((t.Tags & Tag.Grand) != 0) b += BGrand;
        if ((t.Tags & Tag.Machine) != 0) b += BMachine; if ((t.Tags & Tag.Worker) != 0) b += BWorker; if (t.Charge) b += VsCharge; return b;
    }
}
public sealed class UnitDef {
    public string Id, Name, Faction, Role; public int Tier, Supply, Index; public Tag Tags; public string Move; public float Hp, Armor, Speed, Radius, Mass, Turn, TurnCos, TurnSin, Clay, Glaze, BuildTime;
    public string[] BuiltAt; public Weapon[] Weapons; public bool Brace, Charge, Deploy, Mend, Surge, Plunge, Aura, Field;
    public float MendRate;
    public bool Army => Role == "army"; public bool Heavy => Move == "Heavy"; public bool Amph => Move == "Amphibious";
    public float Value => Clay + GameData.GlazeWeight * Glaze;          // one glaze costs as much worker time as 1.25 upland clay (5 vs 4 per trip)
}
public sealed class BuildingDef { public string Id, Role, Faction, Path; public float Hp, Armor, Clay, Glaze, BuildTime; public int Supply, Size; public UnitDef AsUnit; public float Value => Clay + GameData.GlazeWeight * Glaze; }
public sealed class TechDef { public string Id, Name, Faction, Kind; public int Tier; public float Clay, Glaze, Time; public JsonArray Effects; }

public sealed class GameData {
    public const float GlazeWeight = 1.25f;
    readonly JsonArray ju, jb; readonly JsonNode jr; public readonly List<TechDef> Techs = new();
    public UnitDef[] Units; public BuildingDef[] Buildings; readonly Dictionary<string, UnitDef> byId = new(); readonly Dictionary<string, BuildingDef> bById = new();
    GameData(JsonArray u, JsonArray b, JsonNode r) { ju = u; jb = b; jr = r; }
    public static string DefaultDir => Environment.GetEnvironmentVariable("RTS_DATA") ?? "data";
    public static GameData Load(string dir = null) {
        dir ??= DefaultDir; JsonNode P(string f) => JsonNode.Parse(File.ReadAllText(Path.Combine(dir, f)));
        var g = new GameData(P("units.json").AsArray(), P("buildings.json").AsArray(), P("rules.json"));
        foreach (var t in P("techs.json").AsArray())
            g.Techs.Add(new TechDef { Id = S(t, "id"), Name = S(t, "name"), Faction = S(t, "faction"), Kind = S(t, "kind"), Tier = (int)F(t, "tier"), Clay = F(t["cost"], "clay"), Glaze = F(t["cost"], "glaze"), Time = F(t, "time"), Effects = t["effects"].AsArray() });
        g.Rebuild(); return g;
    }
    /// A private copy with the given techs applied, in order. Used once per player per research, never inside a tick.
    public GameData With(params string[] techs) => With((IEnumerable<string>)techs);
    public GameData With(IEnumerable<string> techs) {
        var g = new GameData(ju.DeepClone().AsArray(), jb.DeepClone().AsArray(), jr.DeepClone()); g.Techs.AddRange(Techs);
        foreach (var id in techs) { var t = g.Tech(id) ?? throw new ArgumentException("no tech " + id); foreach (var e in t.Effects) TechApplier.Apply(g.ju, g.jb, g.jr, t.Faction, e); }
        g.Rebuild(); return g;
    }
    public GameData Edit(string kind, string id, string path, string op, double v) {
        var g = new GameData(ju.DeepClone().AsArray(), jb.DeepClone().AsArray(), jr.DeepClone()); g.Techs.AddRange(Techs);
        JsonNode root = kind == "rule" ? g.jr : null; if (root == null) foreach (var n in kind == "unit" ? g.ju : g.jb) if (S(n, "id") == id) root = n;
        TechApplier.Change(root, path, op, JsonValue.Create(v)); g.Rebuild(); return g;
    }
    public TechDef Tech(string id) { foreach (var t in Techs) if (t.Id == id) return t; return null; }
    public UnitDef Unit(string id) => byId[id]; public BuildingDef Building(string id) => bById[id];
    public float R(string path) { JsonNode n = jr; foreach (var k in path.Split('.')) n = n is JsonArray a ? a[int.Parse(k)] : n[k]; return n.GetValueKind() == System.Text.Json.JsonValueKind.True ? 1 : n.GetValueKind() == System.Text.Json.JsonValueKind.False ? 0 : (float)n.GetValue<double>(); }
    static string S(JsonNode n, string k) => n[k]?.GetValue<string>(); static float F(JsonNode n, string k, float d = 0) => n?[k] == null ? d : (float)n[k].GetValue<double>();
    static string[] Strs(JsonNode n) { if (n == null) return Array.Empty<string>(); var a = n.AsArray(); var r = new string[a.Count]; for (int i = 0; i < r.Length; i++) r[i] = a[i].GetValue<string>(); return r; }
    static Weapon W(JsonNode n) {
        var b = n["bonus"]; var w = new Weapon { Damage = F(n, "damage"), Period = F(n, "period", 1), Range = F(n, "range"), Windup = F(n, "windup"), Backswing = F(n, "backswing"), Projectile = F(n, "projectile"), MinRange = F(n, "minRange"), Push = F(n, "push"), VsCharge = F(n, "bonusVsCharge"),
            BThin = F(b, "thin"), BThick = F(b, "thick"), BGrand = F(b, "grand"), BMachine = F(b, "machine"), BWorker = F(b, "worker"), BBuilding = F(b, "building"), Deployed = n["deployed"]?.GetValue<bool>() ?? false, Ground = S(n, "aim") == "ground" };
        if (n["cone"] is JsonArray c) { w.ConeR = (float)c[0].GetValue<double>(); w.ConeCos = Det.Cos((float)c[1].GetValue<double>() * .5f * Det.Deg); }
        if (n["burn"] is JsonArray q) { w.BurnDps = (float)q[0].GetValue<double>(); w.BurnSec = (float)q[1].GetValue<double>(); }
        if (n["splash"] is JsonArray s) { w.SplashR = new float[s.Count]; w.SplashM = new float[s.Count]; for (int i = 0; i < s.Count; i++) { w.SplashR[i] = (float)s[i][0].GetValue<double>(); w.SplashM[i] = (float)s[i][1].GetValue<double>(); } }
        return w;
    }
    static Weapon[] Ws(JsonNode n) { if (n == null) return Array.Empty<Weapon>(); var a = n.AsArray(); var r = new Weapon[a.Count]; for (int i = 0; i < r.Length; i++) r[i] = W(a[i]); return r; }
    void Rebuild() {
        Units = new UnitDef[ju.Count]; byId.Clear(); bById.Clear(); float mend = R("abilities.mend.rate");
        for (int i = 0; i < Units.Length; i++) {
            var n = ju[i]; var u = new UnitDef { Index = i, Id = S(n, "id"), Name = S(n, "name"), Faction = S(n, "faction"), Role = S(n, "role"), Tier = (int)F(n, "tier"), Supply = (int)F(n, "supply"), Move = S(n, "move"), Hp = F(n, "hp"), Armor = F(n, "armor"), Speed = F(n, "speed"), Radius = F(n, "radius"), Mass = F(n, "mass", 1), Turn = F(n, "turn", 720), Clay = F(n["cost"], "clay"), Glaze = F(n["cost"], "glaze"), BuildTime = F(n, "buildTime"), BuiltAt = Strs(n["builtAt"]), Weapons = Ws(n["weapons"]) };
            foreach (var t in Strs(n["tags"])) u.Tags |= t switch { "thin" => Tag.Thin, "thick" => Tag.Thick, "grand" => Tag.Grand, "machine" => Tag.Machine, _ => Tag.None }; if (u.Role == "worker") u.Tags |= Tag.Worker;
            float step = u.Turn * Det.Deg / 20f; u.TurnCos = Det.Cos(step); u.TurnSin = Det.Sin(step); u.MendRate = F(n["abilityStats"]?["mend"], "rate", mend);
            foreach (var a in Strs(n["abilities"])) switch (a) { case "brace": u.Brace = true; break; case "charge": u.Charge = true; break; case "deploy": u.Deploy = true; break; case "mend": u.Mend = true; break; case "surge": u.Surge = true; break; case "plunge": u.Plunge = true; break; case "aura_heat": u.Aura = true; break; case "field_kiln": u.Field = true; break; }
            Units[i] = u; byId[u.Id] = u;
        }
        Buildings = new BuildingDef[jb.Count];
        for (int i = 0; i < Buildings.Length; i++) {
            var n = jb[i]; var b = new BuildingDef { Id = S(n, "id"), Role = S(n, "role"), Faction = S(n, "faction"), Path = S(n, "path"), Hp = F(n, "hp"), Armor = F(n, "armor"), Clay = F(n["cost"], "clay"), Glaze = F(n["cost"], "glaze"), BuildTime = F(n, "buildTime"), Supply = (int)F(n, "supply"), Size = (int)n["size"][0].GetValue<double>() };
            b.AsUnit = new UnitDef { Index = 1000 + i, Id = b.Id, Name = S(n, "name"), Faction = b.Faction, Role = "building", Tags = Tag.Building, Move = "Static", Hp = b.Hp, Armor = b.Armor, Radius = b.Size * .5f, Mass = 1000, Clay = b.Clay, Glaze = b.Glaze, BuiltAt = Array.Empty<string>(), Weapons = Ws(n["weapons"]), TurnCos = -1 };
            Buildings[i] = b; bById[b.Id] = b;
        }
    }
}

/// The whole tech language: four kinds of effect on a dotted path. Safe to copy into the simulation kernel as is.
public static class TechApplier {
    public static void Apply(JsonArray units, JsonArray buildings, JsonNode rules, string faction, JsonNode e) {
        string target = (string)e["target"], op = (string)e["op"], path = (string)e["path"];
        if (target == "rule") { Change(rules, path, op, e["value"]); return; }
        foreach (var o in target == "unit" ? units : buildings) {
            if ((string)o["faction"] != faction) continue; bool hit = false;
            if (e["ids"] is JsonArray ids) foreach (var i in ids) hit |= (string)i == (string)o["id"];
            if (e["tags"] is JsonArray tags && (string)o["role"] != "worker" && o["tags"] is JsonArray mine) foreach (var a in tags) foreach (var b in mine) hit |= (string)a == (string)b;
            if (!hit) continue;
            if (e["grant"] is JsonNode g) { var list = o["abilities"].AsArray(); bool has = false; foreach (var a in list) has |= (string)a == (string)g; if (!has) list.Add((string)g); }
            else Change(o, path, op, e["value"]);
        }
    }
    public static void Change(JsonNode n, string path, string op, JsonNode v) {
        var ks = path.Split('.'); for (int i = 0; i < ks.Length - 1; i++) n = n is JsonArray a ? a[int.Parse(ks[i])] : n[ks[i]];
        string k = ks[^1]; JsonNode old = n is JsonArray ar ? ar[int.Parse(k)] : n[k];
        JsonNode nv = op == "set" ? v.DeepClone() : JsonValue.Create(Math.Round(op == "add" ? (old?.GetValue<double>() ?? 0) + v.GetValue<double>() : (old?.GetValue<double>() ?? 0) * v.GetValue<double>(), 6));
        if (n is JsonArray ar2) ar2[int.Parse(k)] = nv; else n[k] = nv;
    }
}

/// Trigonometry from + - * / and sqrt only, so results do not depend on the platform's math library.
public static class Det {
    public const float Deg = 0.017453292f;
    public static float Sin(float x) { const float tau = 6.2831853f; x -= tau * MathF.Floor(x / tau + .5f); if (x > 1.5707964f) x = 3.1415927f - x; else if (x < -1.5707964f) x = -3.1415927f - x; float q = x * x; return x * (1 + q * (-1f / 6 + q * (1f / 120 + q * (-1f / 5040 + q / 362880)))); }
    public static float Cos(float x) => Sin(x + 1.5707964f);
}
