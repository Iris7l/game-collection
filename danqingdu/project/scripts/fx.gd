class_name Fx
# 水墨特效：剑痕、墨溅、预警、涟漪、闪电、飘字
static var root: Node3D
static var slash_sh: Shader = preload("res://shaders/slash.gdshader")
static var tele_sh: Shader = preload("res://shaders/tele.gdshader")
static var puff_sh: Shader = preload("res://shaders/puff.gdshader")
static var beam_sh: Shader = preload("res://shaders/beam.gdshader")
static var font: Font = preload("res://assets/fonts/ma.ttf")
static var arcs := {}
static var cam: Camera3D
static var shake_v := 0.0
static var shake_k := 1.0

static func shake(v: float) -> void: shake_v = maxf(shake_v, v * Game.opt.shake)

static func arc_mesh(cosw: float) -> ArrayMesh:
	var k := snappedf(cosw, .1)
	if arcs.has(k): return arcs[k]
	var half := acos(clampf(k, -1, 1)) * 1.12; var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 41:
		var t := i / 40.0; var a := lerpf(-half, half, t)
		for r in [.42, 1.0]:
			st.set_uv(Vector2(t, (r - .42) / .58)); st.add_vertex(Vector3(sin(a) * r, 0, -cos(a) * r))
	arcs[k] = st.commit(); return arcs[k]

static func slash(p: Vector3, dir: Vector3, r: float, cosw: float, col: Color, flip := false, tilt := .0, t := .3) -> void:
	var m := MeshInstance3D.new(); m.mesh = arc_mesh(cosw); m.cast_shadow = 0
	var mt := ShaderMaterial.new(); mt.shader = slash_sh; mt.set_shader_parameter("col", col); mt.set_shader_parameter("seed", randf() * 20.0); m.material_override = mt
	root.add_child(m); m.global_position = p + Vector3(0, 1.05, 0); m.rotation = Vector3(0, atan2(-dir.x, -dir.z), 0); m.rotate_object_local(Vector3.FORWARD, tilt)
	m.scale = Vector3((-1 if flip else 1) * r, r, r) * .8
	var tw := m.create_tween().set_parallel(); tw.tween_method(func(v): mt.set_shader_parameter("prog", v), 0.0, 1.0, t); tw.tween_property(m, "scale", m.scale * 1.25, t).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	tw.chain().tween_callback(m.queue_free)

static func burst(p: Vector3, col: Color, n := 12, sp := 5.0, size := .5, life := .5, up := 1.0, grav := -9.0) -> void:
	var c := CPUParticles3D.new(); var q := QuadMesh.new(); q.size = Vector2(size, size)
	var m := ShaderMaterial.new(); m.shader = puff_sh; q.material = m; c.mesh = q
	c.one_shot = true; c.explosiveness = .95; c.amount = n; c.lifetime = life; c.direction = Vector3(0, up, 0); c.spread = 80 if up > 0 else 180
	c.initial_velocity_min = sp * .35; c.initial_velocity_max = sp; c.gravity = Vector3(0, grav, 0); c.angle_max = 360; c.damping_min = 1; c.damping_max = 3
	c.scale_amount_min = .4; c.scale_amount_max = 1.2; c.color = col
	var g := Gradient.new(); g.set_color(0, Color(1, 1, 1, .95)); g.set_color(1, Color(1, 1, 1, 0)); c.color_ramp = g
	var cv := Curve.new(); cv.add_point(Vector2(0, .5)); cv.add_point(Vector2(.3, 1)); cv.add_point(Vector2(1, .7)); c.scale_amount_curve = cv
	c.cast_shadow = 0; root.add_child(c); c.global_position = p; c.emitting = true
	root.get_tree().create_timer(life + .3).timeout.connect(c.queue_free)

static func ink(p: Vector3, n := 14, sp := 5.0, size := .5) -> void: burst(p, Color(.05, .055, .07), n, sp, size, .6)

# shape 0 圆 1 扇 2 矩形 3 波 4 领域 5 墨潭
static func deco(shape: int, p: Vector3, size: Vector2, yaw := 0.0, col := Color(.78, .13, .07), o := {}) -> MeshInstance3D:
	var m := MeshInstance3D.new(); var q := PlaneMesh.new(); q.size = size; m.mesh = q; m.cast_shadow = 0
	var mt := ShaderMaterial.new(); mt.shader = tele_sh; mt.set_shader_parameter("col", col); mt.set_shader_parameter("shape", shape); m.material_override = mt
	for k in o: mt.set_shader_parameter(k, o[k])
	root.add_child(m); m.global_position = Vector3(p.x, .05 + randf() * .02, p.z); m.rotation.y = yaw
	return m
