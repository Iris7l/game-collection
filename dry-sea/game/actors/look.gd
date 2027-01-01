class_name Look extends Node3D
## 一个人的外形：骨架、身体、分层衣物、伤口、绷带、义肢、手持物、动作。只读 Person，不改规则数据。
const SECS := {"头": [0], "胸": [1], "腹": [2], "左臂": [3, 4], "右臂": [5, 6], "左腿": [7, 8], "右腿": [9, 10]}
const FORE := {"左臂": 4, "右臂": 6, "左腿": 8, "右腿": 10}
const COLS := {"盐白": Color(0.74, 0.71, 0.63), "麻": Color(0.60, 0.53, 0.42), "灰麻": Color(0.45, 0.42, 0.37), "赭": Color(0.60, 0.42, 0.20), "锈红": Color(0.47, 0.25, 0.18), "褪蓝": Color(0.32, 0.36, 0.37), "泥褐": Color(0.35, 0.28, 0.215), "炭": Color(0.235, 0.225, 0.215), "藻绿": Color(0.35, 0.37, 0.27), "土黄": Color(0.57, 0.47, 0.31)}
const SKIN_AVG := {
	"SKIN_m": [Vector3(0.815, 0.440, 0.266), Vector3(0.631, 0.356, 0.231), Vector3(0.665, 0.366, 0.223), Vector3(0.680, 0.371, 0.220), Vector3(0.784, 0.407, 0.220), Vector3(0.546, 0.195, 0.084), Vector3(0.093, 0.037, 0.019), Vector3(0.122, 0.041, 0.019), Vector3(0.136, 0.034, 0.012)],
	"BODY_m": [Vector3(0.745, 0.402, 0.250), Vector3(0.847, 0.515, 0.309), Vector3(0.153, 0.054, 0.025)],
	"SKIN_f": [Vector3(0.761, 0.485, 0.342), Vector3(0.761, 0.456, 0.301), Vector3(0.687, 0.407, 0.266), Vector3(0.738, 0.445, 0.292), Vector3(0.680, 0.402, 0.275), Vector3(0.672, 0.328, 0.181), Vector3(0.136, 0.044, 0.021), Vector3(0.136, 0.040, 0.019), Vector3(0.122, 0.021, 0.007)],
	"BODY_f": [Vector3(0.687, 0.429, 0.292), Vector3(0.716, 0.474, 0.337), Vector3(0.150, 0.047, 0.023)],
}
const BROW_BOX := {"m": Vector4(0.78052, 0.4082, 0.06128, 0.21729), "f": Vector4(0.78906, 0.43042, 0.05347, 0.17261)}   ## 眉毛图集在展开图上的 x y 宽 高，由 tools/face_mask.py 给出
const SKINS: Array[Color] = [Color(0.61, 0.45, 0.34), Color(0.56, 0.405, 0.30), Color(0.65, 0.495, 0.385), Color(0.48, 0.33, 0.24), Color(0.54, 0.385, 0.285), Color(0.37, 0.25, 0.185)]
const HAIR_M: Array[String] = ["短发1", "短发2", "短发3", "短发4", "寸头", "", "束发", "马尾", "披发", "齐发2"]
const HAIR_MW: Array[float] = [2.2, 2.2, 1.0, 2.4, 2.4, 1.4, 1.6, 0.8, 0.6, 0.3]
const HAIR_F: Array[String] = ["披发", "束发", "马尾", "齐发2", "短发1", "短发2", "短发3", "短发4", "寸头"]
const HAIR_FW: Array[float] = [2.2, 2.6, 2.8, 0.9, 0.8, 0.8, 0.4, 1.2, 0.4]
const HAIR_L := {"短发1": 0, "短发2": 1, "短发3": 2, "短发4": 3, "齐发2": 4, "披发": 5, "马尾": 6, "束发": 6, "短须": 7, "长须": 7, "山羊胡": 7, "睫毛": 8}
const BROW_M: Array[float] = [1, 1, 1, 1.4, 0.5, 0, 0.4, 1.4, 1.6, 0.8, 0.8, 1.8]
const BROW_F: Array[float] = [1.4, 1.2, 0.8, 1, 0.6, 0.8, 0.5, 1.2, 0.2, 1, 0.8, 0.4]
const PARTS_F := {"形": 6, "鼻": 8, "眼": 6, "嘴": 5, "颌": 5, "眉": 3}   ## 五官各有几种做法
const HATS := {"草帽": 0.47, "宽檐盔": 0.46, "铁皮盔": 0.42, "头巾": 0.47}   ## 帽檐以上的头发收掉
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
var robe := false   # 穿着带下摆的外衣
var snug := false   # 上身外面套着衣甲
var held := ""
var arm: MeshInstance3D   ## 手里或背上的那件
var drawn := false
var bones := {}
var phase := 0.0
var limp := 0.0
var tall := 1.0
var skin_mat: ShaderMaterial
var face := {}   ## 脸型键 -> 份量
var hold_t := 0.0
var posed := {}   ## 叠加伤势姿态之前，各骨头原来的朝向
var sunk := false
var lain := false
var mood := {"闭": 0.0, "皱": 0.0, "咧": 0.0}   ## 闭眼、皱眉、咧嘴，慢慢变过去
var wince := 0.0   ## 刚挨打或正使劲，几分之一秒内退掉
var blink := randf() * 4.0
const DOFF := ["草帽", "宽檐盔", "铁皮盔"]   ## 睡下、拍证件照时摘掉的
var mug := false   ## 正在拍证件照
var doffed := false
var bed := false   ## 躺在床上：四肢放平，只有呼吸
var sunk_at := Vector3.ZERO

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
	l.merge({"skin": r.randi() % SKINS.size(), "age": pow(r.randf(), 1.4), "hc": r.randf(), "seed": r.randf() * 50.0})
	var man := p.sex == "男"
	# 老存档里的人没有新脸，也在这里补上
	if not l.has("f"):
		l.hair = (HAIR_M if man else HAIR_F)[r.rand_weighted(HAIR_MW if man else HAIR_FW)]
		l.beard = ["", "短须", "长须", "山羊胡"][r.rand_weighted([5.0, 2.0, 1.2 + l.age, 1.0])] if man else ""
		l.stub = (r.randf() if l.beard == "" else r.randf_range(0.6, 1.0)) if man else 0.0
		l.brow = r.randf_range(0.7, 1.0); l.freck = maxf(0.0, r.randf_range(-1.0, 0.9)); l.ruddy = r.randf()
		var b := r.rand_weighted([3.0, 2.4, 2.4, 1.6])   # 匀称、壮、瘦、胖
		l["壮"] = r.randf_range(0.55, 1.0) if b == 1 else r.randf_range(0.0, 0.3); l["瘦"] = r.randf_range(0.6, 1.0) if b == 2 else 0.0; l["胖"] = r.randf_range(0.4, 0.95) if b == 3 else 0.0
		l.tall = clampf(r.randfn(1.0, 0.045), 0.90, 1.10)
		features(p, r)
	if not l.has("dress"): l.dress = dress(p, r)

