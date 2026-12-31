// ISteering. One step = plan a velocity per agent (sampled, time to collision) -> turn and accelerate -> position-based solve
// of contacts and walls -> commit. Everything reads the state of the previous tick, so agent order does not leak into planning.
// Only + - * / sqrt and comparisons are used: same input, same bits, on every platform. No allocation after construction.
using System;
using System.IO;
using System.Numerics;
using System.Runtime.CompilerServices;
using Rts.Core;
namespace Rts.Steering;

[Flags] public enum SteerFlag : byte {
    None = 0,
    Retreat = 1,   // friends step aside and cannot shove this unit
    Ghost = 2,     // no contact with friendly units (workers on the gather trip)
    Shove = 4,     // charging: pushes enemies whose mass is <= ShoveMass aside
    Through = 16,  // when it has been held up by friends for a while it may slip past them (march, haul, build; not while closing in on an enemy)
    Hold = 8       // never step aside for friends although not Anchored
}

public sealed class SteeringSystem : ISteering {
    enum Mode : byte { Dead, Anchored, Idle, Moving }
    // ---- tuning
    public float Look = 3.0f, Horizon = 1.1f, Pad = .06f, SoftPad = .10f, ShoveMass = 2f;
    public int MinIterations = 4, MaxIterations = 14; public float OverlapGoal = .004f;
    // ---- per slot inputs (optional; defaults are fine)
    public readonly SteerFlag[] Flags; public readonly float[] Brake; public readonly Vector2[] Face;   // Face: where to look while not moving, zero = keep
    public readonly byte[] TeamOf = new byte[256];                                                       // player -> team, identity by default
    // ---- per slot outputs
    public readonly float[] Blocked;                                                                      // seconds without progress while wanting to move
    public float LastMaxOverlap; public int LastIterations, LastPairs;

    readonly int cap; readonly Mode[] mode; readonly bool[] seen, near, inside; readonly Vector2[] ctrl, last, home, dir, next, start; readonly float[] ps, yieldT, softT, backT, slip; readonly sbyte[] side; readonly bool[] returning;
    readonly int[] pI, pJ, wallList; readonly float[] pW, pR; int pairs, walls; readonly int[] q = new int[160]; int tick;
    // planning neighbours
    const int PN = 28; readonly float[] nx = new float[PN], ny = new float[PN], nc = new float[PN], nvx = new float[PN], nvy = new float[PN], nw = new float[PN], nd = new float[PN];
    // sampled headings: cos, sin (positive = left), speed fraction
    static readonly float[] cc = { 1f, .9397f, .9397f, .766f, .766f, .4226f, .4226f, -.0872f, -.0872f, 1f, 1f, .866f, .866f, 1f };
    static readonly float[] cs = { 0f, -.342f, .342f, -.6428f, .6428f, -.9063f, .9063f, -.9962f, .9962f, 0f, 0f, -.5f, .5f, 0f };
    static readonly float[] cf = { 1f, 1f, 1f, 1f, 1f, 1f, 1f, 1f, 1f, .66f, .33f, .5f, .5f, 0f };

    public SteeringSystem(int capacity) {
        cap = capacity; mode = new Mode[cap]; seen = new bool[cap]; near = new bool[cap]; inside = new bool[cap]; ctrl = new Vector2[cap]; last = new Vector2[cap]; home = new Vector2[cap]; dir = new Vector2[cap]; next = new Vector2[cap]; start = new Vector2[cap];
        ps = new float[cap]; yieldT = new float[cap]; softT = new float[cap]; backT = new float[cap]; slip = new float[cap]; side = new sbyte[cap]; returning = new bool[cap]; Flags = new SteerFlag[cap]; Brake = new float[cap]; Face = new Vector2[cap]; Blocked = new float[cap];
        pI = new int[cap * 24]; pJ = new int[cap * 24]; pW = new float[cap * 24]; pR = new float[cap * 24]; wallList = new int[cap]; for (int i = 0; i < 256; i++) TeamOf[i] = (byte)i;
    }

