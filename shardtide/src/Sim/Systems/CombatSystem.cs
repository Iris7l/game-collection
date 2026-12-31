// 攻击时序与索敌。时序：转向 → 前摇 → 出手 → 后摇（任何命令都能打断）→ 冷却。
// 间隔从前摇开始算起；前摇被打断则这一击作废，不进入冷却；只剩最后一步时先出手再执行新命令。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class CombatSystem {
    readonly World w; public CombatSystem(World w) { this.w = w; }
    public const float MinAcquire = 6.5f;

    public int WeaponIndex(int s) {
        var d = w.Def(s); if (!w.IsUnit(s)) return w.Done(s) && !w.Has(s, EntFlag.KilnFlooded) ? d.Packed : -1;
        return w.U[s].Deploy switch { DeployState.Deployed => d.Deployed, DeployState.Packed => d.Packed, _ => -1 };
    }
    public WeaponDef Weapon(int s) { int i = WeaponIndex(s); return i < 0 ? null : w.Def(s).Weapons[i]; }
    public bool Valid(int s, int t) => t >= 0 && w.Hostile(s, t) && (w.E[t].Flags & EntFlag.Doomed) == 0 && w.Sees(w.E[s].Player, t);
    bool InRange(WeaponDef wp, float gap) => gap <= wp.Range && gap >= wp.MinRange;

    /// 推进所有前摇与后摇。
    public void Tick() {
        for (int k = 0; k < w.UnitCount; k++) Advance(w.Units[k]);
        for (int k = 0; k < w.BldCount; k++) { int s = w.Blds[k]; if (w.Def(s).Packed < 0) continue; Advance(s); if (w.U[s].Phase != Phase.Windup) AutoFight(s, Weapon(s)?.Range ?? 0, false); }
    }
    void Advance(int s) {
        ref var u = ref w.U[s]; if (u.Phase == Phase.Ready) return; u.PhaseLeft--;
        if (u.Phase == Phase.Backswing) { if (u.PhaseLeft <= 0) u.Phase = Phase.Ready; return; }
        if (w.IsUnit(s) && (w.Has(s, EntFlag.Flooded) || w.E[s].StunTicks > 0 || u.ForceTicks > 0)) { Abort(s); return; }
        int t = w.Slot(u.TargetId); if (Valid(s, t)) Face(s, t); if (u.PhaseLeft <= 0) Release(s);
    }
    public void Abort(int s) { ref var u = ref w.U[s]; if (u.Phase == Phase.Windup) w.Events.Add(Ev.AttackAbort, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type); u.Phase = Phase.Ready; u.PhaseLeft = 0; }
    /// 新命令到来时调用。keep：新命令仍允许打当前目标，不重置前摇。
    public void Interrupt(int s, bool keep) { ref var u = ref w.U[s]; if (u.Phase == Phase.Windup) { if (keep) return; if (u.PhaseLeft <= 1) { Release(s); u.Phase = Phase.Ready; u.PhaseLeft = 0; } else Abort(s); } else if (!keep) { u.Phase = Phase.Ready; u.PhaseLeft = 0; } }

    /// 出手。目标在前摇中已经倒下时，就近换一个射程内的目标，免得白挥一下。
    void Release(int s) {
        ref var u = ref w.U[s]; int wi = WeaponIndex(s); if (wi < 0) { Abort(s); return; } var wp = w.Def(s).Weapons[wi]; int t = w.Slot(u.TargetId);
        if (!Valid(s, t) || w.Gap(s, t) > wp.Range + 1) { t = Acquire(s, wp, wp.Range, false); if (t < 0) { Abort(s); return; } u.TargetId = w.E[t].Id; }
        var k = w.Damage.Snapshot(s, wi); if ((u.Flags & UnitFlag.Plunge) != 0) { k.Extra = w.R(s).PlungeDamage; u.Flags &= ~UnitFlag.Plunge; u.MoveTicks = 0; }
        if (w.E[s].AmbushTicks > 0 && w.IsUnit(s) && w.UDef(s).Has(Ability.Ambush)) k.Extra += w.R(s).AmbushDamage; w.E[s].AmbushTicks = 0;
        u.Phase = Phase.Backswing; u.PhaseLeft = (short)wp.Backswing; u.Cool = (short)Math.Max(0, wp.Period - wp.Windup); w.Events.Add(Ev.Strike, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type, w.E[t].Id, wi, w.A.Pos[t]);
        if (wp.ConeRadius > 0) Cone(s, k, wp, Det.Norm(w.NearestPoint(s, t) - w.A.Pos[s])); else if (wp.Projectile > 0) w.Projectiles.Launch(s, t, k, wp); else w.Damage.Splash(k, w.NearestPoint(s, t), t);
    }
    void Cone(int s, in Strike k, WeaponDef wp, Vector2 dir) {
        Span<int> near = stackalloc int[128]; int c = w.Space.Query(w.A.Pos[s], wp.ConeRadius + w.A.Radius[s], near);
        for (int i = 0; i < c; i++) { int t = near[i]; if (w.IsUnit(t) && w.Hostile(s, t) && w.Gap(s, t) <= wp.ConeRadius && Det.Dot(Det.Norm(w.A.Pos[t] - w.A.Pos[s]), dir) >= wp.ConeCos) w.Damage.Strike(k, t); }
        for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (w.Hostile(s, t) && w.Gap(s, t) <= wp.ConeRadius && Det.Dot(Det.Norm(w.NearestPoint(s, t) - w.A.Pos[s]), dir) >= wp.ConeCos) w.Damage.Strike(k, t); }
    }
    public bool Face(int s, int t) => !w.IsUnit(s) || FaceTo(s, w.NearestPoint(s, t));
    public bool FaceTo(int s, Vector2 p) {
        float want = Det.Angle(p - w.A.Pos[s]), diff = Det.Wrap(want - w.A.Facing[s]), step = w.A.TurnRate[s] * SimConst.Dt; w.A.Facing[s] = MathF.Abs(diff) <= step ? want : Det.Wrap(w.A.Facing[s] + (diff > 0 ? step : -step)); return MathF.Abs(diff) - step < .35f;
    }

    /// 打一个指定目标：够得着就停下出手，够不着且允许移动就追。
    public void Engage(int s, int t, bool mayMove) {
        ref var u = ref w.U[s]; var wp = Weapon(s); u.TargetId = w.E[t].Id; if (u.Phase != Phase.Ready) { w.A.Anchored[s] = true; return; } float gap = w.Gap(s, t);
        if (wp != null && InRange(wp, gap)) {
            w.A.Anchored[s] = true; if (!Face(s, t) || u.Cool > 0) return; u.Phase = Phase.Windup; u.PhaseLeft = (short)wp.Windup; w.Events.Add(Ev.AttackStart, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type, w.E[t].Id, wp.Windup, w.A.Pos[t]); return;
        }
        if (!mayMove || !w.IsUnit(s)) { if (w.IsUnit(s)) w.A.Anchored[s] = true; return; } if (u.Deploy != DeployState.Packed) { w.Abilities.Pack(s); return; }
        if (wp != null && gap < wp.MinRange) { w.Want[s] = Det.Norm(w.A.Pos[s] - w.A.Pos[t]) * w.A.MaxSpeed[s]; return; }
        if (w.UDef(s).Has(Ability.Charge) && w.Abilities.TryCharge(s, t, gap)) return; w.Move.Chase(s, t);
        if (u.Cur.Kind != OrderKind.Attack && (u.Stall > 40 || u.Stall > 8 && w.Move.Cut(s))) { u.SkipId = u.TargetId; u.SkipUntil = w.Tick + (w.Move.Cut(s) ? 160 : 50); u.TargetId = 0; u.Stall = 0; u.Best = float.MaxValue; u.Flags |= UnitFlag.Fresh; }   // 够不着或前面挤满了人：先换一个打
    }
    /// 自动交战。radius 为索敌半径（边到边）。返回是否有仗可打。
    public bool AutoFight(int s, float radius, bool mayMove) {
        ref var u = ref w.U[s]; var wp = Weapon(s); if (wp == null) return false; int t = w.Slot(u.TargetId); bool had = u.TargetId != 0;
        if (!Valid(s, t) || w.Gap(s, t) > (mayMove ? radius + 3 : wp.Range) || !mayMove && w.Gap(s, t) < wp.MinRange) { t = -1; u.TargetId = 0; }
        if (u.Phase != Phase.Ready && t >= 0) { Engage(s, t, mayMove); return true; }
        if (t < 0 && had || (u.Flags & UnitFlag.Fresh) != 0 || (w.Tick + s) % 4 == 0) { u.Flags &= ~UnitFlag.Fresh; int n = Acquire(s, wp, radius, mayMove); if (n >= 0) t = n; }
        if (t < 0) return false; if (w.IsUnit(s) && w.UDef(s).Has(Ability.Surge) && w.Abilities.TryAutoSurge(s)) return true; Engage(s, t, mayMove); return true;
    }
    public float AcquireRadius(int s) { var wp = Weapon(s); return wp == null ? 0 : MathF.Max(MinAcquire, wp.Range + 2); }

    /// 目标次序：正在打我的、能打人的、其他单位、建筑；同级里近者优先，克制者略占先，注定要倒下的（防溢出登记）排最后。
    int Acquire(int s, WeaponDef wp, float radius, bool mayMove) {
        Span<int> near = stackalloc int[256]; ref var e = ref w.E[s]; int player = e.Player, me = e.Id, current = w.U[s].TargetId, best = -1; float bs = float.MaxValue; bool building = !w.IsUnit(s); int c = w.Space.Query(w.A.Pos[s], radius + (building ? w.B[s].W * .7f : w.A.Radius[s]), near); var k = w.Damage.Snapshot(s, WeaponIndex(s));
        for (int i = 0; i < c; i++) {
            int t = near[i]; if (!w.IsUnit(t) || !Valid(s, t)) continue; float gap = w.Gap(s, t); if (mayMove && w.U[s].SkipId == w.E[t].Id && w.Tick < w.U[s].SkipUntil && gap > wp.Range) continue; if (gap > radius || !mayMove && !InRange(wp, gap)) continue; var d = w.UDef(t);
            float score = gap + (w.U[t].TargetId == me ? 0 : d.Role == Role.Army ? 3 : d.Role == Role.Worker ? 7 : 6); if (gap < wp.MinRange) score += 40; else if (gap <= wp.Range) score -= 4;
            if (w.E[t].Id == current) score -= 1.5f; float dmg = w.Damage.Compute(k, t); if (dmg > k.Base * 1.45f) score -= 2.5f; else if (dmg < k.Base * .5f) score += 2; if (w.E[t].Hp < dmg * 2) score -= 1;
            if (w.E[t].Incoming >= w.E[t].Hp && w.E[t].Id != current) score += 500; if (score < bs) { bs = score; best = t; }
        }
        if (best >= 0 && bs < 400) return best;
        if (mayMove && w.Tick - e.LastHitTick < 40) { int a = w.Slot(e.LastHitBy); if (Valid(s, a) && w.Gap(s, a) < 13) return a; }
        for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (!Valid(s, t)) continue; float gap = w.Gap(s, t); if (mayMove && w.IsUnit(s) && w.U[s].SkipId == w.E[t].Id && w.Tick < w.U[s].SkipUntil && gap > wp.Range) continue; if (gap > radius || !mayMove && !InRange(wp, gap)) continue; float score = gap + (w.Def(t).Packed >= 0 ? 20 : w.BDef(t).Role == Role.Wall ? 90 : 60) - (w.E[t].Id == current ? 1.5f : 0); if (score < bs) { bs = score; best = t; } }
        return best;
    }
}

