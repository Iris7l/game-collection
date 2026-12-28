// 小队战术执行。战役层只说“去哪里、做什么”，这里决定每个单位此刻打谁、站哪、退不退。
// 每次思考的流程：盘点 → 判断胜负与去留 → 整队 / 交战 / 撤离。只读 CombatView，只写 OrderBuffer；全部工作数组预先分配。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Tactics;

/// 名称与战役层（57 号）的 SquadGoal 一致，可以直接按名对应。
public enum SquadGoal : byte { Regroup, March, Assault, Harass, Hold, Retreat, Evacuate }
public enum SquadMode : byte { Travel, Form, Fight, Withdraw }

/// 每个单位的短期记忆，整场共用一份（一个单位同时只属于一个小队）。
public struct Memo { public OrderKind Kind; public int Target; public Vector2 Point; public int PullUntil, DodgeUntil; public bool Pulled, Flanker, Guard; }

/// 一局一份：各小队共用的查询与草稿。
public sealed class TacticsWorld {
    public readonly CombatView View; public readonly DamageLedger Ledger; public readonly FloodField Flood; public readonly Predictor Oracle; public readonly Memo[] Memo; public readonly UnitAuto Auto;
    internal readonly Force FA = new(), FB = new(); internal readonly int[] Q = new int[1024];
    public TacticsWorld(CombatView v, DamageLedger l) { View = v; Ledger = l; Flood = new FloodField(v); Oracle = new Predictor(v.Cat); Memo = new Memo[v.Agents.Capacity]; Auto = new UnitAuto(v, l, Flood); }
    /// 单位阵亡、格位回收或被玩家接管时调用。
    public void Forget(int slot) { Memo[slot] = default; Memo[slot].Target = -1; Auto.Reset(slot); }
}

public sealed class SquadBrain {
    public const int MaxMembers = 128, MaxFoes = 160;
    readonly TacticsWorld W; readonly CombatView v; readonly Agents a; readonly int player;
    public Skill Skill; public SquadGoal Goal = SquadGoal.Assault; public Vector2 Point; public float Leash = 30f; public int Focus = -1;
    public bool AllowRetreat = true;
    // 供战役层与调试画面读取
    public SquadMode Mode { get; private set; } public float WinChance { get; private set; } = .5f; public int Count => n; public int OrdersSent { get; private set; } public Vector2 Center => cen;

    readonly int[] mem = new int[MaxMembers]; int n;
    readonly float[] gapNear = new float[MaxMembers]; readonly int[] near = new int[MaxMembers], incoming = new int[MaxMembers], assign = new int[MaxMembers]; readonly bool[] done = new bool[MaxMembers]; readonly Vector2[] slotPos = new Vector2[MaxMembers]; readonly int[] sortIdx = new int[MaxMembers]; readonly float[] sortKey = new float[MaxMembers];
    readonly int[] foe = new int[MaxFoes]; int m; readonly float[] fThreat = new float[MaxFoes], fPlan = new float[MaxFoes], fRange = new float[MaxFoes], fSpeed = new float[MaxFoes]; readonly int[] fUsed = new int[MaxFoes]; readonly bool[] fArmed = new bool[MaxFoes];
    int nextThink, modeSince, nextJudge, lowCount, lastFoeTick = -9999; float tokens; int lastTokenTick; readonly long[] keys = new long[96]; int keyN;
    Vector2 cen, foeCen, axis; float front, foeFront, foeReach, foeSplash, ownMeleeFront; int melee, ranged, foeN; bool haveHaven; Vector2 haven; Vector2 stand; bool standHill; int hillTick = -999; OrderBuffer buf;

    public SquadBrain(TacticsWorld w, int player, Skill skill) { W = w; v = w.View; a = v.Agents; this.player = player; Skill = skill; tokens = 12; }
    public void SetMembers(ReadOnlySpan<int> slots) { n = 0; foreach (int s in slots) if (n < MaxMembers) mem[n++] = s; }
    public void Add(int slot) { if (n < MaxMembers) mem[n++] = slot; }

    // ───────────── 主流程 ─────────────
    /// 每个模拟步调用；没轮到自己时立刻返回。返回这次花掉的命令数（同一道命令发给多个单位只算一次）。
    public int Think(OrderBuffer o) {
        int tick = v.Tick; if (tick < nextThink) return 0; nextThink = tick + Skill.ThinkTicks; buf = o; keyN = 0; int before = OrdersSent;
        tokens = MathF.Min(MathF.Max(6f, Skill.OrdersPerMinute / 12f), tokens + (tick - lastTokenTick) * Skill.OrdersPerMinute / (60f * SimConst.TicksPerSecond)); lastTokenTick = tick;
        Survey(); if (n == 0) return 0;
        Array.Clear(done, 0, n);
        if (Skill.Has(Craft.FloodRescue)) Rescue();
        if (Goal == SquadGoal.Retreat || Goal == SquadGoal.Evacuate && !haveHaven) SetMode(SquadMode.Withdraw);
        else if (Mode == SquadMode.Withdraw && tick - modeSince > 60 && (foeN == 0 || GapFronts() > 16f) && AllHome()) SetMode(SquadMode.Travel);
        if (Mode != SquadMode.Withdraw) {
            if (foeN == 0) { if (Mode != SquadMode.Travel && tick - lastFoeTick > 30) SetMode(SquadMode.Travel); if (Mode != SquadMode.Travel && m == 0) SetMode(SquadMode.Travel); }
            else { lastFoeTick = tick; Judge(); if (Mode == SquadMode.Travel) SetMode(WantForm() ? SquadMode.Form : SquadMode.Fight); }
        }
        if (Mode == SquadMode.Withdraw) Withdraw(); else {
            if (Mode == SquadMode.Form && !Form()) SetMode(SquadMode.Fight);
            if (Mode == SquadMode.Fight) Fight(); else if (Mode == SquadMode.Travel) Travel();
        }
        return OrdersSent - before;
    }
    void SetMode(SquadMode k) { if (Mode == k) return; Mode = k; modeSince = v.Tick; if (k == SquadMode.Withdraw) PlanWithdraw(); if (k == SquadMode.Travel) for (int i = 0; i < n; i++) { ref var q = ref W.Memo[mem[i]]; q.Pulled = q.Flanker = q.Guard = false; } if (k == SquadMode.Form) PlanFlank(); }
    float GapFronts() { float g = 1e9f; for (int i = 0; i < n; i++) g = MathF.Min(g, gapNear[i]); return g; }

