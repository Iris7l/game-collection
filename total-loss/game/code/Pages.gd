class_name Pages
# 各种菜单页。M 是主场景
const HOW := {"shot": "开枪", "melee": "挥打", "finish": "补刀", "stomp": "补脚", "crash": "撞散", "wall": "撞墙", "glass": "撞出窗外", "door": "踹门", "throw": "投掷", "boom": "爆炸", "fire": "火烧", "friend": "误伤同伙", "pin": "钉墙", "zap": "漏电", "saw": "锯片", "run": "车撞", "pet": "气球狗"}
static func toast(M):
	if M.got.is_empty() or not is_instance_valid(M.menu) and not M.hub: M.got = []; return
	var s: Vector2 = M.S(); var y := 40.
	for a in M.got.slice(0, 4):
		var k := Kit.Card.new(420, 82, Kit.YEL, 1.); M.top.add_child(k); k.position = Vector2(s.x + 20, y); k.add_child(_at(Kit.label("成就：" + a[1], 25, Kit.INK, Kit.smile), 20, 8)); k.add_child(_at(Kit.label(a[2], 16, Kit.INK), 20, 46)); y += 94
		var tw: Tween = k.create_tween(); tw.tween_property(k, "position:x", s.x - 450, .25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_interval(4.5); tw.tween_property(k, "position:x", s.x + 20, .25); tw.tween_callback(k.queue_free)
	M.got = []; M.snd.play("unlock")
static func _at(c: Control, x: float, y: float) -> Control: c.position = Vector2(x, y); return c
# ---------- 章节标题 ----------
static func chapter(M, c: int, done: Callable):
	M.mode = "wait"; M.page(); var s: Vector2 = M.S(); var th: Dictionary = Themes.T[Campaign.CH[c].id]; var r := ColorRect.new(); r.color = Color(th.a); r.size = s; M.menu.add_child(r); var bar := ColorRect.new(); bar.color = Color(th.wall); bar.size = Vector2(s.x + 400, 210); bar.rotation = -.055; bar.position = Vector2(-s.x - 300, s.y * .42); M.menu.add_child(bar)
	var n := Kit.label("第%s章" % "一二三四五六七"[c], 46, Kit.PAPER, Kit.smile, 12); M.put(n, 150, s.y * .28); var t := Kit.label(Campaign.CH[c].cn, 118, Kit.INK, Kit.smile); M.put(t, 150, s.y * .42 + 14); t.rotation = -.055; t.modulate.a = 0.; var q := Kit.para(Campaign.CH[c].sub, 28, Kit.PAPER, 820); M.put(q, 156, s.y * .74); q.modulate.a = 0.
	M.snd.play("cymbal"); var tw: Tween = M.menu.create_tween(); tw.tween_property(bar, "position:x", -120., .28).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT); tw.tween_property(t, "modulate:a", 1., .12); tw.tween_property(q, "modulate:a", 1., .3); tw.tween_interval(2.4); var once := [false]
	var go := func(): if not once[0]: once[0] = true; done.call()
	tw.tween_callback(go); M.esc = go
# ---------- 第一次打开：先选难度 ----------
static func first(M, done: Callable):
	M.page(); M.bg(); M.head_title("先选个难度", "一颗子弹就会散架，敌人也一样。散架以后按一下就从这一层重来，不扣东西。以后可以在设置里改。"); var s: Vector2 = M.S(); var x := s.x / 2. - 640.; var i := 0
	for q in [["第一次玩这种游戏", "敌人发现你以后，要过一阵才开枪，子弹也飞得慢。每层自带一个安全气囊，能替你挡一次。准星会帮你修正一点。", 0, 1], ["玩过几款", "敌人反应正常，没有气囊。前几层会放慢节奏，让你先熟悉。", 1, 0], ["越难越好", "敌人看见你就开枪，前几层也不放慢。", 2, 0]]:
		var c: Kit.Card = M.put(Kit.Card.new(400, 330, [Color("ffe27a"), Kit.PAPER, Color("ff9ad0")][i], [-1.2, .6, 1.3][i]), x, 210); M.put(Kit.label(q[0], 34, Kit.RED, Kit.smile), 28, 28, c); M.put(Kit.para(q[1], 23, Kit.INK, 344), 28, 96, c)
		var b: Kit.Btn = M.btn("就选这个", x + 75, 572, func(): Store.d.set.diff = q[2]; Store.d.set.assist = q[3]; Store.d.set.cue = 0 if q[2] == 2 else 1; Store.save(); done.call(), 250, 62, 29); if i == 0: b.grab_focus.call_deferred()
		x += 440; i += 1
