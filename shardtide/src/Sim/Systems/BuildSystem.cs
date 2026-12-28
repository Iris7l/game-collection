// 选址、施工、落成、人口与科技的重算。造价在下令时预付，开工前取消则全数退还。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

public enum Site : byte { Ok, OutOfMap, Blocked, TooLow, Flooded, Uneven, Unknown, NearNode, Unit }

sealed class BuildSystem {
    const float Reach = .6f;
    readonly World w; public BuildSystem(World w) { this.w = w; }

    /// 选址判定。player 看不见的障碍不参与判定（knowledge 为真时），免得预览泄露迷雾里的消息。
    public Site Check(int player, int type, int x, int y, bool knowledge) {
        var pd = w.Players[player].D; var d = pd.Buildings[type]; if (x < 1 || y < 1 || x + d.W >= w.Map.W || y + d.H >= w.Map.H) return Site.OutOfMap; float lo = float.MaxValue, hi = float.MinValue; bool flooded = false; bool wall = d.Role is Role.Wall or Role.Gate or Role.Heat;
        for (int j = y; j < y + d.H; j++) for (int i = x; i < x + d.W; i++) {
            int c = j * w.Map.W + i; if (knowledge && w.Vision.State(player, c) == 0) return Site.Unknown; if (w.Src.Solid[c]) return Site.Blocked;
            if (w.Map.Occupied[c] > 0 && (!knowledge || w.Vision.State(player, c) == 2 || Known(player, i, j))) return Site.Blocked; float h = w.Map.Height[c]; lo = MathF.Min(lo, h); hi = MathF.Max(hi, h); if (h < w.Tide.Level) flooded = true;
        }
        if (lo < (d.Lowland ? pd.R.LowlandMin : pd.R.LandMin)) return Site.TooLow; if (flooded) return Site.Flooded; if (hi - lo > (wall ? 1.6f : .9f)) return Site.Uneven;
        if (!wall) for (int i = 0; i < w.NodeCount; i++) { ref var n = ref w.Nodes[i]; int g = d.Dropoff ? 2 : 1; if (x - g < n.X + n.W && x + d.W + g > n.X && y - g < n.Y + n.H && y + d.H + g > n.Y) return Site.NearNode; }
        for (int k = 0; k < w.UnitCount; k++) { int s = w.Units[k]; if (w.Players[w.E[s].Player].Team == w.Players[player].Team || knowledge && !w.Sees(player, s)) continue; if (Det.RectDist(w.A.Pos[s], x, y, d.W, d.H) < w.A.Radius[s]) return Site.Unit; }
        return Site.Ok;
    }
    bool Known(int player, int i, int j) {
        for (int k = 0; k < w.NodeCount; k++) { ref var n = ref w.Nodes[k]; if (i >= n.X && i < n.X + n.W && j >= n.Y && j < n.Y + n.H) return true; } int o = w.Map.Occupied[j * w.Map.W + i] - 1; if (o >= 0 && o < w.A.Capacity && w.E[o].Kind == EntKind.Building && w.E[o].Player == player) return true;
        var p = w.Players[player]; for (int k = 0; k < p.MemoryCount; k++) { ref var m = ref p.Memory[k]; var d = w.Players[m.Player].D.Buildings[m.Type]; if (MathF.Abs(i + .5f - m.Pos.X) <= d.W * .5f && MathF.Abs(j + .5f - m.Pos.Y) <= d.H * .5f) return true; } return false;
    }
    public bool Met(int player, string[] requires) { foreach (var q in requires) if (!HasRole(player, q)) return false; return true; }
    public bool HasRole(int player, string role) {
        for (int i = 0; i < w.BldCount; i++) { int s = w.Blds[i]; if (w.E[s].Player != player || !w.Done(s)) continue; var r = w.BDef(s).Role; if (role switch { "main" => r == Role.Main, "barracks" => r == Role.Production && w.BDef(s).Id.EndsWith("barracks"), "works" => r == Role.Production && w.BDef(s).Id.EndsWith("works"), "lab" => r == Role.Research, "age2" => r == Role.Age2, "age3" => r == Role.Age3, _ => false }) return true; } return false;
    }
    public bool CanBuild(int s, int type) { var d = w.UDef(s); var b = w.Players[w.E[s].Player].D.Buildings[type]; if (b.Faction != d.Faction) return false; return d.Role == Role.Worker || b.Role is Role.Wall or Role.Gate && d.Has(Ability.BuildWall) || b.Role == Role.Heat && d.Has(Ability.Brazier); }

