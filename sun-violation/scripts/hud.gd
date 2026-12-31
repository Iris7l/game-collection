class_name Hud extends Control
var g: Game
var main
var show_score := 0.0
var bhp := 0.0
var hy := 0.0
var bans: Array = []
var od_f := 0.0
var hurt_f := 0.0
var lasthull := 0
var tline := {}
const INK := Color("120a18")
const CREAM := Color("fff4d8")
const ORG := Color("ff7a2a")
const TEAL := Color("26d0c0")
const YEL := Color("ffd21f")

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT); mouse_filter = MOUSE_FILTER_IGNORE
func txt(p: Vector2, s: String, z: int, c: Color, f: Font = null, al := 0, ol := 6, w := -1.0) -> float:
	if f == null: f = G.f_head
	var L := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, z).x
	if al == 1: p.x -= L / 2
	elif al == 2: p.x -= L
	if ol > 0: draw_string_outline(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, w, z, ol, Color(INK, c.a))
	draw_string(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, w, z, c); return L
func skew(r: Rect2, k: float, c: Color) -> void: draw_colored_polygon(PackedVector2Array([r.position + Vector2(k, 0), Vector2(r.end.x + k, r.position.y), r.end, Vector2(r.position.x, r.end.y)]), c)
func bar(r: Rect2, v: float, c: Color, bg := Color(0.1, 0.07, 0.14, 0.85), k := 8.0) -> void:
	skew(r.grow(4), k, INK); skew(r, k, bg)
	if v > 0.004: skew(Rect2(r.position, Vector2(r.size.x * clampf(v, 0, 1), r.size.y)), k, c); skew(Rect2(r.position, Vector2(r.size.x * clampf(v, 0, 1), r.size.y * 0.35)), k * 0.35, Color(1, 1, 1, 0.28))
func add_ban(a: String, b: String, k: String) -> void:
	if k == "clause" or k in ["red", "green", "od"]: bans = bans.filter(func(x): return x.k != k)
	else: bans.clear()
	bans.append({"a": a, "b": b, "k": k, "t": 0.0})
func w2s(p: Vector2) -> Vector2: return g.cam.unproject_position(Vector3(p.x, 0, p.y))

func _process(dt: float) -> void:
	if g == null: return
	show_score = lerpf(show_score, g.score, 1.0 - exp(-10 * dt)); hy = lerpf(hy, 1.0 if g.od > 0 else fmod(g.hype, 25.0) / 25.0, 0.2)
	if g.boss and not g.boss.gone: bhp = lerpf(bhp, g.boss.hp / g.boss.mhp, 0.18)
	if g.hull < lasthull: hurt_f = 1.0
	lasthull = g.hull; hurt_f = maxf(0, hurt_f - dt * 1.4)
	for i in range(bans.size() - 1, -1, -1):
		bans[i].t += dt
		if bans[i].t > (3.4 if str(bans[i].k).begins_with("boss") else 2.6 if bans[i].k in ["stage", "warn", "clause"] else 1.4): bans.remove_at(i)
	queue_redraw()

