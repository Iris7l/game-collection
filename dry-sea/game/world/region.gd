class_name Region
## 第一块区域的摆放：横舟城、拆船帮营地、灯塔废墟、野外。所有位置集中在这里，导航和 AI 也从这里取。
const SHIP_BOW := Vector3(-255, 0, -120)
const SHIP_STERN := Vector3(45, 0, -60)
const CAMP := Vector3(410, 0, -350)
const RUIN := Vector3(320, 0, 350)
const SQUARE := Vector3(-85, 0, -20)
## [件名, x, z, 朝向（度，0 为正面朝南）, 显示名]
const TOWN := [
	["旅店", -55.3, -26.7, -80, "底舱旅店"], ["医馆", -61.9, -0.3, -140, "白布医馆"], ["铁匠", -89.6, 8.9, 180, "老锚铁铺"], ["牢房", -120.6, -4.3, 78, "盐政司牢房"], ["招工处", -115.4, -25.4, 62, "招工处"], ["官署", -127.9, -43.9, 40, "盐政司官署"],
	["杂货", -39.5, -0.3, -170, "半截桅杂货"], ["营房", -137.1, 11.6, 100, "盐政司营房"], ["民居0", -106.8, 18.2, 170, ""], ["民居1", -76.4, 22.1, 185, ""], ["民居2", -55.3, 22.1, 200, ""], ["民居3", -19.7, -1.6, -95, ""], ["民居1", -19.7, -18.8, -80, ""], ["民居0", -34.2, -32.0, -20, ""], ["民居2", -97.5, 30.0, 5, ""], ["民居3", -71.1, 34.0, 0, ""], ["民居0", -38.1, 28.7, 190, ""],
	["摊位0", -93.6, -20.1, 90, ""], ["摊位1", -88.3, -26.7, 30, ""], ["摊位2", -81.0, -27.4, -20, ""], ["摊位0", -75.8, -18.8, -90, ""], ["摊位1", -92.3, -12.9, 120, ""], ["水塔", -102.8, -41.2, 0, "水塔"], ["起重架", -75.1, -43.9, 160, ""], ["瞭望塔", -151.7, 3.6, 0, ""], ["瞭望塔", -57.9, 41.9, 0, ""],
	["货堆", -69.8, -32.0, 20, ""], ["桶堆", -100.2, -29.4, 0, ""], ["货堆", -48.7, -8.2, 60, ""], ["桶堆", -84.3, 1.0, 0, ""], ["废铁堆", -98.9, 6.3, 0, ""], ["废铁堆", -23.6, -36.0, 40, ""], ["晾架", -65.9, 15.5, 20, ""], ["晾架", -112.1, 28.7, 80, ""], ["晾架", -28.9, 12.9, -40, ""], ["雪橇", -69.8, -10.9, 35, ""], ["雪橇", -24.9, 20.8, 70, ""], ["营火", -85.0, -18.1, 0, ""], ["货堆", -125.3, -24.1, 80, ""], ["桶堆", -13.1, 10.2, 0, ""], ["废铁堆", -48.7, -45.2, 0, ""], ["货堆", -121.3, 20.8, 0, ""],
	["灯柱", -75.1, -8.2, 30, ""], ["灯柱", -97.5, -6.9, 140, ""], ["灯柱", -100.2, -25.4, 200, ""], ["灯柱", -69.8, -22.8, 0, ""], ["灯柱", -47.4, 12.9, 60, ""], ["灯柱", -28.9, 24.8, 0, ""], ["灯柱", -85.7, 18.2, 0, ""], ["灯柱", -125.3, 6.3, 0, ""], ["灯柱", -11.7, 22.1, 0, ""],
	["民居1", -128, 14, 150, ""], ["民居2", -46, -49, -60, ""], ["民居3", -137, -8, 95, ""], ["民居0", -60, 31, 200, ""], ["民居2", -100, 30, 178, ""], ["民居1", -33, 0, -90, ""], ["民居3", -22, 27, 170, ""], ["民居0", -118, 29, 190, ""], ["摊位2", -104, -38, 150, ""], ["摊位0", -66, -38, -60, ""], ["桶堆", -55, 6, 0, ""], ["货堆", -112, 6, 30, ""], ["晾架", -88, 20, 90, ""], ["民居1", 0, -20, -100, ""], ["民居2", -5, -40, -70, ""]]
