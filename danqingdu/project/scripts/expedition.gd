class_name Expedition extends Control
# 历练途中：分岔的路，与每一处的际遇
const KIND := {"fight": ["战", "遭遇战", Color(.30, .30, .34)], "elite": ["险", "强敌", Color(.66, .16, .11)], "event": ["奇", "奇遇", Color(.44, .30, .56)], "spring": ["泉", "灵泉", Color(.22, .46, .62)], "market": ["市", "坊市", Color(.66, .44, .14)], "chance": ["缘", "机缘", Color(.26, .48, .34)], "boss": ["首", "首领", Color(.08, .08, .10)]}
var main: Main; var R: Dictionary; var btns := {}; var board: Control; var side: Label; var abort := false; var info: VBoxContainer; var loot: Array = []; var busy := false

static func make(r: int) -> Dictionary:
	var cols := 9; var N := []
	for c in cols:
		var n: int = 1 if c == cols - 1 else ([2, 3, 3, 4, 3, 4, 3, 3][c]); var col := []
		for i in n:
			var k := "fight"
			if c == cols - 1: k = "boss"
			elif c == cols - 2: k = ["spring", "market", "event"][i]
			elif c == 4: k = ["chance", "event", "elite"][i]
			elif c > 0: var x := randf(); k = "fight" if x < .44 else ("event" if x < .72 else ("elite" if x < .86 and c > 1 else ("spring" if x < .92 else "market")))
			col.append({"k": k, "to": [], "y": (i + .5) / n + randf_range(-.05, .05), "x": randf_range(-.18, .18) if c not in [0, cols - 1] else 0.0})
		N.append(col)
	for c in cols - 1:
		var A: Array = N[c]; var Z: Array = N[c + 1]
		for i in A.size():
			var best := range(Z.size()); best.sort_custom(func(p, q): return absf(Z[p].y - A[i].y) < absf(Z[q].y - A[i].y)); A[i].to.append(best[0])
			if best.size() > 1 and randf() < .62: A[i].to.append(best[1])
		for j in Z.size():
			if not A.any(func(a): return j in a.to): 
				var best := range(A.size()); best.sort_custom(func(p, q): return absf(A[p].y - Z[j].y) < absf(A[q].y - Z[j].y)); A[best[0]].to.append(j)
	return {"region": r, "hp": 1.0, "boons": [], "mods": {}, "map": N, "c": -1, "i": 0, "path": [], "stones": 0, "exp": 0, "arts": [], "seen": [], "revived": false}
static func waves(E: float, foes: Array, elite := false) -> Array:
	var W := []; var nw := 1 if E < .6 else (2 if E < 5 else (3 if randf() < .5 else 2))
	if elite:
		var el := foes.filter(func(f): return f != "wolf"); var ks := Data.ELITE.keys(); W.append([{"id": foes.pick_random()}, {"id": foes.pick_random()}] if E > 1 else []); if W[0].is_empty(): W = []
		var last := [{"id": el.pick_random(), "elite": ks.pick_random()}]; if E > 4: last.append({"id": foes.pick_random()})
		if E > 9: last.append({"id": el.pick_random(), "elite": ks.pick_random()})
		W.append(last); return W
	for w in nw:
		var bud := 2.6 + minf(E, 14) * .16 + w * .5; var L := []
		while bud > .3 and L.size() < 6: var f: String = foes.pick_random(); L.append({"id": f}); bud -= {"wraith": 1.0, "nuo": 1.0, "soldier": 1.4, "shanxiao": 1.6, "wolf": .75}[f]
		W.append(L)
	return W

