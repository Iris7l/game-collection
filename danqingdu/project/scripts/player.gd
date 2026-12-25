class_name Player extends Node3D
var B: Battle; var a: Actor; var st := {}; var hp := 1.0; var qi := 100.0; var will := 0.0; var state := "free"; var tm := 0.0; var vel := Vector3.ZERO; var face := Vector3(0, 0, -1)
var combo := 0; var combo_t := 0.0; var iframe := 0.0; var dash_n := 2; var dash_cd := 0.0; var dash_dir := Vector3.ZERO; var cds := [0.0, 0.0, 0.0]; var buf := ""; var buf_t := 0.0; var guard_t := 0.0; var shield := 0.0; var shield_t := 0.0; var shield_art := {}
var focus_hit := 0.0; var fury := 0.0; var hot := 0.0; var hot_t := 0.0; var orbit := {}; var fired := false; var cur := {}; var pills := 0; var revive := false; var flys: Array = []; var fly_t := 1.0; var ally_used := false; var inv_hit := 0.0; var regen := 0.0; var lunge := 0.0; var pad := false; var seen_t := 0.0; var dodge_cd := 0.0
const DUR := {"Sword_Regular_A": [.43, .16], "Sword_Regular_B": [.50, .20], "Sword_Regular_C": [.95, .40]}

func setup(b: Battle) -> void:
	B = b; a = Actor.make("hero_" + Game.S.sex, 1.82); add_child(a); refresh(true); _weapon()
	if Game.run:
		hp = clampf(Game.run.hp, .02, 1.0) * st.hp_max
	qi = st.qi_max * .6; dash_n = st.dashes; pills = Game.S.pills.huiyuan if Game.run or B.cfg.get("trib", {}) else 0; revive = has("y_life") and not Game.run.get("revived", false)
	if Game.has_t("t_ult"): will = 50
	a.rotation.y = 0; _flys()
func _weapon() -> void:
	var s = Game.art(Game.S.sword); var c: Color = Data.EC[Game.info(s).e]; a.hold("sword_han" if s.id == "houtu" else "sword_jian", Color.WHITE.lerp(c, .28).lightened(.1), 1.15)
func refresh(full := false) -> void:
	st = Game.stats()
	if full: hp = st.hp_max
func has(b: String) -> bool: return Game.run != null and b in Game.run.boons
func _flys() -> void:
	for i in mini(st.swords, 8):
		var n := Kit.env("sword_jian", {"keep_color": .9, "bright": 1.35}, Color(.9, .96, 1)); n.scale = Vector3.ONE * .62; B.add_child(n); flys.append({"n": n, "cd": 0.0})
func add_will(v: float) -> void:
	var o := will; will = minf(100, will + v * (1 + st.will / 100.0))
	if o < 100 and will >= 100: Snd.play("willfull", -6); Fx.ring(position, 2.6, Color(.95, .85, .5))
func heal(v: float, show := true) -> void:
	if hp <= 0: return
	hp = minf(st.hp_max, hp + v)
	if show and v > 1: Fx.num(position + Vector3(0, 2.2, 0), "+%d" % int(v), Color(.30, .62, .32), .85)

var did := {}; var guards := 0
func press(x: String) -> void: buf = x; buf_t = .28; did[x] = did.get(x, 0) + 1
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventJoypadButton or e is InputEventJoypadMotion: pad = true
	elif e is InputEventMouse: pad = false
	for x in ["atk", "dash", "s1", "s2", "s3", "ult"]:
		if e.is_action_pressed(x): press(x)
	if e.is_action_pressed("pill"): pill()
	if e.is_action_pressed("ally"): ally()

func aim() -> Vector3:
	var d := Vector3.ZERO
	if B.bot: var f := B.nearest(position); d = (f.near_pt(position) - position) if f else face
	elif pad:
		var v := Input.get_vector("aim_l", "aim_r", "aim_u", "aim_d"); d = Vector3(v.x, 0, v.y)
		if d.length() < .3: var f := B.nearest(position, 9); d = (f.near_pt(position) - position) if f else face
	else: d = B.aim_point() - position
	d.y = 0
	if d.length() < .05: return face
	d = d.normalized()
	var best := .80; var r := d   # 轻微的出剑吸附
	for f in B.alive():
		var q: Vector3 = f.near_pt(position) - position; q.y = 0
		if q.length() < 6 and q.normalized().dot(d) > best: best = q.normalized().dot(d); r = q.normalized()
	return r

