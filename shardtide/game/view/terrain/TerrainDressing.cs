using Godot;
using System;
using System.Collections.Generic;
namespace Rts.View.Terrain;

/// 崖脚碎石、滩涂礁石、台地草丛。按 32 米分块的 MultiMesh，视野外整块剔除。只长在不可走的格子和台地上，不侵占路面。
public partial class TerrainDressing : Node3D {
    public int Instances { get; private set; } public Mesh[] Rocks { get; private set; } public Material RockMaterial { get; private set; }
    static ArrayMesh Rock(int seed, float flat) {
        var rng = new Random(seed); var v = new List<Vector3>(); var idx = new List<int>(); var ico = new SphereMesh { RadialSegments = 14, Rings = 8, Radius = 1, Height = 2 }; var arr = ico.GetMeshArrays(); var src = (Vector3[])arr[(int)Mesh.ArrayType.Vertex]; var ind = (int[])arr[(int)Mesh.ArrayType.Index];
        var planes = new (Vector3 n, float d)[11]; for (int i = 0; i < planes.Length; i++) { var n = new Vector3((float)rng.NextDouble() * 2 - 1, (float)rng.NextDouble() * 1.6f - .5f, (float)rng.NextDouble() * 2 - 1).Normalized(); planes[i] = (n, .55f + (float)rng.NextDouble() * .30f); }
        var p = new Vector3[src.Length]; for (int i = 0; i < src.Length; i++) { var q = src[i]; foreach (var (n, d) in planes) { float e = q.Dot(n) - d; if (e > 0) q -= n * e * .94f; } float w = Noise.Perlin(q.X * 2.3f + seed, q.Z * 2.3f + q.Y * 1.7f, seed) * .07f; q += src[i] * w; q.Y *= flat; p[i] = q; }
        var st = new SurfaceTool(); st.Begin(Mesh.PrimitiveType.Triangles); st.SetSmoothGroup(uint.MaxValue); foreach (int i in ind) st.AddVertex(p[i]); st.GenerateNormals(); 
        var flatMesh = st.Commit(); var ar = flatMesh.SurfaceGetArrays(0); var fv = (Vector3[])ar[(int)Mesh.ArrayType.Vertex]; var fn = (Vector3[])ar[(int)Mesh.ArrayType.Normal]; // 面法线与球形法线各半：棱角在，明暗不碎
        for (int i = 0; i < fv.Length; i++) fn[i] = (fn[i] * .75f + fv[i].Normalized() * .35f).Normalized(); ar[(int)Mesh.ArrayType.Normal] = fn; var m = new ArrayMesh(); m.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, ar); return m;
    }
    static ArrayMesh Tuft(int seed) {
        var r = new Random(seed); var v = new List<Vector3>(); var n = new List<Vector3>(); var uv = new List<Vector2>(); int blades = 9;
        for (int b = 0; b < blades; b++) { float a = b * Mathf.Tau / blades + (float)r.NextDouble() * .7f, len = .55f + (float)r.NextDouble() * .5f, lean = .25f + (float)r.NextDouble() * .55f, w = .035f + (float)r.NextDouble() * .02f; var o = new Vector3(MathF.Cos(a), 0, MathF.Sin(a)); var s = new Vector3(-o.Z, 0, o.X) * w; var b0 = o * .05f; var b1 = b0 + o * lean * len * .38f + Vector3.Up * len * .62f; var b2 = b0 + o * lean * len + Vector3.Up * len * .92f; var nn = (o * .5f + Vector3.Up).Normalized();
            void T(Vector3 p, float h) { v.Add(p); n.Add(nn); uv.Add(new Vector2(0, h)); }
            T(b0 - s, 0); T(b1 - s * .7f, .62f); T(b0 + s, 0); T(b0 + s, 0); T(b1 - s * .7f, .62f); T(b1 + s * .7f, .62f); T(b1 - s * .7f, .62f); T(b2, 1); T(b1 + s * .7f, .62f); }
        var ar = new Godot.Collections.Array(); ar.Resize((int)Mesh.ArrayType.Max); ar[(int)Mesh.ArrayType.Vertex] = v.ToArray(); ar[(int)Mesh.ArrayType.Normal] = n.ToArray(); ar[(int)Mesh.ArrayType.TexUV] = uv.ToArray(); var m = new ArrayMesh(); m.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, ar); return m;
    }
    public void Build(HeightField f, TerrainSource src, Material rockMat, Material grassMat, float grassDensity) {
        const int CS = 32; var bins = new Dictionary<(int, int, int), List<(Transform3D, float)>>(); var r = new Random(src.Seed * 31 + 5);
        void Put(int kind, Vector3 p, Basis b, float t) { var k = (kind, (int)MathF.Floor(p.X / CS), (int)MathF.Floor(p.Z / CS)); if (!bins.TryGetValue(k, out var l)) bins[k] = l = new(); l.Add((new Transform3D(b, p), t)); }
        Basis Rot(float s) { var b = Basis.FromEuler(new Vector3((float)r.NextDouble() * .5f - .25f, (float)r.NextDouble() * Mathf.Tau, (float)r.NextDouble() * .5f - .25f)); return b.Scaled(new Vector3(s * (.8f + .4f * (float)r.NextDouble()), s, s * (.8f + .4f * (float)r.NextDouble()))); }
        for (int z = 1; z < f.NZ - 1; z++) for (int x = 1; x < f.NX - 1; x++) {
            int i = z * f.NX + x; float px = f.OX + x * .5f + ((float)r.NextDouble() - .5f) * .5f, pz = f.OZ + z * .5f + ((float)r.NextDouble() - .5f) * .5f, h = f.HeightAt(px, pz); bool inside = px > 0 && pz > 0 && px < f.W && pz < f.H; if (h < -2.6f) continue;
            byte t = inside && src.Terrain != null ? src.Terrain[(int)pz * f.W + (int)px] : (byte)255; float cav = f.Cavity[i];
            float ny = 1 - f.Nx[i] * f.Nx[i] - f.Nz[i] * f.Nz[i];
            // 崖脚：凹处、贴着崖壁
            bool blockedNear = t == Surface.Cliff || t == 255 || ny < .72f;
            if (cav < -.22f && blockedNear && f.Path[i] < .05f) { float cl = Noise.Perlin(px * .22f, pz * .22f, 77) * .5f + .5f; if (r.NextDouble() < .10 + .42 * cl) { float s = .12f + .50f * MathF.Pow((float)r.NextDouble(), 2.2f) * (.5f + cl); Put(r.Next(3), new Vector3(px, h - s * .18f, pz), Rot(s), (float)r.NextDouble()); } }
            else if (t == Surface.Rock && r.NextDouble() < .20) { float s = .45f + .75f * (float)r.NextDouble(); Put(r.Next(3), new Vector3(px, h - s * .25f, pz), Rot(s), (float)r.NextDouble()); }
            else if (cav > .20f && ny < .80f && h > 2.2f && r.NextDouble() < .05) { float s = .14f + .22f * (float)r.NextDouble(); Put(r.Next(3), new Vector3(px, h - s * .3f, pz), Rot(s), (float)r.NextDouble()); }
            float g = f.Layer[4][i]; if (g > .35f && ny > .80f && f.Path[i] < .08f && h > 2.3f) { float cl = Noise.Fbm(px * .13f, pz * .13f, 91, 2); float edge = Noise.Step(.03f, .25f, cav); double pr = grassDensity * g * (.015 + .34 * Noise.Step(.08f, .42f, cl) + .20 * edge); if (r.NextDouble() < pr) { float s = .36f + .38f * (float)r.NextDouble(); Put(3 + r.Next(2), new Vector3(px, h - .02f, pz), Basis.FromEuler(new Vector3(0, (float)r.NextDouble() * Mathf.Tau, 0)).Scaled(new Vector3(s * 1.15f, s * (.75f + .5f * (float)r.NextDouble()), s * 1.15f)), Math.Clamp(cl + .5f + ((float)r.NextDouble() - .5f) * .5f, 0, 1)); } }
        }
        var mesh = new Mesh[] { Rock(3, .72f), Rock(8, .58f), Rock(21, .85f), Tuft(1), Tuft(2) }; Rocks = new[] { mesh[0], mesh[1], mesh[2] }; RockMaterial = rockMat;
        foreach (var kv in bins) { var l = kv.Value; var mm = new MultiMesh { TransformFormat = MultiMesh.TransformFormatEnum.Transform3D, UseCustomData = true, Mesh = mesh[kv.Key.Item1], InstanceCount = l.Count }; for (int k = 0; k < l.Count; k++) { mm.SetInstanceTransform(k, l[k].Item1); mm.SetInstanceCustomData(k, new Color(l[k].Item2, 0, 0)); }
            AddChild(new MultiMeshInstance3D { Multimesh = mm, MaterialOverride = kv.Key.Item1 < 3 ? rockMat : grassMat, CastShadow = kv.Key.Item1 < 3 ? GeometryInstance3D.ShadowCastingSetting.On : GeometryInstance3D.ShadowCastingSetting.Off }); Instances += l.Count; }
    }
}
