class_name Main
extends Node
var st: Stage; var sim: Sim; var dio: Diorama; var hud: Hud; var snd: Snd; var ov: ColorRect; var menu: Control; var top: CanvasLayer; var esc: Callable; var remake: Callable; var mode := "title"; var lvi := 0; var L: Level; var th := ""
var tries := 0; var ft := 0; var rec := []; var seed_ := 1; var t := 0.; var press_dash := false; var press_alt := false; var press_fire := false; var press_tool := false; var tips_seen := {}; var fade: ColorRect; var paused := false; var night = null; var rp := {}; var died := 0.; var back: Callable; var pad := false; var pad_aim := Vector2.RIGHT; var tv := {}; var mpos := Vector2(800, 450); var auto := {}; var story_q := []; var story_done: Callable; var story_t := 0.; var story_lab: Label; var spk: SubViewport; var spk_rig: Node3D; var spk_who := ""; var hold_t := 0.; var talk_t := 0.
var fl := 0; var run := {}; var hard := false; var lvpage := 0; var mine = null; var got := []; var hub := false; var hub_spots := []; var quips := 0
func _ready():
	process_mode = Node.PROCESS_MODE_ALWAYS; Store.load_(); _keys(); get_tree().auto_accept_quit = true
	for x in OS.get_cmdline_user_args(): var p = x.split("="); auto[p[0]] = p[1] if p.size() > 1 else "1"
	snd = Snd.new(); add_child(snd); Kit.snd = func(n): snd.play(n)
	st = Stage.new(); st.sfx = snd.play; dio = Diorama.new()
	var c1 := CanvasLayer.new(); c1.layer = 1; add_child(c1); ov = ColorRect.new(); ov.set_anchors_preset(15); ov.mouse_filter = 2; var m := ShaderMaterial.new(); m.shader = load("res://shaders/screen.gdshader"); ov.material = m; c1.add_child(ov)
	var c2 := CanvasLayer.new(); c2.layer = 2; add_child(c2); hud = Hud.new(); hud.st = st; c2.add_child(hud); hud.visible = false
	top = CanvasLayer.new(); top.layer = 3; add_child(top); var c4 := CanvasLayer.new(); c4.layer = 9; add_child(c4); fade = ColorRect.new(); fade.set_anchors_preset(15); fade.color = Kit.INK; fade.mouse_filter = 2; c4.add_child(fade)
	snd.on_beat = func(): st.beat = 1.; dio.beat = 1.
	get_viewport().size_changed.connect(func():
		if not is_instance_valid(menu): return
		if remake.is_valid(): remake.call_deferred(); return
		menu.size = S()
		for q in menu.get_children(): if q is ColorRect: q.size = S())
	apply_set(); title()
	if (not Store.d.tut and not auto.has("win")) or auto.has("first"): Pages.first.call_deferred(self, func(): Store.d.tut = true; Store.save(); start_level(42))
	if auto.has("ending"): ending()
	if auto.has("lv"): start_level(Campaign.idx(auto.lv), not auto.has("nostory"))
func apply_set():
	if hud == null: return
	var s = Store.d.set; for k in ["master", "music", "sfx"]: snd.vol[k] = float(s[k])
	st.flash_k = float(s.get("flash", 1.)); hud.big = bool(s.get("big", false))
	get_viewport().scaling_3d_scale = [.6, .8, 1.][int(s.get("gfx", 2))]; get_viewport().msaa_3d = [0, 1, 2][int(s.get("gfx", 2))]; snd.apply(); st.shake_k = float(s.shake); ov.material.set_shader_parameter("base", 1. if s.mis else 0.)
	if DisplayServer.get_name() != "headless" and not auto.has("win"): var want := DisplayServer.WINDOW_MODE_FULLSCREEN if s.full else DisplayServer.WINDOW_MODE_WINDOWED; if DisplayServer.window_get_mode() != want: DisplayServer.window_set_mode(want)
func _exit_tree():
	Kit.snd = Callable()
	for n in [st, dio]: if is_instance_valid(n) and not n.is_inside_tree(): n.free()
func _keys():
	var K := {"up": [KEY_W, KEY_UP], "down": [KEY_S, KEY_DOWN], "left": [KEY_A, KEY_LEFT], "right": [KEY_D, KEY_RIGHT], "dash": [KEY_SPACE], "slow": [KEY_SHIFT], "look": [KEY_E, KEY_CTRL], "restart": [KEY_R], "tool": [KEY_F, KEY_Q], "pause": [KEY_ESCAPE, KEY_P]}
	for k in Store.d.binds: if K.has(k): K[k] = [int(Store.d.binds[k])] + (K[k].slice(1) if K[k].size() > 1 else [])
	for k in K:
		if InputMap.has_action(k): InputMap.erase_action(k)
		InputMap.add_action(k, .25); for q in K[k]: var e := InputEventKey.new(); e.physical_keycode = q; InputMap.action_add_event(k, e)
	for k in ["fire", "alt"]:
		if InputMap.has_action(k): InputMap.erase_action(k)
		InputMap.add_action(k, .3)
	for q in [["fire", MOUSE_BUTTON_LEFT], ["alt", MOUSE_BUTTON_RIGHT], ["look", MOUSE_BUTTON_MIDDLE], ["tool", MOUSE_BUTTON_XBUTTON1], ["tool", MOUSE_BUTTON_XBUTTON2]]: var e := InputEventMouseButton.new(); e.button_index = q[1]; InputMap.action_add_event(q[0], e)
	for q in [["dash", JOY_BUTTON_A], ["alt", JOY_BUTTON_LEFT_SHOULDER], ["alt", JOY_BUTTON_X], ["restart", JOY_BUTTON_Y], ["pause", JOY_BUTTON_START], ["look", JOY_BUTTON_RIGHT_STICK], ["tool", JOY_BUTTON_RIGHT_SHOULDER], ["tool", JOY_BUTTON_B]]: var e := InputEventJoypadButton.new(); e.button_index = q[1]; InputMap.action_add_event(q[0], e)
	for q in [["fire", JOY_AXIS_TRIGGER_RIGHT, 1.], ["slow", JOY_AXIS_TRIGGER_LEFT, 1.], ["left", JOY_AXIS_LEFT_X, -1.], ["right", JOY_AXIS_LEFT_X, 1.], ["up", JOY_AXIS_LEFT_Y, -1.], ["down", JOY_AXIS_LEFT_Y, 1.]]: var e := InputEventJoypadMotion.new(); e.axis = q[1]; e.axis_value = q[2]; InputMap.action_add_event(q[0], e)
# ---------- 切换 ----------
func scene(d: bool):
	if d: if st.get_parent(): remove_child(st)
	if d: if not dio.get_parent(): add_child(dio)
	if not d: if dio.get_parent(): remove_child(dio)
	if not d: if not st.get_parent(): add_child(st)
	hud.visible = not d
func clear_menu():
	if is_instance_valid(menu): menu.queue_free()
	menu = null
func page() -> Control: esc = Callable(); remake = Callable(); clear_menu(); menu = Control.new(); menu.size = get_viewport().get_visible_rect().size; top.add_child(menu); return menu
func put(c: Control, x: float, y: float, par: Control = null): (par if par else menu).add_child(c); c.position = Vector2(x, y); return c
func btn(t: String, x: float, y: float, f: Callable, w := 300., h := 58., fs := 28, par: Control = null) -> Kit.Btn: var b := Kit.Btn.new(t, w, h, fs); b.pressed.connect(f); put(b, x, y, par); esc = f if t == "返回" else esc; return b
func cut(f: Callable):
	var tw := create_tween(); tw.tween_property(fade, "color:a", 1., .12); tw.tween_callback(f); tw.tween_property(fade, "color:a", 0., .2)
