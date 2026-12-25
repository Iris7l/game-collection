extends Node
func _ready() -> void:
	Look.prepare(); var r := RandomNumberGenerator.new(); var p := Person.make(20, r, "砍刀"); Look.roll(p, r); var l := Look.new(); add_child(l); l.setup(p)
	for a in ["Punch_Jab", "Punch_Cross", "Melee_Hook", "Sword_Attack", "Sword_Regular_A", "Sword_Regular_B", "Sword_Regular_C", "Sword_Heavy_Combo", "Sword_Dash", "TreeChopping_Loop", "Shield_OneShot", "OverhandThrow", "Pistol_Shoot", "Zombie_Scratch"]:
		var L: float = l.anims.get_animation(a).length; var o := []; var last := Vector3.ZERO; var mx := 0.0; var at := 0.0; var bone: int = l.bones["hand_l" if a in ["Punch_Jab"] else "hand_r"]; var n := int(L * 30)
		for i in n + 1:
			l.ap.play(a, 0.0); l.ap.seek(i / 30.0, true); var g := l.sk.get_bone_global_pose(bone); var tip := g.origin + g.basis * l.hand.transform.basis.z * 0.5; var v := (tip - last).length() * 30.0 if i > 0 else 0.0; last = tip
			if v > mx and tip.z > 0.1: mx = v; at = i / 30.0
			o.append(snappedf(v, 1.0))
		print(a, " 长 ", snappedf(L, 0.01), " 命中 ", snappedf(at, 0.01), " 速 ", snappedf(mx, 0.1), " ", o if a in ["Sword_Heavy_Combo", "Sword_Regular_C"] else "")
	get_tree().quit()
