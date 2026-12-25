class_name Overlay extends Control
## 画在世界上的字：名字、说的话、去处标记、框选框
var hud: Hud
var marks: Array = []
func mark(at: Vector3, c: Color) -> void: marks.append([at, c, 0.0])
func _process(dt: float) -> void:
	for m in marks: m[2] += dt
	marks = marks.filter(func(m): return m[2] < 0.7)
	queue_redraw()
func _text(at: Vector2, s: String, sz: int, c: Color) -> void:
	var f := get_theme_default_font()
	var q := roundi(sz * Ui.k())
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, q).x
	at.x -= w * 0.5
	draw_string_outline(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, q, 4, Color(0.03, 0.03, 0.03, 0.85 * c.a))
	draw_string(f, at, s, HORIZONTAL_ALIGNMENT_LEFT, -1, q, c)
func _draw() -> void:
	var g: Cam = G.root.cam
	if g == null or g.cam == null: return
	var c: Camera3D = g.cam
	var vr := get_viewport_rect().grow(40)
	for m in marks:
		if not c.is_position_behind(m[0]):
			var p := c.unproject_position(m[0])
			draw_arc(p, 5.0 + m[2] * 22.0, 0, TAU, 28, Color(m[1], 1.0 - m[2] / 0.7), 2.0)
	for a in hud.sel:
		if is_instance_valid(a) and a.moving and not c.is_position_behind(a.goal):
			var p := c.unproject_position(a.goal)
			if vr.has_point(p): draw_arc(p, 4.0, 0, TAU, 14, Color(0.9, 0.84, 0.65, 0.55), 1.5)
	var used: Array[Rect2] = []   # 名字挨在一起时往上错开
	for a in Actor.near(g.target, 34.0 + g.dist * 0.9):
		var show: bool = a == hud.hover or a == hud.target or (a.mine() and g.dist < 75.0) or Input.is_key_pressed(KEY_ALT)
		var talk: bool = a.speech_t > 0.0 and g.dist < 60.0
		if not show and not talk: continue
		var w := a.position + Vector3(0, (2.05 if a.up() else 0.7) if a.radius < 1 else 4.4, 0)
		if c.is_position_behind(w): continue
		var p := c.unproject_position(w)
		if not vr.has_point(p): continue
		if show or talk:
			var r := Rect2(p - Vector2(34, 14), Vector2(68, 30 if a.mine() else 17))
			for k in 4:
				if not used.any(func(u): return u.intersects(r)): break
				r.position.y -= 17
			used.append(r)
			p = r.position + Vector2(34, 14)
		if show: _text(p, a.p.name, 13, Color(0.93, 0.88, 0.74) if a.mine() else (Color(0.93, 0.50, 0.40) if hud.sel and hud.sel[0].hates(a) else Color(0.80, 0.82, 0.80)))
		if show and a.mine() and not a.p.dead:   # 重一点的伤直接写在名字下面
			var ws := a.p.wounds_said()
			if ws and ws[0][1] > 0: _text(p + Vector2(0, 14), ws[0][0], 11, Color(0.95, 0.42, 0.34) if ws[0][1] > 1 else Color(0.90, 0.72, 0.42))
		if talk: _text(p - Vector2(0, 18), a.speech, 14, Color(0.96, 0.94, 0.88, minf(1.0, a.speech_t * 2.0)))
	if hud.hover_spot and not hud.place: _text(get_local_mouse_position() - Vector2(0, 14), hud.hover_spot.say, 13, Color(0.75, 0.86, 0.84))
	if hud.box_on:
		var r := Rect2(hud.box_from, get_local_mouse_position() - hud.box_from).abs()
		draw_rect(r, Color(0.9, 0.8, 0.55, 0.08))
		draw_rect(r, Color(0.9, 0.8, 0.55, 0.8), false, 1.0)
