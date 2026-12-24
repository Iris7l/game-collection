extends Node3D
func _ready(): run()
func run():
	for sl in [.3, .5]:
		for wh in ["wheel", "bigwheel"]:
			var w = World.new(); add_child(w); var s = Stage.new(); s.w = w; w.stage = s; w.add_child(s); s.size = Vector2(20, 60); s.mesa(0, -30, 30, 15, sl * 20 / 1.5, 20); s.build_ground(); s.finish()
			var bp = Sketch.cart(-1, 1, 0, wh); var m = Machine.create(w, bp, Transform3D(Basis.IDENTITY, Vector3(0, s.height(0, 8) - Blueprint.bottom(bp) + .05, 8))); w.running = true; m.script_keys = {KEY_W: true}; var L = ""
			for i in 300:
				await get_tree().physics_frame
				if i % 50 == 49: var hb = m.parts[3].head.body; L += " z%.1f v%.1f w%.1f |" % [m.core_pos().z, m.core_vel().length(), hb.angular_velocity.length()]
			print(sl, wh, L, " mass ", m.mass); m.dispose(); w.queue_free(); await get_tree().process_frame
	get_tree().quit()
