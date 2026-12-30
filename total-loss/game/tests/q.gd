extends Node
func _ready():
	var a := OS.get_cmdline_user_args(); print("q ", a)
	if "rig" in a: var g := Rig.new(); add_child(g); g.setup("dent", "stock")
	if "ink" in a:
		var c := Camera3D.new(); add_child(c); var q := MeshInstance3D.new(); q.mesh = QuadMesh.new(); var im := ShaderMaterial.new(); im.shader = load("res://shaders/ink.gdshader"); q.material_override = im; c.add_child(q); q.position.z = -1
	if "snd" in a: var s := Snd.new(); add_child(s); s.music("title")
	if "dio" in a: add_child(Diorama.new())
	if "sub" in a:
		var v := SubViewport.new(); v.own_world_3d = true; add_child(v); v.add_child(Camera3D.new())
	if "ui" in a: add_child(Kit.Btn.new("hello", 200, 50, 20))
	if "st" in a: var s2 := Stage.new(); add_child(s2)
	if "st2" in a: var s3 := Stage.new(); add_child(s3); remove_child(s3); s3.free()
	if "main" in a: add_child(load("res://main.tscn").instantiate())
	if "scr" in a: var m := ShaderMaterial.new(); m.shader = load("res://shaders/screen.gdshader"); var o := ColorRect.new(); o.size = Vector2(800, 500); o.material = m; add_child(o)
	await get_tree().create_timer(1.5).timeout; get_tree().quit()
