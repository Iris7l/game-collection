extends CanvasLayer
## 界面：信纸、木牌、黄铜钮。
var g: Game; var built := false; var root: Control; var page := ""; var layer_: Control; var modal_: Control; var toast_l: Label; var toast_t := 0.0; var wait_key = null
var cat := "struct"; var tray: HBoxContainer; var detail: PanelContainer; var goals_box: VBoxContainer; var cost_l: Label; var info_l: Label; var go_b: Button; var hint_box: HBoxContainer; var time_l: Label; var slow_b: Button; var fol_b: Button; var held := {}; var ammo_l: Label; var tut: Label
const INK := Color("#46301d"); const SOFT := Color("#8a6a48"); const CREAM := Color("#fff0d2"); const GOLD := Color("#ffd98a"); const RED := Color("#a8301f")
var f_txt: Font; var f_ttl: Font; var f_bold: FontVariation; var f_logo: Font; var cache := {}
func tex(n: String) -> Texture2D:
	if not cache.has(n): cache[n] = load("res://assets/%s.png" % n) if ResourceLoader.exists("res://assets/%s.png" % n) else null
	return cache[n]
func icon(id: String) -> Texture2D: return tex("icons/" + id)
func box(n: String, m: int, pad := Vector4(24, 20, 24, 20), ex := 0) -> StyleBoxTexture:
	var s := StyleBoxTexture.new(); s.texture = tex("ui/" + n); s.set_texture_margin_all(m); s.content_margin_left = pad.x; s.content_margin_top = pad.y; s.content_margin_right = pad.z; s.content_margin_bottom = pad.w; s.set_expand_margin_all(ex); return s
func _ready() -> void:
	layer = 5; process_mode = PROCESS_MODE_ALWAYS
	f_txt = load("res://assets/font/body.ttf"); f_ttl = load("res://assets/font/title.ttf"); f_logo = load("res://assets/font/logo.ttf")
	for f in [f_ttl, f_logo]: f.fallbacks = [f_txt]
	f_bold = FontVariation.new(); f_bold.base_font = f_txt; f_bold.variation_embolden = .55
	root = Control.new(); root.set_anchors_preset(Control.PRESET_FULL_RECT); root.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(root)
	var th := Theme.new(); th.default_font = f_txt; th.default_font_size = 22
	for q in [["normal", "btn"], ["hover", "btn_h"], ["pressed", "btn_p"], ["disabled", "btn_p"], ["focus", ""]]: th.set_stylebox(q[0], "Button", box(q[1], 26, Vector4(26, 16, 26, 20)) if q[1] != "" else StyleBoxEmpty.new())
	th.set_color("font_color", "Button", CREAM); th.set_color("font_hover_color", "Button", Color.WHITE); th.set_color("font_pressed_color", "Button", GOLD); th.set_color("font_disabled_color", "Button", Color(1, .93, .8, .4)); th.set_color("font_color", "Label", INK)
	th.set_stylebox("panel", "TooltipPanel", box("card", 24, Vector4(24, 18, 24, 20))); th.set_color("font_color", "TooltipLabel", INK); th.set_font_size("font_size", "TooltipLabel", 20)
	var sb := StyleBoxFlat.new(); sb.bg_color = Color(.3, .18, .08, .35); sb.set_corner_radius_all(4); sb.content_margin_left = 5; sb.content_margin_right = 5
	th.set_stylebox("scroll", "VScrollBar", sb); var gb := sb.duplicate(); gb.bg_color = Color("#b9824a"); th.set_stylebox("grabber", "VScrollBar", gb); th.set_stylebox("grabber_highlight", "VScrollBar", gb); th.set_stylebox("grabber_pressed", "VScrollBar", gb)
	var sl := sb.duplicate(); sl.content_margin_top = 4; sl.content_margin_bottom = 4; th.set_stylebox("slider", "HSlider", sl); var sa := gb.duplicate(); sa.content_margin_top = 4; sa.content_margin_bottom = 4; th.set_stylebox("grabber_area", "HSlider", sa); th.set_stylebox("grabber_area_highlight", "HSlider", sa)
	root.theme = th
	toast_l = Label.new(); toast_l.add_theme_stylebox_override("normal", box("card", 24, Vector4(34, 18, 34, 22))); toast_l.set_anchors_preset(Control.PRESET_CENTER_TOP); toast_l.grow_horizontal = Control.GROW_DIRECTION_BOTH; toast_l.position.y = 96; toast_l.modulate.a = 0; toast_l.mouse_filter = Control.MOUSE_FILTER_IGNORE; toast_l.z_index = 50; root.add_child(toast_l)

# ---------- 小工具 ----------
func lab(t: String, size := 22, col := INK, f: Font = null, wrap := 0.0) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_size_override("font_size", size); l.add_theme_color_override("font_color", col); if f: l.add_theme_font_override("font", f_bold if f == f_ttl and size < 28 else f)
	if wrap > 0: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = wrap
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE; return l
func lit(l: Label, w := 6) -> Label: l.add_theme_color_override("font_outline_color", Color(.16, .08, .03, .85)); l.add_theme_constant_override("outline_size", w); return l
func btn(t: String, cb: Callable, big := false, size := 24) -> Button:
	var b := Button.new(); b.text = t; b.focus_mode = Control.FOCUS_NONE; b.add_theme_font_size_override("font_size", size); b.add_theme_font_override("font", f_ttl if size >= 28 else f_bold)
	if big:
		for q in [["normal", "go"], ["hover", "go_h"], ["pressed", "go_p"], ["disabled", "go_p"]]: b.add_theme_stylebox_override(q[0], box(q[1], 26, Vector4(36, 16, 36, 22)))
		for c in ["font_color", "font_hover_color", "font_pressed_color"]: b.add_theme_color_override(c, Color("#4a2508"))
	b.pressed.connect(func(): Sfx.play("click", -5, randf_range(.95, 1.08)); cb.call())
	b.mouse_entered.connect(func(): if not b.disabled: b.pivot_offset = b.size / 2; create_tween().tween_property(b, "scale", Vector2.ONE * 1.04, .08))
	b.mouse_exited.connect(func(): create_tween().tween_property(b, "scale", Vector2.ONE, .1)); return b
