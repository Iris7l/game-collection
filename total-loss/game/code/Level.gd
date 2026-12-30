class_name Level
extends RefCounted
# 字母图转成格子：不同字母之间自动是墙，门窗另外写
enum {NONE, SOLID, GLASS, DRY, DOOR, BROKEN}
var w := 0; var h := 0
var room := []            # 每格的房间字母
var V := PackedByteArray(); var H := PackedByteArray()
var props := []           # {id, p, s(半宽), tall, rot, light}
var spawns := []          # {t, p, ang, beh}
var items := []           # {id, p}
var start := Vector2.ZERO; var start_ang := 0.0
var exit_p := Vector2.ZERO
var rooms := {}           # 字母 -> {type, floor}
var meta := {}
var doors := []           # {p, horiz, x, y}
var err := []
var tips := []; var entries := []; var waves := []; var car := {}; var org := {}
func v_i(x, y): return y * (w + 1) + x
func h_i(x, y): return y * w + x
func cell(x, y) -> String: return room[y][x] if x >= 0 and y >= 0 and x < w and y < h else "."
func gv(x, y) -> int: return V[y * (w + 1) + x] if x >= 0 and y >= 0 and x <= w and y < h else 0
func gh(x, y) -> int: return H[y * w + x] if x >= 0 and y >= 0 and x < w and y <= h else 0
static func parse(txt: String) -> Level:
	var L := Level.new(); var mode := ""; var rows := []; var ents := []; var edges := []; var ats := []
	for raw in txt.split("\n"):
		var ln := raw.strip_edges(false, true)
		if ln == "map": mode = "map"; continue
		if ln == "ents": mode = "ents"; continue
		if ln == "end": mode = ""; continue
		if mode == "map": rows.append(ln); continue
		if mode == "ents": ents.append(ln); continue
		if ln.strip_edges() == "" or ln.begins_with("#"): continue
		var a := ln.split(" ", false)
		match a[0]:
			"room": for c in a[1]: L.rooms[c] = {type=a[2], floor=a[3] if a.size() > 3 else ""}
			"door", "open", "glass", "dry", "wide": edges.append(a)
			"size":
				rows = []
				for i in int(a[2]): rows.append(".".repeat(int(a[1])))
			"rect":
				# rect 字母 类型 x y 宽 高
				L.rooms[a[1]] = {type=a[2], floor=a[7] if a.size() > 7 else ""}; var rx := int(a[3]); var ry := int(a[4]); var rw := int(a[5])
				if not L.org.has(a[1]): L.org[a[1]] = Vector2(rx, ry)
				for i in range(ry, ry + int(a[6])): rows[i] = rows[i].substr(0, rx) + String(a[1]).repeat(rw) + rows[i].substr(rx + rw)
			"at", "start", "tip", "entry", "car", "exit", "pop", "loot", "tape": ats.append(a)
			"wave": L.waves.append(a.slice(1))
			_: L.meta[a[0]] = " ".join(a.slice(1))
	L.h = rows.size()
	for r in rows: L.w = maxi(L.w, r.length())
	for r in rows: L.room.append(r.rpad(L.w, "."))
	L.V.resize((L.w + 1) * L.h); L.H.resize(L.w * (L.h + 1))
	for y in L.h:
		for x in L.w + 1:
			if L.cell(x - 1, y) != L.cell(x, y): L.V[L.v_i(x, y)] = SOLID
	for y in L.h + 1:
		for x in L.w:
			if L.cell(x, y - 1) != L.cell(x, y): L.H[L.h_i(x, y)] = SOLID
	for a in edges: L._edge(a)
	for y in ents.size():
		var s: String = ents[y]; var x := 0
		while x < s.length():
			var c := s[x]; var p := Vector2(x + .5, y + .5); var nx := s[x + 1] if x + 1 < s.length() else ""
			if c == "." or c == " ": pass
			elif c == "P": L.start = p
			elif c == "X": L.exit_p = p
			elif Defs.E.has(c):
				var sp := {t=c, p=p, ang=0.0, beh="idle"}
				if nx == ">": sp.ang = 0.0; x += 1
				elif nx == "<": sp.ang = PI; x += 1
				elif nx == "^": sp.ang = -PI / 2; x += 1
				elif nx == "_": sp.ang = PI / 2; x += 1
				elif nx == "*": sp.beh = "patrol"; x += 1
				elif nx == "%": sp.beh = "wander"; x += 1
				else: sp.beh = "door"
				L.spawns.append(sp)
			elif c >= "1" and c <= "9":
				L.items.append({id=L.meta.get("w" + c, "pistol"), p=p})
			elif L.meta.has("p" + c): L.add_prop(L.meta["p" + c], p, 0.)
			else: L.err.append("不认识的字符 %s 在 %d,%d" % [c, x, y])
			x += 1
	for a in ats: L._at(a)
	for s in L.spawns:
		if s.beh == "door": s.ang = L._face_door(s.p); s.beh = "idle"
	return L
