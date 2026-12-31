// Integer upwind stencil for the eikonal equation |grad T| = f on a square lattice (8 triangles around a node).
// All travel values are integers: 128 units = 1 metre of normal ground. For a triangle with an axis neighbour A and a
// diagonal neighbour D (T[D] < T[A]) the exact planar-front arrival is A + sqrt(f^2 - (A-D)^2).
// H[f][d] tabulates that root. It is constructed so that 0 <= H[d-1]-H[d] <= 1, which makes the update monotone in both
// inputs, and H > 64, which makes it strictly causal. Those two facts give the discrete system ONE solution, so an
// incrementally repaired field is bit-identical to a field computed from scratch, whatever the processing order.
using System;
using System.Runtime.CompilerServices;
namespace Rts.Pathing;

internal static unsafe class Stencil {
    public const int Unit = 128;          // travel units per metre of normal ground
    public const int BucketShift = 6;     // bucket width 64 < smallest increment (90) -> every popped node is final
    public const int Inf = 1 << 30;
    public const int MaxMul = 64 * 16;    // cost multipliers are in 1/16; 64x is the ceiling
    public static readonly int* F, Dm, Diag, Off;   // per weight class 16..255 (0 = blocked)
    public static readonly ushort* H;
    static readonly int[] fA, dmA, diagA, offA; static readonly ushort[] hA; static readonly byte[] classA;

    static Stencil() {
        fA = Pin<int>(256); dmA = Pin<int>(256); diagA = Pin<int>(256); offA = Pin<int>(256); classA = new byte[MaxMul + 1];
        var mul = new int[256];
        for (int c = 0; c < 256; c++) mul[c] = c < 16 ? 16 : c;                    // 1/16 steps up to 10x ...
        for (int c = 161; c < 256; c++) { long v = mul[c - 1]; mul[c] = (int)Math.Min(MaxMul, v + Math.Max(1, v * 2 / 100 + (c > 200 ? 1 : 0))); }   // ... then about 2% steps up to 64x
        mul[255] = MaxMul;
        int total = 0;
        for (int c = 0; c < 256; c++) { int f = mul[c] * (Unit / 16); fA[c] = f; int d = (int)Isqrt((long)f * f / 2); dmA[c] = d; offA[c] = total; total += d + 1; }
        hA = Pin<ushort>(total);
        for (int c = 0; c < 256; c++) {
            long f = fA[c]; int o = offA[c]; hA[o] = (ushort)f; int prev = (int)f;
            for (int d = 1; d <= dmA[c]; d++) {
                long v = f * f - (long)d * d, s = Isqrt(v); if (v > s * s + s) s++;
                prev = (int)Math.Clamp(s, prev - 1, prev); hA[o + d] = (ushort)prev;
            }
            diagA[c] = dmA[c] + prev;
        }
        int k = 16;
        for (int m = 0; m <= MaxMul; m++) { while (k < 255 && Math.Abs(mul[k + 1] - m) <= Math.Abs(mul[k] - m)) k++; classA[m] = (byte)k; }
        F = P(fA); Dm = P(dmA); Diag = P(diagA); Off = P(offA); H = (ushort*)Unsafe.AsPointer(ref hA[0]);
    }
    static T[] Pin<T>(int n) => GC.AllocateArray<T>(n, pinned: true);
    static int* P(int[] a) => (int*)Unsafe.AsPointer(ref a[0]);
    public static long Isqrt(long v) { if (v <= 0) return 0; long r = (long)Math.Sqrt((double)v); while (r * r > v) r--; while ((r + 1) * (r + 1) <= v) r++; return r; }
    public static byte ClassOf(int mul16) => classA[Math.Clamp(mul16, 0, MaxMul)];
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static int Step(int cls, int a, int d) {   // arrival at a node of class cls from axis value a and diagonal value d
        int k = a - d; if (k <= 0) return a + F[cls]; if (k >= Dm[cls]) return d + Diag[cls]; return a + H[Off[cls] + k];
    }
}
