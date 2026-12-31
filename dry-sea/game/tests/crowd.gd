extends Node3D
## 十四个随机平民排两排。参数：输出.jpg 男|女 [face [第几个]]
func _ready() -> void:
	var a := OS.get_cmdline_user_args()
	var r := RandomNumberGenerator.new()
	r.seed = 5
	var e := WorldEnvironment.new()
	e.environment = Environment.new()
	e.environment.background_mode = Environment.BG_COLOR
	e.environment.background_color = Color(0.42, 0.42, 0.41)
	e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.environment.ambient_light_color = Color(0.6, 0.65, 0.72)
	e.environment.ambient_light_energy = 0.55
	e.environment.tonemap_mode = Environment.TONE_MAPPER_ACES
	add_child(e)
	var s := DirectionalLight3D.new()
	s.rotation = Vector3(-0.6, 0.6, 0)
	s.light_energy = 1.7
	add_child(s)
	var face := a.size() > 2
	for i in 14:
		var p := Person.make(20, r, "徒手", "布")
		p.faction = "平民"
		p.sex = a[1]
		Look.roll(p, r)
		if face: p.look.dress = p.look.dress.filter(func(d): return not d[0] in ["草帽", "兜帽", "围巾"])
		var l := Look.new()
		add_child(l)
		l.setup(p)
		l.position = Vector3((i % 7 - 3) * (0.30 if face else 0.95), (0.0 if i < 7 else (0.36 if face else 2.1)), 0.0 if i < 7 else -0.4)
		l.play(["站甲", "站乙", "站丙"][i % 3], 1.0, 0.0)
		l.rotation.y = 0.25
		l.tick(0.3)
	var c := Camera3D.new()
	c.fov = 4.3 if face else 24.0
	add_child(c)
	c.position = Vector3(0, 1.85, 10.5)
	c.look_at(Vector3(0, 1.74 if face else 1.95, 0))
	if a.size() > 3:   # 近看第几个人的脸
		var i := int(a[3])
		var at := Vector3((i % 7 - 3) * 0.30, 1.60 if i < 7 else 1.96, 0.0 if i < 7 else -0.4)
		c.fov = 13.0
		c.position = at + Vector3(0.0, 0.03, 2.4)
		c.look_at(at)
	for i in 3: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg(a[0], 0.93)
	get_tree().quit()
