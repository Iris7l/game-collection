class_name Game extends Node3D
var world: World
var atmos: Atmos
var pl: Player
var cam: FollowCam
var ui: UI
var snd: Snd
var con: Content
var run = null
var post: ColorRect
var pm: ShaderMaterial
var save := {"F": {}, "opt": {"q": -1, "m": .75, "s": .9, "sens": 1.0, "inv": false, "keys": {}, "drag": false, "goal": true, "fs": true}, "cards": {}}
var state := "load"      # load title play menu photo
var cine := false
var stage := 0.0
var stage_to := 0.0
var point_t := 0.0
var ask_dir := 0.0
var wave := Vector4(0, 0, -1, 0)
var parts: Array[Dictionary] = []
var pmm: MultiMeshInstance3D
var trail: MeshInstance3D
var tpts := [[], []]
var region := ""
var region_cd := 0.0
var speed_fx := 0.0
var t := 0.0
var gates := []
var fps_t := 0.0
var fps_n := 0
var auto_q := true
var home := {}
var storm_k := -1.0
var photo_cam := Transform3D()
var ph_yaw := 0.0
var ph_pit := 0.0
var life_skim := 0.0
var bot = null
var fast_dialog := false
var only := -1
var loader: Label
var lbar: ColorRect
var foot := 0.0
var tut := 0
var tut_t := 0.0
func _ready() -> void:
	Inp.setup()
	_load()
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("0d1f2b")
	add_child(env)
	ui = UI.new()
	ui.g = self
	add_child(ui)
	snd = Snd.new()
	snd.vol = {"m": save.opt.m, "s": save.opt.s}
	add_child(snd)
	if desktop():
		full(save.opt.fs)
	get_window().size_changed.connect(_res)
	ui.fade.color.a = 1.0
	loader = ui.lab("风信鸡", 74, UI.PAPER, ui.title_f, ui.root)
	loader.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	loader.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	loader.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	lbar = ColorRect.new()
	lbar.color = UI.GOLD
	ui.root.add_child(lbar)
	lbar.set_anchors_preset(Control.PRESET_CENTER)
	lbar.offset_left = -150
	lbar.offset_top = 76
	lbar.offset_bottom = 80
	lbar.offset_right = -146
	Inp.setup(save.opt.keys)
	cam = FollowCam.new()
	cam.far = 4300
	cam.near = .12
	cam.fov = 60
	add_child(cam)
	cam.make_current()
	await _p(.05)
	atmos = Atmos.new()
	add_child(atmos)
	world = World.new()
	add_child(world)
	cam.world = world
	var web := OS.has_feature("web")
	world.quality = int(save.opt.q) if int(save.opt.q) >= 0 else (1 if web else 2)
	auto_q = int(save.opt.q) < 0
	world.load_data()
	await _p(.2)
	world.build_terrain()
	world.build_water_sky()
	await _p(.35)
	world.build_town()
	await _p(.5)
	world.build_country()
	await _p(.62)
	world.build_plants()
	await _p(.8)
	pl = Player.new()
	pl.world = world
	add_child(pl)
	cam.pl = pl
	con = Content.new()
	add_child(con)
	await get_tree().physics_frame
	await get_tree().physics_frame
	await con.setup(self)
	await _p(.92)
	_fx_nodes()
	_wire()
	_gates()
	pl.sens = save.opt.sens
	pl.invert = save.opt.inv
	pl.set_total(3 + int(save.F.get("fe", 0)))
	pl.bird.set_paint(int(save.F.get("paint", 0)))
	life_skim = float(save.F.get("skim", 0))
	restore()
	quality(world.quality)
	await _p(1.0)
	loader.queue_free()
	lbar.queue_free()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--bot="):
			bot = Bot.new()
			bot.g = self
			add_child(bot)
			ui.fade.color.a = 0
			bot.run(a.substr(6))
			return
	title()
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.gameReady && window.gameReady()")
	ui.fade_to(0.0, 1.6)
func _p(k: float) -> void:
	lbar.offset_right = -150 + 300*k
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.gameStep && window.gameStep(%f)" % k)
	await get_tree().process_frame
	await get_tree().process_frame
func restore() -> void:
	var n := con.winds()
	stage = float(n) if not save.F.has("end") else float(save.F.get("hour", 6))
	if save.F.has("fin") and not save.F.has("end"):
		stage = 4.5
		home_stream()
	stage_to = stage
	atmos.wake = Vector4(int(save.F.has("wind_w")), int(save.F.has("wind_s")), int(save.F.has("wind_n")), int(save.F.has("wind_e")))
	atmos.base = 1.0 if save.F.has("fin") else 0.0
	atmos.apply(stage)
	if save.F.has("fin"):
		world.storm.out = 1.0
		world.storm.run = 1.0
	pl.put_perch({"p": world.site("steeple", 32.62), "n": "steeple"})
	pl.aim_yaw = PI*.98
	pl.yaw = PI*.98
	pl.aim_pit = -.12
func _fx_nodes() -> void:
	var cl := CanvasLayer.new()
	cl.layer = 1
	add_child(cl)
	post = ColorRect.new()
	post.set_anchors_preset(Control.PRESET_FULL_RECT)
	pm = Lib.smat("post")
	post.material = pm
	post.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cl.add_child(post)
	pmm = MultiMeshInstance3D.new()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	mm.mesh = q
	mm.instance_count = 160
	mm.visible_instance_count = 0
	pmm.multimesh = mm
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/puff.gdshader")
	pmm.material_override = m
	pmm.custom_aabb = AABB(Vector3(-9000,-500,-9000), Vector3(60000,2000,60000))
	pmm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(pmm)
	trail = MeshInstance3D.new()
	trail.mesh = ImmediateMesh.new()
	var tm := ShaderMaterial.new()
	tm.shader = load("res://shaders/trail.gdshader")
	trail.material_override = tm
	trail.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	trail.custom_aabb = AABB(Vector3(-9000,-500,-9000), Vector3(60000,2000,60000))
	add_child(trail)
func _wire() -> void:
	pl.flapped.connect(_on_flap)
	pl.water_off.connect(_on_water_off)
	pl.dashed.connect(_on_dash)
	pl.landed.connect(_on_land)
	pl.bumped.connect(_on_bump)
	pl.crowed.connect(_on_crow)
	pl.skim_end.connect(_on_skim)
	pl.feather_back.connect(func() -> void: snd.play("tick", .4, 1.3 + pl.feathers*.03))
func _on_water_off() -> void:
	snd.play("splash", .8, 1.15)
	cam.kick = .6
	for i in 14:
		var a := i*TAU/14
		puff(pl.position + Vector3(cos(a), .15, sin(a))*.9, Color(.86,.95,1), 2)
	save.F.off_w = int(save.F.get("off_w", 0)) + 1
func _on_flap() -> void:
	snd.play("flap", .75, randf_range(.92, 1.1))
	puff(pl.position, Color(.9,.95,1), 4)
	tut_did("jump")