var tape_p := Vector2.ZERO
const ANG := {">": 0., "<": PI, "^": -PI / 2, "v": PI / 2, "_": PI / 2}
# pop 房间 敌人…：房间里自己找位置站开；loot 房间 武器…
func _spread(c: String, n: int) -> Array:
	var r := RandomNumberGenerator.new(); r.seed = hash(c) + w * 31 + h * 7 + spawns.size(); var cs := []
	for y in h: for x in w: if cell(x, y) == c: cs.append(Vector2(x + .5, y + .5))
	var out := []; var used := []; for s in spawns: used.append(s.p)
	for s in items: used.append(s.p)
	for i in n:
		var b = cs[r.randi() % cs.size()]; var bs := -30.
		for k in 26:
			var p: Vector2 = cs[r.randi() % cs.size()]; var m := 9.
			for u in used: m = minf(m, u.distance_to(p))
			if start != Vector2.ZERO: m = minf(m, start.distance_to(p) * .45)
			for u in props: if absf(u.p.x - p.x) < u.s.x + .6 and absf(u.p.y - p.y) < u.s.y + .6: m = -20.
			var edge := 0.; for o in [Vector2.RIGHT, Vector2.LEFT, Vector2.UP, Vector2.DOWN]: if cell(int(p.x + o.x), int(p.y + o.y)) != c: edge += .5
			m = minf(m, 4.) - edge * .4 + r.randf() * .8
			if m > bs: bs = m; b = p
		used.append(b); out.append(b)
	return out
func _at(a):
	if a[0] == "pop" or a[0] == "loot":
		if not org.has(a[1]): err.append("没有房间 " + a[1]); return
		var ps := _spread(a[1], a.size() - 2)
		for k in a.size() - 2:
			var q: String = a[k + 2]
			if a[0] == "loot": items.append({id=q, p=ps[k]}); if not Defs.W.has(q): err.append("没有武器 " + q)
			if a[0] == "loot": continue
			if not Defs.E.has(q[0]): err.append("没有敌人 " + q); continue
			var m := q.substr(1); var s := {t=q[0], p=ps[k], ang=0., beh="door"}
			if ANG.has(m): s.ang = ANG[m]; s.beh = "idle"
			elif m == "*": s.beh = "patrol"
			elif m == "%": s.beh = "wander"
			spawns.append(s)
		return
	var i := 1 if a[0] in ["start", "tip", "entry", "exit", "tape"] else 2
	if a[0] == "car":
		# car 边 位置 ：罗克珊撞穿外墙停在这里
		var k := float(a[2]); var d: Vector2 = {"W": Vector2.RIGHT, "E": Vector2.LEFT, "N": Vector2.DOWN, "S": Vector2.UP}[a[1]]; var p: Vector2 = {"W": Vector2(1.15, k), "E": Vector2(w - 1.15, k), "N": Vector2(k, 1.15), "S": Vector2(k, h - 1.15)}[a[1]]; var o: Vector2 = {"W": Vector2(0, 0), "E": Vector2(w, 0), "N": Vector2(0, 0), "S": Vector2(0, h)}[a[1]]
		for j in 2:
			if d.x != 0: V[v_i(int(o.x), int(k) - 1 + j)] = NONE
			else: H[h_i(int(k) - 1 + j, int(o.y))] = NONE
		add_prop("roxanne", p, d.angle() - PI / 2); car = {p=p, d=d, i=props.size() - 1}
		if exit_p == Vector2.ZERO: exit_p = p + d.orthogonal() * 1.75 + d * .3
		return
	if not org.has(a[i]):
		err.append("没有房间 " + a[i])
		return
	var p: Vector2 = org[a[i]] + Vector2(float(a[i + 1]) + .5, float(a[i + 2]) + .5)
	if cell(int(p.x), int(p.y)) != a[i]: err.append("%s 不在房间 %s 里" % [" ".join(a), a[i]])
	match a[0]:
		"start": start = p
		"exit": exit_p = p
		"tape": tape_p = p
		"entry": entries.append(p)
		"tip": tips.append({p=p, r=float(a[4]), s=" ".join(a.slice(5))})
		"at":
			var c: String = a[1]; var m: String = a[5] if a.size() > 5 else ""
			if c.begins_with("!"):
				items.append({id=c.substr(1), p=p}); if not Defs.W.has(c.substr(1)): err.append("没有武器 " + c)
			elif c.begins_with("+"): add_prop(c.substr(1), p + (Vector2(.5, 0) if m.contains("h") else Vector2.ZERO), {"": 0., "h": 0., "r": PI / 2, "u": PI, "l": -PI / 2, "hu": PI}.get(m, 0.))
			else:
				var s := {t=c, p=p, ang=0., beh="idle"}; if not Defs.E.has(c): err.append("没有敌人 " + c)
				match m:
					">": s.ang = 0.
					"<": s.ang = PI
					"^": s.ang = -PI / 2
					"v": s.ang = PI / 2
					"*": s.beh = "patrol"
					"%": s.beh = "wander"
					_: s.beh = "door"
				spawns.append(s)
