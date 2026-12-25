class_name Boss extends Foe
# 首领：分阶段的招式组合
var phase := 1; var last := -1; var clones: Array = []; var clone := false; var seq := 0
const PH := {"peizhao": [.5], "general": [.6, .28], "fox": [.62, .3], "wendi": [.7, .4, .15], "shadow": [.5], "dragon": [.62, .3]}

func setup(b: Battle, d: Dictionary) -> void:
	B = b; id = d.boss; D = Data.BOSSES[id]; boss = true; clone = d.get("clone", false); _base(d); hp_max *= 1.0 if not clone else .04; hp = hp_max; poise = poise_max; h = D.h; rad = .5 * h / 1.8
	var m: String = D.m
	if m == "self": m = "hero_" + Game.S.sex
	a = Actor.make(m, h, {"bright": .28, "keep_color": .0, "ink_edge": .2} if id == "shadow" else ({"bright": 1.0} if not clone else {"bright": .7})); add_child(a)
	if D.has("w"): a.hold(D.w, {"peizhao": Color(.85, .45, .45), "general": Color(1, .62, .35), "shadow": Color(.2, .2, .25)}.get(id, Color.WHITE), 1.25 if id != "general" else 1.5)
	if id == "wendi": a.hold("sword_jian", Color(.25, .25, .3), 1.2)
	if clone: _bar()
	a.appear(1.1); get_tree().create_timer(.6 if clone else 1.9, false).timeout.connect(func(): ready_ = true); think = 1.0
	if not clone and not d.get("quiet", false): B.focus = position; B.focus_t = 1.7; Snd.play("gong2", -5)

func walk(dir: Vector3, k: float) -> void:
	vel = dir * spd * k; var idle: String = "Sword_Idle" if id != "wendi" and id != "fox" else "Idle"
	a.play(("Jog_Fwd" if spd > 4 else "Walk") if vel.length() > 2.6 else ("Walk" if vel.length() > .3 else idle))
func die() -> void:
	if clone: Fx.ink(mid(), 20, 6, .7); hp = 0; B.foes.erase(self); gone = true; B.died(self); queue_free(); return
	hp = 0; ready_ = false; interrupt(true); B.focus = position; B.focus_t = 1.8; a.play("Crouch_Idle" if D.port != "" else "Death01", 1.0, .2, true); Fx.ink(mid(), 50, 12, 1.0); Fx.ring(position, 12, Data.EC[e], .9)
	for i in 10: Fx.trail_to(mid(), B.pl, Color(.95, .82, .45))
	for c in clones: if is_instance_valid(c) and c.hp > 0: c.die()
	Snd.play("break", 0); B.died(self); await get_tree().create_timer(1.4, false).timeout
	if is_instance_valid(self) and D.port == "": a.dissolve(1.0)

func ai(dt: float) -> void:
	var pp: Array = PH[id]
	if not clone and phase <= pp.size() and hp / hp_max < pp[phase - 1]: _phase(); return
	var d := dist(B.pl.position); var to := to_pl(); face = to; var side := to.cross(Vector3.UP) * strafe
	if randf() < dt * .3: strafe = -strafe
	var want := 4.0 if id in ["peizhao", "shadow", "general"] else 7.0
	if d > want + 1.5: walk((to + side * .3).normalized(), 1.0)
	elif d < want - 2.0 and id != "general": walk((-to + side).normalized(), .7)
	else: walk(side, .5)
	if think > 0: return
	vel = Vector3.ZERO; think = .7
	if clone: _clone_atk(); return
	var n: int = {"peizhao": 4, "general": 5, "fox": 5, "wendi": 6, "shadow": 4}[id]; var k := randi() % n
	if k == last: k = (k + 1) % n
	last = k; a.flash(Color(.85, .12, .06), .3, .35); call("_" + id, k, d)
	if act and phase > 1: think = 0

