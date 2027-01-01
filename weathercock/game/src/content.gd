class_name Content extends Node3D
var g                                  # Game
var w: World
var pl: Player
var F := {}                            # save flags
var npcs := {}                         # id -> {node, p, look}
var acts: Array[Dictionary] = []       # {p, r, label, fn, on}
var items := []                        # pickups {node, p, r, kind, id}
var gauge := {"k": 0, "v": 0.0, "t": "", "c": Color.WHITE}
var spirits := {}
var marks: Array = []
var chase := {}
var chalk_pts: Array[Vector3] = []
var chalk_hit: Array[bool] = []
var pipes: Array[Dictionary] = []
var tune: Array[int] = []
var tune_i := 0
var tune_round := 0
var tune_play := -1.0
var tune_seen := -1
var lamps: Array[Dictionary] = []
var ember_t := 0.0
var puffs := []
var cat_cd := 0.0
var ravens := []
var bells := []
var seal: MeshInstance3D
var pins := 0
var cards := []
var pw_total := 40
const WN := {"w": 0, "s": 1, "n": 2, "e": 3}
const ANIMAL := {"w":"horse","s":"cat","n":"whale","e":"owl"}
func winds() -> int:
	var n := 0
	for k in WN:
		n += int(F.has("wind_"+k))
	return n
func setup(game) -> void:
	g = game
	w = g.world
	pl = g.pl
	F = g.save.F
	w.house("d", 292, -124, 60)
	w.solid("b_wreck", Vector3(-265, -1.6, 600), .7, 1.0, metal_mat("7a5a44","5f7f78",.5,.0))
	for i in 3: # new colliders are only visible to rays after a physics step
		await get_tree().physics_frame
	_npcs()
	_world_items()
	_west()
	_south()
	_north()
	_east()
	_streams()
	_clues()
	_cards()
func roof(x: float, z: float, from := 420.0) -> Vector3:
	var q := PhysicsRayQueryParameters3D.create(Vector3(x, from, z), Vector3(x, -20, z), 2)
	q.hit_back_faces = true
	var h := get_world_3d().direct_space_state.intersect_ray(q)
	var gy := w.surface_y(x, z)
	return Vector3(x, maxf(gy, h.position.y if h else -99.0), z)
static func metal_mat(b: String, p: String, pat := 1.0, met := 1.0) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/hero.gdshader")
	var c := Color(b)
	var d := Color(p)
	m.set_shader_parameter("pal_body", Vector3(c.r,c.g,c.b))
	m.set_shader_parameter("pal_pat", Vector3(d.r,d.g,d.b))
	m.set_shader_parameter("patina", pat)
	m.set_shader_parameter("metal", met)
	m.set_shader_parameter("hero", .6)
	return m
func npc(id: String, mesh: String, mat: Material, p: Vector3, yaw: float, sc: float, stand: Vector3, up := 1.0) -> void:
	var n := Lib.inst(mesh, mat, self, p, yaw, sc)
	npcs[id] = {"node": n, "p": p, "yaw": yaw, "up": up, "react": 0.0, "stand": stand}
	w.perch(stand, id)
	acts.append({"p": p, "r": 5.5, "label": "交谈", "fn": talk.bind(id), "on": func() -> bool: return true})
func _npcs() -> void:
	var gl := roof(-10, 279.6)
	npc("glen", "n_gargoyle", _tex("n_gargoyle", metal_mat("8b929b","6f8a72",.8,.05)), gl, .32, 1.0, roof(-10, 282.2) + Vector3(0,.05,0))
	var pg := roof(64, 322)
	npc("pig", "v_pig", _tex("v_pig", metal_mat("b06a4c","5aa593")), pg + Vector3(0,.05,0), 2.4, 1.0, _side(pg))
	var cd := roof(58, 362)
	npc("cod", "v_cod", _tex("v_cod", metal_mat("9a7458","4f9c96")), cd + Vector3(0,.35,0), .8, 1.1, _side(cd))
	_post(cd, .4)
	var fx := roof(250, 265)
	npc("fox", _m("v_fox","v_fox"), _tex("v_fox", metal_mat("bb6438","57a08c")), fx + Vector3(0,.5,0), 1.2, 1.1, _side(fx))
	_post(fx, .55)
	var wt := roof(292, -124)
	npc("witch", _m("v_witch","v_witch"), _tex("v_witch", metal_mat("7d6a72","63a38f")), wt + Vector3(0,.85,0), -2.2, 1.1, _side(wt))
	_post(wt, 1.02)
	var lt := w.site("lighthouse", 26.75)
	npc("ship", _m("v_ship","v_ship"), _tex("v_ship", metal_mat("a87a4a","5b9c96")), lt + Vector3(0,.4,0), .6, 1.0, _side(lt))
	_post(lt, .45)
	var gn := w.at(-30, 351)
	npc("gnome", _m("n_gnome","n_gnome"), _tex("n_gnome"), gn + Vector3(0, .3, 0), .69, 1.35, w.at(-31.8, 353.2))
	w.perches.pop_back()
	var sc := w.at(372, 152)
	npc("scare", "n_scare", _tex("n_scare"), sc, 2.2 + PI, 1.0, w.at(369.6, 154))
	w.perches.pop_back()
	for i in 5:
		Lib.inst("tulip", Lib.smat("prop"), self, gn + Vector3(cos(i*1.1)*1.9, 0, sin(i*1.1)*1.9), i, 1.1)
	for i in 3:
		var p: Vector3 = [w.at(330, 182, 0), roof(238.5, 288), w.at(402, 128, 0)][i]
		if i != 1: # out in the long grass it needs something to stand on
			var b := Lib.inst("barrel", null, self, p - Vector3.UP*.1, i, 1.25)
			p.y += b.mesh.get_aabb().end.y*1.25 - .1
		var r := Lib.inst(_m("p_raven","p_puffin"), _tex("p_raven", metal_mat("2b303c","3d4a63",.4,.3)), self, p, i*2.0, 1.5)
		ravens.append({"n": r, "p": p, "gone": F.has("raven%d" % i)})
		r.visible = not F.has("raven%d" % i)
	var pm := _tex("p_puffin", metal_mat("3a3f4c","f3efe4",.55,.0))
	for i in 9:
		var a := i*2.4
		var p := w.at(-560 + cos(a)*(6+i), 470 + sin(a)*(5+i))
		if p.y > .6:
			Lib.inst("p_puffin", pm, self, p, a, 1.0)
	for i in 12:
		var p := w.at(-330 + cos(i*2.1)*(14+i*3), 190 + sin(i*2.1)*(9+i*2))
		sheep.append({"n": Lib.inst(_m("p_sheep","bush"), _tex("p_sheep", Lib.smat("prop", {"lift": .34}, "sheep")), self, p, i*1.3, 1.3), "p": p, "s": i*.7})
	w.perch(roof(-265, 600), "wreck")
var sheep := []
func _m(a: String, b: String) -> String:
	return a if FileAccess.file_exists("res://assets/mesh/%s.mesh.bin" % a) else (b if FileAccess.file_exists("res://assets/mesh/%s.mesh.bin" % b) else "v_pig")
