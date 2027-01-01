class_name Hud extends CanvasLayer
## 局内界面与操作：选人、下命令、各种窗口。
var sel: Array[Actor] = []
var target: Actor   ## 点中的别人
var root: Control
var over: Overlay
var face: Face
var bar: HBoxContainer
var cards := {}
var clock_l: Label
var purse: Label
var place_l: Label
var alerts: VBoxContainer
var logbox: RichTextLabel
var log_t := 0.0   ## 多久没有新消息，久了就淡去
var info: PanelContainer
var tpanel: PanelContainer
var speeds: Array[Button] = []
var win: PanelContainer   ## 当前打开的大窗口
var win_k := ""
var dlg: PanelContainer
var tips: VBoxContainer
var place := {}   ## 正在摆放的建筑
var ghost: Node3D
var ghost_mat: StandardMaterial3D
var box_from := Vector2.INF
var box_on := false
var rdown := Vector2.INF
var rings: Array[MeshInstance3D] = []
var t := 0.0
var hover: Actor
var hover_spot := {}
var was_speed := 1.0
var toast: Label
var toast_t := 0.0
var inv_who: Person
const TIPS := {
	"开头": ["认路", "左键点人或者框选，右键点地面就会走过去。W、A、S、D 移动镜头，Q、E 转动，滚轮拉近拉远。按空格可以随时停下来想一想，停着的时候也能下命令。"],
	"出路": ["头几天怎么过", "招工处的丁把头每天要人扛货，当天给钱。底舱旅店的秦三娘知道附近的活路，也有人在店里等着入伙。点中一个人以后，右边会列出能对他做的事。"],
	"倒下": ["有人倒下了", "倒下不等于死，血流干才是。选中另一个人，右键点伤员就会过去包扎，止住血以后可以把人扛到床上。伤员躺着恢复得最快。"],
	"缺绷带": ["没有绷带了", "没有绷带时只能撕衣服勉强按住，效果差很多。白布医馆和杂货铺都有卖，织棚也能自己做。"],
	"被俘": ["被关起来了", "这不是结局。选中关着的人，可以趁看守转身时撬锁，也可以老实等刑期过去，外面的人还能去交罚金或者直接劫牢。盐政司的牢饭是管饱的。"],
	"越狱": ["出来了", "先蹲着走，离开看守的视线再跑。城里认得这张脸的人会动手，去官署交罚金可以销案。"],
	"入伙": ["多了一个人", "按 J 打开工作表，数字越小越先做，零表示不做。没有命令的时候，每个人都会照着表自己找活干。"],
	"断粮": ["没有口粮了", "饿上三天，身体就会开始垮。杂货铺和旅店都卖口粮，海蓬子也能在灶房里做成口粮。"],
	"回潮": ["要回潮了", "水会从裂谷漫上来，低处的地面会被淹，走在水里很慢。水退以后盐池的收成会翻倍。地图上能看到会被淹的范围。"],
	"通缉": ["被缉拿了", "只有看见的人才会去告发，但是一旦记了案，守卫见到就会动手。去官署交罚金，或者坐满刑期，案子都会销掉。"],
	"建造": ["找个地方落脚", "把建筑摆到地上以后，手上没事的人会自己带料去搭。卤井只能开在低处，低处有水有盐，回潮时也会被淹。房子和存货越多，惦记的人就越多。"]}

func _ready() -> void:
	layer = 5
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = Ui.make()
	add_child(root)
	face = Face.new()
	add_child(face)
	over = Overlay.new()
	over.hud = self
	over.set_anchors_preset(Control.PRESET_FULL_RECT)
	over.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(over)
	_build()
	G.logged.connect(_on_log)
	G.squad_changed.connect(_bar)
	ghost_mat = StandardMaterial3D.new()
	ghost_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	ghost_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
## 换档之前放开所有还抓着的人
func forget() -> void:
	if dlg: close_dialog()
	if win: close()
	if place: _place_end()
	sel.clear()
	target = null
	hover = null
	inv_who = null
	hover_spot = {}
	_target()
	_info()
func begin(jump := true) -> void:
	_bar()
	var u := G.us()
	if u:
		select([G.act(u[0].id)])
		if jump: G.root.cam.jump(G.act(u[0].id).position)
	logbox.clear()
	for l in G.log_lines.slice(-6): _on_log(l[1], l[2])
	tip("开头")
	get_tree().create_timer(25.0).timeout.connect(func(): tip("出路"))

## 贴边并朝屏幕里侧长
static func pin(c: Control, preset: int, gx: int, gy: int, x := 0.0, y := 0.0) -> void:
	c.set_anchors_preset(preset)
	c.grow_horizontal = gx
	c.grow_vertical = gy
	c.offset_left = x
	c.offset_right = x
	c.offset_top = y
	c.offset_bottom = y