func _phase() -> void:
	phase += 1; interrupt(true); invul = 1.8; Fx.ring(position, 9, Data.EC[e] if e != "" else Color(.1, .1, .1), .8); Fx.ink(mid(), 40, 13, 1.1); Fx.shake(.8); Snd.play({"general": "slam", "fox": "bell2", "dragon": "roar"}.get(id, "gong2"), -2); B.hud.phase(self)
	if dist(B.pl.position) < 5: B.pl.vel = to_pl() * 16
	go([], 1.5, "Chest_Open", 1.0)
	match id:
		"fox": _clones(2)
		"wendi":
			B.world.bleed(.35, [.35, .18, .05, .0][phase - 1], 1.5); if phase == 3: _clones(3)
		"general": for i in 3: B.zone(B.free_pos(B.pl.position + Vector3(randf_range(-7, 7), 0, randf_range(-7, 7)), 0), 2.4, 16, {"foe": true, "m": .45, "col": Color(.95, .35, .1), "v": "fire"})
func _clones(n: int) -> void:
	for i in n:
		var c := B.spawn({"boss": id, "clone": true}, B.free_pos(position + Vector3(cos(i * 2.6), 0, sin(i * 2.6)) * 5, .5)); clones.append(c)
func _clone_atk() -> void:
	go([[.02, func(): trect(6, 1.4, .7)]] + dashev(.7, .27, 20, .8), 2.2, "Sword_Dash_RM", .8)

func fan(n: int, arc: float, m: float, o := {}) -> void:
	for i in n:
		var oo := {"foe": true, "own": self, "m": m * atk, "v": "orb", "e": e, "sp": 9.0, "life": 3.0}; oo.merge(o, true)
		B.shoot(position + Vector3(0, 1.2, 0) + face * .5, face.rotated(Vector3.UP, (i - (n - 1) / 2.0) * arc / maxf(1, n - 1)), oo)
func combo(list: Array, r := 3.3) -> void:   # [[前摇, 倍率, 弧度, 动作]…] 逐招预警
	var ev := []; var t := 0.0
	for x in list:
		var w: float = x[0]; var m: float = x[1]; var cs: float = x[2]; var an: String = x[3]
		ev.append([t, func(): face = to_pl(); vel = Vector3.ZERO; tsec(r, cs, w); a.play(an, (.20 if not an.ends_with("C") else .5) / w * 1.0, .08, true)])
		ev.append([t + w - .08, func(): vel = face * clampf((dist(B.pl.position) - 1.8) * 9, 0, 16)]); ev.append([t + w, func(): vel = Vector3.ZERO; strike(r, cs, m)]); t += w + .14
	go(ev, t + .55)

func _peizhao(k: int, d: float) -> void:
	var q := .85 if phase > 1 else 1.0
	match k:
		0:
			var l := [[.5 * q, .8, .2, "Sword_Regular_A"], [.36 * q, .8, .2, "Sword_Regular_B"], [.62 * q, 1.3, -.5, "Sword_Regular_C"]]
			if phase > 1: l.insert(2, [.30, .8, .2, "Sword_Regular_A"]); l.insert(3, [.30, .8, .2, "Sword_Regular_B"])
			combo(l)
		1:
			var ev := []; var n := 2 if phase == 1 else 4; var gap := .72 * q
			for i in n:
				ev.append([i * gap, func(): face = to_pl(); trect(9, 1.5, gap * .62); a.play("Sword_Dash_RM", 1.4, .06, true); Fx.ghost(a, Color(.7, .2, .2))])
				ev.append_array(dashev(i * gap + gap * .62, gap * .3, 30, 1.0))
			go(ev, n * gap + .7)
		2: go([[.55, func(): fan(5 if phase == 1 else 9, 1.3, .7, {"v": "sword", "sp": 15.0, "e": "jin"}); Snd.play("swing3", -4)], [.95, func(): if phase > 1: face = to_pl(); fan(4, .9, .7, {"v": "sword", "sp": 17.0, "e": "jin"})]], 1.6, "Sword_Regular_B", .5)
		3:
			var ev := []
			for i in (4 if phase == 1 else 8): ev.append([.1 + i * .16, func(): B.bomb(B.free_pos(B.pl.position + B.pl.vel * .3, 0), 1.7, .75, .95 * atk, self, {"col": Color(.75, .15, .12), "snd": "clash1"})])
			go(ev, 2.0, "Spell_Simple_Idle", 1.2)
