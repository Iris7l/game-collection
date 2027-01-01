class_name World extends Node3D
const N := 1025
const S := 1600.0
var H: PackedFloat32Array
var info: Dictionary
var sites := {}
var body: StaticBody3D
var perches: Array[Dictionary] = []
var spinners: Array[Dictionary] = []   # {node, axis, speed, region}
var grass: MultiMeshInstance3D
var tulips: MultiMeshInstance3D
var sky: MeshInstance3D
var chalk_img: Image
var chalk_tex: ImageTexture
var lights: Array[MeshInstance3D] = []
var veg: Array[GeometryInstance3D] = []
var storm: Storm
var quality := 2
var tex := {}
var smoke_at: Array[Vector3] = []

func ground(x: float, z: float) -> float:
	var gx: float = clampf((x + S * .5) / S * (N - 1), 0, N - 1.01)
	var gz: float = clampf((z + S * .5) / S * (N - 1), 0, N - 1.01)
	var i := int(gx)
	var j := int(gz)
	var fx := gx - i
	var fz := gz - j
	var k := j * N + i
	return lerpf(lerpf(H[k], H[k+1], fx), lerpf(H[k+N], H[k+N+1], fx), fz)
func gnormal(x: float, z: float, e := 1.2) -> Vector3:
	return Vector3(ground(x-e, z) - ground(x+e, z), 2*e, ground(x, z-e) - ground(x, z+e)).normalized()
func at(x: float, z: float, up := 0.0) -> Vector3:
	return Vector3(x, ground(x, z) + up, z)
func site(n: String, up := 0.0) -> Vector3:
	var a = sites[n]
	return Vector3(a[0], a[1] + up, a[2])
func water_at(x: float, z: float) -> float:
	var t := Vector2((x + 75) / 1.35, z + 150).length()
	if t < 78 and ground(x, z) < 22.6:
		return 22.4
	return 0.0

func load_data() -> void:
	H = FileAccess.get_file_as_bytes("res://data/height.bin").to_float32_array()
	info = JSON.parse_string(FileAccess.get_file_as_string("res://data/world.json"))
	sites = info.sites
	tex.g_h = Lib.raw_tex("res://data/height.bin", N, N, Image.FORMAT_RF)
	tex.g_biome = Lib.raw_tex("res://data/biome.bin", N, N, Image.FORMAT_RGBA8)
	tex.g_detail = Lib.raw_tex("res://data/detail.bin", N, N, Image.FORMAT_RGBA8)
	tex.g_nrm = Lib.raw_tex("res://data/normal.bin", N, N, Image.FORMAT_RGBA8)
	var im := Image.create_from_data(512, 512, false, Image.FORMAT_R8, FileAccess.get_file_as_bytes("res://data/noise.bin"))
	im.generate_mipmaps()
	tex.g_noise = ImageTexture.create_from_image(im)
	for k in tex:
		Lib.gset(k, tex[k])
	body = StaticBody3D.new()
	body.collision_layer = 2
	add_child(body)
func build_terrain() -> void:
	var mat := Lib.smat("terrain")
	_chalk()
	mat.set_shader_parameter("chalk", chalk_tex)
	var C := 16
	var cs := S / C
	var lods := [[64, 0.0, 190.0], [32, 190.0, 420.0], [16, 420.0, 5000.0]]
	var ms := []
	for l in lods:
		ms.append(_grid(cs, l[0]))
	for j in C:
		for i in C:
			var x := -S*.5 + (i+.5)*cs
			var z := -S*.5 + (j+.5)*cs
			var lo := 1e9
			var hi := -1e9
			for b in 9:
				for a in 9:
					var y := H[clampi(j*64+b*8,0,N-1)*N + clampi(i*64+a*8,0,N-1)]
					lo = minf(lo, y)
					hi = maxf(hi, y)
			if hi < -4.5:
				continue
			for k in 3:
				var mi := MeshInstance3D.new()
				mi.mesh = ms[k]
				mi.material_override = mat
				mi.position = Vector3(x, 0, z)
				mi.custom_aabb = AABB(Vector3(-cs*.5, lo-14, -cs*.5), Vector3(cs, hi-lo+24, cs))
				mi.visibility_range_begin = lods[k][1]
				mi.visibility_range_end = lods[k][2]
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				add_child(mi)
func _grid(cs: float, n: int) -> ArrayMesh:
	var v := PackedVector3Array()
	var ix := PackedInt32Array()
	var w := n + 3
	for j in w:
		for i in w:
			var a := clampi(i-1, 0, n)
			var b := clampi(j-1, 0, n)
			var sk := -7.0 if (i == 0 or j == 0 or i == w-1 or j == w-1) else 0.0
			v.append(Vector3((float(a)/n-.5)*cs, sk, (float(b)/n-.5)*cs))
	for j in w-1:
		for i in w-1:
			var k := j*w+i
			ix.append_array([k, k+1, k+w, k+1, k+w+1, k+w])
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m
# ---- chalk horse: R = where the figure is, G = how much has been blown clean
const CW := 384
const CH := 256
func chalk_uv(x: float, z: float) -> Vector2:
	return Vector2((x + 395.0) / 96.0 * .5 + .5, (z - 112.0) / 64.0 * .5 + .5)
