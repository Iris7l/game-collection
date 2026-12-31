class_name Fx extends MultiMeshInstance3D
# 粒子：只在生成时写一次，运动全部在顶点着色器里算
const MAX := 900
var i := 0
var m: ShaderMaterial
var now := 0.0
var live := 0
func _init() -> void:
	multimesh = MultiMesh.new(); multimesh.transform_format = MultiMesh.TRANSFORM_3D; multimesh.use_colors = true; multimesh.use_custom_data = true
	var q := QuadMesh.new(); q.size = Vector2(2, 2); multimesh.mesh = q; multimesh.instance_count = MAX
	m = ShaderMaterial.new(); m.shader = load("res://shaders/fx.gdshader"); m.render_priority = 6; material_override = m
	custom_aabb = AABB(Vector3(-500, -500, -500), Vector3(1000, 1000, 1000)); cast_shadow = SHADOW_CASTING_SETTING_OFF
	for k in MAX: multimesh.set_instance_transform(k, Transform3D(Vector3.ZERO, Vector3(0, -99, 1), Vector3.ZERO, Vector3.ZERO))
func p(s: int, px: float, py: float, vx: float, vy: float, size: float, life: float, c: Color, w := 0.0, rot := 0.0) -> void:
	multimesh.set_instance_transform(i, Transform3D(Vector3(vx, vy, size), Vector3(rot, now, life), Vector3(0, 0, 1), Vector3(px, 0, py)))
	multimesh.set_instance_color(i, c); multimesh.set_instance_custom_data(i, Color(0, 0, s, w)); i = (i + 1) % MAX
func step(dt: float) -> void: now += dt; m.set_shader_parameter("now", now)
func spark(px: float, py: float, c: Color, k := 4, v := 9.0) -> void:
	for j in k:
		var a := randf() * TAU; var q := v * randf_range(0.4, 1.0); p(3, px, py, cos(a) * q, sin(a) * q, randf_range(0.12, 0.24), randf_range(0.18, 0.38), c)
func boom(px: float, py: float, r: float, c: Color) -> void:
	p(0, px, py, 0, 0, r * 3.2, 0.35, c)
	p(5, px, py, 0, 0, r * 1.5, 0.22, c, randf())
	p(1, px, py, 0, 0, r * 2.4, 0.42, c)
	var k := int(4 + r * 4)
	for j in k:
		var a := randf() * TAU; var q := randf_range(1.0, 5.0) * (0.7 + r * 0.5); p(2, px + cos(a) * r * 0.3, py + sin(a) * r * 0.3, cos(a) * q, sin(a) * q, r * randf_range(0.4, 0.85), randf_range(0.4, 0.8), Color("ff9a2e") if j % 3 else c, randf())
	for j in k + 2:
		var a := randf() * TAU; var q := randf_range(5.0, 13.0); p(4, px, py, cos(a) * q, sin(a) * q, randf_range(0.1, 0.24), randf_range(0.5, 0.9), [Color("ff7a2a"), Color("f5ecd2"), Color("38c6bf"), c][j % 4], randf_range(-2, 2), randf() * 6.0)
	spark(px, py, Color("ffe9a8"), 5 + int(r * 3), 16.0)
func tickets(px: float, py: float, k: int) -> void:
	for j in k:
		var a := randf() * TAU; var q := randf_range(3.0, 11.0); p(7, px, py, cos(a) * q, sin(a) * q, randf_range(0.25, 0.42), randf_range(0.9, 1.6), Color("fff3cf") if j % 2 else Color("ffd84a"), randf_range(-1, 1), randf() * 6.0)
