class_name Station extends Node3D
## 厨房里的一格：货筐、砧板、灶台、水槽……

var g                       # main
var kind := "counter"
var slot := 0
var item = null             # 台面上放着的东西（Dictionary）
var vis: Node3D             # 台面物品的外观
var body: Node3D
var top := 1.02
# 锅具
var ings: Array = []
var rec = null
var t := 0.0
var toss := 0               # 0 未到 1 正在提示 2 颠成功 3 错过
var toss_t := 0.0
var burnt := false
var fx: CPUParticles3D
var fire: CPUParticles3D
var cookware: Node3D
var lid: Node3D
var dirty := 0
var wash := 0.0
var bump := 0.0

func is_vessel() -> bool: return DB.VESSEL.has(kind)
func is_crate() -> bool: return DB.CRATES.has(kind)
func surface() -> bool: return kind == "counter" or kind == "board"

func setup(main, k: String, s: int) -> Station:
	g = main; kind = k; slot = s
	position = g.slot_pos(s)
	build(); return self

func build() -> void:
	for c in get_children(): c.queue_free()
	body = Node3D.new(); add_child(body)
	var m := "st_" + kind
	if kind == "washer": m = "st_dishwasher"
	if is_vessel(): m = "st_stove"
	body.add_child(g.prop(m))
	if is_crate(): top = 0.95
	if is_vessel():
		top = 1.02
		cookware = Node3D.new(); body.add_child(cookware); cookware.position.y = 1.04
		cookware.add_child(g.prop(kind))
		if kind == "steamer":
			lid = g.prop("steamer_lid"); lid.position.y = 0.5; cookware.add_child(lid)
		if kind == "wok": cookware.rotation.y = -0.9
		fx = g.puff(Color(1, 1, 1, 0.34), 10, 1.5, 0.5, 1.5); fx.position.y = 1.7; add_child(fx); fx.emitting = false
		fire = g.puff(Color(1.0, 0.55, 0.15, 0.95), 12, 0.42, 0.16, 1.3, true); fire.position.y = 1.02; fire.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
		fire.emission_ring_radius = 0.34; fire.emission_ring_inner_radius = 0.28; fire.emission_ring_height = 0.0; fire.emission_ring_axis = Vector3.UP; add_child(fire); fire.emitting = false
	vis = Node3D.new(); add_child(vis); vis.position.y = top
	if kind == "board": vis.position = Vector3(-0.1, 1.11, 0.05)
	if kind == "plates": refresh_plates()
	refresh()

func refresh() -> void:
	for c in vis.get_children(): c.queue_free()
	if item != null: vis.add_child(g.item_node(item))
	if is_vessel(): refresh_vessel()
	if kind == "plates": refresh_plates()
	if kind in ["sink", "washer"]: refresh_sink()

func refresh_vessel() -> void:
	var y := {"wok": 0.12, "pot": 0.5, "steamer": 0.3}[kind] as float
	vis.position.y = 1.04 + y
	for c in vis.get_children(): c.queue_free()
	if lid: lid.visible = not (ings.is_empty())
	if ings.is_empty(): return
	if burnt:
		vis.add_child(g.prop("f_burnt")); return
	if rec != null and t > rec.t * 0.55:
		var p: Node3D = g.prop(DB.PART_MESH[rec.out]); vis.add_child(p); p.scale = Vector3.ONE * (1.12 if kind == "wok" else 1.0)
	else:
		for i in ings.size():
			var p: Node3D = g.prop(ings[i]); var a := i * TAU / ings.size() + 0.6; var r := 0.0 if ings.size() == 1 else 0.17
			p.position = Vector3(cos(a) * r, 0.02 * i, sin(a) * r); p.scale = Vector3.ONE * (0.8 if ings.size() == 1 else 0.6); vis.add_child(p)

func refresh_plates() -> void:
	if kind != "plates": return
	for c in vis.get_children(): c.queue_free()
	for i in g.clean:
		var p: Node3D = g.prop("plate"); p.position = Vector3(-0.34 if i % 2 == 0 else 0.36, 0.07 + (i / 2) * 0.09, 0); p.scale = Vector3.ONE * 0.68; vis.add_child(p)

