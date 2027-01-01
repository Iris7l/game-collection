class_name Nav
## 导航：整片区域按 80 米切块。平时读离线烘好的网格，建筑有变动时只在后台重算碰到的几块。
const T := 80.0
const N := 16
const PAD := 3.01
static var map: RID
static var regions := {}
static var pending := {}
static var busy := {}
static var version := 0

static func mesh_for(c: Vector2i) -> NavigationMesh:
	var nm := NavigationMesh.new(); nm.cell_size = 0.2; nm.cell_height = 0.2; nm.agent_radius = 0.4; nm.agent_height = 1.8; nm.agent_max_climb = 0.6; nm.agent_max_slope = 42.0; nm.region_min_size = 10.0; nm.region_merge_size = 30.0; nm.edge_max_error = 1.8; nm.edge_max_length = 0.0; nm.detail_sample_distance = 12.0; nm.border_size = 2.99
	var o := origin(c); nm.filter_baking_aabb = AABB(Vector3(o.x - nm.border_size, -40, o.y - nm.border_size), Vector3(T + 2 * nm.border_size, 120, T + 2 * nm.border_size)); return nm
static func origin(c: Vector2i) -> Vector2: return Vector2(c.x * T - 640.0, c.y * T - 640.0)
static func tile(p: Vector3) -> Vector2i: return Vector2i(clampi(floori((p.x + 640) / T), LO, HI), clampi(floori((p.z + 640) / T), LO, HI))
const LO := -41
const HI := 56
static func id(c: Vector2i) -> int: return (c.y - LO) * 98 + c.x - LO
static func ready(p: Vector3) -> bool: var c := tile(p); return regions.has(c) and (core or c.x < 0 or c.y < 0 or c.x >= N or c.y >= N)
static var used := {}   ## 块 -> 最近一次用到的秒数

## 收集一块的几何。solids 传入而不直接读静态量，后台线程才安全
static func source(c: Vector2i, solids: Array, wild := true) -> NavigationMeshSourceGeometryData3D:
	var g := NavigationMeshSourceGeometryData3D.new(); var o := origin(c); var f := PackedVector3Array(); var st := 2.0; var n := int(T / st) + 4; var x0 := o.x - 4.0; var z0 := o.y - 4.0
	for j in n:
		for i in n:
			var x := x0 + i * st; var z := z0 + j * st; var a := Vector3(x, World.height(x, z), z); var b := Vector3(x + st, World.height(x + st, z), z); var d := Vector3(x, World.height(x, z + st), z + st); var e := Vector3(x + st, World.height(x + st, z + st), z + st)
			if maxf(absf(x), absf(z)) > World.EDGE: continue
			f.append_array([a, b, d, b, e, d])
	var box := Rect2(x0, z0, T + 8, T + 8); var all := solids
	if wild and (c.x <= 0 or c.y <= 0 or c.x >= N - 1 or c.y >= N - 1):
		all = solids.duplicate()
		for j in 3: for i in 3: all.append_array(Wilds.gen(c + Vector2i(i - 9, j - 9), solids).solids)
	for s in all:
		var p: Vector3 = s[0]; var r: float = s[2] + s[3]
		if not box.grow(r).has_point(Vector2(p.x, p.z)): continue
		var bx: Vector3 = Vector3(cos(s[1]), 0, -sin(s[1])) * s[2]; var bz: Vector3 = Vector3(sin(s[1]), 0, cos(s[1])) * s[3]
		var q := [p - bx - bz, p + bx - bz, p + bx + bz, p - bx + bz]
		if s.size() > 5 or (s[2] > 20.0 and s[4] < 0.5):   # 可以走的面：桥板
			var up := Vector3(0, s[4], 0); f.append_array([q[0] + up, q[1] + up, q[3] + up, q[1] + up, q[2] + up, q[3] + up]); continue
		g.add_projected_obstruction(PackedVector3Array(q), p.y - 1.2, s[4] + 1.4, false)
	g.add_faces(f, Transform3D()); return g

static func bake(c: Vector2i, solids: Array) -> NavigationMesh:
	var nm := mesh_for(c); NavigationServer3D.bake_from_source_geometry_data(nm, source(c, solids)); return nm