    /// Call when a slot is (re)used. Done automatically when a slot was dead during the previous Step.
    public void Reset(int i, Vector2 pos) { ctrl[i] = Vector2.Zero; last[i] = home[i] = pos; mode[i] = Mode.Dead; Blocked[i] = yieldT[i] = backT[i] = slip[i] = 0; softT[i] = 3f; side[i] = 0; returning[i] = false; seen[i] = true; }
    /// Where an idle unit walks back to after it stepped aside. MoveDriver sets it to the formation slot.
    public void SetHome(int i, Vector2 p) => home[i] = p;
    public Vector2 Home(int i) => home[i];

    [MethodImpl(MethodImplOptions.AggressiveInlining)] bool Friend(Agents a, int i, int j) => TeamOf[a.Player[i]] == TeamOf[a.Player[j]];
    [MethodImpl(MethodImplOptions.AggressiveInlining)] bool Touches(Agents a, int i, int j, bool friend) => (a.Move[i] == MoveClass.Air) == (a.Move[j] == MoveClass.Air) && !(friend && (((Flags[i] | Flags[j]) & SteerFlag.Ghost) != 0 || (slip[i] > 0 || slip[j] > 0) && Slips(i, j)));
    /// Two friends stop colliding while one of them is slipping through. Same-way traffic keeps its spacing unless it has been jammed for long.
    bool Slips(int i, int j) { if (mode[i] == Mode.Moving && mode[j] == Mode.Moving && dir[i].X * dir[j].X + dir[i].Y * dir[j].Y > .5f) return MathF.Max(slip[i], slip[j]) > 1.2f; return true; }
    static bool Free(GridMap m, MoveClass c, float x, float y) { int X = (int)x, Y = (int)y; return x >= 0 && y >= 0 && X < m.W && Y < m.H && m.Passable(c, Y * m.W + X); }

    public void Step(Agents a, Vector2[] want, GridMap map, ISpatial sp, float dt) {
        int n = a.Count; tick++; pairs = 0; walls = 0;
        for (int i = 0; i < n; i++) {
            if (!a.Alive[i] || a.Mass[i] >= 1e5f) { seen[i] = false; mode[i] = Mode.Dead; continue; }
            Vector2 p = a.Pos[i]; if (!seen[i]) { Reset(i, p); }
            // moved from outside (knock-back, teleport): that place becomes home
            if (Vector2.DistanceSquared(p, last[i]) > .0025f) { home[i] = p; returning[i] = false; softT[i] = 3f; }
            start[i] = p; float s = DetMath.Len(want[i]), ms = MathF.Max(a.MaxSpeed[i], .01f); Mode m = a.Anchored[i] ? Mode.Anchored : s > .02f ? Mode.Moving : Mode.Idle;
            inside[i] = !Free(map, a.Move[i], p.X, p.Y);
            if (inside[i] && m != Mode.Moving && Escape(a, map, i, out Vector2 e)) { m = Mode.Moving; dir[i] = e; ps[i] = ms * .5f; home[i] = p; }
            else if (m == Mode.Moving) { dir[i] = want[i] / s; ps[i] = s; }
            else { dir[i] = Vector2.Zero; ps[i] = 0; }
            if (m == Mode.Idle && mode[i] != Mode.Idle) { if (mode[i] != Mode.Dead && Vector2.DistanceSquared(home[i], p) > .36f) home[i] = p; returning[i] = false; yieldT[i] = 0; softT[i] = 3f; backT[i] = 0; }
            if (m != Mode.Idle) { if (m == Mode.Moving) home[i] = p; returning[i] = false; }
            if (m != Mode.Moving) { Blocked[i] = 0; side[i] = 0; slip[i] = 0; }
            else if ((Flags[i] & SteerFlag.Through) == 0) slip[i] = 0;
            else if (Blocked[i] > 2.4f) slip[i] = 2.2f; else if (Blocked[i] > .8f) slip[i] = MathF.Max(slip[i], 1.1f); else if (slip[i] > 0) slip[i] -= dt;
            mode[i] = m;
        }
        for (int i = 0; i < n; i++) if (mode[i] != Mode.Dead) Plan(a, map, sp, i, dt);
        Solve(a, map);
        Commit(a, map, dt);
    }

