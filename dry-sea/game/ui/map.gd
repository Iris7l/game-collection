class_name MapView extends Control
## 区域图：地势、水位、势力、队伍
var h: Hud
static var base: ImageTexture
const S := 560.0
func _init(x: Hud) -> void:
	h = x
	custom_minimum_size = Vector2(S, S + 26)
	mouse_filter = Control.MOUSE_FILTER_STOP
func _ready() -> void:
	if base: return
	var im := Image.create(320, 320, false, Image.FORMAT_RGB8)
	for j in 320:
		for i in 320:
			var x := i * 4.0 - 638
			var z := j * 4.0 - 638
			var y := World.height(x, z)
			var sh := clampf(0.5 + (World.height(x + 3, z + 3) - World.height(x - 3, z - 3)) * -0.10, 0.2, 0.9)
			var c := Color(0.52, 0.49, 0.41).lerp(Color(0.76, 0.73, 0.64), smoothstep(8.0, 1.0, y)).lerp(Color(0.30, 0.36, 0.34), smoothstep(-1.0, -9.0, y)) * (0.55 + sh * 0.7)
			if fposmod(y, 4.0) < 0.35 and y > -1: c = c.darkened(0.15)
			im.set_pixel(i, j, c)
	base = ImageTexture.create_from_image(im)
func at(q: Vector3) -> Vector2: return Vector2((q.x + 640) / 1280 * S, (q.z + 640) / 1280 * S)
func _text(p: Vector2, s: String, c := Ui.BONE, z := 13) -> void:
	var f := get_theme_default_font()
	draw_string_outline(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, 4, Color(0.05, 0.05, 0.05, 0.9))
	draw_string(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, c)
func _process(_d: float) -> void: queue_redraw()
func _draw() -> void:
	draw_texture_rect(base, Rect2(0, 0, S, S), false)
	var wet: float = maxf(Mover.water_y, G.flood.peak if G.flood.get("warned", false) else -99.0)
	if wet > -8.0:
		for i in 80:
			for j in 80:
				if World.height(i * 16 - 632, j * 16 - 632) < wet: draw_rect(Rect2(i * 7, j * 7, 7, 7), Color(0.18, 0.42, 0.46, 0.45))
	var poly := PackedVector2Array()
	for w in Region.WALL: poly.append(at(Vector3(w.x, 0, w.y)))
	draw_polyline(poly, Color(0.2, 0.17, 0.13), 2.0)
	draw_line(at(Region.SHIP_BOW), at(Region.SHIP_STERN), Color(0.36, 0.22, 0.15), 9.0)
	var col := {"盐政司": Color(0.45, 0.75, 0.75), "拆船帮": Color(0.90, 0.55, 0.25), "沿岸行": Color(0.8, 0.78, 0.5), "我们": Color(0.95, 0.9, 0.7), "无主": Color(0.6, 0.6, 0.6)}
	_text(at(Vector3(-150, 0, 78)), "横舟", col[G.town_owner], 16)
	_text(at(Region.CAMP) + Vector2(-20, -12), "拆船帮营地", col["拆船帮"])
	_text(at(Region.RUIN) + Vector2(8, 0), "哑灯塔")
	_text(at(Vector3(157, 0, 132)) + Vector2(8, 4), "裂谷桥")
	for w in Region.WELLS:
		var p := at(Vector3(w[1], 0, w[2]))
		draw_circle(p, 5, col[G.wells[w[0]]])
		_text(p + Vector2(8, 4), w[0], col[G.wells[w[0]]])
	for n in G.root.world_api.nodes: draw_circle(at(n.pos), 2.0, Color(0.35, 0.22, 0.14) if n.kind == "废铁堆" else Color(0.3, 0.45, 0.25))
	for n in ["商队", "巡盐队", "拆船队", "剥皮队", "讨债队"]:
		if not G.root.director.squads.has(n): continue
		var q: Vector3 = G.root.director.where(n)
		if q.x < 900.0 and G.us().any(func(p): return p.pos.distance_to(q) < 260.0):
			draw_rect(Rect2(at(q) - Vector2(3, 3), Vector2(6, 6)), col[G.root.director.squads[n].fac])
			_text(at(q) + Vector2(6, 4), n, col[G.root.director.squads[n].fac], 11)
	if G.base.on:
		draw_rect(Rect2(at(G.base.pos) - Vector2(5, 5), Vector2(10, 10)), col["我们"], false, 2.0)
		_text(at(G.base.pos) + Vector2(8, 4), "据点", col["我们"])
	if G.contract.has("at"): draw_arc(at(G.contract.at), 9, 0, TAU, 20, Ui.TEAL, 2.0)
	for p in G.us():
		draw_circle(at(p.pos), 3.5, Color(0.1, 0.1, 0.1))
		draw_circle(at(p.pos), 2.5, Color(1, 0.95, 0.75))
	var c: Vector3 = G.root.cam.target
	draw_arc(at(c), 7, 0, TAU, 20, Color(1, 1, 1, 0.6), 1.0)
	_text(Vector2(2, S + 19), "左键看那里，右键让选中的人过去。蓝影是已经被淹或者将要被淹的低地。", Ui.DIM, 12)
func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.position.y < S:
		var q := World.on_ground(Vector3(e.position.x / S * 1280 - 640, 0, e.position.y / S * 1280 - 640))
		if e.button_index == MOUSE_BUTTON_LEFT:
			G.root.cam.follow = null
			G.root.cam.jump(q)
		elif e.button_index == MOUSE_BUTTON_RIGHT:
			for a in h.sel: a.brain.command({"k": "去", "pos": Nav.snap(q + Vector3(a.p.id % 3, 0, a.p.id % 2) * 1.4)})
