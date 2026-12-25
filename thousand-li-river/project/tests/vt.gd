extends Node3D
## 载入存档渲染：f=存档 x= z= dist= yaw= day= warm=预跑秒数
var A:={"f":"/tmp/c0.sav","out":"shots/v.png","dist":"40","yaw":"0","warm":"25","day":"-1","x":"","z":"","q":"2","all":"0"}
func _ready():
	for a in OS.get_cmdline_user_args():
		var p=a.split("="); if p.size()==2: A[p[0]]=p[1]
	var s=Sim.new(); s.load_from(FileAccess.open(A.f,FileAccess.READ).get_var()); s.w.age
	var c=Cam.new(); add_child(c); c.edge=false; c.lock=true; var sk=SkyLight.new(); add_child(sk); var v=View.new(); add_child(v); v.quality=int(A.q); var t=Time.get_ticks_msec(); v.setup(s,c,sk); print("setup ms ",Time.get_ticks_msec()-t); v.set_process(false)
	if A.has("season"): s.season=int(A.season)
	if A.has("st"): s.st=float(A.st)
	if A.has("fest"): v.festid=int(A.fest); v.festive=60; v._fest_begin()
	if A.all=="1": v.paint_all()
	v.fixday=float(A.day); var y=s.blds[1]; var X=float(A.x) if A.x!="" else y.x+2.0; var Z=float(A.z) if A.z!="" else y.y+6.0
	c.jump(Vector2(X,Z)); c.t_dist=float(A.dist); c.t_yaw=float(A.yaw); c.zoom(1.0)
	if A.has("pitch"): c.t_pitch=float(A.pitch)
	c._process(0.01); c.snap(); var n=int(float(A.warm)*10); t=Time.get_ticks_usec()
	if A.has("freeze"): pass
	for i in n:
		if not A.has("freeze"): s.tick(0.1)
		for f in s.fx: v.handle(f)
		s.fx.clear(); v._process(0.1)
	print("view+sim ms/frame ",(Time.get_ticks_usec()-t)/1000.0/n," agents ",v.ag.size()," boats ",v.boats.size()); v.tv.step_paint(3,true); sk.wet=v.season_now()[0]; sk.apply(c,v.season_now()[0],v.season_now()[1]); c.snap()
	for i in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(A.out); print("draw ",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," prim ",Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)); get_tree().quit()
