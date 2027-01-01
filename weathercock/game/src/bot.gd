class_name Bot extends Node
# plays the real game through its own inputs. args: --bot=<scenario> --out=<dir>
var g
var out := "/tmp/bot/"
var target = null
var near := 6.0
var mode := "fly"
var log_t := 0.0
var clock := 0.0
var fast := false
var lead := 0.0
var stuck := 0.0
var lastp := Vector3.ZERO
var ups := 0
func say(s: String) -> void:
	print("BOT %6.1f  %s" % [clock, s])
func think(dt: float) -> void:
	clock += dt
	var p: Player = g.pl
	if g.ui.busy and not g.fast_dialog:
		g.ui.skip()
	if false and g.run and OS.get_cmdline_user_args().has("--v") and int(clock*2) != int((clock-dt)*2):
		say("i %d pos %s spd %.0f st %d f %.1f ring %s lost %.1f" % [g.run.i, p.position, p.spd, p.st, p.feathers, g.run.rings[mini(g.run.i, g.run.rings.size()-1)].p, g.run.lost])
	if OS.get_cmdline_user_args().has("--v") and int(clock) != int(clock-dt):
		say("pos %s spd %.0f st %d f %.1f up %.1f lift %.1f tgt %s" % [p.position, p.spd, p.st, p.feathers, p.updraft, p.lift, target])
	if target == null or p.locked:
		return
	var tp: Vector3 = target.call() if target is Callable else target
	if not p.flying():
		p.aim_yaw = atan2(-(tp.x-p.position.x), -(tp.z-p.position.z))
		if p.feathers >= p.total and p.land_t >= 1:
			p.auto.jump = true
		return
	var d := tp - p.position
	var flat := Vector2(d.x, d.z).length()
	var pit := atan2(d.y, maxf(flat, 1.0))
	var f := Vector3(-sin(p.yaw), 0, -cos(p.yaw))
	for k in [1.0, 2.0, 3.0]:
		var q: Vector3 = p.position + f*p.spd*k*.8
		var need: float = g.world.surface_y(q.x, q.z) + 5.0 - (p.position.y + p.vel.y*.0)
		if mode != "low" and need > 0 and flat > p.spd*k*.5:
			pit = maxf(pit, atan2(need, p.spd*k*.8) + .12)
	var climb := d.y > 2.0 or p.alt < 5.0 or pit > .1
	p.auto.yaw = atan2(-d.x, -d.z)
	p.auto.pit = clampf(pit - .04, -1.1, .7) if p.spd > 15 or pit < 0 else clampf(pit, -.5, .08)
	if p.flap_t > .7 and p.feathers >= 1 and climb and (pit > .06 or p.alt < 4):
		p.auto.jump = true
		ups += 1
	if fast and p.gift.dash and p.dash_t > 1.5 and p.feathers > 2 and p.spd < 30:
		p.auto.dash = true
	if p.position.distance_to(lastp) < 2.0:
		stuck += dt
		if stuck > 3.0:
			p.auto.jump = true
			p.aim_yaw += .8
			stuck = 0
	else:
		lastp = p.position
		stuck = 0
func fly(t, r := 6.0, limit := 60.0) -> bool:
	target = t
	var t0 := clock
	while clock - t0 < limit:
		await g.get_tree().physics_frame
		var tp: Vector3 = t.call() if t is Callable else t
		if g.pl.position.distance_to(tp) < r:
			return true
	say("TIMEOUT to %s from %s" % [str(t.call() if t is Callable else t), g.pl.position])
	return false
func soar(c: Vector3, top: float) -> void:
	var a := 0.0
	var t0 := clock
	while g.pl.position.y < top and clock - t0 < 25:
		a += .03
		target = Vector3(c.x + cos(a)*6, g.pl.position.y + 1.2, c.z + sin(a)*6)
		await g.get_tree().physics_frame
	say("soared to %.0f in %.0f s" % [g.pl.position.y, clock - t0])
func until(c: Callable, limit := 40.0) -> bool:
	var t0 := clock
	while clock - t0 < limit:
		await g.get_tree().physics_frame
		if c.call():
			return true
	say("TIMEOUT until")
	return false
func shot(n: String, wait := 0) -> void:
	for i in wait:
		await g.get_tree().process_frame
	RenderingServer.render_loop_enabled = true  # needs --fixed-fps 60; off between shots to save CPU
	for i in 3:
		await g.get_tree().process_frame
	await RenderingServer.frame_post_draw
	g.get_viewport().get_texture().get_image().save_png(out + n + ".png")
	RenderingServer.render_loop_enabled = false
	say("shot " + n)
