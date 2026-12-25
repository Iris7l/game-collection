class_name Battle extends Node3D
# 战斗主控：波次、伤害、弹道、领域、镜头
signal finished(win: bool)
var cfg := {}; var world: World; var pl: Player; var foes: Array = []; var projs: Array = []; var zones: Array = []; var waves_: Array = []
var rings: Array = []; var bombs: Array = []
var cam: Camera3D; var cam_p := Vector3.ZERO; var wave := -1; var E := 0.0; var state := "intro"; var t := 0.0; var hud: Hud; var boss: Foe
var kills := 0; var dmg_dealt := 0.0; var bot := false; var over := false; var slow_until := 0; var focus := Vector3.INF; var focus_t := 0.0; var trib := {}
var perfect := 0; var hits_taken := 0; var zoom := 1.0; var react_n := 0

func setup(c: Dictionary) -> void:
	cfg = c; E = c.E; waves_ = c.waves
	world = World.new(); add_child(world); world.build(c.biome, c.get("seed", 1), c.get("color", .4)); cam = world.setup_camera(); Fx.root = self; Fx.cam = cam
	Fx.shake_v = 0; pl = Player.new(); add_child(pl); pl.setup(self); pl.position = Vector3(0, 0, world.R * .45); cam_p = pl.position
	hud = Hud.new(); add_child(hud); hud.setup(self)
	_cam(1.0, true)
	Snd.music(c.get("music", "battle"))
	if c.get("trib", {}): trib = c.trib; trib.next = 2.0; trib.left = trib.t
	get_tree().create_timer(.9).timeout.connect(func(): state = "fight"; next_wave())

func next_wave() -> void:
	wave += 1
	if wave >= waves_.size():
		if trib and trib.left > 0: return
		win(); return
	var w: Array = waves_[wave]; var n := w.size(); hud.wave_note(wave, waves_.size())
	for i in n:
		var a := -PI / 2 + (i - (n - 1) / 2.0) * .55 + randf_range(-.15, .15); var p := Vector3(cos(a), 0, sin(a)) * world.R * randf_range(.42, .62)
		if w[i].has("boss"): p = Vector3(0, 0, -world.R * .35)
		spawn(w[i], p)

func spawn(d: Dictionary, p: Vector3) -> Foe:
	var f: Foe = Dragon.new() if d.get("boss", "") == "dragon" else (Boss.new() if d.has("boss") else Foe.new())
	add_child(f); f.position = free_pos(p, .6); f.setup(self, d); foes.append(f)
	if d.has("boss") and not d.get("clone", false): boss = f; hud.boss_bar(f)
	Fx.ink(f.position + Vector3(0, .6, 0), 14, 4, .8)
	return f

func free_pos(p: Vector3, r: float) -> Vector3:
	for i in 3:
		for o in world.obstacles:
			var d := Vector2(p.x, p.z) - (o[0] as Vector2); var m: float = o[1] + r
			if d.length() < m: d = (d.normalized() if d.length() > .01 else Vector2.RIGHT) * m; p.x = o[0].x + d.x; p.z = o[0].y + d.y
	var L := Vector2(p.x, p.z).length(); var mx := world.R * .86 - r * .5
	if L > mx: p.x *= mx / L; p.z *= mx / L
	return p

func alive() -> Array: return foes.filter(func(f): return is_instance_valid(f) and f.hp > 0 and f.ready_)
func nearest(p: Vector3, r := 99.0, ex: Array = []) -> Foe:
	var b: Foe = null; var bd := r
	for f in alive():
		if f in ex: continue
		var d: float = f.dist(p)
		if d < bd: bd = d; b = f
	return b

