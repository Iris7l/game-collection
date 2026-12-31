class_name Editor
extends Control
# 关卡编辑器：拖出房间，点墙开门，放人放枪，马上试打；分享码走剪贴板
const TOOLS := [["room", "房间"], ["door", "门"], ["wide", "通道"], ["glass", "玻璃"], ["dry", "薄墙"], ["ent", "敌人"], ["item", "武器"], ["start", "起点"], ["exit", "出口"], ["del", "擦掉"]]
const TY := ["office", "hall", "lab", "garage", "storage", "lobby", "diner", "kitchen", "motelroom", "bath", "lot", "grass", "store", "toy", "arcade", "food", "studio", "control", "dressing", "backstage", "casino", "bar", "vip", "vault", "exec", "board", "marble", "server", "corridor"]
const TN := ["办公室", "过道", "实验室", "车库", "仓库", "大厅", "餐馆", "厨房", "客房", "卫生间", "停车场", "草地", "服装店", "玩具店", "游戏厅", "美食区", "演播厅", "控制室", "化妆间", "后台", "赌场", "酒吧", "包厢", "金库", "经理室", "会议室", "大理石厅", "机房", "走廊"]
var M; var D := {}; var tool := "room"; var ty := 0; var en := 0; var it := 0; var beh := 0; var drag = null; var hov := Vector2i.ZERO; var msg := ""; var z := 34.; var org := Vector2(330, 130)
static func blank() -> Dictionary: return {cn="我的图纸", th="proving", w=30, h=18, rooms=[], edges=[], ents=[], items=[], start=[2, 9], exit=[27, 9]}
static func open(m, d = null):
	m.scene(true); m.mode = "title"; m.night = null; m.hub = false; m.snd.music("hub"); m.snd.muffle(false); Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; m.page(); m.bg(); var e := Editor.new(); e.M = m
	e.D = d if d != null else (Store.d.levels[-1] if not Store.d.levels.is_empty() else blank()); e.size = m.S(); m.menu.add_child(e); e.build()
static func make(d: Dictionary) -> Level:
	var t := "size %d %d\n" % [d.w, d.h]; var i := 0; for r in d.rooms: t += "rect %s %s %d %d %d %d\n" % [String.chr(65 + i) if i < 26 else String.chr(97 + i - 26), r[0], r[1], r[2], r[3], r[4]]; i += 1
	var L := Level.parse(t); var k := {"door": Level.DOOR, "wide": Level.NONE, "glass": Level.GLASS, "dry": Level.DRY}
	for e in d.edges:
		var a := int(e[0]); var x := int(e[1]); var y := int(e[2])
		if a == 0 and L.gv(x, y) != 0: L.V[L.v_i(x, y)] = k[e[3]]
		elif a == 1 and L.gh(x, y) != 0: L.H[L.h_i(x, y)] = k[e[3]]
	L.start = Vector2(d.start[0] + .5, d.start[1] + .5); L.exit_p = Vector2(d.exit[0] + .5, d.exit[1] + .5); L.meta["pad"] = "lift"; L.meta["v2"] = "1"
	for e in d.ents: var b: String = e[3]; L.spawns.append({t=e[0], p=Vector2(e[1] + .5, e[2] + .5), ang=0. if b != "idle" else L._face_door(Vector2(e[1] + .5, e[2] + .5)), beh=b})
	for e in d.items: L.items.append({id=e[0], p=Vector2(e[1] + .5, e[2] + .5)})
	Furnish.run(L, 7); return L
static func check(d: Dictionary) -> String:
	if d.rooms.size() < 1: return "先拖出一间房。"
	if d.ents.is_empty(): return "至少放一个敌人。"
	var L := make(d); if L.cell(d.start[0], d.start[1]) == ".": return "起点要放在房间里。"
	if L.cell(d.exit[0], d.exit[1]) == ".": return "出口要放在房间里。"
	var s := Sim.new(L, 1); if s.path_to(L.start, L.exit_p).is_empty(): return "从起点走不到出口，开一扇门。"
	for e in L.spawns: if Defs.E[e.t].run > 0. and s.path_to(L.start, e.p).is_empty(): return "有敌人被关在走不到的地方。"
	return ""
