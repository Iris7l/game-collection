class_name Windows
## 各个大窗口的内容
static func scroll(v: Control, w: float, h: float) -> VBoxContainer:
	var s := ScrollContainer.new()
	s.name = "Scroll"
	s.custom_minimum_size = Vector2(w, h) * minf(Ui.k(), 1.25)
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(s)
	var c := Ui.col(6)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s.add_child(c)
	return c
static func fill(h: Hud, k: String, v: VBoxContainer) -> void:
	match k:
		"工作":
			_work(h, v)
		"行囊":
			_bag(h, v)
		"建造":
			_build(h, v)
		"地图":
			v.add_child(MapView.new(h))
		"记事":
			_log(v)
		"势力":
			_facs(v)
		"菜单":
			_menu(h, v)
		"帮助":
			_help(v)
		"买卖":
			_trade(h, v)
		"存取":
			_saves(h, v)
		"设置":
			settings(v, func():
				h.root.theme = Ui.make()
				h._build()
				h.open("设置", true)
			)
		"终局":
			_end(v)
static func _work(h: Hud, v: VBoxContainer) -> void:
	v.add_child(Ui.para("数字越小越先做，零表示不做。左键加，右键减。没有命令时，每个人会照着这张表自己找活。", 780, 13, Ui.DIM))
	var g := GridContainer.new()
	g.columns = Brain.JOBS.size() + 2
	g.add_theme_constant_override("h_separation", 4)
	g.add_theme_constant_override("v_separation", 4)
	v.add_child(g)
	g.add_child(Ui.label(""))
	for j in Brain.JOBS:
		var l := Ui.label(j, 13, Ui.DIM)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		g.add_child(l)
	g.add_child(Ui.label("一键套用", 13, Ui.DIM))
	for p in G.us():
		g.add_child(Ui.label(p.name, 15, Ui.BONE, true))
		for j in Brain.JOBS:
			var b := Button.new()
			b.focus_mode = Control.FOCUS_NONE
			b.custom_minimum_size = Vector2(42, 30) * Ui.k()
			var up := func():
				var n := int(p.jobs.get(j, 0))
				b.text = str(n) if n else "·"
				b.add_theme_color_override("font_color", [Color(0.4, 0.4, 0.38), Ui.OCHRE, Ui.BONE, Ui.DIM, Color(0.5, 0.49, 0.45)][n])
			up.call()
			b.gui_input.connect(func(e):
				if e is InputEventMouseButton and e.pressed and e.button_index in [1, 2]:
					p.jobs[j] = wrapi(int(p.jobs.get(j, 0)) + (1 if e.button_index == 1 else -1), 0, 5)
					up.call()
			)
			g.add_child(b)
		var o := OptionButton.new()
		o.focus_mode = Control.FOCUS_NONE
		for t in ["挑选", "医护", "工匠", "农户", "脚夫", "矿工", "哨兵"]: o.add_item(t)
		o.item_selected.connect(func(i):
			_preset(p, o.get_item_text(i))
			h.open("工作", true)
		)
		g.add_child(o)
	v.add_child(Ui.rule())
	v.add_child(Ui.label("库里保持的数量", 16, Ui.BONE, true))
	v.add_child(Ui.para("低于这个数，队员会自己去做；够了就停手，去忙别的。", 780, 13, Ui.DIM))
	var f := HFlowContainer.new()
	f.add_theme_constant_override("h_separation", 14)
	f.custom_minimum_size.x = 780
	v.add_child(f)
	var api: Api = G.root.world_api
	for i in api.targets:
		var r := Ui.row(3)
		f.add_child(r)
		r.add_child(Ui.label(i, 14))
		var l := Ui.label(str(api.targets[i]), 14, Ui.OCHRE)
		l.custom_minimum_size.x = 30
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		r.add_child(Ui.button("少", func():
			api.targets[i] = maxi(0, api.targets[i] - 5)
			l.text = str(api.targets[i])
		))
		r.add_child(l)
		r.add_child(Ui.button("多", func():
			api.targets[i] = mini(300, api.targets[i] + 5)
			l.text = str(api.targets[i])
		))
	if api.sites.any(func(b): return b.name == "铁匠铺"):
		var r := Ui.row(6)
		v.add_child(r)
		r.add_child(Ui.label("铁匠铺在打", 14))
		var o := OptionButton.new()
		for q in api.recipes({"name": "铁匠铺"}): o.add_item(q["出"].keys()[0])
		o.selected = api.forge
		o.item_selected.connect(func(i): api.forge = i)
		r.add_child(o)
