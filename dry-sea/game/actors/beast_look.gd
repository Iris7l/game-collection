class_name BeastLook extends Node3D
## 背船蟹与盐虱：没有骨骼动画，脚自己找落点，身子随步子起伏。
var p: Person
var big := true
var parts := {}
var legs: Array = []
var body: Node3D
var phase := 0.0
var hit_t := -1.0
var flat := 0.0
var claws: Array = []
var mats: Array[ShaderMaterial] = []
var last := Vector3.ZERO
var held := ""
var drawn := false
static var src: Node

func setup(who: Person) -> void:
	p = who
	big = p.race == "背船蟹"
	if src == null: src = load("res://models/beast.glb").instantiate()
	Look.prepare()
	body = Node3D.new()
	add_child(body)
	if big:
		_part("蟹身", body)
		_part("蟹壳", body).position = Vector3(0, -0.62, 0.05)
		for i in 6:
			var s := 1.0 if i < 3 else -1.0
			var k := i % 3
			var hip := Vector3(s * 1.25, 0.0, 0.55 - k * 0.62)
			var rest := Vector3(s * (2.75 - absf(k - 1.0) * 0.25), 0, 1.35 - k * 1.45)
			legs.append({"hip": hip, "rest": rest, "a": _part("蟹腿一", self), "b": _part("蟹腿二", self), "foot": Vector3.ZERO, "from": Vector3.ZERO, "t": 1.0, "set": false, "ph": (i % 3 + (0 if i < 3 else 1)) % 2, "la": 1.25, "lb": 1.75})
		for s in [1.0, -1.0]: claws.append({"s": s, "a": _part("蟹臂", self), "b": _part("大螯" if s > 0 else "小螯", self)})
	else:
		for i in 6:
			var m := _part("虱%d" % i, body)
			parts[i] = m
func _part(n: String, to: Node) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = (src.find_child(n, true, false) as MeshInstance3D).mesh
	to.add_child(m)
	m.visibility_range_end = 420.0 if big else 90.0
	for i in m.mesh.get_surface_count():
		var k: String = m.mesh.surface_get_material(i).resource_name
		var mt: Material
		if k in ["eye_black", "canvas_red"]: mt = Mats.get_mat(k)
		else:
			mt = ShaderMaterial.new()
			mt.shader = load("res://shaders/wear.gdshader")
			mt.set_shader_parameter("wa", Look.tex.wa)
			mt.set_shader_parameter("wn", Look.tex.wn)
			var c := {"chitin": (Color(0.27, 0.15, 0.12) if n in ["大螯", "小螯", "蟹腿二"] else Color(0.40, 0.27, 0.21)) if big else Color(0.62, 0.58, 0.50), "painted": Color(0.42, 0.48, 0.47), "rust": Color(0.42, 0.27, 0.19), "coral": Color(0.70, 0.64, 0.56), "plank": Color(0.42, 0.34, 0.26)}
			mt.set_shader_parameter("col", Look._v(c.get(k, Color(0.4, 0.35, 0.3))))
			mt.set_shader_parameter("layer", 2.0 if k == "chitin" else 3.0 if k == "painted" else 1.0)
			mt.set_shader_parameter("scale", 0.9 if big else 3.0)
			mt.set_shader_parameter("salt", 0.5)
			mt.set_shader_parameter("nk", 1.6)
			if k == "painted":
				mt.set_shader_parameter("metal", 0.4)
				mt.set_shader_parameter("rust", 0.8)
			var z := PackedFloat32Array()
			z.resize(16)
			mt.set_shader_parameter("wound", z)
			mt.set_shader_parameter("lost", z)
			mats.append(mt)
		m.set_surface_override_material(i, mt)
	return m
func play(n: String, _s := 1.0, _b := -1.0, _f := -1.0) -> void:
	if n == "Death01": flat = maxf(flat, 0.01)
func tick(_dt: float, _m := false) -> void: pass
func strike() -> void: hit_t = 0.0
func wounds() -> void: pass
func refresh() -> void: pass

