using System; using System.Collections.Generic; using System.IO; using System.IO.Compression; using System.Text; using System.Text.Json; using System.Threading.Tasks; using Godot;
namespace Rts.View.Units;

public struct Clip { public string Name; public int Start, Frames; public float Fps; public bool Loop; public float Hit; public Dictionary<string, float> Events; public readonly float Seconds => Frames / Fps; }
public struct Anchor { public int Part; public Vector3 Pos; }

/// One baked model (.rtsm): three LOD meshes, the part-matrix texture, clips, anchors, far icon. Shared by every instance.
public sealed class UnitModel {
    public string Id; public bool Building; public string[] Parts; public Clip[] Clips; public int Rows, HeadMask, IconLayer = -1; public Vector3 HeadPivot, Min, Max; public float Height, WalkSpeed, TeamShare;
    public readonly ArrayMesh[] Lod = new ArrayMesh[3]; public readonly int[] Tris = new int[3]; public ImageTexture Vat; public Image Icon; public ShaderMaterial Material, ShadowMaterial;
    public readonly Dictionary<string, Anchor[]> Anchors = new(); float[] vat; readonly Dictionary<string, int> byName = new();
    public float Bound => MathF.Max(new Vector2(MathF.Max(-Min.X, Max.X), MathF.Max(-Min.Z, Max.Z)).Length(), Max.Y);
    public int Find(string clip) => clip != null && byName.TryGetValue(clip, out int i) ? i : -1;

    /// Model-space position of an anchor on a given animation row (CPU copy of what the vertex shader does).
    public Vector3 AnchorAt(in Anchor a, float row) {
        int r = Math.Clamp((int)(row + .5f), 0, Rows - 1), o = (r * Parts.Length + a.Part) * 12; var p = a.Pos; var v = vat;
        return new Vector3(v[o] * p.X + v[o + 1] * p.Y + v[o + 2] * p.Z + v[o + 3], v[o + 4] * p.X + v[o + 5] * p.Y + v[o + 6] * p.Z + v[o + 7], v[o + 8] * p.X + v[o + 9] * p.Y + v[o + 10] * p.Z + v[o + 11]);
    }