func Ecur() -> float: return MapView.E_of(R.region) + maxi(0, R.c) * .22
func reg() -> Dictionary: return Data.REGIONS[R.region]
func _ready() -> void:
	R = Game.run; UI.full(self); mouse_filter = 2; var bg := UI.tr_(UI.img("map"), Vector2.ZERO, Color(1, 1, 1, .32), TextureRect.STRETCH_KEEP_ASPECT_COVERED); var b0 := ColorRect.new(); b0.color = Color(.92, .885, .81); UI.full(b0); add_child(b0); UI.full(bg); add_child(bg)
	add_child(_at(UI.label(reg().n, 60, UI.INK, true), 60, 30)); side = UI.label("", 22, UI.INK); add_child(_at(side, 62, 112))
	board = Control.new(); board.set_anchors_preset(Control.PRESET_FULL_RECT); board.offset_left = 110; board.offset_right = -110; board.offset_top = 175; board.offset_bottom = -165; add_child(board); board.draw.connect(_lines); board.resized.connect(_place)
	for c in R.map.size():
		for i in R.map[c].size():
			var nd: Dictionary = R.map[c][i]; var K: Array = KIND[nd.k]; var sz := 104.0 if nd.k == "boss" else 70.0; var b := Button.new(); b.flat = true; b.custom_minimum_size = Vector2(sz, sz); b.size = Vector2(sz, sz); b.add_theme_stylebox_override("focus", StyleBoxEmpty.new()); var s := UI.seal(K[0], K[2], sz); s.mouse_filter = 2; b.add_child(s); var rg := UI.tr_(UI.tex("ring"), Vector2(sz, sz) * 1.4, Color(UI.RED, 0)); rg.position = -Vector2(sz, sz) * .2; b.add_child(rg); board.add_child(b); btns[[c, i]] = [b, s, rg]
			b.pressed.connect(func(): enter(c, i)); b.mouse_entered.connect(func(): if not b.disabled: b.grab_focus()); b.focus_entered.connect(func(): rg.modulate.a = 1; Snd.play("tick", -20); tip(nd)); b.focus_exited.connect(func(): rg.modulate.a = .45 if not b.disabled else 0.0)
	info = UI.vb(2); info.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); info.grow_horizontal = 2; info.position.y = -118; add_child(info)
	var h := UI.hb(16); h.set_anchors_preset(Control.PRESET_TOP_RIGHT); h.grow_horizontal = 0; h.position = Vector2(-50, 40); add_child(h); h.add_child(UI.btn("行囊 Tab", func(): if main.modal == 0: main.open_bag(), 23, 130)); h.add_child(UI.btn("感悟", _boons, 23, 100)); h.add_child(UI.btn("暂歇 Esc", func(): if main.modal == 0: main.pause(), 23, 130)); for b in h.get_children(): b.focus_mode = 0
func _at(c: Control, x: float, y: float) -> Control: c.position = Vector2(x, y); return c
func tip(nd: Dictionary) -> void:
	for c in info.get_children(): c.queue_free()
	info.add_child(UI.label(KIND[nd.k][1], 32, KIND[nd.k][2], true, 0, 1)); info.add_child(UI.label({"fight": "击败拦路的敌人，得灵石与修为，并领会一门感悟。", "elite": "对手远比寻常敌人难缠，所得功法的品阶也更高。", "event": "不知会遇见什么人、什么事。", "spring": "可以在泉边休整，恢复气血。", "market": "用灵石换取功法、丹药与药材。", "chance": "此处灵气充盈，必有所得。", "boss": "此地的主人就在前面。"}[nd.k], 21, UI.DIM, false, 0, 1))
func _boons() -> void:
	if main.modal: return
	var s := ""; var cnt := {}
	for b in R.boons: cnt[b] = cnt.get(b, 0) + 1
	for b in cnt: s += "【%s】%s%s\n" % [Data.BOONS[b].n, Data.BOONS[b].d, " ×%d" % cnt[b] if cnt[b] > 1 else ""]
	await main.note("此行的感悟", s if s != "" else "尚未有所领会。", "", "返回")
func refresh() -> void: if is_inside_tree(): _upd()
func _p(c: int, i: int) -> Vector2: var nd: Dictionary = R.map[c][i]; return Vector2((c + .5 + nd.x) / R.map.size() * board.size.x, nd.y * board.size.y)
func _place() -> void:
	for k in btns: var b: Button = btns[k][0]; b.position = _p(k[0], k[1]) - b.size / 2
	board.queue_redraw()
