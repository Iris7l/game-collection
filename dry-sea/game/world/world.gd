class_name World extends Node3D
## 场景骨架：天空、日光、地形。时间由 hour 决定（0 到 24）。
const HALF := 640
static var heights: PackedFloat32Array
static var inst: World
var env: Environment
var sun: DirectionalLight3D
var sky_mat: ShaderMaterial
var ground_mats: Array[ShaderMaterial] = []
var rings: Array[MeshInstance3D] = []
var hour := 9.0
var storm := 0.0

func _init() -> void:
	inst = self
	if heights.is_empty(): heights = FileAccess.get_file_as_bytes("res://data/height.bin").to_float32_array()

## 任意位置的地面高度，双线性插值
static func height(x: float, z: float) -> float:
	var fx := clampf(x + HALF, 0.0, 1279.99); var fz := clampf(z + HALF, 0.0, 1279.99); var i := int(fx); var j := int(fz); fx -= i; fz -= j
	var k := j * 1281 + i
	return lerpf(lerpf(heights[k], heights[k + 1], fx), lerpf(heights[k + 1281], heights[k + 1282], fx), fz)
static func on_ground(p: Vector3) -> Vector3: return Vector3(p.x, height(p.x, p.z), p.z)

func _ready() -> void:
	_sky(); _ground()

func _sky() -> void:
	env = Environment.new(); env.background_mode = Environment.BG_SKY; env.sky = Sky.new()
	sky_mat = ShaderMaterial.new(); sky_mat.shader = load("res://shaders/sky.gdshader"); env.sky.sky_material = sky_mat; env.sky.radiance_size = Sky.RADIANCE_SIZE_128; env.sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.ambient_light_energy = 1.0
	env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_exposure = 0.80; env.tonemap_white = 6.0
	env.ssao_enabled = true; env.ssao_radius = 1.6; env.ssao_intensity = 2.2; env.ssao_power = 1.4
	env.fog_enabled = true; env.fog_mode = Environment.FOG_MODE_EXPONENTIAL; env.fog_density = 0.0007; env.fog_aerial_perspective = 0.55; env.fog_sun_scatter = 0.18; env.fog_height = 6.0; env.fog_height_density = 0.012; env.fog_sky_affect = 0.25
	env.adjustment_enabled = true; env.adjustment_contrast = 1.08; env.adjustment_saturation = 0.92
	env.glow_enabled = true; env.glow_intensity = 0.35; env.glow_bloom = 0.03
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sun = DirectionalLight3D.new(); sun.shadow_enabled = true; sun.directional_shadow_max_distance = 260.0; sun.directional_shadow_split_1 = 0.06; sun.directional_shadow_split_2 = 0.18; sun.directional_shadow_split_3 = 0.45; sun.directional_shadow_blend_splits = true; sun.light_angular_distance = 0.6; sun.shadow_blur = 1.2; add_child(sun)
	set_hour(hour)

func set_hour(h: float) -> void:
	hour = fposmod(h, 24.0)
	var a := (hour - 6.0) / 12.0 * PI; var up := sin(a); var day := smoothstep(-0.08, 0.22, up)
	var el := maxf(absf(up) * 0.92, 0.10); var az := lerpf(-1.15, 1.15, fposmod(hour - 6.0, 12.0) / 12.0)
	sun.basis = Basis(Vector3.UP, -az * 1.15 + 0.12) * Basis(Vector3.RIGHT, -asin(clampf(el, 0.0, 0.98)))
	var low := smoothstep(0.55, 0.05, up)
	sun.light_color = Color(1.0, 0.92, 0.79).lerp(Color(1.0, 0.70, 0.42), low).lerp(Color(0.55, 0.66, 0.9), 1.0 - day)
	sun.light_energy = lerpf(0.62, lerpf(2.7, 2.3, low), day) * (1.0 - storm * 0.6)
	var hz := Color(0.80, 0.765, 0.69).lerp(Color(0.86, 0.66, 0.47), low).lerp(Color(0.085, 0.11, 0.155), 1.0 - day)
	var zn := Color(0.44, 0.53, 0.60).lerp(Color(0.36, 0.41, 0.50), low).lerp(Color(0.03, 0.045, 0.085), 1.0 - day)
	hz = hz.lerp(Color(0.42, 0.44, 0.43) * (0.15 + 0.85 * day), storm * 0.8); zn = zn.lerp(Color(0.27, 0.30, 0.32) * (0.15 + 0.85 * day), storm * 0.8)
	sky_mat.set_shader_parameter("zenith", zn); sky_mat.set_shader_parameter("horizon", hz); sky_mat.set_shader_parameter("night", 1.0 - day); sky_mat.set_shader_parameter("storm", storm)
	env.fog_light_color = hz; env.fog_density = 0.0007 + storm * 0.004; env.ambient_light_energy = lerpf(0.62, 0.42, day)
	env.ambient_light_color = Color(0.36, 0.45, 0.62)
	env.ambient_light_sky_contribution = lerpf(0.15, 1.0, day)
	(Mats.get_mat("glow") as StandardMaterial3D).emission_energy_multiplier = lerpf(3.0, 0.25, smoothstep(0.1, 0.4, up))

