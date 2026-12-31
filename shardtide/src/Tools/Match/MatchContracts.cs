// What the batch runner needs from the game. The simulation side implements IMatchFactory once (see 64.md for an adapter example);
// everything else (seeding, processes, resume, statistics) lives in the tools and never touches game code.
using System;
using System.Collections.Generic;
using System.Numerics;
namespace Rts.Tools;

public sealed class SeatSpec {
    public string Faction { get; set; } = "xt";
    public string Ai { get; set; } = "standard";          // difficulty id
    public string Style { get; set; } = "balanced";       // personality id
    public string Build { get; set; } = "main";           // AI build/version label, used by the version-vs-version test
    public float Income { get; set; } = 1f;               // resource multiplier; anything other than 1 is reported as a handicap
}

public sealed class MatchSpec {
    public int Id { get; set; }
    public int Pair { get; set; }                         // two games with the same seed and swapped seats share a pair id
    public bool Swapped { get; set; }
    public string Group { get; set; } = "";               // matchup label, results are aggregated per group
    public string Map { get; set; } = "default";
    public ulong Seed { get; set; }
    public SeatSpec[] Seats { get; set; }
    public int MaxTicks { get; set; } = 48000;            // 40 minutes
    public int SampleTicks { get; set; } = 200;           // 10 seconds
    public Dictionary<string, string> Options { get; set; } = new();
    public string Opt(string k, string d = "") => Options != null && Options.TryGetValue(k, out var v) ? v : d;
}

/// Snapshot of one player's economy. Gathered values are cumulative; the report derives income per minute from them.
public struct PlayerSample {
    public float Clay, Glaze, GatheredClay, GatheredGlaze;
    public int Workers, Supply, SupplyCap; public float ArmyValue;
}

/// One unit as seen by the movement watchdog.
public struct UnitProbe {
    public bool Alive; public int Id; public string Type; public byte Player; public Vector2 Pos;
    public bool WantsMove;        // has an order whose current step is travelling
    public bool Waiting;          // legitimately standing still while travelling (queueing at a gate by design, brace, deploy, ...)
    public float GoalDistance;    // remaining path length; NaN when unknown
}

public sealed class TypeTotals {
    public string Type { get; set; }
    public bool Army { get; set; }                        // counts towards army spending (workers and buildings do not)
    public int Built { get; set; } public int Lost { get; set; }
    public float Clay { get; set; } public float Glaze { get; set; }
    public float Damage { get; set; } public float KillValue { get; set; }
}

public interface IMatch : IDisposable {
    int Tick { get; }
    bool Over { get; }
    int Winner { get; }                                    // seat index, -1 = draw or undecided
    string EndReason { get; }                              // "kilns" | "sunken" | "concede" | ...
    void Step();
    ulong Checksum();
    void Sample(int seat, out PlayerSample s);
    int UnitSlots { get; }                                 // highest used slot + 1; must not allocate
    void Probe(int slot, out UnitProbe u);
    void Totals(int seat, List<TypeTotals> into);          // called once at the end
}

public interface IMatchFactory {
    string Name { get; }
    IMatch Create(MatchSpec spec);
}
