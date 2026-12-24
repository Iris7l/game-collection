extends Node3D
## 巷口小馆：场景搭建 + 一晚营业的全部流程

const SAVE := "user://save.json"
var S := {}                         # 存档
var mode := "title"
var hud: Hud
var audio: Sfx
var plan: Planner
var cam: Camera3D
var sun: DirectionalLight3D
var env: Environment
var chef: Actor
var props := {}
var stations: Array[Station] = []
var tables: Array = []
var groups: Array = []
var room: Node3D
var decor: Node3D
var ghosts: Array = []              # 街上走动的路人
# 主角
var ppos := Vector3(10, 0, 3)
var pface := Vector3(0, 0, -1)
var pvel := Vector3.ZERO
var held = null
var dash_t := 0.0
var dash_cd := 0.0
var target = null                   # Station 或 table 字典
var working := false
var work_t := 0.0
# 营业
var clean := 4
var clock := 0.0
var spawn_i := 0
var spawn_at := 0.0
var schedule: Array = []
var hearts := 3
var earned := 0
var tips := 0
var combo := 0
var best_combo := 0
var served := 0
var perfect := 0
var left := 0
var day := {}
var gid := 0
var closing := false
var bot := false
var helper: Actor
var hstate := {}
var shake := 0.0
var in_axis := Vector2.ZERO         # 触屏摇杆
var t_all := 0.0
var auto_test := ""
var lay_a := -1
var lamp_nodes: Array = []
var weather: CPUParticles3D
var sky_m: ShaderMaterial
var test_log := []

func _ready() -> void:
	randomize()
	audio = Sfx.new(); add_child(audio)
	_load_props(); _load_save()
	_build_world()
	plan = Planner.new(self)
	hud = Hud.new(); hud.g = self; var cl := CanvasLayer.new(); add_child(cl); cl.add_child(hud)
	_build_kitchen()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--test="): auto_test = a.substr(7)
	if auto_test != "": add_child(load("res://scripts/test.gd").new())
	else: goto_title()

# ================================================================ 素材与场景
func _load_props() -> void:
	var sc: Node = load("res://assets/models/props.glb").instantiate()
	for c in sc.find_children("*", "MeshInstance3D", true, false): props[String(c.name)] = c.mesh
	sc.free()
	for n in ["luckycat", "sleepcat", "tree", "trike", "jars", "scooter", "snowman", "radio", "umbrella", "bonsai", "clock"]:
		var p := "res://assets/models/tp_%s.glb" % n
		if ResourceLoader.exists(p):
			var s: Node = load(p).instantiate()
			for c in s.find_children("*", "MeshInstance3D", true, false): props["tp_" + n] = c.mesh
			s.free()
func prop(n: String) -> MeshInstance3D:
	var m := MeshInstance3D.new(); m.mesh = props.get(n)
	if m.mesh == null: push_warning("no prop " + n)
	return m
func put(n: String, p: Vector3, ry := 0.0, s := 1.0, par: Node3D = null) -> MeshInstance3D:
	var m := prop(n); m.position = p; m.rotation.y = ry; m.scale = Vector3.ONE * s; (par if par else room).add_child(m); return m
func item_node(it: Dictionary) -> Node3D:
	var n := Node3D.new()
	match it.k:
		"ing": n.add_child(prop(it.id))
		"tea": n.add_child(prop("tea"))
		"dirty":
			for i in it.n: var p := prop("plate_dirty"); p.position.y = i * 0.1; n.add_child(p)
		"plate":
			var on := "plate"
			for d in DB.DISH:
				if _match(it.parts, DB.DISH[d].parts): on = DB.DISH[d].on
			if it.parts.has("noodles"): on = "bowl"
			n.add_child(prop(on))
			var y: float = {"plate": 0.05, "bowl": 0.17, "steam_tray": 0.05}[on]; var ps: Array = it.parts.duplicate()
			ps.sort_custom(func(a, b): return (a in ["rice", "noodles"]) and not (b in ["rice", "noodles"]))
			for i in ps.size():
				var p := prop(DB.PART_MESH[ps[i]]); p.position.y = y; p.scale = Vector3.ONE * (1.06 if i == 0 else 0.84); n.add_child(p); y += 0.15
	return n
func puff(col: Color, n: int, life: float, size: float, up: float, glow := false) -> CPUParticles3D:
	var p := CPUParticles3D.new(); p.amount = n; p.lifetime = life; p.direction = Vector3.UP; p.spread = 14.0; p.gravity = Vector3.ZERO
	p.initial_velocity_min = up * 0.6; p.initial_velocity_max = up; p.scale_amount_min = 0.7; p.scale_amount_max = 1.2; p.color = col
	var cv := Curve.new(); cv.add_point(Vector2(0, 0.35)); cv.add_point(Vector2(0.4, 1)); cv.add_point(Vector2(1, 0.0 if glow else 1.3)); p.scale_amount_curve = cv
	var gr := Gradient.new(); gr.set_color(0, Color(1, 1, 1, 0.0 if not glow else 1.0)); gr.add_point(0.25, Color(1, 1, 1, 1)); gr.set_color(gr.get_point_count() - 1, Color(1, 0.5 if glow else 1.0, 0.4 if glow else 1.0, 0)); p.color_ramp = gr
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; p.emission_sphere_radius = 0.22
	p.mesh = _puff_mesh(size, glow); return p
var _pm := {}
func _puff_mesh(size: float, glow: bool) -> Mesh:
	var k := str(size) + str(glow)
	if _pm.has(k): return _pm[k]
	var q := QuadMesh.new(); q.size = Vector2.ONE * size
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.vertex_color_use_as_albedo = true; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.billboard_keep_scale = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED
	if glow: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	var gt := GradientTexture2D.new(); gt.fill = GradientTexture2D.FILL_RADIAL; gt.fill_from = Vector2(0.5, 0.5); gt.fill_to = Vector2(1.0, 0.5); gt.width = 64; gt.height = 64
	var gr := Gradient.new(); gr.set_color(0, Color(1, 1, 1, 1)); gr.add_point(0.6, Color(1, 1, 1, 0.75)); gr.set_color(gr.get_point_count() - 1, Color(1, 1, 1, 0)); gt.gradient = gr; m.albedo_texture = gt
	q.material = m; _pm[k] = q; return q
func burst(at: Vector3, col: Color, n := 12, size := 0.26, up := 2.6) -> void:
	var p := puff(col, n, 0.6, size, up, true); p.one_shot = true; p.explosiveness = 0.95; p.spread = 70.0; p.gravity = Vector3(0, -4, 0); p.position = at; add_child(p)
	get_tree().create_timer(1.3).timeout.connect(p.queue_free)
func sign_text(txt: String, p: Vector3, size: float, col: Color, vertical := false, font := "brush") -> Label3D:
	var l := Label3D.new(); l.font = load("res://assets/fonts/%s.ttf" % font); l.font_size = 128; l.pixel_size = size / 128.0; l.modulate = col; l.outline_size = 0; l.shaded = false
	l.text = "\n".join(txt.split("")) if vertical else txt; l.line_spacing = -14.0 if vertical else 0.0; l.position = p; l.double_sided = false; l.alpha_cut = Label3D.ALPHA_CUT_DISCARD; room.add_child(l); return l
func paper(p: Vector3, sz: Vector3, col := Color("#d8332b"), rz := 0.0) -> void:
	var m := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = sz; var mt := StandardMaterial3D.new(); mt.albedo_color = col; mt.roughness = 0.9; b.material = mt; m.mesh = b; m.position = p; m.rotation.z = rz; room.add_child(m)

