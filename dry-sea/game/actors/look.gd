class_name Look extends Node3D
## 一个人的外形：骨架、身体、分层衣物、伤口、绷带、义肢、手持物、动作。只读 Person，不改规则数据。
const SECS := {"头": [0], "胸": [1], "腹": [2], "左臂": [3, 4], "右臂": [5, 6], "左腿": [7, 8], "右腿": [9, 10]}
const FORE := {"左臂": 4, "右臂": 6, "左腿": 8, "右腿": 10}
const COLS := {"盐白": Color(0.74, 0.71, 0.63), "麻": Color(0.60, 0.53, 0.42), "灰麻": Color(0.45, 0.42, 0.37), "赭": Color(0.60, 0.42, 0.20), "锈红": Color(0.47, 0.25, 0.18), "褪蓝": Color(0.32, 0.36, 0.37), "泥褐": Color(0.35, 0.28, 0.215), "炭": Color(0.235, 0.225, 0.215), "藻绿": Color(0.35, 0.37, 0.27), "土黄": Color(0.57, 0.47, 0.31)}
const SKINS: Array[Color] = [Color(0.78, 0.62, 0.51), Color(0.71, 0.54, 0.43), Color(0.82, 0.68, 0.58), Color(0.58, 0.42, 0.32), Color(0.66, 0.49, 0.38), Color(0.44, 0.31, 0.24)]
static var parts := {}   ## 男/女 -> {件名: [Mesh, Skin, 材质名]}
static var skel := {}
static var anims: AnimationLibrary
static var gear: Node
static var tex := {}
var p: Person
var sk: Skeleton3D
var ap: AnimationPlayer
var mats: Array[ShaderMaterial] = []
var pieces := {}
var hand: Node3D
var back: Node3D
var held := ""
var drawn := false
var bones := {}
var phase := 0.0
var limp := 0.0
var tall := 1.0
var skin_mat: ShaderMaterial
var hold_t := 0.0

static func prepare() -> void:
	if anims: return
	anims = load("res://data/anims.res"); gear = load("res://models/gear.glb").instantiate()
	tex = {"wa": load("res://tex/wear_a.webp"), "wn": load("res://tex/wear_n.webp")}
	for s in [["男", "m"], ["女", "f"]]:
		var n: Node = load("res://models/people_%s.glb" % s[1]).instantiate(); parts[s[0]] = {}
		skel[s[0]] = n.find_children("*", "Skeleton3D", true, false)[0]
		for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false): parts[s[0]][str(m.name)] = [m.mesh, m.skin, m.mesh.surface_get_material(0).resource_name]

## 给 p.look 补全外貌。look 随人物存档，读回后样子不变。
static func roll(p: Person, r: RandomNumberGenerator) -> void:
	var l := p.look
	l.merge({"skin": r.randi() % SKINS.size(), "hair": ["短发", "束发", "披发", ""][r.rand_weighted([4, 3, 2 if p.sex == "男" else 5, 1.5 if p.sex == "男" else 0.0])], "beard": p.sex == "男" and r.randf() < 0.4, "stub": r.randf() * 0.8 if p.sex == "男" else 0.0, "age": r.randf(), "壮": r.randf_range(0.0, 0.7), "瘦": r.randf_range(0.0, 0.5), "胖": maxf(0.0, r.randf_range(-0.8, 0.5)), "tall": r.randf_range(0.95, 1.05), "face": r.randi() % 5, "hc": r.randf(), "seed": r.randf() * 50.0})
	if not l.has("dress"): l.dress = dress(p, r)

