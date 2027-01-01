class_name Rooster extends Node3D
# the visible bird: body, folding wings, tail plumes that double as the stamina gauge
const PAINTS := [
 {"n":"旧铜","b":"b8623f","p":"4da894","e":"cc3833","s":"d99a3c"},
 {"n":"铜绿","b":"5fae9a","p":"b8734e","e":"d9553f","s":"e8c46a"},
 {"n":"鎏金","b":"e8b44a","p":"b8743a","e":"b52f3a","s":"fff0b8"},
 {"n":"锡白","b":"d3dade","p":"8fa6b2","e":"e0574a","s":"f0b850"},
 {"n":"夜蓝","b":"3f5f9a","p":"8cc4d6","e":"f08a5a","s":"f2d27a"},
 {"n":"谷仓红","b":"b8423a","p":"6e4a42","e":"f2dcc0","s":"e6b04d"},
 {"n":"玫瑰铜","b":"e59a96","p":"7f6a9e","e":"a83a5e","s":"f6d9a0"},
 {"n":"雷纹黑","b":"3a3c46","p":"f0d060","e":"e8b83c","s":"f7e9b0"}]
var body: MeshInstance3D
var mat: ShaderMaterial
var wmat: ShaderMaterial
var wl: Node3D
var wr: Node3D
var ol: Node3D
var or_: Node3D
var plumes: Array[MeshInstance3D] = []
var tail: Node3D
var spread := 0.0      # 0 folded .. 1 open
var flap := 0.0        # -1 up .. 1 down
var sweep := 0.0       # dive tuck
var tuck := 0.0
var head := Vector3.ZERO
var lit := 2.0
var total := 2
var fan := 0.4
var paint := 0
var bank := 0.0
var squash := 0.0
var ember := 0.0
func pm() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/hero.gdshader")
	m.set_shader_parameter("hero", 1.0)
	return m
func _init() -> void:
	mat = pm()
	wmat = pm()
	body = Lib.inst("hero_body", mat, self)
	tail = Node3D.new()
	tail.position = Vector3(0, .60, .15)
	add_child(tail)
	var h := Lib.inst("tail_hub", wmat, tail)
	for s in [-1, 1]:
		var a := Node3D.new()
		a.position = Vector3(s*.19, .60, -.10)
		add_child(a)
		var i := Lib.inst("wing_in", wmat, a)
		i.scale.x = s
		var o := Node3D.new()
		o.position = Vector3(s*.62*.62, .0, -.06)
		a.add_child(o)
		var q := Lib.inst("wing_out", wmat, o)
		q.scale.x = s
		q.position.z = .06
		if s < 0:
			wl = a
			ol = o
		else:
			wr = a
			or_ = o
	set_total(2)
	set_paint(0)
func set_paint(k: int) -> void:
	paint = k
	var p: Dictionary = PAINTS[k]
	var ms: Array = [mat, wmat]
	for f in plumes:
		ms.append(f.material_override)
	for m in ms:
		for q in [["pal_body","b"],["pal_pat","p"],["pal_enam","e"],["pal_brass","s"]]:
			var c := Color(p[q[1]])
			m.set_shader_parameter(q[0], Vector3(c.r, c.g, c.b))
func set_total(n: int) -> void:
	total = n
	while plumes.size() < n:
		var m := pm()
		var f := Lib.inst("plume_a", m, tail)
		plumes.append(f)
	set_paint(paint)
	for i in plumes.size():
		plumes[i].visible = i < n
		plumes[i].mesh = Lib.mesh("plume_a" if i < 8 else "plume_b")
func set_all(k: String, v) -> void:
	mat.set_shader_parameter(k, v)
	wmat.set_shader_parameter(k, v)
	for f in plumes:
		f.material_override.set_shader_parameter(k, v)
func tick(dt: float) -> void:
	mat.set_shader_parameter("head", head)
	mat.set_shader_parameter("tuck", tuck)
	var n := mini(total, 8)
	var n2 := total - n
	for i in total:
		var f := plumes[i]
		var pair := i / 2
		var sd := -1.0 if i % 2 == 0 else 1.0
		var cnt := (n if i < 8 else n2)
		var k := pair - (0 if i < 8 else 4)
		var rows := maxi(1, (cnt + 1) / 2)
		var t := float(k) / maxf(1, rows - 1) if rows > 1 else .25
		var pit := (1.35 - t*.55 if i < 8 else .55 - t*.45) - .35*sweep
		var yw := sd*(.10 + .16*t + fan*(.16 + .30*t)) if i < 8 else sd*(.20 + .22*t + fan*.35)
		if total == 1:
			yw = 0.0
		f.rotation = Vector3(-pit, yw, sd*(.10+.2*fan))
		var on := clampf(lit - i, 0, 1)
		var m: ShaderMaterial = f.material_override
		m.set_shader_parameter("lit", on * .5)
		m.set_shader_parameter("ember", ember)
	# wings: folded they lie along the flanks, open they reach out
	var s := smoothstep(0.0, 1.0, spread)
	var lift := flap*.62*s
	for w in [[wl, ol, -1.0], [wr, or_, 1.0]]:
		var a: Node3D = w[0]
		var o: Node3D = w[1]
		var sd: float = w[2]
		var fold := 1.0 - s
		a.basis = Basis.from_euler(Vector3(fold*.55 , -sd*(1.22*fold + .55*sweep*s), sd*(-.95*fold + .10*s - lift)), EULER_ORDER_YXZ)
		a.scale = Vector3.ONE * lerpf(.62, 1.0, s)
		o.basis = Basis.from_euler(Vector3(0, -sd*(.62*sweep*s + 1.0*fold*.6), sd*(.12*s - lift*.75 - sweep*.15*s)), EULER_ORDER_YXZ)
	scale = Vector3(1.0+squash*.25, 1.0-squash*.35, 1.0+squash*.25)
