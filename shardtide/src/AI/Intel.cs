// 情报板：只收录亲眼见过的敌情。每条都有时间戳；位置的可信度随时间衰减，回头看见那里已经没人时立即作废。
using System;
using System.Numerics;
using Rts.Core;
namespace Rts.AI;

public struct Seen { public int Id; public short Type; public byte Owner; public bool IsBuilding, Visible; public Vector2 Pos, Vel; public int Tick; public float Hp, Progress, PosConf; }

public sealed class Intel {
    public const int Cap = 768; public Seen[] A = new Seen[Cap]; Seen[] b = new Seen[Cap]; public int N;
    readonly GameDb db; public readonly float[] Total;                 // 每个 Kind 的已知在世数量（带衰减）
    public float ArmyValue, StaticValue, KilledValue, LostValue; public int Workers, LastArmySeen, LastBaseSeen, Mains, Producers;
    public float ScoutedArmy; public bool SeenAge2, SeenAge3;
    public Intel(GameDb d) { db = d; Total = new float[d.K]; }
    public int Find(int id) { int lo = 0, hi = N - 1; while (lo <= hi) { int m = (lo + hi) / 2; if (A[m].Id == id) return m; if (A[m].Id < id) lo = m + 1; else hi = m - 1; } return -1; }
    /// 两边都按 Id 升序，线性归并，不需要散列表。
    public void Merge(IAiView v, int dt) {
        var e = v.Enemies; int i = 0, j = 0, n = 0, t = v.Tick;
        while (i < N || j < e.Length) {
            if (j >= e.Length || i < N && A[i].Id < e[j].Id) {
                ref Seen s = ref A[i++]; s.Visible = false;
                if (s.IsBuilding) { if (v.Visible(v.Map.CellOf(s.Pos))) continue; }     // 看得见那块地却看不见建筑，说明已经没了
                else {
                    if (s.PosConf > 0 && v.Visible(v.Map.CellOf(s.Pos))) s.PosConf = 0; else s.PosConf *= 1f - dt * .0011f;   // 约四十五秒减到三成七
                    if (t - s.Tick > 20 * 240) continue;                                // 四分钟没再见到，不再作数
                }
                if (n < Cap) b[n++] = s;
            } else {
                ref readonly EnemyView q = ref e[j]; if (!v.IsEnemy(q.Owner)) { j++; continue; }
                Seen s = default; if (i < N && A[i].Id == q.Id) { s = A[i++]; if (s.Visible && !q.IsBuilding) s.Vel = (q.Pos - s.Pos) * (SimConst.TicksPerSecond / (float)Math.Max(1, t - s.Tick)); else s.Vel = default; }
                s.Id = q.Id; s.Type = q.Type; s.Owner = q.Owner; s.IsBuilding = q.IsBuilding; s.Visible = true; s.Pos = q.Pos; s.Tick = t; s.Hp = q.HpRatio; s.Progress = q.Progress; s.PosConf = 1; j++; if (n < Cap) b[n++] = s;
            }
        }
        (A, b) = (b, A); N = n;
    }
    public void Remove(int id) { int i = Find(id); if (i < 0) return; Array.Copy(A, i + 1, A, i, N - i - 1); N--; }
    public void Summarize(int tick, int foe = -1) {   // foe 不为负：多人局里只把主攻对手的兵力算足，别家只作参考
        Array.Clear(Total); ArmyValue = StaticValue = 0; Workers = Mains = Producers = 0;
        for (int i = 0; i < N; i++) { ref Seen s = ref A[i]; if (s.IsBuilding) { var d = db.Buildings[s.Type]; Total[db.U + s.Type]++; if (d.Weapons.Length > 0) StaticValue += d.Value; if (d.Role == BRole.Main) Mains++; if (d.Role is BRole.Barracks or BRole.Works) Producers++; if (d.Role == BRole.Age2) SeenAge2 = true; if (d.Role == BRole.Age3) SeenAge3 = true; continue; }
            var u = db.Units[s.Type]; float w = tick - s.Tick < 20 * 90 ? 1 : .6f; if (foe >= 0 && s.Owner != foe) w *= .3f; Total[s.Type] += w; if (u.Worker) Workers++; else { ArmyValue += u.Value * w; if (s.Tick > LastArmySeen) LastArmySeen = s.Tick; if (u.Tier == 2) SeenAge2 = true; if (u.Tier == 3) SeenAge2 = SeenAge3 = true; } }
    }
    /// 收集某处周围的敌军，按位置可信度计数；返回造价合计。
    public float Gather(Vector2 p, float r, Span<float> into, bool withStatic, bool withWorkers = false, float minConf = .25f) {
        float val = 0; for (int i = 0; i < N; i++) { ref Seen s = ref A[i]; float rr = r + (s.IsBuilding ? 3 : 0); if (Vector2.DistanceSquared(s.Pos, p) > rr * rr) continue;
            if (s.IsBuilding) { if (withStatic && db.Buildings[s.Type].Weapons.Length > 0 && s.Progress > .9f) { into[db.U + s.Type]++; val += db.Buildings[s.Type].Value; } continue; }
            if (s.PosConf < minConf) continue; var u = db.Units[s.Type]; if (u.Worker && !withWorkers) continue; into[s.Type] += s.PosConf * (.4f + .6f * s.Hp); val += u.Value * s.PosConf; }
        return val;
    }
    public void Io(Ser s) { s.S(ref N); s.A(A, N); s.S(ref ArmyValue); s.S(ref StaticValue); s.S(ref KilledValue); s.S(ref LostValue); s.S(ref Workers); s.S(ref LastArmySeen); s.S(ref LastBaseSeen); s.S(ref Mains); s.S(ref Producers); s.S(ref ScoutedArmy); s.S(ref SeenAge2); s.S(ref SeenAge3); s.A(Total); }
}