# ---------- 伤害 ----------
func hit(f: Foe, o: Dictionary) -> float:
	if f.hp <= 0 or f.invul > 0: return 0.0
	var s = pl.st; var e: String = o.get("e", ""); var src: String = o.get("src", "sword"); var m: float = o.m
	var add: float = s.dmg + (s["d_" + e] if e != "" else 0.0)
	if f.boss or f.elite != "": add += s.elite
	if src == "sword" and Game.has_t("t_sword"): add += 25
	if src == "sword" and Game.has_t("t_spell"): add -= 10
	if src == "skill" and Game.has_t("t_spell"): add += 25
	if src == "skill" and pl.qi > s.qi_max * .8: add += Game.heart("sangong")
	if f.burn > 0: add += Game.heart("liehuo")
	if pl.hp < s.hp_max * .5: add += Game.heart("xuemai")
	if pl.has("x_low"): add += 50 * (1 - pl.hp / s.hp_max)
	if pl.has("x_first") and f.hp >= f.hp_max * .999: add += 70
	if pl.fury > 0: add += 50
	var mul := 1.0 + add / 100.0
	if pl.focus_hit > 0 and src == "sword": mul *= 1 + pl.focus_hit; pl.focus_hit = 0
	if f.e != "" and Data.KE.get(e, "") == f.e: mul *= 1.4
	if f.ddown > 0: mul *= 1.3
	if f.broken > 0: mul *= 1.35 + (.2 if Game.heart("zhenshan") > 0 else 0.0)
	if f.elite == "armor" and f.broken <= 0: mul *= .55
	var cr: float = s.crit + o.get("crit", 0.0) + (Game.heart("xuanshui") if f.slow > 0 or f.freeze > 0 else 0.0) + (15 if f.ddown > 0 else 0)
	var crit := randf() * 100 < cr
	if crit: mul *= 1 + s.critd / 100.0
	var d: float = s.power * m * mul * randf_range(.93, 1.07)
	if f.freeze > 0 and pl.has("x_ice") and not o.get("sub", false):
		f.freeze = 0; Fx.burst(f.mid(), Color(.7, .88, 1), 16, 8, .4)
		for g in alive():
			if g != f and g.dist(f.position) < 3.6: hit(g, {"m": 1.0, "e": "shui", "src": "react", "sub": true})
	f.take(d, crit, e, o)
	dmg_dealt += d
	var ls: float = s.ls * .01 + (.1 if o.get("w", "") == "blood" else 0.0)
	if ls > 0: pl.heal(d * ls, false)
	if src != "react" and src != "fly": pl.add_will((3.2 if src == "sword" else 1.6) * o.get("will", 1.0) + (1.5 if o.get("w", "") == "will2" else 0.0))
	# 五行印记与相生
	if e != "" and src != "react" and f.hp > 0:
		if f.mark != "" and Data.GEN[f.mark] == e: react(f, e)
		elif o.get("w", "") == "mark2" and f.rcd <= 0: react(f, e)
		else: f.set_mark(e, 9.0 if Game.has_t("t_five") else 5.5)
	if crit and pl.has("x_chain") and not o.get("sub", false):
		var g := nearest(f.position, 8, [f])
		if g: Fx.beam(f.mid(), g.mid(), .3, Data.EC.jin, .2); hit(g, {"m": .6, "e": "jin", "src": "react", "sub": true})
	return d

func react(f: Foe, e: String) -> void:
	if f.rcd > 0: return
	f.rcd = .5; f.set_mark("", 0); react_n += 1
	var k: float = 1.0 + pl.st.react / 100.0; var p := f.position; var c: Color = Data.EC[e]
	Fx.num(p + Vector3(0, f.h + .7, 0), Data.REACT[e][0], c.darkened(.1), 1.45); Snd.play("react", -4); Fx.shake(.25)
	if pl.has("y_react"): pl.qi = minf(pl.st.qi_max, pl.qi + 6)
	match e:
		"huo":
			Fx.ring(p, 4.4, c); Fx.burst(p + Vector3.UP, c, 26, 9, .8)
			for g in alive():
				if g.dist(p) < 4.2: hit(g, {"m": 1.1 * k, "e": "huo", "src": "react"}); g.burn = 4.0; g.burn_d = pl.st.power * .22 * k
		"tu":
			Fx.ring(p, 3.2, c); Fx.spike("rock", p, 1.6, c); hit(f, {"m": 1.5 * k, "e": "tu", "src": "react", "poise": 55})
		"jin":
			Fx.burst(f.mid(), c, 20, 9, .35); f.ddown = 6.0; hit(f, {"m": 1.3 * k, "e": "jin", "src": "react", "crit": 100})
		"shui":
			Fx.burst(f.mid(), c.lightened(.4), 18, 5, .5); f.freeze = .7 if f.boss else 2.0; f.interrupt(); hit(f, {"m": 1.0 * k, "e": "shui", "src": "react", "keepfreeze": true})
		"mu":
			Fx.spike("bamboo", p, 1.2, c); pl.heal(pl.st.hp_max * .045 * k, true); f.root = .8 if f.boss else 2.4; hit(f, {"m": .9 * k, "e": "mu", "src": "react"})

func area(p: Vector3, r: float, o: Dictionary) -> int:
	var n := 0
	for f in alive():
		if f.dist(p) < r + f.rad:
			var oo := o.duplicate(); oo.from = p; hit(f, oo); n += 1
	return n
