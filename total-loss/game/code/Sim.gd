class_name Sim
extends RefCounted
# 规则层：不碰画面，不碰物理引擎。同样的种子加同样的输入，结果一定一样，所以回放和测试都靠它。
class Actor:
	var id := 0; var t := ""; var team := 1; var pos := Vector2.ZERO; var pp := Vector2.ZERO; var vel := Vector2.ZERO; var ang := 0.0; var r := .34
	var alive := true; var hp := 1; var wid := "fists"; var ammo := 0; var cd := 0.0
	var st := "idle"; var tm := 0.0; var down := 0.0; var launch := 0.0; var launch_v := Vector2.ZERO
	var react := 0.0; var see := false; var last := Vector2.ZERO; var path := []; var beh := "idle"; var home := Vector2.ZERO; var hang := 0.0
	var turn := 0.0; var wind := 0.0; var burst := 0; var alerted := false; var shield := false; var burn := 0.0; var think := 0; var cue := 0.0
	var moving := 0.0; var aimt := 0.0; var fuse := -1.0; var pdir := 0; var heard := false; var swing := 0.0; var stuck := 0.0; var boss = null; var noloot := false; var cust := ""; var extra := 0; var dodge := 0; var chill := 0.0; var brs := 0; var spin := 0.0; var fix = null; var mk := false
class Bullet:
	var p := Vector2.ZERO; var pp := Vector2.ZERO; var v := Vector2.ZERO; var team := 0; var w := ""; var pi := 0; var life := 1.6; var bounce := 0; var fx := 0; var near := false; var own := 0; var dm := 1; var hit := []; var id := 0; var trav := 0.0; var fall := 0.0; var split := 0; var big := 0.0; var bang := 0.0; var home := 0; var kt := ""
class Item:
	var id := 0; var w := ""; var ammo := 0; var p := Vector2.ZERO; var v := Vector2.ZERO; var fly := 0.0; var ang := 0.0; var team := 0; var spin := 0.0; var gone := false; var lethal := false; var thr := ""; var ret := false; var roll := false; var frag := false; var hits := []; var tmp := false; var back := false
var L: Level
var rng := RandomNumberGenerator.new()
var ev := []                 # 本步事件，画面和声音来取
var actors: Array[Actor] = []; var bullets: Array[Bullet] = []; var items: Array[Item] = []
var fires := []              # {p, t, r, team}
var pl: Actor
var V: PackedByteArray; var H: PackedByteArray; var W := 0; var Hh := 0
var cellp := []              # 每格的道具下标
var block := PackedByteArray()
var field := PackedInt32Array(); var fcell := Vector2i(-9, -9)
var time := 0.0; var tick_n := 0; var nid := 1
var dash := 0.0; var dash_cd := 0.0; var dash_dir := Vector2.RIGHT; var dash_hit := []; var stun := 0.0; var execu := 0.0; var exec_t: Actor
var film := Defs.FILM; var slow := false; var ts := 1.0; var stop := 0.0
var head := "stock"; var mods := {}; var airbag := 0
var score := 0; var combo := 0; var combo_t := 0.0; var best := 0; var combo_sum := 0; var kills := 0; var total := 0; var how := {}; var used := {}; var tally := {}; var shots := 0; var smash := 0
var over := false; var clear := false; var clear_t := 0.0; var wave_q := []; var boss = null; var god := false
var killer := ""; var lobs := []; var volley := []; var wrecks := []; var pets := []; var plates := 0; var ring_n := 0; var dash_ch := 1; var thorn_cd := 0.0; var drone_cd := 0.6; var regen_t := 0.0; var plate_t := 0.0; var panic := 0.0; var sawhit := {}; var zapd := 0; var zapping := false; var car_hp := 0; var foams := 0
# 2.1 夜班改装用的状态，规则都在 Mods.gd
var calmk := 1.; var adv := false; var tc := {}; var x := {}; var ents := []; var echo := []; var hist := []; var faking = null; var frz := 0.; var fslow := 0.; var heat := 0.; var gad := ""; var gcd := 0.; var gcdm := 12.; var gch := 0; var gmax := 1; var pocket = null; var spent := 0; var field2 := PackedInt32Array(); var fcell2 := Vector2i(-9, -9)
var inv := 0.0; var tick_wave := 3.6; var prev := 0; var name_kill := ""
func _init(level: Level, sd := 1, hd := "stock", m := {}):
	L = level; head = hd; mods = m; rng.seed = sd
	for k in Defs.head(hd).get("m", {}): mods[k] = int(mods.get(k, 0)) + int(Defs.head(hd).m[k])
	V = L.V.duplicate(); H = L.H.duplicate(); W = L.w; Hh = L.h
	cellp.resize(W * Hh); block.resize(W * Hh); field.resize(W * Hh); field2.resize(W * Hh)
	for i in W * Hh: cellp[i] = []; block[i] = 1 if L.room[i / W][i % W] == "." and not L.meta.has("yard") else 0
	for i in L.props.size():
		var q = L.props[i]
		if q.light or q.flat: continue
		for y in range(maxi(0, int(q.p.y - q.s.y - .01)), mini(Hh - 1, int(q.p.y + q.s.y - .01)) + 1):
			for x in range(maxi(0, int(q.p.x - q.s.x - .01)), mini(W - 1, int(q.p.x + q.s.x - .01)) + 1):
				cellp[y * W + x].append(i)
				if absf(x + .5 - q.p.x) < q.s.x + .22 and absf(y + .5 - q.p.y) < q.s.y + .22: block[y * W + x] = 1
	pl = _actor("P", L.start); pl.team = 0; pl.r = Defs.PR; pl.ang = L.start_ang; pl.wid = "fists"
	if head == "airbag" or has("airbag"): airbag = maxi(1, has("airbag")) + int(head == "airbag" and has("airbag") > 0)
	tc = Night.tags(mods); for v in tc.values(): if v >= 3: calmk += .07
	film = film_max(); if has("c_film"): film = 0.
	plates = 2 * has("plates") if has("plates") < 3 else has("plates"); dash_ch = dmax()
	if L.meta.has("drive"): pl.t = "R"; pl.r = .8; pl.wid = "fists"; car_hp = 6 + 2 * has("airbag")
	if head == "ornament": give(pl, ["pistol", "smg", "shotgun", "rifle", "revolver", "nail", "sawn", "flare"][rng.randi() % 8])
	if L.meta.has("drive"): pl.wid = "fists"
	elif mods.has("start_w") and pl.wid == "fists": give(pl, mods.start_w, int(mods.get("start_am", -1)))
	for s in L.spawns: spawn(s.t, s.p, s.ang, s.beh)
	for it in L.items: drop(it.id, it.p, -1)
	for i in has("pet"): pets.append({p=pl.pos + Vector2(-.6 - i * .4, .5), pp=pl.pos, v=Vector2.ZERO, cd=1. + i * .7, ang=0.})
	var fb := has("first_blood"); var cand := actors.filter(func(a): return a.team == 1 and a.t != "j" and not a.t in Defs.BIG)
	var el := (.3 + .15 * has("c_elite") if has("c_elite") or L.meta.has("elite") else 0.) + minf(.4, .02 * int(mods.get("_deep", 0)))
	if el > 0.: for a in cand: if rng.randf() < el: a.extra = 1
	while fb > 0 and cand.size() > 2: fb -= 1; var c: Actor = cand[rng.randi() % cand.size()]; cand.erase(c); actors.erase(c)
	total = actors.size() - 1; wave_q = L.waves.duplicate(true)
	if L.meta.has("boss"): boss = Boss.new(self, L.meta.boss); total += 1
	adv = Mods.on(mods) and not L.meta.has("drive"); if adv: Mods.start(self)
func has(m) -> int: return mods.get(m, 0)
func tier(g: String) -> int: var n := int(tc.get(g, 0)); return 2 if n >= 6 else (1 if n >= 3 else 0)
func dmax() -> int: return 1 + has("dash2") + has("dash3") + has("b_spring")
func nsaw() -> int: return has("saw") + 3 * has("x_grinder")
func saw_r() -> float: return 1.35 + .75 * has("x_grinder") + .5 * has("saw_big")
func saw_pos(i: int, n: int) -> Vector2: return pl.pos + Vector2.from_angle(time * (3.6 + 2. * has("saw_big")) + TAU * i / n) * saw_r()
func nd() -> int: return has("drone") + 2 * has("x_swarm") + has("x_army") + int(tier("pal") > 1)
# 有没有敌人正看着你
func seen() -> bool:
	for a in actors: if a.team == 1 and a.alive and a.see: return true
	return false
func big(a: Actor) -> bool: return a.t in Defs.BIG
func film_max() -> float: return 0. if has("c_film") else Defs.FILM * (2. if head == "film" else 1.) * (1. + .5 * has("film")) * (1.6 if has("b_film") else 1.) * (1.2 if tier("film") > 0 else 1.) * (.7 if has("_a8") else 1.)
func _actor(t, p) -> Actor:
	var a := Actor.new(); a.id = nid; nid += 1; a.t = t; a.pos = p; a.pp = p; a.home = p; actors.append(a); return a
func spawn(t: String, p: Vector2, ang := 0., beh := "idle") -> Actor:
	var d: Dictionary = Defs.E[t]; var a := _actor(t, p); a.ang = ang; a.hang = ang; a.beh = beh; a.r = d.get("r", .34); a.hp = d.get("hp", 1); a.wid = d.w; a.shield = d.get("shield", false)
	if Defs.W.has(d.w): a.ammo = Defs.W[d.w].get("mag", 0)
	if t == "m": a.wid = ["bat", "iron", "golf", "pipe", "pan", "wrench", "hockey", "cue", "machete", "skate"][rng.randi() % 10] if L.meta.has("v2") else ["bat", "iron", "golf", "bat", "pan"][rng.randi() % 5]
	if t in ["g", "s", "h", "r"] and L.meta.has("v2") and rng.randf() < .38: a.wid = {"g": ["silenced", "deagle", "revolver"], "s": ["tommy", "dual", "tommy"], "h": ["autoshot", "sawn", "shotgun"], "r": ["carbine", "burst", "burst"]}[t][rng.randi() % 3]; a.ammo = Defs.W[a.wid].mag
	a.dodge = d.get("dodge", 0)
	a.think = a.id % 5; a.tm = rng.randf() * 2.; a.pdir = rng.randi() % 4; return a
func give(a: Actor, w: String, am := -1): a.wid = w; a.ammo = am if am >= 0 else mag(w)
func mag(w) -> int:
	var m: int = Defs.W[w].get("mag", 0)
	if head == "magnet": m = int(ceil(m * 1.5))
	if head == "muffler": m = int(ceil(m * .67))
	if has("c_mag"): m = int(ceil(m * .5))
	if has("b_ghost"): m = int(ceil(m * .75))
	if has("wild_blood"): m = int(ceil(m * .5))
	return int(ceil(m * (1. + .35 * has("mag")) * (1.2 if tier("lead") > 0 else 1.)))
func drop(w: String, p: Vector2, am := -1, v := Vector2.ZERO) -> Item:
	if not Defs.W.has(w) or w == "fists" or w == "nutrifle" or Defs.W[w].get("hid", false) or (has("c_noguns") and Defs.W[w].k == "gun"): return null
	var it := Item.new(); it.id = nid; nid += 1; it.w = w; it.p = p; it.v = v; it.ammo = am if am >= 0 else mag(w); it.ang = rng.randf() * TAU; items.append(it); return it
