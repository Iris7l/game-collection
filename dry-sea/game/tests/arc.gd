extends Node
## 通关式检查：受挫 → 被关 → 越狱 → 招人 → 据点 → 三条生产链 → 来袭。每一步都断言。
var m: Main
var bad := 0
func ok(c: bool, s: String) -> void:
	print("通过　" if c else "失败　", "第%.2f天　" % G.day, s)
	if not c: bad += 1
func run(sec: float, until := Callable()) -> bool:
	var n := int(sec / 0.066)
	for i in n:
		m.n += 1
		Actor.frame = m.n
		m.advance(0.066)
		m.fx.tick(0.066, 0.066)
		Nav.pump()
		if i % 40 == 0: await get_tree().process_frame
		if until.is_valid() and i % 15 == 0 and until.call(): return true
	return not until.is_valid()
func a(i: int) -> Actor: return G.act(G.us()[i].id)
func tele(x: Actor, q: Vector3) -> void:
	x.position = Nav.snap(World.on_ground(q))
	x.halt()
func _ready() -> void:
	Main.boot = {"seed": int(OS.get_environment("SEED")) if OS.has_environment("SEED") else 7, "start": 1}
	m = Main.new()
	add_child(m)
	m.set_process(false)
	var part: String = OS.get_cmdline_user_args()[0]
	await call(part)
	print("结果 ", "全部通过" if bad == 0 else "有%d项失败" % bad, "　用时 ", Time.get_ticks_msec(), "ms")
	get_tree().quit()
func jail() -> void:
	var x := a(0)
	for i in [1, 2]: tele(a(i), Vector3(-330, 0, 230))
	tele(x, Region.GATES[1] + Vector3(-4, 0, 8))
	var g: Actor
	for o in G.actors.values():
		if o.p.squad == "西门": g = o
	x.brain.command({"k": "打", "t": g.p.id})
	ok(await run(60, func(): return x.p.wanted.get("盐政司", 0.0) >= 1.0), "打守卫会被缉拿 " + str(x.p.wanted))
	ok(await run(90, func(): return x.p.down), "一个人打不过守卫")
	ok(await run(240, func(): return x.p.caged != ""), "被抬进牢房 " + x.p.caged)
	ok(x.p.weapon == "徒手", "兵器被收走")
	ok(await run(1500, func(): return not x.p.down), "牢里醒过来，血%d" % int(x.p.blood))
	x.brain.order = {"k": "撬"}
	var tries := 0
	while x.p.caged != "" and tries < 12:
		tries += 1
		x.brain.order = {"k": "撬"}
		await run(130, func(): return x.p.caged == "" or x.brain.order.is_empty())
	ok(x.p.caged == "", "撬了%d次锁出来，通缉%s" % [tries, x.p.wanted])
	var q := x.position
	x.brain.command({"k": "去", "pos": Nav.snap(World.on_ground(Vector3(-104, 0, 110))), "run": true})
	await run(70)
	ok(x.position.distance_to(q) > 15.0 or x.p.down, "逃出一段路 %s %s" % [x.position.round(), x.p.note])
func town() -> void:
	var x := a(0)
	G.money = 900
	var d: Actor
	for o in G.actors.values():
		if o.p.role == "待雇": d = o
	await run(2)
	m.talker.who = x
	m.talker.npc = d
	m.hud = null
	var k := G.us().size()
	var c := m.talker._sign(d.p)
	G.money -= 0
	d.p.faction = G.US
	d.p.role = "队员"
	Talk.jobs_default(d.p)
	d.brain.drop()
	ok(G.us().size() == k + 1 and c > 100, "招到人，签约价%d" % c)
	var m0 := G.money
	Talk.haul(x)
	await run(420)
	ok(G.money > m0, "扛货挣到%d" % (G.money - m0))
	var o := a(1)
	o.p.hurt("左腿", 60, 0)
	ok(await run(60, func(): return o.p.bandaged.has("左腿") and o.p.total_bleed() < 0.02), "队员自动包扎")
	o.p.hurt("胸", 40, 80)
	o.p.check()
	o.collapse()
	ok(await run(300, func(): return o.st == Actor.S.REST), "倒下的人被扛上床 " + str(Actor.S.keys()[o.st]))
	ok(await run(1500, func(): return not o.p.down), "躺着醒过来")
