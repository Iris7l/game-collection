class_name World extends Node3D
## 模拟世界：刚体、伤害、承重、火、爆炸、风、水、弹丸、小人。
signal chunk_broken(c: Chunk)
signal figure_down(f)
signal big_impact(p: Vector3, k: float)
var fx: Fx
var stage
var bodies: Array[Assembly] = []
var figures: Array = []
var bolts: Array = []
var burning: Array[Chunk] = []
var machine = null
var time := 0.0
var running := false
var wind := Vector3.ZERO
var gust := 0.0
var water_y := -1e9
var gravity := Db.G
var _dq: Array = []
var _t_fire := 0.0; var _t_stress := 0.0; var _t_tur := 0.0
var _vis := {}
var stats := {broken = 0, coins = 0, shots = 0, falls = 0, biggest = 0}
var god := false
var lamps := []
var max_dyn := 260
var _snd := {}
const HID := Transform3D(Basis(Vector3.ZERO, Vector3.ZERO, Vector3.ZERO), Vector3.ZERO)

func _ready() -> void:
	fx = Fx.new(); add_child(fx)
	if OS.has_feature("web"): max_dyn = 130

# ---------- 实例化绘制 ----------
func vis_alloc(m: String) -> int:
	if not _vis.has(m):
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true
		mm.mesh = Db.meshes.get(m, Db.meshes.wood); mm.instance_count = 32
		for i in 32: mm.set_instance_transform(i, HID); mm.set_instance_color(i, Color.WHITE); mm.set_instance_custom_data(i, Color(0, 0, 0, .5))
		var n := MultiMeshInstance3D.new(); n.multimesh = mm; n.custom_aabb = AABB(Vector3(-80,-20,-80), Vector3(160,90,160)); add_child(n)
		_vis[m] = {mm = mm, free = range(31, -1, -1), node = n}
	var v = _vis[m]
	if v.free.is_empty():
		var b: PackedFloat32Array = v.mm.buffer; var c: int = v.mm.instance_count; b.resize(b.size() * 2)
		v.mm.instance_count = c * 2; if b.size() == c * 40: v.mm.buffer = b
		for i in range(c, c * 2): v.mm.set_instance_transform(i, HID); v.mm.set_instance_color(i, Color.WHITE)
		v.mm.set_meta("n", c * 2); v.free = range(c * 2 - 1, c - 1, -1)
	return v.free.pop_back()
func vis_free(m: String, i: int) -> void:
	_vis[m].mm.set_instance_transform(i, HID); _vis[m].free.append(i)
func vis_set(c: Chunk, gt: Transform3D) -> void:
	var g := gt * c.lx
	for v in c.vis: _vis[v[0]].mm.set_instance_transform(v[1], g * v[2])
func vis_tint(c: Chunk) -> void:
	var d := Color(c.char_, 0.6 if c.burning else 0.0, clampf(1 - c.hp / c.hp_max, 0, 1), c.seed_)
	for v in c.vis: _vis[v[0]].mm.set_instance_custom_data(v[1], d)
func add_vis(c: Chunk, mesh: String, xf := Transform3D.IDENTITY) -> void:
	c.vis.append([mesh, vis_alloc(mesh), xf])

# ---------- 生成 ----------
func make_chunk(id: String, xf: Transform3D, vis := true) -> Chunk:
	var d: Dictionary = Db.blocks[id]; var c := Chunk.new()
	c.id = id; c.lx = xf; c.mat = Db.MATS[d.mat]; c.mass = d.mass; c.hp = d.hp * ({stone = .62, wood = .8}.get(d.mat, 1.0) if d.hp < 1e6 else 1.0); c.hp_max = c.hp; c.hit = d.get("hit", 1.0); c.boom = d.get("boom", 0.0)
	c.buoy = d.get("buoy", c.mat.buoy) * c.mass / (0.6 if d.mat == "wood" else 1.0) if not d.has("buoy") else d.buoy
	var s := Db.block_shape(id); c.shapes = [[s[0], Transform3D(Basis.IDENTITY, s[1])]]
	if vis: add_vis(c, d.get("mesh", id)); vis_tint(c)
	return c

func add_body(b: Assembly) -> void:
	bodies.append(b); add_child(b)
	b.gravity_scale = gravity / Db.G
	for c in b.chunks: vis_set(c, b.global_transform)