# ---------- 几何 ----------
func vt(x, y) -> int: return V[y * (W + 1) + x] if x >= 0 and y >= 0 and x <= W and y < Hh else 1
func ht(x, y) -> int: return H[y * W + x] if x >= 0 and y >= 0 and x < W and y <= Hh else 1
static func solid(t: int) -> bool: return t >= 1 and t <= 4
# 射线：返回 {hit, p, kind, e(边), n, prop, glass:[边]}；mode 0 视线 1 子弹 2 走路
func ray(a: Vector2, b: Vector2, mode := 0) -> Dictionary:
	var d := b - a; var ln := d.length(); var g := []
	if ln < 1e-6: return {hit=false, p=b, glass=g, f=1.}
	var x := int(floor(a.x)); var y := int(floor(a.y)); var sx := 1 if d.x > 0 else -1; var sy := 1 if d.y > 0 else -1
	var tx := INF if absf(d.x) < 1e-9 else ((x + (1 if sx > 0 else 0)) - a.x) / d.x; var ty := INF if absf(d.y) < 1e-9 else ((y + (1 if sy > 0 else 0)) - a.y) / d.y
	var dx := INF if absf(d.x) < 1e-9 else absf(1. / d.x); var dy := INF if absf(d.y) < 1e-9 else absf(1. / d.y)
	var bt := 2.; var bp := -1; var bn := Vector2.ZERO
	for _k in 200:
		if x >= 0 and y >= 0 and x < W and y < Hh:
			for i in cellp[y * W + x]:
				var q = L.props[i]
				if not q.tall and mode != 2: continue
				var r := _slab(a, d, q)
				if r[0] < bt: bt = r[0]; bp = i; bn = r[1]
		var t: float = minf(tx, ty)
		if bt <= t and bt <= 1.:
			if bn == Vector2.ZERO: bn = -d.normalized()
			return {hit=true, p=a + d * bt, kind="prop", prop=bp, n=bn, glass=g, f=bt}
		if t > 1.: return {hit=false, p=b, glass=g, f=1.}
		var et := 0; var e; var n := Vector2.ZERO
		if tx < ty:
			var ex := x + (1 if sx > 0 else 0); et = vt(ex, y); e = [0, ex, y]; n = Vector2(-sx, 0); x += sx; tx += dx
		else:
			var ey := y + (1 if sy > 0 else 0); et = ht(x, ey); e = [1, x, ey]; n = Vector2(0, -sy); y += sy; ty += dy
		if et == Level.GLASS:
			if mode == 2: return {hit=true, p=a + d * t, kind="edge", et=et, e=e, n=n, glass=g, f=t}
			g.append([e, a + d * t])
		elif et == Level.SOLID or et == Level.DRY or (et == Level.DOOR and mode != 2): return {hit=true, p=a + d * t, kind="edge", et=et, e=e, n=n, glass=g, f=t}
	return {hit=false, p=b, glass=g, f=1.}
func _slab(a: Vector2, d: Vector2, q) -> Array:
	var t0 := 0.; var t1 := 1.; var n := Vector2.ZERO
	for ax in 2:
		var lo: float = q.p[ax] - q.s[ax]; var hi: float = q.p[ax] + q.s[ax]
		if absf(d[ax]) < 1e-9:
			if a[ax] < lo or a[ax] > hi: return [2., n]
			continue
		var u := (lo - a[ax]) / d[ax]; var v := (hi - a[ax]) / d[ax]; var s := -1.
		if u > v: var z := u; u = v; v = z; s = 1.
		if u > t0: t0 = u; n = Vector2(s, 0) if ax == 0 else Vector2(0, s)
		t1 = minf(t1, v)
		if t0 > t1: return [2., n]
	return [t0, n]
func los(a: Vector2, b: Vector2) -> bool: return not ray(a, b, 0).hit
func walkable(a: Vector2, b: Vector2, r := .3) -> bool:
	var n := (b - a).normalized().orthogonal() * r
	return not ray(a + n, b + n, 2).hit and not ray(a - n, b - n, 2).hit
func set_e(e, t):
	if e[0] == 0: V[e[2] * (W + 1) + e[1]] = t
	else: H[e[2] * W + e[1]] = t
	fcell = Vector2i(-9, -9)
func get_e(e) -> int: return vt(e[1], e[2]) if e[0] == 0 else ht(e[1], e[2])
func mid(e) -> Vector2: return Vector2(e[1], e[2] + .5) if e[0] == 0 else Vector2(e[1] + .5, e[2])
func brk(e, dir: Vector2, by := 0):
	var t := get_e(e)
	if t == Level.GLASS:
		set_e(e, Level.BROKEN); ev.append(["glass", e, dir]); noise(mid(e), 7., by); if by == 0: smash += 1
	elif t == Level.DRY:
		set_e(e, Level.BROKEN); ev.append(["dry", e, dir]); noise(mid(e), 9., by); if by == 0: smash += 1
	elif t == Level.DOOR: open_door(e, dir, by, true)
func open_door(e, dir: Vector2, by := 0, hard := false):
	set_e(e, Level.NONE); var m := mid(e); var n := Vector2(signf(dir.x), 0) if e[0] == 0 else Vector2(0, signf(dir.y))
	if n == Vector2.ZERO: n = Vector2(1, 0) if e[0] == 0 else Vector2(0, 1)
	ev.append(["door", e, n, hard]); if by == 0 and hard and has("boom_door"): lobs.append({p0=m, p1=m, t=0., T=.04, kind="safe", r=1.7})
	if hard: noise(m, 6., by)
	if by == 0:
		for a in actors:
			if a.alive and a.team == 1 and not big(a) and a.t != "j" and a.boss == null and a.down <= 0.:
				var q := a.pos - m
				if q.length() < 1.15 and q.dot(n) > -.05:
					if hard: kill(a, "door", dir.normalized())
					else: knock(a, n * 5., 2.2); ev.append(["thud", a.pos])
func push_out(p: Vector2, r: float, a: Actor = null) -> Array:
	var hitn := Vector2.ZERO; var he = null; var hp := -1
	for _i in 2:
		var x0 := int(floor(p.x - r - .1)); var x1 := int(floor(p.x + r + .1)); var y0 := int(floor(p.y - r - .1)); var y1 := int(floor(p.y + r + .1))
		for y in range(y0, y1 + 1):
			for x in range(x0, x1 + 1):
				for k in 2:
					var t: int = vt(x, y) if k == 0 else ht(x, y)
					if not solid(t): continue
					if k == 0 and (y < 0 or y >= Hh): continue
					if k == 1 and (x < 0 or x >= W): continue
					var c := Vector2(x, clampf(p.y, y, y + 1)) if k == 0 else Vector2(clampf(p.x, x, x + 1), y)
					var d := p - c; var l := d.length(); var m := r + .08
					if l < m:
						if t == Level.DOOR and a != null and a.t != "j":
							var dir := a.vel if a.vel.length() > .1 else -d
							if a.team == 0 and dash > 0.: open_door([k, x, y], dir, 0, true)
							elif a.team == 0: open_door([k, x, y], dir, 0, false)
							elif a.launch > 0.: open_door([k, x, y], dir, 0, true)
							else: open_door([k, x, y], dir, 1, false)
							continue
						hitn = d / l if l > 1e-5 else Vector2.RIGHT; he = [k, x, y]; p = c + hitn * m
				if x >= 0 and y >= 0 and x < W and y < Hh:
					for i in cellp[y * W + x]:
						var q = L.props[i]; var c := Vector2(clampf(p.x, q.p.x - q.s.x, q.p.x + q.s.x), clampf(p.y, q.p.y - q.s.y, q.p.y + q.s.y)); var d := p - c; var l := d.length()
						if l < r:
							if l > 1e-5: hitn = d / l; p = c + hitn * r
							else:
								var ex: float = q.s.x - absf(p.x - q.p.x); var ey: float = q.s.y - absf(p.y - q.p.y)
								if ex < ey: hitn = Vector2(signf(p.x - q.p.x + 1e-6), 0); p.x = q.p.x + hitn.x * (q.s.x + r)
								else: hitn = Vector2(0, signf(p.y - q.p.y + 1e-6)); p.y = q.p.y + hitn.y * (q.s.y + r)
							hp = i; he = null
	return [p, hitn, he, hp]
# ---------- 寻路 ----------
func pass_e(x, y, dx, dy) -> bool:
	var t: int
	if dx != 0: t = vt(x + (1 if dx > 0 else 0), y)
	else: t = ht(x, y + (1 if dy > 0 else 0))
	return t == 0 or t == Level.DOOR or t == Level.BROKEN
func flood(c: Vector2i, out: PackedInt32Array):
	out.fill(9999)
	if c.x < 0 or c.y < 0 or c.x >= W or c.y >= Hh: return
	var q: Array[int] = [c.y * W + c.x]; out[q[0]] = 0; var i := 0
	while i < q.size():
		var k := q[i]; i += 1; var x := k % W; var y := k / W; var dd := out[k] + 1
		for o in 4:
			var dx: int = [1, -1, 0, 0][o]; var dy: int = [0, 0, 1, -1][o]; var nx := x + dx; var ny := y + dy
			if nx < 0 or ny < 0 or nx >= W or ny >= Hh: continue
			var j := ny * W + nx
			if out[j] <= dd or block[j] or not pass_e(x, y, dx, dy): continue
			out[j] = dd; q.append(j)
var _tmp := PackedInt32Array()
func path_to(a: Vector2, b: Vector2) -> Array:
	_tmp.resize(W * Hh); var cb := Vector2i(int(b.x), int(b.y)); flood(cb, _tmp); var x := clampi(int(a.x), 0, W - 1); var y := clampi(int(a.y), 0, Hh - 1); var out := []
	for _i in 120:
		var bx := x; var by := y; var bd := _tmp[y * W + x]
		for o in 4:
			var dx: int = [1, -1, 0, 0][o]; var dy: int = [0, 0, 1, -1][o]; var nx := x + dx; var ny := y + dy
			if nx < 0 or ny < 0 or nx >= W or ny >= Hh or not pass_e(x, y, dx, dy): continue
			if _tmp[ny * W + nx] < bd: bd = _tmp[ny * W + nx]; bx = nx; by = ny
		if bx == x and by == y: break
		x = bx; y = by; out.append(Vector2(x + .5, y + .5))
	if not out.is_empty() and out.back().distance_to(b) < 1.: out[-1] = b
	return out
func chase_dir(a: Actor) -> Vector2:
	if walkable(a.pos, pl.pos, a.r * .9): return (pl.pos - a.pos).normalized()
	var c := Vector2i(int(pl.pos.x), int(pl.pos.y))
	if c != fcell: fcell = c; flood(c, field)
	var x := clampi(int(a.pos.x), 0, W - 1); var y := clampi(int(a.pos.y), 0, Hh - 1); var bd := field[y * W + x]; var bp := a.pos; var got := false
	# 顺着场往前看几格，能直走就直走
	var cx := x; var cy := y; var tgt := a.pos
	for s in 5:
		var nb := false
		for o in 4:
			var dx: int = [1, -1, 0, 0][o]; var dy: int = [0, 0, 1, -1][o]; var nx := cx + dx; var ny := cy + dy
			if nx < 0 or ny < 0 or nx >= W or ny >= Hh or not pass_e(cx, cy, dx, dy): continue
			if field[ny * W + nx] < bd: bd = field[ny * W + nx]; bp = Vector2(nx + .5, ny + .5); nb = true
		if not nb: break
		cx = int(bp.x); cy = int(bp.y)
		if s == 0 or walkable(a.pos, bp, a.r * .85): tgt = bp; got = true
		else: break
	return (tgt - a.pos).normalized() if got else Vector2.ZERO
# ---------- 主循环 ----------
# inp: {mv:Vector2, aim:Vector2(世界坐标), b:位 1开火 2投捡 4撞 8慢放}
func tick(mv: Vector2, aim: Vector2, b: int):
	ev.clear(); tick_n += 1
	for a in actors: a.pp = a.pos
	for q in bullets: q.pp = q.p
	var press := b & ~prev; prev = b
	if stop > 0.: stop -= Defs.DT; ts = .06
	else:
		if has("panic") and film > .4 and panic <= 0.:
			for q in bullets: if q.team == 1 and q.p.distance_to(pl.pos) < 2.6 and q.v.dot(pl.pos - q.p) > 0.: panic = .5; break
		panic -= Defs.DT
		var want := ((((b & 8) != 0 or panic > .2) and film > 0.02) or fslow > 0.) and pl.alive and not over; var lo := .3 if tier("film") < 2 else .22
		if want != slow: slow = want; ev.append(["slow", slow])
		ts = lerpf(ts, lo if slow else 1., .16) if absf(ts - (lo if slow else 1.)) > .01 else (lo if slow else 1.)
		if ts < lo: ts = lo
		if fslow > 0.: fslow -= Defs.DT
		elif slow: film -= Defs.DT
	var dt := Defs.DT * ts; time += dt
	if pl.alive: _player(mv, aim, b, press, dt)
	if adv and pl.alive: Mods.tick(self, aim, press, dt)
	if frz > 0.: frz -= dt
	else:
		if ents.is_empty():
			for a in actors: if a != pl and a.alive: _enemy(a, dt)
		else: for a in actors: if a != pl and a.alive: Mods.enemy(self, a, dt)
		if boss != null: boss.tick(self, dt)
	if pl.alive: _aids(dt)
	_lobs(dt)
	_bodies(dt); _bullets(dt); _items(dt); _fires(dt)
	if combo > 0:
		combo_t -= dt
		if combo_t <= 0.: _bank()
	if not wave_q.is_empty() and not over: _waves(dt)
	if not clear and not over and wave_q.is_empty() and boss == null:
		var n := 0
		for a in actors: if a.team == 1 and a.alive and a.t != "j": n += 1
		if n == 0 and total > 0: clear = true; clear_t = time; lobs.clear(); _bank(); ev.append(["clear"])
