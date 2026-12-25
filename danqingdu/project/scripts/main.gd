class_name Main extends Node
# 总流程：标题、山门、舆图、历练、突破、结局
var stage: Node; var ui: CanvasLayer; var root: Control; var fade: ColorRect; var hub: Hub; var battle: Battle; var modal := 0; var auto := false; var pausing := false; var bag: Control; var exped: Expedition; var log_ := false
signal picked(i: int)

func _ready() -> void:
	UI.ft.fallbacks = [UI.fb]   # 标题字体缺少的符号由正文字体补上
	Game.main = self; process_mode = PROCESS_MODE_ALWAYS
	stage = Node.new(); stage.process_mode = PROCESS_MODE_PAUSABLE; add_child(stage)
	ui = CanvasLayer.new(); ui.layer = 10; add_child(ui); root = UI.full(Control.new()); root.theme = UI.theme(); root.mouse_filter = 2; ui.add_child(root)
	var f := CanvasLayer.new(); f.layer = 50; add_child(f); fade = ColorRect.new(); fade.color = Color(.93, .90, .84); UI.full(fade); fade.mouse_filter = 2; f.add_child(fade)
	apply_opt(); var a := OS.get_cmdline_user_args(); auto = "auto" in a; log_ = "log" in a
	if auto: Auto.start(self, a); return
	title()
func apply_opt() -> void:
	Fx.shake_k = Game.opt.shake; Snd.refresh()
	if not OS.has_feature("web") and DisplayServer.get_name() != "headless": DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if Game.opt.full else DisplayServer.WINDOW_MODE_WINDOWED)

func fout(t := .35) -> void:
	if auto: return
	fade.mouse_filter = 0; var tw := create_tween(); tw.tween_property(fade, "modulate:a", 1.0, t); await tw.finished
func fin(t := .5) -> void:
	if auto: fade.modulate.a = 0; return
	var tw := create_tween(); tw.tween_property(fade, "modulate:a", 0.0, t); tw.tween_callback(func(): fade.mouse_filter = 2)
func clear() -> void:
	for c in stage.get_children(): c.queue_free()
	for c in root.get_children(): c.queue_free()
	hub = null; battle = null; bag = null; exped = null; modal = 0; Engine.time_scale = 1.0; get_tree().paused = false

# ---------- 基础界面 ----------
func layer(dim := .45) -> Control:
	var c := UI.full(Control.new()); var b := ColorRect.new(); b.color = Color(.08, .08, .1, dim); UI.full(b); c.add_child(b); root.add_child(c); modal += 1
	c.tree_exited.connect(func(): modal = maxi(0, modal - 1)); c.modulate.a = 0; c.create_tween().tween_property(c, "modulate:a", 1.0, .15); return c
func close(c: Control) -> void:
	if is_instance_valid(c): c.queue_free()

