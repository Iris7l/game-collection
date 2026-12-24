extends Node3D
func _ready(): run()
func run():
	for id in Levels.ALL_ORDER:
		var w = World.new(); add_child(w); var s = Stage.new(); s.w = w; w.stage = s; w.add_child(s); var t = Time.get_ticks_msec()
		Levels.build(id, s); s.finish(); t = Time.get_ticks_msec() - t; w.running = true
		var n0 = 0
		for k in s.structs: n0 += s.structs[k].n
		var a = Time.get_ticks_usec()
		for i in 120: await get_tree().physics_frame
		a = (Time.get_ticks_usec() - a) / 120000.0; var fr = ""
		for k in s.structs: if s.frac(k) > .0: fr += " %s:%.2f" % [k, s.frac(k)]
		var fig = 0
		for f in w.figures: if not f.down: fig += 1
		print(id, " build %dms chunks %d figs %d/%d goals %d step %.1fms bodies %d SELFBREAK[%s]" % [t, n0, fig, w.figures.size(), s.goals.size(), a, w.bodies.size(), fr]); w.queue_free(); await get_tree().process_frame
	get_tree().quit()
