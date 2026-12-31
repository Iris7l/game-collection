class_name Game extends Node3D
signal over(win)
signal pit(kind)
signal talk(lines, block)
signal hint(k)
signal banner(a, b, c)
const TX := 10.6
const SHOTS := 420
var rng := RandomNumberGenerator.new()
var bul: Bullets
var spr: Bullets
var fx: Fx
var stage: Stage
var cam: Camera3D
var mode := "story"
# ---- 时间 ----
var ts := 1.0
var slow_t := 0.0
var slow_k := 1.0
var time := 0.0
var beat := 0.0
var tick := 0
var acc16 := 0.0
var foe_k := 1.0     # 敌方时间倍率（闹钟）
var alarm_t := 0.0
var running := false
# ---- 玩家 ----
var pilot := "moxie"
var pos := Vector2(0, 5)
var vel := Vector2.ZERO
var ship: MeshInstance3D
var pmat: ShaderMaterial
var alive := false
var hull := 3
var hull_max := 3
var hit_r := 0.10
var graze_r := 0.95
var inv := 0.0
var focus := false
var power := 1
var fire_t := 0.0
var nerve := 1.5
const NMAX := 3.0
var dead_t := 0.0
var dead_len := 1.1
var dead_R := 5.4
var save_t := 0.0
var hype := 30.0
var od := 0.0
var hype_hold := 0.0
var shield := 0
var shield_t := 0.0
var fury := 0.0
var revive := false
var mods := {}
var ghost := Vector2.ZERO
var ghost_t := 0.0
var drones: Array = []
var saws: Array = []
var gas: Array = []
var tm := {}
var fly_in := 0.0
var lamp_on := false
var move_in := Vector2.ZERO
var touch_d := Vector2.ZERO
var want_dead := false
var want_focus := false
var roll := 0.0
# ---- 子弹与掉落 ----
var sx := PackedFloat32Array(); var sy := PackedFloat32Array(); var svx := PackedFloat32Array(); var svy := PackedFloat32Array(); var sd := PackedFloat32Array(); var sl := PackedFloat32Array()
var ss := PackedInt32Array(); var sp := PackedInt32Array(); var sh := PackedInt32Array(); var sc := PackedInt32Array()
var sn := 0
var items: Array = []
# ---- 敌人 ----
var foes: Array[Foe] = []
var boss: Boss = null
var helper: MeshInstance3D = null
var rank := 0.0
var hp_k := 1.0
var bul_k := 1.0
var pal := 0
var pal2 := 1
var spawns: Array = []
var wave_t := 0.0
# ---- 流程 ----
var plan: Array = []
var step_i := 0
var phase := ""
var stage_i := 0
var loop_n := 0
var round_n := 0
var gap_t := 0.0
# ---- 成绩 ----
var score := 0
var scrap := 0
var st := {"kills": 0, "graze": 0, "deads": 0, "shat": 0, "best_shat": 0, "hits": 0, "od": 0, "saves": 0, "time": 0.0, "chain": 0, "boss_hit": 0, "mods": 0, "bosses": []}
var chain := 0
var chain_t := 0.0
var pops: Array = []
var shake := 0.0
var cine := 0.0
var cine_to := 0.0
var cam_x := 0.0
var fail_t := -1.0
var win_t := -1.0
var fdmg := 1.0
var target_foe: Foe = null
var freeze_bul := false
var boss_on := false
var boss_done := false

func _ready() -> void:
	bul = Bullets.new(); add_child(bul)
	spr = Bullets.new(); spr.setup(700, 4, 0.0); add_child(spr)
	fx = Fx.new(); add_child(fx)
	cam = Camera3D.new(); cam.fov = 35; cam.near = 1.0; cam.far = 260.0; add_child(cam)
	for a in [0]: 
		sx.resize(SHOTS); sy.resize(SHOTS); svx.resize(SHOTS); svy.resize(SHOTS); sd.resize(SHOTS); sl.resize(SHOTS); ss.resize(SHOTS); sp.resize(SHOTS); sh.resize(SHOTS); sc.resize(SHOTS)
	set_cam(0.0)

func mod(k: String) -> int: return mods.get(k, 0)

func begin(m: String, p: String, seed_v: int) -> void:
	mode = m; pilot = p; rng.seed = seed_v
	var d: Dictionary = D.PILOTS[p]
	ship = G.model(d.ship, true); pmat = ship.material_override; add_child(ship); ship.scale = Vector3.ONE * 0.72; (pmat.next_pass as ShaderMaterial).set_shader_parameter("ink", Color("fff4d8")); (pmat.next_pass as ShaderMaterial).set_shader_parameter("width", 2.8)
	hull_max = d.hull + G.up("hull") - G.heat("frail"); hull_max = maxi(1, hull_max)
	if G.save.diff == 0: hull_max += 2
	hull = hull_max; nerve = 1.5 + 0.5 * G.up("nerve"); revive = G.up("revive") > 0
	if p == "rook": add_mod("saw", false); 
	if p == "pepper": add_mod("gas", false)
	recalc(); alive = true; running = true; fly_in = 1.6; pos = Vector2(0, 12)
	match mode:
		"story", "daily": plan_stage(int(G.args.get("stage", "1")) - 1)
		"endless": plan_round()
		"rush": stage_i = 0; plan_rush()
	next_step()

func diff_k() -> float: return [0.72, 1.0, 1.28][G.save.diff]

func set_stage(i: int) -> void:
	stage_i = i
	if stage: stage.queue_free()
	stage = Stage.new(); add_child(stage); stage.setup(i, self)
	pal = [0, 0, 5, 0, 1][i]; pal2 = [1, 2, 1, 4, 3][i]

func set_rank(r: float) -> void:
	rank = r * (0.55 if G.save.diff == 0 else 1.0) + (0.8 if G.save.diff == 2 else 0.0) + (0.5 if G.heat("rush") else 0.0)
	hp_k = 1.3 * (1.0 + r * 0.42 + maxf(0.0, r - 4.0) * 0.35) * (1.3 if G.heat("tough") else 1.0) * [0.85, 1.0, 1.1][G.save.diff]
	bul_k = [0.8, 1.0, 1.1][G.save.diff] * (1.16 if G.heat("fast") else 1.0) * (1.0 + minf(r, 10.0) * 0.022)