func land(id: String) -> void:
	target = null
	g.pl.put_perch({"p": g.con.npcs[id].stand if g.con.npcs.has(id) else g.world.site(id), "n": id})
	for i in 40:
		await g.get_tree().physics_frame
func talk(id: String) -> void:
	await land(id)
	var a: Dictionary = g.near_act()
	if not a:
		say("NO ACT at " + id)
		return
	say("talk " + id + " -> " + a.label)
	await a.fn.call()
func wind(w: String) -> void:
	await until(func() -> bool: return g.con.F.has("wind_"+w) and not g.cine, 60)
	say("wind %s: %s" % [w, g.con.F.has("wind_"+w)])
func run(sc: String) -> void:
	if not " ".join(OS.get_cmdline_user_args()).contains("--with="):
		g.save.F.clear()
	g.save.cards = {}
	g.fast_dialog = false
	RenderingServer.render_loop_enabled = false
	g.brief = "--bot=opening" in OS.get_cmdline_user_args()
	g.begin(false)
	g.pl.locked = false
	g.save.F.tut = 1
	for s in sc.split(","):
		say("== " + s)
		await call("do_" + s)
	say("END feathers=%d fps_quality=%d" % [g.pl.total, g.world.quality])
	g.get_tree().quit()
func pt(x: float, z: float, up: float) -> Vector3:
	return Vector3(x, maxf(g.world.surface_y(x, z), 0) + up, z)
func do_flight() -> void:
	await shot("f0_perch", 5)
	g.pl.auto.jump = true
	await fly(pt(10, 340, 12), 9, 25)
	await shot("f1_town")
	await fly(pt(60, 420, 3), 7, 20)
	await shot("f2_quay")
	await fly(pt(200, 330, 5), 7, 25)
	await shot("f3_fields")
	say("top speed %.1f skims best %s" % [g.pl.top_speed, g.save.F.get("best_skim", 0)])
func do_glen() -> void:
	await talk("glen")
func do_west() -> void:
	var n := 0
	var c: Content = g.con
	fast = false
	var t0 := clock
	while not c.F.has("horse_up") and clock - t0 < 300:
		n += 1
		var best := 1e9
		var bi := -1
		for i in c.chalk_pts.size():
			if not c.chalk_hit[i]:
				var v: Vector3 = c.chalk_pts[i] - g.pl.position
				var s: float = v.length() * (1.7 - v.normalized().dot(g.pl.fwd()))
				if s < best and v.length() > 5:
					best = s
					bi = i
		if bi < 0:
			break
		mode = "low"
		await fly(c.chalk_pts[bi] + Vector3.UP*4.0, 6.0, 8)
		mode = "fly"
		if n == 14:
			await shot("w1_chalk")
	say("chalk done after %d legs, up=%s" % [n, c.F.has("horse_up")])
	target = func() -> Vector3: return c.spirits.horse.position + Vector3.UP*2
	await until(func() -> bool: return c.chase.is_empty() or c.chase.k > 3.0, 50)
	await shot("w2_chase")
	await wind("w")
func do_south() -> void:
	for i in 3:
		var h: Node3D = g.world.spinners[i].home
		var f: Vector3 = h.global_basis.z
		for tr in 4:
			if g.con.F.has("mill%d" % i):
				break
			var th: Array = [[322,214],[414,146],[482,292]][i]
			await fly(pt(th[0], th[1], 6), 7, 40)
			await soar(pt(th[0], th[1], 0), h.position.y + 26)
			target = h.position - f*8
			mode = "low"
			if i == 0:
				await until(func() -> bool: return g.pl.position.distance_to(h.position) < 26, 8)
				await shot("s1_mill%d" % tr)
			await until(func() -> bool: return (g.pl.position - h.position).dot(f) < -3 or g.con.F.has("mill%d" % i), 9)
			mode = "fly"
		say("mill %d %s" % [i, g.con.F.has("mill%d" % i)])
	await until(func() -> bool: return not g.con.puffs.is_empty(), 10)
	var t0 := clock
	while g.con.puffs and clock - t0 < 150:
		var n: int = g.con.puffs.size()
		await fly(g.con.puffs[0].p, 5.5, 20)
		if n == 5:
			await shot("s2_cat")
	await wind("s")
