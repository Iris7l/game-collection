extends Node
## 拍一排证件照拼成一张图。参数：输出
func _ready() -> void:
	RenderingServer.render_loop_enabled = false
	var r := RandomNumberGenerator.new(); r.seed = 7
	var f := Face.new(); add_child(f); f.vp.size = Vector2i(264, 312); var L := []
	for i in 12:
		var p := Person.make(20, r, "砍刀", "布"); p.id = 9000 + i; p.faction = "平民"; p.sex = "男" if i % 2 == 0 else "女"
		Look.roll(p, r)
		p.look.dress = p.look.dress.filter(func(d): return not Look.HATS.has(d[0]) and d[0] != "兜帽")
		if i in [1, 6]: p.look.dress.append(["兜帽", "灰麻", ""])
		if i in [2, 7]: p.look.dress.append(["头巾", ["锈红", "盐白"][i % 2], ""])
		p.look["编"] = i
		if i % 4 == 2: p.hp["左腿"] = 10.0; p.hp["腹"] = 15.0
		if OS.get_cmdline_user_args().size() > 1: p.look.dress = p.look.dress.filter(func(d): return not Look.HATS.has(d[0]) and d[0] != "兜帽"); p.sex = "男" if i < 6 else "女"; p.look.hair = ["短发1", "短发2", "短发3", "短发4", "寸头", "齐发2", "披发", "马尾", "短发1", "短发2", "束发", "短发4"][i]; p.look.erase("beard")
		L.append(p); f.want(p)
	RenderingServer.render_loop_enabled = true
	while Face.shots.size() < 12: await get_tree().process_frame
	var o := Image.create(264 * 6, 312 * 2, false, Image.FORMAT_RGB8)
	for i in 12:
		var q: Image = Face.shots[9000 + i].get_image(); q.convert(Image.FORMAT_RGB8); o.blit_rect(q, Rect2i(0, 0, 264, 312), Vector2i(i % 6 * 264, i / 6 * 312))
	o.save_jpg(OS.get_cmdline_user_args()[0], 0.92); print("图好了"); get_tree().quit()
