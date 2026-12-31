extends Node
## 按剧本玩并截图。参数：输出目录 剧本名
var m: Main
var out := ""
func _ready() -> void:
	var a := OS.get_cmdline_user_args()
	out = a[0]
	Opt.v["提示"] = 0.0
	if a[1] == "title":
		add_child(load("res://title.tscn").instantiate())
		if a.size() > 2: get_child(0).ui.visible = false
		await snap("t", 8)
		get_tree().quit()
		return
	Main.boot = {"seed": 5, "start": 1, "demo": true}
	m = Main.new()
	add_child(m)
	await get_tree().process_frame
	await call(a[1])
	get_tree().quit()
func run(sec: float) -> void:   ## 不画，只推进
	m.set_process(false)
	var n := int(sec / 0.05)
	for i in n:
		m.n += 1
		Actor.frame = m.n
		m.advance(0.05)
		m.fx.tick(0.05, 0.05)
		Nav.pump()
	m.set_process(true)
func at(q: Vector3, dist: float, yaw := 0.6, tilt := 0.0) -> void:
	m.cam.follow = null
	m.cam.jump(World.on_ground(q))
	m.cam.dist = dist
	m.cam.want = dist
	m.cam.yaw = yaw
	m.cam.tilt = tilt
func snap(n: String, k := 5) -> void:
	for i in k: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg(out + "/" + n + ".jpg", 0.9)
	print("图 ", n, " ", Time.get_ticks_msec())
func us() -> Array: return G.us().map(func(p): return G.act(p.id))
func first() -> void:
	run(8.0)
	at(Vector3(-104, 0, 74), 14.0, 0.5)
	await snap("a1", 9)
	at(Region.SQUARE, 48.0, 0.3)
	await snap("a2", 8)
func beast() -> void:
	at(Vector3(330, 0, 175), 16.0, 0.4)
	run(1.0)
	for x in G.actors.values():
		if x.p.race == "背船蟹":
			at(x.position, 15.0, x.yaw + 0.6)
			break
	await snap("b1", 8)
	var q := Vector3(330, 0, 178)
	for x in G.actors.values():
		if x.p.race == "盐虱":
			q = x.position
			break
	at(q, 5.0, 0.4)
	await snap("b2", 7)
func fight() -> void:
	var c := Vector3(60, 0, 62)
	var i := 0
	var cnt := 0
	for x: Actor in G.actors.values():
		if x.p.faction in ["盐政司", "拆船帮"] and x.p.squad in ["巡盐队", "拆船队"]:
			x.position = Nav.snap(World.on_ground(c + Vector3(3.5 if x.p.faction == "盐政司" else -3.5, 0, cnt % 7 * 1.6 - 4)))
			cnt += 1
	at(c, 11.0, 0.2)
	await snap("_", 5)
	run(4.0)
	await snap("f1", 4)
	run(5.0)
	await snap("f2", 4)
	at(c, 26.0, 0.9)
	await snap("f3", 4)
func ui() -> void:
	run(1.0)
	at(Vector3(-104, 0, 74), 12.0, 0.5)
	await snap("u1", 6)
	for k in ["工作", "行囊", "建造", "地图", "势力"]:
		m.hud.open(k)
		await snap("u_" + k, 2)
func talk() -> void:
	var o: Array = us()
	for x in G.actors.values():
		if x.p.role == "掌柜":
			o[0].position = x.position + Vector3(1.4, 0, 0.6)
			m.hud.target = x
			m.hud._target()
			at(x.position, 9.0, 0.8)
			m.cam.fresh = true
			await snap("t0", 6)
			m.talk(o[0], x)
			await snap("t1", 5)
			return
func night() -> void:
	G.day = 0.88
	run(3.0)
	at(Region.SQUARE, 26.0, 0.4)
	await snap("n1", 9)
## 一条完整流程：打输、被关、越狱、招人、建据点、守一次（无画面）
func say(s: String) -> void: print("〔%.2f天〕%s" % [G.day, s])
## 直接发真实的鼠标键盘事件，走玩家会走的路
func click(q: Vector2, b := MOUSE_BUTTON_LEFT) -> void:
	for d in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = b
		e.pressed = d
		e.position = q
		e.global_position = q
		get_viewport().push_input(e, true)
