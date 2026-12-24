class_name Game extends Node3D
## 总流程：标题 → 信件 → 建造 → 发动 → 结算；战役、远行、沙盒共用。
var w: World; var s: Stage; var desk: Desk; var b: Builder; var goals: Goals; var m: Machine; var ui; var cam: Camera3D; var post: ShaderMaterial; var pilot: Pilot
var mode := "title"; var state := "title"; var lid := ""; var fail_t := -1.0; var win_t := -1.0; var launched := []; var launch_time := 0.0; var demo := false; var result := {}
var yaw := .5; var pitch := .5; var dist := 26.0; var tgt := Vector3.ZERO; var yaw_ := .5; var pitch_ := .5; var dist_ := 26.0; var tgt_ := Vector3.ZERO; var shake := 0.0; var stop_t := 0.0; var slow := false; var drag := 0; var moved := 0.0; var follow := true; var flash := 0.0
var wave_i := 0; var exp_ := {}; var sbox := {spawn = "", theme = "grass", hand = null, hd = 0.0}; var no_ui := false; var last_msg := ""
func _ready() -> void:
	randomize(); process_mode = PROCESS_MODE_ALWAYS; cam = Camera3D.new(); cam.fov = 38; cam.far = 700; cam.near = .3; add_child(cam); cam.current = true
	var pl := CanvasLayer.new(); pl.layer = 0; add_child(pl); var r := ColorRect.new(); r.set_anchors_preset(Control.PRESET_FULL_RECT); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; post = ShaderMaterial.new(); post.shader = load("res://src/post.gdshader"); r.material = post; pl.add_child(r)
	b = Builder.new(); b.cam = cam; add_child(b); b.visible = false
	b.changed.connect(_on_changed)
	if not no_ui:
		ui = load("res://src/ui.gd").new(); ui.g = self; add_child(ui); apply_quality(); title()
func apply_quality() -> void:
	var q := int(Save.d.set.q); var vp := get_viewport(); vp.msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X][q]; vp.scaling_3d_scale = [.7, 1.0, 1.0][q]; post.set_shader_parameter("amount", [0.0, .8, 1.0][q])
	if desk: desk.sun.shadow_enabled = q > 0; if desk.env: desk.env.ssao_enabled = q > 1 and not OS.has_feature("web")

# ---------- 场景装卸 ----------
func clear() -> void:
	if m: m.dispose(); m = null
	Sfx.stop_loops(); Engine.time_scale = 1.0; slow = false; pilot = null; sbox.hand = null
	if w: w.running = false; w.queue_free(); w = null; s = null
func open(make: Callable, bg := "", night := false) -> void: ## make(stage) 负责搭关卡
	clear(); w = World.new(); add_child(w); s = Stage.new(); s.w = w; w.stage = s; w.add_child(s); make.call(s); s.finish(); night = s.get_meta("night", false)
	if desk: desk.queue_free()
	desk = Desk.new(); add_child(desk); desk.setup(s.size, s.theme, "night" if night else (bg if bg != "" else Desk.BG[s.theme]), night); apply_quality() if not no_ui else null
	var figs := []; for f in w.figures: figs.append([f, f.kind])
	s.set_meta("figs", figs); goals = Goals.new(); goals.setup(w, s); w.fx.cam = cam; w.big_impact.connect(_impact); w.figure_down.connect(func(_f): if randf() < .3: Sfx.play("pop", -10, randf_range(.9, 1.3)))
	for k in s.structs:
		var bd = s.structs[k].body
		if bd.has_meta("walk"): _walk(bd, bd.get_meta("walk"))
	wave_i = 0; fail_t = -1; win_t = -1; b.stage = s