func do_north() -> void:
	await fly(g.world.site("organ", 26), 22, 90)
	await shot("n1_organ")
	var c: Content = g.con
	var t0 := clock
	while c.chase.is_empty() and not c.F.has("wind_n") and clock - t0 < 260:
		if c.tune_play >= 0 or c.tune.is_empty():
			target = pt(-430, -300, 26)
			await g.get_tree().physics_frame
			continue
		var i: int = c.tune[c.tune_i]
		var q: Vector3 = c.pipes[i].p
		await fly(q + Vector3.UP*24, 5, 25)
		target = q + Vector3.UP*2
		await until(func() -> bool: return c.tune_play >= 0 or c.tune.is_empty() or c.tune_i >= c.tune.size() or c.tune[c.tune_i] != i or not c.chase.is_empty(), 14)
	say("tune rounds %d" % c.tune_round)
	target = func() -> Vector3: return c.spirits.whale.position + Vector3.UP*9
	await until(func() -> bool: return c.chase.is_empty() or c.chase.k > 3.0, 60)
	await shot("n2_whale")
	await wind("n")
func do_east() -> void:
	var c: Content = g.con
	await fly(g.world.site("grove", 9), 12, 90)
	await fly(g.world.site("grove", 4), 6, 20)
	say("ember %.1f" % g.pl.ember)
	fast = true
	var t0 := clock
	while c.chase.is_empty() and not c.F.has("wind_e") and clock - t0 < 200:
		if g.pl.ember <= 0:
			await fly(g.world.site("grove", 4), 6, 40)
		for l in c.lamps:
			if not l.on:
				await fly(l.p + Vector3.UP*2, 8, 14)
				if c.lamps.find(l) == 3:
					await shot("e1_lamps")
				break
	fast = false
	target = func() -> Vector3: return c.spirits.owl.position + Vector3.UP*2
	await until(func() -> bool: return c.chase.is_empty() or c.chase.k > 3.0, 60)
	await shot("e2_owl")
	await wind("e")
func do_quests() -> void:
	for id in ["pig","cod","gnome","scare","fox","witch","ship"]:
		await talk(id)
		if id in ["pig","scare"]:
			await shot("q_" + id)
	g.pl.launch()
	await fly(g.con.npcs.pig.p + Vector3(0, 8, 0), 9, 60)
	await soar(g.con.npcs.pig.p, g.con.npcs.pig.p.y + 50)
	g.pl.auto.crow = true
	await until(func() -> bool: return g.con.F.has("pig_ok"), 3)
	mode = "low"
	for b in g.con.bells:
		var o: Vector3 = b.p
		await fly(o + Vector3(0, 9, -30), 14, 50)
		for k in 3:
			if not b.hit:
				await fly(o + Vector3(0, 3, 0), 8, 14)
	mode = "fly"
	for r in g.con.ravens:
		if not r.gone:
			await fly(r.p + Vector3(0, 12, 20), 10, 60)
			await fly(r.p + Vector3(0, 3, 0), 6, 14)
	await fly(func() -> Vector3: return g.con.roof(-265, 600) + Vector3(0, 1.5, 0), 2.6, 120)
	for id in ["pig","cod","gnome","scare"]:
		await talk(id)
	say("quests pig %s cod %s gnome %s scare %s" % [g.con.F.has("q_pig"), g.con.F.has("q_cod"), g.con.F.has("q_gnome"), g.con.F.has("q_scare")])
func do_items() -> void:
	var got := 0
	for it in g.con.items.duplicate():
		if it.k in ["fe", "card"]:
			var k: String = it.k + it.id
			var ok := await fly(it.p, it.r + 1.0, 70)
			got += int(ok)
			say("%s %s" % [k, ok])
	say("items reached %d" % got)
func do_clues() -> void:
	for a in g.con.acts.duplicate():
		if a.label == "查看" and a.on.call():
			g.pl.put_perch({"p": a.p + Vector3(0, .1, 0), "n": ""})
			await a.fn.call()
	g.pl.put_perch({"p": g.world.site("stones", 1), "n": ""})
	g.con.crowed(true)
	say("seal %s" % g.con.F.has("seal"))