    // ───────────── 盘点 ─────────────
    void Survey() {
        int k = 0; cen = Vector2.Zero; for (int i = 0; i < n; i++) if (a.Alive[mem[i]]) { mem[k++] = mem[i]; cen += a.Pos[mem[i]]; } n = k; m = foeN = 0; if (n == 0) return; cen /= n;
        int q = v.Space.Query(cen, 26f, W.Q); foeCen = Vector2.Zero; foeReach = 0; foeSplash = 0;
        for (int j = 0; j < q && m < MaxFoes; j++) {
            int e = W.Q[j]; if (!a.Alive[e] || !v.HostileTo(player, e) || !v.Sees(player, e)) continue; var d = v.Def(e); var w = v.Weapon(e); bool armed = w != null && d.Role != UnitRole.Worker && !v.Retreating[e];
            foe[m] = e; fUsed[m] = 0; fArmed[m] = armed; fPlan[m] = W.Ledger.Pending(e); fRange[m] = w == null ? -1f : w.Range; fSpeed[m] = v.Deployed[e] ? 0 : a.MaxSpeed[e];
            if (armed) { foeN++; foeCen += a.Pos[e]; if (!v.Deployed[e]) foeReach = MathF.Max(foeReach, w.Range); if (w.HasSplash) foeSplash = MathF.Max(foeSplash, w.SplashRadius); } m++;
        }
        if (foeN > 0) foeCen /= foeN; else if (m > 0) foeCen = a.Pos[foe[0]];
        axis = m > 0 ? DetMath.Norm(foeCen - cen) : DetMath.Norm(Point - cen); if (axis == Vector2.Zero) axis = Vector2.UnitX;
        melee = ranged = 0; ownMeleeFront = float.PositiveInfinity;
        for (int i = 0; i < n; i++) {
            int s = mem[i]; float bg = float.PositiveInfinity; int bj = -1, inc = 0;
            for (int j = 0; j < m; j++) { int e = foe[j]; if (v.Target[e] == s) inc++; if (!fArmed[j]) continue; float g = v.Gap(s, e); if (g < bg) { bg = g; bj = j; } }
            gapNear[i] = bg; near[i] = bj; incoming[i] = inc; var u = v.Def(s); if (u.Melee) { melee++; ownMeleeFront = MathF.Min(ownMeleeFront, bg); } else if (u.Ranged) ranged++;
        }
        for (int j = 0; j < m; j++) fThreat[j] = Threat(foe[j]);
        float bd = 1e9f; haveHaven = false; for (int h = 0; h < v.HavenCount; h++) if (v.Havens[h].Player == player) { float d = DetMath.Dist(v.Havens[h].Pos, cen); if (d < bd) { bd = d; haven = v.Havens[h].Pos; haveHaven = true; } }
    }
    /// 一个敌人活着每秒会让我们少多少：对我方平均成员的秒伤，加溅射、治疗与造价。
    float Threat(int e) {
        var d = v.Def(e); var w = v.Weapon(e); float t = d.Value * .02f; if (d.Can(Ability.Mend)) t += 9f; if (w == null) return MathF.Max(.3f, t); if (d.Role == UnitRole.Worker) return .8f;
        float dps = 0; int c = 0; int step = Math.Max(1, n / 8); for (int i = 0; i < n; i += step) { dps += v.DamageOf(e, mem[i]); c++; } dps = dps / Math.Max(1, c) / w.Period; if (w.HasSplash || w.ConeRadius > 0) dps *= 1f + MathF.Min(1.6f, n * .12f);
        if (d.Can(Ability.Deploy) && !v.Deployed[e]) dps *= 1.5f; return t + dps + w.BurnDps * .5f;
    }

    // ───────────── 去留 ─────────────
    void Judge() {
        if (v.Tick < nextJudge) return; nextJudge = v.Tick + Math.Max(10, Skill.ThinkTicks);
        var A = W.FA; var B = W.FB; A.Clear(); B.Clear(); float own = 1e9f, his = 1e9f;
        for (int i = 0; i < n; i++) own = MathF.Min(own, MathF.Max(0, gapNear[i])); own = MathF.Min(own, 20f);
        for (int i = 0; i < n; i++) Put(A, mem[i], MathF.Max(0, MathF.Min(gapNear[i], 40f) - own));
        for (int j = 0; j < m; j++) if (v.Def(foe[j]).Role != UnitRole.Worker && (v.Def(foe[j]).Role != UnitRole.Building || fArmed[j])) { float g = 1e9f; for (int i = 0; i < n; i += Math.Max(1, n / 12)) g = MathF.Min(g, v.Gap(foe[j], mem[i])); his = MathF.Min(his, g); Put(B, foe[j], g); }
        for (int j = 0; j < B.Count; j++) B.F[j].Dist = MathF.Max(0, B.F[j].Dist - his);
        A.Kites = Skill.Has(Craft.Kite); WinChance = W.Oracle.Estimate(A, B, MathF.Max(1f, own)).Win;
        if (!Skill.Has(Craft.Judge) || !AllowRetreat || Goal == SquadGoal.Hold) { lowCount = 0; return; }
        lowCount = WinChance < Skill.LeaveAt ? lowCount + 1 : 0;
        if (lowCount >= 2 && Salvage() >= .4f) SetMode(SquadMode.Withdraw);
    }
    void Put(Force f, int s, float dist) { if (f.Count < f.F.Length) f.F[f.Count++] = new Fighter { Type = v.Type[s], Hp = MathF.Max(1f, v.Hp[s]), Gold = v.Gold[s], Heated = v.Heated[s], Deployed = v.Deployed[s], Dist = dist, Height = v.HeightOf(s) }; }
    /// 现在就走，估计能带走几成（24 号研究公式七的逐个版本）。
    public float Salvage() {
        if (!haveHaven) return 0; float all = 0, saved = 0;
        for (int i = 0; i < n; i++) {
            int s = mem[i]; var u = v.Def(s); float sp = a.MaxSpeed[s] * v.Cat.Rules.RetreatSpeed, home = DetMath.Dist(a.Pos[s], haven) / MathF.Max(.3f, sp), loss = 0;
            for (int j = 0; j < m; j++) { if (!fArmed[j]) continue; int e = foe[j]; float g = v.Gap(s, e), w = v.Weapon(e).Period; float over = fRange[j] - g, eff = fSpeed[j] * (1f - MathF.Min(.7f, (v.Weapon(e).Windup + .25f) / w)); float t = sp > eff + .05f ? MathF.Max(0, over / (sp - eff)) : home; if (over < 0 && sp > eff) t = 0; else if (over < 0) t = MathF.Max(0, home + over / MathF.Max(.1f, fSpeed[j])); loss += v.DamageOf(e, s) * v.Cat.Rules.RetreatDamage / w * MathF.Min(t, home) / MathF.Max(1f, n * .5f); }
            all += u.Value; if (loss < v.Hp[s]) saved += u.Value;
        }
        return saved / MathF.Max(1f, all);
    }

