class_name Stage
extends Node3D
# 把 Sim 画出来：建筑、人偶、子弹、碎片、镜头、打击反馈
var L: Level; var sim: Sim; var theme := {}; var rigs := {}; var wallm := {}; var doorn := {}; var items := {}; var lights := []
var cam := Camera3D.new(); var cam_p := Vector2.ZERO; var trauma := 0.0; var kickv := Vector2.ZERO; var roll := 0.0; var look := 0.0; var zoom := 1.0; var shake_k := 1.0
var flash_k := 1.; var pnode := []; var stat := Node3D.new(); var dyn := Node3D.new(); var t := 0.0; var aim := Vector2.ZERO; var hero_head := "stock"
var bm: MultiMeshInstance3D; var bn := 0
var chips := []; var cm: MultiMeshInstance3D; var ci := 0; const CN := 1400
var splat: MultiMeshInstance3D; var si := 0; const SN := 1600
var drops := []; var dmm: MultiMeshInstance3D; const DN := 260
var debris := []; var flashes := []; var pops := []; var rings := []; var fnodes := {}; var lightp := []; var tracers := []
var voidm: ShaderMaterial; var radar := false; var cross := Vector2.ZERO; var sfx: Callable = func(_n, _p, _v = 1., _r = 1.): pass
var font: Font = load("res://fonts/bangers.woff2"); var focus = null; var carn: Node3D; var car_t := -1.0; var exit_n: Node3D; var beat := 0.0; var smooth_ts := 1.0
var rs := RandomNumberGenerator.new(); var _blood := 1.0; var fancy := true; var fr := 1.
static var splat_tex: Texture2D
func _ready():
	add_child(stat); add_child(dyn); add_child(cam); cam.fov = 34; cam.current = true; cam.far = 90
	var q := MeshInstance3D.new(); q.mesh = QuadMesh.new(); q.extra_cull_margin = 9999; var im := ShaderMaterial.new(); im.shader = load("res://shaders/ink.gdshader"); q.material_override = im; cam.add_child(q); q.position.z = -1; q.cast_shadow = 0; im.render_priority = 50
	bm = _mm(_bullet_mesh(), _un(Color.WHITE, true), 200, true); cm = _mm(_chip_mesh(), _cmat(), CN, true); dmm = _mm(_ball(), _cmat(), DN, true)
	var qm := PlaneMesh.new(); qm.size = Vector2(1, 1); var sm := ShaderMaterial.new(); sm.shader = Shader.new(); sm.shader.code = "shader_type spatial; render_mode unshaded, depth_draw_never, shadows_disabled; uniform sampler2D tex: filter_linear_mipmap; varying flat vec4 c; void vertex(){ c = INSTANCE_CUSTOM; UV = (UV + vec2(mod(INSTANCE_CUSTOM.a*8.0,4.0) - fract(INSTANCE_CUSTOM.a*8.0), floor(INSTANCE_CUSTOM.a*8.0/4.0)))*vec2(0.25,0.5); } void fragment(){ float a = texture(tex, UV).r; ALBEDO = c.rgb * mix(0.82, 1.0, smoothstep(0.45,0.8,a)); ALPHA = smoothstep(0.35, 0.42, a); }"
	sm.set_shader_parameter("tex", _splats()); splat = _mm(qm, sm, SN, false); splat.cast_shadow = 0
	for i in 3:
		var l := OmniLight3D.new(); l.omni_range = 7.; l.light_energy = 0.; l.shadow_enabled = i == 0; add_child(l); flashes.append([l, 0.])
func _un(c: Color, vc := false, add := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = c; m.vertex_color_use_as_albedo = vc
	if add: m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	return m
func _cmat() -> ShaderMaterial:
	var s := ShaderMaterial.new(); s.shader = Shader.new(); s.shader.code = load("res://shaders/toon.gdshader").code.replace("vec4 c = col;", "vec4 c = COLOR;"); return s
func _mm(mesh: Mesh, mat: Material, n: int, cols: bool) -> MultiMeshInstance3D:
	var o := MultiMeshInstance3D.new(); var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_colors = cols; m.use_custom_data = not cols; m.mesh = mesh; m.instance_count = n
	for i in n: m.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
	o.multimesh = m; o.material_override = mat; o.custom_aabb = AABB(Vector3(-100, -10, -100), Vector3(300, 40, 300)); add_child(o); return o
func _bullet_mesh() -> Mesh:
	var m := CapsuleMesh.new(); m.radius = .055; m.height = .62; m.radial_segments = 8; m.rings = 2; return m
func _ball() -> Mesh:
	var m := SphereMesh.new(); m.radius = .5; m.height = 1.; m.radial_segments = 10; m.rings = 5; return m
func _chip_mesh() -> Mesh:
	var m := PrismMesh.new(); m.size = Vector3(1, .9, .22); return m
static func _splats() -> Texture2D:
	if splat_tex: return splat_tex
	# 八种溅墨形状，两行四列
	var S := 128; var im := Image.create(S * 4, S * 2, false, Image.FORMAT_R8); var r := RandomNumberGenerator.new(); r.seed = 9
	for k in 8:
		var bl := []; var long := k >= 4
		for i in 5: bl.append([Vector2(r.randf_range(-.12, .12), r.randf_range(-.12, .12)), r.randf_range(.1, .2)])
		for i in 22:
			var a := r.randf() * TAU; var d := r.randf_range(.16, .42); var v := Vector2.from_angle(a) * d
			if long: v = Vector2(r.randf_range(-.1, .46), 0) + Vector2(0, r.randf_range(-.13, .13)) * (1. - v.length())
			bl.append([v, r.randf_range(.018, .07) * (1.2 - d)])
			if i % 3 == 0 and not long: for j in 4: bl.append([v * (j / 4.), .035])
		var ox := (k % 4) * S; var oy := (k / 4) * S
		for y in S:
			for x in S:
				var q := Vector2(x + .5, y + .5) / S - Vector2(.5, .5); var f := 0.
				if long: q.x += .02
				for b in bl: var e: float = q.distance_squared_to(b[0]) / (b[1] * b[1]); if e < 4.: f += (1. - e / 4.) * (1. - e / 4.) * .85
				if maxf(absf(q.x), absf(q.y)) > .485: f = 0.
				im.set_pixel(ox + x, oy + y, Color(minf(f, 1.), 0, 0))
	im.generate_mipmaps(); splat_tex = ImageTexture.create_from_image(im); return splat_tex
static func v3(p: Vector2, y := 0.) -> Vector3: return Vector3(p.x, y, p.y)
# ---------- 建筑 ----------
func build(level: Level, th: String):
	L = level; theme = Themes.T.get(th, Themes.T.proving)
	for c in stat.get_children(): c.queue_free()
	wallm.clear(); doorn.clear(); lightp.clear(); lights.clear(); pad = null; plight = null; tapen = null; dark = false
	var we := WorldEnvironment.new(); var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color(theme.a); e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color(theme.amb); e.ambient_light_energy = .5; e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	e.glow_enabled = true; e.glow_intensity = .55; e.glow_strength = 1.; e.glow_hdr_threshold = 1.05; e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN; we.environment = e; stat.add_child(we)
	var sun := DirectionalLight3D.new(); sun.rotation_degrees = Vector3(-58, 34, 0); sun.shadow_enabled = true; sun.light_color = Color(theme.sun); sun.light_energy = 1.05; sun.directional_shadow_max_distance = 48; sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; sun.shadow_opacity = .92; stat.add_child(sun)
	var vp := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2(220, 220); vp.mesh = pm; vp.position = Vector3(L.w / 2., -.55, L.h / 2.); voidm = ShaderMaterial.new(); voidm.shader = load("res://shaders/void.gdshader"); voidm.set_shader_parameter("a", Color(theme.a)); voidm.set_shader_parameter("b", Color(theme.b)); vp.material_override = voidm; stat.add_child(vp)
	# 地面
	var cells := {}
	for y in L.h:
		for x in L.w:
			var c := L.cell(x, y)
			if c == ".": continue
			if not cells.has(c): cells[c] = []
			cells[c].append(Vector2i(x, y))
	for c in cells:
		var ty: String = L.rooms.get(c, {type="hall"}).type; var rd: Dictionary = Themes.R.get(ty, Themes.R.hall); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); st.set_normal(Vector3.UP); var mid := Vector2.ZERO
		for q in cells[c]:
			mid += Vector2(q) + Vector2(.5, .5)
			for o in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: st.add_vertex(Vector3(q.x + o[0], 0, q.y + o[1]))
		var mi := MeshInstance3D.new(); mi.mesh = st.commit(); var fm := ShaderMaterial.new(); fm.shader = load("res://shaders/floor.gdshader"); fm.set_shader_parameter("kind", rd.k)
		for k in ["a", "b", "c"]: fm.set_shader_parameter(k, Color(rd[k]))
		mi.material_override = fm; stat.add_child(mi)
		# 一间一盏灯，大房间多几盏
		var n := maxi(1, int(round(cells[c].size() / 55.))); var cs: Array = cells[c]
		for i in n:
			var p := mid / cs.size() if n == 1 else Vector2(cs[int((i + .5) * cs.size() / n)]) + Vector2(.5, .5)
			var l := OmniLight3D.new(); l.position = v3(p, 2.6); l.omni_range = clampf(sqrt(cs.size() / float(n)) * .95 + 1.5, 4., 9.); l.light_color = Color(rd.l); l.light_energy = .38; l.omni_attenuation = .8; stat.add_child(l); lights.append(l)
	_walls(); carn = null; pnode = []
	for q in L.props:
		var o := Rig.inst("res://models/props/%s.glb" % q.id); o.position = v3(q.p); o.rotation.y = -q.rot; stat.add_child(o); pnode.append(o)
		if q.id == "roxanne" and not L.car.is_empty(): carn = o
		if not L.car.is_empty() and carn == o: _rubble()
		if q.light: lightp.append({n=o, p=q.p, v=Vector2.ZERO, w=0., home=q.p, rot=o.rotation.y})
