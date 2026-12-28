// Pieces -> half-metre heights -> cells. Cliffs are not painted: a cell is a cliff because the ground there is too steep.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

public static class Raster {
    const float Steep = .86f;
    public static void Run(Sketch s, MapData m) {
        int W = m.W, H = m.H, fw = 2 * W + 1, fh = 2 * H + 1; m.Fine = new short[fw * fh]; m.Height = new float[W * H]; m.Terrain = new byte[W * H]; var tag = new byte[W * H];
        var pieces = new List<Piece>(); for (int op = 0; op <= (int)Op.Rock; op++) foreach (var p in s.Pieces) if ((int)p.Kind == op) pieces.Add(p);
        var f = new Field(s, pieces, W, H);
        foreach (var p in pieces) if (p.Kind == Op.Ramp && float.IsNaN(p.H2)) p.H2 = MathF.Max(.7f, f.At(p.B.X, p.B.Y, Op.Upland, out _));
        for (int y = 0; y < fh; y++) for (int x = 0; x < fw; x++) {
            float h = f.At(x * .5f - W * .5f, y * .5f - H * .5f, Op.Rock, out byte t); m.Fine[y * fw + x] = (short)MathF.Round(h * 100);
            if ((x & 1) == 1 && (y & 1) == 1) tag[(y >> 1) * W + (x >> 1)] = t;
        }
        if (!s.Asym) Symmetrise(s.Sym, m.Fine, tag, W, H);
        for (int i = 0; i < W * H; i++) m.Height[i] = m.Fine[(2 * (i / W) + 1) * fw + 2 * (i % W) + 1] * .01f;
        Classify(m, tag);
    }
    static void Symmetrise(Sym sym, short[] fine, byte[] tag, int W, int H) {
        if (sym == Sym.Turn3) return; int fw = 2 * W + 1, fh = 2 * H + 1;
        void Do<T>(T[] a, int w, int h) {
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
                int i = y * w + x, a1 = y * w + (w - 1 - x), a2 = (h - 1 - y) * w + x, a3 = (h - 1 - y) * w + (w - 1 - x);
                if (sym == Sym.MirrorX) { if (i < a1) a[a1] = a[i]; } else if (sym == Sym.Turn2) { if (i < a3) a[a3] = a[i]; } else if (i <= a1 && i <= a2) { a[a1] = a[i]; a[a2] = a[i]; a[a3] = a[i]; }
            }
        }
        Do(fine, fw, fh); Do(tag, W, H);
    }
    static void Classify(MapData m, byte[] tag) {
        int W = m.W, H = m.H, fw = 2 * W + 1, n = W * H; var T = m.Terrain; var h = m.Height;
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
            int i = y * W + x, c = (2 * y + 1) * fw + 2 * x + 1; float gx = (m.Fine[c + 1] - m.Fine[c - 1]) * .01f, gy = (m.Fine[c + fw] - m.Fine[c - fw]) * .01f, g = MathF.Sqrt(gx * gx + gy * gy), z = h[i]; byte t = tag[i];
            if (t == Terrain.Rock) T[i] = Terrain.Rock;
            else if (g > Steep) T[i] = Terrain.Cliff;
            else if (t == Terrain.Ramp || t == Terrain.Bridge || t == Terrain.KilnFloor) T[i] = t;
            else if (t == Terrain.Road && z > 4) T[i] = Terrain.Road;
            else if (z >= 3.1f) T[i] = Terrain.Upland; else if (z >= 2.15f) T[i] = Terrain.Low; else if (z >= 1.72f) T[i] = Terrain.Beach;
            else if (z < -.3f) T[i] = Terrain.Deep; else T[i] = t == Terrain.Mud ? t : Terrain.Flat;
        }
        // No step between two walkable neighbours may be higher than a soldier can take.
        var hit = new List<int>();
        for (int pass = 0; pass < 4; pass++) {
            hit.Clear();
            for (int y = 1; y < H - 1; y++) for (int x = 1; x < W - 1; x++) {
                int i = y * W + x; if (Terrain.Blocks(T[i])) continue;
                for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int j = i + dy * W + dx; if (j != i && !Terrain.Blocks(T[j]) && h[j] - h[i] > (dx != 0 && dy != 0 ? 1.25f : .92f)) { hit.Add(i); dy = 2; break; } }
            }
            foreach (int i in hit) T[i] = Terrain.Cliff; if (hit.Count == 0) break;
        }
        // Slots one cell wide only trap units: close them. Freckles of one or two blocked cells are opened again when flat.
        for (int pass = 0; pass < 6; pass++) {
            hit.Clear();
            for (int y = 2; y < H - 2; y++) for (int x = 2; x < W - 2; x++) {
                int i = y * W + x; if (Terrain.Blocks(T[i])) continue; bool e = Terrain.Blocks(T[i + 1]), w = Terrain.Blocks(T[i - 1]), no = Terrain.Blocks(T[i - W]), so = Terrain.Blocks(T[i + W]);
                bool d1 = Terrain.Blocks(T[i - W - 1]) && Terrain.Blocks(T[i + W + 1]), d2 = Terrain.Blocks(T[i - W + 1]) && Terrain.Blocks(T[i + W - 1]);
                if ((e && w) || (no && so) || ((d1 || d2) && (e || w) && (no || so))) hit.Add(i);
            }
            foreach (int i in hit) T[i] = h[i] < 3 ? Terrain.Rock : Terrain.Cliff; if (hit.Count == 0) break;
        }
        // Pockets nobody can walk to become rock.
        var lab = new int[n]; var q = new int[n]; int id = 0, best = 0, bestSize = 0; var size = new List<int> { 0 };
        for (int i = 0; i < n; i++) {
            if (lab[i] != 0 || m.Solid(i)) continue; id++; int a = 0, b = 0; q[b++] = i; lab[i] = id;
            while (a < b) { int c = q[a++], x = c % W; if (x > 0) Go(c - 1); if (x < W - 1) Go(c + 1); if (c >= W) Go(c - W); if (c < n - W) Go(c + W); void Go(int j) { if (lab[j] == 0 && !m.Solid(j)) { lab[j] = id; q[b++] = j; } } }
            size.Add(b); if (b > bestSize) { bestSize = b; best = id; }
        }
        for (int i = 0; i < n; i++) if (lab[i] != 0 && lab[i] != best && size[lab[i]] < 90) T[i] = h[i] < 3 ? Terrain.Rock : Terrain.Cliff;
    }

    sealed class Field {
        readonly Sketch s; readonly List<Piece> P; readonly float hx, hy; readonly Noise a, b, big, fine; readonly int n;
        public Field(Sketch s, List<Piece> p, int W, int H) { this.s = s; P = p; hx = W * .5f; hy = H * .5f; a = new Noise(s.Seed * 3 + 1); b = new Noise(s.Seed * 5 + 2); big = new Noise(s.Seed * 7 + 3); fine = new Noise(s.Seed * 11 + 4); n = s.Asym ? 1 : s.N; }
        /// Scalar noise that respects the map's symmetry without a visible seam: average over the orbit.
        float Sym(Noise q, float x, float y, float f, bool fbm) {
            float v = 0; var o = s.FlipY ? -s.Offset : s.Offset; var p = new Vector2(x, y) - o;
            for (int k = 0; k < n; k++) { var r = Sketch.Turn(s.Sym, k, p); v += fbm ? q.Fbm(r.X * f, r.Y * f) : q.At(r.X * f + .37f, r.Y * f - .21f); }
            return n == 1 ? v : v * (n == 2 ? .72f : n == 3 ? .6f : .52f);
        }
        Vector2 Bend(float x, float y) {
            if (s.Warp <= 0) return default; var o = s.FlipY ? -s.Offset : s.Offset; var p = new Vector2(x, y) - o; var v = Vector2.Zero;
            for (int k = 0; k < n; k++) {
                var r = Sketch.Turn(s.Sym, k, p); var w = new Vector2(a.At(r.X * .105f, r.Y * .105f) + .45f * a.At(r.X * .27f + 9, r.Y * .27f), b.At(r.X * .105f, r.Y * .105f) + .45f * b.At(r.X * .27f - 7, r.Y * .27f + 3));
                v += Sketch.Turn(s.Sym, s.Sym == MapGen.Sym.Turn3 ? (3 - k) % 3 : k, w);
            }
            return v * (n == 1 ? 1 : n == 2 ? .72f : n == 3 ? .6f : .52f) * 1.5f * s.Warp;
        }
        public float At(float x, float y, Op upTo, out byte tag) {
            tag = 255; var w = Bend(x, y); float qx = x + w.X, qy = y + w.Y; float und = Sym(big, x, y, 1f / 26, true), rip = Sym(fine, x, y, 1f / 6.5f, false);
            float h = s.Ambient + s.AmbientVar * und + .05f * rip; if (s.Ambient > 0) h = Math.Clamp(h, .32f, 1.68f);
            float e = MathF.Min(MathF.Min(x + hx, hx - x), MathF.Min(y + hy, hy - y)) + und * 2.2f; h = Geo.Lerp(-2.4f, h, Geo.Smooth(2.2f, 9.5f, e));
            for (int i = 0; i < P.Count; i++) {
                var p = P[i]; if (p.Kind > upTo) break; float d, k;
                switch (p.Kind) {
                    case Op.Deep: d = p.S.Sdf(qx, qy, 14); if (d < p.Edge) { k = 1 - Geo.Smooth(-2, p.Edge, d); float t = p.H + .3f * und; if (t < h) h = Geo.Lerp(h, t, k); } break;
                    case Op.Bar: d = p.S.Sdf(qx, qy, 14); if (d < p.Edge) { k = 1 - Geo.Smooth(-2, p.Edge, d); float t = p.H + .12f * und + .04f * rip; if (t > h) h = Geo.Lerp(h, t, k); } break;
                    case Op.Low: d = p.S.Sdf(qx, qy, 14); if (d < p.Edge) { k = 1 - Geo.Smooth(-.6f, p.Edge, d); float t = p.H + .07f * rip; if (t > h) h = Geo.Lerp(h, t, k); if (d < 0) tag = p.Tag; } break;
                    case Op.Mud: d = p.S.Sdf(qx, qy, 14); if (d < p.Edge && h > .1f && h < 1.8f) { k = 1 - Geo.Smooth(-1, p.Edge, d); h = MathF.Max(.22f, h + p.H * k); if (d < 0) tag = p.Tag; } break;
                    case Op.Basin: d = p.S.Sdf(x, y, 40); if (d < p.Edge) { k = 1 - Geo.Smooth(0, p.Edge, d + rip * .5f * Geo.Sat(d)); h = Geo.Lerp(h, p.H, k); if (d < 0) tag = p.Tag; } break;
                    case Op.Upland: d = p.Straight ? p.S.Sdf(x, y, 14) : p.S.Sdf(qx, qy, 14); if (d < .95f) { k = 1 - Geo.Smooth(-.65f, .95f, d); float t = p.H + (p.Straight ? 0 : .06f * rip); if (t > h) { h = Geo.Lerp(h, t, k); if (d < .1f && (p.Tag != Terrain.Road || tag != Terrain.Upland || h < 4.55f)) tag = p.Tag == Terrain.Road && d > -.9f ? Terrain.Upland : p.Tag; } } break;
                    case Op.Ramp: {
                        d = p.S.Sdf(x, y, 14); if (d > .95f) break; var ab = p.B - p.A; float t = Geo.Sat(((x - p.A.X) * ab.X + (y - p.A.Y) * ab.Y) / (ab.X * ab.X + ab.Y * ab.Y)); t = .55f * t + .45f * Geo.Smooth(t);
                        float r = Geo.Lerp(p.H, p.H2, t); k = 1 - Geo.Smooth(-.35f, .95f, d); h = Geo.Lerp(h, r, k); if (d < .15f && t > .03f && t < .97f) tag = p.Tag; break;
                    }
                    default: d = p.S.Sdf(p.Straight ? x + w.X * .6f : qx, p.Straight ? y + w.Y * .6f : qy, 14); if (d < .7f && tag != Terrain.Ramp) { k = 1 - Geo.Smooth(-.9f, .7f, d); float t = (p.Straight ? p.H : h + p.H) + .55f * rip + .3f * und; if (t > h) h = Geo.Lerp(h, t, k); if (d < .1f) tag = Terrain.Rock; } break;
                }
            }
            return h;
        }
    }
}
