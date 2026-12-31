class_name Foe extends Node3D
# 模型, 宽度, 血量, 判定半径, 分数, 废铁, 大型
const K := {
	"cone": ["e_cone", 1.15, 3.0, 0.62, 100, 1, false], "barrel": ["e_barrel", 1.2, 9.0, 0.7, 150, 1, false], "tire": ["e_tire", 1.2, 5.0, 0.65, 120, 1, false],
	"clamp": ["e_clamp", 1.5, 7.0, 0.7, 180, 1, false], "camera": ["e_camera", 1.9, 16.0, 0.8, 350, 3, false], "meter": ["e_meter", 1.3, 20.0, 0.75, 400, 4, false],
	"signal": ["e_signal", 1.4, 30.0, 0.95, 500, 4, false], "police": ["e_police", 2.2, 15.0, 0.95, 300, 2, false], "heli": ["e_heli", 2.9, 46.0, 1.1, 700, 6, false],
	"medic": ["e_medic", 2.1, 34.0, 1.0, 800, 6, false], "tow": ["e_tow", 2.5, 40.0, 1.15, 600, 5, false], "dozer": ["e_dozer", 3.0, 95.0, 1.4, 1200, 9, true],
	"dump": ["e_dump", 3.2, 170.0, 1.5, 2000, 14, true], "bus": ["e_bus", 3.6, 210.0, 1.45, 2500, 16, true], "missile": ["missile", 1.1, 2.0, 0.45, 80, 0, false],
}
var g
var kind := ""
var pos := Vector2.ZERO
var pv := Vector2.ZERO
var hp := 1.0
var mhp := 1.0
var r := 1.0
var t := 0.0
var score := 100
var scrap := 1
var big := false
var gone := false
var boss := false
var mv := {}
var mi: MeshInstance3D
var ma: ShaderMaterial
var fl := 0.0
var off := 0
var frz := 0.0
var gas := 0.0
var armor := 1.0
var ph := 0
var ang := 0.0
var elite := false
var pal := 0
var bank := 0.0
var sc := 1.0
var born := 0
var lamp := 0.0

func setup(game, k: String, p: Vector2, m := {}) -> Foe:
	g = game; kind = k; pos = p; mv = m; var d: Array = K[k]
	mi = G.model(d[0], true); ma = mi.material_override; add_child(mi)
	var bb: Vector3 = mi.mesh.get_aabb().size; sc = float(d[1]) / maxf(0.01, maxf(bb.x, bb.z * 0.75)); mi.scale = Vector3.ONE * sc
	if k == "missile": mi.rotation.y = 0
	hp = d[2] * g.hp_k; r = d[3]; score = d[4]; scrap = d[5]; big = d[6]
	if m.get("elite", false): elite = true; hp *= 2.2; mi.scale *= 1.22; r *= 1.2; scrap *= 2; score *= 3
	mhp = hp; off = m.get("off", g.rng.randi() % 16); pal = g.pal; born = g.tick
	ang = g.rng.randf() * TAU
	position = Vector3(pos.x, 0, pos.y); return self

