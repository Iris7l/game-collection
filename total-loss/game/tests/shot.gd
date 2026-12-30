extends Node3D
# 单关截图：lv=文件 th=配色 t=秒数列表 bot=种子 out=前缀
var a := {}; var st: Stage; var s: Sim; var ts := []; var ov: ColorRect
func _ready():
	for x in OS.get_cmdline_user_args(): var p = x.split("="); a[p[0]] = p[1] if p.size() > 1 else "1"
	var L: Level; var th: String = a.get("th", "proving")
	if a.has("i"): L = Campaign.load_level(int(a.i)); th = Campaign.CH[int(a.i) / Campaign.N].id
	else: L = Level.parse(FileAccess.get_file_as_string(a.lv))
	s = Sim.new(L, int(a.get("seed", "3")), a.get("head", "stock")); s.god = a.has("god"); st = Stage.new(); add_child(st); st.build(L, th); st.reset(s)
	var cl := CanvasLayer.new(); add_child(cl); ov = ColorRect.new(); ov.set_anchors_preset(15); ov.mouse_filter = 2; var m := ShaderMaterial.new(); m.shader = load("res://shaders/screen.gdshader"); ov.material = m; cl.add_child(ov)
	for x in a.get("t", "0.1").split(","): ts.append(float(x))
	if a.has("w"): s.give(s.pl, a.w)
	if a.has("zoom"): st.zoom = float(a.zoom)
	_run()
func _run():
	var tt := 0.; var k := 0; var bot := Bot.new(s)
	for i in 4000:
		if ts.is_empty(): break
		for j in 4:
			var q = bot.think() if a.has("bot") else [Vector2.ZERO, s.pl.pos + Vector2(3, 0), 0]
			s.tick(q[0], q[1], q[2]); st.aim = q[1]
			for e in s.ev: st.on(e)
		tt += 4. / 120.; st.frame(4. / 120., 1.)
		if tt >= ts[0]:
			ov.material.set_shader_parameter("slow", 1. if s.slow else 0.); ov.material.set_shader_parameter("dead", 0. if s.pl.alive else 1.)
			await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("%s%d.png" % [a.get("out", "/tmp/s"), k]); k += 1; ts.pop_front(); print("t=%.1f kills %d/%d score %d alive %s %s" % [tt, s.kills, s.total, s.score, s.pl.alive, s.how])
		elif tt > ts[0] - .02: await get_tree().process_frame
	get_tree().quit()
