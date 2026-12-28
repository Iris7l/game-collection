// 修补与金缮。执壶、封泥匠会自动照看身边的同伴；工人听命修补；窑边歇着的伤兵由窑工慢慢补。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class MendSystem {
    readonly World w; public MendSystem(World w) { this.w = w; }
    bool Needs(int t) => w.E[t].Hp < w.E[t].HpMax - .01f || w.IsUnit(t) && (w.E[t].Flags & EntFlag.Cracked) != 0 && Gildable(t);
    bool Gildable(int t) { var r = w.R(t); return w.E[t].Gold >= r.GoldMax || w.Players[w.E[t].Player].Glaze >= GildCost(t); }
    int GildCost(int t) => (int)MathF.Ceiling(w.Def(t).Cost * w.R(t).GoldGlazePct);
    bool Taken(int t, int me) => w.E[t].MendedBy != me && w.E[t].MendedBy != 0 && w.Tick - w.E[t].MendedTick < 6;
    bool Ally(int a, int b) => w.Players[w.E[a].Player].Team == w.Players[w.E[b].Player].Team;

    /// 恢复 amount 点；补满之后继续停留则上金。
    void Pour(int by, int t, float amount) {
        ref var e = ref w.E[t]; int id = by < 0 ? -1 : w.E[by].Id; if (e.MendedBy != id || w.Tick - e.MendedTick > 20) w.Events.Add(Ev.MendStart, e.Player, e.Id, w.A.Pos[t], e.Type, id); e.MendedBy = id; e.MendedTick = w.Tick;
        if (e.Hp < e.HpMax) { e.Hp = MathF.Min(e.HpMax, e.Hp + amount); return; } if (!w.IsUnit(t) || (e.Flags & EntFlag.Cracked) == 0) return; var r = w.R(t);
        if (e.Gold >= r.GoldMax) { e.Flags &= ~EntFlag.Cracked; return; } if (++e.GildTicks < r.GildTicks) return; var p = w.Players[e.Player]; int cost = GildCost(t); if (p.Glaze < cost) return;
        p.Glaze -= cost; e.Gold++; e.GildTicks = 0; e.Flags &= ~EntFlag.Cracked; w.FitHp(t); w.Events.Add(Ev.Gilded, e.Player, e.Id, w.A.Pos[t], e.Type, 0, e.Gold);
    }
    /// 自动照看。leash 为除修补距离外愿意多走多远。返回是否有事可做。
    public bool Auto(int s, float leash) {
        var r = w.R(s); int me = w.E[s].Id; ref var u = ref w.U[s]; bool any = false; int walkTo = -1; float reach = r.MendRange;
        for (int k = 0; k < r.MendTargets; k++) {
            int best = -1; float bs = float.MaxValue; for (int i = 0; i < w.UnitCount; i++) { int t = w.Units[i]; if (t == s || !Ally(s, t) || !Needs(t) || Taken(t, me) || w.E[t].MendedBy == me && w.E[t].MendedTick == w.Tick) continue; float g = w.Gap(s, t); if (g > reach + leash) continue; float sc = w.E[t].Hp / w.E[t].HpMax * 6 - (w.Has(t, EntFlag.Cracked) ? 3 : 0) + (g > reach ? 2 + g * .3f : 0) - (w.E[t].MendedBy == me ? 1 : 0); if (sc < bs) { bs = sc; best = t; } }
            if (best < 0 && k == 0 && w.UDef(s).Has(Ability.BuildWall)) for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (!Ally(s, t) || !w.Done(t) || !Needs(t)) continue; float g = w.Gap(s, t); if (g <= reach + leash && 20 + g < bs) { bs = 20 + g; best = t; } }
            if (best < 0) break; if (w.Gap(s, best) > reach) { if (k == 0) walkTo = best; break; } any = true; w.Combat.FaceTo(s, w.A.Pos[best]); u.TargetId = w.E[best].Id; Pour(s, best, (w.IsUnit(best) ? r.MendRate : r.MendBuildingRate) * SimConst.Dt);
        }
        if (any) { w.A.Anchored[s] = true; return true; } u.TargetId = 0; if (walkTo < 0) return false; w.Move.Chase(s, walkTo); return true;
    }
    public void Repair(int s) {
        ref var u = ref w.U[s]; int t = w.Slot(u.Cur.Target); if (t < 0 || t == s || !Ally(s, t) || !w.Done(t) || !Needs(t) || w.E[t].Hp >= w.E[t].HpMax && w.UDef(s).Role == Role.Worker && w.E[t].Gold < w.R(t).GoldMax && !Gildable(t)) { w.Orders.Finish(s); if (w.UDef(s).Role == Role.Worker && w.U[s].Cur.Kind == OrderKind.Idle) w.Gather.Auto(s, 14); return; }
        var r = w.R(s); bool worker = w.UDef(s).Role == Role.Worker; float reach = worker ? .7f : r.MendRange; if (w.Gap(s, t) > reach) { if (w.IsUnit(t)) w.Move.Chase(s, t); else w.Move.ToBuilding(s, t); return; } w.A.Anchored[s] = true; w.Combat.FaceTo(s, w.A.Pos[t]);
        float v = (w.IsUnit(t) ? r.MendRate : r.MendBuildingRate) * (worker ? r.WorkerMend : 1) * SimConst.Dt; if (!w.IsUnit(t)) { var p = w.Players[w.E[s].Player]; float c = w.Def(t).Clay * r.RepairCost * v / w.E[t].HpMax; if (p.Clay < c) return; p.Clay -= c; } Pour(s, t, v);
    }
    /// 窑边：离火线四秒以上的伤兵，每座窑同时照看几名。
    public void Tick() {
        if (w.Tick % 2 != 0) return; for (int i = 0; i < w.BldCount; i++) {
            int b = w.Blds[i]; if (!w.Done(b) || !w.BDef(b).Kiln || w.Has(b, EntFlag.KilnFlooded)) continue; var r = w.R(b); int left = r.KilnMendTargets; for (int k = 0; k < w.UnitCount && left > 0; k++) { int t = w.Units[k]; if (w.E[t].Player != w.E[b].Player || !Needs(t) || w.Tick - w.E[t].LastHitTick < 80 || Taken(t, -1) || w.Gap(t, b) > r.KilnMendRange) continue; left--; Pour(-1, t, r.KilnMend * SimConst.Dt * 2); }
        }
    }
}
