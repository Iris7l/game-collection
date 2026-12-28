// 下令：右键智能命令、瞄准模式、技能、建造、生产、指令格。所有命令都从 Issue 这一个口出去，编号连续，当帧送达。
using System;
using System.Collections.Generic;
using System.Linq;
using Godot;
namespace Rts.View.Control;

public enum TargetMode : byte { None, AttackMove, Patrol, Repair, Rally, Ability, Build }
public enum CursorKind : byte { Normal, Select, Attack, Gather, Enter, Repair, Blocked, Aim, Cast, Place, Pan }
public enum CardKind : byte { Empty, AttackMove, Stop, Hold, Patrol, Retreat, Scatter, Repair, ReturnCargo, Ability, Build, Produce, Rally, CancelProduce, OpenMenu, Back }
public sealed class CardEntry { public CardKind Kind; public string Id, Name, Tip, Key, Why; public bool Enabled = true, Active; public float ReadyIn; public int Type = -1, Page; public AbilityInfo Ability; }

public sealed class Commander {
    readonly IControlWorld w; readonly IOrderSink sink; readonly Selection sel; readonly ControlSettings s; readonly Keymap keys;
    public TargetMode Mode { get; private set; } public AbilityInfo Aim { get; private set; } public BuildInfo Bld { get; private set; } public int Menu { get; private set; } = -1; public bool Quick { get; private set; }
    public readonly Placement Place = new(); public readonly Formation Form = new();
    public int Seq { get; private set; }
    public readonly List<Order> Unsent = new();                       // 模拟层还没取走的命令，路线与预览据此先行
    public event Action<Order> Issued; public event Action<OrderKind, Vector2, int, bool, Vector2?> Marked; public event Action<string> Notice; public event Action ModeChanged;
    Order last; double lastAt = -9, now; readonly Dictionary<(int, string), double> reserved = new(); (AbilityInfo ab, Vector2 p, int target, bool q, double until)? buffered;
    readonly List<int> tmp = new(); readonly Dictionary<OrderKind, List<int>> split = new();

    public Commander(IControlWorld w, IOrderSink sink, Selection sel, ControlSettings s, Keymap keys) { this.w = w; this.sink = sink; this.sel = sel; this.s = s; this.keys = keys; sel.Changed += () => { if (Mode != TargetMode.None || Menu >= 0) { Validate(); } }; }
    void Validate() { if (!sel.Own || sel.Count == 0) { Cancel(); Menu = -1; return; } if (Menu >= 0 && !sel.AnyWorkers || Mode == TargetMode.Build && !sel.AnyWorkers || Mode is TargetMode.AttackMove or TargetMode.Patrol && !sel.AnyUnits || Mode == TargetMode.Ability && !HasAbility(Aim)) { SetMode(TargetMode.None); Menu = -1; } }
    bool HasAbility(AbilityInfo a) { foreach (var g in sel.Subs) if (Array.Exists(w.TypeOf(g.Type).Abilities, x => x.Id == a.Id)) return true; return false; }

    public void Tick(double t) {
        now = t; int done = w.LastExecutedSeq; Unsent.RemoveAll(o => o.Seq <= done);
        if (buffered is { } b) { if (t > b.until) buffered = null; else if (Casters(b.ab, b.p, out _, out float wait) && wait <= 0) { buffered = null; Cast(b.ab, b.p, b.target, b.q); } }
    }

    // ---- 唯一出口
    public Order Issue(OrderKind k, IReadOnlyList<int> units, Vector2 pt, int target = 0, Mods m = 0, Action<Order> more = null) {
        if (units.Count == 0) return null; var map = w.Terrain.Map; pt = new(Mathf.Clamp(pt.X, 0, map.W - .01f), Mathf.Clamp(pt.Y, 0, map.H - .01f));
        var o = new Order { Seq = ++Seq, Kind = k, Units = units.ToArray(), Point = pt, Target = target, Queued = (m & Mods.Shift) != 0, SlowestPace = (m & Mods.Alt) != 0 };
        more?.Invoke(o);
        o.Repeat = last != null && !o.Queued && !last.Queued && last.Kind == k && last.Target == target && last.Type == o.Type && last.Ability == o.Ability && last.Slots == null && o.Slots == null && k is not (OrderKind.Produce or OrderKind.CancelProduce or OrderKind.Ability or OrderKind.Build) && last.Point.DistanceSquaredTo(pt) < .25f && now - lastAt < 1 && last.Units.AsSpan().SequenceEqual(o.Units);
        last = o; lastAt = now; Unsent.Add(o); sink.Issue(o); Issued?.Invoke(o); return o;
    }

