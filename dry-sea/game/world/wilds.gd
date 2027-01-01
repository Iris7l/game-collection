class_name Wilds extends Node3D
## 中央以外的草木碎石：按 80 米一块、照坐标定死的随机数生成，离开再回来还是原样。
## 生成在后台线程，主线程只负责把成批的位置交给显卡。
const T := 80.0
const TRY := 190
## 每种地貌：[占比, 种类, 最小, 最大, 是否成丛]
const TAB := {
	"盐原": [[0.020, ["tuft1", "tuft2", "rock0", "horn0"], 0.5, 1.1, true], [0.012, ["rock0", "rock1", "rock2"], 0.5, 2.2, false]],
	"白镜": [[0.004, ["rock0", "rock1"], 0.4, 1.2, false]],
	"船墓": [[0.03, ["rock0", "rock1", "rock2"], 0.5, 1.9, false], [0.05, ["tuft0", "tuft1"], 0.5, 1.1, true]],
	"渊口": [[0.05, ["rock0", "rock1", "rock2"], 0.6, 2.8, false], [0.14, ["tuft0", "tuft1", "tuft2"], 0.6, 1.5, true], [0.05, ["horn0", "horn1", "horn2"], 0.6, 1.5, true]],
	"泥滩": [[0.05, ["kelp0", "tuft2"], 0.5, 1.0, true], [0.03, ["shell2", "shell0"], 0.6, 1.4, false]],
	"珊瑚林": [[0.13, ["horn0", "horn1", "horn2"], 0.7, 1.9, true], [0.22, ["tuft0", "tuft1", "tuft2"], 0.7, 1.7, true], [0.05, ["brain0", "brain1"], 0.6, 1.8, false], [0.07, ["fan0", "fan1"], 0.7, 1.4, true]],
	"旧岸": [[0.05, ["rock0", "rock1", "rock2"], 0.5, 2.6, false], [0.05, ["kelp0", "tuft1"], 0.5, 0.9, true], [0.012, ["dead0", "dead1"], 0.7, 1.2, false]],
	"沙海": [[0.006, ["rock0", "rock2"], 0.5, 1.6, false], [0.002, ["dead0"], 0.6, 1.0, false]],
	"硫泉": [[0.05, ["srock0", "srock1", "srock2"], 0.4, 1.7, false], [0.022, ["chim0", "chim2"], 0.6, 1.4, true]],
	"黑豆地": [[0.42, ["nod0", "nod1"], 0.6, 1.4, false], [0.03, ["rock0", "rock1"], 0.5, 1.8, false]],
	"贝丘": [[0.22, ["shell0", "shell2", "shell0"], 0.7, 1.7, true], [0.03, ["shell1"], 0.7, 1.4, false], [0.015, ["rock0", "rock1"], 0.5, 1.6, false]],
	"草甸": [[0.62, ["kelp0", "kelp1", "kelp1"], 0.7, 1.3, true], [0.05, ["kelp2"], 0.7, 1.2, true], [0.005, ["dead0", "dead1"], 0.7, 1.1, false], [0.01, ["rock0", "rock1"], 0.5, 1.5, false]]}
const TALL := {"珊瑚林": [0.62, ["ctree0", "ctree1", "ctree2", "ctree3", "ctree0"], 0.75, 1.5], "硫泉": [0.10, ["chim1"], 0.9, 1.9], "渊口": [0.05, ["ctree3"], 0.6, 0.9]}
const FILE := {"rock": "rocks", "srock": "rocks", "tuft": "nature", "horn": "nature", "brain": "nature"}
const MAT := {"rock": "rock", "srock": "sulfrock", "tuft": "coral", "horn": "coral", "brain": "coral", "fan": "ctree", "ctree": "ctree", "kelp": "kelp", "shell": "shellrock", "nod": "nodrock", "dead": "dead", "chim": "sulfrock"}
const SEE := {"tuft": 95.0, "kelp": 125.0, "nod": 120.0, "shell": 130.0, "ctree": 1000.0, "dead": 420.0, "chim": 420.0}
static var splat: Image
static var road: Image
var on := {}       ## 块 -> [节点]
var tall := {}
var busy := {}
static func prepare() -> void:
	if splat: return
	splat = (load("res://tex/world_a.webp") as Texture2D).get_image(); road = (load("res://tex/world_b.webp") as Texture2D).get_image()
	for i in [splat, road]: if i.is_compressed(): i.decompress()
	for f in ["nature2", "nature", "rocks"]: Region.open(f)
