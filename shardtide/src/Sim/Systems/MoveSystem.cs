// 移动：流场的共享与归还、直线与流场的切换、到达与停滞判断、编队站位、击退与冲撞的强制位移。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Sim;

public enum FlowKind : int { Goal = 1, Entity, Node, Site }
public struct FlowEntry { public FlowKind Kind; public int A, B; public Vector2 Goal; public int Handle, Refs, Idle; public byte Move, Tier; public short Pad; }

sealed class MoveSystem {
    const int KeepIdle = 100, SoftCap = 72, HardCap = 120; int live;
    readonly World w; public readonly FlowEntry[] Flows = new FlowEntry[512]; public int FlowCount; readonly int[] cells = new int[256]; readonly int[] order = new int[1024]; readonly float[] key = new float[1024];
    public MoveSystem(World w) { this.w = w; }
    static byte Tier(float r) => r <= .5f ? (byte)0 : r <= 1f ? (byte)1 : (byte)2;
    static float TierRadius(byte t) => t == 0 ? .5f : t == 1 ? 1f : 1.5f;

    // ---- 流场表 ----
    public void Release(int s) { int f = w.U[s].Flow - 1; if (f >= 0) { Flows[f].Refs--; Flows[f].Idle = w.Tick; w.U[s].Flow = 0; } }
    void Use(int s, FlowKind kind, int a, int b, Vector2 goal) {
        byte mv = (byte)w.A.Move[s], tier = Tier(w.UDef(s).Radius); int cur = w.U[s].Flow - 1; if (cur >= 0 && Same(cur, kind, a, b, mv, tier)) return; Release(s);
        int at = -1, free = -1; for (int i = 0; i < FlowCount; i++) { if (Flows[i].Handle == 0) { if (free < 0) free = i; } else if (Same(i, kind, a, b, mv, tier)) { at = i; break; } }
        if (at < 0 && live >= HardCap && kind == FlowKind.Goal) { float bd = 36; for (int i = 0; i < FlowCount; i++) if (Flows[i].Handle != 0 && Flows[i].Kind == FlowKind.Goal && Flows[i].Move == mv && Flows[i].Tier == tier) { float d = Vector2.DistanceSquared(Flows[i].Goal, goal); if (d < bd) { bd = d; at = i; } } if (at < 0) return; }   // 流场将满：借用终点相近的一张，没有就先直走
        if (at < 0) { if (live >= HardCap + 6) return; live++; if (free < 0) { if (FlowCount == Flows.Length) return; free = FlowCount++; } at = free; Flows[at] = new FlowEntry { Kind = kind, A = a, B = b, Goal = goal, Move = mv, Tier = tier }; Flows[at].Handle = Request(ref Flows[at]) + 1; }
        Flows[at].Refs++; w.U[s].Flow = at + 1; w.U[s].FlowTick = w.Tick; w.U[s].Best = float.MaxValue; w.U[s].Stall = 0;
    }
    bool Same(int i, FlowKind k, int a, int b, byte mv, byte tier) { ref var f = ref Flows[i]; return f.Handle != 0 && f.Kind == k && f.A == a && f.B == b && f.Move == mv && f.Tier == tier; }
    int Request(ref FlowEntry f) {
        float r = TierRadius(f.Tier); var mc = (MoveClass)f.Move; int x, y, ww, h;
        switch (f.Kind) {
            case FlowKind.Entity: { int t = w.Slot(f.A); if (t < 0) return w.Path.Request(f.Goal, mc, r); x = w.B[t].X; y = w.B[t].Y; ww = w.B[t].W; h = w.B[t].H; break; }
            case FlowKind.Node: { int n = w.NodeIndex(f.A); if (n < 0) return w.Path.Request(f.Goal, mc, r); x = w.Nodes[n].X; y = w.Nodes[n].Y; ww = w.Nodes[n].W; h = w.Nodes[n].H; break; }
            case FlowKind.Site: x = f.A & 0xffff; y = f.A >> 16; ww = f.B & 0xffff; h = f.B >> 16; break;
            default: return w.Path.Request(f.Goal, mc, r);
        }
        int c = 0; for (int j = y - 1; j <= y + h; j++) for (int i = x - 1; i <= x + ww; i++) { if (i >= x && i < x + ww && j >= y && j < y + h || !w.Map.In(i, j)) continue; int q = j * w.Map.W + i; if (!w.Src.Solid[q] && w.Map.Occupied[q] == 0 && c < cells.Length) cells[c++] = q; }
        return c == 0 ? w.Path.Request(f.Goal, mc, r) : w.Path.RequestCells(new ReadOnlySpan<int>(cells, 0, c), mc, r);
    }
    /// 没有人用的流场多留五秒，工人往返与反复点击就不必重算。
    public void Tick() { live = 0; for (int i = 0; i < FlowCount; i++) if (Flows[i].Handle != 0) live++; for (int i = 0; i < FlowCount; i++) if (Flows[i].Handle != 0 && Flows[i].Refs <= 0 && w.Tick - Flows[i].Idle > (live > SoftCap ? 4 : KeepIdle)) { w.Path.Release(Flows[i].Handle - 1); Flows[i] = default; live--; } while (FlowCount > 0 && Flows[FlowCount - 1].Handle == 0) FlowCount--; }
    /// 读档且寻路模块没有实现 ISnapshot 时，按原次序重新申请。
    public void Rerequest() { for (int i = 0; i < FlowCount; i++) if (Flows[i].Handle != 0) Flows[i].Handle = Request(ref Flows[i]) + 1; }