    // ---- 智能命令
    OrderKind Smart(in EntityView u, bool has, in EntityView t) {
        if (u.Is(EntFlags.Building)) return u.Is(EntFlags.Production) || u.Is(EntFlags.Main) ? OrderKind.Rally : (OrderKind)255;
        if (!has || t.Id == u.Id) return OrderKind.Move;
        if (t.Rel == Relation.Enemy) return t.Is(EntFlags.Untargetable) ? OrderKind.Move : u.Is(EntFlags.Support) && w.TypeOf(u.Type).Range <= 0 ? OrderKind.AttackMove : OrderKind.AttackTarget;
        if (t.Is(EntFlags.Resource)) return u.Is(EntFlags.Worker) ? OrderKind.Gather : OrderKind.Move;
        if (t.Rel == Relation.Neutral) return OrderKind.Move;
        if (t.Is(EntFlags.Building)) { if (!u.Is(EntFlags.Worker)) return OrderKind.Move; if (t.Is(EntFlags.UnderConstruction)) return OrderKind.Repair; if (u.Is(EntFlags.Carrying) && t.Is(EntFlags.DropOff)) return OrderKind.ReturnCargo; return t.Is(EntFlags.Damaged) ? OrderKind.Repair : OrderKind.Move; }
        return t.Is(EntFlags.Damaged) && (u.Is(EntFlags.Support) || u.Is(EntFlags.Worker)) ? OrderKind.Repair : OrderKind.Follow;
    }
    static int Rank(OrderKind k) => k switch { OrderKind.AttackTarget => 9, OrderKind.Gather => 8, OrderKind.Repair => 7, OrderKind.ReturnCargo => 6, OrderKind.AttackMove => 5, OrderKind.Follow => 4, OrderKind.Move => 3, OrderKind.Rally => 2, _ => 0 };

    /// 一次右键可能拆成几条命令（工人去采、士兵去站岗），各有编号。返回发出的条数。
    public int SmartClick(int target, Vector2 ground, Mods m) {
        if (!sel.Own || sel.Count == 0) return 0; EntityView t = default; bool has = target != 0 && w.TryGet(target, out t);
        foreach (var l in split.Values) l.Clear();
        foreach (int id in sel.Ids) if (w.TryGet(id, out var u)) { var k = Smart(u, has, t); if (k == (OrderKind)255) continue; if (!split.TryGetValue(k, out var l)) split[k] = l = new(); l.Add(id); }
        int n = 0; OrderKind best = 0; int br = -1; Vector2 pt = has ? t.Ground : ground, shown = pt; Vector2? wanted = null;
        foreach (OrderKind k in Enum.GetValues<OrderKind>()) {
            if (!split.TryGetValue(k, out var l) || l.Count == 0) continue; var p = k is OrderKind.Move or OrderKind.Rally && !(has && t.Is(EntFlags.Resource)) && !(has && t.Rel == Relation.Neutral) ? ground : pt; if (k == OrderKind.Move && has && t.Is(EntFlags.Building)) p = pt;
            bool cut = false; if (k == OrderKind.Move && !Reach(l, p, out var near)) { cut = true; wanted = p; p = near; }
            Issue(k, l, p, k == OrderKind.Move ? 0 : k == OrderKind.Rally && !(has && (t.Is(EntFlags.Resource) || t.Rel == Relation.Own && t.Id != l[0])) ? 0 : has ? target : 0, m); n++;
            if (Rank(k) > br) { br = Rank(k); best = k; shown = k is OrderKind.Move or OrderKind.Rally ? p : pt; if (!cut || has) wanted = null; }
        }
        if (n > 0) Marked?.Invoke(best, shown, best is OrderKind.Move or OrderKind.AttackMove ? 0 : has ? target : 0, (m & Mods.Shift) != 0, best == OrderKind.Move ? wanted : null); return n;
    }
    /// 每种移动方式各问一个代表；只要有一种走得到就按原点下令，余下的由模拟层各自就近。
    readonly List<Rts.Core.MoveClass> asked = new();
    bool Reach(IReadOnlyList<int> l, Vector2 p, out Vector2 near) {
        asked.Clear(); near = p; bool first = true;
        foreach (int id in l) { if (!w.TryGet(id, out var u)) continue; var mv = w.TypeOf(u.Type).Move; if (asked.Contains(mv)) continue; asked.Add(mv); if (w.Reachable(id, p, out var q)) { near = p; return true; } if (first) { near = q; first = false; } }
        return first;
    }