func _build_world() -> void:
	room = Node3D.new(); add_child(room); decor = Node3D.new(); add_child(decor)
	env = Environment.new(); env.background_mode = Environment.BG_COLOR; env.background_color = Color("#2b2440")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color = Color("#c9a9b8"); env.ambient_light_energy = 0.75
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC; env.tonemap_exposure = 1.0; env.tonemap_white = 1.8
	env.glow_enabled = true; env.glow_intensity = 0.5; env.glow_bloom = 0.04; env.glow_hdr_threshold = 1.1
	env.adjustment_enabled = true; env.adjustment_saturation = 1.08; env.adjustment_contrast = 1.03
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sun = DirectionalLight3D.new(); sun.shadow_enabled = true; sun.rotation_degrees = Vector3(-56, -28, 0); sun.light_color = Color("#ffdcae"); sun.light_energy = 1.15
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; sun.directional_shadow_max_distance = 70; sun.shadow_blur = 1.6; sun.shadow_opacity = 0.62; add_child(sun)
	cam = Camera3D.new(); cam.fov = 28; cam.far = 140; add_child(cam); cam.make_current()
	for n in ["floor_kitchen", "floor_dining", "street", "step", "wall_back"]: put(n, Vector3.ZERO)
	for z in [-12.0, -24.0]: put("street", Vector3(0, -0.02, z))      # 石板路一直铺到屋后
	put("wall_side", Vector3(-1.3, 0, 0)); put("wall_side", Vector3(21.3, 0, 0))
	# 墙上
	for x in [1.0, 5.0, 15.0, 19.0]:
		var w := put("window", Vector3(x, 2.85, -1.16)); w.scale = Vector3(0.92, 0.92, 1)
	put("board_sign", Vector3(10, 3.1, -1.05), 0, 0.95); sign_text("巷口小馆", Vector3(10, 3.08, -0.88), 1.2, Color("#ffd67a"))
	put("chili", Vector3(7.0, 3.7, -0.9), 0, 0.95); put("garlic", Vector3(13.0, 3.7, -0.9), 0, 0.95)
	put("st_counter", Vector3.ZERO); put("st_counter", Vector3(20, 0, 0)); 
	if props.has("tp_jars"): put("tp_jars", Vector3(0, 1.0, 0), 0.3, 0.72)
	if props.has("tp_bonsai"): put("tp_bonsai", Vector3(20.35, 1.0, -0.15), 0.4)
	if props.has("tp_radio"): put("tp_radio", Vector3(19.55, 1.0, 0.1), 0.35)
	if props.has("tp_clock"): put("tp_clock", Vector3(10, 1.42, -1.02))
	put("shelf", Vector3(5.0, 1.72, -1.0), 0, 0.72); put("shelf", Vector3(15.0, 1.72, -1.0), 0, 0.72)
	paper(Vector3(3.1, 2.9, -0.96), Vector3(0.62, 0.62, 0.03), Color("#d8332b"), PI / 4); sign_text("福", Vector3(3.1, 2.9, -0.93), 0.52, Color("#ffd98a"))
	paper(Vector3(17.0, 2.9, -0.96), Vector3(0.62, 0.62, 0.03), Color("#d8332b"), PI / 4); sign_text("春", Vector3(17.0, 2.9, -0.93), 0.52, Color("#ffd98a"))
	# 街上
	put("lamp", Vector3(-3.2, -0.2, 14.6), 0.5); put("lamp", Vector3(23.2, -0.2, 14.6), -0.5)
	put("house_a", Vector3(-7.6, -0.2, 2.0), 0.0, 1.25); put("house_c", Vector3(27.8, -0.2, 2.0), 0.0, 1.25); put("house_b", Vector3(-9.5, -0.2, -6), 0, 1.3); put("house_b", Vector3(29.5, -0.2, -6), 0, 1.3)
	put("house_c", Vector3(1, -0.2, -9), 0, 1.35); put("house_a", Vector3(11, -0.2, -10), 0, 1.45); put("house_c", Vector3(20.5, -0.2, -9), 0, 1.35)
	put("pot_plant", Vector3(-2.4, -0.2, 12.4), 0, 1.1); put("pot_plant", Vector3(22.4, -0.2, 12.4), 1, 1.1); put("bench", Vector3(-4.6, -0.22, 11.2), PI / 2)
	if props.has("tp_tree"): put("tp_tree", Vector3(-6.2, -0.2, 9.2), 0.4, 1.0); put("tp_tree", Vector3(26.0, -0.2, 9.0), 2.0, 1.05)
	if props.has("tp_trike"): put("tp_trike", Vector3(25.2, -0.2, 13.6), 0.5)
	if props.has("tp_jars"): put("tp_jars", Vector3(-3.4, -0.2, 7.6), 0.2); put("tp_jars", Vector3(23.0, -0.2, 6.4), 1.2)
	if props.has("tp_sleepcat"): put("tp_sleepcat", Vector3(-4.6, 0.46, 11.4), 1.2)
	for x in [2.0, 18.0]: _omni(Vector3(x, 4.0, 1.0), Color("#ffb060"), 1.5, 9.0)
	_omni(Vector3(10, 4.6, 9.0), Color("#ffb871"), 1.6, 13.0)
	_omni(Vector3(-3.2, 3.6, 13.8), Color("#ffc777"), 1.2, 7.0); _omni(Vector3(23.2, 3.6, 13.8), Color("#ffc777"), 1.2, 7.0)
	var sq := MeshInstance3D.new(); var qm := QuadMesh.new(); qm.size = Vector2(150, 60); sq.mesh = qm; sq.position = Vector3(10, 8, -36); add_child(sq)      # 天幕：渐变、星星、月亮
	var sh := Shader.new(); sh.code = "shader_type spatial; render_mode unshaded, fog_disabled, shadows_disabled; uniform vec3 a:source_color; uniform vec3 b:source_color; uniform float st; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} void fragment(){vec2 p=UV*vec2(150.,60.); vec2 c=floor(p*1.4); vec2 f=fract(p*1.4)-.5; vec3 k=mix(a,b,smoothstep(.2,.62,UV.y)); float s=step(.93,h(c))*smoothstep(.16,.02,length(f-(vec2(h(c+3.),h(c+7.))-.5)*.6)); k+=s*st*(.5+.5*sin(TIME*2.+h(c)*40.)); float m=length(p-vec2(101.,24.5)); k=mix(k,vec3(1.,.95,.78),smoothstep(1.7,1.6,m)); k+=vec3(.5,.42,.3)*exp(-m*.35)*.5; ALBEDO=k;}"
	sky_m = ShaderMaterial.new(); sky_m.shader = sh; sq.material_override = sky_m
	chef = Actor.new().setup("chef"); add_child(chef); chef.position = ppos
	_set_time(0.0)
func _omni(p: Vector3, c: Color, e: float, r: float) -> void:
	var o := OmniLight3D.new(); o.position = p; o.light_color = c; o.light_energy = e; o.omni_range = r; o.omni_attenuation = 1.2; room.add_child(o); o.add_to_group("lamps"); o.set_meta("e", e)
func _set_time(k: float) -> void:   # 0 黄昏 → 1 夜里
	k = lerpf(0.34, 1.0, k)
	var sky: String = day.get("sky", "")
	sun.light_color = Color("#ffd9a6").lerp(Color("#8fa4e6"), k); sun.light_energy = lerpf(0.78, 0.3, k) * (0.75 if sky == "rain" else 1.0)
	env.ambient_light_color = Color("#d9b7ae").lerp(Color("#8a83b8"), k); env.ambient_light_energy = lerpf(0.5, 0.44, k)
	env.background_color = Color("#8d5f6b").lerp(Color("#1c1c38"), k)
	sky_m.set_shader_parameter("a", Color("#5b4d7e").lerp(Color("#141838"), k)); sky_m.set_shader_parameter("b", Color("#f09a6a").lerp(Color("#3d3a6e"), k)); sky_m.set_shader_parameter("st", k)
	for o in get_tree().get_nodes_in_group("lamps"): o.light_energy = o.get_meta("e") * lerpf(0.35, 0.95, k)