func _build() -> void:
	for c in root.get_children():
		if c != over: c.queue_free()
	var tl := Ui.col(5)
	tl.position = Vector2(16, 12)
	root.add_child(tl)
	place_l = Ui.label("", 21, Ui.BONE, true)
	place_l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	tl.add_child(place_l)
	alerts = Ui.col(4)
	tl.add_child(alerts)
	tips = Ui.col(6)
	tl.add_child(tips)
	var tr := PanelContainer.new()
	pin(tr, Control.PRESET_TOP_RIGHT, Control.GROW_DIRECTION_BEGIN, Control.GROW_DIRECTION_END, -12, 12)
	root.add_child(tr)
	var tv := Ui.col(5)
	tr.add_child(tv)
	clock_l = Ui.label("", 17, Ui.BONE, true)
	clock_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	tv.add_child(clock_l)
	var sr := Ui.row(4)
	tv.add_child(sr)
	speeds.clear()
	for i in 4:
		var b := Ui.button(["停", "一倍", "三倍", "八倍"][i], func(): set_speed(i), ["空格", "减号调慢，等号调快", "减号调慢，等号调快", "减号调慢，等号调快"][i], 46)
		sr.add_child(b)
		speeds.append(b)
	purse = Ui.label("", 14, Ui.DIM)
	purse.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	tv.add_child(purse)
	var br := Ui.col(4)
	pin(br, Control.PRESET_BOTTOM_RIGHT, Control.GROW_DIRECTION_BEGIN, Control.GROW_DIRECTION_BEGIN, -12, -12)
	root.add_child(br)
	var g := GridContainer.new()
	g.columns = 2
	g.add_theme_constant_override("h_separation", 4)
	g.add_theme_constant_override("v_separation", 4)
	br.add_child(g)
	for b in [["工作表", "J", func(): open("工作")], ["行囊", "I", func(): open("行囊")], ["建造", "B", func(): open("建造")], ["地图", "M", func(): open("地图")], ["记事", "L", func(): open("记事")], ["势力", "K", func(): open("势力")], ["菜单", "Esc", func(): open("菜单")], ["帮助", "H", func(): open("帮助")]]:
		g.add_child(Ui.button(b[0], b[2], "快捷键 " + b[1], 74))
	bar = Ui.row(6)
	pin(bar, Control.PRESET_CENTER_BOTTOM, Control.GROW_DIRECTION_BOTH, Control.GROW_DIRECTION_BEGIN, 0, -12)
	root.add_child(bar)
	logbox = RichTextLabel.new()
	logbox.bbcode_enabled = true
	logbox.scroll_following = true
	logbox.scroll_active = false
	logbox.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	logbox.offset_left = 16
	logbox.offset_right = 16 + 400 * Ui.k()
	logbox.offset_top = -292 * Ui.k()
	logbox.offset_bottom = -292 * Ui.k()
	logbox.grow_vertical = Control.GROW_DIRECTION_BEGIN
	logbox.fit_content = true
	logbox.add_theme_stylebox_override("normal", Ui.box(Color(Ui.INK, 0.62), 8))
	logbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	logbox.add_theme_font_size_override("normal_font_size", roundi(14 * Ui.k()))
	logbox.add_theme_constant_override("outline_size", 5)
	logbox.add_theme_color_override("font_outline_color", Color(0.04, 0.04, 0.035, 0.85))
	logbox.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	logbox.add_theme_constant_override("shadow_offset_x", 1)
	logbox.add_theme_constant_override("shadow_offset_y", 1)
	root.add_child(logbox)
	info = PanelContainer.new()
	pin(info, Control.PRESET_BOTTOM_LEFT, Control.GROW_DIRECTION_END, Control.GROW_DIRECTION_BEGIN, 12, -12)
	root.add_child(info)
	info.visible = false
	tpanel = PanelContainer.new()
	pin(tpanel, Control.PRESET_CENTER_RIGHT, Control.GROW_DIRECTION_BEGIN, Control.GROW_DIRECTION_BOTH, -12, 0)
	tpanel.visible = false
	root.add_child(tpanel)
	toast = Ui.label("", 17, Ui.OCHRE)
	toast.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP)
	toast.grow_horizontal = Control.GROW_DIRECTION_BOTH
	toast.offset_top = 86
	toast.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.8))
	root.add_child(toast)
	cards.clear()
	if G.root.ready_done: _bar()
func flash(s: String) -> void:
	toast.text = s
	toast_t = 3.0
	toast.modulate.a = 1.0

# —— 日志与提示 ——
func _on_log(s: String, kind: String) -> void:
	var c: String = {"危": "e2795f", "战": "c9a27a", "财": "c9b46a", "要事": "eadfc0", "势力": "a7b0c4"}.get(kind, "cfcabd")
	logbox.append_text("[color=#%s]%s[/color]\n" % [c, s])
	while logbox.get_paragraph_count() > 6: logbox.remove_paragraph(0)
	log_t = 0.0
	if kind == "要事": G.root.fx.ui("记")
func tip(key: String) -> void:
	var seen: Dictionary = Opt.v["看过"]
	if Opt.v["提示"] < 0.5 or seen.has(key) or not TIPS.has(key): return
	seen[key] = true
	Opt.put("看过", seen)
	var pc := PanelContainer.new()
	var v := Ui.col(4)
	pc.add_child(v)
	v.add_child(Ui.label(TIPS[key][0], 16, Ui.OCHRE, true))
	v.add_child(Ui.para(TIPS[key][1], 320, 14))
	v.add_child(Ui.button("知道了", pc.queue_free))
	tips.add_child(pc)
	if tips.get_child_count() > 2: tips.get_child(0).queue_free()

# —— 队员条 ——
func _bar() -> void:
	Ui.clear(bar)
	cards.clear()
	sel = sel.filter(func(a): return is_instance_valid(a) and a.mine() and a.alive())
	var list := G.people.values().filter(func(p): return p.faction == G.US and not p.dead)
	var big := list.size() <= 7
	for p in list:
		var pc := PanelContainer.new()
		pc.custom_minimum_size = Vector2(132 if big else 104, 0) * Ui.k()
		pc.gui_input.connect(_card.bind(p))
		pc.mouse_filter = Control.MOUSE_FILTER_STOP
		bar.add_child(pc)
		var h := Ui.row(6)
		h.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pc.add_child(h)
		var v := Ui.col(1)
		v.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(v)
		var im := TextureRect.new()
		im.texture = face.want(p)
		im.custom_minimum_size = Vector2(0, 62) * Ui.k()
		im.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		im.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		im.mouse_filter = Control.MOUSE_FILTER_IGNORE
		im.clip_contents = true
		v.add_child(im)
		v.add_child(Ui.label(p.name, 14, Ui.BONE, true))
		var nt := Ui.label("", 11, Ui.DIM)
		nt.clip_text = true
		nt.custom_minimum_size.x = 60
		v.add_child(nt)
		h.add_child(BodyFig.new(p, 1.15 * Ui.k()))
		cards[p.id] = [pc, nt]
	_info()
