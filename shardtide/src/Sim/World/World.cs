// 世界：全部状态数组、实体的分配与回收、编号查找，以及各系统的引用。规则写在 Systems/ 里，这里不放规则。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

public struct PlayerSetup { public string Faction; public int Team; public float Income; public int Start; }
/// 外部模块的注入点。留空的一律使用自带替身。
public sealed class Services { public Func<GridMap, IPathing> Pathing; public Func<GridMap, int, ISteering> Steering; public Func<GridMap, int, ISpatial> Spatial; public Func<GridMap, int, IVision> Vision; }
/// 注入的模块若有跨步状态（例如尚未算完的流场），实现它才能保证存读档之后逐位一致。
public interface ISnapshot { void Save(System.IO.BinaryWriter w); void Load(System.IO.BinaryReader r); }

public sealed class SimConfig {
    public SimMap Map; public GameData Data; public PlayerSetup[] Players; public ulong Seed = 1; public int Capacity = 2048; public Services Services = new(); public int PathBudget = 40000;
    public TideRules Tide; public float Sight = 1; public bool Rain; public int DayTicks; public int Rule = 4;   // Rain：雨里火烧不久，泥裔不会干；DayTicks 大于零时昼夜交替，一昼夜这么多步
      // 关卡可以换一套潮水，或在夜里缩短视野
    public bool StartingForces = true, Victory = true;   // 测试与关卡可以关掉缺省开局与胜负判定
}

public sealed class World {
    public const int QueueMax = 12, BatchMax = 8;
    public readonly SimConfig Cfg; public readonly GameData Data; public readonly SimMap Src; public readonly GridMap Map; public readonly Tide Tide; public readonly Agents A;
    public readonly Ent[] E; public readonly UnitState[] U; public readonly BuildingState[] B; public readonly Production[] P; public readonly Batch[] Batches; public readonly Order[] Queue;
    public readonly PlayerState[] Players; public readonly Node[] Nodes; public int NodeCount; public readonly Shard[] Shards = new Shard[1024]; public int ShardCount; public readonly Projectile[] Proj = new Projectile[4096]; public int ProjCount;
    public int Tick, NextId = 1, WinnerTeam = -1; public bool Over; public readonly Rng Rng;
    // 每步由状态推出，不存档
    public readonly int[] Units, Blds; public int UnitCount, BldCount; public readonly byte[] SeenBy; public readonly Vector2[] Want; int[] slotOf = new int[1 << 14];
    public readonly Signal[] Signals = new Signal[8];   // 每队最近一次信号
    public IPathing Path; public ISteering Steering; public ISpatial Space; public IVision Vision; public readonly EventStream Events = new();
    internal readonly StatusSystem Status; internal readonly MoveSystem Move; internal readonly DamageSystem Damage; internal readonly CombatSystem Combat; internal readonly ProjectileSystem Projectiles; internal readonly AbilitySystem Abilities;
    internal readonly GatherSystem Gather; internal readonly BuildSystem Build; internal readonly MendSystem Mend; internal readonly ProductionSystem Produce; internal readonly ShardSystem Shard; internal readonly ObjectiveSystem Goals; internal readonly OrderSystem Orders; internal readonly MemorySystem Memory;