func S() -> Vector2: return get_viewport().get_visible_rect().size
func title():
	mode = "title"; night = null; mine = null; hub = false; paused = false; scene(true); snd.music("title"); snd.muffle(false); snd.want_pit = 1.; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; page(); remake = title; var s := S(); create_tween().tween_property(fade, "color:a", 0., .5)
	ov.material.set_shader_parameter("dead", 0.); ov.material.set_shader_parameter("slow", 0.); ov.material.set_shader_parameter("vhs", 0.)
	var logo := Logo.new(); put(logo, 70, 46)
	var n := int(Store.d.last); var i := 0
	var list := [["继续：" + Campaign.LV[n].cn if Store.d.lv.size() > 0 else "开始", func(): start_level(n if Store.open_lv(n) else 0)], ["车库", func(): go_hub()], ["选关", func(): levels()], ["夜班", func(): night_page()], ["换脑袋", func(): heads(title)], ["资料室", func(): Pages.codex(self, title)], ["画关卡", func(): Editor.open(self)], ["设置", func(): settings(title)], ["素材与致谢", func(): credits()], ["退出", func(): get_tree().quit()]]
	for q in list:
		var b := btn(q[0], 92 - i * 5, s.y - 586 + i * 56, q[1], 400 if i == 0 else 270, 47, 25); if i == 0: b.fill = Kit.YEL; b.hot = Kit.PINK; b.grab_focus.call_deferred()
		i += 1
	put(Kit.label("总评 %d 分，已经散架 %d 次" % [Store.points(), Store.d.deaths], 18, Kit.PAPER, null, 6), s.x - 330, s.y - 46)
class Logo extends Control:
	var t := 0.
	func _process(d): t += d; queue_redraw()
	func _draw():
		draw_set_transform(Vector2(0, 0), -.055, Vector2.ONE); var o := Vector2(0, 150)
		for q in [[Vector2(12, 14), Kit.INK, 40], [Vector2(6, 7), Kit.PINK, 24], [Vector2.ZERO, Kit.INK, 22]]: draw_string_outline(Kit.bang, o + q[0], "TOTAL LOSS", 0, -1, 190, q[2], q[1])
		draw_string(Kit.bang, o, "TOTAL LOSS", 0, -1, 190, Kit.YEL); draw_string(Kit.bang, o + Vector2(0, -5), "TOTAL LOSS", 0, -1, 190, Color("ffe27a"))
		draw_rect(Rect2(10, 186, 268, 62), Kit.INK); draw_rect(Rect2(10, 186, 8, 62), Kit.RED); draw_string(Kit.smile, Vector2(34, 234), "全损", 0, -1, 48, Kit.PAPER); draw_string(Kit.noto, Vector2(150, 226), "撞出来的真相", 0, -1, 19, Kit.CYAN); draw_set_transform(Vector2.ZERO)
func bg(): var r := ColorRect.new(); r.color = Color(Kit.INK, .80); r.size = S(); menu.add_child(r); return r
func head_title(t: String, sub := ""): put(Kit.label(t, 62, Kit.YEL, Kit.smile, 16), 70, 34); if sub != "": put(Kit.label(sub, 20, Kit.PAPER, null, 6), 76, 114)
func levels():
	page(); remake = levels; bg(); head_title("选关" if not hard else "加急件", "评级和挑战章都会换成总评，总评用来解锁新脑袋。" if not hard else "同样的图，换了一批更难对付的人。成绩单独记。"); var s := S(); var chs := range(6) if lvpage == 0 else [6]; var cw := (s.x - 140 - 5 * 18) / 6.; var first: Button; var book: Dictionary = Store.d.lvh if hard else Store.d.lv
	for q0 in chs.size():
		var c: int = chs[q0]; var x := 70 + q0 * (cw + 18); var card: Kit.Card = put(Kit.Card.new(cw, 588, Color(Themes.T[Campaign.CH[c].id].a).lightened(.06)), x, 168); card.dots = Color(Color(Themes.T[Campaign.CH[c].id].b).lightened(.12), 1.)
		put(Kit.label("%d" % (c + 1), 76, Color(Themes.T[Campaign.CH[c].id].wall), Kit.bang, 14), 14, -2, card); put(Kit.label(Campaign.CH[c].cn, 26, Kit.PAPER, Kit.smile, 8), 66, 36, card)
		for k in Campaign.N:
			var i := c * Campaign.N + k; var l: Dictionary = Campaign.LV[i]; var b := Kit.Btn.new(l.cn, cw - 34, 74, 21); b.skew = 5; put(b, x + 17, 168 + 82 + k * 82); b.disabled = not Store.open_lv(i, hard); var r = book.get(l.id); var fs := Campaign.floors(i)
			if r: b.badge = r.g; b.sub = "%d 层  %s%s" % [fs, "".join(range(3).map(func(q): return "★" if int(r.get("st", 0)) & (1 << q) else "☆")), "  带" if Store.d.tapes.has(l.id) else ""]
			else: b.sub = "%d 层，还没去过" % fs if not b.disabled else ("先过前一关" if not hard else "先打完普通版和终章")
			b.pressed.connect(func(): start_level(i, not hard)); if i == int(Store.d.last): first = b
	if lvpage == 1: put(Kit.para("老厂区关了很多年，可是电表一直在走。\n\n打完前六章，再找到 18 盘录像带，就能去那里看看。现在已经找到 %d 盘。" % Store.d.tapes.size(), 26, Kit.PAPER, 560), 70 + cw + 60, 190)
	btn("返回", 70, s.y - 96, title, 180); var hb := btn("脑袋：" + Defs.head(Store.d.head).cn, 272, s.y - 96, func(): heads(levels), 300); hb.fill = Kit.CYAN
	btn("第七章" if lvpage == 0 else "前六章", 594, s.y - 96, func(): lvpage = 1 - lvpage; levels(), 200); btn("加急件" if not hard else "普通版", 816, s.y - 96, func(): hard = not hard; levels(), 200); btn("试车场", 1038, s.y - 96, func(): start_level(42), 180)
	put(Kit.label("★ 一次没散架  ★ 一枪不开  ★ 限时过关", 16, Kit.PAPER, null, 6), s.x - 372, s.y - 128); if first and not first.disabled: first.grab_focus.call_deferred()
func heads(bk: Callable, pick := Callable()):
	page(); remake = heads.bind(bk, pick); bg(); head_title("换脑袋", "现在的总评是 %d。每个脑袋都会改变打法，随时可以换。" % Store.points()); var s := S(); var cols := 6; var w := 158.; var info := Kit.para("", 23, Kit.PAPER, 420); var nm := Kit.label("", 44, Kit.YEL, Kit.smile, 12)
	var vp := _portrait(400, 360); put(vp, s.x - 480, 160); put(nm, s.x - 480, 536); put(info, s.x - 478, 600); var i := 0; var first: Button
	for h in Defs.HEADS:
		var ok := Store.unlocked(h); var b := Kit.Btn.new(h.cn if ok else "？", w, 92, 20); b.skew = 5; var why := "三十六盘录像带" if h.has("tape") else "总评到 %d" % h.need; b.sub = "" if ok else why; put(b, 66 + (i % cols) * (w + 13), 168 + (i / cols) * 106); i += 1; if Store.d.head == h.id: b.fill = Kit.CYAN; first = b
		b.focus_entered.connect(func(): nm.text = h.cn if ok else "还没解锁"; info.text = h.d if ok else ("找齐三十六盘录像带就能戴上。" if h.has("tape") else "总评到 %d 就能戴上。把打过的关重打一遍，拿更好的评级，总评也会涨。" % h.need); _show_who("dent", h.id if ok else "stock"))
		b.pressed.connect(func():
			if ok: Store.d.head = h.id; Store.save(); snd.play("unlock"); if pick.is_valid(): pick.call()
			if ok and not pick.is_valid(): heads(bk))
	btn("返回", 70, s.y - 96, bk, 200); if first: first.grab_focus.call_deferred()
