extends SceneTree
func _initialize():
	var tot := 0; var bad := 0; var t0 := Time.get_ticks_msec(); var wins := 0; var tm := 0.
	for n in range(1, 13): for sd in [1, 2]:
		var g = Gen.floor_(n, sd * 31)
		tot += 1
		if g.is_empty(): bad += 1; continue
		var L: Level = g[0]; var s := Sim.new(L, sd); var b := Bot.new(s, .16); var ok := false
		for i in 120 * 90:
			var q = b.think(); s.tick(q[0], q[1], q[2]); if s.clear or s.over: ok = s.clear; break
		print("n%d %s %dx%d 敌%d 道具%d -> %s %.0fs 杀%d %s" % [n, g[1], L.w, L.h, L.spawns.size(), L.props.size(), "过" if ok else ("死" if s.over else "超时"), s.time, s.kills, s.how]); wins += int(ok)
	print("bad %d/%d wins %d  ms %d" % [bad, tot, wins, Time.get_ticks_msec() - t0]); quit()