func _decorate() -> void:
	for c in decor.get_children(): c.queue_free()
	lamp_nodes.clear()
	var n: int = clampi(4 + int(S.lamps), 4, 22)   # 每得一盏红灯笼，屋檐下就真的多挂一盏
	for i in n:
		var x := lerpf(-0.8, 20.8, (i + 0.5) / n); var l := prop("lantern"); l.position = Vector3(x, 4.02 - 0.18 * sin(i * 2.2), 0.42); l.scale = Vector3.ONE * (0.62 if n < 14 else 0.5); decor.add_child(l); lamp_nodes.append(l)
	for i in 5:
		var l := prop("lantern"); l.position = Vector3(-1.3, 3.2 - absf(i - 2) * -0.15, 2.2 + i * 2.5); l.scale = Vector3.ONE * 0.6
		if S.day >= 7: decor.add_child(l); lamp_nodes.append(l); var r := prop("lantern"); r.position = Vector3(21.3, l.position.y, l.position.z); r.scale = l.scale; decor.add_child(r); lamp_nodes.append(r)
		else: l.free()
	if S.day >= 7:
		for x in [-1.3, 21.3]: _string(Vector3(x, 3.95, 1.0), Vector3(x, 3.95, 13.4))
	_string(Vector3(-1.2, 4.42, 0.42), Vector3(21.2, 4.42, 0.42))
	if props.has("tp_luckycat"): var c := prop("tp_luckycat"); c.position = Vector3(20.6, 1.0, 7.7); c.rotation.y = -0.4; decor.add_child(c)
	if S.day >= 14:
		for q in [[-1.0, "爆竹声中辞旧岁"], [21.0, "灯火巷口又一年"]]:
			paper(Vector3(q[0], 1.0, 13.42), Vector3(0.5, 2.6, 0.05)); var t := sign_text(q[1], Vector3(q[0], 1.0, 13.46), 0.36, Color("#ffdf9a"), true); t.line_spacing = -26
	var sky: String = day.get("sky", "")
	if weather: weather.queue_free(); weather = null
	if sky != "":
		weather = CPUParticles3D.new(); weather.amount = 260 if sky == "snow" else 320; weather.lifetime = 6.0 if sky == "snow" else 0.9; weather.preprocess = 6.0
		weather.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX; weather.emission_box_extents = Vector3(24, 0.5, 5.5); weather.position = Vector3(10, 11, 17.5); weather.direction = Vector3(0.15, -1, 0); weather.spread = 6; weather.gravity = Vector3.ZERO
		weather.initial_velocity_min = 1.7 if sky == "snow" else 13.0; weather.initial_velocity_max = 2.4 if sky == "snow" else 16.0
		weather.color = Color(1, 1, 1, 0.95) if sky == "snow" else Color(0.75, 0.85, 1, 0.5)
		var q: QuadMesh = _puff_mesh(0.17 if sky == "snow" else 0.071, false).duplicate()
		if sky == "rain": q.size = Vector2(0.035, 0.75)
		weather.mesh = q; decor.add_child(weather)
	if sky == "snow" and props.has("tp_snowman"): put("tp_snowman", Vector3(-3.1, -0.2, 4.9), 0.5, 1.0, decor)
	if S.day >= 5 and props.has("tp_scooter"): put("tp_scooter", Vector3(23.5, -0.2, 3.4), 1.25, 1.0, decor)        # 骑手来了以后，门口就停着车
	if sky == "rain" and props.has("tp_umbrella"):
		for q in [[-0.1, 11.0, 0.5], [20.1, 11.2, -0.5], [20.2, 9.4, -0.2]]: var u := put("tp_umbrella", Vector3(q[0], 0.12, q[1] - 0.3), q[2], 0.85, decor); u.rotation.x = 0.75
	if sky == "snow" or S.day >= 8:
		for q in [[-5, 13.2, 1.3], [24.5, 11.5, 1.4], [3, 21, 1.2], [15, 21.4, 1.5], [-8, 18, 1.4], [28, 17.5, 1.3]]: put("snowpile", Vector3(q[0], -0.22, q[1]), q[0], q[2], decor)
	audio.loop("rain", 0.35 if sky == "rain" else 0.0)

