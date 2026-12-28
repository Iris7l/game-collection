// 战役第二幕《远潮》：八关。每关有一样前一幕没有的玩法；脚本只读对局状态，可以随存档重演。
using System; using System.Collections.Generic; using System.Linq; using Rts.Core; using Rts.Sim; using V2 = System.Numerics.Vector2; using TidePhase = Rts.Sim.TidePhase;
namespace Rts.Game;
public static partial class Missions {
    const string Shen = "xt_heron", Lu = "js_ember"; static readonly Godot.Color Drift = MatchView.Drift, Blue = MatchView.Base[0], Red = MatchView.Base[1];
    static TideRules Water(float low, float rise, float high, float fall, float lo, float hi, float up = 0, float cap = 9, float down = 0) => new() { Low = low, Rise = rise, High = high, Fall = fall, LowLevel = lo, HighLevel = hi, HighStep = up, LowStep = down, HighCap = cap, LowCap = -2 };
    public static readonly Mission[] Act2 = {
        new() { Id = "m7", Act = 2, Name = "合窑", Where = "沉窑以北的旧滩", Icon = "js_mason", Map = "Delta", Seed = 2, Level = 1, Style = "cunning", Victory = false, Theirs = Drift,
            Brief = "沉窑点着以后，汐庭和烬山在北边的海滩上合开了一座窑场，两家的工人头一回在一起干活。可是不怕海水的瓷器才卖出第一船，海上就来了一支陌生的船队。这一关里，两家的建筑和部队你都可以用。",
            After = "拆营地的时候，石砚发现他们的窑是用汐庭和烬山的碎砖拼起来的，砖缝里塞着晒干的海草。青婆说砌窑的人手艺很好，大概是一直找不到干燥的地方，才只能这样凑合。", Script = M7 },
        new() { Id = "m8", Act = 2, Name = "夜潮", Where = "长堤", Icon = "js_mason", Map = "Causeway", Seed = 2, Victory = false, Theirs = Drift, Sky = "night", Sight = .55f,
            Brief = "漂窑人没有走远，又趁天黑摸了回来。晚上看不远，只有灯塔和火盆能照亮周围。先把南北两座灯塔都点起来，这样敌人从哪边来你都能提前看到，然后守到天亮。",
            After = "天亮以后，海滩上留下了一排空的火罐，罐口都用湿布包得好好的。大家这才明白，他们一整夜拼命往里冲，其实只是想带一点火种回去。", Script = M8 },
        new() { Id = "m9", Act = 2, Name = "掠滩", Where = "外海沉船湾", Icon = "xt_heron", Side = "xt", Foe = "xt", Map = "Backwash", Seed = 3, Forces = false, Victory = false, Mine = Drift, Theirs = Blue, Tide = Water(75, 20, 45, 20, 0, 2.1f),
            Brief = "这一关你要帮漂窑人。沈渡的岛上已经三个月没有烧过瓷器，全靠他从沉船里捡碎瓷换粮食。你没有窑，也造不了兵，只有一只木筏和几个帮手。退潮时下去打捞，涨潮前回到木筏上。捞得越多，愿意来帮忙的船也越多。",
            After = "离开的时候，沈渡一直看着岸上那座冒烟的窑场。他跟旁边的人说，他们大概还不知道，那座窑的火烧得越旺，海水就涨得越高，外海已经有好几座岛被淹了。", Script = M9 },
        new() { Id = "m10", Act = 2, Name = "断堤", Where = "群岛", Icon = "xt_worker", Map = "Archipelago", Seed = 2, Victory = false, Theirs = Drift, Sky = "storm", Tide = Water(75, 25, 45, 25, 0, 2.0f, 1.15f, 5.5f),
            Brief = "沈渡说得没错，窑火烧得越旺，潮水就涨得越高。这几天的水位已经超过了往年最高的那道线，可是外岛和低处还住着不少窑工，他们舍不得刚砌好的窑，一直不肯走。你要去把他们接出来，在最后一次大潮之前带到最高的那块高地上。",
            After = "水退以后，低处的窑全都没了，好在人基本上都救出来了。晚上大家在高地上生火取暖，石砚发现有一堆火是漂窑人生的，他们也在那里烤鞋。", Script = M10 },
        new() { Id = "m11", Act = 2, Name = "旧约", Where = "旧港", Icon = "xt_ewer", Map = "OldHarbor", Seed = 3, Forces = false, Victory = false, Theirs = Drift, Sky = "mist", Sight = .62f, Tide = Water(100, 25, 60, 25, 0, 2.0f),
            Brief = "青婆想起师父说过，当年开窑之前立过一块石碑，上面写着谁能用这座窑的火。石碑后来碎成三块，沉在了旧港里。今天海上起了大雾，港里到处是漂窑人的哨兵，人去多了反而容易被发现，所以只有青婆、石砚、岳山和阿汀四个人去，一个都不能少。",
            After = "三块碎碑拼在一起，上面刻着三家的窑号。前两个是汐庭和烬山，第三个被人凿掉了一半，剩下的笔画和沈渡船头挂的那块旧牌子一模一样。", Script = M11 },
        new() { Id = "m12", Act = 2, Name = "两难", Where = "双脊", Icon = "js_jar", Map = "TwinRidge", Seed = 4, Victory = false, Theirs = Drift, Sky = "dusk", Tide = Water(90, 30, 80, 30, 0, 2.0f, .1f, 2.4f),
            Brief = "沈渡愿意坐下来谈，可他的副手陆沉不想再等了，带走了一半的船。南边的作坊里存着给外岛准备的窑砖，北边的渡口停着接人用的船，陆沉打算把这两个地方一起烧掉。最好两边都守住，实在守不住，就得由你决定先救哪一边。你的选择会影响后面两关。",
            After = null, Script = M12 },
        new() { Id = "m13", Act = 2, Name = "海上", Where = "外海诸岛", Icon = "xt_urn", Map = "Archipelago", Seed = 3, Victory = false, Theirs = Drift, Tide = Water(35, 20, 170, 20, .75f, 2.15f),
            Brief = "陆沉退到了外海，手下的人分散在三座岛上。那边的海水几乎不退，陆上的部队走不过去，只能靠鹭骑、浮葫和海瓮一座岛一座岛地打。青婆交代过，拆掉营地就停手，岛上的人只要不再抵抗，我们就带他们一起回家。",
            After = "陆沉把火罐交出来的时候，手一直在发抖。他说他家的岛是第一座被淹的，那天晚上他坐在屋顶上等人来救，远远看见沉窑那边亮得像白天一样。", Script = M13 },
        new() { Id = "m14", Act = 2, Name = "送火", Where = "从沉窑到外海", Icon = "js_walker", Map = "Backwash", Seed = 3, Forces = false, Victory = false, Theirs = Red, Sky = "storm", Tide = Water(52, 16, 44, 20, -.5f, 2.1f),
            Brief = "沉窑的火本来应该由三家分着烧，现在全集中在一个地方，所以才会越烧越旺。只要把火种分一份送到外海，潮水就会慢慢恢复正常。装着火种的行窑不能下水，只能趁退潮走海底的路，偏偏又赶上暴风雨。两家的长老也不同意把火送出去，已经派人在路上拦着了。",
            After = "外海的窑点着以后，潮水果然慢了下来。回到沉窑那天晚上，阿汀说她听见窑门里面的风箱声停了一下。她在门上敲了三下，过了好一会儿，里面也有人敲了三下。", Script = M14 },
    };
    static string After12(string how) => how switch { "both" => "作坊和渡口都保住了。沈渡把船头的旧牌子摘下来交给青婆，说他会亲自带路去找陆沉，用两家的船和窑砖，把外海的人都接回来。", "mill" => "渡口的船都沉了，还好作坊里的窑砖一块没少。石砚用这些砖给一只海瓮加固了一遍，这次能出海的人会少一些，不过这只海瓮会很经打。", _ => "作坊没保住，好在渡口的船都还在。沈渡说他那边还有不少会划船的人愿意来帮忙，只是没有多余的窑砖来加固海瓮了。" };
    /// 战役页上重看一关的结尾；第十二关的结尾随当时的选择而变。
    public static string AfterOf(Mission q) { if (q.After != null) return q.After; string r = "both"; foreach (var t in Saves.Recall().Split(',')) if (t.StartsWith(q.Id + "=")) r = t[(q.Id.Length + 1)..]; return After12(r); }
    static bool Has(Stage c, string k, string v) => c.Arg.Split(',').Contains(k + "=" + v);
    static V2 Mid(Stage c) => new(c.Map.W * .5f, c.Map.H * .5f);
    static V2 Toward(V2 a, V2 b, float d) => V2.Distance(a, b) < d ? b : a + V2.Normalize(b - a) * d;

