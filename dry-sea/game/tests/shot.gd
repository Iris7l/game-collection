extends Node3D
## 截图自查：-- 输出目录 时刻 镜头名...
const CAMS := {
	"hero": [Vector3(-60, 5.5, 112), Vector3(-95, 24, -80)], "bow": [Vector3(-330, 6, 25), Vector3(-200, 26, -100)], "rift": [Vector3(150, 9, 80), Vector3(210, -4, 130)],
	"town": [Vector3(-40, 42, 78), Vector3(-75, 4, -20)], "wide": [Vector3(120, 60, 260), Vector3(-60, 10, -60)], "salt": [Vector3(-330, 5, 150), Vector3(-300, 2, 120)], "stern": [Vector3(190, 8, -20), Vector3(0, 20, -70)]}
func _ready() -> void:
	var a := OS.get_cmdline_user_args(); var w := World.new(); w.hour = float(a[1]); add_child(w)
	Region.build(w)
	var cam := Camera3D.new(); cam.fov = 55; cam.far = 7000; cam.near = 0.1; add_child(cam); cam.make_current()
	for n in a.slice(2):
		var c: Array = CAMS[n]; cam.position = c[0]; cam.position.y = maxf(cam.position.y, World.height(cam.position.x, cam.position.z) + 1.7); cam.look_at(c[1])
		for i in 3: await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_jpg(a[0] + "/" + n + ".jpg", 0.92)
	get_tree().quit()