# ================================================================ 厨房
const SLOTS := [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [0, 1], [0, 2], [10, 1], [10, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [8, 3], [9, 3], [10, 3]]
const START := ["tomato", "egg", "board", "wok", "counter", "counter", "counter", "sink", "trash", "counter", "counter", "counter", "counter", "counter", "counter", "counter", "counter", "plates", "counter", "tea", "counter", "counter"]
const TABLE_POS := [[7.5, 9.0], [12.5, 9.0], [10.0, 11.7], [2.5, 9.0], [17.5, 9.0], [5.0, 11.7], [15.0, 11.7]]
func _string(a: Vector3, b: Vector3) -> void:
	var m := MeshInstance3D.new(); var c := BoxMesh.new(); c.size = Vector3(0.035, 0.035, a.distance_to(b)); m.mesh = c; var mt := StandardMaterial3D.new(); mt.albedo_color = Color("#3b2620"); m.material_override = mt; decor.add_child(m)
	m.look_at_from_position((a + b) / 2, b, Vector3.UP)
func slot_pos(i: int) -> Vector3: return Vector3(SLOTS[i][0] * 2.0, 0, SLOTS[i][1] * 2.0)
func new_save() -> Dictionary:
	return {"v": 1, "day": 0, "coins": 20, "menu": ["tomato_egg"], "perks": [], "ups": {}, "layout": START.duplicate(), "lamps": 0, "best": 0, "total": 0, "tut": true, "endless": 0, "fresh": true}
func _load_save() -> void:
	S = new_save()
	if FileAccess.file_exists(SAVE):
		var d = JSON.parse_string(FileAccess.get_file_as_string(SAVE))
		if d is Dictionary and d.get("v", 0) == 1:
			for k in d: S[k] = d[k]
			for k in ["day", "coins", "lamps", "best", "total", "endless"]: S[k] = int(S[k])
			for k in S.ups: S.ups[k] = int(S.ups[k])
func save() -> void:
	if auto_test != "": return
	var f := FileAccess.open(SAVE, FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(S))
func up(k: String) -> int: return int(S.ups.get(k, 0))
func pk(k: String) -> float:
	var v := 0.0
	for p in S.perks: v += float(DB.PERK[p].get(k, 0.0))
	return v
func _build_kitchen() -> void:
	for s in stations: s.queue_free()
	stations.clear()
	for i in SLOTS.size(): var s := Station.new(); add_child(s); s.setup(self, S.layout[i], i); stations.append(s)
	for t in tables: t.node.queue_free()
	tables.clear()
	for i in mini(3 + up("table"), TABLE_POS.size()):
		var n := Node3D.new(); add_child(n); n.position = Vector3(TABLE_POS[i][0], 0, TABLE_POS[i][1]); n.add_child(prop("table"))
		for sx in [-1, 1]: var st := prop("stool"); st.position = Vector3(sx * 1.42, 0, 0); n.add_child(st)
		var pl := Node3D.new(); pl.position.y = 1.03; n.add_child(pl)
		tables.append({"id": i, "node": n, "pos": n.position, "group": null, "dirty": 0, "plates": pl})
	_decorate()
func place_station(k: String) -> void:   # 新设备自动找个合适的空台面
	var pref: Array = range(24)
	if DB.VESSEL.has(k): pref = [5, 6, 7, 2, 10] + range(24)
	elif k == "board": pref = [18, 20, 17, 2] + range(24)
	elif DB.CRATES.has(k): pref = [2, 11, 12, 15, 16, 17, 13, 14, 10, 18, 20] + range(24)
	for i in pref:
		if S.layout[i] == "counter": S.layout[i] = k; return
func ensure_kit() -> void:               # 菜单上每样东西都要有
	for d in S.menu:
		for n in DB.DISH[d].need:
			if not S.layout.has(n): place_station(n)
func recipes_on(v: String) -> Array:
	var out := []
	for r in DB.COOK[v]:
		for d in S.menu:
			if DB.DISH[d].parts.has(r.out): out.append(r); break
	return out
func cook_speed(k: String) -> float: return 1.0 + (0.22 * up("fire") if k == "wok" else 0.0)

# ================================================================ 流程
func goto_title() -> void:
	mode = "title"; _reset_service(); audio.bgm("bgm_home"); audio.loop("amb", 0.0); hud.show_title(); _set_time(0.85); _title_guests()
func _title_guests() -> void:
	for q in [["uncle", 0, 0], ["kid", 0, 1], ["student", 1, 0], ["office", 1, 1]]:
		var a := Actor.new().setup(q[0]); add_child(a); var sx := -1.0 if q[2] == 0 else 1.0; a.position = tables[q[1]].pos + Vector3(sx * 1.42, 0.14, 0); a.rotation.y = -sx * PI / 2; a.play("Sit_Chair_Idle" if q[2] == 0 else "Interact", 0.7 if q[2] else 1.0)
		if groups.is_empty(): groups.append({"id": -1, "mem": [], "state": "title"})
		groups[0].mem.append(a)
	for i in 2:
		for d in [["tomato_egg", -0.42], ["shrimp_egg", 0.42]]:
			var n := item_node({"k": "plate", "parts": [d[0]], "q": [3]}); n.position = Vector3(d[1], 1.02, 0.1); tables[i].node.add_child(n); groups[0].mem.append(n)
func party() -> void:                    # 年夜饭：大家都来了
	mode = "party"; _reset_service(); _set_time(1.0)
	var who := ["granny", "uncle", "aunt", "kid", "student", "worker", "office", "rider", "gourmet"]; groups.append({"id": -1, "mem": [], "state": "title"})
	for i in who.size():
		var tb: Dictionary = tables[(i / 2) % tables.size()]; var sx := -1.0 if i % 2 == 0 else 1.0; var a := Actor.new().setup(who[i]); add_child(a); a.position = tb.pos + Vector3(sx * 1.42, 0.14, 0); a.rotation.y = -sx * PI / 2; a.play("Sit_Chair_Idle" if i % 3 else "Interact", 0.7); groups[0].mem.append(a)
	var ds := ["xlb", "tomato_egg", "shrimp_egg", "pepper_pork", "greens", "egg_rice", "shrimp_dump"]
	for i in mini(5, tables.size()):
		for j in 3:
			var n := item_node({"k": "plate", "parts": [ds[(i * 3 + j) % ds.size()]], "q": [3]}); var an := j * TAU / 3 + 0.5; n.position = Vector3(cos(an) * 0.46, 1.02, sin(an) * 0.46); tables[i].node.add_child(n); groups[0].mem.append(n)
	chef.position = Vector3(10, 0, 7.45); ppos = chef.position
func party_over() -> void: mode = "shop"; _reset_service()
func firework(at: Vector3, col: Color) -> void:
	var p := puff(col, 70, 1.5, 0.3, 0.0, true); p.one_shot = true; p.explosiveness = 0.96; p.direction = Vector3.UP; p.spread = 180; p.initial_velocity_min = 2.6; p.initial_velocity_max = 5.2; p.gravity = Vector3(0, -1.6, 0); p.damping_min = 1.2; p.damping_max = 2.2; p.position = at; add_child(p); get_tree().create_timer(2.6).timeout.connect(p.queue_free)
	var o := OmniLight3D.new(); o.light_color = col; o.omni_range = 16; o.light_energy = 2.2; o.position = at + Vector3(0, 0, 4); add_child(o); var tw := o.create_tween(); tw.tween_property(o, "light_energy", 0.0, 0.9); tw.tween_callback(o.queue_free)
func goto_story() -> void:
	mode = "story"; day = _day_info(); _build_kitchen(); _reset_service(); _set_time(0.1); audio.bgm("bgm_home"); hud.show_story()
func _day_info() -> Dictionary:
	if S.day < DB.DAYS.size(): return DB.DAYS[S.day].duplicate()
	var e: int = S.day - DB.DAYS.size()
	return {"n": mini(16 + e, 26), "gap": maxf(7.5, 11.5 - e * 0.2), "pair": minf(0.75, 0.6 + e * 0.02), "goal": 800 + e * 70, "pick": "perk" if S.perks.size() < DB.PERK.size() else ("dish" if S.menu.size() < DB.DISH.size() else ""), "date": "新年第 %d 天" % (e + 1), "sky": ["", "", "rain", "", "snow"][e % 5], "rush": 1.0 + e * 0.02}
func _reset_service() -> void:
	for g in groups:
		for m in g.mem: m.queue_free()
	groups.clear(); held = null; _refresh_held(); closing = false
	for t in tables: t.group = null; t.dirty = 0; _refresh_table(t)
	clean = 4 + 2 * up("plates"); clock = 0.0; spawn_i = 0; hearts = 3; earned = 0; tips = 0; combo = 0; best_combo = 0; served = 0; perfect = 0; left = 0; schedule = []
	for s in stations:
		s.item = null; s.dirty = 0; s.wash = 0.0
		if s.is_vessel(): s.clear()
		s.refresh()
		if s.kind == "plates": s.refresh_plates()
	ppos = Vector3(10, 0, 3); pface = Vector3(0, 0, 1); pvel = Vector3.ZERO
	if helper: helper.queue_free(); helper = null
	if up("helper") > 0: helper = Actor.new().setup("helper"); add_child(helper); helper.position = Vector3(19, 0, 7.6); hstate = {"n": 0}
func start_service() -> void:
	mode = "service"; _reset_service(); audio.bgm("bgm_service"); audio.loop("amb", 0.1); hud.show_service(); audio.hit("bell", 0.7)
	var t := 1.5; var n: int = int(round(day.n * (1.0 + pk("crowd"))))
	for i in n:                                     # 中段是饭点，来得密
		schedule.append(t); var f := float(i) / maxf(1, n - 1); var rush: float = day.get("rush", 1.0) * (1.0 + pk("crowd") * 0.5)
		t += day.gap * (0.62 / rush if f > 0.38 and f < 0.72 else 1.18) * randf_range(0.85, 1.15)
func day_len() -> float: return schedule[-1] if schedule.size() else 1.0
func finish_day(fail: bool) -> void:
	if mode != "service": return
	mode = "result"; audio.loop("wok", 0); audio.loop("boil", 0); audio.loop("amb", 0.0); audio.bgm("bgm_home")
	var lamps := 0; var g1: bool = earned + tips >= day.goal; var g2: bool = left == 0; var g3: bool = served > 0 and float(perfect) / served >= 0.5
	for b in [g1, g2, g3]: if b and not fail: lamps += 1
	var gain: int = earned + tips
	if fail: gain = gain / 2
	S.coins += gain; S.total += gain; S.best = maxi(S.best, earned + tips)
	if not fail: S.lamps += lamps
	hud.show_result({"fail": fail, "earned": earned, "tips": tips, "served": served, "perfect": perfect, "left": left, "combo": best_combo, "g": [g1, g2, g3], "lamps": lamps, "gain": gain})
	audio.hit("gong" if not fail else "sad", 0.8)
	chef.carry_to = 0; chef.play("Cheer" if not fail else "Idle")
	if not fail: S.day += 1
	S.tut = false; save()
func pick_options() -> Array:
	var out := []
	if day.pick == "dish":
		var pool := []
		for d in DB.DISH:
			if S.menu.has(d): continue
			var extra := 0
			for n in DB.DISH[d].need: if not S.layout.has(n): extra += 1
			var two: bool = DB.DISH[d].need.has("wok") and DB.DISH[d].need.has("pot")        # 炒锅、汤锅要同时顾的菜，等玩家熟了再给
			if (extra <= 2 or S.day > 6) and not (two and S.day < 4): pool.append(d)
		pool = pool.slice(0, 5); pool.shuffle(); out = pool.slice(0, 3)
	elif day.pick == "perk":
		for p in DB.PERK: if not S.perks.has(p): out.append(p)
		out.shuffle(); out = out.slice(0, 3)
	return out
func choose(id: String) -> void:
	if DB.DISH.has(id): S.menu.append(id); ensure_kit()
	else: S.perks.append(id)
	save(); _build_kitchen(); audio.hit("cash", 0.6)
func buy(k: String) -> bool:
	var lv := up(k); var u: Dictionary = DB.UPG[k]
	if lv >= u.cost.size() or S.coins < u.cost[lv]: return false
	S.coins -= u.cost[lv]; S.ups[k] = lv + 1
	if k in ["wok", "board", "pot", "steamer"]: place_station(k)
	if k == "washer": S.layout[S.layout.find("sink")] = "washer"
	save(); _build_kitchen(); _reset_service(); audio.hit("cash", 0.8); return true
func swap_slots(a: int, b: int) -> void:
	var x = S.layout[a]; S.layout[a] = S.layout[b]; S.layout[b] = x; save(); _build_kitchen(); audio.hit("put", 0.7)
	for i in [a, b]: stations[i].bump = 1.0

# ================================================================ 每帧
func _process(dt: float) -> void:
	dt = minf(dt, 0.05); t_all += dt
	_camera(dt)
	for i in lamp_nodes.size():
		if is_instance_valid(lamp_nodes[i]): lamp_nodes[i].rotation.z = sin(t_all * 1.3 + i) * 0.07
	if mode == "service" and not hud.paused:
		_service(dt)
	elif mode == "party": chef.play("Cheer"); chef.face(Vector3(0, 0, 1), dt)
	elif mode in ["title", "story", "shop", "layout"]:
		chef.position = ppos; chef.play("Idle"); chef.face(Vector3(0, 0, 1), dt)
		for s in stations: s.tick(dt)
	hud.queue_redraw()
func _camera(dt: float) -> void:
	var vs := get_viewport().get_visible_rect().size; var asp := vs.x / vs.y
	var half := tan(deg_to_rad(cam.fov * 0.5)); var need := 12.6 / (half * asp); var d := clampf(need, 33.0, 46.0)
	var fx := 10.0; var vis: float = d * half * asp
	if vis < 12.0: fx = clampf(ppos.x, minf(10.0, -1.6 + vis), maxf(10.0, 21.6 - vis))
	var look := Vector3(fx, 0.4, 5.35 if not hud.touch else 5.6)
	if mode == "title": d *= 0.74; look = Vector3(fx + sin(t_all * 0.15) * 0.6, 2.9, 5.0)
	if mode == "party": d *= 0.95; look = Vector3(fx, 1.5, 6.4)
	var pitch := deg_to_rad({"title": 27.0, "party": 25.0}.get(mode, 52.0)); var p := look + Vector3(0, sin(pitch), cos(pitch)) * d
	shake = maxf(0, shake - dt * 3.0); p += Vector3(randf() - 0.5, randf() - 0.5, 0) * shake * 0.25
	cam.position = p if cam.position == Vector3.ZERO else cam.position.lerp(p, 1.0 - exp(-4.0 * dt)); cam.look_at(cam.position - Vector3(0, sin(pitch), cos(pitch)))
func _service(dt: float) -> void:
	clock += dt; _set_time(clampf(clock / maxf(60, day_len()), 0, 1))
	_player(dt)
	var wok_on := 0.0; var pot_on := 0.0
	for s in stations:
		s.tick(dt)
		if s.is_vessel() and s.state() in ["cook", "good", "over", "part"]:
			if s.kind == "wok": wok_on = 1.0
			else: pot_on = 1.0
	audio.loop("wok", wok_on * 0.32); audio.loop("boil", pot_on * 0.25)
	while spawn_i < schedule.size() and clock >= schedule[spawn_i]: _spawn(); spawn_i += 1
	for g in groups.duplicate(): _group(g, dt)
	if helper: _helper(dt)
	if spawn_i >= schedule.size() and groups.is_empty() and not closing: closing = true; get_tree().create_timer(1.0).timeout.connect(finish_day.bind(false))

# ---------------------------------------------------------------- 主角
func move_input() -> Vector2:
	var v := in_axis
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT): v.x -= 1
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT): v.x += 1
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP): v.y -= 1
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN): v.y += 1
	var j := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
	if j.length() > 0.25: v += j
	return v.limit_length(1.0)
