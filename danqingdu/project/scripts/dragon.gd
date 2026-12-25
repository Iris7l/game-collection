class_name Dragon extends Boss
# 玄蛟：分节躯体，沿路径游走
var pts: Array = []; var segs: Array = []; var head: Node3D; var N := 26; var gap := .92; var y := 2.0; var hd := Vector3(0, 0, 1); var mode := "swim"; var tt := 0.0; var mouth: Array = []; var jaw_glow := 0.0; var mm := []; var aa := 0.0
func setup(b: Battle, d: Dictionary) -> void:
	B = b; id = "dragon"; D = Data.BOSSES.dragon; boss = true; _base(d); hp = hp_max; poise = poise_max; h = 2.6; rad = 1.15
	a = Actor.new(); a.fk = .4; add_child(a); a.ap = AnimationPlayer.new(); a.add_child(a.ap)   # 占位以复用受击接口
	head = Node3D.new(); B.add_child(head); var hm: Node3D
	if ResourceLoader.exists("res://assets/char/dragonhead.glb"): hm = load("res://assets/char/dragonhead.glb").instantiate(); hm.position = Vector3(0, -2.0, .55); a.mats.append_array(Kit.inkify(hm, {"keep_color": .8, "share": false, "bright": .82}))
	else: hm = _proc_head()
	head.add_child(hm)
	for i in N: var s := Node3D.new(); B.add_child(s); segs.append(s)
	_make_body()
	for i in N * 4 + 10: pts.append(position + Vector3(0, -3 - i * .1, -i * .25))
	invul = 2.5; B.focus = position; B.focus_t = 2.2; Snd.play("roar", 0); get_tree().create_timer(2.0, false).timeout.connect(func(): ready_ = true); think = 1.2
func _proc_head() -> Node3D:
	var n := Node3D.new(); var mt := Kit.mat(_scales(), Color(.5, .74, .7), {"keep_color": .8}); a.mats.append(mt); var w := Kit.mat(null, Color(.9, .9, .88), {"keep_color": .9})
	for q in [[Vector3(1.3, 1.0, 1.5), Vector3(0, .1, 0)], [Vector3(.85, .55, 1.2), Vector3(0, 0, 1.1)], [Vector3(.75, .22, 1.2), Vector3(0, -.5, .9)]]:
		var m := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = .5; s.height = 1.0; m.mesh = s; m.scale = q[0]; m.position = q[1]; m.material_override = mt; n.add_child(m)
	for sd in [-1, 1]:
		for j in 3: var m := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = .02; c.bottom_radius = .1; c.height = 1.1 - j * .25; m.mesh = c; m.position = Vector3(sd * (.35 + j * .16), .75 + j * .2, -.3 - j * .35); m.rotation = Vector3(-.9, 0, -sd * (.3 + j * .4)); m.material_override = w; n.add_child(m)
	return n
func _scales() -> Texture2D:
	var im := Image.create(128, 128, true, Image.FORMAT_RGB8)
	for yy in 128: for x in 128:
		var u := fmod(x / 16.0 + (.5 if (yy / 10) % 2 else 0.0), 1.0) - .5; var v := fmod(yy, 10) / 10.0; var q := sqrt(u * u * 3.0 + v * v * .8); var g := clampf(.75 - q * .6, .1, 1.0); im.set_pixel(x, yy, Color(g * .42, g * .72, g * .70))
	im.generate_mipmaps(); return ImageTexture.create_from_image(im)
func mid() -> Vector3: return head.position
func near_pt(p: Vector3) -> Vector3:
	var b := head.position; var bd := 1e9
	for i in range(0, N, 2):
		var s: Vector3 = segs[i].position
		if s.y > 3.6 or s.y < -1.2: continue
		var d := Vector2(s.x - p.x, s.z - p.z).length() + (0.0 if i == 0 else .4)
		if d < bd: bd = d; b = s
	if head.position.y < 4:
		var d := Vector2(head.position.x - p.x, head.position.z - p.z).length() - .3
		if d < bd: b = head.position
	return Vector3(b.x, 0, b.z)
func dist(p: Vector3) -> float:
	var q := near_pt(p); return Vector2(q.x - p.x, q.z - p.z).length()
