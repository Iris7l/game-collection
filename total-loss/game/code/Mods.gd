class_name Mods
# 2.1 夜班改装的规则：流派、身子、随身道具和一百五十多件新改装。只在规则层里动手，不碰画面。
# s 是 Sim，s.x 里放零碎的计时器，s.ents 是假人、炮塔和地雷
static func on(m: Dictionary) -> bool:
	for k in m: if Night.meta(k)[0].size() > 0 or String(k).left(2) in ["x_", "w_", "b_", "d_"] or String(k).begins_with("wild_"): return true
	return false
static func start(s: Sim):
	s.tc = Night.tags(s.mods); var t := func(g): return s.tier(g)
	for q in Night.GADGET: if s.has(q[0]): s.gad = q[0]; s.gcdm = q[3]
	if s.gad != "": s.gmax = 1 + s.has("d_double") + int(t.call("tool") > 1); s.gch = s.gmax
	s.gcdm *= pow(.82, s.has("d_cd")) * (.6 if s.has("b_cell") else 1.) * (.85 if t.call("tool") > 0 else 1.)
	if s.has("b_thin"): s.pl.r = .27
	if s.has("b_fat"): s.airbag += 1
	if t.call("guard") > 1: s.airbag += 1
	if t.call("guard") > 0: s.plates += 1
	s.airbag += mini(3, s.tc.values().filter(func(v): return v >= 6).size())      # 每凑满一个六件的流派，每层多一个气囊
	if s.has("wild_glass"): s.airbag = 0
	if s.has("plate_more"): s.plates += 2
	if s.has("armor"): s.x.armor = true
	if s.has("film_free"): s.fslow = 3.
	if s.has("wild_melee"): s.mods["c_noguns"] = 1; if Defs.W[s.pl.wid].k == "gun": s.pl.wid = "machete"; s.pl.ammo = 0
	if s.has("wild_noslow"): s.mods["c_film"] = 1; s.film = 0.
	if s.mods.has("_pk") and s.has("pocket") + s.has("b_pocket") > 0: s.pocket = {w=s.mods._pk[0], am=int(s.mods._pk[1])}
	s.dash_ch = s.dmax()
	if s.has("wild_star"): for a in s.actors: if a.team == 1 and a.t != "j": a.alerted = true; a.heard = true; a.last = s.pl.pos; a.cue = 1.5
static func tm(s: Sim, k: String) -> float: return float(s.x.get(k, 0.))
# ---------- 数值 ----------
static func speed(s: Sim) -> float:
	var k := 1.
	if s.has("b_fat"): k *= .88
	if s.has("b_thin"): k *= 1.16
	if s.has("b_spring"): k *= .93
	if s.has("wild_big"): k *= .86
	if s.has("wild_noslow"): k *= 1.22
	if tm(s, "adren") > 0.: k *= 1.25
	if tm(s, "slide") > 0.: k *= 1.35
	if tm(s, "hide") > 0.: k *= 1.25
	if s.has("tspeed") and s.pl.wid == "fists": k *= 1.18
	if s.has("fheat") and tm(s, "warm") > 0.: k *= 1.2
	if s.has("collector"): k *= 1. + .03 * mini(s.used.size(), 8)
	if s.tier("quiet") > 1 and not s.seen(): k *= 1.2
	return minf(k, 1.9)
static func rof(s: Sim, w: Dictionary) -> float:
	var k := 1.
	if s.has("overheat"): k *= 1. - .35 * s.heat
	if s.has("w_spray"): k *= 1. - .3 * s.heat
	if s.has("dump") and s.pl.ammo * 3 <= s.mag(s.pl.wid): k *= pow(.72, s.has("dump"))
	if s.has("magnum"): k *= pow(1.14, s.has("magnum"))
	if s.has("holster") and tm(s, "draw") > 0.: k *= .5
	if s.has("dance") and s.pl.moving > 3.: k *= pow(.86, s.has("dance"))
	if s.has("wild_glass"): k *= .7
	if s.has("b_pocket"): k *= 1.1
	if s.has("greed"): k *= maxf(.6, 1. - .03 * (int(s.mods.get("_coin", 0)) / 15))
	if s.has("film_bank") and s.film >= s.film_max() - .05 and s.film_max() > 0.: k *= .75
	if s.has("fheat") and tm(s, "warm") > 0.: k *= .8
	if s.has("bubble_gun") and tm(s, "bub") > 0.: k *= .55
	return k
static func melee_cd(s: Sim) -> float: return (.85 if s.tier("blade") > 0 else 1.) * (.66 if s.has("wild_melee") else 1.) * (.62 if s.has("w_none") and s.pl.wid == "fists" else 1.)
static func dash_cd(s: Sim) -> float: return (1.35 if s.has("b_thin") else 1.) * (1.25 if s.has("b_cell") else 1.) * (.85 if s.tier("dash") > 0 else 1.) * (.68 if s.has("wild_noslow") else 1.)
static func boom_r(s: Sim) -> float:
	var k := 1. + .15 * s.tier("boom")
	if s.has("boom_chain"): s.x.bc = (int(s.x.get("bc", 0)) + 1) if tm(s, "bct") > 0. else 0; s.x.bct = 1.5; k *= 1. + .12 * mini(int(s.x.bc), 5)
	return k