static func _preset(p: Person, t: String) -> void:
	var s: Dictionary = {"医护": {"救护": 1, "搬扶": 1, "织布": 2, "种植": 3}, "工匠": {"建造": 1, "锻造": 1, "冶炼": 2, "织布": 3}, "农户": {"种植": 1, "烹煮": 1, "采集": 2, "打卤": 3, "晒盐": 3}, "脚夫": {"搬扶": 1, "搬运": 1, "建造": 2, "打卤": 2}, "矿工": {"拆铁": 1, "冶炼": 2, "搬运": 2, "建造": 3}, "哨兵": {"救护": 2, "操练": 3}}.get(t, {})
	if s.is_empty(): return
	for j in Brain.JOBS: p.jobs[j] = int(s.get(j, 0))
static func icon(i: String) -> Color:
	return {"食": Color(0.70, 0.62, 0.36), "药": Color(0.75, 0.72, 0.66), "料": Color(0.50, 0.47, 0.40), "兵": Color(0.55, 0.60, 0.64), "甲": Color(0.44, 0.50, 0.54), "肢": Color(0.60, 0.44, 0.28)}.get(G.items[i]["类"], Ui.DIM)
static func swatch(i: String) -> ColorRect:
	var c := ColorRect.new()
	c.color = icon(i)
	c.custom_minimum_size = Vector2(5, 20)
	c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return c
static func _bag(h: Hud, v: VBoxContainer) -> void:
	var u := G.us()
	if u.is_empty(): return
	if h.inv_who == null or not u.has(h.inv_who): h.inv_who = h.sel[0].p if h.sel else u[0]
	var r := Ui.row(4)
	v.add_child(r)
	r.add_child(Ui.label("给谁用", 14, Ui.DIM))
	for p in u:
		var b := Ui.button(p.name, func():
			h.inv_who = p
			h.open("行囊", true)
		)
		if p == h.inv_who: b.add_theme_color_override("font_color", Ui.OCHRE)
		r.add_child(b)
	var w := h.inv_who
	v.add_child(Ui.para("%s现在拿着%s，穿着%s。随身%d斤，最多背%d斤。" % [w.name, w.weapon if w.weapon != "徒手" else "空拳头", {"布": "布衣", "皮": "皮甲", "甲片": "甲片衣", "板甲": "板甲"}.get(w.armor, w.armor), int(G.weight()), int(G.carry_cap())], 560, 14, Ui.DIM))
	var c := scroll(v, 600, 400)
	if G.stock.is_empty() and G.store.is_empty(): c.add_child(Ui.label("行囊是空的。", 15, Ui.DIM))
	for part in [["随身", G.stock], ["据点仓库", G.store]]:
		if part[1].is_empty(): continue
		c.add_child(Ui.label(part[0], 16, Ui.BONE, true))
		for i in part[1]:
			var q := Ui.row(8)
			c.add_child(q)
			q.add_child(swatch(i))
			var l := Ui.label("%s　%d" % [i, part[1][i]], 15)
			l.custom_minimum_size.x = 130 * Ui.k()
			q.add_child(l)
			var d := Ui.para(desc(i), 290, 12, Ui.DIM)
			d.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			q.add_child(d)
			var ty: String = G.items[i]["类"]
			if ty in ["兵", "甲"] or ty == "肢" and w.lost.values().has(""):
				q.add_child(Ui.button("拿上" if ty == "兵" else "穿上" if ty == "甲" else "装上", func():
					G.root.equip(w, i)
					h.face.want(w, true)
					h.open("行囊", true)
					h._info()
				))
			if i == "药膏":
				q.add_child(Ui.button("敷上", func():
					if G.take("药膏", 1):
						var p := w.worst_wound()
						if p == "": p = "胸"
						w.bandage(p, 70.0)
						w.hp[p] = minf(100.0, w.hp[p] + 12.0)
					h.open("行囊", true)
				))
			if part[0] == "随身":
				q.add_child(Ui.button("丢一件", func():
					G.add(i, -1)
					h.open("行囊", true)
				))