func to_pl() -> Vector3: var d = B.pl.position - head.position; d.y = 0; return d.normalized()
func die() -> void:
	hp = 0; ready_ = false; interrupt(true); Snd.play("roar", -1, .8); B.focus = Vector3(head.position.x, 0, head.position.z); B.focus_t = 2.0
	for s in segs: Fx.ink(s.position, 8, 6, .9)
	for i in 10: Fx.trail_to(head.position, B.pl, Color(.95, .82, .45))
	var tw := create_tween().set_parallel(); for i in N: tw.tween_property(segs[i], "position:y", .3, .6).set_delay(i * .02).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_BOUNCE)
	tw.tween_method(func(_x): _pose(), 0.0, 1.0, 1.4)
	tw.tween_property(head, "position:y", .5, .6).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT); a.dissolve(2.4); B.died(self)

func _process(dt: float) -> void:
	aa += dt
	if hp <= 0: return
	burn -= dt; slow -= dt; rootcd -= dt; ddown -= dt; rcd -= dt; mark_t -= dt; invul -= dt; tick -= dt
	if burn > 0 and tick <= 0: tick = .5; hp -= burn_d * .5; if hp <= 0: die(); return
	if mark != "" and mark_t <= 0: set_mark("", 0)
	var tgt := head.position; var sp := 9.0
	if freeze > 0: freeze -= dt; a.par("flash_col", Color(.62, .85, 1)); a.par("flash", .35 if freeze > 0 else 0.0); return
	if broken > 0:
		broken -= dt; tgt = head.position + hd * .5; tgt.y = .9; sp = 1.2
	elif act:
		act.t += dt
		while act and act.ev.size() and act.t >= act.ev[0][0]: var c: Callable = act.ev.pop_front()[1]; c.call()
		if act and act.t >= act.dur: act = {}; think = [1.6, 1.1, .7][phase - 1]; mode = "swim"
		if act: tgt = act.get("tgt", head.position + hd); sp = act.get("sp", 9.0)
	else:
		var pp: Array = PH.dragon
		if ready_ and B.state == "fight" and phase <= pp.size() and hp / hp_max < pp[phase - 1]: _phase()
		think -= dt; tt += dt * (.55 + phase * .1); var R: float = B.world.R * .72; tgt = Vector3(cos(tt) * R, 1.7 + sin(tt * 3.1) * 1.1, sin(tt * 1.0) * R * .8)
		if B.state == "fight" and ready_ and think <= 0: _pick()
	var d := tgt - head.position; var want := d.normalized() if d.length() > .3 else hd
	hd = hd.slerp(want, minf(1, dt * (3.2 if not act else 6.0))).normalized() if hd.dot(want) > -.98 else hd.rotated(Vector3.UP, .15)
	head.position += hd * minf(sp * dt * (.7 if slow > 0 else 1.0), maxf(d.length(), .02)); position = Vector3(head.position.x, 0, head.position.z); _body()
	# 撞击
	if ready_ and B.state == "fight" and broken <= 0 and act and act.get("ram", false) and Vector2(head.position.x - B.pl.position.x, head.position.z - B.pl.position.z).length() < 1.9 and head.position.y < 2.6: B.pl.hurt(1.5 * atk, self, true, head.position)
func _body() -> void:
	if pts[0].distance_to(head.position) > .22: pts.push_front(head.position); pts.resize(N * 5 + 20)
	var acc := 0.0; var i := 0; var si := 0; var pv: Vector3 = head.position
	head.look_at(head.position - hd + Vector3(0, .001, 0), Vector3.UP if absf(hd.y) < .95 else Vector3.RIGHT)
	while si < N and i < pts.size() - 1 and pts[i] != null:
		var L: float = pv.distance_to(pts[i]); 
		if acc + L >= (si + 1) * gap:
			var k := ((si + 1) * gap - acc) / maxf(L, .0001); var p := pv.lerp(pts[i], k); var s: Node3D = segs[si]; var pr: Vector3 = segs[si - 1].position if si else head.position; var w := sin(aa * 4 - si * .5) * .12; s.position = p + Vector3(0, w, 0)
			if s.position.distance_to(pr) > .05: s.look_at(pr, Vector3.UP if absf((pr - s.position).normalized().y) < .95 else Vector3.RIGHT, true)
			si += 1
		else: acc += L; pv = pts[i]; i += 1
	_pose()
var sk: Skeleton3D
func _pose() -> void:
	for i in N: sk.set_bone_pose_position(i, segs[i].position); sk.set_bone_pose_rotation(i, segs[i].quaternion)
