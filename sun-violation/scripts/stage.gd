class_name Stage extends Node3D
var g
var i := 0
var ground: MeshInstance3D
var gm: ShaderMaterial
var sc := Vector2.ZERO
var speed := 9.0
var props: Array = []
var now := 0.0
var flash := 0.0
var next_f := 4.0
var mats := {}
const CFG := [
	{"tex": "tex_desert", "tile": 34.0, "y": -9.0, "tint": Color(0.66, 0.58, 0.66), "fog": Color("6a3550"), "sun": Color("ffd9a8"), "shade": Color("6a4a78"), "light": Vector3(-0.7, 0.6, 0.3), "road": 3.6, "speed": 11.0, "haze": 0.30},
	{"tex": "tex_city", "tile": 32.0, "y": -17.0, "tint": Color(0.7, 0.7, 0.9), "fog": Color("1d1440"), "sun": Color("dfe0ff"), "shade": Color("4a3a86"), "light": Vector3(0.5, 0.75, 0.4), "road": 0.0, "speed": 9.0, "haze": 0.28},
	{"tex": "tex_sea", "tile": 46.0, "y": -16.0, "tint": Color(0.95, 1.0, 1.1), "fog": Color("16202e"), "sun": Color("e6efff"), "shade": Color("44527c"), "light": Vector3(-0.4, 0.8, 0.4), "road": 0.0, "speed": 13.0, "haze": 0.25},
	{"tex": "tex_space", "tile": 60.0, "y": -30.0, "tint": Color(1.5, 1.5, 1.6), "fog": Color("0c0714"), "sun": Color("fff0dc"), "shade": Color("3c3260"), "light": Vector3(0.8, 0.5, 0.2), "road": 0.0, "speed": 4.0, "haze": 0.22},
	{"tex": "tex_sun", "tile": 42.0, "y": -20.0, "tint": Color(0.50, 0.42, 0.55), "fog": Color("2a0514"), "sun": Color("ffdfa0"), "shade": Color("70304c"), "light": Vector3(0.1, 0.45, -0.75), "road": 0.0, "speed": 5.0, "haze": 0.24, "glow": 1.1},
]

func hz(v: float) -> ShaderMaterial:
	var k := snappedf(v, 0.05)
	if not mats.has(k): mats[k] = G.mat(k, 2.2)
	return mats[k]

