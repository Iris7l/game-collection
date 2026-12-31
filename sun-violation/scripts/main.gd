extends Node
# 流程与界面
const INK := Color("120a18")
const CREAM := Color("fff4d8")
const ORG := Color("ff7a2a")
const TEAL := Color("26d0c0")
const YEL := Color("ffd21f")
var game: Game
var ui: CanvasLayer
var hud: Hud
var root: Control
var state := "title"
var touch := false
var mode := "story"
var tq: Array = []
var tblock := false
var th := 0.0
var hint_box: Control
var hinted := {}
var hint_t := 0.0
var rerolls := 0
var after_comic: Callable
var bg_t := 0.0
var fingers := {}
var new_st: Array = []
var bot_log := {}
var spin: Node3D

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for a in {"left": [KEY_A, KEY_LEFT], "right": [KEY_D, KEY_RIGHT], "up": [KEY_W, KEY_UP], "down": [KEY_S, KEY_DOWN], "focus": [KEY_SHIFT, KEY_J], "dead": [KEY_SPACE, KEY_X, KEY_K], "pause": [KEY_ESCAPE, KEY_P], "ok": [KEY_ENTER, KEY_SPACE, KEY_Z]}.keys():
		InputMap.add_action(a, 0.25)
		for k in {"left": [KEY_A, KEY_LEFT], "right": [KEY_D, KEY_RIGHT], "up": [KEY_W, KEY_UP], "down": [KEY_S, KEY_DOWN], "focus": [KEY_SHIFT, KEY_J], "dead": [KEY_SPACE, KEY_X, KEY_K], "pause": [KEY_ESCAPE, KEY_P], "ok": [KEY_ENTER, KEY_SPACE, KEY_Z]}[a]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(a, e)
	for b in [["focus", JOY_BUTTON_LEFT_SHOULDER], ["focus", JOY_BUTTON_RIGHT_SHOULDER], ["dead", JOY_BUTTON_A], ["dead", JOY_BUTTON_X], ["pause", JOY_BUTTON_START], ["ok", JOY_BUTTON_A], ["left", JOY_BUTTON_DPAD_LEFT], ["right", JOY_BUTTON_DPAD_RIGHT], ["up", JOY_BUTTON_DPAD_UP], ["down", JOY_BUTTON_DPAD_DOWN]]:
		var e := InputEventJoypadButton.new(); e.button_index = b[1]; InputMap.action_add_event(b[0], e)
	for b in [["left", 0, -1.0], ["right", 0, 1.0], ["up", 1, -1.0], ["down", 1, 1.0]]:
		var e := InputEventJoypadMotion.new(); e.axis = b[1]; e.axis_value = b[2]; InputMap.action_add_event(b[0], e)
	touch = DisplayServer.is_touchscreen_available() and (OS.has_feature("web_android") or OS.has_feature("web_ios") or OS.has_feature("mobile"))
	if G.args.has("touch"): touch = true
	ui = CanvasLayer.new(); add_child(ui); hud = Hud.new(); hud.main = self; hud.visible = false; ui.add_child(hud)
	if G.save.full and not OS.has_feature("web"): DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	if G.args.has("diff"): G.save.diff = int(G.args.diff)
	if G.args.has("up"): for u in D.UPS: G.save.up[u[0]] = mini(int(G.args.up), u[4].size())
	if G.args.has("autorun"): start(G.args.get("mode", "story"), G.args.get("pilot", "moxie"))
	elif G.args.has("screen"): call(G.args.screen)
	else: title()
	if G.args.has("mods"): for m in G.args.mods.split(","): game.add_mod(m)
	if G.args.has("power"): game.power = int(G.args.power)

# ---------- 组件 ----------
func clear() -> void:
	if root: root.queue_free()
	root = Control.new(); root.set_anchors_preset(Control.PRESET_FULL_RECT); ui.add_child(root)
