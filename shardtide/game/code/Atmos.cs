// 天色：晴日、黄昏、夜、拂晓、海雾、风暴。只影响画面；关卡脚本改 Stage.Sky，这里慢慢过渡。夜里由灯塔、窑口与火盆照亮四周。
using System; using System.Collections.Generic; using Godot; using Rts.Core; using Rts.Sim; using V2 = System.Numerics.Vector2;
namespace Rts.Game;
public sealed partial class Atmos : Node3D {
    struct Look { public Color Sun, Tint, Mist; public float SunE, SkyE, Amb, Exp, Sat, Con, Fog, Rain, Lamp; }
    static readonly Dictionary<string, Look> Looks = new() {
        ["day"] = new() { Sun = new(1f, .83f, .63f), Tint = new(1, 1, 1), Mist = new(.7f, .7f, .7f), SunE = 2.5f, SkyE = 1, Amb = .85f, Exp = 1.12f, Sat = 1.12f, Con = 1.10f },
        ["dusk"] = new() { Sun = new(1f, .62f, .38f), Tint = new(1f, .82f, .74f), Mist = new(.62f, .48f, .42f), SunE = 2.1f, SkyE = .80f, Amb = .80f, Exp = 1.08f, Sat = 1.14f, Con = 1.10f, Fog = .0012f, Lamp = .35f },
        ["night"] = new() { Sun = new(.52f, .68f, 1f), Tint = new(.40f, .56f, .95f), Mist = new(.05f, .08f, .14f), SunE = .95f, SkyE = .30f, Amb = 1.0f, Exp = 1.12f, Sat = .92f, Con = 1.06f, Fog = .0015f, Lamp = 1 },
        ["dawn"] = new() { Sun = new(1f, .74f, .56f), Tint = new(1f, .90f, .86f), Mist = new(.74f, .62f, .56f), SunE = 1.9f, SkyE = .80f, Amb = .85f, Exp = 1.12f, Sat = 1.06f, Con = 1.04f, Fog = .0035f, Lamp = .3f },
        ["mist"] = new() { Sun = new(.86f, .90f, .92f), Tint = new(.80f, .90f, .96f), Mist = new(.52f, .58f, .60f), SunE = 1.15f, SkyE = .72f, Amb = .95f, Exp = 1.10f, Sat = .80f, Con = .98f, Fog = .0085f, Lamp = .55f },
        ["storm"] = new() { Sun = new(.70f, .78f, .90f), Tint = new(.52f, .60f, .72f), Mist = new(.22f, .27f, .31f), SunE = 1.0f, SkyE = .50f, Amb = 1.0f, Exp = 1.12f, Sat = .82f, Con = 1.08f, Fog = .0040f, Rain = 1, Lamp = .7f },
    };
    readonly DirectionalLight3D sun; readonly Godot.Environment env; readonly ShaderMaterial sky; readonly World W; readonly GameWorld G; readonly Func<float, float, float> ground; ColorRect rain; ShaderMaterial rainMat; readonly List<OmniLight3D> lamps = new(); readonly List<(Vector3 p, Color c, float r, float e, float d)> want = new(); Look now, from, to; float k = 1; string name = ""; double t; float flash, nextFlash = 14; readonly Random rnd = new(5); public Action<string, float> Sound; public float Rain => now.Rain; public string Current => name;
    public Atmos(DirectionalLight3D sun, Godot.Environment env, ShaderMaterial sky, GameWorld g, Func<float, float, float> h) { this.sun = sun; this.env = env; this.sky = sky; G = g; W = g.W; ground = h; Name = "Atmos"; now = from = to = Looks["day"]; }
    public void AttachRain(Godot.Node layer) { rainMat = new ShaderMaterial { Shader = GD.Load<Shader>("res://shaders/rain.gdshader") }; rain = new ColorRect { Material = rainMat, MouseFilter = Godot.Control.MouseFilterEnum.Ignore, Visible = false }; rain.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect); layer.AddChild(rain); layer.MoveChild(rain, 0); }
    public override void _ExitTree() { rain?.QueueFree(); rain = null; }
    static float L(float a, float b, float k) => a + (b - a) * k;
    public void Set(string n, bool snap) { n = n != null && Looks.ContainsKey(n) ? n : "day"; if (n == name) return; bool first = name == ""; name = n; from = now; to = Looks[n]; k = snap || first ? 1 : 0; if (k >= 1) { now = to; Apply(); } }
    void Apply() { sun.LightColor = now.Sun; sun.LightEnergy = now.SunE + flash * 2.2f; env.BackgroundEnergyMultiplier = now.SkyE * (1 + flash); env.AmbientLightEnergy = now.Amb; env.TonemapExposure = now.Exp; env.AdjustmentSaturation = now.Sat; env.AdjustmentContrast = now.Con; env.FogEnabled = now.Fog > .0002f; env.FogDensity = now.Fog; env.FogLightColor = now.Mist; env.FogLightEnergy = 1; env.FogSkyAffect = MathF.Min(1, now.Fog * 160); env.FogAerialPerspective = .2f; }
    public void Tick(float dt, Vector2 focus) {
        t += dt; if (k < 1) { k = MathF.Min(1, k + dt / 9); float s = k * k * (3 - 2 * k); now = new Look { Sun = from.Sun.Lerp(to.Sun, s), Tint = from.Tint.Lerp(to.Tint, s), Mist = from.Mist.Lerp(to.Mist, s), SunE = L(from.SunE, to.SunE, s), SkyE = L(from.SkyE, to.SkyE, s), Amb = L(from.Amb, to.Amb, s), Exp = L(from.Exp, to.Exp, s), Sat = L(from.Sat, to.Sat, s), Con = L(from.Con, to.Con, s), Fog = L(from.Fog, to.Fog, s), Rain = L(from.Rain, to.Rain, s), Lamp = L(from.Lamp, to.Lamp, s) }; }
        // 远处的闪电：两下柔和的亮，不快速频闪
        flash = MathF.Max(0, flash - dt * 1.6f); if (now.Rain > .6f && t > nextFlash) { nextFlash = (float)t + 16 + (float)rnd.NextDouble() * 22; flash = .8f; Sound?.Invoke("surge", .5f); } Apply(); var tc = (now.Tint.R, now.Tint.G, now.Tint.B); if (tc != shown) { if (k >= 1 || t - tintAt > .5) { tintAt = t; shown = tc; sky.SetShaderParameter("tint", new Vector3(tc.R, tc.G, tc.B)); } }
        if (rain != null) { rain.Visible = now.Rain > .02f; if (rain.Visible) { rainMat.SetShaderParameter("amount", now.Rain); rainMat.SetShaderParameter("now", (float)(t % 1000)); } }
        Lamps(dt, focus);
    }
    (float R, float G, float B) shown = (1, 1, 1); double tintAt;
    void Lamps(float dt, Vector2 f) {
        want.Clear(); if (now.Lamp > .05f) {
            void Add(V2 p, float up, Color c, float r, float e) { float d = new Vector2(p.X, p.Y).DistanceTo(f); if (d < 62) want.Add((new Vector3(p.X, ground(p.X, p.Y) + up, p.Y), c, r, e, d)); } var warm = new Color(1f, .60f, .28f); var pale = new Color(1f, .82f, .56f);
            for (int i = 0; i < W.NodeCount; i++) { ref var n = ref W.Nodes[i]; if (n.Kind == NodeKind.Lighthouse && n.Holder >= 0) Add(new V2(n.X + n.W * .5f, n.Y + n.H * .5f), 8, pale, 24, 7f); }
            for (int i = 0; i < W.BldCount; i++) { int s = W.Blds[i]; if (!W.Done(s) || !G.See(s)) continue; var d = W.BDef(s); if (d.Role == Role.Heat) Add(W.A.Pos[s], 2.2f, warm, 14, 5.5f); else if (d.Kiln) Add(W.A.Pos[s], 4.4f, warm, 13, 4.2f); else if (d.Role == Role.Defense) Add(W.A.Pos[s], 5.5f, pale, 11, 3f); else Add(W.A.Pos[s], 3.4f, warm, 8, 2f); }
            for (int i = 0; i < W.UnitCount; i++) { int s = W.Units[i]; if (!G.See(s)) continue; string id = W.UDef(s).Id; if (id == "js_walker") Add(W.A.Pos[s], 3.4f, warm, 12, 4.5f); else if (Main.I?.St?.NameOf(W.E[s].Id) != null) Add(W.A.Pos[s], 2.6f, pale, 9, 2.6f); }
            want.Sort((a, b) => a.d.CompareTo(b.d));
        }
        int n2 = Math.Min(16, want.Count); while (lamps.Count < n2) { var o = new OmniLight3D { ShadowEnabled = false, OmniAttenuation = 1.3f, LightSpecular = .4f }; AddChild(o); lamps.Add(o); }
        for (int i = 0; i < lamps.Count; i++) { bool on = i < n2; lamps[i].Visible = on; if (!on) continue; var q = want[i]; lamps[i].Position = q.p; lamps[i].LightColor = q.c; lamps[i].OmniRange = q.r; float w = 1 + .06f * MathF.Sin((float)t * 7.3f + q.p.X) + .04f * MathF.Sin((float)t * 13.1f + q.p.Z); lamps[i].LightEnergy = q.e * now.Lamp * w * Math.Clamp((62 - q.d) / 12, 0, 1); }
    }
}