func avail() -> Array: return range(R.map[0].size()) if R.c < 0 else (R.map[R.c][R.i].to if R.c < R.map.size() - 1 else [])
func _lines() -> void:
	for c in R.map.size() - 1:
		for i in R.map[c].size():
			for j in R.map[c][i].to:
				var a := _p(c, int(i)); var z := _p(c + 1, int(j)); var was: bool = c < R.path.size() - 1 and R.path[c] == i and R.path[c + 1] == j; var on: bool = c == R.c and i == R.i; var col := Color(.12, .12, .14, .85) if was else (Color(.66, .16, .11, .8) if on else Color(.25, .22, .2, .32)); var pts := PackedVector2Array(); var nn := 16
				for q in nn + 1: var k := q / float(nn); pts.append(a.lerp(z, k) + Vector2(0, sin(k * PI) * 10 * (1 if (c + i + j) % 2 else -1) + sin(k * 19 + c) * 1.5))
				if was or on: board.draw_polyline(pts, col, 5, true)
				else:
					for q in range(0, nn, 2): board.draw_line(pts[q], pts[q + 1], col, 3, true)
func _upd() -> void:
	side.text = "%s　气血 %d%%　回元丹 %d　灵石 %d　寿元余 %d 年　感悟 %d" % [Data.realm_name(Game.S.L), int(R.hp * 100), Game.S.pills.huiyuan, Game.S.stones, int(Game.left()), R.boons.size()]
	var av := avail(); var foc: Button = null
	for k in btns:
		var ok: bool = k[0] == R.c + 1 and k[1] in av; var past: bool = k[0] < R.path.size() and R.path[k[0]] == k[1]; btns[k][0].disabled = not ok; btns[k][0].focus_mode = 2 if ok else 0; btns[k][1].modulate = Color.WHITE if ok else (Color(.75, .75, .75, .9) if past else Color(1, 1, 1, .5)); btns[k][2].modulate.a = .45 if ok else 0.0
		if ok and foc == null: foc = btns[k][0]
	if foc and main.modal == 0: foc.grab_focus()
	board.queue_redraw()
func begin() -> void:
	await get_tree().process_frame; _place(); _upd()
	if main.auto: enter(R.c + 1, Auto.node(self))

func enter(c: int, i: int) -> void:
	if busy or main.modal: return
	busy = true; R.c = c; R.i = i; R.path.append(i); Snd.play("paper", -10); var dead := Game.pass_time(.45); Game.save(); var nd: Dictionary = R.map[c][i]
	if dead: await main.say([["", "走到半路，你忽然觉得很累，便在一棵树下坐了下来。风吹过来的时候，你想起了山上的那盏灯。"]]); await leave(); return
	var M := main; var ok := true
	match nd.k:
		"fight": ok = await fight_node(false)
		"elite": ok = await fight_node(true)
		"boss": await boss_node(); return
		"event": ok = await event_node()
		"spring": await spring_node()
		"market": await market_node()
		"chance": await chance_node()
	if not ok: await fail(M); return
	if Game.run == null: return
	Game.save(); await M.fout(.2); M.resume()
func leave() -> void: Game.run = null; await main.fout(); main.go_hub()
static func fail(M: Main) -> void:
	var r: Dictionary = Game.run; var lost := int(r.stones * .5); Game.S.stones = maxi(0, Game.S.stones - lost); Game.S.deaths += 1; Game.pass_time(1); Game.run = null; M.fin(); await M.note("力竭而返", "再睁开眼时，你躺在山腰的丹房里。苏问荷说，是上山送柴的人在路边发现了你。\n\n途中得来的功法与修为都还在，灵石散落了 %d 枚。\n\n%s" % [lost, Story.TIPS.pick_random()], "temple", "起身"); await M.fout(); M.go_hub()

func cfg(E: float, wv: Array, t := "") -> Dictionary: return {"biome": reg().b, "seed": R.region * 31 + R.c * 7 + int(Game.S.runs), "color": .82 if reg().id in Game.S.yin else .34, "E": E, "waves": wv, "title": t, "music": "battle"}
func fight_node(elite: bool, extra := {}) -> bool:
	var E := Ecur(); var M := main; var RR := R; var c := cfg(E, waves(E, reg().foes, elite), "强敌" if elite else "")
	if Game.S.runs <= 1 and R.c == 0: c.waves = [[{"id": "wraith"}, {"id": "wraith"}]]; c.tut = true
	if not await M.fight(c): await M.end_battle(); return false
	await M.end_battle(); M.fin(); await reward(M, RR, E, (1.75 if elite else 1.0), .3 if elite else .0, elite, extra); return true
