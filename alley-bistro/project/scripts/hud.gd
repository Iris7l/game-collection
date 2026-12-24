class_name Hud extends Control
## 全部界面。营业中的信息（订单、火候圆环、耐心条）用 _draw 直接画，菜单类界面用控件。
var g
var paused := false
var btn_work := false
var fT: Font; var fB: Font; var fR: Font
var icons := {}
var pops: Array = []; var flies: Array = []; var tickets := {}
var panel: Control
var touch := false
var stick_id := -1; var stick_o := Vector2.ZERO; var stick_p := Vector2.ZERO
var work_id := -1
var heart_t := 0.0; var banner := ""; var banner_t := 0.0; var coin_show := 0.0; var coin_b := 0.0
const INK := Color("#4a2c22"); const PAPER := Color("#fff4dc"); const PAPER2 := Color("#f6dfb6"); const RED := Color("#d23b2d"); const GOLD := Color("#f2a93b"); const GRN := Color("#5aa657"); const BRN := Color("#8a5636")

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT); mouse_filter = MOUSE_FILTER_IGNORE; process_mode = PROCESS_MODE_ALWAYS
	fT = load("res://assets/fonts/title.ttf"); fB = load("res://assets/fonts/body.ttf"); fR = load("res://assets/fonts/brush.ttf"); fT.fallbacks = [load("res://assets/fonts/num.ttf"), fB]; fR.fallbacks = [fB]
	touch = DisplayServer.is_touchscreen_available() or OS.has_environment("TOUCH")
	var th := Theme.new(); th.default_font = fB; th.default_font_size = 20; theme = th
func ic(n: String) -> Texture2D:
	if not icons.has(n):
		var p := "res://assets/icons/%s.png" % n; icons[n] = load(p) if ResourceLoader.exists(p) else null
	return icons[n]
static func sb(bg: Color, r := 16, bw := 0, bc := Color.BLACK, sh := 0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = bg; s.set_corner_radius_all(r); s.set_border_width_all(bw); s.border_color = bc; s.anti_aliasing = true; s.corner_detail = 8
	if sh: s.shadow_size = sh; s.shadow_color = Color(0.15, 0.06, 0.05, 0.28); s.shadow_offset = Vector2(0, sh * 0.5)
	return s
var _sbc := {}
func box(r: Rect2, bg: Color, rad := 14, bw := 0, bc := Color.BLACK, sh := 0) -> void:
	var k := [bg, rad, bw, bc, sh]
	if not _sbc.has(k): _sbc[k] = sb(bg, rad, bw, bc, sh)
	draw_style_box(_sbc[k], r)
func text(p: Vector2, s: String, sz: int, col := INK, font: Font = null, align := HORIZONTAL_ALIGNMENT_LEFT, w := -1.0, out := 0, oc := Color("#4a2018")) -> void:
	var f := font if font else fB
	if out: draw_string_outline(f, p, s, align, w, sz, out, oc)
	draw_string(f, p, s, align, w, sz, col)

# ================================================================ 控件类界面
func clear() -> void:
	if panel: panel.queue_free(); panel = null
	btn_work = false
func _panel(dim := 0.0) -> Control:
	clear(); panel = Control.new(); panel.set_anchors_and_offsets_preset(PRESET_FULL_RECT); add_child(panel); panel.mouse_filter = MOUSE_FILTER_IGNORE
	if dim > 0.0: var c := ColorRect.new(); c.color = Color(0.12, 0.06, 0.09, dim); c.set_anchors_and_offsets_preset(PRESET_FULL_RECT); panel.add_child(c)
	return panel
func card(w: float, par: Control = null, center := true) -> VBoxContainer:
	var cc: Control = CenterContainer.new() if center else MarginContainer.new(); cc.set_anchors_and_offsets_preset(PRESET_FULL_RECT); cc.mouse_filter = MOUSE_FILTER_IGNORE; (par if par else panel).add_child(cc)
	var pc := PanelContainer.new(); var s := sb(PAPER, 24, 5, BRN, 18); s.content_margin_left = 34; s.content_margin_right = 34; s.content_margin_top = 26; s.content_margin_bottom = 26; pc.add_theme_stylebox_override("panel", s); pc.custom_minimum_size.x = w; cc.add_child(pc)
	var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 14); pc.add_child(v)
	pc.pivot_offset = Vector2(w / 2, 200); pc.scale = Vector2(0.94, 0.94); pc.modulate.a = 0; var tw := pc.create_tween().set_parallel(); tw.tween_property(pc, "scale", Vector2.ONE, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(pc, "modulate:a", 1.0, 0.16)
	return v
func lab(par: Node, s: String, sz := 20, col := INK, font: Font = null, al := HORIZONTAL_ALIGNMENT_LEFT, wrap := false) -> Label:
	var l := Label.new(); l.text = s; l.add_theme_font_size_override("font_size", sz); l.add_theme_color_override("font_color", col); l.horizontal_alignment = al
	if font: l.add_theme_font_override("font", font)
	if wrap: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.add_theme_constant_override("line_spacing", 8)
	par.add_child(l); return l
func btn(par: Node, s: String, cb: Callable, main := true, sz := 26) -> Button:
	var b := Button.new(); b.text = s; b.add_theme_font_override("font", fT); b.add_theme_font_size_override("font_size", sz); b.focus_mode = Control.FOCUS_ALL
	var c := RED if main else PAPER2; var t := Color("#fff6e0") if main else INK
	for st in [["normal", c, 6], ["hover", c.lightened(0.1), 9], ["pressed", c.darkened(0.12), 2], ["disabled", Color("#d9c8a8"), 0], ["focus", Color(0, 0, 0, 0), 0]]:
		var x := sb(st[1], 16, 3 if st[0] != "focus" else 3, c.darkened(0.3) if st[0] != "disabled" else Color("#bfae8c"), st[2]); x.content_margin_left = 28; x.content_margin_right = 28; x.content_margin_top = 10; x.content_margin_bottom = 12
		if st[0] == "focus": x.border_color = GOLD; x.draw_center = false
		b.add_theme_stylebox_override(st[0], x)
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]: b.add_theme_color_override(k, t)
	b.add_theme_color_override("font_disabled_color", Color("#9a8a6c"))
	b.pressed.connect(func(): g.audio.hit("click", 0.6); cb.call()); par.add_child(b); return b
