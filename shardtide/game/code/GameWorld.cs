// 把对局翻译成操作层认识的样子：实体快照、种类说明、能不能造、潮水何时淹到哪里；并把玩家的命令交给内核。
using System; using System.Collections.Generic; using System.Text.Json.Nodes; using Godot; using Rts.Core; using Rts.Sim; using Rts.Host; using Rts.View.Control;
using V2 = System.Numerics.Vector2; using Order = Rts.View.Control.Order; using OrderKind = Rts.View.Control.OrderKind; using SK = Rts.Sim.OrderKind;
using GridMap = Rts.Core.GridMap;
namespace Rts.Game;

public sealed class GameWorld : IControlWorld, ITerrainView, IOrderSink {
    public readonly Match M; public readonly World W; public int Me; public readonly JsonNode Texts; readonly Func<float, float, float> ground; public Func<string, float> BodyOf = _ => 1.8f;
    EntityView[] es = new EntityView[1024]; int n; readonly Dictionary<int, int> at = new(); readonly TypeInfo[] types; readonly BuildInfo[] builds; public readonly int U, B, NodeBase, TechBase; int seq;
    public readonly V2[] Prev, Cur; public readonly float[] PrevF, Sink; public string LastReject = ""; public event Action<string> Rejected;
    public GameWorld(Match m, int me, Func<float, float, float> groundHeight, JsonNode texts) {
        M = m; W = m.W; Me = me; ground = groundHeight; Texts = texts; Prev = new V2[W.A.Capacity]; Cur = new V2[W.A.Capacity]; PrevF = new float[W.A.Capacity]; Sink = new float[W.A.Capacity]; var D = W.Players[me].D; U = D.Units.Length; B = D.Buildings.Length; NodeBase = U + B; TechBase = NodeBase + 8; types = new TypeInfo[TechBase + m.G.Data.Techs.Length]; builds = new BuildInfo[types.Length];
        for (int i = 0; i < U; i++) {
            var d = D.Units[i]; var ab = new List<AbilityInfo>(); if (d.Has(Ability.Surge)) ab.Add(Ab("surge", CastKind.Ground, D.R.SurgeRange, 0, 70)); if (d.Has(Ability.Charge)) { var c = Ab("charge", CastKind.Unit, D.R.ChargeMax, 0, 0); ab.Add(c); } if (d.Has(Ability.Deploy)) { var c = Ab("deploy", CastKind.Instant, 0, 0, 0); c.WholeGroup = true; ab.Add(c); }
            var bl = new List<int>(); for (int k = 0; k < B; k++) if (d.Role == Role.Worker ? D.Buildings[k].Faction == d.Faction : D.Buildings[k].Faction == d.Faction && (D.Buildings[k].Role is Role.Wall or Role.Gate && d.Has(Ability.BuildWall) || D.Buildings[k].Role == Role.Heat && d.Has(Ability.Brazier))) bl.Add(U + k);
            var pr = new List<int>(); if (d.Has(Ability.FieldKiln)) foreach (var id in D.R.FieldUnits) pr.Add(m.G.Data.Unit(id));
            types[i] = new TypeInfo { Index = i, Id = d.Id, Name = d.Name, Tip = Texts["units"][d.Id]?.ToString(), Priority = d.Role == Role.Worker ? 0 : d.Cost, Move = d.Move, Range = d.Weapons.Length > 0 ? d.Weapons[Math.Max(0, d.Packed)].Range : 0, Speed = d.Speed, Radius = d.Radius, Abilities = ab.ToArray(), Builds = bl.ToArray(), Produces = pr.ToArray() };
        }
        for (int i = 0; i < B; i++) {
            var d = D.Buildings[i]; var pr = new List<int>(); for (int k = 0; k < U; k++) if (Array.IndexOf(D.Units[k].BuiltAt, d.Id) >= 0) pr.Add(k); for (int k = 0; k < m.G.Data.Techs.Length; k++) if (!m.G.Data.Techs[k].IsAge && m.G.Data.Techs[k].AtBuilding == i) pr.Add(TechBase + k);
            types[U + i] = new TypeInfo { Index = U + i, Id = d.Id, Name = d.Name, Tip = Texts["buildings"][d.Id]?.ToString(), Priority = d.Role == Role.Main ? 5 : 1, Radius = d.W * .5f, Range = d.Weapons.Length > 0 ? d.Weapons[0].Range : 0, Produces = pr.ToArray(), Abilities = d.Has(Ability.Reveal) ? new[] { Ab("reveal", CastKind.Ground, D.R.RevealRange, D.R.RevealRadius, 0) } : d.Has(Ability.Burrow) ? new[] { Ab("burrow", CastKind.Ground, 999, 0, 0) } : Array.Empty<AbilityInfo>() };
            builds[U + i] = new BuildInfo { Type = U + i, Id = d.Id, Name = d.Name, Tip = types[U + i].Tip, Size = new(d.W, d.H), Place = d.Lowland ? PlaceClass.Lowland : PlaceClass.Land, Line = d.Role == Role.Wall, Clay = d.Clay, Glaze = d.Glaze, Page = d.Role is Role.Age2 or Role.Age3 or Role.Research or Role.Special || d.Role == Role.Production && d.Id.EndsWith("works") ? 1 : 0, Range = d.Weapons.Length > 0 ? d.Weapons[0].Range : d.Role == Role.Heat ? d.Faction == "ny" ? D.R.DampRadius : D.R.BrazierRadius : 0, Floats = Floating(d) };
        }
        string[] nk = { "UplandPit", "FlatPit", "Glaze", "Wreck", "Lighthouse", "SunkenKiln", "Shard" }; for (int i = 0; i < 7; i++) types[NodeBase + i] = new TypeInfo { Index = NodeBase + i, Id = nk[i], Name = Texts["nodes"][nk[i]].ToString(), Tip = Texts["nodeTips"][nk[i]].ToString() };
        for (int i = 0; i < m.G.Data.Techs.Length; i++) { var t = m.G.Data.Techs[i]; types[TechBase + i] = new TypeInfo { Index = TechBase + i, Id = t.Id, Name = t.Name, Tip = (string)m.G.Data.TechsJson[i]["desc"], Once = true }; }
        for (int s = 0; s < W.A.Count; s++) { Prev[s] = Cur[s] = W.A.Pos[s]; PrevF[s] = W.A.Facing[s]; }
    }
    AbilityInfo Ab(string id, CastKind c, float range, float radius, float cone) => new() { Id = id, Name = (string)Texts["abilities"][id][0], Tip = (string)Texts["abilities"][id][1], Cast = c, Range = range, Radius = radius, ConeDeg = cone };
    public (int clay, int glaze, int supply, float time) CostOf(int type) { var D = W.Players[Me].D; if (type < U) { var d = D.Units[type]; return (d.Clay, d.Glaze, d.Supply, d.BuildTime / 20f); } if (type < NodeBase) { var d = D.Buildings[type - U]; return (d.Clay, d.Glaze, 0, d.BuildTime / 20f); } if (type >= TechBase) { var t = M.G.Data.Techs[type - TechBase]; return (t.Clay, t.Glaze, 0, t.Time / 20f); } return default; }

