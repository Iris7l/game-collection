class_name World extends Node3D
# builds an ink-painted arena on a floating peak
var R := 19.0
var nz := FastNoiseLite.new()
var obstacles: Array = []      # [Vector2 pos, radius]
var env_node: WorldEnvironment
var sun: DirectionalLight3D
var post: ShaderMaterial
var sky_mat: ShaderMaterial
var cam: Camera3D
var rng := RandomNumberGenerator.new()
var biome := "sect"

const B := {
	"sect": {"tint": Color(.42, .60, .50), "paper": Color(.93, .91, .855), "ink": Color(.10, .115, .13), "sun": Color(1, .95, .86), "g1": Color(.80, .78, .70), "g2": Color(.55, .63, .48), "grass": Color(.38, .50, .33), "R": 26.0, "sunc": Color(.80, .25, .15)},
	"bamboo": {"tint": Color(.36, .60, .38), "paper": Color(.90, .92, .84), "ink": Color(.08, .13, .11), "sun": Color(1, .98, .85), "g1": Color(.70, .72, .56), "g2": Color(.44, .56, .36), "grass": Color(.30, .48, .26), "R": 19.0, "sunc": Color(.85, .55, .25)},
	"kiln": {"tint": Color(.72, .40, .26), "paper": Color(.95, .88, .78), "ink": Color(.16, .09, .07), "sun": Color(1, .85, .66), "g1": Color(.80, .62, .44), "g2": Color(.62, .40, .28), "grass": Color(.58, .42, .22), "R": 20.0, "sunc": Color(.86, .28, .12)},
	"snow": {"tint": Color(.52, .58, .72), "paper": Color(.80, .82, .90), "ink": Color(.12, .13, .19), "sun": Color(.93, .95, 1), "g1": Color(.70, .74, .83), "g2": Color(.55, .60, .72), "grass": Color(.62, .66, .74), "R": 20.0, "sunc": Color(.80, .30, .34)},
	"abyss": {"tint": Color(.24, .42, .52), "paper": Color(.76, .82, .84), "ink": Color(.04, .08, .12), "sun": Color(.80, .90, 1), "g1": Color(.50, .57, .58), "g2": Color(.30, .40, .43), "grass": Color(.20, .34, .36), "R": 21.0, "sunc": Color(.90, .92, .86)},
	"void": {"tint": Color(.40, .38, .42), "paper": Color(.95, .945, .93), "ink": Color(.03, .03, .035), "sun": Color(1, 1, 1), "g1": Color(0.76, 0.76, 0.74), "g2": Color(0.66, 0.65, 0.64), "grass": Color(.12, .12, .13), "R": 22.0, "sunc": Color(.05, .05, .06)},
	"thunder": {"tint": Color(.34, .36, .56), "paper": Color(.62, .64, .72), "ink": Color(.05, .05, .10), "sun": Color(.80, .82, 1), "g1": Color(.60, .60, .62), "g2": Color(.44, .44, .52), "grass": Color(.28, .28, .38), "R": 18.0, "sunc": Color(.75, .72, .95)},
}

func build(b: String, seed_: int, color := 0.6) -> void:
	biome = b; rng.seed = seed_; nz.seed = seed_; nz.frequency = .9
	var c: Dictionary = B[b]; R = c.R
	RenderingServer.global_shader_parameter_set("g_color", color)
	RenderingServer.global_shader_parameter_set("g_tint", c.tint)
	RenderingServer.global_shader_parameter_set("g_paper", c.paper)
	RenderingServer.global_shader_parameter_set("g_ink", c.ink)
	_sky(c); _light(c)
	var isl := Kit.island(R, 46.0, seed_, {"base": c.g1, "base2": c.g2, "wet": .7 if b == "abyss" else 0.0})
	add_child(isl)
	_pillars(c, b)
	call("_deco_" + b)
	if b not in ["thunder", "void"]: _grass(c, {"snow": 500, "kiln": 900}.get(b, 2600))
	_motes(b)

func set_color(v: float) -> void: RenderingServer.global_shader_parameter_set("g_color", v)

func bleed(from: float, to: float, t := 2.5) -> void:
	create_tween().tween_method(set_color, from, to, t).set_trans(Tween.TRANS_SINE)

