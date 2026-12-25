class_name Foe extends Node3D
var B: Battle; var a: Actor; var id := ""; var D := {}; var e := ""; var elite := ""; var boss := false; var ready_ := false; var gone := false
var hp := 1.0; var hp_max := 1.0; var poise := 1.0; var poise_max := 1.0; var atk := 1.0; var spd := 4.0; var h := 1.8; var rad := .5; var invul := 0.0
var burn := 0.0; var burn_d := 0.0; var slow := 0.0; var freeze := 0.0; var root := 0.0; var rootcd := 0.0; var stun := 0.0; var ddown := 0.0; var broken := 0.0; var mark := ""; var mark_t := 0.0; var rcd := 0.0; var lh := {}
var vel := Vector3.ZERO; var kbv := Vector3.ZERO; var face := Vector3(0, 0, 1); var act := {}; var think := 0.0; var strafe := 1.0; var bar: Node3D; var bfill: MeshInstance3D; var mk: Label3D; var tick := 0.0; var last_an := ""

func setup(b: Battle, d: Dictionary) -> void:
	B = b; id = d.get("id", "wraith"); D = Data.FOES[id]; _base(d)
	elite = d.get("elite", ""); var mini_: bool = d.get("mini", false)
	hp_max *= (2.6 if elite != "" else 1.0) * (.35 if mini_ else 1.0); hp = hp_max; poise_max *= 1.9 if elite != "" else 1.0; poise = poise_max; atk *= 1.25 if elite != "" else 1.0
	h = D.h * (1.22 if elite != "" else 1.0) * (.8 if mini_ else 1.0); rad = .45 * h / 1.8; spd *= 1.3 if elite == "swift" else 1.0
	var o := {}
	if elite != "": o = {"ink_edge": .8}
	a = Actor.make(D.m, h, o); add_child(a)
	if D.has("w"): a.hold(D.w, Color(.55, .55, .6) if id == "wraith" else Color(.9, .7, .5), 1.1)
	_bar(); a.appear(.6); get_tree().create_timer(.75, false).timeout.connect(func(): ready_ = true); think = randf_range(.6, 1.6)
	if elite != "": var l := _label(Data.ELITE[elite][0] + "·" + D.n, 40); l.position.y = h + .62; add_child(l)

func _base(d: Dictionary) -> void:
	var df: Array = [[.8], [1.0], [1.18]][Game.opt.diff]
	e = D.e; hp_max = Data.e_hp(B.E) * D.hp * df[0] * d.get("hpk", 1.0); atk = D.atk * d.get("atkk", 1.0); poise_max = D.poise * (1 + B.E * .05); spd = D.spd
func _label(s: String, size: int) -> Label3D:
	var l := Label3D.new(); l.text = s; l.font = Fx.font; l.font_size = size; l.pixel_size = .008; l.billboard = 1; l.modulate = Color(.55, .16, .08); l.outline_modulate = Color(.96, .94, .88); l.outline_size = 10; l.no_depth_test = true; return l
func _bar() -> void:
	bar = Node3D.new(); add_child(bar); bar.position.y = h + .28
	for i in 2:
		var m := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(1.1, .1) if i == 0 else Vector2(1.06, .06); m.mesh = q; var mt := StandardMaterial3D.new(); mt.shading_mode = 0; mt.albedo_color = Color(.08, .08, .1, .75) if i == 0 else Color(.74, .18, .12); mt.transparency = 1; mt.no_depth_test = true; mt.render_priority = 2 + i; m.material_override = mt; m.cast_shadow = 0; bar.add_child(m)
		if i == 1: bfill = m
	mk = _label("", 48); mk.position = Vector3(.72, 0, 0); bar.add_child(mk); bar.visible = false

func mid() -> Vector3: return position + Vector3(0, h * .55, 0)
func dist(p: Vector3) -> float: return Vector2(p.x - position.x, p.z - position.z).length()
func near_pt(_p: Vector3) -> Vector3: return position
func to_pl() -> Vector3:
	var d = B.pl.position - position; d.y = 0; return d.normalized() if d.length() > .01 else face
func set_mark(m: String, t: float) -> void:
	mark = m; mark_t = t
	if mk: mk.text = Data.EN[m] if m != "" else ""; mk.modulate = Data.EC[m].darkened(.15) if m != "" else Color.WHITE