func work_input() -> bool:
	return hud.btn_work or Input.is_physical_key_pressed(KEY_E) or Input.is_physical_key_pressed(KEY_K) or Input.is_joy_button_pressed(0, JOY_BUTTON_X)
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_SPACE, KEY_J: if mode == "service": do_use()
			KEY_SHIFT, KEY_L: do_dash()
			KEY_E, KEY_K: if mode == "service": tap_work()
			KEY_ESCAPE, KEY_P: if mode == "service": hud.toggle_pause()
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_A: if mode == "service": do_use()
			JOY_BUTTON_X: if mode == "service": tap_work()
			JOY_BUTTON_B, JOY_BUTTON_RIGHT_SHOULDER: do_dash()
			JOY_BUTTON_START: if mode == "service": hud.toggle_pause()
func do_dash() -> void:
	if mode != "service" or dash_cd > 0 or hud.paused: return
	dash_t = 0.17; dash_cd = 0.55; audio.hit("whoosh", 0.35)
	var p := puff(Color(1, 0.95, 0.85, 0.5), 8, 0.4, 0.4, 0.7); p.one_shot = true; p.explosiveness = 1.0; p.position = ppos + Vector3(0, 0.2, 0); add_child(p); get_tree().create_timer(0.8).timeout.connect(p.queue_free)
func _player(dt: float) -> void:
	var v := move_input() if not bot else in_axis
	var sp := 6.4 * (1.0 + 0.12 * up("shoes"))
	dash_cd -= dt; dash_t -= dt
	var wish := Vector3(v.x, 0, v.y) * sp
	if dash_t > 0: wish = (wish.normalized() if wish.length() > 0.1 else pface) * sp * 2.5
	pvel = pvel.lerp(wish, 1.0 - exp(-(18.0 if wish.length() > pvel.length() else 24.0) * dt))
	if v.length() > 0.1: pface = pface.slerp(Vector3(v.x, 0, v.y).normalized(), 1.0 - exp(-20 * dt)).normalized() if pface.dot(Vector3(v.x, 0, v.y)) > -0.95 * v.length() else Vector3(v.x, 0, v.y).normalized()
	ppos = _collide(ppos + pvel * dt); chef.position = ppos
	_pick_target()
	var wk := (work_input() if not bot else working) and not hud.paused
	_work(dt, wk)
	if chopping: chef.play("Interact", 1.6)
	elif chef.cur == "" and chef.anim.is_playing() and pvel.length() < 0.8: pass
	elif pvel.length() > 0.8: chef.play("Running_A", clampf(pvel.length() / 5.2, 0.7, 1.9))
	else: chef.play("Idle")
	var fd := pface
	if target != null and v.length() < 0.1: fd = (_tpos(target) - ppos) * Vector3(1, 0, 1)
	chef.face(fd, dt); chef.carry_to = 1.0 if held != null else 0.0
