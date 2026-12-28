// Equal-cost duels, break-even search and the matrices built on them.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Balance;

public struct DuelResult { public float Score, Seconds; public int NA, NB; public float LeftA, LeftB; }

public sealed class Duel {
    readonly BattleSim sim = new(); readonly UnitDef[] buf = new UnitDef[600]; public bool MicroA, MicroB; public float HeatA, HeatB; public float MaxSeconds = 150;
    public BattleSim Sim => sim;
    /// Score in [-1, 1]: +1 = A wins without a scratch, -1 = B does. On chokes and heights side 1 is the one that holds.
    public DuelResult Run(GameData da, UnitDef a, int na, GameData db, UnitDef b, int nb, Arena f, ulong seed) {
        for (int i = 0; i < na; i++) buf[i] = a; for (int i = 0; i < nb; i++) buf[na + i] = b; return Run(da, buf.AsSpan(0, na), db, buf.AsSpan(na, nb), f, seed);
    }
    public DuelResult Run(GameData da, ReadOnlySpan<UnitDef> a, GameData db, ReadOnlySpan<UnitDef> b, Arena f, ulong seed) {
        sim.Reset(da, db, f, seed); var rng = new Rng(seed * 7919 + 13); sim.Micro[0] = MicroA; sim.Micro[1] = MicroB; sim.ArmyHeat[0] = HeatA; sim.ArmyHeat[1] = HeatB;
        float fa = -9, fb = 9; if (f == Arena.Choke) { fa = -11; fb = BattleSim.WallX + 3; sim.Hold[1] = true; } else if (f == Arena.High) { fa = -14; fb = 1.5f; sim.Hold[1] = true; }
        sim.Deploy(0, a, fa, rng); sim.Deploy(1, b, fb, rng); float va = sim.Standing(0), vb = sim.Standing(1); int max = (int)(MaxSeconds * 20);
        while (sim.Tick < max && sim.FighterCount[0] > 0 && sim.FighterCount[1] > 0) sim.Step();
        float ra = sim.Standing(0) / va, rb = sim.Standing(1) / vb; return new DuelResult { Score = ra - rb, Seconds = sim.Tick / 20f, NA = a.Length, NB = b.Length, LeftA = ra, LeftB = rb };
    }
    public float Mean(GameData da, UnitDef a, int na, GameData db, UnitDef b, int nb, Arena f, int seeds) { float s = 0; for (int k = 0; k < seeds; k++) s += Run(da, a, na, db, b, nb, f, (ulong)(k + 1)).Score; return s / seeds; }
    /// A's cost divided by B's cost at which the fight is even. Below 1: A trades well. Interpolated between whole unit counts.
    public float BreakEven(GameData da, UnitDef a, GameData db, UnitDef b, float budget, Arena f, int seeds) {
        int nb = Math.Max(1, (int)MathF.Round(budget / b.Value)); float vb = nb * b.Value; int lo = 0, hi; float slo = -1, shi; float guess = 1; hi = Math.Max(1, (int)MathF.Round(vb * guess / a.Value)); shi = Mean(da, a, hi, db, b, nb, f, seeds);
        while (shi < 0) { lo = hi; slo = shi; hi = Math.Max(hi + 1, (int)MathF.Ceiling(hi * 1.45f)); if (hi > 260 || hi * a.Value > vb * 8) return 8; shi = Mean(da, a, hi, db, b, nb, f, seeds); }
        while (hi - lo > 1 && (hi - lo) * a.Value > vb * .04f) { int m = lo + Math.Max(1, Math.Min(hi - lo - 1, (hi - lo) / 2)); float sm = Mean(da, a, m, db, b, nb, f, seeds); if (sm < 0) { lo = m; slo = sm; } else { hi = m; shi = sm; } }
        float n = shi - slo < 1e-4f ? hi : lo + (hi - lo) * (0 - slo) / (shi - slo); return n * a.Value / vb;
    }
}
