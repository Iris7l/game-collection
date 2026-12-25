extends "res://tests/arc.gd"
## 乱点：随机按界面上的按钮、快捷键，随机对人下命令，边点边推进世界
func _ready() -> void:
	var sd := int(OS.get_cmdline_user_args()[0])
	Main.boot = {"seed": sd, "start": sd % 4, "hud": true}
	m = Main.new()
	add_child(m)
	m.set_process(false)
	seed(sd)
	G.money = 3000
	G.stock = {"木料": 200, "废铁": 100, "粗布": 30, "铁锭": 20, "口粮": 60, "绷带": 20}
	var used := {}
	var t0 := Time.get_ticks_msec()
	var n := 0
	var keys := [KEY_J, KEY_I, KEY_B, KEY_M, KEY_L, KEY_K, KEY_H, KEY_X, KEY_T, KEY_C, KEY_TAB, KEY_0, KEY_1, KEY_ESCAPE, KEY_R, KEY_F]
	while Time.get_ticks_msec() - t0 < 50000 and not G.us().is_empty():
		n += 1
		var h: Hud = m.hud
		var r := randf()
		if r < 0.15:
			var e := InputEventKey.new()
			e.physical_keycode = keys[randi() % keys.size()]
			e.pressed = true
			h._key(e)
		elif r < 0.45:
			var x: Actor = G.actors.values()[randi() % G.actors.size()]
			var us: Actor = G.act(G.us()[randi() % G.us().size()].id)
			if randf() < 0.5: tele(us, x.position + Vector3(1.5, 0, 0))
			h.select([us])
			h.target = x
			h._target()
			if randf() < 0.5 and x.up() and x != us and x.p.race != "背船蟹" and x.p.race != "盐虱": m.talk(us, x)
		else:
			var bs := h.root.find_children("*", "BaseButton", true, false).filter(func(b): return b.is_visible_in_tree() and not b.disabled and not b.is_queued_for_deletion() and not (b is Button and b.text in ["退出", "退出游戏", "回到标题", "读取", "读档", "重新开始"] or b is Button and "标题" in b.text))
			if bs:
				var b: BaseButton = bs[randi() % bs.size()]
				if b is Button: used[b.text] = used.get(b.text, 0) + 1
				if b is OptionButton: b.item_selected.emit(randi() % b.item_count)
				else: b.pressed.emit()
			for w in h.root.find_children("*", "Slider", true, false): if randf() < 0.1: w.value = randf_range(w.min_value, w.max_value)
			if h.place and randf() < 0.5:
				h.place.pos = World.on_ground(Vector3(randf_range(150, 300), 0, randf_range(120, 260)))
				if m.world_api.check(h.place.n if h.place.has("n") else "帐篷", h.place.pos, 0.0) == "": m.world_api.put(h.place.n if h.place.has("n") else "帐篷", h.place.pos, 0.0)
		await get_tree().process_frame
		await run(randf_range(0.2, 2.5))
	print("乱点 ", n, " 次，按过 ", used.size(), " 种按钮，过了%.2f天，剩%d人" % [G.day, G.us().size()])
	print(used.keys())
	get_tree().quit()
