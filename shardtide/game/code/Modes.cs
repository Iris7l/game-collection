// 遭遇战的玩法：一对一、二对二、三家混战；天候：晴、黄昏、夜、海雾、风雨、昼夜交替。开局设定怎样变成席位、地图与规则，都在这里。
using System; using System.Collections.Generic; using System.Linq; using Godot; using Rts.Sim; using Rts.Host;
namespace Rts.Game;
public static class Modes {
    public static readonly string[] Factions = { "xt", "js", "ny" }, FName = { "汐庭", "烬山", "泥裔" };
    public static int Ix(string f) => Math.Max(0, Array.IndexOf(Factions, f)); public static string Name(string f) => f == "any" ? "随机" : FName[Ix(f)];
    public static readonly string[][] Army = { new[] { "xt_spear", "xt_sling", "xt_heron", "xt_ewer", "xt_lotus", "xt_gourd", "xt_urn" }, new[] { "js_jar", "js_ember", "js_tile", "js_rhino", "js_mason", "js_dragon", "js_walker" }, new[] { "ny_clod", "ny_reed", "ny_eel", "ny_crab", "ny_shaper", "ny_toad", "ny_mound" } };
    public static readonly (string id, string n, string d)[] Kinds = { ("duel", "一对一", "你和一家电脑交手。"), ("team", "二对二", "你和电脑盟友一队，对面也是两家。盟友会自己发展，也会来帮你守家。"), ("ffa", "三家混战", "三家各自为战，谁也不和谁结盟。") };
    public static readonly (string id, string n, string d)[] Skies = { ("day", "晴天", "视野最好。"), ("dusk", "黄昏", "天色昏黄，规则与晴天相同。"), ("night", "夜晚", "夜里看不远，灯塔和潮钟更有用。"), ("mist", "海雾", "雾里只看得清身边，最容易撞上伏兵。"), ("storm", "风雨", "潮水来得急，涨得高。火在雨里烧不久，泥裔淋着雨不会干。"), ("cycle", "昼夜交替", "白天和黑夜轮流到来，入夜以后视野变短。") };
    public static int Count(MatchSetup s) => s.Mission != null ? 2 : s.Mode switch { "team" => 4, "ffa" => 3, _ => 2 };
    public static readonly string[] Maps3 = { "Atoll", "Archipelago", "Delta" }, Maps4 = { "Atoll", "Archipelago", "Causeway", "OldHarbor" };
    public static string[] MapsFor(string mode) => mode == "team" ? Maps4 : mode == "ffa" ? Maps3 : null;
    /// 各席：0 是玩家，1 是对手；二对二时 2 是盟友、3 是第二个对手，三家混战时 2 是第三家。
    public static Seat[] Seats(MatchSetup s, Mission q, Rts.AI.AiConfig ai) {
        int lv = ai.Levels.Length; string St(int k) => ai.Styles[(int)((s.Seed + (ulong)k) % (ulong)ai.Styles.Length)].Id; var l = new List<Seat> { new() { Faction = s.Mine, Team = 0, Human = s.MyLevel == 0, Level = Math.Min(lv, s.MyLevel), Style = s.MyStyle }, new() { Faction = s.Theirs, Team = 1, Level = Math.Min(lv, s.Level), Human = q != null && q.Level == 0, Style = s.Style ?? St(0) } }; int n = Count(s);
        if (n == 3) l.Add(new() { Faction = s.Third, Team = 2, Level = Math.Min(lv, s.Level), Style = s.Style ?? St(1) });
        if (n == 4) { l.Add(new() { Faction = s.Ally, Team = 0, Level = Math.Min(lv, s.AllyLevel), Style = St(2) }); l.Add(new() { Faction = s.Third, Team = 1, Level = Math.Min(lv, s.Level), Style = s.Style ?? St(1) }); }
        return l.ToArray();
    }
    static readonly Color Friend = new(.16f, .56f, .26f), Foe2 = new(.90f, .46f, .06f), Third = new(.84f, .62f, .10f);
    public static void Paint(MatchSetup s, Mission q) { var T = MatchView.Teams; T[0] = q?.Mine ?? MatchView.Base[0]; T[1] = q?.Theirs ?? MatchView.Base[1]; int n = Count(s); T[2] = n == 4 ? Friend : Third; T[3] = Foe2; }
    /// 界面上怎么称呼一席。
    public static string Who(World w, int me, int p) => p == me ? "我方" : w.Players[p].Team == w.Players[me].Team ? "盟友" : w.Players.Length > 2 ? Name(w.Players[p].Faction) + (Same(w, p) ? p < 2 ? "甲" : "乙" : "") : "对方";
    static bool Same(World w, int p) { int me = 0; for (int q = 0; q < w.Players.Length; q++) if (q != p && w.Players[q].Team != w.Players[me].Team && w.Players[q].Faction == w.Players[p].Faction) return true; return false; }
    // ---- 天候 ----
    const int Day = 9600;
    public static (float sight, bool rain, int day, TideRules tide) Weather(string sky, TideRules t) => sky switch { "night" => (.68f, false, 0, null), "mist" => (.60f, false, 0, null), "storm" => (.86f, true, 0, Storm(t)), "cycle" => (1, false, Day, null), _ => (1, false, 0, null) };
    static TideRules Storm(TideRules t) => new() { Low = 75, Rise = 22, High = 105, Fall = 30, LowLevel = t.LowLevel, HighLevel = 2.4f, HighStep = t.HighStep, LowStep = t.LowStep, HighCap = t.HighCap, LowCap = t.LowCap };
    public static string SkyNow(World w, MatchSetup s) { if (s.Mission != null) return null; if (s.Sky != "cycle") return s.Sky; float k = w.Tick % Day / (float)Day; return k < .40f ? "day" : k < .49f ? "dusk" : k < .92f ? "night" : "dawn"; }
    public static MatchSetup Copy(MatchSetup s) => new() { Mine = s.Mine, Theirs = s.Theirs, Style = s.Style, Map = s.Map, Level = s.Level, MyLevel = s.MyLevel, Seed = s.Seed, MyStyle = s.MyStyle, Mission = s.Mission, Mode = s.Mode, Ally = s.Ally, Third = s.Third, AllyLevel = s.AllyLevel, Sky = s.Sky };
    /// 把“随机”定下来。随机时尽量让各家不同。
    public static MatchSetup Settle(MatchSetup s, Random r) {
        var o = Copy(s); var used = new List<string>(); foreach (var f in new[] { o.Mine, o.Theirs, o.Ally, o.Third }) if (f != "any") used.Add(f); string Roll(string f) { if (f != "any") return f; var free = Factions.Where(q => !used.Contains(q)).ToArray(); var pool = free.Length > 0 ? free : Factions; f = pool[r.Next(pool.Length)]; used.Add(f); return f; }
        o.Mine = Roll(o.Mine); o.Theirs = Roll(o.Theirs); o.Third = Roll(o.Third); o.Ally = Roll(o.Ally); if (o.Sky == "any") o.Sky = Skies[r.Next(Skies.Length)].id; var m = MapsFor(o.Mode); if (m != null && Array.IndexOf(m, o.Map) < 0) o.Map = m[0]; return o;
    }
}
