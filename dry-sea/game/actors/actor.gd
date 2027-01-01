class_name Actor extends Node3D
## 场上的一个活物：走动、出手、挨打、倒下。想做什么由 Brain 决定，伤害由 Rules 计算。
enum S {IDLE, MOVE, FIGHT, WORK, DOWN, DEAD, CARRIED, CAGED, REST}
const HITS := {"Punch_Jab": 0.17, "Punch_Cross": 0.2, "Melee_Hook": 0.23, "Sword_Attack": 0.4, "Sword_Regular_A": 0.23, "Sword_Regular_B": 0.27, "Sword_Regular_C": 0.67, "Sword_Heavy_Combo": 0.43, "Sword_Dash": 0.33, "Pistol_Shoot": 0.03}
const MOVES := {"徒手": ["Punch_Jab", "Punch_Cross", "Melee_Hook"], "扫帚": ["Sword_Regular_A"], "短刃": ["Sword_Regular_A", "Sword_Regular_B"], "砍刀": ["Sword_Regular_A", "Sword_Regular_B", "Sword_Attack"], "长柄": ["Sword_Attack", "Sword_Regular_B"], "重锤": ["Sword_Attack"], "弩": ["Pistol_Shoot"], "大螯": ["砸"], "口器": ["咬"], "冲撞": ["撞"], "利齿": ["咬"]}
const REACH := {"徒手": 1.15, "短刃": 1.3, "砍刀": 1.65, "长柄": 2.25, "重锤": 1.75, "弩": 22.0, "大螯": 4.2, "口器": 1.0, "冲撞": 2.6, "利齿": 1.6, "扫帚": 1.4}
static var grid := {}
static var frame := 0
var p: Person
var look: Node3D
var brain: Brain
var st := S.IDLE
var via: Array[Vector3] = []
var path := PackedVector3Array()
var pi := 0
var goal := Vector3.ZERO
var run := false
var sneak := false
var moving := false
var speed_now := 0.0
var yaw := 0.0
var foe: Actor
var on_me: Array[Actor] = []
var cool := 0.0
var swing := -1.0   ## 出手进行到第几秒，负数为没在出手
var swing_hit := 0.0
var swing_len := 0.0
var swing_rate := 1.0
var swing_done := false
var stun := 0.0
var freeze := 0.0   ## 命中停顿
var push := Vector3.ZERO
var carrying: Actor
var carrier: Actor
var work_anim := ""
var work_yaw := 0.0
var tool := ""
var stuck := 0.0
var stuck_n := 0
var best := INF   ## 这一趟离目的地最近到过多少米
var last := Vector3.ZERO
var far := false
var acc := 0.0
var radius := 0.35
var ring: MeshInstance3D
var speech := ""
var speech_t := 0.0
var play_dead := false
var drop_t := 0.0
var n_wait := 0

func setup(who: Person) -> void:
	p = who
	radius = {"背船蟹": 1.5, "驮甲兽": 1.1, "旱鳅": 0.5}.get(p.race, 0.35)
	if not p.beast(): Look.roll(p, G.rng)
	look = Blank.new()
	add_child(look)
	look.setup(p)
	position = p.pos
	position.y = Nav.floor_y(position)
	yaw = G.rng.randf() * TAU
	rotation.y = yaw
	last = position
	brain = Brain.new(self)
	G.actors[p.id] = self
	if p.dead: st = S.DEAD
	elif p.caged != "": st = S.CAGED
	elif p.down: st = S.DOWN
func show_look(on: bool) -> void:
	look.queue_free()
	look = Blank.new() if not on else (BeastLook.new() if p.beast() else Look.new())
	add_child(look)
	look.setup(p)
	if not on: return
	if p.down or p.dead or st == S.REST and work_anim == "Death01": look.play("Death01", 1.0, 0.0, 2.3)
	elif look is Look: look.weapon(tool if tool != "" else p.weapon, tool != "" or foe != null)
	look.tick(0.01)
	_animate(0.01)