func base() -> void: await _base(false)
func work() -> void: await _base(true)
func _base(done: bool) -> void:
	var c := Vector3(238, 0, 196)
	for i in G.us().size(): tele(a(i), c + Vector3(i, 0, 0))
	G.stock = {"木料": 200, "废铁": 120, "铁锭": 14, "粗布": 16, "口粮": 60, "绷带": 20}
	for i in 5: m.spawn(m.talker.join(20, "砍刀", "皮", "", "", c))
	var spot := func(n: String) -> Variant:
		for r in range(4, 60, 3):
			for k in 16:
				var q := World.on_ground(c + Vector3(cos(k * TAU / 16), 0, sin(k * TAU / 16)) * r)
				if m.world_api.check(n, q, 0.0) == "" and not m.world_api.sites.any(func(b): return b.pos.distance_to(q) < 9.5):
					return q
		return null
	for n in ["仓棚", "帐篷", "卤井", "盐池", "苗圃", "灶房", "织棚", "冶炉", "铁匠铺", "医棚", "木桩", "牢笼", "货摊", "通铺屋", "弩塔"]:
		var q = spot.call(n)
		if q == null: ok(false, "找不到地方放" + n)
		else: m.world_api.put(n, q, 0.0, done)
	print("据点 ", G.base.pos)
	ok(await run(900, func(): return m.world_api.sites.all(func(b): return b.done)), "十五样建筑全部搭好，剩 %s" % [m.world_api.sites.filter(func(b): return not b.done).map(func(b): return b.name)])
	if not done: return
	G.store = {}
	for p in G.us():
		p.jobs["采集"] = 3
		p.jobs["拆铁"] = 3
	G.add("废铁", 40)
	var top := {}   # 做出来马上又被用掉的也算产出
	await run(900, func():
		for i in G.store: top[i] = maxi(top.get(i, 0), int(G.store[i]))
		return false)
	for i in ["盐", "口粮", "砍刀", "铁锭", "粗布", "绷带", "纤维"]: ok(top.get(i, 0) > 0, "产出过 %s，库里最多时 %d" % [i, top.get(i, 0)])
func raid() -> void: await _raid(0)
func raid_big() -> void: await _raid(9)
func _raid(more: int) -> void:
	var c := Vector3(238, 0, 196)
	for i in G.us().size(): tele(a(i), c + Vector3(i, 0, 0))
	for i in 6: m.spawn(m.talker.join(26, "长柄", "皮", "", "", c))
	for n in [["仓棚", 0, 0], ["灶房", 14, 0], ["帐篷", 0, 14], ["冶炉", -14, 4]]: m.world_api.put(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0, true)
	for i in more: m.world_api.put("通铺屋" if i % 2 else "铁匠铺", World.on_ground(c + Vector3(-32 + (i % 3) * 13, 0, 18 + (i / 3) * 13)), 0.0, true)
	G.store = {"盐": 200 + more * 150, "铁锭": 30 + more * 20, "口粮": 60}
	if more: G.facs["拆船帮"]["人手"] = 60
	if more: G.day = 12.0
	G.stock["绷带"] = 30
	var f0: int = G.facs["拆船帮"]["人手"]
	m.director._base_raid()
	var t := 0
	while G.base.raid.is_empty() and t < 400:
		t += 1
		m.director._base_raid()
	ok(not G.base.raid.is_empty(), "来袭 %s，注意 %.1f" % [G.base.raid, G.base.attention])
	ok(G.facs["拆船帮"]["人手"] <= f0, "人是从拆船帮后备里抽的 %d→%d" % [f0, G.facs["拆船帮"]["人手"]])
	ok(await run(420, func(): return m.director.where("讨债队").distance_to(c) < 30.0), "走到据点 " + str(m.director.where("讨债队").round()))
	ok(await run(300, func(): return G.base.raid.is_empty()), "来袭有结果")
	for l in G.history: print("记 ", l)
	for p in G.us(): print(p.name, " ", int(p.blood), " ", p.note, " ", "倒" if p.down else "")
