// 经济：采集点估值与派工、涨潮前撤工、建造选址、唯一的采购器。各处只提需求，花钱只在这里发生。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

struct Site { public int Id, Region, Assigned, Cap; public NodeKind Kind; public Vector2 Pos; public float Rate, Travel, OpenIn, CloseIn, Eta, Remaining; public bool Near; }
struct Want { public int What, Type, Count; public float Prio; }          // What：0 造兵，1 建造，2 研究

public sealed partial class AiPlayer {
    readonly Site[] sites = new Site[128]; int siteN; readonly Want[] wants = new Want[40]; int wantN; readonly int[] pick = new int[MaxOwn], dest = new int[MaxOwn]; float clayRate, glazeRate; int placeFail, lastRepair;
    float glazeWeight = 1.2f;
    float NearestDrop(Vector2 p) { float b = 99; for (int i = 0; i < bN; i++) { var d = Db.Buildings[bs[i].Type]; if (d.Dropoff && bs[i].Progress >= 1) b = MathF.Min(b, Vector2.Distance(p, bs[i].Pos) - d.W * .5f - 1); } return MathF.Max(0, b); }
    void ReadSites() {
        var ns = v.Nodes; siteN = 0; float sp = Db.Units[Db.WorkerOf[faction]].Speed; bool pool = roleDone[(int)BRole.Age2] > 0 && faction == 0 && HasAge(false, 2);
        for (int i = 0; i < ns.Length && siteN < sites.Length; i++) {
            ref readonly NodeView q = ref ns[i]; if (q.Kind is NodeKind.Lighthouse or NodeKind.SunkenKiln || q.Remaining <= 0) continue;
            var s = new Site { Id = q.Id, Kind = q.Kind, Pos = q.Pos, Region = map.Of(q.Pos), Remaining = q.Remaining }; float h = v.Map.Height[v.Map.CellOf(q.Pos)] + (pool ? .5f : 0); float lv = map.LevelAt(sec);
            s.OpenIn = lv <= h ? 0 : map.SecsBelow(h, sec); s.CloseIn = lv > h ? 0 : map.SecsAbove(h, sec); s.Travel = NearestDrop(q.Pos); s.Eta = homeEta[s.Region];
            bool mud = faction == 2; bool under = mud && s.OpenIn > 0; if (mud) { s.OpenIn = 0; s.CloseIn = 999; }   // 泥裔的工人水下也能采
            float yield = q.Kind == NodeKind.UplandPit ? Db.UplandTrip + (pool ? 1 : 0) : q.Kind == NodeKind.FlatPit ? Db.FlatTrip : q.Kind == NodeKind.Glaze ? Db.GlazeTrip * glazeWeight : 8 * glazeWeight + 12;
            s.Rate = yield * (under ? HasAge(false, 2) ? Db.UnderGatherAge : Db.UnderGather : 1) / (Db.MineTime + .8f + 2 * s.Travel / sp); s.Cap = q.Kind == NodeKind.Wreck ? 5 : q.Kind == NodeKind.Glaze ? 3 : 2; s.Near = s.Travel <= (q.Kind == NodeKind.Wreck ? 45 : 17); sites[siteN++] = s;
        }
    }
    bool HasAge(bool military, int tier) { for (int i = 0; i < bN; i++) { var d = Db.Buildings[bs[i].Type]; if (bs[i].Progress >= 1 && d.Military == military && d.Role == (tier == 2 ? BRole.Age2 : BRole.Age3)) return true; } return false; }
    bool Usable(in Site s, float lead) => s.Near && s.OpenIn < 6 && s.CloseIn > lead && s.Eta < 200 && threat[s.Region] < .9f && (s.Kind != NodeKind.FlatPit || Has(Tac.Flats)) && (s.Kind != NodeKind.Wreck || Has(Tac.Wreck));
    float WorkerTarget() {
        float up = 0, flat = 0, glaze = 0; for (int i = 0; i < siteN; i++) { ref Site s = ref sites[i]; if (!s.Near) continue; if (s.Kind == NodeKind.UplandPit) up += 2.4f; else if (s.Kind == NodeKind.FlatPit && Has(Tac.Flats)) flat += 2; else if (s.Kind == NodeKind.Glaze) glaze += 3; }
        float t = MathF.Max(up, up * .6f + flat) + glaze + 2; if (!openingDone) t = MathF.Max(t, Cfg.Openings[OpeningIndex].Workers); return Math.Clamp(t * Style.WorkerShare, 12, Db.MaxSupply * .45f);
    }
    int SiteOf(int id) { for (int i = 0; i < siteN; i++) if (sites[i].Id == id) return i; return -1; }
    void EconomyTick() {
        if (homeId == 0) return; glazeWeight = v.Glaze > 450 && v.Clay < 400 ? .3f : v.Glaze > 220 && v.Clay < 300 ? .75f : v.Clay > 900 && v.Glaze < 120 ? 2f : v.Clay > 450 && v.Glaze < 80 ? 1.6f : 1.2f; ReadSites(); bool busy = sec < 5;
        Assign(); if (!busy) { CollectShards(); FinishBuildings(); if (Has(Tac.Repair)) RepairArmy(); }
        Purchase();
    }
    /// 派工：先挑出要换活的工人（闲着的、矿快被淹的、矿上有危险的、明显有更好去处的），再为每人找边际收益最高的坑位，同一去处合成一条命令。
    void Assign() {
        float lead = Has(Tac.Evacuate) ? 4 + Level.TideMargin + Level.Reaction : -5; int n = 0; clayRate = glazeRate = 0;
        for (int i = 0; i < siteN; i++) sites[i].Assigned = 0;
        for (int i = 0; i < ownN; i++) if (own[i].Job == Job.Mine) { int s = SiteOf(own[i].Target); if (s >= 0) sites[s].Assigned++; }
        float worst = 1e9f; int moves = 0, moveCap = 2 + workers / 6;
        for (int i = 0; i < ownN; i++) {
            ref Own o = ref own[i]; if (!Db.Units[o.Type].Worker || o.Squad == ScoutSq) continue; bool need = false; bool settled = now - o.Cmd > (int)(Level.Reaction * 20) + 50;
            if (o.Job == Job.None || o.Job == Job.Flee && now - o.Cmd > 160) need = true; else if (o.Order == OrderKind.Idle && settled) need = true;
            else if (o.Job == Job.Mine) {
                int s = SiteOf(o.Target); if (s < 0) need = true; else {
                    ref Site t = ref sites[s]; float back = t.Travel / 3.3f; bool drown = t.CloseIn < lead + back && t.CloseIn < 60; bool danger = Has(Tac.WorkerFlee) ? threat[t.Region] > .9f : threat[t.Region] > 3f;
                    if (drown || danger) { need = true; t.Assigned--; } else { float r = t.Rate * (t.Assigned > t.Cap ? Db.Slot3 : 1); clayRate += t.Kind == NodeKind.Glaze ? 0 : r; glazeRate += t.Kind == NodeKind.Glaze ? r / glazeWeight : 0; worst = MathF.Min(worst, r);
                        if (settled && moves < moveCap && BestSite(o.Pos, lead, out float br) >= 0 && br > r * 1.35f && now - o.Cmd > 300) { need = true; moves++; t.Assigned--; } } }
            }
            if (!need) continue; int d = BestSite(o.Pos, lead, out _); dest[n] = d; pick[n++] = i; if (d >= 0) sites[d].Assigned++;
        }
        for (int s = 0; s < siteN; s++) { int k = 0; for (int j = 0; j < n; j++) if (dest[j] == s) { ref Own o = ref own[pick[j]]; if (o.Job == Job.Mine && o.Target == sites[s].Id && o.Order != OrderKind.Idle) continue; ids[k++] = o.Id; o.Job = Job.Mine; o.Target = sites[s].Id; o.Cmd = now; } if (k > 0) cq.Add(now, Prio.Work, 20000 + sites[s].Id, new AiCommand { Kind = CmdKind.Gather, Target = sites[s].Id, Pos = sites[s].Pos }, ids.AsSpan(0, k)); }
        int f = 0; for (int j = 0; j < n; j++) if (dest[j] < 0) { ref Own o = ref own[pick[j]]; if (o.Job == Job.Flee && Vector2.DistanceSquared(o.Pos, home) < 100) continue; if (o.Job == Job.None && Vector2.DistanceSquared(o.Pos, home) < 100) continue; ids[f++] = o.Id; o.Job = Job.Flee; o.Cmd = now; }
        if (f > 0) cq.Add(now, Prio.Work, 19999, new AiCommand { Kind = CmdKind.Move, Pos = home + Vector2.Normalize(home - enemyStart) * 5 }, ids.AsSpan(0, f));
    }
    int BestSite(Vector2 p, float lead, out float rate) {
        int b = -1; rate = 0; float bs = 0; for (int i = 0; i < siteN; i++) { ref Site s = ref sites[i]; float dist = Vector2.Distance(p, s.Pos); if (!Usable(s, lead + dist * .35f + 8)) continue; int cap = s.Cap + (s.Kind is NodeKind.UplandPit or NodeKind.FlatPit ? 1 : 0); if (s.Assigned >= cap) continue; float r = s.Rate * (s.Assigned >= s.Cap ? Db.Slot3 : 1) * (1 - MathF.Min(.6f, threat[s.Region] * .5f)); float val = r * MathF.Min(1, 60f / (40 + dist * .5f)); if (val > bs) { bs = val; b = i; rate = r; } } return b;
    }
    void CollectShards() {
        if (!Has(Tac.Shards)) return; var sh = v.Shards; int sent = 0; for (int i = 0; i < ownN; i++) if (own[i].Job == Job.Shard) sent++;
        for (int k = 0; k < sh.Length && sent < 6; k++) {
            ref readonly ShardView q = ref sh[k]; if (q.Value < 14) continue; int r = map.Of(q.Pos); if (threat[r] > .5f || homeEta[r] > 60) continue; bool taken = false; int bw = -1; float bd = 45 * 45; for (int i = 0; i < ownN; i++) { if (own[i].Job == Job.Shard && own[i].Target == q.Id) { taken = true; break; } if (own[i].Job == Job.Mine && (own[i].Flags & UnitFlags.Carrying) == 0) { float d = Vector2.DistanceSquared(own[i].Pos, q.Pos); if (d < bd) { bd = d; bw = i; } } }
            if (taken || bw < 0) continue; float eta = MathF.Sqrt(bd) / 3.3f; if (q.ExpireTick - now < eta * 20 + 40 || map.FloodIn[r] < eta + 3) continue;
            own[bw].Job = Job.Shard; own[bw].Target = q.Id; own[bw].Cmd = now; ids[0] = own[bw].Id; cq.Add(now, Prio.Work, 30000 + own[bw].Id, new AiCommand { Kind = CmdKind.PickShard, Target = q.Id, Pos = q.Pos }, ids.AsSpan(0, 1)); sent++;
        }
    }
    int NearWorker(Vector2 p, bool carryingOk = true) { int b = -1; float bd = 1e9f; for (int i = 0; i < ownN; i++) { if (!Db.Units[own[i].Type].Worker || own[i].Job is Job.Build or Job.Scout || own[i].Squad == ScoutSq) continue; float d = Vector2.DistanceSquared(own[i].Pos, p) * ((own[i].Flags & UnitFlags.Carrying) != 0 ? 1.4f : 1) * (own[i].Job == Job.None ? .3f : 1); if (d < bd) { bd = d; b = i; } } return b; }
    void FinishBuildings() {
        for (int i = 0; i < bN; i++) { ref OwnB b = ref bs[i]; if (b.Progress >= 1 || b.Builders > 0 || now - b.Cmd < 160 || now - b.Seen < 60 || threat[map.Of(b.Pos)] > 1.2f) continue; int w = NearWorker(b.Pos); if (w < 0) return; b.Cmd = now; own[w].Job = Job.Build; own[w].Target = b.Id; own[w].Cmd = now; ids[0] = own[w].Id; cq.Add(now, Prio.Build, 40000 + b.Id, new AiCommand { Kind = CmdKind.Repair, Target = b.Id, Pos = b.Pos }, ids.AsSpan(0, 1)); }
    }
    void RepairArmy() {
        if (threatValue > 0 || now - lastRepair < 60) return; int w = -1; float bh = .72f; for (int i = 0; i < ownN; i++) if (!Db.Units[own[i].Type].Worker && own[i].Squad == 0 && own[i].Hp < bh && homeEta[map.Of(own[i].Pos)] < 14) { bh = own[i].Hp; w = i; } if (w < 0) return;
        int k = 0, busy = 0; for (int i = 0; i < ownN; i++) if (own[i].Job == Job.Repair) busy++; if (busy >= 6) return; for (int i = 0; i < ownN && k < 2; i++) if (own[i].Job == Job.Mine && (own[i].Flags & UnitFlags.Carrying) == 0 && Vector2.DistanceSquared(own[i].Pos, own[w].Pos) < 500) { own[i].Job = Job.Repair; own[i].Target = own[w].Id; own[i].Cmd = now; ids[k++] = own[i].Id; }
        if (k > 0) { lastRepair = now; cq.Add(now, Prio.Idle, 50000 + own[w].Id, new AiCommand { Kind = CmdKind.Repair, Target = own[w].Id, Pos = own[w].Pos }, ids.AsSpan(0, k)); }
    }
    // ———— 采购 ————
    void Ask(int what, int type, int count, float prio) { if (type < 0 || wantN >= wants.Length) return; int i = wantN++; while (i > 0 && wants[i - 1].Prio < prio) { wants[i] = wants[i - 1]; i--; } wants[i] = new Want { What = what, Type = type, Count = count, Prio = prio }; }
    int Planned(BRole r) { int n = 0; for (int p = 0; p < MaxPlans; p++) if (plans[p].Used && Db.Buildings[plans[p].Type].Role == r) n++; return n; }
    int Count(BRole r) => roleCount[(int)r] + Planned(r);
    int RoleB(BRole r) => Db.RoleOf[faction][(int)r];
    bool ReqOk(BRole[] rq) { foreach (var r in rq) if (roleDone[(int)r] == 0) return false; return true; }
    int AgeType(int tier) { string pref = tier == 2 ? Style.Age2 : Style.Age3; BRole role = tier == 2 ? BRole.Age2 : BRole.Age3; int any = -1; for (int i = 0; i < Db.B; i++) { var d = Db.Buildings[i]; if (d.Faction != faction || d.Role != role) continue; any = i; if (d.Military == (pref == "military")) return i; } return any; }
    void Purchase() {
        wantN = 0; var op = Cfg.Openings[OpeningIndex]; int used = v.SupplyUsed; bool inOpening = !openingDone;
        if (inOpening) {
            bool all = true; for (int i = 0; i < op.Steps.Length; i++) { var s = op.Steps[i]; int have = Count(s.Role); if (s.Role == BRole.Works && have == 0 && !ReqOk(Db.Buildings[RoleB(s.Role)].Requires)) { if (Count(BRole.Age2) == 0) all = false; continue; } if (have >= s.N) continue; all = false; if (used < s.At) break; if (s.Role == BRole.Age2) Ask(1, AgeType(2), 1, 850); else if (s.Role == BRole.Depot) AskDepot(840); else Ask(1, RoleB(s.Role), 1, 870 - i); break; }
            if (all || sec > op.Until || threatValue > 0 && sec > 90) openingDone = true;
        }
        // 人口：按产能预留，免得卡人口
        int cap = v.SupplyCap, pend = 0; for (int i = 0; i < bN; i++) if (bs[i].Progress < 1) pend += Db.Buildings[bs[i].Type].Supply; for (int p = 0; p < MaxPlans; p++) if (plans[p].Used) pend += Db.Buildings[plans[p].Type].Supply;
        int prod = roleDone[(int)BRole.Barracks] + roleDone[(int)BRole.Works] * 2; float slack = 3 + prod * 2.2f + clayRate * .35f; if (cap + pend < Db.MaxSupply && cap + pend - used < slack && used >= 14) Ask(1, RoleB(BRole.Supply), 1, cap + pend - used < slack * .4f ? 930 : 780);
        // 工人
        float wt = WorkerTarget(); bool def = posture == Posture.Defend, eco = posture == Posture.Economy; int inQ = 0; for (int i = 0; i < bN; i++) if (bs[i].QueueType == Db.WorkerOf[faction]) inQ += bs[i].QueueCount;
        if (workers + inQ < wt) Ask(0, Db.WorkerOf[faction], 1, inOpening ? 860 : def ? 520 : eco ? 760 : 700);
        // 产能
        int bar = Count(BRole.Barracks), wk = Count(BRole.Works); float spend = MathF.Max(0, clayRate - (workers < wt ? 2.5f : 0)); int wantBar = inOpening ? 1 : Math.Clamp((int)(spend / 5.2f + v.Clay / 700f) + 1, 1, 6), wantWk = roleDone[(int)BRole.Age2] == 0 ? 0 : Math.Clamp((int)(glazeRate / 2.2f + v.Glaze / 260f) + 1, 1, 4);
        if (bar == 0) Ask(1, RoleB(BRole.Barracks), 1, 880); else if (bar < wantBar && bar < wantBar + 1 - wk * .5f) Ask(1, RoleB(BRole.Barracks), 1, 610); if (wk < wantWk) Ask(1, RoleB(BRole.Works), 1, wk == 0 ? 740 : 600);
        // 换火与釉房
        if (Has(Tac.Tech) && !inOpening) {
            bool techy = posture == Posture.Tech; if (Count(BRole.Age2) == 0 && workers >= 15) Ask(1, AgeType(2), 1, def ? 560 : techy ? 830 : 720);
            else if (roleDone[(int)BRole.Age2] > 0 && Count(BRole.Age3) == 0 && workers >= 24 && sec > 360) Ask(1, AgeType(3), 1, def ? 450 : techy ? 820 : 640);
            if (Count(BRole.Lab) == 0 && bar > 0 && workers >= 18 && armyValue > 350) Ask(1, RoleB(BRole.Lab), 1, 590); if (roleDone[(int)BRole.Lab] > 0) AskTech();
        }
        // 扩张
        if (!inOpening || op.Shore) AskExpansion(wt);
        // 塔
        if (Has(Tac.Towers) && !inOpening && roleDone[(int)BRole.Barracks] > 0) { int tw = Count(BRole.Tower); float wish = Style.TowerWish * (1 + sec / 480f) + (def ? 1 : 0); if (tw + .5f < wish && tw < 6) Ask(1, RoleB(BRole.Tower), 1, def ? 640 : 480); }
        // 兵
        AskArmy(def ? 800 : posture == Posture.Assault ? 730 : rel < .8f ? 725 : 620);
        // 按优先级花钱：买不起又很快攒得够的，就替它留着；攒得太慢的让出预留
        float c = v.Clay - cq.ClayHeld, g = v.Glaze - cq.GlazeHeld; glazeWeight = 1.2f; float needG = 0, needC = 0;
        for (int i = 0; i < wantN; i++) {
            ref Want w = ref wants[i]; int cc, gg; if (w.What == 0) { cc = Db.Units[w.Type].Clay; gg = Db.Units[w.Type].Glaze; } else if (w.What == 1) { cc = Db.Buildings[w.Type].Clay; gg = Db.Buildings[w.Type].Glaze; } else { cc = Db.Techs[w.Type].Clay; gg = Db.Techs[w.Type].Glaze; }
            needC += cc; needG += gg;
            if (c >= cc && g >= gg) { int k = 1; if (w.What == 0) { int unitsMax = gg > 0 ? (int)MathF.Min(c / cc, g / gg) : (int)(c / cc); k = Math.Clamp(Math.Min(w.Count, unitsMax), 1, 8); } if (Do(w, k)) { c -= cc * k; g -= gg * k; } }
            else { float wait = MathF.Max((cc - c) / MathF.Max(.5f, clayRate), gg > g ? (gg - g) / MathF.Max(.05f, glazeRate) : 0); if (w.Prio >= 700 && wait < 45 || wait < 12) { c -= cc; g -= gg; } }
        }
        if (needC + needG > 0) glazeWeight = Math.Clamp(1.1f + (needG - v.Glaze) / (needC + 50) * 3f, .8f, 3.2f);
    }
    void AskTech() {
        bool idle = false; for (int i = 0; i < bN; i++) if (Db.Buildings[bs[i].Type].Role == BRole.Lab && bs[i].Progress >= 1 && bs[i].Research < 0 && now - bs[i].Cmd > 80) idle = true; if (!idle) return; int best = -1; float bv = .1f;
        for (int t = 0; t < Db.Techs.Length; t++) { var d = Db.Techs[t]; if (d.Faction != faction || d.Age || v.TechDone(t) || !ReqOk(d.Requires)) continue; bool on = false; for (int i = 0; i < bN; i++) if (bs[i].Research == t) on = true; if (on) continue; float s = 0; for (int u = 0; u < Db.U; u++) s += d.UnitGain[u] * (mix[u] * .5f + typeCount[u] * Db.Units[u].Value / (armyValue + 200) * .5f); s /= 1 + (d.Clay + d.Glaze) * .001f; if (s > bv) { bv = s; best = t; } }
        if (best >= 0) Ask(2, best, 1, posture == Posture.Tech ? 700 : 560);
    }
    void AskArmy(float prio) {
        float tot = armyValue + 300; int room = v.SupplyCap - v.SupplyUsed; if (room <= 0) return; int batch = Has(Tac.Batch) ? Db.MaxBatch : 1;
        int army = 0, sup = 0; for (int u = 0; u < Db.U; u++) { if (Db.Units[u].Army) army += typeCount[u]; if (Db.Units[u].Support) sup += typeCount[u]; }
        for (int pass = 0; pass < 2; pass++) { BRole role = pass == 0 ? BRole.Works : BRole.Barracks; int bt = RoleB(role); bool idle = false; for (int i = 0; i < bN; i++) if (bs[i].Type == bt && Free(i)) idle = true; if (!idle) continue;
            int best = -1; float bg = -1e9f; for (int u = 0; u < Db.U; u++) { var d = Db.Units[u]; if (d.Faction != faction || d.Worker || Array.IndexOf(d.BuiltAt, bt) < 0 || !Accessible(u) || d.Supply > room) continue; float gap; if (d.Support) gap = Has(Tac.Repair) && sup < army / 9 && sup < 4 ? .5f : -9; else gap = mix[u] - typeCount[u] * d.Value / tot; if (d.Glaze > v.Glaze - cq.GlazeHeld + glazeRate * 8) gap -= .5f; if (gap > bg) { bg = gap; best = u; } }
            if (best >= 0 && bg > -8) { int k = Math.Min(batch, room / Db.Units[best].Supply); if (Db.Units[best].Supply >= 3) k = Math.Min(k, 2); Ask(0, best, k, prio + (pass == 0 ? 8 : 0)); if (pass == 1 && v.Clay > 500) Ask(0, best, k, prio - 5); }
        }
    }
    bool Free(int i) => bs[i].Progress >= 1 && now - bs[i].Cmd > (int)(Level.Reaction * 20) + 25 && (bs[i].QueueType < 0 || bs[i].QueueLeft < Level.Reaction + .4f);
    bool Do(in Want w, int count) {
        if (w.What == 1) return Build(w.Type);
        if (w.What == 2) { for (int i = 0; i < bN; i++) if (bs[i].Type == Db.Techs[w.Type].At && bs[i].Progress >= 1 && bs[i].Research < 0 && now - bs[i].Cmd > 80) { bs[i].Cmd = now; ids[0] = bs[i].Id; cq.Add(now, Prio.Spend, 60000 + bs[i].Id, new AiCommand { Kind = CmdKind.Research, Type = (short)w.Type }, ids.AsSpan(0, 1), Db.Techs[w.Type].Clay, Db.Techs[w.Type].Glaze); Log.Add(now, LogKind.Tech, bs[i].Pos, w.Type, 1); return true; } return false; }
        var d = Db.Units[w.Type]; int b = -1; for (int i = 0; i < bN; i++) if (Array.IndexOf(d.BuiltAt, bs[i].Type) >= 0 && Free(i) && (b < 0 || !d.Worker && Vector2.DistanceSquared(bs[i].Pos, rally) < Vector2.DistanceSquared(bs[b].Pos, rally))) b = i; if (b < 0) return false;
        bs[b].Cmd = now; ids[0] = bs[b].Id; cq.Add(now, Prio.Spend, 60000 + bs[b].Id, new AiCommand { Kind = CmdKind.Train, Type = (short)w.Type, Count = (byte)count }, ids.AsSpan(0, 1), d.Clay * count, d.Glaze * count); return true;
    }
    // ———— 选址 ————
    Vector2 depotSpot; bool Build(int type) {
        var d = Db.Buildings[type]; int slot = -1; for (int p = 0; p < MaxPlans; p++) if (!plans[p].Used) { slot = p; break; } if (slot < 0) return false;
        Vector2 anchor; float r0, r1; Vector2 fwd = rally - home; fwd = fwd.LengthSquared() > 1 ? Vector2.Normalize(fwd) : Vector2.Normalize(enemyStart - home);
        switch (d.Role) { case BRole.Depot: anchor = depotSpot; r0 = 0; r1 = faction != 1 || !d.Lowland ? 14 : 9; break; case BRole.Main: anchor = depotSpot; r0 = 0; r1 = 16; break; case BRole.Tower: anchor = home + fwd * (9 + 3 * (Count(BRole.Tower) % 3)); r0 = 0; r1 = 12; break; case BRole.Barracks: case BRole.Works: anchor = home + fwd * 9; r0 = 0; r1 = 22; break; default: anchor = home - fwd * 7; r0 = 0; r1 = 24; break; }
        if (!FindPlace(d, anchor, r0, r1, out int bx, out int by)) { placeFail++; return false; }
        var pos = new Vector2(bx + d.W * .5f, by + d.H * .5f); int w = NearWorker(pos); if (w < 0) return false; plans[slot] = new Plan { Type = (short)type, Pos = pos, Tick = now, Worker = own[w].Id, Used = true }; own[w].Job = Job.Build; own[w].Target = 0; own[w].Cmd = now; ids[0] = own[w].Id;
        cq.Add(now, Prio.Build, 70000 + slot, new AiCommand { Kind = CmdKind.Build, Type = (short)type, Pos = new Vector2(bx, by) }, ids.AsSpan(0, 1), d.Clay, d.Glaze, slot);
        if (d.Role is BRole.Age2 or BRole.Age3) Log.Add(now, LogKind.Tech, pos, type, 0); else if (d.Role is BRole.Depot or BRole.Main) Log.Add(now, LogKind.Expand, pos, type, d.Role == BRole.Main ? 1 : 0); return true;
    }
    bool FindPlace(BuildingDef d, Vector2 a, float r0, float r1, out int bx, out int by) {
        bx = by = 0; float best = 1e9f; int tries = 0; bool found = false; int step = d.W >= 4 ? 2 : 1;
        for (int r = (int)r0; r <= (int)r1; r += step) { for (int dy = -r; dy <= r; dy += step) for (int dx = -r; dx <= r; dx += Math.Abs(dy) == r ? step : Math.Max(step, 2 * r)) {
                int x = (int)a.X + dx - d.W / 2, y = (int)a.Y + dy - d.H / 2; if (x < 1 || y < 1 || x + d.W >= v.Map.W || y + d.H >= v.Map.H) continue; if (++tries > 700) return found;
                if (!v.CanPlace(d.Index, x, y)) continue; var c = new Vector2(x + d.W * .5f, y + d.H * .5f); float s = Vector2.Distance(c, a); bool bad = false;
                for (int p = 0; p < MaxPlans && !bad; p++) if (plans[p].Used) { var q = Db.Buildings[plans[p].Type]; if (MathF.Abs(plans[p].Pos.X - c.X) < (q.W + d.W) * .5f + 1 && MathF.Abs(plans[p].Pos.Y - c.Y) < (q.H + d.H) * .5f + 1) bad = true; } if (bad) continue;
                for (int b = 0; b < bN; b++) { var q = Db.Buildings[bs[b].Type]; float gx = MathF.Abs(bs[b].Pos.X - c.X) - (q.W + d.W) * .5f, gy = MathF.Abs(bs[b].Pos.Y - c.Y) - (q.H + d.H) * .5f; if (gx < 2.1f && gy < 2.1f) s += 12; }      // 留出单位能走的缝
                if (!d.Dropoff) for (int n = 0; n < siteN; n++) { float q = Vector2.Distance(sites[n].Pos, c); if (q < 5 + d.W * .5f) s += 12; }                                                              // 不挡采集路
                s += Alley(x, y, d.W, d.H); if (threat[map.Of(c)] > .8f) s += 40; if (s < best && !v.Seals(x, y, d.W, d.H)) { best = s; bx = x; by = y; found = true; } }
            if (found && r > best + step) return true; } return found;
    }
    /// 四周到最近障碍只剩一两格的地方会把路堵窄，部队和工人都要排队；紧贴着崖倒不要紧。
    float Alley(int x, int y, int w, int h) {
        var m = v.Map; bool Shut(int i, int j) => !m.In(i, j) || m.Occupied[m.Idx(i, j)] > 0 || m.Cost[(int)MoveClass.Light][m.Idx(i, j)] == GridMap.Blocked && m.Cost[(int)MoveClass.Amphibious][m.Idx(i, j)] == GridMap.Blocked; float sum = 0;
        float Side(int ox, int oy, int dx, int dy, int n, int sx, int sy) { int narrow = 0, tight = 0; for (int k = 0; k < n; k++) for (int t = 0; t < 4; t++) if (Shut(ox + sx * k + dx * t, oy + sy * k + dy * t)) { if (t is 1 or 2) narrow++; else if (t == 3) tight++; break; } return narrow > 0 ? 9 + narrow : tight > 0 ? 3 : 0; }
        sum += Side(x - 1, y, -1, 0, h, 0, 1) + Side(x + w, y, 1, 0, h, 0, 1) + Side(x, y - 1, 0, -1, w, 1, 0) + Side(x, y + h, 0, 1, w, 1, 0); for (int c = 0; c < 4; c++) { int cx = (c & 1) == 0 ? x - 1 : x + w, cy = (c & 2) == 0 ? y - 1 : y + h, dx = (c & 1) == 0 ? -1 : 1, dy = (c & 2) == 0 ? -1 : 1; if (!Shut(cx, cy) && Shut(cx + dx, cy + dy)) sum += 7; else if (Shut(cx, cy)) sum += 4; } return sum;
    }
    /// 采集点聚类：没有投放点覆盖的泥坑、釉矿，按“每秒收益 ÷ 路途与危险”挑最值得去的一处。
    int BestCluster(out Vector2 center, out float worth, out int upland) {
        int bi = -1; center = default; worth = 0; upland = 0; for (int i = 0; i < siteN; i++) { ref Site s = ref sites[i]; if (s.Travel < 11 || s.Kind == NodeKind.Wreck || s.Eta >= 200 || threat[s.Region] > .6f || s.Kind == NodeKind.FlatPit && !Has(Tac.Flats)) continue; float val = 0, n = 0; int up = 0; Vector2 c = default;
            for (int j = 0; j < siteN; j++) { ref Site q = ref sites[j]; if (q.Travel < 9 || q.Kind == NodeKind.Wreck || Vector2.DistanceSquared(q.Pos, s.Pos) > 144) continue; val += q.Kind switch { NodeKind.UplandPit => 2f, NodeKind.FlatPit => 2f, _ => 2.6f * MathF.Min(2, glazeWeight) }; if (q.Kind == NodeKind.UplandPit) up++; c += q.Pos; n++; }
            if (n == 0) continue; c /= n; float away = Vector2.Distance(c, home), toward = Vector2.Distance(c, enemyStart); val *= 30f / (25 + away) * Math.Clamp((toward - away) / 60f + .8f, .15f, 1.4f); for (int p = 0; p < MaxPlans; p++) if (plans[p].Used && Db.Buildings[plans[p].Type].Dropoff && Vector2.DistanceSquared(plans[p].Pos, c) < 300) val = 0; for (int b = 0; b < bN; b++) if (bs[b].Progress < 1 && Db.Buildings[bs[b].Type].Dropoff && Vector2.DistanceSquared(bs[b].Pos, c) < 300) val = 0;
            if (val > worth) { worth = val; bi = i; center = c; upland = up; } } return bi;
    }
    void AskDepot(float prio) { if (BestCluster(out var c, out float w, out _) >= 0 && w > .8f) { depotSpot = c; Ask(1, RoleB(BRole.Depot), 1, prio); } }
    void AskExpansion(float wt) {
        if (Planned(BRole.Depot) + Planned(BRole.Main) > 0) return; int bi = BestCluster(out var c, out float w, out int up); if (bi < 0 || w < .8f) return; bool full = workers > wt * .78f; int depots = Count(BRole.Depot);
        if (depots >= 1 && !Has(Tac.Expand)) return; depotSpot = c; bool main = Has(Tac.Expand) && up >= 3 && Count(BRole.Main) < 2 + (int)(sec / 600) && workers >= 18 && Vector2.Distance(c, home) > 24;
        float pr = (full ? 750 : 600) + (posture == Posture.Economy ? 40 : 0) - (posture == Posture.Defend ? 200 : 0); if (main) Ask(1, RoleB(BRole.Main), 1, pr - 20); else Ask(1, RoleB(BRole.Depot), 1, pr);
    }
    void IoEconomy(Ser s) { s.S(ref siteN); s.A(sites); s.S(ref clayRate); s.S(ref glazeRate); s.S(ref glazeWeight); s.S(ref placeFail); s.S(ref lastRepair); s.S(ref depotSpot); }
}