    public World(SimConfig c) {
        Cfg = c; Data = c.Data; Src = c.Map; int n = c.Capacity; Map = new GridMap(Src.W, Src.H); Array.Copy(Src.Height, Map.Height, Src.Height.Length); Array.Copy(Src.Terrain, Map.Terrain, Src.Terrain.Length); Rng = new Rng(c.Seed);
        A = new Agents(n); E = new Ent[n]; U = new UnitState[n]; B = new BuildingState[n]; P = new Production[n]; Batches = new Batch[n * BatchMax]; Queue = new Order[n * QueueMax]; Units = new int[n]; Blds = new int[n]; SeenBy = new byte[n]; Want = new Vector2[n];
        Players = new PlayerState[c.Players.Length];
        for (int i = 0; i < Players.Length; i++) { var s = c.Players[i]; Players[i] = new PlayerState(Data.Techs.Length, Data.UnitsJson.Count, Data.BuildingsJson.Count) { Index = i, Team = s.Team, Faction = s.Faction, Income = s.Income <= 0 ? 1 : s.Income, D = new PlayerData(Data, s.Faction) }; }
        Tide = new Tide(c.Tide ?? Data.Tide, Src, Map, Players[0].D.R.ShallowDepth); Tide.Apply(Tide.LevelAt(0)); Nodes = new Node[Src.Nodes.Count]; Rebind();
        Status = new(this); Move = new(this); Damage = new(this); Combat = new(this); Projectiles = new(this); Abilities = new(this); Gather = new(this); Build = new(this); Mend = new(this); Produce = new(this); Shard = new(this); Goals = new(this); Orders = new(this); Memory = new(this);
    }
    /// 开局布置（中立物、主窑与工人），只调用一次；读档时不调用。
    public void Begin() { Goals.Setup(); Space.Rebuild(A); Vision.Tick(A, Map); RefreshSeen(); }
    /// 推进一步（0.05 秒）。命令要在调用之前经 Commands.Execute 下达。
    public void Step() {
        if (Tick % Tide.GridEvery == 0) Tide.Apply(Tide.LevelAt(Tick)); var before = Tide.PhaseAt(Math.Max(0, Tick - 1), out _); var phase = Tide.PhaseAt(Tick, out _); if (Tick > 0 && phase != before) Events.Add(Ev.TidePhase, 255, Tide.RoundOf(Tick), default, (int)phase);
        Daylight(); Status.Tick(); Space.Rebuild(A); Path.Tick(Cfg.PathBudget); Combat.Tick(); Orders.Tick(); Steering.Step(A, Want, Map, Space, SimConst.Dt); Orders.AfterSteering(); Projectiles.Tick(); Damage.Flush(); Goals.Reap();
        Mend.Tick(); Produce.Tick(); Build.Tick(); Shard.Tick(); Goals.Tick(); Vision.Tick(A, Map); RefreshSeen(); Memory.Tick(); Move.Tick(); Tick++;
    }
    /// 全状态校验和（FNV）。结构体没有填充字节，直接按原始内存计算。
    /// 撤走某一方的全部单位与建筑，不留碎片（关卡布置用）。
    public void Clear(int player) { for (int s = 0; s < A.Count; s++) if (A.Alive[s] && E[s].Player == player) Free(s); RefreshLists(); Build.Supply(); }
    /// 占住沉窑所需的步数。十八分钟以后逐渐缩短，三十二分钟时只需三成半，免得僵局拖长。
    public int HoldNeed { get { float m = Tick * SimConst.Dt / 60; return (int)((Players.Length > 2 ? 1.4f : 1) * Players[0].D.R.KilnHoldTicks * Math.Clamp(1 - (m - 18) / 14 * .65f, .35f, 1)); } }
    public void Learn(int player, string tech) { foreach (var t in Data.Techs) if (t.Id == tech) Build.Grant(player, t.Index); }
    public void Resupply() => Build.Supply();
    /// 关卡脚本宣布胜负。
    public void Finish(int team) { if (Over) return; Over = true; WinnerTeam = team; Events.Add(Ev.GameOver, 255, team, default); }
    public ulong Checksum() {
        ulong h = 1469598103934665603UL; void Raw(ReadOnlySpan<byte> b) { int i = 0; for (; i + 8 <= b.Length; i += 8) { h ^= BitConverter.ToUInt64(b.Slice(i, 8)); h *= 1099511628211UL; } for (; i < b.Length; i++) { h ^= b[i]; h *= 1099511628211UL; } }
        void Arr<T>(T[] a, int n) where T : unmanaged => Raw(System.Runtime.InteropServices.MemoryMarshal.AsBytes(new ReadOnlySpan<T>(a, 0, n)));
        int c = A.Count; Arr(E, c); Arr(U, c); Arr(B, c); Arr(P, c); Arr(Batches, c * BatchMax); Arr(Queue, c * QueueMax); Arr(A.Pos, c); Arr(A.Vel, c); Arr(A.Facing, c); Arr(Nodes, NodeCount); Arr(Shards, ShardCount); Arr(Proj, ProjCount);
        foreach (var p in Players) { h ^= (ulong)BitConverter.SingleToInt32Bits(p.Clay) * 31 + (ulong)BitConverter.SingleToInt32Bits(p.Glaze); h *= 1099511628211UL; Arr(p.Tech, p.Tech.Length); } h ^= Rng.State + (ulong)Tick * 77 + (ulong)NextId; return h * 1099511628211UL;
    }
    void Rebind() {
        var s = Cfg.Services; int n = Cfg.Capacity; if (s.Pathing == null || s.Steering == null || s.Spatial == null || s.Vision == null) throw new InvalidOperationException("Services 四项都必须注入（见 Host/Modules.cs）");
        Path = s.Pathing(Map); Steering = s.Steering(Map, n); Space = s.Spatial(Map, n); Vision = s.Vision(Map, Players.Length);
    }

