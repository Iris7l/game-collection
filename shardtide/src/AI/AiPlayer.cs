// 电脑对手的入口。每名电脑一个实例，每个模拟步调用一次 Tick。
// 三层各有节拍：感知 0.25 秒，战役 0.5 秒，经济按“回头看一眼”的间隔，战略 3 秒；节拍错开，避免挤在同一步里。
using System;
using System.IO;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public enum Job : byte { None, Mine, Build, Shard, Repair, Scout, Flee }
public enum Posture : byte { Economy, Harass, Assault, Defend, Tech }
struct Own { public int Id; public short Type; public Vector2 Pos; public float Hp; public OrderKind Order; public UnitFlags Flags; public sbyte Squad; public Job Job; public int Target, Cmd, Seen; }
struct OwnB { public int Id; public short Type; public Vector2 Pos; public float Hp, Progress, QueueLeft; public short QueueType, Research; public byte QueueCount; public int Builders, Cmd, Seen; }
struct Plan { public short Type; public Vector2 Pos; public int Tick, Worker; public bool Used; }

public sealed partial class AiPlayer {
    public readonly GameDb Db; public readonly AiConfig Cfg; public readonly Difficulty Level; public readonly Personality Style; public readonly DecisionLog Log = new();
    readonly ISquadExecutor exec; Rng rng; IAiView v; int me, foe, faction, now; float sec; bool ready; public bool Resigned; TideMap map; Intel intel; readonly CommandQueue cq = new();
    const int MaxOwn = 512, MaxB = 256, MaxPlans = 24;
    Own[] own = new Own[MaxOwn], own2 = new Own[MaxOwn]; int ownN; OwnB[] bs = new OwnB[MaxB], bs2 = new OwnB[MaxB]; int bN; readonly Plan[] plans = new Plan[MaxPlans];
    readonly int[] ids = new int[MaxOwn]; readonly float[] myForce, enForce, tmpForce; readonly int[] roleCount = new int[13], roleDone = new int[13], typeCount;
    Vector2 home; int homeId, homeR; Vector2 enemyStart; int phase;
    // 影响图：敌方威胁、敌方静态防御、近期伤亡
    float[] threat, loss, homeEta; int[] zoneTmp;
    float armyValue, totalValue; int workers, supplyArmy;
    bool Has(Tac t) => (Level.Flags & t) != 0;
    public int CommandsIssued => cq.Issued; public int CommandsRejected => cq.Rejected; public Posture CurrentPosture => posture; public float ArmyValue => armyValue; public Intel Knowledge => intel;