func vb(sep := 8) -> VBoxContainer: var v := VBoxContainer.new(); v.add_theme_constant_override("separation", sep); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; return v
func hb(sep := 8) -> HBoxContainer: var v := HBoxContainer.new(); v.add_theme_constant_override("separation", sep); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; return v
func panel(n: String, m: int, pad: Vector4) -> PanelContainer: var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", box(n, m, pad)); return p
func gap(h: float) -> Control: var c := Control.new(); c.custom_minimum_size = Vector2(h, h); c.mouse_filter = Control.MOUSE_FILTER_IGNORE; return c
func pic(t: Texture2D, s: float) -> TextureRect: var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; r.custom_minimum_size = Vector2(s, s); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; return r
func put(c: Control, preset: int, margin := 20) -> Control: layer_.add_child(c); _pin.call_deferred(c, preset, margin); return c
func _pin(c: Control, preset: int, margin: int) -> void:
	if not is_instance_valid(c): return
	c.set_anchors_and_offsets_preset(preset, Control.PRESET_MODE_MINSIZE, margin)
	c.grow_horizontal = [Control.GROW_DIRECTION_END, Control.GROW_DIRECTION_BOTH, Control.GROW_DIRECTION_BEGIN][int(c.anchor_left * 2)] if c.anchor_left == c.anchor_right else Control.GROW_DIRECTION_BOTH
	c.grow_vertical = [Control.GROW_DIRECTION_END, Control.GROW_DIRECTION_BOTH, Control.GROW_DIRECTION_BEGIN][int(c.anchor_top * 2)] if c.anchor_top == c.anchor_bottom else Control.GROW_DIRECTION_BOTH
func fresh(p: String) -> void:
	if layer_: layer_.queue_free()
	close(); page = p; built = false; held.clear(); layer_ = Control.new(); layer_.set_anchors_preset(Control.PRESET_FULL_RECT); layer_.mouse_filter = Control.MOUSE_FILTER_IGNORE; root.add_child(layer_); root.move_child(layer_, 0)
func toast(t: String, time := 3.4) -> void: toast_l.text = t; toast_l.reset_size(); toast_t = time; toast_l.position.x = (root.size.x - toast_l.get_minimum_size().x) / 2
func modal() -> bool: return modal_ != null
func open(dim := .45) -> CenterContainer:
	close(); modal_ = Control.new(); modal_.set_anchors_preset(Control.PRESET_FULL_RECT); root.add_child(modal_); var c := ColorRect.new(); c.color = Color(.07, .035, .015, dim); c.set_anchors_preset(Control.PRESET_FULL_RECT); modal_.add_child(c)
	var cc := CenterContainer.new(); cc.set_anchors_preset(Control.PRESET_FULL_RECT); modal_.add_child(cc); modal_.modulate.a = 0; create_tween().tween_property(modal_, "modulate:a", 1.0, .18); return cc
func close() -> void:
	wait_key = null
	if modal_: modal_.queue_free(); modal_ = null
func pop(c: Control) -> void: c.scale = Vector2.ONE * .94; c.pivot_offset = c.size / 2; c.resized.connect(func(): c.pivot_offset = c.size / 2); create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(c, "scale", Vector2.ONE, .28)
func stars(n: int, s := 26.0) -> HBoxContainer:
	var h := hb(2); for i in 3: h.add_child(pic(tex("ui/star" if i < n else "ui/star0"), s))
	return h
func home_open() -> bool: return modal_ == null

# ---------- 标题 ----------
func show_title() -> void:
	fresh("title"); var v := vb(6)
	var logo := lit(lab("机关匣", 150, CREAM, f_logo), 22); v.add_child(logo); v.add_child(lit(lab("拆开一封信，造一台机关，看它如何收场", 27, GOLD, f_ttl), 9)); v.add_child(gap(26))
	var m := vb(4); m.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN; m.custom_minimum_size.x = 330; v.add_child(m); var fresh_: bool = Save.d.stars.is_empty()
	m.add_child(btn("拆第一封信" if fresh_ else "继续拆信", func(): g.play_level(_next()), true, 32))
	if not fresh_: m.add_child(btn("信箱", mailbox, false, 28))
	m.add_child(btn("远行", exp_home, false, 28)); m.add_child(btn("沙盒", func(): themes(), false, 28)); m.add_child(btn("设置", pause, false, 28))
	if not OS.has_feature("web"): m.add_child(btn("离开", func(): get_tree().quit(), false, 24))
	put(v, Control.PRESET_CENTER_LEFT, 90)
	if not fresh_: put(lit(lab("已收下 %d 颗星    拆毁砖石 %d 块" % [Save.total(), int(Save.d.tot.broken)], 22, CREAM), 7), Control.PRESET_BOTTOM_LEFT, 40)
	built = true
func _next() -> String:
	for id in Levels.ALL_ORDER: if Save.stars(id) == 0: return id
	for id in Levels.ALL_ORDER: if Save.star_count(id) < 3: return id
	return "g1"
