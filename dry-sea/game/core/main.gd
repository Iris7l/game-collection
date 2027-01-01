class_name Main extends Node3D
## 一局游戏的现场：装配世界，推进所有人，接住规则层抛出来的事件，存档。
const SAVE_V := 1
static var boot := {}   ## 进场方式 {start: 开局编号} 或 {load: 文件}
var world: World
var world_api: Api
var director: Director
var fx: Fx
var cam: Cam
var hud: Hud
var talker: Talk
var look_t := 0.0
var slow_t := 0.0
var second := 0.0
var headless := false
var n := 0
var over := false
var auto_t := 0.0
var lights: Array = []
var flags: Array = []
var light_on := -1
var fire_nodes: Array = []
var ready_done := false
var wilds: Wilds
var far: Far
var stream_t := 0.0
var cost := {"人": 0.0, "想": 0.0, "路": 0.0}

func _ready() -> void:
	headless = DisplayServer.get_name() == "headless"
	G.root = self
	seed(1)
	Look.prepare()
	Actor.grid.clear()
	Mover.queue.clear()
	Mover.water_y = -12.6
	RenderingServer.global_shader_parameter_set("water_y", -12.6)
	world = World.new()
	world.hour = 8.0
	add_child(world)
	Region.build(world)
	Wilds.prepare()
	wilds = Wilds.new()
	add_child(wilds)
	far = Far.new()
	Nav.start(get_world_3d())
	world_api = Api.new()
	add_child(world_api)
	world_api.scan()
	director = Director.new()
	add_child(director)
	talker = Talk.new()
	add_child(talker)
	fx = Fx.new()
	add_child(fx)
	cam = Cam.new()
	add_child(cam)
	if not headless or boot.get("hud", false):
		hud = Hud.new()
		add_child(hud)
	if boot.has("load"):
		if not load_game(boot.load):
			push_error("读档失败")
			new_game(0)
	elif boot.get("demo", false): new_game(int(boot.get("start", 0)), int(boot.get("seed", 5)))
	else: new_game(int(boot.get("start", 0)), int(boot.get("seed", 0)))
	arrive()
	flags_up()
	ready_done = true
	if hud: hud.begin(not boot.has("load"))
	if boot.has("selftest"): _selftest()
func _selftest() -> void:
	for i in 12: await get_tree().process_frame
	var n := G.people.size()
	var ok := save_game("自检") and load_game("自检") and G.people.size() == n
	for i in 6: await get_tree().process_frame
	for s in ["", ".bak1", ".bak2"]:
		if FileAccess.file_exists(path_of("自检") + s): DirAccess.remove_absolute(path_of("自检") + s)
	print("自检", "通过" if ok else "失败", "　人数 ", n, "　声音 ", fx.bank.size(), " 组　用时 ", Time.get_ticks_msec(), " 毫秒")
	get_tree().quit()
func _exit_tree() -> void:
	Nav.stop()
	G.actors.clear()

func new_game(k: int, sd := 0) -> void:
	G.reset(sd)
	world_api.sites.clear()
	director.squads.clear()
	director.populate()
	director.settle()
	Talk.STARTS[k].make.call(self)
	far.gather(true)
	director.today = G.today()
	director.hour = int(G.day * 24)
	cam.jump(G.us()[0].pos)
	G.chronicle(Talk.STARTS[k].open)

## 换到新地方：把眼前的地面、房子和人一次备齐
func arrive() -> void:
	for p in G.us():
		Nav.hurry(p.pos, 1)
	Region.stream(focus(), cam.dist, true)
	if not headless: wilds.stream(focus(), true)
	far.gather(true)
	cam.fresh = true
## 平时跟着人慢慢载入
func _stream(delta: float) -> void:
	stream_t -= delta
	if stream_t > 0.0: return
	stream_t = 0.2
	Region.stream(focus(), cam.dist)
	if not headless: wilds.stream(focus())
	for p in G.us():
		var a := G.act(p.id)
		if a: Nav.want(a.position, 2)
	if n % 40 < 13: Nav.trim()
func spawn(x: Person) -> Actor:
	if G.actors.has(x.id): return G.actors[x.id]
	var a := Actor.new()
	add_child(a)
	a.setup(x)
	return a
func despawn(x: Person) -> void:
	var a := G.act(x.id)
	G.actors.erase(x.id)
	G.people.erase(x.id)
	if a: a.queue_free()
func focus() -> Vector3: return cam.target if cam else Vector3.ZERO

# —— 推进 ——
func _process(delta: float) -> void:
	if not ready_done: return
	n += 1
	Actor.frame = n
	delta = minf(delta, 0.1)
	fx.tick(delta, 0.0 if G.paused else delta * G.speed)
	_stream(delta)
	Nav.pump()
	if G.paused or over:
		_looks(delta)
		return
	var d := delta * G.speed
	var k := maxi(1, ceili(d / 0.07))
	for i in k: advance(d / k, i == 0)
	_looks(delta)
	auto_t += delta
	if auto_t > 300.0 and not headless and G.us().any(func(p): return p.can_act()):
		auto_t = 0.0
		save_game("自动")

