class_name Fx extends Node3D
## 声音、血、火花、尘土、箭、旗、烟火。都从固定大小的池子里取，不临时新建。
var bank := {}
var voices: Array[AudioStreamPlayer3D] = []
var vi := 0
var last := {}
var beds := {}
var pools := {}
var stains: Array[Decal] = []
var si := 0
var arrows: Array = []
var quiet := false
var arrow_mesh: Mesh
var gust := 0.0
var now := 0.0
var cur := ""

func _ready() -> void:
	quiet = DisplayServer.get_name() == "headless" or OS.has_environment("SEA_MUTE")
	if quiet: return
	for f in DirAccess.get_files_at("res://audio") if DirAccess.dir_exists_absolute("res://audio") else PackedStringArray():
		f = f.trim_suffix(".import").trim_suffix(".remap")
		if not f.ends_with(".ogg"): continue
		var k := f.get_basename().rstrip("0123456789")
		var st: AudioStream = load("res://audio/" + f)
		if not bank.has(k): bank[k] = []
		if not bank[k].has(st): bank[k].append(st)
	for i in 22:
		var v := AudioStreamPlayer3D.new()
		v.unit_size = 9.0
		v.max_distance = 110.0
		v.attenuation_filter_cutoff_hz = 7000.0
		v.bus = "Master"
		add_child(v)
		voices.append(v)
	for k in ["风", "城", "乐日", "乐夜", "乐战"]:
		if bank.has(k):
			var b := AudioStreamPlayer.new()
			b.stream = bank[k][0]
			if b.stream is AudioStreamOggVorbis: b.stream.loop = true
			b.volume_db = -60.0
			add_child(b)
			b.play()
			beds[k] = b
	for k in [["血", 14], ["火花", 10], ["尘", 12]]:
		pools[k[0]] = {"i": 0, "l": []}
		for i in k[1]:
			var q := _burst(k[0])
			add_child(q)
			pools[k[0]].l.append(q)
	var tex := _blood_tex()
	for i in 70:
		var d := Decal.new()
		d.texture_albedo = tex[i % tex.size()]
		d.size = Vector3(1, 1.4, 1)
		d.visible = false
		d.distance_fade_enabled = true
		d.distance_fade_begin = 60.0
		d.distance_fade_length = 20.0
		d.cull_mask = 1
		add_child(d)
		stains.append(d)
	arrow_mesh = (Look.gear.find_child("弩箭", true, false) as MeshInstance3D).mesh
func sound(k: String, at: Vector3, db := 0.0, pitch := 1.0) -> void:
	if quiet or not bank.has(k) or now - float(last.get(k, -1.0)) < 0.045: return
	last[k] = now
	var v := voices[vi]
	vi = (vi + 1) % voices.size()
	v.stream = bank[k][randi() % bank[k].size()]
	v.position = at
	v.volume_db = db + 2.0
	v.pitch_scale = pitch * randf_range(0.95, 1.05)
	v.play()
func ui(k: String) -> void:
	if not quiet and bank.has(k) and G.root.cam: sound(k, G.root.cam.cam.global_position, -8.0)
func mood(m: String) -> void: cur = m

func _burst(k: String) -> GPUParticles3D:
	var g := GPUParticles3D.new()
	g.one_shot = true
	g.emitting = false
	g.local_coords = false
	var m := ParticleProcessMaterial.new()
	g.process_material = m
	var q := QuadMesh.new()
	var s := StandardMaterial3D.new()
	s.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	s.vertex_color_use_as_albedo = true
	s.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	q.material = s
	g.draw_pass_1 = q
	var c := Gradient.new()
	var gt := GradientTexture1D.new()
	gt.gradient = c
	m.color_ramp = gt
	match k:
		"血":
			g.amount = 26
			g.lifetime = 0.65
			g.explosiveness = 0.95
			q.size = Vector2(0.034, 0.034)
			m.spread = 32.0
			m.initial_velocity_min = 1.4
			m.initial_velocity_max = 3.8
			m.gravity = Vector3(0, -12, 0)
			m.scale_min = 0.35
			m.scale_max = 1.3
			c.set_color(0, Color(0.17, 0.012, 0.010))
			c.set_color(1, Color(0.10, 0.006, 0.006, 0.7))
			s.roughness = 0.35
			s.albedo_texture = _dot(0.6)
		"火花":
			g.amount = 16
			g.lifetime = 0.35
			g.explosiveness = 1.0
			q.size = Vector2(0.018, 0.018)
			m.spread = 60.0
			m.initial_velocity_min = 2.0
			m.initial_velocity_max = 7.0
			m.gravity = Vector3(0, -9, 0)
			c.set_color(0, Color(1.0, 0.8, 0.45))
			c.set_color(1, Color(1.0, 0.35, 0.1, 0))
			s.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
			s.emission_enabled = true
			s.emission = Color(1, 0.6, 0.25)
			s.emission_energy_multiplier = 3.0
		"尘":
			g.amount = 12
			g.lifetime = 1.6
			g.explosiveness = 0.9
			q.size = Vector2(0.9, 0.9)
			m.direction = Vector3.UP
			m.spread = 80.0
			m.initial_velocity_min = 0.3
			m.initial_velocity_max = 1.4
			m.gravity = Vector3(0.3, 0.15, 0)
			m.damping_min = 0.6
			m.damping_max = 1.2
			m.scale_min = 0.5
			m.scale_max = 1.6
			c.set_color(0, Color(0.72, 0.68, 0.60, 0.20))
			c.set_color(1, Color(0.72, 0.68, 0.60, 0.0))
			s.albedo_texture = _dot(0.0)
			s.proximity_fade_enabled = true
			s.proximity_fade_distance = 0.5
	return g
