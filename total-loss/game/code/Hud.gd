class_name Hud
extends Control
# 游戏中的界面，全部自己画
var sim: Sim; var st: Stage; var t := 0.; var combo_s := 0.; var score_v := 0.; var title := ""; var title_t := 0.; var dead_t := -1.; var tip := ""; var tip_t := 0.; var pts := []; var count := true; var quip := ""; var m := Vector2.ZERO; var hold := ""; var boss_name := ""; var boss_hp := 0.; var note := ""; var base := 0; var big := false; var key := "F"
const QUIPS := ["报告照旧写合格。", "这一次也不算数。", "零件捡一捡还能用。", "撞击角度不错。", "再来，他们还没清点完零件。", "安全气囊没有意见。", "技术人员正在鼓掌。", "头还在，问题不大。", "下一次记得先看门后面。", "保险公司已经挂了电话。"]
func _ready(): mouse_filter = 2
func on(e):
	if e[0] == "kill": combo_s = 1.; if pts.size() < 24: pts.append({p=e[3], v=e[7], t=0., n=e[6]})
	if e[0] == "die": dead_t = 0.
func start(ti: String): title = ti; title_t = 2.2 if ti != "" else 0.; dead_t = -1.; score_v = 0.; pts.clear()
func _process(d):
	size = get_viewport_rect().size; t += d; combo_s = maxf(0., combo_s - d * 5.); title_t = maxf(0., title_t - d); tip_t = maxf(0., tip_t - d); if dead_t >= 0.: dead_t += d
	if sim: score_v = lerpf(score_v, sim.score, 1. - exp(-d * 12.))
	for q in pts: q.t += d
	while not pts.is_empty() and pts[0].t > .9: pts.pop_front()
	queue_redraw()
func txt(f: Font, p: Vector2, s: String, fs: int, c: Color, o := 8, al := 0, sk := 0.):
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x; var q := p - Vector2([0., w / 2., w][al], 0)
	if sk != 0.: draw_set_transform_matrix(Transform2D(Vector2(1, 0), Vector2(-sk, 1), q)); q = Vector2.ZERO
	if o > 0: draw_string_outline(f, q + Vector2(3, 4), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, o, Kit.INK); draw_string_outline(f, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, o, Kit.INK)
	draw_string(f, q, s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, c); if sk != 0.: draw_set_transform_matrix(Transform2D.IDENTITY)