    // ---- 七、合窑：两家的窑、两家的兵 ----
    static IEnumerator<Func<bool>> M7(Stage c) {
        var nat = c.Base("natural", c.Home); c.Me.Clay = 560; c.Me.Glaze = 120; c.Spawn(0, "js_worker:4,js_mason:1,js_jar:2,xt_spear:3", Toward(c.Home, nat, 7)); c.Room(6); c.When(() => !c.HasKiln(0), () => c.Lose("窑场没守住，两家的人只好各自回去。漂窑人没有追上来，他们忙着把还热着的窑灰一筐一筐往船上搬。"));
        c.Say(Ting, "阿汀", "掌窑，这几位柴工以后也归你管了。我们会盖汐庭的房子，他们会盖烬山的，两家的窑挨着盖就行。"); c.Goal = "选中柴工，建一座罐窑"; yield return () => c.Built(0, "js_barracks") >= 1;
        c.Say(Yan, "石砚", "罐窑能造盾罐，拉坯坊能造长颈卫。盾罐比较厚，让他们挡在前面，长颈卫和投珠手跟在后面打，这样两边都能发挥出来。"); c.Goal = "造 4 个长颈卫和 4 个盾罐"; yield return () => c.Units(0, "xt_spear") >= 4 && c.Units(0, "js_jar") >= 4;
        var r1 = c.Spawn(1, "xt_heron:2,js_ember:2,js_jar:2", Toward(nat, Mid(c), 26), nat); c.Look?.Invoke(Toward(nat, Mid(c), 26)); c.Say(Ting, "阿汀", "海滩上来了一队人，那旗子我从来没见过。奇怪，鹭骑和抛炭手怎么走在一起？那不是咱们两家的手艺吗？"); c.Goal = "打退上岸的船队"; int t1 = c.W.Tick; yield return () => { if (c.W.Tick % 100 == 0) c.Press(r1, 1, c.Home); return c.Alive(r1) == 0 || c.W.Tick - t1 > 20 * 150; };
        c.Say(Shen, "沈渡", "我叫沈渡，从外海来的。你们窑里的火烧得越旺，我们那边被淹的地方就越多。给我一份火种，我马上带人离开。"); yield return c.Wait(7); c.Say(Shan, "岳山", "谁知道他说的是真是假，火种可不能随便给人。先把他的营地拆了，再坐下来慢慢问。");
        c.Look?.Invoke(c.Enemy); string[] mix = { "xt_spear:3,xt_gourd:1", "js_ember:3,xt_heron:2", "xt_sling:3,js_tile:2,xt_gourd:1", "xt_heron:4,js_rhino:1", "js_jar:4,xt_sling:4,xt_ewer:1", "xt_gourd:2,js_rhino:2,js_ember:3" }; int k = 0; int next = c.W.Tick + 20 * 140;
        while (c.HasKiln(1)) { c.Goal = "拆掉漂窑人在对岸所有的窑"; if (c.W.Tick > next && k < 4) { next = c.W.Tick + 20 * 170; c.Spawn(1, mix[k % mix.Length], c.Enemy, nat); if (k == 1) c.Say(Yan, "石砚", "他们每隔一阵就有新船靠岸，拖得越久人越多。我们攒够了人就出发吧，别等太久。"); if (k == 1) { c.Spawn(0, "js_jar:3,js_ember:3,xt_sling:3", c.Home + new V2(5, 5)); c.Room(4); c.Say(Shan, "岳山", "我从南崖带了些人过来，你看着用。"); } k++; } yield return c.Wait(.5f); }
        c.Say(Shen, "沈渡", "好吧，这次算你们赢了。可是只要这火还在烧，海水就还会往上涨，到时候你们也得搬到高处去住。"); yield return c.Wait(5); c.Win();
    }

    // ---- 八、夜潮：灯亮着，才看得见来人 ----
    static IEnumerator<Func<bool>> M8(Stage c) {
        var L = c.Objects("lighthouse").OrderBy(p => p.Y).ToList(); V2 north = L[0], south = L[^1]; var nat = c.Base("natural", c.Home); c.Me.Clay = 520; c.Me.Glaze = 140; c.Spawn(0, "js_worker:2,js_mason:2", c.Home); c.Spawn(0, "xt_spear:4,js_jar:3,xt_sling:3", nat); c.Raise(0, "js_barracks", Toward(nat, Mid(c), -5)); c.Raise(0, "xt_barracks", Toward(c.Home, nat, 9)); c.Room(8);
        c.When(() => !c.HasKiln(0), () => c.Lose("天还没亮，窑场就丢了。漂窑人拿走了火种，什么也没说就上船走了。")); bool N() => c.Light(north) == 0; bool S() => c.Light(south) == 0;
        c.Mark("n", north, 4.5f, "北灯塔"); c.Mark("s", south, 4.5f, "南灯塔"); c.Look?.Invoke(north); c.Say(Yan, "石砚", "晚上看不了多远，先派几个人去把南北两座灯塔点起来。灯一亮，那附近有什么动静我们都能看见。"); c.Goal = "点亮南北两座灯塔\n派部队站到灯塔下面，等灯亮起来"; float t0 = c.T; yield return () => N() && S() || c.T - t0 > 150;
        c.Say(Yan, "石砚", "封泥匠可以在外面放火盆，既能照亮周围，又能让烬山的人更能打。最好在路口放一个。"); c.Unmark("n"); c.Unmark("s");
        const float Dawn = 540; t0 = c.T; string[] w = { "xt_spear:2,js_ember:1", "xt_heron:3", "js_jar:2,js_ember:2", "xt_heron:3,xt_sling:1", "js_jar:2,xt_sling:3,js_tile:1", "xt_gourd:1,js_ember:2,xt_spear:2", "js_rhino:1,js_jar:3,js_ember:2", "xt_heron:4,xt_gourd:1", "js_rhino:2,js_tile:2,xt_spear:3" }; float[] at = { 8, 60, 118, 178, 236, 296, 352, 408, 460 }; int k = 0; var live = new List<(int[] ids, V2 to, bool lamp)>(); bool even = false, outN = false, outS = false; string side(bool n) => n ? "北边" : "南边";
        while (c.T - t0 < Dawn) {
            c.Goal = $"守住窑场到天亮，还有 {c.Clock(Dawn - (c.T - t0))}\n北灯塔{(N() ? "亮着" : "没亮")}，南灯塔{(S() ? "亮着" : "没亮")}";
            if (k < w.Length && c.T - t0 > at[k]) { even = !even; bool nn = even ^ (k > 4); var lamp = nn ? north : south; var from = Toward(lamp, c.Enemy, 34); var ids = c.Spawn(1, w[k], from, lamp); live.Add((ids, lamp, true)); if (nn ? N() : S()) { c.Look?.Invoke(Toward(lamp, c.Enemy, 14)); c.Say(Ting, "阿汀", nn ? "北边的灯照到人了，他们正沿着北岸过来。" : "南边的灯照到人了，他们正沿着南岸过来。"); } else c.Say(Ting, "阿汀", k % 2 == 0 ? "外面有水声，可是灯没亮，我看不清他们从哪边来。" : "又有人上岸了，天太黑，我只听得见脚步声。"); k++; }
            if (N()) outN = false; else if (!outN) { outN = true; c.Mark("n", north, 4.5f, "北灯塔"); } if (S()) outS = false; else if (!outS) { outS = true; c.Mark("s", south, 4.5f, "南灯塔"); } if (!outN) c.Unmark("n"); if (!outS) c.Unmark("s");
            for (int i = 0; i < live.Count; i++) { var (ids, to, lamp) = live[i]; if (lamp && c.Light(to) == 1) { live[i] = (ids, to, false); c.Order(1, ids, nat); } else if (!lamp && c.W.Tick % 160 < 10) c.Press(ids, 1, c.CountNear(0, nat, 14) > 0 ? nat : c.Home); }
            if (Dawn - (c.T - t0) < 45 && c.Sky == "night") { c.Sky = "dawn"; c.Say(Po, "青婆", "天快亮了，大家再坚持一会儿。"); } yield return c.Wait(.5f);
        }
        c.Say(Ting, "阿汀", "天亮了，他们都往海里撤了。"); if (!N() || !S()) { c.Goal = "重新点亮两座灯塔"; yield return () => N() && S(); } c.Win();
    }