func _shadow(k: int, d: float) -> void:
	if k == 3: go([[.4, func(): fan(8, TAU * .9, .7, {"v": "ink", "sp": 8.0})]], 1.2, "Chest_Open", 1.4)
	else: _peizhao(k, d)

func _general(k: int, d: float) -> void:
	match k:
		0: combo([[.85, 1.3, -.2, "Sword_Regular_B"], [.75, 1.3, -.2, "Sword_Regular_A"], [1.0, 1.9, -1.0, "Sword_Regular_C"]] if phase > 1 else [[.95, 1.3, -.2, "Sword_Regular_B"], [1.05, 1.9, -1.0, "Sword_Regular_C"]], 4.9)
		1:
			var n := phase; var ev := [[0, func(): tele(0, position, Vector2(7, 7), 0, 1.0)]]
			for i in n: ev.append([1.0 + i * .75, func(): B.ringwave(position, 20, 9.5, 1.1, Color(.72, .42, .18)); Fx.spike("rock", position, 2.6, Color(.6, .4, .25)); Fx.shake(.6); Snd.play("slam", -3); if dist(B.pl.position) < 3.5: B.pl.hurt(1.5 * atk, self, false, position)])
			go(ev, 1.7 + n * .75, "TreeChopping", 1.0)
		2:
			var ev := [[0, func(): trect(15, 3.0, 1.0)]] + dashev(1.0, .62, 23, 1.7); ev.append([1.66, func(): B.ringwave(position, 7, 9, .9, Color(.72, .42, .18)); Fx.shake(.5); Snd.play("slam", -6)]); go(ev, 2.5, "Shield_Dash_RM", .6)
		3:
			var ev := []
			for j in 5: ev.append([.2 + j * .22, func():
				for s in ([-1, 0, 1] if phase > 1 else [0]): var dd := face.rotated(Vector3.UP, s * .55); var p := position + dd * (3.0 + j * 2.7); if Vector2(p.x, p.z).length() < B.world.R: B.bomb(p, 1.9, .8, 1.3 * atk, self, {"col": Color(.85, .4, .12)}); get_tree().create_timer(.8, false).timeout.connect(func(): Fx.spike("rock", p, 1.5, Color(.7, .4, .2)))])
			go(ev, 2.4, "Spell_Simple_Shoot", .5)
		4:
			if B.foes.filter(func(f): return not f.boss and f.hp > 0).size() < 3 and phase > 1: go([[.6, func(): for i in 2: B.spawn({"id": "soldier", "hpk": .45}, B.free_pos(position + Vector3(4 - 8 * i, 0, 2), .6))]], 1.5, "Chest_Open", 1.0)
			else: _general(0, d)

func _fox(k: int, d: float) -> void:
	match k:
		0:
			var ev := []; for j in 2 + phase: ev.append([.35 + j * .42, func(): face = to_pl(); fan(5 + phase, 1.6, .6, {"v": "fire", "e": "huo", "sp": 8.0 + j * 1.2}); Snd.play("fire", -12)])
			go(ev, 1.4 + phase * .42, "Spell_Simple_Shoot", .8)
		1:   # 尾扫
			go([[0, func(): tele(0, position, Vector2(10.4, 10.4), 0, .85)], [.85, func(): strike(5.2, -1.0, 1.3, false); Fx.slash(position, -face, 5, -.4, Color(1, .95, .95)); Fx.ring(position, 5.4, Color(.8, .2, .2)); if phase > 1: B.ringwave(position, 14, 10, .8, Color(.85, .3, .2))]], 1.7, "Sword_Regular_C", .7)
		2:   # 瞬身
			var ev := []; for i in phase + 1:
				ev.append([i * .95, func(): Fx.ink(mid(), 16, 5, .6); var b = B.pl.position - B.pl.face * 2.6; position = B.free_pos(b, rad); a.appear(.2); face = to_pl(); tsec(3.6, .1, .5); a.play("Melee_Hook", .6, .05, true); Snd.play("dodge", -10)]); ev.append([i * .95 + .52, func(): strike(3.6, .1, 1.1)])
			go(ev, (phase + 1) * .95 + .5)
		3:   # 狐火环
			var ev := []; var n := 10 + phase * 2
			for j in 1 + phase: ev.append([.5 + j * .55, func():
				for i in n: var dd := Vector3.RIGHT.rotated(Vector3.UP, TAU * (i + j * .5) / n); B.shoot(position + Vector3(0, 1.0, 0) + dd, dd, {"foe": true, "own": self, "m": .6 * atk, "v": "fire", "e": "huo", "sp": 6.5, "life": 3.4})
				Snd.play("fire", -8)])
			go(ev, 1.6 + phase * .55, "Chest_Open", .9)
		4:
			var ev := []; for i in 5 + phase * 2: ev.append([.15 + i * .2, func(): B.bomb(B.free_pos(B.pl.position + Vector3(randf_range(-4, 4), 0, randf_range(-4, 4)) * (0.0 if i % 3 == 0 else 1.0), 0), 1.8, .9, 1.0 * atk, self, {"col": Color(.9, .32, .12), "snd": "fire"})])
			go(ev, 1.8 + phase * .3, "Spell_Simple_Idle", 1.2)