func spawn_single(id: String, xf: Transform3D, vel := Vector3.ZERO, team := "world") -> Assembly:
	var c := make_chunk(id, Transform3D.IDENTITY); var b := Assembly.new(); b.born = time; b.setup(self, [c], team, false, xf); add_body(b); b.linear_velocity = vel; return b

func drop_body(b: Assembly) -> void:
	for c in b.chunks:
		for v in c.vis: vis_free(v[0], v[1])
		c.vis.clear(); c.alive = false
	b.chunks.clear(); bodies.erase(b); b.queue_free()

func kill_chunk(c: Chunk) -> void:
	c.alive = false
	for v in c.vis: vis_free(v[0], v[1])
	c.vis.clear(); burning.erase(c)

# ---------- 伤害 ----------
func contact(a: Chunk, b: Chunk, o: Object, imp: float, p: Vector3, n: Vector3, rel: float) -> void:
	if not running or a == null or a.body == null: return
	rel = maxf(rel, absf((a.body.pv - (b.body.pv if b and b.body and not b.body.freeze else Vector3.ZERO)).dot(n))) ## 求解器给出的是碰撞后的速度，用碰前速度才准
	if o is Figure:
		if rel > 2.2 and imp > 1.2: o.hurt(imp * a.hit * 1.2, a.body.linear_velocity, a.body.team == "machine" or a.last_hit_by_player)
		return
	if a.boom > 0 and rel > 4.5 and imp > 5: hurt(a, 99, p, Vector3.ZERO, a.body.team == "machine" or a.last_hit_by_player)
	if b and b.boom > 0 and rel > 6.0 and imp > 9: hurt(b, 99, p, Vector3.ZERO, true)
	if a.body.name_ == "shot" and b: imp = maxf(imp, a.body.mass * rel * .9) ## 打在松动的砖上，也按炮弹动量算
	elif b and b.body and not b.body.freeze and a.body.team == "machine" and rel > 3.0: imp = maxf(imp, minf(a.body.mass, 16.0) * rel * .45)
	if rel < 1.2: return
	var k := clampf((rel - 1.0) / 2.5, 0.15, 1.0)
	var by := a.body.team == "machine" or a.last_hit_by_player
	if imp * k > a.mat.tol:
		var arm := 1.0 if b == null else maxf(1.0, b.hit)
		if a.body.team == "world" and a.body.chunks.size() > 6 and rel > 3.0: ## 大块坠地：震碎落点
			arm *= 3.0
			for l in a.links: _dq.append([l, minf(60, imp * .5) * k, p, -n, true])
		_dq.append([a, (imp - a.mat.tol) * k * arm / maxf(1.0, a.hit), p, -n, by])
	if b and b.body and (b.body.freeze or a.body.name_ == "shot" or a.body.team == "machine") and imp * k > b.mat.tol:
		_dq.append([b, (imp * maxf(1.0, a.hit) - b.mat.tol) * k * (1.5 if by else 1.0), p, n, by, a.body])
	if b and b.body and a.body.name_ == "shot" and rel > 9: ## 炮弹震裂四周
		for l in b.links: _dq.append([l, 10.5 * maxf(a.hit, .5), p, n, by])
	if imp > 6 and rel > 2.0: hit_sound(a.mat.snd if b == null else (b.mat.snd if randf() < .6 else a.mat.snd), p, imp)
	if imp > 55: big_impact.emit(p, imp)

func hit_sound(kind: String, p: Vector3, imp: float) -> void:
	if _snd.get(kind, 0.0) > time: return
	_snd[kind] = time + .045
	var k := clampf(imp / 60.0, .1, 1.0)
	Sfx.at({wood = ["wood_hit1", "wood_hit2"].pick_random(), stone = "stone_hit", metal = "metal_hit"}[kind], p, linear_to_db(k) - 2, randf_range(.85, 1.2) - k * .15)

func hurt(c: Chunk, dmg: float, p: Vector3, dir := Vector3.ZERO, by := false) -> void: _dq.append([c, dmg, p, dir, by])