func _sky(c: Dictionary) -> void:
	env_node = WorldEnvironment.new(); var e := Environment.new()
	var s := Sky.new(); sky_mat = ShaderMaterial.new(); sky_mat.shader = preload("res://shaders/sky.gdshader")
	sky_mat.set_shader_parameter("sun_col", c.sunc)
	if biome == "void": sky_mat.set_shader_parameter("sun_size", .16); sky_mat.set_shader_parameter("mount", .35)
	if biome == "thunder": sky_mat.set_shader_parameter("storm", .75)
	s.sky_material = sky_mat; s.process_mode = Sky.PROCESS_MODE_INCREMENTAL; s.radiance_size = Sky.RADIANCE_SIZE_32
	sky_mat.set_shader_parameter("seed", rng.randf() * 5.0)
	e.sky = s; e.background_mode = Environment.BG_SKY
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = c.paper; e.ambient_light_energy = .36
	e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	e.glow_enabled = true; e.glow_intensity = .55; e.glow_bloom = .0; e.glow_hdr_threshold = 1.05
	env_node.environment = e; add_child(env_node)

func _light(c: Dictionary) -> void:
	sun = DirectionalLight3D.new(); sun.light_color = c.sun; sun.light_energy = 1.0
	sun.rotation_degrees = Vector3(-48, 142, 0); sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 62.0; sun.shadow_bias = .06; sun.shadow_normal_bias = 1.6; sun.shadow_blur = 1.4
	add_child(sun)

func setup_camera(line := 1.0) -> Camera3D:
	cam = Camera3D.new(); cam.fov = 46; cam.near = .3; cam.far = 700; add_child(cam)
	var q := MeshInstance3D.new(); var qm := QuadMesh.new(); qm.size = Vector2(2, 2); qm.flip_faces = true; q.mesh = qm
	post = ShaderMaterial.new(); post.shader = preload("res://shaders/post.gdshader"); post.render_priority = -100
	post.set_shader_parameter("line", line)
	if biome in ["abyss", "snow"]: post.set_shader_parameter("mist", .6)
	q.material_override = post; q.extra_cull_margin = 16000; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	q.position = Vector3(0, 0, -1); cam.add_child(q); cam.current = true
	return cam

func _pillars(c: Dictionary, b: String) -> void:
	var n := 9
	for i in n:
		var a := TAU * (i + rng.randf() * .6) / n; var d := R + rng.randf_range(13, 42)
		var r := rng.randf_range(2.6, 7.0); var y := rng.randf_range(-13, -1.5)
		var near_cam := sin(a) > .35  # keep camera side low
		if near_cam: y = -14.0
		var p := Kit.island(r, 40.0, rng.randi(), {"base": c.g1, "base2": c.g2, "isle_y": y}, 32)
		p.position = Vector3(cos(a) * d, y, sin(a) * d); add_child(p)
		if b in ["void"]: continue
		var t := Kit.env("pine" if b in ["sect", "bamboo", "thunder", "abyss", "snow"] else "plum", {"sway": .4}, _leaf())
		t.scale = Vector3.ONE * rng.randf_range(.6, .95); t.rotation.y = rng.randf() * TAU
		t.position = p.position + Vector3(rng.randf_range(-1, 1), -.1, rng.randf_range(-1, 1)); add_child(t)

func _leaf() -> Color:
	return {"kiln": Color(1.1, .62, .36), "snow": Color(1.15, 1.2, 1.3), "abyss": Color(.55, .75, .82), "thunder": Color(.6, .6, .8)}.get(biome, Color.WHITE)

func put(name: String, p: Vector3, yaw := 0.0, s := 1.0, block := 0.0, o := {}, tint := Color.WHITE) -> Node3D:
	var n := Kit.env(name, o, tint); n.position = p; n.rotation.y = yaw; n.scale = Vector3.ONE * s; add_child(n)
	if block > 0.0: obstacles.append([Vector2(p.x, p.z), block])
	return n

func rim(a: float, k := .93) -> Vector3:
	var r := R * Kit.edge(a, nz) * k
	return Vector3(cos(a) * r, 0, sin(a) * r)

func _rocks(n: int, tint := Color.WHITE) -> void:
	var names := ["rock_a", "rock_b", "rock_c", "rock_d", "rock_e", "rock_f"]
	for i in n:
		var a := rng.randf_range(PI * .98, TAU * 1.01) if i < n * .75 else rng.randf() * TAU
		var front := sin(a) > .2
		if front and biome == "sect": continue
		var p := rim(a, .95); p.y = -.4 - (1.2 if front else 0.0)
		put(names[rng.randi() % 6], p, rng.randf() * TAU, rng.randf_range(.55, 1.15) * (.5 if front else 1.0), 0.0, {}, tint)

