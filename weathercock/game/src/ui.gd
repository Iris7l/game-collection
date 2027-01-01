class_name UI extends CanvasLayer
signal advanced
signal chosen(i: int)
const INK := Color("22313c")
const PAPER := Color("f6ead2")
const RED := Color("d9553f")
const GOLD := Color("f2b84b")
const TEAL := Color("3c8f8a")
var body: Font = load("res://assets/font/body.ttf")
var title_f: Font = load("res://assets/font/title.ttf")
var root: Control
var fx: Control           # custom drawn hud
var g                     # Game
var dlg: PanelContainer
var dlg_n: Label
var dlg_t: Label
var dlg_more: Label
var busy := false
var typing := 0.0
var full := ""
var hint: Label
var goal: Label
var prompt: Label
var region: Label
var cap: Label
var toasts: VBoxContainer
var menu: Control
var bars: Array[ColorRect] = []
var bar_on := 0.0
var pop := {"t": "", "s": "", "k": 0.0}
var combo_k := 0.0
var last_bank := ""
var bank_t := 0.0
var fade: ColorRect
var hud := true
var hint_t := 0.0
func lab(t: String, sz: int, col := PAPER, f: Font = null, par: Node = null) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_override("font", f if f else body)
	l.add_theme_font_size_override("font_size", sz)
	l.add_theme_color_override("font_color", col)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if par:
		par.add_child(l)
	return l
func shade(l: Label) -> Label:
	l.add_theme_color_override("font_shadow_color", Color(.03,.08,.12,.65))
	l.add_theme_constant_override("shadow_offset_x", 0)
	l.add_theme_constant_override("shadow_offset_y", 2)
	l.add_theme_constant_override("shadow_outline_size", 6)
	return l
func box(c: Color, r := 14, pad := 24, line := 0, lc := INK) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.set_corner_radius_all(r)
	s.set_content_margin_all(pad)
	s.set_border_width_all(line)
	s.border_color = lc
	s.anti_aliasing = true
	return s
func _ready() -> void:
	layer = 5
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	for i in 2:
		var b := ColorRect.new()
		b.color = Color(.04,.07,.10)
		b.mouse_filter = Control.MOUSE_FILTER_IGNORE
		root.add_child(b)
		bars.append(b)
	fx = Control.new()
	fx.set_anchors_preset(Control.PRESET_FULL_RECT)
	fx.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fx.draw.connect(_draw_fx)
	root.add_child(fx)
	goal = shade(lab("", 21, PAPER, null, root))
	goal.position = Vector2(40, 34)
	goal.custom_minimum_size.x = 520
	goal.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	hint = shade(lab("", 24, PAPER, null, root))
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint.anchor_left = .5
	hint.anchor_right = .5
	hint.anchor_top = 1
	hint.anchor_bottom = 1
	hint.offset_left = -520
	hint.offset_right = 520
	hint.offset_top = -86
	hint.offset_bottom = -44
	prompt = lab("", 23, INK, null, root)
	prompt.add_theme_stylebox_override("normal", box(PAPER, 20, 10))
	prompt.visible = false
	region = shade(lab("", 64, PAPER, title_f, root))
	region.anchor_left = 0
	region.anchor_right = 1
	region.offset_left = 0
	region.offset_right = 0
	region.offset_top = 150
	region.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	region.modulate.a = 0
	cap = shade(lab("", 30, PAPER, null, root))
	cap.anchor_left = .5
	cap.anchor_right = .5
	cap.anchor_top = 1
	cap.anchor_bottom = 1
	cap.offset_left = -620
	cap.offset_right = 620
	cap.offset_top = -190
	cap.offset_bottom = -60
	cap.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cap.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	cap.modulate.a = 0
	toasts = VBoxContainer.new()
	toasts.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	toasts.anchor_left = 1
	toasts.offset_left = -440
	toasts.offset_top = 34
	toasts.offset_right = -34
	toasts.add_theme_constant_override("separation", 10)
	toasts.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(toasts)
	dlg = PanelContainer.new()
	dlg.add_theme_stylebox_override("panel", box(PAPER, 18, 28))
	dlg.anchor_left = .5
	dlg.anchor_right = .5
	dlg.anchor_top = 1
	dlg.anchor_bottom = 1
	dlg.offset_left = -560
	dlg.offset_right = 560
	dlg.offset_top = -248
	dlg.offset_bottom = -52
	dlg.visible = false
	root.add_child(dlg)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	dlg.add_child(v)
	dlg_n = lab("", 30, RED, title_f, v)
	dlg_t = lab("", 27, INK, null, v)
	dlg_t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dlg_t.size_flags_vertical = Control.SIZE_EXPAND_FILL
	dlg_t.add_theme_constant_override("line_spacing", 9)
	dlg_more = lab("▼", 20, TEAL, null, v)
	dlg_more.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	fade = ColorRect.new()
	fade.color = Color(.04,.08,.12,0)
	fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(fade)
