using System;
using System.Threading.Tasks;
namespace Rts.View.Terrain;

/// 潮水的“记忆”。水位对全图一致，所以“露出多久、积了什么”只与高度有关，一条 512 格的查找表就够，不需要逐像素模拟。
public sealed class TideState {
    public const int Bins = 512; public const float Lo = -4f, Hi = 8f; const float Never = 600f;
    public readonly float[] Age = new float[Bins], Reached = new float[Bins], Wrack = new float[Bins];
    public float Level { get; private set; } public float Rate { get; private set; } public float HighMark { get; private set; }
    float lastLevel = float.NaN; bool rising; public float SwashMargin = .05f;
    public TideState() { Reset(); }
    public void Reset() { Array.Fill(Age, Never); Array.Clear(Wrack); lastLevel = float.NaN; HighMark = -99; Rate = 0; rising = false; }
    static float HOf(int i) => Lo + (i + .5f) * (Hi - Lo) / Bins;
    public void Step(float level, float dt) {
        if (float.IsNaN(lastLevel)) lastLevel = level; float raw = dt > 1e-5f ? (level - lastLevel) / dt : 0; Rate += (raw - Rate) * MathF.Min(1, dt * 1.5f);
        if (level > lastLevel + 1e-5f) rising = true; else if (level < lastLevel - 1e-5f && rising) { rising = false; Deposit(lastLevel); }
        Level = level; lastLevel = level; HighMark = MathF.Max(HighMark, level);
        for (int i = 0; i < Bins; i++) { float h = HOf(i); if (h <= level + SwashMargin) { Age[i] = 0; Wrack[i] *= MathF.Exp(-dt * .5f); } else if (Age[i] < Never) Age[i] = MathF.Min(Age[i] + dt, Never - 12); }
    }
    void Deposit(float top) { for (int i = 0; i < Bins; i++) { float d = (HOf(i) - top - .045f) / .030f; Wrack[i] = MathF.Max(Wrack[i] * .5f, MathF.Exp(-d * d)); } }
    public byte[] Pack(byte[] b) {
        b ??= new byte[Bins * 8];
        for (int i = 0; i < Bins; i++) { float h = HOf(i); Put(b, i * 8, Age[i]); Put(b, i * 8 + 2, 0); Put(b, i * 8 + 4, HighMark < -50 ? 0 : Math.Clamp((HighMark + .15f - h) / .55f, 0, 1)); Put(b, i * 8 + 6, Wrack[i]); }
        return b;
    }
    public static void Put(byte[] b, int o, float v) { ushort u = BitConverter.HalfToUInt16Bits((Half)v); b[o] = (byte)u; b[o + 1] = (byte)(u >> 8); }
}

/// 岸线距离场（1 米一格，水侧为正）。水位变了才重算，放在工作线程。
public sealed class ShoreField {
    readonly HeightField f; public readonly int SX, SZ; readonly float[] h; public float[] Prev, Next; float[] work, tmp; public float ComputedLevel = float.NaN;
    public ShoreField(HeightField hf) { f = hf; SX = (hf.NX - 1) / 2 + 1; SZ = (hf.NZ - 1) / 2 + 1; int n = SX * SZ; h = new float[n]; Prev = new float[n]; Next = new float[n]; work = new float[n]; tmp = new float[n]; for (int z = 0; z < SZ; z++) for (int x = 0; x < SX; x++) h[z * SX + x] = hf.Smooth[z * 2 * hf.NX + x * 2]; }
    public void Compute(float level) {
        var d = work; int n = d.Length; const float Far = 60;
        for (int z = 0; z < SZ; z++) for (int x = 0; x < SX; x++) { int i = z * SX + x; float a = h[i] - level, best = Far; if (x > 0) E(h[i - 1]); if (x < SX - 1) E(h[i + 1]); if (z > 0) E(h[i - SX]); if (z < SZ - 1) E(h[i + SX]); d[i] = best; void E(float o) { float b = o - level; if (a < 0 != b < 0) best = MathF.Min(best, MathF.Abs(a) / (MathF.Abs(a) + MathF.Abs(b) + 1e-6f)); } }
        const float D = 1.4142f;
        for (int z = 0; z < SZ; z++) for (int x = 0; x < SX; x++) { int i = z * SX + x; float v = d[i]; if (x > 0) v = MathF.Min(v, d[i - 1] + 1); if (z > 0) { v = MathF.Min(v, d[i - SX] + 1); if (x > 0) v = MathF.Min(v, d[i - SX - 1] + D); if (x < SX - 1) v = MathF.Min(v, d[i - SX + 1] + D); } d[i] = v; }
        for (int z = SZ - 1; z >= 0; z--) for (int x = SX - 1; x >= 0; x--) { int i = z * SX + x; float v = d[i]; if (x < SX - 1) v = MathF.Min(v, d[i + 1] + 1); if (z < SZ - 1) { v = MathF.Min(v, d[i + SX] + 1); if (x > 0) v = MathF.Min(v, d[i + SX - 1] + D); if (x < SX - 1) v = MathF.Min(v, d[i + SX + 1] + D); } d[i] = v; }
        for (int i = 0; i < n; i++) if (h[i] >= level) d[i] = -d[i];
        for (int p = 0; p < 2; p++) { var s = p == 0 ? d : tmp; var o = p == 0 ? tmp : d; for (int z = 0; z < SZ; z++) for (int x = 0; x < SX; x++) { int i = z * SX + x, l = x > 0 ? i - 1 : i, r = x < SX - 1 ? i + 1 : i, u = z > 0 ? i - SX : i, w = z < SZ - 1 ? i + SX : i; o[i] = (s[i] * 4 + (s[l] + s[r] + s[u] + s[w]) * 1f) / 8f; } }
        ComputedLevel = level;
    }
    public void Publish() { (Prev, Next, work) = (Next, work, Prev); }
    public byte[] Pack(byte[] b) { b ??= new byte[SX * SZ * 4]; for (int i = 0; i < Prev.Length; i++) { TideState.Put(b, i * 4, Prev[i]); TideState.Put(b, i * 4 + 2, Next[i]); } return b; }
    public float At(float x, float z) { int a = Math.Clamp((int)(x - f.OX + .5f), 0, SX - 1), b = Math.Clamp((int)(z - f.OZ + .5f), 0, SZ - 1); return Next[b * SX + a]; }
}