func _chalk() -> void:
	chalk_img = Image.create(CW, CH, false, Image.FORMAT_RG8)
	for k in info.strokes:
		var p = info.strokes[k]
		for i in p.size()-1:
			var n := 10
			for s in n:
				var t := float(s)/n
				_dab(lerpf(p[i][0], p[i+1][0], t), lerpf(p[i][1], p[i+1][1], t), 1.9, 0)
	_dab(56, 20.5, 1.2, 0)
	chalk_tex = ImageTexture.create_from_image(chalk_img)
func _dab(u: float, v: float, r: float, ch: int) -> void:
	var c := chalk_uv(-395.0 + u, 112.0 - v) * Vector2(CW, CH)
	var pr := r * CW / 192.0
	for y in range(int(c.y - pr - 2), int(c.y + pr + 3)):
		for x in range(int(c.x - pr - 2), int(c.x + pr + 3)):
			if x < 0 or y < 0 or x >= CW or y >= CH:
				continue
			var a := clampf(pr + .8 - Vector2(x + .5, y + .5).distance_to(c), 0, 1.0)
			var q := chalk_img.get_pixel(x, y)
			if ch == 0:
				q.r = maxf(q.r, a)
			else:
				q.g = maxf(q.g, a)
			chalk_img.set_pixel(x, y, q)
func chalk_clean(x: float, z: float, r: float) -> void:
	_dab(x + 395.0, 112.0 - z, r, 1)
	chalk_tex.update(chalk_img)
func chalk_dab(x: float, z: float, r: float) -> void:
	_dab(x + 395.0, 112.0 - z, r, 1)
func chalk_push() -> void:
	chalk_tex.update(chalk_img)
func surface_y(x: float, z: float) -> float:
	return maxf(ground(x, z), water_at(x, z))
func chalk_all() -> void:
	for y in CH:
		for x in CW:
			var q := chalk_img.get_pixel(x, y)
			q.g = 1
			chalk_img.set_pixel(x, y, q)
	chalk_tex.update(chalk_img)
# ---- plants
func build_plants() -> void:
	for kind in ["pine", "amber", "birch", "oak", "bush", "rock", "reed"]:
		var d := FileAccess.get_file_as_bytes("res://data/sc_%s.bin" % kind).to_float32_array()
		var cells := {}
		var cz := 100.0
		for i in range(0, d.size(), 6):
			var key := Vector2i(floori(d[i]/cz), floori(d[i+2]/cz))
			if not cells.has(key):
				cells[key] = []
			cells[key].append(i)
		var tree: bool = kind in ["pine", "amber", "birch", "oak"]
		var mat := Lib.smat("foliage", {"sway": 0.0 if kind == "rock" else (1.0 if tree else .7), "rock": 1.0 if kind == "rock" else 0.0})
		for key in cells:
			var c := Vector3((key.x+.5)*cz, 0, (key.y+.5)*cz)
			var ids: Array = cells[key]
			var y0: float = d[ids[0]+1]
			c.y = y0
			for l in (2 if tree else 1):
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.use_custom_data = true
				mm.use_colors = true
				mm.mesh = Lib.mesh(kind + ("_far" if l == 1 else ""))
				mm.instance_count = ids.size()
				for q in ids.size():
					var i: int = ids[q]
					var b := Basis(Vector3.UP, d[i+3]).scaled(Vector3.ONE * d[i+4] * Vector3(1, .9 + .25*d[i+5], 1))
					mm.set_instance_transform(q, Transform3D(b, Vector3(d[i], d[i+1], d[i+2]) - c))
					mm.set_instance_custom_data(q, Color(d[i+5], 0, 0, 0))
					mm.set_instance_color(q, Color.WHITE)
				var mi := MultiMeshInstance3D.new()
				mi.multimesh = mm
				mi.material_override = mat
				mi.position = c
				mi.set_meta("k", [kind, l])
				veg.append(mi)
				add_child(mi)
	_veg_range()
	_build_grass()