func key(k: int) -> void:
	for d in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.pressed = d
		get_viewport().push_input(e, true)
func input() -> void:
	run(0.5)
	var x: Actor = us()[0]
	at(x.position, 16.0, 0.6)
	await snap("i0", 4)
	var cam3 := get_viewport().get_camera_3d()
	click(cam3.unproject_position(us()[1].position + Vector3(0, 1, 0)))
	await get_tree().process_frame
	print("图 左键选中 ", m.hud.sel.map(func(a): return a.p.name))
	var y: Actor = us()[1]
	var from := y.position
	click(cam3.unproject_position(from + Vector3(6, 0, 4)), MOUSE_BUTTON_RIGHT)
	await get_tree().process_frame
	run(4.0)
	print("图 右键走了 %.1f 米" % y.position.distance_to(from))
	key(KEY_SPACE)
	await get_tree().process_frame
	print("图 空格暂停 ", G.paused)
	m.hud.open("建造")
	m.hud.shut() if m.hud.has_method("shut") else null
	await snap("i1", 3)
func base() -> void:
	var c := Vector3(238, 0, 196)
	for i in us().size(): us()[i].position = World.on_ground(c + Vector3(i * 1.5, 0, 9))
	var k := 0
	for n in ["仓棚", "卤井", "盐池", "苗圃", "灶房", "织棚", "冶炉", "铁匠铺", "通铺屋", "弩塔", "帐篷", "木桩"]:
		m.world_api.put(n, World.on_ground(c + Vector3((k % 4) * 13 - 20, 0, (k / 4) * 13 - 16)), 0.0, true)
		k += 1
	run(14.0)
	at(c, 42.0, 0.7)
	await snap("h1", 7)
	at(c + Vector3(4, 0, 0), 16.0, 0.4)
	await snap("h2", 5)
func indoor() -> void:
	for x in G.actors.values():
		if x.p.role == "掌柜":
			us()[0].position = x.position + Vector3(1.4, 0, 0.6)
			at(x.position, 13.0, 0.8)
			await snap("r1", 7)
			break
func jail() -> void:
	at(Vector3(-124, 4, 1), 14.0, 0.7)
	run(1.0)
	await snap("j1", 6)
func body() -> void:
	var u := us()
	var c := World.on_ground(Vector3(-80, 0, 100))
	for i in 3:
		u[i].position = c + Vector3(i * 1.3 - 1.3, 0, 0)
		u[i].brain.order = {"k": "守", "pos": u[i].position}
		u[i].yaw = 0.3
	u[0].p.lost["左臂"] = "铁制"
	u[0].p.hp["胸"] = 20.0
	u[0].p.bandaged["胸"] = true
	u[1].p.lost["右臂"] = ""
	u[1].p.hp["头"] = 10.0
	u[1].p.bandaged["头"] = true
	u[2].p.lost["右腿"] = "木制"
	u[2].p.hp["左臂"] = -20.0
	u[2].p.bleed["左臂"] = 0.5
	for x in u:
		if x.look is Look: x.look.refresh()
	at(c, 5.0, 0.3)
	await snap("w1", 7)
func camp() -> void:
	at(Region.CAMP, 40.0, 0.6)
	run(4.0)
	await snap("c1", 8)
func water() -> void:
	G.flood.state = "满"
	G.flood.next = G.day - 0.3
	G.flood.peak = 1.4
	at(Vector3(100, 0, 90), 60.0, 0.4)
	run(1.0)
	await snap("f0", 8)
func back() -> void:
	var u := us()
	var c := World.on_ground(Vector3(-80, 0, 100))
	var w := ["砍刀", "长柄", "弩"]
	for i in 3:
		u[i].position = c + Vector3(i * 1.1 - 1.1, 0, 0)
		u[i].yaw = 1.2 + i * 0.9
		u[i].p.weapon = w[i]
		u[i].look.weapon(w[i], false)
	run(0.3)
	G.paused = true
	m.hud.root.visible = false
	for i in 3:
		u[i].position = c + Vector3(i * 1.1 - 1.1, 0, 0)
		u[i].yaw = 1.2 + i * 0.9
		u[i].rotation.y = u[i].yaw
	at(c, 3.4, 0.3)
	await snap("k1", 7)