func save() -> void:
	await run(60)
	var c := Vector3(238, 0, 196)
	for n in [["仓棚", 0, 0], ["灶房", 14, 0]]: m.world_api.put(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0, true)
	a(1).p.hurt("左臂", 60, 0)
	var f := "user://save_测试.sea"
	var d := m.pack()
	ok(Main.write_save(f, d), "写入 %d KB" % (var_to_bytes(d).size() / 1024))
	var before := var_to_str(m.pack().people)
	var g0 := [G.money, G.day, G.wells.duplicate(), G.base.pos, G.people.size(), G.town_owner]
	await run(30)
	m.unpack(Main.best_save(f))
	ok(g0 == [G.money, G.day, G.wells, G.base.pos, G.people.size(), G.town_owner], "读回后局面一致")
	var after := var_to_str(m.pack().people)
	ok(before == after, "每个人的状态一致")
	if before != after:
		var x := before.split("\n")
		var y := after.split("\n")
		var k := 0
		for i in mini(x.size(), y.size()):
			if x[i] != y[i] and k < 6:
				k += 1
				print("   ", x[i], " ≠ ", y[i])
	ok(m.world_api.sites.size() == 2, "据点建筑 %d" % m.world_api.sites.size())
	var t := Time.get_ticks_usec()
	for i in 5: Main.write_save(f, m.pack())
	print("存一次 %.1f 毫秒" % ((Time.get_ticks_usec() - t) / 5000.0))
	for cut in [0, 5, 400, 9000]:
		var h := FileAccess.open(f, FileAccess.READ_WRITE)
		h.resize(cut)
		h.close()
		ok(not Main.best_save(f).is_empty(), "主档截断到%d字节，备份还能读" % cut)
	await run(60)
	ok(G.us().size() == 3, "读档后世界继续运转")
func siege() -> void:
	G.day = 6.0
	var lead: Person = G.people[G.facs["盐政司"]["首领"]]
	for x in G.people.values():
		if x.faction == "盐政司" and G.act(x.id) and x != lead and G.rng.randf() < 0.85: G.act(x.id).p.hurt("头", 200, 0)
	G.act(lead.id).p.hurt("头", 300, 0)
	ok(await run(60, func(): return lead.dead), "提举死了")
	for n in ["拆船队", "剥皮队", "营地"]:
		if m.director.squads.has(n): print("  ", n, " ", m.director.fit(n).size())
	m.director._town()
	ok(G.flags.get("攻城", 0.0) > 0.0, "拆船帮趁虚攻城")
	ok(await run(700, func(): return G.town_owner == "拆船帮"), "城破易主，现归" + G.town_owner)
	G.facs["盐政司"]["乱"] = 1.0
	ok(await run(1700, func(): return G.facs["盐政司"]["首领"] != lead.id), "有人接任")
	for l in G.history: print("记 ", l)
	for n in m.director.squads: print("  ", n, " ", m.director.squads[n].fac, " ", m.director.members(n).size())
func flood() -> void:
	G.flood.next = G.day + 0.02
	var low := 0
	ok(await run(300, func(): return Mover.water_y > G.flood.peak - 0.1), "水涨到%.1f" % Mover.water_y)
	var wet := G.actors.values().filter(func(x): return x.position.y < Mover.water_y - 1.0)
	print("  水下的人 ", wet.size(), wet.map(func(x): return x.p.role))
	ok(await run(1500, func(): return G.flood.state == "静"), "水退了 %.1f" % Mover.water_y)
	print("  盐蓬子加倍到 ", G.flags.get("潮盐"))
	ok(G.people.values().filter(func(x): return not x.dead).size() > 60, "世上还有%d人" % G.people.values().filter(func(x): return not x.dead).size())
	for l in G.history: print("记 ", l)