func mailbox() -> void:
	var cc := open(.6); var p := panel("wood", 40, Vector4(48, 38, 48, 46)); cc.add_child(p); var v := vb(14); p.add_child(v); var top := hb(20); v.add_child(top); top.add_child(lab("信箱", 46, CREAM, f_ttl)); var sp := Control.new(); sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL; top.add_child(sp); top.add_child(pic(tex("ui/star"), 36)); top.add_child(lab("%d / 60" % Save.total(), 30, GOLD)); top.add_child(btn("合上", close))
	var h := hb(18); v.add_child(h); var i := 0
	for ch in Levels.CH.size():
		var c := vb(8); h.add_child(c); c.add_child(lab(Levels.CH[ch][0], 30, GOLD, f_ttl)); c.add_child(lab(Levels.CH[ch][2], 17, Color(1, .9, .75, .65), null, 290))
		for k in 5:
			var id: String = Levels.ALL_ORDER[i]; i += 1; var ok := Levels.open(id); var b := Button.new(); b.focus_mode = Control.FOCUS_NONE; b.custom_minimum_size = Vector2(300, 98); b.disabled = not ok
			for s in ["normal", "hover", "pressed", "disabled"]: b.add_theme_stylebox_override(s, box("card" if s == "hover" else "kraft", 24)); 
			var r := hb(10); r.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 24); b.add_child(r); var t := vb(0); t.size_flags_horizontal = Control.SIZE_EXPAND_FILL; t.alignment = BoxContainer.ALIGNMENT_CENTER
			if ok: t.add_child(lab(DATA(id).name, 25, INK, f_ttl)); t.add_child(lab(DATA(id).from, 16, Color("#6b4a2c")))
			else: t.add_child(lab("尚未寄到", 22, Color(.3, .2, .1, .55), f_ttl))
			r.add_child(t)
			if not ok: b.modulate = Color(.8, .76, .72)
			elif Save.stars(id): r.add_child(stars(Save.star_count(id), 27))
			else: r.add_child(pic(tex("ui/seal"), 54))
			b.pressed.connect(func(): Sfx.play("letter"); close(); g.play_level(id)); c.add_child(b)
	pop(p)
func DATA(id: String) -> Dictionary: return Levels.DATA[id]

# ---------- 来信 ----------
func show_letter(id: String) -> void:
	var d := DATA(id); var cc := open(.3); var p := panel("paper", 60, Vector4(84, 64, 84, 62)); cc.add_child(p); var v := vb(10); p.add_child(v); Sfx.play("letter", -2)
	var h := hb(16); v.add_child(h); var tt := vb(0); tt.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(tt); tt.add_child(lab(d.name, 50, INK, f_ttl)); tt.add_child(lab("寄信人：" + d.from, 20, SOFT)); h.add_child(pic(tex("ui/seal"), 96))
	var t := lab("　　" + d.text, 25, INK, f_txt, 780); t.add_theme_constant_override("line_spacing", 9); v.add_child(t); v.add_child(gap(4))
	var gs := vb(4); v.add_child(gs)
	for r in g.goals.rows(): var q := hb(10); q.add_child(lab("委托", 20, RED, f_ttl)); q.add_child(lab(_clean(r[0]), 22, INK, f_ttl)); gs.add_child(q)
	var conds := ["完成委托", "造价不超过 %d" % d.budget, d.star3[2]]; var hs := hb(26); v.add_child(hs)
	for i in 3: var q := hb(4); q.add_child(pic(tex("ui/star" if Save.stars(id) & (1 << i) else "ui/star0"), 28)); q.add_child(lab(conds[i], 19, SOFT)); hs.add_child(q)
	if d.new: 
		var n := hb(6); v.add_child(n); n.add_child(lab("随信附上新零件", 20, SOFT))
		for k in d.new: var ic := pic(icon(k), 50); ic.mouse_filter = Control.MOUSE_FILTER_STOP; ic.tooltip_text = Db.parts[k].name + "\n" + Db.parts[k].desc; n.add_child(ic); n.add_child(lab(Db.parts[k].name, 19, INK))
	v.add_child(gap(2)); var b := hb(12); b.alignment = BoxContainer.ALIGNMENT_END; v.add_child(b); b.add_child(btn("看外公演示一遍", func(): close(); demo(id))); b.add_child(btn("开工", func(): close(); Sfx.music("bgm_build"); _first_tip(id), true, 28)); pop(p)
func _clean(s: String) -> String: return s.split("  ")[0]
func _first_tip(id: String) -> void: toast(DATA(id).tip, 9.0)
func demo(id: String) -> void: ## 外公的草图：演示后回到自己的图纸
	var mine: Array = g.b.bp.duplicate(true); g.set_meta("mine", mine); var q := Sketch.of(id); g.b.bp = q.bp.duplicate(true); g.b.rebuild(true); g.launch(q.script); toast("这是外公当年的做法，仅供参考。", 4)
func demo_end(_win: bool) -> void: _leave_demo()
func _leave_demo() -> void:
	var mine = g.get_meta("mine", null); g.back_to_build()
	if mine: g.b.reset(mine)
	Save.d.seen["sk_" + g.lid] = true; Save.save(); show_build(); toast("想直接用他的草图，可以点右侧的“草图”。", 5)

