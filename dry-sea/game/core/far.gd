class_name Far extends RefCounted
## 远处的人不生成身体，只推算结果：赶路、交手、流血、养伤都用同一套规则，走近了再变回场上的人。
const WAKE := 420.0
const SLEEP := 540.0
var heart := true   ## 中央一带是否整片都活动着
var routes := {}   ## 队伍 -> {goal, pts}
var clash_t := 0.0
var step_t := 0.0
var news := 0.0
var exact := false   ## 读档时人要回到原处，一步都不挪
static func off(id: int) -> Vector3: return Vector3(sin(id * 2.4), 0, cos(id * 2.4)) * (1.5 + id % 4 * 0.9)
static func flat(a: Vector3, b: Vector3) -> float: return Vector2(a.x - b.x, a.z - b.z).length()
static func central(q: Vector3) -> bool: return maxf(absf(q.x), absf(q.z)) < 640.0
func anchors() -> Array:
	var o := []
	for p in G.us(): o.append(G.act(p.id).position if G.act(p.id) else p.pos)
	return o

## 该醒的醒，该睡的睡
func gather(now := false) -> void:
	var l := anchors()
	heart = l.any(func(q): return maxf(absf(q.x), absf(q.z)) < (900.0 if not heart else 1000.0))
	Nav.heart(heart)
	for p: Person in G.people.values():
		var a := G.act(p.id)
		if a == null:
			if p.faction == G.US or heart and central(p.pos) or l.any(func(q): return flat(q, p.pos) < WAKE):
				if not Nav.ready(p.pos):
					if now: Nav.hurry(p.pos, 0)
					else:
						Nav.want(p.pos, 0)
						continue
				wake(p)
		elif not a.mine():
			if heart and central(a.position): continue
			if a.foe or a.carrying or a.carrier or l.any(func(q): return flat(q, a.position) < SLEEP): continue
			rest(a)
## 新来的人：附近有自己人看着就现身，否则留在远处推算
func join(p: Person) -> void:
	if heart and central(p.pos) or anchors().any(func(q): return flat(q, p.pos) < WAKE):
		if Nav.ready(p.pos): wake(p)
func wake(p: Person) -> void:
	if G.actors.has(p.id): return
	var at := p.pos
	var a: Actor = G.root.spawn(p)
	if p.caged != "":
		a.position = at
		var s = G.root.cage_at(at)
		if s and s.user == null: s.user = a
	elif exact: a.position = at
	else:
		var q := Nav.snap(at)
		if flat(q, at) > 0.6 and p.can_act(): a.position = q
		else: a.position = Vector3(at.x, Nav.floor_y(at), at.z)
	a.last = a.position
func rest(a: Actor) -> void:
	a.calm()
	a.brain.drop()
	a.p.pos = a.position
	if a.p.caged != "":
		var s = G.root.cage_at(a.position)
		if s and s.user == a: s.user = null
	G.actors.erase(a.p.id)
	a.queue_free()

func tick(dt: float) -> void:
	step_t += dt
	if step_t < 1.0: return
	dt = step_t
	step_t = 0.0
	gather()
	var by := {}
	var days := dt / Rules.DAY
	for p: Person in G.people.values():
		if p.dead or G.actors.has(p.id): continue
		if p.bleed: p.tick_bleed(dt)
		if p.hp.values().min() < p.hp_max or p.blood < 100.0:
			if p.hp_max > 100.0:
				for q in p.hp: p.hp[q] = minf(p.hp_max, p.hp[q] + 25.0 * days)
				p.check()
			else:
				if p.down and p.blood > 32.0:
					for v in Rules.VITAL: if p.hp[v] < p.ko_line() + 6.0: p.hp[v] += 60.0 * days
				p.tick_heal(days, "休息", 12.0, G.rng)
		if p.dead: G.root.director.on_death(p, p.pos, null)
		elif p.squad != "" and p.can_act() and p.caged == "": by.get_or_add(p.squad, []).append(p)
	for n in by: _march(n, by[n], dt)
	clash_t += dt
	if clash_t > 2.0:
		clash_t = 0.0
		_clash(by)