## 五官：底子跟着肤色走，脸型、鼻、眼、嘴、下颌、眉骨各挑一样，再添一点别的
static func features(p: Person, r: RandomNumberGenerator) -> void:
	var l := p.look; var man := p.sex == "男"; var f := {}
	var dark := tone_of(l).get_luminance()
	var black := clampf(remap(dark, 0.40, 0.28, 0.0, 1.0), 0.0, 1.0) * r.randf_range(0.8, 1.0)
	var asian := r.randf() if r.randf() < 0.3 else float(r.randf() < 0.5)
	f["底黑"] = black; f["底黄"] = maxf(0.0, 1.0 - black) * asian; f["底白"] = maxf(0.0, 1.0 - black) * (1.0 - asian)
	var amp := 1.0 if man else 0.85
	for k in PARTS_F:
		var a := r.randi() % int(PARTS_F[k])
		f[k + str(a)] = r.randf_range(0.6, 1.0) * amp
		if r.randf() < 0.4: f[k + str((a + 1 + r.randi() % (int(PARTS_F[k]) - 1)) % int(PARTS_F[k]))] = r.randf_range(0.15, 0.4) * amp
	if l["胖"] > 0.0 or r.randf() < 0.08: f["形8"] = r.randf_range(0.5, 1.0)
	elif l["瘦"] > 0.0 or r.randf() < 0.2: f["形9"] = r.randf_range(0.5, 1.0)
	f["耳"] = maxf(0.0, r.randf_range(-0.8, 0.8))
	l.f = f; l.bs = r.rand_weighted(BROW_M if man else BROW_F)
	l.iris = r.rand_weighted([5.0, 3.0, 0.8, 0.6, 0.5]) if black < 0.3 and asian < 0.6 else r.rand_weighted([6.0, 1.6, 0.2])
	l.lip = r.randf()