static func stem(k: String) -> String: return k.rstrip("0123456789")
static func inside(c: Vector2i) -> bool: return c.x >= -8 and c.x < 8 and c.y >= -8 and c.y < 8
static func clear(x: float, z: float, m: float) -> bool:
	for n in Region.places: if absf(Region.places[n].pos.x - x) < Region.places[n].r + m and absf(Region.places[n].pos.z - z) < Region.places[n].r + m and Vector2(Region.places[n].pos.x - x, Region.places[n].pos.z - z).length() < Region.places[n].r * 0.86 + m: return false
	return road.get_pixel(clampi(int((x + 4096.0) * 0.25), 0, 2048), clampi(int((z + 4096.0) * 0.25), 0, 2048)).r < 0.12
## 一块里该长什么。纯函数，寻路烘焙和画面用的是同一份结果
static func gen(c: Vector2i, walls: Array) -> Dictionary:
	var o := {"items": {}, "solids": []}
	if inside(c) or absi(c.x) > 51 or absi(c.y) > 51: return o
	var r := RandomNumberGenerator.new(); r.seed = hash(c) ^ 7741
	for i in TRY:
		var x := (c.x + r.randf()) * T; var z := (c.y + r.randf()) * T; var t := r.randf(); var u := r.randf(); var a := r.randf() * TAU; var tilt := r.randf_range(-0.12, 0.12); var st := r.randf_range(0.8, 1.2); var pick := r.randi()
		var L: Array = TAB[World.biome(x, z)]; var clump := smoothstep(-0.25, 0.55, sin(x * 0.045 + sin(z * 0.03) * 2.0) * sin(z * 0.05 + 1.0))
		for e in L:
			var w: float = e[0] * (0.25 + 1.5 * clump if e[4] else 1.0)
			if t > w: t -= w; continue
			if not clear(x, z, 3.0): break
			var y := World.height(x, z); var sl := absf(World.height(x + 1.0, z) - y) + absf(World.height(x, z + 1.0) - y)
			if sl > 1.3 or y < -8.0: break
			var k: String = e[1][pick % e[1].size()]; var s: float = lerpf(e[2], e[3], u * u); var hard: bool = s > 1.25 and stem(k) in ["rock", "srock", "horn", "brain"] or stem(k) in ["dead", "chim"] or k == "shell1"
			if hard and _blocked(x, z, s, walls): break
			o.items.get_or_add(k, []).append(Transform3D(Basis(Vector3.UP, a) * Basis(Vector3.RIGHT, tilt) * Basis.from_scale(Vector3(s, s * st, s)), Vector3(x, y - 0.06, z)))
			if hard: var q: float = s * {"dead": 0.35, "chim": 1.0, "shell": 1.2}.get(stem(k), 0.7); o.solids.append([Vector3(x, y, z), 0.0, q, q, 1.8])
			break
	for i in 14:
		var x := (c.x + r.randf()) * T; var z := (c.y + r.randf()) * T; var t := r.randf(); var u := r.randf(); var a := r.randf() * TAU; var pick := r.randi(); var b := World.biome(x, z)
		if not TALL.has(b) or t > TALL[b][0] or not clear(x, z, 9.0): continue
		var y := World.height(x, z); if absf(World.height(x + 2.0, z) - y) + absf(World.height(x, z + 2.0) - y) > 1.8 or y < 0.0 or _blocked(x, z, 3.0, walls): continue
		var s := lerpf(TALL[b][2], TALL[b][3], u); var k: String = TALL[b][1][pick % TALL[b][1].size()]
		if o.solids.any(func(q): return q[4] > 2.0 and Vector2(q[0].x - x, q[0].z - z).length() < 7.0): continue
		o.items.get_or_add(k, []).append(Transform3D(Basis(Vector3.UP, a) * Basis.from_scale(Vector3(s, s, s)), Vector3(x, y - 0.1, z))); var q := s * (1.3 if k == "ctree1" else 1.0 if k != "chim1" else 1.5); o.solids.append([Vector3(x, y, z), 0.0, q, q, 6.0])
	return o
## 主线程查一处附近的树石，结果留着，免得拖动建筑时反复算
static var kept := {}
static func solids_at(p: Vector3) -> Array:
	if maxf(absf(p.x), absf(p.z)) < 590.0: return []
	var m := Vector2i(floori(p.x / T), floori(p.z / T)); var o := []
	for j in 3: for i in 3:
		var c := m + Vector2i(i - 1, j - 1); if not kept.has(c): kept[c] = gen(c, Region.solids_near(Vector3((c.x + 0.5) * T, 0, (c.y + 0.5) * T), 60.0)).solids
		o.append_array(kept[c])
	return o
