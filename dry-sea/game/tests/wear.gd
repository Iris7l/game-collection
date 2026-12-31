extends Node3D
## 看衣服。参数：输出.jpg 男|女 衣,衣/衣,衣/… 动作[:秒],动作…  [背]。每人一套，动作轮着来；写“绷带_左臂”就是那里受伤包好了
func _ready() -> void:
	RenderingServer.render_loop_enabled = false
	var a := OS.get_cmdline_user_args(); var r := RandomNumberGenerator.new(); r.seed = 11
	var e := WorldEnvironment.new(); e.environment = Environment.new(); e.environment.background_mode = Environment.BG_COLOR; e.environment.background_color = Color(0.42, 0.42, 0.41)
	e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.environment.ambient_light_color = Color(0.6, 0.65, 0.72); e.environment.ambient_light_energy = 0.5; e.environment.tonemap_mode = Environment.TONE_MAPPER_ACES; add_child(e)
	var s := DirectionalLight3D.new(); s.rotation = Vector3(-0.7, 0.9, 0); s.light_energy = 1.8; s.shadow_enabled = true; add_child(s)
	var sets := a[2].split("/"); var acts := a[3].split(","); var cs := ["麻", "褪蓝", "泥褐", "藻绿", "锈红", "灰麻", "土黄"]; var n := maxi(sets.size(), acts.size())
	for i in n:
		var p := Person.make(20, r, "徒手", "布"); p.faction = "平民"; p.sex = a[1]; Look.roll(p, r); p.look["壮"] = 0.2; p.look["瘦"] = 0.0; p.look["胖"] = 0.0; p.look.tall = 1.0
		p.look.dress = []; var k := i
		for d in sets[i % sets.size()].split(","):
			if d.begins_with("绷带_"): p.bandaged[d.substr(3)] = 0.6; p.hp[d.substr(3)] = 30.0
			else: p.look.dress.append([d, cs[k % cs.size()], ""]); k += 1
		var l := Look.new(); add_child(l); l.setup(p); l.position.x = (i - (n - 1) * 0.5) * 0.95; l.rotation.y = 0.3 + (PI if a.size() > 4 else 0.0)
		var q := acts[i % acts.size()].split(":"); l.play(q[0], 1.0, 0.0); l.tick(float(q[1]) if q.size() > 1 else 0.3)
	var c := Camera3D.new(); c.fov = 2.0 * rad_to_deg(atan(1.0 / 9.0)); c.keep_aspect = Camera3D.KEEP_HEIGHT; add_child(c); c.position = Vector3(0, 1.35, 9.0); c.look_at(Vector3(0, 0.93, 0))
	RenderingServer.render_loop_enabled = true
	for i in 3: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg(a[0], 0.93); get_tree().quit()