    // ---- 九、掠滩：以漂窑人的身份，趁退潮打捞 ----
    static IEnumerator<Func<bool>> M9(Stage c) {
        var raft = c.Base("shore", new V2(66, 24)); var isle = c.Base("third", new V2(26, 26)); var wrecks = c.Objects("wreck").OrderBy(p => V2.Distance(p, raft)).ToList(); c.Me.Clay = 0; c.Me.Glaze = 0; int hut = c.Raise(0, "xt_depot", raft + new V2(0, 3)); c.Raise(0, "xt_house", raft + new V2(-4, -3));
        c.Spawn(0, "xt_worker:8", raft); int boss = c.Spawn(0, "xt_heron:1", raft + new V2(3, 0), null, 1, 1)[0]; c.Name(boss, "沈渡", 4.2f, "沈渡没能回来。木筏在海上等了三天，最后只好空着船回去了。"); c.Spawn(0, "xt_heron:1,js_jar:3,js_ember:3,xt_sling:2", raft + new V2(2, 2)); c.Look?.Invoke(raft); c.Mark("raft", raft, 7, "木筏"); c.Mark("w0", wrecks[0], 5, "近处的沉船"); c.Mark("w1", wrecks[1], 5, "远处的沉船");
        c.When(() => c.W.Slot(hut) < 0, () => c.Lose("木筏被烧了，捞上来的碎瓷也都被潮水冲走了。")); c.When(() => c.Units(0, "xt_worker") == 0, () => c.Lose("打捞的人一个都没回来，没有办法再捞下去了。"));
        const int Need = 2200; int salted = -1, boats = 0; void Salt(int r) { if (salted == r) return; salted = r; if (r > 0) guard2(r); for (int i = 0; i < wrecks.Count; i++) for (int j = 0; j < 7; j++) { float a = j * 2.399f + i + r, q = 3.4f + j * .8f; var p = wrecks[i] + new V2(MathF.Cos(a), MathF.Sin(a)) * q; if (c.W.Map.In((int)p.X, (int)p.Y)) c.W.Spill(p, 22, j % 2 == 0); } }
        void guard2(int r) { int i = 1 + r % 2; if (c.CountNear(1, wrecks[i], 10) < 2) c.Spawn(1, r % 2 == 0 ? "xt_spear:3,xt_sling:3" : "xt_spear:2,xt_sling:3,xt_gourd:1", Toward(wrecks[i], c.Home, 12), wrecks[i]); }
        var guard = new List<int[]>(); for (int i = 0; i < wrecks.Count; i++) guard.Add(c.Spawn(1, i == 0 ? "xt_spear:2" : i == 1 ? "xt_spear:2,xt_sling:2" : "xt_spear:3,xt_sling:3", Toward(wrecks[i], c.Home, i == 0 ? 7 : 5)));
        c.Say(Shen, "沈渡", "退潮的时间很短，每趟都得掐着时间走。最近的那条沉船旁边有不少碎瓷，先让工人去捡，右键点碎瓷或者直接点沉船都行。"); c.Goal = "趁退潮捡碎瓷，送回木筏"; int raid = 0; float nextRaid = c.T + 130; int wave = 0, warned = -1;
        float Got() => c.Me.GatheredClay + c.Me.GatheredGlaze * 1.5f; int LastRound = 6;
        while (Got() < Need) {
            var ph = c.Phase(out float left); int r = c.Round; if (ph == TidePhase.Low) Salt(r); if (warned != r && ph == TidePhase.Low && left < 22) { warned = r; c.Say(Shen, "沈渡", boats == 0 ? "水快涨回来了，先让大家回木筏，下一趟再去。" : "要涨潮了，快让滩上的人回来。"); }
            c.Gauge = MathF.Min(1, Got() / Need); c.GaugeText = "已捞到的碎瓷"; int lefts = LastRound - r; c.Goal = $"趁退潮捡碎瓷，把木筏装满\n{(lefts > 1 ? $"还有 {lefts} 次退潮" : "这是最后一次退潮")}\n捞得越多，来帮忙的船越多"; if (r >= LastRound) { c.Lose("岸上的大队人马赶到了。沈渡只能带着半船碎瓷离开，这点东西根本不够开一窑。"); }
            if (Got() > (boats + 1) * 450 && boats < 3) { boats++; string[] help = { "xt_heron:2,js_ember:2,xt_worker:2", "xt_gourd:2,xt_worker:1", "xt_gourd:1,js_tile:2,xt_ewer:1" }; c.Spawn(0, help[boats - 1], raft + new V2(-2, 4)); c.Look?.Invoke(raft); c.Say(Shen, "沈渡", boats == 1 ? "外海的船看我们真捞着东西了，也过来帮忙。" : boats == 2 ? "又来了两只浮葫，它们不怕水，涨潮的时候也能留在外面。" : "执壶也跟来了。谁受了伤就先回木筏，修好了再出去。"); }
            if (c.T > nextRaid) { nextRaid = c.T + 96; string[] rs = { "xt_spear:3,xt_sling:2", "xt_heron:4", "xt_spear:4,xt_sling:4", "xt_heron:4,xt_gourd:2", "xt_spear:6,xt_sling:5,xt_ewer:1", "xt_heron:5,xt_gourd:3" }; var ids = c.Spawn(1, rs[raid++ % rs.Length], wrecks[^1], wrecks[wave++ % 2]); guard.Add(ids); if (raid == 1) c.Say(Lu, "陆沉", "岸上的巡逻队发现我们了！工人先回木筏旁边，能打的都顶上去。"); else if (raid % 2 == 1) c.Say(Lu, "陆沉", raid == 3 ? "又有一队冲着木筏来了，快叫下滩的人回来几个。" : "这次来的人更多，大家都到木筏这边来！"); c.Look?.Invoke(Toward(wrecks[^1], raft, 30)); }
            if (c.W.Tick % 200 < 10) for (int i = wrecks.Count; i < guard.Count; i++) c.Press(guard[i], 1, raft); yield return c.Wait(.5f);
        }
        c.Unmark("w0"); c.Unmark("w1"); c.Gauge = 1; c.GaugeText = "木筏装满了"; c.Say(Shen, "沈渡", "够了，这些足够烧一窑了。叫大家都回木筏吧，一个人都别落下。"); c.Goal = "带着沈渡和其他人回到木筏"; c.Look?.Invoke(raft); float t2 = c.T; yield return () => c.Near(boss, raft, 9) && (c.CountNear(0, raft, 12) >= c.Units(0) - 2 || c.T - t2 > 70); c.Win();
    }

