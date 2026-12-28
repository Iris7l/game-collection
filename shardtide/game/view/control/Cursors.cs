// 光标：釉片形的箭头，启动时用距离场画出来。硬件光标，不受帧率影响。形状和颜色都随用途变化。
using System;
using System.Collections.Generic;
using Godot;
namespace Rts.View.Control;

public sealed class Cursors {
    readonly Dictionary<CursorKind, (ImageTexture tex, Vector2 hot)> set = new(); CursorKind cur = (CursorKind)255; public CursorKind Current => cur; public bool Hardware = true;
    public (ImageTexture tex, Vector2 hot) Get(CursorKind k) => set[k];
    public Cursors(float scale) { foreach (CursorKind k in Enum.GetValues<CursorKind>()) set[k] = Draw(k, scale); }
    public void Show(CursorKind k) { if (k == cur) return; cur = k; if (!Hardware) return; var (t, h) = set[k]; Input.SetCustomMouseCursor(t, Input.CursorShape.Arrow, h); }

    static float Poly(Vector2 p, Vector2[] v) { float d = (p - v[0]).LengthSquared(), s = 1; for (int i = 0, j = v.Length - 1; i < v.Length; j = i++) { var e = v[j] - v[i]; var w = p - v[i]; var b = w - e * Mathf.Clamp(w.Dot(e) / e.LengthSquared(), 0, 1); d = MathF.Min(d, b.LengthSquared()); bool a = p.Y >= v[i].Y, c = p.Y < v[j].Y, f = e.X * w.Y > e.Y * w.X; if (a && c && f || !a && !c && !f) s = -s; } return s * MathF.Sqrt(d); }
    static float Seg(Vector2 p, Vector2 a, Vector2 b) { var d = b - a; return (p - a - d * Mathf.Clamp((p - a).Dot(d) / d.LengthSquared(), 0, 1)).Length(); }
    static readonly Vector2[] shard = { new(2.5f, 2.5f), new(24.5f, 13.5f), new(14.8f, 16.2f), new(10.6f, 25.5f) };
    static (ImageTexture, Vector2) Draw(CursorKind k, float sc) {
        int n = (int)MathF.Ceiling(40 * sc); var img = Image.CreateEmpty(n, n, false, Image.Format.Rgba8); bool cross = k is CursorKind.Aim or CursorKind.Cast or CursorKind.Place or CursorKind.Pan; var ctr = new Vector2(20, 20);
        var glaze = k switch { CursorKind.Attack or CursorKind.Aim => Palette.Enemy, CursorKind.Gather or CursorKind.Repair or CursorKind.Enter => Palette.Work, CursorKind.Cast => Palette.Cast, CursorKind.Blocked => new Color(.62f, .62f, .60f), CursorKind.Place or CursorKind.Pan => Palette.Own, _ => new Color(.62f, .84f, .72f) };
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) {
            var p = new Vector2((x + .5f) / sc, (y + .5f) / sc); float d = 99, inner = 99, badge = 99; Color fill = glaze;
            if (!cross) {
                d = Poly(p, shard) - 1.2f; float sheen = Mathf.Clamp(1 - (p - new Vector2(8, 8)).Length() / 16, 0, 1); fill = glaze.Lerp(new Color(.97f, 1f, .97f), .25f + .6f * sheen); inner = MathF.Abs(Seg(p, new(7.5f, 7.5f), new(12.8f, 16.5f))) - .45f;   // 一道冲线
                var c = new Vector2(28.5f, 28.5f); var q = p - c;
                badge = k switch {
                    CursorKind.Attack => MathF.Min(Seg(p, c + new Vector2(-5, 5), c + new Vector2(5, -5)), Seg(p, c + new Vector2(-5, -5), c + new Vector2(5, 5))) - 1.5f,
                    CursorKind.Gather => MathF.Max(q.Length() - 5.6f, -(q - new Vector2(0, -3.4f)).Length() + 3.4f),
                    CursorKind.Repair => MathF.Min(Seg(p, c + new Vector2(-5, 5), c + new Vector2(2, -2)) - 1.5f, (q - new Vector2(3.5f, -3.5f)).Length() - 3.2f),
                    CursorKind.Enter => MathF.Min(MathF.Min(Seg(p, c + new Vector2(-5, -1), c + new Vector2(0, 4)), Seg(p, c + new Vector2(5, -1), c + new Vector2(0, 4))), Seg(p, c + new Vector2(0, -6), c + new Vector2(0, 3))) - 1.5f,
                    CursorKind.Blocked => MathF.Min(MathF.Abs(q.Length() - 5) - 1.4f, Seg(p, c + new Vector2(-3.4f, -3.4f), c + new Vector2(3.4f, 3.4f)) - 1.4f), _ => 99 };
            } else {
                var q = p - ctr; float r = q.Length();
                if (k == CursorKind.Aim) { d = MathF.Abs(r - 11) - 1.2f; for (int i = 0; i < 4; i++) { var v = Vector2.Right.Rotated(i * Mathf.Pi / 2); d = MathF.Min(d, Poly(p, new[] { ctr + v * 4.5f, ctr + v * 13 + v.Orthogonal() * 3.2f, ctr + v * 13 - v.Orthogonal() * 3.2f }) - .4f); } d = MathF.Min(d, r - 1.4f); }
                else if (k == CursorKind.Cast) { d = MathF.Min(MathF.Abs(r - 10) - 1.2f, r - 1.7f); for (int i = 0; i < 3; i++) { var v = Vector2.Up.Rotated(i * Mathf.Tau / 3); d = MathF.Min(d, Seg(p, ctr + v * 10, ctr + v * 15.5f) - 1.5f); } }
                else if (k == CursorKind.Place) { d = 99; for (int i = 0; i < 4; i++) { var v = Vector2.Right.Rotated(i * Mathf.Pi / 2); d = MathF.Min(d, Seg(p, ctr + v * 4.5f, ctr + v * 11) - 1.4f); } d = MathF.Min(d, r - 1.5f); }
                else { d = r - 3f; for (int i = 0; i < 4; i++) { var v = Vector2.Right.Rotated(i * Mathf.Pi / 2); d = MathF.Min(d, Poly(p, new[] { ctr + v * 15, ctr + v * 9 + v.Orthogonal() * 4, ctr + v * 9 - v.Orthogonal() * 4 }) - .5f); } }
            }
            float A(float e) => Mathf.Clamp(.5f - e * sc, 0, 1); var dark = new Color(.06f, .07f, .07f); float body = A(d), outline = A(d - 1.6f) * .92f; var col = dark.Lerp(fill, body); if (inner < 50) col = col.Lerp(new Color(.85f, .66f, .25f), A(inner) * body);
            float ba = A(badge), bo = A(badge - 1.7f) * .92f; if (bo > 0) { col = col.Lerp(dark.Lerp(k == CursorKind.Blocked ? Palette.Bad : glaze.Lightened(.15f), ba), bo); outline = MathF.Max(outline, bo); }
            img.SetPixel(x, y, new Color(col, outline));
        }
        return (ImageTexture.CreateFromImage(img), (cross ? ctr : new Vector2(2, 2)) * sc);
    }
}