# ---------- 资料室 ----------
static func codex(M, bk: Callable, tab := 0):
	M.page(); M.remake = codex.bind(M, bk, tab); M.bg(); M.snd.music("codex"); M.snd.muffle(false); M.head_title("资料室"); var s: Vector2 = M.S(); var tabs := ["怎么玩", "录像带", "敌人", "武器", "成就", "统计"]
	for i in tabs.size(): var b: Kit.Btn = M.btn(tabs[i], 320 + i * 176, 46, func(): codex(M, bk, i), 160, 50, 24); if i == tab: b.fill = Kit.YEL; b.grab_focus.call_deferred()
	M.btn("返回", 70, s.y - 96, bk, 200)
	match tab - 1:
		-1:
			var c: Kit.Card = M.put(Kit.Card.new(s.x - 160, 590, Kit.PAPER, 0.), 80, 130); var y := 24.
			for q in [["先看，再进门", "按住 %s 能看得更远，隔着玻璃也能看。记住屋里谁拿着枪，先解决他。" % M.kn("look")], ["让他们来找你", "开枪很响，附近的人都会跑过来。开一枪，然后退回门边等着，他们会一个一个进来。"], ["想安静就别开枪", "近战、撞人、扔东西都不出声，隔壁听不见。"], ["门和墙都是武器", "按 %s 撞门，门后的人直接散架。把人撞到墙上也一样。黄黑条纹的薄墙可以整面撞穿。" % M.kn("dash")], ["手里有什么用什么", "右键捡东西，也能把手里的扔出去。打空的枪扔到脸上，能把人砸倒，再补一脚。"], ["来不及就放慢时间", "按住 %s，趁子弹还在飞，走开就行。胶片靠击倒敌人补回来。" % M.kn("slow")], ["散架了就再来", "同一层里，敌人站的位置不会变。不用卡准哪一瞬间，多试两次，把路线想清楚就过了。"]]: M.put(Kit.label(q[0], 27, Kit.RED, Kit.smile), 34, y, c); M.put(Kit.para(q[1], 21, Kit.INK, s.x - 560), 330, y + 3, c); y += 80
		0:
			var box: Kit.Card = M.put(Kit.Card.new(560, 520, Kit.PAPER, 1.), s.x - 640, 150); var ti := Kit.label("", 34, Kit.RED, Kit.smile); M.put(ti, 34, 26, box); var tx := Kit.para("把带子放进机器就能听。每一关都藏着一盘，多半在离门口最远的角落。", 27, Kit.INK, 490); M.put(tx, 34, 96, box); var k := 0
			for i in 36:
				var id: String = Campaign.LV[i].id; var ok: bool = Store.d.tapes.has(id); var b: Kit.Btn = M.btn(id if ok else "—", 70 + (i % 6) * 134, 156 + (i / 6) * 92, func(): pass, 118, 74, 27); b.skew = 5; b.disabled = not ok; k += int(ok)
				if ok: b.pressed.connect(func(): ti.text = "录像带 " + id; tx.text = Meta.TAPES[i]; M.snd.play("take"))
			M.put(Kit.label("找到 %d / 36 盘" % k, 24, Kit.PAPER, null, 6), 300, s.y - 80)
		1: _list(M, Defs.E.keys().map(func(k): return [Defs.E[k].cn, Defs.E[k].m, Meta.WHO[k], int(Store.d.enem.get(k, 0)), "击倒"]) + ["fender", "skip", "mascot", "applause", "dealer", "paragon", "zero"].map(func(k): return [Boss.D[k].cn, Boss.D[k].model, Meta.WHO[k], int(Store.d.lv.has({"fender": "1-6", "skip": "2-6", "mascot": "3-6", "applause": "4-6", "dealer": "5-6", "paragon": "6-6", "zero": "7-6"}[k])), "打败"]))
		2:
			var a := []; for k in Defs.W: var w: Dictionary = Defs.W[k]; if not w.get("hid", false) and not k in ["fists", "nutrifle"]: a.append([w.cn, k, _wtext(w), int(Store.d.weap.get(k, 0)) if Store.d.weap.has(k) else -1, "击倒"])
			_list(M, a, true)
		3:
			var sc := ScrollContainer.new(); sc.size = Vector2(s.x - 140, s.y - 270); M.put(sc, 70, 140); var g := GridContainer.new(); g.columns = 3; g.add_theme_constant_override("h_separation", 18); g.add_theme_constant_override("v_separation", 14); sc.add_child(g)
			for a in Meta.ACH: var ok: bool = Store.d.ach.has(a[0]); var c := Kit.Card.new((s.x - 210) / 3., 84, Kit.YEL if ok else Color("5b4f86")); g.add_child(c); c.add_child(_at(Kit.label(a[1], 25, Kit.INK if ok else Kit.PAPER, Kit.smile), 18, 8)); c.add_child(_at(Kit.label(a[2], 16, Kit.INK if ok else Color("c9bfe6")), 18, 48))
			M.put(Kit.label("%d / %d" % [Store.d.ach.size(), Meta.ACH.size()], 28, Kit.PAPER, Kit.bang, 8), 300, s.y - 84)
		4:
			var c: Kit.Card = M.put(Kit.Card.new(700, 560, Kit.PAPER, -1.), 80, 150); var y := 30.; var nl := 0; for i in 42: if Store.d.lv.has(Campaign.LV[i].id): nl += 1
			for q in [["打完的关卡", "%d / 42" % nl], ["总评", str(Store.points())], ["一共击倒", str(int(Store.d.kills))], ["一共散架", str(int(Store.d.deaths))], ["打架的时间", M._t(float(Store.d.time))], ["夜班最远", "第 %d 层" % int(Store.d.night.floors)], ["夜班最高分", str(int(Store.d.night.best))], ["用过的武器", "%d / %d" % [Store.d.weap.size(), Defs.W.values().filter(func(w): return not w.get("hid", false)).size() - 2]], ["录像带", "%d / 36" % Store.d.tapes.size()]]: M.put(Kit.label(q[0], 27, Kit.INK, Kit.smile), 36, y, c); M.put(Kit.label(q[1], 27, Kit.RED, Kit.smile), 380, y, c); y += 57
			var c2: Kit.Card = M.put(Kit.Card.new(560, 560, Kit.CYAN, 1.), s.x - 650, 150); M.put(Kit.label("都是怎么打倒的", 30, Kit.INK, Kit.smile), 32, 20, c2); var hs: Array = Store.d.how.keys(); hs.sort_custom(func(a, b): return Store.d.how[a] > Store.d.how[b]); var top: float = Store.d.how[hs[0]] if not hs.is_empty() else 1.; var y2 := 76.
			for h in hs.slice(0, 11): M.put(Kit.label(HOW.get(h, h), 20, Kit.INK), 32, y2, c2); var r := ColorRect.new(); r.color = Kit.INK; r.size = Vector2(300. * Store.d.how[h] / top + 3., 20); M.put(r, 150, y2 + 4, c2); M.put(Kit.label(str(int(Store.d.how[h])), 18, Kit.INK), 162 + r.size.x, y2 + 1, c2); y2 += 42