func _on_dash() -> void:
	snd.play("dash", .9)
	cam.kick = 1.0
	puff(pl.position, Color(1,.95,.85), 12)
func _on_land(h: float) -> void:
	if h < 0:
		snd.play("splash", .7)
		puff(pl.position, Color(.8,.92,1), 10)
		return
	snd.play("tin", clampf(h/12.0, .25, 1.0), randf_range(.8, 1.0))
	cam.shake = clampf(h/9.0, 0, 2.0)
	if h > 6:
		puff(pl.position, Color(.8,.75,.62), 6)
func _on_bump(f: float) -> void:
	if f < 0:
		snd.play("splash", .5, 1.3)
		puff(pl.position, Color(.8,.92,1), 8)
		return
	if f == 0:
		snd.play("tick", .5, .6)
		return
	snd.play("clang" if f > 9 else "tin", clampf(f/16.0, .2, .9), randf_range(.85, 1.1))
	cam.shake = clampf(f*.12, 0, 2.5)
	if f > 5:
		puff(pl.position, Color(1,.8,.4), 8)
func _on_crow(b: bool) -> void:
	snd.play("crow", 1.0, .86 if b else 1.0)
	puff(pl.position + Vector3.UP, Color(1,.95,.8), 6)
	if b:
		wave = Vector4(pl.position.x, pl.position.z, 0, .55)
	con.crowed(b)
func _on_skim(s: float) -> void:
	life_skim += s
	save.F.skim = life_skim
	if s > float(save.F.get("best_skim", 0)):
		save.F.best_skim = s
	if s > 25:
		ui.last_bank = "掠行 +%d" % int(s)
		ui.bank_t = 1.8
		snd.play("pin", .4, .8)
	if life_skim > 6000:
		con.paint(2)
func quality(q: int) -> void:
	world.set_quality(q)
	atmos.sun.shadow_enabled = true
	atmos.sun.directional_shadow_max_distance = [90.0, 160.0, 260.0][q]
	atmos.sun.directional_shadow_mode = [DirectionalLight3D.SHADOW_ORTHOGONAL, DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS, DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS][q]
	get_viewport().msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X][q]
	_res()
	RenderingServer.directional_shadow_atlas_set_size([1024, 2048, 4096][q], true)
	pm.set_shader_parameter("hq", float(q > 0))
# keeps the 3D picture at a sane pixel count on Retina and 4K screens; text and buttons stay sharp
func _res() -> void:
	if world:
		var h := float(maxi(get_window().size.y, 1))
		get_viewport().scaling_3d_scale = minf([.75, 1.0, 1.0][world.quality], [810.0, 1200.0, 1440.0][world.quality]/h)
func desktop() -> bool:
	return not OS.has_feature("web") and not " ".join(OS.get_cmdline_user_args()).contains("--bot=")
func full(on: bool) -> void:
	get_window().mode = Window.MODE_FULLSCREEN if on else Window.MODE_WINDOWED
func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and ui and pl and desktop() and playing():
		pause()
	elif what == NOTIFICATION_WM_CLOSE_REQUEST and pl and state != "title":
		store()
func playing() -> bool:
	return state == "play" and not cine and not ui.busy
# ---- saving
func _load() -> void:
	for a in OS.get_cmdline_user_args(): # tests: --with=wind_w,fe3 starts from that progress, as JSON floats
		if a.begins_with("--with="):
			for k in a.substr(7).split(","):
				save.F[k] = 1.0
			return
	if FileAccess.file_exists("user://save.json"):
		var d = JSON.parse_string(FileAccess.get_file_as_string("user://save.json"))
		if d is Dictionary:
			for k in d:
				if save.has(k):
					if k == "opt":
						save.opt.merge(d.opt, true)
					else:
						save[k] = d[k]
func store() -> void:
	if bot:
		return
	var f := FileAccess.open("user://save.json", FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(save))
# ---- input
func _input(e: InputEvent) -> void:
	if e is InputEventJoypadButton or (e is InputEventJoypadMotion and absf(e.axis_value) > .5):
		Inp.pad = true
	elif e is InputEventKey or e is InputEventMouseButton:
		Inp.pad = false
	if state == "load":
		return
	if e is InputEventMouseMotion and state in ["play", "photo"]:
		var ok: bool = Input.mouse_mode == Input.MOUSE_MODE_CAPTURED or (e.button_mask & (MOUSE_BUTTON_MASK_LEFT | MOUSE_BUTTON_MASK_RIGHT)) != 0
		if ok:
			if state == "play":
				pl.look(e.relative)
			else:
				ph_yaw -= e.relative.x*.003
				ph_pit = clampf(ph_pit - e.relative.y*.003, -1.5, 1.5)
	if e is InputEventMouseButton and e.pressed and state == "play" and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED and not save.opt.drag:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	var adv: bool = e.is_action_pressed("jump") or e.is_action_pressed("use") or (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_ENTER)
	if adv and (ui.busy or cine):
		ui.skip()
		get_viewport().set_input_as_handled()
		return
	if e.is_action_pressed("pause") or (e.is_action_pressed("book") and state == "menu"):
		if state == "play" and not cine and not ui.busy:
			pause()
		elif state == "menu":
			resume()
		elif state == "photo":
			photo(false)
		return
	if state == "photo" and (adv or e.is_action_pressed("photo")):
		snap_photo()
	if not playing():
		return
	if e.is_action_pressed("book"):
		notebook()
	elif e.is_action_pressed("map"):
		map()
	elif e.is_action_pressed("photo"):
		photo(true)
	elif e.is_action_pressed("point"):
		point_t = 6.0
		snd.play("tick", .7, 1.5)
		goal_dirty()
		if con.goal()[1] == null and not run:
			ui.tip("现在没有必须去的地方，随便飞飞吧。", 4.0)
	elif e.is_action_pressed("use"):
		var a := near_act()
		if a:
			a.fn.call()
func near_act() -> Dictionary:
	if run or pl.flying():
		return {}
	var best := {}
	var bd := 1e9
	for a in con.acts:
		var d: float = a.p.distance_to(pl.position)
		if d < a.r and d < bd and a.on.call():
			bd = d
			best = a
	return best
func mouse(on: bool) -> void:
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if on and not save.opt.drag and not bot else Input.MOUSE_MODE_VISIBLE
# ---- main loop
func _physics_process(dt: float) -> void:
	if state == "load" or not pl or state == "photo":
		return
	if state == "play" or state == "title":
		if bot:
			bot.think(dt)
		pl.step(dt)
		if state == "play":
			con.tick(dt)
			if run:
				run.tick(dt)
		if state == "play":
			_gate_check(dt)
			_ask(dt)
			_tutor(dt)
