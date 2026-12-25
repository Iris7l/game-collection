extends Node
func _ready() -> void:
	for f in ["UAL1", "UAL2"]:
		var d := GLTFDocument.new(); var s := GLTFState.new(); d.append_from_file("/home/user/dl/ual/%s.glb" % f, s); var n := d.generate_scene(s); add_child(n)
		var ap: AnimationPlayer = n.find_children("*", "AnimationPlayer", true, false)[0]; var o := []
		for a in ap.get_animation_list(): o.append("%s %.2f" % [a, ap.get_animation(a).length])
		print(f, " ", ", ".join(o)); var a := ap.get_animation(ap.get_animation_list()[3])
		for i in 4: print(a.track_get_path(i), a.track_get_type(i))
	get_tree().quit()
