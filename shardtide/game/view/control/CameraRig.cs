// 镜头。焦点是画面正中落在地面上的那一点；高度、俯角、朝向决定眼睛的位置。
// 凡是“以光标为中心”的动作（滚轮、捏合、中键拖动）都用同一个办法：记住光标下的地面点，每帧把它搬回光标下。
using System;
using Godot;
namespace Rts.View.Control;

/// 一帧画面的投影关系。自己算，不依赖 Camera3D，所以拾取与画面永远一致，也能脱离窗口测试。
public struct Lens {
    public Vector3 Eye, X, Y, Z; public Vector2 V; public float Tan, Aspect;
    public readonly Vector3 Ray(Vector2 s) => (X * ((2 * s.X / V.X - 1) * Tan * Aspect) + Y * ((1 - 2 * s.Y / V.Y) * Tan) - Z).Normalized();
    public readonly bool Project(Vector3 p, out Vector2 s, out float depth) {
        var d = p - Eye; depth = -d.Dot(Z); if (depth < 0.5f) { s = new(-9999, -9999); return false; }
        float k = V.Y * .5f / (Tan * depth); s = new(V.X * .5f + d.Dot(X) * k, V.Y * .5f - d.Dot(Y) * k); return true;
    }
    public readonly float PxPerM(float depth) => V.Y * .5f / (Tan * depth);
    public readonly Vector3 OnPlane(Vector2 s, float y) { var r = Ray(s); return Eye + r * ((y - Eye.Y) / Mathf.Min(r.Y, -1e-3f)); }
}
public readonly record struct CamView(Vector2 Focus, float Height, float Yaw);

public sealed partial class CameraRig : Node3D {
    public readonly Camera3D Cam = new() { Name = "Camera", Near = 1f, Far = 500f, KeepAspect = Camera3D.KeepAspectEnum.Height };
    public ControlSettings S; public ITerrainView T;
    public Rect2 Bounds;                       // 镜头可到的地图范围（米）
    public Vector4 UiMargins;                  // 界面挡住的比例：左、上、右、下。跳转时目标落在剩余画面的正中
    public Vector3 ShakeOffset;                // 给特效层用：只抖画面，不影响拾取
    public float PointPx = 1f;                 // 一个逻辑点等于多少像素（视网膜屏为 2）
    public Lens Lens;
    Vector2 focus, vel; float ground, logH, logGoal, yaw, yawGoal; bool anchored, held; Vector2 aScreen; Vector3 aWorld; Vector2 view = new(1280, 720);
    float spin;                                // 持续旋转，度每秒

    public Vector2 Focus => focus; public float Height => MathF.Exp(logH); public float HeightGoal => MathF.Exp(logGoal); public float Yaw => yaw; public Vector2 Velocity => vel;
    public CamView View => new(focus, HeightGoal, yawGoal);
    public float MetresPerPixel => 2 * Lens.Tan * Dist / view.Y;
    float Dist => Height / MathF.Sin(Mathf.DegToRad(S.PitchDeg));
    Vector2 FreeCentre => new(view.X * (UiMargins.X + 1 - UiMargins.Z) * .5f, view.Y * (UiMargins.Y + 1 - UiMargins.W) * .5f);

    public void Setup(ControlSettings s, ITerrainView t, Vector2 start) {
        S = s; T = t; if (Cam.GetParent() == null) AddChild(Cam); Cam.TopLevel = true; Cam.Fov = s.FovDeg; Cam.Current = true;
        if (Bounds.Size == default) Bounds = new(0, 0, t.Map.W, t.Map.H);
        logH = logGoal = MathF.Log(s.StartHeight); yaw = yawGoal = 0; focus = start; ground = Sample(); Compose(); JumpTo(start);
    }
    public float Surface(float x, float z) => MathF.Max(T.HeightAt(Mathf.Clamp(x, 0, T.Map.W - .01f), Mathf.Clamp(z, 0, T.Map.H - .01f)), T.Water);
    float Sample() {   // 取一小片的平均，走过坎子时镜头缓缓抬升而不是跳一下
        float r = Height * .1f, sum = Surface(focus.X, focus.Y) * 2; for (int i = 0; i < 8; i++) { float a = i * Mathf.Pi / 4, k = (i & 1) == 0 ? r : r * 1.8f; sum += Surface(focus.X + MathF.Cos(a) * k, focus.Y + MathF.Sin(a) * k); }
        return sum / 10;
    }
    void Compose() {
        var b = new Basis(Vector3.Up, yaw) * new Basis(Vector3.Right, -Mathf.DegToRad(S.PitchDeg)); float tan = MathF.Tan(Mathf.DegToRad(S.FovDeg) * .5f);
        Lens = new Lens { X = b.X, Y = b.Y, Z = b.Z, V = view, Tan = tan, Aspect = view.X / view.Y, Eye = new Vector3(focus.X, ground, focus.Y) + b.Z * Dist };
    }

