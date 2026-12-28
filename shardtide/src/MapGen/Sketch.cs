// The vector drawing a map is made from. A layout draws ONE player's share in a centred frame; symmetry (or a fair,
// uneven copy of it) produces the rest, and the rasteriser turns pieces into heights.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public enum Sym : byte { Turn2, MirrorX, Turn3, Mirror4 }
public enum Op : byte { Deep, Bar, Low, Mud, Basin, Upland, Ramp, Rock }

public sealed class Piece { public Op Kind; public Shape S; public float H, H2 = float.NaN, Edge; public byte Tag; public Vector2 A, B; public float HW; public bool Straight; }

/// A wish for something to stand somewhere; the placer finds the nearest legal cells.
public sealed class Wish {
    public string Type, Kind; public Vector2 Pos, Dir; public int Player, W, H, Amount, Upland, FlatPits, Glaze, Size = 5; public float Z0 = -9, Z1 = 9; public bool Shared; public int Orbit;
}

public sealed class Sketch {
    public Sym Sym; public int N; public float HX = 80, HY = 64, Ambient = 1.0f, AmbientVar = .45f, Warp = 1f, Scale = 1f; public Vector2 Offset; public bool Square, Asym;
    public readonly List<Piece> Pieces = new(); public readonly List<Wish> Wishes = new(); public Vector2[] RampTop, RampBottom;
    public Rng R, Shared; public int K; public bool FlipX, FlipY; public ulong Seed; public float Jitter = 1f; Noise bendX, bendY; int orbit;
    public void Begin(int k, ulong sideSeed) { K = k; R = new Rng(sideSeed); orbit = 0; if (bendX == null) { bendX = new Noise(Seed * 31 + 5); bendY = new Noise(Seed * 57 + 9); } }

    public static Vector2 Turn(Sym s, int k, Vector2 p) => s switch {
        Sym.Turn2 => k == 0 ? p : -p,
        Sym.MirrorX => k == 0 ? p : new(-p.X, p.Y),
        Sym.Turn3 => k == 0 ? p : k == 1 ? new(-.5f * p.X - .8660254f * p.Y, .8660254f * p.X - .5f * p.Y) : new(-.5f * p.X + .8660254f * p.Y, -.8660254f * p.X - .5f * p.Y),
        _ => new((k & 1) == 0 ? p.X : -p.X, (k & 2) == 0 ? p.Y : -p.Y),
    };
    /// Canonical frame -> map frame (still centred).
    public Vector2 Out(Vector2 p) {
        p = Turn(Sym, K, p); if (FlipX) p.X = -p.X; if (FlipY) p.Y = -p.Y; p += FlipY ? -Offset : Offset;
        if (Asym) { float f = 1f / 58; p += new Vector2(bendX.At(p.X * f + 3.7f, p.Y * f), bendY.At(p.X * f, p.Y * f - 8.1f)) * 5.5f * Geo.Smooth(6, 26, Geo.Len(p)); }
        return p;
    }
    Vector2 V(float x, float y, float j = 0) { var p = new Vector2(x, y) * Scale; if (j > 0) p += new Vector2(R.Range(-j, j), R.Range(-j, j)) * Jitter; return p; }
    float Rad(float r) => r * (1 + (Scale - 1) * .6f);
    Piece Add(Piece p) { Pieces.Add(p); return p; }
    Vector2[] Pts(float[] xy, float j, bool fixEnds) { var q = new Vector2[xy.Length / 2]; for (int i = 0; i < q.Length; i++) q[i] = V(xy[2 * i], xy[2 * i + 1], fixEnds && (i == 0 || i == q.Length - 1) ? 0 : j); return q; }
    Shape Finish(Shape s) => s.Map(Out);