    // ───────────── 下命令 ─────────────
    /// 命令数有上限，与人相同。同一刻、同一种类、同一目标（或大致同一方向）的命令算一次。
    bool Send(int i, in UnitOrder o, bool urgent = false) {
        int s = mem[i]; ref var q = ref W.Memo[s]; done[i] = true;
        if (q.Kind == o.Kind && q.Target == o.Target && (o.Kind is OrderKind.Attack or OrderKind.Mend or OrderKind.Hold or OrderKind.Deploy or OrderKind.Undeploy || DetMath.Dist(q.Point, o.Point) < (o.Kind == OrderKind.AttackMove ? 2f : .6f))) { if (o.Kind != OrderKind.Attack || v.Target[s] == o.Target || v.Phase[s] != AttackPhase.Ready) return true; }
        long key = (long)o.Kind << 40; if (o.Target >= 0) key |= (uint)o.Target + 1L; else { var d = o.Point - a.Pos[s]; int oct = DetMath.Dist(o.Point, a.Pos[s]) < .4f ? 8 : (int)((DetMath.Atan2(d.Y, d.X) + DetMath.Pi) / (DetMath.Pi / 4f) + .5f) & 7; key |= 1L << 36 | (uint)oct; }
        bool known = false; for (int k = 0; k < keyN; k++) if (keys[k] == key) { known = true; break; }
        if (!known) { if (tokens < 1f && !(urgent && tokens > -4f)) return false; tokens -= 1f; OrdersSent++; if (keyN < keys.Length) keys[keyN++] = key; }
        q.Kind = o.Kind; q.Target = o.Target; q.Point = o.Point; buf.Set(s, o); return true;
    }
    bool Usable(int s, Vector2 p) { if (p.X < .5f || p.Y < .5f || p.X >= v.Map.W - .5f || p.Y >= v.Map.H - .5f) return false; return v.Map.Passable(a.Move[s], v.Map.CellOf(p)); }
    bool Clear(int s, Vector2 p) { var from = a.Pos[s]; float d = DetMath.Dist(from, p); for (float t = 1f; t < d; t += 1f) if (!Usable(s, from + (p - from) * (t / d))) return false; return Usable(s, p); }

    // ───────────── 行军 ─────────────
    void Travel() {
        float spread = 2.5f + MathF.Sqrt(n) * .8f; bool harass = Goal == SquadGoal.Harass;
        for (int i = 0; i < n; i++) {
            if (done[i]) continue; int s = mem[i]; var u = v.Def(s);
            if (u.Can(Ability.Mend) && Skill.Has(Craft.Mend) && Tend(i)) continue;
            if (v.Deployed[s] && DetMath.Dist(a.Pos[s], Point) > 4f) { Send(i, UnitOrder.Of(OrderKind.Undeploy)); continue; }
            float lead = Vector2.Dot(a.Pos[s] - cen, axis);     // 整队同行：跑在最前面的等一等
            if (Skill.Has(Craft.Rows) && !harass && n > 3 && lead > spread && DetMath.Dist(Point, a.Pos[s]) > 6f) { Send(i, UnitOrder.Of(OrderKind.Hold)); continue; }
            Send(i, u.Weapons.Length == 0 ? UnitOrder.Move(cen) : UnitOrder.AttackMove(Point));
        }
    }

    // ───────────── 整队 ─────────────
    bool WantForm() => Skill.Has(Craft.Rows) && n >= 4 && Goal != SquadGoal.Harass && GapFronts() > foeReach + 2.5f && GapFronts() > 5f;
    void PlanFlank() {
        for (int i = 0; i < n; i++) W.Memo[mem[i]].Flanker = false; if (!Skill.Has(Craft.Flank) || n < 6) return;
        int juicy = 0; for (int j = 0; j < m; j++) if (fArmed[j] && fRange[j] >= 4f) juicy++; if (juicy < 2) return;
        float avg = 0; for (int i = 0; i < n; i++) avg += a.MaxSpeed[mem[i]]; avg /= n; int max = n / 3, c = 0;
        for (int i = 0; i < n && c < max; i++) { var u = v.Def(mem[i]); if (u.Melee && a.MaxSpeed[mem[i]] >= avg * 1.2f && a.MaxSpeed[mem[i]] > 4f) { W.Memo[mem[i]].Flanker = true; c++; } }
        if (c < 2) for (int i = 0; i < n; i++) W.Memo[mem[i]].Flanker = false;
    }
    int Row(int s) { var u = v.Def(s); return u.Can(Ability.Mend) ? 3 : u.Can(Ability.Deploy) || u.LongestRange >= 10f ? 2 : u.Ranged ? 1 : 0; }

