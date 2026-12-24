class_name Desk extends Node3D
## 工作台布景：桌面、木匣外框、立起的匣盖背景画、摆件、灯光。
var sun: DirectionalLight3D; var env: Environment; var lamp: OmniLight3D; var night := false
const BG := {grass = "grass", sand = "sand", snow = "snow", dusk = "sand", stone = "snow", sea = "sea", night = "night"}
static func wood(tex: String, scale := .12, tint := Color.WHITE, rough := .75) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_texture = load("res://assets/tex/%s_Diffuse.jpg" % tex); m.normal_enabled = true; m.normal_texture = load("res://assets/tex/%s_nor_gl.jpg" % tex); m.roughness_texture = load("res://assets/tex/%s_Rough.jpg" % tex); m.roughness = rough; m.albedo_color = tint
	m.uv1_triplanar = true; m.uv1_world_triplanar = true; m.uv1_scale = Vector3.ONE * scale; return m
func _box(s: Vector3, p: Vector3, m: Material, rot := Vector3.ZERO, par: Node3D = self) -> MeshInstance3D:
	var b := BoxMesh.new(); b.size = s; b.material = m; var i := MeshInstance3D.new(); i.mesh = b; i.position = p; i.rotation = rot; par.add_child(i); return i
func _item(n: String, p: Vector3, yaw := 0.0, k := 1.0, rot = null) -> void:
	var s: Node3D = load("res://assets/desk/%s.glb" % n).instantiate(); s.scale = Vector3.ONE * 40 * k; s.position = p; s.rotation = rot if rot != null else Vector3(0, yaw, 0); add_child(s)