const R := 0.52
func _collide(p: Vector3) -> Vector3:
	p.x = clampf(p.x, -0.75, 20.75); p.z = clampf(p.z, 1.0, 13.0); p.y = 0
	for k in 2:
		for i in SLOTS.size():
			var c := slot_pos(i); var q := Vector3(clampf(p.x, c.x - 0.98, c.x + 0.98), 0, clampf(p.z, c.z - 0.98, c.z + 0.98)); var d := p - q; var l := d.length()
			if l < 0.0001:
				p.z = c.z + (1.0 + R) * (1.0 if p.z >= c.z else -1.0)
			elif l < R: p = q + d / l * R
		for t in tables:
			var d: Vector3 = p - t.pos; d.y = 0
			if d.length() < 1.35: p = t.pos + d.normalized() * 1.35
	return p
func _tpos(t) -> Vector3: return t.position if t is Station else t.pos
func _pick_target() -> void:
	var best = null; var bd := 99.0; var c := ppos + pface * 1.05
	for s in stations:
		var d := Vector2(s.position.x - c.x, s.position.z - c.z).length() * (1.25 if s.kind == "counter" and s.item == null else 1.0)
		if d < 1.5 and d < bd: bd = d; best = s
	for t in tables:
		var d: float = Vector2(t.pos.x - c.x, t.pos.z - c.z).length() * 0.85
		if d < 1.75 and d < bd and (t.group != null or t.dirty > 0): bd = d; best = t
	if best is Station != target is Station or best != target: target = best
var chopping := false
func _work(dt: float, on: bool) -> void:
	chopping = false
	if not on or target == null or not (target is Station): return
	var s: Station = target
	if s.kind == "board" and s.item != null and s.item.k == "ing" and DB.ING[s.item.id].has("chop") and held == null:
		chopping = true; var before: float = s.item.get("p", 0.0); s.item.p = before + dt / (1.7 / (1.0 + 0.35 * up("knife")))
		if int(before * 6) != int(s.item.p * 6): audio.hit("chop", 0.5); s.vis.scale = Vector3(1.08, 0.85, 1.08); burst(s.position + Vector3(0, 1.3, 0), Color("#cfe8a0"), 3, 0.1, 1.6)
		s.vis.scale = s.vis.scale.lerp(Vector3.ONE, 0.2)
		if s.item.p >= 1.0: s.item = {"k": "ing", "id": DB.ING[s.item.id].chop}; s.vis.scale = Vector3.ONE; s.refresh(); audio.hit("pop", 0.5); s.bump = 1.0
	elif s.kind == "sink" and s.dirty > 0 and held == null:
		chopping = true; s.wash += dt / 1.15
		if fmod(clock, 0.45) < dt: audio.hit("wash", 0.35)
		if s.wash >= 1.0: s.wash = 0.0; s.dirty -= 1; s.refresh_sink(); plate_washed(s)
func plate_washed(s: Station) -> void:
	clean += 1; audio.hit("plate", 0.5, 1.2); burst(s.position + Vector3(0, 1.6, 0), Color("#bfe9ff"), 8, 0.16)
	for p in stations: if p.kind == "plates": p.refresh_plates()
func tap_work() -> void:
	if hud.paused: return
	var best: Station = null; var bd := 3.4
	if target is Station and target.kind == "wok" and target.toss == 1: best = target
	else:
		for s in stations:
			if s.kind == "wok" and s.toss == 1 and s.position.distance_to(ppos) < bd: bd = s.position.distance_to(ppos); best = s
	if best:
		best.do_toss(); audio.hit("toss", 0.7); shake = 0.5; chef.once("Use_Item", 1.8); hud.pop("锅气！", best.position + Vector3(0, 2.6, 0), Color("#ff8a2b"))
func _refresh_held() -> void:
	if chef == null: return
	for c in chef.hold.get_children(): c.queue_free()
	if held != null: chef.hold.add_child(item_node(held))
func take(it) -> void: held = it; _refresh_held(); audio.hit("pick", 0.45)
func drop() -> void: held = null; _refresh_held(); audio.hit("put", 0.45)
func nope(msg: String) -> void: audio.hit("no", 0.35); hud.pop(msg, ppos + Vector3(0, 3.0, 0), Color("#fff1d6"), 0.75)

func do_use() -> bool:
	if hud.paused or target == null: return false
	if target is Station: return _use_station(target)
	return _use_table(target)
func _use_station(s: Station) -> bool:
	s.bump = 1.0
	if s.is_vessel(): return _use_vessel(s)
	if s.is_crate():
		if held == null: take({"k": "ing", "id": s.kind}); return true
		if held.k == "plate" and s.kind == "rice" and _can_add(held, "rice"): held.parts.append("rice"); held.q.append(3); _refresh_held(); audio.hit("put", 0.5); return true
		if held.k == "ing" and held.id == s.kind: drop(); return true
		if s.kind == "rice" and held.k == "plate": nope("现在的菜用不上米饭")
		else: nope("手里拿着东西呢")
		return false
	match s.kind:
		"plates":
			if held == null:
				if clean > 0: clean -= 1; s.refresh_plates(); take({"k": "plate", "parts": [], "q": []}); return true
				nope("没有干净盘子了"); return false
			if held.k == "plate" and held.parts.is_empty(): clean += 1; drop(); s.refresh_plates(); return true
			if held.k == "ing" and held.id == "rice" and clean > 0 and _can_add({"parts": []}, "rice"): clean -= 1; s.refresh_plates(); take({"k": "plate", "parts": ["rice"], "q": [3]}); return true
			nope("手里拿着东西呢"); return false
		"trash":
			if held == null: return false
			if held.k == "plate":
				if held.parts.is_empty(): return false
				held.parts = []; held.q = []; _refresh_held(); audio.hit("trash", 0.6); return true
			if held.k == "dirty": nope("脏盘子要送去水槽"); return false
			held = null; _refresh_held(); audio.hit("trash", 0.6); return true
		"tea":
			if held == null: take({"k": "tea"}); audio.hit("pour", 0.5); return true
			if held.k == "tea": drop(); return true
			nope("手里拿着东西呢"); return false
		"sink", "washer":
			if held != null and held.k == "dirty": s.dirty += held.n; drop(); audio.hit("plate", 0.6); s.refresh_sink(); return true
			if held == null and s.dirty > 0: nope("按住干活键来洗"); return false
			return false
	# 台面、砧板
	if held == null:
		if s.item == null: return false
		if s.item.has("p") and s.item.p > 0.0: s.item.erase("p")
		take(s.item); s.item = null; s.refresh(); return true
	if s.item == null:
		if s.kind == "board" and not (held.k == "ing" and DB.ING[held.id].has("chop")):
			nope("这个不用切"); return false
		s.item = held; drop(); s.refresh(); return true
	# 米饭和盘子可以在台面上直接合到一起
	if s.item.k == "plate" and held.k == "ing" and held.id == "rice" and _can_add(s.item, "rice"): s.item.parts.append("rice"); s.item.q.append(3); drop(); s.refresh(); return true
	if held.k == "plate" and s.item.k == "ing" and s.item.id == "rice" and _can_add(held, "rice"): held.parts.append("rice"); held.q.append(3); s.item = null; s.refresh(); _refresh_held(); audio.hit("put", 0.5); return true
	if held.k == "plate" and s.item.k == "plate" and not s.item.parts.is_empty():
		var ok := true; var tmp := {"parts": held.parts.duplicate()}
		for p in s.item.parts:
			if _can_add(tmp, p): tmp.parts.append(p)
			else: ok = false
		if ok: held.parts = tmp.parts; held.q += s.item.q; s.item = {"k": "plate", "parts": [], "q": []}; s.refresh(); _refresh_held(); audio.hit("put", 0.5); return true
	nope("这里已经放了东西"); return false
