class_name Pilot
## 自动驾驶：演示与自动验证共用。脚本项：
## [t0,t1,[键]] 定时按键；{go=[Vector2...], r=到达半径, fly=高度或-1, keys=[], stop=true}
var S: Array; var g; var wp := 0; var keys := {}
func _init(script: Array, game) -> void: S = script; g = game
func press(k: int, v := true) -> void: if v: keys[k] = true
func tick(dt: float) -> void: ## 定时按键随时生效；航点项依次执行
	keys = {KEY_NONE: true}; var m: Machine = g.m; if m == null: return
	var t: float = g.w.time; var n := 0
	for q in S:
		if q is Array:
			if t >= q[0] and t < q[1]:
				for k in q[2]: press(k)
			continue
		if n == cur and m.core_alive() and t > q.get("t", .3):
			if w > 0: w -= dt; _go(q, m, true)
			elif _go(q, m, false): cur += 1; wp = 0; tap = q.get("tap", []); tt = .2; w = q.get("wait", 0.0)
		n += 1
	if cur >= n and n > 0 and not last.is_empty() and m.core_alive(): _go(last, m, true)
	if tt > 0: tt -= dt; for k in tap: press(k)
	m.script_keys = keys
var cur := 0; var tap := []; var tt := 0.0; var w := 0.0; var last := {}; var stuck := 0.0; var back := 0.0; var turnt := 0.0; var calmt := 0.0; var lastT := Vector3.ZERO
func _target(q: Dictionary, p: Vector3): ## 追击目标：最近的敌人、带标签的块，或尚未拆完的建筑
	var best = null; var bd := 1e9; var h = q.hunt
	if h is String and h.begins_with("tag:"):
		for c in g.goals.find(h.substr(4)): var d: float = c.pos().distance_to(p); if d < bd: bd = d; best = c.pos()
	elif h is String:
		for f in g.w.figures:
			if f.down or not f.foe or (h != "" and f.kind != h) or (h != "" and f.post and f.global_position.y < f.home.y - 2.2): continue
			var d: float = f.global_position.distance_to(p); if d < bd: bd = d; best = f.global_position
	else:
		for n in h:
			if g.s.frac(n) >= q.get("f", .9): continue
			var st = g.s.structs[n]; if not is_instance_valid(st.body): continue
			for c in st.chunks:
				if not c.alive or c.body != st.body: continue
				var y: Vector3 = c.pos(); if y.y - g.s.height(y.x, y.z) > 3.2: continue
				var d := y.distance_to(p); if d < bd: bd = d; best = y
			if best != null and q.has("mid"): best = Vector3(st.body.global_position.x, best.y, best.z)
			if best != null: break
	return best
func _hunt(q: Dictionary, m: Machine) -> bool:
	var p := m.core_pos(); var T = _target(q, p if not q.has("near") else q.near); if T == null: return not q.get("stay", false)
	var x: Transform3D = m.core.head.gx(); var f := -x.basis.z; var v := m.core_vel(); var d := Vector2(T.x - p.x, T.z - p.z); var a := Vector2(f.x, f.z).angle_to(d); var e: float = a + m.core.head.body.angular_velocity.y * .25; var L := d.length(); var loc := x.basis.inverse() * v; var fw := -loc.z
	var ammo := false; for k in m.parts: if k.id in ["cannon", "repeater", "flamer"] and k.ammo >= 1 and k.head and k.head.alive and k.head.body == m.core.head.body: ammo = true
	var st: float = q.get("stand", 8.0) if ammo else 0.0
	calmt = 0.0 if (T - lastT).length() > .03 else calmt + 1.0 / 60; lastT = T
	if ammo and (calmt > .5 or not q.has("steady")) and absf(a) < q.get("fire", .08) + 1.0 / maxf(L, 4) * .4 and L < q.get("range", 22.0): for k in q.get("keys", [KEY_F]): press(k)
	for k in q.get("also", []): press(k)
	if back > 0: back -= 1.0 / 60; press(KEY_S); return false
	press(KEY_A, e < -.035); press(KEY_D, e > .035)
	turnt = turnt + 1.0 / 60 if absf(a) > .07 and absf(m.core.head.body.angular_velocity.y) < .12 else maxf(0, turnt - .05)
	if turnt > 1.6: turnt = 0; back = 1.0; return false
	if L > st + 1.5:
		press(KEY_W, absf(a) < .8 and fw < (q.get("v", 6.0) if ammo else 14.0)); press(KEY_S, fw > q.get("v", 6.0) + 3 and ammo)
		stuck = stuck + 1.0 / 60 if absf(fw) < .6 and absf(a) < .8 else maxf(0, stuck - .03)
		if stuck > .8: stuck = 0; back = 1.4 if ammo else 2.4
	elif L < st - 3.0: press(KEY_S, fw > -4)
	else: press(KEY_S, fw > .8); press(KEY_W, fw < -.8)
	return false
func _go(q: Dictionary, m: Machine, hold: bool) -> bool:
	if q.has("hunt"): last = {}; return _hunt(q, m)
	last = q; var p := m.core_pos(); var L: Array = q.go; var i := mini(wp, L.size() - 1); var x: Transform3D = m.core.head.gx(); var f := -x.basis.z; var v := m.core_vel()
	var d3 = L[i]; var W: Vector2 = d3 if d3 is Vector2 else Vector2(d3.x, d3.z); var d := W - Vector2(p.x, p.z); var fly: bool = q.has("fly")
	if fly: press(KEY_SPACE, p.y + v.y * .75 < d3.y); press(KEY_SHIFT, p.y + v.y * .6 > d3.y + 1.2)
	if not hold and d.length() < q.get("r", 1.6) and (not fly or absf(p.y - d3.y) < 2.0): wp += 1; return wp >= L.size()
	if hold and not fly:
		press(KEY_S, (m.core.head.gx().basis.inverse() * m.core_vel()).z < -1.0); press(KEY_W, (m.core.head.gx().basis.inverse() * m.core_vel()).z > 1.0)
		if q.has("fire"): for k in q.keys: press(k)
		return false
	var a := Vector2(f.x, f.z).angle_to(d); var av: float = m.core.head.body.angular_velocity.y; var e := a + av * .25; var sp := Vector2(v.x, v.z).length(); var mx: float = q.get("v", 99.0)
	if d.length() > .8: press(KEY_A, e < -.07); press(KEY_D, e > .07)
	if fly: mx = minf(mx, d.length() * .9)
	stuck = stuck + 1.0 / 60 if not fly and sp < .5 and d.length() > 2 and mx > 1 else maxf(0, stuck - .05)
	if stuck > 1.6 and not q.get("calm", false): back = 1.3; stuck = 0
	if back > 0: back -= 1.0 / 60; keys.erase(KEY_A); keys.erase(KEY_D); press(KEY_S); return false
	if absf(a) < q.get("tol", .9) and sp < mx: press(KEY_W)
	elif sp > mx + (.6 if fly else 2.0) and absf(a) < 1.2: press(KEY_S)
	if not q.has("fire") or (absf(a) < q.fire and d.length() < q.get("range", 99)):
		for k in q.get("keys", []): press(k)
	return false
