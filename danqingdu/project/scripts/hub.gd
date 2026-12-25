class_name Hub extends Node3D
# 青崖山：可以行走的山门
var world: World; var cam: Camera3D; var a: Actor; var pos := Vector3(0, 0, 8); var vel := Vector3.ZERO; var face := Vector3(0, 0, -1); var pts: Array = []; var near = null; var tip: PanelContainer; var tl: Label; var first := false; var M: Main; var cp := Vector3.ZERO; var info: Label; var t := 0.0
func _ready() -> void:
	M = Game.main; world = World.new(); add_child(world); world.build("sect", 7, minf(1.0, .28 + .18 * Game.S.yin.size())); cam = world.setup_camera(); cam.fov = 42; Fx.root = self; Fx.cam = cam
	a = Actor.make("hero_" + Game.S.sex, 1.82); add_child(a); a.hold("sword_jian"); a.position = pos; cp = pos
	if ResourceLoader.exists("res://assets/env/furnace.glb"): world.put("furnace", Vector3(-10.5, 0, -5), .5, 1.0, 1.3)
	else: world.put("burner", Vector3(-10.5, 0, -5), 0, 2.0, 1.3)
	npc("master", Vector3(0, 0, -10.5), "陆怀素", "Idle", m_master); npc("suwenhe", Vector3(-8.0, 0, -5), "苏问荷", "Idle_Talking", m_su)
	if Game.S.yin.size(): npc("peizhao", Vector3(8.5, 0, 6.5), "裴照", "Idle_FoldArms", m_pei)
	pt(Vector3(-10.5, 0, -5), "丹炉", "炼丹", func(): M.modal += 1; _alch(), 3.0); pt(Vector3(9, 0, -9), "藏经石", "整理功法", func(): M.open_bag(0), 3.0)
	world.put("corridor", Vector3(19.5, 0, -7), -1.15, .85); pt(Vector3(14, 0, -1.5), "登天梯", "登楼试炼", func(): if Game.S.yin.size() < 1: M.note("登天梯", "石阶前拦着一根褪色的红绳。师父说，等你带回第一枚印，再来试这座天梯。") else: M.tower(), 2.6)
	world.put("stele", Vector3(15.6, 0, -2.5), -.8, .8, 1.0)
	pt(Vector3(-13, 0, 4), "蒲团", "闭关修行", m_med, 2.4); var m := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = .7; c.bottom_radius = .8; c.height = .28; m.mesh = c; m.material_override = Kit.mat(null, Color(.72, .56, .34)); m.position = Vector3(-13, .14, 4); add_child(m)
	pt(Vector3(0, 0, 17), "山门", "下山历练", m_map, 3.6)
	for x in pts: var l := Label3D.new(); l.text = x.n; l.font = UI.ft; l.font_size = 60; l.pixel_size = .0085; l.billboard = 1; l.modulate = Color(.12, .12, .14); l.outline_modulate = Color(.96, .94, .88); l.outline_size = 14; l.no_depth_test = true; l.position = x.p + Vector3(0, x.h, 0); add_child(l); x.l = l
	_hud()
func pt(p: Vector3, n: String, d: String, cb: Callable, r := 2.4, h := 2.4) -> void: pts.append({"p": p, "n": n, "d": d, "cb": cb, "r": r, "h": h})
func npc(id: String, p: Vector3, n: String, an: String, cb: Callable) -> void:
	var c := Actor.make(id, {"master": 1.78, "suwenhe": 1.68, "peizhao": 1.88}[id]); add_child(c); c.position = p; c.rotation.y = 0.0 if id != "peizhao" else -1.2; c.play(an); world.obstacles.append([Vector2(p.x, p.z), .55]); pt(p, n, "交谈", cb, 2.5, 2.35); pts[-1].a = c
func _hud() -> void:
	var L := CanvasLayer.new(); L.layer = 5; add_child(L); var R := UI.full(Control.new()); R.theme = UI.theme(); R.mouse_filter = 2; L.add_child(R)
	var p := UI.panel("panel", 26); p.position = Vector2(26, 22); R.add_child(p); info = UI.label("", 21); p.add_child(info)
	var h := UI.hb(6); var hp := UI.panel("panel", 12); hp.set_anchors_preset(Control.PRESET_TOP_RIGHT); hp.grow_horizontal = 0; hp.position = Vector2(-26, 22); R.add_child(hp); hp.add_child(h); h.add_child(UI.btn("行囊 Tab", func(): if M.modal == 0: M.open_bag(), 22, 120)); h.add_child(UI.btn("暂歇 Esc", func(): if M.modal == 0: M.pause(), 22, 120)); for b in h.get_children(): b.focus_mode = 0
	tip = UI.panel("dark", 20); tip.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); tip.grow_horizontal = 2; tip.position.y = -130; tl = UI.label("", 26, UI.PAPER, true); tip.add_child(tl); R.add_child(tip); tip.visible = false; upd()