func do_final() -> void:
	for k in ["w","s","n","e"]:
		if not g.con.F.has("wind_"+k):
			g.con.F["wind_"+k] = 1
			g.awaken(k, Vector2.ZERO, Vector2.ZERO)
	g.con.refresh()
	g.stage_to = 4.0
	g.pl.put_perch({"p": g.world.site("ledge", 1), "n": ""})
	g.cam.snap()
	await shot("z0_storm", 60)
	await fly(g.world.site("observatory", 24), 10, 90)
	say("reached the peak at %s" % g.pl.position)
	g.pl.put_perch({"p": g.world.site("observatory", 16.4), "n": ""})
	target = null
	g.pl.auto = {}
	await shot("z1_peak", 40)
	await g.con.peak()
	g.pl.aim_yaw = PI
	await until(func() -> bool: return absf(wrapf(g.pl.yaw - PI, -PI, PI)) < .2, 8)
	await shot("z2_ask")
	g.pl.auto.crow = true
	await until(func() -> bool: return g.con.F.has("fin"), 5)
	await shot("z3_storm", 200)
	await until(func() -> bool: return not g.cine, 40)
	await fly(g.world.site("steeple", 33), 7, 90)
	await shot("z4_home")
	g.pl.put_perch({"p": g.world.site("steeple", 32.62), "n": ""})
	g.ending()
	await shot("z5_crow", 260)
	await shot("z6_dawn", 700)
	await until(func() -> bool: return not g.cine, 80)
	say("ended %s stage %.1f" % [g.con.F.has("end"), g.stage])
	await shot("z7_after", 60)
func do_r3() -> void:
	g.only = 3
	await do_races()
func do_r9() -> void:
	g.only = 9
	await do_races()
func do_races() -> void:
	g.con.F.fox_bet = 1
	for k in ["w","s"]:
		g.con.F["wind_"+k] = 1
	g.con.refresh()
	g.pl.set_total(8)
	fast = false
	mode = "low"
	for i in (range(10) if g.only < 0 else [g.only]):
		g.start_race(i, true)
		var r = g.run
		target = func() -> Vector3: return r.rings[mini(r.i, r.rings.size()-1)].p if is_instance_valid(r) else Vector3.ZERO
		if i == 3:
			await until(func() -> bool: return not is_instance_valid(r) or r.i > 4, 60)
			await shot("r3_race")
		await until(func() -> bool: return not is_instance_valid(r) or r.over_t >= 0, 150)
		if is_instance_valid(r):
			say("race %d %s rings %d t %.1f gold %.1f miss %d medal %d" % [i, r.nm, r.rings.size(), r.t, r.gold, r.miss, r.medal])
		g.end_run()
	mode = "fly"
func do_endless() -> void:
	mode = "low"
	for sd in [11, 222, 3333]:
		g.start_endless(false, sd)
		var r = g.run
		target = func() -> Vector3: return (r.rings[0].p if r.rings else g.pl.position + Vector3(0,0,50)) if is_instance_valid(r) else Vector3.ZERO
		if sd == 11:
			await until(func() -> bool: return r.dist() > 500, 60)
			await shot("x1_endless")
			await until(func() -> bool: return r.dist() > 1100 or r.over, 60)
			await shot("x2_endless")
		await until(func() -> bool: return r.over, 150)
		say("endless seed %d dist %d pts %d rings %d t %.0f lives %d" % [sd, r.dist(), r.points(), r.got, r.t, r.lives])
		await until(func() -> bool: return g.state == "menu", 5)
		if sd == 11:
			await shot("x3_over")
		g.end_run()
		g.resume()
	mode = "fly"
func do_menus() -> void:
	for q in [["pause", g.pause], ["book", g.notebook], ["book1", g.notebook.bind(1)], ["paint", g.notebook.bind(3)], ["map", g.map], ["races", g.races], ["set", g.settings], ["keys", g.keys_menu], ["endless", g.endless_menu]]:
		q[1].call()
		await shot("m_" + q[0], 4)
	g.resume()

func do_pig() -> void:
	await talk("pig")
	g.pl.launch()
	await fly(g.con.npcs.pig.p + Vector3(0, 8, 0), 9, 60)
	await soar(g.con.npcs.pig.p, g.con.npcs.pig.p.y + 50)
func do_cod() -> void:
	g.con.F.met_cod = 1
	mode = "low"
	g.pl.launch()
	for b in g.con.bells:
		for k in 4:
			if not b.hit:
				await fly(b.p + Vector3(0, 9, -30), 14, 50)
				await fly(b.p + Vector3(0, 3, 0), 8, 14)
				await g.get_tree().physics_frame
		say("bell %s %s | %s spd %.0f alt %.1f st %d" % [b.p, b.hit, g.pl.position, g.pl.spd, g.pl.alt, g.pl.st])