func _process(dt: float) -> void:
	if state == "load" or not atmos or not cam.pl:
		return
	dt = minf(dt, .05)
	t += dt
	if state == "photo":
		_photo_tick(dt)
	elif state != "menu" or true:
		if state == "title":
			_title_cam(dt)
		else:
			cam.tick(dt)
	if absf(stage - stage_to) > .0005:
		stage = move_toward(stage, stage_to, dt*(.22 if absf(stage_to-stage) < 1.6 else .6))
		atmos.apply(stage)
	atmos.tick(dt)
	world.tick(dt, cam.position, func(p: Vector3) -> float: return atmos.live(p))
	if storm_k >= 0:
		_storm_tick(dt)
	if wave.z >= 0:
		wave.z += dt*(75 + wave.z*.35)
		if wave.z > 1500:
			wave.z = -1
	Lib.gset("g_wave", wave)
	var fl := pl.flying()
	Lib.gset("g_pl", Vector4(pl.position.x, pl.position.y, pl.position.z, clampf(pl.spd/28.0, .15, 1.0) if fl else .35))
	if state == "photo" or state == "title":
		Lib.gset("g_pl", Vector4(cam.position.x, cam.position.y, cam.position.z, 0))
	point_t = maxf(0, point_t - dt)
	_screen(dt)
	_particles(dt)
	_trail(dt)
	_audio(dt)
	_hud(dt)
	_fps(dt)
	snd.tick(dt)
	pl.bird.set_all("flash", maxf(0, 1.0 - pl.dash_t*3.0)*.6)
	pl.bird.set_all("hot", smoothstep(.3, 1.0, pl.skim)*clampf((pl.spd-18)/22.0, 0, 1)*.5)
func _screen(dt: float) -> void:
	var d: Vector3 = atmos.cur.dir
	var on := (-cam.global_basis.z).dot(d)
	var u := cam.unproject_position(cam.position + d*1000)/Vector2(get_viewport().get_visible_rect().size) if on > .1 else Vector2(.5, .5)
	pm.set_shader_parameter("sunuv", u)
	pm.set_shader_parameter("suncol", atmos.cur.s)
	pm.set_shader_parameter("rays", smoothstep(.2, .7, on)*float(world.quality > 0))
	speed_fx = Lib.damp(speed_fx, clampf((pl.spd-26)/22.0, 0, 1) if pl.flying() and state == "play" else 0.0, 4.0, dt)
	pm.set_shader_parameter("speed", speed_fx + cam.kick*.4)
func _fps(dt: float) -> void:
	if not auto_q or state != "play" or bot:
		return
	fps_t += dt
	fps_n += 1
	if fps_t > 5.0:
		var f := fps_n/fps_t
		fps_t = 0
		fps_n = 0
		if f < 38 and world.quality > 0:
			quality(world.quality-1)
		elif f > 57:
			auto_q = t < 40
func _audio(dt: float) -> void:
	var l := atmos.live(pl.position)
	var h := clampf(pl.alt/120.0, 0, 1)
	var fl := pl.flying()
	var F: Dictionary = save.F
	var title_: bool = state == "title"
	var st: bool = storm_k >= 0 and storm_k < 1
	snd.lvl("rush", clampf((pl.spd-9)/38.0, 0, 1)*.85 if fl and state == "play" else 0.0)
	snd.lvl("skim", pl.skim*.35 if fl else 0.0)
	snd.lvl("wind_lo", .12 + .4*l*(1-h*.5))
	snd.lvl("wind_hi", .4*h*l + (.25 if pl.position.y > 190 else 0.0))
	snd.lvl("sea", .55*clampf(1.0 - pl.position.y/70.0, 0, 1)*clampf(1.4 - absf(world.ground(pl.position.x, pl.position.z))/14.0, .1, 1))
	snd.lvl("birds", .45*l*clampf((stage-3.6)/1.4, 0, 1)*float(stage < 7.6)*(1-h))
	snd.lvl("night", .30*clampf(1.4 - stage*.5, 0, 1)*(1-h) + (.3 if stage > 7.5 else 0.0))
	snd.lvl("rain", .5 if st else 0.0)
	snd.lvl("purr", .5*clampf(1.0 - con.spirits.cat.position.distance_to(pl.position)/40.0, 0, 1) if con.puffs else 0.0)
	snd.lvl("gallop", .6*clampf(1.0 - con.spirits.horse.position.distance_to(pl.position)/60.0, 0, 1) if con.chase and con.chase.id == "w" else 0.0)
	var hot: bool = run != null or not con.chase.is_empty() or not con.puffs.is_empty()
	var tk := .5 if ui.busy else 1.0
	var q := 0.0 if st else tk
	snd.lvl("m_base", .62*q)
	snd.lvl("m_west", .5*q*float(F.has("wind_w")))
	snd.lvl("m_south", .44*q*float(F.has("wind_s")))
	snd.lvl("m_north", .46*q*float(F.has("wind_n")))
	snd.lvl("m_east", .44*q*float(F.has("wind_e")))
	snd.lvl("m_race", .5*q*float(hot))
	snd.lvl("m_storm", .8 if st else 0.0)
	if pl.st == Player.GROUND and pl.vel.length() > 1:
		foot += dt*pl.vel.length()
		if foot > 1.9:
			foot = 0
			snd.play("step", .4, randf_range(.85, 1.2))
func _hud(dt: float) -> void:
	var a := near_act() if playing() else {}
	var word := ""
	if a:
		word = "%s　%s" % [Inp.label("use"), a.label]
	elif playing() and not pl.locked and not cine and pl.st == Player.SWIM:
		word = "%s　从水面起飞" % Inp.label("jump")
	elif playing() and not pl.locked and not cine and pl.st == Player.GROUND and pl.idle_t > 1.2:
		word = "%s　起飞" % Inp.label("jump")
	ui.prompt.visible = word != "" and ui.hud
	if word:
		ui.prompt.text = "  %s  " % word
		ui.prompt.reset_size()
		ui.prompt.position = Vector2((ui.root.size.x - ui.prompt.size.x)*.5, ui.root.size.y - (112 if not a and ui.hint_t <= 0 else 170))
	region_cd -= dt
	if playing() and region_cd < 0 and not run:
		var r := reg_at(pl.position)
		region_cd = .6
		if r != region and r != "":
			region = r
			ui.place(Txt.REG[r])
			region_cd = 6.0
func reg_at(p: Vector3) -> String:
	if Vector2(p.x, p.z+440).length() < 175 and p.y > 120:
		return "peak"
	if Vector2((p.x+75)/1.35, p.z+150).length() < 85:
		return "lake"
	for q in [["town",10,335,125],["down",-410,110,190],["polder",430,165,200],["organ",-520,-320,170],["amber",420,-280,190]]:
		if Vector2(p.x-q[1], p.z-q[2]).length() < q[3]:
			return q[0]
	return "sea" if p.z > 480 else ""
func goal_dirty() -> void:
	var r: Array = con.goal()
	ui.goal.text = _goal_text(r[0]) if save.opt.goal and not run else ""