static func _wtext(w: Dictionary) -> String:
	var a := []
	if w.get("lob", false): a.append("左键直接扔出去" + (("，一次带 %d 个" % w.mag) if w.mag > 1 else ""))
	elif w.k == "melee": a.append("近战，" + ("够得很远" if w.reach > 1.8 else ("够得比较远" if w.reach > 1.5 else "要贴近了打")) + ("，挥得慢" if w.cd > .45 else ("，挥得快" if w.cd < .29 else "")))
	else: a.append("%d 发" % w.mag + ("，连发" if w.get("au", false) else "") + ("，霰弹" if w.n > 1 else "") + ("，没有声音" if w.no == 0 else ""))
	for q in [["parry", "可以把子弹打回去"], ["guard", "挥动时能挡子弹"], ["front", "拿在手里就能挡住正面的子弹"], ["slam", "砸下去会震倒一圈人"], ["zap", "电会跳到旁边的人身上"], ["fling", "打中的人会飞出去"], ["saw", "按住不放一直锯，声音很大"], ["glide", "拿着它冲撞恢复得更快"], ["lethal", "扔出去也能打散敌人"], ["pin", "把人钉在墙上"], ["fire", "会点着地面"], ["boom", "打到哪里炸哪里"], ["drag", "把人推着往后飞"], ["ghost", "穿墙，也穿人"], ["wind", "要先转起来才能开火"], ["blast", "整排人一起推倒"], ["ret", "会自己飞回来"], ["roll", "一路撞倒一排人"], ["bn", "会在墙上弹一次"], ["brs", "一次三发"], ["foam", "扔出去能灭火"]]: if w.get(q[0], false): a.append(q[1])
	for q in [["fire", "落地起火"], ["boom", "落地爆炸"], ["flash", "晃倒周围所有人"], ["puff", "把人推开"]]: if w.get("thr", "") == q[0]: a.append(q[1])
	return "。".join(a) + "。"
static func _list(M, rows: Array, weap := false):
	var s: Vector2 = M.S(); var sc := ScrollContainer.new(); sc.size = Vector2(620, s.y - 270); sc.follow_focus = true; M.put(sc, 70, 140); var g := GridContainer.new(); g.columns = 2; g.add_theme_constant_override("h_separation", 26); g.add_theme_constant_override("v_separation", 14); var mg := MarginContainer.new(); mg.add_theme_constant_override("margin_left", 12); mg.add_theme_constant_override("margin_top", 6); mg.add_child(g); sc.add_child(mg)
	var vp: Control = M._portrait(400, 360); M.put(vp, 760, 150); var nm := Kit.label("", 44, Kit.YEL, Kit.smile, 12); M.put(nm, 760, 530); var tx := Kit.para("", 24, Kit.PAPER, s.x - 850); M.put(tx, 762, 596); var ct := Kit.label("", 24, Kit.CYAN, Kit.smile, 6); M.put(ct, 1190, 170); var first := true
	for r in rows:
		var ok: bool = r[3] >= (0 if weap else 1); var b := Kit.Btn.new(r[0] if ok else "？", 260, 52, 22); b.skew = 5; g.add_child(b)
		var show := func():
			nm.text = r[0] if ok else "还没见过"; tx.text = r[2] if ok else ("捡起来用一次，这里就会有记录。" if weap else "打倒一次，这里就会有记录。"); ct.text = "%s %d 次" % [r[4], r[3]] if ok else ""
			if ok and weap: _show_w(M, r[1])
			elif ok: M._show_who(r[1])
		b.focus_entered.connect(show); b.pressed.connect(show); if first and ok: first = false; show.call()
static func _show_w(M, id: String):
	if not is_instance_valid(M.spk): return
	M.spk_who = "w" + id; if is_instance_valid(M.spk_rig): M.spk_rig.queue_free()
	var o := Node3D.new(); M.spk.add_child(o); var g := Rig.inst("res://models/weapons/%s.glb" % id); o.add_child(g); M.spk_rig = o; var cam: Camera3D = M.spk.get_node("cam"); cam.position = Vector3(0, 0, -2.4); cam.look_at(Vector3.ZERO)
	# 按模型大小摆正：最长的一边横过来，侧面朝镜头
	var bb := AABB(); var fst := true
	for m in g.find_children("*", "MeshInstance3D", true, false):
		var b: AABB = m.global_transform * m.get_aabb(); bb = b if fst else bb.merge(b); fst = false
	g.position = -bb.get_center(); var tilt := Node3D.new(); o.remove_child(g); tilt.add_child(g); o.add_child(tilt); var z := bb.size; var longest: float = maxf(z.x, maxf(z.y, z.z)); tilt.scale = Vector3.ONE * (.86 / maxf(longest, .01))
	tilt.basis = (Basis(Vector3.BACK, .42) * Basis(Vector3.UP, (PI / 2 if z.z > z.x else 0.) + .35) * Basis(Vector3.RIGHT, .18)).scaled(tilt.scale)
	var tw := o.create_tween().set_loops(); tw.tween_property(o, "rotation:y", .5, 1.8).set_trans(Tween.TRANS_SINE); tw.tween_property(o, "rotation:y", -.5, 3.6).set_trans(Tween.TRANS_SINE); tw.tween_property(o, "rotation:y", 0., 1.8).set_trans(Tween.TRANS_SINE)