func _tex(path: String, n: int) -> ImageTexture:
	return ImageTexture.create_from_image(Image.create_from_data(n, n, false, Image.FORMAT_RF, FileAccess.get_file_as_bytes(path)))

func _ground() -> void:
	var hn := _tex("res://data/height.bin", 1281); var hf := _tex("res://data/far.bin", 1025)
	for l in 8:
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/ground.gdshader")
		m.set_shader_parameter("height_near", hn); m.set_shader_parameter("height_far", hf)
		for t in [["splat", "splat.png"], ["road", "road.png"], ["ga", "ground_a.webp"], ["gn", "ground_n.webp"]]: m.set_shader_parameter(t[0], load("res://tex/" + t[1]))
		m.set_shader_parameter("cell", 0.5 * pow(2, l)); ground_mats.append(m)
		var mi := MeshInstance3D.new(); mi.mesh = _ring(l > 0); mi.material_override = m; mi.custom_aabb = AABB(Vector3(-9000, -60, -9000), Vector3(18000, 300, 18000)); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if l < 4 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi); rings.append(mi)

## 嵌套网格环：中心密、外圈疏，跟着镜头走，没有载入边界
func _ring(hollow: bool) -> ArrayMesh:
	var n := 64; var v := PackedVector3Array(); var ix := PackedInt32Array(); var w := n * 2 + 1
	for z in w: for x in w: v.append(Vector3(x - n, 0, z - n))
	for z in n * 2: for x in n * 2:
		if hollow and x >= 34 and x < 94 and z >= 34 and z < 94: continue
		var a := z * w + x
		if (x + z) % 2: ix.append_array([a, a + 1, a + w, a + 1, a + w + 1, a + w])
		else: ix.append_array([a, a + 1, a + w + 1, a, a + w + 1, a + w])
	for s in 4:
		for i in n * 2:   # 裙边，遮住层间缝隙
			var p: Array = [[Vector3(i - n, 0, -n), Vector3(i + 1 - n, 0, -n)], [Vector3(i + 1 - n, 0, n), Vector3(i - n, 0, n)], [Vector3(-n, 0, i + 1 - n), Vector3(-n, 0, i - n)], [Vector3(n, 0, i - n), Vector3(n, 0, i + 1 - n)]][s]
			var b := v.size(); v.append_array([p[0], p[1], p[0] + Vector3.DOWN, p[1] + Vector3.DOWN]); ix.append_array([b, b + 2, b + 1, b + 1, b + 2, b + 3])
	var arr := []; arr.resize(Mesh.ARRAY_MAX); arr[Mesh.ARRAY_VERTEX] = v; arr[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr); return m

func _process(_d: float) -> void:
	var c := get_viewport().get_camera_3d()
	if c == null: return
	for l in ground_mats.size():
		var s := pow(2, l); ground_mats[l].set_shader_parameter("snap", Vector2(snappedf(c.global_position.x, s), snappedf(c.global_position.z, s)))