func sb(c: Color, bw := 4, rad := 10, pad := 14, bc := INK) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = c; s.set_border_width_all(bw); s.border_color = bc; s.set_corner_radius_all(rad); s.content_margin_left = pad; s.content_margin_right = pad; s.content_margin_top = pad * 0.5; s.content_margin_bottom = pad * 0.5; s.anti_aliasing = true; return s
func btn(t: String, cb: Callable, sz := 28, c := CREAM, w := 0.0) -> Button:
	var b := Button.new(); b.text = t; b.add_theme_font_override("font", G.f_head); b.add_theme_font_size_override("font_size", sz)
	var n := sb(c); n.shadow_color = Color(INK, 0.55); n.shadow_size = 1; n.shadow_offset = Vector2(4, 5); var h := sb(YEL if c != YEL else Color("ffe67a")); h.shadow_color = Color(INK, 0.55); h.shadow_size = 1; h.shadow_offset = Vector2(5, 7); var d := sb(c.darkened(0.45))
	b.add_theme_stylebox_override("normal", n); b.add_theme_stylebox_override("hover", h); b.add_theme_stylebox_override("focus", sb(Color(0, 0, 0, 0), 5, 10, 14, ORG if c != ORG else YEL)); b.add_theme_stylebox_override("pressed", sb(ORG)); b.add_theme_stylebox_override("disabled", d)
	for k in ["font_color", "font_hover_color", "font_focus_color", "font_pressed_color"]: b.add_theme_color_override(k, INK)
	b.add_theme_color_override("font_disabled_color", Color(INK, 0.6)); if w > 0: b.custom_minimum_size.x = w
	b.pressed.connect(func(): G.sfx("ok", -8); cb.call()); b.mouse_entered.connect(func(): if not b.disabled: G.sfx("ui", -16))
	b.focus_entered.connect(func(): G.sfx("ui", -16)); return b
func lab(t: String, sz := 22, c := INK, f: Font = null, ol := 0) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_override("font", f if f else G.f_head); l.add_theme_font_size_override("font_size", sz); l.add_theme_color_override("font_color", c)
	if ol: l.add_theme_constant_override("outline_size", ol); l.add_theme_color_override("font_outline_color", INK)
	return l
func para(t: String, sz := 18, c := INK, w := 200.0) -> Label:
	var l := lab(G.wrap(t, G.f_body, sz, w), sz, c, G.f_body); l.custom_minimum_size.x = w; return l
func pan(c := CREAM, pad := 18) -> PanelContainer:
	var p := PanelContainer.new(); var s := sb(c, 5, 14, pad); s.content_margin_top = pad; s.content_margin_bottom = pad; s.shadow_color = Color(INK, 0.5); s.shadow_size = 1; s.shadow_offset = Vector2(6, 8); p.add_theme_stylebox_override("panel", s); return p
func vb(s := 10) -> VBoxContainer: var v := VBoxContainer.new(); v.add_theme_constant_override("separation", s); return v
func hb(s := 10) -> HBoxContainer: var v := HBoxContainer.new(); v.add_theme_constant_override("separation", s); return v
func img(t: Texture2D, w: float, h: float) -> TextureRect:
	var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; r.custom_minimum_size = Vector2(w, h); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; return r
func cover(n: String, dim := 0.0) -> TextureRect:
	var r := TextureRect.new(); r.texture = G.t(n); r.set_anchors_preset(Control.PRESET_FULL_RECT); r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; r.modulate = Color(1 - dim, 1 - dim, 1 - dim); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; root.add_child(r); return r
func center() -> CenterContainer: var c := CenterContainer.new(); c.set_anchors_preset(Control.PRESET_FULL_RECT); root.add_child(c); return c
func foc(b: Control) -> void: if not touch: b.grab_focus.call_deferred()
func shade(a := 0.6) -> void: var c := ColorRect.new(); c.color = Color(INK, a); c.set_anchors_preset(Control.PRESET_FULL_RECT); root.add_child(c)

# ---------- 标题 ----------
func title() -> void:
	state = "title"; hud.visible = false; end_game(); clear(); cover("keyart"); G.layer = 1.0; G.music("menu")
	var g1 := TextureRect.new(); var gr := GradientTexture2D.new(); gr.gradient = Gradient.new(); gr.gradient.colors = PackedColorArray([Color(INK, 0.86), Color(INK, 0.0)]); gr.fill_to = Vector2(1, 0); g1.texture = gr; g1.anchor_bottom = 1; g1.offset_right = 760; g1.mouse_filter = Control.MOUSE_FILTER_IGNORE; root.add_child(g1)
	var L := Logo.new(); L.position = Vector2(52, 40); root.add_child(L)
	var v := vb(9); v.position = Vector2(66, 262); root.add_child(v)
	var first := btn("开始旅程" if G.save.runs else "上路", begin_story, 38, ORG, 270); v.add_child(first)
	for b in [["加时赛", func(): hangar("endless")], ["头目连战", func(): hangar("rush")], ["每日路线", func(): hangar("daily")]]: v.add_child(btn(b[0], b[1], 26, CREAM, 230))
	var h := hb(9); v.add_child(h)
	for b in [["贴纸册", stickers], ["设置", settings.bind("title")], ["名单", credits]]: h.add_child(btn(b[0], b[1], 20, TEAL))
	if not OS.has_feature("web"): h.add_child(btn("退出", func(): get_tree().quit(), 20, TEAL))
	if int(G.save.best.get("story", 0)) > 0: var l := lab("最高分  %s" % G.fmt(int(G.save.best.story)), 24, YEL, null, 8); l.position = Vector2(70, 664); root.add_child(l)
	foc(first)