# ---------- 改键 ----------
static func keys(M, bk: Callable):
	M.page(); M.remake = Callable(); M.bg(); M.head_title("改键位", "点一下要改的动作，再按新的键。鼠标左键开火和右键捡扔不能改。"); var s: Vector2 = M.S(); var y := 180.; var i := 0
	for q in [["up", "往上走"], ["down", "往下走"], ["left", "往左走"], ["right", "往右走"], ["dash", "冲撞"], ["slow", "放慢时间"], ["look", "往远处看"], ["restart", "马上重来"], ["tool", "随身道具，夜班用"], ["pause", "暂停"]]:
		var b: Kit.Btn = M.btn("%s：%s" % [q[1], M.kn(q[0])], 90 + (i % 2) * 460, y + (i / 2) * 82, func(): pass, 420, 62, 27); i += 1; if i == 1: b.grab_focus.call_deferred()
		b.pressed.connect(func():
			b.text = q[1] + "：按一个键"; b.queue_redraw(); var k := Grab.new(); M.menu.add_child(k)
			k.got = func(c: int):
				for a in ["up", "down", "left", "right", "dash", "slow", "look", "restart", "tool", "pause"]: if a != q[0] and InputMap.action_get_events(a)[0].physical_keycode == c: Store.d.binds[a] = InputMap.action_get_events(q[0])[0].physical_keycode
				Store.d.binds[q[0]] = c; Store.save(); M._keys(); keys(M, bk))
	M.btn("恢复默认", 90, y + 5 * 82, func(): Store.d.binds = {}; Store.save(); M._keys(); keys(M, bk), 420, 62, 27); M.btn("返回", 70, s.y - 96, func(): M.settings(bk), 200)
class Grab extends Node:
	var got: Callable
	func _input(e):
		if e is InputEventKey and e.pressed and not e.echo: get_viewport().set_input_as_handled(); got.call(e.physical_keycode if e.physical_keycode else e.keycode); queue_free()
# ---------- 夜班：挑改装、选路、仓库、储物柜、挑战 ----------
static func _chips(M, id: String, x: float, y: float, par: Control) -> float:
	for g in Night.meta(id)[0]: var t: Array = Night.TAG[g]; var l := Kit.label(t[0], 16, Kit.INK, Kit.smile); var w := l.get_minimum_size().x + 18.; var c := Kit.Card.new(w, 26, Color(t[1])); M.put(c, x, y, par); M.put(l, 9, 3, c); x += w + 12.
	return x
static func _card(M, id: String, x: float, y: float, w := 380., h := 300.) -> Kit.Card:
	var q := Night.find(id); var lv: int = q[4]; var c: Kit.Card = M.put(Kit.Card.new(w, h, [Kit.PAPER, Color("ffe27a"), Color("ff9ad0"), Color("b9a8e8"), Color("ffb0a4"), Kit.PAPER][lv], randf_range(-1., 1.)), x, y); c.dots = Color(1, .5, .7, .2); M.put(Kit.Pic.new(id, 74.), 18, 18, c)
	M.put(Kit.label(q[1], 32 if String(q[1]).length() < 7 else (27 if String(q[1]).length() < 9 else 23), Kit.RED if lv != 3 else Kit.INK, Kit.smile), 106, 20, c); var have := int(M.night.mods.get(id, 0)); M.put(Kit.label(["", "稀有", "成套", "条款", "赌一把，有得有失", ""][lv] + ("" if q[3] < 2 or lv > 1 else ("  最多 %d 件" % q[3] if have == 0 else "  已装 %d 件，最多 %d 件" % [have, q[3]])), 16, Kit.INK), 107 if lv > 0 else 98, 62, c)
	M.put(Kit.para(q[2], 21, Kit.INK, w - 44), 22, 108, c); _chips(M, id, 22, h - 42, c); var y2 := h - 76.
	if lv < 2:
		var pa := Night.partner(M.night.mods, id); var le := Night.leads(id).filter(func(k): return not Night.open(M.night.mods, k))
		if not pa.is_empty(): M.put(Kit.label("装上就能凑齐：" + "、".join(pa.map(func(k): return Night.find(k)[1])), 17, Color("c2185b"), Kit.smile), 22, y2, c)
		elif not le.is_empty(): M.put(Kit.label("之后会出现：" + "、".join(le.slice(0, 2).map(func(k): return Night.find(k)[1])) + (" 等" if le.size() > 2 else ""), 16, Color("5b4f86")), 22, y2, c)
	return c
