// 每个单位的命令状态机。只决定“想做什么、想往哪走”，真正的位移由避让模块给出。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class OrderSystem {
    const float Leash = 6;
    readonly World w; public OrderSystem(World w) { this.w = w; }

    // ---- 命令的更替 ----
    public void Replace(int s, in Order o) {
        ref var u = ref w.U[s]; bool same = u.Cur.Kind == OrderKind.Attack && o.Kind == OrderKind.Attack && u.Cur.Target == o.Target, keep = same || o.Kind is OrderKind.AttackMove or OrderKind.Hold or OrderKind.Patrol || o.Kind == OrderKind.Attack && o.Target == u.TargetId;
        w.Combat.Interrupt(s, keep); if (u.Cur.Kind == OrderKind.Retreat && o.Kind != OrderKind.Retreat) u.Cool = Math.Max(u.Cool, (short)20); if (o.Kind == OrderKind.Retreat && u.Cur.Kind != OrderKind.Retreat) w.Events.Add(Ev.RetreatStart, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type);
        Drop(s, ref u.Cur); for (int i = 0; i < u.QCount; i++) Drop(s, ref w.Queue[s * World.QueueMax + i]); u.QCount = 0; Begin(s, o, keep);
    }
    public bool Append(int s, in Order o) { ref var u = ref w.U[s]; if (u.Cur.Kind == OrderKind.Idle) { Begin(s, o, false); return true; } if (u.QCount == World.QueueMax) return false; w.Queue[s * World.QueueMax + u.QCount++] = o; return true; }
    void Begin(int s, in Order o, bool keepTarget) {
        ref var u = ref w.U[s]; if (o.Kind != OrderKind.Gather || u.NodeId != o.Target) w.Gather.Leave(s); u.Cur = o; u.Stage = 0; u.WorkTicks = 0; u.Stall = 0; u.Best = float.MaxValue; u.Wait = 0; u.Later = default; u.Flags |= UnitFlag.Fresh; if (!keepTarget) u.TargetId = 0;
        if (o.Kind == OrderKind.Idle) { u.Guard = w.A.Pos[s]; w.Move.Release(s); } if (o.Kind == OrderKind.Attack) { int t = w.Slot(o.Target); u.LastSeen = t >= 0 ? w.A.Pos[t] : o.Pos; }
    }
    /// 当前命令完成，接着做队列里的下一条。
    public void Finish(int s) {
        ref var u = ref w.U[s]; if (u.QCount == 0) { Begin(s, default, false); return; } int q = s * World.QueueMax; var next = w.Queue[q]; for (int i = 1; i < u.QCount; i++) w.Queue[q + i - 1] = w.Queue[q + i]; w.Queue[q + --u.QCount] = default; Begin(s, next, false);
    }
    void Drop(int s, ref Order o) { if ((o.Flags & OrderFlag.Paid) != 0) { var p = w.Players[w.E[s].Player]; var d = p.D.Buildings[o.Type]; if (!Pass(s, o)) { p.Refund(d.Clay, d.Glaze); w.Events.Add(Ev.BuildDropped, p.Index, w.E[s].Id, new(o.Pos.X + d.W * .5f, o.Pos.Y + d.H * .5f), o.Type); } } o = default; }
    /// 领头的工人走开或倒下时，付过的钱转给同去这处工地的下一名工人；一个都没有了才退款。
    bool Pass(int s, in Order o) { for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (t == s || w.E[t].Player != w.E[s].Player) continue; if (Same(w.U[t].Cur, o)) { w.U[t].Cur.Flags |= OrderFlag.Paid; return true; } for (int i = 0; i < w.U[t].QCount; i++) if (Same(w.Queue[t * World.QueueMax + i], o)) { w.Queue[t * World.QueueMax + i].Flags |= OrderFlag.Paid; return true; } } return false; }
    public static bool Same(in Order a, in Order b) => a.Kind == OrderKind.Build && b.Kind == OrderKind.Build && a.Target == 0 && b.Target == 0 && a.Type == b.Type && a.Pos == b.Pos;
    public void Clear(int s) { ref var u = ref w.U[s]; Drop(s, ref u.Cur); for (int i = 0; i < u.QCount; i++) Drop(s, ref w.Queue[s * World.QueueMax + i]); u.QCount = 0; w.Gather.Leave(s); w.Move.Release(s); }

    // ---- 每步 ----
    public void Tick() {
        for (int k = 0; k < w.UnitCount; k++) {
            int s = w.Units[k]; ref var u = ref w.U[s]; w.Want[s] = default; w.A.Anchored[s] = false; u.Flags &= ~UnitFlag.Moving; if (u.Cur.Kind != OrderKind.Gather) w.A.Radius[s] = w.UDef(s).Radius;
            if (u.MoveTicks >= w.R(s).PlungeTicks && w.UDef(s).Has(Ability.Plunge)) u.Flags |= UnitFlag.Plunge; else if (u.Still > 20) u.Flags &= ~UnitFlag.Plunge;
            if (u.ForceTicks > 0 || u.ChargeTicks > 0) { w.A.Anchored[s] = true; continue; }
            if (w.Has(s, EntFlag.Flooded)) { w.Combat.Abort(s); u.TargetId = 0; u.CastTicks = 0; w.A.Anchored[s] = true; continue; }
            if (w.E[s].StunTicks > 0) { w.A.Anchored[s] = true; continue; }
            if (u.CastTicks > 0) { w.A.Anchored[s] = true; w.Abilities.Cast(s); continue; }
            if (w.Abilities.Deploying(s)) { w.A.Anchored[s] = true; continue; }
            Run(s, ref u); if (w.SteerBits != null) w.SteerBits[s] = u.Cur.Kind switch { OrderKind.Retreat => 1 | 16, OrderKind.Gather or OrderKind.Build or OrderKind.Return or OrderKind.PickShard or OrderKind.Repair => 2, OrderKind.Hold => 0, _ => u.TargetId == 0 || Far(s, ref u) ? (byte)16 : (byte)0 };
            if (u.Deploy != DeployState.Packed || u.Phase == Phase.Windup) { w.A.Anchored[s] = true; w.Want[s] = default; }
        }
    }
    /// 避让结算之后：击退、冲撞、涉险自救这三种位移不归避让模块管。
    public void AfterSteering() {
        for (int k = 0; k < w.UnitCount; k++) {
            int s = w.Units[k]; ref var u = ref w.U[s]; if (u.ForceTicks > 0) { u.ChargeTicks = 0; w.Move.Slide(s); } else if (w.Has(s, EntFlag.Flooded)) { u.ChargeTicks = 0; if (w.E[s].StunTicks == 0) w.Status.SwimOut(s); } else if (u.ChargeTicks > 0) { if (w.E[s].StunTicks > 0) u.ChargeTicks = 0; else w.Abilities.Charge(s); } else if (u.Way != Vector2.Zero) u.Way = default;
        }
    }
    /// 离能出手的距离还远，仍算在赶路。
    bool Far(int s, ref UnitState u) { int t = w.Slot(u.TargetId); return t < 0 || w.Gap(s, t) > (w.Combat.Weapon(s)?.Range ?? 0) + 2; }
    bool Packed(int s) { if (w.U[s].Deploy == DeployState.Packed) return true; w.Abilities.Pack(s); return false; }
    void Walk(int s, ref UnitState u) {
        if (!Packed(s)) return; bool tide = u.Later != Vector2.Zero;
        if (tide && (w.Tick + s) % 20 == 0) {   // 在岸边等潮：能走通了就接着赶路；已经落到低潮还是不通，说明另有阻隔，就此停下
            var q = w.Reach(s, u.Later); if (Det.Dist(q, u.Later) < 1) { u.Cur.Pos = u.Cur.Dest = u.Later; u.Later = default; u.Stall = 0; u.Best = float.MaxValue; tide = false; }
            else if (w.Tide.PhaseAt(w.Tick, out float left) == TidePhase.Low && left < w.Tide.LowSeconds - 6) { u.Later = default; Finish(s); return; }
        }
        if (w.Move.Arrived(s, u.Cur.Dest)) { if (!tide) Finish(s); return; }
        if (u.Stall > 0 && u.Stall % 16 == 0 && w.Move.Cut(s)) {   // 潮水或新墙切断了去路：改去最近的可达处；只是潮水的话，在那里等到退潮再走
            var goal = u.Cur.Pos; var g = w.Reach(s, goal); if (!tide && Det.Dist(g, goal) > 1 && w.Tide.PhaseAt(w.Tick, out _) != TidePhase.Low && w.Tide.JoinedAtLow(w.A.Move[s], w.Map.CellOf(w.A.Pos[s]), w.Map.CellOf(goal), w.Cfg.Rule >= 4 ? w.Tide.RoundOf(w.Tick) + 1 : 0)) { u.Later = goal; tide = true; w.Events.Add(Ev.TideWait, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type); }
            if (!tide && w.Cfg.Rule >= 4 && Det.Dist(g, goal) < .6f && u.Wait < 4) { u.Wait++; u.Stall = 0; w.Move.ToGoal(s, u.Cur.Pos, u.Cur.Dest); return; }   // 明明走得到，多半是流场还没重算完，再等一等
            if (!tide && (Det.Dist(g, w.A.Pos[s]) < 1.2f || Det.Dist(g, goal) < .6f)) { Finish(s); return; } u.Cur.Pos = u.Cur.Dest = g; u.Stall = 0; u.Best = float.MaxValue;
        }
        w.Move.ToGoal(s, u.Cur.Pos, u.Cur.Dest);
    }
    void Run(int s, ref UnitState u) {
        var d = w.UDef(s);
        switch (u.Cur.Kind) {
            case OrderKind.Idle: Idle(s, ref u, d); break;
            case OrderKind.Move: Walk(s, ref u); break;
            case OrderKind.AttackMove:
                if (d.Has(Ability.Mend) ? w.Mend.Auto(s, 4) : d.Role != Role.Worker && w.Combat.AutoFight(s, w.Combat.AcquireRadius(s), u.Deploy == DeployState.Packed)) break; if (u.Phase == Phase.Ready) Walk(s, ref u); break;
            case OrderKind.Patrol:
                if (d.Has(Ability.Mend) ? w.Mend.Auto(s, 4) : w.Combat.AutoFight(s, w.Combat.AcquireRadius(s), true)) break;
                if (!Packed(s)) break; if (w.Move.Arrived(s, u.Cur.Pos)) { (u.Cur.Pos, u.Cur.Dest) = (u.Cur.Dest, u.Cur.Pos); u.Stall = 0; u.Best = float.MaxValue; } w.Move.ToGoal(s, u.Cur.Pos, u.Cur.Pos); break;
            case OrderKind.Hold: w.A.Anchored[s] = true; if (d.Has(Ability.Mend)) w.Mend.Auto(s, 0); else w.Combat.AutoFight(s, w.Combat.Weapon(s)?.Range ?? 0, false); break;
            case OrderKind.Attack: AttackOrder(s, ref u); break;
            case OrderKind.Retreat: Retreat(s, ref u); break;
            case OrderKind.Gather: case OrderKind.PickShard: case OrderKind.Return: w.Gather.Tick(s); break;
            case OrderKind.Build: w.Build.Builder(s); break;
            case OrderKind.Repair: w.Mend.Repair(s); break;
            case OrderKind.Deploy: if (Det.Dist(w.A.Pos[s], u.Cur.Dest) > .6f && !w.Move.Arrived(s, u.Cur.Dest)) { if (Packed(s)) w.Move.ToGoal(s, u.Cur.Pos, u.Cur.Dest); } else { w.Abilities.SetUp(s); Finish(s); } break;
            case OrderKind.Undeploy: if (Packed(s)) Finish(s); break;
            case OrderKind.Surge: if (u.AbilityCool == 0) w.Abilities.StartSurge(s, Det.Norm(u.Cur.Pos - w.A.Pos[s])); Finish(s); break;
            case OrderKind.Charge: { int t = w.Slot(u.Cur.Target); if (w.Combat.Valid(s, t) && u.AbilityCool == 0) { float gap = w.Gap(s, t); if (gap <= w.R(s).ChargeMax && w.LineClear(w.A.Pos[s], w.A.Pos[t], w.A.Move[s], w.A.Radius[s] * .9f)) { w.Abilities.StartCharge(s, t, gap); Finish(s); } else w.Move.Chase(s, t); } else Finish(s); break; }
        }
    }
    void Idle(int s, ref UnitState u, UnitDef d) {
        if (d.Role == Role.Worker) return; bool set = u.Deploy != DeployState.Packed; if (d.Has(Ability.Mend)) { if (w.Mend.Auto(s, 6)) return; }
        else if (d.Weapons.Length > 0) {
            float away = Det.Dist(w.A.Pos[s], u.Guard); int t = w.Slot(u.TargetId); var wp = w.Combat.Weapon(s); bool tooFar = away > Leash && u.Phase == Phase.Ready && (t < 0 || wp == null || w.Gap(s, t) > wp.Range);
            if (tooFar) { u.TargetId = 0; u.Wait = 30; } if (u.Wait > 0) u.Wait--; else if (w.Combat.AutoFight(s, set ? wp?.Range ?? 0 : w.Combat.AcquireRadius(s), !set)) return;
        }
        float off = Det.Dist(w.A.Pos[s], u.Guard); if (!set && off > (u.Flow > 0 ? .4f : 1.5f) && u.Stall < (off < 4 ? 8 : 40)) w.Move.ToGoal(s, u.Guard, u.Guard); else if (u.Flow > 0) { w.Move.Release(s); u.Guard = w.A.Pos[s]; u.Stall = 0; }   // 原来的位置被同伴占了，就在身边站定，不来回挤
    }
    void AttackOrder(int s, ref UnitState u) {
        int t = w.Slot(u.Cur.Target); if (w.Combat.Valid(s, t)) { u.LastSeen = w.A.Pos[t]; w.Combat.Engage(s, t, true); return; }
        if (u.Phase != Phase.Ready) { w.A.Anchored[s] = true; if (t < 0 && u.Phase == Phase.Backswing) { Finish(s); } return; }
        if (t < 0 || w.Has(t, EntFlag.Doomed) || !Packed(s) || w.Move.Arrived(s, u.LastSeen) || Det.Dist(w.A.Pos[s], u.LastSeen) < 1.5f) { if (u.Deploy == DeployState.Packed || t < 0) Finish(s); return; } w.Move.ToGoal(s, u.LastSeen, u.LastSeen);   // 目标进了迷雾：走到最后看见的地方
    }
    void Retreat(int s, ref UnitState u) {
        if (!Packed(s)) return; int t = w.Slot(u.TargetId); if (t < 0 || (w.Tick + s) % 20 == 0) { t = Haven(s); u.TargetId = t < 0 ? 0 : w.E[t].Id; }
        if (t < 0 || w.Gap(s, t) <= 2.5f || u.Stall > 240) { w.Events.Add(Ev.RetreatEnd, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type); Finish(s); return; } w.Move.ToBuilding(s, t);
    }
    int Haven(int s) { int best = -1; float bd = float.MaxValue; for (int pass = 0; pass < 2 && best < 0; pass++) for (int i = 0; i < w.BldCount; i++) { int b = w.Blds[i]; if (w.E[b].Player != w.E[s].Player || !w.Done(b) || pass == 0 && !w.BDef(b).Kiln) continue; float g = w.Gap(s, b); if (g < bd) { bd = g; best = b; } } return best; }
}
