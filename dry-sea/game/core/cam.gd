class_name Cam extends Node3D
## 从肩后到高空的镜头。键鼠和触控板都能用。
var cam: Camera3D
var target := Vector3.ZERO
var yaw := 0.6
var dist := 26.0
var want := 26.0
var pitch := 0.0
var tilt := 0.0
var follow: Actor
var fresh := true
var amp := 0.0
var drag := false
var vel := Vector3.ZERO
var locked := false
func _ready() -> void:
	cam = Camera3D.new()
	cam.fov = 48
	cam.near = 0.15
	cam.far = 7000
	add_child(cam)
	cam.make_current()
	process_priority = 5
func jump(q: Vector3) -> void:
	target = q
	fresh = true
func shake(at: Vector3, k: float) -> void: amp = maxf(amp, k * clampf(1.0 - at.distance_to(target) / 45.0, 0.0, 1.0) * float(Opt.v.get("震动", 1.0)))
func _process(dt: float) -> void:
	dt = minf(dt, 0.1)
	var i := Vector3.ZERO
	if not locked and get_viewport().gui_get_focus_owner() == null:
		i = Vector3(int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)), 0, int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))) + Vector3(int(Input.is_key_pressed(KEY_RIGHT)) - int(Input.is_key_pressed(KEY_LEFT)), 0, int(Input.is_key_pressed(KEY_DOWN)) - int(Input.is_key_pressed(KEY_UP)))
		if float(Opt.v.get("贴边", 0.0)) > 0.5 and get_window().has_focus():
			var m := get_viewport().get_mouse_position()
			var s := get_viewport().get_visible_rect().size
			i += Vector3(int(m.x > s.x - 4) - int(m.x < 4), 0, int(m.y > s.y - 4) - int(m.y < 4))
		yaw += (int(Input.is_physical_key_pressed(KEY_Q)) - int(Input.is_physical_key_pressed(KEY_E))) * dt * 1.7
	if i != Vector3.ZERO: follow = null
	vel = vel.lerp(i.limit_length(1.0) * (6.0 + dist * 0.85) * (2.2 if Input.is_key_pressed(KEY_SHIFT) else 1.0), 1.0 - exp(-dt * 9.0))
	target += vel.rotated(Vector3.UP, yaw) * dt
	if follow:
		if is_instance_valid(follow): target = target.lerp(follow.position, 1.0 - exp(-dt * 5.0))
		else: follow = null
	_leash()
	target.y = lerpf(target.y, maxf(World.height(target.x, target.z), Mover.water_y), 1.0 - exp(-dt * 6.0))
	dist = lerpf(dist, want, 1.0 - exp(-dt * 8.0))
	pitch = clampf(lerpf(0.16, 0.98, smoothstep(3.0, 95.0, dist)) + tilt, 0.04, 1.45)
	var off := Vector3(0, sin(pitch), cos(pitch)).rotated(Vector3.UP, yaw) * dist
	var at := target + Vector3(0, 1.45, 0)
	var q := at + off
	q.y = maxf(q.y, World.height(q.x, q.z) + 0.7)
	for t in _tall(q):   # 别让镜头钻进高塔里，往人这边收
		for k in 24:
			if q.y > t[0].y + t[4] + 1.0 or not Realm._within(q, t, 1.0): break
			q = at + off * (1.0 - (k + 1) * 0.04)
	amp = maxf(0.0, amp - dt * 0.9)
	cam.position = q
	cam.look_at(at + Vector3(randf_range(-1, 1), randf_range(-1, 1), randf_range(-1, 1)) * amp * 0.6)
var near_at := Vector3.INF
var near_l := []
func _tall(q: Vector3) -> Array:
	if near_at.distance_squared_to(q) > 100.0:
		near_at = q
		near_l = Region.solids_near(q, 22.0).filter(func(t): return t[4] > 7.0)
	return near_l
## 镜头只能看到自己人附近；队伍在中央时，整片中央都能看
func _leash() -> void:
	target.x = clampf(target.x, -World.EDGE, World.EDGE)
	target.z = clampf(target.z, -World.EDGE, World.EDGE)
	if locked or G.root == null or G.root.far == null: return
	if G.root.far.heart and maxf(absf(target.x), absf(target.z)) < 640.0: return
	var best := Vector3.INF
	var bd := INF
	for p in G.us():
		var a := G.act(p.id)
		if a and a.flat(target) < bd:
			bd = a.flat(target)
			best = a.position
	if bd < INF and bd > 400.0:
		var d := Vector2(target.x - best.x, target.z - best.z).limit_length(400.0)
		target.x = best.x + d.x
		target.z = best.z + d.y
func input(e: InputEvent) -> bool:
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP and e.pressed:
			zoom(0.88)
			return true
		if e.button_index == MOUSE_BUTTON_WHEEL_DOWN and e.pressed:
			zoom(1.14)
			return true
		if e.button_index == MOUSE_BUTTON_MIDDLE:
			drag = e.pressed
			return true
	elif e is InputEventMouseMotion and (drag or e.alt_pressed and e.button_mask & MOUSE_BUTTON_MASK_LEFT):
		yaw -= e.relative.x * 0.005
		tilt = clampf(tilt + e.relative.y * 0.004, -0.8, 0.8)
		return true
	elif e is InputEventMagnifyGesture:
		zoom(1.0 / e.factor)
		return true
	elif e is InputEventPanGesture:
		if e.is_command_or_control_pressed() or e.alt_pressed:
			yaw -= e.delta.x * 0.03
			tilt = clampf(tilt + e.delta.y * 0.02, -0.8, 0.8)
		else:
			zoom(1.0 + e.delta.y * 0.04)
			yaw -= e.delta.x * 0.02
		return true
	return false
func zoom(k: float) -> void: want = clampf(want * k, 3.2, 170.0)