    // ------------------------------------------------------------------ planning
    void Plan(Agents a, GridMap map, ISpatial sp, int i, float dt) {
        Mode mi = mode[i]; Vector2 p = start[i]; float r = a.Radius[i], ms = a.MaxSpeed[i]; float look = mi == Mode.Moving ? Look : mi == Mode.Idle ? 2.4f : .95f;
        int c = sp.Query(p, r + look, q); int k = 0; bool retreat = (Flags[i] & SteerFlag.Retreat) != 0; Vector2 u = dir[i];
        Vector2 yv = Vector2.Zero, soft = Vector2.Zero; float urgent = 1e9f; bool homeThreat = false; float far = 1e9f; int farAt = 0;
        for (int z = 0; z < c; z++) {
            int j = q[z]; if (j == i || (uint)j >= (uint)cap || mode[j] == Mode.Dead) continue; bool fr = Friend(a, i, j); if (!Touches(a, i, j, fr)) continue;
            float dx = start[j].X - p.X, dy = start[j].Y - p.Y, R = r + a.Radius[j], dd = dx * dx + dy * dy;
            float reach = R + (ms + a.MaxSpeed[j]) * dt * 1.3f + .22f;
            if (j > i && dd < reach * reach && pairs < pI.Length) AddPair(a, i, j, R, dx, dy, dd, fr);
            Mode mj = mode[j];
            if (mi == Mode.Moving) {
                float along = dx * u.X + dy * u.Y; if (along < -.35f * R) continue;
                float d = MathF.Sqrt(dd) - R; if (d > look) continue;
                int at; if (k < PN) at = k++; else { if (d >= far) continue; at = farAt; }
                float w = 1f, pad = Pad; bool same = false;
                if (mj == Mode.Moving) {
                    float dot = dir[j].X * u.X + dir[j].Y * u.Y; same = dot > .5f;
                    if (dot < -.3f) pad = Pad + .06f;
                    if (fr) { if ((Flags[j] & SteerFlag.Retreat) != 0 && !retreat) w = 1.6f; else if (retreat) w = .55f; }
                } else if (mj == Mode.Idle && fr) w = (Flags[j] & SteerFlag.Hold) != 0 ? 1f : .5f;
                if (Blocked[i] > .8f) pad = .01f;
                float RR = R + pad; nx[at] = dx; ny[at] = dy; nc[at] = dd - RR * RR; nvx[at] = a.Vel[j].X; nvy[at] = a.Vel[j].Y; nw[at] = same ? -w : w; nd[at] = d;
                if (k == PN) { far = -1; for (int t = 0; t < PN; t++) if (nd[t] > far) { far = nd[t]; farAt = t; } }
            } else if (mi == Mode.Idle && fr) {
                if (mj == Mode.Moving && ps[j] > .3f) {
                    // corridor swept by the mover in the next fraction of a second
                    Vector2 uj = dir[j]; float ahead = -(dx * uj.X + dy * uj.Y), lat = uj.X * -dy - uj.Y * -dx, reachAhead = R + MathF.Min(2.2f, ps[j] * .6f);   // lat > 0: we are left of its path
                    float hx = home[i].X - start[j].X, hy = home[i].Y - start[j].Y, ha = hx * uj.X + hy * uj.Y, hl = uj.X * hy - uj.Y * hx;
                    if (ha > -R && ha < reachAhead + .4f && MathF.Abs(hl) < R + .15f) homeThreat = true;
                    if (ahead > 0 && ahead < reachAhead && MathF.Abs(lat) < R + .1f && ahead < urgent) {
                        urgent = ahead; float sg = lat > -.08f ? 1f : -1f; Vector2 perp = new(-uj.Y * sg, uj.X * sg);
                        if (!Free(map, a.Move[i], p.X + perp.X * (r + .3f), p.Y + perp.Y * (r + .3f))) perp = -perp;
                        float need = R + .1f - MathF.Abs(lat), t = MathF.Max(.12f, (ahead - R * .6f) / MathF.Max(.5f, ps[j])); yv = perp * Math.Clamp(need / t, .4f * ms, ms);
                    }
                } else if (mj == Mode.Idle && softT[i] > 0) {
                    float d = MathF.Sqrt(dd), gap = d - R; if (gap < SoftPad * .6f) { float s = (SoftPad - gap) * .25f / dt; if (d > 1e-4f) { soft.X -= dx / d * s; soft.Y -= dy / d * s; } else soft.X += i < j ? -s : s; }
                }
            }
        }
        Vector2 v = Vector2.Zero; bool strafe = false; float maxs = MathF.Max(ms, ps[i]);
        if (mi == Mode.Moving) v = Choose(a, map, i, k, p, r, u, maxs);
        else if (mi == Mode.Idle && (Flags[i] & SteerFlag.Hold) == 0) {
            strafe = true;
            if (urgent < 1e8f) { v = yv; yieldT[i] = .3f; returning[i] = false; }
            else if (yieldT[i] > 0) yieldT[i] -= dt;
            else {
                Vector2 h = home[i] - p; float hd = DetMath.Len(h);
                if (homeThreat) { }
                else if (hd > .2f || (returning[i] && hd > .02f)) {
                    returning[i] = true; v = h / hd * MathF.Min(ms * .7f, hd / dt); backT[i] = DetMath.Len(ctrl[i]) < .1f * ms ? backT[i] + dt : MathF.Max(0, backT[i] - dt);
                    if (backT[i] > 1f) { home[i] = p; returning[i] = false; v = Vector2.Zero; backT[i] = 0; }   // the old place is taken: settle here
                } else {
                    returning[i] = false; backT[i] = 0; float sl = DetMath.Len(soft);
                    if (softT[i] > 0) { softT[i] -= dt; if (sl > .06f) { v = sl > .6f ? soft * (.6f / sl) : soft; home[i] = p + v * dt; } }
                }
            }
        }
        Drive(a, i, v, strafe, dt); next[i] = p + ctrl[i] * dt;
    }