# ---------- 工作台 ----------
func show_build() -> void:
	fresh("build"); var b := g.b
	# 左上：委托
	var p := panel("card", 24, Vector4(30, 22, 34, 26)); var v := vb(3); p.add_child(v); var ttl: String = {"camp": DATA(g.lid).name if g.lid else "", "exp": "远行　第 %d 站" % (int(g.exp_.get("depth", 0)) + 1), "box": "沙盒"}[g.mode]; v.add_child(lab(ttl, 30, INK, f_ttl)); goals_box = vb(2); v.add_child(goals_box); _goals(true)
	if g.mode == "camp":
		var d := DATA(g.lid); v.add_child(lab("造价不超过 %d" % d.budget, 17, SOFT)); v.add_child(lab(d.star3[2], 17, SOFT))
	if g.mode == "exp": v.add_child(lab("剩余机会 %d　最远 %d 站" % [int(g.exp_.lives), int(Save.d.exp.best)], 18, SOFT)); var ch := ""; for c in g.exp_.charms: ch += Game.CHARMS[c][0] + "　"
	if g.mode == "exp" and g.exp_.charms: var ch := []; for c in g.exp_.charms: ch.append(Game.CHARMS[c][0]); v.add_child(lab("随身：" + "、".join(ch), 17, SOFT, null, 300))
	put(p, Control.PRESET_TOP_LEFT, 14)
	# 右上：菜单
	var m := hb(0); m.add_child(btn("看全场", func(): g.overview(), false, 20)); m.add_child(btn("回到车旁", func(): g.cam_home(), false, 20))
	if g.mode == "camp": m.add_child(btn("信", func(): show_letter(g.lid), false, 20))
	m.add_child(btn("菜单", pause, false, 20)); put(m, Control.PRESET_TOP_RIGHT, 10)
	# 右侧：工具
	var r := vb(0); r.custom_minimum_size.x = 148
	for q in [["撤销", "Ctrl+Z", func(): b.undo()], ["重做", "Ctrl+Y", func(): b.redo()], ["左右对称", "M", func(): b.mirror = not b.mirror; refresh_build()], ["转向", "R", func(): (b.turn_sel() if b.sel > 0 else g._spin())], ["查看", "Q　选中部件后可以改按键和滑杆", func(): b.cur = ""; refresh_build()], ["图纸", "存取自己的机关", slots], ["草图", "外公留下的参考", sketch], ["清空", "只留下发条心", func(): b.load_bp([Blueprint.entry("core", Vector3i.ZERO)])]]:
		if q[0] == "草图" and g.mode != "camp": continue
		var x := btn(q[0], q[2], false, 20); x.tooltip_text = q[1]; x.name = "t_" + q[0]; r.add_child(x)
	put(r, Control.PRESET_CENTER_RIGHT, 6)
	# 底部：零件托盘
	var w := panel("wood", 40, Vector4(30, 24, 30, 28)); var wv := vb(4); w.add_child(wv); var cats := hb(4); wv.add_child(cats)
	for c in Db.CATS:
		var x := Button.new(); x.text = c[1]; x.focus_mode = Control.FOCUS_NONE; x.flat = true; x.add_theme_font_override("font", f_bold); x.add_theme_font_size_override("font_size", 22); x.set_meta("cat", c[0]); for s in ["normal", "hover", "pressed"]: x.add_theme_stylebox_override(s, StyleBoxEmpty.new())
		x.custom_minimum_size = Vector2(92, 34); x.pressed.connect(func(): cat = c[0]; Sfx.play("click", -8); _tray()); cats.add_child(x)
	cats.add_child(gap(10)); info_l = lab("", 20, Color(1, .9, .75, .85)); info_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; cats.add_child(info_l); cost_l = lab("", 24, GOLD, f_ttl); cats.add_child(cost_l)
	var row := hb(14); wv.add_child(row); tray = hb(6); tray.custom_minimum_size = Vector2(1010, 98); row.add_child(tray); go_b = btn("发动", func(): g.launch(), true, 38); go_b.custom_minimum_size = Vector2(190, 96); go_b.tooltip_text = "回车"; row.add_child(go_b); put(w, Control.PRESET_CENTER_BOTTOM, 4)
	detail = panel("card", 24, Vector4(28, 22, 28, 24)); detail.visible = false; layer_.add_child(detail); detail.position = Vector2(20, 300)
	if not b.picked.is_connected(_pick): b.picked.connect(_pick)
	if b.cur != "" and b.cur in Db.parts: cat = Db.parts[b.cur].cat
	built = true; _tray(); refresh_build()
func _tray() -> void:
	for c in tray.get_children(): c.queue_free()
	for c in tray.get_parent().get_parent().get_child(0).get_children(): if c.has_meta("cat"): var has: bool = g.b.allowed.any(func(i): return Db.parts[i].cat == c.get_meta("cat")); c.disabled = not has; c.add_theme_color_override("font_color", GOLD if c.get_meta("cat") == cat else Color(1, .92, .8, .6)); c.modulate.a = 1.0 if has else .35
	for id in Db.order:
		if Db.parts[id].cat != cat or not id in g.b.allowed: continue
		var d: Dictionary = Db.parts[id]; var b := Button.new(); b.focus_mode = Control.FOCUS_NONE; b.custom_minimum_size = Vector2(98, 98); b.set_meta("id", id)
		var bx := vb(-5); bx.set_anchors_preset(Control.PRESET_FULL_RECT); bx.alignment = BoxContainer.ALIGNMENT_CENTER; b.add_child(bx); bx.add_child(pic(icon(id), 62)); var n := lab(d.name, 16, INK, f_ttl); n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; bx.add_child(n)
		var k := lab("", 18, RED, f_ttl); k.name = "n"; k.position = Vector2(14, 9); b.add_child(k); b.tooltip_text = "%s　造价 %d\n%s" % [d.name, d.cost, _wrap(d.desc)]
		b.pressed.connect(func(): g.b.cur = id; g.b.sel = -1; g.b.spin = 0; Sfx.play("click", -6, 1.1); _pick(-1); refresh_build()); b.mouse_entered.connect(func(): info_l.text = d.desc); b.mouse_exited.connect(func(): refresh_build()); tray.add_child(b)
	refresh_build()
