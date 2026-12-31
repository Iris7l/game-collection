using System; using System.Collections.Generic; using System.Diagnostics; using Godot;
namespace Rts.View.Units;

public struct ShatterEvent { public string Model; public bool Building; public Transform3D Xform; public float Row; public int Team; public Color TeamColor; public Vector3 Velocity, HitDir; public float Force, GroundY, Heat, Seed; public int Gild; }
/// Module 42 implements this. Without one, the built-in sherds are used.
public interface IShatterSink { void Shatter(in ShatterEvent e); }
public enum EmitterKind { Smoke, Flame, BattleSmoke }
public struct Emitter { public Vector3 Pos; public EmitterKind Kind; public float Radius, Intensity; public int Handle, Index; }

public sealed class UnitRendererSettings {
    public float Lod0Pixels = 120, Lod1Pixels = 46;              // model height on screen, in pixels, above which LOD 0 / LOD 1 is used
    public float BlendSeconds = .14f, AttackBlendSeconds = .07f, StepSeconds = .05f, FlashSeconds = .16f;
    public float IconFadeStart = 66, IconFadeEnd = 86, IconPixels = 26;  // camera distance in metres
    public float MarkOpacity = .30f;                              // ring under units that are not selected
    public bool AlwaysShowBars = false, BuiltInPlumes = true, BuiltInShards = true, Shadows = true; public float ShadowMaxDistance = 140;
    public int LocalTeam = 0; public Func<int, int, bool> Hostile = (a, b) => a != b;
}

/// Draws every unit and building. Simulation side: BeginTick, then SetState for each unit, 20 times a second. Render side: Render once per frame.
public sealed partial class UnitRenderer : Node3D {
    struct Inst {
        public bool Alive, Snap, OneOn, OneRev, Sel, Hover, Align, Moving, NoWalk; public byte Team, Gild, Lod, AuxKind; public ushort Gen; public int Model;
        public Vector3 P0, P1, Nrm, Pos; public float F0, F1, Fac, Radius, Scale, Seed, Rate;
        public int Idle, Walk, Attack, Cur, Prev; public float CurT, PrevT, Blend, BlendDur; public float OneT, OneHit, OneTotal; public int OneClip;
        public float Pitch, PitchV, Roll, RollV, Squash, SquashV, Spd, SpdPrev, Omega;
        public float Hp, Trail, TrailHold, HpMax, Heat, Wet, Build, Aux, Flash, Vis, VisTo, SelA, Pulse, Yaw, YawTo, Activity, Row; public string Variant;
    }
    Inst[] A = new Inst[256]; int top; readonly Stack<int> free = new(); readonly UnitMeshLibrary lib; public readonly UnitRendererSettings Settings; readonly List<Batch[]> batches = new(); readonly List<Batch> shadows = new();
    readonly Color[] team = { new(.941f, .541f, .114f), new(.122f, .498f, .769f), new(.80f, .22f, .30f), new(.55f, .36f, .72f), new(.93f, .80f, .30f), new(.25f, .62f, .55f), new(.88f, .88f, .84f), new(.35f, .35f, .38f) };
    public readonly Overlays Marks; public readonly Plumes Smoke; public readonly Sherds Shards; public IShatterSink ShatterSink; public Action<IReadOnlyList<Emitter>> EmitterSink; public Action<int, string, Vector3> ClipEvent;
    readonly List<Emitter> emit = new(); float now; readonly Stopwatch sw = new(); int serial;
    public double LastCpuMs { get; private set; } public int Drawn { get; private set; } public int BatchesUsed { get; private set; } public long Triangles { get; private set; } public int Alive => top - free.Count; public float Time => now;

    public UnitRenderer(UnitMeshLibrary library, UnitRendererSettings settings = null) { lib = library; Settings = settings ?? new(); Name = "UnitRenderer"; Marks = new Overlays(this, lib); Smoke = new Plumes(this, lib); Shards = new Sherds(this, lib); PushTeams(); }
    public Color TeamColor(int t) => team[t & 7];
    public void SetTeamColor(int t, Color c) { team[t & 7] = c; PushTeams(); }
    Vector4[] TeamLinear() { var v = new Vector4[8]; for (int i = 0; i < 8; i++) { var c = team[i].SrgbToLinear(); v[i] = new(c.R, c.G, c.B, 1); } return v; }
    void PushTeams() { var v = TeamLinear(); foreach (var m in lib.Models) m.Material.SetShaderParameter("team_colors", v); Shards.Material.SetShaderParameter("team_colors", v); }

