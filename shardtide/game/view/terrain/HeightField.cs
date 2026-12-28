using System;
using System.Collections.Generic;
using System.Threading.Tasks;
namespace Rts.View.Terrain;

/// 地表类型编号，与 Rts.MapGen.Terrain 一致。
public static class Surface { public const byte Deep = 0, Flat = 1, Mud = 2, Low = 3, Upland = 4, Ramp = 5, Cliff = 6, Rock = 7, Road = 8, KilnFloor = 9, Beach = 10, Bridge = 11; }

/// 一张地图的输入。Fine 为 (2W+1)x(2H+1) 的半米高度（米）；没有就由格子高度推出。
public sealed class TerrainSource {
    public int W, H; public float[] Height; public byte[] Terrain; public float[] Fine; public int Seed = 1;
    public static float[] FromCentimetres(short[] fine) { var f = new float[fine.Length]; for (int i = 0; i < f.Length; i++) f[i] = fine[i] * .01f; return f; }
}

public static class Noise {
    static float G(int x, int y, int s, float fx, float fy) { unchecked { uint h = (uint)(x * 374761393 + y * 668265263 + s * 1442695041); h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; float a = (h & 0xffff) * (MathF.Tau / 65536f); return MathF.Cos(a) * fx + MathF.Sin(a) * fy; } }
    public static float Perlin(float x, float y, int s) {
        int ix = (int)MathF.Floor(x), iy = (int)MathF.Floor(y); float fx = x - ix, fy = y - iy, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
        float a = G(ix, iy, s, fx, fy), b = G(ix + 1, iy, s, fx - 1, fy), c = G(ix, iy + 1, s, fx, fy - 1), d = G(ix + 1, iy + 1, s, fx - 1, fy - 1);
        return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.5f;
    }
    public static float Fbm(float x, float y, int s, int o = 3) { float r = 0, a = 1, t = 0; for (int i = 0; i < o; i++) { r += Perlin(x, y, s + i * 17) * a; t += a; a *= .5f; x *= 2.03f; y *= 2.03f; } return r / t; }
    public static float Step(float a, float b, float x) { float t = Math.Clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
}

/// 半米格点上的全部静态数据。范围比可玩区域四周多出 Margin 米，边缘沉入外海。
public sealed class HeightField {
    public const float Cell = .5f; public readonly int Margin, W, H, NX, NZ; public readonly float OX, OZ;
    public readonly float[] Y, Smooth, Nx, Nz, Spill, Cavity, Path, Reef; public readonly float[][] Layer = new float[8][];
    public readonly bool[] CliffFoot;
    int I(int x, int z) => z * NX + x;

