extends "res://tests/arc.gd"
## 不摆场面的连续试玩：只下玩家能下的命令。开局 → 扛货挣钱 → 走去找人谈、签约 → 买料 → 走到低处 → 自己盖自己产。参数：种子 开局 天数
var mark := {}
func log_(t: String) -> void:
	if mark.has(t): return
	mark[t] = G.day
	print("第%.2f天　" % G.day, t, "　盐票%d　人%d　口粮%d" % [G.money, G.us().size(), G.count("口粮")])
func up_() -> Array: return G.us().map(func(p): return G.act(p.id)).filter(func(x): return x.up() and x.st != Actor.S.CAGED)
func press(t: String) -> bool:   ## 点界面上文字含 t 的按钮
	for b in m.hud.root.find_children("*", "Button", true, false):
		if b.is_visible_in_tree() and not b.disabled and not b.is_queued_for_deletion() and t in b.text:
			b.pressed.emit()
			return true
	return false
func meet(role: String) -> Actor:   ## 走过去谈话
	var u := up_()
	if u.is_empty(): return null
	var c: Actor = u[0]
	var best: Actor
	for o in G.actors.values():
		if o.p.role == role and o.up() and not c.hates(o) and (best == null or c.flat(o.position) < c.flat(best.position)): best = o
	if best == null: return null
	c.brain.command({"k": "谈", "t": best.p.id})
	await run(150, func(): return m.hud.dlg != null or not c.up())
	return best if m.hud.dlg != null else null
func buy(i: String, n: int) -> void:   # 和买卖窗口同一套价钱
	for k in n:
		var c := G.price(i, true)
		if G.money < c + 50 or G.weight() > G.carry_cap() * 0.95: return
		G.money -= c
		G.add(i, 1)
func _ready() -> void:
	var g := OS.get_cmdline_user_args()
	Main.boot = {"seed": int(g[0]), "start": int(g[1]), "hud": true}
	m = Main.new()
	add_child(m)
	m.set_process(false)
	var end := G.day + float(g[2])
	var t0 := Time.get_ticks_msec()
	var site := Vector3(238, 0, 196)
	var want := ["仓棚", "帐篷", "卤井", "盐池", "苗圃", "灶房", "木桩", "织棚"]
	var idle := 0
	while G.day < end and not G.us().is_empty() and Time.get_ticks_msec() - t0 < int(g[3]) * 1000:
		m.hud.close_dialog()
		var u := up_()
		if u.is_empty():
			await run(20)
			idle += 1
			if idle > 5: log_("一度全员倒下或被关")
			continue
		if G.count("口粮") < G.us().size() * 3 and G.money > 90 and Region.in_town(u[0].position, 30.0):
			if await meet("货郎"):
				press("看看货")
				buy("口粮", G.us().size() * 3)
				m.hud.close()
				log_("买了口粮")
			await run(2)
			continue
		if not G.base.on:
			if G.us().size() < 5 and G.money > 330:
				var o := await meet("待雇")
				if o:
					var k := G.us().size()
					press("跟我们走吧")
					await run(1)
					press("走吧")
					if G.us().size() > k: log_("招到第%d个人" % G.us().size())
				await run(3)
				continue
			if G.us().size() >= 5 and G.money > 420 and G.count("木料") < 44:
				if await meet("货郎"):
					press("看看货")
					buy("木料", 48 - G.count("木料"))
					buy("粗布", 4)
					buy("废铁", maxi(0, 18 - G.count("废铁")))
					m.hud.close()
				await run(2)
				if G.count("木料") >= 30: log_("买齐了头一批木料")
				else: await run(30)
			if G.count("木料") >= 30:
				log_("出发去低处")
				for x in u: x.brain.command({"k": "去", "pos": Nav.snap(World.on_ground(site + Vector3(x.p.id % 3, 0, x.p.id % 4)))})
				await run(420, func(): return up_().all(func(x): return x.flat(site) < 25.0))
				if up_().any(func(x): return x.flat(site) < 30.0):
					log_("到了")
					_plan(site, want)
				continue
			var lazy := u.filter(func(x): return x.brain.order.is_empty() and x.p.can_walk())
			if lazy and G.clock() > 5.5 and G.clock() < 20.5:
				if await meet("工头"):
					press("短工")
					press("个人都去")
			await run(45)
		else:
			for p in G.us():
				p.jobs["采集"] = 3
				p.jobs["拆铁"] = 3
			await run(60)
			_plan(site, want)
			for b in m.world_api.sites: if b.done: log_("盖好了" + b.name)
			for i in ["盐", "海蓬子", "口粮"]: if int(G.store.get(i, 0)) > 0: log_("库里有了" + i)
			if G.base.raid.get("talk", "") == "等":
				log_("有人来讨钱")
				if G.money >= G.base.raid.pay: m.director.parley_pay(G.base.raid.pay)
	print("到第%.2f天　用时%d秒" % [G.day, (Time.get_ticks_msec() - t0) / 1000])
	for l in G.history: print("记 ", l)
	for p in G.us(): print(p.name, " ", int(p.blood), " ", p.note, " 饿%.1f " % p.hunger, "倒" if p.down else "", p.caged, " 力%d 劳%d 攻%d" % [p.skill["力量"], p.skill["劳作"], p.skill["攻击"]])
	print("盐票 ", G.money, " 随身 ", G.stock, " 库 ", G.store)
	get_tree().quit()
func _plan(c: Vector3, want: Array) -> void:   # 手里的料够盖哪样就放哪样，一次一样
	if m.world_api.sites.any(func(b): return not b.done): return
	for n in want:
		if m.world_api.sites.any(func(b): return b.name == n) or not m.world_api.can_pay(n): continue
		for r in range(4, 50, 3):
			for k in 14:
				var q := World.on_ground(c + Vector3(cos(k * TAU / 14), 0, sin(k * TAU / 14)) * r)
				if m.world_api.check(n, q, 0.0) == "" and not m.world_api.sites.any(func(b): return b.pos.distance_to(q) < 9.5):
					m.world_api.put(n, q, 0.0)
					return