func _process(dt: float) -> void:
	if hp <= 0: return
	for i in 3: cds[i] = maxf(0, cds[i] - dt)
	iframe -= dt; combo_t -= dt; buf_t -= dt; fury -= dt; inv_hit -= dt; dodge_cd -= dt; qi = minf(st.qi_max, qi + st.qi_reg * dt); seen_t += dt
	if buf_t < 0: buf = ""
	if dash_n < st.dashes:
		dash_cd -= dt
		if dash_cd <= 0: dash_n += 1; dash_cd = 1.1
	if hot_t > 0: hot_t -= dt; hp = minf(st.hp_max, hp + hot * dt)
	if Game.has_t("t_regen"): hp = minf(st.hp_max, hp + st.hp_max * .004 * dt)
	if shield_t > 0:
		shield_t -= dt
		if shield_t <= 0 or shield <= 0: _shield_end()
	if orbit: _orbit(dt)
	_fly(dt)
	if B.bot: Bot.drive(self, dt)
	var mv := Input.get_vector("left", "right", "up", "down") if not B.bot else Bot.mv
	var want := Vector3(mv.x, 0, mv.y)
	if B.state in ["win", "intro"]: want = Vector3.ZERO; buf = ""
	tm -= dt
	match state:
		"free": _free(want, dt)
		"atk": _atk(dt, want)
		"dash": _dash(dt)
		"guard": _guard(dt, want)
		"cast", "hurt":
			vel = vel.lerp(Vector3.ZERO, minf(1, dt * 9))
			if state == "cast" and not fired and tm < cur.at: fired = true; cur.fn.call()
			if state == "cast" and buf == "dash" and dash_n > 0 and fired: _start_dash(want)
			elif tm <= 0: state = "free"
		"leap":
			var k = 1 - tm / cur.dur; position = cur.a.lerp(cur.b, k); position.y = sin(k * PI) * 3.4
			if tm <= 0: position.y = 0; state = "cast"; tm = .3; fired = true; cur.at = 0; cur.fn.call()
	if state != "leap": position = B.free_pos(position + vel * dt, .4); position.y = 0
	a.rotation.y = lerp_angle(a.rotation.y, atan2(face.x, face.z), minf(1, dt * 18))
	if position.length() > 0: pass

func _acts(want: Vector3) -> bool:
	match buf:
		"dash": if dash_n > 0: _start_dash(want); return true
		"atk": _start_atk(); return true
		"s1", "s2", "s3": return cast(int(buf[1]) - 1)
		"ult": if will >= 100: ultimate(); return true
	return false

func _free(want: Vector3, dt: float) -> void:
	var g := Input.is_action_pressed("guard") if not B.bot else Bot.guard
	if g and buf == "": state = "guard"; guards += 1; guard_t = 0; a.play("Sword_Block", 1.6, .06, true); return
	if Input.is_action_pressed("atk") and buf == "" and not B.bot: press("atk")
	if buf != "" and _acts(want): return
	var sp: float = st.move
	vel = vel.lerp(want * sp, minf(1, dt * 14))
	if want.length() > .15:
		face = want.normalized(); a.play("Sprint" if want.length() > .8 else "Jog_Fwd", 1.0 * sp / 6.4)
		if fmod(seen_t, .30) < dt: Snd.play("step", -20)
	else: a.play("Sword_Idle" if B.alive().size() else "Idle")