    public Shape Blob(float x, float y, float rx, float ry, float rough = .13f) {
        var c = V(x, y); int n = 11; var p = new Vector2[n]; float ph = R.Range(0f, 6.28f), prev = 0; rx = Rad(rx); ry = Rad(ry);
        for (int i = 0; i < n; i++) {
            var d = Geo.Dir(ph + i * 2 * Geo.Pi / n); float e = R.Range(-rough, rough) * Jitter; e = e * .65f + prev * .35f; prev = e;
            float sq = 1 / MathF.Sqrt(MathF.Sqrt(d.X * d.X * d.X * d.X + d.Y * d.Y * d.Y * d.Y));     // superellipse, order 4: roomier than an ellipse
            float k = (1 + (sq - 1) * .55f) * (1.04f + e); p[i] = c + new Vector2(d.X * rx, d.Y * ry) * k;
        }
        return Finish(Shape.Outline(Geo.RoundClosed(p, 3)));
    }
    public Shape Rect(float x0, float y0, float x1, float y1, float cut = 2.5f) {
        var p = new[] { V(x0 + cut, y0), V(x1 - cut, y0), V(x1, y0 + cut), V(x1, y1 - cut), V(x1 - cut, y1), V(x0 + cut, y1), V(x0, y1 - cut), V(x0, y0 + cut) };
        return Finish(Shape.Outline(p));
    }
    public Shape Line(float hw, float j, bool round, params float[] xy) {
        var p = Pts(xy, j, true); var w = new float[p.Length]; for (int i = 0; i < w.Length; i++) w[i] = hw * (round ? 1 + R.Range(-.12f, .16f) * Jitter : 1);
        if (round) Geo.RoundOpen(ref p, ref w, 3); return Finish(Shape.Line(p, w));
    }
    Shape Area(float x, float y, float rx, float ry, float rough = .13f) => Square ? Rect(x - rx, y - ry, x + rx, y + ry) : Blob(x, y, rx, ry, rough);
    // --- land ---
    public void Deep(float h, float hw, params float[] xy) => Add(new Piece { Kind = Op.Deep, S = Line(hw, 1.6f, !Square, xy), H = h, Edge = Square ? 1.5f : 5 });
    public void DeepArea(float h, float x, float y, float rx, float ry) => Add(new Piece { Kind = Op.Deep, S = Area(x, y, rx, ry, .2f), H = h, Edge = Square ? 1.5f : 6 });
    public void Bar(float h, float hw, params float[] xy) => Add(new Piece { Kind = Op.Bar, S = Line(hw, 1.5f, true, xy), H = h, Edge = 5 });
    public void BarArea(float h, float x, float y, float rx, float ry) => Add(new Piece { Kind = Op.Bar, S = Blob(x, y, rx, ry, .18f), H = h, Edge = 6 });
    public void Mud(float x, float y, float rx, float ry) => Add(new Piece { Kind = Op.Mud, S = Blob(x, y, rx, ry, .25f), H = -.18f, Edge = 3, Tag = Terrain.Mud });
    public void Low(float h, float x, float y, float rx, float ry, float edge = 4.5f) => Add(new Piece { Kind = Op.Low, S = Area(x, y, rx, ry), H = h, Edge = Square ? 1.2f : edge, Tag = Terrain.Low });
    public void LowLine(float h, float hw, params float[] xy) => Add(new Piece { Kind = Op.Low, S = Line(hw, 1.5f, !Square, xy), H = h, Edge = Square ? 1.2f : 4, Tag = Terrain.Low });
    public void Hill(float h, float x, float y, float rx, float ry) => Add(new Piece { Kind = Op.Upland, S = Area(x, y, rx, ry), H = h, Tag = Terrain.Upland });
    public void Ridge(float h, float hw, params float[] xy) => Add(new Piece { Kind = Op.Upland, S = Line(hw, 1.5f, !Square, xy), H = h, Tag = Terrain.Upland });
    public void Road(float hw, params float[] xy) => Add(new Piece { Kind = Op.Upland, S = Line(hw, 1.4f, !Square, xy), H = 4.4f, Tag = Terrain.Road });
    public void Bridge(float hw, params float[] xy) => Add(new Piece { Kind = Op.Upland, S = Line(hw, 0, false, xy), H = 4.4f, Tag = Terrain.Bridge, Straight = true });
    public void Rock(float hw, params float[] xy) => Add(new Piece { Kind = Op.Rock, S = Line(hw, 1f, xy.Length > 4, xy), H = 1.7f, Tag = Terrain.Rock });
    /// High wall nobody climbs: a rock spine standing over everything.
    public void Wall(float hw, params float[] xy) => Add(new Piece { Kind = Op.Rock, S = Line(hw, 1f, !Square, xy), H = 6.2f, Tag = Terrain.Rock, Straight = true });
    public void Ramp(float ax, float ay, float bx, float by, float hw, float top, float bottom = float.NaN) {
        var a = Out(V(ax, ay)); var b = Out(V(bx, by)); 
        if (float.IsNaN(bottom)) { var o = b + Geo.Unit(b - a) * 4; Add(new Piece { Kind = Op.Bar, S = Shape.Line(new[] { b, o }, new[] { hw + 1.5f, hw + 1 }), H = 1.25f, Edge = 6 }); }
        Add(new Piece { Kind = Op.Ramp, S = Shape.Line(new[] { a, b }, new[] { hw, hw + (float.IsNaN(bottom) ? 1 : .4f) }), A = a, B = b, HW = hw, H = top, H2 = bottom, Tag = Terrain.Ramp });
    }
    // --- homes ---
    public void Main(float x, float y, float rx, float ry, float res) {
        Add(new Piece { Kind = Op.Upland, S = Area(x, y, rx, ry, .11f), H = 6f, Tag = Terrain.Upland });
        Want(new Wish { Kind = "main", Upland = 6, Glaze = 1, Size = 5, Z0 = 5.5f, Z1 = 6.5f }, x, y, res);
    }
    public void Natural(float x, float y, float rx, float ry, float res) {
        Add(new Piece { Kind = Op.Upland, S = Area(x, y, rx, ry, .11f), H = 4.7f, Tag = Terrain.Upland });
        Want(new Wish { Kind = "natural", Upland = 5, Glaze = 1, Size = 5, Z0 = 4.2f, Z1 = 5.2f }, x, y, res);
    }
    public void MainRamp(float ax, float ay, float bx, float by, float hw = 3.1f) { Ramp(ax, ay, bx, by, hw, 6f, 4.7f); RampTop[K] = Out(V(ax, ay)); RampBottom[K] = Out(V(bx, by)); }
    public void Third(float x, float y, float rx, float ry, float res, float h = 2.6f, string kind = "third", int pits = 5, int glaze = 1) {
        if (h > 3) Hill(h, x, y, rx, ry); else Low(h, x, y, rx, ry);
        Want(new Wish { Kind = kind, Upland = pits, Glaze = glaze, Size = 5, Z0 = h > 3 ? 4 : 2.2f, Z1 = h > 3 ? 5.3f : 2.95f }, x, y, res);
    }
    /// A small firm mound with room for one depot, beside rich pits that only the ebb uncovers.
    public void Shore(float x, float y, float dir, int pits = 3, float h = 2.45f) {
        var d = Geo.Dir(dir * Geo.Pi / 180); Low(h, x, y, 5.6f, 5.6f, 3.5f);
        BarArea(.75f, x + d.X * 11, y + d.Y * 11, 6.5f, 6.5f); Want(new Wish { Kind = "shore", FlatPits = pits, Size = 3, Z0 = 2.2f, Z1 = 2.95f }, x, y, dir);
    }
    public void Wreck(float x, float y, float deg = 0, int amount = 240) => Want(new Wish { Type = "wreck", W = 5, H = 3, Amount = amount, Z0 = -.2f, Z1 = 1.75f }, x, y, deg);
    public void Light(float x, float y, bool own = true) { if (own) Low(2.7f, x, y, 4.6f, 4.6f, 3.2f); Want(new Wish { Type = "lighthouse", W = 2, H = 2, Z0 = 2.2f, Z1 = 5.2f }, x, y, 0); }
    public void Glaze(float x, float y) => Want(new Wish { Type = "glaze_node", W = 2, H = 2, Amount = 1800, Z0 = .2f, Z1 = 5.2f }, x, y, 0);
    void Want(Wish w, float x, float y, float deg) { w.Pos = Out(V(x, y)); w.Dir = Geo.Unit(Out(V(x, y) + Geo.Dir(deg * Geo.Pi / 180) * 6) - w.Pos); w.Player = K; w.Orbit = orbit++; Wishes.Add(w); }
    public void Kiln(float inner = 9, float outer = 16) { if (K == 0) { var c = FlipY ? -Offset : Offset; Add(new Piece { Kind = Op.Basin, S = Shape.Line(new[] { c }, new[] { inner }), H = -.58f, Edge = outer - inner, Tag = Terrain.KilnFloor }); } }
}
