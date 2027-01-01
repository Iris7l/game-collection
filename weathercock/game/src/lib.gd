class_name Lib
static var meshes := {}
static var mats := {}
static func mesh(n: String) -> ArrayMesh:
	if meshes.has(n):
		return meshes[n]
	var f := FileAccess.open("res://assets/mesh/%s.mesh.bin" % n, FileAccess.READ)
	if f == null:
		push_error("mesh? " + n)
		return ArrayMesh.new()
	var nv := f.get_32()
	var ni := f.get_32()
	var d := f.get_buffer(nv * 48).to_float32_array()
	var ix := f.get_buffer(ni * 4).to_int32_array()
	var p := PackedVector3Array()
	var no := PackedVector3Array()
	var c := PackedColorArray()
	var u := PackedVector2Array()
	p.resize(nv)
	no.resize(nv)
	c.resize(nv)
	u.resize(nv)
	for i in nv:
		var k := i * 12
		p[i] = Vector3(d[k], d[k+1], d[k+2])
		no[i] = Vector3(d[k+3], d[k+4], d[k+5])
		c[i] = Color(d[k+6], d[k+7], d[k+8], d[k+9])
		u[i] = Vector2(d[k+10], d[k+11])
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = p
	a[Mesh.ARRAY_NORMAL] = no
	a[Mesh.ARRAY_COLOR] = c
	a[Mesh.ARRAY_TEX_UV] = u
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	meshes[n] = m
	return m
static func smat(sh: String, params := {}, key := "") -> ShaderMaterial:
	var k := sh + key + str(params) if key == "" else sh + key
	if mats.has(k):
		return mats[k]
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/%s.gdshader" % sh)
	for q in params:
		m.set_shader_parameter(q, params[q])
	mats[k] = m
	return m
static func inst(n: String, mat: Material = null, par: Node = null, pos := Vector3.ZERO, yaw := 0.0, sc := 1.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh(n)
	mi.material_override = mat if mat else smat("prop")
	mi.position = pos
	mi.rotation.y = yaw
	mi.scale = Vector3.ONE * sc
	if par:
		par.add_child(mi)
	return mi
static func gset(n: StringName, v) -> void:
	RenderingServer.global_shader_parameter_set(n, v)
static func raw_tex(path: String, w: int, h: int, fmt: int) -> ImageTexture:
	return ImageTexture.create_from_image(Image.create_from_data(w, h, false, fmt, FileAccess.get_file_as_bytes(path)))
static func damp(a, b, k: float, dt: float):
	if a is int:
		a = float(a)
	if b is int:
		b = float(b)
	return lerp(a, b, 1.0 - exp(-k * dt))
