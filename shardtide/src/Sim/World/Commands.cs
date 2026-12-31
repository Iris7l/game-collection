// 玩家与电脑共用的唯一命令入口。先按“这名玩家此刻知道的”校验，再执行；失败不改变任何状态。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

public enum CmdKind : byte { Move, AttackMove, Attack, Retreat, Stop, Hold, Patrol, Gather, PickShard, Return, Repair, Build, Train, Cancel, Research, CancelResearch, Rally, Deploy, Undeploy, Surge, Charge, Reveal, Line, AutoCast, Demolish, Resign, Together, Burrow, Signal }
/// Target：实体、坑或碎片的编号。Pos：地点（Build 为占地左上角）。Pos2：拖线布阵的另一端。Type：单位、建筑或科技的序号。
public struct Cmd { public CmdKind Kind; public byte Player, Count; public bool Queue; public short Type; public int Target; public Vector2 Pos, Pos2; }

public sealed class Commands {
    readonly World w; readonly int[] slots = new int[1024]; readonly Vector2[] dest = new Vector2[1024]; public Commands(World w) { this.w = w; }
    public string LastError = ""; public delegate void TapFn(in Cmd c, ReadOnlySpan<int> ids, Vector2[] slots); public TapFn Tap;
    bool No(string why) { LastError = why; return false; }

