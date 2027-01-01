class_name MapView extends Control
## 世界图：滚轮缩放，按住左键拖动。到过的地方写着名字，听人说起过的画一个圈。
var h: Hud
static var base: Texture2D
const S := 600.0
const COL := {"盐政司": Color(0.45, 0.75, 0.75), "拆船帮": Color(0.90, 0.55, 0.25), "沿岸行": Color(0.85, 0.80, 0.50), "礁盟": Color(0.95, 0.60, 0.55), "渊下": Color(0.45, 0.90, 0.75), "守潮会": Color(0.80, 0.80, 0.95), "押工社": Color(0.90, 0.85, 0.25), "流匪": Color(0.85, 0.35, 0.30), "平民": Color(0.88, 0.85, 0.75), "我们": Color(1.0, 0.95, 0.75), "无主": Color(0.6, 0.6, 0.6), "": Color(0.75, 0.73, 0.66)}
static var span := 1800.0
var mid := Vector2.ZERO
var drag := -1.0
func _init(x: Hud) -> void:
	h = x
	custom_minimum_size = Vector2(S, S + 26)
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = true
func _ready() -> void:
	if base == null: base = load("res://tex/map.webp")
	var c: Vector3 = G.root.cam.target
	mid = Vector2(c.x, c.z)
	_hold()
func _hold() -> void:
	span = clampf(span, 900.0, 8192.0)
	var m := 4096.0 - span * 0.5
	mid = mid.clamp(Vector2(-m, -m), Vector2(m, m))
func at(q: Vector3) -> Vector2: return (Vector2(q.x, q.z) - mid) / span * S + Vector2(S, S) * 0.5
func back(p: Vector2) -> Vector3:
	var q := (p - Vector2(S, S) * 0.5) / S * span + mid
	return World.on_ground(Vector3(clampf(q.x, -World.EDGE, World.EDGE), 0, clampf(q.y, -World.EDGE, World.EDGE)))
func _in(p: Vector2, m := 0.0) -> bool: return p.x > -m and p.y > -m and p.x < S + m and p.y < S + m
func _text(p: Vector2, s: String, c := Ui.BONE, z := 13) -> void:
	if not _in(p, 30.0) or p.y > S - 2.0: return
	var f := get_theme_default_font()
	draw_string_outline(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, 6, Color(0.05, 0.045, 0.04))
	draw_string(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, z, c.lerp(Color(1, 0.97, 0.90), 0.35))
