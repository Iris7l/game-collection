// A small, deterministic 20 Hz battle simulator that follows the settlement rules in design/data/说明.md to the letter.
// It exists to measure numbers, not to be the game kernel: straight-line steering, circle collision, no fog.
// No allocation after construction; no Dictionary, no clock, no System.Random. Damage is collected and applied at the end
// of a tick, so neither side profits from being updated first.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Balance;

public enum Arena : byte { Open, Choke, High }

public sealed class BattleSim {
    public const int Cap = 640; const float Dt = SimConst.Dt; public const float WallX = 3f;
    public readonly GameData[] D = new GameData[2]; public Arena Field; public float Gap = 4f, HalfW = 60f, HalfH = 34f; public int N, Tick; public ulong Seed;
    public readonly UnitDef[] U = new UnitDef[Cap]; public readonly byte[] Side = new byte[Cap]; public readonly bool[] Alive = new bool[Cap], Gone = new bool[Cap];
    public readonly Vector2[] Pos = new Vector2[Cap], Face = new Vector2[Cap]; public readonly float[] Hp = new float[Cap], MaxHp = new float[Cap], Cold = new float[Cap]; public readonly byte[] Gold = new byte[Cap]; public readonly bool[] Cracked = new bool[Cap];
    public readonly float[] Heat = new float[Cap];                 // seconds of kiln warmth left
    readonly Vector2[] push = new Vector2[Cap], block = new Vector2[Cap], lastPos = new Vector2[Cap]; readonly float[] cd = new float[Cap], tmr = new float[Cap], still = new float[Cap], stun = new float[Cap], burn = new float[Cap], burnT = new float[Cap], skill = new float[Cap], dmgIn = new float[Cap], pledged = new float[Cap], moved = new float[Cap], lostHp = new float[Cap];
    readonly int[] tgt = new int[Cap], slots = new int[Cap], order = new int[Cap], mendBy = new int[Cap]; readonly byte[] st = new byte[Cap], deployed = new byte[Cap], wpn = new byte[Cap]; readonly bool[] hot = new bool[Cap], anchored = new bool[Cap]; readonly sbyte[] slide = new sbyte[Cap]; readonly float[] gild = new float[Cap];
    const int ProjCap = 2048; readonly Vector2[] pPos = new Vector2[ProjCap], pAim = new Vector2[ProjCap]; readonly int[] pTgt = new int[ProjCap], pSrc = new int[ProjCap]; readonly Weapon[] pW = new Weapon[ProjCap]; readonly float[] pDmg = new float[ProjCap], pH = new float[ProjCap]; readonly UnitDef[] pFor = new UnitDef[ProjCap]; int pN;
    readonly int[] free = new int[Cap]; int freeN;
    public readonly bool[] Retreat = new bool[2], Hold = new bool[2], Micro = new bool[2]; public readonly float[] ArmyHeat = new float[2]; float holdHurt;
    public readonly float[] ValueLost = new float[2]; public readonly float[,] DealtBy = new float[2, 64]; public readonly int[] AliveCount = new int[2], FighterCount = new int[2]; public float GildSpent0, GildSpent1; public int Gilded0, Gilded1;
    readonly float[] rHeatMul = new float[2], rHeatArm = new float[2], rChargeCd = new float[2], rChargeMin = new float[2], rSurgeCd = new float[2], rSetup = new float[2], rPack = new float[2], rGold = new float[2], rGildCost = new float[2], rPlunge = new float[2]; readonly int[] rMendMax = new int[2];
    float minPct, hiMul, loMul, hDelta, crack, braceStill, braceMul, mendRange, gildSec, surgeWind, surgeRange, surgeCos, surgeDmg, surgePush, surgeStun, chMax, chSpeed, chDmg, chPush, chStun, retSpeed, retDmg, auraR, plungeT; int goldMax;
    public Vector2[] Exit = { new(-58, 0), new(58, 0) };

