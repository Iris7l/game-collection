extends Node
## 自动试玩：--test=play:起始天:天数:反应迟钝秒数 或 --test=shot:场景
var g; var a: Array; var astar := AStarGrid2D.new(); var think := 0.0; var cur := {}; var days := 0; var slow := 0.25; var shots := {}; var tt := 0.0; var used := 0.0; var stuck := 0.0; var acts := 0
func _ready() -> void:
	g = get_parent(); a = Array(g.auto_test.split(":")); g.S = g.new_save(); process_priority = -10
	if a[0] == "play":
		seed(int(a[4]) if a.size() > 4 else 7); var st := int(a[1]); days = st + int(a[2]); slow = float(a[3]) if a.size() > 3 else 0.25
		g.S.coins = 20
		for d in st: _fast_forward(d)
		_start_day()
	else: _shot()
func _fast_forward(d: int) -> void:
	g.S.day = d; g.day = g._day_info(); _between(); g.S.coins += int(g.day.goal * 1.05)
func _between() -> void:
	var o: Array = g.pick_options()
	if o.size(): g.choose(o[0])
	for k in ["table", "plates", "fire", "wok", "shoes", "knife", "board", "helper", "washer", "pot", "steamer", "tea", "table", "table", "plates", "shoes", "knife", "fire"]:
		var u: Dictionary = DB.UPG[k]
		if u.has("day") and g.S.day + 1 < u.day: continue
		if u.has("req") and not g.S.layout.has(u.req): continue
		if g.up(k) < u.cost.size() and g.S.coins >= u.cost[g.up(k)]: g.buy(k)
func _start_day() -> void:
	g.day = g._day_info(); g._build_kitchen(); g.bot = not OS.has_environment("KEYS"); g.start_service(); g.S.tut = false; tt = 0
	astar.region = Rect2i(0, 0, 44, 28); astar.cell_size = Vector2(0.5, 0.5); astar.offset = Vector2(-0.75, 1.0) ; astar.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES; astar.update()
	for x in 44: for y in 28:
		var p := Vector3(-0.75 + x * 0.5, 0, 1.0 + y * 0.5); astar.set_point_solid(Vector2i(x, y), p.x > 20.8 or p.z > 13.0 or g._collide(p).distance_to(p) > 0.05)
func _cell(p: Vector3) -> Vector2i: return Vector2i(clampi(roundi((p.x + 0.75) / 0.5), 0, 43), clampi(roundi((p.z - 1.0) / 0.5), 0, 27))
func _process(dt: float) -> void:
	if a[0] != "play": return
	tt += dt
	if g.mode == "service": _drive(dt)
	elif g.mode == "result":
		print("DAY %d %s | 收入 %d 小费 %d / 目标 %d | 上菜 %d 完美 %d 走客 %d 连上 %d | %.0f 秒 | 存款 %d | 菜 %s" % [g.S.day, g.day.date, g.earned, g.tips, g.day.goal, g.served, g.perfect, g.left, g.best_combo, g.clock, g.S.coins, ",".join(g.S.menu)])
		if g.hearts <= 0: g.S.day += 1
		if g.S.day >= days: get_tree().quit(); return
		g.day = g._day_info() if false else g.day; _between(); _start_day()
	if tt > 700: print("TIMEOUT day ", g.S.day, " cur ", cur.get("tip"), " held ", g.held, " groups ", g.groups.map(func(x): return x.state)); get_tree().quit()
func _key(k: int, on: bool) -> void:
	var e := InputEventKey.new(); e.physical_keycode = k; e.keycode = k; e.pressed = on; Input.parse_input_event(e)
func _toss() -> void:
	if OS.has_environment("KEYS"): _key(KEY_E, true); _key(KEY_E, false)
	else: g.tap_work()
