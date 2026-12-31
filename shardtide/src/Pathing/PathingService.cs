using System;
using System.Collections.Generic;
using System.Numerics;
using System.Runtime.CompilerServices;
using Rts.Core;
[assembly: InternalsVisibleTo("Rts.Pathing.Test")]
namespace Rts.Pathing;

public sealed unsafe class PathingService : IPathing {
    struct Handle { public Field F; public Vector2 Goal; public int Refs, Gen; public bool Air; }
    public readonly GridMap Map; public readonly PathingConfig Cfg; public IFloodForecast Forecast; public PathingStats Stat;
    internal readonly WallKind[] WallKinds; internal readonly byte[] WallOwner; internal readonly ushort[] WallPrice; internal readonly int[] WallChunk; internal int WallVersion;
    readonly List<CellGrid> grids = new(16); readonly List<PathLayer[]> layers = new(16); readonly List<Field> fields = new(128); Handle[] handles = new Handle[256]; int freeTop; int[] free = new int[256];
    int tick, order, rr, gridRR; readonly int nodeCount;

    public PathingService(GridMap map, PathingConfig cfg = null) {
        Map = map; Cfg = cfg ?? PathingConfig.Shardtide(); int n = map.W * map.H; WallKinds = new WallKind[n]; WallOwner = new byte[n]; WallPrice = new ushort[n]; WallChunk = new int[map.ChunksX * map.ChunksY]; nodeCount = (map.W + 2) * (map.H + 2);
        for (int i = 0; i < 256; i++) free[freeTop++] = 255 - i; for (int i = 0; i < Cfg.PrewarmFields; i++) fields.Add(new Field(nodeCount, Cfg));
    }
    /// Size tier of a body: 1, 2 or 3 cells of clearance.
    public static int TierOf(float radius) => radius <= .5f ? 1 : radius <= 1f ? 2 : 3;
    /// Builds the passability lattice ahead of time (loading screen). Without it the first request of a class pays for it.
    public void Prewarm(MoveClass m, float maxRadius, PathOptions o = default) { if (m != MoveClass.Air) LayerFor(m, maxRadius, o); }

    internal PathLayer LayerFor(MoveClass m, float r, in PathOptions o) {
        int k = TierOf(r), g = -1; for (int i = 0; i < grids.Count; i++) { var q = grids[i]; if (q.Move == m && ReferenceEquals(q.Opt.Overlay, o.Overlay) && q.Opt.FriendlyMask == o.FriendlyMask && q.Opt.BreakWalls == o.BreakWalls) { g = i; break; } }
        if (g < 0) { g = grids.Count; grids.Add(new CellGrid(this, Map, m, o)); layers.Add(new PathLayer[4]); }
        if (layers[g][k] == null) { UpdateGrid(g); layers[g][k] = new PathLayer(grids[g], Map, k, Cfg); } return layers[g][k];
    }
    int UpdateGrid(int g) { if (!grids[g].Update()) return 0; int c = grids[g].Changed.Count; for (int k = 1; k <= 3; k++) if (layers[g][k] != null) c += layers[g][k].Update(); Stat.LayerNodes += c; return c; }