func begin_story() -> void:
	if G.save.runs == 0 and not G.save.seen.has("intro"): comic(D.INTRO, intro_done)
	else: hangar("story")
func intro_done() -> void: G.save.seen["intro"] = 1; G.store(); start("story", "moxie")
func next_page(pages: Array, done: Callable, i: int) -> void:
	if i + 1 < pages.size(): comic(pages, done, i + 1)
	else: done.call()
func close_settings(back: String) -> void:
	G.store()
	if back == "pause": pause()
	else: title()
func toggle(k: String, back: String) -> void:
	G.save[k] = not G.save[k]
	if k == "full": DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if G.save.full else DisplayServer.WINDOW_MODE_WINDOWED)
	settings(back)
# ---------- 漫画 ----------
func comic(pages: Array, done: Callable, i := 0) -> void:
	state = "comic"; clear(); var bg := ColorRect.new(); bg.color = INK; bg.set_anchors_preset(Control.PRESET_FULL_RECT); root.add_child(bg)
	var r := cover(pages[i][0]); r.pivot_offset = get_viewport().get_visible_rect().size / 2; r.scale = Vector2.ONE * 1.12; r.modulate.a = 0; var tw := create_tween().set_parallel(); tw.tween_property(r, "modulate:a", 1.0, 0.35); tw.tween_property(r, "scale", Vector2.ONE * 1.06, 5.0)
	var p := pan(CREAM, 20); p.anchor_left = 0.5; p.anchor_right = 0.5; p.anchor_top = 1; p.anchor_bottom = 1; p.offset_left = -470; p.offset_right = 470; p.offset_top = -170; p.offset_bottom = -34; root.add_child(p)
	var h := hb(20); p.add_child(h); var t := para(pages[i][1], 24, INK, 790); t.size_flags_horizontal = Control.SIZE_EXPAND_FILL; t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; h.add_child(t)
	var n := btn("继续", next_page.bind(pages, done, i), 26, ORG); n.size_flags_vertical = Control.SIZE_SHRINK_END; h.add_child(n); foc(n); G.sfx("paper", -6)

# ---------- 车库 ----------
func hangar(m := "story") -> void:
	state = "hangar"; mode = m; end_game(); hud.visible = false; clear(); cover("comic_c", 0.72); G.music("menu"); G.layer = 1.0
	var mg := MarginContainer.new(); mg.set_anchors_preset(Control.PRESET_FULL_RECT); for k in ["left", "right"]: mg.add_theme_constant_override("margin_" + k, 34)
	mg.add_theme_constant_override("margin_top", 20); mg.add_theme_constant_override("margin_bottom", 22); root.add_child(mg)
	var v := vb(12); mg.add_child(v); var top := hb(16); v.add_child(top)
	top.add_child(lab({"story": "车库", "endless": "加时赛", "rush": "头目连战", "daily": "每日路线"}[m], 44, CREAM, null, 12)); var sp := Control.new(); sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL; top.add_child(sp); top.add_child(lab("废铁  %s" % G.fmt(int(G.save.scrap)), 32, YEL, null, 10))
	var row := hb(16); row.size_flags_vertical = Control.SIZE_EXPAND_FILL; v.add_child(row)
	# 驾驶员
	var p1 := pan(CREAM, 14); p1.custom_minimum_size.x = 330; row.add_child(p1); var a := vb(8); p1.add_child(a); a.add_child(lab("驾驶员", 26)); var cur: String = G.save.pilot
	var tabs := hb(8); a.add_child(tabs)
	for k in D.PILOTS:
		var own: bool = k in G.save.pilots; var b := btn("", func(): pick_pilot(k), 20, D.PILOTS[k].col if k == cur else Color("d8ccb4")); b.custom_minimum_size = Vector2(92, 92); var im := img(G.t(k), 80, 80); im.position = Vector2(6, 6); if not own: im.modulate = Color(0.15, 0.12, 0.2)
		b.add_child(im); tabs.add_child(b)
		if not own: var l := lab(str(D.PILOTS[k].cost), 22, YEL, G.f_num, 8); l.position = Vector2(26, 60); b.add_child(l)
	var d: Dictionary = D.PILOTS[cur]; a.add_child(img(G.t(cur), 300, 190)); var nm := hb(10); a.add_child(nm); nm.add_child(lab(d.name, 32)); nm.add_child(lab(d.tag, 20, Color("a04a10")))
	a.add_child(para(d.desc, 17, INK, 290))
	# 改装
	var p2 := pan(CREAM, 14); p2.size_flags_horizontal = Control.SIZE_EXPAND_FILL; row.add_child(p2); var b2 := vb(3); p2.add_child(b2); b2.add_child(lab("永久改装", 26))
	for u in D.UPS:
		var lv := G.up(u[0]); var mx: int = u[4].size(); var h := hb(10); b2.add_child(h); h.add_child(img(G.icon(u[1]), 44, 44)); var tv := vb(0); tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(tv)
		var nh := hb(8); tv.add_child(nh); nh.add_child(lab(u[2], 21)); nh.add_child(lab("●".repeat(lv) + "○".repeat(mx - lv), 15, ORG)); tv.add_child(lab(u[3], 15, Color("5a4a60"), G.f_body))
		var cost: int = 0 if lv >= mx else u[4][lv]; var b := btn("已满" if lv >= mx else G.fmt(cost), func(): buy(u[0], cost), 21, TEAL, 92); b.disabled = lv >= mx or int(G.save.scrap) < cost; h.add_child(b)
	# 罚单与难度
	var p3 := pan(CREAM, 14); p3.custom_minimum_size.x = 356; row.add_child(p3); var c := vb(4); p3.add_child(c); c.add_child(lab("难度", 26)); var dh := hb(6); c.add_child(dh)
	for i in 3: dh.add_child(btn(["兜风", "正常", "超速"][i], func(): G.save.diff = i; G.store(); hangar(mode), 21, ORG if int(G.save.diff) == i else Color("d8ccb4"), 88))
	c.add_child(para(["子弹更慢，机体更厚，适合先看看风景。", "推荐的难度。", "弹幕更密更快，废铁收益也更高。"][int(G.save.diff)], 15, Color("5a4a60"), 280)); c.add_child(lab("主动领罚单", 26)); c.add_child(para("每多领一张，废铁与分数都会增加。", 15, Color("5a4a60"), 280))
	for q in D.HEATS:
		var on := G.heat(q[0]) > 0; var b := btn(("✔" if on else "") + q[1], func(): G.save.heat[q[0]] = 0 if on else 1; G.store(); hangar(mode), 18, Color("ff8f7a") if on else Color("e6dac0")); b.tooltip_text = q[2]; b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.add_theme_stylebox_override("normal", sb(Color("ff8f7a") if on else Color("e6dac0"), 3, 8, 4))
		var hh := hb(8); b.custom_minimum_size.x = 118; hh.add_child(b); var dl := para(q[2], 13, Color("5a4a60"), 196); dl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; hh.add_child(dl); c.add_child(hh)
	var bot := hb(14); bot.alignment = BoxContainer.ALIGNMENT_END; v.add_child(bot); bot.add_child(btn("返回", title, 26, CREAM, 130)); var go := btn("出发", func(): start(mode, G.save.pilot), 34, ORG, 240); bot.add_child(go); foc(go)