func _tex(n: String, alt: Material = null) -> Material:
	var p := "res://assets/tex/%s.webp" % n
	if not ResourceLoader.exists(p):
		return alt if alt else metal_mat("b88a5a","7a5a44",.8,.0)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/tex.gdshader")
	m.set_shader_parameter("tex", load(p))
	if n == "v_witch" or n == "v_fox":
		m.set_shader_parameter("gain", 1.75)
	m.set_shader_parameter("hero", 1.0 if n.begins_with("v_") or n.begins_with("n_") else 0.0)
	return m
func _post(p: Vector3, h: float) -> void:
	var m := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = .05
	c.bottom_radius = .07
	c.height = h+.3
	c.radial_segments = 6
	m.mesh = c
	m.material_override = metal_mat("4a4440","4a4440",0,.6)
	m.position = p + Vector3(0, h*.5, 0)
	add_child(m)
func _side(p: Vector3) -> Vector3:
	var best := p + Vector3(1.7, 0, 0)
	var by := -99.0
	for i in 8:
		var a := i*TAU/8
		var q := roof(p.x + cos(a)*2.0, p.z + sin(a)*2.0)
		if q.y > by + .05:
			by = q.y
			best = q
	return best + Vector3(0, .05, 0)
# ---- pickups
func ring_mesh(r := 1.0, t := .06) -> TorusMesh:
	var m := TorusMesh.new()
	m.inner_radius = r - t
	m.outer_radius = r + t
	m.rings = 40
	m.ring_segments = 8
	return m
func glow(c: Color, a := 1.0) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/glow.gdshader")
	m.set_shader_parameter("col", Vector3(c.r, c.g, c.b))
	m.set_shader_parameter("a", a)
	return m
func beam(p: Vector3, h: float, r: float, c: Color, a := .35, flow := 0.0) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 10 if flow > 0 else 3
	for i in n:
		var a0 := i*TAU/n
		var a1 := (i+1)*TAU/n
		var q := [[a0,0.0],[a0,1.0],[a1,0.0],[a1,0.0],[a0,1.0],[a1,1.0]]
		if flow > 0:
			for v in q:
				st.set_uv(Vector2(v[0]/TAU*4.0, v[1]))
				st.add_vertex(Vector3(cos(v[0])*r*(1.0+.35*v[1]), v[1]*h, sin(v[0])*r*(1.0+.35*v[1])))
		else:
			for v in [[-1,0],[-1,1],[1,0],[1,0],[-1,1],[1,1]]:
				st.set_uv(Vector2(v[0]*.5+.5, 1.0-v[1]))
				st.add_vertex(Vector3(cos(i*PI/3)*v[0]*r, v[1]*h, sin(i*PI/3)*v[0]*r))
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	var mt := ShaderMaterial.new()
	mt.shader = load("res://shaders/beam.gdshader")
	mt.set_shader_parameter("col", Vector3(c.r,c.g,c.b))
	mt.set_shader_parameter("a", a)
	mt.set_shader_parameter("flow", flow)
	m.material_override = mt
	m.position = p
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)
	return m
func add_feather(id: String, p: Vector3) -> void:
	if F.has("fe_"+id):
		return
	var n := Node3D.new()
	n.position = p
	add_child(n)
	var f := Lib.inst("plume_a", null, n, Vector3(0,-.5,0), 0, 2.0)
	var m := Rooster.new().pm()
	m.set_shader_parameter("lit", .9)
	f.material_override = m
	f.rotation.x = -1.35
	var b := beam(Vector3.ZERO, 46, 1.0, Color(1,.72,.35), .30)
	b.reparent(n, false)
	items.append({"n": n, "p": p, "r": 2.6, "k": "fe", "id": id})
func _world_items() -> void:
	add_feather("mill", w.site("mill3", 19.5))
	add_feather("arch", roof(560, 520) + Vector3(0, 3, 0))
	add_feather("organ", w.site("organ", 30))
	add_feather("lake", Vector3(-75, 24.2, -150))
	add_feather("pass", w.site("pass", 9))
	add_feather("isle", w.at(-560, 470, 16))
	add_feather("amber", w.at(520, -250, 11))
	# pinwheels: planted where flying low or landing neatly is fun
	var P := [[20,358,0],[-52,342,1],[88,356,1],[40,392,1],[75,404,1],[-95,318,0],[130,330,0],[180,300,0],[215,250,0],[300,170,0],[340,120,0],[400,215,0],[470,88,1],[520,262,1],[455,45,0],[560,330,0],[620,180,0],[500,-20,0],[380,-60,0],[270,-140,0],[340,-200,0],[400,-280,0],[470,-340,0],[540,-200,0],[230,-300,0],[118,-372,0],[-100,-300,0],[-60,-96,0],[-140,-160,0],[-20,-205,0],[-200,-60,0],[-300,-20,0],[-395,112,0],[-470,60,0],[-330,226,0],[-255,275,1],[-440,-300,0],[-520,-250,0],[-505,165,0],[165,655,0]]
	pw_total = P.size()
	for i in P.size():
		if F.has("pw%d" % i):
			continue
		var a = P[i]
		var p: Vector3 = roof(a[0], a[1]) if a[2] else _clear(a[0], a[1])
		if p.y < .5:
			p.y = .4
		var n := Node3D.new()
		n.position = p
		add_child(n)
		Lib.inst("pinstick", null, n)
		var h := Lib.inst("pinwheel", Lib.smat("prop", {"sway": 0.0}), n, Vector3(0, 1.45, .12))
		n.rotation.y = i*1.7
		n.scale = Vector3.ONE*1.6
		items.append({"n": n, "p": p + Vector3.UP*2.2, "r": 4.2, "k": "pw", "id": str(i), "h": h})
	add_item("float", roof(-265, 600) + Vector3(0, 1.5, 0), func() -> bool: return F.has("met_gnome") and not F.has("has_float"))
	for i in 3:
		var b: Array = [[150,520],[-80,540],[-190,500]][i]
		var o := Vector3(b[0], 1.5, b[1])
		var l := MeshInstance3D.new()
		l.mesh = SphereMesh.new()
		l.mesh.radius = .5
		l.mesh.height = 1.0
		l.material_override = glow(Color(.45,.85,1.2))
		l.position = o + Vector3(0, 3.4, 0)
		add_child(l)
		bells.append({"p": o, "n": l, "hit": F.has("bell%d" % i)})
func _clear(x: float, z: float) -> Vector3: # nearest spot around (x, z) that is not inside a rock or a tree
	var q := PhysicsShapeQueryParameters3D.new()
	var sp := SphereShape3D.new()
	sp.radius = 1.5
	q.shape = sp
	for i in 60:
		var r := sqrt(float(i))*1.7
		var p: Vector3 = w.at(x + cos(i*2.4)*r, z + sin(i*2.4)*r)
		q.transform.origin = p + Vector3.UP*3.0
		if get_world_3d().direct_space_state.intersect_shape(q, 1).is_empty():
			return p
	return w.at(x, z)
