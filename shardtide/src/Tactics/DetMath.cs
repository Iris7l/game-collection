// 确定性数学。MathF.Sin/Cos/Atan2/Exp 会调用各平台自己的 C 运行库，末位可能不同，所以这里只用加减乘除与开方。
using System;
using System.Numerics;
using System.Runtime.CompilerServices;
namespace Rts.Tactics;

public static class DetMath {
    public const float Pi = 3.14159265f, TwoPi = 6.2831853f;

    public static float WrapPi(float a) { while (a > Pi) a -= TwoPi; while (a < -Pi) a += TwoPi; return a; }

    /// 误差小于 2e-4，足够用来算方向。
    public static float Sin(float x) {
        x = WrapPi(x);
        if (x > Pi / 2) x = Pi - x; else if (x < -Pi / 2) x = -Pi - x;
        float x2 = x * x;
        return x * (1f + x2 * (-0.16666667f + x2 * (0.0083333310f + x2 * -0.00019840874f)));
    }
    public static float Cos(float x) => Sin(x + Pi / 2);
    public static Vector2 Dir(float a) => new(Cos(a), Sin(a));

    public static float Atan2(float y, float x) {
        float ax = MathF.Abs(x), ay = MathF.Abs(y), mx = MathF.Max(ax, ay);
        if (mx < 1e-12f) return 0;
        float t = MathF.Min(ax, ay) / mx, t2 = t * t;
        float r = t * (0.99997726f + t2 * (-0.33262347f + t2 * (0.19354346f + t2 * (-0.11643287f + t2 * (0.05265332f + t2 * -0.01172120f)))));
        if (ay > ax) r = Pi / 2 - r;
        if (x < 0) r = Pi - r;
        return y < 0 ? -r : r;
    }

    /// 平滑的 0..1 曲线，代替逻辑函数：x = 0 得 0.5。
    public static float Sigmoid(float x) => 0.5f + 0.5f * x / MathF.Sqrt(1f + x * x);

    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static Vector2 Norm(Vector2 v) { float l2 = v.X * v.X + v.Y * v.Y; return l2 < 1e-10f ? Vector2.Zero : v * (1f / MathF.Sqrt(l2)); }
    public static Vector2 Perp(Vector2 v) => new(-v.Y, v.X);
    public static float Dist(Vector2 a, Vector2 b) { float x = a.X - b.X, y = a.Y - b.Y; return MathF.Sqrt(x * x + y * y); }
    public static int CeilDiv(float hp, float dmg) { if (dmg <= 0) return 9999; int k = (int)(hp / dmg); return k * dmg < hp - 1e-3f ? k + 1 : Math.Max(1, k); }
    public static int Ticks(float seconds) => (int)(seconds * 20f + 0.5f);
}
