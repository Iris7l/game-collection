class_name Api extends Node
## 场景里能用的东西：床位、牢笼、活计、资源点、据点建筑。
var defs: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/builds.json"))
var nodes: Array = []   ## 资源点 {kind, pos, left, max, node}
var sites: Array = []   ## 据点建筑 {name, pos, rot, done, hp, node, e, prog}
var targets := {"口粮": 40, "绷带": 20, "盐": 60, "卤水": 24, "海蓬子": 30, "纤维": 18, "粗布": 12, "铁锭": 12}
var forge := 0   ## 铁匠铺在打什么
var tower_t := 0.0
var npc_beds: Array = []

func scan() -> void:
	nodes.clear()
	npc_beds.clear()
	for e in Region.placed:
		if e.kit in ["废铁堆", "海蓬子丛", "黑豆矿", "硫堆", "旧货箱"]:
			var m: int = {"废铁堆": 40, "海蓬子丛": 18, "黑豆矿": 60, "硫堆": 30, "旧货箱": 3}[e.kit]
			nodes.append({"kind": e.kit, "pos": e.pos, "left": m, "max": m, "node": e.node})
func label_at(q: Vector3) -> Dictionary:
	for e in Region.placed:
		if e.size[0] <= 0.0 and not e.kit == "牢笼": continue
		var l: Vector3 = q - e.pos
		l = l.rotated(Vector3.UP, -e.rot)
		if absf(l.x) < maxf(e.size[0], 2.4) * 0.5 and absf(l.z) < maxf(e.size[1], 2.4) * 0.5: return e
	return {}
func spots(kit_label: String, type: String) -> Array:
	var o := []
	for e in Region.found(kit_label):
		for s in e.spots:
			if s.type == type: o.append(s)
	return o
func near_base(q: Vector3, r := 70.0) -> bool: return G.base.on and Vector2(q.x - G.base.pos.x, q.z - G.base.pos.z).length() < r

## 能躺的地方：先看自己的据点，再看付过钱的旅店和医馆
func free_bed(q: Vector3, r: float) -> Variant:
	var best
	var bd := r
	for b in sites:
		if not b.done or b.name in ["牢笼"]: continue
		for s in b.e.spots:
			if s.type == "bed" and s.user == null:
				var d: float = s.pos.distance_to(q) - (15.0 if b.name == "医棚" else 0.0)
				if d < bd:
					bd = d
					best = s
	if best: return best
	for e in Region.placed:
		if not (e.kit.ends_with("旅店") or e.kit.ends_with("医馆")) or Far.flat(e.pos, q) > r + 20.0: continue
		if G.money < 12 or G.facs["平民"]["友"]["我们"] < -40.0: continue
		var l: String = e.label
		for s in e.spots:
			if s.type != "bed": continue
			if s.user == null:
				var d: float = s.pos.distance_to(q)
				if d < bd:
					bd = d
					best = s
					s["pay"] = l
	return best
func cell_for(a: Actor) -> Variant:
	var o: Actor = a.carrying
	if o == null: return null
	if o.mine() and o.p.wanted.get(a.p.faction, 0.0) < 1.0 and a.p.faction == G.town_owner:
		for s in spots("白布医馆", "bed"):
			if s.user == null: return s
		return null
	var l: Array = []
	if not a.mine(): return Realm.jail(a.p.faction, a.position)
	else:
		for b in sites:
			if b.name == "牢笼" and b.done: l.append_array(b.e.spots)
	l = l.filter(func(s): return s.type == "cage" and s.user == null)
	return l[0] if l else null

# —— 活计 ——
func recipes(b: Dictionary) -> Array:
	var d: Dictionary = defs[b.name]
	var o := [{"入": d.get("入", {}), "出": d["出"], "时": d["时"]}]
	o.append_array(d.get("另", []))
	return o
func pick_recipe(b: Dictionary) -> Dictionary:
	var rs := recipes(b)
	if b.name == "铁匠铺": rs = [rs[clampi(forge, 0, rs.size() - 1)]]
	elif b.name == "织棚" and G.count("绷带") < targets["绷带"]: rs.reverse()
	for r in rs:
		var ok := true
		for i in r["入"]:
			if G.count(i) < r["入"][i]: ok = false
		for i in r["出"]:
			if targets.has(i) and G.count(i) >= targets[i]: ok = false
		if ok: return r
	return {}