func _goal_text(k: String) -> String:
	if k != "any":
		return Txt.keys(Txt.GOAL.get(k, ""))
	var left: Array = []
	for w in ["w", "s", "n", "e"]:
		if not save.F.has("wind_" + w):
			left.append(Txt.WHERE[w])
	return ("寻找最后一阵风：" if left.size() == 1 else "寻找沉睡的风：") + "、".join(left)
func voice(who: String) -> void:
	var s := {"石像鬼 格伦":["clang",.25,.5],"飞猪 普奇":["tin",.5,.7],"鳕鱼 老咸":["splash",.3,.8],"铜狐 雷纳":["tin",.4,1.2],"女巫 玛戈":["windchime",.5,1.1],"晨星号":["bell",.3,1.4],"花园地精 比尔":["ok",.4,1.4],"稻草人 麻袋":["grass",.5,.8]}.get(who, ["page",.4,1.0]) as Array
	snd.play(s[0], s[1], s[2]*randf_range(.94, 1.06))
# ---- particles, trail
func puff(p: Vector3, c: Color, n := 8) -> void:
	for i in n:
		if parts.size() < 160:
			parts.append({"p": p + Vector3(randf()-.5, randf()-.5, randf()-.5), "v": Vector3(randf()-.5, randf()*.8, randf()-.5)*6.0 + pl.vel*.25, "t": 0.0, "l": randf_range(.5, 1.2), "s": randf_range(.25, .7), "c": c})
func spark(dt: float) -> void:
	if randf() < dt*40:
		parts.append({"p": pl.position - pl.fwd()*.9 + Vector3(randf()-.5, randf()*.3, randf()-.5)*.4, "v": pl.vel*.35 + Vector3(randf()-.5, 1.0, randf()-.5)*1.5, "t": 0.0, "l": randf_range(.3, .8), "s": .16, "c": Color(1.3,.6,.2)})
func ping(p: Vector3) -> void:
	for i in 10:
		parts.append({"p": p + Vector3.UP*i*1.6, "v": Vector3.UP*4, "t": -i*.05, "l": 2.4, "s": .8, "c": Color(1,.85,.45)})
func _particles(dt: float) -> void:
	var mm := pmm.multimesh
	var b := cam.global_basis
	var l := atmos.live(pl.position)
	if state != "menu" and randf() < dt*(4 + 16*l) and parts.size() < 120:
		var o := Vector3(randf_range(-30,30), randf_range(-6,14), randf_range(-30,30))
		parts.append({"p": pl.position + pl.vel*.7 + o, "v": Vector3(2.2,.1,.9)*l + Vector3(randf()-.5, randf()*.3, randf()-.5)*.6, "t": 0.0, "l": 3.0, "s": .10, "c": Color(1,.95,.8,.8)})
	for i in range(parts.size()-1, -1, -1):
		var q: Dictionary = parts[i]
		q.t += dt
		q.p += q.v*dt
		q.v *= 1.0 - dt*1.4
		if q.t > q.l:
			parts.remove_at(i)
	mm.visible_instance_count = mini(parts.size(), 160)
	for i in mm.visible_instance_count:
		var q: Dictionary = parts[i]
		var k := clampf(q.t/q.l, 0, 1)
		var s: float = q.s*(1.0+k*1.2)
		mm.set_instance_transform(i, Transform3D(b.scaled_local(Vector3.ONE*s), q.p))
		var c: Color = q.c
		c.a *= (1.0-k)*float(q.t > 0)
		mm.set_instance_color(i, c)
func _trail(dt: float) -> void:
	var im: ImmediateMesh = trail.mesh
	im.clear_surfaces()
	var fl := pl.flying() and pl.spd > 17
	for s in 2:
		var o: Node3D = pl.bird.ol if s == 0 else pl.bird.or_
		var p := o.global_transform * Vector3((-1.0 if s == 0 else 1.0)*.52, 0, .22)
		var a: Array = tpts[s]
		if fl and state != "menu":
			a.push_front([p, clampf((pl.spd-17)/16.0, 0, 1)])
		if a.size() > 26 or (not fl and a):
			a.pop_back()
		if a.size() < 3:
			continue
		im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
		for i in a.size():
			var k := 1.0 - float(i)/a.size()
			var d: Vector3 = (a[mini(i+1, a.size()-1)][0] - a[maxi(i-1, 0)][0])
			var v: Vector3 = (a[i][0] - cam.position).cross(d).normalized()*.045*k
			im.surface_set_color(Color(1,1,1, k*k*a[i][1]*.42*smoothstep(1.5, 6.0, cam.position.distance_to(a[i][0]))))
			im.surface_add_vertex(a[i][0] + v)
			im.surface_set_color(Color(1,1,1, k*k*a[i][1]*.42*smoothstep(1.5, 6.0, cam.position.distance_to(a[i][0]))))
			im.surface_add_vertex(a[i][0] - v)
		im.surface_end()
	if point_t > 0 and con.goal()[1] != null: # a thread of light from the tail toward the goal
		var g1: Vector3 = con.goal()[1]
		im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
		var d := g1 - pl.position
		var L := minf(d.length(), 60.0)
		d = d.normalized()
		var up := (pl.position - cam.position).cross(d).normalized()
		for i in 20:
			var k := i/19.0
			var p := pl.position + Vector3.UP*.4 + d*(1.5 + L*k) + Vector3.UP*sin(k*PI)*2.0
			im.surface_set_color(Color(1.2,.8,.35, sin(k*PI)*minf(1, point_t)*(.6+.4*sin(k*14 - t*9))))
			im.surface_add_vertex(p + up*.10)
			im.surface_add_vertex(p - up*.10)
		im.surface_end()
# ---- the world waking up
func awaken(id: String, o: Vector2, _c: Vector2) -> void:
	wave = Vector4(o.x, o.y, 0, 1.0)
	cam.shake = 2.5
	stage_to = float(con.winds())
	var k: String = {"w":"x","s":"y","n":"z","e":"w"}[id]
	create_tween().tween_method(func(v: float) -> void: atmos.wake[k] = v, 0.0, 1.0, 6.0)
	if id == "e":
		for l in con.lamps:
			l.s.visible = true
func storm_go() -> void:
	storm_k = 0.0
	stage_to = 4.6
	create_tween().tween_method(func(v: float) -> void: atmos.base = v, 0.0, 1.0, 9.0)
	wave = Vector4(pl.position.x, pl.position.z, 0, 1.0)
func _storm_tick(dt: float) -> void:
	storm_k += dt/16.0
	var s := world.storm
	s.run = minf(1, storm_k*5)
	s.out = smoothstep(.08, 1.0, storm_k)
	s.dir = Vector3(0,0,1)
	if randf() < dt*.35 and storm_k < .8:
		snd.play("thunder", .5*(1-storm_k), randf_range(.8, 1.1))
		pm.set_shader_parameter("fade", 0.0)
	if storm_k >= 1:
		storm_k = -1
		s.out = 1
