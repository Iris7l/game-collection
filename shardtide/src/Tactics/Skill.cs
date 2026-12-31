// 技巧开关与六档难度。各档的差别只在会不会用某项技巧、多久想一次、反应多慢、每分钟能下多少道命令，没有任何数值加成。
using System;
namespace Rts.Tactics;

[Flags] public enum Craft : uint {
    None = 0,
    Focus = 1 << 0,          // 集火与克制优先
    NoOverkill = 1 << 1,     // 防溢出：注定倒下的目标不再分配
    Kite = 1 << 2,           // 边打边退、边打边追
    Rows = 1 << 3,           // 接敌前整队，前排在前，后排在后，到齐再打
    HurtPull = 1 << 4,       // 残血后撤，近处有窑便回去修补
    Dodge = 1 << 5,          // 躲开看得见的落点
    Spread = 1 << 6,         // 对付溅射时拉开间距
    Flank = 1 << 7,          // 快速近战绕到侧后打远程
    HighGround = 1 << 8,     // 占高地迎敌
    DeployTiming = 1 << 9,   // 提前架起莲座，不必要时不收
    SmartCharge = 1 << 10,   // 陶犀等前排接上再冲，挑投手，避开架枪
    Rearguard = 1 << 11,     // 断后：甩不掉追兵时留下前排拖住
    FloodRescue = 1 << 12,   // 被淹前撤到高处
    Surge = 1 << 13,         // 海瓮涌浪
    Mend = 1 << 14,          // 执壶、封泥匠分头照看并躲在后面
    Judge = 1 << 15,         // 用胜算决定打还是走
    Surround = 1 << 16,      // 近战分散到不同目标，避免堵在一处
    All = (1u << 17) - 1
}

public sealed class Skill {
    public string Name = ""; public Craft Use; public int ThinkTicks = 2, ReactionTicks = 5; public float OrdersPerMinute = 300;
    public float EngageAt = .55f, LeaveAt = .22f;               // 胜算高于前者才主动开战，低于后者才撤
    public bool Has(Craft c) => (Use & c) != 0;
    public Skill With(Craft c) => new() { Name = Name, Use = Use | c, ThinkTicks = ThinkTicks, ReactionTicks = ReactionTicks, OrdersPerMinute = OrdersPerMinute, EngageAt = EngageAt, LeaveAt = LeaveAt };
    public Skill Without(Craft c) { var s = With(Craft.None); s.Use = Use & ~c; return s; }

    /// 下标 0 到 5 对应六档难度。命令数按“同一刻发给一群单位的同一道命令算一次”计，与玩家框选后点一下相同。
    public static Skill[] Tiers = {
        new() { Name = "入门", ThinkTicks = 24, ReactionTicks = 30, OrdersPerMinute = 40, LeaveAt = 0,
            Use = Craft.None },
        new() { Name = "简单", ThinkTicks = 16, ReactionTicks = 20, OrdersPerMinute = 70, LeaveAt = .05f,
            Use = Craft.Mend | Craft.Surge | Craft.FloodRescue },
        new() { Name = "普通", ThinkTicks = 10, ReactionTicks = 14, OrdersPerMinute = 110, LeaveAt = .12f,
            Use = Craft.Mend | Craft.Surge | Craft.FloodRescue | Craft.Rows | Craft.DeployTiming | Craft.Judge | Craft.NoOverkill },
        new() { Name = "困难", ThinkTicks = 6, ReactionTicks = 10, OrdersPerMinute = 160, LeaveAt = .18f,
            Use = Craft.Mend | Craft.Surge | Craft.FloodRescue | Craft.Rows | Craft.DeployTiming | Craft.Judge | Craft.NoOverkill | Craft.Focus | Craft.HighGround | Craft.SmartCharge | Craft.Surround | Craft.Spread },
        new() { Name = "极难", ThinkTicks = 4, ReactionTicks = 7, OrdersPerMinute = 240, LeaveAt = .22f, Use = Craft.All & ~(Craft.Flank | Craft.Dodge) },
        new() { Name = "大师", ThinkTicks = 2, ReactionTicks = 5, OrdersPerMinute = 360, LeaveAt = .22f, Use = Craft.All },
    };
}