func _waves(dt: float):
	var n := 0
	for a in actors: if a.team == 1 and a.alive and a.t != "j": n += 1
	tick_wave -= dt
	if n > 1 or tick_wave > 0.: return
	var w = wave_q.pop_front(); tick_wave = 1.6; ev.append(["wave", wave_q.size()]); var k := rng.randi()
	var es := L.entries.duplicate(); es.sort_custom(func(a, b): return a.distance_squared_to(pl.pos) > b.distance_squared_to(pl.pos))
	es = es.slice(0, maxi(2, es.size() - 1))
	for q in w:
		for i in int(q.substr(1)) if q.length() > 1 else 1:
			var p: Vector2 = es[k % es.size()] + Vector2(rng.randf_range(-.3, .3), rng.randf_range(-.3, .3)); k += 1
			var a := spawn(q[0], p, (pl.pos - p).angle(), "wander"); total += 1; a.alerted = true; a.st = "check" if Defs.E[q[0]].run > 0. else "idle"; a.last = pl.pos; a.path = path_to(p, pl.pos) if Defs.E[q[0]].run > 0. else []; a.tm = 9.; a.think = 30 + (k % 5) * 8; ev.append(["enter", p])
func _bank():
	if combo > 1: combo_sum += combo * combo * 60; score += combo * combo * 60
	ev.append(["combo_end", combo]); combo = 0
func _player(mv: Vector2, aim: Vector2, b: int, press: int, dt: float):
	var p := pl; var sp := Defs.PSPEED * (1. + .08 * has("speed")) * (.82 if head == "bowling" else 1.) * float(Defs.W[pl.wid].get("slow", 1.)); if adv: sp *= Mods.speed(self)
	if L.meta.has("drive"): _drive(mv, aim, b, press, dt); return
	p.cd -= dt; dash_cd -= dt; stun -= dt; p.swing -= dt
	if slow: dt *= 1.45 + .5 * has("film_rof")      # 慢放时自己稍快一点
	var to := aim - p.pos
	if to.length() > .05 and execu <= 0.: p.ang = to.angle()
	if execu > 0.:
		execu -= dt; p.vel = Vector2.ZERO
		if execu <= 0. and exec_t != null and exec_t.alive: kill(exec_t, "stomp", Vector2.from_angle(p.ang)); exec_t = null
		return
	if dash > 0.:
		dash -= dt; p.vel = dash_dir * Defs.DASH_V * (1.25 if head == "bumper" else 1.)
		var o := p.pos; _move(p, dt, true)
		if not has("wild_blink"): _dash_hits(o)
		if adv: Mods.dash_on(self)
		if head == "hotrod" or has("trail"): if fires.is_empty() or fires.back().p.distance_to(o) > .5: fires.append({p=o, t=2.2 + 6. * has("x_lava"), r=.45 + .3 * has("x_lava"), team=0, a=.12})
		if has("dash_flect"):
			for q in bullets: if q.team == 1 and q.p.distance_to(p.pos) < 1.3: q.team = 0; q.v = -q.v * 1.2; q.own = p.id; q.life = 1.5; ev.append(["parry", q.p])
		if dash <= 0.:
			p.vel = dash_dir * sp * .6; if adv: Mods.dash_end(self)
			if has("dash_shock"):
				ev.append(["puff", p.pos, dash_dir])
				for a in actors: if a.team == 1 and a.alive and a.boss == null and not big(a) and a.t != "j" and a.down <= 0. and a.pos.distance_to(p.pos) < 1.7: knock(a, (a.pos - p.pos).normalized() * 11., 2.); a.launch = .35
			if has("dash_load") and Defs.W[p.wid].k == "gun": p.ammo = mini(p.ammo + int(ceil(mag(p.wid) * .12)) * has("dash_load"), mag(p.wid))
	else:
		var tv := mv.limit_length(1.) * sp * (0. if stun > 0. else 1.)
		p.vel = p.vel.lerp(tv, 1. - exp(-dt * (22. if tv.length() > .1 else 18.)))
		_move(p, dt, false)
		if dash_cd <= 0.: dash_ch = dmax()
		if press & 4 and dash_ch > 0 and stun <= 0.:
			dash_ch -= 1
			dash_dir = mv.normalized() if mv.length() > .1 else Vector2.from_angle(p.ang); dash = Defs.DASH_T * (1.3 if head == "bumper" else 1.) * (1. + .15 * has("dash_len")); dash_cd = Defs.DASH_CD * (.5 if head == "bumper" else 1.) * pow(.8, has("dash_cd")) * (.55 if Defs.W[p.wid].get("glide", false) else 1.); dash_hit = []; ev.append(["dash", p.pos, dash_dir]); if adv: dash_cd *= Mods.dash_cd(self); Mods.dash_go(self)
	p.moving = p.vel.length()
	if press & 2: _alt()
	if p.brs > 0 and p.cd <= 0. and dash <= 0. and Defs.W[p.wid].k == "gun":
		p.brs -= 1; p.cd = .055 if p.brs > 0 else Defs.W[p.wid].cd
		if p.ammo > 0: p.ammo -= 1; shots += 1; _shoot(p, Defs.W[p.wid], 0)
		return
	p.spin = minf(1., p.spin + dt / .4) if (b & 1) and Defs.W[p.wid].has("wind") else maxf(0., p.spin - dt * 2.)
	if head == "magnet" and p.wid == "fists" and tick_n % 6 == 0:
		for it in items:
			if not it.gone and it.fly <= 0. and Defs.W[it.w].k == "gun" and it.ammo > 0 and it.p.distance_to(p.pos) < 3.2 and los(p.pos, it.p): _take(it); break
	if (b & 1) and p.cd <= 0. and (dash <= 0. or (has("dash_shot") and Defs.W[p.wid].k == "gun")): _attack(press & 1 != 0)
func _dash_hits(o: Vector2):
	for a in actors:
		if a.team != 1 or not a.alive or a.id in dash_hit: continue
		var c := Geometry2D.get_closest_point_to_segment(a.pos, o, pl.pos)
		if c.distance_to(a.pos) < a.r + pl.r + .16:
			dash_hit.append(a.id)
			if a.t == "j": a.fuse = minf(a.fuse, .05) if a.fuse >= 0. else .05; continue
			if a.boss != null: a.boss.dashed(self, a); continue
			if a.t == "q": ev.append(["bonk", a.pos]); a.down = 1.6; a.hp -= 1; dash = 0.; pl.vel = -dash_dir * 6.; stop = .05; if a.hp <= 0: kill(a, "crash", dash_dir)
			if a.t == "q": continue
			if a.t == "u" and a.st == "dizzy": kill(a, "crash", dash_dir, true); stop = .07; continue
			if big(a) and has("dash_big"):
				ev.append(["bonk", a.pos]); a.hp -= 3; a.vel += dash_dir * 6.; stop = .05; if a.hp <= 0: kill(a, "crash", dash_dir, true)
				continue
			if big(a): ev.append(["bonk", a.pos]); stun = .45; dash = 0.; pl.vel = -dash_dir * 6.; a.react = .1; a.alerted = true; a.see = true; stop = .06; continue
			if has("dash_steal") and pl.wid == "fists" and Defs.W.has(a.wid) and Defs.W[a.wid].k == "gun" and not a.wid in ["nutrifle", "tray"] and not has("c_noguns"): give(pl, a.wid, maxi(a.ammo, mag(a.wid) / 2)); a.wid = "fists"; ev.append(["take", pl.wid, a.pos])
			var dv := (dash_dir * .85 + (a.pos - pl.pos).normalized() * .4).normalized()
			if head == "bowling" or has("dash_kill") or a.t in ["d", "k", "p", "x"]: kill(a, "crash", dv); stop = .05; if has("x_train"): dash_cd = 0.; dash_ch = dmax()
			if not a.alive: continue
			if a.shield: a.shield = false; ev.append(["shield", a.pos, dv])
			knock(a, dv * 15.5, 2.6); a.launch = .5; stop = .045; ev.append(["slam", a.pos, dv]); addc()
func _move(a: Actor, dt: float, dashing: bool):
	var step := a.vel * dt; var n := maxi(1, int(ceil(step.length() / .16)))
	for i in n:
		a.pos += step / n
		var r := push_out(a.pos, a.r, a); a.pos = r[0]
		if r[1] != Vector2.ZERO:
			if dashing and dash_dir.dot(-r[1]) > .45:
				if r[2] != null and get_e(r[2]) in [Level.GLASS, Level.DRY]: brk(r[2], dash_dir); stop = .03; continue
				if dash > 0. and dash_dir.dot(-r[1]) > .8:
					ev.append(["bump", a.pos, r[1]]); dash = 0.; stun = .12 if not has("dash_wall") else 0.; a.vel = r[1] * (4. if not has("dash_wall") else 9.); noise(a.pos, 6., 0); if has("dash_wall"): dash_cd = 0.; dash_ch = dmax()
					if adv: Mods.dash_end(self)
					return
func _attack(pressed: bool):
	var p := pl; var w: Dictionary = Defs.W[p.wid]
	# 先看脚边有没有倒地的
	var bt: Actor = null; var bd := 1.25
	for a in actors:
		if a.team == 1 and a.alive and a.down > 0. and a.launch <= 0. and a.boss == null:
			var d := a.pos.distance_to(p.pos); if d < bd and (d < .7 or absf(angle_difference((a.pos - p.pos).angle(), p.ang)) < 1.3): bd = d; bt = a
	if bt != null and pressed:
		p.cd = .2 if not has("exec2") else .1; p.vel = Vector2.ZERO; p.ang = (bt.pos - p.pos).angle()
		if big(bt):
			p.cd = .3; bt.hp -= 2; ev.append(["hit", bt.id, bt.pos, Vector2.from_angle(p.ang)]); ev.append(["swing", p.id, p.wid, p.pos, p.ang]); if bt.hp <= 0: kill(bt, "finish", Vector2.from_angle(p.ang))
		elif w.k == "melee" and p.wid != "fists": kill(bt, "finish", Vector2.from_angle(p.ang)); p.swing = .2; ev.append(["swing", p.id, p.wid, p.pos, p.ang])
		else: execu = .3 if not has("exec2") else .14; exec_t = bt; ev.append(["exec", bt.pos])
		return
	if has("w_none") and p.wid != "fists" and not w.get("lob", false):
		if pressed: _hurl(true)
		return
	if w.get("lob", false):
		if pressed: p.cd = w.cd; _hurl(p.ammo <= 1)
		return
	if w.k == "melee":
		p.cd = w.cd * pow(.85, has("melee")) * (Mods.melee_cd(self) if adv else 1.); p.swing = .2
		if not w.has("saw") or tick_n % 3 == 0: ev.append(["swing", p.id, p.wid, p.pos, p.ang])
		if w.no > 0: noise(p.pos, w.no, 0)
		if has("lunge"): p.vel += Vector2.from_angle(p.ang) * 9.
		_melee(p, w); return
	if p.ammo <= 0:
		if pressed: ev.append(["dry", p.pos] if false else ["empty", p.pos]); p.cd = .15
		return
	if not w.get("au", false) and not pressed: return
	if w.has("wind") and p.spin < 1.: return
	if not (has("thrift") and rng.randf() < .2 * has("thrift")): p.ammo -= 1
	if w.has("brs"): p.brs = w.brs
	p.cd = w.cd * pow(.88, has("rof")) * (.055 / w.cd if w.has("brs") else 1.) * (pow(.85, has("auto_up")) if w.get("au", false) else 1.) * (Mods.rof(self, w) if adv else 1.); shots += 1; _fire(p, w); p.vel -= Vector2.from_angle(p.ang) * w.kb * (.2 if has("brace") else 1.)
	if head != "muffler" and not has("silent") and w.no > 0 and not has("q_noise") and not (tier("quiet") > 1 and not seen()): noise(p.pos, w.no, 0)
const RND := ["pistol", "revolver", "shotgun", "nail", "rail", "crossbow", "gl", "tray", "deagle", "confetti", "harpoon", "flare", "carbine", "sawn"]
func _fire(p: Actor, w: Dictionary):
	if has("wild_rand"): var o := p.wid; p.wid = RND[rng.randi() % RND.size()]; _shoot(p, Defs.W[p.wid], 0); p.wid = o
	else: _shoot(p, w, 0)