## 按势力、职务和护甲搭一身衣服：[[件名, 颜色名, 附加]]
static func dress(p: Person, r: RandomNumberGenerator) -> Array:
	var o := []; var pick := func(a: Array) -> String: return a[r.randi() % a.size()]
	if p.faction == "盐政司":
		o = [["长衫", "盐白", "q"], ["裤子", "炭", ""], ["短靴", "泥褐", ""], ["皮带", "泥褐", ""]]
		match p.role:
			"书吏": o = [["长衫", "炭", ""], ["罩袍", "褪蓝", ""], ["裤子", "炭", ""], ["短靴", "泥褐", ""], ["皮带", "泥褐", ""]]
			"提举": o += [["板甲", "", ""], ["破袍", "褪蓝", ""], ["长靴", "泥褐", ""]]; o = o.filter(func(x): return x[0] != "短靴")
			_: o += [["罩袍", "盐白", "s"], ["宽檐盔" if p.armor != "布" else "草帽", "", ""]]
		match p.armor:
			"皮":
				o = o.filter(func(x): return x[0] != "罩袍")
				o[0] = ["长衫", "盐白", "s"]
				o += [["皮甲", "泥褐", ""], ["缠臂", "泥褐", ""]]
			"甲片": o += [["甲片", "", ""], ["胫甲", "", ""], ["缠臂", "泥褐", ""]]
	elif p.faction == "拆船帮":
		o = [["长衫", pick.call(["灰麻", "泥褐", "炭"]), ""], ["裤子", pick.call(["炭", "泥褐", "灰麻"]), "p"], ["长靴", "泥褐", ""], ["绳带", "麻", ""], ["缠臂", "泥褐", ""], ["围巾", pick.call(["麻", "灰麻", "锈红"]), ""]]
		if p.armor == "布": o.append([pick.call(["短褂", "油布大衣"]), pick.call(["赭", "土黄", "锈红"]), "p"])
		else: o.append(["油布大衣", pick.call(["赭", "赭", "土黄"]), "p"])
		if p.armor in ["皮", "甲片"]: o.append(["单肩铁", "", ""])
		if p.armor == "甲片": o += [["甲片", "", "r"], ["铁皮盔", "", "r"]]
		elif r.randf() < 0.35: o.append(["兜帽", "泥褐", ""])
	else:
		o = [[pick.call(["长衫", "短衫", "长衫"]), pick.call(["麻", "灰麻", "泥褐", "褪蓝", "土黄"]), "p"], [pick.call(["裤子", "裤子", "短裤"]), pick.call(["泥褐", "灰麻", "炭", "藻绿"]), "p"], [pick.call(["短靴", "短靴", "长靴"]), "泥褐", ""], [pick.call(["绳带", "皮带"]), "泥褐", ""]]
		if r.randf() < 0.45: o.append([pick.call(["短褂", "破袍", "油布大衣", "罩袍"]), pick.call(["灰麻", "褪蓝", "泥褐", "藻绿", "锈红"]), "p"])
		if r.randf() < 0.35: o.append(["围巾", pick.call(["麻", "锈红", "褪蓝"]), ""])
		var hat := r.randf(); if hat < 0.2: o.append(["草帽", "", ""]) 
		elif hat < 0.35: o.append(["兜帽", pick.call(["灰麻", "泥褐"]), ""])
		if o[2][0] == "短靴" and r.randf() < 0.4: o.append(["绑腿", "麻", ""])
		match p.armor:
			"皮": o += [["皮甲", "泥褐", ""], ["缠臂", "泥褐", ""]]
			"甲片": o += [["甲片", "", "r"], ["缠臂", "泥褐", ""]]
			"板甲": o += [["板甲", "", ""], ["胫甲", "", ""]]
	return o

func setup(who: Person) -> void:
	prepare(); p = who; var s0: Skeleton3D = skel[p.sex]
	sk = Skeleton3D.new(); sk.name = "Skeleton3D"; add_child(sk)
	for i in s0.get_bone_count(): sk.add_bone(s0.get_bone_name(i)); bones[s0.get_bone_name(i)] = i
	for i in s0.get_bone_count(): sk.set_bone_parent(i, s0.get_bone_parent(i)); sk.set_bone_rest(i, s0.get_bone_rest(i))
	sk.reset_bone_poses(); tall = p.look.get("tall", 1.0); sk.scale = Vector3.ONE * tall
	ap = AnimationPlayer.new(); ap.add_animation_library("", anims); ap.root_node = NodePath(".."); ap.callback_mode_process = AnimationPlayer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL; ap.playback_default_blend_time = 0.18; add_child(ap)
	hand = _socket("hand_r", Transform3D(Basis(Vector3(1, 0, 0), Vector3(0, 0, 1), Vector3(0, -1, 0)).orthonormalized(), Vector3(-0.085, -0.035, 0.012)))
	back = _socket("spine_03", Transform3D(Basis(Vector3.BACK, deg_to_rad(150)), Vector3(0.12, 0.10, -0.115)))
	refresh()

