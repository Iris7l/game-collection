// The global clock of Shardtide. Closed-form, so anybody may ask about any moment without simulating up to it.
using System;
using Rts.Core;
namespace Rts.MapGen;

public enum TidePhase : byte { Low, Rising, High, Falling }

/// Mirrors design/data/rules.json "tide". HighCap/LowCap are additions requested by this module (see 56.md):
/// without a ceiling the high tide would eventually climb over every plateau in an endless match.
public sealed class TideRules {
    public float Low = 90, Rise = 30, High = 90, Fall = 30, LowLevel = 0f, HighLevel = 2f, HighStep = .25f, LowStep = -.2f, ShallowDepth = .5f;
    public float HighCap = 4f, LowCap = -2f;
    public float Round => Low + Rise + High + Fall;
}

public sealed class TideClock {
    public readonly TideRules R; public TideClock(TideRules r = null) { R = r ?? new TideRules(); }
    /// Rounds count from 0. Round 3 is "the fourth low tide".
    public float LowOf(int round) => MathF.Max(R.LowCap, R.LowLevel + R.LowStep * round);
    public float HighOf(int round) => MathF.Min(R.HighCap, R.HighLevel + R.HighStep * round);
    public int RoundOf(float t) => t <= 0 ? 0 : (int)(t / R.Round);
    public TidePhase PhaseOf(float t, out float left) {
        float u = t - RoundOf(t) * R.Round;
        if (u < R.Low) { left = R.Low - u; return TidePhase.Low; } u -= R.Low;
        if (u < R.Rise) { left = R.Rise - u; return TidePhase.Rising; } u -= R.Rise;
        if (u < R.High) { left = R.High - u; return TidePhase.High; } u -= R.High;
        left = R.Fall - u; return TidePhase.Falling;
    }
    /// The surface eases in and out of slack water, so the flood starts and ends softly but its timing is exact.
    public float Level(float t) {
        int n = RoundOf(t); float lo = LowOf(n), hi = HighOf(n);
        switch (PhaseOf(t, out float left)) {
            case TidePhase.Low: return lo;
            case TidePhase.Rising: return lo + (hi - lo) * Geo.Smooth(1 - left / R.Rise);
            case TidePhase.High: return hi;
            default: return hi + (LowOf(n + 1) - hi) * Geo.Smooth(1 - left / R.Fall);
        }
    }
    /// Inverse of the smoothstep by bisection: 20 halvings, i.e. 30 s / 2^20.
    static float InvSmooth(float y) { float a = 0, b = 1; for (int i = 0; i < 20; i++) { float m = (a + b) * .5f; if (m * m * (3 - 2 * m) < y) a = m; else b = m; } return (a + b) * .5f; }
    /// First moment >= t at which the water stands higher than `height`; +Infinity when that never happens.
    public float NextAbove(float height, float t) {
        if (Level(t) > height) return t;
        for (int n = RoundOf(t); n < 4096; n++) {
            float lo = LowOf(n), hi = HighOf(n), t0 = n * R.Round;
            if (hi > height) {
                float at = lo > height ? t0 : t0 + R.Low + R.Rise * InvSmooth((height - lo) / (hi - lo));
                if (at >= t) return at;
            }
            if (HighOf(n + 1) == hi && hi <= height) return float.PositiveInfinity;
        }
        return float.PositiveInfinity;
    }
    /// First moment >= t at which `height` is out of the water.
    public float NextBelow(float height, float t) {
        if (Level(t) <= height) return t;
        for (int n = RoundOf(t); n < 4096; n++) {
            float hi = HighOf(n), lo = LowOf(n + 1), t0 = n * R.Round;
            if (lo <= height) { float at = t0 + R.Low + R.Rise + R.High + R.Fall * InvSmooth((hi - height) / (hi - lo)); if (at >= t) return at; }
            if (LowOf(n + 1) == LowOf(n) && lo > height) return float.PositiveInfinity;
        }
        return float.PositiveInfinity;
    }
}

/// Keeps GridMap.Cost in step with the water. Cells are sorted once by height; a level change only visits the cells it
/// crosses, so a calm sea costs nothing and a tide step touches a narrow band. No allocation after construction.
public sealed class TideGrid {
    readonly GridMap g; readonly MapData map; readonly int[] order; readonly float[] sorted; readonly float shallow; float level = float.NaN;
    public const byte Slow = 2;                      // cost used for "wadeable but slow"
    public float Level => level;
    public int LastChanged { get; private set; }
    public TideGrid(MapData map, GridMap grid, float shallowDepth = .5f) {
        this.map = map; g = grid; shallow = shallowDepth; int n = map.W * map.H; order = new int[n]; sorted = new float[n];
        for (int i = 0; i < n; i++) { order[i] = i; sorted[i] = map.Height[i] * 100 * 65536f; }
        var key = new long[n]; for (int i = 0; i < n; i++) key[i] = ((long)(MathF.Round(map.Height[i] * 100) + 100000) << 24) | (uint)i;   // height, then index: total order
        Array.Sort(key, order); for (int i = 0; i < n; i++) sorted[i] = map.Height[order[i]];
    }
    int LowerBound(float h) { int a = 0, b = sorted.Length; while (a < b) { int m = (a + b) >> 1; if (sorted[m] < h) a = m + 1; else b = m; } return a; }
    public void SetLevel(float l) {
        LastChanged = 0; if (l == level) return;
        if (float.IsNaN(level)) { for (int i = 0; i < order.Length; i++) Apply(i, l); level = l; return; }
        float lo = MathF.Min(l, level), hi = MathF.Max(l, level);
        int a0 = LowerBound(lo - shallow), a1 = LowerBound(hi - shallow), b0 = LowerBound(lo), b1 = LowerBound(hi);
        if (a1 >= b0) { for (int i = a0; i < b1; i++) Apply(order[i], l); }
        else { for (int i = a0; i < a1; i++) Apply(order[i], l); for (int i = b0; i < b1; i++) Apply(order[i], l); }
        level = l;
    }
    void Apply(int c, float l) {
        int x = c % map.W, y = c / map.W; float d = l - map.Height[c]; bool solid = Terrain.Blocks(map.Terrain[c]) || map.OutOfPlay(x, y); int before = g.Version;
        bool wade = d > 0 && d <= shallow, deep = d > shallow, wet = map.Terrain[c] == Terrain.Flat || map.Terrain[c] == Terrain.Mud;
        g.SetCost(MoveClass.Light, x, y, solid || deep ? GridMap.Blocked : wade ? Slow : (byte)1);
        g.SetCost(MoveClass.Heavy, x, y, solid || deep || wade ? GridMap.Blocked : wet ? Slow : (byte)1);
        g.SetCost(MoveClass.Amphibious, x, y, solid ? GridMap.Blocked : (byte)1);
        g.SetCost(MoveClass.Naval, x, y, solid || !deep ? GridMap.Blocked : (byte)1);
        if (g.Version != before) LastChanged++;
    }
}