# 整条龙身：沿直线建好蒙皮网格，运行时由各节骨骼弯曲
var V := PackedVector3Array(); var U := PackedVector2Array(); var BN := PackedInt32Array(); var WT := PackedFloat32Array(); var IX := PackedInt32Array()
func _v(p: Vector3, uv: Vector2, b := -1.0) -> int:
	var t := clampf(-p.z / gap - 1.0 if b < 0 else b, 0, N - 1.001); var i := int(t); V.append(p); U.append(uv); BN.append_array([i, i + 1, 0, 0]); WT.append_array([1.0 - (t - i), t - i, 0, 0]); return V.size() - 1
func _surf(m: ArrayMesh, mt: Material) -> void:
	var ar := []; ar.resize(Mesh.ARRAY_MAX); ar[Mesh.ARRAY_VERTEX] = V; ar[Mesh.ARRAY_TEX_UV] = U; ar[Mesh.ARRAY_BONES] = BN; ar[Mesh.ARRAY_WEIGHTS] = WT; ar[Mesh.ARRAY_INDEX] = IX
	var no := PackedVector3Array(); no.resize(V.size())
	for i in range(0, IX.size(), 3):
		var n := (V[IX[i + 2]] - V[IX[i]]).cross(V[IX[i + 1]] - V[IX[i]]); for j in 3: no[IX[i + j]] += n
	for i in no.size(): no[i] = no[i].normalized()
	ar[Mesh.ARRAY_NORMAL] = no; m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, ar); m.surface_set_material(m.get_surface_count() - 1, mt); V = []; U = []; BN = []; WT = []; IX = []
func _tube(c: Array, r: Array, uvs: float, b := -1.0, seg := 18, flat := 1.0) -> void:   # c: 中心线
	var st := V.size(); var acc := 0.0
	for i in c.size():
		var f: Vector3 = (c[mini(i + 1, c.size() - 1)] - c[maxi(i - 1, 0)]).normalized(); var x := Vector3.UP.cross(f).normalized() if absf(f.y) < .97 else Vector3.RIGHT; var y := f.cross(x)
		if i: acc += c[i].distance_to(c[i - 1])
		for j in seg + 1: var an := TAU * j / seg; _v(c[i] + (x * sin(an) - y * cos(an) * flat) * r[i], Vector2(float(j) / seg, acc * uvs), b)
	for i in c.size() - 1: for j in seg: var q := st + i * (seg + 1) + j; IX.append_array([q, q + seg + 1, q + 1, q + 1, q + seg + 1, q + seg + 2])
func _blade(o: Vector3, d: Vector3, up: Vector3, w: float, b := -1.0) -> void:   # 一缕弯曲的鬃毛
	var x := d.cross(up).normalized() * w; var st := V.size(); var th := up.normalized() * w * .45
	for k in 5:
		var t := k / 4.0; var c := o + d * t + up * (sin(t * 2.6) * .32); var ww := (1.0 - pow(t, 1.6)) * (1 + sin(t * 3.0) * .35); _v(c - x * ww, Vector2(.2, t * .96 + .02), b); _v(c + th * ww, Vector2(.5, t * .96 + .02), b); _v(c + x * ww, Vector2(.8, t * .96 + .02), b)
	for k in 4: for j in 2: var q := st + k * 3 + j; IX.append_array([q, q + 1, q + 3, q + 1, q + 4, q + 3])
func _rad(z: float) -> float:   # 自颈至尾的粗细
	var t := clampf(-z / (N * gap), 0, 1); return .94 * (lerpf(.60, 1.0, smoothstep(0, .22, t))) * (1.0 - pow(t, 1.9) * .95)