func settings(bk: Callable):
	page(); remake = settings.bind(bk); bg(); head_title("设置"); var y := 140.; var s: Dictionary = Store.d.set
	for q in [["master", "总音量"], ["music", "音乐"], ["sfx", "音效"], ["shake", "镜头震动"]]:
		var k: String = q[0]; put(Kit.label(q[1], 26, Kit.PAPER, Kit.smile, 8), 90, y + 6); var v := Kit.label("%d%%" % int(round(float(s[k]) * 100)), 30, Kit.YEL, Kit.bang, 8); put(v, 560, y + 6)
		var f := func(d): s[k] = clampf(snappedf(float(s[k]) + d, .1), 0., 1.); v.text = "%d%%" % int(round(s[k] * 100)); apply_set(); Store.save(); (snd.play("pistol") if k == "sfx" or k == "master" else (st.shake(.6) if k == "shake" else null))
		btn("－", 400, y, func(): f.call(-.1), 90, 44, 28); btn("＋", 680, y, func(): f.call(.1), 90, 44, 28); y += 60
	var ty := [y - 6.]
	var tog := func(t: String, k: String, opts: Array):
		var b := btn(t + "：" + opts[int(s[k])], 90, ty[0], func(): pass, 680, 40, 21); ty[0] += 45.
		b.pressed.connect(func():
			s[k] = (int(s[k]) + 1) % opts.size() if not s[k] is bool else not s[k]; b.text = t + "：" + opts[int(s[k])]; b.queue_redraw(); apply_set(); Store.save())
	s.flash = int(s.get("flash", 1)); s.assist = int(s.get("assist", 0)); s.gfx = int(s.gfx); s.diff = int(s.diff)
	tog.call("难度", "diff", ["轻松，敌人反应慢，每层多一个安全气囊", "标准", "硬核，敌人反应很快"]); tog.call("瞄准辅助", "assist", ["关", "轻微，准星靠近敌人时子弹会修正", "明显"]); s.cue = int(s.get("cue", 1)); tog.call("敌人开枪前提示", "cue", ["关", "开，头顶的圈转满就要开枪"]); tog.call("画质", "gfx", ["流畅", "均衡", "精细"]); tog.call("全屏", "full", ["关", "开"]); tog.call("画面闪光", "flash", ["减弱", "正常"]); tog.call("画面边缘错版", "mis", ["关", "开"]); tog.call("大号字幕和准星", "big", ["关", "开"])
	var c: Kit.Card = put(Kit.Card.new(620, 600, Kit.PAPER, 1.), S().x - 720, 110); put(Kit.label("操作", 34, Kit.RED, Kit.smile), 30, 18, c)
	var hy := 78.; btn("改键位", S().x - 360, 128, func(): Pages.keys(self, bk), 200, 46, 22)
	for q in [[" ".join(["up", "left", "down", "right"].map(kn)), "走路"], ["鼠标", "瞄准"], ["左键", "开枪，挥打，补一脚"], ["右键", "捡起来，扔出去"], [kn("dash"), "冲撞"], [kn("slow"), "高速摄影，放慢时间"], [kn("look") + " 或中键", "往远处看"], [kn("restart"), "马上重来"], [kn("tool"), "随身道具，只在夜班用"], [kn("pause"), "暂停"]]:
		put(Kit.label(q[0], 23, Kit.RED), 32, hy, c); put(Kit.label(q[1], 23, Kit.INK), 190, hy, c); hy += 39
	put(Kit.para("也可以用手柄：左摇杆走路，右摇杆瞄准，右扳机开火，左扳机放慢时间，A 冲撞，X 捡东西和扔东西，Y 重来，B 用随身道具。", 20, Kit.INK, 560), 32, hy + 14, c)
	btn("返回", 70, S().y - 96, bk, 200).grab_focus.call_deferred()
func kn(a: String) -> String: var e: InputEventKey = InputMap.action_get_events(a)[0]; return OS.get_keycode_string(e.physical_keycode).replace("Space", "空格").replace("Escape", "Esc")
func credits():
	page(); remake = credits; bg(); head_title("素材与致谢"); snd.music("credits"); var sc := ScrollContainer.new(); sc.size = Vector2(S().x - 160, S().y - 290); put(sc, 80, 150); var p := Kit.para(FileAccess.get_file_as_string("res://CREDITS.txt"), 20, Kit.PAPER, S().x - 220); sc.add_child(p); btn("返回", 70, S().y - 96, title, 200).grab_focus.call_deferred()
# ---------- 对话 ----------
func _portrait(w: float, h: float) -> Control:
	var c := Kit.Card.new(w, h, Color("ff7f2a"), -1.5); c.dots = Color("ffcb1f"); var svc := SubViewportContainer.new(); svc.stretch = true; svc.size = Vector2(w, h); svc.mouse_filter = 2; c.add_child(svc); spk = SubViewport.new(); spk.transparent_bg = true; spk.own_world_3d = true; spk.msaa_3d = Viewport.MSAA_4X; svc.add_child(spk)
	var cam := Camera3D.new(); cam.name = "cam"; cam.fov = 26; spk.add_child(cam); var l := DirectionalLight3D.new(); l.rotation_degrees = Vector3(-30, 150, 0); l.light_energy = 1.2; spk.add_child(l); var we := WorldEnvironment.new(); var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color(0, 0, 0, 0); e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color("8a70e0"); e.ambient_light_energy = .6; we.environment = e; spk.add_child(we)
	var q := MeshInstance3D.new(); q.mesh = QuadMesh.new(); q.extra_cull_margin = 9999; var im := ShaderMaterial.new(); im.shader = load("res://shaders/ink.gdshader"); im.set_shader_parameter("width", 3.); q.material_override = im; cam.add_child(q); q.position.z = -1; spk_who = ""; return c
func _show_who(m: String, hd := "stock"):
	if not is_instance_valid(spk) or spk_who == m + hd: return
	spk_who = m + hd; if is_instance_valid(spk_rig): spk_rig.queue_free()
	var cam: Camera3D = spk.get_node("cam")
	if m == "roxanne": spk_rig = Rig.inst("res://models/props/roxanne.glb"); spk.add_child(spk_rig); spk_rig.rotation.y = PI + .55; cam.position = Vector3(.3, 1.5, -7.6); cam.look_at(Vector3(.1, .75, 0))
	else:
		var g := Rig.new(); spk.add_child(g); g.setup(m, hd); spk_rig = g; g.pose("idle", 0, 0, -PI / 2 + .35, .01, "none", false); var hy: float = {"fender": 1.5, "paracar": 1.5, "rcbomb": .22, "turret": .62, "dog": .6}.get(m, 1.42); cam.position = Vector3(0, hy + .12, -2.75 if m != "chuck" else -3.4); cam.look_at(Vector3(0, hy - .04, 0))
func story(lines: Array, done: Callable):
	if lines.is_empty(): done.call(); return
	story_q = lines.duplicate(); story_done = done; mode = "story"; page(); Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; hud.visible = false; var s := S(); var r := ColorRect.new(); r.color = Color(Kit.INK, .62); r.size = s; menu.add_child(r)
	var pc := _portrait(360, 400); pc.name = "por"; put(pc, 90, s.y - 500); var c: Kit.Card = put(Kit.Card.new(s.x - 620, 250), 490, s.y - 350); c.name = "box"; var nm := Kit.label("", 32, Kit.RED, Kit.smile); nm.name = "nm"; put(nm, 34, 20, c); story_lab = Kit.para("", 28, Kit.INK, s.x - 700); put(story_lab, 34, 76, c)
	put(Kit.label("点一下继续，Esc 跳过", 18, Kit.PAPER, null, 6), s.x - 330, s.y - 62); _line()
func _line():
	if story_q.is_empty(): _story_end(); return
	var q = story_q.pop_front(); var w: Array = Campaign.WHO[q[0]]; menu.get_node("box/nm").text = w[0]; story_lab.text = q[1]; story_lab.visible_characters = 0; story_t = 0.; _show_who(w[1]); snd.play("paper")
func _story_end(): var f := story_done; story_q = []; clear_menu(); mode = "wait"; f.call()
# ---------- 开打 ----------
func start_level(i: int, talk := true):
	lvi = i; night = null; mine = null; hub = false; fl = int(auto.get("fl", "0")); if i != 42: Store.d.last = i
	if i == 42: hard = false
	Store.save(); tries = 0; tips_seen = {}; run = new_run(); clear_menu(); var tut := i == 42
	cut(func():
		_enter(); var pre: Array = Campaign.PRE.get(Campaign.LV[i].id, []) if not hard else []; hud.visible = true
		if st.carn: st.carn.visible = false; st.rigs[sim.pl.id].visible = false
		if talk and not pre.is_empty():
			snd.muffle(true); var go := func(): story(pre, func(): begin(true))
			if i % Campaign.N == 0 and i < 42: Pages.chapter(self, i / Campaign.N, go)
			else: go.call()
		else: begin(true))
func new_run() -> Dictionary: return {score=0, time=0., how={}, smash=0, shots=0, kills=0, total=0, best=0, base=0., f=[], w="", am=0}
func _enter():
	ft = 0
	if hub: L = Level.parse(FileAccess.get_file_as_string("res://levels/hub.txt")); th = "proving"
	elif mine != null: L = Editor.make(mine); th = mine.th
	else: L = Campaign.load_level(lvi, fl, hard); th = Campaign.CH[Campaign.chap(lvi)].id
	scene(false); _build(); spawn_(); snd.music(_song(), 1.)
