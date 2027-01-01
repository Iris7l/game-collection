class_name Storm extends Node3D
# the storm that was asked to wait: cloud collar, hanging rain, one stopped lightning bolt
var clouds: MultiMeshInstance3D
var rain: MultiMeshInstance3D
var bolt: MeshInstance3D
var mat: ShaderMaterial
var rmat: ShaderMaterial
var run := 0.0      # 0 frozen .. 1 moving
var out := 0.0      # 0 over the peak .. 1 gone to sea
var dir := Vector3(0, 0, 1)
func build(w: World) -> void:
	position = Vector3(0, 0, -440)
	var r := RandomNumberGenerator.new()
	r.seed = 12
	mat = ShaderMaterial.new()
	mat.shader = load("res://shaders/cloud.gdshader")
	var sm := SphereMesh.new()
	sm.radius = 1
	sm.height = 2
	sm.radial_segments = 20
	sm.rings = 12
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.use_colors = true
	mm.mesh = sm
	mm.instance_count = 150
	for i in 150:
		var a := r.randf()*TAU
		var q := r.randf()
		var rad := 128.0 + (q-.5)*76
		var s := r.randf_range(17, 38) * (1.15 - absf(q-.5))
		var y := 226.0 + r.randf_range(-9, 15) + sin(a*3.0)*9
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(s*1.35, s*.72, s*1.35)), Vector3(cos(a)*rad, y, sin(a)*rad)))
		mm.set_instance_custom_data(i, Color(r.randf(), a/TAU, 0, 0))
		mm.set_instance_color(i, Color.WHITE)
	clouds = MultiMeshInstance3D.new()
	clouds.multimesh = mm
	clouds.material_override = mat
	clouds.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	clouds.custom_aabb = AABB(Vector3(-900,-100,-900), Vector3(1800,900,1800))
	add_child(clouds)
	rmat = ShaderMaterial.new()
	rmat.shader = load("res://shaders/rain.gdshader")
	var dm := SphereMesh.new()
	dm.radius = .09
	dm.height = .62
	dm.radial_segments = 5
	dm.rings = 3
	var rm := MultiMesh.new()
	rm.transform_format = MultiMesh.TRANSFORM_3D
	rm.mesh = dm
	rm.instance_count = 5200
	for i in 5200:
		var a := r.randf()*TAU
		var rad := 90.0 + sqrt(r.randf())*78
		var p := Vector3(cos(a)*rad, 0, sin(a)*rad)
		var g := maxf(w.ground(p.x, p.z-440), 0)
		p.y = lerpf(g+1.0, 220, r.randf())
		rm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE*r.randf_range(.8, 2.0)), p))
	rain = MultiMeshInstance3D.new()
	rain.multimesh = rm
	rain.material_override = rmat
	rain.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(rain)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var p := Vector3(-92, 218, 78)
	var branch := func(self_, p0: Vector3, d: Vector3, n: int, th: float) -> void:
		var q := p0
		for i in n:
			var nx := q + d * r.randf_range(6, 11) + Vector3(r.randf_range(-6,6), r.randf_range(-1,1), r.randf_range(-6,6))
			var t0 := th*(1.0-float(i)/n)+.05
			var t1 := th*(1.0-float(i+1)/n)+.05
			var ax := (nx-q).normalized()
			var s := ax.cross(Vector3(.3,.1,.9)).normalized()
			var u := ax.cross(s)
			for k in 3:
				var a0 := k*TAU/3
				var a1 := (k+1)*TAU/3
				var e0 := s*cos(a0)+u*sin(a0)
				var e1 := s*cos(a1)+u*sin(a1)
				for v in [q+e0*t0, nx+e0*t1, q+e1*t0, q+e1*t0, nx+e0*t1, nx+e1*t1]:
					st.add_vertex(v)
			q = nx
			if n > 6 and i % 3 == 1:
				self_.call(self_, q, (d+Vector3(r.randf_range(-.9,.9),.1,r.randf_range(-.9,.9))).normalized(), 5, th*.45)
	branch.call(branch, p, Vector3(-.1,-1,.12).normalized(), 12, .75)
	bolt = MeshInstance3D.new()
	bolt.mesh = st.commit()
	var bm := ShaderMaterial.new()
	bm.shader = load("res://shaders/glow.gdshader")
	bm.set_shader_parameter("col", Vector3(.85,.95,1.25))
	bolt.material_override = bm
	bolt.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(bolt)
func _process(dt: float) -> void:
	if not mat:
		return
	mat.set_shader_parameter("run", run)
	mat.set_shader_parameter("out_", out)
	mat.set_shader_parameter("dir", dir)
	rmat.set_shader_parameter("run", run)
	rmat.set_shader_parameter("out_", out)
	rmat.set_shader_parameter("dir", dir)
	clouds.rotation.y += dt*run*.25*(1.0-out)
	bolt.visible = out < .02 and (run < .05 or fmod(Time.get_ticks_msec()*.001, 2.7) < .14)
	visible = out < .995