    (int id, int cell, int ver, bool ok) reach; readonly int[] one = new int[1];
    /// 悬停时的光标，与点下去真正会发生的事用同一套判断，所以光标不会说谎。
    public CursorKind Hover(int target, Vector2 ground) {
        if (Mode != TargetMode.None) return Mode switch { TargetMode.AttackMove => CursorKind.Aim, TargetMode.Ability => CursorKind.Cast, TargetMode.Build => CursorKind.Place, TargetMode.Repair => CursorKind.Repair, _ => CursorKind.Enter };
        EntityView t = default; bool has = target != 0 && w.TryGet(target, out t);
        if (sel.Own && sel.Count > 0) {
            int br = 0; OrderKind best = OrderKind.Move; EntityView rep = default;
            foreach (var g in sel.Subs) foreach (int id in sel.Ids) if (w.TryGet(id, out var u) && u.Type == g.Type) { var k = Smart(u, has, t); if (Rank(k) > br) { br = Rank(k); best = k; rep = u; } break; }
            var c = best switch { OrderKind.AttackTarget => CursorKind.Attack, OrderKind.Gather => CursorKind.Gather, OrderKind.Repair => CursorKind.Repair, OrderKind.ReturnCargo => CursorKind.Enter, _ => CursorKind.Normal };
            if (c != CursorKind.Normal) return c; if (has && t.Rel == Relation.Own) return CursorKind.Select;
            if (!has && best == OrderKind.Move && rep.Id != 0) { var map = w.Terrain.Map; int cell = map.CellOf(new(ground.X, ground.Y)); if (reach.id != rep.Id || reach.cell != cell || reach.ver != map.Version) reach = (rep.Id, cell, map.Version, ReachAny(ground)); return reach.ok ? CursorKind.Normal : CursorKind.Blocked; }
            return CursorKind.Normal;
        }
        return has ? CursorKind.Select : CursorKind.Normal;
    }
    bool ReachAny(Vector2 p) { foreach (var g in sel.Subs) foreach (int id in sel.Ids) if (w.TryGet(id, out var u) && u.Type == g.Type) { if (u.Is(EntFlags.Unit) && w.Reachable(id, p, out _)) return true; break; } return false; }

    // ---- 瞄准模式
    void SetMode(TargetMode m, AbilityInfo a = null, BuildInfo b = null, bool quick = false) { Mode = m; Aim = a; Bld = b; Quick = quick; Place.Invalidate(); ModeChanged?.Invoke(); }
    /// 逐层退出：先退瞄准，再退建造菜单。都没有时返回 false，由界面打开主菜单。
    public void StartBuild(int type) => SetMode(TargetMode.Build, null, w.BuildOf(type));
    public bool Cancel() { if (Mode != TargetMode.None) { SetMode(TargetMode.None); return true; } if (Menu >= 0) { Menu = -1; ModeChanged?.Invoke(); return true; } return false; }