    // ---- 走 ----
    public void ToGoal(int s, Vector2 goal, Vector2 dest) { Use(s, FlowKind.Goal, BitConverter.SingleToInt32Bits(goal.X), BitConverter.SingleToInt32Bits(goal.Y), goal); Steer(s, dest); }
    public void ToBuilding(int s, int t) { Use(s, FlowKind.Entity, w.E[t].Id, 0, w.A.Pos[t]); Steer(s, w.NearestPoint(s, t)); }
    public void ToNode(int s, int n) { ref var d = ref w.Nodes[n]; Use(s, FlowKind.Node, d.Id, 0, new(d.X + d.W * .5f, d.Y + d.H * .5f)); var p = w.A.Pos[s]; Steer(s, new(Math.Clamp(p.X, d.X, d.X + d.W), Math.Clamp(p.Y, d.Y, d.Y + d.H))); }
    public void ToSite(int s, int x, int y, int ww, int h) { Use(s, FlowKind.Site, x | y << 16, ww | h << 16, new(x + ww * .5f, y + h * .5f)); var p = w.A.Pos[s]; Steer(s, new(Math.Clamp(p.X, x, x + ww), Math.Clamp(p.Y, y, y + h))); }
    /// 追一个会动的目标：看得见直路就直追；否则共用一张以目标所在格为终点的流场，目标挪开两格半才换。
    public void Chase(int s, int t) {
        if (w.E[t].Kind == EntKind.Building) { ToBuilding(s, t); return; } ref var u = ref w.U[s]; var p = w.A.Pos[t]; int f = u.Flow - 1;
        bool stale = f < 0 || Flows[f].Kind != FlowKind.Goal || (Det.Dist(Flows[f].Goal, p) > 2.5f && w.Tick - u.FlowTick >= 10);
        if (stale && !ProbeDirect(s, p)) { var g = w.Map.Center(w.Map.CellOf(p)); var g2 = new Vector2(MathF.Floor(p.X * .5f) * 2 + .5f, MathF.Floor(p.Y * .5f) * 2 + .5f); if (w.Free(g2, w.A.Move[s])) g = g2; ToGoal(s, g, p); return; } Steer(s, p);
    }
    bool ProbeDirect(int s, Vector2 p) { ref var u = ref w.U[s]; bool ok = Det.Dist(w.A.Pos[s], p) < 14 && w.LineClear(w.A.Pos[s], Shorten(s, p), w.A.Move[s], w.A.Radius[s]); u.Flags = ok ? u.Flags | UnitFlag.Direct : u.Flags & ~UnitFlag.Direct; return ok; }
    Vector2 Shorten(int s, Vector2 p) { var d = p - w.A.Pos[s]; float l = Det.Len(d), cut = w.A.Radius[s] + .6f; return l <= cut ? w.A.Pos[s] : w.A.Pos[s] + d * ((l - cut) / l); }   // 终点可能贴着障碍，留出身位
    void Steer(int s, Vector2 dest) {
        ref var u = ref w.U[s]; var pos = w.A.Pos[s]; var to = dest - pos; float dist = Det.Len(to); u.Flags |= UnitFlag.Moving;
        if ((w.Tick + s) % 4 == 0 || u.FlowTick == w.Tick || u.Flow == 0) ProbeDirect(s, dest);
        Vector2 dir; float left = dist;
        if ((u.Flags & UnitFlag.Direct) != 0 || u.Flow == 0) dir = Det.Norm(to);
        else { int h = Flows[u.Flow - 1].Handle - 1; dir = w.Path.Ready(h) ? w.Path.Direction(h, pos) : Vector2.Zero; left = w.Path.Distance(h, pos); if (dir == Vector2.Zero) dir = Det.Norm(to); if (!(left < 1e9f)) left = dist; else left += Det.Dist(Flows[u.Flow - 1].Goal, dest); }
        if (left > u.Best + 3) u.Best = left + .2f;   // 起初只有直线估计，或中途改了道：从真正的路程重新算，免得绕远路的部队走到一半就当作走不动
        if (left < u.Best - .1f) { u.Best = left; u.Stall = 0; } else if (u.Stall < 30000) u.Stall++;
        float v = w.A.MaxSpeed[s]; if (dist < v * .1f) v = dist / .1f; w.Want[s] = dir * v;
    }
    /// 去路此刻是不是断的。
    public bool Cut(int s) { ref var u = ref w.U[s]; if (u.Flow == 0 || (u.Flags & UnitFlag.Direct) != 0) return false; int h = Flows[u.Flow - 1].Handle - 1; if (!w.Path.Ready(h)) return false; float d = w.Path.Distance(h, w.A.Pos[s]); return !(d < 1e9f) || d < .8f && u.Cur.Kind is OrderKind.Move or OrderKind.AttackMove && Det.Dist(w.A.Pos[s], u.Cur.Pos) > 1.5f; }
    /// 到了自己的站位；或已在附近而前面挤满了人，就地停下，不去争那一个点；或很久都没有进展，放弃。
    public bool Arrived(int s, Vector2 dest) {
        float d = Det.Dist(w.A.Pos[s], dest); ref var u = ref w.U[s]; float pack = u.Cur.Kind is OrderKind.Move or OrderKind.AttackMove ? MathF.Max(3.5f, u.Cur.Type * .1f) : 3.5f; return d < .12f || d < .5f && u.Stall > 4 || d < 1.6f && u.Stall > 10 || d < pack && u.Stall > 16 || u.Stall > 240;
    }

