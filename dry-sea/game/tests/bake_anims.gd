extends Node
## 从中间文件里取出动作，去掉与骨长有关的位移，只留骨盆起伏，压成 data/anims.res
const HALF := []
func _ready() -> void:
	var d := GLTFDocument.new(); var s := GLTFState.new(); d.append_from_file(OS.get_cmdline_user_args()[0], s); var n := d.generate_scene(s); add_child(n)
	var ap: AnimationPlayer = n.find_children("*", "AnimationPlayer", true, false)[0]; var sk: Skeleton3D = n.find_children("*", "Skeleton3D", true, false)[0]; var lib := AnimationLibrary.new(); var k := 0.0
	var m: Node = load("res://models/people_m.glb").instantiate(); var ms: Skeleton3D = m.find_children("*", "Skeleton3D", true, false)[0]
	for b in ["pelvis", "thigh_l", "hand_r", "upperarm_l"]: var i := ms.find_bone(b); var j := sk.find_bone(b); print(b, " 静止朝向差 ", snappedf(rad_to_deg(ms.get_bone_global_rest(i).basis.get_rotation_quaternion().angle_to(sk.get_bone_global_rest(j).basis.get_rotation_quaternion())), 0.1), " ", ms.get_bone_global_rest(i).origin, sk.get_bone_global_rest(j).origin)
	k = ms.get_bone_global_rest(ms.find_bone("pelvis")).origin.y / sk.get_bone_global_rest(sk.find_bone("pelvis")).origin.y
	for a in ap.get_animation_list():
		if a.ends_with(".001") or a == "RESET" or a.contains("Swim_Idle") or a.contains("Pistol") and not a.contains("Idle") and not a.contains("Aim_N") and not a.contains("Shoot") and not a.contains("Reload"): continue
		var o: Animation = ap.get_animation(a).duplicate(true)
		for t in range(o.get_track_count() - 1, -1, -1):
			var b := str(o.track_get_path(t)).get_slice(":", 1); var ty := o.track_get_type(t)
			if ty == Animation.TYPE_SCALE_3D or (ty == Animation.TYPE_POSITION_3D and b != "pelvis"): o.remove_track(t); continue
			o.track_set_path(t, NodePath("Skeleton3D:" + b))
			if ty == Animation.TYPE_POSITION_3D: for q in o.track_get_key_count(t): o.track_set_key_value(t, q, o.track_get_key_value(t, q) * k)
		o.loop_mode = Animation.LOOP_LINEAR if a.contains("_Loop") or a in ["Sword_Idle", "Fixing_Kneeling", "Farm_Harvest"] else Animation.LOOP_NONE; o.optimize(0.01, 0.01, 3); o.compress(); lib.add_animation(a, o)
	print("动作 ", lib.get_animation_list().size(), " 缩放 ", k, " ", ResourceSaver.save(lib, "res://data/anims.res", ResourceSaver.FLAG_COMPRESS)); print(FileAccess.get_file_as_bytes("res://data/anims.res").size() / 1024, " KB"); get_tree().quit()
