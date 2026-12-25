class_name Ui
## 界面的共用零件：旧船漆、盐渍纸、粗铁边
const INK := Color(0.075, 0.078, 0.074)
const BONE := Color(0.87, 0.84, 0.76)
const DIM := Color(0.64, 0.62, 0.56)
const OCHRE := Color(0.83, 0.60, 0.30)
const TEAL := Color(0.45, 0.66, 0.66)
const RED := Color(0.80, 0.34, 0.26)
const GREEN := Color(0.56, 0.68, 0.46)
static var theme: Theme
static func k() -> float: return float(Opt.v["字号"])
static func box(c: Color, edge := Color(0, 0, 0, 0), w := 0, r := 2, m := 8.0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.border_color = edge
	s.set_border_width_all(w)
	s.set_corner_radius_all(r)
	s.content_margin_left = m
	s.content_margin_right = m
	s.content_margin_top = m * 0.55
	s.content_margin_bottom = m * 0.55
	s.anti_aliasing = false
	return s
static func make() -> Theme:
	var t := Theme.new()
	theme = t
	t.default_font = load("res://ui/sans.ttf")
	t.default_font_size = roundi(15 * k())
	var edge := Color(0.38, 0.35, 0.29, 0.75)
	t.set_stylebox("panel", "PanelContainer", box(Color(INK, 0.93), edge, 1, 2, 12.0))
	t.set_stylebox("panel", "PopupMenu", box(Color(INK, 0.96), edge, 1, 2, 8.0))
	t.set_stylebox("panel", "TooltipPanel", box(Color(INK, 0.96), edge, 1, 2, 10.0))
	for s in [["normal", Color(0.17, 0.165, 0.15, 0.92), Color(0.34, 0.32, 0.27)], ["hover", Color(0.25, 0.235, 0.20, 0.96), OCHRE], ["pressed", Color(0.33, 0.25, 0.15, 0.96), OCHRE], ["disabled", Color(0.12, 0.12, 0.115, 0.8), Color(0.2, 0.2, 0.18)], ["focus", Color(0, 0, 0, 0), Color(0, 0, 0, 0)]]:
		for ty in ["Button", "OptionButton"]: t.set_stylebox(s[0], ty, box(s[1], s[2], 1, 2, 10.0))
	for c in [["font_color", BONE], ["font_hover_color", Color(1, 0.95, 0.84)], ["font_pressed_color", Color(1, 0.88, 0.68)], ["font_disabled_color", Color(0.42, 0.41, 0.38)]]:
		t.set_color(c[0], "Button", c[1])
	t.set_color("font_color", "Label", BONE)
	t.set_color("default_color", "RichTextLabel", BONE)
	t.set_color("font_color", "PopupMenu", BONE)
	t.set_constant("line_spacing", "Label", 4)
	t.set_constant("line_separation", "RichTextLabel", 5)
	t.set_stylebox("grabber_area", "HSlider", box(OCHRE.darkened(0.3), Color.TRANSPARENT, 0, 0, 2))
	t.set_stylebox("slider", "HSlider", box(Color(0.2, 0.2, 0.18), Color.TRANSPARENT, 0, 0, 3))
	for q in ["VScrollBar", "HScrollBar"]:
		t.set_stylebox("scroll", q, box(Color(0.1, 0.1, 0.1, 0.5), Color.TRANSPARENT, 0, 0, 3))
		for g in ["grabber", "grabber_highlight", "grabber_pressed"]: t.set_stylebox(g, q, box(Color(0.42, 0.39, 0.32), Color.TRANSPARENT, 0, 0, 3))
	return t
static func label(s: String, size := 15, c := BONE, serif := false) -> Label:
	var l := Label.new()
	l.text = s
	l.add_theme_font_size_override("font_size", roundi(size * k()))
	l.add_theme_color_override("font_color", c)
	if serif: l.add_theme_font_override("font", load("res://ui/serif.ttf"))
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l
static func para(s: String, w := 0.0, size := 15, c := BONE) -> Label:
	var l := label(s, size, c)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size.x = w * k()
	l.add_theme_constant_override("line_spacing", 6)
	return l
static func button(s: String, cb: Callable, tip := "", w := 0.0) -> Button:
	var b := Button.new()
	b.text = s
	b.tooltip_text = tip
	b.custom_minimum_size.x = w * k()
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(func():
		if G.root and is_instance_valid(G.root) and G.root.get("fx"): G.root.fx.ui("点")
		cb.call()
	)
	return b
static func col(gap := 6) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", gap)
	return v
static func row(gap := 6) -> HBoxContainer:
	var v := HBoxContainer.new()
	v.add_theme_constant_override("separation", gap)
	return v
static func rule(c := Color(0.38, 0.35, 0.29, 0.6)) -> ColorRect:
	var r := ColorRect.new()
	r.color = c
	r.custom_minimum_size = Vector2(0, 1)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r
static func gapw() -> Control:
	var c := Control.new()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c
static func clear(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()
