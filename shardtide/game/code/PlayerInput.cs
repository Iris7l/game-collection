// 玩家的手：鼠标、触控板、键盘。选择、右键智能命令、拖线布阵、编队、镜头；并画出命令标记、路线、建造预览。
using System; using System.Collections.Generic; using System.Linq; using Godot; using Rts.View.Control; using Rts.View.Units;
using CP = Rts.View.Control.Palette; using Order = Rts.View.Control.Order;
namespace Rts.Game;

public sealed partial class PlayerInput : Node {
    public readonly GameWorld G; public readonly ControlSettings S; public readonly Keymap Keys = new(); public readonly Selection Sel; public readonly Commander Cmd; public readonly CameraRig Rig; public readonly GroundFx Gfx; public readonly Overlay Over; public readonly Cursors Cur; public readonly VoiceGate Voice; readonly ScreenIndex index = new(); readonly MatchView V; readonly UnitRenderer R;
    public Func<Vector2, bool> OverUi = _ => false; public Func<Vector2, bool, bool, bool> UiClick; public Func<bool> Escape; public Action Menu, TogglePause; public Action<int> SpeedStep; public Func<Vector2?> LastAlert = () => null; public bool Enabled = true; public float Pt = 1;
    Vector2 mouse, down, rdown; bool seen, l, r, boxing, mid, lining, ctrlClick; double now, lastClick = -9, lastGroup = -9; int lastGroupId = -1, hover; Vector2 lastClickAt; Mods lm; readonly List<int> tmp = new(); readonly HashSet<int> shown = new(); readonly bool[] held = new bool[(int)GameAction.Count]; Vector2 lineA; readonly CamView?[] marksV = new CamView?[4]; int idleAt;
    struct Mk { public MarkStyle S; public Vector3 P; public float R, T, Life; public Color C; } readonly List<Mk> mk = new(); readonly List<TrailPoint> pend = new();
    public PlayerInput(GameWorld g, MatchView v, ControlSettings s, CameraRig rig, Overlay over) {
        G = g; V = v; R = v.R; S = s; Rig = rig; Over = over; Name = "PlayerInput"; Sel = new Selection(g); Cmd = new Commander(g, g, Sel, s, Keys); Cur = new Cursors(1); Voice = new VoiceGate(s); Gfx = new GroundFx(); AddChild(Gfx); Gfx.Setup(g); Gfx.PlanMesh = t => v.Lib.Has(g.TypeOf(t).Id) ? v.Lib[v.Lib.Get(g.TypeOf(t).Id)].Still() : null; Gfx.GhostFactory = t => Gfx.PlanMesh(t) is { } gm ? new MeshInstance3D { Mesh = gm } : null;
        Cmd.Notice += t => { over.Note(t); Voice.Tap(ClickSound.Error); }; g.Rejected += t => { over.Note(t); Voice.Tap(ClickSound.Error); };
        Cmd.Marked += (k, p, t, q, want) => { var st = k switch { OrderKind.AttackTarget => MarkStyle.Attack, OrderKind.AttackMove or OrderKind.Patrol => MarkStyle.AttackMove, OrderKind.Gather or OrderKind.Repair or OrderKind.Build or OrderKind.Rally or OrderKind.ReturnCargo => MarkStyle.Work, _ => MarkStyle.Move }; if (k is OrderKind.Stop or OrderKind.Hold or OrderKind.Retreat or OrderKind.Scatter or OrderKind.Build) return; float rad = 1; int h = t != 0 ? v.HandleOf(t) : -1; if (h >= 0 && g.TryGet(t, out var e)) { rad = MathF.Max(.8f, e.Radius * 1.2f); R.Pulse(h); } mk.Add(new Mk { S = st, P = new(p.X, 0, p.Y), R = rad, Life = .55f, C = CP.Of(k) }); if (want is { } w) mk.Add(new Mk { S = MarkStyle.Blocked, P = new(w.X, 0, w.Y), R = 1, Life = .7f, C = CP.Bad }); };
        Cmd.Issued += o => { if (o.Kind is OrderKind.Produce or OrderKind.CancelProduce) { Voice.Tap(ClickSound.Order); return; } var cue = o.Kind switch { OrderKind.AttackTarget or OrderKind.AttackMove => VoiceCue.Attack, OrderKind.Gather or OrderKind.Build or OrderKind.Repair => VoiceCue.Work, OrderKind.Retreat => VoiceCue.Retreat, OrderKind.Ability => VoiceCue.Ability, _ => VoiceCue.Move }; Voice.Say(cue, o.Units[0], o.Point, now); Voice.Tap(cue == VoiceCue.Attack ? ClickSound.Attack : o.Kind == OrderKind.Build ? ClickSound.Place : ClickSound.Order); };
        Sel.Changed += () => { if (Sel.Count > 0 && Sel.Own) Voice.Say(Sel.AnyUnits ? VoiceCue.Select : VoiceCue.SelectBuilding, Sel.Ids[0], default, now); };
    }
    /// 打开菜单或切到别的软件时，松手的消息收不到，所以在这里全部放开。
    public void Release() { Array.Clear(held); l = r = boxing = lining = ctrlClick = false; if (mid) { mid = false; Rig.Drop(); } Rig.Spin(0); }
    Mods M(InputEventWithModifiers e) => Keys.ModsOf(e); bool Shift(Mods m) => (m & Mods.Shift) != 0;
    bool GroundAt(Vector2 s, out Vector2 g) { bool ok = Rig.GroundHit(s, out var p); g = new(p.X, p.Z); return ok; }