func alive() -> bool: return not p.dead
func up() -> bool: return not (p.dead or p.down) and st != S.CARRIED
func mine() -> bool: return p.faction == G.US
func flat(o: Vector3) -> float: return Vector2(position.x - o.x, position.z - o.z).length()
func speak(t: String, sec := 3.5) -> void:
	speech = t
	speech_t = sec

# —— 周围 ——
static func regrid() -> void:
	grid.clear()
	for a: Actor in G.actors.values(): grid.get_or_add(Vector2i(int(floorf(a.position.x / 10.0)), int(floorf(a.position.z / 10.0))), []).append(a)
static func near(q: Vector3, r: float) -> Array[Actor]:
	var o: Array[Actor] = []
	var x0 := int(floorf((q.x - r) / 10.0))
	var x1 := int(floorf((q.x + r) / 10.0))
	var z0 := int(floorf((q.z - r) / 10.0))
	var z1 := int(floorf((q.z + r) / 10.0))
	var r2 := r * r
	for i in range(x0, x1 + 1):
		for j in range(z0, z1 + 1):
			for a: Actor in grid.get(Vector2i(i, j), []):
				if is_instance_valid(a) and (a.position.x - q.x) ** 2 + (a.position.z - q.z) ** 2 < r2: o.append(a)
	return o

func hates(o: Actor) -> bool:
	if o == self or not o.alive(): return false
	if p.race == "盐虱" or o.p.race == "盐虱": return false
	if p.faction == o.p.faction: return false
	if G.base.raid.get("talk", "") != "" and (mine() and o.p.squad == "讨债队" or o.mine() and p.squad == "讨债队"): return false   # 来讨钱的，话没谈崩之前双方都不动手
	if brain.grudge.has(o.p.id) or o.brain.grudge.has(p.id): return true
	if o.mine() and o.p.wanted.get(p.faction, 0.0) >= 1.0: return true
	if mine() and p.wanted.get(o.p.faction, 0.0) >= 1.0: return not p.can_act() == false and brain.order.get("k", "") == "打"
	return G.rel(p.faction, o.p.faction) <= -40.0

# —— 走动 ——
func go(t: Vector3, fast := false) -> void:
	run = fast
	if moving and goal.distance_squared_to(t) < 0.35: return
	goal = t
	via = Nav.route(position, t)
	path = PackedVector3Array()
	pi = 0
	moving = true
	stuck = 0.0
	stuck_n = 0
	best = INF
	if st in [S.IDLE, S.WORK, S.REST]: st = S.MOVE
	Mover.want(self)
func halt() -> void:
	moving = false
	path = PackedVector3Array()
	via.clear()
	if st == S.MOVE: st = S.IDLE
## 由 Mover 按每帧预算调用
func leg() -> void:
	if via.is_empty(): return
	if not Nav.ready(position) or not Nav.ready(via[0]):   # 前面那一块还没载入，等一等再走
		if not far or n_wait < 90:
			Nav.want(position, 1)
			Nav.want(via[0], 0)
			n_wait += 1
			Mover.want(self)
			return
	n_wait = 0
	var t: Vector3 = via.pop_front()
	path = Nav.path(position, t)
	pi = 1 if path.size() > 1 else 0
	if path.is_empty():
		path = PackedVector3Array([position, t])
		pi = 1

func pace() -> float:
	var v := 5.0 if run else 2.6
	if sneak: v = 1.3
	if p.race == "背船蟹": v = 4.4 if run else 1.5
	elif p.race == "盐虱": v = 6.5 if run else 1.1
	elif p.race == "旱鳅": v = 5.4 if run or foe else 1.0
	elif p.race == "驮甲兽": v = 3.6 if run or foe else (2.6 if p.squad != "" else 1.0)
	else:
		if not p.can_walk(): return 0.55
		v *= clampf(0.25 + 0.75 * p.leg(), 0.25, 1.06) * (1.0 - Rules.B["护甲"][p.armor]["迟缓"] * 0.6)
		if carrying: v = minf(v, 2.7) * clampf(0.55 + p.skill["力量"] * 0.008, 0.55, 1.0)
		if mine() and G.weight() > G.carry_cap(): v *= clampf(G.carry_cap() / G.weight(), 0.35, 1.0)
	var deep := Mover.water_y - position.y
	if deep > 0.35 and p.race != "背船蟹": v *= clampf(1.0 - deep * 0.5, 0.3, 1.0)
	return v

