class_name Brain extends RefCounted
## 决定一个人此刻想做什么。自己人看命令和工作表，其他人看身份、作息和所属队伍的目标。
const JOBS: Array[String] = ["救护", "搬扶", "建造", "搬运", "打卤", "晒盐", "种植", "烹煮", "织布", "冶炼", "锻造", "拆铁", "采集", "操练"]
var a: Actor
var order := {}   ## 自己人的命令 {k, t, pos}
var grudge := {}   ## 记恨的人 id -> 到哪天为止
var act := {}   ## 正在做的一件事 {k, ...}
var timer := 0.0
var wait := 0.0
var fear := 0.0
var robbed := false   ## 倒下后是否已经被人处置过
var claimed := {}   ## 谁正赶来处理我
var spot = null
var why := ""

func _init(x: Actor) -> void:
	a = x
	wait = G.rng.randf()
func p() -> Person: return a.p
func note(t: String) -> void: a.p.note = t

func command(o: Dictionary) -> void:
	order = o
	a.p.look.erase("haul")
	drop()
	a.play_dead = false
	wait = 0.0
	if o.get("k", "") in ["去", "撤"]: a.calm()
	if a.st == Actor.S.REST: a.st = Actor.S.IDLE
func drop() -> void:
	if spot:
		spot.user = null
		spot = null
	act = {}
	a.work_anim = ""
	if a.tool != "":
		a.tool = ""
		if a.look is Look: a.look.weapon(a.p.weapon, false)
	if a.st == Actor.S.WORK: a.st = Actor.S.IDLE
func blocked() -> void:
	why = "过不去"
	note("前面没有路，过不去")
	if order.get("k", "") == "去": order = {}
	drop()
	wait = 2.0

# —— 受击与倒下 ——
func attacked(by: Actor, _r: Dictionary) -> void:
	grudge[by.p.id] = G.day + 1.0
	fear += 0.12
	if a.p.squad == "讨债队" and by.mine() or a.mine() and by.p.squad == "讨债队": G.root.director.parley_break("")
	if a.p.race == "盐虱":
		flee(by)
		return
	if by.mine() and G.facs.has(a.p.faction): G.root.crime(by, a, "伤人")
	if not a.up() or a.st == Actor.S.CAGED: return
	if a.foe == null and not order.get("k", "") in ["去", "撤"]:
		drop()
		a.fight(by)
	if not a.mine():
		for o in Actor.near(a.position, 22.0):
			if o != a and o.up() and o.p.faction == a.p.faction and o.foe == null and o.brain.fighter():
				o.brain.drop()
				o.fight(by)
func on_down(by: Actor) -> void:
	drop()
	robbed = false
	claimed = {}
	if by and by.mine() and a.p.squad == "讨债队" and G.base.raid: G.base.raid.fought = true
	if a.mine():
		G.stats["败"] += 1
		G.say("%s倒下了%s。" % [a.p.name, "，伤口还在流血" if a.p.total_bleed() > 0.01 else ""], "危", a.p.id)
		G.root.tip("倒下")
	if by and by.mine() and G.facs.has(a.p.faction): G.root.crime(by, a, "打倒")
func on_death(by: Actor) -> void:
	drop()
	if a.mine():
		G.chronicle("%s死了。%s" % [a.p.name, "凶手是%s。" % by.p.name if by else "没能等到救治。"])
		G.root.check_over()
	elif by and by.mine():
		G.stats["杀"] += 1
		if G.facs.has(a.p.faction): G.root.crime(by, a, "杀人")
	G.root.director.on_death(a.p, a.position, by)
func fighter() -> bool: return a.p.role in ["兵", "头目", "守卫", "匪", "提举", "护卫"] or a.p.race == "背船蟹"
func flee(from: Actor) -> void:
	act = {"k": "逃", "t": 9.0}
	a.calm()
	var d := (a.position - from.position).normalized()
	a.go(Nav.snap(World.on_ground(a.position + d.rotated(Vector3.UP, G.rng.randf_range(-0.6, 0.6)) * 45.0)), true)