func _flush() -> void:
	if _dq.is_empty(): return
	var q := _dq; _dq = []; var touched := {}; var dead := []; var thru := {}
	for e in q:
		var c: Chunk = e[0]
		if not c.alive or c.body == null: continue
		if god and c.body.team == "machine": continue
		if c.part and c.part.has_method("armor"): e[1] *= c.part.armor()
		c.hp -= e[1]; c.last_hit_by_player = c.last_hit_by_player or e[4]
		if c.hp > 0:
			vis_tint(c)
			if e.size() > 5: thru[e[5]] = 0.0
			continue
		if e.size() > 5 and is_instance_valid(e[5]) and not (thru.get(e[5], 1.0) == 0.0): thru[e[5]] = minf(thru.get(e[5], 1.0), clampf(1.0 - (e[1] + c.hp) / maxf(e[1], .1) * .55, .25, .93))
		var over: float = -c.hp
		if not touched.has(c): touched[c] = true; dead.append([c, over, e[2], e[3]])
		# 余力向相连的块传递，形成成片碎裂
		if over > 4:
			for l in c.links:
				if not l.alive or touched.has(l): continue
				l.hp -= over * .36
				if l.hp <= 0: touched[l] = true; dead.append([l, 0.0, e[2], e[3]])
				if over > 90 and c.body.team == "world": ## 重击：再向外传一圈
					for l2 in l.links:
						if not l2.alive or touched.has(l2) or l2 == c: continue
						l2.hp -= minf(over, 260) * .1
						if l2.hp <= 0: touched[l2] = true; dead.append([l2, 0.0, e[2], e[3]])
			for l in c.links: if l.alive: vis_tint(l)
	if dead.is_empty(): return
	for x in thru:
		if thru[x] > 0 and is_instance_valid(x): _carry(x, thru[x])
	var aff := {}; var loud := 0.0; var lp := Vector3.ZERO; var snd := ""
	for d in dead:
		var c: Chunk = d[0]
		if not c.alive: continue
		var p := c.pos(); var b := c.body; stats.broken += 1; loud += c.mass; lp = p; snd = c.mat.snd
		chunk_broken.emit(c)
		if c.boom > 0: explode.call_deferred(p, 3.4 * c.boom, 105.0 * c.boom, c.last_hit_by_player)
		fx.debris(p, 3, c.mat.col, .22 if snd != "metal" else .13, 3.5)
		fx.puff(p, 2, .8, Color(.86,.82,.74,.5) if snd == "stone" else Color(.8,.66,.48,.4))
		_cut(c); aff[b] = true
		var crush: bool = d[1] > c.hp_max * .9 or c.boom > 0 or b.chunks.size() == 1
		if crush:
			b.remove_chunks([c]); fx.debris(p, 5, c.mat.col, .26, 4.5); kill_chunk(c)
		else:
			c.hp = c.hp_max * .55; vis_tint(c)
	for b in aff: resplit(b)
	if loud > 0:
		var k := clampf(loud / 8.0, .25, 1.0)
		if _snd.get("brk", 0.0) < time:
			_snd.brk = time + .06
			Sfx.at({wood = "wood_break%d" % randi_range(1, 3), stone = "stone_break%d" % randi_range(1, 2), metal = "metal_hit"}[snd], lp, linear_to_db(k), randf_range(.88, 1.15))
		if loud > 9: big_impact.emit(lp, loud * 8)

## 击穿：撞碎之后保留余速，而不是被还没碎的墙刹停
func _carry(x: Assembly, k: float) -> void:
	var L: Array = [x]
	if x.team == "machine": L = bodies.filter(func(b): return b.team == "machine" and b.collision_layer == Db.L.MACHINE)
	for b in L: b.linear_velocity = b.linear_velocity.lerp(b.pv, k); b.angular_velocity = b.angular_velocity.lerp(b.pw, k * .8)

func _cut(c: Chunk) -> void:
	for l in c.links: l.links.erase(c)
	c.links.clear(); c.anchored = false

func resplit(b: Assembly) -> void:
	if not is_instance_valid(b) or b.is_queued_for_deletion(): return
	if b.chunks.is_empty(): drop_body(b); return
	var made := b.split()
	b.dirty_stress = b.fixed
	for m in made:
		if m.chunks.size() > 6: stats.biggest = maxi(stats.biggest, m.chunks.size()); stats.falls += 1; Sfx.at("rubble", m.global_position + m.center_of_mass, -4, randf_range(.8, 1.1)); big_impact.emit(m.to_global(m.center_of_mass), m.mass * 3)
	if machine: machine.on_split(b, made)
	for m in made: for c in m.chunks: vis_set(c, m.global_transform)

