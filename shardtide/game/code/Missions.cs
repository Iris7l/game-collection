// 战役《初潮》：六关。脚本是逐步推进的迭代器，每次交出一个“等到什么为止”的条件，只读对局状态，因此可以随存档重演。
using System; using System.Collections.Generic; using System.Linq; using Rts.Core; using Rts.Sim; using Rts.MapGen; using V2 = System.Numerics.Vector2; using TidePhase = Rts.Sim.TidePhase; using TideRules = Rts.Sim.TideRules;
namespace Rts.Game;
public sealed class Mission { public string Id, Name, Where, Brief, After, Side = "xt", Foe = "js", Map = "TwinRidge", Icon; public string Sky; public Godot.Color? Mine, Theirs; public TideRules Tide; public float Sight = 1; public int Act = 1; public ulong Seed = 1; public int Level; public string Style = "steadfast"; public bool Forces = true, Victory = true; public Func<Stage, IEnumerator<Func<bool>>> Script; }
/// 一关的运行状态：说话、目标、调兵、判定。画面层订阅 Say 与 Goal，不影响对局。
public sealed class Stage {
    public readonly Rts.Host.Match M; public readonly World W; public readonly MapData Map; public readonly Mission Q; public Action<string, string, string> Talk; public Action<V2> Look; public Action<string, V2> Warn; public string Goal = "", LostText; readonly IEnumerator<Func<bool>> run; Func<bool> until; readonly List<(Func<bool> when, Action then)> watch = new(); bool ended; public V2 Home, Enemy;
    public readonly string Arg; public string Sky; public Godot.Color? FoeColor;   // 天色与对手的颜色由脚本改动，画面每帧来读，读档重演时自然一致
    public struct Hero { public int Id; public string Name; } public readonly List<Hero> Heroes = new(); public struct Spot { public string Key, Text; public V2 P; public float R; } public readonly List<Spot> Spots = new(); public readonly Dictionary<string, string> Choice = new(); public float Gauge = -1; public string GaugeText, AfterText;
    public Stage(Mission q, Rts.Host.Match m, MapData map, string arg = "") { Arg = arg ?? ""; Sky = q.Sky; FoeColor = q.Theirs; Q = q; M = m; W = m.W; Map = map; Home = map.Starts[0].Pos; Enemy = map.Starts[1].Pos; run = q.Script(this); }
    public void Step() { for (int i = watch.Count - 1; i >= 0; i--) if (watch[i].when()) { var t = watch[i].then; watch.RemoveAt(i); t(); } if (ended) return; for (int g = 0; g < 8; g++) { if (until != null && !until()) return; if (!run.MoveNext()) { ended = true; return; } until = run.Current; } }
    public float T => W.Tick * .05f; public PlayerState Me => W.Players[0]; public PlayerState Foe => W.Players[1];
    public void Say(string icon, string who, string text) => Talk?.Invoke(icon, who, text);
    public Func<bool> Wait(float sec) { int t = W.Tick + (int)(sec * 20); return () => W.Tick >= t; }
    public void When(Func<bool> c, Action a) => watch.Add((c, a));
    /// 有名有姓的人物：更经打，头顶写着名字，倒下便告失败。
    public int Name(int id, string name, float hp = 2.5f, string lost = null) { int s = W.Slot(id); W.E[s].HpMax *= hp; W.E[s].Hp = W.E[s].HpMax; Heroes.Add(new Hero { Id = id, Name = name }); if (W.E[s].Player == 0) Frail(id, name); if (lost != null) When(() => W.Slot(id) < 0, () => Lose(lost)); return id; }
    void Frail(int id, string name) => When(() => { int s = W.Slot(id); return s >= 0 && W.E[s].Hp < W.E[s].HpMax * .35f; }, () => { Warn?.Invoke(name == "火种" ? "行窑快撑不住了，快保护它" : $"{name}伤得很重，快撤到后面去", At(id)); When(() => { int s = W.Slot(id); return s < 0 || W.E[s].Hp > W.E[s].HpMax * .7f; }, () => Frail(id, name)); });
    public string NameOf(int id) { foreach (var h in Heroes) if (h.Id == id) return h.Name; return null; }
    public void Mark(string key, V2 p, float r, string text) { Unmark(key); Spots.Add(new Spot { Key = key, P = p, R = r, Text = text }); } public void Unmark(string key) => Spots.RemoveAll(q => q.Key == key);
    public V2 At(int id) { int s = W.Slot(id); return s < 0 ? new V2(-99, -99) : W.A.Pos[s]; } public bool Near(int id, V2 p, float r) => V2.Distance(At(id), p) < r;
    public void Walk(int player, int[] ids, V2 go) => M.Cmds.Execute(new Cmd { Kind = CmdKind.Move, Player = (byte)player, Pos = go }, ids);
    public void Give(int[] ids, int player) { foreach (int id in ids) { int s = W.Slot(id); if (s >= 0) W.Give(s, player); } }
    public int[] Of(int player, Func<UnitDef, bool> f = null) { var l = new List<int>(); for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.E[s].Player == player && (f == null || f(W.UDef(s)))) l.Add(W.E[s].Id); } return l.ToArray(); }
    public int Light(V2 p) { int b = -1; float bd = 1e9f; for (int i = 0; i < W.NodeCount; i++) if (W.Nodes[i].Kind == NodeKind.Lighthouse) { float d = V2.Distance(p, new(W.Nodes[i].X, W.Nodes[i].Y)); if (d < bd) { bd = d; b = i; } } return b < 0 ? -1 : W.Nodes[b].Holder; }
    public List<V2> Objects(string type) { var l = new List<V2>(); foreach (var q in Map.Objects) if (q.Type == type) l.Add(q.Center); return l; }
    public float High(V2 p) => W.GroundAt(p);
    public void Win() { ended = true; W.Finish(0); } public void Lose(string why) { LostText = why; ended = true; W.Finish(1); }
    public int Units(int player, string id = null, bool army = false) { int n = 0; for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.E[s].Player == player && (id == null || W.UDef(s).Id == id) && (!army || W.UDef(s).Role != Role.Worker)) n++; } return n; }
    public int Built(int player, string id) { int n = 0; for (int k = 0; k < W.BldCount; k++) { int s = W.Blds[k]; if (W.E[s].Player == player && W.BDef(s).Id == id && W.Done(s)) n++; } return n; }
    public bool AnyNear(int player, V2 p, float r, bool army = true) { for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.E[s].Player == player && (!army || W.UDef(s).Role != Role.Worker) && V2.Distance(W.A.Pos[s], p) < r) return true; } return false; }
    public int CountNear(int player, V2 p, float r) { int n = 0; for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.E[s].Player == player && V2.Distance(W.A.Pos[s], p) < r) n++; } return n; }
    /// "js_jar:3,js_ember:2" 在某处放下一队人，可以随即命他们打向另一处。
    public int[] Spawn(int player, string list, V2 at, V2? go = null, float hp = 1, int gold = 0) { var ids = new List<int>(); int n = 0; foreach (var it in list.Split(',')) { var q = it.Split(':'); int ty = W.Data.Unit(q[0]); for (int i = 0; i < int.Parse(q[1]); i++) { var d = W.Players[player].D.Units[ty]; float a = n * 2.39996f, r = .9f * MathF.Sqrt(n); n++; int s = W.SpawnUnit(player, ty, W.FreeSpot(at + new V2(MathF.Cos(a) * r, MathF.Sin(a) * r), d.Move, d.Radius)); if (hp < 1) W.E[s].Hp = W.E[s].HpMax * hp; if (gold > 0) W.E[s].Gold = (byte)gold; ids.Add(W.E[s].Id); } } W.Resupply(); var arr = ids.ToArray(); if (go is { } g) M.Cmds.Execute(new Cmd { Kind = CmdKind.AttackMove, Player = (byte)player, Pos = g }, arr); return arr; }
    /// 走到地方便停下的人，再催他们往前走一程；正在交手或赶路的人不去打扰。
    public void Press(int[] ids, int player, V2 go) { var l = new List<int>(); foreach (int id in ids) { int s = W.Slot(id); if (s >= 0 && W.E[s].Player == player && W.U[s].Cur.Kind == OrderKind.Idle && V2.Distance(W.A.Pos[s], go) > 7) l.Add(id); } if (l.Count > 0) Order(player, l.ToArray(), go); }
    /// 开局多带了人手时，把人口上限补到够用，再留出几个空位。
    public void Room(int spare) { W.Resupply(); int need = Me.SupplyUsed + spare - Me.SupplyCap; if (need > 0) { Me.SupplyBonus += need; W.Resupply(); } }
    public void Order(int player, int[] ids, V2 go) => M.Cmds.Execute(new Cmd { Kind = CmdKind.AttackMove, Player = (byte)player, Pos = go }, ids);
    public void Idle(int player) { var ids = new List<int>(); for (int k = 0; k < W.UnitCount; k++) if (W.E[W.Units[k]].Player == player) ids.Add(W.E[W.Units[k]].Id); M.Cmds.Execute(new Cmd { Kind = CmdKind.Stop, Player = (byte)player }, ids.ToArray()); }
    public int Alive(int[] ids) => ids.Count(i => W.Slot(i) >= 0);
    public bool HasKiln(int player) { for (int k = 0; k < W.BldCount; k++) { int s = W.Blds[k]; if (W.E[s].Player == player && W.BDef(s).Kiln) return true; } return false; }
    public int Raise(int player, string id, V2 at) { int ty = W.Data.Building(id); var d = W.Players[player].D.Buildings[ty]; int bx = (int)(at.X - d.W * .5f), by = (int)(at.Y - d.H * .5f); for (int r = 0; r < 12; r++) for (int dy = -r; dy <= r; dy++) for (int dx = -r; dx <= r; dx++) { if (Math.Max(Math.Abs(dx), Math.Abs(dy)) != r) continue; bool ok = true; for (int y = -1; y <= d.H && ok; y++) for (int x = -1; x <= d.W && ok; x++) { int cx = bx + dx + x, cy = by + dy + y; if (!W.Map.In(cx, cy)) { ok = false; break; } int i = cy * W.Map.W + cx; if (W.Src.Solid[i] || W.Map.Occupied[i] > 0 || Map.Terrain[i] is Rts.MapGen.Terrain.Ramp or Rts.MapGen.Terrain.Road || MathF.Abs(W.Map.Height[i] - W.Map.Height[by * W.Map.W + bx]) > .5f) ok = false; } if (ok) { int s = W.SpawnBuilding(player, ty, bx + dx, by + dy, true); W.Resupply(); return W.E[s].Id; } } return 0; }
    public V2 Base(string kind, V2 near) { V2 b = near; float bd = 1e9f; foreach (var q in Map.Bases) if (q.Kind == kind) { float d = V2.Distance(q.Pos, near); if (d < bd) { bd = d; b = q.Pos; } } return b; }
    public V2 Object(string type, V2 near) { V2 b = near; float bd = 1e9f; foreach (var q in Map.Objects) if (q.Type == type) { float d = V2.Distance(q.Center, near); if (d < bd) { bd = d; b = q.Center; } } return b; }
    public string Clock(float left) { int s = Math.Max(0, (int)MathF.Ceiling(left)); return $"{s / 60}:{s % 60:00}"; }
    public TidePhase Phase(out float left) => W.Tide.PhaseAt(W.Tick, out left); public int Round => W.Tide.RoundOf(W.Tick);
}
public static partial class Missions {
    const string Ting = "xt_worker", Po = "xt_ewer", Yan = "js_mason", Shan = "js_jar";
    public static readonly Mission[] Act1 = {
        new() { Id = "m1", Name = "退潮", Where = "汐庭北岸", Icon = "xt_spear", Map = "TwinRidge", Seed = 1, Victory = false,
            Brief = "沉窑沉在海底已经三十年了。今年春天潮水退得特别远，露出了好些多年没见过的泥坑，也露出了烬山人刚踩过的脚印。青婆把北岸的主窑交给你，让汲工领班阿汀给你帮忙，你们要先在这里站稳脚跟。",
            After = "拆掉哨站以后，阿汀在废墟里捡到半只旧碗，碗底盖着汐庭和烬山两家共用的印。她拿给青婆看，青婆看了很久，把碗收了起来，没说这是怎么回事。", Script = M1 },
        new() { Id = "m2", Name = "滩上的泥", Where = "双脊滩涂", Icon = "xt_heron", Map = "Backwash", Seed = 2, Victory = false,
            Brief = "高地上的泥坑快挖空了，好泥都在滩涂上。可是滩涂每天要被海水淹好几次，烬山的人也在抢这片泥。你要趁退潮让工人下去多挖一些，涨潮前再把他们叫回来。",
            After = "后院总算堆满了泥，新砌的窑也都生了火。晚上吃饭的时候，阿汀说她白天看见几个烬山的柴工，也是一边挖泥一边回头看潮水，跟我们的人一模一样。", Script = M2 },
        new() { Id = "m3", Name = "沉船", Where = "旧港外海", Icon = "xt_gourd", Map = "OldHarbor", Seed = 2, Level = 2, Style = "cunning",
            Brief = "旧港外面沉着一条运瓷器的大船，船舱里的碎瓷够汐庭配一炉好釉。烬山的石砚带人先到了，已经在港口另一边扎了营。那条船只有退潮时才走得过去，谁捞得快就归谁。",
            After = "船舱最里面有一只上了锁的木匣，里面是沉窑的图纸。图上写着两个人的名字，一个是青婆的师父，另一个是石砚的祖父。原来那座窑是他们两个人一起造的。青婆和石砚谈了很久，最后图纸一家拿走一半。", Script = M3 },
        new() { Id = "m4", Name = "守灯", Where = "烬山南崖", Icon = "js_jar", Side = "js", Foe = "xt", Map = "Fjord", Seed = 3, Victory = false,
            Brief = "石砚把那半张图纸带回了烬山，寨主岳山不相信，觉得这是汐庭设的圈套。汐庭的长老也急了，趁着涨潮派船来抢图纸。石砚要守住崖下的灯塔，等到天亮。这一关由你来指挥烬山的人。",
            After = "天亮以后，汐庭的船都走了。石砚爬上灯塔往北看，发现北岸也点着一盏灯。他猜那是青婆点的，想告诉他这次来抢图纸不是她的意思。", Script = M4 },
        new() { Id = "m5", Name = "金缮", Where = "两家之间的旧路", Icon = "xt_ewer", Map = "Atoll", Seed = 1, Forces = false, Victory = false,
            Brief = "青婆决定亲自去见石砚，把图纸的事说清楚。去那边只有一条旧路，岳山已经派人守住了沿途的高地，能跟她走的只有一队受过伤又修好的老兵。涨潮时路会被淹，你要带着他们从一块高地走到下一块高地，把青婆平安送到。",
            After = "青婆和石砚在旧码头上把两半图纸拼到了一起，缺的那一角正好画着沉窑的火门。石砚说，等下次退大潮的时候，他会带人过来帮忙。", Script = M5 },
        new() { Id = "m6", Name = "开窑", Where = "沉窑", Icon = "xt_urn", Map = "Causeway", Seed = 1, Level = 3, Style = "aggressive",
            Brief = "这些天潮水涨得越来越高，退得也越来越远，再过几轮沉窑就会露出来了。岳山想把它砸掉，省得两家再为它打仗。青婆想把它重新点着，因为只有这座窑能烧出不怕海水的瓷器。你要守住沉窑，直到窑门打开。",
            After = "沉窑烧了三天三夜。开窑那天两家的人都来了，挤在一起看第一件瓷器出窑。石砚把它放到水边，潮水涨上来泡了一整夜，第二天早上它还是好好的。", Script = M6 },
    };
    static Mission[] all; public static Mission[] All => all ??= Act1.Concat(Act2).ToArray();   // 两幕分在两个文件里，用到时才合起来
    /// 不开画面时搭一局：自检与机器人都从这里进。
    public static (Rts.Host.Match, Stage) Make(Rts.Host.GameAssets A, Mission q, int bot, string arg = "", ulong seed = 0) { var md = MapMaker.Make(new MapSpec { Template = Enum.Parse<Template>(q.Map), Players = 2, Seed = q.Seed }, out _); var m = new Rts.Host.Match(A, Rts.Host.Modules.ToSim(md), new[] { new Rts.Host.Seat { Faction = q.Side, Team = 0, Human = bot == 0, Level = Math.Max(1, bot), Style = "aggressive" }, new Rts.Host.Seat { Faction = q.Foe, Team = 1, Human = q.Level == 0, Level = Math.Max(1, q.Level), Style = q.Style } }, seed == 0 ? q.Seed : seed, q.Forces, q.Victory, q.Tide, q.Sight) { AllowResign = q.Act == 1 || q.Id == "m7" }; return (m, new Stage(q, m, md, arg)); }
    public static Mission Find(string m) { string id = m.Split('|')[0]; return All.First(k => k.Id == id); }
    /// 演武：两军当面交锋，只供自检画面与速度。
    public static int ArenaSize = 1; public static readonly Mission Arena = new() { Id = "arena", Name = "演武", Forces = false, Victory = false, Map = "TwinRidge", Script = ArenaRun };
    static IEnumerator<Func<bool>> ArenaRun(Stage c) { var a = c.Home + new V2(-8, 0); var b = c.Home + new V2(8, 0); int k = ArenaSize; string N(string id, int n) => $"{id}:{n * k}"; var x = c.Spawn(0, string.Join(',', N("xt_spear", 7), N("xt_sling", 6), N("xt_heron", 2), N("xt_ewer", 1), N("xt_lotus", 2), N("xt_gourd", 2), N("xt_urn", 1)), a); var y = c.Spawn(1, string.Join(',', N("js_jar", 6), N("js_ember", 5), N("js_tile", 4), N("js_rhino", 2), N("js_mason", 1), N("js_dragon", 1), N("js_walker", 1)), b); c.Order(0, x, b); c.Order(1, y, a); while (true) yield return c.Wait(1); }
    static IEnumerator<Func<bool>> M1(Stage c) {
        int foeBar = 0; c.Me.Clay = 260; c.Idle(0); c.W.Clear(1); c.When(() => !c.HasKiln(0), () => c.Lose("主窑没守住，阿汀只好带着剩下的人先撤回内海。")); c.Say(Ting, "阿汀", "掌窑，你可算来了，潮水刚退下去。你先用双指滑一滑，或者把鼠标推到屏幕边上，看看咱们这块地方有多大。"); c.Goal = "看看周围的地形"; yield return c.Wait(9);
        c.Say(Ting, "阿汀", "我们几个都闲着呢，就等你安排。按住左键拖个框把我们选上，再对着泥坑点一下右键，我们就过去挖泥。"); float g0 = c.Me.GatheredClay; c.Goal = "框选工人，右键点泥坑，采到 60 陶土"; yield return () => c.Me.GatheredClay >= g0 + 60;
        c.Say(Po, "青婆", "人还是太少了。你点一下主窑，再按 Q，就能多造几个工人。要造好几个的话就连着按，他们一起进窑烧，比一个一个烧快得多。"); int w0 = c.Units(0, "xt_worker"); c.Goal = "在主窑再造 3 个工人"; yield return () => c.Units(0, "xt_worker") >= w0 + 3;
        c.Say(Ting, "阿汀", "人多了就没地方住了，得盖间房子。你选中我们当中的一个，按 Q 打开建造，选瓷龛，再找块空地放下就行。"); int h0 = c.Built(0, "xt_house"); c.Goal = "建好一座瓷龛"; yield return () => c.Built(0, "xt_house") > h0;
        c.Say(Po, "青婆", "烬山的人已经到对岸了，光会挖泥可守不住家。盖一座拉坯坊吧，造几个长颈卫出来，心里也踏实些。"); c.Me.Clay = MathF.Max(c.Me.Clay, 200); c.Goal = "建好一座拉坯坊"; yield return () => c.Built(0, "xt_barracks") > 0;
        c.Say(Ting, "阿汀", "你在坊里连着排五个长颈卫，他们会一起烧出来。不过烧着的时候千万别让人把窑拆了，不然里面的人也跟着没了。"); c.Me.Clay = MathF.Max(c.Me.Clay, 330); c.Goal = "造 5 个长颈卫"; yield return () => c.Units(0, "xt_spear") >= 5;
        c.Say(Ting, "阿汀", "你看屏幕上面那条潮汐条，马上要涨潮了。滩上那条会动的亮线，就是水一会儿要淹到的地方，咱们的人得待在高处。"); c.Goal = "让部队留在高地上，准备迎敌"; yield return c.Wait(12);
        var nat = c.Base("natural", c.Home); var raid = c.Spawn(1, "js_jar:2,js_ember:1", nat, c.Home); c.Look?.Invoke(nat); c.Say(Shan, "烬山哨兵", "汐庭的窑又冒烟了，趁他们人还不多，咱们过去把火灭了。"); c.Goal = "打退烬山的哨兵\n选中长颈卫，按 A 再点左键，他们会边走边打"; yield return () => c.Alive(raid) == 0;
        c.Say(Po, "青婆", "打得不错。受了伤的让他们在窑边歇一会儿，修好以后裂开的地方会留下一道金线，人反而比以前更结实。"); yield return c.Wait(8);
        var post = c.Base("natural", c.Home); foeBar = c.Raise(1, "js_barracks", post); int tw = c.Raise(1, "js_tower", post + new V2(4, 3)); var guard = c.Spawn(1, "js_jar:3,js_ember:2", post); c.Look?.Invoke(post); c.Mark("go", post, 6, "烬山的哨站"); c.Me.Clay += 260; c.Me.Glaze += 40; c.Say(Ting, "阿汀", "他们在坡下面搭了个哨站，要是不拆掉，以后咱们下滩挖泥都得提心吊胆。你多带些人去，把那座罐窑和瞭火台都拆了吧。"); c.Goal = "拆掉烬山的罐窑和瞭火台"; yield return () => c.W.Slot(foeBar) < 0 && c.W.Slot(tw) < 0; c.Win();
    }
    static IEnumerator<Func<bool>> M2(Stage c) {
        const float Need = 4200, Time = 720; float t0 = c.T; c.Me.Clay = 250; c.W.Clear(1); c.When(() => !c.HasKiln(0), () => c.Lose("主窑没守住，阿汀只好带着剩下的人先撤回内海。")); c.Spawn(0, "xt_spear:3", c.Home + new V2(5, 0)); c.When(() => c.T - t0 > Time, () => c.Lose("又涨潮了，后院的泥还差得远。青婆只好让人先把几座新窑封起来，等明年再说。"));
        c.Say(Ting, "阿汀", "滩上的泥比高地上的好挖多了，跑一趟能多背不少。趁现在水退了，咱们赶紧下去，不过你得帮我们盯着点潮水。"); c.Goal = "采到 4200 陶土"; string G() => $"采到陶土 {MathF.Min(Need, c.Me.GatheredClay):0} / {Need:0}，还剩 {c.Clock(Time - (c.T - t0))}\n涨潮前把工人撤回高地"; var foe = c.Base("natural", c.Enemy); int wave = 0; bool warned = false;
        while (c.Me.GatheredClay < Need) { c.Goal = G(); var ph = c.Phase(out float left); if (ph == TidePhase.Low && left < 22 && !warned) { warned = true; c.Say(Po, "青婆", "要涨潮了，快把滩上的人都叫回来。泥没挖完下回还能挖，人可不能有事。"); } if (ph == TidePhase.High) warned = false; if (ph == TidePhase.Low && left < 62 && wave <= c.Round) { wave = c.Round + 1; var pit = c.Object("flat_pit", c.Home); c.Spawn(1, wave == 1 ? "js_jar:2,js_ember:1" : wave == 2 ? "js_jar:3,js_ember:3" : "js_jar:4,js_ember:3,js_tile:2", foe, pit); if (wave == 1) c.Say(Ting, "阿汀", "有几个烬山的人往泥坑这边来了，你派几个长颈卫下来护着我们吧。"); } yield return c.Wait(.5f); }
        c.Say(Po, "青婆", "够了够了，有这么多泥，那几座旧窑都能重新用起来了。"); yield return c.Wait(4); c.Win();
    }
    static IEnumerator<Func<bool>> M3(Stage c) {
        const float Need = 900; c.Me.Glaze = 40; { var ship = c.Object("wreck", c.Home); if (V2.Distance(ship, c.Home) > 1) c.Mark("ship", ship, 5, "沉船"); } c.Say(Ting, "阿汀", "那条船就在港口外面，退潮的时候能走到船边上。让工人去捡碎瓷就行，釉料矿和打仗留下的碎片也能用。"); c.Say(Yan, "石砚", "你就是汐庭的掌窑吧？这条船是我先找到的。你要是也想要，那咱们就各凭本事。"); bool t1 = false, t2 = false;
        while (c.Me.GatheredGlaze < Need) { c.Goal = $"采到釉料 {c.Me.GatheredGlaze:0} / {Need:0}\n沉船、釉料矿和战场上的碎片都可以"; if (!t1 && c.Me.GatheredGlaze > 250) { t1 = true; c.Say(Po, "青婆", "这些碎瓷我看了，有一半是咱们家烧的，另一半是烬山烧的。当年这条船应该是替两家一起送货的。"); } if (!t2 && c.Me.GatheredGlaze > 600) { t2 = true; c.Say(Yan, "石砚", "船舱底下有只木匣，你们要是打开了，麻烦小心一点。我祖父找它找了一辈子。"); } yield return c.Wait(.5f); } c.Win();
    }
    static IEnumerator<Func<bool>> M4(Stage c) {
        c.W.Clear(1); c.When(() => !c.HasKiln(0), () => c.Lose("馒头窑塌了，灯塔也灭了。石砚带着图纸，从后山逃了出去。"));
        var light = c.Object("lighthouse", c.Home); if (V2.Distance(light, c.Home) > 45) light = c.Base("natural", c.Home); const float Hold = 720; c.Me.Clay = 420; c.Me.Glaze = 80; c.Spawn(0, "js_jar:3,js_ember:2,js_mason:1", c.Home + new V2(5, 0)); c.Say(Yan, "石砚", "他们多半会趁涨潮从海上来，浮葫和鹭骑都不怕水。我们在坡口砌一道墙，再把火盆放在墙后面，守在火边的人会更能打。"); c.Say(Shan, "岳山", "石砚，要守你自己守，我不会再给你派人了。为了一张来路不明的图，犯不着搭上整个寨子。"); float t0 = c.T; int wave = 0; var sea = c.Base("natural", c.Enemy);
        string[] waves = { "xt_spear:4,xt_sling:2", "xt_heron:3,xt_spear:3", "xt_gourd:2,xt_sling:4,xt_spear:3", "xt_heron:4,xt_gourd:2", "xt_gourd:3,xt_spear:6,xt_sling:4,xt_ewer:1", "xt_urn:1,xt_gourd:3,xt_heron:3,xt_sling:3" }; float[] at = { 100, 210, 330, 450, 560, 640 };
        while (c.T - t0 < Hold) { c.Goal = $"守住馒头窑到天亮，还有 {c.Clock(Hold - (c.T - t0))}"; if (wave < waves.Length && c.T - t0 > at[wave]) { c.Spawn(1, waves[wave], sea, c.Home); if (wave == 1) c.Say(Yan, "石砚", "鹭骑从水里绕过来了，小心他们去打柴工。"); if (wave == 4) c.Say(Yan, "石砚", "这一批来的人最多。让封泥匠待在墙后面，一边打一边给大家修补。"); if (wave == 5) c.Say(Po, "青婆", "石砚，海瓮是长老们派来的，我实在拦不住。你别从正面跟它打，再坚持一会儿，天就亮了。"); wave++; } yield return c.Wait(.5f); } c.Win();
    }
    static IEnumerator<Func<bool>> M5(Stage c) {
        var a = c.Base("natural", c.Home); var goal = c.Enemy; var ctr = new V2(c.Map.W * .5f, c.Map.H * .5f); var mine = c.Spawn(0, "xt_spear:8,xt_sling:7,xt_ewer:2,xt_heron:2,xt_lotus:1", c.Home, null, .85f, 1); c.Look?.Invoke(c.Home); int granny = mine[15]; { int gs = c.W.Slot(granny); c.W.E[gs].HpMax *= 2.6f; c.W.E[gs].Hp = c.W.E[gs].HpMax; } c.Name(granny, "青婆", 1); c.When(() => c.W.Slot(granny) < 0, () => c.Lose("青婆没能走到对岸。阿汀把她的碎片一块一块捡起来，带回了家。"));
        V2 half = a; float bd = 1e9f; foreach (var b in c.Map.Bases) if (b.Height > 2.1f && V2.Distance(b.Pos, a) > 12 && V2.Distance(b.Pos, goal) > 30) { float d = V2.Distance(b.Pos, ctr); if (d < bd) { bd = d; half = b.Pos; } } var last = c.Base("natural", goal);
        var g1 = c.Spawn(1, "js_jar:2,js_ember:2", a); var g2 = c.Spawn(1, "js_ember:2,js_jar:2", half); int k = 0; foreach (var b in c.Map.Bases) if (b.Height > 2.1f && V2.Distance(b.Pos, a) > 12 && V2.Distance(b.Pos, half) > 12 && V2.Distance(b.Pos, last) > 12 && V2.Distance(b.Pos, c.Home) > 14 && V2.Distance(b.Pos, goal) > 14 && k < 2) c.Spawn(1, k++ % 2 == 0 ? "js_ember:2,js_jar:2" : "js_tile:3,js_jar:1", b.Pos); c.Spawn(1, "js_jar:4,js_ember:3,js_tile:1,js_rhino:1", last);
        c.Say(Po, "青婆", "这些人都是受过伤又修好的，别看他们身上有裂纹，其实比新兵结实。咱们慢慢走，谁受了伤就停下来，我和徒弟给他补。"); yield return c.Wait(8); c.Say(Ting, "阿汀", "坡下面那块高地上有岳山的人，得先把他们赶走，咱们才有地方落脚。"); c.Mark("go", a, 8, "坡口外面的高地"); c.Goal = "打下坡口外面的高地\n别让青婆倒下"; yield return () => c.Alive(g1) == 0;
        c.Look?.Invoke(half); c.Say(Ting, "阿汀", "前面那块高地不算远，可中间得过一片滩涂。你看好潮水再走，要是走到一半涨潮了，我可救不了大家。"); c.Mark("go", half, 12, "前面的高地"); c.Goal = "带青婆走到前面的高地，赶走那里的敌人\n出发前先看一眼潮汐条"; yield return () => { int s = c.W.Slot(granny); return s >= 0 && c.Alive(g2) <= 1 && V2.Distance(c.W.A.Pos[s], half) < 12; };
        c.Say(Po, "青婆", "咱们就在这儿待着，等这次涨潮过去再走。正好有空，我把大家的伤都补一补。"); c.Goal = "在高地上等潮水退去"; yield return () => c.Phase(out _) == TidePhase.High; yield return c.Wait(6); var foe = c.Spawn(1, "js_ember:2,js_jar:3", a, half); c.Say(Ting, "阿汀", "后面有人追上来了，是岳山的人，咱们先守住坡口。"); yield return () => c.Phase(out _) == TidePhase.Falling;
        c.Spawn(0, "js_jar:4,js_ember:3,js_mason:1", half + new V2(2, 2)); c.Say(Yan, "石砚", "我看你们迟迟没到，就带人过来接了。这几个都是我的人，你直接指挥他们就行。"); c.Look?.Invoke(goal); c.Mark("go", goal, 9, "石砚的营地"); c.Goal = "把青婆护送到对岸石砚的营地\n营地前面还有岳山的大队人马"; yield return () => { int s = c.W.Slot(granny); return s >= 0 && V2.Distance(c.W.A.Pos[s], goal) < 9 && c.CountNear(1, goal, 14) == 0; }; c.Win();
    }
    static IEnumerator<Func<bool>> M6(Stage c) {
        c.Say(Po, "青婆", "再涨退几次潮，沉窑就该露出来了。咱们先多攒点家底，等它一露面，马上派人过去占住。"); bool seen = false, joined = false, half = false; var kiln = c.Object("sunken_kiln", c.Home); c.Mark("kiln", kiln, 6, "沉窑");
        while (true) { bool dry = false; for (int i = 0; i < c.W.NodeCount; i++) if (c.W.Nodes[i].Kind == NodeKind.SunkenKiln && c.W.Nodes[i].Exposed != 0) dry = true; c.Goal = $"占住沉窑，或者拆掉岳山所有的窑" + (dry ? "\n沉窑现在露出水面了" : ""); if (dry && !seen) { seen = true; c.Look?.Invoke(kiln); c.Say(Ting, "阿汀", "掌窑快看，沉窑露出来了！火门好像还是好的。"); } if (seen && !joined && c.AnyNear(0, kiln, 12)) { joined = true; c.Spawn(0, "js_jar:4,js_ember:3,js_mason:1", c.Base("natural", c.Home), kiln); c.Say(Yan, "石砚", "我来晚了吗？我说过会带人来帮忙的。让盾罐顶在前面，你们的人在后面打。"); } if (!half && c.Me.KilnHeld > c.W.HoldNeed / 2) { half = true; c.Say(Shan, "岳山", "你们真想点着它，就先打赢我再说。"); if (c.Me.KilnHeld > c.Foe.KilnHeld) c.Spawn(1, "js_jar:4,js_rhino:2", c.Base("natural", c.Enemy), kiln); } yield return c.Wait(.5f); }
    }
}
