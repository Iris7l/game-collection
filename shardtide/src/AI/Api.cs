// 电脑对手与对局内核之间的全部接口。电脑只能通过 IAiView 看见“本方玩家此刻看得见的局面”，
// 只能通过 IAiCommands 下达“玩家也能下达的命令”。没有任何后门。
// 类型编号约定：单位、建筑、科技的 Type 就是它在 units.json、buildings.json、techs.json 里的先后次序。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public enum NodeKind : byte { UplandPit, FlatPit, Glaze, Wreck, Lighthouse, SunkenKiln }
public enum OrderKind : byte { Idle, Move, AttackMove, Attack, Hold, Retreat, Gather, Build, Repair }

[Flags] public enum UnitFlags : byte { None = 0, Carrying = 1, Cracked = 2, Deployed = 4, Hurt = 8, Drowning = 16 }

/// 己方单位。Order/OrderTarget 就是玩家选中它时面板上看得到的当前命令。
public struct UnitView {
    public int Id; public short Type; public OrderKind Order; public UnitFlags Flags; public byte Gold;
    public Vector2 Pos; public float Hp, HpMax; public int OrderTarget;
}
/// 己方建筑。Progress 小于 1 表示仍在建造；QueueType 为 -1 表示没有在烧制。
public struct BuildingView {
    public int Id; public short Type; public Vector2 Pos; public float Hp, HpMax, Progress;
    public short QueueType; public byte QueueCount; public float QueueLeft; public short Research; public int Builders;
}
/// 此刻看得见的敌方单位或建筑。离开视野后内核就不再提供，由电脑自己记忆。
public struct EnemyView {
    public int Id; public byte Owner; public short Type; public bool IsBuilding; public bool Smoking;
    public Vector2 Pos; public float HpRatio, Progress;
}
/// 已经探明的中立目标。Remaining 是最后一次看见时的储量；Holder 只有看得见时才可靠，-1 为无主。
public struct NodeView {
    public int Id; public NodeKind Kind; public bool Visible; public sbyte Holder; public Vector2 Pos; public float Remaining;
}
public struct ShardView { public int Id; public Vector2 Pos; public float Value; public int ExpireTick; }

public enum AiEventKind : byte { UnderAttack, UnitLost, BuildingLost, UnitReady, BuildingReady, EnemyDied, CommandFailed, AllyAttacked }
public struct AiSignal { public int Tick; public Vector2 Pos; public byte Kind; }   // 队友发来的信号：1 一起进攻，2 来这里防守
/// 与玩家收到的提示同源：己方受击、阵亡、完工，以及亲眼看见的敌方阵亡。
public struct AiEvent { public AiEventKind Kind; public Vector2 Pos; public int Id; public short Type; public byte Player; public bool IsBuilding; }

/// 只读局面。所有 Span 在本次 Tick 内有效，按 Id 升序排列。
public interface IAiView {
    int Tick { get; } int Me { get; } int Players { get; }
    AiSignal Signal { get; }
    int FactionOf(int player);                    // 0 汐庭、1 烬山（开局界面公开）
    bool IsEnemy(int player); bool IsDefeated(int player);
    GridMap Map { get; }                          // 地形高度是公开的地图信息；Occupied 只应包含本方已知的建筑
    float WaterLevel(int tick);                   // 潮汐表对双方公开，可以查询未来
    int Clay { get; } int Glaze { get; } int SupplyUsed { get; } int SupplyCap { get; }
    ReadOnlySpan<Vector2> StartSpots { get; }     // 各玩家的出生点（选图界面公开）
    ReadOnlySpan<UnitView> Units { get; } ReadOnlySpan<BuildingView> Buildings { get; }
    ReadOnlySpan<EnemyView> Enemies { get; } ReadOnlySpan<NodeView> Nodes { get; }
    ReadOnlySpan<ShardView> Shards { get; } ReadOnlySpan<AiEvent> Events { get; } // Events 为自上一次 Tick 以来的事件
    bool Explored(int cell); bool Visible(int cell);
    bool CanPlace(int buildingType, int x, int y); // 与玩家看到的绿色或红色建造预览同一个判定；x、y 为左上角格
    bool Seals(int x, int y, int w, int h);       // 在这里盖房子会不会把路堵死
    bool TechDone(int tech);
    float KilnHeld(int player);                   // 沉窑累计占领秒数，双方公开
}

public enum CmdKind : byte { Move, AttackMove, Attack, Retreat, Stop, Hold, Gather, PickShard, Repair, Build, Train, Research, Rally, Resign }
/// 与玩家相同的命令。Target 为实体 Id；Type 为要造的单位、建筑或科技；Count 为同窑件数。
public struct AiCommand {
    public CmdKind Kind; public int Target; public Vector2 Pos; public short Type; public byte Count; public bool Queue;
}
public interface IAiCommands {
    /// units 是执行者（单位或建筑的 Id）。返回 false 表示命令被拒，与玩家听到的“无法执行”相同。
    bool Issue(in AiCommand cmd, ReadOnlySpan<int> units);
}

/// 战役层下达到小队为止。怎样站位、集火、边打边退，由战术层（58 号）决定。
public enum SquadGoal : byte { Regroup, March, Assault, Harass, Hold, Retreat, Evacuate }
public struct SquadOrder {
    public int Squad; public SquadGoal Goal;
    public Vector2 Pos;          // 去哪里
    public int Focus;            // 优先目标的 Id，0 表示没有
    public float Leash;          // 允许离开 Pos 或路线多远去追击
    public int Deadline;         // 这一刻之前必须离开低处；int.MaxValue 表示不受潮水限制
}
/// 由战术层实现。返回实际花掉的指令数，计入该难度的指令上限。
public interface ISquadExecutor {
    int Execute(in SquadOrder order, ReadOnlySpan<int> units, IAiView view, IAiCommands cmds);
}
/// 没有接入战术层时使用的朴素执行者：一条小队命令只翻译成一条玩家命令。
public sealed class PlainSquadExecutor : ISquadExecutor {
    public static readonly PlainSquadExecutor Instance = new();
    public int Execute(in SquadOrder o, ReadOnlySpan<int> units, IAiView view, IAiCommands cmds) {
        var c = new AiCommand { Pos = o.Pos, Target = o.Focus };
        switch (o.Goal) {
            case SquadGoal.Assault: case SquadGoal.Harass:
                c.Kind = o.Focus != 0 ? CmdKind.Attack : CmdKind.AttackMove; break;
            case SquadGoal.Retreat: c.Kind = CmdKind.Retreat; break;
            case SquadGoal.Evacuate: c.Kind = CmdKind.Move; break;
            default: c.Kind = CmdKind.AttackMove; break;
        }
        cmds.Issue(c, units); return 1;
    }
}