    /// 观战：两边都是电脑，画面不受迷雾限制。
    public static bool Eyes; public bool Observer => !Eyes && M.Bots[Me] != null; public bool See(int s) => Observer || W.Sees(Me, s); public bool VisAt(V2 p) => Observer || W.Vision.Visible(Me, p);
    // ---- 快照 ----
    /// 涨潮时浮起来的房子：汐庭与泥裔建在滩涂上的那些。
    public static bool Floating(BuildingDef d) => d.Lowland && d.Faction is "xt" or "ny";
    public void BeforeStep() { for (int s = 0; s < W.A.Count; s++) Sink[s] = Math.Clamp((W.A.Alive[s] && W.Has(s, EntFlag.Lurk) ? 1 : 0) - Sink[s], -.10f, .06f) + Sink[s]; Array.Copy(W.A.Pos, Prev, W.A.Count); Array.Copy(W.A.Facing, PrevF, W.A.Count); }
    public Vector3 PosOf(int s, float a) { var p = V2.DistanceSquared(Prev[s], W.A.Pos[s]) > 9 ? W.A.Pos[s] : V2.Lerp(Prev[s], W.A.Pos[s], a); return new Vector3(p.X, StandY(s, p), p.Y); }
    public float StandY(int s, V2 p) { float g = ground(p.X, p.Y); return W.IsUnit(s) && W.A.Move[s] is MoveClass.Amphibious or MoveClass.Naval && W.E[s].Kind == EntKind.Unit ? MathF.Max(g, W.Tide.Level - Wade(s) - Sink[s] * (Deep(s) + .25f - Wade(s))) : g; } float Wade(int s) => W.Def(s).Faction == "ny" ? MathF.Max(.25f, BodyOf(W.Def(s).Id) * .36f) : .25f; float Deep(int s) => BodyOf(W.Def(s).Id) * .62f - .1f;
    public void Snapshot(float a) {
        n = 0; at.Clear(); for (int s = 0; s < W.A.Count; s++) {
            if (!W.A.Alive[s] || !See(s) || W.Has(s, EntFlag.Doomed)) continue; ref var e = ref W.E[s]; if (e.Id == 0) continue; ref var v = ref Next(); bool unit = e.Kind == EntKind.Unit; var d = W.Def(s);
            v = new EntityView { Id = e.Id, Type = unit ? e.Type : U + e.Type, Owner = e.Player, Rel = e.Player == Me ? Relation.Own : W.Players[e.Player].Team == W.Players[Me].Team ? Relation.Ally : Relation.Enemy, Pos = PosOf(s, a), Facing = W.A.Facing[s], Radius = unit ? W.A.Radius[s] : W.B[s].W * .5f, Body = BodyOf(d.Id), Hp01 = e.Hp / e.HpMax };
            if (unit) { var f = EntFlags.Unit; var u = (UnitDef)d; f |= u.Role switch { Role.Worker => EntFlags.Worker, Role.Support => EntFlags.Support, _ => EntFlags.Army }; if (W.U[s].Cur.Kind == SK.Idle) f |= EntFlags.Idle; if (e.Hp < e.HpMax - .5f || W.Has(s, EntFlag.Cracked)) f |= EntFlags.Damaged; if (W.U[s].Carry > 0) f |= EntFlags.Carrying; v.Flags = f; }
            else { var b = (BuildingDef)d; var f = EntFlags.Building; if (!W.Done(s)) f |= EntFlags.UnderConstruction; else if (e.Hp < e.HpMax - .5f) f |= EntFlags.Damaged; if (b.Dropoff) f |= EntFlags.DropOff; if (b.Kiln) f |= EntFlags.Production; if (b.Role == Role.Main) f |= EntFlags.Main; v.Flags = f; v.Cell = new(W.B[s].X, W.B[s].Y); v.Size = new(b.W, b.H); }
            at[e.Id] = n - 1;
        }
        var me = W.Players[Me]; for (int i = 0; i < me.MemoryCount; i++) { ref var m = ref me.Memory[i]; if (at.ContainsKey(m.Id)) continue; var d = W.Players[m.Player].D.Buildings[m.Type]; ref var v = ref Next(); v = new EntityView { Id = m.Id, Type = U + m.Type, Owner = m.Player, Rel = Relation.Enemy, Flags = EntFlags.Building | EntFlags.Untargetable, Pos = new(m.Pos.X, ground(m.Pos.X, m.Pos.Y), m.Pos.Y), Radius = d.W * .5f, Body = BodyOf(d.Id), Cell = new((int)(m.Pos.X - d.W * .5f + .01f), (int)(m.Pos.Y - d.H * .5f + .01f)), Size = new(d.W, d.H), Hp01 = m.HpRatio }; at[m.Id] = n - 1; }
        for (int i = 0; i < W.NodeCount; i++) { ref var d = ref W.Nodes[i]; var c = new V2(d.X + d.W * .5f, d.Y + d.H * .5f); if (!Observer && W.Vision.State(Me, W.Map.CellOf(c)) == 0) continue; ref var v = ref Next(); v = new EntityView { Id = d.Id, Type = NodeBase + (int)d.Kind, Rel = Relation.Neutral, Flags = d.Kind is NodeKind.Lighthouse or NodeKind.SunkenKiln ? EntFlags.Building : EntFlags.Resource | EntFlags.Building, Pos = new(c.X, ground(c.X, c.Y), c.Y), Radius = d.W * .5f, Body = d.Kind == NodeKind.Lighthouse ? 7 : 1.2f, Cell = new(d.X, d.Y), Size = new(d.W, d.H), Hp01 = 1 }; at[d.Id] = n - 1; }
        for (int i = 0; i < W.ShardCount; i++) { ref var d = ref W.Shards[i]; if (!W.Vision.Visible(Me, d.Pos)) continue; ref var v = ref Next(); v = new EntityView { Id = d.Id, Type = NodeBase + 6, Rel = Relation.Neutral, Flags = EntFlags.Resource | EntFlags.Shards, Pos = new(d.Pos.X, ground(d.Pos.X, d.Pos.Y), d.Pos.Y), Radius = .5f, Body = .4f, Hp01 = 1 }; at[d.Id] = n - 1; }
    }
    ref EntityView Next() { if (n == es.Length) Array.Resize(ref es, n * 2); return ref es[n++]; }

