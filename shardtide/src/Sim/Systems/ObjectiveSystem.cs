// 开局布置、阵亡结算、沉窑与灯塔、战败与胜利，以及“最后见到的建筑”。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

sealed class ObjectiveSystem {
    public const float KilnRadius = 7, TowerRadius = 4.5f; const int TowerTicks = 100;
    readonly World w; readonly int[] near = new int[256]; public ObjectiveSystem(World w) { this.w = w; }

    public void Setup() {
        var r = w.Players[0].D.R; foreach (var n in w.Src.Nodes) {
            float lo = float.MaxValue; for (int y = n.Y; y < n.Y + n.H; y++) for (int x = n.X; x < n.X + n.W; x++) lo = MathF.Min(lo, w.Map.Height[y * w.Map.W + x]); float a = n.Amount > 0 ? n.Amount : n.Kind switch { NodeKind.UplandPit => r.UplandPit, NodeKind.FlatPit => r.FlatPit, NodeKind.Glaze => r.GlazeNode, NodeKind.Wreck => 300, _ => 1 };
            w.Nodes[w.NodeCount++] = new Node { Id = w.NextId++, Kind = n.Kind, X = n.X, Y = n.Y, W = n.W, H = n.H, Amount = a, Height = lo, Holder = -1, Capturer = -1 }; w.Map.Occupy(n.X, n.Y, n.W, n.H, 60000);
        }
        if (!w.Cfg.StartingForces) return;
        for (int p = 0; p < w.Players.Length; p++) {
            var pl = w.Players[p]; var at = w.Src.Starts[w.Cfg.Players[p].Start]; int main = w.Data.Building(pl.Faction + "_main"); var d = pl.D.Buildings[main]; int s = w.SpawnBuilding(p, main, (int)MathF.Floor(at.X - d.W * .5f + .01f), (int)MathF.Floor(at.Y - d.H * .5f + .01f), true);
            pl.Clay = r.StartClay; pl.Glaze = r.StartGlaze; pl.SupplyBonus = Math.Max(0, r.StartSupply - d.Supply); int wt = w.Data.Unit(pl.Faction + "_worker");
            for (int k = 0; k < r.StartWorkers; k++) { var dir = Det.Dir(k * Det.TwoPi / r.StartWorkers + .3f); int u = w.SpawnUnit(p, wt, w.FreeSpot(w.A.Pos[s] + dir * 4.2f, MoveClass.Light, .4f)); w.A.Facing[u] = Det.Angle(dir); w.Gather.Auto(u, 24); }
        }
        w.Build.Supply();
    }

    // ---- 阵亡 ----
    public void Reap() {
        bool any = false; for (int s = 0; s < w.A.Count; s++) { if (!w.A.Alive[s] || (w.E[s].Flags & EntFlag.Doomed) == 0) continue; any = true; Kill(s); } if (any) { w.RefreshLists(); w.Build.Supply(); }
    }
    void Kill(int s) {
        ref var e = ref w.E[s]; var p = w.Players[e.Player]; var pos = w.A.Pos[s]; var d = w.Def(s); int src = w.Slot(e.LastHitBy); var from = src >= 0 ? w.A.Pos[src] : pos;
        if (e.Kind == EntKind.Unit) {
            p.Stats[e.Type].Lost++; w.Events.Add(Ev.UnitDied, e.Player, e.Id, pos, e.Type, e.LastHitBy, w.A.Facing[s], from); w.Orders.Clear(s); if (w.P[s].Count > 0) w.Produce.Lost(s); if (d.Faction != "ny") { w.Shard.Spill(pos, d.Cost * w.R(s).ShardPct, d.Id.StartsWith("js")); w.Free(s); return; }
            var ud = (UnitDef)d; int who = e.Player; float back = w.R(s).Refund; w.Free(s); if (p.Defeated) return; if (back > 0) p.Clay += (int)(d.Clay * back);   // 泥裔不留碎片；泥丘倒下后散成几个泥丁
            if (ud.Split != null) { int kid = w.Data.Unit(ud.Split); for (int k = 0; k < ud.SplitN; k++) { int c = w.SpawnUnit(who, kid, w.FreeSpot(pos + Det.Dir(k * Det.TwoPi / ud.SplitN) * .9f, MoveClass.Amphibious, .4f)); if (c >= 0) { w.E[c].Hp = w.E[c].HpMax * .7f; w.U[c].Guard = pos; } } w.Events.Add(Ev.Split, who, 0, pos, ud.Index); } return;
        }
        p.BStats[e.Type].Lost++; bool done = w.Done(s); int type = e.Type, player = e.Player; w.Events.Add(Ev.BuildingDied, e.Player, e.Id, pos, e.Type, e.LastHitBy, w.B[s].Progress, from); w.Produce.Lost(s); float v = d.Faction == "ny" ? 0 : d.Cost * w.R(s).ShardPct * .5f * w.B[s].Progress; for (int k = 0; k < 3; k++) w.Shard.Spill(pos + Det.Dir(k * 2.1f) * (w.B[s].W * .3f), v / 3, d.Id.StartsWith("js")); w.Free(s); w.RefreshLists();
        if (!done) return; foreach (var t in w.Data.Techs) if (t.IsAge && t.AtBuilding == type) { bool other = false; for (int i = 0; i < w.BldCount; i++) { int b = w.Blds[i]; if (w.E[b].Player == player && w.E[b].Type == type && w.Done(b)) other = true; } if (!other) w.Build.Revoke(player, t.Index); }
    }

