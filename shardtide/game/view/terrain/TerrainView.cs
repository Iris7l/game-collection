using Godot;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading.Tasks;
namespace Rts.View.Terrain;

/// 大地与水的总入口。用法：new TerrainView() → AddChild → Build(source) → 每帧 SetTide(...)。
public partial class TerrainView : Node3D {
    [Export] public string Root = "res://view/terrain"; [Export] public float MarksPerMetre = 20; [Export] public float GrassDensity = 1; [Export] public int Margin = 32; [Export] public float MicroRelief = 1;
    public HeightField Field { get; private set; } public GroundMarks Marks { get; private set; } public TerrainDressing Dressing { get; private set; } public TideState Tide { get; } = new();
    public ShaderMaterial GroundMaterial { get; private set; } public ShaderMaterial WaterMaterial { get; private set; }
    public bool SyncShore; public string BuildReport = "";
    readonly List<ShaderMaterial> bound = new(); readonly List<(MeshInstance3D m, float lo)> waterChunks = new(); ShoreField shore; Task shoreTask; float shoreAt = float.NaN; double shoreMix = 1; ImageTexture lutTex, shoreTex, cellsTex; byte[] lutB, shoreB; double time; TerrainSource src; bool built;
    public double Time { get => time; set => time = value; } public int WaterChunksVisible { get; private set; } public double LastShoreMs { get; private set; }

    T Res<T>(string p) where T : class => ResourceLoader.Load($"{Root}/{p}") as T ?? throw new Exception("缺少资源 " + p);
    static ImageTexture Tex(int w, int h, Image.Format f, byte[] b) => ImageTexture.CreateFromImage(Image.CreateFromData(w, h, false, f, b));

    public void Build(TerrainSource s) {
        foreach (var c in GetChildren()) c.QueueFree(); bound.Clear(); waterChunks.Clear(); Tide.Reset(); shoreTask?.Wait(); shoreTask = null; shoreAt = float.NaN;
        var sw = Stopwatch.StartNew(); src = s; var f = Field = new HeightField(s, Margin, MicroRelief); shore = new ShoreField(f); long t1 = sw.ElapsedMilliseconds;
        int n = f.NX * f.NZ; var hb = new byte[n * 8]; var bb = new byte[n * 8]; var a = new byte[n * 4]; var b = new byte[n * 4];
        Parallel.For(0, n, i => { TideState.Put(hb, i * 8, f.Y[i]); TideState.Put(hb, i * 8 + 2, f.Smooth[i]); TideState.Put(hb, i * 8 + 4, f.Nx[i]); TideState.Put(hb, i * 8 + 6, f.Nz[i]); TideState.Put(bb, i * 8, f.Spill[i]); TideState.Put(bb, i * 8 + 2, f.Cavity[i]); TideState.Put(bb, i * 8 + 4, f.Path[i]); TideState.Put(bb, i * 8 + 6, f.Reef[i]); for (int k = 0; k < 4; k++) { a[i * 4 + k] = (byte)Math.Clamp(f.Layer[k][i] * 255 + .5f, 0, 255); b[i * 4 + k] = (byte)Math.Clamp(f.Layer[k + 4][i] * 255 + .5f, 0, 255); } });
        var hTex = Tex(f.NX, f.NZ, Image.Format.Rgbah, hb); var bTex = Tex(f.NX, f.NZ, Image.Format.Rgbah, bb); lutTex = Tex(TideState.Bins, 1, Image.Format.Rgbah, lutB = Tide.Pack(lutB)); shoreTex = Tex(shore.SX, shore.SZ, Image.Format.Rgh, shoreB = shore.Pack(null)); cellsTex = Tex(s.W, s.H, Image.Format.R8, new byte[s.W * s.H]);
        var common = new Dictionary<string, Variant> { ["height_tex"] = hTex, ["basin_tex"] = bTex, ["tide_lut"] = lutTex, ["shore_tex"] = shoreTex, ["noise_tex"] = Res<Texture2D>("tex/noise.png"), ["field_rect"] = new Vector4(f.OX, f.OZ, (f.NX - 1) * .5f, (f.NZ - 1) * .5f), ["field_uv"] = new Vector4(2f / f.NX, 2f / f.NZ, .5f / f.NX, .5f / f.NZ), ["shore_uv"] = new Vector4(1f / shore.SX, 1f / shore.SZ, .5f / shore.SX, .5f / shore.SZ), ["map_rect"] = new Vector4(0, 0, s.W, s.H), ["lut_range"] = new Vector2(TideState.Lo, TideState.Hi) };
        commonParams = common; var ah = Res<TextureLayered>("tex/ground_albedo_h.png"); var nr = Res<TextureLayered>("tex/ground_normal_ro.png"); var water = Res<Texture2D>("tex/water.png");
        Marks = new GroundMarks { Name = "Marks" }; AddChild(Marks); Marks.Setup(new Rect2(0, 0, s.W, s.H), MarksPerMetre, Res<Texture2D>("tex/stamps.png"), Res<Shader>("shaders/marks_fade.gdshader")); BindTide(Marks.FadeMaterial);
        var g = GroundMaterial = Mat("terrain"); g.SetShaderParameter("ground_ah", ah); g.SetShaderParameter("ground_nr", nr); g.SetShaderParameter("splat_a", Tex(f.NX, f.NZ, Image.Format.Rgba8, a)); g.SetShaderParameter("splat_b", Tex(f.NX, f.NZ, Image.Format.Rgba8, b)); g.SetShaderParameter("water_tex", water); g.SetShaderParameter("marks_tex", Marks.Texture); g.SetShaderParameter("marks_texel", new Vector2(1.2f / Marks.Size.X, 1.2f / Marks.Size.Y)); g.SetShaderParameter("cells_tex", cellsTex);
        var w = WaterMaterial = Mat("water"); w.SetShaderParameter("water_tex", water); w.SetShaderParameter("wave_tex", Res<Texture2D>("tex/wave_n.png")); w.SetShaderParameter("ground_ah", ah);
        var rock = Mat("dressing"); rock.SetShaderParameter("ground_ah", ah); rock.SetShaderParameter("ground_nr", nr); var grass = Mat("grass");
        long t2 = sw.ElapsedMilliseconds; int tris = GroundMesh(g); long t3 = sw.ElapsedMilliseconds; WaterMesh(w);
        Dressing = new TerrainDressing { Name = "Dressing" }; AddChild(Dressing); Dressing.Build(f, s, rock, grass, GrassDensity);
        BuildReport = $"高度场 {t1} 毫秒，贴图 {t2 - t1}，网格 {t3 - t2}（{tris} 三角），水面与布景 {sw.ElapsedMilliseconds - t3}，布景实例 {Dressing.Instances}，合计 {sw.ElapsedMilliseconds}"; built = true;
    }
    Dictionary<string, Variant> commonParams;
    ShaderMaterial Mat(string n) { var m = new ShaderMaterial { Shader = Res<Shader>($"shaders/{n}.gdshader") }; BindTide(m); return m; }
    /// 让别的模块（礁石、桥、建筑基座）也用同一套潮湿与水线：着色器里 #include terrain_lib.gdshaderinc，再把材质交给这里。
    public void BindTide(ShaderMaterial m) { foreach (var kv in commonParams) m.SetShaderParameter(kv.Key, kv.Value); bound.Add(m); }

