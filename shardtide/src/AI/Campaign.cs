// 战役层：分兵、集结、抢滩时间表、夹击、袭扰、防守、涨潮前撤离、争沉窑、围歼被潮水隔开的敌军、侦察。
// 只下达到小队；小队里谁站前排、打谁、何时后退，由 ISquadExecutor（58 号）决定。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

enum Op : byte { None, Assault, Kiln, Arm, Harass, Ambush }
enum St : byte { Idle, Stage, March, Approach, Fight, Return, Refuge }
struct Sq {
    public Op Op; public St St; public Vector2 Target, Center, Stage, LastPos; public int Focus, Start, StTick, LastTick, LastFocus, PathN, PathI, Depart, Cool, Dry; public SquadGoal LastGoal; public bool Dirty, Ready;
    public float Value, Speed, Wade, Spread, StartValue, Ratio, Noise, Hp; public int Count;
}
public sealed partial class AiPlayer {
    const int HomeSq = 0, MainSq = 1, ArmSq = 2, HarassSq = 3, SpecialSq = 4, ScoutSq = 6, SqN = 7, PathCap = 200;
    readonly Sq[] sq = new Sq[SqN]; readonly int[] path = new int[SqN * PathCap]; readonly int[] pathBuf = new int[PathCap]; int[] avoid; int avoidStamp;
    Vector2 baseRally, rally, threatPos; float threatValue, threatNear; int depTry, scoutTick, scoutPick, scoutTarget = -1, scoutId, lastBase = -9999, recallTick = -9999, harassSkip, ambushTick; bool scoutWorker, scoutedOnce;
    void SetupCampaign() { avoid = new int[map.N]; for (int s = 0; s < SqN; s++) sq[s] = new Sq { Wade = .4f, Speed = 3 }; baseRally = rally = home + Vector2.Normalize(enemyStart - home) * 12; scoutPick = (int)(20 * (22 + Level.Reaction * 12)); }
    public string Dump() { var t = $"{posture} rel{rel:F2} est{estEnemy:F0} intelArmy{intel.ArmyValue:F0} n{intel.N} supA{supplyArmy} threat{threatValue:F0}/{threatNear:F0} depTry{depTry} home{home} rally{baseRally}"; for (int s = 0; s <= 6; s++) if (sq[s].Count > 0) t += $"\n    队{s} {sq[s].Op}/{sq[s].St} n{sq[s].Count} 在{sq[s].Center:F0} 往{sq[s].Target:F0} 目标{sq[s].Focus} 比{sq[s].Ratio:F2} 散{sq[s].Spread:F0} 令{sq[s].LastGoal}@{sq[s].LastPos:F0} 冷{(sq[s].Cool - now) / 20} 发{(sq[s].Depart - now) / 20}"; return t; }
    static float WadeOf(MoveClass m) => m switch { MoveClass.Heavy => 0f, MoveClass.Light => .4f, _ => 99f };