    public bool Handle(InputEvent ev) {
        if (!Enabled) return false; switch (ev) {
            case InputEventMouseMotion mm: mouse = mm.Position; seen = true; if (mid) Rig.DragTo(mouse); if (l && !boxing && Cmd.Mode == TargetMode.None && mouse.DistanceTo(down) > S.DragPixels * Pt) boxing = true; if (r && !lining && Sel.AnyUnits && Sel.Own && mouse.DistanceTo(rdown) > S.FormationPixels * Pt) lining = true; return false;
            case InputEventPanGesture pg: if (OverUi(pg.Position)) return true; if (S.TrackpadPans && !pg.IsCommandOrControlPressed()) Rig.Slide(-pg.Delta * 14, pg.Position); else Rig.ZoomBy(MathF.Exp(pg.Delta.Y * .06f * S.TrackpadZoom), pg.Position); return true;
            case InputEventMagnifyGesture mg: Rig.ZoomBy(1 / MathF.Max(.2f, mg.Factor), mg.Position); return true;
            case InputEventMouseButton b: return Button(b);
            case InputEventKey k: return KeyEv(k);
        } return false;
    }
    bool Button(InputEventMouseButton b) {
        mouse = b.Position; var m = M(b); bool right = b.ButtonIndex == MouseButton.Right || b.ButtonIndex == MouseButton.Left && (Keys.Mac && Input.IsKeyPressed(Key.Ctrl) || ctrlClick && !b.Pressed);
        if (b.ButtonIndex is MouseButton.WheelUp or MouseButton.WheelDown) { if (b.Pressed && !OverUi(mouse)) Rig.ZoomSteps(b.ButtonIndex == MouseButton.WheelUp ? -1 : 1, mouse); return true; }
        if (b.ButtonIndex == MouseButton.Middle) { mid = b.Pressed; if (mid) Rig.Grab(mouse); else Rig.Drop(); return true; }
        if (right) {
            ctrlClick = b.ButtonIndex == MouseButton.Left && b.Pressed; if (b.Pressed) { if (OverUi(mouse)) { UiClick?.Invoke(mouse, true, Shift(m)); return true; } if (Cmd.Cancel()) { Voice.Tap(ClickSound.Cancel); return true; } if (!GroundAt(mouse, out var g)) return true; r = true; lining = false; rdown = mouse; lineA = g; Cmd.SmartClick(PickAt(mouse), g, m); }
            else { if (r && lining && GroundAt(mouse, out var g)) Cmd.CommitFormation(lineA, g, false, m); r = lining = false; } return true;
        }
        if (b.ButtonIndex != MouseButton.Left) return false;
        if (b.Pressed) {
            lm = m; if (OverUi(mouse)) { UiClick?.Invoke(mouse, false, Shift(m)); return true; }
            down = mouse; if (Cmd.Mode != TargetMode.None) { GroundAt(mouse, out lineA); if (Cmd.Mode == TargetMode.Build && Cmd.Bld.Line || Cmd.Mode == TargetMode.AttackMove) { l = true; boxing = false; return true; } GroundAt(mouse, out var g); Cmd.TargetClick(PickAt(mouse), g, m); return true; } l = true; boxing = false; return true;
        }
        if (!l) return true; l = false; if (Cmd.Mode != TargetMode.None) { GroundAt(mouse, out var g); if (Cmd.Mode == TargetMode.AttackMove && mouse.DistanceTo(down) > S.FormationPixels * Pt) { Cmd.CommitFormation(lineA, g, true, m); if (!Shift(m)) Cmd.Cancel(); } else Cmd.TargetClick(PickAt(mouse), g, m, Cmd.Mode == TargetMode.Build ? lineA : null); return true; }
        if (boxing) { boxing = false; var rc = new Rect2(down, Vector2.Zero).Expand(mouse); index.Box(rc, tmp, S.BoxPrefersArmy != ((m & Mods.Alt) != 0)); if (tmp.Count > 0) { if (Shift(m)) Sel.Add(tmp); else Sel.Set(tmp); } else if (!Shift(m) && S.ClearOnEmptyClick) Sel.Clear(); return true; }
        int id = PickAt(mouse, true); if (id == 0) { if (S.ClearOnEmptyClick) Sel.Clear(); return true; } bool dbl = now - lastClick < S.DoubleTime && mouse.DistanceTo(lastClickAt) < 8 * Pt; lastClick = now; lastClickAt = mouse; if (!G.TryGet(id, out var e)) return true;
        if ((dbl || (m & Mods.Primary) != 0) && e.Rel == Relation.Own) { index.SameType(e.Type, tmp); if (Shift(m)) Sel.Add(tmp); else Sel.Set(tmp); } else if (Shift(m)) Sel.Toggle(id); else Sel.Set(new[] { id }); return true;
    }
    int PickAt(Vector2 s, bool own = false) => index.Pick(s, own ? Relation.Own : Cmd.Mode is TargetMode.AttackMove or TargetMode.Ability || Sel.Own && Sel.AnyArmy ? Relation.Enemy : null);
    bool KeyEv(InputEventKey k) {
        var key = Keymap.KeyOf(k); var m = M(k); if (!k.Pressed) { for (int i = 0; i < held.Length; i++) if (held[i] && (Keys.Get((GameAction)i).Key == key || Keys.Get((GameAction)i, 1).Key == key)) held[i] = false; return false; } if (k.Echo) return true;
        if (key >= Key.Key0 && key <= Key.Key9) { int g = key == Key.Key0 ? 9 : (int)(key - Key.Key1); if ((m & Mods.Primary) != 0 || (m & Mods.Control) != 0) { Sel.Store(g); Voice.Tap(ClickSound.Group); } else if ((m & Mods.Alt) != 0) Sel.Steal(g); else if (Shift(m)) { Sel.Append(g); Voice.Tap(ClickSound.Group); } else if (Sel.Recall(g)) { if (lastGroupId == g && now - lastGroup < S.DoubleTime + .1) Rig.JumpTo(Sel.Centre(Sel.Ids)); lastGroupId = g; lastGroup = now; } return true; }
        if (!Keys.TryMatch(key, m, out var a) && !Keys.TryMatch(key, m & ~Mods.Shift, out a)) return false; if (Keymap.IsSlot(a)) { Cmd.Activate((int)a, m, true); return true; } if (Keymap.IsHold(a)) { held[(int)a] = true; return true; }
        switch (a) {
            case GameAction.NextSubgroup: Sel.Cycle(1); break; case GameAction.PrevSubgroup: Sel.Cycle(-1); break; case GameAction.TogglePause: TogglePause?.Invoke(); break; case GameAction.Slower: SpeedStep?.Invoke(-1); break; case GameAction.Faster: SpeedStep?.Invoke(1); break;
            case GameAction.IdleWorker: IdleWorker(); break; case GameAction.AllIdleWorkers: Pick(e => e.Is(EntFlags.Worker) && e.Is(EntFlags.Idle)); break; case GameAction.SelectArmy: AllArmy(); break; case GameAction.AllWorkers: AllWorkers(); break; case GameAction.Sheet: Sheet?.Invoke(); break; case GameAction.SelectArmyOnScreen: index.OnScreen(f => (f & (EntFlags.Army | EntFlags.Support)) != 0, tmp); if (tmp.Count > 0) Sel.Set(tmp); break;
            case GameAction.SelectMain: Pick(e => e.Is(EntFlags.Main)); if (Sel.Count > 0) Rig.JumpTo(Sel.Centre(Sel.Ids)); break; case GameAction.SelectProduction: Pick(e => e.Is(EntFlags.Production) && !e.Is(EntFlags.Main) && !e.Is(EntFlags.UnderConstruction)); break; case GameAction.JumpToAlert: if (LastAlert() is { } p) Rig.JumpTo(p); break;
            case GameAction.ResetView: Rig.ResetView(); break; case GameAction.ZoomIn: Rig.ZoomSteps(-1, mouse); break; case GameAction.ZoomOut: Rig.ZoomSteps(1, mouse); break; case GameAction.Cancel: if (Escape?.Invoke() != true && !Cmd.Cancel()) Menu?.Invoke(); break;
            case >= GameAction.Mark1 and <= GameAction.Mark4: if (marksV[a - GameAction.Mark1] is { } v) Rig.JumpTo(v); break; case >= GameAction.SetMark1 and <= GameAction.SetMark4: marksV[a - GameAction.SetMark1] = Rig.View; break;
        } return true;
    }
    void Pick(Func<EntityView, bool> f) { tmp.Clear(); foreach (ref readonly var e in G.Entities) if (e.Rel == Relation.Own && f(e)) tmp.Add(e.Id); if (tmp.Count > 0) Sel.Set(tmp); }
    public void AllWorkers() => Pick(e => e.Is(EntFlags.Worker)); public void AllArmy() => Pick(e => e.Is(EntFlags.Army) || e.Is(EntFlags.Support)); public Action Sheet; public Vector2 GroundUnder { get { GroundAt(mouse, out var q); return q; } }
    public void IdleWorker() { tmp.Clear(); foreach (ref readonly var e in G.Entities) if (e.Rel == Relation.Own && e.Is(EntFlags.Worker) && e.Is(EntFlags.Idle)) tmp.Add(e.Id); if (tmp.Count == 0) return; tmp.Sort(); int id = tmp[idleAt++ % tmp.Count]; Sel.Set(new[] { id }); if (S.JumpToIdleWorker && G.TryGet(id, out var w)) Rig.JumpTo(w.Ground); }