func _wrap(s: String) -> String: return s
func refresh_build() -> void:
	if page != "build" or not is_instance_valid(tray): return
	var b := g.b; var c := Blueprint.cost(b.bp); var bud := b.cap if b.cap > 0 else (int(DATA(g.lid).budget) if g.mode == "camp" else 0)
	cost_l.text = "造价 %d%s" % [c, " / %d" % bud if bud else ""]; cost_l.add_theme_color_override("font_color", GOLD if bud == 0 or c <= bud else Color("#ff9a7a"))
	if b.cur != "": var d: Dictionary = Db.parts[b.cur]; info_l.text = "%s：%s" % [d.name, d.desc]
	else: info_l.text = "点选车上的部件，可以改按键、调滑杆；右键拆下。"
	for x in tray.get_children():
		if x.is_queued_for_deletion(): continue
		var id: String = x.get_meta("id"); var on := id == b.cur; for s in ["normal", "hover", "pressed"]: x.add_theme_stylebox_override(s, box("card" if on or s == "hover" else "kraft", 24))
		x.modulate = Color(1.12, 1.08, 1) if on else Color.WHITE
		if b.inv != null: var left := int(b.inv.get(id, 0)) - b.count(id); x.get_node("n").text = "×%d" % left; if left <= 0: x.modulate = Color(.7, .66, .62)
		else: x.get_node("n").text = str(Db.parts[id].cost)
	var mb = layer_.find_child("t_左右对称", true, false); if mb: mb.modulate = Color(1.35, 1.2, .8) if b.mirror else Color.WHITE
	var qb = layer_.find_child("t_查看", true, false); if qb: qb.modulate = Color(1.35, 1.2, .8) if b.cur == "" else Color.WHITE
func _goals(plain := false) -> void:
	for c in goals_box.get_children(): c.queue_free()
	if g.goals == null: return
	for r in g.goals.rows():
		var h := hb(6); h.add_child(pic(tex("ui/star" if r[1] and not plain else "ui/star0"), 22)); h.add_child(lab(_clean(r[0]) if plain else r[0], 20, INK if not r[1] or plain else Color("#7a8a3a"))); goals_box.add_child(h)
func kname(k: int) -> String: return {KEY_SPACE: "空格", KEY_SHIFT: "Shift", KEY_CTRL: "Ctrl", KEY_UP: "上", KEY_DOWN: "下", KEY_LEFT: "左", KEY_RIGHT: "右", KEY_ENTER: "回车"}.get(k, OS.get_keycode_string(k))
func _pick(i: int) -> void:
	if page != "build" or not is_instance_valid(detail): return
	for c in detail.get_children(): c.queue_free()
	detail.visible = i >= 0
	if i < 0: return
	var e: Dictionary = g.b.bp[i]; var d: Dictionary = Db.parts[e.id]; var v := vb(6); detail.add_child(v); var h := hb(8); v.add_child(h); h.add_child(pic(icon(e.id), 64)); var t := vb(0); h.add_child(t); t.add_child(lab(d.name, 26, INK, f_ttl)); t.add_child(lab("造价 %d　重 %.1f　耐久 %d" % [d.cost, d.mass, d.hp], 16, SOFT)); v.add_child(lab(d.desc, 18, INK, null, 280))
	for k in d.keys:
		var r := hb(8); r.add_child(lab(k[2], 19, INK)); var sp := Control.new(); sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL; r.add_child(sp); var b := btn(kname(Blueprint.key(e, k[0])), func(): pass, false, 18); b.tooltip_text = "点一下，再按想换成的键"; b.pressed.connect(func(): b.text = "请按键"; wait_key = [i, k[0]]); r.add_child(b); v.add_child(r)
	if d.has("slider"):
		var s: Array = d.slider; v.add_child(lab(s[1], 18, SOFT)); var sl := HSlider.new(); sl.min_value = s[2]; sl.max_value = s[3]; sl.step = .5; sl.value = float(e.get("v", d.get(s[0], 28.0))); sl.custom_minimum_size = Vector2(280, 26); sl.focus_mode = Control.FOCUS_NONE; sl.value_changed.connect(func(x): for q in _twins(i): g.b.bp[q].v = x); v.add_child(sl)
	if i > 0: var r := hb(0); r.add_child(btn("转向", func(): g.b.turn_sel(), false, 18)); r.add_child(btn("拆下", func(): g.b.erase(i), false, 18)); v.add_child(r)
	detail.reset_size()
func _twins(i: int) -> Array: ## 对称模式下一并修改镜像部件
	var o := [i]; if not g.b.mirror: return o
	var c := Blueprint.vi(g.b.bp[i].c); for j in g.b.bp.size(): if j != i and g.b.bp[j].id == g.b.bp[i].id and Blueprint.vi(g.b.bp[j].c) == Vector3i(-c.x, c.y, c.z): o.append(j)
	return o
func _input(e: InputEvent) -> void:
	if wait_key != null and e is InputEventKey and e.pressed and not e.echo:
		get_viewport().set_input_as_handled(); var i: int = wait_key[0]; var s: String = wait_key[1]; wait_key = null
		if e.physical_keycode != KEY_ESCAPE:
			for q in _twins(i): var x: Dictionary = g.b.bp[q]; if not x.has("k"): x.k = {}
			for q in _twins(i): g.b.bp[q].k[s] = e.physical_keycode
			Sfx.play("ratchet", -8, 1.3)
		_pick(i)
	elif modal_ and e is InputEventKey and e.pressed and e.keycode == KEY_ESCAPE and g.state != "over": close(); get_viewport().set_input_as_handled()
func slots() -> void:
	var cc := open(); var p := panel("wood", 40, Vector4(48, 38, 48, 46)); cc.add_child(p); var v := vb(10); p.add_child(v); v.add_child(lab("图纸夹", 40, CREAM, f_ttl)); v.add_child(lab("把得意的机关存起来，在别的匣子里也能取用。", 19, Color(1, .9, .75, .75))); var gr := GridContainer.new(); gr.columns = 2; v.add_child(gr)
	for i in 8:
		var k := str(i); var c := panel("kraft", 24, Vector4(28, 20, 24, 24)); c.custom_minimum_size.x = 420; gr.add_child(c); var h := hb(6); c.add_child(h); var has: bool = Save.d.slots.has(k); var t := "空白" if not has else "%d 件，造价 %d" % [Save.d.slots[k].size(), Blueprint.cost(Save.d.slots[k])]; var l := lab("第%s张　%s" % ["一二三四五六七八"[i], t], 20, INK, f_ttl); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(l)
		h.add_child(btn("存", func(): Save.d.slots[k] = g.b.bp.duplicate(true); Save.save(); Sfx.play("stamp", -4); slots(), false, 18))
		if has: h.add_child(btn("取", func(): _load(Save.d.slots[k]); close(), false, 18))
	v.add_child(btn("合上", close)); pop(p)
