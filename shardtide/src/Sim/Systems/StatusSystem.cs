// 每步先更新身上与脚下的状态：水深、湿沙、余温、燃烧、自愈、溺水、架枪与各种倒计时，并据此算出本步移速。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class StatusSystem {
    readonly World w; readonly int[] mark; readonly int[] queue; readonly int[] from; int stamp;
    public StatusSystem(World w) { this.w = w; int n = w.Map.W * w.Map.H; mark = new int[n]; queue = new int[n]; from = new int[n]; }
    const EntFlag Ground = EntFlag.Flooded | EntFlag.Shallow | EntFlag.Water | EntFlag.WetSand;

    public void Tick() {
        if (w.Tick % 10 == 0) Auras();
        bool ebb = w.Tide.PhaseAt(w.Tick, out _) == TidePhase.Falling || w.Tide.PhaseAt(w.Tick, out _) == TidePhase.Low; float wetTop = w.Tide.LastHigh(w.Tick); int sinceEbb = ebb ? SinceEbb() : int.MaxValue;
        for (int k = 0; k < w.UnitCount; k++) Unit(w.Units[k], wetTop, sinceEbb);
        for (int k = 0; k < w.BldCount; k++) Building(w.Blds[k]);
    }
    int SinceEbb() {           // 最近一次退潮开始至今的步数；第一轮之前没有退过潮
        var t = w.Tide.Rules; float now = w.Tick * SimConst.Dt; int n = w.Tide.RoundOf(w.Tick); float start = n * t.Round + t.Low + t.Rise + t.High; if (start > now) start -= t.Round; return start < 0 ? int.MaxValue : Det.Ticks(now - start);
    }
    void Unit(int s, float wetTop, int sinceEbb) {
        ref var e = ref w.E[s]; ref var u = ref w.U[s]; var d = w.UDef(s); var r = w.R(s); var mv = w.A.Move[s]; float ground = w.GroundAt(w.A.Pos[s]), depth = w.Tide.Level - ground; var old = e.Flags; e.Flags &= ~Ground;
        bool light = mv == MoveClass.Light, heavy = mv == MoveClass.Heavy, xt = d.Faction == "xt", ny = d.Faction == "ny";
        if (mv != MoveClass.Air) {
            if (depth > 0) { e.Flags |= EntFlag.Water; if (light && depth > r.ShallowDepth || heavy) e.Flags |= EntFlag.Flooded; else if (light) e.Flags |= EntFlag.Shallow; }
            else if (ground < wetTop) e.Flags |= EntFlag.WetSand;
        }
        bool flooded = (e.Flags & EntFlag.Flooded) != 0;
        if (ny) {   // 泥裔：湿与干。火把水烤干，水把火浇灭
            if ((e.Flags & EntFlag.Water) != 0) e.BurnTicks = 0; if (e.BurnTicks > 0) e.DampTicks = 0; else if ((e.Flags & (EntFlag.Water | EntFlag.WetSand | EntFlag.DampAura)) != 0 || w.Cfg.Rain) e.DampTicks = (short)Math.Min(short.MaxValue, r.DampTicks); else if (e.DampTicks > 0) e.DampTicks--; w.Set(s, EntFlag.Damp, e.DampTicks > 0);
        }
        if (flooded != ((old & EntFlag.Flooded) != 0)) w.Events.Add(flooded ? Ev.FloodStart : Ev.FloodEnd, e.Player, e.Id, w.A.Pos[s], e.Type);
        // 移速
        float v = d.Speed;
        if (flooded) v *= r.DrownSpeed; else if ((e.Flags & EntFlag.Shallow) != 0) v *= r.ShallowSpeed; else if (heavy && (e.Flags & EntFlag.WetSand) != 0) v *= r.WetHeavySpeed;
        bool ebbing = xt && (e.Flags & EntFlag.WetSand) != 0 && sinceEbb < r.EbbTicks; if (ebbing) v *= r.EbbSpeed; if (ny) v *= (e.Flags & EntFlag.Water) != 0 ? r.SwimSpeed : (e.Flags & EntFlag.Damp) != 0 ? 1 : r.DrySpeed; if (e.SlowTicks > 0) { e.SlowTicks--; v *= e.SlowPct * .01f; }
        if (u.Cur.Kind == OrderKind.Retreat) v *= r.RetreatSpeed; w.A.MaxSpeed[s] = v;
        // 生命
        if (flooded) w.Damage.Plain(s, e.HpMax * r.DrownPct * SimConst.Dt, 0, -1);
        else if (e.Hp < e.HpMax) { if (ebbing) e.Hp = MathF.Min(e.HpMax, e.Hp + e.HpMax * r.EbbRegen * SimConst.Dt); if (r.WaterRegen > 0 && xt && mv == MoveClass.Amphibious && (e.Flags & EntFlag.Water) != 0) e.Hp = MathF.Min(e.HpMax, e.Hp + e.HpMax * r.WaterRegen * SimConst.Dt); }
        if (ny && (e.Flags & EntFlag.Damp) != 0 && e.Hp < e.HpMax) e.Hp = MathF.Min(e.HpMax, e.Hp + e.HpMax * r.DampRegen * SimConst.Dt);
        Burn(s, ref e);
        // 余温
        if (e.HeatTicks > 0) { e.HeatTicks--; if (r.Quench && (e.Flags & EntFlag.Water) != 0) { e.HeatTicks = 0; w.Events.Add(Ev.Quenched, e.Player, e.Id, w.A.Pos[s], e.Type); } }
        w.Set(s, EntFlag.Heated, d.Faction == "js" && (e.HeatTicks > 0 || (e.Flags & EntFlag.HeatAura) != 0));
        // 倒计时
        if (e.StunTicks > 0) e.StunTicks--; if (u.Cool > 0) u.Cool--; if (u.AbilityCool > 0) u.AbilityCool--; if (u.BrazierCool > 0) u.BrazierCool--;
        bool moved = Det.Len(w.A.Vel[s]) > .25f; u.Still = moved ? (short)0 : (short)Math.Min(30000, u.Still + 1); u.MoveTicks = moved ? (short)Math.Min(30000, u.MoveTicks + 1) : (short)0;
        if (ny) {   // 伏水：在深水里安静下来便沉到水面以下
            if (e.ShownTicks > 0) e.ShownTicks--; if (moved && !r.LurkMove) e.ShownTicks = Math.Max(e.ShownTicks, (short)r.LurkStill); if (u.Phase != Phase.Ready) e.ShownTicks = Math.Max(e.ShownTicks, (short)r.LurkShown);
            bool lurk = e.ShownTicks == 0 && depth > r.LurkDepth && mv != MoveClass.Air && d.Role != Role.Worker; w.Set(s, EntFlag.Lurk, lurk); if (lurk) e.AmbushTicks = 100; else if (e.AmbushTicks > 0) e.AmbushTicks--;
        }
        if (d.Has(Ability.Brace)) { bool b = u.Still >= r.BraceStill && u.Cur.Kind != OrderKind.Retreat && e.StunTicks == 0 && !flooded; if (b && (old & EntFlag.Braced) == 0) w.Events.Add(Ev.BraceStart, e.Player, e.Id, w.A.Pos[s], e.Type); w.Set(s, EntFlag.Braced, b); }
    }
    void Building(int s) {
        ref var e = ref w.E[s]; ref var b = ref w.B[s]; Burn(s, ref e); if (w.U[s].Cool > 0) w.U[s].Cool--; if (b.AbilityCool > 0) b.AbilityCool--; b.Builders = b.BuildersNow; b.BuildersNow = 0;
        if (w.Tick % 10 == 0) { float low = float.MaxValue; for (int y = b.Y; y < b.Y + b.H; y++) for (int x = b.X; x < b.X + b.W; x++) if (w.Map.In(x, y)) low = MathF.Min(low, w.Map.Height[y * w.Map.W + x]); w.Set(s, EntFlag.KilnFlooded, w.BDef(s).Faction == "js" && w.Tide.Level > low); if (w.BDef(s).Faction == "ny" && w.Tide.Level > low && w.Done(s) && e.Hp < e.HpMax) e.Hp = MathF.Min(e.HpMax, e.Hp + e.HpMax * w.R(s).FloodMend * .5f); }
    }
    void Burn(int s, ref Ent e) { if (e.BurnTicks <= 0) return; e.BurnTicks--; w.Damage.Plain(s, e.BurnDps * SimConst.Dt, 0, e.BurnBy); }

    /// 火盆与行窑：半径之内的本方单位标上热区。
    void Auras() {
        for (int k = 0; k < w.UnitCount; k++) w.E[w.Units[k]].Flags &= ~(EntFlag.HeatAura | EntFlag.DampAura);
        for (int s = 0; s < w.A.Count; s++) {
            if (w.A.Alive[s] && w.Def(s).Has(Ability.AuraDamp) && w.Done(s)) { float q = w.IsUnit(s) ? w.R(s).DampRadius : w.R(s).PoolRadius; int own = w.Players[w.E[s].Player].Team; for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (w.UDef(t).Faction == "ny" && w.Players[w.E[t].Player].Team == own && Det.Dist(w.A.Pos[s], w.A.Pos[t]) <= q + w.A.Radius[t]) w.E[t].Flags |= EntFlag.DampAura; } continue; }
            if (!w.A.Alive[s] || !w.Def(s).Has(Ability.AuraHeat) || !w.Done(s) || w.Has(s, EntFlag.KilnFlooded)) continue; float r = w.IsUnit(s) ? w.R(s).AuraRadius : w.R(s).BrazierRadius; int team = w.Players[w.E[s].Player].Team;
            for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (w.Players[w.E[t].Player].Team == team && Det.Dist(w.A.Pos[s], w.A.Pos[t]) <= r + w.A.Radius[t]) w.E[t].Flags |= EntFlag.HeatAura; }
        }
    }
    /// 伏在水里的 s 会不会被 player 一方看穿：敌人走到近前，或在箭塔的射程里。
    readonly int[] near = new int[128];
    public bool Spotted(int player, int s) {
        int team = w.Players[player].Team; float see = w.R(s).LurkSee; int c = w.Space.Query(w.A.Pos[s], see + 1.5f, near); for (int i = 0; i < c; i++) { int t = near[i]; if (w.IsUnit(t) && w.Players[w.E[t].Player].Team == team && w.Gap(s, t) <= see) return true; }
        for (int i = 0; i < w.BldCount; i++) { int t = w.Blds[i]; if (w.Players[w.E[t].Player].Team == team && w.Done(t) && w.Gap(s, t) <= (w.Def(t).Packed >= 0 ? w.Def(t).Weapons[w.Def(t).Packed].Range : see)) return true; } return false;
    }
    public bool InHeat(int player, Vector2 p) {
        for (int k = 0; k < w.BldCount; k++) { int s = w.Blds[k]; if (w.Done(s) && w.BDef(s).Has(Ability.AuraHeat) && w.Players[w.E[s].Player].Team == w.Players[player].Team && Det.Dist(w.A.Pos[s], p) <= w.R(s).BrazierRadius) return true; } return false;
    }

    /// 被淹的单位自己找最近的高处：从脚下按格向外扩散，遇到本轮潮水淹不到的干地为止，走回溯路径上的第四格。
    public void SwimOut(int s) {
        ref var u = ref w.U[s]; var pos = w.A.Pos[s];
        if ((w.Tick + s) % 20 == 0 || u.Way == Vector2.Zero || Det.Dist(pos, u.Way) < .3f) u.Way = FindDry(pos);
        var d = Det.Norm(u.Way - pos); if (d == Vector2.Zero) return; float step = w.A.MaxSpeed[s] * SimConst.Dt; var next = pos + d * step;
        if (w.Solid(next) && !w.Solid(pos)) {   // 自己已经被挤进崖角里时不拦，让它走出来
            if (!w.Solid(new(next.X, pos.Y))) next = new(next.X, pos.Y); else if (!w.Solid(new(pos.X, next.Y))) next = new(pos.X, next.Y); else { next = pos; u.Way = FindDry(pos, 1); } if (Det.Dist(next, pos) < step * .2f) u.Way = FindDry(pos, 1); }
        w.A.Pos[s] = next; w.A.Vel[s] = d * w.A.MaxSpeed[s]; w.A.Facing[s] = Det.Angle(d);
    }
    Vector2 FindDry(Vector2 p, int ahead = 4) {   // ahead：只看路上的前几格。被崖角顶住时改成一格一格地走
        var m = w.Map; int start = m.CellOf(p), head = 0, tail = 0, found = -1; float safe = w.Tide.SafeHeight(w.Tick); stamp++; queue[tail++] = start; mark[start] = stamp; from[start] = -1; int firstDry = -1;
        while (head < tail && found < 0) {
            int c = queue[head++], x = c % m.W, y = c / m.W; float h = m.Height[c]; if (h >= safe && h >= w.Tide.Level) { found = c; break; } if (firstDry < 0 && h >= w.Tide.Level) firstDry = c;
            for (int k = 0; k < 4; k++) { int nx = x + (k == 0 ? 1 : k == 1 ? -1 : 0), ny = y + (k == 2 ? 1 : k == 3 ? -1 : 0); if (!m.In(nx, ny)) continue; int n = ny * m.W + nx; if (mark[n] == stamp || w.Src.Solid[n] || m.Occupied[n] > 0) continue; mark[n] = stamp; from[n] = c; queue[tail++] = n; }
        }
        if (found < 0) found = firstDry; if (found < 0) return p; int at = found, len = 0; for (int c = found; from[c] >= 0; c = from[c]) len++; for (int i = len; i > ahead; i--) at = from[at]; while (from[at] >= 0 && !Open(p, m.Center(at))) { if (from[at] == start) break; at = from[at]; } return m.Center(at);
        bool Open(Vector2 a, Vector2 b) { var d = b - a; int k = (int)(Det.Len(d) / .2f) + 1; for (int i = 1; i <= k; i++) if (w.Solid(a + d * (i / (float)k))) return false; return true; }
    }
}