func plan_stage(i: int) -> void:
	set_stage(i); set_rank(float(i)); var dk: Array = Waves.DECK[i]
	var a: Array = dk[0].duplicate(); var b: Array = dk[2].duplicate(); shuffle(a); shuffle(b)
	if i == 0: a = ["snake", "rain", "patrol"]
	# 每关混入一张随机牌，保证每趟都不同
	var ex: Array = Waves.ALL.duplicate(); if i < 2: for z in ["dump", "dozer", "bus", "medic", "heli"]: ex.erase(z)
	if i == 0: for z in ["lights", "snipers", "swarm"]: ex.erase(z)
	b.insert(1, ex[rng.randi() % ex.size()])
	plan = [["title"]]
	for j in a.size(): plan.append(["wave", a[j]] if i == 0 or j == 0 else ["wave", a[j], ex[rng.randi() % ex.size()]])
	plan.append(["wave", dk[1]]); plan.append(["pit", "mid"])
	for j in b.size(): plan.append(["wave", b[j]] if j == 0 and i < 2 else ["wave", b[j], ex[rng.randi() % ex.size()]])
	if i == 4: plan.append(["wave", "heli", "swarm"])
	plan.append(["boss", D.STAGES[i].boss]); plan.append(["next"])
	if G.args.has("boss"): plan = [["title"], ["boss", D.STAGES[i].boss], ["next"]]
	step_i = 0

func plan_round() -> void:
	round_n += 1; var i := (round_n - 1) % 5
	if round_n == 1 or stage_i != i: set_stage(i)
	set_rank(float(round_n - 1) * 0.55 + 0.4)
	var a: Array = Waves.ALL.duplicate(); shuffle(a)
	plan = [["round"], ["wave", a[0]], ["wave", a[1], a[3]], ["wave", a[2], a[4]]]
	if round_n % 2 == 0: plan.append(["wave", Waves.DECK[rng.randi() % 5][1]])
	if round_n % 3 == 0: plan.append(["boss", D.STAGES[(round_n / 3 - 1) % 5].boss])
	plan.append(["pit", "mid"]); plan.append(["nextround"]); step_i = 0

func plan_rush() -> void:
	set_stage(stage_i); set_rank(float(stage_i) * 0.9)
	plan = [["title"], ["pit", "mid"], ["pit", "mid"], ["boss", D.STAGES[stage_i].boss], ["next"]]
	if stage_i > 0: plan.remove_at(2)
	step_i = 0

func shuffle(a: Array) -> void:
	for i in range(a.size() - 1, 0, -1):
		var j := rng.randi() % (i + 1); var q = a[i]; a[i] = a[j]; a[j] = q

func next_step() -> void:
	if step_i >= plan.size(): return
	var s: Array = plan[step_i]; step_i += 1; phase = s[0]
	match s[0]:
		"title":
			G.music(D.STAGES[stage_i].mus); banner.emit(D.STAGES[stage_i].name, D.STAGES[stage_i].sub, "stage"); gap_t = 3.2
			if mode == "story":
				var k := "s%d" % (stage_i + 1)
				if stage_i == 0 and pilot != "moxie": k = pilot + "_s"
				elif stage_i == 0 and G.save.runs > 0: k = "s1b" if int(G.save.runs) % 2 else "s1c"
				talk.emit(D.TALK[k], false)
			if G.save.runs == 0 and stage_i == 0: hint.emit("move")
		"round":
			G.music(D.STAGES[stage_i].mus); banner.emit("第 %d 轮" % round_n, "加时赛", "stage"); gap_t = 2.4
		"wave":
			spawns = Waves.make(s[1], self)
			if s.size() > 2: # 后半程两张牌叠在一起
				for q in Waves.make(s[2], self): spawns.append([q[0] + 7.0, q[1], q[2], q[3]])
			spawns.sort_custom(func(a, b): return a[0] < b[0]); wave_t = 0.0
		"pit": gap_t = 1.4
		"boss": boss_on = false; gap_t = 2.4; G.sfx("warn", -2); banner.emit("警告", "拖车头目接近", "warn"); G.music("final" if s[1] == "meter" else "boss")
		"next": gap_t = 1.6
		"nextround": plan_round(); next_step()

func flow(dt: float) -> void:
	wave_t += dt
	match phase:
		"title", "round":
			gap_t -= dt
			if gap_t <= 0: next_step()
		"wave":
			var b := wave_t * G.bpm / 60.0
			while spawns and spawns[0][0] <= b:
				var s: Array = spawns.pop_front(); spawn(s[1], s[2], s[3])
			if spawns.is_empty() and (foes.size() <= 1 or wave_t > 26.0) and not foes.any(func(f): return f.elite or f.big) or wave_t > 34.0: next_step()
			if stage_i == 0 and G.save.runs == 0:
				if step_i == 3: hint.emit("focus")
				if step_i == 4 : hint.emit("graze")
				if step_i == 5 or st.graze > 25: hint.emit("dead")
		"pit":
			if foes.is_empty() or gap_t < -4.0:
				if gap_t > 0.6: vacuum()
				gap_t -= dt
				if gap_t <= 0: phase = "wait"; bul.clear_all(); running = false; pit.emit("mid")
			else: gap_t -= dt * 0.5
		"boss":
			gap_t -= dt
			if not boss_on:
				if gap_t <= 0.0: boss_on = true; boss_done = false; start_boss(plan[step_i - 1][1])
			elif boss_done and gap_t <= 0: boss = null; phase = "x"; next_step()
		"next":
			gap_t -= dt; vacuum()
			if gap_t <= 0:
				if stage_i == 4: win_t = 2.0; phase = "win"
				else: phase = "wait"; running = false; bul.clear_all(); pit.emit("stage")
		"win":
			win_t -= dt
			if win_t <= 0 and running: running = false; over.emit(true)

func pit_done(kind: String) -> void:
	running = true
	if kind == "stage":
		boss = null; hull = mini(hull_max, hull + 1); fly_in = 1.6; pos = Vector2(pos.x * 0.3, 12)
		if mode == "rush": stage_i += 1; plan_rush()
		else: plan_stage(stage_i + 1)
	inv = maxf(inv, 1.5); next_step()

func spawn(k: String, p: Vector2, m: Dictionary) -> Foe:
	var f := Foe.new(); add_child(f); f.setup(self, k, p, m); foes.append(f); return f

func start_boss(id: String) -> void:
	for f in foes: f.gone = true
	boss = Boss.new(); add_child(boss); boss.begin(self, id); foes.append(boss); st.boss_hit = 0

# ---------- 发弹辅助 ----------
func shot(p: Vector2, a: float, v: float, s := 0, c := 0, op := {}) -> void: bul.add(p.x, p.y, a, v * bul_k, s, c, op)
func fan(p: Vector2, a: float, k: int, spread: float, v: float, s := 0, c := 0, op := {}) -> void:
	for i in k: bul.add(p.x, p.y, a + (0.0 if k == 1 else (float(i) / (k - 1) - 0.5) * spread), v * bul_k, s, c, op)
func ring(p: Vector2, k: int, v: float, s := 0, c := 0, a0 := 0.0, op := {}) -> void:
	for i in k: bul.add(p.x, p.y, a0 + TAU * i / k, v * bul_k, s, c, op)