    public void Reset(GameData a, GameData b, Arena field, ulong seed) {
        D[0] = a; D[1] = b; Field = field; Seed = seed; N = 0; Tick = 0; pN = 0; freeN = 0; holdHurt = 0; GildSpent0 = GildSpent1 = 0; Gilded0 = Gilded1 = 0; Array.Clear(DealtBy); 
        for (int s = 0; s < 2; s++) { Retreat[s] = Hold[s] = Micro[s] = false; ArmyHeat[s] = 0; ValueLost[s] = 0; AliveCount[s] = FighterCount[s] = 0; SetRules(s, D[s]); }
        var g = a; minPct = g.R("combat.minDamagePct"); hiMul = g.R("combat.highGround"); loMul = g.R("combat.lowGround"); hDelta = g.R("combat.heightDelta"); crack = g.R("combat.crackPct"); goldMax = (int)g.R("combat.goldMax"); braceStill = g.R("abilities.brace.still"); braceMul = g.R("abilities.brace.bonusMult");
        mendRange = g.R("abilities.mend.range"); gildSec = g.R("abilities.mend.gildSeconds"); surgeWind = g.R("abilities.surge.windup"); surgeRange = g.R("abilities.surge.range"); surgeCos = Det.Cos(g.R("abilities.surge.angle") * .5f * Det.Deg); surgeDmg = g.R("abilities.surge.damage"); surgePush = g.R("abilities.surge.push"); surgeStun = g.R("abilities.surge.stun");
        chMax = g.R("abilities.charge.maxDist"); chSpeed = g.R("abilities.charge.speedMult"); chDmg = g.R("abilities.charge.damage"); chPush = g.R("abilities.charge.push"); chStun = g.R("abilities.charge.stun"); retSpeed = g.R("combat.retreatSpeed"); retDmg = g.R("combat.retreatDamage"); auraR = g.R("abilities.aura_heat.radius"); plungeT = g.R("abilities.plunge.moveSeconds");
    }
    public void SetRules(int s, GameData g) {
        D[s] = g; rHeatMul[s] = g.R("combat.heatDamage"); rHeatArm[s] = g.R("combat.heatArmor"); rChargeCd[s] = g.R("abilities.charge.cooldown"); rChargeMin[s] = g.R("abilities.charge.minDist"); rSurgeCd[s] = g.R("abilities.surge.cooldown"); rSetup[s] = g.R("abilities.deploy.setup"); rPack[s] = g.R("abilities.deploy.pack");
        rGold[s] = g.R("combat.goldBonus"); rGildCost[s] = g.R("combat.goldGlazePctOfCost"); rPlunge[s] = g.R("abilities.plunge.damage"); rMendMax[s] = (int)g.R("abilities.mend.maxTargets");
    }
    public int Add(UnitDef u, int side, Vector2 p, float hpFrac = 1, int gold = 0, bool cracked = false, float heat = 0) {
        int i; if (freeN > 0) i = free[--freeN]; else { if (N >= Cap) return -1; i = N++; order[i] = i; }
        U[i] = u; Side[i] = (byte)side; Alive[i] = true; Gone[i] = false; Pos[i] = lastPos[i] = p; Face[i] = new(side == 0 ? 1 : -1, 0); Gold[i] = (byte)gold; MaxHp[i] = u.Hp * (1 + gold * rGold[side]); Hp[i] = MaxHp[i] * hpFrac; Cracked[i] = cracked; Heat[i] = heat;
        push[i] = block[i] = default; cd[i] = tmr[i] = still[i] = stun[i] = burn[i] = burnT[i] = skill[i] = dmgIn[i] = pledged[i] = moved[i] = gild[i] = lostHp[i] = 0; tgt[i] = -1; mendBy[i] = -1; st[i] = deployed[i] = wpn[i] = 0; hot[i] = anchored[i] = false; slide[i] = (sbyte)(((i * 7 + (int)(Seed & 15)) & 1) == 0 ? 1 : -1);
        AliveCount[side]++; if (u.Weapons.Length > 0 && u.Speed > 0) FighterCount[side]++; return i;
    }
    /// Block formation: short range in front. Jitter comes from the seed so repeated runs are different fights, not noise.
    public void Deploy(int side, ReadOnlySpan<UnitDef> list, float front, Rng rng, float heat = 0) {
        Span<int> ix = stackalloc int[list.Length]; for (int i = 0; i < ix.Length; i++) ix[i] = i; float Key(UnitDef u) => u.Weapons.Length == 0 ? 99 : u.Weapons[^1].Range;
        for (int i = 1; i < ix.Length; i++) { int v = ix[i], j = i - 1; while (j >= 0 && Key(list[ix[j]]) > Key(list[v])) { ix[j + 1] = ix[j]; j--; } ix[j + 1] = v; }
        float area = 0; for (int i = 0; i < list.Length; i++) { float w = list[i].Radius * 2 + .18f; area += w * w; } float width = MathF.Min(HalfH * 1.6f, MathF.Sqrt(area * 2.4f)); if (Field == Arena.Choke) width = MathF.Min(width, 22);
        float x = front, y = 0, depth = 0; int row = 0, k = 0; float dir = side == 0 ? -1 : 1;
        while (k < ix.Length) {
            float rowW = 0, d = 0; int e = k; while (e < ix.Length) { float w = list[ix[e]].Radius * 2 + .18f; if (e > k && rowW + w > width) break; rowW += w; d = MathF.Max(d, w); e++; }
            y = -rowW * .5f; for (; k < e; k++) { float w = list[ix[k]].Radius * 2 + .18f; Add(list[ix[k]], side, new(x + dir * (depth + d * .5f) + rng.Range(-.12f, .12f), y + w * .5f + rng.Range(-.06f, .06f)), 1, 0, false, heat); y += w; }
            depth += d; row++;
        }
    }
    float H(Vector2 p) => Field == Arena.High ? (p.X >= 0 ? 2f : 0f) : 0f;
    bool Blocked(Vector2 a, Vector2 b) {
        if (Field != Arena.Choke) return false; float g = Gap * .5f; float d = b.X - a.X; if (MathF.Abs(d) < 1e-4f) return false;
        for (int s = -1; s <= 1; s += 2) { float t = (WallX * s - a.X) / d; if (t > 0 && t < 1 && MathF.Abs(a.Y + (b.Y - a.Y) * t) > g) return true; } return false;
    }
    public float Damage(int i, float baseDmg, float bonus, Vector2 from, int j, float gmul) { return DamageH(i, baseDmg, bonus, H(from), j, gmul); }
    float DamageH(int side, float atk, float bonus, float h, int j, float gmul) {
        var t = U[j]; float arm = t.Armor + (hot[j] ? rHeatArm[Side[j]] : 0); float d = MathF.Max(atk * minPct, atk + bonus - arm); float dh = h - H(Pos[j]);
        if (dh >= hDelta) d *= hiMul; else if (dh <= -hDelta) d *= loMul; if (Retreat[Side[j]] && t.Speed > 0) d *= retDmg; return d * gmul;
    }
    float Atk(int i, Weapon w) => w.Damage * (1 + Gold[i] * rGold[Side[i]]) * (hot[i] ? rHeatMul[Side[i]] : 1);
    float BonusOf(int i, Weapon w, int j) { var t = U[j]; float b = w.Bonus(t); if (U[i].Brace && still[i] >= braceStill) { if (t.Charge) b += w.VsCharge * (braceMul - 1); if ((t.Tags & Tag.Grand) != 0) b += w.BGrand * (braceMul - 1); } return b; }
    float Edge(int i, int j) => Vector2.Distance(Pos[i], Pos[j]) - U[i].Radius - U[j].Radius;
    Weapon Pick(int i, float edge) { var ws = U[i].Weapons; if (ws.Length == 0) return null; if (ws.Length == 1) return ws[0]; return deployed[i] == 2 ? ws[1] : ws[0]; }