func _start_atk() -> void:
	buf = ""; var s: Dictionary = Data.SWORDS[Game.art(Game.S.sword).id]
	if combo_t <= 0 or combo >= s.h.size(): combo = 0
	var h: Array = s.h[combo]; face = aim(); var sp: float = h[4] * st.as; var d: Array = DUR[h[3]]
	state = "atk"; tm = d[0] / sp; fired = false; cur = {"h": h, "s": s, "at": tm - d[1] / sp, "last": combo == s.h.size() - 1, "i": combo}; combo += 1; combo_t = tm + .5
	a.play(h[3], sp * (1.25 if h[3].ends_with("C") else 1.0), .06, true)
	var f := B.nearest(position, 7); lunge = 5.0
	if f:
		var gap: float = (f.near_pt(position) - position).length() - f.rad - 1.3
		if (f.near_pt(position) - position).normalized().dot(face) > .5: lunge = clampf(gap / maxf(d[1] / sp, .05), 0, 17)
	vel = face * lunge
	Snd.one(["swing1", "swing2", "swing3"], -10, 1.0 if not cur.last else .8)
func _atk(dt: float, want: Vector3) -> void:
	if not fired and tm <= cur.at:
		fired = true; var h: Array = cur.h; var s: Dictionary = cur.s; var col: Color = Data.EC[s.e]; vel *= .15
		Fx.slash(position, face, h[1] * 1.05, h[2], col, cur.i % 2 == 1, [.35, -.3, .0][cur.i % 3] if not cur.last else 0.0, .3 if cur.last else .24)
		var o := {"m": h[0], "e": s.e, "src": "sword", "poise": h[5], "will": s.will, "kb": 5.0 if cur.last else 1.5, "fin": cur.last}
		if s.has("slow"): o.slow = 2.5
		var n := B.sector(position, face, h[1], h[2], o)
		if n:
			Snd.one(["hit1", "hit2", "hit3"], -6 if cur.last else -9); B.hitstop(62 if cur.last else 34); Fx.shake(.42 if cur.last else .2); qi = minf(st.qi_max, qi + 2.4)
			if Game.heart("wuxiang") > 0 and randf() < .35: 
				var f := B.nearest(position, 8)
				if f: B.shoot(f.position + Vector3(randf_range(-2, 2), 5, randf_range(-2, 2)), Vector3.DOWN, {"m": Game.heart("wuxiang") / 100.0, "e": "jin", "src": "fly", "v": "sword", "home": 14.0, "sp": 26})
		if cur.last and s.get("boom", false): B.area(position + face * 2.6, 2.4, {"m": .9, "e": "huo", "src": "sword", "poise": 8}); Fx.burst(position + face * 2.6 + Vector3(0, .5, 0), col, 22, 8, .7); Fx.ring(position + face * 2.6, 2.6, col); Snd.play("fire", -9)
		if cur.last and has("x_wave"): B.shoot(position + Vector3(0, 1, 0) + face, face, {"m": 1.1, "e": s.e, "src": "sword", "v": "ice", "sp": 24, "pierce": 4, "r": 1.1, "size": 2.2, "life": .7})
	vel = vel.lerp(want * st.move * .22, minf(1, dt * 10))
	if fired and buf == "dash" and dash_n > 0: _start_dash(want); return
	if fired and buf in ["s1", "s2", "s3", "ult"] and _acts(want): return
	if tm <= .0:
		state = "free"
		if buf == "atk": _start_atk()

func _start_dash(want: Vector3) -> void:
	buf = ""; if state == "guard": Bot.guard = false
	dash_n -= 1; if dash_cd <= 0: dash_cd = 1.1
	dash_dir = want.normalized() if want.length() > .2 else face; face = dash_dir; state = "dash"; tm = .24; iframe = .30; fired = false; a.play("Slide", 2.2, .04, true); Snd.play("dash", -8); Fx.ghost(a, Data.EC[Game.info(Game.art(Game.S.sword)).e].darkened(.2)); Fx.ink(position + Vector3(0, .3, 0), 6, 3, .5)
	if Game.heart("taxue") > 0: focus_hit = maxf(focus_hit, Game.heart("taxue") / 100.0)
	if has("x_dash"): B.area(position + dash_dir * 2.4, 2.4, {"m": .8, "e": Game.info(Game.art(Game.S.sword)).e, "src": "sword", "poise": 6}); Fx.slash(position + dash_dir * 1.6, dash_dir, 2.8, -.6, Color.WHITE)
