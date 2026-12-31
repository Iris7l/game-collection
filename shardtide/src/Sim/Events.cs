// 事件流：画面、声音、统计与电脑的唯一消息来源。由 Match 在下达命令之前清空，消费者在 Step 之后读取。
using System;
using System.Numerics;
namespace Rts.Sim;

public enum Ev : byte {
    None, CommandRejected, UnitSpawned, UnitDied, BuildingPlaced, BuildingDone, BuildingDied, BuildFailed,
    AttackStart, AttackAbort, Strike, ProjectileLaunch, ProjectileImpact, Damage, Cracked, Gilded, BurnStart, Pushed,
    ChargeStart, ChargeHit, ChargeBlocked, SurgeStart, SurgeRelease, DeployStart, DeployDone, PackStart, PackDone, BraceStart, MendStart,
    GatherHit, Deposit, NodeEmpty, ShardDrop, ShardPick, ShardWashed, ShardDecayed,
    BatchStart, BatchDone, BatchLost, SupplyBlocked, TechStart, TechDone, TechLost,
    TidePhase, FloodStart, FloodEnd, Quenched, SunkenExposed, SunkenCovered, SunkenHold, SunkenContested, LighthouseTaken, Reveal, RetreatStart, RetreatEnd, GateMoved, PlayerDefeated, GameOver, BuildDropped, TideWait, Split, Burrowed, Slowed, Signalled
}
public struct SimEvent { public Ev Kind; public byte Player; public short Type; public int Id, Other; public Vector2 Pos, To; public float Value; }

public sealed class EventStream {
    SimEvent[] buf = new SimEvent[4096]; int n;
    public ReadOnlySpan<SimEvent> Now => new(buf, 0, n);
    internal void Clear() => n = 0; public void Begin() => n = 0;
    internal void Add(Ev k, int player, int id, Vector2 pos, int type = 0, int other = 0, float value = 0, Vector2 to = default) {
        if (n == buf.Length) Array.Resize(ref buf, n * 2);
        buf[n++] = new SimEvent { Kind = k, Player = (byte)player, Id = id, Pos = pos, Type = (short)type, Other = other, Value = value, To = to };
    }
}