static func start(world: World3D) -> void:
	map = world.navigation_map; NavigationServer3D.map_set_cell_size(map, 0.2); NavigationServer3D.map_set_cell_height(map, 0.2); NavigationServer3D.map_set_edge_connection_margin(map, 0.6); NavigationServer3D.map_set_use_async_iterations(map, true)
	regions.clear(); pending.clear(); busy.clear(); used.clear(); wet = -99.0; core = true
	var pack: Array = load("res://data/nav.res").get_meta("tiles")
	for i in pack.size(): _put(Vector2i(i % N, i / N), pack[i])
	_sync()
	var res: Resource = load("res://data/nav.res"); graph = Roads.new(); graph.cost.clear()
	if res.has_meta("hubs"):
		var h: PackedVector3Array = res.get_meta("hubs"); for i in h.size(): graph.add_point(i, h[i])
		graph.clear(); var w: Dictionary = bytes_to_var(FileAccess.get_file_as_bytes("res://data/roads.bin"))
		for i in w.id.size(): graph.add_point(w.id[i], w.at[i])
		for i in w.cost.size(): graph.connect_points(w.a[i], w.b[i]); graph.cost[Vector2i(w.a[i], w.b[i])] = w.cost[i]
## 等后台把地图算完再往下走，免得头几步查不到路。不能临时关掉后台计算，关过一次以后新载入的块就再也并不进来
static func _sync() -> void:
	var t := Time.get_ticks_msec()
	for k in 2:   # 第一遍可能是放块之前就开了头的，第二遍才算数
		var was := NavigationServer3D.map_get_iteration_id(map)
		nudge = not nudge; NavigationServer3D.map_set_edge_connection_margin(map, 0.601 if nudge else 0.6)
		while Time.get_ticks_msec() - t < 6000:
			NavigationServer3D.map_force_update(map)
			if NavigationServer3D.map_get_iteration_id(map) != was: break
			OS.delay_msec(4)
static func _put(c: Vector2i, nm: NavigationMesh) -> void:
	if not regions.has(c): regions[c] = NavigationServer3D.region_create(); NavigationServer3D.region_set_use_async_iterations(regions[c], false); NavigationServer3D.region_set_map(regions[c], map)
	NavigationServer3D.region_set_navigation_mesh(regions[c], nm); version += 1; touched = Time.get_ticks_msec()
static func stop() -> void:
	for c in busy: WorkerThreadPool.wait_for_task_completion(busy[c][0])
	busy.clear()
	for c in regions: NavigationServer3D.free_rid(regions[c])
	regions.clear()

## 一处建筑变动后调用
static func dirty(p: Vector3, r: float) -> void:
	for x in [-r, r]: for z in [-r, r]: pending[tile(p + Vector3(x, 0, z))] = true
## 后台正在重算时放进去的块，引擎有时会漏掉，接缝就一直断着。所以放完最后一块再催它重算一遍
static var touched := 0
static var poked := 0
static var nudge := false
static func settled() -> bool: return pending.is_empty() and busy.is_empty() and poked >= touched and Time.get_ticks_msec() - poked > 700
static func _poke() -> void:
	var t := Time.get_ticks_msec()
	if poked >= touched or t - touched < 350: return
	poked = t; nudge = not nudge; NavigationServer3D.map_set_edge_connection_margin(map, 0.601 if nudge else 0.6)
static func pump() -> void:
	_poke()
	for c in busy.keys():
		if WorkerThreadPool.is_task_completed(busy[c][0]): WorkerThreadPool.wait_for_task_completion(busy[c][0]); _put(c, busy[c][1][0]); busy.erase(c); break
	while pending and busy.size() < 3:
		var best: Vector2i; var bd := INF; var f := tile(G.root.focus()) if G.root else Vector2i.ZERO
		for c in pending: if not busy.has(c): var d: float = (c - f).length_squared(); if d < bd: bd = d; best = c
		if bd == INF: return
		pending.erase(best); busy[best] = _task(best)
static func _task(c: Vector2i) -> Array:
	var o := origin(c); var near := Region.solids_near(Vector3(o.x + 40, 0, o.y + 40), 160.0); var out := [null]
	return [WorkerThreadPool.add_task(func(): out[0] = bake(c, near)), out]
## 登记这一带要用到的块，没烘过的排队
static func want(p: Vector3, r: int) -> void:
	var m := tile(p); var t := Time.get_ticks_msec() * 0.001
	for j in range(-r, r + 1): for i in range(-r, r + 1):
		var c := m + Vector2i(i, j); if c.x < LO or c.y < LO or c.x > HI or c.y > HI: continue
		used[c] = t; if not regions.has(c) and not busy.has(c): pending[c] = true
static func trim() -> void:
	var t := Time.get_ticks_msec() * 0.001
	for c in used.keys():
		if t - used[c] < 60.0 or c.x >= 0 and c.x < N and c.y >= 0 and c.y < N: continue
		used.erase(c); pending.erase(c); if regions.has(c): NavigationServer3D.free_rid(regions[c]); regions.erase(c); version += 1