func advance(dt: float, first := true) -> void:
	G.tick_time(dt)
	Actor.regrid()
	var t0 := Time.get_ticks_usec()
	var c := focus()
	var fast := G.speed > 2.0
	for a: Actor in G.actors.values():
		var dist := Vector2(a.position.x - c.x, a.position.z - c.z).length()
		a.far = dist > 230.0 and not a.mine()
		a.acc += dt
		var every := 6 if a.far and not a.foe else (2 if dist > 90.0 and not a.mine() else 1)
		if (n + a.p.id) % every == 0 or fast and every < 3:
			a.tick(a.acc)
			a.p.pos = a.position
			a.acc = 0.0
	var t1 := Time.get_ticks_usec()
	for a: Actor in G.actors.values():
		if (n + a.p.id) % 6 == 0 and first: a.brain.think(dt * 6.0 * maxi(1, ceili(G.speed / 4.2)))
	var t2 := Time.get_ticks_usec()
	Mover.pump(3000)
	director.tick(dt)
	world_api.tick(dt)
	second += dt
	if second > 0.5:
		_bodies(second)
		far.tick(second)
		Realm.look_around()
		second = 0.0
	var t3 := Time.get_ticks_usec()
	cost["人"] += t1 - t0
	cost["想"] += t2 - t1
	cost["路"] += t3 - t2

## 流血、恢复、饥饿、囚禁，每半秒算一次
var crab_said := -1.0
func _bodies(dt: float) -> void:
	var days := dt / Rules.DAY
	slow_t += dt
	for a: Actor in G.actors.values():
		var p := a.p
		if p.dead: continue
		var was := p.down
		p.today = G.today()
		if p.bleed: p.tick_bleed(dt)
		if p.hp.values().min() < p.hp_max or p.blood < 100.0 or p.hunger > 2.9:
			var bed: bool = a.st == Actor.S.REST and a.work_anim == "Death01"
			if p.down and p.blood > 32.0 and p.total_bleed() < 0.01:   # 昏迷的人先缓过一口气
				for v in Rules.VITAL: if p.hp[v] < p.ko_line() + 6.0: p.hp[v] += (110.0 if bed or p.caged != "" else 60.0) * days
			var med := 5.0
			if bed and a.brain.spot: med = a.brain.spot.get("med", 15.0)
			if p.hp_max > 100.0:
				if not a.foe:
					for q in p.hp: p.hp[q] = minf(p.hp_max, p.hp[q] + 25.0 * days)
				p.check()
			else: p.tick_heal(days, "卧床" if bed else ("休息" if a.speed_now < 0.2 else "行动"), med, G.rng)
		if p.dead:
			a.die()
			continue
		if p.down and not was and a.up() == false and a.st != Actor.S.DOWN and a.st != Actor.S.CARRIED and a.st != Actor.S.CAGED and a.st != Actor.S.REST: a.collapse()
		if a.mine(): _mine(a, days, dt)
		if a.mine() and a.st == Actor.S.REST and a.work_anim == "Death01" and not p.down:
			var left := p.days_to_heal("卧床", a.brain.spot.get("med", 15.0) if a.brain.spot else 5.0)
			p.note = "躺着养伤，" + ("还有伤口没有包扎，好得很慢" if p.wounds_said().any(func(w): return "还没有包扎" in w[0]) else "今天就能下床" if left < 0.6 else "大约还要%d天" % ceili(left))
	for p in G.people.values():   # 关着的人不会饿
		if p.caged != "" and p.faction != G.US: p.captive_days += days
	if slow_t > 6.0:
		slow_t = 0.0
		_music_state()
func _mine(a: Actor, days: float, dt: float) -> void:
	var p := a.p
	if a.st == Actor.S.CAGED or p.caged != "":
		p.captive_days += days
		p.hunger = minf(p.hunger, 1.0)
		var f := p.captive_of
		if p.caged.begins_with("我们"): return
		if a.brain.order.get("k", "") == "撬": _pick_lock(a, dt)
		else: p.note = "关在%s" % p.caged.get_slice("|", 0)
		if f == "押工社" and a.brain.order.get("k", "") != "撬":   # 白天被赶去窑上做工，人受罪，力气却是实实在在长的
			p.note = "在硫场做工"
			if not G.night():
				p.learn("力量", dt * 0.010 * pow(1.0 - p.skill["力量"] / 100.0, 1.5))
				p.learn("劳作", dt * 0.010 * pow(1.0 - p.skill["劳作"] / 100.0, 1.5))
				p.learn("坚韧", dt * 0.004 * pow(1.0 - p.skill["坚韧"] / 100.0, 1.5))
		if p.captive_days > Realm.term(f, p):
			p.wanted.erase(f)
			release(p, Realm.freed(f))
		return
	p.hunger += days
	if p.hunger > 0.8:
		if G.take("口粮", 1): p.hunger -= 1.0
		elif p.hunger > 1.2: tip("断粮")
	if a.st == Actor.S.REST and p.health() > 0.93 and p.worst_wound() == "" and not p.down and a.brain.order.get("k", "") != "躺":
		a.brain.drop()
		a.st = Actor.S.IDLE
	if a.sneak and a.speed_now > 0.3 and Actor.near(a.position, 18.0).any(func(o): return not o.mine() and o.up() and not o.p.beast()):
		p.learn("潜行", dt * 0.02 * pow(1.0 - p.skill["潜行"] / 100.0, 1.5))
	if a.speed_now > 0.5 and G.weight() > G.carry_cap() * 0.75 or a.carrying and a.speed_now > 0.3: p.learn("力量", dt * 0.004 * pow(1.0 - p.skill["力量"] / 100.0, 1.5))

