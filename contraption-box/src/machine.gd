class_name Machine extends RefCounted
## 玩家机关：由图纸生成刚体与关节，并逐帧驱动各部件。
class Part:
	var e: Dictionary; var d: Dictionary; var id := ""; var base: Chunk; var head: Chunk; var joint: Joint3D; var ja: Assembly; var jb: Assembly
	var side := 0.0; var axs := 0.0; var on := false; var prev := {}; var t := 0.0; var ammo := 0.0; var val := 0.0; var spin := 0.0; var cur := 0.0; var used := false; var flip := 1.0; var ext := 0.0
	var grab: Joint3D; var vert := false; var ang := 0.0
var w: World; var parts: Array[Part] = []; var origin: Transform3D; var core: Part; var steer_air := false; var mass := 0.0
var script_keys := {}; var forced := {}; var lost := 0; var ammo_scale := 1.0; var pw := 1.0
var cannon_mult := 1.0; var fire_mult := 1.0

static func create(world: World, bp: Array, xf: Transform3D, buffs := {}) -> Machine:
	var m := Machine.new(); m.w = world; m.origin = xf; world.machine = m
	m.pw = buffs.get("power", 1.0); m.ammo_scale = buffs.get("ammo", 1.0); m.cannon_mult = buffs.get("cannon", 1.0); m.fire_mult = buffs.get("fire", 1.0)
	var s := Blueprint.solve(bp); var com := Blueprint.com(bp); m.mass = Blueprint.mass(bp); var groups := {}
	for i in bp.size():
		var e: Dictionary = bp[i]; var p := Part.new(); m.parts.append(p); p.e = e; p.id = e.id; p.d = Db.parts[e.id]
		if i in s.orphans: continue
		var x := Transform3D(Db.basis_of(int(e.r)), Vector3(Blueprint.vi(e.c)))
		p.head = m._chunk(p, x, "head", e.id, buffs)
		p.base = m._chunk(p, x, "base", e.id + "_base", buffs) if p.d.has("joint") else p.head
		if e.id == "core": m.core = p
		if e.id in ["prop"]: world.add_vis(p.head, "prop_base"); world.vis_tint(p.head)
		p.val = float(e.get("v", p.d[p.d.slider[0]] if p.d.has("slider") and p.d.has(p.d.slider[0]) else (28.0 if e.id == "cannon" else 0.0)))
		p.ammo = p.d.get("ammo", 0.0) * m.ammo_scale
		p.side = signf(e.c[0] - com.x) if absf(e.c[0] - com.x) > .3 else 0.0; p.axs = -x.basis.y.x
		p.vert = absf(x.basis.y.y) > .5
		if x.basis.y.y < -.5 or x.basis.y.z > .5: p.flip = -1.0
		if e.id in ["prop", "balloon"] and p.vert: m.steer_air = true
		if e.id == "saw": p.on = true
		for q in [[p.head, i * 2 + 1], [p.base, i * 2]]:
			var g: int = s.group[q[1]]
			if not groups.has(g): groups[g] = []
			if not q[0] in groups[g]: groups[g].append(q[0])
	for l in s.links: m._link(m.parts[l[0]].base if l[1] == "base" else m.parts[l[0]].head, m.parts[l[2]].base if l[3] == "base" else m.parts[l[2]].head)
	for p in m.parts:
		if p.d.get("joint", "") == "decouple" and p.head: m._link(p.base, p.head)
	# 脱钩栓两半视为同组
	for p in m.parts:
		if p.d.get("joint", "") == "decouple" and p.head:
			var ga = null; var gb = null
			for g in groups: if p.base in groups[g]: ga = g
			for g in groups: if p.head in groups[g]: gb = g
			if ga != gb: groups[ga].append_array(groups[gb]); groups.erase(gb)
	for g in groups:
		var b := Assembly.new(); b.setup(world, groups[g], "machine", false, xf); b.can_sleep = false
		var wh := false
		for c in groups[g]: if c.part.d.get("joint", "") == "wheel" and c == c.part.head: wh = true
		if wh: b.physics_material_override.friction = 1.4; b.physics_material_override.rough = true
		b.contact_monitor = true; world.add_body(b)
	for p in m.parts: m._mkjoint(p)
	return m