func foe_near(r: float) -> Actor:
	var best: Actor
	var bd := r * (0.62 if G.night() else 1.0) if not a.foe else r
	for o in Actor.near(a.position, bd):
		if o.up() and o.st != Actor.S.CAGED and not o.play_dead and a.hates(o):
			if a.mine() and o.p.race == "背船蟹" and not (o.foe and o.foe.mine()): continue   # 没人下令，自己人不去招惹大蟹
			var d := a.flat(o.position) + (6.0 if o.on_me.size() >= o.slots() else 0.0)
			if o.sneak and d > 5.0 and G.rng.randf() < 0.5 + o.p.skill["潜行"] * 0.006: continue
			if d < bd:
				bd = d
				best = o
	return best

# —— 主循环 ——
func think(dt: float) -> void:
	timer += dt
	wait -= dt
	fear = maxf(0.0, fear - dt * 0.02)
	for g in grudge.keys():
		if grudge[g] < G.day: grudge.erase(g)
	if not a.up() or a.st == Actor.S.CAGED: return
	if a.p.race == "盐虱":
		_louse()
		return
	if a.p.race == "背船蟹":
		_crab()
		return
	if a.p.race == "旱鳅":
		_eel()
		return
	if a.p.race == "驮甲兽" and a.p.squad == "":
		_graze()
		return
	if act.get("k", "") == "逃":
		note("正在逃命")
		act.t -= dt
		if act.t <= 0.0 or not a.moving: drop()
		return
	if a.mine(): _mine(dt)
	else: _other(dt)
	if act.has("at"): _do(dt)

func _swap_foe() -> void:   # 有更近、没被围满的就换
	if a.foe and is_instance_valid(a.foe) and not a.foe.on_me.has(a):
		var n := foe_near(9.0)
		if n and n != a.foe and n.on_me.size() < n.slots(): a.fight(n)

# —— 自己人 ——
## 大蟹追过来，而在场的人又打不过，就先跑开
func _dodge() -> bool:
	for o in Actor.near(a.position, 18.0):
		if o.p.race != "背船蟹" or not o.up() or o.foe == null or not o.foe.mine(): continue
		var s := 0.0
		for x in Actor.near(a.position, 30.0): if x.mine() and x.up(): s += x.p.skill["攻击"] * (1.3 if x.p.weapon != "徒手" else 0.6)
		if s > 170.0 * clampf(o.p.health(), 0.3, 1.0): return false
		drop()
		flee(o)
		if G.day > G.root.crab_said:
			G.root.crab_said = G.day + 0.1
			G.say("背船蟹追过来了，眼下人手不够，大家先跑开躲避。", "危")
		return true
	return false
