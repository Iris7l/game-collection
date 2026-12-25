class_name Alchemy extends Control
# 炼丹：以火候追随药性
var main: Main; var sel := ""; var on := false; var heat := .3; var hv := 0.0; var zone := .4; var tz := .4; var t := 0.0; var good := 0.0; var T := 11.0; var right: Control; var g: Control; var msg: Label; var btn_: Button; var zt := 0.0; var zw := .13; var left: VBoxContainer
func _ready() -> void:
	UI.full(self); var d := ColorRect.new(); d.color = Color(.06, .05, .05, .62); UI.full(d); add_child(d); var p := UI.panel("panel", 44); p.set_anchors_preset(Control.PRESET_CENTER); p.grow_horizontal = 2; p.grow_vertical = 2; p.custom_minimum_size = Vector2(1180, 660); add_child(p); var h := UI.hb(50); p.add_child(h); left = UI.vb(6); left.custom_minimum_size.x = 500; h.add_child(left); right = UI.vb(12); right.custom_minimum_size.x = 540; h.add_child(right); zw = .19 if Game.has_t("t_alch") else .13; _list()
	right.add_child(UI.label("火候", 40, UI.INK, true)); right.add_child(UI.label("按住添火，松开降温，让指针一直停在药性所在的那一段。药性会不断变化，守得越久，成丹越好。", 21, UI.DIM, false, 540)); g = Control.new(); g.custom_minimum_size = Vector2(540, 230); g.draw.connect(_draw_g); right.add_child(g); msg = UI.label("", 25, UI.RED, true); right.add_child(msg); btn_ = UI.btn("开炉", start, 34, 220, true); btn_.size_flags_horizontal = 4; right.add_child(btn_)
func _list() -> void:
	for c in left.get_children(): c.queue_free()
	left.add_child(UI.label("丹方", 40, UI.INK, true))
	for k in Data.PILLS:
		var P: Dictionary = Data.PILLS[k]; var cs := "　".join(P.c.keys().map(func(q): return "%s %d 份（有 %d）" % [Data.HERBS[q], P.c[q], Game.S.herbs[q]])); var ok: bool = P.c.keys().all(func(q): return Game.S.herbs[q] >= P.c[q]); var b := UI.btn(P.n + "　现有 %d" % Game.S.pills[k], func(): if not on: sel = k; msg.text = "已选%s。%s" % [P.n, P.d], 25, 480); b.alignment = 0; b.disabled = not ok; left.add_child(b); left.add_child(UI.label("　" + cs, 18, UI.DIM if ok else Color(.6, .3, .25)))
		if ok and sel == "": sel = k
	var lv := UI.btn("熄火离开", _leave, 25, 180); lv.alignment = 0; lv.size_flags_horizontal = 0; left.add_child(lv); await get_tree().process_frame; if is_inside_tree(): UI.first(left)
func _leave() -> void:
	if not on: Game.save(); queue_free()
func start() -> void:
	if on or sel == "": return
	var P: Dictionary = Data.PILLS[sel]
	if not P.c.keys().all(func(q): return Game.S.herbs[q] >= P.c[q]): msg.text = "药材不足。"; return
	for q in P.c: Game.S.herbs[q] -= P.c[q]
	on = true; t = T; good = 0; heat = .3; hv = 0; zone = .4; Snd.play("fire", -10); msg.text = "炉火已起。"; btn_.release_focus()
func _process(dt: float) -> void:
	if on:
		t -= dt; zt -= dt; if zt <= 0: zt = randf_range(1.1, 2.0); tz = randf_range(.15, .86)
		zone = move_toward(zone, tz, dt * .34); var press_ := Input.is_action_pressed("atk") or Input.is_action_pressed("dash") or Input.is_action_pressed("use"); hv += (1.55 if press_ else -1.35) * dt; hv *= pow(.18, dt); heat = clampf(heat + hv * dt, 0, 1); if heat in [0.0, 1.0]: hv = 0
		if absf(heat - zone) < zw: good += dt
		if t <= 0: finish()
	g.queue_redraw()
func finish() -> void:
	on = false; var q := good / T; var n := 3 if q > .72 else (2 if q > .45 else (1 if q > .18 else 0)); if n and Game.has_t("t_alch"): n += 1
	Game.S.pills[sel] += n; Snd.play("levelup" if n >= 3 else ("gain" if n else "deny")); msg.text = ["炉中只剩下一捧焦灰。", "勉强成丹，得%s一枚。", "药香清正，得%s两枚。", "丹成上品，得%s三枚。", "满炉皆成，得%s四枚。"][n]; if n: msg.text = msg.text % Data.PILLS[sel].n
	sel = "" if n else sel; Game.save(); _list()
func _draw_g() -> void:
	var W := 540.0; var y := 90.0; var br := UI.tex("brush"); g.draw_texture_rect(br, Rect2(0, y, W, 50), false, Color(.2, .2, .22, .5)); g.draw_rect(Rect2((zone - zw) * W, y - 4, zw * 2 * W, 58), Color(.80, .36, .16, .55)); g.draw_rect(Rect2((zone - zw) * W, y - 4, zw * 2 * W, 58), Color(.5, .15, .1), false, 2); var x := heat * W; g.draw_colored_polygon(PackedVector2Array([Vector2(x - 13, y - 30), Vector2(x + 13, y - 30), Vector2(x, y - 4)]), Color(.1, .1, .12)); g.draw_line(Vector2(x, y - 6), Vector2(x, y + 56), Color(.1, .1, .12), 4)
	g.draw_string(UI.fb, Vector2(0, y + 84), "寒", 0, -1, 24, Color(.25, .45, .62)); g.draw_string(UI.fb, Vector2(W - 26, y + 84), "炎", 0, -1, 24, Color(.70, .25, .14)); g.draw_texture_rect(br, Rect2(0, y + 105, W, 14), false, Color(.2, .2, .22, .35)); g.draw_texture_rect_region(br, Rect2(0, y + 105, W * good / T, 14), Rect2(0, 0, 512 * good / T, 96), UI.GOLD)
	if on: g.draw_string(UI.ft, Vector2(W / 2 - 40, 40), "%.1f" % maxf(0, t), 0, -1, 34, UI.INK)