func _load(bp: Array) -> void: ## 只取用当前手头有的零件
	var ok := []; var miss := 0; var n := {}
	for e in bp:
		n[e.id] = n.get(e.id, 0) + 1
		if e.id == "core" or (e.id in g.b.allowed and (g.b.inv == null or n[e.id] <= int(g.b.inv.get(e.id, 0)))): ok.append(e)
		else: miss += 1
	g.b.load_bp(ok); if miss: toast("有 %d 件零件手头没有，先空着了。" % miss)
func sketch() -> void:
	var cc := open(); var p := panel("paper", 60, Vector4(80, 62, 80, 60)); cc.add_child(p); var v := vb(12); p.add_child(v); v.add_child(lab("外公的草图", 42, INK, f_ttl)); v.add_child(lab("抽屉里夹着一张泛黄的草图，画的正是这只匣子的解法。看过之后仍旧可以按自己的想法来做，他从不介意别人走另一条路。", 23, INK, null, 640))
	var h := hb(6); v.add_child(h); h.add_child(btn("看演示", func(): close(); demo(g.lid))); h.add_child(btn("照着搭", func(): close(); _load(Sketch.of(g.lid).bp))); h.add_child(btn("先不看", close)); pop(p)

# ---------- 发动之后 ----------
func show_sim() -> void:
	fresh("sim"); var p := panel("card", 24, Vector4(28, 20, 32, 24)); var v := vb(3); p.add_child(v); goals_box = vb(2); v.add_child(goals_box); time_l = lab("", 19, SOFT); v.add_child(time_l); put(p, Control.PRESET_TOP_LEFT, 14)
	var m := hb(0)
	if g.demo and g.mode == "camp": m.add_child(btn("看够了，自己来", _leave_demo, true, 22))
	else: m.add_child(btn("回工作台", func(): g.back_to_build(), true, 22))
	slow_b = btn("慢动作", func(): g.slow = not g.slow; refresh_sim(), false, 20); slow_b.tooltip_text = "数字键 1"; m.add_child(slow_b); fol_b = btn("镜头跟随", func(): g.follow = not g.follow; refresh_sim(), false, 20); fol_b.tooltip_text = "数字键 2"; m.add_child(fol_b); m.add_child(btn("菜单", pause, false, 20)); put(m, Control.PRESET_TOP_RIGHT, 10)
	hint_box = hb(6); hint_box.alignment = BoxContainer.ALIGNMENT_CENTER
	if not g.demo:
		var ks := {}; var ord := []
		for q in g.m.parts: for k in q.d.keys: var kk := Blueprint.key(q.e, k[0]); if not ks.has(kk): ks[kk] = k[2]; ord.append(kk)
		for kk in ord: hint_box.add_child(_key(kk, ks[kk]))
	put(hint_box, Control.PRESET_CENTER_BOTTOM, 16)
	if g.mode == "box": _spawner()
	built = true; refresh_sim()
func _key(k: int, t: String) -> Control: ## 键位提示，也能用鼠标或手指按住
	var b := Button.new(); b.focus_mode = Control.FOCUS_NONE; b.custom_minimum_size = Vector2(92, 84); for s in ["normal", "hover", "pressed"]: b.add_theme_stylebox_override(s, box({normal = "kraft", hover = "card", pressed = "card"}[s], 24))
	var v := vb(-2); v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); v.alignment = BoxContainer.ALIGNMENT_CENTER; var a := lab(kname(k), 26, INK, f_ttl); a.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; var c := lab(t, 16, Color("#6b4a2c")); c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(a); v.add_child(c); b.add_child(v)
	b.set_meta("k", k); b.button_down.connect(func(): held[k] = true); b.button_up.connect(func(): held.erase(k)); return b
func refresh_sim() -> void:
	if page != "sim" or not is_instance_valid(slow_b): return
	slow_b.modulate = Color(1.35, 1.2, .8) if g.slow else Color.WHITE; fol_b.modulate = Color(1.35, 1.2, .8) if g.follow else Color.WHITE
func _spawner() -> void:
	var p := panel("wood", 40, Vector4(28, 26, 28, 30)); var v := vb(4); p.add_child(v); v.add_child(lab("摆进匣子", 24, GOLD, f_ttl)); var gr := GridContainer.new(); gr.columns = 2; v.add_child(gr)
	for n in ["手", "城堡", "高塔", "村屋", "石墙", "木箱堆", "炮台", "巨人", "骑士", "弓手", "骨头兵", "羊群", "火药桶", "铁砧", "玩具", "点火", "爆炸"]:
		var x := btn(n, func(): g.sbox.spawn = "" if n == "手" else n; for q in gr.get_children(): q.modulate = Color(1.35, 1.2, .8) if q.text == n else Color.WHITE
			, false, 18); x.custom_minimum_size.x = 104; if (n == "手" and g.sbox.spawn == "") or n == g.sbox.spawn: x.modulate = Color(1.35, 1.2, .8)
		gr.add_child(x)
	v.add_child(lab("选“手”可以抓起匣子里的东西。", 15, Color(1, .9, .75, .7))); v.add_child(btn("清空匣子", func(): g.back_to_build(); g.launch(), false, 18)); put(p, Control.PRESET_CENTER_RIGHT, 8)

