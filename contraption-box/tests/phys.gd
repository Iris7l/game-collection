extends Node3D
func _ready(): run()
func bp_cart() -> Array:
	var B = Blueprint; var L = [B.entry("core", Vector3i.ZERO), B.entry("wood", Vector3i(0,0,-1)), B.entry("wood", Vector3i(0,0,1))]
	for z in [-1, 1]: for s in [-1, 1]: L.append(B.entry("wheel", Vector3i(s, 0, z), Db.up_index(Vector3(s,0,0)) * 4, Vector3i(0,0,z)))
	L.append(B.entry("ram", Vector3i(0,0,-2), Db.up_index(Vector3.FORWARD) * 4, Vector3i(0,0,-1)))
	return L
func run():
	for test in ["fwd", "turn", "hinge", "rotor", "piston", "collapse", "copter"]:
		var w = World.new(); add_child(w); var s = Stage.new(); s.w = w; w.stage = s; w.add_child(s); s.size = Vector2(40, 60); s.build_ground(); s.finish()
		var bp = bp_cart(); var B = Blueprint
		match test:
			"hinge": bp = [B.entry("core", Vector3i.ZERO), B.entry("weight", Vector3i(0,-1,0)), B.entry("hinge", Vector3i(0,1,0)), B.entry("wood", Vector3i(0,2,0))]
			"rotor": bp = [B.entry("core", Vector3i.ZERO), B.entry("weight", Vector3i(0,-1,0)), B.entry("rotor", Vector3i(0,1,0)), B.entry("beam", Vector3i(0,2,0))]
			"piston": bp = [B.entry("core", Vector3i.ZERO), B.entry("weight", Vector3i(0,-1,0)), B.entry("piston", Vector3i(0,1,0)), B.entry("wood", Vector3i(0,2,0))]
			"copter": bp = [B.entry("core", Vector3i.ZERO), B.entry("gyro", Vector3i(0,1,0)), B.entry("wood", Vector3i(1,0,0)), B.entry("wood", Vector3i(-1,0,0)), B.entry("prop", Vector3i(1,1,0)), B.entry("prop", Vector3i(-1,1,0))]
			"collapse":
				s.begin("t", 0, -8); s.tower(0, 0, 8); s.wall(2, 0, 8, 0, 4, {battle = true}); s.wall(-8, 0, -2, 0, 4, {battle = true}); s.end()
		var lo = B.bottom(bp); var m = Machine.create(w, bp, Transform3D(Basis.IDENTITY, Vector3(0, s.height(0, 8) - lo + .05, 8))); w.running = true
		var keys = {fwd = [KEY_W], turn = [KEY_A], hinge = [KEY_Z], rotor = [KEY_E], piston = [KEY_C], collapse = [KEY_W], copter = [KEY_SPACE]}[test]
		for k in keys: m.script_keys[k] = true
		var log = ""; var t0 = Time.get_ticks_usec(); var worst = 0.0
		for i in 240 if test != "collapse" else 480:
			var a = Time.get_ticks_usec(); await get_tree().physics_frame; worst = maxf(worst, Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000)
			if i % 60 == 59: 
				var c = m.core.head; var q = m.parts[3].head if test == "hinge" or test == "piston" or test == "rotor" else c
				log += " %s" % [q.pos().snapped(Vector3.ONE * .01) if c.alive else "DEAD"]
				if test == "turn": log += " yaw%.2f" % c.gx().basis.get_euler().y
				if test == "hinge": log += " ang%.2f" % m.parts[2].ang
				if test == "rotor": log += " w%.1f" % m.parts[3].head.body.angular_velocity.y
				if test == "collapse": log += " f%.2f n%d hp%d" % [s.frac("t"), w.bodies.size(), m.alive_parts()]
		print(test, log, " worst %.1fms" % worst); m.dispose(); w.queue_free(); await get_tree().process_frame
	get_tree().quit()