    void Hurt(int src, int side, UnitDef by, int j, float d) { dmgIn[j] += d; if (by != null && by.Index < 64) DealtBy[side, by.Index] += MathF.Min(d, MathF.Max(0, Hp[j])) / MaxHp[j] * U[j].Value; }
    void Shove(int j, Vector2 dir, float m) { if (U[j].Speed > 0) push[j] += dir * (m * MathF.Min(1, 2f / U[j].Mass)); }
    void Splash(int side, UnitDef by, Weapon w, float atk, Vector2 at, float h, int direct) {
        float rMax = w.SplashR[^1]; for (int j = 0; j < N; j++) { if (!Alive[j] || Side[j] == side) continue; float e = MathF.Max(0, Vector2.Distance(Pos[j], at) - U[j].Radius); if (e > rMax) continue; float m = 0; for (int k = 0; k < w.SplashR.Length; k++) if (e <= w.SplashR[k]) { m = w.SplashM[k]; break; }
            if (m > 0) { Hurt(-1, side, by, j, DamageH(side, atk, w.Bonus(U[j]), h, j, m)); if (w.BurnDps > 0) { burn[j] = w.BurnDps; burnT[j] = w.BurnSec; } } }
    }
    void Fire(int i, Weapon w, int j) {
        int s = Side[i]; float atk = Atk(i, w); if (U[i].Plunge && moved[i] >= plungeT) atk += rPlunge[s]; moved[i] = 0;
        if (w.ConeR > 0) { for (int k = 0; k < N; k++) { if (!Alive[k] || Side[k] == s) continue; Vector2 d = Pos[k] - Pos[i]; float L = d.Length(); if (L - U[i].Radius - U[k].Radius > w.ConeR || L < 1e-3f) continue; d /= L; if (Vector2.Dot(d, Face[i]) < w.ConeCos && k != j) continue; Hurt(i, s, U[i], k, DamageH(s, atk, BonusOf(i, w, k), H(Pos[i]), k, 1)); if (w.Push > 0) Shove(k, d, w.Push); } return; }
        if (w.Projectile <= 0) { Hurt(i, s, U[i], j, DamageH(s, atk, BonusOf(i, w, j), H(Pos[i]), j, 1)); return; }
        if (pN >= ProjCap) return; int p = pN++; pPos[p] = Pos[i]; pTgt[p] = j; pSrc[p] = i; pW[p] = w; pFor[p] = U[i]; pDmg[p] = atk; pH[p] = H(Pos[i]);
        Vector2 aim = Pos[j]; if (w.Ground) { float t = Vector2.Distance(Pos[i], aim) / w.Projectile; aim += (Pos[j] - lastPos[j]) * (20f * t); } pAim[p] = aim; pledged[j] += DamageH(s, atk, w.Bonus(U[j]), pH[p], j, 1); pSrc[p] = s;
    }
    void Projectiles() {
        for (int p = 0; p < pN;) {
            int j = pTgt[p]; var w = pW[p]; if (!w.Ground && Alive[j]) pAim[p] = Pos[j]; Vector2 d = pAim[p] - pPos[p]; float L = d.Length(), step = w.Projectile * Dt; float stop = !w.Ground && Alive[j] ? U[j].Radius * .6f : 0;
            if (L <= step + stop) { int s = pSrc[p]; if (w.SplashR != null) Splash(s, pFor[p], w, pDmg[p], pAim[p], pH[p], j); else if (Alive[j]) { Hurt(-1, s, pFor[p], j, DamageH(s, pDmg[p], w.Bonus(U[j]), pH[p], j, 1)); if (w.BurnDps > 0) { burn[j] = w.BurnDps; burnT[j] = w.BurnSec; } }
                pledged[j] = MathF.Max(0, pledged[j] - DamageH(s, pDmg[p], w.Bonus(U[j]), pH[p], j, 1)); pN--; pPos[p] = pPos[pN]; pAim[p] = pAim[pN]; pTgt[p] = pTgt[pN]; pSrc[p] = pSrc[pN]; pW[p] = pW[pN]; pDmg[p] = pDmg[pN]; pH[p] = pH[pN]; pFor[p] = pFor[pN]; }
            else { pPos[p] += d * (step / L); p++; }
        }
    }
    bool Offered(int s, int j) => !Hold[s] || holdHurt > 2f || Pos[j].X * (s == 0 ? -1 : 1) > (Field == Arena.Choke ? -WallX - 1.5f : -2.5f);
    void Choose(int i) {
        int s = Side[i]; var ws = U[i].Weapons; var w = ws[^1]; float best = 1e9f; int bj = -1; bool melee = w.Range < 2.5f; float reach = deployed[i] == 2 || !U[i].Deploy ? w.Range : ws[0].Range;
        for (int j = 0; j < N; j++) {
            if (!Alive[j] || Side[j] == s) continue; float e = Edge(i, j); if (Hold[s] && !Offered(s, j) && e > reach) continue; if (Blocked(Pos[i], Pos[j]) && !w.Ground) e += 6;
            float eff = DamageH(s, w.Damage, w.Bonus(U[j]), H(Pos[i]), j, 1), c = MathF.Max(0, e - reach) + .25f * MathF.Min(e, reach) - 2.5f * MathF.Min(1.5f, eff / MathF.Max(1, w.Damage)) * (U[j].Weapons.Length == 0 ? .9f : 1);
            if ((U[j].Tags & Tag.Building) != 0) c += U[j].Weapons.Length > 0 ? 3 : 14; else if (e <= reach) c -= 1.2f * (1 - Hp[j] / MaxHp[j]);
            if (pledged[j] >= Hp[j]) c += 5; if (melee) { float room = 3.5f + 5 * U[j].Radius; if (slots[j] >= room) c += 1.2f * (slots[j] - room + 1); } if (w.MinRange > 0 && e < w.MinRange) c += 6; if (j == tgt[i]) c -= .8f;
            if (c < best) { best = c; bj = j; }
        }
        tgt[i] = bj;
    }
    public float NearestEnemy(int i) { float b = 1e9f; for (int j = 0; j < N; j++) if (Alive[j] && Side[j] != Side[i] && U[j].Weapons.Length > 0) b = MathF.Min(b, Edge(i, j)); return b; }