    // ---- requests ----
    public int Request(Vector2 goal, MoveClass move, float maxRadius) => Request(goal, move, maxRadius, default);
    public int Request(Vector2 goal, MoveClass move, float maxRadius, PathOptions opt) {
        goal = new Vector2(Math.Clamp(goal.X, .01f, Map.W - .01f), Math.Clamp(goal.Y, .01f, Map.H - .01f)); if (move == MoveClass.Air) return NewHandle(null, goal, true);
        var l = LayerFor(move, maxRadius, opt); int cell = Map.CellOf(goal); foreach (var f in fields) if (f.Used && f.L == l && f.Kind == Field.Kinds.Point && f.GoalCell == cell) return NewHandle(f, goal, false);
        var n = Take(l); n.Kind = Field.Kinds.Point; n.GoalCell = cell; n.NCells = 0; n.Reset(this); return NewHandle(n, goal, false);
    }
    public int RequestCells(ReadOnlySpan<int> goalCells, MoveClass move, float maxRadius) => RequestCells(goalCells, move, maxRadius, default);
    /// Any of the cells counts as arrival. Cells may be blocked (a building's own footprint): the nearest standing room is used.
    public int RequestCells(ReadOnlySpan<int> goalCells, MoveClass move, float maxRadius, PathOptions opt) {
        if (goalCells.Length == 0) throw new ArgumentException("goalCells is empty"); long sx = 0, sy = 0; foreach (int c in goalCells) { sx += c % Map.W; sy += c / Map.W; } int cx = (int)(sx / goalCells.Length), cy = (int)(sy / goalCells.Length); var mid = new Vector2(cx + .5f, cy + .5f);
        if (move == MoveClass.Air) return NewHandle(null, mid, true); var l = LayerFor(move, maxRadius, opt);
        foreach (var f in fields) if (f.Used && f.L == l && f.Kind == Field.Kinds.Cells && f.NCells == goalCells.Length && goalCells.SequenceEqual(new ReadOnlySpan<int>(f.Cells, 0, f.NCells))) return NewHandle(f, mid, false);
        var n = Take(l); n.Kind = Field.Kinds.Cells; if (n.Cells.Length < goalCells.Length) n.Cells = new int[goalCells.Length * 2]; goalCells.CopyTo(n.Cells); n.NCells = goalCells.Length; n.GoalCell = Map.Idx(cx, cy); n.Reset(this); return NewHandle(n, mid, false);
    }
    /// A field that leads every unit to the nearest ground that stays dry for the next `horizon` seconds. Needs Forecast.
    /// One evacuation field serves everybody of the same class and size; it follows the tide by itself.
    public int RequestEvacuation(MoveClass move, float maxRadius, float horizon) {
        if (Forecast == null) throw new InvalidOperationException("Forecast is not set"); var l = LayerFor(move, maxRadius, default); foreach (var f in fields) if (f.Used && f.L == l && f.Kind == Field.Kinds.Evac && f.Horizon == horizon) return NewHandle(f, default, false);
        var n = Take(l); n.Kind = Field.Kinds.Evac; n.Horizon = horizon; n.GoalCell = 0; n.NCells = 0; n.Reset(this); return NewHandle(n, default, false);
    }
    Field Take(PathLayer l) {
        Field pick = null; foreach (var f in fields) if (!f.Used) { pick = f; break; }
        if (pick == null && fields.Count >= Cfg.PrewarmFields) foreach (var f in fields) if (f.Refs == 0 && (pick == null || f.LastUse < pick.LastUse || (f.LastUse == pick.LastUse && f.Order < pick.Order))) pick = f;
        if (pick == null) { if (fields.Count >= Cfg.MaxFields) throw new InvalidOperationException($"more than {Cfg.MaxFields} flows are retained: some caller does not Release"); pick = new Field(nodeCount, Cfg); fields.Add(pick); }
        pick.Bind(l); pick.Used = true; pick.Refs = 0; pick.Order = ++order; pick.LastUse = tick; return pick;
    }
    int NewHandle(Field f, Vector2 goal, bool air) {
        if (freeTop == 0) { int o = handles.Length; Array.Resize(ref handles, o * 2); Array.Resize(ref free, o * 2); for (int i = 2 * o - 1; i >= o; i--) free[freeTop++] = i; }
        int s = free[--freeTop]; ref var h = ref handles[s]; h.F = f; h.Goal = goal; h.Air = air; h.Refs = 1; h.Gen = (h.Gen + 1) & 0x3FFF; if (h.Gen == 0) h.Gen = 1; if (f != null) { f.Refs++; f.LastUse = tick; } return h.Gen << 16 | s;
    }
    bool Get(int flow, out int s) { s = flow & 0xFFFF; return flow > 0 && s < handles.Length && handles[s].Refs > 0 && handles[s].Gen == flow >> 16; }
    /// Request returns a flow that already holds one reference for the caller; each Retain needs one more Release.
    public void Retain(int flow) { if (Get(flow, out int s)) handles[s].Refs++; }
    public void Release(int flow) { if (Get(flow, out int s) && --handles[s].Refs == 0) { var f = handles[s].F; if (f != null) f.Refs--; handles[s].F = null; free[freeTop++] = s; } }
    /// True once every unit that has asked got an exact answer (or, if nobody asked, once the whole field is filled). Stays true during repairs.
    public bool Ready(int flow) { if (!Get(flow, out int s)) return false; var f = handles[s].F; return f == null || f.Filled || (f.Asked && f.S > 0 && f.NWant == 0); }
    internal Field FieldOf(int flow) => Get(flow, out int s) ? handles[s].F : null;

