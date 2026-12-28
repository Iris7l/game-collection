// 屏幕上的一层薄反馈：选框、理由提示、暂停边框与速度。不接收鼠标。
using System;
using Godot;
namespace Rts.View.Control;

public sealed partial class Overlay : Godot.Control {
    public Font Type; public float Pt = 1; public Rect2? Box; public bool BoxRemoves; public int BoxCount; public string Tip; public bool TipBad; public Vector2 TipAt; public bool Paused; public float Speed = 1; public Rect2 FreeArea; public Texture2D SoftCursor; public Vector2 SoftCursorHot;
    string note; double noteUntil, now; float pauseA; bool dirty;
    public Overlay() { MouseFilter = MouseFilterEnum.Ignore; SetAnchorsPreset(LayoutPreset.FullRect); Name = "ControlOverlay"; Type = new SystemFont { FontNames = new[] { "PingFang SC", "Songti SC", "Noto Sans CJK SC", "Microsoft YaHei", "WenQuanYi Zen Hei" }, FontWeight = 500 }; }
    public void Note(string s) { note = s; noteUntil = now + 2.2; }
    public string CurrentNote => now < noteUntil ? note : null;
    public void Tick(double t, float dt) { now = t; pauseA = Mathf.MoveToward(pauseA, Paused ? 1 : 0, dt / .2f); bool d = Box != null || Tip != null || SoftCursor != null || t < noteUntil + .1 || pauseA > 0 || Speed != 1; if (d || dirty) QueueRedraw(); dirty = d; }
    void Text(string s, Vector2 centreTop, int px, Color c, bool plate) {
        var z = Type.GetStringSize(s, HorizontalAlignment.Left, -1, px); var p = new Vector2(centreTop.X - z.X * .5f, centreTop.Y); p.X = Mathf.Clamp(p.X, 14 * Pt, MathF.Max(14 * Pt, Size.X - z.X - 14 * Pt)); p.Y = Mathf.Clamp(p.Y, 10 * Pt, Size.Y - z.Y - 10 * Pt);
        if (plate) DrawStyleBox(new StyleBoxFlat { BgColor = new(.055f, .06f, .065f, .80f * c.A), CornerRadiusBottomLeft = (int)(5 * Pt), CornerRadiusBottomRight = (int)(5 * Pt), CornerRadiusTopLeft = (int)(5 * Pt), CornerRadiusTopRight = (int)(5 * Pt), BorderColor = new(c.R, c.G, c.B, .35f * c.A), BorderWidthBottom = (int)MathF.Max(1, Pt), AntiAliasing = true }, new Rect2(p - new Vector2(12, 6) * Pt, z + new Vector2(24, 12) * Pt));
        DrawString(Type, p + new Vector2(0, Type.GetAscent(px)), s, HorizontalAlignment.Left, -1, px, c);
    }
    public override void _Draw() {
        var free = FreeArea.Size.X > 1 ? FreeArea : new Rect2(Vector2.Zero, Size);
        if (pauseA > 0) {   // 暂停：四边压暗，中间保持清楚，好让人继续下令
            float h = Size.Y * .16f; for (int i = 0; i < 24; i++) { float k = i / 24f, a = (1 - k) * (1 - k) * .05f * pauseA; var r = new Rect2(Vector2.Zero, Size).Grow(-k * h); DrawRect(r.Grow(h / 48), new Color(.04f, .06f, .09f, a * 2.2f), false, h / 24 + 1); }
            Text("已暂停，可以继续下令", new(free.GetCenter().X, free.Position.Y + 18 * Pt), (int)(17 * Pt), new(.90f, .95f, .90f, pauseA), true);
        } else if (Speed != 1) Text(Speed < 1 ? $"缓速 {Speed:0.##} 倍" : $"快进 {Speed:0.##} 倍", new(free.GetCenter().X, free.Position.Y + 18 * Pt), (int)(15 * Pt), new(.90f, .95f, .90f, .9f), true);
        if (Box is { } b) {
            var c = BoxRemoves ? Palette.Bad : Palette.Own; float w = MathF.Max(1, 1.5f * Pt), l = MathF.Min(12 * Pt, MathF.Min(b.Size.X, b.Size.Y) * .4f); DrawRect(b, new Color(c, .07f)); DrawRect(b.Grow(w), new Color(0, 0, 0, .35f), false, w * 2); DrawRect(b, new Color(c, .75f), false, w);
            for (int i = 0; i < 4; i++) { var p = new Vector2((i & 1) == 0 ? b.Position.X : b.End.X, (i & 2) == 0 ? b.Position.Y : b.End.Y); float sx = (i & 1) == 0 ? l : -l, sy = (i & 2) == 0 ? l : -l; DrawLine(p, p + new Vector2(sx, 0), c, w * 2.2f, true); DrawLine(p, p + new Vector2(0, sy), c, w * 2.2f, true); }
            if (BoxCount > 1) Text(BoxCount.ToString(), new(MathF.Max(b.End.X, b.Position.X) + 18 * Pt, b.End.Y + 6 * Pt), (int)(15 * Pt), new(c, 1), true);
        }
        if (Tip != null) Text(Tip, TipAt + new Vector2(0, 30 * Pt), (int)(15 * Pt), TipBad ? new(1f, .66f, .56f) : new(.98f, .92f, .72f), true);
        if (now < noteUntil && note != null) Text(note, new(free.GetCenter().X, free.End.Y - 60 * Pt), (int)(17 * Pt), new(1f, .84f, .66f, (float)Mathf.Clamp((noteUntil - now) / .35, 0, 1)), true);
        if (SoftCursor != null) DrawTexture(SoftCursor, TipAt - SoftCursorHot);
    }
}