    // ---- 动作
    int StepOf(float lh) => Mathf.RoundToInt((lh - MathF.Log(S.MinHeight)) / (MathF.Log(S.MaxHeight) - MathF.Log(S.MinHeight)) * (S.ZoomSteps - 1));
    public void ZoomSteps(int notches, Vector2 at) {
        float a = MathF.Log(S.MinHeight), b = MathF.Log(S.MaxHeight); int k = Mathf.Clamp(StepOf(logGoal) + notches, 0, S.ZoomSteps - 1);
        SetGoal(a + (b - a) * k / (S.ZoomSteps - 1), at);
    }
    public void ZoomBy(float factor, Vector2 at) { if (factor > .01f && float.IsFinite(factor)) SetGoal(logGoal + MathF.Log(factor), at); }
    void SetGoal(float g, Vector2 at) { logGoal = Mathf.Clamp(g, MathF.Log(S.MinHeight), MathF.Log(S.MaxHeight)); if (!held) Anchor(at); }
    void Anchor(Vector2 s) { anchored = true; aScreen = s; if (!GroundHit(s, out aWorld)) aWorld = Lens.OnPlane(s, ground); }
    public void Grab(Vector2 s) { held = true; vel = default; Anchor(s); }
    public void DragTo(Vector2 s) { if (!held) return; if (S.InvertMiddleDrag) { var a = Lens.OnPlane(aScreen, aWorld.Y); var b = Lens.OnPlane(s, aWorld.Y); aWorld += (b - a) * 2 ; } aScreen = s; }
    public void Drop() { held = anchored = false; }
    /// 触控板双指滑动：delta 以逻辑点计，内容跟着手指走。
    public void Slide(Vector2 deltaPoints, Vector2 at) {
        if (held) return; anchored = false; var d = deltaPoints * PointPx * S.TrackpadPan * S.ScrollSpeed; var a = Lens.OnPlane(at, ground); var b = Lens.OnPlane(at + d, ground);
        focus += new Vector2(b.X - a.X, b.Z - a.Z); Clamp(); Compose();
    }
    public void RotateStep(int dir) => yawGoal = MathF.Round((yawGoal + dir * Mathf.Pi / 4) / (Mathf.Pi / 4)) * (Mathf.Pi / 4);
    public void RotateBy(float rad) { yawGoal += rad; }
    public void Spin(float degPerSec) => spin = degPerSec;
    public void ResetView() { yawGoal = MathF.Round(yaw / Mathf.Tau) * Mathf.Tau; SetGoal(MathF.Log(S.StartHeight), FreeCentre); }

    /// 瞬间到位，不做飞行动画。p 会出现在没有被界面挡住的画面正中。
    public void JumpTo(Vector2 p) {
        vel = default; anchored = false; focus = p; float g = Surface(p.X, p.Y); ground = g;
        for (int i = 0; i < 3; i++) { Compose(); var h = Lens.OnPlane(FreeCentre, g); focus += p - new Vector2(h.X, h.Z); ground = Sample(); }
        Clamp(); Compose(); if (held) Anchor(aScreen);
    }
    public void JumpTo(CamView v) { yaw = yawGoal = v.Yaw; logH = logGoal = MathF.Log(Mathf.Clamp(v.Height, S.MinHeight, S.MaxHeight)); vel = default; anchored = false; focus = v.Focus; ground = Sample(); Clamp(); Compose(); }

    void Clamp() {   // 任何朝向下，地图的四角都能进入画面，且不会被底部界面压住；再往外就停
        float k = .62f, hw = Dist * Lens.Tan * Lens.Aspect, hh = Dist * Lens.Tan / MathF.Sin(Mathf.DegToRad(S.PitchDeg));
        float l = hw * k * (1 - 2 * UiMargins.X), r = hw * k * (1 - 2 * UiMargins.Z), t = hh * k * (1 - 2 * UiMargins.Y), b = hh * k * (1 - 2 * UiMargins.W), c = MathF.Cos(yaw), s = MathF.Sin(yaw);
        bool side = MathF.Abs(s) > MathF.Abs(c); float ix = side ? MathF.Min(t, b) : MathF.Min(l, r), iz = side ? MathF.Min(l, r) : MathF.Min(t, b), f = 1;
        for (int q = 0; q < 4; q++) { float x = (q & 1) == 0 ? ix : -ix, z = (q & 2) == 0 ? iz : -iz, u = x * c - z * s, v = x * s + z * c; f = MathF.Min(f, MathF.Min(u > 0 ? r / u : l / MathF.Max(-u, 1e-4f), v > 0 ? b / v : t / MathF.Max(-v, 1e-4f))); }
        ix = MathF.Min(ix * f, Bounds.Size.X * .5f); iz = MathF.Min(iz * f, Bounds.Size.Y * .5f);
        focus = new(Mathf.Clamp(focus.X, Bounds.Position.X + ix, Bounds.End.X - ix), Mathf.Clamp(focus.Y, Bounds.Position.Y + iz, Bounds.End.Y - iz));
    }

