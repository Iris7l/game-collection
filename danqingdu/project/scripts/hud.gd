class_name Hud extends CanvasLayer
var B: Battle; var R: Control; var hpb: Control; var qib: Control; var hpl: Label; var wl: Control; var wfill: TextureRect; var sk: Array = []; var bossb: Control; var bossf: Control; var bossp: Control; var boss: Foe; var edge: TextureRect; var dash_l: Label; var pill_l: Label; var toast_l: Label; var tbar: Control; var ghost_hp := 1.0; var ghost: TextureRect; var cl: Label; var note: Label
func setup(b: Battle) -> void:
	B = b; layer = 5; R = UI.full(Control.new()); R.theme = UI.theme(); R.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(R)
	edge = UI.tr_(UI.tex("edge"), Vector2.ZERO, Color(.6, .05, .03, 0)); UI.full(edge); R.add_child(edge)
	# 左下：头像、气血、真气
	var c := Control.new(); c.set_anchors_preset(Control.PRESET_BOTTOM_LEFT); c.position = Vector2(34, -150); R.add_child(c)
	c.add_child(UI.tr_(UI.tex("blot"), Vector2(118, 118), Color(.93, .90, .83, .95))); var fc := Control.new(); fc.clip_contents = true; fc.position = Vector2(12, 8); fc.size = Vector2(94, 98); c.add_child(fc)
	var pt := UI.tr_(UI.img("p_hero_" + Game.S.sex), Vector2(250, 414) if Game.S.sex == "m" else Vector2(236, 395)); pt.position = Vector2(-66, -8) if Game.S.sex == "m" else Vector2(-58, -4); fc.add_child(pt); c.add_child(UI.tr_(UI.tex("ring"), Vector2(118, 118), Color(.12, .12, .14)))
	hpb = UI.bar(360, 30, Color(.70, .17, .12)); hpb.position = Vector2(122, 28); ghost = UI.tr_(UI.tex("brush"), Vector2(360, 30), Color(.95, .8, .6, .8)); var gc := Control.new(); gc.clip_contents = true; gc.size = Vector2(360, 30); gc.add_child(ghost); hpb.add_child(gc); hpb.move_child(gc, 1); hpb.set_meta("g", gc); c.add_child(hpb)
	qib = UI.bar(280, 19, Color(.24, .46, .62)); qib.position = Vector2(122, 62); c.add_child(qib)
	hpl = UI.label("", 21, UI.PAPER, true); hpl.position = Vector2(140, 27); hpl.add_theme_constant_override("outline_size", 5); hpl.add_theme_color_override("font_outline_color", Color(.1, .1, .1, .8)); c.add_child(hpl)
	dash_l = UI.label("", 21, UI.INK, true); dash_l.position = Vector2(124, 86); c.add_child(dash_l)
	var nm := UI.label("%s　%s" % [Game.S.name, Data.realm_name(Game.S.L)], 22, UI.INK, true); nm.position = Vector2(126, -2); c.add_child(nm)
	# 右下：神通
	var h := UI.hb(16); h.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT); h.grow_horizontal = 0; h.position = Vector2(-34, -132); R.add_child(h)
	for i in Game.skill_slots():
		var ar = Game.art(Game.S.skills[i]); var s := _slot(["Q", "E", "R"][i], UI.art_glyph(ar) if ar else "空", Data.EC[Game.info(ar).e].darkened(.15) if ar else Color(.5, .48, .44), 84); h.add_child(s[0]); sk.append(s)
	var w := _slot("F", "绝", Color(.70, .46, .12), 98); h.add_child(w[0]); wl = w[0]; sk.append(w)
	if Game.run or B.cfg.get("trib", {}): var p := _slot("C", "丹", Color(.36, .52, .34), 68); h.add_child(p[0]); pill_l = UI.label("", 22, UI.INK, true); pill_l.position = Vector2(50, 42); p[0].add_child(pill_l); p[1].visible = false; p[2].visible = false
	toast_l = UI.label("", 30, UI.PAPER, true, 0, 1); toast_l.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); toast_l.grow_horizontal = 2; toast_l.position.y = -240; toast_l.add_theme_constant_override("outline_size", 9); toast_l.add_theme_color_override("font_outline_color", Color(.1, .1, .12, .85)); R.add_child(toast_l)
	cl = UI.label("", 44, UI.INK, true); cl.set_anchors_preset(Control.PRESET_CENTER_RIGHT); cl.position = Vector2(-150, -140); cl.custom_minimum_size.x = 48; cl.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY; cl.modulate.a = 0; R.add_child(cl)
	if B.cfg.get("title", ""):
		var t := UI.label(B.cfg.title, 64, UI.INK, true, 0, 1); t.set_anchors_preset(Control.PRESET_CENTER_TOP); t.grow_horizontal = 2; t.position.y = 150; R.add_child(t); t.modulate.a = 0; var tw := t.create_tween(); tw.tween_property(t, "modulate:a", 1.0, .5); tw.tween_interval(1.1); tw.tween_property(t, "modulate:a", 0.0, .7); tw.tween_callback(t.queue_free)
	note = UI.label("", 26, UI.INK, true); note.set_anchors_preset(Control.PRESET_TOP_RIGHT); note.grow_horizontal = 0; note.position = Vector2(-40, 26); R.add_child(note)
	for q in [note]: q.add_theme_constant_override("outline_size", 8); q.add_theme_color_override("font_outline_color", Color(.95, .92, .86, .85))
	if B.cfg.get("tut", false):
		tut = UI.panel("dark", 24); tut.set_anchors_preset(Control.PRESET_CENTER_TOP); tut.grow_horizontal = 2; tut.position.y = 96; tut_l = UI.label("", 27, UI.PAPER, true, 0, 1); tut.add_child(tut_l); R.add_child(tut); tut_step(0)
	if B.cfg.get("hint", ""):
		var p := UI.panel("dark", 22); p.set_anchors_preset(Control.PRESET_TOP_LEFT); p.position = Vector2(30, 120); p.add_child(UI.label(B.cfg.hint, 21, UI.PAPER)); R.add_child(p); var tw := p.create_tween(); tw.tween_interval(22); tw.tween_property(p, "modulate:a", 0.0, 1.0)