func find_job(a: Actor, n: String) -> Variant:
	match n:
		"建造":
			for b in sites:
				if b.done or b.pos.distance_to(a.position) > 120.0: continue
				if not b.paid:
					if not can_pay(b.name): continue
					for i in defs[b.name]["料"]: G.take(i, defs[b.name]["料"][i])
					b.paid = true
				var q := Nav.snap(b.pos + (a.position - b.pos).normalized() * (maxf(b.e.size[0], b.e.size[1]) * 0.5 + 1.2))
				return {"k": "建", "say": "搭建%s" % b.name, "pos": q, "near": 1.6, "rot": atan2(b.pos.x - q.x, b.pos.z - q.z), "anim": "TreeChopping_Loop", "tool": "重锤", "tick": func(x: Actor, dt: float) -> void: _build(x, b, dt)}
		"搬运":
			if not near_base(a.position, 90.0): return null
			for i in G.stock.keys():
				if not G.items[i]["类"] in ["食", "药"] or G.stock[i] > 12:
					var q := store_pos()
					return {"k": "搬", "say": "把%s入库" % i, "pos": Nav.snap(q), "near": 2.5, "need": 2.0, "anim": "PickUp_Table", "done": func(_x: Actor) -> void:
						var c := int(G.stock.get(i, 0))
						if G.items[i]["类"] in ["食", "药"]:
							c = maxi(0, c - 12)
						if c > 0:
							G.add(i, -c)
							G.add(i, c, true)
					}
		"拆铁", "采集":
			var kd := "废铁堆" if n == "拆铁" else "海蓬子丛"
			var goods := "废铁" if n == "拆铁" else "海蓬子"
			if G.weight() > G.carry_cap() * 0.95 or G.count(goods) >= 120: return null
			var best: Dictionary = {}
			var bd := 110.0 if near_base(a.position, 120.0) else 45.0
			for t in nodes:
				if t.left > 0 and t.pos.distance_to(a.position) < bd and not foe_ground(t.pos):
					bd = t.pos.distance_to(a.position)
					best = t
			return gather(a, best) if best else null
		"操练":
			for b in sites:
				if b.name == "木桩" and b.done and b.pos.distance_to(a.position) < 120.0:
					for s in b.e.spots:
						if s.user == null and a.p.skill["攻击"] < Rules.B["成长"]["木桩上限"]:
							return {"k": "练", "say": "对着木桩练手", "spot": s, "pos": s.pos, "rot": s.rot, "anim": "Sword_Regular_Combo", "need": 40.0, "tick": func(x: Actor, dt: float) -> void:
								if x.p.skill["攻击"] < 10.0:
									x.p.learn("攻击", dt * 0.012)
									x.p.learn("防御", dt * 0.008)
							}
		_:
			for b in sites:
				var d: Dictionary = defs[b.name]
				if not b.done or d.get("job", "") != n or b.pos.distance_to(a.position) > 140.0 or b.pos.y < Mover.water_y - 0.1: continue
				var r := pick_recipe(b)
				if r.is_empty(): continue
				for s in b.e.spots:
					if s.user != null or not s.type in ["work", "cook", "smith"]: continue
					var sk: String = {"锻造": "锻造", "种植": "耕作"}.get(n, "劳作")
					var an: String = {"打卤": "Push_Loop", "晒盐": "Farm_Harvest", "种植": "Farm_Watering", "烹煮": "Interact", "织布": "Interact", "冶炼": "TreeChopping_Loop", "锻造": "TreeChopping_Loop"}[n]
					return {"k": "产", "say": {"打卤": "打卤水", "晒盐": "晒盐", "种植": "照料苗圃", "烹煮": "做口粮", "织布": "织布", "冶炼": "看炉子", "锻造": "打铁"}[n], "spot": s, "pos": s.pos, "rot": s.rot, "anim": an, "tool": "重锤" if n in ["锻造", "冶炼"] else "", "need": r["时"] / (0.8 + a.p.skill[sk] * 0.012), "done": func(x: Actor) -> void:
						for i in r["入"]:
							if not G.take(i, r["入"][i]): return
						for i in r["出"]: G.add(i, r["出"][i] * (2 if n == "晒盐" and G.flags.get("潮盐", 0.0) > G.day else 1), true)
						x.p.learn(sk, Rules.gain(x.p.skill[sk], x.p.skill[sk] + 5.0, 0.12))
						x.p.learn("力量", 0.004)
					}
	return null
func foe_ground(q: Vector3) -> bool:
	for o in Actor.near(q, 32.0): if o.p.race == "背船蟹" and o.up(): return true
	var pl := Region.place_at(q, 15.0)
	return pl.get("fac", "") in ["拆船帮", "流匪", "押工社"] and G.rel(G.US, pl.fac) < 0.0
