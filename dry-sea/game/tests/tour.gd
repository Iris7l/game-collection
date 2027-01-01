extends Node
var t0 := 0
func _process(_d: float) -> void:
	var t := Time.get_ticks_msec()
	if t - t0 > 1500: print("图 慢帧 ", t - t0, " 于 ", t)
	t0 = t
## 把队伍直接送到各处，拍一张。参数：输出目录 地点,偏x,偏z,转角,远近,几点 …
func _ready() -> void:
	var l := OS.get_cmdline_user_args(); var dir := l[0]; Main.boot = {"start": 0, "seed": 5, "hud": false}
	var m: Main = load("res://core/main.gd").new(); print("图 起 ", Time.get_ticks_msec()); add_child(m); print("图 装好 ", Time.get_ticks_msec()); RenderingServer.render_loop_enabled = false; await get_tree().process_frame; await get_tree().process_frame
	for s in l.slice(1):
		var q := s.split(","); var p: Vector3 = Region.places[q[0]].pos if Region.places.has(q[0]) else Vector3.ZERO; p += Vector3(float(q[1]), 0, float(q[2])); p = World.on_ground(p); var t := Time.get_ticks_msec()
		G.day = 1.0 + float(q[5]) / 24.0; G.paused = false; var i := 0; RenderingServer.render_loop_enabled = false
		for x in G.us(): var a := G.act(x.id); a.halt(); a.position = World.on_ground(p + Vector3(i * 1.6, 0, i)); x.pos = a.position; i += 1
		m.cam.yaw = deg_to_rad(float(q[3])); m.cam.dist = float(q[4]); m.cam.want = m.cam.dist; m.cam.jump(p); m.arrive(); print("图 到 ", Time.get_ticks_msec())
		var t2 := Time.get_ticks_msec(); m.world.air = World.AIR[World.biome(p.x, p.z)].duplicate()
		for k in 40: await get_tree().process_frame; m.cam.target = p
		var t3 := Time.get_ticks_msec(); RenderingServer.render_loop_enabled = true
		for k in 4: await get_tree().process_frame; m.cam.target = p
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_jpg("%s/w_%s_%s.jpg" % [dir, q[0], q[5]], 0.88)
		print("图 ", q[0], " 备地 ", t2 - t, " 毫秒，出图 ", Time.get_ticks_msec() - t3, " 毫秒，三角 ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000, "k，绘制 ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), "，在场 ", G.actors.size())
	get_tree().quit()
