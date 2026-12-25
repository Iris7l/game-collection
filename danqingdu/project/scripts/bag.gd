class_name Bag extends Control
var main: Main; var tab := 0; var flt := "all"; var cur = null; var body: Control; var heads: Array = []
static func equip(a: Dictionary, slot := -1) -> void:
	var S: Dictionary = Game.S
	if a.k == "sword": S.sword = a.uid
	else:
		var A: Array = S.skills if a.k == "skill" else S.hearts; var n := Game.skill_slots() if a.k == "skill" else Game.heart_slots()
		for i in A.size(): if A[i] == a.uid: A[i] = -1
		for i in n: # 同名功法不可并用
			if Game.art(A[i]) and Game.art(A[i]).id == a.id: slot = i
		if slot < 0:
			slot = 0; for i in n: if A[i] == -1: slot = i; break
		A[slot] = a.uid
	Snd.play("click", -6); Game.save()
func _ready() -> void:
	UI.full(self); var d := ColorRect.new(); d.color = Color(.06, .06, .08, .6); UI.full(d); add_child(d); var p := UI.panel("panel", 40); p.set_anchors_preset(Control.PRESET_CENTER); p.grow_horizontal = 2; p.grow_vertical = 2; p.custom_minimum_size = Vector2(1440, 800); add_child(p); var v := UI.vb(8); p.add_child(v); var h := UI.hb(10); v.add_child(h)
	for i in 3: var b := UI.btn(["功法", "修为", "行囊"][i], func(): tab = i; draw_(), 32, 130, true); h.add_child(b); heads.append(b)
	h.add_child(UI.spacer(1)); h.add_child(UI.btn("合上", queue_free, 24, 110)); v.add_child(UI.line(1360)); body = Control.new(); body.custom_minimum_size = Vector2(1360, 630); v.add_child(body); Snd.play("paper", -10); draw_()
func _unhandled_input(e: InputEvent) -> void: if e.is_action_pressed("pause") or e.is_action_pressed("bag"): get_viewport().set_input_as_handled(); queue_free()
func draw_() -> void:
	for c in body.get_children(): c.queue_free()
	for i in 3: heads[i].add_theme_color_override("font_color", UI.RED if i == tab else UI.INK)
	[_arts, _stat, _items][tab].call()
func _col(x: float, w: float, h := 630.0) -> VBoxContainer: var v := UI.vb(6); v.position = Vector2(x, 0); v.custom_minimum_size.x = w; v.size = Vector2(w, h); body.add_child(v); return v
func _row(a, w: float, pre: String, cb: Callable) -> Button:
	var b := UI.btn("", cb, 22, w); b.custom_minimum_size.y = 52; var h := UI.hb(12); h.position = Vector2(8, 4); h.mouse_filter = 2; b.add_child(h)
	if a: h.add_child(UI.seal(UI.art_glyph(a), Data.EC[Game.info(a).e].darkened(.18) if Game.info(a).e else UI.INK, 44)); var l := UI.label(pre + Game.info(a).n, 24, Data.RC[a.r], true); l.size_flags_vertical = 4; h.add_child(l); var s := UI.label(Data.RARE[a.r] + ("　已用" if Game.equipped(a.uid) and pre == "" else ""), 17, UI.DIM); s.size_flags_vertical = 4; h.add_child(s); b.focus_entered.connect(func(): l.add_theme_color_override("font_color", UI.PAPER); s.add_theme_color_override("font_color", UI.PAPER)); b.focus_exited.connect(func(): l.add_theme_color_override("font_color", Data.RC[a.r]); s.add_theme_color_override("font_color", UI.DIM))
	else: h.add_child(UI.label(pre + "未修习", 22, UI.DIM))
	return b
