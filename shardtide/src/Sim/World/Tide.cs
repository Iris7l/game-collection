// 潮汐：水位是时刻的闭式函数，任何人都能询问未来；格子的通行代价只在水位越过它时才改动。
// 水位曲线与代价约定同 56 号地图模块一致（缓入缓出；可涉水而慢的格子代价为 2）。
using System;
using Rts.Core;
namespace Rts.Sim;

public enum TidePhase : byte { Low, Rising, High, Falling }
public sealed class TideRules { public float Low, Rise, High, Fall, LowLevel, HighLevel, HighStep, LowStep, HighCap, LowCap; public float Round => Low + Rise + High + Fall; }

public sealed class Tide {
    public const int GridEvery = 5; public const byte Slow = 2;      // 每五步（0.25 秒）更新一次格子
    readonly TideRules r; readonly GridMap g; readonly SimMap src; readonly int[] order; readonly float[] sorted; readonly float shallow;
    public float Level { get; private set; } = float.NaN;            // 格子当前按哪个水位划分；一切规则都用它，与通行保持一致
    public Tide(TideRules rules, SimMap map, GridMap grid, float shallowDepth) {
        r = rules; g = grid; src = map; shallow = shallowDepth; int n = map.W * map.H; order = new int[n]; sorted = new float[n]; var key = new long[n];
        for (int i = 0; i < n; i++) { order[i] = i; key[i] = ((long)(MathF.Floor(map.Height[i] * 100 + .5f) + 100000) << 24) | (uint)i; }
        Array.Sort(key, order); for (int i = 0; i < n; i++) sorted[i] = map.Height[order[i]];
    }
    public float LowOf(int n) => MathF.Max(r.LowCap, r.LowLevel + r.LowStep * n);
    public float HighOf(int n) => MathF.Min(r.HighCap, r.HighLevel + r.HighStep * n);
    public TideRules Rules => r; public float LowSeconds => r.Low;
    public int RoundOf(int tick) => (int)(tick * SimConst.Dt / r.Round);
    /// 当前阶段，以及离下一阶段还有几秒。
    public TidePhase PhaseAt(int tick, out float left) {
        float u = tick * SimConst.Dt - RoundOf(tick) * r.Round;
        if (u < r.Low) { left = r.Low - u; return TidePhase.Low; } u -= r.Low;
        if (u < r.Rise) { left = r.Rise - u; return TidePhase.Rising; } u -= r.Rise;
        if (u < r.High) { left = r.High - u; return TidePhase.High; } u -= r.High; left = r.Fall - u; return TidePhase.Falling;
    }
    public float LevelAt(int tick) {
        int n = RoundOf(tick); float lo = LowOf(n), hi = HighOf(n);
        return PhaseAt(tick, out float left) switch { TidePhase.Low => lo, TidePhase.Rising => lo + (hi - lo) * Det.Smooth(1 - left / r.Rise), TidePhase.High => hi, _ => hi + (LowOf(n + 1) - hi) * Det.Smooth(1 - left / r.Fall) };
    }
    /// 从 tick 起 horizon 步之内，高度为 h 的地方是否会没入水下超过 depth 米。
    public bool Floods(float h, float depth, int tick, int horizon) {
        if (LevelAt(tick) - h > depth) return true; var p = PhaseAt(tick, out float left); int next = Det.Ticks(left);
        if (p == TidePhase.Rising) return LevelAt(tick + Math.Min(horizon, next)) - h > depth;
        if (p == TidePhase.Low && horizon > next) return LevelAt(tick + horizon) - h > depth;
        return false;
    }
    /// 最近一次高潮的水位：低于它而此刻露出水面的地方就是湿沙。
    public float LastHigh(int tick) { int n = RoundOf(tick); return PhaseAt(tick, out _) == TidePhase.Falling ? HighOf(n) : HighOf(Math.Max(0, n - 1)); }
    /// 避难时应当站到多高：涨潮中看这一轮的高潮，其余时候看当前水位。
    public float SafeHeight(int tick) { var p = PhaseAt(tick, out _); return p is TidePhase.Rising or TidePhase.High ? HighOf(RoundOf(tick)) : Level; }
    /// 低潮时陆地怎样相连（只看地形，不看建筑）。用来判断去路是不是只被潮水隔断，等退潮便能走通。
    readonly System.Collections.Generic.Dictionary<int, int[]> land = new();
    /// round：看第几轮的低潮。低潮一轮比一轮低，后来才露出来的路也要算。
    public bool JoinedAtLow(MoveClass c, int a, int b, int round = 0) {
        int k = c == MoveClass.Light ? 0 : 1; if (c is not (MoveClass.Light or MoveClass.Heavy)) return false; float l = LowOf(round); int key = (int)MathF.Round(l * 100) * 2 + k; land.TryGetValue(key, out var m);
        if (m == null) {
            float deep = k == 0 ? shallow : 0; int n = g.W * g.H, id = 0; m = land[key] = new int[n]; var st = new int[n];
            for (int i = 0; i < n; i++) { if (m[i] != 0 || src.Solid[i] || l - src.Height[i] > deep) continue; int top = 0; st[top++] = i; m[i] = ++id; while (top > 0) { int q = st[--top], x = q % g.W; void Go(int t, ref int tp) { if (m[t] == 0 && !src.Solid[t] && l - src.Height[t] <= deep) { m[t] = id; st[tp++] = t; } } if (x > 0) Go(q - 1, ref top); if (x < g.W - 1) Go(q + 1, ref top); if (q >= g.W) Go(q - g.W, ref top); if (q < n - g.W) Go(q + g.W, ref top); } }
        }
        if (round == 0) return m[a] != 0 && m[a] == m[b]; int Near(int c) { if (m[c] != 0) return m[c]; int x = c % g.W, y = c / g.W; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) if (g.In(x + i, y + j) && m[(y + j) * g.W + x + i] != 0) return m[(y + j) * g.W + x + i]; return 0; } int na = Near(a); return na != 0 && na == Near(b);   // 点在崖边的石头上，也按旁边走得到的地方算
    }
    int Lower(float h) { int a = 0, b = sorted.Length; while (a < b) { int m = (a + b) >> 1; if (sorted[m] < h) a = m + 1; else b = m; } return a; }
    public void Apply(float l) {
        if (l == Level) return; float old = Level; Level = l;
        if (float.IsNaN(old)) { for (int i = 0; i < order.Length; i++) Cell(i, l); return; }
        float lo = MathF.Min(l, old), hi = MathF.Max(l, old); int a0 = Lower(lo - shallow), a1 = Lower(hi - shallow), b0 = Lower(lo), b1 = Lower(hi);
        if (a1 >= b0) { for (int i = a0; i < b1; i++) Cell(order[i], l); } else { for (int i = a0; i < a1; i++) Cell(order[i], l); for (int i = b0; i < b1; i++) Cell(order[i], l); }
    }
    void Cell(int c, float l) {
        int x = c % g.W, y = c / g.W; float d = l - src.Height[c]; bool solid = src.Solid[c], wade = d > 0 && d <= shallow, deep = d > shallow, wet = src.Height[c] < r.HighLevel;
        g.SetCost(MoveClass.Light, x, y, solid || deep ? GridMap.Blocked : wade ? Slow : (byte)1);
        g.SetCost(MoveClass.Heavy, x, y, solid || deep || wade ? GridMap.Blocked : wet ? Slow : (byte)1);
        g.SetCost(MoveClass.Amphibious, x, y, solid ? GridMap.Blocked : (byte)1);
        g.SetCost(MoveClass.Naval, x, y, solid || !deep ? GridMap.Blocked : (byte)1);
    }
}