func drop(p: Person) -> void:
	var a := G.act(p.id)
	sel.erase(a)
	_bar()
func _card(e: InputEvent, p: Person) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		var a := G.act(p.id)
		if e.double_click:
			G.root.cam.follow = a
			G.root.cam.target = a.position
		elif e.shift_pressed:
			var s := sel.duplicate()
			if s.has(a): s.erase(a)
			else: s.append(a)
			select(s)
		else: select([a])
	elif e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_RIGHT and sel: _right_actor(G.act(p.id))
func select(l: Array) -> void:
	sel.clear()
	for a in l:
		if a and is_instance_valid(a) and a.mine() and a.alive(): sel.append(a)
	target = null
	_info()
	_target()

func _fresh(o: PanelContainer) -> PanelContainer:
	var q := PanelContainer.new()
	q.visible = false
	o.get_parent().add_child(q)
	o.get_parent().move_child(q, o.get_index())
	o.queue_free()
	o.visible = false
	return q
func _wounds(box: Container, p: Person) -> void:
	var l := p.wounds_said().slice(0, 4)
	if p.blood < 70.0: l.append(["失血很多，脸色发白" if p.blood > 45.0 else "失血过多，随时会倒下", 2])
	while box.get_child_count() > l.size(): box.get_child(-1).free()
	while box.get_child_count() < l.size(): box.add_child(Ui.label("", 12))
	for i in l.size():
		var t: Label = box.get_child(i)
		t.text = l[i][0]
		t.add_theme_color_override("font_color", [Ui.DIM, Ui.OCHRE, Ui.RED][l[i][1]])
func _info() -> void:
	info = _fresh(info)
	if sel.is_empty(): return
	pin(info, Control.PRESET_BOTTOM_LEFT, Control.GROW_DIRECTION_END, Control.GROW_DIRECTION_BEGIN, 12, -12)
	info.visible = true
	var v := Ui.col(6)
	info.add_child(v)
	if sel.size() == 1:
		var p := sel[0].p
		var h := Ui.row(10)
		v.add_child(h)
		h.add_child(BodyFig.new(p, 2.0 * Ui.k()))
		var c := Ui.col(2)
		h.add_child(c)
		c.add_child(Ui.label(p.name, 18, Ui.BONE, true))
		c.add_child(Ui.label("%s　%s　%s" % [p.race, p.weapon, {"无": "没有护甲", "布": "布衣", "皮": "皮甲", "甲片": "甲片衣", "板甲": "板甲"}.get(p.armor, p.armor)], 13, Ui.DIM))
		var nt := Ui.para("", 210, 13, Ui.OCHRE)
		nt.name = "Note"
		c.add_child(nt)
		nt.text = p.note
		var wl := Ui.col(0)
		wl.name = "Wounds"
		c.add_child(wl)
		_wounds(wl, p)
		var g := GridContainer.new()
		g.columns = 4
		g.add_theme_constant_override("h_separation", 8)
		g.add_theme_constant_override("v_separation", 1)
		c.add_child(g)
		for s in Person.SKILLS:
			g.add_child(Ui.label(s, 12, Ui.DIM))
			var n := Ui.label("%d" % int(p.skill[s]), 12)
			n.name = "S_" + s
			n.custom_minimum_size.x = 24
			g.add_child(n)
	else: v.add_child(Ui.label("选中%d人" % sel.size(), 17, Ui.BONE, true))
	var caged := sel.filter(func(a): return a.p.caged != "")
	if caged:
		var r := Ui.row(4)
		v.add_child(r)
		r.add_child(Ui.button("趁人不备撬锁", func():
			for a in caged:
				a.brain.order = {"k": "撬"}
		, "看守转身时才安全，潜行和灵巧越高越快"))
		r.add_child(Ui.button("老实等着", func():
			for a in caged:
				a.brain.order = {}
		))
		return
	var r1 := Ui.row(4)
	v.add_child(r1)
	var st: String = sel[0].p.stance
	for s in [["放手去打", "见敌就上"], ["稳守", "只在近处迎敌"], ["只拖住", "以格挡为主，少出手"], ["打晕为止", "用刀背，对方不容易死"]]:
		var b := Ui.button(s[0], func():
			for a in sel: a.p.stance = s[0]
			_info()
		, s[1])
		if st == s[0]: b.add_theme_color_override("font_color", Ui.OCHRE)
		r1.add_child(b)
	var r2 := Ui.row(4)
	v.add_child(r2)
	var sneak := sel[0].sneak
	var bs := Ui.button("潜行" if not sneak else "站起来", func():
		for a in sel: a.sneak = not sneak
		_info()
	, "快捷键 C")
	r2.add_child(bs)
	r2.add_child(Ui.button("停下", _stop, "快捷键 X"))
	r2.add_child(Ui.button("撤退", _retreat, "快捷键 R，向镜头中心方向后撤"))
	r2.add_child(Ui.button("包扎", _heal, "快捷键 T，处理附近的伤员"))
	if sel.any(func(a): return a.carrying):
		r2.add_child(Ui.button("放下", func():
			for a in sel: a.put_down()
			_info()
		))
func _stop() -> void:
	for a in sel:
		a.brain.order = {}
		a.brain.drop()
		a.calm()
		a.halt()
		a.play_dead = false
		if a.st == Actor.S.REST: a.st = Actor.S.IDLE
func _retreat() -> void:
	for a in sel:
		if not a.up(): continue
		var foe: Actor
		for o in Actor.near(a.position, 25.0):
			if a.hates(o) and o.up():
				foe = o
				break
		var d := (a.position - foe.position).normalized() if foe else Vector3(sin(G.root.cam.yaw), 0, cos(G.root.cam.yaw))
		a.brain.command({"k": "撤", "pos": Nav.snap(World.on_ground(a.position + d * 45.0)), "run": true})