    /// 瞄准模式下按下左键。返回真表示命令已发出。
    public bool TargetClick(int target, Vector2 ground, Mods m, Vector2? lineFrom = null) {
        bool sh = (m & Mods.Shift) != 0; bool ok = false; EntityView t = default; bool has = target != 0 && w.TryGet(target, out t);
        switch (Mode) {
            case TargetMode.AttackMove: Units(tmp); if (has && t.Rel == Relation.Enemy) { ok = Issue(OrderKind.AttackTarget, tmp, t.Ground, target, m) != null; if (ok) Marked?.Invoke(OrderKind.AttackTarget, t.Ground, target, sh, null); } else { ok = Issue(OrderKind.AttackMove, tmp, ground, 0, m) != null; if (ok) Marked?.Invoke(OrderKind.AttackMove, ground, 0, sh, null); } break;
            case TargetMode.Patrol: Units(tmp); ok = Issue(OrderKind.Patrol, tmp, ground, 0, m) != null; if (ok) Marked?.Invoke(OrderKind.Patrol, ground, 0, sh, null); break;
            case TargetMode.Rally: tmp.Clear(); foreach (int id in sel.Ids) if (w.TryGet(id, out var e) && e.Is(EntFlags.Building)) tmp.Add(id); ok = Issue(OrderKind.Rally, tmp, ground, has && (t.Is(EntFlags.Resource) || t.Rel == Relation.Own) ? target : 0, m) != null; if (ok) Marked?.Invoke(OrderKind.Rally, ground, 0, sh, null); break;
            case TargetMode.Repair:
                if (!has || t.Rel is not (Relation.Own or Relation.Ally) || !t.Is(EntFlags.Damaged) && !t.Is(EntFlags.UnderConstruction)) { Notice?.Invoke("请选择受损的建筑或受伤的部队"); return false; }
                tmp.Clear(); foreach (int id in sel.Ids) if (w.TryGet(id, out var e) && (e.Is(EntFlags.Worker) || e.Is(EntFlags.Support))) tmp.Add(id); ok = Issue(OrderKind.Repair, tmp, t.Ground, target, m) != null; if (ok) Marked?.Invoke(OrderKind.Repair, t.Ground, target, sh, null); break;
            case TargetMode.Ability:
                if (Aim.Cast == CastKind.Unit && !(has && (Aim.TargetsEnemies && t.Rel == Relation.Enemy || Aim.TargetsFriends && t.Rel is Relation.Own or Relation.Ally))) { Notice?.Invoke(Aim.TargetsEnemies ? "请选择一个敌人" : "请选择一个自己人"); return false; }
                ok = Cast(Aim, has && Aim.Cast == CastKind.Unit ? t.Ground : ground, Aim.Cast == CastKind.Unit ? target : 0, sh); break;
            case TargetMode.Build:
                Place.Evaluate(w, Bld, lineFrom ?? ground, ground, Unsent, now); if (!Place.Ok) { Notice?.Invoke(Place.Reason ?? "这里不能建造"); return false; }
                if (!w.Available(Bld.Type, out var why)) { Notice?.Invoke(why); return false; }
                tmp.Clear(); foreach (int id in sel.Ids) if (w.TryGet(id, out var e) && e.Is(EntFlags.Worker)) tmp.Add(id);
                var c0 = Place.Origins[0]; var ctr = new Vector2(c0.X + Bld.Size.X * .5f, c0.Y + Bld.Size.Y * .5f); int ty = Bld.Type; var cells = Place.Origins.ToArray();
                ok = Issue(OrderKind.Build, tmp, ctr, 0, m, o => { o.Type = ty; o.Cells = cells; }) != null; Place.Invalidate(); if (ok) Marked?.Invoke(OrderKind.Build, ctr, 0, sh, null); break;
        }
        if (ok && !sh) { SetMode(TargetMode.None); Menu = -1; } return ok;
    }
    void Units(List<int> into) { into.Clear(); foreach (int id in sel.Ids) if (w.TryGet(id, out var e) && e.Is(EntFlags.Unit)) into.Add(id); }

