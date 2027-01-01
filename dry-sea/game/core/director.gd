class_name Director extends Node
## 世界自己运转的部分：人从哪里来、队伍往哪里去、卤井归谁、城会不会易主、回潮什么时候到。
const SUR := ["周", "秦", "陆", "韩", "陶", "石", "乔", "冯", "罗", "姜", "贺", "孟", "邵", "汤", "崔", "段", "雷", "龚", "万", "葛", "裴", "祝", "宋", "丁", "岑", "鲁"]
const GM := ["大有", "长顺", "望川", "守田", "伯年", "三省", "怀安", "铁生", "归舟", "延平", "石头", "少棠", "老七", "春山", "阿满", "知远", "常青", "水根", "满仓", "景明"]
const GF := ["秋娘", "素云", "阿盐", "桂枝", "小禾", "青萝", "月桥", "映雪", "春燕", "阿珠", "玉芹", "晚晴", "巧云", "银环", "若兰", "九妹", "春桃", "阿苇"]
var squads := {}   ## 名字 -> {fac, goal, home, mode, say, t, lost, size}
var hour := -1
var today := 0
var raid_t := 0.0

## 横舟一带的人。攻守、粮草和补员都只算这一片的
static func near(x: Person) -> bool: return x.home.length() < 1100.0
func name_for(sex: String) -> String:
	for _i in 60:
		var n: String = SUR[G.rng.randi() % SUR.size()] + (GM if sex == "男" else GF)[G.rng.randi() % (GM.size() if sex == "男" else GF.size())]
		if not G.people.values().any(func(q): return q.name == n):
			return n
	return "无名氏"
func make(fac: String, role: String, lv: float, wp: String, ar: String, at: Vector3, sq := "", nm := "", sex := "") -> Person:
	var x := Person.make(lv, G.rng, wp, ar)
	x.sex = sex if sex != "" else ("女" if G.rng.randf() < 0.42 else "男")
	x.name = nm if nm != "" else name_for(x.sex)
	x.faction = fac
	x.role = role
	x.squad = sq
	x.home = at
	if fac == "平民" and G.rng.randf() < 0.14: x.race = "礁裔" if G.rng.randf() < 0.6 else "渊民"
	x.pos = Nav.snap(World.on_ground(at + Vector3(G.rng.randf_range(-3, 3), 0, G.rng.randf_range(-3, 3))))
	x.money = G.rng.randi_range(5, 40)
	G.people[x.id] = x
	return x
func soldier(fac: String, kind: int, at: Vector3, sq: String, role := "兵") -> Person:
	var x: Person
	if fac == "盐政司":
		x = [func(): return make(fac, role, 24, "砍刀", "布", at, sq), func(): return make(fac, role, 33, "长柄", "甲片", at, sq), func(): return make(fac, role, 29, "弩", "皮", at, sq)][kind % 3].call()
		x.skill["医术"] = 12.0
	elif Realm.ARMS.has(fac):
		var t: Array = Realm.ARMS[fac][kind % Realm.ARMS[fac].size()]
		x = make(fac, role, t[0], t[1], t[2], at, sq)
	else:
		x = [func(): return make(fac, role, 16, "短刃", "布", at, sq), func(): return make(fac, role, 25, "重锤", "皮", at, sq), func(): return make(fac, role, 28, "长柄", "皮", at, sq)][kind % 3].call()
	return x
func squad(n: String, fac: String, home: Vector3, size: int, mode := "守") -> void:
	squads[n] = {"fac": fac, "home": home, "goal": null, "mode": mode, "say": "", "t": 0.0, "lost": 0, "size": size}
func members(n: String) -> Array: return G.people.values().filter(func(x): return x.squad == n and not x.dead)
func fit(n: String) -> Array: return members(n).filter(func(x): return not x.down and x.caged == "" and x.health() > 0.4)