func _chunk(p: Part, x: Transform3D, side: String, mesh: String, buffs: Dictionary) -> Chunk:
	var c := Chunk.new(); var two: bool = p.d.has("joint"); c.id = p.id if side == "head" else p.id + "_base"; c.part = p; c.lx = x; c.mat = Db.MATS[p.d.mat]
	c.mass = p.d.mass * (.5 if two else 1.0); c.hp = p.d.hp * buffs.get("hp", 1.0); c.hp_max = c.hp; c.hit = p.d.get("hit", 1.0) * (buffs.get("hit", 1.0) if p.d.has("hit") else 1.0); c.boom = p.d.get("boom", 0.0) * (buffs.get("boom", 1.0)); c.slick = p.d.has("slick")
	c.buoy = p.d.get("buoy", c.mat.buoy * c.mass / (.6 if p.d.mat != "metal" else 1.0))
	for s in Db.part_shapes(p.id): if s[2] == side: c.shapes.append([s[0], s[1]])
	if Db.meshes.has(mesh): w.add_vis(c, mesh)
	w.vis_tint(c); return c
func _link(a: Chunk, b: Chunk) -> void:
	if a and b and a != b and not b in a.links: a.links.append(b); b.links.append(a)

func _mkjoint(p: Part) -> void:
	if p.joint: p.joint.queue_free(); p.joint = null
	if p.head == null or not p.d.has("joint") or p.used: return
	if not p.head.alive or not p.base.alive or p.head.body == p.base.body or p.head.body == null or p.base.body == null: return
	var x := p.base.gx(); var B := x.basis; var j: Joint3D; var side_axis := Basis(B.x, -B.z, B.y)
	match p.d.joint:
		"wheel", "rotor", "saw", "hinge":
			var h := HingeJoint3D.new(); h.basis = side_axis if p.d.joint != "hinge" else Basis(B.y, B.z, B.x)
			h.set_flag(HingeJoint3D.FLAG_ENABLE_MOTOR, true); h.set_param(HingeJoint3D.PARAM_MOTOR_TARGET_VELOCITY, 0); h.set_param(HingeJoint3D.PARAM_MOTOR_MAX_IMPULSE, p.d.torque / 60.0); j = h
		"piston", "spring":
			var g := Generic6DOFJoint3D.new(); g.basis = B
			for a in ["x", "y", "z"]:
				g.call("set_flag_" + a, Generic6DOFJoint3D.FLAG_ENABLE_LINEAR_LIMIT, true); g.call("set_flag_" + a, Generic6DOFJoint3D.FLAG_ENABLE_ANGULAR_LIMIT, true)
			if p.d.joint == "piston":
				g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_LOWER_LIMIT, -p.ext); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_UPPER_LIMIT, 1.5 - p.ext)
				g.set_flag_y(Generic6DOFJoint3D.FLAG_ENABLE_LINEAR_MOTOR, true); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_MOTOR_FORCE_LIMIT, p.d.torque)
			else:
				g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_LOWER_LIMIT, -.4); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_UPPER_LIMIT, .15)
				g.set_flag_y(Generic6DOFJoint3D.FLAG_ENABLE_LINEAR_SPRING, true); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_SPRING_STIFFNESS, 60.0 + mass * 14.0); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_SPRING_DAMPING, 6.0 + mass * .8); g.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_SPRING_EQUILIBRIUM_POINT, .1)
			j = g
		"chain": j = PinJoint3D.new(); j.basis = B
		_: return
	j.position = x.origin; j.exclude_nodes_from_collision = true; w.add_child(j)
	j.node_a = p.base.body.get_path(); j.node_b = p.head.body.get_path(); p.joint = j; p.ja = p.base.body; p.jb = p.head.body