func _build():
	st.build(L, th); if L.meta.has("pad"): st.add_pad(L.exit_p, L.meta.pad)
	if L.tape_p != Vector2.ZERO and night == null and mine == null and not Store.d.tapes.has(Campaign.LV[lvi].id): st.add_tape(L.tape_p)
	st.set_dark(L.meta.has("dark") or (night != null and night.mods.has("c_dark")))
func _song() -> String:
	if night != null: return Campaign.CH[Campaign.CH.find_custom(func(q): return q.id == th)].boss if L.meta.has("boss") else ["night", "night2", "night3", "night4", "night5", "night6", "night7", "night8"][(night.n / 2 + int(night.sd)) % 8]
	if hub: return "hub"
	if mine != null: return "ch%db" % (Campaign.CH.find_custom(func(q): return q.id == th) + 1)
	var c: Dictionary = Campaign.CH[Campaign.chap(lvi)]
	if L.meta.has("boss") or not L.waves.is_empty(): return c.boss if L.meta.get("boss", "") != "zero" else "zero"
	if L.meta.has("drive"): return "drive"
	return c.music[(lvi % Campaign.N + fl) % c.music.size()]
func spawn_():
	seed_ = (int(Time.get_ticks_usec()) % 99991 if not auto.has("seed") else int(auto.seed)) + tries; var m := {}
	if night != null: m = night.mods.duplicate(); m._react = maxf(.55, 1. - night.n * .02); m._coin = int(night.coin); m._deep = maxi(0, night.n - 10); m._bhp = 1. + .12 * maxi(0, night.n / 5 - 1) + .3 * int(int(night.get("asc", 0)) >= 4) + .03 * mini(_modn(), 30)
	else:
		m = Campaign.ease(lvi if mine == null else -1, hard, int(Store.d.set.diff))
	if night != null: for i in [3, 8]: if int(night.get("asc", 0)) >= i: m["_a%d" % i] = 1
	if night != null and night.get("pocket") is Array: m._pk = night.pocket
	if night == null and run.get("w", "") != "": m.start_w = run.w; m.start_am = run.am
	if night == null and mine == null and int(Store.d.set.diff) == 0: m.airbag = 1 + int(ft >= 4) + int(ft >= 8)
	if night != null: Campaign.easy(m, int(Store.d.set.diff))
	if int(Store.d.set.get("assist", 0)) > 0: m.homing = int(m.get("homing", 0)) + int(Store.d.set.assist)
	if auto.has("w"): m.start_w = auto.w
	rp = {seed=seed_, head=String(Store.d.head) if night == null else String(night.head), mods=m.duplicate()}; sim = Sim.new(L, seed_, rp.head, m); if auto.has("god") or hub: sim.god = true
	rec = []; st.reset(sim); hud.sim = sim; st.focus = null
func begin(first := false):
	clear_menu(); mode = "play"; hud.visible = true; snd.muffle(false); snd.want_pit = 1.; paused = false; press_dash = false; press_alt = false; press_fire = false; press_tool = false; died = 0.; Input.mouse_mode = Input.MOUSE_MODE_HIDDEN; talk_t = 0.
	var fs := Campaign.floors(lvi); var ti: String = "" if hub else (("夜班  第 %d 层" % night.n) if night != null else (mine.cn if mine != null else Campaign.LV[lvi].cn + ("  %d 层" % (fl + 1) if fs > 1 else "")))
	hud.key = kn("tool"); hud.start(ti if first else ""); hud.note = "" if hub else ("第 %d 层   本班 %d 分" % [night.n, night.score] if night != null else ("%d / %d 层" % [fl + 1, fs] if fs > 1 and mine == null else "")); hud.base = 0 if night != null else int(run.score)
	hud.hold = "全清了，回车上去" if not L.meta.has("pad") and not L.car.is_empty() else ("全清了，上楼梯" if L.meta.get("pad", "") == "stairs" else "全清了，去电梯"); hud.count = not hub
	if first and not L.car.is_empty(): st.start_intro(); hold_t = .5
	Store.save()
func retry():
	tries += 1; ft += 1; spawn_(); begin(false); snd.play("ui_ok")
	if night == null and mine == null and not hub and int(Store.d.set.diff) == 0 and ft in [4, 8]: hud.tip = "罗克珊又往你胸口塞了一个气囊，这一层可以多挨一枪。"; hud.tip_t = 4.
func inp() -> Array:
	var mv := Input.get_vector("left", "right", "up", "down"); var js := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)); if js.length() > .35: pad = true; pad_aim = js
	var am := st.mouse_world(mpos)
	if pad: am = sim.pl.pos + pad_aim * 6.; mpos = st.cam.unproject_position(Vector3(am.x, 1, am.y))
	var b := 0; if Input.is_action_pressed("fire") or press_fire: b |= 1
	if press_alt or Input.is_action_pressed("alt"): b |= 2
	if press_dash or Input.is_action_pressed("dash"): b |= 4
	if Input.is_action_pressed("slow"): b |= 8
	if press_tool or Input.is_action_pressed("tool"): b |= 16
	press_alt = false; press_dash = false; press_fire = false; press_tool = false; return [mv, am, b]
func _input(e):
	if is_instance_valid(menu) and esc.is_valid() and (e.is_action_pressed("pause") or e.is_action_pressed("ui_cancel")): get_viewport().set_input_as_handled(); snd.play("ui_ok"); esc.call(); return
	if e is InputEventMouseMotion: mpos = e.position; pad = false
	if e is InputEventMouseButton: mpos = e.position
	if mode == "play" and not paused:
		if e.is_action_pressed("dash"): press_dash = true
		if e.is_action_pressed("alt"): press_alt = true
		if e.is_action_pressed("fire"): press_fire = true
		if e.is_action_pressed("tool"): press_tool = true
		if hub and e.is_action_pressed("alt") and _spot() != null: press_alt = false; get_viewport().set_input_as_handled(); snd.play("ui_ok"); _spot().f.call(); return
		if e.is_action_pressed("restart") and night == null and not hub: retry()
		elif e.is_action_pressed("pause"): pause(); get_viewport().set_input_as_handled()
		elif sim.over and died > .3 and (e.is_action_pressed("fire") or e.is_action_pressed("dash")): if night == null: retry()
	elif mode == "story":
		if e.is_action_pressed("pause"): get_viewport().set_input_as_handled(); _story_end()
		elif e.is_action_pressed("fire") or e.is_action_pressed("dash") or e.is_action_pressed("ui_accept"):
			get_viewport().set_input_as_handled(); if story_lab.visible_characters >= 0 and story_lab.visible_characters < story_lab.text.length(): story_lab.visible_characters = -1
			else: _line()
	elif mode == "replay":
		if e.is_action_pressed("pause") or e.is_action_pressed("fire") or e.is_action_pressed("dash"): get_viewport().set_input_as_handled(); _replay_end()
	elif paused and e.is_action_pressed("pause"): get_viewport().set_input_as_handled(); resume()
func _notification(w): if w == NOTIFICATION_APPLICATION_FOCUS_OUT and mode == "play" and not paused and not auto.has("win"): pause()
func pause():
	if hub: cut(title); return
	paused = true; hud.visible = false; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; snd.muffle(true); page(); remake = pause; bg(); var s := S(); head_title("暂停", "%s   第 %d 次尝试" % [Campaign.LV[lvi].cn if mine == null else mine.cn, tries + 1] if night == null else "夜班第 %d 层" % night.n); btn("继续", 90, 200, resume, 340).grab_focus.call_deferred(); var list := [["重来这一层", func(): paused = false; retry()], ["从第一层重来", func(): paused = false; start_level(lvi, false)], ["换脑袋再来", func(): heads(pause, func(): paused = false; retry())], ["设置", func(): settings(pause)], ["回车库", func(): cut(go_hub)], ["回到标题", func(): cut(title)]]
	if mine != null: list = [["重来一次", func(): paused = false; retry()], ["回去改图", func(): paused = false; Editor.open(self, mine)], ["设置", func(): settings(pause)], ["回到标题", func(): cut(title)]]
	if night != null: list = [["看看身上的改装", func(): Pages.build(self, pause)], ["设置", func(): settings(pause)], ["交班，结算", func(): paused = false; night_end()], ["先下线，回头接着上", func(): cut(title)]]
	for i in list.size(): btn(list[i][0], 84 - i * 6, 274 + i * 74, list[i][1], 340)
	if night != null: _mod_list(s.x - 520, 200)
