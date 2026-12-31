// The finished map: everything the simulation, the renderer and the computer opponents need, with no engine types.
using System;
using System.Collections.Generic;
using System.Numerics;
using Rts.Core;
namespace Rts.MapGen;

/// Terrain ids stored in GridMap.Terrain. Looks come from the id, walking rules from id plus water depth.
public static class Terrain {
    public const byte Deep = 0, Flat = 1, Mud = 2, Low = 3, Upland = 4, Ramp = 5, Cliff = 6, Rock = 7, Road = 8, KilnFloor = 9, Beach = 10, Bridge = 11;
    public static readonly string[] Names = { "deep", "flat", "mud", "lowland", "upland", "ramp", "cliff", "rock", "road", "kiln_floor", "beach", "bridge" };
    public static readonly string[] NamesZh = { "深槽", "滩涂", "泥沼", "低台地", "台地", "坡道", "崖壁", "礁岩", "古道", "窑床", "缓滩", "石桥" };
    public static bool Blocks(byte t) => t == Cliff || t == Rock;
}
public enum Template : byte { TwinRidge, Atoll, Delta, Causeway, Archipelago, Backwash, Fjord, OldHarbor }

public sealed class MapObject {
    public string Type;                    // upland_pit, flat_pit, glaze_node, wreck, lighthouse, sunken_kiln, beacon
    public int X, Y, W, H, Amount, Base = -1;   // top-left cell, footprint, stock, index into Bases (-1 = stands alone)
    public float Rot; public Vector2 Center => new(X + W * .5f, Y + H * .5f);
}
public sealed class BaseSite {
    public string Kind;                    // main, natural, third, shore, bar, island
    public Vector2 Pos;                    // where a depot (or a main kiln) wants to stand; always a legal 5x5 or 3x3 footprint
    public int Player = -1;                // whose half it lies in; -1 = contested
    public int Size = 3; public int Clay, Glaze; public float Height;
}
public sealed class PlayerStart { public Vector2 Pos, RampTop, RampBottom; public Vector2[] Workers; public float Facing; }
public sealed class Prop { public string Type; public float X, Y, Rot, Scale; }

public sealed class MapData {
    public string Name = "", Title = "", Text = ""; public Template Template; public ulong Seed; public int Players; public bool Asymmetric;
    public int W, H; public const int Border = 2;
    public float[] Height;                 // metres at cell centres, whole centimetres
    public byte[] Terrain;
    public short[] Fine;                   // render heights in centimetres on the half-metre lattice, (2W+1) x (2H+1) vertices
    public List<PlayerStart> Starts = new(); public List<BaseSite> Bases = new(); public List<MapObject> Objects = new(); public List<Prop> Props = new();
    public int Idx(int x, int y) => y * W + x;
    public bool In(int x, int y) => (uint)x < (uint)W && (uint)y < (uint)H;
    public bool OutOfPlay(int x, int y) => x < Border || y < Border || x >= W - Border || y >= H - Border;
    public bool Solid(int i) => Rts.MapGen.Terrain.Blocks(Terrain[i]) || OutOfPlay(i % W, i / W);
    public MapObject Kiln { get { foreach (var o in Objects) if (o.Type == "sunken_kiln") return o; return null; } }

    /// Builds the walkable world at a given water level. Footprint ids start at 1 in Objects order. Attach a TideGrid for later changes.
    public GridMap ToGrid(float level, out TideGrid tide) {
        var g = new GridMap(W, H); Array.Copy(Height, g.Height, Height.Length); Array.Copy(Terrain, g.Terrain, Terrain.Length);
        for (int k = 0; k < Objects.Count; k++) { var o = Objects[k]; if (o.W > 0) g.Occupy(o.X, o.Y, o.W, o.H, (ushort)(k + 1)); }
        tide = new TideGrid(this, g); tide.SetLevel(level); return g;
    }
    public ulong Checksum() {
        ulong h = 1469598103934665603UL; void Add(long v) { h ^= (ulong)v; h *= 1099511628211UL; }
        Add(W); Add(H); foreach (var s in Fine) Add(s); foreach (var t in Terrain) Add(t);
        foreach (var o in Objects) { Add(o.X); Add(o.Y); Add(o.W); Add(o.Amount); } foreach (var b in Bases) { Add((int)(b.Pos.X * 2)); Add((int)(b.Pos.Y * 2)); }
        return h;
    }
}
