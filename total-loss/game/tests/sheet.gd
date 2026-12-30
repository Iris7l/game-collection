extends Node3D
# 样张：godot res://tests/sheet.tscn -- out=/tmp/x.png dir=chars near
func _ready():
	var a := {}
	for s in OS.get_cmdline_user_args(): var p = s.split("="); a[p[0]] = p[1] if p.size() > 1 else "1"
	var env := WorldEnvironment.new(); var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color("2a1458")
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color("6a5bd6"); e.ambient_light_energy = .55; e.tonemap_mode = Environment.TONE_MAPPER_LINEAR; e.glow_enabled = true; e.glow_intensity = .5; e.glow_hdr_threshold = 1.1
	env.environment = e; add_child(env)
	var sun := DirectionalLight3D.new(); sun.rotation_degrees = Vector3(-52, 38, 0); sun.shadow_enabled = true; sun.light_color = Color("fff1d8"); sun.light_energy = 1.25; add_child(sun)
	var fl := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2(60, 60); fl.mesh = pm; fl.material_override = Mats.flat(Color(a.get("floor", "2bb6c4"))); add_child(fl)
	var dir = a.get("dir", "chars"); var names := []
	for f in DirAccess.get_files_at("res://models/" + dir): if f.ends_with(".glb"): names.append(f.trim_suffix(".glb"))
	if a.has("only"): names = Array(a.only.split(","))
	var cols := int(a.get("cols", "7")); var sp := float(a.get("sp", "1.7")); var i := 0
	for n in names:
		var o = load("res://models/%s/%s.glb" % [dir, n]).instantiate(); Mats.apply(o); add_child(o)
		o.position = Vector3((i % cols - (min(cols, names.size()) - 1) / 2.) * sp, 0, (i / cols - ceil(names.size() / float(cols)) / 2. + .5) * sp * 1.25); o.rotation_degrees.y = float(a.get("rot", "180")) ; i += 1
	var cam := Camera3D.new(); add_child(cam); cam.fov = 32
	var d := float(a.get("dist", "13")); var el := deg_to_rad(float(a.get("el", "68")))
	cam.position = Vector3(0, .8 + sin(el) * d, cos(el) * d); cam.look_at(Vector3(0, .6, 0)); cam.current = true
	var q := MeshInstance3D.new(); var qm := QuadMesh.new(); q.mesh = qm; q.extra_cull_margin = 9999; var im := ShaderMaterial.new(); im.shader = load("res://shaders/ink.gdshader"); q.material_override = im; cam.add_child(q); q.position.z = -1
	for k in 4: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(a.get("out", "/tmp/sheet.png")); get_tree().quit()
