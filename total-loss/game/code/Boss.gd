class_name Boss
extends RefCounted
# 头目：每个都有看得见的预备动作和一个能还手的空档
const D := {
	"fender": {cn="芬德博士", model="fender", hp=26, scale=1.0, r=.95}, "skip": {cn="斯基普·斯特林", model="skip", hp=22, scale=1.15, r=.42},
	"applause": {cn="掌声先生", model="applause", hp=34, scale=1.2, r=.45}, "paragon": {cn="帕拉贡先生", model="paragon", hp=46, scale=1.2, r=.45},
	"mascot": {cn="大促熊", model="mascot", hp=34, scale=1.0, r=.85}, "dealer": {cn="庄家", model="dealer", hp=38, scale=1.15, r=.45}, "zero": {cn="零号", model="zero", hp=44, scale=1.05, r=.38},
}
var id := ""; var a: Sim.Actor; var hp := 1.; var mx := 1.; var model := ""; var scale := 1.; var st := "wait"; var t := 0.; var dir := Vector2.RIGHT; var n := 0; var ph := 1; var spin := 0.; var stun := 0.; var supply := 4.; var line := false; var fired := 0; var side := 1.; var dead := false; var inv := 0.; var marks := []; var air := 0.; var reel := 0; var decoys := []
func _init(s: Sim, i: String):
	id = i; var d: Dictionary = D[i]; model = d.model if i != "paragon" else "paracar"; scale = d.scale; hp = d.hp * float(s.mods.get("_bhp", 1.)); mx = hp
	a = s._actor("B", s.L.entries[0] if not s.L.entries.is_empty() else Vector2(s.L.w / 2., s.L.h / 2.)); a.boss = self; a.r = d.r; a.hp = 99; a.wid = {"fender": "bang", "skip": "revolver", "applause": "fists", "paragon": "smg", "mascot": "fists", "dealer": "fists", "zero": "dual"}[i]; a.ang = (s.pl.pos - a.pos).angle(); t = 1.4; marks = s.L.entries
func frac() -> float: return clampf(hp / mx, 0., 1.)
func _go(x: String, tm: float): st = x; t = tm; fired = 0
func shot(s: Sim, p: Vector2, an: float, v: float, w := "pistol"):
	var b := Sim.Bullet.new(); b.id = s.nid; s.nid += 1; b.p = p; b.pp = p; b.v = Vector2.from_angle(an) * v; b.team = 1; b.w = w; b.own = a.id; b.life = 4.; s.bullets.append(b)
func fire(s: Sim, an: float, v: float, w := "revolver"): var tip := a.pos + Vector2.from_angle(an) * (a.r + .4); shot(s, tip, an, v); s.ev.append(["shot", a.id, w, tip, an, 1])
func walk(s: Sim, v: Vector2, dt: float): a.vel = a.vel.lerp(v, 1. - exp(-dt * 9.)); a.pos += a.vel * dt; var r := s.push_out(a.pos, a.r, a); a.pos = r[0]; a.moving = a.vel.length()
func face(p: Vector2, sp: float, dt: float): a.ang = rotate_toward(a.ang, (p - a.pos).angle(), sp * dt)
func summon(s: Sim, what: Array):
	var c := 0
	for x in s.actors: if x.alive and x.team == 1 and x != a and x.t != "j": c += 1
	if c >= 4: return
	for w in what: var p: Vector2 = marks[1 + s.rng.randi() % maxi(1, marks.size() - 1)]; var e := s.spawn(w, p, (s.pl.pos - p).angle(), "wander"); s.total += 1; e.alerted = true; e.st = "chase"; e.react = .5; e.tm = 9.; e.last = s.pl.pos; e.think = 40; s.ev.append(["enter", p])
func tick(s: Sim, dt: float):
	if dead: return
	inv -= dt; t -= dt; stun -= dt; supply -= dt; var p := s.pl.pos; var to := p - a.pos; a.see = true
	if supply <= 0.:
		supply = 5.; var ok: bool = Defs.W[s.pl.wid].k == "gun" and s.pl.ammo > 0
		for it in s.items: if not it.gone and it.ammo > 0 and Defs.W[it.w].k == "gun": ok = true
		if not ok and not s.L.items.is_empty(): var q = s.L.items[s.rng.randi() % s.L.items.size()]; var wid: String = ["pistol", "shotgun", "smg", "rifle", "revolver"][s.rng.randi() % 5]; s.drop(wid, q.p); s.ev.append(["enter", q.p])
	if not s.pl.alive: walk(s, Vector2.ZERO, dt); return
	if ph == 1 and hp < mx * .5: ph = 2; s.ev.append(["phase", a.pos]); inv = .8; a.vel = Vector2.ZERO; _phase(s)
	match id:
		"fender": _fender(s, dt, p, to, 1.)
		"skip": _skip(s, dt, p, to)
		"applause": _applause(s, dt, p, to)
		"paragon": _paragon(s, dt, p, to)
		"mascot": _mascot(s, dt, p, to)
		"dealer": _dealer(s, dt, p, to)
		"zero": _zero(s, dt, p, to)
	if to.length() < a.r + s.pl.r + .1 and stun <= 0. and (id != "applause") and air <= 0. and not (id == "zero" and st != "lunge"): s.hurt_player(to.normalized(), "melee")
