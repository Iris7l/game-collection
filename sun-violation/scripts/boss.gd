class_name Boss extends Foe
const CL := {
	"hank": [["第一条：禁止停车", 620], ["第二条：挂钩作业", 640], ["第三条：四轮驱动", 700], ["第四条：紧急拖离", 760]],
	"dolores": [["第五条：请按顺序排队", 700], ["第六条：栏杆放下，请勿通行", 700], ["第七条：恕不找零", 720], ["第八条：盖章后生效", 800]],
	"sterling": [["第九条：不得逆行", 640], ["第十条：交叉锁定", 660], ["第十一条：弯道让行", 700], ["第十二条：一人执法，三机同行", 860]],
	"crunch": [["第十三条：入场验车", 760], ["第十四条：请勿靠近磁铁", 760], ["第十五条：车位有限", 760], ["第十六条：当场报废", 900]],
	"meter": [["第十七条：计时开始", 700], ["第十八条：指针所及，概不通行", 760], ["第十九条：红灯停，绿灯行", 760], ["第二十条：滞纳金按日翻倍", 820], ["最终条款：时间已到", 1000]],
}
var id := ""
var parts := {}
var ph_i := 0
var phs: Array = []
var state := "in"
var st := 0.0
var k0 := 0
var home := Vector2(0, -4.4)
var go := Vector2(0, -4.4)
var spd := 2.4
var a1 := 0.0
var a2 := 0.0
var chain_n: Array = []
var hook := Vector2.ZERO
var hook_on := false
var mirror: Array = []
var talked := false
var jaw := 0.0
var red := false
var tilt := 0.0

func add(n: String, p: Vector3, par: Node3D = null) -> MeshInstance3D:
	var m := G.model(n); m.material_override = ma; m.position = p; (par if par else mi).add_child(m); return m

func begin(game, i: String) -> void:
	g = game; id = i; kind = "boss"; boss = true; big = true; done = false; r = 2.3; phs = CL[i]; pal = g.pal; pal2()
	var bn: String = {"hank": "b1_body", "dolores": "b2_body", "sterling": "b3_body", "crunch": "b4_body", "meter": "b5_body"}[i]
	mi = G.model(bn, true); ma = mi.material_override; (ma.next_pass as ShaderMaterial).set_shader_parameter("width", 4.0); add_child(mi)
	match i: # Blender 坐标换算：(x, y, z) → (x, z, -y)
		"hank":
			for q in 4: parts["f%d" % q] = add("b1_fan", Vector3([-2.05, 2.05, -2.05, 2.05][q], 0.28, [-1.95, -1.95, 1.95, 1.95][q]))
			parts.boom = add("b1_boom", Vector3(0, 0.38, -1.5)); parts.boom.scale = Vector3.ONE * 0.9
			parts.hook = G.model("b1_hook"); add_child(parts.hook); parts.hook.visible = false
		"dolores":
			for q in 2: parts["a%d" % q] = add("b2_arm", Vector3([-3.45, 3.45][q], 0.52, -0.2))
		"sterling": r = 1.9
		"crunch":
			parts.jaw = add("b4_jaw", Vector3(0, -0.35, 0.3)); r = 2.4
			for q in 2: parts["m%d" % q] = G.model("b4_magnet"); add_child(parts["m%d" % q]); parts["m%d" % q].visible = false
		"meter":
			parts.head = add("b5_head", Vector3(0, 0.55, 0)); parts.needle = add("b5_needle", Vector3(0, 0.5, 0.72), parts.head)
			for q in 2: parts["a%d" % q] = add("b5_arm", Vector3([-1.7, 1.7][q], 0.15, 0)); 
			tilt = -0.95; r = 2.1; home = Vector2(0, -4.0)
	mi.scale = Vector3.ONE * {"hank": 1.0, "dolores": 1.0, "sterling": 1.05, "crunch": 1.0, "meter": 1.15}[i]
	pos = Vector2(0, -15); go = home; score = 20000; state = "in"; st = 0.0; g.cine_to = 1.0
	set_hp()
	var b: Dictionary = D.BOSS[i]; g.banner.emit(b.name, b.title, "boss:" + i)

