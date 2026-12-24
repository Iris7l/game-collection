extends "res://test/newbie.gd"
func ck(n:String,ok:bool,ex="")->void: print("通过 " if ok else "失败 ",n," ",ex)
func run()->void:
	seed(5); DirAccess.remove_absolute("user://world.sav"); await g.new_game(4242); g.ui.mode=""; g.god=true; var hm:Vector2i=g.world.sites.home; var p=g.pl; go(985,145); await fr(20)
	# 背包里拿起来点外面
	p.inv[12]={"id":"o_chair","c":2,"pre":0}; await key(KEY_TAB); await fr(3); await cl(Vector2(13+38*2+18,60+18)); ck("从背包拿起",g.ui.cur!=null and g.ui.cur.id=="o_chair",g.ui.cur); await cl(scr(p.p+Vector2(40,6))); await fr(3)
	ck("点外面直接放下",g.stats.has("p_chair") and p.count("o_chair")==1,p.count("o_chair")); ck("背包自动合上",g.ui.mode=="")
	# 右键背包里的家具
	p.inv[13]={"id":"o_table","c":1,"pre":0}; await key(KEY_TAB); await fr(3); await cl(Vector2(13+38*3+18,60+18),2); await fr(3); ck("右键拿到手上",p.held().get("obj","")=="table" and g.ui.mode=="",p.held().get("n","")); await fr(20); await cl(scr(p.p+Vector2(-50,-60))); await fr(3); ck("指着半空也能落到地面",g.stats.has("p_table"))
	# 放不下时有说明
	p.inv[8]={"id":"wood","c":20,"pre":0}; await key(KEY_9); await fr(20); g.ui.toasts=[]; await cl(scr(p.p+Vector2(40,-70))); ck("方块悬空有提示",g.ui.toasts.size()>0,g.ui.toasts); g.ui.toasts=[]; await fr(15); await cl(scr(p.p+Vector2(300,0))); ck("太远有提示",g.ui.toasts.size()>0,g.ui.toasts)
	# 自动门
	go(hm.x-9,hm.y-1); await fr(10); kd(KEY_D,true); for i in 200: await fr(1); if p.p.x/16>hm.x-2: break
	kd(KEY_D,false); var d:Dictionary=g.world.obj_at(hm.x-5,hm.y-2); ck("走进小屋",p.p.x/16>hm.x-4 and p.p.x/16<hm.x+5,p.p.x/16-hm.x); await fr(120); ck("门自己关上",not d.get("open",false)); await shot("n_house")
	# 撞门
	go(hm.x,hm.y-1); g.night_event=true; g.time=.8; g.flags["wasn"]=true; g.npcs[0].p=Vector2(hm)*16-Vector2(0,20); g.enemies=[g.mk("skel",Vector2((hm.x-8)*16,hm.y*16-24))]; g.set_process(false); var t:=0.0
	while t<40 and not d.get("open",false): g.clock+=1/60.0; g.enemies=g.enemies.slice(0,1); g.step(1/60.0,{"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":false,"usep":false,"alt":false}); t+=1/60.0
	ck("无灯之夜一只怪撞开门（秒）",t>8 and t<40,t); g.night_event=false
	# 旧存档
	for o in g.world.objs.values().duplicate(): if o.k=="door" and o.x==hm.x+5: g.world.del_obj(o.id)
	for c in range(1,4): g.world.set_t(hm.x+5,hm.y-c,19)
	g.flags.erase("tut"); g.goal=3; g.bosses=[]; g.save_game(); ck("读旧存档",g.load_game()); ck("旧存档补上东门",g.world.obj_at(hm.x+5,hm.y-2).get("k","")=="door"); ck("老玩家不再看引导",g.ui.tut()==""); get_tree().quit()