func populate() -> void:
	var w: Api = G.root.world_api
	var off := Vector3(-128, 0, -46)
	var c := make("盐政司", "提举", 46, "砍刀", "板甲", w.spots("盐政司官署", "keeper")[0].pos, "官署", "陆怀舟", "男")
	c.leader = true
	G.facs["盐政司"]["首领"] = c.id
	squad("官署", "盐政司", off, 3)
	for i in 2: soldier("盐政司", 1, off, "官署", "守卫")
	for g in [["东门", Region.GATES[0]], ["西门", Region.GATES[1]]]:
		squad(g[0], "盐政司", g[1], 3)
		for i in 3: soldier("盐政司", i, g[1] + (Region.SQUARE - g[1]).normalized() * 7.0, g[0], "守卫")
	squad("牢房", "盐政司", w.spots("盐政司牢房", "keeper")[0].pos, 2)
	for i in 2: soldier("盐政司", i, squads["牢房"].home, "牢房", "守卫")
	squad("巡盐队", "盐政司", Region.SQUARE + Vector3(14, 0, 14), 6, "巡")
	for i in 6: soldier("盐政司", [1, 0, 2, 0, 1, 2][i], squads["巡盐队"].home, "巡盐队")
	squad("拆船队", "拆船帮", Region.CAMP + Vector3(-6, 0, 12), 7, "劫")
	for i in 7: soldier("拆船帮", i, squads["拆船队"].home, "拆船队", "匪")
	squad("剥皮队", "拆船帮", Region.CAMP + Vector3(16, 0, 4), 5, "劫")
	for i in 5: soldier("拆船帮", i + 1, squads["剥皮队"].home, "剥皮队", "匪")
	squad("营地", "拆船帮", Region.CAMP, 8)
	for i in 8: soldier("拆船帮", i, Region.CAMP + Vector3(sin(i) * 12, 0, cos(i) * 12), "营地", "匪")
	var b := make("拆船帮", "头目", 48, "重锤", "甲片", w.spots("疤头的屋子", "seat")[0].pos, "营地", "鲁大疤", "男")
	b.leader = true
	G.facs["拆船帮"]["首领"] = b.id
	for t in Region.WELLS:
		var q := Vector3(t[1] + 3, 0, t[2] + 4)
		squad(t[0], G.wells[t[0]], q, 4)
		for i in 4: soldier(G.wells[t[0]], i, q, t[0], "兵" if G.wells[t[0]] == "盐政司" else "匪")
	squad("商队", "沿岸行", Vector3(-600, 0, 44), 5, "商")
	for i in 5:
		var x := make("沿岸行", "护卫" if i < 3 else "行商", 28 if i < 3 else 12, "长柄" if i < 3 else "短刃", "皮" if i < 3 else "布", squads["商队"].home, "商队")
		x.look = {"pack": i >= 3}
	# 城里有名有姓的人
	for t in [["底舱旅店", "掌柜", "秦三娘", "女"], ["白布医馆", "大夫", "葛济民", "男"], ["老锚铁铺", "铁匠", "石老锚", "男"], ["半截桅杂货", "货郎", "祝小满", "女"], ["招工处", "工头", "丁把头", "男"], ["盐政司官署", "书吏", "崔文简", "男"]]:
		var s: Dictionary = w.spots(t[0], "keeper" if t[0] != "老锚铁铺" else "smith")[0]
		var x := make("平民" if t[1] != "书吏" else "盐政司", t[1], 14, "徒手", "布", s.pos, "", t[2], t[3])
		x.work = t[0]
		x.pos = s.pos
		if t[1] == "大夫": x.skill["医术"] = 62.0
		if t[1] == "铁匠":
			x.skill["锻造"] = 58.0
			x.skill["力量"] = 40.0
	for i in 18:
		var x := make("平民", "百姓", G.rng.randf_range(4, 12), "徒手", "布", Region.SQUARE + Vector3(G.rng.randf_range(-40, 50), 0, G.rng.randf_range(0, 45)))
		x.work = ["扛货", "闲逛", "做饭", "打水", "扫地"][i % 5]
	_drifters()
	for i in 3:
		var h: Vector3 = [Vector3(330, 0, 178), Vector3(180, 0, 300), Vector3(-330, 0, 230)][i]
		for k in 4:
			var x := make("虱", "兽", 5, "口器", "无", h + Vector3(k * 2, 0, k))
			x.race = "盐虱"
			x.name = "盐虱"
			x.sex = "男"
			x.look = {}
			for q in x.hp: x.hp[q] = 40.0
	crab(Vector3(330, 0, 175))
	crab(Vector3(-450, 0, 215))
func crab(h: Vector3) -> void:
	var x := make("兽", "兽", 40, "大螯", "蟹壳", h)
	x.race = "背船蟹"
	x.name = "背船蟹"
	x.look = {}
	x.skill["坚韧"] = 92.0
	x.skill["防御"] = 12.0
	x.hp_max = 260.0
	x.blood = 420.0
	for q in x.hp: x.hp[q] = 260.0
## 旅店里等活干的人
const PAST := [["在拆船帮干过两年，后来受不了分赃不公，趁夜跑出来的。", 16, "短刃", "拆铁"], ["原先是盐政司的晒盐工，欠薪闹事被赶了出来。", 9, "徒手", "晒盐"], ["父亲是走方郎中，跟着学过包扎和接骨。", 8, "徒手", "救护"], ["给商队扛过十年货，力气比脾气大。", 13, "徒手", "搬扶"], ["家在低处，去年回潮全没了，只剩一个人走到这里。", 7, "徒手", "种植"], ["当过护卫，断过两根肋骨，现在要价不高。", 22, "长柄", "守卫"]]
func _drifters() -> void:
	var have := G.people.values().filter(func(x): return x.role == "待雇" and not x.dead).size()
	var sp: Array = G.root.world_api.spots("底舱旅店", "seat")
	for i in range(have, 4):
		var t: Array = PAST[G.rng.randi() % PAST.size()]
		var x := make("平民", "待雇", t[1], t[2], "布" if t[1] < 20 else "皮", sp[i * 2 % sp.size()].pos)
		x.origin = t[0]
		x.squad = ""
		match t[3]:
			"救护":
				x.skill["医术"] = 24.0
			"搬扶":
				x.skill["力量"] = 34.0
			"种植":
				x.skill["耕作"] = 20.0
			"晒盐", "拆铁":
				x.skill["劳作"] = 26.0
		G.root.far.join(x)

