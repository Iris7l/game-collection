using System; using System.Collections.Generic; using Godot;
namespace Rts.View.Units;

/// Rings, bars and far icons: three draw calls however many units there are.
public sealed class Overlays {
    readonly Batch rings, bars, icons; readonly ShaderMaterial ringMat, barMat, iconMat; readonly UnitMeshLibrary lib; public float UiScale { set { barMat.SetShaderParameter("ui_scale", value); iconMat.SetShaderParameter("ui_scale", value); } }
    /// Switches for the "clean screen" option and for screenshots.
    public bool ShowRings = true, ShowBars = true, ShowIcons = true;
    internal Overlays(Node3D root, UnitMeshLibrary l) { lib = l; ringMat = new ShaderMaterial { Shader = l.Sh("ring") }; barMat = new ShaderMaterial { Shader = l.Sh("bar") }; iconMat = new ShaderMaterial { Shader = l.Sh("icon") }; l.IconsChanged += () => iconMat.SetShaderParameter("icons", l.Icons);
        rings = new Batch(root, new BoxMesh { Size = new Vector3(2, 2.4f, 2) }, ringMat, false, 1, 64); icons = new Batch(root, new QuadMesh(), iconMat, false, 9, 64); bars = new Batch(root, new QuadMesh(), barMat, false, 10, 64); }
    internal void Begin(float now) { rings.Begin(); bars.Begin(); icons.Begin(); }
    internal void End() { rings.End(); icons.End(); bars.End(); }
    /// Free mark on the ground: move target, rally point, ability area. shape 0 circle, 1 diamond, 2 square, 3 filled disc.
    public void Mark(Vector3 p, float radius, Color c, int shape = 0, float selected = 1, float pulse = 0) { if (!ShowRings) return; var l = c.SrgbToLinear(); l.A = c.A; Ring(p, radius, l, shape, selected, pulse); }
    void Ring(Vector3 p, float r, Color c, int shape, float sel, float pulse) { var b = rings.Next(); b.Clear(); float s = r * (pulse > 0 ? 1.7f : shape == 1 ? 1.45f : 1.2f) + .15f; b[0] = b[10] = s; b[5] = 1; b[3] = p.X; b[7] = p.Y; b[11] = p.Z; b[12] = c.R; b[13] = c.G; b[14] = c.B; b[15] = c.A; b[16] = shape; b[17] = sel; b[18] = r; b[19] = pulse > 0 ? 1 - pulse : 0; }
    internal void Unit(UnitModel m, Vector3 p, float H, float radius, int team, bool foe, float hp, float trail, float hpMax, int gild, float aux, bool auxHeat, float sel, bool hover, float pulse, float vis, float build, float dist, Color tc, UnitRendererSettings S) {
        var c = tc.SrgbToLinear(); float far = Math.Clamp((dist - S.IconFadeStart) / (S.IconFadeEnd - S.IconFadeStart), 0, 1); bool on = sel > .01f || hover;
        if (ShowRings && (!m.Building && team != 7 || on || pulse > 0)) { float r = m.Building ? radius : MathF.Max(radius * 1.12f, .44f); c.A = vis * Mathf.Lerp(S.MarkOpacity, 1, hover ? 1 : MathF.Max(sel, pulse)); Ring(p, r, c, m.Building ? 2 : foe ? 1 : 0, hover ? MathF.Max(sel, .6f) : sel, pulse); }
        if (ShowBars && far < 1 && (S.AlwaysShowBars || on || hp < .995f || trail > hp + .01f || build < 1 || aux >= 0)) {
            float w = m.Building ? Math.Clamp(radius * 30, 48, 120) : Math.Clamp(24 + radius * 30, 32, 72); w = MathF.Round(w * Math.Clamp(34f / dist + .28f, .62f, 1.25f)); bool b = build < 1; int ticks = Math.Clamp((int)MathF.Round(hpMax / (m.Building ? 250 : hpMax > 300 ? 100 : 25)), 1, 14); if (w / ticks < 5) ticks = (int)(w / 5);
            c.A = vis * (1 - far) * (on ? 1 : .92f); int k = (int)w | gild << 10 | ((foe ? 1 : 0) | (m.Building ? 2 : 0) | (auxHeat ? 4 : 0)) << 12; bars.Add(p + Vector3.Up * (H + .22f + (m.Building ? .3f : 0)), 1, c, new Color(hp, b ? build : aux, k, ticks + MathF.Min(trail, .999f))); }
        if (ShowIcons && far > 0) { c.A = vis * far; icons.Add(p + Vector3.Up * (H * .5f), 1, c, new Color(m.IconLayer, m.Building ? 2 : foe ? 1 : 0, S.IconPixels * (m.Building ? 1.25f : radius > .7f ? 1.15f : 1), hp)); }
    }
}