func do_dialog() -> void:
	await land("glen")
	g.near_act().fn.call()
	target = null
	g.fast_dialog = true
	await shot("d1_glen", 90)
	g.fast_dialog = false
	await until(func() -> bool: return not g.ui.busy, 30)
	for id in ["fox","witch","ship","gnome"]:
		await land(id)
		g.near_act().fn.call()
		g.fast_dialog = true
		await shot("d_" + id, 90)
		g.fast_dialog = false
		await until(func() -> bool: return not g.ui.busy, 30)
	await land("cod")
	g.near_act().fn.call()
	g.fast_dialog = true
	await shot("d2_cod", 90)
	g.fast_dialog = false
	await until(func() -> bool: return not g.ui.busy, 30)
	g.map()
	await shot("d3_map", 4)
	g.ui.close()
	g.title()
	await shot("d0_title", 60)
func do_poster() -> void:
	target = null
	g.save.F.end = 1
	for k in ["w","s","n","e"]:
		g.con.F["wind_"+k] = 1
	g.atmos.wake = Vector4.ONE
	g.atmos.base = 1.0
	g.stage = 5.0
	g.stage_to = 5.0
	g.atmos.apply(5.0)
	g.world.storm.out = 1.0
	g.world.storm.run = 1.0
	g.con.refresh()
	for q in g.gates:
		q.p.y = 9999.0
	g.ui.hud = false
	g.ui.root.visible = false
	g.cine = true
	g.pl.position = Vector3(-60, 60, 395)
	g.pl.launch(24, 3)
	g.pl.yaw = -.35
	g.pl.aim_yaw = -.75
	for i in 40:
		await g.get_tree().physics_frame
	var p: Vector3 = g.pl.position
	g.cam.over = {"p": p + Vector3(-4.6, 1.0, 1.5), "t": p + Vector3(9, -3.2, -13), "fov": 58.0, "sp": 90.0}
	await shot("poster", 3)
func do_load() -> void:
	for q in [2, 1, 0]:
		g.quality(q)
		for v in [["town", Vector3(-10, 40, 380), 0.0], ["wood", Vector3(430, 70, -160), 0.0], ["fields", Vector3(455, 40, 330), 0.0], ["high", Vector3(0, 120, 560), 0.0]]:
			g.pl.put_perch({"p": v[1], "n": ""})
			g.pl.yaw = v[2]
			g.pl.aim_yaw = v[2]
			g.cam.snap()
			RenderingServer.render_loop_enabled = true
			for i in 4:
				await g.get_tree().process_frame
			say("q%d %s draws %d prims %.2fM objs %d" % [q, v[0], RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)/1e6, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)])
	RenderingServer.render_loop_enabled = false
func do_witch() -> void:
	g.con.F.wind_e = 1
	g.con.F.met_glen = 1
	await talk("witch")
	say("met_witch %s" % g.con.F.has("met_witch"))
	var b: Vector3 = g.world.site("grove", 0)
	g.pl.position = b + Vector3(0, 30, 60)
	g.pl.launch()
	await fly(b + Vector3(0, 3, 0), 5, 40)
	say("ember %s" % g.pl.ember)
	await shot("w_ember", 3)
	await fly(g.con.npcs.witch.p + Vector3(0, 4, 0), 7, 40)
	await until(func() -> bool: return g.con.F.has("q_witch"), 6)
	await shot("w_done", 40)
	say("q_witch %s ember %s" % [g.con.F.has("q_witch"), g.pl.ember])
func do_extra() -> void:
	g.photo(true)
	await shot("x_photo", 20)
	RenderingServer.render_loop_enabled = true
	await g.snap_photo()
	RenderingServer.render_loop_enabled = false
	say("photo state %s" % g.state)
	g.photo(false)
	g.start_endless(true)
	say("daily seed %s" % g.run.seed_)
	await shot("x_daily", 120)
	g.quit_run()
	say("after quit run=%s state=%s stage=%s" % [g.run, g.state, g.stage])
	for k in ["wind_w","wind_s","wind_n","wind_e","fin","end"]:
		g.con.F[k] = 1
	g.restore()
	g.con.refresh()
	g.title()
	await shot("x_title", 30)
	g.begin(false)
	await shot("x_cont", 60)
	say("continue state=%s perch=%s" % [g.state, g.pl.st])
	g.credits()
	await shot("x_credits", 60)