func _phase(s: Sim):
	match id:
		"mascot": summon(s, ["d", "d", "x"])
		"dealer": summon(s, ["w", "w"])
		"zero": s.ev.append(["fear", a.pos]); plates = 5
		"fender": summon(s, ["m", "m"])
		"skip": summon(s, ["h", "g"])
		"applause": summon(s, ["p", "p", "k"])
		"paragon": summon(s, ["r", "r"]); _go("wait", 1.); a.r = .45; model = "paragon"
# 碰碰车：瞄一条线，直冲，撞墙后晕住
func _fender(s: Sim, dt: float, p: Vector2, to: Vector2, k: float):
	line = st == "aim"
	match st:
		"wait": face(p, 5., dt); walk(s, to.normalized() * 2.4, dt); if t <= 0.: _go("aim", .72 if ph == 1 else .5); s.ev.append(["wind", a.id])
		"aim":
			if t > .16: a.ang = rotate_toward(a.ang, (p + s.pl.vel * .12 - a.pos).angle(), 6. * dt)
			walk(s, Vector2.ZERO, dt); dir = Vector2.from_angle(a.ang); if t <= 0.: _go("rush", 2.2); s.ev.append(["dash", a.pos, dir]); n += 1
		"rush":
			a.vel = dir * 19. * k; var o := a.pos; a.pos += a.vel * dt; var r := s.push_out(a.pos, a.r, a); a.pos = r[0]
			for e in s.actors: if e != a and e.alive and e.team == 1 and e.pos.distance_to(a.pos) < a.r + e.r + .1: s.kill(e, "friend", dir)
			if r[1] != Vector2.ZERO and dir.dot(-r[1]) > .35:
				if r[2] != null and s.get_e(r[2]) in [Level.GLASS, Level.DRY]: s.brk(r[2], dir, 1); return
				a.vel = Vector2.ZERO; s.ev.append(["crunch", a.pos - r[1] * a.r, r[1]]); s.ev.append(["slam", a.pos, dir])
				if ph == 2 and n % 2 == 1: _go("aim", .42)
				else: stun = 2.3 if ph == 1 else 1.8; _go("dizzy", stun)
			elif t <= 0.: _go("wait", .6)
		"dizzy": a.ang += dt * 1.5 * sin(t * 9.); walk(s, Vector2.ZERO, dt); if t <= 0.: _go("wait", .7); if n % 2 == 0 and id == "fender": var j := s.spawn("j", a.pos + Vector2.from_angle(s.rng.randf() * TAU) * 1.6, 0.); j.pos = s.push_out(j.pos, .4)[0]
# 大促熊：起跳前先亮出落点，落地以后要喘口气
func _mascot(s: Sim, dt: float, p: Vector2, to: Vector2):
	match st:
		"wait":
			face(p, 6., dt); walk(s, to.normalized() * 1.8, dt)
			if t <= 0.:
				n += 1
				if n % 3 == 0: _go("gifts", 1.1); spin = 0.
				else: _go("crouch", .34); s.ev.append(["wind", a.id])
		"crouch": walk(s, Vector2.ZERO, dt); face(p, 9., dt); if t <= 0.: dir = s.push_out(p + s.pl.vel * .22, a.r + .1)[0]; home = a.pos; st = "jump"; t = .78 if ph == 1 else .62; T = t; s.lob(a.pos, dir, t, "slam"); s.lobs.back().p1 = dir; s.ev.append(["dash", a.pos, to.normalized()])
		"jump":
			air = clampf(1. - t / T, .01, 1.); a.pos = home.lerp(dir, air)
			if t <= 0.:
				air = 0.; a.pos = s.push_out(dir, a.r)[0]; fired += 1
				if fired < (1 if ph == 1 else 3): st = "crouch"; t = .16
				else: fired = 0; stun = 1.5 if ph == 1 else 1.8; st = "dizzy"; t = stun
		"gifts":
			walk(s, Vector2.ZERO, dt); face(p, 6., dt); spin -= dt
			if spin <= 0.: spin = .3 if ph == 1 else .2; s.lob(a.pos, p + s.pl.vel * .4 + Vector2.from_angle(s.rng.randf() * TAU) * s.rng.randf_range(0., 1.6), .85, "gift"); s.ev.append(["throw", a.pos, "bball"])
			if t <= 0.: _go("wait", .7); if n % 6 == 0: summon(s, ["x", "x"])
		"dizzy": walk(s, Vector2.ZERO, dt); if t <= 0.: _go("wait", .55)