# 身上的改装：一排图标，凑满的流派写在前面
static func strip(M, x: float, y: float, w: float):
	var tg := Night.tags(M.night.mods); var ks := tg.keys().filter(func(k): return tg[k] > 0); ks.sort_custom(func(a, b): return tg[a] > tg[b]); var cx := x
	for g in ks.slice(0, 9 if w > 800. else 4):
		var t: Array = Night.TAG[g]; var n: int = tg[g]; var l := Kit.label("%s %d%s" % [t[0], n, "" if n >= 6 else (" / 6" if n >= 3 else " / 3")], 18, Kit.INK, Kit.smile); var cw := l.get_minimum_size().x + 20.; var c: Kit.Card = M.put(Kit.Card.new(cw, 30, Color(t[1]) if n >= 3 else Color(t[1]).lerp(Color("5b4f86"), .55)), cx, y); M.put(l, 10, 4, c); cx += cw + 14.
	var ids: Array = M.night.mods.keys().filter(func(k): return not Night.find(k).is_empty() and Night.find(k)[4] != 5); var sz := 46. if ids.size() < 34 else 36.; var ix := x; var iy := y + 44.
	for id in ids:
		var t := Kit.Tile.new(id, sz, int(M.night.mods[id])); t.focus_mode = Control.FOCUS_NONE; t.tooltip_text = Night.find(id)[1] + "：" + Night.find(id)[2]; M.put(t, ix, iy); ix += sz + 10.
		if ix + sz > x + w: ix = x; iy += sz + 10.
# 随身配置的完整说明
static func build(M, bk: Callable):
	M.page(); M.remake = build.bind(M, bk); M.bg(); M.head_title("身上的改装", "同一个流派凑满三件，敌人反应会慢一点；凑满六件，每层多一个气囊。下面还列着各自的好处。"); var s: Vector2 = M.S(); var ids: Array = M.night.mods.keys().filter(func(k): return not Night.find(k).is_empty()); ids.sort_custom(func(a, b): return Night.find(a)[4] > Night.find(b)[4])
	var box: Kit.Card = M.put(Kit.Card.new(560, 210, Kit.PAPER), 76, s.y - 330); var fst := true; var i := 0
	for id in ids:
		var t := Kit.Tile.new(id, 70, int(M.night.mods[id])); M.put(t, 76 + (i % 10) * 84, 160 + (i / 10) * 84); i += 1; t.focus_entered.connect(func(): _info(M, box, id)); if fst: fst = false; t.grab_focus.call_deferred()
	var tg := Night.tags(M.night.mods); var ks: Array = Night.TAG.keys(); ks.sort_custom(func(a, b): return int(tg.get(a, 0)) > int(tg.get(b, 0))); var y := 160.
	for g in ks.slice(0, 9):
		var n := int(tg.get(g, 0)); if n == 0: continue
		var t: Array = Night.TAG[g]; var c: Kit.Card = M.put(Kit.Card.new(500, 66, Color(t[1]) if n >= 3 else Color("6f6596")), s.x - 590, y); M.put(Kit.label("%s  %d" % [t[0], n], 25, Kit.INK if n >= 3 else Kit.PAPER, Kit.smile), 16, 14, c); M.put(Kit.label("三件  " + t[2], 16, Kit.INK if n >= 3 else Color("c9bfe6")), 130, 8, c); M.put(Kit.label("六件  " + t[3], 16, Kit.INK if n >= 6 else (Color(Kit.INK, .5) if n >= 3 else Color("a99fd0"))), 130, 34, c); y += 78
	M.btn("返回", 70, s.y - 96, bk, 200)
static func _info(M, box: Kit.Card, id: String, extra := ""):
	for c in box.get_children(): c.queue_free()
	var q := Night.find(id); var w := box.size.x; M.put(Kit.Pic.new(id, 84.), 20, 20, box); M.put(Kit.label(q[1], 34, Kit.RED, Kit.smile), 124, 18, box); _chips(M, id, 126, 68, box); M.put(Kit.para(q[2] + ("" if extra == "" else "\n" + extra), 22, Kit.INK, w - 48), 24, 122, box)
# ---------- 开工前：流派、身子、随身道具、班次 ----------
static func gear(M, sd: int, day: String):
	M.page(); M.remake = gear.bind(M, sd, day); M.bg(); M.head_title("今晚怎么上班", "流派、身子和随身道具各挑一样。夜班走得越远，能挑的就越多。"); var s: Vector2 = M.S(); var far := int(Store.d.night.floors); var sel: Array = Store.d.gear; var tiles := [[], [], []]; var box: Kit.Card = M.put(Kit.Card.new(860, 230, Kit.PAPER, -.4), 76, 560)
	for r in 3:
		var rows: Array = [Night.SCHOOL, Night.BODY, Night.GADGET][r]; M.put(Kit.label(["流派", "身子", "随身道具"][r], 30, Kit.YEL, Kit.smile, 8), 76, 194 + r * 122); var i := 0
		for q in rows:
			var need: int = q[4] if r == 2 else q[q.size() - 1]; var t := Kit.Tile.new(q[0], 88); t.col = [Color("ffcb1f"), Color("ff9ad0"), Color("35e0f0")][r]; t.shut = far < need and need > 0; t.on = sel[r] == q[0]; M.put(t, 236 + i * 108, 168 + r * 122); tiles[r].append(t); i += 1
			t.focus_entered.connect(func(): _info(M, box, q[0], "夜班到过第 %d 层以后开放。" % need if t.shut else ("按 %s 使用。" % M.kn("tool") if r == 2 else "")))
			t.pressed.connect(func():
				if t.shut: return
				sel[r] = q[0]; for o in tiles[r]: o.on = o == t; o.queue_redraw())
			if t.on and r == 0: t.grab_focus.call_deferred()
	var a := [clampi(int(Store.d.asc_now), 0, int(Store.d.asc))]; var ab: Kit.Card = M.put(Kit.Card.new(480, 150, Color("b9a8e8"), .5), 980, 560); var an := Kit.label("", 28, Kit.INK, Kit.smile); M.put(an, 22, 14, ab); var ad := Kit.para("", 19, Kit.INK, 436); M.put(ad, 22, 58, ab)
	var fresh := func(): an.text = "普通夜班" if a[0] == 0 else "第 %d 档夜班" % a[0]; ad.text = ("撑过第十五层，就会开放更难的一档。" if int(Store.d.asc) == 0 else "已经开放到第 %d 档。" % int(Store.d.asc)) if a[0] == 0 else ("这一档新加的条件：" + Night.ASC[a[0]] + ("前面几档的条件也都算。" if a[0] > 1 else ""))
	fresh.call(); var lb: Kit.Btn = M.btn("轻松一档", 984, 724, func(): a[0] = maxi(0, a[0] - 1); fresh.call(), 226, 50, 23); var rb: Kit.Btn = M.btn("难一档", 1230, 724, func(): a[0] = mini(int(Store.d.asc), a[0] + 1); fresh.call(), 226, 50, 23); lb.disabled = int(Store.d.asc) == 0; rb.disabled = lb.disabled
	var go: Kit.Btn = M.btn("开工", s.x - 330, s.y - 104, func(): Store.d.asc_now = a[0]; Store.save(); M.night_start(sd, day, "", sel.duplicate(), a[0]), 250, 68, 34); go.fill = Kit.YEL; go.hot = Kit.PINK
	M.btn("随便来一套", s.x - 640, s.y - 100, func(): for r in 3: var ok: Array = tiles[r].filter(func(t): return not t.shut); var t: Kit.Tile = ok[randi() % ok.size()]; sel[r] = t.id; for o in tiles[r]: o.on = o == t; o.queue_redraw(), 270, 60, 27); M.btn("返回", 70, s.y - 96, M.night_page, 200)
