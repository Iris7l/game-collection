// Stand-in for the real simulation so the runner, the report and the resume logic can be exercised today.
// It is a coarse two-player economy/attrition model, NOT a balance statement: never quote its win rates as results of the game.
// Options understood (used by the tests): stub.crash=<tick> stub.hang=<tick> stub.nondet=1 stub.stuck=1 stub.bias=<xt power multiplier>
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.Tools;

public sealed class StubFactory : IMatchFactory { public string Name => "stub"; public IMatch Create(MatchSpec s) => new StubMatch(s); }

public sealed class StubMatch : IMatch {
    readonly struct T { public readonly string Id; public readonly int Clay, Glaze, Supply, Tier; public readonly float Power; public T(string id, int c, int g, int s, int t, float p) { Id = id; Clay = c; Glaze = g; Supply = s; Tier = t; Power = p; } }
    static readonly T[] Xt = { new("xt_spear", 60, 0, 1, 1, 60), new("xt_sling", 55, 10, 1, 1, 66), new("xt_heron", 90, 30, 2, 2, 118), new("xt_ewer", 70, 60, 2, 2, 120), new("xt_lotus", 130, 80, 3, 2, 210), new("xt_gourd", 130, 50, 3, 2, 185), new("xt_urn", 280, 180, 6, 3, 480) };
    static readonly T[] Js = { new("js_jar", 75, 0, 1, 1, 74), new("js_ember", 60, 15, 1, 1, 74), new("js_tile", 60, 20, 1, 1, 80), new("js_rhino", 130, 40, 3, 2, 175), new("js_mason", 60, 30, 2, 2, 85), new("js_dragon", 140, 110, 4, 2, 250), new("js_walker", 300, 200, 7, 3, 510) };

    sealed class Side {
        public T[] Roster; public float Clay = 200, Glaze, GC, GG, Skill, Bias = 1, Income = 1; public int Workers = 10, Cap = 20, Tier = 1; public int[] Have, Built, Lost; public float[] Weight, Kills; public int WLost; public float Kiln = 2000;
        public int Supply { get { int n = Workers; for (int i = 0; i < Have.Length; i++) n += Have[i] * Roster[i].Supply; return n; } }
        public float Power { get { float p = 0; for (int i = 0; i < Have.Length; i++) p += Have[i] * Roster[i].Power; return p * Bias; } }
        public float Value { get { float p = 0; for (int i = 0; i < Have.Length; i++) p += Have[i] * (Roster[i].Clay + Roster[i].Glaze); return p; } }
    }
    const int Movers = 60;
    readonly MatchSpec spec; readonly Rng rng; readonly Side[] S = new Side[2]; readonly Vector2[] pos = new Vector2[Movers], goal = new Vector2[Movers]; readonly int crashAt, hangAt; readonly bool stuck; int nextFight = 3600; ulong hash = 1469598103934665603UL;
    public int Tick { get; private set; } public bool Over { get; private set; } public int Winner { get; private set; } = -1; public string EndReason { get; private set; } = ""; public int UnitSlots => Movers;

    public StubMatch(MatchSpec s) {
        spec = s; rng = new Rng(s.Seed); if (s.Opt("stub.nondet") == "1") rng.State ^= (ulong)Environment.ProcessId * 7919UL + (ulong)Environment.TickCount64;
        crashAt = int.Parse(s.Opt("stub.crash", "-1")); hangAt = int.Parse(s.Opt("stub.hang", "-1")); stuck = s.Opt("stub.stuck") == "1"; float bias = float.Parse(s.Opt("stub.bias", "1"));
        // The two rolls belong to the seat, not to the player: this is the positional luck that swapped pairs cancel out.
        for (int i = 0; i < 2; i++) {
            var r = s.Seats[i].Faction == "xt" ? Xt : Js; var d = new Side { Roster = r, Have = new int[r.Length], Built = new int[r.Length], Lost = new int[r.Length], Weight = new float[r.Length], Kills = new float[r.Length], Bias = s.Seats[i].Faction == "xt" ? bias : 1f, Income = s.Seats[i].Income };
            d.Skill = Level(s.Seats[i].Ai) * (.93f + .14f * rng.Float()); for (int k = 0; k < r.Length; k++) d.Weight[k] = .4f + rng.Float(); S[i] = d;
        }
        for (int i = 0; i < Movers; i++) { pos[i] = new Vector2(i < Movers / 2 ? 12 : 116, 20 + (i % (Movers / 2)) * 3); goal[i] = new Vector2(64, pos[i].Y); }
    }
    static float Level(string ai) => ai switch { "novice" => .55f, "easy" => .70f, "standard" => .82f, "hard" => .92f, "expert" => 1.0f, "master" => 1.08f, _ => .82f };