func do_resume() -> void:
	g.pl.put_perch({"p": g.world.site("steeple", 32.62), "n": "steeple"})
	var a: Dictionary = g.near_act()
	say("stage %.1f goal %s act %s dash %s" % [g.stage, str(g.con.goal()), a.get("label", "-"), g.pl.gift])
	await shot("r_%d" % g.save.F.size(), 30)
	if g.con.F.has("fin") and not g.con.F.has("end"):
		await g.ending()
		say("ended %s stage %.1f" % [g.con.F.has("end"), g.stage])
	else:
		g.notebook()
		await shot("rb_%d" % g.save.F.size(), 5)
		g.resume()
		var c := {"n": 0}
		for id in g.con.npcs:
			await talk(id)
			c.n += 1
		say("talked to %d" % c.n)
func do_rwest() -> void:
	g.pl.position = g.world.site("horse", 50) + Vector3(0, 0, 60)
	g.pl.launch()
	await until(func() -> bool: return not g.con.chase.is_empty(), 8)
	say("chase %s" % (not g.con.chase.is_empty()))
	await do_west()
func do_rsouth() -> void:
	g.pl.position = g.world.site("catmound", 40) + Vector3(-120, 0, 0)
	g.pl.launch()
	await until(func() -> bool: return g.con.puffs.size() > 0, 8)
	say("puffs %d" % g.con.puffs.size())
	await do_south()
func do_free() -> void:
	var sp := SphereShape3D.new()
	var bad := 0
	for it in g.con.items:
		var q := PhysicsShapeQueryParameters3D.new()
		sp.radius = .6
		q.shape = sp
		q.transform.origin = it.p
		var sps: PhysicsDirectSpaceState3D = g.pl.get_world_3d().direct_space_state
		var hit := sps.intersect_shape(q, 2)
		var open := 0
		for i in 26:
			var d := Vector3((i % 3) - 1, (i/3) % 3 - 1, i/9 - 1)
			if d.length() < .1:
				continue
			if sps.intersect_ray(PhysicsRayQueryParameters3D.create(it.p, it.p + d.normalized()*14)).is_empty():
				open += 1
		var up: float = it.p.y - g.world.surface_y(it.p.x, it.p.z)
		if hit.size() > 0 or up < .3 or open < 5:
			bad += 1
			say("BLOCKED %s%s %s over ground %.1f open %d" % [it.k, it.id, it.p, up, open])
		if it.k in ["fe", "card"]:
			say("%s%s h %.1f open %d r %.1f" % [it.k, it.id, up, open, it.r])
	say("items %d bad %d" % [g.con.items.size(), bad])
func do_water() -> void:
	target = null
	for sp in [["sea", Vector3(60, 3, 640)], ["lake", Vector3(-75, 26, -150)], ["harbour", Vector3(95, 3, 470)], ["land", pt(-40, 300, 1.5)]]:
		for m in ["none", "dive", "look", "hold"]:
			for a in ["dive", "rise", "jump"]:
				Input.action_release(a)
			g.pl.position = sp[1]
			g.pl.launch(8, 0)
			g.pl.aim_pit = -.5
			await until(func() -> bool: return g.pl.st == Player.SWIM or g.pl.st == Player.GROUND, 12)
			if m == "dive":
				Input.action_press("dive")
			for i in 50:
				await g.get_tree().physics_frame
			if m == "look":
				g.pl.aim_pit = -1.2
			var y0: float = g.pl.position.y
			var from: int = g.pl.st
			var pr: String = g.ui.prompt.text if g.ui.prompt.visible else "-"
			if m == "none" and sp[0] == "sea":
				await shot("wt_prompt", 2)
			Input.action_press("jump")
			var top := 0.0
			var back := -1.0
			for i in 150:
				await g.get_tree().physics_frame
				if i == 3 and m != "hold":
					Input.action_release("jump")
				if i == 14 and m == "none" and sp[0] == "sea":
					await shot("wt_off")
				top = maxf(top, g.pl.position.y - y0)
				if back < 0 and i > 5 and not g.pl.flying():
					back = i/60.0
			say("%s %s from st%d prompt[%s] top %.1f back %.1f" % [sp[0], m, from, pr.strip_edges(), top, back])
	Input.action_release("dive")
	Input.action_release("jump")