func _pick_lock(a: Actor, dt: float) -> void:
	var p := a.p
	p.note = "趁守卫不注意撬锁"
	var sk: float = (p.skill["潜行"] + p.skill["灵巧"]) * 0.5
	for o in Actor.near(a.position, 9.0):
		if o.up() and o.p.faction == p.captive_of and o.brain.fighter():
			var ang := absf(angle_difference(o.yaw, atan2(a.position.x - o.position.x, a.position.z - o.position.z)))
			var see := 0.030 if ang < 1.0 else 0.004
			if G.rng.randf() < see * dt * (1.0 - sk * 0.007) * (0.5 if G.night() else 1.0):
				a.brain.order = {}
				p.captive_days -= 0.3
				o.speak("手往哪儿放呢！")
				G.say("%s撬锁时被看守发现，挨了两下，刑期也加长了。" % p.name, "危", p.id)
				p.hurt("胸", 0, 9.0, o.p.name)
				a.look.wounds()
				return
	a.brain.timer = a.brain.act.get_or_add("撬", 0.0) + dt * (0.5 + sk * 0.02)
	a.brain.act["撬"] = a.brain.timer
	p.learn("潜行", dt * 0.012 * pow(1.0 - p.skill["潜行"] / 100.0, 1.5))
	p.learn("灵巧", dt * 0.006 * pow(1.0 - p.skill["灵巧"] / 100.0, 1.5))
	if a.brain.act["撬"] > 45.0:
		var f := p.captive_of
		release(p, "把锁撬开了")
		a.sneak = true
		p.wanted[f] = p.wanted.get(f, 0.0) + 1.0
		if f in Realm.LAW: G.add_rel(f, -4.0, "%s越狱了" % p.name)
		tip("越狱")

# —— 牢笼与床 ——
func cage_at(q: Vector3) -> Variant:
	var best
	var bd := 4.0
	for e in Region.placed:
		if Far.flat(e.pos, q) > 20.0: continue
		for s in e.spots:
			if s.type == "cage" and s.pos.distance_to(q) < bd:
				bd = s.pos.distance_to(q)
				best = s
				s["label"] = e.label
	return best
func put_in(a: Actor, s: Dictionary) -> void:
	var o := a.carrying
	if o == null: return
	a.put_down()
	if s.user != null: return
	s.user = o
	o.position = s.pos
	o.yaw = s.rot
	o.rotation = Vector3(0, o.yaw, 0)
	o.halt()
	o.brain.drop()
	o.brain.spot = s if s.type == "bed" else null
	if s.type == "cage": _cage(o, a.p.faction, cage_name(s))
	else:
		o.st = Actor.S.REST
		o.work_anim = "Death01"
		o.look.play("Death01", 1.0, 0.1, 2.3)
		o.brain.order = {}
		rested(o, s)
		if a.mine(): G.say("%s把%s放到了床上。" % [a.p.name, o.p.name])
func cage_name(s: Dictionary) -> String:
	for e in Region.placed:
		if e.spots.has(s): return e.label if e.label != "" else "我们的牢笼"
	return "牢笼"
func _cage(o: Actor, f: String, label: String) -> void:
	o.st = Actor.S.CAGED
	o.p.caged = "%s|%.1f|%.1f" % [label, o.position.x, o.position.z]
	o.p.captive_of = f
	o.p.captive_days = 0.0
	if o.p.weapon in G.items:
		o.p.bag[o.p.weapon] = 1
		o.p.weapon = "徒手"
	if o.look is Look: o.look.weapon("徒手", false)
	if o.mine():
		G.stats["俘"] += 1
		G.chronicle("%s被关进了%s。" % [o.p.name, label])
		tip("被俘")
	elif f == G.US: G.say("%s被我们关了起来。" % o.p.name)
	elif o.p.faction == "拆船帮" and f == "盐政司" and o.p.leader: G.chronicle("盐政司抓住了拆船帮的头领%s。" % o.p.name)
func release(p: Person, why: String) -> void:
	var a := G.act(p.id)
	if a == null:   # 关在远处的人，只改名册
		p.caged = ""
		p.captive_of = ""
		return
	var s = cage_at(a.position)
	if s: s.user = null
	p.caged = ""
	p.captive_of = ""
	a.brain.order = {}
	a.brain.act = {}
	a.st = Actor.S.DOWN if p.down else Actor.S.IDLE
	var dir := Vector3(sin(s.rot), 0, cos(s.rot)) if s else Vector3.FORWARD
	var near := Region.nearest(a.position, func(w): return w.fac != "")
	var open: Vector3 = Region.SQUARE if near.name == "横舟" else Nav.snap(near.pos)
	for r in [1.6, 2.4, 3.2, 4.5, 6.0]:
		var q := Nav.snap(a.position + dir * r)
		if Nav.reach(q, open, 3.0) or r > 5.0:
			a.position = q
			break
	if p.faction == G.US: G.chronicle("%s：%s。" % [p.name, why])
func unlock(a: Actor, o: Actor) -> void:
	if o.p.caged == "": return
	var own := o.p.captive_of
	release(o.p, "%s打开了笼门" % a.p.name)
	if own != G.US:
		if G.facs.has(own) and _seen(a, own):
			a.p.wanted[own] = a.p.wanted.get(own, 0.0) + 2.0
			G.add_rel(own, -10.0, "我们劫了他们的牢")
			if o.mine(): o.p.wanted[own] = maxf(1.0, o.p.wanted.get(own, 0.0))
		if not o.mine() and G.facs.has(o.p.faction): G.add_rel(o.p.faction, 12.0, "我们救出了%s" % o.p.name)
func rested(a: Actor, s: Dictionary) -> void:
	s["med"] = 15.0
	for e in Region.placed:
		if not e.spots.has(s): continue
		var inn: bool = e.kit.ends_with("旅店")
		var clinic: bool = e.kit.ends_with("医馆")
		if clinic: s.med = 62.0
		elif e.kit == "医棚": s.med = G.us().map(func(p): return p.skill["医术"]).max() + 15.0
		if a.mine() and (inn or clinic):
			var c := 45 if clinic else 12
			var pay := mini(c, G.money)
			G.money -= pay
			G.say("付给%s%d张盐票。" % [e.label, pay], "财")
		if clinic:
			for q in a.p.hp:
				if a.p.worst_wound() == q: a.p.bandage(q, 62.0)