func setup(n: int, game) -> void:
	i = n; g = game; var c: Dictionary = CFG[n]; speed = c.speed
	RenderingServer.global_shader_parameter_set("g_light", c.light); RenderingServer.global_shader_parameter_set("g_sun", c.sun); RenderingServer.global_shader_parameter_set("g_shade", c.shade); RenderingServer.global_shader_parameter_set("g_fog", c.fog)
	ground = MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2(220, 240); ground.mesh = pm; ground.position = Vector3(0, c.y, -50); gm = ShaderMaterial.new(); gm.shader = load("res://shaders/ground.gdshader"); ground.material_override = gm; add_child(ground)
	gm.set_shader_parameter("tex", G.t(c.tex)); gm.set_shader_parameter("tile", c.tile); gm.set_shader_parameter("road", c.road); gm.set_shader_parameter("tint", c.tint); gm.set_shader_parameter("glow", c.get("glow", 0.0)); gm.render_priority = -10
	var r := RandomNumberGenerator.new(); r.seed = 7 + n
	match n:
		0:
			for q in 26: prop(["cactusA", "cactusB", "rockA", "cactusB", "rockB"][q % 5], c.y, r.randf_range(1.8, 3.6), side(r, 6.0, 24.0), r)
			for q in 8: prop(["diner", "billboard", "depot", "tower", "billboard", "wreck", "tires", "stopsign"][q], c.y, [8.0, 6.5, 8.0, 8.0, 6.0, 4.0, 2.5, 2.4][q], (-1 if q % 2 else 1) * [10.0, 9.0, 12.0, 14.0, 10.5, 7.5, 6.8, 6.0][q], r, 0.0, [0.0, 0.0, 0.5, 0.0, 0.3, 1.0, 0.0, 0.0][q])
			for q in 7: car(["wagon", "van", "pickup", "convertible", "delorean", "bus", "taxi"][q], c.y + 0.1, 3.0 if q != 5 else 5.4, [-2.6, 2.6, -1.0, 1.1, 2.6, -2.6, 1.1][q], r)
			for q in 2: prop("blimp", -4.5, 7.0, (-1 if q else 1) * 11.5, r, 3.0, 0.0)
		1:
			var names := ["bldA", "bldB", "bldC", "bldD", "bldE", "hotel", "apt", "bldB", "bldE"]
			var qn := 0
			for z in 7:
				for x in [-24, -8, 8, 24]:
					var nm: String = names[(qn * 5 + z) % 9]; var s := 12.0 + float((qn * 7) % 5) * 0.9; var p := prop(nm, c.y, s, x, r, 0.0, [0.0, PI / 2, 0.0][qn % 3], z * 16.0 - 88.0); p.fix = true; qn += 1
			for q in 9: car(["taxi", "police", "van", "delorean", "bus", "taxi", "cybertruck", "wagon", "taxi"][q], c.y + 0.15, 3.0 if q != 4 else 5.0, [-1.1, 1.1, -17.1, -14.9, 14.9, 17.1, -1.1, 1.1, 14.9][q], r)
			for q in 3: prop("blimp", -5.0, 7.0, [-12, 12, 13][q], r, 3.0, 0.0)
		2:
			for q in 22: prop(["cloudA", "cloudB", "cloudC"][q % 3], r.randf_range(-13, -7), r.randf_range(7, 14), side(r, 3.0, 26.0) if q % 3 else r.randf_range(-24, 24), r, 5.0)
			for q in 5: prop(["blimp", "towerB", "blimp", "lighthouse", "towerB"][q], [-6.0, -16.0, -7.0, -16.0, -16.0][q], [7.0, 11.0, 6.0, 10.0, 11.0][q], [-12, 13, 12.5, -14, -13][q], r, 0.0, 0.0)
		3:
			for q in 24: spin(prop(["astA", "astB", "astC", "wreck", "wagon", "trash", "van", "dumpster"][q % 8], r.randf_range(-16, -5), r.randf_range(1.8, 5.0), side(r, 5.0, 24.0) if q % 2 else r.randf_range(-20, 20), r, r.randf_range(1, 6)), r)
			for q in 5: spin(prop(["sat", "iss", "contA", "bus", "crane"][q], -7.0 - q, [5.0, 9.0, 5.0, 6.0, 8.0][q], [-12, 14, 11, -13, -15][q], r, 1.0), r)
			prop("moon", -24.0, 17.0, -13.0, r, -2.0, 0.6)
		4:
			for q in 16: prop(["meter", "lamp", "barrier", "signal", "meter", "stopsign", "meter", "billboard"][q % 8], -9.0 - (q % 3) * 2, [5.0, 6.0, 3.0, 5.0, 5.0, 2.6, 5.0, 6.0][q % 8], side(r, 9.0, 20.0), r, 3.0, 0.0)
			for q in 14: spin(prop(["astA", "wreck", "astB", "tires"][q % 4], r.randf_range(-15, -7), r.randf_range(1.6, 4.0), side(r, 6.0, 24.0), r, 3.0), r)
			for s in [-1, 1]: chain(Vector3(s * 9.5, -6.5, 0), s * 0.10, 30)
			chain(Vector3(0, -13, -30), PI / 2, 40)