func take(d: float, crit: bool, el: String, o: Dictionary) -> void:
	hp -= d; Fx.num(position + Vector3(0, h + .15, 0), str(int(maxf(1, d))) + ("！" if crit else ""), Data.EC[el].darkened(.12) if el != "" else Color(.95, .95, .95), 1.25 if crit else (.72 if o.get("src", "") == "fly" else .92))
	if bar: bar.visible = true; bfill.scale.x = maxf(.001, hp / hp_max); bfill.position.x = -(1 - hp / hp_max) * .53
	a.flash(Color(1, 1, 1) if freeze <= 0 else Color(.6, .85, 1), .13, .75)
	if o.get("burn", 0.0): burn = 4.0; burn_d = B.pl.st.power * .2 * o.burn
	if o.get("slow", 0.0): slow = maxf(slow, 2.0)
	if o.get("freeze", 0.0): freeze = o.freeze * (.35 if boss else 1.0); interrupt()
	if o.get("stun", 0.0): stun = o.stun * (.3 if boss else 1.0); interrupt()
	if o.get("root", 0.0) and rootcd <= 0: root = o.root; rootcd = 2.5
	var from: Vector3 = o.get("from", B.pl.position); var k: float = o.get("kb", 1.0)
	if not boss and elite == "": kbv = ((position - from) * Vector3(1, 0, 1)).normalized() * k * 2.2 * (1.0 if poise_max < 50 else .4)
	if o.get("src", "") in ["sword", "skill", "ult"]: Fx.ink(mid(), 6 if not crit else 12, 5, .38)
	if hp <= 0: die(); return
	pdmg(o.get("poise", 4.0) * (1 + B.pl.st.poise / 100.0))
func pdmg(v: float) -> void:
	if broken > 0 or hp <= 0: return
	poise -= v
	if poise <= 0:
		poise = poise_max; broken = 3.4 if boss else 1.5; interrupt(true)
		if boss or elite != "": Fx.num(position + Vector3(0, h + .8, 0), "破势", Color(.72, .42, .1), 1.5); Snd.play("break", -3); Fx.shake(.5); B.hitstop(110)
		if B.pl.has("x_quake"): Fx.ring(position, 4, Data.EC.tu); B.area(position, 4, {"m": 1.2, "e": "tu", "src": "react", "sub": true})
		a.play("Hit_Knockback" if not boss else "Crouch_Idle", 1.0, .1, true)
func interrupt(force := false) -> void:
	if boss and not force and broken <= 0 and freeze <= 0 and stun <= 0: return
	for x in act.get("del", []): if is_instance_valid(x): x.queue_free()
	act = {}; think = .5
func die() -> void:
	hp = 0; ready_ = false; interrupt(true); if bar: bar.visible = false
	a.play("Death01", 1.5, .08, true); Fx.ink(mid(), 26, 7, .8); Snd.play("die", -8)
	for i in 3: Fx.trail_to(mid(), B.pl, Color(.95, .82, .45))
	B.died(self); await get_tree().create_timer(.5, false).timeout
	a.dissolve(.9).tween_callback(func(): gone = true; queue_free())

# ---------- 行动 ----------
func go(ev: Array, dur: float, an := "", sp := 1.0) -> void:   # ev: [[时刻, 回调]…]
	act = {"t": 0.0, "ev": ev, "dur": dur, "del": []}
	if an != "": a.play(an, sp, .1, true)
func busy() -> bool: return not act.is_empty()
func tokens() -> int: return B.foes.filter(func(f): return f != self and is_instance_valid(f) and f.hp > 0 and f.busy() and not f.boss).size()
func tele(shape: int, p: Vector3, size: Vector2, yaw: float, t: float, o := {}) -> void:
	var m := Fx.tele(shape, p, size, yaw, t, o)
	if act: act.del.append(m)
func yaw_of(d: Vector3) -> float: return atan2(-d.x, -d.z)

