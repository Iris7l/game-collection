class_name Actor extends Node3D
# 带骨骼的角色：加载模型、共用动作库、受击闪白、墨化消散
var sk: Skeleton3D; var ap: AnimationPlayer; var mats: Array = []; var body: Node3D
var cur := ""; var beast := false; var h := 1.8; var weapon: Node3D; var hand: BoneAttachment3D
static var lib: AnimationLibrary
static var scenes := {}
const W := {"idle": "Idle", "run": "Gallop", "walk": "Walk", "hit": "Idle_HitReact_Left", "die": "Death", "atk": "Attack", "jump": "Gallop_Jump"}

static func path(m: String) -> String:
	var p := "res://assets/char/%s.glb" % m
	return p if ResourceLoader.exists(p) else "res://assets/char/hero_m.glb"

static func make(m: String, height := 1.8, o := {}) -> Actor:
	var a := Actor.new(); a.h = height
	var p := path(m)
	if not scenes.has(p): scenes[p] = load(p)
	a.body = scenes[p].instantiate(); a.add_child(a.body)
	a.sk = Kit.find_type(a.body, "Skeleton3D"); a.beast = m == "wolf"
	for x in a.body.find_children("Icosphere*", "", true, false): x.free()
	var box := AABB(); var first := true
	for mi in Kit.find_meshes(a.body):
		var b: AABB = mi.get_aabb()
		if a.beast: b = mi.transform * b
		box = b if first else box.merge(b); first = false
	var k := height / maxf(box.size.y, .01)
	if a.beast: k = height / 1.9
	if p.contains("tools_src"): k = height / 1.83
	a.body.scale = Vector3.ONE * k
	var oo := {"keep_color": .62, "ink_edge": .5, "share": false, "bright": 1.06}; oo.merge(o, true)
	var tint: Color = oo.get("tint_c", Color.WHITE); oo.erase("tint_c")
	a.mats = Kit.inkify(a.body, oo, tint)
	if a.beast:
		a.ap = Kit.find_type(a.body, "AnimationPlayer")
	else:
		for x in a.body.find_children("*", "AnimationPlayer", true, false): x.free()
		if lib == null: lib = load("res://assets/char/anims.res")
		a.sk.name = "Skeleton3D"; a.ap = AnimationPlayer.new(); a.sk.get_parent().add_child(a.ap); a.ap.root_node = NodePath("..")
		a.ap.add_animation_library("", lib)
		a.sk.motion_scale = a.sk.get_bone_rest(a.sk.find_bone("pelvis")).origin.length() / .918
		a.hand = BoneAttachment3D.new(); a.sk.add_child(a.hand); a.hand.bone_name = "hand_r"
	a.play("Idle"); return a

func hold(sword: String, col := Color.WHITE, s := 1.0) -> void:
	if beast or hand == null: return
	if weapon: weapon.queue_free()
	weapon = Kit.env(sword, {"keep_color": .8, "bright": 1.25, "share": false}, col)
	var k = 1.0 / (body.scale.x * sk.get_parent().scale.x if sk.get_parent() is Node3D else body.scale.x)
	weapon.transform = Transform3D(Basis.from_euler(Vector3(0, 0, 0)).scaled(Vector3.ONE * k * s * h / 1.8), Vector3(0, .09, .03) * k * h / 1.8)
	weapon.basis = Basis.from_euler(Vector3(PI / 2, 0, 0)) * weapon.basis; weapon.position += weapon.basis * Vector3(0, .46, 0)   # 原点在剑身中段，移到握把
	hand.add_child(weapon)

func has(n: String) -> bool: return ap.has_animation(n)
func play(n: String, sp := 1.0, blend := .12, re := false) -> void:
	if beast: n = W.get(n, {"Idle": "Idle", "Death01": "Death", "Hit_Chest": "Idle_HitReact_Left", "Jog_Fwd": "Gallop", "Sprint": "Gallop", "Walk": "Walk"}.get(n, n))
	if not ap.has_animation(n):
		if beast:   # 名称带前缀时模糊匹配
			var f := ""
			for x in ap.get_animation_list():
				if x.ends_with(n) or x.contains(n): f = x; break
			if f == "": return
			n = f
			if n.contains("Idle") or n.contains("Gallop") or n.contains("Walk"): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR
		else: return
	if cur == n and not re and ap.is_playing(): ap.speed_scale = 1.0; return
	cur = n; ap.play(n, blend, sp)
	if re: ap.seek(0, true)

func par(k: String, v) -> void:
	for m in mats: m.set_shader_parameter(k, v)
var fk := 1.0   # 受击泛白的强度
func flash(c := Color.WHITE, t := .12, v := .85) -> void:
	v *= fk
	par("flash_col", c)
	create_tween().tween_method(func(x): par("flash", x), v, 0.0, t)
func dissolve(t := 1.1) -> Tween:
	var tw := create_tween(); tw.tween_method(func(x): par("dissolve", x), 0.0, 1.02, t); return tw
func appear(t := .7) -> void: create_tween().tween_method(func(x): par("dissolve", x), 1.0, 0.0, t)
func tip() -> Vector3: return weapon.global_transform * Vector3(0, 0, 0) if weapon else global_position + Vector3(0, h * .6, 0)