const WALL := [Vector2(22, -44), Vector2(22, -10), Vector2(20, 22), Vector2(8, 46), Vector2(-40, 50), Vector2(-90, 50), Vector2(-134, 44), Vector2(-160, 18), Vector2(-166, -30), Vector2(-168, -76)]
const GATES := [Vector3(17, 0, 34), Vector3(-112, 0, 47)]
const OUT := [["桥", 157, 132, 96, "裂谷桥"], ["灯塔", 320, 350, 0, "哑灯塔"], ["残屋", 296, 332, 30, ""], ["残屋", 344, 372, 200, ""], ["残屋", 300, 376, 120, ""], ["营火", 312, 338, 0, ""],
	["废铁堆", 385, -330, 0, ""], ["废铁堆", 432, -322, 90, ""], ["废铁堆", 444, -362, 30, ""], ["废铁堆", 380, -372, 60, ""], ["帐篷", 392, -346, 60, ""], ["帐篷", 396, -362, 100, ""], ["帐篷", 424, -376, 180, ""], ["帐篷", 438, -340, -60, ""], ["民居2", 412, -384, 0, "疤头的屋子"], ["牢笼", 398, -384, 20, "拆船帮的笼子"], ["牢笼", 394, -379, 35, "拆船帮的笼子"], ["营火", 412, -350, 0, ""], ["起重架", 428, -396, 30, ""], ["瞭望塔", 372, -318, 0, ""], ["瞭望塔", 452, -310, 0, ""], ["货堆", 402, -372, 0, ""], ["桶堆", 420, -334, 0, ""], ["晾架", 400, -326, 40, ""], ["雪橇", 388, -316, 60, ""]]
const WELLS := [["东井", 112, -22, 15], ["中井", 262, -66, 60], ["旱井", 322, -196, -30]]
const HULL := [[Vector2(-255, -120), Vector2(-196, -108), 16.0], [Vector2(-60, -82), Vector2(45, -60), 16.0]]
const NODES := [["废铁堆", 60, 78], ["废铁堆", -240, 30], ["废铁堆", 88, -88], ["废铁堆", -300, -190], ["废铁堆", 205, 20], ["废铁堆", 340, 60], ["废铁堆", -90, 190], ["废铁堆", 214, -300], ["废铁堆", 470, 180], ["废铁堆", -420, -60], ["废铁堆", 276, 312],
	["海蓬子丛", 96, 40], ["海蓬子丛", 104, 47], ["海蓬子丛", -30, 120], ["海蓬子丛", 246, -20], ["海蓬子丛", 254, -14], ["海蓬子丛", 330, 150], ["海蓬子丛", 345, 188], ["海蓬子丛", 312, 196], ["海蓬子丛", -220, 160], ["海蓬子丛", 180, -190], ["海蓬子丛", -330, 60], ["海蓬子丛", 300, 280], ["海蓬子丛", 470, -60], ["海蓬子丛", -160, 260]]
static var kit := {}
static var scenes := {}
static var placed: Array[Dictionary] = []    ## {kit, label, pos, rot, node, roof, boxes, spots, doors}
static var cells := {}                       ## 障碍按 80 米一格存：[中心, 朝向, 半宽, 半深, 顶高]
static var by := {}                          ## 名称或件名 -> 摆放项
static var places := {}                      ## 城镇与地点：名字 -> {name, pos, r, fac}
static var roads := {}
static var stacks := []                      ## 野外的大石柱，渲染时按块批量画
static var far_t := 0.0
const BIG := {"残船甲": 1100.0, "残船乙": 2400.0, "残船丙": 3800.0, "观潮塔": 3000.0, "礁塔": 1600.0, "龙门吊": 2400.0, "油罐": 1600.0, "肋拱": 1500.0, "沉灯堂": 1100.0, "肋门": 1000.0, "断桅": 1000.0, "瞭望塔": 900.0, "水塔": 900.0, "起重架": 900.0, "灯塔": 2600.0, "大钟": 800.0, "巨锚": 700.0, "桥": 900.0}

static func add_solid(q: Array) -> void: cells.get_or_add(Vector2i(floori(q[0].x / 80.0), floori(q[0].z / 80.0)), []).append(q)
static func drop_solid(q: Array) -> void:
	var c := Vector2i(floori(q[0].x / 80.0), floori(q[0].z / 80.0)); if cells.has(c): cells[c].erase(q)