    Vector2 Choose(Agents a, GridMap map, int i, int k, Vector2 p, float r, Vector2 u, float maxs) {
        float sp = ps[i], inv = 1f / MathF.Max(.3f, sp), T = Horizon, invT = 1f / T; float stuck = Blocked[i]; int lastSide = side[i];
        // head-on traffic or a queue in front?
        bool headOn = false, queue = false; for (int t = 0; t < k; t++) { if (nvx[t] * u.X + nvy[t] * u.Y < -.3f && nd[t] < 2.6f) headOn = true; if (nw[t] < 0 && nd[t] < .35f && nx[t] * u.X + ny[t] * u.Y > .7f * r) queue = true; }
        if (stuck > 1.6f) lastSide = ((int)(stuck / .8f) & 1) == 0 ? 1 : -1;
        float best = 1e9f; int bi = 13; MoveClass mc = a.Move[i]; bool wall = near[i] = NearWall(map, mc, p, r + .75f);
        for (int s = 0; s < 14; s++) {
            float f = cf[s], cost = 1f - f * cc[s]; int sd = cs[s] == 0 ? 0 : cs[s] > 0 ? 1 : -1;
            if (sd != 0) {
                cost += sd > 0 ? headOn ? .14f : .02f : 0f;                            // keep right
                if (lastSide != 0) cost += sd == lastSide ? -.05f : .10f;               // stick to the chosen side
                if (queue && stuck < .8f && cc[s] < .7f) cost += .35f;                  // wait in line instead of walking around it
            }
            if (cost >= best) continue;
            float hx = u.X * cc[s] - u.Y * cs[s], hy = u.Y * cc[s] + u.X * cs[s];
            if (wall && s != 0 && f > 0 && !inside[i]) { if (!Free(map, mc, p.X + hx * (r + .15f), p.Y + hy * (r + .15f))) cost += .6f; else if (!Free(map, mc, p.X + hx * (r + .7f), p.Y + hy * (r + .7f))) cost += .15f; }
            float vx = hx * f * sp, vy = hy * f * sp, pen = 0;
            for (int t = 0; t < k; t++) {
                float wx = vx - nvx[t], wy = vy - nvy[t], b = nx[t] * wx + ny[t] * wy; if (b <= 0) continue;
                float w = nw[t]; if (w < 0) w = -w; float pn;
                if (nc[t] <= 0) { float cl = b / MathF.Sqrt(nx[t] * nx[t] + ny[t] * ny[t] + 1e-6f) * inv; pn = 1.7f * w * (cl > 1f ? 1f : cl); }
                else {
                    float ww = wx * wx + wy * wy, disc = b * b - ww * nc[t]; if (disc <= 0) continue; float tt = (b - MathF.Sqrt(disc)) / ww; if (tt >= T) continue;
                    float g = 1f - tt * invT, cl = MathF.Sqrt(ww) * inv; pn = 1.7f * w * g * g * (cl > 1f ? 1f : cl);
                }
                if (pn > pen) { pen = pn; if (cost + pen >= best) break; }
            }
            cost += pen; if (cost < best) { best = cost; bi = s; if (s == 0 && pen == 0) break; }
        }
        side[i] = bi == 0 ? (sbyte)0 : cs[bi] == 0 ? side[i] : cs[bi] > 0 ? (sbyte)1 : (sbyte)-1;
        float ff = cf[bi] * sp; return new Vector2((u.X * cc[bi] - u.Y * cs[bi]) * ff, (u.Y * cc[bi] + u.X * cs[bi]) * ff);
    }