    // ---- 查询 ----
    /// 每个单位交给避让模块的标记（与 SteerFlag 同值）：1 撤退 2 同伴可以穿过 16 被同伴堵久了可以挤过去。
    public byte[] SteerBits; public Func<Vector2, Vector2, MoveClass, float, Vector2> ReachFn;
    public Vector2 Reach(int s, Vector2 goal) => ReachFn != null ? ReachFn(A.Pos[s], goal, A.Move[s], A.Radius[s]) : Path.NearestReachable(A.Pos[s], goal, A.Move[s]);
    public bool NodeAt(int x, int y) { for (int i = 0; i < NodeCount; i++) if (x >= Nodes[i].X && x < Nodes[i].X + Nodes[i].W && y >= Nodes[i].Y && y < Nodes[i].Y + Nodes[i].H) return true; return false; }
    /// 沿现有流场还剩多远，供自检。
    readonly int[] sealTag = new int[64 * 64], sealQ = new int[64 * 64];
    /// 在这里盖一座建筑，会不会把附近的路堵死。margin 为 1 时，要求旁边至少还留得下两格宽的路。
    public bool Seals(GridMap m, int x, int y, int w, int h, int margin) {
        const int R = 13; x -= margin; y -= margin; w += margin * 2; h += margin * 2; int x0 = x - R, y0 = y - R, n = w + R * 2, k = h + R * 2; if (n > 64 || k > 64) return false; Array.Clear(sealTag, 0, n * k); int tag = 0; Span<int> big = stackalloc int[8]; int bigs = 0;
        bool Open(int i, int j, bool blocked) { if (i < 0 || j < 0 || i >= n || j >= k) return false; int gx = x0 + i, gy = y0 + j; if (!m.In(gx, gy)) return false; if (blocked && gx >= x && gy >= y && gx < x + w && gy < y + h) return false; int c = gy * m.W + gx; return m.Occupied[c] == 0 && !Src.Solid[c]; }
        int Fill(int s, bool blocked, int t) { int a = 0, b = 0; sealQ[b++] = s; sealTag[s] = t; while (a < b) { int c = sealQ[a++], i = c % n, j = c / n; for (int q = 0; q < 4; q++) { int u = i + (q == 0 ? 1 : q == 1 ? -1 : 0), v = j + (q == 2 ? 1 : q == 3 ? -1 : 0); if (!Open(u, v, blocked)) continue; int z = v * n + u; if (sealTag[z] == t || blocked && sealTag[z] != 0) continue; sealTag[z] = t; sealQ[b++] = z; } } return b; }
        for (int j = R - 1; j <= R + h; j++) for (int i = R - 1; i <= R + w; i++) { if (j != R - 1 && j != R + h && i != R - 1 && i != R + w) continue; if (!Open(i, j, true) || sealTag[j * n + i] != 0) continue; if (Fill(j * n + i, true, ++tag) >= 30 && bigs < 8) big[bigs++] = j * n + i; }
        for (int q = 1; q < bigs; q++) { Fill(big[0], false, 1000 + q); if (sealTag[big[q]] == 1000 + q) return true; } return false;
    }
    public float MoveFlow(int s) { int f = U[s].Flow - 1; return f < 0 ? -1 : Path.Distance(Move.Flows[f].Handle - 1, A.Pos[s]); }
    public Vector2 FlowDir(int s, Vector2 p) => Path.Direction(Move.Flows[U[s].Flow - 1].Handle - 1, p); public int FlowHandle(int s) => Move.Flows[U[s].Flow - 1].Handle - 1; public bool FlowReady(int s) => Path.Ready(Move.Flows[U[s].Flow - 1].Handle - 1);
    public int Slot(int id) { if (id <= 0 || id >= slotOf.Length) return -1; int s = slotOf[id] - 1; return s >= 0 && E[s].Id == id ? s : -1; }
    public UnitDef UDef(int s) => Players[E[s].Player].D.Units[E[s].Type];
    public BuildingDef BDef(int s) => Players[E[s].Player].D.Buildings[E[s].Type];
    public EntityDef Def(int s) => E[s].Kind == EntKind.Unit ? UDef(s) : BDef(s);
    public Rules R(int s) => Players[E[s].Player].D.R;
    public bool IsUnit(int s) => E[s].Kind == EntKind.Unit;
    public bool Hostile(int a, int b) => Players[E[a].Player].Team != Players[E[b].Player].Team;
    public bool Sees(int player, int s) => (SeenBy[s] >> player & 1) != 0;
    public bool Done(int s) => (E[s].Flags & EntFlag.Complete) != 0;
    public bool Has(int s, EntFlag f) => (E[s].Flags & f) != 0;
    public void Set(int s, EntFlag f, bool on) { if (on) E[s].Flags |= f; else E[s].Flags &= ~f; }
    public float GroundAt(Vector2 p) => Map.Height[Map.CellOf(p)];
    /// 参与高低差结算的高度：浮在水上的按水面算。
    public float Elevation(int s) { float h = GroundAt(A.Pos[s]); return E[s].Kind == EntKind.Unit && A.Move[s] is MoveClass.Amphibious or MoveClass.Naval ? MathF.Max(h, Tide.Level) : h; }
    /// 边到边的距离，建筑按占地矩形算。
    public float Gap(int a, int b) {
        if (E[b].Kind == EntKind.Building) { if (E[a].Kind == EntKind.Building) return MathF.Max(0, Det.Dist(A.Pos[a], A.Pos[b]) - B[a].W * .5f - B[b].W * .5f); return MathF.Max(0, ToRect(A.Pos[a], b) - A.Radius[a]); }
        if (E[a].Kind == EntKind.Building) return MathF.Max(0, ToRect(A.Pos[b], a) - A.Radius[b]);
        return MathF.Max(0, Det.Dist(A.Pos[a], A.Pos[b]) - A.Radius[a] - A.Radius[b]);
    }
    public float ToRect(Vector2 p, int b) => Det.RectDist(p, B[b].X, B[b].Y, B[b].W, B[b].H);
    public Vector2 NearestPoint(int from, int t) { if (E[t].Kind == EntKind.Unit) return A.Pos[t]; ref var b = ref B[t]; var p = A.Pos[from]; return new Vector2(Math.Clamp(p.X, b.X, b.X + b.W), Math.Clamp(p.Y, b.Y, b.Y + b.H)); }
    public int NodeIndex(int id) { for (int i = 0; i < NodeCount; i++) if (Nodes[i].Id == id) return i; return -1; }
    public int ShardIndex(int id) { for (int i = 0; i < ShardCount; i++) if (Shards[i].Id == id) return i; return -1; }