# —— 日常作息 ——
func routine(a: Actor) -> void:
	var x := a.p
	var w: Api = G.root.world_api
	var h := G.clock()
	if x.squad != "" and squads.has(x.squad):
		var q: Dictionary = squads[x.squad]
		var at: Vector3 = x.home if x.role == "守卫" else q.home + Vector3(sin(x.id * 2.0), 0, cos(x.id * 2.0)) * (3.0 + x.id % 5)
		if x.leader and G.night() or x.leader and a.flat(x.home) < 3.0 and G.rng.randf() < 0.7: at = x.home
		if x.beast():
			if a.flat(q.home) > 12.0: a.go(Nav.snap(World.on_ground(q.home)))
			return
		if a.flat(at) > 5.0: a.go(Nav.snap(World.on_ground(at)))
		elif G.rng.randf() < 0.4 and not x.leader: a.go(Nav.snap(World.on_ground(at + Vector3(G.rng.randf_range(-6, 6), 0, G.rng.randf_range(-6, 6)))))
		return
	var pl := Region.place_at(x.home, 60.0)
	if pl and pl.name != "横舟" and x.faction != "兽":
		Realm.routine(a, pl)
		return
	if Mover.water_y > World.height(a.position.x, a.position.z) - 0.2:
		a.go(Nav.snap(World.on_ground(Region.SQUARE)), true)
		return
	if x.role in ["掌柜", "大夫", "铁匠", "货郎", "工头", "书吏"]:
		var s: Array = w.spots(x.work, "smith" if x.role == "铁匠" else "keeper")
		if x.role == "大夫":   # 有倒在城里的伤员就去救
			for o in Actor.near(a.position, 90.0):
				if o.alive() and o.p.down and not o.p.beast() and o.p.worst_wound() != "" and o.p.wanted.get(G.town_owner, 0.0) < 1.0 and not a.hates(o):
					a.brain._treat(o)
					return
		if a.flat(s[0].pos) > 0.6 or a.st != Actor.S.WORK:
			a.brain.act = {"k": "守摊", "at": s[0].pos, "rot": s[0].rot, "anim": "TreeChopping_Loop" if x.role == "铁匠" and h > 7 and h < 18 else ("Idle_Talking_Loop" if G.rng.randf() < 0.3 else ["站甲", "站乙", "站丙"][x.id % 3]), "tool": "重锤" if x.role == "铁匠" and h > 7 and h < 18 else "", "t": 0.0, "need": 40.0, "near": 0.5}
		return
	if x.role == "待雇" or (h > 18.0 and h < 22.5 and x.id % 2 == 0):
		var s: Array = w.spots("底舱旅店", "seat").filter(func(t): return t.user == null)
		if s:
			var t: Dictionary = s[(x.id * 7 + int(h)) % s.size()]
			a.brain.spot = t
			t.user = a
			a.brain.act = {"k": "坐", "at": t.pos, "rot": t.rot, "anim": "Sitting_Talking_Loop" if x.id % 3 == 0 else "Sitting_Idle_Loop", "t": 0.0, "need": G.rng.randf_range(60, 160), "near": 0.9, "done": func(_x: Actor) -> void: pass}
		return
	if h > 22.0 or h < 5.5:
		var beds := []
		for i in 4: beds.append_array(w.spots("民居%d" % i, "bed"))
		beds = beds.filter(func(t): return t.user == null and Region.in_town(t.pos))
		if beds:
			var t: Dictionary = beds[x.id * 5 % beds.size()]
			a.brain.spot = t
			t.user = a
			a.brain.act = {"k": "睡", "at": t.pos, "rot": t.rot, "anim": "Death01", "t": 0.0, "need": 120.0, "near": 1.4}
		return
	var pool := []
	match x.work:
		"做饭":
			for i in 4: pool.append_array(w.spots("民居%d" % i, "cook"))
		"打水":
			pool = w.spots("水塔", "water")
		"扛货":
			for i in 3: pool.append_array(w.spots("摊位%d" % i, "keeper"))
		_:
			for i in 3: pool.append_array(w.spots("摊位%d" % i, "customer"))
	pool = pool.filter(func(t): return t.user == null and Region.in_town(t.pos))
	if pool and G.rng.randf() < 0.6:
		var t: Dictionary = pool[G.rng.randi() % pool.size()]
		a.brain.spot = t
		t.user = a
		a.brain.act = {"k": x.work, "at": t.pos, "rot": t.rot, "anim": "Interact" if x.work in ["做饭", "打水"] else ["Idle_Talking_Loop", "Idle_FoldArms_Loop", "站乙"][x.id % 3], "t": 0.0, "need": G.rng.randf_range(15, 45), "near": 0.8}
	else: a.go(Nav.snap(World.on_ground(Region.SQUARE + Vector3(G.rng.randf_range(-45, 60), 0, G.rng.randf_range(-6, 50)))))