func resume(): paused = false; hud.visible = true; clear_menu(); Input.mouse_mode = Input.MOUSE_MODE_HIDDEN; snd.muffle(sim.clear or sim.over); press_fire = false
func _physics_process(_d):
	if mode == "play" and not paused:
		if hold_t > 0.: hold_t -= Defs.DT; return
		var q: Array
		if auto.has("bot"): if not tv.has("b") or tv.b.s != sim: tv.b = Bot.new(sim, float(auto.get("react", ".2")))
		if auto.has("bot"): q = tv.b.think()
		else: q = inp()
		if sim.clear and auto.has("bot"): q = [(L.exit_p - sim.pl.pos).normalized(), sim.pl.pos + Vector2.RIGHT, 0]; var pa := sim.path_to(sim.pl.pos, L.exit_p); if pa.size() > 0: q[0] = (pa[0] - sim.pl.pos).normalized()
		rec.append(q); _step(q)
		if sim.over: died += Defs.DT; if night != null and died > 1.5: night_end()
		if sim.clear and sim.pl.alive and sim.time - sim.clear_t > .5 and sim.pl.pos.distance_to(L.exit_p) < (1.25 if not L.meta.has("drive") else 2.2) and not hub: won()
		if hub: _hub_tick()
		elif st.tapen != null and is_instance_valid(st.tapen) and sim.pl.alive and sim.pl.pos.distance_to(L.tape_p) < .9: _tape()
	elif mode == "replay" and not paused:
		if rp.i < rp.q.rec.size(): _step(rp.q.rec[rp.i]); rp.i += 1
		if rp.i >= rp.q.rec.size(): _replay_end(false)
func _step(q):
	st.aim = q[1]; sim.tick(q[0], q[1], q[2])
	for e in sim.ev:
		st.on(e); hud.on(e)
		if mode == "play":
			if e[0] == "die": Store.d.deaths += 1; snd.muffle(true); hud.quip = _why()
			elif e[0] == "kill":
				Store.d.kills += 1; Store.add("how", e[5]); Store.add("enem", e[2]); if e[5] in ["shot", "melee", "finish", "pin", "throw", "fire"] and sim.pl.wid != "fists": Store.add("weap", sim.pl.wid)
			elif e[0] == "thunk" and sim.pl.wid == "fish": Store.add("weap", "fish")
			elif e[0] == "take" and not Store.d.weap.has(e[1]): Store.d.weap[e[1]] = 0
			elif e[0] == "clear": snd.muffle(true); hud.title_t = 0.
	if mode == "play" and not sim.over: for i in L.tips.size(): if not tips_seen.has(i) and sim.pl.pos.distance_to(L.tips[i].p) < L.tips[i].r: tips_seen[i] = true; hud.tip = L.tips[i].s; hud.tip_t = 4.5 + L.tips[i].s.length() * .06
	if mode == "play" and L.meta.has("tut"): for q2 in L.tips: if sim.pl.pos.distance_to(q2.p) < q2.r: hud.tip = q2.s; hud.tip_t = .6
# 散架以后说清楚是谁打的、怎么对付；连着输就提醒可以调难度
func _why() -> String:
	if night == null and mine == null and not hub and tries > 0 and tries % 8 == 7 and int(Store.d.set.diff) > 0: return "这一层有点难的话，可以按 Esc 去设置里把难度调低一档。"
	var k: String = sim.killer; if k == "boom": return "被爆炸波及了。红圈和红桶旁边别停。"
	if k == "fire": return "踩到火了。等它烧完，或者冲撞过去。"
	if tries < 6 and Defs.E.has(k): return "%s打的。%s" % [Defs.E[k].cn, Meta.WHO.get(k, "")]
	return hud.QUIPS[randi() % hud.QUIPS.size()]
func _process(d):
	t += d
	if st.get_parent() and sim != null:
		var fr := Engine.get_physics_interpolation_fraction(); st.look = lerpf(st.look, 1. if mode == "play" and Input.is_action_pressed("look") else 0., 1. - exp(-d * 12.)); if mode == "play" and not paused and not auto.has("bot"): st.aim = st.mouse_world(mpos) if not pad else sim.pl.pos + pad_aim * 6.
		if not paused: st.frame(d, fr)
		hud.m = mpos if not auto.has("bot") else st.cam.unproject_position(Vector3(st.aim.x, 1, st.aim.y)); hud.boss_name = Boss.D[sim.boss.id].cn if sim.boss != null else ""; hud.boss_hp = sim.boss.frac() if sim.boss != null else 0.
		snd.ear.position = Vector3(sim.pl.pos.x, 5, sim.pl.pos.y); snd.want_pit = .74 if sim.slow and mode != "result" else (.42 if sim.over and mode == "play" else 1.)
		snd.want_heat = 3.
		if mode == "play" and not hub and sim.boss == null and sim.wave_q.is_empty():
			var hot := 0.
			for a in sim.actors: if a.team == 1 and a.alive: hot = maxf(hot, 2. if a.see else (1. if a.st in ["chase", "check", "search", "fight"] else 0.))
			if sim.combo > 0: hot = maxf(hot, 2.)
			if sim.combo >= 5: hot = 3.
			snd.want_heat = hot
		snd.engine(sim.pl.vel.length() if mode == "play" and not paused and L.meta.has("drive") and sim.pl.alive else -1.)
		var m: ShaderMaterial = ov.material; tv.s = lerpf(tv.get("s", 0.), 1. if sim.slow else 0., 1. - exp(-d * 12.)); tv.d = lerpf(tv.get("d", 0.), 1. if sim.over and mode == "play" else 0., 1. - exp(-d * 9.)); m.set_shader_parameter("slow", tv.s); m.set_shader_parameter("dead", tv.d); m.set_shader_parameter("hit", clampf(sim.stop * 12., 0., 1.)); m.set_shader_parameter("vhs", 1. if mode == "replay" else 0.)
	if mode == "story" and is_instance_valid(story_lab):
		story_t += d; if story_lab.visible_characters >= 0: story_lab.visible_characters = mini(story_lab.text.length(), int(story_t * 34.)); if int(story_t * 34.) % 3 == 0 and story_lab.visible_characters < story_lab.text.length(): snd.play("tick", null, .5, .8 if spk_who.begins_with("roxanne") else 1.2)
		if is_instance_valid(spk_rig) and spk_rig is Rig: spk_rig.pose("idle", 0, 0, -PI / 2 + .35, d, "none", false)
		elif is_instance_valid(spk_rig): spk_rig.position.y = .02 * sin(t * 22.) * (1. if story_lab.visible_characters >= 0 and story_lab.visible_characters < story_lab.text.length() else .2)
	elif is_instance_valid(spk_rig) and spk_rig is Rig: spk_rig.pose("idle", 0, 0, -PI / 2 + sin(t * .8) * .7, d, "none", false)
# ---------- 结算 ----------
func par_time() -> float: return (float(Campaign.LV[lvi].par) * (1. + .75 * (Campaign.floors(lvi) - 1)) if mine == null else 90.) if night == null else 60.
func _agg():
	var n := float(maxi(sim.total, 1)); run.score += sim.score; run.time += sim.time; run.smash += sim.smash; run.shots += sim.shots; run.kills += sim.kills; run.total += sim.total; run.best = maxi(run.best, sim.best)
	run.base += 6200. if L.meta.has("boss") else n * 190. + pow(n * .42, 2.) * 60. + 2600. * (1. if run.f.is_empty() else .55)
	for k in sim.how: run.how[k] = int(run.how.get(k, 0)) + int(sim.how[k])
	Store.d.time = float(Store.d.time) + sim.time
func result() -> Dictionary:
	var tm: float = run.time; var tb := int(maxf(0., par_time() * 1.5 - tm) * 45.); var vb: int = run.how.size() * 250; var sb: int = run.smash * 60; var tot: int = run.score + tb + vb + sb; var k: float = tot / maxf(run.base, 1.)
	var g := "S" if k >= 2.2 else ("A" if k >= 1.5 else ("B" if k >= .95 else ("C" if k >= .55 else "D"))); return {time=tm, tb=tb, vb=vb, sb=sb, tot=tot, g=g, k=k, st=(1 if tries == 0 else 0) | (2 if run.shots == 0 else 0) | (4 if tm <= par_time() else 0)}
