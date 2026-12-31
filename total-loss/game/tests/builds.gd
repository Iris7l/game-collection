extends SceneTree
# 随机配一套改装，连着打几层。看有没有报错，再看装得越多是不是越强。god=1 只查错。
var a := {}
# 像人一样挑：能凑齐的先拿，再拿同一个流派的
func choose(night: Dictionary, c: Array) -> Array:
	if not a.has("smart"): return c.slice(0, 1)
	var tg := Night.tags(night.mods); var best := ""; var bs := -1.
	for id in c:
		var v := 0.; var k: int = Night.find(id)[4]; if k == 2: v = 100.
		elif k == 4: v = 1.
		else:
			v = 1. + k + 20. * Night.partner(night.mods, id).size()
			for g in Night.meta(id)[0]: v += int(tg.get(g, 0))
		if v > bs: bs = v; best = id
	return [best]
func _init():
	for x in OS.get_cmdline_user_args(): var p = x.split("=", true, 1); a[p[0]] = p[1] if p.size() > 1 else "1"
	var r0 := int(a.get("from", "0")); var r1 := int(a.get("to", "20")); var react := float(a.get("react", ".25")); var god := a.has("god"); var top := int(a.get("top", "20")); var ns := []; var stock := a.has("bare")
	for run in range(r0, r1):
		var rg := RandomNumberGenerator.new(); rg.seed = run * 77 + 5; var night := {mods={}, gun="", sets=0}; var sc: Array = Night.SCHOOL[run % 10]; var gd: Array = Night.GADGET[run % 11]; var hold := ""
		if not stock: night.mods[sc[0]] = 1; night.mods[Night.BODY[run % 8][0]] = 1; night.mods[gd[0]] = 1
		var n := 0; var dead := false; var t0 := Time.get_ticks_msec(); var sets := 0; var why := ""; var kt := {}
		while n < top and not dead:
			n += 1; var L: Level
			if n % 5 == 0: var bi: int = [5, 11, 17, 23, 29, 35, 41][(n / 5 - 1) % 7]; L = Campaign.load_level(bi, Campaign.floors(bi) - 1); L.tips = []
			else: L = Gen.floor_(n, run * 31 + n)[0]
			var m: Dictionary = night.mods.duplicate(); m._react = maxf(.55, 1. - n * .02) * float(a.get("dr", "1")); m._coin = 40; m._deep = maxi(0, n - 10); m._bhp = 1. + .12 * maxi(0, n / 5 - 1) + .03 * mini(night.mods.size(), 30); if a.has("bag"): m.airbag = 1
			var hw: String = hold if hold != "" else (sc[3] if not stock else ""); if hw != "" and hw != "fists" and not m.has("w_none"): m.start_w = hw
			var s := Sim.new(L, run + n * 13, "stock", m); s.god = god; var b := Bot.new(s, react, run + n); var t := 0
			while t < 120 * 90 and not s.over and not s.clear:
				var q := b.think()
				if s.gad != "" and s.gch > 0 and s.tick_n % 30 == 0: for e in s.actors: if e.team == 1 and e.alive and e.see: q[2] |= 16; break
				var dg := false; for u in s.bullets: if u.team == 1 and u.p.distance_to(s.pl.pos) < 4.: dg = true; break
				if dg: q[2] |= 8
				s.tick(q[0], q[1], q[2]); t += 1
			for h in s.how: kt[h] = int(kt.get(h, 0)) + s.how[h]
			if not s.clear and n % 5 != 0: dead = true; why = s.killer if s.over else "超时 %d/%d" % [s.kills, s.total]
			if n % 5 == 0 and s.over: dead = true; why = "头目"
			hold = s.pl.wid if s.pl.wid != "fists" and s.pl.wid != "dart" else ""
			if not stock: for id in choose(night, Night.roll(night, 3, rg, n % 5 == 0)): night.mods[id] = int(night.mods.get(id, 0)) + 1; sets += int(id.begins_with("x_"))
		ns.append(n); print("%d %s/%s/%s 到第 %d 层 %s 成套 %d %.1f 秒 %s" % [run, sc[1], Night.BODY[run % 8][1], gd[1], n, why, sets, (Time.get_ticks_msec() - t0) / 1000., kt])
	var su := 0.; for q in ns: su += q
	print(a, "平均 ", su / ns.size()); quit()
