extends Node
# 用真正的输入事件操作整个游戏。do=动作序列，逗号隔开：
# w秒 等 | s名 截图 | k键 按键 | c文字 点按钮 | m x:y 移动 | l x:y 左键 | p 打印状态
var a := {}; var g: Main
func _ready():
	for x in OS.get_cmdline_user_args(): var p = x.split("=", true, 1); a[p[0]] = p[1] if p.size() > 1 else "1"
	if a.has("fresh"): DirAccess.remove_absolute("user://save.json")
	g = load("res://main.tscn").instantiate(); add_child(g); run()
func key(k: String, down: bool): var e := InputEventKey.new(); var c := OS.find_keycode_from_string(k); e.physical_keycode = c; e.keycode = c; e.pressed = down; Input.parse_input_event(e)
func mouse(p: Vector2, b := 0, down := false):
	p = get_viewport().get_final_transform() * p
	if b == 0: var e := InputEventMouseMotion.new(); e.position = p; e.global_position = p; Input.parse_input_event(e)
	else: var e := InputEventMouseButton.new(); e.position = p; e.global_position = p; e.button_index = b; e.pressed = down; Input.parse_input_event(e)
func find(n: Node, t: String) -> Button:
	if n is Button and n.is_visible_in_tree() and n.text.begins_with(t): return n
	for c in n.get_children(): var r := find(c, t); if r: return r
	return null