    public bool Execute(in Cmd c, ReadOnlySpan<int> ids) {
        Tap?.Invoke(c, ids, null);
        LastError = ""; var p = w.Players[c.Player]; if (p.Defeated || w.Over) return No("over"); if (c.Kind == CmdKind.Resign) { w.Goals.Defeat(c.Player); return true; } int n = 0, b = -1;
        foreach (int id in ids) { int s = w.Slot(id); if (s < 0 || w.E[s].Player != c.Player || w.Has(s, EntFlag.Doomed)) continue; if (w.IsUnit(s)) { if (n < slots.Length) slots[n++] = s; } else if (b < 0) b = s; }
        var U = new ReadOnlySpan<int>(slots, 0, n); var pos = new Vector2(Math.Clamp(c.Pos.X, .5f, w.Map.W - .5f), Math.Clamp(c.Pos.Y, .5f, w.Map.H - .5f));
        switch (c.Kind) {
            case CmdKind.Move: case CmdKind.AttackMove: case CmdKind.Deploy: return n > 0 ? Go(c, U, pos) : No("nobody");
            case CmdKind.Patrol: { if (n == 0) return No("nobody"); foreach (int s in U) Give(s, new Order { Kind = OrderKind.Patrol, Pos = pos, Dest = w.A.Pos[s] }, c.Queue); return true; }
            case CmdKind.Line: return n > 0 ? LineUp(c, U) : No("nobody");
            case CmdKind.Attack: { int t = w.Slot(c.Target); if (t < 0 || !w.Sees(c.Player, t)) return No("target"); if (w.Players[w.E[t].Player].Team == p.Team) return No("ally"); bool any = false; foreach (int s in U) if (w.UDef(s).Weapons.Length > 0) { Give(s, new Order { Kind = OrderKind.Attack, Target = c.Target, Pos = w.A.Pos[t], Dest = w.A.Pos[t] }, c.Queue); any = true; } return any || No("nobody"); }
            case CmdKind.Retreat: { bool any = false; foreach (int s in U) { Give(s, new Order { Kind = OrderKind.Retreat }, false); any = true; } return any || No("nobody"); }
            case CmdKind.Stop: foreach (int s in U) w.Orders.Replace(s, default); return n > 0;
            case CmdKind.Hold: foreach (int s in U) Give(s, new Order { Kind = OrderKind.Hold }, c.Queue); return n > 0;
            case CmdKind.Gather: {
                int k = w.NodeIndex(c.Target); if (k < 0 || !w.Gather.Minable(w.Nodes[k])) return No("node"); bool any = false; int first = k; foreach (int s in U) if (Worker(s)) { int use = any ? w.Gather.Spread(s, first) : first; Give(s, w.Gather.NodeOrder(use), c.Queue); any = true; } return any || No("nobody");
            }
            case CmdKind.PickShard: { int k = w.ShardIndex(c.Target); if (k < 0) return No("shard"); bool any = false; foreach (int s in U) if (Worker(s)) { Give(s, new Order { Kind = OrderKind.PickShard, Target = c.Target, Pos = w.Shards[k].Pos }, c.Queue); any = true; } return any || No("nobody"); }
            case CmdKind.Return: { bool any = false; foreach (int s in U) if (Worker(s) && w.U[s].Carry > 0) { Give(s, new Order { Kind = OrderKind.Return }, c.Queue); any = true; } return any || No("nobody"); }
            case CmdKind.Repair: { int t = w.Slot(c.Target); if (t < 0 || w.Players[w.E[t].Player].Team != p.Team) return No("target"); bool any = false; foreach (int s in U) if (s != t && (Worker(s) || w.UDef(s).Has(Ability.Mend))) { Give(s, w.Done(t) ? new Order { Kind = OrderKind.Repair, Target = c.Target } : new Order { Kind = OrderKind.Build, Target = c.Target, Type = w.E[t].Type, Pos = w.A.Pos[t] }, c.Queue); any = true; } return any || No("nobody"); }
            case CmdKind.Build: return Build(c, U, p);
            case CmdKind.Train: {
                if ((uint)c.Type >= p.D.Units.Length) return No("type"); var d = p.D.Units[c.Type]; if (!w.Build.Met(c.Player, d.Requires)) return No("requires"); if (!p.Afford(d.Clay, d.Glaze)) return No(p.Clay < d.Clay ? "clay" : "glaze"); int at = -1, load = int.MaxValue;
                foreach (int id in ids) { int s = w.Slot(id); if (s < 0 || w.E[s].Player != c.Player || !w.Produce.Makes(s, c.Type)) continue; int l = 0; for (int i = 0; i < w.P[s].Count; i++) l += w.Batches[s * World.BatchMax + i].Count; if (l < load) { load = l; at = s; } } return at >= 0 ? w.Produce.Train(at, c.Type, Math.Max(1, (int)c.Count)) || No("queue") : No("nobody");
            }
            case CmdKind.Cancel: { int s = w.Slot(ids.Length > 0 ? ids[0] : 0); return s >= 0 && w.E[s].Player == c.Player && w.Produce.Cancel(s, c.Count); }
            case CmdKind.Research: { if ((uint)c.Type >= w.Data.Techs.Length) return No("type"); var t = w.Data.Techs[c.Type]; if (!p.Afford(t.Clay, t.Glaze)) return No(p.Clay < t.Clay ? "clay" : "glaze"); return b >= 0 && w.Produce.Research(b, c.Type) || No("requires"); }
            case CmdKind.CancelResearch: return b >= 0 && w.Produce.CancelResearch(b);
            case CmdKind.Rally: foreach (int id in ids) { int s = w.Slot(id); if (s < 0 || w.E[s].Player != c.Player || w.IsUnit(s) && !w.UDef(s).Has(Ability.FieldKiln)) continue; w.P[s].HasRally = 1; w.P[s].Rally = pos; w.P[s].RallyTarget = c.Target; } return true;
            case CmdKind.Undeploy: { bool any = false; foreach (int s in U) if (w.U[s].Deploy != DeployState.Packed) { Give(s, new Order { Kind = OrderKind.Undeploy }, c.Queue); any = true; } return any; }
            case CmdKind.Surge: { int s = Caster(U, Ability.Surge, pos); if (s < 0) return No("cooldown"); Give(s, new Order { Kind = OrderKind.Surge, Pos = pos }, c.Queue); return true; }
            case CmdKind.Charge: { int t = w.Slot(c.Target); if (t < 0 || !w.Sees(c.Player, t) || w.Players[w.E[t].Player].Team == p.Team) return No("target"); int s = Caster(U, Ability.Charge, w.A.Pos[t]); if (s < 0) return No("cooldown"); Give(s, new Order { Kind = OrderKind.Charge, Target = c.Target, Pos = w.A.Pos[t] }, c.Queue); return true; }
            case CmdKind.Reveal: { if (b < 0 || !w.BDef(b).Has(Ability.Reveal) || !w.Done(b)) return No("nobody"); if (w.B[b].AbilityCool > 0) return No("cooldown"); if (Det.Dist(w.A.Pos[b], pos) > w.R(b).RevealRange) return No("range"); w.Abilities.Reveal(b, pos); return true; }
            case CmdKind.Burrow: { if (b < 0 || !w.BDef(b).Has(Ability.Burrow) || !w.Done(b)) return No("nobody"); if (w.B[b].AbilityCool > 0) return No("cooldown"); int t = w.Slot(c.Target); if (t < 0) t = w.Abilities.OtherBurrow(b, pos); if (t < 0 || t == b || w.E[t].Player != c.Player || w.E[t].Kind != EntKind.Building || !w.BDef(t).Has(Ability.Burrow) || !w.Done(t)) return No("target"); return w.Abilities.Burrow(b, t) || No("empty"); }
            case CmdKind.Signal: w.Signals[p.Team & 7] = new Signal { Tick = w.Tick + 1, Pos = pos, Kind = c.Count }; w.Events.Add(Ev.Signalled, c.Player, 0, pos, c.Count); return true;
            case CmdKind.AutoCast: foreach (int s in U) if (c.Count != 0) w.U[s].Flags &= ~UnitFlag.NoAuto; else w.U[s].Flags |= UnitFlag.NoAuto; return n > 0;
            case CmdKind.Demolish: { int s = w.Slot(ids.Length > 0 ? ids[0] : 0); if (s < 0 || w.E[s].Player != c.Player) return false; if (w.E[s].Kind == EntKind.Building && !w.Done(s)) { var d = w.BDef(s); p.Refund((int)(d.Clay * .75f), (int)(d.Glaze * .75f)); } w.E[s].LastHitBy = 0; w.E[s].Flags |= EntFlag.Doomed; return true; }
        }
        return No("kind");
    }
    bool Worker(int s) => w.UDef(s).Role == Role.Worker;
    void Give(int s, in Order o, bool queue) { if (queue) w.Orders.Append(s, o); else w.Orders.Replace(s, o); }
    int Caster(ReadOnlySpan<int> u, Ability a, Vector2 at) { int best = -1; float bd = float.MaxValue; foreach (int s in u) if (w.UDef(s).Has(a) && w.U[s].AbilityCool == 0 && w.U[s].CastTicks == 0 && w.U[s].ChargeTicks == 0 && w.U[s].Cur.Kind is not (OrderKind.Surge or OrderKind.Charge)) { float d = Det.Dist(w.A.Pos[s], at); if (d < bd) { bd = d; best = s; } } return best; }