func upd(dt: float) -> void:
	if frz > 0.0: frz -= dt; ma.set_shader_parameter("grey", 0.8 if frz > 0.0 else 0.0); fl = maxf(0.0, fl - dt * 6.0); ma.set_shader_parameter("flash", fl); return
	t += dt; var o := pos
	match mv.get("t", "dive"):
		"dive":
			pos.y += float(mv.get("vy", 3.5)) * dt; pos.x = float(mv.get("x0", pos.x)) + sin(t * float(mv.get("w", 1.6)) + float(mv.get("p", 0.0))) * float(mv.get("amp", 0.0))
			if pos.y > 10.5: gone = true
		"hover":
			var st: float = mv.get("stay", 7.0); var tg := Vector2(mv.x, mv.y)
			if t < st: tg += Vector2(sin(t * 0.9 + ang) * 0.9, sin(t * 1.4 + ang) * 0.35); pos += (tg - pos) * (1.0 - exp(-2.6 * dt))
			else: pos.y -= (t - st) * 7.0 * dt; pos.x += signf(pos.x + 0.01) * (t - st) * 2.0 * dt
			if t > st and pos.y < -11.0: gone = true
		"cross":
			pos.x += float(mv.vx) * dt; pos.y += sin(t * 1.3) * 0.25 * dt
			if absf(pos.x) > 15.5 and t > 1.5 and pos.x * float(mv.vx) > 0.0: gone = true
		"path":
			var pts: Array = mv.pts; var u: float = t / float(mv.dur) * (pts.size() - 1); var i := int(u)
			if i >= pts.size() - 1: gone = true
			else:
				var f := u - i; var a: Vector2 = pts[maxi(i - 1, 0)]; var b: Vector2 = pts[i]; var c: Vector2 = pts[i + 1]; var d: Vector2 = pts[mini(i + 2, pts.size() - 1)]
				pos = b.cubic_interpolate(c, a, d, f)
		"home":
			var tg: Vector2 = g.target(pos); var w := (tg - pos).angle(); var ca: float = mv.get("a", PI / 2)
			if t < float(mv.get("lock", 2.4)): ca = rotate_toward(ca, w, float(mv.get("turn", 1.9)) * dt)
			mv.a = ca; pos += Vector2.from_angle(ca) * float(mv.get("v", 6.0)) * dt
			if t > 1.0 and (absf(pos.x) > 13.0 or absf(pos.y) > 11.0): gone = true
	pv = (pos - o) / maxf(dt, 0.0001)
	position = Vector3(pos.x, 0, pos.y)
	bank = lerpf(bank, clampf(-pv.x * 0.07, -0.6, 0.6), 1.0 - exp(-8.0 * dt))
	fl = maxf(0.0, fl - dt * 7.0); ma.set_shader_parameter("flash", fl)
	match kind:
		"cone", "barrel": mi.rotation = Vector3(0.35 + sin(t * 4.0) * 0.15, t * 2.4, bank)
		"tire": mi.rotation = Vector3(t * 9.0, 0, 0.3)
		"missile": mi.rotation = Vector3(0, PI / 2 - float(mv.get("a", PI / 2)), 0)
		"clamp": mi.rotation = Vector3(0.6, PI / 2 - float(mv.get("a", PI / 2)), sin(t * 12.0) * 0.3)
		"bus": mi.rotation = Vector3(0, PI / 2 * signf(float(mv.get("vx", 1.0))), 0) if mv.t == "cross" else Vector3(0.12, 0, bank)
		"meter": mi.rotation = Vector3(-0.5, sin(t * 2.0) * 0.4, 0); mi.scale = Vector3.ONE * sc * (1.0 + 0.10 * maxf(0.0, sin(g.beat * TAU)) * minf(1.0, t / 4.0))
		"signal": mi.rotation = Vector3(-0.75, 0, bank)
		"camera": mi.rotation = Vector3(0.1, lerp_angle(mi.rotation.y, PI / 2 - (g.target(pos) - pos).angle(), 0.12), 0)
		"heli": mi.rotation = Vector3(0.12, sin(t) * 0.3, bank)
		_: mi.rotation = Vector3(0.10 + sin(t * 3.0 + ang) * 0.04, 0, bank)

func aim() -> float: return (g.target(pos) - pos).angle()

func on_screen() -> bool: return absf(pos.x) < 11.6 and pos.y > -8.6 and pos.y < 6.5