func pick_pilot(k: String) -> void:
	if not k in G.save.pilots:
		if int(G.save.scrap) < D.PILOTS[k].cost: G.sfx("buzzer", -6); return
		G.save.scrap = int(G.save.scrap) - D.PILOTS[k].cost; G.save.pilots.append(k); G.sfx("level", 0)
		if G.save.pilots.size() == 3: sticker("pilots")
	G.save.pilot = k; G.store(); hangar(mode)
func buy(k: String, c: int) -> void:
	if int(G.save.scrap) < c: return
	G.save.scrap = int(G.save.scrap) - c; G.save.up[k] = G.up(k) + 1; G.sfx("cash", 0); G.store(); hangar(mode)

# ---------- 开局 ----------
func end_game() -> void:
	get_tree().paused = false
	if game: game.queue_free(); game = null; hud.g = null
	tq.clear(); hud.tline = {}; hud.bans.clear()
func start(m: String, p: String) -> void:
	end_game(); clear(); state = "play"; mode = m; new_st.clear(); game = Game.new(); game.process_mode = Node.PROCESS_MODE_PAUSABLE; add_child(game); hud.g = game; hud.visible = true; hud.show_score = 0; hud.lasthull = 99
	game.over.connect(on_over); game.pit.connect(on_pit); game.talk.connect(on_talk); game.hint.connect(on_hint); game.banner.connect(hud.add_ban); rerolls = G.up("reroll")
	var sd := randi() if not G.args.has("seed") else int(G.args.seed)
	if m == "daily": var d := Time.get_date_dict_from_system(); sd = d.year * 10000 + d.month * 100 + d.day
	game.begin(m, p, sd); G.sfx("engine", -4)
	if m == "daily": var r := RandomNumberGenerator.new(); r.seed = sd; for i in 2: game.add_mod(D.MODS[r.randi() % 32][0])

# ---------- 对白 ----------
func on_talk(lines: Array, block: bool) -> void:
	if G.args.has("notalk"): return
	tq = lines.duplicate(); tblock = block; next_line()
	if block: game.set_meta("talking", true)