func _process(dt: float) -> void:
	if hp <= 0 or not ready_: return
	burn -= dt; slow -= dt; rootcd -= dt; ddown -= dt; rcd -= dt; mark_t -= dt; invul -= dt; tick -= dt
	if mark != "" and mark_t <= 0: set_mark("", 0)
	if burn > 0 and tick <= 0:
		tick = .5; hp -= burn_d * .5; Fx.burst(mid(), Data.EC.huo, 3, 3, .4, .5, 1, 2); Fx.num(position + Vector3(0, h, 0), str(int(maxf(1, burn_d * .5))), Data.EC.huo, .6)
		if bar: bfill.scale.x = maxf(.001, hp / hp_max)
		if hp <= 0: die(); return
	position = B.free_pos(position + kbv * dt, rad); kbv = kbv.lerp(Vector3.ZERO, minf(1, dt * 8))
	if freeze > 0:
		freeze -= dt; a.ap.speed_scale = 0; a.par("flash_col", Color(.62, .85, 1)); a.par("flash", .35 if freeze > 0 else 0.0)
		if freeze <= 0: a.ap.speed_scale = 1
		return
	if stun > 0: stun -= dt; return
	if broken > 0:
		broken -= dt
		if broken <= 0: a.play("Sword_Idle"); think = .3
		return
	poise = minf(poise_max, poise + poise_max * .06 * dt)
	var ts := .55 if slow > 0 else 1.0; dt *= ts
	if B.state != "fight": a.play("Sword_Idle" if D.has("w") else "Idle"); return
	if act:
		act.t += dt
		while act and act.ev.size() and act.t >= act.ev[0][0]: var c: Callable = act.ev.pop_front()[1]; c.call()
		if act and act.t >= act.dur: act = {}; think = randf_range(.5, 1.3) * (1.4 if Game.opt.diff == 0 else 1.0)
	else: think -= dt; ai(dt)
	if root > 0: root -= dt; vel = Vector3.ZERO
	position = B.free_pos(position + vel * dt, rad); a.rotation.y = lerp_angle(a.rotation.y, atan2(face.x, face.z), minf(1, dt * 9))
	for f in B.foes: # 相互避让
		if f != self and is_instance_valid(f) and f.hp > 0 and not f is Dragon:
			var q: Vector3 = position - f.position; q.y = 0; var m: float = rad + f.rad + .25
			if q.length() < m and q.length() > .001: position += q.normalized() * (m - q.length()) * .5

func walk(dir: Vector3, k: float) -> void:
	vel = dir * spd * k; var an := "Idle"
	if vel.length() > 3.4: an = "Jog_Fwd"
	elif vel.length() > .3: an = "Walk" if id != "shanxiao" else "Zombie_Walk_Fwd"
	else: an = "Sword_Idle" if D.has("w") else ("Zombie_Idle" if id == "shanxiao" else "Idle")
	a.play(an)
func ai(dt: float) -> void:
	var d := dist(B.pl.position); var to := to_pl(); face = to; var side := to.cross(Vector3.UP) * strafe
	if randf() < dt * .25: strafe = -strafe
	var want: float = {"caster": 8.5, "blade": 3.0, "heavy": 2.8, "brute": 4.0, "beast": 4.5}[D.ai]
	if d > want + 1.0: walk((to + side * .25).normalized(), 1.0)
	elif d < want - 1.2 and D.ai != "heavy": walk((-to + side * .6).normalized(), .7)
	else: walk(side, .45)
	if think > 0 or d > (13 if D.ai == "caster" else 8.5) or tokens() >= (2 if B.E < 6 else 3): return
	vel = Vector3.ZERO; a.flash(Color(.85, .12, .06), .35, .5); Snd.play("warn", -18)
	attack(d, to)
	if elite == "frost" and randf() < .5: B.ringwave(position, 6, 6, .7, Color(.45, .65, .85))

func strike(r: float, cosw: float, m: float, parry := true) -> void:   # 近身一击
	Fx.slash(position, face, r, cosw, Color(.85, .82, .78) if not boss else Data.EC[e], randf() < .5, randf_range(-.3, .3)); Snd.one(["swing1", "swing2", "swing3"], -12, .85)
	var q = B.pl.position - position; q.y = 0
	if q.length() < r + .3 and (q.length() < .8 or q.normalized().dot(face) > cosw):
		if B.pl.hurt(m * atk, self, parry, position) in ["hit", "block"] and elite == "blood": hp = minf(hp_max, hp + hp_max * .08)