func bullet_event(i: int) -> void:
	var e := bul.ev[i]; bul.evt[i] = 1e9; bul.ev[i] = 0; var bx := bul.x[i]; var by := bul.y[i]
	match e:
		1: # 停顿后瞄准玩家
			var a := (target(Vector2(bx, by)) - Vector2(bx, by)).angle(); set_vel(i, a, 5.4 * bul_k)
		2: # 裂开
			for j in 5: bul.add(bx, by, bul.an[i] + (j - 2) * 0.42, 3.9 * bul_k, 0, pal2)
			bul.age[i] = 99.0
		3: set_vel(i, bul.an[i], 4.6 * bul_k)
		4: ring(Vector2(bx, by), 10, 3.2, 0, pal2, bul.an[i]); bul.age[i] = 99.0
		5: set_vel(i, PI / 2, 3.6 * bul_k)
		6: set_vel(i, bul.an[i] + PI / 2, 3.4 * bul_k)
		7: set_vel(i, bul.an[i] + PI, 3.8 * bul_k)
func set_vel(i: int, a: float, v: float) -> void: bul.an[i] = a; bul.sp[i] = v; bul.fl[i] &= ~4; bul.vx[i] = cos(a) * v; bul.vy[i] = sin(a) * v
func target(from: Vector2) -> Vector2:
	if ghost_t > 0.0: return ghost
	return pos
func heal_near(f: Foe) -> void:
	var best: Foe = null
	for q in foes:
		if q != f and q.hp < q.mhp and not q.boss and (best == null or q.pos.distance_squared_to(f.pos) < best.pos.distance_squared_to(f.pos)): best = q
	if best:
		best.hp = minf(best.mhp, best.hp + best.mhp * 0.16); G.sfx("heal", -14)
		for i in 6: fx.p(0, lerpf(f.pos.x, best.pos.x, i / 5.0), lerpf(f.pos.y, best.pos.y, i / 5.0), 0, 0, 0.7, 0.4, Color("7dffb0"))

# ---------- 配件 ----------
func add_mod(id: String, snd := true) -> void:
	mods[id] = mod(id) + 1
	if snd: st.mods += 1; G.save.mods[id] = int(G.save.mods.get(id, 0)) + 1
	match id:
		"heart": hull_max += 1; hull += 1
		"fix": hull = mini(hull_max, hull + 1)
		"shield": shield = 1
		"drone":
			var d := G.model("e_camera"); d.scale = Vector3.ONE * 0.34; add_child(d); drones.append({"n": d, "p": pos})
	recalc()

func recalc() -> void:
	var d: Dictionary = D.PILOTS[pilot]
	hit_r = 0.10 * (1.0 - 0.22 * mod("small"))
	graze_r = (0.95 if pilot != "rook" else 1.3) * (1.0 + 0.28 * mod("wing"))
	dead_len = 1.1 + 0.3 * mod("tomb"); dead_R = 5.4 + 1.7 * mod("tomb") + (0.8 if pilot == "moxie" else 0.0)
	var want := mod("saw") * 2 if mod("saw") else 0
	while saws.size() < want:
		var s := G.model("tireB"); s.scale = Vector3.ONE * 0.8; add_child(s); saws.append(s)

func args_skip() -> bool: return G.args.has("phase")
func dmg_k() -> float:
	var k := 1.0 + 0.09 * G.up("dmg") + mod("vinyl") * 0.055 * (lv() - 1)
	if od > 0: k *= 1.5 + 0.35 * mod("crown")
	if focus: k *= 1.0 + 0.14 * mod("coffee")
	if fury > 0: k *= 1.4
	return k
func lv() -> int: return 5 if od > 0 else mini(5, 1 + int(hype / 25.0))

# ---------- 主循环 ----------
func _process(rd: float) -> void:
	rd = minf(rd, 0.05)
	if G.args.has("fast"): rd = 1.0 / 60.0
	if slow_t > 0.0: slow_t -= rd; ts = lerpf(ts, slow_k, 1.0 - exp(-30 * rd))
	else: ts = lerpf(ts, 1.0, 1.0 - exp(-9.0 * rd))
	var dt := rd * ts
	if not running: dt = 0.0
	time += dt; st.time += dt
	spr.o = 0
	if running or fail_t >= 0:
		var db := rd * G.bpm / 60.0 * (ts if ts < 0.5 else 1.0); beat += db; acc16 += db * 4.0
		if alarm_t > 0: alarm_t -= dt; foe_k = lerpf(foe_k, 0.35, 0.2)
		else: foe_k = lerpf(foe_k, 1.0, 0.1)
		player(dt, rd)
		while acc16 >= 1.0:
			acc16 -= 1.0; tick += 1
			if foe_k > 0.6 or tick % 3 == 0:
				for f in foes: if not f.gone: f.beat16(tick)
			on_tick()
		var ed := dt * foe_k
		if bul.step(0.0 if freeze_bul else ed, self) and alive: on_hit()
		update_foes(ed); update_shots(dt); update_items(dt); update_mods(dt)
		flow(dt)
	else: bul.step(0.0, self)
	draw_extra()
	fx.step(dt); bul.flush(time); spr.flush(time)
	if stage: stage.upd(dt, beat)
	camera(rd)
	chain_t -= dt
	if chain_t <= 0: chain = 0
	for i in range(pops.size() - 1, -1, -1):
		pops[i].t += rd
		if pops[i].t > 0.9: pops.remove_at(i)
	if fail_t >= 0.0:
		fail_t -= rd
		if fail_t < 0.0: running = false; over.emit(false)
	G.layer = move_toward(G.layer, 0.12 if (dead_t > 0.0 or fail_t >= 0) else (0.3 if lv() == 1 else 1.0), rd * (5.0 if dead_t > 0 else 1.4))

func on_tick() -> void:
	if mod("bass") and alive and tick % (32 - 6 * mod("bass")) == 0 and dead_t <= 0:
		var R := 2.0 + 0.35 * mod("bass"); fx.p(1, pos.x, pos.y, 0, 0, R * 1.15, 0.4, Color("b45cff")); G.sfx("pulse", -9); wipe(pos, R, false)
		for f in foes: if f.pos.distance_to(pos) < R + 1.5: damage(f, 6.0 * mod("bass") * (1 + rank * 0.4), f.pos)

