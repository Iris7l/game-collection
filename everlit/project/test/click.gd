extends "res://test/base.gd"
func mo(p:Vector2)->void: var e:=InputEventMouseMotion.new(); e.position=p; e.global_position=p; Input.parse_input_event(e); get_viewport().warp_mouse(p)
func cl(p:Vector2,b:=1)->void:
	mo(p); await fr(2)
	for d in [true,false]: var e:=InputEventMouseButton.new(); e.button_index=b; e.pressed=d; e.position=p; e.global_position=p; Input.parse_input_event(e); await fr(2)
func key(k:int,n:=2)->void:
	for d in [true,false]: var e:=InputEventKey.new(); e.physical_keycode=k; e.keycode=k; e.pressed=d; Input.parse_input_event(e); await fr(n if d else 2)
func run()->void:
	DirAccess.remove_absolute("user://world.sav"); await fr(5); print("状态 ",g.state)
	await cl(Vector2(480,283)); 
	for i in 200: await fr(1); if g.state=="play": break
	print("进入游戏 ",g.state," ",g.ui.mode); g.god=true
	for i in 8: await cl(Vector2(480,400))
	print("开场后 mode='",g.ui.mode,"'"); await fr(20); await shot("c_start")
	var x=g.pl.p.x; await key(KEY_D,20); print("按 D 移动 ",g.pl.p.x-x)
	await key(KEY_TAB); print("背包 ",g.ui.mode); g.pl.add("wood",40,0,true); await fr(30)
	await cl(Vector2(12+38*2+18,254+26+18)); print("点制作后 ",g.pl.inv.filter(func(s): return s!=null).map(func(s): return [s.id,s.c]))
	await cl(Vector2(12+18,28)); print("拿起 ",g.ui.cur); await cl(Vector2(13+38*3+18,60+18)); print("放下 ",g.ui.cur," 格13 ",g.pl.inv[13])
	await fr(2); mo(Vector2(12+38+18,28)); await fr(4); await shot("c_tip"); await key(KEY_ESCAPE); print("关背包 '",g.ui.mode,"'")
	await key(KEY_M); await fr(3); await shot("c_map"); await key(KEY_M); await key(KEY_ESCAPE); print("暂停 ",g.ui.mode," ",g.ui.paused); await shot("c_pause")
	await cl(Vector2(480,270-103+26+34+12)); print("设置 ",g.ui.mode); await shot("c_opt"); await cl(Vector2(480,270-95+152)); await cl(Vector2(480,270-103+26+68+12)); await fr(30); print("说明 ",g.ui.mode); await shot("c_help"); g.ui.close()
	for s in ["trader","smith"]:
		g.add_npc(s); var n=g.npcs[-1]; n.p=g.pl.p+Vector2(40,0); await fr(3); g.ui.talk(n); g.ui.mode="shop" if s=="trader" else "reforge"; g.pl.coins=5000; g.pl.sel=1; g.pl.inv[1]={"id":"sword_iron","c":1,"pre":2}; await fr(4); await shot("c_"+s); g.ui.close()
	g.letters=[0,1,2]; g.ui.mode="letters"; g.ui.csel=1; await fr(4); await shot("c_letters"); g.ui.close()
	g.ui.mode="end"; g.ui.endt=3.0; await fr(3); await shot("c_end"); get_tree().quit()
