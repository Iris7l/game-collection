// 电脑对手看到的局面与能下的命令。这里只给出该玩家此刻应当知道的东西。
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
using Rts.Sim;
using AI = Rts.AI;
namespace Rts.Host;

public sealed class AiAdapter : AI.IAiView, AI.IAiCommands {
    readonly World w; readonly Commands cmd; readonly int me; readonly PlayerState p; readonly GridMap known; readonly Vector2[] starts;
    AI.UnitView[] us = new AI.UnitView[256]; AI.BuildingView[] bs = new AI.BuildingView[128]; AI.EnemyView[] es = new AI.EnemyView[256]; readonly AI.NodeView[] ns; AI.ShardView[] ss = new AI.ShardView[256]; int nu, nb, ne, nn, nsN; readonly List<AI.AiEvent> ev = new(), evNow = new(); AI.AiEvent[] evArr = new AI.AiEvent[64]; int evN; readonly float[] lastAmount; readonly sbyte[] lastHolder; readonly bool[] knownNode;
    public readonly Dictionary<string, int> Rejects = new(); public readonly int[] Issued = new int[32];
    public AiAdapter(World w, Commands c, int me) {
        this.w = w; cmd = c; this.me = me; p = w.Players[me]; known = new GridMap(w.Map.W, w.Map.H); Array.Copy(w.Map.Height, known.Height, known.Height.Length); Array.Copy(w.Map.Terrain, known.Terrain, known.Terrain.Length);
        starts = new Vector2[w.Players.Length]; for (int i = 0; i < starts.Length; i++) starts[i] = w.Src.Starts[w.Cfg.Players[i].Start]; ns = new AI.NodeView[w.Nodes.Length]; lastAmount = new float[w.Nodes.Length]; lastHolder = new sbyte[w.Nodes.Length]; knownNode = new bool[w.Nodes.Length];
        for (int m = 0; m < 5; m++) for (int i = 0; i < known.Occupied.Length; i++) known.Cost[m][i] = w.Src.Solid[i] ? GridMap.Blocked : (byte)1;
    }
    /// 每步之后调用，积攒本方该听到的消息。
    public void Collect() {
        foreach (ref readonly var e in w.Events.Now) {
            AI.AiEventKind k; bool b = false; switch (e.Kind) {
                case Ev.Damage: { int s = w.Slot(e.Id), by = w.Slot(e.Other); b = s >= 0 && !w.IsUnit(s); int from = by >= 0 ? w.E[by].Player : 255; if (e.Player == me) k = AI.AiEventKind.UnderAttack; else if (b && e.Player < w.Players.Length && !Foe(e.Player) && w.Players.Length > 2) k = AI.AiEventKind.AllyAttacked; else continue; ev.Add(new AI.AiEvent { Kind = k, Pos = e.Pos, Id = e.Id, Type = e.Type, Player = (byte)from, IsBuilding = b }); continue; }
                case Ev.UnitDied: if (e.Player == me) k = AI.AiEventKind.UnitLost; else if (Foe(e.Player) && w.Vision.Visible(me, e.Pos)) k = AI.AiEventKind.EnemyDied; else continue; break;
                case Ev.BuildingDied: b = true; if (e.Player == me) k = AI.AiEventKind.BuildingLost; else if (Foe(e.Player) && w.Vision.Visible(me, e.Pos)) k = AI.AiEventKind.EnemyDied; else continue; break;
                case Ev.UnitSpawned: if (e.Player != me) continue; k = AI.AiEventKind.UnitReady; break; case Ev.BuildingDone: if (e.Player != me) continue; b = true; k = AI.AiEventKind.BuildingReady; break; case Ev.BuildFailed: if (e.Player != me) continue; k = AI.AiEventKind.CommandFailed; break; default: continue;
            }
            ev.Add(new AI.AiEvent { Kind = k, Pos = e.Pos, Id = e.Id, Type = e.Type, Player = e.Player, IsBuilding = b });
        }
    }
    bool Foe(int q) => q < w.Players.Length && w.Players[q].Team != p.Team;
    static readonly Comparison<int> dummy = (a, b) => 0; int[] order = new int[2048];
    /// 刷新局面；此后到下一次刷新之前，所有 Span 有效。
    public void Refresh() {
        nu = nb = ne = nsN = 0; int n = 0; for (int s = 0; s < w.A.Count; s++) if (w.A.Alive[s]) order[n++] = s; var E = w.E; Array.Sort(order, 0, n, Comparer<int>.Create((a, b) => E[a].Id - E[b].Id));
        for (int k = 0; k < n; k++) {
            int s = order[k]; ref var e = ref w.E[s]; if (e.Player == me) {
                if (e.Kind == EntKind.Unit) {
                    if (nu == us.Length) Array.Resize(ref us, nu * 2); ref var u = ref w.U[s]; AI.UnitFlags f = 0; if (u.Carry > 0) f |= AI.UnitFlags.Carrying; if ((e.Flags & EntFlag.Cracked) != 0) f |= AI.UnitFlags.Cracked; if (u.Deploy == DeployState.Deployed) f |= AI.UnitFlags.Deployed; if (w.Tick - e.LastHitTick < 60) f |= AI.UnitFlags.Hurt; if ((e.Flags & EntFlag.Flooded) != 0) f |= AI.UnitFlags.Drowning;
                    us[nu++] = new AI.UnitView { Id = e.Id, Type = e.Type, Order = Map(u.Cur.Kind), Flags = f, Gold = e.Gold, Pos = w.A.Pos[s], Hp = e.Hp, HpMax = e.HpMax, OrderTarget = u.Cur.Target };
                } else {
                    if (nb == bs.Length) Array.Resize(ref bs, nb * 2); ref var q = ref w.P[s]; int items = 0; for (int i = 0; i < q.Count; i++) items += w.Batches[s * World.BatchMax + i].Count;
                    bs[nb++] = new AI.BuildingView { Id = e.Id, Type = e.Type, Pos = w.A.Pos[s], Hp = e.Hp, HpMax = e.HpMax, Progress = w.B[s].Progress, QueueType = q.Count > 0 ? w.Batches[s * World.BatchMax].Type : (short)-1, QueueCount = (byte)items, QueueLeft = q.Firing != 0 ? q.Left * SimConst.Dt : 0, Research = (short)(q.Research - 1), Builders = w.B[s].Builders };
                }
            } else if (Foe(e.Player) && w.Sees(me, s)) { if (ne == es.Length) Array.Resize(ref es, ne * 2); es[ne++] = new AI.EnemyView { Id = e.Id, Owner = e.Player, Type = e.Type, IsBuilding = e.Kind == EntKind.Building, Smoking = w.P[s].Firing != 0, Pos = w.A.Pos[s], HpRatio = e.Hp / e.HpMax, Progress = e.Kind == EntKind.Building ? w.B[s].Progress : 1 }; }
        }
        nn = 0; for (int i = 0; i < w.NodeCount; i++) {
            ref var d = ref w.Nodes[i]; var c = new Vector2(d.X + d.W * .5f, d.Y + d.H * .5f); bool vis = w.Vision.Visible(me, c); if (vis) { knownNode[i] = true; lastAmount[i] = d.Amount; lastHolder[i] = d.Holder; } else if (!knownNode[i] && w.Vision.State(me, w.Map.CellOf(c)) != 0) { knownNode[i] = true; lastAmount[i] = d.Amount; lastHolder[i] = -1; } if (!knownNode[i]) continue;
            ns[nn++] = new AI.NodeView { Id = d.Id, Kind = (AI.NodeKind)(byte)d.Kind, Visible = vis, Holder = lastHolder[i], Pos = c, Remaining = lastAmount[i] };
        }
        for (int i = 0; i < w.ShardCount; i++) { ref var h = ref w.Shards[i]; if (!w.Vision.Visible(me, h.Pos)) continue; if (nsN == ss.Length) Array.Resize(ref ss, nsN * 2); ss[nsN++] = new AI.ShardView { Id = h.Id, Pos = h.Pos, Value = h.Value, ExpireTick = h.Expire }; }
        if (ev.Count > evArr.Length) Array.Resize(ref evArr, ev.Count * 2); ev.CopyTo(evArr); evN = ev.Count; ev.Clear();
        if (w.Tick % 10 == 0) { Array.Clear(known.Occupied); for (int i = 0; i < w.BldCount; i++) { int s = w.Blds[i]; if (w.E[s].Player == me || w.Sees(me, s)) Fill(w.B[s].X, w.B[s].Y, w.B[s].W, w.B[s].H); } for (int i = 0; i < p.MemoryCount; i++) { ref var m = ref p.Memory[i]; var d = w.Players[m.Player].D.Buildings[m.Type]; Fill((int)(m.Pos.X - d.W * .5f + .01f), (int)(m.Pos.Y - d.H * .5f + .01f), d.W, d.H); } for (int i = 0; i < w.NodeCount; i++) if (knownNode[i]) Fill(w.Nodes[i].X, w.Nodes[i].Y, w.Nodes[i].W, w.Nodes[i].H); }
    }
    void Fill(int x, int y, int a, int b) { for (int j = y; j < y + b; j++) for (int i = x; i < x + a; i++) if (known.In(i, j)) known.Occupied[j * known.W + i] = 1; }
    static AI.OrderKind Map(OrderKind k) => k switch { OrderKind.Idle => AI.OrderKind.Idle, OrderKind.Move or OrderKind.Deploy or OrderKind.Undeploy => AI.OrderKind.Move, OrderKind.AttackMove or OrderKind.Patrol => AI.OrderKind.AttackMove, OrderKind.Attack or OrderKind.Surge or OrderKind.Charge => AI.OrderKind.Attack, OrderKind.Hold => AI.OrderKind.Hold, OrderKind.Retreat => AI.OrderKind.Retreat, OrderKind.Gather or OrderKind.PickShard or OrderKind.Return => AI.OrderKind.Gather, OrderKind.Build => AI.OrderKind.Build, _ => AI.OrderKind.Repair };