static func _blocked(x: float, z: float, r: float, walls: Array) -> bool:
	for q in walls: if absf(q[0].x - x) < q[2] + q[3] + r and absf(q[0].z - z) < q[2] + q[3] + r and Vector2(q[0].x - x, q[0].z - z).length() < maxf(q[2], q[3]) + r + 0.6: return true
	return false
## 拆成显卡要的一长串数。big 为真只取远处也看得见的大件
static func _buffers(c: Vector2i, walls: Array, big: bool) -> Dictionary:
	var g := gen(c, walls); var o := {}; var at := Vector3((c.x + 0.5) * T, 0, (c.y + 0.5) * T)
	for k in g.items:
		if (stem(k) in ["ctree", "dead", "chim"]) != big: continue
		var f := PackedFloat32Array(); f.resize(g.items[k].size() * 12); var i := 0
		for t: Transform3D in g.items[k]:
			var b := t.basis; var p := t.origin - at
			for v in [b.x.x, b.y.x, b.z.x, p.x, b.x.y, b.y.y, b.z.y, p.y, b.x.z, b.y.z, b.z.z, p.z]: f[i] = v; i += 1
		o[k] = f
	return o
func _make(c: Vector2i, bufs: Dictionary) -> Array:
	var l := []; var at := Vector3((c.x + 0.5) * T, 0, (c.y + 0.5) * T)
	for k in bufs:
		var s := stem(k); var file: String = FILE.get(s, "nature2"); var src := Region.scenes[file].find_child(k.trim_prefix("s") if s == "srock" else k, true, false) as MeshInstance3D
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = src.mesh; mm.instance_count = bufs[k].size() / 12; mm.buffer = bufs[k]
		var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.position = at; mi.material_override = Mats.get_mat(MAT[s]) if MAT[s] in ["kelp", "dead", "rock", "coral"] else Region.rock_mat(MAT[s]); var v: float = SEE.get(s, 220.0); mi.visibility_range_end = v; mi.visibility_range_end_margin = v * 0.12; mi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		if s in ["tuft", "nod", "kelp"]: mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi); l.append(mi)
	return l
func stream(c: Vector3, now := false) -> void:
	for k in busy.keys():
		if now or WorkerThreadPool.is_task_completed(busy[k][0]):
			WorkerThreadPool.wait_for_task_completion(busy[k][0]); var d: Dictionary = tall if k.z else on; d[Vector2i(k.x, k.y)] = _make(Vector2i(k.x, k.y), busy[k][1][0]); busy.erase(k)
			if not now: break
	var m := Vector2i(floori(c.x / T), floori(c.z / T))
	for big in [0, 1]:
		var d: Dictionary = tall if big else on; var R := 11 if big else 3
		for k in d.keys(): if maxi(absi(k.x - m.x), absi(k.y - m.y)) > R + 1: for n in d[k]: n.queue_free()
		for k in d.keys(): if maxi(absi(k.x - m.x), absi(k.y - m.y)) > R + 1: d.erase(k)
		for q in range(0, R + 1):   # 由近到远
			for j in range(-q, q + 1):
				for i in range(-q, q + 1):
					if maxi(absi(i), absi(j)) != q: continue
					var k := m + Vector2i(i, j); var key := Vector3i(k.x, k.y, big)
					if d.has(k) or busy.has(key): continue
					if inside(k) or absi(k.x) > 51 or absi(k.y) > 51: d[k] = []; continue
					if big and not (World.biome((k.x + 0.5) * T, (k.y + 0.5) * T) in ["珊瑚林", "硫泉", "渊口", "旧岸", "沙海", "草甸"]): d[k] = []; continue
					if busy.size() >= (2 if not now else 9999): return
					var walls := Region.solids_near(Vector3((k.x + 0.5) * T, 0, (k.y + 0.5) * T), 60.0); var out := [null]
					busy[key] = [WorkerThreadPool.add_task(func(): out[0] = _buffers(k, walls, big == 1)), out]
	if now and busy: stream(c, true)
## 盖了新房子，这一块的草木重摆
func redo(p: Vector3) -> void:
	var c := Vector2i(floori(p.x / T), floori(p.z / T))
	for d in [on, tall]: if d.has(c): for m in d[c]: m.queue_free()
	on.erase(c); tall.erase(c)
func _exit_tree() -> void:
	for k in busy: WorkerThreadPool.wait_for_task_completion(busy[k][0])
	busy.clear()