# —— 队伍与势力 ——
func send(n: String, to: Variant, mode: String, say: String, days := 0.5) -> void:
	var q: Dictionary = squads[n]
	q.goal = to
	q.mode = mode
	q.say = say
	q.t = G.day + days
	q.lost = 0
	for x in members(n):
		var a := G.act(x.id)
		if a and not a.foe:
			a.brain.drop()
			a.brain.wait = G.rng.randf()
func home(n: String) -> void:
	squads[n].goal = null
	squads[n].mode = "守"
func where(n: String) -> Vector3:
	var s := Vector3.ZERO
	var k := 0
	for x in fit(n):
		var a := G.act(x.id)
		s += a.position if a else x.pos
		k += 1
	return s / k if k else Vector3(9999, 0, 9999)
func fighters(f: String, at: Vector3, r: float) -> int:
	var k := 0
	for a in Actor.near(at, r):
		if a.up() and a.p.faction == f and a.brain.fighter() and a.st != Actor.S.CAGED: k += 1
	for x: Person in G.people.values():
		if x.faction == f and not G.actors.has(x.id) and x.can_act() and x.caged == "" and x.role in ["兵", "头目", "守卫", "匪", "提举", "护卫"] and Far.flat(x.pos, at) < r: k += 1
	return k

func tick(_dt: float) -> void:
	_flood()
	_parley()
	var h := int(G.day * 24.0)
	if h == hour: return
	hour = h
	_hourly()
	if G.today() != today:
		today = G.today()
		_daily()

func _hourly() -> void:
	var c := G.clock()
	for t in Region.WELLS:   # 卤井易手：只剩一方的人站在那里
		var q := Vector3(t[1], 0, t[2])
		var s := fighters("盐政司", q, 30.0)
		var b := fighters("拆船帮", q, 30.0)
		var u := G.us().filter(func(x):
			var a := G.act(x.id)
			return a and a.up() and a.flat(q) < 30.0
		).size()
		var o: String = G.wells[t[0]]
		var n := o
		if s == 0 and b > 0: n = "拆船帮"
		elif b == 0 and s > 0: n = "盐政司"
		elif s == 0 and b == 0 and u > 0 and o != "无主": n = "无主"
		if n != o and u == 0 and G.day - squads[t[0]].get("held", -9.0) < 1.5: continue   # 刚换过手的井，双方都要缓一缓，记事也不至于被刷满
		if n != o:
			squads[t[0]].held = G.day
			G.wells[t[0]] = n
			squads[t[0]].fac = n
			G.chronicle("%s落到了%s手里。" % [t[0], n] if n != "无主" else "%s的守军没了，井边暂时没有主人。" % t[0])
			G.root.flags_up()
			if u > 0 and n != "无主":
				G.add_rel(n, 6.0, "我们在%s出过力" % t[0])
				G.add_rel(o, -8.0, "我们帮着夺了%s" % t[0])
	for n in squads.keys():
		var q: Dictionary = squads[n]
		if q.goal is Vector3 and G.day > q.t:
			if q.mode == "攻城": pass
			else: home(n)
	if int(c) == 7 or int(c) == 14: _patrol()
	if int(c) == 9 or int(c) == 21: _raids()
	if int(c) == 6: _caravan(true)
	if int(c) == 15: _caravan(false)
	if G.base.on and G.base.raid.is_empty() and c > 7.0 and c < 21.0: _base_raid()
	_raid_step()
	_town()
	Realm.hourly(self)
func _patrol() -> void:
	if not squads.has("巡盐队") or fit("巡盐队").size() < 3: return
	if G.facs["盐政司"]["乱"] > 0.0 and G.rng.randf() < 0.6: return
	var pick: Array = Region.WELLS[G.rng.randi() % 3]
	for t in Region.WELLS:
		if G.wells[t[0]] != "盐政司" and G.day - squads[t[0]].get("held", -9.0) > 1.5 and fit("巡盐队").size() >= 5 and G.rng.randf() < 0.55: pick = t
	send("巡盐队", Vector3(pick[1] + 6, 0, pick[2] + 6), "巡", "去%s巡查" % pick[0], 0.35)
func _raids() -> void:
	if G.facs["拆船帮"]["乱"] > 0.0: return
	for n in ["拆船队", "剥皮队"]:
		if not squads.has(n) or squads[n].goal != null or fit(n).size() < 4 or G.rng.randf() < 0.45: continue
		var road := [Vector3(118, 0, -62), Vector3(60, 0, 62), Vector3(238, 0, -152), Vector3(-200, 0, 92), Vector3(150, 0, 84)]
		var g: Vector3 = road[G.rng.randi() % road.size()]
		var s := "去路上碰碰运气"
		var tg := Region.WELLS.filter(func(t): return G.wells[t[0]] != "拆船帮" and G.day - squads[t[0]].get("held", -9.0) > 2.5)
		if tg and G.rng.randf() < 0.5:
			var t: Array = tg[G.rng.randi() % tg.size()]
			g = Vector3(t[1] + 4, 0, t[2] + 4)
			s = "去抢%s" % t[0]
		send(n, g, "劫", s, 0.4)
