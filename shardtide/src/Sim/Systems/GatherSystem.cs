// 采集往返、坑位预约、捡碎片。滩涂坑被淹后，工人先交掉手里的泥，再找附近能采的坑；都没有就在泥仓旁等退潮，水一退自己回去。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class GatherSystem {
    const float Reach = .35f; const byte GoNode = 0, Mining = 1, GoDrop = 2, WaitTide = 3;
    readonly World w; public GatherSystem(World w) { this.w = w; }

    // ---- 坑位 ----
    public void Leave(int s) { ref var u = ref w.U[s]; if (u.NodeId == 0) return; int n = w.NodeIndex(u.NodeId), id = w.E[s].Id; if (n >= 0) { ref var d = ref w.Nodes[n]; if (d.User0 == id) d.User0 = 0; if (d.User1 == id) d.User1 = 0; if (d.User2 == id) d.User2 = 0; } u.NodeId = 0; }
    static int Used(in Node d) => (d.User0 != 0 ? 1 : 0) + (d.User1 != 0 ? 1 : 0) + (d.User2 != 0 ? 1 : 0);
    static int SlotOf(in Node d, int id) => d.User0 == id ? 0 : d.User1 == id ? 1 : d.User2 == id ? 2 : -1;
    bool Join(int s, int n) {
        ref var d = ref w.Nodes[n]; int id = w.E[s].Id; if (w.U[s].NodeId != d.Id) Leave(s); int at = SlotOf(d, id);
        if (d.User0 == 0 && at != 0) { Clear(ref d, id); d.User0 = id; } else if (d.User1 == 0 && at is not (0 or 1)) { Clear(ref d, id); d.User1 = id; } else if (at < 0) { if (d.User2 != 0) return false; d.User2 = id; }   // 好位子空出来就顶上去
        w.U[s].NodeId = d.Id; w.U[s].NodeSlot = (byte)SlotOf(d, id); return true;
    }
    static void Clear(ref Node d, int id) { if (d.User0 == id) d.User0 = 0; if (d.User1 == id) d.User1 = 0; if (d.User2 == id) d.User2 = 0; }
    public bool Minable(in Node d) => d.Kind is NodeKind.UplandPit or NodeKind.FlatPit or NodeKind.Glaze or NodeKind.Wreck && d.Amount > 0;
    /// 现在能不能采：水深不超过许可，并且接下来的 horizon 步里也不会淹掉。
    bool Dry(int s, in Node d, int horizon) { var r = w.R(s); float allow = MathF.Min(r.ShallowGather, r.ShallowDepth); if (w.UDef(s).Move != MoveClass.Light) allow = 9; return w.Tide.Level - d.Height <= allow && !w.Tide.Floods(d.Height, allow, w.Tick, horizon); }
    int Another(int s, Vector2 around, bool glaze, float radius, bool allowThird) {
        int best = -1; float bd = radius; for (int i = 0; i < w.NodeCount; i++) { ref var d = ref w.Nodes[i]; if (!Minable(d) || (d.Kind == NodeKind.Glaze) != glaze || Used(d) >= (allowThird ? 3 : 2) || d.Id == w.U[s].SkipId && w.Tick < w.U[s].SkipUntil || !Dry(s, d, 60)) continue; float g = Det.Dist(around, new(d.X + d.W * .5f, d.Y + d.H * .5f)); if (g < bd) { bd = g; best = i; } } return best;
    }

    public Order NodeOrder(int n) { ref var d = ref w.Nodes[n]; return new Order { Kind = OrderKind.Gather, Target = d.Id, Pos = new(d.X + d.W * .5f, d.Y + d.H * .5f), Type = d.Kind == NodeKind.Glaze ? (short)1 : (short)0 }; }
    /// 一群工人同时受命时，依次分到附近没坐满的坑。
    public int Spread(int s, int first) { ref var d = ref w.Nodes[first]; int claimed = 0; for (int i = 0; i < w.UnitCount; i++) { int t = w.Units[i]; if (t != s && w.U[t].Cur.Kind == OrderKind.Gather && w.U[t].Cur.Target == d.Id) claimed++; } if (claimed < 2) return first; int best = first, load = claimed; for (int i = 0; i < w.NodeCount; i++) { ref var o = ref w.Nodes[i]; if (i == first || o.Kind != d.Kind || !Minable(o) || Det.Dist(new(o.X, o.Y), new(d.X, d.Y)) > 14) continue; int c = 0; for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (t != s && w.U[t].Cur.Kind == OrderKind.Gather && w.U[t].Cur.Target == o.Id) c++; } if (c < load) { load = c; best = i; } } return best; }
    /// 没有吩咐时就近找一处能采的泥坑（宁可去人少的）。
    public bool Auto(int s, float radius) { int n = Another(s, w.A.Pos[s], false, radius, false); if (n < 0) n = Another(s, w.A.Pos[s], false, radius, true); if (n < 0) return false; w.Orders.Replace(s, NodeOrder(n)); return true; }

    public void Tick(int s) {
        ref var u = ref w.U[s]; w.A.Radius[s] = .2f;                                                              // 采集途中彼此让得开，不在坑边挤成一团
        if (u.Cur.Kind == OrderKind.Return) { if (u.Carry <= 0 || Drop(s, ref u)) w.Orders.Finish(s); return; } if (u.Cur.Kind == OrderKind.PickShard) { Pick(s, ref u); return; }
        if (u.Stage == GoDrop) { if (u.Carry <= 0 || Drop(s, ref u)) { u.Stage = GoNode; if (u.QCount > 0) w.Orders.Finish(s); } return; }
        if (u.Stage == GoNode && u.Stall > 24 && w.Move.Cut(s)) { u.SkipId = u.Cur.Target; u.SkipUntil = w.Tick + 200; u.Stall = 0; u.Best = float.MaxValue; int alt = Another(s, u.Cur.Pos, u.Cur.Type == 1, 18, true); if (alt >= 0) Retarget(ref u, alt); else Sleep(s, ref u); return; }   // 路被潮水或屋子切断：换一处，或先回去等
        int n = w.NodeIndex(u.Cur.Target); bool glaze = u.Cur.Type == 1; var at = u.Cur.Pos;
        if (u.Stage == WaitTide) { if ((w.Tick + s) % 10 != 0) { if (u.Wait > 0) Home(s); return; } if (n >= 0 && Dry(s, w.Nodes[n], 100) && !(u.SkipId == u.Cur.Target && w.Tick < u.SkipUntil)) u.Stage = GoNode; else { int o = Another(s, at, glaze, 18, true); if (o < 0) { u.Wait = 10; return; } Retarget(ref u, o); n = o; } u.Wait = 0; }
        if (n < 0 || !Minable(w.Nodes[n])) { int o = Another(s, at, glaze, 18, true); if (o < 0) { if (u.Carry > 0) { u.Stage = GoDrop; return; } if (n >= 0 || Exists(at, glaze)) { Sleep(s, ref u); return; } w.Orders.Finish(s); return; } Retarget(ref u, o); n = o; }
        ref var d = ref w.Nodes[n]; if (!Dry(s, d, u.Stage == Mining ? 20 : 50)) { u.WorkTicks = 0; if (u.Carry > 0) { u.Stage = GoDrop; return; } int o = Another(s, at, glaze, 18, true); if (o >= 0) { Retarget(ref u, o); return; } Sleep(s, ref u); return; }
        if (!Join(s, n)) { int o = Another(s, at, glaze, 18, true); if (o >= 0) { Retarget(ref u, o); return; } if (u.Carry > 0) u.Stage = GoDrop; else if (Det.RectDist(w.A.Pos[s], d.X, d.Y, d.W, d.H) > 3) w.Move.ToNode(s, n); return; }
        if (u.NodeSlot == 2 && u.Stage == GoNode && u.WorkTicks == 0) { int o = Another(s, at, glaze, 10, false); if (o >= 0) { Retarget(ref u, o); return; } }   // 宁可多走几步，也不做第三个人
        if (u.Stage == GoNode) { if (Det.RectDist(w.A.Pos[s], d.X, d.Y, d.W, d.H) - .38f > Reach) { w.Move.ToNode(s, n); return; } u.Stage = Mining; u.WorkTicks = w.R(s).MineTicks; }
        w.A.Anchored[s] = true; w.Combat.FaceTo(s, new(d.X + d.W * .5f, d.Y + d.H * .5f)); if (u.WorkTicks % 16 == 0) w.Events.Add(Ev.GatherHit, w.E[s].Player, w.E[s].Id, w.A.Pos[s], (int)d.Kind, d.Id); if (--u.WorkTicks > 0) return;
        var r = w.R(s); float trip = d.Kind switch { NodeKind.UplandPit => r.UplandTrip, NodeKind.FlatPit => r.FlatTrip, NodeKind.Glaze => r.GlazeTrip, _ => r.ShardCarry }; int slot = Math.Min(u.NodeSlot, r.SlotEfficiency.Length - 1); float got = MathF.Min(d.Amount, trip * r.SlotEfficiency[slot] * (w.UDef(s).Faction == "ny" && w.Tide.Level > d.Height + r.ShallowDepth ? r.UnderGather : 1)); d.Amount -= got;
        var kind = d.Kind == NodeKind.Glaze ? Cargo.Glaze : d.Kind == NodeKind.Wreck ? Cargo.Shard : Cargo.Clay; if (u.CarryKind != kind) u.Carry = 0; u.CarryKind = kind; u.Carry = got; u.Stage = GoDrop; if (d.Amount <= 0) Empty(n);
    }
    void Retarget(ref UnitState u, int n) { u.Cur.Target = w.Nodes[n].Id; u.Cur.Type = w.Nodes[n].Kind == NodeKind.Glaze ? (short)1 : (short)0; u.Stage = GoNode; u.WorkTicks = 0; }
    bool Exists(Vector2 at, bool glaze) { for (int i = 0; i < w.NodeCount; i++) if (Minable(w.Nodes[i]) && (w.Nodes[i].Kind == NodeKind.Glaze) == glaze && Det.Dist(at, new(w.Nodes[i].X, w.Nodes[i].Y)) < 18) return true; return false; }
    void Sleep(int s, ref UnitState u) { Leave(s); u.Stage = WaitTide; u.Wait = 10; }
    void Home(int s) { int b = Dropoff(s); if (b >= 0 && w.Gap(s, b) > 2 && !(w.U[s].Stall > 20 && w.Move.Cut(s))) w.Move.ToBuilding(s, b); }
    void Empty(int n) { ref var d = ref w.Nodes[n]; w.Events.Add(Ev.NodeEmpty, 255, d.Id, new(d.X + d.W * .5f, d.Y + d.H * .5f), (int)d.Kind); w.Map.Occupy(d.X, d.Y, d.W, d.H, 0); for (int i = n + 1; i < w.NodeCount; i++) w.Nodes[i - 1] = w.Nodes[i]; w.Nodes[--w.NodeCount] = default; }

    // ---- 交货 ----
    public int Dropoff(int s) { int best = -1; float bd = float.MaxValue; for (int i = 0; i < w.BldCount; i++) { int b = w.Blds[i]; if (w.E[b].Player != w.E[s].Player || !w.Done(b) || !w.BDef(b).Dropoff) continue; float g = w.Gap(s, b); if (g < bd) { bd = g; best = b; } } return best; }
    bool Drop(int s, ref UnitState u) {
        int b = Dropoff(s); if (b < 0) return false; if (w.Gap(s, b) > Reach) { if (!(u.Stall > 40 && w.Move.Cut(s))) w.Move.ToBuilding(s, b); return false; } var p = w.Players[w.E[s].Player]; var r = p.D.R; float v = u.Carry * p.Income, clay = u.CarryKind == Cargo.Clay ? v : u.CarryKind == Cargo.Shard ? v * r.ShardClay : 0, glaze = u.CarryKind == Cargo.Glaze ? v : u.CarryKind == Cargo.Shard ? v * r.ShardGlaze : 0;
        p.Clay += clay; p.Glaze += glaze; p.GatheredClay += clay; p.GatheredGlaze += glaze; w.Events.Add(Ev.Deposit, p.Index, w.E[s].Id, w.A.Pos[s], (int)u.CarryKind, w.E[b].Id, v); u.Carry = 0; u.CarryKind = Cargo.None; return true;
    }

    // ---- 碎片 ----
    void Pick(int s, ref UnitState u) {
        var r = w.R(s); if (u.CarryKind != Cargo.Shard && u.Carry > 0) u.Stage = GoDrop; if (u.Stage == GoDrop) { if (!Drop(s, ref u)) return; u.Stage = GoNode; if (u.QCount > 0) { w.Orders.Finish(s); return; } }
        int k = w.ShardIndex(u.Cur.Target); if (k < 0) { k = NearShard(s, u.Cur.Pos, 9); if (k < 0) { if (u.Carry > 0) u.Stage = GoDrop; else w.Orders.Finish(s); return; } u.Cur.Target = w.Shards[k].Id; u.Cur.Pos = w.Shards[k].Pos; u.Stall = 0; }
        var p = w.Shards[k].Pos; if (Det.Dist(w.A.Pos[s], p) > .7f) { if (u.Stall > 100 || u.Stall > 24 && w.Move.Cut(s)) { u.SkipId = u.Cur.Target; u.SkipUntil = w.Tick + 400; u.Cur.Target = 0; u.Stall = 0; return; } w.Move.ToGoal(s, p, p); return; }
        w.A.Anchored[s] = true; if (++u.WorkTicks < 8) return; u.WorkTicks = 0; float take = MathF.Min(r.ShardCarry - u.Carry, w.Shards[k].Value); u.CarryKind = Cargo.Shard; u.Carry += take; w.Shards[k].Value -= take; w.Events.Add(Ev.ShardPick, w.E[s].Player, w.Shards[k].Id, p, 0, w.E[s].Id, take);
        if (w.Shards[k].Value <= .01f) w.Shard.Remove(k); if (u.Carry >= r.ShardCarry - .01f) u.Stage = GoDrop;
    }
    /// 近处还没有别人去捡的碎片优先，免得几个人奔同一块。
    int NearShard(int s, Vector2 at, float radius) {
        int best = -1; float bd = float.MaxValue; for (int i = 0; i < w.ShardCount; i++) { ref var h = ref w.Shards[i]; if (Det.Dist(at, h.Pos) > radius || h.Id == w.U[s].SkipId && w.Tick < w.U[s].SkipUntil) continue; float d = Det.Dist(w.A.Pos[s], h.Pos); for (int k = 0; k < w.UnitCount; k++) { int o = w.Units[k]; if (o != s && w.U[o].Cur.Kind == OrderKind.PickShard && w.U[o].Cur.Target == h.Id && w.U[o].Stage == GoNode) { d += 20; break; } } if (d < bd) { bd = d; best = i; } } return best;
    }
}