func _grass(c: Dictionary, n: int) -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in 5:
		var a := k * 1.26; var dx := cos(a) * .10; var dz := sin(a) * .10; var lx := cos(a + .6) * .16; var lz := sin(a + .6) * .16
		var h := .34 + .1 * (k % 3); var w := .026
		st.set_uv(Vector2(0, 0)); st.add_vertex(Vector3(dx - w, 0, dz)); st.set_uv(Vector2(0, 0)); st.add_vertex(Vector3(dx + w, 0, dz)); st.set_uv(Vector2(0, 1)); st.add_vertex(Vector3(dx + lx, h, dz + lz))
	st.generate_normals()
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = st.commit(); mm.instance_count = n
	var cn := FastNoiseLite.new(); cn.seed = nz.seed + 4; cn.frequency = .11
	for i in n:
		var p := Vector2.ZERO
		for t in 8:
			var a := rng.randf() * TAU; var r := sqrt(rng.randf()) * R * .92; p = Vector2(cos(a), sin(a)) * r
			if biome == "sect" and absf(p.x) < 2.5 and p.y > -19: p.x = signf(p.x) * randf_range(2.5, 6)
			if cn.get_noise_2dv(p) + (r / R - .55) * .8 > .08: break
		var s := rng.randf_range(.6, 1.5)
		mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(s, s * rng.randf_range(.7, 1.3), s)), Vector3(p.x, 0, p.y)))
		mm.set_instance_color(i, (c.grass as Color).darkened(rng.randf() * .35).lightened(rng.randf() * .15))
	var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var m := ShaderMaterial.new(); m.shader = preload("res://shaders/grass.gdshader"); mi.material_override = m; add_child(mi)

func _motes(b: String) -> void:
	var p := CPUParticles3D.new(); var q := QuadMesh.new(); q.size = Vector2(.13, .09)
	if b == "snow": q.size = Vector2(.08, .08)
	var col: Color = {"sect": Color(.93, .62, .66), "bamboo": Color(.42, .58, .30), "kiln": Color(1.3, .5, .2), "snow": Color(1, 1, 1), "abyss": Color(.5, .8, .9), "void": Color(.04, .04, .05), "thunder": Color(.7, .7, 1.1)}[b]
	var m := Kit.smooth_unshaded(col, false); m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.particles_anim_h_frames = 1; m.particles_anim_v_frames = 1; m.distance_fade_mode = BaseMaterial3D.DISTANCE_FADE_PIXEL_ALPHA; m.distance_fade_min_distance = 5.0; m.distance_fade_max_distance = 9.0
	q.material = m; p.mesh = q; p.amount = 90 if b != "snow" else 260; p.lifetime = 9; p.preprocess = 9
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX; p.emission_box_extents = Vector3(26, 1, 22); p.position = Vector3(0, 9 if b not in ["kiln", "void", "abyss"] else 0, 0)
	p.direction = Vector3(1, -.6, .2) if b not in ["kiln", "void", "abyss"] else Vector3(.2, 1, 0); p.gravity = Vector3(.1, -.12, 0) if b not in ["kiln", "void", "abyss"] else Vector3(0, .1, 0)
	p.initial_velocity_min = .6; p.initial_velocity_max = 1.6; p.angle_max = 360; p.angular_velocity_max = 120; p.scale_amount_min = .5; p.scale_amount_max = 1.4
	add_child(p)

# ---------- biome decoration ----------
func _deco_sect() -> void:
	put("mainhall", Vector3(0, -.1, -26), 0, 1.0, 0.0)
	put("corridor", Vector3(-19, 0, -9), 1.15, .95)
	put("pagoda", Vector3(26, -9, -34), .3, 1.1)
	put("pine", Vector3(15.5, -.1, -13), .6, 1.25, 1.2, {"sway": .4}); put("pine", Vector3(-22, -.1, 6), 2.6, 1.0, 1.0, {"sway": .4})
	put("plum", Vector3(17, 0, 4), 0, 1.15, 1.0, {"sway": .4}); put("plum", Vector3(-13, 0, -16), 2, 1.0, 1.0, {"sway": .4})
	for s in [-1, 1]:
		put("lion", Vector3(s * 5.2, 0, -12.2), 0, 1.0, .9); put("lantern_b", Vector3(s * 4.2, 0, 12), 0, 1.0, .5); put("lantern_b", Vector3(s * 4.2, 0, 4), 0, 1.0, .5)
	put("stele", Vector3(9, 0, -9), -.5, 1.0, 1.2)
	_rocks(12)
	# 通向大殿的青石路
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; var bx := BoxMesh.new(); bx.size = Vector3(1, .12, 1); mm.mesh = bx; var xs := []; var z := 19.0
	while z > -17.5:
		var d := rng.randf_range(.95, 1.35); var x := -2.1
		while x < 2.0:
			var w := minf(rng.randf_range(.9, 1.7), 2.2 - x)
			if w > .35: xs.append(Transform3D(Basis(Vector3.UP, rng.randf_range(-.03, .03)).scaled(Vector3(w - .06, 1, d - .06)), Vector3(x + w / 2, rng.randf_range(-.03, .02), z - d / 2)))
			x += w
		z -= d
	mm.instance_count = xs.size()
	for i in xs.size(): mm.set_instance_transform(i, xs[i]); mm.set_instance_color(i, Color.WHITE)
	var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.material_override = Kit.mat(load("res://assets/env/slab.png"), Color(.64, .66, .65), {"ink_edge": .3}); add_child(mi)

