using System;
using Rts.Core;
namespace Rts.Pathing;

public sealed class PathingConfig {
    /// Extra cost (1/16 of normal ground) next to / one step away from anything solid. Small on purpose: it keeps single units
    /// off the walls without squeezing a crowd into one file inside a gap.
    public int WallCost1 = 6, WallCost2 = 2;
    /// Work units per tick when Tick(0) is called. One unit = one lattice node settled.
    public int DefaultBudget = 12000;
    /// Fields allocated up front (about 1.6 MB each on 256x256). More are allocated on demand; unused ones are recycled.
    public int PrewarmFields = 12, MaxFields = 132;
    /// Within this many metres of the goal, a clear straight line replaces the field direction.
    public float LosRange = 14f;
    public float ArriveRadius = .08f;
    /// A field is kept exact out to the farthest unit that used it lately plus this many metres.
    public int DemandMargin = 8;
    /// Water depth a class may stand in before it counts as flooded (metres): Light, Heavy, Amphibious, Naval, Air.
    public float[] WadeDepth = { .5f, 0f, 1e9f, 1e9f, 1e9f };
    /// Scale[class][GridMap cost] -> multiplier in 1/16. Default is linear (cost 2 = twice as slow).
    public ushort[][] Scale;
    public PathingConfig() {
        Scale = new ushort[5][];
        for (int m = 0; m < 5; m++) { Scale[m] = new ushort[256]; for (int c = 0; c < 256; c++) Scale[m][c] = (ushort)Math.Clamp(c * 16, 16, Stencil.MaxMul); }
    }
    /// The one slow step used by TideGrid (cost 2), priced by true speed: shallows 0.7x for Light, wet sand 0.8x for Heavy.
    public static PathingConfig Shardtide() { var c = new PathingConfig(); c.Scale[(int)MoveClass.Light][2] = 23; c.Scale[(int)MoveClass.Heavy][2] = 20; return c; }
}

/// What pathing needs to know about the tide. Implement it as a thin adapter over the tide clock.
public interface IFloodForecast {
    /// Highest water level reached between now and `seconds` from now.
    float MaxLevelWithin(float seconds);
    /// Seconds until the water stands higher than `height`; 0 when it already does, PositiveInfinity when it never will.
    float SecondsUntilAbove(float height);
}

public struct PathingStats {
    public long Settled, Absorbed, LayerNodes, Repairs, Resets, Extensions; public int Fields, ActiveFields, PendingFields, LastTickUnits;
}
