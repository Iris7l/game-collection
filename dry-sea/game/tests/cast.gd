extends Node3D
## 角色检视：-- 输出.jpg 组名
func _ready() -> void:
	var a := OS.get_cmdline_user_args(); var r := RandomNumberGenerator.new(); r.seed = 5
	var e := WorldEnvironment.new(); e.environment = Environment.new(); e.environment.background_mode = Environment.BG_COLOR; e.environment.background_color = Color(0.42, 0.42, 0.41); e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.environment.ambient_light_color = Color(0.6, 0.65, 0.72); e.environment.ambient_light_energy = 0.55; e.environment.tonemap_mode = Environment.TONE_MAPPER_ACES; add_child(e)
	var s := DirectionalLight3D.new(); s.rotation = Vector3(-0.7, 0.6, 0); s.light_energy = 1.7; s.shadow_enabled = true; add_child(s)
	var g := MeshInstance3D.new(); g.mesh = PlaneMesh.new(); g.mesh.size = Vector2(60, 60); add_child(g); var gm := StandardMaterial3D.new(); gm.albedo_color = Color(0.45, 0.42, 0.37); g.material_override = gm
	var set_: Array = {"a": [["盐政司", "", "布", "砍刀", "男"], ["盐政司", "", "甲片", "长柄", "男"], ["盐政司", "提举", "板甲", "砍刀", "女"], ["拆船帮", "", "布", "短刃", "男"], ["拆船帮", "", "皮", "重锤", "女"], ["拆船帮", "", "甲片", "重锤", "男"]],
		"b": [["", "", "布", "徒手", "男"], ["", "", "布", "徒手", "女"], ["", "", "布", "短刃", "男"], ["", "", "皮", "弩", "女"], ["", "", "布", "徒手", "男"], ["盐政司", "书吏", "布", "徒手", "女"]]}["a" if a[1] in ["a", "anim"] else "b"]
	var an := ["Sword_Idle", "Walk_Loop", "Sword_Regular_A", "Jog_Fwd_Loop", "Sword_Attack", "Sword_Block"] if a[1] == "anim" else ["Idle_Loop", "Idle_FoldArms_Loop", "Idle_Loop", "Idle_Loop", "Idle_Talking_Loop", "Idle_Loop"]
	for i in 6:
		var d: Array = set_[i]; var p := Person.make(20, r, d[3], d[2]); p.faction = d[0]; p.role = d[1]; p.sex = d[4]
		if a[1] == "hurt":
			p.hp["左臂"] = -20; p.hp["胸"] = 30; p.bandaged["左臂"] = 0.7; p.hp["头"] = 45; p.bandaged["头"] = 0.5
			if i == 1: p.lost["右臂"] = "铁制"
			if i == 2: p.lost["左腿"] = "木制"
			if i == 3: p.lost["左腿"] = "铁制"; p.lost["左臂"] = "木制"
			if i == 4: p.lost["右臂"] = ""; p.race = "礁裔"
			if i == 5: p.race = "渊民"; p.hp["右腿"] = 5; p.bandaged["右腿"] = 0.5; p.blood = 45
		if a[1] == "b" and i == 0: p.look.pack = true
		Look.roll(p, r); var l := Look.new(); add_child(l); l.setup(p); l.position.x = (i - 2.5) * 1.15; l.weapon(p.weapon, a[1] == "anim" or i % 2 == 0); l.play(an[i], 1.0, 0.0); l.tick(0.3, a[1] == "anim")
	var c := Camera3D.new(); c.fov = 13; add_child(c); c.position = Vector3(0.6, 1.5, 9.6); c.look_at(Vector3(0, 0.95, 0))
	if a[1] == "face": c.fov = 4.2; c.position = Vector3(0.3, 1.75, 9.6); c.look_at(Vector3(-0.5, 1.50, 0))
	for i in 3: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg(a[0], 0.93); get_tree().quit()
