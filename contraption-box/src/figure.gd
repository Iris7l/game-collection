class_name Figure extends RigidBody3D
## 上了发条的木头小人。被撞、被炸、摔落或被射中就会倒下。
var world: World; var kind := ""; var foe := true; var down := false; var hp := 7.0; var t := 0.0; var cd := 0.0; var anim: AnimationPlayer; var cur := ""; var dead_t := 0.0; var fire_t := -1.0; var post := false; var model: Node3D; var by_player := false; var home := Vector3.ZERO; var tag := ""; var calm := 0.6; var ground_t := 0.0; var held := false; var crown: MeshInstance3D; var raid = null; var hq := 0.0; var nt := 0.0; var nr: Chunk = null; var pv := Vector3.ZERO
const K := {
	archer = {m = "rogue_hooded", s = .52, foe = true}, knight = {m = "knight", s = .52, foe = true, hp = 12.0}, king = {m = "barbarian", s = .62, foe = true, crown = true, hp = 14.0},
	mage = {m = "mage", s = .52, foe = false}, folk = {m = "barbarian", s = .48, foe = false}, bone = {m = "skeleton_minion", s = .5, foe = true}, bonearch = {m = "skeleton_rogue", s = .52, foe = true}, bonelord = {m = "skeleton_warrior", s = .66, foe = true, hp = 26.0, crown = true}}
static var cache := {}
func setup(w: World, k: String, p: Vector3, yaw := 0.0) -> Figure:
	world = w; kind = k; var d: Dictionary = K[k]; foe = d.foe; hp = d.get("hp", 7.0); mass = .7; position = p + Vector3.UP * .02; rotation.y = yaw; home = p
	collision_layer = Db.L.FIGURE; collision_mask = Db.L.GROUND | Db.L.WORLD | Db.L.MACHINE | Db.L.FIGURE; lock_rotation = true; contact_monitor = true; max_contacts_reported = 4; linear_damp = .2; angular_damp = .6
	var cs := CollisionShape3D.new(); var sh := CapsuleShape3D.new(); sh.radius = .27 * d.s / .52; sh.height = 1.12 * d.s / .52; cs.shape = sh; cs.position.y = sh.height / 2; add_child(cs)
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM; center_of_mass = cs.position * .9
	physics_material_override = PhysicsMaterial.new(); physics_material_override.friction = .9
	if not cache.has(d.m): cache[d.m] = load("res://assets/chars/%s.glb" % d.m)
	model = cache[d.m].instantiate(); model.scale = Vector3.ONE * d.s; model.rotation.y = PI; add_child(model)
	anim = model.find_child("AnimationPlayer", true, false)
	for n in ["Idle", "Walking_A", "Running_A", "Cheer", "2H_Ranged_Aiming", "Unarmed_Idle"]:
		if anim.has_animation(n): anim.get_animation(n).loop_mode = Animation.LOOP_LINEAR
	if d.has("crown"):
		crown = MeshInstance3D.new(); crown.mesh = Db.meshes.crown; crown.position = Vector3(0, sh.height + .12, 0); crown.scale = Vector3.ONE * .55; add_child(crown)
	play("2H_Ranged_Aiming" if k in ["archer"] else "Idle"); anim.seek(randf() * 1.5); cd = randf_range(1.5, 3.5)
	return self
func play(a: String, sp := 1.0) -> void:
	if cur == a or not anim.has_animation(a): return
	cur = a; anim.play(a, .15, sp)
func _integrate_forces(st: PhysicsDirectBodyState3D) -> void:
	var pre := pv; pv = linear_velocity
	if down or not world.running or world.time < .4: return
	for i in st.get_contact_count():
		var imp := st.get_contact_impulse(i).length(); var rel := (st.get_contact_local_velocity_at_position(i) - st.get_contact_collider_velocity_at_position(i)).length()
		var co = st.get_contact_collider_object(i); var cv: Vector3 = co.pv if co is Assembly and not co.freeze else Vector3.ZERO; rel = maxf(rel, absf((pre - cv).dot(st.get_contact_local_normal(i)))) ## 碰前速度
		if st.get_contact_local_normal(i).y > .5: ground_t = .15
		if co is Assembly and co.team == "machine" and rel > 2.4: hurt.call_deferred(4.0 + rel, co.linear_velocity * .5, true)
		elif rel > 4.0 and imp > 2.4: hurt.call_deferred(imp * 1.4, linear_velocity * .3, true)
func push(v: Vector3) -> void:
	sleeping = false; linear_velocity += v
	if linear_velocity.length() > 5 and not down: hurt(8, v, true)
