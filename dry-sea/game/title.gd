extends Node3D
## 标题：城外的清晨，镜头缓缓走
var ui: Control
var cam: Camera3D
var t := 0.0
func _ready() -> void:
	G.root = null
	G.paused = false
	var w := World.new()
	w.hour = 7.1
	add_child(w)
	Region.build(w)
	cam = Camera3D.new()
	cam.fov = 42
	cam.far = 7000
	add_child(cam)
	cam.make_current()
	var l := CanvasLayer.new()
	add_child(l)
	ui = Control.new()
	ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui.theme = Ui.make()
	l.add_child(ui)
	_home()
	_process(0.0)
	if OS.get_cmdline_user_args().has("--selftest"):   # 打包后自检：开局、存、读，然后退出
		await get_tree().process_frame
		Main.boot = {"start": 1, "seed": 5, "selftest": true}
		get_tree().change_scene_to_file("res://main.tscn")
func _process(dt: float) -> void:
	t += dt
	var a := t * 0.012
	cam.position = Vector3(-60 + sin(a) * 40, 6.5, 112 + cos(a * 0.7) * 8)
	cam.position.y = World.height(cam.position.x, cam.position.z) + 5.0
	cam.look_at(Vector3(-118, 26, -80))
func _panel(w := 0.0) -> VBoxContainer:
	Ui.clear(ui)
	var p := PanelContainer.new()
	p.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT)
	p.offset_left = 84
	p.grow_vertical = Control.GROW_DIRECTION_BOTH
	p.custom_minimum_size.x = w
	ui.add_child(p)
	var v := Ui.col(9)
	p.add_child(v)
	return v
func _home() -> void:
	Ui.clear(ui)
	var v := Ui.col(8)
	v.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT)
	v.offset_left = 92
	v.grow_vertical = Control.GROW_DIRECTION_BOTH
	ui.add_child(v)
	var n := Ui.label("枯　海", 92, Color(0.93, 0.89, 0.79), true)
	n.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.55))
	n.add_theme_constant_override("shadow_offset_y", 3)
	v.add_child(n)
	var s := Ui.label("海退走以后，人们住进了搁浅的船里。", 18, Color(0.90, 0.86, 0.76))
	s.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.8))
	v.add_child(s)
	var g := Control.new()
	g.custom_minimum_size.y = 24
	v.add_child(g)
	var newest := ""
	var best := ""
	for k in ["一", "二", "三", "快速", "自动"]:
		var d := Main.best_save(Main.path_of(k))
		if d and d.info.time > best:
			best = d.info.time
			newest = k
	if newest != "": v.add_child(_b("继续", func(): _go({"load": newest})))
	v.add_child(_b("新的旅程", _new))
	if newest != "": v.add_child(_b("读档", _load))
	v.add_child(_b("设置", func():
		var q := _panel(460)
		q.add_child(Ui.label("设置", 22, Ui.BONE, true))
		Windows.settings(q, func():
			ui.theme = Ui.make()
			_home()
		)
		q.add_child(Ui.button("回去", _home))
	))
	v.add_child(_b("退出", get_tree().quit))
func _b(s: String, cb: Callable) -> Button:
	var b := Ui.button(s, cb, "", 220)
	b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	b.add_theme_font_size_override("font_size", roundi(18 * Ui.k()))
	return b
func _new() -> void:
	var v := _panel(620)
	v.add_child(Ui.label("从哪里走起", 24, Ui.BONE, true))
	for i in Talk.STARTS.size():
		var s: Dictionary = Talk.STARTS[i]
		v.add_child(Ui.rule())
		var h := Ui.row(12)
		v.add_child(h)
		var c := Ui.col(3)
		c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(c)
		var r := Ui.row(10)
		c.add_child(r)
		r.add_child(Ui.label(s.name, 18, Ui.BONE, true))
		r.add_child(Ui.label(s.hard, 13, Ui.RED if s.hard == "艰难" else Ui.OCHRE if s.hard == "偏难" else Ui.GREEN))
		c.add_child(Ui.para(s.desc, 440, 14, Ui.DIM))
		h.add_child(Ui.button("上路", func(): _go({"start": i}), "", 80))
	v.add_child(Ui.rule())
	v.add_child(Ui.button("回去", _home))
func _load() -> void:
	var v := _panel(560)
	v.add_child(Ui.label("读档", 24, Ui.BONE, true))
	for k in ["一", "二", "三", "快速", "自动"]:
		var d := Main.best_save(Main.path_of(k))
		if d: v.add_child(Ui.button("%s　第%d天，%s　%s" % [k, d.info.day, "、".join(d.info.who), d.info.time], func(): _go({"load": k})))
	v.add_child(Ui.button("回去", _home))
func _go(b: Dictionary) -> void:
	Main.boot = b
	Ui.clear(ui)
	var c := ColorRect.new()
	c.color = Color(0.06, 0.062, 0.058)
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui.add_child(c)
	var l := Ui.label("正在上路", 22, Ui.DIM, true)
	l.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	ui.add_child(l)
	await get_tree().process_frame
	await get_tree().process_frame
	get_tree().change_scene_to_file("res://main.tscn")
