using Godot;
using System.Collections.Generic;
namespace Rts.View.Terrain;

/// 脚印、车辙、焦痕、弹坑。写进一张不清屏的离屏画布，每秒淡去一次；被水盖住的迅速抹平。
/// 一帧里成百上千个印记合成一批提交；没有新印记的帧不重绘。
public partial class GroundMarks : Node {
    struct Stamp { public Vector2 P, S; public float A; public Rect2 Src; public Color C; }
    readonly List<Stamp> queue = new(); SubViewport vp; Pen pen; ColorRect fade; ShaderMaterial fadeMat; Texture2D atlas; float ppm; double acc; bool first = true;
    public Texture2D Texture => vp.GetTexture(); public Vector2I Size => vp.Size; public double FadeStep = 1.0; public int StampsLastFlush { get; private set; }
    partial class Pen : Node2D { public GroundMarks O; public override void _Draw() { foreach (var s in O.queue) { DrawSetTransform(s.P, s.A, Vector2.One); DrawTextureRectRegion(O.atlas, new Rect2(-s.S * .5f, s.S), s.Src, s.C); } O.StampsLastFlush = O.queue.Count; } }
    Rect2 map;
    public void Setup(Rect2 mapRect, float pixelsPerMetre, Texture2D stamps, Shader fadeShader) {
        map = mapRect; ppm = pixelsPerMetre; atlas = stamps;
        vp = new SubViewport { Size = new Vector2I((int)(map.Size.X * ppm), (int)(map.Size.Y * ppm)), Disable3D = true, TransparentBg = false, RenderTargetClearMode = SubViewport.ClearMode.Once, RenderTargetUpdateMode = SubViewport.UpdateMode.Once, GuiDisableInput = true, HandleInputLocally = false }; AddChild(vp);
        var bg = new ColorRect { Color = Colors.Black, Size = vp.Size }; vp.AddChild(bg); bg.Name = "bg";
        fadeMat = new ShaderMaterial { Shader = fadeShader }; fade = new ColorRect { Size = vp.Size, Material = fadeMat, Visible = false }; vp.AddChild(fade);
        pen = new Pen { O = this, Material = new CanvasItemMaterial { BlendMode = CanvasItemMaterial.BlendModeEnum.Add } }; vp.AddChild(pen);
    }
    public ShaderMaterial FadeMaterial => fadeMat;
    void Add(int tile, Vector2 p, float len, float wid, float ang, Color c) { queue.Add(new Stamp { P = (p - map.Position) * ppm, S = new Vector2(len, wid) * ppm, A = ang, Src = new Rect2(tile * 128, 0, 128, 128), C = c }); }
    /// 脚印：位置、朝向（弧度，0 为 +X）、长度（米）、深浅 0..1
    public void Footprint(Vector2 p, float angle, float size = .34f, float strength = .55f) => Add(0, p, size, size * .62f, angle, new Color(strength, 0, 0));
    /// 车辙或拖痕：从 a 到 b 的一段，宽度（米）。每移动半米左右调用一次即可首尾相接。
    public void Track(Vector2 a, Vector2 b, float width = .30f, float strength = .5f) { var d = b - a; float l = d.Length(); if (l < .01f) return; Add(1, (a + b) * .5f, l * 1.04f, width, d.Angle(), new Color(strength, 0, 0)); }
    /// 弹坑：连同浅浅的焦痕
    public void Crater(Vector2 p, float radius, float strength = 1f) => Add(2, p, radius * 2.4f, radius * 2.4f, p.X * 12.9f + p.Y * 7.3f, new Color(0, strength, strength * .9f));
    /// 焦痕
    public void Scorch(Vector2 p, float radius, float strength = .9f) => Add(3, p, radius * 2.2f, radius * 2.2f, p.X * 5.1f + p.Y * 3.7f, new Color(0, 0, strength));
    public void Clear() { queue.Clear(); first = true; }
    public void Flush(double dt) {
        acc += dt; bool f = acc >= FadeStep; if (queue.Count == 0 && !f && !first) { if (pen.Visible) { pen.Visible = false; } return; }
        if (f) acc = 0; vp.GetNode<ColorRect>("bg").Visible = first; first = false; fade.Visible = f; pen.Visible = queue.Count > 0; if (pen.Visible) { pen.QueueRedraw(); }
        vp.RenderTargetClearMode = SubViewport.ClearMode.Never; vp.RenderTargetUpdateMode = SubViewport.UpdateMode.Once; Callable.From(queue.Clear).CallDeferred();
    }
}