# ---------- 改装手册 ----------
static func book(M, bk: Callable, tab := 0):
	M.page(); M.remake = book.bind(M, bk, tab); M.bg(); M.head_title("改装手册"); var s: Vector2 = M.S(); var tabs := ["全部改装", "成套", "赌一把", "流派"]
	for i in tabs.size(): var b: Kit.Btn = M.btn(tabs[i], 400 + i * 190, 46, func(): book(M, bk, i), 172, 50, 24); if i == tab: b.fill = Kit.YEL
	M.btn("返回", 70, s.y - 96, bk, 200)
	if tab == 3:
		var i := 0
		for g in Night.TAG: var t: Array = Night.TAG[g]; var c: Kit.Card = M.put(Kit.Card.new((s.x - 200) / 2., 78, Color(t[1])), 76 + (i % 2) * ((s.x - 200) / 2. + 26), 140 + (i / 2) * 92); M.put(Kit.label(t[0], 30, Kit.INK, Kit.smile), 20, 18, c); M.put(Kit.label("凑满三件：" + t[2], 18, Kit.INK), 130, 10, c); M.put(Kit.label("凑满六件：" + t[3], 18, Kit.INK), 130, 40, c); i += 1
		return
	var rows: Array = [Night.P, Night.SETS, Night.WILD][tab]; var box: Kit.Card = M.put(Kit.Card.new(470, 400, Kit.PAPER, .6), s.x - 546, 150); var sc := ScrollContainer.new(); sc.size = Vector2(s.x - 660, s.y - 270); sc.follow_focus = true; M.put(sc, 70, 140); var g := GridContainer.new(); g.columns = 10; g.add_theme_constant_override("h_separation", 16); g.add_theme_constant_override("v_separation", 16); var mg := MarginContainer.new(); for m in ["left", "top", "bottom"]: mg.add_theme_constant_override("margin_" + m, 10)
	mg.add_child(g); sc.add_child(mg); var got := 0; var fst := true
	for q in rows:
		var ok: bool = Store.d.mseen.has(q[0]); got += int(ok); var t := Kit.Tile.new(q[0], 72); t.shut = not ok; g.add_child(t); var ex := ""
		if tab == 1: ex = "需要：" + "、".join(q.slice(3).map(func(k): return Night.find(k)[1]))
		elif not Night.meta(q[0])[2].is_empty(): ex = "先装上其中一件才会出现：" + "、".join(Night.meta(q[0])[2].map(func(k): return Night.find(k)[1]))
		if ok: ex += ("\n" if ex != "" else "") + "一共装过 %d 次。" % int(Store.d.mseen[q[0]])
		t.focus_entered.connect(func(): _info(M, box, q[0], ex)); if fst: fst = false; t.grab_focus.call_deferred()
	M.put(Kit.label("装过 %d / %d" % [got, rows.size()], 26, Kit.PAPER, Kit.smile, 8), 300, s.y - 84)
static func logs(M):
	M.page(); M.remake = logs.bind(M); M.bg(); M.head_title("值班记录", "最近二十个夜班。"); var s: Vector2 = M.S(); var sc := ScrollContainer.new(); sc.size = Vector2(s.x - 140, s.y - 280); M.put(sc, 70, 150); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 18); sc.add_child(v)
	for q in Store.d.nlog:
		var c := Kit.Card.new(s.x - 190, 104, Kit.PAPER); v.add_child(c); M.put(Kit.label("第 %d 层" % int(q.n), 32, Kit.RED, Kit.smile), 20, 12, c); M.put(Kit.label("%d 分   %s" % [int(q.s), q.t] + ("   第 %d 档" % int(q.a) if int(q.a) > 0 else ""), 17, Kit.INK), 20, 62, c); var x := 330.
		for k in q.m: if not Night.find(k).is_empty(): var t := Kit.Tile.new(k, 38, int(q.m[k])); t.focus_mode = Control.FOCUS_NONE; t.tooltip_text = Night.find(k)[1]; if x < s.x - 260.: M.put(t, x, 32, c); x += 47.
	if Store.d.nlog.is_empty(): M.put(Kit.label("上过夜班以后，这里会有记录。", 26, Kit.PAPER), 76, 170)
	M.btn("返回", 70, s.y - 96, M.night_page, 200).grab_focus.call_deferred()