func next_line() -> void:
	if tq.is_empty():
		hud.tline = {}
		if game: game.set_meta("talking", false)
		return
	var l: Array = tq.pop_front(); hud.tline = {"who": l[0], "s": l[1], "n": 0.0, "t": 0.0, "block": tblock, "h": 0.0}
func on_hint(k: String) -> void:
	if hinted.has(k): return
	if touch: k = {"move": "touch", "focus": "focus_t", "dead": "dead_t"}.get(k, k)
	hinted[k] = 1
	if hint_box: hint_box.queue_free()
	hint_box = pan(Color("2a1f3a"), 12); hint_box.add_child(lab(D.HINTS[k], 23, CREAM)); hint_box.anchor_left = 0.5; hint_box.anchor_right = 0.5; hint_box.grow_horizontal = Control.GROW_DIRECTION_BOTH; hint_box.offset_top = 128; ui.add_child(hint_box); hint_t = 7.0; G.sfx("ding", -12)

func _process(dt: float) -> void:
	if state == "play" and not get_tree().paused and not hud.tline.is_empty():
		var L: Dictionary = hud.tline; L.t += dt; var o := int(L.n); L.n = minf(L.s.length(), L.n + dt * 34)
		if int(L.n) > o and int(L.n) % 2 == 0: G.sfx("v%d" % D.WHO[L.who][2], -14, randf_range(0.9, 1.2), 55)
		if L.n >= L.s.length(): L.h += dt
		if L.h > 1.1 + L.s.length() * 0.045 or (G.bot and L.t > 0.4): next_line()
		if tblock and game: game.want_dead = false
	if hint_box:
		hint_t -= dt; hint_box.modulate.a = clampf(hint_t * 2, 0, 1)
		if hint_t <= 0 or state != "play": hint_box.queue_free(); hint_box = null
	if G.args.has("shots"): shots(dt)
	if G.bot: bot_tick(dt)

func _input(e: InputEvent) -> void:
	if state == "play" and game and not get_tree().paused:
		if e.is_action_pressed("pause"): pause(); get_viewport().set_input_as_handled(); return
		if tblock and not hud.tline.is_empty() and (e.is_action_pressed("ok") or (e is InputEventMouseButton and e.pressed)):
			if hud.tline.n < hud.tline.s.length(): hud.tline.n = hud.tline.s.length()
			else: next_line()
			get_viewport().set_input_as_handled(); return
		if e is InputEventScreenTouch:
			touch = true
			if e.pressed:
				var s := hud.size
				if e.position.distance_to(s - Vector2(78, 92)) < 74: game.want_dead = true
				else: fingers[e.index] = e.position
			else: fingers.erase(e.index)
			game.want_focus = fingers.size() >= 2
		elif e is InputEventScreenDrag and fingers.has(e.index) and fingers.keys()[0] == e.index: game.touch_d += e.relative * 17.0 / hud.size.y * float(G.save.touch)
	elif state == "pause" and e.is_action_pressed("pause"): resume(); get_viewport().set_input_as_handled()
func _notification(w: int) -> void:
	if w == NOTIFICATION_APPLICATION_FOCUS_OUT and state == "play" and game and not G.bot and not G.args.has("shots"): pause()

# ---------- 停站 ----------
func on_pit(kind: String) -> void: pit_screen(kind, roll_mods()); G.sfx("bell", -6)
func roll_mods() -> Array:
	var av := D.MODS.filter(func(m): return game.mod(m[0]) < m[4]); var k := 3 - (1 if G.heat("pick") else 0); var out := []
	# 已有配件更容易再次出现，方便成型
	while out.size() < k and av:
		var w := []; var s := 0.0
		for m in av:
			var q := 1.7 if game.mod(m[0]) > 0 else 1.0
			if m[0] == "fix" and game.hull < game.hull_max: q = 1.6
			w.append(q); s += q
		var r := game.rng.randf() * s; var i := 0
		while i < av.size() - 1 and r > w[i]: r -= w[i]; i += 1
		out.append(av[i]); av.remove_at(i)
	return out