func _tape():
	var id: String = Campaign.LV[lvi].id; st.tapen.queue_free(); st.tapen = null; L.tape_p = Vector2.ZERO; Store.d.tapes[id] = true; Store.save(); snd.play("unlock"); st.pop("TAPE!", sim.pl.pos, Color("ff5fa2"), 1.6, 2.2); hud.tip = "找到一盘录像带，回头去资料室看。已经有 %d 盘。" % Store.d.tapes.size(); hud.tip_t = 5.; got += Meta.check()
func won():
	if night != null: night_next(); return
	rp.rec = rec; rp.L = L; _agg(); run.f.append(rp)
	if mine == null and fl + 1 < Campaign.floors(lvi):
		var p := sim.pl; run.w = p.wid if p.wid != "fists" and not L.meta.has("drive") else ""; run.am = p.ammo; fl += 1; mode = "wait"; snd.play("paper"); tips_seen = {}; var d := tries
		cut(func():
			_enter(); tries = d; var mid: Array = Campaign.MID.get(Campaign.LV[lvi].id + ["", "b", "c", "d"][fl], []) if not hard and not auto.has("nostory") else []
			if mid.is_empty(): begin(true)
			else: snd.muffle(true); story(mid, func(): begin(true)))
		return
	mode = "result"; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; hud.visible = false; var r := result(); if mine != null: got += Meta.check({ev="mine", run=run, r=r}); _report(r, null, []); return
	var id: String = Campaign.LV[lvi].id; var book: Dictionary = Store.d.lvh if hard else Store.d.lv; var old = book.get(id); var p0 := Store.points(); var bestg: String = r.g if old == null or Store.GV[r.g] > Store.GV[old.g] else old.g; var c70 := Store.ch7()
	if lvi != 42:
		book[id] = {g=bestg, s=maxi(r.tot, int(old.s) if old else 0), t=minf(r.time, float(old.t) if old else 9999.), st=r.st | (int(old.st) if old else 0)}
		if lvi + 1 < 36 or (lvi >= 36 and lvi + 1 < 42): Store.d.last = lvi + 1
	Store.save(); got += Meta.check({ev="level", id=id, r=r, run=run, fl=Campaign.floors(lvi), par=par_time()}); var news := []; for h in Defs.HEADS: if not h.has("tape") and h.need > p0 and h.need <= Store.points(): news.append(h)
	var post: Array = Campaign.POST.get(id, []) if not hard else []
	if Store.ch7() and not c70: post = post + [["r", "对了，录像带里说的那个老厂，我查到地址了，离这儿不远。你要是想去看看，我们随时可以走。"]]
	if not post.is_empty() and not auto.has("nostory"): story(post, func(): _report(r, old, news))
	else: _report(r, old, news)
func _report(r: Dictionary, old, news: Array):
	mode = "result"; page(); var s := S(); var bgx := ColorRect.new(); bgx.color = Color(Kit.INK, .6); bgx.size = s; menu.add_child(bgx); hud.visible = false; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; var nm: String = "%s  %s" % [Campaign.LV[lvi].id, Campaign.LV[lvi].cn] if mine == null else mine.cn
	var c: Kit.Card = put(Kit.Card.new(760, 640, Kit.PAPER, -1.2), 90, 96); snd.play("paper"); put(Kit.label("PARAGON MOTORS  CRASH TEST REPORT", 25, Kit.INK, Kit.bang), 40, 26, c); put(Kit.label(nm + ("  加急" if hard else ""), 44, Kit.RED, Kit.smile), 40, 60, c)
	var y := 136.; var rows := [["现场得分", run.score], ["时间奖励", r.tb], ["花样奖励", r.vb], ["破坏奖励", r.sb], ["合计", r.tot]]
	for q in rows: var a := Kit.label(q[0], 27, Kit.INK, Kit.smile); put(a, 44, y, c); var b := Kit.label(str(q[1]), 34 if q[0] != "合计" else 46, Kit.INK if q[0] != "合计" else Kit.RED, Kit.bang); put(b, 420, y - 4 - (8 if q[0] == "合计" else 0), c); y += 46
	y += 8; put(Kit.label("用时 %s    最长连击 %d    散架 %d 次" % [_t(r.time), run.best, tries], 21, Kit.INK), 44, y, c); y += 40; var hs := []
	for k in run.how: hs.append("%s %d" % [Pages.HOW.get(k, k), run.how[k]])
	put(Kit.para("　".join(hs), 19, Kit.INK, 680), 44, y, c); y += 100; var ss := ["一次没散架", "一枪没开", "%d 秒以内过关" % int(par_time())]
	for i in 3: put(Kit.label(("★ " if r.st & (1 << i) else "☆ ") + ss[i], 23, Kit.RED if r.st & (1 << i) else Kit.DIM, Kit.smile), 44 + i * 215, y, c)
	var tw := create_tween(); tw.tween_interval(.45); tw.tween_callback(func(): if is_instance_valid(c): put(Kit.Stamp.new(r.g, Kit.grade_col(r.g), 1.25), 520, 120, c); snd.play("stamp"); st.shake(.4))
	if old and r.tot > int(old.s): put(Kit.label("新纪录", 28, Kit.PINK, Kit.smile), 560, 372, c)
	var x := s.x - 520.; var end: bool = lvi in [35, 41] and mine == null; var b0: Kit.Btn
	if mine != null: b0 = btn("回去改图", x, 170, func(): Editor.open(self, mine), 400, 72, 34)
	elif lvi == 42: b0 = btn("开始第一章", x, 170, func(): start_level(0), 400, 72, 34)
	else: b0 = btn("下一关" if not end else "看片尾", x, 170, func(): (start_level(lvi + 1, not hard) if not end and (lvi + 1 < 36 or lvi >= 36) else cut(ending)), 400, 72, 34)
	b0.fill = Kit.YEL; b0.hot = Kit.PINK; b0.grab_focus.call_deferred()
	btn("再打一遍", x - 8, 256, func(): (start_level(lvi, false) if mine == null else play_mine(mine)), 400); btn("看回放", x - 16, 326, replay, 400); btn("换脑袋", x - 24, 396, func(): heads(func(): _report(r, null, [])), 400); btn("回车库", x - 32, 466, func(): cut(go_hub), 400); btn("选关", x - 40, 536, func(): cut(func(): scene(true); snd.music("title"); snd.muffle(false); mode = "title"; levels()), 400)
	var ny := 612.
	for h in news.slice(0, 2): var k: Kit.Card = put(Kit.Card.new(440, 86, Kit.CYAN, 1.4), x - 30, ny); put(Kit.label("新脑袋：" + h.cn, 26, Kit.INK, Kit.smile), 20, 6, k); put(Kit.label(h.d, 15, Kit.INK), 20, 48, k); ny += 98
	Pages.toast(self); if not news.is_empty(): snd.play("unlock")
func play_mine(d: Dictionary):
	mine = d; night = null; hub = false; hard = false; fl = 0; tries = 0; run = new_run(); tips_seen = {}; clear_menu(); cut(func(): _enter(); begin(true))
static func _t(x: float) -> String: return "%d 分 %02d 秒" % [int(x) / 60, int(x) % 60] if x >= 60 else "%.1f 秒" % x
func replay():
	mode = "replay"; clear_menu(); hud.visible = false; rp.keep = [sim, tries, L]; _rp_floor(0); snd.muffle(false); page(); var l := Kit.label("REPLAY", 54, Kit.RED, Kit.bang, 14); put(l, 60, 40); put(Kit.label("高速摄影机记录，点一下返回", 20, Kit.PAPER, null, 6), 62, 106); var tw := l.create_tween().set_loops(); tw.tween_property(l, "modulate:a", .2, .5); tw.tween_property(l, "modulate:a", 1., .5)
func _rp_floor(k: int):
	var q: Dictionary = run.f[k]; rp.k = k; rp.q = q; if L != q.L: L = q.L; _build()
	sim = Sim.new(L, q.seed, q.head, q.mods.duplicate()); sim.god = auto.has("god"); st.reset(sim); hud.sim = sim; rp.i = 0
func _replay_end(skip := true):
	if auto.has("bot") or auto.has("win"): print("replay floor ", rp.k, " clear: ", sim.clear, " ", rp.i, "/", rp.q.rec.size())
	if not skip and rp.k + 1 < run.f.size(): _rp_floor(rp.k + 1); return
	sim = rp.keep[0]; hud.sim = sim; st.sim = sim; snd.muffle(true); if L != rp.keep[2]: L = rp.keep[2]; _build(); st.reset(sim)
	_report(result(), null, [])
