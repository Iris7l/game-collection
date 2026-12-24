extends Node3D
## 界面截图：-- 前缀 步骤...
var g; var out := ""; var k := 0
func shot(n):
	for i in 3: await get_tree().process_frame
	await get_tree().create_timer(.5, true, false, true).timeout
	g.yaw = g.yaw_; g.pitch = g.pitch_; g.dist = g.dist_; g.tgt = g.tgt_
	RenderingServer.render_loop_enabled = true
	for i in 2: await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("%s_%s.png" % [out, n]); RenderingServer.render_loop_enabled = false; print("shot ", n)
func _ready():
	RenderingServer.render_loop_enabled = false; var a = OS.get_cmdline_user_args(); out = a[0]; Save.path = "user://test.json"; g = Game.new(); add_child(g)
	if not is_instance_valid(g.ui) or not g.ui.has_method("show_title"): get_tree().quit(); return
	if "stars" in a: for id in ["g1", "g2", "g3", "s1"]: Save.d.stars[id] = [7, 3, 5, 1][k % 4]; k += 1
	for s in a.slice(1):
		match s:
			"title": await get_tree().create_timer(2.0, true, true).timeout; g.ui.show_title(); await shot(s)
			"mail": Save.d.stars = {g1 = 7, g2 = 3, g3 = 5, g4 = 1}; g.ui.mailbox(); await shot(s); g.ui.close()
			"letter": g.play_level("g5"); await shot(s); g.ui.close()
			"build": g.play_level("g5", false); g.ui._load(Sketch.of("g5").bp); g.b.sel = 25; g.ui._pick(25); g.b.rebuild(); g.ui.toast(Levels.DATA.g5.tip, 9); await shot(s)
			"sim":
				g.launch(); g.ui.toast_t = 0; g.pilot = Pilot.new(Sketch.of("g5").script, g)
				while g.w.time < 4: await get_tree().physics_frame
				await shot(s)
			"win": g.result = {stars = 5, time = 32.0, cost = 71, broken = 212, lost = 3}; g.state = "over"; g.ui.show_result(true); await get_tree().create_timer(1.3, true, false, true).timeout; await shot(s)
			"fail": g.last_msg = "发条心碎了"; g.state = "over"; g.ui.show_result(false); await shot(s)
			"exp": g.exp_start(); await shot(s)
			"crate": g.result = {stars = 1, time = 32.0, cost = 71, broken = 212, lost = 3}; g.exp_.depth = 1; g.state = "over"; g.ui.show_result(true); await shot(s)
			"box": g.sandbox("grass"); g.launch(); Levels.spawn_set("城堡", g.s, Vector3(0, 0, -6)); Levels.spawn_set("羊群", g.s, Vector3(5, 0, 8)); g.cam_to(Vector3(0, 2, 2), .5, .4, 36); g.follow = false; await shot(s)
			"set": g.ui.pause(); await shot(s); g.ui.close()
			"theme": g.ui.themes(); await shot(s); g.ui.close()
			"end": g.ui.ending(); await shot(s); g.ui.close()
	get_tree().quit()