func _heal() -> void:
	for a in sel:
		if not a.up(): continue
		var best: Actor
		var s := 0.0
		for o in Actor.near(a.position, 60.0):
			if o.alive() and (o.mine() or o.p.down and not a.hates(o)) and o.p.worst_wound() != "":
				var v := o.p.total_bleed() * 900.0 + 40.0 - a.flat(o.position) * 0.5 + (60.0 if o.mine() else 0.0)
				if v > s:
					s = v
					best = o
		if best: a.brain.command({"k": "救", "t": best.p.id})
		else: flash("附近没有需要包扎的人")

# —— 点中别人 ——
func _acts(o: Actor) -> Array:
	var l := []
	if sel.is_empty() or not is_instance_valid(o): return l
	var a := sel[0]
	var id := o.p.id
	var one := func(d: Dictionary) -> Callable: return func(): _nearest(o).brain.command(d)
	var all := func(d: Dictionary) -> Callable:
		return func():
			for x in sel:
				if x != o: x.brain.command(d.duplicate())
	if o.p.caged != "":
		if not o.mine() and o.p.captive_of == G.US: l.append(["谈谈", one.call({"k": "谈", "t": id})])
		l.append(["打开笼子" if o.p.captive_of == G.US else "撬开笼子救人", one.call({"k": "开锁", "t": id})])
		return l
	if o.up():
		if not o.mine():
			if not o.p.beast():
				if not a.hates(o):
					l.append(["谈谈", one.call({"k": "谈", "t": id})])
					l.append(["偷东西", one.call({"k": "偷", "t": id})])
			l.append(["动手", all.call({"k": "打", "t": id})])
		else:
			l.append(["谈谈", one.call({"k": "谈", "t": id})])
			l.append(["跟着走", all.call({"k": "跟", "t": id})])
		if o.p.worst_wound() != "" and not a.hates(o): l.append(["包扎", one.call({"k": "救", "t": id})])
	else:
		if o.alive() and o.p.worst_wound() != "" and not o.p.beast(): l.append(["包扎", one.call({"k": "救", "t": id})])
		if not o.p.race in ["背船蟹", "驮甲兽"] and o.carrier == null: l.append(["扛起来", one.call({"k": "扛", "t": id})])
		if not o.mine(): l.append(["搜身" if not o.p.beast() else "割取", one.call({"k": "搜", "t": id})])
	return l
func _nearest(o: Actor) -> Actor:
	var b := sel[0]
	for a in sel:
		if a.up() and a != o and (a.flat(o.position) < b.flat(o.position) or not b.up() or b == o): b = a
	return b
func _target() -> void:
	tpanel = _fresh(tpanel)
	pin(tpanel, Control.PRESET_CENTER_RIGHT, Control.GROW_DIRECTION_BEGIN, Control.GROW_DIRECTION_BOTH, -12, 0)
	tpanel.visible = target != null and is_instance_valid(target)
	if not tpanel.visible: return
	var p := target.p
	var v := Ui.col(5)
	tpanel.add_child(v)
	v.add_child(Ui.label(p.name, 18, Ui.BONE, true))
	var h := Ui.row(10)
	v.add_child(h)
	h.add_child(BodyFig.new(p, 1.6 * Ui.k()))
	var c := Ui.col(2)
	h.add_child(c)
	if p.beast(): c.add_child(Ui.para({"背船蟹": "背船蟹把半条旧船顶在背上过了几十年，壳硬，力气大，离它的窝太近就会被攻击。", "盐虱": "盐虱胆小，听见脚步声就跑，肉能吃。", "驮甲兽": "驮甲兽性情温顺，能驮很重的东西，商队离不开它。你不打它，它就不会理你。", "旱鳅": "旱鳅平时趴在泥里，成群出来捕食。它们跑得快，但是不会离开泥滩太远。"}[p.race], 180, 13, Ui.DIM))
	else:
		c.add_child(Ui.label("%s　%s" % [p.faction, p.role], 14, Ui.DIM))
		var r := G.rel(G.US, p.faction)
		c.add_child(Ui.label("敌对" if r <= -40 else ("冷淡" if r < 0 else ("友好" if r >= 40 else "中立")), 13, Ui.RED if r <= -40 else Ui.DIM))
		c.add_child(Ui.label("拿着%s" % p.weapon if p.weapon != "徒手" else "没带兵器", 13, Ui.DIM))
	if target.alive() and not target.mine() and target.up(): c.add_child(Ui.para(_guess(p), 180, 13, Ui.OCHRE))
	elif p.dead: c.add_child(Ui.label("已经死了", 13, Ui.RED))
	elif p.down: c.add_child(Ui.label("昏迷不醒" + ("，还在流血" if p.total_bleed() > 0.005 else ""), 13, Ui.RED))
	for a in _acts(target):
		v.add_child(Ui.button(a[0], func():
			a[1].call()
			_target()
		))
func _guess(p: Person) -> String:
	if sel.is_empty(): return ""
	var mine := 0.0
	for a in sel: mine += a.p.effective()
	var o := 0.0
	for x in Actor.near(target.position, 16.0):
		if x.up() and (x == target or x.brain.fighter() and (x.p.faction == p.faction or p.faction == "平民" and x.p.faction == G.town_owner)):
			o += x.p.effective() * (3.4 if p.race == "背船蟹" else 1.6 if p.race == "驮甲兽" else 1.0)
	if p.faction == "平民" and Region.place_at(target.position, 10.0).get("fac", "") != "": return "打得过也走不脱，城里有守卫。" if mine > o else "他一喊，守卫就会过来。"
	var r := mine / maxf(o, 0.5)
	return "胜算很大。" if r > 1.7 else "应该打得过，免不了挂彩。" if r > 1.1 else "胜负难料。" if r > 0.75 else "多半要吃亏。" if r > 0.42 else "上去就是送死。"

