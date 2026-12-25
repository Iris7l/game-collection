class_name Bot
# 自动试玩：用于跑数值与回归测试
static var dbg := false; static var src := {}; static var mv := Vector2.ZERO; static var guard := false; static var skill := .75; static var t := 0.0
static func drive(p: Player, dt: float) -> void:
	t -= dt; var B = p.B; var f = B.nearest(p.position); guard = false
	for w in B.rings: if absf(w.r - Vector2(p.position.x - w.p.x, p.position.z - w.p.z).length()) < 1.3 and not w.done and randf() < skill * dt * 20: p.press("dash"); mv = -Vector2(p.position.x - w.p.x, p.position.z - w.p.z).normalized(); return
	for b in B.bombs:   # 离开落点
		var q := Vector2(p.position.x - b.p.x, p.position.z - b.p.z)
		if q.length() < b.r + .7 and b.t - B.t < .35 + skill * .5:
			mv = (q.normalized() if q.length() > .1 else Vector2.RIGHT); if b.t - B.t < .22 and q.length() < b.r * .8 and p.dash_n > 0 and randf() < skill * dt * 20: p.press("dash")
			return
	if f == null: mv = Vector2.ZERO; return
	var d = f.near_pt(p.position) - p.position; var n := Vector2(d.x, d.z).normalized(); var danger := false; var away := Vector2.ZERO
	for g in B.alive():
		if g.busy() and g.dist(p.position) < 5.0 and g.act.t > .25: danger = true; away -= Vector2(g.near_pt(p.position).x - p.position.x, g.near_pt(p.position).z - p.position.z).normalized()
	for q in B.projs: if q.foe and q.n.position.distance_to(p.position) < 2.6: danger = true; away += Vector2(q.v.z, -q.v.x).normalized()
	if danger and t <= 0 and randf() < skill * dt * 9 and p.dash_n > 0: p.press("dash"); mv = away.rotated(randf_range(-.7, .7)).normalized(); t = .35; return
	if t > 0: return
	mv = n * (1.0 if d.length() > f.rad + 2.0 else .0)
	if p.hp < p.st.hp_max * .4: p.pill()
	if p.will >= 100: p.press("ult"); return
	for i in 3:
		if i < Game.skill_slots() and p.cds[i] <= 0 and Game.art(Game.S.skills[i]) and p.qi > 40 and d.length() < 8 and p.state == "free": p.press("s%d" % (i + 1)); return
	if d.length() < f.rad + 3.2: p.press("atk")
