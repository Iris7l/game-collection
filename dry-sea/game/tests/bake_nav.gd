extends Node
## 离线烘整片区域的导航，写入 data/nav.res，并抽查一千组起终点
func _ready() -> void:
	var w := World.new(); add_child(w); Region.build(w); var t := Time.get_ticks_msec(); var out := []; out.resize(256); Wilds.prepare(); var near := []; for i in 256: near.append(Region.solids_near(Vector3((i % 16) * 80 - 600, 0, (i / 16) * 80 - 600), 160.0))
	var g := WorkerThreadPool.add_group_task(func(i): out[i] = Nav.bake(Vector2i(i % 16, i / 16), near[i]), 256); WorkerThreadPool.wait_for_group_task_completion(g)
	var r := Resource.new(); r.set_meta("tiles", out); ResourceSaver.save(r, "res://data/nav.res", ResourceSaver.FLAG_COMPRESS); var n := 0; for m in out: n += m.get_polygon_count()
	print("烘焙 ", Time.get_ticks_msec() - t, " 毫秒，多边形 ", n, "，", FileAccess.get_file_as_bytes("res://data/nav.res").size() / 1024, " KB"); get_tree().quit()
