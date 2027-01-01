extends Node
## 量各步耗时：参数为地点名
func _ready() -> void:
	Main.boot = {"start": 0, "seed": 5}; var m: Main = load("res://core/main.gd").new(); add_child(m); await get_tree().process_frame
	for q in OS.get_cmdline_user_args():
		var p: Vector3 = Region.places[q].pos; var t := Time.get_ticks_usec(); var lap := func(s: String): print("图 ", q, " ", s, " ", (Time.get_ticks_usec() - t) / 1000, " 毫秒"); t = Time.get_ticks_usec()
		for x in G.us(): var a := G.act(x.id); a.halt(); a.position = p; x.pos = p
		m.cam.jump(p)
		t = Time.get_ticks_usec(); Nav.hurry(p, 1); print("图 ", q, " 寻路九块 ", (Time.get_ticks_usec() - t) / 1000)
		t = Time.get_ticks_usec(); Region.stream(p, 60.0, true); print("  图 房屋 ", (Time.get_ticks_usec() - t) / 1000)
		t = 0
		t = Time.get_ticks_usec(); m.wilds.stream(p, true); print("  图 草木全部 ", (Time.get_ticks_usec() - t) / 1000)
		t = Time.get_ticks_usec(); m.far.gather(true); print("  图 人 ", (Time.get_ticks_usec() - t) / 1000, " 在场 ", G.actors.size())
		t = Time.get_ticks_usec(); m.stream_t = 0.0; m._stream(1.0); print("  图 平时载入一次 ", (Time.get_ticks_usec() - t) / 1000.0)
		t = Time.get_ticks_usec(); for i in 12: t = Time.get_ticks_usec(); await get_tree().process_frame; print("  图 一帧 ", (Time.get_ticks_usec() - t) / 1000.0, " 待烘 ", Nav.pending.size(), " ", m.cost); m.cost = {"人": 0.0, "想": 0.0, "路": 0.0}
	get_tree().quit()