    // ---- 地面网格：25 厘米一格，崖壁按层理横向错动 ----
    int GroundMesh(Material mat) {
        var f = Field; int nx = (f.NX - 1) * 2 + 1, nz = (f.NZ - 1) * 2 + 1; var P = new Vector3[nx * nz];
        Parallel.For(0, nz, z => { for (int x = 0; x < nx; x++) { float px = f.OX + x * .25f, pz = f.OZ + z * .25f, h = f.HeightAt(px, pz), ax = f.At(f.Nx, px, pz), az = f.At(f.Nz, px, pz); float l = MathF.Sqrt(ax * ax + az * az), steep = Noise.Step(.50f, .78f, l);
            if (steep > 0) { ax /= l; az /= l; float bed = h * 1.55f + Noise.Perlin(px * .16f, pz * .16f, 401) * 1.2f; float ledge = bed - MathF.Floor(bed); ledge = MathF.Pow(ledge, 2.2f); float blk = Noise.Perlin(px * .55f, pz * .55f, 402) * .55f + Noise.Perlin(px * 1.3f, pz * 1.3f + h * 1.1f, 403) * .25f; float o = ((ledge - .4f) * .42f + blk * .55f) * steep; px += ax * o; pz += az * o; h += Noise.Perlin(px * 1.1f, pz * 1.1f, 404) * .16f * steep; }
            P[z * nx + x] = new Vector3(px, h, pz); } });
        var N = new Vector3[P.Length]; Parallel.For(0, nz, z => { for (int x = 0; x < nx; x++) { var dx = P[z * nx + Math.Min(x + 1, nx - 1)] - P[z * nx + Math.Max(x - 1, 0)]; var dz = P[Math.Min(z + 1, nz - 1) * nx + x] - P[Math.Max(z - 1, 0) * nx + x]; var c = dz.Cross(dx); N[z * nx + x] = c.LengthSquared() > 1e-12f ? c.Normalized() : Vector3.Up; } });
        const int C = 64; var idx = new int[C * C * 6]; int q = 0; for (int z = 0; z < C; z++) for (int x = 0; x < C; x++) { int i = z * (C + 1) + x; bool alt = ((x ^ z) & 1) == 0; if (alt) { idx[q++] = i; idx[q++] = i + 1; idx[q++] = i + C + 2; idx[q++] = i; idx[q++] = i + C + 2; idx[q++] = i + C + 1; } else { idx[q++] = i; idx[q++] = i + 1; idx[q++] = i + C + 1; idx[q++] = i + 1; idx[q++] = i + C + 2; idx[q++] = i + C + 1; } }
        int tris = 0; var root = new Node3D { Name = "Ground" }; AddChild(root);
        for (int cz = 0; cz < (nz - 1) / C; cz++) for (int cx = 0; cx < (nx - 1) / C; cx++) {
            var v = new Vector3[(C + 1) * (C + 1)]; var no = new Vector3[v.Length]; for (int z = 0; z <= C; z++) for (int x = 0; x <= C; x++) { int j = (cz * C + z) * nx + cx * C + x; v[z * (C + 1) + x] = P[j]; no[z * (C + 1) + x] = N[j]; }
            var ar = new Godot.Collections.Array(); ar.Resize((int)Mesh.ArrayType.Max); ar[(int)Mesh.ArrayType.Vertex] = v; ar[(int)Mesh.ArrayType.Normal] = no; ar[(int)Mesh.ArrayType.Index] = idx; var m = new ArrayMesh(); m.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, ar); m.SurfaceSetMaterial(0, mat); root.AddChild(new MeshInstance3D { Mesh = m }); tris += C * C * 2; }
        float sx = (f.NX - 1) * .5f, sz = (f.NZ - 1) * .5f; root.AddChild(new MeshInstance3D { Mesh = new PlaneMesh { Size = new Vector2(1600, 1600) }, Position = new Vector3(f.OX + sx * .5f, -3.4f, f.OZ + sz * .5f), MaterialOverride = new StandardMaterial3D { AlbedoColor = new Color("1c2623"), Roughness = 1, MetallicSpecular = 0 }, CastShadow = GeometryInstance3D.ShadowCastingSetting.Off });
        return tris;
    }
    void WaterMesh(Material mat) {
        var f = Field; var root = new Node3D { Name = "Water" }; AddChild(root); const int S = 32; int cx = (int)MathF.Ceiling((f.NX - 1) * .5f / S), cz = (int)MathF.Ceiling((f.NZ - 1) * .5f / S);
        void Chunk(float x, float z, float w, float d, int sub, float lo) { var mi = new MeshInstance3D { Mesh = new PlaneMesh { Size = new Vector2(w, d), SubdivideWidth = sub, SubdivideDepth = sub }, MaterialOverride = mat, Position = new Vector3(x + w * .5f, 0, z + d * .5f), CastShadow = GeometryInstance3D.ShadowCastingSetting.Off, CustomAabb = new Aabb(new Vector3(-w * .5f, -4, -d * .5f), new Vector3(w, 9, d)) }; root.AddChild(mi); waterChunks.Add((mi, lo)); }
        for (int j = 0; j < cz; j++) for (int i = 0; i < cx; i++) { float x0 = f.OX + i * S, z0 = f.OZ + j * S, lo = 99; for (int z = j * S * 2; z <= Math.Min((j + 1) * S * 2, f.NZ - 1); z++) for (int x = i * S * 2; x <= Math.Min((i + 1) * S * 2, f.NX - 1); x++) lo = MathF.Min(lo, f.Y[z * f.NX + x]); Chunk(x0, z0, S, S, 23, lo); }
        float X0 = f.OX, Z0 = f.OZ, X1 = X0 + cx * S, Z1 = Z0 + cz * S; const float R = 420; Chunk(X0 - R, Z0 - R, X1 - X0 + 2 * R, R, 8, -9); Chunk(X0 - R, Z1, X1 - X0 + 2 * R, R, 8, -9); Chunk(X0 - R, Z0, R, Z1 - Z0, 8, -9); Chunk(X1, Z0, R, Z1 - Z0, 8, -9);
    }

    // ---- 每帧 ----
    /// 由模拟层给定水位。forecast：预警窗口内将到达的最高水位；seconds：离涨到还有几秒；strength 0 隐藏描边。
    public void SetTide(float level, double dt, float forecastLevel = -99, float seconds = 30, float strength = 0) {
        if (!built) return; time += dt; Tide.Step(level, (float)dt); lutTex.Update(Image.CreateFromData(TideState.Bins, 1, false, Image.Format.Rgbah, Tide.Pack(lutB)));
        UpdateShore(level, dt); int vis = 0; foreach (var (m, lo) in waterChunks) { bool v = level + .15f > lo; if (m.Visible != v) m.Visible = v; if (v) vis++; } WaterChunksVisible = vis;
        foreach (var m in bound) { m.SetShaderParameter("tide_level", level); m.SetShaderParameter("tide_rate", Tide.Rate); m.SetShaderParameter("tide_time", (float)time); m.SetShaderParameter("shore_mix", (float)Math.Min(1, shoreMix)); }
        GroundMaterial.SetShaderParameter("forecast", new Vector4(forecastLevel, seconds, strength, 30)); Marks.Flush(dt);
    }
    void UpdateShore(float level, double dt) {
        shoreMix += dt / .25; bool need = float.IsNaN(shoreAt) || MathF.Abs(level - shoreAt) > .008f;
        if (SyncShore || float.IsNaN(shoreAt)) { if (need) { shore.Compute(level); shore.Publish(); shore.Compute(level); shore.Publish(); shoreAt = level; UploadShore(); shoreMix = 1; } return; }
        if (shoreTask != null) { if (!shoreTask.IsCompleted) return; shore.Publish(); UploadShore(); shoreMix = 0; shoreTask = null; return; }
        if (need && shoreMix >= 1) { shoreAt = level; shoreTask = Task.Run(() => { long a = Stopwatch.GetTimestamp(); shore.Compute(level); LastShoreMs = Stopwatch.GetElapsedTime(a).TotalMilliseconds; }); }
    }
    void UploadShore() => shoreTex.Update(Image.CreateFromData(shore.SX, shore.SZ, false, Image.Format.Rgh, shore.Pack(shoreB)));
    /// 读档或中途进入时，用潮汐函数回放过去一段时间，让湿痕、漂积线与此刻相符。
    public void WarmTide(Func<double, float> levelAt, double now, double back = 480) { Tide.Reset(); shoreAt = float.NaN; for (double t = now - back; t < now; t += .25) Tide.Step(levelAt(t), .25f); }

    // ---- 建造网格 ----
    /// 每格状态：0 不画 1 可建 2 不可建 3 可建但会被潮水淹没
    public void SetBuildCells(byte[] cells) => cellsTex.Update(Image.CreateFromData(src.W, src.H, false, Image.Format.R8, cells));
    public void ShowBuild(Vector2 center, float radius = 14, float strength = 1) => GroundMaterial.SetShaderParameter("build", new Vector4(center.X, center.Y, radius, strength));
    public void HideBuild() => GroundMaterial.SetShaderParameter("build", Vector4.Zero);

    // ---- 查询 ----
    public float HeightAt(float x, float z) => Field.HeightAt(x, z); public float WaterDepthAt(float x, float z) => MathF.Max(0, Tide.Level - Field.HeightAt(x, z));
    /// 单位脚下应站的高度：地面，两栖与浮具给出吃水即可浮在水面
    public float StandHeight(float x, float z, bool floats, float draft = .25f) { float h = Field.HeightAt(x, z); return floats ? MathF.Max(h, Tide.Level - draft) : h; }
    public Vector3 NormalAt(float x, float z) { float a = Field.At(Field.Nx, x, z), b = Field.At(Field.Nz, x, z); return new Vector3(a, MathF.Sqrt(MathF.Max(0, 1 - a * a - b * b)), b); }
    public bool Raycast(Vector3 o, Vector3 d, out Vector3 hit) { float t = d.Y < -1e-4f ? MathF.Max(0, (o.Y - 8) / -d.Y) : 0, last = t; for (int i = 0; i < 400; i++) { var p = o + d * t; float g = p.Y - Field.HeightAt(p.X, p.Z); if (g < 0) { float a = last, b = t; for (int k = 0; k < 12; k++) { float m = (a + b) * .5f; p = o + d * m; if (p.Y < Field.HeightAt(p.X, p.Z)) b = m; else a = m; } hit = o + d * b; return true; } last = t; t += MathF.Max(.12f, g * .45f); } hit = default; return false; }
    /// 画质：0 低 1 高。低档去掉二次取样、焦散与入水泡沫圈。
    public void SetQuality(int q) { GroundMaterial.SetShaderParameter("quality", q > 0 ? 1f : 0f); WaterMaterial.SetShaderParameter("contact_foam", q > 0 ? 1f : 0f); }
    public override void _ExitTree() { shoreTask?.Wait(); }
}
