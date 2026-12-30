class_name Rig
extends Node3D
# 一个分节人偶的显示与动作。全部动作由代码算出来，没有动画文件。
static var lib := {}
var p := {}; var t := ""; var ph := 0.0; var wnode: Node3D; var wid := ""; var hnode: Node3D
var swing := 0.0; var swing_side := 1.0; var kick := 0.0; var lean := 0.0; var fall := 0.0; var yaw := 0.0; var flash := 0.0; var gait := 1.0; var ts := 0.0
var shield: Node3D; var crown: Node3D; var meshes: Array[MeshInstance3D] = []
static func scene(path: String) -> PackedScene:
	if not lib.has(path): lib[path] = load(path)
	return lib[path]
static func inst(path: String) -> Node3D: return Mats.apply(scene(path).instantiate())
func setup(model: String, head := ""):
	t = model
	if model == "roxanne": add_child(inst("res://models/props/roxanne.glb")); return self
	var o := inst("res://models/chars/%s.glb" % model); add_child(o)
	for n in o.find_children("*", "MeshInstance3D", true, false): p[String(n.name)] = n; meshes.append(n)
	if head != "" and head != "stock" and p.has("head"):
		hnode = inst("res://models/heads/%s.glb" % head); p.head.add_child(hnode)
	return self
func set_flash(v: float):
	for m in meshes: m.set_instance_shader_parameter("flash", v)
func weapon(w: String):
	if w == wid: return
	wid = w
	if wnode: wnode.queue_free(); wnode = null
	if ResourceLoader.exists("res://models/weapons/%s.glb" % w) and p.has("armL_R"):
		wnode = inst("res://models/weapons/%s.glb" % w); p.armL_R.add_child(wnode); wnode.position = Vector3(0, -.27, 0) if t != "chuck" else Vector3(0, -.3, 0); wnode.rotation.x = -PI / 2
func add_shield():
	shield = Node3D.new(); var m := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3(.82, 1.05, .05); m.mesh = b; m.material_override = Mats.flat(Color("2b3f8f"), .3); shield.add_child(m)
	var w := MeshInstance3D.new(); var b2 := BoxMesh.new(); b2.size = Vector3(.6, .16, .06); w.mesh = b2; w.material_override = Mats.flat(Color("a8f4ff"), .1, .4); w.position.y = .3; shield.add_child(w)
	var s := MeshInstance3D.new(); var b3 := BoxMesh.new(); b3.size = Vector3(.84, .07, .055); s.mesh = b3; s.material_override = Mats.flat(Color("ffcb1f"), .3); s.position.y = -.2; shield.add_child(s)
	shield.position = Vector3(-.05, .95, -.52); add_child(shield)