# —— 倒下以后 ——
func aftermath(a: Actor, o: Actor) -> void:
	if not o.alive() or o.brain.robbed or o.carrier: return
	o.brain.robbed = true
	var f := a.p.faction
	var hunted: bool = o.p.wanted.get(f, 0.0) >= 1.0
	if o.mine():
		if f == "押工社" and G.rng.randf() < 0.65:   # 押工社不搜身，要的是人
			var w = Realm.jail(f, a.position)
			if w:
				for q in o.p.bleed.keys(): o.p.bandage(q, 15.0)
				take_away(o, f, w)
				return
		if f in Realm.LAW or f == G.town_owner and a.p.role == "守卫":
			for q in o.p.bleed.keys(): o.p.bandage(q, 15.0)
			var c = null
			a.carrying = o
			c = world_api.cell_for(a)
			a.carrying = null
			if hunted and c and Far.flat(c.pos, a.position) > 350.0: take_away(o, f, c)
			elif hunted and c:
				a.pick_up(o)
				a.speak("带走。")
				G.say("%s被%s的人扛走了。" % [o.p.name, f], "危", o.p.id)
			else: a.speak("这人还有气，抬去医馆。") if c == null and not hunted else null
			return
		var share := 1.0 / maxf(1.0, G.us().size())
		var got := roundi(G.money * Rules.B["战败"]["匪"]["抢钱"] * share)
		G.money -= got
		var lost: Array[String] = []
		if got > 0: lost.append("%d张盐票" % got)
		for i in G.stock.keys():
			var k := int(G.stock[i] * share * 0.6 + G.rng.randf())
			if k > 0:
				G.add(i, -k)
				if lost.size() < 4: lost.append("%s%d份" % [i, k])
		if o.p.weapon in G.items and G.rng.randf() < Rules.B["战败"]["匪"]["抢装备"]:
			lost.append(o.p.weapon)
			o.p.weapon = "徒手"
			if o.look is Look: o.look.weapon("徒手", false)
		if lost: G.say("%s被搜了身，丢了%s。" % [o.p.name, "、".join(lost)], "危", o.p.id)
		a.speak("就这么点东西？" if got < 30 else "这趟没白跑。")
		a.carrying = o
		var c2 = world_api.cell_for(a)
		a.carrying = null
		if c2 and Far.flat(c2.pos, a.position) > 350.0: c2 = null
		if c2 and G.rng.randf() < 0.30:
			for q in o.p.bleed.keys(): o.p.bandage(q, 5.0)
			a.pick_up(o)
			G.say("%s被%s的人扛走了。" % [o.p.name, f], "危", o.p.id)
		return
	if o.p.weapon in G.items and G.rng.randf() < 0.3:
		o.p.weapon = "徒手"
		if o.look is Look: o.look.weapon("徒手", false)
	a.carrying = o
	var c: Variant = world_api.cell_for(a) if G.rel(f, o.p.faction) <= -40.0 else null
	a.carrying = null
	if c and Far.flat(c.pos, a.position) > 350.0: c = null
	if f in Realm.LAW and o.p.faction in ["拆船帮", "流匪", "押工社"] and c and G.rng.randf() < 0.35: a.pick_up(o)
	elif G.rng.randf() < 0.30 and G.rel(f, o.p.faction) <= -40.0:
		o.p.dead = true
		o.die(a)
## 关押的地方太远，就由对方的车押过去，镜头跟不到路上
func take_away(o: Actor, f: String, s: Dictionary) -> void:
	o.brain.drop()
	o.calm()
	o.position = s.pos
	o.p.pos = s.pos
	Nav.hurry(s.pos, 0)
	s.user = o
	o.yaw = s.rot
	o.halt()
	var to := Region.place_at(s.pos, 40.0)
	_cage(o, f, cage_name(s))
	G.say("%s被%s的人装上车，一路拉到了%s。" % [o.p.name, f, to.get("name", "他们的地方")], "危", o.p.id)
func loot(a: Actor, o: Actor) -> void:
	var got: Array[String] = []
	var p := o.p
	if p.race == "盐虱":
		if not o.brain.robbed:
			G.add("盐虱肉", 2)
			got.append("盐虱肉两份")
	elif p.race == "背船蟹":
		if p.dead and not o.brain.robbed:
			G.add("蟹壳片", 6)
			G.add("盐虱肉", 8)
			got.append("蟹壳片六块、肉八份")
	elif p.beast():
		if not o.brain.robbed:
			if p.race == "驮甲兽":
				G.add("兽肉", 10)
				G.add("毛毡", 1)
				got.append("兽肉十份、绒毛一卷")
			else:
				G.add("兽肉", 2)
				G.add("旱鳅皮", 1)
				got.append("兽肉两份、旱鳅皮一张")
	else:
		if p.money > 0:
			G.money += p.money
			got.append("%d张盐票" % p.money)
			p.money = 0
		if not o.brain.robbed:
			for i in {"绷带": 0.4, "口粮": 0.5}:
				if G.rng.randf() < {"绷带": 0.4, "口粮": 0.5}[i]:
					G.add(i, 1)
					got.append(i)
		for i in p.bag:
			G.add(i, p.bag[i])
			got.append(i)
		p.bag = {}
		if p.weapon in G.items:
			G.add(p.weapon, 1)
			got.append(p.weapon)
			p.weapon = "徒手"
			if o.look is Look: o.look.weapon("徒手", false)
		var it: String = {"皮": "皮甲", "甲片": "甲片衣", "板甲": "板甲"}.get(p.armor, "")
		if it != "":
			G.add(it, 1)
			got.append(it)
			p.armor = "布"
			_strip(o)
		if G.facs.has(p.faction) and G.rel(G.US, p.faction) > -40.0: crime(a, o, "偷窃")
	o.brain.robbed = true
	G.say("%s从%s身上找到%s。" % [a.p.name, p.name, "、".join(got)] if got else "%s身上什么也没有。" % p.name, "财")
	if p.beast() and p.dead:
		get_tree().create_timer(4.0).timeout.connect(func():
			if is_instance_valid(o):
				despawn(p)
		)