static func desc(i: String) -> String:
	var d: Dictionary = G.items[i]
	if d.has("说"): return d["说"]
	if d["类"] == "兵":
		var w: Dictionary = Rules.B["武器"][i]
		return "砍伤%d，钝伤%d，每%.1f秒出一次手。%s" % [w["砍"], w["钝"], w["间隔"], "打得远，不怕被围。" if i == "弩" else "一下能扫到两个人。" if w.has("横扫") else "对付厚甲最有用。" if i == "重锤" else ""]
	if d["类"] == "甲":
		var w: Dictionary = Rules.B["护甲"][d["甲"]]
		return "挡下%d成砍伤和%d成钝伤%s。" % [roundi(w["砍防"] * 10), roundi(w["钝防"] * 10), "，走路和出手都会慢一些" if w["迟缓"] > 0.0 else ""]
	return "装上以后能找回%s的力气。" % ("五成半" if d["肢"] == "木制" else "八成半")
static func _trade(h: Hud, v: VBoxContainer) -> void:
	var goods: Array = h.get_meta("goods")
	v.add_child(Ui.para("%s的货。我们有%d张盐票。按住 Shift 一次买卖十件。" % [h.get_meta("shop"), G.money], 640, 14, Ui.DIM))
	var c := scroll(v, 700, 420)
	var list := goods.duplicate()
	for i in G.stock:
		if not list.has(i) and (G.items[i]["类"] in ["兵", "甲"] and "砍刀" in goods or G.items[i]["类"] == "料" and not "砍刀" in goods and not "绷带" in goods.slice(0, 1)): list.append(i)
	for i in list:
		var q := Ui.row(8)
		c.add_child(q)
		q.add_child(swatch(i))
		var l := Ui.label(i, 15)
		l.custom_minimum_size.x = 90 * Ui.k()
		q.add_child(l)
		var d := Ui.para(desc(i), 270, 12, Ui.DIM)
		d.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		q.add_child(d)
		q.add_child(Ui.label("有%d" % int(G.stock.get(i, 0)), 13, Ui.DIM))
		var pb := G.price(i, true)
		var ps := G.price(i, false)
		if i in goods and not (i in ["蟹壳片", "盐"] and G.market == "横舟"):
			var b := Ui.button("买　%d" % pb, func():
				for _n in (10 if Input.is_key_pressed(KEY_SHIFT) else 1):
					if G.money >= pb:
						G.money -= pb
						G.add(i, 1)
				G.root.fx.ui("钱")
				h.open("买卖", true)
			, "", 84)
			b.disabled = G.money < pb
			q.add_child(b)
		var s := Ui.button("卖　%d" % ps, func():
			for _n in (10 if Input.is_key_pressed(KEY_SHIFT) else 1):
				if int(G.stock.get(i, 0)) > 0:
					G.money += G.price(i, false)
					G.add(i, -1)
					Realm.sold(G.market, i)
			G.root.fx.ui("钱")
			h.open("买卖", true)
		, "", 84)
		s.disabled = int(G.stock.get(i, 0)) <= 0
		q.add_child(s)
static func _build(h: Hud, v: VBoxContainer) -> void:
	var api: Api = G.root.world_api
	if G.base.on: v.add_child(Ui.para("外面的人对这里的惦记程度：%s。房子、存货和烟都会让人多看两眼。" % ["几乎没人知道", "有人开始打听", "已经传开了", "成了一块肥肉"][clampi(int(G.root.director.attention() / 6.0), 0, 3)], 700, 13, Ui.OCHRE))
	else: v.add_child(Ui.para("在哪里打下第一根桩，哪里就是据点。要离城镇和别人的营地远一些，地方可以自己挑，出了裂谷也可以。", 700, 13, Ui.DIM))
	var c := scroll(v, 760, 430)
	for t in [["住", "起居"], ["产", "营生"], ["存", "存放"], ["易", "买卖"], ["防", "防卫"], ["练", "操练"]]:
		c.add_child(Ui.label(t[1], 16, Ui.BONE, true))
		for n in api.defs:
			var d: Dictionary = api.defs[n]
			if d["类"] != t[0]: continue
			var q := Ui.row(8)
			c.add_child(q)
			var l := Ui.label(n, 15)
			l.custom_minimum_size.x = 74 * Ui.k()
			q.add_child(l)
			var e := Ui.para(d["说"], 350, 12, Ui.DIM)
			e.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			q.add_child(e)
			var m := Ui.para(Hud.bill(n), 150, 12, Ui.GREEN if api.can_pay(n) else Ui.RED)
			q.add_child(m)
			q.add_child(Ui.button("摆放", func():
				h.start_place(n)
				h.tip("建造")
			))
	if api.sites:
		v.add_child(Ui.rule())
		var f := HFlowContainer.new()
		f.custom_minimum_size.x = 760
		v.add_child(f)
		f.add_child(Ui.label("拆掉：", 13, Ui.DIM))
		for b in api.sites:
			f.add_child(Ui.button(b.name, func():
				api.demolish(b)
				h.open("建造", true)
			, "拆掉能收回一半材料"))
