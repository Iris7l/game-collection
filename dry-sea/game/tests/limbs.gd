extends Node
## 重伤的人把每种动作播完再等二十秒，肢体朝向不许继续变。先用旧做法（不撤叠加）对照
func _ready() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 3
	var bad := 0
	for old in [true, false]:
		for an in ["Death01", "Idle_Loop", "站甲", "站乙", "站丙", "走", "Walk_Loop", "Sword_Attack", "LayToIdle", "Interact", "Hit_Chest", "Sitting_Idle_Loop"]:
			var p := Person.make(20, r, "砍刀", "布")
			p.faction = "平民"
			p.sex = "男"
			for q in ["腹", "左臂", "右臂", "左腿"]: p.hp[q] = -5.0
			Look.roll(p, r)
			var l := Look.new()
			add_child(l)
			l.setup(p)
			l.play(an, 1.0, 0.0)
			var looped := l.ap.get_animation(an).loop_mode
			for i in 240:
				if old: l.posed.clear()
				l.tick(0.033, an == "Idle_Loop")
			var top := 0.0
			var q0 := {}
			for b in l.bones.values(): q0[b] = l.sk.get_bone_pose_rotation(b)
			for i in 600:
				if old: l.posed.clear()
				l.tick(0.033)
				for b in q0: top = maxf(top, q0[b].angle_to(l.sk.get_bone_pose_rotation(b)))
			print("旧" if old else "新", " ", an, " 最大偏转 %.2f 弧度" % top)
			if not old and top > (0.05 if looped == Animation.LOOP_NONE else (1.3 if an in ["走", "Walk_Loop"] else 0.15)): bad += 1   # 循环动作允许呼吸和摆腿
			l.free()
	print("结果 ", "全部通过" if bad == 0 else "有%d项失败" % bad)
	get_tree().quit()
