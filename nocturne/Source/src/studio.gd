extends SubViewport
const Shape=preload("res://src/appraisal_meshes.gd")
var art:=Shape.new()
var body:=Node3D.new()
func setup(w:int,h:int,diameter:float)->void:
	size=Vector2i(w,h)
	transparent_bg=true
	own_world_3d=true
	render_target_update_mode=SubViewport.UPDATE_WHEN_VISIBLE
	msaa_3d=Viewport.MSAA_2X
	var cam:=Camera3D.new()
	add_child(cam)
	cam.projection=Camera3D.PROJECTION_ORTHOGONAL
	cam.size=diameter
	cam.position=Vector3(0,0,5)
	cam.current=true
	var env:=Environment.new()
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color("#96adca")
	env.ambient_light_energy=.56
	cam.environment=env
	for j in range(3):
		var light:=DirectionalLight3D.new()
		add_child(light)
		light.rotation_degrees=[Vector3(-35,-32,0),Vector3(-14,63,0),Vector3(-25,158,0)][j]
		light.light_energy=[1.3,.6,2.0][j]
		light.light_color=[Color("#ffdab1"),Color("#a3c9fb"),Color("#62ffeb")][j]
	add_child(body)
	art.root=body