static func solids_near(p: Vector3, r: float) -> Array:
	var o := []
	for i in range(floori((p.x - r) / 80.0), floori((p.x + r) / 80.0) + 1): for j in range(floori((p.z - r) / 80.0), floori((p.z + r) / 80.0) + 1): o.append_array(cells.get(Vector2i(i, j), []))
	return o
static func found(k: String) -> Array: return by.get(k, [])
static func place_at(p: Vector3, m := 25.0) -> Dictionary:
	for n in places: if Vector2(places[n].pos.x - p.x, places[n].pos.z - p.z).length() < places[n].r + m: return places[n]
	return {}
static func nearest(p: Vector3, f: Callable) -> Dictionary:
	var o := {}; var bd := INF
	for n in places:
		var d: float = Vector2(places[n].pos.x - p.x, places[n].pos.z - p.z).length()
		if d < bd and f.call(places[n]): bd = d; o = places[n]
	return o

static func piece(file: String, n: String) -> Node3D:
	open(file)
	var src: Node = scenes[file].find_child(n, true, false)
	if src == null: return null
	var d: Node3D = src.duplicate(); Mats.apply(d); d.transform = Transform3D(); return d

static func place(w: Node3D, k: String, x: float, z: float, deg: float, label := "", y := INF, now := false) -> Dictionary:
	if kit.is_empty(): kit = JSON.parse_string(FileAccess.get_file_as_string("res://data/town_kit.json")); kit.merge(JSON.parse_string(FileAccess.get_file_as_string("res://data/world_kit.json")))
	var o := Node3D.new(); o.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(deg)), Vector3(x, World.height(x, z) if y == INF else y, z)); w.add_child(o); var X := o.transform
	var e := {"kit": k, "label": label, "pos": X.origin, "rot": deg_to_rad(deg), "node": o, "roof": null, "spots": [], "doors": [], "size": kit[k].size, "on": false, "see": BIG.get(k, 700.0 if kit[k].size[0] > 0.0 or k in ["围墙", "城门", "石墙", "石门", "礁墙", "礁门", "木栅"] else 260.0)}
	for s in kit[k].spots: e.spots.append({"type": s[0], "pos": X * Vector3(s[1], s[3] if s[0] in ["lamp", "smoke", "fire"] else 0.05, -s[2]), "rot": e.rot + (0.0 if s[0] in ["lamp", "smoke", "fire"] else s[3]), "user": null})
	for d in kit[k].doors: e.doors.append(X * Vector3(d[0], 0, -d[1]))
	e.solids = []
	for q in kit[k].boxes: e.solids.append([X * Vector3(q[0], q[2], -q[1]), e.rot + q[6], q[3] * 0.5, q[4] * 0.5, q[5]])
	for q in e.solids: add_solid(q)
	placed.append(e); by.get_or_add(k, []).append(e); if label != "" and label != k: by.get_or_add(label, []).append(e)
	if now: wake(e)
	return e
static func forget(e: Dictionary) -> void:
	placed.erase(e); by[e.kit].erase(e); if e.label != "" and e.label != e.kit: by[e.label].erase(e)

## 走近了才生成模型，走远了收掉
static func wake(e: Dictionary) -> void:
	if e.on: return
	e.on = true; var o: Node3D = e.node; var k: String = e.kit
	var file := "town" if not scenes.has("world") or not has_piece("world", k) else "world"
	var b := piece(file, k); if b: o.add_child(b)
	var r := piece(file, k + "_roof"); if r: o.add_child(r); e.roof = r
static func sleep(e: Dictionary) -> void:
	e.on = false; e.roof = null
	for c in e.node.get_children(): c.queue_free()
static func has_piece(file: String, n: String) -> bool: return names.has(file + n)
static var names := {}
static func open(file: String) -> void:
	if scenes.has(file): return
	scenes[file] = load("res://models/%s.glb" % file).instantiate()
	for c in scenes[file].find_children("*", "", true, false): names[file + c.name] = true
static func stream(c: Vector3, wide: float, all := false) -> void:
	var made := 0
	for e in placed:
		var d := Vector2(e.pos.x - c.x, e.pos.z - c.z).length(); var see: float = e.see + wide
		if not e.on and d < see and (made < 6 or all): wake(e); made += 1; if G.root and G.root.get("fx"): G.root.add_lights(e)
		elif e.on and d > see * 1.25 + 40.0: sleep(e); G.root.drop_lights(e)