# ---------- 结算 ----------
func show_result(win: bool) -> void:
	var r: Dictionary = g.result; var cc := open(.38); var p := panel("paper", 60, Vector4(90, 62, 90, 60)); cc.add_child(p); var v := vb(12); v.alignment = BoxContainer.ALIGNMENT_CENTER; p.add_child(v); var t := lab(("委托完成" if win else g.last_msg), 52, INK if win else RED, f_ttl); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(t)
	if g.mode == "camp" and win:
		var d := DATA(g.lid); var c := ["完成委托", "造价 %d，不超过 %d" % [r.cost, d.budget], d.star3[2]]; var h := hb(34); h.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(h)
		for i in 3:
			var on: bool = r.stars & (1 << i); var q := vb(4); h.add_child(q); var s := pic(tex("ui/star" if on else "ui/star0"), 92); s.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; q.add_child(s); var l := lab(c[i], 18, INK if on else SOFT); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; q.add_child(l)
			if on: s.modulate.a = 0; var tw := s.create_tween(); tw.tween_interval(.25 + i * .28); tw.tween_callback(func(): s.pivot_offset = s.size / 2; s.scale = Vector2.ONE * 2.2; Sfx.play("star", -4, 1.0 + i * .14)); tw.tween_property(s, "modulate:a", 1.0, .05); tw.tween_property(s, "scale", Vector2.ONE, .2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	var st := lab("用时 %d 秒　　拆毁 %d 块　　损失部件 %d 件" % [int(r.get("time", 0)), int(r.get("broken", 0)), int(r.get("lost", 0))], 21, SOFT); st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(st); v.add_child(gap(4))
	var b := hb(10); b.alignment = BoxContainer.ALIGNMENT_CENTER
	if g.mode == "camp":
		if not win: v.add_child(lab(DATA(g.lid).tip, 20, INK, null, 640))
		v.add_child(b); b.add_child(btn("再改改", func(): g.back_to_build(), not win, 24)); b.add_child(btn("信箱", func(): g.title(); mailbox()))
		var i := Levels.ALL_ORDER.find(g.lid)
		if win and i < Levels.ALL_ORDER.size() - 1: b.add_child(btn("拆下一封信", func(): g.play_level(Levels.ALL_ORDER[i + 1]), true, 28))
		elif win: b.add_child(btn("合上匣子", ending, true, 28))
	elif g.mode == "exp":
		if win: v.add_child(lab("路边堆着三只木箱，只能带走其中一只。", 22, INK, f_ttl)); _crates(v)
		elif int(g.exp_.lives) > 0: v.add_child(lab("机关散了架，好在图纸和零件都还在。剩余机会：%d。" % int(g.exp_.lives), 22, INK)); v.add_child(b); b.add_child(btn("重新整备", func(): g.exp_enter(), true, 26))
		else: v.add_child(lab("这趟远行在第 %d 站停了下来，一路上共拆毁 %d 块砖石。" % [int(g.exp_.depth) + 1, int(g.exp_.broken)], 22, INK)); v.add_child(b); b.add_child(btn("再次启程", func(): g.exp_start(), true, 26)); b.add_child(btn("回到铺子", func(): g.title()))
	pop(p)
func _crates(v: VBoxContainer) -> void:
	var h := hb(14); v.add_child(h)
	for o in g.exp_rewards():
		var b := Button.new(); b.focus_mode = Control.FOCUS_NONE; b.custom_minimum_size = Vector2(250, 250); for s in ["normal", "hover", "pressed"]: b.add_theme_stylebox_override(s, box("card" if s == "hover" else "kraft", 24)); 
		var c := vb(6); c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 24); c.alignment = BoxContainer.ALIGNMENT_CENTER; b.add_child(c)
		if o.charm != "": c.add_child(lab(Game.CHARMS[o.charm][0], 26, RED, f_ttl)); c.add_child(lab(Game.CHARMS[o.charm][1], 17, INK, null, 196))
		for k in o.parts: var q := hb(6); q.add_child(pic(icon(k), 58)); var n := vb(0); n.alignment = BoxContainer.ALIGNMENT_CENTER; n.add_child(lab(Db.parts[k].name, 20, INK, f_ttl)); n.add_child(lab("×%d" % o.parts[k], 20, RED, f_ttl)); q.add_child(n); c.add_child(q)
		b.pressed.connect(func(): close(); g.exp_take(o)); h.add_child(b)
func ending() -> void:
	var cc := open(.6); var p := panel("paper", 60, Vector4(90, 66, 90, 64)); cc.add_child(p); var v := vb(14); p.add_child(v); v.add_child(lab("写给外公", 46, INK, f_ttl))
	var t := lab("　　外公，您的最后一只匣子我打开了。它倒下来的时候，桌上的铅笔都跟着跳了一跳，过了好一会儿，那颗发条心才慢慢停住。我把散落的木块一件一件捡起来，擦干净，放回您的抽屉里，忽然明白您为什么总说，拆东西和造东西其实是同一门手艺。\n　　铺子一切都好。街尾的孩子几乎每天都来，邮差老周的膝盖也好多了，钟楼的钟走得很准。昨天又有新的信寄到，我打算明天一早就开工。", 25, INK, null, 780); t.add_theme_constant_override("line_spacing", 10); v.add_child(t)
	var h := hb(10); v.add_child(h); h.add_child(btn("去远行", func(): exp_home(), true)); h.add_child(btn("信箱", func(): g.title(); mailbox())); pop(p)

