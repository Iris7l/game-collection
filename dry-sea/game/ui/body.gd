class_name BodyFig extends Control
## 七部位小人：颜色表示伤势，斜线是流血，白边是已包扎，空心是缺失，铁灰是义肢
var p: Person
const R := {"头": Rect2(11, 0, 8, 9), "胸": Rect2(8, 10, 14, 10), "腹": Rect2(9, 21, 12, 8), "左臂": Rect2(23, 10, 5, 18), "右臂": Rect2(2, 10, 5, 18), "左腿": Rect2(16, 30, 6, 20), "右腿": Rect2(8, 30, 6, 20)}
func _init(who: Person = null, s := 1.0) -> void:
	p = who
	custom_minimum_size = Vector2(34, 51) * s
	size_flags_vertical = Control.SIZE_SHRINK_CENTER
	mouse_filter = Control.MOUSE_FILTER_PASS
static func shade(v: float) -> Color:
	if v >= 95.0: return Color(0.60, 0.62, 0.55)
	if v > 60.0: return Color(0.66, 0.62, 0.44)
	if v > 25.0: return Color(0.80, 0.56, 0.27)
	if v > 0.0: return Color(0.78, 0.36, 0.22)
	return Color(0.52, 0.10, 0.10)
func _draw() -> void:
	if p == null: return
	var s := size.y / 51.0
	var beat := 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.008)
	for q in R:
		var r := Rect2(R[q].position * s, R[q].size * s)
		if p.lost.has(q):
			if p.lost[q] == "": draw_rect(r, Color(0.35, 0.33, 0.30), false, 1.0)
			else:
				draw_rect(r, Color(0.52, 0.36, 0.20) if p.lost[q] == "木制" else Color(0.45, 0.52, 0.56))
				draw_line(r.position, r.end, Color(0.1, 0.1, 0.1), 1.0)
			continue
		draw_rect(r, shade(p.hp[q] / p.hp_max * 100.0))
		if p.bandaged.has(q): draw_rect(r.grow(-0.5), Color(0.93, 0.90, 0.82), false, 1.5)
		if p.bleed.get(q, 0.0) > 0.002: draw_rect(r, Color(0.9, 0.05, 0.03, 0.35 + 0.5 * beat))
	var b := Rect2(size.x - 2.0, 0, 2.0, size.y)
	draw_rect(b, Color(0.2, 0.05, 0.05))
	var h := size.y * clampf(p.blood / 100.0, 0, 1)
	draw_rect(Rect2(b.position.x, size.y - h, 2.0, h), Color(0.75, 0.16, 0.13))
func _process(_d: float) -> void:
	if p and is_visible_in_tree() and Engine.get_process_frames() % 6 == 0: queue_redraw()
func _get_tooltip(_at: Vector2) -> String:
	if p == null: return ""
	var o := "血量 %d\n" % int(p.blood)
	for q in Rules.PARTS:
		o += "%s　%s%s%s\n" % [q, ("缺失" if p.lost[q] == "" else p.lost[q] + "义肢") if p.lost.has(q) else str(int(p.hp[q])), "　流血" if p.bleed.get(q, 0.0) > 0.002 else "", "　已包扎" if p.bandaged.has(q) else ""]
	return o.strip_edges()