func explode(p: Vector3, r: float, power: float, by := true) -> void:
	fx.boom(p, r * .55); Sfx.at("explosion", p, 2, randf_range(.9, 1.15)); big_impact.emit(p, power * 1.6)
	if not is_inside_tree(): return
	var q := PhysicsShapeQueryParameters3D.new(); q.shape = Db.sphere(r); q.transform.origin = p; q.collision_mask = Db.L.WORLD | Db.L.MACHINE | Db.L.FIGURE
	var hitb := {}
	for h in get_world_3d().direct_space_state.intersect_shape(q, 160):
		var o = h.collider
		if o is Figure:
			var d: Vector3 = o.global_position + Vector3.UP * .6 - p; o.hurt(power * (1 - d.length() / (r + 1)), d.normalized() * 9 + Vector3.UP * 5, by); continue
		if not o is Assembly: continue
		var c: Chunk = o.chunk_at(h.shape)
		if c == null: continue
		var d := c.pos() - p; var f := clampf(1.15 - d.length() / r, 0, 1); 
		if c.boom > 0 and f > .1: hurt(c, 99, p, d, by)
		hurt(c, power * f * (.45 if c.mat == Db.MATS.metal else 1.0), p, d.normalized(), by)
		if c.mat.flam > 0 and f > .45: ignite(c, .8)
		hitb[o] = true
	_flush()
	for b in bodies:
		if b.freeze: continue
		var d := b.to_global(b.center_of_mass) - p; var L := d.length()
		if L < r * 1.7: b.sleeping = false; b.apply_impulse((d / maxf(L, .3) + Vector3.UP * .5) * minf(power * .28, b.mass * 11.0) * (1 - L / (r * 1.7)), Vector3(randf()-.5, randf()-.5, randf()-.5) * .4)

# ---------- 火 ----------
func ignite(c: Chunk, h: float) -> void:
	if not c.alive or c.body == null: return
	if c.id == "brazier" and not c.lit:
		light_up(c); Sfx.at("ding", c.pos(), -2); fx.sparks(c.pos() + Vector3.UP * .5, 16); return
	if c.mat.flam <= 0 and c.boom <= 0: return
	if c.pos().y < water_y: return
	c.heat += h * maxf(c.mat.flam, .8)
	if c.heat >= 1.0 and not c.burning:
		c.burning = true; c.fuel = randf_range(5.0, 8.0) + c.mass; burning.append(c); vis_tint(c)
		if burning.size() < 40: Sfx.at("wood_hit2", c.pos(), -14, .6)

func light_up(c: Chunk) -> void: ## 火盆点亮
	c.lit = true; var o := OmniLight3D.new(); o.light_color = Color("#ffab52"); o.light_energy = 9.0; o.omni_range = 12; o.position = c.pos() + Vector3.UP * 1.1; add_child(o); lamps.append([o, c])
func douse(c: Chunk) -> void:
	c.burning = false; c.heat = 0; burning.erase(c); vis_tint(c); fx.puff(c.pos(), 2, .6, Color(.95,.95,.95,.5), 1.4)

func _fire_tick(dt: float) -> void:
	var sp := get_world_3d().direct_space_state; var q := PhysicsShapeQueryParameters3D.new(); q.shape = Db.sphere(.95); q.collision_mask = Db.L.WORLD | Db.L.MACHINE | Db.L.FIGURE
	for c in burning.duplicate():
		if not c.alive or c.body == null: burning.erase(c); continue
		var p: Vector3 = c.pos()
		if p.y < water_y: douse(c); continue
		c.fuel -= dt; c.char_ = minf(1, c.char_ + dt * .2); c.hp -= dt * c.hp_max * .11; vis_tint(c)
		if c.boom > 0: hurt(c, 99, p, Vector3.ZERO, c.last_hit_by_player); continue
		if randf() < .5:
			q.transform.origin = p + Vector3.UP * .35 + wind * .06
			for h in sp.intersect_shape(q, 10):
				if h.collider is Figure: h.collider.scorch()
				elif h.collider is Assembly:
					var o: Chunk = h.collider.chunk_at(h.shape)
					if o and o != c and not o.burning: ignite(o, dt * 1.3)
		if c.hp <= 0 or c.fuel <= 0: hurt(c, 999, p, Vector3.ZERO, true)

