class_name Assembly extends RigidBody3D
## 一组相连的 Chunk 组成的刚体。块断开后重算连通性，分裂成新的刚体。
var world: World
var chunks: Array[Chunk] = []
var smap: Array[Chunk] = []         ## 形状序号 -> 块
var team := "world"
var name_ := ""
var fixed := false                  ## 固定在地面的城堡
var dirty_stress := false
var life := -1.0
var born := 0.0
var moved := true
var mover = null                    ## 沿路径移动的结构
var pv := Vector3.ZERO; var pw := Vector3.ZERO   ## 求解前的速度，用于击穿后恢复余速
var _snd_cd := 0.0

func _init() -> void:
	contact_monitor = true
	max_contacts_reported = 8
	can_sleep = true
	custom_integrator = false
	linear_damp = 0.05
	angular_damp = 0.15
	continuous_cd = false

func setup(w: World, cs: Array, t: String, is_fixed: bool, xf: Transform3D) -> void:
	world = w; team = t; fixed = is_fixed; transform = xf
	collision_layer = Db.L.MACHINE if t == "machine" else Db.L.WORLD
	collision_mask = (Db.L.GROUND | Db.L.WORLD | Db.L.FIGURE) if t == "machine" else (Db.L.GROUND | Db.L.WORLD | Db.L.MACHINE | Db.L.FIGURE)
	if fixed:
		freeze_mode = RigidBody3D.FREEZE_MODE_STATIC if mover == null else RigidBody3D.FREEZE_MODE_KINEMATIC
		freeze = true
	for c in cs: _attach(c)
	refresh_mass()

func _attach(c: Chunk) -> void:
	c.body = self; chunks.append(c)
	for s in c.shapes:
		PhysicsServer3D.body_add_shape(get_rid(), s[0].get_rid(), c.lx * s[1])
		smap.append(c)

func refresh_mass() -> void:
	var m := 0.0; var com := Vector3.ZERO; var fr := 0.75; var n := 0; var sl := 0
	for c in chunks: m += c.mass; com += c.lx.origin * c.mass; n += 1; sl += int(c.slick)
	m = maxf(m, .05); com /= m
	var I := Vector3.ZERO
	for c in chunks:
		var d := c.lx.origin - com
		I += c.mass * Vector3(d.y * d.y + d.z * d.z + .17, d.x * d.x + d.z * d.z + .17, d.x * d.x + d.y * d.y + .17)
	mass = m; center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM; center_of_mass = com; inertia = I
	if physics_material_override == null: physics_material_override = PhysicsMaterial.new()
	physics_material_override.friction = 0.04 if sl > 0 else (.28 if team == "machine" else fr)
	physics_material_override.bounce = 0.05

func chunk_at(shape_idx: int) -> Chunk:
	return smap[shape_idx] if shape_idx >= 0 and shape_idx < smap.size() else null

func _integrate_forces(st: PhysicsDirectBodyState3D) -> void:
	for i in st.get_contact_count():
		var imp := st.get_contact_impulse(i).length()
		if imp < 2.5: continue
		var me := chunk_at(st.get_contact_local_shape(i))
		var o := st.get_contact_collider_object(i)
		var oc: Chunk = null
		if o is Assembly: oc = o.chunk_at(st.get_contact_collider_shape(i))
		var rel := (st.get_contact_local_velocity_at_position(i) - st.get_contact_collider_velocity_at_position(i)).length()
		world.contact(me, oc, o, imp, st.get_contact_local_position(i), st.get_contact_local_normal(i), rel)

## 把块从刚体上拿掉（不销毁）
func remove_chunks(cs: Array) -> void:
	var gone := {}
	for c in cs: gone[c] = true
	for i in range(smap.size() - 1, -1, -1):
		if gone.has(smap[i]):
			PhysicsServer3D.body_remove_shape(get_rid(), i); smap.remove_at(i)
	chunks = chunks.filter(func(c): return not gone.has(c))

## 按连接关系拆分。返回新产生的刚体
func split() -> Array:
	if chunks.is_empty(): return []
	var seen := {}; var comps := []
	for c in chunks:
		if seen.has(c): continue
		var st: Array[Chunk] = [c]; var comp := []; seen[c] = true; var anc := false
		while st:
			var q: Chunk = st.pop_back(); comp.append(q); anc = anc or q.anchored
			for l in q.links:
				if not seen.has(l) and l.body == self: seen[l] = true; st.append(l)
		comps.append([comp, anc])
	var out := []
	if fixed:
		var keep := []
		for k in comps:
			if k[1]: keep.append_array(k[0])
			else: out.append(k[0])
		if out.is_empty(): return []
	else:
		if comps.size() < 2: return []
		var best := 0; var bs := -1.0
		for i in comps.size():
			var s := float(comps[i][0].size())
			for c in comps[i][0]: if c.id == "core": s += 1e6
			if s > bs: bs = s; best = i
		for i in comps.size(): if i != best: out.append(comps[i][0])
	var made := []; var v := linear_velocity; var w := angular_velocity; var gt := global_transform; var com := gt * center_of_mass
	for comp in out:
		remove_chunks(comp)
		var b := Assembly.new()
		b.born = world.time
		b.setup(world, comp, team, false, gt)
		if team == "machine": b.name_ = "part"
		world.add_body(b)
		if not fixed:
			b.linear_velocity = v + w.cross(gt * b.center_of_mass - com); b.angular_velocity = w
		made.append(b)
	if chunks.is_empty(): world.drop_body(self)
	else: refresh_mass(); sleeping = false
	return made