func _process(_d: float) -> void: queue_redraw()
func _draw() -> void:
	var k := base.get_width() / 8192.0
	draw_texture_rect_region(base, Rect2(0, 0, S, S), Rect2((mid.x - span * 0.5 + 4096.0) * k, (mid.y - span * 0.5 + 4096.0) * k, span * k, span * k), Color(0.74, 0.71, 0.66))
	var near := span < 2600.0
	var wet: float = maxf(Mover.water_y, G.flood.peak if G.flood.get("warned", false) else -99.0)
	if wet > -8.0:
		var n := 60
		for i in n:
			for j in n:
				var p := Vector2(i + 0.5, j + 0.5) * S / n
				var q := (p - Vector2(S, S) * 0.5) / S * span + mid
				if World.height(clampf(q.x, -4000, 4000), clampf(q.y, -4000, 4000)) < wet: draw_rect(Rect2(p - Vector2.ONE * S / n * 0.5, Vector2.ONE * S / n), Color(0.18, 0.42, 0.46, 0.45))
	if near:
		var poly := PackedVector2Array()
		for w in Region.WALL: poly.append(at(Vector3(w.x, 0, w.y)))
		draw_polyline(poly, Color(0.2, 0.17, 0.13), 2.0)
		draw_line(at(Region.SHIP_BOW), at(Region.SHIP_STERN), Color(0.36, 0.22, 0.15), 30.0 / span * S)
		for w in Region.WELLS:
			var p := at(Vector3(w[1], 0, w[2]))
			draw_circle(p, 4, COL[G.wells[w[0]]])
			_text(p + Vector2(8, 4), w[0], COL[G.wells[w[0]]])
		_text(at(Vector3(157, 0, 132)) + Vector2(8, 4), "裂谷桥")
		for n in G.root.world_api.nodes:
			var p := at(n.pos)
			if _in(p) and G.us().any(func(q): return Far.flat(q.pos, n.pos) < 700.0): draw_circle(p, 2.0, {"废铁堆": Color(0.35, 0.22, 0.14), "海蓬子丛": Color(0.3, 0.45, 0.25), "黑豆矿": Color(0.12, 0.12, 0.14), "硫堆": Color(0.8, 0.7, 0.2), "旧货箱": Color(0.95, 0.85, 0.6)}[n.kind])
	for n in Region.places:
		var pl: Dictionary = Region.places[n]
		var p := at(pl.pos)
		if not _in(p, 20.0): continue
		var fac: String = G.town_owner if n == "横舟" else pl.fac
		if G.flags.has("见过_" + n):
			draw_rect(Rect2(p - Vector2(4, 4), Vector2(8, 8)), Color(0.08, 0.07, 0.06))
			draw_rect(Rect2(p - Vector2(3, 3), Vector2(6, 6)), COL[fac])
			_text(p + Vector2(8, 5), n, COL[fac], 16 if n in ["横舟", "白仓", "剖坞", "叠礁寨", "观潮台", "十字埠"] else 14)
		elif G.flags.has("听说_" + n):
			draw_arc(p, 6, 0, TAU, 18, Ui.DIM, 1.5)
			_text(p + Vector2(10, 5), n + "？", Color(0.72, 0.70, 0.64), 13)
	for n in G.root.director.squads:
		if not near or not G.root.director.squads[n].get("kind", "巡") in ["巡", "劫", "行", "捉"]: continue
		if Region.WELLS.any(func(t): return t[0] == n) or n in ["官署", "东门", "西门", "牢房", "营地"]: continue
		var q: Vector3 = G.root.director.where(n)
		if q.x < 9000.0 and G.us().any(func(p): return Far.flat(p.pos, q) < 260.0):
			var c: Color = COL.get(G.root.director.squads[n].fac, Ui.DIM)
			draw_rect(Rect2(at(q) - Vector2(3, 3), Vector2(6, 6)), c)
			_text(at(q) + Vector2(6, 4), n, c, 11)
	if G.base.on:
		draw_rect(Rect2(at(G.base.pos) - Vector2(5, 5), Vector2(10, 10)), COL["我们"], false, 2.0)
		_text(at(G.base.pos) + Vector2(8, 4), "据点", COL["我们"])
	if G.contract.has("at"): draw_arc(at(G.contract.at), 10, 0, TAU, 20, Ui.TEAL, 2.0)
	for p in G.us():
		draw_circle(at(p.pos), 4.5, Color(0.1, 0.1, 0.1))
		draw_circle(at(p.pos), 3.0, Color(1, 0.95, 0.75))
	draw_arc(at(G.root.cam.target), 8, 0, TAU, 20, Color(1, 1, 1, 0.6), 1.0)
	draw_rect(Rect2(0, S, S, 30), Color(0.09, 0.085, 0.08))
	_text2(Vector2(2, S + 19), "滚轮缩放，按住左键拖动。单击看那里，右键让选中的人过去。")
func _text2(p: Vector2, s: String) -> void: draw_string(get_theme_default_font(), p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Ui.DIM)
func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseMotion and drag >= 0.0:
		drag += e.relative.length()
		if drag > 6.0:
			mid -= e.relative / S * span
			_hold()
	if not e is InputEventMouseButton or e.position.y > S: return
	if e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN] and e.pressed:
		var q := back(e.position)
		span *= 0.85 if e.button_index == MOUSE_BUTTON_WHEEL_UP else 1.18
		span = clampf(span, 900.0, 8192.0)
		mid = Vector2(q.x, q.z) - (e.position - Vector2(S, S) * 0.5) / S * span
		_hold()
		accept_event()
	elif e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed: drag = 0.0
		else:
			if drag >= 0.0 and drag <= 6.0:
				G.root.cam.follow = null
				G.root.cam.jump(back(e.position))
			drag = -1.0
	elif e.button_index == MOUSE_BUTTON_RIGHT and e.pressed:
		var q := back(e.position)
		for a in h.sel: a.brain.command({"k": "去", "pos": Nav.snap(q + Vector3(a.p.id % 3, 0, a.p.id % 2) * 1.4)})