    // ---- 十、断堤：水位一轮高过一轮 ----
    static IEnumerator<Func<bool>> M10(Stage c) {
        var nat = c.Base("natural", c.Home); c.Me.Clay = 300; c.Me.Glaze = 60; c.Spawn(0, "xt_spear:4,js_jar:3,xt_sling:4,xt_heron:3", nat); c.Room(6); c.When(() => !c.HasKiln(0), () => c.Lose("最高的那块高地也丢了，剩下的人只能挤在船上，看着水把窑一点点淹掉。"));
        // 五处等人去接的地方：两座外岛、两处低台、一处矮礁
        var spots = new List<(V2 p, string name, string who)> { (c.Base("shore", c.Home), "矮礁上的窑工", "xt_worker:3,js_worker:2"), (c.Base("third", c.Home), "低地上的窑工", "js_worker:5"), (c.Base("island", c.Home), "外岛上的窑工", "xt_worker:5"), (c.Base("shore", c.Enemy), "对岸的窑工", "xt_worker:2,js_worker:3") }; { var far = c.Base("island", c.Enemy); if (V2.Distance(far, spots[2].p) > 10) spots.Add((far, "远岛上的窑工", "xt_worker:3,js_worker:2")); }
        var state = new int[spots.Count]; int saved0 = 0; var folk = new List<int>(); int total = spots.Count * 5; bool[] known = new bool[spots.Count]; void Tell(int i) { known[i] = true; c.Mark("p" + i, spots[i].p, 5, spots[i].name); } Tell(0); Tell(1); bool news = false;
        c.Spawn(1, "js_ember:2,xt_spear:2", Toward(spots[2].p, c.Home, 12)); c.Spawn(1, "js_jar:3,js_ember:2", Toward(spots[3].p, Mid(c), 6)); if (spots.Count > 4) c.Spawn(1, "xt_spear:3,js_ember:2", Toward(spots[4].p, Mid(c), 6));
        c.Say(Po, "青婆", "水涨得一次比一次高，下一次就要淹到外岛了，再往后连山脊都保不住。只有主窑这块地方够高，水淹不到。"); c.Say(Ting, "阿汀", "我喊了他们半天，谁都不听，还是得有人过去当面劝。你带队过去吧，劝动了他们就会跟着走。"); int slot = 0; bool ridge = false, drift = false, lastCall = false, shen = false; int[] boat = null; V2 wreck = c.Object("wreck", Mid(c));
        bool Safe(int id) { int s = c.W.Slot(id); return s >= 0 && V2.Distance(c.W.A.Pos[s], c.Home) < 24 && c.W.GroundAt(c.W.A.Pos[s]) > 5.4f; } int want = total - 7;
        while (true) {
            var ph = c.Phase(out float left); int r = c.Round; for (int i = 0; i < spots.Count; i++) { if (state[i] != 0 || !known[i]) continue; bool sunk = c.W.Tide.Level > c.High(spots[i].p) + .5f; if (sunk) { state[i] = 2; c.Unmark("p" + i); c.Say(Ting, "阿汀", $"{spots[i].name}等不及，自己划船走了，也不知道漂到哪里去了。"); continue; } if (c.AnyNear(0, spots[i].p, 6)) { state[i] = 1; c.Unmark("p" + i); var ids = c.Spawn(0, spots[i].who, spots[i].p); folk.AddRange(ids); string[] say = { "走吧走吧，窑没了以后再砌就是了。", "我们跟你走，路上可得照应着点。", "坯子都不要了，我就带上孩子。", "我本来还想再守一晚上的，算了，听你们的。", "真没想到还会有人来接我们。" }; c.Say(i % 2 == 0 ? Ting : "js_worker", "窑工", say[i % 5]); } }
            if (!news && (ph == TidePhase.Falling || r > 0)) { news = true; for (int i = 2; i < spots.Count; i++) Tell(i); c.Look?.Invoke(spots[2].p); c.Say(Ting, "阿汀", "外岛那边也还亮着灯，还有好几家没走呢。下次涨潮就要淹到那里了，几个地方离得远，咱们得分头去接。"); }
            if (!ridge && r >= 2) { ridge = true; c.Say(Yan, "石砚", "外岛已经全淹了，再涨一次就轮到山脊。让所有人都往主窑的高地上走，路上别停。"); }
            if (!drift && r == 2 && ph == TidePhase.Low && left < 70) { drift = true; boat = c.Spawn(0, "xt_spear:2,js_ember:2,xt_sling:2", wreck, null, .5f); folk.AddRange(boat); total += 6; c.Mark("boat", wreck, 5, "翻了的船"); c.Look?.Invoke(wreck); c.Say(Ting, "阿汀", "那边有条漂窑人的船翻了，人都趴在沉船上，再涨潮就来不及了。他们前几天还跟我们打过仗，救不救，掌窑你来定。"); }
            if (boat != null && c.AnyNear(0, wreck, 3) == false) { c.Unmark("boat"); } if (boat != null && !shen && boat.Any(Safe)) { shen = true; c.Say(Shen, "沈渡", "听说你们救了我的人，这个人情我记住了。等水退了，我一定亲自过来道谢。"); c.Choice["boat"] = "yes"; }
            if (!lastCall && r == 2 && ph == TidePhase.Falling) { lastCall = true; c.Mark("home", c.Home, 16, "最高的高地"); c.Look?.Invoke(c.Home); c.Say(Po, "青婆", "最后一次大潮要来了，这回连山脊都会被淹。趁现在还在退潮，快把落在后面的人都接上来。"); }
            int safe = folk.Count(Safe), lost = folk.Count(id => c.W.Slot(id) < 0) + state.Count(q => q == 2) * 5; saved0 = safe; c.Gauge = MathF.Min(1, safe / (float)want); c.GaugeText = $"已到高地 {safe} / {want}"; c.Goal = $"把至少 {want} 个窑工接到主窑所在的高地\n{(r >= 3 ? "这是最后一次大潮，山脊会被淹" : r == 2 ? "这次涨潮会淹到山脊脚下" : r == 1 ? "这次涨潮会淹没外岛" : "这次涨潮只会淹没滩涂")}";
            if (total - lost < want) { c.Lose("没能接回来的人太多了。石砚在高地边上坐了一整夜，一句话都没说。"); }
            string[] raid = { "xt_heron:3", "xt_gourd:1,js_ember:3", "xt_heron:3,xt_gourd:1", "xt_gourd:2,xt_heron:2", "js_rhino:2,js_jar:3,js_ember:3" }; if (slot < raid.Length && c.T > 60 + slot * 112) { c.Spawn(1, raid[slot], Toward(c.Enemy, Mid(c), 20), slot % 2 == 0 && slot < 4 ? spots[3].p : slot == 4 ? c.Home : nat); if (slot == 4) c.Say(Shan, "岳山", "有一队人不听沈渡的，想来抢这块高地。守住坡口，别让他们冲到人群里去！"); slot++; }
            if (r >= 3 && (ph == TidePhase.High || ph == TidePhase.Rising && left < 4)) { if (safe >= want) { c.Say(Yan, "石砚", "水停了，刚好停在高地边上。大家都没事了。"); yield return c.Wait(6); c.Win(); } else c.Lose("没能接回来的人太多了。石砚在高地边上坐了一整夜，一句话都没说。"); }
            yield return c.Wait(.5f);
        }
    }