    public void Step() {
        Tick++; Array.Clear(slots, 0, N); for (int i = 0; i < N; i++) if (Alive[i] && tgt[i] >= 0 && U[i].Weapons.Length > 0 && U[i].Weapons[^1].Range < 2.5f) slots[tgt[i]]++;
        // warmth
        if ((Tick & 7) == 1) for (int i = 0; i < N; i++) { if (!Alive[i] || U[i].Faction != "js" || U[i].Role == "building") { hot[i] = false; continue; } bool h = Heat[i] > 0 || ArmyHeat[Side[i]] > 0; for (int k = 0; k < N && !h; k++) if (Alive[k] && U[k].Aura && Side[k] == Side[i] && Vector2.DistanceSquared(Pos[k], Pos[i]) < auraR * auraR) h = true; hot[i] = h; }
        for (int i = 0; i < N; i++) if (Alive[i]) UnitStep(i);
        Projectiles(); Collide(); Settle();
    }
    void UnitStep(int i) {
        var u = U[i]; int s = Side[i]; if (Heat[i] > 0) Heat[i] -= Dt; if (cd[i] > 0) cd[i] -= Dt; if (skill[i] > 0) skill[i] -= Dt; anchored[i] = u.Speed <= 0; Vector2 want = default; float sp = u.Speed;
        if (burnT[i] > 0) { burnT[i] -= Dt; dmgIn[i] += burn[i] * Dt; } still[i] += Dt;
        if (stun[i] > 0) { stun[i] -= Dt; st[i] = 0; return; }
        if (Retreat[s] && u.Speed > 0) { st[i] = 0; if (deployed[i] != 0) { deployed[i] = 0; stun[i] = rPack[s]; return; } Vector2 goal = Exit[s]; if (Field == Arena.Choke && s == 0 && Pos[i].X > -WallX) goal = Way(i, goal); want = Norm(goal - Pos[i]); sp *= retSpeed; if (MathF.Abs(Pos[i].X - Exit[s].X) < 1.5f) { Gone[i] = true; Kill(i, false); return; } Move(i, want, sp); return; }
        if (u.Weapons.Length == 0) { Support(i); return; }
        if (st[i] == 3) { // charging
            int j0 = tgt[i]; tmr[i] -= Dt; if (tmr[i] <= 0 || j0 < 0 || !Alive[j0]) { st[i] = 0; }
            else {
                for (int k = 0; k < N; k++) { if (!Alive[k] || Side[k] == s || Edge(i, k) > .12f) continue; bool braced = U[k].Brace && still[k] >= braceStill && Vector2.Dot(Face[k], Norm(Pos[i] - Pos[k])) > .3f;
                    if (!braced) { Hurt(i, s, u, k, DamageH(s, chDmg * (1 + Gold[i] * rGold[s]) * (hot[i] ? rHeatMul[s] : 1), 0, H(Pos[i]), k, 1)); Vector2 dn = Norm(Pos[k] - Pos[i]); Shove(k, dn, chPush); if (U[k].Speed > 0 && U[k].Mass < 10) stun[k] = MathF.Max(stun[k], chStun); } st[i] = 0; return; }
                Vector2 dir = Norm(Pos[j0] - Pos[i]); Face[i] = dir; Pos[i] += dir * (u.Speed * chSpeed * Dt); still[i] = 0; return;
            }
        }
        if (st[i] == 4) { anchored[i] = true; tmr[i] -= Dt; if (tmr[i] <= 0) { st[i] = 0; for (int k = 0; k < N; k++) { if (!Alive[k] || Side[k] == s) continue; Vector2 d = Pos[k] - Pos[i]; float L = d.Length(); if (L - u.Radius - U[k].Radius > surgeRange || L < 1e-3f) continue; d /= L; if (Vector2.Dot(d, Face[i]) < surgeCos) continue; Hurt(i, s, u, k, DamageH(s, surgeDmg * (1 + Gold[i] * rGold[s]), 0, H(Pos[i]), k, 1)); Shove(k, d, surgePush); if (U[k].Speed > 0) stun[k] = MathF.Max(stun[k], surgeStun); } } return; }
        int t = tgt[i]; if (t >= 0 && !Alive[t]) { t = tgt[i] = -1; if (st[i] == 1) { st[i] = 0; cd[i] = 0; } }
        if (st[i] != 1 && (t < 0 || (Tick + i) % 6 == 0)) { Choose(i); t = tgt[i]; }
        if (t < 0) { if (deployed[i] == 2 && false) deployed[i] = 0; return; }
        float edge = Edge(i, t); var w = Pick(i, edge); Vector2 to = Norm(Pos[t] - Pos[i]);
        if (deployed[i] == 1) { anchored[i] = true; tmr[i] -= Dt; if (tmr[i] <= 0) { deployed[i] = 2; cd[i] = 0; } return; }
        if (deployed[i] == 3) { anchored[i] = true; tmr[i] -= Dt; if (tmr[i] <= 0) deployed[i] = 0; return; }
        if (st[i] == 1) { anchored[i] = true; Turn(i, to); tmr[i] -= Dt; if (tmr[i] <= 0) { Fire(i, w, t); st[i] = 2; tmr[i] = w.Backswing; } return; }
        if (st[i] == 2) { tmr[i] -= Dt; if (tmr[i] <= 0 || Micro[s]) st[i] = 0; else { anchored[i] = true; return; } }
        if (u.Charge && skill[i] <= 0 && edge >= rChargeMin[s] && edge <= chMax && (U[t].Tags & Tag.Building) == 0 && !Blocked(Pos[i], Pos[t])) { st[i] = 3; tmr[i] = 2f; skill[i] = rChargeCd[s]; return; }
        if (u.Surge && skill[i] <= 0) { int c = 0; for (int k = 0; k < N; k++) if (Alive[k] && Side[k] != s && (U[k].Tags & Tag.Building) == 0 && Vector2.Dot(Norm(Pos[k] - Pos[i]), to) > surgeCos && Edge(i, k) < surgeRange - .5f) c++; if (c >= 3) { Turn(i, to); if (Vector2.Dot(Face[i], to) > .9f) { st[i] = 4; tmr[i] = surgeWind; skill[i] = rSurgeCd[s]; return; } } }
        if (u.Deploy) {
            var big = u.Weapons[1];
            if (deployed[i] == 2) { anchored[i] = true; if (edge > big.Range + 1.5f || edge < big.MinRange - .5f) { deployed[i] = 3; tmr[i] = rPack[s]; return; } }
            else if (edge <= big.Range - .5f && edge >= big.MinRange + 1f && ((U[t].Tags & Tag.Building) != 0 || NearestEnemy(i) > big.MinRange + 1)) { deployed[i] = 1; tmr[i] = rSetup[s]; return; }
        }
        bool clear = w.Ground || !Blocked(Pos[i], Pos[t]);
        if (edge <= w.Range + .02f && edge >= w.MinRange && clear) {
            anchored[i] = true; Turn(i, to);
            if (cd[i] <= 0) { if (Vector2.Dot(Face[i], to) > .92f || U[i].Speed <= 0) { st[i] = 1; tmr[i] = w.Windup; cd[i] = w.Period; } }
            else if (Micro[s] && w.Range > 3 && u.Speed > 0 && deployed[i] == 0 && cd[i] > .15f) { float near = 1e9f; int nj = -1; for (int k = 0; k < N; k++) if (Alive[k] && Side[k] != s && U[k].Weapons.Length > 0 && U[k].Weapons[0].Range < w.Range - 1.5f) { float e = Edge(i, k) - U[k].Weapons[0].Range; if (e < near) { near = e; nj = k; } } if (nj >= 0 && near < 2.2f) { anchored[i] = false; Move(i, Norm(Pos[i] - Pos[nj]), sp); } }
            return;
        }
        if (u.Speed <= 0 || deployed[i] == 2) return;
        if (Hold[s] && !Offered(s, t)) return;
        if (edge < w.MinRange) { Move(i, -to, sp); return; }
        want = Way(i, Pos[t]) - Pos[i]; if (want.LengthSquared() < .01f) return; Move(i, Norm(want), sp);
    }
    void Support(int i) {
        int s = Side[i]; float best = 1e9f; int bj = -1; Vector2 c = default; int n = 0; float front = 0;
        for (int j = 0; j < N; j++) { if (!Alive[j] || Side[j] != s || j == i || U[j].Speed <= 0) continue; if (U[j].Weapons.Length > 0) { c += Pos[j]; n++; } float f = Hp[j] / MaxHp[j]; if (f >= .995f && !(Cracked[j] && Gold[j] < goldMax)) continue; if (mendBy[j] >= 0 && mendBy[j] != i && Alive[mendBy[j]] && tgt[mendBy[j]] == j) continue; float e = Edge(i, j); float k = f + (Cracked[j] ? -.5f : 0) + .06f * MathF.Max(0, e - mendRange); if (j == tgt[i]) k -= .25f; if (k < best) { best = k; bj = j; } }
        tgt[i] = bj; int cnt = 0; float bh = 0; _ = front;
        if (bj >= 0 && Edge(i, bj) <= mendRange) { Heal(i, bj); cnt = 1; mendBy[bj] = i; anchored[i] = true; Turn(i, Norm(Pos[bj] - Pos[i])); }
        for (int k = cnt; k < rMendMax[s]; k++) { int b2 = -1; bh = .995f; for (int j = 0; j < N; j++) if (Alive[j] && Side[j] == s && j != bj && j != i && U[j].Speed > 0 && Hp[j] / MaxHp[j] < bh && Edge(i, j) <= mendRange) { bh = Hp[j] / MaxHp[j]; b2 = j; } if (b2 >= 0) Heal(i, b2); }
        if (cnt > 0) return; if (bj >= 0) { Move(i, Norm(Way(i, Pos[bj]) - Pos[i]), U[i].Speed); return; }
        if (n > 0) { c /= n; c.X += (s == 0 ? -2.5f : 2.5f); if (Vector2.Distance(c, Pos[i]) > 1.5f) Move(i, Norm(Way(i, c) - Pos[i]), U[i].Speed); }
    }
    void Heal(int i, int j) {
        int s = Side[i]; if (Hp[j] < MaxHp[j]) { Hp[j] = MathF.Min(MaxHp[j], Hp[j] + U[i].MendRate * Dt); gild[j] = 0; }
        else if (Cracked[j] && Gold[j] < goldMax) { gild[j] += Dt; if (gild[j] >= gildSec) { gild[j] = 0; Cracked[j] = false; Gold[j]++; float nm = U[j].Hp * (1 + Gold[j] * rGold[s]); Hp[j] = nm; MaxHp[j] = nm; float c = rGildCost[s] * U[j].Value; if (s == 0) { GildSpent0 += c; Gilded0++; } else { GildSpent1 += c; Gilded1++; } } }
    }
    static Vector2 Norm(Vector2 v) { float L = v.LengthSquared(); return L < 1e-8f ? default : v / MathF.Sqrt(L); }
    Vector2 Way(int i, Vector2 goal) {
        if (Field != Arena.Choke) return goal; var p = Pos[i]; float r = U[i].Radius, lim = MathF.Max(.05f, Gap * .5f - r - .05f), y = Math.Clamp(p.Y + (goal.Y - p.Y) * .2f, -lim, lim);
        if (p.X < -WallX - r * .5f && goal.X > -WallX) return MathF.Abs(p.Y) <= lim && p.X > -WallX - 1.5f ? new(WallX + 1, p.Y) : new(-WallX, y); if (p.X > WallX + r * .5f && goal.X < WallX) return MathF.Abs(p.Y) <= lim && p.X < WallX + 1.5f ? new(-WallX - 1, p.Y) : new(WallX, y);
        if (MathF.Abs(p.X) <= WallX + r * .5f && MathF.Abs(goal.Y) > lim) return new(goal.X > p.X ? WallX + 1.2f : -WallX - 1.2f, Math.Clamp(goal.Y, -lim, lim)); return goal;
    }
    void Turn(int i, Vector2 d) { var f = Face[i]; float c = f.X * d.X + f.Y * d.Y; if (c >= U[i].TurnCos) { Face[i] = d; return; } float sn = f.X * d.Y - f.Y * d.X >= 0 ? U[i].TurnSin : -U[i].TurnSin, cs = U[i].TurnCos; Face[i] = new(f.X * cs - f.Y * sn, f.X * sn + f.Y * cs); }
    void Move(int i, Vector2 dir, float sp) {
        var b = block[i]; if (b != default) { float into = Vector2.Dot(dir, b); if (into > .25f) { Vector2 tan = new(-b.Y, b.X); float side = Vector2.Dot(tan, dir); if (MathF.Abs(side) > .25f) slide[i] = (sbyte)(side > 0 ? 1 : -1); else if ((Tick + i * 13) % 50 == 0) slide[i] = (sbyte)-slide[i]; dir = Norm(dir - b * into + tan * (slide[i] * .9f)); } }
        Turn(i, dir); float al = Vector2.Dot(Face[i], dir); if (al < .3f) sp *= .35f; Pos[i] += dir * (sp * Dt); still[i] = 0; moved[i] += Dt;
    }
    void Collide() {
        for (int i = 0; i < N; i++) { block[i] = default; if (!Alive[i]) continue; if (push[i] != default) { Vector2 st0 = push[i] * .35f; Pos[i] += st0; push[i] -= st0; if (push[i].LengthSquared() < .0009f) push[i] = default; } }
        for (int a = 1; a < N; a++) { int v = order[a]; float x = Pos[v].X - U[v].Radius; int b = a - 1; while (b >= 0 && (Pos[order[b]].X - U[order[b]].Radius > x)) { order[b + 1] = order[b]; b--; } order[b + 1] = v; }
        for (int it = 0; it < 2; it++) {
            for (int a = 0; a < N; a++) { int i = order[a]; if (!Alive[i]) continue; float ri = U[i].Radius, maxX = Pos[i].X + ri + .1f;
                for (int b = a + 1; b < N; b++) { int j = order[b]; if (Pos[j].X - U[j].Radius > maxX + .6f) break; if (!Alive[j]) continue; Vector2 d = Pos[j] - Pos[i]; float R = ri + U[j].Radius, q = d.LengthSquared(); if (q >= (R + .06f) * (R + .06f)) continue; float L = MathF.Sqrt(q); Vector2 n = L > 1e-4f ? d / L : new(0, i < j ? 1 : -1);
                    if (it == 0) { if (anchored[j] || U[j].Mass > U[i].Mass * 2) block[i] = Front(block[i], n, i); if (anchored[i] || U[i].Mass > U[j].Mass * 2) block[j] = Front(block[j], -n, j); }
                    float o = R - L; if (o <= 0) continue; float mi = U[i].Mass * (anchored[i] ? 5 : 1), mj = U[j].Mass * (anchored[j] ? 5 : 1), t = mj / (mi + mj); if (U[i].Speed > 0) Pos[i] -= n * (o * t * .8f); if (U[j].Speed > 0) Pos[j] += n * (o * (1 - t) * .8f); } }
            for (int i = 0; i < N; i++) if (Alive[i] && U[i].Speed > 0) Walls(i);
        }
    }
    Vector2 Front(Vector2 old, Vector2 n, int i) { if (old == default) return n; return Vector2.Dot(n, Face[i]) > Vector2.Dot(old, Face[i]) ? n : old; }
    void Walls(int i) {
        var p = Pos[i]; float r = U[i].Radius; p.X = Math.Clamp(p.X, -HalfW, HalfW); p.Y = Math.Clamp(p.Y, -HalfH, HalfH);
        if (Field == Arena.Choke) { float g = MathF.Max(.05f, Gap * .5f - r); if (MathF.Abs(p.X) < WallX + r && MathF.Abs(p.Y) > g) { float dx = WallX + r - MathF.Abs(p.X), dy = MathF.Abs(p.Y) - g; if (dx < dy) p.X = (p.X > 0 ? 1 : -1) * (WallX + r); else p.Y = (p.Y > 0 ? 1 : -1) * g; } } Pos[i] = p;
    }
    void Kill(int i, bool dead) { Alive[i] = false; int s = Side[i]; AliveCount[s]--; if (U[i].Weapons.Length > 0 && U[i].Speed > 0) FighterCount[s]--; if (dead) ValueLost[s] += U[i].Value; }
    void Settle() {
        for (int i = 0; i < N; i++) { if (!Alive[i]) continue; if (dmgIn[i] > 0) { Hp[i] -= dmgIn[i]; if (Hold[Side[i]]) holdHurt += dmgIn[i] / MaxHp[i]; dmgIn[i] = 0; if (Hp[i] <= 0) { Kill(i, true); continue; } if (Hp[i] < MaxHp[i] * crack) Cracked[i] = true; } }
        for (int i = 0; i < N; i++) prev(i);
    }
    void prev(int i) { lastPos[i] = cur[i]; cur[i] = Pos[i]; }
    readonly Vector2[] cur = new Vector2[Cap];
    /// Dead slots become reusable. Call between ticks (long running matches), never while projectiles still point at them.
    public void Recycle() { if (pN > 0) return; for (int i = 0; i < N; i++) if (Alive[i]) tgt[i] = tgt[i] >= 0 && Alive[tgt[i]] ? tgt[i] : -1; freeN = 0; for (int i = N - 1; i >= 0; i--) if (!Alive[i]) free[freeN++] = i; }
    /// Share of a side's starting value still standing, wounded units counted by their health.
    public float Standing(int s) { float v = 0; for (int i = 0; i < N; i++) if (Alive[i] && Side[i] == s && U[i].Speed > 0) v += U[i].Value * Hp[i] / MaxHp[i]; return v; }
    public ulong Hash() { ulong h = 1469598103934665603UL; for (int i = 0; i < N; i++) { h = (h ^ (ulong)(uint)BitConverter.SingleToInt32Bits(Hp[i])) * 1099511628211UL; h = (h ^ (ulong)(uint)BitConverter.SingleToInt32Bits(Pos[i].X)) * 1099511628211UL; h = (h ^ (ulong)(uint)BitConverter.SingleToInt32Bits(Pos[i].Y)) * 1099511628211UL; } return h; }
}