func _strip(o: Actor) -> void:
	o.p.look.dress = o.p.look.get("dress", []).filter(func(d): return not d[0] in ["皮甲", "甲片", "板甲", "单肩铁", "胫甲"])
	if o.look is Look: o.look.refresh()
func equip(p: Person, item: String) -> void:
	var d: Dictionary = G.items[item]
	var a := G.act(p.id)
	if d["类"] == "兵":
		if not G.take(item, 1): return
		if p.weapon in G.items: G.add(p.weapon, 1)
		p.weapon = item
	elif d["类"] == "甲":
		if not G.take(item, 1): return
		var old: String = {"皮": "皮甲", "甲片": "甲片衣", "板甲": "板甲"}.get(p.armor, "")
		if old != "": G.add(old, 1)
		p.armor = d["甲"]
		_strip(a)
		p.look.dress = p.look.dress + ([["皮甲", "泥褐", ""], ["缠臂", "泥褐", ""]] if p.armor == "皮" else [["甲片", "", "r"], ["缠臂", "泥褐", ""]] if p.armor == "甲片" else [["板甲", "", ""], ["胫甲", "", ""]])
	elif d["类"] == "肢":
		for q in ["右臂", "左臂", "右腿", "左腿"]:
			if p.lost.get(q, "x") == "" and G.take(item, 1):
				p.lost[q] = d["肢"]
				p.hp[q] = 60.0
				p.history.append([G.today(), "装上了%s的%s" % [d["肢"], q]])
				G.say("%s装上了%s，还要适应几天。" % [p.name, item])
				break
	if a and a.look is Look: a.look.refresh()

func harm(o: Actor, part: String, cut: float, blunt: float, by := "") -> void:
	var w := o.p.down
	o.p.hurt(part, cut, blunt, by)
	o.p.check()
	fx.blood(o.position + Vector3(0, 1.2, 0), Vector3.UP, clampf(cut / 30.0, 0.3, 1.2))
	if o.look is Look: o.look.wounds()
	if o.p.dead: o.die()
	elif o.p.down and not w: o.collapse()

# —— 罪与证人 ——
func _seen(a: Actor, f: String) -> bool:
	for o in Actor.near(a.position, 24.0):
		if o != a and o.up() and o.st != Actor.S.CAGED and (o.p.faction == f or o.p.faction == "平民" and Region.place_at(o.position, 10.0).get("fac", "") == f) and (not G.night() or o.flat(a.position) < 12.0):
			return true
	return false
func crime(by: Actor, v: Actor, what: String) -> void:
	var f := v.p.faction
	var law: String = G.town_owner if f == "平民" and Region.in_town(v.position) else (Region.place_at(v.position).get("fac", f) if f == "平民" else f)
	var key := "罪_%d_%s" % [v.p.id, what]
	if G.flags.has(key): return
	if v.foe and v.foe.mine() and what == "伤人" and by.p.wanted.get(f, 0.0) < 1.0 and G.rel(G.US, f) > -40.0 and v.brain.grudge.is_empty(): return
	if f in ["流匪", "押工社"] and what == "杀人":
		G.flags[key] = true
		G.add_rel(f, -2.5 if not v.p.leader else -30.0, "%s死在我们手里" % v.p.name)
		for o in (["沿岸行", "平民"] if f == "流匪" else ["礁盟", "渊下"]): G.add_rel(o, 1.5 if not v.p.leader else 20.0, "我们替他们除了一害")
		return
	if f in ["拆船帮", "流匪", "押工社"] and what != "杀人": return
	if f == "拆船帮":
		G.add_rel(f, Rules.B["势力关系"]["事件"]["杀死首领" if v.p.leader else "杀死成员"] * (0.35 if G.rel(G.US, f) <= -40.0 else 1.0), "%s死在我们手里" % v.p.name)
		G.add_rel("盐政司", 20.0 if v.p.leader else 1.5, "我们替他们除了一害")
		G.flags[key] = true
		return
	if not _seen(by, law): return
	G.flags[key] = true
	var w: float = {"伤人": 1.0, "打倒": 1.0, "杀人": 4.0, "偷窃": 1.0}[what]
	by.p.wanted[law] = by.p.wanted.get(law, 0.0) + w
	by.p.bounty += int(w * 80)
	G.add_rel(f, {"伤人": -4.0, "打倒": -3.0, "杀人": -12.0 if not v.p.leader else -60.0, "偷窃": -8.0}[what], {"伤人": "有人看见我们动手伤人", "打倒": "我们打倒了他们的人", "杀人": "%s死在我们手里" % v.p.name, "偷窃": "我们的人手脚不干净"}[what])
	G.say("%s正被%s缉拿。" % [by.p.name, law], "危", by.p.id)
	tip("通缉")