func _draw() -> void:
	if g == null: return
	var W := size.x; var H := size.y; var cx := W / 2; var bt := pow(1.0 - fmod(g.beat, 1.0), 3.0)
	# 画面边缘情绪
	if hurt_f > 0: edge(Color(1, 0.1, 0.15, hurt_f * 0.5), 150)
	elif g.hull == 1 and g.alive: edge(Color(1, 0.1, 0.15, 0.13 + 0.10 * bt), 100)
	if g.od > 0: edge(Color(1, 0.75, 0.1, 0.16 + 0.12 * bt), 110)
	if g.dead_t > 0: edge(Color(0.55, 0.4, 0.9, 0.35), 170)
	if g.save_t > 0:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.1, 0, 0.1, 0.45)); var z := 74 + int(8 * sin(Time.get_ticks_msec() * 0.03)); txt(Vector2(cx, H * 0.40), "装死！", z, YEL, null, 1, 18); txt(Vector2(cx, H * 0.40 + 46), "空格" if not main.touch else "点按按钮", 26, Color.WHITE, null, 1, 8)
	for p in g.pops:
		var s := w2s(p.p + Vector2(0, -p.t * 1.6)); var k: float = minf(1.0, p.t * 9.0); k = k * (1.0 + 0.5 * maxf(0.0, 0.22 - p.t) * 4); var c: Color = p.c; c.a = clampf((0.9 - p.t) * 3.5, 0, 1); txt(s, p.s, maxi(8, int(26 * p.z * k)), c, G.f_num, 1, 6)
	# 左上：分数与热度
	txt(Vector2(26, 58), G.fmt(int(show_score + 0.5)), 46, Color.WHITE, G.f_num, 0, 10)
	var lv := g.lv(); var lc: Color = [Color("9a93b0"), TEAL, YEL, ORG, Color("ff3d7f")][lv - 1]
	if g.od > 0: lc = Color.from_hsv(fmod(g.time * 1.3, 1.0), 0.65, 1.0)
	bar(Rect2(30, 74, 210, 15), g.od / 9.0 if g.od > 0 else hy, lc)
	draw_set_transform(Vector2(272, 88), -0.08, Vector2.ONE * (1.0 + 0.10 * bt * (lv - 1) / 4.0)); txt(Vector2(-14, 10), "×%d" % lv, 38, lc, G.f_num, 0, 10); draw_set_transform(Vector2.ZERO)
	if g.chain > 2: txt(Vector2(30, 122), "%d 连击" % g.chain, 24, YEL if g.chain > 14 else CREAM, null, 0, 7)
	# 右上：废铁与火力
	var L := txt(Vector2(W - 28, 52), G.fmt(g.scrap), 34, YEL, G.f_num, 2, 9); nut(Vector2(W - 46 - L, 40), 13)
	for i in 6: skew(Rect2(W - 30 - 17 * (6 - i), 66, 12, 14), 5, INK); skew(Rect2(W - 28 - 17 * (6 - i), 68, 8, 10), 4, ORG if i < g.power else Color(1, 1, 1, 0.16))
	txt(Vector2(W - 140, 81), "火力", 18, CREAM, null, 2, 6)
	# 左下：机体与胆量
	for i in g.hull_max: heart(Vector2(44 + i * 36, H - 36), 15.0 * (1.0 + (0.16 * bt if g.hull == 1 and i == 0 else 0.0)), Color("ff4a5e") if i < g.hull else Color(1, 1, 1, 0.14))
	if g.shield > 0: draw_circle(Vector2(44 + g.hull_max * 36, H - 36), 17, INK); draw_circle(Vector2(44 + g.hull_max * 36, H - 36), 13, Color("ff5a5a")); draw_rect(Rect2(36 + g.hull_max * 36, H - 39, 16, 6), Color.WHITE)
	for i in 3:
		var v := clampf(g.nerve - i, 0, 1); var r := Rect2(32 + i * 62, H - 84, 52, 14); bar(r, v, Color("b98cff") if v >= 1 else Color("6a5a98"), Color(0.1, 0.07, 0.14, 0.85), 6)
	txt(Vector2(224, H - 71), "装死就绪" if g.nerve >= 1 else "胆量", 18, Color("d8c2ff") if g.nerve >= 1 else Color("a79bc4"), null, 0, 6)
	# 右下：配件
	var j := 0
	for m in D.MODS:
		var q := g.mod(m[0])
		if q > 0:
			var p := Vector2(W - 52 - (j % 7) * 42 - (110 if main.touch else 0), H - 50 - (j / 7) * 44); draw_texture_rect(G.icon(m[1]), Rect2(p, Vector2(40, 40)), false)
			if q > 1: txt(p + Vector2(38, 40), str(q), 18, YEL, G.f_num, 2, 6)
			j += 1
	if main.touch:
		var c := Vector2(W - 78, H - 92); draw_circle(c, 58, INK); draw_circle(c, 52, Color("8a5cff") if g.nerve >= 1 else Color("3a3350")); txt(c + Vector2(0, 11), "装死", 30, Color.WHITE, null, 1, 8)
	boss_bar(cx, W, bt)
	for b in bans: ban(b, cx, W, H)
	if not tline.is_empty(): radio(W, H)

