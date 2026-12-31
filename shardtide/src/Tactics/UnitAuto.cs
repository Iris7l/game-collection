// 玩家单位的默认自动行为：自卫、不擅离、有追击上限、打完回原位；修补者自动照看伤员；水快淹到脚下时先走一步，退潮后自己回来。
// 电脑的单位在没有小队命令时也用同一套，所以双方完全对等。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.Tactics;

public enum Stance : byte { Guard, Aggressive, HoldGround, HoldFire }   // 自卫（默认）、迎击、坚守、停火

public sealed class UnitAuto {
    readonly CombatView v; readonly DamageLedger ledger; readonly FloodField flood; readonly byte[] mode; readonly int[] scratch = new int[512];
    const byte Idle = 0, Fighting = 1, Returning = 2, Sheltering = 3;
    public float AcquireExtra = 2f, AcquireMin = 4f;            // 索敌：射程加 2 米，近战至少 4 米
    public float LeashGuard = 6f, LeashProvoked = 10f, LeashAggressive = 16f; // 追击上限；被够不着的敌人打到时放宽一些
    public float HelpRadius = 6f; public bool AvoidOverkill = true, SelfRescue = true;
    public UnitAuto(CombatView view, DamageLedger l, FloodField f) { v = view; ledger = l; flood = f; mode = new byte[view.Agents.Capacity]; }
    public void Reset(int slot) => mode[slot] = Idle;           // 玩家下了新命令，或格位换人时调用

    /// 自动选目标：先看能不能马上打到，再看是否正在打我、能否打我，其余按远近；建筑最后。注定倒下的不选。没有合适的返回 -1。
    public int Pick(int slot, float reach, bool buildings = true) {
        var a = v.Agents; var w = v.Weapon(slot); if (w == null) return -1; int n = v.Space.Query(a.Pos[slot], reach + a.Radius[slot], scratch); int me = a.Player[slot], best = -1; float bc = float.PositiveInfinity; int cur = v.Target[slot];
        for (int k = 0; k < n; k++) {
            int e = scratch[k]; if (!a.Alive[e] || !v.HostileTo(me, e) || !v.Sees(me, e)) continue; var d = v.Def(e); if (d.Is(Tag.Building) && (!buildings || d.Weapons.Length == 0 && v.Hp[e] <= 0)) continue;
            float g = v.Gap(slot, e); if (g > reach) continue; if (AvoidOverkill && ledger.Doomed(e, v.Hp[e], slot)) continue;
            bool threat = d.Weapons.Length > 0 && d.Role != UnitRole.Worker;
            float c = MathF.Max(0, g - w.Range) * 2f + g * .25f + (v.Target[e] == slot ? 0 : threat ? 1.5f : 4f) + (d.Is(Tag.Building) ? (threat ? 2f : 30f) : 0) + (g < w.MinRange ? 40f : 0) - (e == cur ? 1.2f : 0);
            if (c < bc) { bc = c; best = e; }
        }
        return best;
    }
    public float AcquireRange(int slot) { var w = v.Weapon(slot); return w == null ? 0 : MathF.Max(AcquireMin, w.Range + AcquireExtra); }