    /// 返回 false 表示该开打了。
    bool Form() {
        int since = v.Tick - modeSince; float gap = GapFronts(); if (since > 110 || gap < foeReach + 1f || gap < 3.2f || foeN == 0) return false;
        for (int i = 0; i < n; i++) if (v.Tick - v.LastHitTick[mem[i]] < 10) return false;       // 已经挨打就别排队了
        if (since < Skill.ThinkTicks + 1 || v.Tick - hillTick > 40) { ChooseStand(); }
        // 分排，每排按横向次序就位，避免互相穿插
        var side = DetMath.Perp(axis); bool wide = Skill.Has(Craft.Spread) && foeSplash > 0; float back = 0; int placed = 0, ready = 0;
        for (int row = 0; row < 4; row++) {
            int c = 0; float w = 0, deep = 0; for (int i = 0; i < n; i++) { int s = mem[i]; if (Row(s) != row || W.Memo[s].Flanker) continue; sortIdx[c] = i; sortKey[c] = Vector2.Dot(a.Pos[s] - cen, side); c++; w += Pitch(s, row, wide); deep = MathF.Max(deep, a.Radius[s] * 2f); }
            if (c == 0) continue; for (int x = 1; x < c; x++) { int si = sortIdx[x]; float sk = sortKey[x]; int y = x - 1; while (y >= 0 && (sortKey[y] > sk || sortKey[y] == sk && sortIdx[y] > si)) { sortIdx[y + 1] = sortIdx[y]; sortKey[y + 1] = sortKey[y]; y--; } sortIdx[y + 1] = si; sortKey[y + 1] = sk; }
            float maxW = 15f; int lines = Math.Max(1, (int)MathF.Ceiling(w / maxW)); float lw = w / lines; for (int l = 0; l < lines; l++) {
                float at = -lw * .5f; for (int x = l; x < c; x += lines) { int i = sortIdx[x]; float p = Pitch(mem[i], row, wide) ; float lat = at + p * .5f; at += p; float curve = MathF.Min(2.2f, lat * lat / 26f); slotPos[i] = stand + side * lat + axis * (curve - back - l * (deep + .3f)); placed++; }
            }
            back += lines * (deep + .3f) + (row == 0 ? .5f : .4f);
        }
        for (int i = 0; i < n; i++) if (!W.Memo[mem[i]].Flanker && DetMath.Dist(a.Pos[mem[i]], slotPos[i]) < 1.3f) ready++;
        bool foeComing = Closing() > .8f; bool flankReady = true;
        for (int i = 0; i < n; i++) if (W.Memo[mem[i]].Flanker && !done[i]) { if (!FlankMove(i, false)) flankReady = false; }
        if (ready >= placed * .85f && flankReady && !(standHill && foeComing) && !(foeComing && since < 80)) return false;
        for (int i = 0; i < n; i++) {
            if (done[i]) continue; int s = mem[i];
            if (Skill.Has(Craft.DeployTiming) && v.Def(s).Can(Ability.Deploy) && !v.Deployed[s] && v.DeployLeft[s] == 0 && gap < v.Def(s).Weapon(true).Range + 2f + MathF.Max(0, Closing()) * 1.6f && DetMath.Dist(a.Pos[s], slotPos[i]) < 2.5f) { Send(i, UnitOrder.Of(OrderKind.Deploy)); continue; }
            if (v.Deployed[s] || v.DeployLeft[s] > 0) { DeployedFire(i); continue; }
            var p = slotPos[i]; if (!Usable(s, p)) p = stand - axis * 2f; Send(i, UnitOrder.Move(p));
        }
        return true;
    }
    float Pitch(int s, int row, bool wide) => a.Radius[s] * 2f + (row == 0 ? .15f : wide ? MathF.Min(1.3f, foeSplash * .8f) : .25f);
    float Closing() { float c = 0; int k = 0; for (int j = 0; j < m; j++) if (fArmed[j]) { c += -Vector2.Dot(a.Vel[foe[j]], axis); k++; } return k == 0 ? 0 : c / k; }
    void ChooseStand() {
        hillTick = v.Tick; float gap = GapFronts(); stand = cen + axis * MathF.Min(2f, MathF.Max(0, gap - foeReach - 4f)); standHill = false; if (!Skill.Has(Craft.HighGround)) return;
        // 在来得及到达的范围里找一块比敌人来路高的平地：高处所占的比例越大越好，路越远越扣分
        float speed = 1e9f; for (int i = 0; i < n; i++) speed = MathF.Min(speed, a.MaxSpeed[mem[i]]); float here = v.HeightAt(cen), best = .25f; float foeSpeed = MathF.Max(1f, Closing()); float budget = MathF.Max(0, (DetMath.Dist(cen, foeCen) - foeReach - 3f)) / (foeSpeed + speed) * speed;
        budget = MathF.Min(14f, budget); int leader = mem[0];
        for (int r = 1; r <= 7; r++) for (int d = 0; d < 16; d++) {
            float rr = r * 2f; if (rr > budget) return; var p = cen + DetMath.Dir(d * DetMath.TwoPi / 16f) * rr; if (!Usable(leader, p)) continue; float h = 0; int c = 0;
            for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { var q = p + axis * (x * 1.8f - .5f) + DetMath.Perp(axis) * y * 3f; float hq = v.HeightAt(q); float below = v.HeightAt(q + axis * 6f); if (hq - below >= v.Cat.Rules.HeightDelta && hq - v.HeightAt(foeCen) >= v.Cat.Rules.HeightDelta) c++; h += hq; }
            float score = c / 9f - rr * .035f; if (W.Flood.SecondsLeft(a.Move[leader], p) < 40f) continue; if (score > best && Clear(leader, p)) { best = score; stand = p; standHill = true; }
        }
    }
    /// 绕侧。返回 true 表示已到位（或已经动手）。
    bool FlankMove(int i, bool strike) {
        int s = mem[i]; var side = DetMath.Perp(axis); float lat = Vector2.Dot(a.Pos[s] - cen, side); float sg = lat >= 0 ? 1 : -1; float ext = 0; for (int j = 0; j < m; j++) if (fArmed[j]) ext = MathF.Max(ext, MathF.Abs(Vector2.Dot(a.Pos[foe[j]] - foeCen, side)));
        var p = foeCen + side * sg * (ext + foeReach + 3f) + axis * 1f; if (!Usable(s, p)) { sg = -sg; p = foeCen + side * sg * (ext + foeReach + 3f); if (!Usable(s, p)) { W.Memo[s].Flanker = false; return true; } }
        if (!strike) { Send(i, UnitOrder.Move(p)); return DetMath.Dist(a.Pos[s], p) < 3f; }
        return true;
    }

    // ───────────── 交战 ─────────────
    void Fight() {
        if (m == 0) { Travel(); return; }
        for (int i = 0; i < n; i++) {                            // 先处理不能等的：躲避、伤兵、技能
            if (done[i]) continue; int s = mem[i]; ref var q = ref W.Memo[s];
            if (v.DeployLeft[s] > 0) { done[i] = true; assign[i] = -1; continue; }
            if (Skill.Has(Craft.Dodge) && Dodge(i)) continue;
            if (Skill.Has(Craft.HurtPull) && Pull(i)) continue;
            var u = v.Def(s); if (u.Can(Ability.Mend)) { if (Skill.Has(Craft.Mend) ? !Tend(i) && !StayBack(i) : !done[i]) Send(i, UnitOrder.AttackMove(Point)); done[i] = true; continue; }
            if (u.Can(Ability.Surge) && Skill.Has(Craft.Surge) && Surge(i)) continue;
            if (u.Can(Ability.Charge) && Skill.Has(Craft.SmartCharge) && Charge(i)) continue;
            if (u.Can(Ability.Deploy) && Deploy(i)) continue;
        }
        if (!Skill.Has(Craft.Focus)) {
            for (int i = 0; i < n; i++) { if (done[i]) continue; if (Skill.Has(Craft.Kite) && Step(i, -1)) continue; if (Skill.Has(Craft.Rows) && WaitBehind(i)) continue; if (v.Phase[mem[i]] == AttackPhase.Windup) continue; Send(i, UnitOrder.AttackMove(Focus >= 0 && a.Alive[Focus] ? a.Pos[Focus] : m > 0 && gapNear[i] > 14f ? foeCen : Point)); }
            return;
        }
        Assign();
        for (int i = 0; i < n; i++) {
            if (done[i]) continue; int s = mem[i], t = assign[i]; if (v.Phase[s] == AttackPhase.Windup) continue;
            if (Skill.Has(Craft.Kite) && Step(i, t)) continue; if (Skill.Has(Craft.Rows) && WaitBehind(i)) continue;
            if (t < 0) { Send(i, UnitOrder.AttackMove(foeCen)); continue; }
            var o = UnitOrder.Attack(t, foeCen, true); o.NoAutoCast = Skill.Has(Craft.SmartCharge); Send(i, o);
        }
    }