func edge(c: Color, w: float) -> void:
	var o := Color(c, 0); var W := size.x; var H := size.y
	draw_polygon(PackedVector2Array([Vector2(0, 0), Vector2(w, 0), Vector2(w, H), Vector2(0, H)]), PackedColorArray([c, o, o, c])); draw_polygon(PackedVector2Array([Vector2(W - w, 0), Vector2(W, 0), Vector2(W, H), Vector2(W - w, H)]), PackedColorArray([o, c, c, o]))
	draw_polygon(PackedVector2Array([Vector2(0, 0), Vector2(W, 0), Vector2(W, w * 0.6), Vector2(0, w * 0.6)]), PackedColorArray([c, c, o, o])); draw_polygon(PackedVector2Array([Vector2(0, H - w * 0.6), Vector2(W, H - w * 0.6), Vector2(W, H), Vector2(0, H)]), PackedColorArray([o, o, c, c]))
func nut(p: Vector2, r: float) -> void:
	for z in [[r + 4, INK], [r, Color("ffc23a")]]:
		var a := PackedVector2Array()
		for i in 6: a.append(p + Vector2.from_angle(i * TAU / 6 + 0.3) * z[0])
		draw_colored_polygon(a, z[1])
	draw_circle(p, r * 0.45, INK)
func heart(p: Vector2, r: float, c: Color) -> void:
	for z in [[r + 4.5, INK], [r, c]]:
		var a := PackedVector2Array()
		for i in 28: var t := i * TAU / 28; a.append(p + Vector2(16 * pow(sin(t), 3), -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) * z[0] / 17.0)
		draw_colored_polygon(a, z[1])
	if c.a > 0.5: draw_circle(p + Vector2(-r * 0.38, -r * 0.35), r * 0.2, Color(1, 1, 1, 0.75))
func boss_bar(cx: float, W: float, bt: float) -> void:
	if g.boss == null or g.boss.gone or g.boss.state == "in": return
	var b := g.boss; var w := minf(560, W - 640); var info: Dictionary = D.BOSS[b.id]; var x := cx - w / 2
	bar(Rect2(x, 34, w, 16), bhp if b.state != "die" else 0.0, info.col)
	var left := b.phs.size() - b.ph_i - 1
	for i in left: draw_circle(Vector2(x + 14 + i * 22, 66), 8, INK); draw_circle(Vector2(x + 14 + i * 22, 66), 5, info.col)
	txt(Vector2(x + w, 74), info.name, 24, Color.WHITE, null, 2, 7)
