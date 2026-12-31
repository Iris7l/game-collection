// One line of results.jsonl. Schema "rts.match/1". Field names are stable: the Python report and any later tool read them.
using System.Collections.Generic;
namespace Rts.Tools;

public sealed class SeatRecord {
    public string Faction { get; set; } public string Ai { get; set; } public string Style { get; set; } public string Build { get; set; } public float Income { get; set; }
    public List<TypeTotals> Types { get; set; } = new();
    // time series, one value per sample (see MatchRecord.SampleTicks)
    public List<float> Clay { get; set; } = new(); public List<float> Glaze { get; set; } = new();
    public List<float> GatheredClay { get; set; } = new(); public List<float> GatheredGlaze { get; set; } = new();
    public List<int> Workers { get; set; } = new(); public List<int> Supply { get; set; } = new(); public List<int> SupplyCap { get; set; } = new(); public List<float> Army { get; set; } = new();
}

public sealed class MatchRecord {
    public string Schema { get; set; } = "rts.match/1";
    public int Id { get; set; } public int Pair { get; set; } public bool Swapped { get; set; } public string Group { get; set; } public string Map { get; set; } public string Seed { get; set; }
    public string Status { get; set; } = "ok";             // ok | timeout (tick limit) | crash | hang
    public string Error { get; set; }
    public int Winner { get; set; } = -1; public string Reason { get; set; } public int Ticks { get; set; }
    public int SampleTicks { get; set; }
    public SeatRecord[] Seats { get; set; }
    public int Stalls { get; set; } public int Jitters { get; set; } public int NoRoutes { get; set; } public int LongestStallTicks { get; set; }
    public List<StuckEvent> Stuck { get; set; } = new();
    public string Checksum { get; set; } public List<string> Checks { get; set; } = new();   // one per CheckTicks, for locating the first divergent tick
    public int CheckTicks { get; set; }
    public double StepMsAvg { get; set; } public double StepMsP99 { get; set; } public double StepMsMax { get; set; } public double WallSec { get; set; }  // machine dependent, excluded from determinism checks
    public int Attempt { get; set; } = 1;
    public bool Recheck { get; set; }                      // true = second run of the same id, only used to verify determinism
}
