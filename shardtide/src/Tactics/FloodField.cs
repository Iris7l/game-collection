// 潮水预告的战术用法：每格还有多久会淹到不能待，离哪一块高地最近、要走多远。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Tactics;

public sealed class FloodField {
    readonly CombatView v; readonly float[][] dist = new float[5][]; readonly int[][] goal = new int[5][]; readonly int[] builtTick = new int[5], builtVersion = new int[5]; readonly float[] builtPeak = new float[5];
    readonly int[] heap; readonly float[] key; int heapN;
    public float LookAhead = 75f;                               // 往后看多少秒的最高水位
    public FloodField(CombatView view) { v = view; int n = view.Map.W * view.Map.H; heap = new int[n * 8 + 8]; key = new float[n * 8 + 8]; Array.Fill(builtTick, -999999); }

    /// 这一类单位能承受的水深。
    float Tolerance(MoveClass m) => m switch { MoveClass.Light => v.Cat.Rules.ShallowDepth, MoveClass.Heavy => 0f, _ => 1e9f };
    public float PeakWithin(float seconds) {                    // 水位分段线性，按一秒取样足够
        if (v.Tide == null) return -1e9f; float p = -1e9f; for (float s = 0; s <= seconds; s += 1f) p = MathF.Max(p, v.Tide.LevelAt(v.Tick + (int)(s * SimConst.TicksPerSecond))); return p;
    }
    /// 距离淹没还有几秒；LookAhead 之内不会淹则返回正无穷。
    public float SecondsLeft(MoveClass m, Vector2 p) {
        float tol = Tolerance(m); if (v.Tide == null || tol > 1e8f) return float.PositiveInfinity;
        float h = v.HeightAt(p) + tol;
        for (float s = 0; s <= LookAhead; s += 1f) if (v.Tide.LevelAt(v.Tick + (int)(s * SimConst.TicksPerSecond)) > h) return s;
        return float.PositiveInfinity;
    }
    void Ensure(MoveClass m) {
        int k = (int)m; float peak = PeakWithin(LookAhead);
        if (dist[k] != null && builtVersion[k] == v.Map.Version && MathF.Abs(peak - builtPeak[k]) < .01f) return;
        if (dist[k] != null && v.Tick - builtTick[k] < 20) return;                      // 一秒至多重算一次
        int n = v.Map.W * v.Map.H; dist[k] ??= new float[n]; goal[k] ??= new int[n]; builtTick[k] = v.Tick; builtVersion[k] = v.Map.Version; builtPeak[k] = peak;
        var d = dist[k]; var g = goal[k]; float tol = Tolerance(m); heapN = 0; int W = v.Map.W, H = v.Map.H;
        for (int i = 0; i < n; i++) { bool dry = v.Map.Height[i] + tol > peak + .05f && v.Map.Passable(m, i); d[i] = dry ? 0 : float.PositiveInfinity; g[i] = dry ? i : -1; }
        for (int i = 0; i < n; i++) if (d[i] == 0) { int x = i % W, y = i / W; if ((x > 0 && d[i - 1] > 0) || (x < W - 1 && d[i + 1] > 0) || (y > 0 && d[i - W] > 0) || (y < H - 1 && d[i + W] > 0)) Push(i, 0); }
        while (heapN > 0) {
            float kd = key[0]; int c = Pop(); if (kd > d[c] + 1e-5f) continue; int x = c % W, y = c / W;
            for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
                if (dx == 0 && dy == 0) continue; int nx = x + dx, ny = y + dy; if (!v.Map.In(nx, ny)) continue; int j = ny * W + nx;
                byte cost = v.Map.CostAt(m, j); if (cost == GridMap.Blocked && v.Map.Occupied[j] > 0) continue;
                if (dx != 0 && dy != 0 && (v.Map.Occupied[c + dx] > 0 || v.Map.Occupied[c + dy * W] > 0)) continue;
                float nd = kd + (dx != 0 && dy != 0 ? 1.41421356f : 1f); if (nd < d[j] - 1e-5f) { d[j] = nd; g[j] = g[c]; Push(j, nd); }
            }
        }
    }
    void Push(int c, float k) { if (heapN >= heap.Length) return; int i = heapN++; while (i > 0) { int p = (i - 1) >> 1; if (key[p] <= k) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = c; key[i] = k; }
    int Pop() { int r = heap[0]; int lc = heap[--heapN]; float lk = key[heapN]; int i = 0; for (;;) { int c = 2 * i + 1; if (c >= heapN) break; if (c + 1 < heapN && key[c + 1] < key[c]) c++; if (key[c] >= lk) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } if (heapN > 0) { heap[i] = lc; key[i] = lk; } return r; }

    /// 该不该现在就走。margin 为宽限秒数；shelter 是不会淹的落脚点（略向里收）。
    public bool MustLeave(int slot, float margin, out Vector2 shelter) {
        shelter = default; var a = v.Agents; var m = a.Move[slot]; float left = SecondsLeft(m, a.Pos[slot]); if (float.IsPositiveInfinity(left)) return false;
        Ensure(m); int c = v.Map.CellOf(a.Pos[slot]); float d = dist[(int)m][c]; int g = goal[(int)m][c]; if (g < 0) return false;
        float need = d / MathF.Max(.5f, a.MaxSpeed[slot]) * 1.25f + margin; if (need < left) return false;
        shelter = Inland(m, g, a.Pos[slot]); return true;
    }
    Vector2 Inland(MoveClass m, int g, Vector2 from) {          // 沿来路方向再往里走一两格，免得全挤在水边
        var p = v.Map.Center(g); var dir = DetMath.Norm(p - from); var best = p;
        for (float s = 1; s <= 3; s++) { var q = p + dir * s; if (q.X < 0 || q.Y < 0 || q.X >= v.Map.W || q.Y >= v.Map.H) break; int c = v.Map.CellOf(q); if (dist[(int)m][c] > 0 || !v.Map.Passable(m, c)) break; best = q; }
        return best;
    }
}
