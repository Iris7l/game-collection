// 一次绘制的粒子池：尘、浪花、火星、涟漪、辉光、金光。中央处理器推进，数量有上限，满了就覆盖最旧的。
using System; using Godot; using Rts.View.Units;
namespace Rts.Game;
public enum Pk { Smoke = 0, Drop = 1, Spark = 2, Ripple = 3, Glow = 4, Star = 5 }
public sealed class Particles {
    struct P { public Vector3 Pos, Vel; public Color C; public float Age, Life, S0, S1, Grav, Drag, Seed, Stretch, Floor; public Pk K; }
    readonly P[] a = new P[4000]; int head, top; readonly Batch b; public readonly ShaderMaterial Mat; readonly Random r = new(9); public int Alive { get; private set; } public float Density = 1; public Func<Vector3, bool> Visible;
    public Particles(Node3D root) { Mat = new ShaderMaterial { Shader = GD.Load<Shader>("res://shaders/particle.gdshader"), RenderPriority = 6 }; Mat.SetShaderParameter("noise_tex", GD.Load<Texture2D>("res://view/terrain/tex/noise.png")); b = new Batch(root, new QuadMesh(), Mat, false, 6, 512); }
    public float R(float lo, float hi) => lo + (hi - lo) * (float)r.NextDouble(); public Vector3 Rnd() => new(R(-1, 1), R(-1, 1), R(-1, 1));
    public void Add(Pk k, Vector3 p, Vector3 v, float life, float s0, float s1, Color c, float grav = 0, float drag = 0, float stretch = 0, float floor = -99) { ref var q = ref a[head]; head = (head + 1) % a.Length; top = Math.Max(top, head == 0 ? a.Length : head); q = new P { K = k, Pos = p, Vel = v, Life = life, S0 = s0, S1 = s1, C = c.SrgbToLinear(), Grav = grav, Drag = drag, Seed = R(0, 1), Stretch = stretch, Floor = floor }; q.C.A = c.A; }
    int N(int n) => Math.Max(1, (int)(n * Density));
    public void Dust(Vector3 p, float size, Color c, int n = 6, float up = .7f) { for (int i = N(n); i > 0; i--) { var d = Rnd() * size; d.Y = MathF.Abs(d.Y) * .3f; Add(Pk.Smoke, p + d * .5f, new Vector3(d.X * 1.2f, up * R(.4f, 1.2f), d.Z * 1.2f), R(.6f, 1.3f), size * .35f, size * R(.8f, 1.3f), c with { A = c.A * R(.5f, 1) }, -.1f, 1.4f); } }
    public void Splash(Vector3 p, float size, int n = 12) { p.Y += .03f; for (int i = N(n); i > 0; i--) { float t = R(0, MathF.Tau), s = R(.4f, 1) * MathF.Sqrt(size) * 2.4f; Add(Pk.Drop, p, new Vector3(MathF.Cos(t) * s * .7f, s * R(.9f, 1.6f), MathF.Sin(t) * s * .7f), R(.45f, .85f), R(.03f, .08f) * MathF.Sqrt(size), .02f, new Color(.86f, .94f, .93f, .85f), -9, .4f, .05f, p.Y - .05f); } Ripple(p, size * 1.5f); for (int i = N(3); i > 0; i--) Add(Pk.Smoke, p, new Vector3(R(-.6f, .6f), R(.5f, 1.4f), R(-.6f, .6f)) * size, R(.4f, .8f), size * .3f, size * .9f, new Color(.85f, .92f, .92f, .35f), -1, 1.5f); }
    public void Ripple(Vector3 p, float size) => Add(Pk.Ripple, p, default, 1.1f, size * .15f, size, new Color(.9f, .97f, .96f, .5f));
    public void Sparks(Vector3 p, Vector3 dir, int n, Color c, float speed = 4) { for (int i = N(n); i > 0; i--) Add(Pk.Spark, p, (dir + Rnd() * .7f + Vector3.Up * .4f) * speed * R(.3f, 1), R(.2f, .55f), R(.05f, .1f), .01f, c, -7, 1.2f, .09f); }
    public void Fire(Vector3 p, float size, int n) { for (int i = N(n); i > 0; i--) { Add(Pk.Glow, p + Rnd() * size * .35f, Rnd() * size * .8f + Vector3.Up * size * R(.6f, 1.8f), R(.25f, .6f), size * R(.3f, .6f), size * .1f, new Color(1f, R(.35f, .62f), .16f, .9f), 1, 1.6f); if (i % 2 == 0) Add(Pk.Smoke, p + Rnd() * size * .3f, Rnd() * size * .5f + Vector3.Up * size * .9f, R(.8f, 1.6f), size * .4f, size * 1.4f, new Color(.16f, .14f, .13f, .45f), .4f, 1.1f); } }
    public void Gold(Vector3 p, float h) { for (int i = N(26); i > 0; i--) { float t = R(0, MathF.Tau); Add(i % 3 == 0 ? Pk.Star : Pk.Spark, p + new Vector3(MathF.Cos(t) * .5f, R(0, h), MathF.Sin(t) * .5f), new Vector3(0, R(.4f, 1.3f), 0), R(.7f, 1.4f), R(.07f, .22f), .01f, new Color(1f, .82f, .36f, 1), .1f, .5f); } Add(Pk.Glow, p + Vector3.Up * h * .5f, default, .8f, 1.6f, .4f, new Color(1f, .78f, .3f, .8f)); }
    public void Draw(float dt) {
        b.Begin(); int alive = 0; for (int i = 0; i < top; i++) {
            ref var q = ref a[i]; if (q.Life <= 0) continue; q.Age += dt; if (q.Age >= q.Life) { q.Life = 0; continue; } q.Vel.Y += q.Grav * dt; q.Vel *= MathF.Max(0, 1 - q.Drag * dt); q.Pos += q.Vel * dt; if (q.Pos.Y < q.Floor) { q.Life = 0; continue; } alive++; if (Visible != null && !Visible(q.Pos)) continue;
            float t = q.Age / q.Life, s = q.K == Pk.Ripple || q.K == Pk.Smoke ? q.S0 + (q.S1 - q.S0) * (1 - (1 - t) * (1 - t)) : q.S0 + (q.S1 - q.S0) * t; var m = b.Next(); m.Clear(); m[0] = s; m[5] = s; m[2] = q.Vel.X * s; m[6] = q.Vel.Y * s; m[10] = q.Vel.Z * s; m[3] = q.Pos.X; m[7] = q.Pos.Y; m[11] = q.Pos.Z;
            float al = q.C.A * (q.K == Pk.Drop ? 1 : MathF.Min(1, t * 8)) * (q.K == Pk.Star ? MathF.Sin(t * MathF.PI) : 1 - t * t); m[12] = q.C.R; m[13] = q.C.G; m[14] = q.C.B; m[15] = al; m[16] = (int)q.K; m[17] = t; m[18] = q.Seed; m[19] = q.Stretch;
        } b.End(); Alive = alive;
    }
}