    // ---- 地图目标 ----
    public void Tick() {
        for (int i = 0; i < w.NodeCount; i++) {
            ref var n = ref w.Nodes[i]; bool dry = w.Tide.Level <= n.Height; if (n.Kind == NodeKind.SunkenKiln) {
                if (dry != (n.Exposed != 0)) { n.Exposed = dry ? (byte)1 : (byte)0; w.Events.Add(dry ? Ev.SunkenExposed : Ev.SunkenCovered, 255, n.Id, Mid(n)); } if (!dry) { n.Capturer = -1; continue; }
                int who = Holder(Mid(n), KilnRadius, out bool contested); if (contested) { if (n.Capturer != -2) w.Events.Add(Ev.SunkenContested, 255, n.Id, Mid(n)); n.Capturer = -2; continue; } if (who != n.Capturer && who >= 0) w.Events.Add(Ev.SunkenHold, who, n.Id, Mid(n)); n.Capturer = (sbyte)who; n.Holder = (sbyte)who; if (who >= 0) w.Players[who].KilnHeld++;
            } else if (n.Kind == NodeKind.Lighthouse) {
                int who = Holder(Mid(n), TowerRadius, out bool contested); if (!contested && who >= 0 && who != n.Holder) { if (n.Capturer != who) { n.Capturer = (sbyte)who; n.Capture = 0; } if (++n.Capture >= TowerTicks) { n.Holder = (sbyte)who; n.Capture = 0; w.Events.Add(Ev.LighthouseTaken, who, n.Id, Mid(n)); } } else if (n.Capture > 0) n.Capture--;
                if (n.Holder >= 0 && w.Tick % 10 == 0) foreach (var q in w.Players) if (q.Team == w.Players[n.Holder].Team) w.Vision.Reveal(q.Index, Mid(n), 13, 14);
            }
        }
        if (w.Cfg.Victory && w.Tick % 10 == 0) Judge();
    }
    static Vector2 Mid(in Node n) => new(n.X + n.W * .5f, n.Y + n.H * .5f);
    int Holder(Vector2 p, float r, out bool contested) {
        contested = false; int who = -1, c = w.Space.Query(p, r, near); for (int i = 0; i < c; i++) { int s = near[i]; if (!w.IsUnit(s) || w.UDef(s).Role == Role.Worker || w.Has(s, EntFlag.Flooded)) continue; int q = w.E[s].Player; if (who < 0) who = q; else if (w.Players[q].Team != w.Players[who].Team) { contested = true; return -1; } } return who;
    }

    // ---- 胜负 ----
    void Judge() {
        if (w.Over) return; int hold = w.HoldNeed;
        foreach (var p in w.Players) { if (p.Defeated) continue; bool kiln = false; for (int i = 0; i < w.BldCount && !kiln; i++) { int b = w.Blds[i]; kiln = w.E[b].Player == p.Index && w.BDef(b).Kiln; } if (!kiln) Defeat(p.Index); }
        foreach (var p in w.Players) { int held = 0; foreach (var q in w.Players) if (q.Team == p.Team) held += q.KilnHeld; if (!p.Defeated && held >= hold) { End(p.Team); return; } }
        int team = -1; foreach (var p in w.Players) if (!p.Defeated) { if (team < 0) team = p.Team; else if (team != p.Team) return; } if (team >= 0) End(team);
    }
    void End(int team) { w.Over = true; w.WinnerTeam = team; w.Events.Add(Ev.GameOver, 255, team, default); }
    public void Defeat(int player) { var p = w.Players[player]; if (p.Defeated) return; p.Defeated = true; w.Events.Add(Ev.PlayerDefeated, player, 0, default); for (int s = 0; s < w.A.Count; s++) if (w.A.Alive[s] && w.E[s].Player == player) w.E[s].Flags |= EntFlag.Doomed; }
}

sealed class MemorySystem {
    readonly World w; public MemorySystem(World w) { this.w = w; }
    public void Tick() {
        if (w.Tick % 5 != 0) return; foreach (var p in w.Players) {
            for (int i = p.MemoryCount - 1; i >= 0; i--) { ref var m = ref p.Memory[i]; if (w.Slot(m.Id) < 0 && w.Vision.Visible(p.Index, m.Pos)) { p.Memory[i] = p.Memory[--p.MemoryCount]; } }
            for (int k = 0; k < w.BldCount; k++) {
                int s = w.Blds[k]; if (w.Players[w.E[s].Player].Team == p.Team || !w.Sees(p.Index, s)) continue; int at = -1; for (int i = 0; i < p.MemoryCount; i++) if (p.Memory[i].Id == w.E[s].Id) { at = i; break; } if (at < 0) { if (p.MemoryCount == p.Memory.Length) continue; at = p.MemoryCount++; }
                p.Memory[at] = new SeenBuilding { Id = w.E[s].Id, Pos = w.A.Pos[s], HpRatio = w.E[s].Hp / w.E[s].HpMax, Progress = w.B[s].Progress, Type = w.E[s].Type, Player = w.E[s].Player, Smoking = w.P[s].Firing, Tick = w.Tick };
            }
        }
    }
}