func _make_body() -> void:
	var rg := RandomNumberGenerator.new(); rg.seed = 5; sk = Skeleton3D.new(); B.add_child(sk)
	for i in N: sk.add_bone("b%d" % i); sk.set_bone_rest(i, Transform3D(Basis(), Vector3(0, 0, -(i + 1) * gap)))
	var m := ArrayMesh.new(); var c := []; var r := []; var L := N * gap + .4; var M := N * 3
	for i in M + 1: var z := .55 - i * (L + .55) / M; c.append(Vector3(0, 0, z)); r.append(maxf(.03, _rad(z)))
	_tube(c, r, .5, -1, 20, 1.08)
	for e in [[4, .92], [14, .8]]:   # 四足
		for sd in [-1, 1]:
			var z: float = -(e[0] + 1) * gap; var k: float = e[1]; var bb: float = e[0]; var q := func(x: float, y: float, zz: float) -> Vector3: return Vector3(sd * x * k, y * k, z + zz * k)
			_tube([q.call(.45, -.1, 0), q.call(.95, -.25, -.2), q.call(1.3, -.62, -.5), q.call(1.38, -.98, -.42), q.call(1.34, -1.3, .05), q.call(1.32, -1.5, .42), q.call(1.32, -1.56, .7)], [.40 * k, .42 * k, .30 * k, .23 * k, .18 * k, .22 * k, .10 * k], .6, bb, 10)
			for j in 4: var an := (j - 1.5) * .5; var o: Vector3 = q.call(1.32, -1.5, .5); var d := Vector3(sin(an), 0, cos(an)); _tube([o, o + d * .3 * k + Vector3(0, .1, 0), o + d * .58 * k + Vector3(0, -.02, 0), o + d * .74 * k + Vector3(0, -.2, 0)], [.10 * k, .085 * k, .055 * k, .005], .6, bb, 7)
	var sm := Kit.mat(load("res://assets/char/dragonskin.png"), Color(1.12, 1.12, 1.12), {"keep_color": .85}); _surf(m, sm)
	for i in N * 4:   # 背鬃
		var z := .3 - i * gap * .25 + rg.randf() * .1; var R := _rad(z); if z < -L + .8: break
		for j in 3: var an := (j - 1) * .24 + rg.randf_range(-.12, .12); var n := Vector3(sin(an), cos(an), 0); var ln := (.62 + .55 * R) * rg.randf_range(.75, 1.25) * (1.0 if j == 1 else .72); _blade(n * R * 1.0 + Vector3(0, 0, z), n * ln * .62 + Vector3(0, 0, -ln * .85), n, .055 + .045 * R)
	for i in 13: var an := TAU * i / 13.0; var n := Vector3(sin(an), cos(an), 0); _blade(Vector3(0, 0, -L + .5), n * .55 + Vector3(0, 0, -rg.randf_range(1.5, 2.4)), n + Vector3.UP * .2, .16)   # 尾鬃
	for e in [[4, .92], [14, .8]]: for sd in [-1, 1]: for j in 4: _blade(Vector3(sd * 1.3 * e[1], (-.5 - j * .14) * e[1], -(e[0] + 1) * gap - .45), Vector3(sd * .3, .25 - j * .12, -.85 + j * .1), Vector3(sd, .4, 0), .1, e[0])   # 肘鬃
	var hmt := Kit.mat(load("res://assets/char/dragonhair.png"), Color(.74, .75, .74), {"keep_color": .85}); _surf(m, hmt); a.mats.append_array([sm, hmt])
	var mi := MeshInstance3D.new(); mi.mesh = m; mi.extra_cull_margin = 60; sk.add_child(mi); mi.skin = sk.create_skin_from_rest_transforms(); mi.skeleton = NodePath("..")
func interrupt(force := false) -> void:
	if not force: return
	for x in act.get("del", []): if is_instance_valid(x): x.queue_free()
	act = {}; think = .6
func pdmg(v: float) -> void:
	if broken > 0: return
	poise -= v
	if poise <= 0: poise = poise_max; broken = 4.2; interrupt(true); Fx.num(head.position + Vector3(0, 2, 0), "破势", Color(.72, .42, .1), 1.6); Snd.play("break", -2); Snd.play("roar2", -4); Fx.shake(.7); B.hitstop(110)
func _phase() -> void:
	phase += 1; invul = 1.2; Snd.play("roar", 0); Fx.shake(1.0); B.hud.phase(self); B.ringwave(position, 22, 11, .9, Color(.2, .4, .5)); think = 1.0