func home_stream() -> void:
	if home:
		return
	var P := [world.site("observatory", 13), Vector3(20, 300, -330), Vector3(40, 190, -180), Vector3(-30, 110, -20), Vector3(-70, 62, 130), Vector3(-40, 58, 230), world.site("steeple", 34)]
	var c: Curve3D = con.curve(P, false)
	var L := c.get_baked_length()
	var mid := c.sample_baked(L*.5)
	home = {"id": "home", "curve": c, "mid": mid, "rad2": pow(L, 2), "v": 44.0, "on": true, "n": con._ribbon(c)}
	pl.streams.append(home)
func _ask(_dt: float) -> void:
	if ask_dir <= 0:
		return
	if pl.st != Player.PERCH:
		ask_dir = 0
		save.F.erase("asking")
		ui.tip("回到望远镜旁边，再决定风暴的去向。")
		return
	var a := absf(wrapf(pl.yaw - PI, -PI, PI))
	var ok := a < .45
	con.gauge = {"k": 1, "v": 1.0 - a/PI, "t": "南边是开阔的外海" if ok else "慢慢转身，寻找没有人的方向", "c": UI.GOLD if ok else UI.PAPER}
	if ok:
		ui.hint.text = Txt.keys("按〔crow〕把风暴送往外海")
		ui.hint_t = .3
		if pl.crow_t < .1:
			ask_dir = 0
			con.send_storm()
func ending() -> void:
	save.F.end = 1
	save.F.hour = 6
	cine = true
	pl.locked = true
	ui.goal.text = ""
	var s := world.site("steeple", 32.62)
	pl.put_perch({"p": s, "n": ""})
	pl.aim_yaw = -PI*.55
	pl.aim_pit = 0
	cam.over = {"p": s + Vector3(7, 1.8, 6.5), "t": s + Vector3(-1.0, .6, -1), "fov": 48.0, "sp": .8}
	stage_to = 5.0
	await get_tree().create_timer(3.0).timeout
	pl.crow_t = 0
	snd.play("crow", 1.0)
	wave = Vector4(s.x, s.z, 0, 1.0)
	await get_tree().create_timer(2.2).timeout
	for i in 3:
		snd.play("bell", .8 - i*.15)
		await get_tree().create_timer(1.5).timeout
	cam.over = {"p": s + Vector3(48, 6, 64), "t": s + Vector3(0, -12, -10), "fov": 52.0, "sp": .25}
	for l in Txt.ENDING:
		await ui.caption(l, 6.0)
	stage_to = 6.0
	await credits()
	con.paint(6)
	cam.over = {}
	cine = false
	pl.locked = false
	for st in pl.streams:
		if st.id == "home":
			st.on = false
			st.n.visible = false
	store()
	goal_dirty()
	ui.toast("故事结束了，小岛还在", "可以继续收集、挑战航线，或在菜单中进入无尽航线。")
func credits() -> void:
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 14)
	ui.root.add_child(v)
	v.modulate.a = 0
	for q in [["风信鸡", 88, ui.title_f],["Off the Steeple", 34, ui.title_f],["",20,null],["谢谢你陪他飞了这么远", 28, null],["音效录音来自 Freesound 的多位作者，完整署名见随附的制作名单", 20, null]]:
		var l := ui.shade(ui.lab(q[0], q[1], UI.PAPER, q[2], v))
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var tw := create_tween()
	tw.tween_property(v, "modulate:a", 1.0, 1.0)
	await ui.skip_wait(7.0)
	tw = create_tween()
	tw.tween_property(v, "modulate:a", 0.0, 1.0)
	await tw.finished
	v.queue_free()
func next_hour() -> void:
	var h := int(save.F.get("hour", 6))
	h = 5 if h >= 8 else h+1
	save.F.hour = h
	stage_to = float(h)
	store()
# ---- races
func _gates() -> void:
	for i in 10:
		var a: Array = Run.defs()[i][0]
		var p := Vector3(a[0], maxf(world.surface_y(a[0], a[1]), 0) + a[2], a[1])
		var b: Array = Run.defs()[i][1]
		var m := MeshInstance3D.new()
		m.mesh = con.ring_mesh(5.2, .3)
		m.material_override = con.glow(Color(.55,.95,.9), .55)
		m.position = p
		m.basis = Basis.looking_at(Vector3(b[0]-a[0], 0, b[1]-a[1]).normalized()) * Basis(Vector3.RIGHT, PI*.5)
		add_child(m)
		gates.append({"p": p, "n": m, "cd": 0.0})
func gate_on(i: int) -> bool:
	return i != 3 or save.F.has("fox_bet")
func _gate_check(dt: float) -> void:
	for i in gates.size():
		var q: Dictionary = gates[i]
		q.cd -= dt
		q.n.visible = run == null and gate_on(i) and con.chase.is_empty() and con.puffs.is_empty() and pl.position.distance_to(q.p) < 260
		if q.n.visible and q.cd < 0 and pl.flying() and pl.position.distance_to(q.p) < 5.4:
			start_race(i)
			return
func start_race(i: int, warp := false) -> void:
	if run:
		end_run()
	pl.no_ride = true
	if warp:
		var a: Array = Run.defs()[i][0]
		var b: Array = Run.defs()[i][1]
		var d := Vector3(b[0]-a[0], 0, b[1]-a[1]).normalized()
		pl.position = gates[i].p - d*34 + Vector3.UP*5
		pl.yaw = atan2(-d.x, -d.z)
		pl.aim_yaw = pl.yaw
		pl.aim_pit = -.1
		pl.launch(22, 2)
		pl.feathers = pl.total
		cam.snap()
	run = Run.new()
	run.build(self, i)
	ui.popup(Txt.RACE[i], "依次穿过光环", 2.0)
	goal_dirty()
func end_run() -> void:
	if not run:
		return
	if run is Run:
		gates[run.id].cd = 6.0
		run.queue_free()
	else:
		run.leave()
		restore()
		cam.snap()
	run = null
	pl.no_ride = false
	goal_dirty()
func start_endless(day: bool, sd := 0) -> void:
	if run:
		end_run()
	var d := Time.get_date_dict_from_system()
	if day:
		sd = d.year*10000 + d.month*100 + d.day
	elif sd == 0:
		sd = randi() % 999983 + 1
	run = Endless.new()
	pl.no_ride = true
	run.build(self, sd, day)
	stage_to = 7.0
	stage = 7.0
	atmos.base = 1.0
	atmos.apply(7.0)
	resume()
	ui.tip("风暴正从身后追来。穿过光环可以加速并恢复尾羽，贴近石柱飞行可以得分。", 7.0)
	goal_dirty()
func endless_over(pt: int, best: int, rec: bool, far: float) -> void:
	await get_tree().create_timer(1.3).timeout
	state = "menu"
	mouse(false)
	var day: bool = run.daily
	var sd: int = run.seed_
	var v := ui.panel(620, 520, "无尽航线" if not day else "今日航线")
	ui.lab(str(pt), 90, UI.RED, ui.title_f, v)
	ui.lab("%s最高分 %d　　飞行 %d 米" % ["新纪录　" if rec else "", best, int(far)], 24, UI.INK, null, v)
	ui.btn("再飞一次", func() -> void: start_endless(day, 0 if not day else sd), v)
	if not day:
		ui.btn("重飞这条航线", func() -> void: start_endless(false, sd), v)
	ui.btn("回到小岛", func() -> void: end_run(); resume(), v)
	ui.focus_first(v)