func _caravan(out: bool) -> void:
	if not squads.has("商队") or fit("商队").is_empty(): return
	var at := where("商队")
	var g := Vector3(600, 0, -172) if at.x < 100.0 and not out else Vector3(-600, 0, 44)
	if out: g = Region.SQUARE + Vector3(8, 0, 10)
	send("商队", g, "商", "赶着上路", 0.9)
	if G.base.on and G.root.world_api.sites.any(func(b): return b.name == "货摊" and b.done):
		_trade()
func _trade() -> void:
	var got := 0
	for i in ["盐", "粗布", "铁锭", "口粮"]:
		var keep: int = {"盐": 0, "粗布": 4, "铁锭": 6, "口粮": 30}[i]
		var n := clampi(int(G.store.get(i, 0)) - keep, 0, 20)
		if n > 0:
			G.add(i, -n, true)
			got += roundi(n * G.items[i]["价"] * 0.8)
	if got > 0:
		G.money += got
		G.say("商队从货摊上收走一批货，留下%d张盐票。" % got, "财")

func _daily() -> void:
	for n in ["盐政司", "拆船帮"]:
		var f: Dictionary = G.facs[n]
		var own := G.wells.values().count(n)
		f["乱"] = maxf(0.0, f["乱"] - 1.0)
		f["存粮"] = clampf(f["存粮"] + own * 7.0 - G.people.values().filter(func(x): return x.faction == n and not x.dead and near(x)).size() * 0.33, 0.0, 160.0)
		if f["乱"] <= 0.0: f["人手"] = mini(70, f["人手"] + (2 if f["存粮"] > 30.0 else 0))
		if not G.people.has(f["首领"]) or G.people[f["首领"]].dead:
			if f["乱"] <= 1.0 and f["人手"] > 6: _heir(n)
		var v: float = f["友"][G.US]
		if v < 0.0: f["友"][G.US] = minf(0.0, v + 0.15)
	for x in G.us():
		for k in x.wanted.keys():
			x.wanted[k] = maxf(0.0, x.wanted[k] - 0.12)
			if x.wanted[k] <= 0.0: x.wanted.erase(k)
	_refill()
	_drifters()
	Realm.hire(self)
	for n in Realm.FACS:
		G.facs[n]["乱"] = maxf(0.0, G.facs[n]["乱"] - 1.0)
		if G.today() % 2: G.facs[n]["人手"] = mini(70, G.facs[n]["人手"] + 1)
	G.root.new_day()
	for x in G.people.values():
		if x.dead and x.faction != G.US and x.pos.distance_to(G.root.focus()) > 90.0: G.root.despawn(x)
	for t in G.root.world_api.nodes:
		if t.kind == "旧货箱": continue
		t.left = mini(t.max, t.left + 3)
		t.node.scale = Vector3.ONE * lerpf(0.45, 1.0, float(t.left) / t.max)
	if G.people.values().filter(func(x): return x.race == "盐虱" and not x.dead and near(x)).size() < 9:
		var h := Vector3(180, 0, 300)
		for k in 3:
			var x := make("虱", "兽", 5, "口器", "无", h + Vector3(k * 2, 0, k))
			x.race = "盐虱"
			x.name = "盐虱"
			x.look = {}
			for q in x.hp:
				x.hp[q] = 40.0
			G.root.far.join(x)
## 缺了人就从后备里补，补光了就是真没人了
func _refill() -> void:
	for n in squads.keys():
		var q: Dictionary = squads[n]
		var f: String = q.fac
		if f == "无主" or not G.facs.has(f) or f == "沿岸行" and members(n).size() >= 3: continue
		if q.get("raid", false): continue
		if q.get("out", false):
			for i in mini(q.size - members(n).size(), 1 if f != "流匪" else 2):
				if G.facs[f]["人手"] <= 0: break
				G.facs[f]["人手"] -= 1
				var x := Realm.recruit(self, f, G.rng.randi() % 3, q.home, n)
				if q.kind == "行" and not members(n).any(func(y): return y.race == "驮甲兽"): Realm.beast(x, "驮甲兽")
				elif q.kind == "行" and not members(n).any(func(y): return y.role == "行商"): x.role = "行商"
				G.root.far.join(x)
			continue
		if f == "盐政司" and G.town_owner != "盐政司": continue
		var from := Region.CAMP if f == "拆船帮" else (Vector3(-128, 0, -46) if f == "盐政司" else Vector3(-600, 0, 44))
		var need: int = q.size - members(n).size()
		for i in mini(need, 2):
			if G.facs[f]["人手"] <= 0: break
			G.facs[f]["人手"] -= 1
			var x := soldier(f, G.rng.randi() % 3, from, n, "守卫" if n in ["东门", "西门", "牢房", "官署"] else ("兵" if f == "盐政司" else "匪")) if f != "沿岸行" else make(f, "护卫", 28, "长柄", "皮", from, n)
			x.home = q.home
			G.root.far.join(x)
