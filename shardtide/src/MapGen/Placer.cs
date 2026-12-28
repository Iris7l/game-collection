// Puts bases, pits, wrecks and scenery on the finished ground. Symmetric maps place one share and copy it cell for cell.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public sealed class Placer {
    readonly Sketch s; readonly MapData m; readonly int W, H; readonly bool[] taken; readonly bool exact;
    public readonly List<string> Missing = new();
    Placer(Sketch s, MapData m) { this.s = s; this.m = m; W = m.W; H = m.H; taken = new bool[W * H]; exact = !s.Asym && s.Sym != Sym.Turn3; }
    public static List<string> Run(Sketch s, MapData m) { var p = new Placer(s, m); p.All(); return p.Missing; }

    void Take(int x, int y, int w, int h, int margin) { for (int j = y - margin; j < y + h + margin; j++) for (int i = x - margin; i < x + w + margin; i++) if (m.In(i, j)) taken[j * W + i] = true; }
    bool Legal(int x, int y, int w, int h, float z0, float z1) {
        float lo = 99, hi = -99;
        for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) {
            if (i < 3 || j < 3 || i >= W - 3 || j >= H - 3) return false; int c = j * W + i; byte t = m.Terrain[c]; if (taken[c] || Terrain.Blocks(t) || t == Terrain.Ramp || t == Terrain.Bridge || t == Terrain.KilnFloor) return false;
            float z = m.Height[c]; if (z < z0 || z > z1) return false; lo = MathF.Min(lo, z); hi = MathF.Max(hi, z);
        }
        return hi - lo < .7f;
    }
    (int, int, int, int) Copy(int k, int x, int y, int w, int h) { if (k == 0) return (x, y, w, h); bool fx = s.Sym == Sym.Turn2 || s.Sym == Sym.MirrorX || (k & 1) == 1, fy = s.Sym == Sym.Turn2 || (s.Sym == Sym.Mirror4 && (k & 2) == 2); return (fx ? W - x - w : x, fy ? H - y - h : y, w, h); }
    Vector2 CopyP(int k, Vector2 p) { var r = Copy(k, 0, 0, 0, 0); if (k == 0) return p; return new Vector2(r.Item1 == 0 ? p.X : W - p.X, r.Item2 == 0 ? p.Y : H - p.Y); }
    Vector2 Abs(Vector2 p) => p + new Vector2(W * .5f, H * .5f);

    /// Nearest legal spot; candidates in rings, ties by distance then index, so the answer never depends on scan luck.
    bool Seek(Vector2 want, int w, int h, float z0, float z1, int reach, bool ortho, out int bx, out int by) {
        int cx = (int)MathF.Floor(want.X - w * .5f + .5f), cy = (int)MathF.Floor(want.Y - h * .5f + .5f); float best = 1e9f; bx = by = 0;
        for (int y = cy - reach; y <= cy + reach; y++) for (int x = cx - reach; x <= cx + reach; x++) { float ex = x + w * .5f - want.X, ey = y + h * .5f - want.Y, d = ex * ex + ey * ey; if (d < best && Legal(x, y, w, h, z0, z1) && (!exact || Apart(x, y, w, h))) { best = d; bx = x; by = y; } }
        return best < 1e8f;
    }
    /// A copy may coincide with the original (an object on the axis) but must not half-overlap it.
    bool Apart(int x, int y, int w, int h) { for (int k = 1; k < s.N; k++) { var c = Copy(k, x, y, w, h); if (c.Item1 == x && c.Item2 == y) continue; if (c.Item1 < x + w + 1 && x < c.Item1 + w + 1 && c.Item2 < y + h + 1 && y < c.Item2 + h + 1) return false; } return true; }

    void All() {
        for (int k = 0; k < s.N; k++) m.Starts.Add(new PlayerStart { RampTop = Abs(s.RampTop[k]), RampBottom = Abs(s.RampBottom[k]) });
        var o = Abs(s.FlipY ? -s.Offset : s.Offset); var kiln = new MapObject { Type = "sunken_kiln", X = (int)MathF.Round(o.X) - 3, Y = (int)MathF.Round(o.Y) - 3, W = 6, H = 6 }; m.Objects.Add(kiln); Take(kiln.X, kiln.Y, 6, 6, 3);
        for (int i = 0; i < W * H; i++) if (m.Terrain[i] == Terrain.Ramp) Take(i % W, i / W, 1, 1, 2); else if (m.Terrain[i] == Terrain.Road || m.Terrain[i] == Terrain.Bridge) taken[i] = true;
        int orbits = 0; foreach (var w in s.Wishes) orbits = Math.Max(orbits, w.Orbit + 1);
        // bases first, then their pits, then the rest: every player's turn comes at the same moment
        var sites = new Dictionary<(int, int), (int x, int y, int idx)>();
        for (int phase = 0; phase < 3; phase++) for (int orb = 0; orb < orbits; orb++) for (int k = 0; k < (exact ? 1 : s.N); k++) {
            Wish w = null; foreach (var q in s.Wishes) if (q.Orbit == orb && q.Player == k) { w = q; break; } if (w == null) continue;
            if (w.Kind != null && phase == 0) Site(w, sites); else if (w.Kind != null && phase == 1) Pits(w, sites); else if (w.Kind == null && phase == 2) Thing(w);
        }
        Starts(); Scenery();
    }
    void Site(Wish w, Dictionary<(int, int), (int, int, int)> sites) {
        var want = Abs(w.Pos) - w.Dir * (w.Kind == "shore" ? 0 : 2.5f);
        if (!Seek(want, w.Size, w.Size, w.Z0, w.Z1, 7, false, out int x, out int y)) { Missing.Add("base " + w.Kind + " p" + w.Player); return; }
        for (int k = w.Player; k < (exact ? s.N : w.Player + 1); k++) {
            var c = Copy(exact ? k : 0, x, y, w.Size, w.Size); if (exact && k > 0 && Dup(c.Item1, c.Item2)) continue; Take(c.Item1, c.Item2, w.Size, w.Size, 1);
            m.Bases.Add(new BaseSite { Kind = w.Kind, Pos = new(c.Item1 + w.Size * .5f, c.Item2 + w.Size * .5f), Player = k, Size = w.Size, Height = m.Height[(c.Item2 + w.Size / 2) * W + c.Item1 + w.Size / 2] }); sites[(w.Orbit, k)] = (c.Item1, c.Item2, m.Bases.Count - 1);
        }
        bool Dup(int cx, int cy) { foreach (var b in m.Bases) if (MathF.Abs(b.Pos.X - cx - w.Size * .5f) < 1 && MathF.Abs(b.Pos.Y - cy - w.Size * .5f) < 1) return true; return false; }
    }
    void Pits(Wish w, Dictionary<(int, int), (int x, int y, int idx)> sites) {
        if (!sites.TryGetValue((w.Orbit, w.Player), out var st)) return; var c = m.Bases[st.idx].Pos; float baseAng = Geo.Angle(w.Dir); int total = w.Upland + w.Glaze;
        for (int i = 0; i < total; i++) {
            bool glaze = w.Glaze > 0 && (i == total - 1 || (w.Glaze > 1 && i == 0)); float a = baseAng + (i - (total - 1) * .5f) * (total > 5 ? .43f : .47f); var want = c + Geo.Dir(a) * (7.3f + ((i & 1) == 0 ? 0 : .7f));
            if (!Seek(want, 2, 2, w.Z0, w.Z1, 4, false, out int x, out int y)) { Missing.Add("pit " + w.Kind + " p" + w.Player); continue; }
            Put(glaze ? "glaze_node" : "upland_pit", x, y, 2, 2, glaze ? 1800 : 1500, w, sites, 1, 0);
        }
        for (int i = 0; i < w.FlatPits; i++) {
            var side = Geo.Perp(w.Dir); var want = c + w.Dir * (9.5f + (i == 1 && w.FlatPits > 2 ? 1.5f : 0)) + side * ((i - (w.FlatPits - 1) * .5f) * 4.2f);
            if (!Seek(want, 2, 2, .15f, 1.5f, 5, false, out int x, out int y)) { Missing.Add("flat pit p" + w.Player); continue; }
            Put("flat_pit", x, y, 2, 2, 2200, w, sites, 1, 0);
        }
    }
    void Thing(Wish w) {
        int fw = w.W, fh = w.H; if (MathF.Abs(w.Dir.Y) > MathF.Abs(w.Dir.X)) (fw, fh) = (fh, fw);
        if (!Seek(Abs(w.Pos), fw, fh, w.Z0, w.Z1, 6, false, out int x, out int y)) { Missing.Add(w.Type + " p" + w.Player); return; }
        Put(w.Type, x, y, fw, fh, w.Amount, w, null, 2, w.Type == "wreck" ? Geo.Angle(w.Dir) : 0);
    }
    void Put(string type, int x, int y, int w, int h, int amount, Wish wish, Dictionary<(int, int), (int x, int y, int idx)> sites, int margin, float rot) {
        for (int k = wish.Player; k < (exact ? s.N : wish.Player + 1); k++) {
            var c = Copy(exact ? k : 0, x, y, w, h); bool dup = false; foreach (var q in m.Objects) if (q.X < c.Item1 + w && c.Item1 < q.X + q.W && q.Y < c.Item2 + h && c.Item2 < q.Y + q.H) dup = true; if (dup) continue;
            int b = -1; if (sites != null && sites.TryGetValue((wish.Orbit, k), out var st)) { b = st.idx; if (type == "glaze_node") m.Bases[b].Glaze += amount; else m.Bases[b].Clay += amount; }
            var d = exact ? Turned(k, wish.Dir) : wish.Dir; m.Objects.Add(new MapObject { Type = type, X = c.Item1, Y = c.Item2, W = w, H = h, Amount = amount, Base = b, Rot = type == "wreck" ? Geo.Angle(d) : type.EndsWith("pit") || type == "glaze_node" ? ((c.Item1 * 7 + c.Item2 * 13) & 7) * Geo.Pi / 4 : 0 }); Take(c.Item1, c.Item2, w, h, margin);
        }
    }
    Vector2 Turned(int k, Vector2 d) { var a = CopyP(k, new Vector2(W * .5f, H * .5f) + d); return a - new Vector2(W * .5f, H * .5f); }
    void Starts() {
        foreach (var b in m.Bases) if (b.Kind == "main") {
            var st = m.Starts[b.Player]; st.Pos = b.Pos; var pit = Vector2.Zero; int np = 0; int bi = m.Bases.IndexOf(b); foreach (var o in m.Objects) if (o.Base == bi) { pit += o.Center; np++; }
            var d = np > 0 ? Geo.Unit(pit / np - b.Pos) : new Vector2(1, 0); st.Facing = Geo.Angle(-d); var side = Geo.Perp(d); st.Workers = new Vector2[10]; for (int i = 0; i < 10; i++) st.Workers[i] = b.Pos + d * (3.6f + (i / 5) * .95f) + side * ((i % 5 - 2) * 1.05f);
        }
    }

    // --- scenery: never on roads, ramps, base ground or in the middle of a lane ---
    void Scenery() {
        var r = new Rng(m.Seed * 97 + 13); var near = new List<Vector2>(); int tries = W * H / 5; var o = new Vector2(W * .5f, H * .5f); int half = exact ? 1 : 0;
        for (int t = 0; t < tries; t++) {
            float x = r.Range(3f, W - 3f), y = r.Range(3f, H - 3f); if (half == 1 && ((s.Sym != Sym.MirrorX && y > H * .5f) || (s.Sym != Sym.Turn2 && x > W * .5f))) continue;
            int cx = (int)x, cy = (int)y, i = cy * W + cx; byte te = m.Terrain[i]; float z = m.Height[i]; float roll = r.Float(), rot = r.Range(0f, 6.28f), sc = r.Range(.8f, 1.25f); if (m.OutOfPlay(cx, cy)) continue;
            int cliff = 0, low = 0; for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) if (m.In(cx + dx, cy + dy)) { int j = i + dy * W + dx; if (Terrain.Blocks(m.Terrain[j])) { cliff++; if (m.Height[j] < z - .8f) low++; } }
            string type = null; float gap = 3;
            if (te == Terrain.Rock) { type = roll < .6f ? "boulder" : "sea_stack"; gap = 2.4f; }
            else if (te == Terrain.Cliff) { if (roll < .22f) { type = z > 2.6f ? "saggar_wall" : "boulder"; gap = 3; } }
            else if (taken[i] || te == Terrain.Ramp || te == Terrain.Road || te == Terrain.Bridge) continue;
            else if (te == Terrain.Upland || te == Terrain.Low) { if (cliff > 3 && roll < .5f) { type = low > 2 ? "wind_pine" : roll < .2f ? "saggar_heap" : "pampas"; gap = low > 2 ? 6 : 3.5f; } else if (cliff == 0 && roll < .03f) { type = "grass_tuft"; gap = 4; } }
            else if (te == Terrain.KilnFloor) { if (roll < .25f) { type = "kiln_shard"; gap = 2; } }
            else if (te == Terrain.Deep) { if (roll < .06f && z < -.9f) { type = "sunken_post"; gap = 5; } }
            else if (cliff > 2 && roll < .4f) { type = roll < .2f ? "tide_boulder" : "driftwood"; gap = 4; }
            else if (z < .75f && roll < .3f) { type = roll < .15f ? "shell_bank" : "tide_pool"; gap = 6; }
            else if (z > 1.45f && roll < .3f) { type = "reed"; gap = 2.6f; }
            else if (roll < .02f) { type = roll < .008f ? "old_post" : "potsherd"; gap = 7; }
            if (type == null) continue; var p = new Vector2(x, y); bool ok = true; for (int q = near.Count - 1; q >= 0 && ok; q--) if (Geo.Dist(near[q], p) < gap) ok = false; if (!ok) continue;
            for (int k = 0; k < (exact ? s.N : 1); k++) { var c = CopyP(k, p); near.Add(c); var d = Turned(k, Geo.Dir(rot)); m.Props.Add(new Prop { Type = type, X = MathF.Round(c.X * 100) / 100, Y = MathF.Round(c.Y * 100) / 100, Rot = MathF.Round((exact && k > 0 ? Geo.Angle(d) : rot) * 100) / 100, Scale = MathF.Round(sc * 100) / 100 }); }
        }
    }
}