func step(dt: float) -> void:
	var want := Vector3.ZERO
	var v := 0.0
	if moving and stun <= 0.0 and swing < 0.0:
		if path.is_empty():
			if via.is_empty(): _arrive()
		else:
			var t := path[pi]
			var d := Vector3(t.x - position.x, 0, t.z - position.z)
			var L := d.length()
			var endp := pi >= path.size() - 1
			if L < (0.25 if endp else 0.55) or (not endp and pi > 0 and d.dot(Vector3(path[pi].x - path[pi - 1].x, 0, path[pi].z - path[pi - 1].z)) < 0.0 and L < 1.6):
				pi += 1
				if pi >= path.size():
					path = PackedVector3Array()
					pi = 0
					if via.is_empty(): _arrive()
					else: Mover.want(self)
			else:
				v = minf(pace(), L / maxf(dt, 0.001))
				want = d / L
	if want != Vector3.ZERO and not far:   # 互相让路
		var side := Vector3.ZERO
		for o in near(position, 1.3 + radius):
			if o == self or not o.up(): continue
			var q := position - o.position
			q.y = 0.0
			var m := q.length()
			var lim := radius + o.radius + 0.35
			if m < lim and m > 0.01: side += q / m * (lim - m) / lim * 1.5 + Vector3(-want.z, 0, want.x) * 0.35 * (1.0 if (p.id + o.p.id) % 2 == 0 or o.moving else -1.0)
		want = (want + side).normalized() if side.length() < 0.9 else (want * 0.3 + side).normalized()
	elif want == Vector3.ZERO and st != S.WORK and st != S.REST and not far and up():
		for o in near(position, 0.75 + radius):
			if o == self or not o.up() or o.st == S.REST or o.st == S.WORK: continue
			var q := position - o.position
			q.y = 0.0
			var m := q.length()
			var lim := radius + o.radius
			if m < lim: want += (q / m if m > 0.02 else Vector3(sin(p.id), 0, cos(p.id))) * (lim - m) / lim
		if want.length() > 0.08: v = 1.0
	var mv := want * v * dt + push * dt
	push = push.move_toward(Vector3.ZERO, dt * 9.0)
	if mv.length_squared() > 0.000001:
		var np := position + mv
		if not far and (push.length_squared() > 0.01 or not moving or want.dot(mv) < 0 or p.id % 3 == frame % 3):   # 不许被挤进墙里
			var s := Nav.snap(np)
			if Vector2(s.x - np.x, s.z - np.z).length() > 0.25: np = Vector3(s.x, np.y, s.z)
		position.x = np.x
		position.z = np.z
	position.y = lerpf(position.y, Nav.floor_y(position), 1.0 if far else minf(1.0, dt * 14.0))
	speed_now = lerpf(speed_now, v if moving else 0.0, minf(1.0, dt * 8.0))
	if moving and v > 0.0 and st != S.FIGHT: turn(atan2(want.x, want.z), dt)
	if moving and n_wait == 0:
		stuck += dt
		if stuck > 2.0:
			var got := last.distance_to(position)
			last = position
			stuck = 0.0
			if flat(goal) < best - 5.0:   # 一直在往前走，前面卡过的次数就不算了
				best = flat(goal)
				stuck_n = 0
			if got < 0.35 * minf(pace(), 2.0):
				if Nav.settled() or stuck_n < 2: stuck_n += 1   # 地面还在载入时不急着认输
				Mover.stuck_total += 1
				if stuck_n >= 4:
					Mover.gave_up += 1
					brain.blocked()
					halt()
				else:
					var s := Nav.snap(position + Vector3(G.rng.randf_range(-1, 1), 0, G.rng.randf_range(-1, 1)) * stuck_n)
					position = Vector3(s.x, position.y, s.z)
					via = Nav.route(position, goal)
					path = PackedVector3Array()
					Mover.want(self)