    /// 拖线结束：把刚才那条移动（或攻击移动）换成带站位的命令。
    public bool CommitFormation(Vector2 a, Vector2 b, bool attack, Mods m) {
        Units(tmp); if (!sel.Own || !Form.Compute(w, tmp, a, b)) return false; var mid = Form.Units.Length == 1 ? Form.Slots[0] : (a + b) * .5f; var k = attack ? OrderKind.AttackMove : OrderKind.Move;
        Issue(k, Form.Units, mid, 0, m, o => { o.Slots = (Vector2[])Form.Slots.Clone(); o.Facing = Form.Facing; }); return true;
    }
    public bool PreviewFormation(Vector2 a, Vector2 b) { Units(tmp); return Form.Compute(w, tmp, a, b); }

    // ---- 技能
    /// 可出手的人按“就绪优先、离目标最近”排序；刚派过的人 0.12 秒内不再点名，连按两下就是两个人各出一次。
    bool Casters(AbilityInfo ab, Vector2 p, out int id, out float wait) {
        id = 0; wait = 1e9f; float bd = 1e9f;
        foreach (int i in sel.Ids) {
            if (!w.TryGet(i, out var e) || !Array.Exists(w.TypeOf(e.Type).Abilities, x => x.Id == ab.Id)) continue; float r = w.AbilityReadyIn(i, ab.Id); if (r < 0) continue;
            if (reserved.TryGetValue((i, ab.Id), out var u) && u > now) r = MathF.Max(r, .1f + (float)(u - now)); float d = e.Ground.DistanceSquaredTo(p);
            if (r <= 0 ? wait > 0 || d < bd : r < wait) { id = i; wait = MathF.Max(0, r); bd = d; }
        }
        return id != 0;
    }
    public bool NearestCaster(AbilityInfo ab, Vector2 p, out EntityView e) { e = default; return Casters(ab, p, out int id, out _) && w.TryGet(id, out e); }
    public bool Cast(AbilityInfo ab, Vector2 p, int target, bool queued) {
        var m = queued ? Mods.Shift : 0;
        if (ab.WholeGroup) {
            tmp.Clear(); foreach (int i in sel.Ids) if (w.TryGet(i, out var e) && Array.Exists(w.TypeOf(e.Type).Abilities, x => x.Id == ab.Id) && w.AbilityReadyIn(i, ab.Id) == 0) tmp.Add(i);
            if (tmp.Count == 0) { Notice?.Invoke($"{ab.Name}还没准备好"); return false; } Issue(OrderKind.Ability, tmp, p, target, m, o => o.Ability = ab.Id); Marked?.Invoke(OrderKind.Ability, p, target, queued, null); return true;
        }
        if (!Casters(ab, p, out int id, out float wait)) { Notice?.Invoke($"现在不能使用{ab.Name}"); return false; }
        if (wait > 0) { if (wait <= s.AbilityBuffer) { buffered = (ab, p, target, queued, now + s.AbilityBuffer + .1); return true; } Notice?.Invoke($"{ab.Name}还要等 {Mathf.CeilToInt(wait)} 秒"); return false; }
        reserved[(id, ab.Id)] = now + .12; one[0] = id; Issue(OrderKind.Ability, one, p, target, m, o => o.Ability = ab.Id); Marked?.Invoke(OrderKind.Ability, p, target, queued, null); return true;
    }

