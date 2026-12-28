// Draw, measure, correct, draw again. A map leaves here only with its report card.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public sealed class MapSpec { public Template Template; public int Players = 2; public ulong Seed = 1; public bool Uneven; public string Name; public string Text; public float Scale = 0; public Action<Sketch> Tweak; public Action<Sketch> Global; public int Attempts = 14; }

public sealed class MapReport {
    public float RampLow = 0, RampLowMax = 0, RampHigh = 0, RampLate = 0, Unfair, MainArea, Unreachable, KilnSeconds, Scale; public string UnfairWhat = ""; public int Routes, LowOnly, Permanent, Bases, Attempts, MaxRouteAlways; public bool AlwaysLinked; public List<string> Faults = new();
    public bool Ok => Faults.Count == 0;
    public override string ToString() => $"ramp {RampLow:F1}-{RampLowMax:F1}s high {RampHigh:F1}s late {RampLate:F1}s routes {Routes} (low-only {LowOnly}, permanent {Permanent}) unfair {Unfair * 100:F1}% [{UnfairWhat}] main {MainArea:F0} bases {Bases} kiln {KilnSeconds:F1}s scale {Scale:F2} tries {Attempts}" + (Ok ? " OK" : " FAULT: " + string.Join("; ", Faults));
}

public static class MapMaker {
    public const float RampMin = 33, RampMax = 38;
    public static MapData Make(MapSpec q, out MapReport report) {
        MapData best = null; report = null; float bestScore = 1e9f, scale = q.Scale > 0 ? q.Scale : 1; ulong sub = q.Seed; int tuned = 0;
        for (int go = 1; go <= q.Attempts; go++) {
            var m = Draw(q, sub, scale); var r = Check(m, q.Uneven); r.Scale = scale; r.Attempts = go;
            foreach (var x in missing) r.Faults.Add(x);
            float target = Math.Clamp(r.RampLow, 34f, 37f), score = r.Faults.Count * 100 + r.Unfair * 100 + MathF.Abs(r.RampLow - 35.5f); if (score < bestScore) { bestScore = score; best = m; report = r; }
            if (r.Ok) break;
            if (tuned < 3 && r.RampLow > 0 && (r.RampLow < RampMin || r.RampLowMax > RampMax)) { float ns = Fit(q, scale * MathF.Pow(35.5f / ((r.RampLow + r.RampLowMax) * .5f), 1.05f)); if (MathF.Abs(ns - scale) > .004f) { scale = ns; tuned++; continue; } }
            sub = q.Seed + (ulong)go * 1000003UL; tuned = 0;
        }
        report.Attempts = Math.Max(report.Attempts, 1); return best;
    }
    [ThreadStatic] static List<string> missing;
    static float Fit(MapSpec q, float s) { var t = new Sketch { N = q.Players }; Layouts.Setup(t, q.Template); return Math.Clamp(s, .84f, MathF.Min(176 / (2 * t.HX), 144 / (2 * t.HY)) + .03f); }

    public static MapData Draw(MapSpec q, ulong sub, float scale) {
        var s = new Sketch { N = q.Players, Seed = sub, Asym = q.Uneven, Scale = scale, RampTop = new Vector2[q.Players], RampBottom = new Vector2[q.Players] }; Layouts.Setup(s, q.Template);
        var g = new Rng(sub * 0x9E3779B97F4A7C15UL + 12345); for (int i = 0; i < 6; i++) g.Next(); s.FlipX = (g.Next() >> 20 & 1) == 1; s.FlipY = (g.Next() >> 20 & 1) == 1; q.Global?.Invoke(s);
        ulong side = g.Next();
        for (int k = 0; k < s.N; k++) { s.Begin(k, s.Asym ? side + (ulong)k * 7919 + 1 : side); for (int i = 0; i < 4; i++) s.R.Next(); Layouts.Draw(s, q.Template); q.Tweak?.Invoke(s); }
        int Size(float h, int lo, int hi) => Math.Clamp((int)MathF.Round(h * 2 * scale / 4) * 4, lo, hi);
        var m = new MapData { Template = q.Template, Seed = sub, Players = q.Players, Asymmetric = q.Uneven, W = Size(s.HX, 144, 176), H = Size(s.HY, 112, 144), Name = q.Name ?? $"{q.Template}-{q.Players}p-{q.Seed}", Title = q.Name ?? Layouts.Names[(int)q.Template], Text = q.Text ?? Layouts.Texts[(int)q.Template] };
        Raster.Run(s, m); missing = Placer.Run(s, m); return m;
    }