func _arrive() -> void:
	if flat(goal) > 12.0: return   # 路只通到一半，多半是前面那块刚载入。停一停，由上面的卡住判断重新找路
	moving = false
	if st == S.MOVE: st = S.IDLE
func turn(to: float, dt: float) -> void:
	yaw = lerp_angle(yaw, to, 1.0 - exp(-dt * (3.0 if radius > 1.0 else 9.0)))
	rotation.y = yaw

# —— 打斗 ——
func slots() -> int: return 5 if radius > 1.0 else int(Rules.B["命中"]["同时围攻上限"])
func fight(o: Actor) -> void:
	if o == foe: return
	if foe and is_instance_valid(foe): foe.on_me.erase(self)
	foe = o
	st = S.FIGHT
	if tool != "": tool = ""
	if carrying: put_down()
	if look is Look: look.weapon(p.weapon, true)
func calm() -> void:
	if foe and is_instance_valid(foe): foe.on_me.erase(self)
	foe = null
	swing = -1.0
	if st == S.FIGHT: st = S.IDLE
	if look is Look and look.drawn and p.weapon != "徒手": look.weapon(p.weapon, false)

func tick_fight(dt: float) -> void:
	cool -= dt
	if foe == null or not is_instance_valid(foe) or not foe.up():
		calm()
		return
	var d := flat(foe.position)
	var reach: float = REACH[p.weapon] + foe.radius + radius * 0.3
	var to := atan2(foe.position.x - position.x, foe.position.z - position.z)
	if swing >= 0.0:
		swing += dt * swing_rate
		turn(to, dt * 0.6)
		if not swing_done and swing >= swing_hit:
			swing_done = true
			_land(d, reach)
		if swing >= swing_len: swing = -1.0
		return
	if stun > 0.0: return
	var ranged: bool = p.weapon == "弩"
	if d <= reach and (ranged and d > 4.0 or not ranged or cool <= 0.0):
		if moving:
			halt()
			st = S.FIGHT
		turn(to, dt)
		if not foe.on_me.has(self):
			foe.on_me = foe.on_me.filter(func(x): return is_instance_valid(x) and x.foe == foe)
			if ranged or foe.on_me.size() < foe.slots(): foe.on_me.append(self)
			else:   # 围满了，绕着等空隙
				var s := foe.position + Vector3(sin(p.id * 2.4 + Time.get_ticks_msec() * 0.0002), 0, cos(p.id * 2.4 + Time.get_ticks_msec() * 0.0002)) * (3.4 + p.id % 3 * 0.5)
				if flat(s) > 1.2: go(Nav.snap(s))
				return
		if cool <= 0.0 and p.stance != "只拖住": _swing()
		elif cool <= 0.0 and G.rng.randf() < dt * 0.35: _swing()
	elif not moving or goal.distance_to(foe.position) > 1.2:
		var s := foe.position + (position - foe.position).normalized() * maxf(0.4, (reach * 0.72 if not ranged else 15.0))
		go(Nav.snap(s) if not far else s, true)
		st = S.FIGHT