func _heir(n: String) -> void:
	var c := G.people.values().filter(func(x): return x.faction == n and not x.dead and near(x) and G.root.director.squads.has(x.squad) and x.role != "书吏")
	if c.is_empty(): return
	c.sort_custom(func(a, b): return a.power() > b.power())
	var x: Person = c[0]
	var tough := G.rng.randf() < 0.5
	x.leader = true
	x.role = "提举" if n == "盐政司" else "头目"
	x.squad = "官署" if n == "盐政司" else "营地"
	x.home = squads[x.squad].home
	G.facs[n]["首领"] = x.id
	for s in ["攻击", "防御", "坚韧"]: x.skill[s] = minf(60.0, x.skill[s] + 9.0)
	G.chronicle("%s推了%s出来主事，%s" % [n, x.name, "据说此人手段比前任更狠。" if tough else "据说此人更愿意谈生意。"])
	if not tough: G.facs[n]["友"][G.US] = minf(100.0, G.facs[n]["友"][G.US] + 15.0)
func on_death(x: Person, at: Vector3, by: Actor) -> void:
	if squads.has(x.squad): squads[x.squad].lost = int(squads[x.squad].lost) + 1
	if x.leader and G.facs.has(x.faction) and G.facs[x.faction].get("首领", 0) == x.id:
		G.facs[x.faction]["乱"] = 6.0
		G.chronicle("%s的%s%s死了%s，手下乱成一团。" % [x.faction, TITLE.get(x.faction, "头领"), x.name, "，动手的是%s" % by.p.name if by else ""])
		for o in Actor.near(at, 60.0):
			if o.p.faction == x.faction and o.up() and G.rng.randf() < 0.5: o.brain.fear = 1.5
	if x.race == "背船蟹" and by and by.mine(): G.chronicle("%s带人放倒了一只背船蟹。" % by.p.name)
const TITLE := {"盐政司": "提举", "拆船帮": "头领", "沿岸行": "大掌柜", "礁盟": "礁主", "渊下": "灯正", "守潮会": "潮官", "押工社": "社首"}

# —— 攻城与易主 ——
func _town() -> void:
	var foe := "拆船帮" if G.town_owner == "盐政司" else "盐政司"
	var guard := G.people.values().filter(func(x): return x.faction == G.town_owner and not x.dead and not x.down and near(x) and x.role != "书吏").size()
	var own := G.wells.values().count(foe)
	if G.flags.get("攻城", 0.0) > 0.0:
		var inside := 0
		var hold := 0
		for x: Person in G.people.values():
			if x.dead or x.down or x.caged != "" or not x.role in ["兵", "头目", "守卫", "匪", "提举", "护卫"]: continue
			if Region.in_town(G.act(x.id).position if G.act(x.id) else x.pos):
				if x.faction == foe: inside += 1
				elif x.faction == G.town_owner: hold += 1
		if inside >= 3 and hold <= 1: _fall(foe)
		elif G.day > G.flags["攻城"]:
			G.flags["攻城"] = 0.0
			G.chronicle("攻城的人退了，横舟还在%s手里。" % G.town_owner)
			for n in squads:
				if squads[n].mode == "攻城": home(n)
		return
	if G.facs[foe]["乱"] > 0.0: return
	var f := G.people.values().filter(func(x): return x.faction == foe and x.role in ["兵", "匪"] and near(x) and not x.dead and not x.down).size()
	if (own >= 3 and f > guard * 0.7 or f > guard * 1.8) and f >= 9 and G.day > 5.0:
		G.flags["攻城"] = G.day + 0.8
		G.chronicle("%s的人正往横舟来，看样子是要攻城。" % foe)
		for n in squads:
			if squads[n].fac == foe and not squads[n].get("out", false) and not n in ["官署", "牢房", "东门", "西门"] and fit(n).size() >= 2:
				send(n, Region.SQUARE, "攻城", "攻打横舟", 0.9)
				squads[n].run = true
func _fall(to: String) -> void:
	var old := G.town_owner
	G.town_owner = to
	G.flags["攻城"] = 0.0
	G.chronicle("横舟城换了主人。%s的旗子降了下来，城头上现在挂的是%s。" % [old, to])
	for n in ["东门", "西门", "牢房", "官署"]:
		if squads.has(n): squads[n].fac = to
	for n in squads:
		if squads[n].mode == "攻城": home(n)
	var c: Dictionary = {}
	for x in G.people.values():
		if x.faction == to and not x.dead and x.role in ["兵", "匪"] and near(x) and c.size() < 8: c[x.id] = x
	var i := 0
	for x in c.values():
		var n: String = ["东门", "西门", "牢房", "官署"][i % 4]
		x.squad = n
		x.role = "守卫"
		x.home = squads[n].home
		i += 1
	for x in G.people.values():
		if x.faction == old and not x.dead and squads.has(x.squad) and x.squad in ["东门", "西门", "牢房", "官署"]: x.squad = "巡盐队" if old == "盐政司" else "营地"
		if x.caged != "" and x.caged.begins_with("盐政司牢房"): G.root.release(x, "守卫跑光了，牢门没人看着")
	squads["巡盐队" if old == "盐政司" else "营地"].home = Vector3(-560, 0, 50) if old == "盐政司" else Region.CAMP
	G.root.flags_up()