    // turn rate, turn-before-walk, acceleration and braking (research 23)
    void Drive(Agents a, int i, Vector2 v, bool strafe, float dt) {
        float s = DetMath.Len(v), ac = a.Accel[i] > 0 ? a.Accel[i] : a.MaxSpeed[i] * 10f, br = Brake[i] > 0 ? Brake[i] : ac * 2f, step = a.TurnRate[i] * dt; Vector2 look = !strafe && s > .05f ? v : Face[i];
        if (!strafe && s > .05f && mode[i] == Mode.Moving && s < .4f * ps[i]) look = dir[i];           // creeping in a queue: look along the route, do not twitch
        if (look != Vector2.Zero) {
            float want = DetMath.Angle(look), diff = DetMath.Wrap(want - a.Facing[i]);
            if (!strafe && s > .05f) {
                bool heavy = a.TurnRate[i] < 5f; float cone = heavy ? .35f : 1.309f, left = MathF.Max(0, MathF.Abs(diff) - step);
                float off = left; if (look != v) { off = MathF.Abs(DetMath.Wrap(DetMath.Angle(v) - a.Facing[i])); if (off < 1.6f) off = 0; }   // may side-step while queueing
                if (off > cone) v = Vector2.Zero; else if (heavy && left > .02f) v *= .6f;
            }
            a.Facing[i] = DetMath.Wrap(a.Facing[i] + Math.Clamp(diff, -step, step));
        }
        Vector2 dv = v - ctrl[i]; float dl = DetMath.Len(dv), lim = (dv.X * ctrl[i].X + dv.Y * ctrl[i].Y < 0 && v.LengthSquared() <= ctrl[i].LengthSquared() ? br : ac) * dt; if (strafe) lim = MathF.Max(lim, br * dt);
        ctrl[i] = dl <= lim ? v : ctrl[i] + dv * (lim / dl);
    }