func add_item(id: String, p: Vector3, on: Callable) -> void:
	var n := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = .45
	s.height = .9
	n.mesh = s
	n.material_override = glow(Color(1.0,.32,.22))
	n.position = p
	add_child(n)
	items.append({"n": n, "p": p, "r": 3.0, "k": "it", "id": id, "on": on})
func spawn_card(i: int, p: Vector3) -> void:
	cards.append({"i": i, "p": p})
func _cards() -> void:
	var P := [w.site("steeple", 32.62), w.at(40, 384, 2), w.at(-300, 40, 4), w.at(405, 140, 4), w.at(-470, -250, 6), w.at(300, -180, 5), w.at(-75, -60, 4), w.at(118, -372, 3), w.at(120, 610, 4), w.site("observatory", 17)]
	for i in P.size():
		P[i].y = maxf(P[i].y, maxf(w.surface_y(P[i].x, P[i].z), 0) + 2.5)
		spawn_card(i, P[i])
		if F.has("card%d" % i):
			continue
		var n := MeshInstance3D.new()
		var q := QuadMesh.new()
		q.size = Vector2(1.5, 1.0)
		n.mesh = q
		var pm := StandardMaterial3D.new()
		pm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		pm.cull_mode = BaseMaterial3D.CULL_DISABLED
		pm.albedo_texture = load("res://assets/tex/card.webp")
		n.material_override = pm
		n.position = P[i] + (Vector3(1.6, 1.4, 0) if i > 0 else Vector3(2.0, -1.0, 13.0))
		add_child(n)
		items.append({"n": n, "p": n.position, "r": 3.4, "k": "card", "id": str(i)})
func _clues() -> void:
	for c in [["scar", roof(-10, 286.8)], ["wreck", w.at(-560, 478)], ["log", w.at(172, 634)], ["miller", w.at(300, 146.5)], ["stone", w.site("stones")], ["nest", w.at(432, -290)], ["rain", w.site("ledge")], ["camp", w.site("camp")]]:
		var id: String = c[0]
		var p: Vector3 = c[1]
		acts.append({"p": p, "r": 6.0, "label": "查看", "fn": clue.bind(id), "on": func() -> bool: return id != "stone" or F.has("seal")})
		if not F.has("cl_"+id):
			var b := beam(p, 22, .5, Color(.5,.85,1), .32)
			items.append({"n": b, "p": Vector3(0,-999,0), "r": 0, "k": "cl", "id": id})
	seal = w.solid("r_stone", w.site("stones", -.2), 0, 1.5, metal_mat("8f939c","5fc7d6",.35,.05))
	for i in 7:
		var a := i*TAU/7
		w.solid("r_stone", w.at(-560 + cos(a)*13, 190 + sin(a)*13, -.3), -a, .85, metal_mat("82868f","6f8a72",.6,.05))
	acts.append({"p": w.site("observatory", 16.35), "r": 7.0, "label": "眺望", "fn": peak, "on": func() -> bool: return not F.has("fin")})
	acts.append({"p": w.site("steeple", 31), "r": 5.0, "label": "啼叫", "fn": ending, "on": func() -> bool: return F.has("fin") and not F.has("end")})
	acts.append({"p": w.site("steeple", 31), "r": 5.0, "label": "等待天色变化", "fn": func() -> void: g.next_hour(), "on": func() -> bool: return F.has("end")})
func clue(id: String) -> void:
	var c: Array = Txt.CLUE[id]
	await g.ui.say(c[0], [c[1]])
	if not F.has("cl_"+id):
		F["cl_"+id] = 1
		g.snd.play("j_clue", .8)
		g.ui.toast("风闻册已更新", c[0], Color("8fd6e8"))
		_drop("cl", id)
		g.store()
func _drop(k: String, id: String) -> void:
	for i in range(items.size()-1, -1, -1):
		if items[i].k == k and items[i].id == id:
			items[i].n.queue_free()
			items.remove_at(i)
# ---- the four winds
func spirit(id: String, mesh: String, sc: float, a: String, b: String) -> Node3D:
	var n := Node3D.new()
	add_child(n)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/spirit.gdshader")
	var c := Color(a)
	var d := Color(b)
	m.set_shader_parameter("tint", Vector3(c.r,c.g,c.b))
	m.set_shader_parameter("tint2", Vector3(d.r,d.g,d.b))
	var i := Lib.inst(mesh, m, n, Vector3.ZERO, 0, sc)
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n.visible = false
	n.set_meta("m", m)
	n.set_meta("i", i)
	spirits[id] = n
	return n
func curve(pts: Array, closed := true) -> Curve3D:
	var c := Curve3D.new()
	c.bake_interval = 2.0
	var n := pts.size()
	for i in (n+1 if closed else n):
		var p: Vector3 = pts[i % n]
		var a: Vector3 = pts[(i-1+n) % n] if closed or i > 0 else p
		var b: Vector3 = pts[(i+1) % n] if closed or i < n-1 else p
		var t := (b-a)*.17
		c.add_point(p, -t, t)
	return c
func gpath(xz: Array, up: float, closed := true) -> Curve3D:
	var P := []
	for a in xz:
		P.append(Vector3(a[0], maxf(w.surface_y(a[0], a[1]), 0) + (a[2] if a.size() > 2 else up), a[1]))
	return curve(P, closed)
func _west() -> void:
	for k in w.info.strokes:
		var s: Array = w.info.strokes[k]
		for i in s.size()-1:
			for q in 3:
				var t := q/3.0
				var x := -395.0 + lerpf(s[i][0], s[i+1][0], t)
				var z := 112.0 - lerpf(s[i][1], s[i+1][1], t)
				chalk_pts.append(w.at(x, z))
				chalk_hit.append(false)
	spirit("horse", "w_horse", 3.4, "fff6e2", "bcd3da")
	if F.has("wind_w") or F.has("horse_up"):
		w.chalk_all()
func _south() -> void:
	spirit("cat", "w_cat2", 7.5, "ffd9a0", "f0a070")
	for i in 3:
		if F.has("mill%d" % i):
			w.spinners[i].speed = 1.15
func _north() -> void:
	spirit("whale", _m("w_whale","v_cod"), 14.0, "cfe9f2", "5f9fb8")
	spirits.whale.get_meta("m").set_shader_parameter("swim", 1.0)
	spirits.whale.get_meta("m").set_shader_parameter("wob", .006)
	var o := w.site("organ")
	for i in 5:
		var a := -1.1 + i*.55
		var p := w.at(o.x - 8 + cos(a+PI)*-34.0, o.z + sin(a)*44.0)
		var h = 9.0 + [0,5,2,8,4][i]*1.0
		var n := w.solid("pipe", p, i*.7, 1.0)
		n.scale = Vector3(1.6, h/ maxf(1.0, n.mesh.get_aabb().size.y), 1.6)
		w.body.get_child(w.body.get_child_count()-1).global_transform = n.global_transform
		var top = p + Vector3.UP*h
		var col: Color = [Color(.4,.85,1),Color(1,.75,.35),Color(1,.45,.4),Color(.55,1,.6),Color(.85,.6,1)][i]
		var r := MeshInstance3D.new()
		r.mesh = ring_mesh(3.4, .16)
		r.material_override = glow(col*.55)
		r.position = top + Vector3.UP*1.2
		add_child(r)
		pipes.append({"p": top, "n": r, "c": col, "g": 0.0, "cd": 0.0, "pitch": [1.0, 1.498, 1.122, 1.682, 1.335][i]})
