class_name Stage extends Node3D
## 微缩木匣舞台：地形、建筑拼装、布景。关卡用它的积木式接口搭建。
var w: World; var size := Vector2(30, 40); var feats: Array = []; var theme := "grass"; var paths: Array = []; var start := Vector3(0, 0, 14); var structs := {}; var goals: Array = []; var zones: Array = []; var rng := RandomNumberGenerator.new()
var _cur := {}; var _o := Vector3.ZERO; var _yaw := 0.0; var _name := ""; var water := -1e9; var build := Vector3i(9, 8, 11); var extras: Array = []; var ground_body: StaticBody3D
const TH := {
	grass = {a = Color("#8fb04a"), b = Color("#6f9a3e"), side = Color("#9a6b44"), path = Color("#d2b07a"), tex = "sparse_grass_Diffuse", tuft = Color("#9cc04f"), n = "carpentry"},
	sand = {a = Color("#cfae70"), b = Color("#bb9252"), side = Color("#b0824e"), path = Color("#c79a5e"), tex = "coast_sand_01_Diffuse", tuft = Color("#b7b35a")},
	snow = {a = Color("#cdd6de"), b = Color("#b4c3d1"), side = Color("#8795a5"), path = Color("#b9a68e"), tex = "coast_sand_01_Diffuse", tuft = Color("#dfe9ee")},
	stone = {a = Color("#9aa39c"), b = Color("#7f8a86"), side = Color("#5d6468"), path = Color("#b5aa95"), tex = "gravel_ground_01_Diffuse", tuft = Color("#8a9f63")},
	dusk = {a = Color("#8a7f4e"), b = Color("#6c6a42"), side = Color("#70503c"), path = Color("#b08a60"), tex = "sparse_grass_Diffuse", tuft = Color("#a59a52")}}

# ---------- 地形 ----------
func hill(x: float, z: float, r: float, h: float) -> void: feats.append(["hill", x, z, r, h])
func mesa(x: float, z: float, rx: float, rz: float, h: float, edge := 2.0) -> void: feats.append(["mesa", x, z, rx, rz, h, edge])
func ridge(z: float, wz: float, h: float) -> void: feats.append(["ridge", z, wz, h])
func trench(z: float, wz: float, d: float, edge := .8) -> void: feats.append(["trench", z, wz, d, edge])
func bumps(z0: float, z1: float, h: float, f := 1.2) -> void: feats.append(["bumps", z0, z1, h, f])
func path(pts: Array, wd := 2.2) -> void: paths.append([pts, wd])
func height(x: float, z: float) -> float:
	var y := 0.0
	for f in feats:
		match f[0]:
			"hill": var d: float = Vector2(x - f[1], z - f[2]).length() / f[3]; if d < 1: y += f[4] * (1 - d * d) * (1 - d * d)
			"mesa": var d: float = maxf(absf(x - f[1]) - f[3], absf(z - f[2]) - f[4]); y += f[5] * (1 - smoothstep(0, f[6], d))
			"ridge": var d: float = absf(z - f[1]) / f[2]; if d < 1: y += f[3] * (.5 + .5 * cos(d * PI))
			"trench": var d: float = absf(z - f[1]) - f[2]; y -= f[3] * (1 - smoothstep(0, f[4], d))
			"bumps": if z > f[1] and z < f[2]: y += f[3] * absf(sin(z * f[4])) * (.7 + .3 * sin(x * 1.1)) * smoothstep(0, 1, minf(z - f[1], f[2] - z))
	return y
func _pathk(x: float, z: float) -> float:
	var k := 0.0
	for p in paths:
		for i in p[0].size() - 1:
			var q := Geometry2D.get_closest_point_to_segment(Vector2(x, z), p[0][i], p[0][i + 1]); k = maxf(k, 1 - smoothstep(p[1] * .4, p[1] * .62, q.distance_to(Vector2(x, z)) + sin(x * 3.1 + z * 2.3) * .12))
	return k