func _wendi(k: int, d: float) -> void:
	match k:
		0:   # 笛音成环
			var ev := []; for j in 1 + phase: ev.append([.5 + j * .6, func(): B.ringwave(position, 22, 8.5 + phase, 1.0, Color(.08, .08, .1)); Snd.play("bell", -10, 1.0 + j * .12)])
			go(ev, 1.4 + phase * .6, "Idle_Shield", 1.0)
		1:   # 墨矢旋舞
			var ev := []; var n := 14 + phase * 5
			for i in n: ev.append([.4 + i * .075, func(): for s in (2 if phase < 3 else 3): var dd := Vector3.RIGHT.rotated(Vector3.UP, i * .37 + TAU * s / (2.0 if phase < 3 else 3.0)); B.shoot(position + Vector3(0, 1.1, 0) + dd * .6, dd, {"foe": true, "own": self, "m": .6 * atk, "v": "ink", "sp": 8.0, "life": 3.0, "col": Color(.1, .1, .12)})])
			go(ev, .9 + n * .075, "Chest_Open", .7)
		2: combo([[.45, .9, .1, "Sword_Regular_A"], [.34, .9, .1, "Sword_Regular_B"], [.34, .9, .1, "Sword_Regular_A"], [.7, 1.6, -1.0, "Sword_Regular_C"]], 3.7)
		3:   # 墨潭
			var ev := []; for i in 2 + phase: ev.append([.2 + i * .25, func(): var p := B.free_pos(B.pl.position + (Vector3(randf_range(-6, 6), 0, randf_range(-6, 6)) if i else Vector3.ZERO), 0); B.bomb(p, 2.4, .9, .9 * atk, self, {"col": Color(.05, .05, .07), "cb": func(): B.zone(p, 2.4, 9, {"foe": true, "m": .5, "shape": 5, "col": Color(.04, .04, .05)})})])
			go(ev, 1.7, "Spell_Simple_Idle", 1.0)
		4:
			var ev := []; for i in 2 + phase:
				ev.append([i * .55, func(): Fx.ink(mid(), 14, 5, .7); position = B.free_pos(B.pl.position + Vector3.RIGHT.rotated(Vector3.UP, randf() * TAU) * 6, rad); a.appear(.15); face = to_pl(); trect(9, 1.5, .36); a.play("Sword_Dash_RM", 1.8, .05, true)]); ev.append_array(dashev(i * .55 + .36, .17, 36, 1.1))
			go(ev, (2 + phase) * .55 + .7)
		5:   # 画地为牢：外圈收缩
			var c = B.pl.position; go([[0, func(): tele(0, c, Vector2(20, 20), 0, 1.5, {"inner": .28, "col": Color(.06, .06, .08)})], [1.5, func(): Fx.ink(c, 40, 12, 1.2); Fx.shake(.7); Snd.play("slam", -2); var q := Vector2(B.pl.position.x - c.x, B.pl.position.z - c.z).length(); if q > 2.9 and q < 10: B.pl.hurt(1.6 * atk, self, false, c)]], 2.3, "Spell_Simple_Idle", 1.0)