static func boom_ok(s: Sim, by: int) -> bool: return s.has("dud") > 0 or (by == 0 and (s.has("w_bomb") > 0 or s.tier("boom") > 1))
static func fire_ok(s: Sim) -> bool: return s.has("w_fire") > 0 or s.tier("fire") > 0 or s.has("x_lava") > 0
# ---------- 开枪 ----------
static func bul(s: Sim, b: Sim.Bullet, wid: String):
	var sm := 1. if wid in ["needle", "drone", "wave", "disc"] else 0.
	if s.tier("lead") > 1: b.pi += 1
	if s.has("x_rail"): b.pi = 99
	if s.has("steady") and s.pl.moving < .6: b.pi += 1
	if sm < 1.: b.dm += 2 * s.has("magnum")
	if s.slow or s.fslow > 0.:
		if s.has("film_pow"): b.dm *= 2
		if s.has("film_mark"): b.home += 1
	if s.has("q_first") and not s.seen(): b.dm += 3
	if s.frz > 0. and s.has("x_stop"): b.dm *= 3
	if wid == "drone" and s.has("drone_fire"): b.fx |= 1
	if sm > 0.: return
	var n := int(s.x.get("bn", 0)) + 1; s.x.bn = n
	if s.has("fbullet") and n % 5 == 0: b.fx |= 1
	if s.has("pepper") and Defs.W[wid].n > 1 and n % 3 == 0: b.fx |= 1
	if s.has("zshot") and n % 6 == 0: b.fx |= 2
	if s.has("delay") and (Defs.W[wid].n == 1 or n % 4 == 0): b.fx |= 4
static func shot(s: Sim, w: Dictionary, wid: String, tip: Vector2):
	var a := s.pl; s.x.fire = .25
	if s.has("crossf"): for q in ([-.5, .5] if not s.has("x_barrage") else [-.5, .5, -.25, .25]): s._bul(a, w, wid, a.pos + Vector2.from_angle(a.ang + q * PI) * .5, a.ang + q * PI, 0)
	if s.has("empty_b") and a.ammo <= 0: for i in 11: s._bul(a, Defs.W.needle, "needle", tip, a.ang + deg_to_rad((i - 5) * 6.), 0)
	if s.has("echo"): for i in (3 if s.has("x_echo") else 1): s.echo.append({t=.9 + .5 * i, p=tip, a=a.ang, w=wid})
	if s.has("q_noise") and w.no > 0: var h := s.ray(a.pos, a.pos + Vector2.from_angle(a.ang) * 14., 0); s.noise(h.p, w.no, 0)
	if s.has("x_volley") and (s.slow or s.fslow > 0.): for q in [-.06, .06]: s._bul(a, w, wid, tip, a.ang + q, 0)
	if s.has("x_arsenal") and s.pocket != null and Defs.W[s.pocket.w].k == "gun" and s.pocket.am > 0:
		var pw: Dictionary = Defs.W[s.pocket.w]; s.pocket.am -= 1; s.ev.append(["shot", a.id, s.pocket.w, tip, a.ang, 0])
		for i in pw.n: s._bul(a, pw, s.pocket.w, tip, a.ang + deg_to_rad(s.rng.randf_range(-pw.sp, pw.sp) - 5.), 0, s.rng.randf_range(.85, 1.))
# 子弹打到人：返回这一下的威力
static func hit(s: Sim, b: Sim.Bullet, a: Sim.Actor, dir: Vector2) -> int:
	var d := b.dm; var tough := s.big(a) or a.boss != null
	if s.has("spiral"): d += int(b.trav / 5.) * s.has("spiral")
	if tough and s.has("mark") and a.mk: d = int(ceil(d * 1.6))
	elif tough and s.has("mark"): a.mk = true; s.ev.append(["mark", a.pos])
	if tough and b.fx & 4: s.lobs.append({p0=a.pos, p1=a.pos, t=0., T=.7, kind="safe", r=1.6, on=a})
	if b.fx & 1: s.fires.append({p=a.pos, t=2.4, r=.6, team=0, a=.2}); s.ev.append(["ignite", a.pos])
	if b.fx & 2: s.zap(a.pos, 1, 3.6)
	return d
static func miss(s: Sim, b: Sim.Bullet):
	if b.own == s.pl.id and b.hit.is_empty() and s.has("refund") and Defs.W[s.pl.wid].k == "gun" and not b.w in ["needle", "drone", "wave", "disc"] and s.rng.randf() < .3 * s.has("refund") / Defs.W[b.w].n: s.pl.ammo = mini(s.pl.ammo + 1, s.mag(s.pl.wid))