static func tone_of(l: Dictionary) -> Color:
	var sd: float = l.get("seed", 0.0)
	return SKINS[int(l.get("skin", 0))].lerp(SKINS[int(sd * 7.0) % SKINS.size()], fmod(sd, 1.0) * 0.45)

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
		elif r.randf() < 0.6: o.append([pick.call(["兜帽", "头巾"]), pick.call(["泥褐", "锈红", "灰麻", "赭"]), ""])
	elif p.faction == "礁盟" and p.role != "百姓":
		o = [["短衫", pick.call(["盐白", "麻"]), ""], ["裤子", "褪蓝", "p"], ["短靴", "泥褐", ""], ["绳带", "麻", ""], ["围巾", "锈红", ""], ["缠臂", "麻", ""]]
		if p.armor == "皮": o.append(["皮甲", "泥褐", ""])
		elif p.armor == "甲片": o += [["甲片", "", ""], ["破袍", "锈红", ""]]
		else: o.append(["短褂", "褪蓝", "p"])
	elif p.faction == "渊下":
		o = [["长衫", pick.call(["炭", "褪蓝"]), ""], ["裤子", "炭", ""], ["短靴", "炭", ""], ["绳带", "麻", ""], ["罩袍" if p.armor != "皮" else "破袍", "褪蓝", ""]]
		if r.randf() < 0.75: o.append(["兜帽", pick.call(["褪蓝", "炭"]), ""])
		if p.armor == "皮": o += [["皮甲", "泥褐", ""], ["缠臂", "炭", ""]]
	elif p.faction == "守潮会":
		o = [["长衫", "炭", "q"], ["裤子", "灰麻", ""], ["长靴", "泥褐", ""], ["皮带", "泥褐", ""]]
		if p.role == "百姓": o.append(["罩袍", "灰麻", ""])
		elif p.armor == "甲片": o += [["甲片", "", ""], ["胫甲", "", ""], ["宽檐盔", "", ""], ["破袍", "盐白", ""]]
		else: o += [["皮甲", "泥褐", ""], ["兜帽", "盐白", ""], ["缠臂", "泥褐", ""]]
	elif p.faction == "押工社":
		o = [["长衫", "土黄", ""], ["裤子", "炭", "p"], ["长靴", "泥褐", ""], ["皮带", "泥褐", ""], ["围巾", "炭", ""], ["油布大衣", "炭", "p"]]
		if p.armor == "甲片": o += [["甲片", "", "r"], ["铁皮盔", "", "r"]]
		elif p.armor == "皮": o += [["缠臂", "泥褐", ""], ["单肩铁", "", ""]]
	elif p.faction == "流匪":
		o = [[pick.call(["长衫", "短衫"]), pick.call(["泥褐", "灰麻", "藻绿", "麻"]), "p"], [pick.call(["裤子", "短裤"]), pick.call(["泥褐", "炭", "灰麻"]), "p"], [pick.call(["短靴", "长靴"]), "泥褐", ""], ["绳带", "麻", ""], ["围巾", pick.call(["麻", "灰麻", "泥褐"]), ""]]
		if r.randf() < 0.7: o.append([pick.call(["头巾", "兜帽", "草帽"]), pick.call(["灰麻", "泥褐", "土黄"]), ""])
		if r.randf() < 0.5: o.append([pick.call(["破袍", "短褂"]), pick.call(["灰麻", "藻绿", "泥褐"]), "p"])
		if p.armor == "皮": o += [["皮甲", "泥褐", ""], ["缠臂", "泥褐", ""]]
	else:
		o = [[pick.call(["长衫", "短衫", "长衫"]), pick.call(["麻", "灰麻", "泥褐", "褪蓝", "土黄"]), "p"], [pick.call(["裤子", "裤子", "短裤"]), pick.call(["泥褐", "灰麻", "炭", "藻绿"]), "p"], [pick.call(["短靴", "短靴", "长靴"]), "泥褐", ""], [pick.call(["绳带", "皮带"]), "泥褐", ""]]
		if r.randf() < 0.45: o.append([pick.call(["短褂", "破袍", "油布大衣", "罩袍"]), pick.call(["灰麻", "褪蓝", "泥褐", "藻绿", "锈红"]), "p"])
		if r.randf() < 0.35: o.append(["围巾", pick.call(["麻", "锈红", "褪蓝"]), ""])
		var hat := r.randf(); if hat < 0.2: o.append(["草帽", "", ""]) 
		elif hat < 0.34: o.append(["头巾", pick.call(["麻", "褪蓝", "锈红", "赭", "盐白"]), ""])
		elif hat < 0.42: o.append(["兜帽", pick.call(["灰麻", "泥褐", "藻绿"]), ""])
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
	for k in face:
		var i := m.find_blend_shape_by_name(k); if i >= 0: m.set_blend_shape_value(i, face[k])
	if d[2] == "skin" and skin_mat != null and pieces.has("头"): m.material_override = skin_mat; pieces[n] = m; return   # 头和身体共用一份皮肤
	m.material_override = _mat(d[2], c, ex, n); pieces[n] = m
	if n == "睫毛": m.visibility_range_end = 14.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if n in ["眼睛", "短须", "山羊胡", "皮带", "绳带", "背带", "缠臂", "礁角"]: m.visibility_range_end = 45.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _mat(kind: String, c: String, ex: String, n := "") -> ShaderMaterial:
	var m := ShaderMaterial.new(); var l := p.look; var sd: float = l.get("seed", 0.0); var hc: float = l.get("hc", 0.2); var grey: float = smoothstep(0.65, 1.0, l.get("age", 0.0))
	var hair := Color(0.145, 0.125, 0.115).lerp(Color(0.27, 0.18, 0.12), clampf((hc - 0.35) * 2.5, 0.0, 1.0)).lerp(Color(0.45, 0.31, 0.18) if fmod(sd, 2.0) < 1.0 else Color(0.40, 0.19, 0.10), clampf((hc - 0.8) * 5.0, 0.0, 1.0))
	match kind:
		"skin":
			m.shader = load("res://shaders/skin.gdshader"); m.set_shader_parameter("tone", _v(tone_of(l))); m.set_shader_parameter("hair", _v(hair.lerp(Color(0.4, 0.38, 0.35), grey * 0.6))); m.set_shader_parameter("beard", maxf(l.get("stub", 0.0), 1.15 if str(l.get("beard", "")) != "" else 0.0)); m.set_shader_parameter("age", l.get("age", 0.2)); m.set_shader_parameter("seed", sd)
			m.set_shader_parameter("shaved", 1.0 if l.get("hair", "") == "" else 0.0); m.set_shader_parameter("cards", 0.0 if l.get("hair", "") in ["", "寸头"] else 1.0); m.set_shader_parameter("reef", 1.0 if p.race == "礁裔" else 0.0); m.set_shader_parameter("deep", 1.0 if p.race == "渊民" else 0.0); skin_mat = m
			var t := "f" if p.sex == "女" else "m"; m.set_shader_parameter("fa", load("res://tex/face_%sa.png" % t)); m.set_shader_parameter("brows", l.get("brow", 0.8)); m.set_shader_parameter("freck", l.get("freck", 0.0) * 0.6 * clampf(remap(tone_of(l).get_luminance(), 0.42, 0.6, 0.0, 1.0), 0.0, 1.0)); m.set_shader_parameter("ruddy", l.get("ruddy", 0.4))
			m.set_shader_parameter("browt", load("res://tex/brow_%s.png" % t)); m.set_shader_parameter("browb", BROW_BOX[t]); m.set_shader_parameter("browl", float(l.get("bs", 0)))
			m.set_shader_parameter("lipc", Vector3(1.0, 0.92, 0.92).lerp(Vector3(0.92, 0.66, 0.66), l.get("lip", 0.4)))
			_skin_tex(m, t, m.get_shader_parameter("tone"), l.get("age", 0.2), sd)
		"eye": m.shader = load("res://shaders/eye.gdshader"); m.set_shader_parameter("deep", 1.0 if p.race == "渊民" else 0.0); m.set_shader_parameter("tex", load("res://tex/eye.webp")); m.set_shader_parameter("layer", float(l.get("iris", 0))); m.set_shader_parameter("red", 0.2 + 0.6 * fmod(sd * 3.0, 1.0))
		"hair":
			m.shader = load("res://shaders/hair.gdshader"); m.set_shader_parameter("hair", _v(hair)); m.set_shader_parameter("grey", grey); m.set_shader_parameter("seed", floorf(sd)); m.set_shader_parameter("tex", load("res://tex/hair.webp")); m.set_shader_parameter("layer", float(HAIR_L.get(n, 0)))
			m.set_shader_parameter("dust", 0.0 if n == "睫毛" else fmod(sd * 5.0, 1.0)); m.set_shader_parameter("soft", 1.0 if HAIR_L.get(n, 0) >= 7 else 0.0)
			if n == "睫毛": m.set_shader_parameter("hair", Vector3(0.02, 0.016, 0.014)); m.set_shader_parameter("grey", 0.0)
			elif not n in ["短须", "长须", "山羊胡"]:
				for d in l.get("dress", []):
					if HATS.has(d[0]) and not (doffed and d[0] in DOFF): m.set_shader_parameter("cap", HATS[d[0]])
		_:
			m.shader = load("res://shaders/wear.gdshader"); for k in tex: m.set_shader_parameter(k, tex[k])
			var col: Color = COLS.get(c, COLS["麻"]); var d := {"cloth": {"layer": 5.0 if "q" in ex else 0.0, "scale": 3.4, "fray": 0.35 if n in ["头巾", "兜帽"] else 0.75, "salt": 0.7, "folds": 0.45}, "leather": {"layer": 2.0, "scale": 2.6, "salt": 0.35}, "rope": {"layer": 1.0, "scale": 7.0, "salt": 0.3}, "bandage": {"layer": 0.0, "scale": 6.0, "salt": 0.0}, "metal": {"layer": 3.0, "scale": 1.7, "metal": 0.75, "salt": 0.35, "rust": 0.75 if "r" in ex or c == "r" else 0.3}, "straw": {"layer": 4.0, "scale": 2.0, "salt": 0.3}, "wood": {"layer": 4.0, "scale": 3.0, "salt": 0.2}, "coral": {"layer": 1.0, "scale": 5.0, "salt": 0.3}, "glow": {"layer": 0.0}}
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
## 按肤色深浅和年纪挑一张真人皮肤。各层顺序与平均肤色由 tools/skin_tex.py 给出
func _skin_tex(m: ShaderMaterial, t: String, tone: Vector3, age: float, sd: float) -> void:
	var old := 2 if age > 0.72 else (1 if age > 0.38 else 0)
	var dark := tone.y < 0.115
	var pick: Array = [6 + old] if dark else [[0, 1], [2, 3], [4, 5]][old]
	var h: int = pick[int(sd * 13.0) % pick.size()]
	var b := 2 if dark else (1 if old == 2 else 0)
	m.set_shader_parameter("head", load("res://tex/skin_%s.webp" % t))
	m.set_shader_parameter("body", load("res://tex/body_%s.webp" % t))
	m.set_shader_parameter("hl", float(h))
	m.set_shader_parameter("bl", float(b))
	m.set_shader_parameter("havg", SKIN_AVG["SKIN_" + t][h])
	m.set_shader_parameter("bavg", SKIN_AVG["BODY_" + t][b])
	m.set_shader_parameter("keep", 0.24 if dark else 0.15)