func say(lines: Array) -> void:   # 对话
	if auto or lines.is_empty(): return
	var c := layer(.0); var pic := UI.tr_(null, Vector2.ZERO, Color(1, 1, 1, 0), TextureRect.STRETCH_KEEP_ASPECT_COVERED); UI.full(pic); c.add_child(pic); var L := UI.tr_(null, Vector2(520, 860)); L.position = Vector2(30, 70); L.modulate.a = 0; c.add_child(L); var RR := UI.tr_(null, Vector2(520, 860)); RR.set_anchors_preset(Control.PRESET_TOP_RIGHT); RR.position = Vector2(-550, 70); RR.modulate.a = 0; c.add_child(RR)
	var gr := Gradient.new(); gr.offsets = [0.0, .3, .5, 1.0]; gr.colors = [Color(.95, .92, .85, 0), Color(.95, .92, .85, .72), Color(.95, .92, .85, .93), Color(.93, .89, .81, .98)]; var gt := GradientTexture2D.new(); gt.gradient = gr; gt.fill_to = Vector2(0, 1); gt.width = 8; gt.height = 256
	var w := UI.tr_(gt, Vector2.ZERO, Color.WHITE, TextureRect.STRETCH_SCALE); w.set_anchors_preset(Control.PRESET_BOTTOM_WIDE); w.offset_top = -390; w.offset_bottom = 0; c.add_child(w)
	var box := Control.new(); box.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); box.position = Vector2(-520, -235); box.size = Vector2(1040, 220); c.add_child(box); var nm := UI.label("", 38, UI.RED, true); nm.position = Vector2(0, -8); box.add_child(nm); var tx := UI.label("", 27, UI.INK, false, 1040); tx.position = Vector2(0, 50); box.add_child(tx); var go := UI.label("▼", 20, UI.RED); go.position = Vector2(1050, 150); box.add_child(go); go.create_tween().set_loops().tween_property(go, "position:y", 160, .5).from(150.0).set_trans(Tween.TRANS_SINE)
	var clk := Button.new(); clk.flat = true; UI.full(clk); clk.focus_mode = 0; c.add_child(clk); var st := {"go": false}; clk.pressed.connect(func(): st.go = true)
	var sk := UI.btn("跳过", func(): st.go = true; st.skip = true, 20, 90); sk.set_anchors_preset(Control.PRESET_TOP_RIGHT); sk.position = Vector2(-130, 24); sk.focus_mode = 0; c.add_child(sk)
	for ln in lines:
		var who: String = ln[0]; nm.text = Game.S.name if who == "hero" else Story.NAMES.get(who, ""); tx.text = ln[1]; go.visible = false
		if ln.size() > 2: pic.texture = UI.img("ev_" + ln[2]); pic.modulate = Color(1, 1, 1, 0); pic.scale = Vector2.ONE; pic.create_tween().tween_property(pic, "modulate:a", 1.0, .8); Snd.play("brush", -16)
		var T := RR if who == "hero" else L; var O := L if who == "hero" else RR
		if who != "": T.texture = UI.img("p_" + (("hero_" + Game.S.sex) if who == "hero" else who))
		T.create_tween().tween_property(T, "modulate", Color.WHITE if who != "" else Color(1, 1, 1, 0), .2); O.create_tween().tween_property(O, "modulate", Color(.62, .62, .66, .8 if who != "" and O.texture and O.modulate.a > .1 else 0.0), .2)
		tx.visible_ratio = 0; var t := 0.0; st.go = false
		while tx.visible_ratio < 1 and not st.go:
			await get_tree().process_frame; t += get_process_delta_time(); tx.visible_ratio = minf(1, t * 34.0 / tx.text.length())
			if Input.is_action_just_pressed("skip") or Input.is_action_just_pressed("use"): break
		tx.visible_ratio = 1; st.go = false; go.visible = true; await get_tree().process_frame
		while not st.go and not Input.is_action_just_pressed("skip") and not Input.is_action_just_pressed("use"): await get_tree().process_frame
		Snd.play("tick", -18)
		if st.get("skip", false): break
	close(c); await get_tree().process_frame

func choose(t: String, body: String, opts: Array, o := {}) -> int:   # opts: [文字, 可用, 注]
	if auto: return Auto.choose(self, t, opts, o)
	var c := layer(o.get("dim", .5)); var im: String = o.get("img", ""); var p := UI.panel("panel", 40); var W: float = o.get("w", 620.0); UI.center(c, p); var h := UI.hb(34); p.add_child(h)
	if im != "":
		var fr := UI.tr_(UI.img("ev_" + im), Vector2(560, 480), Color.WHITE, TextureRect.STRETCH_KEEP_ASPECT_COVERED); h.add_child(fr)
	var v := UI.vb(12); v.custom_minimum_size.x = W; h.add_child(v); v.add_child(UI.label(t, 44, UI.INK, true)); v.add_child(UI.line(W))
	if body != "": v.add_child(UI.label(body, 23, UI.INK, false, W))
	v.add_child(UI.spacer(6)); var res := {"i": -1}
	for i in opts.size():
		var op: Array = opts[i]; var b := UI.btn(op[0], func(): res.i = i; picked.emit(i), 24, W); b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.disabled = op.size() > 1 and not op[1]; v.add_child(b)
		if op.size() > 2 and op[2] != "": var l := UI.label(op[2], 18, UI.DIM); l.anchor_left = 1; l.anchor_right = 1; l.anchor_top = .5; l.anchor_bottom = .5; l.grow_horizontal = 0; l.grow_vertical = 2; l.offset_left = -10; l.offset_right = -10; b.add_child(l); b.focus_entered.connect(func(): l.modulate = Color(.25, .22, .22)); b.focus_exited.connect(func(): l.modulate = Color.WHITE)
	await get_tree().process_frame; UI.first(v)
	if o.has("def"): v.get_child(v.get_child_count() - opts.size() + int(o.def)).grab_focus()
	while res.i < 0: await picked
	close(c); await get_tree().process_frame; return res.i
