class_name Bullets extends MultiMeshInstance3D
# 弹幕池：全部用紧凑数组，单个 MultiMesh 一次绘制
const MAX := 1500
# 每种弹形：绘制半宽、绘制半高、判定半径
const SZ := [[0.38, 0.38, 0.15], [0.55, 0.55, 0.27], [0.95, 0.95, 0.58], [0.60, 0.60, 0.13], [0.50, 0.50, 0.22], [0.62, 0.62, 0.24], [0.55, 0.55, 0.20], [0.56, 0.56, 0.22], [0.80, 0.80, 0.46], [0.42, 0.42, 0.2]]
var n := 0
var x := PackedFloat32Array(); var y := PackedFloat32Array()
var vx := PackedFloat32Array(); var vy := PackedFloat32Array()
var an := PackedFloat32Array(); var sp := PackedFloat32Array()
var acc := PackedFloat32Array(); var smax := PackedFloat32Array(); var turn := PackedFloat32Array()
var age := PackedFloat32Array(); var evt := PackedFloat32Array()
var ev := PackedInt32Array(); var shp := PackedInt32Array(); var col := PackedInt32Array()
var fl := PackedInt32Array()  # 1 已擦弹  2 灰化  4 需要逐帧更新速度  8 会反弹
var buf := PackedFloat32Array()
var beams: Array = []
var m: ShaderMaterial
var o := 0
var cr := PackedFloat32Array(); var cg := PackedFloat32Array(); var cb := PackedFloat32Array()

func _init() -> void:
	x.resize(MAX); y.resize(MAX); vx.resize(MAX); vy.resize(MAX); an.resize(MAX); sp.resize(MAX); acc.resize(MAX); smax.resize(MAX); turn.resize(MAX); age.resize(MAX); evt.resize(MAX)
	ev.resize(MAX); shp.resize(MAX); col.resize(MAX); fl.resize(MAX)
	setup(MAX + 80, 20, 0.0)
	for c in G.COLS: cr.append(c.r); cg.append(c.g); cb.append(c.b)

func setup(cap: int, prio: int, yp: float) -> void:
	multimesh = MultiMesh.new(); multimesh.transform_format = MultiMesh.TRANSFORM_2D; multimesh.use_colors = true; multimesh.use_custom_data = true
	var q := QuadMesh.new(); q.size = Vector2(2, 2); multimesh.mesh = q; multimesh.instance_count = cap
	buf.resize(cap * 16)
	m = ShaderMaterial.new(); m.shader = load("res://shaders/bullet.gdshader"); m.render_priority = prio; m.set_shader_parameter("ypos", yp); material_override = m
	custom_aabb = AABB(Vector3(-500, -500, -500), Vector3(1000, 1000, 1000)); cast_shadow = SHADOW_CASTING_SETTING_OFF

func put(px: float, py: float, ax: float, ay: float, bx: float, by: float, c: Color, s: float, ph: float, gr := 0.0, w := 0.0) -> void:
	if o + 16 > buf.size(): return
	buf[o] = ax; buf[o + 1] = bx; buf[o + 2] = 0.0; buf[o + 3] = px; buf[o + 4] = ay; buf[o + 5] = by; buf[o + 6] = 0.0; buf[o + 7] = py
	buf[o + 8] = c.r; buf[o + 9] = c.g; buf[o + 10] = c.b; buf[o + 11] = c.a; buf[o + 12] = s; buf[o + 13] = ph; buf[o + 14] = gr; buf[o + 15] = w
	o += 16

func flush(now: float) -> void:
	multimesh.buffer = buf; multimesh.visible_instance_count = o / 16; m.set_shader_parameter("now", now); o = 0

func add(px: float, py: float, ang: float, speed: float, s := 0, c := 0, op := {}) -> int:
	if n >= MAX: return -1
	var i := n; n += 1
	x[i] = px; y[i] = py; an[i] = ang; sp[i] = speed; vx[i] = cos(ang) * speed; vy[i] = sin(ang) * speed
	shp[i] = s; col[i] = c; age[i] = 0.0; fl[i] = 0; acc[i] = 0.0; turn[i] = 0.0; smax[i] = 99.0; ev[i] = 0; evt[i] = 1e9
	if not op.is_empty():
		acc[i] = op.get("acc", 0.0); turn[i] = op.get("turn", 0.0); smax[i] = op.get("max", 99.0); ev[i] = op.get("ev", 0); evt[i] = op.get("evt", 1e9)
		if acc[i] != 0.0 or turn[i] != 0.0: fl[i] |= 4
		if op.has("bounce"): fl[i] |= 8
	return i

func kill(i: int) -> void:
	n -= 1
	if i == n: return
	x[i] = x[n]; y[i] = y[n]; vx[i] = vx[n]; vy[i] = vy[n]; an[i] = an[n]; sp[i] = sp[n]; acc[i] = acc[n]; smax[i] = smax[n]; turn[i] = turn[n]
	age[i] = age[n]; evt[i] = evt[n]; ev[i] = ev[n]; shp[i] = shp[n]; col[i] = col[n]; fl[i] = fl[n]