func pit_screen(kind: String, ch: Array) -> void:
	state = "pit"; hud.bans.clear(); clear(); shade(0.62); var c := center(); var v := vb(16); v.alignment = BoxContainer.ALIGNMENT_CENTER; c.add_child(v)
	var h0 := hb(16); h0.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(h0); h0.add_child(img(G.t("dial"), 84, 96)); h0.add_child(lab("路边停站" if kind == "mid" else "下一站：" + D.STAGES[mini(4, game.stage_i + 1)].name, 48, CREAM, null, 14))
	var h := hb(22); h.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(h); var f0: Control = null
	for m in ch:
		var tc: Color = {"火力": Color("ff8a5a"), "防御": Color("6fc7ff"), "装死": Color("c39bff"), "经济": Color("ffd34a")}[m[5]]; var b := btn("", func(): game.add_mod(m[0]); G.sfx("power", -2); leave_pit(kind), 20, CREAM); b.custom_minimum_size = Vector2(270, 366); h.add_child(b)
		var cv := vb(8); cv.set_anchors_preset(Control.PRESET_FULL_RECT); cv.offset_left = 16; cv.offset_right = -16; cv.offset_top = 14; cv.offset_bottom = -12; cv.mouse_filter = Control.MOUSE_FILTER_IGNORE; b.add_child(cv)
		var tag := PanelContainer.new(); tag.add_theme_stylebox_override("panel", sb(tc, 3, 8, 10)); tag.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; tag.add_child(lab(m[5], 18)); tag.mouse_filter = Control.MOUSE_FILTER_IGNORE; cv.add_child(tag); cv.add_child(img(G.icon(m[1]), 150, 146)); var nl := lab(m[2], 29); nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; cv.add_child(nl)
		var lvl := game.mod(m[0]); var ll := lab("●".repeat(lvl + 1) + "○".repeat(m[4] - lvl - 1), 17, ORG); ll.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; cv.add_child(ll); var ds := para(m[3], 17, INK, 230); ds.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; cv.add_child(ds)
		b.pivot_offset = Vector2(135, 183); b.scale = Vector2(0.6, 0.6); b.modulate.a = 0; var tw := create_tween().set_parallel(); var i := h.get_child_count(); tw.tween_property(b, "scale", Vector2.ONE, 0.32).set_delay(i * 0.07).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(b, "modulate:a", 1.0, 0.15).set_delay(i * 0.07)
		if f0 == null: f0 = b
	var h2 := hb(14); h2.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(h2)
	if rerolls > 0: h2.add_child(btn("换一批（剩余 %d 次）" % rerolls, func(): rerolls -= 1; pit_screen(kind, roll_mods()), 22, TEAL))
	h2.add_child(btn("不装配件，换三十个废铁", func(): game.scrap += 30; G.sfx("cash", -2); leave_pit(kind), 22, CREAM)); if f0: foc(f0)
func leave_pit(kind: String) -> void: clear(); state = "play"; G.sfx("engine", -6, 1.1); game.pit_done(kind)

# ---------- 暂停与设置 ----------
func pause() -> void:
	state = "pause"; get_tree().paused = true; clear(); shade(0.6); var c := center(); var p := pan(); c.add_child(p); var v := vb(12); p.add_child(v); v.add_child(lab("临时停车", 42)); var r := btn("继续", resume, 28, ORG, 280); v.add_child(r); v.add_child(btn("设置", settings.bind("pause"), 24)); v.add_child(btn("重新开始", func(): start(mode, game.pilot), 24)); v.add_child(btn("放弃这趟", func(): get_tree().paused = false; on_over(false), 24)); foc(r)
func resume() -> void: get_tree().paused = false; clear(); state = "play"; fingers.clear()
func settings(back := "title") -> void:
	clear(); if back == "title": state = "menu"; cover("keyart", 0.6)
	else: shade(0.6)
	var c := center(); var p := pan(); c.add_child(p); var v := vb(12); v.custom_minimum_size.x = 620; p.add_child(v); v.add_child(lab("设置", 42))
	for s in [["vol_m", "音乐音量", 0.0, 1.0], ["vol_s", "音效音量", 0.0, 1.0], ["shake", "画面震动", 0.0, 1.5], ["touch", "触屏灵敏度", 0.6, 2.4]]:
		var h := hb(16); v.add_child(h); var l := lab(s[1], 24); l.custom_minimum_size.x = 220; h.add_child(l); var q := HSlider.new(); q.min_value = s[2]; q.max_value = s[3]; q.step = 0.05; q.value = G.save[s[0]]; q.custom_minimum_size = Vector2(340, 34); q.add_theme_stylebox_override("slider", sb(Color("b8a98c"), 3, 6, 14)); q.add_theme_stylebox_override("grabber_area", sb(ORG, 3, 6, 14)); q.add_theme_stylebox_override("grabber_area_highlight", sb(ORG, 3, 6, 14)); q.value_changed.connect(func(x): G.save[s[0]] = x; G.sfx("ui", -10)); h.add_child(q)
	for s in [["auto_dead", "中弹时自动装死（胆量足够时）"], ["hitbox", "始终显示判定点"], ["flash", "闪电闪光"], ["full", "全屏"]]:
		var h := hb(16); v.add_child(h); var l := lab(s[1], 24); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(l); var b := btn("开" if G.save[s[0]] else "关", func(): pass, 22, TEAL if G.save[s[0]] else Color("d8ccb4"), 90)
		b.pressed.connect(toggle.bind(s[0], back)); h.add_child(b)
	var b := btn("完成", close_settings.bind(back), 28, ORG); v.add_child(b); foc(b)