func note(t: String, body: String, img := "", bt := "继续") -> void: await choose(t, body, [[bt]], {"img": img})
func toast(s: String) -> void:
	if auto: return
	var l := UI.panel("dark", 18); l.add_child(UI.label(s, 24, UI.PAPER, false, 0, 1)); l.set_anchors_preset(Control.PRESET_CENTER_TOP); l.grow_horizontal = 2; l.position.y = 90; l.mouse_filter = 2; root.add_child(l); var tw := l.create_tween(); tw.tween_interval(1.7); tw.tween_property(l, "modulate:a", 0.0, .4); tw.tween_callback(l.queue_free)

func cards(t: String, list: Array, o := {}) -> int:   # 横排卡片择一；末尾可带附加按钮（返回负数）
	if auto: return Auto.cards(self, list, o)
	var c := layer(.55); var v := UI.vb(22); UI.center(c, v); var tl := UI.label(t, 54, UI.PAPER, true, 0, 1); v.add_child(tl)
	if o.get("sub", ""): v.add_child(UI.label(o.sub, 22, Color(UI.PAPER, .85), false, 0, 1))
	var h := UI.hb(26); h.alignment = 1; v.add_child(h); var res := {"i": 99}
	for i in list.size():
		var card: Control = list[i]; var b := Button.new(); b.flat = true; UI.full(b); b.add_theme_stylebox_override("focus", StyleBoxEmpty.new()); b.pressed.connect(func(): Snd.play("click", -10); res.i = i; picked.emit(i)); h.add_child(card); card.add_child(b); card.size_flags_vertical = Control.SIZE_FILL
		var on := func(x): card.pivot_offset = card.size / 2; card.create_tween().tween_property(card, "scale", Vector2.ONE * (1.05 if x else 1.0), .1); card.self_modulate = Color(1.0, 1.0, 1.0) if x else Color(.88, .88, .88)
		b.mouse_entered.connect(func(): b.grab_focus()); b.focus_entered.connect(func(): on.call(true); Snd.play("tick", -20)); b.focus_exited.connect(func(): on.call(false)); on.call(false); card.modulate.a = 0; var tw := card.create_tween(); tw.tween_interval(.07 * i); tw.tween_property(card, "modulate:a", 1.0, .2)
	var ex: Array = o.get("extra", [])
	if ex.size():
		var hh := UI.hb(30); hh.alignment = 1; v.add_child(hh)
		for i in ex.size(): hh.add_child(UI.btn(ex[i], func(): res.i = -1 - i; picked.emit(0), 25, 220, false, UI.PAPER))
	await get_tree().process_frame; UI.first(h)
	while res.i == 99: await picked
	close(c); await get_tree().process_frame; return res.i
func text_card(t: String, sub: String, d: String, col: Color, glyph := "", w := 320.0) -> Control:
	var p := UI.panel("panel", 30); p.custom_minimum_size = Vector2(w, 330); var v := UI.vb(12); p.add_child(v); var s := UI.seal(glyph if glyph != "" else t.substr(0, 1), col, 92); s.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; v.add_child(s); v.add_child(UI.label(t, 34, col.darkened(.25), true, 0, 1)); v.add_child(UI.label(sub, 18, UI.DIM, false, 0, 1)); v.add_child(UI.label(d, 21, UI.INK, false, w - 60, 1)); return p