# ---- tutorial prompts, shown only until each move has been used
func tut_did(k: String) -> void:
	if tut == 1 and k == "jump":
		tut = 2
		tut_t = 0
func _tutor(dt: float) -> void:
	if save.F.has("tut") or cine or ui.busy:
		return
	tut_t += dt
	match tut:
		0:
			ui.tip("jump", .5)
			tut = 1
		1:
			ui.tip("jump", .5)
		2:
			ui.tip("dive", .5)
			if (pl.pit < -.35 and tut_t > 1.5) or tut_t > 9:
				tut = 3
				tut_t = 0
		3:
			ui.tip("rise", .5)
			if (pl.pit > .2 and tut_t > 1.0) or tut_t > 8:
				tut = 4
				tut_t = 0
		4:
			ui.tip("skim", .5)
			if pl.score > 40 or tut_t > 14:
				tut = 5
				tut_t = 0
		5:
			ui.tip("land", .5)
			if (not pl.flying() and tut_t > 1.5) or tut_t > 16:
				tut = 6
				tut_t = 0
		6:
			ui.tip("point", .5)
			if point_t > 0 or tut_t > 9:
				tut = 7
				tut_t = 0
		7:
			ui.tip("book", .5)
			if tut_t > 6:
				save.F.tut = 1
				store()
# ---- menus
func _title_cam(dt: float) -> void:
	var s := world.site("steeple", 33.5)
	var a := .55 + sin(t*.07)*.35
	var p := s + Vector3(sin(a)*7.0, .9 + sin(t*.13)*.4, cos(a)*7.0)
	var side := Vector3(cos(a), 0, -sin(a))
	cam.position = p
	cam.look_at(s + Vector3(0, .35, 0) - side*2.3)
	cam.fov = 46
	cam.blend = 0
func title() -> void:
	state = "title"
	mouse(false)
	pl.locked = true
	ui.close()
	ui.menu = Control.new()
	ui.menu.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui.root.add_child(ui.menu)
	var v := VBoxContainer.new()
	v.position = Vector2(110, 0)
	v.set_anchors_preset(Control.PRESET_LEFT_WIDE)
	v.offset_left = 110
	v.offset_right = 620
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 10)
	ui.menu.add_child(v)
	ui.shade(ui.lab("风信鸡", 132, UI.PAPER, ui.title_f, v))
	ui.shade(ui.lab("Off the Steeple", 34, UI.GOLD, ui.title_f, v))
	var sp := Control.new()
	sp.custom_minimum_size.y = 34
	v.add_child(sp)
	var has: bool = save.F.has("met_glen") or save.F.has("tut")
	if has:
		tb("继续", begin.bind(false), v)
	tb("新的旅程", (func() -> void: confirm_new()) if has else begin.bind(true), v)
	if save.F.has("end") or con.winds() > 0:
		tb("无尽航线", func() -> void: snd.start(); pl.locked = false; endless_menu(), v)
	tb("设置", settings, v)
	if not OS.has_feature("web"):
		tb("退出", func() -> void: get_tree().quit(), v)
	ui.focus_first(v)
func tb(s: String, fn: Callable, v: Node) -> void:
	var b := ui.btn(s, fn, v, 32)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.custom_minimum_size.x = 300
	b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	b.add_theme_color_override("font_color", UI.PAPER)
	b.add_theme_color_override("font_focus_color", UI.PAPER)
	b.add_theme_stylebox_override("normal", ui.box(Color(.04,.10,.14,.35), 12, 11))
func confirm_new() -> void:
	var v := ui.panel(620, 330, "重新开始？")
	ui.lab("现有的进度会被清空，明信片和航线纪录也会一并删除。", 23, UI.INK, null, v)
	ui.btn("清空并重新开始", func() -> void: save.F = {}; save.cards = {}; store(); get_tree().reload_current_scene(), v)
	ui.btn("返回", title, v)
func begin(fresh: bool) -> void:
	snd.start()
	ui.close()
	state = "play"
	mouse(true)
	pl.locked = true
	cam.snap()
	if fresh and not save.F.has("tut"):
		cine = true
		var s := world.site("steeple", 33.3)
		cam.over = {"p": s + Vector3(30, 5, 44), "t": s + Vector3(0, -4, 0), "fov": 50.0, "sp": 9.0}
		cam.blend = 1.0
		for l in Txt.INTRO:
			await ui.caption(l, 5.0)
		cam.over = {}
		cine = false
	if brief and not save.F.has("met_glen"):
		await show_glen()
	pl.locked = false
	goal_dirty()