func ban(b: Dictionary, cx: float, W: float, H: float) -> void:
	var t: float = b.t; var i := 1.0 - pow(1.0 - clampf(t * 4.5, 0, 1), 3); var kk := str(b.k)
	if kk == "stage":
		var o := clampf((2.6 - t) * 4, 0, 1); var y := H * 0.36; skew(Rect2(-60 - (1 - i) * W, y - 66, W + 120, 118), 40, Color(INK, 0.88 * o)); skew(Rect2(-60 + (1 - i) * W, y + 56, W + 120, 8), 4, Color(ORG, o)); txt(Vector2(cx - (1 - i) * 400, y + 14), b.a, 76, Color(CREAM, o), null, 1, 14); txt(Vector2(cx + (1 - i) * 400, y - 84), b.b, 30, Color(YEL, o), null, 1, 9)
	elif kk == "warn":
		var o := clampf((2.6 - t) * 4, 0, 1) * (0.65 + 0.35 * sin(t * 16)); var y := H * 0.40
		for s in [-52, 40]:
			var x := -80.0 + fmod(t * 120, 48); draw_rect(Rect2(0, y + s, W, 20), Color(INK, o))
			while x < W: skew(Rect2(x, y + s + 3, 24, 14), 12, Color(YEL, o)); x += 48
		txt(Vector2(cx, y + 20), b.b, 54, Color(Color("ff4a4a"), o), null, 1, 14)
	elif kk.begins_with("boss"):
		var info: Dictionary = D.BOSS[kk.get_slice(":", 1)]; var o := clampf((3.4 - t) * 3.5, 0, 1); var e := i + clampf(t - 0.25, 0, 3) * 0.02
		var x := minf(W * 0.5 + (1 - i) * W, W - 140); draw_colored_polygon(PackedVector2Array([Vector2(x + 130, 0), Vector2(W, 0), Vector2(W, H), Vector2(x - 60, H)]), Color(info.col.darkened(0.25), 0.92 * o)); draw_colored_polygon(PackedVector2Array([Vector2(x + 106, 0), Vector2(x + 130, 0), Vector2(x - 60, H), Vector2(x - 84, H)]), Color(INK, o))
		var tx := G.t(info.face); var h := H * 0.80; var ww := h * tx.get_width() / tx.get_height(); draw_texture_rect(tx, Rect2(W - ww * 0.92 + (1 - e) * W * 0.7, H - h, ww, h), false, Color(1, 1, 1, o))
		txt(Vector2(60 - (1 - i) * 500, H * 0.40), b.b, 34, Color(YEL, o), null, 0, 10); txt(Vector2(56 - (1 - i) * 700, H * 0.40 + 104), b.a, 108, Color(1, 1, 1, o), null, 0, 22)
	elif kk == "clause":
		var o := clampf((2.6 - t) * 4, 0, 1); var L := G.f_head.get_string_size(b.a, HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x; var y := 112.0; var x := cx - L / 2 + (1 - i) * 500; skew(Rect2(x - 26, y - 30, L + 52, 46), 14, Color(CREAM, o)); draw_string(G.f_head, Vector2(x + 4, y + 4), b.a, HORIZONTAL_ALIGNMENT_LEFT, -1, 32, Color(INK, o))
	elif kk == "red" or kk == "green":
		var o := clampf((1.4 - t) * 3, 0, 1); txt(Vector2(cx, H * 0.45), b.a, int(60 + 60 * (1 - i)), Color(Color("ff4040") if kk == "red" else Color("5dff6a"), o), null, 1, 16)
	else:
		var o := clampf((1.4 - t) * 3, 0, 1); draw_set_transform(Vector2(cx, H * 0.34), -0.06, Vector2.ONE * (1.6 - 0.6 * i)); txt(Vector2(0, 0), b.a, 78, Color(YEL, o), null, 1, 20); draw_set_transform(Vector2.ZERO)
func radio(W: float, H: float) -> void:
	var L: Dictionary = tline; var who: Array = D.WHO[L.who]; var i := clampf(L.t * 6, 0, 1); var o := 1.0; var left: bool = L.who in ["moxie", "mad", "dead", "dial", "rook", "pepper"]; var bw := minf(660, W - 60); var x := 28.0 - (1 - i) * 400 if left else W - bw - 28 + (1 - i) * 400; var y := H - 238.0
	var r := Rect2(x, y, bw, 128); skew(r.grow(5), 12, Color(INK, 0.95)); skew(r, 12, Color(CREAM, 0.97)); var tx := G.t(who[1]); var h := 176.0; var ww := h * tx.get_width() / tx.get_height(); var bob := sin(L.t * 18) * 3 if L.n < L.s.length() else 0.0
	draw_texture_rect(tx, Rect2(x + 4 if left else x + bw - ww + 6, y + 126 - h + bob, ww, h), false)
	var X := x + ww + 16 if left else x + 30; var nm: String = who[0]; var nl := G.f_head.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x; skew(Rect2(X - 6, y - 16, nl + 26, 34), 8, INK); draw_string(G.f_head, Vector2(X + 8, y + 9), nm, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, YEL)
	draw_multiline_string(G.f_body, Vector2(X, y + 48), G.wrap(L.s, G.f_body, 21, bw - ww - 48).left(int(L.n) if L.n < L.s.length() else 999), HORIZONTAL_ALIGNMENT_LEFT, -1, 21, 3, INK)
	if L.block and L.n >= L.s.length(): txt(Vector2(x + bw - 16 if left else x + bw - ww - 10, y + 118), "▼", 16, ORG, null, 2, 0)