# ---------- 标题 ----------
func title() -> void:
	await fout(); clear(); Game.run = null; Snd.music("sect")
	var bg := UI.tr_(UI.img("title"), Vector2.ZERO, Color.WHITE, TextureRect.STRETCH_KEEP_ASPECT_COVERED); UI.full(bg); root.add_child(bg)
	var t := UI.label("丹\n青\n渡", 150, UI.INK, true, 0, 1); t.add_theme_constant_override("line_spacing", -30); t.set_anchors_preset(Control.PRESET_CENTER_RIGHT); t.position = Vector2(-420, -330); root.add_child(t); var s := UI.seal("渡", UI.RED, 58, "seal"); s.set_anchors_preset(Control.PRESET_CENTER_RIGHT); s.position = Vector2(-245, 110); root.add_child(s)
	var sub := UI.label("世间本是一幅画，颜色正在一日日褪去。", 23, UI.DIM); sub.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); sub.grow_horizontal = 2; sub.position.y = -64; root.add_child(sub)
	var v := UI.vb(4); v.set_anchors_preset(Control.PRESET_CENTER_RIGHT); v.position = Vector2(-215, -120); root.add_child(v); var has := false
	for i in 3: if Game.peek(i): has = true
	if has: v.add_child(UI.btn("续卷", func(): slots(false), 34, 160, true))
	v.add_child(UI.btn("开卷", func(): slots(true), 34, 160, true)); v.add_child(UI.btn("设置", func(): options(), 34, 160, true)); v.add_child(UI.btn("题跋", credits, 34, 160, true))
	if not OS.has_feature("web"): v.add_child(UI.btn("掩卷", func(): get_tree().quit(), 34, 160, true))
	await get_tree().process_frame; UI.first(v); fin(.9)
func slots(fresh: bool) -> void:
	var o := []; 
	for i in 3:
		var d = Game.peek(i)
		if d: var S: Dictionary = d.S; o.append(["第%s卷　%s　%s" % [["一", "二", "三"][i], S.name, Data.realm_name(int(S.L))], true, "第 %d 代　%s" % [S.gen, S.get("date", "")]])
		else: o.append(["第%s卷　空白" % ["一", "二", "三"][i], fresh, ""])
	o.append(["返回"]); var k := await choose("开卷" if fresh else "续卷", "选一卷存放这段故事。" if fresh else "", o, {"w": 720})
	if k == 3: return
	if not fresh:
		if Game.load_game(k): await fout(); (resume() if Game.run else go_hub())
		return
	if Game.peek(k):
		if await choose("覆去旧卷？", "这一卷里的故事会被新的故事盖住，无法找回。", [["另选一卷"], ["覆去，重新开始"]]) == 0: slots(true); return
	var hs := []
	for x in [["m", "沈砚", "青崖山上年纪最小的弟子，性子沉静，剑却收得比谁都慢。"], ["f", "沈知微", "青崖山上年纪最小的弟子，话不多，凡事总要亲眼看过才信。"]]:
		var p := UI.panel("panel", 26); var vv := UI.vb(8); p.add_child(vv); var im := UI.tr_(UI.img("p_hero_" + x[0]), Vector2(300, 497)); im.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; vv.add_child(im); vv.add_child(UI.label(x[1], 40, UI.INK, true, 0, 1)); vv.add_child(UI.label(x[2], 20, UI.DIM, false, 330)); hs.append(p)
	var g := await cards("选择主角", hs, {"extra": ["返回"]})
	if g < 0: return
	var df := await choose("选择难度", "难度可以随时在设置里更改。", [["雅游", true, "敌人出手较慢，伤害较低，适合看故事"], ["问剑", true, "推荐。需要看准时机招架与闪避"], ["渡劫", true, "敌人气血与伤害更高，容不得大意"]], {"w": 760, "def": 1})
	Game.opt.diff = df; Game.save_opt(); await fout(); clear(); Game.new_game(k, ["m", "f"][g]); fin(); await say(Story.PROLOGUE); await fout(); go_hub(true)