func _dash(dt: float) -> void:
	vel = dash_dir * (21.0 if Game.has_t("t_dash") else 17.5)
	if tm < .12 and not fired: fired = true; Fx.ghost(a, Color(.2, .22, .26))
	if buf == "atk" and tm < .1: vel *= .4; _start_atk(); return
	if tm <= 0: state = "free"; vel *= .35

func _guard(dt: float, want: Vector3) -> void:
	guard_t += dt; var g := Input.is_action_pressed("guard") if not B.bot else Bot.guard
	vel = vel.lerp(want * st.move * .35, minf(1, dt * 12)); face = aim()
	if guard_t > .3: a.ap.speed_scale = .15
	if buf == "dash" and dash_n > 0: a.ap.speed_scale = 1; _start_dash(want); return
	if buf in ["s1", "s2", "s3", "ult"] and _acts(want): a.ap.speed_scale = 1; return
	if not g and guard_t > .16: a.ap.speed_scale = 1; state = "free"

# 返回 dodge / parry / block / hit
func hurt(m: float, src, parry: bool, from: Vector3, dot := false) -> String:
	if hp <= 0 or B.over or state == "leap": return "dodge"
	if iframe > 0 and not dot:
		if iframe > .12 and dodge_cd <= 0 and state == "dash": dodge_cd = 1.2; focus_hit = maxf(focus_hit, .5); B.slowmo(.3, .32); Fx.num(position + Vector3(0, 2.3, 0), "闪", Color(.25, .40, .55), 1.1); add_will(8); Snd.play("dodge", -5); B.perfect += 1
		return "dodge"
	if inv_hit > 0 and not dot: return "dodge"
	if dot and state == "dash": return "dodge"
	var d: float = Data.e_atk(B.E) * m * st.taken * [.65, 1.0, 1.3][Game.opt.diff]
	if state == "guard" and not dot and parry:
		if guard_t < (.30 if Game.has_t("t_parry") else .20):
			B.perfect += 1; add_will(18); guard_t = 0; B.slowmo(.22, .26); Snd.one(["clash1", "clash2"], -2); Fx.shake(.35); Fx.burst(position + face + Vector3(0, 1.2, 0), Color(1, .92, .65), 18, 9, .22, .4); Fx.num(position + Vector3(0, 2.3, 0), "破", Color(.72, .42, .10), 1.3); inv_hit = .25
			if Game.has_t("t_parry"): fury = 4.0
			var tc := Game.heart("tingchao")
			if tc > 0: qi = minf(st.qi_max, qi + tc)
			if src and is_instance_valid(src) and src.hp > 0 and src.dist(position) < 6:
				src.pdmg(src.poise_max * (.28 if src.boss else .8)); src.interrupt()
				if tc > 0: B.hit(src, {"m": 1.5, "e": Game.info(Game.art(Game.S.sword)).e, "src": "sword", "poise": 5}); Fx.slash(position, (src.position - position).normalized(), 3.2, .2, Color(1, .95, .8))
			if has("x_parry"):
				for f in B.alive(): if f.dist(position) < 6 and f != src: f.pdmg(f.poise_max * (.2 if f.boss else 1.0))
			return "parry"
		var c := 9.0
		if qi >= c: qi -= c; d *= .25; Snd.one(["clash1", "clash2"], -9); Fx.burst(position + face + Vector3(0, 1.1, 0), Color(.8, .8, .8), 8, 5, .2, .3); vel = (position - from).normalized() * 5; _lose(d); return "block"
	if shield > 0: 
		var s := minf(shield, d); shield -= s; d -= s; Fx.burst(position + Vector3.UP, Data.EC.jin, 6, 4, .25, .3)
		if d <= .5: return "block"
	B.hits_taken += 0 if dot else 1; _lose(d)
	if Bot.dbg: var kk := "%s%s m%.1f k%d" % [src.id if src else "-", " dot" if dot else "", m, src.last if src is Boss else 0]; Bot.src[kk] = Bot.src.get(kk, 0) + 1
	if hp <= 0: return "hit"
	if not dot:
		inv_hit = .55; Fx.shake(.45); Snd.play("hurt", -6); a.flash(Color(.8, .1, .05), .2)
		if not (Game.heart("kunyuan") > 0 and m < 1.5) and state != "cast": state = "hurt"; tm = .22; a.play("Hit_Chest", 1.4, .05, true); vel = (position - from).normalized() * Vector3(1, 0, 1) * 7
	return "hit"