var brief := true # the test bot turns this off
func show_glen() -> void: # the first guest sits behind and below the start, so let the player see where
	cine = true
	var n: Vector3 = con.npcs.glen.p
	var s := world.site("steeple", 32.62)
	var a := s + Vector3(-36, 3, -7)
	var b := n + Vector3(-3.6, 1.7, 4.2)
	var ta := (s + n)*.5 - Vector3.UP*2
	var tb_ := n + Vector3(0, .75, 0)
	cam.over = {"p": a, "t": ta, "fov": 50.0, "sp": 9.0}
	cam.blend = 1.0
	var tw := create_tween()
	tw.tween_interval(1.4)
	tw.tween_method(func(k: float) -> void: cam.over = {"p": a.lerp(b, k), "t": ta.lerp(tb_, k), "fov": lerpf(50, 46, k), "sp": 9.0}, 0.0, 1.0, 2.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	await ui.caption(Txt.MEET, 5.0)
	tw.kill()
	cam.over = {}
	cine = false
func resume() -> void:
	ui.close()
	if state == "title":
		return
	state = "play"
	mouse(true)
	pl.locked = false
func open() -> void:
	state = "menu"
	pl.locked = true
	mouse(false)
	snd.play("page", .7)
func pause() -> void:
	store()
	open()
	var v := ui.panel(520, 740, "暂停")
	ui.btn("继续飞行", resume, v)
	if run:
		ui.btn("重新开始本次航线", rerun, v)
		ui.btn("放弃航线", quit_run, v)
	ui.btn("风闻册", notebook, v)
	ui.btn("地图", map, v)
	ui.btn("航线挑战", races, v)
	ui.btn("无尽航线", endless_menu, v)
	ui.btn("回到尖顶", go_home, v)
	ui.btn("设置", settings, v)
	ui.btn("返回标题", func() -> void: store(); get_tree().reload_current_scene(), v)
	ui.focus_first(v)
func rerun() -> void:
	var q = run
	if q is Run:
		start_race(q.id, true)
		resume()
	else:
		start_endless(q.daily, q.seed_)
func quit_run() -> void:
	ui.hint_t = 0.0
	end_run()
	resume()
func go_home() -> void:
	if run:
		end_run()
	else:
		pl.put_perch({"p": world.site("steeple", 32.62), "n": ""})
		cam.snap()
	resume()
func back() -> void:
	if state == "title":
		title()
	else:
		pause()
func settings() -> void:
	var v := ui.panel(780, 800, "设置")
	ui.slider("音乐音量", save.opt.m, func(x: float) -> void: save.opt.m = x; snd.vol.m = x; snd.apply_vol(), v)
	ui.slider("音效音量", save.opt.s, func(x: float) -> void: save.opt.s = x; snd.vol.s = x; snd.apply_vol(), v)
	ui.slider("镜头灵敏度", save.opt.sens, func(x: float) -> void: save.opt.sens = x; pl.sens = x, v, .3, 2.5)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	v.add_child(row)
	ui.lab("画面质量", 24, UI.INK, null, row).custom_minimum_size.x = 220
	for i in 3:
		ui.btn(["流畅","均衡","精细"][i], func() -> void: save.opt.q = i; auto_q = false; quality(i); settings(), row, 22, world.quality == i)
	for q in [["inv","上下反转"],["drag","按住鼠标才转动视角"],["goal","显示目标提示"]]:
		ui.btn("%s：%s" % [q[1], "开" if save.opt[q[0]] else "关"], func() -> void: save.opt[q[0]] = not save.opt[q[0]]; pl.invert = save.opt.inv; goal_dirty(); settings(), v, 23)
	if not OS.has_feature("web"):
		ui.btn("全屏：%s" % ("开" if save.opt.fs else "关"), func() -> void: save.opt.fs = not save.opt.fs; full(save.opt.fs); settings(), v, 23)
	ui.btn("更改按键", keys_menu, v, 23)
	ui.btn("完成", func() -> void: store(); back(), v, 25)
	ui.focus_first(v)
var binding := ""
func keys_menu() -> void:
	var v := ui.panel(860, 820, "按键")
	ui.lab("选择一项后按下新的按键。方向键与手柄始终可用。", 20, UI.INK, null, v)
	var gr := GridContainer.new()
	gr.columns = 2
	gr.add_theme_constant_override("h_separation", 12)
	gr.add_theme_constant_override("v_separation", 8)
	v.add_child(gr)
	Inp.pad = false
	for a in Inp.ACT:
		var b := ui.btn("%s　　%s" % [Inp.NAMES[a], "请按键…" if binding == a else Inp.label(a)], func() -> void: binding = a; keys_menu(), gr, 22, binding == a)
		b.custom_minimum_size.x = 385
	ui.btn("恢复默认", func() -> void: save.opt.keys = {}; Inp.setup(); keys_menu(), v, 22)
	ui.btn("返回", func() -> void: binding = ""; settings(), v, 22)
func _unhandled_key_input(e: InputEvent) -> void:
	if binding != "" and e is InputEventKey and e.pressed:
		save.opt.keys[binding] = e.physical_keycode
		binding = ""
		Inp.setup(save.opt.keys)
		keys_menu()
		get_viewport().set_input_as_handled()
func notebook(tab := 0) -> void:
	open()
	var v := ui.panel(1180, 800, "风闻册")
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	v.add_child(row)
	for i in 4:
		ui.btn(["见闻","收藏","明信片","漆色"][i], notebook.bind(i), row, 23, tab == i)
	ui.btn("合上", resume, row, 23)
	var sc := ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(sc)
	var b := VBoxContainer.new()
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.add_theme_constant_override("separation", 12)
	sc.add_child(b)
	var F: Dictionary = save.F
	match tab:
		0:
			for k in ["w","s","n","e"]:
				para(b, Txt.NAME[Content.ANIMAL[k]], (Txt.GIFT[k][0] + "　" + Txt.keys(Txt.GIFT[k][1])) if F.has("wind_"+k) else {"w":"白垩岗的山坡上画着一匹马，现在被草盖住了大半。","s":"风车田的三座风车都卡住了，叶片上有爪子印。","n":"管风琴崖下面的海里，偶尔会传来低低的哼唱。","e":"琥珀林里的灯笼全灭了，猫头鹰就睡在路的尽头。"}[k], F.has("wind_"+k))
			var left := 0
			for k in Txt.CLUE:
				left += int(not F.has("cl_"+k))
				if F.has("cl_"+k):
					para(b, Txt.CLUE[k][0], Txt.CLUE[k][1], true)
			if left > 0:
				para(b, "还没弄明白的事", "岛上有些地方立着淡蓝色的光柱，那里也许留着那天夜里的痕迹。", false)
		1:
			var md := 0
			for i in 10:
				md += int(F.has("race%d" % i))
			var cl := 0
			for k in Txt.CLUE:
				cl += int(F.has("cl_"+k))
			for q in [["尾羽", int(F.get("fe", 0)), 12],["线索", cl, Txt.CLUE.size()],["小风车", con.pw_count(), con.pw_total],["明信片", save.cards.size(), 10],["航线奖牌", md, 10]]:
				para(b, "%s　%d / %d" % q, "", q[1] >= q[2])
			for q in [["pig","飞猪想知道天上到底有多高。"],["cod","老咸请你敲响海湾里停航船只的船钟。"],["gnome","比尔的红鱼漂被风卷到了搁浅的船那边。"],["scare","麻袋想请你把三只渡鸦赶走。"],["fox","雷纳和你打赌，看你能不能飞完风车田的近道。"],["witch","玛戈的烟囱冷了很久，等你带火去点。"]]:
				if F.has("met_"+q[0]):
					para(b, Txt.NAME[q[0]] + ("　已完成" if F.has("q_"+q[0]) else ""), q[1], F.has("q_"+q[0]))
			para(b, "最佳掠行　%d" % int(F.get("best_skim", 0)), "累计 %d" % int(life_skim), true)
		2:
			var gr := GridContainer.new()
			gr.columns = 3
			gr.add_theme_constant_override("h_separation", 16)
			gr.add_theme_constant_override("v_separation", 14)
			b.add_child(gr)
			for i in 10:
				var c := VBoxContainer.new()
				gr.add_child(c)
				var tr := TextureRect.new()
				tr.custom_minimum_size = Vector2(345, 194)
				tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
				tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
				c.add_child(tr)
				if save.cards.has(str(i)):
					var im := Image.new()
					im.load_jpg_from_buffer(Marshalls.base64_to_raw(save.cards[str(i)]))
					tr.texture = ImageTexture.create_from_image(im)
				else:
					var im := Image.create(4, 4, false, Image.FORMAT_RGB8)
					im.fill(Color("dccfb2"))
					tr.texture = ImageTexture.create_from_image(im)
				ui.lab(Txt.CARD[i] if save.cards.has(str(i)) else "尚未寄出", 21, UI.INK, null, c)
		3:
			for i in 8:
				var has: bool = i == 0 or F.has("paint%d" % i)
				var on: bool = int(F.get("paint", 0)) == i
				var h := HBoxContainer.new()
				h.add_theme_constant_override("separation", 18)
				b.add_child(h)
				for k in ["b","p","e","s"]:
					var sw := ColorRect.new()
					sw.color = Color(Rooster.PAINTS[i][k]) if has else Color("cbbfa4")
					sw.custom_minimum_size = Vector2(34, 52)
					h.add_child(sw)
				var bt := ui.btn(Rooster.PAINTS[i].n + ("　使用中" if on else ""), func() -> void: F.paint = i; pl.bird.set_paint(i); store(); notebook(3), h, 23, on)
				bt.disabled = not has
				bt.custom_minimum_size.x = 230
				ui.lab(Txt.PAINT[i], 21, UI.INK, null, h)
	ui.focus_first(v)
func para(b: Node, h: String, s: String, on: bool) -> void:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	b.add_child(v)
	ui.lab(h, 28, UI.RED if on else Color(UI.INK, .5), ui.title_f, v)
	if s != "":
		var l := ui.lab(s, 22, Color(UI.INK, 1.0 if on else .6), null, v)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = 1060
func map() -> void:
	open()
	var v := ui.panel(860, 850, "")
	var tr := TextureRect.new()
	tr.texture = load("res://assets/tex/map.webp")
	tr.custom_minimum_size = Vector2(720, 720)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT
	v.add_child(tr)
	ui.btn("收起地图", resume, v, 22)
	ui.focus_first(v)
	tr.draw.connect(func() -> void: 
		var s := tr.size.y; var o := Vector2((tr.size.x-s)*.5, 0); var at := func(x: float, z: float) -> Vector2: return o + Vector2((x+800)/1600.0, (z+800)/1600.0)*s
		for q in [["歇风镇",10,300],["白垩岗",-420,60],["风车田",430,120],["管风琴崖",-500,-370],["琥珀林",430,-340],["屏息峰",0,-500],["镜湖",-75,-150],["灯塔",165,610]]: var p: Vector2 = at.call(q[1], q[2]); var w := ui.title_f.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 25).x; tr.draw_string_outline(ui.title_f, p - Vector2(w*.5, 0), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 25, 7, UI.PAPER); tr.draw_string(ui.title_f, p - Vector2(w*.5, 0), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 25, UI.INK)
		for i in 10: if gate_on(i): var a: Array = Run.defs()[i][0]; tr.draw_arc(at.call(a[0], a[1]), 7, 0, TAU, 20, UI.TEAL if not save.F.has("race%d" % i) else UI.GOLD, 3.0, true)
		var gp = con.goal()[1]; if gp != null: tr.draw_circle(at.call(gp.x, gp.z), 9, UI.RED); tr.draw_circle(at.call(gp.x, gp.z), 4, UI.PAPER)
		var p: Vector2 = at.call(pl.position.x, pl.position.z); var f := Vector2(-sin(pl.yaw), -cos(pl.yaw)); var r := Vector2(-f.y, f.x); tr.draw_colored_polygon(PackedVector2Array([p + f*16, p - f*9 + r*9, p - f*4, p - f*9 - r*9]), UI.INK))
