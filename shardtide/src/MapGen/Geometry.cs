// Deterministic geometry helpers. Only + - * / and Sqrt are used: those are IEEE-exact on x64 and arm64, whereas
// Sin/Cos/Atan2/Pow and SIMD dot products may differ in the last bit between platforms.
using System;
using System.Collections.Generic;
using System.Numerics;
namespace Rts.MapGen;

public static class Geo {
    public const float Pi = 3.14159265f;
    public static float Sat(float t) => t < 0 ? 0 : t > 1 ? 1 : t;
    public static float Smooth(float t) { t = Sat(t); return t * t * (3 - 2 * t); }
    public static float Smooth(float a, float b, float x) => Smooth((x - a) / (b - a));
    public static float Lerp(float a, float b, float t) => a + (b - a) * t;
    public static float Len(Vector2 v) => MathF.Sqrt(v.X * v.X + v.Y * v.Y);
    public static float Dist(Vector2 a, Vector2 b) => Len(a - b);
    public static float Dot(Vector2 a, Vector2 b) => a.X * b.X + a.Y * b.Y;
    public static float Cross(Vector2 a, Vector2 b) => a.X * b.Y - a.Y * b.X;
    public static Vector2 Unit(Vector2 v) { float l = Len(v); return l < 1e-6f ? new Vector2(1, 0) : new Vector2(v.X / l, v.Y / l); }
    public static Vector2 Perp(Vector2 v) => new(-v.Y, v.X);
    /// Sine by range reduction plus a degree-9 polynomial; error below 4e-6, identical on every platform.
    public static float Sin(float x) {
        float k = MathF.Floor(x / (2 * Pi) + 0.5f); x -= k * 2 * Pi;
        if (x > Pi / 2) x = Pi - x; else if (x < -Pi / 2) x = -Pi - x;
        float s = x * x; return x * (1 + s * (-1f / 6 + s * (1f / 120 + s * (-1f / 5040 + s * (1f / 362880)))));
    }
    public static float Cos(float x) => Sin(x + Pi / 2);
    public static Vector2 Dir(float rad) => new(Cos(rad), Sin(rad));
    public static Vector2 Rot(Vector2 v, float rad) { float c = Cos(rad), s = Sin(rad); return new(v.X * c - v.Y * s, v.X * s + v.Y * c); }
    /// Angle in radians for renderers, coarse polynomial atan2 (error below 0.005 rad); never used by the simulation.
    public static float Angle(Vector2 v) {
        float ax = MathF.Abs(v.X), ay = MathF.Abs(v.Y); if (ax + ay < 1e-6f) return 0;
        float a = MathF.Min(ax, ay) / MathF.Max(ax, ay), s = a * a;
        float r = ((-0.0464964749f * s + 0.15931422f) * s - 0.327622764f) * s * a + a;
        if (ay > ax) r = Pi / 2 - r; if (v.X < 0) r = Pi - r; return v.Y < 0 ? -r : r;
    }
    /// Chaikin corner cutting: turns a handful of hand-placed points into a flowing closed outline.
    public static Vector2[] RoundClosed(Vector2[] p, int iterations) {
        for (int k = 0; k < iterations; k++) {
            var q = new Vector2[p.Length * 2];
            for (int i = 0; i < p.Length; i++) { var a = p[i]; var b = p[(i + 1) % p.Length]; q[2 * i] = a * .75f + b * .25f; q[2 * i + 1] = a * .25f + b * .75f; }
            p = q;
        }
        return p;
    }
    public static void RoundOpen(ref Vector2[] p, ref float[] w, int iterations) {
        for (int k = 0; k < iterations && p.Length > 2; k++) {
            var q = new List<Vector2> { p[0] }; var u = new List<float> { w[0] };
            for (int i = 0; i + 1 < p.Length; i++) {
                if (i > 0) { q.Add(p[i] * .75f + p[i + 1] * .25f); u.Add(w[i] * .75f + w[i + 1] * .25f); }
                if (i + 2 < p.Length) { q.Add(p[i] * .25f + p[i + 1] * .75f); u.Add(w[i] * .25f + w[i + 1] * .75f); }
            }
            q.Add(p[^1]); u.Add(w[^1]); p = q.ToArray(); w = u.ToArray();
        }
    }
}