    /// 一名工人的施工命令。Cur.Pos 是占地左上角；Cur.Target 为 0 表示还没开工。
    public void Builder(int s) {
        ref var u = ref w.U[s]; int player = w.E[s].Player; if (u.Cur.Target != 0) {
            int t = w.Slot(u.Cur.Target); if (t < 0 || w.Done(t)) { After(s, t); return; } if (w.Gap(s, t) > Reach) { w.Move.ToBuilding(s, t); if (u.Stall > 200) w.Orders.Finish(s); return; }
            w.A.Anchored[s] = true; w.Combat.FaceTo(s, w.A.Pos[t]); w.B[t].BuildersNow++; return;
        }
        int x = (int)u.Cur.Pos.X, y = (int)u.Cur.Pos.Y; var d = w.Players[player].D.Buildings[u.Cur.Type];
        for (int i = 0; i < w.BldCount; i++) { int b = w.Blds[i]; if (w.E[b].Player == player && w.E[b].Type == u.Cur.Type && w.B[b].X == x && w.B[b].Y == y && !w.Done(b)) { if ((u.Cur.Flags & OrderFlag.Paid) != 0) { w.Players[player].Refund(d.Clay, d.Glaze); u.Cur.Flags &= ~OrderFlag.Paid; } u.Cur.Target = w.E[b].Id; return; } }
        if (Det.RectDist(w.A.Pos[s], x, y, d.W, d.H) - w.A.Radius[s] > Reach) { w.Move.ToSite(s, x, y, d.W, d.H); if (u.Stall > 240) Fail(s, x, y); return; }
        if (Check(player, u.Cur.Type, x, y, false) != Site.Ok) { if (++u.WorkTicks > 60) Fail(s, x, y); else w.A.Anchored[s] = true; return; }
        if ((u.Cur.Flags & OrderFlag.Paid) == 0 && !Take(s)) { w.Orders.Finish(s); return; }   // 帮手先到：接过领头的那份钱；没有人付过就不建
        u.Cur.Flags &= ~OrderFlag.Paid; int n = w.SpawnBuilding(player, u.Cur.Type, x, y, false); if (n < 0) { w.Players[player].Refund(d.Clay, d.Glaze); w.Orders.Finish(s); return; } w.U[s].Cur.Target = w.E[n].Id; w.U[s].WorkTicks = 0; Eject(n);
    }
    bool Take(int s) { var o = w.U[s].Cur; for (int k = 0; k < w.UnitCount; k++) { int t = w.Units[k]; if (t == s || w.E[t].Player != w.E[s].Player) continue; if (OrderSystem.Same(w.U[t].Cur, o) && (w.U[t].Cur.Flags & OrderFlag.Paid) != 0) { w.U[t].Cur.Flags &= ~OrderFlag.Paid; return true; } for (int i = 0; i < w.U[t].QCount; i++) { ref var q = ref w.Queue[t * World.QueueMax + i]; if (OrderSystem.Same(q, o) && (q.Flags & OrderFlag.Paid) != 0) { q.Flags &= ~OrderFlag.Paid; return true; } } } return false; }
    void Fail(int s, int x, int y) { w.Events.Add(Ev.BuildFailed, w.E[s].Player, w.E[s].Id, new(x, y), w.U[s].Cur.Type); var o = w.U[s].Cur; if ((o.Flags & OrderFlag.Paid) != 0) { var d = w.Players[w.E[s].Player].D.Buildings[o.Type]; w.Players[w.E[s].Player].Refund(d.Clay, d.Glaze); w.U[s].Cur.Flags &= ~OrderFlag.Paid; } w.Orders.Finish(s); }
    /// 盖好之后没有别的吩咐，就近去采泥。
    void After(int s, int t) { bool worker = w.UDef(s).Role == Role.Worker, more = w.U[s].QCount > 0; w.Orders.Finish(s); if (worker && !more) w.Gather.Auto(s, 16); }
    /// 占地里的己方单位挪到最近的空格。
    void Eject(int b) {
        ref var r = ref w.B[b]; for (int k = 0; k < w.UnitCount; k++) {
            int s = w.Units[k]; if (Det.RectDist(w.A.Pos[s], r.X, r.Y, r.W, r.H) > w.A.Radius[s] * .5f) continue; var p = w.A.Pos[s]; float l = p.X - r.X, rt = r.X + r.W - p.X, tp = p.Y - r.Y, bt = r.Y + r.H - p.Y, g = w.A.Radius[s] + .05f; float m = MathF.Min(MathF.Min(l, rt), MathF.Min(tp, bt));
            var q = m == l ? new Vector2(r.X - g, p.Y) : m == rt ? new(r.X + r.W + g, p.Y) : m == tp ? new(p.X, r.Y - g) : new(p.X, r.Y + r.H + g); w.A.Pos[s] = w.Solid(q) ? w.FreeSpot(p, w.A.Move[s], w.A.Radius[s]) : q;
        }
    }