func races() -> void:
	var v := ui.panel(900, 830, "航线挑战")
	for i in 10:
		var F: Dictionary = save.F
		var on := gate_on(i)
		var tm := float(F.get("race%d_t" % i, 0))
		var b := ui.btn("%s　　%s　%s" % [Txt.RACE[i], ["尚无奖牌","铜牌","银牌","金牌"][int(F.get("race%d" % i, 0))] if on else "尚未开放", "%.2f 秒" % tm if tm > 0 else ""], func() -> void: resume(); start_race(i, true), v, 22)
		b.disabled = not on
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	ui.btn("返回", back, v, 22)
	ui.focus_first(v)
func endless_menu() -> void:
	if state == "title":
		state = "menu"
	var v := ui.panel(720, 480, "无尽航线")
	var l := ui.lab("海面上石柱林立，风暴会从身后追来。穿过光环可以加速，贴近石柱可以得分，撞上石柱会掉落铆钉。铆钉掉光或被风暴追上，航行即告结束。", 22, UI.INK, null, v)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var F: Dictionary = save.F
	ui.btn("随机航线　　最高分 %d" % int(F.get("end_best", 0)), start_endless.bind(false), v)
	ui.btn("今日航线", start_endless.bind(true), v)
	ui.btn("返回", func() -> void: resume() if save.F.has("tut") else title(), v)
	ui.focus_first(v)
# ---- photos
func postcard(i: int) -> void:
	snd.play("shutter", .8)
	var im := await grab()
	im.resize(640, 360, Image.INTERPOLATE_LANCZOS)
	save.cards[str(i)] = Marshalls.raw_to_base64(im.save_jpg_to_buffer(.82))
	ui.toast("新的明信片", Txt.CARD[i])
	store()
func grab() -> Image:
	ui.visible = false
	await RenderingServer.frame_post_draw
	var im := get_viewport().get_texture().get_image()
	ui.visible = true
	return im
func photo(on: bool) -> void:
	if on:
		state = "photo"
		ui.hud = false
		ui.prompt.visible = false
		var e := cam.global_transform.basis.get_euler()
		ph_yaw = e.y
		ph_pit = e.x
		ui.toast("拍照模式", "")
		ui.hint.text = Txt.keys("移动镜头取景，按〔use〕拍照，按〔pause〕退出")
		ui.hint_t = 4.0
		ui.hud = true
	else:
		state = "play"
		ui.hud = true
		cam.snap()
func _photo_tick(dt: float) -> void:
	var b := Basis.from_euler(Vector3(ph_pit, ph_yaw, 0))
	var v := b.x*Input.get_axis("left","right") + b.z*Input.get_axis("dive","rise") + Vector3.UP*(float(Input.is_action_pressed("jump")) - float(Input.is_action_pressed("dash")))
	var p := cam.position + v*dt*9.0
	if p.distance_to(pl.position) > 40:
		p = pl.position + (p - pl.position).normalized()*40
	p.y = maxf(p.y, world.ground(p.x, p.z) + .5)
	cam.transform = Transform3D(b, p)
	cam.fov = 50
func snap_photo() -> void:
	snd.play("shutter", .9)
	var im := await grab()
	var n := "off-the-steeple-%d.png" % int(Time.get_unix_time_from_system())
	if OS.has_feature("web"):
		ui.toast("网页版无法直接保存照片", "界面会隐藏片刻，请使用系统截图。")
		await get_tree().create_timer(2.6).timeout
		ui.visible = false
		await get_tree().create_timer(5.0).timeout
		ui.visible = true
	else:
		DirAccess.make_dir_recursive_absolute(OS.get_user_data_dir() + "/photos")
		im.save_png("user://photos/" + n)
		ui.toast("照片已保存", OS.get_user_data_dir() + "/photos")
