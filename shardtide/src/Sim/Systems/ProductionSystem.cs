// 烧制与研究。连续排入的同种单位合为一窑：n 件用时 = 单件 ×（1 + 系数 ×（n − 1））。点火后有短暂的封窑时间，其间还能再添。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class ProductionSystem {
    readonly World w; public ProductionSystem(World w) { this.w = w; }
    ref Batch At(int s, int i) => ref w.Batches[s * World.BatchMax + i];
    public bool Makes(int s, int type) {
        if (!w.Done(s)) return false; var u = w.Players[w.E[s].Player].D.Units[type]; if (w.IsUnit(s)) return w.UDef(s).Has(Ability.FieldKiln) && Array.IndexOf(w.R(s).FieldUnits, u.Id) >= 0; return Array.IndexOf(u.BuiltAt, w.BDef(s).Id) >= 0;
    }
    public int Time(int s, int type, int n) { var r = w.R(s); return Math.Max(1, (int)(w.Players[w.E[s].Player].D.Units[type].BuildTime * (1 + r.BatchFactor * (n - 1)) * (w.IsUnit(s) ? r.FieldTime : 1))); }
    public bool Train(int s, int type, int count) {
        var p = w.Players[w.E[s].Player]; var d = p.D.Units[type]; if (!Makes(s, type) || !w.Build.Met(p.Index, d.Requires)) return false; int done = 0; ref var q = ref w.P[s];
        for (; done < count && p.Afford(d.Clay, d.Glaze); done++) {
            int last = q.Count - 1; bool open = last >= 0 && At(s, last).Type == type && At(s, last).Count < p.D.R.MaxBatch && (last > 0 || q.Firing == 0 || q.Total - q.Left <= p.D.R.SealTicks && p.SupplyUsed + d.Supply <= p.SupplyCap);
            if (open) { At(s, last).Count++; if (last == 0 && q.Firing != 0) { int spent = q.Total - q.Left; q.Total = Time(s, type, At(s, 0).Count); q.Left = q.Total - spent; p.SupplyUsed += d.Supply; } }
            else { if (q.Count == World.BatchMax) break; At(s, q.Count++) = new Batch { Type = (short)type, Count = 1 }; } p.Pay(d.Clay, d.Glaze);
        }
        return done > 0;
    }
    /// 取消一件：index 为第几窑。正在烧的也全数退还。
    public bool Cancel(int s, int index) {
        ref var q = ref w.P[s]; if (index < 0 || index >= q.Count) return false; var p = w.Players[w.E[s].Player]; ref var b = ref At(s, index); var d = p.D.Units[b.Type]; p.Refund(d.Clay, d.Glaze); if (--b.Count > 0) { if (index == 0 && q.Firing != 0) { int spent = q.Total - q.Left; q.Total = Time(s, b.Type, b.Count); q.Left = Math.Max(1, q.Total - spent); } return true; }
        if (index == 0) { q.Firing = 0; q.Left = q.Total = 0; } Shift(s, index); return true;
    }
    void Shift(int s, int i) { ref var q = ref w.P[s]; for (int k = i + 1; k < q.Count; k++) At(s, k - 1) = At(s, k); At(s, --q.Count) = default; }
    public bool Research(int s, int tech) {
        var t = w.Data.Techs[tech]; var p = w.Players[w.E[s].Player]; if (t.IsAge || w.IsUnit(s) || !w.Done(s) || t.AtBuilding != w.E[s].Type || p.Tech[tech] != 0 || w.P[s].Research != 0 || !w.Build.Met(p.Index, t.Requires) || !p.Afford(t.Clay, t.Glaze)) return false;
        p.Pay(t.Clay, t.Glaze); p.Tech[tech] = 1; w.P[s].Research = (short)(tech + 1); w.P[s].ResearchLeft = t.Time; w.Events.Add(Ev.TechStart, p.Index, w.E[s].Id, w.A.Pos[s], tech); return true;
    }
    public bool CancelResearch(int s) { ref var q = ref w.P[s]; if (q.Research == 0) return false; var t = w.Data.Techs[q.Research - 1]; var p = w.Players[w.E[s].Player]; p.Refund(t.Clay, t.Glaze); p.Tech[q.Research - 1] = 0; q.Research = 0; q.ResearchLeft = 0; return true; }

    public void Tick() {
        for (int s = 0; s < w.A.Count; s++) {
            if (!w.A.Alive[s] || (w.E[s].Flags & (EntFlag.Complete | EntFlag.Doomed)) != EntFlag.Complete) continue; ref var q = ref w.P[s]; bool flooded = w.Has(s, EntFlag.KilnFlooded);
            if (q.Research != 0 && !flooded && --q.ResearchLeft <= 0) { int t = q.Research - 1; q.Research = 0; w.Players[w.E[s].Player].Tech[t] = 0; w.Build.Grant(w.E[s].Player, t); }
            if (q.Count == 0 || flooded || w.IsUnit(s) && w.R(s).FieldStop && w.U[s].Still < 10) continue; var p = w.Players[w.E[s].Player]; ref var b = ref At(s, 0); var d = p.D.Units[b.Type];
            if (q.Firing == 0) {
                if (p.SupplyUsed + d.Supply * b.Count > p.SupplyCap) { if (q.Blocked == 0) { q.Blocked = 1; w.Events.Add(Ev.SupplyBlocked, p.Index, w.E[s].Id, w.A.Pos[s], b.Type); } continue; }
                q.Blocked = 0; q.Firing = 1; q.Total = q.Left = Time(s, b.Type, b.Count); p.SupplyUsed += d.Supply * b.Count; w.Events.Add(Ev.BatchStart, p.Index, w.E[s].Id, w.A.Pos[s], b.Type, b.Count, q.Total);
            }
            if (--q.Left > 0) continue; int type = b.Type, n = b.Count, id = w.E[s].Id; q.Firing = 0; Shift(s, 0); w.Events.Add(Ev.BatchDone, p.Index, id, w.A.Pos[s], type, n); for (int i = 0; i < n; i++) Emerge(s, type);
        }
    }
    void Emerge(int s, int type) {
        var p = w.Players[w.E[s].Player]; var d = p.D.Units[type]; ref var q = ref w.P[s]; var c = w.A.Pos[s]; var dir = q.HasRally != 0 ? Det.Norm(q.Rally - c) : Det.Norm(new Vector2(w.Map.W * .5f, w.Map.H * .5f) - c); if (dir == Vector2.Zero) dir = new(1, 0);
        float half = w.IsUnit(s) ? w.A.Radius[s] : MathF.Max(w.B[s].W, w.B[s].H) * .5f; var at = w.FreeSpot(c + dir * (half + d.Radius + .4f), d.Move, d.Radius); bool rally = q.HasRally != 0; var to = q.Rally; int target = q.RallyTarget; int u = w.SpawnUnit(p.Index, type, at, true); if (u < 0) { p.Refund(d.Clay, d.Glaze); return; } w.A.Facing[u] = Det.Angle(dir);
        if (d.Role == Role.Worker) { int n = target != 0 ? w.NodeIndex(target) : -1; if (n >= 0) { w.Orders.Replace(u, w.Gather.NodeOrder(n)); return; } if (!rally) { w.Gather.Auto(u, 20); return; } }
        if (rally) w.Orders.Replace(u, new Order { Kind = OrderKind.Move, Pos = to, Dest = to });
    }
    /// 窑毁：正在烧的一窑全毁，排队未烧的退还。
    public void Lost(int s) {
        ref var q = ref w.P[s]; var p = w.Players[w.E[s].Player]; if (q.Firing != 0) w.Events.Add(Ev.BatchLost, p.Index, w.E[s].Id, w.A.Pos[s], At(s, 0).Type, At(s, 0).Count);
        for (int i = q.Firing; i < q.Count; i++) { var d = p.D.Units[At(s, i).Type]; p.Refund(d.Clay * At(s, i).Count, d.Glaze * At(s, i).Count); } CancelResearch(s);
    }
}