    public string Verify() { foreach (var f in fields) { if (!f.Used || f.Refs == 0 || f.MidRepair || f.S == 0) continue; int n = f.Verify(out int r); if (n >= 0) return $"层{f.L.K}{f.L.Grid.Move} {f.Kind} 序{f.Order} 节点{n % f.L.SW - 1},{n / f.L.SW - 1} T{f.WorkT(n)} Val{f.WorkVal(n)} Rhs{r} Wt{f.L.WtA[n]} {f.Guts()} S{f.S}"; } return null; }
    /// 自检用：流场内部状态与一处周围的数值，并与从头算的结果对照。
    public string Probe(int flow, Vector2 pos, int r) {
        if (!Get(flow, out int s) || handles[s].F == null) return "无"; var f = handles[s].F; var l = f.L; var fresh = new Field(nodeCount, Cfg); fresh.Bind(l); fresh.Kind = f.Kind; fresh.GoalCell = f.GoalCell; fresh.Cells = f.Cells; fresh.NCells = f.NCells; fresh.Reset(this); for (int i = 0; i < 400 && !fresh.Filled; i++) fresh.Run(20000, true);
        int bad = 0, worst = 0; for (int n = 0; n < l.N; n++) if (l.WtA[n] != 0) { int a = f.Raw(n), b = fresh.Raw(n); if (Math.Abs((long)a - b) > 2 * Stencil.Unit) { bad++; worst = Math.Max(worst, Math.Abs(a - b)); } }
        var o = new System.Text.StringBuilder($"层{l.K} 种类{f.Kind} S={f.S / (float)Stencil.Unit:0.0} 满{f.Filled} 优先{f.Priority()} 等{f.NWant} 修复中{f.MidRepair} 拓扑旧{f.TopoStale} 引用{f.Refs} 错{bad} 最大{worst / Stencil.Unit} {f.Guts()} 本步{Stat.LastTickUnits} 场{Stat.ActiveFields} 待{Stat.PendingFields}\n"); int nn = l.NodeAt(pos); if (nn < 0) return o.ToString(); int nx = nn % l.SW - 1, ny = nn / l.SW - 1;
        for (int y = ny - r; y <= ny + r; y++) { for (int x = nx - r; x <= nx + r; x++) { int n = l.Idx(x, y); string g(int v) => v >= Stencil.Inf ? "∞" : (v / (float)Stencil.Unit).ToString("0.0"); o.Append(l.WtA[n] == 0 ? "      ##      " : $"{g(f.Raw(n)),6}{(f.PubT(n) >= 1 << 29 ? "旧" : "")}/{g(f.WorkT(n))}/{g(f.WorkVal(n))} "); } o.Append('\n'); } return o.ToString();
    }
    // ---- queries ----
    Vector2 PointTarget(in Handle h, Field f, int root, int node, out bool main) {
        var l = f.L; main = f.IsMain(root); int seed = main ? f.MainSeed : f.Proxy(root, node); if (seed < 0) return h.Goal; var sp = l.PosOf(seed); if (!main) return sp;
        float dx = h.Goal.X - sp.X, dy = h.Goal.Y - sp.Y; if (MathF.Abs(dx) > .75f || MathF.Abs(dy) > .75f) return sp;          // the goal itself is blocked for this size
        if (l.WtA[seed + (dx > 0 ? 1 : -1)] == 0) dx = 0; if (l.WtA[seed + (dy > 0 ? l.SW : -l.SW)] == 0) dy = 0; return new Vector2(sp.X + dx, sp.Y + dy);
    }
    static bool Clear(PathLayer l, Vector2 a, Vector2 b, float len, int cls) {
        int n = (int)(len * 2f) + 1; float sx = (b.X - a.X) / n, sy = (b.Y - a.Y) / n; var w = l.WtA; int last = -1;
        for (int i = 0; i <= n; i++) {
            float x = Math.Clamp(a.X + sx * i - l.Org, 0, l.W - 1.001f), y = Math.Clamp(a.Y + sy * i - l.Org, 0, l.H - 1.001f); int k = l.Idx((int)x, (int)y); if (k == last) continue; last = k;
            int p = w[k], q = w[k + 1], r = w[k + l.SW], s = w[k + l.SW + 1]; if (p == 0 || q == 0 || r == 0 || s == 0 || p > cls || q > cls || r > cls || s > cls) return false;
        }
        return true;
    }
    static Vector2 Unit(Vector2 v) { float l = MathF.Sqrt(v.X * v.X + v.Y * v.Y); return l < 1e-5f ? Vector2.Zero : new Vector2(v.X / l, v.Y / l); }

