class_name UI
# 界面工具：宣纸面板、毛笔按钮、印章
static var ft: Font = preload("res://assets/fonts/ma.ttf"); static var fb: Font = preload("res://assets/fonts/wk.ttf")
const INK := Color(.12, .12, .14); const RED := Color(.66, .16, .11); const DIM := Color(.40, .37, .33); const PAPER := Color(.94, .91, .84); const GOLD := Color(.70, .50, .16)
static func tex(n: String) -> Texture2D: return load("res://assets/ui/%s.png" % n)
static func img(n: String) -> Texture2D: return load("res://assets/ui/%s.webp" % n)
static func theme() -> Theme:
	var t := Theme.new(); t.default_font = fb; t.default_font_size = 23
	t.set_color("font_color", "Label", INK); t.set_color("default_color", "RichTextLabel", INK); t.set_constant("line_separation", "RichTextLabel", 9); t.set_constant("line_spacing", "Label", 6)
	var e := StyleBoxEmpty.new()
	for s in ["normal", "hover", "pressed", "focus", "disabled"]: t.set_stylebox(s, "Button", e)
	t.set_color("font_color", "Button", INK); t.set_color("font_hover_color", "Button", PAPER); t.set_color("font_focus_color", "Button", PAPER); t.set_color("font_pressed_color", "Button", PAPER); t.set_color("font_hover_pressed_color", "Button", PAPER); t.set_color("font_disabled_color", "Button", Color(.12, .12, .14, .38))
	var sb := StyleBoxFlat.new(); sb.bg_color = Color(.3, .27, .24, .22); sb.set_corner_radius_all(4); sb.content_margin_left = 7; var g := StyleBoxFlat.new(); g.bg_color = Color(.35, .28, .22, .75); g.set_corner_radius_all(4)
	t.set_stylebox("scroll", "VScrollBar", sb); t.set_stylebox("grabber", "VScrollBar", g); t.set_stylebox("grabber_highlight", "VScrollBar", g); t.set_stylebox("grabber_pressed", "VScrollBar", g)
	var sl := StyleBoxFlat.new(); sl.bg_color = Color(.3, .27, .24, .3); sl.content_margin_top = 3; sl.content_margin_bottom = 3; t.set_stylebox("slider", "HSlider", sl); var sg := StyleBoxFlat.new(); sg.bg_color = RED; sg.content_margin_top = 3; sg.content_margin_bottom = 3; t.set_stylebox("grabber_area", "HSlider", sg); t.set_stylebox("grabber_area_highlight", "HSlider", sg)
	return t
static func label(s: String, size := 23, col := INK, title := false, wrap := 0.0, al := 0) -> Label:
	var l := Label.new(); l.text = s; l.add_theme_font_size_override("font_size", size); l.add_theme_color_override("font_color", col); l.horizontal_alignment = al; l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if title: l.add_theme_font_override("font", ft)
	if wrap > 0: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.language = "zh"; l.custom_minimum_size.x = wrap
	return l
static func box(name := "panel", m := 34, slice := 44) -> StyleBoxTexture:
	var s := StyleBoxTexture.new(); s.texture = tex(name); s.set_texture_margin_all(slice); s.set_content_margin_all(m); return s
static func panel(name := "panel", m := 34) -> PanelContainer:
	var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", box(name, m)); return p
static func tr_(t: Texture2D, size := Vector2.ZERO, col := Color.WHITE, mode := TextureRect.STRETCH_SCALE) -> TextureRect:
	var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode = mode; r.custom_minimum_size = size; r.size = size; r.modulate = col; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; return r
static func btn(s: String, cb: Callable, size := 26, w := 0.0, title := false, col := INK) -> Button:
	var b := Button.new(); b.text = s; b.add_theme_font_size_override("font_size", size); b.custom_minimum_size = Vector2(w, size * 2.05)
	if title: b.add_theme_font_override("font", ft)
	if col != INK: b.add_theme_color_override("font_color", col)
	var bg := tr_(tex("brush"), Vector2.ZERO, Color(RED, 0)); bg.show_behind_parent = true; bg.set_anchors_preset(Control.PRESET_FULL_RECT); bg.offset_left = -18; bg.offset_right = 18; b.add_child(bg)
	var on := func(v): if is_instance_valid(bg) and not b.disabled: bg.create_tween().tween_property(bg, "modulate:a", .95 if v else 0.0, .1)
	b.mouse_entered.connect(func(): b.grab_focus()); b.focus_entered.connect(func(): on.call(true); Snd.play("tick", -22)); b.focus_exited.connect(func(): on.call(false))
	b.pressed.connect(func(): Snd.play("click", -12); cb.call()); return b