func credits() -> void:
	var c := layer(.6); var p := UI.panel("panel", 44); UI.center(c, p); var v := UI.vb(14); p.add_child(v); v.add_child(UI.label("题跋", 46, UI.INK, true)); var f := FileAccess.open("res://credits.txt", FileAccess.READ); var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(980, 540); sc.horizontal_scroll_mode = 0; v.add_child(sc); sc.add_child(UI.label(f.get_as_text() if f else "", 19, UI.INK, false, 950)); v.add_child(UI.btn("返回", func(): close(c), 26, 160)); await get_tree().process_frame; UI.first(v)
func options(cb := Callable()) -> void:
	var c := layer(.55); var p := UI.panel("panel", 44); UI.center(c, p); var v := UI.vb(16); v.custom_minimum_size.x = 640; p.add_child(v); v.add_child(UI.label("设置", 46, UI.INK, true)); v.add_child(UI.line(640))
	for x in [["music", "乐声"], ["sfx", "音效"], ["shake", "画面震动"]]:
		var h := UI.hb(20); v.add_child(h); var l := UI.label(x[1], 25); l.custom_minimum_size.x = 170; h.add_child(l); var s := HSlider.new(); s.min_value = 0; s.max_value = 1; s.step = .05; s.value = Game.opt[x[0]]; s.custom_minimum_size = Vector2(400, 34); s.value_changed.connect(func(q): Game.opt[x[0]] = q; Fx.shake_k = Game.opt.shake; Snd.refresh(); Snd.play("tick", -10)); h.add_child(s)
	var dn := ["雅游", "问剑", "渡劫"]; var b1: Button; b1 = UI.btn("难度　　" + dn[Game.opt.diff], func(): Game.opt.diff = (Game.opt.diff + 1) % 3; b1.text = "难度　　" + dn[Game.opt.diff], 25, 640); b1.alignment = 0; v.add_child(b1)
	if not OS.has_feature("web"): var b2: Button; b2 = UI.btn("全屏　　" + ("开" if Game.opt.full else "关"), func(): Game.opt.full = not Game.opt.full; b2.text = "全屏　　" + ("开" if Game.opt.full else "关"); apply_opt(), 25, 640); b2.alignment = 0; v.add_child(b2)
	v.add_child(UI.label("移动 WASD　出剑 左键　招架 右键　身法 空格\n神通 Q E R　绝技 F　服丹 C　请人相助 G　行囊 Tab\n手柄亦可使用。", 20, UI.DIM)); v.add_child(UI.btn("返回", func(): Game.save_opt(); close(c); if cb.is_valid(): cb.call(), 26, 160)); await get_tree().process_frame; UI.first(v)

# ---------- 山门 ----------
func go_hub(first := false) -> void:
	clear(); Game.run = null; hub = Hub.new(); hub.first = first; stage.add_child(hub); Snd.music("sect"); Game.save(); fin()
	await get_tree().process_frame
	if Game.left() <= 0: await passing(); return
	if Game.S.yin.size() >= 1 and not Game.flag("pei_home"): Game.S.flags.pei_home = true; await say(Story.FIRST_PEI)
	if first and not auto: await note("山门", "用 WASD 走动，走近人物或器物时按 E。\n\n师父在大殿前，苏问荷守着丹炉。准备妥当之后，按 S 沿石路往南走到山门，就可以下山历练。", "", "知道了")