var home := Vector2.ZERO; var T := 1.; var plates := 0; var roll := 0.
# 庄家：转盘停在哪一格，就出哪一种牌
func _dealer(s: Sim, dt: float, p: Vector2, to: Vector2):
	face(p, 7., dt)
	match st:
		"wait": walk(s, to.orthogonal().normalized() * side * 2.6, dt); if t <= 0.: n += 1; reel = (reel + 1 + s.rng.randi() % 3) % 4; _go("reel", .8 if ph == 1 else .6); s.ev.append(["reels", a.pos, reel])
		"reel": walk(s, Vector2.ZERO, dt); if t <= 0.: _go(["cards", "wheel", "seven", "coins"][reel], [2.4, 3., 1.9, 1.7][reel]); spin = 0.
		"cards":
			spin -= dt
			if spin <= 0.:
				spin = .5 if ph == 1 else .38; fired += 1; s.ev.append(["shot", a.id, "tray", a.pos, a.ang, 1])
				for k in 9: if k != 2 + (fired * 3) % 6: shot(s, a.pos, a.ang + (k - 4) * .19, 9.5, "tray")
			if t <= 0.: _rest(s)
		"wheel":
			spin -= dt; if spin <= 0.: spin = .13; fired += 1; for k in (3 if ph == 1 else 4): shot(s, a.pos + Vector2.from_angle(fired * .16 * side) * .5, fired * .16 * side + TAU * k / (3. if ph == 1 else 4.), 8.)
			if t <= 0.: side = -side; _rest(s)
		"seven":
			spin -= dt
			if spin <= 0.:
				spin = .62 if ph == 1 else .5; fired += 1; dir = p + s.pl.vel * .2
				for k in [-.22, 0., .22]: s.ev.append(["tele", a.pos, (dir - a.pos).angle() + k]); s.volley.append({t=.36, p=a.pos, an=(dir - a.pos).angle() + k})
			if t <= 0.: _rest(s)
		"coins":
			spin -= dt; if spin <= 0.: spin = .17 if ph == 1 else .12; s.lob(a.pos, p + Vector2.from_angle(s.rng.randf() * TAU) * s.rng.randf_range(0., 4.5), .9, "gift")
			if t <= 0.: _rest(s); if n % 4 == 3: summon(s, ["w"])
		"tired":
			walk(s, Vector2.ZERO, dt)
			if t <= 0. and n % 2 == 0: _move(s); st = "wait"; t = .7
			elif t <= 0.: _go("wait", .6)