func _east() -> void:
	spirit("owl", "w_owl", 4.6, "ffe9c4", "8fa0d8")
	var b := w.site("grove")
	var e := w.site("owltree")
	Lib.inst("lamp", null, self, w.at(b.x, b.z))
	w.lamp(b.x, b.z)
	for i in 8:
		var t := (i+1)/8.0
		var x := lerpf(b.x, e.x, t) + sin(t*7.5)*46*(1.0-t*.5)
		var z := lerpf(b.z, e.z, t) + cos(t*6.0)*26*(1.0-t)
		var p := w.at(x, z)
		var l := Lib.inst("lamp", Lib.smat("prop", {"glow": 0.0}, "lampoff"), self, p, t*6, 1.5)
		var s := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 1.0
		sm.height = 2.0
		s.mesh = sm
		s.material_override = glow(Color(1,.62,.25), .28)
		s.position = p + Vector3.UP*5.4
		add_child(s)
		s.visible = F.has("wind_e")
		if F.has("wind_e"):
			l.material_override = Lib.smat("prop")
		lamps.append({"p": p + Vector3.UP*5.4, "n": l, "s": s, "on": F.has("wind_e")})
var fire: MeshInstance3D
func _streams() -> void:
	var defs := [["w", gpath([[-250,250],[-330,60],[-300,-70],[-420,-90],[-520,20],[-520,170],[-430,270],[-330,300]], 16)], ["s", gpath([[190,240],[300,300],[430,300],[590,260],[600,120],[480,40],[330,70],[220,130]], 15)], ["n", gpath([[-560,-180],[-600,-330],[-560,-450],[-400,-480],[-300,-380],[-360,-240]], 24)], ["e", gpath([[230,-220],[330,-370],[470,-420],[590,-320],[560,-180],[400,-110]], 22)], ["all", gpath([[-60,470],[250,480,20],[520,420,26],[690,150,30],[660,-200,40],[430,-520,60],[120,-600,110],[-200,-590,110],[-480,-560,60],[-700,-250,40],[-690,120,40],[-520,400,30],[-300,500,20]], 14)], ["up", gpath([[-140,-190,12],[-190,-330,26],[-150,-470,46],[-20,-560,60],[120,-520,70],[150,-420,80]], 20, false)]]
	for d in defs:
		var c: Curve3D = d[1]
		var L := c.get_baked_length()
		var mid := c.sample_baked(L*.5)
		var r2 := 0.0
		for i in 40:
			r2 = maxf(r2, c.sample_baked(L*i/40.0).distance_squared_to(mid))
		var s := {"id": d[0], "curve": c, "mid": mid, "rad2": pow(sqrt(r2)+12, 2), "v": 38.0, "on": false, "n": _ribbon(c)}
		pl.streams.append(s)
	for t in [[250,300,40],[-60,-50,60],[-300,-150,60],[330,40,45],[520,190,45],[-200,150,55],[-470,130,55],[-430,-230,70],[180,-250,80],[470,-180,60],[90,-330,120],[-90,-250,120],[-560,440,40],[560,490,40],[165,600,40],[10,420,45]]:
		var p := w.at(t[0], t[1])
		p.y = maxf(p.y, 0)
		pl.thermals.append({"p": p, "r": 16.0, "top": p.y + t[2], "s": 12.0, "on": false, "wind": true, "n": beam(p, t[2], 10.5, Color(1.0,.86,.62), .30, 1.0)})
	for t in [[64,322,64],[300,140,28],[-10,264,26],[-255,275,30],[120,300,24]]:
		var p := roof(t[0], t[1])
		pl.thermals.append({"p": p, "r": 13.0, "top": p.y + t[2], "s": 9.5, "on": true, "n": beam(p, t[2], 6.0, Color(.75,.82,.88), .16, 1.0)})
	for t in [[322,214,50],[414,146,50],[482,292,50],[-300,70,45],[-425,-262,55],[215,-120,45]]: # sun-warmed clearings: lift that is there from the start
		var p := w.at(t[0], t[1])
		pl.thermals.append({"p": p, "r": 15.0, "top": p.y + t[2], "s": 11.5, "on": true, "n": beam(p, t[2], 10.0, Color(1.0,.84,.58), .30, 1.0)})
	refresh()
func _ribbon(c: Curve3D) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var L := c.get_baked_length()
	var n := int(L/5.0)
	for k in 4:
		var pv := []
		for i in n+1:
			var o := L*i/n
			var p := c.sample_baked(o, true)
			var q := c.sample_baked(minf(o+2, L), true)
			var f := (q-p).normalized() if q != p else Vector3.FORWARD
			var r := f.cross(Vector3.UP).normalized()
			var u := r.cross(f)
			var a := k*TAU/4 + o*.02
			var e := p + (r*cos(a) + u*sin(a))*3.0
			var tw := (r*-sin(a)+u*cos(a))*.34
			var cu := [e-tw, e+tw, o/26.0]
			if pv:
				for v in [[pv[0],0,pv[2]],[cu[0],0,cu[2]],[pv[1],1,pv[2]],[pv[1],1,pv[2]],[cu[0],0,cu[2]],[cu[1],1,cu[2]]]:
					st.set_uv(Vector2(v[1], v[2]))
					st.add_vertex(v[0])
			pv = cu
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	var mt := ShaderMaterial.new()
	mt.shader = load("res://shaders/stream.gdshader")
	m.material_override = mt
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)
	return m
func refresh() -> void:
	var n := winds()
	for s in pl.streams:
		s.on = F.has("wind_"+s.id) if s.id in WN else (n == 4 if s.id == "all" else n >= 2)
		s.n.visible = s.on
	for t in pl.thermals:
		if t.has("wind"):
			t.on = F.has("wind_s")
	for t in pl.thermals:
		t.n.visible = t.on
	pl.gift = {"dash": F.has("wind_w"), "warm": F.has("wind_s"), "horn": F.has("wind_n"), "still": F.has("wind_e")}
	if F.has("seal") and seal:
		seal.position.y = w.site("stones").y - 3.6
func start_chase(id: String, c: Curve3D, need := 7.0, v := 24.0, r := 13.0) -> void:
	chase = {"id": id, "c": c, "o": c.get_closest_offset(pl.position + pl.fwd()*18), "k": 0.0, "need": need, "v": v, "r": r}
	spirits[ANIMAL[id]].visible = true
	spirits[ANIMAL[id]].get_meta("m").set_shader_parameter("run", 1.0)
	g.goal_dirty()