    public void Tick() {
        for (int i = 0; i < w.BldCount; i++) {
            int s = w.Blds[i]; if (w.Done(s)) continue; ref var b = ref w.B[s]; if (b.Builders == 0) continue; var d = w.BDef(s); float rate = (1 + .6f * (b.Builders - 1)) / d.BuildTime; if (d.Faction == "js" && w.Status.InHeat(w.E[s].Player, w.A.Pos[s])) rate *= w.R(s).HeatBuild;
            float before = b.Progress; b.Progress = MathF.Min(1, b.Progress + rate); w.E[s].Hp = MathF.Min(w.E[s].HpMax, w.E[s].Hp + w.E[s].HpMax * .9f * (b.Progress - before)); if (b.Progress >= 1) Complete(s);
        }
        Supply();
    }
    public void Complete(int s) {
        ref var e = ref w.E[s]; var d = w.BDef(s); e.Flags |= EntFlag.Complete; w.B[s].Progress = 1; w.A.Sight[s] = w.See(d.Sight); w.Events.Add(Ev.BuildingDone, e.Player, e.Id, w.A.Pos[s], e.Type);
        for (int t = 0; t < w.Data.Techs.Length; t++) if (w.Data.Techs[t].IsAge && w.Data.Techs[t].AtBuilding == e.Type) Grant(e.Player, t);
    }
    public void Supply() {
        foreach (var p in w.Players) { p.SupplyUsed = 0; p.SupplyCap = p.SupplyBonus; }
        for (int i = 0; i < w.BldCount; i++) { int s = w.Blds[i]; if (w.Done(s)) w.Players[w.E[s].Player].SupplyCap += w.BDef(s).Supply; }
        for (int i = 0; i < w.UnitCount; i++) { int s = w.Units[i]; w.Players[w.E[s].Player].SupplyUsed += w.UDef(s).Supply; }
        for (int s = 0; s < w.A.Count; s++) if (w.P[s].Firing != 0) { ref var b = ref w.Batches[s * World.BatchMax]; w.Players[w.E[s].Player].SupplyUsed += b.Count * w.Players[w.E[s].Player].D.Units[b.Type].Supply; }
        foreach (var p in w.Players) p.SupplyCap = Math.Min(p.D.R.MaxSupply, p.SupplyCap);
    }

    // ---- 科技 ----
    public void Grant(int player, int tech) { var p = w.Players[player]; if (p.Tech[tech] == 2) return; p.Tech[tech] = 2; p.Applied[p.AppliedCount++] = (short)tech; Reapply(player); w.Events.Add(Ev.TechDone, player, tech, default, tech); }
    public void Revoke(int player, int tech) { var p = w.Players[player]; if (p.Tech[tech] != 2) return; p.Tech[tech] = 0; int n = 0; for (int i = 0; i < p.AppliedCount; i++) if (p.Applied[i] != tech) p.Applied[n++] = p.Applied[i]; p.AppliedCount = n; Reapply(player); w.Events.Add(Ev.TechLost, player, tech, default, tech); }
    /// 重放科技，并把差值补到在场的单位与建筑上。
    public void Reapply(int player) {
        var p = w.Players[player]; p.D.Rebuild(new ReadOnlySpan<short>(p.Applied, 0, p.AppliedCount));
        for (int s = 0; s < w.A.Count; s++) { if (!w.A.Alive[s] || w.E[s].Player != player) continue; w.FitHp(s); if (w.IsUnit(s)) { var d = w.UDef(s); w.A.TurnRate[s] = d.Turn; w.A.Sight[s] = w.See(d.Sight); } }
    }
}