    public Vector2 Direction(int flow, Vector2 pos) {
        if (!Get(flow, out int s)) return Vector2.Zero; ref var h = ref handles[s]; float gx = h.Goal.X - pos.X, gy = h.Goal.Y - pos.Y;
        if (h.Air) { float l2 = MathF.Sqrt(gx * gx + gy * gy); return l2 <= Cfg.ArriveRadius ? Vector2.Zero : new Vector2(gx / l2, gy / l2); }
        var f = h.F; var l = f.L; f.LastUse = tick; f.TopoCheck(); int near = l.NodeAt(pos);
        if (near < 0) {   // pushed onto blocked ground, or the ground was flooded: step to the closest standing room first
            int r = l.Nearest(pos, -1); if (r < 0) return Vector2.Zero; f.Demand(r); return Unit(l.PosOf(r) - pos);
        }
        bool evac = f.Kind == Field.Kinds.Evac;
        if (!evac) {
            int root = l.Root(near); bool point = f.Kind == Field.Kinds.Point, main = f.IsMain(root);
            if (point || !main) {
                var t = PointTarget(h, f, root, near, out main); float dx = t.X - pos.X, dy = t.Y - pos.Y, len = MathF.Sqrt(dx * dx + dy * dy);
                if (len <= Cfg.ArriveRadius) return Vector2.Zero; if (len <= 1f) return new Vector2(dx / len, dy / len);
                if (len <= Cfg.LosRange && Clear(l, pos, t, len, Math.Max(l.WtA[near], (byte)(16 + Cfg.WallCost2)))) { f.Demand(near); return new Vector2(dx / len, dy / len); }
                gx = dx; gy = dy;
            }
        }
        if (f.IsSeed(near)) { f.Demand(near); if (evac || f.Kind == Field.Kinds.Cells) return Vector2.Zero; }
        f.Demand(near); float ux = Math.Clamp(pos.X - l.Org, 0, l.W - 1.001f), uy = Math.Clamp(pos.Y - l.Org, 0, l.H - 1.001f); int ix = (int)ux, iy = (int)uy; float fx = ux - ix, fy = uy - iy; int b = l.Idx(ix, iy);
        float sx = 0, sy = 0, open = 0; bool any = false;
        for (int q = 0; q < 4; q++) { float w = ((q & 1) != 0 ? fx : 1 - fx) * ((q & 2) != 0 ? fy : 1 - fy); if (w <= 0) continue; int n = b + (q & 1) + (q >> 1) * l.SW; if (l.WtA[n] == 0) continue; open += w; if (!f.NodeDir(n, out var d)) continue; any = true; sx += d.X * w; sy += d.Y * w; }
        if (!any) return evac ? Vector2.Zero : Unit(new Vector2(gx, gy));                  // first step(s) of a new order: straight at the goal
        float bl = 1 - open; if (bl > 0) { var c = l.PosOf(near); sx += (c.X - pos.X) * bl; sy += (c.Y - pos.Y) * bl; }
        if (sx * sx + sy * sy < .04f && f.NodeDir(near, out var nd) && nd != Vector2.Zero) return nd;     // the watershed between two routes: take one, never stop
        return Unit(new Vector2(sx, sy));
    }
    /// Metres of normal ground to the goal. PositiveInfinity if it cannot be reached; a straight-line estimate while the field is still growing.
    public float Distance(int flow, Vector2 pos) {
        if (!Get(flow, out int s)) return float.PositiveInfinity; ref var h = ref handles[s]; float straight = Vector2.Distance(h.Goal, pos); if (h.Air) return straight;
        var f = h.F; var l = f.L; f.LastUse = tick; f.TopoCheck(); int n = l.NodeAt(pos); if (n < 0) { n = l.Nearest(pos, -1, 4f); if (n < 0) return float.PositiveInfinity; }
        bool evac = f.Kind == Field.Kinds.Evac; if (!evac && !f.IsMain(l.Root(n))) return float.PositiveInfinity; f.Demand(n); int v = f.Raw(n); if (v >= Stencil.Inf) return evac ? (f.Filled ? float.PositiveInfinity : 0f) : straight;
        if (f.NodeDir(n, out var d)) { var c = l.PosOf(n); float r = v * (1f / Stencil.Unit) + ((c.X - pos.X) * d.X + (c.Y - pos.Y) * d.Y); return MathF.Max(0, r); } return v * (1f / Stencil.Unit);
    }
    public Vector2 NearestReachable(Vector2 from, Vector2 goal, MoveClass move) => NearestReachable(from, goal, move, .5f);
    public Vector2 NearestReachable(Vector2 from, Vector2 goal, MoveClass move, float maxRadius, PathOptions opt = default) {
        goal = new Vector2(Math.Clamp(goal.X, .01f, Map.W - .01f), Math.Clamp(goal.Y, .01f, Map.H - .01f)); if (move == MoveClass.Air) return goal;
        var l = LayerFor(move, maxRadius, opt); int a = l.NodeAt(from); if (a < 0) a = l.Nearest(from, -1); if (a < 0) return from; int root = l.Root(a), g = l.NodeAt(goal); if (g >= 0 && l.Root(g) == root && Vector2.DistanceSquared(l.PosOf(g), goal) <= .5f) return goal; g = l.Nearest(goal, root); return g < 0 ? from : l.PosOf(g);
    }
    /// Can a body of this class and size get from a to b at all (right now)? Constant time.
    public bool Connected(Vector2 a, Vector2 b, MoveClass move, float maxRadius, PathOptions opt = default) { if (move == MoveClass.Air) return true; var l = LayerFor(move, maxRadius, opt); int x = l.NodeAt(a), y = l.NodeAt(b); return x >= 0 && y >= 0 && l.Root(x) == l.Root(y); }