static func code(d: Dictionary) -> String: return "TL1:" + Marshalls.raw_to_base64(JSON.stringify(d).to_utf8_buffer().compress(FileAccess.COMPRESSION_GZIP))
static func decode(s: String) -> Dictionary:
	s = s.strip_edges(); if not s.begins_with("TL1:") or s.length() > 20000: return {}
	var raw := Marshalls.base64_to_raw(s.substr(4)); if raw.size() < 18: return {}
	var t := raw.decompress_dynamic(200000, FileAccess.COMPRESSION_GZIP); var j = JSON.parse_string(t.get_string_from_utf8()); if not j is Dictionary: return {}
	var o := blank(); if not j.get("rooms") is Array or not j.get("ents") is Array: return {}
	o.cn = String(j.get("cn", "别人的图纸")).left(12); o.th = j.get("th", "") if Themes.T.has(j.get("th", "")) else "proving"
	for r in j.rooms.slice(0, 40): if r is Array and r.size() == 5 and r[0] in TY: o.rooms.append([r[0], clampi(int(r[1]), 0, 28), clampi(int(r[2]), 0, 16), clampi(int(r[3]), 2, 30 - clampi(int(r[1]), 0, 28)), clampi(int(r[4]), 2, 18 - clampi(int(r[2]), 0, 16))])
	for e in j.get("edges", []).slice(0, 200): if e is Array and e.size() == 4 and e[3] in ["door", "wide", "glass", "dry"]: o.edges.append([clampi(int(e[0]), 0, 1), clampi(int(e[1]), 0, 30), clampi(int(e[2]), 0, 18), e[3]])
	for e in j.ents.slice(0, 60): if e is Array and e.size() == 4 and Defs.E.has(e[0]) and e[3] in ["idle", "patrol", "wander"]: o.ents.append([e[0], clampi(int(e[1]), 0, 29), clampi(int(e[2]), 0, 17), e[3]])
	for e in j.get("items", []).slice(0, 40): if e is Array and e.size() == 3 and Defs.W.has(e[0]) and not Defs.W[e[0]].get("hid", false): o.items.append([e[0], clampi(int(e[1]), 0, 29), clampi(int(e[2]), 0, 17)])
	for k in ["start", "exit"]: if j.get(k) is Array and j[k].size() == 2: o[k] = [clampi(int(j[k][0]), 0, 29), clampi(int(j[k][1]), 0, 17)]
	return o
func save():
	var L: Array = Store.d.levels; for i in L.size(): if L[i].get("id", "") == D.get("id", "-"): L.remove_at(i); break
	if not D.has("id"): D.id = str(Time.get_ticks_usec())
	L.append(D); while L.size() > 30: L.pop_front()
	Store.save()
func build():
	for c in get_children(): c.queue_free()
	z = minf((size.x - 660.) / 30., (size.y - 250.) / 18.); M.esc = func(): save(); M.title()
	add_child(Pages._at(Kit.label("画关卡", 48, Kit.YEL, Kit.smile, 14), 36, 22)); var y := 104.
	for q in TOOLS:
		var b := _b(q[1], 36, y, 250, func(): tool = q[0]; build()); y += 50
		if q[0] == tool: b.fill = Kit.YEL
	var x := size.x - 300.; var opt := []
	match tool:
		"room": for i in TY.size(): opt.append([TN[i], i, ty, func(): ty = i; build()])
		"ent": for i in Defs.E.size(): opt.append([Defs.E.values()[i].cn, i, en, func(): en = i; build()])
		"item": var ks := _wk(); for i in ks.size(): opt.append([Defs.W[ks[i]].cn, i, it, func(): it = i; build()])
	var sc := ScrollContainer.new(); sc.position = Vector2(x, 100); sc.size = Vector2(280, size.y - 330); add_child(sc); var vb := VBoxContainer.new(); vb.add_theme_constant_override("separation", 7); var mg := MarginContainer.new(); mg.add_theme_constant_override("margin_left", 10); mg.add_child(vb); sc.add_child(mg)
	for o in opt:
		var b := Kit.Btn.new(o[0], 240, 38, 19); b.skew = 4; b.pressed.connect(o[3]); vb.add_child(b)
		if o[1] == o[2]: b.fill = Kit.YEL
	if tool == "ent": _b(["站着不动", "来回巡逻", "四处走动"][beh], x, size.y - 220, 250, func(): beh = (beh + 1) % 3; build())
	y = size.y - 168.; var t := _b("试打", x, y, 250, _try); t.fill = Kit.PINK; _b("主题：" + Campaign.CH.filter(func(c): return c.id == D.th)[0].cn, x, y + 52, 250, func(): var ids := Campaign.CH.map(func(c): return c.id); D.th = ids[(ids.find(D.th) + 1) % 7]; build())
	_b("返回", x, y + 104, 250, func(): save(); M.title()); var bx := 330.; for q in [["新图纸", func(): save(); D = blank(); build()], ["上一张", func(): _cyc()], ["复制分享码", func(): save(); DisplayServer.clipboard_set(code(D)); msg = "分享码已经复制，粘贴给朋友就行。"; queue_redraw()], ["粘贴分享码", func(): _paste()], ["删掉这张", func(): _del()]]: _b(q[0], bx, size.y - 72, 176, q[1]); bx += 188
	queue_redraw()