    void CampaignTick() {
        ScanSquads(); Threats(); PickRally();
        for (int s = 0; s <= SpecialSq; s++) if (sq[s].Count > 0) EvacuateCheck(s);
        StepScout(); StepMain(); if (Has(Tac.Harass)) StepHarass(); if (Has(Tac.Ambush)) StepAmbush(); StepHome();
    }
    void ScanSquads() {
        for (int s = 0; s < SqN; s++) { sq[s].Count = 0; sq[s].Value = 0; sq[s].Hp = 0; sq[s].Spread = 0; sq[s].Speed = 9; sq[s].Wade = 99; sq[s].Stage = default; }
        for (int i = 0; i < ownN; i++) { var d = Db.Units[own[i].Type]; int s = own[i].Squad; if (d.Worker && s != ScoutSq) continue; ref Sq q = ref sq[s]; q.Count++; q.Stage += own[i].Pos; q.Value += d.Value * (.35f + .65f * own[i].Hp); q.Hp += own[i].Hp; q.Speed = MathF.Min(q.Speed, d.Speed); q.Wade = MathF.Min(q.Wade, WadeOf(d.Move)); }
        for (int s = 0; s < SqN; s++) { ref Sq q = ref sq[s]; if (q.Count == 0) continue; var mean = q.Stage / q.Count; float bd = 1e9f; var near = mean; for (int i = 0; i < ownN; i++) if (own[i].Squad == s && (s == ScoutSq || !Db.Units[own[i].Type].Worker)) { float d = Vector2.DistanceSquared(own[i].Pos, mean); if (d < bd) { bd = d; near = own[i].Pos; } }
            Vector2 c = default; int n = 0; float sp = 0; for (int i = 0; i < ownN; i++) if (own[i].Squad == s && (s == ScoutSq || !Db.Units[own[i].Type].Worker)) { float d = Vector2.Distance(own[i].Pos, near); sp += MathF.Min(40, d); if (d < 18) { c += own[i].Pos; n++; } } q.Center = n > 0 ? c / n : near; q.Spread = sp / q.Count; q.Hp /= q.Count; }
    }
    int Collect(int s) { int n = 0; for (int i = 0; i < ownN && n < 200; i++) if (own[i].Squad == s && !Db.Units[own[i].Type].Worker) ids[n++] = own[i].Id; return n; }
    /// 同样的命令不重复下；只有目标明显改变、有新兵加入，或部队停在半路时才补一次。
    void Order(int s, SquadGoal g, Vector2 pos, int focus = 0, float leash = 8, int deadline = int.MaxValue, Prio p = Prio.Fight) {
        ref Sq q = ref sq[s]; if (q.Count == 0) return; bool same = g == q.LastGoal && focus == q.LastFocus && Vector2.DistanceSquared(pos, q.LastPos) < 12; int gap = (int)(100 + 20 * Level.Glance);
        if (same && !q.Dirty && (now - q.LastTick < gap || Vector2.DistanceSquared(q.Center, pos) < 49 && q.Spread < 7)) return; if (q.Dirty && same && now - q.LastTick < 60) return;
        int n = Collect(s); if (n == 0) return; q.LastGoal = g; q.LastPos = pos; q.LastFocus = focus; q.LastTick = now; q.Dirty = false; cq.Add(now, p, 1000 + s, new SquadOrder { Squad = s, Goal = g, Pos = pos, Focus = focus, Leash = leash, Deadline = deadline }, ids.AsSpan(0, n));
    }
    /// 小队附近的胜算：我方该处所有部队对上情报板里该处的敌军，计入高差、误差与学到的修正。
    float FightRatio(Vector2 p, float r, out float enemyVal, out Vector2 enemyC, float noise = 0) {
        Array.Clear(myForce); Array.Clear(enForce); float hm = 0, he = 0; int nm = 0, ne = 0; for (int i = 0; i < ownN; i++) { var d = Db.Units[own[i].Type]; if (d.Worker || Vector2.DistanceSquared(own[i].Pos, p) > r * r) continue; myForce[own[i].Type] += .4f + .6f * own[i].Hp; hm += map.Ground[map.Of(own[i].Pos)]; nm++; }
        for (int b = 0; b < bN; b++) if (Db.Buildings[bs[b].Type].Weapons.Length > 0 && bs[b].Progress >= 1 && Vector2.DistanceSquared(bs[b].Pos, p) < (r + 2) * (r + 2)) myForce[Db.U + bs[b].Type]++;
        enemyVal = intel.Gather(p, r + 4, enForce, true); enemyC = p; if (enemyVal <= 0) return 9; Vector2 c = default; float w = 0;
        for (int i = 0; i < intel.N; i++) { ref Seen s = ref intel.A[i]; if (s.IsBuilding || s.PosConf < .25f || Db.Units[s.Type].Worker || Vector2.DistanceSquared(s.Pos, p) > (r + 4) * (r + 4)) continue; c += s.Pos * s.PosConf; w += s.PosConf; he += map.Ground[map.Of(s.Pos)]; ne++; }
        if (w > 0) enemyC = c / w; float k = 1; if (nm > 0 && ne > 0) { float dh = hm / nm - he / ne; k = dh > .8f ? 1.12f : dh < -.8f ? .89f : 1; } return Db.Ratio(myForce, enForce) * k * bias * (1 + noise);
    }
    void Threats() {
        threatValue = threatNear = 0; Vector2 c = default; float w = 0; int visArmy = 0; for (int i = 0; i < intel.N; i++) {
            ref Seen s = ref intel.A[i]; if (s.IsBuilding || !s.Visible && now - s.Tick > 60) continue; var u = Db.Units[s.Type]; if (u.Worker) continue; visArmy++; bool near = false, core = false;
            for (int b = 0; b < bN; b++) { float d = Vector2.DistanceSquared(bs[b].Pos, s.Pos); if (d < 15 * 15) { near = true; if (Vector2.DistanceSquared(s.Pos, home) < 26 * 26) { core = true; break; } } }
            if (!near) for (int k = 0; k < siteN; k++) if (sites[k].Assigned > 0 && Vector2.DistanceSquared(sites[k].Pos, s.Pos) < 81) { near = true; break; }
            if (!near) continue; threatValue += u.Value; if (core) threatNear += u.Value; c += s.Pos * u.Value; w += u.Value; }
        if (w > 0) threatPos = c / w;
    }
    void PickRally() {
        if (now - lastBase > 1200) {   // 通往对方的大路上，最靠外而又永远淹不到的地方
            lastBase = now; int er = map.Of(enemyStart); if (map.Route(homeR, er, 3, 99, sec, null, 0) < TideMap.Never) { int n = map.Path(er, pathBuf); float top = 0; for (int i = 0; i < 480; i += 10) top = MathF.Max(top, map.LevelAt(sec + i)); int best = -1; for (int i = 0; i < Math.Min(n, 9); i++) if (map.Ground[pathBuf[i]] > top) best = i; if (best >= 0) baseRally = map.Mid[pathBuf[Math.Max(1, best)]]; } }
        rally = baseRally; if (threatNear > 0) return; bool shore = !openingDone && Cfg.Openings[OpeningIndex].Shore; if (!Has(Tac.Cover) && !shore || sq[HomeSq].Count < 3 || rel < .55f && !shore) return;
        Vector2 c = default; float w = 0; for (int i = 0; i < siteN; i++) { ref Site s = ref sites[i]; if (s.Kind == NodeKind.UplandPit || s.OpenIn > 0 || Vector2.DistanceSquared(s.Pos, home) > 80 * 80) continue; float k = s.Assigned + (shore && s.Kind == NodeKind.FlatPit && s.Travel < 30 ? .5f : 0); if (map.FloodIn[s.Region] < 30 && s.Kind != NodeKind.Glaze) k = 0; c += s.Pos * k; w += k; }
        if (w < 1.5f) return; c /= w; var p = c + Vector2.Normalize(enemyStart - c) * 7; int r = map.Of(p); if (map.Pass[r] && map.FloodIn[r] > 30 + Level.TideMargin && homeEta[r] < 60) rally = map.Mid[r];
    }
    /// 涨潮前撤离。撤得动的最晚时刻 = 淹没时刻 − 走到高处的时间 − 预留。预留随难度变化，低档会撤晚。
    void EvacuateCheck(int s) {
        ref Sq q = ref sq[s]; if (!Has(Tac.Evacuate) || q.Wade > 5) return; int r = map.Of(q.Center); float flood = map.FloodIn[r]; if (flood > 60) return; if (flood <= 0 && map.LevelAt(sec + 1) < map.LevelAt(sec) && map.DryIn[r] < 25) return;   // 正在退潮，水马上就要走了，不必折返
        int ref_ = map.Refuge(r, MathF.Min(q.Speed, 3.5f), MathF.Max(.3f, q.Wade), sec, 60, s == HomeSq || q.St == St.Return ? home : q.Op == Op.Assault && q.Ratio > 1.4f ? q.Target : home, .45f, threat); if (ref_ < 0) return; float t = map.TimeTo(ref_);
        if (flood - t > Level.TideMargin + Level.Reaction + q.Spread * .3f) return; q.Dry = ref_; if (q.St != St.Refuge) { if (s != HomeSq || flood > 3) Log.Add(now, LogKind.Evacuate, q.Center, s, 0, flood); q.St = St.Refuge; q.StTick = now; }
        Order(s, SquadGoal.Evacuate, map.Mid[ref_], 0, 0, now + (int)(flood * 20), Prio.Save);
    }
    bool InRefuge(int s) {   // 退到高处后先守着；路重新通了再归队
        ref Sq q = ref sq[s]; if (q.St != St.Refuge) return false; int r = map.Of(q.Center); if (now - q.StTick < 100 || map.FloodIn[r] < 60 && now - q.StTick < 900) return true;
        float ratio = FightRatio(q.Center, 15, out float ev, out var ec); if (ev > 0 && ratio > .8f) { Order(s, SquadGoal.Assault, ec); return true; }
        // 已经在敌方高地上避过了潮，就从这里接着打，不必等退路
        if (q.Op is Op.Assault or Op.Arm && q.Ratio > .8f && (now / 10) % 4 == s % 4 && PickAssaultTarget(out var np, out int nf, q.Center) && map.Route(r, map.Of(np), q.Speed, q.Wade, sec, threat, 1) < TideMap.Never) { SetPath(s, map.Of(np)); q.Target = np; q.Focus = nf; q.St = St.March; q.StTick = now; q.Dirty = true; if (s == MainSq) Log.Add(now, LogKind.Assault, np, 0, 2); return false; }
        if ((now / 10) % 6 == s && map.Route(r, homeR, q.Speed, MathF.Max(.3f, q.Wade), sec, threat, 1) < TideMap.Never || now - q.StTick > 20 * 200) { if (s != HomeSq) Disband(s); q.St = St.Idle; q.Op = Op.None; return false; } return true;
    }
    void Disband(int s) { for (int i = 0; i < ownN; i++) if (own[i].Squad == s) own[i].Squad = 0; ref Sq q = ref sq[s]; q.Op = Op.None; q.St = St.Idle; q.Count = 0; sq[HomeSq].Dirty = true; cq.Cancel(1000 + s); }
    int ActiveFronts() { int n = 0; if (sq[MainSq].Op != Op.None) n++; if (sq[ArmSq].Op != Op.None) n++; if (sq[HarassSq].Op != Op.None) n++; if (sq[SpecialSq].Op != Op.None) n++; return n; }