func _shoot(a: Actor, w: Dictionary, team: int):
	var wid := a.wid; var tip := a.pos + Vector2.from_angle(a.ang) * (a.r + .32)
	var rr := ray(a.pos, tip, 1); if rr.hit: tip = a.pos + (rr.p - a.pos) * .8
	ev.append(["shot", a.id, wid, tip, a.ang, team])
	var pt := team == 0
	var n: int = w.n + ((has("multi") + (2 * has("pellets") if w.n > 1 else 0)) if pt else 0)
	for i in n:
		var sp: float = w.sp * (1. if pt else 1.25)
		if pt and has("focus"): sp *= .5
		if pt and has("steady") and a.moving < .6: sp = 0.
		var off := deg_to_rad(rng.randf_range(-sp, sp))
		if pt and has("multi") and w.n == 1: off += deg_to_rad((i - (n - 1) / 2.) * 7.)
		_bul(a, w, wid, tip, a.ang + off, team, rng.randf_range(.82, 1.) if w.n > 1 else 1.)
	if not pt or a != pl: return
	if has("back"): _bul(a, w, wid, a.pos - Vector2.from_angle(a.ang) * .6, a.ang + PI, 0)
	if has("ring"):
		ring_n += 1
		if ring_n % (8 if not has("x_barrage") else 4) == 0:
			if has("x_orbit"): Mods._disc(self, a.ang + .6, 2.); Mods._disc(self, a.ang - .6, 2.)
			for k in 8 + 4 * has("ring"): _bul(a, Defs.W.needle, "needle", a.pos, TAU * k / (8. + 4. * has("ring")), 0)
	if has("last") and a.ammo == 0 and not bullets.is_empty(): bullets.back().bang = 2.
	if adv: Mods.shot(self, w, wid, tip)
func _bul(a: Actor, w: Dictionary, wid: String, tip: Vector2, an: float, team: int, k := 1.) -> Bullet:
	var b := Bullet.new(); b.id = nid; nid += 1; var pt := team == 0
	b.p = tip; b.pp = tip; b.v = Vector2.from_angle(an) * w.v * ((1. + .2 * has("fastb")) if pt else (.74 * float(mods.get("_bv", 1.)) if not w.has("life") else .9)) * k; b.team = team; b.w = wid; b.kt = a.t; b.pi = w.get("pi", 0) + (has("pierce") if pt else 0); b.own = a.id; b.dm = w.get("dm", 1)
	b.fall = w.get("fall", 0.) * (1. + .3 * has("pellets") if pt else 1.); b.life = w.get("life", 1.6); b.bang = w.get("boom", 0.); b.bounce = w.get("bn", 0)
	if pt:
		if head == "rubber" or has("bounce"): b.bounce += 1 + maxi(0, has("bounce") - 1) + 4 * has("x_pinball")
		b.dm += has("heavy"); b.big = .1 * has("bigb"); b.home = has("homing"); b.split = has("split")
		if has("bshot") and wid != "needle" and rng.randf() < .08 * has("bshot"): b.bang = 1.7
		if a == pl and has("first_shot") and a.ammo == mag(wid) - 1: b.pi += 5; b.dm += 4; b.big += .15
		if adv: Mods.bul(self, b, wid)
	bullets.append(b); return b
func _melee(a: Actor, w: Dictionary):
	var reach: float = w.reach + (.2 * has("reach") if a.team == 0 else 0.); var half := deg_to_rad(w.arc * (1. + .3 * has("arc") if a.team == 0 else 1.) / 2.); var hit := false; var md := 0
	if adv and a.team == 0:
		if has("wild_big"): reach *= 1.6
		md = 2 * has("heavyarm"); x.sw = int(x.get("sw", 0)) + 1; if has("x_spin") or (has("spin") and x.sw % 3 == 0): half = PI; ev.append(["whirl", a.pos, reach])
		if has("mpull"): for o in actors: if o.team == 1 and o.alive and o.boss == null and not big(o) and o.t != "j" and o.down <= 0. and o.pos.distance_to(a.pos) > reach and o.pos.distance_to(a.pos) < reach + 2.6 and absf(angle_difference((o.pos - a.pos).angle(), a.ang)) < .6 and los(a.pos, o.pos): ev.append(["pull", o.pos, a.pos]); o.pos = o.pos.move_toward(a.pos, o.pos.distance_to(a.pos) - 1.15); o.react = maxf(o.react, .5); o.wind = 0.
	for o in actors:
		if o == a or not o.alive or o.team == a.team: continue
		var d := o.pos - a.pos
		if d.length() < reach + o.r and absf(angle_difference(d.angle(), a.ang)) < half + .15 and not ray(a.pos, o.pos, 0).hit:
			if a.team == 0:
				if o.down > 0. and a.wid == "fists" and not has("w_none"): continue
				if o.t == "j": o.fuse = .02; continue
				if o.boss != null: o.boss.hurt(self, o, 3 + md, "melee"); hit = true; continue
				if big(o):
					o.hp -= int(w.get("dm", 1 if a.wid != "fists" or has("w_none") else 0)) + has("heavy") + md; if has("crit") and absf(angle_difference(d.angle(), o.ang)) < 1.: o.hp = 0
					ev.append(["bonk", o.pos] if not w.has("saw") else ["hit", o.id, o.pos, d.normalized()]); hit = true
					if o.hp <= 0: kill(o, "melee", d.normalized(), true); continue
					if not w.has("saw"): pl.vel = -d.normalized() * 7.; o.vel += d.normalized() * 2.
					continue
				if o.shield and absf(angle_difference((-d).angle(), o.ang)) < 1.1: o.shield = false; ev.append(["shield", o.pos, d.normalized()]); knock(o, d.normalized() * 6., 1.2); hit = true; continue
				if a.wid == "fists" and not has("w_none"): knock(o, d.normalized() * 7., 2.4); ev.append(["punch", o.pos]); addc()
				elif w.has("fling") and o.down <= 0.: knock(o, d.normalized() * w.fling, 2.6); o.launch = .5; ev.append(["thunk", o.pos, d.normalized()]); addc()
				else:
					kill(o, "melee", d.normalized(), w.get("big", false))
					if w.has("zap"): zap(o.pos, 2, w.zap)
					if has("mfire"): fires.append({p=o.pos, t=2.4, r=.6, team=0, a=.3})
				hit = true
			else: hurt_player(d.normalized(), a.wid)
	if a.team == 0:
		if w.has("slam"):
			ev.append(["ring", a.pos + Vector2.from_angle(a.ang) * .9, w.slam])
			for o in actors: if o.team == 1 and o.alive and o.boss == null and not big(o) and o.t != "j" and o.down <= 0. and o.pos.distance_to(a.pos) < w.slam + .4: knock(o, (o.pos - a.pos).normalized() * 6., 1.8)
		if has("wave") and a.wid != "fists": for q in ([-.35, 0., .35] if has("x_blade") else [0.]): _bul(a, Defs.W.wave, "wave", a.pos + Vector2.from_angle(a.ang) * .7, a.ang + q, 0).life = .3 + .12 * has("wave")
		for b in bullets:
			if b.team == 1 and (w.get("parry", false) or w.get("guard", false) or has("deflect") or has("wild_melee") or has("x_spin")) and b.p.distance_to(a.pos) < reach + .5: b.team = 0; b.v = Vector2.from_angle(a.ang) * b.v.length() * 1.3; b.own = a.id; b.life = 1.5; ev.append(["parry", b.p]); if has("riposte"): b.home = 2; b.pi = 2; b.hit = []
		if hit: stop = maxf(stop, .05)
		var t := ray(a.pos, a.pos + Vector2.from_angle(a.ang) * reach, 1)
		for g in t.glass: brk(g[0], Vector2.from_angle(a.ang))
func _take(it: Item):
	it.gone = true; x.draw = 3.
	if pl.wid != "fists" and pocket == null and has("pocket") + has("b_pocket") > 0: pocket = {w=pl.wid, am=pl.ammo}
	elif pl.wid != "fists": drop(pl.wid, pl.pos, pl.ammo, Vector2.from_angle(pl.ang + PI) * 2.)
	pl.wid = it.w; pl.ammo = it.ammo; pl.cd = .06; pl.brs = 0; pl.spin = 0.; used[it.w] = true; ev.append(["take", it.w, it.p])
func _alt():
	var best_i: Item = null; var bd := 1.35 if tier("throw") < 1 else 2.3
	for it in items:
		if it.gone or it.fly > .0: continue
		var d := it.p.distance_to(pl.pos)
		if Defs.W[it.w].k == "gun" and it.ammo <= 0: d += .6
		if d < bd and los(pl.pos, it.p): bd = d; best_i = it
	if pl.wid == "fists":
		if best_i != null: _take(best_i)
		return
	# 手里有东西：脚下有更好的就换，否则扔出去
	if best_i != null and bd < .8 and not (Defs.W[best_i.w].k == "gun" and best_i.ammo <= 0): _take(best_i); return
	_hurl(true)
func _hurl(all: bool):
	var w: Dictionary = Defs.W[pl.wid]; var n := 1 + (has("tmulti") * 2 + 2 * has("x_rain") if all else 0)
	for i in n:
		var an := pl.ang + deg_to_rad(11. * ((i + 1) / 2) * (1 if i % 2 else -1)); var it := drop(pl.wid, pl.pos + Vector2.from_angle(an) * .3, pl.ammo if all else 1, Vector2.from_angle(an) * 19. * (1. + .2 * has("tpow")))
		if it == null: return
		it.fly = .55 + .1 * has("tpow"); it.team = 0; it.spin = 24.; it.lethal = w.get("lethal", false) or head == "spring" or has("throw") > 0 or has("w_throw") > 0 or tier("throw") > 1; it.thr = w.get("thr", ""); it.roll = w.get("roll", false) or has("tpierce") > 0; it.frag = w.get("frag", false) and (all == false or w.get("lob", false)); it.tmp = i > 0; it.ret = i == 0 and (w.get("ret", false) or has("tret") > 0)
		if w.get("roll", false) and not w.get("ret", false): it.fly = 1.1; it.v *= .8
		if has("tfire") and it.thr == "" and not has("tboom"): it.thr = "fire"
		if has("tboom") and it.thr == "": it.thr = "boom"; it.frag = it.frag or w.k == "gun" and pl.ammo <= 0
	ev.append(["throw", pl.pos, pl.wid]); thrown += 1
	if all and pocket != null: pl.wid = pocket.w; pl.ammo = pocket.am; pocket = null; x.draw = 3.; pl.cd = .1; ev.append(["take", pl.wid, pl.pos])
	elif all: pl.wid = "fists"; pl.ammo = 0; pl.cd = .1 if not w.get("lob", false) else .2
	else: pl.ammo -= 1
	if has("reload_throw"): pl.cd = 0.
# 扔出去的东西落地或者打中人以后的效果
func _impact(it: Item):
	match it.thr:
		"boom":
			boom(it.p, 2.4 if not has("tboom") else 1.9, 0); if has("tfire"): fires.append({p=it.p, t=4., r=1.1, team=0, a=.3})
			if has("x_meteor"): for i in 3: var q := it.p + Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(.6, 2.4); lobs.append({p0=q, p1=q, t=0., T=.4 + .16 * i, kind="safe", r=1.7, sky=true})
		"fire": fires.append({p=it.p, t=5., r=1.35, team=0, a=.3}); ev.append(["fire", it.p]); ev.append(["ignite", it.p]); noise(it.p, 7., 0)
		"flash":
			ev.append(["flash", it.p]); noise(it.p, 6., 0)
			for a in actors:
				if a.team != 1 or not a.alive or a.boss != null or a.t == "j" or a.pos.distance_to(it.p) > 5. or not los(it.p, a.pos): continue
				if big(a): a.down = 2.; a.st = "down"
				else: knock(a, (a.pos - it.p).normalized() * 3., 3.4)
		"puff":
			boom_push(it.p, it.v.normalized() if it.v.length() > .1 else Vector2.RIGHT)
			for f in fires: if f.p.distance_to(it.p) < 3.: f.t = 0.
	it.thr = ""
	if it.frag or it.tmp: it.gone = true; ev.append(["frag", it.p, it.w])
var thrown := 0
# 电弧：跳到附近几个人身上
func zap(p: Vector2, n: int, r: float):
	if zapping: return
	if adv: n += int(tier("zap") > 0) + 2 * has("w_zap") + 2 * has("zmore"); r *= 1. + .25 * has("zrange")
	zapping = true; var at := p
	for i in n:
		var b: Actor = null; var bd := r
		for a in actors: if a.team == 1 and a.alive and a.boss == null and a.t != "j" and a.pos.distance_to(at) < bd and los(at, a.pos): bd = a.pos.distance_to(at); b = a
		if b == null: break
		ev.append(["zap", at, b.pos]); at = b.pos
		if big(b):
			b.hp -= 2; if has("zstun") or tier("zap") > 1: b.chill = 2.; b.cd = maxf(b.cd, 1.4); b.react = maxf(b.react, 1.)
			ev.append(["hit", b.id, b.pos, Vector2.ZERO]); if b.hp <= 0: kill(b, "zap", Vector2.ZERO)
			break
		else: kill(b, "zap", Vector2.ZERO)
	zapping = false
func noise(p: Vector2, r: float, by := 0):
	if by == 0 and has("deaf"): r *= .5
	ev.append(["noise", p, r])
	for a in actors:
		if a.team != 1 or not a.alive or a.t == "j": continue
		if a.pos.distance_to(p) < r and not a.see:
			a.heard = true; a.last = p; a.cue = maxf(a.cue, rng.randf_range(.12, .5)) if a.st in ["idle"] else .1