func _wk() -> Array: return Defs.W.keys().filter(func(k): return not Defs.W[k].get("hid", false) and not k in ["fists", "nutrifle"])
func _b(t: String, x: float, y: float, w: float, f: Callable) -> Kit.Btn: var b := Kit.Btn.new(t, w, 42, 21); b.skew = 5; b.position = Vector2(x, y); b.pressed.connect(f); add_child(b); return b
func _try():
	var e := check(D)
	if e != "": msg = e; queue_redraw()
	else: save(); M.play_mine(D)
func _cyc():
	save(); var L: Array = Store.d.levels
	if L.size() > 1: var q = L.pop_front(); L.append(q); D = q; msg = "第 %s 张，一共 %d 张。" % [D.cn, L.size()]
	build()
func _paste():
	var q := decode(DisplayServer.clipboard_get())
	if q.is_empty(): msg = "剪贴板里没有分享码。"
	else: save(); D = q; msg = "图纸打开了。"
	build()
func _del(): Store.d.levels.erase(D); D = Store.d.levels[-1] if not Store.d.levels.is_empty() else blank(); Store.save(); msg = "删掉了。"; build()
func _cell(p: Vector2) -> Vector2i: return Vector2i(((p - org) / z).floor())
func _gui_input(e):
	if e is InputEventMouseMotion: hov = _cell(e.position); queue_redraw(); return
	if not e is InputEventMouseButton: return
	var c := _cell(e.position); var inside := Rect2i(0, 0, D.w, D.h).has_point(c)
	if e.button_index == MOUSE_BUTTON_RIGHT and e.pressed and inside: _wipe(c, (e.position - org) / z); build(); return
	if e.button_index != MOUSE_BUTTON_LEFT: return
	if tool == "room":
		if e.pressed and inside: drag = c
		elif not e.pressed and drag != null:
			var a: Vector2i = drag; var b := c.clamp(Vector2i.ZERO, Vector2i(D.w - 1, D.h - 1)); var r := Rect2i(Vector2i(mini(a.x, b.x), mini(a.y, b.y)), (a - b).abs() + Vector2i.ONE); drag = null
			if r.size.x < 2 or r.size.y < 2: msg = "房间至少要两格宽。"
			elif D.rooms.size() >= 40: msg = "房间太多了。"
			else: D.rooms.append([TY[ty], r.position.x, r.position.y, r.size.x, r.size.y]); msg = ""
			build()
		return
	if not e.pressed or not inside: return
	var q: Vector2 = (e.position - org) / z
	match tool:
		"door", "wide", "glass", "dry": var g := _edge(q); D.edges = D.edges.filter(func(o): return not (o[0] == g[0] and o[1] == g[1] and o[2] == g[2])); D.edges.append([g[0], g[1], g[2], tool])
		"ent": _wipe(c, Vector2(-9, -9)); D.ents.append([Defs.E.keys()[en], c.x, c.y, ["idle", "patrol", "wander"][beh]])
		"item": _wipe(c, Vector2(-9, -9)); D.items.append([_wk()[it], c.x, c.y])
		"start": D.start = [c.x, c.y]
		"exit": D.exit = [c.x, c.y]
		"del": _wipe(c, q)
	build()
func _edge(q: Vector2) -> Array: var fx := q.x - floorf(q.x); var fy := q.y - floorf(q.y); return [0, int(roundf(q.x)), int(floorf(q.y))] if minf(fx, 1. - fx) < minf(fy, 1. - fy) else [1, int(floorf(q.x)), int(roundf(q.y))]
func _wipe(c: Vector2i, q: Vector2):
	var n: int = D.ents.size() + D.items.size(); D.ents = D.ents.filter(func(o): return not (int(o[1]) == c.x and int(o[2]) == c.y)); D.items = D.items.filter(func(o): return not (int(o[1]) == c.x and int(o[2]) == c.y)); if n != D.ents.size() + D.items.size() or q.x < 0.: return
	var g := _edge(q); var m: int = D.edges.size(); D.edges = D.edges.filter(func(o): return not (int(o[0]) == g[0] and int(o[1]) == g[1] and int(o[2]) == g[2])); if m != D.edges.size(): return
	for i in range(D.rooms.size() - 1, -1, -1): var r: Array = D.rooms[i]; if Rect2i(r[1], r[2], r[3], r[4]).has_point(c): D.rooms.remove_at(i); return