    void StepHome() {
        ref Sq q = ref sq[HomeSq]; if (q.Count == 0) return; if (threatValue > 0) {
            float ratio = FightRatio(threatPos, 18, out float ev, out var ec); Array.Clear(myForce); for (int i = 0; i < ownN; i++) if (own[i].Squad == 0 && !Db.Units[own[i].Type].Worker) myForce[own[i].Type] += .4f + .6f * own[i].Hp; Array.Clear(enForce); intel.Gather(threatPos, 18, enForce, false); float all = Db.Ratio(myForce, enForce) * bias;
            bool stand = threatNear > 0 || !Has(Tac.FightEval) || all > .8f; if (q.St != St.Fight) { q.St = St.Fight; Log.Add(now, LogKind.Defend, threatPos, 0, 0, all); }
            if (all < 1.05f && threatNear > 250 && now - recallTick > 600 && sq[MainSq].Op != Op.None && sq[MainSq].St != St.Fight) { recallTick = now; Log.Add(now, LogKind.Recall, home); for (int s = MainSq; s <= ArmSq; s++) if (sq[s].Count > 0) { sq[s].St = St.Return; sq[s].StTick = now; } }
            if (stand) Order(HomeSq, SquadGoal.Assault, threatPos, 0, threatNear > 0 ? 20 : 10); else Order(HomeSq, SquadGoal.Hold, baseRally); return;
        }
        if (allied && now - allyHitTick < 80 && q.Count >= 4) {   // 队友家里告急，能赢就去帮一把
            float ev = intel.Gather(allyHitPos, 20, enForce, false); Array.Clear(enForce); intel.Gather(allyHitPos, 20, enForce, false); Array.Clear(myForce); for (int i = 0; i < ownN; i++) if (own[i].Squad == 0 && !Db.Units[own[i].Type].Worker) myForce[own[i].Type] += .4f + .6f * own[i].Hp;
            if ((ev > 0 && Db.Ratio(myForce, enForce) > .6f || ev <= 0 && allyHitTick > now) && map.Route(map.Of(q.Center), map.Of(allyHitPos), q.Speed, q.Wade, sec, null, 0) < 60) { if (q.St != St.Fight) Log.Add(now, LogKind.Defend, allyHitPos); q.St = St.Fight; Order(HomeSq, SquadGoal.Assault, allyHitPos, 0, 14); return; }
        }
        if (InRefuge(HomeSq)) return; q.St = St.Idle; if (Vector2.DistanceSquared(q.Center, rally) > 64 || q.Spread > 9 || q.Dirty) Order(HomeSq, SquadGoal.Regroup, rally, 0, 8, int.MaxValue, Prio.Work);
    }