func on_split(b: Assembly, made: Array) -> void:
	if b.team != "machine": return
	for p in parts:
		if p.joint and (not p.head.alive or not p.base.alive or p.head.body != p.ja and p.head.body != p.jb or p.base.body != p.ja or p.head.body != p.jb): 
			if p.d.joint == "piston" and p.head.alive and p.base.alive: p.ext = (p.base.gx().affine_inverse() * p.head.gx().origin).y
			_mkjoint(p)
		if p.grab and p.head.alive and p.head.body and p.grab.node_a != p.head.body.get_path(): p.grab.queue_free(); p.grab = null; p.on = false
	# 与发条心失去联系的部分改为可与机关碰撞
	if core == null or core.head.body == null: return
	var seen := {core.head.body: true}; var st := [core.head.body]
	while st:
		var q = st.pop_back()
		for p in parts:
			if p.joint and is_instance_valid(p.ja) and is_instance_valid(p.jb):
				for pr in [[p.ja, p.jb], [p.jb, p.ja]]: if pr[0] == q and not seen.has(pr[1]): seen[pr[1]] = true; st.append(pr[1])
	for m in w.bodies:
		if m.team == "machine" and not seen.has(m) and m.collision_layer == Db.L.MACHINE:
			m.collision_layer = Db.L.WORLD; m.collision_mask |= Db.L.MACHINE; m.can_sleep = true; lost += m.chunks.size()

func core_alive() -> bool: return core != null and core.head.alive and core.head.body != null
func core_pos() -> Vector3: return core.head.pos() if core_alive() else origin.origin
func core_vel() -> Vector3: return core.head.body.linear_velocity if core_alive() else Vector3.ZERO
func alive_parts() -> int:
	var n := 0
	for p in parts: if p.head and p.head.alive: n += 1
	return n

func down(p: Part, slot: String) -> bool:
	var k := Blueprint.key(p.e, slot)
	return k != 0 and (script_keys.get(k, false) or forced.get(k, 0.0) > 0 or (script_keys.is_empty() and Input.is_physical_key_pressed(k)))
func edge(p: Part, slot: String) -> bool:
	var n := down(p, slot); var r: bool = n and not p.prev.get(slot, false); p.prev[slot] = n; return r