func _dot(hard: float) -> GradientTexture2D:
	var t := GradientTexture2D.new()
	t.width = 48
	t.height = 48
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(0.5, 0.0)
	t.gradient = Gradient.new()
	t.gradient.set_color(0, Color.WHITE)
	t.gradient.set_color(1, Color(1, 1, 1, 0))
	t.gradient.set_offset(0, hard)
	return t
func _fire_burst(k: String, at: Vector3, dir: Vector3, s: float) -> void:
	if quiet: return
	var p: Dictionary = pools[k]
	var g: GPUParticles3D = p.l[p.i]
	p.i = (p.i + 1) % p.l.size()
	g.position = at
	g.process_material.direction = dir + Vector3(0, 0.35, 0)
	g.amount_ratio = clampf(s, 0.2, 1.0)
	g.restart()
func blood(at: Vector3, dir: Vector3, s: float) -> void: _fire_burst("血", at, dir, s)
func sparks(at: Vector3, dir: Vector3, s := 1.0) -> void: _fire_burst("火花", at, dir, s)
func dust(at: Vector3, s: float) -> void: _fire_burst("尘", at, Vector3.UP, s * 2.0)
func stain(at: Vector3, s: float) -> void:
	if quiet: return
	var d := stains[si]
	si = (si + 1) % stains.size()
	d.position = Vector3(at.x + randf_range(-0.3, 0.3), Nav.floor_y(at), at.z + randf_range(-0.3, 0.3))
	d.rotation.y = randf() * TAU
	d.size = Vector3(s * 0.75 + 0.3, 1.0, s * 0.75 + 0.3)
	d.visible = true
	d.modulate = Color(0.9, 0.9, 0.9, 0.85)
func _blood_tex() -> Array:
	var o := []
	var r := RandomNumberGenerator.new()
	r.seed = 3
	for k in 4:
		var im := Image.create(128, 128, true, Image.FORMAT_RGBA8)
		var bl := []
		for i in 38:
			var a := r.randf() * TAU
			var d := r.randf() ** 0.9 * 56.0
			bl.append([64 + cos(a) * d, 64 + sin(a) * d, r.randf_range(0.8, 7.5) * (1.0 - d / 62.0) + 0.7])
		for y in 128:
			for x in 128:
				var v := 0.0
				for b in bl: v += b[2] * b[2] / ((x - b[0]) ** 2 + (y - b[1]) ** 2 + 1.0)
				var al := smoothstep(0.85, 1.25, v)
				im.set_pixel(x, y, Color(0.17 - 0.05 * minf(v * 0.2, 1.0), 0.012, 0.010, al * 0.92))
		im.generate_mipmaps()
		o.append(ImageTexture.create_from_image(im))
	return o

func arrow(from: Vector3, to: Vector3, cb: Callable) -> void:
	var m: MeshInstance3D = null
	if not quiet:
		m = MeshInstance3D.new()
		m.mesh = arrow_mesh
		for i in m.mesh.get_surface_count(): m.set_surface_override_material(i, Mats.get_mat("plank"))
	if m:
		add_child(m)
		m.position = from
		if from.distance_to(to) > 0.1:
			m.look_at(to)
			m.rotate_object_local(Vector3.RIGHT, -PI / 2)
	arrows.append([m, from, to, 0.0, from.distance_to(to) / 48.0, cb])
