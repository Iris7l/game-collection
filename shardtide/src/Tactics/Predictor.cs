// 胜算估计。把两军压到一条进军轴上做粗略推演：逐个单位、每步 0.2 秒，带射程、接敌先后、近战站位数、溅射、修补、冲撞、架设、高差与防溢出。
// 比“人数×生命×秒伤”多算的正是这些项目；结果是确定的，同样的输入必得同样的输出。
using System;
using Rts.Core;
namespace Rts.Tactics;

public struct Fighter { public int Type; public float Hp, HpRatio, Dist, Height; public byte Gold; public bool Heated, Deployed, Retreating; } // Dist：离前线（己方最前者）还差几米；Hp ≤ 0 时按 HpRatio × 满血

public sealed class Force {
    public readonly Fighter[] F; public int Count;
    public float Width;                                         // 横向展开的宽度，0 表示按人数估
    public bool Kites = true;                                   // 会不会边打边退
    public Force(int cap = 160) { F = new Fighter[cap]; }
    public void Clear() { Count = 0; Width = 0; Kites = true; }
    public void Add(int type, int n = 1, float hpRatio = 1, float height = 0, byte gold = 0, bool heated = false) { for (int i = 0; i < n && Count < F.Length; i++) F[Count++] = new Fighter { Type = type, HpRatio = hpRatio, Height = height, Gold = gold, Heated = heated, Dist = -1 }; }
}

public struct Outlook { public float Win, LeftA, LeftB, Seconds; }  // Win：甲方获胜的把握；Left：战后剩下的战力占比

public sealed class Predictor {
    public const float Step = .2f;
    public float Sharpness = 4.2f;                              // 由 1500 场随机沙盒对局拟合
    readonly Catalog cat; readonly Side A, B;
    sealed class Side {
        public int N, Alive; public readonly int[] Type, Target, Used; public readonly float[] X, Hp, Max, Cool, H, Speed, Range, MinR, Rad, Setup, Stun, Val; public readonly byte[] Gold; public readonly bool[] Heat, Dep; public readonly bool[] Charged; public float Width; public bool Kites;
        public Side(int c) { Type = new int[c]; Target = new int[c]; Used = new int[c]; X = new float[c]; Hp = new float[c]; Max = new float[c]; Cool = new float[c]; H = new float[c]; Speed = new float[c]; Range = new float[c]; MinR = new float[c]; Rad = new float[c]; Setup = new float[c]; Stun = new float[c]; Val = new float[c]; Gold = new byte[c]; Heat = new bool[c]; Dep = new bool[c]; Charged = new bool[c]; }
    }
    public Predictor(Catalog c, int cap = 160) { cat = c; A = new Side(cap); B = new Side(cap); }

    void Load(Side s, Force f, float sign, float gap) {
        s.N = Math.Min(f.Count, s.Type.Length); s.Alive = 0; s.Kites = f.Kites; float area = 0;
        for (int i = 0; i < s.N; i++) {
            ref var q = ref f.F[i]; var u = cat[q.Type]; s.Type[i] = q.Type; s.Max[i] = u.Hp * (1 + cat.Rules.GoldBonus * q.Gold); s.Hp[i] = q.Hp > 0 ? q.Hp : s.Max[i] * q.HpRatio; s.Gold[i] = q.Gold; s.Heat[i] = q.Heated; s.H[i] = q.Height; s.Dep[i] = q.Deployed && u.Weapon(true) != null; s.Speed[i] = u.Speed;
            s.Cool[i] = 0; s.Target[i] = -1; s.Used[i] = 0; s.Setup[i] = 0; s.Stun[i] = 0; s.Charged[i] = false; s.Rad[i] = u.Radius; s.Val[i] = Strength(u);
            Weapon(s, i); if (s.Hp[i] > 0) s.Alive++; area += 4f * u.Radius * u.Radius;
            float back = q.Dist >= 0 ? q.Dist : u.Weapons.Length == 0 ? 5f : u.Can(Ability.Deploy) ? 4f : u.Ranged ? 2.2f : (i % 3) * .6f;
            s.X[i] = sign * (gap * .5f + back);
        }
        s.Width = f.Width > 0 ? f.Width : MathF.Max(2f, MathF.Sqrt(area) * 1.9f);
    }
    /// 一个单位的“战力”：√(生命 × 秒伤)，辅助按治疗量折算。
    float Strength(UnitDef u) { var w = u.Main; float dps = w == null ? (u.Can(Ability.Mend) ? cat.Ability.MendRate : 0) : (w.Damage + 3f) / w.Period * (w.HasSplash ? 1.6f : 1f); return MathF.Sqrt(MathF.Max(1f, u.Hp * MathF.Max(.5f, dps))); }
    void Weapon(Side s, int i) { var w = cat[s.Type[i]].Weapon(s.Dep[i]); s.Range[i] = w == null ? -1 : w.Range; s.MinR[i] = w == null ? 0 : w.MinRange; }

