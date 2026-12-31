extends SceneTree
# 每层用机器人打几遍：react 反应时间；看能不能过、多久、怎么死
func _initialize():
	var a := {}
	for x in OS.get_cmdline_user_args(): var p = x.split("="); a[p[0]] = p[1] if p.size() > 1 else "1"
	var only = a.get("lv", "").split(",", false); var R := float(a.get("react", ".2")); var N := int(a.get("n", "3")); var part := int(a.get("part", "0")); var of := int(a.get("of", "1"))
	for i in Campaign.LV.size():
		if not only.is_empty() and not Campaign.LV[i].id in only: continue
		if i % of != part: continue
		var L := Campaign.load_level(i); var o := ""; var w := 0
		for sd in N:
			var s := Sim.new(L, sd + 1, a.get("head", "stock")); var b := Bot.new(s, R, sd); s.god = a.has("god"); var ti := 0.
			for k in 120 * 150:
				var q = b.think(); s.tick(q[0], q[1], q[2]); ti += Defs.DT
				if s.clear or s.over: break
			w += int(s.clear); o += " %s%.0fs/%d杀" % ["过" if s.clear else ("死" if s.over else "超时"), ti, s.kills]
			if a.has("how"): o += str(s.how)
		print("%s %dx%d 敌%d 道具%d 胜%d/%d %s %s" % [Campaign.LV[i].id, L.w, L.h, L.spawns.size(), L.props.size(), w, N, o, L.err])
	quit()