func big() -> void:
	var c := Vector3(-60, 0, 200)
	for i in 36:
		var x := m.director.soldier("盐政司", i % 3, World.on_ground(c + Vector3(i % 9 * 1.6, 0, i / 9 * 1.6)), "巡盐队")
		m.spawn(x)
		x = m.director.soldier("拆船帮", i % 3, World.on_ground(c + Vector3(i % 9 * 1.6, 0, 16 + i / 9 * 1.6)), "拆船队")
		m.spawn(x)
	print("总人数 ", G.actors.size())
	var ts: Array[float] = []
	for i in 900:
		var t := Time.get_ticks_usec()
		m.n += 1
		Actor.frame = m.n
		m.advance(0.033)
		m.fx.tick(0.033, 0.033)
		Nav.pump()
		ts.append((Time.get_ticks_usec() - t) / 1000.0)
		if i % 20 == 0: await get_tree().process_frame
	ts.sort()
	var s := 0.0
	for t in ts: s += t
	print("每步 平均%.2f 毫秒　九成五%.2f　最差%.2f" % [s / ts.size(), ts[int(ts.size() * 0.95)], ts[-1]])
	var near := Actor.near(c + Vector3(6, 0, 8), 40.0)
	print("倒下 ", near.filter(func(x): return x.p.down).size(), " 死 ", near.filter(func(x): return x.p.dead).size(), " 还站着 ", near.filter(func(x): return x.up()).size())
	ok(s / ts.size() < 8.0, "七十二人混战时的规则与寻路开销")
func loop() -> void:   # 不停存档，等着被外面强行杀掉
	var f := "user://save_强杀.sea"
	while true:
		G.money += 1
		Main.write_save(f, m.pack())
		await get_tree().process_frame
func after() -> void:
	var f := "user://save_强杀.sea"
	var d := Main.best_save(f)
	ok(not d.is_empty(), "强杀后能读档，盐票 %s，主档%s" % [d.get("g", {}).get("money"), "完好" if Main.read_save(f) else "损坏，用了备份"])
func full() -> void:   ## 十二人满员：走长路、混战、收拾伤员、存读档
	for i in 9: m.spawn(m.talker.join(24, ["砍刀", "长柄", "弩"][i % 3], "皮", "", "", Vector3(-104, 0, 74)))
	G.stock = {"口粮": 200, "绷带": 60}
	ok(G.us().size() == 12, "十二个人")
	var t := Vector3(150, 0, 84)
	for i in 12: a(i).brain.command({"k": "去", "pos": Nav.snap(World.on_ground(t + Vector3(i % 4 * 1.6, 0, i / 4 * 1.6))), "run": true})
	await run(200, func(): return G.us().all(func(p): return p.down or G.act(p.id).flat(t) < 12.0))
	var far := G.us().filter(func(p): return not p.down and G.act(p.id).flat(t) > 12.0)
	ok(far.is_empty(), "全队走到两百多米外，掉队 %d 人" % far.size())
	for i in 10: m.spawn(m.director.soldier("拆船帮", i % 3, World.on_ground(t + Vector3(-6 + i * 1.5, 0, 24)), "拆船队"))
	await run(150, func(): return not Actor.near(t, 60.0).any(func(x): return x.up() and x.p.faction == "拆船帮"))
	print("  打完：我方倒 %d 死 %d，敌方还站着 %d" % [G.us().filter(func(p): return p.down).size(), 12 - G.us().size(), Actor.near(t, 60.0).filter(func(x): return x.up() and x.p.faction == "拆船帮").size()])
	ok(not G.us().is_empty() and Actor.near(t, 60.0).filter(func(x): return x.up() and x.p.faction == "拆船帮").size() < 10, "十二对十打出结果")
	await run(120)
	var raw := G.us().filter(func(p): return p.will_die() and p.caged == "")
	ok(raw.is_empty() or G.us().all(func(p): return p.down), "两分钟后没有人会流血致死（%d 人）" % raw.size())
	for p in raw: print("  还在流血：", p.name, " ", p.bleed, " 绷带 ", G.count("绷带"), " 备注 ", p.note, " 倒 ", p.down, " 近处 ", Actor.near(p.pos, 45.0).filter(func(x): return x.mine() and x.up()).map(func(x): return x.p.note))
	var n := G.us().size()
	var f := "user://save_满员.sea"
	Main.write_save(f, m.pack())
	m.unpack(Main.best_save(f))
	ok(G.us().size() == n, "读档后还是 %d 人" % n)
	await run(20)