func give(id: String) -> void:
	g.cine = true
	pl.locked = true
	chase = {}
	gauge.k = 0
	var s: Node3D = spirits[ANIMAL[id]]
	s.visible = true
	var m: ShaderMaterial = s.get_meta("m")
	m.set_shader_parameter("run", 0.0)
	var f := pl.position
	f.y = maxf(f.y, w.surface_y(f.x, f.z) + 9.0)
	pl.hold(f)
	pl.pit = 0
	var d := Vector3(-sin(pl.yaw), 0, -cos(pl.yaw))
	var sp := {"w": 11.0, "s": 17.0, "n": 27.0, "e": 11.0}
	s.position = f + d*float(sp[id]) + Vector3.UP*(1.0 if id != "n" else 2.0)
	s.rotation = Vector3(0, pl.yaw + (.9 if id != "n" else 1.1) + PI*.5, 0)
	var side := d.cross(Vector3.UP)
	g.cam.over = {"p": f - d*6.5 + side*4.6 + Vector3.UP*2.4, "t": f + d*float(sp[id])*.55 + Vector3.UP*1.2, "fov": 52.0, "sp": 1.4}
	await get_tree().create_timer(1.0).timeout
	g.snd.play({"w":"neigh","s":"meow","n":"whale","e":"owl"}[id], .9)
	await get_tree().create_timer(.7).timeout
	await g.ui.say(Txt.NAME[ANIMAL[id]], Txt.WIND[id])
	F["wind_"+id] = 1
	refresh()
	g.snd.play("j_wind", .9)
	var c: Vector2 = [Vector2(-420,130), Vector2(430,170), Vector2(-440,-320), Vector2(430,-300)][WN[id]]
	g.awaken(id, Vector2(f.x, f.z), c)
	var tw := create_tween().set_parallel()
	tw.tween_property(s, "position", s.position + d*160 + Vector3.UP*70, 4.0).set_ease(Tween.EASE_IN)
	tw.tween_method(func(a: float) -> void: m.set_shader_parameter("a", a), 1.0, 0.0, 3.6)
	var gi: Array = Txt.GIFT[id]
	await get_tree().create_timer(1.4).timeout
	g.ui.popup(gi[0], Txt.keys(gi[1]), 6.5)
	await get_tree().create_timer(2.6).timeout
	g.cam.over = {}
	g.cine = false
	pl.locked = false
	pl.launch(16.0, 8.0)
	s.visible = false
	pl.feathers = pl.total
	g.store()
	g.goal_dirty()
	if id == "w":
		g.ui.tip(Txt.GIFT.w[1], 8.0)
func markers() -> Array:
	var o := []
	if not F.has("met_glen") and not g.run and not g.cine and winds() < 4: # he stays marked until they have spoken
		o.append([npcs.glen.p + Vector3.UP*1.7, UI.GOLD, "石像鬼 格伦　%d 米" % int(pl.position.distance_to(npcs.glen.p))])
	elif g.point_t > 0:
		var q: Array = goal()
		if q[1] != null:
			o.append([q[1], UI.GOLD, "%d 米" % int(pl.position.distance_to(q[1]))])
	return o
func goal() -> Array: # [text key, position]
	if g.run:
		return ["", null]
	if chase:
		return [chase.id+"2", spirits[ANIMAL[chase.id]].position]
	if F.has("end"):
		return ["free", null]
	if F.has("fin"):
		return ["fin", w.site("steeple", 31)]
	if winds() == 4:
		return ["peak", w.site("observatory", 16)]
	if not F.has("met_glen"):
		return ["glen", npcs.glen.p]
	if puffs:
		return ["s2", puffs[0].p]
	if pl.ember > 0:
		for l in lamps:
			if not l.on:
				return ["e1", l.p]
	var best := 1e9
	var r := ["any", null]
	for k in WN:
		if not F.has("wind_"+k):
			var p: Vector3 = {"w": w.site("horse", 6), "s": _next_mill(), "n": w.site("organ", 20), "e": w.site("grove", 5)}[k]
			var d := pl.position.distance_to(p)
			if d < best:
				best = d
				r = [k+"1" if d < 190 else "any", p]
	return r
func _next_mill() -> Vector3:
	for i in 3:
		if not F.has("mill%d" % i):
			return w.spinners[i].home.position
	return w.site("catmound", 5)
# ---- every frame
func tick(dt: float) -> void:
	var p := pl.position
	var T := Time.get_ticks_msec()*.001
	gauge.k = 0
	for i in range(items.size()-1, -1, -1):
		var it: Dictionary = items[i]
		var n: Node3D = it.n
		if it.has("on"):
			n.visible = it.on.call()
			if not n.visible:
				continue
		var d: float = it.p.distance_to(p)
		if d > 240 and it.k != "fe":
			continue
		if it.k == "fe":
			n.rotation.y = T*1.4
		elif it.k == "card":
			n.rotation.y = T*.9
			n.position.y = it.p.y + sin(T*2)*.15
		elif it.k == "pw":
			it.h.rotation.z -= dt*(1.0 + g.atmos.live(it.p)*5.0)
		if d < it.r + (pl.spd*.02):
			pick(it, i)
	_w(dt)
	_s(dt)
	_n(dt, T)
	_e(dt, T)
	_chase(dt, T)
	for b in bells:
		if not b.hit and F.has("met_cod"):
			b.n.scale = Vector3.ONE*(1.0+.15*sin(T*4))
			if p.distance_to(b.p) < 11 and pl.flying() and pl.alt < 9 and pl.spd > 10:
				b.hit = true
				F["bell%d" % bells.find(b)] = 1
				g.snd.play("bell", .9, 1.2)
				g.ui.popup("船钟响了")
				b.n.material_override = glow(Color(1,.8,.4))
				g.store()
	for r in ravens:
		if not r.gone and F.has("met_scare") and p.distance_to(r.p) < 7 and pl.spd > 15:
			r.gone = true
			var k := ravens.find(r)
			F["raven%d" % k] = 1
			g.snd.play("flap", 1.0, .8)
			var tw := create_tween()
			tw.tween_property(r.n, "position", r.p + Vector3(40, 50, -60), 3.0)
			tw.tween_callback(r.n.hide)
			g.ui.popup("渡鸦飞走了")
			g.store()
	for s in sheep:
		var d: Vector3 = s.n.position - p
		d.y = 0
		if d.length() < 13 and pl.flying():
			var q: Vector3 = s.n.position + d.normalized()*dt*7
			s.n.position = w.at(q.x, q.z, absf(sin(T*13+s.s))*.35)
			s.n.rotation.y = atan2(-d.x, -d.z) + PI*.5
			s.r = .5
			if randf() < dt*.35:
				g.snd.at("sheep", s.n.position, p, 50, .6, randf_range(.85, 1.2))
	for id in npcs:
		var n: Dictionary = npcs[id]
		n.react = maxf(0, n.react - dt)
		n.node.position.y = n.p.y + absf(sin(n.react*9))*n.react*.35
		if id != "gnome" and id != "scare" and id != "glen":
			n.node.rotation.y = n.yaw + sin(T*.6 + n.p.x)*.35*g.atmos.live(n.p) + n.react*4.0