func _mine(dt: float) -> void:
	var k: String = order.get("k", "")
	if not k in ["打", "去", "撤"] and not a.carrying and _dodge(): return
	if a.foe:
		note("正和%s交手" % a.foe.p.name)
		_swap_foe()
		if k == "打" and a.foe.p.down: order = {}
		return
	if k == "打":
		var t: Actor = G.act(order.t)
		if t and t.up():
			a.fight(t)
			return
		order = {}
	if not k in ["去", "撤", "扛"]:
		var r: float = {"稳守": 7.0, "只拖住": 10.0}.get(a.p.stance, 17.0)
		var f := foe_near(r)
		if f:
			drop()
			a.fight(f)
			return
	if act.has("at") and k in ["", "守"]: return
	match k:
		"去", "撤":
			note("赶路" if k == "去" else "后撤")
			if not a.moving:
				if a.flat(order.pos) < 2.5 or order.get("sent", false): order = {}
				else:
					a.go(order.pos, order.get("run", false))
					order.sent = true
			return
		"跟":
			var t: Actor = G.act(order.t)
			if t == null or not t.alive(): order = {}
			elif a.flat(t.position) > 3.5:
				note("跟着%s" % t.p.name)
				a.go(Nav.snap(t.position + Vector3(sin(a.p.id * 2.0), 0, cos(a.p.id * 2.0)) * 1.8), t.run or a.flat(t.position) > 9.0)
				return
		"救":
			var t: Actor = G.act(order.t)
			if t and t.alive() and t.p.worst_wound() != "":
				_treat(t)
				return
			order = {}
		"扛":
			var t: Actor = G.act(order.t)
			if a.carrying: order = {}
			elif t and (t.p.down or t.p.dead) and not t.carrier:
				note("去扛%s" % t.p.name)
				if a.flat(t.position) < 1.3:
					a.halt()
					a.pick_up(t)
					order = {}
				else: a.go(t.position, true)
				return
			else: order = {}
		"搜":
			var t: Actor = G.act(order.t)
			if t and (t.p.down or t.p.dead):
				note("搜%s的身" % t.p.name)
				if a.flat(t.position) < 1.4:
					a.halt()
					act = {"k": "搜", "at": a.position, "who": t, "need": 2.5, "t": 0.0, "anim": "Fixing_Kneeling"}
					order = {}
				else: a.go(t.position)
				return
			order = {}
		"歇":
			var s = order.t
			if s.user and s.user != a: order = {}
			elif a.flat(s.pos) < 1.4:
				spot = s
				s.user = a
				a.halt()
				a.position = s.pos
				a.yaw = s.rot
				a.rotation.y = a.yaw
				a.st = Actor.S.REST
				a.work_anim = "Death01"
				a.look.play("Death01", 1.0, 0.2, 2.3)
				note("躺着养伤")
				order = {"k": "躺"}
				G.root.rested(a, s)
			else:
				note("去床上躺着")
				a.go(s.pos)
			return
		"躺":
			if a.st == Actor.S.REST: return
		"关":   # 把扛着的人放进牢笼或床上
			if a.carrying == null: order = {}
			elif a.flat(order.t.pos) < 2.2:
				a.halt()
				G.root.put_in(a, order.t)
				order = {}
			else:
				note("送人过去")
				a.go(order.t.pos)
			return
		"开锁":
			var t: Actor = G.act(order.t)
			if t and t.p.caged != "":
				if a.flat(t.position) < 2.6:
					a.halt()
					act = {"k": "开锁", "at": a.position, "who": t, "need": 9.0, "t": 0.0, "anim": "Interact"}
					order = {}
				else:
					note("去救%s" % t.p.name)
					a.go(Nav.snap(t.position + Vector3(0, 0, 1.6)))
				return
			order = {}
		"谈":
			var t: Actor = G.act(order.t)
			if t and t.up():
				if a.flat(t.position) < 2.6:
					a.halt()
					a.turn(atan2(t.position.x - a.position.x, t.position.z - a.position.z), 1.0)
					G.root.talk(a, t)
					order = {}
				else:
					note("去找%s" % t.p.name)
					a.go(Nav.snap(t.position + (a.position - t.position).normalized() * 1.8))
				return
			order = {}
		"偷":
			var t: Actor = G.act(order.t)
			if t and t.up():
				a.sneak = true
				if a.flat(t.position) < 1.7:
					a.halt()
					G.root.steal(a, t)
					order = {}
					a.sneak = false
				else: a.go(t.position - Vector3(sin(t.yaw), 0, cos(t.yaw)) * 1.0)
				return
			order = {}
		"做":
			if act.has("at"): return
			if _start(order.t, order.get("job", "")): return
			else: order = {}
	if act.has("at"): return
	_jobs()

