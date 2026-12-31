// 伤害：先登记，后统一结算。同一步里互相出手的两人会同时受伤，结果与处理先后无关。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

struct Hit { public int Target, Source; public float Amount, BurnDps, Push; public Vector2 Dir; public short BurnTicks, Stun, Slow; public byte SlowPct; public short Type; public byte Player; public bool Loud; public bool FromBuilding; }

sealed class DamageSystem {
    readonly World w; Hit[] hits = new Hit[4096]; int n; public DamageSystem(World w) { this.w = w; }
    ref Hit Add(int t) { if (n == hits.Length) Array.Resize(ref hits, n * 2); hits[n] = default; hits[n].Target = w.E[t].Id; return ref hits[n++]; }
    /// 不走护胎的持续伤害（溺水、燃烧）。byPlayer 为 -1 表示环境。
    public void Plain(int t, float amount, int source, int byPlayer) { ref var h = ref Add(t); h.Amount = amount; h.Source = source; h.Player = (byte)(byPlayer < 0 ? 255 : byPlayer); }

    public Strike Snapshot(int s, int weapon) {
        ref var e = ref w.E[s]; var d = w.Def(s); var r = w.R(s); bool hot = (e.Flags & EntFlag.Heated) != 0;
        return new Strike { Source = e.Id, Type = e.Type, Player = e.Player, IsBuilding = e.Kind == EntKind.Building ? (byte)1 : (byte)0, Weapon = (byte)weapon, Height = w.Elevation(s), Braced = (e.Flags & EntFlag.Braced) != 0 ? (byte)1 : (byte)0,
            Base = d.Weapons[weapon].Damage * (1 + e.Gold * r.GoldBonus) * (hot ? r.HeatDamage : 1) };
    }
    public WeaponDef Weapon(in Strike k) { var d = w.Players[k.Player].D; return (k.IsBuilding != 0 ? (EntityDef)d.Buildings[k.Type] : d.Units[k.Type]).Weapons[k.Weapon]; }
    /// 说明.md 第 1 条：max(攻击两成, 攻击 + 标签加成 − 护胎) × 高低差 × 撤退减伤。
    public float Compute(in Strike k, int t) {
        var wp = Weapon(k); var r = w.Players[k.Player].D.R; var d = w.Def(t); float bonus = k.Extra;
        for (int b = 0; b < 6; b++) if (((int)d.Tags >> b & 1) != 0) { float v = wp.Bonus[b]; if (k.Braced != 0 && b == 2) v *= r.BraceMult; bonus += v; }
        if (wp.BonusVsCharge > 0 && d.Has(Ability.Charge)) bonus += wp.BonusVsCharge * (k.Braced != 0 ? r.BraceMult : 1);
        return Final(k.Base, bonus, k.Height, t, r);
    }
    public float Final(float attack, float bonus, float height, int t, Rules r) {
        float armor = w.Def(t).Armor + (w.Has(t, EntFlag.Heated) ? w.R(t).HeatArmor : 0), v = MathF.Max(attack * r.MinDamagePct, attack + bonus - armor), dh = height - w.Elevation(t);
        if (dh >= r.HeightDelta) v *= r.HighGround; else if (dh <= -r.HeightDelta) v *= r.LowGround; if (w.IsUnit(t) && w.U[t].Cur.Kind == OrderKind.Retreat) v *= w.R(t).RetreatDamage; return v;
    }
    public void Strike(in Strike k, int t, float mult = 1) {
        var wp = Weapon(k); ref var h = ref Add(t); h.Amount = Compute(k, t) * mult; h.Source = k.Source; h.Player = k.Player; h.Type = k.Type; h.Loud = true; h.FromBuilding = k.IsBuilding != 0; h.BurnDps = wp.BurnDps; h.BurnTicks = (short)(w.Cfg.Rain ? wp.BurnTicks * 3 / 5 : wp.BurnTicks); if (wp.SlowTicks > 0) { h.Slow = (short)wp.SlowTicks; h.SlowPct = (byte)(w.Players[k.Player].D.R.SlowMult * 100 + (w.IsUnit(t) && w.A.Mass[t] >= 5 ? 15 : 0)); }
        if (wp.Push > 0 && w.IsUnit(t)) { int s = w.Slot(k.Source); if (s >= 0) { h.Dir = Det.Norm(w.A.Pos[t] - w.A.Pos[s]); h.Push = wp.Push * MathF.Min(1, 2 / w.A.Mass[t]); } }
    }
    public void Special(int s, int t, float amount, float push, Vector2 dir, int stun) {
        ref var h = ref Add(t); h.Amount = Final(amount, 0, w.Elevation(s), t, w.R(s)); h.Source = w.E[s].Id; h.Player = w.E[s].Player; h.Type = w.E[s].Type; h.Loud = true; h.Dir = dir; h.Push = push * MathF.Min(1, 2 / w.A.Mass[t]); h.Stun = (short)stun;
    }
    /// 说明.md 第 2 条：溅射按目标边缘到落点的距离取所在环，不伤友军。main 为直接命中者，按最内环结算。
    public void Splash(in Strike k, Vector2 at, int main) {
        var wp = Weapon(k); if (wp.SplashR.Length == 0) { if (main >= 0) Strike(k, main); return; } int team = w.Players[k.Player].Team; float R = wp.SplashR[^1]; if (main >= 0) Strike(k, main, wp.SplashM[0]);
        Span<int> near = stackalloc int[128]; int c = w.Space.Query(at, R, near);
        for (int i = 0; i < c; i++) { int t = near[i]; if (t == main || !w.IsUnit(t) || w.Players[w.E[t].Player].Team == team) continue; Ring(k, wp, t, MathF.Max(0, Det.Dist(at, w.A.Pos[t]) - w.A.Radius[t])); }
        for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (t != main && w.Players[w.E[t].Player].Team != team) Ring(k, wp, t, w.ToRect(at, t)); }
    }
    void Ring(in Strike k, WeaponDef wp, int t, float d) { for (int i = 0; i < wp.SplashR.Length; i++) if (d <= wp.SplashR[i]) { Strike(k, t, wp.SplashM[i]); return; } }

    public void Flush() {
        for (int i = 0; i < n; i++) {
            ref var h = ref hits[i]; int t = w.Slot(h.Target); if (t < 0) continue; ref var e = ref w.E[t]; if ((e.Flags & EntFlag.Doomed) != 0) continue; var r = w.R(t); bool unit = e.Kind == EntKind.Unit; float before = e.Hp; e.Hp -= h.Amount;
            if (h.Player < 255) { var st = h.FromBuilding ? w.Players[h.Player].BStats : w.Players[h.Player].Stats; if (h.Loud) st[h.Type].Damage += MathF.Min(before, h.Amount); }
            if (h.Loud) { e.LastHitBy = h.Source; e.LastHitTick = w.Tick; int src = w.Slot(h.Source); if (src >= 0 && w.E[src].Player != e.Player && !w.Sees(e.Player, src)) w.Vision.Reveal(e.Player, w.A.Pos[src], 2.2f, 50);   // 挨了打就看得见是谁打的，免得被崖上的人白白射死
                w.Events.Add(Ev.Damage, e.Player, e.Id, w.A.Pos[t], e.Type, h.Source, h.Amount, src >= 0 ? w.A.Pos[src] : w.A.Pos[t]); }
            if (e.Hp <= 0) {
                e.Hp = 0; e.Flags |= EntFlag.Doomed; if (h.Player < 255 && h.Loud) (h.FromBuilding ? w.Players[h.Player].BStats : w.Players[h.Player].Stats)[h.Type].KillValue += w.Def(t).Cost; continue;
            }
            if (!unit) continue;
            if (h.Slow > 0) { if (e.SlowTicks <= 0) w.Events.Add(Ev.Slowed, e.Player, e.Id, w.A.Pos[t], e.Type); e.SlowPct = e.SlowTicks > 0 ? Math.Min(e.SlowPct, h.SlowPct) : h.SlowPct; e.SlowTicks = Math.Max(e.SlowTicks, h.Slow); }
            bool ny = w.UDef(t).Faction == "ny"; if (ny && h.Loud) e.ShownTicks = Math.Max(e.ShownTicks, (short)r.LurkShown); if (ny && h.BurnTicks > 0) { h.BurnDps *= r.FireMult; if ((e.Flags & EntFlag.Water) != 0) h.BurnTicks = 0; }
            if (h.BurnTicks > 0) { if (e.BurnTicks <= 0) w.Events.Add(Ev.BurnStart, e.Player, e.Id, w.A.Pos[t], e.Type); e.BurnTicks = h.BurnTicks; e.BurnDps = h.BurnDps; e.BurnBy = h.Player; }
            if (h.Push > 0) w.Move.Push(t, h.Dir, h.Push); if (h.Stun > 0) { e.StunTicks = Math.Max(e.StunTicks, h.Stun); w.Combat.Abort(t); }
            if (!ny && (e.Flags & EntFlag.Cracked) == 0 && e.Hp < e.HpMax * r.CrackPct) { e.Flags |= EntFlag.Cracked; e.GildTicks = 0; w.Events.Add(Ev.Cracked, e.Player, e.Id, w.A.Pos[t], e.Type); }
        }
        n = 0;
    }
}
