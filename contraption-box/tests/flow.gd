extends Node3D
## 全流程自动测试（无画面）：-- camp|build|exp N|box
var g; var bad := 0
func ok(c: bool, n: String) -> void: print("PASS " if c else "FAIL ", n); if not c: bad += 1
func fr(n := 3): for i in n: await get_tree().process_frame
func until(f: Callable, t := 90.0): 
	var e = 0.0
	while not f.call() and e < t: await get_tree().physics_frame; e += 1.0 / 60
func click(p: Vector2, bt := 1):
	for d in [true, false]:
		var e = InputEventMouseButton.new(); e.button_index = bt; e.pressed = d; e.position = p; e.global_position = p; get_viewport().push_input(e, true); await fr(1)
func _ready():
	Save.path = "user://test%d.json" % OS.get_process_id(); g = Game.new(); add_child(g); await fr(); var a = OS.get_cmdline_user_args()
	await call("t_" + a[0], a); print("DONE bad=", bad); DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.path)); get_tree().quit()
func t_camp(_a):
	ok(g.state == "title" and g.ui.page == "title", "标题"); g.ui.mailbox(); await fr(); ok(g.ui.modal(), "信箱"); g.ui.close(); g.play_level("g1"); await fr(); ok(g.ui.modal(), "来信"); g.ui.close(); ok(g.b.bp.size() == 8, "首关已有小车")
	g.launch(); ok(g.state == "sim", "发动"); g.pilot = Pilot.new(Sketch.of("g1").script, g); await until(func(): return g.state == "over"); ok(g.ui.modal() and Save.stars("g1") > 0, "通关记星 %s" % Save.stars("g1")); g.play_level("g2"); await fr(); g.ui.close()
	ok("cannon" in g.b.allowed, "新零件解锁"); g.ui.demo("g2"); await fr(); ok(g.demo and g.state == "sim", "草图演示"); await until(func(): return g.w.time > 3); g.ui._leave_demo(); await fr(); ok(g.state == "build" and g.b.bp.size() == 1, "演示后回到自己的图纸")
	g.ui.sketch(); await fr(); g.ui.close(); g.ui._load(Sketch.of("g2").bp); ok(g.b.bp.size() == Sketch.of("g2").bp.size(), "照着搭"); Save.d.slots["0"] = g.b.bp.duplicate(true); g.ui.slots(); await fr(); g.ui.close(); g.launch(); await until(func(): return g.w.time > 2); g.back_to_build(); await fr(); ok(g.b.bp.size() > 20, "返回保留机关")
	g.play_level("w5"); await fr(); g.ui.close(); g.ui._load(Sketch.of("w5").bp); g.launch(); g.pilot = Pilot.new(Sketch.of("w5").script, g); await until(func(): return g.state == "over", 60); ok(Save.stars("w5") > 0, "终章"); g.ui.ending(); await fr(); g.title(); await fr(); ok(g.ui.page == "title", "回标题"); g.ui.pause(); g.ui.credits(); await fr(); g.ui.close()
	var f = FileAccess.get_file_as_string(Save.path); ok(f.contains("g1"), "存档写入")
func t_build(_a):
	g.play_level("g5", false); await fr(40); var b = g.b; b.over_ui = false; g.yaw = g.yaw_; g.pitch = g.pitch_; g.dist = g.dist_; g.tgt = g.tgt_; await fr(3); var c = g.cam; b.cur = "wood"
	var scr = func(p: Vector3): return c.unproject_position(b.to_global(p))
	await click(scr.call(Vector3(0, .5, 0))); ok(b.bp.size() == 2, "左键安放 %d" % b.bp.size()); b.mirror = true; await click(scr.call(Vector3(.5, .7, 0))); ok(b.bp.size() == 4, "对称安放 %d" % b.bp.size())
	b.undo(); ok(b.bp.size() == 2, "撤销"); b.redo(); ok(b.bp.size() == 4, "重做"); b.mirror = false; await click(scr.call(Vector3(0, 1.5, 0)), 2); ok(b.bp.size() < 4, "右键拆下 %d" % b.bp.size())
	b.reset(Sketch.of("g5").bp); b.cur = ""; await fr(3); await click(scr.call(Vector3(0, 0, 3.4))); ok(b.sel > 0 and g.ui.detail.visible, "查看部件 sel=%d" % b.sel); var i = b.bp.size() - 4; b.sel = i; g.ui._pick(i); await fr(); g.ui.wait_key = [i, b.bp[i].id == "cannon" and "fire" or "fwd"]
	for id in Db.order: b.reset([Blueprint.entry("core", Vector3i.ZERO)]); b.cur = id; b.allowed = Db.order; var e = b.make({c = Vector3i.ZERO, n = Vector3i.UP}); var w = b.check(e[0]); if w != "": ok(false, "%s 顶面 %s" % [id, w])
	ok(true, "全部部件可安放")
	for id in Db.order: ## 每种部件单独发动，按下全部键 2.5 秒，不得报错
		var bp = Sketch.of("g1").bp.slice(0, 7); bp.append(Blueprint.entry(id, Vector3i(0, 1, 0), 0)); b.reset(bp); g.launch(); if g.state != "sim": ok(false, id + " 无法发动"); continue
		await until(func(): return g.w.time > .3); for p in g.m.parts: for k in p.d.keys: g.m.forced[Blueprint.key(p.e, k[0])] = 1.2
		await until(func(): return g.w.time > 2.0); g.back_to_build(); await fr(1)
	ok(true, "全部部件发动无误")