static func build(w: World) -> void:
	placed.clear(); cells.clear(); by.clear(); places.clear(); stacks.clear(); open("town"); open("world")
	var s: Node3D = load("res://models/ship.glb").instantiate(); Mats.apply(s); w.add_child(s)
	var dir := (SHIP_STERN - SHIP_BOW).normalized()
	s.basis = Basis(dir, Vector3.UP, dir.cross(Vector3.UP)) * Basis(Vector3.RIGHT, 0.075) * Basis(Vector3.BACK, -0.035)
	s.position = Vector3(SHIP_BOW.x, 1.0, SHIP_BOW.z)
	for t in TOWN: place(w, t[0], t[1], t[2], t[3], t[4])
	for t in NODES: place(w, t[0], t[1], t[2], t[1] * 7.0)
	for t in OUT: place(w, t[0], t[1], t[2], t[3], t[4], -0.25 if t[0] == "桥" else INF)
	for t in WELLS:
		place(w, "卤井", t[1], t[2], t[3], t[0]); var a := deg_to_rad(t[3]); var at := func(x: float, z: float) -> Vector2: return Vector2(t[1], t[2]) + Vector2(x, z).rotated(-a)
		for q in [["帐篷", 7, -5, 40], ["货堆", -5, 3, 0], ["灯柱", 3, 4, 0], ["桶堆", 5, 2, 0], ["雪橇", -6, -4, 70]]: var v: Vector2 = at.call(q[1], q[2]); place(w, q[0], v.x, v.y, t[3] + q[3])
	_walls(w); _nature(w); _water(w); _wide(w)
	var d2 := Vector2(dir.x, dir.z); var ang := atan2(-dir.z, dir.x)
	for i in 62:   # 船身：两舷各一排，中段朝城的一侧敞着
		var c2 := Vector2(SHIP_BOW.x, SHIP_BOW.z) + d2 * (i * 5.0 + 2.5); var half := 17.0 * minf(1.0, (i * 5.0 + 6.0) / 70.0) ; var open_side := i > 16 and i < 38; var nr := d2.orthogonal() * -1.0 if d2.orthogonal().y < 0 else d2.orthogonal()
		var lo := -half; var hi := half if not open_side else -half + 3.0; var m := c2 + nr * (lo + hi) * 0.5; add_solid([Vector3(m.x, 0, m.y), ang, 2.6, (hi - lo) * 0.5, 30.0])

static func _walls(w: World) -> void:
	for g in GATES:
		place(w, "城门", g.x, g.z, rad_to_deg(atan2(g.x + 78, g.z + 6)), "东门" if g.x > 0 else "西门")
	for i in WALL.size() - 1:
		var a: Vector2 = WALL[i]; var b: Vector2 = WALL[i + 1]; var n := maxi(1, roundi(a.distance_to(b) / 7.6))
		for j in n:
			var p := a.lerp(b, (j + 0.5) / n)
			if GATES.any(func(g): return Vector2(g.x, g.z).distance_to(p) < 9.5): continue
			var d := (b - a).normalized(); place(w, "围墙", p.x, p.y, rad_to_deg(atan2(-d.y, d.x)) + 180.0 if d.rotated(PI / 2).dot(p - Vector2(-78, -6)) < 0 else rad_to_deg(atan2(-d.y, d.x)))

static func rock_mat(kind: String) -> ShaderMaterial:
	if Mats.cache.has(kind): return Mats.cache[kind]
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/rock.gdshader"); m.set_shader_parameter("ga", load("res://tex/ground_a.webp")); m.set_shader_parameter("gn", load("res://tex/ground_n.webp"))
	if kind == "coral": m.set_shader_parameter("layer", 2.0); m.set_shader_parameter("scale", 1.1); m.set_shader_parameter("tint", Vector3(1.12, 1.06, 0.95)); m.set_shader_parameter("strata", 0.0); m.set_shader_parameter("saltiness", 0.35)
	if kind == "shellrock": m.set_shader_parameter("layer", 1.0); m.set_shader_parameter("scale", 0.9); m.set_shader_parameter("tint", Vector3(1.45, 1.38, 1.36)); m.set_shader_parameter("strata", 0.0); m.set_shader_parameter("saltiness", 0.1)
	if kind == "nodrock" or kind == "nodule": m.set_shader_parameter("layer", 3.0); m.set_shader_parameter("scale", 0.8); m.set_shader_parameter("tint", Vector3(0.22, 0.22, 0.25)); m.set_shader_parameter("strata", 0.0); m.set_shader_parameter("saltiness", 0.12)
	if kind == "sulfur": m.set_shader_parameter("layer", 2.0); m.set_shader_parameter("scale", 0.7); m.set_shader_parameter("tint", Vector3(1.55, 1.32, 0.34)); m.set_shader_parameter("strata", 0.0); m.set_shader_parameter("saltiness", 0.12)
	if kind == "sulfrock": m.set_shader_parameter("scale", 0.3); m.set_shader_parameter("tint", Vector3(1.35, 1.18, 0.58)); m.set_shader_parameter("saltiness", 0.35)
	if kind == "ctree": m.set_shader_parameter("layer", 2.0); m.set_shader_parameter("scale", 0.35); m.set_shader_parameter("tint", Vector3(1.18, 0.90, 0.78)); m.set_shader_parameter("strata", 0.0); m.set_shader_parameter("saltiness", 0.45)
	if kind == "stack": m.set_shader_parameter("scale", 0.05)
	Mats.cache[kind] = m; return m

