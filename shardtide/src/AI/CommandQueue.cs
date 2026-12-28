// 反应与手速。每道命令都要先等过反应时间，再从令牌桶里取一次指令额度；要紧的先发。
// 同一个 Key 的新命令会顶替还没发出去的旧命令，但沿用旧命令的就绪时刻，避免“一直改主意、一直不动手”。
using System;
using Rts.Core;
namespace Rts.AI;

public enum Prio : byte { Save, Fight, Spend, Build, Work, Idle }
struct Pending { public AiCommand Cmd; public SquadOrder Order; public bool IsSquad; public int Key, Ready, Count, Clay, Glaze, Plan; public byte Prio; }

sealed class CommandQueue {
    const int Cap = 48, Units = 200; readonly Pending[] q = new Pending[Cap]; readonly int[] pool = new int[Cap * Units]; public int N;
    public float Tokens; float perTick, burst; int reaction; public int Issued, Rejected; public int ClayHeld, GlazeHeld;
    public void Configure(Difficulty d) { perTick = d.Apm / 60f / SimConst.TicksPerSecond; burst = d.Burst; reaction = Math.Max(1, (int)(d.Reaction * SimConst.TicksPerSecond)); Tokens = burst; }
    public bool Has(int key) { for (int i = 0; i < N; i++) if (q[i].Key == key) return true; return false; }
    public void Add(int tick, Prio p, int key, in AiCommand c, ReadOnlySpan<int> units, int clay = 0, int glaze = 0, int plan = -1) => Put(tick, new Pending { Cmd = c, Prio = (byte)p, Key = key, Clay = clay, Glaze = glaze, Plan = plan }, units);
    public void Add(int tick, Prio p, int key, in SquadOrder o, ReadOnlySpan<int> units) => Put(tick, new Pending { Order = o, IsSquad = true, Prio = (byte)p, Key = key, Plan = -1 }, units);
    void Put(int tick, Pending x, ReadOnlySpan<int> units) {
        x.Ready = tick + reaction; int at = -1; for (int i = 0; i < N; i++) if (q[i].Key == x.Key) { at = i; x.Ready = Math.Min(q[i].Ready, x.Ready); ClayHeld -= q[i].Clay; GlazeHeld -= q[i].Glaze; break; }
        if (at < 0) { if (N < Cap) at = N++; else { int w = 0; for (int i = 1; i < N; i++) if (q[i].Prio > q[w].Prio || q[i].Prio == q[w].Prio && q[i].Ready > q[w].Ready) w = i; if (q[w].Prio <= x.Prio) return; ClayHeld -= q[w].Clay; GlazeHeld -= q[w].Glaze; at = w; } }
        x.Count = Math.Min(units.Length, Units); units[..x.Count].CopyTo(pool.AsSpan(at * Units, Units)); q[at] = x; ClayHeld += x.Clay; GlazeHeld += x.Glaze;
    }
    void RemoveAt(int i) { ClayHeld -= q[i].Clay; GlazeHeld -= q[i].Glaze; N--; if (i != N) { q[i] = q[N]; Array.Copy(pool, N * Units, pool, i * Units, q[i].Count); } }
    public void Cancel(int key) { for (int i = 0; i < N; i++) if (q[i].Key == key) { RemoveAt(i); return; } }
    /// 每步调用。failedPlan 收到被拒绝的建造计划编号，没有则为 -1。
    public void Flush(IAiView v, IAiCommands c, ISquadExecutor ex, out int failedPlan) {
        failedPlan = -1; Tokens = MathF.Min(burst, Tokens + perTick); int t = v.Tick;
        while (N > 0 && Tokens >= 1) {
            int b = -1; for (int i = 0; i < N; i++) { if (q[i].Ready > t) continue; if (b < 0 || q[i].Prio < q[b].Prio || q[i].Prio == q[b].Prio && (q[i].Ready < q[b].Ready || q[i].Ready == q[b].Ready && q[i].Key < q[b].Key)) b = i; }
            if (b < 0) return;
            if (t - q[b].Ready > 160 && q[b].Prio >= (byte)Prio.Spend) { if (q[b].Plan >= 0) failedPlan = q[b].Plan; RemoveAt(b); continue; }   // 拖过八秒的杂事不再有意义
            var units = new ReadOnlySpan<int>(pool, b * Units, q[b].Count); int cost = 1;
            if (q[b].IsSquad) cost = Math.Max(1, ex.Execute(q[b].Order, units, v, c)); else if (!c.Issue(q[b].Cmd, units)) { Rejected++; if (q[b].Plan >= 0) failedPlan = q[b].Plan; }
            Tokens -= cost; Issued += cost; RemoveAt(b);
        }
    }
    public void Io(Ser s) { s.S(ref N); s.A(q, N); s.A(pool, N * Units); s.S(ref Tokens); s.S(ref Issued); s.S(ref Rejected); s.S(ref ClayHeld); s.S(ref GlazeHeld); }
}