func _walk(bd: Assembly, d: Dictionary) -> void:
	var n0 := 0; for c in bd.chunks: n0 += int(c.anchored)
	bd.set_meta("n", bd.chunks.size()); bd.freeze_mode = RigidBody3D.FREEZE_MODE_KINEMATIC; var st := {t = 0.0, n = n0, y = bd.position.y, foot = 0.0}
	bd.mover = func(x: Assembly, dt: float):
		var n := 0; for c in x.chunks: n += int(c.anchored)
		if n < st.n * .55 or x.chunks.size() < x.get_meta("n") * .55:
			x.mover = null
			for c in x.chunks:
				c.anchored = false
				if c.tag != "": continue
				c.hp *= .35 ## 倒下时外壳已经震松
				if d.has("stomp") and randf() < .5: w.hurt(c, 60, c.pos(), Vector3.ZERO, true)
			_impact(x.global_position, 90); Sfx.at("creak", x.global_position, 4, .7); w.resplit(x)
			if d.has("stomp"): _bare(w)
			return
		st.t += dt; st.foot += dt; var k: float = float(n) / st.n
		if x.global_position.z < d.to: x.global_position += d.dir * d.v * k * dt * (1.0 + .8 * sin(st.t * 3.0))
		x.global_position.y = st.y + absf(sin(st.t * 1.5)) * .16 + s.height(x.global_position.x, x.global_position.z) - s.height(x.global_position.x, -20.0); x.rotation.z = sin(st.t * 1.5) * .025
		if st.foot > 2.09: st.foot = 0; Sfx.at("wood_hit2", x.global_position, 2, .5); w.fx.puff(x.global_position, 5, 1.0); shake = maxf(shake, .12)
		for c in x.chunks: w.vis_set(c, x.global_transform)
func _bare(ww: World) -> void: ## 巨人倒地后胸甲震裂，露出发条心
	for i in 4:
		var t0 := ww.time; while is_instance_valid(ww) and ww.running and ww.time < t0 + 2.2: await get_tree().physics_frame
		if not is_instance_valid(ww) or not ww.running or ww != w: return
		for h in goals.find("心"):
			for bd in ww.bodies.duplicate(): for c in bd.chunks.duplicate(): if c.tag == "" and bd.team == "world" and c.pos().distance_to(h.pos()) < 2.3: ww.hurt(c, 99, h.pos(), Vector3.UP, true)
			ww.fx.sparks(h.pos(), 24, Color(1, .8, .35), 8)
		Sfx.play("ding", -4, .9 - i * .15)
	for h in goals.find("心"): ww.hurt(h, 999, h.pos(), Vector3.UP, true) ## 倒下以后，发条自己慢慢走完
func _impact(p: Vector3, k: float) -> void:
	var d := cam.global_position.distance_to(p); shake = minf(.9, shake + clampf(k / 420.0, 0, .55) * clampf(34.0 / maxf(d, 8), .3, 1.4))
	if k > 110 and stop_t <= 0 and state == "sim" and not no_ui: stop_t = .05

# ---------- 模式 ----------
func title() -> void:
	mode = "title"; state = "title"; open(func(x): Levels.build("g5", x)); b.visible = false; Sfx.music("bgm_build"); cam_to(Vector3(0, 3, 0), .55, .36, 46); demo = true
	var q := Sketch.of("g5"); launched = q.bp; m = Machine.create(w, q.bp, _xf(q.bp)); pilot = Pilot.new(q.script, self); w.running = true; ui.show_title()
func _xf(bp: Array) -> Transform3D: b.bp = bp.duplicate(true); return b.launch_xf()
func play_level(id: String, letter := true) -> void:
	mode = "camp"; lid = id; demo = false; _open_level(); var d := Levels.info(id); b.allowed = Levels.unlocked_parts(id); b.inv = null; b.cap = d.get("cap", 0)
	b.reset(Save.d.bp.get(id, [Blueprint.entry("core", Vector3i.ZERO)]) if Save.d.bp.has(id) else starter(id)); b.cur = b.allowed[0]; b.spin = 0; to_build(); Sfx.music("bgm_letter" if letter else "bgm_build")
	if ui and letter: ui.show_letter(id)
func starter(id: String) -> Array: return Sketch.of("g1").bp if id == "g1" else [Blueprint.entry("core", Vector3i.ZERO)]
func _open_level() -> void:
	match mode:
		"camp": var ch: int = Levels.info(lid).ch; open(func(x): Levels.build(lid, x), "sea" if ch == 1 else "")
		"exp": open(func(x): Levels.expedition(int(exp_.seed), int(exp_.depth), x))
		"box": open(func(x): Levels.sandbox(sbox.theme, x))