func _jobs() -> void:
	if wait > 0.0: return
	wait = 0.8
	var w: Api = G.root.world_api
	var j: Dictionary = a.p.jobs
	var list := JOBS.filter(func(x): return int(j.get(x, 0)) > 0)
	list.sort_custom(func(x, y): return int(j[x]) * 100 + JOBS.find(x) < int(j[y]) * 100 + JOBS.find(y))
	if a.p.bleed and a.p.total_bleed() > 0.004:
		_treat(a)
		return
	if a.p.look.get("haul", false) and G.clock() > 6.0 and G.clock() < 20.0 and a.p.can_walk():
		Talk.haul(a)
		return
	for n in list:
		match n:
			"救护":
				var best: Actor
				var s := 0.0
				for o in Actor.near(a.position, 45.0):
					if not o.alive() or not (o.mine() or (o.p.down and o.p.faction in ["平民", "沿岸行"])): continue
					var q := o.p.worst_wound()
					if q == "" or (o.brain.claimed.get("医") and o.brain.claimed["医"] != a and is_instance_valid(o.brain.claimed["医"]) and o.brain.claimed["医"].up()): continue
					var v: float = o.p.total_bleed() * 900.0 + 100.0 - o.p.hp[q] + (60.0 if o.mine() else 0.0) - a.flat(o.position)
					if v > s:
						s = v
						best = o
				if best:
					_treat(best)
					return
			"搬扶":
				if a.carrying:
					var b = w.free_bed(a.position, 160.0)
					if b:
						order = {"k": "关", "t": b}
						return
				for o in Actor.near(a.position, 40.0):
					if o.mine() and o.p.down and o.alive() and o.carrier == null and o.p.caged == "" and o.p.total_bleed() < 0.01 and a.p.skill["力量"] > 3.0 and w.free_bed(o.position, 160.0):
						order = {"k": "扛", "t": o.p.id}
						return
			"建造", "打卤", "晒盐", "种植", "烹煮", "织布", "冶炼", "锻造", "操练", "搬运", "拆铁", "采集":
				var t = w.find_job(a, n)
				if t:
					if _start(t, n): return
	if a.st != Actor.S.REST and not a.moving: note("闲着" if a.carrying == null else "扛着%s" % a.carrying.p.name)

func _treat(o: Actor) -> void:
	note("给%s包扎" % (o.p.name if o != a else "自己"))
	o.brain.claimed["医"] = a
	if o != a and a.flat(o.position) > 1.5:
		a.go(o.position, true)
		return
	a.halt()
	if o != a: a.work_yaw = atan2(o.position.x - a.position.x, o.position.z - a.position.z)
	act = {"k": "包扎", "at": a.position, "who": o, "need": 3.6 / (0.8 + a.p.skill["医术"] * 0.01) * (1.5 if o == a else 1.0), "t": 0.0, "anim": "Fixing_Kneeling"}

## 开始做一件有固定位置的活。t 是活计说明 {pos, rot, anim, need, k, ...}
func _start(t: Dictionary, job: String) -> bool:
	if t.is_empty(): return false
	if t.get("spot") and t.spot.user and t.spot.user != a: return false
	act = t.duplicate()
	act.job = job
	act.t = 0.0
	act.at = t.pos
	if t.get("spot"):
		spot = t.spot
		spot.user = a
	return true

## 走到位置，摆好架势，推进度
func _do(dt: float) -> void:
	if a.foe: return
	var L := a.flat(act.at)
	if L > act.get("near", 0.7) and a.st != Actor.S.WORK:
		if not a.moving: a.go(act.at)
		if a.mine(): note("去%s" % act.get("say", act.get("job", act.k)))
		return
	if a.st != Actor.S.WORK:
		a.halt()
		a.st = Actor.S.WORK
		a.work_anim = act.get("anim", "Interact")
		if act.has("rot"): a.work_yaw = act.rot
		if act.get("tool", "") != "" and a.look is Look:
			a.tool = act.tool
			a.look.weapon(act.tool, true)
	if a.mine(): note(act.get("say", act.k))
	act.t += dt
	if act.has("tick"): act.tick.call(a, dt)
	if act.is_empty(): return
	if act.t < act.get("need", 1e9): return
	var d := act
	var o: Actor = d.who if is_instance_valid(d.get("who")) else null   # 伤员可能已经离开这片地方
	if order.get("k", "") == "做": order = {}
	match d.k:
		"包扎":
			if is_instance_valid(o) and o.alive():
				var q := o.p.worst_wound()
				if q != "":
					var good := true
					if a.mine():
						good = G.take("绷带", 1)
						if not good: G.root.tip("缺绷带")
					o.p.bandage(q, a.p.skill["医术"] if good else -40.0)
					a.p.learn("医术", Rules.gain(a.p.skill["医术"], a.p.skill["医术"] + 10.0, Rules.B["成长"]["医术每次"]))
					if a.mine() and not o.mine() and G.facs.has(o.p.faction):
						G.add_rel(o.p.faction, Rules.B["势力关系"]["事件"]["救治成员"], "我们救治了他们的人")
						G.stats["救"] += 1
					if o.look is Look: o.look.wounds()
				o.brain.claimed.erase("医")
		"搜":
			if is_instance_valid(o): G.root.loot(a, o)
		"开锁":
			if is_instance_valid(o): G.root.unlock(a, o)
		"处置":
			if is_instance_valid(o): G.root.aftermath(a, o)
	if d.has("done"): d.done.call(a)
	if act == d or d.k in ["包扎", "搜", "开锁", "处置"]: drop()