func img(par: Node, n: String, sz: float) -> TextureRect:
	var t := TextureRect.new(); t.texture = ic(n); t.custom_minimum_size = Vector2(sz, sz); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; par.add_child(t); return t
func row(par: Node, sep := 14, al := BoxContainer.ALIGNMENT_CENTER) -> HBoxContainer:
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", sep); h.alignment = al; par.add_child(h); return h
func gap(par: Node, h: float) -> void: var c := Control.new(); c.custom_minimum_size.y = h; par.add_child(c)

func show_title() -> void:
	paused = false; _panel()
	var m := MarginContainer.new(); m.set_anchors_and_offsets_preset(PRESET_FULL_RECT); m.add_theme_constant_override("margin_bottom", 52); panel.add_child(m); m.mouse_filter = MOUSE_FILTER_IGNORE
	var v := VBoxContainer.new(); v.alignment = BoxContainer.ALIGNMENT_END; v.add_theme_constant_override("separation", 12); m.add_child(v)
	var h := row(v, 18)
	if not g.S.fresh:
		btn(h, "继续营业", func(): _enter())
		btn(h, "重新开张", func(): _confirm_new(), false)
	else: btn(h, "点灯开张", func(): g.S.fresh = false; g.save(); _enter())
	btn(h, "怎么玩", func(): show_help(func(): show_title()), false); btn(h, "声音", func(): show_audio(func(): show_title()), false); btn(h, "素材来源", func(): show_credits(func(): show_title()), false)
	h.get_child(0).grab_focus()
func _enter() -> void: g.goto_story()
func _confirm_new() -> void:
	_panel(0.5); var v := card(560); lab(v, "重新开张", 34, RED, fT, 1); lab(v, "现在的菜单、家当和红灯笼都会清空，从第一晚重新开始。", 20, INK, null, 1, true)
	var h := row(v); btn(h, "还是算了", func(): show_title(), false); btn(h, "从头开始", func(): g.S = g.new_save(); g.S.fresh = false; g.save(); g._build_kitchen(); _enter())
func show_help(back: Callable) -> void:
	_panel(0.55); var v := card(820); lab(v, "怎么玩", 36, RED, fT, 1)
	var rows := [["i_tomato", "拿和放", "空格 或 J。面前高亮的东西就是会拿起、放下的东西。"], ["i_st_board", "干活", "E 或 K。按住用来切菜、洗盘子；炒锅提示颠勺时按一下。"], ["i_stool", "快走几步", "Shift 或 L。端着菜也能跑。"], ["i_wok", "看火候", "圆环走到金色那段再出锅最香，过了就老，再久就糊。"], ["i_plate", "盛菜上桌", "先拿盘子，再去锅边盛，照着头顶的图案端给对应的桌子。"], ["i_tea", "热茶", "客人快等不住时端一杯过去，每桌只能用一次。"]]
	for r in rows:
		var h := row(v, 16, BoxContainer.ALIGNMENT_BEGIN); img(h, r[0], 50); var t := lab(h, r[1], 24, BRN, fT); t.custom_minimum_size.x = 120; var d := lab(h, r[2], 19, INK, null, 0, true); d.size_flags_horizontal = SIZE_EXPAND_FILL; d.custom_minimum_size.x = 520
	lab(v, "走动用 WASD 或方向键，也支持手柄；手机上左手摇杆，右手三个按键。", 18, BRN, null, 1)
	btn(row(v), "知道了", back).grab_focus()
func show_credits(back: Callable) -> void:
	_panel(0.55); var v := card(900); lab(v, "素材来源", 34, RED, fT, 1)
	var rows := [["厨房与人物", "KayKit Restaurant Bits、Adventurers，Kay Lousberg（CC0）；菜品、街景、服饰和图标用 Blender 自制。"],
		["门前的东西", "Scooter、Umbrella、Bonsai：Poly by Google（CC BY 3.0，poly.pizza）；Clock：jeremy（CC BY 3.0，poly.pizza）；Radio：Quaternius（CC0）；Low Poly Snowman：PaulaHumanesDonoso（CC BY 4.0，Sketchfab）。尺寸、颜色或材质有改动。"],
		["猫、树、酱缸、三轮车", "用 Tripo 生成，再用 Blender 整理。"],
		["声音", "音乐由 Astrocade 生成。音效来自 Freesound（CC0）：NachtmahrTV、monsterthing、moxobna、dnlburnett、Fabrizio84、Erbsland-Music、Breviceps、benzix2、Troube、milpower、Sirnak、Maajora、philberts、Qvantor、3bagbrew、Q.K.、Mr_KeybOred、WizardOZ、florianreichelt；其余提示音自制。"],
		["字体与引擎", "站酷快乐体、霞鹜文楷、马善政毛笔楷书、得意黑（SIL OFL 1.1）；Godot Engine（MIT）。"]]
	for r in rows:
		var h := row(v, 16, BoxContainer.ALIGNMENT_BEGIN); var t := lab(h, r[0], 20, BRN, fT, 0, true); t.custom_minimum_size.x = 150; var d := lab(h, r[1], 17, INK, null, 0, true); d.size_flags_horizontal = SIZE_EXPAND_FILL; d.custom_minimum_size.x = 640
	btn(row(v), "知道了", back).grab_focus()
func show_audio(back: Callable) -> void:
	_panel(0.5); var v := card(520); lab(v, "声音", 34, RED, fT, 1)
	for q in [["音乐", "vol_m"], ["音效", "vol_s"]]:
		var h := row(v, 18); lab(h, q[0], 24, BRN, fT); var s := HSlider.new(); s.min_value = 0; s.max_value = 1; s.step = 0.05; s.value = g.audio.get(q[1]); s.custom_minimum_size = Vector2(300, 40); s.size_flags_vertical = SIZE_SHRINK_CENTER; h.add_child(s)
		s.value_changed.connect(func(x): g.audio.set(q[1], x); g.audio.refresh())
	btn(row(v), "好了", back)
func menu_strip(par: Node, sz := 52.0) -> void:
	var h := HFlowContainer.new(); h.alignment = FlowContainer.ALIGNMENT_CENTER; h.add_theme_constant_override("h_separation", 6); par.add_child(h)
	for d in g.S.menu: var t := img(h, d, sz); t.tooltip_text = DB.DISH[d].name; t.mouse_filter = MOUSE_FILTER_PASS
