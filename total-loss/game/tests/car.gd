extends SceneTree
func _initialize():
	var L := Campaign.load_level(9, 2, false); var s := Sim.new(L, 1); s.god = true; var b := Bot.new(s, .2, 0)
	for z in 120 * 40:
		var q = b.think(); s.tick(q[0], q[1], q[2])
		if z > 120 * 25 and z % 12 == 0: print("%.1f p %.1f,%.1f v %.1f ang %.2f mv %.2f stun %.1f stuck %.1f path %d k %d" % [z / 120., s.pl.pos.x, s.pl.pos.y, s.pl.vel.length(), s.pl.ang, q[0].angle(), s.stun, b.stuck, b.path.size(), s.kills], " tg ", b.ctg.pos if b.ctg else "", " ", b.ctg.pos.distance_to(s.pl.pos) if b.ctg else "")
	for q in s.actors: if q.t == "m": print(q.pos, q.r, " ", q.down, " ", q.extra, " ", Geometry2D.get_closest_point_to_segment(q.pos, s.pl.pos, s.pl.pos + Vector2(.7, 0)).distance_to(q.pos))
	print(s.actors.filter(func(q): return q.alive and q.team == 1).map(func(q): return [q.t, q.pos, q.st])); print(L.props.filter(func(q): return not q.light and not q.flat).map(func(q): return "%s %.1f,%.1f" % [q.id, q.p.x, q.p.y]))
	quit()