func pick(it: Dictionary, i: int) -> void:
	it.n.queue_free()
	items.remove_at(i)
	match it.k:
		"fe":
			F["fe_"+it.id] = 1
			feather()
		"pw":
			F["pw"+it.id] = 1
			pins = pw_count()
			g.snd.play("pin", .8, 1.0 + (pins % 5)*.06)
			pl.feathers = pl.total
			g.ui.popup("小风车", "%d / %d" % [pins, pw_total], 1.8)
			if pins == 10:
				paint(1)
			elif pins == 20:
				paint(3)
		"it":
			F["has_"+it.id] = 1
			g.snd.play("j_clue", .7)
			g.ui.toast("拾得红鱼漂", "带回去交给花园地精比尔。")
		"card":
			F["card"+it.id] = 1
			g.postcard(int(it.id))
	g.store()
func pw_count() -> int:
	var n := 0
	for i in pw_total:
		n += int(F.has("pw%d" % i))
	return n
func feather() -> void:
	F.fe = int(F.get("fe", 0)) + 1
	pl.set_total(3 + F.fe)
	g.snd.play("j_feather", .9)
	g.ui.popup("新的尾羽", "可以连续扇动翅膀的次数增加了", 3.0)
	g.store()
func paint(i: int) -> void:
	if F.has("paint%d" % i):
		return
	F["paint%d" % i] = 1
	g.ui.toast("获得新漆：" + Rooster.PAINTS[i].n, "可以在风闻册中更换。")
	g.store()
func _w(dt: float) -> void:
	if F.has("wind_w") or chase or F.has("horse_up"):
		if F.has("horse_up") and not F.has("wind_w") and not chase and pl.position.distance_to(w.site("horse")) < 120:
			_horse_run()
		return
	if pl.position.distance_to(w.site("horse")) > 120:
		return
	var n := 0
	var blew := false
	for i in chalk_pts.size():
		if chalk_hit[i]:
			n += 1
			continue
		var cd := Vector2(pl.position.x - chalk_pts[i].x, pl.position.z - chalk_pts[i].z).length()
		if absf(pl.position.y - chalk_pts[i].y) < 9.5 and cd < (7.5 if pl.flying() and pl.spd > 11 else 3.5):
			chalk_hit[i] = true
			n += 1
			w.chalk_dab(chalk_pts[i].x, chalk_pts[i].z, 6.0)
			blew = true
	if blew:
		w.chalk_push()
		g.puff(pl.position - Vector3.UP*2, Color(.75,.85,.5))
		if randf() < .3:
			g.snd.play("grass", .35, randf_range(1.2, 1.6))
	var k := float(n)/chalk_pts.size()
	if n > 0:
		gauge = {"k": 1, "v": k/.9, "t": "白马的轮廓", "c": Color("f6ead2")}
	if k >= .9:
		F.horse_up = 1
		w.chalk_all()
		g.snd.play("neigh", 1.0)
		g.ui.popup("白马醒了", "追上去，和它并肩飞行")
		g.cam.shake = 2.0
		_horse_run()
func _horse_run() -> void:
	start_chase("w", gpath([[-395,112],[-330,60],[-290,-20],[-340,-80],[-440,-60],[-520,30],[-540,140],[-470,220],[-380,250],[-300,200]], 3.2), 7.0, 25.0)
func _s(dt: float) -> void:
	if F.has("wind_s"):
		return
	var all := true
	for i in 3:
		if F.has("mill%d" % i):
			continue
		all = false
		var h: Node3D = w.spinners[i].home
		var l := h.global_transform.affine_inverse() * pl.position
		var pz: float = h.get_meta("z", l.z)
		h.set_meta("z", l.z)
		if signf(pz) != signf(l.z) and absf(pz - l.z) < 6 and Vector2(l.x, l.y).length() < 9.5 and pl.flying():
			if pl.spd > 20:
				F["mill%d" % i] = 1
				g.store()
				g.snd.play("creak", .9, .7)
				g.snd.play("dash", .8)
				g.cam.kick = 1.0
				w.spinners[i].speed = 7.0
				create_tween().tween_method(_spin.bind(i), w.spinners[i].speed, 1.15, 5.0)
				g.ui.popup("风车转起来了")
				g.puff(h.position, Color(1,.85,.6), 26)
			else:
				w.spinners[i].speed = .5
				create_tween().tween_method(_spin.bind(i), w.spinners[i].speed, 0.0, 1.2)
				g.snd.play("creak", .6, 1.1)
				g.ui.tip("速度不够，叶片晃了晃又停下了。先飞高，再俯冲穿过去。")
	if all and puffs.is_empty() and not g.cine and pl.position.distance_to(w.site("catmound")) < 330:
		var c: Node3D = spirits.cat
		c.visible = true
		c.position = w.site("catmound", 5.5)
		g.snd.play("meow", 1.0, .6)
		g.ui.popup("南风伸了个懒腰", "追着绒球飞，别被爪子拍到")
		g.cam.shake = 1.6
		for i in 7:
			var a: Array = [[400,230],[470,250],[540,200],[560,120],[480,70],[390,90],[350,160]][i]
			var n := MeshInstance3D.new()
			var sm := SphereMesh.new()
			sm.radius = 1.3
			sm.height = 2.6
			n.mesh = sm
			n.material_override = glow(Color(1,.92,.7), .92)
			n.position = w.at(a[0], a[1], 6.0 + (i%3)*4)
			add_child(n)
			puffs.append({"n": n, "p": n.position})
			add_child(beamat(n))
		g.goal_dirty()
	if puffs:
		var c: Node3D = spirits.cat
		var m: ShaderMaterial = c.get_meta("m")
		m.set_shader_parameter("run", 1.0)
		cat_cd -= dt
		var d := pl.position - c.position
		d.y = 0
		var sp := clampf(d.length()*.55, 7.0, 25.0) if cat_cd < 0 else 2.0
		var np := c.position + d.normalized()*sp*dt
		np.y = w.ground(np.x, np.z) + 5.6 + absf(sin(Time.get_ticks_msec()*.006))*1.6
		c.position = np
		c.rotation.y = lerp_angle(c.rotation.y, atan2(-d.x, -d.z) - PI*.5, 1.0-exp(-5*dt))
		if d.length() < 8.0 and pl.position.y - np.y < 7.5 and cat_cd < 0 and pl.flying():
			cat_cd = 3.0
			pl.lift = 17.0
			pl.tumble = .5
			pl.spd *= .6
			g.snd.play("meow", .8, .8)
			g.cam.shake = 2.2
			g.ui.popup("被拍了一爪子", "", 1.4)
		gauge = {"k": 1, "v": 1.0 - puffs.size()/7.0, "t": "绒球", "c": Color("ffd9a0")}
		if puffs[0].p.distance_to(pl.position) < 6.0:
			puffs[0].n.queue_free()
			puffs.pop_front()
			g.snd.play("pin", .9, 1.0 + (7-puffs.size())*.08)
			pl.feathers = minf(pl.total, pl.feathers+1)
			pl.spd = minf(pl.spd+5, 46)
			g.goal_dirty()
			if puffs.is_empty():
				give("s")
		for i in puffs.size():
			puffs[i].n.scale = Vector3.ONE*(1.5 + .2*sin(Time.get_ticks_msec()*.006) if i == 0 else .7)