    /// dir：屏幕方向的平移意图（x 向右，y 向下），长度不超过一。dt 是真实时间，不随游戏速度变化。
    public void Tick(float dt, Vector2 dir, Vector2 viewport) {
        if (viewport.X > 1 && viewport.Y > 1) view = viewport;
        dt = Mathf.Min(dt, .1f); if (dir.LengthSquared() > 1) dir = dir.Normalized();
        float ez = 1 - MathF.Exp(-dt / (S.ZoomTime * .28f)), er = 1 - MathF.Exp(-dt / (S.RotateTime * .28f));
        logH = MathF.Abs(logGoal - logH) < 1e-3f ? logGoal : Mathf.Lerp(logH, logGoal, ez);
        yawGoal += Mathf.DegToRad(spin) * dt; yaw = MathF.Abs(yawGoal - yaw) < 1e-4f ? yawGoal : Mathf.Lerp(yaw, yawGoal, er);
        Lens.V = view; float full = S.ScreensPerSecond * S.ScrollSpeed * 2 * Dist * MathF.Tan(Mathf.DegToRad(S.FovDeg) * .5f) * view.X / view.Y;
        var want = held ? default : dir * full; float maxDv = full * dt / MathF.Max(.001f, want == default ? S.StopTime : S.AccelTime); var before = vel;
        vel = vel.MoveToward(want, maxDv); if (want == default && held) vel = default;
        var mid = (before + vel) * .5f;
        if (mid != default) { if (!held) anchored = false; float c = MathF.Cos(yaw), s = MathF.Sin(yaw); focus += new Vector2(mid.X * c + mid.Y * s, -mid.X * s + mid.Y * c) * dt; }
        ground = Mathf.Lerp(ground, Sample(), 1 - MathF.Exp(-dt / .22f)); Compose();
        if (anchored) {
            var h = Lens.OnPlane(aScreen, aWorld.Y); focus += new Vector2(aWorld.X - h.X, aWorld.Z - h.Z); var u = focus; Clamp(); Compose();
            if (held && u.DistanceSquaredTo(focus) > 1e-6f) { h = Lens.OnPlane(aScreen, aWorld.Y); aWorld = new(h.X, aWorld.Y, h.Z); }   // 撞到边界时重新抓一把，往回拖立刻有反应
            if (!held && logH == logGoal) anchored = false;
        } else { var u = focus; Clamp(); if (u != focus) { if (u.X != focus.X && yaw == 0) vel.X = 0; if (u.Y != focus.Y && yaw == 0) vel.Y = 0; } Compose(); }
        float clear = Surface(Lens.Eye.X, Lens.Eye.Z) + 4; if (Lens.Eye.Y < clear) Lens.Eye.Y = clear;
        Cam.Fov = S.FovDeg; Cam.GlobalTransform = new Transform3D(new Basis(Lens.X, Lens.Y, Lens.Z), Lens.Eye + ShakeOffset);
    }

    /// 光标射线与看得见的表面（地面或水面）的交点。结果收在地图之内。
    public bool GroundHit(Vector2 s, out Vector3 p) {
        var o = Lens.Eye; var r = Lens.Ray(s); if (r.Y > -.05f) { p = default; return false; }
        const float top = 14f; float t = MathF.Max(0, (top - o.Y) / r.Y), step = .6f / MathF.Max(.2f, MathF.Sqrt(r.X * r.X + r.Z * r.Z)), prev = t; bool hit = false;
        for (int i = 0; i < 160; i++, prev = t, t += step) { var q = o + r * t; if (q.Y <= Surface(q.X, q.Z)) { hit = true; break; } if (q.Y < -8) break; }
        if (hit) for (int i = 0; i < 9; i++) { float m = (prev + t) * .5f; var q = o + r * m; if (q.Y <= Surface(q.X, q.Z)) t = m; else prev = m; }
        p = o + r * t; p.X = Mathf.Clamp(p.X, 0, T.Map.W - .01f); p.Z = Mathf.Clamp(p.Z, 0, T.Map.H - .01f); p.Y = Surface(p.X, p.Z); return hit;
    }
    /// 画面四角落在地面上的位置，小地图画视野框用。
    public void GroundQuad(Span<Vector2> four) { for (int i = 0; i < 4; i++) { var h = Lens.OnPlane(new Vector2(i is 1 or 2 ? view.X : 0, i >= 2 ? view.Y : 0), ground); four[i] = new(h.X, h.Z); } }
}