func build_ground() -> void:
	var th: Dictionary = TH[theme]; var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var r := .5; var nx := int(size.x / r); var nz := int(size.y / r); var ns := FastNoiseLite.new(); ns.frequency = .09; ns.seed = 5
	for j in nz + 1:
		for i in nx + 1:
			var x := -size.x / 2 + i * r; var z := -size.y / 2 + j * r; var y := height(x, z); var sl := Vector2(height(x + .3, z) - height(x - .3, z), height(x, z + .3) - height(x, z - .3)).length() / .6
			var c: Color = th.a.lerp(th.b, clampf(ns.get_noise_2d(x, z) * 1.6 + .5, 0, 1)); c = c.lerp(th.path, _pathk(x, z)); c = c.lerp(th.side, smoothstep(.55, 1.1, sl))
			if water > -1e8 and y < water + .25: c = c.lerp(Color("#d9c08a"), clampf((water + .25 - y) * 3, 0, .85))
			var e := minf(minf(i, nx - i), minf(j, nz - j)) * r; c = c.darkened(.25 * (1 - smoothstep(0, 1.2, e)))
			st.set_color(c); st.set_uv(Vector2(x, z) * .12); st.add_vertex(Vector3(x, y, z))
	for j in nz:
		for i in nx: var a := j * (nx + 1) + i; for k in [a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1]: st.add_index(k)
	st.generate_normals(); st.generate_tangents(); var mesh := st.commit(); var mi := MeshInstance3D.new(); mi.mesh = mesh; _skirt(th, r, nx, nz)
	var m := ShaderMaterial.new(); m.shader = load("res://src/ground.gdshader"); m.set_shader_parameter("tex", load("res://assets/tex/%s.jpg" % th.tex)); mi.material_override = m; add_child(mi)
	ground_body = StaticBody3D.new(); ground_body.collision_layer = Db.L.GROUND; ground_body.collision_mask = 0; ground_body.physics_material_override = PhysicsMaterial.new(); ground_body.physics_material_override.friction = 1.0
	var cs := CollisionShape3D.new(); cs.shape = mesh.create_trimesh_shape(); ground_body.add_child(cs)
	for b in [[Vector3(size.x + 3, 14, 1.4), Vector3(0, 1.5, size.y / 2 + .7)], [Vector3(size.x + 3, 14, 1.4), Vector3(0, 1.5, -size.y / 2 - .7)], [Vector3(1.4, 14, size.y + 3), Vector3(size.x / 2 + .7, 1.5, 0)], [Vector3(1.4, 14, size.y + 3), Vector3(-size.x / 2 - .7, 1.5, 0)]]:
		var c := CollisionShape3D.new(); c.shape = Db.box(b[0]); c.position = b[1]; ground_body.add_child(c)
	var tb := CollisionShape3D.new(); tb.shape = Db.box(Vector3(400, 2, 400)); tb.position.y = -7.0; ground_body.add_child(tb)
	add_child(ground_body); _tufts(th); w.fx.ground = height
	if water > -1e8:
		var q := PlaneMesh.new(); q.size = size; q.subdivide_width = 40; q.subdivide_depth = 60; var wm := MeshInstance3D.new(); wm.mesh = q; var sm := ShaderMaterial.new(); sm.shader = load("res://src/water.gdshader"); wm.material_override = sm; wm.position.y = water; add_child(wm); w.water_y = water
func _skirt(th: Dictionary, r: float, nx: int, nz: int) -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var X := size.x / 2; var Z := size.y / 2
	for e in [[Vector3(-X, 0, Z), Vector3(1, 0, 0), nx, Vector3(0, 0, 1)], [Vector3(X, 0, -Z), Vector3(-1, 0, 0), nx, Vector3(0, 0, -1)], [Vector3(X, 0, Z), Vector3(0, 0, -1), nz, Vector3(1, 0, 0)], [Vector3(-X, 0, -Z), Vector3(0, 0, 1), nz, Vector3(-1, 0, 0)]]:
		for i in e[2]:
			var a: Vector3 = e[0] + e[1] * i * r; var b: Vector3 = e[0] + e[1] * (i + 1) * r; var ya := height(a.x, a.z); var yb := height(b.x, b.z)
			if maxf(ya, yb) < .3: continue
			st.set_normal(e[3])
			for v in [[a, ya], [b, yb], [b, -1.0], [a, ya], [b, -1.0], [a, -1.0]]:
				var k: float = clampf((v[1] - v[0].y) / 6.0, 0, 1); st.set_color(th.side.darkened(.35 - k * .3)); st.set_uv(Vector2(v[0].x + v[0].z, v[1]) * .12); st.add_vertex(Vector3(v[0].x, v[1], v[0].z))
	var mi := MeshInstance3D.new(); mi.mesh = st.commit()
	if mi.mesh.get_surface_count() == 0: mi.free(); return
	var m := ShaderMaterial.new(); m.shader = load("res://src/ground.gdshader"); m.set_shader_parameter("tex", load("res://assets/tex/gravel_ground_01_Diffuse.jpg")); mi.material_override = m; add_child(mi)