# ---------- 伤害 ----------
func knock(a: Actor, v: Vector2, t: float):
	a.launch_v = v; a.vel = v; a.down = maxf(a.down, t); a.st = "down"; a.see = false; a.react = 0.; a.wind = 0.; a.burst = 0; a.aimt = 0.; a.alerted = true
	if Defs.W.has(a.wid) and a.wid != "fists" and a.t != "c":
		drop(a.wid, a.pos, maxi(a.ammo, 1) if Defs.W[a.wid].k == "gun" else 0, v * .35 + Vector2(rng.randf_range(-2, 2), rng.randf_range(-2, 2))); a.wid = "fists"
func addc(): combo_t = Defs.COMBO_T * (2. if head == "disco" else 1.) * (1. + .3 * has("combo"))
const PTS := {"shot": 100, "melee": 160, "finish": 120, "stomp": 220, "crash": 260, "wall": 300, "glass": 340, "door": 280, "throw": 240, "boom": 200, "fire": 180, "friend": 300, "pin": 160, "zap": 180, "saw": 170, "run": 200, "pet": 120, "wreck": 90}
func kill(a: Actor, by: String, dir: Vector2, big := false):
	if not a.alive: return
	if a.boss != null: a.boss.hurt(self, a, 2, by); return
	if a.extra > 0:
		a.extra -= 1; ev.append(["shield", a.pos, dir]); if not big(a): knock(a, dir * 6., 1.1)
		return
	if a.boss == null and a.t != "x": wrecks.append({p=a.pos, t=a.t, id=a.id})
	a.alive = false; a.launch = 0.; kills += 1; tally[a.t] = int(tally.get(a.t, 0)) + 1; combo += 1; addc(); best = maxi(best, combo)
	var pts: int = PTS.get(by, 100); if combo > 1: pts += mini(combo - 1, 20) * 25
	pts = int(pts * (2. if head == "glass" else 1.) * (1.3 if head == "disco" else 1.) * (1.5 if a.t in ["c", "n", "v"] else 1.)); score += pts; how[by] = how.get(by, 0) + 1
	if film < film_max(): film = minf(film_max(), film + (.32 if not has("c_film") else 0.) * (1. + .5 * has("film_kill")))
	if a.wid != "" and Defs.W.has(a.wid) and not a.noloot: drop(a.wid, a.pos, a.ammo if Defs.W[a.wid].k == "gun" and a.ammo > 0 else (mag(a.wid) / 2 if Defs.W[a.wid].k == "gun" else 0), dir * 3. + Vector2(rng.randf_range(-2, 2), rng.randf_range(-2, 2)))
	ev.append(["kill", a.id, a.t, a.pos, dir, by, combo, pts, big])
	stop = maxf(stop, .035 if by == "shot" else .06)
	if a.t in ["x", "f"] and by != "boom" and not (a.t == "f" and by in ["melee", "finish", "stomp"]): lobs.append({p0=a.pos, p1=a.pos, t=.0, T=.09, kind="pop"})
	elif a.t == "x": lobs.append({p0=a.pos, p1=a.pos, t=.0, T=.12, kind="pop"})
	if a.t == "v": var q := spawn("p", a.pos + dir.orthogonal() * .3, a.ang); q.st = "chase"; q.alerted = true; q.react = .35; total += 1; q.last = pl.pos; ev.append(["pup", q.id, q.pos])
	if by in ["shot", "melee", "crash", "wall", "door", "throw"]:
		if has("chain") and rng.randf() < .35 + .2 * has("chain"): zap(a.pos, has("chain") + 2 * has("x_storm"), 3.6)
	if has("c_bomb") and by != "boom" and rng.randf() < .3: lobs.append({p0=a.pos, p1=a.pos, t=.0, T=.55, kind="pop"})
	if has("fear") and combo > 0 and combo % (6 - has("fear")) == 0:
		ev.append(["fear", a.pos])
		for o in actors: if o.team == 1 and o.alive and o.boss == null and o != a and not big(o) and o.t != "j" and o.down <= 0. and o.pos.distance_to(pl.pos) < 8. and los(o.pos, pl.pos): knock(o, (o.pos - pl.pos).normalized() * 3., 1.6)
	if has("x_quiet") and not a.see: film = film_max()
	if by in ["shot", "melee", "crash", "wall", "glass", "door", "throw", "pin", "stomp", "finish"]:
		if has("boom_kill") and rng.randf() < .16 * has("boom_kill"): boom(a.pos, 2.2, 0)
		if has("fire_kill") and rng.randf() < .25 * has("fire_kill"): fires.append({p=a.pos, t=3., r=.8, team=0, a=.25})
		if has("vamp") and combo % maxi(3, 9 - 2 * has("vamp")) == 0 and airbag == 0: airbag = 1; ev.append(["airbag_on"])
		if has("ammo_kill") and Defs.W[pl.wid].k == "gun": pl.ammo = mini(pl.ammo + has("ammo_kill"), mag(pl.wid))
	if adv: Mods.killed(self, a, by, dir)
func hurt_player(dir: Vector2, by := ""):
	if faking != null: faking.hp -= 1; ev.append(["thud", faking.p]); return
	if not pl.alive or god or over: return
	if clear: return
	if inv > 0. and car_hp <= 0: return
	if car_hp > 1 and by != "crushed":
		if inv > 0.: return
		car_hp -= 1; inv = .9; ev.append(["dent", pl.pos, dir]); stop = .05; return
	if has("dodge") and by == "shot" and rng.randf() < .15 * has("dodge"): ev.append(["miss", pl.pos]); return
	if by == "melee" and has("thorns") and thorn_cd <= 0.:
		var bt: Actor = null; var bd := 2.
		for a in actors: if a.team == 1 and a.alive and a.boss == null and a.pos.distance_to(pl.pos) < bd: bd = a.pos.distance_to(pl.pos); bt = a
		if bt != null:
			thorn_cd = 6.5 - 1.5 * has("thorns"); ev.append(["clang", pl.pos, dir])
			if big(bt): bt.hp -= 3; bt.vel -= dir * 6.
			else: kill(bt, "crash", -dir)
			return
	if dash > 0. and by != "shot" and by != "boom": return
	if adv and Mods.guard(self, dir, by): return
	if airbag > 0:
		airbag -= 1; ev.append(["airbag", pl.pos]); stop = .12; for a in actors: if a.team == 1 and a.alive and a.boss == null and not big(a) and a.t != "j" and a.pos.distance_to(pl.pos) < 2.4: knock(a, (a.pos - pl.pos).normalized() * 11., 1.8)
		if has("revenge"): boom_safe(pl.pos, 3.2)
		inv = .5 if has("x_vamp") else 0.; if adv: Mods.popped(self)
	else:
		if has("second") > 0 and not mods.get("_used", false): mods["_used"] = true; ev.append(["airbag", pl.pos]); stop = .12; pl.launch = 0.; dash_cd = 0.; inv = .4; if adv: Mods.revived(self)
		if mods.get("_used", false) and inv > 0.: return
		pl.alive = false; over = true; ev.append(["die", pl.pos, dir, by]); stop = .16
func boom_safe(p: Vector2, r: float): var g := god; god = true; boom(p, r, 0); god = g
func boom(p: Vector2, r: float, by := 0):
	if by == 0: r *= 1. + .2 * has("boom_up"); if adv: r *= Mods.boom_r(self)
	ev.append(["boom", p, r]); noise(p, 18., by); stop = maxf(stop, .07)
	for a in actors.duplicate():
		if not a.alive: continue
		var d: float = a.pos.distance_to(p)
		if d < r + a.r and not ray(p, a.pos, 0).hit:
			var dir: Vector2 = (a.pos - p).normalized()
			if a == pl:
				killer = "boom"; if not (by == 0 and has("boom_safe")) and not (adv and Mods.boom_ok(self, by)): hurt_player(dir, "boom")
			elif a.t == "j": a.fuse = .12 if a.fuse < 0. else a.fuse
			elif big(a):
				a.hp -= 5; a.see = true; if a.hp <= 0: kill(a, "boom", dir, true)
			else: kill(a, "boom", dir, true)
	for y in range(int(p.y - r), int(p.y + r) + 2):
		for x in range(int(p.x - r), int(p.x + r) + 2):
			for k in 2:
				var e := [k, x, y]; if k == 0 and (y < 0 or y >= Hh or x < 1 or x >= W): continue
				if k == 1 and (x < 0 or x >= W or y < 1 or y >= Hh): continue
				if get_e(e) in [Level.GLASS, Level.DRY, Level.DOOR] and mid(e).distance_to(p) < r: brk(e, mid(e) - p, by)
	if adv: Mods.boomed(self, p, r, by)
# ---------- 敌人 ----------
func _enemy(a: Actor, dt: float):
	if a.boss != null: return
	var d: Dictionary = Defs.E[a.t]; a.cd -= dt; a.tm -= dt; a.think -= 1; a.swing -= dt
	if a.boss != null: return
	if a.burn > 0.: a.burn -= dt * (2.6 if has("burnfast") else 1.) * (6. if tier("fire") > 1 else 1.); if has("ash"): a.react = maxf(a.react, .3); a.wind = 0.
	if a.burn != 0. and a.burn <= 0.: a.burn = 0.; if a.burn <= 0. and not big(a): kill(a, "fire", Vector2.ZERO); if has("x_gas"): lobs.append({p0=a.pos, p1=a.pos, t=.0, T=.05, kind="pop"})
	if not a.alive: return
	if a.t == "j": _jack(a, dt); return
	if a.t == "o":
		a.down -= dt; if a.down > 0. and a.launch <= 0.: a.vel = a.vel.lerp(Vector2.ZERO, 1. - exp(-dt * 9.)); _emove(a, dt)
		return
	if a.t == "u" and a.st in ["aim", "rush", "dizzy"]: _rush(a, dt); return
	if a.t == "x" and a.fuse >= 0.:
		a.fuse -= dt; a.vel = Vector2.ZERO
		if a.fuse <= 0.: a.alive = false; ev.append(["gone", a.id]); boom(a.pos, 1.9, 1)
		return
	if a.down > 0.:
		a.down -= dt
		if a.launch <= 0.: a.vel = a.vel.lerp(Vector2.ZERO, 1. - exp(-dt * 9.)); _emove(a, dt)
		if a.down <= 0.: a.st = "chase"; a.last = pl.pos; a.react = .3; ev.append(["up", a.id]); _seek_weapon(a)
		return
	var sees := a.see
	if a.think <= 0:
		a.think = 5; sees = false
		if pl.alive and time > 1.5:
			var to := pl.pos - a.pos; var fov := (1.35 if not a.alerted else 2.6) if a.t != "q" else .75; if has("q_fov"): fov *= .55
			if to.length() < 16. and (absf(angle_difference(to.angle(), a.ang)) < fov or to.length() < 1.4): sees = los(a.pos, pl.pos) and not (adv and Mods.hidden(self, a, to.length()))
		if sees and not a.see: _spot(a, d)
		a.see = sees
	if a.see: a.last = pl.pos; a.st = "fight"
	elif a.st == "fight": a.st = "chase"; a.tm = 3.5 if not has("q_spot") else 1.1; a.aimt = 0.; a.burst = 0
	if a.heard and a.st in ["idle", "search"]:
		a.cue -= dt
		if a.cue <= 0.: a.heard = false; a.st = "check"; a.path = path_to(a.pos, a.last) if d.run > 0. else []; a.alerted = true; a.tm = 6.; ev.append(["huh", a.id, a.pos])
	var want := Vector2.ZERO; var spd: float = d.sp; var face := a.ang
	match a.st:
		"idle":
			if a.beh == "idle":
				face = a.hang; if a.t == "q": face = a.hang + sin(time * .8 + a.id) * 1.15
				if a.pos.distance_to(a.home) > .6 and d.sp > 0.: a.st = "back"; a.path = path_to(a.pos, a.home)
			else: want = _roam(a); if want != Vector2.ZERO: face = want.angle()
			if a.t == "z": var fx := _repair(a, dt); if fx != Vector2.INF: want = fx; spd = d.run * .8; if want != Vector2.ZERO: face = want.angle()
		"back":
			want = _follow(a); if want == Vector2.ZERO: a.st = "idle"
			else: face = want.angle()
		"check", "search":
			spd = d.run * .8; want = _follow(a)
			if want != Vector2.ZERO: face = want.angle(); a.turn = a.tm
			else:
				if a.st == "check": a.st = "search"; a.tm = 2.2; a.hang = a.ang
				face = a.hang + sin(a.tm * 3.) * 1.2
				if d.run <= 0.: face = (a.last - a.pos).angle()
			if a.tm <= 0.: a.st = "idle"; a.hang = a.ang; if a.beh == "idle": a.home = a.pos
		"chase":
			spd = d.run; a.react -= dt
			if a.react <= 0. and d.run > 0.:
				if pl.alive: want = chase_dir(a)
				if want != Vector2.ZERO: face = want.angle()
				if a.tm <= 0.: a.path = path_to(a.pos, a.last); a.st = "check"; a.tm = 5.
			if not pl.alive: a.st = "idle"; a.beh = "wander"
		"fight":
			var to := pl.pos - a.pos; face = to.angle(); a.react -= dt; spd = d.run
			var melee: bool = a.wid in ["bite", "slam", "fists"] or (Defs.W.has(a.wid) and Defs.W[a.wid].k == "melee")
			if a.t == "k": _monkey(a, dt)
			elif a.t == "t": want = _tosser(a, to, dt)
			elif a.t == "x":
				if a.react <= 0.: want = chase_dir(a); if to.length() < 1.15: a.fuse = .22; ev.append(["jack", a.id, a.pos])
			elif a.t == "u":
				if a.react <= 0. and a.cd <= 0. and to.length() < 9. and walkable(a.pos, pl.pos, .45): a.st = "aim"; a.wind = .55; ev.append(["wind", a.id]); ev.append(["whistle", a.pos])
				elif a.react <= 0.: want = chase_dir(a); if to.length() < 1.2 + pl.r and a.cd <= 0.: a.cd = .8; a.swing = .2; ev.append(["swing", a.id, "slam", a.pos, a.ang]); hurt_player(to.normalized(), "melee")
			elif melee:
				if a.wind > 0.:
					a.wind -= dt; spd = 0.
					if a.wind <= 0.:
						a.swing = .2; ev.append(["swing", a.id, a.wid, a.pos, a.ang]); a.cd = .5 if a.t != "c" else .9
						var rc := 1.75 if a.t == "c" else (1.0 if a.t in ["d", "p"] else 1.35)
						killer = a.t
						if to.length() < rc + pl.r and absf(angle_difference(to.angle(), a.ang)) < 1.1: hurt_player(to.normalized(), "melee")
				elif a.react <= 0.:
					want = chase_dir(a); var rr := 1.35 if a.t == "c" else (.85 if a.t in ["d", "p"] else 1.1)
					if to.length() < rr + pl.r and a.cd <= 0.: a.wind = .26 if a.t == "c" else .12; ev.append(["wind", a.id])
			else: want = _gunner(a, d, to, dt)
	if a.chill > 0.: a.chill -= dt; spd *= .5
	var ts2: float = (14. if a.st == "fight" else 9.) if not a.t in ["n", "q"] else (5. if a.t == "n" else 2.6)
	if a.wind <= 0.: a.ang = rotate_toward(a.ang, face, ts2 * dt)
	a.vel = a.vel.lerp(want * spd, 1. - exp(-dt * 10.)); _emove(a, dt); a.moving = a.vel.length()
