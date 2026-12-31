extends SceneTree
# 站着不动会不会一开局就被打：标准难度，报 6 秒内会散架的层
func _initialize():
	for i in Campaign.LV.size():
		for f in Campaign.floors(i):
			var L := Campaign.load_level(i, f, false); var o := []
			for sd in 4:
				var s := Sim.new(L, sd + 1, "stock", Campaign.ease(i, false, 1)); var t := 0
				while t < 120 * 6 and not s.over: s.tick(Vector2.ZERO, s.pl.pos + Vector2.RIGHT, 0); t += 1
				if s.over: o.append("%.1f%s" % [t / 120., s.killer])
			if o.size() > 0: print(Campaign.LV[i].id, "abcd"[f], " ", o)
	quit()
