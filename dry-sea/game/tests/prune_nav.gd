extends Node
## 去掉与主区域不连通的孤岛（礁石顶、封死的夹缝），免得有人想走过去
func _ready() -> void:
	var w := World.new(); add_child(w); Region.build(w); Nav.start(w.get_world_3d()); await get_tree().physics_frame
	var res: Resource = load("res://data/nav.res"); var tiles: Array = res.get_meta("tiles"); var cut := 0; var kept := 0; var q := 0
	for m: NavigationMesh in tiles:
		var v := m.get_vertices(); var n := m.get_polygon_count(); var own := {}; var par := range(n); var polys := []
		var root := func(i: int) -> int:
			while par[i] != i: i = par[i]
			return i
		for i in n:
			var pl := m.get_polygon(i); polys.append(pl)
			for k in pl.size():
				var a := mini(pl[k], pl[(k + 1) % pl.size()]); var b := maxi(pl[k], pl[(k + 1) % pl.size()]); var e := Vector2i(a, b)
				if own.has(e): par[root.call(i)] = root.call(own[e])
				else: own[e] = i
		var ok := {}
		for i in n:
			var r: int = root.call(i)
			if ok.has(r): continue
			var c := Vector3.ZERO; for k in polys[r]: c += v[k]
			c /= polys[r].size(); ok[r] = Nav.reach(c, Region.SQUARE, 1.0) and Nav.reach(Region.SQUARE, c, 1.0); q += 1
		m.clear_polygons()
		for i in n:
			if ok[root.call(i)]: m.add_polygon(polys[i]); kept += 1
			else: cut += 1
	for i in tiles.size(): Nav._put(Vector2i(i % 16, i / 16), tiles[i])
	NavigationServer3D.map_force_update(Nav.map); var hubs := PackedVector3Array(); var links := []
	for i in 256: var o := Nav.origin(Vector2i(i % 16, i / 16)); hubs.append(Nav.snap(World.on_ground(Vector3(o.x + 40, 0, o.y + 40))))
	for i in 256:
		for d: Vector2i in [Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(-1, 1)]:
			var c := Vector2i(i % 16, i / 16) + d; if c.x < 0 or c.x > 15 or c.y > 15: continue
			var j := c.y * 16 + c.x; var L := Nav.length(Nav.path(hubs[i], hubs[j])); if L < 260.0: links.append([i, j, L])
	res.set_meta("hubs", hubs); res.set_meta("links", links); print("路口 256，路段 ", links.size())
	ResourceSaver.save(res, "res://data/nav.res", ResourceSaver.FLAG_COMPRESS); print("保留 ", kept, " 去掉 ", cut, " 查询 ", q); Nav.stop(); get_tree().quit()