func refresh_sink() -> void:
	for c in vis.get_children(): c.queue_free()
	for i in mini(dirty, 5):
		var p: Node3D = g.prop("plate_dirty"); p.position = Vector3(0.0, 0.0 + i * 0.08, 0.0); p.scale = Vector3.ONE * 0.75; vis.add_child(p)

# ------------------------------------------------ 锅
func ok_len() -> float: return DB.VESSEL[kind].ok * (1.0 + g.pk("ok"))
func state() -> String:
	if burnt: return "burnt"
	if ings.is_empty(): return "empty"
	if rec == null: return "part"
	if t < rec.t: return "cook"
	if t < rec.t + ok_len(): return "good"
	return "over"
func accepts(id: String) -> bool:
	if burnt or state() in ["good", "over"]: return false
	var n := ings.duplicate(); n.append(id); n.sort()
	for r in g.recipes_on(kind):
		if _sub(n, r.in): return true
	return false
static func _sub(a: Array, b: Array) -> bool:
	for x in a:
		if a.count(x) > b.count(x): return false
	return true
func add(id: String) -> void:
	ings.append(id); ings.sort()
	var frac: float = t / rec.t if rec != null else 0.0
	rec = null
	for r in g.recipes_on(kind):
		if r.in == ings: rec = r; break
	t = frac * rec.t * 0.6 if rec != null else 0.0
	toss = 0; bump = 1.0; refresh_vessel()
func clear() -> void:
	ings = []; rec = null; t = 0.0; toss = 0; burnt = false; refresh_vessel()
func quality() -> int:
	var s := state()
	if s == "over": return 1
	if kind == "wok": return 3 if toss == 2 else 2
	return 3
func tick(dt: float) -> void:
	if bump > 0.0:
		bump = maxf(0.0, bump - dt * 4.0); body.scale = Vector3(1 + 0.06 * sin(bump * PI), 1 - 0.07 * sin(bump * PI), 1 + 0.06 * sin(bump * PI))
	if not is_vessel():
		if kind == "washer" and dirty > 0:
			wash += dt / 3.2
			if wash >= 1.0: wash = 0.0; dirty -= 1; refresh_sink(); g.plate_washed(self)
		return
	var s := state()
	fire.emitting = s in ["cook", "good", "over", "part"]
	if rec == null or burnt:
		fx.emitting = burnt; return
	var before := t
	t += dt * g.cook_speed(kind)
	if before <= rec.t * 0.55 and t > rec.t * 0.55: refresh_vessel()
	fx.emitting = t > rec.t * 0.2
	if kind == "wok":
		cookware.position.x = sin(t * 23.0) * 0.012
		if toss == 0 and t >= rec.t * 0.42: toss = 1; toss_t = 0.0; g.audio.hit("tick", 0.5)
		elif toss == 1:
			toss_t += dt
			if toss_t > 2.0: toss = 3
	if before < rec.t and t >= rec.t: bump = 1.0; g.on_cooked(self)
	var ov: float = DB.VESSEL[kind].over
	if before < rec.t + ok_len() and t >= rec.t + ok_len() and ov > 0.0: g.audio.hit("warn", 0.6)
	if ov > 0.0 and t > rec.t + ok_len() + ov:
		burnt = true; fx.color = Color(0.2, 0.18, 0.2, 0.6); refresh_vessel(); g.on_burnt(self)
	elif not burnt: fx.color = Color(1, 1, 1, 0.34) if s != "over" else Color(0.55, 0.5, 0.5, 0.5)
func do_toss() -> void:
	toss = 2; bump = 1.0
	var tw := create_tween()
	tw.tween_property(cookware, "position:y", 1.5, 0.12).set_ease(Tween.EASE_OUT); tw.parallel().tween_property(vis, "position:y", 2.2, 0.16).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(cookware, "rotation:x", -0.35, 0.12)
	tw.tween_property(cookware, "position:y", 1.04, 0.14); tw.parallel().tween_property(vis, "position:y", 1.16, 0.2).set_ease(Tween.EASE_IN); tw.parallel().tween_property(cookware, "rotation:x", 0.0, 0.14)
	var f: CPUParticles3D = g.puff(Color(1, 0.6, 0.15, 1), 26, 0.55, 0.34, 3.6, true); f.one_shot = true; f.explosiveness = 0.8; f.position.y = 1.25; add_child(f)
	get_tree().create_timer(1.2).timeout.connect(f.queue_free)
