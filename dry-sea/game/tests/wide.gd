extends Node
## 大世界的规则测试：人数、店家、远处推演、赶路、收监、新旧存档。参数：都 / 走 / 推 / 档
var bad := 0
func ok(c: bool, t: String) -> void:
	print("图 ", "通过 " if c else "失败 ", t)
	if not c: bad += 1
func _ready() -> void:
	var what: String = OS.get_cmdline_user_args()[0]
	Main.boot = {"start": 1, "seed": 7}
	var m: Main = load("res://core/main.gd").new()
	add_child(m)
	await get_tree().process_frame
	match what:
		"都": _all(m)
		"门": await _doors(m)
		"走": await _walk(m)
		"推": _far(m)
		"档": await _save(m)
		"捉": await _taken(m)
	print("图 完 失败", bad)
	get_tree().quit()
func _all(m: Main) -> void:
	print("图 总人数 ", G.people.size(), " 在场 ", G.actors.size(), " 队伍 ", m.director.squads.size())
	for n in Realm.KEEPER: ok(Region.found(n).size() > 0 and G.people.values().any(func(x): return x.work == n), "店家 " + n) if not (Region.found(n).size() > 0 and G.people.values().any(func(x): return x.work == n)) else null
	for n in Region.places:
		var p: Dictionary = Region.places[n]
		if not Realm.TOWN.has(n): ok(false, "没有介绍 " + n)
		if World.height(p.pos.x, p.pos.z) < 1.8: print("图 低地 ", n, " ", World.height(p.pos.x, p.pos.z))
	for f in Realm.FACS: ok(G.facs.has(f) and G.people.has(G.facs[f]["首领"]) or f == "流匪", "首领 " + f) if not (G.people.has(G.facs[f]["首领"]) or f == "流匪") else null
	var low := 0
	for x in G.people.values():
		if Nav.ready(x.pos): continue
		for s in Region.solids_near(x.pos, 30.0):
			var l: Vector3 = (x.pos - s[0]).rotated(Vector3.UP, -s[1])
			if absf(l.x) < s[2] and absf(l.z) < s[3] and s[4] > 1.0 and x.work == "" and low < 6:
				low += 1
				print("图 站进墙里 ", x.name, x.faction, x.squad, x.pos)
				break
	G.market = "白仓"; var a := G.price("盐", true); G.market = "草棚"; var b := G.price("盐", false); ok(b > a, "白仓买盐 %d，草棚卖盐 %d" % [a, b])
	for i in 20: Realm.sold("草棚", "盐")
	ok(G.price("盐", false) < b, "卖多了会跌价 %d" % G.price("盐", false))
func _walk(m: Main) -> void:
	var av := OS.get_cmdline_user_args(); var to: String = av[1] if av.size() > 1 else "十字埠"
	if av.size() > 2: m.cam.follow = null
	if av.size() > 2: for p in G.us(): G.act(p.id).position = Nav.snap(World.on_ground(Region.places[av[2]].pos + Vector3(p.id % 3 * 2, 0, 12)))
	if av.size() > 2: m.cam.target = G.act(G.us()[0].id).position; m.arrive()
	print("图 去", to)   # 从横舟走去十字埠
	var x: Actor = G.act(G.us()[0].id)
	var g := Nav.snap(World.on_ground(Region.places[to].pos + Vector3(8, 0, 8)))
	for p in G.us(): p.hunger = -9.0; G.act(p.id).brain.command({"k": "去", "pos": g, "run": true})
	m.cam.follow = x
	var t := Time.get_ticks_msec(); var s := 0.0; var worst := 0; var last := x.position; var still := 0.0
	while Time.get_ticks_msec() - t < 75000 and x.flat(g) > 20.0:
		var t1 := Time.get_ticks_msec()
		m.cam.target = x.position; G.speed = 8.0; G.paused = false
		for p in G.us(): for q in p.hp: p.hp[q] = 100.0
		m._process(0.05); s += 0.4
		worst = maxi(worst, Time.get_ticks_msec() - t1)
		if x.position.distance_to(last) < 0.05: still += 0.4
		last = x.position
		if still > 60.0 and fmod(still, 40.0) < 0.4 and still < 400.0:
			var c := Nav.tile(x.position); var l := []
			for j in range(-1, 2): for i in range(-1, 2): var k: Vector2i = c + Vector2i(i, j); l.append([Nav.regions.has(k), NavigationServer3D.region_get_iteration_id(Nav.regions[k]) if Nav.regions.has(k) else -1, NavigationServer3D.region_get_connections_count(Nav.regions[k]) if Nav.regions.has(k) else -1])
			print("图 停 ", x.position, " 块 ", c, " 步 ", NavigationServer3D.map_get_iteration_id(Nav.map), " 排 ", Nav.pending.size(), " 忙 ", Nav.busy.size(), " 动 ", x.moving, " via ", x.via.size(), " path ", x.path.size(), " n_wait ", x.n_wait, " 中央 ", Nav.core, " 队 ", Mover.queue.size(), " ", l)
		if G.us().size() > 0 and int(s) % 120 == 0 and fmod(s, 120.0) < 0.4: print("图 ", int(s), "秒 剩 ", int(x.flat(g)), " ", x.p.note, " 在场 ", G.actors.size(), " 块 ", Nav.regions.size())
		await get_tree().process_frame
	ok(x.flat(g) <= 20.0, "走到%s，游戏内 %d 秒，停住 %d 秒，最慢一步 %d 毫秒" % [to, int(s), int(still), worst])
	ok(G.flags.has("见过_" + to), "记下了" + to)
	print("图 卡 ", Mover.stuck_total, " 弃 ", Mover.gave_up, " 位置 ", x.position)
