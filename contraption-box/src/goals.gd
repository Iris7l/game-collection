class_name Goals
## 目标判定。每帧更新，给出进度、完成与失败。
var w: World; var s: Stage; var L: Array; var ring := 0; var t := 0.0; var failed := ""; var state: Array = []; var rings: Array = []; var hold := {}
func setup(w_: World, s_: Stage) -> void:
	w = w_; s = s_; L = s.goals; state = []
	for g in L:
		state.append({p = 0.0, done = false})
		if g.t == "ring":
			var m := MeshInstance3D.new(); m.mesh = Db.meshes.ring; m.position = g.p; m.rotation.y = g.yaw; s.add_child(m); rings.append(m)
	for z in s.zones: _zone(z)
func _zone(z: Dictionary) -> void:
	var t_ := TorusMesh.new(); t_.inner_radius = z.r - .18; t_.outer_radius = z.r; t_.rings = 48; t_.ring_segments = 6; var m := StandardMaterial3D.new(); m.albedo_color = Color("#ffd36b"); m.emission_enabled = true; m.emission = Color("#ffb545"); m.emission_energy_multiplier = 1.2
	var i := MeshInstance3D.new(); i.mesh = t_; i.material_override = m; i.position = z.p + Vector3.UP * .12; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; s.add_child(i); z.node = i
func find(tag: String) -> Array:
	var o := []
	for b in w.bodies: for c in b.chunks: if c.alive and c.tag == tag: o.append(c)
	return o
func tick(dt: float) -> void:
	t += dt; var ri := 0
	for i in L.size():
		var g: Dictionary = L[i]; var st: Dictionary = state[i]
		if st.done and g.t not in ["keep"]: 
			if g.t == "ring": ri += 1
			continue
		match g.t:
			"raze":
				var f := 0.0; var n := 0.0
				for k in g.s: if s.structs.has(k): f += s.frac(k) * s.structs[k].n; n += s.structs[k].n
				st.p = clampf(f / maxf(n, 1) / g.f, 0, 1)
			"down":
				var a := 0; var b := 0
				for q in s.get_meta("figs", []):
					if g.k.is_empty() or q[1] in g.k: b += 1; if not is_instance_valid(q[0]) or q[0].down or (q[0].post and q[0].global_position.y < q[0].home.y - 2.2): a += 1
				st.p = float(a) / maxi(b, 1); st.n = [a, b]
			"reach":
				var z: Dictionary = s.zones[g.z]
				if w.machine and w.machine.core_alive(): var p: Vector3 = w.machine.core_pos(); var d := Vector2(p.x - z.p.x, p.z - z.p.z).length(); st.p = clampf(1 - (d - z.r) / 40.0, 0, .99); if d < z.r and absf(p.y - z.p.y) < 4: st.p = 1.0
			"deliver":
				var z: Dictionary = s.zones[g.z]; var C := find(g.tag)
				if C.is_empty(): failed = "%s毁坏了" % g.tag
				else: var p: Vector3 = C[0].pos(); var d := Vector2(p.x - z.p.x, p.z - z.p.z).length(); st.p = clampf(1 - (d - z.r) / 45.0, 0, .99); if d < z.r and p.y < z.p.y + 5: st.p = 1.0
			"keep": st.p = 1.0; st.done = true; if find(g.tag).is_empty(): failed = "%s碎了" % g.tag; st.done = false; st.p = 0.0
			"light":
				var n := 0
				for b in w.bodies: for c in b.chunks: if c.id == "brazier" and c.lit: n += 1
				st.p = clampf(float(n) / g.n, 0, 1); st.n = [n, g.n]
			"ring":
				if ri == ring and i == L.find(g) and w.machine and w.machine.core_alive():
					var x := Transform3D(Basis(Vector3.UP, g.yaw), g.p); var q: Vector3 = x.affine_inverse() * w.machine.core_pos()
					if absf(q.z) < 1.0 and Vector2(q.x, q.y).length() < 3.0: st.p = 1.0; ring += 1; Sfx.play("ding", 0, 1.0 + ring * .12); w.fx.sparks(g.p, 30, Color(1, .85, .4), 9); rings[i].visible = false
				ri += 1; if st.p < 1: continue
			"protect":
				var f := 0.0; var n := 0.0
				for k in g.s: f += (1 - s.frac(k)) * s.structs[k].n; n += s.structs[k].n
				st.keep = f / maxf(n, 1); st.p = clampf(t / g.time, 0, 1); if st.keep < g.f: failed = "没能保住房子"
			"stop":
				var b = s.structs[g.s].body
				if not is_instance_valid(b) or not b.fixed or b.mover == null or b.chunks.size() < s.structs[g.s].n * .55: st.p = 1.0
				else: st.p = 0.0; st.far = g.zmax - b.global_position.z; if b.global_position.z > g.zmax: failed = "木塔已经走到院墙边了"
			"break": 
				var C := find(g.tag); if g.get("n", 0) == 0: g.n = maxi(C.size(), 1)
				st.p = clampf(1.0 - float(C.size()) / g.n, 0, 1)
				if C.size() < g.n: st.p = 1.0
		if st.p >= 1.0 and not st.done: st.done = true; Sfx.play("ding", -2, 1.2)
	for i in rings.size(): if rings[i].visible: rings[i].scale = Vector3.ONE * (1.0 + (.06 * sin(t * 5) if i == ring else 0.0))
func complete() -> bool: return state.all(func(q): return q.done)
func label(i: int) -> String:
	var st: Dictionary = state[i]; var g: Dictionary = L[i]; var x := ""
	if st.has("n"): x = "  %d / %d" % st.n
	elif g.t == "raze": x = "  %d%%" % int(st.p * 100)
	elif g.t == "protect": x = "  剩 %d 秒，完好 %d%%" % [int(maxf(0, g.time - t)), int(st.get("keep", 1.0) * 100)]
	elif g.t == "stop" and st.has("far"): x = "  距院墙 %d 步" % int(maxf(0, st.far))
	return g.text + x
func rows() -> Array: ## 合并铜环
	var o := []; var rn := L.filter(func(g): return g.t == "ring").size(); var shown := false
	for i in L.size():
		if L[i].t == "ring":
			if not shown: o.append(["%s  %d / %d" % [L[i].text, ring, rn], ring >= rn]); shown = true
		else: o.append([label(i), state[i].done])
	return o