func player(dt: float, rd: float) -> void:
	inv = maxf(0.0, inv - dt); fury = maxf(0.0, fury - dt)
	if fly_in > 0.0:
		fly_in -= dt; pos.y = lerpf(pos.y, 4.2, 1.0 - exp(-3.5 * dt)); inv = 0.6
	if fail_t >= 0.0: ship.visible = false; return
	var d: Dictionary = D.PILOTS[pilot]
	var mv := Vector2.ZERO
	if G.bot: mv = bot_dir()
	else:
		mv = Input.get_vector("left", "right", "up", "down"); focus = Input.is_action_pressed("focus") or want_focus
		if Input.is_action_just_pressed("dead"): want_dead = true
	var fk := 0.45 + 0.09 * mod("coffee")
	var v: float = d.sp * (1.0 + 0.07 * mod("nitro")) * (fk if focus else 1.0)
	if dead_t > 0.0: v *= 0.35
	var o := pos
	if save_t <= 0.0:
		pos += mv.limit_length(1.0) * v * dt
		if touch_d != Vector2.ZERO: pos += touch_d.limit_length(maxf(v * rd * 1.7, 0.001)); touch_d = Vector2.ZERO
	pos.x = clampf(pos.x, -TX, TX)
	if fly_in <= 0: pos.y = clampf(pos.y, -7.2, 6.9)
	vel = (pos - o) / maxf(dt, 0.0001)
	# 抢先装死
	if save_t > 0.0:
		save_t -= rd; slow_t = 0.05; slow_k = 0.06
		if (want_dead or G.save.auto_dead or (G.bot and rng.randf() < 0.05)) and nerve >= 1.0:
			save_t = 0.0; slow_t = 0; st.saves += 1; pop(pos, "死里逃生", Color("ffd21f"), 1.3); score += 2000 * lv(); play_dead()
		elif save_t <= 0.0: really_hit()
	elif want_dead and dead_t <= 0.0 and alive and fly_in <= 0:
		if nerve >= 1.0: play_dead()
		else: G.sfx("buzzer", -12, 1.4)
	want_dead = false
	if dead_t > 0.0:
		dead_t -= dt
		if dead_t <= 0.0: wake()
	# 外观
	ship.position = Vector3(pos.x, 0, pos.y); ship.visible = inv <= 0.0 or fly_in > 0 or fmod(time, 0.14) < 0.09 or dead_t > 0
	if dead_t > 0.0:
		roll += dt * 7.0; ship.rotation = Vector3(sin(roll) * 0.3, roll * 0.5, PI + sin(roll * 0.7) * 0.4); pmat.set_shader_parameter("grey", 0.75)
	else:
		var b := clampf(-vel.x * 0.055, -0.55, 0.55); ship.rotation.z = lerp_angle(ship.rotation.z, b, 1.0 - exp(-14 * dt)); ship.rotation.y = lerp_angle(ship.rotation.y, b * 0.25, 0.2); ship.rotation.x = lerp_angle(ship.rotation.x, 0.12 + clampf(vel.y * 0.015, -0.2, 0.2), 0.2); pmat.set_shader_parameter("grey", 0.0)
	pmat.set_shader_parameter("flash", 0.5 * maxf(0.0, sin(time * 30.0)) if od > 0 and fmod(time, 0.5) < 0.1 else 0.0)
	# 尾焰
	if dt > 0 and dead_t <= 0:
		for s in [-1, 1]: fx.p(0, pos.x + s * 0.42, pos.y + 0.95, 0, 7.0, 0.42 + 0.1 * sin(time * 60), 0.14, d.col if od <= 0 else Color("ffe14a"))
	# 热度
	if od > 0.0:
		od -= dt
		if od <= 0: hype = 55.0
	else:
		hype_hold -= dt
		if hype_hold <= 0.0 and phase in ["wave", "boss"]: hype = maxf(0.0, hype - dt * (3.0 + hype * 0.035) * (1.7 if G.heat("cool") else 1.0))
		if hype >= 100.0: overdrive()
	# 射击
	if alive and dead_t <= 0.0 and fly_in <= 0.3 and save_t <= 0:
		fire_t -= dt * (1.0 + 0.09 * mod("nitro") + (0.35 if fury > 0 else 0.0) + 0.12 * mod("crown") * int(od > 0))
		if fire_t <= 0.0: fire_t += 0.1; fire()

func add_hype(v: float) -> void:
	if od > 0.0: return
	hype = minf(100.0, hype + v); hype_hold = 2.2
func overdrive() -> void:
	od = 9.0; st.od += 1; G.sfx("od", 0); banner.emit("满载狂飙", "", "od"); shake = maxf(shake, 0.4); fx.p(1, pos.x, pos.y, 0, 0, 9, 0.7, Color("ffd21f")); wipe(pos, 4.0, true)
func add_nerve(v: float) -> void:
	var o := int(nerve); nerve = minf(NMAX, nerve + v)
	if int(nerve) > o: G.sfx("ready", -6); fx.p(1, pos.x, pos.y, 0, 0, 2.2, 0.4, Color("c9a6ff"))
func graze(x: float, y: float) -> void:
	st.graze += 1; score += 25 * lv(); add_hype(0.42); add_nerve(0.017 * (1.0 + 0.3 * mod("wing") + 0.2 * G.up("gain")))
	fx.p(3, x, y, (x - pos.x) * 6, (y - pos.y) * 6, 0.16, 0.2, Color("e8f4ff")); G.sfx("graze", -13, 1.0 + randf() * 0.25, 35)
	if od > 0 and rng.randf() < 0.3: drop(x, y, 1)

func shoot(x: float, y: float, a: float, v: float, d: float, shape := 10, c := 2, home := 0, pierce := 0, life := 1.6) -> void:
	if sn >= SHOTS: return
	var i := sn; sn += 1; sx[i] = x; sy[i] = y; svx[i] = cos(a) * v; svy[i] = sin(a) * v; sd[i] = d; ss[i] = shape; sc[i] = c; sh[i] = home; sp[i] = pierce; sl[i] = life

func fire() -> void:
	var up := -PI / 2; var pc := mod("spray"); var pw := power; var d := 1.0 + 0.13 * (pw - 1)
	var bar := 2 + mod("twin") + int(pw >= 3) + int(pw >= 6); var w := 0.30 if not focus else 0.2; var col := {"moxie": 2, "rook": 1, "pepper": 4}[pilot] as int
	if od > 0: col = 5
	for i in bar: 
		var u := i - (bar - 1) * 0.5; shoot(pos.x + u * w, pos.y - 0.9 + absf(u) * 0.18, up + u * (0.022 if not focus else 0.0), 30.0, d, 10, col, 0, pc)
	var sct := mod("scatter") + int(pw >= 4) + int(pilot == "pepper")
	for j in sct:
		for s in [-1, 1]: shoot(pos.x + s * 0.5, pos.y - 0.4, up + s * (0.16 + j * 0.15) * (0.45 if focus else 1.0), 27.0, d * 0.62, 10, col, 0, pc)
	if int(time * 10) % 2 == 0:
		for q in drones: shoot(q.p.x, q.p.y - 0.4, up, 28.0, d * 0.9, 10, 1, 0, pc)
	fx.p(0, pos.x, pos.y - 1.1, 0, 0, 0.6, 0.05, G.COLS[col]); G.sfx("shot%d" % (randi() % 3), -21, 1.0, 85)