    public int Tick => w.Tick; public int Me => me; public int Players => w.Players.Length; public int FactionOf(int q) => AI.GameDb.Fac(w.Players[q].Faction); public bool IsEnemy(int q) => Foe(q); public bool IsDefeated(int q) => w.Players[q].Defeated;
    GridMap AI.IAiView.Map => known; public float WaterLevel(int t) => w.Tide.LevelAt(t); public int Clay => (int)p.Clay; public int Glaze => (int)p.Glaze; public int SupplyUsed => p.SupplyUsed; public int SupplyCap => p.SupplyCap; public ReadOnlySpan<Vector2> StartSpots => starts;
    public ReadOnlySpan<AI.UnitView> Units => new(us, 0, nu); public ReadOnlySpan<AI.BuildingView> Buildings => new(bs, 0, nb); public ReadOnlySpan<AI.EnemyView> Enemies => new(es, 0, ne); public ReadOnlySpan<AI.NodeView> Nodes => new(ns, 0, nn); public ReadOnlySpan<AI.ShardView> Shards => new(ss, 0, nsN); public ReadOnlySpan<AI.AiEvent> Events => new(evArr, 0, evN);
    public AI.AiSignal Signal { get { var g = w.Signals[p.Team & 7]; return new AI.AiSignal { Tick = g.Tick, Pos = g.Pos, Kind = g.Kind }; } }
    public bool Explored(int c) => w.Vision.State(me, c) != 0; public bool Visible(int c) => w.Vision.State(me, c) == 2; public bool CanPlace(int t, int x, int y) => cmd.CheckSite(me, t, x, y) == Site.Ok; public bool Seals(int x, int y, int a, int b) => w.Cfg.Rule >= 4 && w.Seals(known, x, y, a, b, 1); public bool TechDone(int t) => p.Tech[t] == 2; public float KilnHeld(int q) => w.Players[q].KilnHeld * SimConst.Dt;

