// Presentation only (never feed back into the simulation). Turns the 0/1/2 layer into a soft, time-blended two-channel image:
// R = visible now, G = explored, 0..255 each, W*H*2 bytes, ready for an RG8 texture with bilinear filtering.
using System;
using System.Numerics;
using System.Runtime.InteropServices;
namespace Rts.Vision;

public sealed class FogSmoother {
    const int P = 32;                                   // horizontal padding of work rows, at least one SIMD vector
    readonly int W, H, stride, chunksX; readonly ushort[] visRow, expRow, tgtV, tgtE, curV, curE; readonly byte[] data; readonly bool[] busy, dirtyRow; int[] seen; int player = -1; bool snap = true;
    public float FadeInSeconds = .18f, FadeOutSeconds = .55f;
    public FogSmoother(int w, int h) {
        W = w; H = h; stride = (w + Vector<ushort>.Count - 1) / Vector<ushort>.Count * Vector<ushort>.Count; chunksX = (w + 15) >> 4;
        visRow = new ushort[(h + 4) * (stride + 2 * P)]; expRow = new ushort[visRow.Length]; tgtV = new ushort[stride * h]; tgtE = new ushort[stride * h]; curV = new ushort[stride * h]; curE = new ushort[stride * h];
        data = new byte[w * h * 2]; busy = new bool[h]; dirtyRow = new bool[h]; seen = new int[chunksX * ((h + 15) >> 4)]; Array.Fill(seen, int.MinValue);
    }
    /// W*H*2 bytes, R = visible, G = explored.
    public byte[] Data => data;
    /// Next update jumps straight to the target (match start, loading, switching the viewed player).
    public void Snap() => snap = true;
    /// Call once per rendered frame. Returns true when Data changed and the texture must be uploaded.
    public bool Update(VisionSystem v, int viewPlayer, float dt) {
        if (viewPlayer != player) { player = viewPlayer; snap = true; Array.Fill(seen, int.MinValue); }
        var layer = v.Layer(player); Array.Clear(dirtyRow); bool any = false;
        for (int k = 0; k < seen.Length; k++) { int s = v.ChunkStamp(player, k); if (s == seen[k]) continue; seen[k] = s; int y0 = (k / chunksX) * 16; if (dirtyRow[y0]) continue; any = true; for (int y = y0; y < Math.Min(H, y0 + 16); y++) dirtyRow[y] = true; }
        if (any) Retarget(layer);
        bool changed = false; ushort up = Step(dt, FadeInSeconds), down = Step(dt, FadeOutSeconds);
        for (int y = 0; y < H; y++) { if (!busy[y] && !snap) continue; Animate(y, up, down); changed = true; } snap = false; return changed;
    }
    static ushort Step(float dt, float seconds) => (ushort)Math.Clamp(dt / MathF.Max(1e-3f, seconds) * 65280f, 1f, 65280f);
    void Retarget(byte[] layer) {
        int rs = stride + 2 * P; Span<ushort> a = stackalloc ushort[rs], b = stackalloc ushort[rs];
        for (int y = 0; y < H; y++) {                    // horizontal 1 4 6 4 1; map border repeats
            if (!dirtyRow[y]) continue; int row = y * W;
            for (int x = 0; x < W; x++) { byte s = layer[row + x]; a[P + x] = (ushort)(s == 2 ? 255 : 0); b[P + x] = (ushort)(s != 0 ? 255 : 0); }
            for (int k = 1; k <= 2; k++) { a[P - k] = a[P]; b[P - k] = b[P]; a[P + W - 1 + k] = a[P + W - 1]; b[P + W - 1 + k] = b[P + W - 1]; }
            Blur5(a, new Span<ushort>(visRow, (y + 2) * rs, rs)); Blur5(b, new Span<ushort>(expRow, (y + 2) * rs, rs));
        }
        for (int k = 0; k < 2; k++) foreach (var r in new Two(visRow, expRow)) { Array.Copy(r, 2 * rs, r, k * rs, rs); Array.Copy(r, (H + 1) * rs, r, (H + 2 + k) * rs, rs); }
        for (int y = 0; y < H; y++) {                    // vertical
            bool d = false; for (int k = Math.Max(0, y - 2); k <= Math.Min(H - 1, y + 2); k++) d |= dirtyRow[k]; if (!d) continue;
            Vert(visRow, tgtV, y, rs); Vert(expRow, tgtE, y, rs); busy[y] = true;
        }
    }
    readonly struct Two { readonly ushort[] a, b; public Two(ushort[] x, ushort[] y) { a = x; b = y; } public E GetEnumerator() => new(this); public struct E { Two t; int i; public E(Two t) { this.t = t; i = -1; } public bool MoveNext() => ++i < 2; public ushort[] Current => i == 0 ? t.a : t.b; } }
    void Blur5(ReadOnlySpan<ushort> s, Span<ushort> d) {
        int n = Vector<ushort>.Count; for (int i = P; i < P + stride; i += n) { var c = new Vector<ushort>(s[i..]); var o = new Vector<ushort>(s[(i - 1)..]) + new Vector<ushort>(s[(i + 1)..]); var e = new Vector<ushort>(s[(i - 2)..]) + new Vector<ushort>(s[(i + 2)..]); ((c << 2) + (c << 1) + (o << 2) + e).CopyTo(d[i..]); }
    }
    void Vert(ushort[] s, ushort[] d, int y, int rs) {
        int n = Vector<ushort>.Count, b = (y + 2) * rs + P; for (int i = 0; i < stride; i += n) { var c = new Vector<ushort>(s, b + i); var o = new Vector<ushort>(s, b + i - rs) + new Vector<ushort>(s, b + i + rs); var e = new Vector<ushort>(s, b + i - 2 * rs) + new Vector<ushort>(s, b + i + 2 * rs); ((c << 2) + (c << 1) + (o << 2) + e).CopyTo(d, y * stride + i); }
    }
    void Animate(int y, ushort up, ushort down) {
        int n = Vector<ushort>.Count, r = y * stride; Vector<ushort> u = new(up), w = new(down), hi = new(0xFF00), left = Vector<ushort>.Zero; Span<ushort> tail = stackalloc ushort[n]; var dst = MemoryMarshal.Cast<byte, ushort>(new Span<byte>(data, y * W * 2, W * 2));
        for (int i = 0; i < stride; i += n) {
            var tv = new Vector<ushort>(tgtV, r + i); var te = new Vector<ushort>(tgtE, r + i); var cv = new Vector<ushort>(curV, r + i); var ce = new Vector<ushort>(curE, r + i);
            if (snap) { cv = tv; ce = te; } else { cv = cv + Vector.Min(Vector.Max(tv, cv) - cv, u) - Vector.Min(cv - Vector.Min(tv, cv), w); ce = ce + Vector.Min(Vector.Max(te, ce) - ce, u) - Vector.Min(ce - Vector.Min(te, ce), w); }
            cv.CopyTo(curV, r + i); ce.CopyTo(curE, r + i); left |= (cv ^ tv) | (ce ^ te); var rg = (cv >> 8) | (ce & hi);
            if (i + n <= W) rg.CopyTo(dst[i..]); else { rg.CopyTo(tail); tail[..(W - i)].CopyTo(dst[i..]); }
        }
        busy[y] = left != Vector<ushort>.Zero;
    }
    /// Bilinear "visible now" value 0..1 at a world position; use it to fade enemy units in and out at the edge.
    public float VisibleAt(Vector2 p) {
        float x = Math.Clamp(p.X - .5f, 0, W - 1.001f), y = Math.Clamp(p.Y - .5f, 0, H - 1.001f); int i = (int)x, j = (int)y; float fx = x - i, fy = y - j; int r = j * stride + i;
        return ((curV[r] * (1 - fx) + curV[r + 1] * fx) * (1 - fy) + (curV[r + stride] * (1 - fx) + curV[r + stride + 1] * fx) * fy) / 65280f;
    }
}
