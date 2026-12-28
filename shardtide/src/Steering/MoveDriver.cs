// Turns "go to this slot along this flow" into the desired velocity ISteering wants, and decides when a unit has arrived.
// The simulation core may use it as is, or copy the rules into its own order code.
using System;
using System.IO;
using System.Numerics;
using Rts.Core;
namespace Rts.Steering;

public enum MoveStatus : byte { None, Moving, Arrived }

public sealed class MoveDriver {
    public const int MaxGroups = 1024;
    public readonly MoveStatus[] Status; public readonly Vector2[] Slot; public readonly int[] Flow, Group; public readonly float[] SpeedCap; public readonly byte[] Rank;
    readonly bool[] direct; readonly float[] crowdT; readonly int[] q = new int[48]; readonly float[] gSum = new float[MaxGroups]; readonly int[] gN = new int[MaxGroups], gAll = new int[MaxGroups]; readonly float[] gArea = new float[MaxGroups]; int tick;

    public MoveDriver(int cap) { Status = new MoveStatus[cap]; Slot = new Vector2[cap]; Flow = new int[cap]; Group = new int[cap]; SpeedCap = new float[cap]; Rank = new byte[cap]; direct = new bool[cap]; crowdT = new float[cap]; }

    /// flow < 0: walk straight. group (0..1023): units ordered together. speedCap: slowest member's speed for a march in step, 0 = own speed.
    public void Order(int i, int flow, Vector2 slot, int group, byte rank = 0, float speedCap = 0) { Status[i] = MoveStatus.Moving; Slot[i] = slot; Flow[i] = flow; Group[i] = group & (MaxGroups - 1); Rank[i] = rank; SpeedCap[i] = speedCap; direct[i] = false; crowdT[i] = 0; }
    public void Stop(int i) => Status[i] = MoveStatus.None;

    public void Fill(Agents a, IPathing path, GridMap map, ISpatial sp, SteeringSystem st, Vector2[] want, float dt) {
        tick++; int n = a.Count; Array.Clear(gSum); Array.Clear(gN); Array.Clear(gAll); Array.Clear(gArea);
        for (int i = 0; i < n; i++) if (a.Alive[i] && Status[i] != MoveStatus.None) {
            int g = Group[i]; gAll[g]++; float dm = 2.2f * a.Radius[i]; gArea[g] += dm * dm;
            if (Status[i] == MoveStatus.Moving && SpeedCap[i] > 0) { gSum[g] += Remaining(a, path, i); gN[g]++; }
        }
        for (int i = 0; i < n; i++) {
            if (!a.Alive[i]) { Status[i] = MoveStatus.None; continue; } if (Status[i] != MoveStatus.Moving) continue;
            Vector2 d = Slot[i] - a.Pos[i]; float dist = DetMath.Len(d); int g = Group[i];
            if (dist < .06f) { Arrive(a, st, want, i, Slot[i]); continue; }
            if (((tick + i) & 3) == 0 || Flow[i] < 0) direct[i] = Flow[i] < 0 || (dist < 14f && Clear(map, a.Move[i], a.Pos[i], Slot[i], a.Radius[i]));
            Vector2 u = direct[i] ? d / dist : path.Direction(Flow[i], a.Pos[i]); if (u == Vector2.Zero) u = d / dist;
            float br = st.Brake[i] > 0 ? st.Brake[i] : a.Accel[i] * 2f, v = a.MaxSpeed[i];
            if (SpeedCap[i] > 0 && gN[g] > 1) { float lag = Remaining(a, path, i) - gSum[g] / gN[g]; v = MathF.Min(v, SpeedCap[i] * Math.Clamp(1f + lag * .04f, .85f, 1.1f)); }
            if (direct[i]) v = MathF.Min(v, MathF.Min(MathF.Sqrt(2f * br * .7f * dist), dist / dt));
            want[i] = u * v;
            // near the end: trade places with a neighbour when that shortens both walks, stop when the place is taken
            if (dist < 12f && ((tick + i) % 3) == 0) {
                int c = sp.Query(a.Pos[i], a.Radius[i] + .5f, q); float pack = MathF.Sqrt(gArea[g] * .42f) + a.Radius[i]; bool done = false;
                for (int z = 0; z < c && !done; z++) {
                    int j = q[z]; if (j == i || Status[j] == MoveStatus.None || Group[j] != g || a.Player[j] != a.Player[i]) continue;
                    float r = a.Radius[i] / a.Radius[j];
                    if (Slot[i] != Slot[j] && Rank[i] == Rank[j] && a.Move[i] == a.Move[j] && r > .85f && r < 1.18f && !a.Anchored[j]) {
                        float now = Vector2.DistanceSquared(a.Pos[i], Slot[i]) + Vector2.DistanceSquared(a.Pos[j], Slot[j]), alt = Vector2.DistanceSquared(a.Pos[i], Slot[j]) + Vector2.DistanceSquared(a.Pos[j], Slot[i]);
                        if (alt < now - .3f) { (Slot[i], Slot[j]) = (Slot[j], Slot[i]); direct[i] = direct[j] = Flow[i] < 0; if (Status[j] == MoveStatus.Arrived) { Status[j] = MoveStatus.Moving; crowdT[j] = 0; } crowdT[i] = 0; break; }
                    }
                    if (Status[j] == MoveStatus.Arrived && dist < pack) {
                        bool shared = Slot[i] == Slot[j]; float dj = Vector2.DistanceSquared(a.Pos[j], Slot[i]);
                        if (dj < dist * dist && Vector2.Distance(a.Pos[i], a.Pos[j]) - a.Radius[i] - a.Radius[j] < .2f) { if (shared && dist < pack * .6f) done = true; else { crowdT[i] += 3 * dt; if (crowdT[i] > (shared ? .3f : 1.2f) && st.Blocked[i] > .2f) done = true; } break; }
                    }
                }
                if (!done && dist < 1.2f && st.Blocked[i] > 1.2f) done = true;
                if (done) Arrive(a, st, want, i, a.Pos[i]);
            }
        }
    }