static func seal(ch: String, col: Color, size := 64.0, shape := "blot") -> Control:
	var c := Control.new(); c.custom_minimum_size = Vector2(size, size); c.size = Vector2(size, size); c.mouse_filter = Control.MOUSE_FILTER_IGNORE; var t := tr_(tex(shape), Vector2(size, size), col); c.add_child(t)
	var l := label(ch, int(size * .56), Color(.98, .96, .9), true, 0, 1); l.vertical_alignment = 1; l.set_anchors_preset(Control.PRESET_FULL_RECT); c.add_child(l); return c
static func vb(sep := 10) -> VBoxContainer: var v := VBoxContainer.new(); v.add_theme_constant_override("separation", sep); return v
static func hb(sep := 14) -> HBoxContainer: var v := HBoxContainer.new(); v.add_theme_constant_override("separation", sep); return v
static func full(c: Control) -> Control: c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); return c
static func center(p: Control, c: Control) -> CenterContainer: var x := CenterContainer.new(); full(x); x.add_child(c); p.add_child(x); return x
static func spacer(h := 10.0) -> Control: var c := Control.new(); c.custom_minimum_size = Vector2(1, h); c.size_flags_horizontal = Control.SIZE_EXPAND_FILL; return c
static func line(w := 300.0) -> TextureRect: return tr_(tex("brush"), Vector2(w, 5), Color(.25, .22, .2, .55))
static func first(c: Node) -> void:   # 手柄与键盘的初始焦点
	for b in c.find_children("*", "Button", true, false): if b.visible and not b.disabled: b.grab_focus(); return
static func bar(w: float, h: float, col: Color) -> Control:
	var c := Control.new(); c.custom_minimum_size = Vector2(w, h); c.size = Vector2(w, h); var b := tr_(tex("brush"), Vector2(w, h), Color(.10, .10, .12, .62)); c.add_child(b); var cl := Control.new(); cl.clip_contents = true; cl.size = Vector2(w, h); cl.name = "clip"; c.add_child(cl); cl.add_child(tr_(tex("brush"), Vector2(w, h), col)); c.set_meta("w", w); return c
static func setbar(c: Control, k: float) -> void: c.get_node("clip").size.x = c.get_meta("w") * clampf(k, 0, 1)

# 功法条目文字
static func art_name(a: Dictionary) -> String: return Game.info(a).n
static func art_glyph(a: Dictionary) -> String: return Game.info(a).n.substr(0, 1)
static func art_kind(a: Dictionary) -> String: return {"skill": "神通", "heart": "心法", "sword": "剑法"}[a.k]
static func art_desc(a: Dictionary) -> String:
	var i := Game.info(a); var d: String = i.d
	if a.k == "heart": d = d.replace("{v}", str(snappedf(i.v * Data.RMUL[a.r], .1)).trim_suffix(".0"))
	elif a.k == "skill": d += "\n%s　真气 %d　冷却 %s 息" % [Data.skill_dmg_text(a.id, a.r), i.c, str(i.cd).trim_suffix(".0")]
	else: d += ("\n攻击 +%d%%" % [0, 6, 13, 22, 34][a.r]) if a.r else ""
	return d
static func art_card(a: Dictionary, w := 330.0, extra := "") -> PanelContainer:
	var p := panel("panel", 28); p.custom_minimum_size.x = w; var v := vb(8); p.add_child(v); var i := Game.info(a)
	var h := hb(14); v.add_child(h); h.add_child(seal(art_glyph(a), Data.EC[i.e].darkened(.18) if i.e != "" else INK, 66)); var t := vb(0); h.add_child(t); t.add_child(label(i.n, 32, Data.RC[a.r], true)); t.add_child(label("%s · %s%s" % [Data.RARE[a.r], art_kind(a), " · " + Data.EN[i.e] if i.e != "" else ""], 18, DIM))
	v.add_child(label(art_desc(a), 20, INK, false, w - 56))
	if a.af.size() or a.w != "": v.add_child(line(w - 56))
	for f in a.af: v.add_child(label("· " + Data.AFFIX[f[0]][0] % f[1], 19, Color(.24, .36, .46)))
	if a.w != "": v.add_child(label("【%s】%s" % Data.WONDER[a.w], 19, RED, false, w - 56))
	if extra != "": v.add_child(label(extra, 18, DIM, false, w - 56))
	return p
