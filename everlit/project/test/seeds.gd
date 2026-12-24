extends "res://test/base.gd"
func run()->void:
	var k0:=int(OS.get_environment("K")); g.set_process(false)
	for sd in range(k0,k0+7):
		await g.new_game(sd*977+5); var w=g.world; var s=w.sites; var bad:=[]; var p=g.pl
		if w.solid(int(p.p.x/16),int(p.p.y/16)): bad.append("出生卡住")
		var cc:={}; for t in w.tile: cc[t]=cc.get(t,0)+1
		for t in [[25,900],[26,900],[27,250],[29,200],[30,200],[31,200]]: if cc.get(t[0],0)<t[1]: bad.append("矿少%s=%d"%[D.TN[t[0]],cc.get(t[0],0)])
		var al:={}; var ch:=0; for o in w.objs.values(): 
			if o.k=="altar": al[o.boss]=o
			if o.get("wild",false): ch+=1
		if al.size()<5: bad.append("祭坛%d"%al.size())
		for i in al: var z:String=g.zone_at(Vector2(al[i].x,al[i].y)*16); if z!={0:"forest",1:"ice",2:"fungus",3:"crystal",4:"magma"}[i]: bad.append("祭坛%d在%s"%[i,z])
		var ox:=0; for o in w.objs.values(): if o.y<w.surf[o.x]-60 and o.get("wild",false): ox+=1
		print(sd," 箱",ch," 空岛箱",ox," 问题",bad)
	if k0==0:
		g.ui.mode=""; g.god=true
		for i in 5: g.pl.add("flame%d"%(i+1),1,0,true); g.use_tower()
		g.goal=0; g.pl.add("copperbar",1); g.pl.add("ironbar",1); g.stats={"p_workbench":true,"p_anvil":true}; for k in D.BORDER.slice(0,5): g.boss_kills[k]=1
		g.ui.goal_check(); print("五火种后目标 ",g.ui.GOALS[g.goal][0]," 曜日石 ",g.world.tile.count(32) if g.world.tile is Array else Array(g.world.tile).count(32))
		g.time=.8; g.pl.pos_reset(Vector2i(g.world.sites.tower)); print("召唤 ",g.summon("eater",true)); var b=g.bosses[0]; for i in 200: g.step(1/60.0,g.inputs())
		b.hp=1; g.hit_boss(b,99999,b.p,false); for i in 200: g.step(1/60.0,g.inputs()); if i%50==0: await fr(1)
		print("通关 ",g.won," 掉落 ",g.drops.map(func(d): return d.get("id","?")).slice(0,6)); g.ui._ng(); g.ui.mode=""; print("长夜 ",g.ng); g.save_game(); print("再读 ",g.load_game()," ng=",g.ng," won=",g.won); print("再召唤史莱姆王 ",g.summon("king",false)," 血量 ",g.bosses[0].mhp)
	get_tree().quit()