func _halo(n: Node) -> void:   # 墨字加纸色描边，压在任何景物上都看得清
	if n is Label and not n.has_theme_constant_override("outline_size") and n.get_theme_color("font_color").get_luminance() < .4: n.add_theme_constant_override("outline_size", 8); n.add_theme_color_override("font_outline_color", Color(.95, .92, .86, .88))
	for c in n.get_children(): _halo(c)
func _slot(key: String, ch: String, col: Color, size: float) -> Array:
	var c := UI.seal(ch, col, size); c.size_flags_vertical = Control.SIZE_SHRINK_END; var pg := TextureProgressBar.new(); pg.texture_progress = UI.tex("blot"); pg.fill_mode = TextureProgressBar.FILL_COUNTER_CLOCKWISE; pg.tint_progress = Color(.06, .06, .08, .72); pg.nine_patch_stretch = true; pg.size = Vector2(size, size); pg.max_value = 1; pg.step = .01; pg.mouse_filter = 2; c.add_child(pg)
	var l := UI.label("", int(size * .34), UI.PAPER, true, 0, 1); l.set_anchors_preset(Control.PRESET_FULL_RECT); l.vertical_alignment = 1; c.add_child(l); var k := UI.label(key, 21, UI.INK); k.add_theme_constant_override("outline_size", 9); k.add_theme_color_override("font_outline_color", Color(.95, .92, .86, .9)); k.position = Vector2(size * .5 - 6, size - 2); c.add_child(k); return [c, pg, l]