    // ---- 分配与回收 ----
    int Alloc(EntKind kind, int player, int type, Vector2 pos) {
        int s = 0; while (s < A.Capacity && A.Alive[s]) s++; if (s == A.Capacity) return -1; if (s >= A.Count) A.Count = s + 1;
        E[s] = new Ent { Id = NextId++, Kind = kind, Player = (byte)player, Type = (short)type, LastHitTick = -9999, MendedTick = -9999 }; U[s] = default; B[s] = default; P[s] = default; Array.Clear(Batches, s * BatchMax, BatchMax); Array.Clear(Queue, s * QueueMax, QueueMax);
        A.Alive[s] = true; A.Player[s] = (byte)player; A.Pos[s] = pos; A.Vel[s] = default; A.Facing[s] = 0; A.Anchored[s] = false; SeenBy[s] = (byte)(1 << player); Want[s] = default; Bind(s); return s;
    }
    void Bind(int s) { int id = E[s].Id; if (id >= slotOf.Length) Array.Resize(ref slotOf, Math.Max(id + 1, slotOf.Length * 2)); slotOf[id] = s + 1; }
    public int SpawnUnit(int player, int type, Vector2 pos, bool hot = false) {
        var d = Players[player].D.Units[type]; int s = Alloc(EntKind.Unit, player, type, pos); if (s < 0) return -1; ref var e = ref E[s]; e.Hp = e.HpMax = d.Hp; e.Flags = EntFlag.Complete;
        A.Move[s] = d.Move; A.Radius[s] = d.Radius; A.Mass[s] = d.Mass; A.Sight[s] = See(d.Sight); A.TurnRate[s] = d.Turn; A.MaxSpeed[s] = d.Speed; A.Accel[s] = d.Mass >= 5 ? d.Speed / .8f : d.Mass > 1.2f ? d.Speed / .35f : d.Speed / .1f;
        if (d.Faction == "ny") e.DampTicks = (short)Math.Min(short.MaxValue, Players[player].D.R.DampTicks); if (hot && d.Faction == "js") e.HeatTicks = (short)Math.Min(short.MaxValue, Players[player].D.R.HeatTicks);
        U[s].Guard = pos; Players[player].Stats[type].Built++; Events.Add(Ev.UnitSpawned, player, e.Id, pos, type); RefreshLists(); return s;
    }
    internal float See(float sight) => MathF.Max(3, sight * Cfg.Sight * SightK);
    /// 昼夜交替时视野随天色伸缩：开局是白天，入夜后缩到六成八，天亮再恢复。
    public float SightK = 1; public float NightAt(int tick) { if (Cfg.DayTicks <= 0) return 0; float t = tick % Cfg.DayTicks / (float)Cfg.DayTicks; return t < .42f ? 0 : t < .5f ? (t - .42f) / .08f : t < .92f ? 1 : (1 - t) / .08f; }
    void Daylight() { if (Cfg.DayTicks <= 0 || Tick % 40 != 0) return; float k = 1 - .32f * NightAt(Tick); if (MathF.Abs(k - SightK) < .005f) return; SightK = k; for (int s = 0; s < A.Count; s++) if (A.Alive[s]) A.Sight[s] = E[s].Kind == EntKind.Building && !Done(s) ? 3 : See(Def(s).Sight); }
    public void Spill(Vector2 p, float value, bool js) => Shard.Spill(p, value, js);
    /// 把一个单位或一座建筑交给另一方，手上的命令随之作废。
    public void Give(int s, int player) {
        if (E[s].Player == player) return; if (IsUnit(s)) { Orders.Clear(s); Orders.Finish(s); } E[s].Player = (byte)player; A.Player[s] = (byte)player; SeenBy[s] = (byte)(1 << player); if (IsUnit(s)) { U[s].TargetId = 0; U[s].SkipId = 0; U[s].Guard = A.Pos[s]; } for (int i = 0; i < A.Count; i++) if (A.Alive[i] && U[i].TargetId == E[s].Id && Players[E[i].Player].Team == Players[player].Team) U[i].TargetId = 0; RefreshLists(); Build.Supply();
    }
    public int SpawnBuilding(int player, int type, int x, int y, bool complete) {
        var d = Players[player].D.Buildings[type]; int s = Alloc(EntKind.Building, player, type, new Vector2(x + d.W * .5f, y + d.H * .5f)); if (s < 0) return -1; ref var e = ref E[s]; e.HpMax = d.Hp; e.Hp = complete ? d.Hp : d.Hp * .1f;
        B[s] = new BuildingState { X = x, Y = y, W = d.W, H = d.H, Progress = complete ? 1 : 0 }; A.Move[s] = MoveClass.Light; A.Radius[s] = .01f; A.Mass[s] = 1e6f; A.Sight[s] = complete ? See(d.Sight) : 3; A.Anchored[s] = true;
        Map.Occupy(x, y, d.W, d.H, (ushort)(s + 1)); Players[player].BStats[type].Built++; Events.Add(Ev.BuildingPlaced, player, e.Id, A.Pos[s], type); if (complete) Build.Complete(s); RefreshLists(); return s;
    }
    internal void Free(int s) {
        if (E[s].Kind == EntKind.Building) Map.Occupy(B[s].X, B[s].Y, B[s].W, B[s].H, 0);
        slotOf[E[s].Id] = 0; E[s] = default; U[s] = default; B[s] = default; P[s] = default; A.Alive[s] = false; A.Vel[s] = default; A.Anchored[s] = false; while (A.Count > 0 && !A.Alive[A.Count - 1]) A.Count--;
    }
    internal void RefreshLists() { UnitCount = BldCount = 0; for (int s = 0; s < A.Count; s++) if (E[s].Kind == EntKind.Unit) Units[UnitCount++] = s; else if (E[s].Kind == EntKind.Building) Blds[BldCount++] = s; }
    /// 每步结束时把“谁看得见谁”压成一个字节，供索敌、校验命令与画面使用。队友共享视野。
    internal void RefreshSeen() {
        int np = Players.Length;
        for (int s = 0; s < A.Count; s++) {
            if (!A.Alive[s]) { SeenBy[s] = 0; continue; } int m = 1 << E[s].Player;
            for (int p = 0; p < np; p++) if (p != E[s].Player && VisibleEnt(p, s) && ((E[s].Flags & EntFlag.Lurk) == 0 || Players[p].Team == Players[E[s].Player].Team || Status.Spotted(p, s))) m |= 1 << p;
            int all = m; for (int p = 0; p < np; p++) if ((m >> p & 1) != 0) for (int q = 0; q < np; q++) if (Players[q].Team == Players[p].Team) all |= 1 << q; SeenBy[s] = (byte)all;
        }
    }
    bool VisibleEnt(int p, int s) {
        if (Vision.Visible(p, A.Pos[s])) return true; if (E[s].Kind != EntKind.Building) return false; ref var b = ref B[s];
        return Vision.Visible(p, new(b.X + .5f, b.Y + .5f)) || Vision.Visible(p, new(b.X + b.W - .5f, b.Y + .5f)) || Vision.Visible(p, new(b.X + .5f, b.Y + b.H - .5f)) || Vision.Visible(p, new(b.X + b.W - .5f, b.Y + b.H - .5f));
    }
    /// 从 want 向外找一处站得下的空地。
    public Vector2 FreeSpot(Vector2 want, MoveClass m, float r) {
        for (int ring = 0; ring < 14; ring++) { int n = ring == 0 ? 1 : ring * 6; for (int k = 0; k < n; k++) { var p = want + Det.Dir(k * Det.TwoPi / n + ring * .5f) * (ring * .8f); if (!Free(p, m) || !Free(p + new Vector2(r, 0), m) || !Free(p - new Vector2(r, 0), m) || !Free(p + new Vector2(0, r), m) || !Free(p - new Vector2(0, r), m)) continue; bool clear = true; for (int s = 0; s < A.Count && clear; s++) if (E[s].Kind == EntKind.Unit && Det.Dist(A.Pos[s], p) < (A.Radius[s] + r) * .95f) clear = false; if (clear) return p; } }
        for (int ring = 0; ring < 60; ring++) for (int k = 0; k < 16; k++) { var p = want + Det.Dir(k * Det.TwoPi / 16) * (ring * .7f); if (Free(p, m)) return p; } return want;
    }
    /// 科技或金缮改变生命上限时，当前生命同增同减。
    internal void FitHp(int s) { ref var e = ref E[s]; float max = Def(s).Hp * (1 + (e.Kind == EntKind.Unit ? e.Gold * R(s).GoldBonus : 0)), d = max - e.HpMax; if (d == 0) return; e.HpMax = max; e.Hp = MathF.Max(1, MathF.Min(max, e.Hp + MathF.Max(0, d))); }
    /// 读档之后重建一切推导量。
    internal void AfterLoad() {
        Array.Clear(slotOf); for (int s = 0; s < A.Count; s++) if (A.Alive[s]) Bind(s); RefreshLists(); Space.Rebuild(A);
    }
    /// 半径为 r 的圆沿直线从 a 走到 b，途中有没有不可通行的格子。
    public bool LineClear(Vector2 a, Vector2 b, MoveClass m, float r) {
        var d = b - a; float len = Det.Len(d); if (len < .01f) return true; var u = d / len; var side = new Vector2(-u.Y, u.X) * (r * .85f); int n = (int)(len / .45f) + 1;
        for (int i = 0; i <= n; i++) { var p = a + u * (len * i / n); if (!Free(p, m) || !Free(p + side, m) || !Free(p - side, m)) return false; } return true;
    }
    public bool Free(Vector2 p, MoveClass m) { int x = (int)MathF.Floor(p.X), y = (int)MathF.Floor(p.Y); return Map.In(x, y) && Map.Passable(m, y * Map.W + x); }
    /// 只看地形与占格，不管水深：击退、避水与冲撞用它。
    public bool Solid(Vector2 p) { int x = (int)MathF.Floor(p.X), y = (int)MathF.Floor(p.Y); return !Map.In(x, y) || Src.Solid[y * Map.W + x] || Map.Occupied[y * Map.W + x] > 0; }
}