static func _multi(w: Node3D, file: String, n: String, xf: Array[Transform3D], mat: String, vis: float) -> void:
	if xf.is_empty(): return
	open(file)
	var src := scenes[file].find_child(n, true, false) as MeshInstance3D; var cellmap := {}
	for x in xf: var c := Vector2i((x.origin / 80.0).floor().x, (x.origin / 80.0).floor().z); cellmap.get_or_add(c, []).append(x)
	for c in cellmap:
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = src.mesh; mm.instance_count = cellmap[c].size(); var o := Vector3((c.x + 0.5) * 80, 0, (c.y + 0.5) * 80)
		for i in cellmap[c].size(): mm.set_instance_transform(i, Transform3D(cellmap[c][i].basis, cellmap[c][i].origin - o))
		var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.position = o; mi.material_override = rock_mat(mat); mi.visibility_range_end = vis; mi.visibility_range_end_margin = vis * 0.12; mi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF; w.add_child(mi)

static func _nature(w: World) -> void:
	var r := RandomNumberGenerator.new(); r.seed = 77
	var sp := Image.load_from_file(ProjectSettings.globalize_path("res://tex/splat.png")) if false else (load("res://tex/splat.png") as Texture2D).get_image()
	if sp.is_compressed(): sp.decompress()
	var road := (load("res://tex/road.png") as Texture2D).get_image(); if road.is_compressed(): road.decompress()
	var buckets := {}
	for i in 26000:
		var p := Vector3(r.randf_range(-636, 636), 0, r.randf_range(-636, 636)); var u := int(p.x + 640); var v := int(p.z + 640); var c := sp.get_pixel(u, v)
		if road.get_pixel(u, v).r > 0.2 or in_town(p, 6.0) or p.distance_to(CAMP) < 58: continue
		var y := World.height(p.x, p.z); var slope := absf(World.height(p.x + 1, p.z) - y) + absf(World.height(p.x, p.z + 1) - y)
		var clump := r.randf() < 0.25 + 0.75 * smoothstep(-0.2, 0.6, sin(p.x * 0.045 + sin(p.z * 0.03) * 2.0) * sin(p.z * 0.05 + 1.0))
		var k := ""; var s := 1.0
		if c.g > 0.35 and slope < 1.2 and clump and r.randf() < 0.75: k = ["horn0", "horn1", "horn2", "tuft0", "tuft1", "tuft2", "tuft0", "brain0", "brain1"][r.randi() % 9]; s = r.randf_range(0.6, 1.5)
		elif c.b > 0.25 and r.randf() < 0.35: k = "rock%d" % (r.randi() % 3); s = r.randf_range(0.6, 2.6)
		elif c.g <= 0.35 and r.randf() < 0.05 and clump: k = ["tuft1", "tuft2", "rock0", "rock1", "horn0"][r.randi() % 5]; s = r.randf_range(0.5, 1.1)
		if k == "": continue
		if not buckets.has(k): buckets[k] = [] as Array[Transform3D]
		buckets[k].append(Transform3D(Basis(Vector3.UP, r.randf() * TAU) * Basis(Vector3.RIGHT, r.randf_range(-0.12, 0.12)) * Basis.from_scale(Vector3(s, s * r.randf_range(0.8, 1.2), s)), Vector3(p.x, y - 0.06, p.z)))
		if s > 1.25 and not k.begins_with("tuft"): add_solid([Vector3(p.x, y, p.z), 0.0, s * 0.7, s * 0.7, 1.5])
	for k in buckets: _multi(w, "rocks" if k.begins_with("rock") else "nature", k, buckets[k], "rock" if k.begins_with("rock") else "coral", 90.0 if k.begins_with("tuft") else 210.0)
	var big := {}
	var spots := [Vector3(-420, 0, 210), Vector3(-455, 0, 238), Vector3(530, 0, 60), Vector3(560, 0, 95), Vector3(180, 0, -470), Vector3(500, 0, 420), Vector3(-560, 0, -120), Vector3(120, 0, 520), Vector3(225, 0, -505)]
	for i in 130: var a := r.randf() * TAU; var q := r.randf_range(750, 3600); spots.append(Vector3(cos(a) * q, 0, sin(a) * q))
	for p in spots:
		var k := "stack%d" % (r.randi() % 5); var s := r.randf_range(0.7, 1.4) * (1.0 if p.length() < 750 else 1.7)
		var y: float = World.height(p.x, p.z) if absf(p.x) < 639 and absf(p.z) < 639 else 6.0
		if p.length() > 749: continue   # 远处的石柱改由大地图统一摆放
		if not big.has(k): big[k] = [] as Array[Transform3D]
		big[k].append(Transform3D(Basis(Vector3.UP, r.randf() * TAU) * Basis.from_scale(Vector3(s, s * r.randf_range(0.8, 1.25), s)), Vector3(p.x, y - 1.5, p.z)))
		if p.length() < 750: add_solid([Vector3(p.x, y, p.z), 0.0, 10.0 * s, 10.0 * s, 30.0])
	for k in big: _multi(w, "nature", k, big[k], "stack", 6000.0)