func _process(dt: float) -> void:
	var p = B.pl; if p == null: return
	_tut(p, dt)
	if Engine.get_process_frames() % 20 == 0: _halo(R)
	var k = p.hp / p.st.hp_max; UI.setbar(hpb, k); ghost_hp = maxf(k, ghost_hp - dt * .35); hpb.get_meta("g").size.x = 360 * ghost_hp; UI.setbar(qib, p.qi / p.st.qi_max); hpl.text = "%d / %d" % [ceilf(p.hp), ceilf(p.st.hp_max)] + ("　护体 %d" % p.shield if p.shield > 1 and p.shield_t > 0 else "")
	dash_l.text = "身法 " + "◆".repeat(p.dash_n) + "◇".repeat(maxi(0, p.st.dashes - p.dash_n))
	for i in Game.skill_slots():
		var ar = Game.art(Game.S.skills[i]); if ar == null: continue
		var cd: float = p.cds[i]; var mx: float = Data.SKILLS[ar.id].cd * p.st.cdm; sk[i][1].value = cd / mx; sk[i][2].text = "" if cd <= 0 else ("%d" % ceilf(cd)); sk[i][0].modulate = Color.WHITE if p.qi >= Data.SKILLS[ar.id].c else Color(.6, .6, .65)
	var u: Array = sk[-1]; u[1].value = 1 - p.will / 100.0; u[0].scale = Vector2.ONE * (1.0 + (.05 * sin(B.t * 6) if p.will >= 100 else 0.0)); u[0].pivot_offset = Vector2(49, 49); u[2].text = "" 
	if pill_l: pill_l.text = "×%d" % p.pills
	edge.modulate.a = maxf(edge.modulate.a - dt * 1.4, (.32 + .1 * sin(B.t * 5)) if k < .3 and p.hp > 0 else 0.0)
	if boss and is_instance_valid(boss): UI.setbar(bossf, boss.hp / boss.hp_max); UI.setbar(bossp, (boss.poise / boss.poise_max) if boss.broken <= 0 else 0.0)
	elif bossb and boss: bossb.visible = false; boss = null
var tut: Control; var tut_l: Label; var ti := 0; var moved := 0.0
const TUT := ["按 WASD 移动", "按鼠标左键出剑，连按可以接成一套剑法", "按空格施展身法，闪避的瞬间不会受伤", "敌人剑上泛起红光时按住右键招架，时机越准，越能重创对方的架势", "按 Q 施展神通，会消耗真气", "先后以不同五行的神通命中同一个敌人，会引出相生相克的变化"]
func tut_step(i: int) -> void:
	ti = i
	if i >= TUT.size(): var tw := tut.create_tween(); tw.tween_property(tut, "modulate:a", 0.0, .6); return
	tut_l.text = TUT[i]; tut.modulate = Color(1.6, 1.5, 1.2, 0); tut.create_tween().tween_property(tut, "modulate", Color.WHITE, .4); if i: Snd.play("gain", -16)
	if i == TUT.size() - 1: await get_tree().create_timer(7.0).timeout; if is_instance_valid(tut): tut_step(i + 1)
func _tut(p, dt: float) -> void:
	if tut == null or ti >= TUT.size() - 1: return
	moved += dt * (1.0 if Vector2(p.vel.x, p.vel.z).length() > 1 else 0.0)
	if [moved > .6, p.did.get("atk", 0) >= 3, p.did.get("dash", 0) >= 1, B.perfect > 0 or p.guards >= 2, p.did.get("s1", 0) >= 1][ti]: tut_step(ti + 1)
func hurt(v: float) -> void: edge.modulate.a = clampf(.3 + v * 2.2, .3, .9)
func toast(s: String, t := 1.4) -> void:
	toast_l.text = s; toast_l.modulate.a = 1; var tw := toast_l.create_tween(); tw.tween_interval(t); tw.tween_property(toast_l, "modulate:a", 0.0, .4)