func _spot(a: Actor, d: Dictionary):
	var r: Array = d.alert if a.alerted else d.react; var k := 1.
	if head == "glass": k = .5
	k *= mods.get("_react", 1.) * (1. + (.2 if a.alerted else .22) * has("calm")) * (.8 if has("c_fast") else 1.) * (1.5 if has("x_quiet") else 1.) * (1.35 if has("b_ghost") else 1.) * (1.15 if tier("quiet") > 0 else 1.) * calmk * (.8 if has("_a3") else 1.)
	a.react = rng.randf_range(r[0], r[1]) * k; a.aimt = 0.
	ev.append(["spot", a.id, a.alerted]); a.alerted = true
func _gunner(a: Actor, d: Dictionary, to: Vector2, dt: float) -> Vector2:
	var w: Dictionary = Defs.W[a.wid]; var vis := absf(to.x) < Defs.VIEW.x and absf(to.y) < Defs.VIEW.y; var rng_ok := to.length() < (7.5 if a.wid in ["shotgun", "sawn", "autoshot", "confetti"] else (4.3 if a.wid == "flame" else 13.5))
	if not vis or not rng_ok: a.react = maxf(a.react, .16); return to.normalized() if walkable(a.pos, pl.pos) else chase_dir(a)
	if a.react > 0.: return Vector2.ZERO
	if absf(angle_difference(to.angle(), a.ang)) > .16: return Vector2.ZERO
	if a.t == "w": if a.tm <= 0.: a.tm = rng.randf_range(.7, 1.5); a.pdir += 1
	if d.has("aim"):
		a.aimt += dt
		if a.aimt >= d.aim and a.cd <= 0.: a.aimt = 0.; a.cd = 1.3; _shoot(a, w, 1); noise(a.pos, 14., 1)
		return Vector2.ZERO
	if a.cd <= 0.:
		if a.burst <= 0: a.burst = d.get("burst", 1)
		_shoot(a, w, 1); a.burst -= 1; noise(a.pos, 9., 1)
		a.cd = w.cd * 1.35 if a.burst > 0 else maxf(w.cd * 1.4, .42) + rng.randf() * .25
	if a.t == "f": return to.normalized() * .55
	if a.t == "w": var sd := to.normalized().orthogonal() * (1. if a.pdir % 2 else -1.); return (sd * .9 + to.normalized() * (.35 if to.length() > 5. else -.45)) if walkable(a.pos, a.pos + sd * .8, .3) else -sd * .8
	if a.t == "l": return to.normalized().orthogonal() * (.5 if a.id % 2 else -.5)
	return Vector2.ZERO if to.length() < 6. else to.normalized() * .35
# 投瓶手：扔到你站的地方，落点会先亮出来
func _tosser(a: Actor, to: Vector2, dt: float) -> Vector2:
	if a.react <= 0. and a.cd <= 0. and to.length() < 11.: a.cd = 2.1 + rng.randf() * .6; a.swing = .3; lob(a.pos, pl.pos + pl.vel * .25, .75, "fire"); ev.append(["throw", a.pos, "molotov"])
	return (-to.normalized() if walkable(a.pos, a.pos - to.normalized() * 1.2, .3) else to.orthogonal().normalized()) if to.length() < 4.5 else (to.normalized() * .5 if to.length() > 8. else Vector2.ZERO)
func lob(a: Vector2, b: Vector2, T: float, kind: String): var h := ray(a, b, 0); lobs.append({p0=a, p1=(b if not h.hit else a + (h.p - a) * .93), t=0., T=T, kind=kind})
func _lobs(dt: float):
	for q in volley.duplicate():
		q.t -= dt
		if q.t <= 0.: volley.erase(q); if boss != null: boss.shot(self, q.p, q.an, 38., "rifle"); ev.append(["shot", 0, "rifle", q.p, q.an, 1])
	for q in lobs.duplicate():
		q.t += dt
		if q.t < q.T: continue
		lobs.erase(q)
		match q.kind:
			"fire": fires.append({p=q.p1, t=4.2, r=1.15, team=1, a=.18}); ev.append(["frag", q.p1, "molotov"]); ev.append(["ignite", q.p1])
			"safe":
				if q.has("on") and q.on.alive: q.p1 = q.on.pos
				x.sub = q.get("sub", false); boom_safe(q.p1, q.get("r", 1.8)); x.sub = false; if q.get("fire", false): fires.append({p=q.p1, t=4.5, r=1.1, team=0, a=.2})
			"pop": boom(q.p1, 1.9, 0 if q.get("own", false) else 1)
			"gift": boom(q.p1, 2.1, 1)
			"slam": ev.append(["quake", q.p1, q.get("r", 2.6)]); if pl.alive and dash <= 0. and pl.pos.distance_to(q.p1) < q.get("r", 2.6): hurt_player((pl.pos - q.p1).normalized(), "melee")
# 前锋：吹哨，直冲，撞墙就晕
func _rush(a: Actor, dt: float):
	match a.st:
		"aim":
			a.wind -= dt; a.vel = Vector2.ZERO
			if a.wind > .14: a.ang = rotate_toward(a.ang, (pl.pos - a.pos).angle(), 7. * dt)
			if a.wind <= 0.: a.st = "rush"; a.tm = 1.4; a.launch_v = Vector2.from_angle(a.ang); ev.append(["dash", a.pos, a.launch_v])
		"rush":
			a.vel = a.launch_v * 14.5; a.pos += a.vel * dt; var r := push_out(a.pos, a.r * .9, a); a.pos = r[0]; a.moving = 14.
			for e in actors: if e != a and e.alive and e.team == 1 and e.down <= 0. and e.boss == null and not big(e) and e.t != "j" and e.pos.distance_to(a.pos) < a.r + e.r: knock(e, a.launch_v * 12., 2.2); e.launch = .4
			if pl.alive and pl.pos.distance_to(a.pos) < a.r + pl.r + .05: killer = "u"; hurt_player(a.launch_v, "melee")
			if r[1] != Vector2.ZERO and a.launch_v.dot(-r[1]) > .4:
				if r[2] != null and get_e(r[2]) in [Level.GLASS, Level.DRY]: brk(r[2], a.launch_v, 1); return
				ev.append(["crunch", a.pos - r[1] * a.r, r[1]]); a.st = "dizzy"; a.tm = 2.; a.vel = Vector2.ZERO
			elif a.tm <= 0.: a.st = "chase"; a.cd = 1.
		"dizzy": a.vel = Vector2.ZERO; a.ang += sin(time * 9.) * dt * 2.; if a.tm <= 0.: a.st = "chase"; a.tm = 4.; a.cd = .8
# 修理工：没看见你的时候，把散架的同伴重新拼起来
func _repair(a: Actor, dt: float) -> Vector2:
	if a.fix == null:
		if a.think != 3 or wrecks.is_empty(): return Vector2.INF
		var bd := 13.
		for w in wrecks: if not w.has("by") and w.t in ["g", "m", "s", "h", "r", "l", "w"] and w.p.distance_to(a.pos) < bd and not block[clampi(int(w.p.y), 0, Hh - 1) * W + clampi(int(w.p.x), 0, W - 1)]: bd = w.p.distance_to(a.pos); a.fix = w
		if a.fix == null: return Vector2.INF
		a.fix.by = a.id; a.path = path_to(a.pos, a.fix.p); a.aimt = 0.; a.tm = 9.
	if a.pos.distance_to(a.fix.p) < 1.:
		a.aimt += dt
		if a.aimt > 2.2:
			var q := spawn(a.fix.t, a.fix.p, a.ang, "wander"); q.st = "check"; q.alerted = true; q.last = pl.pos; q.path = path_to(q.pos, pl.pos); q.tm = 6.; total += 1; ev.append(["fixed", q.pos]); wrecks.erase(a.fix); a.fix = null; a.home = a.pos; return Vector2.INF
	if a.pos.distance_to(a.fix.p) < 1.: if tick_n % 40 == 0: ev.append(["wrench", a.pos])
	if a.pos.distance_to(a.fix.p) < 1.: return Vector2.ZERO
	var v := _follow(a); if v == Vector2.ZERO or a.tm <= 0.: a.fix.erase("by"); a.fix = null; a.home = a.pos; return Vector2.INF
	return v
func _monkey(a: Actor, dt: float):
	if a.react <= 0. and a.cd <= 0.:
		a.cd = .5; a.swing = .3; ev.append(["cymbal", a.id, a.pos])
		for o in actors:
			if o.alive and o.team == 1 and o != a and o.t != "j" and not o.see: o.heard = true; o.last = pl.pos; o.cue = .05; if o.st == "check": o.path = path_to(o.pos, pl.pos); o.tm = 6.
func _jack(a: Actor, dt: float):
	if a.fuse < 0. and pl.alive and a.pos.distance_to(pl.pos) < 2.1 and los(a.pos, pl.pos): a.fuse = .55; ev.append(["jack", a.id, a.pos])
	elif a.fuse >= 0.:
		a.fuse -= dt
		if a.fuse <= 0.: a.alive = false; ev.append(["gone", a.id]); boom(a.pos, 2.5, 0 if false else 1)
func _seek_weapon(a: Actor):
	if a.wid != "fists" or a.t in ["d", "p", "k", "t", "x"] or big(a): return
	var bd := 4.; var b: Item = null
	for it in items:
		if not it.gone and it.fly <= 0. and it.p.distance_to(a.pos) < bd and walkable(a.pos, it.p): bd = it.p.distance_to(a.pos); b = it
	if b != null and bd < 1.2: b.gone = true; a.wid = b.w; a.ammo = b.ammo; ev.append(["etake", a.id, b.w])
	elif b != null: a.st = "check"; a.path = [b.p]; a.tm = 3.