func _use_vessel(s: Station) -> bool:
	var st := s.state()
	if held == null:
		if st == "burnt": s.clear(); audio.hit("trash", 0.6); hud.pop("倒掉重做", s.position + Vector3(0, 2.4, 0), Color("#fff1d6")); return true
		if st in ["good", "over"]: nope("要用盘子来盛"); return false
		return false
	if held.k == "ing":
		if s.accepts(held.id): var id: String = held.id; drop(); s.add(id); audio.hit("sizzle" if s.kind == "wok" else "plop", 0.6); burst(s.position + Vector3(0, 1.6, 0), Color(1, 1, 1, 0.6), 6, 0.2); return true
		if DB.ING[held.id].has("chop") and s.accepts(DB.ING[held.id].chop): nope("要先切一切"); return false
		nope("锅里还有东西" if st != "empty" else "这个不能放进%s" % DB.VESSEL[s.kind].name); return false
	if held.k == "plate":
		if st == "burnt": nope("已经焦了，先倒掉"); return false
		if st in ["cook", "part"]: nope("还没熟" if st == "cook" else "料还没放齐"); return false
		if st == "empty": return false
		if not _can_add(held, s.rec.out): nope("这盘里不搭这个"); return false
		held.parts.append(s.rec.out); held.q.append(s.quality())
		var q := s.quality(); s.clear(); _refresh_held(); audio.hit("plate", 0.5); audio.hit(["ok", "ok", "ok", "good"][q], 0.5)
		if q == 3: burst(ppos + Vector3(0, 2, 0), Color("#ffd35a"), 14, 0.2); hud.pop("火候正好", s.position + Vector3(0, 2.5, 0), Color("#ffe08a"))
		elif q == 1: hud.pop("有点过火了", s.position + Vector3(0, 2.5, 0), Color("#ffc9a8"))
		return true
	return false
static func _match(a: Array, b: Array) -> bool:
	var x := a.duplicate(); var y := b.duplicate(); x.sort(); y.sort(); return x == y
func _can_add(pl: Dictionary, part: String) -> bool:
	var n: Array = pl.parts.duplicate(); n.append(part)
	for d in S.menu: if Station._sub(n, DB.DISH[d].parts): return true
	return false
func dish_of(pl: Dictionary) -> String:
	for d in S.menu: if _match(pl.parts, DB.DISH[d].parts): return d
	return ""
func on_cooked(s: Station) -> void: audio.hit("ding", 0.55); hud.pop("好了", s.position + Vector3(0, 2.4, 0), Color("#fff3c4"))
func on_burnt(s: Station) -> void: audio.hit("burn", 0.7); combo = 0; hud.pop("糊了！", s.position + Vector3(0, 2.5, 0), Color("#ff7b5a"))

# ---------------------------------------------------------------- 客人
func _spawn() -> void:
	var bag := []
	for k in DB.GUEST:
		var u: Dictionary = DB.GUEST[k]
		if S.day + 1 >= u.from: for i in int(u.w * (3.0 if day.get("bias", "") == k else 1.0)): bag.append(k)
	var n := 2 if randf() < day.pair + pk("pair") else 1
	var g := {"id": gid, "mem": [], "kind": [], "state": "walk", "t": 0.0, "pat": 1.0, "max": 1.0, "orders": [], "table": null, "tea": false, "q": 40.0 * (1.0 + pk("queue")), "side": randf() < 0.5, "mood": 0.0}
	gid += 1
	for i in n:
		var k: String = bag.pick_random()
		if i == 1 and g.kind[0] in ["aunt", "worker", "office"] and randf() < 0.4 and S.day >= 1: k = "kid"
		if k == "kid" and i == 0: k = "aunt"
		if k == "gourmet" and n == 2: k = "uncle"
		var a := Actor.new().setup(k); add_child(a); a.position = Vector3(-9.0 if g.side else 29.0, -0.2, 15.6 + i * 1.3 + randf() * 0.6); a.play("Walking_A"); g.mem.append(a); g.kind.append(k)
	groups.append(g)
func _free_table():
	var best = null
	for t in tables: if t.group == null and t.dirty == 0: best = t; break
	return best
func _walk(a: Actor, to: Vector3, dt: float, sp := 3.4) -> bool:
	var d := to - a.position; d.y = 0
	var y := -0.2 if a.position.z > 13.6 else 0.0; a.position.y = move_toward(a.position.y, y, dt * 2.0)
	if d.length() < 0.12: return true
	a.position += d.normalized() * minf(d.length(), sp * dt); a.face(d, dt, 10); a.play("Walking_A", 1.35); return false
func _group(g: Dictionary, dt: float) -> void:
	g.t += dt
	match g.state:
		"walk", "queue":
			var t = null
			var first := true
			for o in groups:
				if o == g: break
				if o.state in ["walk", "queue"] and o.table == null: first = false
			if g.table == null and first: t = _free_table()
			if t != null:
				g.table = t; t.group = g; g.state = "enter"; g.path = [Vector3(t.pos.x, 0, 14.3)] if t.id in [0, 1, 3, 4] else [Vector3(t.pos.x, 0, 14.3)]; g.wp = [0, 0]; return
			var qi := 0
			for o in groups:
				if o == g: break
				if o.table == null and o.state in ["walk", "queue"]: qi += 1
			var there := true
			for i in g.mem.size(): if not _walk(g.mem[i], Vector3(3.2 - qi * 2.4 if g.side else 16.8 + qi * 2.4, 0, 15.4 + i * 1.1), dt): there = false
			if there:
				if g.state == "walk": g.state = "queue"; audio.hit("bell", 0.3)
				for a in g.mem: a.play("Idle"); a.face(Vector3(0, 0, -1), dt)
				g.q -= dt * (0.85 if day.get("sky", "") == "" else 1.1)
				if g.q <= 0: _leave(g, true)
		"enter":
			var done := true
			for i in g.mem.size():
				var a: Actor = g.mem[i]; var sx := -1.0 if i == 0 else 1.0
				var seat: Vector3 = g.table.pos + Vector3(sx * 1.42, 0, 0)
				var pts: Array = g.path + [Vector3(seat.x, 0, g.table.pos.z + 1.15)] + [seat]
				if g.wp[i] < pts.size():
					if _walk(a, pts[g.wp[i]], dt, 4.0): g.wp[i] += 1
					done = false
				else: a.rotation.y = lerp_angle(a.rotation.y, -sx * PI / 2, 0.2); a.play("Sit_Chair_Idle"); a.position = seat + Vector3(sx * -0.0, 0.14, 0)
			if done: g.state = "read"; g.t = 0.0; audio.hit("bell", 0.45)
		"read":
			if g.t > 1.1:
				g.state = "wait"; g.t = 0.0; var secs := 0.0
				var menu: Array = S.menu.duplicate()
				for k in g.kind:
					var fresh: String = S.menu[-1]; var d: String = fresh if randf() < 0.22 else menu.pick_random(); g.orders.append({"dish": d, "done": false, "q": 0, "who": k}); secs += DB.DISH[d].parts.size() * 7.0
				var pm := 9.0
				for k in g.kind: pm = minf(pm, DB.GUEST[k].pat)
				g.max = (68.0 + secs + 12.0 * (g.mem.size() - 1)) * pm * (1.0 + pk("pat")) * (1.35 if S.day == 0 else 1.0) * maxf(0.86, 1.06 - 0.013 * S.day); g.pat = 1.0; audio.hit("order", 0.5); hud.new_order(g)
		"wait":
			g.pat -= dt / g.max * (0.0 if S.tut and S.day == 0 and served == 0 else 1.0)
			for i in g.mem.size():
				if g.orders[i].done: g.mem[i].play("Interact", 0.7)
				elif g.pat < 0.3: g.mem[i].play("Unarmed_Idle", 2.2)
			if g.pat <= 0: _leave(g, true)
		"eat":
			for a in g.mem: a.play("Interact", 0.8)
			if g.t > g.eat: _pay(g)
		"out":
			var done := true
			for i in g.mem.size():
				var a: Actor = g.mem[i]
				var pts: Array = ([Vector3(a.position.x, 0, 14.4)] if a.position.z < 14.0 and g.wp[i] == 0 else [a.position]) + [Vector3(-10.0 if g.side else 30.0, 0, 16.4 + i)]
				if g.wp[i] < 2:
					if _walk(a, pts[g.wp[i]], dt, 4.6 if g.mood < 0 else 3.6): g.wp[i] += 1
					done = false
			if done: for a in g.mem: a.queue_free()
			if done: groups.erase(g)