func _arts() -> void:
	var S: Dictionary = Game.S; var A := _col(0, 400); A.add_child(UI.label("当前所修", 28, UI.INK, true)); var pick := func(a): cur = a; draw_()
	A.add_child(_row(Game.art(S.sword), 400, "剑　", pick.bind(Game.art(S.sword))))
	for i in 3: var a = Game.art(S.skills[i]); var ok := i < Game.skill_slots(); var b := _row(a, 400, "%s　" % ["Q", "E", "R"][i] if ok else "筑基后可用　", pick.bind(a)); b.disabled = not ok; A.add_child(b)
	for i in 3: var a = Game.art(S.hearts[i]); var ok := i < Game.heart_slots(); var b := _row(a, 400, "心　" if ok else ("筑基后可用　" if i == 1 else "金丹后可用　"), pick.bind(a)); b.disabled = not ok; A.add_child(b)
	A.add_child(UI.label("战力 %d" % Game.score(), 26, UI.RED, true)); var B := _col(440, 430); var fh := UI.hb(4); B.add_child(fh)
	for f in [["all", "全部"], ["sword", "剑法"], ["skill", "神通"], ["heart", "心法"]]: fh.add_child(UI.btn(f[1], func(): flt = f[0]; draw_(), 21, 88, false, UI.RED if flt == f[0] else UI.INK))
	var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(430, 500); sc.horizontal_scroll_mode = 0; sc.follow_focus = true; B.add_child(sc); var L := UI.vb(2); sc.add_child(L); var list: Array = S.arts.filter(func(a): return flt == "all" or a.k == flt); list.sort_custom(func(a, b): return a.r > b.r or (a.r == b.r and a.id < b.id))
	for a in list: L.add_child(_row(a, 410, "", pick.bind(a)))
	var junk: Array = S.arts.filter(func(a): return a.r <= 1 and not Game.equipped(a.uid)); var jv := 0; for a in junk: jv += Game.art_value(a)
	var jb := UI.btn("化去未用的凡品与良品（灵石 %d）" % jv, func(): for a in junk: S.arts.erase(a) ; S.stones += jv; cur = null; Snd.play("gain"); draw_(), 20, 430); jb.disabled = junk.is_empty(); B.add_child(jb); var C := _col(910, 450)
	if cur == null: cur = Game.art(S.sword)
	C.add_child(UI.art_card(cur, 450)); var on := Game.equipped(cur.uid)
	if not on:
		if cur.k == "sword" or (cur.k == "heart" and Game.heart_slots() == 1): C.add_child(UI.btn("修习", func(): equip(cur); draw_(), 24, 220))
		else:
			var h := UI.hb(8); C.add_child(h)
			for i in (Game.skill_slots() if cur.k == "skill" else Game.heart_slots()): h.add_child(UI.btn("放入 %s" % (["Q", "E", "R"][i] if cur.k == "skill" else ["一", "二", "三"][i]), func(): equip(cur, i); draw_(), 22, 130))
		C.add_child(UI.btn("化去，得灵石 %d" % Game.art_value(cur), func(): S.stones += Game.art_value(cur); S.arts.erase(cur); cur = null; Snd.play("gain"); draw_(), 22, 220))
	var rc: int = int(Game.art_value(cur) * .7) + 10; var rb := UI.btn("洗练词条　灵石 %d" % rc, _wash.bind(rc), 22, 260); rb.disabled = S.stones < rc or cur.r == 0; C.add_child(rb)
	if cur.r < 4: var uc: int = [40, 100, 260, 700][cur.r]; var ub := UI.btn("精研至%s　灵石 %d" % [Data.RARE[cur.r + 1], uc], func(): S.stones -= uc; cur.r += 1; Game.reroll(cur); Snd.play("levelup"); Game.save(); draw_(), 22, 300); ub.disabled = S.stones < uc; C.add_child(ub)
	C.add_child(UI.label("灵石 %d" % S.stones, 21, UI.DIM)); await get_tree().process_frame; if is_inside_tree(): UI.first(L)