    /// 目标评分：威胁 × 对它的伤害 ÷ 剩余生命，再除以够到它要花的时间。已经分配的伤害从生命里扣掉，所以火力自然汇到将倒的目标上，扣到零便不再分配。
    void Assign() {
        for (int pass = 0; pass < 2; pass++) for (int i = 0; i < n; i++) {
            if (done[i]) continue; int s = mem[i]; bool now = near[i] >= 0 && gapNear[i] <= Reach(s); if (now != (pass == 0)) continue;
            var w = v.Weapon(s); if (w == null) { assign[i] = -1; continue; } int cur = v.Target[s];
            if (v.Phase[s] == AttackPhase.Windup && cur >= 0) { assign[i] = cur; continue; }        // 起手中不换人；它的伤害已在登记里
            bool mel = w.Range < 3f; float best = 0; int bj = -1; float sp = MathF.Max(.5f, a.MaxSpeed[s]); bool flank = W.Memo[s].Flanker;
            for (int j = 0; j < m; j++) {
                int e = foe[j]; float left = v.Hp[e] - fPlan[j]; bool doomed = left <= .01f; if (doomed && Skill.Has(Craft.NoOverkill)) continue; if (doomed) left = 1f;
                float g = v.Gap(s, e); if (g < w.MinRange) continue; float d = v.DamageOf(s, e) + w.BurnDps * MathF.Min(1.5f, w.BurnSeconds); if (v.Def(e).Is(Tag.Building) && !fArmed[j]) d *= .05f;
                float over = MathF.Max(0, g - w.Range), t = 0; if (over > 0) { float away = Vector2.Dot(a.Vel[e], DetMath.Norm(a.Pos[e] - a.Pos[s])); float cl = sp - MathF.Max(0, away); if (cl < sp * .25f) cl = sp * .25f; t = over / cl; }
                float score = fThreat[j] * d / MathF.Max(left, d) / (1f + t * (mel ? 1.6f : 2.2f)); if (e == cur) score *= mel ? 1.5f : 1.15f; if (e == Focus) score *= 3f;
                if (mel && Skill.Has(Craft.Surround) && fUsed[j] >= Slots(s, e) && e != cur) score *= .12f;
                if (flank && fRange[j] >= 4f) score *= 3f; if (v.Retreating[e]) score *= over > 0 ? .1f : .5f;
                if (w.HasSplash || w.ConeRadius > 0) score *= 1f + .35f * Crowd(e, w.HasSplash ? w.SplashRadius : 2f);
                if (score > best) { best = score; bj = j; }
            }
            assign[i] = bj < 0 ? -1 : foe[bj]; if (bj < 0) continue; if (mel) fUsed[bj]++;
            if (v.Gap(s, foe[bj]) <= w.Range + .5f && v.Cool[s] <= 12) fPlan[bj] += v.DamageOf(s, foe[bj]);
        }
    }
    float Reach(int s) { var w = v.Weapon(s); return w == null ? 0 : w.Range; }
    int Slots(int s, int e) => Math.Clamp((int)(DetMath.TwoPi * (a.Radius[s] + a.Radius[e] + .2f) / (2f * a.Radius[s] + .05f) * .6f), 2, 12);
    int Crowd(int e, float r) { int c = 0; for (int j = 0; j < m; j++) if (foe[j] != e && DetMath.Dist(a.Pos[foe[j]], a.Pos[e]) < r + a.Radius[foe[j]]) c++; return Math.Min(c, 6); }

    /// 后排不抢在前排前面：前排还没接上时停一停。
    bool WaitBehind(int i) {
        int s = mem[i]; if (melee < Math.Max(2, n / 6) || v.Tick - modeSince > 100) return false; var u = v.Def(s); if (!u.Ranged || v.Deployed[s] || gapNear[i] <= Reach(s)) return false;
        if (ownMeleeFront < 2.5f || gapNear[i] > ownMeleeFront + 1.2f) return false; return Send(i, UnitOrder.Of(OrderKind.Hold));
    }

    /// 走打。冷却时间里能动就动：被短射程的敌人逼近则退，目标要脱离射程则跟，受溅射威胁则疏开。返回 true 表示这一刻应当走位。
    bool Step(int i, int target) {
        int s = mem[i]; var w = v.Weapon(s); if (w == null || w.Range < 3f || v.Deployed[s] || v.Phase[s] == AttackPhase.Windup) return false;
        int turn = (int)(150f / v.Def(s).TurnDeg * SimConst.TicksPerSecond) + 1; int free = v.Cool[s] - turn; if (free < 2 || v.Phase[s] == AttackPhase.Ready && v.Cool[s] <= 0) return false;
        float R = w.Range, sp = a.MaxSpeed[s], worst = 0; var pos = a.Pos[s]; float horizon = (v.Cool[s] + w.WindupTicks) * SimConst.Dt; var push = Vector2.Zero;
        for (int j = 0; j < m; j++) { if (!fArmed[j] || fRange[j] > R - .7f) continue; float g = v.Gap(s, foe[j]), safe = fRange[j] + fSpeed[j] * horizon * .9f + .35f; if (g >= safe) continue; float k = safe - g; worst = MathF.Max(worst, k); push += DetMath.Norm(pos - a.Pos[foe[j]]) * k; }
        float len = MathF.Min(sp * free * SimConst.Dt, 1.6f);
        if (worst > .05f) {
            var want = DetMath.Norm(push) + (haveHaven ? DetMath.Norm(haven - pos) * .25f : -axis * .25f); float bs = float.NegativeInfinity; var bp = pos;
            for (int d = 0; d < 12; d++) {
                var dir = DetMath.Dir(d * DetMath.TwoPi / 12f + .2f); float al = Vector2.Dot(dir, want); if (al < -.2f) continue; var p = pos + dir * len; if (!Usable(s, p)) continue; float close = 9f, reach = 1e9f;
                for (int j = 0; j < m; j++) { if (!fArmed[j]) continue; float g = DetMath.Dist(p, a.Pos[foe[j]]) - a.Radius[s] - a.Radius[foe[j]]; reach = MathF.Min(reach, g - R); if (fRange[j] <= R - .7f) close = MathF.Min(close, g - fRange[j]); }
                float sc = close + al * .5f - MathF.Max(0, reach) * 1.5f; if (v.HeightAt(p) - v.HeightAt(foeCen) >= v.Cat.Rules.HeightDelta) sc += .7f; if (W.Flood.SecondsLeft(a.Move[s], p) < 8f) sc -= 3f;
                for (int f = 0; f < n; f++) if (f != i && DetMath.Dist(p, a.Pos[mem[f]]) < a.Radius[s] + a.Radius[mem[f]]) sc -= .35f; if (sc > bs) { bs = sc; bp = p; }
            }
            if (bs > float.NegativeInfinity) return Send(i, UnitOrder.Move(bp));
        }
        if (target >= 0 && a.Alive[target]) {                    // 追着打：目标正在离开，趁冷却跟上，保证下一发够得着
            float g = v.Gap(s, target), away = Vector2.Dot(a.Vel[target], DetMath.Norm(a.Pos[target] - pos)); if (g > R - 1.2f && away > .8f) return Send(i, UnitOrder.Move(pos + DetMath.Norm(a.Pos[target] - pos) * len));
        }
        if (Skill.Has(Craft.Spread) && foeSplash > 0 && Loosen(i, len * .7f, out var lp)) return Send(i, UnitOrder.Move(lp));
        return false;
    }
    bool Loosen(int i, float len, out Vector2 p) {
        int s = mem[i]; var pos = a.Pos[s]; float want = MathF.Min(1.2f, foeSplash * .75f); var push = Vector2.Zero;
        for (int f = 0; f < n; f++) { if (f == i || v.Def(mem[f]).Melee) continue; var d = pos - a.Pos[mem[f]]; float g = DetMath.Dist(pos, a.Pos[mem[f]]) - a.Radius[s] - a.Radius[mem[f]]; if (g < want) push += (g < -.2f && d == Vector2.Zero ? DetMath.Dir(i) : DetMath.Norm(d)) * (want - g); }
        push -= axis * Vector2.Dot(push, axis) * .6f; p = pos + DetMath.Norm(push) * len; return push.LengthSquared() > .12f && Usable(s, p);
    }