# ---------- 击倒 ----------
static func ammo(s: Sim, n: int): if Defs.W[s.pl.wid].k == "gun" or s.pl.wid == "dart": s.pl.ammo = mini(s.pl.ammo + n, s.mag(s.pl.wid))
static func film(s: Sim, v: float): s.film = minf(s.film_max(), s.film + v)
const MEL := ["melee", "finish", "stomp"]
static func killed(s: Sim, a: Sim.Actor, by: String, dir: Vector2):
	var mel := by in MEL; var pal: bool = by in ["pet", "saw"]; var hid := not a.see and not a.alerted
	if s.has("w_cow") and by == "shot": ammo(s, 1)
	if s.has("w_shot") and by == "shot" and a.pos.distance_to(s.pl.pos) < 4.:
		ammo(s, 1); _cone(s, a, dir, 2.6)
	if s.has("w_blade") and mel: s.x.adren = maxf(tm(s, "adren"), 1.6)
	if s.has("mspeed") and mel: s.x.adren = 2.4
	if s.has("w_throw") and by == "throw":
		if s.pl.wid == "dart": ammo(s, 1)
		elif s.pl.wid == "fists": s.give(s.pl, "dart", 1)
	if s.has("w_bow") and not a.see: ammo(s, 1)
	if s.has("overpen") and by == "shot":
		if s.x.get("opt", -1) == s.tick_n or s.time - float(s.x.get("opl", -9.)) < .05: ammo(s, 5)
		s.x.opl = s.time
	if s.has("mknock") and mel: _cone(s, a, dir, 2.6)
	if s.has("leech") and mel: s.x.lc = int(s.x.get("lc", 0)) + 1; if s.x.lc % 3 == 0 and s.plates < 5: s.plates += 1
	if s.has("mboom") and mel and s.rng.randf() < .22 * s.has("mboom"): sb(s, a.pos, 1.8)
	if s.has("fvamp") and by == "fire": film(s, .45)
	if s.has("d_kill"): s.gcd -= .8 * s.has("d_kill")
	if s.has("wild_blood"): if Defs.W[s.pl.wid].k == "gun": s.pl.ammo = s.mag(s.pl.wid)
	if s.has("zammo") and by == "zap": ammo(s, 1); s.gcd -= .8
	if s.has("x_hive") and pal: ammo(s, 2); film(s, .3)
	if s.has("pet_fetch") and by == "pet": ammo(s, 4)
	if s.tier("blade") > 1 and mel: s.x.bp = .5
	if s.has("x_boxer") and mel: s.x.bp = .5; s.inv = .5; s.dash_cd = 0.; s.dash_ch = s.dmax()
	if s.has("x_plague"):
		if by == "zap": s.fires.append({p=a.pos, t=2.4, r=.7, team=0, a=.2})
		elif by == "fire": s.zap(a.pos, 1, 3.2)
	if hid:
		s.x.sil = int(s.x.get("sil", 0)) + 1
		if s.has("q_chain"): s.x.hide = 2.5
		if s.has("x_ghost"): s.x.veil = 1.6
		if s.has("q_bag") and s.x.sil == 5 and not s.has("wild_glass"): s.airbag += 1; s.ev.append(["airbag_on"])
	if s.has("stopk") and s.kills % 6 == 0: s.frz = 1. * (2. if s.has("x_stop") else 1.); s.ev.append(["freeze", s.pl.pos, s.frz])
	if s.has("turret_pal") and s.kills % 5 == 0: s.ents.append({k="turret", p=s.pl.pos, t=9., cd=.4, ang=s.pl.ang, id=s.nid}); s.nid += 1; s.ev.append(["deploy", s.pl.pos])
	if s.has("regenbag") and s.kills * 2 >= s.total and not s.x.has("rb") and s.total > 3 and not s.has("wild_glass"): s.x.rb = 1; if s.airbag == 0: s.airbag = 1; s.ev.append(["airbag_on"])
# 把倒下的人身后的几个撞翻
static func _cone(s: Sim, a: Sim.Actor, dir: Vector2, r: float):
	for o in s.actors: if o.team == 1 and o.alive and o != a and o.boss == null and not s.big(o) and o.t != "j" and o.down <= 0. and o.pos.distance_to(a.pos) < r and (dir == Vector2.ZERO or (o.pos - a.pos).normalized().dot(dir) > .2): s.knock(o, (dir + (o.pos - a.pos).normalized()).normalized() * 10., 2.); o.launch = .25