func _deco_bamboo() -> void:
	var xf := []
	for i in 95:
		var a := rng.randf_range(PI * .93, TAU * 1.03); var k := rng.randf_range(.80, 1.0)
		if absf(a - PI * 1.5) < .16: continue
		var p := rim(a, k); var s := rng.randf_range(.75, 1.35)
		xf.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(s, s, s)), p + Vector3(0, -.05, 0)))
	Kit.scatter(self, "bamboo", xf, {"sway": 1.0, "alpha_cut": .4}, Color(.85, 1.0, .72))
	put("lantern_a", Vector3(-7, 0, -9), .4, 1.1, .6); put("stele", rim(PI * 1.5, .84), 0, 1.0, 1.3)
	_rocks(9)

func _deco_kiln() -> void:
	put("paifang", rim(PI * 1.5, .9), 0, .95, 0, {}, Color(1.15, .85, .66)); put("house", rim(PI * 1.18, 1.02) + Vector3(-3, -1, -3), .9, .9, 0, {}, Color(1.2, .9, .7)); put("house", rim(PI * 1.82, 1.02) + Vector3(4, -1.5, -3), -.8, .8, 0, {}, Color(1.2, .9, .7))
	for i in 5: put("burner", rim(PI * (1.1 + i * .2), .85), rng.randf() * 6, rng.randf_range(.8, 1.3), .9, {}, Color(1.2, .8, .6))
	for i in 2: put("plum", rim(PI * (1.02 + i * .95), .9), i, .9, 0, {"sway": .4}, Color(1.2, .62, .3))
	_rocks(12, Color(1.2, .86, .66))

func _deco_snow() -> void:
	for i in 5: put("plum", rim(PI * (1.05 + i * .22), rng.randf_range(.82, .95)), rng.randf() * 6, rng.randf_range(.9, 1.35), 1.0, {"sway": .4}, Color(1.1, .72, .8))
	put("corridor", rim(PI * 1.36, 1.0) + Vector3(0, 0, -2), .25, .9, 0, {}, Color(1.2, 1.2, 1.3)); put("lantern_b", Vector3(-6, 0, -10), 0, 1.2, .5); put("lantern_b", Vector3(6, 0, -10), 0, 1.2, .5)
	for i in 6:
		var l := put("lantern_red", rim(PI * (1.1 + i * .16), .84) + Vector3(0, 3.4 + sin(i * 2.0) * .4, 0), 0, 1.3, 0, {"keep_color": 1.0, "bright": 1.5})
	_rocks(10, Color(1.25, 1.3, 1.4))

func _deco_abyss() -> void:
	_rocks(16, Color(.62, .74, .80))
	put("stele", rim(PI * 1.5, .82), 0, 1.4, 1.6, {}, Color(.7, .85, .9))
	for i in 4: put("lantern_a", rim(PI * (1.12 + i * .25), .84), rng.randf(), 1.2, .6, {}, Color(.6, .8, .9))
	put("pine", rim(PI * 1.12, .92), 1, 1.2, 0, {"sway": .4}, _leaf()); put("pine", rim(PI * 1.88, .92), 3, 1.1, 0, {"sway": .4}, _leaf())

func _deco_void() -> void:
	for i in 9:
		var a := PI * (1.02 + i * .12); put(["paifang", "corridor", "pagoda", "house", "pine"][i % 5], rim(a, 1.55) + Vector3(0, rng.randf_range(-6, 9), 0), rng.randf() * TAU, rng.randf_range(.5, .9), 0, {"bright": .22}).rotation.z = rng.randf_range(-.7, .7)

func _deco_thunder() -> void:
	_rocks(12, Color(.7, .7, .85)); put("stele", rim(PI * 1.5, .84), 0, 1.2, 1.4, {}, Color(.75, .75, .95))
	put("pine", rim(PI * 1.2, .92), 1, 1.2, 0, {"sway": 1.0}, _leaf()); put("pine", rim(PI * 1.8, .92), 3, 1.1, 0, {"sway": 1.0}, _leaf())