    public void Step() {
        if (Over) return; Tick++;
        if (Tick == crashAt) throw new InvalidOperationException("stub: injected crash"); if (Tick == hangAt) while (true) System.Threading.Thread.Sleep(50);
        for (int i = 0; i < Movers; i++) {
            if (stuck && i == 7 && Tick > 2000 && Tick < 2140) continue; if (stuck && i == 8 && Tick > 3000 && Tick < 3200) { pos[i].X += (Tick & 1) == 0 ? .15f : -.15f; continue; }
            var d = goal[i] - pos[i]; float l = d.Length(); if (l < .3f) goal[i] = new Vector2(goal[i].X > 40 && goal[i].X < 90 ? (i < Movers / 2 ? 12 : 116) : 64, pos[i].Y); else pos[i] += d / l * MathF.Min(l, .17f);
        }
        if (Tick % 20 != 0) return;
        float sec = Tick / 20f; bool low = (sec % 240f) < 105f; int age = 1 + (int)(sec / 240f);
        for (int p = 0; p < 2; p++) Economy(S[p], low, sec);
        if (Tick >= nextFight) { Fight(age); nextFight = Tick + rng.Range(1100, 2300); }
        Mix(S[0].Clay); Mix(S[1].Clay); Mix(S[0].Kiln); Mix(S[1].Kiln); Mix(rng.State);
        if (S[0].Kiln <= 0 || S[1].Kiln <= 0) { Over = true; Winner = S[0].Kiln <= 0 && S[1].Kiln <= 0 ? -1 : S[0].Kiln <= 0 ? 1 : 0; EndReason = "kilns"; }
    }
    void Economy(Side d, bool low, float sec) {
        float eff = d.Skill * d.Income; float g = d.Workers * (low ? 1.05f : .72f) * eff; float gl = sec > 90 ? MathF.Min(d.Workers * .22f, 9f) * eff : 0; d.Clay += g; d.Glaze += gl; d.GC += g; d.GG += gl;
        int want = 24 + d.Tier * 14; if (d.Workers < want && d.Supply < d.Cap && d.Clay >= 50 && (int)sec % 6 == 0) { d.Clay -= 50; d.Workers++; }
        if (d.Supply > d.Cap - 5 && d.Cap < 160 && d.Clay >= 70) { d.Clay -= 70; d.Cap = Math.Min(160, d.Cap + 10); }
        if (d.Tier < 3 && sec > d.Tier * 260 && d.Clay > 320 && d.Glaze > 60) { d.Clay -= 260; d.Glaze -= 60; d.Tier++; }
        for (int n = 0; n < 1 + d.Tier; n++) {
            float tot = 0; for (int k = 0; k < d.Roster.Length; k++) if (d.Roster[k].Tier <= d.Tier) tot += d.Weight[k]; float x = rng.Float() * tot; int pick = 0;
            for (int k = 0; k < d.Roster.Length; k++) if (d.Roster[k].Tier <= d.Tier) { x -= d.Weight[k]; if (x <= 0) { pick = k; break; } }
            var u = d.Roster[pick]; if (d.Clay >= u.Clay + 20 && d.Glaze >= u.Glaze && d.Supply + u.Supply <= d.Cap && rng.Float() < .5f) { d.Clay -= u.Clay; d.Glaze -= u.Glaze; d.Have[pick]++; d.Built[pick]++; }
        }
    }
    void Fight(int age) {
        float a = S[0].Power * S[0].Skill * (.72f + .56f * rng.Float()), b = S[1].Power * S[1].Skill * (.72f + .56f * rng.Float()); if (a + b < 50) return; float ra = a / (a + b);
        Lose(S[0], S[1], MathF.Min(.92f, .85f * MathF.Pow(1 - ra, 1.4f) * 1.6f)); Lose(S[1], S[0], MathF.Min(.92f, .85f * MathF.Pow(ra, 1.4f) * 1.6f));
        float edge = MathF.Abs(ra - .5f); if (edge > .055f) { var loser = ra > .5f ? S[1] : S[0]; loser.Kiln -= edge * 2600f * MathF.Min(1.6f, .25f + age * .24f); int w = Math.Min(loser.Workers - 4, (int)(edge * 30)); if (w > 0) { loser.Workers -= w; loser.WLost += w; } }
    }
    void Lose(Side d, Side by, float frac) {
        for (int k = 0; k < d.Have.Length; k++) { int n = (int)(d.Have[k] * frac + rng.Float()); n = Math.Min(n, d.Have[k]); d.Have[k] -= n; d.Lost[k] += n; int q = rng.Range(0, by.Kills.Length); by.Kills[q] += n * (d.Roster[k].Clay + d.Roster[k].Glaze); }
    }
    void Mix(float v) => Mix((ulong)BitConverter.SingleToUInt32Bits(v)); void Mix(ulong v) { hash ^= v; hash *= 1099511628211UL; }
    public ulong Checksum() { ulong h = hash; for (int i = 0; i < Movers; i++) { h ^= BitConverter.SingleToUInt32Bits(pos[i].X); h *= 1099511628211UL; } return h; }
    public void Sample(int p, out PlayerSample s) { var d = S[p]; s = new PlayerSample { Clay = d.Clay, Glaze = d.Glaze, GatheredClay = d.GC, GatheredGlaze = d.GG, Workers = d.Workers, Supply = d.Supply, SupplyCap = d.Cap, ArmyValue = d.Value }; }
    public void Probe(int i, out UnitProbe u) => u = new UnitProbe { Alive = true, Id = i, Type = "stub_mover", Player = (byte)(i < Movers / 2 ? 0 : 1), Pos = pos[i], WantsMove = true, GoalDistance = Vector2.Distance(pos[i], goal[i]) };
    public void Totals(int p, List<TypeTotals> into) {
        var d = S[p]; string f = spec.Seats[p].Faction; into.Add(new TypeTotals { Type = f + "_worker", Built = d.Workers + d.WLost, Lost = d.WLost, Clay = (d.Workers + d.WLost) * 50 });
        for (int k = 0; k < d.Roster.Length; k++) if (d.Built[k] > 0) into.Add(new TypeTotals { Type = d.Roster[k].Id, Army = true, Built = d.Built[k], Lost = d.Lost[k], Clay = d.Built[k] * d.Roster[k].Clay, Glaze = d.Built[k] * d.Roster[k].Glaze, KillValue = d.Kills[k], Damage = d.Kills[k] * 1.2f });
    }
    public void Dispose() { }
}