# —— 其他人 ——
func _other(dt: float) -> void:
	var r := a.p.role
	var sq: Dictionary = G.root.director.squads.get(a.p.squad, {})
	if a.foe:
		_swap_foe()
		if a.foe == null: return
		var hurt := a.p.health() < 0.34 or a.p.blood < 45.0
		if (hurt or fear > 1.0) and not a.p.leader and not a.p.beast() and G.rng.randf() < dt * (0.25 if fighter() else 1.2) * (1.0 + float(sq.get("lost", 0)) * 0.4):
			flee(a.foe)
			a.speak(["撤，快撤！", "打不过，走！", "我不打了！"][G.rng.randi() % 3])
		return
	if a.carrying and act.get("k", "") != "送":
		_deliver()
		return
	if act.get("k", "") == "送":
		if a.carrying == null: drop()
		elif a.flat(act.to.pos) < 2.4:
			G.root.put_in(a, act.to)
			drop()
		elif not a.moving: a.go(act.to.pos)
		return
	if fighter():
		var f := foe_near(26.0 if r != "守卫" else 20.0)
		if f:
			drop()
			if not a.p.bleed or a.flat(f.position) < 14:
				a.fight(f)
				if G.rng.randf() < 0.3: a.speak(_taunt(f))
		if f: return
		if wait <= 0.0 and not act.get("k", "") in ["处置", "包扎"]:
			wait = 1.2
			for o in Actor.near(a.position, 16.0):   # 收拾倒下的对手
				if o != a and o.p.down and o.alive() and not o.brain.robbed and o.carrier == null and o.p.caged == "" and not o.p.beast() or (o.p.down and o.alive() and o.mine() and not o.brain.robbed and o.carrier == null and o.p.caged == ""):
					if not (a.hates(o) or (o.mine() and (o.p.wanted.get(a.p.faction, 0.0) >= 1.0 or r == "守卫"))): continue
					var c = o.brain.claimed.get("处")
					if c and is_instance_valid(c) and c != a and c.up(): continue
					o.brain.claimed["处"] = a
					act = {"k": "处置", "at": o.position, "who": o, "need": 3.0, "t": 0.0, "anim": "Fixing_Kneeling", "near": 1.4}
					return
			for o in Actor.near(a.position, 14.0):
				if o.alive() and o.p.faction == a.p.faction and o.p.total_bleed() > 0.01 and not o.foe and not a.foe:
					_treat(o)
					return
			if a.p.total_bleed() > 0.01:
				_treat(a)
				return
	if act.has("at"): return
	if sq and sq.get("goal") is Vector3:
		var g: Vector3 = sq.goal + Vector3(sin(a.p.id * 2.4), 0, cos(a.p.id * 2.4)) * (1.5 + a.p.id % 4 * 0.9)
		if a.flat(g) > 4.0:
			note(sq.get("say", "赶路"))
			if not a.moving or a.goal.distance_to(g) > 6.0: a.go(Nav.snap(g), sq.get("run", false))
		elif wait <= 0.0 and G.rng.randf() < 0.1: wait = 6.0
		return
	if wait > 0.0: return
	wait = G.rng.randf_range(3.0, 9.0)
	G.root.director.routine(a)
func _deliver() -> void:
	var c = G.root.world_api.cell_for(a)
	if c: act = {"k": "送", "to": c}
	else: a.put_down()
