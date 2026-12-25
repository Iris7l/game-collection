class_name Kit
# shared helpers: loading models, ink materials, noise meshes
static var _mat_cache := {}
static var _tex := {}
static var toon: Shader = preload("res://shaders/ink_toon.gdshader")
static var ground_sh: Shader = preload("res://shaders/ground.gdshader")

static func mat(tex: Texture2D, tint := Color.WHITE, o := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = toon
	if tex == null: tex = white()
	m.set_shader_parameter("tex", tex)
	m.set_shader_parameter("tint", tint)
	for k in o: m.set_shader_parameter(k, o[k])
	return m

static func white() -> Texture2D:
	if not _tex.has("w"):
		var i := Image.create(4, 4, false, Image.FORMAT_RGB8); i.fill(Color.WHITE)
		_tex["w"] = ImageTexture.create_from_image(i)
	return _tex["w"]

static func inkify(n: Node, o := {}, tint := Color.WHITE) -> Array:
	# replaces every surface with the ink shader; returns materials
	var out := []
	for mi in find_meshes(n):
		for s in mi.mesh.get_surface_count():
			var src = mi.mesh.surface_get_material(s)
			var t: Texture2D = null; var c := Color.WHITE; var cut := 0.0
			if src is BaseMaterial3D:
				t = src.albedo_texture; c = src.albedo_color
				if src.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED: cut = 0.45
			var oo: Dictionary = o.duplicate()
			if cut > 0.0 and not oo.has("alpha_cut"): oo["alpha_cut"] = cut
			var key = null
			if o.get("share", true) and src:
				key = [src.get_instance_id(), str(o), tint]
			oo.erase("share")
			var m: ShaderMaterial
			if key and _mat_cache.has(key): m = _mat_cache[key]
			else:
				m = mat(t, c * tint, oo)
				if key: _mat_cache[key] = m
			mi.set_surface_override_material(s, m); out.append(m)
	return out

static func find_meshes(n: Node, acc: Array = []) -> Array:
	if n is MeshInstance3D and n.mesh: acc.append(n)
	for c in n.get_children(): find_meshes(c, acc)
	return acc

static func find_type(n: Node, t: String) -> Node:
	if n.is_class(t): return n
	for c in n.get_children():
		var r = find_type(c, t)
		if r: return r
	return null

static func env(name: String, o := {}, tint := Color.WHITE) -> Node3D:
	var s: PackedScene = load("res://assets/env/%s.glb" % name)
	var n: Node3D = s.instantiate()
	inkify(n, o, tint)
	return n

static func scatter(parent: Node3D, name: String, xf: Array, o := {}, tint := Color.WHITE) -> void:
	# MultiMesh instancing for foliage
	if xf.is_empty(): return
	var s: Node3D = load("res://assets/env/%s.glb" % name).instantiate()
	inkify(s, o, tint)
	for mi in find_meshes(s):
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D
		var mesh: Mesh = mi.mesh.duplicate()
		for i in mesh.get_surface_count(): mesh.surface_set_material(i, mi.get_surface_override_material(i))
		mm.mesh = mesh; mm.instance_count = xf.size()
		var local: Transform3D = mi.transform
		for i in xf.size(): mm.set_instance_transform(i, xf[i] * local)
		var mmi := MultiMeshInstance3D.new(); mmi.multimesh = mm; parent.add_child(mmi)
	s.free()

static func island(R: float, depth: float, seed_: int, o := {}, segs := 96) -> MeshInstance3D:
	var nz := FastNoiseLite.new(); nz.seed = seed_; nz.frequency = 0.9
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rings := [[0.0, 0.0], [0.35, 0.0], [0.7, 0.0], [0.9, 0.0], [0.955, 0.0], [0.985, -0.03], [1.0, -0.25], [1.02, -1.4], [0.94, -depth * .22], [1.0, -depth * .4], [0.82, -depth * .62], [0.8, -depth * .8], [0.55, -depth]]
	for ri in rings.size():
		for i in segs + 1:
			var a := TAU * (i % segs) / segs
			var k: float = rings[ri][0]; var y: float = rings[ri][1]
			var out := R * edge(a, nz)
			var jag := 0.0
			if ri >= 7: jag = nz.get_noise_3d(cos(a) * 4.0, y * .35, sin(a) * 4.0) * 0.17 + nz.get_noise_3d(cos(a) * 11.0, y * .2, sin(a) * 11.0) * .08
			var r := out * (k + jag)
			st.set_smooth_group(0)
			st.add_vertex(Vector3(cos(a) * r, y + (jag * 4.0 if ri >= 7 else 0.0), sin(a) * r))
	for ri in rings.size() - 1:
		for i in segs:
			var a := ri * (segs + 1) + i; var b := a + segs + 1
			for v in [a, b, a + 1, a + 1, b, b + 1]: st.add_index(v)
	st.generate_normals()
	var mdt := MeshDataTool.new(); mdt.create_from_surface(st.commit(), 0)
	for i in mdt.get_vertex_count():
		if mdt.get_vertex(i).y > -.01: mdt.set_vertex_normal(i, Vector3.UP)
	var am := ArrayMesh.new(); mdt.commit_to_surface(am)
	var mi := MeshInstance3D.new(); mi.mesh = am
	var m := ShaderMaterial.new(); m.shader = ground_sh
	for k in o: m.set_shader_parameter(k, o[k])
	mi.material_override = m
	return mi

static func edge(a: float, nz: FastNoiseLite) -> float:
	return 1.0 + nz.get_noise_2d(cos(a) * 1.3, sin(a) * 1.3) * 0.16

static func smooth_unshaded(col: Color, add := true) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = col; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	if add: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	return m