static func setp(m: MeshInstance3D, k: String, v) -> void: m.material_override.set_shader_parameter(k, v)
static func tele(shape: int, p: Vector3, size: Vector2, yaw: float, t: float, o := {}) -> MeshInstance3D:
	var m := deco(shape, p, size, yaw, o.get("col", Color(.78, .13, .07)), {"cosw": o.get("cosw", 0.0), "inner": o.get("inner", 0.0)})
	var tw := m.create_tween(); tw.tween_method(func(v): setp(m, "prog", v), 0.0, 1.0, t); tw.tween_method(func(v): setp(m, "fade", v), 1.0, 0.0, .12); tw.tween_callback(m.queue_free)
	return m
static func ring(p: Vector3, r: float, col: Color, t := .45) -> void:
	var m := deco(3, p, Vector2(2, 2), 0, col); m.scale = Vector3.ONE * .2
	var tw := m.create_tween().set_parallel(); tw.tween_property(m, "scale", Vector3(r, 1, r), t).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC); tw.tween_method(func(v): setp(m, "fade", v), 1.0, 0.0, t); tw.chain().tween_callback(m.queue_free)

static func num(p: Vector3, s: String, col: Color, size := 1.0) -> void:
	if not Game.opt.dmgnum: return
	var l := Label3D.new(); l.text = s; l.font = font; l.font_size = 72; l.outline_size = 16; l.modulate = col; l.outline_modulate = Color(.97, .95, .9, .9) if col.get_luminance() < .5 else Color(.06, .06, .08, .9)
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED; l.no_depth_test = true; l.fixed_size = false; l.pixel_size = .0078 * size; l.render_priority = 5; l.outline_render_priority = 4
	root.add_child(l); l.global_position = p + Vector3(randf_range(-.4, .4), randf_range(0, .3), 0)
	l.scale = Vector3.ONE * 1.5
	var tw := l.create_tween().set_parallel(); tw.tween_property(l, "scale", Vector3.ONE, .14); tw.tween_property(l, "position:y", l.position.y + 1.1, .75).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(l, "modulate:a", 0.0, .3).set_delay(.45); tw.tween_property(l, "outline_modulate:a", 0.0, .3).set_delay(.45)
	tw.chain().tween_callback(l.queue_free)

static func beam(a: Vector3, b: Vector3, w: float, col: Color, t := .3) -> MeshInstance3D:
	var m := MeshInstance3D.new(); var L := a.distance_to(b); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for ax in [Vector3.RIGHT, Vector3.UP]:
		var v := [-ax * w * .5, ax * w * .5, ax * w * .5 + Vector3(0, 0, -L), -ax * w * .5 + Vector3(0, 0, -L)]; var u := [Vector2(0, 0), Vector2(1, 0), Vector2(1, L * .2), Vector2(0, L * .2)]
		for i in [0, 1, 2, 0, 2, 3]: st.set_uv(u[i]); st.add_vertex(v[i])
	m.mesh = st.commit(); m.cast_shadow = 0
	var mt := ShaderMaterial.new(); mt.shader = beam_sh; mt.set_shader_parameter("col", col); m.material_override = mt; root.add_child(m); m.global_position = a
	if L > .01: m.look_at(b, Vector3.UP if absf((b - a).normalized().y) < .95 else Vector3.RIGHT)
	if t > 0:
		var tw := m.create_tween(); tw.tween_method(func(v): mt.set_shader_parameter("fade", v), 1.0, 0.0, t); tw.tween_callback(m.queue_free)
	return m

static func bolt(p: Vector3, col := Color(.75, .72, 1.0)) -> void:
	var a := p + Vector3(randf_range(-2, 2), 16, randf_range(-2, 2)); var n := 7
	for i in n:
		var b := p.lerp(p + Vector3(0, 16, 0), 1 - (i + 1.0) / n) + (Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)) if i < n - 1 else Vector3.ZERO)
		beam(a, b, .45, col, .32); a = b
	burst(p + Vector3(0, .3, 0), col, 14, 8, .4, .5); ring(p, 3.0, col, .4); shake(.5)