func _lose(d: float) -> void:
	hp -= d; Fx.num(position + Vector3(0, 2.0, 0), str(int(maxf(1, d))), Color(.72, .10, .06), .9); B.hud.hurt(d / st.hp_max)
	if hp <= 0:
		if revive: revive = false; Game.run.revived = true; hp = st.hp_max * .4; iframe = 2.0; Fx.ring(position, 6, Data.EC.mu); Fx.burst(position + Vector3.UP, Data.EC.mu, 40, 9, .6); B.area(position, 6, {"m": 3.0, "e": "mu", "src": "skill", "kb": 8}); B.hud.toast("枯木逢春"); return
		hp = 0; a.play("Death01", 1.0, .1, true); Snd.play("death", -4); B.lose()

func pill() -> void:
	if pills <= 0 or hp <= 0 or hp >= st.hp_max * .99: return
	pills -= 1; Game.S.pills.huiyuan -= 1; heal(st.hp_max * .4); Fx.burst(position + Vector3(0, .5, 0), Data.EC.mu, 20, 4, .4, .8, 1, 2); Snd.play("heal", -6)
func ally() -> void:
	if ally_used or Game.S.love.peizhao < 3 or not Game.flag("pei_ally") or Game.run == null: return
	var f := B.nearest(position)
	if f == null: return
	ally_used = true; B.hud.toast("裴照：“退后，这一剑我来。”", 2.0); var p := Actor.make("peizhao", 1.95); p.hold("sword_han"); B.add_child(p); p.position = position + Vector3(2, 0, 1); p.appear(.2)
	for i in 5:
		await get_tree().create_timer(.2, false).timeout
		if not is_instance_valid(f) or f.hp <= 0: f = B.nearest(position)
		if f == null: break
		var c: Vector3 = f.near_pt(position); var ang := i * 2.5; p.position = c + Vector3(cos(ang), 0, sin(ang)) * 2.2; p.rotation.y = atan2(c.x - p.position.x, c.z - p.position.z); p.play(["Sword_Regular_A", "Sword_Regular_B"][i % 2], 2, .03, true)
		Fx.slash(p.position, (c - p.position).normalized(), 3.6, .1, Color(.85, .25, .2), i % 2 == 0); B.area(c, 2.6, {"m": 1.8, "e": "jin", "src": "skill", "poise": 25}); Snd.one(["hit1", "hit2"], -6); B.hitstop(30)
	p.dissolve(.5).tween_callback(p.queue_free)

# ---------- 神通 ----------
func cast(i: int, free := false, pw := 1.0) -> bool:
	if i >= Game.skill_slots(): return false
	var ar = Game.art(Game.S.skills[i])
	if ar == null or cds[i] > 0: buf = ""; return false
	var s: Dictionary = Data.SKILLS[ar.id]; var cost: float = s.c * (1.2 if Game.has_t("t_sword") else 1.0)
	if qi < cost: buf = ""; B.hud.toast("真气不足", .7); Snd.play("deny", -14); return false
	buf = ""; qi -= cost; cds[i] = s.cd * st.cdm * (.7 if ar.w == "swift" else 1.0)
	if has("y_two") and randf() < .3: cds[i] = .3
	face = aim(); var pt := B.aim_point() if not B.bot and not pad else Vector3.INF
	if pt == Vector3.INF: var f := B.nearest(position); pt = f.near_pt(position) if f else position + face * 5
	if pt.distance_to(position) > 12: pt = position + (pt - position).normalized() * 12
	var an: String = {"strike": "Sword_Dash_RM", "cone": "Punch_Cross", "nova": "Sword_Regular_C", "guard": "Chest_Open", "heal": "Chest_Open"}.get(s.k, "Spell_Simple_Shoot")
	fired = false; state = "cast"; tm = .36; cur = {"at": .24, "fn": func(): do_skill(ar, s, face, pt, 1.0)}; vel *= .2; a.play(an, 1.5, .06, true); B.hud.cast(s.n, s.e)
	if s.p.get("leap", false): state = "leap"; tm = .5; cur.dur = .5; cur.a = position; cur.b = B.free_pos(pt if pt.distance_to(position) < 8 else position + face * 8, .5); a.play("NinjaJump_Start", 2.2, .05, true)
	if ar.w == "twice": get_tree().create_timer(.75, false).timeout.connect(func(): if hp > 0 and not B.over: do_skill(ar, s, face, pt, .5))
	return true