const YIELD := {"废铁堆": ["拆废铁", "废铁", 2, "木料", "TreeChopping_Loop", "镐", 9.0, 2.4], "海蓬子丛": ["采海蓬子", "海蓬子", 3, "纤维", "Farm_Harvest", "", 6.0, 0.8], "黑豆矿": ["敲黑豆", "黑豆", 2, "", "TreeChopping_Loop", "镐", 10.0, 2.2], "硫堆": ["挖硫块", "硫块", 2, "", "TreeChopping_Loop", "镐", 8.0, 2.0], "旧货箱": ["翻旧货箱", "", 0, "", "Interact", "", 7.0, 1.6]}
func gather(_a: Actor, t: Dictionary) -> Dictionary:
	var y: Array = YIELD[t.kind]
	var ang := G.rng.randf() * TAU
	var q := Nav.snap(t.pos + Vector3(sin(ang), 0, cos(ang)) * y[7])
	return {"k": "采", "say": y[0], "node": t, "pos": q, "near": 1.0, "rot": atan2(t.pos.x - q.x, t.pos.z - q.z), "anim": y[4], "tool": y[5], "need": y[6], "done": func(x: Actor) -> void:
		if t.left <= 0: return
		t.left -= 1
		if t.kind == "旧货箱": _crate(x)
		else:
			G.add(y[1], y[2])
			if y[3] != "" and G.rng.randf() < 0.45: G.add(y[3], 1)
		x.p.learn("劳作", Rules.gain(x.p.skill["劳作"], x.p.skill["劳作"] + 5.0, 0.10))
		x.p.learn("力量", 0.012)
		t.node.scale = Vector3.ONE * lerpf(0.45 if t.kind != "旧货箱" else 1.0, 1.0, float(t.left) / t.max)
	}
## 沙里埋着的旧货箱：离横舟越远，里面的东西越好
func _crate(x: Actor) -> void:
	var far := clampf(x.position.length() / 3600.0, 0.0, 1.0)
	var k := G.rng.randf() + far * 0.25
	var got := ""
	if k > 1.12: got = ["铁制义肢", "板甲", "弩"][G.rng.randi() % 3]
	elif k > 0.92: got = ["甲片衣", "长柄", "重锤", "木制义肢"][G.rng.randi() % 4]
	elif k > 0.74: got = ["皮甲", "砍刀", "短刃"][G.rng.randi() % 3]
	if got != "":
		G.add(got, 1)
		G.say("%s从旧货箱里翻出一件%s。" % [x.p.name, got], "财", x.p.id)
		return
	var i: String = ["粗布", "铁锭", "灯胶", "绷带", "药膏", "木料", "毛毡"][G.rng.randi() % 7]
	var n := G.rng.randi_range(2, 4)
	G.add(i, n)
	G.say("%s从旧货箱里翻出%s，还能用。" % [x.p.name, i], "财", x.p.id)
func store_pos() -> Vector3:
	for b in sites:
		if b.done and b.name == "仓棚": return b.e.spots.filter(func(s): return s.type == "store")[0].pos
	return G.base.pos
func can_pay(n: String) -> bool:
	for i in defs[n]["料"]:
		if G.count(i) < defs[n]["料"][i]: return false
	return true

# —— 建造 ——
func kit_of(n: String) -> String: return defs[n].get("kit", n)
func check(n: String, q: Vector3, rot: float) -> String:
	if Region.kit.is_empty(): return ""
	if Region.in_town(q, 55.0): return "离横舟城太近，盐政司不许私搭"
	var pl := Region.place_at(q, 40.0)
	if pl and pl.name != "横舟": return "离%s太近了" % pl.name
	if maxf(absf(q.x), absf(q.z)) > World.EDGE - 60.0: return "这里太偏了"
	if G.base.on and not near_base(q, 75.0): return "离据点太远"
	var r := foot(n)
	var lo := 99.0
	var hi := -99.0
	for i in 9:
		var o := Vector3((i % 3 - 1) * r.x, 0, (i / 3 - 1) * r.y).rotated(Vector3.UP, rot) + q
		var y := World.height(o.x, o.z)
		lo = minf(lo, y)
		hi = maxf(hi, y)
	if hi - lo > (1.6 if n == "围墙" else 0.9): return "地面不平"
	if lo < Mover.water_y + 0.2: return "泡在水里"
	if defs[n].get("低", false) and hi > 2.2: return "地势太高，打不出卤水"
	for s in Region.solids_near(q, 45.0) + Wilds.solids_at(q):
		if Vector2(s[0].x - q.x, s[0].z - q.z).length() > r.length() + s[2] + s[3]: continue
		var l: Vector3 = (s[0] - q).rotated(Vector3.UP, -rot)
		if absf(l.x) < r.x + s[2] * 0.7 - 0.15 and absf(l.z) < r.y + s[3] * 0.7 - 0.15 and s[2] < 20.0 and not (n == "围墙" and s[3] < 0.4): return "这里已经有东西了"
	return ""