# —— 输入 ——
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		if _key(e):
			get_viewport().set_input_as_handled()
			return
	if place and e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_LEFT:
			_place_now(e.shift_pressed)
			return
		if e.button_index == MOUSE_BUTTON_RIGHT:
			_place_end()
			return
	if G.root.cam.input(e): return
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT:
			if e.pressed:
				box_from = e.position
				box_on = false
			elif box_from != Vector2.INF:
				if box_on: _box(Rect2(box_from, e.position - box_from).abs(), e.shift_pressed)
				else: _left(e.position, e.shift_pressed, e.double_click)
				box_from = Vector2.INF
				box_on = false
		elif e.button_index == MOUSE_BUTTON_RIGHT and e.pressed: _right(e.position, e.double_click)
	elif e is InputEventMouseMotion and box_from != Vector2.INF and e.position.distance_to(box_from) > 8.0: box_on = true
func _key(e: InputEventKey) -> bool:
	match e.physical_keycode:
		KEY_SPACE: set_speed(0 if not G.paused else -1)
		KEY_MINUS: set_speed(maxi(1, G.SPEEDS.find(G.speed) - 1))
		KEY_EQUAL: set_speed(mini(3, G.SPEEDS.find(G.speed) + 1))
		KEY_J: open("工作")
		KEY_I: open("行囊")
		KEY_B: open("建造")
		KEY_M: open("地图")
		KEY_L: open("记事")
		KEY_K: open("势力")
		KEY_H: open("帮助")
		KEY_X: _stop()
		KEY_R:
			if place: place.rot += PI / 12.0 * (-1.0 if e.shift_pressed else 1.0)
			else: _retreat()
		KEY_T: _heal()
		KEY_C:
			var s := sel and not sel[0].sneak
			for a in sel: a.sneak = s
		KEY_F:
			if sel: G.root.cam.follow = sel[0]
		KEY_F5: flash("已经存档" if G.root.save_game("快速") else "存档失败")
		KEY_TAB:
			var u := G.us()
			if u:
				var i := u.find(sel[0].p) if sel else -1
				select([G.act(u[(i + 1) % u.size()].id)])
		KEY_ESCAPE:
			if place: _place_end()
			elif dlg: close_dialog()
			elif win: close()
			elif target:
				target = null
				_target()
			else: open("菜单")
		_:
			if e.physical_keycode >= KEY_1 and e.physical_keycode <= KEY_9:
				var u := G.us()
				var i := e.physical_keycode - KEY_1
				if i < u.size():
					select([G.act(u[i].id)])
					return true
			if e.physical_keycode == KEY_0:
				select(G.us().map(func(p): return G.act(p.id)))
				return true
			return false
	return true
func set_speed(i: int) -> void:
	if i == 0: G.paused = true
	else:
		G.paused = false
		if i > 0: G.speed = G.SPEEDS[i]
func pick(m: Vector2) -> Actor:
	var c: Camera3D = G.root.cam.cam
	var best: Actor
	var bd := 1e9
	for a in Actor.near(G.root.cam.target, 60.0 + G.root.cam.dist * 1.6):
		var h := 0.35 if not a.up() or a.p.race == "盐虱" else (1.5 if a.radius > 1 else 0.95)
		var w := a.position + Vector3(0, h, 0)
		if c.is_position_behind(w): continue
		var s := c.unproject_position(w)
		var px := maxf(15.0, (2.2 if a.radius > 1 else 0.75) * get_viewport().get_visible_rect().size.y / (2.0 * tan(deg_to_rad(c.fov * 0.5)) * c.global_position.distance_to(w)))
		var d := s.distance_to(m)
		if d < px and d - (6 if a.up() else 0) < bd:
			bd = d
			best = a
	return best
func ground(m: Vector2) -> Vector3:
	var c: Camera3D = G.root.cam.cam
	var o := c.project_ray_origin(m)
	var d := c.project_ray_normal(m)
	var q := 0.0
	var st := 1.0
	while q < 1500.0:
		var p := o + d * q
		if p.y < Nav.floor_y(Vector3(p.x, 0.5, p.z)):
			var lo := q - st
			for _i in 14:
				var mid := (lo + q) * 0.5
				var x := o + d * mid
				if x.y < Nav.floor_y(Vector3(x.x, 0.5, x.z)): q = mid
				else: lo = mid
			return o + d * q
		st = maxf(0.4, (p.y - World.height(p.x, p.z)) * 0.4)
		q += st
	return Vector3.INF
func _left(m: Vector2, add: bool, dbl: bool) -> void:
	var a := pick(m)
	if a == null:
		target = null
		_target()
		if not add and sel.size() > 1 and false: select([])
		return
	if a.mine() and a.alive():
		if dbl: G.root.cam.follow = a
		if add:
			var s := sel.duplicate()
			s.append(a)
			select(s)
		else: select([a])
	else:
		target = a
		_target()
func _box(r: Rect2, add: bool) -> void:
	var c: Camera3D = G.root.cam.cam
	var l: Array = sel.duplicate() if add else []
	for p in G.us():
		var a := G.act(p.id)
		if a and not c.is_position_behind(a.position) and r.has_point(c.unproject_position(a.position + Vector3(0, 0.9, 0))) and not l.has(a): l.append(a)
	if l: select(l)
func _right(m: Vector2, dbl: bool) -> void:
	if sel.is_empty(): return
	var a := pick(m)
	if a and not (sel.size() == 1 and sel[0] == a and a.up()):
		_right_actor(a)
		return
	var g := ground(m)
	if g == Vector3.INF: return
	var s := thing_at(g)
	if s and _use(s): return
	var n := sel.filter(func(x): return x.p.caged == "" and x.p.can_act())
	if n.is_empty():
		flash("选中的人现在动不了")
		return
	var fwd := Vector3(sin(G.root.cam.yaw), 0, cos(G.root.cam.yaw))
	var side := Vector3(fwd.z, 0, -fwd.x)
	var w := ceili(sqrt(n.size() * 1.6))
	for i in n.size():
		var q := g + (side * ((i % w) - (mini(w, n.size()) - 1) * 0.5) + fwd * (i / w)) * 1.4 if n.size() > 1 else g
		q = Nav.snap(q)
		n[i].brain.command({"k": "去", "pos": q, "run": dbl or n[i].run and n[i].brain.order.get("k", "") == "去" and dbl})
	over.mark(g, Ui.OCHRE if dbl else Ui.BONE)
	G.root.fx.ui("点")
