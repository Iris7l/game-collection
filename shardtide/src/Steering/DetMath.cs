// Platform-independent trig. MathF.Sin/Cos/Atan2 call the C runtime and may differ in the last bit between
// Linux, Windows and macOS; these use only + - * / and Sqrt, which IEEE 754 fixes exactly.
using System;
using System.Numerics;
using System.Runtime.CompilerServices;
namespace Rts.Steering;

public static class DetMath {
    public const float Pi = 3.14159265f, TwoPi = 6.28318531f, HalfPi = 1.57079633f, Deg = Pi / 180f;

    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static float Wrap(float a) { while (a > Pi) a -= TwoPi; while (a < -Pi) a += TwoPi; return a; }

    /// Max error about 2e-6 rad.
    public static float Atan2(float y, float x) {
        float ax = x < 0 ? -x : x, ay = y < 0 ? -y : y;
        if (ax == 0 && ay == 0) return 0;
        bool swap = ay > ax; float z = swap ? ax / ay : ay / ax;
        // reduce to |t| <= tan(pi/8)
        float off = 0; if (z > .41421356f) { z = (z - 1f) / (z + 1f); off = .78539816f; }
        float s = z * z;
        float r = off + z * (1f + s * (-.333333333f + s * (.2f + s * (-.142857143f + s * (.111111111f - s * .0777f)))));
        if (swap) r = HalfPi - r;
        if (x < 0) r = Pi - r;
        return y < 0 ? -r : r;
    }

    public static void SinCos(float a, out float sin, out float cos) {
        a = Wrap(a); float sgn = 1f;
        if (a > HalfPi) { a = Pi - a; sgn = -1f; } else if (a < -HalfPi) { a = -Pi - a; sgn = -1f; }
        float s = a * a;
        sin = a * (1f + s * (-.166666667f + s * (.00833333333f + s * (-.000198412698f + s * (2.75573192e-6f - s * 2.5052108e-8f)))));
        cos = sgn * (1f + s * (-.5f + s * (.0416666667f + s * (-.00138888889f + s * (2.48015873e-5f + s * (-2.75573192e-7f + s * 2.0876757e-9f))))));
    }

    public static Vector2 Dir(float a) { SinCos(a, out float s, out float c); return new Vector2(c, s); }
    public static float Angle(Vector2 v) => Atan2(v.Y, v.X);
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Dot(Vector2 a, Vector2 b) => a.X * b.X + a.Y * b.Y;
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Cross(Vector2 a, Vector2 b) => a.X * b.Y - a.Y * b.X;
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Len(Vector2 a) => MathF.Sqrt(a.X * a.X + a.Y * a.Y);
    public static Vector2 Norm(Vector2 a) { float l = Len(a); return l > 1e-6f ? new Vector2(a.X / l, a.Y / l) : Vector2.Zero; }
}