func say(who: String, lines: Array) -> void:
	busy = true
	dlg.visible = true
	prompt.visible = false
	dlg.modulate.a = 0
	create_tween().tween_property(dlg, "modulate:a", 1.0, .2)
	for s in lines:
		full = Txt.keys(s)
		dlg_n.text = who
		dlg_n.visible = who != ""
		dlg_t.text = full
		dlg_t.visible_characters = 0
		typing = 0
		dlg_more.visible = false
		g.voice(who)
		await advanced
		g.snd.play("tick", .5)
	dlg.visible = false
	busy = false
func caption(s: String, hold := 4.0) -> void:
	cap.text = s
	var t := create_tween()
	t.tween_property(cap, "modulate:a", 1.0, .8)
	await skip_wait(hold)
	t = create_tween()
	t.tween_property(cap, "modulate:a", 0.0, .6)
	await t.finished
var skipf := false
func skip_wait(s: float) -> void:
	skipf = false
	while s > 0 and not skipf:
		await get_tree().process_frame
		s -= get_process_delta_time()
func toast(t: String, s := "", col := GOLD) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", box(Color(INK, .88), 12, 14))
	var v := VBoxContainer.new()
	p.add_child(v)
	lab(t, 25, col, title_f, v)
	if s != "":
		var l := lab(s, 19, PAPER, null, v)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = 370
	toasts.add_child(p)
	p.modulate.a = 0
	var tw := create_tween()
	tw.tween_property(p, "modulate:a", 1.0, .25)
	tw.tween_interval(4.4)
	tw.tween_property(p, "modulate:a", 0.0, .5)
	tw.tween_callback(p.queue_free)
func place(n: String) -> void:
	region.text = n
	var t := create_tween()
	t.tween_property(region, "modulate:a", 1.0, .9)
	t.tween_interval(1.8)
	t.tween_property(region, "modulate:a", 0.0, 1.2)
func tip(k: String, t := 7.0) -> void:
	hint.text = Txt.keys(Txt.TIP[k]) if Txt.TIP.has(k) else Txt.keys(k)
	hint_t = t
func fade_to(a: float, d := .8) -> void:
	var t := create_tween()
	t.tween_property(fade, "color:a", a, d)
	await t.finished
func skip() -> void:
	skipf = true
	if dlg.visible:
		if dlg_t.visible_characters < full.length() and dlg_t.visible_characters >= 0:
			dlg_t.visible_characters = -1
		else:
			advanced.emit()
func _process(dt: float) -> void:
	if dlg.visible:
		if dlg_t.visible_characters >= 0:
			typing += dt*34.0
			dlg_t.visible_characters = int(typing)
		if dlg_t.visible_characters >= full.length():
			dlg_t.visible_characters = -1
		dlg_more.visible = true
		dlg_more.modulate.a = (.5 + .5*sin(Time.get_ticks_msec()*.006)) if dlg_t.visible_characters < 0 else 0.0
	hint_t -= dt
	hint.modulate.a = move_toward(hint.modulate.a, 1.0 if hint_t > 0 and not busy and hud else 0.0, dt*3.0)
	goal.modulate.a = move_toward(goal.modulate.a, .92 if hud and not busy and menu == null else 0.0, dt*3.0)
	bar_on = move_toward(bar_on, 1.0 if busy or (g and g.cine) else 0.0, dt*2.5)
	var vs := root.size
	bars[0].size = Vector2(vs.x, 58*smoothstep(0,1,bar_on))
	bars[1].size = bars[0].size
	bars[1].position = Vector2(0, vs.y - bars[1].size.y)
	bank_t = maxf(0, bank_t - dt)
	pop.k = maxf(0, pop.k - dt)
	fx.queue_redraw()
	toasts.visible = hud