func _tufts(th: Dictionary) -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in 5:
		var a := k * 1.3; var o := Vector3(cos(a), 0, sin(a)) * .12; var d := Vector3(cos(a + 1.5), 0, sin(a + 1.5)) * .035; var tip := o * 2.2 + Vector3.UP * (.26 + .06 * (k % 3))
		for v in [[o - d, .45], [o + d, .45], [tip, 1.15]]: st.set_color(Color(v[1], v[1], v[1])); st.set_normal(Vector3.UP); st.add_vertex(v[0])
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = st.commit(); var L := []; var n := int(size.x * size.y * (1.0 if OS.has_feature("web") else 2.2))
	for i in n:
		var x := rng.randf_range(-size.x / 2 + .4, size.x / 2 - .4); var z := rng.randf_range(-size.y / 2 + .4, size.y / 2 - .4)
		if _pathk(x, z) > .3 or sin(x * .7) * cos(z * .6) + rng.randf() * .8 < .25: continue
		var y := height(x, z)
		if y < water + .2 or absf(height(x + .3, z) - y) > .22 or absf(height(x, z + .3) - y) > .22: continue
		if Vector2(x - start.x, z - start.z).length() < 3.0: continue
		L.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.6, 1.25)), Vector3(x, y, z)))
	mm.instance_count = L.size()
	for i in L.size(): mm.set_instance_transform(i, L[i]); mm.set_instance_color(i, th.tuft * rng.randf_range(.8, 1.15))
	var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var m := StandardMaterial3D.new(); m.vertex_color_use_as_albedo = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.roughness = .9; mi.material_override = m; add_child(mi)

# ---------- 拼装 ----------
func begin(n: String, x: float, z: float, yaw := 0.0, y = null) -> void:
	_name = n; _cur = {cells = {}, list = []}; _yaw = yaw; _o = Vector3(x, (height(x, z) if y == null else y) + .5, z)
func put(id: String, x: int, y: int, z: int, rot := 0, tag := "") -> Chunk:
	var d: Dictionary = Db.blocks[id]; var b := Basis(Vector3.UP, rot * PI / 2).orthonormalized(); var off := Vector3.ZERO; var cells := []
	if d.has("half"):
		off = b * Vector3(.5, 0, 0)
		for k in 3: for q in 2: cells.append(Vector3i(x, y + k, z) + Vector3i((b * Vector3(q, 0, 0)).round()))
	else: for c in d.cells: cells.append(Vector3i(x, y, z) + Vector3i((b * Vector3(c)).round()))
	for c in cells: if _cur.cells.has(c): return null
	var c := w.make_chunk(id, Transform3D(b, Vector3(x, y, z) + off)); c.tag = tag if tag != "" else _name; c.anchored = y <= 0
	for k in cells: _cur.cells[k] = c
	_cur.list.append([c, cells]); return c
func end(fixed := true) -> Assembly:
	if _cur.list.is_empty(): return null
	var L := []
	for e in _cur.list:
		L.append(e[0])
		for k in e[1]:
			for d in Blueprint.DIRS:
				var o = _cur.cells.get(k + d)
				if o and o != e[0] and not o in e[0].links: e[0].links.append(o); o.links.append(e[0])
	var b := Assembly.new(); b.name_ = _name; b.setup(w, L, "world", fixed, Transform3D(Basis(Vector3.UP, _yaw), _o))
	w.add_body(b); structs[_name] = {body = b, n = L.size(), chunks = L}; return b
func wall(x0: int, z0: int, x1: int, z1: int, h: int, o := {}) -> void:
	var n := maxi(absi(x1 - x0), absi(z1 - z0)); var dx := signi(x1 - x0); var dz := signi(z1 - z0); var m: String = o.get("m", "stone"); var y0: int = o.get("y", 0)
	for y in h:
		for i in n + 1:
			var id := m
			if m == "stone": id = "stoneb" if (i * 7 + y * 13) % 5 == 0 else "stone"
			if o.get("win", 0) > 0 and y == o.win and i % 3 == 1: id = "window" if m == "stone" else "plasterw"
			put(id, x0 + dx * i, y0 + y, z0 + dz * i)
	if o.get("battle", false): for i in n + 1: if i % 2 == 0 or o.battle is String: put("battle", x0 + dx * i, y0 + h, z0 + dz * i, 0 if dz == 0 else 1)
