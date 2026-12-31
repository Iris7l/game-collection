// Melee encirclement. Attackers keep their order around the target and are spread by the least total turning that leaves room
// for everybody (weighted isotonic regression on the circle), so paths do not cross. Blocked ground around the target is left out.
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Steering;

public sealed class Surround {
    const int Max = 128, Samples = 48; readonly int[] id = new int[Max], ord = new int[Max], blkN = new int[Max]; readonly float[] ang = new float[Max], half = new float[Max], wt = new float[Max], y = new float[Max], off = new float[Max], blkV = new float[Max], blkW = new float[Max], key = new float[Max], dst = new float[Max]; readonly bool[] bad = new bool[Samples];

    /// How far from the target's centre an attacker stands. A little inside its reach so that small shoves do not break contact.
    public static float StandAt(Agents a, int unit, int target, float reach) => a.Radius[target] + a.Radius[unit] + MathF.Max(.02f, reach * .7f);

    /// Fills slot[k] and has[k]; returns how many attackers got a place. Those without one should take another target or wait behind.
    /// Units that are Anchored (already striking) keep their place. Call again every few ticks while the target moves.
    public int Assign(Agents a, int target, ReadOnlySpan<int> units, ReadOnlySpan<float> reach, GridMap map, Span<Vector2> slot, Span<bool> has) {
        int n = Math.Min(units.Length, Max - Samples / 2 - 2), m = 0; Vector2 c = a.Pos[target]; float D = 0; for (int k = 0; k < units.Length; k++) { has[k] = false; slot[k] = a.Pos[units[k]]; } if (n == 0) return 0;
        for (int k = 0; k < n; k++) { D += StandAt(a, units[k], target, reach[k]); dst[k] = Vector2.Distance(a.Pos[units[k]], c) - a.Radius[units[k]] - (a.Anchored[units[k]] ? 100f : 0f); ord[k] = k; } D /= n;
        for (int i = 1; i < n; i++) { int v = ord[i]; int j = i - 1; while (j >= 0 && (dst[ord[j]] > dst[v])) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = v; }
        // blocked arcs
        MoveClass mc = a.Move[units[0]]; float rr = a.Radius[units[0]], used = 0; int blocked = 0;
        for (int s = 0; s < Samples; s++) { Vector2 p = c + DetMath.Dir(s * DetMath.TwoPi / Samples - DetMath.Pi) * D; bad[s] = !Fits(map, mc, p, rr * .9f); if (bad[s]) blocked++; }
        if (blocked == Samples) return 0;
        if (blocked > 0) {
            int s0 = 0; while (bad[s0]) s0++; float st = DetMath.TwoPi / Samples;
            for (int t = 1; t <= Samples; t++) { int s = (s0 + t) % Samples; if (!bad[s]) continue; int e = t; while (bad[(s0 + e + 1) % Samples]) e++; int cnt = e - t + 1; id[m] = -1; half[m] = cnt * st * .5f; ang[m] = DetMath.Wrap((s0 + t + (cnt - 1) * .5f) * st - DetMath.Pi); wt[m] = 1e5f; used += 2 * half[m]; m++; t = e; }
        }
        for (int k = 0; k < n; k++) {
            int u = ord[k], i = units[u]; float d = StandAt(a, i, target, reach[u]), x = MathF.Min(.98f, (a.Radius[i] + .03f) / d), h = DetMath.Atan2(x, MathF.Sqrt(1 - x * x)); if (used + 2 * h > DetMath.TwoPi) continue;
            id[m] = u; half[m] = h; ang[m] = DetMath.Angle(a.Pos[i] - c); wt[m] = a.Anchored[i] ? 400f : 1f; used += 2 * h; m++;
        }
        // order around the circle, cut at the widest gap
        for (int i = 0; i < m; i++) { ord[i] = i; key[i] = ang[i]; } for (int i = 1; i < m; i++) { int v = ord[i]; int j = i - 1; while (j >= 0 && (key[ord[j]] > key[v] || (key[ord[j]] == key[v] && ord[j] > v))) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = v; }
        int cut = 0; float wide = -9; for (int i = 0; i < m; i++) { int p = ord[(i + m - 1) % m], q = ord[i]; float g = ang[q] - ang[p]; if (i == 0) g += DetMath.TwoPi; g -= half[p] + half[q]; if (g > wide) { wide = g; cut = i; } }
        float acc = 0, prev = 0; for (int i = 0; i < m; i++) { int q = ord[(cut + i) % m]; float A = ang[q] + (cut + i >= m ? DetMath.TwoPi : 0); if (i > 0) acc += prev + half[q]; prev = half[q]; off[i] = acc; y[i] = A - acc; }
        // pool adjacent violators
        int b = 0; for (int i = 0; i < m; i++) { float w = wt[ord[(cut + i) % m]]; blkV[b] = y[i]; blkW[b] = w; blkN[b] = 1; b++; while (b > 1 && blkV[b - 2] > blkV[b - 1]) { float W = blkW[b - 2] + blkW[b - 1]; blkV[b - 2] = (blkV[b - 2] * blkW[b - 2] + blkV[b - 1] * blkW[b - 1]) / W; blkW[b - 2] = W; blkN[b - 2] += blkN[b - 1]; b--; } }
        float slack = MathF.Max(0, DetMath.TwoPi - used), lo = blkV[0], hi = blkV[b - 1]; if (hi - lo > slack) { float mid = (lo + hi) * .5f; lo = mid - slack * .5f; hi = mid + slack * .5f; }
        int got = 0, z = 0; for (int q = 0; q < b; q++) for (int t = 0; t < blkN[q]; t++, z++) { int e = ord[(cut + z) % m], u = id[e]; if (u < 0) continue; float th = Math.Clamp(blkV[q], lo, hi) + off[z]; has[u] = true; got++; slot[u] = c + DetMath.Dir(th) * StandAt(a, units[u], target, reach[u]); }
        return got;
    }

    /// Desired velocity towards an assigned place, walking around the ring instead of through it.
    public static Vector2 Steer(Agents a, int unit, int target, Vector2 slot, float dt) {
        Vector2 p = a.Pos[unit], c = a.Pos[target], d = p - c, s = slot - c; float dist = DetMath.Len(d), v = a.MaxSpeed[unit], turn = DetMath.Wrap(DetMath.Angle(s) - DetMath.Angle(d)), abs = MathF.Abs(turn), sl = DetMath.Len(slot - p);
        float ring = DetMath.Len(s) + 2 * a.Radius[unit] + .25f; Vector2 aim = slot;
        if (abs > .3f && sl > .8f) { float A = DetMath.Angle(d); if (dist > ring * 1.02f) { float x = ring / dist, t = DetMath.Atan2(MathF.Sqrt(1 - x * x), x); if (t < abs) aim = c + DetMath.Dir(A + (turn > 0 ? t : -t)) * ring; } else aim = c + DetMath.Dir(A + (turn > 0 ? MathF.Min(.6f, abs) : -MathF.Min(.6f, abs))) * ring; }
        Vector2 g = aim - p; float l = DetMath.Len(g); if (l < .02f) return Vector2.Zero; return g / l * (aim == slot ? MathF.Min(v, l / dt) : v);
    }
    static bool Fits(GridMap m, MoveClass c, Vector2 p, float r) { for (int q = 0; q < 5; q++) { float x = p.X + (q == 1 ? r : q == 2 ? -r : 0), y = p.Y + (q == 3 ? r : q == 4 ? -r : 0); if (x < 0 || y < 0 || x >= m.W || y >= m.H || !m.Passable(c, (int)y * m.W + (int)x)) return false; } return true; }
}
