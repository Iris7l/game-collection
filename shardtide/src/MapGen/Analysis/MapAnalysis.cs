// What a map means: districts, chokes, expansions, routes and tide windows. Built once at load, then only read.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public sealed class Region { public int Id, Size, Clearance; public Vector2 Centre; public float Height; public List<int> Chokes = new(); public int Base = -1; public bool Drowns; }
public sealed class Choke { public int Id, A, B; public Vector2 Pos, Dir; public float Width, Height; }        // Dir = across the passage; Height = highest ground in the gap
public sealed class RegionLayer { public float Level; public short[] RegionOf; public List<Region> Regions = new(); public List<Choke> Chokes = new(); }
public sealed class Route {
    public int From, To; public float Level, Seconds, Width, MinHeight, UphillShare; public Vector2[] Way; public bool LowOnly, Permanent;
    /// Light infantry can use the route while the water stands at or below this.
    public float ClosesAbove => MinHeight + .5f;
}
/// Flats that pay only between tides. Seconds are light infantry from each player's main ramp at first low tide.
public sealed class Shoal { public int Base = -1, Object = -1; public Vector2 Pos; public float Ground, Value, Escape; public float[] Seconds; public float[] Score; }
public sealed class Landing { public int Player; public Vector2 Pos; public float Seconds; }                    // shore where amphibians climb out near a base, at first high tide
public sealed class SiteInfo { public int Base; public float[] Seconds; public float Contest; public int Order; public float FloodedAt; }

public sealed class MapAnalysis {
    /// Snapshots that matter: kiln bared, first low, first high, late high, the ceiling.
    public static readonly float[] Levels = { -.6f, 0f, 2f, 3f, 4f }; public static readonly MoveClass[] Classes = { MoveClass.Light, MoveClass.Heavy, MoveClass.Amphibious };
    public MapData Map; public RegionLayer Low, High; public List<Route> Routes = new(); public List<Shoal> Shoals = new(); public List<Landing> Landings = new(); public List<SiteInfo>[] Expand;
    float[] travel; int[][] refuge; int nb, np;                      // travel[player, base, level, class]
    /// Seconds from a player's main ramp to a base site; +Infinity when cut off.
    public float Travel(int player, int site, int level, MoveClass c) => travel[((player * nb + site) * Levels.Length + level) * 3 + (c == MoveClass.Heavy ? 1 : c == MoveClass.Amphibious ? 2 : 0)];
    /// Seconds a light unit needs from this cell to ground that stays dry at Levels[level] (2, 3 or 4). 0 = already safe.
    public float EscapeSeconds(int cell, int level) { int d = refuge[level - 2][cell]; return d >= Walk.Far ? float.PositiveInfinity : d / (100f * Walk.LightSpeed); }
    public int RegionAt(Vector2 p, bool high = false) { var l = high ? High : Low; int x = Math.Clamp((int)p.X, 0, Map.W - 1), y = Math.Clamp((int)p.Y, 0, Map.H - 1); return l.RegionOf[y * Map.W + x]; }
    /// Latest moment to leave a shoal and still walk off dry-shod, counted from game start.
    public static float LeaveBy(Shoal s, TideClock tide, float now, float margin = 4) => tide.NextAbove(s.Ground, now) - s.Escape - margin;