sealed class ShardSystem {
    readonly World w; public ShardSystem(World w) { this.w = w; }
    public void Spill(Vector2 pos, float value, bool js = false) {
        if (value <= 0) return; if (w.Tide.Level > w.GroundAt(pos)) { w.Events.Add(Ev.ShardWashed, 255, 0, pos, 0, 0, value); return; } int decay = w.Players[0].D.R.ShardDecay;
        for (int i = 0; i < w.ShardCount; i++) if (Det.Dist(w.Shards[i].Pos, pos) < .5f || w.ShardCount == w.Shards.Length) { w.Shards[i].Value += value; w.Shards[i].Expire = w.Tick + decay; return; }
        w.Shards[w.ShardCount++] = new Shard { Id = w.NextId++, Pos = pos, Value = value, Expire = w.Tick + decay, Js = js }; w.Events.Add(Ev.ShardDrop, 255, w.NextId - 1, pos, 0, 0, value);
    }
    public void Remove(int k) { for (int i = k + 1; i < w.ShardCount; i++) w.Shards[i - 1] = w.Shards[i]; w.Shards[--w.ShardCount] = default; }
    public void Tick() { for (int i = w.ShardCount - 1; i >= 0; i--) { ref var h = ref w.Shards[i]; bool wash = w.Tide.Level > w.GroundAt(h.Pos); if (!wash && w.Tick < h.Expire) continue; w.Events.Add(wash ? Ev.ShardWashed : Ev.ShardDecayed, 255, h.Id, h.Pos, 0, 0, h.Value); Remove(i); } }
}