func _roam(a: Actor) -> Vector2:
	if a.tm <= 0.: a.tm = rng.randf_range(1.2, 3.); if a.beh == "wander": a.turn = rng.randf() * TAU; a.pdir = rng.randi() % 5
	if a.beh == "patrol":
		var dv: Vector2 = [Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP][a.pdir % 4]
		if ray(a.pos, a.pos + dv * .85, 2).hit or ray(a.pos + dv.orthogonal() * .3, a.pos + dv * .7 + dv.orthogonal() * .3, 2).hit: a.pdir += 1; a.turn = .35
		if a.turn > 0.: a.turn -= Defs.DT; return Vector2.ZERO
		return dv
	if a.pdir == 0: return Vector2.ZERO
	var v := Vector2.from_angle(a.turn)
	if ray(a.pos, a.pos + v * .9, 2).hit: a.pdir = 0; return Vector2.ZERO
	return v * .7
func _follow(a: Actor) -> Vector2:
	while not a.path.is_empty() and a.pos.distance_to(a.path[0]) < .35: a.path.pop_front()
	if a.path.is_empty(): return Vector2.ZERO
	while a.path.size() > 1 and walkable(a.pos, a.path[1], a.r * .9): a.path.pop_front()
	return (a.path[0] - a.pos).normalized()
func _emove(a: Actor, dt: float):
	if a.vel.length_squared() > .0004:
		for o in actors:
			if o != a and o.alive and o.team == 1 and o.down <= 0.:
				var q := a.pos - o.pos; var l := q.length(); if l < a.r + o.r + .1 and l > .001: a.vel += q / l * 14. * dt * 6.
		if a.down <= 0. and a.launch <= 0. and pl.alive:
			var q2 := a.pos - pl.pos; var l2 := q2.length(); var m2 := a.r + pl.r - .06
			if l2 < m2: a.pos += (q2 / l2 if l2 > .001 else Vector2.from_angle(a.id)) * (m2 - l2) * .5
		var before := a.pos; a.pos += a.vel * dt; var r := push_out(a.pos, a.r, a); a.pos = r[0]
		if before.distance_to(a.pos) < a.vel.length() * dt * .25:
			a.stuck += dt
			if a.stuck > .5: a.stuck = 0.; a.vel += Vector2.from_angle(rng.randf() * TAU) * 4.; if a.st in ["check", "back"]: a.path = path_to(a.pos, a.last if a.st == "check" else a.home)
		else: a.stuck = 0.
func _bodies(dt: float):
	# 被撞飞的身体：撞墙散架，撞玻璃飞出去，撞到别人一起倒
	for a in actors.duplicate():
		if not a.alive or a.launch <= 0. or a == pl: continue
		a.launch -= dt; a.vel = a.launch_v; a.launch_v *= exp(-dt * 1.6); var n := maxi(1, int(ceil(a.vel.length() * dt / .16)))
		for i in n:
			a.pos += a.vel * dt / n; var r := push_out(a.pos, a.r * .8, a); a.pos = r[0]
			if r[1] != Vector2.ZERO and a.vel.normalized().dot(-r[1]) > .3:
				if r[2] != null and get_e(r[2]) == Level.GLASS: brk(r[2], a.vel); kill(a, "glass", a.vel.normalized()); break
				if r[2] != null and get_e(r[2]) == Level.DRY: brk(r[2], a.vel); a.launch_v *= .8; continue
				if a.vel.length() > 6.: kill(a, "wall", r[1] * .6); ev.append(["crunch", a.pos, r[1]]); break
				a.launch = 0.; break
		if not a.alive: continue
		for o in actors:
			if o != a and o.alive and o.team == 1 and o.boss == null and o.pos.distance_to(a.pos) < o.r + a.r + .05 and a.vel.length() > 5.:
				if o.t == "j": o.fuse = .02; continue
				if big(o):
					if o.t != "c": o.hp -= 2; if o.hp <= 0: kill(o, "wall", a.vel.normalized())
					kill(a, "wall", -a.vel.normalized()); break
				if o.down <= 0.: knock(o, a.vel * .7, 2.4); o.launch = .3; ev.append(["slam", o.pos, a.vel.normalized()]); addc()
		if a.alive and a.launch <= 0.: a.vel *= .4
func _bullets(dt: float):
	var keep: Array[Bullet] = []
	for b in bullets:
		if frz > 0. and b.team == 1: keep.append(b); continue
		b.life -= dt; if b.life <= 0.: continue
		if b.fall > 0.: b.v *= exp(-dt * 2.2); if b.trav > b.fall: continue
		if b.home > 0 and b.team == 0:
			var ht: Actor = null; var hd := 7.
			for a in actors: if a.team == 1 and a.alive and a.t != "j" and not a.id in b.hit and a.pos.distance_to(b.p) < hd and absf(angle_difference((a.pos - b.p).angle(), b.v.angle())) < .75 and los(b.p, a.pos): hd = a.pos.distance_to(b.p); ht = a
			if ht != null: b.v = b.v.rotated(clampf(angle_difference(b.v.angle(), (ht.pos - b.p).angle()), -1., 1.) * minf(1., dt * 7. * b.home))
		if b.team == 1 and has("x_matrix") and slow: b.p -= b.v * dt * .6
		var o := b.p; var q := o + b.v * dt; var r := ray(o, q, 1); var dead := false; var gw: bool = Defs.W[b.w].has("ghost") and b.team == 0
		if gw and r.hit: r.hit = false; r.p = q; if q.x < -2. or q.y < -2. or q.x > W + 2. or q.y > Hh + 2.: continue
		if b.team == 1 and plates > 0 and b.p.distance_to(pl.pos) < 1.05:
			plates -= 1; ev.append(["clang", b.p, -b.v.normalized()]); if adv: Mods.plate_hit(self, b)
			if has("x_knight"): b.team = 0; b.v = -b.v; b.own = pl.id; b.life = 1.5; keep.append(b)
			continue
		for g in r.glass: brk(g[0], b.v, b.team)
		var e: Vector2 = r.p
		if b.team == 1 and not ents.is_empty():
			var got := false
			for q2 in ents: if q2.k == "decoy" and Geometry2D.get_closest_point_to_segment(q2.p, o, e).distance_to(q2.p) < .4: q2.hp -= 1; got = true; ev.append(["thud", q2.p]); break
			if got: continue
		# 打到人：取路上最近的
		var hits := []
		for a in actors:
			if not a.alive or a.id == b.own or a.id in b.hit: continue
			if a.team == b.team and b.team == 0: continue
			if a.team == 1 and b.team == 1 and (b.trav < 1. or b.w == "flame"): continue
			if a.down > 0. and a.launch <= 0.: continue
			var c := Geometry2D.get_closest_point_to_segment(a.pos, o, e); var rad := a.r + (.02 if a == pl else .12) + (b.big if b.team == 0 else 0.)
			if c.distance_to(a.pos) < rad: hits.append([c.distance_to(o), a, c])
		hits.sort_custom(func(m, n): return m[0] < n[0])
		for h in hits:
			var a: Actor = h[1]; b.hit.append(a.id); var dir := b.v.normalized()
			if a == pl:
				if dash > 0. and has("dash_dodge"): continue
				if Defs.W[pl.wid].has("front") and pl.swing <= 0. and absf(angle_difference((-dir).angle(), pl.ang)) < .95: ev.append(["clang", h[2], -dir]); dead = true; e = h[2]; break
				killer = b.kt; hurt_player(dir, "shot"); dead = true; e = h[2]; break
			if a.t == "j": a.fuse = .02; dead = true; e = h[2]; break
			if a.boss != null: a.boss.hurt(self, a, b.dm if not adv or b.team == 1 else Mods.hit(self, b, a, dir), "shot", dir); dead = true; e = h[2]; break
			if a.shield and absf(angle_difference((-dir).angle(), a.ang)) < 1.0 and not Defs.W[b.w].get("blast", false): ev.append(["clang", h[2], -dir]); dead = true; e = h[2]; a.vel += dir * 1.5; break
			if a.dodge > 0 and a.down <= 0. and b.team == 0 and b.w != "flame" and (a.see or a.alerted): a.dodge -= 1; a.vel = dir.orthogonal() * (13. if (a.id + tick_n) % 2 else -13.); a.react = maxf(a.react, .25); ev.append(["roll", a.pos]); continue
			if Defs.W[b.w].get("blast", false): boom_push(h[2], dir); dead = true; e = h[2]; break
			if b.bang > 0. and not big(a): dead = true; e = h[2]; kill(a, "shot", dir, true); break
			if Defs.W[b.w].has("drag"):
				var dg: float = Defs.W[b.w].drag
				if big(a):
					a.hp -= b.dm; a.vel += dir * 3.; ev.append(["hit", a.id, h[2], dir]); if a.hp <= 0: kill(a, "pin", dir)
				elif a.down <= 0.: knock(a, dir * dg, 2.2); a.launch = .55 if dg > 20. else .32; ev.append(["thunk", a.pos, dir]); addc()
				dead = true; e = h[2]; break
			if big(a):
				a.hp -= (b.dm if not adv or b.team == 1 else Mods.hit(self, b, a, dir)) * (3 if a.t == "u" and a.st == "dizzy" else 1); if a.t != "q": a.vel += dir * .8;
				ev.append(["hit", a.id, h[2], dir]); if not a.see and a.st != "dizzy" and a.st != "rush" and a.st != "aim": a.last = pl.pos; a.st = "chase"; a.tm = 4.; a.alerted = true
				if a.t == "u" and a.st in ["aim", "rush"] and b.dm >= 3: a.st = "dizzy"; a.tm = 1.2
				if a.hp <= 0: kill(a, "shot", dir)
			elif Defs.W[b.w].get("pin", false): kill(a, "pin", dir)
			elif Defs.W[b.w].get("fire", false): a.burn = .5; a.alerted = true; ev.append(["ignite", a.id])
			else:
				if b.fx > 0: Mods.hit(self, b, a, dir)
				if a.alive: kill(a, "shot" if b.team == 0 else "friend", dir, Defs.W[b.w].n > 4)
			if b.split > 0 and not a.alive: for sg in ([-.5, .5] if not has("shrapnel") else [-.9, -.3, .3, .9]): var nb := _bul(pl, Defs.W.needle, "needle", a.pos, dir.angle() + sg, 0); nb.split = 0; nb.hit = [a.id]; nb.home = maxi(nb.home, has("x_lead") * 2)
			if b.pi > 0: b.pi -= 1
			else: dead = true; e = h[2]; break
		if not dead and r.hit:
			if r.kind == "edge" and r.et == Level.DRY and Defs.W[b.w].get("wall", false): brk(r.e, b.v, b.team); b.p = r.p + b.v.normalized() * .05; keep.append(b); continue
			if b.bounce > 0:
				b.bounce -= 1; b.v = b.v.bounce(r.n); b.p = r.p + r.n * .02; b.hit = []; ev.append(["ric", r.p, r.n]); keep.append(b)
				if has("x_pinball"): b.home = 1; b.v *= 1.12
				if has("ricoshot") and b.team == 0 and b.w != "disc": b.dm *= 2; b.pi += 2
				continue
			dead = true; ev.append(["spark", r.p, r.n, b.team, r.kind]); if adv and b.team == 0: Mods.miss(self, b)
			if Defs.W[b.w].get("blast", false): boom_push(r.p, b.v.normalized())
		if dead:
			if b.bang > 0.: boom(e - b.v.normalized() * .15, b.bang, b.team); continue
			if b.w == "flame": continue
			if Defs.W[b.w].get("fire", false): fires.append({p=e, t=5., r=1.0, team=0, a=.3}); ev.append(["fire", e])
			continue
		b.trav += o.distance_to(q); b.p = q; keep.append(b)
	bullets = keep
func boom_push(p: Vector2, dir: Vector2):
	ev.append(["puff", p, dir]); noise(p, 8., 0)
	for a in actors:
		if a.team == 1 and a.alive and a.pos.distance_to(p) < 2.0:
			if a.t == "j": a.fuse = .02; continue
			if big(a):
				a.hp -= 3; if a.t != "q": a.vel += dir * 8.
				ev.append(["hit", a.id, a.pos, dir])
				if a.hp <= 0: kill(a, "boom", dir)
				continue
			if a.boss != null: a.boss.hurt(self, a, 4, "boom", dir); continue
			a.shield = false; knock(a, (dir + (a.pos - p).normalized() * .4).normalized() * 19., 2.8); a.launch = .7
	for e in [[0, int(round(p.x)), int(p.y)], [1, int(p.x), int(round(p.y))]]: if get_e(e) in [Level.GLASS, Level.DRY]: brk(e, dir)
