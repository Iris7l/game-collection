class_name Endless extends Node3D
# a sea of stone built ahead of you from a seed, with the storm wall closing in behind
var g
var r := RandomNumberGenerator.new()
var seed_ := 0
var daily := false
var z := 900.0
var cx := 0.0
var cy := 34.0
var vx := 0.0
var n := 0
var wall := 760.0
var wv := 17.0
var t := 0.0
var lives := 3
var chunks := []
var rings := []
var got := 0
var bonus := 0.0
var over := false
var hurt := 0.0
var chain := 0
var body: StaticBody3D
var clouds: MultiMeshInstance3D
const Z0 := 900.0
func build(game, sd: int, day: bool) -> void:
	g = game
	seed_ = sd
	daily = day
	r.seed = sd
	g.world.add_child(self)
	body = StaticBody3D.new()
	body.collision_layer = 2
	add_child(body)
	clouds = MultiMeshInstance3D.new()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.use_colors = true
	var sm := SphereMesh.new()
	sm.radius = 1
	sm.height = 2
	sm.radial_segments = 18
	sm.rings = 10
	mm.mesh = sm
	mm.instance_count = 130
	var q := RandomNumberGenerator.new()
	q.seed = 4
	for i in 130:
		var s := q.randf_range(26, 60)
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(s*1.3, s, s)), Vector3(q.randf_range(-420, 420), q.randf_range(-5, 190), q.randf_range(-70, 10))))
		mm.set_instance_custom_data(i, Color(q.randf(), 0, 0, 0))
		mm.set_instance_color(i, Color.WHITE)
	clouds.multimesh = mm
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/cloud.gdshader")
	m.set_shader_parameter("run", 1.0)
	clouds.material_override = m
	clouds.custom_aabb = AABB(Vector3(-600,-100,-200), Vector3(1200,500,400))
	add_child(clouds)
	for i in 14:
		_chunk()
	var p: Player = g.pl
	p.free = true
	p.position = Vector3(0, 62, Z0-40)
	p.yaw = PI
	p.aim_yaw = PI
	p.aim_pit = -.2
	p.launch(24.0, 4.0)
	p.feathers = p.total
	g.cam.snap()
	p.bumped.connect(_bump)
	p.skim_end.connect(_bank)
func _stone(p: Vector3, sc: Vector3, yaw: float, k: int, c: Dictionary) -> void:
	var m := Lib.inst("basalt%d" % k, null, self, p, yaw)
	m.scale = sc
	var sh: Shape3D = g.world.shapes.get(m.mesh)
	if sh == null:
		sh = m.mesh.create_trimesh_shape()
		sh.backface_collision = true
		g.world.shapes[m.mesh] = sh
	var cs := CollisionShape3D.new()
	cs.shape = sh
	body.add_child(cs)
	cs.global_transform = m.global_transform
	c.n.append(m)
	c.n.append(cs)
func _chunk() -> void:
	n += 1
	var step := 62.0
	var hard := clampf(n/60.0, 0, 1)
	vx = clampf(vx + r.randf_range(-.34, .34), -.62, .62)
	cx += vx*step
	if absf(cx) > 260:
		vx = -signf(cx)*.3
	cy = clampf(cy + r.randf_range(-13, 13), 8.0, 58.0)
	z += step
	var c := {"z": z, "n": []}
	var P := Vector3(cx, cy, z)
	var gap := lerpf(17.0, 10.5, hard)
	var kind := r.randi() % 6
	if n > 2:
		if kind < 3: # gate of two stacks
			for s in [-1, 1]:
				var h := cy/9.0 + r.randf_range(1.6, 3.6)
				_stone(Vector3(cx + s*(gap + 9), -4, z + r.randf_range(-7, 7)), Vector3(r.randf_range(1.5, 2.3), h, r.randf_range(1.5, 2.3)), r.randf()*6, r.randi() % 3, c)
			if kind == 0 and n > 6:
				_stone(Vector3(cx - gap - 12, cy + gap + 3, z), Vector3(1.0, (gap*2+24)/12.0, 1.0), 0, 1, c)
				var b: MeshInstance3D = c.n[-2]
				b.rotation = Vector3(0, 0, -PI*.5)
				c.n[-1].global_transform = b.global_transform
		elif kind == 3: # slalom
			for q in 3:
				_stone(Vector3(cx + (1 if (q+n) % 2 == 0 else -1)*(gap*.75) + r.randf_range(-3, 3), -4, z - 20 + q*20), Vector3(1.2, cy/9.0+2.4, 1.2), r.randf()*6, q, c)
		elif kind == 4: # low field, made for skimming
			for q in 7:
				_stone(Vector3(cx + r.randf_range(-46, 46), -5, z + r.randf_range(-26, 26)), Vector3(1.6, r.randf_range(.5, 1.0), 1.6), r.randf()*6, q % 3, c)
			P.y = 7.0
			cy = 12.0
		for q in 3:
			var s := -1.0 if r.randf() < .5 else 1.0
			_stone(Vector3(cx + s*r.randf_range(38, 120), -4, z + r.randf_range(-30, 30)), Vector3.ONE*r.randf_range(1.4, 3.4) * Vector3(1, 1.3, 1), r.randf()*6, q, c)
	var m := MeshInstance3D.new()
	m.mesh = g.con.ring_mesh(4.8, .24)
	m.material_override = g.con.glow(Color(1.1,.66,.3), .9)
	m.position = P
	m.basis = Basis(Vector3.RIGHT, PI*.5)
	add_child(m)
	c.n.append(m)
	rings.append({"p": P, "n": m})
	if n % 5 == 0:
		var b: MeshInstance3D = g.con.beam(Vector3(P.x + 14*signf(vx+.01), 0, z+28), 80, 9.0, Color(1,.86,.62), .3, 1.0)
		c.n.append(b)
		var th := {"p": b.position, "r": 14.0, "top": 80.0, "s": 11.0, "on": true, "n": b}
		g.pl.thermals.append(th)
		c.th = th
	chunks.append(c)
