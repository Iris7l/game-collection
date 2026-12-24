class_name Fx extends Node3D
## 轻量粒子：CPU 驱动 + MultiMesh，一种材质一次绘制；桌面与网页同一套。
class Sys:
	var mm := MultiMesh.new(); var node := MultiMeshInstance3D.new(); var n := 0; var cap := 0
	var p := PackedVector3Array(); var v := PackedVector3Array(); var age := PackedFloat32Array(); var life := PackedFloat32Array()
	var s0 := PackedFloat32Array(); var s1 := PackedFloat32Array(); var col := PackedColorArray(); var rot := PackedFloat32Array(); var grav := PackedFloat32Array(); var drag := PackedFloat32Array()
	var solid := false; var i := 0
var dust: Sys; var glow: Sys; var bits: Sys; var flames: Sys
var ground := func(_x, _z): return 0.0
var cam: Camera3D

func _mk(cap: int, mesh: Mesh, mat: Material, solid := false) -> Sys:
	var s := Sys.new(); s.cap = cap; s.solid = solid
	for a in [s.p, s.v]: a.resize(cap)
	for a in [s.age, s.life, s.s0, s.s1, s.rot, s.grav, s.drag]: a.resize(cap)
	s.col.resize(cap); s.life.fill(-1.0)
	s.mm.transform_format = MultiMesh.TRANSFORM_3D; s.mm.use_colors = true; s.mm.mesh = mesh; s.mm.instance_count = cap; s.mm.visible_instance_count = cap
	for i in cap: s.mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO))
	s.node.multimesh = s.mm; s.node.material_override = mat; s.node.custom_aabb = AABB(Vector3(-90,-20,-90), Vector3(180,120,180)); s.node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if solid else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(s.node); return s

func _bb(tex: String, add: bool) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_texture = load("res://assets/tex/%s.png" % tex); m.vertex_color_use_as_albedo = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if add else BaseMaterial3D.SHADING_MODE_PER_VERTEX
	m.billboard_mode = BaseMaterial3D.BILLBOARD_DISABLED; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.disable_receive_shadows = true
	if add: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	return m

func _ready() -> void:
	var q := QuadMesh.new()
	var web := OS.has_feature("web")
	dust = _mk(160 if web else 320, q, _bb("p_smoke_07", false))
	glow = _mk(200, q, _bb("p_flare_01", true))
	var bm := BoxMesh.new(); bm.size = Vector3(1, .7, .8); var m := StandardMaterial3D.new(); m.vertex_color_use_as_albedo = true; m.roughness = .8
	bits = _mk(180 if web else 420, bm, m, true)
	var fm := ShaderMaterial.new(); fm.shader = load("res://src/flame.gdshader")
	flames = _mk(260, q, fm)

func _spawn(s: Sys, p: Vector3, v: Vector3, life: float, a: float, b: float, c: Color, grav := 0.0, drag := 1.5) -> void:
	var i := s.i; s.i = (i + 1) % s.cap
	s.p[i] = p; s.v[i] = v; s.age[i] = 0.0; s.life[i] = life; s.s0[i] = a; s.s1[i] = b; s.col[i] = c; s.rot[i] = randf() * TAU; s.grav[i] = grav; s.drag[i] = drag

static func rv(k := 1.0) -> Vector3: return Vector3(randfn(0, 1), randfn(0, 1), randfn(0, 1)) * k * .6

func puff(p: Vector3, n: int, size: float, c := Color(.86,.8,.7,.55), up := .6, spread := 1.6) -> void:
	for i in n: _spawn(dust, p + rv(size * .4), rv(spread) + Vector3.UP * up, randf_range(.7, 1.6), size * randf_range(.5, .8), size * randf_range(1.3, 2.2), c, 0, 1.8)
func sparks(p: Vector3, n: int, c := Color(1,.72,.3), sp := 6.0, sz := .22) -> void:
	for i in n: _spawn(glow, p, rv(sp) + Vector3.UP * 2, randf_range(.2, .6), sz, .02, c, 12, .6)
func flash(p: Vector3, size: float, c := Color(1,.75,.4)) -> void: _spawn(glow, p, Vector3.ZERO, .16, size, size * 1.4, c, 0, 0)
func debris(p: Vector3, n: int, c: Color, sz := .2, sp := 4.0) -> void:
	for i in n: _spawn(bits, p + rv(.3), rv(sp) + Vector3.UP * 2.5, randf_range(1.4, 2.8), sz * randf_range(.5, 1.3), 0, c * randf_range(.75, 1.1), 14, .3)
func flame(p: Vector3, size: float, v := Vector3(0, 1.6, 0), life := .55, c := Color(1,1,1,1)) -> void: _spawn(flames, p + rv(.12), v + rv(.3), life * randf_range(.7, 1.2), size, size * .35, c, -1, .6)
func boom(p: Vector3, r: float) -> void:
	flash(p, r * 3.2); flash(p, r * 1.6, Color(1, 1, .9))
	for i in 14: _spawn(flames, p + rv(r * .3), rv(r * 2.4) + Vector3.UP, randf_range(.25, .55), r * .8, r * .2, Color.WHITE, 0, 3)
	for i in 18: _spawn(dust, p + rv(r * .3), rv(r * 1.8) + Vector3.UP * 1.4, randf_range(.9, 2.2), r * .5, r * randf_range(1.1, 1.8), Color(.32,.29,.27,.75).lerp(Color(.8,.74,.66,.6), randf()), -.6, 2.4)
	sparks(p, 26, Color(1,.6,.25), r * 5.0, .28)

func _process(dt: float) -> void:
	if dt <= 0.0: return
	var cb := cam.global_basis if cam else Basis.IDENTITY
	for s in [dust, glow, bits, flames]:
		var anyv := false
		for i in s.cap:
			var L: float = s.life[i]
			if L < 0: continue
			anyv = true
			var a: float = s.age[i] + dt
			if a >= L:
				s.life[i] = -1.0; s.mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO)); continue
			s.age[i] = a
			var v: Vector3 = s.v[i]; v.y -= s.grav[i] * dt; v *= maxf(0, 1 - s.drag[i] * dt)
			var p: Vector3 = s.p[i] + v * dt; var t := a / L
			if s.solid:
				var g: float = ground.call(p.x, p.z) + .08
				if p.y < g: p.y = g; v = Vector3(v.x * .5, absf(v.y) * .3, v.z * .5); s.rot[i] *= .9
				var k: float = s.s0[i] * (1.0 if t < .75 else (1 - t) * 4)
				s.mm.set_instance_transform(i, Transform3D(Basis(Vector3(.6,.7,.3).normalized(), s.rot[i] + a * v.length() * 1.5).scaled(Vector3.ONE * maxf(k, .001)), p))
				if a == dt or t < .1: s.mm.set_instance_color(i, s.col[i])
			else:
				var k: float = lerpf(s.s0[i], s.s1[i], 1 - (1 - t) * (1 - t))
				var bb := cb if s == flames else cb * Basis(Vector3.BACK, s.rot[i])
				s.mm.set_instance_transform(i, Transform3D(bb.scaled_local(Vector3.ONE * k), p))
				var c: Color = s.col[i]; c.a *= (1 - t) * minf(1, a * 12) if s == dust else 1 - t
				if s == glow: c = c * (1 - t); c.a = 1
				if s == flames: c.r = t; c.g = s.rot[i] / TAU
				s.mm.set_instance_color(i, c)
			s.p[i] = p; s.v[i] = v
		s.node.visible = anyv
