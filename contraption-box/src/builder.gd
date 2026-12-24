class_name Builder extends Node3D
## 建造器：点面吸附、镜像、撤销重做、改键与滑杆。
signal changed; signal picked(i: int)
var bp: Array = []; var cur := "wood"; var spin := 0; var mirror := false; var sel := -1; var enabled := true
var stage: Stage; var cam: Camera3D; var allowed: Array = []; var inv = null; var cap := -1 ## inv: 远行零件数；cap: 造价上限
var undo_: Array = []; var redo_: Array = []; var nodes: Array = []; var ghosts: Array = []; var plate: MeshInstance3D; var ay := 0.0; var pos_ok := false; var why := ""; var hov := {}; var over_ui := false
var g_ok: StandardMaterial3D; var g_no: StandardMaterial3D; var g_sel: StandardMaterial3D; var g_del: StandardMaterial3D
func _ready() -> void:
	var mk := func(c: Color) -> StandardMaterial3D:
		var m := StandardMaterial3D.new(); m.albedo_color = c; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; return m
	g_ok = mk.call(Color(.55, 1, .6, .5)); g_no = mk.call(Color(1, .35, .25, .45)); g_sel = mk.call(Color(1, .85, .35, .32)); g_del = mk.call(Color(1, .5, .3, .3))
	plate = MeshInstance3D.new(); var im := ImmediateMesh.new(); plate.mesh = im; plate.material_override = mk.call(Color(1, .95, .8, .38)); add_child(plate)