    /// 静止姿势的整块网格，给建造预览用：与实物同形、同位、同向。
    ArrayMesh still; public ArrayMesh Still() {
        if (still != null) return still; var a = Lod[1].SurfaceGetArrays(0); var vs = (Vector3[])a[(int)Mesh.ArrayType.Vertex]; var ns = (Vector3[])a[(int)Mesh.ArrayType.Normal]; var uv = (Vector2[])a[(int)Mesh.ArrayType.TexUV]; int k = Math.Max(0, Find("idle")); int row = Clips.Length > 0 ? Clips[k].Start : 0;
        for (int i = 0; i < vs.Length; i++) { int part = (int)(uv[i].X + .5f); var o = AnchorAt(new Anchor { Part = part, Pos = default }, row); ns[i] = (AnchorAt(new Anchor { Part = part, Pos = ns[i] }, row) - o).Normalized(); vs[i] = AnchorAt(new Anchor { Part = part, Pos = vs[i] }, row); }
        var A = new Godot.Collections.Array(); A.Resize((int)Mesh.ArrayType.Max); A[(int)Mesh.ArrayType.Vertex] = vs; A[(int)Mesh.ArrayType.Normal] = ns; A[(int)Mesh.ArrayType.Index] = a[(int)Mesh.ArrayType.Index]; still = new ArrayMesh(); still.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, A); return still;
    }

    public static UnitModel Load(string path) {
        byte[] raw = Godot.FileAccess.GetFileAsBytes(path); if (raw == null || raw.Length < 16 || raw[0] != 'R' || raw[3] != 'M') throw new InvalidDataException("bad rtsm " + path);
        if (BitConverter.ToInt32(raw, 4) != 3) throw new InvalidDataException("rtsm version, bake again: " + path);
        byte[] d = new byte[BitConverter.ToInt32(raw, 8)]; using (var g = new GZipStream(new MemoryStream(raw, 12, raw.Length - 12), CompressionMode.Decompress)) g.ReadExactly(d);
        int hl = BitConverter.ToInt32(d, 0), o = 4 + hl; using var J = JsonDocument.Parse(Encoding.UTF8.GetString(d, 4, hl)); var h = J.RootElement; var m = new UnitModel();
        static Vector3 V3(JsonElement e) => new(e[0].GetSingle(), e[1].GetSingle(), e[2].GetSingle());
        m.Id = h.GetProperty("id").GetString(); m.Building = h.GetProperty("building").GetBoolean(); m.Rows = h.GetProperty("rows").GetInt32(); m.Height = h.GetProperty("height").GetSingle(); m.WalkSpeed = h.GetProperty("walkSpeed").GetSingle(); m.TeamShare = h.GetProperty("teamShare").GetSingle();
        m.Min = V3(h.GetProperty("min")); m.Max = V3(h.GetProperty("max")); m.HeadMask = h.GetProperty("headParts").GetInt32(); m.HeadPivot = V3(h.GetProperty("headPivot"));
        var pl = new List<string>(); foreach (var p in h.GetProperty("parts").EnumerateArray()) pl.Add(p.GetString()); m.Parts = pl.ToArray();
        var cl = new List<Clip>(); foreach (var c in h.GetProperty("clips").EnumerateArray()) {
            var k = new Clip { Name = c.GetProperty("name").GetString(), Start = c.GetProperty("start").GetInt32(), Frames = Math.Max(1, c.GetProperty("frames").GetInt32()), Fps = c.GetProperty("fps").GetSingle(), Loop = c.GetProperty("loop").GetBoolean(), Hit = -1, Events = new() };
            foreach (var e in c.GetProperty("events").EnumerateObject()) if (e.Value.ValueKind == JsonValueKind.Number) { k.Events[e.Name] = e.Value.GetSingle(); if (e.Name == "hit") k.Hit = e.Value.GetSingle(); }
            m.byName[k.Name] = cl.Count; cl.Add(k); }
        m.Clips = cl.ToArray();
        foreach (var a in h.GetProperty("anchors").EnumerateObject()) { var L = new List<Anchor>(); foreach (var e in a.Value.EnumerateArray()) L.Add(new Anchor { Part = e.GetProperty("part").GetInt32(), Pos = V3(e.GetProperty("pos")) }); m.Anchors[a.Name] = L.ToArray(); }
        float[] F(int at, int n) { var a = new float[n]; Buffer.BlockCopy(d, o + at, a, 0, n * 4); return a; }
        int li = 0; foreach (var l in h.GetProperty("lods").EnumerateArray()) {
            int nv = l.GetProperty("verts").GetInt32(), nt = l.GetProperty("tris").GetInt32(); float[] P = F(l.GetProperty("pos").GetInt32(), nv * 3), N = F(l.GetProperty("nrm").GetInt32(), nv * 3), U = F(l.GetProperty("uv2").GetInt32(), nv * 2);
            var ps = new Vector3[nv]; var ns = new Vector3[nv]; var us = new Vector2[nv]; for (int i = 0; i < nv; i++) { ps[i] = new(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); ns[i] = new(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); us[i] = new(U[i * 2], U[i * 2 + 1]); }
            var cu = new byte[nv * 4]; Buffer.BlockCopy(d, o + l.GetProperty("col").GetInt32(), cu, 0, nv * 4); var ix = new int[nt * 3]; Buffer.BlockCopy(d, o + l.GetProperty("idx").GetInt32(), ix, 0, nt * 12);
            var A = new Godot.Collections.Array(); A.Resize((int)Mesh.ArrayType.Max); A[(int)Mesh.ArrayType.Vertex] = ps; A[(int)Mesh.ArrayType.Normal] = ns; A[(int)Mesh.ArrayType.TexUV] = us; A[(int)Mesh.ArrayType.Custom0] = cu; A[(int)Mesh.ArrayType.Index] = ix;
            var am = new ArrayMesh(); am.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, A, null, null, (Mesh.ArrayFormat)((long)Mesh.ArrayCustomFormat.Rgba8Unorm << (int)Mesh.ArrayFormat.FormatCustom0Shift)); m.Lod[li] = am; m.Tris[li++] = nt; }
        int np = m.Parts.Length; int vb = h.GetProperty("vat").GetInt32(), vn = m.Rows * np * 12; m.vat = F(vb, vn); var bytes = new byte[vn * 4]; Buffer.BlockCopy(d, o + vb, bytes, 0, vn * 4); m.Vat = ImageTexture.CreateFromImage(Image.CreateFromData(np * 3, m.Rows, false, Image.Format.Rgbaf, bytes));
        int isz = h.GetProperty("iconSize").GetInt32(); var ib = new byte[isz * isz]; Buffer.BlockCopy(d, o + h.GetProperty("icon").GetInt32(), ib, 0, ib.Length); m.Icon = Image.CreateFromData(isz, isz, false, Image.Format.R8, ib); return m;
    }
}