    // ------------------------------------------------------------------ contacts
    static float InvMass(float m) { m = MathF.Max(.2f, m); return 1f / (m * MathF.Sqrt(m)); }

    void AddPair(Agents a, int i, int j, float R, float dx, float dy, float dd, bool fr) {
        Mode mi = mode[i], mj = mode[j]; float wi = InvMass(a.Mass[i]), wj = InvMass(a.Mass[j]);
        if (mi == Mode.Anchored) wi = 0; if (mj == Mode.Anchored) wj = 0;
        if (fr) {
            if (mi == Mode.Idle && mj == Mode.Moving) wi *= (Flags[i] & SteerFlag.Hold) != 0 ? 0 : 4f; else if (mj == Mode.Idle && mi == Mode.Moving) wj *= (Flags[j] & SteerFlag.Hold) != 0 ? 0 : 4f;
            else if (mi == Mode.Moving && mj == Mode.Moving) {
                Vector2 m = dir[i] + dir[j]; if (m.X * m.X + m.Y * m.Y > 2.5f) { float s = .4f * (dx * m.X + dy * m.Y) / MathF.Sqrt(dd + 1e-6f); wi *= 1f + s; wj *= 1f - s; }   // the one in front is not shoved by the queue
            }
            bool ri = (Flags[i] & SteerFlag.Retreat) != 0, rj = (Flags[j] & SteerFlag.Retreat) != 0; if (ri != rj) { if (ri) wi *= .15f; else wj *= .15f; }
        } else {
            // enemies are walls for each other: nobody gets pushed out of a held gap by walking into it
            bool si = (Flags[i] & SteerFlag.Shove) != 0 && a.Mass[j] <= ShoveMass, sj = (Flags[j] & SteerFlag.Shove) != 0 && a.Mass[i] <= ShoveMass;
            if (si && !sj) { wi = 0; wj = 1; } else if (sj && !si) { wj = 0; wi = 1; }
            else if (mi == Mode.Moving && mj == Mode.Idle) wj = 0; else if (mj == Mode.Moving && mi == Mode.Idle) wi = 0;
        }
        float sum = wi + wj; pI[pairs] = i; pJ[pairs] = j; pR[pairs] = R; pW[pairs] = sum > 0 ? wi / sum : -1f; pairs++;
    }

    void Solve(Agents a, GridMap map) {
        int n = a.Count; for (int i = 0; i < n; i++) if (mode[i] != Mode.Dead && a.Move[i] != MoveClass.Air && (NearWall(map, a.Move[i], start[i], a.Radius[i] + a.MaxSpeed[i] * .08f + .25f) || inside[i])) wallList[walls++] = i;
        int it = 0; float worst = 0;
        for (; it < MaxIterations; it++) {
            worst = 0;
            if ((it & 1) == 0) for (int k = 0; k < pairs; k++) Push(k, ref worst); else for (int k = pairs - 1; k >= 0; k--) Push(k, ref worst);
            for (int k = 0; k < walls; k++) { int i = wallList[k]; if (!inside[i]) WallPush(map, a.Move[i], ref next[i], a.Radius[i]); else if (it == 0) Eject(a, map, i); }
            if (it + 1 >= MinIterations && worst < OverlapGoal) { it++; break; }
        }
        LastIterations = it; LastPairs = pairs;
    }

    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    void Push(int k, ref float worst) {
        int i = pI[k], j = pJ[k]; float dx = next[j].X - next[i].X, dy = next[j].Y - next[i].Y, R = pR[k], dd = dx * dx + dy * dy; if (dd >= R * R) return;
        float d = MathF.Sqrt(dd), o = R - d, w = pW[k], gain = 1f; if (w < 0) { w = .5f; gain = .1f; } else if (o > worst) worst = o;
        if (d > 1e-4f) { dx /= d; dy /= d; } else { dx = (i & 1) == 0 ? .8f : .6f; dy = (i & 1) == 0 ? .6f : -.8f; }
        o *= gain; float oi = o * w, oj = o - oi; next[i].X -= dx * oi; next[i].Y -= dy * oi; next[j].X += dx * oj; next[j].Y += dy * oj;
    }

