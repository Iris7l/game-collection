// Shared contracts. READ-ONLY for module authors. Pure C#, no Godot types. Units: 1.0 = one grid cell = ~1 metre.
// The simulation is fixed-tick and deterministic: no wall clock, no System.Random, no iteration over Dictionary/HashSet
// where order matters, no multithreading that can change results.
using System;
using System.Numerics;
namespace Rts.Core;

public static class SimConst { public const int TicksPerSecond = 20; public const float Dt = 1f / TicksPerSecond; public const int MaxPlayers = 8; }

/// Movement classes are theme-neutral. Air ignores ground cost entirely.
public enum MoveClass : byte { Light, Heavy, Amphibious, Naval, Air }

/// Deterministic RNG (xorshift). Every system that needs chance receives one.
public sealed class Rng {
    ulong s; public Rng(ulong seed) { s = seed == 0 ? 0x9E3779B97F4A7C15UL : seed; }
    public ulong Next() { s ^= s << 13; s ^= s >> 7; s ^= s << 17; return s; }
    public int Range(int minIncl, int maxExcl) => minIncl + (int)(Next() % (ulong)Math.Max(1, maxExcl - minIncl));
    public float Float() => (Next() >> 40) / (float)(1 << 24);
    public float Range(float a, float b) => a + (b - a) * Float();
    public ulong State { get => s; set => s = value; }
}

/// The walkable world. Terrain may CHANGE during a match (water level, destroyed walls, new buildings), so everything
/// built on it must react to Version / dirty chunks instead of assuming a static map.
public sealed class GridMap {
    public const int ChunkSize = 16; public const byte Blocked = 255;
    public readonly int W, H, ChunksX, ChunksY;
    public readonly float[] Height;            // ground height in metres, per cell
    public readonly byte[] Terrain;            // terrain type id (meaning is data-driven)
    public readonly byte[][] Cost;             // [MoveClass][cell]: 1 = normal, 2..254 = slower, 255 = impassable terrain
    public readonly ushort[] Occupied;         // >0 = a building/obstacle footprint covers the cell (blocks all but Air)
    public readonly int[] ChunkVersion;        // bumped whenever a cell of the chunk changes
    public int Version { get; private set; }
    public GridMap(int w, int h) {
        W = w; H = h; ChunksX = (w + ChunkSize - 1) / ChunkSize; ChunksY = (h + ChunkSize - 1) / ChunkSize;
        Height = new float[w * h]; Terrain = new byte[w * h]; Occupied = new ushort[w * h]; ChunkVersion = new int[ChunksX * ChunksY];
        Cost = new byte[5][]; for (int m = 0; m < 5; m++) { Cost[m] = new byte[w * h]; Array.Fill(Cost[m], (byte)1); }
    }
    public int Idx(int x, int y) => y * W + x;
    public bool In(int x, int y) => (uint)x < (uint)W && (uint)y < (uint)H;
    public int CellOf(Vector2 p) => Idx(Math.Clamp((int)p.X, 0, W - 1), Math.Clamp((int)p.Y, 0, H - 1));
    public Vector2 Center(int i) => new(i % W + .5f, i / W + .5f);
    public byte CostAt(MoveClass m, int i) => m == MoveClass.Air ? (byte)1 : Occupied[i] > 0 ? Blocked : Cost[(int)m][i];
    public bool Passable(MoveClass m, int i) => CostAt(m, i) != Blocked;
    public void Touch(int x, int y) { Version++; ChunkVersion[(y / ChunkSize) * ChunksX + x / ChunkSize] = Version; }
    public void SetCost(MoveClass m, int x, int y, byte c) { int i = Idx(x, y); if (Cost[(int)m][i] != c) { Cost[(int)m][i] = c; Touch(x, y); } }
    public void Occupy(int x, int y, int w, int h, ushort id) { for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) if (In(i, j)) { Occupied[Idx(i, j)] = id; Touch(i, j); } }
}

/// Structure-of-arrays agent store shared by pathing, steering, spatial queries and vision. Index = slot. Slots are reused; Alive tells.
public sealed class Agents {
    public int Count;                      // highest used slot + 1
    public readonly int Capacity;
    public readonly bool[] Alive; public readonly byte[] Player; public readonly MoveClass[] Move;
    public readonly Vector2[] Pos, Vel; public readonly float[] Facing;              // Facing in radians, 0 = +X
    public readonly float[] Radius, MaxSpeed, Accel, TurnRate, Sight;                // metres, m/s, m/s^2, rad/s, metres
    public readonly float[] Mass;                                                    // pushing priority: heavy units shove light ones
    public readonly bool[] Anchored;                                                 // true = holding ground / attacking / building: do not push away
    public Agents(int cap) {
        Capacity = cap; Alive = new bool[cap]; Player = new byte[cap]; Move = new MoveClass[cap]; Pos = new Vector2[cap]; Vel = new Vector2[cap]; Facing = new float[cap];
        Radius = new float[cap]; MaxSpeed = new float[cap]; Accel = new float[cap]; TurnRate = new float[cap]; Sight = new float[cap]; Mass = new float[cap]; Anchored = new bool[cap];
    }
}

/// Group movement service. A "flow" is a shared destination field; many units share one.
public interface IPathing {
    int Request(Vector2 goal, MoveClass move, float maxRadius);              // returns flow id at once; work may be spread over ticks
    int RequestCells(ReadOnlySpan<int> goalCells, MoveClass move, float maxRadius); // e.g. all cells around a building
    void Retain(int flow); void Release(int flow);                            // ref-counted
    bool Ready(int flow);
    Vector2 Direction(int flow, Vector2 pos);                                 // unit vector to follow, zero at goal; smooth between cells
    float Distance(int flow, Vector2 pos);                                    // approx travel distance, PositiveInfinity if unreachable
    Vector2 NearestReachable(Vector2 from, Vector2 goal, MoveClass move);     // where to go when the goal itself cannot be reached
    void Tick(int budgetCells);                                               // called once per sim tick; rebuilds fields touched by map changes
}

/// Local movement. Desired velocity in, real position/velocity/facing out.
public interface ISteering { void Step(Agents a, Vector2[] desiredVel, GridMap map, ISpatial spatial, float dt); }

public interface ISpatial {
    void Rebuild(Agents a);
    int Query(Vector2 p, float r, Span<int> result);                          // alive agents whose edge is inside r, deterministic order
}

/// Per-player visibility: 0 = never seen, 1 = explored, 2 = visible now. High ground may see down, not up.
public interface IVision {
    void Tick(Agents a, GridMap map);
    byte State(int player, int cell); bool Visible(int player, Vector2 p);
    byte[] Layer(int player);                                                 // raw W*H array for the renderer
    void Reveal(int player, Vector2 p, float radius, int ticks);
}