## 整队沿大路走。一部分人在场上、一部分人在远处时，各走各的，不会互相拖住
func _march(n: String, l: Array, dt: float) -> void:
	var q: Dictionary = G.root.director.squads.get(n, {})
	if q.is_empty(): return
	var lead: Person = l[0]
	var goal: Vector3 = q.goal if q.goal is Vector3 else q.home
	if flat(lead.pos, goal) < 9.0:
		if not q.goal is Vector3:
			for p in l: if p.role == "守卫": p.pos = p.home
		return
	var r: Dictionary = routes.get(n, {})
	if r.is_empty() or r.goal.distance_to(goal) > 3.0 or flat(r.at, lead.pos) > 60.0:
		r = {"goal": goal, "pts": Nav.route(lead.pos, goal), "at": lead.pos}
		routes[n] = r
	var left := dt * (4.4 if q.get("run", false) else 2.6)
	var at: Vector3 = lead.pos
	while left > 0.0 and r.pts:
		var d := flat(at, r.pts[0])
		if d <= left:
			at = r.pts.pop_front()
			left -= d
		else:
			at = at.lerp(r.pts[0], left / d)
			left = 0.0
	r.at = at
	for p in l:
		var o := Vector3.ZERO if p == lead else off(p.id)
		p.pos = World.on_ground(at + o)

## 两队仇人在远处碰上：每两秒各出一次手，打到一方撑不住为止
func _clash(by: Dictionary) -> void:
	var ks := by.keys()
	var dir: Director = G.root.director
	for i in ks.size():
		for j in range(i + 1, ks.size()):
			var a: Array = by[ks[i]].filter(func(p): return p.can_act())
			var b: Array = by[ks[j]].filter(func(p): return p.can_act())
			if a.is_empty() or b.is_empty() or a[0].faction == b[0].faction: continue
			var siege: bool = dir.squads.get(ks[i], {}).get("mode", "") == "攻城" or dir.squads.get(ks[j], {}).get("mode", "") == "攻城"
			if flat(a[0].pos, b[0].pos) > (140.0 if siege else 32.0) or G.rel(a[0].faction, b[0].faction) > -40.0: continue
			for s in [[a, b], [b, a]]:
				for p: Person in s[0]:
					var foes: Array = s[1].filter(func(x): return x.can_act())
					if p.can_act() and foes and G.rng.randf() < 0.75: Rules.strike(p, foes[G.rng.randi() % foes.size()], mini(3, maxi(1, s[0].size() / foes.size())), G.rng)
			for s in [[a, b, ks[i]], [b, a, ks[j]]]:
				var up: int = s[0].filter(func(x): return x.can_act()).size()
				if up > s[0].size() * 0.4 and up * 3 >= dir.members(s[2]).size(): continue
				_beaten(s[2], s[0], s[1])
func _beaten(n: String, lost: Array, won: Array) -> void:
	var dir: Director = G.root.director
	var dead := 0
	for p: Person in lost:
		if not p.can_act() and not p.dead and G.rng.randf() < 0.3: p.dead = true
		if p.dead:
			dead += 1
			dir.on_death(p, p.pos, null)
	for p: Person in lost + won:
		for q in p.bleed.keys(): p.bandage(q, 15.0)
	if dir.squads.has(n):
		dir.home(n)
		dir.squads[n].run = false
		dir.squads[n].lick = G.day + 1.0
	for p: Person in lost: if p.can_act(): p.pos = World.on_ground(p.pos + (p.pos - won[0].pos).normalized() * 45.0)
	if G.day > news:
		news = G.day + 0.3
		var at := Region.nearest(lost[0].pos, func(_q): return true)
		G.say("过路人说，%s的人在%s附近和%s交了手，%s。" % [won[0].faction, at.name, lost[0].faction, "后者丢下%d具尸首退走了" % dead if dead else "后者没占到便宜，退走了"], "势力")
