extends Node
func _ready() -> void:
	var w := World.new(); add_child(w); Region.build(w); Nav.start(w.get_world_3d()); await get_tree().physics_frame
	for t in range(-34, 35, 4):
		var d := Vector2(t, 0).rotated(-deg_to_rad(96)); var p := Vector3(157 + d.x, 0.05, 132 + d.y); var q := Nav.snap(p); print(t, " ", p.round(), " -> ", q.snapped(Vector3.ONE * 0.1), " 到桥北 ", Nav.reach(q, Vector3(154, 0, 104)))
	for l in ["招工处", "疤头的屋子", "底舱旅店"]:
		var e: Dictionary = Region.placed.filter(func(x): return x.label == l)[0]; var door: Vector3 = e.doors[0]; var out: Vector3 = door + (door - e.pos).normalized() * 3.0
		print(l, " 门 ", door.round(), " 外 ", Nav.reach(Region.SQUARE, World.on_ground(out)), " ", Nav.snap(World.on_ground(out)).round(), " 内 ", Nav.reach(World.on_ground(out), World.on_ground(e.pos)), " 高差 ", World.height(out.x, out.z) - e.pos.y)
	Nav.stop(); get_tree().quit()
