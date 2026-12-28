// 地面反馈的绘制：三个 MultiMesh，对应选中圈与标记、路线、技能范围。每帧重填，不留状态，所以一定与当帧输入一致。
using System;
using System.Linq;
using System.Collections.Generic;
using Godot;
using Rts.Core;
namespace Rts.View.Control;

public enum MarkStyle { Ring = 0, Diamond = 1, Building = 2, Dashed = 3, Slot = 4, Move = 10, Attack = 11, AttackMove = 12, Work = 13, Blocked = 14, Node = 16, CellOk = 20, CellFlood = 21, CellBad = 22, CellGrid = 23 }

public static class Palette {   // sRGB；上传前转成线性
    public static bool ColorBlind;
    public static Color Own => new(.60f, .98f, .74f); public static Color Hot => new(.93f, 1f, .90f); public static Color Enemy => ColorBlind ? new(1f, .42f, .80f) : new(1f, .33f, .20f); public static Color Neutral => new(1f, .86f, .45f); public static Color Ally => new(.50f, .80f, 1f);
    public static Color Go => new(.55f, 1f, .72f); public static Color Fight => Enemy; public static Color Work => new(1f, .82f, .38f); public static Color Cast => new(.55f, .86f, 1f); public static Color Bad => ColorBlind ? new(.95f, .35f, .85f) : new(.96f, .26f, .18f); public static Color Flood => new(1f, .74f, .26f);
    public static Color Of(Relation r) => r switch { Relation.Own => Own, Relation.Ally => Ally, Relation.Enemy => Enemy, _ => Neutral };
    public static Color Of(OrderKind k) => k switch { OrderKind.AttackTarget or OrderKind.AttackMove or OrderKind.Patrol => Fight, OrderKind.Gather or OrderKind.ReturnCargo or OrderKind.Build or OrderKind.Repair or OrderKind.Rally => Work, OrderKind.Ability => Cast, _ => Go };
}

public sealed partial class GroundFx : Node3D {
    sealed class Batch {
        public MultiMesh M; public MultiMeshInstance3D Node; public ShaderMaterial Mat; float[] buf = new float[64 * 20]; public int N;
        public Batch(Node3D parent, string name, Mesh mesh, Shader sh, int priority) {
            Mat = new ShaderMaterial { Shader = sh, RenderPriority = priority }; M = new MultiMesh { TransformFormat = MultiMesh.TransformFormatEnum.Transform3D, UseColors = true, UseCustomData = true, Mesh = mesh, InstanceCount = 64, VisibleInstanceCount = 0 };
            Node = new MultiMeshInstance3D { Name = name, Multimesh = M, MaterialOverride = Mat, CastShadow = GeometryInstance3D.ShadowCastingSetting.Off, GIMode = GeometryInstance3D.GIModeEnum.Disabled, CustomAabb = new Aabb(new(-2000, -100, -2000), new(4000, 300, 4000)) }; parent.AddChild(Node);
        }
        public void Add(Vector3 p, float ax, float az, float rot, Color c, float a, float x, float y, float z, float w) {
            if (N * 20 + 20 > buf.Length) Array.Resize(ref buf, buf.Length * 2); int i = N++ * 20; float cs = MathF.Cos(rot), sn = MathF.Sin(rot);
            buf[i] = ax * cs; buf[i + 1] = 0; buf[i + 2] = -az * sn; buf[i + 3] = p.X; buf[i + 4] = 0; buf[i + 5] = 1; buf[i + 6] = 0; buf[i + 7] = p.Y; buf[i + 8] = ax * sn; buf[i + 9] = 0; buf[i + 10] = az * cs; buf[i + 11] = p.Z;
            c = c.SrgbToLinear(); buf[i + 12] = c.R; buf[i + 13] = c.G; buf[i + 14] = c.B; buf[i + 15] = a; buf[i + 16] = x; buf[i + 17] = y; buf[i + 18] = z; buf[i + 19] = w;
        }
        public void Flush() { int cap = buf.Length / 20; if (M.InstanceCount != cap) M.InstanceCount = cap; if (N > 0) RenderingServer.MultimeshSetBuffer(M.GetRid(), buf); M.VisibleInstanceCount = N; Node.Visible = N > 0; N = 0; }
    }
    Batch marks, routes, aims; MeshInstance3D ghost; ShaderMaterial ghostMat; Node3D ghostModel; int ghostType = -1; ImageTexture heights; int mapW, mapH; readonly Dictionary<Vector2I, Mesh> kilns = new();
    /// 由宿主提供建筑模型时，虚影就用真模型；返回空则用内置的坯形。
    public Func<int, Node3D> GhostFactory;
    public int Instances { get; private set; }