func steal(a: Actor, t: Actor) -> void:
	var s: float = clampf(0.42 + (a.p.skill["潜行"] - t.p.skill["灵巧"]) * 0.011 + (0.12 if G.night() else 0.0) + (0.10 if absf(angle_difference(t.yaw, atan2(a.position.x - t.position.x, a.position.z - t.position.z))) > 1.6 else -0.15), 0.05, 0.93)
	a.p.learn("潜行", Rules.gain(a.p.skill["潜行"], a.p.skill["潜行"] + 12.0, 0.9))
	if G.rng.randf() < s:
		var m := roundi(G.rng.randf_range(0.4, 1.0) * maxf(t.p.money, 0)) + (G.rng.randi_range(15, 60) if t.p.work != "" and t.p.role != "百姓" else 0)
		t.p.money = maxi(0, t.p.money - m)
		G.money += m
		G.say("%s摸走了%s的%d张盐票。" % [a.p.name, t.p.name, m], "财")
	else:
		t.speak("有贼！抓贼！")
		G.flags.erase("罪_%d_偷窃" % t.p.id)
		crime(a, t, "偷窃")
		if not t.brain.fighter(): t.brain.flee(a)
func talk(a: Actor, t: Actor) -> void: talker.open(a, t)

# —— 每日 ——
func new_day() -> void:
	var pay := 0
	for p in G.us():
		if p.wage <= 0 or p.caged != "": continue
		if G.money >= p.wage:
			G.money -= p.wage
			pay += p.wage
			p.unpaid = 0
		else:
			p.unpaid += 1
			if p.unpaid >= int(Rules.B["雇佣"]["欠薪离队天数"]):
				G.chronicle("%s连着三天没拿到工钱，收拾东西走了。" % p.name)
				p.faction = "平民"
				p.role = "待雇"
				p.unpaid = 0
				G.squad_changed.emit()
				if hud: hud.drop(p)
			else: G.say("%s的工钱没付上，再拖下去人就要走了。" % p.name, "危", p.id)
	if pay: G.say("今天付出工钱%d张盐票。" % pay, "财")
	for p in G.us():
		var a := G.act(p.id)
		if a and a.st == Actor.S.REST and a.brain.spot:
			for e in Region.placed:
				if (e.kit.ends_with("旅店") or e.kit.ends_with("医馆")) and e.spots.has(a.brain.spot): rested(a, a.brain.spot)
	for p in G.people.values():   # 劝降
		if p.captive_of == G.US and not p.leader and p.faction != G.US and G.rng.randf() < 0.10 + p.captive_days * 0.02:
			G.say("关着的%s松了口，说愿意留下来干活。" % p.name, "要事", p.id)
			G.flags["肯归_%d" % p.id] = true
	if G.contract and G.day > G.contract.get("until", 1e9):
		G.say("%s的期限过了，活算黄了。" % G.contract.name, "事")
		G.contract = {}
	if not headless: save_game("自动")
func check_over() -> void:
	if G.us().is_empty() and not over:
		over = true
		if hud: get_tree().create_timer(2.5).timeout.connect(func(): hud.game_over())
func tip(k: String) -> void:
	if hud: hud.tip(k)
func _music_state() -> void:
	fx.mood("战" if G.us().any(func(p):
		var a := G.act(p.id)
		return a and a.foe
	) else ("夜" if G.night() else "日"))

# —— 表现 ——
func sound(k: String, at: Vector3, db := 0.0, pitch := 1.0) -> void: fx.sound(k, at, db, pitch)
func stomp(at: Vector3, k: float) -> void:
	fx.dust(at, k)
	sound("踏", at, -4.0)
	cam.shake(at, k * 0.12)
func clash(a: Actor, o: Actor) -> void:
	var q := (a.position + o.position) * 0.5 + Vector3(0, 1.3, 0)
	fx.sparks(q, (a.position - o.position).normalized())
	sound("格挡", q, 0.0, clampf(1.2 - Rules.B["武器"][a.p.weapon]["重量"] * 0.04, 0.7, 1.2))
	if a.mine() or o.mine(): a.p.learn("灵巧", 0.02)
func wound(a: Actor, o: Actor, r: Dictionary) -> void:
	var q := o.position + Vector3(0, {"头": 1.62, "胸": 1.35, "腹": 1.05, "左臂": 1.25, "右臂": 1.25, "左腿": 0.55, "右腿": 0.55}[r.part] * (1.0 if o.radius < 1.0 else 1.1), 0)
	var dir := (o.position - a.position).normalized()
	var arm: bool = o.p.armor in ["甲片", "板甲", "蟹壳"]
	if r.cut > 2.0:
		fx.blood(q, dir, clampf(r.cut / 26.0, 0.3, 1.6))
		fx.stain(o.position + dir * 0.6, clampf(r.cut / 30.0, 0.3, 1.2))
	if arm: fx.sparks(q, -dir, 0.5)
	sound("砍甲" if arm and r.cut > 1 else ("砍" if r.cut > r.blunt else "砸"), q, clampf((r.cut + r.blunt - 25.0) * 0.12, -4, 4), G.rng.randf_range(0.9, 1.1))
	if r.cut + r.blunt > 28.0:
		cam.shake(q, clampf((r.cut + r.blunt) * 0.0032, 0.05, 0.22))
		if o.radius < 1.0: sound("痛_" + o.p.sex, q, -3.0, G.rng.randf_range(0.92, 1.08))
	if (a.mine() or o.mine()) and (r.cut + r.blunt > 20.0 or r.down or r.dead):
		var s := "%s%s%s的%s" % [a.p.name, {"徒手": "一拳打中", "大螯": "一螯砸中", "口器": "咬中", "利齿": "咬中", "冲撞": "一头撞中", "弩": "的弩箭射中", "重锤": "的重锤砸中", "长柄": "的长柄扫中"}.get(a.p.weapon, "的%s砍中" % a.p.weapon), o.p.name, limb_name(o.p, r.part)]
		if r.dead: s += "，人当场没了气息"
		elif r.down: s += "，对方倒地不起"
		elif o.p.beast(): pass
		elif r.part in ["左腿", "右腿"] and o.p.leg() < 0.5: s += "，对方已经站不稳了"
		elif r.part in ["左臂", "右臂"] and o.p.limb(r.part) < 0.3: s += "，那条胳膊垂了下去"
		G.say(s + "。", "战", o.p.id)
