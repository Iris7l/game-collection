// 战略层：开局脚本、效用评分选方针、兵种配比、认输。每三秒想一次。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public sealed partial class AiPlayer {
    Posture posture = Posture.Economy; int postureTick; public int OpeningIndex; bool openingDone; readonly float[] mix, score; float estEnemy, rel = 1, bias = 1; int losingSince = -1, counterUnit = -1, scoutedUnit = -1;
    readonly float[] util = new float[5];
    void PickOpening() { float sum = 0; for (int i = 0; i < Cfg.Openings.Length; i++) sum += Weight(i); float r = rng.Float() * sum; for (int i = 0; i < Cfg.Openings.Length; i++) { r -= Weight(i); if (r <= 0) { OpeningIndex = i; break; } } Log.Add(now, LogKind.Opening, home, OpeningIndex); }
    float Weight(int i) => Style.Openings.TryGetValue(Cfg.Openings[i].Id, out float w) ? w : 0;
    static float C01(float x) => Math.Clamp(x, 0, 1);

    void StrategyTick(IAiCommands cmds) {
        if (ownN == 0 && bN == 0) return;
        // 1. 敌军规模：看见过的，加上从那以后对方可能新造的。没有侦察就只能按自己的规模猜。
        float since = (now - intel.LastArmySeen) * SimConst.Dt; if (intel.ArmyValue > intel.ScoutedArmy) intel.ScoutedArmy = intel.ArmyValue;
        float growth = MathF.Min(14, 1.5f + sec * .012f); estEnemy = MathF.Max(intel.ArmyValue, intel.LastArmySeen > 0 ? intel.ArmyValue + MathF.Min(since, 90) * growth * .5f : MathF.Max(armyValue * .8f, sec * 2f));
        rel = armyValue * bias / (estEnemy + 60);
        if (scoutedUnit < 0 || (now / 20) % 60 < 3) { int b = -1; for (int u = 0; u < Db.U; u++) if (!Db.Units[u].Worker && intel.Total[u] * Db.Units[u].Value > 120 && (b < 0 || intel.Total[u] * Db.Units[u].Value > intel.Total[b] * Db.Units[b].Value)) b = u; if (b >= 0 && b != scoutedUnit) { scoutedUnit = b; Log.Add(now, LogKind.Scouted, enemyStart, b); } }
        // 2. 五种方针的效用，全部落在 0 到 1，再乘性格系数
        float target = MathF.Max(1, WorkerTarget()); float armyUnits = supplyArmy;
        util[(int)Posture.Economy] = C01(1.05f - workers / target) * .8f + (sec < 200 ? .25f : .1f);
        util[(int)Posture.Harass] = Has(Tac.Harass) ? .28f + .2f * C01(1.2f - MathF.Abs(rel - 1)) : 0;
        float gate = C01((armyUnits - Style.FirstAttackArmy * .6f) / (Style.FirstAttackArmy * .6f + 1));
        util[(int)Posture.Assault] = gate * C01((rel / Style.AttackRatio - .55f) * 1.1f) * .9f + (v.SupplyUsed > Db.MaxSupply * .85f ? .5f : 0) + MathF.Min(.25f, sec * .0002f) * gate;
        util[(int)Posture.Defend] = C01(threatValue / (armyValue + 100)) * .9f + C01(1 - rel) * .45f + (now - lastHitTick < 100 ? .1f : 0);
        util[(int)Posture.Tech] = Has(Tac.Tech) && workers >= 16 ? (roleCount[(int)BRole.Age2] == 0 ? .55f : roleCount[(int)BRole.Age3] == 0 && sec > 420 ? .5f : .15f) + (intel.SeenAge3 && roleCount[(int)BRole.Age3] == 0 ? .15f : 0) : 0;
        if (now < urged) util[2] += .6f;
        util[0] *= Style.Expand; util[1] *= Style.Harass; util[2] *= Style.Assault; util[3] *= Style.Defend; util[4] *= Style.Tech;
        int best = 0; for (int i = 1; i < 5; i++) if (util[i] > util[best]) best = i;
        // 新方针要高出现行方针一成半，并且现行方针至少维持二十秒；家门告急不受此限
        bool urgent = best == (int)Posture.Defend && util[3] > .7f;
        if (best != (int)posture && util[best] > util[(int)posture] * 1.15f + .02f && (now - postureTick > 400 || urgent)) { posture = (Posture)best; postureTick = now; Log.Add(now, LogKind.Posture, home, 0, best, util[best]); }
        ComputeMix(); if (Has(Tac.Learn)) LearnFromLosses();
        ConsiderResign(cmds);
    }
    float learnedKill, learnedLost; int learnTick;
    /// 从战果里修正胜算估计：真实交换比与预期相差大时，缓慢移动 bias。
    void LearnFromLosses() {
        float k = intel.KilledValue - learnedKill, l = intel.LostValue - learnedLost; if (k + l < 500 || now - learnTick < 600) return; learnTick = now; learnedKill = intel.KilledValue; learnedLost = intel.LostValue;
        float q = Math.Clamp(MathF.Sqrt((k + 80) / (l + 80)), .6f, 1.6f), nb = Math.Clamp(bias * .7f + bias * q * .3f, .8f, 1.25f); if (MathF.Abs(nb - bias) > .06f) Log.Add(now, LogKind.Learn, home, 0, 0, nb); bias = nb;
    }
    public bool Accessible(int u) { var d = Db.Units[u]; foreach (var r in d.Requires) if (roleDone[(int)r] == 0) return false; foreach (int b in d.BuiltAt) if (typeCount[Db.U + b] > 0) return true; return false; }
    /// 兵种配比：对已知敌军逐一比较同造价下的平方律战力，再用性格偏好、潮汐与近战骨架修正。
    void ComputeMix() {
        float sum = 0; bool flood = map.LevelAt(sec + 60) > 1.2f; float glazeRich = C01(v.Glaze / 250f); int top = -1;
        for (int u = 0; u < Db.U; u++) {
            var d = Db.Units[u]; score[u] = 0; if (d.Faction != faction || d.Worker || d.Support || !Accessible(u)) continue; float s = 0, w = 0;
            for (int e = 0; e < Db.U; e++) {
                var q = Db.Units[e]; if (q.Worker || q.Support || (many ? !Facing(q.Faction) : q.Faction != v.FactionOf(foe))) continue;
                float we = .35f * (q.Tier == 1 ? 1 : q.Tier == 2 && intel.SeenAge2 ? .5f : .05f); if (Has(Tac.Counter)) we += intel.Total[e] * q.Value / 90f; w += we; s += we * Better(u, e);
            }
            s /= MathF.Max(.01f, w); s = s * s * (Style.UnitTaste.TryGetValue(d.Id, out float taste) ? taste : 1); if (d.Move == MoveClass.Amphibious) s *= flood ? 1.3f : 1.1f; if (d.Glaze > 40) s *= .7f + .5f * glazeRich; if (d.Tier == 3) s *= 1.25f; if (!Has(Tac.Counter)) s = .5f + s * .3f; score[u] = s; sum += s;
        }
        if (sum <= 0) { Array.Clear(mix); return; }
        float melee = 0; for (int u = 0; u < Db.U; u++) { mix[u] = MathF.Min(.6f, score[u] / sum); if (score[u] > 0 && Db.Units[u].Range < 2.7f) melee += mix[u]; }
        if (melee < .3f || melee > .65f) { float want = Math.Clamp(melee, .3f, .65f), rest = 1 - melee; if (melee > 0 && rest > 0) for (int u = 0; u < Db.U; u++) if (mix[u] > 0) mix[u] *= Db.Units[u].Range < 2.7f ? want / melee : (1 - want) / rest; }
        for (int u = 0; u < Db.U; u++) if (mix[u] > 0 && (top < 0 || mix[u] > mix[top])) top = u;
        if (Has(Tac.Counter) && top >= 0 && top != counterUnit && intel.ArmyValue > 250 && mix[top] > .36f) { counterUnit = top; Log.Add(now, LogKind.Counter, home, top); }
    }
    bool Facing(int f) { for (int p = 0; p < v.Players; p++) if (v.IsEnemy(p) && !v.IsDefeated(p) && v.FactionOf(p) == f) return true; return false; }
    float Better(int u, int e) { float a = Db.Dps[u * Db.K + e] * Db.KHp[u] / (Db.KValue[u] * Db.KValue[u]), b = Db.Dps[e * Db.K + u] * Db.KHp[e] / (Db.KValue[e] * Db.KValue[e]); return Math.Clamp(MathF.Sqrt((a + 1e-5f) / (b + 1e-5f)), .25f, 3f); }
    /// 认输：兵力、经济都已无法翻盘，并且持续了一分钟；最后一刻有兵在拆对方老窑时不认输。
    void ConsiderResign(IAiCommands cmds) {
        bool broke = workers == 0 && v.Clay < 50, noKiln = roleDone[(int)BRole.Main] + roleDone[(int)BRole.Barracks] + roleDone[(int)BRole.Works] == 0;
        bool lost = sec > 240 && (broke && armyValue < estEnemy * .5f || noKiln && armyValue < estEnemy || armyValue < estEnemy * .14f && workers < 9 && estEnemy > 700 && threatValue > armyValue);
        if (allied) lost = false;   // 有队友时不认输，撑到最后
        if (!lost) { losingSince = -1; return; } if (losingSince < 0) losingSince = now; else if (now - losingSince > 20 * 60) { Resigned = true; Log.Add(now, LogKind.Resign, home); cmds.Issue(new AiCommand { Kind = CmdKind.Resign }, default); }
    }
    public string ResignLine => Style.Resign.Length == 0 ? "" : Style.Resign[(int)(rng.State % (ulong)Style.Resign.Length)];
    void IoStrategy(Ser s) {
        byte p = (byte)posture; s.S(ref p); posture = (Posture)p; s.S(ref postureTick); s.S(ref OpeningIndex); s.S(ref openingDone); s.A(mix); s.A(score); s.A(util); s.S(ref estEnemy); s.S(ref rel); s.S(ref bias); s.S(ref losingSince); s.S(ref counterUnit); s.S(ref scoutedUnit); s.S(ref learnedKill); s.S(ref learnedLost); s.S(ref learnTick);
    }
}