func dist() -> float:
	return maxf(0, g.pl.position.z - Z0)
func points() -> int:
	return int(dist()*.5 + got*60 + bonus)
func _bank(s: float) -> void:
	bonus += s
func _bump(f: float) -> void:
	if over or hurt > 0 or f < 7.0:
		return
	lives -= 1
	hurt = 1.6
	chain = 0
	g.cam.shake = 3.0
	g.ui.popup("撞掉了一颗铆钉" if lives > 0 else "铆钉掉光了", "", 1.5)
	if lives <= 0:
		finish()
func tick(dt: float) -> void:
	if over:
		return
	t += dt
	hurt -= dt
	wv = minf(38.0, 17.0 + t*.13)
	wall = maxf(wall + wv*dt, g.pl.position.z - 420.0)
	clouds.position = Vector3(g.pl.position.x, 0, wall)
	var p: Vector3 = g.pl.position
	while z < p.z + 860:
		_chunk()
	while chunks and chunks[0].z < minf(p.z - 130, wall + 40):
		var c: Dictionary = chunks.pop_front()
		for q in c.n:
			q.queue_free()
		if c.has("th"):
			g.pl.thermals.erase(c.th)
	while rings and rings[0].p.z < p.z - 6:
		rings.pop_front()
		chain = 0
	if rings and rings[0].p.distance_to(p) < 6.6:
		chain += 1
		got += 1
		bonus += chain*10
		g.snd.play("pin", .8, 1.0 + minf(chain, 10)*.05)
		g.pl.spd = minf(g.pl.spd + 4, 48)
		g.pl.feathers = minf(g.pl.total, g.pl.feathers + 1)
		g.cam.kick = .4
		rings[0].n.visible = false
		rings.pop_front()
	if g.pl.st == Player.SWIM:
		g.pl.launch(16.0, 9.0)
		_bump(9.0)
	if g.pl.st == Player.GROUND or g.pl.st == Player.PERCH:
		hurt = 0
	if wall > p.z - 14:
		g.ui.popup("被风暴追上了", "", 1.5)
		finish()
func finish() -> void:
	over = true
	bonus += g.pl.score
	g.pl.score = 0
	var F: Dictionary = g.save.F
	var pt := points()
	var k := "end_best" if not daily else "day_%d" % seed_
	var best := int(F.get(k, 0))
	F[k] = maxi(best, pt)
	F.end_far = maxf(float(F.get("end_far", 0)), dist())
	if dist() > 3000:
		g.con.paint(7)
	g.store()
	g.endless_over(pt, maxi(best, pt), pt > best, dist())
func leave() -> void:
	for c in chunks:
		if c.has("th"):
			g.pl.thermals.erase(c.th)
	for c in chunks:
		for q in c.n:
			q.queue_free()
	g.pl.free = false
	g.pl.bumped.disconnect(_bump)
	g.pl.skim_end.disconnect(_bank)
	queue_free()
func draw(ui, vs: Vector2) -> void:
	if over:
		return
	ui.txt(Vector2(vs.x*.5, 74), str(points()), 52, UI.PAPER, ui.title_f)
	ui.txt(Vector2(vs.x*.5, 106), "%d 米%s" % [int(dist()), "　今日航线" if daily else ""], 20, UI.PAPER)
	for i in 3:
		ui.fx.draw_circle(Vector2(vs.x*.5 - 26 + i*26, 128), 7, UI.GOLD if i < lives else Color(.05,.1,.14,.5))
	var gap: float = g.pl.position.z - wall
	if gap < 130:
		ui.txt(Vector2(vs.x*.5, vs.y - 60), "风暴就在身后", 24, Color(1,.5,.4, .6+.4*sin(t*8)))