    public Outlook Estimate(Force fa, Force fb, float gap = 10f, float maxSeconds = 90f) {
        Load(A, fa, -1, gap); Load(B, fb, 1, gap); float wa = Sum(A), wb = Sum(B); var o = new Outlook();
        if (A.Alive == 0 || B.Alive == 0) { o.Win = A.Alive > 0 ? 1 : B.Alive > 0 ? 0 : .5f; o.LeftA = A.Alive > 0 ? 1 : 0; o.LeftB = B.Alive > 0 ? 1 : 0; return o; }
        float t = 0; int tick = 0;
        while (t < maxSeconds && A.Alive > 0 && B.Alive > 0) { if ((tick++ & 1) == 0) { Act(A, B, 1); Act(B, A, -1); } else { Act(B, A, -1); Act(A, B, 1); } t += Step; }
        float la = Sum(A), lb = Sum(B), whole = MathF.Max(1f, MathF.Max(wa, wb)); o.LeftA = la / MathF.Max(1f, wa); o.LeftB = lb / MathF.Max(1f, wb); o.Seconds = t;
        o.Win = DetMath.Sigmoid(Sharpness * (la - lb) / whole); return o;
    }
    float Sum(Side s) { float r = 0; for (int i = 0; i < s.N; i++) if (s.Hp[i] > 0) r += s.Val[i] * (.35f + .65f * s.Hp[i] / s.Max[i]); return r; }

    static int Slots(float mine, float theirs) => Math.Clamp((int)(3.1415927f * (mine + theirs + .3f) / MathF.Max(.2f, mine) * .72f), 2, 14);

    int Pick(Side s, Side e, int i) {
        float best = float.PositiveInfinity; int bi = -1; bool melee = s.Range[i] < 3f;
        for (int j = 0; j < e.N; j++) {
            if (e.Hp[j] <= 0) continue; float g = MathF.Abs(e.X[j] - s.X[i]) - s.Rad[i] - e.Rad[j]; if (g < s.MinR[i]) g += 6f;
            float over = MathF.Max(0, g - s.Range[i]); float d = cat.Damage(s.Type[i], s.Dep[i], e.Type[j]);
            float c = over * 1.6f + e.Hp[j] / MathF.Max(1f, d) * .35f; if (e.Range[j] < 0) c += 1.5f; if (melee && e.Used[j] >= Slots(s.Rad[i], e.Rad[j])) c += 8f;
            if (c < best) { best = c; bi = j; }
        }
        return bi;
    }

    void Hurt(Side e, int j, float d) { if (e.Hp[j] <= 0) return; e.Hp[j] -= d; if (e.Hp[j] <= 0) e.Alive--; }