/// Gradient noise on an integer lattice, in roughly -1..1.
public sealed class Noise {
    readonly uint seed; public Noise(ulong s) { seed = (uint)(s ^ (s >> 32)) * 2654435761u + 77u; }
    static readonly float[] GX = { 1, -1, 0, 0, .7071f, -.7071f, .7071f, -.7071f }, GY = { 0, 0, 1, -1, .7071f, .7071f, -.7071f, -.7071f };
    int H(int x, int y) { uint h = seed + (uint)x * 374761393u + (uint)y * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (int)(h & 7); }
    public float At(float x, float y) {
        float fx = MathF.Floor(x), fy = MathF.Floor(y); int ix = (int)fx, iy = (int)fy; float u = x - fx, v = y - fy;
        float su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
        int a = H(ix, iy), b = H(ix + 1, iy), c = H(ix, iy + 1), d = H(ix + 1, iy + 1);
        float na = GX[a] * u + GY[a] * v, nb = GX[b] * (u - 1) + GY[b] * v, nc = GX[c] * u + GY[c] * (v - 1), nd = GX[d] * (u - 1) + GY[d] * (v - 1);
        float t = na + (nb - na) * su, w = nc + (nd - nc) * su; return (t + (w - t) * sv) * 1.45f;
    }
    public float Fbm(float x, float y) => (At(x, y) + .5f * At(x * 2.03f + 17.3f, y * 2.03f - 9.1f) + .25f * At(x * 4.1f - 5.7f, y * 4.1f + 31.9f)) / 1.5f;
}

/// Either a closed outline or an open stroke with varying half-width. Signed distance: negative inside.
public sealed class Shape {
    public bool Stroke; public Vector2[] P; public float[] HW; float x0, y0, x1, y1;
    public static Shape Outline(Vector2[] p) { var s = new Shape { P = p }; s.Bounds(); return s; }
    public static Shape Line(Vector2[] p, float[] hw) { var s = new Shape { Stroke = true, P = p, HW = hw }; s.Bounds(); return s; }
    public Shape Map(Func<Vector2, Vector2> f) { var q = new Vector2[P.Length]; for (int i = 0; i < q.Length; i++) q[i] = f(P[i]); var s = new Shape { Stroke = Stroke, P = q, HW = HW }; s.Bounds(); return s; }
    void Bounds() {
        x0 = y0 = 1e9f; x1 = y1 = -1e9f;
        for (int i = 0; i < P.Length; i++) { float w = Stroke ? HW[i] : 0; x0 = MathF.Min(x0, P[i].X - w); y0 = MathF.Min(y0, P[i].Y - w); x1 = MathF.Max(x1, P[i].X + w); y1 = MathF.Max(y1, P[i].Y + w); }
    }
    public float Sdf(float x, float y, float cut = 32f) {
        float bx = MathF.Max(MathF.Max(x0 - x, x - x1), 0), by = MathF.Max(MathF.Max(y0 - y, y - y1), 0);
        if (bx > cut || by > cut) return MathF.Max(bx, by);
        if (Stroke) {
            float best = 1e9f;
            if (P.Length == 1) { float ex = x - P[0].X, ey = y - P[0].Y; return MathF.Sqrt(ex * ex + ey * ey) - HW[0]; }
            for (int i = 0; i + 1 < P.Length; i++) {
                float ax = P[i].X, ay = P[i].Y, dx = P[i + 1].X - ax, dy = P[i + 1].Y - ay, l = dx * dx + dy * dy;
                float t = l < 1e-9f ? 0 : Geo.Sat(((x - ax) * dx + (y - ay) * dy) / l); float ex = x - ax - dx * t, ey = y - ay - dy * t;
                float d = MathF.Sqrt(ex * ex + ey * ey) - (HW[i] + (HW[i + 1] - HW[i]) * t); if (d < best) best = d;
            }
            return best;
        } else {
            float best = 1e18f; bool inside = false;
            for (int i = 0, j = P.Length - 1; i < P.Length; j = i++) {
                float ax = P[j].X, ay = P[j].Y, bx2 = P[i].X, by2 = P[i].Y, dx = bx2 - ax, dy = by2 - ay, l = dx * dx + dy * dy;
                float t = l < 1e-9f ? 0 : Geo.Sat(((x - ax) * dx + (y - ay) * dy) / l); float ex = x - ax - dx * t, ey = y - ay - dy * t;
                float d = ex * ex + ey * ey; if (d < best) best = d;
                if ((by2 > y) != (ay > y) && x < (ax - bx2) * (y - by2) / (ay - by2) + bx2) inside = !inside;
            }
            float r = MathF.Sqrt(best); return inside ? -r : r;
        }
    }
}
