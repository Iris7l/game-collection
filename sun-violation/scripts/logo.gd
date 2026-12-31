class_name Logo extends Control
# 手绘标题字：像歪贴在挡风玻璃上的罚单
func _ready() -> void: mouse_filter = MOUSE_FILTER_IGNORE
func _process(_d: float) -> void: queue_redraw()
func _draw() -> void:
	var t := Time.get_ticks_msec() * 0.001; var s := "太阳违停"; var x := 0.0
	for i in 4:
		var dead := i < 2; draw_set_transform(Vector2(x + 58, 92 + sin(t * 1.6 + i * 0.8) * 3.0), [-0.07, 0.05, -0.04, 0.06][i] + (0.03 * sin(t * 2.0 + i) if not dead else 0.0), Vector2.ONE * (1.2 if dead else 1.12)); var c := Color("ffd21f") if dead else Color("fff4d8")
		draw_string_outline(G.f_head, Vector2(-56, 44), s[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 118, 34, Color("120a18")); draw_string_outline(G.f_head, Vector2(-56, 44), s[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 118, 12, Color("ff5a1f") if dead else Color("ff7a2a")); draw_string(G.f_head, Vector2(-56, 44), s[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 118, c); x += 134 if dead else 124
	draw_set_transform(Vector2(24, 196), -0.03); draw_rect(Rect2(-14, -30, 300, 42), Color("120a18")); draw_string(G.f_num, Vector2(0, 2), "SUN  VIOLATION", HORIZONTAL_ALIGNMENT_LEFT, -1, 36, Color("ff7a2a"))