# ---------- 承重：从地基向上找支撑，超重或悬空过远即断 ----------
func _stress(b: Assembly) -> void:
	var cost := {}; var buckets := [[], [], [], [], [], [], []]; var order: Array[Chunk] = []
	for c in b.chunks: if c.anchored: cost[c] = 0; buckets[0].append(c)
	var done := {}
	for k in 7:
		var i := 0
		while i < buckets[k].size():
			var c: Chunk = buckets[k][i]; i += 1
			if done.has(c): continue
			done[c] = true; order.append(c)
			for l in c.links:
				if done.has(l): continue
				var dy := l.lx.origin.y - c.lx.origin.y
				var nk: int = k if dy > .4 else (k + 2 if dy < -.4 else k + 1)
				if nk > l.mat.span or nk > 6: continue
				if nk < cost.get(l, 99): cost[l] = nk; buckets[nk].append(l)
	if _overturn(b): resplit(b); return
	var fall := []
	for c in b.chunks: if not done.has(c): fall.append(c)
	if fall.is_empty():
		var load := {}; var idx := {}
		for i in order.size(): idx[order[i]] = i; load[order[i]] = order[i].mass
		for i in range(order.size() - 1, -1, -1):
			var c := order[i]
			if c.anchored: continue
			var sup := []; var best := 99
			for l in c.links:
				if not idx.has(l) or idx[l] > i: continue
				var dy: float = c.lx.origin.y - l.lx.origin.y; var w := 0 if dy > .4 else (2 if dy < -.4 else 1)
				if w < best: best = w; sup = [l]
				elif w == best: sup.append(l)
			for s in sup: load[s] += load[c] / sup.size()
		var worst: Chunk = null; var wr := 1.0
		for c in order:
			var r: float = load[c] / (c.mat.load * (.35 + .65 * c.hp / c.hp_max))
			if r > wr: wr = r; worst = c
		if worst: fall.append(worst); fx.puff(worst.pos(), 3, 1.0)
		else: b.dirty_stress = false; return
	for c in fall.slice(0, 60):
		if c in b.chunks and (c.links.any(func(l): return done.has(l)) or fall.size() == 1):
			if fall.size() == 1: _cut(c)
			else:
				for l in c.links.duplicate(): if done.has(l): l.links.erase(c); c.links.erase(l)
	resplit(b)

## 倾覆：某一层以上的重心落到支撑面之外，就从这一层断开
func _overturn(b: Assembly) -> bool:
	var lv := {}; var hi := 0
	for c in b.chunks:
		var y := maxi(0, roundi(c.lx.origin.y)); if not lv.has(y): lv[y] = []
		lv[y].append(c); hi = maxi(hi, y)
	if hi < 2: return false
	var m := 0.0; var cm := Vector3.ZERO; var bad := -1
	for y in range(hi, -1, -1):
		var x0 := 1e9; var x1 := -1e9; var z0 := 1e9; var z1 := -1e9; var n := 0
		for c in lv.get(y, []):
			m += c.mass; cm += c.lx.origin * c.mass
			var sup: bool = c.anchored
			if y > 0: for l in c.links: if l.lx.origin.y < c.lx.origin.y - .4: sup = true
			if sup: n += 1; x0 = minf(x0, c.lx.origin.x - .5); x1 = maxf(x1, c.lx.origin.x + .5); z0 = minf(z0, c.lx.origin.z - .5); z1 = maxf(z1, c.lx.origin.z + .5)
		var q := cm / maxf(m, .01)
		var mx := minf(.6, (x1 - x0) * .275); var mz := minf(.6, (z1 - z0) * .275)
		if n > 0 and hi - y >= 2 and (q.x < x0 + mx or q.x > x1 - mx or q.z < z0 + mz or q.z > z1 - mz): bad = y; break
	if bad < 0: return false
	for c in lv.get(bad, []):
		c.anchored = false
		for l in c.links.duplicate(): if l.lx.origin.y < c.lx.origin.y - .4: l.links.erase(c); c.links.erase(l)
	return true

