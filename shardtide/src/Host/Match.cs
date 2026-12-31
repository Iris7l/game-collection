// 一局对战：世界、命令入口与各席电脑。画面与无画面运行都用它，保证两边是同一场游戏。
using System;
using System.Collections.Generic;
using System.IO;
using Rts.Core;
using Rts.Sim;
using Rts.Vision; using Rts.Pathing;
using AI = Rts.AI;
namespace Rts.Host;

public struct Seat { public string Faction; public int Team, Level; public string Style; public bool Human; public float Income; }
public sealed class GameAssets { public GameData Data; public AI.GameDb Db; public AI.AiConfig Ai; public static GameAssets Load(string data, string ai) => new() { Data = GameData.Load(data), Db = AI.GameDb.Load(data), Ai = AI.AiConfig.Load(ai) }; }

public sealed class Match {
    public readonly World W; public readonly Commands Cmds; public readonly AI.AiPlayer[] Bots; public readonly AiAdapter[] Views; public readonly GameAssets G;
    public Match(GameAssets g, SimMap map, Seat[] seats, ulong seed, bool forces = true, bool victory = true, TideRules tide = null, float sight = 1, bool rain = false, int day = 0, int rule = 4) {
        G = g; var ps = new PlayerSetup[seats.Length]; for (int i = 0; i < ps.Length; i++) ps[i] = new PlayerSetup { Faction = seats[i].Faction, Team = seats[i].Team, Income = seats[i].Income <= 0 ? 1 : seats[i].Income, Start = i };
        W = new World(new SimConfig { Map = map, Data = g.Data, Players = ps, Seed = seed, Services = Modules.Create(ps), StartingForces = forces, Victory = victory, Tide = tide, Sight = sight, Rain = rain, DayTicks = day, Rule = rule }); if (W.Path is PathingService path) { path.Forecast = new Flood(W); W.ReachFn = (a, b, mv, r) => path.NearestReachable(a, b, mv, r); } if (W.Steering is Rts.Steering.SteeringSystem st) W.SteerBits = (byte[])(object)st.Flags; Cmds = new Commands(W); W.Begin(); Bots = new AI.AiPlayer[seats.Length]; Views = new AiAdapter[seats.Length];
        for (int i = 0; i < seats.Length; i++) if (!seats[i].Human) { Views[i] = new AiAdapter(W, Cmds, i); Bots[i] = new AI.AiPlayer(g.Db, g.Ai, Math.Clamp(seats[i].Level, 1, g.Ai.Levels.Length), seats[i].Style ?? g.Ai.Styles[0].Id, seed * 31 + (ulong)i + 7); }
    }
    /// 玩家命令的记录。对局是确定的，存档只需记下开局设定与每一步的命令，读档时照样重演。
    public struct Rec { public int Tick; public Cmd C; public int[] Ids; public System.Numerics.Vector2[] Slots; } public readonly System.Collections.Generic.List<Rec> Log = new(); int play; bool replaying;
    public void Record() { Cmds.Tap = (in Cmd c, ReadOnlySpan<int> ids, System.Numerics.Vector2[] sl) => { if (!replaying && Bots[c.Player] == null && !Scripted) Log.Add(new Rec { Tick = W.Tick, C = c, Ids = ids.ToArray(), Slots = sl }); }; } public bool Scripted;
    public Action<int> Ghost;   // 自检用：替玩家出主意的电脑在这里看局面
    public Action Script;   // 关卡脚本：每步开头执行一次，只看对局状态，因此同样可以重演
    public void Replay(System.Collections.Generic.List<Rec> log) { while (play < log.Count && log[play].Tick <= W.Tick) { var r = log[play++]; replaying = true; if (r.Slots != null) Cmds.MoveSlots(r.C, r.Ids, r.Slots); else Cmds.Execute(r.C, r.Ids); replaying = false; Log.Add(r); } }
    readonly int[] lost = new int[8]; public bool Resigned; public bool AllowResign = true;
    /// 电脑在败局已定时认输：部队几乎打光而对方大军仍在，持续九十秒。
    void Concede() { for (int i = 0; i < Bots.Length; i++) { if (Bots[i] == null || W.Players[i].Defeated) continue; int mine = 0, theirs = 0; bool ffa = W.Players.Length > 2; if (ffa) { Span<int> by = stackalloc int[8]; for (int k = 0; k < W.UnitCount; k++) { int s = W.Units[k]; if (W.UDef(s).Role != Role.Worker) by[W.Players[W.E[s].Player].Team & 7] += W.UDef(s).Supply; } mine = by[W.Players[i].Team & 7]; for (int t = 0; t < 8; t++) if (t != (W.Players[i].Team & 7)) theirs = Math.Max(theirs, by[t]); } for (int k = 0; !ffa && k < W.UnitCount; k++) { int s = W.Units[k]; if (W.UDef(s).Role == Role.Worker) continue; int v = W.UDef(s).Supply; if (W.E[s].Player == i) mine += v; else if (W.Players[W.E[s].Player].Team != W.Players[i].Team) theirs += v; } bool gone = W.Tick > 20 * 60 * 9 && theirs >= 30 && mine * 7 < theirs; lost[i] = gone ? lost[i] + 1 : 0; if (lost[i] >= 9) { Resigned = true; Cmds.Execute(new Cmd { Kind = CmdKind.Resign, Player = (byte)i }, default); } } }
    public void Step() {
        if (AllowResign && W.Tick % 200 == 0 && !W.Over) Concede();
        W.Events.Begin(); if (Script != null && !W.Over) { Scripted = true; Script(); Scripted = false; } for (int i = 0; i < Bots.Length; i++) if (Bots[i] != null && !W.Players[i].Defeated && !W.Over) { Views[i].Refresh(); Bots[i].Tick(Views[i], Views[i]); }
        Ghost?.Invoke(0); (W.Vision as VisionSystem)?.SetWaterLevel(W.Tide.Level); W.Step(); for (int i = 0; i < Bots.Length; i++) Views[i]?.Collect(); Ghost?.Invoke(1);
    }
    /// 全状态校验和：同一种子、同一串命令必须逐步相等。
    public ulong Checksum() => W.Checksum();
}