func _rubble():
	var c: Dictionary = L.car; var d: Vector2 = c.d; var e: Vector2 = c.p - d * 1.15
	for i in 26:
		var o := e + d * rs.randf_range(-.6, 2.2) + d.orthogonal() * (rs.randf_range(1.05, 1.9) * (1. if i % 2 else -1.)); var s := rs.randf_range(.1, .34); if L.cell(int(floor(o.x)), int(floor(o.y))) == ".": continue
		var m := _add(stat, Vector3(s, s * .6, s * .8), v3(o, s * .25), Mats.flat([Color("f4e6c8"), Color(theme.wall), Color("d8bf90")][i % 3], .8)); m.rotation = Vector3(rs.randf(), rs.randf() * 6., rs.randf())
var intro := -1.
func start_intro():
	intro = 0.; carn.visible = true; rigs[sim.pl.id].visible = false
func _box(sz: Vector3, m: Material) -> Array: var b := BoxMesh.new(); b.size = sz; return [b, m]
func _walls():
	var side := Mats.flat(Color(theme.wall), .8); var cap := Mats.flat(Color("fbf7ea"), .9, .12); var base := Mats.flat(Color(theme.wall).darkened(.45), .8); var dc := Mats.flat(Color("ffcb1f"), .8); var dk := Mats.flat(Color("1b1b26"), .8); var dw := Mats.flat(Color("e8d3a8"), .9); var steel := Mats.flat(Color("c9ceda"), .3)
	var glass := StandardMaterial3D.new(); glass.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; glass.albedo_color = Color(.45, .95, 1., .34); glass.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	var H := 1.15; var solid := []
	for k in 2:
		for y in (L.h if k == 0 else L.h + 1):
			for x in (L.w + 1 if k == 0 else L.w):
				var ty := L.gv(x, y) if k == 0 else L.gh(x, y); if ty == 0: continue
				var tr := Transform3D(Basis(Vector3.UP, PI / 2 if k == 0 else 0.), Vector3(x, 0, y + .5) if k == 0 else Vector3(x + .5, 0, y))
				if ty == Level.SOLID: solid.append(tr); continue
				var n := Node3D.new(); n.transform = tr; stat.add_child(n)
				if ty == Level.GLASS:
					wallm[[k, x, y]] = n; _add(n, Vector3(1.0, .3, .16), Vector3(0, .15, 0), side); _add(n, Vector3(1.0, .05, .18), Vector3(0, .32, 0), cap); var g := _add(n, Vector3(1., .72, .035), Vector3(0, .7, 0), glass); g.name = "break"; g.cast_shadow = 0; var tp := _add(n, Vector3(1.0, .05, .07), Vector3(0, 1.08, 0), Mats.flat(Color("5ff0ff"), .3, .5)); tp.name = "break2"
				elif ty == Level.DRY:
					wallm[[k, x, y]] = n; var a := _add(n, Vector3(1.0, H, .13), Vector3(0, H / 2, 0), dw); a.name = "break"
					var g2 := Node3D.new(); g2.name = "break2"; n.add_child(g2)
					for i in 5: _add(g2, Vector3(.2, .03, .17), Vector3(-.4 + i * .2, H + .01, 0), dc if i % 2 else dk)
					for s in [-1, 1]: _add(g2, Vector3(.05, .5, .01), Vector3(.08 * s, .62, .07 * s), dk, .5 * s); _add(g2, Vector3(.04, .34, .01), Vector3(-.12 * s, .5, .07 * s), dk, -.8 * s); _add(g2, Vector3(.04, .3, .01), Vector3(.2 * s, .82, .07 * s), dk, 1.1 * s)
				elif ty == Level.DOOR:
					var pv := Node3D.new(); pv.position = Vector3(-.46, 0, 0); n.add_child(pv); _add(pv, Vector3(.9, 1.02, .075), Vector3(.46, .52, 0), Mats.flat(Color(theme.door), .5)); _add(pv, Vector3(.9, .035, .1), Vector3(.46, 1.05, 0), cap); _add(pv, Vector3(.06, .06, .2), Vector3(.82, .55, 0), steel)
					for s in [-1, 1]: _add(n, Vector3(.08, H, .2), Vector3(.5 * s, H / 2, 0), dk)
					doorn[[k, x, y]] = {n=pv, a=0., to=0., v=0.}
	for d in [[Vector3(1.13, H, .13), H / 2, side], [Vector3(1.17, .07, .17), H + .02, cap], [Vector3(1.14, .13, .155), .065, base]]:
		var b := BoxMesh.new(); b.size = d[0]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = b; mm.instance_count = solid.size(); var i := 0
		for tr in solid: mm.set_instance_transform(i, tr.translated(Vector3(0, d[1], 0))); i += 1
		var o := MultiMeshInstance3D.new(); o.multimesh = mm; o.material_override = d[2]; stat.add_child(o)
func _add(par: Node3D, sz: Vector3, at: Vector3, m: Material, rz := 0.) -> MeshInstance3D:
	var o := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = sz; o.mesh = b; o.material_override = m; o.position = at; o.rotation.z = rz; par.add_child(o); return o
# ---------- 开局 ----------
func reset(s: Sim, keep_mess := false):
	sim = s; for o in pnode: o.visible = true
	for k in rigs: rigs[k].queue_free()
	for k in items: items[k].queue_free()
	for d in debris: d.n.queue_free()
	for k in pops: k.n.queue_free()
	for k in fnodes: fnodes[k].queue_free()
	for r in rings: r.n.queue_free()
	if _al: _al.visible = false
	for k in helpers: helpers[k].queue_free()
	for o in lobn: o.queue_free()
	helpers.clear(); lobn.clear()
	rigs.clear(); items.clear(); debris.clear(); pops.clear(); fnodes.clear(); rings.clear(); chips.clear(); drops.clear(); ci = 0; tracers.clear()
	for i in CN: cm.multimesh.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
	for i in DN: dmm.multimesh.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
	if not keep_mess:
		for i in SN: splat.multimesh.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
		si = 0
	for e in wallm: for c in wallm[e].get_children(): if String(c.name).begins_with("break"): c.visible = true
	for e in doorn: doorn[e].a = 0.; doorn[e].to = 0.; doorn[e].v = 0.; doorn[e].n.rotation.y = 0.
	for l in lightp: l.p = l.home; l.v = Vector2.ZERO; l.w = 0.; l.n.position = v3(l.home); l.n.rotation = Vector3(0, l.rot, 0)
	cam_p = sim.pl.pos; trauma = 0.; kickv = Vector2.ZERO; smooth_ts = 1.
	for a in sim.actors: _rig(a)
	for it in sim.items: _item(it)
func _rig(a) -> Rig:
	var g := Rig.new(); dyn.add_child(g)
	if a.t == "R": g.setup("roxanne"); rigs[a.id] = g; return g
	if a.team == 0: g.setup("dent", sim.head)
	elif a.boss != null: g.setup(a.boss.model); g.scale = Vector3.ONE * a.boss.scale
	else:
		var m: String = Defs.E[a.t].m
		if a.t == "g" and a.id % 3 == 0: m = "suit_b"
		if a.cust != "": m = a.cust
		g.setup(m)
	if a.shield: g.add_shield()
	if a.extra > 0: g.crown = _halo(g)
	rigs[a.id] = g; return g
func _item(it) -> Node3D:
	var n := Node3D.new(); var o := Rig.inst("res://models/weapons/%s.glb" % it.w); n.add_child(o); o.rotation.z = PI / 2; o.scale *= 1.18; dyn.add_child(n); items[it.id] = n; return n
func _halo(g) -> Node3D:
	var n := MeshInstance3D.new(); var m := TorusMesh.new(); m.inner_radius = .46; m.outer_radius = .56; m.rings = 24; m.ring_segments = 4; n.mesh = m; n.material_override = _un(Color(2.2, 1.6, .3)); n.cast_shadow = 0; g.add_child(n); n.position.y = .05; return n
# ---------- 帮手、投掷物和落点 ----------
var helpers := {}; var lobn := []; var dark := false; var plight: OmniLight3D; var tapen: Node3D
func _help(k: String, mk: Callable) -> Node3D:
	if not helpers.has(k): var n: Node3D = mk.call(); dyn.add_child(n); helpers[k] = n
	helpers[k].visible = true; return helpers[k]