func pal2() -> void: pass
func set_hp() -> void:
	mhp = float(phs[ph_i][1]) * (1.0 + g.stage_i * 0.36 if g.mode != "endless" else g.hp_k) * [0.62, 1.0, 1.12][G.save.diff] * (1.3 if G.heat("tough") else 1.0)
	if g.mode == "rush": mhp *= 0.8
	hp = mhp
func is_inv() -> bool: return state != "fight"

func upd(dt: float) -> void:
	st += dt; t += dt; fl = maxf(0.0, fl - dt * 8.0); ma.set_shader_parameter("flash", fl * 0.16)
	var o := pos
	match state:
		"in":
			pos += (home - pos) * (1.0 - exp(-1.5 * dt)) * minf(1.0, st)
			if st > 1.5 and not talked:
				talked = true
				if g.mode == "story": var again: bool = G.save.seen.get(id, 0) > 0; g.talk.emit(D.TALK[id + ("1" if again else "0")] + ([] if not (id == "meter" and G.save.seen.get("sterling", 0) > 0) else []), true)
			if st > 2.9 and not g.get_meta("talking", false): g.cine_to = 0.0; start_phase()
		"fight":
			if frz > 0.0: frz -= dt; dt *= 0.4
			pos = pos.lerp(go, 1.0 - exp(-spd * dt)); move(dt)
			if hp <= 0.0: phase_break()
		"break":
			pos = pos.lerp(home, 1.0 - exp(-2.5 * dt)); 
			if st > 1.5: start_phase()
		"die":
			pos += Vector2(sin(t * 40.0) * 0.05, 0.35 * dt); mi.rotation.z += dt * 0.12
			if fmod(st, 0.16) < dt: var p := pos + Vector2(g.rng.randf_range(-2.8, 2.8), g.rng.randf_range(-2, 2)); g.fx.boom(p.x, p.y, g.rng.randf_range(0.7, 1.4), [Color("ff7a2a"), Color("ffd21f"), D.BOSS[id].col][g.rng.randi() % 3]); G.sfx("boom_s", -7, 0.8 + randf() * 0.4, 60); g.shake = maxf(g.shake, 0.35)
			if st > 2.3: finish()
	pv = (pos - o) / maxf(dt, 0.0001); position = Vector3(pos.x, 0, pos.y); look(dt)

func look(dt: float) -> void:
	bank = lerpf(bank, clampf(-pv.x * 0.05, -0.5, 0.5), 1.0 - exp(-6.0 * dt))
	var b := sin(g.beat * PI) * 0.03
	if state != "die": mi.rotation = Vector3(tilt + 0.05 + b, 0, bank)
	match id:
		"hank":
			for q in 4: parts["f%d" % q].rotation.y += dt * 22.0 * (1 if q % 2 else -1)
			parts.boom.rotation.y = sin(t * 0.8) * 0.4 if not hook_on else 0.0
			parts.hook.visible = hook_on
			if hook_on: parts.hook.position = Vector3(hook.x - pos.x, 0.0, hook.y - pos.y); parts.hook.rotation = Vector3(-PI / 2, 0, 0); parts.hook.rotation.y = 0; parts.hook.scale = Vector3.ONE * 1.4
		"dolores":
			for q in 2: parts["a%d" % q].rotation.y = lerp_angle(parts["a%d" % q].rotation.y, a1 * (1 if q else -1) if ph_i == 1 else sin(t * 1.4 + q * PI) * 0.35 + (0.9 if q else -0.9), 0.1)
		"crunch":
			jaw = lerpf(jaw, 0.0, 1.0 - exp(-5.0 * dt)); parts.jaw.rotation.x = 0.12 + jaw * 0.7
			for q in 2: parts["m%d" % q].visible = ph_i == 1 and state == "fight"; parts["m%d" % q].position = Vector3(mag(q).x - pos.x, 0, mag(q).y - pos.y); parts["m%d" % q].rotation.y += dt * 2.0; parts["m%d" % q].scale = Vector3.ONE * 1.2
		"meter":
			parts.needle.rotation.z = -g.beat * TAU / 8.0; parts.head.rotation.y = clampf((g.pos.x - pos.x) * 0.05, -0.5, 0.5); parts.head.rotation.z = b * 2.0
			for q in 2: parts["a%d" % q].rotation = Vector3(sin(t * 1.7 + q) * 0.3 - (0.9 if ph_i == 1 else 0.3), 0, (0.5 + sin(t * 1.3) * 0.15) * (1 if q else -1))
			ma.set_shader_parameter("flash_col", Color("ff3030") if red else Color.WHITE)
			if red: ma.set_shader_parameter("flash", 0.25)