static func _v(q: Color) -> Vector3: var c := q.srgb_to_linear(); return Vector3(c.r, c.g, c.b)

## 衣着、义肢或伤势有变时调用
func refresh() -> void:
	for n in pieces: pieces[n].queue_free()
	pieces.clear(); mats.clear(); lain = false; skin_mat = null; var l := p.look
	face = l.get("f", {}).duplicate()
	for k in mood: face["情" + k] = mood[k]
	face["老"] = smoothstep(0.35, 1.0, l.get("age", 0.0)) * 0.9; face["渊"] = 1.0 if p.race == "渊民" else 0.0
	_piece("头"); _piece("身体"); _piece("眼睛"); _piece("睫毛")
	var shrink := PackedFloat32Array(); shrink.resize(16); var names := []
	doffed = mug or bed
	for d in l.get("dress", []):
		if not (doffed and d[0] in DOFF): names.append(d[0])
	var coat: bool = names.any(func(x): return x in ["油布大衣", "短褂", "破袍", "罩袍"])
	for d in l.get("dress", []):
		if d[0] in ["甲片", "皮甲", "板甲"] and "罩袍" in names and p.faction != "盐政司": continue
		if d[0] in names: _piece(d[0], d[1], d[2])
	var over: bool = coat or names.any(func(x): return x in ["皮甲", "甲片", "板甲", "单肩铁"])   # 外面套着衣甲，里层就收紧，免得穿出来
	snug = over
	robe = names.any(func(x): return x in ["油布大衣", "破袍", "罩袍", "短褂"])
	for q in [["短衫", "收摆", coat], ["长衫", "收摆", coat], ["裤子", "收腿", names.any(func(x): return x in ["绑腿", "胫甲", "长靴", "油布大衣", "破袍", "罩袍"])]]:
		if q[2] and pieces.has(q[0]):
			var i: int = pieces[q[0]].find_blend_shape_by_name(q[1])
			if i >= 0: pieces[q[0]].set_blend_shape_value(i, 1.0)
	var top: String = l.get("hair", "")
	if names.any(func(x): return HATS.has(x)): top = {"齐发2": "披发", "短发1": "短发2", "短发3": "短发2"}.get(top, top)   # 刘海压在帽子里
	if not "兜帽" in names and top != "": _piece(top)   # 帽檐以上的头发由着色器收掉，鬓角和长发照样露出来
	if l.get("beard", "") is String and l.get("beard", "") != "": _piece(l.beard)
	if p.race == "礁裔": _piece("礁角")
	if l.get("pack", false): _piece("背包", "麻"); _piece("背带", "泥褐")
	if coat or "长衫" in names or "短衫" in names: shrink[2] = 0.008
	if "裤子" in names: shrink[7] = 0.010; shrink[9] = 0.010
	if "长靴" in names or "短靴" in names: shrink[8] = 0.013; shrink[10] = 0.013
	for q in p.lost:
		var kind: String = p.lost[q]; if kind != "": _piece("义肢_%s_%s" % [q, "木" if kind == "木制" else "铁"], "")
	for m in mats: m.set_shader_parameter("shrink", shrink)
	skin_mat.set_shader_parameter("shod", 1.0 if "长靴" in names or "短靴" in names else 0.0)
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
	for q in ["短衫", "长衫"]:
		if pieces.has(q):
			var i: int = pieces[q].find_blend_shape_by_name("收")
			if i >= 0: pieces[q].set_blend_shape_value(i, 1.0 if snug or p.bandaged.has("胸") else 0.0)
	for q in ["裤子", "短裤"]:
		if pieces.has(q):
			for e in ["左", "右"]:   # 套着长袍，或者这条腿缠了绷带，裤腿就勒紧
				var i: int = pieces[q].find_blend_shape_by_name("收%s胯" % e)
				if i >= 0: pieces[q].set_blend_shape_value(i, 1.0 if robe or p.bandaged.has(e + "腿") else 0.0)
	for q in Rules.PARTS:
		var n := "绷带_" + q
		if p.bandaged.has(q) and not p.lost.has(q):
			_piece(n)
			var bw := PackedFloat32Array(); bw.resize(16); for s in SECS[q]: bw[s] = clampf((45.0 - p.hp[q]) / 160.0, 0.0, 0.5)
			pieces[n].material_override.set_shader_parameter("wound", bw)
		elif pieces.has(n): pieces[n].queue_free(); mats.erase(pieces[n].material_override); pieces.erase(n)