func t_exp(a):
	g.exp_start(); g.exp_.seed = int(a[1]); var tank = Sketch.of("w5").bp
	for n in 7:
		g.exp_.lives = 3; g.exp_.inv = {}; for k in Db.order: g.exp_.inv[k] = 40
		if n % 2 == 1: g.exp_.depth = 5 if n < 4 else int(g.exp_.depth)
		g.exp_enter(); await fr(); g.b.reset(tank); g.launch(); if g.state != "sim": ok(false, "无法发动"); return
		var S = []; for q in g.s.goals: S.append({hunt = q.s, f = q.f + .05, stand = 11.0, range = 28.0} if q.t == "raze" else ({hunt = "tag:心", stand = 11.0, range = 30.0} if q.t == "break" else {hunt = q.k[0], stand = 9.0}))
		g.pilot = Pilot.new(S, g); await until(func(): return g.state == "over", 70); var win = g.goals.complete(); print("  站%d %s %s t=%.0f broken=%d %s" % [g.exp_.depth + 1, g.s.goals[0].text, "胜" if win else "负", g.w.time, g.w.stats.broken, g.last_msg if not win else ""]); if g.state != "over": g._finish(false)
		await fr(); var o = g.exp_rewards(); if o.size() != 3: ok(false, "三只木箱")
		if win: g.ui.close(); g.exp_take(o[n % 3]); await fr()
	ok(int(Save.d.exp.best) > 0, "远行最远 %d" % int(Save.d.exp.best))
func t_box(_a):
	for th in ["grass", "sand", "snow", "dusk"]:
		g.sandbox(th); await fr(); g.launch(); ok(g.state == "sim", "沙盒 " + th); var i = 0
		for n in ["城堡", "高塔", "村屋", "石墙", "木箱堆", "炮台", "骑士", "弓手", "骨头兵", "羊群", "火药桶", "铁砧", "玩具"]: Levels.spawn_set(n, g.s, Vector3(-18 + (i % 5) * 9, g.s.height(-18 + (i % 5) * 9, -16 + i / 5 * 10), -16 + i / 5 * 10)); i += 1; await fr(2)
		await until(func(): return g.w.time > 2); var bk = g.w.stats.broken; g.w.explode(Vector3(-18, 2, -16), 5, 130); await until(func(): return g.w.time > 4); ok(g.w.stats.broken > bk, "爆炸 %d" % g.w.stats.broken)
		if th == "snow": Levels.spawn_set("巨人", g.s, Vector3(0, 0, 0)); await until(func(): return g.w.time > 5); ok(true, "巨人")

func t_deep(a): await t_real(a)
func t_real(a): ## 远行：只用开局零件，看头两站是否合理
	for sd in a.slice(1):
		g.exp_start(); g.exp_.seed = int(sd)
		for dp in ([0, 2] if a[0] == "real" else [3, 7, 10]):
			g.exp_.depth = dp; g.exp_enter(); await fr(); var bp = Sketch.of("g1").bp.duplicate(true); bp.append(Blueprint.entry("cannon", Vector3i(0, 1, 0), 0)); g.b.reset(bp)
			for c in [Vector3i(1, 1, 0), Vector3i(-1, 1, 0), Vector3i(1, 1, 1), Vector3i(-1, 1, 1)]: bp.append(Blueprint.entry("wood", c, 0))
			if a[0] == "deep": bp = Sketch.of("d4" if dp < 8 else "d5").bp; for k in Db.order: g.exp_.inv[k] = 40
			g.b.reset(bp); g.launch(); if g.state != "sim": ok(false, "发动 " + g.b.check(bp[-1])); continue
			var S = []; for q in g.s.goals: S.append({hunt = q.s, f = q.f + .05, stand = 9.0, range = 28.0} if q.t == "raze" else {hunt = q.k[0], stand = 9.0})
			g.pilot = Pilot.new(S, g); await until(func(): return g.state == "over", 90); print("  站%d 种子%s %s t=%.0f broken=%d %s %s" % [dp + 1, sd, g.s.goals[0].text, g.w.time, g.w.stats.broken, g.goals.rows(), g.last_msg if not g.goals.complete() else "胜"]); if g.state != "over": g._finish(false)
			await fr()