func _use_table(t: Dictionary) -> bool:
	var g = t.group
	if held == null:
		if t.dirty > 0: take({"k": "dirty", "n": t.dirty}); t.dirty = 0; _refresh_table(t); audio.hit("plate", 0.5); return true
		return false
	if held.k == "dirty" and t.dirty > 0: held.n += t.dirty; t.dirty = 0; _refresh_table(t); _refresh_held(); audio.hit("plate", 0.5); return true
	if g == null or g.state != "wait":
		return false
	if held.k == "tea":
		if g.tea: nope("这桌喝过茶了"); return false
		g.tea = true; g.pat = minf(1.0, g.pat + (0.28 + 0.12 * up("tea")) * (1.4 if day.get("sky", "") != "" else 1.0)); drop(); tips += 1; audio.hit("good", 0.4); hud.pop("暖和多了", t.pos + Vector3(0, 2.8, 0), Color("#c9f0e2")); return true
	if held.k != "plate": return false
	var d := dish_of(held)
	if d == "": nope("这道菜还没做好" if held.parts.size() else "盘子是空的"); return false
	for i in g.orders.size():
		var o: Dictionary = g.orders[i]
		if not o.done and o.dish == d:
			var q := 0.0
			for x in held.q: q += x
			o.q = int(floor(q / held.q.size() + 0.01)); o.done = true; served += 1
			if o.q >= 3: perfect += 1
			combo += 1; best_combo = maxi(best_combo, combo)
			g.pat = minf(1.0, g.pat + 0.22); held = null; _refresh_held()
			var n := item_node({"k": "plate", "parts": DB.DISH[d].parts, "q": []}); n.position = Vector3(-0.42 if i == 0 else 0.42, 0, 0); n.scale = Vector3.ONE * 0.82; t.plates.add_child(n)
			chef.once("PickUp", 1.8); audio.hit("plate", 0.6); audio.hit("yum" if o.q >= 3 else "ok", 0.5, 1.0 + minf(combo, 12) * 0.03)
			burst(t.pos + Vector3(0, 1.6, 0), Color("#ffd35a") if o.q >= 3 else Color("#fff1cf"), 16 if o.q >= 3 else 8, 0.2)
			hud.pop(["", "还行", "好吃", "太香了！"][o.q], t.pos + Vector3(0, 3.0, 0), Color("#ffe08a") if o.q >= 3 else Color("#fff4dc"))
			hud.served_fx(g, i)
			var all := true
			for x in g.orders: if not x.done: all = false
			if all:
				g.state = "eat"; g.t = 0.0; g.end = g.pat; var e := 0.0
				for k in g.kind: e = maxf(e, DB.GUEST[k].eat)
				g.eat = e * (1.0 + pk("eat"))
			return true
	nope("这桌没有点这道菜"); return false
func mult() -> float: return 1.0 + minf(combo, 20) * 0.05
func _pay(g: Dictionary) -> void:
	var base := 0.0; var tip := 0.0
	for o in g.orders:
		var u: Dictionary = DB.GUEST[o.who]; var p: float = DB.DISH[o.dish].price * u.pay * (1.0 + pk("price"))
		if u.get("picky", false) and o.q < 3: p *= 0.55
		base += p; tip += p * 0.34 * clampf(g.end, 0.0, 1.0) * [0, 0.3, 0.8, 1.3][o.q] * u.tip * (1.0 + pk("tip")) * mult()
	earned += int(round(base)); tips += int(round(tip)); g.mood = 1.0
	hud.coins_fx(g.table.pos + Vector3(0, 1.4, 0), int(round(base + tip))); audio.hit("coin", 0.7)
	for a in g.mem: a.position.y = 0.0; a.once("Cheer", 1.4)
	_vacate(g)
func _vacate(g: Dictionary) -> void:
	var t: Dictionary = g.table
	for c in t.plates.get_children(): c.queue_free()
	var n := 0
	for o in g.orders: if o.done: n += 1
	t.dirty = n; t.group = null; _refresh_table(t); g.state = "out"; g.wp = [0, 0]; g.table = null
func _leave(g: Dictionary, angry: bool) -> void:
	g.mood = -1.0
	if angry:
		left += 1; hearts -= 1; combo = 0; audio.hit("sad", 0.6); shake = 0.4; hud.pop("等不下去了……", g.mem[0].position + Vector3(0, 3.0, 0), Color("#ff9a86"), 1.6); hud.heart_fx()
	if g.table != null: for a in g.mem: a.position.y = 0.0
	if g.table != null: _vacate(g)
	else: g.state = "out"; g.wp = [0, 0]
	if hearts <= 0 and not closing: closing = true; get_tree().create_timer(1.6).timeout.connect(finish_day.bind(true))
func _refresh_table(t: Dictionary) -> void:
	for c in t.plates.get_children(): c.queue_free()
	for i in t.dirty: var p := prop("plate_dirty"); p.position = Vector3(-0.42 if i == 0 else 0.42, 0, 0); p.scale = Vector3.ONE * 0.82; t.plates.add_child(p)

# ---------------------------------------------------------------- 帮手小满：只收桌子、送盘子
func _helper(dt: float) -> void:
	var h := helper; h.carry_to = 1.0 if hstate.n > 0 else 0.0
	var goal := Vector3(19, 0, 7.7); var tb = null
	if hstate.n < 2:
		for t in tables: if t.dirty > 0 and (tb == null or t.pos.distance_to(h.position) < tb.pos.distance_to(h.position)): tb = t
	if tb != null: goal = tb.pos + Vector3(0, 0, -1.35)
	elif hstate.n > 0: goal = Vector3(18.6, 0, 7.7)
	if h.position.distance_to(goal) > 0.2:
		var d := goal - h.position
		if absf(h.position.z - 7.5) > 0.3 and absf(d.x) > 1.5: d = Vector3(0, 0, 7.5 - h.position.z)   # 先回到过道再横着走
		h.position += d.normalized() * minf(3.4 * dt, d.length()); h.face(d, dt); h.play("Walking_A", 1.4)
	else:
		h.play("Idle"); h.face(Vector3(0, 0, 1), dt)
		if tb != null: hstate.n += tb.dirty; tb.dirty = 0; _refresh_table(tb); audio.hit("plate", 0.3)
		elif hstate.n > 0:
			for s in stations: if s.kind in ["sink", "washer"]: s.dirty += hstate.n; s.refresh_sink(); break
			hstate.n = 0; audio.hit("plate", 0.4)
		for c in h.hold.get_children(): c.queue_free()
		if hstate.n > 0: h.hold.add_child(item_node({"k": "dirty", "n": hstate.n}))