func _rest(_s: Sim): _go("tired", 1.25 if ph == 1 else .95)
# 零号：会冲撞，会躲子弹，会换枪，和你一样
func _zero(s: Sim, dt: float, p: Vector2, to: Vector2):
	roll -= dt; face(p, 11., dt)
	match st:
		"wait":
			walk(s, to.orthogonal().normalized() * side * 6.6 + to.normalized() * (3. if to.length() > 6.5 else -3.), dt); if a.vel.length() < 2.: side = -side
			for b in s.bullets: if b.team == 0 and roll <= 0. and b.p.distance_to(a.pos) < 2.4 and b.v.dot(a.pos - b.p) > 0.: roll = 1.5 if ph == 1 else 1.1; a.vel = b.v.orthogonal().normalized() * 19. * side; inv = .24; s.ev.append(["roll", a.pos]); break
			if t <= 0.: n += 1; fired = 0; spin = 0.; _go(["burst", "wind", "burst", "rail", "wind"][n % 5], [1.1, .34, 1.1, .55, .3][n % 5]); dir = to.normalized(); a.wid = ["dual", "shotgun", "smg", "rail", "machete"][n % 5]; s.ev.append(["spot", a.id, true]); line = st == "rail"
		"burst":
			walk(s, to.orthogonal().normalized() * side * 4., dt); spin -= dt
			if spin <= 0.:
				spin = .1 if a.wid != "shotgun" else .5; fire(s, a.ang + s.rng.randf_range(-.08, .08), 17., a.wid)
				if a.wid == "shotgun": for k in 5: shot(s, a.pos, a.ang + (k - 2) * .14, 14.)
			if t <= 0.: _go("wait", .8)
		"rail":
			walk(s, Vector2.ZERO, dt); if t <= .12: a.ang = dir.angle()
			else: dir = to.normalized()
			if t <= 0.:
				line = false; fire(s, a.ang, 60., "rail"); _go("tired", 1.)
				if ph == 2: for k in [-1, 1]: shot(s, a.pos + Vector2.from_angle(a.ang + k * .3) * .8, a.ang + k * .3, 50., "rifle")
		"wind": walk(s, Vector2.ZERO, dt); if t <= 0.: dir = (p + s.pl.vel * .1 - a.pos).normalized(); _go("lunge", .3); s.ev.append(["dash", a.pos, dir])
		"lunge":
			a.vel = dir * 24.; a.pos += a.vel * dt; var r := s.push_out(a.pos, a.r, a); a.pos = r[0]; a.ang = dir.angle()
			if r[1] != Vector2.ZERO and dir.dot(-r[1]) > .5:
				if r[2] != null and s.get_e(r[2]) in [Level.GLASS, Level.DRY]: s.brk(r[2], dir, 1)
				else: stun = 1.4; _go("tired", 1.4); s.ev.append(["bump", a.pos, r[1]])
			elif t <= 0.:
				if ph == 2 and n % 2 == 0: n += 1; _go("wind", .2)
				else: _go("wait", .7)
		"tired", "dizzy": walk(s, Vector2.ZERO, dt); if t <= 0.: _go("wait", .5); if ph == 2 and plates < 3 and n % 3 == 0: plates = 3
# 牛仔：六枪一轮，打完要装弹
func _skip(s: Sim, dt: float, p: Vector2, to: Vector2):
	match st:
		"wait":
			face(p, 9., dt); var want := to.orthogonal().normalized() * side * 4.6 + to.normalized() * (2.2 if to.length() > 7. else -2.4); walk(s, want, dt); if t <= 0.: _go("draw", .42); s.ev.append(["spot", a.id, true])
			if a.vel.length() < 1.4: side = -side
		"draw": face(p, 9., dt); walk(s, Vector2.ZERO, dt); if t <= 0.: _go("fan", .01)
		"fan":
			face(p + s.pl.vel * .1, 5., dt); walk(s, to.orthogonal().normalized() * side * 2., dt)
			if t <= 0.:
				if fired >= 6: n += 1; _go("reload", 1.75 if ph == 1 else 1.25); s.ev.append(["empty", a.pos]); return
				t = .17 if ph == 1 else .13; fire(s, a.ang + s.rng.randf_range(-.07, .07), 19.); if ph == 2: fire(s, a.ang + .3, 15.); fire(s, a.ang - .3, 15.)
				fired += 1
		"reload": face(p, 3., dt); walk(s, -to.normalized() * 3.4, dt); if t <= 0.: side = 1. if s.rng.randf() < .5 else -1.; _go("wait", .9 if ph == 1 else .5); if n % 3 == 0: summon(s, ["g"] if ph == 1 else ["m", "d"])
# 主持人：在几块幕布之间换位，弹幕有缝
func _applause(s: Sim, dt: float, p: Vector2, to: Vector2):
	walk(s, Vector2.ZERO, dt); face(p, 6., dt)
	match st:
		"wait": if t <= 0.: n += 1; _go(["spiral", "rings", "fanw"][n % 3], 3.2 if n % 3 == 0 else 2.6); s.ev.append(["cymbal", a.id, a.pos])
		"spiral":
			spin -= dt; if spin <= 0.: spin = .085; fired += 1; for k in (2 if ph == 1 else 3): shot(s, a.pos, fired * .27 * side + TAU * k / (2. if ph == 1 else 3.), 7.6)
			if t <= 0.: side = -side; _move(s)
		"rings":
			spin -= dt
			if spin <= 0.:
				spin = .8 if ph == 1 else .62; fired += 1; var gap := (p - a.pos).angle() + s.rng.randf_range(-1.1, 1.1); s.ev.append(["shot", a.id, "tshirt", a.pos, a.ang, 1])
				for k in 26: var an := TAU * k / 26.; if absf(angle_difference(an, gap)) > .36: shot(s, a.pos, an, 6.6)
			if t <= 0.: _move(s)
		"fanw":
			spin -= dt; if spin <= 0.: spin = .42; for k in 5: shot(s, a.pos, a.ang + (k - 2) * .2 + (.1 if fired % 2 else 0.), 10.5)
			if spin == .42: fired += 1; s.ev.append(["shot", a.id, "smg", a.pos, a.ang, 1])
			if t <= 0.: _move(s)
		"vanish": if t <= 0.: s.ev.append(["puff", a.pos, Vector2.ZERO]); inv = 0.; _go("wait", .75); if n % 3 == 2: summon(s, ["p"] if ph == 1 else ["p", "p"])