static func take(M, id: String):
	if id.begins_with("g_"):
		if M.night.gun != "": M.night.mods.erase(M.night.gun)
		M.night.gun = id; M.night.mods.start_w = id.substr(2)
	Store.add("mseen", id); if id == "wild_debt": M.night.coin += 120
	M.night.mods[id] = int(M.night.mods.get(id, 0)) + 1; if id.begins_with("x_"): M.night.sets += 1; M.got += Meta.check({set=true})
static func pick(M, ti: String, sub: String, rare: bool, done: Callable, salt := 0):
	M.page(); M.bg(); M.snd.music("shop"); M.snd.muffle(false); M.head_title(ti, sub); M.snd.play("card", null, 1., 1.); var s: Vector2 = M.S(); var rg := RandomNumberGenerator.new(); rg.seed = int(M.night.sd) * 31 + int(M.night.n) + salt * 977; var n := 3 + int(Store.d.perks.has("p_four")) + int(Night.tier(M.night.mods, "coin") > 1) - int(int(M.night.get("asc", 0)) >= 7); var ch := Night.roll(M.night, n, rg, rare); var w := 380. if ch.size() < 4 else (340. if ch.size() < 5 else 280.); var x := s.x / 2. - ch.size() * (w + 24) / 2.; var k := 0
	for id in ch:
		_card(M, id, x, 170, w, 330); var b: Kit.Btn = M.btn("装上", x + w / 2. - 120, 522, func(): take(M, id); M.snd.play("unlock"); M.snd.play("card"); done.call(), 240, 60, 29); if k == 0: b.grab_focus.call_deferred()
		if Night.find(id)[4] == 2: b.fill = Kit.PINK
		x += w + 24; k += 1
	if ch.is_empty(): done.call_deferred()
	var rb: Kit.Btn = M.btn("重新抽，还能抽 %d 次" % int(M.night.re), s.x / 2. - 330, 604, func(): M.night.re -= 1; pick(M, ti, sub, rare, done, salt + 1), 310, 52, 22); rb.disabled = int(M.night.re) <= 0
	M.btn("不要了，换 25 枚零件币", s.x / 2. + 10, 604, func(): M.night.coin += 25; done.call(), 310, 52, 22); M.btn("看说明", s.x - 250, 604, func(): build(M, func(): pick(M, ti, sub, rare, done, salt)), 170, 52, 22); M._mod_list(70, 686); toast(M)
const KIND := {"plain": ["普通楼层", "没有额外的条件。", Kit.PAPER], "elite": ["加班楼层", "敌人更难对付，清完可以挑稀有改装，也多拿零件币。", Color("ffe27a")], "dark": ["停电楼层", "整层没有灯，零件币多拿一些。", Color("8f7fd0")], "shop": ["仓库", "不用打。用零件币买改装，再去下一层。", Kit.CYAN], "rest": ["维修站", "不用打。装好一个气囊，再去下一层。", Color("9be8a0")], "deal": ["签条款", "先收下一条坏处，换一件稀有改装，再去下一层。", Color("ff9ad0")]}
static func route(M):
	M.page(); M.bg(); var nx: int = int(M.night.n) + 1; var s: Vector2 = M.S(); M.head_title("下一层去哪儿", "第 %d 层。手里有 %d 枚零件币。" % [nx, M.night.coin]); var rg := RandomNumberGenerator.new(); rg.seed = int(M.night.sd) * 77 + nx; var ks := ["plain"]
	if M.bossf(nx):
		ks = ["plain"]; if M.night.ch != "boss": ks.append("rest"); ks.append("shop")
	else:
		var pool := ["elite", "shop", "rest", "dark", "deal", "elite", "shop"]; while ks.size() < 3: var q: String = pool[rg.randi() % pool.size()]; if not q in ks: ks.append(q)
	var x := s.x / 2. - ks.size() * 212.; var i := 0
	for k in ks:
		var q: Array = KIND[k]; var boss: bool = k == "plain" and M.bossf(nx); var c: Kit.Card = M.put(Kit.Card.new(394, 280, q[2], [-1.2, .8, 1.4][i]), x, 210); c.dots = Color(1, 1, 1, .3); M.put(Kit.label(q[0] if not boss else "熟人在等你", 38, Kit.INK, Kit.smile), 28, 28, c); M.put(Kit.para(q[1] if not boss else "这一层是头目。打赢了可以挑稀有改装。", 24, Kit.INK, 336), 28, 104, c)
		var b: Kit.Btn = M.btn("走这边", x + 72, 520, func(): _go(M, k), 250, 62, 30); if i == 0: b.grab_focus.call_deferred()
		x += 424; i += 1
	if Store.d.perks.has("p_heads") and nx % 5 == 1: M.btn("换个脑袋", s.x / 2. - 130, 606, func(): M.heads(func(): route(M), func(): M.night.head = Store.d.head; route(M)), 260, 50, 24)
	M._mod_list(70, 686)
