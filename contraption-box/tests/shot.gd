extends Node3D
## 截图：-- 关卡 时间1,时间2 [build] [yaw,pitch,dist]
func _ready(): run()
func run():
	RenderingServer.render_loop_enabled = false
	var a = OS.get_cmdline_user_args(); var id = a[0]; var ts = a[1].split(","); var out = a[2]; var cam = a[3].split(",") if a.size() > 3 else null
	var g = Game.new(); g.no_ui = true; add_child(g); g.mode = "camp"; g.lid = id; g._open_level(); var q = Sketch.of(id); g.b.bp = q.bp; g.b.allowed = []; g.b.cur = ""; g.to_build()
	var k = 0
	for t in ts:
		var T = float(t)
		if T >= 0 and g.state == "build": g.launch(q.script)
		if cam: g.follow = cam.size() > 3; g.cam_to(g.tgt_ if g.follow else Vector3(0, 2, 0), float(cam[0]), float(cam[1]), float(cam[2]))
		if T >= 0: while g.w.time < T: await get_tree().physics_frame
		g.yaw = g.yaw_; g.pitch = g.pitch_; g.dist = g.dist_; g.tgt = g.tgt_
		RenderingServer.render_loop_enabled = true
		for i in 2: await get_tree().process_frame
		await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("%s_%d.png" % [out, k]); k += 1; RenderingServer.render_loop_enabled = false; print("shot ", t, " fig ", g.w.figures.size(), " draw ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), " tris ", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
	get_tree().quit()