    public static MapAnalysis Build(MapData m) {
        var a = new MapAnalysis { Map = m, nb = m.Bases.Count, np = m.Players }; var w = new Walk(m); int n = m.W * m.H; var d = new int[n]; var from = new int[n];
        a.travel = new float[a.np * a.nb * Levels.Length * 3];
        for (int l = 0; l < Levels.Length; l++) for (int c = 0; c < 3; c++) {
            w.Prepare(Classes[c], Levels[l]); float inv = 1 / (100f * Walk.Speed(Classes[c]));
            for (int p = 0; p < a.np; p++) { int s = w.Near(m.Starts[p].RampBottom); w.Run(s < 0 ? default : new[] { s }, d); for (int b = 0; b < a.nb; b++) { int t = w.Near(m.Bases[b].Pos, 4); a.travel[((p * a.nb + b) * Levels.Length + l) * 3 + c] = t < 0 || d[t] >= Walk.Far ? float.PositiveInfinity : d[t] * inv; } }
        }
        a.Low = Districts(m, w, 0f); a.High = Districts(m, w, 2f); for (int l = 0; l < 2; l++) { var L = l == 0 ? a.Low : a.High; for (int b = 0; b < a.nb; b++) { int r = L.RegionOf[(int)m.Bases[b].Pos.Y * m.W + (int)m.Bases[b].Pos.X]; if (r >= 0 && (L.Regions[r].Base < 0 || m.Bases[b].Kind == "main")) L.Regions[r].Base = b; } }
        // expansions, in the order a sensible player would take them
        a.Expand = new List<SiteInfo>[a.np];
        for (int p = 0; p < a.np; p++) {
            a.Expand[p] = new List<SiteInfo>();
            for (int b = 0; b < a.nb; b++) {
                if (m.Bases[b].Kind == "main") continue; float own = a.Travel(p, b, 1, MoveClass.Light), foe = float.PositiveInfinity; for (int q = 0; q < a.np; q++) if (q != p) foe = MathF.Min(foe, a.Travel(q, b, 1, MoveClass.Light));
                if (float.IsInfinity(own)) { own = a.Travel(p, b, 1, MoveClass.Amphibious) + 30; }
                var si = new SiteInfo { Base = b, Seconds = new[] { own, foe }, Contest = Geo.Sat(own / (own + MathF.Min(foe, 999))), FloodedAt = m.Bases[b].Height }; a.Expand[p].Add(si);
            }
            float Key(SiteInfo s) => s.Seconds[0] - .45f * MathF.Min(s.Seconds[1], 90) + (m.Bases[s.Base].Kind == "shore" ? 6 : 0);
            a.Expand[p].Sort((x, y) => { int c = Key(x).CompareTo(Key(y)); return c != 0 ? c : x.Base - y.Base; }); for (int i = 0; i < a.Expand[p].Count; i++) a.Expand[p][i].Order = i;
        }
        for (int p = 0; p < a.np; p++) for (int q = 0; q < a.np; q++) if (p != q) FindRoutes(m, w, p, q, a.Routes);
        // where to run when the water comes
        a.refuge = new int[3][]; var src = new List<int>(); w.Prepare(MoveClass.Light, 0);
        for (int k = 0; k < 3; k++) { src.Clear(); for (int i = 0; i < n; i++) if (w.Open(i) && m.Height[i] > Levels[k + 2] + .05f) src.Add(i); a.refuge[k] = new int[n]; w.Run(src.ToArray(), a.refuge[k]); }
        // shoals
        var fields = new int[a.np][]; for (int p = 0; p < a.np; p++) { fields[p] = new int[n]; int s = w.Near(m.Starts[p].RampBottom); w.Run(s < 0 ? default : new[] { s }, fields[p]); }
        void Shoal(int b, int o, Vector2 pos, float value) {
            var s = new Shoal { Base = b, Object = o, Pos = pos, Value = value, Seconds = new float[a.np], Score = new float[a.np] }; int c = w.Near(pos, 5); if (c < 0) return; s.Ground = m.Height[c]; s.Escape = a.EscapeSeconds(c, 2); float best = 1e9f, second = 1e9f; int bp = -1;
            for (int p = 0; p < a.np; p++) { s.Seconds[p] = fields[p][c] >= Walk.Far ? float.PositiveInfinity : fields[p][c] / (100f * Walk.LightSpeed); if (s.Seconds[p] < best) { second = best; best = s.Seconds[p]; bp = p; } else second = MathF.Min(second, s.Seconds[p]); }
            for (int p = 0; p < a.np; p++) { float foe = p == bp ? second : best; float own = s.Seconds[p]; if (float.IsInfinity(own)) continue; float stay = MathF.Max(0, 90 - own - s.Escape) / 90; s.Score[p] = value * stay * Geo.Sat(1.35f - own / (own + foe + .01f)); }
            a.Shoals.Add(s);
        }
        for (int b = 0; b < a.nb; b++) { int cnt = 0; var pos = Vector2.Zero; float amt = 0; foreach (var o in m.Objects) if (o.Base == b && o.Type == "flat_pit") { pos += o.Center; cnt++; amt += o.Amount; } if (cnt > 0) Shoal(b, -1, pos / cnt, amt / 1000 * 1.8f); }
        for (int i = 0; i < m.Objects.Count; i++) if (m.Objects[i].Type == "wreck") Shoal(-1, i, m.Objects[i].Center, m.Objects[i].Amount / 50f); else if (m.Objects[i].Type == "sunken_kiln") Shoal(-1, i, m.Objects[i].Center + new Vector2(5, 0), 12);
        // landings
        w.Prepare(MoveClass.Amphibious, 2f);
        for (int p = 0; p < a.np; p++) for (int b = 0; b < a.nb; b++) if (m.Bases[b].Player == p && (m.Bases[b].Kind == "main" || m.Bases[b].Kind == "natural" || m.Bases[b].Kind == "third")) {
            int s = w.Near(m.Bases[b].Pos, 4); w.Run(new[] { s }, d); int found = 0; float last = -1; var got = new List<Vector2>();
            for (int round = 0; round < 2; round++) { int bc = -1, bd = Walk.Far; for (int i = 0; i < n; i++) if (d[i] < bd && m.Height[i] < 2f && m.Height[i] > .8f) { var c = new Vector2(i % m.W + .5f, i / m.W + .5f); bool ok = true; foreach (var g in got) if (Geo.Dist(g, c) < 14) ok = false; foreach (var L in a.Landings) if (L.Player == p && Geo.Dist(L.Pos, c) < 10) ok = false; if (ok) { bd = d[i]; bc = i; } }
                if (bc >= 0) { var c = new Vector2(bc % m.W + .5f, bc / m.W + .5f); got.Add(c); found++; last = bd / (100f * Walk.AmphSpeed); a.Landings.Add(new Landing { Player = p, Pos = c, Seconds = last }); } }
        }
        return a;
    }

