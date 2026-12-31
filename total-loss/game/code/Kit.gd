class_name Kit
# 界面零件：漫画格子、歪斜按钮、标题字
static var bang: Font = load("res://fonts/bangers.woff2"); static var bungee: Font = load("res://fonts/bungee.woff2"); static var smile: Font = load("res://fonts/smiley.ttf"); static var noto: Font = load("res://fonts/noto.otf")
const INK := Color("150a2c"); const PAPER := Color("fbf7ea"); const YEL := Color("ffcb1f"); const PINK := Color("ff3fa4"); const CYAN := Color("35e0f0"); const RED := Color("f23547"); const DIM := Color("8a7fb0")
static var snd: Callable = func(_a): pass
static func label(t: String, size := 24, c := PAPER, f: Font = null, out := 0) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_override("font", f if f else noto); l.add_theme_font_size_override("font_size", size); l.add_theme_color_override("font_color", c)
	if out > 0: l.add_theme_constant_override("outline_size", out); l.add_theme_color_override("font_outline_color", INK)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE; return l
static func para(t: String, size := 22, c := INK, w := 500.) -> Label:
	var l := label(t, size, c); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = w; l.size.x = w; l.add_theme_constant_override("line_spacing", 7); return l
class Btn extends Button:
	var skew := 10.; var fill := Kit.PAPER; var hot := Kit.YEL; var fs := 28; var k := 0.; var left := true; var sub := ""; var badge := ""; var locked := false
	func _init(t := "", w := 300., h := 58., f := 28):
		text = t; custom_minimum_size = Vector2(w, h); size = Vector2(w, h); fs = f; flat = true; focus_mode = Control.FOCUS_ALL
		for s in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]: add_theme_stylebox_override(s, StyleBoxEmpty.new())
		for s in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_disabled_color", "font_hover_pressed_color"]: add_theme_color_override(s, Color(0, 0, 0, 0))
		mouse_entered.connect(func(): if not disabled: grab_focus()); focus_entered.connect(func(): Kit.snd.call("ui_move")); pressed.connect(func(): Kit.snd.call("ui_ok"))
	func _process(d): var t := 1. if has_focus() and not disabled else 0.; if absf(k - t) > .004: k = lerpf(k, t, 1. - exp(-d * 22.)); queue_redraw()
	func _draw():
		var o := Vector2(10. * k, 0); var r := func(off: Vector2, g: float) -> PackedVector2Array: return PackedVector2Array([Vector2(skew - g, -g) + off, Vector2(size.x + skew + g, -g) + off, Vector2(size.x - skew + g, size.y + g) + off, Vector2(-skew - g, size.y + g) + off])
		draw_colored_polygon(r.call(o + Vector2(5, 6), 2.), Color(Kit.INK, .75)); draw_colored_polygon(r.call(o, 3.), Kit.INK); draw_colored_polygon(r.call(o, 0.), (Color("6f6596") if disabled else fill.lerp(hot, k)))
		var f := Kit.smile; var c := Kit.INK if not disabled else Color("c9bfe6"); var ts := f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs); var x := 22. if left else (size.x - ts.x) / 2.; var y := size.y / 2. + fs * .36 - (9. if sub != "" else 0.)
		draw_string(f, o + Vector2(x, y), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, c)
		if sub != "": draw_string(Kit.noto, o + Vector2(x - 2, y + 24), sub, HORIZONTAL_ALIGNMENT_LEFT, size.x - 36, 15, Color(c, .75))
		if badge != "": var bs := Kit.bang.get_string_size(badge, HORIZONTAL_ALIGNMENT_LEFT, -1, 40); draw_string(Kit.bang, o + Vector2(size.x - 18 - bs.x, size.y / 2. + 15), badge, HORIZONTAL_ALIGNMENT_LEFT, -1, 40, Kit.RED if k < .5 else Kit.INK)
# 图标方块：一件改装一格
static var _ic := {}      # 要一直拿着，不然画之前就被释放了
static func icon(id: String) -> Texture2D:
	var n: String = "res://icons/%s.png" % Night.meta(id)[1]
	if not _ic.has(n): _ic[n] = load(n) if ResourceLoader.exists(n) else null
	return _ic[n]
static func kcol(id: String) -> Color:
	var q := Night.find(id); if q.is_empty(): return PAPER
	if q[4] >= 2 and q[4] < 5: return [PAPER, PAPER, Color("ff9ad0"), Color("b9a8e8"), Color("ff6a5a")][q[4]]
	var g: Array = Night.meta(id)[0]; return Color(Night.TAG[g[0]][1]) if not g.is_empty() and Night.TAG.has(g[0]) else Color("e9dcff")