func _veg_range() -> void:
	var near: float = [120.0, 170.0, 230.0][quality]
	for m in veg:
		var k = m.get_meta("k")
		var tree: bool = k[0] in ["pine", "amber", "birch", "oak"]
		if tree:
			if k[1] == 0:
				m.visibility_range_end = near
				m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			else:
				m.visibility_range_begin = near
				m.visibility_range_end = 1700
				m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		else:
			m.visibility_range_end = 520 if k[0] == "rock" else near + 40
			m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if k[0] == "rock" else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
func set_quality(q: int) -> void:
	quality = q
	if veg.size() > 0:
		_veg_range()
		_build_grass()
func _build_grass() -> void:
	for g in [grass, tulips]:
		if g:
			g.queue_free()
	grass = _gr("grass", [16000, 42000, 80000][quality], [70.0, 90.0, 110.0][quality], 0.0)
	tulips = _gr("tulip", [6000, 16000, 30000][quality], [70.0, 90.0, 110.0][quality], 1.0)
func _gr(n: String, cnt: int, T: float, tl: float) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.use_colors = true
	mm.mesh = Lib.mesh(n)
	mm.instance_count = cnt
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for i in cnt:
		mm.set_instance_transform(i, Transform3D())
		mm.set_instance_custom_data(i, Color(r.randf(), r.randf(), r.randf(), r.randf()))
		mm.set_instance_color(i, Color.WHITE)
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.material_override = Lib.smat("grass", {"T": T, "tulip": tl}, "%s%d" % [n, int(T)])
	mi.custom_aabb = AABB(Vector3(-2000,-100,-2000), Vector3(4000,800,4000))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	return mi
# ---- water & sky
func build_water_sky() -> void:
	var pm := PlaneMesh.new()
	pm.size = Vector2(7000, 7000)
	var w := MeshInstance3D.new()
	w.mesh = pm
	w.material_override = Lib.smat("water", {"level": 0.0}, "sea")
	add_child(w)
	var lk := PlaneMesh.new()
	lk.size = Vector2(230, 170)
	var l := MeshInstance3D.new()
	l.mesh = lk
	l.position = Vector3(-75, 22.4, -150)
	l.material_override = Lib.smat("water", {"level": 22.4}, "lake")
	add_child(l)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rv = info.river
	var prev := []
	for i in rv.size():
		var p := Vector3(rv[i][0], rv[i][1]+.35, rv[i][2])
		var q: Array = rv[mini(i+1, rv.size()-1)]
		var o: Array = rv[maxi(i-1, 0)]
		var d := Vector3(q[0]-o[0], 0, q[2]-o[2]).normalized()
		var s := d.cross(Vector3.UP) * 6.5
		var cur := [p - s, p + s]
		if i > 0:
			for v in [prev[0], cur[0], prev[1], prev[1], cur[0], cur[1]]:
				st.add_vertex(v)
		prev = cur
	var r := MeshInstance3D.new()
	r.mesh = st.commit()
	var rm: ShaderMaterial = Lib.smat("water", {"river": 1.0}, "river")
	r.material_override = rm
	add_child(r)
	var sm := SphereMesh.new()
	sm.radius = 3200
	sm.height = 6400
	sm.radial_segments = 48
	sm.rings = 24
	sky = MeshInstance3D.new()
	sky.mesh = sm
	sky.material_override = Lib.smat("sky")
	sky.extra_cull_margin = 9000
	sky.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(sky)