var lastn := 0; var quiet := 0.0; var log := []
func _drive(dt: float) -> void:
	quiet += dt
	if g.served != lastn or g.plan.orders().is_empty(): lastn = g.served; quiet = 0; log.clear()
	if int(tt * 1) != int((tt - dt) * 1): log.append("%s | %s | %s" % [cur.get("tip"), g.held, g.stations.filter(func(q): return q.is_vessel()).map(func(q): return [q.kind[0], q.ings, q.state()])])
	if quiet > 50: print("STUCK day ", g.S.day, " clean ", g.clean, " orders ", g.plan.orders().map(func(x): return x[2]), "\n  ", "\n  ".join(log.slice(-9))); quiet = -999
	if OS.has_environment("KEYS") and cur.get("act") != "work" and Input.is_physical_key_pressed(KEY_E): _key(KEY_E, false)
	if OS.has_environment("DBG") and int(tt * 2) != int((tt - dt) * 2): print("%.1f " % tt, g.stations.filter(func(q): return q.is_vessel()).map(func(q): return [q.kind[0], q.ings, q.state()]), g.orders_dbg() if g.has_method("orders_dbg") else "", g.ppos, " h=", g.held, " tip=", cur.get("tip"), " act=", cur.get("act"), " tg=", (g.target.kind if g.target is Station else g.target), " want=", (cur.t.kind if cur.get("t") is Station else "tbl"))
	think -= dt; g.working = false; g.in_axis = Vector2.ZERO
	if think <= 0 or cur.is_empty():
		cur = g.plan.next(3); think = 7.0 if cur.act == "use" and cur.t != null else 0.12
	elif cur.act == "use":            # 走在路上时，只有更急的事才打断
		var n: Dictionary = g.plan.next(3)
		if n.act == "toss" or (n.t != null and n.t is Station and n.t.is_vessel() and n.t.state() == "over"): cur = n
	var t = cur.t
	if t == null: return
	var tp: Vector3 = g._tpos(t); var d: Vector3 = tp - g.ppos; d.y = 0
	if g.target == t if (g.target is Station) == (t is Station) and g.target != null else false:
		if d.length() < (2.2 if t is Station else 2.0):
			g.pface = d.normalized()
			match cur.act:
				"work":
					g.working = true
					if OS.has_environment("KEYS") and not Input.is_physical_key_pressed(KEY_E): _key(KEY_E, true)
				"toss": if t.toss_t > slow: _toss(); think = 0
				"use":
					used += dt
					if used > slow:
						used = 0; think = 0
						if OS.has_environment("KEYS"): _key(KEY_SPACE, true); _key(KEY_SPACE, false)
						elif not g.do_use(): stuck += 1
			return
	if cur.act == "toss" and d.length() < 3.0 and t.toss_t > slow: _toss(); think = 0; return
	used = 0
	var from := _cell(g.ppos); var bestc := Vector2i(-1, -1); var bs := 1e9
	for ox in range(-4, 5): for oy in range(-4, 5):
		var c := _cell(tp) + Vector2i(ox, oy)
		if c.x < 0 or c.y < 0 or c.x > 43 or c.y > 27 or astar.is_point_solid(c): continue
		var wp := Vector3(-0.75 + c.x * 0.5, 0, 1.0 + c.y * 0.5); var l: float = wp.distance_to(tp)
		if l > 1.9 or (t is Station and minf(absf(wp.x - tp.x), absf(wp.z - tp.z)) > 0.6): continue
		var s := l * 0.5 + wp.distance_to(g.ppos)
		if s < bs: bs = s; bestc = c
	if bestc.x < 0: return
	if astar.is_point_solid(from):
		for ox in range(-1, 2): for oy in range(-1, 2):
			var c := from + Vector2i(ox, oy)
			if astar.is_in_boundsv(c) and not astar.is_point_solid(c): from = c
	var path := astar.get_point_path(from, bestc)
	if path.size() > 1:
		var nx: Vector3 = Vector3(path[1].x, 0, path[1].y) - g.ppos
		if nx.length() < 0.3 and path.size() > 2: nx = Vector3(path[2].x, 0, path[2].y) - g.ppos
		g.in_axis = Vector2(nx.x, nx.z).normalized()
	else: g.in_axis = Vector2(d.x, d.z).normalized() * 0.5
func _shot() -> void:
	var out := OS.get_environment("SHOT_DIR") + "/"; var n: String = a[1]; var d := int(a[2]) if a.size() > 2 else 0
	seed(5); RenderingServer.render_loop_enabled = false
	for i in d: _fast_forward(i)
	g.S.day = d; g.S.lamps = d * 2; g.day = g._day_info(); g._build_kitchen()
	match n:
		"title": g.goto_title()
		"story": g.goto_story()
		"play":
			a[0] = "play"; days = 99; slow = 0.2; _start_day(); g.S.tut = d == 0; g.hud.show_service()
			RenderingServer.render_loop_enabled = false
			var want := float(a[3]) if a.size() > 3 else 40.0
			while g.clock < want and g.mode == "service": await get_tree().process_frame

		"result": _start_day(); g.earned = 210; g.tips = 48; g.served = 14; g.perfect = 9; g.best_combo = 11; g.finish_day(false)
		"pick": g.hud.show_pick(g.pick_options())
		"shop": g.S.coins = 300; g.hud.show_shop()
		"layout": g.hud.show_layout()
		"end": g.hud.show_ending()
	await get_tree().create_timer({"play": 0.1, "end": 4.0}.get(n, 1.6)).timeout
	RenderingServer.render_loop_enabled = true; await get_tree().process_frame; await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(out + "g_%s%s%s.png" % [n, a[2] if a.size() > 2 else "", OS.get_environment("TAG")]); get_tree().quit()