## at: 骨架空间里静止姿势下的位置与朝向，换算到骨头局部
func _socket(b: String, at: Transform3D) -> Node3D:
	var a := BoneAttachment3D.new(); sk.add_child(a); a.bone_name = b; var n := Node3D.new(); a.add_child(n)
	var g := sk.get_bone_global_rest(bones[b]); n.transform = g.affine_inverse() * Transform3D(at.basis, (g.origin if b == "hand_r" else Vector3(0, g.origin.y, g.origin.z)) + at.origin); return n

func _piece(n: String, c := "", ex := "") -> void:
	if not parts[p.sex].has(n) or pieces.has(n): return
	var d: Array = parts[p.sex][n]; var m := MeshInstance3D.new(); m.mesh = d[0]; m.skin = d[1]; sk.add_child(m); m.skeleton = NodePath("..")
	for k in ["壮", "瘦", "胖"]:
		var i := m.find_blend_shape_by_name(k); if i >= 0: m.set_blend_shape_value(i, p.look.get(k, 0.0))
	m.material_override = _mat(d[2], c, ex, n); pieces[n] = m
	if n in ["眼睛", "胡须", "皮带", "绳带", "背带", "缠臂", "礁角"]: m.visibility_range_end = 45.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _mat(kind: String, c: String, ex: String, n := "") -> ShaderMaterial:
	var m := ShaderMaterial.new(); var l := p.look; var sd: float = l.get("seed", 0.0); var hc: float = l.get("hc", 0.2); var grey: float = smoothstep(0.65, 1.0, l.get("age", 0.0))
	var hair := Color(0.13, 0.11, 0.10).lerp(Color(0.34, 0.23, 0.15), maxf(0.0, hc - 0.5) * 2.0)
	match kind:
		"skin":
			m.shader = load("res://shaders/skin.gdshader"); m.set_shader_parameter("tone", _v(SKINS[int(l.get("skin", 0))])); m.set_shader_parameter("hair", _v(hair.lerp(Color(0.4, 0.38, 0.35), grey * 0.6))); m.set_shader_parameter("beard", l.get("stub", 0.0)); m.set_shader_parameter("age", l.get("age", 0.2)); m.set_shader_parameter("seed", sd)
			m.set_shader_parameter("shaved", 1.0 if l.get("hair", "") == "" else 0.0); m.set_shader_parameter("reef", 1.0 if p.race == "礁裔" else 0.0); m.set_shader_parameter("deep", 1.0 if p.race == "渊民" else 0.0); skin_mat = m
		"eye": m.shader = load("res://shaders/eye.gdshader"); m.set_shader_parameter("deep", 1.0 if p.race == "渊民" else 0.0)
		"hair": m.shader = load("res://shaders/hair.gdshader"); m.set_shader_parameter("hair", _v(hair)); m.set_shader_parameter("grey", grey)
		_:
			m.shader = load("res://shaders/wear.gdshader"); for k in tex: m.set_shader_parameter(k, tex[k])
			var col: Color = COLS.get(c, COLS["麻"]); var d := {"cloth": {"layer": 5.0 if "q" in ex else 0.0, "scale": 3.4, "fray": 0.75, "salt": 0.7}, "leather": {"layer": 2.0, "scale": 2.6, "salt": 0.35}, "rope": {"layer": 1.0, "scale": 7.0, "salt": 0.3}, "bandage": {"layer": 0.0, "scale": 6.0, "salt": 0.0}, "metal": {"layer": 3.0, "scale": 1.7, "metal": 0.75, "salt": 0.35, "rust": 0.75 if "r" in ex or c == "r" else 0.3}, "straw": {"layer": 4.0, "scale": 2.0, "salt": 0.3}, "wood": {"layer": 4.0, "scale": 3.0, "salt": 0.2}, "coral": {"layer": 1.0, "scale": 5.0, "salt": 0.3}, "glow": {"layer": 0.0}}
			if kind == "bandage": col = Color(0.70, 0.65, 0.56)
			elif kind == "metal": col = Color(0.55, 0.55, 0.54) if p.faction != "盐政司" else Color(0.72, 0.71, 0.67)
			elif kind == "wood": col = Color(0.42, 0.33, 0.24)
			elif kind == "straw": col = Color(0.62, 0.54, 0.38)
			elif kind == "rope": col = Color(0.58, 0.51, 0.38)
			elif kind == "coral": col = Color(0.70, 0.60, 0.54)
			elif kind == "leather" and c == "": col = COLS["泥褐"]
			col = col.lerp(Color(col.v, col.v, col.v) * 0.9, 0.15 * fmod(sd, 1.0)); m.set_shader_parameter("col", _v(col))
			for k in d.get(kind, {}): m.set_shader_parameter(k, d[kind][k])
			if "s" in ex: m.set_shader_parameter("stripe", 1.0)
			if "p" in ex: m.set_shader_parameter("patches", 0.6 + fmod(sd * 3.0, 0.8)); m.set_shader_parameter("trim", _v(COLS["泥褐"]))
			m.set_shader_parameter("seed", sd)
	mats.append(m); return m