func add_prop(id: String, p: Vector2, rot := 0.0):
	var d: Dictionary = Props.D.get(id, {})
	if d.is_empty():
		err.append("没有道具 " + id)
		return
	var s := Vector2(d.s[0], d.s[1]) / 2.
	if absf(fposmod(rot, PI) - PI / 2) < .1: s = Vector2(s.y, s.x)
	props.append({id=id, p=p, s=s, tall=d.get("tall", false), rot=rot, light=d.get("light", false), flat=d.get("flat", false)})
func _pairs(a: String, b: String) -> Array:
	var out := []
	for x in w + 1:
		for y in h:
			var l := cell(x - 1, y); var r := cell(x, y)
			if (l == a and r == b) or (l == b and r == a): out.append([0, x, y])
	for y in h + 1:
		for x in w:
			var u := cell(x, y - 1); var d := cell(x, y)
			if (u == a and d == b) or (u == b and d == a): out.append([1, x, y])
	return out
func sete(e, t):
	if e[0] == 0: V[v_i(e[1], e[2])] = t
	else: H[h_i(e[1], e[2])] = t
func _edge(a) -> void:
	var ps := _pairs(a[1], a[2])
	if ps.is_empty():
		err.append("%s 和 %s 不相邻" % [a[1], a[2]])
		return
	var f0 := float(a[3]) if a.size() > 3 else .5
	if a[0] == "glass" or a[0] == "dry":
		var f1 := float(a[4]) if a.size() > 4 else f0
		if a.size() <= 3: f0 = 0.; f1 = 1.
		var i0 := clampi(int(f0 * ps.size()), 0, ps.size() - 1); var i1 := clampi(int(ceil(f1 * ps.size())) - 1, i0, ps.size() - 1)
		for i in range(i0, i1 + 1): sete(ps[i], GLASS if a[0] == "glass" else DRY)
		return
	var i := clampi(int(f0 * ps.size()), 0, ps.size() - 1)
	if a[0] == "open":
		sete(ps[i], NONE)
		return
	if a[0] == "wide":
		var n := int(a[4]) if a.size() > 4 else 2
		for j in range(i - n / 2, i - n / 2 + n): if j >= 0 and j < ps.size() and ps[j][0] == ps[i][0]: sete(ps[j], NONE)
		return
	sete(ps[i], DOOR)
func _face_door(p: Vector2) -> float:
	var c := cell(int(p.x), int(p.y)); var best := 1e9; var an := 0.
	for x in w + 1:
		for y in h:
			if (gv(x, y) == DOOR or gv(x, y) == NONE) and (cell(x - 1, y) == c) != (cell(x, y) == c):
				var q := Vector2(x, y + .5); if q.distance_to(p) < best: best = q.distance_to(p); an = (q - p).angle()
	for y in h + 1:
		for x in w:
			if (gh(x, y) == DOOR or gh(x, y) == NONE) and (cell(x, y - 1) == c) != (cell(x, y) == c):
				var q := Vector2(x + .5, y); if q.distance_to(p) < best: best = q.distance_to(p); an = (q - p).angle()
	return an