static func reward(M: Main, r: Dictionary, E: float, k: float, bonus: float, sure: bool, extra := {}) -> void:
	var L := mini(14, int(E)); var x := Game.add_exp(Data.need_exp(L) * .13 * k); var s := Game.gain_stones((9 + E * 4.2) * k * randf_range(.85, 1.2) + extra.get("stones", 0)); r.stones += s; r.exp += x; var hb := {}
	for i in 1 + int(randf() * 2 + k * .5): var h: String = Data.ELEMS.pick_random(); hb[h] = hb.get(h, 0) + 1; Game.S.herbs[h] += 1
	var t := "修为 %d　灵石 %d　" % [x, s] + "　".join(hb.keys().map(func(h): return "%s %d" % [Data.HERBS[h], hb[h]])); Snd.play("gain", -5)
	if sure and randf() < .3 and E < 12: var mi := str(clampi(Game.S.L / 3 + 1, 1, 4)); Game.S.mats[mi] += 1; t += "　" + Data.BREAK_MAT[int(mi)] + " 1"
	if sure or randf() < .34 or extra.has("art"):
		var a := Game.random_art(E, bonus + extra.get("art", 0.0)); r.arts.append(a.uid); await got(M, a, t)
	else: M.toast(t)
	await M.give_boon(t if not sure else "", 1 if sure and randf() < .5 else 0)
static func got(M: Main, a: Dictionary, sub := "") -> void:   # 得到功法：可立即装备
	Snd.play("levelup" if a.r >= 3 else "gain", -5); var cur = null; var slot := -1; var S: Dictionary = Game.S
	if a.k == "sword": cur = Game.art(S.sword)
	else:
		var A: Array = S.skills if a.k == "skill" else S.hearts; var n := Game.skill_slots() if a.k == "skill" else Game.heart_slots()
		for i in n: if A[i] == -1 and slot < 0: slot = i
		if slot < 0: slot = 0; for i in n: if Game.art(A[i]) and Game.art(A[i]).r < Game.art(A[slot]).r: slot = i
		cur = Game.art(A[slot])
	var cs := [UI.art_card(a, 390, "此次所得")]; if cur: cs.append(UI.art_card(cur, 390, "当前装备"))
	var k := await M.cards("得一门功法", cs, {"sub": sub + "\n选取左侧即刻换上，选取右侧则维持原样。" if cur else sub, "extra": ["收入行囊"]})
	if k == 0: Bag.equip(a, slot)
func spring_node() -> void:
	var k := await main.choose("灵泉", "山石间涌出一眼清泉，水面上浮着一层薄薄的光。你在泉边坐下来，听见水声从很深的地方传来。", [["沐浴疗伤", true, "回复五成气血"], ["静坐参悟", true, "领会一门感悟"], ["灌满水囊", true, "得回元丹一枚，药材两份"]], {"img": "river"})
	match k:
		0: R.hp = minf(1, R.hp + .5); Snd.play("heal")
		1: await main.give_boon("灵泉")
		2: Game.S.pills.huiyuan += 1; for i in 2: Game.S.herbs[Data.ELEMS.pick_random()] += 1
func chance_node() -> void:
	var k := await main.choose("机缘", "石室中供着三只玉匣，匣盖上各刻着一行小字。你伸手去碰其中一只，另外两只便暗了下去。看来只能取走一样。", [["“以剑问道”", true, "一门品阶较高的功法"], ["“以心观物”", true, "一门难得的感悟"], ["“以身渡劫”", true, "突破所需的材料与灵石"]], {"img": "tomb"})
	match k:
		0: var a := Game.random_art(Ecur() + 1, .22); R.arts.append(a.uid); await got(main, a, "玉匣")
		1: await main.give_boon("玉匣", 1)
		2: var mi := clampi(Game.S.L / 3 + 1, 1, 4); Game.S.mats[str(mi)] += 1; var s := Game.gain_stones(40 + Ecur() * 9); R.stones += s; Snd.play("gain"); await main.note("玉匣", "匣中盛着%s一份，另有灵石 %d。" % [Data.BREAK_MAT[mi], s])
