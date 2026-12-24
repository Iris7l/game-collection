extends Node3D
func _ready(): run()
func run():
	var w = World.new(); add_child(w); var s = Stage.new(); s.w = w; w.stage = s; w.add_child(s); s.size = Vector2(30, 40); s.build_ground()
	s.begin("墙", 0, -8); s.wall(-6, 0, 6, 0, 6); s.end(); w.running = true
	for i in 6:
		var b = w.fire_ball(Vector3(-4 + i * 1.6, 2.5, 4), Vector3(0, 1, -28), true); b.chunks[0].hit = 2.2
		for k in 90:
			await get_tree().physics_frame
			var L = []
			for e in w._dq: L.append("%s hp%.0f d%.0f" % [e[0].id, e[0].hp, e[1]])
			if L: print(i, " t", k, " v", b.linear_velocity.snapped(Vector3.ONE * .1) if is_instance_valid(b) else "-", " pv ", b.pv.snapped(Vector3.ONE * .1) if is_instance_valid(b) else "-", " ", L.slice(0, 7), " frac %.2f broken %d" % [s.frac("墙"), w.stats.broken])
	print("END frac ", s.frac("墙"), " broken ", w.stats.broken); get_tree().quit()
