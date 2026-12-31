// 对局状态的全部结构体。都不含引用、都没有填充字节，因此存档、读档与校验和可以用同一段原始内存完成，
// 不会漏掉任何一个字段（测试里有一项专查填充字节）。约定：四字节字段在前，两字节成对，单字节凑成四的倍数。
using System;
using System.Numerics;
namespace Rts.Sim;

public enum EntKind : byte { None, Unit, Building }
[Flags] public enum EntFlag : int { Cracked = 1, HeatAura = 2, Flooded = 4, Shallow = 8, Water = 16, WetSand = 32, Braced = 64, Complete = 128, Doomed = 256, Heated = 512, GateOpen = 1024, KilnFlooded = 2048, Damp = 4096, Lurk = 8192, DampAura = 16384 }

public struct Ent {                                      // 单位与建筑共有
    public int Id; public EntFlag Flags; public float Hp, HpMax, Incoming; public int IncomingCount;   // Incoming：已出手、尚未命中的伤害（防溢出登记）
    public int LastHitBy, LastHitTick, MendedBy, MendedTick; public float BurnDps; public int BurnBy, GildTicks;
    public short Type, BurnTicks, HeatTicks, StunTicks, DampTicks, SlowTicks, ShownTicks, AmbushTicks; public EntKind Kind; public byte Player, Gold, SlowPct;
}

public enum OrderKind : byte { Idle, Move, AttackMove, Attack, Hold, Patrol, Retreat, Gather, PickShard, Build, Repair, Deploy, Undeploy, Surge, Charge, Return }
[Flags] public enum OrderFlag : byte { None = 0, Paid = 1, Auto = 2 }
public struct Order { public int Target; public Vector2 Pos, Dest; public short Type; public OrderKind Kind; public OrderFlag Flags; }   // Pos：全队共用的终点；Dest：自己的站位

public enum Phase : byte { Ready, Windup, Backswing }
public enum DeployState : byte { Packed, Setting, Deployed, Packing }
public enum Cargo : byte { None, Clay, Glaze, Shard }
[Flags] public enum UnitFlag : byte { None = 0, Direct = 1, ManualCast = 2, NoAuto = 4, Moving = 8, Fresh = 16, Plunge = 32 }   // Fresh：刚接到命令，立即索敌一次；Plunge：已蓄足掠水

public struct UnitState {
    public Order Cur; public int SkipId, SkipUntil, TargetId, Flow, FlowTick, NodeId, ChargeTarget, WorkTicks;
    public Vector2 Guard, ForceVel, Way, LastSeen, CastDir, Later; public float Best, Carry;
    public short PhaseLeft, Cool, Stall, ForceTicks, Still, MoveTicks, AbilityCool, BrazierCool, DeployTicks, CastTicks, ChargeTicks, Wait;
    public Phase Phase; public byte Stage, QCount; public DeployState Deploy; public Cargo CarryKind; public byte NodeSlot; public UnitFlag Flags; public byte Pad;
}

public struct BuildingState { public int X, Y, W, H; public float Progress; public int Builders, BuildersNow, AbilityCool; }

public struct Batch { public short Type; public byte Count; public byte Pad; }
public struct Production {                               // 任何能烧制的实体：窑，以及行窑
    public int Left, Total, RallyTarget, ResearchLeft; public Vector2 Rally; public short Research; public byte Count, Firing; public byte HasRally, Blocked; public short Pad;   // Research = 科技序号加一
}

public struct Node { public int Id; public int X, Y, W, H; public float Amount, Height; public int User0, User1, User2, Capture; public NodeKind Kind; public sbyte Holder, Capturer; public byte Exposed; }
public struct Shard { public int Id; public Vector2 Pos; public float Value; public int Expire; public bool Js; }
public struct Strike { public int Source; public float Base, Extra, Height; public short Type; public byte Player, Weapon; public byte IsBuilding, Braced; public short Pad; }   // 出手那一刻的攻击者快照
public struct Projectile { public int Id, Target; public Vector2 Pos, To; public float Reserved; public int Left; public Strike S; }
public struct SeenBuilding { public int Id; public Vector2 Pos; public float HpRatio, Progress; public short Type; public byte Player, Smoking; public int Tick; }
public struct Signal { public int Tick; public Vector2 Pos; public byte Kind; }
public struct TypeStat { public int Built, Lost; public float Damage, KillValue; }

public sealed class PlayerState {
    public int Index, Team; public string Faction; public float Income = 1; public PlayerData D;
    public float Clay, Glaze, GatheredClay, GatheredGlaze; public int SupplyUsed, SupplyCap, SupplyBonus; public bool Defeated; public int KilnHeld;
    public readonly byte[] Tech; public readonly short[] Applied; public int AppliedCount; public readonly TypeStat[] Stats, BStats;    // Tech：0 未研究，1 研究中，2 已得
    public readonly SeenBuilding[] Memory = new SeenBuilding[512]; public int MemoryCount;
    public PlayerState(int techs, int units, int blds) { Tech = new byte[techs]; Applied = new short[techs + 8]; Stats = new TypeStat[units]; BStats = new TypeStat[blds]; }
    public bool Afford(int clay, int glaze) => Clay >= clay && Glaze >= glaze;
    public void Pay(int clay, int glaze) { Clay -= clay; Glaze -= glaze; }
    public void Refund(int clay, int glaze) { Clay += clay; Glaze += glaze; }
}