func side(r, a: float, b: float) -> float: return (-1.0 if r.randf() < 0.5 else 1.0) * r.randf_range(a, b)
func prop(n: String, y: float, s: float, x: float, r, dv := 0.0, rot := -1.0, z := 1e9) -> Dictionary:
	var m := G.model(n); m.scale = Vector3.ONE * s; m.material_override = hz(CFG[i].haze + (0.1 if y > -8.0 else 0.0)); add_child(m); var h: float = m.mesh.get_aabb().size.y * s * 0.5
	var ground_y: float = CFG[i].y; var py := y + (h * 0.96 if absf(y - ground_y) < 0.3 else 0.0)
	var p := {"n": m, "x": x, "y": py, "z": z if z < 1e8 else r.randf_range(-90, 24), "v": speed + dv, "rot": Vector3(0, rot if rot >= 0 else r.randf() * TAU, 0), "sp": Vector3.ZERO, "fix": false, "s": s, "L": 114.0}
	if p.z != z: p.L = 114.0
	else: p.L = 112.0
	props.append(p); return p
func car(n: String, y: float, s: float, x: float, r) -> void:
	var p := prop(n, y, s, x, r, 0.0, 0.0 if x < 0 else PI); p.v = speed + (6.0 if x < 0 else -7.0)
func spin(p: Dictionary, r) -> void: p.sp = Vector3(r.randf_range(-0.6, 0.6), r.randf_range(-0.6, 0.6), r.randf_range(-0.4, 0.4))
func chain(at: Vector3, a: float, k: int) -> void:
	var root := Node3D.new(); root.position = at; root.rotation.y = a; add_child(root)
	var tm := TorusMesh.new(); tm.inner_radius = 0.55; tm.outer_radius = 1.05; tm.rings = 16; tm.ring_segments = 8
	var am := ArrayMesh.new(); var ar := tm.get_mesh_arrays(); var vs: PackedVector3Array = ar[Mesh.ARRAY_VERTEX]; var ns: PackedVector3Array = ar[Mesh.ARRAY_NORMAL]; var cl := PackedColorArray(); var u2 := PackedVector2Array()
	for q in vs.size():
		vs[q].z *= 1.5; cl.append(Color("d9a23a")); var nn := ns[q]; nn /= absf(nn.x) + absf(nn.y) + absf(nn.z); var e := Vector2(nn.x, nn.y)
		if nn.z < 0: e = Vector2((1 - absf(nn.y)) * (1 if nn.x >= 0 else -1), (1 - absf(nn.x)) * (1 if nn.y >= 0 else -1))
		u2.append(e * 0.5 + Vector2(0.5, 0.5))
	ar[Mesh.ARRAY_VERTEX] = vs; ar[Mesh.ARRAY_COLOR] = cl; ar[Mesh.ARRAY_TEX_UV2] = u2; am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, ar)
	for q in k:
		var m := MeshInstance3D.new(); m.mesh = am; m.material_override = hz(0.25); m.position = Vector3(0, 0, (q - k * 0.5) * 2.2); m.rotation.z = PI / 2 if q % 2 else 0.0; root.add_child(m)
	props.append({"root": root, "n": root, "ch": true, "at": at, "ph": at.x})

func upd(dt: float, beat: float) -> void:
	now += dt; sc.y += speed * dt; gm.set_shader_parameter("scroll", sc); gm.set_shader_parameter("now", now)
	for p in props:
		if p.has("ch"): p.n.position = p.at + Vector3(0, sin(now + p.ph) * 0.3, 0); continue
		p.z += p.v * dt
		if p.z > 26.0: p.z -= p.L
		elif p.z < -92.0: p.z += p.L
		p.rot += p.sp * dt; p.n.position = Vector3(p.x, p.y, p.z); p.n.rotation = p.rot
	if i == 2:
		next_f -= dt; flash = maxf(0.0, flash - dt * 1.6)
		if next_f <= 0.0: next_f = randf_range(5, 11); flash = 0.35 if G.save.flash else 0.0; G.sfx("thunder", -11)
		gm.set_shader_parameter("flash", flash * flash)
		if dt > 0: for q in 2: g.fx.p(3, randf_range(-14, 14), randf_range(-10, 6), 0.5, 26, 0.18, 0.3, Color(0.35, 0.45, 0.6, 0.35))
