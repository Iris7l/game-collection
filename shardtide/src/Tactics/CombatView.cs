// 战术层看到的战场。内核把自己的数组交进来（或每步拷贝一次），战术层只读，不改。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Tactics;

public enum AttackPhase : byte { Ready, Windup, Backswing }

/// 正在飞向地面的范围攻击。画面上有落点阴影，所以双方都看得见，不算作弊。
public struct Impact { public Vector2 Pos; public float Radius, Damage; public int LaunchTick, LandTick; public byte Player; public int Source, Follow; } // Follow：跟随目标的弹道填目标格位，飞向地面的填 -1

/// 己方窑或其他能修补的地方。
public struct Haven { public Vector2 Pos; public byte Player; public float Radius; }

public interface ITide { float LevelAt(int tick); }

/// 按 rules.json 的四段潮汐算水位。内核若有自己的潮汐，实现 ITide 即可。
public sealed class TideClock : ITide {
    readonly CombatRules r; readonly float cycle; public int StartTick;
    public TideClock(CombatRules rules) { r = rules; cycle = r.TideLow + r.TideRise + r.TideHigh + r.TideFall; }
    public float LevelAt(int tick) {
        float t = MathF.Max(0, (tick - StartTick) / (float)SimConst.TicksPerSecond); int n = (int)(t / cycle); t -= n * cycle;
        float low = r.LowLevel + r.LowStep * n, high = r.HighLevel + r.HighStep * n, next = r.LowLevel + r.LowStep * (n + 1);
        if (t < r.TideLow) return low; t -= r.TideLow;
        if (t < r.TideRise) return low + (high - low) * t / r.TideRise; t -= r.TideRise;
        if (t < r.TideHigh) return high; t -= r.TideHigh;
        return high + (next - high) * t / r.TideFall;
    }
}

public sealed class CombatView {
    public readonly Agents Agents; public readonly GridMap Map; public readonly ISpatial Space; public readonly Catalog Cat;
    public ITide Tide;                                         // 可为空：没有潮水的场合
    public int Tick;
    public readonly byte[] TeamOf = { 0, 1, 2, 3, 4, 5, 6, 7 };
    public readonly short[] Type;                              // Catalog 下标
    public readonly float[] Hp, HpMax; public readonly byte[] Gold; public readonly bool[] Heated;
    public readonly AttackPhase[] Phase; public readonly short[] PhaseLeft, Cool;      // Cool：距离能再次起手还有几步
    public readonly int[] Target;                              // 当前攻击目标，-1 为无
    public readonly bool[] Deployed; public readonly short[] DeployLeft;               // DeployLeft > 0：正在架起或收起
    public readonly bool[] Retreating; public readonly short[] AbilityCool, Still;     // Still：已静止几步（架枪用）
    public readonly int[] LastHitBy, LastHitTick; public readonly byte[] SeenBy;       // SeenBy 第 p 位：玩家 p 此刻看得见
    public Impact[] Impacts = new Impact[64]; public int ImpactCount;
    public Haven[] Havens = new Haven[16]; public int HavenCount;

    public CombatView(Agents a, GridMap map, ISpatial space, Catalog cat) {
        Agents = a; Map = map; Space = space; Cat = cat; int n = a.Capacity;
        Type = new short[n]; Hp = new float[n]; HpMax = new float[n]; Gold = new byte[n]; Heated = new bool[n]; Phase = new AttackPhase[n]; PhaseLeft = new short[n]; Cool = new short[n];
        Target = new int[n]; Deployed = new bool[n]; DeployLeft = new short[n]; Retreating = new bool[n]; AbilityCool = new short[n]; Still = new short[n];
        LastHitBy = new int[n]; LastHitTick = new int[n]; SeenBy = new byte[n]; Array.Fill(Target, -1); Array.Fill(LastHitBy, -1); Array.Fill(LastHitTick, -9999);
    }
    public bool Braced(int i) => Cat[Type[i]].Can(Ability.Brace) && Still[i] >= Cat.Ability.BraceStill * SimConst.TicksPerSecond;
    public UnitDef Def(int i) => Cat[Type[i]];
    public WeaponDef Weapon(int i) => Cat[Type[i]].Weapon(Deployed[i]);
    public bool Hostile(int a, int b) => TeamOf[Agents.Player[a]] != TeamOf[Agents.Player[b]];
    public bool HostileTo(int player, int b) => TeamOf[player] != TeamOf[Agents.Player[b]];
    public bool Sees(int player, int b) => (SeenBy[b] >> player & 1) != 0;
    public float HeightAt(Vector2 p) => Map.Height[Map.CellOf(p)];
    public float HeightOf(int i) => Map.Height[Map.CellOf(Agents.Pos[i])];
    /// 边到边的距离；射程一律按它算。
    public float Gap(int a, int b) => DetMath.Dist(Agents.Pos[a], Agents.Pos[b]) - Agents.Radius[a] - Agents.Radius[b];
    public float DamageOf(int a, int b) => Cat.Damage(Type[a], Deployed[a], Type[b], Gold[a], Heated[a], Heated[b], HeightOf(a) - HeightOf(b), Braced(a)) * (Retreating[b] ? Cat.Rules.RetreatDamage : 1f);
    public bool InRange(int a, int b, float slack = 0) { var w = Weapon(a); if (w == null) return false; float g = Gap(a, b); return g <= w.Range + slack && g >= w.MinRange; }
}

public enum OrderKind : byte { None, Move, Attack, AttackMove, Hold, Deploy, Undeploy, Charge, Retreat, Mend, Surge }

/// 与玩家相同的命令。Soft = 集火指派：目标若已注定倒下，单位可以自行换人；玩家点名的攻击不带这个标记，不会被改。
public struct UnitOrder {
    public OrderKind Kind; public int Target; public Vector2 Point; public bool Soft, NoAutoCast; // NoAutoCast：不要自动发动冲撞
    public static UnitOrder Move(Vector2 p) => new() { Kind = OrderKind.Move, Target = -1, Point = p };
    public static UnitOrder Attack(int t, Vector2 then, bool soft) => new() { Kind = OrderKind.Attack, Target = t, Point = then, Soft = soft };
    public static UnitOrder AttackMove(Vector2 p) => new() { Kind = OrderKind.AttackMove, Target = -1, Point = p };
    public static UnitOrder Of(OrderKind k, int t = -1, Vector2 p = default) => new() { Kind = k, Target = t, Point = p };
}

/// 战术层的输出。内核每步按 Slots 的先后逐条执行，然后 Clear。
public sealed class OrderBuffer {
    readonly UnitOrder[] orders; readonly int[] slots; public int Count { get; private set; }
    public OrderBuffer(int capacity) { orders = new UnitOrder[capacity]; slots = new int[capacity]; }
    public void Clear() { for (int i = 0; i < Count; i++) orders[slots[i]].Kind = OrderKind.None; Count = 0; }
    public void Set(int slot, in UnitOrder o) { if (orders[slot].Kind == OrderKind.None) slots[Count++] = slot; orders[slot] = o; }
    public bool Has(int slot) => orders[slot].Kind != OrderKind.None;
    public ref readonly UnitOrder this[int slot] => ref orders[slot];
    public int SlotAt(int k) => slots[k];
}