func _swing() -> void:
	var a: String = MOVES[p.weapon][G.rng.randi() % MOVES[p.weapon].size()]
	var I := Rules.interval(p)
	swing = 0.0
	swing_done = false
	if look is BeastLook or not HITS.has(a):
		swing_hit = 0.75 if radius > 1.0 else 0.3
		swing_len = 1.5 if radius > 1.0 else 0.7
		swing_rate = 1.0
		if look is BeastLook: look.strike()
	else:
		swing_hit = HITS[a]
		var full: float = Look.anims.get_animation(a).length
		swing_len = minf(full, swing_hit + 0.75)
		var wind := clampf(I * 0.20, 0.24, 0.62)
		swing_rate = clampf(swing_hit / wind, 0.55, 1.35) if p.weapon != "弩" else 1.0
		look.play(a, swing_rate, 0.09, 0.0)
		if look is Look: look.wince = maxf(look.wince, 0.55)
	cool = I * G.rng.randf_range(0.85, 1.15)
	G.root.sound("挥" if p.weapon != "弩" else "弩", position, 0.0, clampf(1.25 - Rules.B["武器"][p.weapon]["重量"] * 0.05, 0.6, 1.3))

func _land(d: float, reach: float) -> void:
	if p.weapon == "弩":
		G.root.bolt(self, foe)
		return
	if d > reach + 0.55: return
	var list: Array[Actor] = [foe]
	var sweep := int(Rules.B["武器"][p.weapon].get("横扫", 1))
	if sweep > 1:
		for o in near(position, reach):
			if list.size() < sweep and o != foe and o.up() and hates(o) and absf(angle_difference(atan2(o.position.x - position.x, o.position.z - position.z), yaw)) < 0.9: list.append(o)
	for o in list: hit(o)

func hit(o: Actor) -> void:
	var r := Rules.strike(p, o.p, maxi(1, o.on_me.size()), G.rng, p.stance == "打晕为止")
	var dir := (o.position - position)
	dir.y = 0.0
	dir = dir.normalized()
	var heavy: float = r.cut + r.blunt
	var w: float = Rules.B["武器"][p.weapon]["重量"]
	if r.blocked:
		o.push += dir * (0.5 + w * 0.12)
		G.root.clash(self, o)
		o.reel("Sword_Block", 0.35, 0.15)
		freeze = 0.05
		o.freeze = 0.05
	else:
		var stop := clampf(0.03 + heavy * 0.0016, 0.03, 0.11)
		freeze = stop
		o.freeze = stop * 1.2
		o.push += dir * clampf(heavy * 0.045 + w * 0.1, 0.4, 4.5) / (4.0 if o.radius > 1.0 else 1.0)
		G.root.wound(self, o, r)
		if o.look is Look: o.look.wince = 1.0
		if o.up() and o.radius < 1.0:
			if heavy > 38.0: o.reel("Hit_Knockback", 0.8, 0.0)
			elif heavy > 13.0 or o.swing < 0.0: o.reel("Hit_Head" if r.part == "头" else "Hit_Chest", 0.28, 0.0)
	o.brain.attacked(self, r)
	if r.severed: G.say("%s的%s被%s砍断了。" % [o.p.name, r.part, p.name], "危" if o.mine() else "战", o.p.id)
	if r.dead: o.die(self)
	elif r.down: o.collapse(self)
	if o.look is Look and not r.blocked: o.look.refresh() if r.severed else o.look.wounds()
func reel(a: String, t: float, from: float) -> void:
	if swing >= 0.0 and swing < swing_hit and t > 0.5: swing = -1.0
	stun = maxf(stun, t * 0.8)
	if swing < 0.0 and look is Look: look.play(a, 1.0, 0.06, from)

func collapse(by: Actor = null) -> void:
	if st == S.DEAD: return
	calm()
	halt()
	put_down()
	st = S.DOWN
	p.down = true
	p.note = "昏迷不醒"
	look.play("Death01", 1.15, 0.12, 0.0)
	drop_t = 0.0
	brain.on_down(by)
func die(by: Actor = null) -> void:
	if st == S.DEAD: return
	if by == null and carrier: carrier.put_down()
	var was := st == S.DOWN or st == S.CARRIED
	calm()
	halt()
	put_down()
	st = S.DEAD
	p.dead = true
	p.down = true
	if not was: look.play("Death01", 1.0, 0.12, 0.0)
	brain.on_death(by)