func _extras(dt: float):
	for k in helpers: helpers[k].visible = false
	if sim.pl.alive:
		var pp: Vector2 = sim.pl.pp.lerp(sim.pl.pos, fr); var ns := sim.nsaw()
		for i in ns: var n := _help("s%d" % i, func(): var o := Rig.inst("res://models/heads/blade.glb"); return o); n.position = v3(pp + sim.saw_pos(i, ns) - sim.pl.pos, .75); n.rotation.y += dt * 22.; n.scale = Vector3.ONE * (1. + .3 * sim.has("saw_big"))
		var nd := sim.nd()
		for i in nd: var n := _help("d%d" % i, _mkdrone); n.position = v3(sim.drone_pos(i, nd), 1.75 + .08 * sin(t * 6. + i)); n.rotation.y = -sim.pl.ang - PI / 2; for c in n.get_children(): if c.has_meta("rot"): c.rotation.y += dt * 40.
		for i in sim.plates: var n := _help("p%d" % i, func(): var o := Node3D.new(); _add(o, Vector3(.62, .8, .07), Vector3(0, .85, 0), Mats.flat(Color("5ff0ff"), .2, .5)); _add(o, Vector3(.5, .1, .09), Vector3(0, .85, 0), Mats.flat(Color("ffcb1f"), .3)); return o); var an := -sim.time * 2.2 + TAU * i / maxi(1, sim.plates); n.position = v3(pp + Vector2.from_angle(an) * .95); n.rotation.y = -an + PI / 2
	if sim.boss != null and sim.boss.plates > 0:
		for i in sim.boss.plates: var n := _help("b%d" % i, func(): var o := Node3D.new(); _add(o, Vector3(.62, .8, .07), Vector3(0, .85, 0), Mats.flat(Color("ff3b4e"), .2, .6)); return o); var an: float = sim.time * 2.4 + TAU * i / sim.boss.plates; n.position = v3(sim.boss.a.pos + Vector2.from_angle(an) * 1.); n.rotation.y = -an + PI / 2
	for i in sim.pets.size():
		var q: Dictionary = sim.pets[i]; var g: Rig = _help("pet%d" % i, func(): return Rig.new().setup("dog")); g.position = v3((q.pp as Vector2).lerp(q.p, fr)); g.pose("idle", q.v.length(), q.ang, q.ang, dt * sim.ts, "none", false)
	if sim.adv: _gadgets(dt)
	while lobn.size() < sim.lobs.size():
		var o := Node3D.new(); dyn.add_child(o); var ringm := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = .9; tm.outer_radius = 1.; tm.rings = 28; tm.ring_segments = 4; ringm.mesh = tm; ringm.material_override = _un(Color(2.4, .3, .35)); ringm.cast_shadow = 0; o.add_child(ringm)
		var disc := MeshInstance3D.new(); var cm2 := CylinderMesh.new(); cm2.top_radius = 1.; cm2.bottom_radius = 1.; cm2.height = .01; cm2.radial_segments = 28; disc.mesh = cm2; var dm := _un(Color(1.6, .15, .25, .3)); dm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; disc.material_override = dm; disc.cast_shadow = 0; o.add_child(disc)
		var b := MeshInstance3D.new(); var bx := BoxMesh.new(); bx.size = Vector3(.34, .34, .34); b.mesh = bx; b.material_override = Mats.flat(Color("ff3fa4"), .3, .2); o.add_child(b); var c := _add(b, Vector3(.36, .36, .08), Vector3.ZERO, Mats.flat(Color("ffcb1f"), .3)); c.name = "rib"; lobn.append(o)
	for i in lobn.size():
		var o: Node3D = lobn[i]; o.visible = i < sim.lobs.size(); if not o.visible: continue
		var q: Dictionary = sim.lobs[i]; var k := clampf(q.t / q.T, 0., 1.); var rr: float = {"fire": 1.15, "pop": 1.9, "gift": 2.1, "slam": 2.6}.get(q.kind, float(q.get("r", 1.8))); o.get_child(0).position = v3(q.p1, .06); o.get_child(0).scale = Vector3(rr, 1, rr); o.get_child(1).position = v3(q.p1, .04); o.get_child(1).scale = Vector3(rr * k, 1, rr * k); o.get_child(2).visible = q.kind != "slam" and q.T > .3 and not q.has("on"); o.get_child(0).material_override.albedo_color = Color(2.4, .3, .35) if q.kind != "safe" else Color(2.2, 1.7, .3); o.get_child(1).material_override.albedo_color = Color(1.6, .15, .25, .3) if q.kind != "safe" else Color(1.5, 1.1, .2, .22); o.get_child(2).position = v3((q.p0 as Vector2).lerp(q.p1, k), (1. + sin(k * PI) * 2.6 - k * .8) if not q.has("sky") else 9. * (1. - k) + .3); o.get_child(2).rotation += Vector3(dt * 9., dt * 7., 0)
	if tapen != null and is_instance_valid(tapen): tapen.rotation.y += dt * 2.4; tapen.position.y = .55 + .1 * sin(t * 3.)
	if plight: plight.position = v3(sim.pl.pos, 2.4)
	if pad:
		for c in pad.get_children(): if c.has_meta("glow"): c.scale = Vector3.ONE * (1. + (.12 * sin(t * 6.) if sim.clear else 0.)); c.visible = sim.clear or c.has_meta("on")
var pad: Node3D
# 假人、炮塔、地雷、肥皂泡、唱片
func _gadgets(dt: float):
	for e in sim.ents:
		match e.k:
			"decoy":
				var g: Rig = _help("ent%d" % e.id, func(): return _mkdecoy(e.has("sh")))
				g.position = v3(e.p); g.scale = Vector3.ONE * (1. + .05 * sin(t * 9.) if not e.has("sh") else 1.); g.pose("idle", 0., 0., e.ang + (sin(t * 3.) * .5 if not e.has("sh") else 0.), dt, "none", false)
			"turret": var g: Rig = _help("ent%d" % e.id, func(): var r: Rig = Rig.new().setup("turret"); r.scale = Vector3.ONE * .78; return r); g.position = v3(e.p); g.pose("idle", 0., e.ang, e.ang, dt, "gun", false)
			"mine": var n := _help("ent%d" % e.id, func(): var o := Node3D.new(); _disc(o, .26, .1, Vector3(0, .05, 0), Mats.flat(Color("2b2f45"), .5)); _disc(o, .18, .06, Vector3(0, .12, 0), Mats.flat(Color("ffcb1f"), .4)); _disc(o, .07, .08, Vector3(0, .16, 0), _un(Color(3., .3, .4))); return o); n.position = v3(e.p); n.get_child(2).visible = fmod(t, .5) < .28 if e.arm <= 0. else true
	if Mods.tm(sim, "bub") > 0.:
		var n := _help("bub", func(): var m := MeshInstance3D.new(); var sp := SphereMesh.new(); sp.radius = 1.4; sp.height = 2.8; sp.radial_segments = 28; sp.rings = 14; m.mesh = sp; var mt := _un(Color(.45, .95, 1.25, .16)); mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.rim_enabled = true; m.material_override = mt; m.cast_shadow = 0; var hl := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = 1.36; tm.outer_radius = 1.44; tm.rings = 36; tm.ring_segments = 4; hl.mesh = tm; hl.material_override = _un(Color(1.4, 2.2, 2.6)); hl.cast_shadow = 0; m.add_child(hl); return m)
		n.position = v3(sim.pl.pp.lerp(sim.pl.pos, fr), .7); n.scale = Vector3(1. + .04 * sin(t * 11.), 1., 1. + .04 * cos(t * 11.))
	var i := 0
	for b in sim.bullets:
		if b.w != "disc": continue
		var n := _help("lp%d" % i, func(): var o := Node3D.new(); _disc(o, .36, .035, Vector3.ZERO, Mats.flat(Color("17131f"), .25)); _disc(o, .14, .045, Vector3.ZERO, Mats.flat(Color("ff3fa4"), .4, .8)); _add(o, Vector3(.5, .046, .03), Vector3.ZERO, Mats.flat(Color("6b6385"), .3)); return o); n.position = v3(b.pp.lerp(b.p, fr), .8); n.rotation.y += dt * 26.; i += 1
func _mkdecoy(sh: bool) -> Rig:
	var r: Rig = Rig.new().setup("dent", sim.head)
	if sh: r.set_flash(.75)
	return r
func _disc(par: Node3D, r: float, h: float, at: Vector3, m: Material):
	var n := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = r; c.bottom_radius = r; c.height = h; c.radial_segments = 20; n.mesh = c; n.material_override = m; par.add_child(n); n.position = at
func _line(a: Vector2, b: Vector2, c: Color, w := .08, l := .16):
	var n := MeshInstance3D.new(); var x := BoxMesh.new(); x.size = Vector3((b - a).length(), w, w); n.mesh = x; n.material_override = _un(c); n.cast_shadow = 0; dyn.add_child(n); n.position = v3((a + b) / 2., .95); n.rotation.y = -(b - a).angle(); var tw := n.create_tween(); tw.tween_property(n, "scale", Vector3(1, .05, .05), l); tw.tween_callback(n.queue_free)
func _mkdrone() -> Node3D:
	var o := Node3D.new(); _add(o, Vector3(.26, .12, .34), Vector3.ZERO, Mats.flat(Color("ffcb1f"), .3)); _add(o, Vector3(.1, .08, .14), Vector3(0, -.06, -.2), Mats.flat(Color("1b1b26"), .3)); _add(o, Vector3(.08, .05, .02), Vector3(0, .02, -.18), Mats.flat(Color("ff3b4e"), .3, 2.))
	for q in [[-1, -1], [1, -1], [-1, 1], [1, 1]]: var r := _add(o, Vector3(.26, .015, .04), Vector3(q[0] * .2, .09, q[1] * .18), Mats.flat(Color("fbf7ea"), .5)); r.set_meta("rot", 1)
	return o
# 楼梯口或者电梯口
func add_pad(p: Vector2, kind: String):
	pad = Node3D.new(); stat.add_child(pad); pad.position = v3(p); var y := Mats.flat(Color("ffcb1f"), .5, .3); var k := Mats.flat(Color("1b1b26"), .6); var w := Mats.flat(Color("fbf7ea"), .5)
	for i in 12: var a := i / 12. * 4.; var s := int(a); var f := fmod(a, 1.) - .5 + .125; _add(pad, Vector3(.4, .04, .12) if s % 2 == 0 else Vector3(.12, .04, .4), Vector3([f, .85, -f, -.85][s] * (1.7 if s % 2 == 0 else 1.), .02, [-.85, f, .85, -f][s] * (1.7 if s % 2 == 1 else 1.)), y if i % 2 else k)
	if kind == "stairs":
		for i in 5: _add(pad, Vector3(1.3, .12 + i * .13, .26), Vector3(0, (.12 + i * .13) / 2., .52 - i * .26), w if i % 2 else Mats.flat(Color("c9ceda"), .5)); _add(pad, Vector3(1.32, .03, .05), Vector3(0, .13 + i * .13, .64 - i * .26), y)
	else: _add(pad, Vector3(1.4, .05, 1.4), Vector3(0, .03, 0), Mats.flat(Color("c9ceda"), .4)); _add(pad, Vector3(.05, .02, 1.3), Vector3(0, .07, 0), k); for s in [-1, 1]: _add(pad, Vector3(.1, 1.1, .1), Vector3(.72 * s, .55, -.72), y)
	var g := MeshInstance3D.new(); var m := TorusMesh.new(); m.inner_radius = 1.12; m.outer_radius = 1.22; m.rings = 32; m.ring_segments = 4; g.mesh = m; g.material_override = _un(Color(2.4, 1.8, .4)); g.cast_shadow = 0; g.set_meta("glow", 1); pad.add_child(g); g.position.y = .06
