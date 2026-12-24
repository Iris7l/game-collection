class_name Actor extends Node3D
## 所有人物共用：KayKit 骨骼 + 动作，外加端东西的手臂姿势。

static var _lib: AnimationLibrary
var anim: AnimationPlayer
var skel: Skeleton3D
var carry := 0.0            # 0..1 双手端起的程度
var carry_to := 0.0
var cur := ""
var hold: Node3D            # 手里的东西挂在这里
var kind := ""
var speed_scale := 1.0

class CarryPose extends SkeletonModifier3D:
	var who: Actor
	func _process_modification() -> void:
		if who == null or who.carry < 0.01: return
		var sk := get_skeleton()
		_aim(sk, "upperarm.l", Vector3(0.22, -0.42, 0.88)); _aim(sk, "upperarm.r", Vector3(-0.22, -0.42, 0.88))
		_aim(sk, "lowerarm.l", Vector3(-0.28, 0.30, 0.91)); _aim(sk, "lowerarm.r", Vector3(0.28, 0.30, 0.91))
	func _aim(sk: Skeleton3D, bone: String, dir: Vector3) -> void:
		var b := sk.find_bone(bone)
		if b < 0: b = sk.find_bone(bone.replace(".", "_"))
		if b < 0: return
		var g := sk.get_bone_global_pose(b)
		var y := g.basis.y.normalized()
		var q := Quaternion(y, dir.normalized())
		var nb := Basis(Quaternion.IDENTITY.slerp(q, who.carry)) * g.basis
		sk.set_bone_global_pose(b, Transform3D(nb, g.origin))

func setup(id: String) -> Actor:
	kind = id
	var m: Node3D = load("res://assets/models/ch_%s.glb" % id).instantiate()
	add_child(m)
	skel = _find(m, "Skeleton3D")
	for c in m.find_children("*", "MeshInstance3D", true, false):
		if not String(c.name).begins_with("Mesh"): c.queue_free()
	if _lib == null:
		var src: Node = load("res://assets/models/ch_chef.glb").instantiate()
		var ap: AnimationPlayer = _find(src, "AnimationPlayer")
		_lib = AnimationLibrary.new()
		for n in ap.get_animation_list():
			var a: Animation = ap.get_animation(n).duplicate()
			var key := String(n).split("_Rig")[0].split(".")[0]
			if key in ["Idle", "Walking_A", "Running_A", "Sit_Chair_Idle", "Spellcasting", "Unarmed_Idle", "Cheer"]: a.loop_mode = Animation.LOOP_LINEAR
			if not _lib.has_animation(key): _lib.add_animation(key, a)
		src.free()
	var old = _find(m, "AnimationPlayer")
	if old: old.free()
	anim = AnimationPlayer.new(); m.add_child(anim); anim.root_node = NodePath("..")
	anim.add_animation_library("", _lib)
	anim.playback_default_blend_time = 0.16
	var cp := CarryPose.new(); cp.who = self; skel.add_child(cp)
	hold = Node3D.new(); add_child(hold); hold.position = Vector3(0, 1.12, 0.86)
	play("Idle"); anim.seek(randf() * 1.0)
	return self

static func _find(n: Node, cls: String) -> Node:
	if n.is_class(cls): return n
	for c in n.get_children():
		var r := _find(c, cls)
		if r: return r
	return null

func play(a: String, sp := 1.0) -> void:
	if cur != a and anim.has_animation(a):
		cur = a; anim.play(a)
	anim.speed_scale = sp

func once(a: String, sp := 1.0) -> void:
	cur = ""; anim.stop(); anim.play(a, 0.08); anim.speed_scale = sp

func face(dir: Vector3, dt: float, k := 14.0) -> void:
	if dir.length_squared() < 0.0001: return
	rotation.y = lerp_angle(rotation.y, atan2(dir.x, dir.z), 1.0 - exp(-k * dt))

func _process(dt: float) -> void:
	carry = move_toward(carry, carry_to, dt * 7.0)