static func _go(M, k: String):
	M.night.kind = k if k in ["elite", "dark"] else ""; var next := func(): M.clear_menu(); M.cut(M.night_floor)
	match k:
		"shop": shop(M, next)
		"rest":
			M.night.mods["airbag"] = 1; M.snd.play("airbag")
			if Store.d.perks.has("p_heal"): pick(M, "维修站", "气囊装好了，再挑一件带走。", false, next, 5)
			else: next.call()
		"deal":
			M.page(); M.bg(); M.head_title("签条款", "条款会跟着你一整个夜班。"); var s: Vector2 = M.S(); var rg := RandomNumberGenerator.new(); rg.seed = int(M.night.sd) * 13 + int(M.night.n); var cs := Night.CURSE.duplicate(); Furnish._shuffle(cs, rg); var x := s.x / 2. - 410.
			for i in 2: var cid: String = cs[i][0]; _card(M, cid, x, 210, 390, 260); var b: Kit.Btn = M.btn("签字", x + 75, 500, func(): M.night.mods[cid] = int(M.night.mods.get(cid, 0)) + 1; M.snd.play("stamp"); pick(M, "条款生效", "作为交换，挑一件稀有改装。", true, next, 9), 240, 60, 29); x += 430; if i == 0: b.grab_focus.call_deferred()
			M.btn("算了，直接走", s.x / 2. - 150, 600, next, 300, 52, 24); M._mod_list(70, 686)
		_: next.call()
static func shop(M, done: Callable, sold := []):
	M.page(); M.bg(); M.head_title("仓库", "手里有 %d 枚零件币。" % M.night.coin); var s: Vector2 = M.S(); var rg := RandomNumberGenerator.new(); rg.seed = int(M.night.sd) * 41 + int(M.night.n); var ids: Array = Night.roll(M.night, 4, rg) if sold.is_empty() else sold[0]; if sold.is_empty(): sold = [ids, []]
	var x := s.x / 2. - ids.size() * 182.; var disc := (.7 if Store.d.perks.has("p_shop") else 1.) * (.9 if Night.tier(M.night.mods, "coin") > 0 else 1.) * (1.3 if int(M.night.get("asc", 0)) >= 6 else 1.)
	for id in ids:
		var q := Night.find(id); var pr := int([46, 80, 100, 0, 40][q[4]] * disc); _card(M, id, x, 174, 340, 326); var b: Kit.Btn = M.btn("%d 枚" % pr if not id in sold[1] else "卖掉了", x + 60, 512, func(): M.night.coin -= pr; take(M, id); sold[1].append(id); M.snd.play("cash"); shop(M, done, sold), 220, 56, 27); b.disabled = id in sold[1] or M.night.coin < pr; x += 364
	var pb := int(50 * disc); var bb: Kit.Btn = M.btn("装一个气囊，%d 枚" % pb, s.x / 2. - 330, 596, func(): M.night.coin -= pb; M.night.mods.airbag = 1; M.snd.play("airbag"); shop(M, done, sold), 310, 54, 23); bb.disabled = M.night.coin < pb or M.night.mods.has("airbag") or M.night.mods.has("wild_glass"); var g: Kit.Btn = M.btn("去下一层", s.x / 2. + 10, 596, done, 310, 54, 25); g.fill = Kit.YEL; g.grab_focus.call_deferred(); M._mod_list(70, 686)
static func locker(M):
	M.page(); M.remake = locker.bind(M); M.bg(); M.head_title("储物柜", "工资 %d 块。买下来的东西每个夜班都有效。" % int(Store.d.wage)); var s: Vector2 = M.S(); var i := 0; var w := (s.x - 180) / 2.
	for q in Night.PERK:
		var own: bool = Store.d.perks.has(q[0]); var c: Kit.Card = M.put(Kit.Card.new(w, 96, Kit.CYAN if own else Kit.PAPER), 80 + (i % 2) * (w + 22), 156 + (i / 2) * 112); M.put(Kit.label(q[1], 28, Kit.INK, Kit.smile), 22, 10, c); M.put(Kit.label(q[2], 18, Kit.INK), 22, 54, c)
		var b: Kit.Btn = M.btn("有了" if own else "%d 块" % q[3], 80 + (i % 2) * (w + 22) + w - 172, 178 + (i / 2) * 112, func(): Store.d.wage = int(Store.d.wage) - q[3]; Store.d.perks[q[0]] = true; Store.save(); M.snd.play("unlock"); locker(M), 150, 52, 24); b.disabled = own or int(Store.d.wage) < q[3]; i += 1
	M.btn("返回", 70, s.y - 96, M.night_page, 200).grab_focus.call_deferred()
static func chals(M):
	M.page(); M.remake = chals.bind(M); M.bg(); M.head_title("夜班挑战", "每一项都要撑过十层，车轮战是七层。"); var s: Vector2 = M.S(); var i := 0; var w := (s.x - 180) / 2.
	for q in Night.CHAL:
		var ok: bool = Store.d.chal.has(q[0]); var c: Kit.Card = M.put(Kit.Card.new(w, 118, Kit.CYAN if ok else Kit.PAPER), 80 + (i % 2) * (w + 22), 160 + (i / 2) * 136); M.put(Kit.label(q[1], 32, Kit.RED, Kit.smile), 24, 14, c); M.put(Kit.label(q[2], 20, Kit.INK), 24, 70, c)
		var b: Kit.Btn = M.btn("再来" if ok else "上班", 80 + (i % 2) * (w + 22) + w - 180, 190 + (i / 2) * 136, func(): M.night_start(randi() % 1000000, "", q[0]), 156, 56, 26); if i == 0: b.grab_focus.call_deferred()
		i += 1
	M.btn("返回", 70, s.y - 96, M.night_page, 200)