func start_phase() -> void:
	state = "fight"; st = 0.0; k0 = g.tick; go = home; spd = 2.4; a1 = 0.0; a2 = 0.0; g.banner.emit(phs[ph_i][0], "", "clause"); G.sfx("stamp", 0); red = false
	if g.args_skip() and ph_i < int(G.args.get("phase", "0")): hp = 0.0
	hook_on = id == "hank" and ph_i == 1; hook = pos + Vector2(0, 6)
	if id == "sterling" and ph_i == 3:
		for s in [-1, 1]: var m := G.model("b3_body", true); m.scale = Vector3.ONE * 0.7; (m.material_override as ShaderMaterial).set_shader_parameter("grey", 0.55); g.add_child(m); mirror.append(m); g.fx.boom(pos.x + s * 5, pos.y, 1.2, Color("5b8cff"))
	if id == "meter" and ph_i == 4:
		if g.mode == "story": g.talk.emit(D.TALK.meter_s, false)
		g.helper = G.model("b3_body"); g.helper.scale = Vector3.ONE * 0.36; g.add_child(g.helper); G.sfx("whoosh", 0, 0.8)

func phase_break() -> void:
	ph_i += 1; g.wipe(pos, 40.0, true); g.bul.clear_all(); hook_on = false; red = false; g.freeze_bul = false; g.add_hype(18.0); g.add_nerve(0.6); g.shake = 0.9; g.slow(0.3, 0.2); g.fx.boom(pos.x, pos.y, 2.4, D.BOSS[id].col); g.fx.tickets(pos.x, pos.y, 16); G.sfx("boom_m", -1); st = 0.0; g.score += 10000 * g.lv(); g.pop(pos, G.fmt(10000 * g.lv()), Color("ffd21f"), 1.4)
	if ph_i >= phs.size():
		state = "die"; g.slow(0.9, 0.2); G.sfx("crowd", -4); g.inv = 6.0
		for m in mirror: m.queue_free()
		mirror.clear()
	else: set_hp(); state = "break"

func finish() -> void:
	gone = true; done = true; g.boss_done = true; g.fx.boom(pos.x, pos.y, 4.5, D.BOSS[id].col); g.fx.tickets(pos.x, pos.y, 40); G.sfx("boom_l", 0); g.shake = 1.3; g.drop(pos.x, pos.y, 34 + g.stage_i * 8); g.item(pos, "heart" if g.hull < g.hull_max else "plug"); g.st.bosses.append(id); g.score += 100000 * (1 + g.stage_i)
	g.gap_t = 2.6; g.inv = 5.0; G.save.seen[id] = int(G.save.seen.get(id, 0)) + 1
	if g.st.boss_hit == 0: g.banner.emit("毫发无伤", "", "od"); g.score += 100000; g.set_meta("nohit", true)
	if g.mod("fix"): g.hull = mini(g.hull_max, g.hull + 1)
	if g.helper: g.helper.queue_free(); g.helper = null
	if g.mode == "story": g.talk.emit(D.TALK[id + "2"], false)

func mag(q: int) -> Vector2: return Vector2((-1 if q == 0 else 1) * (6.4 + sin(t * 0.7) * 1.5), -0.8 + sin(t * 0.9 + q * PI) * 2.6)