func to_build() -> void:
	state = "build"; b.visible = true; b.enabled = true; b.rebuild(true); follow = true; demo = false
	cam_home(); if ui: ui.show_build()
func cam_home() -> void: var c := s.start; cam_to(Vector3(c.x + .4, b.position.y - .9, c.z + .5), .62, .5, 16.0) ## 让出下方托盘的位置
func overview() -> void: cam_to(Vector3(0, 2, -2), .5, .62, s.size.y * 1.05 + 8); 
func problem() -> String:
	if b.bp.size() < 2: return "机关还只有一颗发条心，先给它添些零件吧。"
	if not Blueprint.solve(b.bp).orphans.is_empty(): return "有部件没有连上车身，标成红色了。"
	return ""
func launch(script = null) -> void:
	if state != "build": return
	var p := problem()
	if p != "":
		if ui: ui.toast(p)
		return
	if script == null: remember()
	launched = b.bp.duplicate(true); var xf := b.launch_xf(); b.visible = false; b.enabled = false; m = Machine.create(w, launched, xf, buffs()); state = "sim"; demo = script != null
	if script != null: pilot = Pilot.new(script, self)
	for bd in w.bodies: if bd.has_meta("cargo"): bd.transform = Transform3D(Basis.IDENTITY, m.core_pos() + Vector3.UP * 1.04)
	w.running = true; w.time = 0; fail_t = -1; win_t = -1; Save.d.tot.launch += 1; Sfx.play("windup"); Sfx.music("bgm_siege"); follow = true; tgt_ = m.core_pos(); dist_ = maxf(dist_, 21); pitch_ = clampf(pitch_, .3, .8)
	for k in s.get_meta("fire", []): var n := 0; for c in s.structs[k].chunks: n += 1; if n % 3 == 0: w.ignite(c, 2.0)
	if ui: ui.show_sim()
func remember() -> void:
	if mode == "camp": Save.d.bp[lid] = b.bp.duplicate(true)
	elif mode == "box": Save.d.bp["box"] = b.bp.duplicate(true)
	elif mode == "exp" and exp_: exp_.bp = b.bp.duplicate(true); Save.d.exp.run = exp_
	Save.save()
func back_to_build() -> void:
	var y := yaw_; var bp := b.bp.duplicate(true); Save.d.tot.broken += w.stats.broken; _open_level(); b.bp = bp; Sfx.music("bgm_build"); Sfx.play("ratchet", -6); to_build(); yaw_ = y; yaw = y
func buffs() -> Dictionary:
	var o := {}
	if mode == "exp": for c in exp_.get("charms", []): var q: Array = CHARMS[c]; o[q[2]] = o.get(q[2], 1.0) * q[3]
	return o

# ---------- 远行 ----------
const CHARMS := {oil = ["鲸油壶", "轮子、转盘和螺旋桨的力气增加两成", "power", 1.2], pouch = ["大弹药袋", "铜炮和连弩多带五成弹药", "ammo", 1.5], powder = ["硝石粉", "火药弹威力增加四成", "boom", 1.4], varnish = ["老漆", "所有部件更结实三成", "hp", 1.3], edge = ["磨刀石", "撞锤、铁矛和铁块的冲击增加三成", "hit", 1.3], tip = ["黄铜弹头", "炮弹和弩箭伤害增加三成", "cannon", 1.3], coal = ["焦炭", "喷火筒点火更快", "fire", 1.5]}
const PACK := {wheel = 2, bigwheel = 2, cannon = 1, repeater = 1, bomb = 2, flamer = 1, iron = 3, wood = 8, frame = 6, prop = 2, gyro = 1, balloon = 2, ram = 1, spike = 2, saw = 1, rotor = 1, chain = 4, weight = 1, rocket = 2, plank = 6, hinge = 1, piston = 1, spring = 2, beam = 3, wing = 2, bellows = 1, grabber = 1, decoupler = 1, wedge = 1}
func exp_start(daily := false) -> void:
	var sd := randi() % 1000000
	if daily: var d := Time.get_date_dict_from_system(); sd = d.year * 10000 + d.month * 100 + d.day
	exp_ = {seed = sd, depth = 0, lives = 3, daily = daily, charms = [], inv = {wood = 16, plank = 6, wheel = 4, beam = 2, ram = 1, cannon = 1, bomb = 2, iron = 2}, bp = null, broken = 0}; Save.d.exp.run = exp_; Save.save(); exp_enter()
