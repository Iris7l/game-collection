class_name Gen
# 夜班模式的随机楼层：切房间、开门、放人
const SETS := {
	"proving": ["lab", "crash", "office", "storage", "garage", "hall"], "motel": ["diner", "kitchen", "motelroom", "bath", "lobby", "storage"], "mall": ["store", "toy", "arcade", "food", "mallhall", "storage"],
	"tv": ["studio", "control", "dressing", "backstage", "office", "hall"], "casino": ["casino", "bar", "vip", "vault", "casino", "lobby"], "hq": ["office", "board", "exec", "server", "marble", "office"]}
const COST := {"g": 2, "m": 2, "d": 2, "s": 3, "h": 3, "r": 4, "k": 2, "j": 1, "c": 5, "b": 4, "n": 4, "v": 5, "w": 3, "x": 2, "l": 4, "t": 3, "z": 3, "f": 4, "u": 5, "q": 4}
static func floor_(n: int, sd: int, crowd := 1.) -> Array:
	var r := RandomNumberGenerator.new(); r.seed = sd * 7919 + n * 104729; var themes := SETS.keys(); var th: String = themes[(r.randi() if n > 1 else 0) % themes.size()] if n > 1 else "proving"
	for att in 30:
		var W := mini(18 + n, 30) + r.randi() % 4; var H := mini(12 + n / 2, 19) + r.randi() % 3; var rects := [Rect2i(0, 0, W, H)]; var want := mini(4 + n / 2, 10)
		while rects.size() < want:
			var bi := 0
			for i in rects.size(): if rects[i].get_area() > rects[bi].get_area(): bi = i
			var q: Rect2i = rects[bi]; rects.remove_at(bi); var vert := q.size.x > q.size.y * 1.25 if q.size.x != q.size.y else r.randf() < .5
			if (q.size.x if vert else q.size.y) < 8: rects.append(q); break
			if vert: var c: int = r.randi_range(4, q.size.x - 4); rects.append(Rect2i(q.position, Vector2i(c, q.size.y))); rects.append(Rect2i(q.position + Vector2i(c, 0), Vector2i(q.size.x - c, q.size.y)))
			else: var c: int = r.randi_range(4, q.size.y - 4); rects.append(Rect2i(q.position, Vector2i(q.size.x, c))); rects.append(Rect2i(q.position + Vector2i(0, c), Vector2i(q.size.x, q.size.y - c)))
		if rects.size() < 3: continue
		# 偶尔切掉一个角，让外形不总是方的
		rects.sort_custom(func(a, b): return a.position.x + a.position.y * .3 < b.position.x + b.position.y * .3)
		var rows := []; for y in H: rows.append(".".repeat(W))
		var t := ""; var types: Array = SETS[th]
		for i in rects.size():
			var ch := String.chr(65 + i); var ty: String = types[(i + r.randi() % 2) % types.size()]; t += "room %s %s\n" % [ch, ty]
			for y in range(rects[i].position.y, rects[i].end.y): rows[y] = rows[y].substr(0, rects[i].position.x) + ch.repeat(rects[i].size.x) + rows[y].substr(rects[i].end.x)
		# 相邻关系
		var adj := []
		for i in rects.size(): for j in range(i + 1, rects.size()):
			var a: Rect2i = rects[i]; var b: Rect2i = rects[j]; var ox := mini(a.end.x, b.end.x) - maxi(a.position.x, b.position.x); var oy := mini(a.end.y, b.end.y) - maxi(a.position.y, b.position.y)
			if (ox == 0 and oy >= 2) or (oy == 0 and ox >= 2): adj.append([i, j, maxi(ox, oy)])
		Furnish._shuffle(adj, r); var par := range(rects.size()); var find := func(f, x): return x if par[x] == x else f.call(f, par[x])
		for e in adj:
			var a = find.call(find, e[0]); var b = find.call(find, e[1]); var A := String.chr(65 + e[0]); var B := String.chr(65 + e[1]); var f := r.randf_range(.2, .8)
			if a != b: par[a] = b; t += "%s %s %s %.2f\n" % ["door" if r.randf() < .75 else "wide", A, B, f]
			elif r.randf() < .3: t += "door %s %s %.2f\n" % [A, B, f]
			elif r.randf() < .75 and e[2] >= 3: var g := r.randf_range(0., .5); t += "%s %s %s %.2f %.2f\n" % ["glass" if r.randf() < .5 else "dry", A, B, g, g + .4]
		for i in rects.size(): if r.randf() < .35: var g := r.randf_range(.1, .6); t += "glass %s . %.2f %.2f\n" % [String.chr(65 + i), g, g + .15]
		t += "map\n" + "\n".join(rows) + "\nend\n"; var L := Level.parse(t); var s0: Rect2i = rects[0]; L.start = Vector2(s0.position.x + 1.5, s0.position.y + s0.size.y / 2 + .5); L.exit_p = L.start; L.meta["seed"] = str(sd)
		L.meta["v2"] = "1"; var budget := (7. + mini(n, 14) * 2.6 + maxi(0, n - 14) * .8) * crowd; var pool := ["g", "m"]; if n >= 2: pool += ["d", "h"]
		if n >= 3: pool += ["s", "j"]
		if n >= 4: pool += ["k", "r"]
		if n >= 5: pool += ["b", "n"]
		if n >= 4: pool += ["w", "x"]
		if n >= 6: pool += ["l", "t", "z"]
		if n >= 7: pool += ["c", "v", "r", "f"]
		if n >= 9: pool += ["u", "q", "l", "f"]
		var occ := {}; var guard := 0
		while budget > 0. and guard < 300:
			guard += 1; var i := r.randi_range(1, rects.size() - 1); var q: Rect2i = rects[i]; var p := Vector2(r.randi_range(q.position.x, q.end.x - 1) + .5, r.randi_range(q.position.y, q.end.y - 1) + .5)
			if occ.has(p) or p.distance_to(L.start) < 7.: continue
			var ty: String = pool[r.randi() % pool.size()]; if COST[ty] > budget + 1.: continue
			occ[p] = true; budget -= COST[ty]; L.spawns.append({t=ty, p=p, ang=r.randf() * TAU, beh=["idle", "patrol", "wander", "idle"][r.randi() % 4] if not ty in ["n", "k", "j", "q"] else "idle"})
		for i in 2 + n / 4: L.items.append({id=["iron", "bat", "pistol", "golf", "axe", "nail", "pan", "cleaver", "sign", "tshirt", "flare", "wrench", "pipe", "hammer", "machete", "saber", "chainsaw", "hockey", "guitar", "umbrella", "skate", "cue", "trophy", "fish", "knife", "baton", "racket", "exting", "bottle", "dart", "molotov", "alarm", "bball", "boomer", "flash", "deagle", "dual", "silenced", "burst", "autoshot", "crossbow", "gl", "flame", "minigun", "rail", "harpoon", "soda", "carbine", "tommy", "confetti", "tray"][r.randi() % 50], p=Vector2(rects[i % 2].position) + Vector2(r.randi_range(1, rects[i % 2].size.x - 2) + .5, r.randi_range(1, rects[i % 2].size.y - 2) + .5)})
		Furnish.run(L, sd + n)
		if L.err.is_empty() and Furnish._connected(L): return [L, th]
	return []