func _move(s: Sim):
	s.ev.append(["puff", a.pos, Vector2.ZERO]); var b := a.pos
	for m in marks: if m.distance_to(a.pos) > 1. and m.distance_to(s.pl.pos) > 4. and (b == a.pos or s.rng.randf() < .5): b = m
	a.pos = b; inv = .35; _go("vanish", .35)
# 帕拉贡：先开金车冲撞，再下车双枪扫射
func _paragon(s: Sim, dt: float, p: Vector2, to: Vector2):
	if ph == 1: a.r = 1.0; _fender(s, dt, p, to, 1.12); return
	line = false
	match st:
		"wait", "aim", "rush", "dizzy":
			face(p, 9., dt); walk(s, to.orthogonal().normalized() * side * 5.4 + to.normalized() * (2. if to.length() > 8. else -2.), dt); if a.vel.length() < 1.6: side = -side
			if t <= 0. : n += 1; _go(["sweep", "pillars", "blink"][n % 3], [1.9, 1.5, .5][n % 3]); s.ev.append(["spot", a.id, true]); spin = .45; dir = to
		"sweep":
			walk(s, Vector2.ZERO, dt); spin -= dt; a.ang = dir.angle() + sin((1.9 - t) * 3.4) * .75 * side
			if spin <= 0.: spin = .055; fire(s, a.ang, 17., "smg"); if fired % 3 == 0: fire(s, a.ang + PI, 13., "smg")
			fired += 1; if t <= 0.: side = -side; _go("tired", 1.3)
		"pillars":
			walk(s, Vector2.ZERO, dt); spin -= dt; face(p, 9., dt)
			if spin <= 0.: spin = .36; for k in 7: shot(s, a.pos, a.ang + (k - 3) * .16, 8. + fired * 1.6)
			if spin == .36: fired += 1; s.ev.append(["shot", a.id, "shotgun", a.pos, a.ang, 1])
			if t <= 0.: _go("tired", 1.1)
		"blink": if t <= 0.: _move(s); st = "wait"; t = .5; if hp < mx * .3: summon(s, ["b"])
		"tired": walk(s, Vector2.ZERO, dt); if t <= 0.: _go("wait", .8)
func hurt(s: Sim, _x, dm: int, by: String, d := Vector2.ZERO):
	if dead or inv > 0. or air > 0.: s.ev.append(["clang", a.pos, d]); return
	if plates > 0 and by == "shot": plates -= 1; s.ev.append(["clang", a.pos, d]); return
	var m := 1.
	if id == "fender" or (id == "paragon" and ph == 1):
		if stun <= 0. and d != Vector2.ZERO and absf(angle_difference((-d).angle(), a.ang)) < 1.35: s.ev.append(["clang", a.pos + Vector2.from_angle(a.ang) * a.r, -d]); return
		if stun > 0.: m = 1.6
	if id == "skip" and st == "reload" or st == "tired" or (id == "mascot" and stun > 0.): m = 1.5
	hp -= dm * m * (1.7 if by in ["melee", "boom"] else 1.); s.ev.append(["hit", a.id, a.pos, d]); s.addc(); s.score += 30
	if hp <= 0.:
		dead = true; a.boss = null; a.noloot = true; for x in s.actors: if x != a and x.alive and x.team == 1: s.kill(x, "friend", Vector2.ZERO)
		s.kill(a, "crash", d if d != Vector2.ZERO else Vector2.RIGHT, true); s.score += 3000; s.boss = null; s.bullets.clear(); s.wave_q.clear(); s.stop = .35
func dashed(s: Sim, _x):
	if stun > 0. or st in ["reload", "tired"] or id in ["applause", "dealer"]: hurt(s, a, 4, "melee", s.dash_dir); s.stop = .06; s.ev.append(["slam", a.pos, s.dash_dir]); s.pl.vel = -s.dash_dir * 9.; s.dash = 0.; inv = .25
	else: s.ev.append(["bonk", a.pos]); s.dash = 0.; s.pl.vel = -s.dash_dir * 9.