    public Func<CmdKind, int, int[], bool> Filter;   // 自检时可以只让电脑管经济，兵由试玩脚本调动
    public Func<Cmd, int[], bool> Hand;   // 自检时命令不直接执行，交给会动鼠标键盘的手去做
    public bool Issue(in AI.AiCommand c, ReadOnlySpan<int> ids) {
        var k = c.Kind switch { AI.CmdKind.Move => CmdKind.Move, AI.CmdKind.AttackMove => CmdKind.AttackMove, AI.CmdKind.Attack => CmdKind.Attack, AI.CmdKind.Retreat => CmdKind.Retreat, AI.CmdKind.Stop => CmdKind.Stop, AI.CmdKind.Hold => CmdKind.Hold, AI.CmdKind.Gather => CmdKind.Gather, AI.CmdKind.PickShard => CmdKind.PickShard, AI.CmdKind.Repair => CmdKind.Repair, AI.CmdKind.Build => CmdKind.Build, AI.CmdKind.Train => CmdKind.Train, AI.CmdKind.Research => CmdKind.Research, AI.CmdKind.Rally => CmdKind.Rally, _ => CmdKind.Resign };
        if (Hand != null) return Hand(new Cmd { Kind = k, Player = (byte)me, Count = c.Count, Queue = c.Queue, Type = c.Type, Target = c.Target, Pos = c.Pos }, ids.ToArray()); if (Filter != null && !Filter(k, c.Type, ids.ToArray())) return true; Issued[(int)k]++; bool ok = cmd.Execute(new Cmd { Kind = k, Player = (byte)me, Count = c.Count, Queue = c.Queue, Type = c.Type, Target = c.Target, Pos = c.Pos }, ids); if (!ok) { var key = k + ":" + cmd.LastError + (k is CmdKind.Build or CmdKind.Train or CmdKind.Research ? ":" + c.Type : ""); Rejects[key] = Rejects.GetValueOrDefault(key) + 1; } return ok;
    }
}