    /// Watershed on clearance (the BWEM idea): flood from the widest places down; where two basins meet is a choke.
    static RegionLayer Districts(MapData m, Walk w, float level) {
        int W = m.W, H = m.H, n = W * H; w.Prepare(MoveClass.Light, level); var alt = new int[n]; w.Clearance(alt); var order = new List<long>(n); for (int i = 0; i < n; i++) if (alt[i] > 0) order.Add(((long)(1000000 - alt[i]) << 24) | (uint)i); order.Sort();
        var lab = new int[n]; Array.Fill(lab, -1); var parent = new List<int>(); var size = new List<int>(); var peak = new List<int>(); var front = new List<(int a, int b, int c)>(); int Root(int r) { while (parent[r] != r) { parent[r] = parent[parent[r]]; r = parent[r]; } return r; }
        foreach (long key in order) {
            int i = (int)(key & 0xFFFFFF), x = i % W, y = i / W, a = -1, b = -1;
            for (int k = 0; k < 4; k++) { int nx = x + (k == 0 ? 1 : k == 1 ? -1 : 0), ny = y + (k == 2 ? 1 : k == 3 ? -1 : 0); if (!m.In(nx, ny)) continue; int l = lab[ny * W + nx]; if (l < 0) continue; l = Root(l); if (l == a || l == b) continue; if (a < 0 || size[l] > size[a]) { b = a; a = l; } else if (b < 0 || size[l] > size[b]) b = l; }
            if (a < 0) { lab[i] = parent.Count; parent.Add(lab[i]); size.Add(1); peak.Add(alt[i]); continue; }
            if (b >= 0) { if (size[b] < 90 || peak[b] < 320 || alt[i] * 100 > Math.Min(peak[a], peak[b]) * 74) { parent[b] = a; size[a] += size[b]; peak[a] = Math.Max(peak[a], peak[b]); } else front.Add((a, b, i)); }
            lab[i] = a; size[a]++;
        }
        var L = new RegionLayer { Level = level, RegionOf = new short[n] }; var map = new int[parent.Count]; Array.Fill(map, -1);
        for (int i = 0; i < n; i++) { if (lab[i] < 0) { L.RegionOf[i] = -1; continue; } int r = Root(lab[i]); if (map[r] < 0) { map[r] = L.Regions.Count; L.Regions.Add(new Region { Id = map[r], Clearance = peak[r] }); } int id = map[r]; L.RegionOf[i] = (short)id; var R = L.Regions[id]; R.Size++; R.Centre += new Vector2(i % W + .5f, i / W + .5f); R.Height += m.Height[i]; }
        foreach (var R in L.Regions) { R.Centre /= R.Size; R.Height /= R.Size; R.Drowns = R.Height < 2f; }
        // cluster frontier cells into chokes: widest cell of each contiguous group
        var used = new bool[front.Count];
        for (int i = 0; i < front.Count; i++) {
            if (used[i]) continue; int A = map[Root(front[i].a)], B = map[Root(front[i].b)]; used[i] = true; if (A == B) continue; var c = new Vector2(front[i].c % W + .5f, front[i].c / W + .5f); float hi = m.Height[front[i].c]; var far = c; float fd = 0;
            for (int j = i + 1; j < front.Count; j++) { if (used[j]) continue; int A2 = map[Root(front[j].a)], B2 = map[Root(front[j].b)]; if (!((A2 == A && B2 == B) || (A2 == B && B2 == A))) continue; var e = new Vector2(front[j].c % W + .5f, front[j].c / W + .5f); float dd = Geo.Dist(e, c); if (dd > alt[front[i].c] / 100f + 5) continue; used[j] = true; hi = MathF.Max(hi, m.Height[front[j].c]); if (dd > fd) { fd = dd; far = e; } }
            var ch = new Choke { Id = L.Chokes.Count, A = A, B = B, Pos = c, Width = alt[front[i].c] / 50f - 1, Height = hi, Dir = fd > 0 ? Geo.Unit(far - c) : new Vector2(0, 1) }; L.Chokes.Add(ch); L.Regions[A].Chokes.Add(ch.Id); L.Regions[B].Chokes.Add(ch.Id);
        }
        return L;
    }