    /// 躲落点。反应时间过后才动，方向取离开圆心最近的一边；跟随目标的弹道则由目标离群、旁人让开。
    bool Dodge(int i) {
        int s = mem[i]; ref var q = ref W.Memo[s]; var pos = a.Pos[s]; float sp = a.MaxSpeed[s]; if (v.Deployed[s] || sp < .5f) return false;
        for (int k = 0; k < v.ImpactCount; k++) {
            ref var im = ref v.Impacts[k]; if (v.TeamOf[im.Player] == v.TeamOf[player] || v.Tick - im.LaunchTick < Skill.ReactionTicks) continue; int left = im.LandTick - v.Tick; if (left <= 0) continue;
            var c = im.Follow >= 0 && a.Alive[im.Follow] ? a.Pos[im.Follow] : im.Pos; if (im.Follow == s) continue;   // 甩不掉的不躲，专心还手
            float need = im.Radius + a.Radius[s] + .1f - DetMath.Dist(pos, c); if (need <= 0 || need > sp * left * SimConst.Dt + .5f) continue; if (im.Damage < v.HpMax[s] * .06f) continue;
            if (v.Phase[s] == AttackPhase.Windup && v.PhaseLeft[s] <= 3) continue; var dir = DetMath.Norm(pos - c); if (dir == Vector2.Zero) dir = DetMath.Dir(s); var p = pos + dir * (need + .2f); if (!Usable(s, p)) { dir = DetMath.Perp(dir); p = pos + dir * (need + .3f); if (!Usable(s, p)) continue; }
            q.DodgeUntil = im.LandTick; return Send(i, UnitOrder.Move(p), true);
        }
        return false;
    }

    /// 伤兵后撤。只在有人能补上、并且真的甩得开时才撤；近处有窑就用撤退令回去修，修好再来。
    bool Pull(int i) {
        int s = mem[i]; ref var q = ref W.Memo[s]; float r = v.Hp[s] / v.HpMax[s]; var u = v.Def(s);
        if (v.Retreating[s]) { done[i] = true; q.Pulled = true; return true; }
        if (q.Pulled) {
            bool nearHaven = haveHaven && DetMath.Dist(a.Pos[s], haven) < 9f; if (nearHaven && r < .92f && foeN > 0 && gapNear[i] > 8f) { Send(i, UnitOrder.Of(OrderKind.Hold)); return true; }
            if (r > .9f || v.Tick > q.PullUntil && (incoming[i] == 0 || u.Ranged) || n <= 3) { q.Pulled = false; return false; }
            if (gapNear[i] > 9f) { Send(i, UnitOrder.Of(OrderKind.Hold)); return true; }
            return Send(i, UnitOrder.Move(Away(s, 4f)));
        }
        if (r > .38f || n < 4 || v.Deployed[s] || incoming[i] == 0 || v.Tick - v.LastHitTick[s] > 20) return false; int pulled = 0; for (int k = 0; k < n; k++) if (W.Memo[mem[k]].Pulled) pulled++; if (pulled >= Math.Max(1, n / 4)) return false;
        // 甩不开就别转身：正在打我的人里有比我快的近战，或我已落在多名远程射程深处
        float home = haveHaven ? DetMath.Dist(a.Pos[s], haven) : 1e9f; bool order = home < 34f; float sp = a.MaxSpeed[s] * (order ? v.Cat.Rules.RetreatSpeed : 1f), hurt = 0;
        for (int j = 0; j < m; j++) { int e = foe[j]; if (!fArmed[j] || v.Target[e] != s) continue; float over = fRange[j] - v.Gap(s, e); float eff = fRange[j] < 3f ? fSpeed[j] * .8f : fSpeed[j] * .25f; float t = sp > eff ? MathF.Max(0, over) / (sp - eff) : 6f; hurt += v.DamageOf(e, s) / v.Weapon(e).Period * t * (order ? v.Cat.Rules.RetreatDamage : 1f); }
        if (hurt > v.Hp[s] * .9f) return false; q.Pulled = true; q.PullUntil = v.Tick + 50; return Send(i, order ? UnitOrder.Of(OrderKind.Retreat, -1, haven) : UnitOrder.Move(Away(s, 4f)));
    }
    Vector2 Away(int s, float d) {
        var pos = a.Pos[s]; var push = -axis * .6f; for (int j = 0; j < m; j++) if (fArmed[j]) { float g = MathF.Max(.5f, v.Gap(s, foe[j])); if (g < 10f) push += DetMath.Norm(pos - a.Pos[foe[j]]) / g; }
        var dir = DetMath.Norm(push); for (int k = 0; k < 7; k++) { float ang = ((k + 1) / 2) * (k % 2 == 0 ? .5f : -.5f); float cs = DetMath.Cos(ang), sn = DetMath.Sin(ang); var q = pos + new Vector2(dir.X * cs - dir.Y * sn, dir.X * sn + dir.Y * cs) * d; if (Usable(s, q)) return q; } return pos;
    }
    bool StayBack(int i) {                                       // 没有伤员可照看时，待在队伍后侧
        int s = mem[i]; var p = cen - axis * 3f; if (gapNear[i] < foeReach + 1.5f && gapNear[i] < 9f) p = Away(s, 3f); else if (DetMath.Dist(p, a.Pos[s]) < 2f) return Send(i, UnitOrder.Of(OrderKind.Hold)); return Send(i, UnitOrder.Move(Usable(s, p) ? p : cen));
    }
    bool Tend(int i) {
        int s = mem[i], best = -1; float bs = 0; for (int f = 0; f < n; f++) {
            int t = mem[f]; if (t == s || v.Hp[t] >= v.HpMax[t] - 1f || v.Retreating[t]) continue; bool taken = false; for (int k = 0; k < n; k++) if (k != i && W.Memo[mem[k]].Kind == OrderKind.Mend && W.Memo[mem[k]].Target == t && v.Def(mem[k]).Can(Ability.Mend)) { taken = true; break; } if (taken) continue;
            float miss = 1f - v.Hp[t] / v.HpMax[t]; float sc = MathF.Min(1f, miss * 1.4f) * MathF.Sqrt(v.Def(t).Value) + (v.Hp[t] < v.HpMax[t] * v.Cat.Rules.CrackPct ? 4f : 0) + (incoming[f] > 0 ? 2f : 0); sc /= 1f + MathF.Max(0, DetMath.Dist(a.Pos[s], a.Pos[t]) - v.Cat.Ability.MendRange) * .15f; if (W.Memo[s].Kind == OrderKind.Mend && W.Memo[s].Target == t) sc *= 1.3f; if (sc > bs) { bs = sc; best = t; }
        }
        if (best < 0) return false; if (near[i] >= 0 && gapNear[i] < fRange[near[i]] + .8f && DetMath.Dist(a.Pos[s], a.Pos[best]) < v.Cat.Ability.MendRange - 1f) return Send(i, UnitOrder.Move(Away(s, 1.5f))); return Send(i, UnitOrder.Of(OrderKind.Mend, best));
    }