func add_tape(p: Vector2):
	tapen = Node3D.new(); stat.add_child(tapen); tapen.position = v3(p, .55); _add(tapen, Vector3(.62, .1, .38), Vector3.ZERO, Mats.flat(Color("1b1b26"), .4)); _add(tapen, Vector3(.5, .11, .16), Vector3(0, .005, -.07), Mats.flat(Color("fbf7ea"), .4)); _add(tapen, Vector3(.4, .115, .04), Vector3(0, .005, -.07), Mats.flat(Color("ff3fa4"), .4, .6))
	for s in [-1, 1]: var c := MeshInstance3D.new(); var cy := CylinderMesh.new(); cy.top_radius = .065; cy.bottom_radius = .065; cy.height = .12; cy.radial_segments = 10; c.mesh = cy; c.material_override = Mats.flat(Color("c9ceda"), .3); tapen.add_child(c); c.position = Vector3(.13 * s, .005, .08)
	var h := _halo(tapen); h.material_override = _un(Color(2.2, .5, 1.6)); h.position.y = -.5
func set_dark(on: bool):
	dark = on
	if not on: return
	for c in stat.get_children(): if c is DirectionalLight3D: c.light_energy = .07; if c is WorldEnvironment: c.environment.ambient_light_energy = .1
	for c in stat.get_children(): if c is WorldEnvironment: c.environment.ambient_light_energy = .12
	for l in lights: l.light_energy = .06
	plight = OmniLight3D.new(); plight.omni_range = 8.5; plight.light_energy = 1.1; plight.light_color = Color("ffe9c0"); plight.shadow_enabled = true; stat.add_child(plight)
# ---------- 每帧 ----------
func kind_of(w: String) -> String:
	if w == "bang": return "cym"
	if Defs.W.has(w): return "none" if w == "fists" else Defs.W[w].k
	return "none"
func frame(dt: float, f: float):
	t += dt; var sdt := dt * sim.ts; smooth_ts = lerpf(smooth_ts, sim.ts, 1. - exp(-dt * 14.))
	for a in sim.actors:
		if not a.alive: continue
		if not rigs.has(a.id): _rig(a)
		var g: Rig = rigs[a.id]; var pos: Vector2 = a.pp.lerp(a.pos, f); g.position = v3(pos); g.weapon(a.wid if Defs.W.has(a.wid) else "")
		var st := "idle"; if a.t == "R": g.lean = clampf(a.vel.dot(Vector2.from_angle(a.ang).orthogonal()) * .03, -.1, .1)
		if a == sim.pl: st = "dash" if sim.dash > 0. else ("exec" if sim.execu > 0. else "idle")
		elif a.down > 0. or a.st == "dizzy": st = "down" if a.down > 0. else "wind"
		elif a.wind > 0. or a.fuse >= 0. or (a.t == "k" and a.swing > 0.): st = "wind"
		var kd := kind_of(a.wid); var an: float = a.ang
		if a == sim.pl and sim.execu <= 0. and sim.dash <= 0.: an = (aim - pos).angle() if aim.distance_to(pos) > .1 else a.ang
		if st == "dash": an = sim.dash_dir.angle()
		g.squint = a == sim.pl and sim.slow
		g.pose(st, a.vel.length() if a.launch <= 0. else 0., a.vel.angle(), an, sdt, kd, kd == "gun" and Defs.W[a.wid].get("two", false)); g.position = v3(pos, .5 * sin(clampf(a.launch, 0., .5) * TAU) if a.launch > 0. else (4.2 * sin(a.boss.air * PI) if a.boss != null and a.boss.air > 0. else 0.))
		if g.crown and a.extra <= 0: g.crown.queue_free(); g.crown = null
		if a == sim.pl and sim.airbag > 0: pass
		if g.flash > 0.: g.flash = maxf(0., g.flash - dt * 10.); g.set_flash(g.flash)
		if a.burn > 0. and rs.randf() < .4: chip(v3(pos, 1.) + Vector3(rs.randf_range(-.2, .2), 0, rs.randf_range(-.2, .2)), Vector3(0, 3, 0), Color("ff7f2a"), .16, .35)
		if a.t == "n": _laser(a, g)
		if a.boss != null and a.boss.line: _aimline(a)
		elif a.boss != null and _al: _al.visible = false
		if g.shield and not a.shield: g.shield.queue_free(); g.shield = null
	fr = f; _bullets(); _itemsf(dt); _chips(sdt); _drops(sdt); _debris(sdt); _doors(dt); _light(sdt); _pops(dt); _firesf(dt); _extras(dt); _camera(dt)
	if intro >= 0. and carn:
		intro += dt; var k := clampf(intro / .32, 0., 1.); carn.position = v3(L.car.p - L.car.d * 13. * (1. - k * k * (1.8 - .8 * k)))
		if k >= 1.:
			intro = -1.; if rigs.has(sim.pl.id): rigs[sim.pl.id].visible = true
			shake(1.); sfx.call("car_crash", L.car.p); var e: Vector2 = L.car.p - L.car.d; pop("CRAAASH!", L.car.p + L.car.d * 1.6, Color("ffcb1f"), 2., 2.2); star(e, 0, 2., Color(2, 2, 2), .7, .1)
			for i in 60: var v: Vector2 = (L.car.d as Vector2).rotated(rs.randf_range(-.9, .9)) * rs.randf_range(2, 14); chip(v3(e + L.car.d.orthogonal() * rs.randf_range(-1.2, 1.2), rs.randf_range(.2, 1.2)), Vector3(v.x, rs.randf_range(1, 7), v.y), [Color("f4e6c8"), Color(theme.wall), Color("ffcb1f")][i % 3], rs.randf_range(.12, .42))
	for q in flashes: q[1] = maxf(0., q[1] - dt * 14.); q[0].light_energy = q[1]
	if voidm: beat = maxf(0., beat - dt * 3.); voidm.set_shader_parameter("pulse", beat)
var _al: MeshInstance3D
func _aimline(a):
	if _al == null: _al = MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3.ONE; _al.mesh = b; var m := _un(Color(1.6, .25, .3, .5)); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _al.material_override = m; _al.cast_shadow = 0; add_child(_al)
	var h := sim.ray(a.pos, a.pos + Vector2.from_angle(a.ang) * 40., 0); var d: float = a.pos.distance_to(h.p); var w: float = a.r * 2. * (.35 + .65 * clampf(1. - a.boss.t / .7, 0., 1.)); _al.visible = true
	_al.transform = Transform3D(Basis(Vector3.UP, -a.ang) * Basis.from_scale(Vector3(d, .02, w)), v3((a.pos + h.p) / 2., .05))
func _laser(a, g):
	if not g.has_meta("laser"):
		var m := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3(1, 1, 1); m.mesh = b; var mt := _un(Color(2.2, .12, .3, .9)); mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.render_priority = 3; m.material_override = mt; m.cast_shadow = 0; dyn.add_child(m); g.set_meta("laser", m); g.tree_exited.connect(m.queue_free)
	var o: MeshInstance3D = g.get_meta("laser"); var from: Vector2 = a.pos + Vector2.from_angle(a.ang) * .9; var hit := sim.ray(from, from + Vector2.from_angle(a.ang) * 16., 0); var d: float = from.distance_to(hit.p)
	var w := .03 + .05 * clampf(a.aimt / .62, 0., 1.); o.visible = a.down <= 0.; o.transform = Transform3D(Basis(Vector3.UP, -a.ang).scaled(Vector3(1, 1, 1)) * Basis.from_scale(Vector3(maxf(d, .01), w, w)), v3((from + hit.p) / 2., 1.02))