## 拿在手里或背在背上。n 可以是武器，也可以是工具
func weapon(n: String, out: bool) -> void:
	var to: Node3D = hand if out else back
	if held == n and arm:   # 还是这件，只在手和背之间挪
		if drawn != out: arm.reparent(to, false)
	else:
		if arm:
			for i in arm.mesh.get_surface_count(): arm.set_surface_override_material(i, null)   # 先摘材质再释放，引擎才不会找不到它
			arm.free()
			arm = null
		var src := gear.find_child(n, true, false) as MeshInstance3D
		if src:
			arm = MeshInstance3D.new(); arm.mesh = src.mesh; to.add_child(arm); arm.visibility_range_end = 160.0
			for i in arm.mesh.get_surface_count():
				var k := arm.mesh.surface_get_material(i).resource_name; var mt := _mat(k, "泥褐", ""); mats.erase(mt)
				if k == "metal": mt.set_shader_parameter("rust", 0.22); mt.set_shader_parameter("scale", 0.7)
				mt.set_shader_parameter("salt", 0.0); arm.set_surface_override_material(i, mt)
	drawn = out; held = n
	if arm == null: return
	arm.position = Vector3.ZERO; arm.rotation = Vector3.ZERO
	if out: return
	if n != "弩": arm.rotation.y = PI / 2   # 刀面贴着背
	if n == "长柄": arm.position = Vector3(0, 0.30, 0)
	if n == "短刃": arm.position = Vector3(-0.05, -0.35, 0.02)
	if p.look.get("pack", false): arm.position.z -= 0.17