# 不会伤到自己的爆炸
static func sb(s: Sim, p: Vector2, r: float): s.boom_safe(p, r)
static func boomed(s: Sim, p: Vector2, r: float, by: int):
	if by != 0: return
	if s.has("boom_fire"): s.fires.append({p=p, t=3.2, r=r * .5, team=0, a=.25})
	if s.has("boom_ring"): for a in s.actors: if a.team == 1 and a.alive and a.boss == null and not s.big(a) and a.t != "j" and a.down <= 0. and a.pos.distance_to(p) < r + 1.9: s.knock(a, (a.pos - p).normalized() * 9., 1.8)
	if s.has("boom_gun"): ammo(s, 2)
	if s.has("boom_film"): film(s, .22)
	if s.has("cluster") and not s.x.get("sub", false): for i in 3: var q := p + Vector2.from_angle(s.rng.randf() * TAU) * s.rng.randf_range(1.4, 2.6); s.lob(p, q, .45 + .12 * i, "safe"); s.lobs.back().r = 1.25; s.lobs.back().sub = true
# ---------- 挨打 ----------
static func guard(s: Sim, dir: Vector2, by: String) -> bool:
	var p := s.pl.pos
	if tm(s, "bub") > 0. or tm(s, "after") > 0.: s.ev.append(["clang", p, -dir]); return true
	if by == "shot":
		if tm(s, "bp") > 0. or (s.has("exec2") and s.execu > 0.): s.ev.append(["miss", p]); return true
		var ch := (.1 + (.14 if s.pl.moving > 6. else 0.) if s.has("dodge2") else 0.) + (.33 if s.has("x_dancer") and s.pl.moving > 4. else 0.) + (.35 if s.has("film_ghost") and s.slow else 0.)
		if ch > 0. and s.rng.randf() < ch: s.ev.append(["miss", p]); return true
		if s.has("drone_guard") and s.nd() > 0 and tm(s, "dg") <= 0.: s.x.dg = 7.; s.ev.append(["clang", p, -dir]); return true
	if by == "melee" and s.x.get("armor", false):
		s.x.armor = false; s.ev.append(["box", p, dir]); _near(s, p, 2.4, 10., 1.8); return true
	if s.airbag > 0: return false
	if s.has("coinbag"):
		var c := 10 if s.has("x_bank") else 20
		if int(s.mods.get("_coin", 0)) >= c and (s.has("x_bank") or not s.x.has("cb")): s.x.cb = 1; s.mods["_coin"] = int(s.mods._coin) - c; s.spent += c; s.inv = .7; s.ev.append(["paid", p]); _near(s, p, 2.6, 10., 1.8); return true
	if s.has("rewind_bag") and s.gad == "d_rewind" and not s.x.has("rw"): s.x.rw = 1; _rewind(s); s.inv = .8; return true
	return false
static func _near(s: Sim, p: Vector2, r: float, v: float, t: float):
	for a in s.actors: if a.team == 1 and a.alive and a.boss == null and not s.big(a) and a.t != "j" and a.pos.distance_to(p) < r: s.knock(a, (a.pos - p).normalized() * v, t)
static func popped(s: Sim):
	if s.has("calm_hit"): s.fslow = 1.4; for a in s.actors: if a.team == 1: a.react = maxf(a.react, .5)
static func revived(s: Sim):
	if s.has("x_last"): for a in s.actors.duplicate(): if a.team == 1 and a.alive and a.t != "j" and a.boss == null and a.pos.distance_to(s.pl.pos) < 14. and s.los(a.pos, s.pl.pos): s.kill(a, "zap", (a.pos - s.pl.pos).normalized(), true)
static func plate_hit(s: Sim, b: Sim.Bullet):
	if s.has("plate_shard"): for i in 8: s._bul(s.pl, Defs.W.needle, "needle", b.p, TAU * i / 8., 0)
	if s.has("zplate"):
		for a in s.actors:
			if a.id == b.own and a.alive and a.boss == null: s.ev.append(["zap", b.p, a.pos]); _shock(s, a)
static func _shock(s: Sim, a: Sim.Actor):
	if s.big(a):
		a.hp -= 2; if a.hp <= 0: s.kill(a, "zap", Vector2.ZERO)
	else: s.kill(a, "zap", Vector2.ZERO)
# ---------- 冲撞 ----------
static func dash_go(s: Sim):
	if s.has("boom_dash"): sb(s, s.pl.pos, 1.9)
	if s.has("dash_shadow"): s.ents.append({k="decoy", p=s.pl.pos, t=1.6, hp=3, ang=s.pl.ang, id=s.nid, sh=true}); s.nid += 1
	s.x.zd = s.has("zdash") > 0
	if s.has("wild_blink"):
		var d := s.dash_dir; var o := s.pl.pos; s.dash = 0.; var got := false
		for k in range(46, 9, -3):
			var q := o + d * k * .1; if q.x < .5 or q.y < .5 or q.x > s.W - .5 or q.y > s.Hh - .5: continue
			if s.block[int(q.y) * s.W + int(q.x)] == 0 and s.L.room[int(q.y)][int(q.x)] != "." and s.push_out(q, s.pl.r)[1] == Vector2.ZERO: s.pl.pos = q; s.pl.pp = q; got = true; break
		s.ev.append(["blink", o, s.pl.pos]); s.inv = maxf(s.inv, .12); dash_end(s)