func wake() -> void:
	if st != S.DOWN: return
	st = S.IDLE
	p.down = false
	stun = 1.5
	if look is Look: look.play("LayToIdle", 1.0, 0.2, 0.0)
	if mine(): G.say("%s醒了过来。" % p.name, "事", p.id)

# —— 扛人 ——
func pick_up(o: Actor) -> void:
	if carrying or o.carrier: return
	carrying = o
	o.carrier = self
	o.halt()
	o.st = S.CARRIED if o.st != S.DEAD else S.DEAD
	if look is Look: look.weapon(p.weapon, false)
func put_down() -> void:
	if carrying == null: return
	var o := carrying
	carrying = null
	o.carrier = null
	o.position = position + Vector3(sin(yaw), 0, cos(yaw)) * 0.5
	o.position.y = Nav.floor_y(o.position)
	o.rotation = Vector3(0, yaw + PI / 2, 0)
	o.yaw = o.rotation.y
	if o.st == S.CARRIED: o.st = S.DOWN if o.p.down else S.IDLE

# —— 每帧 ——
func tick(dt: float) -> void:
	if freeze > 0.0:
		freeze -= dt
		return
	stun -= dt
	speech_t -= dt
	match st:
		S.DEAD: drop_t += dt
		S.DOWN:
			drop_t += dt
			if not p.down and drop_t > 2.5 and not play_dead: wake()
		S.CARRIED:
			if carrier == null or not is_instance_valid(carrier): st = S.DOWN if p.down else S.IDLE
			elif not p.down and G.rng.randf() < dt * 0.4:
				carrier.put_down()
				st = S.DOWN
				drop_t = 3.0
		S.CAGED, S.REST: pass
		_:
			if st == S.FIGHT: tick_fight(dt)
			step(dt)
	if carrying:
		if not is_instance_valid(carrying): carrying = null
		else:
			var f := Vector3(sin(yaw), 0, cos(yaw))
			carrying.position = position + Vector3(0, 1.02, 0) + f * 0.42 + Vector3(f.z, 0, -f.x) * 0.85
			carrying.rotation = Vector3(0, yaw + PI / 2, 0)
	if look.visible: _animate(dt)

func _animate(dt: float) -> void:
	if look is BeastLook:
		look.drive(self, dt)
		return
	if swing < 0.0 and stun <= 0.0 and up():
		var a := ""
		var s := 1.0
		if st == S.CAGED: a = "Crouch_Idle_Loop"
		elif st == S.REST: a = work_anim
		elif speed_now > 0.25:
			if not p.can_walk():
				a = "Swim_Fwd_Loop"
				s = 0.6
			elif carrying:
				a = "Walk_Carry_Loop"
				s = speed_now / 1.3
			elif sneak:
				a = "Crouch_Fwd_Loop"
				s = speed_now / 1.3
			elif speed_now < 2.9:
				a = "走"
				s = speed_now / 1.75
			elif speed_now < 4.2:
				a = "Jog_Fwd_Loop"
				s = speed_now / 3.9
			else:
				a = "Jog_Fwd_Loop"
				s = speed_now / 4.1
		elif st == S.WORK:
			a = work_anim
			turn(work_yaw, dt)
		elif carrying:
			a = "Walk_Carry_Loop"
			s = 0.0
		elif foe: a = "Sword_Idle"
		elif sneak: a = "Crouch_Idle_Loop"
		else: a = "Idle_FoldArms_Loop" if p.id % 7 == 3 else ["站甲", "站乙", "站丙"][p.id % 3]
		if a != "": look.play(a, s)
	if look is Look:
		look.bed = work_anim == "Death01" and st in [S.REST, S.WORK]
		look.position.z = 0.44 if look.bed else 0.0   # 倒地动作往后仰，挪回床中间，头正好在枕上
		if look.arm: look.arm.visible = not look.bed
	look.position.y = -0.62 if st != S.DEAD and up() and not p.can_walk() and speed_now > 0.25 else (0.53 if st in [S.REST, S.WORK] and work_anim == "Death01" else 0.0)
	look.tick(dt, speed_now > 0.3)