func _draw():
	var R := Rect2(org, Vector2(D.w, D.h) * z); draw_rect(R.grow(6), Kit.INK); draw_rect(R, Color("2a1a50")); var own := {}; var i := 0
	for r in D.rooms:
		for y in range(r[2], r[2] + r[4]): for x in range(r[1], r[1] + r[3]): own[Vector2i(x, y)] = i
		i += 1
	for c in own: draw_rect(Rect2(org + Vector2(c) * z, Vector2(z, z)), Color(Themes.R[D.rooms[own[c]][0]].a))
	for y in D.h + 1: draw_line(org + Vector2(0, y) * z, org + Vector2(D.w, y) * z, Color(1, 1, 1, .07))
	for x in D.w + 1: draw_line(org + Vector2(x, 0) * z, org + Vector2(x, D.h) * z, Color(1, 1, 1, .07))
	for y in D.h + 1:
		for x in D.w + 1: _wall(own, x, y)
	_rest_draw()
func _wall(own: Dictionary, x: int, y: int):
		var a: int = own.get(Vector2i(x, y), -1); if a != own.get(Vector2i(x - 1, y), -1) and y < D.h: draw_line(org + Vector2(x, y) * z, org + Vector2(x, y + 1) * z, Kit.PAPER, 5.)
		if a != own.get(Vector2i(x, y - 1), -1) and x < D.w: draw_line(org + Vector2(x, y) * z, org + Vector2(x + 1, y) * z, Kit.PAPER, 5.)
func _rest_draw():
	for e in D.edges: var p := org + Vector2(e[1], e[2]) * z; var q := p + (Vector2(0, z) if int(e[0]) == 0 else Vector2(z, 0)); draw_line(p, q, {"door": Kit.YEL, "wide": Color("2a1a50"), "glass": Kit.CYAN, "dry": Color("c98a4a")}[e[3]], 8.)
	var f := Kit.smile
	for e in D.ents: var p := org + Vector2(e[1] + .5, e[2] + .5) * z; draw_circle(p, z * .42, Kit.INK); draw_circle(p, z * .35, Kit.RED); draw_string(f, p + Vector2(-z * .2, z * .15), String(Defs.E[e[0]].cn).left(1), 0, -1, int(z * .42), Kit.PAPER)
	for e in D.items: var p := org + Vector2(e[1] + .5, e[2] + .5) * z; draw_rect(Rect2(p - Vector2(z, z) * .32, Vector2(z, z) * .64), Kit.INK); draw_string(f, p + Vector2(-z * .22, z * .16), String(Defs.W[e[0]].cn).left(1), 0, -1, int(z * .44), Kit.YEL)
	for q in [[D.start, "起", Color("7be04a")], [D.exit, "出", Kit.YEL]]: var p := org + Vector2(q[0][0] + .5, q[0][1] + .5) * z; draw_circle(p, z * .46, Kit.INK); draw_circle(p, z * .4, q[2]); draw_string(f, p + Vector2(-z * .23, z * .17), q[1], 0, -1, int(z * .46), Kit.INK)
	if drag != null: var b := hov.clamp(Vector2i.ZERO, Vector2i(D.w - 1, D.h - 1)); var a: Vector2i = drag; draw_rect(Rect2(org + Vector2(mini(a.x, b.x), mini(a.y, b.y)) * z, Vector2((a - b).abs() + Vector2i.ONE) * z), Color(Kit.YEL, .4))
	draw_string(Kit.noto, Vector2(330, 60), {"room": "按住左键拖出一间房。右键擦掉。", "ent": "点格子放敌人。右键擦掉。", "item": "点格子放武器。右键擦掉。"}.get(tool, "点一下就放好。右键擦掉。"), 0, -1, 20, Kit.PAPER); draw_string(Kit.noto, Vector2(330, 94), msg, 0, -1, 20, Kit.YEL)