func r(n, x := 0., y := 0., z := 0.): if p.has(n): p[n].rotation = Vector3(x, y, z)
# st: idle run dash down exec wind
func pose(st: String, spd: float, mdir: float, ang: float, dt: float, kind: String, two: bool):
	ts += dt; swing = maxf(0., swing - dt / .2); kick = move_toward(kick, 0., dt * 9.); yaw = -ang - PI / 2
	rotation.y = yaw; var run := clampf(spd / 6., 0., 1.); ph += spd * dt * 1.95
	if p.has("eyes"): _eyes(st)
	if t == "dog": _dog(st, run); return
	if t == "jack": _jack(st); return
	if t == "roxanne": rotation.y = -ang + PI / 2; position.y = .02 * sin(ts * 22.); rotation.z = clampf(-lean, -.1, .1); return
	if t == "rcbomb": p.torso.position.y = .02 * absf(sin(ph * 9.)); p.head.scale = Vector3.ONE * (1. + (.8 * absf(sin(ts * 40.)) if st == "wind" else .25 * absf(sin(ts * 7.)))); p.torso.rotation.z = 1.6 if st == "down" else 0.; return
	if t == "turret": p.head.rotation.x = -.6 if st == "down" else kick * .12; p.head.position.z = p.head.position.z * .9 + kick * .02; return
	if st == "down": fall = move_toward(fall, 1., dt * 7.)
	else: fall = move_toward(fall, 0., dt * 5.)
	var s := sin(ph); var c := cos(ph); var legs := 0.
	if spd > .3:
		legs = angle_difference(ang, mdir); if absf(legs) > PI / 2 + .1: legs = angle_difference(ang, mdir + PI); s = -s
		legs = -clampf(legs, -1.1, 1.1)
	r("pelvis", -.10 * run - lean, legs * .8, .05 * s * run)
	if p.has("pelvis"): p.pelvis.position.y = base_y() + absf(c) * .06 * run
	r("torso", -.14 * run + .02 * sin(ts * 2.4) + kick * .18, -legs * .8 + (.25 * s * run if kind == "none" else 0.), 0)
	r("head", .12 * run, 0, .04 * s * run)
	r("legU_L", s * .95 * run); r("legU_R", -s * .95 * run); r("legL_L", -maxf(0., c) * 1.3 * run - .05); r("legL_R", -maxf(0., -c) * 1.3 * run - .05)
	var k2 := kick
	match kind:
		"gun":
			if two:
				r("armU_R", 1.05 + k2 * .5, .0, -.10); r("armL_R", .55 - k2 * .3, .25, 0); r("armU_L", 1.25 + k2 * .4, -.62, .1); r("armL_L", .45, -.55, 0)
			else: r("armU_R", 1.45 + k2 * .7, .08, 0); r("armL_R", .12 + k2 * .5, 0, 0); r("armU_L", 1.2 + k2 * .5, -.5, 0); r("armL_L", .5, -.35, 0)
		"melee":
			var a := 1.0 - swing
			if swing > 0.:
				var e := 1. - pow(1. - a, 3.); var y := lerpf(1.5, -1.7, e) * swing_side
				r("torso", -.2, y * .55, 0); r("armU_R", 1.5, y * .6, 0); r("armL_R", .1, 0, 0); r("armU_L", 1.2, y * .5 - .5, 0); r("armL_L", .7, -.3, 0)
			else: r("armU_R", .75 + .1 * s * run, .5, -.35); r("armL_R", 1.15, .0, 0); r("armU_L", .5 - .5 * s * run, 0, .15); r("armL_L", .8, 0, 0)
		"cym":
			var a2 := (.5 + .5 * sin(ts * 22.)) if st == "wind" else .9
			r("armU_L", 1.4, -.9 * a2 + .5, 0); r("armU_R", 1.4, .9 * a2 - .5, 0); r("armL_L", .2); r("armL_R", .2)
		_:
			if swing > 0.: var e2 := sin((1. - swing) * PI); r("armU_R" if swing_side > 0 else "armU_L", 1.5 * e2 + .4, .2 * swing_side, 0); r("torso", -.2, .5 * swing_side * e2, 0)
			else: r("armU_L", .55 - s * .9 * run, 0, .12); r("armU_R", .55 + s * .9 * run, 0, -.12)
			r("armL_L", 1.0); r("armL_R", 1.0)
	if st == "dash": r("pelvis", -1.05, 0, 0); r("torso", -.2); r("head", .75); r("armU_L", -.7, 0, .5); r("armU_R", -.7, 0, -.5); r("armL_L", .1); r("armL_R", .1); r("legU_L", -.3); r("legU_R", .25); r("legL_L", -.3); r("legL_R", -.9)
	if st == "exec": r("legU_R", 1.4); r("legL_R", -1.2); r("torso", -.3); r("armU_L", .3, 0, .9); r("armU_R", .3, 0, -.9)
	if st == "wind" and kind != "cym": r("armU_R", 1.2, 1.1, 0); r("torso", .1, .7, 0)
	rotation.x = 0.; position.y = 0.
	if fall > 0.:
		# 仰面倒地
		var e3 := fall * fall * (3. - 2. * fall); if p.has("pelvis"): p.pelvis.rotation = Vector3(e3 * 1.45, 0, 0); p.pelvis.position.y = lerpf(base_y(), .2, e3)
		r("legU_L", .5 * e3, .2, .2 * e3); r("legU_R", .9 * e3, -.2, -.25 * e3); r("legL_L", -.7 * e3); r("legL_R", -1.1 * e3); r("armU_L", .4, 0, 1.2 * e3); r("armU_R", .4, 0, -1.3 * e3); r("head", -.2)
	if shield: shield.visible = fall < .1
var _by := -1.
func base_y() -> float:
	if _by < 0.: _by = p.pelvis.position.y
	return _by
func _dog(st: String, run: float):
	var s := sin(ph * 1.6); r("legU_L", s * run); r("legU_R", -s * run); r("legL_L", -s * run); r("legL_R", s * run); r("tail", .3, .5 * sin(ts * 9.), 0); r("head", .1 * s * run + (.4 if st == "wind" else 0.)); p.torso.position.y = .42 + absf(cos(ph * 1.6)) * .14 * run
	p.torso.rotation = Vector3(.0, 0, 1.5 if st == "down" else 0.)
func _jack(st: String):
	var o := st == "wind"; r("lid", 1.9 if o else 0.); p.head.position.y = lerpf(p.head.position.y, .55 if o else -.1, .3); p.head.visible = o; p.head.rotation.z = .3 * sin(ts * 30.) if o else 0.; p.torso.scale = Vector3.ONE * (1. + (.05 * sin(ts * 40.) if o else 0.))

# 登特的眼睛：平时偶尔眨一下，冲撞时瞪大，放慢时间时眯起来，撞晕了一大一小来回晃
var squint := false
func _eyes(st: String):
	var y := 1.; var x := 1.; var z := 0.; var c := fmod(ts, 3.7)
	if st == "down": y = .55 + .45 * sin(ts * 9.); z = .5 * sin(ts * 5.); x = 1.15
	elif st == "dash" or st == "exec": y = 1.5; x = 1.2
	elif squint: y = .38; x = 1.2
	elif c < .13 or (c > .26 and c < .36 and int(ts / 3.7) % 3 == 0): y = .08
	elif st == "wind" or swing > 0.: y = .6
	p.eyes.scale = Vector3(x, lerpf(p.eyes.scale.y, y, .5), 1.); p.eyes.rotation.z = z