    bool Surge(int i) {
        int s = mem[i]; if (v.AbilityCool[s] > 0 || v.Phase[s] == AttackPhase.Windup) return false; var A = v.Cat.Ability; float half = DetMath.Cos(A.SurgeAngle * .5f * DetMath.Pi / 180f), best = 0; var bp = Vector2.Zero;
        for (int j = 0; j < m; j++) { if (v.Gap(s, foe[j]) > A.SurgeRange - .8f) continue; var dir = DetMath.Norm(a.Pos[foe[j]] - a.Pos[s]); float val = 0; for (int k = 0; k < m; k++) { if (v.Gap(s, foe[k]) > A.SurgeRange - .5f || v.Def(foe[k]).Is(Tag.Building)) continue; if (Vector2.Dot(DetMath.Norm(a.Pos[foe[k]] - a.Pos[s]), dir) < half) continue; val += MathF.Min(v.Hp[foe[k]], A.SurgeDamage) + 8f; } if (val > best) { best = val; bp = a.Pos[foe[j]]; } }
        return best >= 60f && Send(i, UnitOrder.Of(OrderKind.Surge, -1, bp), true);
    }

    /// 冲撞时机：先等前排接上（或敌人的枪阵不在正面），挑身后聚着投手的目标，路线上不能有架好的长枪。
    bool Charge(int i) {
        int s = mem[i]; if (v.AbilityCool[s] > 0 || v.Phase[s] == AttackPhase.Windup) return false; var A = v.Cat.Ability; float best = 0; int bj = -1; bool spears = false;
        for (int j = 0; j < m; j++) if (v.Def(foe[j]).Can(Ability.Brace)) { spears = true; break; }
        for (int j = 0; j < m; j++) {
            int e = foe[j]; float g = v.Gap(s, e); if (g < A.ChargeMin || g > A.ChargeMax || v.Def(e).Is(Tag.Building)) continue; var d = v.Def(e); if (LaneBlocked(s, e)) continue;
            float val = MathF.Min(v.Hp[e], A.ChargeDamage - d.Armor) / v.Hp[e] * d.Value * .5f + d.Value * .15f; if (d.Ranged) val *= 1.7f; if (d.Can(Ability.Brace)) val *= v.Braced(e) ? .02f : .5f; val += 6f * Crowd(e, 1.6f) * (d.Ranged ? 1f : .5f); if (val > best) { best = val; bj = j; }
        }
        if (bj >= 0 && best > 14f) return Send(i, UnitOrder.Of(OrderKind.Charge, foe[bj]), true);
        // 正面只有枪阵：留在前排身后，等他们接上
        if (spears && melee > 1 && ownMeleeFront > 1.5f && gapNear[i] < 12f && v.Tick - modeSince < 90 && v.Tick - v.LastHitTick[s] > 15) { if (gapNear[i] < 9.5f) return Send(i, UnitOrder.Move(Away(s, 2f))); return Send(i, UnitOrder.Of(OrderKind.Hold)); }
        return false;
    }
    bool LaneBlocked(int s, int t) {
        var p = a.Pos[s]; var d = a.Pos[t] - p; float len = DetMath.Dist(a.Pos[t], p); var u = DetMath.Norm(d);
        for (int j = 0; j < m; j++) { int e = foe[j]; if (e == t) continue; var r = a.Pos[e] - p; float x = Vector2.Dot(r, u); if (x < 0 || x > len - .3f) continue; float y = MathF.Abs(Vector2.Dot(r, DetMath.Perp(u))); if (y < a.Radius[s] + a.Radius[e] + (v.Braced(e) ? .3f : -.15f) && (v.Braced(e) || v.Def(e).Mass > v.Cat.Ability.ChargeMassLimit)) return true; }
        return false;
    }