    // ---------- life cycle ----------
    static int Slot(int h) => h & 0xffff;
    bool Ok(int h) { int i = Slot(h); return h >= 0 && i < top && A[i].Alive && A[i].Gen == (h >> 16); }
    /// Returns a handle. radius = simulation radius (ring size). facing in radians as in the simulation (0 = +X, towards +Y of the map).
    public int Spawn(string model, int team, Vector3 pos, float facing, float radius, float hpMax = 100, float scale = 1f, bool alignToGround = false) {
        int mi = lib.Get(model); while (batches.Count <= mi) { batches.Add(null); shadows.Add(null); }
        if (batches[mi] == null) { var md = lib[mi]; md.Material.SetShaderParameter("team_colors", TeamLinear()); batches[mi] = new[] { new Batch(this, md.Lod[0], md.Material), new Batch(this, md.Lod[1], md.Material), new Batch(this, md.Lod[2], md.Material) }; shadows[mi] = new Batch(this, md.Lod[1], md.ShadowMaterial, true); }
        int i = free.Count > 0 ? free.Pop() : top++; if (i == A.Length) Array.Resize(ref A, A.Length * 2); if (i > 0xfffe) throw new InvalidOperationException("too many units");
        ushort g = (ushort)((A[i].Gen + 1) & 0x7fff); uint r = (uint)(++serial * 2654435761); float seed = (r >> 24) / 255f; var m = lib[mi];
        A[i] = new Inst { Alive = true, Gen = g, Model = mi, Team = (byte)(team & 7), P0 = pos, P1 = pos, Pos = pos, Nrm = Vector3.Up, F0 = facing, F1 = facing, Fac = facing, Radius = radius, Scale = scale, Seed = seed, Rate = .95f + .1f * ((r >> 12 & 255) / 255f), Hp = 1, Trail = 1, HpMax = hpMax, Build = 1, Aux = -1, Vis = 1, VisTo = 1, Align = alignToGround, Lod = 1, Prev = -1, OneClip = -1 };
        ref var u = ref A[i]; ResolveStance(ref u, null, null, null); u.Cur = u.Idle; u.CurT = seed * m.Clips[u.Idle].Seconds; return i | g << 16;
    }
    public void Despawn(int h) { if (!Ok(h)) return; int i = Slot(h); A[i].Alive = false; free.Push(i); }
    /// Removes the unit and hands its exact pose to the shatter sink.
    public void Kill(int h, Vector3 hitDir, float force = 1f) {
        if (!Ok(h)) return; ref var u = ref A[Slot(h)]; var m = lib[u.Model]; var vel = (u.P1 - u.P0) / Settings.StepSeconds;
        var e = new ShatterEvent { Model = m.Id, Building = m.Building, Xform = new Transform3D(BasisOf(ref u), u.Pos), Row = u.Row, Team = u.Team, TeamColor = team[u.Team], Velocity = vel, HitDir = hitDir, Force = force, GroundY = u.Pos.Y, Heat = u.Heat, Seed = u.Seed, Gild = u.Gild };
        if (u.Vis > .02f) { if (ShatterSink != null) ShatterSink.Shatter(e); else if (Settings.BuiltInShards) Shards.Burst(m, e, u.Scale, now); } Despawn(h);
    }