func _bullets():
	var m := bm.multimesh; var i := 0
	for b in sim.bullets:
		if i >= 200: break
		var c := Color(2.2, 1.9, .7) if b.team == 0 else Color(2.4, .35, .5)
		if b.w == "flare": c = Color(3, 1.2, .3)
		if b.w == "flame": c = [Color(3, 1.6, .3), Color(3, .8, .2), Color(2.6, .4, .3)][b.id % 3]
		if b.w in ["rail", "wave"]: c = Color(.5, 2.4, 3)
		if b.w == "soda": c = Color(1.2, .5, .3) if b.id % 2 else Color(1.8, 1.6, 1.4)
		if b.w == "confetti": c = [Color(3, .5, 1.6), Color(3, 2.2, .4), Color(.4, 2.4, 2.6), Color(.8, 2.6, .5)][b.id % 4]
		if b.w in ["drone", "needle"]: c = Color(2.6, 2.4, .5)
		if b.bang > 0.: c = Color(3, 1., .3)
		if b.fx & 2: c = Color(.6, 2.4, 3.4)
		if b.fx & 1: c = Color(3.2, 1.1, .25)
		if b.w == "disc": c = Color(0, 0, 0)
		var s := 1.5 if b.team == 1 else 1.; if b.w in ["tshirt", "gl"]: s = 3.
		if b.w == "disc": s = 0.
		if b.w == "wave": s = 6.
		if b.w == "tray": s = 2.6
		if b.w == "flame": s = 2. + 5. * (.36 - b.life)
		s += b.big * 9.
		var bs := Basis(Vector3.UP, -b.v.angle() - PI / 2) * Basis(Vector3.RIGHT, PI / 2) * Basis.from_scale(Vector3(s, 1. if b.team == 0 else .8, s))
		m.set_instance_transform(i, Transform3D(bs, v3(b.pp.lerp(b.p, fr), 1.0))); m.set_instance_color(i, c); i += 1
	for j in range(i, bn): m.set_instance_transform(j, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
	bn = i
func _itemsf(dt: float):
	for it in sim.items:
		if it.gone:
			if items.has(it.id): items[it.id].queue_free(); items.erase(it.id)
			continue
		if not items.has(it.id): _item(it)
		var n: Node3D = items[it.id]; n.position = v3(it.p, .9 if it.fly > 0. else .1 + (.05 * sin(t * 4. + it.id) + .06 if it.p.distance_to(sim.pl.pos) < 1.35 else 0.)); n.rotation.y = -it.ang
		var empty: bool = Defs.W[it.w].k == "gun" and it.ammo <= 0; n.scale = Vector3.ONE * (.8 if empty else 1.)
func chip(p: Vector3, v: Vector3, c: Color, s: float, life := -1.):
	chips.append({i=ci, p=p, v=v, c=c, s=s, r=Vector3(rs.randf() * 6., rs.randf() * 6., rs.randf() * 6.), w=Vector3(rs.randf_range(-14, 14), rs.randf_range(-14, 14), 0), l=life, t=0.}); cm.multimesh.set_instance_color(ci, c); ci = (ci + 1) % CN
	if chips.size() > 420: chips.pop_front()
func _chips(dt: float):
	var keep := []
	for q in chips:
		q.t += dt; q.v.y -= 20. * dt if q.l < 0. else -3. * dt; var np: Vector3 = q.p + q.v * dt
		if q.l < 0. and np.y > .1:
			var h := sim.ray(Vector2(q.p.x, q.p.z), Vector2(np.x, np.z), 0)
			if h.hit: var vv := Vector2(q.v.x, q.v.z).bounce(h.n) * .4; q.v.x = vv.x; q.v.z = vv.y; np = q.p
		q.p = np; q.r += q.w * dt; var done := false; var s: float = q.s
		if q.l > 0.:
			s *= 1. - q.t / q.l; done = q.t >= q.l; if done: s = 0.
		elif q.p.y < .03:
			q.p.y = .03; if absf(q.v.y) > 2.5: q.v.y *= -.35; q.v.x *= .6; q.v.z *= .6; q.w *= .5
			else: done = true; q.r.x = PI / 2
		cm.multimesh.set_instance_transform(q.i, Transform3D(Basis.from_euler(q.r).scaled(Vector3.ONE * maxf(s, .0001)), q.p if s > 0. else Vector3(0, -50, 0)))
		if not done: keep.append(q)
	chips = keep
func mark(p: Vector2, c: Color, s: float, ang := -1., streak := false):
	if s > .9 and sim: p = sim.push_out(p, minf(s * .34, 1.1))[0]
	var k := (rs.randi() % 4 + (4 if streak else 0)); var a := ang if ang >= -9. and streak else rs.randf() * TAU
	splat.multimesh.set_instance_transform(si, Transform3D(Basis(Vector3.UP, -a).scaled(Vector3(s, 1, s)), v3(p, .012 + .00002 * (si % 500)))); splat.multimesh.set_instance_custom_data(si, Color(c.r, c.g, c.b, (k + .5) / 8.)); si = (si + 1) % SN
func drop(p: Vector3, v: Vector3, c: Color, s: float):
	if drops.size() < DN: drops.append({p=p, v=v, c=c, s=s})
func _drops(dt: float):
	var keep := []; var m := dmm.multimesh
	for q in drops:
		q.v.y -= 22. * dt; var np: Vector3 = q.p + q.v * dt; var h := sim.ray(Vector2(q.p.x, q.p.z), Vector2(np.x, np.z), 0)
		if h.hit: q.v.x *= -.15; q.v.z *= -.15; np = q.p
		q.p = np
		if q.p.y < .02: mark(Vector2(q.p.x, q.p.z), q.c, q.s * rs.randf_range(4.5, 9.))
		else: keep.append(q)
	for i in keep.size(): var q = keep[i]; m.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ONE * q.s * 1.6), q.p)); m.set_instance_color(i, q.c)
	for i in range(keep.size(), drops.size()): m.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3(0, -50, 0)))
	drops = keep
func burst(p: Vector2, dir: Vector2, c: Color, n: int, pw := 1.):
	for i in n:
		var a := dir.rotated(rs.randf_range(-.6, .6)) * rs.randf_range(1.5, 9.) * pw if dir != Vector2.ZERO else Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(1, 5) * pw
		drop(v3(p, rs.randf_range(.6, 1.3)), Vector3(a.x, rs.randf_range(1., 5.), a.y), c, rs.randf_range(.04, .1))
	mark(p + dir * .5, c, rs.randf_range(1.5, 2.1)); if dir != Vector2.ZERO: mark(p + dir * 1.5, c, rs.randf_range(2., 3.) * pw, dir.angle(), true)
func shatter(g: Rig, dir: Vector2, by: String, big: bool):
	# 整个人拆成零件飞出去
	var pw := 1.7 if big or by in ["wall", "crash", "boom", "throw", "door"] else 1.
	for k in g.p:
		var m: MeshInstance3D = g.p[k]; var gt := m.global_transform; var n := MeshInstance3D.new(); n.mesh = m.mesh
		for i in m.get_surface_override_material_count(): n.set_surface_override_material(i, m.get_surface_override_material(i))
		dyn.add_child(n); n.global_transform = gt; var out := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(.6, 2.6)
		var v := dir * rs.randf_range(2.5, 8.) * pw + out * pw
		if k == "head": v = dir * rs.randf_range(5., 9.) * pw + out * .6
		if by == "pin": v *= .15
		var c := m.mesh.get_aabb().get_center(); debris.append({n=n, c=c, p=gt * c, b=gt.basis, v=Vector3(v.x, rs.randf_range(2.5, 6.5) * (.7 + pw * .3), v.y), w=Vector3(rs.randf_range(-9, 9), rs.randf_range(-9, 9), rs.randf_range(-9, 9)) * pw, t=0., rad=.09})
	if g.hnode: pass
func _debris(dt: float):
	for d in debris:
		if d.t > 2.2: continue
		d.t += dt; d.v.y -= 19. * dt; var np: Vector3 = d.p + d.v * dt
		var h := sim.ray(Vector2(d.p.x, d.p.z), Vector2(np.x, np.z), 0)
		if h.hit: var vv := Vector2(d.v.x, d.v.z).bounce(h.n) * .45; d.v.x = vv.x; d.v.z = vv.y; np = d.p; d.w *= .7
		d.p = np
		if d.p.y < d.rad:
			d.p.y = d.rad; if d.v.y < -2.2: d.v.y *= -.34; d.w = Vector3(rs.randf_range(-6, 6), rs.randf_range(-6, 6), rs.randf_range(-6, 6))
			else: d.v.y = 0.
			d.v.x *= 1. - minf(1., 7. * dt); d.v.z *= 1. - minf(1., 7. * dt); d.w *= 1. - minf(1., 9. * dt)
		if d.w.length() > .05: d.b = Basis(d.w.normalized(), d.w.length() * dt) * d.b
		d.n.global_transform = Transform3D(d.b, d.p - d.b * d.c)
func _doors(dt: float):
	for e in doorn:
		var d = doorn[e]; if absf(d.to - d.a) <= .001 and absf(d.v) <= .01: continue
		var h := minf(dt, .1) / 6.; for i in 6: d.v += (d.to - d.a) * 420. * h - d.v * 17. * h; d.a += d.v * h
		d.n.rotation.y = d.a
func _light(dt: float):
	for l in lightp:
		for a in sim.actors:
			if a.alive and a.vel.length() > 1.: var q: Vector2 = l.p - a.pos; if q.length() < .62: l.v += (q.normalized() * .7 + a.vel.normalized() * .5) * (a.vel.length() * .55 + (6. if a == sim.pl and sim.dash > 0. else 0.)) * .5; l.w += rs.randf_range(-6, 6)
		if l.v.length() < .05 and absf(l.w) < .05: continue
		l.v = l.v.limit_length(11.); l.p += l.v * dt; var r := sim.push_out(l.p, .26); if r[1] != Vector2.ZERO: l.v = l.v.bounce(r[1]) * .4
		l.p = r[0]; l.v *= exp(-dt * 5.); l.w *= exp(-dt * 5.); l.n.position = v3(l.p); l.n.rotation.y += l.w * dt
func pop(txt: String, p: Vector2, c: Color, s := 1., h := 1.7):
	for q in pops:
		if q.t < .22 and s < 1.25 and Vector2(q.p.x, q.p.z).distance_to(p) < 1.5: return
	var n := Label3D.new(); n.text = txt; n.font = font; n.font_size = 120; n.outline_size = 44; n.modulate = c; n.outline_modulate = Color("14092b"); n.billboard = BaseMaterial3D.BILLBOARD_ENABLED; n.no_depth_test = true; n.pixel_size = .0052 * s; n.render_priority = 60; n.outline_render_priority = 59; dyn.add_child(n); n.position = v3(p, h); n.rotation.z = rs.randf_range(-.2, .2)
	pops.append({n=n, t=0., p=n.position, s=.0052 * s}); if pops.size() > 14: pops[0].n.queue_free(); pops.pop_front()
func _pops(dt: float):
	for q in pops: q.t += dt; var e: float = minf(1., q.t / .09); q.n.pixel_size = q.s * (e * 1.35 if q.t < .09 else lerpf(1.35, 1., minf(1., (q.t - .09) / .1))); q.n.position = q.p + Vector3(0, .2 * q.t, -.5 * q.t); q.n.transparency = clampf((q.t - .55) / .2, 0., 1.)
	while not pops.is_empty() and pops[0].t > .78: pops[0].n.queue_free(); pops.pop_front()
	for r in rings: r.t += dt; var k: float = r.t / r.l; r.n.scale = Vector3.ONE * lerpf(.2, r.r, 1. - pow(1. - minf(k, 1.), 3.)); r.n.transparency = clampf(k, 0., 1.)
	while not rings.is_empty() and rings[0].t > rings[0].l: rings[0].n.queue_free(); rings.pop_front()