    // ---- 操作层的查询 ----
    public ITerrainView Terrain => this; public ReadOnlySpan<EntityView> Entities => new(es, 0, n); public bool TryGet(int id, out EntityView e) { if (at.TryGetValue(id, out int i)) { e = es[i]; return true; } e = default; return false; }
    public int LastExecutedSeq => seq; public TypeInfo TypeOf(int t) => types[t]; public BuildInfo BuildOf(int t) => builds[t];
    public float AbilityReadyIn(int id, string ab) { int s = W.Slot(id); if (s < 0) return -1; if (!W.IsUnit(s)) return W.Done(s) ? W.B[s].AbilityCool / 20f : -1; ref var u = ref W.U[s]; if (ab == "deploy") return u.Deploy is DeployState.Setting or DeployState.Packing ? .5f : 0; return u.CastTicks > 0 || u.ChargeTicks > 0 ? -1 : u.AbilityCool / 20f; }
    string Need(string r) { var D = W.Players[Me].D; string f = W.Players[Me].Faction; if (r == "age2") return $"需要先{AgeName(f, 2)}"; if (r == "age3") return $"需要先{AgeName(f, 3)}"; foreach (var b in D.Buildings) if (b.Id == f + "_" + r) return $"需要先建成{b.Name}"; return "还不满足条件"; }
    public static string AgeName(string f, int k) => f == "ny" ? k == 2 ? "升到二汛" : "升到三汛" : k == 2 ? "换二火" : "换三火";
    public bool Available(int type, out string why) {
        why = null; var p = W.Players[Me]; string[] rq; if (type >= TechBase) { int t = type - TechBase; if (p.Tech[t] == 2) { why = "已经研究过了"; return false; } if (p.Tech[t] == 1) { why = "正在研究"; return false; } rq = M.G.Data.Techs[t].Requires; } else rq = type < U ? p.D.Units[type].Requires : p.D.Buildings[type - U].Requires;
        foreach (var r in rq) if (!M.Cmds.RequirementsMet(Me, new[] { r })) { why = Need(r); return false; } var (c, g, _, _) = CostOf(type); if (p.Clay < c) { why = "陶土不够"; return false; } if (p.Glaze < g) { why = "釉料不够"; return false; } return true;
    }
    public bool Reachable(int id, Vector2 goal, out Vector2 near) { int s = W.Slot(id); near = goal; if (s < 0 || !W.IsUnit(s)) return true; var g = new V2(goal.X, goal.Y); var q = W.Path.NearestReachable(W.A.Pos[s], g, W.A.Move[s]); near = new(q.X, q.Y); return V2.DistanceSquared(q, g) < 1.5f; }
    public bool Seals(int x, int y, int w, int h) => W.Seals(W.Map, x, y, w, h, 0);
    public bool Explored(int x, int y) => W.Vision.State(Me, y * W.Map.W + x) != 0;
    static OrderKind Of(SK k) => k switch { SK.Move => OrderKind.Move, SK.AttackMove => OrderKind.AttackMove, SK.Attack or SK.Charge or SK.Surge => OrderKind.AttackTarget, SK.Patrol => OrderKind.Patrol, SK.Gather or SK.PickShard => OrderKind.Gather, SK.Return => OrderKind.ReturnCargo, SK.Build => OrderKind.Build, SK.Repair => OrderKind.Repair, SK.Retreat => OrderKind.Retreat, SK.Hold => OrderKind.Hold, _ => OrderKind.Move };
    public void Trail(int id, List<TrailPoint> into) { int s = W.Slot(id); if (s < 0 || !W.IsUnit(s)) return; ref var u = ref W.U[s]; void Put(in Rts.Sim.Order o) { if (o.Kind is SK.Idle or SK.Hold or SK.Retreat) return; var p = o.Dest == default ? o.Pos : o.Dest; int t = W.Slot(o.Target); if (t >= 0) p = W.A.Pos[t]; if (p == default) return; into.Add(new TrailPoint { Kind = Of(o.Kind), Point = new(p.X, p.Y), BuildType = U + o.Type, Cell = new((int)o.Pos.X, (int)o.Pos.Y) }); } Put(u.Cur); for (int i = 0; i < u.QCount; i++) Put(W.Queue[s * World.QueueMax + i]); }
    public void PendingBuilds(List<TrailPoint> into) { for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.E[s].Player != Me) continue; void Put(in Rts.Sim.Order o) { if (o.Kind == SK.Build && o.Target == 0 && (o.Flags & OrderFlag.Paid) != 0) into.Add(new TrailPoint { Kind = OrderKind.Build, Point = new(o.Pos.X, o.Pos.Y), BuildType = U + o.Type, Cell = new((int)o.Pos.X, (int)o.Pos.Y) }); } Put(W.U[s].Cur); for (int i = 0; i < W.U[s].QCount; i++) Put(W.Queue[s * World.QueueMax + i]); } }

    // ---- 地形与潮水 ----
    public GridMap Map => W.Map; public float HeightAt(float x, float y) => ground(x, y); public float Water => W.Tide.Level; public float HighTide(int k) => W.Tide.HighOf(W.Tide.RoundOf(W.Tick) + k);
    public float SecondsToFlood(float h) { for (int t = 0; t < 480; t += 2) if (W.Tide.LevelAt(W.Tick + t * 20) > h) return t; return float.PositiveInfinity; }

    // ---- 命令 ----
    static readonly Dictionary<string, string> errs = new() { ["clay"] = "陶土不够", ["glaze"] = "釉料不够", ["queue"] = "队列已满", ["requires"] = "还不满足条件", ["cooldown"] = "还没准备好", ["range"] = "太远了，够不着", ["target"] = "没有可用的目标", ["empty"] = "潜口附近没有可以出发的部队", ["noburrow"] = "还需要另一处潜口" };
    public event Action Chained; bool HasSite(int s) { if (W.U[s].Cur.Kind == SK.Build) return true; for (int i = 0; i < W.U[s].QCount; i++) if (W.Queue[s * World.QueueMax + i].Kind == SK.Build) return true; return false; }
    public void Issue(Order o) {
        seq = o.Seq; var ids = o.Units; var c = new Cmd { Player = (byte)Me, Queue = o.Queued, Pos = new(o.Point.X, o.Point.Y), Target = o.Target, Type = (short)Math.Max(0, o.Type) }; bool ok = true;
        switch (o.Kind) {
            case OrderKind.Move: case OrderKind.AttackMove: c.Kind = o.Kind == OrderKind.Move ? CmdKind.Move : CmdKind.AttackMove; if (o.Slots != null) { var sl = new V2[o.Slots.Length]; for (int i = 0; i < sl.Length; i++) sl[i] = new(o.Slots[i].X, o.Slots[i].Y); ok = M.Cmds.MoveSlots(c, ids, sl); } else ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.Follow: c.Kind = CmdKind.Move; c.Target = 0; ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.AttackTarget: c.Kind = CmdKind.Attack; ok = M.Cmds.Execute(c, ids); if (!ok) { c.Kind = CmdKind.AttackMove; c.Target = 0; ok = M.Cmds.Execute(c, ids); } break;
            case OrderKind.Stop: c.Kind = CmdKind.Stop; ok = M.Cmds.Execute(c, ids); break; case OrderKind.Hold: c.Kind = CmdKind.Hold; ok = M.Cmds.Execute(c, ids); break; case OrderKind.Patrol: c.Kind = CmdKind.Patrol; ok = M.Cmds.Execute(c, ids); break; case OrderKind.Retreat: c.Kind = CmdKind.Retreat; ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.Gather: c.Kind = W.ShardIndex(o.Target) >= 0 ? CmdKind.PickShard : CmdKind.Gather; ok = M.Cmds.Execute(c, ids); break; case OrderKind.ReturnCargo: c.Kind = CmdKind.Return; ok = M.Cmds.Execute(c, ids); break; case OrderKind.Repair: c.Kind = CmdKind.Repair; ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.Build: {
                c.Kind = CmdKind.Build; c.Type = (short)(o.Type - U); bool first = true, any = false;
                // 手里已经有工地的工人不丢下原来的活：有空的人就派空的人去，都忙着就依次排在后面
                if (!o.Queued) { var free = new List<int>(); int busy = 0; foreach (int id in ids) { int s = W.Slot(id); if (s < 0) continue; if (HasSite(s)) busy++; else free.Add(id); } if (busy > 0) { if (free.Count > 0) ids = free.ToArray(); else o.Queued = true; Chained?.Invoke(); } } foreach (var cell in o.Cells) { c.Pos = new(cell.X, cell.Y); c.Queue = o.Queued || !first; if (M.Cmds.Execute(c, ids)) { any = true; first = false; } } ok = any; break; }
            case OrderKind.Ability: if (o.Ability == "deploy") { bool down = false; foreach (int id in ids) { int s = W.Slot(id); if (s >= 0 && W.U[s].Deploy == DeployState.Packed) down = true; } c.Kind = down ? CmdKind.Deploy : CmdKind.Undeploy; c.Target = down ? 1 : 0; } else c.Kind = o.Ability switch { "surge" => CmdKind.Surge, "charge" => CmdKind.Charge, "burrow" => CmdKind.Burrow, _ => CmdKind.Reveal }; ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.Rally: c.Kind = CmdKind.Rally; ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.Produce: if (o.Type >= TechBase) { c.Kind = CmdKind.Research; c.Type = (short)(o.Type - TechBase); } else { c.Kind = CmdKind.Train; c.Count = 1; } ok = M.Cmds.Execute(c, ids); break;
            case OrderKind.CancelProduce: foreach (int id in ids) { int s = W.Slot(id); if (s < 0) continue; if (W.P[s].Count > 0) { c.Kind = CmdKind.Cancel; c.Count = (byte)(W.P[s].Count - 1); M.Cmds.Execute(c, new[] { id }); } else if (W.P[s].Research != 0) { c.Kind = CmdKind.CancelResearch; M.Cmds.Execute(c, new[] { id }); } } break;
            case OrderKind.Scatter: { var m = V2.Zero; int k = 0; foreach (int id in ids) { int s = W.Slot(id); if (s >= 0) { m += W.A.Pos[s]; k++; } } if (k == 0) return; m /= k; var sl = new V2[ids.Length]; for (int i = 0; i < ids.Length; i++) { int s = W.Slot(ids[i]); if (s < 0) continue; var d = W.A.Pos[s] - m; float l = d.Length(); float a = i * 2.4f; d = l > .3f ? d / l : new V2(MathF.Cos(a), MathF.Sin(a)); var q = W.A.Pos[s] + d * 4.5f; if (!W.Free(q, W.A.Move[s]) || !W.LineClear(W.A.Pos[s], q, W.A.Move[s], .2f)) q = W.A.Pos[s] + d * 1.5f; sl[i] = q; } c.Kind = CmdKind.Move; ok = M.Cmds.MoveSlots(c, ids, sl); break; }
        }
        if (!ok) { LastReject = M.Cmds.LastError; string t = LastReject.StartsWith("site:") ? "这里不能建造" : errs.GetValueOrDefault(LastReject); if (t != null) Rejected?.Invoke(t); }
    }
}