static func dash_on(s: Sim):
	if s.x.get("zd", false):
		for a in s.actors: if a.team == 1 and a.alive and a.boss == null and a.t != "j" and a.pos.distance_to(s.pl.pos) < 2.1 and s.los(a.pos, s.pl.pos): s.x.zd = false; s.zap(s.pl.pos, 1, 2.4); break
static func dash_end(s: Sim):
	var p := s.pl.pos
	if s.has("fring"): for i in 7: s.fires.append({p=p + Vector2.from_angle(TAU * i / 7.) * 1.25, t=2.4, r=.5, team=0, a=.2})
	if s.has("dash_slow"): s.fslow = maxf(s.fslow, .5)
	if s.has("dash_long"): s.x.slide = 1.2
	if s.tier("dash") > 1: s.x.after = .32
# ---------- 随身道具 ----------
static func dur(s: Sim) -> float: return 1. + .35 * s.has("d_dur")
static func use(s: Sim, aim: Vector2, id := ""):
	var p := s.pl.pos; var free := id != ""; if not free: id = s.gad
	var ad := (aim - p).normalized() if aim.distance_to(p) > .05 else Vector2.from_angle(s.pl.ang)
	if not free:
		if s.gch <= 0: s.ev.append(["gempty"]); return
		s.gch -= 1; if s.gcd <= 0.: s.gcd = s.gcdm
		if s.has("d_ammo") and Defs.W[s.pl.wid].k == "gun": ammo(s, int(ceil(s.mag(s.pl.wid) * .5)))
		if s.has("d_film"): film(s, s.film_max() * .5)
		if s.has("d_shock"): s.ev.append(["ring", p, 2.4]); _near(s, p, 2.6, 11., 1.8)
	s.ev.append(["gadget", id, p]); var k := dur(s)
	match id:
		"d_decoy":
			for i in 1 + s.has("decoy_two"):
				var q := p + ad.rotated([0., 2.4][i]) * 1.2; if s.ray(p, q, 2).hit: q = p
				s.ents.append({k="decoy", p=q, t=5. * k, hp=6, ang=s.pl.ang, id=s.nid}); s.nid += 1
			for a in s.actors: if a.team == 1 and a.alive and a.t != "j" and a.pos.distance_to(p) < 9.: a.heard = true; a.last = p; a.cue = .1
		"d_turret": s.ents.append({k="turret", p=p, t=9. * k, cd=.3, ang=s.pl.ang, id=s.nid, own=true}); s.nid += 1
		"d_mine":
			var n := 1 + 2 * s.has("mine_more")
			for i in n:
				var q := p + (Vector2.ZERO if n == 1 else Vector2.from_angle(TAU * i / n) * 1.1); if s.ray(p, q, 2).hit: q = p
				s.ents.append({k="mine", p=q, t=60., arm=.35, id=s.nid}); s.nid += 1
		"d_flash":
			var r := 6.5 * (1.5 if s.has("flash_big") else 1.); s.ev.append(["flash", p]); var near: Sim.Actor = null
			for a in s.actors:
				if a.team != 1 or not a.alive or a.boss != null or a.t == "j" or a.pos.distance_to(p) > r or not s.los(p, a.pos): continue
				if near == null or a.pos.distance_to(p) < near.pos.distance_to(p): near = a
				if s.big(a): a.down = 1.6 * k; a.st = "down"
				else: s.knock(a, (a.pos - p).normalized() * 3., 2.6 * k * (1.3 if s.has("flash_big") else 1.))
			if s.has("flash_kill") and near != null and s.big(near): near.hp -= 5; if near.hp <= 0: s.kill(near, "zap", ad)
			if s.has("flash_kill") and near != null and near.alive and not s.big(near): s.kill(near, "zap", (near.pos - p).normalized())
		"d_rewind": _rewind(s)
		"d_magnet":
			for a in s.actors:
				if a.team != 1 or not a.alive or a.boss != null or s.big(a) or a.t in ["j", "d", "p", "x", "k", "t"] or a.pos.distance_to(p) > 8.5 or not s.los(p, a.pos) or a.wid == "fists": continue
				var it := s.drop(a.wid, a.pos, maxi(a.ammo, s.mag(a.wid) / 2) if Defs.W[a.wid].k == "gun" else 0, (p - a.pos).normalized() * (6. + a.pos.distance_to(p) * 5.)); s.ev.append(["pull", a.pos, p]); a.wid = "fists"; s.knock(a, (p - a.pos).normalized() * 3., .7)
				if it != null and s.has("magnet_hit"): it.lethal = true; it.fly = .5; it.team = 0; it.hits = [a.id]; it.roll = true
				if s.has("magnet_ammo"): ammo(s, 4)
		"d_bubble": s.x.bub = 1.9 * k
		"d_hook": _hook(s, ad)
		"d_disc":
			for i in 1 + 2 * s.has("disc_more"): var b := s._bul(s.pl, Defs.W.disc, "disc", p + ad * .5, ad.angle() + [0., .3, -.3][i], 0); b.bounce = 9; b.life = 3.2 * k; b.pi = 99; if s.has("disc_fire"): b.fx |= 1
		"d_whistle": for i in 3 + 2 * s.has("whistle_more"): s.pets.append({p=p + Vector2.from_angle(TAU * i / 5.) * .7, pp=p, v=Vector2.ZERO, cd=.1 * i, ang=0., life=(8. if not s.has("whistle_stay") else 13.) * k})
		"d_air":
			var n := 5 + 3 * s.has("air_more")
			for i in n: var q := p + ad * (2.6 + 1.35 * i); s.lobs.append({p0=q - Vector2(0, 0), p1=q, t=0., T=.55 + .09 * i, kind="safe", r=1.8, fire=s.has("air_fire") > 0, sky=true})
	if s.has("x_tools") and not free: var o := Night.GADGET.filter(func(q): return q[0] != s.gad and q[0] != "d_rewind"); use(s, aim, o[s.rng.randi() % o.size()][0])