/// Built-in smoke and flame for kilns and burning buildings. Replace with EmitterSink when the effects module (Fx) takes over.
public sealed class Plumes {
    readonly Batch b; readonly ShaderMaterial mat; readonly List<Emitter> s = new(); Vector3 cam; readonly Comparison<Emitter> far; public ShaderMaterial Material => mat;
    internal Plumes(Node3D root, UnitMeshLibrary l) { mat = new ShaderMaterial { Shader = l.Sh("plume") }; mat.SetShaderParameter("pottery_noise", l.Noise); b = new Batch(root, new QuadMesh(), mat, false, 4, 64); far = (x, y) => y.Pos.DistanceSquaredTo(cam).CompareTo(x.Pos.DistanceSquaredTo(cam)); }
    public void SetLight(Vector3 toSun, Color sun, Color sky, Vector3 wind) { mat.SetShaderParameter("sun_dir", toSun.Normalized()); mat.SetShaderParameter("sun_color", new Vector3(sun.R, sun.G, sun.B)); mat.SetShaderParameter("sky_color", new Vector3(sky.R, sky.G, sky.B)); mat.SetShaderParameter("wind", wind); }
    internal void Draw(List<Emitter> e, float now, Vector3 c) { b.Begin(); if (e != null && e.Count > 0) { cam = c; s.Clear(); s.AddRange(e); s.Sort(far); mat.SetShaderParameter("now", now); foreach (var q in s) { int n = q.Kind == EmitterKind.Flame ? 5 : 7 + (int)(q.Intensity * 4); float sd = ((q.Handle * 37 + q.Index * 101) & 1023) / 1023f; for (int i = 0; i < n; i++) b.Add(q.Pos, 1, new Color(q.Intensity, (int)q.Kind, (i + sd) / n, 1), new Color(sd, q.Radius, 0, 0)); } } b.End(); }
}