func update_shots(dt: float) -> void:
	var fc := foes.size(); var kx := PackedFloat32Array(); var ky := PackedFloat32Array(); var kr := PackedFloat32Array()
	for f in foes: kx.append(f.pos.x); ky.append(f.pos.y); kr.append(f.r + 0.18 if not f.gone and not f.is_inv() else -9.0)
	var bc := mod("bounce"); var close := mod("fist")
	for i in range(sn - 1, -1, -1):
		sl[i] -= dt; var x := sx[i]; var y := sy[i]; var vx := svx[i]; var vy := svy[i]
		if sh[i] > 0 and fc > 0:
			var b := -1; var bd := 1e9
			for j in fc:
				if kr[j] > 0:
					var q := (kx[j] - x) * (kx[j] - x) + (ky[j] - y) * (ky[j] - y)
					if q < bd: bd = q; b = j
			if b >= 0:
				var v := sqrt(vx * vx + vy * vy); var a := rotate_toward(atan2(vy, vx), atan2(ky[b] - y, kx[b] - x), dt * (4.5 + sh[i] * 2.5)); vx = cos(a) * v; vy = sin(a) * v; svx[i] = vx; svy[i] = vy
			if ss[i] == 13 and randf() < 0.4: fx.p(2, x, y, 0, 0, 0.28, 0.3, Color("ffb070"), randf())
		x += vx * dt; y += vy * dt; sx[i] = x; sy[i] = y
		var rm: bool = sl[i] <= 0.0 or y < -9.6 or y > 11.0 or absf(x) > 14.0
		if not rm:
			for j in fc:
				var r := kr[j]; var dx := kx[j] - x; var dy := ky[j] - y
				if r > 0 and dx * dx + dy * dy < r * r:
					var f := foes[j]; var d := sd[i]
					if close and f.pos.distance_to(pos) < 4.6: d *= 1.0 + 0.28 * close
					if ss[i] == 13: fx.boom(x, y, 0.5, Color("ff7a2a")); splash(Vector2(x, y), 1.5, d * 0.5, f)
					damage(f, d * dmg_k(), Vector2(x, y))
					if f.gone: kr[j] = -9.0
					if bc and ss[i] == 10 and rng.randf() < 0.16 * bc: shoot(x, y, rng.randf() * TAU, 24.0, d * 0.8, 10, 4, 3, 0, 0.7)
					if sp[i] > 0 and ss[i] != 13: sp[i] -= 1; sx[i] = x + vx * 0.05; sy[i] = y - r * 1.3
					else: rm = true
					break
		if rm:
			sn -= 1
			if i != sn: sx[i] = sx[sn]; sy[i] = sy[sn]; svx[i] = svx[sn]; svy[i] = svy[sn]; sd[i] = sd[sn]; sl[i] = sl[sn]; ss[i] = ss[sn]; sp[i] = sp[sn]; sh[i] = sh[sn]; sc[i] = sc[sn]
			continue
		var v2 := maxf(0.01, sqrt(vx * vx + vy * vy)); var ca := vx / v2; var sa := vy / v2; var z := 0.52 if ss[i] == 10 else 0.6
		var cc: Color = G.COLS[sc[i]]; cc.a = 0.78 if ss[i] == 10 else 1.0
		spr.put(x, y, ca * z, sa * z, -sa * z * 0.72, ca * z * 0.72, cc, ss[i], sl[i])

func damage(f: Foe, d: float, at: Vector2, fxs := true) -> void:
	if f.gone or f.is_inv(): return
	if mod("dice") and rng.randf() < 0.07 * mod("dice"): d *= 3.0; if fxs: fx.p(5, at.x, at.y, 0, 0, 0.6, 0.14, Color("ff4a4a"), randf())
	if (f.big or f.boss or f.elite) and mod("weak"): d *= 1.0 + 0.15 * mod("weak")
	f.hurt(d)
	if fxs:
		if randf() < 0.5: fx.spark(at.x, at.y, Color("fff0b8"), 1, 9.0)
		G.sfx("tick0", -24, 0.9 + randf() * 0.3, 60)
		if mod("arc") and rng.randf() < 0.07 * mod("arc"): arc(f, d * 2.0)
	if f.hp <= 0.0 and not f.boss: destroy(f)

func arc(f: Foe, d: float) -> void:
	var from := f; var used := [f]
	for z in 1 + mod("arc"):
		var b: Foe = null
		for q in foes: if not q.gone and not used.has(q) and q.pos.distance_to(from.pos) < 7.0 and (b == null or q.pos.distance_to(from.pos) < b.pos.distance_to(from.pos)): b = q
		if b == null: 
			if z == 0: b = f
			else: return
		bolt(from.pos if z else pos, b.pos); used.append(b); damage(b, d, b.pos, false); from = b
	G.sfx("zap", -14, 1.2, 120)
func bolt(a: Vector2, b: Vector2) -> void:
	var p := a
	for i in 6:
		var q := a.lerp(b, (i + 1) / 6.0) + (Vector2(randf_range(-0.4, 0.4), randf_range(-0.4, 0.4)) if i < 5 else Vector2.ZERO)
		var v := (q - p); fx.p(3, (p.x + q.x) / 2, (p.y + q.y) / 2, v.x * 0.01, v.y * 0.01, v.length() * 0.62, 0.16, Color("7fe9ff")); p = q
func splash(p: Vector2, R: float, d: float, ex: Foe = null) -> void:
	for f in foes: if f != ex and not f.gone and f.pos.distance_to(p) < R + f.r: damage(f, d * dmg_k(), f.pos, false)