func beamat(n: Node3D) -> Node:
	var b := beam(Vector3.ZERO, 30, .8, Color(1,.85,.5), .25)
	remove_child(b)
	n.add_child(b)
	return Node.new()
func _n(dt: float, T: float) -> void:
	var o := w.site("organ")
	var near := pl.position.distance_to(o + Vector3.UP*12) < 95
	for q in pipes:
		q.g = maxf(0, q.g - dt*1.1)
		q.cd -= dt
		(q.n.material_override as ShaderMaterial).set_shader_parameter("col", Vector3(q.c.r, q.c.g, q.c.b)*(.5 + q.g*1.6))
		q.n.scale = Vector3.ONE*(1.0 + q.g*.35)
	if not near:
		tune_play = -1.0 if tune_play < 0 else tune_play
		return
	for i in 5:
		var q: Dictionary = pipes[i]
		var d := Vector2(pl.position.x - q.p.x, pl.position.z - q.p.z).length()
		var h: float = pl.position.y - q.p.y
		if d < 5.5 and h > -1 and h < 17 and q.cd < 0 and pl.flying():
			q.cd = 1.6
			pl.lift = maxf(pl.lift, 8.0)
			pl.feathers = minf(pl.total, pl.feathers+1)
			note(i)
			_played(i)
	if F.has("wind_n") or chase or g.cine:
		return
	if tune.is_empty():
		_new_tune()
	if tune_play >= 0:
		tune_play += dt
		var k := int(tune_play/.72) - 1
		if k != tune_seen and k >= 0:
			tune_seen = k
			if k < tune.size():
				note(tune[k])
		if k >= tune.size():
			tune_play = -1.0
			tune_i = 0
			g.ui.tip("轮到你了。按刚才的顺序，从发光的石柱上方飞过。", 5.0)
	gauge = {"k": 1, "v": (tune_round + float(tune_i)/tune.size())/3.0, "t": "正在聆听" if tune_play >= 0 else "北风的调子", "c": Color("8fd6e8")}
func note(i: int) -> void:
	pipes[i].g = 1.0
	g.snd.play("pipe", .9, pipes[i].pitch)
var tune_err := 0
func _new_tune() -> void:
	tune_err = 0
	var r: Array = [[0,2,4],[1,0,2,3],[4,2,0,1,3]][mini(tune_round, 2)]
	tune.assign(r)
	tune_play = 0.0
	tune_seen = -1
	tune_i = 0
func _played(i: int) -> void:
	if F.has("wind_n") or tune.is_empty() or tune_play >= 0 or chase:
		return
	if tune[tune_i] == i:
		tune_err = 0
		tune_i += 1
		if tune_i >= tune.size():
			tune_round += 1
			tune.clear()
			tune_i = 0
			g.snd.play("j_clue", .8)
			if tune_round >= 3:
				g.snd.play("whale", 1.0)
				g.ui.popup("海里传来了回应", "北风浮上来了，跟上它")
				g.cam.shake = 2.5
				start_chase("n", gpath([[-500,-260],[-470,-370],[-560,-440],[-660,-380],[-680,-270],[-600,-190]], 26), 8.0, 21.0, 24.0)
	elif tune_i > 0 or true:
		g.snd.play("clang", .3, .6)
		tune_err += 1
		if tune_err < 3: # one stray note is forgiven, and the right pipe hints at itself
			pipes[tune[tune_i]].g = .8
			return
		tune_err = 0
		g.ui.tip("音不对，再听一遍。", 2.5)
		tune_play = 0.0
		tune_seen = -1
		tune_i = 0
func _e(dt: float, T: float) -> void:
	var b := w.site("grove", 0)
	if F.has("wind_e") and not F.has("met_witch"):
		return
	if pl.position.distance_to(b + Vector3.UP*2) < 6.5 and pl.ember <= 0 and (not F.has("wind_e") or (F.has("met_witch") and not F.has("q_witch"))):
		ember_t = 1.0
		pl.ember = 1.0
		g.snd.play("fire", 1.0)
		g.ui.popup("尾羽上有火了", "飞得越快，火烧得越旺", 2.4)
		g.goal_dirty()
	if pl.ember <= 0:
		return
	ember_t -= dt/12.0*lerpf(1.7, .62, clampf((pl.spd-10)/26.0, 0, 1))
	gauge = {"k": 1, "v": ember_t, "t": "尾羽上的火", "c": Color("ff9a4a")}
	g.spark(dt)
	if ember_t <= 0:
		pl.ember = 0
		g.snd.play("splash", .4, 1.6)
		g.ui.tip("火灭了。已经点亮的灯笼会一直亮着，回到最近的灯笼就能重新取火。", 6.0)
		g.goal_dirty()
		return
	if F.has("wind_e"):
		if pl.position.distance_to(npcs.witch.p) < 9 and F.has("met_witch") and not F.has("q_witch"):
			F.q_witch = 1
			pl.ember = 0
			g.snd.play("fire", .9)
			await g.ui.say(Txt.NAME.witch, Txt.TALK.witch.done)
			feather()
	else:
		for l in lamps:
			if l.p.distance_to(pl.position) < 9.5:
				if not l.on:
					l.on = true
					l.s.visible = true
					l.n.material_override = Lib.smat("prop")
					g.snd.play("fire", .8, 1.2)
					g.snd.play("pin", .5, .7)
					g.puff(l.p, Color(1,.65,.3), 18)
					g.goal_dirty()
				ember_t = 1.0
		if lamps.all(func(l) -> bool: return l.on):
			pl.ember = 0
			g.snd.play("owl", 1.0)
			g.ui.popup("林子亮了", "跟着猫头鹰穿过树林")
			start_chase("e", gpath([[430,-300],[500,-330],[540,-250],[490,-180],[400,-170],[330,-230],[340,-320],[400,-370]], 15), 7.0, 23.0)
func relight() -> void: # a burned-out tail can take fire again from any lit lantern
	if pl.ember > 0 or F.has("wind_e"):
		return
	for l in lamps:
		if l.on and l.p.distance_to(pl.position) < 8.0:
			ember_t = 1.0
			pl.ember = 1.0
			g.snd.play("fire", .8)
			g.goal_dirty()
			return
func _chase(dt: float, T: float) -> void:
	relight()
	if not chase:
		return
	var s: Node3D = spirits[ANIMAL[chase.id]]
	var c: Curve3D = chase.c
	var L := c.get_baked_length()
	var d := s.position.distance_to(pl.position)
	var v: float = chase.v * clampf(1.35 - d*.009, .30, 1.15)
	chase.o = fmod(chase.o + v*dt, L)
	var p := c.sample_baked(chase.o, true)
	var q := c.sample_baked(fmod(chase.o+4, L), true)
	s.position = p + Vector3.UP*sin(T*2.2)*.8
	var f := (q-p).normalized()
	s.rotation = Vector3(0, atan2(-f.x, -f.z) - PI*.5, 0)
	if pl.st == Player.FLY and d < 60 and (s.position - pl.position).dot(f) > -8.0: # the wind carries whoever follows it
		var k := smoothstep(60, 25, d)
		pl.spd = maxf(pl.spd, Lib.damp(pl.spd, v + clampf((d - 7.0)*.6, -2.0, 12.0), 1.8*k, dt))
		pl.lift = maxf(pl.lift, clampf((s.position.y - pl.position.y)*.9 + 1.5, 0, 9)*k)
	if d < chase.r:
		chase.k += dt
		pl.feathers = minf(pl.total, pl.feathers + dt)
	else:
		chase.k = maxf(0, chase.k - dt*.12)
	if chase.id == "w" and randf() < dt*2.2 and d < 70:
		g.snd.play("step", .5*(1-d/70), .6)
	gauge = {"k": 1, "v": chase.k/chase.need, "t": "靠近" + Txt.NAME[ANIMAL[chase.id]], "c": Color("f2b84b")}
	if chase.k >= chase.need and not g.cine:
		give(chase.id)