    /// 单位手上没有命令时调用（建议每 4 步一次，按格位错开）。home 是玩家让它待的地方。返回 true 表示要执行 o。
    public bool Decide(int slot, Stance stance, Vector2 home, out UnitOrder o) {
        o = default; var a = v.Agents; var u = v.Def(slot); var pos = a.Pos[slot]; float fromHome = DetMath.Dist(pos, home);
        if (v.Retreating[slot] || u.Speed <= 0) return false;
        if (SelfRescue && stance != Stance.HoldGround && flood.MustLeave(slot, 1.5f, out var dry)) { mode[slot] = Sheltering; o = UnitOrder.Move(dry); return true; }
        if (mode[slot] == Sheltering) { if (flood.SecondsLeft(a.Move[slot], home) < 45f || v.Agents.Move[slot] == MoveClass.Heavy && flood.SecondsLeft(MoveClass.Heavy, home) < 60f) return FightNear(slot, 0f, pos, ref o); mode[slot] = Returning; }
        if (u.Role == UnitRole.Worker || stance == Stance.HoldFire) return false;
        if (u.Can(Ability.Mend) && MendNear(slot, home, stance, ref o)) return true;
        if (u.Weapons.Length == 0) return GoHome(slot, home, fromHome, ref o);
        if (stance == Stance.HoldGround) return FightNear(slot, 0f, home, ref o);
        float leash = stance == Stance.Aggressive ? LeashAggressive : LeashGuard; bool hit = v.Tick - v.LastHitTick[slot] <= 20; int foe = hit ? v.LastHitBy[slot] : -1;
        if (mode[slot] == Returning) {                          // 回程不再被勾引，除非有人就在射程内打我
            if (fromHome <= 1.2f) mode[slot] = Idle; else { if (hit && foe >= 0 && a.Alive[foe] && v.InRange(slot, foe) && fromHome < leash) { mode[slot] = Fighting; o = UnitOrder.Attack(foe, home, true); return true; } o = UnitOrder.Move(home); return true; }
        }
        int t = Pick(slot, stance == Stance.Aggressive ? MathF.Max(u.Sight - 1f, AcquireRange(slot)) : AcquireRange(slot), stance == Stance.Aggressive); float limit = leash;
        if (t < 0) {                                            // 近处没有敌人，但我或邻近的友军正在挨打：去支援，追得稍远些
            t = Valid(slot, foe); if (t < 0 && !hit) t = HelpNeighbour(slot); limit = MathF.Max(leash, LeashProvoked);
        }
        if (t >= 0) {
            float need = DetMath.Dist(a.Pos[t], home) - v.Weapon(slot).Range - a.Radius[slot] - a.Radius[t];   // 打到它需要离开原位多远
            if (v.InRange(slot, t) || need <= limit) { mode[slot] = Fighting; o = UnitOrder.Attack(t, home, true); return true; }
        }
        return GoHome(slot, home, fromHome, ref o);
    }
    int Valid(int slot, int foe) => foe >= 0 && v.Agents.Alive[foe] && v.Hostile(slot, foe) && v.Sees(v.Agents.Player[slot], foe) ? foe : -1;
    bool GoHome(int slot, Vector2 home, float d, ref UnitOrder o) { if (mode[slot] == Idle && d < 2.5f || d <= 1.2f) { mode[slot] = Idle; return false; } mode[slot] = Returning; o = UnitOrder.Move(home); return true; }
    bool FightNear(int slot, float extra, Vector2 home, ref UnitOrder o) { var w = v.Weapon(slot); if (w == null) return false; int t = Pick(slot, w.Range + extra, false); if (t < 0) return false; o = UnitOrder.Attack(t, home, true); o.NoAutoCast = true; return true; }
    int HelpNeighbour(int slot) {
        var a = v.Agents; int n = v.Space.Query(a.Pos[slot], HelpRadius, scratch), best = -1; float bg = float.PositiveInfinity;
        for (int k = 0; k < n; k++) { int f = scratch[k]; if (f == slot || a.Player[f] != a.Player[slot] || v.Tick - v.LastHitTick[f] > 20) continue; int e = Valid(slot, v.LastHitBy[f]); if (e < 0) continue; float g = v.Gap(slot, e); if (g < bg) { bg = g; best = e; } }
        return best;
    }
    bool MendNear(int slot, Vector2 home, Stance st, ref UnitOrder o) {
        var a = v.Agents; float reach = st == Stance.HoldGround ? v.Cat.Ability.MendRange : v.Cat.Ability.MendRange + 4f; int n = v.Space.Query(a.Pos[slot], reach, scratch), best = -1; float bs = 0;
        for (int k = 0; k < n; k++) {
            int f = scratch[k]; if (f == slot || a.Player[f] != a.Player[slot] || v.Hp[f] >= v.HpMax[f] - .5f || v.Def(f).Is(Tag.Building) || v.Retreating[f] || DetMath.Dist(a.Pos[f], home) > LeashGuard + reach) continue;
            float r = v.Hp[f] / v.HpMax[f], s = 1.2f - r + (r < v.Cat.Rules.CrackPct ? 1f : 0) + (v.Target[slot] == f ? .15f : 0); if (s > bs) { bs = s; best = f; }
        }
        if (best < 0) return false; mode[slot] = Fighting; o = UnitOrder.Of(OrderKind.Mend, best, home); return true;
    }
}