    // ---- 十一、旧约：四个人，三截碑 ----
    static IEnumerator<Func<bool>> M11(Stage c) {
        var st = c.Base("natural", c.Home); var L = c.Object("lighthouse", Mid(c)); var ws = c.Objects("wreck").OrderBy(p => V2.Distance(p, c.Home)).ToList(); var pier = c.Base("shore", c.Enemy); var plat = c.Base("third", c.Home);
        int po = c.Spawn(0, "xt_ewer:1", st, null, 1, 2)[0], yan = c.Spawn(0, "js_mason:1", st, null, 1, 2)[0], shan = c.Spawn(0, "js_jar:1", st, null, 1, 3)[0], ting = c.Spawn(0, "xt_worker:1", st, null, 1, 1)[0]; const string Lost = "少了一个人，剩下三个谁也不肯先走。雾散以后，漂窑人把他们送回了岸边，那块石碑最后还是没有拼起来。"; c.Name(po, "青婆", 3.2f, Lost); c.Name(yan, "石砚", 3.4f, Lost); c.Name(shan, "岳山", 4.2f, Lost); c.Name(ting, "阿汀", 3.4f, Lost); int[] all = { po, yan, shan, ting }; c.Look?.Invoke(st);
        var site = new List<(V2 p, string n)> { (ws[0], "近处的沉船"), (plat, "北边的旧台子"), (L, "灯塔下面") }; var got = new bool[3]; for (int i = 0; i < 3; i++) c.Mark("s" + i, site[i].p, i == 1 ? 6 : 5.5f, site[i].n);
        c.Spawn(1, "xt_spear:2", Toward(plat, st, 6)); c.Spawn(1, "js_ember:1,js_jar:1", plat + new V2(3, -3)); c.Spawn(1, "xt_spear:1,js_jar:1", L + new V2(-3, -2)); c.Spawn(1, "xt_sling:2", L + new V2(3, -2)); c.Spawn(1, "js_ember:2", ws[0] + new V2(3, 3));
        // 三队巡哨沿着各自的路来回走
        var beats = new (int[] ids, V2 a, V2 b)[] { (c.Spawn(1, "xt_spear:2,js_ember:1", ws[^1]), ws[0], c.Base("shore", c.Home)), (c.Spawn(1, "js_jar:2,xt_sling:1", Toward(L, c.Enemy, 24)), L, Toward(L, c.Enemy, 30)), (c.Spawn(1, "js_jar:1,js_ember:2", Toward(st, plat, 4) + new V2(16, 0)), Toward(st, Mid(c), 26), new V2(c.Map.W * .5f, 24)) }; var go = new int[beats.Length]; bool[] saw = new bool[beats.Length];
        c.Say(Po, "青婆", "石碑碎成了三块，一块在近处的沉船里，一块在北边的旧台子上，还有一块压在灯塔下面。雾这么大，他们看不远，我们也看不远，都小心点。"); c.Say(Ting, "阿汀", "挖石碑就交给我吧。你们先把附近的人赶走，我蹲下来挖一会儿就好，挖的时候可别让人来打我。"); c.Say(Shan, "岳山", "哨兵走的都是固定的路线。要么等他们走过去再动，要么找个窄一点的地方埋伏他们。"); float dig = 0; int[] foeEnd = null;
        while (got.Any(q => !q)) {
            for (int i = 0; i < beats.Length; i++) { var (ids, a, b) = beats[i]; if (c.Alive(ids) == 0) continue; int f = ids.First(id => c.W.Slot(id) >= 0); var goal = go[i] % 2 == 0 ? a : b; if (c.Near(f, goal, 6)) { go[i]++; goal = go[i] % 2 == 0 ? a : b; c.Order(1, ids, goal); } else if (c.W.Tick % 120 < 10) c.Press(ids, 1, goal); if (!saw[i] && all.Any(h => c.Near(h, c.At(f), 13))) { saw[i] = true; c.Say(Shan, "岳山", i == 0 ? "前面有人来了，先看清楚有几个人再说。" : "又来一队哨兵，是躲开还是动手，你拿主意。"); } }
            int cur = -1; for (int i = 0; i < 3; i++) if (!got[i] && c.Near(ting, site[i].p, i == 1 ? 6 : 5.5f)) cur = i; bool enemy = cur >= 0 && c.CountNear(1, site[cur].p, 9) > 0; int ts = c.W.Slot(ting); bool still = ts >= 0 && c.W.U[ts].Still > 5; if (cur >= 0 && !enemy && still) dig += .5f; else dig = MathF.Max(0, dig - (cur < 0 ? 1 : .25f)); c.Gauge = dig > 0 ? dig / 9 : -1; c.GaugeText = enemy ? "附近有敌人，没法挖" : "阿汀正在挖";
            c.Goal = $"让阿汀挖出三块碎碑，已经找到 {got.Count(q => q)} 块\n四个人都要活着{(cur >= 0 && enemy ? "\n先赶走附近的敌人，阿汀才能挖" : "")}";
            if (dig >= 9) { dig = 0; got[cur] = true; c.Unmark("s" + cur); foreach (int h in all) { int s = c.W.Slot(h); if (s >= 0) c.W.E[s].Hp = MathF.Min(c.W.E[s].HpMax, c.W.E[s].Hp + c.W.E[s].HpMax * .5f); } int n = got.Count(q => q); c.Say(Po, "青婆", n == 1 ? "这是我师父的字。上面写着，窑建好以后，火归大家用，不归哪一家。先歇口气吧，我给你们补补伤。" : n == 2 ? "这一块写的是火要分成三处，潮水才会平。奇怪了，当年明明只有我们两家，怎么会是三处呢？" : "总算拼上了。你们看，碑的最后刻着三家的窑号，第三家的被人凿掉了一半。"); }
            yield return c.Wait(.5f);
        }
        c.Gauge = -1; c.Mark("pier", pier, 7, "旧码头"); c.Look?.Invoke(pier); c.Say(Yan, "石砚", "船停在东边的旧码头，我们带着碑过去就能走了。雾快散了，得快一点。"); c.Goal = "四个人一起走到东边的旧码头"; c.Sky = "dawn"; foeEnd = c.Spawn(1, "js_jar:2,js_ember:2,xt_spear:2", pier + new V2(4, -2)); int[] tail = c.Spawn(1, "xt_heron:2", st, c.At(po));
        while (!all.All(h => c.Near(h, pier, 9)) || c.Alive(foeEnd) > 3 && c.CountNear(1, pier, 12) > 3) { if (c.W.Tick % 100 < 10) c.Press(tail, 1, c.At(po)); yield return c.Wait(.5f); }
        c.Idle(1); c.Say(Shen, "沈渡", "都停手！那块石碑，能让我看一眼吗？"); yield return c.Wait(5); c.Say(Shen, "沈渡", "第三个窑号是我祖父的。他以前总说，我们家本来也有一份火，我一直以为他是老糊涂了，编出来哄我的。"); yield return c.Wait(8); c.Win();
    }