func passing() -> void:   # 寿尽传承
	await say([["", "你在蒲团上坐了一夜。天亮时，灯油烧尽，窗外的鸟叫了起来，你却没有再睁开眼睛。", "temple"], ["master", "……去罢。你走过的路，会有人接着走下去。"]])
	var eq: Array = Game.S.arts.duplicate(); eq.sort_custom(func(a, b): return a.r > b.r); eq = eq.slice(0, 4); var cs := eq.map(func(a): return UI.art_card(a, 330)); var k := await cards("留下一门功法", cs, {"sub": "其余的功法仍存放在藏经阁中，这一门会由后人立刻继承。"}); Game.inherit(eq[maxi(k, 0)].uid)
	await say([["", "许多年后，一个背着旧剑的年轻人走进山门，说自己叫%s，是来还愿的。" % Game.S.name, "study"], ["master", "这把剑，我认得。进来罢，灯一直给你留着。"]]); await fout(); go_hub()

func _unhandled_input(e: InputEvent) -> void:
	if auto or pausing: return
	if e.is_action_pressed("pause"):
		if bag: close(bag); bag = null; return
		if modal == 0 and (hub or exped or (battle and not battle.over)): pause()
	elif e.is_action_pressed("bag"):
		if bag: close(bag); bag = null
		elif modal == 0 and (hub or exped): open_bag()
func open_bag(tab := 0) -> void: bag = Bag.new(); bag.tab = tab; bag.main = self; bag.theme = root.theme; root.add_child(bag); modal += 1; bag.tree_exited.connect(func(): modal = maxi(0, modal - 1); bag = null; if exped: exped.refresh())
func pause() -> void:
	pausing = true; get_tree().paused = true; var o := [["继续"], ["设置"], ["行囊", battle == null, ""], ["放弃此行，返回山门", Game.run != null, ""], ["存卷并回到标题"]]; var k := await choose("暂歇", Story.TIPS.pick_random(), o); get_tree().paused = false; pausing = false
	match k:
		1: options()
		2: open_bag()
		3: if exped: exped.abort = true
		4:
			if battle and Game.run and not Game.run.get("tower", false): Game.save()
			title()
	if k == 3: Game.run = null; Game.S.age += 1; await fout(); go_hub()

# ---------- 战斗 ----------
func fight(cfg: Dictionary) -> bool:
	await fout(.25)
	for c in root.get_children():   # 历练界面仍在等待战果，只隐藏
		if c is Expedition: c.visible = false
		else: c.queue_free()
	for c in stage.get_children(): c.queue_free()
	hub = null; exped = null; await get_tree().process_frame; modal = 0
	battle = Battle.new(); stage.add_child(battle); battle.bot = auto; battle.setup(cfg); fin(.5); var ok: bool = await battle.finished
	if log_: print("LOG fight %s E=%.1f L=%d win=%s t=%.0f hp=%.2f hits=%d" % [cfg.get("title", ""), cfg.E, Game.S.L, ok, battle.t, battle.pl.hp / battle.pl.st.hp_max, battle.hits_taken])
	if Game.run: Game.run.hp = maxf(battle.pl.hp / battle.pl.st.hp_max, .05)
	last_b = {"hits": battle.hits_taken, "perfect": battle.perfect, "t": battle.t}; return ok
var last_b := {}
func end_battle() -> void:
	await fout(.25)
	if battle: battle.queue_free(); battle = null

func start_run(r: int) -> void:
	Game.S.runs += 1; Game.run = Expedition.make(r); Game.save(); await fout(); resume()
func resume() -> void:
	clear(); exped = Expedition.new(); exped.main = self; exped.theme = root.theme; root.add_child(exped); Snd.music("map"); fin(); exped.begin()