    public void Setup(ITerrainView t) {
        string dir = ((Resource)GetScript()).ResourcePath.GetBaseDir() + "/shaders/"; Shader L(string n) => GD.Load<Shader>(dir + n + ".gdshader");
        marks = new Batch(this, "Marks", Grid(6), L("marks"), 2); routes = new Batch(this, "Routes", Strip(28), L("route"), 1); aims = new Batch(this, "Aims", Disc(72, 7), L("aim"), 1);
        ghostMat = new ShaderMaterial { Shader = L("ghost"), RenderPriority = 3 }; ghost = new MeshInstance3D { Visible = false, MaterialOverride = ghostMat, CastShadow = GeometryInstance3D.ShadowCastingSetting.Off }; AddChild(ghost); BakeHeights(t);
    }
    /// 地面高度变了（一般只在换地图时）再调一次。每米两个采样。
    public void BakeHeights(ITerrainView t) {
        mapW = t.Map.W; mapH = t.Map.H; int w = mapW * 2, h = mapH * 2; var data = new float[w * h]; for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) data[y * w + x] = t.HeightAt((x + .5f) * .5f, (y + .5f) * .5f);
        var bytes = new byte[data.Length * 4]; Buffer.BlockCopy(data, 0, bytes, 0, bytes.Length); heights = ImageTexture.CreateFromImage(Image.CreateFromData(w, h, false, Image.Format.Rf, bytes));
        foreach (var b in new[] { marks, routes, aims }) { b.Mat.SetShaderParameter("height_tex", heights); b.Mat.SetShaderParameter("map_size", new Vector2(mapW, mapH)); }
    }
    public void Mark(MarkStyle s, Vector3 p, float r, Color c, float a = 1, float y = 1, float z = 0, float rot = 0) { float d = (r + .4f) * 2; marks.Add(p, d, d, rot, c, a, (int)s, y, z, 0); }
    public void Building(Vector2I cell, Vector2I size, float y, Color c, float a, float z) => marks.Add(new(cell.X + size.X * .5f, y, cell.Y + size.Y * .5f), size.X + 1.1f, size.Y + 1.1f, 0, c, a, (int)MarkStyle.Building, 1, z, 0);
    public void Cell(Vector2I c, MarkStyle s, Color col, float a) => marks.Add(new(c.X + .5f, 0, c.Y + .5f), 1, 1, 0, col, a, (int)s, 0, 0, 0);
    public void Route(Vector2 a, Vector2 b, Color c, float alpha, float flow, float start) => routes.Add(new(a.X, 0, a.Y), 1, 1, 0, c, alpha, b.X, b.Y, flow, start);
    public void Range(Vector2 p, float r, Color c, float a) => aims.Add(new(p.X, 0, p.Y), r, r, 0, c, a, 0, 0, 0, 0);
    public void Blast(Vector2 p, float r, Color c, float a) => aims.Add(new(p.X, 0, p.Y), r, r, 0, c, a, 1, 0, 0, 0);
    public void Cone(Vector2 p, float r, float half, float dir, Color c, float a) => aims.Add(new(p.X, 0, p.Y), r, r, 0, c, a, 2, half, dir, 0);

    public void Ghost(BuildInfo b, Vector2I cell, float y, Color c, double now) {
        if (b == null) { ghost.Visible = false; if (ghostModel != null) ghostModel.Visible = false; return; }
        ghostMat.SetShaderParameter("tint", c); ghostMat.SetShaderParameter("now", (float)now); var p = new Vector3(cell.X + b.Size.X * .5f, y, cell.Y + b.Size.Y * .5f);
        if (ghostType != b.Type) { ghostType = b.Type; ghostModel?.QueueFree(); ghostModel = GhostFactory?.Invoke(b.Type); if (ghostModel != null) { AddChild(ghostModel); Tint(ghostModel); } else { if (!kilns.TryGetValue(b.Size, out var m)) kilns[b.Size] = m = Kiln(b.Size, b.BodyHeight); ghost.Mesh = m; } }
        if (ghostModel != null) { ghostModel.Visible = true; ghostModel.GlobalPosition = p; ghost.Visible = false; } else { ghost.Visible = true; ghost.GlobalPosition = p; }
    }
    /// 已经安排、还没动工的地基：用同一个实物模型半透明地立在那里，直到开工。
    readonly List<MeshInstance3D> plans = new(); int planN; ShaderMaterial planMat; public Func<int, Mesh> PlanMesh; public Vector3 GhostAt => ghostModel is { Visible: true } ? ghostModel.GlobalPosition : ghost.GlobalPosition;
    public void Plan(BuildInfo b, Vector2I cell, float y, Color c, double now) {
        var m = PlanMesh?.Invoke(b.Type); if (m == null) return; if (planMat == null) { planMat = (ShaderMaterial)ghostMat.Duplicate(); planMat.RenderPriority = 3; } planMat.SetShaderParameter("tint", c); planMat.SetShaderParameter("now", (float)now);
        if (planN == plans.Count) { var g = new MeshInstance3D { MaterialOverride = planMat, CastShadow = GeometryInstance3D.ShadowCastingSetting.Off, Transparency = .45f }; AddChild(g); plans.Add(g); } var q = plans[planN++]; q.Mesh = m; q.Visible = true; q.GlobalPosition = new Vector3(cell.X + b.Size.X * .5f, y, cell.Y + b.Size.Y * .5f);
    }
    public Vector3 PlanAt => plans.Count > 0 && plans[0].Visible ? plans[0].GlobalPosition : default;
    public void EndPlans() { for (int i = planN; i < plans.Count; i++) plans[i].Visible = false; planN = 0; }
    public int PlansShown => plans.Count(p => p.Visible);
    void Tint(Node n) { if (n is GeometryInstance3D g) { g.MaterialOverride = ghostMat; g.CastShadow = GeometryInstance3D.ShadowCastingSetting.Off; } foreach (var c in n.GetChildren()) Tint(c); }
    public void Flush(double now, float water, float mpp) {
        Instances = marks.N + routes.N + aims.N; foreach (var b in new[] { marks, routes, aims }) { b.Mat.SetShaderParameter("now", (float)(now % 3600)); b.Mat.SetShaderParameter("water", water); if (b != marks) b.Mat.SetShaderParameter("mpp", mpp); b.Flush(); }
    }
    // ---- 网格
    static ArrayMesh Make(Vector3[] v, Vector2[] uv, int[] ix, Vector3[] nm = null) { var a = new Godot.Collections.Array(); a.Resize((int)Mesh.ArrayType.Max); a[(int)Mesh.ArrayType.Vertex] = v; if (uv != null) a[(int)Mesh.ArrayType.TexUV] = uv; if (nm != null) a[(int)Mesh.ArrayType.Normal] = nm; a[(int)Mesh.ArrayType.Index] = ix; var m = new ArrayMesh(); m.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, a); return m; }
    static ArrayMesh Grid(int n) {
        var v = new Vector3[(n + 1) * (n + 1)]; var uv = new Vector2[v.Length]; var ix = new List<int>(); for (int y = 0; y <= n; y++) for (int x = 0; x <= n; x++) { int i = y * (n + 1) + x; uv[i] = new((float)x / n, (float)y / n); v[i] = new(uv[i].X - .5f, 0, uv[i].Y - .5f); }
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) { int i = y * (n + 1) + x; ix.AddRange(new[] { i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1 }); } return Make(v, uv, ix.ToArray());
    }
    static ArrayMesh Strip(int n) { var v = new Vector3[(n + 1) * 2]; var ix = new List<int>(); for (int i = 0; i <= n; i++) { v[i * 2] = new((float)i / n, 0, -.5f); v[i * 2 + 1] = new((float)i / n, 0, .5f); if (i < n) { int k = i * 2; ix.AddRange(new[] { k, k + 2, k + 1, k + 1, k + 2, k + 3 }); } } return Make(v, null, ix.ToArray()); }
    static ArrayMesh Disc(int seg, int rings) {
        var v = new List<Vector3> { default }; var ix = new List<int>(); for (int r = 1; r <= rings; r++) for (int s = 0; s < seg; s++) { float a = s * Mathf.Tau / seg, k = MathF.Sqrt((float)r / rings); v.Add(new(MathF.Cos(a) * k, 0, MathF.Sin(a) * k)); }
        for (int s = 0; s < seg; s++) { int t = (s + 1) % seg; ix.AddRange(new[] { 0, 1 + s, 1 + t }); for (int r = 1; r < rings; r++) { int a = 1 + (r - 1) * seg, b = a + seg; ix.AddRange(new[] { a + s, b + s, a + t, a + t, b + s, b + t }); } } return Make(v.ToArray(), null, ix.ToArray());
    }
    /// 内置坯形：方台上坐一座馒头窑，带一截烟囱。
    public static ArrayMesh Kiln(Vector2I size, float h) {
        var v = new List<Vector3>(); var n = new List<Vector3>(); var ix = new List<int>(); float sx = size.X * .5f - .12f, sz = size.Y * .5f - .12f, m = MathF.Min(sx, sz);
        void Box(Vector3 lo, Vector3 hi) { for (int f = 0; f < 6; f++) { int ax = f / 2; var no = Vector3.Zero; no[ax] = (f & 1) == 0 ? 1 : -1; int u = (ax + 1) % 3, w = (ax + 2) % 3, b = v.Count; for (int q = 0; q < 4; q++) { var p = Vector3.Zero; p[ax] = no[ax] > 0 ? hi[ax] : lo[ax]; p[u] = q is 1 or 2 ? hi[u] : lo[u]; p[w] = q >= 2 ? hi[w] : lo[w]; v.Add(p); n.Add(no); } if (no[ax] > 0) ix.AddRange(new[] { b, b + 2, b + 1, b, b + 3, b + 2 }); else ix.AddRange(new[] { b, b + 1, b + 2, b, b + 2, b + 3 }); } }
        void Lathe(Vector3 c, (float r, float y)[] pr, float kx, float kz) { const int S = 28; int b = v.Count; for (int i = 0; i < pr.Length; i++) { var (r0, y0) = pr[Math.Max(0, i - 1)]; var (r1, y1) = pr[Math.Min(pr.Length - 1, i + 1)]; for (int s = 0; s <= S; s++) { float a = s * Mathf.Tau / S; v.Add(c + new Vector3(MathF.Cos(a) * pr[i].r * kx, pr[i].y, MathF.Sin(a) * pr[i].r * kz)); n.Add(new Vector3(MathF.Cos(a) * (y1 - y0), r0 - r1, MathF.Sin(a) * (y1 - y0)).Normalized()); } } for (int i = 0; i + 1 < pr.Length; i++) for (int s = 0; s < S; s++) { int k = b + i * (S + 1) + s; ix.AddRange(new[] { k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1 }); } }
        if (size == Vector2I.One) { Box(new(-.5f, 0, -.5f), new(.5f, h, .5f)); Lathe(new(0, h, 0), new[] { (.5f, 0f), (.42f, .16f), (.2f, .26f), (0f, .28f) }, 1, 1); }
        else {
            Box(new(-sx, 0, -sz), new(sx, .35f, sz)); Lathe(new(0, .35f, 0), new[] { (.92f, 0f), (.96f, h * .12f), (.94f, h * .3f), (.84f, h * .48f), (.64f, h * .64f), (.40f, h * .74f), (.24f, h * .78f), (.20f, h * .82f), (.20f, h * 1.0f), (.26f, h * 1.03f), (.22f, h * 1.06f), (0f, h * 1.06f) }, sx * .92f, sz * .92f);
            Box(new(-m * .24f, .35f, sz * .70f), new(m * .24f, .35f + h * .34f, sz * .98f));
        }
        return Make(v.ToArray(), null, ix.ToArray(), n.ToArray());
    }
}