static func _v(q: Color) -> Vector3: var c := q.srgb_to_linear(); return Vector3(c.r, c.g, c.b)

## 衣着、义肢或伤势有变时调用
func refresh() -> void:
	for n in pieces: pieces[n].queue_free()
	pieces.clear(); mats.clear(); var l := p.look
	_piece("身体"); _piece("眼睛")
	var shrink := PackedFloat32Array(); shrink.resize(16); var names := []
	for d in l.get("dress", []): names.append(d[0])
	var coat: bool = names.any(func(x): return x in ["油布大衣", "短褂", "破袍", "罩袍"])
	for d in l.get("dress", []):
		if d[0] in ["甲片", "皮甲", "板甲"] and "罩袍" in names and p.faction != "盐政司": continue
		_piece(d[0], d[1], d[2])
	if not ("草帽" in names or "宽檐盔" in names or "铁皮盔" in names or "兜帽" in names) and l.get("hair", "") != "": _piece(l.hair)
	elif l.get("hair", "") != "" : _piece("短发")
	if l.get("beard", false): _piece("胡须")
	if p.race == "礁裔": _piece("礁角")
	if l.get("pack", false): _piece("背包", "麻"); _piece("背带", "泥褐")
	if coat or "长衫" in names or "短衫" in names: shrink[2] = 0.008
	if "裤子" in names: shrink[7] = 0.010; shrink[9] = 0.010
	if "长靴" in names or "短靴" in names: shrink[8] = 0.013; shrink[10] = 0.013
	for q in p.lost:
		var kind: String = p.lost[q]; if kind != "": _piece("义肢_%s_%s" % [q, "木" if kind == "木制" else "铁"], "")
	for m in mats: m.set_shader_parameter("shrink", shrink)
	wounds(); weapon(p.weapon, drawn)

func wounds() -> void:
	var w := PackedFloat32Array(); w.resize(16); var lo := w.duplicate(); var sc := w.duplicate()
	for q in p.hp:
		var v := clampf((80.0 - p.hp[q]) / 175.0, 0.0, 0.85) + (0.12 if p.bleed.get(q, 0.0) > 0.01 else 0.0)
		for s in SECS[q]: w[s] = v if not p.lost.has(q) else 0.5
	for s in p.scars: for i in SECS[s.part]: sc[i] = 0.8
	for q in p.lost: lo[FORE[q]] = 1.0
	for m in mats: m.set_shader_parameter("wound", w); m.set_shader_parameter("lost", lo); m.set_shader_parameter("scar", sc)
	if skin_mat: skin_mat.set_shader_parameter("pale", clampf((85.0 - p.blood) / 60.0, 0.0, 1.0))
	for q in Rules.PARTS:
		var n := "绷带_" + q
		if p.bandaged.has(q) and not p.lost.has(q):
			_piece(n)
			var bw := PackedFloat32Array(); bw.resize(16); for s in SECS[q]: bw[s] = clampf((45.0 - p.hp[q]) / 160.0, 0.0, 0.5)
			pieces[n].material_override.set_shader_parameter("wound", bw)
		elif pieces.has(n): pieces[n].queue_free(); mats.erase(pieces[n].material_override); pieces.erase(n)