func destroy(f: Foe) -> void:
	f.gone = true; st.kills += 1; chain += 1; chain_t = 1.6; st.chain = maxi(st.chain, chain)
	var near := f.pos.distance_to(pos) < 4.6; var h := 1.3 if not f.big else 9.0
	add_hype(h * (1.0 + 0.4 * mod("fist") * int(near)) + (3.0 if f.elite else 0.0)); add_nerve(0.012 + (0.05 if near else 0.0) + (0.25 if f.big or f.elite else 0.0))
	var s := f.score * lv() * (1 + mini(chain, 40) / 10); score += s
	pop(f.pos, G.fmt(s), Color("ffd21f") if lv() >= 4 else Color.WHITE, 0.7 + minf(0.5, f.r * 0.25))
	fx.boom(f.pos.x, f.pos.y, f.r * 1.1, G.COLS[5] if not f.big else G.COLS[2])
	if f.big or f.elite: fx.tickets(f.pos.x, f.pos.y, 10); G.sfx("boom_m", -5); shake = maxf(shake, 0.5); slow(0.07, 0.15); wipe(f.pos, 4.5, true); item(f.pos, "plug")
	else: G.sfx("pop%d" % (randi() % 2), -9, 0.9 + randf() * 0.25, 40); shake = maxf(shake, 0.09)
	if chain > 2: G.sfx("chain", -15, pow(2.0, float([0, 2, 4, 7, 9][chain % 5] + 12 * mini(chain / 5 % 3, 2)) / 12.0) * 0.8, 30)
	drop(f.pos.x, f.pos.y, f.scrap + (rng.randi() % 2 if mod("paw") else 0) + mod("paw") * int(f.big))
	if mod("paw") and rng.randf() < 0.12 * mod("paw"): wipe(f.pos, 3.0, true)
	if mod("fire") and rng.randf() < 0.3 + 0.2 * mod("fire"): fx.p(1, f.pos.x, f.pos.y, 0, 0, 2.6, 0.35, Color("ff5a1f")); call_deferred("splash", f.pos, 2.0 + 0.3 * mod("fire"), 5.0 * mod("fire") * (1 + rank * 0.35), f)
	if G.heat("spite") and f.pos.y < 3.0: fan(f.pos, (pos - f.pos).angle(), 3, 0.4, 4.4, 0, pal)

func wipe(p: Vector2, R: float, gain: bool) -> void:
	for i in range(bul.n - 1, -1, -1):
		var dx := bul.x[i] - p.x; var dy := bul.y[i] - p.y
		if dx * dx + dy * dy < R * R:
			if gain and rng.randf() < 0.5: drop(bul.x[i], bul.y[i], 1)
			elif randf() < 0.4: fx.p(2, bul.x[i], bul.y[i], 0, 0, 0.3, 0.3, G.COLS[bul.col[i]], randf())
			bul.kill(i)

# ---------- 装死 ----------
func play_dead() -> void:
	nerve -= 1.0; dead_t = dead_len; st.deads += 1; roll = 0.0; inv = 0.0
	G.sfx("dead", -2); slow(0.12, 0.25); fx.p(1, pos.x, pos.y, 0, 0, dead_R * 1.1, 0.5, Color("c9a6ff")); shake = maxf(shake, 0.2)
	for b in bul.beams: if b.t > b.warn: b.off = true
	for i in 6: var a := randf() * TAU; fx.p(2, pos.x, pos.y, cos(a) * 3, sin(a) * 3, 0.5, 0.6, Color("8a8296"), randf())

func wake() -> void:
	dead_t = 0.0; inv = 0.7; var k := 0; var cap := 46
	for i in range(bul.n - 1, -1, -1):
		if bul.fl[i] & 2:
			k += 1; var x := bul.x[i]; var y := bul.y[i]
			if k <= cap: shoot(x, y, (Vector2(x, y) - pos).angle(), 17.0, (2.6 if pilot != "moxie" else 3.4) * (1.0 + 0.12 * rank), 10, 3, 4, 0, 2.2)
			if k % 2 == 0: drop(x, y, 1)
			fx.spark(x, y, Color("d8c8ff"), 1, 6.0); bul.kill(i)
	st.shat += k; st.best_shat = maxi(st.best_shat, k); score += k * 40 * lv(); add_hype(minf(24.0, 4.0 + k * 0.35))
	if k > 9: pop(pos + Vector2(0, -1.4), "粉碎 %d" % k, Color("d8b8ff"), 1.0 + minf(0.7, k * 0.008))
	G.sfx("wake", -1); shake = maxf(shake, 0.55); fx.boom(pos.x, pos.y, 1.0, Color("b45cff")); fx.p(1, pos.x, pos.y, 0, 0, dead_R * 1.3, 0.55, Color("d8b8ff"))
	for f in foes: if not f.gone and f.pos.distance_to(pos) < dead_R + f.r: damage(f, 14.0 * (1.0 + 0.4 * rank), f.pos)
	if mod("skull"):
		for f in foes: if not f.gone: damage(f, 11.0 * mod("skull") * (1.0 + 0.4 * rank), f.pos); fx.p(5, f.pos.x, f.pos.y, 0, 0, 1.2, 0.25, Color.WHITE, randf())
	if mod("alarm"): alarm_t = 1.0 + 0.9 * mod("alarm"); G.sfx("ding", -6)
	if mod("ghost"): ghost = pos; ghost_t = 2.0 + 1.6 * mod("ghost")
	if mod("tomb"): G.sfx("bell", -14)

func on_hit() -> void:
	if inv > 0.0 or save_t > 0.0 or dead_t > 0.0: return
	if shield > 0:
		shield -= 1; shield_t = 26.0 - 6.0 * mod("shield"); inv = 1.0; G.sfx("glass", -3); fx.p(1, pos.x, pos.y, 0, 0, 3, 0.4, Color("ff5a5a")); wipe(pos, 3.0, true); return
	if nerve >= 1.0 and not G.heat("insom") and save_t <= 0.0:
		save_t = 0.24 if G.save.diff else 0.4; G.sfx("tick", 0, 0.6); return
	really_hit()

func really_hit() -> void:
	hull -= 1; st.hits += 1; st.boss_hit += 1; inv = 2.4; hype = maxf(0.0, hype - 34.0); od = 0.0; power = maxi(1, power - 1); nerve = minf(NMAX, nerve + 0.5)
	G.sfx("hurt", 0); G.duck = 0.25; shake = 1.0; slow(0.35, 0.12); fx.boom(pos.x, pos.y, 1.2, Color("ff3a3a")); wipe(pos, 5.0, false)
	if G.args.has("god"): hull = maxi(hull, 1)
	if hull <= 0:
		if revive: revive = false; hull = 2; nerve = NMAX; pop(pos, "换张身份证", Color("7dffb0"), 1.3); G.sfx("heal", 0); wipe(pos, 30, true)
		else:
			alive = false; fail_t = 2.0; slow(1.6, 0.25); G.sfx("boom_l", -2); fx.boom(pos.x, pos.y, 2.4, Color("ff8a2b")); fx.tickets(pos.x, pos.y, 26)

func slow(t: float, k: float) -> void: slow_t = maxf(slow_t, t); slow_k = k
func pop(p: Vector2, s: String, c: Color, z := 1.0) -> void:
	if pops.size() > 26: pops.pop_front()
	pops.append({"p": p, "s": s, "c": c, "z": z, "t": 0.0})