func sector(p: Vector3, dir: Vector3, r: float, cosw: float, o: Dictionary) -> int:
	var n := 0
	for f in alive():
		var q = f.near_pt(p); var d = q - p; d.y = 0
		if d.length() < r + f.rad and (d.length() < 1.1 or d.normalized().dot(dir) > cosw):
			var oo := o.duplicate(); oo.from = p; hit(f, oo); n += 1
	return n

func died(f: Foe) -> void:
	kills += 1; Game.S.kills += 1
	if Game.heart("changsheng") > 0: pl.heal(pl.st.hp_max * Game.heart("changsheng") / 100.0, true)
	if pl.has("x_fire") and f.burn > 0:
		for g in alive():
			if g.dist(f.position) < 5: g.burn = 4.0; g.burn_d = pl.st.power * .25; Fx.burst(g.mid(), Data.EC.huo, 10, 5, .5)
	if f.elite == "burn": bomb(f.position, 3.0, 1.0, 1.4)
	if f.elite == "split":
		for i in 2: spawn({"id": f.id, "mini": true}, f.position + Vector3(1.5 - 3 * i, 0, 0))
	if f.boss and f == boss: 
		for g in foes:
			if is_instance_valid(g) and g != f and g.hp > 0: g.hp = 0; g.die()
	if alive().is_empty() and foes.filter(func(g): return is_instance_valid(g) and g.hp > 0).is_empty() and not over:
		if pl.has("x_heal"): pl.heal(pl.st.hp_max * .08, true)
		if wave + 1 < waves_.size(): get_tree().create_timer(.8, false).timeout.connect(next_wave)
		elif trib and trib.left > 0: pass
		else: win()

func win() -> void:
	if over: return
	over = true; state = "win"; slowmo(.25, 1.1); Snd.play("gong", -5)
	for p in projs: if p.foe: p.n.queue_free()
	projs = projs.filter(func(p): return not p.foe); zones = zones.filter(func(z): return not z.foe)
	world.bleed(cfg.get("color", .4), minf(1.0, cfg.get("color", .4) + .4), 2.2)
	await get_tree().create_timer(2.3, true, false, true).timeout
	Engine.time_scale = 1.0; finished.emit(true)
func lose() -> void:
	if over: return
	over = true; state = "lose"; slowmo(.3, 1.6); world.bleed(cfg.get("color", .4), 0, 1.6); Snd.music("")
	await get_tree().create_timer(2.8, true, false, true).timeout
	Engine.time_scale = 1.0; finished.emit(false)

# ---------- 弹道、领域 ----------
func shoot(p: Vector3, dir: Vector3, o: Dictionary) -> void:
	var c: Color = Data.EC[o.get("e", "")]
	if o.get("foe", false): c = o.get("col", c)
	var n := Fx.model(o.get("v", "orb"), c); add_child(n); n.position = p; n.scale = Vector3.ONE * o.get("size", 1.0)
	if dir.length() > .01: n.look_at(p + dir)
	projs.append({"n": n, "v": dir * o.get("sp", 16.0), "t": o.get("life", 1.9), "o": o, "foe": o.get("foe", false), "pierce": o.get("pierce", 0), "hit": [], "home": o.get("home", 0.0), "r": o.get("r", .55), "own": o.get("own", null)})