func do_fuzz() -> void: # mash keys anywhere, then ask: does one press of jump always get you out?
	target = null
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var keys := ["left", "right", "dive", "rise", "jump", "dash", "use", "crow"]
	var stuck := 0
	var n := 0
	g.fast_dialog = true
	for k in 260:
		if k % 4 == 0:
			var x := rng.randf_range(-620, 620)
			var z := rng.randf_range(-420, 700)
			if k % 8 == 0:
				x = rng.randf_range(-130, 180)
				z = rng.randf_range(250, 480)
			g.pl.position = pt(x, z, rng.randf_range(1, 14))
			g.pl.launch(rng.randf_range(6, 30), 0)
			g.pl.yaw = rng.randf_range(-PI, PI)
			g.pl.aim_yaw = g.pl.yaw
		for r in 6:
			for a in keys:
				if rng.randf() < .28:
					Input.action_press(a)
				else:
					Input.action_release(a)
			g.pl.look(Vector2(rng.randf_range(-300, 300), rng.randf_range(-200, 260)))
			for i in rng.randi_range(6, 30):
				await g.get_tree().physics_frame
		for a in keys:
			Input.action_release(a)
		if g.pl.st in [Player.RIDE, Player.HELD] or g.cine or g.ui.busy or g.pl.locked:
			await until(func() -> bool: return not (g.pl.st in [Player.RIDE, Player.HELD] or g.cine or g.ui.busy or g.pl.locked), 25)
			if g.cine or g.ui.busy or g.pl.locked:
				say("STILL BUSY st%d cine %s busy %s locked %s at %s" % [g.pl.st, g.cine, g.ui.busy, g.pl.locked, g.pl.position])
		if g.pl.flying():
			continue
		await g.get_tree().physics_frame
		var p0: Vector3 = g.pl.position
		var s0: int = g.pl.st
		n += 1
		Input.action_press("jump")
		for i in 3:
			await g.get_tree().physics_frame
		Input.action_release("jump")
		var top := 0.0
		for i in 60:
			await g.get_tree().physics_frame
			top = maxf(top, g.pl.position.y - p0.y)
		if top < 2.5:
			stuck += 1
			say("STUCK st%d->%d top %.1f at %s cine %s" % [s0, g.pl.st, top, p0, g.cine])
	say("fuzz: %d takeoffs, %d stuck" % [n, stuck])
func do_art() -> void: # the places a player looks at closely
	target = null
	for v in [["a_roof", Vector3(20, 14.2, 312), .4], ["a_quay", Vector3(70, 1.8, 405), -.9], ["a_town", Vector3(60, 12, 400), .35], ["a_moon", Vector3(120, 30, 200), 2.35], ["a_wood", pt(330, -170, 1.0), .8], ["a_mill", pt(395, 200, 1.0), -1.0], ["a_horse", pt(-380, 150, 2.0), 0.3], ["a_grove", pt(430, -230, 1.0), 1.4], ["a_shore", pt(-120, 430, 1.0), 2.2], ["a_pines", pt(-150, -40, 1.0), .2]]:
		g.pl.put_perch({"p": v[1], "n": ""})
		g.pl.yaw = v[2]
		g.pl.aim_yaw = v[2]
		g.pl.aim_pit = .35 if v[0] == "a_moon" else -.05
		g.cam.snap()
		g.region_cd = 99.0
		if v[0] == "a_quay" or v[0] == "a_shore":
			g.pl.launch(4, 0)
			await until(func() -> bool: return g.pl.st == Player.SWIM, 6)
			g.pl.aim_yaw = v[2]
			for i in 90:
				await g.get_tree().physics_frame
		await shot(v[0], 20)
func do_hours() -> void:
	target = null
	for h in [1.0, 2.0, 3.5, 5.0, 6.0, 7.0, 8.0]:
		g.stage = h
		g.stage_to = h
		g.atmos.base = clampf(h/4.0, 0, 1)
		g.atmos.apply(h)
		g.pl.put_perch({"p": Vector3(60, 10, 425), "n": ""})
		g.pl.yaw = .3
		g.pl.aim_yaw = .3
		g.pl.aim_pit = 0.0
		g.cam.snap()
		g.region_cd = 99
		await shot("h_%.1f" % h, 20)