    // ---- tide forecast ----
    /// Seconds until a unit of this class standing on the cell is caught by the water (0 = already, infinity = never).
    public float SecondsUntilFlooded(int cell, MoveClass move) { float w = Cfg.WadeDepth[(int)move]; return Forecast == null || w > 1e8f ? float.PositiveInfinity : Forecast.SecondsUntilAbove(Map.Height[cell] + w); }
    public bool FloodedWithin(int cell, MoveClass move, float seconds) => SecondsUntilFlooded(cell, move) <= seconds;
    /// Walks the flow from pos at the given speed and returns the smallest (flood time - arrival time) met on the way: how long the unit may still
    /// dawdle before the route is cut. Negative = too late, wait or take another way. A few microseconds; call it once a second per squad.
    public float SlackSeconds(int flow, Vector2 pos, float speed, int maxSteps = 600) {
        if (!Get(flow, out int s) || handles[s].Air || Forecast == null) return float.PositiveInfinity; var f = handles[s].F; var l = f.L; var mv = l.Grid.Move; float t = 0, slack = SecondsUntilFlooded(Map.CellOf(pos), mv); int lastCell = -1;
        for (int i = 0; i < maxSteps; i++) {
            var d = Direction(flow, pos); if (d == Vector2.Zero) break; int n = l.NodeAt(pos); float mul = n < 0 ? 1f : Stencil.F[l.WtA[n]] / (float)Stencil.Unit; pos += d; t += mul / speed; int c = Map.CellOf(pos); if (c == lastCell) continue; lastCell = c; float a = SecondsUntilFlooded(c, mv) - t; if (a < slack) slack = a;
            if (f.Kind == Field.Kinds.Point && Vector2.DistanceSquared(pos, handles[s].Goal) < 1f) break;
        }
        return slack;
    }