func _projs(dt: float) -> void:
	for q in projs.duplicate():
		var n: Node3D = q.n; q.t -= dt
		if q.home > 0:
			var tp: Vector3 = Vector3.INF
			if q.foe: tp = pl.position + Vector3.UP
			else:
				var f := nearest(n.position, 14, q.hit)
				if f: tp = f.near_pt(n.position) + Vector3(0, minf(1.0, f.h * .5), 0)
			if tp != Vector3.INF: q.v = q.v.normalized().slerp((tp - n.position).normalized(), minf(1, q.home * dt)).normalized() * q.v.length() if q.v.normalized().dot((tp - n.position).normalized()) > -.98 else q.v.rotated(Vector3.UP, .2)
		n.position += q.v * dt
		if q.v.length() > .1: n.look_at(n.position + q.v, Vector3.UP if absf(q.v.normalized().y) < .98 else Vector3.RIGHT)
		var dead: bool = q.t <= 0 or Vector2(n.position.x, n.position.z).length() > world.R * 1.15 or n.position.y < .05
		if q.foe:
			var d := Vector2(n.position.x - pl.position.x, n.position.z - pl.position.z).length()
			if not dead and d < q.r + .35:
				var res = pl.hurt(q.o.m, q.own, true, n.position)
				if res == "parry": # 弹反
					q.foe = false; q.v = -q.v * 1.6; q.t = 1.5; q.home = 8.0; q.o = {"m": 2.0, "e": Game.info(Game.art(Game.S.sword)).e, "src": "sword", "poise": 20}; continue
				if res != "dodge": dead = true
		elif not dead:
			for f in alive():
				if f in q.hit: continue
				if f.dist(n.position) < q.r + f.rad:
					var oo: Dictionary = q.o.duplicate(); oo.from = n.position - q.v.normalized(); q.hit.append(f)
					if not q.o.get("boom", 0.0): hit(f, oo); Fx.burst(n.position, Data.EC[oo.get("e", "")], 6, 5, .35, .3)
					if q.o.get("echo"): q.o.echo.n += 1
					if q.pierce <= 0: dead = true; break
					q.pierce -= 1
		if dead:
			if q.o.get("boom", 0.0) and not q.foe:
				area(n.position * Vector3(1, 0, 1), q.o.boom, q.o); Fx.ring(n.position, q.o.boom, Data.EC[q.o.e]); Fx.burst(n.position, Data.EC[q.o.e], 24, 9, .8); Snd.play("fire", -6); Fx.shake(.3)
			n.queue_free(); projs.erase(q)

func zone(p: Vector3, r: float, life: float, o: Dictionary) -> Dictionary:
	var foe: bool = o.get("foe", false); var c: Color = o.get("col", Data.EC[o.get("e", "")])
	var z := {"p": p, "r": r, "t": life, "tk": .2, "o": o, "foe": foe, "n": Fx.deco(o.get("shape", 4), p, Vector2(r, r) * 2.1, 0, c)}
	zones.append(z); return z
func _zones(dt: float) -> void:
	for z in zones.duplicate():
		z.t -= dt; z.tk -= dt; Fx.setp(z.n, "fade", clampf(z.t * 2, 0, 1))
		var o: Dictionary = z.o
		if not z.foe and o.get("pull", 0.0):
			for f in alive():
				if f.dist(z.p) < z.r and not f.boss: f.position += (z.p - f.position).normalized() * o.pull * dt
		if z.tk <= 0:
			z.tk = .5
			if z.foe:
				if Vector2(pl.position.x - z.p.x, pl.position.z - z.p.z).length() < z.r * .92: pl.hurt(o.m, null, false, z.p, true)
				if o.get("v", "") == "fire": Fx.burst(z.p + Vector3(randf_range(-1, 1), .2, randf_range(-1, 1)) * z.r * .5, c_of(o), 4, 4, .5, .6, 1, 2)
			else:
				var n := area(z.p, z.r, o)
				for f in alive():
					if f.dist(z.p) < z.r:
						if o.get("root", 0.0) and f.rootcd <= 0: f.root = o.root * (.4 if f.boss else 1.0); f.rootcd = 3.0
						if o.get("slow", 0.0): f.slow = 1.0
				for i in 3:
					var a := randf() * TAU; Fx.burst(z.p + Vector3(cos(a), .1, sin(a)) * z.r * sqrt(randf()), c_of(o), 5, 4, .5, .6, 1, 1 if o.e in ["huo", "mu"] else -6)
		if z.t <= 0: z.n.queue_free(); zones.erase(z)
func c_of(o: Dictionary) -> Color: return o.get("col", Data.EC[o.get("e", "")])

# 敌方：圆形落点
func bomb(p: Vector3, r: float, delay: float, m: float, own = null, o := {}) -> void:
	Fx.tele(0, p, Vector2(r, r) * 2, 0, delay, o); var bm := {"p": p, "r": r, "t": t + delay}; bombs.append(bm)
	await get_tree().create_timer(delay, false).timeout
	if not is_instance_valid(self): return
	bombs.erase(bm)
	if state in ["win", "lose"]: return
	if o.has("cb"): o.cb.call()
	else: Fx.ink(p + Vector3(0, .3, 0), 12, 7, .8); Fx.ring(p, r * 1.1, o.get("col", Color(.1, .1, .12)))
	Snd.play(o.get("snd", "slam"), -8); Fx.shake(.22)
	if Vector2(pl.position.x - p.x, pl.position.z - p.z).length() < r + .25: pl.hurt(m, own if own and is_instance_valid(own) else null, false, p)
