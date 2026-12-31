// 烘焙后的数值表：秒已换成步，角度已换成弧度，标签与技能已换成位。每名玩家各有一份，科技只改自己的那份。
using System;
namespace Rts.Sim;

[Flags] public enum Tag : byte { None = 0, Thin = 1, Thick = 2, Grand = 4, Machine = 8, Building = 16, Worker = 32 }
[Flags] public enum Ability : ushort { None = 0, Brace = 1, Deploy = 2, Mend = 4, Surge = 8, Charge = 16, FieldKiln = 32, AuraHeat = 64, BuildWall = 128, Brazier = 256, Reveal = 512, Plunge = 1024, AuraDamp = 2048, Ambush = 4096, Burrow = 8192 }
public enum Role : byte { None, Worker, Army, Support, Main, Supply, Depot, Production, Research, Defense, Age2, Age3, Special, Heat, Wall, Gate }

public sealed class WeaponDef {
    public float Damage, Range, MinRange, Projectile, Push, BonusVsCharge, ConeRadius, ConeCos, BurnDps;
    public int Period, Windup, Backswing, BurnTicks, SlowTicks;
    public readonly float[] Bonus = new float[6];            // 下标 = Tag 的位次
    public float[] SplashR = Array.Empty<float>(), SplashM = Array.Empty<float>();
    public bool Deployed, GroundAim;
}
public class EntityDef {
    public string Id, Name, Faction; public int Index; public Role Role; public Tag Tags; public Ability Abilities; public float Hp, Armor, Sight; public int Clay, Glaze, BuildTime;
    public string[] Requires; public WeaponDef[] Weapons; public int Packed = -1, Deployed = -1;   // 收起与架起时各用第几件武器
    public int Cost => Clay + Glaze; public bool Has(Ability a) => (Abilities & a) != 0;
}
public sealed class UnitDef : EntityDef { public Rts.Core.MoveClass Move; public float Speed, Radius, Mass, Turn; public int Supply, SplitN; public string[] BuiltAt; public string Split; }
public sealed class BuildingDef : EntityDef { public int W, H, Supply; public bool Dropoff, Lowland; public bool Kiln => Role is Role.Main or Role.Production; }
public sealed class TechDef {
    public string Id, Name, Faction; public int Index, Clay, Glaze, Time, AtBuilding; public bool IsAge; public string[] Requires; public System.Text.Json.Nodes.JsonArray Effects;
}

public sealed class Rules {
    public float ShallowDepth, DrownPct, DrownSpeed, ShallowSpeed, WetHeavySpeed;
    public int StartWorkers, StartClay, StartGlaze, StartSupply, MaxSupply;
    public float UplandTrip, FlatTrip, GlazeTrip, ShallowGather; public int MineTicks; public float[] SlotEfficiency; public float UplandPit, FlatPit, GlazeNode;
    public float ShardPct, ShardCarry, ShardGlaze, ShardClay; public int ShardDecay;
    public int MaxBatch, SealTicks; public float BatchFactor;
    public float MinDamagePct, HighGround, LowGround, HeightDelta, CrackPct, GoldBonus, GoldGlazePct, RetreatSpeed, RetreatDamage, BrazierRadius, HeatDamage, HeatArmor; public int GoldMax, HeatTicks;
    public int KilnHoldTicks;
    public int BraceStill; public float BraceMult; public bool BraceStops; public int DeploySetup, DeployPack;
    public float MendRange, MendRate, MendBuildingRate, WorkerMend, KilnMend, KilnMendRange, RepairCost; public int KilnMendTargets; public int MendTargets, GildTicks;
    public int SurgeCool, SurgeWindup, SurgeStun; public float SurgeRange, SurgeCos, SurgeDamage, SurgePush;
    public int ChargeCool, ChargeStun; public float ChargeMin, ChargeMax, ChargeSpeed, ChargeDamage, ChargePush, ChargeMass;
    public string[] FieldUnits; public float FieldTime; public bool FieldStop; public float AuraRadius;
    public float WallReach, BrazierReach; public int BrazierCool; public int RevealCool, RevealTicks; public float RevealRadius, RevealRange; public int PlungeTicks; public float PlungeDamage;
    public int EbbTicks; public float EbbSpeed, EbbRegen, WaterRegen; public bool Quench; public float HeatBuild, LandMin, LowlandMin;
    // 泥裔：湿、伏水、黏泥与潜行
    public int DampTicks, LurkStill, LurkShown, BurrowCool, BurrowSupply; public bool LurkMove; public float DampRegen, DrySpeed, SwimSpeed, LurkDepth, LurkSee, FireMult, SlowMult, AmbushDamage, UnderGather, Refund, FloodMend, DampRadius, PoolRadius, BurrowReach;
}