func tick(delta: float, dt: float) -> void:
	now += delta
	for a in arrows.duplicate():
		a[3] += dt
		var k: float = minf(1.0, a[3] / maxf(a[4], 0.01))
		if a[0]: a[0].position = a[1].lerp(a[2], k) + Vector3(0, sin(k * PI) * a[4] * 0.5, 0)
		if k >= 1.0:
			arrows.erase(a)
			a[5].call()
			if a[0]: get_tree().create_timer(0.05).timeout.connect(a[0].queue_free)
	if quiet: return
	var town := 0.0
	var c: Vector3 = G.root.focus()
	var near := Region.nearest(c, func(q): return q.fac != "" and q.r > 60.0)
	town = clampf(1.0 - Vector2(c.x - near.pos.x, c.z - near.pos.z).length() / 130.0, 0.0, 1.0) * (0.35 if G.night() else 1.0)
	var hi: float = clampf(G.root.cam.dist / 90.0, 0.0, 1.0)
	for k in beds:
		var to := -60.0
		match k:
			"风":
				to = lerpf(-24.0, -15.0, hi) + G.root.world.storm * 8.0 - town * 5.0
			"城":
				to = lerpf(-60.0, -17.0, sqrt(town)) - hi * 6.0
			_: to = -20.0 if k == "乐" + cur else -60.0
		beds[k].volume_db = move_toward(beds[k].volume_db, to, delta * (9.0 if to > beds[k].volume_db else 14.0))

func smoke(at: Vector3) -> Node3D:
	var g := _burst("尘")
	g.one_shot = false
	g.amount = 26
	g.lifetime = 9.0
	g.explosiveness = 0.0
	g.randomness = 0.4
	g.position = at
	var m: ParticleProcessMaterial = g.process_material
	m.direction = Vector3(0.15, 1, 0.05)
	m.spread = 7.0
	m.initial_velocity_min = 0.75
	m.initial_velocity_max = 1.15
	m.damping_min = 0.0
	m.damping_max = 0.03
	m.gravity = Vector3(0.10, 0.0, 0.045)
	m.scale_min = 1.6
	m.scale_max = 2.8
	var sc := CurveTexture.new()
	sc.curve = Curve.new()
	sc.curve.add_point(Vector2(0, 0.16))
	sc.curve.add_point(Vector2(1, 1.0))
	m.scale_curve = sc
	var c := Gradient.new()
	c.set_color(0, Color(0.30, 0.29, 0.27, 0.0))
	c.set_color(1, Color(0.62, 0.60, 0.56, 0.0))
	c.add_point(0.08, Color(0.32, 0.31, 0.29, 0.26))
	c.add_point(0.45, Color(0.50, 0.48, 0.45, 0.12))
	m.color_ramp.gradient = c
	g.visibility_range_end = 260.0
	g.visibility_aabb = AABB(Vector3(-6, -1, -6), Vector3(16, 18, 16))
	g.preprocess = 9.0
	add_child(g)
	g.emitting = true
	return g

func fire(at: Vector3) -> Node3D:
	var g := _burst("火花")
	g.one_shot = false
	g.emitting = true
	g.amount = 20
	g.lifetime = 0.8
	g.explosiveness = 0.0
	g.position = at + Vector3(0, 0.15, 0)
	var m: ParticleProcessMaterial = g.process_material
	m.direction = Vector3.UP
	m.spread = 14.0
	m.initial_velocity_min = 0.6
	m.initial_velocity_max = 1.6
	m.gravity = Vector3(0, 0.8, 0)
	m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE
	m.emission_sphere_radius = 0.22
	m.scale_min = 8.0
	m.scale_max = 20.0
	var sc := CurveTexture.new()
	sc.curve = Curve.new()
	sc.curve.add_point(Vector2(0, 0.7))
	sc.curve.add_point(Vector2(0.3, 1.0))
	sc.curve.add_point(Vector2(1, 0.1))
	m.scale_curve = sc
	var s: StandardMaterial3D = g.draw_pass_1.material
	s.albedo_texture = _dot(0.0)
	s.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	s.emission_enabled = false
	m.color_ramp.gradient.set_color(0, Color(1.0, 0.55, 0.18, 0.55))
	m.color_ramp.gradient.set_color(1, Color(0.7, 0.12, 0.02, 0.0))
	g.visibility_range_end = 160.0
	add_child(g)
	smoke(at + Vector3(0, 1.4, 0))
	return g

func banner(at: Vector3, f: String, h: float) -> Node3D:
	var o := Node3D.new()
	o.position = at
	add_child(o)
	var p := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = 0.045
	c.bottom_radius = 0.07
	c.height = h
	c.radial_segments = 7
	p.mesh = c
	p.position.y = h * 0.5
	p.material_override = Mats.get_mat("plank")
	o.add_child(p)
	if f == "无主": return o
	var m := MeshInstance3D.new()
	var q := PlaneMesh.new()
	q.orientation = PlaneMesh.FACE_Z
	q.size = Vector2(1.5, 2.6)
	q.subdivide_width = 8
	q.subdivide_depth = 10
	m.mesh = q
	m.position = Vector3(0.80, h - 1.45, 0)
	var s := ShaderMaterial.new()
	s.shader = load("res://shaders/flag.gdshader")
	s.set_shader_parameter("wa", Look.tex.wa)
	s.set_shader_parameter("kind", {"盐政司": 0, "拆船帮": 1, "我们": 2}.get(f, 0))
	m.material_override = s
	o.add_child(m)
	o.rotation.y = 0.5
	return o