    // ---- 十二、两难：两处同时起火 ----
    static IEnumerator<Func<bool>> M12(Stage c) {
        var nat = c.Base("natural", c.Home); var A = c.Base("third", c.Home); var B = c.Base("shore", c.Home); c.Me.Clay = 650; c.Me.Glaze = 220; c.Spawn(0, "js_worker:4,js_mason:2,xt_ewer:1", c.Home); c.Spawn(0, "xt_spear:5,js_jar:4,xt_sling:4,js_ember:3", nat); c.Raise(0, "js_barracks", Toward(nat, c.Home, 7)); c.Raise(0, "xt_barracks", Toward(c.Home, nat, 9)); c.Raise(0, "xt_age2a", c.Home + new V2(-8, -6)); c.Raise(0, "js_age2a", c.Home + new V2(8, -7)); c.Room(10);
        int mill = c.Raise(0, "js_works", A), dock = c.Raise(0, "xt_works", B); c.Spawn(0, "js_jar:2,js_ember:1", A + new V2(0, 5)); c.Spawn(0, "xt_spear:2,xt_sling:1", B + new V2(0, 5)); foreach (int id in new[] { mill, dock }) { int s = c.W.Slot(id); if (s >= 0) { c.W.E[s].HpMax *= 1.35f; c.W.E[s].Hp = c.W.E[s].HpMax; } }
        c.When(() => !c.HasKiln(0), () => c.Lose("主窑没守住，作坊和渡口也都烧了起来。陆沉的船队趁着天黑走了。")); bool Mill() => c.W.Slot(mill) >= 0; bool Dock() => c.W.Slot(dock) >= 0; float H(int id) { int s = c.W.Slot(id); return s < 0 ? 0 : c.W.E[s].Hp / c.W.E[s].HpMax; } c.When(() => !Mill() && !Dock(), () => c.Lose("作坊和渡口都没守住。窑砖全碎了，船也都烧光了。"));
        c.Mark("a", c.At(mill), 7, "作坊"); c.Mark("b", c.At(dock), 7, "渡口"); c.Look?.Invoke(A); c.Say(Yan, "石砚", "南边的作坊里放着给外岛准备的窑砖，北边的渡口停着接人的船。少了哪一样，后面的事都不好办。"); c.Say(Shan, "岳山", "陆沉手下的人比我们想的要多。趁他还没到，赶紧多造点兵，两边都放一些，中间再留一队，哪边吃紧就去哪边。"); float prep = 150, t0 = c.T; while (c.T - t0 < prep) { c.Goal = $"陆沉就要来了，还有 {c.Clock(prep - (c.T - t0))} 可以准备\n作坊在南边，渡口在北边"; yield return c.Wait(.5f); }
        string[] wa = { "js_jar:4,js_ember:3", "js_rhino:2,js_ember:4,js_tile:2", "js_jar:5,xt_spear:4,js_ember:4,js_mason:1", "js_rhino:3,js_tile:4,js_jar:4,xt_sling:2", "js_dragon:1,js_jar:7,js_ember:6,js_tile:3,js_mason:1", "js_walker:1,js_dragon:1,js_rhino:3,js_jar:6,js_ember:5,js_tile:3" }, wb = { "xt_heron:3,xt_spear:3", "xt_gourd:2,xt_heron:3,xt_sling:2", "xt_gourd:2,xt_sling:5,xt_spear:4,xt_ewer:1", "xt_heron:6,xt_gourd:3", "xt_urn:1,xt_gourd:3,xt_heron:4,xt_sling:3", "xt_urn:2,xt_gourd:4,xt_heron:5,xt_ewer:1" }; int k = 0; float next = c.T; var ga = new List<int[]>(); var gb = new List<int[]>(); var fa = Toward(A, c.Enemy, 40); var fb = Toward(B, c.Enemy, 40); bool la = false, lb = false;
        c.Say(Lu, "陆沉", "岸上这些人就知道让我们等，等到最后岛都没了。今天我把这两个地方都烧了，看他们还怎么糊弄。");
        while (true) {
            if (k < wa.Length && c.T >= next) { next = c.T + 82; if (Mill()) ga.Add(c.Spawn(1, wa[k], fa, A)); else ga.Add(c.Spawn(1, wa[k], fa, nat)); if (Dock()) gb.Add(c.Spawn(1, wb[k], fb, B)); else gb.Add(c.Spawn(1, wb[k], fb, nat)); if (k == 0) { c.Look?.Invoke(A); c.Say(Ting, "阿汀", "两边都来人了！作坊和渡口都打起来了！"); } if (k == 2) c.Say(Ting, "阿汀", "他们又来人了！要是实在顾不过来，就先保住一边，另一边的人还来得及撤。"); if (k == 5) c.Say(Shan, "岳山", "这是最后一批了，打退他们就赢了。"); k++; }
            if (!la && !Mill()) { la = true; c.Unmark("a"); c.Say(Yan, "石砚", "作坊塌了。砖以后还能再烧，先让人撤出来，去帮渡口那边。"); foreach (var g in ga) c.Order(1, g, nat); } if (!lb && !Dock()) { lb = true; c.Unmark("b"); c.Say(Po, "青婆", "渡口没守住，船都沉了。先别管那边了，去把作坊保下来。"); foreach (var g in gb) c.Order(1, g, nat); }
            if (c.W.Tick % 140 < 10) { foreach (var g in ga) c.Press(g, 1, Mill() ? A : c.Home); foreach (var g in gb) c.Press(g, 1, Dock() ? B : c.Home); }
            int left = ga.Concat(gb).Sum(g => c.Alive(g)); c.Goal = $"守住作坊和渡口，至少保住一处\n作坊{(Mill() ? $"还剩 {H(mill) * 100:0}%" : "已经没了")}，渡口{(Dock() ? $"还剩 {H(dock) * 100:0}%" : "已经没了")}" + (k < wa.Length ? $"\n陆沉还有 {wa.Length - k} 批人没到" : "\n赶走剩下的敌人"); if (k >= wa.Length && left <= 3 || c.T - t0 > prep + 82 * wa.Length + 170) break; yield return c.Wait(.5f);
        }
        string how = Mill() && Dock() ? "both" : Mill() ? "mill" : "dock"; c.Choice["m12"] = how; c.AfterText = After12(how);
        c.Say(Lu, "陆沉", "算了，撤吧，先回外海。"); yield return c.Wait(4); c.Win();
    }