func ending():
	page(); scene(true); mode = "title"; var tru := lvi == 41; snd.music("ending" if tru else "credits"); snd.muffle(false); var s := S(); var c: Kit.Card = put(Kit.Card.new(720, 380, Kit.PAPER, -2.), 110, s.y - 500)
	put(Kit.label("第一千次试验" if not tru else "停止试验", 50, Kit.RED, Kit.smile), 40, 26, c); put(Kit.para("结果：没有撞墙。\n\n召回通知寄出四万份，只有一封没有回信。那封信的地址写错了，罗克珊说她正好顺路，可以当面送过去。" if not tru else "零号在后座坐得笔直，一路上都抓着安全带不放。车开出去很远以后，他才小声问了一句，试验什么时候开始。\n\n登特替他把车窗摇了下来，风一下子灌进来，零号就忘了再问。", 26, Kit.INK, 640), 42, 110, c)
	put(Kit.Stamp.new("OK", Kit.grade_col("C"), 1.), 540, 20, c); var b := btn("去资料室" if tru else "夜班还缺人", s.x - 480, s.y - 220, func(): title(); if tru: Pages.codex(self, title, 1) else: night_page(), 380, 68, 32); b.fill = Kit.YEL; b.grab_focus.call_deferred(); btn("回到标题", s.x - 490, s.y - 134, title, 380); Pages.toast(self)
# ---------- 车库 ----------
func go_hub():
	hub = true; night = null; mine = null; hard = false; fl = 0; tries = 0; run = new_run(); tips_seen = {}; _enter(); hub_spots = [{p=L.entries[0], n="选关", f=func(): cut(func(): scene(true); mode = "title"; hub = false; levels())}, {p=L.entries[1], n="换脑袋", f=func(): paused = true; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; heads(_hub_back, _hub_re)}, {p=L.entries[2], n="上夜班", f=func(): cut(func(): scene(true); mode = "title"; hub = false; night_page())}, {p=L.entries[3], n="看录像带和图鉴", f=func(): paused = true; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; Pages.codex(self, _hub_back)}, {p=L.entries[4], n="画关卡", f=func(): cut(func(): scene(true); mode = "title"; hub = false; Editor.open(self))}, {p=L.entries[5], n="和罗克珊说话", f=func(): story([["r", _talk()]], func(): begin(false))}]
	if Store.d.lv.has("7-6"): var z := sim._actor("Z0", L.entries[6]); z.team = 2; z.ang = PI / 2; var g := Rig.new(); st.dyn.add_child(g); g.setup("zero"); g.position = Vector3(L.entries[6].x, 0, L.entries[6].y); g.pose("idle", 0, 0, PI / 2, .01, "none", false); sim.actors.erase(z)
	begin(false); Input.mouse_mode = Input.MOUSE_MODE_HIDDEN; Pages.toast(self)
func _talk() -> String:
	var k := 0; for c in 7: if Store.d.lv.has("%d-6" % (c + 1)): k = c + 1
	quips += 1; return Meta.TALK[k] if quips % 2 else "带子你要是还没找齐，就多往角落里看看，每一关都有一盘，放的地方一般离门口挺远的。"
func _hub_back(): clear_menu(); esc = Callable(); paused = false; mode = "play"; hud.visible = true; Input.mouse_mode = Input.MOUSE_MODE_HIDDEN
func _hub_re(): var p := sim.pl.pos; spawn_(); sim.pl.pos = p; sim.pl.pp = p; _hub_back()
func _spot():
	for q in hub_spots: if q.p.distance_to(sim.pl.pos) < 1.5: return q
	return null
func _hub_tick():
	var q = _spot(); hud.tip = "右键：" + q.n if q != null else "走到柜子、电视或者门口旁边按右键就能用，中间的靶场随便打。"; hud.tip_t = .5
	var n := 0; for a in sim.actors: if a.alive and a.team == 1: n += 1
	if n == 0 and sim.tick_n % 240 == 0: for q2 in L.spawns: var a := sim.spawn(q2.t, q2.p, q2.ang, "idle"); a.wid = "fists"; st.on(["enter", q2.p])
# ---------- 夜班 ----------
func night_page():
	page(); remake = night_page; bg(); head_title("夜班", "每一层的布局都是随机的。清空一层以后可以挑一件改装，再选下一层去哪里，散架就算下班。"); var s := S(); var today := Time.get_date_string_from_system()
	var c: Kit.Card = put(Kit.Card.new(560, 400, Kit.PAPER, -1.), 90, 180); put(Kit.label("今晚的排班", 36, Kit.RED, Kit.smile), 32, 22, c); var hist := "最远到过第 %d 层，最高 %d 分，一共上过 %d 个夜班。" % [Store.d.night.floors, Store.d.night.best, Store.d.night.runs] if Store.d.night.runs > 0 else "你还没有上过夜班。"; put(Kit.para(hist + "\n\n每清三层，总评加一分。每隔五层会遇到一位熟人。\n\n戴的脑袋：" + Defs.head(Store.d.head).cn, 23, Kit.INK, 490), 32, 84, c)
	var b: Kit.Btn; var by := 200.
	if Store.d.get("nrun") != null:
		b = btn("接着上班", 740, by, night_resume, 420, 84, 34); b.sub = "上次停在第 %d 层，已有 %d 分" % [int(Store.d.nrun.n) + 1, int(Store.d.nrun.score)]; b.fill = Kit.YEL; b.hot = Kit.PINK; by += 104
	var nb := btn("上班" if b == null else "重新上班", 740 - (by - 200) * .08, by, func(): Pages.gear(self, randi() % 1000000, ""), 420, 76, 34); by += 96
	if b == null: b = nb; b.fill = Kit.YEL; b.hot = Kit.PINK
	b.grab_focus.call_deferred(); var dl := btn("今日测试", 740 - (by - 200) * .08, by, func(): Pages.gear(self, hash(today) % 1000000, today), 420, 84, 30); by += 104
	dl.sub = "全天都是同一套图。今天最好 %d 分" % int(Store.d.daily.get(today, 0))
	btn("换脑袋", 740 - (by - 200) * .08, by, func(): heads(night_page), 420); var gb := btn("改装手册", 1194, 408, func(): Pages.book(self, night_page), 330, 84, 30); gb.sub = "装过 %d 件，一共 %d 件" % [Store.d.mseen.size(), Night.P.size() + Night.SETS.size() + Night.WILD.size()]; var hb := btn("值班记录", 1186, 512, func(): Pages.logs(self), 330, 84, 30); hb.sub = "每一晚装了什么，都记在这里" if Store.d.nlog.size() > 0 else "还没有记录"; btn("返回", 70, s.y - 96, title, 200)
	var cb := btn("夜班挑战", 1210, 200, func(): Pages.chals(self), 330, 84, 30); cb.sub = "八份额外条款，完成了 %d 份" % Store.d.chal.size(); var lb := btn("储物柜", 1202, 304, func(): Pages.locker(self), 330, 84, 30); lb.sub = "工资 %d 块" % int(Store.d.wage)
func night_start(sd: int, day: String, ch := "", gear := [], asc := 0):
	var pk: Dictionary = Store.d.perks; night = {n=0, sd=sd, day=day, ch=ch, mods={}, score=0, head=Store.d.head, kills=0, time=0., b0=int(Store.d.night.best), coin=40 if pk.has("p_coin") else 0, re=3 if pk.has("p_reroll") else 0, gun="", kind="", sets=0, asc=asc, pocket=null}
	for g in gear: if g != "": night.mods[g] = 1
	if auto.has("mods"): for q in String(auto.mods).split("+"): night.mods[q] = int(night.mods.get(q, 0)) + 1
	if pk.has("p_gun"): night.mods.start_w = "pistol"
	for q in Night.CHAL: if q[0] == ch: for k in q[3]: night.mods[k] = q[3][k]
	Store.d.night.runs += 1; Store.save(); clear_menu()
	var go := func(): cut(night_floor)
	if night.mods.has("b_std"): var g0 := go; go = func(): Pages.pick(self, "原厂身子的好处", "开工之前先挑一件。", false, g0, 3)
	if pk.has("p_one"): var g1 := go; go = func(): Pages.pick(self, "入职礼包", "先挑一件，再去第一层。", false, g1)
	if night.mods.has("b_std") or pk.has("p_one"): scene(true); mode = "pick"
	go.call()