func txt(p: Vector2, s: String, sz: int, col: Color, f: Font = null, center := true) -> void:
	var ff := f if f else body
	var w := ff.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, sz).x
	var q := p - Vector2(w*.5 if center else 0.0, 0)
	fx.draw_string_outline(ff, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, sz, 7, Color(.04,.09,.13, col.a*.6))
	fx.draw_string(ff, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, sz, col)
func _draw_fx() -> void:
	if not g or not g.pl or not hud or g.state in ["title", "load"] or not g.con.g:
		return
	var vs := root.size
	var p: Player = g.pl
	var c := Vector2(vs.x*.5, vs.y - 150)
	combo_k = move_toward(combo_k, 1.0 if p.score > 6 else 0.0, .08)
	if combo_k > .01 and not g.cine:
		var a := combo_k
		var w := 240.0
		var m := p.meter/100.0
		txt(c + Vector2(0, -16), str(int(p.score)), 46, Color(PAPER, a), title_f)
		fx.draw_rect(Rect2(c + Vector2(-w*.5, 0), Vector2(w, 6)), Color(.05,.1,.14, .55*a))
		fx.draw_rect(Rect2(c + Vector2(-w*.5, 0), Vector2(w*m, 6)), Color(GOLD, a))
		if p.mult > 1.15:
			txt(c + Vector2(w*.5+44, -14), "×%.1f" % p.mult, 28, Color(RED.lightened(.25), a), title_f)
	elif bank_t > 0:
		txt(c + Vector2(0, -16 - (1.0-minf(1, bank_t))*24), last_bank, 34, Color(GOLD, minf(1, bank_t)), title_f)
	if p.target_perch and g.playing():
		var q: Vector3 = p.target_perch.p + Vector3.UP*.4
		if not g.cam.is_position_behind(q):
			var s: Vector2 = g.cam.unproject_position(q)
			fx.draw_arc(s, 17 + sin(Time.get_ticks_msec()*.008)*3, 0, TAU, 28, Color(PAPER, .95), 3.0, true)
			fx.draw_circle(s, 3.5, GOLD)
			txt(s + Vector2(0, -28), Inp.label("use"), 20, PAPER)
	for m in g.con.markers():
		var lo: Vector3 = g.cam.global_transform.affine_inverse() * (m[0] as Vector3)
		var s: Vector2 = g.cam.unproject_position(m[0]) if lo.z < -.1 else Vector2(-999, -999)
		var area := Rect2(Vector2(150, 120), vs - Vector2(300, 260))
		if not area.has_point(s): # out of view: an arrow at the edge says which way to turn
			var di := Vector2(lo.x, -lo.y)
			if lo.z > 0: # behind: turning is quicker than looking down
				di = Vector2((1.0 if lo.x >= 0 else -1.0)*maxf(absf(lo.x), lo.z), -lo.y*.15)
			di = di.normalized()
			var hf := area.size*.5
			s = area.get_center() + di*minf(hf.x/maxf(absf(di.x), .001), hf.y/maxf(absf(di.y), .001))
			var nn := di.orthogonal()
			fx.draw_colored_polygon(PackedVector2Array([s + di*50, s + di*16 + nn*20, s + di*16 - nn*20]), m[1])
		fx.draw_circle(s, 7, Color(.05,.1,.14,.5))
		fx.draw_circle(s, 5, m[1])
		if m.size() > 2:
			txt(s + Vector2(0, -24), m[2], 25, PAPER)
	if g.con.gauge.k > 0: # follow / ember gauge
		var gg: Dictionary = g.con.gauge
		var o := Vector2(vs.x*.5, 118)
		fx.draw_arc(o, 34, -PI*.5, PI*1.5, 48, Color(.05,.1,.14,.5), 9, true)
		fx.draw_arc(o, 34, -PI*.5, -PI*.5 + TAU*clampf(gg.v, 0, 1), 48, gg.c, 9, true)
		txt(o + Vector2(0, 72), gg.t, 22, PAPER)
	if g.run:
		g.run.draw(self, vs)
	if pop.k > 0:
		var e := clampf(pop.k, 0, 1)
		txt(Vector2(vs.x*.5, vs.y*.34), pop.t, 54, Color(GOLD, e), title_f)
		txt(Vector2(vs.x*.5, vs.y*.34+44), pop.s, 24, Color(PAPER, e))