func market_node() -> void:
	var E := Ecur(); var its := []
	for i in 3: var a := Game.random_art(E, .1); Game.S.arts.erase(a); its.append({"a": a, "c": int(Game.art_value(a) * 2.1 + E * 5)})
	its.append({"p": "huiyuan", "c": int(22 + E * 2)}); its.append({"p": ["pozhang", "yanshou", "cuiti", "juqi"].pick_random(), "c": int(60 + E * 5)}); its.append({"h": 3, "c": int(20 + E)})
	while true:
		var o := []
		for t in its:
			var S: int = Game.S.stones
			if t.has("a"): o.append(["%s　%s%s" % [Game.info(t.a).n, Data.RARE[t.a.r], UI.art_kind(t.a)], S >= t.c, "灵石 %d" % t.c])
			elif t.has("p"): o.append([Data.PILLS[t.p].n, S >= t.c, "灵石 %d" % t.c])
			else: o.append(["五种药材各三份", S >= t.c, "灵石 %d" % t.c])
		o.append(["离开坊市"]); var k := await main.choose("坊市", "几个摊子挤在一处，摊主们都还留着些颜色，说话声音也格外响亮。\n身上还有灵石 %d。" % Game.S.stones, o, {"img": "market", "w": 640})
		if k >= its.size(): return
		var t: Dictionary = its[k]
		if t.has("a") and not main.auto:
			if await main.cards("可要买下？", [UI.art_card(t.a, 390, "灵石 %d" % t.c)], {"extra": ["再看看别的"], "sub": "点选功法即成交"}) < 0: continue
		Game.S.stones -= t.c; its.erase(t); Snd.play("gain")
		if t.has("a"): Game.S.arts.append(t.a); R.arts.append(t.a.uid); await got(main, t.a)
		elif t.has("p"): Game.S.pills[t.p] += 1
		else: for h in Game.S.herbs: Game.S.herbs[h] += 3

func event_node() -> bool:
	var pool := Story.EVENTS.filter(func(e): return not e.id in R.seen and R.region >= e.get("minr", 0) and not (e.get("once", false) and e.id in Game.S.seen))
	var pg := pool.filter(func(e): return e.id.begins_with("page")); var ev: Dictionary = pg.pick_random() if pg.size() and randf() < .4 else pool.pick_random(); R.seen.append(ev.id)
	if not ev.id in Game.S.seen: Game.S.seen.append(ev.id)
	var o := []
	for x in ev.o:
		var q: Dictionary = x.get("req", {}); var ok := true; var n := ""
		if q.has("stones"): ok = Game.S.stones >= q.stones; n = "灵石 %d" % q.stones
		if q.has("L"): ok = Game.S.L >= q.L; n = "需" + Data.realm_name(q.L)
		if q.has("herb"): ok = Game.S.herbs.values().reduce(func(a, b): return a + b, 0) >= q.herb; n = "药材 %d 份" % q.herb
		o.append([x.t, ok, n])
	var k := await main.choose(ev.t, ev.d, o, {"img": ev.img}); var x := randf() - (.1 if Game.has_t("t_luck") else 0.0); var res: Array = ev.o[k].r[-1]
	for r in ev.o[k].r:
		if x < r[0]: res = r; break
		x -= r[0]
	var fx: Dictionary = res[2]; var M := main; var tail := _fx(fx); await M.choose(ev.t, res[1] + ("\n\n" + tail if tail != "" else ""), [["继续"]], {"img": ev.img})
	if fx.has("fight"):
		if fx.fight == "shadow":
			var E := Ecur(); if not await M.fight(cfg(E, [[{"boss": "shadow", "hpk": .5, "quiet": true}]], "镜中人")): await M.end_battle(); return false
			await M.end_battle(); M.fin(); await reward(M, Game.run, E, 1.6, .25, true); return true
		return await fight_node(true, {"art": fx.get("art", 0.0), "stones": fx.get("stones", 0)})
	if fx.has("art"):
		var a: Dictionary
		if fx.has("artk"): a = Game.make_art("sword", Data.SWORDS.keys().pick_random(), Game.roll_rarity(Ecur(), fx.art))
		else: a = Game.random_art(Ecur(), fx.art)
		R.arts.append(a.uid); await got(M, a)
	for i in fx.get("boon", 0): await M.give_boon(ev.t)
	return true