func _right_actor(o: Actor) -> void:
	target = o
	_target()
	var l := _acts(o)
	if l.is_empty(): return
	var pref: Array = ["动手"] if o.up() and sel[0].hates(o) or o.p.beast() and o.up() else ["包扎", "扛起来", "谈谈", "撬开笼子救人", "打开笼子"] if o.mine() else ["谈谈", "撬开笼子救人", "搜身", "割取", "扛起来"]
	if sel.any(func(a): return a.carrying) and o.up() and not o.mine():
		pref = ["谈谈"]
	for k in pref:
		for a in l:
			if a[0] == k:
				a[1].call()
				over.mark(o.position, Ui.RED if k == "动手" else Ui.TEAL)
				G.root.fx.ui("点")
				return
## 地上的东西：床、笼子、资源点、自己的建筑
func thing_at(g: Vector3) -> Dictionary:
	for e in Region.placed:
		if e.on and e.pos.distance_to(g) < 14.0:
			for s in e.spots:
				if s.type in ["bed", "cage"] and Vector2(s.pos.x - g.x, s.pos.z - g.z).length() < 1.2: return {"k": s.type, "s": s, "say": "床" if s.type == "bed" else "牢笼"}
	for n in G.root.world_api.nodes:
		if Vector2(n.pos.x - g.x, n.pos.z - g.z).length() < 2.4: return {"k": "采", "n": n, "say": "%s　还剩%d" % [n.kind.trim_suffix("丛").trim_suffix("矿"), n.left]}
	for b in G.root.world_api.sites:
		if Vector2(b.pos.x - g.x, b.pos.z - g.z).length() < 3.0: return {"k": "屋", "b": b, "say": b.name if b.done else "%s　搭了%d成" % [b.name, int(b.prog * 10)]}
	return {}
func _use(s: Dictionary) -> bool:
	match s.k:
		"bed":
			var c := sel.filter(func(a): return a.carrying)
			if s.s.user:
				flash("这张床有人了")
				return true
			(c[0] if c else sel[0]).brain.command({"k": "关" if c else "歇", "t": s.s})
			return true
		"cage":
			var c := sel.filter(func(a): return a.carrying)
			if c.is_empty() or s.s.user: return false
			c[0].brain.command({"k": "关", "t": s.s})
			return true
		"采":
			if s.n.left <= 0:
				flash("这里已经采光了，过几天再来")
				return true
			for a in sel:
				if a.up(): _mine_node(a, s.n)
			over.mark(s.n.pos, Ui.TEAL)
			return true
		"屋":
			if not s.b.done:
				for a in sel:
					a.p.jobs["建造"] = 1
					a.brain.order = {}
					a.brain.drop()
					a.brain.wait = 0.0
				if not s.b.paid and not G.root.world_api.can_pay(s.b.name): flash("材料不够：" + bill(s.b.name))
				return true
	return false
static func _mine_node(a: Actor, n: Dictionary) -> void:
	var d: Dictionary = G.root.world_api.gather(a, n)
	var done: Callable = d.done
	d.done = func(x: Actor) -> void:
		done.call(x)
		if n.left > 0 and G.weight() < G.carry_cap(): _mine_node.call_deferred(x, n)
		else: G.say("%s停了手，%s。" % [x.p.name, "再多就背不动了" if n.left > 0 else "这里已经采光了"], "事", x.p.id)
	a.brain.command({"k": "做", "t": d})