func tick(dt: float) -> void:
	for k in forced: forced[k] = forced[k] - dt
	_edge()
	var lp := 0.0; var ls := 0.0; var lg := 0.0; var lf := 0.0; var W: Vector3 = w.wind * w.gust
	for p in parts:
		var c := p.head
		if c == null or not c.alive or c.body == null: continue
		var x := c.gx(); var b := c.body; var arm := x.origin - b.global_position; var Y := x.basis.y.normalized(); var F := -x.basis.z.normalized()
		match p.id:
			"wheel", "bigwheel":
				if p.joint == null: continue
				var th := float(down(p, "fwd")) - float(down(p, "back")); var st := float(down(p, "left")) - float(down(p, "right"))
				var dr := clampf(th + st * p.side * (1.0 if th == 0 else .75), -1, 1) * p.axs
				if absf(p.axs) < .5: dr = 0
				p.cur = move_toward(p.cur, dr, dt * 3.2)
				p.joint.set_param(HingeJoint3D.PARAM_MOTOR_TARGET_VELOCITY, -p.cur * p.d.speed * pw)
				p.joint.set_param(HingeJoint3D.PARAM_MOTOR_MAX_IMPULSE, p.d.torque * pw * (1.0 if dr != 0 else .6) / 60.0)
				lg = maxf(lg, absf(p.cur) * .5)
			"rotor":
				if p.joint == null: continue
				var t := float(down(p, "cw")) - float(down(p, "ccw")); p.cur = move_toward(p.cur, t, dt * 3)
				p.joint.set_param(HingeJoint3D.PARAM_MOTOR_TARGET_VELOCITY, p.cur * p.val * pw); lg = maxf(lg, absf(p.cur) * .6)
			"saw":
				if edge(p, "on"): p.on = not p.on
				if p.joint: p.joint.set_param(HingeJoint3D.PARAM_MOTOR_TARGET_VELOCITY, 26.0 if p.on else 0.0)
				if p.on: ls = maxf(ls, .35); _saw(p, x, dt)
			"hinge":
				if p.joint == null: continue
				var t := (float(down(p, "pos")) - float(down(p, "neg"))) * deg_to_rad(p.val)
				var r := p.base.gx().basis.orthonormalized().inverse() * x.basis.orthonormalized(); var a := atan2(r.y.z, r.y.y)
				p.joint.set_param(HingeJoint3D.PARAM_MOTOR_TARGET_VELOCITY, -clampf((t - a) * 12.0, -7, 7)); p.ang = a
			"piston":
				if edge(p, "ext"): p.on = not p.on; Sfx.at("steam_loop", x.origin, -10, 1.6)
				if p.joint: p.joint.set_param_y(Generic6DOFJoint3D.PARAM_LINEAR_MOTOR_TARGET_VELOCITY, (1.0 if p.on else -1.0) * p.val)
			"decoupler":
				if edge(p, "cut") and not p.used:
					p.used = true; p.base.links.erase(c); c.links.erase(p.base); w.resplit(b); Sfx.at("metal_hit", x.origin); w.fx.sparks(x.origin, 8)
					if c.body != p.base.body: c.body.apply_impulse(Y * c.body.mass * 1.6, c.pos() - c.body.global_position)
			"prop":
				var t := float(down(p, "up")) - float(down(p, "down")); p.cur = move_toward(p.cur, t, dt * 2.6)
				b.apply_force(Y * p.flip * p.cur * p.val * pw, arm); p.spin += (p.cur * 26 + (0.6 if p.cur == 0 else 0.0)) * dt; c.vis[0][2] = Transform3D(Basis(Vector3.UP, p.spin), Vector3.ZERO); lp = maxf(lp, absf(p.cur))
			"wing", "sail":
				var n := x.basis.x.normalized() if p.id == "wing" else x.basis.z.normalized(); var v := b.linear_velocity + b.angular_velocity.cross(arm) - W; var q := v.dot(n)
				b.apply_force(-n * clampf(q * absf(q) * p.d.area * (.10 if p.id == "wing" else .055), -60, 60), arm + Y * .6)
			"balloon": b.apply_force(Vector3.UP * p.val - (b.linear_velocity - W) * .5, arm + Y * 1.5)
			"gyro":
				var R := b.global_basis; var up := R.y; var fw := -R.z; var tgt := Vector3.UP
				var hv := b.linear_velocity; hv.y = 0; b.apply_central_force(-hv * mass * .22)
				if steer_air:
					var th := float(down(p, "fwd")) - float(down(p, "back")); var ff := Vector3(fw.x, 0, fw.z).normalized(); var br := -hv.limit_length(9.0) * .045; if th != 0: br = br.slide(ff)
					tgt = (Vector3.UP + ff * th * .42 + br).normalized()
					var yw := float(down(p, "left")) - float(down(p, "right")); b.apply_torque(Vector3.UP * (yw * 2.6 - b.angular_velocity.y) * mass * 3.0)
				var av := b.angular_velocity; av.y *= .15
				b.apply_torque((up.cross(tgt) * 46.0 - av * 11.0) * mass * .8); p.spin += dt * 9; c.vis[0][2] = Transform3D(Basis(Vector3.UP, p.spin), Vector3.ZERO)
			"rocket":
				if edge(p, "go") and not p.on and not p.used: p.on = true; p.t = 1.5; Sfx.at("rocket", x.origin, 2)
				if p.on:
					p.t -= dt; b.apply_force(Y * p.d.thrust * pw, arm); w.fx.flame(x.origin - Y * .7, 1.1, -Y * 7, .3); if randf() < .6: w.fx.puff(x.origin - Y, 1, .7, Color(.8,.78,.75,.5), .2)
					if p.t <= 0: p.on = false; p.used = true; w.explode.call_deferred(x.origin + Y * .6, 2.6, 60.0 * w_boom(p)); w.hurt(c, 999, x.origin)
			"cannon":
				p.t -= dt
				if down(p, "fire") and p.t <= 0 and p.ammo >= 1:
					p.t = p.d.reload; p.ammo -= 1; var v := F * p.val + b.linear_velocity; var s := w.fire_ball(x.origin + F * 1.25 + x.basis.y * .06, v, true); s.chunks[0].hit = 2.2 * cannon_mult; w.stats.shots += 1
					b.apply_impulse(-F * p.val * .32, arm); Sfx.at("cannon_big", x.origin, 0, randf_range(1.0, 1.2)); w.big_impact.emit(x.origin, 30)
			"repeater":
				p.t -= dt
				if down(p, "fire") and p.t <= 0 and p.ammo >= 1:
					p.t = p.d.reload; p.ammo -= 1; w.stats.shots += 1; w.shoot_bolt(x.origin + F * .9, (F + Fx.rv(.03)) * 36.0 + b.linear_velocity, 15.0 * cannon_mult, false); Sfx.at("bow", x.origin, -4, randf_range(1.1, 1.3))
			"bomb":
				if edge(p, "boom"): w.hurt(c, 999, x.origin, Vector3.ZERO, true)
			"flamer":
				if down(p, "fire") and p.ammo > 0: p.ammo -= dt; lf = 1.0; _flame(p, x, F, dt)
			"bellows":
				if down(p, "blow"): _blow(p, x, F, b, dt); lf = maxf(lf, .4)
			"grabber":
				if edge(p, "grab"): _grab(p, x, Y)
			"trigger":
				p.t -= dt
				var q := PhysicsRayQueryParameters3D.create(x.origin, x.origin + Y * 1.0, Db.L.GROUND | Db.L.WORLD | Db.L.FIGURE)
				if p.t <= 0 and w.time > .3 and w.get_world_3d().direct_space_state.intersect_ray(q): p.t = 1.0; forced[Blueprint.key(p.e, "send")] = .25; Sfx.at("click", x.origin, 4)
	Sfx.loop("prop_loop", lp * .8, .8 + lp * .4); Sfx.loop("saw_loop", ls, 1.2); Sfx.loop("gear_loop", lg * .8, 1.0 + lg); Sfx.loop("steam_loop", lf * .7, 1.3)