## 野兽没有胳膊和腿，换成它们自己的说法
static func limb_name(p: Person, q: String) -> String:
	match p.race:
		"旱鳅": return {"胸": "背", "左臂": "左鳍", "右臂": "右鳍", "左腿": "尾巴", "右腿": "尾鳍"}.get(q, q)
		"背船蟹": return {"胸": "背壳", "左臂": "小螯", "右臂": "大螯", "左腿": "左边的腿", "右腿": "右边的腿"}.get(q, q)
		"驮甲兽", "盐虱": return {"胸": "背甲", "左臂": "前足", "右臂": "前足", "左腿": "后足", "右腿": "后足"}.get(q, q)
	return q
func bolt(a: Actor, o: Actor) -> void:
	var from := a.position + Vector3(sin(a.yaw) * 0.6, 1.4, cos(a.yaw) * 0.6)
	var to := o.position + Vector3(0, 1.2, 0)
	var d := from.distance_to(to)
	var v := to - from
	var who := o
	for x in Actor.near(from.lerp(to, 0.5), d * 0.5 + 1.0):   # 挡在中间的人有可能挨这一箭
		if x == a or x == o or not x.up() or x.p.race in ["盐虱", "旱鳅"]: continue
		var t: float = clampf((x.position + Vector3(0, 1.2, 0) - from).dot(v) / v.length_squared(), 0, 1)
		if t > 0.12 and t < 0.95 and (from + v * t).distance_to(x.position + Vector3(0, 1.2, 0)) < 0.45 and G.rng.randf() < 0.45:
			who = x
			to = x.position + Vector3(0, 1.2, 0)
			break
	fx.arrow(from, to, func():
		if not is_instance_valid(a) or not is_instance_valid(who): return
		if who.up() and who.position.distance_to(to) < 2.4 + 0.6 and G.rng.randf() < 0.82 - d * 0.012 + a.p.skill["攻击"] * 0.003:
			a.hit(who)
			if who != o and who.p.faction == a.p.faction: G.say("%s的箭射到了自己人%s身上。" % [a.p.name, who.p.name], "危" if a.mine() else "战")
		else:
			sound("箭落", to, -6.0)
	)
func tower_shot(from: Vector3, o: Actor) -> void:
	var to := o.position + Vector3(0, 1.1, 0)
	sound("弩", from)
	fx.arrow(from, to, func():
		if is_instance_valid(o) and o.up() and G.rng.randf() < 0.7:
			harm(o, Rules.pick_part(G.rng), 26.0, 6.0, "弩塔")
			sound("砍", to)
	)

func add_lights(e: Dictionary) -> void:
	if e.has("lights"): return
	e.lights = []
	for s in e.spots:
		if s.type == "lamp" or s.type == "fire":
			var l := OmniLight3D.new()
			l.position = s.pos + (Vector3(0, 0.9, 0) if s.type == "fire" else Vector3.ZERO)
			l.light_color = Color(0.45, 0.95, 0.85) if e.kit in ["灯架", "观潮塔"] or e.kit.begins_with("渊") else Color(1.0, 0.62, 0.30)
			l.omni_range = 15.0 if s.type == "fire" else 11.0
			l.light_energy = 7.0 if s.type == "fire" else 4.5
			l.omni_attenuation = 1.3
			l.distance_fade_enabled = true
			l.distance_fade_begin = 90.0
			l.distance_fade_length = 30.0
			l.shadow_enabled = false
			l.visible = light_on == 1
			world.add_child(l)
			lights.append(l)
			e.lights.append(l)
			if s.type == "fire" and not headless: e.lights.append(fx.fire(s.pos))
		if s.type == "smoke" and not headless: e.lights.append(fx.smoke(s.pos))
func drop_lights(e: Dictionary) -> void:
	for l in e.get("lights", []):
		lights.erase(l)
		if is_instance_valid(l): l.queue_free()
	e.erase("lights")
func flags_up() -> void:
	for f in flags:
		if is_instance_valid(f): f.queue_free()
	flags.clear()
	if headless: return
	for t in Region.WELLS: flags.append(fx.banner(Vector3(t[1] - 3.5, World.height(t[1] - 3.5, t[2] - 3), t[2] - 3), G.wells[t[0]], 6.5))
	for g in Region.GATES:
		for s in [-1.0, 1.0]:
			var d: Vector3 = (Region.SQUARE - g).normalized()
			var q: Vector3 = g + Vector3(-d.z, 0, d.x) * 6.5 * s - d * 1.5
			flags.append(fx.banner(World.on_ground(q), G.town_owner, 9.5))
	flags.append(fx.banner(World.on_ground(Vector3(-118, 0, -34)), G.town_owner, 9.0))
	flags.append(fx.banner(World.on_ground(Region.CAMP + Vector3(-4, 0, -4)), "拆船帮" if G.town_owner != "拆船帮" else "拆船帮", 8.0))
	if G.base.on: flags.append(fx.banner(World.on_ground(G.base.pos + Vector3(4, 0, 4)), G.US, 6.5))

func _looks(dt: float) -> void:
	look_t -= dt
	world.set_hour(G.clock())
	var c := focus()
	if look_t > 0.0 or headless: return
	look_t = 0.12
	var made := 0
	var nt := 1 if (G.clock() < 6.2 or G.clock() > 18.0) else 0
	if nt != light_on:
		light_on = nt
		for l in lights:
			if is_instance_valid(l): l.visible = nt == 1
	for a: Actor in G.actors.values():
		var d := a.flat(c)
		var real: bool = not a.look is Blank
		if d < 180.0 + cam.dist and not real and (made < 3 or cam.fresh):
			a.show_look(true)
			made += 1
		elif d > 240.0 + cam.dist and real: a.show_look(false)
	cam.fresh = false
	_roofs()