    /// executor 传 null 时使用朴素执行者；正式接入时传 58 号的实现。
    public AiPlayer(GameDb db, AiConfig cfg, int level, string style, ulong seed, ISquadExecutor executor = null) : this(db, cfg, cfg.Levels[Math.Clamp(level, 1, cfg.Levels.Length) - 1], cfg.Style(style), seed, executor) { }
    public AiPlayer(GameDb db, AiConfig cfg, Difficulty lv, Personality st, ulong seed, ISquadExecutor executor = null) {
        Db = db; Cfg = cfg; Level = lv; Style = st; rng = new Rng(seed * 0x9E3779B97F4A7C15UL + 77); exec = executor ?? PlainSquadExecutor.Instance;
        myForce = new float[db.K]; enForce = new float[db.K]; tmpForce = new float[db.K]; typeCount = new int[db.K]; mix = new float[db.U]; score = new float[db.U]; cq.Configure(lv);
    }
    void Setup() {
        me = v.Me; faction = v.FactionOf(me); foe = -1; for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p) && foe < 0) foe = p;
        map = new TideMap(v.Map, v); intel = new Intel(Db); threat = new float[map.N]; loss = new float[map.N]; homeEta = new float[map.N]; zoneTmp = new int[map.N]; exploredAt = new int[map.N]; Array.Fill(exploredAt, -9999);
        grudge = new float[v.Players]; many = v.Players > 2; for (int p = 0; p < v.Players; p++) if (p != me && !v.IsEnemy(p)) allied = true;
        if (many) { if (!allied) { int dir = ((int)(v.StartSpots[0].X + v.StartSpots[1].Y) & 1) == 0 ? 1 : v.Players - 1; foe = (me + dir) % v.Players; } else { float bd = 1e9f; for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p)) { float d = Vector2.Distance(v.StartSpots[me], v.StartSpots[p]); if (d < bd) { bd = d; foe = p; } } } nextTarget = 20 * 150; }
        home = v.StartSpots[me]; enemyStart = v.StartSpots[foe]; homeR = map.Of(home); phase = me * 7; ready = true; PickOpening(); SetupCampaign();
    }
    /// 每个模拟步调用一次。绝大多数步只做发令，重活按节拍分散。
    public void Tick(IAiView view, IAiCommands cmds) {
        v = view; now = v.Tick; sec = now * SimConst.Dt; if (!ready) Setup(); if (Resigned) return;
        PickTarget();
        var ev = v.Events; for (int i = 0; i < ev.Length; i++) OnEvent(ev[i]);
        int t = now + phase;
        switch (t % 10) { case 0: case 5: Sense(); break; case 2: CampaignTick(); break; }
        if (t % 20 == 4) { map.Update(sec, Db.Tide.Shallow); Influence(); }
        if (t % 40 == 7 && ownN > 0) { map.Route(homeR, -1, 3.3f, .4f, sec, threat, 1.2f); for (int r = 0; r < map.N; r++) homeEta[r] = map.TimeTo(r); }
        if (now >= nextGlance) { nextGlance = now + (int)(Level.Glance * 20) ; if (Level.Lapse > 0 && rng.Float() < Level.Lapse) Log.Add(now, LogKind.Lapse); else EconomyTick(); }
        if (t % 60 == 13) StrategyTick(cmds);
        cq.Flush(v, cmds, exec, out int failed); if (failed >= 0) plans[failed].Used = false;
    }
    float[] grudge = System.Array.Empty<float>(); bool many, allied; int nextTarget, allyHitTick = -9999, allyFoe = -1; Vector2 allyHitPos;
    /// 多人局挑主攻对手：谁打过我、谁离得近、谁眼下空虚，再加一点随性。队友正在打的那一家优先。各家只看自己的情报，不会串通。
    void PickMany() {
        if (now % 20 == 0) for (int p = 0; p < grudge.Length; p++) grudge[p] *= .993f; bool gone = v.IsDefeated(foe); if (!gone && now < nextTarget) return;
        if (!gone) for (int s = MainSq; s <= SpecialSq; s++) if (sq[s].Op != Op.None && sq[s].Count > 0) return; nextTarget = now + 20 * 80; float sum = 0, far = 1; for (int p = 0; p < v.Players; p++) { sum += grudge[p]; if (v.IsEnemy(p)) far = MathF.Max(far, Vector2.Distance(home, v.StartSpots[p])); }
        int best = -1; float bs = -9; for (int p = 0; p < v.Players; p++) { if (!v.IsEnemy(p) || v.IsDefeated(p)) continue; float known = 0; for (int i = 0; i < intel.N; i++) if (intel.A[i].Owner == p && !intel.A[i].IsBuilding && !Db.Units[intel.A[i].Type].Worker) known += Db.Units[intel.A[i].Type].Value;
            float sc = grudge[p] / (200 + sum) * 1.2f + (1 - Vector2.Distance(home, v.StartSpots[p]) / far) * 1.2f + .5f * C01(1 - known / (armyValue + 200)) + (p == foe ? .25f : 0) + (allied && p == allyFoe ? .6f : 0) + rng.Float() * .45f; if (sc > bs) { bs = sc; best = p; } }
        if (best >= 0 && best != foe) { foe = best; enemyStart = v.StartSpots[foe]; lastBase = -9999; Log.Add(now, LogKind.Scouted, enemyStart, 0); }
    }
    /// 队友的信号：一起进攻就把矛头转过去，来防守就当作自家告急。
    void Heed() {
        var g = v.Signal; if (!allied || g.Tick == 0 || g.Tick == signalSeen || now - g.Tick > 20 * 5) return; signalSeen = g.Tick; if (g.Kind == 2) { allyHitTick = now + 20 * 15; allyHitPos = g.Pos; return; }
        int best = foe; float bd = 1e9f; for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p) && !v.IsDefeated(p)) { float d = Vector2.Distance(g.Pos, v.StartSpots[p]); if (d < bd) { bd = d; best = p; } } for (int i = 0; i < intel.N; i++) if (intel.A[i].IsBuilding) { float d = Vector2.Distance(g.Pos, intel.A[i].Pos); if (d < bd) { bd = d; best = intel.A[i].Owner; } }
        foe = best; enemyStart = v.StartSpots[foe]; nextTarget = now + 20 * 120; posture = Posture.Assault; postureTick = now; urged = now + 20 * 60; sq[MainSq].Cool = 0;
    }
    int signalSeen, urged = -9999;
    void PickTarget() {   // 一对一：对手战败便结束；多人局见 PickMany
        if (many) { Heed(); PickMany(); return; }
        if (!v.IsDefeated(foe)) return; float bd = 1e9f; int f = foe; for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p) && !v.IsDefeated(p)) { float d = Vector2.Distance(home, v.StartSpots[p]); if (d < bd) { bd = d; f = p; } } if (f != foe) { foe = f; enemyStart = v.StartSpots[f]; }
    }
    void OnEvent(in AiEvent e) {
        int r = map.Of(e.Pos);
        switch (e.Kind) {
            case AiEventKind.UnitLost: loss[r] += Db.Units[e.Type].Value; intel.LostValue += Db.Units[e.Type].Value; break;
            case AiEventKind.BuildingLost: loss[r] += Db.Buildings[e.Type].Value; intel.LostValue += Db.Buildings[e.Type].Value; break;
            case AiEventKind.AllyAttacked: allyHitTick = now; allyHitPos = e.Pos; if (e.Player < v.Players) allyFoe = e.Player; break;
            case AiEventKind.UnderAttack: loss[r] += 6; if (e.Player < grudge.Length) grudge[e.Player] += e.IsBuilding ? 3 : 1; lastHitTick = now; lastHitPos = e.Pos; break;
            case AiEventKind.EnemyDied: intel.Remove(e.Id); float val = e.IsBuilding ? Db.Buildings[e.Type].Value : Db.Units[e.Type].Value; intel.KilledValue += val; break;
        }
    }
    int lastHitTick = -9999, nextGlance; Vector2 lastHitPos;
    int FindOwn(int id) { int lo = 0, hi = ownN - 1; while (lo <= hi) { int m = (lo + hi) / 2; if (own[m].Id == id) return m; if (own[m].Id < id) lo = m + 1; else hi = m - 1; } return -1; }
    int FindB(int id) { int lo = 0, hi = bN - 1; while (lo <= hi) { int m = (lo + hi) / 2; if (bs[m].Id == id) return m; if (bs[m].Id < id) lo = m + 1; else hi = m - 1; } return -1; }
    void Sense() {
        var us = v.Units; int i = 0, n = 0; armyValue = 0; workers = 0; supplyArmy = 0; Array.Clear(typeCount);
        for (int j = 0; j < us.Length && n < MaxOwn; j++) {
            ref readonly UnitView q = ref us[j]; while (i < ownN && own[i].Id < q.Id) i++;
            Own o = i < ownN && own[i].Id == q.Id ? own[i] : new Own { Id = q.Id, Seen = now, Cmd = -999, Target = 0 };
            o.Type = q.Type; o.Pos = q.Pos; o.Hp = q.Hp / q.HpMax; o.Order = q.Order; o.Flags = q.Flags; own2[n++] = o; var d = Db.Units[q.Type]; typeCount[q.Type]++; if (d.Worker) workers++; else { armyValue += d.Value * (.35f + .65f * o.Hp); supplyArmy += d.Supply; }
        }
        (own, own2) = (own2, own); ownN = n; var bv = v.Buildings; i = 0; n = 0; Array.Clear(roleCount); Array.Clear(roleDone); totalValue = armyValue + workers * 50; bool homeAlive = false; int anyMain = -1;
        for (int j = 0; j < bv.Length && n < MaxB; j++) {
            ref readonly BuildingView q = ref bv[j]; while (i < bN && bs[i].Id < q.Id) i++;
            OwnB o = i < bN && bs[i].Id == q.Id ? bs[i] : new OwnB { Id = q.Id, Cmd = -999, Seen = now };
            o.Type = q.Type; o.Pos = q.Pos; o.Hp = q.Hp / q.HpMax; o.Progress = q.Progress; o.QueueLeft = q.QueueLeft; o.QueueType = q.QueueType; o.QueueCount = q.QueueCount; o.Research = q.Research; o.Builders = q.Builders; bs2[n++] = o;
            var d = Db.Buildings[q.Type]; int role = (int)d.Role; roleCount[role]++; typeCount[Db.U + q.Type]++; if (q.Progress >= 1) roleDone[role]++; totalValue += d.Value; if (d.Role == BRole.Main && q.Progress >= 1) { if (q.Id == homeId) homeAlive = true; if (anyMain < 0) anyMain = n - 1; }
            if (o.Seen == now) for (int p = 0; p < MaxPlans; p++) if (plans[p].Used && plans[p].Type == q.Type && Vector2.DistanceSquared(plans[p].Pos, q.Pos) < 9) plans[p].Used = false;
        }
        (bs, bs2) = (bs2, bs); bN = n; if (!homeAlive && anyMain >= 0) { homeId = bs[anyMain].Id; home = bs[anyMain].Pos; homeR = map.Of(home); }
        for (int p = 0; p < MaxPlans; p++) if (plans[p].Used && now - plans[p].Tick > 20 * 30) plans[p].Used = false;
        intel.Merge(v, 5);
    }
    /// 影响图：每个区域落上“造价 × 位置可信度”，按射程向四周线性递减；塔与近期伤亡另算。寻路代价读的就是它。
    void Influence() {
        intel.Summarize(now, many ? foe : -1); Array.Clear(threat); for (int r = 0; r < map.N; r++) loss[r] *= .989f;            // 约九十秒减到三成七
        for (int i = 0; i < intel.N; i++) {
            ref Seen s = ref intel.A[i]; float val; int rad = 3;
            if (s.IsBuilding) { var b = Db.Buildings[s.Type]; if (b.Weapons.Length == 0 || s.Progress < .9f) continue; val = b.Value * 1.2f; } else { var u = Db.Units[s.Type]; if (u.Worker || s.PosConf < .15f) continue; val = u.Value * s.PosConf; if (u.Range > 7) rad = 4; }
            int cr = map.Of(s.Pos), cx = cr % map.W, cy = cr / map.W; for (int y = Math.Max(0, cy - rad); y <= Math.Min(map.H - 1, cy + rad); y++) for (int x = Math.Max(0, cx - rad); x <= Math.Min(map.W - 1, cx + rad); x++) { int d = Math.Max(Math.Abs(x - cx), Math.Abs(y - cy)); threat[y * map.W + x] += val * .01f * (1f - d / (rad + 1f)); }
        }
        for (int r = 0; r < map.N; r++) { threat[r] += MathF.Min(3f, loss[r] * .004f); if (map.Pass[r] && v.Visible(v.Map.CellOf(map.Mid[r]))) exploredAt[r] = now; }
    }
    int[] exploredAt;
    // ———— 存档。读档时先用同样的参数构造，再调用 Load；Tick 的第一次调用会按当时的局面补齐地图数据 ————
    public void Save(BinaryWriter w, IAiView view) { v = view; if (!ready) Setup(); Io(new Ser(w)); }
    public void Load(BinaryReader r, IAiView view) { v = view; Setup(); Io(new Ser(r)); }
    void Io(Ser s) {
        ulong st = rng.State; s.S(ref st); rng.State = st; s.S(ref Resigned); s.S(ref foe); enemyStart = v.StartSpots[foe]; s.S(ref ownN); s.A(own, ownN); s.S(ref bN); s.A(bs, bN); s.A(plans); s.S(ref home); s.S(ref homeId); homeR = map.Of(home);
        s.A(threat); s.A(loss); s.A(homeEta); s.A(exploredAt); s.S(ref armyValue); s.S(ref totalValue); s.S(ref workers); s.S(ref supplyArmy); s.A(roleCount); s.A(roleDone); s.A(typeCount); s.S(ref lastHitTick); s.S(ref lastHitPos); s.S(ref nextGlance);
        s.A(map.FloodIn); s.A(map.DryIn); s.A(map.Zone); intel.Io(s); cq.Io(s); Log.Io(s); IoStrategy(s); IoEconomy(s); IoCampaign(s);
    }
}