func _fx(f: Dictionary) -> String:
	var t := []; var S: Dictionary = Game.S
	if f.has("stones") and not f.has("fight"): var v: int = f.stones; if v > 0: v = Game.gain_stones(v * (1 + Ecur() * .12)); R.stones += v
	else: v = 0; 
	if f.has("stones") and not f.has("fight"):
		if f.stones < 0: S.stones = maxi(0, S.stones + f.stones); t.append("灵石 -%d" % -f.stones)
		else: t.append("灵石增加")
	if f.has("exp"): t.append("修为 +%d" % Game.add_exp(Data.need_exp(mini(14, int(Ecur()))) * f.exp * .5))
	if f.has("hp"): R.hp = clampf(R.hp + f.hp, .05, 1.0); t.append("气血 %s%d%%" % ["+" if f.hp > 0 else "-", int(absf(f.hp) * 100)])
	if f.has("herb"):
		for i in absi(f.herb):
			var ks = S.herbs.keys().filter(func(h): return f.herb > 0 or S.herbs[h] > 0)
			if ks.size(): S.herbs[ks.pick_random()] += signi(f.herb)
		t.append("药材 %s%d" % ["+" if f.herb > 0 else "-", absi(f.herb)])
	if f.has("life"): Game.pass_time(f.life); t.append("过去了%s" % ("半年" if f.life < .8 else "一年"))
	if f.has("lifeb"): S.life_bonus += f.lifeb; t.append("寿元 %s%d 年" % ["+" if f.lifeb > 0 else "-", absi(f.lifeb)])
	if f.has("mat"): var mi := clampi(S.L / 3 + 1, 1, 4); S.mats[str(mi)] += 1; t.append(Data.BREAK_MAT[mi] + " +1")
	if f.has("pill"): S.pills[f.pill] += 1; t.append(Data.PILLS[f.pill].n + " +1")
	if f.has("pillr"): for i in f.pillr: S.pills[["huiyuan", "juqi", "cuiti", "yanshou"].pick_random()] += 1
	if f.has("pillr"): t.append("丹药 +%d" % f.pillr)
	if f.has("flag"): S.flags[f.flag] = true
	if f.has("love"): S.love[f.love[0]] += f.love[1]; t.append("%s的情谊加深了" % Story.NAMES[f.love[0]])
	if f.has("page"):
		var P: Array = S.flags.get("pages", []); if not f.page in P: P.append(f.page)
		S.flags.pages = P; t.append("笛谱 %d / 4" % P.size())
	return "　".join(t)
func boss_node() -> void:
	var M := main; var r := reg(); var E := Ecur(); var b: String = r.boss; var fst = not r.id in Game.S.yin; if fst: await M.say(Story.BOSS_PRE[b])
	var c := cfg(E, [[{"boss": b}]]); c.music = "final" if b == "wendi" else "boss"
	if not await M.fight(c): await M.end_battle(); await fail(M); return
	await M.end_battle(); M.fin(); if fst: await M.say(Story.BOSS_POST[b])
	var x := Game.add_exp(Data.need_exp(mini(14, int(E))) * (.55 if fst else .22)); var s := Game.gain_stones(60 + E * 16); Game.run.exp += x; Game.run.stones += s; var mi := clampi(R.region + 1, 1, 4); Game.S.mats[str(mi)] += 1
	for i in 2: var a := Game.random_art(E, .24 + .1 * i, Data.BOSSES[b].e); Game.run.arts.append(a.uid); await got(M, a, "%s　修为 %d　灵石 %d　%s 1" % [Data.BOSSES[b].n, x, s, Data.BREAK_MAT[mi]] if i == 0 else "")
	if fst: Game.S.yin.append(r.id); if r.yin != "": Snd.play("levelup"); await M.note("得" + r.yin, "你把%s收入怀中，掌心微微发热。远处的山色一层一层地亮了起来，像有人提着笔，重新为它们染上颜色。\n\n现有丹青印 %d 枚。" % [r.yin, mini(4, Game.S.yin.size())], "mirror")
	Game.run = null; Game.save()
	if b == "wendi": await M.ending()
	await M.fout(); M.go_hub()