func _roofs() -> void:
	var ours := G.us().map(func(p): return G.act(p.id))
	var c := cam.target
	var cut := {}
	for e in Region.placed:
		if not e.on or e.roof == null: continue
		var hide := false
		var near: float = e.pos.distance_to(c)
		if near < 130.0:
			for q in ours: if q and _inside(e, q.position, 0.0): hide = true
			if cam.dist < 40.0 and _inside(e, c, 0.3):
				hide = true
				cut = e
		if e.roof.visible == hide: e.roof.visible = not hide
	if cut:
		RenderingServer.global_shader_parameter_set("cut_box", Vector4(cut.pos.x, cut.pos.z, cam.yaw, Vector2(cut.size[0], cut.size[1]).length() * 0.5 + 0.8))
		RenderingServer.global_shader_parameter_set("cut_at", Vector4(cut.pos.x, cut.pos.y, cut.pos.z, 1.0))
	else: RenderingServer.global_shader_parameter_set("cut_at", Vector4.ZERO)
func _inside(e: Dictionary, q: Vector3, m: float) -> bool:
	var l: Vector3 = (q - e.pos).rotated(Vector3.UP, -e.rot)
	return absf(l.x) < e.size[0] * 0.5 + m and absf(l.z) < e.size[1] * 0.5 + m

# —— 存档 ——
static func path_of(k: String) -> String: return "user://save_%s.sea" % k
func pack() -> Dictionary:
	var g := {}
	for k in ["day", "stock", "store", "money", "town_owner", "wells", "facs", "flood", "base", "history", "log_lines", "flags", "contract", "stats"]: g[k] = G.get(k)
	var ppl := []
	for p in G.people.values():
		var a := G.act(p.id)
		if a: p.pos = a.position
		ppl.append(p.to_dict())
	return {"v": SAVE_V, "g": g, "people": ppl, "next": Person.next_id, "squads": director.squads, "hour": director.hour, "today": director.today, "sites": world_api.dump(), "nodes": world_api.nodes.map(func(t): return t.left), "targets": world_api.targets, "forge": world_api.forge, "cam": [cam.target, cam.yaw, cam.dist], "rng": G.rng.state, "info": {"day": G.today(), "who": G.us().map(func(p): return p.name), "money": G.money, "time": Time.get_datetime_string_from_system(false, true)}}
func save_game(k: String) -> bool: return write_save(path_of(k), pack())
## 先写临时文件，读回核对，再替换；旧档退为备份
static func write_save(f: String, d: Dictionary) -> bool:
	var b := var_to_bytes(d)
	var h := FileAccess.open(f + ".tmp", FileAccess.WRITE)
	if h == null: return false
	h.store_32(0x4B484149)
	h.store_32(b.size())
	h.store_32(hash(b))
	h.store_buffer(b)
	h.flush()
	h.close()
	if read_save(f + ".tmp").is_empty(): return false
	# 旧档本身完好才退为备份，免得坏档把好备份顶掉
	if not read_save(f).is_empty():
		if FileAccess.file_exists(f + ".bak1"): DirAccess.rename_absolute(f + ".bak1", f + ".bak2")
		if DirAccess.copy_absolute(f, f + ".bak1") != OK: push_warning("备份没写成")
	return DirAccess.rename_absolute(f + ".tmp", f) == OK
static func read_save(f: String) -> Dictionary:
	if not FileAccess.file_exists(f): return {}
	var h := FileAccess.open(f, FileAccess.READ)
	if h == null or h.get_length() < 12 or h.get_32() != 0x4B484149: return {}
	var sz := h.get_32()
	var hs := h.get_32()
	var b := h.get_buffer(sz)
	if b.size() != sz or hash(b) != hs: return {}
	var d = bytes_to_var(b)
	return d if d is Dictionary else {}
static func best_save(f: String) -> Dictionary:
	for s in ["", ".bak1", ".bak2"]:
		var d := read_save(f + s)
		if d: return d
	return {}
func load_game(k: String) -> bool:
	var d := best_save(path_of(k))
	if d.is_empty(): return false
	unpack(d)
	return true
func unpack(d: Dictionary) -> void:
	if hud: hud.forget()
	cam.follow = null
	for a in G.actors.values(): a.queue_free()
	for b in world_api.sites.duplicate(): world_api.demolish(b, false)
	G.reset()
	for q in d.g: G.set(q, d.g[q])
	director.squads = d.squads
	director.hour = d.hour
	director.today = d.today
	Person.next_id = d.next
	G.rng.state = d.rng
	var on: Dictionary = G.base.duplicate(true)
	for b in d.sites: world_api.put(b.name, b.pos, b.rot, b.done, {"hp": b.hp, "prog": b.prog, "paid": b.paid})
	G.base = on
	for i in d.nodes.size():
		world_api.nodes[i].left = d.nodes[i]
		world_api.nodes[i].node.scale = Vector3.ONE * lerpf(0.45, 1.0, float(d.nodes[i]) / world_api.nodes[i].max)
	world_api.targets = d.targets
	world_api.forge = d.forge
	for q in d.people:
		var p := Person.from_dict(q)
		G.people[p.id] = p
	Person.next_id = d.next
	director.settle()
	far.exact = true
	for p in G.people.values(): if p.faction == G.US or p.down and p.pos.length() < 900.0 and p.caged == "": far.wake(p)
	cam.target = d.cam[0]
	cam.yaw = d.cam[1]
	cam.dist = d.cam[2]
	arrive()
	far.exact = false
	if hud and ready_done: hud.begin(false)