func exp_enter() -> void:
	mode = "exp"; _open_level(); b.allowed = Db.order.filter(func(i): return exp_.inv.get(i, 0) > 0); b.inv = exp_.inv; b.cap = 0; b.reset(exp_.bp if exp_.bp else Sketch.of("g1").bp); b.cur = b.allowed[0] if b.allowed else ""; to_build(); Sfx.music("bgm_build"); if ui: ui.exp_intro()
func exp_rewards() -> Array: ## 三只木箱
	var r := RandomNumberGenerator.new(); r.seed = hash([exp_.seed, exp_.depth, "r"]); var out := []; var ks := PACK.keys(); var left := CHARMS.keys().filter(func(c): return not c in exp_.charms)
	for i in 3:
		var o := {parts = {}, charm = ""}
		if i == 2 and left and (int(exp_.depth) % 2 == 1): o.charm = left[r.randi() % left.size()]
		for j in (1 if o.charm != "" else 2 + int(int(exp_.depth) > 5)): var k: String = ks[r.randi() % ks.size()]; o.parts[k] = o.parts.get(k, 0) + PACK[k]
		out.append(o)
	return out
func exp_take(o: Dictionary) -> void:
	for k in o.parts: exp_.inv[k] = int(exp_.inv.get(k, 0)) + o.parts[k]
	if o.charm != "": exp_.charms.append(o.charm)
	exp_.depth += 1; if int(exp_.depth) % 6 == 0: exp_.lives = mini(5, int(exp_.lives) + 1)
	Save.d.exp.best = maxi(int(Save.d.exp.best), int(exp_.depth)); Save.d.exp.run = exp_; Save.save(); Sfx.play("coin"); exp_enter()

# ---------- 沙盒 ----------
func sandbox(theme := "grass") -> void:
	mode = "box"; sbox.theme = theme; demo = false; _open_level(); b.allowed = Db.order.duplicate(); b.inv = null; b.cap = 0; b.reset(Save.d.bp.get("box", Sketch.of("g1").bp)); b.cur = "wood"; to_build(); Sfx.music("bgm_build")
	if ui: ui.toast("沙盒里没有目标，也没有造价限制。发动之后可以在右侧摆放建筑和小人。")
func ground_hit(p: Vector2, mask := Db.L.GROUND) -> Dictionary:
	var o := cam.project_ray_origin(p); return get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(o, o + cam.project_ray_normal(p) * 400, mask))
func _box_click(p: Vector2) -> void:
	if sbox.spawn == "": 
		var h := ground_hit(p, Db.L.WORLD | Db.L.FIGURE | Db.L.MACHINE | Db.L.GROUND)
		if h and h.collider is RigidBody3D and not h.collider.freeze: sbox.hand = h.collider; sbox.hd = cam.global_position.distance_to(h.position); sbox.off = h.collider.to_local(h.position); h.collider.sleeping = false
		return
	var h := ground_hit(p, Db.L.GROUND | Db.L.WORLD)
	if h.is_empty() or absf(h.position.x) > s.size.x / 2 - 2 or absf(h.position.z) > s.size.y / 2 - 2: return
	if sbox.spawn == "爆炸": w.explode(h.position + Vector3.UP * .4, 4.5, 130); return
	if sbox.spawn == "点火": 
		var q := ground_hit(p, Db.L.WORLD); if q and q.collider is Assembly: w.ignite(q.collider.chunk_at(q.shape), 3)
		return
	if w.figures.size() > 60 or w.bodies.size() > 400: ui.toast("匣子里已经摆满了，先清理一下吧。"); return
	Levels.spawn_set(sbox.spawn, s, h.position); s.goals.clear(); Sfx.play("place")