static func _log(v: VBoxContainer) -> void:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.custom_minimum_size = Vector2(700, 460)
	r.scroll_following = true
	v.add_child(r)
	r.append_text("[b]大事记[/b]\n")
	for l in G.history:
		r.append_text("[color=#8fbcbc]第%d天[/color]　%s\n" % [l[0], l[1]])
	r.append_text("\n[b]近来的事[/b]\n")
	for l in G.log_lines.slice(-120):
		r.append_text("[color=#8a867b]第%d天 %02d时[/color]　%s\n" % [int(l[0]) + 1, int(fmod(l[0], 1.0) * 24), l[1]])
static func _facs(w: VBoxContainer) -> void:
	var v := scroll(w, 700, 480)
	var note := {"盐政司": "守着最大的卤井，用盐票发工钱、收税，自认是旧日海港的合法继承人。想要的是井，还有井边的安稳。", "拆船帮": "认为铁船是无主之物，谁拆下来归谁。横舟在他们眼里是一座还没拆完的矿。", "沿岸行": "走盐道的商队联盟，只要价钱合适，哪一边的旗子都肯挂。", "平民": "住在船壳底下的普通人。谁管城，他们就听谁的。"}
	note.merge(Realm.NOTE)
	for f in G.facs:
		var d: Dictionary = G.facs[f]
		var r: float = d["友"][G.US]
		if Realm.FACS.has(f) and f != "流匪" and not Region.places.values().any(func(q): return q.fac == f and G.flags.has("见过_" + q.name)) and absf(r) < 6.0: continue   # 还没打过交道的不列
		var h := Ui.row(10)
		v.add_child(h)
		h.add_child(Ui.label(f, 17, Ui.BONE, true))
		h.add_child(Ui.label("%s　%d" % ["敌对" if r <= -40 else "冷淡" if r < 0 else "中立" if r < 40 else "友好", int(r)], 14, Ui.RED if r <= -40 else Ui.GREEN if r >= 40 else Ui.DIM))
		v.add_child(Ui.para(note[f], 620, 13, Ui.DIM))
		if f in ["盐政司", "拆船帮"]:
			var ld: Person = G.people.get(d["首领"])
			var alive := G.people.values().filter(func(x): return x.faction == f and not x.dead).size()
			v.add_child(Ui.para("主事的是%s。手下看得见的有%d人，后备%s，存粮%s，占着%s。%s" % [ld.name if ld and not ld.dead else "空缺", alive, "充足" if d["人手"] > 30 else "不多了" if d["人手"] > 8 else "快没了", "宽裕" if d["存粮"] > 60 else "紧张" if d["存粮"] > 20 else "见底", "、".join(G.wells.keys().filter(func(w): return G.wells[w] == f)) if G.wells.values().has(f) else "一口井也没有", "眼下正乱着。" if d["乱"] > 0 else ""], 620, 13))
		v.add_child(Ui.rule())
	v.add_child(Ui.label("横舟城眼下归%s管。" % G.town_owner, 15, Ui.OCHRE))
static func _menu(h: Hud, v: VBoxContainer) -> void:
	G.paused = true
	for b in [["回到游戏", func(): h.close(); G.paused = false], ["存档和读档", func(): h.open("存取")], ["设置", func(): h.open("设置")], ["回标题", func(): G.root.save_game("自动"); G.paused = false; h.get_tree().change_scene_to_file("res://title.tscn")], ["退出", func(): G.root.save_game("自动"); h.get_tree().quit()]]:
		v.add_child(Ui.button(b[0], b[1], "", 260))
	v.add_child(Ui.para("离开时会自动存档。", 260, 12, Ui.DIM))
