extends SceneTree
# 每件改装单独跑几层，看有没有报错、有没有起作用。参数：only=id,id  sec=  sets=1  n=层  runs=
var a := {}
func bot_run(m: Dictionary, n: int, sd: int, sec: float, god := true, react := .2) -> Dictionary:
	var L: Level = Gen.floor_(n, sd)[0]; m = m.duplicate(); m._react = 1.; m._coin = 60; m._deep = maxi(0, n - 10); var s := Sim.new(L, sd, "stock", m); s.god = god; var b := Bot.new(s, react, sd); var t := 0; var evs := {}; var gm := 0
	while t < int(sec * 120) and not s.over and not s.clear:
		var q := b.think()
		if s.gad != "" and s.gch > 0 and s.tick_n % 40 == 0: for e in s.actors: if e.team == 1 and e.alive and e.see: q[2] |= 16; gm += 1; break
		if s.tick_n % 400 > 330: q[2] |= 8
		s.tick(q[0], q[1], q[2]); t += 1
		for e in s.ev: evs[e[0]] = int(evs.get(e[0], 0)) + 1
	return {k=s.kills, tot=s.total, t=s.time, over=s.over, clear=s.clear, ev=evs, how=s.how, gm=gm}
func _init():
	for x in OS.get_cmdline_user_args(): var p = x.split("=", true, 1); a[p[0]] = p[1] if p.size() > 1 else "1"
	var ids := []; if a.has("only"): ids = Array(a.only.split(","))
	else:
		for q in Night.P: ids.append(q[0])
		for l in [Night.SETS, Night.WILD, Night.SCHOOL, Night.BODY, Night.GADGET]: for q in l: ids.append(q[0])
	var i0 := int(a.get("from", "0")); var i1 := int(a.get("to", "999")); var sec := float(a.get("sec", "25"))
	var base := {}; for sd in 3: var r := bot_run({}, 8, 100 + sd, sec); base[sd] = r
	for i in range(i0, mini(i1, ids.size())):
		var id: String = ids[i]; var m := {}; var q := Night.find(id); _need(m, id); if q[4] == 2: for z in Night.SETS: if z[0] == id: for k in z.slice(3): _need(m, k)
		var o := ""; var k := 0; var t := 0.; var bt := 0.; var ev := {}; var how := {}
		for sd in 3:
			var r := bot_run(m, 8, 100 + sd, sec); k += r.k; t += r.t; bt += base[sd].t
			for e in r.ev: ev[e] = int(ev.get(e, 0)) + r.ev[e]
			for h in r.how: how[h] = int(how.get(h, 0)) + r.how[h]
		for e in ev.keys(): if e in ["shot", "kill", "noise", "spot", "take", "hit", "spark", "door", "glass", "etake", "empty", "huh", "up", "exec", "swing", "dash", "throw", "clear", "combo_end", "slow", "ignite", "wind", "clink", "bump", "dry", "thunk", "slam", "crunch", "frag", "shield", "gready", "gadget", "fire", "boom", "punch", "enter", "wave", "cymbal", "whistle", "wrench", "jack", "fixed", "bonk", "roll", "gone"]: ev.erase(e)
		if false: print("%-13s 击倒 %3d 用时 %5.1f / 空手 %5.1f  %s" % [id, k, t, bt, how])
		print("%-13s %3d  %5.1f/%5.1f %s | %s" % [id, k, t, bt, how, ev])
	quit()
func _need(m: Dictionary, id: String):
	m[id] = 1; var r: Array = Night.meta(id)[2]
	if r.is_empty(): return
	for k in r: if m.has(k): return
	_need(m, r[0])