func _edge() -> void: ## 飞出匣子上空时，一股风把机关推回来
	var h: Vector2 = w.stage.size / 2 + Vector2(1, 1)
	for b in w.bodies:
		if b.team != "machine": continue
		var p := b.global_position + b.global_basis * b.center_of_mass; var o := Vector3(p.x - clampf(p.x, -h.x, h.x), 0, p.z - clampf(p.z, -h.y, h.y)); var up := maxf(0, p.y - 30.0)
		if o != Vector3.ZERO or up > 0: b.apply_central_force((-o * 9.0 - Vector3.UP * up * 6.0 - b.linear_velocity * 1.4) * b.mass)

func w_boom(p: Part) -> float: return 1.0

func _q(pos: Vector3, r: float, mask: int, n := 24) -> Array:
	var q := PhysicsShapeQueryParameters3D.new(); q.shape = Db.sphere(r); q.transform.origin = pos; q.collision_mask = mask; return w.get_world_3d().direct_space_state.intersect_shape(q, n)

func _saw(p: Part, x: Transform3D, dt: float) -> void:
	for h in _q(x.origin, 1.05, Db.L.WORLD | Db.L.FIGURE, 8):
		if h.collider is Figure: h.collider.hurt(30, x.basis.x * 4 + Vector3.UP * 4, true)
		elif h.collider is Assembly:
			var c: Chunk = h.collider.chunk_at(h.shape)
			if c and absf((c.pos() - x.origin).dot(x.basis.y.normalized())) < .75:
				w.hurt(c, dt * (90.0 if c.mat != Db.MATS.metal else 20.0), c.pos(), Vector3.ZERO, true)
				if randf() < .35: w.fx.debris(x.origin.lerp(c.pos(), .8), 1, c.mat.col, .12, 5) if c.mat != Db.MATS.metal else w.fx.sparks(x.origin.lerp(c.pos(), .8), 2)