func _stat() -> void:
	var S: Dictionary = Game.S; var s := Game.stats(); var P := UI.tr_(UI.img("p_hero_" + S.sex), Vector2(380, 629)); body.add_child(P); var A := _col(420, 430); A.add_child(UI.label(S.name, 48, UI.INK, true)); A.add_child(UI.label("第 %d 代弟子　%s" % [S.gen, Data.realm_name(S.L)], 23, UI.RED))
	for x in [["修为", "%d / %d" % [S.exp, Data.need_exp(S.L)]], ["年岁", "%d　寿元 %d" % [int(S.age), Game.lifespan()]], ["攻击", "%d" % s.power], ["气血", "%d" % s.hp_max], ["暴击", "%d%%　伤害 +%d%%" % [s.crit, s.critd]], ["真气", "%d　每息回复 %.1f" % [s.qi_max, s.qi_reg]], ["冷却缩短", "%d%%" % int((1 - s.cdm) * 100)], ["出剑速度", "+%d%%" % s.haste], ["移动", "%.1f" % s.move], ["承受伤害", "%d%%" % int(s.taken * 100)], ["相生伤害", "+%d%%" % s.react], ["飞剑", "%d 柄" % s.swords]]: var h := UI.hb(10); var l := UI.label(x[0], 21, UI.DIM); l.custom_minimum_size.x = 120; h.add_child(l); h.add_child(UI.label(x[1], 21)); A.add_child(h)
	var C := _col(890, 470); C.add_child(UI.label("道基与命格", 30, UI.INK, true)); C.add_child(UI.label("　".join(range(S.grades.size()).map(func(i): return "%s %s" % [Data.REALMS[i + 1], Data.GRADES[S.grades[i]]])) if S.grades.size() else "尚未突破大境界", 21, UI.DIM, false, 470))
	for t in S.talents: C.add_child(UI.label("【%s】%s" % [Data.TALENTS[t].n, Data.TALENTS[t].d], 20, UI.INK, false, 470))
	C.add_child(UI.line(470)); C.add_child(UI.label("山中人", 30, UI.INK, true)); for k in S.love: if k != "peizhao" or S.yin.size(): C.add_child(UI.label("%s　%s" % [Story.NAMES[k], "◆".repeat(mini(5, S.love[k])) + "◇".repeat(maxi(0, 5 - S.love[k]))], 21))
	C.add_child(UI.label("笛谱 %d / 4　登天梯 %d 层　历练 %d 次" % [S.flags.get("pages", []).size(), S.tower, S.runs], 20, UI.DIM)); if S.forebears.size(): C.add_child(UI.label("先辈：" + "、".join(S.forebears.map(func(f): return "%s（%s）" % [f.n, Data.realm_name(int(f.L))])), 19, UI.DIM, false, 470))
func _items() -> void:
	var S: Dictionary = Game.S; var A := _col(0, 720); A.add_child(UI.label("丹药", 32, UI.INK, true))
	for k in Data.PILLS:
		var h := UI.hb(18); A.add_child(h); h.add_child(UI.seal(Data.PILLS[k].n.substr(0, 1), Color(.36, .50, .34), 60)); var v := UI.vb(0); v.custom_minimum_size.x = 470; h.add_child(v); v.add_child(UI.label("%s　×%d" % [Data.PILLS[k].n, S.pills[k]], 25, UI.INK, true)); v.add_child(UI.label(Data.PILLS[k].d, 18, UI.DIM, false, 470))
		if k in ["juqi", "yanshou", "cuiti"] or (k == "huiyuan" and Game.run): var b := UI.btn("服用", use.bind(k), 22, 110); b.disabled = S.pills[k] <= 0 or (k == "cuiti" and S.cuiti >= 10); h.add_child(b)
	var B := _col(780, 560); B.add_child(UI.label("药材", 32, UI.INK, true)); for k in S.herbs: B.add_child(UI.label("%s（%s）　×%d" % [Data.HERBS[k], Data.EN[k], S.herbs[k]], 23, Data.EC[k].darkened(.4)))
	B.add_child(UI.line(500)); B.add_child(UI.label("突破之物", 32, UI.INK, true)); for i in range(1, 5): B.add_child(UI.label("%s　×%d　入%s所需" % [Data.BREAK_MAT[i], S.mats[str(i)], Data.REALMS[i]], 22))
	B.add_child(UI.label("灵石 %d" % S.stones, 24, UI.RED, true)); await get_tree().process_frame; if is_inside_tree(): UI.first(A)
func use(k: String) -> void:
	var S: Dictionary = Game.S; S.pills[k] -= 1; Snd.play("heal")
	match k:
		"juqi": Game.add_exp(Data.need_exp(S.L) * .35)
		"yanshou": S.life_bonus += maxf(1, (3 + S.L * 1.6) * pow(.72, S.yanshou_n)); S.yanshou_n += 1
		"cuiti": S.cuiti += 1
		"huiyuan": Game.run.hp = minf(1, Game.run.hp + .4)
	Game.save(); draw_()

func _wash(rc: int) -> void:
	Game.S.stones -= rc; var w: String = cur.w; Game.reroll(cur)
	if w != "" and cur.w == "": cur.w = w
	Snd.play("react", -8); Game.save(); draw_()
