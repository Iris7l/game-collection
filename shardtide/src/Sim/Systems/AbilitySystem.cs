// 架设、冲撞、涌浪、揭示。冲撞与涌浪既会自动使用，也能手动下令；手动一次只让一名最合适的单位出手（见 CommandSystem）。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class AbilitySystem {
    readonly World w; public AbilitySystem(World w) { this.w = w; }
    void Say(Ev e, int s, float v = 0, Vector2 to = default) => w.Events.Add(e, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type, 0, v, to);

    // ---- 架设 ----
    public void SetUp(int s) { ref var u = ref w.U[s]; if (u.Deploy != DeployState.Packed) return; w.Combat.Abort(s); u.Deploy = DeployState.Setting; u.DeployTicks = (short)w.R(s).DeploySetup; Say(Ev.DeployStart, s, u.DeployTicks); }
    public void Pack(int s) { ref var u = ref w.U[s]; w.A.Anchored[s] = true; if (u.Deploy != DeployState.Deployed) return; w.Combat.Abort(s); u.Deploy = DeployState.Packing; u.DeployTicks = (short)w.R(s).DeployPack; Say(Ev.PackStart, s, u.DeployTicks); }
    /// 正在架起或收起时返回 true，本步别的事都不做。
    public bool Deploying(int s) {
        ref var u = ref w.U[s]; if (u.Deploy is DeployState.Packed or DeployState.Deployed) return false; if (--u.DeployTicks > 0) return true;
        bool up = u.Deploy == DeployState.Setting; u.Deploy = up ? DeployState.Deployed : DeployState.Packed; u.DeployTicks = 0; u.Cool = Math.Max(u.Cool, (short)1); Say(up ? Ev.DeployDone : Ev.PackDone, s); return true;
    }

    // ---- 冲撞 ----
    public bool TryCharge(int s, int t, float gap) {
        ref var u = ref w.U[s]; var r = w.R(s); if (u.AbilityCool > 0 || (u.Flags & UnitFlag.NoAuto) != 0 || !w.IsUnit(t) || gap < r.ChargeMin || gap > r.ChargeMax || !w.LineClear(w.A.Pos[s], w.A.Pos[t], w.A.Move[s], w.A.Radius[s] * .9f)) return false; StartCharge(s, t, gap); return true;
    }
    public void StartCharge(int s, int t, float gap) {
        ref var u = ref w.U[s]; var r = w.R(s); w.Combat.Abort(s); float v = w.UDef(s).Speed * r.ChargeSpeed; u.ChargeTarget = w.E[t].Id; u.ChargeTicks = (short)((r.ChargeMax + 3) / (v * SimConst.Dt)); u.AbilityCool = (short)r.ChargeCool; u.CastDir = Det.Norm(w.A.Pos[t] - w.A.Pos[s]); Say(Ev.ChargeStart, s, gap, w.A.Pos[t]);
    }
    public void Charge(int s) {
        ref var u = ref w.U[s]; var r = w.R(s); u.ChargeTicks--; int goal = w.Slot(u.ChargeTarget); var pos = w.A.Pos[s]; if (goal >= 0 && w.IsUnit(goal)) u.CastDir = Det.Norm(w.A.Pos[goal] - pos); var dir = u.CastDir; float v = w.A.MaxSpeed[s] * r.ChargeSpeed;
        w.A.Facing[s] = Det.Angle(dir); w.A.Vel[s] = dir * v; Span<int> near = stackalloc int[32]; int c = w.Space.Query(pos, w.A.Radius[s] + .25f + v * SimConst.Dt, near), hit = -1; float best = float.MaxValue;
        for (int i = 0; i < c; i++) {
            int t = near[i]; if (!w.IsUnit(t) || !w.Hostile(s, t)) continue; var to = w.A.Pos[t] - pos; if (Det.Dot(to, dir) < 0) continue; float side = Det.Cross(dir, to), wide = w.A.Radius[s] + w.A.Radius[t], g = w.Gap(s, t);
            if (t == goal || MathF.Abs(side) < wide * .7f) { if (g < best) { best = g; hit = t; } } else if (w.A.Mass[t] <= r.ChargeMass) w.Move.Push(t, new Vector2(-dir.Y, dir.X) * (side >= 0 ? 1 : -1), .7f);
        }
        if (hit >= 0) {
            u.ChargeTicks = 0; w.A.Vel[s] = default; if (r.BraceStops && w.Has(hit, EntFlag.Braced)) { w.E[s].StunTicks = Math.Max(w.E[s].StunTicks, (short)r.ChargeStun); Say(Ev.ChargeBlocked, s, 0, w.A.Pos[hit]); return; }
            w.Damage.Special(s, hit, r.ChargeDamage, r.ChargePush, dir, r.ChargeStun); Say(Ev.ChargeHit, s, r.ChargeDamage, w.A.Pos[hit]); return;
        }
        if (!w.Free(pos + dir * (w.A.Radius[s] * .5f + v * SimConst.Dt), w.A.Move[s]) || !w.Move.Shift(s, dir * (v * SimConst.Dt)) || goal < 0) { u.ChargeTicks = 0; w.A.Vel[s] = default; }
    }

    // ---- 涌浪 ----
    public bool TryAutoSurge(int s) {
        ref var u = ref w.U[s]; if (u.AbilityCool > 0 || (u.Flags & UnitFlag.NoAuto) != 0 || u.Phase != Phase.Ready) return false; int t = w.Slot(u.TargetId); if (t < 0) return false; var dir = Det.Norm(w.NearestPoint(s, t) - w.A.Pos[s]); if (InFan(s, dir, false) < 3) return false; StartSurge(s, dir); return true;
    }
    public void StartSurge(int s, Vector2 dir) { ref var u = ref w.U[s]; w.Combat.Abort(s); u.CastDir = dir; u.CastTicks = (short)w.R(s).SurgeWindup; u.AbilityCool = (short)w.R(s).SurgeCool; Say(Ev.SurgeStart, s, u.CastTicks, w.A.Pos[s] + dir * w.R(s).SurgeRange); }
    public void Cast(int s) { ref var u = ref w.U[s]; w.Combat.FaceTo(s, w.A.Pos[s] + u.CastDir); if (--u.CastTicks > 0) return; InFan(s, u.CastDir, true); Say(Ev.SurgeRelease, s, 0, w.A.Pos[s] + u.CastDir * w.R(s).SurgeRange); }
    int InFan(int s, Vector2 dir, bool hit) {
        var r = w.R(s); Span<int> near = stackalloc int[128]; int n = 0, c = w.Space.Query(w.A.Pos[s], w.A.Radius[s] + r.SurgeRange, near);
        for (int i = 0; i < c; i++) { int t = near[i]; if (!w.IsUnit(t) || !w.Hostile(s, t) || w.Gap(s, t) > r.SurgeRange) continue; var to = Det.Norm(w.A.Pos[t] - w.A.Pos[s]); if (Det.Dot(to, dir) < r.SurgeCos) continue; n++; if (hit) w.Damage.Special(s, t, r.SurgeDamage, r.SurgePush, to, r.SurgeStun); } return n;
    }
    // ---- 潜行 ----
    public int OtherBurrow(int b, Vector2 near) { int best = -1; float bd = float.MaxValue; for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (t == b || w.E[t].Player != w.E[b].Player || !w.Done(t) || !w.BDef(t).Has(Ability.Burrow)) continue; float d = Det.Dist(near, w.A.Pos[t]); if (d < bd) { bd = d; best = t; } } return best; }
    /// 把 b 洞口周围的部队送到 t 洞口。工人不算在内；人口有上限，离洞口近的先走。
    public bool Burrow(int b, int t) {
        var r = w.R(b); int left = r.BurrowSupply, n = 0; var at = w.A.Pos[t]; Span<int> go = stackalloc int[64]; int c = 0; for (int k = 0; k < w.UnitCount && c < 64; k++) { int s = w.Units[k]; if (w.E[s].Player == w.E[b].Player && w.UDef(s).Role != Role.Worker && w.Gap(s, b) <= r.BurrowReach) go[c++] = s; }
        for (int i = 1; i < c; i++) { int v = go[i], j = i - 1; while (j >= 0 && (w.Gap(go[j], b) > w.Gap(v, b))) { go[j + 1] = go[j]; j--; } go[j + 1] = v; }
        for (int i = 0; i < c; i++) { int s = go[i]; int q = w.UDef(s).Supply; if (q > left) continue; left -= q; w.Orders.Replace(s, default); var p = w.FreeSpot(at + Det.Dir(n * 2.4f) * (2.2f + n * .12f), w.A.Move[s], w.A.Radius[s]); w.A.Pos[s] = p; w.A.Vel[s] = default; w.U[s].Guard = p; w.E[s].DampTicks = (short)Math.Min(short.MaxValue, r.DampTicks); n++; }
        if (n == 0) return false; w.B[b].AbilityCool = w.B[t].AbilityCool = r.BurrowCool; Say(Ev.Burrowed, b, n, at); return true;
    }
    public void Reveal(int s, Vector2 p) { var r = w.R(s); for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (w.UDef(t).Faction == "ny" && w.Hostile(s, t) && Det.Dist(w.A.Pos[t], p) <= r.RevealRadius) w.E[t].ShownTicks = (short)Math.Max((int)w.E[t].ShownTicks, r.RevealTicks); }  w.B[s].AbilityCool = r.RevealCool; foreach (var q in w.Players) if (q.Team == w.Players[w.E[s].Player].Team) w.Vision.Reveal(q.Index, p, r.RevealRadius, r.RevealTicks); Say(Ev.Reveal, s, r.RevealRadius, p); }
}
