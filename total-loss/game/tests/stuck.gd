extends SceneTree
func _initialize():
	var a := {}
	for x in OS.get_cmdline_user_args(): var p = x.split("="); a[p[0]] = p[1] if p.size() > 1 else "1"
	var L := Campaign.load_level(Campaign.idx(a.lv))
	for sd in int(a.get("n", "2")):
		var s := Sim.new(L, sd + 1); var b := Bot.new(s, .2, sd); s.god = true; var i := 0
		while i < 120 * 90 and not s.clear: var q = b.think(); s.tick(q[0], q[1], q[2]); i += 1
		if not s.clear:
			print("seed ", sd + 1, " me ", s.pl.pos, " wid ", s.pl.wid, s.pl.ammo)
			for e in s.actors: if e.alive and e.team == 1: print("  剩 ", e.t, " ", e.pos, " 房", L.cell(int(e.pos.x), int(e.pos.y)), " st ", e.st, " see ", e.see, " down ", e.down)
	quit()