func do_skill(ar: Dictionary, s: Dictionary, dir: Vector3, pt: Vector3, pw: float) -> void:
	var p: Dictionary = s.p; var m: float = s.m * Data.RMUL[ar.r] * pw; var big := 1.4 if ar.w == "wide" else 1.0; var c: Color = Data.EC[s.e]
	var o := {"m": m, "e": s.e, "src": "skill", "w": ar.w, "poise": p.get("poise", 9), "kb": p.get("push", 1.5)}
	if p.get("burn", 0.0): o.burn = p.burn
	if s.e == "mu" and has("x_root"): o.root = .7
	if p.get("freeze", 0.0): o.freeze = p.freeze
	if p.get("stun", 0.0): o.stun = p.stun
	Snd.play({"jin": "cast_jin", "mu": "cast_mu", "shui": "ice", "huo": "fire", "tu": "slam"}[s.e], -7)
	var n := 0
	match s.k:
		"fan":
			var echo := {"n": 0}
			for i in p.n:
				var k: float = 0.0 if p.n == 1 else (i / (p.n - 1.0) - .5) * p.arc; var d := dir.rotated(Vector3.UP, k); var oo := o.duplicate(); oo.merge({"v": p.v, "sp": p.sp, "home": p.get("home", 0.0), "pierce": p.get("pierce", 0), "boom": p.get("boom", 0.0) * big, "r": .6 * big, "echo": echo, "size": big, "life": 1.6}, true)
				if p.v == "sword": B.shoot(position + Vector3(0, 1.6, 0) - dir * .6 + d.cross(Vector3.UP) * k, (d + Vector3(0, .25, 0)).normalized(), oo)
				else: B.shoot(position + Vector3(0, 1.1, 0) + d * .5, d, oo)
			if ar.w == "echo": get_tree().create_timer(1.2, false).timeout.connect(func(): if echo.n >= 3: qi = minf(st.qi_max, qi + s.c * .5))
		"cone":
			n = B.sector(position, dir, p.r * big, p.cos, o)
			for i in 3: Fx.burst(position + dir * (1.4 + i * 1.6) + Vector3(0, .8, 0), c, 14, 6, 1.0, .5, .4, 1)
			Fx.slash(position, dir, p.r * big, p.cos, c, false, 0, .4); Fx.shake(.4)
		"nova":
			n = B.area(position, p.r * big, o); Fx.ring(position, p.r * 1.1 * big, c, .5); Fx.burst(position + Vector3(0, .4, 0), c, 30, 11, .8); Fx.shake(.6)
			if s.e == "tu": Fx.spike("rock", position, 2.4, c)
		"strike":
			var a0 := position; var b0 := B.free_pos(position + dir * p.len * big, .4); iframe = .3; Fx.ghost(a, c); Fx.beam(a0 + Vector3.UP, b0 + Vector3.UP, 1.6, c, .4)
			for f in B.alive():
				var q: Vector3 = f.near_pt(position); var tt := clampf((q - a0).dot(dir), 0, a0.distance_to(b0)); if (a0 + dir * tt - q * Vector3(1, 0, 1)).length() < p.w * big + f.rad: B.hit(f, o); n += 1
			if p.has("trail"): for i in 4: B.zone(a0.lerp(b0, i / 3.0), 1.5, p.trail, {"m": m * .16, "e": "huo", "src": "skill", "w": "", "poise": 1})
			position = b0; Fx.ghost(a, c); Fx.shake(.4)
		"fall":
			var q := pt; var dl: float = p.delay; var mk := Fx.deco(0, q, Vector2(p.r, p.r) * 2 * big, 0, c); var tw := mk.create_tween(); tw.tween_method(func(v): Fx.setp(mk, "prog", v), 0.0, 1.0, dl); tw.tween_callback(mk.queue_free)
			var big_n: Node3D
			if p.v == "sword": big_n = Kit.env("sword_jian", {"keep_color": 1.0, "bright": 1.8}, c.lightened(.5)); big_n.scale = Vector3.ONE * 6.0; big_n.rotation.x = PI
			else: big_n = MeshInstance3D.new(); var bm := BoxMesh.new(); bm.size = Vector3(3.2, 2.2, 3.2); big_n.mesh = bm; big_n.material_override = Kit.mat(null, Color(.62, .46, .28), {"keep_color": .9})
			B.add_child(big_n); big_n.position = q + Vector3(0, 22, 0); var t2 := big_n.create_tween(); t2.tween_interval(dl - .16); t2.tween_property(big_n, "position:y", 3.6 if p.v == "sword" else 1.1, .16); t2.tween_interval(.5); t2.tween_property(big_n, "scale", Vector3.ONE * .01, .3); t2.tween_callback(big_n.queue_free)
			await get_tree().create_timer(dl, false).timeout
			if not is_instance_valid(B): return
			n = B.area(q, p.r * big, o); Fx.ring(q, p.r * 1.2 * big, c, .5); Fx.burst(q + Vector3(0, .4, 0), c, 34, 13, .8); Fx.ink(q + Vector3(0, .3, 0), 16, 9, .9); Fx.shake(.8); Snd.play("slam", -3); B.hitstop(60)
		"line":
			var p0 := position; var seen := []
			for i in p.n:
				if not is_instance_valid(B): return
				var q: Vector3 = p0 + dir * p.step * (i + 1); Fx.spike(p.v, q, p.r, c)
				if p.v == "wave": Fx.ring(q, p.r * 1.2, c, .35)
				for f in B.alive(): if f.dist(q) < p.r * big + f.rad and f.lh.get(ar.uid, -9.0) < B.t - .45: f.lh[ar.uid] = B.t; var oo := o.duplicate(); oo.from = q - dir * 2; B.hit(f, oo); n += 1
				Fx.shake(.2); await get_tree().create_timer(.075, false).timeout
		"field":
			var oo := o.duplicate(); oo.merge(p); oo.m = m; oo.poise = 3; oo.kb = 0; B.zone(pt, p.r * big, p.t, oo); Fx.ring(pt, p.r * big, c)
		"guard": shield = st.hp_max * p.shield * Data.RMUL[ar.r]; shield_t = p.t; shield_art = {"o": o}; Fx.ring(position, 2.4, c); a.par("flash_col", c); a.par("flash", .22)
		"heal": hot = st.hp_max * m * .8 / p.t; hot_t = p.t; Fx.ring(position, 3, c); Fx.burst(position + Vector3(0, .5, 0), c, 22, 4, .4, 1, 1, 2); B.area(position, 3.5, {"m": .6, "e": "mu", "src": "skill", "w": ar.w})
		"orbit":
			if orbit: for x in orbit.ns: x.queue_free()
			orbit = {"t": p.t, "a": 0.0, "ns": [], "o": o, "r": p.r * big, "tk": 0.0}
			for i in p.n: var x := Kit.env("sword_jian", {"keep_color": 1.0, "bright": 1.6}, c.lightened(.4)); B.add_child(x); orbit.ns.append(x)
	if ar.w == "echo" and n >= 3: qi = minf(st.qi_max, qi + s.c * .5)