    // ---- 指令格：三行四列，QWER / ASDF / ZXCV。界面照这张表画，点击时调 Activate。
    readonly CardEntry[] card = new CardEntry[12]; static readonly int[] prodSlots = { 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 };
    public CardEntry[] Card() {
        Array.Clear(card); if (!sel.Own || sel.Count == 0 || sel.ActiveType < 0) return card; var t = w.TypeOf(sel.ActiveType);
        void Put(int i, CardKind k, string name, string tip, Action<CardEntry> more = null) { if (i < 0 || i > 11) return; var e = new CardEntry { Kind = k, Id = k.ToString(), Name = name, Tip = tip, Key = keys.Text((GameAction)i) }; more?.Invoke(e); card[i] = e; }
        bool worker = t.Builds.Length > 0, building = t.Speed <= 0;
        if (building) {
            for (int i = 0; i < t.Produces.Length && i < prodSlots.Length; i++) { int ty = t.Produces[i]; var b = w.TypeOf(ty); Put(prodSlots[i], CardKind.Produce, b.Name, b.Tip, e => { e.Id = b.Id; e.Type = ty; e.Enabled = w.Available(ty, out e.Why); }); }
            if (Array.Exists(t.Abilities, a => a.Cast == CastKind.Ground)) { var ab = t.Abilities[0]; Put(8, CardKind.Ability, ab.Name, ab.Tip, e => { e.Id = ab.Id; e.Ability = ab; e.ReadyIn = Ready(ab); e.Enabled = e.ReadyIn >= 0; e.Active = Mode == TargetMode.Ability; }); }
            if (t.Produces.Length > 0) Put(10, CardKind.Rally, "集结点", "新造的部队会自动走到这里。也可以直接在地面上点右键。", e => e.Active = Mode == TargetMode.Rally); if (t.Produces.Length > 0) Put(11, CardKind.CancelProduce, "取消", "取消队列里的最后一个，资源全部退还。"); return card;
        }
        if (Menu >= 0) {
            int k = 0; foreach (int ty in t.Builds) { var b = w.BuildOf(ty); if (b == null || b.Page != Menu || k > 10) continue; Put(k++, CardKind.Build, b.Name, b.Tip, e => { e.Id = b.Id; e.Type = ty; e.Enabled = w.Available(ty, out e.Why); e.Active = Mode == TargetMode.Build && Bld?.Type == ty; }); }
            Put(11, CardKind.Back, "返回", "回到上一页。"); return card;
        }
        if (worker) { Put(0, CardKind.OpenMenu, "建造", "常用的建筑。", e => e.Page = 0); if (Array.Exists(t.Builds, b => w.BuildOf(b)?.Page == 1)) Put(1, CardKind.OpenMenu, "升级与高级建筑", "升级用的建筑和高级兵营。", e => e.Page = 1); Put(2, CardKind.Repair, "修理", "修理受损的建筑，或接着建没建完的。", e => e.Active = Mode == TargetMode.Repair); Put(8, CardKind.ReturnCargo, "交货", "马上把手里的资源送回去。"); }
        else { int i = 0; foreach (var ab in t.Abilities) if (i < 3) Put(i++, CardKind.Ability, ab.Name, ab.Tip, e => { e.Id = ab.Id; e.Ability = ab; e.Active = Mode == TargetMode.Ability && Aim?.Id == ab.Id; e.ReadyIn = Ready(ab); e.Enabled = e.ReadyIn >= 0; }); for (int q = 0; q < t.Produces.Length && q < 2; q++) { int ty = t.Produces[q]; var b = w.TypeOf(ty); Put(8 + q, CardKind.Produce, b.Name, "停下来以后可以就地造兵。", e => { e.Id = b.Id; e.Type = ty; e.Enabled = w.Available(ty, out e.Why); }); } }
        Put(3, CardKind.Retreat, "撤退", "跑回最近的窑。路上受到的伤害减半，但不能还手。");
        Put(4, CardKind.AttackMove, "边走边打", "走向目标，路上遇到敌人就打。按住左键拖动可以排成一排。", e => e.Active = Mode == TargetMode.AttackMove);
        Put(5, CardKind.Stop, "停止", "取消所有命令。"); Put(6, CardKind.Hold, "守在原地", "不追出去，只打射程内的敌人。"); Put(7, CardKind.Patrol, "巡逻", "在两点之间来回走，遇到敌人就打。", e => e.Active = Mode == TargetMode.Patrol);
        Put(10, CardKind.Scatter, "散开", "向四周散开，躲避炮弹和大浪。"); return card;
    }
    float Ready(AbilityInfo ab) { float r = -1; foreach (int i in sel.Ids) if (w.TryGet(i, out var e) && e.Type == sel.ActiveType) { float q = w.AbilityReadyIn(i, ab.Id); if (q >= 0) r = r < 0 ? q : MathF.Min(r, q); if (r == 0) break; } return r; }