func move(dt: float) -> void:
	var w := st
	match id + str(ph_i):
		"hank0": go = home + Vector2(sin(w * 0.6) * 4.0, 0)
		"hank1":
			go = home + Vector2(sin(w * 0.5) * 2.5, -0.6); var a := PI / 2 + sin(w * 1.25) * 1.12; var L := 8.6 + sin(w * 0.6) * 1.6; var h := pos + Vector2.from_angle(a) * L * minf(1.0, w * 0.6); hook = hook.lerp(h, 1.0 - exp(-9 * dt))
			for i in 13: var p := pos.lerp(hook, (i + 1) / 14.0); g.spr.put(p.x, p.y, 0.30, 0, 0, 0.22 if i % 2 else 0.30, Color("9aa3b8"), 8, 0)
			if w > 1.2 and g.alive and g.dead_t <= 0 and g.inv <= 0 and hook.distance_to(g.pos) < 1.0: g.on_hit()
		"hank3":
			var c := fmod(w, 5.2)
			if c < 1.5: go = Vector2(g.pos.x, -5.6); spd = 3.0
			elif c < 2.1: go = Vector2(pos.x, -6.6); spd = 3.0
			elif c < 2.9: go = Vector2(pos.x, 3.4); spd = 7.0
			else: go = home; spd = 1.8
			if c < 2.1 and c + dt >= 2.1: G.sfx("horn", 0, 0.8)
		"sterling0", "sterling3":
			spd = 3.6
			if fmod(w, 1.9) < dt: go = Vector2((-1 if int(w / 1.9) % 2 else 1) * g.rng.randf_range(3.0, 7.5), g.rng.randf_range(-6.0, -2.6)); G.sfx("whoosh", -9)
			for i in mirror.size(): mirror[i].position = Vector3(-pos.x if i else pos.x * 0.2, -0.4, pos.y - 0.6 + i * 1.2); mirror[i].rotation.z = -bank
		"sterling1": go = Vector2(sin(w * 0.9) * 7.0, -5.6)
		"sterling2": go = Vector2(sin(w * 0.7) * 3.0, -3.6 + cos(w * 0.9))
		"crunch1":
			go = home + Vector2(0, -0.8)
			if g.dead_t <= 0:
				for q in 2: var v: Vector2 = mag(q) - g.pos; var l := maxf(1.5, v.length()); g.pos += v / l * dt * clampf(9.0 / l, 0.0, 3.0)
				if g.alive and g.inv <= 0: for q in 2: if mag(q).distance_to(g.pos) < 1.1: g.on_hit()
		"crunch3":
			var c := fmod(w, 5.6)
			if c < 1.6: go = Vector2(clampf(g.pos.x, -7, 7), -5.4); jaw = 1.0
			elif c < 2.4: go = Vector2(pos.x, 2.6); spd = 6.5; jaw = 1.0
			else: go = home; spd = 1.7
			if c < 2.4 and c + dt >= 2.4: jaw = -0.2; G.sfx("chomp", 0); g.shake = 0.8; g.ring(pos + Vector2(0, 2), 26, 4.0, 1, g.pal, randf()); g.ring(pos + Vector2(0, 2), 18, 2.8, 2, g.pal2, randf())
		"meter1": go = Vector2(0, -2.2)
		"meter0", "meter3": go = home + Vector2(sin(w * 0.5) * 3.0, sin(w) * 0.4)
		"meter4": go = Vector2(sin(w * 0.4) * 2.0, -3.6)
		_: go = home + Vector2(sin(w * 0.55) * 3.2, sin(w * 0.9) * 0.4)
	if g.alive and g.dead_t <= 0 and g.inv <= 0 and pos.distance_to(g.pos) < r * 0.72: g.on_hit()
	if g.helper:
		var hx := -7.0 + sin(t) * 1.5; g.helper.position = Vector3(hx, 0, 3.0 + sin(t * 1.3)); g.helper.rotation = Vector3(0, PI, 0)
		if fmod(t, 0.2) < dt: g.shoot(hx, 2.0, (pos - Vector2(hx, 2)).angle(), 26.0, 2.5, 10, 1)