    // ---------- simulation side ----------
    /// Call once at the start of every simulation step, before SetState: the last state becomes the interpolation origin.
    public void BeginTick() { for (int i = 0; i < top; i++) { ref var u = ref A[i]; if (!u.Alive) continue; u.P0 = u.P1; u.F0 = u.F1; } }
    public void SetState(int h, Vector3 pos, float facing) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; u.P1 = pos; u.F1 = facing; if (u.P0.DistanceSquaredTo(pos) > 16) { u.P0 = pos; u.F0 = facing; } }
    public void SetGround(int h, Vector3 normal) { if (Ok(h)) A[Slot(h)].Nrm = normal; }
    public void SetHealth(int h, float hp01) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; hp01 = Math.Clamp(hp01, 0, 1); if (hp01 < u.Hp) u.TrailHold = .35f; u.Hp = hp01; if (u.Trail < hp01) u.Trail = hp01; }
    public void SetGild(int h, int marks) { if (Ok(h)) A[Slot(h)].Gild = (byte)Math.Clamp(marks, 0, 3); }
    public void SetHeat(int h, float v) { if (Ok(h)) A[Slot(h)].Heat = Math.Clamp(v, 0, 1); }
    public void SetWet(int h, float v) { if (Ok(h)) A[Slot(h)].Wet = Math.Clamp(v, 0, 1); }
    /// Construction 0..1. The building grows from the ground and is fired from below.
    public void SetBuild(int h, float v) { if (Ok(h)) A[Slot(h)].Build = Math.Clamp(v, 0, 1); }
    /// Second bar: production, deploy, capture or remaining kiln heat. value < 0 hides it.
    public void SetSecondBar(int h, float value, bool heat = false) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; u.Aux = value; u.AuxKind = (byte)(heat ? 1 : 0); }
    /// Fog of war: units dissolve in and out instead of popping.
    public void SetVisible(int h, bool v, bool instant = false) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; u.VisTo = v ? 1 : 0; if (instant) u.Vis = u.VisTo; }
    /// 0..1: how hard the chimney smokes (items in the kiln / 5).
    public void SetActivity(int h, float v) { if (Ok(h)) A[Slot(h)].Activity = Math.Clamp(v, 0, 1); }
    public void SetTeam(int h, int t) { if (Ok(h)) A[Slot(h)].Team = (byte)(t & 7); }
    public void SetModel(int h, string model) { if (!Ok(h)) return; ref var o = ref A[Slot(h)]; int keep = Spawn(model, o.Team, o.P1, o.F1, o.Radius, o.HpMax, o.Scale, o.Align); ref var a = ref A[Slot(h)]; ref var b = ref A[Slot(keep)]; (a.Model, a.Idle, a.Walk, a.Attack, a.Cur, a.CurT, a.Prev, a.OneOn) = (b.Model, b.Idle, b.Walk, b.Attack, b.Cur, b.CurT, -1, false); Despawn(keep); }

    // ---------- animation ----------
    int Resolve(UnitModel m, string v, params string[] names) { foreach (var n in names) { if (n == null) continue; int i = v != null ? m.Find(n + v) : -1; if (i < 0) i = m.Find(n); if (i >= 0) return i; } return 0; }
    void ResolveStance(ref Inst u, string idle, string walk, string attack) { var m = lib[u.Model]; u.Idle = Resolve(m, u.Variant, idle, "idle"); u.Walk = Resolve(m, u.Variant, walk, "walk", "idle"); u.Attack = Resolve(m, u.Variant, attack, "attack"); u.NoWalk = m.Building || m.Find("walk") < 0; }
    /// Which loops play by default: ("work", null) while digging, ("carry_idle", "carry") with a load, ("deployed_idle", null, "deployed_attack") for a deployed gun. null = standard clip.
    public void SetStance(int h, string idle = null, string walk = null, string attack = null) { if (Ok(h)) ResolveStance(ref A[Slot(h)], idle, walk, attack); }
    /// Suffix looked up first, e.g. "_float" while a building rides the tide.
    public void SetVariant(int h, string suffix) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; if (u.Variant == suffix) return; u.Variant = suffix; ResolveStance(ref u, null, null, null); }
    /// One-shot. If hitAfter >= 0, the clip's "hit" event lands exactly then; the rest is stretched to end at total.
    public void Play(int h, string clip, float hitAfter = -1, float total = -1, bool reverse = false) {
        if (!Ok(h)) return; ref var u = ref A[Slot(h)]; var m = lib[u.Model]; int c = clip == null ? u.Attack : Resolve(m, u.Variant, clip); if (clip != null && m.Find(clip) < 0) return;
        ref var k = ref m.Clips[c]; Switch(ref u, c, Settings.AttackBlendSeconds); u.OneOn = true; u.OneClip = c; u.OneRev = reverse; u.OneT = 0; u.OneTotal = total > 0 ? total : k.Seconds; u.OneHit = hitAfter >= 0 && k.Hit > 0 ? hitAfter : -1; u.CurT = reverse ? k.Seconds : 0;
    }
    /// Attack with the weapon's wind-up and back-swing taken from units.json, so the visible blow and the damage coincide.
    public void Attack(int h, float windup, float backswing) => Play(h, null, windup, windup + MathF.Max(backswing, .12f));
    /// Orders interrupt back-swings at once.
    public void Cancel(int h) { if (Ok(h)) { ref var u = ref A[Slot(h)]; if (u.OneOn) { u.OneOn = false; Switch(ref u, u.Moving ? u.Walk : u.Idle, .10f); } } }
    /// Hit reaction: white glaze flash, a stagger away from the blow, a short ceramic squash.
    public void Hit(int h, Vector3 dir, float strength = 1f) { if (!Ok(h)) return; ref var u = ref A[Slot(h)]; u.Flash = MathF.Max(u.Flash, Math.Clamp(.10f + 46f * strength / MathF.Max(40, u.HpMax), .10f, .62f)); if (lib[u.Model].Building) return; float c = MathF.Cos(u.Fac), s = MathF.Sin(u.Fac), k = 2.6f * strength / MathF.Max(.6f, u.Radius * 1.6f); u.PitchV += (dir.X * c + dir.Z * s) * k; u.RollV += (-dir.X * s + dir.Z * c) * k; u.SquashV -= 1.1f * k; }
    public void Bounce(int h, float v) { if (Ok(h)) A[Slot(h)].SquashV += v; }
    /// Head turns first (order acknowledged), the body follows from the simulation. radians, relative to the body.
    public void LookAt(int h, float yaw) { if (Ok(h)) A[Slot(h)].YawTo = Math.Clamp(yaw, -1.2f, 1.2f); }
    static void Switch(ref Inst u, int clip, float sec) { if (u.Cur != clip || u.OneOn) { if (u.Prev < 0 || u.Blend / MathF.Max(u.BlendDur, 1e-3f) < .5f) { u.Prev = u.Cur; u.PrevT = u.CurT; } u.Blend = u.BlendDur = sec; } u.Cur = clip; }

    // ---------- selection ----------
    public void SetSelected(int h, bool v) { if (Ok(h)) { ref var u = ref A[Slot(h)]; if (v && !u.Sel) u.Pulse = 1; u.Sel = v; } }
    public void SetHover(int h, bool v) { if (Ok(h)) A[Slot(h)].Hover = v; }
    /// Ring ripple: order acknowledged or attack target confirmed.
    public void Pulse(int h) { if (Ok(h)) A[Slot(h)].Pulse = 1; }
    public Vector3 PositionOf(int h) => Ok(h) ? A[Slot(h)].Pos : Vector3.Zero;
    public bool IsAlive(int h) => Ok(h);
    public Vector3 AnchorOf(int h, string kind, int index = 0) { if (!Ok(h)) return Vector3.Zero; ref var u = ref A[Slot(h)]; var m = lib[u.Model]; if (!m.Anchors.TryGetValue(kind, out var L) || L.Length == 0) return u.Pos + Vector3.Up * m.Height * u.Scale * .6f; return u.Pos + BasisOf(ref u) * m.AnchorAt(L[index % L.Length], u.Row); }
    /// Nearest unit under a ray (upright capsule test with a generous 15 % margin).
    public int Pick(Vector3 from, Vector3 dir, Func<int, bool> filter = null) {
        int best = -1; float bt = 1e9f; for (int i = 0; i < top; i++) { ref var u = ref A[i]; if (!u.Alive || u.Vis < .5f) continue; var m = lib[u.Model]; float r = MathF.Max(u.Radius, .35f) * 1.15f, H = m.Height * u.Scale; var w = from - u.Pos; float a = dir.X * dir.X + dir.Z * dir.Z, b = w.X * dir.X + w.Z * dir.Z, c = w.X * w.X + w.Z * w.Z - r * r, D = b * b - a * c; if (D < 0 || a < 1e-9f) continue; float q = MathF.Sqrt(D), t0 = (-b - q) / a, t1 = (-b + q) / a, y0 = w.Y + dir.Y * t0, y1 = w.Y + dir.Y * t1; if (MathF.Max(y0, y1) < 0 || MathF.Min(y0, y1) > H * 1.08f) continue; int h = i | u.Gen << 16; if (t0 < bt && t1 > 0 && (filter == null || filter(h))) { bt = t0; best = h; } } return best; }
    public int CountTeam(int t) { int n = 0; for (int i = 0; i < top; i++) if (A[i].Alive && A[i].Team == t) n++; return n; }

    // ---------- frame ----------
    static float Ang(float a) { a %= MathF.Tau; return a > MathF.PI ? a - MathF.Tau : a < -MathF.PI ? a + MathF.Tau : a; }
    static Basis BasisOf(ref Inst u) {
        float c = MathF.Cos(u.Fac), s = MathF.Sin(u.Fac); var fwd = new Vector3(c, 0, s); var side = new Vector3(-s, 0, c); var up = Vector3.Up; if (u.Align) up = (Vector3.Up * .25f + u.Nrm * .75f).Normalized();
        up = (up + fwd * u.Pitch + side * u.Roll).Normalized(); fwd = (fwd - up * fwd.Dot(up)).Normalized(); side = fwd.Cross(up); float w = u.Scale * (1 - u.Squash * .5f); return new Basis(fwd * w, up * (u.Scale * (1 + u.Squash)), side * w); }
    static float ClipTime(in Clip k, ref Inst u) { float e = MathF.Min(u.OneT, u.OneTotal), t; if (u.OneHit < 0) t = e / u.OneTotal * k.Seconds; else if (e < u.OneHit) t = e / MathF.Max(u.OneHit, .001f) * k.Hit; else t = k.Hit + (e - u.OneHit) / MathF.Max(u.OneTotal - u.OneHit, .001f) * (k.Seconds - k.Hit); return u.OneRev ? k.Seconds - t : t; }
    static float RowOf(in Clip k, float t) { float f = t * k.Fps; if (k.Loop) { f %= k.Frames; if (f < 0) f += k.Frames; } else f = Math.Clamp(f, 0, k.Frames); return k.Start + f; }
    void Events(int i, in Clip k, float a, float b) { if (k.Events.Count == 0 || ClipEvent == null) return; float L = k.Seconds; foreach (var e in k.Events) if (k.Loop ? MathF.Floor((b - e.Value) / L) > MathF.Floor((a - e.Value) / L) : a < e.Value && b >= e.Value) ClipEvent(i | A[i].Gen << 16, e.Key, A[i].Pos); }

    /// alpha = fraction of the current simulation step already elapsed (0..1); dt = game-time seconds since the last frame (0 while paused).
    public void Render(Camera3D cam, float alpha, float dt, Vector2? viewport = null) {
        sw.Restart(); now += dt; dt = MathF.Min(dt, .1f); lib.FlushIcons(); foreach (var b in batches) if (b != null) { b[0].Begin(); b[1].Begin(); b[2].Begin(); } foreach (var b in shadows) b?.Begin(); Marks.Begin(now); emit.Clear(); Drawn = 0; Triangles = 0;
        var vp = viewport ?? cam.GetViewport().GetVisibleRect().Size; var ct = cam.GlobalTransform; var inv = ct.AffineInverse(); float ty = MathF.Tan(Mathf.DegToRad(cam.Fov) * .5f), tx = ty * vp.X / vp.Y; if (cam.KeepAspect == Camera3D.KeepAspectEnum.Width) { tx = ty; ty = tx * vp.Y / vp.X; } float cx = 1 / MathF.Sqrt(1 + tx * tx), cy = 1 / MathF.Sqrt(1 + ty * ty), P = vp.Y * .5f / ty; float step = 1 / Settings.StepSeconds;
        for (int i = 0; i < top; i++) {
            ref var u = ref A[i]; if (!u.Alive) continue; var m = lib[u.Model];
            // state: interpolation between the last two simulation steps
            u.Pos = u.P0.Lerp(u.P1, alpha); float df = Ang(u.F1 - u.F0); float fac = u.F0 + df * alpha; float turn = dt > 0 ? Ang(fac - u.Fac) / dt : 0; u.Fac = fac;
            if (dt > 0) {
                var mv = u.P1 - u.P0; float raw = MathF.Sqrt(mv.X * mv.X + mv.Z * mv.Z) * step; u.Spd += (raw - u.Spd) * MathF.Min(1, dt * 22);
                if (!m.Building) {   // body springs: leans into starts, rocks once on stopping, banks in turns
                    float acc = Math.Clamp((u.Spd - u.SpdPrev) / dt, -40, 40); u.SpdPrev = u.Spd; float k = u.Radius > .7f ? .45f : 1f, w = 15f * (u.Radius > .7f ? .6f : 1f), z = .38f; float back = MathF.Cos(u.Fac) * mv.X + MathF.Sin(u.Fac) * mv.Z < 0 ? -1 : 1;
                    float tp = Math.Clamp(acc * .0065f * back, -.16f, .16f) * k + u.Spd * .006f * back * k, tr = Math.Clamp(-turn * u.Spd * .012f, -.16f, .16f) * k; int sub = dt > .02f ? 1 + (int)(dt / .02f) : 1; float q = dt / sub;
                    for (int s = 0; s < sub; s++) { u.PitchV += ((tp - u.Pitch) * w * w - 2 * z * w * u.PitchV) * q; u.Pitch += u.PitchV * q; u.RollV += ((tr - u.Roll) * w * w - 2 * z * w * u.RollV) * q; u.Roll += u.RollV * q; u.SquashV += (-u.Squash * 900 - 14 * u.SquashV) * q; u.Squash += u.SquashV * q; }
                    u.Squash = Math.Clamp(u.Squash, -.18f, .18f); }
                u.Flash = MathF.Max(0, u.Flash - dt / Settings.FlashSeconds); u.Pulse = MathF.Max(0, u.Pulse - dt / .32f); u.Vis += Math.Clamp(u.VisTo - u.Vis, -dt * 5, dt * 5); u.SelA += Math.Clamp((u.Sel ? 1 : 0) - u.SelA, -dt * 10, dt * 14); u.Yaw += (u.YawTo - u.Yaw) * MathF.Min(1, dt * 14);
                if (u.TrailHold > 0) u.TrailHold -= dt; else if (u.Trail > u.Hp) u.Trail = MathF.Max(u.Hp, u.Trail - dt * .9f);
                // animation
                bool mvg = u.Moving ? u.Spd > .10f : u.Spd > .28f; bool was = u.Moving; u.Moving = mvg && !u.NoWalk;
                if (u.OneOn) { ref readonly var k = ref m.Clips[u.OneClip]; float t0 = u.CurT; u.OneT += dt; u.CurT = ClipTime(k, ref u); if (!u.OneRev) Events(i, k, t0, u.CurT); if (u.OneT >= u.OneTotal) { int nx = u.Moving ? u.Walk : u.Idle; Switch(ref u, nx, Settings.BlendSeconds); u.OneOn = false; u.CurT = u.Seed * .3f; } }
                else { int want = u.Moving ? u.Walk : u.Idle; if (want != u.Cur) { Switch(ref u, want, Settings.BlendSeconds); u.CurT = u.Seed * (u.Moving ? .3f : m.Clips[want].Seconds); }
                    ref readonly var k = ref m.Clips[u.Cur]; float rate = u.Moving && m.WalkSpeed > .2f ? Math.Clamp(u.Spd / (m.WalkSpeed * u.Scale), .35f, 2.4f) : u.Moving ? 1 : u.Rate; float t0 = u.CurT; u.CurT += dt * rate; Events(i, k, t0, u.CurT); if (u.CurT > 600) u.CurT -= MathF.Floor(u.CurT / k.Seconds) * k.Seconds; }
                if (u.Blend > 0) { u.Blend -= dt; if (u.Prev >= 0 && m.Clips[u.Prev].Loop) u.PrevT += dt; if (u.Blend <= 0) { u.Prev = -1; u.Blend = 0; } }
            }
            u.Row = RowOf(m.Clips[u.Cur], u.CurT); if (u.Vis < .01f) continue;
            // culling and level of detail
            float H = m.Height * u.Scale, R = m.Bound * u.Scale; var c = inv * (u.Pos + Vector3.Up * H * .5f); float z1 = -c.Z; float ox = (MathF.Abs(c.X) - z1 * tx) * cx, oy = (MathF.Abs(c.Y) - z1 * ty) * cy; if (z1 < -R || ox > R + H * 2 || oy > R + H * 2) continue;
            bool see = ox <= R && oy <= R; float dist = MathF.Max(z1, .5f), px = H * P / dist; float l0 = Settings.Lod0Pixels, l1 = Settings.Lod1Pixels; int lod = u.Lod == 0 ? (px < l0 * .92f ? 1 : 0) : u.Lod == 1 ? (px > l0 * 1.05f ? 0 : px < l1 * .92f ? 2 : 1) : (px > l0 * 1.05f ? 0 : px > l1 * 1.05f ? 1 : 2); u.Lod = (byte)lod;
            var B = BasisOf(ref u); float bl = u.Prev >= 0 && u.BlendDur > 0 ? u.Blend / u.BlendDur : 0; bl = bl * bl * (3 - 2 * bl); float rb = u.Prev >= 0 ? RowOf(m.Clips[u.Prev], u.PrevT) : u.Row;
            int zp = (int)(bl * 127 + .5f) | (int)(Math.Clamp(u.Flash, 0, 1) * 31 + .5f) << 7 | (int)(u.Heat * 31 + .5f) << 12 | (int)(u.Wet * 31 + .5f) << 17, wp = (int)(u.Hp * 255 + .5f) | u.Team << 8 | u.Gild << 11 | (int)(u.Seed * 255) << 13;
            if (see) { Fill(batches[u.Model][lod].Next(), B, u.Pos, u.Build, u.Yaw, u.Hover ? 1f : u.SelA * .30f, u.Vis, u.Row, rb, zp, wp); Drawn++; Triangles += m.Tris[lod]; }
            if (Settings.Shadows && dist < Settings.ShadowMaxDistance && u.Vis > .5f) { if (shadows[u.Model].Count == 0) shadows[u.Model].Mesh = m.Lod[px > l1 ? 1 : 2]; Fill(shadows[u.Model].Next(), B, u.Pos, u.Build, 0, 0, 1, u.Row, rb, zp, wp); }
            if (see) Marks.Unit(m, u.Pos, H, u.Radius, u.Team, Settings.Hostile(Settings.LocalTeam, u.Team), u.Hp, u.Trail, u.HpMax, u.Gild, u.Aux, u.AuxKind == 1, u.SelA, u.Hover, u.Pulse, u.Vis, u.Build, dist, team[u.Team], Settings);
            if (m.Building || u.Activity > 0) Emit(i, ref u, m, B);
        }
        BatchesUsed = 0; foreach (var b in batches) if (b != null) for (int l = 0; l < 3; l++) { b[l].End(); if (b[l].Count > 0) BatchesUsed++; } foreach (var b in shadows) { b?.End(); if (b?.Count > 0) BatchesUsed++; }
        Marks.End(); if (EmitterSink != null) EmitterSink(emit); Smoke.Draw(Settings.BuiltInPlumes && EmitterSink == null ? emit : null, now, ct.Origin); Shards.Tick(now); LastCpuMs = sw.Elapsed.TotalMilliseconds;
    }
    static void Fill(Span<float> b, in Basis B, Vector3 p, float c0, float c1, float c2, float c3, float k0, float k1, int k2, int k3) { b[0] = B.X.X; b[1] = B.Y.X; b[2] = B.Z.X; b[3] = p.X; b[4] = B.X.Y; b[5] = B.Y.Y; b[6] = B.Z.Y; b[7] = p.Y; b[8] = B.X.Z; b[9] = B.Y.Z; b[10] = B.Z.Z; b[11] = p.Z; b[12] = c0; b[13] = c1; b[14] = c2; b[15] = c3; b[16] = k0; b[17] = k1; b[18] = k2; b[19] = k3; }
    void Emit(int i, ref Inst u, UnitModel m, in Basis B) {
        int h = i | u.Gen << 16; void Add(ref Inst v, in Basis b, Anchor a, EmitterKind k, float r, float s, int n) => emit.Add(new Emitter { Pos = v.Pos + b * m.AnchorAt(a, v.Row), Kind = k, Radius = r * v.Scale, Intensity = s, Handle = h, Index = n });
        if (u.Build < 1) return; if (u.Activity > .01f && m.Anchors.TryGetValue("smoke", out var S)) for (int k = 0; k < S.Length; k++) Add(ref u, B, S[k], EmitterKind.Smoke, m.Building ? .34f : .16f, u.Activity, k);
        if (m.Building && u.Hp < .66f && m.Anchors.TryGetValue("damage", out var D)) { float s = Math.Clamp((.66f - u.Hp) / .55f, 0, 1); int n = Math.Clamp(1 + (int)(s * D.Length), 1, D.Length); for (int k = 0; k < n; k++) { Add(ref u, B, D[k], EmitterKind.BattleSmoke, .42f, .35f + .65f * s, 16 + k); if (u.Hp < .42f && k < n - 1 | n == 1) Add(ref u, B, D[k], EmitterKind.Flame, .34f, .4f + .6f * s, 32 + k); } }
    }
}
