extends SceneTree
func choose(night: Dictionary, c: Array) -> Array:
	var tg := Night.tags(night.mods); var best := ""; var bs := -1.
	for id in c:
		var v := 0.; var k: int = Night.find(id)[4]; if k == 2: v = 100.
		elif k == 4: v = 1.
		else:
			v = 1. + k + 20. * Night.partner(night.mods, id).size()
			for g in Night.meta(id)[0]: v += int(tg.get(g, 0))
		if v > bs: bs = v; best = id
	return [best]
# 同一层楼，身上装 0、6、12、18 件时的过关率
func _init():
	var a := {}; for x in OS.get_cmdline_user_args(): var p = x.split("=", true, 1); a[p[0]] = p[1] if p.size() > 1 else "1"
	var fl := int(a.get("fl", "12")); var o := ""
	var sizes := Array(a.sizes.split(",")).map(func(v): return int(v)) if a.has("sizes") else [0, 8, 16, 26]
	var tt := 0; var tn := 0; var worst := 0
	for size in sizes:
		var win := 0; var N := int(a.get("runs", "24")); var tk := 0.
		for run in N:
			var rg := RandomNumberGenerator.new(); rg.seed = run * 77 + 5; var night := {mods={}, gun=""}; var sc: Array = Night.SCHOOL[run % 10]
			if size > 0: night.mods[sc[0]] = 1; night.mods[Night.BODY[run % 8][0]] = 1; night.mods[Night.GADGET[run % 11][0]] = 1
			for i in size: for id in choose(night, Night.roll(night, 3, rg, i % 5 == 4)): night.mods[id] = int(night.mods.get(id, 0)) + 1
			var m: Dictionary = night.mods.duplicate(); m._react = maxf(.55, 1. - fl * .02); m._coin = 40; m._deep = maxi(0, fl - 10); m.start_w = sc[3] if sc[3] != "fists" else "pistol"; if m.has("w_none"): m.erase("start_w")
			var s := Sim.new(Gen.floor_(fl, run * 31 + fl)[0], run, "stock", m); var b := Bot.new(s, .22, run); var t := 0
			while t < 120 * 40 and not s.over and not s.clear:
				var q := b.think(); if s.gad != "" and s.gch > 0 and s.tick_n % 30 == 0: for e in s.actors: if e.team == 1 and e.alive and e.see: q[2] |= 16; break
				for u in s.bullets: if u.team == 1 and u.p.distance_to(s.pl.pos) < 4.: q[2] |= 8; break
				var t1 := Time.get_ticks_usec(); s.tick(q[0], q[1], q[2]); t += 1; var d := Time.get_ticks_usec() - t1; tt += d; tn += 1; worst = maxi(worst, d)
			win += int(s.clear); tk += float(s.kills) / maxi(1, s.total)
		o += "%d件 过关 %d%% 打倒 %d%%   " % [size, win * 100 / N, int(tk * 100 / N)]
	print(Time.get_ticks_msec() / 1000., "秒 第 ", fl, " 层  ", o); quit()