func play(n: String, speed := 1.0, blend := -1.0, from := -1.0) -> void:
	if n == "Death01" and ap.assigned_animation == n and from < 0.0: return   # 躺下就一直躺着。动作播完后引擎报“没在播”，再放一遍人就会站起来重新倒下
	if ap.current_animation != n or from >= 0.0: ap.play(n, blend); if from >= 0.0: ap.seek(from, false)
	ap.speed_scale = speed
func playing(n: String) -> bool: return ap.current_animation == n and ap.is_playing()

## 每帧由角色按自己的更新频率推进；跛行、垂臂、捂腹是叠加在动作上的
func tick(dt: float, moving := false) -> void:
	# 上一帧叠加的姿态先撤掉。动作播完以后引擎不再改写骨头，不撤就会一帧一帧越转越多
	for i in posed: sk.set_bone_pose_rotation(i, posed[i])
	if sunk: sk.set_bone_pose_position(bones["pelvis"], sunk_at)
	posed.clear(); sunk = false
	if doffed != (mug or bed): refresh()
	_face(dt)
	ap.advance(dt)
	var flat := bed or p.down or p.dead   # 盐尘按离地高低撒，人躺平时整身都算低处，要收一收
	if flat != lain:
		lain = flat
		for m in mats: m.set_shader_parameter("lying", 1.0 if flat else 0.0)
	if bed and not p.dead:
		_lie(dt)
		return
	if p.dead or p.down or ap.assigned_animation in ["Death01", "LayToIdle"]: return
	var ll := p.limb("左腿"); var rl := p.limb("右腿"); var bad := maxf(clampf(0.75 - ll, 0, 1), clampf(0.75 - rl, 0, 1))
	if bad > 0.05 and moving:
		var sd := 1.0 if ll < rl else -1.0; phase += dt * TAU * 0.75 * ap.speed_scale; var q := maxf(0.0, sin(phase)) * bad
		_add("pelvis", Vector3.BACK, -sd * q * 0.22); _add("spine_01", Vector3.BACK, sd * q * 0.30); _add("spine_02", Vector3.RIGHT, bad * 0.16)
		sunk = true; sunk_at = sk.get_bone_pose_position(bones["pelvis"])
		sk.set_bone_pose_position(bones["pelvis"], sk.get_bone_pose_position(bones["pelvis"]) - sk.get_bone_global_rest(bones["root"]).basis.inverse() * Vector3(0, q * 0.07, 0) if bones.has("root") else sk.get_bone_pose_position(bones["pelvis"]))
	if p.hp["腹"] < 40.0: _add("spine_01", Vector3.RIGHT, 0.22)
	if p.limb("左臂") < 0.25 and not p.lost.has("左臂"): _hang("l")
	if p.limb("右臂") < 0.25 and not p.lost.has("右臂"): _hang("r")