## 拿在手里或背在背上。n 可以是武器，也可以是工具
func weapon(n: String, out: bool) -> void:
	drawn = out; held = n
	for s in [hand, back]: for c in s.get_children(): c.queue_free()
	var src := gear.find_child(n, true, false) as MeshInstance3D
	if src == null: return
	var m := MeshInstance3D.new(); m.mesh = src.mesh; (hand if out else back).add_child(m); m.visibility_range_end = 160.0
	for i in m.mesh.get_surface_count():
		var k := m.mesh.surface_get_material(i).resource_name; var mt := _mat(k, "泥褐", ""); mats.erase(mt)
		if k == "metal": mt.set_shader_parameter("rust", 0.22); mt.set_shader_parameter("scale", 0.7)
		mt.set_shader_parameter("salt", 0.0); m.set_surface_override_material(i, mt)
	if not out and n != "弩": m.rotation.y = PI / 2   # 刀面贴着背
	if not out and p.look.get("pack", false): m.position.z -= 0.17
	if not out and n == "长柄": m.position = Vector3(0, 0.30, 0)
	if not out and n in ["短刃"]: m.position = Vector3(-0.05, -0.35, 0.02)

func play(n: String, speed := 1.0, blend := -1.0, from := -1.0) -> void:
	if ap.current_animation != n or from >= 0.0: ap.play(n, blend); if from >= 0.0: ap.seek(from, false)
	ap.speed_scale = speed
func playing(n: String) -> bool: return ap.current_animation == n and ap.is_playing()

## 每帧由角色按自己的更新频率推进；跛行、垂臂、捂腹是叠加在动作上的
func tick(dt: float, moving := false) -> void:
	ap.advance(dt)
	if p.dead or p.down: return
	var ll := p.limb("左腿"); var rl := p.limb("右腿"); var bad := maxf(clampf(0.75 - ll, 0, 1), clampf(0.75 - rl, 0, 1))
	if bad > 0.05 and moving:
		var sd := 1.0 if ll < rl else -1.0; phase += dt * TAU * 0.75 * ap.speed_scale; var q := maxf(0.0, sin(phase)) * bad
		_add("pelvis", Vector3.BACK, -sd * q * 0.22); _add("spine_01", Vector3.BACK, sd * q * 0.30); _add("spine_02", Vector3.RIGHT, bad * 0.16)
		sk.set_bone_pose_position(bones["pelvis"], sk.get_bone_pose_position(bones["pelvis"]) - sk.get_bone_global_rest(bones["root"]).basis.inverse() * Vector3(0, q * 0.07, 0) if bones.has("root") else sk.get_bone_pose_position(bones["pelvis"]))
	if p.hp["腹"] < 40.0: _add("spine_01", Vector3.RIGHT, 0.22)
	if p.limb("左臂") < 0.25 and not p.lost.has("左臂"): _hang("l")
	if p.limb("右臂") < 0.25 and not p.lost.has("右臂"): _hang("r")

## 在骨架空间绕 ax 轴转
func _add(b: String, ax: Vector3, a: float) -> void:
	var i: int = bones[b]; var g := sk.get_bone_global_pose(i).basis.get_rotation_quaternion(); sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i) * (g.inverse() * Quaternion(ax, a) * g))
func _hang(s: String) -> void:
	var i: int = bones["upperarm_" + s]; var pg := sk.get_bone_global_pose(sk.get_bone_parent(i)).basis.get_rotation_quaternion(); var rg := sk.get_bone_global_rest(i).basis.get_rotation_quaternion(); var sd := 1.0 if s == "l" else -1.0
	sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i).slerp(pg.inverse() * Quaternion(Vector3.BACK, -sd * 1.32) * rg, 0.92)); var j: int = bones["lowerarm_" + s]; sk.set_bone_pose_rotation(j, sk.get_bone_pose_rotation(j).slerp(sk.get_bone_rest(j).basis.get_rotation_quaternion(), 0.8))