# ---------- 弹丸（弩箭） ----------
func shoot_bolt(p: Vector3, v: Vector3, dmg: float, enemy: bool, fire := false) -> void:
	var s := vis_alloc("bolt"); bolts.append({p = p, v = v, d = dmg, e = enemy, t = 0.0, s = s, f = fire, stuck = null, off = Transform3D.IDENTITY})
func _bolts(dt: float) -> void:
	var sp := get_world_3d().direct_space_state; var mm: MultiMesh = _vis.bolt.mm if _vis.has("bolt") else null
	for i in range(bolts.size() - 1, -1, -1):
		var b = bolts[i]; b.t += dt
		if b.t > 6.0 or (b.stuck and not b.stuck.alive): vis_free("bolt", b.s); bolts.remove_at(i); continue
		if b.stuck: mm.set_instance_transform(b.s, b.stuck.gx() * b.off); continue
		if b.v == Vector3.ZERO: continue
		b.v.y -= 7.0 * dt; b.v += wind * .25 * dt; var np: Vector3 = b.p + b.v * dt
		var q := PhysicsRayQueryParameters3D.create(b.p, np, Db.L.GROUND | Db.L.WORLD | Db.L.FIGURE | Db.L.MACHINE if b.e else Db.L.GROUND | Db.L.WORLD | Db.L.FIGURE)
		if b.e: q.collision_mask = Db.L.GROUND | Db.L.WORLD | Db.L.MACHINE
		var h := sp.intersect_ray(q); var xf := Transform3D(Basis.looking_at(b.v.normalized(), Vector3.UP if absf(b.v.normalized().y) < .98 else Vector3.RIGHT), np)
		if h:
			xf.origin = h.position - b.v.normalized() * .3
			if h.collider is Assembly:
				var c: Chunk = h.collider.chunk_at(h.shape)
				if c: hurt(c, b.d, h.position, b.v.normalized(), not b.e); b.stuck = c; b.off = c.gx().affine_inverse() * xf; if b.f: ignite(c, .5)
				if not h.collider.freeze: h.collider.apply_impulse(b.v * .03, h.position - h.collider.global_position)
				hit_sound(c.mat.snd if c else "wood", h.position, 12)
			elif h.collider is Figure: h.collider.hurt(b.d, b.v * .35, not b.e); b.t = 9
			b.v = Vector3.ZERO; b.t = maxf(b.t, 2.0)
		b.p = np; mm.set_instance_transform(b.s, xf)

func fire_ball(p: Vector3, v: Vector3, by_player: bool, id := "ball") -> Assembly:
	var b := spawn_single(id, Transform3D(Basis.IDENTITY, p), v, "world"); b.continuous_cd = true; b.life = 7.0
	b.chunks[0].last_hit_by_player = by_player; b.name_ = "shot"
	b.collision_layer = 16; b.gravity_scale *= .5
	if by_player: b.collision_mask &= ~Db.L.MACHINE
	fx.flash(p, 1.6); fx.puff(p, 5, .6, Color(.9,.9,.88,.7), .4, 1.4); return b

func ground_y(x: float, z: float) -> float: return stage.height(x, z) if stage else 0.0

# ---------- 主循环 ----------
func _physics_process(dt: float) -> void:
	if not running: return
	time += dt
	gust = .75 + .25 * sin(time * .9) + .12 * sin(time * 2.7)
	if machine: machine.tick(dt)
	for f in figures.duplicate(): f.tick(dt)
	_bolts(dt); _flush()
	_t_fire += dt
	if _t_fire > .2: _fire_tick(_t_fire); _t_fire = 0
	_t_stress += dt
	if _t_stress > .1:
		_t_stress = 0
		for b in bodies.duplicate(): if b.dirty_stress and is_instance_valid(b): _stress(b)
	_t_tur += dt
	if _t_tur > .1: _turrets(_t_tur); _t_tur = 0
	var dyn := 0; var W := wind * gust
	for i in range(bodies.size() - 1, -1, -1):
		var b := bodies[i]
		if b.mover: b.mover.call(b, dt)
		if b.freeze: continue
		if b.life > 0: 
			b.life -= dt
			if b.life <= 0: fx.puff(b.global_position, 2, .5); drop_body(b); continue
		var y := b.global_position.y
		if y < -30: drop_body(b); continue
		if b.sleeping: continue
		b.pv = b.linear_velocity; b.pw = b.angular_velocity
		dyn += 1
		if W != Vector3.ZERO and b.team != "machine" and b.mass < 1.0: b.apply_central_force((W - b.linear_velocity * .3) * .12)
		if water_y > -1e8 and y - 3 < water_y: _float(b, dt)
	if dyn > max_dyn: _cull(dyn - max_dyn)