## 由角色驱动
func drive(a: Actor, dt: float) -> void:
	var spd := a.speed_now
	if flat > 0.0: flat = minf(1.0, flat + dt * 1.4)
	if hit_t >= 0.0:
		hit_t += dt
		if hit_t > 1.5: hit_t = -1.0
	if not big:
		phase += dt * (2.0 + spd * 3.0)
		var lie := a.position.y
		for i in 6:
			var z := 0.32 - i * 0.135
			parts[i].position = Vector3(sin(phase - i * 0.7) * 0.03 * minf(spd, 2.0), 0.13 + absf(sin(phase * 2.0 - i)) * 0.012 * spd - flat * 0.03, z)
			parts[i].rotation = Vector3(0, PI * 0.0 + cos(phase - i * 0.7) * 0.12 * minf(spd, 1.5), flat * PI)
		return
	phase += dt
	var inv := global_transform.affine_inverse()
	var h := lerpf(1.55 + sin(phase * 1.3) * 0.05, 0.62, flat)
	var lean := Vector3.ZERO
	var dir := Vector3(sin(a.yaw), 0, cos(a.yaw))
	var spin := absf(angle_difference(rotation.y, a.yaw))
	var busy := legs.filter(func(l): return l.t < 1.0).size()
	for l in legs:
		var home := global_transform * Vector3(l.rest.x, 0, l.rest.z) + dir * spd * 0.42
		home.y = Nav.floor_y(home)
		if not l.set:
			l.foot = home
			l.set = true
		if l.t >= 1.0 and flat <= 0.0 and l.foot.distance_to(home) > 0.75 + 0.1 * spd and busy < 3:
			l.from = l.foot
			l.t = 0.0
			busy += 1
		if l.t < 1.0:
			l.t = minf(1.0, l.t + dt * (2.6 + spd * 0.8))
			l.foot = l.from.lerp(home, smoothstep(0.0, 1.0, l.t))
			l.foot.y += sin(l.t * PI) * 0.7
			if l.t >= 1.0: G.root.stomp(l.foot, 0.35)
		lean.x += (inv * l.foot).z * (0.02 if l.t < 1.0 else 0.0)
	var atk := 0.0
	if hit_t >= 0.0: atk = smoothstep(0.0, 0.55, hit_t) * (1.0 - smoothstep(0.66, 0.78, hit_t))
	var slam := 0.0
	if hit_t >= 0.0: slam = smoothstep(0.62, 0.76, hit_t) * (1.0 - smoothstep(0.95, 1.5, hit_t))
	body.position = Vector3(0, h + atk * 0.25 - slam * 0.35, -atk * 0.35 + slam * 0.6)
	body.rotation = Vector3(-atk * 0.22 + slam * 0.20 + sin(phase * 1.3) * 0.015, 0, sin(phase * 0.9) * 0.02 + flat * 0.35)
	for l in legs:
		var hip: Vector3 = body.transform * l.hip
		var foot: Vector3 = inv * l.foot
		if flat > 0.0: foot = foot.lerp(Vector3(l.hip.x * 1.7, 0.1, l.hip.z * 1.4), flat)
		_ik(hip, foot, l.la, l.lb, l.a, l.b, Vector3(signf(l.hip.x) * 0.35, 1.0, 0))
	for c in claws:
		var sh: Vector3 = body.transform * Vector3(c.s * 0.95, 0.0, 0.95)
		var big_one: bool = c.s > 0
		var tip := Vector3(c.s * (1.0 + sin(phase * 0.8 + c.s) * 0.12), 1.15 + sin(phase * 1.1 + c.s) * 0.12, 2.3)
		if big_one: tip = tip.lerp(Vector3(0.9, 3.5, 1.3), atk).lerp(Vector3(0.2, 0.35, 3.3), slam)
		if flat > 0.0: tip = tip.lerp(Vector3(c.s * 1.8, 0.2, 2.2), flat)
		_ik(sh, tip, 1.05, 1.1, c.a, c.b, Vector3(c.s, 0.6, 0))
func _ik(a: Vector3, c: Vector3, la: float, lb: float, ma: Node3D, mb: Node3D, pole: Vector3) -> void:
	var d := c - a
	var L := clampf(d.length(), 0.2, la + lb - 0.02)
	var n := d.normalized()
	var x := (la * la - lb * lb + L * L) / (2.0 * L)
	var y := sqrt(maxf(0.0, la * la - x * x))
	var up := (pole - n * pole.dot(n)).normalized()
	var k := a + n * x + up * y
	var e := a + n * L
	ma.transform = _aim(a, k)
	mb.transform = _aim(k, e)
## 部件沿自身 +y（Blender 里的 z）伸出
func _aim(a: Vector3, b: Vector3) -> Transform3D:
	var y := (b - a).normalized()
	var x := y.cross(Vector3.UP)
	if x.length() < 0.05: x = Vector3.RIGHT
	x = x.normalized()
	return Transform3D(Basis(x, y, x.cross(y)), a)