func reset(b: Array) -> void: bp = b.duplicate(true); undo_.clear(); redo_.clear(); sel = -1; rebuild(true)
func bounds() -> Vector3i: return stage.build
func _grid() -> void:
	var im: ImmediateMesh = plate.mesh; im.clear_surfaces(); im.surface_begin(Mesh.PRIMITIVE_LINES); var b := bounds(); var hx := b.x / 2.0; var hz := b.z / 2.0
	for i in b.x + 1: im.surface_add_vertex(Vector3(-hx + i, 0, -hz)); im.surface_add_vertex(Vector3(-hx + i, 0, hz))
	for i in b.z + 1: im.surface_add_vertex(Vector3(-hx, 0, -hz + i)); im.surface_add_vertex(Vector3(hx, 0, -hz + i))
	im.surface_end(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for v in [Vector3(-.7, 0, -hz - .3), Vector3(.7, 0, -hz - .3), Vector3(0, 0, -hz - 1.6)]: im.surface_add_vertex(v)
	im.surface_end()
func base_y() -> float: return gy(stage.start.x, stage.start.z)
func gy(x: float, z: float) -> float: var h := stage.height(x, z); return maxf(h, stage.water - .55) if stage.water > -1e8 else h
func ground_max() -> float: ## 车身覆盖范围内最高的地面
	var m := base_y()
	for e in bp: var c := Blueprint.vi(e.c); m = maxf(m, gy(stage.start.x + c.x, stage.start.z + c.z))
	return m
func launch_xf() -> Transform3D: return Transform3D(Basis.IDENTITY, Vector3(stage.start.x, ground_max() - Blueprint.bottom(bp) + .06, stage.start.z))
static func part_node(e: Dictionary, over: Material = null) -> Node3D:
	var n := Node3D.new(); n.transform = Transform3D(Db.basis_of(int(e.r)), Vector3(Blueprint.vi(e.c)))
	for m in [e.id, e.id + "_base"]:
		var k: String = m
		if k == "bigwheel_base" and not Db.meshes.has(k): k = "wheel_base"
		if Db.meshes.has(k): var i := MeshInstance3D.new(); i.mesh = Db.meshes[k]; i.material_override = over; n.add_child(i)
	return n
func rebuild(snap := false) -> void:
	for n in nodes: n.queue_free()
	nodes.clear(); var bad: Array = Blueprint.solve(bp).orphans
	for i in bp.size():
		var n := part_node(bp[i], g_no if i in bad else null); add_child(n); nodes.append(n)
	if sel >= bp.size(): sel = -1
	if sel >= 0: var h := part_node(bp[sel], g_sel); h.scale *= 1.05; nodes[sel].get_parent().add_child(h); nodes.append(h)
	ay = launch_xf().origin.y; if snap: position = Vector3(stage.start.x, ay, stage.start.z)
	for bd in stage.w.bodies:
		if bd.has_meta("cargo"): bd.position = Vector3(stage.start.x, ay + 1.04, stage.start.z); for c in bd.chunks: stage.w.vis_set(c, bd.transform)
	_grid(); changed.emit()
func _process(dt: float) -> void:
	if not visible or stage == null: return
	position.y = lerpf(position.y, ay, minf(1, dt * 14)); plate.position.y = base_y() - position.y + .04
	for g in ghosts: g.queue_free()
	ghosts.clear(); hov = {}
	if not enabled or over_ui or cam == null: return
	hov = _ray(get_viewport().get_mouse_position())
	if hov.is_empty(): return
	if cur == "":
		if hov.i >= 0: var g := part_node(bp[hov.i], g_sel); g.scale *= 1.04; add_child(g); ghosts.append(g)
		return
	for e in make(hov): var ok := check(e) == ""; var g := part_node(e, g_ok if ok else g_no); g.scale *= 1.02; add_child(g); ghosts.append(g)
func _ray(m: Vector2) -> Dictionary:
	var o := to_local(cam.project_ray_origin(m)); var d := cam.project_ray_normal(m); var best := 1e9; var r := {}
	for i in bp.size():
		for c in Db.cells_of(bp[i].id, Blueprint.vi(bp[i].c), int(bp[i].r)):
			var bx := AABB(Vector3(c) - Vector3.ONE * .5, Vector3.ONE); var h = bx.intersects_ray(o, d)
			if h == null: continue
			var t: float = (h - o).length()
			if t < best:
				best = t; var q: Vector3 = h - Vector3(c); var a := q.abs(); var n := Vector3i.ZERO
				if a.x > a.y and a.x > a.z: n.x = int(signf(q.x))
				elif a.y > a.z: n.y = int(signf(q.y))
				else: n.z = int(signf(q.z))
				r = {i = i, c = c, n = n}
	return r
func orient(id: String, n: Vector3i) -> int:
	if Db.parts[id].faces in ["nofront", "notop"]: return spin
	if Db.parts[id].faces == "all" and not Db.parts[id].has("joint") and Db.parts[id].cells.size() == 1: return spin
	return Db.up_index(Vector3(n)) * 4 + spin
func make(h: Dictionary) -> Array:
	var c: Vector3i = h.c + h.n; var e := Blueprint.entry(cur, c, orient(cur, h.n), h.c); var out := [e]
	if mirror and c.x != 0:
		var m := e.duplicate(true); m.c[0] = -c.x; m.pc = [-h.c.x, h.c.y, h.c.z]; m.r = Db.mirror_rot(int(e.r)); out.append(m)
	return out
func count(id: String) -> int: return bp.filter(func(e): return e.id == id).size()
func check(e: Dictionary) -> String:
	var b := bounds(); var m := Blueprint.cellmap(bp)
	for c in Db.cells_of(e.id, Blueprint.vi(e.c), int(e.r)):
		if m.has(c): return "这里已经有部件了"
		if absi(c.x) > b.x / 2 or absi(c.z) > b.z / 2 or c.y > b.y - 2 or c.y < -4: return "超出了工作台的范围"
	if stage.has_meta("cargo") and Vector3i(0, 1, 0) in Db.cells_of(e.id, Blueprint.vi(e.c), int(e.r)): return "这一格要留给货物"
	var ok := false; var cs := Db.cells_of(e.id, Blueprint.vi(e.c), int(e.r))
	for c in cs: for d in Blueprint.DIRS: if m.has(c + d) and Blueprint.face(e, c, d) != "" and Blueprint.face(bp[m[c + d]], c + d, -d) != "": ok = true
	if not ok: return "这一面接不上"
	if inv != null and count(e.id) >= int(inv.get(e.id, 0)): return "手头没有更多这种零件了"
	if cap > 0 and Blueprint.cost(bp) + int(Db.parts[e.id].cost) > cap: return "超出造价上限了"
	if bp.size() >= 160: return "部件太多了"
	return ""
func push() -> void: undo_.append(bp.duplicate(true)); redo_.clear(); if undo_.size() > 80: undo_.pop_front()
func click(m: Vector2) -> String:
	var h := _ray(m)
	if h.is_empty(): sel = -1; picked.emit(-1); rebuild(); return ""
	if cur == "": sel = h.i; picked.emit(sel); Sfx.play("click", -6); rebuild(); return ""
	var L := make(h); var why_ := check(L[0])
	if why_ != "": Sfx.play("fail", -14, 1.6); return why_
	push(); for e in L: if check(e) == "": bp.append(e)
	sel = -1; picked.emit(-1); Sfx.play("place", -3, randf_range(.92, 1.12)); rebuild(); return ""
func erase_at(m: Vector2) -> void: var h := _ray(m); if not h.is_empty(): erase(h.i)
func erase(i: int) -> void:
	if i <= 0 or bp[i].id == "core": Sfx.play("fail", -14, 1.6); return
	push(); var c := Blueprint.vi(bp[i].c); bp.remove_at(i)
	if mirror and c.x != 0: for j in range(bp.size() - 1, 0, -1): if Blueprint.vi(bp[j].c) == Vector3i(-c.x, c.y, c.z): bp.remove_at(j)
	var bad: Array = Blueprint.solve(bp).orphans; bad.sort(); bad.reverse()
	for k in bad: bp.remove_at(k)
	sel = -1; picked.emit(-1); Sfx.play("remove", -4); rebuild()
func pick_at(m: Vector2) -> String: ## 吸管
	var h := _ray(m); return bp[h.i].id if not h.is_empty() and bp[h.i].id != "core" else ""
func turn_sel() -> void:
	if sel <= 0: return
	push(); bp[sel].r = (int(bp[sel].r) & ~3) | ((int(bp[sel].r) + 1) & 3); Sfx.play("ratchet", -8, 1.4); rebuild()
func undo() -> void: if undo_: redo_.append(bp); bp = undo_.pop_back(); sel = -1; picked.emit(-1); Sfx.play("remove", -8, 1.2); rebuild()
func redo() -> void: if redo_: undo_.append(bp); bp = redo_.pop_back(); sel = -1; picked.emit(-1); Sfx.play("place", -8, 1.2); rebuild()
func load_bp(b: Array) -> void: push(); bp = b.duplicate(true); sel = -1; picked.emit(-1); rebuild()
