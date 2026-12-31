// 平台无关的数学。MathF.Sin/Cos/Atan2 走各平台自己的 C 库，末位可能不同；这里只用加减乘除与开方，
// 它们由 IEEE 754 规定了唯一结果。.NET 的即时编译器不会擅自把 a*b+c 合成 FMA，因此写法即结果。
using System;
using System.Numerics;
using System.Runtime.CompilerServices;
using Rts.Core;
namespace Rts.Sim;

public static class Det {
    public const float Pi = 3.14159265f, TwoPi = 6.28318531f, HalfPi = 1.57079633f, Deg = Pi / 180f;
    public static float Wrap(float a) { while (a > Pi) a -= TwoPi; while (a < -Pi) a += TwoPi; return a; }
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Dot(Vector2 a, Vector2 b) => a.X * b.X + a.Y * b.Y;
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Cross(Vector2 a, Vector2 b) => a.X * b.Y - a.Y * b.X;
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Len(Vector2 a) => MathF.Sqrt(a.X * a.X + a.Y * a.Y);
    [MethodImpl(MethodImplOptions.AggressiveInlining)] public static float Dist(Vector2 a, Vector2 b) { float x = a.X - b.X, y = a.Y - b.Y; return MathF.Sqrt(x * x + y * y); }
    public static Vector2 Norm(Vector2 a) { float l = Len(a); return l > 1e-6f ? new Vector2(a.X / l, a.Y / l) : Vector2.Zero; }
    /// 误差约 2e-6 弧度。
    public static float Atan2(float y, float x) {
        float ax = x < 0 ? -x : x, ay = y < 0 ? -y : y; if (ax == 0 && ay == 0) return 0;
        bool swap = ay > ax; float z = swap ? ax / ay : ay / ax, off = 0;
        if (z > .41421356f) { z = (z - 1f) / (z + 1f); off = .78539816f; }
        float s = z * z, r = off + z * (1f + s * (-.333333333f + s * (.2f + s * (-.142857143f + s * (.111111111f - s * .0777f)))));
        if (swap) r = HalfPi - r; if (x < 0) r = Pi - r; return y < 0 ? -r : r;
    }
    public static float Angle(Vector2 v) => Atan2(v.Y, v.X);
    public static Vector2 Dir(float a) {
        a = Wrap(a); float g = 1f; if (a > HalfPi) { a = Pi - a; g = -1f; } else if (a < -HalfPi) { a = -Pi - a; g = -1f; }
        float s = a * a;
        float sin = a * (1f + s * (-.166666667f + s * (.00833333333f + s * (-.000198412698f + s * (2.75573192e-6f - s * 2.5052108e-8f)))));
        float cos = g * (1f + s * (-.5f + s * (.0416666667f + s * (-.00138888889f + s * (2.48015873e-5f + s * (-2.75573192e-7f + s * 2.0876757e-9f))))));
        return new Vector2(cos, sin);
    }
    /// 秒换成步，四舍五入到最近的 50 毫秒。
    public static int Ticks(float seconds) => (int)MathF.Floor(seconds * SimConst.TicksPerSecond + .5f);
    public static float Smooth(float x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    /// 点到轴对齐矩形的距离，在矩形内为 0。
    public static float RectDist(Vector2 p, float x, float y, float w, float h) {
        float dx = MathF.Max(0, MathF.Max(x - p.X, p.X - (x + w))), dy = MathF.Max(0, MathF.Max(y - p.Y, p.Y - (y + h)));
        return MathF.Sqrt(dx * dx + dy * dy);
    }
}