func _shield_end() -> void:
	shield_t = 0; a.par("flash", 0.0); Fx.ring(position, 5, Data.EC.jin); Fx.burst(position + Vector3.UP, Data.EC.jin, 20, 9, .4); var o: Dictionary = shield_art.o.duplicate(); o.kb = 7; B.area(position, 4.6, o); shield = 0; Snd.play("clash1", -6)
func _orbit(dt: float) -> void:
	orbit.t -= dt; orbit.a += dt * 5.5; orbit.tk -= dt; var k: int = orbit.ns.size()
	for i in k:
		var an: float = orbit.a + TAU * i / k; var x: Node3D = orbit.ns[i]; x.position = position + Vector3(cos(an) * orbit.r, 1.0, sin(an) * orbit.r); x.rotation = Vector3(PI / 2, -an, 0)
	if orbit.tk <= 0: orbit.tk = .32; B.area(position, orbit.r + .6, orbit.o)
	if orbit.t <= 0: for x in orbit.ns: x.queue_free()
	if orbit.t <= 0: orbit = {}

func _fly(dt: float) -> void:   # 御剑：自行攻敌的飞剑
	fly_t -= dt; var k := flys.size()
	for i in k:
		var f: Dictionary = flys[i]; f.cd -= dt; var n: Node3D = f.n; n.visible = f.cd <= 0
		var ang := (i - (k - 1) / 2.0) * .42; var bk := -face.rotated(Vector3.UP, ang); var tgt := position + bk * (1.0 + absf(ang) * .2) + Vector3(0, 1.75 + sin(B.t * 2 + i) * .1 - absf(ang) * .25, 0)
		n.position = n.position.lerp(tgt, minf(1, dt * 9)); n.rotation = Vector3(0, atan2(-face.x, -face.z), -ang * .8)
	if fly_t <= 0 and k and B.state == "fight":
		var e := B.nearest(position, 11)
		if e:
			for f in flys:
				if f.cd <= 0:
					f.cd = 2.0; fly_t = 1.9 / k; var m := .42 * (1.5 if Game.has_t("t_swords") else 1.0)
					B.shoot(f.n.position, (e.mid() - f.n.position).normalized(), {"m": m, "e": Game.info(Game.art(Game.S.sword)).e, "src": "fly", "v": "sword", "sp": 23, "home": 10.0, "size": .65, "poise": 2}); return
		fly_t = .3