func foot(n: String) -> Vector2:
	var k: Dictionary = Region.kit[kit_of(n)]
	if k.size[0] > 0.0: return Vector2(k.size[0], k.size[1]) * 0.5
	var r := Vector2(0.8, 0.8)
	for b in k.boxes:
		r.x = maxf(r.x, absf(b[0]) + b[3] * 0.5)
		r.y = maxf(r.y, absf(b[1]) + b[4] * 0.5)
	return r if n != "盐池" else Vector2(4.4, 3.2)
func put(n: String, q: Vector3, rot: float, done := false, data := {}) -> Dictionary:
	var e := Region.place(World.inst, kit_of(n), q.x, q.z, rad_to_deg(rot), "", INF, true)
	var b := {"name": n, "pos": e.pos, "rot": rot, "done": done, "hp": 100.0, "node": e.node, "e": e, "prog": 0.0, "paid": done}
	b.merge(data, true)
	b.node = e.node
	b.e = e
	b.pos = e.pos
	sites.append(b)
	if not G.base.on:
		G.base.on = true
		G.base.pos = e.pos
		if not done: 
			G.chronicle("我们在这里立了第一根桩。")
			if G.actors.values().any(func(o): return o.p.race == "背船蟹" and o.up() and o.p.home.distance_to(e.pos) < 130.0): G.say("这附近有背船蟹的窝。它平时不会过来，但外出采集的人要绕着走。", "危")
	if b.done: _finish(b, true)
	else:
		for s in e.solids: Region.drop_solid(s)
		_ghost(e.node, 0.15 + b.prog * 0.85)
	return b
func _ghost(n: Node3D, k: float) -> void: n.scale = Vector3(1, clampf(k, 0.12, 1.0), 1)
func _build(x: Actor, b: Dictionary, dt: float) -> void:
	if b.done:
		x.brain.drop()
		return
	b.prog += dt * (0.8 + x.p.skill["建造"] * 0.02) / defs[b.name]["工"]
	x.p.learn("建造", dt * 0.012 * pow(1.0 - x.p.skill["建造"] / 100.0, 1.5))
	_ghost(b.node, 0.15 + b.prog * 0.85)
	if b.prog >= 1.0:
		_finish(b)
		x.brain.drop()
		G.say("%s搭好了。" % b.name)
func _finish(b: Dictionary, quiet := false) -> void:
	b.done = true
	b.prog = 1.0
	b.node.scale = Vector3.ONE
	for s in b.e.solids:
		Region.drop_solid(s)
		Region.add_solid(s)
	Nav.dirty(b.pos, 6.0)
	Wilds.kept.clear()
	G.root.wilds.redo(b.pos)
	G.root.add_lights(b.e)
	if not quiet: G.root.sound("建", b.pos)
func demolish(b: Dictionary, refund := true) -> void:
	for s in b.e.spots:
		if s.user and is_instance_valid(s.user): s.user.brain.drop()
	for s in b.e.solids: Region.drop_solid(s)
	Region.forget(b.e)
	G.root.drop_lights(b.e)
	b.node.queue_free()
	sites.erase(b)
	Nav.dirty(b.pos, 6.0)
	if refund and b.paid:
		for i in defs[b.name]["料"]: G.add(i, int(defs[b.name]["料"][i] * 0.5), true)
	if sites.is_empty(): G.base.on = false
func dump() -> Array: return sites.map(func(b): return {"name": b.name, "pos": b.pos, "rot": b.rot, "done": b.done, "hp": b.hp, "prog": b.prog, "paid": b.paid})

func tick(dt: float) -> void:   # 弩塔
	tower_t -= dt
	if tower_t > 0.0: return
	tower_t = 3.2
	for b in sites:
		if b.name != "弩塔" or not b.done: continue
		var best: Actor
		var bd := 38.0
		for o in Actor.near(b.pos, 38.0):
			if o.up() and not o.mine() and not (o.p.squad == "讨债队" and G.base.raid.get("talk", "") != "") and (G.rel(G.US, o.p.faction) <= -40.0 or not o.brain.grudge.is_empty() and o.foe and o.foe.mine()):
				var d := o.flat(b.pos)
				if d < bd:
					bd = d
					best = o
		if best: G.root.tower_shot(b.pos + Vector3(0, 8, 0), best)