# —— 冲据点来的人。人都从拆船帮真实的人手里抽 ——
func attention() -> float:
	var w: Api = G.root.world_api
	var v := 0.0
	for b in w.sites:
		if b.done: v += Rules.B["据点"]["引注意每建筑"] * (0.25 if b.name in ["围墙", "寨门"] else 2.0 if b.name == "冶炉" else 1.0)
	var worth := 0.0
	for i in G.store: worth += G.items[i]["价"] * G.store[i]
	return v + (worth + G.money * 0.5) / 1000.0 * Rules.B["据点"]["存货引注意每千钱"] * (0.6 if w.sites.any(func(b): return b.name == "仓棚" and b.done) else 1.0)
func _base_raid() -> void:
	var v := attention()
	G.base.attention = v
	var d: Dictionary = Rules.B["据点"]
	var src := raider()
	if src.is_empty(): return
	var rf: String = src.fac
	var from: Vector3 = src.pos
	if G.day < float(G.base.get("quiet", 0.0)) or v < 3.0: return
	if G.rng.randf() > minf(d["来袭概率上限"], v * d["来袭概率每点注意"]) / 14.0 * 1.6: return
	var tier := 0 if v < d["勒索线_注意"] else (1 if v < d["勒索线_注意"] * 2.2 else 2)
	var men := clampi(3 + int(v * d["来袭人数每点注意"]), 3, 16)
	var band := "拆船队" if src.name == "拆船营" else ""
	men = mini(men, G.facs[rf]["人手"] + fit(band).size() * int(band != ""))
	if men < 3: return
	squads.erase("讨债队")
	squad("讨债队", rf, from, 0, "袭")
	squads["讨债队"].raid = true
	for x in fit(band) if band != "" else []:
		if members("讨债队").size() < men: x.squad = "讨债队"
	while members("讨债队").size() < men and G.facs[rf]["人手"] > 0:
		G.facs[rf]["人手"] -= 1
		var x := soldier(rf, members("讨债队").size(), from, "讨债队", "匪")
		for s in ["攻击", "防御"]:
			x.skill[s] = minf(x.skill[s] + v * 0.5, d["来袭技能上限"])
		G.root.far.join(x)
	G.base.raid = {"fac": rf, "slack": Far.flat(from, G.base.pos) / 2.2 / Rules.DAY, "tier": tier, "men": men, "pay": roundi(60 + v * d["勒索每点注意"]), "sent": G.day, "talk": "来" if tier == 0 else ""}
	send("讨债队", G.base.pos, "袭", "来讨月钱" if tier == 0 else "冲着据点去", 0.8 + G.base.raid.slack)
	G.chronicle(["%s派了%d个人往我们这边来，像是来要钱的。", "%s凑了%d个人，正朝据点过来。", "%s倾巢出动，%d个人正往据点压过来。"][tier] % [rf, men])
## 谁会来打据点的主意：离得最近的那处敌对营地
func raider() -> Dictionary:
	return Region.nearest(G.base.pos, func(q): return q.fac in ["拆船帮", "流匪", "押工社"] and G.rel(G.US, q.fac) <= 0.0 and G.facs[q.fac]["乱"] <= 0.0 and G.facs[q.fac]["人手"] > 3)
## 最小的一档先开口要钱：走到跟前停下来谈，付了就走，谈崩、拖太久或者先动手才打
func _parley() -> void:
	var r: Dictionary = G.base.raid
	if r.get("talk", "") == "" or G.root.n % 12: return
	var l := fit("讨债队").map(func(x): return G.act(x.id)).filter(func(x): return x != null and x.up())
	if l.is_empty() or not G.base.on: return
	if r.talk == "来":
		var c := where("讨债队")
		var host: Actor
		for a in Actor.near(c, 45.0):
			if a.mine() and a.up() and a.st != Actor.S.CAGED and (host == null or a.flat(c) < host.flat(c)): host = a
		if c.distance_to(G.base.pos) > 30.0 and (host == null or host.flat(c) > 16.0): return
		if host == null:
			parley_break("据点里没有人出来说话，来讨钱的人自己动手搬了。")
			return
		parley_start(host)
	elif G.day > r.until: parley_break("讨债的人等得不耐烦，动手了。")
