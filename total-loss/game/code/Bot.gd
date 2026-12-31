class_name Bot
extends RefCounted
# 会玩的机器人：用来测关卡能不能打通，也用来拍图。react 越大越笨。
var s: Sim; var react := .2; var seen := {}; var rng := RandomNumberGenerator.new(); var hold := 0; var aimp := Vector2.ZERO; var path := []; var rep := 0; var stuck := 0.; var lp := Vector2.ZERO; var fld := PackedInt32Array(); var err := .05
func _init(sim: Sim, r := .2, sd := 1): s = sim; react = r; rng.seed = sd; fld.resize(s.W * s.Hh)
var ctg = null; var esc := Vector2.RIGHT
func _car() -> Array:
	var p := s.pl.pos; var g = null; var gd := 1e9; var sees := false; var best = null
	for a in s.actors:
		if a.team == 1 and a.alive and a.t != "j":
			var v := s.walkable(p, a.pos, .75); var d: float = a.pos.distance_to(p) + (0. if v else 30.); if a == ctg: d -= 5.
			if d < gd: gd = d; g = a.pos; sees = v; best = a
	ctg = best
	if g == null: return [Vector2.ZERO, p + Vector2.RIGHT, 0]
	var mv: Vector2 = (g - p).normalized()
	if not sees: path = s.path_to(p, g); while path.size() > 1 and s.walkable(p, path[1], .8): path.pop_front()
	if not sees and path.size() > 0: mv = (path[0] - p).normalized()
	if s.tick_n % 90 == 0: stuck = .6 if lp.distance_to(p) < .8 else 0.; lp = p; esc = Vector2.from_angle(rng.randf() * TAU)
	if stuck > 0.: stuck -= Defs.DT; mv = esc
	return [mv, p + mv * 4., 4 if sees and gd > 4. and s.tick_n % 120 < 3 else 0]
# 走不通时，找最近的薄墙撞过去
func _dry(p: Vector2) -> Array:
	var bd := 1e9; var r := []
	for y in s.Hh:
		for x in range(1, s.W):
			if s.vt(x, y) != Level.DRY: continue
			for k in [-1., 1.]:
				var q := Vector2(x + k * .7, y + .5); var d := q.distance_to(p)
				if d < bd and (d < .8 or not s.path_to(p, q).is_empty()): bd = d; r = [q, Vector2(-k, 0)]
	return r
func think() -> Array:
	if s.L.meta.has("drive"): return _car()
	var p := s.pl.pos; var mv := Vector2.ZERO; var b := 0; rep -= 1; var tgt = null; var bd := 1e9
	for a in s.actors:
		if a.team != 1 or not a.alive: continue
		var d: float = a.pos.distance_to(p); var vis: bool = d < 13. and s.los(p, a.pos)
		if a.t == "j":
			if d < 2.6 and vis: mv += (p - a.pos).normalized() * 1.5
			continue
		if vis: seen[a.id] = seen.get(a.id, 0.) + Defs.DT * s.ts
		else: seen.erase(a.id)
		if vis and seen[a.id] > react:
			var k := d + (6. if a.down > 0. else 0.) - (3. if a.see else 0.); if k < bd: bd = k; tgt = a
	var w: Dictionary = Defs.W[s.pl.wid]; var armed: bool = w.k == "gun" and s.pl.ammo > 0
	if tgt != null:
		var d: float = tgt.pos.distance_to(p); var lead: Vector2 = tgt.pos + tgt.vel * (d / 40. if armed else .05); aimp = lead + Vector2(rng.randf_range(-err, err), rng.randf_range(-err, err)) * d
		if tgt.down > 0.:
			mv += (tgt.pos - p).normalized(); if d < 1.15 and s.tick_n % 14 == 0: b |= 1
		elif tgt.boss != null:
			mv += (p - tgt.pos).orthogonal().normalized() + (tgt.pos - p).normalized() * (.4 if d > 6. else -.8)
			if armed: b |= 1 if w.get("au", false) or s.tick_n % 8 < 4 else 0
		elif armed and s.ray(p, tgt.pos, 1).glass.size() < 3:
			if d < 11.: b |= 1 if w.get("au", false) or s.tick_n % 6 < 3 else 0
			mv += (p - tgt.pos).normalized() * (.9 if d < 4. else -.2) + (p - tgt.pos).orthogonal().normalized() * .5
		elif w.k == "melee" and s.pl.wid != "fists" and tgt.t != "c":
			mv += (tgt.pos - p).normalized()
			if d < w.reach + .3: b |= 1 if s.tick_n % 6 < 3 else 0
			elif d < 4. and d > 2. and tgt.see and s.tick_n % 20 < 3: b |= 2
			elif d < 4.6 and s.dash_cd <= 0.: b |= 4
		else:
			mv += (tgt.pos - p).normalized() * (1. if tgt.t != "c" else -1.)
			if d < 4.4 and s.dash_cd <= 0. and tgt.t != "c": b |= 4
			elif d < 1.4 and s.tick_n % 6 < 3: b |= 1
			if w.k == "gun" and d < 5. and s.tick_n % 10 < 3: b |= 2
	else:
		aimp = p + (s.pl.vel if s.pl.vel.length() > .5 else Vector2.RIGHT) * 2.
		var goal = null; var gd := 1e9
		if not armed:
			for it in s.items: if not it.gone and it.fly <= 0. and Defs.W[it.w].k == "gun" and it.ammo > 0 and it.p.distance_to(p) < minf(gd, 9.): gd = it.p.distance_to(p); goal = it.p
			if goal != null and gd < 1.2: b |= 2 if s.tick_n % 10 < 4 else 0
		if goal == null:
			for a in s.actors: if a.team == 1 and a.alive and a.t != "j" and a.pos.distance_to(p) < gd: gd = a.pos.distance_to(p); goal = a.pos
		if goal != null:
			if rep <= 0: path = s.path_to(p, goal); rep = 40
			while path.size() > 0 and p.distance_to(path[0]) < .4: path.pop_front()
			while path.size() > 1 and s.walkable(p, path[1], .3): path.pop_front()
			if path.size() > 0: mv = (path[0] - p).normalized() * .8
			else:
				var w2 := _dry(p)
				if w2.is_empty(): mv = (goal - p).normalized(); b |= 4 if s.dash_cd <= 0. else 0
				elif p.distance_to(w2[0]) > .5: path = s.path_to(p, w2[0]); mv = ((path[0] if path.size() > 0 and p.distance_to(path[0]) > .3 else w2[0]) - p).normalized()
				else: mv = w2[1]; b |= 4 if s.dash_cd <= 0. else 0
	for bl in s.bullets:
		if bl.team == 1 and (p - bl.p).dot(bl.v) > 0. and bl.p.distance_to(p) < 6.: mv += bl.v.orthogonal().normalized() * (2. if bl.v.orthogonal().dot(p - bl.p) > 0. else -2.)
	if s.tick_n % 60 == 0:
		if lp.distance_to(p) < .3 and mv.length() > .1: stuck = .4
		lp = p
	if stuck > 0.: stuck -= Defs.DT; mv = Vector2.from_angle(s.tick_n * .05)
	return [mv.limit_length(1.), aimp, b]