# ---- solid props
func solid(n: String, pos: Vector3, yaw := 0.0, sc := 1.0, mat: Material = null) -> MeshInstance3D:
	var mi := Lib.inst(n, mat, self, pos, yaw, sc)
	collide(mi)
	return mi
var shapes := {}
func collide(mi: MeshInstance3D) -> void:
	var sh: Shape3D = shapes.get(mi.mesh)
	if sh == null:
		sh = mi.mesh.create_trimesh_shape()
		(sh as ConcavePolygonShape3D).backface_collision = true
		shapes[mi.mesh] = sh
	var cs := CollisionShape3D.new()
	cs.shape = sh
	body.add_child(cs)
	cs.global_transform = mi.global_transform
func perch(p: Vector3, nm := "") -> void:
	perches.append({"p": p, "n": nm})
func flat_y(x: float, z: float, r: float) -> float:
	var m := 1e9
	for a in 8:
		m = minf(m, ground(x + cos(a*.785)*r, z + sin(a*.785)*r))
	return maxf(m, .5)
func house(t: String, x: float, z: float, deg: float, vane := false) -> MeshInstance3D:
	var y := flat_y(x, z, 4.0)
	var m := solid("house_" + t, Vector3(x, y, z), deg_to_rad(deg), 1.0, Lib.smat("prop", {"house": 1.0}, "house"))
	lights.append(m)
	var top: float = {"a": 8.9, "b": 11.2, "c": 8.8, "d": 11.4, "e": 9.1, "f": 11.4}[t]-1.3
	perch(Vector3(x, y + top + .25, z))
	smoke_at.append(m.global_transform * Vector3(1.7, top + .9, -2.3))
	return m
func build_town() -> void:
	var c: Array = sites.steeple
	lights.append(solid("church", Vector3(c[0], c[1], c[2] - 5.2), 0.0, 1.0, Lib.smat("prop", {"house": 1.0}, "house")))
	Lib.inst("vanepost", null, self, Vector3(c[0], c[1] + 30.7, c[2]))
	for h in [["a",-22,342,75],["b",-14,362,40],["d",2,374,14],["f",58,362,-35],["e",70,344,-65],["b",64,322,-100],["c",42,306,-160],["a",20,312,180],["d",-42,322,60],["f",-52,342,85],["e",-40,366,50],["a",92,330,-80],["b",88,356,-60],["c",-72,316,30],["a",112,306,-120],["e",-88,342,70],["d",60,292,-150],["f",-60,296,20]]:
		house(h[0], h[1], h[2], h[3])
	for p in [[14,330],[30,352],[6,350],[36,330],[-6,318],[46,374],[28,380],[-30,330],[78,334],[-62,330],[-10,306],[100,318],[-95,318]]:
		lamp(p[0], p[1])
	solid("well", at(22, 340))
	solid("stall", at(12, 342), .5)
	solid("stall", at(30, 334), -2.2)
	Lib.inst("sign", null, self, at(16, 322), .4)
	for i in 9:
		solid("crate" if i % 3 else "barrel", at(34 + i*2.1, 383 - (i % 2)*2.0), i*.7)
	for k in 9:
		solid("pier", Vector3(40, 1.55, 392 + k*5.0))
	for k in 5:
		solid("pier", Vector3(75, 1.55, 385 + k*5.0))
	for b in [["boat",47,402,.2],["boat_red",32,412,-.2],["rowboat",46,418,1.2],["boat",84,396,.1],["boat_red",66,404,3.0],["rowboat",36,396,.4]]:
		boat(b[0], b[1], b[2], b[3])
	for b in [[150,520,1.2],[40,560,.4],[-80,540,2.2],[250,600,.7],[-10,650,1.9],[320,470,2.7],[-190,500,.3],[90,700,1.1],[-330,560,2.0]]:
		var m := boat("boat", b[0], b[1], b[2], 1.6)
		var s := Lib.inst("sail", Lib.smat("prop", {"sway": .5}, "sail"), m, Vector3(0,0,-.7))
	for i in 14:
		Lib.inst("fence", null, self, at(-70 + i*3.0, 300 + sin(i*.6)*2.0), -.1)
func lamp(x: float, z: float) -> void:
	var l := solid("lamp", at(x, z))
	lights.append(l)
	perch(at(x, z, 4.05))