func ring(p: Vector2, r: float, c: Color, l := .3, h := .06):
	var n := MeshInstance3D.new(); var m := TorusMesh.new(); m.inner_radius = .92; m.outer_radius = 1.; m.rings = 32; m.ring_segments = 4; n.mesh = m; var mt := _un(c); mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; n.material_override = mt; n.cast_shadow = 0; dyn.add_child(n); n.position = v3(p, h); n.scale = Vector3.ONE * .1; rings.append({n=n, t=0., r=r, l=l})
func star(p: Vector2, ang: float, s: float, c := Color(3, 2.3, .6), h := 1.02, l := .06):
	var n := MeshInstance3D.new(); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var k := 9
	for i in k:
		for o in [[0., 0.], [i, 1], [i + 1, 1]]:
			if o[1] == 0.: st.add_vertex(Vector3.ZERO)
			else: var rr := (1. if int(o[0]) % 2 == 0 else .42) * (1.7 if int(o[0]) % k == 0 else 1.); var a: float = TAU * o[0] / k; st.add_vertex(Vector3(cos(a) * rr, 0, sin(a) * rr))
	n.mesh = st.commit(); var m := _un(c); m.cull_mode = BaseMaterial3D.CULL_DISABLED; n.material_override = m; n.cast_shadow = 0; dyn.add_child(n); n.position = v3(p, h); n.rotation.y = -ang; n.scale = Vector3.ONE * s; rings.append({n=n, t=0., r=s, l=l})
func light(p: Vector2, c: Color, e: float):
	var b = flashes[0]
	for q in flashes: if q[1] < b[1]: b = q
	b[0].position = v3(p, 1.3); b[0].light_color = c; b[1] = e * lerpf(.3, 1., flash_k)
func _firesf(dt: float):
	var seen := {}
	for f in sim.fires:
		var k: String = "%.2f,%.2f" % [f.p.x, f.p.y]; seen[k] = true
		if not fnodes.has(k):
			var n := Node3D.new(); dyn.add_child(n); n.position = v3(f.p)
			for i in (7 if f.r > .7 else 3): var m := MeshInstance3D.new(); var cc := CylinderMesh.new(); cc.top_radius = 0.; cc.bottom_radius = .2; cc.height = .7; cc.radial_segments = 6; m.mesh = cc; m.material_override = _un([Color(2.6, .7, .15), Color(2.8, 1.5, .25), Color(2.4, .3, .2)][i % 3]); m.cast_shadow = 0; n.add_child(m); m.position = v3(Vector2.from_angle(i * 2.4) * f.r * .6 * sqrt((i + .3) / 7.), .3); m.set_meta("o", rs.randf() * 6.)
			fnodes[k] = n; mark(f.p, Color("2a1530"), f.r * 2.6)
		var kk := clampf(f.t / .6, 0., 1.) * (1. if f.a <= 0. else .4)
		for m in fnodes[k].get_children(): m.scale = Vector3.ONE * kk * (.8 + .35 * sin(t * 17. + m.get_meta("o"))); m.scale.y *= 1.1 + .4 * sin(t * 23. + m.get_meta("o") * 2.)
	for k in fnodes.keys(): if not seen.has(k): fnodes[k].queue_free(); fnodes.erase(k)
func _camera(dt: float):
	var p: Vector2 = sim.pl.pp.lerp(sim.pl.pos, fr); var to: Vector2 = aim - p; var tg := p + to.limit_length(9.) * lerpf(.17, .62, look); if focus != null: tg = focus
	else: tg = Vector2(_cl(tg.x, 0., float(L.w), 9.7), _cl(tg.y, 0., float(L.h), 5.2))
	tg = p + (tg - p).clamp(Vector2(-7.5, -4.6), Vector2(7.5, 4.6)) if focus == null and look < .1 else tg
	cam_p = cam_p.lerp(tg, 1. - exp(-dt * (11. if focus == null else 4.))); trauma = maxf(0., trauma - dt * 1.9); kickv = kickv.lerp(Vector2.ZERO, 1. - exp(-dt * 16.)); var s := trauma * trauma * shake_k
	var ox := (sin(t * 71.) + sin(t * 113.3)) * .16 * s; var oy := (sin(t * 83.7) + sin(t * 97.1)) * .16 * s
	roll = lerpf(roll, clampf(sim.pl.vel.x / 8.6, -1, 1) * .016 + .01 * sin(t * .7), 1. - exp(-dt * 3.)); var z := (21.8 if not L.meta.has("drive") else 27.) * zoom * lerpf(1., .95, 1. - smooth_ts)
	var c := cam_p + Vector2(ox, oy) + kickv * shake_k; var el := deg_to_rad(69.); cam.position = Vector3(c.x, sin(el) * z, c.y + cos(el) * z); cam.rotation = Vector3(-el, 0, roll + .012 * s * sin(t * 60.))
static func _cl(v: float, a: float, b: float, m: float) -> float: return clampf(v, a + m, b - m) if b - a > m * 2. else (a + b) / 2.
func mouse_world(m: Vector2) -> Vector2:
	var o := cam.project_ray_origin(m); var d := cam.project_ray_normal(m); if absf(d.y) < .001: return aim
	var k := (1.0 - o.y) / d.y; return Vector2(o.x + d.x * k, o.z + d.z * k)
func shake(v: float): trauma = minf(1., trauma + v)
# ---------- 事件 ----------
const WORDS := {"wall": ["CRUNCH!", "SPLAT!", "WHAM!"], "crash": ["CRASH!", "BAM!"], "glass": ["SMASH!", "KRESH!"], "door": ["SLAM!"], "throw": ["THWACK!", "BONK!"], "stomp": ["STOMP!"], "boom": ["KABOOM!"], "friend": ["OOPS!"], "fire": ["SIZZLE!"], "pin": ["PINNED!"]}
const SNDW := {"deagle": ["revolver", 1.12], "dual": ["pistol", 1.12], "silenced": ["silenced", 1.], "burst": ["rifle", 1.08], "autoshot": ["shotgun", 1.2], "crossbow": ["crossbow", 1.], "gl": ["gl", 1.], "flame": ["flame", 1.], "minigun": ["lmg", 1.25], "rail": ["rail", 1.], "harpoon": ["harpoon", 1.], "soda": ["soda", 1.], "carbine": ["rifle", .88], "tommy": ["tommy", 1.], "confetti": ["confetti", 1.], "tray": ["tray", 1.]}
const SWG := {"chainsaw": "saw", "hammer": "swing_big", "axe": "swing_big", "sign": "swing_big", "guitar": "swing_big"}
func _beam(a: Vector2, b: Vector2):
	var n := MeshInstance3D.new(); var x := BoxMesh.new(); x.size = Vector3((b - a).length(), .16, .16); n.mesh = x; n.material_override = _un(Color(.6, 2.6, 3.2)); n.cast_shadow = 0; dyn.add_child(n); n.position = v3((a + b) / 2., 1.); n.rotation.y = -(b - a).angle(); var tw := n.create_tween(); tw.tween_property(n, "scale", Vector3(1, .02, .02), .22); tw.tween_callback(n.queue_free)
