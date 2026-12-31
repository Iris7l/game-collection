using System; using Godot;
namespace Rts.View.Units;
/// A growing MultiMesh whose 20 floats per instance are written on the CPU and uploaded in one call.
public sealed class Batch {
    public const int Stride = 20; public float[] Buf; public int Count; readonly MultiMesh mm; public readonly MultiMeshInstance3D Node; int cap; int shown = -1;
    public Batch(Node parent, Mesh mesh, Material mat, bool shadowOnly = false, int priority = 0, int capacity = 16) {
        mm = new MultiMesh { TransformFormat = MultiMesh.TransformFormatEnum.Transform3D, UseColors = true, UseCustomData = true, Mesh = mesh }; if (mat != null && priority != 0) mat.RenderPriority = priority;
        Node = new MultiMeshInstance3D { Multimesh = mm, MaterialOverride = mat, CastShadow = shadowOnly ? GeometryInstance3D.ShadowCastingSetting.ShadowsOnly : GeometryInstance3D.ShadowCastingSetting.Off, CustomAabb = new Aabb(new Vector3(-4096, -512, -4096), new Vector3(8192, 1024, 8192)), GIMode = GeometryInstance3D.GIModeEnum.Disabled, Visible = false, PhysicsInterpolationMode = Godot.Node.PhysicsInterpolationModeEnum.Off };
        cap = capacity; Buf = new float[cap * Stride]; mm.InstanceCount = cap; parent.AddChild(Node); }
    public Mesh Mesh { set { if (mm.Mesh != value) mm.Mesh = value; } }
    public void Begin() => Count = 0;
    public Span<float> Next() { if (Count == cap) { cap *= 2; Array.Resize(ref Buf, cap * Stride); mm.InstanceCount = cap; shown = -1; } return Buf.AsSpan(Count++ * Stride, Stride); }
    /// Uniformly scaled, axis aligned instance (marks, bars, puffs).
    public void Add(Vector3 p, float s, Color c, Color k) { var b = Next(); b.Clear(); b[0] = b[5] = b[10] = s; b[3] = p.X; b[7] = p.Y; b[11] = p.Z; b[12] = c.R; b[13] = c.G; b[14] = c.B; b[15] = c.A; b[16] = k.R; b[17] = k.G; b[18] = k.B; b[19] = k.A; }
    public void End(bool upload = true) { bool v = Count > 0; if (Node.Visible != v) Node.Visible = v; if (!v) return; if (shown != Count) { mm.VisibleInstanceCount = Count; shown = Count; } if (upload) RenderingServer.MultimeshSetBuffer(mm.GetRid(), Buf); }
}