func _toll(more: Callable) -> void:
	var c := Vector3(238, 0, 196)
	for i in G.us().size(): tele(a(i), c + Vector3(i, 0, 0))
	for n in [["仓棚", 0, 0], ["灶房", 14, 0], ["帐篷", 0, 14], ["盐池", -14, 4]]:
		if m.world_api.check(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0) == "" or n[0] != "盐池": m.world_api.put(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0, true)
	G.store = {"口粮": 40}
	G.money = 900
	var t := 0
	while G.base.raid.is_empty() and t < 2000:
		t += 1
		m.director._base_raid()
	ok(G.base.raid.get("tier", -1) == 0, "最小一档 %s，注意 %.1f" % [G.base.raid, G.base.attention])
	ok(await run(700, func(): return G.base.raid.get("talk", "") == "等"), "走到跟前停下来开口，离据点 %d 米" % int(m.director.where("讨债队").distance_to(c)))
	ok(Actor.near(c, 60.0).all(func(x): return x.foe == null), "开口的时候谁也没动手")
	await run(20)
	ok(G.us().all(func(p): return p.blood > 95.0), "等回话的二十秒里没有人挨打")
	await more.call()
func toll() -> void:
	await _toll(func():
		var g := G.money
		var n: int = G.base.raid.pay
		m.director.parley_pay(n)
		ok(G.money == g - n and G.base.raid.is_empty(), "付了%d张，来袭了结" % n)
		await run(90)
		ok(m.director.where("讨债队").distance_to(Vector3(238, 0, 196)) > 60.0 or m.director.members("讨债队").is_empty(), "拿了钱就走了")
		ok(G.us().all(func(p): return p.blood > 95.0), "走的时候也没有动手"))
func toll_fight() -> void:
	await _toll(func():
		for i in 6: m.spawn(m.talker.join(30, "长柄", "皮", "", "", Vector3(238, 0, 196)))
		await run(1)
		ok(m.director.parley_half(), "我们人多，对方肯让一半")
		m.director.parley_break("谈崩")
		ok(await run(40, func(): return G.us().any(func(p): return G.act(p.id).foe != null)), "谈崩以后打起来")
		ok(await run(500, func(): return G.base.raid.is_empty()), "打出结果"))
func toll_wait() -> void:
	await _toll(func():
		m.unpack(str_to_var(var_to_str(m.pack())))
		ok(G.base.raid.get("talk", "") == "等", "谈到一半存档，读回来还在等回话")
		ok(await run(240, func(): return G.base.raid.get("talk", "") == ""), "拖着不回话，对方会动手"))
func crab() -> void:   ## 三个新手在蟹窝边上：自己不去招惹，被追就跑，不会白白送命
	var c: Actor
	for o in G.actors.values(): if o.p.race == "背船蟹": c = o
	for i in 3: tele(a(i), c.position + Vector3(19 + i, 0, 0))
	await run(6)
	ok(G.us().all(func(p): return G.act(p.id).foe != c or c.foe != null), "看见大蟹不会自己冲上去")
	for i in 3: tele(a(i), c.position + Vector3(10 + i, 0, 0))
	await run(90)
	ok(G.us().size() == 3 and G.us().filter(func(p): return p.down).size() <= 1, "被追以后跑开了，倒 %d 死 %d" % [G.us().filter(func(p): return p.down).size(), 3 - G.us().size()])
	ok(c.foe == null, "跑远以后大蟹不再追")
	for i in 9: m.spawn(m.talker.join(45, "长柄", "皮", "", "", c.position + Vector3(14, 0, i)))
	for p in G.us(): if not p.down: G.act(p.id).brain.command({"k": "打", "t": c.p.id})
	await run(200, func(): return not c.up())
	ok(not c.up(), "人手够了，下令去打还是能放倒")
func old() -> void:   ## 0.1.0 的旧存档：读得进来，人人有新长相，世界照常运转
	var d := Main.best_save("user://save_强杀.sea")
	ok(not d.is_empty(), "旧档读得出来")
	var bare := 0
	for x in d.people:
		var l: Dictionary = (d.people[x] if d.people is Dictionary else x).look
		if not l.has("f") and not l.is_empty(): bare += 1
	ok(bare > 0, "确实是旧档，%d 人没有新脸" % bare)
	m.unpack(d)
	ok(G.people.values().filter(func(p): return G.act(p.id) and not p.race in ["背船蟹", "盐虱"] and not (p.look.has("f") and p.look.beard is String)).is_empty(), "%d 人都补上了新长相" % G.people.size())
	var t := G.day
	await run(60)
	ok(G.day > t and not G.us().is_empty(), "读档后世界继续运转，我方 %d 人" % G.us().size())