# ---------- 远行、沙盒、设置 ----------
func exp_home() -> void:
	var cc := open(.55); var p := panel("paper", 60, Vector4(84, 62, 84, 60)); cc.add_child(p); var v := vb(12); p.add_child(v); v.add_child(lab("远行", 48, INK, f_ttl)); v.add_child(lab("把工具箱背在身上，一站一站往外走。每一站的城堡都不相同，手头的零件却只有这么多，过关之后可以从三只木箱里挑一只带走。每走到第六站，便会遇上一尊上了发条的巨人。", 23, INK, null, 720)); v.add_child(lab("最远走到第 %d 站" % int(Save.d.exp.best), 22, SOFT))
	var h := hb(8); v.add_child(h); var run = Save.d.exp.run
	if run is Dictionary and int(run.get("lives", 0)) > 0: h.add_child(btn("继续上次的旅程", func(): close(); g.exp_ = run; g.exp_enter(), true))
	h.add_child(btn("启程", func(): close(); g.exp_start(), not (run is Dictionary))); var d := btn("今日路线", func(): close(); g.exp_start(true)); d.tooltip_text = "每天一条固定的路线，所有人遇到的城堡都一样"; h.add_child(d); h.add_child(btn("回去", close)); pop(p)
func exp_intro() -> void:
	var m: Array = Levels.MODS[g.s.get_meta("mod", "calm")]; toast("第 %d 站　%s：%s。" % [int(g.exp_.depth) + 1, m[0], m[1]] if int(g.exp_.depth) % 6 != 5 else "第 %d 站　巨人就在前面。打断双腿，它便会倒下。" % (int(g.exp_.depth) + 1), 6)
func themes() -> void:
	var cc := open(.5); var p := panel("wood", 40, Vector4(48, 38, 48, 46)); cc.add_child(p); var v := vb(12); p.add_child(v); v.add_child(lab("选一只空匣子", 40, CREAM, f_ttl)); var h := hb(12); v.add_child(h)
	for q in [["grass", "青草", "bg_grass"], ["sand", "海滩", "bg_sea"], ["snow", "雪原", "bg_snow"], ["dusk", "黄昏", "bg_sand"]]:
		var b := Button.new(); b.focus_mode = Control.FOCUS_NONE; b.custom_minimum_size = Vector2(250, 200); for s in ["normal", "hover", "pressed"]: b.add_theme_stylebox_override(s, box("card" if s == "hover" else "kraft", 24))
		var c := vb(6); c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 26); b.add_child(c); var im := TextureRect.new(); im.texture = load("res://assets/img/%s.jpg" % q[2]); im.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; im.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.custom_minimum_size = Vector2(198, 104); im.mouse_filter = Control.MOUSE_FILTER_IGNORE; c.add_child(im); var l := lab(q[1], 24, INK, f_ttl); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(l); b.pressed.connect(func(): close(); g.sandbox(q[0])); h.add_child(b)
	v.add_child(btn("回去", close)); pop(p)
func pause() -> void:
	var cc := open(.5); var p := panel("wood", 40, Vector4(56, 40, 56, 48)); cc.add_child(p); var v := vb(10); v.custom_minimum_size.x = 460; p.add_child(v); v.add_child(lab("设置", 40, CREAM, f_ttl))
	for q in [["sfx", "音效"], ["mus", "音乐"]]:
		var h := hb(14); v.add_child(h); h.add_child(lab(q[1], 23, CREAM)); var s := HSlider.new(); s.max_value = 1; s.step = .05; s.value = Save.d.set[q[0]]; s.size_flags_horizontal = Control.SIZE_EXPAND_FILL; s.size_flags_vertical = Control.SIZE_SHRINK_CENTER; s.custom_minimum_size.y = 28; s.focus_mode = Control.FOCUS_NONE; h.add_child(s)
		s.value_changed.connect(func(x): Save.d.set[q[0]] = x; Sfx.vol_sfx = Save.d.set.sfx; Sfx.vol_mus = Save.d.set.mus; Save.save())
	var h := hb(6); v.add_child(h); h.add_child(lab("画质", 23, CREAM)); for i in 3: var b := btn(["流畅", "均衡", "精细"][i], func(): Save.d.set.q = i; Save.save(); g.apply_quality(); pause(), false, 20); b.modulate = Color(1.35, 1.2, .8) if int(Save.d.set.q) == i else Color.WHITE; h.add_child(b)
	v.add_child(lab("左键安放，右键拆下，按住拖动旋转视角，滚轮缩放。", 18, Color(1, .9, .75, .75))); v.add_child(gap(4))
	if g.mode != "title":
		v.add_child(btn("回到铺子", func(): Save.save(); g.title()))
		if g.mode == "camp": v.add_child(btn("信箱", mailbox))
	v.add_child(btn("素材与授权", credits)); v.add_child(btn("继续", close, true, 28)); pop(p)
func credits() -> void:
	var cc := open(.6); var p := panel("paper", 60, Vector4(80, 60, 70, 60)); cc.add_child(p); var v := vb(10); p.add_child(v); v.add_child(lab("素材与授权", 40, INK, f_ttl)); var s := ScrollContainer.new(); s.custom_minimum_size = Vector2(900, 500); s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; v.add_child(s); s.add_child(lab(FileAccess.get_file_as_string("res://assets/credits.txt"), 18, INK, null, 870)); v.add_child(btn("合上", close)); pop(p)
var acc := 0.0
func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, .01), .05); toast_t -= dt; toast_l.modulate.a = move_toward(toast_l.modulate.a, 1.0 if toast_t > 0 else 0.0, dt * 5)
	if page != "sim" or g.m == null: return
	for k in held: g.m.forced[k] = .12
	for c in hint_box.get_children(): c.modulate = Color(1.2, 1.12, .9) if Input.is_physical_key_pressed(c.get_meta("k")) or held.has(c.get_meta("k")) else Color.WHITE
	acc += dt
	if acc > .2 and is_instance_valid(time_l):
		acc = 0; if g.state == "sim": _goals()
		var am := 0.0; var has := false; for q in g.m.parts: if q.d.has("ammo") and q.head and q.head.alive: has = true; am += q.ammo
		time_l.text = "%d 秒　拆毁 %d 块%s" % [int(g.w.time), g.w.stats.broken, "　弹药 %d" % int(am) if has else ""]