func cast(n: String, e: String) -> void:
	cl.text = n; cl.add_theme_color_override("font_color", Data.EC[e].darkened(.35)); cl.modulate.a = 0; var tw := cl.create_tween(); tw.tween_property(cl, "modulate:a", .9, .08); tw.tween_interval(.5); tw.tween_property(cl, "modulate:a", 0.0, .35)
func ult(n: String, c: Color) -> void:
	var v := Control.new(); UI.full(v); v.mouse_filter = 2; R.add_child(v); var b := UI.tr_(UI.tex("wash"), Vector2(1900, 330), Color(.05, .05, .07, .86)); b.position = Vector2(-150, 270); v.add_child(b); var p := UI.tr_(UI.img("p_hero_" + Game.S.sex), Vector2(480, 795), Color.WHITE); p.position = Vector2(60, 200); var cc := Control.new(); cc.clip_contents = true; cc.position = Vector2(0, 280); cc.size = Vector2(700, 310); v.add_child(cc); p.position = Vector2(60, -20); cc.add_child(p)
	var l := UI.label(n + "·绝", 120, c.lightened(.45), true); l.position = Vector2(720, 355); v.add_child(l); v.modulate.a = 0; v.position.x = -120; var tw := v.create_tween().set_ignore_time_scale(true); tw.tween_property(v, "modulate:a", 1.0, .08); tw.parallel().tween_property(v, "position:x", 0.0, .16); tw.tween_property(v, "position:x", 34.0, .42); tw.tween_property(v, "modulate:a", 0.0, .16); tw.tween_callback(v.queue_free)
func boss_bar(f: Foe) -> void:
	boss = f; bossb = UI.vb(0); bossb.set_anchors_preset(Control.PRESET_CENTER_TOP); bossb.grow_horizontal = 2; bossb.position.y = 22; R.add_child(bossb); var h := UI.hb(16); h.alignment = 1; bossb.add_child(h); h.add_child(UI.label(f.D.n, 44, UI.INK, true)); var s := UI.label(f.D.t, 22, UI.RED, true); s.size_flags_vertical = Control.SIZE_SHRINK_END; h.add_child(s)
	if f.e != "": h.add_child(UI.seal(Data.EN[f.e], Data.EC[f.e].darkened(.2), 40))
	bossf = UI.bar(760, 34, Color(.62, .13, .10)); bossb.add_child(bossf); bossp = UI.bar(520, 12, Color(.80, .62, .24)); bossp.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; bossb.add_child(bossp)
const PT := {"peizhao": ["裴照：“你的剑里，怎么还有颜色？”"], "general": ["石将军甲缝间透出炉火般的红光。", "陶土寸寸剥落，里面竟是空的。"], "fox": ["白露：“那便多陪我玩一会儿。”", "白露：“你同她真像，都不肯回头。”"], "dragon": ["潭水倒卷上天，玄蛟的鳞片一片片立起。", "玄蛟长吟，潭底传来铁链断裂的声响。"], "wendi": ["闻笛：“师父教过你听笛么？”", "闻笛：“这一曲，他从没让你听完。”", "闻笛的影子散成一片墨海。"], "shadow": ["心魔：“你怕的从来不是我。”"]}
func phase(f: Foe) -> void: var a: Array = PT.get(f.id, []); var i: int = f.phase - 2; if i < a.size(): toast(a[i], 2.6)
func wave_note(i: int, n: int) -> void: note.text = "第 %s 阵　共 %d 阵" % [["一", "二", "三", "四", "五", "六"][mini(i, 5)], n] if n > 1 else ""
func trib(l: float, t: float) -> void:
	if tbar == null: tbar = UI.bar(620, 26, Color(.42, .36, .78)); tbar.set_anchors_preset(Control.PRESET_CENTER_TOP); tbar.position = Vector2(-310, 118); R.add_child(tbar); var tl := UI.label("天劫", 26, UI.INK, true); tl.position = Vector2(-62, -6); tbar.add_child(tl)
	UI.setbar(tbar, l / t)