    public HeightField(TerrainSource s, int margin = 32, float microRelief = 1f) {
        W = s.W; H = s.H; Margin = margin; OX = -margin; OZ = -margin; NX = (W + 2 * margin) * 2 + 1; NZ = (H + 2 * margin) * 2 + 1; int n = NX * NZ;
        Y = new float[n]; Path = new float[n]; Reef = new float[n]; Spill = new float[n]; Nx = new float[n]; Nz = new float[n]; CliffFoot = new bool[n]; for (int i = 0; i < 8; i++) Layer[i] = new float[n];
        int seed = s.Seed; var typ = s.Terrain;
        float CellH(float gx, float gz) { gx = Math.Clamp(gx - .5f, 0, W - 1.001f); gz = Math.Clamp(gz - .5f, 0, H - 1.001f); int x = (int)gx, z = (int)gz; float fx = gx - x, fz = gz - z; int x1 = Math.Min(x + 1, W - 1), z1 = Math.Min(z + 1, H - 1); var h = s.Height; return (h[z * W + x] * (1 - fx) + h[z * W + x1] * fx) * (1 - fz) + (h[z1 * W + x] * (1 - fx) + h[z1 * W + x1] * fx) * fz; }
        float FineH(float gx, float gz) { int fw = W * 2 + 1; gx = Math.Clamp(gx * 2, 0, W * 2 - .001f); gz = Math.Clamp(gz * 2, 0, H * 2 - .001f); int x = (int)gx, z = (int)gz; float fx = gx - x, fz = gz - z; var h = s.Fine; return (h[z * fw + x] * (1 - fx) + h[z * fw + x + 1] * fx) * (1 - fz) + (h[(z + 1) * fw + x] * (1 - fx) + h[(z + 1) * fw + x + 1] * fx) * fz; }
        Parallel.For(0, NZ, z => {
            Span<float> tw = stackalloc float[12];
            for (int x = 0; x < NX; x++) {
                float px = OX + x * Cell, pz = OZ + z * Cell; int i = I(x, z);
                float wx = Noise.Fbm(px * .45f, pz * .45f, seed + 1, 2) * .55f, wz = Noise.Fbm(px * .45f, pz * .45f, seed + 2, 2) * .55f;
                float h = s.Fine != null ? FineH(px + wx * .4f, pz + wz * .4f) : CellH(px + wx, pz + wz);
                // 类型权重：按双线性从格子取，坐标略加扰动
                tw.Clear(); float gx = Math.Clamp(px + wx * 1.4f - .5f, 0, W - 1.001f), gz = Math.Clamp(pz + wz * 1.4f - .5f, 0, H - 1.001f); int cx = (int)gx, cz = (int)gz; float fx = gx - cx, fz = gz - cz;
                for (int k = 0; k < 4; k++) { int ax = Math.Min(cx + (k & 1), W - 1), az = Math.Min(cz + (k >> 1), H - 1); float w = ((k & 1) == 0 ? 1 - fx : fx) * ((k >> 1) == 0 ? 1 - fz : fz); byte t = typ != null ? typ[az * W + ax] : Auto(s.Height[az * W + ax]); if (t < 12) tw[t] += w; }
                float outside = MathF.Max(MathF.Max(-px, px - W), MathF.Max(-pz, pz - H)); float sink = Noise.Step(3, margin * .72f, outside + Noise.Fbm(px * .06f, pz * .06f, seed + 9) * 9);
                h = h + (-3.2f - h) * sink; if (outside > 0) { for (int t = 0; t < 12; t++) tw[t] *= 1 - sink; tw[Surface.Deep] += sink; }
                float tidal = tw[0] + tw[1] + tw[2] + tw[10];
                float relief = Noise.Perlin(px * .19f, pz * .19f, seed + 3) * .050f + Noise.Perlin(px * .47f, pz * .47f, seed + 4) * .026f;
                h += relief * tidal * microRelief + (tw[4] + tw[3]) * Noise.Fbm(px * .16f, pz * .16f, seed + 6) * .10f * microRelief;
                Y[i] = h; Path[i] = tw[5] + tw[8] * .9f + tw[11] * .8f; Reef[i] = tw[7];
                float a = Noise.Fbm(px * .055f, pz * .055f, seed + 20), b = Noise.Fbm(px * .11f, pz * .11f, seed + 21), c = Noise.Fbm(px * .30f, pz * .30f, seed + 22);
                float mud = Noise.Step(.06f, .34f, a + b * .35f), shell = Noise.Step(.22f, .42f, b * .8f + c * .4f), bare = Noise.Step(.10f, .34f, b + c * .3f), hi = Noise.Step(1.55f, 2.05f, h) * (1 - Noise.Step(2.5f, 3.0f, h));
                float fl = tw[1], be = tw[10];
                Layer[0][i] = fl * (1 - mud) * (1 - shell * .8f) * (1 - hi * .8f) + be * (1 - Noise.Step(.7f, 1.5f, h));
                Layer[1][i] = fl * hi * .55f + be * Noise.Step(.7f, 1.5f, h) * (1 - shell * .6f) + tw[3] * .62f * (1 - bare);
                Layer[2][i] = tw[2] + fl * mud * (1 - hi);
                Layer[3][i] = fl * (shell * (1 - mud) * .8f + hi * .3f) + be * shell * .6f + tw[7] + tw[9] * .7f + tw[3] * .20f * shell;
                Layer[4][i] = tw[4] * (1 - bare * .85f) + tw[3] * .16f;
                Layer[5][i] = tw[4] * bare * .85f + tw[3] * (.25f + .5f * bare) + tw[5] + tw[8] + tw[11] + tw[6] + tw[9] * .3f;
                Layer[7][i] = tw[0];
            }
        });
        Smooth = Blur(Y, 1.6f); var wide = Blur(Y, 2.6f); Cavity = new float[n]; Parallel.For(0, n, i => Cavity[i] = Y[i] - wide[i]);
        Path = Blur(Path, 1.1f); for (int k = 0; k < 8; k++) if (k != 6) Layer[k] = Blur(Layer[k], 1.0f);
        Layer[6] = Reef;
        Parallel.For(0, NZ, z => { for (int x = 0; x < NX; x++) { int i = I(x, z), l = I(Math.Max(x - 1, 0), z), r = I(Math.Min(x + 1, NX - 1), z), u = I(x, Math.Max(z - 1, 0)), d = I(x, Math.Min(z + 1, NZ - 1)); float dx = Y[r] - Y[l], dz = Y[d] - Y[u], q = 1 / MathF.Sqrt(dx * dx + dz * dz + 1); Nx[i] = -dx * q; Nz[i] = -dz * q; } });
        Parallel.For(0, n, i => { float t = 0; for (int k = 0; k < 8; k++) if (k != 6) t += Layer[k][i]; if (t > 1e-4f) for (int k = 0; k < 8; k++) if (k != 6) Layer[k][i] /= t; });
        Pools();
    }
    static byte Auto(float h) => h < 0 ? Surface.Deep : h < 2 ? Surface.Flat : h < 2.9f ? Surface.Low : Surface.Upland;
    float[] Blur(float[] a, float sigma) {
        int r = (int)MathF.Ceiling(sigma * 2.5f); var k = new float[2 * r + 1]; float s = 0; for (int i = -r; i <= r; i++) s += k[i + r] = MathF.Exp(-i * i / (2 * sigma * sigma)); for (int i = 0; i < k.Length; i++) k[i] /= s;
        var t = new float[a.Length]; var o = new float[a.Length];
        Parallel.For(0, NZ, z => { for (int x = 0; x < NX; x++) { float v = 0; for (int i = -r; i <= r; i++) v += a[z * NX + Math.Clamp(x + i, 0, NX - 1)] * k[i + r]; t[z * NX + x] = v; } });
        Parallel.For(0, NZ, z => { for (int x = 0; x < NX; x++) { float v = 0; for (int i = -r; i <= r; i++) v += t[Math.Clamp(z + i, 0, NZ - 1) * NX + x] * k[i + r]; o[z * NX + x] = v; } });
        return o;
    }
    /// 洼地积水：优先队列灌水求每点的溢出高度；大而深的盆地只留底部浅浅一层，免得与“格子高于水位即为干地”的规则矛盾。
    void Pools() {
        int n = Y.Length; Array.Fill(Spill, float.NaN); var q = new PriorityQueue<int, float>(n / 4);
        for (int x = 0; x < NX; x++) { P(I(x, 0)); P(I(x, NZ - 1)); } for (int z = 1; z < NZ - 1; z++) { P(I(0, z)); P(I(NX - 1, z)); }
        void P(int i) { Spill[i] = Y[i]; q.Enqueue(i, Y[i]); }
        while (q.TryDequeue(out int i, out float lv)) { int x = i % NX, z = i / NX; T(x - 1, z); T(x + 1, z); T(x, z - 1); T(x, z + 1); void T(int a, int b) { if ((uint)a >= (uint)NX || (uint)b >= (uint)NZ) return; int j = I(a, b); if (!float.IsNaN(Spill[j])) return; float l = MathF.Max(Y[j], lv); Spill[j] = l; q.Enqueue(j, l); } }
        var seen = new bool[n]; var st = new List<int>();
        for (int i = 0; i < n; i++) { if (seen[i] || Spill[i] - Y[i] < .002f) continue; st.Clear(); st.Add(i); seen[i] = true; float lo = Y[i];
            for (int k = 0; k < st.Count; k++) { int c = st[k]; lo = MathF.Min(lo, Y[c]); int x = c % NX, z = c / NX; V(x - 1, z); V(x + 1, z); V(x, z - 1); V(x, z + 1); void V(int a, int b) { if ((uint)a >= (uint)NX || (uint)b >= (uint)NZ) return; int j = I(a, b); if (seen[j] || Spill[j] - Y[j] < .002f) return; seen[j] = true; st.Add(j); } }
            foreach (int c in st) Spill[c] = MathF.Max(MathF.Min(Spill[c], lo + .13f), Y[c]); }
    }
    public float At(float[] a, float px, float pz) { float gx = Math.Clamp((px - OX) * 2, 0, NX - 1.001f), gz = Math.Clamp((pz - OZ) * 2, 0, NZ - 1.001f); int x = (int)gx, z = (int)gz; float fx = gx - x, fz = gz - z; int i = I(x, z); return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fz) + (a[i + NX] * (1 - fx) + a[i + NX + 1] * fx) * fz; }
    public float HeightAt(float x, float z) => At(Y, x, z);
}