# ---------- 掉落 ----------
func drop(x: float, y: float, k: int) -> void:
	for i in k:
		if items.size() > 150: return
		var a := randf() * TAU; items.append({"x": x, "y": y, "vx": cos(a) * 3.5, "vy": sin(a) * 3.5 - 1.0, "k": "nut", "t": randf(), "g": false})
func item(p: Vector2, k: String) -> void: items.append({"x": p.x, "y": p.y, "vx": 0.0, "vy": -2.5, "k": k, "t": 0.0, "g": false})
func vacuum() -> void: for it in items: it.g = true
func update_items(dt: float) -> void:
	var R := 2.3 * (1.0 + 0.3 * G.up("mag") + 0.8 * mod("magnet")) * (1.5 if focus else 1.0)
	for i in range(items.size() - 1, -1, -1):
		var it: Dictionary = items[i]; it.t += dt; var dx: float = pos.x - it.x; var dy: float = pos.y - it.y; var d := sqrt(dx * dx + dy * dy)
		if alive and (d < R or it.g): it.g = true; var v: float = 13.0 + it.t * 5.0; it.vx = dx / maxf(d, 0.01) * v; it.vy = dy / maxf(d, 0.01) * v
		else: it.vx *= 1.0 - 2.0 * dt; it.vy = minf(it.vy + 5.0 * dt, 2.6)
		it.x += it.vx * dt; it.y += it.vy * dt
		if alive and d < 0.75:
			match it.k:
				"nut":
					scrap += 1; score += 10 * lv(); G.sfx("coin", -20, 1.0 + randf() * 0.2, 45); add_hype(0.12)
					if mod("magnet"): add_nerve(0.004 * mod("magnet"))
				"plug":
					if power < 6: power += 1; pop(pos, "火力提升", Color("ff8a5a"), 1.0)
					else: scrap += 12; score += 5000; pop(pos, "火力已满", Color("ff8a5a"), 0.9)
					G.sfx("power", -3); fx.p(1, pos.x, pos.y, 0, 0, 2.6, 0.4, Color("ff7a2a"))
				"heart": 
					if hull < hull_max: hull += 1
					else: score += 8000
					G.sfx("heal", 0); pop(pos, "修好一格", Color("7dffb0"), 1.0)
			items.remove_at(i); continue
		if it.y > 9.5: items.remove_at(i); continue
		var z := 0.34 if it.k == "nut" else 0.72 + 0.06 * sin(it.t * 8); var c := Color("ffc23a") if it.k == "nut" else (Color("ff5a3a") if it.k == "plug" else Color("ff4a7a"))
		spr.put(it.x, it.y, z, 0, 0, z, c, 12 if it.k == "nut" else (15 if it.k == "plug" else 14), it.t)

# ---------- 配件逐帧 ----------
func tmr(k: String, dt: float, every: float) -> bool:
	tm[k] = tm.get(k, every * 0.5) + dt
	if tm[k] >= every: tm[k] = 0.0; return true
	return false
func update_mods(dt: float) -> void:
	if not alive: return
	var act := dead_t <= 0.0
	if mod("shark") and act and foes and tmr("shark", dt, 1.75 - 0.4 * mod("shark")):
		shoot(pos.x, pos.y, -PI / 2 + rng.randf_range(-0.9, 0.9), 13.0, 9.0 + 2.0 * power, 13, 5, 2, 0, 2.6); G.sfx("whoosh", -17, 1.4)
	if pilot == "rook" and act and foes and tmr("rk", dt, 1.1): shoot(pos.x, pos.y, -PI / 2 + rng.randf_range(-1, 1), 15.0, 5.0 + power, 11, 1, 3, 2, 2.6)
	lamp_on = mod("lamp") > 0 and focus and act
	if lamp_on and tmr("lamp", dt, 0.1):
		for f in foes: if not f.gone and f.pos.y < pos.y and absf(f.pos.x - pos.x) < f.r + 0.3: damage(f, (0.9 + 0.75 * mod("lamp")) * dmg_k(), Vector2(pos.x, f.pos.y + f.r))
	for i in saws.size():
		var a := time * 3.4 + TAU * i / saws.size(); var p := pos + Vector2.from_angle(a) * 1.9; saws[i].position = Vector3(p.x, 0, p.y); saws[i].rotation = Vector3(PI / 2, time * 14, 0); saws[i].visible = act
		if act: for f in foes: if not f.gone and f.pos.distance_to(p) < f.r + 0.6 and fmod(time, 0.12) < dt: damage(f, 1.7 * dmg_k() * (1 + 0.15 * power), p)
	for i in drones.size():
		var q: Dictionary = drones[i]; var off := Vector2([-1.7, 1.7, 0.0][i % 3], [0.7, 0.7, 1.7][i % 3]) * (0.6 if focus else 1.0); q.p = q.p.lerp(pos + off, 1.0 - exp(-9 * dt)); q.n.position = Vector3(q.p.x, 0, q.p.y); q.n.rotation = Vector3(0, PI, clampf((pos.x - q.p.x) * 0.2, -0.4, 0.4))
	if mod("gas") and act:
		if tmr("gas", dt, 0.32): gas.append([pos + Vector2(0, 0.6), 0.0])
		for i in range(gas.size() - 1, -1, -1):
			gas[i][1] += dt; gas[i][0].y -= dt * 0.8
			if gas[i][1] > 2.6: gas.remove_at(i); continue
			if randf() < dt * 7: fx.p(6, gas[i][0].x + randf_range(-0.6, 0.6), gas[i][0].y + randf_range(-0.6, 0.6), 0, -0.6, 1.1, 0.9, Color("8dff3a"))
		if tmr("gasd", dt, 0.25):
			for f in foes:
				for q in gas: if f.pos.distance_to(q[0]) < 1.7 + f.r: damage(f, 1.6 * mod("gas") * (1.0 + 0.3 * rank), f.pos, false); break
	if mod("shield") and shield == 0:
		shield_t -= dt
		if shield_t <= 0: shield = 1; G.sfx("ok", -4)
	if mod("freeze") and tmr("freeze", dt, 13.0 - 3.0 * mod("freeze")):
		var b: Foe = null
		for f in foes: if not f.gone and f.on_screen() and (b == null or f.hp > b.hp): b = f
		if b: b.frz = 0.6 * mod("freeze") if b.boss else 1.6 + mod("freeze"); G.sfx("glass", -8, 1.5); fx.p(1, b.pos.x, b.pos.y, 0, 0, b.r * 2, 0.5, Color("8fe8ff"))
	if mod("slot") and phase in ["wave", "boss"] and tmr("slot", dt, 19.0 - 5.0 * mod("slot")):
		G.sfx("cash2", -6)
		match rng.randi() % 4:
			0: drop(pos.x, pos.y - 2, 12); pop(pos, "中奖：废铁", Color("ffd21f"))
			1: add_nerve(1.0); pop(pos, "中奖：胆量", Color("d8b8ff"))
			2: shield = 1; pop(pos, "中奖：护盾", Color("ff7a7a"))
			3: fury = 5.0; pop(pos, "中奖：狂射", Color("ff8a2b"))
	if ghost_t > 0: ghost_t -= dt