func dashev(t0: float, dur: float, speed: float, m: float) -> Array:   # 冲刺命中一次
	var ev := []; var st := {"hit": false}; var n := int(dur / .03)
	for i in n: ev.append([t0 + i * .03, func():
		vel = face * speed
		if not st.hit and B.pl.position.distance_to(position) < rad + .95: st.hit = B.pl.hurt(m * atk, self, true, position) != "dodge"])
	ev.append([t0 + dur, func(): vel = Vector3.ZERO]); return ev
func tsec(r: float, cosw: float, t: float) -> void: tele(1, position, Vector2(r, r) * 2, yaw_of(face), t, {"cosw": cosw})
func trect(l: float, w: float, t: float) -> void: tele(2, position + face * l * .5, Vector2(w, l), yaw_of(face), t)

func attack(d: float, to: Vector3) -> void:
	match D.ai:
		"blade":
			if d > 4.5 or randf() < .3:
				go([[.02, func(): trect(6.5, 1.5, .55)]] + dashev(.55, .27, 22, 1.1) + [[.85, func(): strike(2.4, -.2, .8)]], 1.35, "Sword_Dash_RM", .9)
			else:
				go([[0, func(): tsec(3.0, .3, .5)], [.5, func(): vel = face * 6; strike(3.0, .3, .9)], [.6, func(): vel = Vector3.ZERO; face = to_pl(); tsec(3.0, .3, .4); a.play("Sword_Regular_B", .9, .08, true)], [1.0, func(): vel = face * 6; strike(3.1, .3, 1.0)], [1.1, func(): vel = Vector3.ZERO]], 1.6, "Sword_Regular_A", .55)
		"caster":
			if randf() < .55:
				var n := 3 if B.E < 6 else 5
				go([[.5, func():
					for i in n: B.shoot(position + Vector3(0, 1.3, 0) + face * .6, face.rotated(Vector3.UP, (i - (n - 1) / 2.0) * .22), {"foe": true, "own": self, "m": .7 * atk, "v": "fire", "e": "huo", "sp": 9.5, "life": 2.2})
					Snd.play("fire", -14)]], 1.2, "Spell_Simple_Shoot", .7)
			else:
				go([[.2, func():
					for i in 3: B.bomb(B.free_pos(B.pl.position + (Vector3(randf_range(-3, 3), 0, randf_range(-3, 3)) if i else Vector3.ZERO), 0), 1.9, 1.0 + i * .18, 1.0 * atk, self, {"col": Color(.85, .3, .1), "snd": "fire"})]], 1.7, "Spell_Simple_Idle", 1.2)
		"heavy":
			if d < 4 and randf() < .65: go([[0, func(): tsec(3.6, -.1, .85)], [.85, func(): strike(3.6, -.1, 1.5); Fx.shake(.25)]], 1.7, "Sword_Regular_C", .62)
			else: go([[.05, func(): trect(8, 1.9, .8)]] + dashev(.8, .42, 17, 1.4), 1.9, "Shield_Dash_RM", .8)
		"brute":
			if d > 3.6 or randf() < .4:
				var p = B.pl.position; var p0 := position; var ev := [[.05, func(): tele(0, p, Vector2(6.0, 6.0), 0, .95)]]
				for i in 15: ev.append([.45 + i * .034, func(): var k := (i + 1) / 15.0; position = p0.lerp(p, k); position.y = sin(k * PI) * 3.2])
				ev.append([.97, func(): position.y = 0; Fx.spike("rock", position, 1.7, Color(.4, .36, .3)); Fx.ring(position, 3.3, Color(.2, .2, .2)); Fx.shake(.45); Snd.play("slam", -6); if dist(B.pl.position) < 3.1: B.pl.hurt(1.5 * atk, self, false, position)])
				go(ev, 1.8, "NinjaJump_Start", 1.1)
			else: go([[0, func(): tsec(3.4, 0, .5)], [.5, func(): strike(3.4, 0, 1.0)], [.62, func(): face = to_pl(); tsec(3.4, 0, .4); a.play("Melee_Hook", .8, .08, true)], [1.02, func(): strike(3.4, 0, 1.2)]], 1.7, "Zombie_Scratch", 1.5)
		"beast":
			go([[.02, func(): trect(6.0, 1.3, .5)]] + dashev(.5, .3, 19, .9), 1.25, "Attack", 1.0)
