extends Node3D
## 试景：godot --path . res://tests/look.tscn -- ch=0 dist=34 tod=.45 paint=1 out=shots/a.png
var A:={"ch":"0","dist":"34","tod":"0.45","paint":"1","out":"shots/look.png","x":"48","z":"48","snow":"0","autumn":"0","spring":"0","mode":"town","rain":"0","yaw":"0"}
func _ready():
	for a in OS.get_cmdline_user_args(): var p=a.split("="); if p.size()==2: A[p[0]]=p[1]
	var c=D.CH[int(A.ch)]; var w=W.new(); w.setup(c.kind,c.seed,c.river_w); w.gen(); print("trees ",w.trees0)
	var cam=Cam.new(); cam.w=w; add_child(cam); cam.edge=false; var sk=SkyLight.new(); add_child(sk); sk.tod=float(A.tod); sk.snow=float(A.snow); sk.autumn=float(A.autumn); sk.spring=float(A.spring)
	var x0=int(float(A.x)); var z0=int(float(A.z)); var list=[]
	if A.mode=="town":
		var r=RandomNumberGenerator.new(); r.seed=3; var pool=["house1a","house1b","house1c","house2a","house2b","house2c","house3a","house3b","house3c","house4a","house4b"]
		for gx in range(-3,4): for gz in range(-3,4):
			var x=x0+gx*3; var y=z0+gz*3; var ok=true
			for j in 3: for i in 3: if W.inb(x+i,y+j) and w.water[W.idx(x+i,y+j)]: ok=false
			if not ok or w.span(x,y,2,2)>0.9: continue
			for j in 3: for i in 3: w.tree[W.idx(x+i,y+j)]=0
			var h=w.flatten(x,y,2,2); list.append([pool[r.randi()%pool.size()],Vector3(x+1,h,y+1)])
			for i in 3: w.road[W.idx(x+i,y+2)]=1
			w.road[W.idx(x+2,y)]=1; w.road[W.idx(x+2,y+1)]=1
	elif A.mode=="sheet":
		var n=0; var dir=DirAccess.get_files_at("res://assets/models")
		for f in dir:
			if not f.ends_with(".glb"): continue
			var nm=f.get_basename(); var x=x0-22+(n%12)*4; var y=z0-14+(n/12)*5; n+=1; list.append([nm,Vector3(x,w.h_at(Vector2(x,y)),y)])
		w.tree.fill(0)
	elif A.has("m"):
		w.tree.fill(0); var i=0; for nm in A.m.split(","): list.append([nm,Vector3(x0+i*float(A.get("sp","3")),w.h_at(Vector2(x0,z0)),z0)]); i+=1
	var tv=TerrainView.new(); add_child(tv); tv.setup(w)
	if float(A.paint)>0: tv.paint_circle(Vector2(x0,z0),float(A.get("pr","60")),float(A.paint)); pass
	for l in list:
		if l[0].begins_with("house"): tv.set_glow(Vector2(l[1].x,l[1].z+0.9),2.2,0.6)
		var mi=MeshInstance3D.new(); mi.mesh=TerrainView.m(l[0]); mi.position=l[1]; add_child(mi)
		if l[0].begins_with("t_"): mi.material_override=tv.lmat(l[0])
		elif l[0].begins_with("p_") or l[0].begins_with("a_"): mi.material_override=TerrainView.smat("person")
		else: mi.material_override=TerrainView.smat("kit"); mi.set_instance_shader_parameter("lit",1.0)
	tv.step_paint(1,true)
	cam.jump(Vector2(x0,z0)); cam.t_dist=float(A.dist); cam.t_yaw=float(A.yaw); cam.zoom(1.0); if A.has("pitch"): cam.t_pitch=float(A.pitch)
	cam._process(0.01); cam.snap(); sk.apply(cam,float(A.rain),0.0)
	for i in 4: await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(A.out); print("saved ",A.out," draw=",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," prim=",Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)); get_tree().quit()
