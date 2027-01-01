extends Node
## 大世界的界面：地图、对话、指路、买卖、势力。参数：输出目录
var m: Main
func snap(d: String, n: String) -> void:
	for i in 6: await get_tree().process_frame
	RenderingServer.render_loop_enabled = true
	for i in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg("%s/x_%s.jpg" % [d, n], 0.9)
	print("图 ", n); RenderingServer.render_loop_enabled = false
func _ready() -> void:
	var d: String = OS.get_cmdline_user_args()[0]; Main.boot = {"start": 1, "seed": 5}; m = load("res://core/main.gd").new(); add_child(m); RenderingServer.render_loop_enabled = false
	await get_tree().process_frame
	var k: Person = G.people.values().filter(func(x): return x.work == "远货帐")[0]; var i := 0
	for x in G.us(): var a := G.act(x.id); a.halt(); a.position = World.on_ground(k.pos + Vector3(2.0 + i, 0, 1.0)); x.pos = a.position; i += 1
	m.cam.dist = 22.0; m.cam.want = 22.0; m.cam.jump(k.pos); m.arrive(); G.money = 900; G.add("盐", 20); G.add("灯胶", 4); Realm.look_around(); G.flags["听说_观潮台"] = true; G.flags["见过_贝村"] = true; G.flags["见过_白仓"] = true
	G.paused = true; var t: Actor = G.act(k.id); var a: Actor = G.act(G.us()[0].id)
	MapView.span = 8192.0; m.hud.open("地图"); await snap(d, "地图"); m.hud.close(); MapView.span = 1800.0; m.hud.open("地图"); await snap(d, "近图"); get_tree().quit(); return
	var s: Person = G.people[G.facs["守潮会"]["首领"]]; m.hud.close(); m.talker.who = a; m.talker.npc = a; G.people[s.id].pos = s.home; m.far.wake(s); m.talker.npc = G.act(s.id); m.talker._main(m.talker._greet()); await snap(d, "潮官")
	get_tree().quit()
