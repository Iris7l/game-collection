using System;
using System.Collections.Generic;
using System.Diagnostics;
namespace Rts.Tools;

/// Runs one match to the end and fills a record. The stopwatch only measures; nothing it returns reaches the simulation.
public static class MatchRunner {
    public const int CheckTicks = 1200;                    // one checksum per simulated minute
    public static MatchRecord Run(IMatchFactory f, MatchSpec spec) {
        var r = new MatchRecord { Id = spec.Id, Pair = spec.Pair, Swapped = spec.Swapped, Group = spec.Group, Map = spec.Map, Seed = spec.Seed.ToString("x16"), SampleTicks = spec.SampleTicks, CheckTicks = CheckTicks, Seats = new SeatRecord[spec.Seats.Length] };
        for (int i = 0; i < r.Seats.Length; i++) { var s = spec.Seats[i]; r.Seats[i] = new SeatRecord { Faction = s.Faction, Ai = s.Ai, Style = s.Style, Build = s.Build, Income = s.Income }; }
        var det = new StuckDetector(); var wall = Stopwatch.StartNew(); var hist = new int[20000]; double sum = 0, max = 0; int steps = 0;   // 10 microsecond buckets
        using var m = f.Create(spec);
        SampleAll(m, r);
        while (!m.Over && m.Tick < spec.MaxTicks) {
            long t0 = Stopwatch.GetTimestamp(); m.Step(); double ms = (Stopwatch.GetTimestamp() - t0) * 1000.0 / Stopwatch.Frequency;
            sum += ms; steps++; if (ms > max) max = ms; hist[Math.Min(hist.Length - 1, (int)(ms * 100))]++;
            int n = m.UnitSlots, tick = m.Tick;
            for (int s = 0; s < n; s++) { m.Probe(s, out var u); det.Observe(s, tick, u); }
            if (tick % spec.SampleTicks == 0) SampleAll(m, r);
            if (tick % CheckTicks == 0) r.Checks.Add(m.Checksum().ToString("x16"));
        }
        r.Status = m.Over ? "ok" : "timeout"; r.Winner = m.Over ? m.Winner : -1; r.Reason = m.Over ? m.EndReason : "ticklimit"; r.Ticks = m.Tick; r.Checksum = m.Checksum().ToString("x16");
        for (int i = 0; i < r.Seats.Length; i++) m.Totals(i, r.Seats[i].Types);
        r.Stalls = det.StallCount; r.Jitters = det.JitterCount; r.NoRoutes = det.NoRouteCount; r.LongestStallTicks = det.LongestStall; r.Stuck = det.Events;
        int need = (int)Math.Ceiling(steps * .99), acc = 0, b = 0; for (; b < hist.Length && acc < need; b++) acc += hist[b];
        r.StepMsAvg = Math.Round(steps > 0 ? sum / steps : 0, 4); r.StepMsP99 = Math.Round(b / 100.0, 2); r.StepMsMax = Math.Round(max, 2); r.WallSec = Math.Round(wall.Elapsed.TotalSeconds, 3); return r;
    }
    static void SampleAll(IMatch m, MatchRecord r) {
        for (int i = 0; i < r.Seats.Length; i++) {
            m.Sample(i, out var s); var t = r.Seats[i]; t.Clay.Add(R(s.Clay)); t.Glaze.Add(R(s.Glaze)); t.GatheredClay.Add(R(s.GatheredClay)); t.GatheredGlaze.Add(R(s.GatheredGlaze));
            t.Workers.Add(s.Workers); t.Supply.Add(s.Supply); t.SupplyCap.Add(s.SupplyCap); t.Army.Add(R(s.ArmyValue));
        }
    }
    static float R(float v) => MathF.Round(v);
}