    static bool NearWall(GridMap m, MoveClass c, Vector2 p, float r) {
        int x0 = (int)MathF.Floor(p.X - r), x1 = (int)MathF.Floor(p.X + r), y0 = (int)MathF.Floor(p.Y - r), y1 = (int)MathF.Floor(p.Y + r); if (x0 < 0 || y0 < 0 || x1 >= m.W || y1 >= m.H) return true;
        for (int y = y0; y <= y1; y++) { int o = y * m.W; for (int x = x0; x <= x1; x++) if (!m.Passable(c, o + x)) return true; }
        return false;
    }

    // circle against blocked cells; repeated once because leaving one cell may touch the next
    static void WallPush(GridMap m, MoveClass c, ref Vector2 p, float r) {
        for (int rep = 0; rep < 2; rep++) {
            p.X = Math.Clamp(p.X, r, m.W - r); p.Y = Math.Clamp(p.Y, r, m.H - r); bool hit = false;
            int x0 = Math.Max(0, (int)(p.X - r)), x1 = Math.Min(m.W - 1, (int)(p.X + r)), y0 = Math.Max(0, (int)(p.Y - r)), y1 = Math.Min(m.H - 1, (int)(p.Y + r));
            for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
                if (m.Passable(c, y * m.W + x)) continue;
                float qx = p.X < x ? x : p.X > x + 1 ? x + 1 : p.X, qy = p.Y < y ? y : p.Y > y + 1 ? y + 1 : p.Y, dx = p.X - qx, dy = p.Y - qy, dd = dx * dx + dy * dy; if (dd >= r * r - 1e-6f) continue;
                hit = true;
                if (dd > 1e-8f) { float d = MathF.Sqrt(dd), s = (r - d) / d; p.X += dx * s; p.Y += dy * s; }
                else {   // centre inside the cell: leave by the nearest open side
                    float l = p.X - x, ri = x + 1 - p.X, t = p.Y - y, b = y + 1 - p.Y; if (!Free(m, c, x - .5f, y + .5f)) l = 9; if (!Free(m, c, x + 1.5f, y + .5f)) ri = 9; if (!Free(m, c, x + .5f, y - .5f)) t = 9; if (!Free(m, c, x + .5f, y + 1.5f)) b = 9;
                    float mn = MathF.Min(MathF.Min(l, ri), MathF.Min(t, b)); if (mn > 8) continue; if (mn == l) p.X = x - r; else if (mn == ri) p.X = x + 1 + r; else if (mn == t) p.Y = y - r; else p.Y = y + 1 + r;
                }
            }
            if (!hit) return;
        }
    }

    // The unit stands on ground it may not use: flooded (walk out) or a building was put on it (slide out).
    bool Escape(Agents a, GridMap m, int i, out Vector2 d) {
        d = Vector2.Zero; Vector2 p = start[i]; int cx = Math.Clamp((int)p.X, 0, m.W - 1), cy = Math.Clamp((int)p.Y, 0, m.H - 1); float best = 1e9f; MoveClass c = a.Move[i];
        for (int rad = 1; rad <= 16; rad++) {
            if (best < 1e8f && (rad - 1.5f) * (rad - 1.5f) > best) break;
            for (int y = cy - rad; y <= cy + rad; y++) { bool edge = y == cy - rad || y == cy + rad; for (int x = cx - rad; x <= cx + rad; x += edge ? 1 : 2 * rad) {
                if ((uint)x >= (uint)m.W || (uint)y >= (uint)m.H || !m.Passable(c, y * m.W + x)) continue; float dx = x + .5f - p.X, dy = y + .5f - p.Y, dd = dx * dx + dy * dy; if (dd < best) { best = dd; d = new Vector2(dx, dy); }
            } }
        }
        if (best > 1e8f) return false; d = DetMath.Norm(d); return true;
    }
    void Eject(Agents a, GridMap m, int i) { if (m.Occupied[m.CellOf(start[i])] == 0 || a.Move[i] == MoveClass.Air) return; if (Escape(a, m, i, out Vector2 d)) next[i] = start[i] + d * .3f; }

    // ------------------------------------------------------------------ commit
    void Commit(Agents a, GridMap map, float dt) {
        float inv = 1f / dt;
        for (int i = 0; i < a.Count; i++) {
            if (mode[i] == Mode.Dead) continue; Vector2 d = next[i] - start[i]; float l = DetMath.Len(d), max = MathF.Max(a.MaxSpeed[i], ps[i]) * dt + .2f; if (l > max) d *= max / l;
            Vector2 p = start[i] + d; if (p.X < 0 || p.Y < 0 || p.X >= map.W || p.Y >= map.H) p = Vector2.Clamp(p, new Vector2(.01f), new Vector2(map.W - .01f, map.H - .01f)); d = p - start[i];
            a.Pos[i] = last[i] = p; a.Vel[i] = d * inv;
            // the controlled part of the motion survives into the next tick, shoves do not
            float cl = ctrl[i].LengthSquared(); if (cl > 1e-6f) { float f = Math.Clamp((d.X * ctrl[i].X + d.Y * ctrl[i].Y) * inv / cl, 0, 1); ctrl[i] *= f; }
            if (mode[i] == Mode.Moving) { float g = (d.X * dir[i].X + d.Y * dir[i].Y) * inv; Blocked[i] = g < .1f * ps[i] ? Blocked[i] + dt : MathF.Max(0, Blocked[i] - 2f * dt); }
        }
        LastMaxOverlap = 0; for (int k = 0; k < pairs; k++) { Vector2 d = a.Pos[pJ[k]] - a.Pos[pI[k]]; float o = pR[k] - DetMath.Len(d); if (o > LastMaxOverlap) LastMaxOverlap = o; }
    }

    // ------------------------------------------------------------------ save games and checksums
    public void Save(BinaryWriter w, int count) {
        w.Write(tick); w.Write(count); for (int i = 0; i < count; i++) { w.Write((byte)mode[i]); w.Write(seen[i]); w.Write(returning[i]); w.Write(side[i]); w.Write((byte)Flags[i]); w.Write(Brake[i]); w.Write(Blocked[i]); w.Write(yieldT[i]); w.Write(softT[i]); w.Write(backT[i]); w.Write(slip[i]); V(w, ctrl[i]); V(w, last[i]); V(w, home[i]); V(w, Face[i]); }
        static void V(BinaryWriter w, Vector2 v) { w.Write(v.X); w.Write(v.Y); }
    }
    public void Load(BinaryReader r) {
        tick = r.ReadInt32(); int count = r.ReadInt32(); Array.Clear(seen); Array.Clear(mode);
        for (int i = 0; i < count; i++) { mode[i] = (Mode)r.ReadByte(); seen[i] = r.ReadBoolean(); returning[i] = r.ReadBoolean(); side[i] = r.ReadSByte(); Flags[i] = (SteerFlag)r.ReadByte(); Brake[i] = r.ReadSingle(); Blocked[i] = r.ReadSingle(); yieldT[i] = r.ReadSingle(); softT[i] = r.ReadSingle(); backT[i] = r.ReadSingle(); slip[i] = r.ReadSingle(); ctrl[i] = V(r); last[i] = V(r); home[i] = V(r); Face[i] = V(r); }
        static Vector2 V(BinaryReader r) { float x = r.ReadSingle(); return new Vector2(x, r.ReadSingle()); }
    }
}