sealed class ProjectileSystem {
    readonly World w; public ProjectileSystem(World w) { this.w = w; }
    public void Launch(int s, int t, in Strike k, WeaponDef wp) {
        if (w.ProjCount == w.Proj.Length) { w.Damage.Splash(k, w.NearestPoint(s, t), t); return; } var at = w.NearestPoint(s, t); float dist = Det.Dist(w.A.Pos[s], at); int fly = Math.Max(1, (int)MathF.Ceiling(dist / (wp.Projectile * SimConst.Dt)));
        ref var p = ref w.Proj[w.ProjCount++]; p = new Projectile { Id = w.NextId++, Pos = w.A.Pos[s], To = at, S = k, Left = fly };
        if (wp.GroundAim) p.To = at + w.A.Vel[t] * (fly * SimConst.Dt); else { p.Target = w.E[t].Id; p.Reserved = w.Damage.Compute(k, t); w.E[t].Incoming += p.Reserved; w.E[t].IncomingCount++; }
        w.Events.Add(Ev.ProjectileLaunch, k.Player, p.Id, p.Pos, k.Type, p.Target, fly * SimConst.Dt, p.To);
    }
    public void Tick() {
        int keep = 0;
        for (int i = 0; i < w.ProjCount; i++) {
            ref var p = ref w.Proj[i]; int t = p.Target > 0 ? w.Slot(p.Target) : -1; if (t >= 0) p.To = w.IsUnit(t) ? w.A.Pos[t] : p.To; float step = w.Damage.Weapon(p.S).Projectile * SimConst.Dt; var d = p.To - p.Pos; float dist = Det.Len(d); p.Left--;
            if (dist <= step || p.Target == 0 && p.Left <= 0) {
                if (t >= 0) { ref var e = ref w.E[t]; e.IncomingCount--; e.Incoming = e.IncomingCount <= 0 ? 0 : e.Incoming - p.Reserved; } w.Damage.Splash(p.S, p.To, t); w.Events.Add(Ev.ProjectileImpact, p.S.Player, p.Id, p.To, p.S.Type, p.Target); continue;
            }
            p.Pos += d * (step / dist); if (keep != i) w.Proj[keep] = p; keep++;
        }
        for (int i = keep; i < w.ProjCount; i++) w.Proj[i] = default; w.ProjCount = keep;
    }
}
