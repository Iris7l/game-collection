// 防溢出登记。起手时记下“这一击预计何时、对谁、造成多少”，后来者据此判断目标是否注定倒下。
using System;
namespace Rts.Tactics;

public sealed class DamageLedger {
    readonly float[] pending; readonly int[] regTarget; readonly float[] regDamage; readonly int[] regLand; int high;
    public DamageLedger(int capacity) { pending = new float[capacity]; regTarget = new int[capacity]; regDamage = new float[capacity]; regLand = new int[capacity]; Array.Fill(regTarget, -1); }
    /// 起手时调用。一名攻击者同一时刻只有一笔（现有兵种的飞行时间都短于攻击间隔）。
    public void Register(int attacker, int target, float damage, int landTick) {
        Clear(attacker); regTarget[attacker] = target; regDamage[attacker] = damage; regLand[attacker] = landTick; pending[target] += damage; if (attacker >= high) high = attacker + 1;
    }
    /// 命中、前摇被打断、攻击者在出手前阵亡时调用。
    public void Clear(int attacker) {
        int t = regTarget[attacker]; if (t < 0) return;
        pending[t] -= regDamage[attacker]; if (pending[t] < 1e-3f) pending[t] = 0; regTarget[attacker] = -1;
    }
    /// 单位倒下或格位回收时调用，清掉所有指向它的登记。
    public void ForgetTarget(int target) { for (int i = 0; i < high; i++) if (regTarget[i] == target) regTarget[i] = -1; pending[target] = 0; }
    public float Pending(int target) => pending[target];
    public float PendingExcept(int target, int attacker) => regTarget[attacker] == target ? pending[target] - regDamage[attacker] : pending[target];
    public bool Doomed(int target, float hp, int attacker) => PendingExcept(target, attacker) >= hp - 1e-3f;
}