func beam(px: float, py: float, ang: float, length: float, w: float, warn: float, live: float, c := 0, op := {}) -> Dictionary:
	var b := {"x": px, "y": py, "a": ang, "l": length, "w": w, "warn": warn, "live": live, "t": 0.0, "c": c, "va": op.get("va", 0.0), "src": op.get("src", null), "ox": op.get("ox", 0.0), "oy": op.get("oy", 0.0), "off": false, "vx": op.get("vx", 0.0), "vy": op.get("vy", 0.0)}
	beams.append(b); return b

# 更新全部子弹；返回 0 无事，1 命中玩家
func step(dt: float, g) -> int:
	var hit := 0
	var px: float = g.pos.x; var py: float = g.pos.y; var pr: float = g.hit_r; var gr: float = g.graze_r
	var alive: bool = g.alive and g.dead_t <= 0.0; var dead: bool = g.dead_t > 0.0; var DR2: float = g.dead_R * g.dead_R
	var gz := 0
	for i in range(n - 1, -1, -1):
		var f := fl[i]; var a: float = age[i] + dt; age[i] = a
		var s := shp[i]
		if f & 2: # 灰化后慢慢漂
			x[i] += vx[i] * dt * 0.12; y[i] += vy[i] * dt * 0.12
		else:
			if f & 4:
				var q := minf(sp[i] + acc[i] * dt, smax[i])
				if q < 0.0 and ev[i] == 0: q = 0.0
				sp[i] = q; an[i] += turn[i] * dt; vx[i] = cos(an[i]) * q; vy[i] = sin(an[i]) * q
			if a > evt[i]: g.bullet_event(i); f = fl[i]
			x[i] += vx[i] * dt; y[i] += vy[i] * dt
		var bx := x[i]; var by := y[i]
		if bx < -15.5 or bx > 15.5 or by < -12.0 or by > 10.5 or a > 22.0:
			kill(i); continue
		if f & 8 and absf(bx) > 10.8 and bx * vx[i] > 0.0:
			vx[i] = -vx[i]; an[i] = PI - an[i]; fl[i] = f & ~8
		var dx := bx - px; var dy := by - py; var d2 := dx * dx + dy * dy
		var z: Array = SZ[s]; var hr: float = z[2]
		if dead:
			if f & 2 == 0 and d2 < DR2: fl[i] = f | 2; f |= 2
		elif alive and f & 2 == 0 and d2 < 9.0:
			var k := pr + hr
			if d2 < k * k:
				if g.inv <= 0.0: hit = 1
			elif f & 1 == 0:
				k = gr + hr
				if d2 < k * k: fl[i] = f | 1; gz += 1; g.graze(bx, by)
		# 写入绘制缓冲
		var w: float = z[0]; var h: float = z[1]; var pop := 1.0 + maxf(0.0, 0.18 - a) * 5.0; w *= pop; h *= pop
		var c := col[i]; var ca := 1.0; var sa := 0.0
		if s == 3 or s == 5 or s == 6: ca = cos(an[i]); sa = sin(an[i])
		buf[o] = ca * w; buf[o + 1] = -sa * h; buf[o + 3] = bx; buf[o + 4] = sa * w; buf[o + 5] = ca * h; buf[o + 7] = by
		buf[o + 8] = cr[c]; buf[o + 9] = cg[c]; buf[o + 10] = cb[c]; buf[o + 11] = 1.0; buf[o + 12] = s; buf[o + 13] = a; buf[o + 14] = 1.0 if f & 2 else 0.0; buf[o + 15] = 0.0
		o += 16
	for i in range(beams.size() - 1, -1, -1):
		var b: Dictionary = beams[i]; b.t += dt; b.a += b.va * dt * (1.0 if b.t > b.warn else 0.0); b.x += b.vx * dt; b.y += b.vy * dt
		if b.src != null:
			if not is_instance_valid(b.src) or b.src.gone: b.off = true
			else: b.x = b.src.pos.x + b.ox; b.y = b.src.pos.y + b.oy
		if b.off or b.t > b.warn + b.live: beams.remove_at(i); continue
		var live: bool = b.t > b.warn; var ph := 1.0
		if live: ph = minf(1.0, minf((b.t - b.warn) / 0.12, (b.warn + b.live - b.t) / 0.15))
		else: ph = b.t / b.warn
		var ca := cos(b.a); var sa := sin(b.a); var L: float = b.l; var W: float = b.w * (1.0 if live else 0.55)
		put(b.x + ca * L * 0.5, b.y + sa * L * 0.5, ca * L * 0.5, sa * L * 0.5, -sa * W, ca * W, G.COLS[b.c], 21.0 if live else 20.0, ph, 0.0, L)
		if live and alive and ph > 0.7:
			var rx: float = px - b.x; var ry: float = py - b.y; var u: float = rx * ca + ry * sa; var v := absf(-rx * sa + ry * ca)
			if u > -0.1 and u < L:
				if v < b.w * 0.55 + pr and g.inv <= 0.0: hit = 1
				elif v < b.w * 0.7 + gr and fmod(b.t, 0.12) < dt: g.graze(px, py)
	return hit

func clear_all() -> void: n = 0; beams.clear()