func night_resume():
	var q: Dictionary = Store.d.nrun; night = {n=int(q.n), sd=int(q.sd), day=String(q.day), ch=String(q.get("ch", "")), mods={}, score=int(q.score), head=String(q.head), kills=int(q.kills), time=float(q.time), b0=int(q.b0), coin=int(q.get("coin", 0)), re=int(q.get("re", 0)), gun=String(q.get("gun", "")), kind=String(q.get("kind", "")), sets=int(q.get("sets", 0)), asc=int(q.get("asc", 0)), pocket=q.get("pocket")}
	for k in q.mods: night.mods[k] = q.mods[k] if q.mods[k] is String or q.mods[k] is bool else int(q.mods[k])
	clear_menu(); cut(night_floor)
const BOSSLV := [5, 11, 17, 23, 29, 35, 41]
# 这一层是不是头目
func bossf(n: int) -> bool: return night.ch == "boss" or n % (4 if int(night.get("asc", 0)) >= 10 else 5) == 0
func night_floor():
	Store.d.nrun = night.duplicate(true); Store.save(); hub = false; mine = null
	night.n += 1; tries = 0; tips_seen = {}; run = new_run(); var k: String = night.kind
	var asc := int(night.get("asc", 0)); var nm: Dictionary = night.mods
	if bossf(night.n):
		var o: int = night.n - 1 if night.ch == "boss" else night.n / (4 if asc >= 10 else 5) - 1; var bi: int = BOSSLV[o % 7]; L = Campaign.load_level(bi, Campaign.floors(bi) - 1); L.tips = []; L.tape_p = Vector2.ZERO; L.meta.erase("pad"); th = Campaign.CH[bi / Campaign.N].id; if L.car.is_empty(): L.meta["pad"] = "stairs"
	else: var g := Gen.floor_(night.n + int(k == "elite") * 2, night.sd + night.n, 1. + .35 * int(nm.get("c_more", 0)) + .1 * int(asc >= 1) + .2 * int(asc >= 9) + .4 * int(nm.get("wild_crowd", 0))); L = g[0]; th = g[1]; L.meta["pad"] = "stairs"; L.exit_p = Campaign._far(L, [])
	if asc >= 2: L.items = L.items.slice(0, maxi(1, L.items.size() / 2))
	if k == "elite" or (asc >= 5 and night.n >= 3): L.meta["elite"] = "1"
	if k == "dark": L.meta["dark"] = "1"
	if night.gun != "" and not night.mods.has("start_w"): night.mods.start_w = String(night.gun).substr(2)
	if not nm.has("start_w"): for q in Night.SCHOOL: if nm.has(q[0]) and q[3] != "fists": nm.start_w = q[3]
	if nm.has("w_none"): nm.erase("start_w")
	scene(false); _build(); spawn_(); snd.music(_song()); begin(true)
func night_next():
	_agg(); var r := result(); var c := int((22 + mini(night.n, 12) * 2 + (24 if night.kind == "elite" else (14 if night.kind == "dark" else 0)) + (30 if bossf(night.n) else 0)) * (1. + .5 * int(night.mods.get("coin", 0))) * (2. if night.mods.has("wild_star") else 1.) * (.5 if night.mods.has("wild_debt") else 1.)); night.coin = maxi(0, night.coin - sim.spent); c += int(night.coin * .12 * int(night.mods.get("interest", 0))); night.re += int(night.mods.get("more_re", 0)); if night.mods.has("wild_star"): r.tot *= 2
	night.pocket = [sim.pocket.w, sim.pocket.am] if sim.pocket != null else null; night.score += r.tot; night.coin += c; night.kills += sim.kills; night.time += sim.time; Store.d.night.floors = maxi(int(Store.d.night.floors), night.n); Store.d.night.best = maxi(int(Store.d.night.best), night.score)
	if sim.pl.wid != "fists" and (Defs.W[sim.pl.wid].k != "gun" or sim.pl.ammo > 0): night.mods.start_w = sim.pl.wid
	else: night.mods.erase("start_w")
	if night.mods.get("p_first", false): night.mods.erase("p_first")
	if sim.mods.get("_used", false): night.mods.erase("second"); night.mods.erase("_used")
	if night.n >= 15 and night.ch == "" and int(night.get("asc", 0)) >= int(Store.d.asc) and int(Store.d.asc) < 10: Store.d.asc = int(night.asc) + 1; hud.tip = ""; got.append(["", "新的班次", "第 %d 档夜班开放了" % Store.d.asc])
	if night.ch != "" and night.n >= (7 if night.ch == "boss" else 10) and not Store.d.chal.has(night.ch): Store.d.chal[night.ch] = night.n; hud.tip = ""; snd.play("unlock")
	Store.save(); mode = "pick"; hud.visible = false; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; got += Meta.check(_ck())
	var nx := func(): Pages.route(self)
	if night.mods.has("wild_crowd"): nx = func(): Pages.pick(self, "人气爆棚", "来的人多，活儿也多，再挑一件。", false, func(): Pages.route(self), 7)
	Pages.pick(self, "第 %d 层清完了" % night.n, "这一层 %d 分，拿到 %d 枚零件币，手里一共 %d 枚。" % [r.tot, c, night.coin], night.kind == "elite" or bossf(night.n), nx)
func _ck() -> Dictionary: return {mods=_modn(), set=night.sets > 0, sets=int(night.sets), tags=Night.tags(night.mods).values().filter(func(v): return v >= 6).size(), wild=Night.WILD.filter(func(q): return night.mods.has(q[0])).size(), best=sim.best if sim != null else 0}
func _modn() -> int:
	var n := 0
	for k in night.mods: var q := Night.find(k); if not q.is_empty() and q[4] in [0, 1, 2, 4]: n += int(night.mods[k])
	return n
func _mod_list(x: float, y: float): Pages.strip(self, x, y, S().x - 140. if x < 200 else 440.)
func night_end():
	mode = "result"; var wg := int(night.n * 4 + night.score / 9000.); Store.d.wage = int(Store.d.wage) + wg; night.score += sim.score; night.kills += sim.kills; night.time += sim.time; var rec_: bool = night.score > int(night.b0); Store.d.nrun = null; Store.d.night.best = maxi(int(Store.d.night.best), night.score); if night.day != "": Store.d.daily[night.day] = maxi(int(Store.d.daily.get(night.day, 0)), night.score)
	var lg := {}; for k in night.mods: if not Night.find(k).is_empty() and Night.find(k)[4] != 3: lg[k] = int(night.mods[k])
	Store.d.nlog.push_front({n=night.n, s=night.score, t=Time.get_date_string_from_system(), m=lg, a=int(night.get("asc", 0)), c=night.ch}); Store.d.nlog = Store.d.nlog.slice(0, 20)
	Store.save(); hud.visible = false; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE; page(); snd.music("shop"); bg(); head_title("下班", "领到 %d 块工资，现在一共 %d 块，可以去储物柜买东西。" % [wg, Store.d.wage]); got += Meta.check(_ck()); var c: Kit.Card = put(Kit.Card.new(700, 460, Kit.PAPER, -1.2), 90, 170); put(Kit.label("在第 %d 层散架" % night.n if sim.over else "干到第 %d 层，自己交的班" % night.n, 40, Kit.RED, Kit.smile), 36, 26, c); var y := 110.
	for q in [["总分", str(night.score)], ["击倒", str(night.kills)], ["用时", _t(night.time)]]: put(Kit.label(q[0], 28, Kit.INK, Kit.smile), 40, y, c); put(Kit.label(q[1], 40, Kit.INK, Kit.bang if q[0] != "用时" else Kit.smile), 220, y - 6, c); y += 62
	_mod_list(100, 660); if rec_: put(Kit.label("个人最高分", 30, Kit.PINK, Kit.smile), 480, 110, c)
	var s := S(); var sd: int = night.sd; var day: String = night.day; var ch: String = night.ch; var b := btn("再上一班", s.x - 520, 200, func(): if ch == "": Pages.gear(self, randi() % 1000000 if day == "" else sd, day) else: night_start(randi() % 1000000, day, ch), 400, 72, 34); b.fill = Kit.YEL; b.grab_focus.call_deferred(); btn("储物柜", s.x - 528, 292, func(): Pages.locker(self), 400); btn("换脑袋", s.x - 536, 366, func(): heads(night_page), 400); btn("回到标题", s.x - 544, 440, func(): cut(title), 400); Pages.toast(self)