func tower(x: int, z: int, h: int, roof := true, o := {}) -> void:
	for y in h:
		for i in range(-1, 2):
			for j in range(-1, 2):
				if i == 0 and j == 0: 
					if y == h - 1: put("floor", x, y, z)
					continue
				var id := "stoneb" if (i * 3 + j * 5 + y * 7) % 4 == 0 else "stone"
				if y % 3 == 2 and (i == 0) != (j == 0): id = "window"
				if o.get("wood", false): id = "timber" if absi(i) + absi(j) == 2 else ("plank_" if false else "plaster")
				put(id, x + i, y, z + j)
	if roof:
		for i in [-1, 1]: for j in [-1, 1]: put("pillar", x + i, h, z + j)
		put("cone", x, h + 1, z)
	else: for i in range(-1, 2): for j in range(-1, 2): if (i + j) % 2 == 0 and (i != 0 or j != 0): put("battle", x + i, h, z + j)
func house(x: int, z: int, wd: int, dp: int, h: int, o := {}) -> void: ## 屋脊沿 x
	for y in h:
		for i in wd: for j in dp:
			if i == 0 or j == 0 or i == wd - 1 or j == dp - 1: put("plasterw" if y == h - 1 and (i + j) % 2 == 1 else "plaster", x + i, y, z + j)
	var y := h; var a := 0; var b := dp - 1
	while a < b:
		for i in wd: put("roof", x + i, y, z + a, 0); put("roof", x + i, y, z + b, 2)
		for j in range(a + 1, b): for i in wd: put("plaster" if i == 0 or i == wd - 1 else "timber", x + i, y, z + j)
		a += 1; b -= 1; y += 1
	if a == b: for i in wd: put("ridge", x + i, y, z + a)
func fig(kind: String, x: float, z: float, y = null, yaw := PI, post := true, tag := "") -> Figure:
	var f := Figure.new(); f.setup(w, kind, Vector3(x, height(x, z) if y == null else y, z), yaw); f.post = post; f.tag = tag; w.figures.append(f); w.add_child(f); return f
func loose(id: String, x: float, z: float, y := 0.0, yaw := 0.0, tag := "") -> Assembly:
	var b := w.spawn_single(id, Transform3D(Basis(Vector3.UP, yaw), Vector3(x, height(x, z) + .5 + y, z))); b.chunks[0].tag = tag; return b
func prop(n: String, x: float, z: float, s := 1.0, yaw := 0.0, solid := true, dy := 0.0) -> MeshInstance3D:
	var m := MeshInstance3D.new(); m.mesh = Db.props[n]; m.scale = Vector3.ONE * s; m.rotation.y = yaw; m.position = Vector3(x, height(x, z) - .04 + dy, z); add_child(m)
	if solid and not OS.has_feature("no_prop_col"):
		var a := m.mesh.get_aabb(); var c := CollisionShape3D.new(); var sh := CylinderShape3D.new(); sh.height = a.size.y * s; sh.radius = minf(a.size.x, a.size.z) * s * (.2 if n.begins_with("tree_") else .42); c.shape = sh; c.position = m.position + Vector3.UP * a.size.y * s / 2; extras.append(c)
	return m
func scatter(kinds: Array, n: int, s0: float, s1: float, keep: Callable, solid := false) -> void:
	for i in n:
		var x := rng.randf_range(-size.x / 2 + 1, size.x / 2 - 1); var z := rng.randf_range(-size.y / 2 + 1, size.y / 2 - 1)
		if _pathk(x, z) > .1 or height(x, z) < water + .3 or not keep.call(x, z): continue
		prop(kinds[rng.randi() % kinds.size()], x, z, rng.randf_range(s0, s1), rng.randf() * TAU, solid)
func finish() -> void: for c in extras: ground_body.add_child(c)
func frac(n: String) -> float: ## 建筑被拆毁比例
	if not structs.has(n): return 0.0
	var s = structs[n]; var ok := 0
	for c in s.chunks: if c.alive and c.body == s.body and c.body.fixed: ok += 1
	return 1.0 - float(ok) / s.n
