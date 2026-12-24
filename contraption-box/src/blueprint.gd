class_name Blueprint
## 图纸：Array[{id, c:[x,y,z], r, pc:[..], k:{}, v}]，负责求解连接与分组。
const DIRS := [Vector3i(1,0,0), Vector3i(-1,0,0), Vector3i(0,1,0), Vector3i(0,-1,0), Vector3i(0,0,1), Vector3i(0,0,-1)]
static func vi(a) -> Vector3i: return a if a is Vector3i else Vector3i(int(a[0]), int(a[1]), int(a[2]))
static func entry(id: String, c: Vector3i, r := 0, pc = null) -> Dictionary:
	var e := {id = id, c = [c.x, c.y, c.z], r = r}
	if pc != null: e.pc = [pc.x, pc.y, pc.z]
	return e
## 某格朝 dir 方向能否连接；返回 "" / "base" / "head"
static func face(e: Dictionary, cell: Vector3i, dir: Vector3i) -> String:
	var d: Dictionary = Db.parts[e.id]; var b := Db.basis_of(int(e.r)); var l := Vector3i((b.inverse() * Vector3(dir)).round()); var root := cell == vi(e.c)
	if l == Vector3i(0,-1,0) and root: return "base"
	match d.faces:
		"base": return ""
		"nofront": return "" if l == Vector3i(0,0,-1) else "head"
		"notop": return "" if l.y > 0 or l.z < 0 else "head"
	return "head"
static func cellmap(bp: Array) -> Dictionary:
	var m := {}
	for i in bp.size(): for c in Db.cells_of(bp[i].id, vi(bp[i].c), int(bp[i].r)): m[c] = i
	return m
static func solve(bp: Array) -> Dictionary:
	var n := bp.size(); var m := cellmap(bp); var uf := range(n * 2)
	var find := func(x: int) -> int:
		while uf[x] != x: uf[x] = uf[uf[x]]; x = uf[x]
		return x
	for i in n: if not Db.parts[bp[i].id].has("joint"): uf[i * 2 + 1] = i * 2
	var nb := []
	for i in n:
		var L := []
		for c in Db.cells_of(bp[i].id, vi(bp[i].c), int(bp[i].r)):
			for d in DIRS:
				var j: int = m.get(c + d, -1)
				if j < 0 or j == i: continue
				var a := face(bp[i], c, d); var b := face(bp[j], c + d, -d)
				if a != "" and b != "": L.append([j, a, b, c + d])
		nb.append(L)
	var done := {}; var links := []
	if n: done[0] = true
	var node := func(i: int, s: String) -> int: return i * 2 + (1 if s == "head" else 0)
	var ch := true
	while ch:
		ch = false
		for i in n:
			if done.has(i): continue
			var par = null
			for q in nb[i]:
				if not done.has(q[0]): continue
				if par == null: par = q
				if bp[i].has("pc") and vi(bp[i].pc) in Db.cells_of(bp[q[0]].id, vi(bp[q[0]].c), int(bp[q[0]].r)): par = q; break
			if par == null: continue
			done[i] = true; ch = true
			links.append([i, par[1], par[0], par[2]]); uf[find.call(node.call(i, par[1]))] = find.call(node.call(par[0], par[2]))
			for q in nb[i]:
				if done.has(q[0]) and q != par and find.call(node.call(i, q[1])) == find.call(node.call(q[0], q[2])): links.append([i, q[1], q[0], q[2]])
	var orphans := []
	for i in n: if not done.has(i): orphans.append(i)
	var g := []
	for i in n * 2: g.append(find.call(i))
	return {links = links, group = g, orphans = orphans}
static func cost(bp: Array) -> int:
	var c := 0
	for e in bp: c += int(Db.parts[e.id].cost)
	return c
static func mass(bp: Array) -> float:
	var c := 0.0
	for e in bp: c += Db.parts[e.id].mass
	return c
static func com(bp: Array) -> Vector3:
	var c := Vector3.ZERO
	for e in bp: c += Vector3(vi(e.c)) * Db.parts[e.id].mass
	return c / maxf(mass(bp), .01)
static func key(e: Dictionary, slot: String) -> int:
	if e.get("k", {}).has(slot): return int(e.k[slot])
	if e.id == "prop" and absf(Db.basis_of(int(e.r)).y.y) < .5: return KEY_W if slot == "up" else KEY_S
	for k in Db.parts[e.id].keys: if k[0] == slot: return k[1]
	return 0
## 最低点（相对 cell 0 原点），用于落地对齐
static func bottom(bp: Array) -> float:
	var lo := 1e9
	for e in bp:
		var b := Db.basis_of(int(e.r)); var o := Vector3(vi(e.c))
		for s in Db.part_shapes(e.id):
			var ab: AABB = (Transform3D(b, o) * s[1]) * s[0].get_debug_mesh().get_aabb() if not s[0] is CylinderShape3D else AABB()
			if s[0] is CylinderShape3D:
				var x: Transform3D = Transform3D(b, o) * s[1]; var ay := absf(x.basis.y.y); var h: float = ay * s[0].height * .5 + sqrt(maxf(0, 1 - ay * ay)) * s[0].radius; lo = minf(lo, x.origin.y - h)
			else: lo = minf(lo, ab.position.y)
	return lo