func _flame(p: Part, x: Transform3D, F: Vector3, dt: float) -> void:
	for i in 2: w.fx.flame(x.origin + F * .8, .7, F * randf_range(9, 13) + Fx.rv(1.2) + w.wind * .3, .42)
	for r in [1.6, 2.9, 4.2]:
		for h in _q(x.origin + F * r, .55 + r * .12, Db.L.WORLD | Db.L.FIGURE, 10):
			if h.collider is Figure: h.collider.scorch()
			elif h.collider is Assembly:
				var c: Chunk = h.collider.chunk_at(h.shape)
				if c: c.last_hit_by_player = true; w.ignite(c, dt * 3.4 * fire_mult)

func _blow(_p: Part, x: Transform3D, F: Vector3, b: Assembly, dt: float) -> void:
	b.apply_force(-F * 16.0, x.origin - b.global_position)
	if randf() < .5: w.fx._spawn(w.fx.dust, x.origin + F, F * 12 + Fx.rv(1.5), .45, .3, 1.3, Color(1,1,1,.3), 0, 1)
	var seen := {}
	for r in [1.8, 3.6, 5.6]:
		for h in _q(x.origin + F * r, .8 + r * .18, Db.L.WORLD | Db.L.FIGURE, 12):
			var o = h.collider
			if o is Assembly:
				var c: Chunk = o.chunk_at(h.shape)
				if c and c.burning and randf() < dt * 3: w.douse(c)
			if seen.has(o): continue
			seen[o] = true
			if o is Figure: o.push(F * 22 * dt * (1.4 - r * .15))
			elif o is Assembly and not o.freeze: o.apply_central_force(F * 26.0 * (1.2 - r * .15))

func _grab(p: Part, x: Transform3D, Y: Vector3) -> void:
	if p.grab: p.grab.queue_free(); p.grab = null; p.on = false; Sfx.at("remove", x.origin); return
	var hs := _q(x.origin + Y * .75, .62, Db.L.WORLD | Db.L.FIGURE, 12); hs.sort_custom(func(a, b): return int(a.collider.freeze) < int(b.collider.freeze))
	for h in hs:
		var o = h.collider
		if o is Figure: o.grabbed()
		var j := Generic6DOFJoint3D.new()
		for a in ["x", "y", "z"]: j.call("set_flag_" + a, Generic6DOFJoint3D.FLAG_ENABLE_LINEAR_LIMIT, true); j.call("set_flag_" + a, Generic6DOFJoint3D.FLAG_ENABLE_ANGULAR_LIMIT, true)
		if o.fixed if o is Assembly else false: pass
		else: ## 抓住活动的东西时像挂钩一样可以上下左右摆
			for a in ["x", "y"]: j.call("set_param_" + a, Generic6DOFJoint3D.PARAM_ANGULAR_LOWER_LIMIT, -.7); j.call("set_param_" + a, Generic6DOFJoint3D.PARAM_ANGULAR_UPPER_LIMIT, .7)
		j.position = x.origin + Y * .7; w.add_child(j); j.node_a = p.head.body.get_path(); j.node_b = o.get_path(); p.grab = j; p.on = true; Sfx.at("metal_hit", x.origin, -4, 1.4); return

func dispose() -> void:
	for p in parts:
		if p.joint: p.joint.queue_free()
		if p.grab: p.grab.queue_free()
	Sfx.stop_loops()