func _spin(v: float, i: int) -> void:
	w.spinners[i].speed = v
# ---- people
func talk(id: String) -> void:
	var t: Dictionary = Txt.TALK[id]
	var n: Dictionary = npcs[id]
	pl.locked = true
	n.react = .6
	var d: Vector3 = n.p - pl.position
	d.y = 0
	if d.length() > .3:
		pl.aim_yaw = atan2(-d.x, -d.z)
		pl.yaw = pl.aim_yaw
	if id in ["fox", "witch", "ship"] and d.length() > .3: # the vane swings round to face the guest, turned a little toward the camera
		n.yaw = atan2(d.z, -d.x) + .45
	var side := d.normalized().cross(Vector3.UP) if d.length() > .3 else Vector3.RIGHT
	var mid: Vector3 = (n.p + pl.position)*.5 + Vector3.UP*.75
	var cp := mid + side*4.6 - d.normalized()*1.6 + Vector3.UP*.7
	cp.y = maxf(cp.y, w.ground(cp.x, cp.z)+1.0)
	cp += (cp - mid) * clampf(absf(n.p.y - pl.position.y)*.12, 0, .8)
	g.cam.over = {"p": cp, "t": mid - Vector3.UP*.25, "fov": 46.0, "sp": 2.2}
	var k := "hint"
	var after := Callable()
	var met := F.has("met_"+id)
	F["met_"+id] = 1
	var nw := winds()
	if F.has("end") and met:
		k = "end"
	match id:
		"glen":
			if not met:
				k = "first"
			elif not F.has("end"):
				k = "four" if nw == 4 else ("one" if nw > 0 and not F.has("glen_one") else "hint")
				if k == "one":
					F.glen_one = 1
		"pig":
			if not met:
				k = "first"
			elif F.has("pig_ok") and not F.has("q_pig"):
				k = "done"
				F.q_pig = 1
				after = feather
			elif not F.has("q_pig"):
				k = "wait"
		"cod":
			if not met:
				k = "first"
			elif not F.has("q_cod"):
				if bells.all(func(b) -> bool: return b.hit):
					k = "done"
					F.q_cod = 1
					after = feather
				else:
					k = "wait"
		"gnome":
			if not met:
				k = "first"
			elif not F.has("q_gnome"):
				if F.has("has_float"):
					k = "done"
					F.q_gnome = 1
					after = feather
				else:
					k = "wait"
			elif not F.has("end"):
				k = "done"
		"scare":
			if not met:
				k = "first"
			elif not F.has("q_scare"):
				if ravens.all(func(r) -> bool: return r.gone):
					k = "done"
					F.q_scare = 1
					after = paint.bind(5)
				else:
					k = "wait"
			elif not F.has("end"):
				k = "done"
		"fox":
			var mills := F.has("mill0") and F.has("mill1") and F.has("mill2")
			if not met and not mills:
				k = "first"
			elif not F.has("q_fox"):
				if F.has("race3"):
					k = "done"
					F.q_fox = 1
					after = paint.bind(4)
				elif mills and not F.has("fox_bet"):
					k = "bet"
					F.fox_bet = 1
				else:
					k = "wait" if mills else "first"
			elif not F.has("end"):
				k = "done"
		"witch":
			if not met and not F.has("wind_e"):
				k = "first"
			elif not F.has("q_witch"):
				k = "bring" if F.has("wind_e") else "first"
			elif not F.has("end"):
				k = "done"
		"ship":
			if not met:
				k = "first"
			elif not F.has("end"):
				k = "four" if nw == 4 else "wait"
	if not t.has(k):
		k = "first"
	await g.ui.say(Txt.NAME[id], t[k])
	g.cam.over = {}
	pl.locked = false
	if after.is_valid():
		after.call()
	g.store()
	g.goal_dirty()
	if id == "glen" and k == "first":
		g.ui.tip("point", 8.0)
func crowed(big: bool) -> void:
	var p := pl.position
	for id in npcs:
		if npcs[id].p.distance_to(p) < 40:
			npcs[id].react = 1.0
	if F.has("met_pig") and not F.has("pig_ok") and p.y - npcs.pig.p.y > 45 and Vector2(p.x - npcs.pig.p.x, p.z - npcs.pig.p.z).length() < 45:
		F.pig_ok = 1
		g.ui.popup("普奇听见了", "回去看看他吧")
		g.store()
	if big and not F.has("seal") and p.distance_to(w.site("stones")) < 45:
		F.seal = 1
		g.cam.shake = 3.0
		g.snd.play("thunder", .7)
		create_tween().tween_property(seal, "position:y", seal.position.y - 3.4, 2.5)
		g.ui.popup("石碑沉下去了", "下面露出了刻字")
		g.store()
	if big:
		for it in items:
			if it.k in ["pw","fe","card"] and it.p.distance_to(p) < 170:
				g.ping(it.p)
# ---- finale
func peak() -> void:
	if winds() < 4:
		await g.ui.say("", ["望远镜的镜片上蒙着一层雾，什么也看不清。等四阵风都回来以后，再来看看吧。"])
		return
	g.cine = true
	pl.locked = true
	g.cam.over = {"p": pl.position + Vector3(7, 3.4, 9), "t": pl.position + Vector3(0, 1.0, -2), "fov": 50.0, "sp": .7}
	await get_tree().create_timer(1.2).timeout
	await g.ui.say("", Txt.PEAK)
	await g.ui.say("四阵风", [Txt.PEAK_ASK])
	g.cam.over = {}
	g.cine = false
	pl.locked = false
	F.asking = 1
	g.ask_dir = 0.001
func send_storm() -> void:
	F.fin = 1
	F.erase("asking")
	g.cine = true
	pl.locked = true
	g.snd.play("thunder", 1.0)
	g.snd.play("crow", 1.0, .9)
	g.cam.shake = 4.0
	g.storm_go()
	g.cam.over = {"p": pl.position + Vector3(9, 6, -26), "t": pl.position + Vector3(0, -8, 90), "fov": 62.0, "sp": .8}
	await get_tree().create_timer(6.5).timeout
	await g.ui.say("", Txt.FIN)
	g.cam.over = {}
	g.cine = false
	pl.locked = false
	g.home_stream()
	g.store()
	g.goal_dirty()
func ending() -> void:
	g.ending()