func do_cast() -> void: # every new model close up, by night and by day
	target = null
	var c: Content = g.con
	for h in [0.0, 6.0]:
		if (h > 0) != ("day" in OS.get_cmdline_user_args()):
			continue
		g.stage = h
		g.stage_to = h
		g.atmos.base = clampf(h/4.0, 0, 1)
		g.atmos.apply(h)
		for v in [["fox", c.npcs.fox.p, 0], ["witch", c.npcs.witch.p, 0], ["ship", c.npcs.ship.p, 0], ["gnome", c.npcs.gnome.p, 0], ["raven", c.ravens[0].n.position, 0], ["sheep", c.sheep[3].n.position, 0]]:
			var t: Vector3 = v[1] + Vector3.UP*.55
			g.pl.put_perch({"p": t + Vector3(14, 3, 14), "n": ""})
			var yw := .7
			if c.npcs.has(v[0]):
				var s: Vector3 = c.npcs[v[0]].stand - c.npcs[v[0]].p
				yw = atan2(s.z, s.x) + .9
			g.cam.over = {"p": t + Vector3(cos(yw)*3.0, .7, sin(yw)*3.0), "t": t, "fov": 40.0, "sp": 90.0}
			g.cam.snap()
			g.region_cd = 99
			await shot("k%d_%s" % [int(h), v[0]], 20)
func do_whale() -> void:
	target = null
	var c: Content = g.con
	var wh: Node3D = c.spirits.whale
	c.set_process(false)
	c.set_physics_process(false)
	wh.visible = true
	wh.position = Vector3(40, 60, 560)
	wh.rotation = Vector3.ZERO
	g.pl.put_perch({"p": Vector3(40, 66, 620), "n": ""})
	var k := 0
	for v in [Vector3(-10, 8, 62), Vector3(-58, 2, 30), Vector3(36, 40, 44)]:
		g.cam.over = {"p": wh.position + v, "t": wh.position, "fov": 52.0, "sp": 90.0}
		g.cam.snap()
		g.region_cd = 99
		await shot("w%d_whale" % k, 25)
		k += 1
func do_where() -> void:
	target = null
	var n: Dictionary = g.con.npcs.glen
	var st: Vector3 = g.world.site("steeple", 32.62)
	say("steeple %s glen %s stand %s" % [st, n.p, n.stand])
	for a in ["front", "back"]:
		g.pl.put_perch({"p": st, "n": "steeple"})
		g.pl.aim_yaw = PI*.98 if a == "front" else atan2(-(n.p.x - st.x), -(n.p.z - st.z))
		g.pl.yaw = g.pl.aim_yaw
		g.pl.aim_pit = -.1 if a == "front" else -.75
		g.cam.snap()
		await shot("g_" + a, 30)
	g.cam.over = {"p": st + Vector3(-26, 2, -24), "t": (st + n.p)*.5 - Vector3.UP*4, "fov": 50.0, "sp": 90.0}
	g.cam.snap()
	await shot("g_side", 20)
func do_opening() -> void:
	target = null
	for i in 3:
		await shot("o%d_look" % i, [50, 130, 130][i])
	await until(func() -> bool: return not g.cine, 15)
	await shot("o3_start", 40)
	say("locked %s goal %s markers %s" % [g.pl.locked, g.ui.goal.text, g.con.markers()])
	g.pl.launch(14, 8)
	for i in 70:
		await g.get_tree().physics_frame
	await shot("o4_fly")
	g.pl.aim_yaw += 2.2
	for i in 60:
		await g.get_tree().physics_frame
	await shot("o5_turn")
	await talk("glen")
	say("after talk markers %s goal %s" % [g.con.markers(), g.ui.goal.text])
	await shot("o6_done", 20)
func do_probe() -> void:
	var c: Content = g.con
	for id in c.npcs:
		var n: Dictionary = c.npcs[id]
		say("%s at %s stand %s dist %.1f" % [id, n.p, n.stand, n.p.distance_to(n.stand)])
	for b in c.bells:
		say("bell %s" % b.p)
	for i in [3, 9]:
		g.start_race(i, true)
		var r = g.run
		for q in r.rings.size():
			var rp: Vector3 = r.rings[q].p
			var pq := PhysicsPointQueryParameters3D.new()
			var sq := PhysicsShapeQueryParameters3D.new()
			var sh := SphereShape3D.new()
			sh.radius = 3.5
			sq.shape = sh
			sq.transform.origin = rp
			sq.collision_mask = 2
			say("race %d ring %d %s up %.0f hit %d" % [i, q, rp, rp.y - g.world.surface_y(rp.x, rp.z), g.pl.get_world_3d().direct_space_state.intersect_shape(sq).size()])
		g.end_run()