# ---------- 每帧 ----------
func _physics_process(dt: float) -> void:
	if w == null or not w.running: return
	if pilot: pilot.tick(dt)
	if state == "sim" or state == "over" or state == "title": _waves()
	if state != "sim":
		if state == "title" and (w.time > 42 or not m.core_alive()) and ui.home_open(): title()
		return
	if win_t < 0 and fail_t < 0: goals.tick(dt)
	if sbox.hand and is_instance_valid(sbox.hand):
		var mp := get_viewport().get_mouse_position(); var to: Vector3 = cam.project_ray_origin(mp) + cam.project_ray_normal(mp) * float(sbox.hd); var h: RigidBody3D = sbox.hand; var at := h.to_global(sbox.off); h.apply_force(((to - at) * 90.0 - h.linear_velocity * 14.0) * h.mass, at - h.global_position)
	if mode == "box": return
	if win_t < 0 and fail_t < 0:
		if goals.complete(): win_t = 1.5; result = score(); Sfx.play("cheer", -4); flash = .25
		elif goals.failed != "": fail_t = 1.6; last_msg = goals.failed
		elif not m.core_alive(): fail_t = 1.6; last_msg = "发条心碎了"
	elif win_t > 0:
		win_t -= dt
		if win_t <= 0: _finish(true)
	elif fail_t > 0:
		fail_t -= dt
		if fail_t <= 0: _finish(false)
func _waves() -> void:
	var W: Array = s.get_meta("waves", [])
	while wave_i < W.size() and w.time > W[wave_i][0] and w.figures.size() < 40:
		var q: Array = W[wave_i]; var side := wave_i % 3; wave_i += 1; Sfx.play("creak", -4, .8)
		for i in q[1]:
			var a := randf_range(-6, 6); var p: Vector2 = [Vector2(a, -s.size.y / 2 + 2), Vector2(s.size.x / 2 - 2, a), Vector2(-s.size.x / 2 + 2, a)][side]; var f := s.fig(q[2], p.x, p.y, null, 0, false); f.raid = s.get_meta("house", Vector3.ZERO); w.fx.puff(f.position, 4, .8, Color(1,1,1,.7))
func score() -> Dictionary:
	var lost := launched.size() - m.alive_parts(); for p in m.parts: if p.head and p.head.alive and p.head.body and p.head.body.collision_layer == Db.L.WORLD: lost += 1
	var r := {time = w.time, cost = Blueprint.cost(launched), parts = launched.size(), lost = lost, broken = w.stats.broken, stars = 1}
	if mode == "camp":
		var d := Levels.info(lid); if r.cost <= d.budget: r.stars |= 2
		var ok := false
		match d.star3[0]:
			"time": ok = r.time <= d.star3[1]
			"cost": ok = r.cost <= d.star3[1]
			"parts": ok = r.parts <= d.star3[1]
			"lost": ok = lost <= d.star3[1]
			"no": ok = launched.all(func(e): return not e.id in d.star3[1])
			"frac": for q in goals.state: if q.has("keep"): ok = q.keep >= d.star3[1]
		if ok: r.stars |= 4
	return r
func _finish(win: bool) -> void:
	state = "over"
	if not win: result = {time = w.time, broken = w.stats.broken, lost = launched.size() - m.alive_parts()}
	if demo:
		if ui: ui.demo_end(win)
	elif mode == "camp":
		if win: Save.d.stars[lid] = Save.stars(lid) | int(result.stars); Save.d.tot.broken += w.stats.broken; Save.save()
	elif mode == "exp":
		exp_.broken = int(exp_.get("broken", 0)) + w.stats.broken
		if not win:
			exp_.lives = int(exp_.lives) - 1
			if exp_.lives <= 0: Save.d.exp.run = null
		Save.save()
	Sfx.play("win" if win else "fail", -3)
	if ui and not demo: ui.show_result(win)