func run():
	await get_tree().process_frame
	for x in a.get("do", "w1,s0").split(","):
		var v: String = x.substr(1)
		match x[0]:
			"w": await get_tree().create_timer(float(v)).timeout
			"s": await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("/tmp/%s%s.png" % [a.get("out", "g"), v])
			"x": match v:
				"shop": Pages.shop(g, func(): pass)
				"build": Pages.build(g, func(): pass)
				"route": Pages.route(g)
				"logs": Pages.logs(g)
				"page": g.night_page()
				_: g.call(v)
			"k": key(v, true); await get_tree().create_timer(.05).timeout; key(v, false); await get_tree().process_frame
			"h": key(v, true)
			"u": key(v, false)
			"c":
				var b := find(g, v)
				if b == null: print("找不到按钮 ", v); continue
				var p := b.get_global_rect().get_center(); mouse(p); await get_tree().process_frame; await get_tree().process_frame; mouse(p, 1, true); await get_tree().process_frame; mouse(p, 1, false); await get_tree().process_frame
			"m": var q := v.split(":"); mouse(Vector2(float(q[0]), float(q[1]))); await get_tree().process_frame
			"l": var q := v.split(":"); mouse(Vector2(float(q[0]), float(q[1])), 1, true); await get_tree().create_timer(.05).timeout; mouse(Vector2(float(q[0]), float(q[1])), 1, false); await get_tree().process_frame
			"d": var q := v.split(":"); mouse(Vector2(float(q[0]), float(q[1]))); await get_tree().process_frame; mouse(Vector2(float(q[0]), float(q[1])), 1, true); await get_tree().process_frame; mouse(Vector2(float(q[2]), float(q[3]))); await get_tree().process_frame; mouse(Vector2(float(q[2]), float(q[3])), 1, false); await get_tree().process_frame
			"b": await robot(float(v))
			"A": await campaign(int(v))
			"N": await nightrun(int(v))
			"i": print("draw ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " prim ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " obj ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME), " nodes ", Performance.get_monitor(Performance.OBJECT_NODE_COUNT), " cpu ", Performance.get_monitor(Performance.TIME_PROCESS), " ", Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS))
			"p": print("mode %s paused %s lv %d tries %d fps %d" % [g.mode, g.paused, g.lvi, g.tries, Engine.get_frames_per_second()], " 夜 " + str(g.night.mods if g.night else {}) + " sim " + str([g.sim.gad, g.sim.pl.wid, g.sim.kills, g.sim.total, g.sim.over, g.sim.clear, g.sim.pl.pos]) if g.sim else "")
	get_tree().quit()

# 机器人用真实的键盘鼠标事件玩：b秒数
var held := {}
func hold(k: String, on: bool):
	if held.get(k, false) != on: held[k] = on; key(k, on)
func hbtn(b: int, on: bool, p: Vector2):
	if held.get(b, false) != on:
		held[b] = on; var e := InputEventMouseButton.new(); e.position = p; e.global_position = p; e.button_index = b; e.pressed = on; Input.parse_input_event(e)
func robot(sec: float):
	var bot: Bot = null; var t0 := g.t
	while g.t - t0 < sec and g.mode == "play":
		await get_tree().physics_frame
		if g.sim == null or g.mode != "play": break
		if bot == null or bot.s != g.sim: bot = Bot.new(g.sim, float(a.get("react", ".25")))
		var q: Array = bot.think(); var s := g.sim
		if s.clear:
			var pa := s.path_to(s.pl.pos, g.L.exit_p); var to: Vector2 = pa[0] if pa.size() > 0 else g.L.exit_p; q = [(to - s.pl.pos).normalized(), s.pl.pos + Vector2.RIGHT, 0]
		hold("A", q[0].x < -.35); hold("D", q[0].x > .35); hold("W", q[0].y < -.35); hold("S", q[0].y > .35); hold("Space", q[2] & 4 != 0)
		var sp: Vector2 = get_viewport().get_final_transform() * g.st.cam.unproject_position(Vector3(q[1].x, 1, q[1].y)); var e := InputEventMouseMotion.new(); e.position = sp; e.global_position = sp; Input.parse_input_event(e)
		hbtn(1, q[2] & 1 != 0, sp); hbtn(2, q[2] & 2 != 0, sp)
		if s.over: hbtn(1, false, sp); await get_tree().create_timer(.6).timeout; key("R", true); await get_tree().process_frame; key("R", false); await get_tree().process_frame
	for k in ["A", "D", "W", "S", "Space"]: hold(k, false)
	hbtn(1, false, Vector2.ZERO); hbtn(2, false, Vector2.ZERO); print("robot end ", g.mode, " tries ", g.tries)

func click(t: String) -> bool:
	var b := find(g, t); if b == null: return false
	var p := b.get_global_rect().get_center(); mouse(p); await get_tree().process_frame; await get_tree().process_frame; mouse(p, 1, true); await get_tree().process_frame; mouse(p, 1, false); await get_tree().process_frame; return true
func campaign(n: int):
	var done := 0; var t0 := g.t; var lines := 0
	while done < n and g.t - t0 < 4000.:
		match g.mode:
			"story": lines += 1; mouse(Vector2(800, 300), 1, true); await get_tree().process_frame; mouse(Vector2(800, 300), 1, false); await get_tree().create_timer(.3).timeout
			"play":
				if g.hold_t > 0.: await get_tree().create_timer(.2).timeout; continue
				await robot(60.)
				if g.mode == "play": print("  ", Campaign.LV[g.lvi].id, "bcd".substr(g.fl - 1, 1) if g.fl else "", " 60 秒没打完 ", g.sim.kills, "/", g.sim.total, " tries ", g.tries); if g.tries == 0 or a.has("god"): key("R", true); await get_tree().process_frame; key("R", false); await get_tree().process_frame
			"result":
				await get_tree().create_timer(.8).timeout
				if find(g, "下一关") or find(g, "看片尾") or find(g, "开始第一章"):
					var r := g.result(); print(Campaign.LV[g.lvi].id, " ", r.g, " k=%.2f 用时 %.1f 得分 %d 第%d次 台词%d 总评%d" % [r.k, r.time, r.tot, g.tries + 1, lines, Store.points()]); lines = 0; done += 1
					if done >= n: break
					if await click("开始第一章"): continue
					if not await click("下一关"): await click("看片尾"); await get_tree().create_timer(1.).timeout; print("片尾：", g.menu.get_child_count(), " 按钮 ", find(g, "回到标题") != null); break
					await get_tree().create_timer(.6).timeout
			_: await get_tree().create_timer(.2).timeout

func btns(n: Node, o: Array):
	if n is Button and n.is_visible_in_tree() and not n.disabled: o.append(n)
	for c in n.get_children(): btns(c, o)
# 夜班自动走：n 层；页面上随机按一个按钮（不按退出类）
func nightrun(n: int):
	var t0 := g.t; var last := ""; var r := RandomNumberGenerator.new(); r.seed = int(a.get("rs", "1")); var clicks := 0
	print("night start ", g.t, " ", n)
	while g.t - t0 < 6000. and g.night != null and g.night.n <= n:
		match g.mode:
			"play":
				if g.hold_t > 0.: await get_tree().create_timer(.2).timeout; continue
				await robot(60.); if g.mode == "play": print("  夜班第 ", g.night.n, " 层 60 秒没打完 ", g.sim.kills, "/", g.sim.total, " boss ", g.sim.boss != null); key("R", true); await get_tree().process_frame; key("R", false); await get_tree().create_timer(.3).timeout
			"pick":
				await get_tree().create_timer(.7).timeout
				if g.mode != "pick": continue
				var bs := []; btns(g.menu, bs); bs = bs.filter(func(q): return not q.text.begins_with("回到标题"))
				if bs.is_empty(): 
					print("没有按钮 第", g.night.n); await get_tree().create_timer(.5).timeout; clicks += 1
					if clicks > 200: return
				else:
					var b: Button = bs[r.randi() % bs.size()]; var tx := b.text; var p := b.get_global_rect().get_center(); print("n%d 按 %s ｜%s" % [g.night.n, tx, " ".join(bs.map(func(q): return q.text))]); mouse(p); await get_tree().process_frame; await get_tree().process_frame; mouse(p, 1, true); await get_tree().process_frame; mouse(p, 1, false); await get_tree().create_timer(.4).timeout
			"result": print("下班：第 ", g.night.n, " 层 得分 ", g.night.score); var bs := []; btns(g.menu, bs); print(bs.map(func(q): return q.text)); return
			_: await get_tree().create_timer(.2).timeout
	print("夜班到 ", g.night.n if g.night else -1, " 改装 ", g.night.mods if g.night else {})