static func _rewind(s: Sim):
	var o := s.pl.pos
	if not s.hist.is_empty(): var h: Dictionary = s.hist[0]; s.pl.pos = h.p; s.pl.pp = h.p; s.pl.vel = Vector2.ZERO; if s.pl.wid == h.w: s.pl.ammo = maxi(s.pl.ammo, h.am)
	s.bullets = s.bullets.filter(func(b): return b.team == 0 or (b.p.distance_to(o) > 5. and b.p.distance_to(s.pl.pos) > 5.)); s.hist.clear(); s.fslow = .6; s.dash = 0.; s.pl.launch = 0.; s.ev.append(["blink", o, s.pl.pos]); s.ev.append(["rewind"])
	if s.has("rewind_boom"): sb(s, o, 2.6)
static func _hook(s: Sim, ad: Vector2):
	var p := s.pl.pos; var h := s.ray(p, p + ad * 11., 1); var e: Vector2 = h.p; var b: Sim.Actor = null; var bd := 12.
	for a in s.actors:
		if a.team != 1 or not a.alive or a.t == "j": continue
		var c := Geometry2D.get_closest_point_to_segment(a.pos, p, e); if c.distance_to(a.pos) < a.r + .35 and a.pos.distance_to(p) < bd: bd = a.pos.distance_to(p); b = a
	if b != null:
		s.ev.append(["hook", p, b.pos]); if s.has("hook_cd"): s.gch = mini(s.gch + 1, s.gmax); s.gcd = minf(s.gcd, .4)
		if b.boss != null: b.boss.hurt(s, b, 3, "throw", -ad); return
		if s.big(b):
			b.down = 1.; b.st = "down"; b.hp -= 1; s.ev.append(["bonk", b.pos]); if b.hp <= 0: s.kill(b, "throw", -ad)
		elif s.has("hook_kill"): s.kill(b, "throw", -ad)
		else: b.shield = false; s.knock(b, -ad * minf(20., 5. + bd * 5.), 2.2); b.pos = b.pos.move_toward(p + ad * 1.1, maxf(0., bd - 1.3)); b.launch = 0.; b.vel = Vector2.ZERO
	elif h.hit: s.ev.append(["hook", p, e]); s.dash_dir = ad; s.dash = maxf(0., (p.distance_to(e) - .7)) / Defs.DASH_V; s.dash_hit = []
	else: s.ev.append(["hook", p, e])
