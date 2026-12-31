extends SceneTree
func _initialize():
	var t := "room A office\nroom B lab\nroom C hall\ndoor A B .5\nglass B C .2 .6\ndry A C .5 .7\npD desk\npT cabinet\nw1 pistol\nmap\nAAAAAAAABBBBBBBB\nAAAAAAAABBBBBBBB\nAAAAAAAABBBBBBBB\nAAAAAAAABBBBBBBB\nAAAAAAAABBBBBBBB\nCCCCCCCCCCCCCCCC\nCCCCCCCCCCCCCCCC\nCCCCCCCCCCCCCCCC\nents\n................\n.P1.......g.....\n....D.......m*..\n................\n..........T.....\n................\n...s*.....d%....\n................\nend"
	var L := Level.parse(t); print(L.err, L.spawns.size())
	var h := []
	for rep in 2:
		var s := Sim.new(L, 7); var t0 := Time.get_ticks_usec(); var n := 0; var r2 := RandomNumberGenerator.new(); r2.seed = 5; var mv := Vector2.RIGHT
		for i in 2400:
			if i % 40 == 0: mv = Vector2.from_angle(r2.randf() * TAU)
			s.god = true; s.tick(mv, s.pl.pos + mv, (1 if i % 30 < 3 else 0) | (4 if i % 90 == 0 else 0) | (2 if i % 200 == 0 else 0)); n += s.ev.size()
		print("us/tick ", (Time.get_ticks_usec() - t0) / 2400., " ev ", n, " kills ", s.kills, " ", s.how, " score ", s.score, " ", s.pl.pos); h.append([s.score, s.pl.pos])
	print("det ", h[0] == h[1]); quit()