# 每个十六分音符调用一次，让敌人的开火踩在节拍上
func beat16(k: int) -> void:
	if frz > 0.0 or t < 0.5 or not on_screen(): return
	var q := (k + off) % 16; var c: int = pal; var c2: int = g.pal2; var rk: float = g.rank; var dead: bool = g.dead_t > 0.0
	match kind:
		"cone":
			if q == 0 and not dead and (rk >= 0.9 or (k + off) % 32 == 0): g.fan(pos, aim(), 1 + int(rk > 0.9) * 2, 0.5, 3.3, 0, c)
		"police":
			if q < 3 + int(rk > 2.0) and not dead:
				if q == 0: ang = aim()
				g.fan(pos + Vector2(0, 0.8), ang, 3 + int(rk > 1.5) * 2, 0.55, 4.6 + q * 0.45, 3, c)
				if elite: g.ring(pos, 14, 3.0 + q * 0.4, 1, c2, ang)
		"tow":
			if q == 0 or q == 6:
				var m := 9 + int(rk) * 2 + (4 if elite else 0); var a := aim() if not dead else PI / 2
				g.fan(pos + Vector2(0, 0.8), a, m, 1.7 if q == 0 else 1.2, 3.8, 1, c2)
		"signal":
			var z := (k - born) % 40
			armor = 2.2 if z < 22 else 1.0
			if z == 0: ph = 0; lamp = 1.0
			elif z == 22: ph = 1
			elif z == 28:
				ph = 2; g.ring(pos, 20 + int(rk * 3), 3.3, 1, 0 if c == 5 else c, ang); g.ring(pos, 20 + int(rk * 3), 4.5, 0, c2, ang + 0.2); ang += 0.17; G.sfx("ebul", -8)
			elif z == 34 and rk > 2.5: g.ring(pos, 18, 3.6, 1, c, ang)
		"camera":
			if (k + off) % 32 == 0 and not dead:
				var a := aim(); g.bul.beam(pos.x, pos.y, a, 24.0, 0.42, 0.75, 0.32, 1, {"src": self}); G.sfx("shutter", -6)
				if elite: g.bul.beam(pos.x, pos.y, a + 0.4, 24.0, 0.42, 0.75, 0.32, 1, {"src": self}); g.bul.beam(pos.x, pos.y, a - 0.4, 24.0, 0.42, 0.75, 0.32, 1, {"src": self})
		"heli":
			if k % 2 == 0 and (k + off) % 32 < 22:
				ang += 0.23; g.ring(pos, 3 + int(rk > 1.5), 3.6, 0, c, ang)
				if rk > 1.6 or elite: g.shot(pos, -ang * 0.8, 3.1, 0, c2)
		"meter":
			var z := k - born
			if z % 4 == 0: G.sfx("tick", -4, 1.0 + z * 0.012); fl = 0.5
			if z >= 36: g.ring(pos, 20 + int(rk * 3), 3.4, 4, 2); g.ring(pos, 20 + int(rk * 3), 5.0, 0, c, 0.15); g.fx.boom(pos.x, pos.y, 1.2, G.COLS[2]); G.sfx("buzzer", -4); gone = true
		"medic":
			if q % 8 == 0: g.heal_near(self)
			if q == 0: g.ring(pos, 10 + int(rk) * 2, 3.0, 0, 4, ang + k)
		"dozer":
			if q == 0: g.fan(pos + Vector2(0, 1.4), PI / 2, 5, 1.8, 2.7, 2, c)
			if q == 8 and not dead: g.fan(pos + Vector2(0, 1.4), aim(), 9 + int(rk), 1.4, 4.2, 0, c2)
			if elite and q == 4: g.fan(pos + Vector2(0, 1.4), PI / 2, 8, 2.2, 3.4, 0, c2)
		"dump":
			if q == 0: for s in [-1, 1]: g.bul.add(pos.x + s, pos.y + 0.6, PI / 2 + s * g.rng.randf_range(0.3, 0.75), 3.6, 8, 5 if c != 5 else 3, {"bounce": 1})
			if q == 8: g.ring(pos, 22 + int(rk * 2), 3.2, 1, c, g.rng.randf())
			if q in [4, 6, 12, 14] and not dead: g.shot(pos + Vector2(0, 1), aim(), 5.2, 3, c2)
		"bus":
			if q % 8 == 0:
				var gap: int = g.rng.randi() % 12
				for j in 14: if absi(j - gap) > 1: g.shot(pos + Vector2((j - 6.5) * 0.32, 0.8), PI / 2 + (j - 6.5) * 0.12, 3.4, 1, c)
			if q == 4 and not dead: g.fan(pos, aim(), 5, 0.6, 4.8, 3, c2)

func hurt(d: float) -> void:
	hp -= d * armor; fl = maxf(fl, 0.75)
var done := true
func is_inv() -> bool: return false