class Tile extends Button:
	var id := ""; var n := 0; var on := false; var shut := false; var k := 0.; var col := Kit.PAPER; var tex: Texture2D; var gold := false
	func _init(i := "", s := 84., cnt := 0):
		id = i; n = cnt; size = Vector2(s, s); custom_minimum_size = size; flat = true; col = Kit.kcol(i); tex = Kit.icon(i); var q := Night.find(i); gold = not q.is_empty() and q[4] == 1
		for s2 in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]: add_theme_stylebox_override(s2, StyleBoxEmpty.new())
		mouse_entered.connect(func(): if focus_mode != Control.FOCUS_NONE: grab_focus()); focus_entered.connect(func(): Kit.snd.call("ui_move")); pressed.connect(func(): Kit.snd.call("ui_ok"))
	func _process(d): var t := 1. if has_focus() else 0.; if absf(k - t) > .004: k = lerpf(k, t, 1. - exp(-d * 22.)); queue_redraw()
	func _draw():
		var s := size.x; var g := s * .06 * k; var r := Rect2(Vector2.ZERO, size).grow(g); draw_rect(Rect2(r.position + Vector2(4, 5), r.size), Color(Kit.INK, .6)); draw_rect(r.grow(s * .045), Kit.INK if not on else Kit.YEL); if on: draw_rect(r.grow(s * .01), Kit.INK)
		draw_rect(r.grow(-s * .02), col.lerp(Color.WHITE, .25 * k) if not shut else Color("5b4f86")); if gold: draw_colored_polygon(PackedVector2Array([r.position, r.position + Vector2(s * .3, 0), r.position + Vector2(0, s * .3)]), Kit.PAPER)
		if tex != null: draw_texture_rect(tex, r.grow(-s * .13), false, Kit.INK if not shut else Color("8a7fb0"))
		if n > 1: var f := Kit.bang; var fs := int(s * .34); var w := f.get_string_size(str(n), 0, -1, fs).x; draw_circle(Vector2(s - w / 2. - 2, s - fs * .3), fs * .56, Kit.INK); draw_string(f, Vector2(s - w - 2, s), str(n), 0, -1, fs, Kit.YEL)
class Pic extends Control:
	var tex: Texture2D; var col := Kit.PAPER
	func _init(id := "", s := 84.): tex = Kit.icon(id); col = Kit.kcol(id); size = Vector2(s, s); custom_minimum_size = size; mouse_filter = Control.MOUSE_FILTER_IGNORE
	func _draw(): var c := size / 2.; draw_circle(c, c.x + 3, Kit.INK); draw_circle(c, c.x - 1, col); if tex != null: draw_texture_rect(tex, Rect2(Vector2.ZERO, size).grow(-size.x * .17), false, Kit.INK)
class Card extends Control:
	# 漫画格子：白边黑框加投影，可以带网点底色
	var fill := Kit.PAPER; var tilt := 0.; var dots := Color(0, 0, 0, 0); var tear := false
	func _init(w := 400., h := 300., c := Kit.PAPER, t := 0.): size = Vector2(w, h); custom_minimum_size = size; fill = c; tilt = t; rotation = deg_to_rad(t); pivot_offset = size / 2.; mouse_filter = Control.MOUSE_FILTER_IGNORE
	func _draw():
		draw_rect(Rect2(Vector2(9, 11), size), Color(Kit.INK, .55)); draw_rect(Rect2(Vector2(-4, -4), size + Vector2(8, 8)), Kit.INK); draw_rect(Rect2(Vector2.ZERO, size), fill)
		if dots.a > 0.:
			var n := int(size.x / 14.)
			for j in int(size.y / 14.) + 1:
				for i in n + 1: var r := 6.5 * clampf((j * 14. / size.y) * 1.1 - .25 + .15 * (i / float(n)), 0., 1.); if r > .8: draw_circle(Vector2(i * 14. + (7. if j % 2 else 0.), j * 14.).clamp(Vector2(r, r), size - Vector2(r, r)), r, dots)
class Stamp extends Control:
	var t := "A"; var c := Kit.RED; var s := 1.; var age := 0.; var sub := ""
	func _init(tt := "A", cc := Kit.RED, ss := 1.): t = tt; c = cc; s = ss; size = Vector2(190, 190) * ss; pivot_offset = size / 2.; rotation = -.22; mouse_filter = Control.MOUSE_FILTER_IGNORE
	func _process(d): age += d; scale = Vector2.ONE * (1. + maxf(0., .16 - age) * 12.); modulate.a = minf(1., age * 14.)
	func _draw():
		var m := size / 2.; draw_arc(m, m.x - 6, 0, TAU, 60, c, 9. * s, true); draw_arc(m, m.x - 20 * s, 0, TAU, 60, c, 3. * s, true)
		var f := Kit.bang; var fs := int((120 if t.length() < 2 else 84) * s); var ts := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs); draw_string(f, m + Vector2(-ts.x / 2., fs * .33 - (12. * s if sub != "" else 0.)), t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, c)
		if sub != "": var w := Kit.noto.get_string_size(sub, HORIZONTAL_ALIGNMENT_LEFT, -1, int(17 * s)).x; draw_string(Kit.noto, m + Vector2(-w / 2., 58 * s), sub, HORIZONTAL_ALIGNMENT_LEFT, -1, int(17 * s), c)
static func grade_col(g: String) -> Color: return {"S": Color("ff3fa4"), "A": Color("f23547"), "B": Color("2f7bff"), "C": Color("3fae62"), "D": Color("8a7fb0")}.get(g.left(1), RED)
