extends "res://test/base.gd"
func run()->void:
	await g.new_game(777); var s:Dictionary=g.world.sites; g.god=true; g.ui.mode="intro"; g.ui.intro_t=2.0; await fr(6); await shot("t_intro"); g.ui.mode=""
	for a in [["copperbar",30],["ironbar",30],["wood",200],["stone",99],["gel",40],["iron_head",1],["iron_body",1],["iron_legs",1],["sword_iron",1],["bow_iron",1],["pick_iron",1],["arrow",200],["cloudjar",1],["ruby",5],["silk",20],["coal",20],["o_workbench",1],["o_anvil",1],["hook",1]]: g.pl.add(a[0],a[1],0,true)
	for i in range(5,40): if g.pl.inv[i] and D.items[g.pl.inv[i].id].t in ["armor","acc","hook"]: g.ui.quick_equip(i)
	go(1003,146); g.world.add_obj("workbench",1024,145,2,1); g.pl.coins=432; g.stats["p_workbench"]=true; await fr(20); g.ui.ban=[]; g.ui.open_inv(); await fr(30); await shot("t_inv"); g.ui.close()
	g.ui.talk(g.npcs[0]); go(1012,146); g.ui._chat(); await fr(60); await shot("t_talk"); g.ui.close()
	go(1000,146); for k in 6: g.enemies.append(g.mk(["slime","wraith","skel","skelwar","bat","raider"][k],Vector2(960+k*16,130)*16)); g.time=.8; g.pl.sel=0; g.pl.inv[0]={"id":"sword_iron","c":1,"pre":0}; await fr(40); g.mouse=g.pl.p+Vector2(50,-10); g.pl.begin(D.items.sword_iron,.34,"slice",g.mouse); await fr(5); await shot("t_fight")
	go(s.mine0.x-8,s.mine0.y); await fr(12); g.ui.ban=[]; g.pl.sel=1; await fr(2); await shot("t_mine")
	g.ui.mode="map"; g.ui.mapz=1.0; g.ui.mapo=Vector2(1000,200); await fr(4); await shot("t_map"); get_tree().quit()