static func _saves(h: Hud, v: VBoxContainer) -> void:
	for k in ["一", "二", "三", "快速", "自动"]:
		var d := Main.best_save(Main.path_of(k))
		var r := Ui.row(8)
		v.add_child(r)
		var l := Ui.label("%s　%s" % [k, "空" if d.is_empty() else "第%d天，%d个人　%s" % [d.info.day, d.info.who.size(), d.info.time]], 15)
		l.custom_minimum_size.x = 380 * Ui.k()
		r.add_child(l)
		if not k in ["快速", "自动"]:
			r.add_child(Ui.button("存在这里", func():
				h.flash("已经存档" if G.root.save_game(k) else "存档失败")
				h.open("存取", true)
			))
		if d:
			r.add_child(Ui.button("读取", func():
				G.paused = false
				Main.boot = {"load": k}
				h.get_tree().change_scene_to_file("res://main.tscn")
			))
static func settings(v: VBoxContainer, redo: Callable) -> void:
	for s in [["声音", "声音", 0.0, 1.0], ["音乐", "音乐", 0.0, 1.0], ["震动", "镜头震动", 0.0, 1.0], ["字号", "字号", 0.8, 2.0]]:
		var r := Ui.row(10)
		v.add_child(r)
		var l := Ui.label(s[1], 15)
		l.custom_minimum_size.x = 150
		r.add_child(l)
		var h := HSlider.new()
		h.min_value = s[2]
		h.max_value = s[3]
		h.step = 0.05
		h.value = Opt.v[s[0]]
		h.custom_minimum_size = Vector2(240, 24)
		r.add_child(h)
		h.drag_ended.connect(func(_c):
			Opt.put(s[0], h.value)
			if s[0] == "字号":
				redo.call()
		)
		h.value_changed.connect(func(x):
			if s[0] != "字号":
				Opt.put(s[0], x)
		)
	for s in [["贴边", "鼠标贴边移动镜头"], ["战斗降速", "遇敌时自动降到一倍速"], ["提示", "显示新手提示"], ["画质", "高画质阴影与环境光遮蔽"]]:
		var b := CheckButton.new()
		b.text = s[1]
		b.button_pressed = Opt.v[s[0]] > 0.5
		b.focus_mode = Control.FOCUS_NONE
		b.toggled.connect(func(x): Opt.put(s[0], 1.0 if x else 0.0))
		v.add_child(b)
	v.add_child(Ui.button("重看新手提示", func(): Opt.put("看过", {})))
static func _help(v: VBoxContainer) -> void:
	var c := scroll(v, 720, 460)
	for t in [["镜头", "W、A、S、D 或方向键移动，按住 Shift 更快。Q 和 E 转动，滚轮拉近拉远，按住中键拖动可以改变俯仰。触控板双指上下滑动拉近拉远，左右滑动转动。F 跟随选中的人。"], ["选人", "左键点选，拖动框选，按住 Shift 加选。数字键 1 到 9 选单个队员，0 选全队，Tab 换下一个。"], ["下命令", "右键点地面走过去，双击右键跑过去。右键点敌人就动手，点伤员会包扎，点倒下的敌人会搜身，点床会躺下，点废铁堆或者海蓬子会开始采。点中一个人以后，右边会列出全部选择。"], ["时间", "空格暂停，减号和等号调速度。暂停时一样能下命令。"], ["别的键", "X 停下，R 撤退，T 包扎，C 潜行，J 工作表，I 行囊，B 建造，M 地图，L 记事，K 势力，F5 快速存档，按住 Alt 显示所有人的名字。"]]:
		c.add_child(Ui.label(t[0], 17, Ui.OCHRE, true))
		c.add_child(Ui.para(t[1], 690, 14))
	c.add_child(Ui.rule())
	c.add_child(Ui.label("看过的提示", 17, Ui.OCHRE, true))
	for k in Hud.TIPS:
		c.add_child(Ui.label(Hud.TIPS[k][0], 15, Ui.BONE, true))
		c.add_child(Ui.para(Hud.TIPS[k][1], 690, 13, Ui.DIM))
static func _end(v: VBoxContainer) -> void:
	v.add_child(Ui.para("最后一个人也没能站起来。盐会慢慢盖住他们，过些日子，路过的商队会把那里当成一处记号。", 620, 16))
	v.add_child(Ui.rule())
	var c := scroll(v, 640, 320)
	for l in G.history: c.add_child(Ui.para("第%d天　%s" % [l[0], l[1]], 610, 14))
	v.add_child(Ui.label("撑了%d天，倒下过%d次，被关过%d次，救过%d个人。" % [G.today(), G.stats["败"], G.stats["俘"], G.stats["救"]], 15, Ui.OCHRE))
	v.add_child(Ui.button("回标题，再走一趟", func(): G.root.get_tree().change_scene_to_file("res://title.tscn")))
