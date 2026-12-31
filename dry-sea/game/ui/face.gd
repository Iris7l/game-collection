class_name Face extends Node
## 给队员拍证件照：离屏渲染一次，存成贴图
static var shots := {}
var queue: Array = []
var vp: SubViewport
var cam: Camera3D
var busy := false
func _ready() -> void:
	vp = SubViewport.new()
	vp.size = Vector2i(176, 208)
	vp.own_world_3d = true
	vp.msaa_3d = Viewport.MSAA_4X
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	add_child(vp)
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.20, 0.195, 0.18)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.62, 0.66, 0.70)
	e.ambient_light_energy = 0.55
	e.tonemap_mode = Environment.TONE_MAPPER_ACES
	e.tonemap_exposure = 0.9
	cam = Camera3D.new()
	cam.fov = 22
	cam.environment = e
	vp.add_child(cam)
	var s := DirectionalLight3D.new()
	s.rotation_degrees = Vector3(-35, 38, 0)
	s.light_energy = 1.9
	s.light_color = Color(1, 0.90, 0.78)
	vp.add_child(s)
func want(p: Person, force := false) -> Texture2D:
	if (force or not shots.has(p.id)) and not queue.has(p): queue.append(p)
	return shots.get(p.id)
func _process(_d: float) -> void:
	if not busy and queue: _shoot(queue.pop_front())
func _shoot(p: Person) -> void:
	busy = true
	var l := Look.new()
	l.mug = true
	vp.add_child(l)
	l.setup(p)
	l.play("站甲", 1.0, 0.0, 0.2)
	l.tick(0.01)
	l.rotation.y = -0.34
	await get_tree().process_frame
	var h := l.sk.get_bone_global_pose(l.bones["Head"] if l.bones.has("Head") else l.bones["head"]).origin * l.tall
	h = l.basis * h
	cam.position = Vector3(h.x, h.y + 0.02, h.z + 0.95)
	cam.look_at(Vector3(h.x, h.y + 0.055, h.z))
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	shots[p.id] = ImageTexture.create_from_image(vp.get_texture().get_image())
	l.queue_free()
	busy = false
	G.squad_changed.emit()