func scorch() -> void: if fire_t < 0 and not down: fire_t = 1.6; play("Running_A", 1.6)
func grabbed() -> void: held = true; lock_rotation = false; play("Jump_Idle")
func hurt(d: float, v: Vector3, by := false) -> void:
	if down or d < 3.0: return
	hp -= d; by_player = by_player or by; world.fx.sparks(global_position + Vector3.UP * .8, 5, Color(1,.95,.7), 3)
	if hp > 0: play("Hit_A"); cur = ""; return
	down = true; lock_rotation = false; sleeping = false; collision_layer = Db.L.WORLD; collision_mask &= ~Db.L.FIGURE
	linear_velocity += v.limit_length(9) + Vector3.UP * 2; angular_velocity = Vector3(randf()-.5, randf()-.5, randf()-.5) * 9; anim.pause(); Sfx.at("wood_hit1", global_position, 0, 1.4)
	if crown: crown.visible = false; world.spawn_single("crown", Transform3D(Basis.from_scale(Vector3.ONE), global_position + Vector3.UP * 1.5), v.limit_length(5) + Vector3.UP * 5)
	world.figure_down.emit(self)
func tick(dt: float) -> void:
	if down:
		dead_t += dt
		if dead_t > 4.5: world.fx.puff(global_position, 5, .7, Color(1,1,1,.6)); world.figures.erase(self); queue_free()
		return
	if global_position.y < world.water_y - .3: hurt(99, Vector3.UP * 3, true); return
	if held: return
	if fire_t >= 0:
		fire_t -= dt; world.fx.flame(global_position + Vector3.UP * .8, .8); linear_velocity.x = sin(world.time * 7 + home.x) * 3; linear_velocity.z = cos(world.time * 5 + home.z) * 3; rotation.y = atan2(-linear_velocity.x, -linear_velocity.z)
		if fire_t < 0: hurt(99, Vector3.UP * 2, true)
		return
	ground_t -= dt; cd -= dt
	if raid != null and foe and not down and _raid(dt): return
	if not foe or world.machine == null or not world.machine.core_alive(): return
	var tp: Vector3 = world.machine.core_pos(); var d := tp - global_position; var flat := Vector3(d.x, 0, d.z); var L := flat.length()
	if L > .5 and L < 28: rotation.y = lerp_angle(rotation.y, atan2(-d.x, -d.z), dt * 4)
	match kind:
		"archer", "bonearch":
			if cd <= 0 and L < 24 and L > 1.5:
				cd = randf_range(2.6, 4.2); play("2H_Ranged_Shoot"); anim.queue("2H_Ranged_Aiming"); cur = ""
				var p := global_position + Vector3.UP * .85 + flat.normalized() * .5; var sp := 21.0; var tm := L / sp; var aim: Vector3 = tp + world.machine.core_vel() * tm * .7 - p + Fx.rv(L * .035); var v := aim / tm; v.y += 3.5 * tm
				world.shoot_bolt(p, v, 7.0, true); Sfx.at("bow", p, -6, .95)
		"knight", "bone", "bonelord", "king":
			if kind == "king": return
			nt -= dt
			if nt <= 0: nt = .2; nr = _near()
			if nr != null and nr.alive and nr.body:
				play("1H_Melee_Attack_Chop"); sleeping = false; linear_velocity.x *= .8; linear_velocity.z *= .8; var q := nr.pos() - global_position; rotation.y = lerp_angle(rotation.y, atan2(-q.x, -q.z), dt * 8)
				if cd <= 0:
					cd = 1.0; cur = ""; var c := nr
					if c: world.hurt(c, 6.0 if kind != "bonelord" else 22.0, c.pos(), flat.normalized()); Sfx.at("metal_hit", c.pos(), -8, 1.2)
			elif not post and L < 17 and ground_t > 0:
				sleeping = false; var v := flat.normalized() * 2.4; linear_velocity.x = v.x; linear_velocity.z = v.z; play("Running_A")
			else: play("Idle")
func _near() -> Chunk:
	var best: Chunk = null; var bd := 1.55 if kind != "bonelord" else 2.2
	for p in world.machine.parts:
		if p.head and p.head.alive and p.head.body: var q: float = p.head.pos().distance_to(global_position + Vector3.UP * .6); if q < bd: bd = q; best = p.head
	return best

func _raid(_dt: float) -> bool: ## 夜袭：先奔小屋，近处有机关则转去打机关
	if world.machine and world.machine.core_alive() and world.machine.core_pos().distance_to(global_position) < (4.5 if kind != "bonearch" else 14.0): return false
	var d: Vector3 = raid - global_position; d.y = 0; rotation.y = lerp_angle(rotation.y, atan2(-d.x, -d.z), .1)
	if cd <= 0:
		cd = .9; var q := PhysicsShapeQueryParameters3D.new(); q.shape = Db.sphere(.8); q.transform.origin = global_position + d.normalized() * .8 + Vector3.UP * .7; q.collision_mask = Db.L.WORLD
		for h in world.get_world_3d().direct_space_state.intersect_shape(q, 6):
			if h.collider is Assembly:
				var c: Chunk = h.collider.chunk_at(h.shape)
				if c and h.collider.fixed: play("1H_Melee_Attack_Chop"); cur = ""; world.hurt(c, 4.0 if kind != "bonelord" else 24.0, c.pos(), d.normalized()); hq = 1.0; Sfx.at("wood_hit1", c.pos(), -8); return true
		hq = 0
	if hq > 0: return true
	if ground_t > 0: sleeping = false; var v := d.normalized() * 2.2; linear_velocity.x = v.x; linear_velocity.z = v.z; play("Running_A")
	return true
