// 懂潮汐的粗粒度地图。每个区域四米见方，记下它的地面高度；相邻区域之间记下“过口高度”，水位高过它，这条路就断了。
// 路线按“走到那里时的水位”判断通行，所以能回答：现在出发走不走得到，什么时候出发最早，回来的路哪一刻断。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public sealed class TideMap {
    public const int R = 4; public const float Never = 1e6f; const float NoEdge = -99f; public const int Horizon = 7200;
    public readonly int W, H, N; public readonly float[] Ground; public readonly bool[] Pass; public readonly float[] EdgeH; public readonly Vector2[] Mid;
    public readonly float[] Lv = new float[Horizon + 1];   // 每秒的水位，潮汐表是公开的
    public readonly float[] FloodIn, DryIn;                // 离被淹、离露出还有几秒
    public readonly int[] Zone;                            // 此刻轻型部队能互通的连通区
    public static readonly int[] DX = { 1, 0, -1, 0, 1, -1, -1, 1 }, DY = { 0, 1, 0, -1, 1, 1, -1, -1 };
    readonly float[] gcost, gtime; readonly int[] from, stamp, heap, hpos; int heapN, run; readonly float[] key; readonly int[] tmp;
    public TideMap(GridMap m, IAiView v) {
        W = (m.W + R - 1) / R; H = (m.H + R - 1) / R; N = W * H; Ground = new float[N]; Pass = new bool[N]; EdgeH = new float[N * 8]; Mid = new Vector2[N]; FloodIn = new float[N]; DryIn = new float[N]; Zone = new int[N];
        gcost = new float[N]; gtime = new float[N]; from = new int[N]; stamp = new int[N]; heap = new int[N + 1]; hpos = new int[N]; key = new float[N]; tmp = new int[N];
        for (int s = 0; s <= Horizon; s++) Lv[s] = v.WaterLevel(s * SimConst.TicksPerSecond);
        // 两栖单位什么水都能走，所以“两栖也不能走”的格子就是真正的陡坎或岩石。
        var comp = new int[m.W * m.H]; var st = new int[m.W * m.H]; var hs = new float[R * R]; Array.Fill(EdgeH, NoEdge);
        bool Solid(int i) => m.Cost[(int)MoveClass.Amphibious][i] == GridMap.Blocked;
        for (int r = 0; r < N; r++) {
            int x0 = r % W * R, y0 = r / W * R, best = 0, bestId = 0, id = 0;
            for (int y = y0; y < Math.Min(y0 + R, m.H); y++) for (int x = x0; x < Math.Min(x0 + R, m.W); x++) {
                int c = y * m.W + x; if (Solid(c) || comp[c] != 0) continue; id++; int sp = 0, n = 0; st[sp++] = c; comp[c] = r * 32 + id;
                while (sp > 0) { int q = st[--sp]; n++; int qx = q % m.W, qy = q / m.W; for (int k = 0; k < 4; k++) { int nx = qx + DX[k], ny = qy + DY[k]; if (nx < x0 || ny < y0 || nx >= x0 + R || ny >= y0 + R || !m.In(nx, ny)) continue; int j = ny * m.W + nx; if (comp[j] == 0 && !Solid(j)) { comp[j] = r * 32 + id; st[sp++] = j; } } }
                if (n > best) { best = n; bestId = id; }
            }
            Pass[r] = best >= 4; int hn = 0; float sx = 0, sy = 0;
            for (int y = y0; y < Math.Min(y0 + R, m.H); y++) for (int x = x0; x < Math.Min(x0 + R, m.W); x++) { int c = y * m.W + x; if (comp[c] == r * 32 + bestId && bestId > 0) { hs[hn++] = m.Height[c]; sx += x + .5f; sy += y + .5f; } else if (comp[c] > 0) comp[c] = 0; }
            if (hn > 0) { Array.Sort(hs, 0, hn); Ground[r] = hs[hn / 2]; Mid[r] = Nearest(m, comp, r, new Vector2(sx / hn, sy / hn)); } else { Ground[r] = 9; Mid[r] = new Vector2(x0 + 2, y0 + 2); }
        }
        for (int r = 0; r < N; r++) for (int k = 0; k < 2; k++) {
            int nx = r % W + DX[k], ny = r / W + DY[k]; if (nx >= W || ny >= H) continue; int q = ny * W + nx; float e = NoEdge;
            for (int t = 0; t < R; t++) { int ax = k == 0 ? r % W * R + R - 1 : r % W * R + t, ay = k == 0 ? r / W * R + t : r / W * R + R - 1, bx = ax + DX[k], by = ay + DY[k]; if (!m.In(ax, ay) || !m.In(bx, by)) continue; int a = m.Idx(ax, ay), b = m.Idx(bx, by); if (comp[a] > 0 && comp[b] > 0) e = MathF.Max(e, MathF.Min(m.Height[a], m.Height[b])); }
            EdgeH[r * 8 + k] = e; EdgeH[q * 8 + k + 2] = e;
        }
        for (int r = 0; r < N; r++) for (int k = 4; k < 8; k++) {
            int x = r % W, y = r / W, nx = x + DX[k], ny = y + DY[k]; if ((uint)nx >= (uint)W || (uint)ny >= (uint)H) continue;
            int a = y * W + nx, b = ny * W + x, kx = DX[k] > 0 ? 0 : 2, ky = DY[k] > 0 ? 1 : 3;
            float p = MathF.Min(EdgeH[r * 8 + kx], EdgeH[a * 8 + ky]), q = MathF.Min(EdgeH[r * 8 + ky], EdgeH[b * 8 + kx]); if (p > NoEdge && q > NoEdge) EdgeH[r * 8 + k] = MathF.Min(p, q);
        }
    }
    static Vector2 Nearest(GridMap m, int[] comp, int r, Vector2 p) { int w = (m.W + R - 1) / R, x0 = r % w * R, y0 = r / w * R; float bd = 1e9f; Vector2 b = p; for (int y = y0; y < Math.Min(y0 + R, m.H); y++) for (int x = x0; x < Math.Min(x0 + R, m.W); x++) if (comp[y * m.W + x] > 0) { var q = new Vector2(x + .5f, y + .5f); float d = Vector2.DistanceSquared(p, q); if (d < bd) { bd = d; b = q; } } return b; }
    public int Of(Vector2 p) => Math.Clamp((int)p.Y / R, 0, H - 1) * W + Math.Clamp((int)p.X / R, 0, W - 1);
    public float LevelAt(float sec) => Lv[Math.Clamp((int)sec, 0, Horizon)];
    public float SecsAbove(float h, float sec) { int s = Math.Clamp((int)sec, 0, Horizon); for (int i = s; i <= Math.Min(s + 300, Horizon); i++) if (Lv[i] > h) return MathF.Max(0, i - sec); return Never; }
    public float SecsBelow(float h, float sec) { int s = Math.Clamp((int)sec, 0, Horizon); for (int i = s; i <= Math.Min(s + 300, Horizon); i++) if (Lv[i] <= h) return MathF.Max(0, i - sec); return Never; }
    /// 每秒更新一次：预计淹没时间与连通区。
    public void Update(float sec, float shallow) {
        int s = Math.Clamp((int)sec, 0, Horizon); float lo = 1e9f; const int Look = 240;
        // 先求未来水位的递增上包络，再按高度二分，全图只需一次扫描。
        var up = tmp; int n = 0; float top = -1e9f; for (int i = 0; i <= Look && s + i <= Horizon && n < N; i++) if (Lv[s + i] > top) { top = Lv[s + i]; up[n++] = i; }
        for (int r = 0; r < N; r++) { if (!Pass[r]) { FloodIn[r] = 0; continue; } float h = Ground[r]; if (h >= top) { FloodIn[r] = Never; continue; } int a = 0, b = n - 1; while (a < b) { int m = (a + b) / 2; if (Lv[s + up[m]] > h) b = m; else a = m + 1; } FloodIn[r] = up[a]; }
        n = 0; for (int i = 0; i <= Look && s + i <= Horizon && n < N; i++) if (Lv[s + i] < lo) { lo = Lv[s + i]; up[n++] = i; }
        for (int r = 0; r < N; r++) { if (!Pass[r]) { DryIn[r] = Never; continue; } float h = Ground[r]; if (h < lo) { DryIn[r] = Never; continue; } int a = 0, b = n - 1; while (a < b) { int m = (a + b) / 2; if (Lv[s + up[m]] <= h) b = m; else a = m + 1; } DryIn[r] = up[a]; }
        Label(Lv[s], shallow, Zone);
    }
    public void Label(float level, float wade, int[] zone) {
        Array.Clear(zone, 0, N); int id = 0;
        for (int r = 0; r < N; r++) { if (zone[r] != 0 || !Pass[r] || level - Ground[r] > wade) continue; id++; int sp = 0; heap[sp++] = r; zone[r] = id;
            while (sp > 0) { int q = heap[--sp]; for (int k = 0; k < 4; k++) { float e = EdgeH[q * 8 + k]; if (e == NoEdge || level - e > wade) continue; int j = q + DX[k] + DY[k] * W; if (zone[j] == 0) { zone[j] = id; heap[sp++] = j; } } } }
    }
    // ———— 随时间变化的最短路 ————
    void Push(int n, float k) { int i; if (stamp[n] == run && hpos[n] > 0) i = hpos[n]; else i = ++heapN; key[n] = k; while (i > 1 && key[heap[i >> 1]] > k) { heap[i] = heap[i >> 1]; hpos[heap[i]] = i; i >>= 1; } heap[i] = n; hpos[n] = i; }
    int Pop() { int top = heap[1], last = heap[heapN--]; hpos[top] = -1; if (heapN == 0) return top; int i = 1; float k = key[last]; while (true) { int c = i * 2; if (c > heapN) break; if (c < heapN && key[heap[c + 1]] < key[heap[c]]) c++; if (key[heap[c]] >= k) break; heap[i] = heap[c]; hpos[heap[i]] = i; i = c; } heap[i] = last; hpos[last] = i; return top; }
    /// 从 a 出发走到 b。wade 为可以涉过的水深（重型 0，轻型 0.5，两栖给一个很大的数）。danger 可为 null。
    /// 返回路上秒数，走不通返回 Never。b 为 -1 时算出到所有区域的时间，用 TimeTo 读取。
    public float Route(int a, int b, float speed, float wade, float departSec, float[] danger, float dangerW, int[] avoid = null, int avoidStamp = 0) {
        run++; heapN = 0; stamp[a] = run; hpos[a] = 0; gcost[a] = 0; gtime[a] = 0; from[a] = -1; Push(a, 0); float inv = R / speed;
        while (heapN > 0) {
            int q = Pop(); if (q == b) return gtime[q]; float tq = gtime[q];
            for (int k = 0; k < 8; k++) {
                float e = EdgeH[q * 8 + k]; if (e == NoEdge) continue; int j = q + DX[k] + DY[k] * W; if (stamp[j] == run && hpos[j] < 0) continue;
                float lv = Lv[Math.Clamp((int)(departSec + tq), 0, Horizon)], depth = lv - e; if (depth > wade) { if (q != a || lv - Ground[a] <= wade) continue; }  // 起点已经泡在水里时允许蹚出来
                float step = inv * (k < 4 ? 1f : 1.4142f); if (depth > .05f && wade < 5) step *= 1.45f;
                float c = gcost[q] + step + (danger != null ? step * danger[j] * dangerW : 0) + (avoid != null && avoid[j] == avoidStamp ? step * 2.5f : 0);
                if (stamp[j] != run) { stamp[j] = run; hpos[j] = 0; } else if (gcost[j] <= c) continue;
                gcost[j] = c; gtime[j] = tq + step; from[j] = q; Push(j, c);
            }
        }
        return b < 0 ? 0 : Never;
    }
    public float TimeTo(int r) => stamp[r] == run ? gtime[r] : Never;
    /// 取出刚才那条路线，返回步数。路线从 a 之后的第一格开始。
    public int Path(int b, int[] buf) { if (stamp[b] != run) return 0; int n = 0; for (int q = b; from[q] >= 0; q = from[q]) n++; int m = Math.Min(n, buf.Length); int i = n; for (int q = b; from[q] >= 0; q = from[q]) { i--; if (i < m) buf[i] = q; } return m; }
    /// 最近的安全高处：在 need 秒内不会被淹，并且走得到。preferHome 为正时偏向 home 方向。
    public int Refuge(int a, float speed, float wade, float sec, float need, Vector2 home, float homeW, float[] danger) {
        Route(a, -1, speed, wade, sec, danger, 1.5f); int best = -1; float bs = 1e9f;
        for (int r = 0; r < N; r++) { if (stamp[r] != run || !Pass[r] || FloodIn[r] < need + gtime[r]) continue; float s = gcost[r] + homeW * Vector2.Distance(Mid[r], home) / speed; if (s < bs) { bs = s; best = r; } }
        return best;
    }
}
