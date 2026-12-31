extends Node
## 把动作库里架着胳膊、岔着腿的站姿和走姿改松：收腿、垂手、松开拳头，再做两种重心偏在一条腿上的站法。结果并进 data/anims.res
var sk: Skeleton3D
var ap := AnimationPlayer.new()
func gp(b: String) -> Transform3D: return sk.get_bone_global_pose(sk.find_bone(b))
func turn(b: String, q: Basis) -> void:   # 在骨架空间里把一根骨头转过去
	var i := sk.find_bone(b); var pr := sk.get_bone_global_pose(sk.get_bone_parent(i)).basis.orthonormalized()
	sk.set_bone_pose_rotation(i, (pr.inverse() * q * sk.get_bone_global_pose(i).basis.orthonormalized()).orthonormalized().get_rotation_quaternion())
func aim(b: String, from: Vector3, to: Vector3) -> void: turn(b, Basis(Quaternion(from.normalized(), to.normalized())))
func leg(s: String, foot: Vector3, out: float) -> void:   # 两节腿的反解，膝盖朝前
	var h := gp("thigh_" + s).origin; var k := gp("calf_" + s).origin; var f := gp("foot_" + s).origin; var a := h.distance_to(k); var b := k.distance_to(f)
	var d := foot - h; var l := minf(d.length(), (a + b) * 0.9985); d = d.normalized(); var ca := clampf((a * a + l * l - b * b) / (2.0 * a * l), -1.0, 1.0); var fw := Vector3(out * 0.6, 0, 1); fw = (fw - d * fw.dot(d)).normalized()
	aim("thigh_" + s, k - h, d * ca + fw * sqrt(1.0 - ca * ca)); k = gp("calf_" + s).origin; aim("calf_" + s, gp("foot_" + s).origin - k, foot - k)
	var i := sk.find_bone("foot_" + s); turn("foot_" + s, Basis(Vector3.UP, out) * sk.get_bone_global_rest(i).basis.orthonormalized() * gp("foot_" + s).basis.orthonormalized().inverse())
func ease_arms(inward: float, open: float) -> void:
	for s in ["l", "r"]:
		var sg := 1.0 if s == "l" else -1.0; turn("upperarm_" + s, Basis(Vector3.BACK, -sg * inward)); turn("lowerarm_" + s, Basis(Vector3.BACK, sg * inward * 0.35))
		for f in ["index", "middle", "ring", "pinky", "thumb"]:
			for n in 3: var i := sk.find_bone("%s_0%d_%s" % [f, n + 1, s]); sk.set_bone_pose_rotation(i, sk.get_bone_pose_rotation(i).slerp(sk.get_bone_rest(i).basis.get_rotation_quaternion(), open * (0.8 if f == "thumb" else 1.0)))
func make(src: String, nm: String, fn: Callable) -> void:
	var o: Animation = ap.get_animation(src); var a := Animation.new(); a.length = o.length; a.loop_mode = Animation.LOOP_LINEAR; var tr := {}
	for i in sk.get_bone_count():
		var t := a.add_track(Animation.TYPE_ROTATION_3D); a.track_set_path(t, NodePath("Skeleton3D:" + sk.get_bone_name(i))); tr[i] = t
	var pt := a.add_track(Animation.TYPE_POSITION_3D); a.track_set_path(pt, NodePath("Skeleton3D:pelvis")); var pel := sk.find_bone("pelvis"); var n := int(ceil(o.length * 24.0))
	for q in n + 1:
		var t := o.length * q / n; sk.reset_bone_poses(); ap.play(src); ap.seek(minf(t, o.length - 0.001) if q < n else 0.0, true); fn.call(t / o.length)
		for i in tr: a.rotation_track_insert_key(tr[i], t, sk.get_bone_pose_rotation(i))
		a.position_track_insert_key(pt, t, sk.get_bone_pose_position(pel))
	a.optimize(0.01, 0.01, 3); a.compress(); var L := ap.get_animation_library("")
	if L.has_animation(nm): L.remove_animation(nm)
	L.add_animation(nm, a); print(nm, " ", snappedf(a.length, 0.01))
func shift(dx: float, dy: float, tilt: float) -> void:
	var i := sk.find_bone("pelvis"); var pr := sk.get_bone_global_pose(sk.get_bone_parent(i)); sk.set_bone_pose_position(i, sk.get_bone_pose_position(i) + pr.basis.inverse() * Vector3(dx, dy, 0)); turn("pelvis", Basis(Vector3.BACK, tilt)); turn("spine_02", Basis(Vector3.BACK, -tilt * 1.2)); turn("spine_03", Basis(Vector3.BACK, -tilt * 0.6)); turn("Head", Basis(Vector3.BACK, tilt * 0.7))   # 只动每套动作都带的骨头，换动作时才不会留下残余
func _ready() -> void:
	var m: Node = load("res://models/people_m.glb").instantiate(); add_child(m); sk = m.find_children("*", "Skeleton3D", true, false)[0]; var L: AnimationLibrary = load("res://data/anims.res"); sk.get_parent().add_child(ap); ap.root_node = NodePath(".."); ap.add_animation_library("", L)
	for a in []:
		var has := []
		for i in L.get_animation(a).get_track_count(): has.append(str(L.get_animation(a).track_get_path(i)).get_slice(":", 1))
		var miss := ["spine_01", "spine_02", "spine_03", "neck_01", "Head"].filter(func(b): return not b in has)
		if miss: print("缺 ", a, miss)
	ap.callback_mode_process = AnimationPlayer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	var hip := absf(sk.get_bone_global_rest(sk.find_bone("thigh_l")).origin.x); var fy := sk.get_bone_global_rest(sk.find_bone("foot_l")).origin
	ap.play("Idle_Loop"); ap.seek(0.0, true); print("原站姿 脚距 ", gp("foot_l").origin.x - gp("foot_r").origin.x, " 髋宽 ", hip * 2, " 手离身 ", gp("hand_l").origin.x)
	make("Idle_Loop", "站甲", func(_t): leg("l", Vector3(hip * 1.15, fy.y, fy.z + 0.03), 0.20); leg("r", Vector3(-hip * 1.15, fy.y, fy.z - 0.03), -0.24); ease_arms(0.24, 0.62))
	make("Idle_Loop", "站乙", func(_t): shift(0.045, -0.012, -0.075); leg("l", Vector3(hip * 0.95, fy.y, fy.z), 0.16); leg("r", Vector3(-hip * 1.45, fy.y, fy.z + 0.09), -0.42); ease_arms(0.25, 0.66))
	make("Idle_Loop", "站丙", func(_t): shift(-0.045, -0.012, 0.075); leg("r", Vector3(-hip * 0.95, fy.y, fy.z), -0.16); leg("l", Vector3(hip * 1.45, fy.y, fy.z + 0.09), 0.42); ease_arms(0.25, 0.66))
	make("Walk_Loop", "走", func(_t):
		for s in ["l", "r"]:
			var sg := 1.0 if s == "l" else -1.0; turn("thigh_" + s, Basis(Vector3.BACK, -sg * 0.05)); turn("foot_" + s, Basis(Vector3.BACK, sg * 0.05))
		ease_arms(0.20, 0.60))
	ap.play("站甲"); ap.seek(0.5, true); print("新站姿 脚距 ", gp("foot_l").origin.x - gp("foot_r").origin.x, " 手离身 ", gp("hand_l").origin.x)
	print("存 ", ResourceSaver.save(L, "res://data/anims.res", ResourceSaver.FLAG_COMPRESS)); get_tree().quit()