func show_story() -> void:
	_panel(0.42); var v := card(780); var d: Dictionary = g.day
	if g.S.day < DB.STORY.size():
		var s: Array = DB.STORY[g.S.day]; var h0 := row(v, 24, BoxContainer.ALIGNMENT_BEGIN)
		if ic("p_" + s[1]): img(h0, "p_" + s[1], 132).size_flags_vertical = SIZE_SHRINK_BEGIN
		var c := VBoxContainer.new(); c.add_theme_constant_override("separation", 8); c.size_flags_horizontal = SIZE_EXPAND_FILL; h0.add_child(c); var tt := row(c, 16, BoxContainer.ALIGNMENT_BEGIN); lab(tt, d.date, 38, RED, fT); var st := lab(tt, s[0], 24, BRN, fT); st.size_flags_vertical = SIZE_SHRINK_END
		var l := lab(c, s[2], 23, INK, null, 0, true); l.custom_minimum_size.x = 560
	else:
		lab(v, d.date, 40, RED, fT, 1); var l := lab(v, "年过完了，巷口的灯照常亮着。街坊们还是爱来，来的人也一天比一天多，忙的时候连外婆都要站起来搭把手。", 23, INK, null, 0, true); l.custom_minimum_size.x = 700
	if d.has("note"):
		var pc := PanelContainer.new(); var s2 := sb(PAPER2, 14); s2.set_content_margin_all(14); pc.add_theme_stylebox_override("panel", s2); v.add_child(pc); var n := lab(pc, d.note, 20, BRN, null, 0, true); n.custom_minimum_size.x = 660
	lab(v, "今晚的菜单", 20, BRN, fT, 1); menu_strip(v)
	var h := row(v, 18); btn(h, "整理厨房", func(): show_layout(func(): show_story()), false); btn(h, "开门营业", func(): g.start_service()).grab_focus()
func show_service() -> void:
	clear(); paused = false; pops.clear(); flies.clear(); tickets.clear(); coin_show = 0; say("开 张 了")
func say(s: String) -> void: banner = s; banner_t = 2.0
func toggle_pause() -> void:
	paused = not paused
	if not paused: clear(); return
	_panel(0.5); var v := card(460); lab(v, "歇一口气", 36, RED, fT, 1); lab(v, DB.TIPS.pick_random(), 19, BRN, null, 1, true)
	btn(v, "继续", func(): toggle_pause()).grab_focus()
	btn(v, "怎么玩", func(): show_help(func(): paused = false; toggle_pause()), false); btn(v, "声音", func(): show_audio(func(): paused = false; toggle_pause()), false)
	btn(v, "今晚不做了", func(): paused = false; g.audio.loop("wok", 0); g.audio.loop("boil", 0); g.goto_title(), false)
func show_result(r: Dictionary) -> void:
	_panel(0.45); var v := card(700)
	lab(v, "今晚只好早早关门" if r.fail else "打烊了", 42, RED, fT, 1)
	if r.fail: lab(v, "走掉的客人太多了。收拾一下，明天把这一晚重新做好。", 20, BRN, null, 1)
	else:
		var h := row(v, 26); var goals := ["营业额到了 %d" % g.day.goal, "没有客人失望离开", "一半以上的菜火候正好"]
		for i in 3:
			var c := VBoxContainer.new(); c.custom_minimum_size.x = 190; h.add_child(c); var t := img(c, "i_lantern", 84); t.modulate = Color(1, 1, 1, 1) if r.g[i] else Color(0.35, 0.3, 0.3, 0.35); lab(c, goals[i], 17, INK if r.g[i] else Color("#a8967c"), null, 1)
			if r.g[i]: t.pivot_offset = Vector2(95, 42); t.scale = Vector2.ZERO; var tw := t.create_tween(); tw.tween_interval(0.35 + i * 0.35); tw.tween_callback(func(): g.audio.hit("good", 0.6, 1.0 + i * 0.12)); tw.tween_property(t, "scale", Vector2.ONE, 0.4).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
	var gr := GridContainer.new(); gr.columns = 4; gr.add_theme_constant_override("h_separation", 26); gr.add_theme_constant_override("v_separation", 8); var cc := CenterContainer.new(); v.add_child(cc); cc.add_child(gr)
	for q in [["菜钱", r.earned], ["小费", r.tips], ["上菜", r.served], ["火候正好", r.perfect], ["最长连上", r.combo], ["没等到的", r.left]]: lab(gr, q[0], 21, BRN); var x := lab(gr, str(q[1]), 26, INK, fT); x.custom_minimum_size.x = 90
	lab(v, "入账 %d 文%s" % [r.gain, "（只收回一半）" if r.fail else ""], 28, Color("#b9741a"), fT, 1)
	btn(row(v), "再来一次" if r.fail else "继续", func(): _after(r)).grab_focus()
func _after(r: Dictionary) -> void:
	if r.fail: show_shop(); return
	if g.S.day == DB.DAYS.size(): show_ending(); return
	var o: Array = g.pick_options()
	if o.size(): show_pick(o)
	else: show_shop()
func show_ending() -> void:
	g.party(); _panel(); g.audio.hit("gong", 0.7)
	var m := MarginContainer.new(); m.set_anchors_and_offsets_preset(PRESET_FULL_RECT); m.add_theme_constant_override("margin_bottom", 26); m.mouse_filter = MOUSE_FILTER_IGNORE; panel.add_child(m)
	var v0 := VBoxContainer.new(); v0.alignment = BoxContainer.ALIGNMENT_END; v0.mouse_filter = MOUSE_FILTER_IGNORE; m.add_child(v0)
	var pc := PanelContainer.new(); var s := sb(Color(PAPER, 0.96), 22, 5, BRN, 14); s.content_margin_left = 30; s.content_margin_right = 30; s.content_margin_top = 16; s.content_margin_bottom = 18; pc.add_theme_stylebox_override("panel", s); pc.size_flags_horizontal = SIZE_SHRINK_CENTER; v0.add_child(pc)
	var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 8); pc.add_child(v)
	var l := lab(v, DB.ENDING, 20, INK, null, 0, true); l.custom_minimum_size.x = 900; l.add_theme_constant_override("line_spacing", 5); l.visible_ratio = 0.0; l.create_tween().tween_property(l, "visible_ratio", 1.0, 9.0)
	var h := row(v, 24); img(h, "i_lantern", 36); lab(h, "屋檐下一共挂起了 %d 盏红灯笼" % g.S.lamps, 22, Color("#b9741a"), fT)
	btn(h, "年后接着开门", func(): g.party_over(); show_pick(g.pick_options()) if g.pick_options().size() else show_shop(), true, 22).grab_focus()
	var tm := Timer.new(); tm.wait_time = 0.7; tm.autostart = true; panel.add_child(tm)
	tm.timeout.connect(func():
		var c: Color = [Color("#ffc24d"), Color("#ff6a55"), Color("#7fd6ff"), Color("#ffe58a"), Color("#c99bff")].pick_random(); var at := Vector3(randf_range(-3, 23), randf_range(6.4, 9.0), randf_range(-7, -4))
		g.firework(at, c)
		if randf() < 0.5: g.audio.hit("firework", 0.3))
