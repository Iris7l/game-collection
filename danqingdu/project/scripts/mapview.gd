class_name MapView extends Control
var main: Main; var sel := 0; var pan: PanelContainer; var body: VBoxContainer
static func unlocked(i: int) -> bool: return i == 0 or Data.REGIONS[i - 1].id in Game.S.yin or (i == 4 and Game.S.yin.size() >= 4) or Game.flag("done")
static func E_of(i: int) -> float: return Data.REGIONS[i].E + 4.0 * Game.S.get("ng", 0)
func _ready() -> void:
	UI.full(self); var bg := UI.tr_(UI.img("map"), Vector2.ZERO, Color.WHITE, TextureRect.STRETCH_SCALE); UI.full(bg); add_child(bg); Snd.play("paper", -8)
	for i in 5:
		var r: Dictionary = Data.REGIONS[i]; var ok := unlocked(i); var b := Button.new(); b.flat = true; b.custom_minimum_size = Vector2(170, 120); b.anchor_left = r.pos.x; b.anchor_right = r.pos.x; b.anchor_top = r.pos.y; b.anchor_bottom = r.pos.y; b.offset_left = -85; b.offset_top = -60; b.offset_right = 85; b.offset_bottom = 60; b.disabled = not ok; add_child(b)
		var done: bool = r.id in Game.S.yin; var s := UI.seal("封" if not ok else ("定" if done else "寻"), UI.RED if ok and not done else (Color(.25, .45, .35) if done else Color(.3, .3, .32)), 62, "seal"); s.position = Vector2(54, 0); b.add_child(s); var l := UI.label(r.n if ok else "？？？", 30, UI.INK, true, 0, 1); l.custom_minimum_size.x = 170; l.add_theme_constant_override("outline_size", 14); l.add_theme_color_override("font_outline_color", Color(.96, .93, .86, .96)); l.position = Vector2(0, 68); b.add_child(l)
		b.mouse_entered.connect(func(): b.grab_focus()); b.focus_entered.connect(func(): show_(i); s.pivot_offset = Vector2(31, 31); s.create_tween().tween_property(s, "scale", Vector2.ONE * 1.22, .12)); b.focus_exited.connect(func(): s.create_tween().tween_property(s, "scale", Vector2.ONE, .12)); b.pressed.connect(func(): go(i))
		if ok: sel = i; if not done: b.call_deferred("grab_focus")
	pan = UI.panel("panel", 34); pan.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT); pan.grow_horizontal = 0; pan.grow_vertical = 0; pan.offset_right = -36; pan.offset_left = -36; pan.offset_top = -30; pan.offset_bottom = -30; pan.custom_minimum_size = Vector2(500, 0); pan.mouse_filter = 2; add_child(pan); body = UI.vb(8); pan.add_child(body)
	var bk := UI.btn("返回山门", queue_free, 26, 170); bk.set_anchors_preset(Control.PRESET_BOTTOM_LEFT); bk.position = Vector2(40, -90); add_child(bk); show_(sel)
func show_(i: int) -> void:
	sel = i; for c in body.get_children(): body.remove_child(c); c.queue_free()
	var r: Dictionary = Data.REGIONS[i]; var E := E_of(i); body.add_child(UI.label(r.n, 44, UI.INK, true)); body.add_child(UI.label(r.d, 21, UI.INK, false, 430)); body.add_child(UI.line(430)); var gap = E - Game.S.L; body.add_child(UI.label("相当于%s　%s" % [Data.realm_name(mini(14, int(E))), "游刃有余" if gap < -1 else ("旗鼓相当" if gap < 1 else ("凶险" if gap < 3 else "九死一生"))], 21, UI.RED if gap >= 1 else Color(.24, .42, .34))); body.add_child(UI.label("途中约需四年　回元丹 %d 枚" % Game.S.pills.huiyuan, 20, UI.DIM)); body.add_child(UI.label("点选地名，即刻启程", 20, UI.DIM)); await get_tree().process_frame; pan.reset_size(); await get_tree().process_frame; pan.reset_size()
func go(i: int) -> void:
	if not unlocked(i): return
	if i != sel: show_(i); return
	if Game.left() < 5 and await main.choose("寿元将尽", "你余下的寿元不足五年，这一趟未必能活着回来。", [["仍要下山"], ["再想一想"]]) == 1: return
	queue_free(); main.start_run(i)
func _unhandled_input(e: InputEvent) -> void: if e.is_action_pressed("pause"): get_viewport().set_input_as_handled(); queue_free()
