extends Node
## 引导全程实测：只用鼠标事件与镜头，不直接改动模拟
var M:Main; var vp:Viewport
func fr(n:int):
	for i in n: await get_tree().process_frame
func mv(p:Vector2):
	var e=InputEventMouseMotion.new(); e.position=vp.get_final_transform()*p; e.global_position=e.position; Input.parse_input_event(e); Input.flush_buffered_events(); await fr(2)
func bt(p:Vector2,d:bool,b:=1):
	var e=InputEventMouseButton.new(); e.position=vp.get_final_transform()*p; e.global_position=e.position; e.button_index=b; e.pressed=d; Input.parse_input_event(e); Input.flush_buffered_events(); await fr(2)
func click(p:Vector2): await mv(p); await bt(p,true); await bt(p,false)
func ctl(c:Control): await click(c.get_global_rect().get_center()*vp.get_screen_transform().get_scale() if false else c.get_global_transform_with_canvas()*(c.size*0.5))
func scr(x:float,z:float)->Vector2:
	var c:Camera3D=vp.get_camera_3d(); return c.unproject_position(Vector3(x,M.sim.w.hgt_at(x,z) if M.sim.w.has_method("hgt_at") else M.cam.ground(c.unproject_position(Vector3(x,0,z))).y,z))
func aim(x:float,z:float): # 镜头对准后，逐步校正到该格
	M.cam.jump(Vector2(x,z)); M.cam.snap(); await fr(2); var p=Vector2(vp.get_visible_rect().size*0.5)
	for i in 12:
		var g=M.cam.ground(p); var c=vp.get_camera_3d(); var d=c.unproject_position(Vector3(x,g.y,z))-c.unproject_position(g); p+=d
		if d.length()<0.5: break
	return p
func pick(k:String):
	var cat=D.B[k].cat
	if M.ui.cat!=cat: await ctl(M.ui.catb[cat]); await fr(3)
	await ctl(M.ui.itemb[k]); await fr(3)
	if M.tool!=k: print("  !! 点按后手中不是 ",k," 而是 [",M.tool,"]")
func put(k:String,score:Callable)->bool:
	var s=M.sim
	if s.why_not(k)!="": await fr(60); return false
	if M.tool!=k: await pick(k)
	if M.tool!=k:
		print("    开着 ",M.ui.cat," 弹窗 ",M.ui.modals.size()," 解锁 ",s.unlocked(k)," 悬停 ",vp.gui_get_hovered_control()," 钮 ",M.ui.itemb.keys()); return false
	var best=null; var bs=-1e9; var y=s.blds.values()[0]; var c0=s.center(y)
	for z in range(int(c0.y)-28,int(c0.y)+28): for x in range(int(c0.x)-28,int(c0.x)+28):
		var o=Vector2i(x,z); var r=M._rot(o); if s.can_place(k,x,z,r)!="": continue
		var sz=s.size(k,r); var near=false
		for a in range(-1,sz.x+1): for b in range(-1,sz.y+1):
			if (a<0 or a>=sz.x) != (b<0 or b>=sz.y) and W.inb(x+a,z+b) and s.w.road[W.idx(x+a,z+b)]: near=true
		if not near and k!="fishery" and k!="claypit" and k!="woodcutter": continue
		var q=-Vector2(x,z).distance_to(c0)+(4.0 if near else 0.0)+score.call(Vector2(x,z)); if q>bs: bs=q; best=[x,z,r,sz]
	if best==null: print("  !! 找不到可建 ",k); return false
	var n=s.blds.size(); M.rot=best[2]; var p=await aim(best[0]+best[3].x*0.5,best[1]+best[3].y*0.5); await click(p)
	if s.blds.size()==n: print("  !! 点地未建成 ",k," ",best," 鼠标格 ",M.hov," 缘由 ",s.why_not(k)," 木",int(s.stock.wood)," 砖",int(s.stock.brick)," 石",int(s.stock.stone)," 钱",int(s.money)); return false
	return true
func road(a:Vector2,b:Vector2): await pick("road"); var p=await aim(a.x,a.y); await mv(p); await bt(p,true); var q=await aim(b.x,b.y); await mv(q); await fr(2); await bt(q,false)
func _ready():
	get_tree().root.size=Vector2i(1600,900); vp=get_tree().root; M=load("res://scenes/main.tscn").instantiate(); add_child(M); await fr(3); M.begin(0,1); await fr(5)
	while M.ui.modals.size()>0: M.ui.unmodal()
	var s=M.sim; var last=-1; var c0=s.center(s.blds.values()[0]); var guard=0; var t0=0.0; var zero=func(_p): return 0.0
	while s.tut<13 and guard<4000:
		guard+=1; while M.ui.modals.size()>0: M.ui.unmodal()
		if s.tut!=last: print("第%d步 %s  用时%d秒 钱%d 人%d"%[s.tut+1,M.ui.TUT[s.tut][0],int(s.time),int(s.money),int(s.pop)]); last=s.tut; t0=s.time
		await fr(1)
		if s.time-t0>400: print("  !! 卡住 ",s.why_not("brickkiln")," 黏土",s.stock.clay," 闲",s.idle," 粮",int(s.food())," ",s.blds.values().map(func(b): return [b.k,b.get("st",""),b.get("wk",[]).size(),b.get("conn",""),snappedf(b.built,0.1),b.get("eff",0)])); break
		var k=M.ui.TUT[s.tut][3]
		if k!="pop" and k!="end" and Engine.time_scale>1: pass
		match k:
			"cam": await bt(Vector2(800,450),true,MOUSE_BUTTON_WHEEL_UP); await bt(Vector2(800,450),true,MOUSE_BUTTON_WHEEL_UP); await fr(60)
			"road":
				var gy=0; for z in range(int(c0.y),int(c0.y)+8): if s.w.road[W.idx(int(c0.x),z)]: gy=z
				await road(Vector2(c0.x+0.5,gy+0.5),Vector2(c0.x-9.5,gy+0.5)); await road(Vector2(c0.x+0.5,gy+0.5),Vector2(c0.x+9.5,gy+0.5))
				var rz=int(s.w.river_z(int(c0.x))); await road(Vector2(c0.x+0.5,gy+0.5),Vector2(c0.x+0.5,rz-6.5)); await fr(20)
			"flood": await ctl(M.ui.overb.flood); await fr(120)
			"pop":
				if M.ui.cat!="": await bt(Vector2(800,450),true,MOUSE_BUTTON_RIGHT)
				Engine.time_scale=4.0; await fr(30)
				if s.time-t0>75 and s.blds.values().filter(func(b): return b.k=="house").size()<7: await put("house",zero)
			"brick": for q in ["claypit","brickkiln"]: if not s.blds.values().any(func(b): return b.k==q): await put(q,zero)
			"end":
				await fr(30)
			_:
				if s.blds.values().filter(func(b): return b.k==k).size()<(4 if k=="house" else 1): await put(k,zero)
				await fr(10)
	print("引导结束于 %d 秒，步 %d，钱%d 人%d 民心%d"%[int(s.time),s.tut+1,int(s.money),int(s.pop),int(s.joy)]); get_tree().quit()