/// Palette for the built-in glaze. Module 42 may ignore it.
public struct Palette { public Color Main, Second, Clay; public float Rough, Ash;
    // colours are the ceramic_kit PALETTES (linear) converted to sRGB
    static Color L(float r, float g, float b) => new Color(r, g, b).LinearToSrgb();
    public static readonly Palette Xiting = new() { Main = L(.36f, .56f, .45f), Second = L(.80f, .80f, .72f), Clay = L(.36f, .20f, .13f), Rough = .15f, Ash = 0 }, Jinshan = new() { Main = L(.20f, .115f, .07f), Second = L(.50f, .40f, .24f), Clay = L(.33f, .165f, .10f), Rough = .42f, Ash = 1 }, Niyi = new() { Main = L(.205f, .235f, .215f), Second = L(.62f, .55f, .43f), Clay = L(.23f, .125f, .08f), Rough = .55f, Ash = 2 }, Neutral = new() { Main = L(.55f, .52f, .45f), Second = L(.20f, .24f, .30f), Clay = L(.42f, .33f, .25f), Rough = .6f, Ash = .6f };
    public static Palette For(string id) => id.StartsWith("xt_") ? Xiting : id.StartsWith("js_") ? Jinshan : id.StartsWith("ny_") ? Niyi : Neutral; }

/// Loads .rtsm files on demand from one folder and owns everything models share.
public sealed class UnitMeshLibrary {
    public readonly string Folder; public readonly List<UnitModel> Models = new(); readonly Dictionary<string, int> index = new(); public ImageTexture3D Noise { get; private set; } public Func<string, Palette> PaletteFor = Palette.For;
    readonly string shaders; public Texture2DArray Icons { get; private set; } public event Action IconsChanged; Shader unit, building, shadow;
    public UnitMeshLibrary(string folder, string shaderFolder = "res://view/units/shaders") { Folder = folder.TrimEnd('/'); shaders = shaderFolder; unit = Sh("unit"); building = Sh("building"); shadow = Sh("unit_shadow"); Noise = PotteryNoise.Create(); }
    public Shader Sh(string n) => GD.Load<Shader>($"{shaders}/{n}.gdshader");
    public bool Has(string id) => index.ContainsKey(id) || Godot.FileAccess.FileExists($"{Folder}/{id}.rtsm");
    public UnitModel this[int i] => Models[i];
    public int Get(string id) {
        if (index.TryGetValue(id, out int i)) return i; var m = UnitModel.Load($"{Folder}/{id}.rtsm"); i = Models.Count; Models.Add(m); index[id] = i;
        var p = PaletteFor(id); var s = new ShaderMaterial { Shader = m.Building ? building : unit }; s.SetShaderParameter("vat", m.Vat); s.SetShaderParameter("pottery_noise", Noise); s.SetShaderParameter("head_mask", m.HeadMask); s.SetShaderParameter("head_pivot", m.HeadPivot); s.SetShaderParameter("model_height", m.Height); s.SetShaderParameter("model_top", m.Max.Y);
        s.SetShaderParameter("col_main", p.Main); s.SetShaderParameter("col_second", p.Second); s.SetShaderParameter("col_clay", p.Clay); s.SetShaderParameter("rough_main", p.Rough); s.SetShaderParameter("ash", p.Ash); m.Material = s;
        m.ShadowMaterial = new ShaderMaterial { Shader = shadow }; m.ShadowMaterial.SetShaderParameter("vat", m.Vat); m.ShadowMaterial.SetShaderParameter("pottery_noise", Noise); m.ShadowMaterial.SetShaderParameter("model_top", m.Max.Y);
        m.IconLayer = i; iconsDirty = true; return i;
    }
    bool iconsDirty; public void FlushIcons() { if (!iconsDirty) return; iconsDirty = false; var a = new Godot.Collections.Array<Image>(); foreach (var m in Models) { var im = (Image)m.Icon.Duplicate(); im.GenerateMipmaps(); a.Add(im); } Icons = new Texture2DArray(); Icons.CreateFromImages(a); IconsChanged?.Invoke(); }
}