static func ghost(a: Actor, col: Color, t := .35) -> void:   # 残影
	if DisplayServer.get_name() == "headless": return
	for mi in Kit.find_meshes(a.body):
		if not a.sk or mi.skin == null: continue
		var g := MeshInstance3D.new(); g.mesh = mi.bake_mesh_from_current_skeleton_pose(); g.cast_shadow = 0
		var m := Kit.smooth_unshaded(Color(col, .38), false); g.material_override = m; root.add_child(g); g.global_transform = mi.global_transform
		var tw := g.create_tween(); tw.tween_property(m, "albedo_color:a", 0.0, t); tw.tween_callback(g.queue_free)

static func model(v: String, col: Color) -> Node3D:   # 弹道外形
	var n := Node3D.new()
	match v:
		"sword": var s := Kit.env("sword_jian", {"keep_color": 1.0, "bright": 1.7}, col.lightened(.45)); s.rotation = Vector3(-PI / 2, 0, 0); n.add_child(s)
		"note", "ink", "fire", "orb":
			var q := MeshInstance3D.new(); var sm := SphereMesh.new(); sm.radius = .22; sm.height = .44; q.mesh = sm; q.cast_shadow = 0
			var m := StandardMaterial3D.new(); m.shading_mode = 0; m.albedo_color = Color(.05, .05, .07) if v == "ink" else col.lightened(.3); q.material_override = m; n.add_child(q)
			trail(n, Color(.05, .05, .07) if v == "ink" else col, .6 if v == "fire" else .4)
		_:
			var q := MeshInstance3D.new(); var pm := PrismMesh.new(); pm.size = Vector3(.26, .95, .07) if v == "ice" else Vector3(.24, .55, .04); q.mesh = pm; q.cast_shadow = 0; q.rotation.x = -PI / 2
			var m := StandardMaterial3D.new(); m.shading_mode = 0; m.albedo_color = col.lightened(.25); q.material_override = m; n.add_child(q)
			trail(n, col, .22)
	return n
static func trail(n: Node3D, col: Color, size: float, amt := 14) -> void:
	var c := CPUParticles3D.new(); var q := QuadMesh.new(); q.size = Vector2(size, size); var m := ShaderMaterial.new(); m.shader = puff_sh; q.material = m; c.mesh = q; c.amount = amt; c.lifetime = .4; c.gravity = Vector3(0, .6, 0); c.spread = 180; c.initial_velocity_max = .5; c.color = Color(col, .75); c.cast_shadow = 0
	var cv := Curve.new(); cv.add_point(Vector2(0, 1)); cv.add_point(Vector2(1, .1)); c.scale_amount_curve = cv; n.add_child(c)

static func spike(v: String, p: Vector3, r: float, col: Color) -> void:    # 地面突起
	match v:
		"bamboo":
			for i in 4:
				var b := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 0; c.bottom_radius = .11; c.height = 2.6; b.mesh = c; b.material_override = Kit.mat(null, Color(.35, .55, .28), {"keep_color": 1.0}); root.add_child(b)
				b.global_position = p + Vector3(randf_range(-r, r) * .55, -2.4, randf_range(-r, r) * .55); b.rotation = Vector3(randf_range(-.3, .3), 0, randf_range(-.3, .3))
				var tw := b.create_tween(); tw.tween_property(b, "position:y", .9, .09); tw.tween_interval(.35); tw.tween_property(b, "position:y", -2.6, .3); tw.tween_callback(b.queue_free)
		"rock":
			for i in 3:
				var b := Kit.env(["rock_c", "rock_d", "rock_g"].pick_random(), {}, Color(1, .85, .7)); root.add_child(b); b.scale = Vector3.ONE * r * .16; b.global_position = p + Vector3(randf_range(-r, r) * .5, -1.6, randf_range(-r, r) * .5); b.rotation = Vector3(randf(), randf() * 6, randf())
				var tw := b.create_tween(); tw.tween_property(b, "position:y", .1, .09); tw.tween_interval(.4); tw.tween_property(b, "position:y", -2.4, .35); tw.tween_callback(b.queue_free)
	burst(p, col, 9, 5, .7, .55, 1.0)

static func trail_to(p: Vector3, tgt: Node3D, col: Color) -> void:    # 灵气归身
	var n := Node3D.new(); root.add_child(n); n.position = p; trail(n, col, .24, 10); var c := p + Vector3(randf_range(-2, 2), randf_range(1, 3), randf_range(-2, 2))
	var tw := n.create_tween(); tw.tween_method(func(k): if is_instance_valid(tgt): n.position = p.lerp(c, k).lerp(c.lerp(tgt.position + Vector3.UP, k), k), 0.0, 1.0, randf_range(.6, .9)).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_SINE); tw.tween_callback(n.queue_free)
