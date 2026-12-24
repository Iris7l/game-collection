extends "res://test/click.gd"
# 只用真实的键鼠输入，照着引导一步步玩
func kd(k:int,d:bool)->void: var e:=InputEventKey.new(); e.physical_keycode=k; e.keycode=k; e.pressed=d; Input.parse_input_event(e)
func mb(p:Vector2,d:bool,b:=1)->void: mo(p); var e:=InputEventMouseButton.new(); e.button_index=b; e.pressed=d; e.position=p; e.global_position=p; Input.parse_input_event(e)
func scr(w:Vector2)->Vector2: return w-g.cam
func walk(x:float,mx:=900)->void: # 走到世界坐标 x
	var n:=0; var lx:=0.0
	while absf(g.pl.p.x-x)>10 and n<mx:
		var r:bool=x>g.pl.p.x; kd(KEY_D,r); kd(KEY_A,not r); if n%20==0: kd(KEY_SPACE,absf(g.pl.p.x-lx)<6); lx=g.pl.p.x
		if n%20==14: kd(KEY_SPACE,false)
		await fr(1); n+=1
	kd(KEY_D,false); kd(KEY_A,false); kd(KEY_SPACE,false); await fr(3)
var last := ""; var t0 := 0.0
func step_(n:String)->void:
	for i in 150: await fr(1); if g.ui.tut()!=last: break
	print("%5.0f 秒  完成 %s，进入 %s"%[g.clock-t0,last,g.ui.tut()]); last=g.ui.tut(); await fr(4); await shot("n_"+last)
func run()->void:
	seed(3); DirAccess.remove_absolute("user://world.sav"); await fr(5); await cl(Vector2(480,283)); for i in 300: await fr(1); if g.state=="play": break
	for i in 8: await cl(Vector2(480,400)); 
	await fr(10); t0=g.clock; last=g.ui.tut(); print("起步 ",last); await shot("n_move")
	kd(KEY_A,true); await fr(80); kd(KEY_SPACE,true); await fr(10); kd(KEY_SPACE,false); kd(KEY_A,false); await step_("")
	await key(KEY_3)
	for k in 3:
		if g.pl.count("wood")>=10: break
		await fr(35); var q:Vector2=g.ui.tutw; await walk(q.x-26); mb(scr(q),true)
		for i in 400: await fr(1); mo(scr(q)); if g.ui.tutw.distance_to(q)>40: break
		await fr(1); print("  按下 ",Input.is_mouse_button_pressed(1)," use ",g.pl.use," 离 ",(q-g.pl.p).round()); mb(scr(q),false); await fr(90); await walk(q.x+70); await walk(q.x-70); print("   木材 ",g.pl.count("wood")," 目标距离 ",(q-g.pl.p).round()," 鼠标差 ",(g.mouse-q).round()," 手上 ",g.pl.held().get("n")," 遮挡 ",g.ui.capture," 选格 ",g.smart(Vector2i(floori(q.x/16),floori(q.y/16)))," 物 ",g.world.obj_at(int(q.x/16),int(q.y/16)).get("hp"))
	if g.pl.count("wood")<10: get_tree().quit(); return
	await step_(""); await key(KEY_TAB); await fr(30); await shot("n_bench_inv"); var c:=Vector2(12+1+18,254+26+18); print("   第一格是 ",g.ui.cans[0][0].o); await cl(c); await step_("")
	print("   手上 ",g.pl.held().get("n","空")," 界面 '",g.ui.mode,"'"); mo(scr(g.pl.p+Vector2(48,0))); await fr(6); await shot("n_put_ghost"); await cl(scr(g.pl.p+Vector2(48,0))); await step_("")
	var wb:={}; for o in g.world.objs.values(): if o.k=="workbench" and o.get("mine",false): wb=o
	print("   工作台 ",not wb.is_empty()); var wp:=Vector2(wb.x*16+12,wb.y*16+8); mo(scr(wp)); await fr(5); await shot("n_near_hover"); await cl(scr(wp),2); await fr(5); await step_(""); await key(KEY_TAB)
	await key(KEY_4); await cl(scr(g.pl.p+Vector2(-30,10))); print("   火把 界面 '",g.ui.mode,"' 手上 ",g.pl.held().get("n")," 提示 ",g.ui.toasts," use ",g.pl.use," 遮挡 ",g.ui.capture," 数 ",g.pl.count("o_torch")," 位置 ",g.fit(Vector2i(floori(g.mouse.x/16),floori(g.mouse.y/16)),D.items.o_torch)); await step_(""); if last=="torch": get_tree().quit(); return
	await key(KEY_2); await walk(g.pl.p.x-90)
	for d in 90:
		if g.pl.count("stone")>=20: break
		var q:Vector2=g.pl.p+Vector2([-5,5,-5][d%3],27); mb(scr(q),true); for i in 30: mo(scr(g.pl.p+Vector2([-5,5,-5][d%3],27))); await fr(1)
		mb(scr(q),false)
	print("   石头 ",g.pl.count("stone")," 深度 ",int(g.pl.p.y/16)-146); await step_("")
	g.pl.p=wp+Vector2(-20,-14); g.pl.v=Vector2.ZERO; g.snap_cam(); await fr(30); print("   （传送回工作台）木材 ",g.pl.count("wood")," 火把 ",g.pl.count("o_torch"))
	if g.pl.count("wood")<4: g.pl.add("wood",8)
	await cl(scr(wp),2); await fr(30); await shot("n_furn_inv"); print("   第一格是 ",g.ui.cans[0][0].o," 可做 ",g.ui.cans[0][1]); await cl(c); await fr(5); print("   手上 ",g.pl.held().get("n","空")); await cl(scr(g.pl.p+Vector2(-50,0))); await step_("")
	await walk(g.world.sites.home.x*16.0,1500); await fr(420); await step_("")
	var e=g.npcs[0]; mo(scr(e.p)); await fr(3); await key(KEY_F); await fr(3); print("   对话 ",g.ui.mode); await key(KEY_ESCAPE); await step_(""); get_tree().quit()