func _on_changed() -> void: if ui and ui.built: ui.refresh_build()
func set_slow(v: bool) -> void: slow = v
func cam_to(t: Vector3, y: float, p: float, d: float) -> void: tgt_ = t; yaw_ = y; pitch_ = p; dist_ = d; if absf(yaw - y) > PI: yaw = y
func _process(dt0: float) -> void:
	var dt := minf(dt0 / maxf(Engine.time_scale, .01), .05); if w == null: return
	if stop_t > 0: stop_t -= dt; Engine.time_scale = .06
	else: Engine.time_scale = .25 if (slow and state == "sim") or (win_t > .7 and not no_ui) else 1.0
	if state in ["title"]: yaw_ += dt * .05
	if state in ["sim", "over", "title"] and m and follow and m.core_alive(): var cp := m.core_pos(); var goal := cp + Vector3(0, .8, -3 if state == "sim" else -6); tgt_ = tgt_.lerp(goal, minf(1, dt * 5))
	if state == "build" and not Input.is_key_pressed(KEY_CTRL):
		var v := Vector3(Input.get_axis("ui_left", "ui_right"), 0, Input.get_axis("ui_up", "ui_down")); if v != Vector3.ZERO: tgt_ += v.rotated(Vector3.UP, yaw_) * dt * dist_ * .6
	var k := 1 - exp(-dt * 9); yaw = lerpf(yaw, yaw_, k); pitch = lerpf(pitch, pitch_, k); dist = lerpf(dist, dist_, k); tgt = tgt.lerp(tgt_, k); shake = maxf(0, shake - dt * 1.9)
	var off := Vector3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * dist; var sh := shake * shake; var p := tgt + off
	if s: p.y = maxf(p.y, s.height(p.x, p.z) + .8 if absf(p.x) < s.size.x / 2 and absf(p.z) < s.size.y / 2 else -4.5); p.x = clampf(p.x, -90, 90); if absf(p.x) < s.size.x / 2 + 3: p.z = maxf(p.z, -s.size.y / 2 + 1)
	cam.position = p; cam.look_at(tgt); cam.rotation += Vector3(randf() - .5, randf() - .5, (randf() - .5) * .6) * sh * .12; flash = maxf(0, flash - dt); post.set_shader_parameter("flash", flash * .5)
	b.over_ui = get_viewport().gui_get_hovered_control() != null or drag > 0 and moved > 6
func _unhandled_input(e: InputEvent) -> void:
	if w == null or ui == null or ui.modal(): return
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: dist_ = maxf(5, dist_ * .9)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN: dist_ = minf(95, dist_ * 1.11)
		elif e.pressed:
			drag = e.button_index; moved = 0
			if e.button_index == 1 and mode == "box" and state == "sim": _box_click(e.position)
		else:
			if moved < 7 and state == "build":
				if e.button_index == 1:
					var y := b.click(e.position)
					if y != "": ui.toast(y)
				elif e.button_index == 2: b.erase_at(e.position)
				elif e.button_index == 3: var q := b.pick_at(e.position); if q != "": b.cur = q; ui.refresh_build()
			drag = 0; sbox.hand = null
	elif e is InputEventMouseMotion and drag > 0:
		moved += e.relative.length()
		if moved > 6 and sbox.hand == null:
			if drag == 3: var r := cam.global_basis; tgt_ += (-r.x * e.relative.x + r.y * e.relative.y) * dist * .0011; follow = false
			elif drag == 2 or drag == 1: yaw_ -= e.relative.x * .006; pitch_ = clampf(pitch_ + e.relative.y * .005, -.1, 1.5)
	elif e is InputEventKey and e.pressed and not e.echo:
		var k: int = e.physical_keycode
		if k == KEY_ESCAPE: ui.pause(); return
		if state == "build":
			if e.ctrl_pressed and k == KEY_Z: b.undo()
			elif e.ctrl_pressed and k == KEY_Y: b.redo()
			elif k == KEY_R: (b.turn_sel() if b.sel > 0 else _spin())
			elif k == KEY_M: b.mirror = not b.mirror; ui.refresh_build()
			elif k == KEY_Q: b.cur = ""; ui.refresh_build()
			elif k in [KEY_DELETE, KEY_X] and b.sel > 0: b.erase(b.sel)
			elif k == KEY_ENTER or k == KEY_TAB: launch()
		elif state == "sim":
			if k == KEY_TAB or k == KEY_BACKSPACE: back_to_build()
			elif k == KEY_1: slow = not slow; ui.refresh_sim()
			elif k == KEY_2: follow = not follow; ui.refresh_sim()
func _spin() -> void: b.spin = (b.spin + 1) % 4; Sfx.play("ratchet", -10, 1.5)