## 停下来开口。走到据点跟前，或者我们先迎上去搭话，都从这里开始
func parley_start(host: Actor) -> void:
	var r: Dictionary = G.base.raid
	var c := where("讨债队")
	var l := fit("讨债队").map(func(x): return G.act(x.id)).filter(func(x): return x != null and x.up())
	if l.is_empty(): return
	l.sort_custom(func(a, b): return a.p.power() > b.p.power())
	r.talk = "等"
	r.who = l[0].p.id
	r.until = G.day + 0.12
	send("讨债队", Nav.snap(World.on_ground(c)), "谈", "等着我们回话", 0.8)
	l[0].turn(atan2(host.position.x - l[0].position.x, host.position.z - l[0].position.z), 1.0)
	l[0].speak("管事的出来说句话！")
	G.say("%s带人停在据点外面，开口要%d张盐票。" % [l[0].p.name, r.pay], "危", host.p.id)
	if G.root.hud: G.root.talker.open(host, l[0])
func parley_break(t: String) -> void:
	if G.base.raid.get("talk", "") == "": return
	G.base.raid.talk = ""
	if t != "": G.say(t, "危")
	send("讨债队", G.base.pos, "袭", "冲着据点去", 0.8)
func parley_pay(n: int) -> void:
	G.money -= n
	G.chronicle("我们给了%s%d张盐票，来讨钱的人当天就走了。" % [G.base.raid.get("fac", "拆船帮"), n])
	_raid_close(5.0)
## 他们掂量过双方人手以后，肯不肯少要一半
func parley_half() -> bool:
	var mine := 0.0
	var theirs := 0.0
	for a in Actor.near(where("讨债队"), 60.0):
		if not a.up(): continue
		if a.mine(): mine += a.p.power()
		elif a.p.squad == "讨债队": theirs += a.p.power()
	return mine >= theirs * 0.8
func _raid_step() -> void:
	if G.base.raid.is_empty(): return
	var r: Dictionary = G.base.raid
	var left := fit("讨债队").size()
	var d := where("讨债队").distance_to(G.base.pos)
	if left <= int(r.men * 0.35) or not G.base.on:
		_raid_end(true)
		return
	if G.day > r.sent + 0.75 + float(r.get("slack", 0.0)): _raid_end(false)
	elif d < 30.0 and not Actor.near(G.base.pos, 40.0).any(func(a): return a.mine() and a.up()):   # 没人守，抢了就走
		r.loot = float(r.get("loot", 0.0)) + 0.12
		for i in G.store.keys():
			var n := ceili(G.store[i] * 0.12)
			G.add(i, -n, true)
		if r.loot >= Rules.B["据点"]["战败掠夺"]:
			G.chronicle("据点没人守着，库里的东西被拿走了三成。")
			_raid_end(false)
func _raid_close(rest: float) -> void:
	G.base.quiet = G.day + rest
	var rf: String = G.base.raid.get("fac", "拆船帮")
	G.base.raid = {}
	for x in members("讨债队"):
		if rf == "拆船帮" and Far.flat(squads["讨债队"].home, Region.CAMP) < 50.0: x.squad = "拆船队" if members("拆船队").size() < 7 else "营地"
		else:   # 别处来的人，回去以后并进当地的队伍
			var own := squads.keys().filter(func(n): return squads[n].fac == rf and squads[n].get("out", false))
			own.sort_custom(func(a, b): return Far.flat(squads[a].home, squads["讨债队"].home) < Far.flat(squads[b].home, squads["讨债队"].home))
			x.squad = own[0]
			x.home = squads[own[0]].home
	home("讨债队")
func _raid_end(won: bool) -> void:
	if won:
		G.chronicle("来犯的人被打退了。%s短时间里凑不出这么多人。" % G.base.raid.get("fac", "拆船帮") if G.base.raid.get("fought", false) else "冲我们来的那伙人在半路上折了大半，没有走到据点就散了。")
	_raid_close(4.0 if won else 2.5)

# —— 回潮 ——
func _flood() -> void:
	var f: Dictionary = G.flood
	var t: float = G.day - f.next
	if f.state == "静":
		if t > -0.8 and not f.get("warned", false):
			f.warned = true
			f.peak = G.rng.randf_range(0.5, 1.6)
			G.chronicle("井水忽然发苦，低处返潮。老人说一天之内就要回潮，低地不能留人。")
			G.root.tip("回潮")
		if t > 0.0:
			f.state = "涨"
			G.chronicle("回潮了，水正从裂谷里漫上来。")
	var y := -12.6
	match f.state:
		"涨":
			y = lerpf(-12.6, f.peak, smoothstep(0.0, 0.16, t))
			if t > 0.16: f.state = "满"
		"满":
			y = f.peak + sin(G.day * 60.0) * 0.04
			if t > 0.62: f.state = "退"
		"退":
			y = lerpf(f.peak, -12.6, smoothstep(0.62, 1.0, t))
			if t > 1.0:
				f.state = "静"
				f.next = G.day + G.rng.randf_range(6.0, 9.5)
				f.warned = false
				G.flags["潮盐"] = G.day + 2.0
				G.chronicle("水退了，低地上留下厚厚一层新盐。这两天晒盐的收成会好上一倍。")
	if absf(y - Mover.water_y) > 0.002:
		Mover.water_y = y
		RenderingServer.global_shader_parameter_set("water_y", y)
		Nav.flood(y)

## 读旧档或换了世界内容以后，把缺的人和势力补上
func settle() -> void: Realm.settle(self)