func _face(dt: float) -> void:
	if not pieces.has("头"): return
	blink -= dt; wince = maxf(0.0, wince - dt * 1.6)
	if blink < -0.13: blink = randf_range(2.0, 6.0)
	var out_ := p.dead or p.down or bed
	var hurt := clampf((70.0 - minf(p.hp["头"], minf(p.hp["胸"], p.hp["腹"]))) / 90.0, 0.0, 0.8)
	var want := {"闭": 1.0 if out_ or blink < 0.0 else 0.0, "皱": 0.0 if out_ else maxf(maxf(hurt, wince), 0.45 if drawn else 0.0), "咧": 0.0 if out_ else maxf(wince, hurt * 0.4)}
	for k in want:
		var v := move_toward(mood[k], want[k], dt * (14.0 if k == "闭" else 5.0))
		if v == mood[k]: continue
		mood[k] = v
		for n in ["头", "睫毛", "短须", "长须", "山羊胡"]:
			if not pieces.has(n): continue
			var i: int = pieces[n].find_blend_shape_by_name("情" + k); if i >= 0: pieces[n].set_blend_shape_value(i, v)

## 在骨架空间绕 ax 轴转
func _add(b: String, ax: Vector3, a: float) -> void:
	var i: int = bones[b]; _keep(i); var g := sk.get_bone_global_pose(i).basis.get_rotation_quaternion(); sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i) * (g.inverse() * Quaternion(ax, a) * g))
