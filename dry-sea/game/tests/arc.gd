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
	Main.boot = {"seed": 7, "start": 1}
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
	await run(900)
	for i in ["盐", "口粮", "砍刀", "铁锭", "粗布", "绷带", "纤维"]: ok(int(G.store.get(i, 0)) > 0, "产出 %s %d" % [i, int(G.store.get(i, 0))])
func raid() -> void:
	var c := Vector3(238, 0, 196)
	for i in G.us().size(): tele(a(i), c + Vector3(i, 0, 0))
	for i in 6: m.spawn(m.talker.join(26, "长柄", "皮", "", "", c))
	for n in [["仓棚", 0, 0], ["灶房", 14, 0], ["帐篷", 0, 14], ["冶炉", -14, 4]]: m.world_api.put(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0, true)
	G.store = {"盐": 200, "铁锭": 30, "口粮": 60}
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