    void Act(Side s, Side e, float fwd) {
        var R = cat.Rules; var AB = cat.Ability; Array.Clear(e.Used, 0, e.N);
        for (int i = 0; i < s.N; i++) if (s.Hp[i] > 0 && s.Target[i] >= 0) { if (e.Hp[s.Target[i]] <= 0) s.Target[i] = -1; else if (s.Range[i] < 3f) e.Used[s.Target[i]]++; }
        for (int i = 0; i < s.N; i++) {
            if (s.Hp[i] <= 0) continue; var u = cat[s.Type[i]]; if (s.Cool[i] > 0) s.Cool[i] -= Step; if (s.Setup[i] > 0) { s.Setup[i] -= Step; continue; } if (s.Stun[i] > 0) { s.Stun[i] -= Step; continue; }
            if (s.Range[i] < 0) { Support(s, i, u, fwd); continue; }
            if (s.Target[i] < 0) { s.Target[i] = Pick(s, e, i); if (s.Target[i] < 0) return; if (s.Range[i] < 3f) e.Used[s.Target[i]]++; }
            int j = s.Target[i]; float dx = e.X[j] - s.X[i], g = MathF.Abs(dx) - s.Rad[i] - e.Rad[j];
            if (u.Can(Ability.Deploy) && !s.Dep[i] && g < u.Weapon(true).Range - .5f) { s.Dep[i] = true; s.Setup[i] = AB.DeploySetup; Weapon(s, i); continue; }
            if (u.Can(Ability.Charge) && !s.Charged[i] && g <= AB.ChargeMax && g >= 1f) { // 冲撞：立即贴上并造成伤害
                s.Charged[i] = true; s.X[i] = e.X[j] - MathF.Sign(dx) * (s.Rad[i] + e.Rad[j]); s.Setup[i] = g / (u.Speed * AB.ChargeSpeed);
                bool stopped = false; for (int q = 0; q < e.N; q++) if (e.Hp[q] > 0 && cat[e.Type[q]].Can(Ability.Brace) && MathF.Abs(e.X[q] - e.X[j]) < 2.5f) { stopped = true; break; }
                if (!stopped) { Hurt(e, j, MathF.Max(.2f * AB.ChargeDamage, AB.ChargeDamage - cat[e.Type[j]].Armor)); e.Stun[j] = AB.ChargeStun; } continue;
            }
            bool full = s.Range[i] < 3f && e.Used[j] > Slots(s.Rad[i], e.Rad[j]);
            if (g > s.Range[i] + .05f || g < s.MinR[i] || full) {
                if (s.Dep[i]) { if (g > s.Range[i] + 2f || g < s.MinR[i]) s.Target[i] = Pick(s, e, i); int k = s.Target[i]; float gk = MathF.Abs(e.X[k] - s.X[i]) - s.Rad[i] - e.Rad[k]; if (gk > s.Range[i] + 1f || gk < s.MinR[i]) { s.Dep[i] = false; s.Setup[i] = AB.DeployPack; Weapon(s, i); } continue; }
                if (full || (i + (int)(s.Hp[i])) % 5 == 0) s.Target[i] = Pick(s, e, i);
                if (g > s.Range[i]) s.X[i] += MathF.Sign(dx) * MathF.Min(s.Speed[i] * Step, g - s.Range[i] + .02f); if (g > s.Range[i] + s.Speed[i] * Step) continue; if (g > s.Range[i] + .05f || full || g < s.MinR[i]) continue;
            }
            if (s.Cool[i] > 0) { // 边打边退：只对射程明显短于自己的来敌
                if (s.Kites && s.Range[i] >= 3f && !s.Dep[i] && g < s.Range[i] - 1f && e.Range[j] < s.Range[i] - 1f && s.Cool[i] > .3f) s.X[i] -= MathF.Sign(dx) * s.Speed[i] * Step * .55f;
                continue;
            }
            Fire(s, e, i, j, u); s.Cool[i] += cat[s.Type[i]].Weapon(s.Dep[i]).Period; if (s.Cool[i] < Step) s.Cool[i] = Step;
        }
    }
    void Fire(Side s, Side e, int i, int j, UnitDef u) {
        var w = u.Weapon(s.Dep[i]); float hd = s.Range[i] >= 3f ? s.H[i] - e.H[j] : (s.H[i] - e.H[j]) * .4f; bool braced = u.Can(Ability.Brace);
        Hurt(e, j, cat.Damage(s.Type[i], s.Dep[i], e.Type[j], s.Gold[i], s.Heat[i], e.Heat[j], hd, braced) + w.BurnDps * MathF.Min(w.Period, w.BurnSeconds));
        float rad = w.HasSplash ? w.SplashRadius : w.ConeRadius * .8f; if (rad <= 0) return;
        float lane = MathF.Min(1f, 2f * rad / e.Width);           // 旁边的人恰好落在圈里的机会
        for (int k = 0; k < e.N; k++) {
            if (k == j || e.Hp[k] <= 0) continue; float d = MathF.Abs(e.X[k] - e.X[j]) - e.Rad[k]; if (d > rad) continue;
            float m; if (w.HasSplash) { m = 0; float inner = 0; for (int q = 0; q < w.SplashR.Length; q++) { m += w.SplashM[q] * (w.SplashR[q] - inner); inner = w.SplashR[q]; } m /= rad; } else m = 1f;
            Hurt(e, k, cat.Damage(s.Type[i], s.Dep[i], e.Type[k], s.Gold[i], s.Heat[i], e.Heat[k], hd) * m * lane * .8f + w.BurnDps * .4f * lane);
        }
        if (w.Push > 0) e.Stun[j] = MathF.Max(e.Stun[j], .2f);
    }
    void Support(Side s, int i, UnitDef u, float fwd) {
        if (!u.Can(Ability.Mend)) return; float worst = .995f; int bi = -1; float front = float.PositiveInfinity;
        for (int k = 0; k < s.N; k++) if (k != i && s.Hp[k] > 0) { float r = s.Hp[k] / s.Max[k]; if (r < worst) { worst = r; bi = k; } front = MathF.Min(front, MathF.Abs(s.X[k] - s.X[i])); }
        if (bi < 0) return; float dx = s.X[bi] - s.X[i]; if (MathF.Abs(dx) > cat.Ability.MendRange) { s.X[i] += MathF.Sign(dx) * s.Speed[i] * Step; return; }
        s.Hp[bi] = MathF.Min(s.Max[bi], s.Hp[bi] + cat.Ability.MendRate * Step);
    }
}