func setup(size: Vector2, theme: String, bg: String, night_: bool) -> void:
	night = night_; var T := -6.0; var hw := size.x / 2; var hd := size.y / 2
	_box(Vector3(260, 3, 200), Vector3(0, T - 1.5, 10), wood("wood_table_001", .022, Color(1.2, 1.25, 1.22), .62))
	var fr := wood("fine_grained_wood", .07, Color(.78, .56, .38), .5); var inner := wood("dark_wood", .1, Color(.9,.8,.7))
	var w := 1.3; var top := .55; var h := top - T
	for s in [-1, 1]:
		_box(Vector3(w, h, size.y + w * 2), Vector3(s * (hw + w / 2), T + h / 2, 0), fr); _box(Vector3(size.x + w * 2, h, w), Vector3(0, T + h / 2, s * (hd + w / 2)), fr)
	# 铜包角
	var br := StandardMaterial3D.new(); br.albedo_color = Color("#c99a4a"); br.metallic = .9; br.roughness = .35
	for x in [-1, 1]: for z in [-1, 1]: _box(Vector3(2.6, h * .8, 2.6), Vector3(x * (hw + w - 1.15), T + h * .52, z * (hd + w - 1.15)), br)
	# 匣盖
	var lid := Node3D.new(); lid.position = Vector3(0, top, -hd - w); lid.rotation.x = -.12; add_child(lid); var lw := size.x + w * 2; var lh := maxf(lw * .62, 22.0)
	_box(Vector3(lw, lh, .6), Vector3(0, lh / 2, -.8), inner, Vector3.ZERO, lid)
	for s in [-1, 1]: _box(Vector3(1.0, lh, 2.4), Vector3(s * (lw / 2 - .5), lh / 2, .2), fr, Vector3.ZERO, lid)
	_box(Vector3(lw, 1.0, 2.4), Vector3(0, lh - .5, .2), fr, Vector3.ZERO, lid)
	for s in [-.6, .6]: _box(Vector3(3, .7, .7), Vector3(s * hw, .1, .3), br, Vector3.ZERO, lid)
	var q := QuadMesh.new(); q.size = Vector2(lw - 2, lh - 1); var pm := StandardMaterial3D.new(); pm.albedo_texture = load("res://assets/img/bg_%s.jpg" % bg); pm.roughness = .95; var asp := q.size.x / q.size.y; var ia := float(pm.albedo_texture.get_width()) / pm.albedo_texture.get_height()
	pm.emission_enabled = true; pm.emission_texture = pm.albedo_texture; pm.emission_energy_multiplier = .22 if not night else .5
	if asp > ia: pm.uv1_scale = Vector3(1, ia / asp, 1); pm.uv1_offset.y = (1 - ia / asp) * .35
	else: pm.uv1_scale = Vector3(asp / ia, 1, 1); pm.uv1_offset.x = (1 - asp / ia) * .5
	q.material = pm; var qi := MeshInstance3D.new(); qi.mesh = q; qi.position = Vector3(0, lh / 2 - .5, -.42); lid.add_child(qi)
	# 摆件
	var X := hw + w
	_item("desk_lamp_arm_01", Vector3(-X - 17, T + 3.5, -hd - 4), .9); _item("book_encyclopedia_set_01", Vector3(X + 6, T, -hd - 6), -.25); _item("mantel_clock_01", Vector3(X + 17, T + 9.5, -hd - 6), -.25)
	_item("potted_plant_01", Vector3(X + 42, T + .5, -hd - 12), .5, .8); _item("metal_toolbox", Vector3(-X - 14, T, 4), 1.2); _item("wooden_bowl_01", Vector3(X + 12, T, 6), 0)
	_item("jug_01", Vector3(X + 15, T, 22), .8); _item("hand_plane_no4", Vector3(-X - 12, T, 21), 1.2); _item("binder_notebook", Vector3(X + 7, T + .1, hd - 2), .35); _item("pocket_watch", Vector3(X + 9, T + .6, hd - 10), 0, 1.6, Vector3(-PI / 2, .5, 0))
	_item("measuring_tape_01", Vector3(-X - 6, T, hd - 4), .5, 1.3); _item("cross_pein_hammer", Vector3(-X - 10, T + .6, hd + 6), 0, 1.0, Vector3(PI / 2, .7, 0)); _item("screwdriver", Vector3(-6, T + .6, hd + 10), 0, 1.4, Vector3(PI / 2, 1.2, 0)); _item("rubber_duck_toy", Vector3(-X - 19, T, -hd + 14), .8, .8)
	_item("round_spectacles", Vector3(9, T + .9, hd + 10), .3, 1.2); _item("vintage_oil_lamp", Vector3(-X - 7, T, -hd - 9), 0, .75); _item("brass_goblets", Vector3(X + 34, T, 2), .6)
	# 灯光
	env = Environment.new(); var sky := Sky.new(); var ps := PanoramaSkyMaterial.new(); ps.panorama = load("res://assets/hdri/artist_workshop.hdr"); sky.sky_material = ps; env.sky = sky; env.background_mode = Environment.BG_SKY; env.sky_rotation = Vector3(0, 2.2, 0)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.tonemap_mode = Environment.TONE_MAPPER_AGX; env.tonemap_white = 6.0
	env.background_energy_multiplier = 3.6 if not night else .3; env.ambient_light_energy = .7 if not night else 2.1; env.ambient_light_sky_contribution = .75 if not night else .1; env.ambient_light_color = Color("#ffe9cf") if not night else Color("#6a7fc0")
	env.adjustment_enabled = true; env.adjustment_saturation = 1.02; env.adjustment_contrast = 1.0; env.tonemap_exposure = 1.15
	if not OS.has_feature("web"):
		env.ssao_enabled = true; env.ssao_radius = 1.4; env.ssao_intensity = 2.2; env.glow_enabled = true; env.glow_intensity = .5; env.glow_hdr_threshold = 1.3; env.glow_bloom = .02
	else: env.glow_enabled = true; env.glow_intensity = .4; env.glow_hdr_threshold = 1.0
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sun = DirectionalLight3D.new(); sun.rotation = Vector3(-.92, -.72, 0); sun.light_color = Color("#ffe2b8") if not night else Color("#8fb0ff"); sun.light_energy = 2.1 if not night else .75; sun.shadow_enabled = true; sun.directional_shadow_max_distance = 120; sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; sun.shadow_blur = 1.4; sun.light_angular_distance = 0.0; sun.shadow_bias = .06; sun.shadow_normal_bias = 1.6
	if theme == "dusk": sun.light_color = Color("#ffb97a"); sun.rotation = Vector3(-.6, -1.0, 0)
	add_child(sun)
	lamp = OmniLight3D.new(); lamp.position = Vector3(-X - 4, 17, -hd + 4); lamp.light_color = Color("#ffb060"); lamp.light_energy = 3.0 if night else 1.2; lamp.omni_range = 60; lamp.omni_attenuation = .9; add_child(lamp)