# ---------- 每一步 ----------
static func tick(s: Sim, aim: Vector2, press: int, dt: float):
	var p := s.pl.pos; var x := s.x
	for k in ["adren", "slide", "hide", "warm", "draw", "bub", "bp", "after", "dg", "bct", "veil", "fire"]:
		if x.has(k) and x[k] > 0.:
			x[k] -= dt
			if x[k] <= 0. and k == "bub": s.ev.append(["bubpop", p]); if s.has("bubble_slam"): _near(s, p, 3., 15., 2.2); for a in s.actors: if a.down > 0. and a.team == 1 and a.pos.distance_to(p) < 3.2: a.launch = .4
	s.heat = minf(1., s.heat + dt * .7) if tm(s, "fire") > 0. else maxf(0., s.heat - dt * .9)
	if s.pl.moving < .6: x.still = tm(s, "still") + dt
	else: x.still = 0.
	# 道具
	if s.gad != "":
		if s.gch < s.gmax: s.gcd -= dt; if s.gcd <= 0.: s.gch += 1; s.gcd = s.gcdm if s.gch < s.gmax else 0.; s.ev.append(["gready"])
		if press & 16: use(s, aim)
	if s.gad == "d_rewind" and s.tick_n % 12 == 0: s.hist.append({p=p, w=s.pl.wid, am=s.pl.ammo}); if s.hist.size() > 25: s.hist.pop_front()
	# 泡泡、锯片和镜子挡子弹
	var ns := s.nsaw()
	for b in s.bullets:
		if b.team != 1: continue
		var d := b.p.distance_to(p)
		if tm(s, "bub") > 0. and d < 1.45: turn(s, b)
		elif s.has("x_mirror") and s.slow and d < 2.3: turn(s, b)
		elif s.has("saw_def") and d < s.saw_r() + .4:
			for i in ns: if s.saw_pos(i, ns).distance_to(b.p) < .5: b.life = 0.; s.ev.append(["spark", b.p, -b.v.normalized(), 0, "saw"]); break
		if s.has("film_dodge") and d < .95 and d > s.pl.r + .02 and not b.near: b.near = true; film(s, .3); s.ev.append(["close", p])
	if s.has("film_end") and x.get("ws", false) and not s.slow: s.bullets = s.bullets.filter(func(b): return b.team == 0 or b.p.distance_to(p) > 7.); s.ev.append(["snip", p])
	x.ws = s.slow
	# 定时的东西
	if s.has("zpulse"):
		x.zp = tm(s, "zp") - dt
		if x.zp <= 0.:
			x.zp = [3.4, 2.1][mini(s.has("zpulse"), 2) - 1]
			if s.has("x_tesla"):
				for a in s.actors.duplicate(): if a.team == 1 and a.alive and a.t != "j" and a.boss == null and a.pos.distance_to(p) < 5.5 and s.los(p, a.pos): s.ev.append(["zap", p, a.pos]); _shock(s, a)
			else: s.zap(p, 1, 4.6)
			if s.boss != null and s.boss.a != null and s.boss.a.pos.distance_to(p) < 5.5 and s.los(p, s.boss.a.pos): s.ev.append(["zap", p, s.boss.a.pos]); s.boss.hurt(s, s.boss.a, 2, "zap", Vector2.ZERO)
	if s.has("zfilm") and s.slow: x.zf = tm(s, "zf") - dt; if x.zf <= 0.: x.zf = .28; s.zap(p, 1, 4.2)
	if s.has("saw_throw"): x.st = tm(s, "st") - dt; if x.st <= 0.: x.st = 4.5; _disc(s, s.pl.ang, 2.2)
	if s.has("stand") and tm(s, "still") > 1.2 and s.plates < 4: x.still = 0.; s.plates += 1; s.ev.append(["airbag_on"])
	if s.has("tkeep") and s.pl.wid == "fists": x.tk = tm(s, "tk") + dt; if x.tk > 1.6: x.tk = 0.; s.give(s.pl, "dart", 1)
	if s.has("mine_walk"): x.mw = tm(s, "mw") + s.pl.moving * dt; if x.mw > 11.: x.mw = 0.; if s.ents.filter(func(q): return q.k == "mine").size() < 6: s.ents.append({k="mine", p=p, t=40., arm=.6, id=s.nid}); s.nid += 1
	if s.has("x_sun") and s.tick_n % 12 == 0: for a in s.actors: if a.team == 1 and a.alive and a.boss == null and a.burn <= 0. and not a.t in ["j", "f"] and a.pos.distance_to(p) < 2.6 and s.los(p, a.pos): a.burn = .45; s.ev.append(["ignite", a.id])
	if s.has("fheat"): for f in s.fires: if f.team == 0 and f.p.distance_to(p) < f.r + .3: x.warm = .4
	if (s.has("spread") or s.has("w_fire")) and s.tick_n % 14 == 0:
		for a in s.actors: if a.alive and a.team == 1 and a.burn > 0.: for o in s.actors: if o.alive and o.team == 1 and o != a and o.burn <= 0. and o.boss == null and not o.t in ["j", "f"] and o.pos.distance_to(a.pos) < 1.7: o.burn = .4; s.ev.append(["ignite", o.id])
	if s.has("x_domino"): for a in s.actors: if a.alive and a.team == 1 and a.down > 1. and a.vel.length() > 4.: for o in s.actors: if o.alive and o.team == 1 and o != a and o.boss == null and not s.big(o) and o.t != "j" and o.down <= 0. and o.pos.distance_to(a.pos) < 1.15: s.knock(o, a.vel.normalized() * 11., 2.); o.launch = .3; s.ev.append(["slam", o.pos, a.vel.normalized()])
	# 回音
	for q in s.echo.duplicate():
		q.t -= dt; if q.t > 0.: continue
		s.echo.erase(q); var w: Dictionary = Defs.W[q.w]; s.ev.append(["shot", 0, q.w, q.p, q.a, 0]); for i in mini(w.n, 8): s._bul(s.pl, w, q.w, q.p, q.a + deg_to_rad(s.rng.randf_range(-w.sp, w.sp)), 0)
	for q in s.pets.duplicate(): if q.has("life"): q.life -= dt; if q.life <= 0.: s.pets.erase(q); s.ev.append(["popdog", q.p])
	for e in s.ents.duplicate(): _ent(s, e, dt)