func _far(m: Main) -> void:   # 推演五天
	var n0 := G.people.values().filter(func(x): return not x.dead).size(); var t := Time.get_ticks_msec(); var pos := {}
	for q in m.director.squads: pos[q] = m.director.where(q)
	var moved := {}
	for h in int(5 * 24 * 60):
		G.day += 1.0 / 1440.0; m.far.tick(1.0); m.director.tick(1.0)
		if h % 60 == 0: for q in pos: if m.director.squads.has(q) and m.director.where(q).distance_to(pos[q]) > 60.0 and m.director.where(q).x < 9000: moved[q] = true
		if Time.get_ticks_msec() - t > 50000: print("图 太慢 ", h); break
	print("图 推演用时 ", Time.get_ticks_msec() - t, "，活着 ", n0, " -> ", G.people.values().filter(func(x): return not x.dead).size()); print("图 出过门 ", moved.keys())
	for f in G.facs: print("图 ", f, " ", G.people.values().filter(func(x): return x.faction == f and not x.dead).size(), " 后备 ", G.facs[f]["人手"])
	for l in G.history.slice(-14): print("图 事 ", l)
	for l in G.log_lines.filter(func(q): return "过路人" in q[1]).slice(-5): print("图 闻 ", l[1])
func _save(m: Main) -> void:
	var n := G.people.size(); G.flags["见过_白仓"] = true
	var x: Actor = G.act(G.us()[0].id); x.position = World.on_ground(Region.places["贝村"].pos); m.cam.target = x.position; m.arrive(); var near := G.actors.size()
	ok(near > 10, "贝村现身 %d 人" % near); ok(m.save_game("测"), "存档"); ok(m.load_game("测"), "读档"); ok(G.people.size() == n, "人数不变 %d" % G.people.size()); ok(G.actors.size() > 10, "读回后在场 %d" % G.actors.size()); ok(G.flags.has("见过_白仓"), "地图记录还在")
	# 旧档：去掉新势力的人、队伍和标记
	var d := m.pack(); d.g.flags = {}; for f in Realm.FACS: d.g.facs.erase(f)
	d.people = d.people.filter(func(q): return q.faction in ["我们", "平民", "盐政司", "拆船帮", "沿岸行", "虱", "兽"] and q.home.length() < 900.0); for k in d.squads.keys(): if d.squads[k].get("out", false): d.squads.erase(k)
	d.nodes = d.nodes.slice(0, 40); m.unpack(d); await get_tree().process_frame
	ok(G.facs.has("礁盟") and G.people.size() > n * 0.9, "旧档补上新世界，人数 %d" % G.people.size()); ok(G.act(G.us()[0].id) != null, "自己人都在场")
func _taken(m: Main) -> void:
	var x: Actor = G.act(G.us()[0].id); x.p.hp["胸"] = -30.0; x.p.check(); x.collapse(); var by := m.director.soldier("押工社", 0, x.position, "", "兵"); var b := m.spawn(by); seed(3)
	for i in 30:
		x.brain.robbed = false; m.aftermath(b, x)
		if x.p.caged != "": break
	ok(x.p.caged != "", "被带走 " + x.p.caged); var f0: float = x.p.skill["力量"]; x.p.captive_days = 4.96; m.cam.target = x.position; m.arrive()
	for i in 400: m.advance(0.3); G.day += 0.0125; if i % 40 == 0: await get_tree().process_frame
	ok(x.p.caged == "", "五天后放出来 " + x.p.note); ok(x.p.skill["力量"] > f0, "力量 %.1f -> %.1f" % [f0, x.p.skill["力量"]])

func _doors(m: Main) -> void:   # 各处的店家、床和牢房都走得到
	Nav.heart(false); var shut := []; var n := 0
	var av := OS.get_cmdline_user_args(); var i := -1
	for pn in Region.places:
		var p: Dictionary = Region.places[pn]
		if p.pos.length() < 800.0: continue
		i += 1
		if i % 3 != int(av[1]): continue
		for c0 in Nav.used: Nav.used[c0] = -999.0
		Nav.trim(); var t1 := Time.get_ticks_msec()
		m.cam.target = p.pos; Nav.hurry(p.pos, 3 if p.r > 90.0 else 2); var c := Nav.snap(World.on_ground(p.pos + Vector3(0, 0, p.r + 25.0)))
		var k := 0
		for x in G.people.values():
			if Far.flat(x.home, p.pos) > p.r + 40.0 or x.faction == "兽": continue
			n += 1; k += 1
			var g := Nav.snap(x.home); var q := Nav.path(c, g)
			if q.is_empty() or q[-1].distance_to(g) > 2.0 or Far.flat(g, x.home) > 3.0: shut.append([pn, x.name, x.work, x.home.round(), snappedf(Far.flat(g, x.home), .1)])
		print("图 ", pn, " 人 ", k, " 用时 ", Time.get_ticks_msec() - t1)
		await get_tree().process_frame
	for l in shut: print("图 走不到 ", l)
	ok(shut.is_empty(), "%d 个人的位置都走得到" % n)