    bool Go(in Cmd c, ReadOnlySpan<int> U, Vector2 pos) {
        int lead = 0; float bd = float.MaxValue; for (int i = 0; i < U.Length; i++) { float d = Det.Dist(w.A.Pos[U[i]], pos); if (d < bd) { bd = d; lead = i; } }
        bool same = true; var mv = w.A.Move[U[0]]; int big = lead; foreach (int s in U) if (w.A.Move[s] != mv) same = false; for (int i = 0; i < U.Length; i++) if (w.A.Radius[U[i]] > w.A.Radius[U[big]]) big = i; if (w.A.Radius[U[big]] > .5f) lead = big; var goal = pos;
        if (U.Length < 1) return false; if (same) goal = Reach(U[lead], pos);
        w.Move.Formation(U, goal, dest); float area = 0; foreach (int s in U) { float r = w.A.Radius[s] + .15f; area += r * r; } short pack = (short)(10 * (1.4f + MathF.Sqrt(area) * 1.5f));   // 全队站下来大约占多大一圈，以十分之一米计
        for (int i = 0; i < U.Length; i++) {
            int s = U[i]; var g = same ? goal : Reach(s, pos); var d = same ? dest[i] : g == pos ? dest[i] : g; var kind = c.Kind switch { CmdKind.AttackMove => OrderKind.AttackMove, CmdKind.Deploy => w.UDef(s).Has(Ability.Deploy) ? OrderKind.Deploy : OrderKind.Move, _ => OrderKind.Move };
            if (c.Kind == CmdKind.Deploy && kind == OrderKind.Deploy && c.Target == 1) { g = d = w.A.Pos[s]; } else if (c.Kind == CmdKind.Deploy && c.Target == 1) continue;   // Target 为 1：原地架设
            Give(s, new Order { Kind = kind, Pos = g, Dest = d, Type = pack }, c.Queue);
        }
        return true;
    }
    Vector2 Reach(int s, Vector2 pos) => w.Reach(s, pos);
    /// 每人各有站位的移动（拖线布阵、散开）。站位相近的共用一个终点，流场不会随人数增加。
    public bool MoveSlots(in Cmd c, ReadOnlySpan<int> ids, ReadOnlySpan<Vector2> to) {
        Tap?.Invoke(c, ids, to.ToArray());
        LastError = ""; if (w.Players[c.Player].Defeated || w.Over) return No("over"); bool any = false; var kind = c.Kind == CmdKind.AttackMove ? OrderKind.AttackMove : OrderKind.Move; var goals = new System.Collections.Generic.List<Vector2>();
        for (int i = 0; i < ids.Length; i++) { int s = w.Slot(ids[i]); if (s < 0 || !w.IsUnit(s) || w.E[s].Player != c.Player) continue; var d = to[i]; if (!w.Free(d, w.A.Move[s])) d = Reach(s, d); var g = d; foreach (var q in goals) if (Det.Dist(q, d) < 4 && w.LineClear(q, d, w.A.Move[s], .2f)) { g = q; break; } if (g == d) goals.Add(d); Give(s, new Order { Kind = kind, Pos = g, Dest = d }, c.Queue); any = true; } return any || No("nobody");
    }
    /// 拖线布阵：短射程在前排，沿线均匀站开。
    bool LineUp(in Cmd c, ReadOnlySpan<int> U) {
        var a = c.Pos; var b = c.Pos2; var dir = b - a; float len = Det.Len(dir); if (len < 1) return Go(new Cmd { Kind = CmdKind.Move, Player = c.Player, Queue = c.Queue, Pos = a }, U, a); var along = dir / len; var mid = Vector2.Zero; foreach (int s in U) mid += w.A.Pos[s]; mid /= U.Length; var fwd = new Vector2(-along.Y, along.X); if (Det.Dot((a + b) * .5f - mid, fwd) < 0) fwd = -fwd;
        float gap = .9f; foreach (int s in U) gap = MathF.Max(gap, MathF.Min(1.2f, w.UDef(s).Radius) * 2 + .3f); int cols = Math.Clamp((int)(len / gap) + 1, 1, U.Length), n = U.Length; Span<int> ord = stackalloc int[n]; Span<float> key = stackalloc float[n]; for (int i = 0; i < n; i++) { ord[i] = i; var d = w.UDef(U[i]); key[i] = d.Packed >= 0 ? d.Weapons[d.Packed].Range : 30; } Sort(ord, key, 0, n);
        for (int row = 0; row * cols < n; row++) { int x = row * cols, y = Math.Min(n, x + cols); for (int i = x; i < y; i++) key[ord[i]] = Det.Dot(w.A.Pos[U[ord[i]]] - a, along); Sort(ord, key, x, y); for (int i = x; i < y; i++) { float t = y - x == 1 ? .5f : (i - x) / (float)(y - x - 1); var p = a + dir * t - fwd * (row * gap); int s = U[ord[i]]; if (!w.Free(p, w.A.Move[s])) p = Reach(s, p); Give(s, new Order { Kind = OrderKind.Move, Pos = p, Dest = p }, c.Queue); } } return true;
    }
    static void Sort(Span<int> o, Span<float> k, int a, int b) { for (int i = a + 1; i < b; i++) { int v = o[i]; int j = i - 1; while (j >= a && (k[o[j]] > k[v] || k[o[j]] == k[v] && o[j] > v)) { o[j + 1] = o[j]; j--; } o[j + 1] = v; } }
    bool Build(in Cmd c, ReadOnlySpan<int> U, PlayerState p) {
        if ((uint)c.Type >= p.D.Buildings.Length) return No("type"); var d = p.D.Buildings[c.Type]; int x = (int)c.Pos.X, y = (int)c.Pos.Y; int lead = -1; float bd = float.MaxValue; foreach (int s in U) if (w.Build.CanBuild(s, c.Type)) { float g = Det.RectDist(w.A.Pos[s], x, y, d.W, d.H) + (c.Queue ? 0 : 0); if (g < bd) { bd = g; lead = s; } }
        if (lead < 0) return No("nobody"); if (!w.Build.Met(c.Player, d.Requires)) return No("requires"); if (!p.Afford(d.Clay, d.Glaze)) return No(p.Clay < d.Clay ? "clay" : "glaze"); var site = w.Build.Check(c.Player, c.Type, x, y, true); if (site != Site.Ok) return No("site:" + site);
        p.Pay(d.Clay, d.Glaze); var o = new Order { Kind = OrderKind.Build, Type = c.Type, Pos = new(x, y), Flags = OrderFlag.Paid }; if (c.Queue) { if (!w.Orders.Append(lead, o)) { p.Refund(d.Clay, d.Glaze); return No("queue"); } } else w.Orders.Replace(lead, o);
        foreach (int s in U) if (s != lead && w.Build.CanBuild(s, c.Type)) Give(s, o with { Flags = OrderFlag.None }, c.Queue); return true;
    }
    public Site CheckSite(int player, int type, int x, int y) => w.Build.Check(player, type, x, y, true);
    public bool RequirementsMet(int player, string[] requires) => w.Build.Met(player, requires);
    public bool Makes(int slot, int type) => w.Produce.Makes(slot, type);
}