    // ---- 编队：短射程在前，长射程在后；同排按横向次序入位，尽量不交叉 ----
    public void Formation(ReadOnlySpan<int> slots, Vector2 goal, Span<Vector2> dest) {
        int n = slots.Length; if (n == 1) { dest[0] = goal; return; } var mid = Vector2.Zero; float maxR = 0; for (int i = 0; i < n; i++) { mid += w.A.Pos[slots[i]]; maxR = MathF.Max(maxR, w.UDef(slots[i]).Radius); }
        mid /= n; var fwd = Det.Norm(goal - mid); if (fwd == Vector2.Zero) fwd = new(1, 0); var side = new Vector2(-fwd.Y, fwd.X); int cols = Math.Max(2, (int)MathF.Ceiling(MathF.Sqrt(n * 2f)));
        float gap = MathF.Min(maxR, .8f) * 2 + .25f; if (maxR > .8f) gap = maxR * 2 + .2f; int rows = (n + cols - 1) / cols;
        for (int i = 0; i < n; i++) { order[i] = i; var d = w.UDef(slots[i]); float range = d.Packed >= 0 ? d.Weapons[d.Packed].Range : 30; key[i] = range * 100 - Det.Dot(w.A.Pos[slots[i]] - mid, fwd); } Sort(0, n);
        for (int row = 0; row < rows; row++) {
            int a = row * cols, b = Math.Min(n, a + cols); for (int i = a; i < b; i++) key[order[i]] = Det.Dot(w.A.Pos[slots[order[i]]] - mid, side); Sort(a, b);
            for (int i = a; i < b; i++) { int k = order[i]; var p = goal + side * ((i - a - (b - a - 1) * .5f) * gap) - fwd * ((row - (rows - 1) * .5f) * gap); dest[k] = p; }
        }
        // 站位落在崖、水或屋子上的，沿终点外圈另找空地，彼此不重叠；大件先挑
        int put = 0; for (int pass = 0; pass < 2; pass++) for (int i = 0; i < n; i++) {
            int k = order[i], s = slots[k]; float r = MathF.Min(w.A.Radius[s], 1.4f); if (r > .8f != (pass == 0)) continue; var want = dest[k]; if (Stand(s, want, goal, r) && !Taken(want, r, put)) { Put(want, r, ref put); continue; }
            var best = goal; float bd = float.MaxValue; for (int ring = 0; ring < 18 && bd == float.MaxValue; ring++) { int m = ring == 0 ? 1 : ring * 6; for (int a = 0; a < m; a++) { var p = goal + Det.Dir(a * Det.TwoPi / m + ring * .4f) * (ring * .85f); float d = Det.Dist(p, want); if (d >= bd || Taken(p, r, put) || !Stand(s, p, goal, r)) continue; bd = d; best = p; } } dest[k] = best; Put(best, r, ref put);
        }
    }
    readonly Vector2[] spot = new Vector2[1024]; readonly float[] spotR = new float[1024];
    void Put(Vector2 p, float r, ref int n) { spot[n] = p; spotR[n++] = r; }
    bool Taken(Vector2 p, float r, int n) { for (int i = 0; i < n; i++) if (Det.Dist(spot[i], p) < spotR[i] + r) return true; return false; }
    bool Stand(int s, Vector2 p, Vector2 g, float r) { var m = w.A.Move[s]; float q = r * .85f; return w.Free(p, m) && w.Free(p + new Vector2(q, 0), m) && w.Free(p - new Vector2(q, 0), m) && w.Free(p + new Vector2(0, q), m) && w.Free(p - new Vector2(0, q), m) && w.LineClear(g, p, m, .1f); }
    void Sort(int a, int b) { for (int i = a + 1; i < b; i++) { int v = order[i]; float k = key[v]; int j = i - 1; while (j >= a && (key[order[j]] > k || key[order[j]] == k && order[j] > v)) { order[j + 1] = order[j]; j--; } order[j + 1] = v; } }

    // ---- 强制位移：击退 ----
    public void Push(int s, Vector2 dir, float dist) { if (dist < .02f || w.E[s].Kind != EntKind.Unit) return; ref var u = ref w.U[s]; u.ForceTicks = 4; u.ForceVel = dir * (dist / (4 * SimConst.Dt)); u.Still = 0; w.Events.Add(Ev.Pushed, w.E[s].Player, w.E[s].Id, w.A.Pos[s], w.E[s].Type, 0, dist, w.A.Pos[s] + dir * dist); }
    public void Slide(int s) { ref var u = ref w.U[s]; u.ForceTicks--; Shift(s, u.ForceVel * SimConst.Dt); w.A.Vel[s] = u.ForceVel; if (u.ForceTicks == 0) w.A.Vel[s] = default; }
    public bool Shift(int s, Vector2 d) { var p = w.A.Pos[s]; var n = p + d; if (!w.Solid(n) || w.Solid(p)) { w.A.Pos[s] = n; return true; } if (!w.Solid(new(n.X, p.Y))) w.A.Pos[s] = new(n.X, p.Y); else if (!w.Solid(new(p.X, n.Y))) w.A.Pos[s] = new(p.X, n.Y); return false; }
}