func _draw():
	if sim == null: return
	var S := size; var p := sim.pl
	# 得分
	if count: txt(Kit.bang, Vector2(36, 66), "%d" % int(round(score_v + base)), 54, Kit.PAPER, 14, 0, .12); if note != "": txt(Kit.smile, Vector2(38, 98), note, 21, Kit.YEL, 7)
	var left := 0
	for a in sim.actors: if a.alive and a.team == 1 and a.t != "j": left += 1
	if count and boss_name == "": txt(Kit.bang, Vector2(S.x - 36, 66), str(left), 54, Kit.PAPER if not sim.clear else Kit.YEL, 14, 2); txt(Kit.smile, Vector2(S.x - 38, 96), "还剩" if sim.wave_q.is_empty() else "增援还在来", 21, Kit.PAPER, 7, 2)
	if boss_name != "": var bw := 620.; var bx := (S.x - bw) / 2.; _bar(Rect2(bx, 40, bw, 20), boss_hp, Kit.RED); txt(Kit.smile, Vector2(S.x / 2., 34), boss_name, 28, Kit.PAPER, 9, 1)
	# 连击
	if sim.combo > 1:
		var s := 1. + combo_s * .35; var fs := int((64 + mini(sim.combo, 20) * 2.2) * s); var c := Kit.YEL.lerp(Kit.PINK, clampf(sim.combo / 14., 0., 1.)); var cy := 120. if boss_name == "" else 160.
		txt(Kit.bang, Vector2(S.x / 2., cy), "%d×" % sim.combo, fs, c, 18, 1, .15); _bar(Rect2(S.x / 2. - 80, cy + 18, 160, 9), clampf(sim.combo_t / (Defs.COMBO_T * (2. if sim.head == "disco" else 1.)), 0., 1.), c)
	# 武器
	var w: Dictionary = Defs.W[p.wid]; var y := S.y - 40.
	if w.get("lob", false) and p.ammo > 0: txt(Kit.bang, Vector2(36, y), str(p.ammo), 74, Kit.PAPER, 16, 0, .12); txt(Kit.smile, Vector2(56 + Kit.bang.get_string_size(str(p.ammo), 0, -1, 74).x, y - 6), w.cn + "，左键扔", 28, Kit.PAPER, 9)
	elif w.k == "gun": txt(Kit.bang, Vector2(36, y), str(p.ammo), 74, Kit.PAPER if p.ammo > 0 else Kit.RED, 16, 0, .12); var aw := Kit.bang.get_string_size(str(p.ammo), 0, -1, 74).x; txt(Kit.smile, Vector2(56 + aw, y - 6), w.cn if p.ammo > 0 else w.cn + "没子弹了，右键扔出去", 28, Kit.PAPER, 9)
	elif sim.car_hp <= 0: txt(Kit.smile, Vector2(36, y - 4), w.cn, 34, Kit.PAPER, 10)
	# 胶片
	var fw := 250.; var fx := S.x - 36 - fw; var fr := clampf(sim.film / sim.film_max(), 0., 1.); draw_rect(Rect2(fx - 6, y - 32, fw + 12, 36), Kit.INK); draw_rect(Rect2(fx, y - 24, fw * fr, 20), Kit.CYAN if not sim.slow else Kit.PINK)
	for i in 13: draw_rect(Rect2(fx + 2 + i * 19.6, y - 30, 9, 4), Kit.PAPER); draw_rect(Rect2(fx + 2 + i * 19.6, y - 2, 9, 4), Kit.PAPER); draw_rect(Rect2(fx + i * 19.6 - 1, y - 24, 2, 20), Kit.INK)
	txt(Kit.smile, Vector2(S.x - 36, y - 42), "高速摄影  Shift", 19, Kit.PAPER, 7, 2)
	if sim.car_hp > 0: txt(Kit.smile, Vector2(S.x - 36, y - 72), "车身 " + "■".repeat(sim.car_hp - 1) + "□", 22, Kit.YEL, 7, 2)
	elif sim.airbag > 0: txt(Kit.smile, Vector2(S.x - 36, y - 72), "气囊还在" if sim.airbag == 1 else "气囊还有 %d 个" % sim.airbag, 19, Kit.YEL, 7, 2)
	if sim.gad != "":
		var c := Vector2(fx - 62, y - 18); draw_circle(c, 44, Kit.INK); draw_circle(c, 38, Kit.YEL if sim.gch > 0 else Color("5b4f86")); var tx := Kit.icon(sim.gad); if tx != null: draw_texture_rect(tx, Rect2(c - Vector2(25, 25), Vector2(50, 50)), false, Kit.INK if sim.gch > 0 else Color("a99fd0"))
		if sim.gch < sim.gmax: draw_arc(c, 41, -PI / 2, -PI / 2 + TAU * clampf(1. - sim.gcd / maxf(.1, sim.gcdm), 0., 1.), 40, Kit.CYAN, 6., true)
		if sim.gmax > 1: txt(Kit.bang, c + Vector2(34, 34), str(sim.gch), 30, Kit.PAPER, 9, 1)
		txt(Kit.smile, c + Vector2(0, -52), key, 19, Kit.PAPER, 7, 1)
	if sim.pocket != null: txt(Kit.smile, Vector2(40, y - 82), "口袋里：" + Defs.W[sim.pocket.w].cn + ("" if Defs.W[sim.pocket.w].k != "gun" else "，%d 发" % sim.pocket.am), 22, Kit.CYAN, 8)
	# 飘分
	for q in pts:
		var sp := st.cam.unproject_position(Vector3(q.p.x, 1.6, q.p.y)) ; txt(Kit.bang, sp + Vector2(0, -46 - q.t * 46), "+%d" % q.v, 34, Color(Kit.PAPER, clampf((.9 - q.t) * 4., 0., 1.)), 9 if q.t < .75 else 0, 1)
	# 只剩两个以内时指路
	if not sim.clear and left <= 2 and not sim.over and count:
		for a in sim.actors: if a.alive and a.team == 1 and a.t != "j": _arrow(a.pos, Kit.RED)
	if sim.clear and count: _arrow(sim.L.exit_p, Kit.YEL)
	if (sim.head == "radar" or sim.has("q_wall") > 0) and not sim.over:
		for a in sim.actors: if a.alive and a.team == 1: var q := st.cam.unproject_position(Vector3(a.pos.x, .8, a.pos.y)); draw_arc(q, 26, 0, TAU, 20, Color(Kit.RED, .8), 3., true); draw_line(q, q + Vector2.from_angle(a.ang) * 38, Color(Kit.RED, .8), 3., true)
	# 敌人快要开枪了：头顶的圈转满就开火
	if int(Store.d.set.get("cue", 1)) == 1 and not sim.over and not sim.clear:
		for a in sim.actors:
			if not a.alive or a.team != 1 or not a.see or a.boss != null or a.down > 0. or a.react <= 0. or a.react > 9.: continue
			a.set_meta("rm", maxf(a.get_meta("rm", 0.), a.react)); var q := st.cam.unproject_position(Vector3(a.pos.x, 2.1, a.pos.y)) + Vector2(0, -20); var k: float = 1. - a.react / float(a.get_meta("rm")); draw_circle(q, 17, Kit.INK); draw_arc(q, 11, -PI / 2, -PI / 2 + TAU * k, 24, Kit.YEL.lerp(Kit.RED, k), 7., true)
	# 标题
	if title_t > 0.: var k := clampf((2.2 - title_t) / .16, 0., 1.); var o := clampf(title_t / .3, 0., 1.); draw_set_transform(Vector2(0, S.y * .3), -.05, Vector2(1, k)); draw_rect(Rect2(-100, -60, S.x + 400, 118), Color(Kit.INK, .92 * o)); draw_rect(Rect2(-100, 58, S.x + 400, 8), Color(Kit.YEL, o)); draw_set_transform(Vector2.ZERO); draw_set_transform(Vector2(0, S.y * .3), -.05, Vector2.ONE); draw_string(Kit.smile, Vector2(110 - 60 * (1. - k), 24), title, 0, -1, 70, Color(Kit.PAPER, o)); draw_set_transform(Vector2.ZERO)
	if tip != "" and tip_t > 0. and dead_t < 0.: var a := clampf(tip_t * 3., 0., 1.); var fs := 34 if big else 26; var tw := Kit.noto.get_string_size(tip, 0, -1, fs).x; draw_rect(Rect2(S.x / 2. - tw / 2. - 22, S.y - 152, tw + 44, fs * 1.95), Color(Kit.INK, .88 * a)); draw_string(Kit.noto, Vector2(S.x / 2. - tw / 2., S.y - 152 + fs * 1.3), tip, 0, -1, fs, Color(Kit.PAPER, a))
	if sim.clear and count: txt(Kit.smile, Vector2(S.x / 2., S.y - 96), hold if hold != "" else "全清了，回车上去", 34, Kit.YEL, 11, 1)
	if dead_t > .28 and sim.over:
		var k := clampf((dead_t - .28) / .1, 0., 1.); draw_set_transform(S / 2. + Vector2(0, -40), -.12, Vector2.ONE * lerpf(2.4, 1., k)); var w2 := Kit.smile.get_string_size("全损", 0, -1, 170).x; draw_rect(Rect2(-w2 / 2. - 44, -150, w2 + 88, 200), Color(Kit.INK, k), false, 30.); draw_rect(Rect2(-w2 / 2. - 44, -150, w2 + 88, 200), Color(Kit.YEL, k), false, 14.); draw_string_outline(Kit.smile, Vector2(-w2 / 2., 12), "全损", 0, -1, 170, 30, Color(Kit.INK, k)); draw_string(Kit.smile, Vector2(-w2 / 2., 12), "全损", 0, -1, 170, Color(Kit.YEL, k)); draw_set_transform(Vector2.ZERO)
		txt(Kit.noto, Vector2(S.x / 2., S.y / 2. + 120), quip, 28, Kit.PAPER, 9, 1); txt(Kit.smile, Vector2(S.x / 2., S.y / 2. + 168), "R 或者左键，从这一层重来", 26, Kit.YEL, 8, 1)
	_cross(m)