func _lie(dt: float) -> void:
	phase += dt * TAU * 0.24
	for b in ["spine_01", "spine_02", "spine_03", "neck_01", "Head", "clavicle_l", "clavicle_r", "thigh_l", "thigh_r", "calf_l", "calf_r", "foot_l", "foot_r"]:
		var i: int = bones[b]; _keep(i); sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i).slerp(sk.get_bone_rest(i).basis.get_rotation_quaternion(), 0.92))
	_hang("l"); _hang("r")
	_add("spine_02", Vector3.RIGHT, sin(phase) * 0.018)
func _keep(i: int) -> void:
	if not posed.has(i): posed[i] = sk.get_bone_pose_rotation(i)
func _hang(s: String) -> void:
	var i: int = bones["upperarm_" + s]; _keep(i); _keep(bones["lowerarm_" + s]); var pg := sk.get_bone_global_pose(sk.get_bone_parent(i)).basis.get_rotation_quaternion(); var rg := sk.get_bone_global_rest(i).basis.get_rotation_quaternion(); var sd := 1.0 if s == "l" else -1.0
	sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i).slerp(pg.inverse() * Quaternion(Vector3.BACK, -sd * 1.32) * rg, 0.92)); var j: int = bones["lowerarm_" + s]; sk.set_bone_pose_rotation(j, sk.get_bone_pose_rotation(j).slerp(sk.get_bone_rest(j).basis.get_rotation_quaternion(), 0.8))