func show_pick(o: Array) -> void:
	_panel(0.5); var dish: bool = DB.DISH.has(o[0]) if o.size() else false
	var c := CenterContainer.new(); c.set_anchors_and_offsets_preset(PRESET_FULL_RECT); panel.add_child(c); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 22); c.add_child(v)
	lab(v, "菜单上添一道什么菜？" if dish else "生意上添个什么主意？", 40, Color("#fff1d2"), fT, 1); var h := row(v, 22)
	for i in o.size():
		var id: String = o[i]; var b := Button.new(); b.custom_minimum_size = Vector2(286, 376); h.add_child(b)
		for st in [["normal", PAPER, BRN, 10], ["hover", Color("#fffaf0"), RED, 18], ["pressed", PAPER2, RED, 4], ["focus", Color(0, 0, 0, 0), GOLD, 0]]: var x := sb(st[1], 24, 5, st[2], st[3]); x.draw_center = st[0] != "focus"; b.add_theme_stylebox_override(st[0], x)
		var m := MarginContainer.new(); m.set_anchors_and_offsets_preset(PRESET_FULL_RECT); m.mouse_filter = MOUSE_FILTER_IGNORE; b.add_child(m)
		for k in ["left", "right", "top", "bottom"]: m.add_theme_constant_override("margin_" + k, 22)
		var q := VBoxContainer.new(); q.mouse_filter = MOUSE_FILTER_IGNORE; q.add_theme_constant_override("separation", 10); m.add_child(q)
		img(q, id if dish else DB.PERK[id].icon, 138 if dish else 110).mouse_filter = MOUSE_FILTER_IGNORE; lab(q, DB.DISH[id].name if dish else DB.PERK[id].name, 29, RED, fT, 1, true)
		if dish:
			_recipe_row(q, id, 34); lab(q, "卖 %d 文" % DB.DISH[id].price, 21, Color("#b9741a"), fT, 1); var nw := []
			for n in DB.DISH[id].need: if not g.S.layout.has(n): nw.append(DB.VESSEL[n].name if DB.VESSEL.has(n) else DB.ING[n].name)
			lab(q, "厨房会添上" + "、".join(nw) if nw.size() else "现有的东西就能做", 17, BRN, null, 1, true)
		else: lab(q, DB.PERK[id].desc, 20, INK, null, 0, true)
		b.pressed.connect(func(): g.choose(id); show_shop()); b.pivot_offset = Vector2(143, 188); b.scale = Vector2(0.8, 0.8); b.modulate.a = 0; var tw := b.create_tween(); tw.tween_interval(i * 0.09); tw.tween_property(b, "modulate:a", 1.0, 0.1); tw.parallel().tween_property(b, "scale", Vector2.ONE, 0.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		if i == 0: b.grab_focus()
func _recipe_row(par: Node, id: String, sz: float) -> void:
	var h := row(par, 3)
	for s in steps(id):
		if s == "+": lab(h, "＋", 16, BRN)
		else: img(h, "i_" + s, sz)
func steps(id: String) -> Array:           # 菜谱图示：[料 料 锅] ＋ [料 锅]
	var out := []
	for p in DB.DISH[id].parts:
		if out.size(): out.append("+")
		if p == "rice": out.append("rice"); continue
		for k in DB.COOK: for r in DB.COOK[k]: if r.out == p: out += r.in; out.append(k)
	return out
func show_shop() -> void:
	_panel(0.45); var v := card(1060); var top := row(v, 20); lab(top, "打烊以后，添置点家当", 34, RED, fT); var sp := Control.new(); sp.size_flags_horizontal = SIZE_EXPAND_FILL; top.add_child(sp); img(top, "i_coin", 34); lab(top, "%d 文" % g.S.coins, 28, Color("#b9741a"), fT); img(top, "i_lantern", 38); lab(top, str(g.S.lamps), 28, RED, fT)
	var gr := GridContainer.new(); gr.columns = 4; gr.add_theme_constant_override("h_separation", 12); gr.add_theme_constant_override("v_separation", 12); v.add_child(gr)
	for k in DB.UPG:
		var u: Dictionary = DB.UPG[k]; var lv: int = g.up(k)
		if u.has("req") and not g.S.layout.has(u.req): continue
		if u.has("day") and g.S.day + 1 < u.day: continue
		var full: bool = lv >= u.cost.size(); var can: bool = not full and g.S.coins >= u.cost[lv]
		var pc := PanelContainer.new(); var s := sb(Color("#fffaf0") if not full else PAPER2, 16, 3, Color("#dcbf8d") if not can else GOLD); s.set_content_margin_all(12); pc.add_theme_stylebox_override("panel", s); pc.custom_minimum_size = Vector2(238, 158); gr.add_child(pc)
		var q := VBoxContainer.new(); q.add_theme_constant_override("separation", 4); pc.add_child(q); var h := row(q, 8, BoxContainer.ALIGNMENT_BEGIN); img(h, u.icon, 44); lab(h, u.name, 21, INK, fT)
		var d := lab(q, u.desc, 15, BRN, null, 0, true); d.add_theme_constant_override("line_spacing", 2); d.size_flags_vertical = SIZE_EXPAND_FILL
		if full: lab(q, "已经置办齐了", 17, GRN, fT, 1)
		else: var b := btn(q, "%d 文" % u.cost[lv], func(): if g.buy(k): show_shop(), true, 18); b.disabled = not can; for st in ["normal", "hover", "pressed", "disabled"]: b.get_theme_stylebox(st).content_margin_top = 3; b.get_theme_stylebox(st).content_margin_bottom = 5
	var h2 := row(v, 18); btn(h2, "整理厨房", func(): show_layout(func(): show_shop()), false); btn(h2, "歇下，等明天", func(): g.goto_story()).grab_focus()
var lay_back: Callable
func show_layout(back := Callable()) -> void:
	lay_back = back if back.is_valid() else (func(): show_story()); g.mode = "layout"; g.lay_a = -1; _panel()
	var m := MarginContainer.new(); m.set_anchors_and_offsets_preset(PRESET_FULL_RECT); m.add_theme_constant_override("margin_bottom", 24); m.mouse_filter = MOUSE_FILTER_IGNORE; panel.add_child(m); var v := VBoxContainer.new(); v.alignment = BoxContainer.ALIGNMENT_END; v.mouse_filter = MOUSE_FILTER_IGNORE; m.add_child(v)
	var pc := PanelContainer.new(); var s := sb(PAPER, 18, 4, BRN, 12); s.set_content_margin_all(14); pc.add_theme_stylebox_override("panel", s); pc.size_flags_horizontal = SIZE_SHRINK_CENTER; v.add_child(pc); var h := row(pc, 22); lab(h, "先点一格，再点另一格，两样东西就会换位置。", 21); btn(h, "恢复原样", func(): _reset_layout(), false, 20); btn(h, "摆好了", func(): g.mode = "shop"; lay_back.call(), true, 20)
func _reset_layout() -> void:
	var have: Array = g.S.layout.duplicate(); g.S.layout = g.START.duplicate()
	if have.has("washer"): g.S.layout[g.S.layout.find("sink")] = "washer"
	for k in g.S.layout: have.erase(k) if k != "counter" else null
	for k in have: if k != "counter" and k != "sink": g.place_station(k)
	g.save(); g._build_kitchen()

# ================================================================ 输入：触屏与摆放
func _input(e: InputEvent) -> void:
	if g.mode == "layout" and e is InputEventMouseButton and e.pressed and e.button_index == 1:
		var best := -1; var bd := 62.0
		for i in g.SLOTS.size():
			var p: Vector2 = g.cam.unproject_position(g.slot_pos(i) + Vector3(0, 1.0, 0)); if p.distance_to(e.position) < bd: bd = p.distance_to(e.position); best = i
		if best >= 0:
			if g.lay_a < 0: g.lay_a = best; g.audio.hit("pick", 0.5); g.stations[best].bump = 1.0
			else:
				if g.lay_a != best: g.swap_slots(g.lay_a, best)
				g.lay_a = -1
	if g.mode != "service": return
	if e is InputEventScreenTouch:
		touch = true
		if e.pressed and not paused:
			var b := _tbtn(e.position)
			if b == "use": g.do_use()
			elif b == "work": btn_work = true; work_id = e.index; g.tap_work()
			elif b == "dash": g.do_dash()
			elif b == "pause": toggle_pause()
			elif e.position.x < size.x * 0.5 and stick_id < 0: stick_id = e.index; stick_o = e.position; stick_p = e.position
		elif not e.pressed:
			if e.index == stick_id: stick_id = -1; g.in_axis = Vector2.ZERO
			if e.index == work_id: work_id = -1; btn_work = false
	elif e is InputEventScreenDrag and e.index == stick_id:
		stick_p = e.position; var d := (stick_p - stick_o) / 70.0; g.in_axis = d.limit_length(1.0) if d.length() > 0.18 else Vector2.ZERO
	elif e is InputEventMouseButton and e.pressed and not touch and Rect2(size.x - 66, 14, 50, 50).has_point(e.position): toggle_pause()
func _tpts() -> Dictionary: return {"use": [Vector2(size.x - 106, size.y - 118), 62.0], "work": [Vector2(size.x - 236, size.y - 84), 50.0], "dash": [Vector2(size.x - 92, size.y - 250), 40.0], "pause": [Vector2(size.x - 41, 39), 34.0]}
func _tbtn(p: Vector2) -> String:
	for k in _tpts(): if p.distance_to(_tpts()[k][0]) < _tpts()[k][1] * 1.2: return k
	return ""

# ================================================================ 营业中绘制
func pop(s: String, at: Vector3, col: Color, life := 1.1) -> void: pops.append({"s": s, "p": at, "c": col, "t": 0.0, "l": life})
func new_order(_g) -> void: pass
func heart_fx() -> void: heart_t = 1.0
func served_fx(gr, i) -> void: tickets["%d_%d" % [gr.id, i]] = {"done": 0.6}
func coins_fx(at: Vector3, n: int) -> void:
	pop("+%d" % n, at + Vector3(0, 1.4, 0), Color("#ffd75e"), 1.4)
	for i in clampi(n / 5, 3, 9): flies.append({"p": proj(at) + Vector2(randf_range(-26, 26), randf_range(-14, 14)), "t": -i * 0.05})
func proj(p: Vector3) -> Vector2: return g.cam.unproject_position(p) if not g.cam.position.is_zero_approx() else Vector2(-999, -999)
func _notification(w: int) -> void:
	if w == NOTIFICATION_APPLICATION_FOCUS_OUT and g and g.mode == "service" and not paused and g.auto_test == "": toggle_pause()
func _process(dt: float) -> void:
	var win := get_window(); var want := 1.35 if touch and g.mode == "service" and not paused and win.size.x > win.size.y else 1.0     # 手机上营业时把字和按钮放大
	if not is_equal_approx(win.content_scale_factor, want): win.content_scale_factor = want
	for p in pops: p.t += dt
	pops = pops.filter(func(p): return p.t < p.l)
	for f in flies: f.t += dt * 1.7
	for f in flies: if f.t >= 1.0: coin_b = 1.0
	flies = flies.filter(func(f): return f.t < 1.0)
	coin_show = lerpf(coin_show, g.earned + g.tips, 1.0 - exp(-7 * dt)); coin_b = maxf(0, coin_b - dt * 5); heart_t = maxf(0, heart_t - dt); banner_t = maxf(0, banner_t - dt)
func ring(c: Vector2, r: float, w: float, k: float, col: Color, from := 0.0) -> void: if k > from: draw_arc(c, r, -PI / 2 + TAU * from, -PI / 2 + TAU * minf(k, 1.0), 40, col, w, true)
func icon(n: String, r: Rect2, a := 1.0) -> void:
	var t := ic(n)
	if t: draw_texture_rect(t, r, false, Color(1, 1, 1, a))
func _draw() -> void:
	if panel: panel.visible = not (touch and size.y > size.x * 1.1)
	if g == null or not is_instance_valid(g.cam) or g.t_all < 0.1: return
	if touch and size.y > size.x * 1.1:
		draw_rect(Rect2(Vector2.ZERO, size), Color("#2f1c22", 0.94)); var c := size / 2; draw_set_transform(c - Vector2(0, 120), PI / 2 * smoothstep(0.0, 1.0, clampf(sin(g.t_all * 1.6) * 1.4 + 0.5, 0, 1))); box(Rect2(-70, -120, 140, 240), PAPER, 22, 7, GOLD); draw_set_transform(Vector2.ZERO)
		text(Vector2(0, c.y + 90), "请把手机横过来", 64, Color("#ffe9b8"), fT, 1, size.x); return
	if g.mode == "title" and panel != null: _draw_title()
	if g.mode == "layout": _draw_layout()
	if g.mode == "service": _draw_service()
func _draw_title() -> void:
	if panel.get_child(0) is ColorRect: return
	var c := size.x * 0.5
	var k := minf(1.0, size.x / 760.0); var r := 70.0 * k; var gx := 164.0 * k
	draw_line(Vector2(c - gx * 2.05, 18 * k), Vector2(c + gx * 2.05, 18 * k), Color("#3b1d1a"), 7, true)
	for i in 4:
		var y := 112 * k + sin(g.t_all * 1.2 + i * 0.7) * 4; var x := c + (i - 1.5) * gx + sin(g.t_all * 0.9 + i) * 3
		draw_line(Vector2(c + (i - 1.5) * gx, 18 * k), Vector2(x, y - r), Color("#3b1d1a"), 4, true)
		for q in 5: draw_circle(Vector2(x, y), r * (1.75 - q * 0.14), Color(1.0, 0.45, 0.2, 0.045))
		draw_line(Vector2(x, y + r), Vector2(x, y + r + 34 * k), GOLD, 5, true)
		draw_circle(Vector2(x, y), r + 5, Color("#ffcf6e")); draw_circle(Vector2(x, y), r, RED); draw_circle(Vector2(x, y), r * 0.82, Color("#e2523a"))
		text(Vector2(x - 80, y + r * 0.5), "巷口小馆"[i], int(100 * k), Color("#fff3d3"), fR, HORIZONTAL_ALIGNMENT_CENTER, 160)
	text(Vector2(c - 400, size.y - 18), "把外婆的灯，一直点到除夕", 22, Color("#fff1d2"), fT, HORIZONTAL_ALIGNMENT_CENTER, 800, 9)
func _draw_layout() -> void:
	for i in g.SLOTS.size():
		var p := proj(g.slot_pos(i) + Vector3(0, 1.0, 0)); var on: bool = i == g.lay_a
		draw_arc(p, 30, 0, TAU, 32, Color("#ffd35a") if on else Color(1, 1, 1, 0.5), 5 if on else 2, true)
		if on: draw_circle(p, 26, Color(1, 0.8, 0.3, 0.35))
const NAMES := {"board": "砧板", "sink": "水槽", "washer": "洗碗机", "plates": "盘子", "trash": "倒掉", "tea": "热茶"}
func _draw_service() -> void:
	# --- 目标高亮
	if g.target != null and not paused:
		var tp: Vector3 = g._tpos(g.target); var r := 1.12 if g.target is Station else 1.15; var y := 1.06; var pts := PackedVector2Array(); var k := 1.0 + sin(g.t_all * 6.0) * 0.02
		if g.target is Station: for q in [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]: pts.append(proj(tp + Vector3(q[0] * r * k, y, q[1] * r * k)))
		else: for i in 25: pts.append(proj(tp + Vector3(cos(i * TAU / 24) * r * k, y, sin(i * TAU / 24) * r * k)))
		draw_polyline(pts, Color(1, 0.93, 0.6, 0.95), 4.0, true)
		if g.target is Station:
			var s: Station = g.target; var nm := ""
			if s.is_crate() and g.held == null: nm = DB.ING[s.kind].name
			elif NAMES.has(s.kind) and s.item == null: nm = NAMES[s.kind]
			elif s.is_vessel() and s.state() == "empty": nm = DB.VESSEL[s.kind].name
			if nm != "": _tag(proj(tp + Vector3(0, 2.0, 0)), nm)
	# --- 台面进度
	for s in g.stations:
		var c := proj(s.position + Vector3(0, 2.15 if s.is_vessel() else 1.9, 0))
		if s.is_vessel(): _vessel(s, c)
		elif s.kind == "board" and s.item != null and s.item.get("p", 0.0) > 0.0: _pie(c, s.item.p, GRN)
		elif s.kind in ["sink", "washer"] and s.dirty > 0:
			_pie(c, s.wash, Color("#6db9e8")); text(c + Vector2(20, 8), "×%d" % s.dirty, 20, Color.WHITE, fT, 0, -1, 6)
	# --- 桌上的点单
	for gr in g.groups:
		if gr.state == "read": var c := proj(gr.table.pos + Vector3(0, 3.0, 0)); box(Rect2(c - Vector2(24, 16), Vector2(48, 28)), PAPER, 12, 2, BRN); text(c + Vector2(-24, 5), "……", 18, BRN, fB, 1, 48)
		elif gr.state == "wait": _bubble(gr)
		elif gr.state == "queue": var c := proj(gr.mem[0].position + Vector3(0, 3.1, 0)); ring(c, 11, 6, 1, Color(0, 0, 0, 0.35)); ring(c, 11, 5, gr.q / 40.0, _pc(gr.q / 40.0))
	_tickets(); _bars()
	# --- 新手引导
	if g.S.tut and g.S.day == 0 and g.served < 3: _guide()
	for p in pops:
		var k: float = p.t / p.l; var c := proj(p.p) + Vector2(0, -34 * (1 - pow(1 - k, 3))); var sz := int(27 * minf(1.0, p.t * 9 + 0.4)); text(c - Vector2(150, 0), p.s, sz, Color(p.c, 1.0 - maxf(0, k - 0.65) / 0.35), fT, 1, 300, 8, Color(0.3, 0.1, 0.07, 1.0 - maxf(0, k - 0.65) / 0.35))
	for f in flies:
		if f.t > 0: var k: float = f.t * f.t * (3 - 2 * f.t); var p: Vector2 = f.p.lerp(Vector2(46, size.y - 44), k) - Vector2(0, sin(k * PI) * 90); icon("i_coin", Rect2(p - Vector2(14, 14), Vector2(28, 28)))
	if banner_t > 0: var k := minf(1, (2.0 - banner_t) * 5) * minf(1, banner_t * 3); box(Rect2(0, size.y * 0.4 - 44 * k, size.x, 88 * k), Color(0.75, 0.17, 0.13, 0.9 * k), 0); text(Vector2(0, size.y * 0.4 + 20), banner, 54, Color(1, 0.94, 0.8, k), fT, 1, size.x)
	if touch and not paused: _touch()
	elif not paused: draw_circle(Vector2(size.x - 41, 39), 22, Color(PAPER, 0.9)); draw_rect(Rect2(size.x - 49, 30, 5, 18), BRN); draw_rect(Rect2(size.x - 38, 30, 5, 18), BRN)
func _tag(c: Vector2, s: String) -> void: var w := fT.get_string_size(s, 0, -1, 18).x + 20; box(Rect2(c - Vector2(w / 2, 14), Vector2(w, 26)), Color(0.25, 0.13, 0.1, 0.82), 10); text(c + Vector2(-w / 2, 6), s, 18, Color("#fff1d2"), fT, 1, w)
func _pie(c: Vector2, k: float, col: Color) -> void: draw_circle(c, 17, Color(0.2, 0.1, 0.08, 0.6)); ring(c, 12, 7, k, col)
func _pc(k: float) -> Color: return Color("#6cc06a") if k > 0.6 else (Color("#f0b23c") if k > 0.3 else Color("#e8503c"))
func _vessel(s: Station, c: Vector2) -> void:
	var st: String = s.state()
	if st == "empty": return
	if st == "burnt": box(Rect2(c - Vector2(22, 18), Vector2(44, 34)), Color("#3a2a2a"), 12); text(c + Vector2(-22, 9), "糊", 24, Color("#ff9a7a"), fT, 1, 44); return
	if st == "part":           # 缺什么料，直接画出来
		var need := []
		for r in g.recipes_on(s.kind): if Station._sub(s.ings, r.in): need = r.in.duplicate(); break
		for x in s.ings: need.erase(x)
		var w := 34.0 * need.size() + 26; box(Rect2(c - Vector2(w / 2, 20), Vector2(w, 38)), Color(PAPER, 0.95), 12, 2, BRN); text(c + Vector2(-w / 2 + 7, 7), "差", 16, BRN, fT)
		for i in need.size(): icon("i_" + need[i], Rect2(c.x - w / 2 + 25 + i * 34, c.y - 17, 32, 32))
		return
	var ok: float = s.ok_len(); var ov: float = DB.VESSEL[s.kind].over; var tot: float = s.rec.t + ok + (ov if ov > 0 else 0.0); var r := 19.0
	draw_circle(c, r + 8, Color(0.2, 0.1, 0.08, 0.62)); ring(c, r, 8, s.rec.t / tot, Color(1, 1, 1, 0.2)); ring(c, r, 8, (s.rec.t + ok) / tot, Color("#ffd04a", 0.55 if st == "cook" else 1.0), s.rec.t / tot)
	if ov > 0: ring(c, r, 8, 1.0, Color("#d8402f", 0.6), (s.rec.t + ok) / tot)
	var k: float = s.t / tot; if st == "cook": ring(c, r, 8, k, Color("#8fd08a"))
	var a := -PI / 2 + TAU * minf(k, 1.0); draw_line(c + Vector2.from_angle(a) * (r - 8), c + Vector2.from_angle(a) * (r + 7), Color.WHITE, 4, true)
	for d in DB.DISH: if DB.DISH[d].parts == [s.rec.out]: icon(d, Rect2(c - Vector2(14, 14), Vector2(28, 28)))
	if s.rec.out == "noodles": icon("i_noodle", Rect2(c - Vector2(13, 13), Vector2(26, 26)))
	if st == "over" and fmod(g.t_all, 0.4) < 0.2: text(c + Vector2(-60, -34), "快出锅！", 22, Color("#ff7a55"), fT, 1, 120, 7)
	elif st == "good" and s.t - s.rec.t < 3.0: pass
	if s.toss == 1:
		var b := 1.0 + 0.1 * sin(g.t_all * 14); box(Rect2(c + Vector2(-50 * b, -68 - 6 * b), Vector2(100 * b, 38 * b)), Color("#f0782a"), 14, 3, Color("#fff1c4")); text(c + Vector2(-50, -44), "颠勺！" + ("" if touch else " E"), 23, Color.WHITE, fT, 1, 100)
		ring(c + Vector2(0, 0), r + 10, 4, 1.0 - s.toss_t / 2.0, Color("#ff9a3c"))
func _bubble(gr) -> void:
	var c := proj(gr.table.pos + Vector3(0, 2.95, 0)); var n: int = gr.orders.size(); var w := 58.0 * n + 12
	var low: bool = gr.pat < 0.3; if low: c.x += sin(g.t_all * 30) * 2
	draw_colored_polygon(PackedVector2Array([c + Vector2(-9, 26), c + Vector2(9, 26), c + Vector2(0, 40)]), BRN if not low else RED); box(Rect2(c - Vector2(w / 2, 36), Vector2(w, 66)), PAPER, 16, 3, BRN if not low else RED, 5)
	for i in n:
		var r := Rect2(c.x - w / 2 + 8 + i * 58, c.y - 34, 54, 50); icon(gr.orders[i].dish, r, 0.25 if gr.orders[i].done else 1.0)
		if gr.orders[i].done: draw_polyline(PackedVector2Array([r.position + Vector2(14, 26), r.position + Vector2(24, 37), r.position + Vector2(42, 14)]), GRN, 6, true)
		if gr.orders[i].who == "gourmet" and not gr.orders[i].done: text(r.position + Vector2(-2, 14), "挑剔", 14, RED, fT)
	var br := Rect2(c.x - w / 2 + 10, c.y + 16, w - 20, 8); box(br, Color("#dcc59c"), 4); box(Rect2(br.position, Vector2(maxf(6, br.size.x * gr.pat), 8)), _pc(gr.pat), 4)
func _tickets() -> void:
	var os: Array = []; for gr in g.groups: if gr.state == "wait": for i in gr.orders.size(): if not gr.orders[i].done: os.append([gr, i])
	os.sort_custom(func(a, b): return a[0].id < b[0].id)
	var x := 14.0; var mx := size.x - 90
	for q in os:
		var gr = q[0]; var o: Dictionary = gr.orders[q[1]]; var st := steps(o.dish); var w := maxf(104, 25.0 * st.size() + 16)
		if x + w > mx: text(Vector2(x + 4, 60), "……", 26, Color.WHITE, fT, 0, -1, 6); break
		var key := "%d_%d" % [gr.id, q[1]]; if not tickets.has(key): tickets[key] = {"y": -130.0}
		tickets[key].y = lerpf(tickets[key].get("y", 0.0), 0.0, 0.18); var y: float = 10 + tickets[key].y
		box(Rect2(x, y, w, 112), PAPER, 12, 3, BRN if gr.pat > 0.3 else RED, 5); box(Rect2(x + 8, y + 8, w - 16, 7), Color("#dcc59c"), 3); box(Rect2(x + 8, y + 8, maxf(5, (w - 16) * gr.pat), 7), _pc(gr.pat), 3)
		icon(o.dish, Rect2(x + w / 2 - 31, y + 15, 62, 44)); text(Vector2(x, y + 75), DB.DISH[o.dish].name, 15, INK, fT, 1, w)
		var ix := x + (w - 25.0 * st.size()) / 2
		for s in st:
			if s == "+": text(Vector2(ix + 6, y + 99), "+", 18, BRN, fT)
			else: icon("i_" + s, Rect2(ix, y + 80, 25, 25))
			ix += 25
		x += w + 8
func _bars() -> void:
	var y := size.y - 74; var tot: int = g.earned + g.tips; box(Rect2(14, y, 236, 60), PAPER, 18, 4, BRN, 6); var b := 1.0 + coin_b * 0.18; icon("i_coin", Rect2(Vector2(44, y + 30) - Vector2(20, 20) * b, Vector2(40, 40) * b))
	text(Vector2(72, y + 32), str(int(round(coin_show))), 28, Color("#b9741a"), fT); text(Vector2(140, y + 31), "目标 %d" % g.day.get("goal", 0), 17, BRN, fT); box(Rect2(72, y + 40, 164, 9), Color("#dcc59c"), 4); box(Rect2(72, y + 40, maxf(6, 164 * minf(1, coin_show / maxf(1, g.day.get("goal", 1)))), 9), GOLD if tot < g.day.get("goal", 0) else GRN, 4)
	for i in 3: var h := 1.0 + (heart_t * 0.4 * absf(sin(heart_t * 18)) if i == g.hearts else 0.0); icon("i_lantern", Rect2(Vector2(278 + i * 40, y + 30) - Vector2(19, 19) * h, Vector2(38, 38) * h), 1.0 if i < g.hearts else 0.2)
	if g.combo >= 2: var c := Vector2(410, y + 30); text(c + Vector2(0, 10), "连上 %d 道" % g.combo, 27, Color("#ffd75e"), fT, 0, -1, 9); text(c + Vector2(0, 30), "小费 ×%.2f" % g.mult(), 15, Color("#fff1d2"), fT, 0, -1, 6)
	# 夜晚进度
	if not touch:
		var w := 230.0; var r := Rect2(size.x - w - 24, y + 14, w, 30); box(r, PAPER, 14, 3, BRN, 5); var k := clampf(g.clock / maxf(1, g.day_len()), 0, 1); box(Rect2(r.position + Vector2(8, 10), Vector2(w - 16, 10)), Color("#dcc59c"), 5); box(Rect2(r.position + Vector2(8 + (w - 16) * 0.36, 10), Vector2((w - 16) * 0.3, 10)), Color("#eea06a"), 5); box(Rect2(r.position + Vector2(8, 10), Vector2(maxf(8, (w - 16) * k), 10)), Color("#7a5aa0"), 5)
		icon("i_lantern", Rect2(r.position + Vector2(8 + (w - 16) * k - 15, -2), Vector2(30, 34))); text(r.position + Vector2(0, -6), g.day.get("date", ""), 17, Color("#fff1d2"), fT, 2, w, 6)
	if g.spawn_i > 0 and g.spawn_i < g.schedule.size():
		var f: float = float(g.spawn_i) / g.schedule.size(); if f > 0.4 and not tickets.has("rush"): tickets["rush"] = {"y": 0.0}; say("饭点到了")
func _guide() -> void:
	var p: Dictionary = g.plan.next(1)
	if p.tip == "": return
	var w := fT.get_string_size(p.tip, 0, -1, 25).x + 56; var r := Rect2(size.x / 2 - w / 2, size.y - 78, w, 52); box(r, Color("#2f1c22", 0.88), 18, 3, GOLD); text(r.position + Vector2(0, 35), p.tip, 25, Color("#ffe9b8"), fT, 1, w)
	if p.t != null: var c := proj(g._tpos(p.t) + Vector3(0, 1.7, 0)) + Vector2(0, sin(g.t_all * 7) * 7 - 14); draw_colored_polygon(PackedVector2Array([c + Vector2(-19, -22), c + Vector2(19, -22), c + Vector2(0, 8)]), Color("#4a2018")); draw_colored_polygon(PackedVector2Array([c + Vector2(-14, -19), c + Vector2(14, -19), c + Vector2(0, 3)]), GOLD)
func _touch() -> void:
	var o := stick_o if stick_id >= 0 else Vector2(130, size.y - 180); draw_circle(o, 66, Color(1, 0.95, 0.85, 0.16)); draw_arc(o, 66, 0, TAU, 40, Color(1, 0.95, 0.85, 0.5), 3, true); draw_circle(o + ((stick_p - stick_o).limit_length(58) if stick_id >= 0 else Vector2.ZERO), 28, Color(1, 0.95, 0.85, 0.65))
	for k in _tpts():
		var q: Array = _tpts()[k]
		if k == "pause": draw_circle(q[0], 22, Color(PAPER, 0.9)); draw_rect(Rect2(q[0].x - 8, q[0].y - 9, 5, 18), BRN); draw_rect(Rect2(q[0].x + 3, q[0].y - 9, 5, 18), BRN); continue
		draw_circle(q[0], q[1], Color({"use": RED, "work": Color("#e08a2e"), "dash": Color("#5a86a8")}[k], 0.82)); draw_arc(q[0], q[1], 0, TAU, 40, Color(1, 0.95, 0.85, 0.8), 3, true); text(q[0] + Vector2(-60, 9), {"use": "拿放", "work": "干活", "dash": "快走"}[k], 24 if k != "dash" else 19, Color.WHITE, fT, 1, 120)