func bed() -> void:   # 重伤的人躺床上，隔一阵拍一张，姿势应该不动
	var x: Actor = us()[0]
	var y: Actor = us()[1]
	var b: Array = m.world_api.spots("底舱旅店", "bed")
	for t in [[x, b[0]], [y, b[1]]]:
		var a: Actor = t[0]
		a.p.hp["腹"] = 20.0
		a.p.hp["左臂"] = -5.0
		a.p.hp["右臂"] = 8.0
		a.p.hp["左腿"] = 12.0
		for q in ["腹", "左臂", "左腿"]: a.p.bandage(q, 30.0)
		a.position = t[1].pos
		a.brain.command({"k": "歇", "t": t[1]})
	run(4.0)
	at(x.position, 4.2, 0.8 + PI, 0.5)
	m.hud.select([x])
	await snap("d1", 10)
	var q0 := x.look.sk.get_bone_pose_rotation(x.look.bones["spine_01"]) as Quaternion
	run(30.0)
	var hd: Vector3 = x.look.sk.get_bone_global_pose(x.look.bones["Head"]).origin
	var ft: Vector3 = x.look.sk.get_bone_global_pose(x.look.bones["foot_l"]).origin
	print("头 %s 脚 %s 床位 %s 朝 %.2f 床朝 %.2f" % [hd, ft, b[0].pos, x.yaw, b[0].rot])
	if hd.y > 0.5: print("SCRIPT ERROR 没躺下")
	print("躺床三十秒，脊骨转了 %.3f 弧度，站位 %s" % [q0.angle_to(x.look.sk.get_bone_pose_rotation(x.look.bones["spine_01"])), Actor.S.keys()[x.st]])
	await snap("d2", 6)
func street() -> void:
	run(6.0)
	var i := 0
	for a in G.actors.values():   # 把城里的平民拢到一处看长相
		if a.p.faction == "平民" and i < 16:
			a.brain.drop()
			a.position = World.on_ground(Region.SQUARE + Vector3(i % 8 * 1.3 - 4.5, 0, 6 + i / 8 * 1.7))
			a.yaw = 0.5
			a.rotation.y = 0.5
			a.st = Actor.S.WORK
			a.work_anim = ["站甲", "站乙", "站丙"][i % 3]
			a.brain.wait = 99.0
			i += 1
	at(Region.SQUARE + Vector3(0, 0, 7), 8.0, 0.5, 0.0)
	m.hud.root.visible = false
	await snap("s1", 12)
	at(Region.SQUARE + Vector3(1.2, 0.0, 6.6), 3.4, 0.5, 0.0)
	await snap("s2", 8)
func toll() -> void:   ## 有人上门要钱
	var c := Vector3(238, 0, 196)
	for i in us().size(): us()[i].position = World.on_ground(c + Vector3(i * 1.5, 0, 0))
	for n in [["仓棚", 0, 10], ["灶房", 14, 8], ["帐篷", 0, 24], ["盐池", -14, 12]]: m.world_api.put(n[0], World.on_ground(c + Vector3(n[1], 0, n[2])), 0.0, true)
	G.store = {"口粮": 40}
	G.money = 900
	run(2.0)
	for i in 4000:
		if G.base.raid: break
		m.director._base_raid()
	var l: Array = m.director.members("讨债队")
	for i in l.size(): G.act(l[i].id).position = World.on_ground(c + Vector3(24 + i % 3 * 1.4, 0, -6 + i / 3 * 1.5))
	for i in 900:
		if G.base.raid.get("talk", "") == "等": break
		m.advance(0.1)
	var o: Actor = G.act(l[0].id)
	us()[0].brain.command({"k": "谈", "t": o.p.id})
	for i in 600:
		if m.hud.dlg: break
		m.advance(0.1)
	at(o.position, 9.0, 0.6, 0.3)
	await snap("t1", 7)