func upd() -> void:
	var S: Dictionary = Game.S; var nx := Data.need_exp(S.L); info.text = "%s　%s\n修为 %d / %d\n年岁 %d　寿元 %d\n灵石 %d　印 %d / 4" % [S.name, Data.realm_name(S.L), S.exp, nx, int(S.age), Game.lifespan(), S.stones, mini(4, S.yin.size())]
	if Game.can_minor(): info.text += "\n修为已满，可在蒲团上精进"
	elif Game.can_major(): info.text += "\n已至瓶颈，可向师父请教突破"
func _process(dt: float) -> void:
	t += dt; var mv := Input.get_vector("left", "right", "up", "down") if M.modal == 0 else Vector2.ZERO; var w := Vector3(mv.x, 0, mv.y); vel = vel.lerp(w * 6.6, minf(1, dt * 12)); pos += vel * dt; for o in world.obstacles:
		var d := Vector2(pos.x, pos.z) - (o[0] as Vector2); var m: float = o[1] + .4
		if d.length() < m and d.length() > .01: d = d.normalized() * m; pos.x = o[0].x + d.x; pos.z = o[0].y + d.y
	var L := Vector2(pos.x, pos.z).length(); if L > 21: pos *= 21 / L
	pos.z = minf(pos.z, 18.0)
	if w.length() > .1: face = w.normalized(); a.play("Jog_Fwd", 1.1)
	else: a.play("Idle")
	a.position = pos; a.rotation.y = lerp_angle(a.rotation.y, atan2(face.x, face.z), minf(1, dt * 12)); RenderingServer.global_shader_parameter_set("g_player", pos)
	cp = cp.lerp(pos, 1 - exp(-dt * 5)); cam.position = cp + Vector3(0, 5.0, 12.5); cam.rotation = Vector3(-.235, 0, 0)
	for x in pts: x.l.visible = cam.position.z - x.p.z > 5.5
	near = null; var bd := 99.0
	for x in pts:
		var d: float = x.p.distance_to(pos)
		if x.has("a"): x.a.rotation.y = lerp_angle(x.a.rotation.y, atan2(pos.x - x.p.x, pos.z - x.p.z) if d < 5 else 0.0, minf(1, dt * 4))
		if d < x.r and d < bd: bd = d; near = x
	tip.visible = near != null and M.modal == 0
	if near: tl.text = "E　%s" % near.d
	if near and M.modal == 0 and Input.is_action_just_pressed("use"): Snd.play("click", -10); near.cb.call()
	if Engine.get_process_frames() % 20 == 0: upd()

func m_map() -> void: var m := MapView.new(); m.main = M; m.theme = M.root.theme; M.root.add_child(m); M.modal += 1; m.tree_exited.connect(func(): M.modal = maxi(0, M.modal - 1))
func _alch() -> void: M.modal -= 1; var m := Alchemy.new(); m.main = M; m.theme = M.root.theme; M.root.add_child(m); M.modal += 1; m.tree_exited.connect(func(): M.modal = maxi(0, M.modal - 1))

func talk(id: String) -> bool:   # 播放未看过的对话
	var S: Dictionary = Game.S; var n := mini(4, S.yin.size()); var k: int = S.talked.get(id, -1)
	if k < n and Story.TALK[id][n].size():
		S.talked[id] = n; await M.say(Story.TALK[id][n]); return true
	for th in Story.LOVE[id]:
		if S.love[id] >= th and not Game.flag("lv_%s_%d" % [id, th]):
			S.flags["lv_%s_%d" % [id, th]] = true; await M.say(Story.LOVE[id][th])
			match [id, th]:
				["suwenhe", 2]: S.pills.huiyuan += 3; M.toast("获得回元丹三枚")
				["suwenhe", 4]: S.life_bonus += 6; M.toast("寿元增加六年")
				["peizhao", 3]: S.flags.pei_ally = true
				["master", 2]: var ar := Game.random_art(6, .3); M.toast("获得功法：" + Game.info(ar).n)
				["master", 4]: S.legacy.atk += 6; S.legacy.hp += 6; M.toast("攻击与气血提高")
			Game.save(); return true
	return false