    /// 莲座：提前架起，站得住才架；没有目标或被贴身才收。没有这项技巧时，敌人进到平射距离才想起来架。
    bool Deploy(int i) {
        int s = mem[i]; if (v.Deployed[s]) return DeployedFire(i); var dw = v.Def(s).Weapon(true); if (dw == null) return false; float g = gapNear[i], lead = Skill.Has(Craft.DeployTiming) ? dw.Range - .6f + MathF.Max(0, Closing()) * v.Cat.Ability.DeploySetup : 6.5f;
        if (float.IsPositiveInfinity(g) || g > lead) { if (m > 0 && Skill.Has(Craft.Rows) && melee > 1 && gapNear[i] < ownMeleeFront + 2f && v.Tick - modeSince < 100) return Send(i, UnitOrder.Of(OrderKind.Hold)); return false; }
        if (Skill.Has(Craft.DeployTiming)) { int close = 0; for (int j = 0; j < m; j++) if (fArmed[j] && v.Gap(s, foe[j]) < dw.MinRange + 1f) close++; if (close > 0 && melee == 0 && close >= m / 2 + 1) return false; if (W.Flood.SecondsLeft(a.Move[s], a.Pos[s]) < 12f) return false; }
        return Send(i, UnitOrder.Of(OrderKind.Deploy), true);
    }
    bool DeployedFire(int i) {
        int s = mem[i]; if (v.DeployLeft[s] > 0) { done[i] = true; return true; } var w = v.Weapon(s); float best = 0; int bt = -1; bool any = false;
        for (int j = 0; j < m; j++) { int e = foe[j]; float g = v.Gap(s, e); if (g < w.MinRange) continue; if (g < w.Range + 4f) any = true; if (g > w.Range) continue; float left = v.Hp[e] - fPlan[j]; if (left <= 0 && Skill.Has(Craft.NoOverkill)) continue; float d = v.DamageOf(s, e); float sc = MathF.Min(d, MathF.Max(1f, left)) * (1f + .4f * Crowd(e, w.SplashRadius)) * (v.Target[s] == e ? 1.2f : 1f) * (fArmed[j] ? 1f : .3f); if (sc > best) { best = sc; bt = e; } }
        if (v.Phase[s] == AttackPhase.Windup) { done[i] = true; return true; }
        if (bt >= 0) { if (Skill.Has(Craft.Focus)) { for (int j = 0; j < m; j++) if (foe[j] == bt) fPlan[j] += v.DamageOf(s, bt); return Send(i, UnitOrder.Attack(bt, a.Pos[s], true)); } return Send(i, UnitOrder.Of(OrderKind.Hold)); }
        if (!any && v.Tick - modeSince > 40 || gapNear[i] < 1.2f && incoming[i] > 0 && !any) return Send(i, UnitOrder.Of(OrderKind.Undeploy)); return Send(i, UnitOrder.Of(OrderKind.Hold));
    }

    // ───────────── 被淹前自救 ─────────────
    void Rescue() {
        if (v.Tide == null) return; for (int i = 0; i < n; i++) { int s = mem[i]; if (v.Retreating[s]) continue; float margin = v.Deployed[s] ? 5f : a.Move[s] == MoveClass.Heavy ? 4f : 2f; if (!W.Flood.MustLeave(s, margin, out var dry)) continue; if (v.Deployed[s] || v.DeployLeft[s] > 0) { Send(i, UnitOrder.Of(OrderKind.Undeploy), true); done[i] = true; continue; } Send(i, UnitOrder.Move(dry), true); done[i] = true; }
    }

    // ───────────── 撤离 ─────────────
    /// 多数时候全员一起按撤退令最好（加速三成、受击减半）。只有追兵比我方值钱的单位还快时，才留下最结实的前排断后。
    void PlanWithdraw() {
        for (int i = 0; i < n; i++) { ref var q = ref W.Memo[mem[i]]; q.Guard = q.Flanker = q.Pulled = false; } if (!Skill.Has(Craft.Rearguard) || n < 5) return;
        float slow = 1e9f, chase = 0, total = 0, need = 0; for (int i = 0; i < n; i++) { total += v.Def(mem[i]).Value; if (!v.Def(mem[i]).Melee) slow = MathF.Min(slow, a.MaxSpeed[mem[i]] * v.Cat.Rules.RetreatSpeed); }
        if (slow > 1e8f) return; for (int j = 0; j < m; j++) if (fArmed[j] && fSpeed[j] * .85f > slow) { chase += v.Def(foe[j]).Value; } if (chase < 60f) return; need = MathF.Min(total * .35f, chase * .8f);
        for (int rounds = 0; rounds < n && need > 0; rounds++) { int bi = -1; float bs = 0; for (int i = 0; i < n; i++) { int s = mem[i]; var u = v.Def(s); if (!u.Melee || W.Memo[s].Guard) continue; float sc = v.Hp[s] / u.Value * (u.Can(Ability.Brace) ? 1.5f : 1f) / (1f + gapNear[i] * .2f); if (v.Hp[s] < v.HpMax[s] * .35f) sc *= .3f; if (sc > bs) { bs = sc; bi = i; } } if (bi < 0) break; W.Memo[mem[bi]].Guard = true; need -= v.Def(mem[bi]).Value; }
    }
    void Withdraw() {
        var home = haveHaven ? haven : Point; float far = 0; int others = 0; for (int i = 0; i < n; i++) if (!W.Memo[mem[i]].Guard) { others++; far = MathF.Max(far, 40f - MathF.Min(40f, gapNear[i])); } bool free = others == 0 || far < 30f || v.Tick - modeSince > 100;
        for (int i = 0; i < n; i++) {
            int s = mem[i]; if (done[i] && !v.Deployed[s]) continue; ref var q = ref W.Memo[s]; if (v.Retreating[s]) continue; if (v.Deployed[s]) { Send(i, UnitOrder.Of(OrderKind.Undeploy), true); continue; }
            if (q.Guard && !free && near[i] >= 0) { // 优先缠住追得上的
                int t = -1; float bs = 0; for (int j = 0; j < m; j++) { if (!fArmed[j]) continue; float sc = (fSpeed[j] + 1f) / (2f + MathF.Max(0, v.Gap(s, foe[j]))); if (sc > bs) { bs = sc; t = foe[j]; } } if (t >= 0) { if (v.Phase[s] != AttackPhase.Windup) Send(i, UnitOrder.Attack(t, a.Pos[s], true)); continue; } }
            if (DetMath.Dist(a.Pos[s], home) < 5f) { if (m > 0 && gapNear[i] < 8f) Send(i, UnitOrder.AttackMove(home)); else Send(i, UnitOrder.Of(OrderKind.Hold)); continue; }
            Send(i, haveHaven ? UnitOrder.Of(OrderKind.Retreat, -1, home) : UnitOrder.Move(home), true);
        }
    }
    bool AllHome() { if (!haveHaven) return true; for (int i = 0; i < n; i++) if (DetMath.Dist(a.Pos[mem[i]], haven) > 10f) return false; return true; }
}