## 队伍远离中央时，把中央那 256 块从地图里摘下来，寻路和重算都轻得多
static var core := true
static func heart(on: bool) -> void:
	if on == core: return
	core = on
	for i in N * N: NavigationServer3D.region_set_map(regions[Vector2i(i % N, i / N)], map if on else RID())
	version += 1; touched = Time.get_ticks_msec()
## 换到新地方时当场烘好，读档和开局用
static func hurry(p: Vector3, r: int) -> void:
	want(p, r); var l := {}
	for c in pending.keys(): if (c - tile(p)).length() < r * 1.5 + 0.1: l[c] = _task(c); pending.erase(c)
	for c in l: WorkerThreadPool.wait_for_task_completion(l[c][0]); _put(c, l[c][1][0])
	if l: _sync()

static func snap(p: Vector3) -> Vector3:
	if not ready(p): return World.on_ground(p)
	var q := NavigationServer3D.region_get_closest_point(regions[tile(p)], p)
	return q if Vector2(q.x - p.x, q.z - p.z).length() < 8.0 and q != Vector3.ZERO else NavigationServer3D.map_get_closest_point(map, p)
static var qp: NavigationPathQueryParameters3D
static var qr := NavigationPathQueryResult3D.new()
static func path(a: Vector3, b: Vector3) -> PackedVector3Array:
	if qp == null: qp = NavigationPathQueryParameters3D.new(); qp.path_search_max_polygons = 0; qp.path_search_max_distance = 0.0
	qp.map = map; qp.start_position = a; qp.target_position = b; var near: Array[RID] = []; var straight := Vector2(a.x - b.x, a.z - b.z).length()
	if straight < 330.0:   # 只在附近几块里找，找不到再放开全图
		var lo := tile(Vector3(minf(a.x, b.x) - 30, 0, minf(a.z, b.z) - 30)); var hi := tile(Vector3(maxf(a.x, b.x) + 30, 0, maxf(a.z, b.z) + 30))
		for j in range(lo.y, hi.y + 1): for i in range(lo.x, hi.x + 1): if regions.has(Vector2i(i, j)): near.append(regions[Vector2i(i, j)])
		qp.included_regions = near; NavigationServer3D.query_path(qp, qr); var q := qr.path
		if not q.is_empty() and Vector2(q[-1].x - b.x, q[-1].z - b.z).length() < 2.0: return q
	near = []; qp.included_regions = near; NavigationServer3D.query_path(qp, qr); return qr.path
static func reach(a: Vector3, b: Vector3, tol := 1.6) -> bool:
	var q := path(a, b); return not q.is_empty() and Vector2(q[-1].x - b.x, q[-1].z - b.z).length() < tol
## 脚下高度：桥面高于地面时取桥面
static func floor_y(p: Vector3) -> float:
	var y := World.height(p.x, p.z)
	if absf(p.x - 157) < 34 and absf(p.z - 132) < 34 and p.y > -4.0:
		var q := Vector2(p.x - 157, p.z - 132).rotated(deg_to_rad(96)); if absf(q.x) < 29.9 and absf(q.y) < 1.9: return maxf(y, 0.05)
	return y

static func length(p: PackedVector3Array) -> float:
	var s := 0.0
	for i in range(1, p.size()): s += p[i].distance_to(p[i - 1])
	return s
## 上层路网：每块一个路口，路段长度是离线量好的实际步行距离
class Roads extends AStar3D:
	var cost := {}
	func _compute_cost(a: int, b: int) -> float: return cost.get(Vector2i(mini(a, b), maxi(a, b)), 400.0)
	func _estimate_cost(a: int, b: int) -> float: return get_point_position(a).distance_to(get_point_position(b))
static var graph: Roads
static func hub(p: Vector3) -> int: var i := id(tile(p)); return i if graph.has_point(i) else graph.get_closest_point(p)
## 远路先定经过哪些路口，走到跟前再求细路。返回途经点，最后一个是终点
static func route(a: Vector3, b: Vector3) -> Array[Vector3]:
	var o: Array[Vector3] = []
	if Vector2(a.x - b.x, a.z - b.z).length() > 150.0:
		var ids := graph.get_id_path(hub(b), hub(a)); ids.reverse()
		for i in range(1, ids.size() - 1): o.append(graph.get_point_position(ids[i]))
	o.append(b); return o
## 回潮时低处路口不好走
static var wet := -99.0
static func flood(y: float) -> void:
	if absf(y - wet) < 0.3: return
	wet = y
	for i in graph.get_point_ids(): graph.set_point_weight_scale(i, 5.0 if graph.get_point_position(i).y < y - 0.4 else 1.0)