func ultimate() -> void:
	buf = ""; will = 0; var s: Dictionary = Data.SWORDS[Game.art(Game.S.sword).id]; var c: Color = Data.EC[s.e]
	state = "cast"; tm = 1.15; fired = true; cur = {"at": 0.0, "fn": func(): pass}; iframe = 1.5; inv_hit = 1.6; vel = Vector3.ZERO; a.play("Sword_Regular_Combo", 2.4, .05, true); B.slowmo(.35, .55); Snd.play("ult", -2); B.hud.ult(s.n, c); B.world.post.set_shader_parameter("focus", .8)
	var reps := 2 if has("y_ult") else 1; var mk := 1.0 + Game.heart("gengjinq") / 100.0
	for rp in reps:
		var pw := (1.0 if rp == 0 else .6) * mk
		for i in 9:
			await get_tree().create_timer(.075, false).timeout
			if not is_instance_valid(B): return
			var es := B.alive().filter(func(f): return f.dist(position) < 13)
			var q := position + Vector3(randf_range(-5, 5), 0, randf_range(-5, 5))
			if es.size(): var f: Foe = es.pick_random(); q = f.near_pt(position) * Vector3(1, 0, 1)
			var d := Vector3.RIGHT.rotated(Vector3.UP, randf() * TAU); Fx.beam(q - d * 7 + Vector3(0, .5 + randf() * 1.4, 0), q + d * 7 + Vector3(0, .5 + randf() * 1.4, 0), .8, c.lightened(.3), .3); Fx.slash(q, d, 4, -.2, c, i % 2 == 0, randf_range(-.6, .6)); B.area(q, 3.0, {"m": .85 * pw, "e": s.e, "src": "ult", "poise": 12}); Snd.one(["swing1", "swing2", "hit1"], -7); Fx.shake(.35)
		Fx.ring(position, 13, c, .7); Fx.ink(position + Vector3.UP, 40, 15, 1.2); B.area(position, 13, {"m": 3.4 * pw, "e": s.e, "src": "ult", "poise": 60, "kb": 9}); B.hitstop(130); Fx.shake(1.0); Snd.play("slam", 0)
	B.world.post.set_shader_parameter("focus", 0.0)