    // ———— 主攻 ————
    bool PickAssaultTarget(out Vector2 pos, out int focus, Vector2 from) {
        float best = 0; pos = enemyStart; focus = 0; for (int i = 0; i < intel.N; i++) { ref Seen s = ref intel.A[i]; if (!s.IsBuilding) continue; var d = Db.Buildings[s.Type]; float w = d.Role switch { BRole.Main => 5, BRole.Barracks or BRole.Works => 4.5f, BRole.Depot => 3.2f, BRole.Age2 or BRole.Age3 or BRole.Lab => 2.6f, BRole.Tower => 1.6f, BRole.Wall or BRole.Gate => .3f, _ => 1.8f };
            float dist = Vector2.Distance(s.Pos, from); w /= 1 + dist / 45f; w /= 1 + threat[map.Of(s.Pos)] * .12f; if (many && s.Owner != foe) w *= .25f; if (w > best) { best = w; pos = s.Pos; focus = s.Id; } }
        if (focus != 0) return true; if (Vector2.Distance(from, enemyStart) > 16 && now - exploredAt[map.Of(enemyStart)] > 400) return true;
        int r = StaleRegion(from); if (r >= 0) pos = map.Mid[r]; return r >= 0;       // 一座建筑也没看见，就去最久没看过的地方找
    }
    int StaleRegion(Vector2 from) { int b = -1; float bs = 0; for (int r = 0; r < map.N; r++) { if (!map.Pass[r] || homeEta[r] >= TideMap.Never || map.FloodIn[r] < homeEta[r] + 12) continue; float st = MathF.Min(300, (now - exploredAt[r]) * .05f); if (st < 60) continue; float near = Vector2.Distance(map.Mid[r], enemyStart); float s = st * (near < 40 ? 2.6f : near < 70 ? 1.6f : 1) / (40 + Vector2.Distance(map.Mid[r], from)); if (s > bs) { bs = s; b = r; } } return b; }
    bool KilnNode(out NodeView k) { k = default; var ns = v.Nodes; for (int i = 0; i < ns.Length; i++) if (ns[i].Kind == NodeKind.SunkenKiln) { k = ns[i]; return true; } return false; }
    void SetPath(int s, int goal) { int n = map.Path(goal, pathBuf); sq[s].PathN = n; sq[s].PathI = 0; Array.Copy(pathBuf, 0, path, s * PathCap, n); }
    void Take(int from, int to, int max, bool mobileOnly, bool keepAmph) { int n = 0; for (int i = 0; i < ownN && n < max; i++) { var d = Db.Units[own[i].Type]; if (d.Worker || own[i].Squad != from) continue; if (mobileOnly && d.Speed < 4 && d.Move != MoveClass.Amphibious) continue; own[i].Squad = (sbyte)to; n++; } sq[to].Dirty = true; sq[from].Dirty = true; }
    void StepMain() {
        ref Sq q = ref sq[MainSq]; ref Sq h = ref sq[HomeSq];
        if (q.Op == Op.None) {
            if (now < q.Cool || h.Count < 3 || threatNear > armyValue * .3f || h.St == St.Refuge) return;
            // 沉窑：露出之前就动身
            if (Has(Tac.Kiln) && KilnNode(out var k)) {
                int kr = map.Of(k.Pos); float kh = v.Map.Height[v.Map.CellOf(k.Pos)], open = map.SecsBelow(kh, sec), eta = homeEta[kr] < 300 ? homeEta[kr] : Vector2.Distance(home, k.Pos) / 2.8f; float shut = map.SecsAbove(kh, sec + open + 1); float theirs = 0; for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p)) theirs = MathF.Max(theirs, v.KilnHeld(p));
                if (open < eta + 12 && shut > eta - open + 25 && (rel > (theirs > 40 ? .45f : .8f) || theirs > 90) && ActiveFronts() < Level.Fronts) { float t = map.Route(map.Of(h.Center), kr, h.Speed, h.Wade, sec + MathF.Max(0, open - eta), Has(Tac.SafeRoute) ? threat : null, 1.2f); if (t < TideMap.Never) { SetPath(MainSq, kr); Begin(MainSq, Op.Kiln, k.Pos, k.Id); q.Depart = now + (int)(MathF.Max(0, open - t) * 20); q.St = St.Stage; q.Stage = baseRally; Take(HomeSq, MainSq, 999, false, false); Log.Add(now, LogKind.Kiln, k.Pos, 0, theirs > 40 ? 1 : 0); return; } }
            }
            if (posture != Posture.Assault || ActiveFronts() >= Level.Fronts || supplyArmy < Style.FirstAttackArmy) return;
            if (!PickAssaultTarget(out var tp, out int focus, h.Center)) return; int tr = map.Of(tp);
            // 胜算：家里的兵对上估计中的敌军主力，外加目标附近的塔
            Array.Clear(myForce); Array.Clear(enForce); for (int i = 0; i < ownN; i++) if (own[i].Squad == 0 && !Db.Units[own[i].Type].Worker) myForce[own[i].Type] += own[i].Hp; float known = 0; for (int u = 0; u < Db.U; u++) if (!Db.Units[u].Worker) { enForce[u] = intel.Total[u]; known += intel.Total[u] * Db.Units[u].Value; }
            float ratio; if (known > 60) { ratio = Db.Ratio(myForce, enForce) * MathF.Min(1, known / MathF.Max(1, estEnemy)); } else ratio = rel; float stat = 0; for (int i = 0; i < intel.N; i++) if (intel.A[i].IsBuilding && Db.Buildings[intel.A[i].Type].Weapons.Length > 0 && Vector2.DistanceSquared(intel.A[i].Pos, tp) < 200) stat += 150; ratio *= h.Value / (h.Value + stat * .8f); ratio *= bias * (1 + (rng.Float() - .5f) * 2 * Level.FightNoise);
            float need = Style.AttackRatio * (v.SupplyUsed > Db.MaxSupply * .85f ? .75f : 1); if (Has(Tac.FightEval) && ratio < need) { q.Cool = now + 100; return; }
            float dep = 0, eta2;
            if (Has(Tac.TideWindow)) {   // 每半秒只试一个出发时刻，把搜索摊开；找到最早走得通、到了还来得及打的那一个
                dep = depTry * 10; eta2 = map.Route(map.Of(h.Center), tr, h.Speed, h.Wade, sec + dep, Has(Tac.SafeRoute) ? threat : null, 1.4f - Style.Risk); bool ok = eta2 < TideMap.Never; float at = sec + dep + eta2;
                if (ok && map.Ground[tr] < 3f) { float close = map.SecsAbove(map.Ground[tr], at); if (close < 35) ok = false; } else if (ok && ratio < 1.5f + (1 - Style.Risk) * .4f) { float back = map.Route(tr, map.Of(baseRally), h.Speed, h.Wade, at + 30, null, 0); if (back >= TideMap.Never) ok = false; else { map.Route(map.Of(h.Center), tr, h.Speed, h.Wade, sec + dep, Has(Tac.SafeRoute) ? threat : null, 1.4f - Style.Risk); } }
                if (!ok) { if (++depTry > 20) { depTry = 0; q.Cool = now + 200; Log.Add(now, LogKind.WaitTide, tp, 0, 0, 200); } return; }
            } else { eta2 = map.Route(map.Of(h.Center), tr, h.Speed, 99, sec, null, 0); }
            depTry = 0; SetPath(MainSq, tr); Begin(MainSq, Op.Assault, tp, focus); q.Ratio = ratio; q.Depart = now + (int)(dep * 20); q.St = dep > 3 ? St.Stage : St.March;
            q.Stage = baseRally; if (dep > 3) { float lv = map.LevelAt(sec); for (int i = 0; i < q.PathN; i++) { int r = path[MainSq * PathCap + i]; if (map.Ground[r] <= lv + .1f || map.FloodIn[r] < dep + 5) break; q.Stage = map.Mid[r]; } }
            Take(HomeSq, MainSq, 999, false, false); Log.Add(now, LogKind.Assault, tp, 0, dep > 3 ? 1 : 0, ratio);
            // 夹击：兵力够分、战线数允许时，第二支走一条避开第一条的路
            if (Has(Tac.Pincer) && Level.Fronts >= 3 && h.Count >= 14 && ratio > need * 1.15f && Style.Harass > .7f) { avoidStamp++; for (int i = 0; i < q.PathN; i++) for (int k2 = 0; k2 < 9; k2++) { int r = path[MainSq * PathCap + i], x = r % map.W + k2 % 3 - 1, y = r / map.W + k2 / 3 - 1; if ((uint)x < (uint)map.W && (uint)y < (uint)map.H) avoid[y * map.W + x] = avoidStamp; }
                float t2 = map.Route(map.Of(h.Center), tr, h.Speed, h.Wade, sec + dep, threat, .5f, avoid, avoidStamp); if (t2 < TideMap.Never && t2 < eta2 * 1.7f + 10) { SetPath(ArmSq, tr); int same = 0; for (int i = 0; i < sq[ArmSq].PathN; i++) if (avoid[path[ArmSq * PathCap + i]] == avoidStamp) same++; if (same < sq[ArmSq].PathN * .6f) { Begin(ArmSq, Op.Arm, tp, focus); Take(MainSq, ArmSq, h.Count * 2 / 5, false, false); ref Sq a = ref sq[ArmSq]; a.St = St.Stage; a.Stage = q.Stage; float lag = eta2 - t2; a.Depart = q.Depart + (int)(MathF.Max(0, lag) * 20); q.Depart += (int)(MathF.Max(0, -lag) * 20); if (q.St == St.March && q.Depart > now) q.St = St.Stage; Log.Add(now, LogKind.Pincer, tp); } } }
            return;
        }
        if (q.Count == 0) { q.Op = Op.None; q.St = St.Idle; q.Cool = now + 900; if (sq[ArmSq].Op != Op.None && sq[ArmSq].Count > 0) { sq[ArmSq].St = St.Return; sq[ArmSq].StTick = now; } }
        else StepAttack(MainSq);
        if (sq[ArmSq].Op != Op.None) { if (sq[ArmSq].Count == 0) { sq[ArmSq].Op = Op.None; sq[ArmSq].St = St.Idle; } else StepAttack(ArmSq); }
        // 援军：前队打得动时把家里新出的兵送上去，打不动就留着
        if (q.Op == Op.Assault && q.St == St.Fight && h.Count >= 5 && threatValue == 0 && q.Ratio > .9f && now % 160 < 10 && Has(Tac.Regroup) && map.Route(map.Of(h.Center), map.Of(q.Center), h.Speed, h.Wade, sec, threat, 1) < TideMap.Never) { Take(HomeSq, MainSq, 999, false, false); Log.Add(now, LogKind.Assault, q.Target, 0, 2); }
    }
    void Begin(int s, Op op, Vector2 target, int focus) { ref Sq q = ref sq[s]; q.Op = op; q.Target = target; q.Focus = focus; q.Start = now; q.StTick = now; q.StartValue = 0; q.Ratio = 1; q.Dirty = true; q.Ready = false; q.Noise = (rng.Float() - .5f) * 2 * Level.FightNoise; }
    void GoHome(int s, int why, float ratio, int cool) { ref Sq q = ref sq[s]; if (q.St == St.Return) return; Log.Add(now, LogKind.Retreat, q.Center, 0, why, ratio); q.St = St.Return; q.StTick = now; q.Cool = now + cool; }
    void StepAttack(int s) {
        ref Sq q = ref sq[s]; if (InRefuge(s)) return; if (q.StartValue < q.Value) q.StartValue = q.Value; int r = map.Of(q.Center); float dist = Vector2.Distance(q.Center, q.Target); bool arm = q.Op == Op.Arm;
        if (q.St == St.Return) { bool wet = map.Route(r, map.Of(baseRally), q.Speed, MathF.Max(.3f, q.Wade), sec, threat, 1) >= TideMap.Never; if (wet && Has(Tac.Evacuate)) { int d = map.Refuge(r, q.Speed, .3f, sec, 60, home, .5f, threat); if (d >= 0) { q.Dry = d; q.St = St.Refuge; q.StTick = now; Order(s, SquadGoal.Evacuate, map.Mid[d], 0, 0, int.MaxValue, Prio.Save); return; } } Order(s, SquadGoal.Retreat, baseRally, 0, 0, int.MaxValue, Prio.Save); if (Vector2.DistanceSquared(q.Center, baseRally) < 200 || Vector2.DistanceSquared(q.Center, home) < 200 || now - q.StTick > 900) Disband(s); return; }
        float ratio = FightRatio(q.Center, 16, out float ev, out var ec, q.Noise); if (ev > 0) q.Ratio = ratio; float bold = q.Op == Op.Kiln ? .12f : 0;
        if (Has(Tac.FightEval)) { if (ev > 120 && ratio < Style.RetreatRatio - bold && q.St != St.Stage) { GoHome(s, 0, ratio, 900); if (arm || sq[ArmSq].Op != Op.None && sq[ArmSq].Count > 0) { int o = arm ? MainSq : ArmSq; if (sq[o].Ratio < 1.2f) GoHome(o, 0, sq[o].Ratio, 900); } return; } }
        else if (q.Value < q.StartValue * .3f && now - q.Start > 600) { GoHome(s, 0, ratio, 1200); return; }
        // 滩上久战不下而退路将断
        if (Has(Tac.TideWindow) && q.St == St.Fight && ratio < 1.6f && ev > 0 && map.Ground[r] >= 2.9f && (now / 10) % 8 == s) { float back = map.Route(r, map.Of(baseRally), q.Speed, q.Wade, sec + 10 + Level.TideMargin, null, 0); if (back >= TideMap.Never && map.LevelAt(sec) < 1 && ratio < 1.25f + (1 - Style.Risk) * .5f) { GoHome(s, 1, ratio, 600); return; } }
        switch (q.St) {
            case St.Stage: Order(s, SquadGoal.Regroup, q.Stage == default ? baseRally : q.Stage); if (now >= q.Depart) { q.St = St.March; q.StTick = now; } if (ev > 0 && ratio > 1) Order(s, SquadGoal.Assault, ec); break;
            case St.March: {
                if (ev > 60 && ratio >= 1 && Vector2.Distance(ec, q.Center) < 18) { Order(s, SquadGoal.Assault, ec, 0, 12); break; }
                if (dist < 24 || q.PathI >= q.PathN && dist < 34) { q.St = Has(Tac.Regroup) ? St.Approach : St.Fight; q.StTick = now; break; } if (now - q.StTick > 20 * 150) { GoHome(s, 1, ratio, 400); break; }
                Vector2 p = q.Target; if (Has(Tac.SafeRoute) && q.PathN > 0) { int b = s * PathCap; float bd = 1e9f; for (int i = q.PathI; i < Math.Min(q.PathN, q.PathI + 12); i++) { float d = Vector2.DistanceSquared(map.Mid[path[b + i]], q.Center); if (d < bd) { bd = d; q.PathI = i; } } int w = (q.PathI + 7) / 7 * 7; if (w < q.PathN - 3) p = map.Mid[path[b + w]]; } Order(s, SquadGoal.March, p); break; }
            case St.Approach: { ref Sq o = ref sq[arm ? MainSq : ArmSq]; bool pair = o.Op is Op.Arm or Op.Assault && o.Count > 0 && o.St is St.March or St.Approach or St.Stage; q.Ready = q.Spread < 7 || now - q.StTick > 160; bool wait = pair && !(o.St == St.Approach && o.Ready) && now - q.StTick < 320 && ev < 200; if (q.Ready && !wait || ev > 200 && now - q.StTick > 40) { q.St = St.Fight; q.StTick = now; } else Order(s, SquadGoal.Regroup, q.StTick == now - 10 || q.LastGoal != SquadGoal.Regroup ? q.Center : q.LastPos); break; }
            case St.Fight:
                if (q.Op == Op.Kiln) { Order(s, SquadGoal.Hold, ev > 0 && Vector2.Distance(ec, q.Target) < 16 ? ec : q.Target, 0, 9); if (now - q.StTick > 20 * 400) GoHome(s, 1, ratio, 200); break; }
                if (ev > 60 && Vector2.Distance(ec, q.Center) < 20) { Order(s, SquadGoal.Assault, ec, 0, 14); break; }
                int f = intel.Find(q.Focus); if (q.Focus != 0 && f >= 0 && dist < 60) { Order(s, SquadGoal.Assault, q.Target, q.Focus, 10); break; }
                if (dist > 12 && q.Focus == 0 && now - exploredAt[map.Of(q.Target)] > 60) { Order(s, SquadGoal.Assault, q.Target); break; }
                if (PickAssaultTarget(out var np, out int nf, q.Center) && map.Route(r, map.Of(np), q.Speed, Has(Tac.TideWindow) ? q.Wade : 99, sec, threat, 1) < TideMap.Never) { bool far = Vector2.Distance(np, q.Center) > 40; if (!arm) Log.Add(now, LogKind.Victory, q.Center); q.Target = np; q.Focus = nf; SetPath(s, map.Of(np)); if (far) { q.St = St.March; q.StTick = now; } } else if (now - q.StTick > 300) GoHome(s, 1, ratio, 200); break;
        }
    }
    // ———— 袭扰 ————
    void StepHarass() {
        ref Sq q = ref sq[HarassSq]; if (q.Op == Op.None) {
            if (now < q.Cool || sec < 80 || threatNear > 0 || ActiveFronts() >= Level.Fronts || now % 40 >= 10) return; int mob = 0, any = 0; for (int i = 0; i < ownN; i++) if (own[i].Squad == 0) { var d = Db.Units[own[i].Type]; if (d.Worker) continue; any++; if (d.Speed >= 4 || d.Move == MoveClass.Amphibious) mob++; } bool useMob = mob >= 3; if (!useMob && any < 9 || util[1] < .25f + rng.Float() * .3f) { q.Cool = now + 160; return; }
            int b = -1; float bs = .2f; for (int i = 0; i < intel.N; i++) { ref Seen s = ref intel.A[i]; if (s.IsBuilding ? Db.Buildings[s.Type].Role != BRole.Depot : !Db.Units[s.Type].Worker) continue; int r = map.Of(s.Pos); float d = Vector2.Distance(s.Pos, home), w = (s.IsBuilding ? 1.2f : 1f) * (now - s.Tick < 1200 || s.IsBuilding ? 1 : .4f) / (1 + threat[r] * .7f) / (1 + d / 80); if (!useMob && map.FloodIn[r] < d / 3 + 25) w = 0; if (w > bs) { bs = w; b = i; } }
            if (b < 0) { q.Cool = now + 200; return; } int tr = map.Of(intel.A[b].Pos); float t = map.Route(map.Of(sq[HomeSq].Center), tr, useMob ? 5 : 3.2f, useMob ? 99 : .3f, sec, threat, 3); if (t >= TideMap.Never) { q.Cool = now + 200; return; }
            Begin(HarassSq, Op.Harass, intel.A[b].Pos, 0); SetPath(HarassSq, tr); Take(HomeSq, HarassSq, useMob ? 6 : 4, useMob, false); q.St = St.March; Log.Add(now, LogKind.Harass, q.Target); return;
        }
        if (q.Count == 0) { q.Op = Op.None; q.St = St.Idle; q.Cool = now + 1200; return; } if (InRefuge(HarassSq)) return; int cr = map.Of(q.Center);
        if (q.St == St.Return) { Order(HarassSq, SquadGoal.Retreat, baseRally, 0, 0, int.MaxValue, Prio.Save); if (Vector2.DistanceSquared(q.Center, baseRally) < 300 || now - q.StTick > 800) { Disband(HarassSq); } return; }
        float ratio = FightRatio(q.Center, 11, out float ev, out _, q.Noise); if (ev > 60 && ratio < 1.05f) { GoHome(HarassSq, 0, ratio, 900); return; } if (q.St == St.Fight && now - q.StTick > 20 * 45) { GoHome(HarassSq, 2, ratio, 500); return; }
        if (q.St == St.March) { int b = HarassSq * PathCap; float bd = 1e9f; for (int i = q.PathI; i < Math.Min(q.PathN, q.PathI + 12); i++) { float d = Vector2.DistanceSquared(map.Mid[path[b + i]], q.Center); if (d < bd) { bd = d; q.PathI = i; } } int w = (q.PathI + 8) / 8 * 8; if (Vector2.Distance(q.Center, q.Target) < 14 || w >= q.PathN) { q.St = St.Fight; q.StTick = now; } else Order(HarassSq, SquadGoal.Evacuate, map.Mid[path[b + w]]); if (now - q.Start > 2400) GoHome(HarassSq, 0, ratio, 500); return; }
        int best = -1; float bw = 18 * 18; for (int i = 0; i < intel.N; i++) { ref Seen s = ref intel.A[i]; if (s.IsBuilding || !Db.Units[s.Type].Worker || !s.Visible) continue; float d = Vector2.DistanceSquared(s.Pos, q.Center); if (s.Id == q.LastFocus) d *= .4f; if (d < bw) { bw = d; best = i; } }
        if (best >= 0) Order(HarassSq, SquadGoal.Harass, intel.A[best].Pos, intel.A[best].Id, 14); else if (now - q.StTick > 160) GoHome(HarassSq, 2, ratio, 500); else Order(HarassSq, SquadGoal.Assault, q.Target);
    }
    // ———— 围歼被潮水隔开的敌军 ————
    void StepAmbush() {
        ref Sq q = ref sq[SpecialSq]; if (q.Op != Op.None) {
            if (q.Count == 0) { q.Op = Op.None; q.St = St.Idle; q.Cool = now + 600; return; } if (InRefuge(SpecialSq)) return; if (q.St == St.Return) { Order(SpecialSq, SquadGoal.Retreat, baseRally, 0, 0, int.MaxValue, Prio.Save); if (Vector2.DistanceSquared(q.Center, baseRally) < 300 || now - q.StTick > 800) Disband(SpecialSq); return; }
            float ratio = FightRatio(q.Center, 15, out float ev, out var ec); if (ev > 0 && ratio < Style.RetreatRatio + .1f || now - q.Start > 20 * 70) { GoHome(SpecialSq, ev > 0 ? 0 : 2, ratio, 600); return; } if (ev > 0) q.Target = ec; else if (Vector2.DistanceSquared(q.Center, q.Target) < 36) { GoHome(SpecialSq, 2, ratio, 300); return; } Order(SpecialSq, SquadGoal.Assault, q.Target, 0, 16); return;
        }
        if (now < q.Cool || now - ambushTick < 20 || threatNear > 0 || ActiveFronts() >= Level.Fronts || sq[HomeSq].Count < 4) return; ambushTick = now; float lv = map.LevelAt(sec + 12); if (lv < 1f) return; map.Label(lv, Db.Tide.Shallow, zoneTmp); int ez = zoneTmp[map.Of(enemyStart)];
        int b = -1; float bv = 0; for (int i = 0; i < intel.N; i++) { ref Seen s = ref intel.A[i]; if (s.IsBuilding || s.PosConf < .6f || Db.Units[s.Type].Worker || WadeOf(Db.Units[s.Type].Move) > 5) continue; int r = map.Of(s.Pos); if (zoneTmp[r] == ez && ez != 0 && threat[r] > 0) continue; if (Vector2.Distance(s.Pos, sq[HomeSq].Center) > 60) continue; if (threat[r] > bv) { bv = threat[r]; b = i; } } if (b < 0) return;
        var p = intel.A[b].Pos; int pr = map.Of(p); float t = map.Route(map.Of(sq[HomeSq].Center), pr, sq[HomeSq].Speed, sq[HomeSq].Wade, sec, null, 0); Array.Clear(myForce); Array.Clear(enForce); bool amphOnly = t > 45; int cnt = 0; for (int i = 0; i < ownN; i++) if (own[i].Squad == 0 && !Db.Units[own[i].Type].Worker && (!amphOnly || Db.Units[own[i].Type].Move == MoveClass.Amphibious)) { myForce[own[i].Type] += own[i].Hp; cnt++; } if (cnt < 3) return;
        intel.Gather(p, 16, enForce, true); if (Db.Ratio(myForce, enForce) * bias < 1.25f) return; Begin(SpecialSq, Op.Ambush, p, 0); q.St = St.Fight; for (int i = 0; i < ownN; i++) if (own[i].Squad == 0 && !Db.Units[own[i].Type].Worker && (!amphOnly || Db.Units[own[i].Type].Move == MoveClass.Amphibious)) own[i].Squad = SpecialSq; Log.Add(now, LogKind.Ambush, p);
    }
    // ———— 侦察 ————
    void StepScout() {
        if (!Has(Tac.Scout)) return; int i = scoutId != 0 ? FindOwn(scoutId) : -1; if (scoutId != 0 && i < 0) { scoutId = 0; scoutPick = now + 20 * (Has(Tac.Rescout) ? 70 : 9999); return; }
        if (i < 0) {
            if (now < scoutPick || scoutedOnce && !Has(Tac.Rescout)) return; if (scoutedOnce && now - intel.LastArmySeen < 20 * 45) { scoutPick = now + 200; return; } int b = -1; float bs = 1e9f; for (int k = 0; k < ownN; k++) { var d = Db.Units[own[k].Type]; if (own[k].Squad != 0 || own[k].Job is Job.Build) continue; if (d.Worker == scoutedOnce) continue; float c = d.Value * 2 - d.Speed * 20 + ((own[k].Flags & UnitFlags.Carrying) != 0 ? 30 : 0) + d.Supply * 20 + (1 - own[k].Hp) * 60; if (c < bs) { bs = c; b = k; } }
            if (b < 0) { scoutPick = now + 200; return; } scoutId = own[b].Id; scoutWorker = Db.Units[own[b].Type].Worker; own[b].Squad = ScoutSq; own[b].Job = Job.Scout; scoutTick = now; scoutTarget = -1; scoutedOnce = true; i = b;
        }
        if (now - scoutTick > 20 * (scoutWorker ? 130 : 100) || scoutWorker && own[i].Hp < .5f) { own[i].Squad = 0; own[i].Job = scoutWorker ? Job.Flee : Job.None; own[i].Cmd = now; ids[0] = scoutId; if (scoutWorker) cq.Add(now, Prio.Work, 80000, new AiCommand { Kind = CmdKind.Move, Pos = home }, ids.AsSpan(0, 1)); sq[0].Dirty = true; scoutId = 0; scoutPick = now + 20 * 60; return; }
        if (scoutTarget >= 0 && Vector2.DistanceSquared(own[i].Pos, map.Mid[scoutTarget]) > 64 && now - own[i].Cmd < 20 * 32 && map.FloodIn[scoutTarget] > 8) return; int t = StaleRegion(own[i].Pos); if (t < 0 || t == scoutTarget) return; scoutTarget = t; own[i].Cmd = now; ids[0] = scoutId; cq.Add(now, Prio.Work, 80000, new AiCommand { Kind = CmdKind.Move, Pos = map.Mid[t] }, ids.AsSpan(0, 1));
    }
    void IoCampaign(Ser s) {
        s.A(sq); s.A(path); s.A(avoid); s.S(ref avoidStamp); s.S(ref baseRally); s.S(ref rally); s.S(ref threatPos); s.S(ref threatValue); s.S(ref threatNear); s.S(ref depTry); s.S(ref scoutTick); s.S(ref scoutPick); s.S(ref scoutTarget); s.S(ref scoutId); s.S(ref lastBase); s.S(ref recallTick); s.S(ref ambushTick); s.S(ref scoutWorker); s.S(ref scoutedOnce);
    }
}