func gift(id: String) -> void:
	var S: Dictionary = Game.S
	if S.flags.get("gift_" + id, -1) == S.runs: await M.note("赠礼", "今日已经送过了。等下次历练回来，再带些新的东西罢。"); return
	var ks := Data.HERBS.keys(); var o := []; for k in ks: o.append([Data.HERBS[k] + " 三份", S.herbs[k] >= 3, "现有 %d" % S.herbs[k]])
	o.append(["算了"]); var i := await M.choose("赠礼", "挑些途中采来的药材送出去。", o)
	if i >= ks.size(): return
	S.herbs[ks[i]] -= 3; S.flags["gift_" + id] = S.runs; S.love[id] += 1; Snd.play("gain", -6); await M.say([{"master": ["master", "难为你在外头还惦记着我这把老骨头。放在案上罢，我晚些煎了喝。"], "suwenhe": ["suwenhe", "这几株长得真好，根须都没有断。你是不是在路上一直用手护着？"], "peizhao": ["peizhao", "……我又不缺这个。算了，留下罢，扔了可惜。"]}[id]]); Game.save()
func m_master() -> void:
	if await talk("master"): return
	var k := await M.choose("陆怀素", ["师父坐在大殿前，手里捧着一杯早已凉透的茶。", "师父正低头擦拭一支旧画笔，听见脚步声才抬起头来。"].pick_random(), [["请教突破之法", Game.can_major(), "" if Game.can_major() else "修为尚未圆满"], ["请师父指点武学"], ["赠礼"], ["告退"]])
	match k: 
		0: M.breakthrough()
		1: await M.say([["master", Story.TIPS.pick_random()]])
		2: await gift("master")
func m_su() -> void:
	if await talk("suwenhe"): return
	var k := await M.choose("苏问荷", "丹房的炉火烧得正旺，苏问荷挽着袖子，正往里头添柴。", [["开炉炼丹"], ["买些药材", Game.S.stones >= 24, "灵石 24，各得一份"], ["赠礼"], ["告辞"]])
	match k:
		0: M.modal += 1; _alch()
		1: Game.S.stones -= 24; for h in Game.S.herbs: Game.S.herbs[h] += 1
		2: await gift("suwenhe")
	if k == 1: Snd.play("gain", -6); M.toast("五种药材各添一份"); Game.save()
func m_pei() -> void:
	if await talk("peizhao"): return
	var k := await M.choose("裴照", "裴照靠着石栏擦剑，看见你走近，往旁边让了半步。", [["切磋剑法", true, "胜后得修为"], ["赠礼"], ["告辞"]])
	if k == 1: await gift("peizhao")
	if k == 0:
		if Game.S.flags.get("spar", -1) == Game.S.runs: await M.say([["peizhao", "今天到此为止。再打下去，苏问荷又要骂我把石板踩裂了。"]]); return
		M.spar()
func m_med() -> void:
	if Game.can_minor():
		Game.minor(); Snd.play("levelup"); Fx.ring(pos, 5, Color(.9, .75, .35)); Fx.burst(pos + Vector3.UP, Color(.95, .85, .5), 36, 6, .5, 1.0, 1, 2); await M.note("精进", "真气在经脉间走完最后一个周天，你睁开眼时，天色已经亮了。\n\n修为已至%s。%s" % [Data.realm_name(Game.S.L), "\n如今可以同时修习更多神通与心法。" if Game.S.L in [3, 6] else ""]); return
	var y := maxi(2, int(Game.lifespan() * .04)); var g := int(Data.need_exp(Game.S.L) * .34); var k := await M.choose("闭关", "在蒲团上静坐，修为会慢慢增长，岁月也会一并流走。\n\n余下的寿元还有 %d 年。" % int(Game.left()), [["闭关 %d 年" % y, Game.left() > y, "修为约增 %d" % g], ["起身"]])
	if k == 0: await M.fout(); Game.pass_time(y); var got := Game.add_exp(g); Game.save(); M.fin(); await M.note("出关", "山上的桃树又开过了几回。你推开门，日光有些刺眼。\n\n修为增加 %d，年岁增长 %d。" % [got, y])
