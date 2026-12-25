extends Node
## 无画面跑整个区域若干天，看人会不会卡住、势力会不会动、账对不对。参数：天数 种子 开局 倍速步长
func _ready() -> void:
	var a := OS.get_cmdline_user_args(); var days := float(a[0]) if a else 1.0; Main.boot = {"seed": int(a[1]) if a.size() > 1 else 5, "start": int(a[2]) if a.size() > 2 else 1}
	var m := Main.new(); add_child(m); m.set_process(false); var t0 := Time.get_ticks_msec(); var worst := 0; var steps := 0; var last := -1; var lim := int(a[3]) if a.size() > 3 else 55
	print("人数 ", G.people.size(), " 装载 ", t0, "ms")
	var end := G.day + days; var note := 0
	while G.day < end and Time.get_ticks_msec() - t0 < lim * 1000:
		m.n += 1; Actor.frame = m.n; var q := Time.get_ticks_usec(); m.advance(0.066); m.fx.tick(0.066, 0.066); Nav.pump(); var u := Time.get_ticks_usec() - q; worst = maxi(worst, u); steps += 1
		if steps % 200 == 0: await get_tree().process_frame
		if int(G.day * 4) != last:
			last = int(G.day * 4); var st := {}; for x: Actor in G.actors.values(): var k: String = Actor.S.keys()[x.st]; st[k] = st.get(k, 0) + 1
			print("第%.2f天 " % G.day, st, " 井", G.wells.values(), " 人手", G.facs["盐政司"]["人手"], "/", G.facs["拆船帮"]["人手"], " 卡", Mover.stuck_total, " 弃", Mover.gave_up, " 队", Mover.queue.size())
	for l in G.history: print("记 ", l)
	var us := G.us(); for p in us: print(p.name, " ", p.note, " 血", int(p.blood), " 饿", snappedf(p.hunger, 0.1), " ", p.caged, " 位", p.pos.round())
	print("步 ", steps, " 平均每步 %.2f ms 最坏 %.1f ms" % [(m.cost["人"] + m.cost["想"] + m.cost["路"]) / 1000.0 / steps, worst / 1000.0], " 人%.2f 想%.2f 路%.2f" % [m.cost["人"] / 1000.0 / steps, m.cost["想"] / 1000.0 / steps, m.cost["路"] / 1000.0 / steps], " 跑到第%.2f天" % G.day, " 钱", G.money)
	get_tree().quit()
