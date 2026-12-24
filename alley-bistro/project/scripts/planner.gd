class_name Planner
## 看着厨房现状，说出下一步最该做什么。新手引导和自动试玩共用。
var g
func _init(main) -> void: g = main
func _near(f: Callable):
	var b = null; var bd := 1e9
	for s in g.stations:
		if f.call(s):
			var d: float = s.position.distance_to(g.ppos)
			if d < bd: bd = d; b = s
	return b
func _st(k: String): return _near(func(s): return s.kind == k)
func _free_counter(): return _near(func(s): return s.kind == "counter" and s.item == null)
func _r(t, act: String, tip: String) -> Dictionary: return {"t": t, "act": act, "tip": tip}

func orders() -> Array:
	var o := []
	for gr in g.groups:
		if gr.state != "wait": continue
		for i in gr.orders.size():
			if not gr.orders[i].done: o.append([gr.pat * gr.max, gr, gr.orders[i].dish])
	o.sort_custom(func(a, b): return a[0] < b[0])
	return o
func next(depth := 3) -> Dictionary:
	var os := orders(); var h = g.held
	# --- 手里有东西
	if h != null:
		if h.k == "dirty": return _r(_near(func(s): return s.kind in ["sink", "washer"]), "use", "把脏盘子放进水槽")
		if h.k == "tea":
			for o in os: if not o[1].tea: return _r(o[1].table, "use", "把茶端给客人")
			return _r(_st("tea"), "use", "把茶放回去")
		if h.k == "ing":
			if DB.ING[h.id].has("chop"):
				var b = _near(func(s): return s.kind == "board" and s.item == null)
				if b: return _r(b, "use", "把%s放上砧板" % DB.ING[h.id].name)
			else:
				var v = _near(func(s): return s.is_vessel() and s.state() in ["empty", "part"] and s.accepts(h.id) and _wanted(s, h.id, os, depth))
				if v == null and h.id != "rice": v = _near(func(s): return s.is_vessel() and s.state() in ["empty", "part"] and s.accepts(h.id))
				if v: return _r(v, "use", "把%s放进%s" % [DB.ING[h.id].name, DB.VESSEL[v.kind].name])
			var c = _free_counter()
			if c: return _r(c, "use", "先放在台面上")
			return _r(_st("trash"), "use", "放不下就先扔掉")
		if h.k == "plate":
			var d: String = g.dish_of(h)
			if d != "":
				for o in os: if o[2] == d: return _r(o[1].table, "use", "端给客人")
			for o in os:
				var rest = _rest(h.parts, DB.DISH[o[2]].parts)
				if rest == null: continue
				for p in rest:
					if p == "rice":
						if rest.size() > 1 and not _ready_part(rest.filter(func(x): return x != "rice")): continue        # 菜还早，先别盛饭占着手
						return _r(_st("rice"), "use", "盛上米饭")
					var v = _near(func(s): return s.is_vessel() and s.rec != null and s.rec.out == p and s.state() in ["good", "over"])
					if v: return _r(v, "use", "用盘子盛出来")
				for p in rest:
					var v = _near(func(s): return s.is_vessel() and s.rec != null and s.rec.out == p and s.state() == "cook")
					if v and v.rec.t - v.t < 3.0: return _r(v, "wait", "等它熟，圆环进入金色时最好")
			if h.parts.is_empty(): return _r(_st("plates"), "use", "先把盘子放回去")
			var c = _free_counter()
			if c: return _r(c, "use", "先放在台面上")
			return _r(_st("trash"), "use", "")
	# --- 空手：糊锅、颠勺、出锅优先
	var tw = _near(func(s): return s.kind == "wok" and s.toss == 1)
	if tw: return _r(tw, "toss", "靠近炒锅，按“干活”颠勺")
	var bn = _near(func(s): return s.is_vessel() and s.state() == "burnt")
	if bn: return _r(bn, "use", "把糊掉的倒掉")
	# 已经备好的半成品盘
	for o in os:
		for s in g.stations:
			if s.item != null and s.item.k == "plate" and not s.item.parts.is_empty():
				var rest = _rest(s.item.parts, DB.DISH[o[2]].parts)
				if rest != null and (rest.is_empty() or _ready_part(rest)): return _r(s, "use", "端起这一盘")
	for s in g.stations:
		if s.is_vessel() and s.state() in ["good", "over"]:
			for o in os: if DB.DISH[o[2]].parts.has(s.rec.out):
				if g.clean > 0: return _r(_st("plates"), "use", "去拿一只干净盘子")
				var w := _plates()
				if not w.is_empty(): return w
	# 正在切的
	var bd = _near(func(s): return s.kind == "board" and s.item != null and s.item.k == "ing" and DB.ING[s.item.id].has("chop"))
	if bd: return _r(bd, "work", "按住“干活”，把它切好")
	# 没熟的菜做到哪一步
	var claimed := []
	for i in mini(depth, os.size()):
		for p in DB.DISH[os[i][2]].parts:
			if p == "rice": continue
			var v = _near(func(s): return s.is_vessel() and s.rec != null and s.rec.out == p and not claimed.has(s) and s.state() in ["cook", "good", "over"])
			if v: claimed.append(v); continue
			var rec = null; var vk := ""
			for k in DB.COOK: for r in DB.COOK[k]: if r.out == p: rec = r; vk = k
			v = _near(func(s): return s.kind == vk and s.state() == "part" and Station._sub(s.ings, rec.in) and not claimed.has(s))
			if v == null: v = _near(func(s): return s.kind == vk and s.state() == "empty" and not claimed.has(s))
			if v == null: continue
			claimed.append(v)
			var need: Array = rec.in.duplicate()
			for x in v.ings: need.erase(x)
			for x in need:       # 先用台面上现成的
				var have = _near(func(s): return s.surface() and s.item != null and s.item.k == "ing" and s.item.id == x)
				if have: return _r(have, "use", "拿起切好的%s" % DB.ING[x].name)
			for x in need:
				var raw: String = x.trim_suffix("_c")
				if x != raw and _near(func(s): return s.kind == "board" and s.item == null) == null: continue
				return _r(_st(raw), "use", "去拿%s" % DB.ING[raw].name)
	var w2 := _plates()
	if not w2.is_empty(): return w2
	for o in os: if o[1].pat < 0.4 and not o[1].tea: return _r(_st("tea"), "use", "倒杯热茶，请客人再等等")
	for i in mini(1, os.size()):
		var v = _near(func(s): return s.is_vessel() and s.state() == "cook")
		if v:
			if g.clean > 0: return _r(_st("plates"), "use", "先把盘子拿在手里")
			return _r(v, "wait", "看着火候")
	return _r(null, "idle", "客人还没到，先熟悉一下厨房")
func _plates() -> Dictionary:
	var sk = _near(func(s): return s.kind == "sink" and s.dirty > 0)
	if sk and (g.clean < 3 or orders().is_empty()): return _r(sk, "work", "按住“干活”，把盘子洗干净")
	for t in g.tables: if t.dirty > 0: return _r(t, "use", "收走桌上的脏盘子")
	return _r(sk, "work", "按住“干活”，把盘子洗干净") if sk else {}
func _rest(have: Array, want: Array):
	var w := want.duplicate()
	for x in have:
		if not w.has(x): return null
		w.erase(x)
	return w
func _ready_part(rest: Array) -> bool:
	for p in rest:
		if p == "rice": return true
		for s in g.stations: if s.is_vessel() and s.rec != null and s.rec.out == p and (s.state() in ["good", "over"] or s.state() == "cook" and s.rec.t - s.t < 2.5): return true
	return false
func _wanted(s, id: String, os: Array, depth: int) -> bool:
	var n: Array = s.ings.duplicate(); n.append(id)
	for i in mini(depth, os.size()):
		for p in DB.DISH[os[i][2]].parts:
			for r in DB.COOK[s.kind]: if r.out == p and Station._sub(n, r.in): return true
	return false