# ---------- 贴纸册与名单 ----------
func stickers() -> void:
	state = "menu"; clear(); cover("keyart", 0.65); var c := center(); var p := pan(); c.add_child(p); var v := vb(12); p.add_child(v); v.add_child(lab("贴纸册", 42)); var gr := GridContainer.new(); gr.columns = 6; gr.add_theme_constant_override("h_separation", 12); gr.add_theme_constant_override("v_separation", 10); v.add_child(gr)
	for s in D.STICKERS:
		var has: bool = s[0] in G.save.stickers; var q := vb(2); q.custom_minimum_size = Vector2(172, 0); var i := img(G.icon(s[1]), 84, 84); if not has: i.modulate = Color(0.1, 0.08, 0.14, 0.35)
		q.add_child(i); var l := lab(s[2], 20, INK if has else Color(INK, 0.5)); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; q.add_child(l); var d := para(s[3], 13, Color("5a4a60"), 168); d.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; q.add_child(d); gr.add_child(q)
	var b := btn("返回", title, 26, ORG); v.add_child(b); foc(b)
func credits() -> void:
	state = "menu"; clear(); cover("keyart", 0.65); var c := center(); var p := pan(); c.add_child(p); var v := vb(10); p.add_child(v); v.add_child(lab("名单与授权", 42)); var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(900, 430); v.add_child(sc); var f := FileAccess.open("res://CREDITS.txt", FileAccess.READ); sc.add_child(para(f.get_as_text() if f else "", 15, INK, 870)); var b := btn("返回", title, 26, ORG); v.add_child(b); foc(b)
func sticker(k: String) -> void:
	if not k in G.save.stickers: G.save.stickers.append(k); new_st.append(k)

# ---------- 结算 ----------
func on_over(win: bool) -> void:
	var g := game; var s := g.st
	if G.bot: bot_done(win); return
	var heat := 0; for h in D.HEATS: heat += G.heat(h[0])
	var bonus: float = (1.0 + 0.12 * G.up("loot")) * (1.0 + 0.15 * heat) * [0.8, 1.0, 1.35][int(G.save.diff)]; var got := int((g.scrap * 1.3 + 30 + s.bosses.size() * 40) * bonus); var fs := int(g.score * (1.0 + 0.1 * heat))
	G.save.scrap = int(G.save.scrap) + got; G.save.runs = int(G.save.runs) + 1; G.save.kills = int(G.save.kills) + s.kills; if win: G.save.wins = int(G.save.wins) + 1; G.save.cleared = maxi(int(G.save.cleared), 1)
	if not win: sticker("first")
	for b in s.bosses: sticker(b)
	if g.has_meta("nohit"): sticker("nohit")
	for q in [["graze", s.graze >= 1000], ["od", s.od >= 3], ["save", s.saves > 0], ["shat", s.best_shat >= 80], ["mods", s.mods >= 10], ["heat", win and heat >= 3 and g.mode == "story"], ["end", g.round_n >= 10], ["rich", got >= 1500]]: if q[1]: sticker(q[0])
	var best := int(G.save.best.get(g.mode, 0)); var rec := fs > best; if rec: G.save.best[g.mode] = fs
	G.store()
	if win and g.mode == "story": G.music("menu"); G.layer = 1; hud.visible = false; comic(D.ENDING, func(): result(true, fs, got, rec, s, g))
	else: result(win, fs, got, rec, s, g)
