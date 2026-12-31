// 与模拟层之间的全部接口。画面层只读快照，只通过 IOrderSink 发令；模拟层不需要认识任何 Godot 节点。
using System;
using System.Collections.Generic;
using Godot;
using Rts.Core;
using GridMap = Rts.Core.GridMap;
namespace Rts.View.Control;

public enum Relation : byte { Own, Ally, Enemy, Neutral }

[Flags]
public enum EntFlags : uint {
    None = 0, Unit = 1, Building = 2, Resource = 4, Army = 8, Worker = 16, Support = 32,
    Idle = 64, Damaged = 128, UnderConstruction = 256, Carrying = 512, DropOff = 1024, Production = 2048,
    Main = 4096, Air = 8192, Untargetable = 16384, Shards = 32768,
}

/// 一个可见实体在“这一帧画面上”的样子。Pos 必须是插值之后、玩家眼睛看到的位置，否则点选会偏。
public struct EntityView {
    public int Id;                 // 永不复用的编号（槽位复用时请换号），0 保留为“无”
    public int Type;               // TypeOf() 的下标
    public byte Owner; public Relation Rel; public EntFlags Flags;
    public Vector3 Pos;            // 世界坐标：模拟 (x, y) → (x, 高度, y)
    public float Facing;           // 弧度，0 = +X，与 Agents.Facing 相同
    public float Radius, Body;     // 占地半径、身高（米），决定可点选的范围
    public Vector2I Cell, Size;    // 建筑占格；单位为零
    public float Hp01;
    public readonly bool Is(EntFlags f) => (Flags & f) != 0;
    public readonly Vector2 Ground => new(Pos.X, Pos.Z);
}

public enum CastKind : byte { Instant, Ground, Unit, Direction }
public sealed class AbilityInfo {
    public string Id, Name, Tip; public CastKind Cast; public float Range, Radius, ConeDeg;
    public bool TargetsEnemies = true, TargetsFriends; public bool WholeGroup;   // WholeGroup：架设一类开关，全组一起；否则每按一次只出一名
}
public enum PlaceClass : byte { Land, Lowland }
public sealed class BuildInfo {
    public int Type; public string Id, Name; public Vector2I Size; public PlaceClass Place; public bool Line; public int Clay, Glaze; public float BodyHeight = 3;
    public string Tip; public int Page;              // 0 = 第一页（基础），1 = 第二页（换火与军备）
    public float Range;           // 塔、火盆一类：放置时画出作用范围，0 = 不画
    public bool Floats;           // 涨潮后变成浮台而不是被淹
}
/// 占格合法性的门槛，默认按设计定案第二节的高度约定。
public sealed class PlacementRules { public float LandMin = 2.2f, LowlandMin = 1.8f, FlatTolerance = 0.75f, WarnSeconds = 240f; }
public sealed class TypeInfo {
    public int Index; public string Id, Name; public int Priority; public MoveClass Move; public float Range, Speed, Radius; public string Tip; public bool Once;   // Once：科技一类，只能排一次
    public AbilityInfo[] Abilities = Array.Empty<AbilityInfo>(); public int[] Builds = Array.Empty<int>(), Produces = Array.Empty<int>();
}

public enum OrderKind : byte { Move, AttackTarget, AttackMove, Stop, Hold, Patrol, Retreat, Gather, ReturnCargo, Build, Repair, Follow, Ability, Rally, Produce, CancelProduce, Scatter }

/// 玩家的一条命令。Units 是下令那一刻的名单快照。Seq 从 1 连续递增，模拟层据此可以核对有没有丢。
public sealed class Order {
    public int Seq; public OrderKind Kind; public int[] Units; public Vector2 Point; public int Target;
    public bool Queued;            // Shift：排在队尾
    public bool Repeat;            // 与上一条同类同地：只需更新终点，不要重置前摇和路径
    public bool SlowestPace;       // Alt：按最慢者齐步
    public Vector2[] Slots; public float Facing = float.NaN;    // 拖线布阵：Slots[i] 是 Units[i] 的站位
    public string Ability; public int Type = -1; public Vector2I[] Cells;   // 技能；建造或生产的类型；建筑左上角（墙可多格）
    int[] sorted;
    public bool Has(int unit) { if (sorted == null) { sorted = (int[])Units.Clone(); Array.Sort(sorted); } return Array.BinarySearch(sorted, unit) >= 0; }
}

/// 一名单位的命令队列中的一站，用来画路线。
public struct TrailPoint { public OrderKind Kind; public Vector2 Point; public int Seq; public int BuildType; public Vector2I Cell; }

public interface ITerrainView {
    GridMap Map { get; }
    float HeightAt(float x, float y);                 // 与渲染地面一致的高度
    float Water { get; }                              // 当前水位
    float HighTide(int roundsAhead);                  // 0 = 本轮高潮水位，1 = 下一轮……
    float SecondsToFlood(float height);               // 距该高度首次被淹还有多少秒；很久以后为正无穷
}

public interface IControlWorld {
    ITerrainView Terrain { get; }
    ReadOnlySpan<EntityView> Entities { get; }        // 只含本方看得见的实体
    bool TryGet(int id, out EntityView e);
    int LastExecutedSeq { get; }                      // 模拟层已经取走的最后一条命令；比它新的命令由画面层先行预览
    TypeInfo TypeOf(int type);
    BuildInfo BuildOf(int type);
    float AbilityReadyIn(int unit, string ability);   // 秒；0 = 就绪；负数 = 不能用（正在施法、釉料不足）
    bool Available(int type, out string reason);      // 能否开始建造或生产（科技、资源、人口）
    bool Reachable(int unit, Vector2 goal, out Vector2 nearest);
    bool Seals(int x, int y, int w, int h); bool Explored(int cx, int cy);
    void Trail(int unit, List<TrailPoint> into);
    void PendingBuilds(List<TrailPoint> into);        // 已下令、尚未动工的地基
}
public interface IOrderSink { void Issue(Order o); }
public interface IGameClock { bool Paused { get; set; } float Speed { get; set; } }