# —— 每帧 ——
func _process(dt: float) -> void:
	t -= dt
	toast_t -= dt
	log_t += dt
	logbox.modulate.a = move_toward(logbox.modulate.a, 0.0 if log_t > 16.0 else 1.0, dt * (0.6 if log_t > 16.0 else 6.0))
	if toast_t < 0.6: toast.modulate.a = maxf(0.0, toast_t / 0.6)
	_rings()
	if place: _place_move()
	if t > 0.0: return
	t = 0.2
	var h := G.clock()
	clock_l.text = "第%d天　%s　%02d:%02d" % [G.today(), "凌晨" if h < 5 else "清早" if h < 8 else "上午" if h < 11.5 else "正午" if h < 13.5 else "下午" if h < 17.5 else "傍晚" if h < 20 else "夜里", int(h), int(fmod(h, 1.0) * 6.0) * 10]
	for i in 4: speeds[i].add_theme_color_override("font_color", Ui.OCHRE if (G.paused and i == 0 or not G.paused and i > 0 and G.SPEEDS[i] == G.speed) else Ui.BONE)
	var u := G.us()
	var food := G.count("口粮")
	purse.text = "盐票 %d　口粮 %s　负重 %d/%d" % [G.money, "%d天" % int(food / maxf(1.0, u.size())), int(G.weight()), int(G.carry_cap())]
	purse.add_theme_color_override("font_color", Ui.RED if food < u.size() else Ui.DIM)
	var pl := ""
	var c: Vector3 = G.root.cam.target
	var here := Region.place_at(c)
	if Region.in_town(c): pl = "横舟"
	elif here and here.name != "横舟": pl = here.name + ("　归%s" % here.fac if not here.fac in ["", "平民"] else "")
	else:
		for q in [[Vector3(157, 0, 132), 60.0, "裂谷"], [Region.SHIP_BOW, 60.0, "横舟船首"]]:
			if c.distance_to(q[0]) < q[1]: pl = q[2]
	for w in Region.WELLS:
		if Vector2(c.x - w[1], c.z - w[2]).length() < 40.0: pl = "%s　归%s" % [w[0], G.wells[w[0]]]
	if G.base.on and c.distance_to(G.base.pos) < 60.0: pl = "我们的据点"
	place_l.text = pl if pl != "" else ("裂谷" if World.height(c.x, c.z) < -6.0 else World.biome(c.x, c.z))
	for p in u:
		if not cards.has(p.id):
			_bar()
			break
		var a := G.act(p.id)
		var k: Array = cards[p.id]
		if a == null: continue
		var s: String = "倒在地上" if p.down and p.caged == "" else p.note.get_slice("，", 0)
		if a.st == Actor.S.CARRIED: s = "被%s扛着" % (a.carrier.p.name if a.carrier else "人")
		k[1].text = s
		k[1].add_theme_color_override("font_color", Ui.RED if p.down or a.foe else Ui.DIM)
		k[0].self_modulate = Color(1.7, 1.45, 1.0) if sel.has(a) else Color.WHITE
	var up := -maxf(292.0 * Ui.k(), info.size.y + 24.0) if info.visible else -24.0   # 日志始终浮在人物面板上面
	if absf(logbox.offset_bottom - up) > 1.0:
		logbox.offset_top = up
		logbox.offset_bottom = up
	if info.visible and sel.size() == 1:
		var n := info.find_child("Note", true, false)
		if n: n.text = sel[0].p.note if not sel[0].p.down else "昏迷不醒"
		var wb := info.find_child("Wounds", true, false)
		if wb and Engine.get_process_frames() % 10 == 0: _wounds(wb, sel[0].p)
		for s in Person.SKILLS:
			var l := info.find_child("S_" + s, true, false)
			if l: l.text = "%d" % int(sel[0].p.skill[s])
	if dlg and dlg_face and is_instance_valid(dlg_face[0]) and dlg_face[0].texture == null: dlg_face[0].texture = Face.shots.get(dlg_face[1])
	if target and (not is_instance_valid(target)):
		target = null
		_target()
	elif target and tpanel.visible and Engine.get_process_frames() % 5 == 0 and not tpanel.get_global_rect().has_point(root.get_global_mouse_position()): _target()
	_alerts(u)
	hover = pick(root.get_global_mouse_position()) if get_viewport().gui_get_hovered_control() == null else null
	hover_spot = {}
	if hover == null and get_viewport().gui_get_hovered_control() == null and G.root.cam.dist < 70.0:
		var g := ground(root.get_global_mouse_position())
		if g != Vector3.INF: hover_spot = thing_at(g)
	if Opt.v["战斗降速"] > 0.5 and G.speed > 1.0 and not G.paused:
		for p in u:
			var a := G.act(p.id)
			if a and a.foe and a.flat(a.foe.position) < 15.0:
				G.speed = 1.0
				flash("遇敌，速度已降到一倍")
				break
func _alerts(u: Array) -> void:
	var l := []
	for p in u:
		var a := G.act(p.id)
		if a == null: continue
		if p.total_bleed() > 0.004: l.append([p, "%s在流血%s" % [p.name, "，不包扎撑不过去" if p.will_die() else ""], Ui.RED if p.will_die() else Ui.OCHRE])
		elif p.down and p.caged == "": l.append([p, "%s昏迷不醒" % p.name, Ui.OCHRE])
		if p.caged != "" and p.captive_of != "":
			l.append([p, "%s被关着，还有大约%d天" % [p.name, ceili(Realm.term(p.captive_of, p) - p.captive_days)], Ui.OCHRE])
		if p.hunger > 1.4: l.append([p, "%s饿着肚子" % p.name, Ui.OCHRE])
		if a.st == Actor.S.CARRIED and a.carrier and not a.carrier.mine(): l.append([p, "%s正被%s扛走" % [p.name, a.carrier.p.faction], Ui.RED])
	if not G.base.raid.is_empty(): l.append([null, ("%s的人在据点外等着回话" % G.base.raid.get("fac", "拆船帮") if G.base.raid.get("talk", "") == "等" else "%d个%s的人正往据点来" % [G.base.raid.men, G.base.raid.get("fac", "拆船帮")]), Ui.RED])
	if G.contract:
		l.append([null, "委托：%s　%s" % [G.contract.name, "%d/%d" % [mini(G.count(G.contract.item), G.contract.n), G.contract.n] if G.contract.kind == "收" else "交给%s" % G.contract.to], Ui.TEAL])
	while alerts.get_child_count() > mini(l.size(), 7): alerts.get_child(-1).free()
	for i in mini(l.size(), 7):
		if i >= alerts.get_child_count():
			var b := Button.new()
			b.flat = true
			b.focus_mode = Control.FOCUS_NONE
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.add_theme_font_size_override("font_size", roundi(14 * Ui.k()))
			b.pressed.connect(func():
				var q = b.get_meta("p")
				if q:
					var a := G.act(q.id)
					if a:
						G.root.cam.jump(a.position)
						select([a])
			)
			alerts.add_child(b)
		var b: Button = alerts.get_child(i)
		b.text = l[i][1]
		b.set_meta("p", l[i][0])
		b.add_theme_color_override("font_color", l[i][2])
func _rings() -> void:
	var l: Array = sel.duplicate()
	if target and is_instance_valid(target): l.append(target)
	while rings.size() < l.size():
		var m := MeshInstance3D.new()
		var tm := TorusMesh.new()
		tm.inner_radius = 0.44
		tm.outer_radius = 0.485
		tm.rings = 32
		tm.ring_segments = 4
		m.mesh = tm
		var mt := StandardMaterial3D.new()
		mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mt.no_depth_test = false
		m.material_override = mt
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.scale.y = 0.35
		G.root.add_child(m)
		rings.append(m)
	for i in rings.size():
		rings[i].visible = i < l.size()
		if not rings[i].visible: continue
		var a: Actor = l[i]
		if not is_instance_valid(a):
			rings[i].visible = false
			continue
		var r := 4.6 if a.radius > 1 else 1.0
		r *= clampf(G.root.cam.dist / 30.0, 1.0, 1.9)
		rings[i].position = a.position + Vector3(0, 0.06, 0)
		rings[i].scale = Vector3(r, 0.35, r)
		rings[i].material_override.albedo_color = Color(0.93, 0.86, 0.66, 0.85) if a.mine() else (Color(0.85, 0.25, 0.16, 0.85) if sel and sel[0].hates(a) else Color(0.5, 0.72, 0.72, 0.8))