/// Built-in fallback for deaths: about twenty curved sherds per unit in a ring buffer, one draw call, no per-frame CPU work.
public sealed class Sherds {
    const int Cap = 2048; readonly Batch b; public readonly ShaderMaterial Material; int head; bool dirty; float lastEnd; Palette? pal; uint rng = 7;
    internal Sherds(Node3D root, UnitMeshLibrary l) { Material = new ShaderMaterial { Shader = l.Sh("shard") }; b = new Batch(root, MakeMesh(), Material, false, 0, Cap); b.Node.CastShadow = GeometryInstance3D.ShadowCastingSetting.On; for (int i = 0; i < Cap; i++) { var s = b.Next(); s.Clear(); s[0] = s[5] = s[10] = 1; s[12] = -999; s[19] = 1; } }
    float R() { rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5; return (rng & 0xffffff) / 16777216f; }
    static Mesh MakeMesh() { var st = new SurfaceTool(); st.Begin(Mesh.PrimitiveType.Triangles); const int N = 7; float[] rr = { .95f, .7f, 1.05f, .8f, 1.1f, .72f, .9f }; Vector3 P(int i, float k, float dy) { float a = i % N * MathF.Tau / N, r = rr[i % N] * k; return new Vector3(MathF.Cos(a) * r, .20f * (1 - r * r) + dy, MathF.Sin(a) * r * .8f); }
        void T(Vector3 a, Vector3 c, Vector3 d) { var n = (d - a).Cross(c - a).Normalized(); st.SetNormal(n); st.AddVertex(a); st.SetNormal(n); st.AddVertex(c); st.SetNormal(n); st.AddVertex(d); }
        for (int i = 0; i < N; i++) { var o0 = new Vector3(0, .20f, 0); var o1 = P(i, .55f, 0); var o2 = P(i + 1, .55f, 0); var e1 = P(i, 1, 0); var e2 = P(i + 1, 1, 0); float t = -.22f; var i0 = new Vector3(0, .20f + t, 0); var j1 = P(i, .94f, t); var j2 = P(i + 1, .94f, t); T(o0, o2, o1); T(o1, o2, e2); T(o1, e2, e1); T(e1, e2, j2); T(e1, j2, j1); T(i0, j1, j2); } return st.Commit(); }
    internal void Burst(UnitModel m, in ShatterEvent e, float scale, float now) {
        if (pal == null) { pal = Palette.For(m.Id); } int n = m.Building ? 90 : Math.Clamp((int)(18 + m.Bound * 6), 20, 44); var a = m.Lod[2].SurfaceGetArrays(0); var vs = (Vector3[])a[(int)Mesh.ArrayType.Vertex]; var uv = (Vector2[])a[(int)Mesh.ArrayType.TexUV]; var cu = (byte[])a[(int)Mesh.ArrayType.Custom0]; int fam = m.Id.StartsWith("js_") ? 4 : m.Id.StartsWith("ny_") ? 8 : 0; if (m.Building) n = 90; float life = m.Building ? 34 : 22; lastEnd = MathF.Max(lastEnd, now + life);
        var pv = new Vector4[12]; for (int i = 0; i < 12; i++) { var p = i < 4 ? Palette.Xiting : i < 8 ? Palette.Jinshan : Palette.Niyi; var q = (i & 3) == 0 ? p.Main : (i & 3) == 1 ? p.Second : p.Clay; if ((i & 3) == 3) q = new Color(.08f, .07f, .07f); var l = q.SrgbToLinear(); pv[i] = new Vector4(l.R, l.G, l.B, 1); } Material.SetShaderParameter("palette", pv);
        for (int i = 0; i < n; i++) { int k = (int)(R() * vs.Length) % vs.Length; var w = e.Xform * m.AnchorAt(new Anchor { Part = (int)(uv[k].X + .5f), Pos = vs[k] }, e.Row); w.Y = MathF.Max(w.Y, e.GroundY + .05f); var o = (w - e.Xform.Origin); var hd = new Vector3(o.X, 0, o.Z).Normalized();
            var v = hd * (.6f + 1.9f * R()) + e.HitDir * (1.4f * e.Force * (.4f + R())) + e.Velocity * .45f + new Vector3((R() - .5f) * 1.4f, 1.2f + 2.6f * R(), (R() - .5f) * 1.4f); float s = (m.Building ? .22f + .34f * R() : .075f + .10f * R()) * scale * MathF.Sqrt(MathF.Max(m.Height, 1) / 1.8f); int mat = cu[k * 4 + 1] > 128 ? 15 : Math.Min(2, (int)(cu[k * 4 + 2] / 255f * 8 + .5f)) + fam;
            var B = new Basis(new Vector3(R() - .5f, R() - .5f, R() - .5f).Normalized(), R() * 6.28f).Scaled(Vector3.One * s); var d = b.Buf.AsSpan(head * Batch.Stride, Batch.Stride); head = (head + 1) % Cap; d[0] = B.X.X; d[1] = B.Y.X; d[2] = B.Z.X; d[3] = w.X; d[4] = B.X.Y; d[5] = B.Y.Y; d[6] = B.Z.Y; d[7] = w.Y; d[8] = B.X.Z; d[9] = B.Y.Z; d[10] = B.Z.Z; d[11] = w.Z; d[12] = now; d[13] = e.GroundY; d[14] = mat * 8 + e.Team; d[15] = R(); d[16] = v.X; d[17] = v.Y; d[18] = v.Z; d[19] = life; }
        dirty = true; }
    internal void Tick(float now) { Material.SetShaderParameter("now", now); if (dirty) { b.End(); dirty = false; } else if (now > lastEnd + 1 && b.Node.Visible) b.Node.Visible = false; else if (now <= lastEnd && !b.Node.Visible) b.Node.Visible = true; }
}