func result(win: bool, fs: int, got: int, rec: bool, s: Dictionary, g: Game) -> void:
	state = "result"; hud.visible = false; hud.tline = {}; clear()
	if win: cover("keyart", 0.55)
	else: shade(0.72)
	var row := hb(26); var c := center(); c.add_child(row); row.add_child(img(G.t("moxie" if win else "moxie_dead") if g.pilot == "moxie" else G.t(g.pilot), 340, 400)); var p := pan(); row.add_child(p); var v := vb(8); v.custom_minimum_size.x = 560; p.add_child(v)
	v.add_child(lab("旅程完成" if win else "牌照作废", 50, Color("c23a10"))); v.add_child(para("太阳重新动起来了。" if win else D.LAST[randi() % D.LAST.size()], 20, Color("5a4a60"), 540))
	var h := hb(14); v.add_child(h); h.add_child(lab(G.fmt(fs), 54, INK, G.f_num)); if rec: h.add_child(lab("新纪录", 28, ORG))
	var gr := GridContainer.new(); gr.columns = 4; gr.add_theme_constant_override("h_separation", 18); v.add_child(gr); var m := int(s.time) / 60
	for q in [["击毁", G.fmt(s.kills)], ["擦弹", G.fmt(s.graze)], ["最高连击", str(s.chain)], ["粉碎子弹", G.fmt(s.shat)], ["装死", str(s.deads)], ["死里逃生", str(s.saves)], ["用时", "%d:%02d" % [m, int(s.time) % 60]], ["到达", "第 %d 轮" % g.round_n if g.mode == "endless" else D.STAGES[g.stage_i].name]]: gr.add_child(lab(q[0], 19, Color("7a6a80"))); gr.add_child(lab(q[1], 22))
	var h3 := hb(10); v.add_child(h3); h3.add_child(lab("带回废铁", 24)); h3.add_child(lab("+" + G.fmt(got), 34, Color("b87a00"), G.f_num)); h3.add_child(lab("现有 %s" % G.fmt(int(G.save.scrap)), 18, Color("7a6a80")))
	if new_st:
		var hs := hb(8); v.add_child(hs); hs.add_child(lab("获得贴纸", 20)); 
		for k in new_st: for z in D.STICKERS: if z[0] == k and hs.get_child_count() < 8: var i := img(G.icon(z[1]), 54, 54); i.tooltip_text = z[2]; hs.add_child(i)
	var h2 := hb(12); v.add_child(h2); var b := btn("再来一趟", func(): start(g.mode, G.save.pilot), 30, ORG, 220); h2.add_child(b); h2.add_child(btn("车库", func(): hangar(mode), 26, TEAL, 120)); h2.add_child(btn("标题", title, 26, CREAM, 110)); foc(b); G.sfx("cash", -2)

# ---------- 测试工具 ----------
var bt := 0.0
var shot_i := 0
var shot_t := 0.0
func bot_tick(dt: float) -> void:
	if game == null: return
	if state == "pit":
		var ch := roll_mods(); game.add_mod(ch[0][0]); leave_pit("stage" if game.plan[game.step_i - 1][0] == "next" else "mid")
	var k := "%d:%s" % [game.stage_i, game.plan[maxi(0, game.step_i - 1)]]
	if is_instance_valid(game.boss) and not game.boss.gone: k += " p%d" % game.boss.ph_i
	if not bot_log.has(k): bot_log[k] = [game.st.time, game.st.hits, game.st.deads, game.bul.n, 0.0]
	bot_log[k][3] = maxi(bot_log[k][3], game.bul.n)
	if game.st.time > 1800: bot_done(false)
func bot_done(win: bool) -> void:
	var g := game; print("RESULT win=%s stage=%d t=%.0f hits=%d deads=%d saves=%d graze=%d kills=%d scrap=%d score=%d od=%d shat=%d power=%d mods=%s" % [win, g.stage_i + 1, g.st.time, g.st.hits, g.st.deads, g.st.saves, g.st.graze, g.st.kills, g.scrap, g.score, g.st.od, g.st.shat, g.power, g.mods])
	var ks := bot_log.keys()
	if G.args.has("log"):
		for i in ks.size(): var a: Array = bot_log[ks[i]]; var b: Array = bot_log[ks[i + 1]] if i + 1 < ks.size() else [g.st.time, g.st.hits, g.st.deads]; print("  %2d %-30s %5.1fs hits %d deads %d maxbul %d" % [i, ks[i], b[0] - a[0], b[1] - a[1], b[2] - a[2], a[3]])
	get_tree().quit()
func shots(dt: float) -> void:
	# 截图脚本：等待期间不渲染以省时间，必须配合 --fixed-fps 60；若以后加入 GPU 粒子需移除此开关
	shot_t += dt; var ts: PackedStringArray = str(G.args.shots).split(",")
	if shot_i >= ts.size(): return
	var left := float(ts[shot_i]) - shot_t; RenderingServer.render_loop_enabled = left < 0.1
	if left <= 0.0:
		shot_i += 1; var i := shot_i; await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("%s_%d.png" % [G.args.get("out", "/tmp/shot"), i]); print("shot ", i, " bul ", game.bul.n if game else 0, " foes ", game.foes.size() if game else 0)
		if i >= ts.size(): get_tree().quit()
func t_comic() -> void: comic(D.INTRO, title, 1)
func t_pit() -> void: G.save.runs = 1; G.args["mods"] = "twin"; start("story", "moxie"); rerolls = 2; game.running = false; pit_screen("mid", roll_mods())
func t_over() -> void: start("story", "moxie"); game.score = 184220; game.scrap = 212; game.st.kills = 143; game.st.graze = 320; game.st.saves = 2; game.st.time = 288.0; game.st.bosses = ["hank"]; on_over(false)
func t_set() -> void: settings("title")
func t_talk() -> void: start("story", "moxie"); game.plan = [["title"]]; on_talk(D.TALK["hank0"], true)
func t_talk2() -> void: start("story", "moxie"); game.plan = [["title"]]; on_talk([D.TALK["dolores0"][1]], true)