    // ---- 十三、海上：水几乎不退 ----
    static IEnumerator<Func<bool>> M13(Stage c) {
        bool ships = !Has(c, "m12", "mill"), bricks = !Has(c, "m12", "dock"); if (!c.Arg.Contains("m12=")) { ships = true; bricks = false; } var nat = c.Base("natural", c.Home); c.Me.Clay = 900; c.Me.Glaze = 600; c.Raise(0, "xt_barracks", Toward(c.Home, nat, 10)); c.Raise(0, "xt_age2a", c.Home + new V2(-7, 6)); c.Raise(0, "xt_works", Toward(c.Home, nat, -8)); c.Raise(0, "xt_works", nat + new V2(-3, -4)); c.Raise(0, "xt_house", c.Home + new V2(8, 6)); c.Raise(0, "xt_house", c.Home + new V2(8, 2)); c.Spawn(0, "xt_worker:4", c.Home);
        var land = Toward(nat, Mid(c), 6); int shen = c.Spawn(0, "xt_heron:1", land, null, 1, 2)[0]; c.Name(shen, "沈渡", 3); c.Spawn(0, "xt_heron:4,xt_gourd:2,xt_ewer:1", land); if (ships) c.Spawn(0, "xt_gourd:3", land + new V2(2, 2)); if (bricks) c.Spawn(0, "xt_urn:1", land + new V2(-2, 2), null, 1, 2); c.Room(10); c.When(() => !c.HasKiln(0), () => c.Lose("后方的窑没守住，海上的船也没地方可回了。陆沉没有追过来，他还守在自己的岛上。"));
        var isl = c.Map.Bases.Where(b => b.Kind is "island").Select(b => b.Pos).OrderBy(p => V2.Distance(p, c.Home)).ToList(); var camps = new List<(V2 p, string n, string g)> { (isl[0], "南边的岛", "js_ember:4,js_jar:3,xt_sling:3,xt_heron:2"), (c.Base("shore", c.Enemy), "中间的岛", "js_tile:4,js_ember:3,xt_gourd:2,xt_ewer:1"), (isl[^1], "北边的岛", "xt_gourd:3,js_tile:3,js_ember:4,xt_urn:1") }; if (camps[0].p.Y < camps[2].p.Y) { camps[0] = (camps[0].p, "北边的岛", camps[0].g); camps[2] = (camps[2].p, "南边的岛", camps[2].g); }
        var bld = new List<int[]>(); var men = new List<int[]>(); foreach (var (p, _, g) in camps) { bld.Add(new[] { c.Raise(1, "js_tower", p + new V2(-3, 0)), c.Raise(1, "xt_house", p + new V2(2, 2)), c.Raise(1, "js_house", p + new V2(2, -3)) }.Where(i => i > 0).ToArray()); men.Add(c.Spawn(1, g, p)); } for (int i = 0; i < 3; i++) bld[i] = bld[i].Append(c.Raise(1, "xt_tower", camps[i].p + new V2(3, 1))).Where(b => b > 0).ToArray();
        for (int i = 0; i < 3; i++) c.Mark("c" + i, camps[i].p, 7, camps[i].n); c.Say(Shen, "沈渡", "这一带的海水几乎不退，长颈卫走不过去。釉作坊能造浮葫和海瓮，拉坯坊能造鹭骑，海上只能靠他们了。"); c.Say(Po, "青婆", "拆掉营地就够了，别伤太多人。营地一没，他们自然就不打了。"); if (bricks) c.Say(Yan, "石砚", "这只海瓮用上次保下来的窑砖加固过，很经打，让它走在最前面吧。"); if (ships && c.Arg.Contains("m12=")) c.Say(Shen, "沈渡", "渡口保下来的船都在这儿了，愿意跟来帮忙的人比我想的还多。");
        var done = new bool[3]; string[] join = { "xt_gourd:1,js_ember:2", "xt_gourd:2", "xt_heron:3" }; int raid = 0; float nextRaid = c.T + 170; var rs = new List<int[]>(); string[] rw = { "xt_heron:3", "xt_gourd:2", "xt_heron:3,xt_gourd:2", "xt_gourd:3,xt_heron:2", "xt_heron:5,xt_gourd:2" };
        while (done.Any(q => !q)) {
            for (int i = 0; i < 3; i++) if (!done[i] && c.Alive(bld[i]) == 0) { done[i] = true; c.Unmark("c" + i); var keep = men[i].Where(id => c.W.Slot(id) >= 0).ToArray(); c.Give(keep, 0); var land2 = c.Spawn(0, join[i], camps[i].p); int n = done.Count(q => q); c.Say(i == 1 ? "js_tile" : Ting, i == 1 ? "岛上的瓦弩手" : "岛上的人", n == 1 ? "别打了别打了，我们不打了。船你们都拿去，让我家里人能回岸上住就行。" : n == 2 ? "沈大哥也来了？那我们跟你们走，陆沉不会怪我们的。" : $"我们听你们的。陆沉就在{(c.Enemy.X > c.Home.X ? "东" : "西")}边那座大岛上，不过他那个人，你们不去，他是不会停手的。"); }
            c.Goal = $"拆掉三座岛上的营地，已经拆了 {done.Count(q => q)} 座\n拆完以后，岛上的人会加入我们"; if (c.T > nextRaid && raid < 9) { nextRaid = c.T + 165; int from = Array.FindIndex(done, q => !q); var ids = c.Spawn(1, rw[Math.Min(raid, 4)], from >= 0 ? camps[from].p : c.Enemy, nat); rs.Add(ids); if (raid == 0) c.Say(Ting, "阿汀", "他们绕到咱们后面来了，家里也得留几个人守着。"); raid++; } if (c.W.Tick % 160 < 10) foreach (var g in rs) c.Press(g, 1, c.Home); yield return c.Wait(.5f);
        }
        var last = c.Base("natural", c.Enemy); c.Raise(1, "js_tower", last + new V2(-4, 2)); c.Raise(1, "js_tower", last + new V2(-4, -5)); int lu = c.Spawn(1, "xt_urn:1", last, null, 1, 1)[0]; c.Name(lu, "陆沉", 1.7f); var gd = c.Spawn(1, "xt_gourd:2,js_ember:4,js_tile:3,xt_heron:2", last); c.Mark("lu", last, 9, "陆沉的船"); c.Look?.Invoke(last); c.Say(Lu, "陆沉", "沈渡，连你也跟他们站在一起了？行啊，那我倒要看看，他们到底有多大本事。"); c.Goal = "打败陆沉的海瓮，让他停手"; yield return () => { int s = c.W.Slot(lu); return s < 0 || c.W.E[s].Hp < c.W.E[s].HpMax * .16f; };
        c.Idle(1); c.Give(gd.Append(lu).ToArray(), 0); c.Unmark("lu"); c.Say(Shen, "沈渡", "行了，陆沉，别打了。窑砖和船都准备好了，第一窑就在你们岛上开。"); yield return c.Wait(6); c.Say(Lu, "陆沉", "你怎么不早点来呢。"); yield return c.Wait(5); c.Win();
    }

