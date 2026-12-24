extends Node3D
## 自动验证：用外公的草图打每一关。参数：关卡 id 列表
func _ready(): run()
func run():
	var ids = Array(OS.get_cmdline_user_args()); if ids.is_empty(): ids = Levels.ALL_ORDER
	for id0 in ids:
		var id = id0.left(2); seed(int(Time.get_ticks_usec()))
		var g = Game.new(); g.no_ui = true; add_child(g); g.mode = "camp"; g.lid = id; g._open_level(); var q = Sketch.of(id0); if q.bp.is_empty(): print(id, " 无草图"); g.queue_free(); continue
		g.b.allowed = Levels.unlocked_parts(id); g.b.bp = q.bp; g.b.visible = true; var bad = q.bp.filter(func(e): return e.id != "core" and not e.id in g.b.allowed).map(func(e): return e.id)
		g.to_build(); g.launch(q.script); var tr = ""; var mx = 0.0; var wall = Time.get_ticks_msec(); var n = 0
		while g.state == "sim" and g.w.time < (90): 
			await get_tree().physics_frame; n += 1
			if n % 300 == 0:
				var q9 = g.m.core_pos(); var ht = g.goals.find("心"); var am = 0; for k9 in g.m.parts: am += int(k9.ammo)
				tr += " %.0f,%.0f,%.0f(%d%s)" % [q9.x, q9.y, q9.z, am, "" if ht.is_empty() else "|%.0f,%.0f,%.0f" % [ht[0].pos().x, ht[0].pos().y, ht[0].pos().z]]
		for k in g.s.structs: var bb = g.s.structs[k].body; tr += "  {%s %.2f %s}" % [k, g.s.frac(k), (["fixed" if bb.fixed else "loose", "mover" if bb.mover else "-", bb.chunks.size(), g.s.structs[k].n] if is_instance_valid(bb) else "freed")]
		for f9 in g.w.figures: if f9.kind in ["king"]: tr += " KING %s home %s down %s" % [f9.global_position.snapped(Vector3.ONE*.1), f9.home, f9.down]
		var prog = g.goals.state.map(func(x): return snappedf(x.p, .01)); var ok = g.goals.complete()
		print("%s %s t=%.1f cost=%d/%d parts=%d stars=%s locked=%s orphan=%s prog=%s %s ms/f=%.2f alive=%d lost=%s broken=%d\n      %s" % [id0, "OK  " if ok else "FAIL", g.w.time, Blueprint.cost(q.bp), Levels.info(id).budget, q.bp.size(), g.result.get("stars", 0) if ok else 0, bad, Blueprint.solve(q.bp).orphans, prog, g.last_msg, float(Time.get_ticks_msec() - wall) / maxi(n, 1), g.m.alive_parts(), g.result.get("lost","-"), g.w.stats.broken, tr])
		g.clear(); g.queue_free(); await get_tree().process_frame
	get_tree().quit()