var boats: Array = []
func boat(n: String, x: float, z: float, yaw: float, sc := 1.0) -> MeshInstance3D:
	var m := Lib.inst(n, null, self, Vector3(x, 0, z), yaw, sc)
	boats.append([m, x*.37])
	collide(m)
	perch(Vector3(x, (7.4 if n == "boat" else 6.3)*sc, z) + m.basis * Vector3(0,0,-.7) if n != "rowboat" else Vector3(x,.7,z))
	return m
func build_country() -> void:
	# mills
	for i in 3:
		var s := site("mill%d" % (i+1))
		var yaw: float = [.5, -.4, -1.1][i]
		lights.append(solid("mill", s, yaw, 1.0, Lib.smat("prop", {"house": 1.0}, "house")))
		var h := Node3D.new()
		h.position = s + Basis(Vector3.UP, yaw) * Vector3(0, 15.4, 4.3)
		h.rotation.y = yaw
		add_child(h)
		var sl := Lib.inst("mill_sails", null, h)
		spinners.append({"node": sl, "speed": 0.0, "id": "mill%d" % i, "home": h})
		perch(s + Vector3(0, 16.9, 0))
	house("c", 292, 178, 160)
	house("e", 520, 262, -40)
	house("a", 470, 88, 200)
	house("e", 350, 235, 90)
	solid("barn", site("barn"), 2.5, 1.0, Lib.smat("prop", {"house": 1.0}, "house"))
	lights.append(solid("barn", site("farm"), -.6, 1.0, Lib.smat("prop", {"house": 1.0}, "house")))
	house("c", -232, 262, 120)
	house("a", -282, 296, 60)
	for i in 14:
		solid("hay", at(-300 + (i*37) % 110, 300 - (i*23) % 60), i, .9)
	for i in 5:
		solid("hay", at(232 + i*6.5, 288 + (i%2)*5), i)
	solid("bridge", at(136, 285, 0) + Vector3(-20, 0, 6) , -.4) if false else null
	# walls on the downs
	for i in 60:
		var t := i/60.0
		var x := -300 - 200*t
		var z := 210 + sin(t*7)*22 - 30*t
		var nx := -300 - 200*(t+.01)
		var nz := 210 + sin((t+.01)*7)*22 - 30*(t+.01)
		Lib.inst("wall", null, self, at(x, z, -.1), -atan2(nz-z, nx-x), 1.12)
	# organ cliffs
	var r := RandomNumberGenerator.new()
	r.seed = 9
	for i in 46:
		var a := r.randf_range(-1.75, 1.75)
		var rad := r.randf_range(66, 104)
		var x := -585 + cos(a)*rad*1.0
		var z := -330 + sin(a)*rad*1.15
		solid("basalt%d" % (i%3), Vector3(x, maxf(ground(x, z) - 3.0, -2.5), z), r.randf()*6.0, r.randf_range(.7, 1.5))
	for i in 10:
		var a := r.randf_range(2.2, 4.4)
		solid("basalt%d" % (i%3), Vector3(-600 + cos(a)*r.randf_range(60, 130), -2, -330 + sin(a)*r.randf_range(80, 170)), r.randf()*6, r.randf_range(.7, 1.7))
	# lighthouse / observatory / wreck shore
	lights.append(solid("lighthouse", site("lighthouse")))
	perch(site("lighthouse", 26.7), "light")
	lights.append(solid("observatory", site("observatory")))
	perch(site("observatory", 16.35), "observatory")
	house("b", 150, 652, 60)
	for p in [[-80,-78],[-60,-96],[-440,-300],[270,-140],[400,-280],[-100,-292],[112,-366],[250,250],[300,166],[-250,285],[-330,226]]:
		lamp(p[0], p[1])
	solid("bell", site("camp"), .4)
	storm = Storm.new()
	add_child(storm)
	storm.build(self)
func refresh_perches() -> void:
	pass
func tick(dt: float, cam: Vector3, live_fn: Callable) -> void:
	sky.position = cam
	for s in spinners:
		s.node.rotation.z += s.speed * dt
	for b in boats:
		var t: float = Time.get_ticks_msec()*.001 + b[1]
		var l: float = live_fn.call(b[0].position)
		b[0].rotation.z = sin(t*1.1)*.05*l
		b[0].position.y = sin(t*.9)*.18*l