    /// 按下或点击第 slot 格。byKey 为真且开启快速施法时，松开按键才出手。
    public bool Activate(int slot, Mods m, bool byKey = false) {
        var e = Card()[slot]; if (e == null) return false; if (!e.Enabled) { Notice?.Invoke(e.Why ?? $"现在不能使用{e.Name}"); return false; }
        switch (e.Kind) {
            case CardKind.AttackMove: SetMode(TargetMode.AttackMove); return true;
            case CardKind.Patrol: SetMode(TargetMode.Patrol); return true;
            case CardKind.Repair: SetMode(TargetMode.Repair); return true;
            case CardKind.Rally: SetMode(TargetMode.Rally); return true;
            case CardKind.OpenMenu: SetMode(TargetMode.None); Menu = e.Page; ModeChanged?.Invoke(); return true;
            case CardKind.Back: SetMode(TargetMode.None); Menu = -1; ModeChanged?.Invoke(); return true;
            case CardKind.Build: SetMode(TargetMode.Build, null, w.BuildOf(e.Type)); return true;
            case CardKind.Stop: return Instant(OrderKind.Stop, m); case CardKind.Hold: return Instant(OrderKind.Hold, m); case CardKind.Retreat: return Instant(OrderKind.Retreat, m); case CardKind.Scatter: return Instant(OrderKind.Scatter, m);
            case CardKind.ReturnCargo: tmp.Clear(); foreach (int id in sel.Ids) if (w.TryGet(id, out var u) && u.Is(EntFlags.Worker)) tmp.Add(id); return Instant(OrderKind.ReturnCargo, m, tmp);
            case CardKind.Ability: if (e.Ability.Cast == CastKind.Instant) return Cast(e.Ability, sel.Centre(sel.Ids), 0, (m & Mods.Shift) != 0); SetMode(TargetMode.Ability, e.Ability, null, byKey && s.QuickCast); return true;
            case CardKind.Produce: { sel.ActiveIds(tmp); int n = (m & Mods.Shift) != 0 && !w.TypeOf(e.Type).Once ? 5 : 1; for (int i = 0; i < n; i++) if (Issue(OrderKind.Produce, tmp, sel.Centre(tmp), 0, 0, o => o.Type = e.Type) == null) return false; return true; }
            case CardKind.CancelProduce: sel.ActiveIds(tmp); return Issue(OrderKind.CancelProduce, tmp, sel.Centre(tmp)) != null;
        }
        return false;
    }
    bool Instant(OrderKind k, Mods m, List<int> who = null) { if (who == null) { Units(tmp); who = tmp; } if (who.Count == 0) return false; SetMode(TargetMode.None); var c = sel.Centre(who); Issue(k, who, c, 0, m & Mods.Shift); Marked?.Invoke(k, c, 0, (m & Mods.Shift) != 0, null); return true; }

    // ---- 路线：模拟层的队列，加上它还没取走的命令
    readonly List<TrailPoint> trail = new();
    public List<TrailPoint> Trail(int unit) {
        trail.Clear(); w.Trail(unit, trail);
        foreach (var o in Unsent) if (o.Has(unit)) {
            if (o.Kind is OrderKind.Rally or OrderKind.Produce or OrderKind.CancelProduce) continue; if (!o.Queued) trail.Clear(); if (o.Kind is OrderKind.Stop or OrderKind.Hold or OrderKind.Scatter) continue;
            var p = o.Point; if (o.Slots != null) { int i = Array.IndexOf(o.Units, unit); if (i >= 0) p = o.Slots[i]; } trail.Add(new TrailPoint { Kind = o.Kind, Point = p, Seq = o.Seq, BuildType = o.Type, Cell = o.Cells?[0] ?? default });
        }
        return trail;
    }
}