    public void Tick(double t, float dt, Vector2 vp) {
        now = t; bool ui = OverUi(mouse); var dir = Vector2.Zero; if (held[(int)GameAction.PanLeft]) dir.X--; if (held[(int)GameAction.PanRight]) dir.X++; if (held[(int)GameAction.PanUp]) dir.Y--; if (held[(int)GameAction.PanDown]) dir.Y++;
        if (S.EdgeScroll && seen && Enabled && !boxing && !mid && DisplayServer.WindowIsFocused()) { float e = S.EdgeBand * Pt; if (mouse.X <= e) dir.X--; if (mouse.X >= vp.X - e) dir.X++; if (mouse.Y <= e) dir.Y--; if (mouse.Y >= vp.Y - e) dir.Y++; } Rig.Spin(held[(int)GameAction.RotateLeft] ? 90 : held[(int)GameAction.RotateRight] ? -90 : 0); Rig.PointPx = Pt; if (!Enabled) dir = default; Rig.Tick(dt, dir, vp);
        Sel.Purge(); Cmd.Tick(t); index.Rebuild(G.Entities, Rig.Lens, S.PickSlop * Pt); hover = ui || !Enabled ? 0 : index.Pick(mouse, Cmd.Mode is TargetMode.AttackMove ? Relation.Enemy : null); GroundAt(mouse, out var g);
        foreach (int id in shown) R.SetSelected(V.HandleOf(id), Sel.Has(id)); shown.Clear(); foreach (int id in Sel.Ids) { R.SetSelected(V.HandleOf(id), true); shown.Add(id); } if (lastHover != hover) { if (lastHover != 0) R.SetHover(V.HandleOf(lastHover), false); if (hover != 0) R.SetHover(V.HandleOf(hover), true); lastHover = hover; }
        Cur.Show(ui || !Enabled ? CursorKind.Normal : mid ? CursorKind.Pan : Cmd.Hover(hover, g));
        // 标记、路线、预览
        for (int i = mk.Count - 1; i >= 0; i--) { var q = mk[i]; q.T += dt; if (q.T >= q.Life) { mk.RemoveAt(i); continue; } mk[i] = q; Gfx.Mark(q.S, q.P, q.R, q.C, 1, q.T / q.Life); }
        if (Sel.Own && Sel.Count > 0 && Sel.Count <= 60) { int k = 0; foreach (int id in Sel.Ids) { if (k++ > 24) break; if (!G.TryGet(id, out var e)) continue; if (e.Is(EntFlags.Building)) { int s = G.W.Slot(id); if (s >= 0 && G.W.P[s].HasRally != 0) { var p = G.W.P[s].Rally; Gfx.Route(e.Ground, new(p.X, p.Y), CP.Work, .7f, 1.6f, 0); Gfx.Mark(MarkStyle.Node, new(p.X, 0, p.Y), .16f, CP.Work, .9f); } if (G.TypeOf(e.Type).Range > 0) Gfx.Range(e.Ground, G.TypeOf(e.Type).Range + e.Radius, CP.Cast, .5f); continue; } var tr = Cmd.Trail(id); var a = e.Ground; float acc = 0; foreach (var q in tr) { Gfx.Route(a, q.Point, CP.Of(q.Kind), tr.Count > 1 || Input.IsKeyPressed(Key.Shift) ? .75f : .32f, 1.4f, acc); acc += a.DistanceTo(q.Point); Gfx.Mark(MarkStyle.Node, new(q.Point.X, 0, q.Point.Y), .12f, CP.Of(q.Kind), .8f); a = q.Point; } } }
        pend.Clear(); G.PendingBuilds(pend); foreach (var q in pend) { var b = G.BuildOf(q.BuildType); if (b != null) { Gfx.Building(q.Cell, b.Size, 0, CP.Work, .55f, .3f); Gfx.Plan(b, q.Cell, V.BuildYAt(q.Cell.X, q.Cell.Y, b.Size.X, b.Size.Y), CP.Own, now); } } Gfx.EndPlans();
        V.T.HideBuild(); Over.Tip = null; if (Cmd.Mode == TargetMode.Build && !ui) { var b = Cmd.Bld; Cmd.Place.Evaluate(G, b, l && b.Line ? lineA : g, g, Cmd.Unsent, now); foreach (var (c, st) in Cmd.Place.Cells) Gfx.Cell(c, st == CellState.Ok ? MarkStyle.CellOk : st == CellState.Flood ? MarkStyle.CellFlood : MarkStyle.CellBad, st == CellState.Ok ? CP.Own : st == CellState.Flood ? CP.Work : CP.Bad, .9f); var o = Cmd.Place.Origin; Gfx.Ghost(b, o, V.BuildYAt(o.X, o.Y, b.Size.X, b.Size.Y), Cmd.Place.Ok ? CP.Own : CP.Bad, now); if (b.Range > 0) Gfx.Range(new(o.X + b.Size.X * .5f, o.Y + b.Size.Y * .5f), b.Range, CP.Cast, .6f); Over.Tip = Cmd.Place.Reason; Over.TipBad = !Cmd.Place.Ok; Over.TipAt = mouse; } else Gfx.Ghost(null, default, 0, default, 0);
        if (Cmd.Mode == TargetMode.Ability && !ui) { var ab = Cmd.Aim; if (Cmd.NearestCaster(ab, g, out var c)) { Gfx.Range(c.Ground, ab.Range + c.Radius, CP.Cast, .7f); if (ab.ConeDeg > 0) { var d = g - c.Ground; Gfx.Cone(c.Ground, ab.Range, Mathf.DegToRad(ab.ConeDeg * .5f), MathF.Atan2(d.Y, d.X), CP.Cast, .8f); } if (ab.Radius > 0) Gfx.Blast(g, ab.Radius, CP.Cast, .7f); } }
        if (r && lining && GroundAt(mouse, out var ge) && Cmd.PreviewFormation(lineA, ge)) for (int i = 0; i < Cmd.Form.Slots.Length; i++) Gfx.Mark(MarkStyle.Slot, new(Cmd.Form.Slots[i].X, 0, Cmd.Form.Slots[i].Y), .42f, CP.Own, .9f, 1, 0, -Cmd.Form.Facing);
        Gfx.Flush(now, G.Water, Rig.MetresPerPixel); Over.Box = boxing ? new Rect2(down, Vector2.Zero).Expand(mouse) : null; if (boxing) { index.Box(Over.Box.Value, tmp, S.BoxPrefersArmy); Over.BoxCount = tmp.Count; } Over.Tick(t, dt);
    }
    public bool ScreenOf(int id, out Vector2 p) => index.ScreenOf(id, out p); public int PickNow(Vector2 s, bool own = false) => PickAt(s, own);
    int lastHover; public int Hovered => hover; public Vector2 Mouse => mouse;
}