func _pick() -> void:
	var k := randi() % 5
	if k == last: k = (k + 1) % 5
	last = k; var P = B.pl.position; var flat := Vector3(head.position.x, 0, head.position.z)
	match k:
		0:   # 俯冲
			go([], 9); act.ev = []; var n := phase + 1; var t := 0.0
			for i in n:
				act.ev.append([t, func(): act.tgt = Vector3(head.position.x, 5.0, head.position.z) + hd * 2; act.sp = 8; act.ram = false]); act.ev.append([t + .45, func(): var p0 := Vector3(head.position.x, 0, head.position.z); var dd = (B.pl.position - p0).normalized(); var e2 = p0 + dd * (p0.distance_to(B.pl.position) + 6); tele(2, (p0 + e2) / 2, Vector2(3.0, p0.distance_to(e2)), yaw_of(dd), .6); act.e2 = e2])
				act.ev.append([t + 1.05, func(): act.tgt = act.e2 + Vector3(0, 1.0, 0); act.sp = 30; act.ram = true; Snd.play("roar2", -8)]); t += 1.05 + .75
			act.dur = t + .2
		1:   # 寒息
			go([], 3.2); act.tgt = Vector3(flat.x, 2.6, flat.z).move_toward(Vector3.ZERO, 2) + (flat - P).normalized() * 1.5; act.sp = 4.0; act.ev = [[.1, func(): var dd := to_pl(); act.dd = dd; tele(1, Vector3(head.position.x, 0, head.position.z), Vector2(24, 24), yaw_of(dd), 1.1, {"cosw": .87, "col": Color(.2, .45, .65)}); hd = dd]]
			for i in 14: act.ev.append([1.2 + i * .1, func(): hd = act.dd; var o: Vector3 = Vector3(head.position.x, 0, head.position.z); Fx.burst(head.position + act.dd * (1.5 + randf() * 8), Color(.6, .85, 1), 8, 8, 1.0, .5, 0, 0); Snd.play("ice", -14); var q: Vector3 = B.pl.position - o; if q.length() < 12 and q.normalized().dot(act.dd) > .87: B.pl.hurt(.8 * atk, self, false, o)])
		2:   # 水柱
			go([], 2.6); act.tgt = Vector3(flat.x, 4.4, flat.z); act.sp = 3; act.ev = []
			for i in 6 + phase * 3: act.ev.append([.2 + i * .15, func(): var p := B.free_pos(P if i == 0 else B.pl.position + Vector3(randf_range(-6, 6), 0, randf_range(-6, 6)) * (0.0 if i % 4 == 0 else 1.0), 0); B.bomb(p, 1.9, .95, 1.1 * atk, self, {"col": Color(.2, .5, .7), "cb": func(): Fx.beam(p, p + Vector3(0, 9, 0), 2.2, Color(.5, .8, 1), .5); Fx.burst(p + Vector3(0, .3, 0), Color(.6, .85, 1), 14, 10, .6)})])
		3:   # 盘身绞杀：绕玩家收拢
			go([], 3.6); act.ram = true; act.ev = []; act.c = P
			for i in 34: act.ev.append([i * .1, func(): var an := i * .23; var r := lerpf(9.0, 3.2, i / 34.0); act.tgt = act.c + Vector3(cos(an + tt) * r, 1.2, sin(an + tt) * r); act.sp = 17])
			act.ev.append([1.8, func(): tele(0, act.c, Vector2(7, 7), 0, 1.4)]); act.ev.append([3.25, func(): Fx.ring(act.c, 4, Color(.3, .5, .6)); Fx.shake(.6); Snd.play("slam", -3); if B.pl.position.distance_to(act.c) < 3.5: B.pl.hurt(1.5 * atk, self, false, act.c)]); act.ev.sort_custom(func(x, z): return x[0] < z[0])
		4:   # 潜入再起
			go([], 3.0); act.ev = [[0, func(): act.tgt = flat + hd * 4 + Vector3(0, -5, 0); act.sp = 14], [1.0, func(): act.p = B.free_pos(B.pl.position, 1); tele(0, act.p, Vector2(6.6, 6.6), 0, .95, {"col": Color(.15, .4, .55)}); act.tgt = act.p + Vector3(0, -6, 0); act.sp = 40], [1.95, func(): act.tgt = act.p + Vector3(0, 8, 0); act.sp = 24; hd = Vector3.UP; Fx.burst(act.p, Color(.6, .85, 1), 40, 14, 1.0); Fx.shake(.8); Snd.play("roar2", -4); if B.pl.position.distance_to(act.p) < 3.3: B.pl.hurt(1.6 * atk, self, false, act.p); if phase > 1: B.ringwave(act.p, 14, 9, .8, Color(.2, .4, .5))]]