func _items(dt: float):
	for it in items:
		if it.gone: continue
		if it.back:
			var tp := pl.pos - it.p; it.ang += 24. * dt; it.p += tp.normalized() * minf(tp.length(), 17. * dt); _ihit(it, it.p - tp.normalized() * .1, it.p)
			if tp.length() < .7 and pl.alive: it.back = false; it.fly = 0.; it.v = Vector2.ZERO; it.hits = []; if pl.wid == "fists": _take(it)
			continue
		if it.v == Vector2.ZERO: continue
		var o := it.p; var q := o + it.v * dt; it.ang += it.spin * dt; var r := ray(o, q, 1); var flew := it.fly > 0.
		for g in r.glass: brk(g[0], it.v)
		if flew and adv and it.team == 0: Mods.thrown(self, it, dt)
		if flew: it.fly -= dt; _ihit(it, o, r.p); if it.gone: continue
		if r.hit:
			it.p = r.p + r.n * .1
			if it.fly > 0. and it.roll and not it.ret: it.v = it.v.bounce(r.n) * .8; ev.append(["clink", it.p]); noise(it.p, 5., 0); continue
			it.v = it.v.bounce(r.n) * .25; if it.fly > 0.: ev.append(["clink", it.p]); noise(it.p, 5., 0); it.fly = 0.
		else: it.p = q
		if flew and it.fly <= 0.:
			if it.ret and pl.alive and pl.wid == "fists": it.back = true; it.hits = []; continue
			if it.thr != "" or it.frag or it.tmp: _impact(it); if it.gone: continue
		if it.fly <= 0.: it.v *= exp(-dt * 6.); it.spin *= exp(-dt * 7.); if it.v.length() < .25: it.v = Vector2.ZERO
func _ihit(it: Item, o: Vector2, e: Vector2):
	for a in actors:
		if a.team == 1 and a.alive and (a.down <= 0. or it.roll) and not a.id in it.hits and Geometry2D.get_closest_point_to_segment(a.pos, o, e).distance_to(a.pos) < a.r + .22:
			var dir := it.v.normalized(); it.hits.append(a.id)
			if it.back: dir = (pl.pos - it.p).normalized()
			if a.t == "j": a.fuse = .02
			elif a.boss != null: a.boss.hurt(self, a, 2, "throw", dir)
			elif big(a):
				ev.append(["bonk", a.pos]); if it.lethal: a.hp -= 3 + 2 * int(tier("throw") > 1)
				if a.hp <= 0: kill(a, "throw", dir)
			elif it.lethal: kill(a, "throw", dir)
			elif a.shield: a.shield = false; ev.append(["shield", a.pos, dir]); knock(a, dir * 5., 1.4)
			else: knock(a, dir * 7., 2.6); ev.append(["thunk", a.pos, dir]); addc(); stop = maxf(stop, .03)
			if adv: Mods.threw(self, it, a)
			if it.roll or it.back: continue
			it.p = a.pos; if it.thr != "" or it.frag or it.tmp: _impact(it)
			if it.ret and not it.gone and pl.wid == "fists": it.back = true; it.hits = []; it.fly = 0.; return
			it.v = -it.v * .15; it.fly = 0.; it.spin = 6.; return
# ---------- 改装带来的帮手 ----------
func _aids(dt: float):
	thorn_cd -= dt; inv -= dt
	if has("film_regen") and not slow: film = minf(film_max(), film + dt * .1 * has("film_regen"))
	if has("regen") and Defs.W[pl.wid].k == "gun":
		regen_t += dt * has("regen") * mag(pl.wid) / 22.
		if regen_t >= 1.: regen_t -= 1.; pl.ammo = mini(pl.ammo + 1, mag(pl.wid))
	if has("x_knight") and plates < 3: plate_t += dt; if plate_t > 3.: plate_t = 0.; plates += 1
	var ns := nsaw()
	if ns > 0:
		for i in ns:
			var q := saw_pos(i, ns)
			for a in actors:
				if a.team != 1 or not a.alive or a.pos.distance_to(q) > a.r + .26 + .1 * has("saw_big") or float(sawhit.get(a.id, -9.)) > time - .45 or not los(pl.pos, a.pos): continue
				sawhit[a.id] = time; ev.append(["spark", q, (a.pos - q).normalized(), 0, "saw"])
				if a.t == "j": a.fuse = .02
				elif a.boss != null: a.boss.hurt(self, a, 1, "saw", Vector2.ZERO)
				elif big(a):
					a.hp -= 2; ev.append(["hit", a.id, a.pos, Vector2.ZERO]); if a.hp <= 0: kill(a, "saw", (a.pos - pl.pos).normalized())
				else: kill(a, "saw", (a.pos - pl.pos).normalized())
	var nd := nd()
	if nd > 0:
		drone_cd -= dt
		if drone_cd <= 0.:
			drone_cd = (1.25 if not has("x_swarm") else .75) / nd * pow(.88, has("rof")) * pow(.75, has("drone_fast")) * (.85 if tier("pal") > 0 else 1.); var dn := (tick_n / 30) % nd; var dp := drone_pos(dn, nd); var b: Actor = null; var bd := 9.5
			for a in actors: if a.team == 1 and a.alive and a.t != "j" and a.down <= 0. and (a.see or a.alerted or a.pos.distance_to(pl.pos) < 6.) and a.pos.distance_to(dp) < bd and los(dp, a.pos) and los(pl.pos, a.pos): bd = a.pos.distance_to(dp); b = a
			if b != null: _bul(pl, Defs.W.drone, "drone", dp, (b.pos - dp).angle(), 0); ev.append(["dshot", dp])
	for q in pets: _pet(q, dt)
func drone_pos(i: int, n: int) -> Vector2: return pl.pos + Vector2.from_angle(-time * 1.4 + TAU * i / maxi(1, n)) * 1.1
func _pet(q: Dictionary, dt: float):
	q.pp = q.p; q.cd -= dt; var b: Actor = null; var bd := 8.
	if q.cd <= 0.: for a in actors: if a.team == 1 and a.alive and a.t != "j" and a.pos.distance_to(q.p) < bd and los(q.p, a.pos) and (a.alerted or a.pos.distance_to(pl.pos) < 5.): bd = a.pos.distance_to(q.p); b = a
	var tg: Vector2 = b.pos if b != null else pl.pos; var to: Vector2 = tg - q.p; var want := Vector2.ZERO
	if b != null: want = to.normalized() * 11.5 * (1. + .2 * has("pet_fast"))
	elif to.length() > 1.3:
		want = to.normalized() * minf(11., to.length() * 4.); if to.length() > 2.5 and not walkable(q.p, pl.pos, .25): var pa := path_to(q.p, pl.pos); if not pa.is_empty(): want = (pa[0] - q.p).normalized() * 10.
	q.v = q.v.lerp(want, 1. - exp(-dt * 9.)); q.p = push_out(q.p + q.v * dt, .26)[0]; if q.v.length() > .4: q.ang = q.v.angle()
	if b != null and b.pos.distance_to(q.p) < b.r + .42:
		q.cd = (2.6 if not has("x_pack") else .5) * pow(.65, has("pet_fast")) * (.85 if tier("pal") > 0 else 1.) * (.5 if q.has("life") else 1.); ev.append(["bitepet", q.p]); if has("pet_boom"): boom_safe(q.p, 1.7)
		if not b.alive: return
		if b.boss != null: b.boss.hurt(self, b, 1, "pet", q.v.normalized())
		elif big(b):
			b.hp -= 1; ev.append(["hit", b.id, b.pos, q.v.normalized()]); if b.hp <= 0: kill(b, "pet", q.v.normalized())
		else: kill(b, "pet", q.v.normalized())
# ---------- 开着罗克珊的层 ----------
func _drive(mv: Vector2, aim: Vector2, b: int, press: int, dt: float):
	var p := pl; dash_cd -= dt; dash -= dt; stun -= dt; p.cd -= dt; var top := 12.5 + (9. if dash > 0. else 0.)
	if press & 4 and dash_cd <= 0.: dash = .5; dash_cd = 1.5; ev.append(["dash", p.pos, Vector2.from_angle(p.ang)]); p.vel += Vector2.from_angle(p.ang) * 8.
	if mv.length() > .1 and stun <= 0.: var da := absf(angle_difference(p.ang, mv.angle())); p.vel *= exp(-dt * 4. * clampf(da - .5, 0., 1.6)); p.ang = rotate_toward(p.ang, mv.angle(), (6.2 if dash <= 0. else 3.) * dt); p.vel += Vector2.from_angle(p.ang) * 30. * dt * (.35 + .65 * maxf(0., mv.normalized().dot(Vector2.from_angle(p.ang))))
	var f := Vector2.from_angle(p.ang); var side := f.orthogonal(); p.vel = f * p.vel.dot(f) * exp(-dt * .9) + side * p.vel.dot(side) * exp(-dt * 5.); if absf(p.vel.dot(side)) > 4. and tick_n % 6 == 0: ev.append(["skid", p.pos - f * .8, p.ang])
	p.vel = p.vel.limit_length(top); var o := p.pos; var n := maxi(1, int(ceil(p.vel.length() * dt / .16)))
	for i in n:
		p.pos += p.vel * dt / n
		for k in [.95, -.95]:      # 车头车尾也占地方，不让它们插进墙里
			var h: Vector2 = p.pos + f * k; var rr := push_out(h, .62)
			if rr[1] != Vector2.ZERO and (rr[2] == null or not get_e(rr[2]) in [Level.GLASS, Level.DRY, Level.DOOR]) and rr[3] < 0: p.pos += rr[0] - h; p.vel *= .97
		var r := push_out(p.pos, p.r, p); p.pos = r[0]
		if r[1] != Vector2.ZERO and p.vel.dot(-r[1]) > 0.:
			if r[2] != null and get_e(r[2]) in [Level.GLASS, Level.DRY] and p.vel.length() > 5.: brk(r[2], p.vel); p.vel *= .92; continue
			if r[3] >= 0 and p.vel.dot(-r[1]) > 3.2 and crush(r[3], p.vel): p.vel *= .84; continue
			if p.vel.dot(-r[1]) > 8.: ev.append(["bump", p.pos - r[1] * p.r, r[1]]); noise(p.pos, 9., 0)
			p.vel = p.vel.slide(r[1]) * .96 + r[1] * p.vel.dot(-r[1]) * .25
	p.moving = p.vel.length()
	for a in actors:
		if a.team != 1 or not a.alive: continue
		var c := Geometry2D.get_closest_point_to_segment(a.pos, o - f * .55, p.pos + f * .75)
		if c.distance_to(a.pos) < a.r + pl.r + .1:
			if a.t == "j": a.fuse = .02; continue
			if p.vel.length() < .4: continue
			if a.boss != null: a.boss.dashed(self, a); p.vel *= -.4; continue
			if big(a):
				a.hp -= int(p.vel.length() / 3.); a.vel += p.vel * .8; p.vel *= .5; ev.append(["bonk", a.pos]); if a.hp <= 0: kill(a, "run", p.vel.normalized(), true)
			else: kill(a, "run", (p.vel.normalized() + (a.pos - p.pos).normalized() * .5).normalized(), true); p.vel *= .97
# 罗克珊把家具撞碎；车和柱子这种太重的撞不动
func crush(i: int, v: Vector2) -> bool:
	var q = L.props[i]; if q.s.x * q.s.y * 4. > 2.4 or q.id in ["wreck", "carred", "caryellow", "pillar", "roxanne", "stairs", "lift"]: return false
	for y in range(maxi(0, int(q.p.y - q.s.y - .01)), mini(Hh - 1, int(q.p.y + q.s.y - .01)) + 1):
		for x in range(maxi(0, int(q.p.x - q.s.x - .01)), mini(W - 1, int(q.p.x + q.s.x - .01)) + 1):
			var k := y * W + x; cellp[k].erase(i); var b := false
			for j in cellp[k]: var u = L.props[j]; if absf(x + .5 - u.p.x) < u.s.x + .22 and absf(y + .5 - u.p.y) < u.s.y + .22: b = true
			block[k] = 1 if b or (L.room[y][x] == "." and not L.meta.has("yard")) else 0
	smash += 1; ev.append(["crush", i, v]); noise(q.p, 12., 0); return true
func _fires(dt: float):
	for f in fires:
		if f.team == 0 and not f.has("z"): f.z = true; f.t *= 1. + .5 * has("napalm"); f.r *= 1. + .2 * has("napalm")
		f.t -= dt; if f.a > 0.: f.a -= dt; continue
		for a in actors:
			if a.alive and a.boss == null and a.burn <= 0. and a.t != "j" and a.pos.distance_to(f.p) < f.r + a.r * .4:
				if a == pl:
					if dash <= 0. and not has("fireproof") and not (f.team == 0 and (has("ownfire") or (adv and Mods.fire_ok(self)))): killer = "fire"; hurt_player(Vector2.UP, "fire")
				elif a.t == "f": continue
				elif big(a):
					a.hp -= 2 + 2 * has("burnfast"); a.burn = .9; if has("x_lava"): a.chill = 1.
					ev.append(["ignite", a.id]); if a.hp <= 0: kill(a, "fire", Vector2.ZERO)
				else: a.burn = .45; ev.append(["ignite", a.id]); if has("x_lava"): a.chill = 1.
	fires = fires.filter(func(f): return f.t > 0.)