    // ---- walls ----
    /// Call next to GridMap.Occupy when a wall or gate goes up. price = extra metres of walking a breach is worth (time to break it x speed).
    public void SetWall(int x, int y, int w, int h, WallKind kind, int owner, float price) {
        for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) if (Map.In(i, j)) { int c = Map.Idx(i, j); WallKinds[c] = kind; WallOwner[c] = (byte)owner; WallPrice[c] = (ushort)Math.Clamp(price * 16f, 0, Stencil.MaxMul - 32); WallVersion++; WallChunk[(j / GridMap.ChunkSize) * Map.ChunksX + i / GridMap.ChunkSize] = WallVersion; }
    }
    public void ClearWall(int x, int y, int w, int h) => SetWall(x, y, w, h, WallKind.None, 0, 0);
    /// First enemy wall cell the flow runs into within `range` metres (what to hit), or -1.
    public int WallAhead(int flow, Vector2 pos, float range) {
        if (!Get(flow, out int s) || handles[s].Air) return -1; int me = handles[s].F.L.Grid.Opt.FriendlyMask;
        for (float t = 0; t < range; t += .5f) { int c = Map.CellOf(pos); if (Map.Occupied[c] > 0 && WallKinds[c] != WallKind.None && !(WallKinds[c] == WallKind.Gate && (me >> WallOwner[c] & 1) != 0)) return c; var d = Direction(flow, pos); if (d == Vector2.Zero) return -1; pos += d * .5f; } return -1;
    }

    // ---- the clockwork ----
    public void Tick(int budget) {
        if (budget <= 0) budget = Cfg.DefaultBudget; tick++; int used = 0, ng = grids.Count, start = ng > 0 ? gridRR % ng : 0;
        for (int i = 0; i < ng; i++) { int g = (start + i) % ng; if (used > budget / 3) { gridRR = g; break; } used += UpdateGrid(g) >> 2; }
        bool roll = tick % 20 == 0; int active = 0, pending = 0, waiting = 0;
        for (int i = 0; i < fields.Count; i++) {
            var f = fields[i]; if (!f.Used) continue; active++; if (roll) f.RollDemand(); f.Pri = 0; if (f.Refs == 0) continue; f.Prepare(this); if (f.Kind == Field.Kinds.Evac) used += f.StepEvac(this); f.Pri = f.Priority(); if (f.Pri >= 2) pending++; if (f.Pri == 3) waiting++;
        }
        // units without an answer come first (oldest order first), but repairs always keep a third of the tick
        int rest = Math.Max(budget - used, budget / 4), forNew = pending > waiting ? rest * 2 / 3 : rest;
        while (waiting > 0 && forNew > 0) { Field p = null; foreach (var f in fields) if (f.Used && f.Pri == 3 && (p == null || f.Order < p.Order)) p = f; if (p == null) break; int u = p.Run(forNew, false); forNew -= u; rest -= u; used += u; p.Pri = p.NWant > 0 && u > 0 ? 3 : 0; if (p.Pri == 3) break; }
        int nf = fields.Count; for (int pass = 2; pass >= 1 && rest > 0; pass--) { int first = rr; for (int i = 0; i < nf && rest > 0; i++) { int k = (first + i) % nf; var f = fields[k]; if (!f.Used || f.Pri != pass) continue; int u = f.Run(rest, pass == 1); rest -= u; used += u; if (rest <= 0) rr = k; else if (pass == 2) rr = (k + 1) % nf; } }
        Stat.Fields = nf; Stat.ActiveFields = active; Stat.PendingFields = pending; Stat.LastTickUnits = used;
    }
    public PathingStats Snapshot() { var s = Stat; foreach (var f in fields) { s.Settled += f.Settled; s.Absorbed += f.Absorbed; s.Repairs += f.Repairs; s.Extensions += f.Extensions; } return s; }
}