func on(e: Array):
	match e[0]:
		"ring": ring(e[1], e[2], Color(2, 1.8, 1.2), .3); shake(.6); sfx.call("slam", e[1]); for i in 12: var v := Vector2.from_angle(i * .52) * 7.; chip(v3(e[1], .1), Vector3(v.x, 3, v.y), Color("f4e6c8"), .16, .4)
		"frag":
			sfx.call("glass" if e[2] in ["bottle", "molotov", "flash"] else "clink", e[1], .7); for i in 9: var v := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(1, 5); chip(v3(e[1], .5), Vector3(v.x, rs.randf_range(1, 4), v.y), {"bottle": Color("5fd08a"), "molotov": Color("ff9a3a"), "flash": Color("e8fbff"), "alarm": Color("f23547")}.get(e[2], Color("c9ceda")), rs.randf_range(.05, .13))
		"zap":
			var a: Vector2 = e[1]; var b: Vector2 = e[2]; var pv := a
			for i in 5: var q := a.lerp(b, (i + 1) / 5.) + (Vector2.from_angle(rs.randf() * TAU) * .28 if i < 4 else Vector2.ZERO); var n := MeshInstance3D.new(); var x := BoxMesh.new(); x.size = Vector3(pv.distance_to(q), .07, .07); n.mesh = x; n.material_override = _un(Color(1., 2.6, 3.4)); n.cast_shadow = 0; dyn.add_child(n); n.position = v3((pv + q) / 2., 1.); n.rotation.y = -(q - pv).angle(); var tw := n.create_tween(); tw.tween_interval(.07); tw.tween_property(n, "scale", Vector3(1, .05, .05), .1); tw.tween_callback(n.queue_free); pv = q
			sfx.call("zap", b); light(b, Color("7fe8ff"), 1.4)
		"roll": pop("WHOOSH!", e[1], Color("5ff0ff"), .85); sfx.call("dash", e[1], .7)
		"fear": ring(e[1], 7., Color(2.4, .4, .5), .4, .5); pop("BOO!", e[1], Color("ff5fa2"), 1.4); sfx.call("cymbal", e[1])
		"flash": light(e[1], Color.WHITE, 5.); star(e[1], 0, 3., Color(3, 3, 3), 1.1, .16); ring(e[1], 5., Color(2.6, 2.6, 2.8), .3, .8); pop("FLASH!", e[1], Color.WHITE, 1.4); sfx.call("flash", e[1])
		"freeze": ring(e[1], 14., Color(1.6, 2.2, 2.8), .5, .5); pop("FREEZE!", e[1], Color("8fe8ff"), 1.5, 2.3); sfx.call("freeze", e[1]); light(e[1], Color("a8e8ff"), 3.)
		"gadget": ring(e[2], 1.4, Color(2.4, 2., .6), .25); sfx.call({"d_flash": "latch", "d_hook": "hook", "d_whistle": "whistle2", "d_disc": "swing", "d_bubble": "bubble", "d_air": "drop", "d_rewind": "rewind", "d_magnet": "magnet", "d_mine": "latch", "d_turret": "deploy", "d_decoy": "airbag"}.get(e[1], "take"), e[2]); if e[1] == "d_decoy": pop("PFFT!", e[2], Color("ff5fa2"), .9)
		"gempty": sfx.call("empty", sim.pl.pos)
		"gready": sfx.call("scan", sim.pl.pos, .7)
		"deploy": pop("CLICK!", e[1], Color("ffcb1f"), .9); sfx.call("deploy", e[1], .8)
		"gone2": star(e[1], 0, .7, Color(2, 2, 2), .6, .1); sfx.call("pop", e[1])
		"pull": _line(e[1], e[2], Color(2.4, .6, 1.2), .05, .2)
		"hook": _line(e[1], e[2], Color(2.6, 2., .5), .09, .2); star(e[2], 0, .5, Color(3, 2.4, .8), 1., .08); sfx.call("latch", e[2])
		"blink": _line(e[1], e[2], Color(1.4, .8, 3.), .3, .22); ring(e[1], 1.1, Color(1.6, .8, 3.), .25); ring(e[2], 1.1, Color(1.6, .8, 3.), .25); light(e[2], Color("b48cff"), 1.6); sfx.call("dash", e[2], .9, 1.5)
		"rewind": pop("REWIND!", sim.pl.pos, Color("b48cff"), 1.4, 2.3)
		"bubpop": ring(e[1], 2.4, Color(1.4, 2.2, 2.6), .25, .6); pop("POP!", e[1], Color("8fe8ff"), 1.1); sfx.call("bubble", e[1], .9, 1.3)
		"popdog": star(e[1], 0, .9, Color(3, 1.2, 2.), .8, .1); pop("POP!", e[1], Color("ff5fa2"), .8); sfx.call("pop", e[1])
		"whirl": ring(e[1], e[2], Color(2.4, 2.2, 1.6), .16, .8)
		"box": pop("CRUMPLE!", e[1], Color("d9a86a"), 1.2); sfx.call("crumple", e[1]); shake(.5); for i in 10: var v := Vector2.from_angle(rs.randf() * TAU) * 4.; chip(v3(e[1], .9), Vector3(v.x, 4, v.y), Color("c99a5b"), .2)
		"paid": pop("KA-CHING!", e[1], Color("ffcb1f"), 1.5, 2.2); sfx.call("cash", e[1]); shake(.5); for i in 16: var v := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(2, 6); chip(v3(e[1], 1.), Vector3(v.x, 5, v.y), Color("ffcb1f"), .13)
		"mark": pop("X", e[1], Color("ff3b4e"), 1.2, 2.4); sfx.call("stamp", e[1])
		"close": star(e[1], 0, .5, Color(1.4, 2., 2.6), 1., .05)
		"snip": ring(e[1], 7., Color(2.2, 2.2, 2.6), .3, .8); pop("CUT!", e[1], Color.WHITE, 1.3); sfx.call("swing", e[1])
		"dshot": star(e[1], 0, .2, Color(3, 2.6, .8), 1.7, .05); sfx.call("nail", e[1], .6, 1.4)
		"fixed": ring(e[1], 1.6, Color(.6, 2.6, 1.), .4); pop("FIXED!", e[1], Color("7be04a"), 1.2, 2.2); sfx.call("wrench", e[1])
		"wrench": chip(v3(e[1], .6), Vector3(rs.randf_range(-3, 3), 4, rs.randf_range(-3, 3)), Color("ffe9a0"), .08, .3); sfx.call("wrench", e[1], .7)
		"quake": shake(.9); ring(e[1], e[2] * 1.1, Color(2.4, 1.6, .6), .35); mark(e[1], Color("2a1530"), 3.4); pop("THOOM!", e[1], Color("ffcb1f"), 1.6); sfx.call("crunch", e[1]); for i in 14: var v := Vector2.from_angle(i * .45) * 8.; chip(v3(e[1], .1), Vector3(v.x, 4, v.y), Color("f4e6c8"), .2, .5)
		"dent": shake(.7); pop(["CLUNK!", "BONK!", "DENT!"][rs.randi() % 3], e[1], Color("ff5fa2"), 1.2); sfx.call("crunch", e[1]); for i in 8: var v := Vector2.from_angle(rs.randf() * TAU) * 5.; chip(v3(e[1], .8), Vector3(v.x, 4, v.y), Color("17c9b8"), .16)
		"miss": pop("MISS", e[1], Color.WHITE, .9)
		"skid": mark(e[1], Color("1b1430"), .8, e[2], true); if rs.randf() < .12: sfx.call("skid", e[1], .5)
		"whistle": sfx.call("whistle", e[1]); pop("HUT!", e[1], Color("5ff0ff"), 1.1, 2.4)
		"bitepet": pop("CHOMP!", e[1], Color("ff5fa2"), .9); sfx.call("bite", e[1])
		"reels": pop(["K  Q  J", "0  0  0", "7  7  7", "$  $  $"][e[2]], e[1], [Color.WHITE, Color("7be04a"), Color("ff3b4e"), Color("ffcb1f")][e[2]], 1.9, 3.); sfx.call("reel", e[1])
		"tele":
			var h := sim.ray(e[1], e[1] + Vector2.from_angle(e[2]) * 40., 0); var n := MeshInstance3D.new(); var x := BoxMesh.new(); x.size = Vector3((e[1] as Vector2).distance_to(h.p), .02, .12); n.mesh = x; var mt := _un(Color(2.2, .2, .3, .7)); mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; n.material_override = mt; n.cast_shadow = 0; dyn.add_child(n); n.position = v3((e[1] + h.p) / 2., .08); n.rotation.y = -e[2]; var tw := n.create_tween(); tw.tween_property(n, "scale:z", 3., .36); tw.tween_callback(n.queue_free)
		"shot":
			var w: Dictionary = Defs.W[e[2]]; var p: Vector2 = e[3]; var d := Vector2.from_angle(e[4]); star(p + d * .15, e[4], .34 + w.sh * .75 if w.get("no", 1) > 0 else .16); light(p, Color("ffb050"), .9 if w.no > 0 else .3)
			if rigs.has(e[1]): rigs[e[1]].kick = 1.
			if e[5] == 0: shake(w.sh); kickv -= d * w.sh * .55
			if w.no > 0 and e[2] != "tshirt": var sd := d.orthogonal() * rs.randf_range(2., 4.); chip(v3(p - d * .4, 1.1), Vector3(sd.x, rs.randf_range(3, 5), sd.y), Color("ffcb1f") if not e[2] in ["shotgun", "sawn"] else Color("f23547"), .09)
			if e[2] == "rail" and e[5] == 0: _beam(p, p + d * 40.)
			if e[2] != "flame" or rs.randf() < .3: sfx.call(SNDW.get(e[2], [e[2]])[0], p, 1. if e[5] == 0 else .75, SNDW.get(e[2], ["", 1.])[1])
		"kill":
			var a_id = e[1]; var c := Color(Themes.INK.get(e[2], "35f0ff")); var p: Vector2 = e[3]
			if rigs.has(a_id):
				var g: Rig = rigs[a_id]
				if e[2] == "d" or g.t == "roxanne":
					for i in 16: var v := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(1, 7); chip(v3(p, .6), Vector3(v.x, rs.randf_range(1, 6), v.y), Color("ff3fa4"), rs.randf_range(.1, .24))
				else: shatter(g, e[4], e[5], e[8])
				g.queue_free(); rigs.erase(a_id)
			burst(p, e[4], c, 16 if not e[8] else 30, 1.3 if e[8] else 1.)
			for i in 5: var v2: Vector2 = Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(1, 5) + e[4] * 3.; chip(v3(p, 1.), Vector3(v2.x, rs.randf_range(2, 6), v2.y), Color("c9ceda"), rs.randf_range(.05, .11))
			shake(.22 if e[5] == "shot" else .42)
			if WORDS.has(e[5]): pop(WORDS[e[5]][rs.randi() % WORDS[e[5]].size()], p, [Color("ffe14a"), Color("ff5fa2"), Color("5ff0ff")][rs.randi() % 3], 1.15)
			star(p, rs.randf() * TAU, .9, Color(1.6, 1.6, 1.6), 1.2, .05); sfx.call("pop" if e[2] == "d" else "kill", p); if e[5] in ["melee", "finish"]: sfx.call("hit_melee", p)
			if e[5] == "stomp": sfx.call("stomp", p)
		"glass":
			var n = wallm.get(e[1]); var m := sim.mid(e[1]); if n: for c in n.get_children(): if String(c.name).begins_with("break"): c.visible = false
			for i in 26: var o := Vector2(0, rs.randf_range(-.5, .5)) if e[1][0] == 0 else Vector2(rs.randf_range(-.5, .5), 0); var v: Vector2 = e[2].normalized().rotated(rs.randf_range(-.7, .7)) * rs.randf_range(1, 8); chip(v3(m + o, rs.randf_range(.4, 1.1)), Vector3(v.x, rs.randf_range(0, 4), v.y), [Color("8ff4ff"), Color("d8fbff"), Color("5fd8f0")][i % 3], rs.randf_range(.07, .2))
			shake(.25); sfx.call("glass", m)
		"crush":
			var o: Node3D = pnode[e[1]]; o.visible = false; var c: Vector2 = L.props[e[1]].p; star(c, rs.randf() * TAU, .8, Color(1.5, 1.5, 1.4), 1.3, .06); shake(.3); sfx.call("crunch" if rs.randf() < .5 else "door", c); if rs.randf() < .5: pop(["CRUNCH!", "WHAM!", "CRASH!"][rs.randi() % 3], c, Color("ffcb1f"), .8, .6)
			for i in 20: var v: Vector2 = e[2].normalized().rotated(rs.randf_range(-.8, .8)) * rs.randf_range(2, 10); chip(v3(c, rs.randf_range(.2, 1.)), Vector3(v.x, rs.randf_range(1, 6), v.y), [Color("ff8a3a"), Color("e8dcc0"), Color("7a86a8")][i % 3], rs.randf_range(.12, .36))
		"dry":
			var n = wallm.get(e[1]); var m := sim.mid(e[1]); if n: for c in n.get_children(): if String(c.name).begins_with("break"): c.visible = false
			for i in 24: var o := Vector2(0, rs.randf_range(-.5, .5)) if e[1][0] == 0 else Vector2(rs.randf_range(-.5, .5), 0); var v: Vector2 = e[2].normalized().rotated(rs.randf_range(-.6, .6)) * rs.randf_range(1, 9); chip(v3(m + o, rs.randf_range(.2, 1.1)), Vector3(v.x, rs.randf_range(0, 5), v.y), [Color("f4e6c8"), Color("d8bf90"), Color("ffcb1f")][i % 3], rs.randf_range(.1, .32))
			mark(m + e[2].normalized() * .6, Color("f4e6c8"), 2.2); shake(.5); pop("KRAK!", m, Color("ffe14a"), 1.3); sfx.call("dry", m)
		"door":
			if doorn.has(e[1]): var d = doorn[e[1]]; var s: float = -1. if (e[1][0] == 0) == (e[2].x + e[2].y > 0) else 1.; d.to = 1.75 * s; if e[3]: d.v = 26. * s
			sfx.call("door_kick" if e[3] else "door", sim.mid(e[1])); if e[3]: shake(.25)
		"slam": shake(.4); star(e[1], rs.randf() * 6., .8, Color(1.8, 1.8, 1.8), 1.1, .07); pop(["BAM!", "POW!", "WHAM!"][rs.randi() % 3], e[1], Color.WHITE, .9); sfx.call("slam", e[1])
		"crunch": shake(.5); sfx.call("crunch", e[1]); for i in 8: var v := Vector2.from_angle(rs.randf() * TAU) * 4.; chip(v3(e[1], .9), Vector3(v.x, 4, v.y), Color("f4e6c8"), .12)
		"dash": sfx.call("dash", e[1]); ring(e[1], 1.1, Color.WHITE, .22); for i in 5: var v: Vector2 = -e[2].rotated(rs.randf_range(-.5, .5)) * rs.randf_range(2, 5); chip(v3(e[1], .15), Vector3(v.x, 1.5, v.y), Color("f4f1e8"), .2, .3)
		"bump": shake(.3); sfx.call("bump", e[1]); star(e[1] - e[2] * .3, 0, .5, Color(1.6, 1.6, 1.6), .9, .06)
		"spark":
			for i in 4: var v: Vector2 = (e[2] as Vector2).rotated(rs.randf_range(-1, 1)) * rs.randf_range(2, 7); chip(v3(e[1], 1.), Vector3(v.x, rs.randf_range(-1, 3), v.y), Color("ffe9a0"), .07, .22)
			star(e[1], rs.randf() * 6., .2, Color(2, 1.7, .9), 1., .05); if e[3] == 0 or rs.randf() < .5: sfx.call("impact", e[1], .5)
		"ric": star(e[1], 0, .25, Color(1, 2, 2), 1., .06); sfx.call("ric", e[1], .6)
		"swing":
			if rigs.has(e[1]): var g: Rig = rigs[e[1]]; g.swing = 1.; g.swing_side = -g.swing_side; _arc(e[3], e[4], Defs.W.get(e[2], {}).get("reach", 1.2), g.swing_side)
			sfx.call(SWG.get(e[2], "swing") if e[2] != "bite" else "bite", e[3], .8)
		"punch": shake(.2); pop("POW!", e[1], Color("ffe14a"), .8); sfx.call("punch", e[1])
		"bonk": shake(.3); pop("BOING!", e[1], Color("5ff0ff"), 1.); sfx.call("bonk", e[1])
		"clang": star(e[1], 0, .4, Color(1.8, 1.8, 2.2), 1., .06); sfx.call("clang", e[1])
		"shield": pop("CLANG!", e[1], Color("5ff0ff"), 1.); sfx.call("clang", e[1]); shake(.3)
		"thunk": shake(.2); sfx.call("punch", e[1]); pop("BONK!", e[1], Color("ff5fa2"), .8)
		"thud": sfx.call("door_kick", e[1], .7)
		"clink": sfx.call("clink", e[1], .6)
		"throw": sfx.call("swing", e[1], .7)
		"take": sfx.call("take", e[2])
		"empty": sfx.call("empty", e[1])
		"parry": star(e[1], 0, .6, Color(2, 2, 2.4), 1., .08); pop("PING!", e[1], Color.WHITE, .9); sfx.call("clang", e[1])
		"spot": if rigs.has(e[1]): var a = _act(e[1]); if a: pop("!", a.pos, Color("ff3b4e"), 1.25, 2.4); sfx.call("spot", a.pos, .6)
		"huh": pop("?", e[2], Color("ffe14a"), 1.05, 2.4)
		"hit":
			var c2 := Color(Themes.INK.c); burst(e[2], e[3], c2, 3, .7); if rigs.has(e[1]): rigs[e[1]].flash = .8
			sfx.call("impact_soft", e[2])
		"boom":
			shake(1.); light(e[1], Color("ff9040"), 2.5); star(e[1], rs.randf() * 6., e[2] * .8, Color(3, 2.4, .7), .9, .12); star(e[1], rs.randf() * 6., e[2] * .55, Color(3, .9, .25), 1.1, .16); ring(e[1], e[2] * 1.3, Color(2, 1.6, .8), .3); mark(e[1], Color("2a1530"), e[2] * 2.1); pop("KABOOM!", e[1], Color("ffcb1f"), 1.8, 2.); sfx.call("boom", e[1])
			for i in 26: var v := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(3, 13); chip(v3(e[1], .7), Vector3(v.x, rs.randf_range(2, 9), v.y), [Color("ff7f2a"), Color("ffcb1f"), Color("3a2a50")][i % 3], rs.randf_range(.1, .35), -1. if i % 2 else .5)
		"puff": shake(.4); star(e[1], 0, .8, Color(2, 2, 2), 1., .08); ring(e[1], 2.2, Color.WHITE, .25, 1.); pop("FWOOMP!", e[1], Color.WHITE, 1.1); sfx.call("puff", e[1])
		"airbag": shake(.7); ring(e[1], 2.6, Color.WHITE, .35, .8); pop("PFFFT!", e[1], Color.WHITE, 1.4); sfx.call("airbag", e[1]); for i in 22: var v := Vector2.from_angle(rs.randf() * TAU) * rs.randf_range(3, 8); chip(v3(e[1], 1.), Vector3(v.x, rs.randf_range(1, 5), v.y), Color.WHITE, rs.randf_range(.12, .3), .6)
		"cymbal": pop("CLASH!", e[2], Color("ffcb1f"), 1.1, 2.); ring(e[2], 5., Color("ffcb1f"), .4); sfx.call("cymbal", e[2])
		"jack": pop("♪", e[2], Color("ff5fa2"), 1.); sfx.call("jack", e[2])
		"gone": if rigs.has(e[1]): shatter(rigs[e[1]], Vector2.ZERO, "boom", true); rigs[e[1]].queue_free(); rigs.erase(e[1])
		"die":
			if rigs.has(sim.pl.id): var g: Rig = rigs[sim.pl.id]; shatter(g, e[2], "wall", true); g.queue_free(); rigs.erase(sim.pl.id)
			burst(e[1], e[2], Color(Themes.INK.P), 26, 1.2); shake(1.); sfx.call("die", e[1])
		"phase":
			if rigs.has(sim.boss.a.id): rigs[sim.boss.a.id].queue_free(); rigs.erase(sim.boss.a.id); _rig(sim.boss.a)
			ring(e[1], 4., Color(2, .6, .7), .5, .8); shake(.8); pop("ROUND 2!", e[1], Color("ff3b4e"), 1.6, 2.4); sfx.call("boom", e[1], .7)
		"wave": pop("INCOMING!", sim.pl.pos + Vector2(0, -2.), Color("ff3b4e"), 1.7, 2.2); sfx.call("cymbal", sim.pl.pos)
		"enter": ring(e[1], 1.6, Color("ff3b4e"), .5); star(e[1], 0, .6, Color(2, .4, .5), .6, .12)
		"ignite": sfx.call("ignite", Vector2.ZERO, .6)
		"slow": sfx.call("slow_in" if e[1] else "slow_out", Vector2.ZERO)
func _act(id): for a in sim.actors: if a.id == id: return a
func _arc(p: Vector2, ang: float, reach: float, side: float):
	var n := MeshInstance3D.new(); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var k := 12
	for i in k:
		var a0 := lerpf(-1., 1., i / float(k)); var a1 := lerpf(-1., 1., (i + 1) / float(k)); var w0 := .5 * (i / float(k)); var w1 := .5 * ((i + 1) / float(k)); if side > 0: w0 = .5 - w0; w1 = .5 - w1
		var f := func(a, w): return Vector3(cos(a) * reach * (1. - w), 0, sin(a) * reach * (1. - w))
		for q in [[a0, 0.], [a1, 0.], [a1, w1], [a0, 0.], [a1, w1], [a0, w0]]: st.add_vertex(f.call(q[0], q[1]))
	n.mesh = st.commit(); var m := _un(Color(1.5, 1.5, 1.6, .9)); m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; n.material_override = m; n.cast_shadow = 0; dyn.add_child(n); n.position = v3(p, 1.0); n.rotation.y = -ang; n.scale = Vector3.ONE * .9; rings.append({n=n, t=0., r=1.05, l=.12})