## 城外的城镇、残船、资源点，全部来自 data/world.json
static func _wide(w: World) -> void:
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world.json")); roads = d.roads
	places["横舟"] = {"name": "横舟", "pos": SQUARE, "r": 105.0, "fac": "盐政司"}; places["拆船营"] = {"name": "拆船营", "pos": CAMP, "r": 55.0, "fac": "拆船帮"}; places["哑灯塔"] = {"name": "哑灯塔", "pos": RUIN, "r": 45.0, "fac": ""}
	for n in d.places:
		var q: Dictionary = d.places[n]; places[n] = {"name": n, "pos": Vector3(q.x, World.height(q.x, q.z), q.z), "r": float(q.r), "fac": q.fac}
		for t in q.pieces: place(w, t[0], t[1], t[2], t[3], t[4], t[5] if t.size() > 5 else INF)
	for t in d.wild: place(w, t[0], t[1], t[2], t[3], t[4])
	var big := {}
	for t in d.stacks:
		var y := World.height(t[0], t[1]); var s: float = t[2]; add_solid([Vector3(t[0], y, t[1]), 0.0, 9.0 * s, 9.0 * s, 30.0])
		big.get_or_add("stack%d" % t[3], [] as Array[Transform3D]).append(Transform3D(Basis(Vector3.UP, deg_to_rad(t[4])) * Basis.from_scale(Vector3(s, s, s)), Vector3(t[0], y - 2.5, t[1])))
	for k in big: _multi(w, "nature", k, big[k], "stack", 7000.0)

static func in_town(p: Vector3, m := 0.0) -> bool:
	var q := Vector2(p.x, p.z); var poly := PackedVector2Array(WALL)
	if Geometry2D.is_point_in_polygon(q, poly): return true
	for i in WALL.size() - 1: if Geometry2D.get_closest_point_to_segment(q, WALL[i], WALL[i + 1]).distance_to(q) < m: return true
	return Geometry2D.get_closest_point_to_segment(q, Vector2(SHIP_BOW.x, SHIP_BOW.z), Vector2(SHIP_STERN.x, SHIP_STERN.z)).distance_to(q) < 34.0

static func _water(w: World) -> void:
	var m := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2(9000, 9000); pm.subdivide_width = 4; pm.subdivide_depth = 4; m.mesh = pm; m.name = "Water"
	var sm := ShaderMaterial.new(); sm.shader = load("res://shaders/water.gdshader"); m.material_override = sm; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.custom_aabb = AABB(Vector3(-4500, -30, -4500), Vector3(9000, 60, 9000)); w.add_child(m)