# ---------- 突破 ----------
func breakthrough() -> void:
	var L: int = Game.S.L; var n := L / 3 + 1; var mt: String = Data.BREAK_MAT[n]; var have: int = Game.S.mats[str(n)]; var pz: int = Game.S.pills.pozhang
	var k := await choose("突破 · " + Data.REALMS[n], "天劫将至，心魔随行。撑过雷劫，便能脱胎换骨，并从三种命格里择一相伴此生。\n\n所需：%s（现有 %d）\n少受伤、多招架，道基的品质便更高；服下破障丹亦有助益。若是失败，会折损三年寿元。" % [mt, have], [["渡劫", have > 0, ""], ["服破障丹后渡劫", have > 0 and pz > 0, "现有 %d" % pz], ["再准备些时日"]], {"img": "storm"})
	if k == 2: return
	if k == 1: Game.S.pills.pozhang -= 1
	var ok := await fight({"biome": "thunder", "seed": randi() % 99, "color": .45, "E": L + .3, "waves": [[{"boss": "shadow", "hpk": .5 + n * .08, "atkk": .8}]], "trib": {"t": 34.0 + n * 6, "n": 1 + n}, "music": "final", "title": "%s天劫" % Data.REALMS[n], "hint": "留意地面上的雷印，在天雷落下之前离开。\n击败心魔，并撑到雷劫散去。"}); var b := last_b
	await end_battle()
	if not ok: Game.pass_time(3); await say([["", "雷声远去，你倒在焦黑的石台上，许久才缓过一口气。心魔的笑声还留在耳边。"]]); go_hub(); return
	var pt := (2 if k == 1 else 0) + (1 if b.hits <= 5 else 0) + (1 if b.hits <= 2 else 0) + (1 if b.perfect >= 3 else 0); var g := 2 if pt >= 4 else (1 if pt >= 2 else 0); Game.S.mats[str(n)] -= 1; Game.S.exp = maxi(0, Game.S.exp - Data.need_exp(L)); Game.S.L += 1; Game.S.grades.append(g); Snd.play("levelup"); fin()
	var pool: Array = Data.TALENTS.keys().filter(func(t): return not t in Game.S.talents); pool.shuffle(); pool = pool.slice(0, 3); var i := await cards("逆天改命", pool.map(func(t): return text_card(Data.TALENTS[t].n, "命格", Data.TALENTS[t].d, Color(.70, .46, .12))), {"sub": "已入%s，铸就%s道基。寿元增至 %d 岁。" % [Data.realm_name(Game.S.L), Data.GRADES[g], Game.lifespan()]}); Game.S.talents.append(pool[maxi(i, 0)]); Game.save(); await fout(); go_hub()

func spar() -> void:   # 与裴照切磋
	Game.S.flags.spar = Game.S.runs; var ok := await fight({"biome": "sect", "seed": 7, "color": .8, "E": maxf(0, Game.S.L - .5), "waves": [[{"boss": "peizhao", "hpk": .45, "quiet": true}]], "music": "battle", "title": "切磋"}); await end_battle()
	if ok: Game.add_exp(Data.need_exp(Game.S.L) * .2); Game.S.love.peizhao += 1
	await go_hub(); await say([["peizhao", "不错。第三剑总算收得回来了。" if ok else "起来，剑别松手。真正的对手可不会等你喘气。"]])