    /// Distinct ways from ramp to ramp: take the shortest, make its middle expensive, ask again.
    public static void FindRoutes(MapData m, Walk w, int p, int q, List<Route> into) {
        int n = m.W * m.H, first = into.Count; var d = new int[n]; var from = new int[n]; var pen = new int[n]; var clear = new int[n]; float shortest = 0;
        for (int pass = 0; pass < 2; pass++) {                      // low tide first, then what the ceiling leaves open
            float level = pass == 0 ? 0f : 4f; w.Prepare(MoveClass.Light, level); w.Clearance(clear); int s = w.Near(m.Starts[p].RampBottom), t = w.Near(m.Starts[q].RampBottom); if (s < 0 || t < 0) continue; Array.Clear(pen);
            for (int go = 0; go < 9; go++) {
                w.Run(new[] { s }, d, from, pen); if (d[t] >= Walk.Far) break; var path = new List<int>(); for (int c = t; c >= 0; c = from[c]) path.Add(c); path.Reverse();
                float len = 0, minH = 99, wid = 99; int up = 0; for (int i = 1; i < path.Count; i++) { int a = path[i - 1], b = path[i]; float ex = a % m.W - b % m.W, ey = a / m.W - b / m.W; len += MathF.Sqrt(ex * ex + ey * ey) * (w.Mult(b, MoveClass.Light, level) * .01f); minH = MathF.Min(minH, m.Height[b]); if (m.Height[b] > m.Height[a] + .1f) up++; }
                int i0 = path.Count / 5, i1 = path.Count - i0; for (int i = i0; i < i1; i++) wid = MathF.Min(wid, clear[path[i]] / 50f - 1); float sec = len / Walk.LightSpeed; if (pass == 0 && go == 0) shortest = sec;
                bool distinct = true;
                for (int k = first; k < into.Count && distinct; k++) { int same = 0, tot = 0; for (int i = i0; i < i1; i++) { tot++; var c = m_c(path[i]); foreach (var e in into[k].Way) if (Geo.Dist(e, c) < 8) { same++; break; } } if (same * 100 > tot * 50) distinct = false; }
                if (distinct && sec < shortest * 2.3f && wid >= 3) {
                    var way = new List<Vector2>(); for (int i = 0; i < path.Count; i += 2) way.Add(m_c(path[i])); way.Add(m_c(path[^1]));
                    into.Add(new Route { From = p, To = q, Level = level, Seconds = sec, Width = wid, MinHeight = minH, UphillShare = up / (float)path.Count, Way = way.ToArray(), LowOnly = minH + .5f < 2f, Permanent = minH > 4f });
                }
                int e0 = path.Count / 6; for (int i = e0; i < path.Count - e0; i++) { int cx = path[i] % m.W, cy = path[i] / m.W; for (int y = Math.Max(0, cy - 7); y <= Math.Min(m.H - 1, cy + 7); y++) for (int x = Math.Max(0, cx - 7); x <= Math.Min(m.W - 1, cx + 7); x++) { int j = y * m.W + x; int v = go > 0 && !distinct ? Math.Min(200, pen[j] + 40) : 160; if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 50 && pen[j] < v) pen[j] = v; } }
            }
        }
        Vector2 m_c(int i) => new(i % m.W + .5f, i / m.W + .5f);
    }
}
