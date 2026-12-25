extends Node3D
## 渲染建筑图标
func _ready():
	var out="res://assets/icons"; DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(out)); var vp=SubViewport.new(); vp.size=Vector2i(224,224); vp.transparent_bg=true; vp.msaa_3d=Viewport.MSAA_4X; vp.own_world_3d=true; vp.render_target_update_mode=SubViewport.UPDATE_ALWAYS; add_child(vp)
	var env=Environment.new(); env.background_mode=Environment.BG_COLOR; env.background_color=Color(0,0,0,0); env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color=Color(0.75,0.74,0.72); env.ambient_light_energy=0.75; var we=WorldEnvironment.new(); we.environment=env; vp.add_child(we)
	var L=DirectionalLight3D.new(); L.rotation=Vector3(-0.95,-0.7,0); L.light_energy=1.5; L.shadow_enabled=false; vp.add_child(L); var c=Camera3D.new(); c.projection=Camera3D.PROJECTION_ORTHOGONAL; vp.add_child(c)
	var im=Image.create_empty(4,4,false,Image.FORMAT_L8); im.fill(Color.WHITE); TerrainView.gset("paint_tex",ImageTexture.create_from_image(im)); var kit=TerrainView.smat("kit"); var tv=TerrainView.new(); add_child(tv)
	for k in D.B:
		var ms=[]
		if D.B[k].has("wonder"):
			for i in 4:
				ms.append(k+str(i))
		else: ms=[{"house":"house2a","field":"","canal":"","road":"","demolish":"","bridge":"bridgeseg","tree":"t_broada"}.get(k,D.B[k].get("deco",k))]
		if ms[0]=="": continue
		var n=Node3D.new(); n.position=Vector3(48,0,48); vp.add_child(n); var bb=AABB(); var first=true
		var copies=[Vector3.ZERO]
		if k in ["dyke","seawall","bridge","field"]: copies=[Vector3(-1,0,0),Vector3.ZERO,Vector3(1,0,0)]
		for m in ms: for o in copies:
			var q=MeshInstance3D.new(); q.mesh=TerrainView.m(m); q.position=o; q.material_override=tv.lmat(m) if m.begins_with("t_") else kit; n.add_child(q); if not m.begins_with("t_"): q.set_instance_shader_parameter("hgt",50.0)
			var a=q.mesh.get_aabb(); a.position+=o; bb=a if first else bb.merge(a); first=false
			if k=="waterwheel": var wq=MeshInstance3D.new(); wq.mesh=TerrainView.m("wheel"); wq.position=Vector3(0,0.62,0.35); wq.material_override=kit; n.add_child(wq)
		if bb.position.y<-0.3: bb.size.y+=bb.position.y+0.3; bb.position.y=-0.3
		var ce=n.position+bb.get_center(); var d=Vector3(0.55,0.62,1.0).normalized(); c.position=ce+d*40; c.look_at(ce); var R=0.0
		for i in 8: var p=c.basis.inverse()*(n.position+bb.get_endpoint(i)-ce); R=maxf(R,maxf(absf(p.x),absf(p.y)))
		c.size=R*2.04; c.far=100
		for i in 3: await get_tree().process_frame
		await RenderingServer.frame_post_draw; vp.get_texture().get_image().save_png(out+"/"+k+".png"); n.queue_free(); await get_tree().process_frame
	print("icons ok"); get_tree().quit()