func beat16(kk: int) -> void:
	if state != "fight" or st < 0.9: return
	var k := kk - k0; var p := pos; var c: int = g.pal; var c2: int = g.pal2; var dead: bool = g.dead_t > 0; var rush := 1 if (hp < mhp * 0.4 or G.heat("rush")) else 0; var R: RandomNumberGenerator = g.rng
	match id + str(ph_i):
		"hank0":
			if k % 8 == 0: var s := -1 if k % 16 else 1; g.fan(p + Vector2(s * 1.2, 2.2), PI / 2 + s * 0.12, 9 + rush * 2, 1.9, 3.4, 1, c); G.sfx("ebul", -10)
			if k % 32 in [20, 22, 24] and not dead: g.fan(p + Vector2(0, 2.4), aim(), 3, 0.5, 5.8, 3, c2)
		"hank1":
			if k % 16 == 0: g.ring(p, 18 + rush * 4, 2.9, 1, c, a1); a1 += 0.11
			if k % 4 == 0: g.shot(hook, PI / 2 + R.randf_range(-0.5, 0.5), 2.6, 0, c2); g.shot(hook, R.randf() * TAU, 2.4, 0, c2)
		"hank2":
			if k % 2 == 0:
				a1 += 0.21
				for q in 4: var e := p + Vector2([-2.05, 2.05, -2.05, 2.05][q], [-1.95, -1.95, 1.95, 1.95][q]); g.shot(e, (a1 if q % 3 == 0 else -a1) + q * PI / 2, 3.3, 0, c if q % 3 == 0 else c2)
			if k % 32 == 16: g.ring(p, 14 + rush * 6, 2.4, 2, 2, a1)
		"hank3":
			if k % 16 == 8: for s in [-1, 1]: g.bul.add(p.x + s * 2, p.y + 1, PI / 2 + s * R.randf_range(0.4, 0.9), 3.7 * g.bul_k, 8, 2, {"bounce": 1})
			if k % 4 == 0: a1 += 0.4; g.fan(p, PI / 2 + sin(a1) * 0.8, 3 + rush, 0.5, 4.0, 1, c)
			if k % 16 == 0: g.ring(p, 16, 3.0, 0, c2, a1)
		"dolores0":
			if k % 3 == 0:
				var gp := sin(k * 0.045) * 7.4; var w := 1.75
				for i in 17: var x := -10.4 + i * 1.3; if absf(x - gp) > w: g.bul.add(x, -8.6, PI / 2, 4.2 * g.bul_k, 5, 2 if i % 2 else c)
			if k % 32 == 0 and rush and not dead: g.fan(p, aim(), 5, 0.6, 4.6, 4, c2)
		"dolores1":
			if k % 64 == 4:
				for s in [-1, 1]: g.bul.beam(p.x, p.y, PI / 2 - s * 1.35, 26.0, 0.55, 1.1, 4.4, 0, {"src": self, "ox": s * 3.45, "va": s * 0.40})
				G.sfx("charge", -6)
			a1 = lerpf(-0.2, 1.3, fmod(k, 64) / 64.0)
			if k % 8 == 0: a2 += 0.19; g.ring(p, 20 + rush * 4, 3.0, 4, 2, a2)
			if k % 32 == 24 and not dead: g.fan(p, aim(), 3, 0.25, 5.4, 3, c)
		"dolores2":
			if k % 2 == 0:
				for s in [-1, 1, -1, 1]: g.bul.add(p.x + s * 2.3, p.y + 1.2, PI / 2 + s * R.randf_range(-0.9, 1.5), R.randf_range(2.4, 4.6) * g.bul_k, 4, 2)
			if k % 32 == 0: g.ring(p, 24, 3.4, 0, c2, R.randf())
			if k % 32 == 16: g.fan(p, PI / 2, 5 + rush * 2, 2.2, 2.6, 2, c)
		"dolores3":
			if k % 16 == 0: for i in 3 + rush: g.bul.add(p.x, p.y, PI / 2 + (i - 1.0 - rush * 0.5) * 0.7, 5.0 * g.bul_k, 2, c, {"acc": -3.4, "ev": 4, "evt": 1.25})
			if k % 16 == 8 and not dead: g.fan(p + Vector2(0, 1), aim(), 5, 0.55, 4.8, 5, 2)
			if k % 32 == 28: G.sfx("stamp", -4); g.ring(p, 20, 3.0, 0, c2, a1); a1 += 0.1
		"sterling0":
			if k % 2 == 0: for s in [-1, 1]: g.bul.add(p.x + s * 1.6, p.y, PI / 2 + s * 0.15, 0.6, 3, c, {"acc": 2.6, "max": 5.2 * g.bul_k})
			if k % 16 == 12 and not dead: g.fan(p, aim(), 11 + rush * 2, 1.7, 4.4, 1, c2)
			if k % 16 == 4: g.ring(p, 22, 3.0, 0, c2, R.randf())
		"sterling1":
			if k % 16 == 0:
				var tx: float = g.target(p).x; var ty: float = g.target(p).y
				g.bul.beam(-15, ty + R.randf_range(-0.4, 0.4), 0.0, 30, 0.42, 0.9, 0.35, 1); g.bul.beam(tx, -11, PI / 2, 24, 0.42, 0.9, 0.35, 1); G.sfx("laser", -12, 1.3)
				if rush: g.bul.beam(-15, ty - 4.0, 0.12, 30, 0.42, 0.9, 0.35, 1)
			if k % 4 == 0: g.fan(p, PI / 2 + sin(k * 0.12) * 0.7, 7, 1.7, 3.5, 3, c)
		"sterling2":
			if k % 3 == 0:
				a1 += 0.23
				for i in 5 + rush: var a := a1 + TAU * i / (5 + rush); g.bul.add(p.x, p.y, a, 3.8 * g.bul_k, 0, c, {"turn": 0.42}); g.bul.add(p.x, p.y, -a, 3.2 * g.bul_k, 0, c2, {"turn": -0.42})
		"sterling3":
			if k % 8 in [0, 1, 2, 3] and not dead:
				if k % 8 == 0: a1 = aim()
				g.shot(p, a1, 5.8, 3, c); g.shot(p, a1 - 0.3, 5.4, 3, c); g.shot(p, a1 + 0.3, 5.4, 3, c)
			if k % 8 == 4: for m in mirror: g.ring(Vector2(m.position.x, m.position.z), 11 + rush * 3, 3.2, 1, c2, R.randf())
		"crunch0":
			if k % 2 == 0: jaw = 0.5; var a := PI / 2 + sin(k * 0.085) * 0.95; g.fan(p + Vector2(0, 2.6), a, 3, 0.34, 4.8, 3, c)
			if k % 24 == 0: jaw = 1.0; G.sfx("metal", -8); for s in [-1, 1]: g.bul.add(p.x + s * 1.8, p.y, PI / 2 + s * 0.5, 4.2 * g.bul_k, 2, c2, {"ev": 4, "evt": 1.1})
			if k % 32 == 16: g.ring(p, 14 + rush * 5, 2.8, 1, 2, R.randf())
		"crunch1":
			if k % 8 == 0: for q in 2: g.ring(mag(q), 11 + rush * 2, 2.7, 0, c if q else c2, a1); 
			a1 += 0.07
			if k % 16 == 4 and not dead: g.fan(p + Vector2(0, 2.4), aim(), 7, 1.0, 4.2, 1, 2)
			if k % 64 == 0: G.sfx("zap", -8, 0.5)
		"crunch2":
			if k % 64 == 2: 
				var q := R.randf_range(-3.0, 3.0)
				for s in [-1, 1]: g.bul.beam(s * 11.5 + q * 0.2, -11, PI / 2, 24, 0.9, 1.2, 4.6, 5, {"vx": -s * 0.95 + q * 0.14}); 
				G.sfx("charge", -8)
			if k % 8 == 0: g.fan(p + Vector2(0, 2), PI / 2 + sin(k * 0.05) * 0.3, 9 + rush * 2, 1.9, 3.3, 1, c)
			if k % 8 == 4: for z in 5: g.shot(Vector2(R.randf_range(-8, 8), -8.6 - z * 0.2), PI / 2, R.randf_range(2.8, 4.2), 0, c2)
		"crunch3":
			if k % 3 == 0: a1 += 0.5; g.ring(p, 4, 3.4, 1, c, a1)
			if k % 32 == 0: g.bul.add(p.x, p.y, R.randf_range(0.5, 2.6), 3.8 * g.bul_k, 2, c2, {"ev": 4, "evt": 1.2})
		"meter0": # 十二条刻度线，每拍转过一格
			if k % 4 == 0: a1 += TAU / 60.0 * (1 if int(k / 64) % 2 == 0 else -1) * 1.5; G.sfx("tick", -10)
			if k % 4 < 3: for i in 12: g.shot(p, a1 + TAU * i / 12, 4.4, 0 if k % 4 else 1, c if i % 3 else c2)
			if k % 32 == 16 and not dead and rush: g.fan(p, aim(), 3, 0.4, 5.0, 2, 3)
		"meter1": # 时针与分针
			if k % 96 == 2:
				a2 = R.randf() * TAU; var s := 1 if k % 192 < 96 else -1
				g.bul.beam(p.x, p.y, a2, 20, 0.5, 1.2, 7.0, 0, {"src": self, "va": s * 0.52}); g.bul.beam(p.x, p.y, a2 + PI, 20, 0.5, 1.2, 7.0, 0, {"src": self, "va": s * 0.52}); g.bul.beam(p.x, p.y, a2 + PI * 0.5, 7.0, 0.7, 1.2, 7.0, 3, {"src": self, "va": s * 0.2}); G.sfx("charge", -4)
			if k % 8 == 0: a1 += 0.13; g.ring(p, 20 + rush * 4, 2.9, 4, 2, a1)
		"meter2": # 红灯时全场子弹停住，绿灯后集体转向
			var z := k % 64
			if z < 32 and z % 4 == 0: a1 += 0.17; g.ring(p, 18 + rush * 3, 3.6, 1 if z % 8 else 0, c if z % 8 else c2, a1)
			if z == 32: red = true; g.freeze_bul = true; G.sfx("buzzer", -4, 0.8); g.banner.emit("红灯", "", "red")
			if z == 46: G.sfx("ding", -2)
			if z == 48:
				red = false; g.freeze_bul = false; g.banner.emit("绿灯", "", "green")
				for i in g.bul.n: if g.bul.fl[i] & 2 == 0: var a: float = g.bul.an[i] + (0.9 if g.bul.shp[i] else -0.9); g.set_vel(i, a, 3.3 * g.bul_k)
		"meter3":
			if k % 2 == 0:
				a1 += 0.155 + sin(k * 0.01) * 0.05
				for i in 4 + rush: g.shot(p, a1 + TAU * i / (4 + rush), 3.7, 0, c); g.shot(p, -a1 * 1.1 + TAU * i / (4 + rush), 3.0, 1, 2)
			if k % 32 == 0 and not dead: g.fan(p, aim(), 5, 0.8, 5.2, 5, c2)
		"meter4":
			if k % 2 == 0:
				a1 += 0.38 + sin(k * 0.013) * 0.2
				for i in 3 + rush: g.bul.add(p.x, p.y, a1 + TAU * i / (3 + rush), 3.3 * g.bul_k, 0, [c, c2, 2][(k / 2) % 3], {"turn": 0.16 * sin(k * 0.02)})
			if k % 32 == 0: g.ring(p, 22, 2.6, 2 if rush else 1, 3, a1); G.sfx("bell", -10)
			if k % 32 == 16 and not dead: g.bul.beam(p.x, p.y, aim(), 24, 0.45, 0.9, 0.5, 0, {"src": self}); G.sfx("laser", -10)
