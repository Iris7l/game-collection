// 读 design/data 的四个 JSON。科技按说明.md 的四种 effects 直接改玩家自己的 JSON 副本，再重新烘焙，
// 因此以后数值组新增字段或新科技，不需要改这里。
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json.Nodes;
namespace Rts.Sim;

public sealed class GameData {
    public readonly JsonArray UnitsJson, BuildingsJson, TechsJson; public readonly JsonObject RulesJson; public readonly TechDef[] Techs; public readonly ulong Hash;
    public readonly TideRules Tide; readonly Dictionary<string, int> unitIx = new(), bldIx = new(), techIx = new();
    public GameData(string units, string buildings, string rules, string techs) {
        UnitsJson = (JsonArray)JsonNode.Parse(units); BuildingsJson = (JsonArray)JsonNode.Parse(buildings); RulesJson = (JsonObject)JsonNode.Parse(rules);
        TechsJson = string.IsNullOrWhiteSpace(techs) ? new JsonArray() : (JsonArray)JsonNode.Parse(techs);
        for (int i = 0; i < UnitsJson.Count; i++) unitIx[S(UnitsJson[i], "id")] = i;
        for (int i = 0; i < BuildingsJson.Count; i++) bldIx[S(BuildingsJson[i], "id")] = i;
        Techs = new TechDef[TechsJson.Count];
        for (int i = 0; i < Techs.Length; i++) {
            var t = TechsJson[i]; string id = S(t, "id"); techIx[id] = i;
            Techs[i] = new TechDef { Id = id, Name = S(t, "name"), Faction = S(t, "faction"), Index = i, Clay = (int)F(t["cost"], "clay"), Glaze = (int)F(t["cost"], "glaze"), Time = Det.Ticks(F(t, "time")),
                AtBuilding = Building(S(t, "at")), IsAge = S(t, "kind") == "age", Requires = Strs(t["requires"]), Effects = (JsonArray)t["effects"] };
        }
        var d = RulesJson["tide"]; Tide = new TideRules { Low = F(d, "low"), Rise = F(d, "rise"), High = F(d, "high"), Fall = F(d, "fall"), LowLevel = F(d, "lowLevel"), HighLevel = F(d, "highLevel"),
            HighStep = F(d, "highStep"), LowStep = F(d, "lowStep"), HighCap = F(d, "highCap", 4), LowCap = F(d, "lowCap", -2) };
        ulong h = 1469598103934665603UL; foreach (var s in new[] { units, buildings, rules, techs ?? "" }) foreach (char c in s) { h ^= c; h *= 1099511628211UL; } Hash = h;
    }
    public static GameData Load(string dir) => new(File.ReadAllText(Path.Combine(dir, "units.json")), File.ReadAllText(Path.Combine(dir, "buildings.json")), File.ReadAllText(Path.Combine(dir, "rules.json")),
        File.Exists(Path.Combine(dir, "techs.json")) ? File.ReadAllText(Path.Combine(dir, "techs.json")) : null);
    public int Unit(string id) => unitIx.TryGetValue(id, out int i) ? i : -1;
    public int Building(string id) => bldIx.TryGetValue(id, out int i) ? i : -1;
    public int Tech(string id) => techIx.TryGetValue(id, out int i) ? i : -1;

    internal static string S(JsonNode n, string k, string d = "") => n?[k] is JsonNode v ? v.GetValue<string>() : d;
    internal static float Num(JsonNode v) => (float)v.GetValue<double>();
    internal static float F(JsonNode n, string k, float d = 0) => n?[k] is JsonNode v ? (float)v.AsValue().GetValue<double>() : d;
    internal static bool Bo(JsonNode n, string k, bool d = false) => n?[k] is JsonNode v ? v.GetValue<bool>() : d;
    internal static string[] Strs(JsonNode n) { if (n is not JsonArray a) return Array.Empty<string>(); var r = new string[a.Count]; for (int i = 0; i < r.Length; i++) r[i] = a[i].GetValue<string>(); return r; }
}

/// 一名玩家眼里的数值表。Rebuild 从原表出发，按次序重放该玩家已得的科技；读档与拆掉换火建筑走的都是这一条路。
public sealed class PlayerData {
    readonly GameData g; public UnitDef[] Units; public BuildingDef[] Buildings; public Rules R; readonly string faction;
    public PlayerData(GameData g, string faction) { this.g = g; this.faction = faction; Rebuild(ReadOnlySpan<short>.Empty); }
    public void Rebuild(ReadOnlySpan<short> techs) {
        var u = (JsonArray)g.UnitsJson.DeepClone(); var b = (JsonArray)g.BuildingsJson.DeepClone(); var r = (JsonObject)g.RulesJson.DeepClone();
        if (r["factions"]?[faction]?["base"] is JsonArray own) foreach (var e in (JsonArray)own.DeepClone()) Apply(e, u, b, r);   // 阵营自带的差别
        foreach (short t in techs) foreach (var e in g.Techs[t].Effects) Apply(e, u, b, r);
        Units = new UnitDef[u.Count]; for (int i = 0; i < Units.Length; i++) Units[i] = Baker.Unit(u[i], i);
        Buildings = new BuildingDef[b.Count]; for (int i = 0; i < Buildings.Length; i++) Buildings[i] = Baker.Building(b[i], i);
        R = Baker.Rules(r);
    }
    void Apply(JsonNode e, JsonArray u, JsonArray b, JsonObject r) {
        string target = GameData.S(e, "target");
        if (target == "rule") { Set(r, e); return; }
        var ids = GameData.Strs(e["ids"]); var tags = GameData.Strs(e["tags"]);
        foreach (var n in target == "unit" ? u : b) {
            bool hit = Array.IndexOf(ids, GameData.S(n, "id")) >= 0;
            if (!hit && tags.Length > 0 && GameData.S(n, "faction") == faction && GameData.S(n, "role") != "worker")
                foreach (var t in GameData.Strs(n["tags"])) if (Array.IndexOf(tags, t) >= 0) hit = true;
            if (!hit) continue;
            if (e["grant"] is JsonNode gr) { if (n["abilities"] is not JsonArray ab) n["abilities"] = ab = new JsonArray(); ab.Add(gr.GetValue<string>()); }
            else Set(n, e);
        }
    }
    static void Set(JsonNode root, JsonNode e) {
        var seg = GameData.S(e, "path").Split('.'); JsonNode at = root;
        for (int i = 0; i < seg.Length - 1; i++) { var next = int.TryParse(seg[i], out int k) && at is JsonArray a ? a[k] : at[seg[i]]; if (next == null) { next = new JsonObject(); at[seg[i]] = next; } at = next; }
        string last = seg[^1], op = GameData.S(e, "op"); bool ix = int.TryParse(last, out int li) && at is JsonArray; var old = ix ? at[li] : at[last]; var v = e["value"]; JsonNode res;
        if (op == "set") res = v.DeepClone();
        else { double x = old?.GetValue<double>() ?? 0, y = v.GetValue<double>(); res = JsonNode.Parse((op == "mul" ? x * y : x + y).ToString("R", System.Globalization.CultureInfo.InvariantCulture)); }
        if (ix) at[li] = res; else at[last] = res;
    }
}
