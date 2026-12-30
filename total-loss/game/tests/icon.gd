extends Node
func _ready():
	var g := Main.new(); g.name = "x"; var c := g._portrait(1600, 1600); c.position = Vector2.ZERO; c.rotation = 0; add_child(c); g._show_who("dent"); g.spk.get_node("cam").fov = 18
	for i in 6: await get_tree().process_frame
	g.spk_rig.pose("idle", 0, 0, -PI / 2 + .3, .01, "none", false)
	for i in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("/tmp/icon0.png"); get_tree().quit()