# —— 摆放建筑 ——
static func bill(n: String) -> String:
	var o := []
	var m: Dictionary = G.root.world_api.defs[n]["料"]
	for i in m: o.append("%s%d" % [i, m[i]])
	return "、".join(o)
func start_place(n: String) -> void:
	close()
	_place_end()
	place = {"n": n, "rot": 0.0, "pos": Vector3.ZERO, "why": ""}
	ghost = Region.piece("town", G.root.world_api.kit_of(n))
	if ghost == null: ghost = Node3D.new()
	var r := Region.piece("town", G.root.world_api.kit_of(n) + "_roof")
	if r: ghost.add_child(r)
	for m in ghost.find_children("*", "MeshInstance3D", true, false) + ([ghost] if ghost is MeshInstance3D else []): m.material_override = ghost_mat
	G.root.add_child(ghost)
	flash("左键放下，R 转动，右键取消")
func _place_move() -> void:
	var g := ground(root.get_global_mouse_position())
	if g == Vector3.INF: return
	var n: String = place.n
	if n in ["围墙", "寨门"]:   # 首尾相接
		for b in G.root.world_api.sites:
			if not b.name in ["围墙", "寨门"]: continue
			for s in [-1.0, 1.0]:
				var e: Vector3 = b.pos + Vector3(cos(b.rot), 0, -sin(b.rot)) * 4.0 * s
				if Vector2(e.x - g.x, e.z - g.z).length() < 6.5:
					var d := g - e
					d.y = 0
					if d.length() > 0.5:
						var an := snappedf(atan2(-d.z, d.x), PI / 12)
						place.rot = an
						g = e + Vector3(cos(an), 0, -sin(an)) * 4.0
	place.pos = World.on_ground(g)
	place.why = G.root.world_api.check(n, place.pos, place.rot)
	ghost.position = place.pos
	ghost.rotation.y = place.rot
	ghost_mat.albedo_color = Color(0.55, 0.85, 0.70, 0.42) if place.why == "" else Color(0.9, 0.3, 0.2, 0.42)
	if place.why != "":
		toast.text = place.why
		toast_t = 0.7
		toast.modulate.a = 1.0
func _place_now(more: bool) -> void:
	_place_move()
	if place.why != "": return
	var n: String = place.n
	G.root.world_api.put(n, place.pos, place.rot)
	G.root.flags_up()
	G.root.fx.sound("建", place.pos)
	if not G.root.world_api.can_pay(n): G.say("%s的桩已经打好，还缺料：%s。" % [n, bill(n)])
	if not more and n != "围墙": _place_end()
func _place_end() -> void:
	place = {}
	if ghost:
		ghost.queue_free()
		ghost = null

# —— 窗口 ——
func close() -> void:
	if win:
		win.queue_free()
		win = null
		win_k = ""
		G.root.cam.locked = false
func open(kd: String, keep := false) -> void:
	if win_k == kd and not keep:
		close()
		return
	var sc := 0
	if keep and win:
		var q := win.find_child("Scroll", true, false)
		if q: sc = q.scroll_vertical
	close()
	win_k = kd
	win = PanelContainer.new()
	pin(win, Control.PRESET_CENTER, Control.GROW_DIRECTION_BOTH, Control.GROW_DIRECTION_BOTH, 0, 0)
	root.add_child(win)
	var v := Ui.col(8)
	win.add_child(v)
	var h := Ui.row()
	v.add_child(h)
	h.add_child(Ui.label(kd if kd != "工作" else "工作表", 20, Ui.BONE, true))
	h.add_child(Ui.gapw())
	h.add_child(Ui.button("关上", close))
	v.add_child(Ui.rule())
	Windows.fill(self, kd, v)
	if sc:
		await get_tree().process_frame
		if win:
			var q := win.find_child("Scroll", true, false)
			if q: q.scroll_vertical = sc
var dlg_face := []   ## 对话框里的头像还没拍好时，等拍好再补上
func dialog(o: Actor, text: String, opts: Array) -> void:
	close_dialog()
	dlg = PanelContainer.new()
	pin(dlg, Control.PRESET_CENTER_BOTTOM, Control.GROW_DIRECTION_BOTH, Control.GROW_DIRECTION_BEGIN, 0, -172.0 * Ui.k())
	root.add_child(dlg)
	var h := Ui.row(14)
	dlg.add_child(h)
	var im := TextureRect.new()
	im.custom_minimum_size = Vector2(118, 140) * Ui.k()
	im.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	im.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	im.texture = face.want(o.p)
	im.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	h.add_child(im)
	dlg_face = [im, o.p.id]
	var v := Ui.col(7)
	h.add_child(v)
	var nm := Ui.row(8)
	v.add_child(nm)
	nm.add_child(Ui.label(o.p.name, 19, Ui.OCHRE, true))
	nm.add_child(Ui.label(o.p.role if o.p.role != "队员" else "", 14, Ui.DIM))
	v.add_child(Ui.para(text, 560, 16))
	v.add_child(Ui.rule())
	for q in opts:
		var b := Ui.button(q[0], q[1])
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		v.add_child(b)
	set_meta("was", G.speed)
	if G.speed > 1.0: G.speed = 1.0
func close_dialog() -> void:
	if dlg:
		dlg.queue_free()
		dlg = null
func trade(o: Actor, goods: Array) -> void:
	close_dialog()
	set_meta("goods", goods)
	G.market = Region.place_at(o.position, 60.0).get("name", "横舟")
	set_meta("shop", o.p.name)
	close()
	open("买卖")
func game_over() -> void: open("终局")