func _taunt(f: Actor) -> String:
	if a.p.faction == "盐政司": return ["放下兵器！", "盐政司办事，闲人让开！", "拿下！"][G.rng.randi() % 3]
	if a.p.faction == "押工社": return ["跟我们走，少受点罪。", "又有人来按手印了！"][G.rng.randi() % 2]
	if a.p.faction == "流匪": return ["把东西放下！", "这条路是我们的！", "人不多，围上去！"][G.rng.randi() % 3]
	if a.p.faction == "拆船帮": return ["东西留下，人可以走。", "把包袱放下！", "就这几个人，上！"][G.rng.randi() % 3] if f.mine() else "又是你们！"
	return "小心，有人来了！"

# —— 兽 ——
func _louse() -> void:
	for o in Actor.near(a.position, 9.0):
		if o.up() and o.p.race != "盐虱" and (o.speed_now > 0.5 or o.p.race == "背船蟹"):
			if not a.moving or not a.run:
				a.run = true
				flee(o)
				act = {}
	if a.moving or wait > 0.0: return
	wait = G.rng.randf_range(3.0, 10.0)
	a.go(Nav.snap(World.on_ground(a.p.home + Vector3(G.rng.randf_range(-22, 22), 0, G.rng.randf_range(-22, 22)))))
## 旱鳅：成群趴在泥里，有人走近就一起扑上来，追远了就回去
func _eel() -> void:
	if a.foe:
		if a.flat(a.p.home) > 110.0 or a.p.health() < 0.35:
			a.calm()
			grudge.clear()
			wait = 10.0
			a.go(a.p.home, true)
		return
	if wait > 0.0: return
	for o in Actor.near(a.position, 20.0 if G.night() else 15.0):
		if o.up() and not o.p.beast() and not (o.sneak and a.flat(o.position) > 7.0):
			for x in Actor.near(a.position, 25.0): if x.p.race == "旱鳅" and x.up() and x.foe == null: x.fight(o)
			if a.foe == null: a.fight(o)
			return
	if a.moving: return
	wait = G.rng.randf_range(4.0, 12.0)
	a.go(Nav.snap(World.on_ground(a.p.home + Vector3(G.rng.randf_range(-26, 26), 0, G.rng.randf_range(-26, 26)))))
## 野地里的驮甲兽：吃草，走走停停，被打了才会还手
func _graze() -> void:
	if a.foe:
		if a.flat(a.p.home) > 160.0 or not a.foe.up():
			a.calm()
			grudge.clear()
		return
	if wait > 0.0 or a.moving: return
	wait = G.rng.randf_range(10.0, 30.0)
	a.go(Nav.snap(World.on_ground(a.p.home + Vector3(G.rng.randf_range(-45, 45), 0, G.rng.randf_range(-45, 45)))))
func _crab() -> void:
	if a.foe:
		if a.flat(a.p.home) > 90.0 or a.foe.run and a.flat(a.foe.position) > 14.0:   # 追远了，或者人已经跑开，就回窝
			a.calm()
			grudge.clear()
			wait = 12.0
			a.go(a.p.home)
		return
	if wait <= 0.0:
		for o in Actor.near(a.position, 15.0):
			if o.up() and o.p.race != "背船蟹" and o.p.race != "盐虱":
				a.fight(o)
				G.root.sound("吼", a.position)
				return
		if not a.moving:
			wait = G.rng.randf_range(6.0, 18.0)
			if G.rng.randf() < 0.35:
				for o in Actor.near(a.position, 30.0):
					if o.p.race == "盐虱" and o.alive():
						a.go(o.position, true)
						return
			a.go(Nav.snap(World.on_ground(a.p.home + Vector3(G.rng.randf_range(-40, 40), 0, G.rng.randf_range(-40, 40)))))
	elif a.moving and a.run:
		for o in Actor.near(a.position, 3.6):
			if o.p.race == "盐虱" and o.alive():
				a.look.strike()
				o.die(a)
				a.halt()
				wait = 14.0
				return