static func turn(s: Sim, b: Sim.Bullet): b.team = 0; b.v = -b.v; b.own = s.pl.id; b.life = 1.5; b.hit = []; s.ev.append(["parry", b.p]); if s.has("riposte"): b.home = 2; b.pi = 2
static func _disc(s: Sim, an: float, life: float): var b := s._bul(s.pl, Defs.W.disc, "disc", s.pl.pos + Vector2.from_angle(an) * .4, an, 0); b.bounce = 6; b.life = life; b.pi = 99
static func _ent(s: Sim, e: Dictionary, dt: float):
	e.t -= dt
	match e.k:
		"decoy":
			if e.t <= 0. or e.hp <= 0: s.ents.erase(e); s.ev.append(["popdog", e.p]); if s.has("decoy_boom") and not e.has("sh"): sb(s, e.p, 2.8)
		"turret":
			if e.t <= 0.: s.ents.erase(e); s.ev.append(["gone2", e.p]); return
			e.cd -= dt; var b: Sim.Actor = null; var bd := 10.
			if e.cd <= .12: for a in s.actors: if a.team == 1 and a.alive and a.t != "j" and a.down <= 0. and a.pos.distance_to(e.p) < bd and s.los(e.p, a.pos): bd = a.pos.distance_to(e.p); b = a
			if b != null:
				e.ang = (b.pos - e.p).angle()
				if e.cd <= 0.: s.ev.append(["dshot", e.p]); e.cd = .34 * (.55 if s.has("turret_fast") else 1.) * (.5 if s.has("x_army") else 1.); var q := s._bul(s.pl, Defs.W.drone, "drone", e.p + Vector2.from_angle(e.ang) * .4, e.ang, 0); if s.has("turret_fire"): q.fx |= 1
		"mine":
			e.arm -= dt; if e.t <= 0.: s.ents.erase(e); return
			if e.arm > 0.: return
			for a in s.actors:
				if a.team == 1 and a.alive and a.t != "j" and a.pos.distance_to(e.p) < a.r + .95:
					s.ents.erase(e); sb(s, e.p, 2.2); if s.has("mine_zap"): s.zap(e.p, 3, 4.5)
					return
# 敌人先去打假人：处理这一个敌人的时候，暂时让他以为玩家站在假人那里
static func enemy(s: Sim, a: Sim.Actor, dt: float):
	var d = null; var bd := 13.; var pd := a.pos.distance_to(s.pl.pos)
	for e in s.ents: if e.k == "decoy" and e.p.distance_to(a.pos) < bd and (e.p.distance_to(a.pos) < pd + 4. or not a.see) and s.los(a.pos, e.p): bd = e.p.distance_to(a.pos); d = e
	if d == null: s._enemy(a, dt); return
	var pp := s.pl.pos; var vv := s.pl.vel; var f := s.field; var fc := s.fcell; s.faking = d; s.pl.pos = d.p; s.pl.vel = Vector2.ZERO; s.field = s.field2; s.fcell = s.fcell2; s._enemy(a, dt); s.field2 = s.field; s.fcell2 = s.fcell; s.field = f; s.fcell = fc; s.pl.pos = pp; s.pl.vel = vv; s.faking = null
# 敌人看不看得见你
static func hidden(s: Sim, a: Sim.Actor, d: float) -> bool: return s.faking == null and (tm(s, "veil") > 0. or (s.has("q_ghost") and tm(s, "still") > .5 and d > 3.6 and not a.see))
# ---------- 扔出去的东西 ----------
static func thrown(s: Sim, it: Sim.Item, dt: float):
	if s.has("thome"):
		var b: Sim.Actor = null; var bd := 7.
		for a in s.actors: if a.team == 1 and a.alive and a.t != "j" and not a.id in it.hits and a.pos.distance_to(it.p) < bd and absf(angle_difference((a.pos - it.p).angle(), it.v.angle())) < 1. and s.los(it.p, a.pos): bd = a.pos.distance_to(it.p); b = a
		if b != null: it.v = it.v.rotated(clampf(angle_difference(it.v.angle(), (b.pos - it.p).angle()), -1., 1.) * minf(1., dt * 11.))
	if s.has("x_post"): s.x.xp = tm(s, "xp") - dt; if s.x.xp <= 0.: s.x.xp = .07; s.zap(it.p, 1, 2.8)
static func threw(s: Sim, it: Sim.Item, a: Sim.Actor):
	if s.has("tzap"): s.zap(a.pos, 2, 3.8)
	if s.has("tsplit"): for i in 6: var b := s._bul(s.pl, Defs.W.needle, "needle", a.pos, TAU * i / 6. + .3, 0); b.hit = [a.id]
	if s.has("tgun") and Defs.W[it.w].k == "gun" and it.ammo <= 0: it.ammo = s.mag(it.w)
	if s.has("tstun") and s.big(a) and a.alive: a.down = 1.8; a.st = "down"