/// Tiling volume: r fbm, g grain, b craquelure distance, a fracture distance. Built in parallel at start (see 63.md for the time).
static class PotteryNoise {
    static uint H(int x, int y, int z, int s) { uint h = (uint)(x * 374761393 + y * 668265263 + z * 1274126177 + s * 974711); h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
    static float V(float x, float y, float z, int p, int s) { int X = (int)x, Y = (int)y, Z = (int)z; float a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); float G(int i, int j, int k) => (H((X + i) % p, (Y + j) % p, (Z + k) % p, s) & 0xffff) / 65535f; float L(float u, float v, float t) => u + (v - u) * t; return L(L(L(G(0, 0, 0), G(1, 0, 0), a), L(G(0, 1, 0), G(1, 1, 0), a), b), L(L(G(0, 0, 1), G(1, 0, 1), a), L(G(0, 1, 1), G(1, 1, 1), a), b), c); }
    /// true distance to the nearest cell wall, in cells
    static float Wall(float x, float y, float z, int p, int s) { int X = (int)x, Y = (int)y, Z = (int)z; float best = 9; Vector3 c = default; Span<Vector3> q = stackalloc Vector3[27]; int n = 0;
        for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int a = (X + i + p) % p, b = (Y + j + p) % p, d = (Z + k + p) % p; var r = new Vector3(X + i + (H(a, b, d, s) & 1023) / 1023f - x, Y + j + (H(a, b, d, s + 1) & 1023) / 1023f - y, Z + k + (H(a, b, d, s + 2) & 1023) / 1023f - z); q[n++] = r; float l = r.LengthSquared(); if (l < best) { best = l; c = r; } }
        float e = 9; for (int i = 0; i < 27; i++) { var v = q[i] - c; float l = v.Length(); if (l > 1e-4f) e = MathF.Min(e, (q[i] + c).Dot(v) * .5f / l); } return e; }
    public static ImageTexture3D Create() {
        const int N = 64; var im = new byte[N][]; Parallel.For(0, N, z => { var b = new byte[N * N * 4]; for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { float u = x / (float)N, v = y / (float)N, w = z / (float)N; float f = V(u * 4, v * 4, w * 4, 4, 1) * .5f + V(u * 8, v * 8, w * 8, 8, 2) * .3f + V(u * 16, v * 16, w * 16, 16, 3) * .2f; f = Math.Clamp((f - .5f) * 1.7f + .5f, 0, 1); float g = V(u * 32, v * 32, w * 32, 32, 4) * .6f + (H(x, y, z, 5) & 255) / 255f * .4f;
            float wx = (V(u * 8, v * 8, w * 8, 8, 6) - .5f) * .5f, wy = (V(u * 8, v * 8, w * 8, 8, 7) - .5f) * .5f; int o = (y * N + x) * 4; b[o] = (byte)(f * 255); b[o + 1] = (byte)(g * 255); b[o + 2] = (byte)(Math.Clamp(Wall(u * 7, v * 7, w * 7, 7, 10), 0, 1) * 255); float X = (u * 3 + wx + 3) % 3, Y = (v * 3 + wy + 3) % 3; b[o + 3] = (byte)(Math.Clamp(Wall(X, Y, w * 3, 3, 20) * 1.6f, 0, 1) * 255); } im[z] = b; });
        var a = new Godot.Collections.Array<Image>(); for (int z = 0; z < N; z++) a.Add(Image.CreateFromData(N, N, false, Image.Format.Rgba8, im[z])); for (int n = N; n > 1;) { int h = n / 2; var nx = new byte[h][]; for (int z = 0; z < h; z++) { var b = new byte[h * h * 4]; for (int y = 0; y < h; y++) for (int x = 0; x < h; x++) for (int c = 0; c < 4; c++) { int s = 0; for (int i = 0; i < 8; i++) s += im[z * 2 + (i >> 2)][((y * 2 + ((i >> 1) & 1)) * n + x * 2 + (i & 1)) * 4 + c]; b[(y * h + x) * 4 + c] = (byte)(s / 8); } nx[z] = b; a.Add(Image.CreateFromData(h, h, false, Image.Format.Rgba8, b)); } im = nx; n = h; }
        var t = new ImageTexture3D(); t.Create(Image.Format.Rgba8, N, N, N, true, a); return t; }
}