# 敌方：扩散的震波
func ringwave(p: Vector3, maxr: float, sp: float, m: float, col := Color(.12, .12, .14)) -> void:
	var d := Fx.deco(3, p, Vector2(2, 2), 0, col); rings.append({"n": d, "p": p, "r": .5, "mx": maxr, "sp": sp, "m": m, "done": false})
func _rings(dt: float) -> void:
	for w in rings.duplicate():
		w.r += w.sp * dt; w.n.scale = Vector3(w.r, 1, w.r) / .86; Fx.setp(w.n, "fade", clampf((w.mx - w.r) * .6, 0, 1))
		if not w.done and absf(Vector2(pl.position.x - w.p.x, pl.position.z - w.p.z).length() - w.r) < .55:
			if pl.hurt(w.m, null, false, w.p) != "dodge": w.done = true
		if w.r > w.mx: w.n.queue_free(); rings.erase(w)

# ---------- 时间与镜头 ----------
func slowmo(k: float, dur: float) -> void:
	Engine.time_scale = k; slow_until = Time.get_ticks_msec() + int(dur * 1000)
func hitstop(ms: int) -> void:
	if Engine.time_scale > .5: Engine.time_scale = .06; slow_until = Time.get_ticks_msec() + ms

func _process(dt: float) -> void:
	if slow_until > 0 and Time.get_ticks_msec() > slow_until: Engine.time_scale = 1.0; slow_until = 0
	t += dt; _projs(dt); _zones(dt); _rings(dt); foes = foes.filter(func(f): return is_instance_valid(f) and not f.gone)
	if trib and state == "fight": _trib(dt)
	_cam(dt)
	RenderingServer.global_shader_parameter_set("g_player", pl.position)

func _trib(dt: float) -> void:
	trib.left -= dt; trib.next -= dt; hud.trib(trib.left, trib.t)
	if trib.next <= 0 and trib.left > 0:
		var k: float = 1 - trib.left / trib.t; trib.next = lerpf(1.7, .85, k) * (1.0 if boss == null or boss.hp <= 0 else 2.3)
		var cb := func(p): return func(): Fx.bolt(p); Snd.play("thunder", -6)
		for i in 1 + int(k * trib.n * (1.0 if boss == null or boss.hp <= 0 else .5)):
			var p = pl.position + (pl.vel * .5 if i == 0 else Vector3(randf_range(-6, 6), 0, randf_range(-6, 6))); p = free_pos(p, 0)
			bomb(p, 2.1, 1.0, 1.1, null, {"cb": cb.call(p), "col": Color(.42, .36, .80), "snd": "none"})
		if (boss == null or boss.hp <= 0) and randf() < .3 + k * .3: ringwave(Vector3.ZERO, world.R, 7.5, .8, Color(.42, .36, .8))
	if trib.left <= 0 and not over and alive().is_empty() and wave >= waves_.size() - 1: win()

func _cam(dt: float, snap := false) -> void:
	var tgt = pl.position * Vector3(.82, 0, .82)
	var z := 1.0
	if boss and boss.hp > 0: tgt = pl.position * .62 + (boss.position * Vector3(1, 0, 1)) * .3; z = 1.0 + clampf((pl.position.distance_to(boss.position) - 7) * .03, 0, .35) + (.15 if boss is Dragon else 0.0)
	zoom = lerpf(zoom, z, minf(1, dt * 2)); cam_p = tgt if snap else cam_p.lerp(tgt, 1 - exp(-dt * 5))
	Fx.shake_v = maxf(0, Fx.shake_v - dt * 1.6); var s := Fx.shake_v * Fx.shake_v * Fx.shake_k
	var off := Vector3(0, 7.5, 10.2) * zoom
	if focus != Vector3.INF:
		focus_t -= dt / maxf(Engine.time_scale, .05); cam.position = cam.position.lerp(focus + Vector3(0, 3.0, 6.5), .06); cam.look_at(focus + Vector3(0, 1.4, 0))
		if focus_t <= 0: focus = Vector3.INF
		return
	cam.position = cam_p + off + Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * s * .8
	cam.rotation = Vector3(-atan2(off.y - 1.6, off.z + 1.0), 0, randf_range(-1, 1) * s * .02)

func aim_point() -> Vector3:
	var m := get_viewport().get_mouse_position(); var o := cam.project_ray_origin(m); var d := cam.project_ray_normal(m)
	return o + d * (-o.y / d.y) if absf(d.y) > .001 else Vector3.ZERO
func _exit_tree() -> void: Engine.time_scale = 1.0
