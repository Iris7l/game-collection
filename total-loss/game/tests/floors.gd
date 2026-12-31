extends SceneTree
# 每一层：读图、摆家具、报错、可达性，再让机器人打一遍
func _initialize():
	var a := {}
	for x in OS.get_cmdline_user_args(): var p = x.split("="); a[p[0]] = p[1] if p.size() > 1 else "1"
	var part := int(a.get("part", "0")); var of := int(a.get("of", "1")); var k := 0; var only = a.get("lv", "").split(",", false)
	for i in Campaign.LV.size():
		for f in Campaign.floors(i):
			k += 1; var id: String = Campaign.LV[i].id + ["", "b", "c", "d"][f]; if k % of != part or (not only.is_empty() and not id in only): continue
			var L := Campaign.load_level(i, f, a.has("hard")); var bad := []; var s0 := Sim.new(L, 1)
			for q in L.spawns: if Defs.E[q.t].run > 0. and s0.path_to(L.start, q.p).is_empty(): bad.append("%s不通(%d,%d)" % [q.t, q.p.x, q.p.y])
			for q in L.items: if s0.path_to(L.start, q.p).is_empty() and q.p.distance_to(L.start) > 1.: bad.append("%s不通" % q.id)
			if s0.path_to(L.start, L.exit_p).is_empty(): bad.append("出口不通")
			if Campaign.has_tape(i) and L.tape_p != Vector2.ZERO and s0.path_to(L.start, L.tape_p).is_empty(): bad.append("带子不通")
			var o := ""; var w := 0; var N := int(a.get("n", "1"))
			for sd in N:
				var m := {_react=float(a.get("rk", "1"))} if not a.has("dif") else Campaign.ease(i, a.has("hard"), int(a.dif)); var s := Sim.new(L, sd + 1, a.get("head", "stock"), m); var b := Bot.new(s, float(a.get("react", ".2")), sd); s.god = a.has("god"); var ti := 0.
				for z in 120 * int(a.get("t", "150")): var q = b.think(); s.tick(q[0], q[1], q[2]); ti += Defs.DT; if s.clear or s.over: break
				w += int(s.clear); o += " %s%.0fs/%d" % ["过" if s.clear else ("死" if s.over else "超时"), ti, s.kills]; if s.over and a.has("kil"): o += "<%s@%d,%d t%.1f>" % [s.killer, s.pl.pos.x, s.pl.pos.y, ti]
				if not s.clear and not s.over and a.has("why"): o += str(s.actors.filter(func(q): return q.alive and q.team == 1).slice(0, 3).map(func(q): return "%s %d,%d %s" % [q.t, q.pos.x, q.pos.y, q.st]))
			print("%s %dx%d 敌%d 胜%d/%d%s %s %s" % [id, L.w, L.h, L.spawns.size(), w, N, o, L.err, bad])
	quit()
