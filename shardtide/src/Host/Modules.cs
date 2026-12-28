// 把寻路、群体移动、空间索引与视野接到内核上，并把地图模块的结果换成内核要的样子。
using System;
using System.Numerics;
using Rts.Core;
using Rts.Sim;
using Rts.Pathing; using Rts.Steering; using Rts.Vision; using Rts.MapGen;
namespace Rts.Host;

public static class Modules {
    /// 视野要知道水位（浮在水上的单位眼睛随水面升降）。水位由 Match 每步写入。
    public static Services Create(PlayerSetup[] players) => new() {
        Pathing = m => new PathingService(m, PathingConfig.Shardtide()),
        Steering = (m, n) => { var s = new SteeringSystem(n); for (int i = 0; i < players.Length; i++) s.TeamOf[i] = (byte)players[i].Team; return s; },
        Spatial = (m, n) => new SpatialHash(m.W, m.H, n),
        Vision = (m, p) => { var v = new VisionSystem(m.W, m.H, p, players.Length > 0 ? 2048 : 0); for (int i = 0; i < p; i++) { int mask = 0; for (int j = 0; j < p; j++) if (players[j].Team == players[i].Team) mask |= 1 << j; v.SetSharing(i, mask); } return v; },
    };
    public static SimMap ToSim(MapData m) {
        var s = new SimMap(m.W, m.H) { Name = m.Name }; for (int i = 0; i < m.Height.Length; i++) { s.Height[i] = m.Height[i]; s.Terrain[i] = m.Terrain[i]; s.Solid[i] = m.Solid(i); }
        foreach (var o in m.Objects) { NodeKind k; switch (o.Type) { case "upland_pit": k = NodeKind.UplandPit; break; case "flat_pit": k = NodeKind.FlatPit; break; case "glaze_node": k = NodeKind.Glaze; break; case "wreck": k = NodeKind.Wreck; break; case "lighthouse": k = NodeKind.Lighthouse; break; case "sunken_kiln": k = NodeKind.SunkenKiln; break; default: continue; } s.Nodes.Add(new NodeSpec { Kind = k, X = o.X, Y = o.Y, W = o.W, H = o.H, Amount = o.Amount }); }
        foreach (var p in m.Starts) s.Starts.Add(p.Pos); return s;
    }
}
sealed class Flood : IFloodForecast {
    readonly World w; public Flood(World w) { this.w = w; }
    public float MaxLevelWithin(float s) { float m = w.Tide.Level; for (float t = 0; t <= s; t += 2) m = MathF.Max(m, w.Tide.LevelAt(w.Tick + (int)(t * 20))); return m; }
    public float SecondsUntilAbove(float h) { if (w.Tide.Level > h) return 0; for (int t = 0; t < 260; t += 2) if (w.Tide.LevelAt(w.Tick + t * 20) > h) return t; return float.PositiveInfinity; }
}