func update_foes(dt: float) -> void:
	for i in range(foes.size() - 1, -1, -1):
		var f := foes[i]
		if not f.gone: f.upd(dt)
		if f.gone and not (f.boss and not f.done):
			foes.remove_at(i); f.queue_free(); continue
		if alive and dead_t <= 0 and inv <= 0 and not f.gone and not f.boss and f.pos.distance_squared_to(pos) < pow(f.r * 0.62 + hit_r, 2):
			if f.kind == "missile" or f.kind == "clamp": destroy(f)
			on_hit()

func draw_extra() -> void:
	if not alive or fail_t >= 0: return
	if lamp_on: 
		var L := pos.y + 10.0; spr.put(pos.x, pos.y - 1 - L * 0.5, 0, -L * 0.5, 0.35 + 0.1 * mod("lamp"), 0, Color(0.55, 0.9, 1.0, 0.55), 21.0, 0.9 + 0.1 * sin(time * 50), 0, L)
	if shield > 0: bul.put(pos.x, pos.y, 1.5, 0, 0, 1.5, Color(1, 0.35, 0.35, 0.55), 9, time)
	if ghost_t > 0: bul.put(ghost.x, ghost.y, 0.9, 0, 0, 0.9, Color(0.8, 0.9, 1.0, minf(0.8, ghost_t)), 1, time); if randf() < 0.3: fx.p(0, ghost.x, ghost.y, randf_range(-1, 1), -2, 1.2, 0.5, Color("bfe4ff"))
	if dead_t > 0: bul.put(pos.x, pos.y, dead_R / 0.82, 0, 0, dead_R / 0.82, Color(0.75, 0.6, 1.0, 0.8), 9, time, 0.0, 0.010)
	elif (focus or G.save.hitbox) and fly_in <= 0:
		var z := 0.34 if focus else 0.24; bul.put(pos.x, pos.y, z, 0, 0, z, Color(1.0, 0.25, 0.4, 1.0), 0, time)
		if focus: var g := graze_r; bul.put(pos.x, pos.y, g / 0.82, 0, 0, g / 0.82, Color(1, 1, 1, 0.35), 9, time, 0.0, 0.025)

# ---------- 镜头 ----------
func set_cam(c: float) -> void:
	var asp := 1.777
	if is_inside_tree(): var s := get_viewport().get_visible_rect().size; asp = s.x / s.y
	var dist := 27.0 * maxf(1.0, 1.50 / asp); var tilt := lerpf(0.40, 1.12, c); dist = lerpf(dist, 21.0, c); var look := Vector3(cam_x * 0.12, 0, lerpf(-0.15, -3.2, c))
	cam.position = look + Vector3(cam_x * 0.05, cos(tilt) * dist, sin(tilt) * dist)
	cam.look_at(look, Vector3(0, 0.3, -1))
func camera(rd: float) -> void:
	cam_x = lerpf(cam_x, pos.x, 1.0 - exp(-3.0 * rd)); cine = lerpf(cine, cine_to, 1.0 - exp(-3.2 * rd)); shake = maxf(0.0, shake - rd * 1.7); set_cam(cine)
	var k: float = shake * shake * 0.7 * G.save.shake
	if k > 0: cam.position += Vector3(randf_range(-k, k), 0, randf_range(-k, k)); cam.rotation.z += randf_range(-k, k) * 0.03

# ---------- 自动驾驶（只用于测试平衡） ----------
func bot_dir() -> Vector2:
	var skill := float(G.args.get("skill", "1.0")); var best := Vector2.ZERO; var bs := -1e9; focus = false
	var near: Array = []
	for i in bul.n:
		if bul.fl[i] & 2: continue
		var dx := bul.x[i] - pos.x; var dy := bul.y[i] - pos.y
		if dx * dx + dy * dy < 20.0: near.append(i)
	var tx := 0.0; var hv := 0.0
	for f in foes:
		if f.gone: continue
		var w := 3.0 if f.boss else 1.0 + f.pos.y * 0.1
		if f.on_screen() and w > hv: hv = w; tx = f.pos.x
	if hv == 0: tx = 0.0
	for it in items: if it.k != "nut" and near.size() < 6: tx = it.x
	var sp0: float = D.PILOTS[pilot].sp; var danger := 0.0
	for q in 17:
		var mv := Vector2.ZERO if q == 0 else Vector2.from_angle(TAU * (q % 8) / 8.0) * (1.0 if q <= 8 else 0.45)
		var s := 0.0; var worst := 0.0
		for z in [0.08, 0.18, 0.32, 0.5]:
			var p: Vector2 = pos + mv * sp0 * z; p.x = clampf(p.x, -TX, TX); p.y = clampf(p.y, -7.0, 6.9)
			for i in near:
				var dx: float = bul.x[i] + bul.vx[i] * z - p.x; var dy: float = bul.y[i] + bul.vy[i] * z - p.y; var r: float = Bullets.SZ[bul.shp[i]][2] + hit_r; var d: float = sqrt(dx * dx + dy * dy) - r
				if d < 0.12: s -= 60.0 / (0.3 + z); worst = maxf(worst, 1.0 if z < 0.2 else 0.4)
				elif d < 0.9: s -= (0.9 - d) * 2.2
			for f in foes:
				if not f.gone and not f.boss:
					var d: float = (f.pos + f.pv * z).distance_to(p) - f.r
					if d < 0.7: s -= 40.0 * (0.8 - d)
			for b in bul.beams:
				var rx: float = p.x - b.x; var ry: float = p.y - b.y; var a: float = b.a + b.va * z; var u: float = rx * cos(a) + ry * sin(a); var v := absf(-rx * sin(a) + ry * cos(a))
				if u > -0.3 and v < b.w * 0.6 + 0.4 and b.t + z > b.warn - 0.1: s -= 50.0
		var e := pos + mv * sp0 * 0.4; s -= absf(e.x - tx) * 0.5 + absf(e.y - 4.4) * 0.5 + (4.0 if absf(e.x) > 9.6 else 0.0)
		if skill < 1.0: s += rng.randf_range(-1, 1) * (1.0 - skill) * 60.0
		if s > bs: bs = s; best = mv; danger = worst
	if (danger >= 1.0 or (near.size() > 14 and nerve >= 2.0 and rng.randf() < 0.05)) and nerve >= 1.0 and rng.randf() < 0.6 * skill: want_dead = true
	return best