func popup(t: String, s := "", d := 3.5) -> void:
	pop = {"t": t, "s": s, "k": d}
# ---- menus
func close() -> void:
	if menu:
		menu.queue_free()
		menu = null
func panel(w: float, h: float, ttl: String, bg := PAPER) -> VBoxContainer:
	close()
	menu = Control.new()
	menu.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(menu)
	var d := ColorRect.new()
	d.color = Color(.05,.10,.14,.55)
	d.set_anchors_preset(Control.PRESET_FULL_RECT)
	menu.add_child(d)
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", box(bg, 20, 34))
	p.anchor_left = .5
	p.anchor_right = .5
	p.anchor_top = .5
	p.anchor_bottom = .5
	p.offset_left = -w*.5
	p.offset_right = w*.5
	p.offset_top = -h*.5
	p.offset_bottom = h*.5
	menu.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	p.add_child(v)
	if ttl != "":
		lab(ttl, 46, INK, title_f, v)
	return v
func btn(t: String, fn: Callable, par: Node, sz := 27, on_ := false) -> Button:
	var b := Button.new()
	b.text = t
	b.add_theme_font_override("font", body)
	b.add_theme_font_size_override("font_size", sz)
	var n := box(Color(INK, .08) if not on_ else TEAL, 12, 11)
	var h := box(RED, 12, 11)
	b.add_theme_stylebox_override("normal", n)
	b.add_theme_stylebox_override("hover", h)
	b.add_theme_stylebox_override("pressed", h)
	b.add_theme_stylebox_override("focus", box(Color(0,0,0,0), 12, 11, 3, RED))
	b.add_theme_stylebox_override("disabled", box(Color(INK, .04), 12, 11))
	b.add_theme_color_override("font_color", INK if not on_ else PAPER)
	b.add_theme_color_override("font_focus_color", INK if not on_ else PAPER)
	for k in ["font_hover_color","font_pressed_color","font_hover_pressed_color"]:
		b.add_theme_color_override(k, PAPER)
	b.add_theme_color_override("font_disabled_color", Color(INK, .35))
	b.pressed.connect(func() -> void: g.snd.play("ok", .7); fn.call())
	b.mouse_entered.connect(func() -> void: g.snd.play("tick", .35))
	par.add_child(b)
	return b
func slider(t: String, v: float, fn: Callable, par: Node, a := 0.0, b := 1.0) -> void:
	var h := HBoxContainer.new()
	par.add_child(h)
	var l := lab(t, 24, INK, null, h)
	l.custom_minimum_size.x = 220
	var s := HSlider.new()
	s.min_value = a
	s.max_value = b
	s.step = .05
	s.value = v
	s.custom_minimum_size = Vector2(380, 30)
	s.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	s.add_theme_stylebox_override("slider", box(Color(INK, .2), 4, 4))
	s.add_theme_stylebox_override("grabber_area", box(TEAL, 4, 4))
	s.add_theme_stylebox_override("grabber_area_highlight", box(RED, 4, 4))
	s.value_changed.connect(fn)
	h.add_child(s)
func focus_first(n: Node) -> void:
	for c in n.find_children("*", "Button", true, false):
		if not c.disabled:
			c.grab_focus()
			return
