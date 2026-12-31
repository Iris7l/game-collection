// Movement watchdog. Watches every unit that is supposed to be travelling and records three kinds of failure:
//   stall    - stayed within StallRadius for StallTicks (acceptance line: nobody longer than 3 s)
//   jitter   - walked a lot in the window but ended where it started (twitching in place)
//   noroute  - kept moving but did not get closer to its goal for NoProgressTicks (circling, wrong way)
// Pure integer/float state in flat arrays, no allocation per tick.
using System;
using System.Collections.Generic;
using System.Numerics;
namespace Rts.Tools;

public sealed class StuckEvent {
    public string Kind { get; set; } public int Unit { get; set; } public string Type { get; set; } public int Player { get; set; }
    public int Tick { get; set; } public int Ticks { get; set; } public float X { get; set; } public float Y { get; set; }
}

public sealed class StuckDetector {
    public int StallTicks = 60; public float StallRadius = .5f;
    public int WindowTicks = 60; public float JitterPath = 3f, JitterNet = .5f;
    public int NoProgressTicks = 200; public float ProgressStep = 1f;
    public int MaxEvents = 64;                              // per match, the count keeps going after that
    public readonly List<StuckEvent> Events = new();
    public int StallCount, JitterCount, NoRouteCount, LongestStall;

    int cap; int[] id = Array.Empty<int>(), anchorTick, winTick, bestTick; Vector2[] anchor, winPos, last; float[] path, best; byte[] flags; int[] openEvent;

    void Grow(int n) {
        if (n <= cap) return; int c = Math.Max(n, Math.Max(256, cap * 2)); int old = cap; cap = c;
        Array.Resize(ref id, c); Array.Resize(ref anchorTick, c); Array.Resize(ref winTick, c); Array.Resize(ref bestTick, c); Array.Resize(ref anchor, c); Array.Resize(ref winPos, c);
        Array.Resize(ref last, c); Array.Resize(ref path, c); Array.Resize(ref best, c); Array.Resize(ref flags, c); Array.Resize(ref openEvent, c);
        for (int i = old; i < c; i++) { id[i] = -1; openEvent[i] = -1; }
    }

    void Reset(int s, int tick, in UnitProbe u) {
        id[s] = u.Id; anchorTick[s] = winTick[s] = bestTick[s] = tick; anchor[s] = winPos[s] = last[s] = u.Pos; path[s] = 0; best[s] = u.GoalDistance; flags[s] = 0; openEvent[s] = -1;
    }

    /// Call once per simulation tick for every slot. Units that are dead, idle or waiting are reset.
    public void Observe(int slot, int tick, in UnitProbe u) {
        Grow(slot + 1);
        if (!u.Alive || !u.WantsMove || u.Waiting) { id[slot] = -1; openEvent[slot] = -1; return; }
        if (id[slot] != u.Id) { Reset(slot, tick, u); return; }
        path[slot] += Vector2.Distance(last[slot], u.Pos); last[slot] = u.Pos;

        // stall
        if (Vector2.DistanceSquared(anchor[slot], u.Pos) > StallRadius * StallRadius) { anchor[slot] = u.Pos; anchorTick[slot] = tick; flags[slot] &= 0xFE; openEvent[slot] = -1; }
        else {
            int t = tick - anchorTick[slot]; if (t > LongestStall) LongestStall = t;
            if (t >= StallTicks) {
                if ((flags[slot] & 1) == 0) { flags[slot] |= 1; StallCount++; openEvent[slot] = Add("stall", slot, tick - t, t, u); }
                else if (openEvent[slot] >= 0) Events[openEvent[slot]].Ticks = t;
            }
        }
        // jitter
        if (tick - winTick[slot] >= WindowTicks) {
            bool j = path[slot] > JitterPath && Vector2.DistanceSquared(winPos[slot], u.Pos) < JitterNet * JitterNet;
            if (j && (flags[slot] & 2) == 0) { flags[slot] |= 2; JitterCount++; Add("jitter", slot, winTick[slot], tick - winTick[slot], u); }
            if (!j) flags[slot] &= 0xFD;
            winTick[slot] = tick; winPos[slot] = u.Pos; path[slot] = 0;
        }
        // no progress along the route
        if (!float.IsNaN(u.GoalDistance)) {
            if (float.IsNaN(best[slot]) || u.GoalDistance < best[slot] - ProgressStep || u.GoalDistance > best[slot] + 25f) { best[slot] = u.GoalDistance; bestTick[slot] = tick; flags[slot] &= 0xFB; }
            else if (tick - bestTick[slot] >= NoProgressTicks && (flags[slot] & 5) == 0) { flags[slot] |= 4; NoRouteCount++; Add("noroute", slot, bestTick[slot], tick - bestTick[slot], u); }
        }
    }

    int Add(string kind, int slot, int from, int ticks, in UnitProbe u) {
        if (Events.Count >= MaxEvents) return -1;
        Events.Add(new StuckEvent { Kind = kind, Unit = u.Id, Type = u.Type, Player = u.Player, Tick = from, Ticks = ticks, X = MathF.Round(u.Pos.X, 1), Y = MathF.Round(u.Pos.Y, 1) }); return Events.Count - 1;
    }
}