func _float(b: Assembly, dt: float) -> void:
	var gt := b.global_transform; var cp := gt * b.center_of_mass; var tot := 0.0; var step := maxi(1, b.chunks.size() / 40)
	for i in range(0, b.chunks.size(), step):
		var c := b.chunks[i]; var p := gt * c.lx.origin; var d := clampf(water_y - p.y + .5, 0, 1)
		if d <= 0: continue
		var v := b.linear_velocity + b.angular_velocity.cross(p - cp)
		if d > .1 and v.y < -5 and randf() < .3: fx.puff(Vector3(p.x, water_y + .2, p.z), 3, .7, Color(.85,.95,1,.8), 3.0); if _snd.get("spl", 0) < time: _snd.spl = time + .4; Sfx.at("splash", p, -4)
		b.apply_force((Vector3.UP * c.buoy * d * gravity - v * d * .55 * minf(1.0, c.mass)) * step, p - gt.origin); tot += d
		if c.burning: douse(c)
	if tot > 0: b.apply_torque(-b.angular_velocity * minf(tot * .5, b.mass * 1.4))

func _cull(n: int) -> void:
	for b in bodies.duplicate():
		if n <= 0: return
		if b.team == "world" and not b.freeze and b.chunks.size() == 1 and time - b.born > 2.0 and b.name_ == "" and b.chunks[0].tag == "":
			fx.puff(b.global_position, 1, .4); drop_body(b); n -= 1

func _turrets(dt: float) -> void:
	if machine == null or not machine.core_alive(): return
	var tp: Vector3 = machine.core_pos()
	for b in bodies:
		if not b.fixed: continue
		for c in b.chunks:
			if c.id != "turret": continue
			var p := c.pos() + Vector3.UP * .2; var d := tp - p; var flat := Vector3(d.x, 0, d.z).length()
			if flat > 26 or flat < 2: continue
			var yaw := Basis.looking_at(Vector3(d.x, 0, d.z).normalized())
			var cur := c.lx.basis.orthonormalized().slerp((b.global_basis.inverse() * yaw).orthonormalized(), .15); c.lx.basis = cur; vis_set(c, b.global_transform)
			c.turret_cd -= dt
			if c.turret_cd <= 0:
				c.turret_cd = randf_range(3.4, 4.6)
				var sp := 17.0; var t := flat / sp; var lead: Vector3 = machine.core_vel() * t * .6
				var v := Vector3(d.x, 0, d.z).normalized() * sp + lead * .5; v.y = d.y / t + .25 * gravity * t
				var s := fire_ball(p + v.normalized() * 1.1, v, false); s.chunks[0].hit = .4; Sfx.at("cannon", p, -2, 1.2)

func _process(_dt: float) -> void:
	for l in lamps:
		if not l[1].alive: l[0].visible = false; continue
		l[0].position = l[1].pos() + Vector3.UP * 1.1; l[0].light_energy = 9.0 + 1.2 * sin(Time.get_ticks_msec() * .013 + l[0].position.x) + randf() * .3
		if randf() < .5: fx.flame(l[1].pos() + Vector3.UP * .45, .55)
	for b in bodies:
		if b.freeze and b.mover == null: continue
		if b.sleeping and not b.moved: continue
		b.moved = not b.sleeping
		var gt := b.global_transform
		for c in b.chunks:
			for v in c.vis: _vis[v[0]].mm.set_instance_transform(v[1], gt * c.lx * v[2])
	if running and burning.size() > 0:
		for i in mini(4, burning.size()):
			var c: Chunk = burning.pick_random()
			if c.body:
				fx.flame(c.pos() + Vector3.UP * .3, randf_range(.9, 1.5), Vector3(0, 1.8, 0) + wind * .2)
				if randf() < .12: fx.puff(c.pos() + Vector3.UP, 1, .7, Color(.2,.18,.17,.4), 2.2, .4)