    public static MapReport Check(MapData m, bool uneven) {
        var r = new MapReport { Bases = m.Bases.Count }; int P = m.Players, n = m.W * m.H; var w = new Walk(m); var d = new int[n]; float inv = 1 / (100f * Walk.LightSpeed);
        int mains = 0; foreach (var b in m.Bases) if (b.Kind == "main") mains++; if (mains != P) { r.Faults.Add("mains"); return r; }
        // links at every water level
        r.AlwaysLinked = true; float[] lv = { -1.2f, -.4f, 0, 1, 2, 2.5f, 3, 3.5f, 4 };
        foreach (var c in new[] { MoveClass.Light, MoveClass.Heavy }) foreach (float l in lv) {
            w.Prepare(c, l); int s = w.Near(m.Starts[0].Pos); w.Run(new[] { s }, d);
            foreach (var b in m.Bases) if (b.Kind == "main" || b.Kind == "natural") { int t = w.Near(b.Pos, 4); if (t < 0 || d[t] >= Walk.Far) { r.AlwaysLinked = false; string f = $"cut off at {l} m ({c})"; if (!r.Faults.Contains(f)) r.Faults.Add(f); } }
            if (c == MoveClass.Light && l == 0) { int open = 0, lost = 0; for (int i = 0; i < n; i++) if (w.Open(i)) { open++; if (d[i] >= Walk.Far) lost++; } r.Unreachable = lost / (float)open; if (r.Unreachable > .012f) r.Faults.Add($"unreachable {r.Unreachable * 100:F1}%");
                foreach (var o in m.Objects) { bool ok = false; for (int y = o.Y - 1; y <= o.Y + o.H && !ok; y++) for (int x = o.X - 1; x <= o.X + o.W; x++) if (m.In(x, y) && d[y * m.W + x] < Walk.Far) { ok = true; break; } if (!ok && o.Type != "sunken_kiln") r.Faults.Add("no access " + o.Type); } }
        }
        // ramp to nearest rival ramp, plus the numbers fairness is judged by
        var names = new[] { "area", "natural", "third", "rival", "kiln", "wreck", "shore", "lighthouse", "clay", "glaze", "rival-high" }; var v = new float[P, names.Length]; var near = new int[P];
        for (int pass = 0; pass < 4; pass++) {
            w.Prepare(MoveClass.Light, pass == 0 ? 0 : pass == 1 ? -.6f : pass == 2 ? 2f : 4f);
            for (int p = 0; p < P; p++) {
                int s = w.Near(m.Starts[p].RampBottom); w.Run(new[] { s }, d); float best = 1e9f; for (int q = 0; q < P; q++) if (q != p) { float t = d[w.Near(m.Starts[q].RampBottom)] * inv; if (t < best) { best = t; near[p] = pass == 0 ? q : near[p]; } }
                if (pass == 0) {
                    v[p, 3] = best; r.RampLow = p == 0 ? best : MathF.Min(r.RampLow, best); r.RampLowMax = MathF.Max(r.RampLowMax, best); v[p, 1] = v[p, 2] = v[p, 5] = v[p, 6] = v[p, 7] = 999;
                    foreach (var b in m.Bases) { int c = w.Near(b.Pos, 4); if (c < 0) continue; float t = d[c] * inv; if (b.Player == p && b.Kind == "natural") v[p, 1] = MathF.Min(v[p, 1], t); if (b.Player == p && b.Kind == "third") v[p, 2] = MathF.Min(v[p, 2], t); if (b.Player == p) { v[p, 8] += b.Clay; v[p, 9] += b.Glaze; } }
                    foreach (var o in m.Objects) { int c = w.Near(o.Center, 5); if (c < 0) continue; float t = d[c] * inv; int k = o.Type == "wreck" ? 5 : o.Type == "flat_pit" ? 6 : o.Type == "lighthouse" ? 7 : -1; if (k > 0) v[p, k] = MathF.Min(v[p, k], t); }
                } else if (pass == 1) { int c = w.Near(m.Kiln.Center + new Vector2(0, 5), 5); v[p, 4] = c < 0 ? 999 : d[c] * inv; } else if (pass == 2) { v[p, 10] = best; r.RampHigh = MathF.Max(r.RampHigh, best); } else r.RampLate = MathF.Max(r.RampLate, best);
            }
        }
        r.KilnSeconds = v[0, 4];
        var seen = new bool[n]; var st = new Stack<int>();
        for (int p = 0; p < P; p++) { int c0 = (int)m.Starts[p].Pos.Y * m.W + (int)m.Starts[p].Pos.X, cnt = 0; st.Push(c0); seen[c0] = true; while (st.Count > 0) { int c = st.Pop(); cnt++; foreach (int j in new[] { c - 1, c + 1, c - m.W, c + m.W }) if (j >= 0 && j < n && !seen[j] && !m.Solid(j) && m.Terrain[j] != Terrain.Ramp && m.Height[j] > 5.4f) { seen[j] = true; st.Push(j); } } v[p, 0] = cnt; }
        r.MainArea = v[0, 0];
        for (int k = 0; k < names.Length; k++) { float lo = 1e9f, hi = 0, sum = 0; for (int p = 0; p < P; p++) { lo = MathF.Min(lo, v[p, k]); hi = MathF.Max(hi, v[p, k]); sum += v[p, k]; } float mean = sum / P; if (k > 0 && k < 8) mean = MathF.Max(mean, 12); float u = mean > 0 ? (hi - lo) / mean : 0; if (k == 0) u *= .5f; if (u > r.Unfair) { r.Unfair = u; r.UnfairWhat = names[k]; } if (hi >= 900 && k != 4) r.Faults.Add("no " + names[k]); }
        if (r.Unfair > (uneven ? .06f : .05f)) r.Faults.Add($"unfair {r.Unfair * 100:F1}% {r.UnfairWhat}");
        if (r.RampLow < RampMin || r.RampLowMax > RampMax) r.Faults.Add($"ramp {r.RampLow:F1}-{r.RampLowMax:F1}s");
        if (r.MainArea < 620) r.Faults.Add($"main too small {r.MainArea:F0}");
        var routes = new List<Route>(); MapAnalysis.FindRoutes(m, w, 0, near[0], routes); foreach (var t in routes) { if (t.Level == 0) r.Routes++; if (t.LowOnly) r.LowOnly++; if (t.Permanent) r.Permanent++; }
        if (r.Routes < 3) r.Faults.Add($"only {r.Routes} routes"); if (r.LowOnly < 1) r.Faults.Add("no low-tide route"); if (r.Permanent < 1) r.Faults.Add("no permanent route");
        return r;
    }
}