    float Remaining(Agents a, IPathing path, int i) { if (Flow[i] < 0 || direct[i]) return Vector2.Distance(a.Pos[i], Slot[i]); float d = path.Distance(Flow[i], a.Pos[i]); return float.IsFinite(d) ? d : Vector2.Distance(a.Pos[i], Slot[i]); }
    void Arrive(Agents a, SteeringSystem st, Vector2[] want, int i, Vector2 home) { Status[i] = MoveStatus.Arrived; want[i] = Vector2.Zero; st.SetHome(i, home); crowdT[i] = 0; }

    /// Can a disc of radius r walk the straight line?
    public static bool Clear(GridMap m, MoveClass c, Vector2 a, Vector2 b, float r) {
        Vector2 d = b - a; float l = DetMath.Len(d); if (l < 1e-4f) return true; d /= l; Vector2 s = new Vector2(-d.Y, d.X) * (r * .92f); int k = (int)(l * 2f) + 1; float st = l / k;
        for (int i = 1; i <= k; i++) { Vector2 p = a + d * (st * i); if (!Ok(m, c, p) || !Ok(m, c, p + s) || !Ok(m, c, p - s)) return false; }
        return true;
        static bool Ok(GridMap m, MoveClass c, Vector2 p) => p.X >= 0 && p.Y >= 0 && p.X < m.W && p.Y < m.H && m.Passable(c, (int)p.Y * m.W + (int)p.X);
    }

    public void Save(BinaryWriter w, int count) { w.Write(tick); w.Write(count); for (int i = 0; i < count; i++) { w.Write((byte)Status[i]); w.Write(Slot[i].X); w.Write(Slot[i].Y); w.Write(Flow[i]); w.Write(Group[i]); w.Write(SpeedCap[i]); w.Write(Rank[i]); w.Write(direct[i]); w.Write(crowdT[i]); } }
    public void Load(BinaryReader r) { Array.Clear(Status); tick = r.ReadInt32(); int n = r.ReadInt32(); for (int i = 0; i < n; i++) { Status[i] = (MoveStatus)r.ReadByte(); float x = r.ReadSingle(); Slot[i] = new Vector2(x, r.ReadSingle()); Flow[i] = r.ReadInt32(); Group[i] = r.ReadInt32(); SpeedCap[i] = r.ReadSingle(); Rank[i] = r.ReadByte(); direct[i] = r.ReadBoolean(); crowdT[i] = r.ReadSingle(); } }
}