func _bar(r: Rect2, k: float, c: Color): draw_rect(r.grow(4), Kit.INK); draw_rect(Rect2(r.position, Vector2(r.size.x * k, r.size.y)), c)
func _arrow(wp: Vector2, c: Color):
	var S := size; var q := st.cam.unproject_position(Vector3(wp.x, .6, wp.y)); var r := Rect2(Vector2(70, 110), S - Vector2(140, 230))
	if r.has_point(q): if c == Kit.YEL: var b := q + Vector2(0, -58 - 8 * sin(t * 7.)); draw_colored_polygon(PackedVector2Array([b + Vector2(-20, -18), b + Vector2(20, -18), b + Vector2(0, 12)]), Kit.INK); draw_colored_polygon(PackedVector2Array([b + Vector2(-13, -14), b + Vector2(13, -14), b + Vector2(0, 5)]), c)
	if r.has_point(q): return
	var ctr := S / 2.; var d := (q - ctr).normalized(); var k: float = minf(absf(r.size.x / 2. / d.x) if d.x != 0. else 1e9, absf(r.size.y / 2. / d.y) if d.y != 0. else 1e9); var e := ctr + d * k; var n := d.orthogonal()
	draw_colored_polygon(PackedVector2Array([e + d * 26, e - d * 14 + n * 22, e - d * 14 - n * 22]), Kit.INK); draw_colored_polygon(PackedVector2Array([e + d * 17, e - d * 9 + n * 14, e - d * 9 - n * 14]), c)
func _cross(q: Vector2):
	if big: draw_circle(q, 40, Color(Kit.YEL, .22)); draw_arc(q, 40, 0, TAU, 32, Kit.INK, 6., true); draw_arc(q, 40, 0, TAU, 32, Kit.YEL, 3., true)
	var c := Kit.PAPER; var p := sim.pl; var g := 9. + 26. * clampf(p.cd * 2.2, 0., 1.) * (1. if Defs.W[p.wid].k == "gun" else 0.)
	for i in 4: var d := Vector2.from_angle(i * PI / 2); draw_line(q + d * g, q + d * (g + 13), Kit.INK, 8., true)
	for i in 4: var d := Vector2.from_angle(i * PI / 2); draw_line(q + d * (g + 1), q + d * (g + 12), c, 4., true)
	draw_circle(q, 4.5, Kit.INK); draw_circle(q, 2.6, Kit.RED)
	if sim.dash_cd > 0.: var k := 1. - clampf(sim.dash_cd / Defs.DASH_CD, 0., 1.); draw_arc(q, 32, -PI / 2, TAU - PI / 2, 40, Color(Kit.INK, .6), 7., true); draw_arc(q, 32, -PI / 2, -PI / 2 + TAU * k, 40, Kit.YEL, 4., true)