    // ---- 十四、送火：三家同行 ----
    static IEnumerator<Func<bool>> M14(Stage c) {
        bool ships = !Has(c, "m12", "mill"), bricks = Has(c, "m12", "mill") || Has(c, "m12", "both"); var a = c.Base("natural", c.Home); var i1 = c.Base("third", new V2(26, 26)); var i2 = c.Base("shore", new V2(66, 24)); var ridge = c.Object("lighthouse", new V2(110, 50)); var east = c.Base("natural", c.Enemy); var goal = c.Base("third", new V2(135, 103)); c.Me.Clay = 520; c.Me.Glaze = 120; c.Me.SupplyBonus = 60;
        int fire = c.Spawn(0, "js_walker:1", a, null, 1, 1)[0]; c.Name(fire, "火种", bricks ? 2.2f : 1.8f, "行窑倒在了半路上，火种掉进水里灭掉了。大家只好先回去，再取一份火种重新出发。"); int po = c.Spawn(0, "xt_ewer:1", a, null, 1, 2)[0]; c.Name(po, "青婆", 2.4f); int yan = c.Spawn(0, "js_mason:1", a, null, 1, 2)[0]; c.Name(yan, "石砚", 2.4f); int shan = c.Spawn(0, "js_jar:1", a, null, 1, 3)[0]; c.Name(shan, "岳山", 3); c.Spawn(0, "js_jar:4,xt_spear:5,xt_sling:5,js_ember:3", a); c.W.Resupply(); c.Look?.Invoke(a);
        c.Say(Yan, "石砚", "行窑沾了水就走不动，里面的火也会越来越弱。所以只能趁退潮走，涨潮前一定要赶到下一块高地。对了，它停下来的时候还能造几个兵。"); c.Say(Po, "青婆", "这暴风雨把潮水弄得又急又乱，下滩前一定要看看潮汐条。宁可多等一轮，也别抢那几步路。");
        int warn = -1; void Watch() { var ph = c.Phase(out float left); int s = c.W.Slot(fire); if (s >= 0 && ph == TidePhase.Low && left < 14 && warn != c.Round && c.W.GroundAt(c.W.A.Pos[s]) < 2) { warn = c.Round; c.Say(Ting, "阿汀", "快涨潮了，行窑还在滩上呢，快把它带到高处去！"); } }
        var chase = new List<int[]>(); Func<bool> There(V2 p, float r, int[] foe, int leave) => () => { Watch(); if (c.W.Tick % 100 == 0) foreach (var g in chase) c.Press(g, 1, c.At(fire)); return c.Near(fire, p, r) && (foe == null || foe.Count(id => c.Near(id, p, 16)) <= leave); };
        // 停在高地上，等这一轮大潮过去；其间有人从水上来
        Func<bool> Ride(V2 p, params string[] ws) { int k = 0, t = c.W.Tick; bool high = false; chase.Clear(); return () => { var ph = c.Phase(out _); if (ph == TidePhase.High) high = true; if (k < ws.Length && c.W.Tick - t > 20 * (6 + k * 26)) { var side = Toward(p, Mid(c), 26); chase.Add(c.Spawn(1, ws[k++], side, p)); } if (c.W.Tick % 100 == 0) foreach (var g in chase) c.Press(g, 1, p); return high && ph == TidePhase.Falling && k >= ws.Length; }; }
        var g1 = c.Spawn(1, "xt_spear:4,js_ember:2,js_jar:2", Toward(i1, a, 5)); c.Mark("go", i1, 7, "第一座岛"); c.Goal = "趁退潮把行窑护送到第一座岛\n行窑不能泡水，也不能被打坏"; yield return There(i1, 9, g1, 1);
        c.Unmark("go"); c.Look?.Invoke(i1); c.Say("xt_urn", "汐庭长老", "这火是汐庭先点起来的，没有我们同意，谁也别想把它带出海。"); c.Goal = "守在第一座岛上，等潮水退去\n行窑停着的时候可以继续造兵"; yield return Ride(i1, "xt_heron:4", "xt_gourd:2,xt_heron:2");
        c.Say(Shen, "沈渡", "我们从外海赶过来了，船上能打的都来了。后面的路我熟，我来带路吧。"); int sd = c.Spawn(0, "xt_heron:1", i1 + new V2(4, 0), null, 1, 2)[0]; c.Name(sd, "沈渡", 2.6f); c.Spawn(0, "xt_heron:2,xt_gourd:2,js_ember:2" + (ships ? ",xt_gourd:2" : ""), i1 + new V2(3, 3)); c.W.Resupply(); c.Mark("go", i2, 7, "第二座岛"); c.Look?.Invoke(i2); c.Goal = "趁退潮把行窑护送到第二座岛\n岛上有烬山的守军"; var g2 = c.Spawn(1, "js_jar:4,js_ember:3,js_tile:3", i2); int[] amb = null; var go2 = There(i2, 9, g2, 1);
        yield return () => { if (amb == null && c.Near(fire, Toward(i1, i2, 20), 9)) { amb = c.Spawn(1, "js_rhino:2,js_jar:2", Toward(i1, Mid(c), 30), Toward(i1, i2, 22)); chase.Add(amb); c.Say(Shan, "岳山", "是我们烬山的陶犀，冲着行窑来的！盾罐都跟我到前面去！"); } return go2(); };
        c.Unmark("go"); c.Say(Shan, "岳山", "这些人我都认识，从小就听老人讲火不能外传。等火送到了，我自己去跟他们解释。"); c.Goal = "守在第二座岛上，等潮水退去\n趁这个时候给受伤的人修补"; c.Spawn(0, "js_rhino:1,js_tile:2,js_jar:2", i2 + new V2(-3, 2)); c.W.Resupply(); yield return Ride(i2, "xt_gourd:2,xt_heron:3", "xt_heron:3,xt_gourd:1,xt_sling:3");
        // 过滩上山脊
        c.Mark("go", ridge, 9, "山脊上的灯塔"); c.Look?.Invoke(ridge); c.Say(Shen, "沈渡", "再过一片滩就到外海的山脊了，上去以后就不用怕水了。不过两家的长老多半也在那里等着。"); c.Goal = "护送行窑登上山脊"; var g3 = c.Spawn(1, "js_jar:3,xt_spear:4,js_ember:3,xt_sling:2", ridge); var g3b = c.Spawn(1, "js_tile:3,js_jar:2", Toward(ridge, i2, 14)); yield return There(ridge, 10, g3, 2);
        c.Say(Lu, "陆沉", "后面的追兵交给我，你们只管往前走。"); c.Spawn(0, "xt_urn:1,xt_gourd:2,js_ember:2", ridge + new V2(-3, 3)); c.W.Resupply(); c.Mark("go", east, 9, "山脊尽头"); c.Look?.Invoke(east); c.Goal = "沿着山脊走到尽头，赶走那里的敌人"; var g4 = c.Spawn(1, "js_rhino:2,js_jar:3,xt_sling:4,js_dragon:1,xt_ewer:1", east); chase.Add(c.Spawn(1, "xt_heron:4,js_ember:3", i2, ridge)); yield return There(east, 10, g4, 2);
        // 最后一段滩，外海的窑基
        c.Mark("go", goal, 8, "外海的窑基"); c.Look?.Invoke(goal); c.Say("js_mason", "烬山长老", "三家分火那都是老一辈的说法了，出了事谁来负责？今天我们不会让你们过去的。"); c.Say(Po, "青婆", "前面就是最后一片滩了，等水退干净了咱们再走。"); c.Goal = "趁退潮走过最后一片滩，把火种送到外海的窑基\n赶走守在那里的敌人"; var g5 = c.Spawn(1, "js_walker:1,js_rhino:1,js_jar:4,xt_gourd:2,xt_ewer:1,xt_sling:4", Toward(goal, east, 5)); int[] back = null; int tb = c.W.Tick; var go5 = There(goal, 9, g5, 2); yield return () => { if (back == null && c.W.Tick - tb > 20 * 40) { back = c.Spawn(1, "xt_heron:4,js_ember:3", ridge, east); chase.Add(back); } return go5(); };
        c.Idle(1); c.Sky = "dawn"; c.Unmark("go"); c.Raise(0, "js_main", goal); c.Look?.Invoke(goal); c.Goal = "外海的窑点着了"; c.Say(Po, "青婆", "点火吧。从今天起，这火是咱们三家的了。"); yield return c.Wait(8); c.Say(Shen, "沈渡", "你们看，开始退潮了。我好久没见过潮水退得这么慢了。"); yield return c.Wait(8); c.Win();
    }
}
