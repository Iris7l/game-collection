extends Node
func _ready() -> void:
	var w := World.new(); add_child(w); Region.build(w); Wilds.prepare(); Nav.start(w.get_world_3d()); await get_tree().physics_frame
	var lap := func(s: String, f: Callable): var t := Time.get_ticks_usec(); f.call(); print("图 ", s, " ", (Time.get_ticks_usec() - t) / 1000.0)
	var p: Vector3 = Region.places["叠礁寨"].pos; var c := Nav.tile(p); var o := Nav.origin(c); var near := Region.solids_near(Vector3(o.x + 40, 0, o.y + 40), 160.0); var g := [null]; var nm := [null]
	lap.call("九块草木", func(): for i in 9: Wilds.gen(c + Vector2i(i % 3 - 9, i / 3 - 9), near))
	lap.call("取几何", func(): g[0] = Nav.source(c, near)); lap.call("烘", func(): nm[0] = Nav.mesh_for(c); NavigationServer3D.bake_from_source_geometry_data(nm[0], g[0]))
	lap.call("放入", func(): Nav._put(c, nm[0])); lap.call("同步", func(): NavigationServer3D.map_force_update(Nav.map))
	NavigationServer3D.map_set_use_async_iterations(Nav.map, true)
	lap.call("放入异步", func(): Nav._put(c, nm[0])); for i in 3: var t := Time.get_ticks_usec(); await get_tree().physics_frame; print("图 帧 ", (Time.get_ticks_usec() - t) / 1000.0)
	lap.call("清中央", func(): for i in 256: NavigationServer3D.region_set_map(Nav.regions[Vector2i(i % 16, i / 16)], RID())); lap.call("同步", func(): NavigationServer3D.map_force_update(Nav.map)); lap.call("再同步", func(): Nav._put(c, nm[0]); NavigationServer3D.map_force_update(Nav.map))
	lap.call("挂回中央", func(): for i in 256: NavigationServer3D.region_set_map(Nav.regions[Vector2i(i % 16, i / 16)], Nav.map)); lap.call("同步", func(): NavigationServer3D.map_force_update(Nav.map))
	get_tree().quit()