# ---------- 登天梯 ----------
func tower() -> void:
	var st: int = maxi(1, Game.S.tower / 5 * 5 - 4); var k := await choose("登天梯", "石阶一直通到云里，每一层都守着一道画中的影子。往上走，敌人会越来越强，所得也越来越多。每五层可以选择离开。\n\n最高到过第 %d 层。" % Game.S.tower, [["从第一层开始"], ["从第 %d 层开始" % st, st > 1, ""], ["改日再来"]], {"img": "storm"})
	if k == 2: return
	Game.pass_time(1); Game.run = {"tower": true, "hp": 1.0, "boons": [], "mods": {}, "region": 0}; var fl := 1 if k == 0 else st; var bs := ["peizhao", "general", "fox", "dragon", "wendi"]; var got := 0; var exp := 0
	if k == 1: for j in st / 5: await give_boon("%d 层以下的感悟" % st)
	while true:
		var E := fl * .55; var wv := [[{"boss": bs[(fl / 5 - 1) % 5], "hpk": .55, "quiet": true}]] if fl % 5 == 0 else Expedition.waves(E, ["wraith", "wolf", "nuo", "soldier", "shanxiao"], fl % 5 == 3)
		var ok := await fight({"biome": ["bamboo", "kiln", "snow", "abyss", "void", "thunder"][(fl / 5) % 6], "seed": fl, "color": .5, "E": E, "waves": wv, "title": "第 %d 层" % fl, "music": "boss" if fl % 5 == 0 else "battle"}); await end_battle()
		if not ok: break
		Game.S.tower = maxi(Game.S.tower, fl); got += Game.gain_stones(14 + fl * 4); exp += Game.add_exp(Data.need_exp(mini(14, int(E))) * .06); fin(); Game.run.hp = minf(1, Game.run.hp + .12)
		if fl % 5 == 0:
			var a := Game.random_art(E, .1); await cards("塔中所得", [UI.art_card(a, 380)], {"sub": "第 %d 层　灵石 %d　修为 %d" % [fl, got, exp]})
			if await choose("歇脚处", "这一层没有影子，只有一张石凳。往上的石阶还看不见尽头。", [["继续登楼"], ["带着所得离开"]]) == 1: break
		await give_boon("第 %d 层" % fl); fl += 1
	Game.run = null; fin(); await note("下楼", "这一趟登到第 %d 层，共得灵石 %d，修为 %d。" % [fl, got, exp]); await fout(); go_hub()

func give_boon(sub := "", minr := 0) -> void:
	var rr := 1 if Game.has_t("t_boon") else 0; var n := 3 + rr
	while true:
		var ks := []; var g := 0
		while ks.size() < n and g < 200:
			g += 1; var x := randf() + (.12 if Game.has_t("t_luck") else 0.0); var r := maxi(minr, 2 if x > .93 else (1 if x > .62 else 0)); var c: Array = Data.BOONS.keys().filter(func(b): return Data.BOONS[b].r == r and not b in ks and not (r > 0 and b in Game.run.boons)); 
			if c.is_empty(): c = Data.BOONS.keys().filter(func(b): return Data.BOONS[b].r == 0 and not b in ks)
			ks.append(c.pick_random())
		var i := await cards("感悟", ks.map(func(b): var B: Dictionary = Data.BOONS[b]; return text_card(B.n, ["寻常", "难得", "天启"][B.r], B.d, [Color(.36, .42, .46), Color(.20, .42, .66), Color(.76, .36, .12)][B.r] if not B.has("e") else Data.EC[B.e].darkened(.2), "", 310)), {"sub": sub, "extra": ["重新参悟"] if rr > 0 else []})
		if i < 0: rr -= 1; continue
		Game.run.boons.append(ks[i])
		if ks[i] == "b_hp": Game.run.hp = minf(1, Game.run.hp + .15)
		return

# ---------- 结局 ----------
func ending() -> void:
	var pages: int = Game.S.flags.get("pages", []).size(); var o := [["补全画卷", true, "把借来的颜色还回去"], ["渡她", pages >= 4, "需集齐四页笛谱（%d/4）" % pages], ["封笔", true, "让这幅画就这样留着"]]; var k := await choose("画的缺口", "四枚丹青印在你手中微微发烫。闻笛坐在一旁，安静地等你落笔。", o, {"img": "mirror", "w": 640}); var id: String = ["fill", "ferry", "seal"][k]; var E: Dictionary = Story.ENDINGS[id]
	Snd.music("final"); await say(E.t); if not id in Game.S.ending: Game.S.ending.append(id)
	Game.S.flags.done = true; Game.S.ng = Game.S.get("ng", 0) + 1; Game.S.yin = Game.S.yin.filter(func(y): return y != "void"); Game.save(); await note("终 · " + E.n, "你在第 %d 代走到了这里，历练 %d 次，击败敌人 %d 名。\n\n故事暂且写到此处，画外仍有余墨。各处秘境的敌人会变得更强，所藏的功法品阶也更高；另外两种结局，也在等你重新走到墨渊。" % [Game.S.gen, Game.S.runs, Game.S.kills], "temple", "回到山门")
