extends "res://test/base.gd"
var fail := 0
func ck(n:String,ok:bool,ex="")->void: print("通过 " if ok else "失败 ",n," ",ex); fail+=0 if ok else 1
func st(n:int,o:={})->void:
	for i in n: g.ui.capture=false; var d:={"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":false,"usep":false,"alt":false}; d.merge(o,true); g.step(1/60.0,d); g.enemies=[]
func rec(id:String)->Dictionary:
	for r in D.recipes: if r.o==id: return r
	return {}
func run()->void:
	await g.new_game(31); g.ui.mode=""; g.set_process(false); var w=g.world; var p=g.pl; st(30)
	ck("出生点站在地上",p.floor_ and not w.solid(int(p.p.x/16),int(p.p.y/16)))
	# 走路
	var x0=p.p.x; st(60,{"x":-1.0}); ck("一秒走动距离",x0-p.p.x>100,x0-p.p.x); var y0=p.p.y; var top=y0; 
	for i in 40: st(1,{"jp":i==0,"jh":true}); top=minf(top,p.p.y)
	ck("跳跃高度（格）",(y0-top)/16>3.2,(y0-top)/16); st(40)
	# 砍树
	var tr={}; for o in w.objs.values(): if o.k=="tree" and absi(o.x-1000)<150 and o.sp in ["oak","birch","spruce"] and (tr.is_empty() or absi(o.x-1000)<absi(tr.x-1000)): tr=o
	p.pos_reset(Vector2i(tr.x+2,tr.y+tr.h)); st(20); p.sel=2; g.mouse=Vector2(tr.x*16+8,(tr.y+tr.h-2)*16); var n:=0
	while w.objs.has(tr.id) and n<1500: st(1,{"use":true,"usep":true}); n+=1
	st(150); for i in 60: st(4,{"x":-1.0 if i<30 else 1.0})
	ck("砍倒一棵树用时（秒）",n<500,n/60.0); ck("得到木头",p.count("wood")>=8,p.count("wood"))
	p.add("wood",150); p.add("stone",60); p.add("gel",30)
	ck("做工作台",g.ui.craft(rec("o_workbench"))); ck("做不了铁剑",not g.ui.craft(rec("sword_iron")))
	# 平地造屋
	var bx:=0
	for x in range(930,1200): 
		var ok:=true; for a in 14: if w.surf[x+a]!=w.surf[x] or not w.solid(x+a,w.surf[x]): ok=false
		if ok and absi(x-1000)>40: bx=x; break
	if bx==0: bx=940
	var gy:int=w.surf[bx]; for o in w.objs.values().duplicate(): if o.x+o.w>bx-1 and o.x<bx+14 and o.y>gy-14 and o.y<gy+1: w.del_obj(o.id)
	for a in 14:
		w.set_t(bx+a,gy,1)
		for b in range(1,8): w.set_t(bx+a,gy-b,0)
	p.pos_reset(Vector2i(bx+6,gy)); st(20); var wi:=func(id):
		for i in p.inv.size(): if p.inv[i] and p.inv[i].id==id: return i
		return -1
	p.sel=wi.call("wood"); var tc:=Vector2i(bx+8,gy-1); g.mouse=Vector2(tc)*16+Vector2(8,8); var c0=p.count("wood"); st(12,{"use":true,"usep":true}); ck("摆放方块",w.gt(tc.x,tc.y)==19 and p.count("wood")==c0-1,[w.gt(tc.x,tc.y),c0-p.count("wood")])
	w.set_t(tc.x,tc.y,0)
	for b in range(1,7): for a in 12: 
		var wal:=a==0 or a==11 or b==6
		if wal and not (a==11 and b<4): w.set_t(bx+a,gy-b,19)
		elif not wal: w.set_w(bx+a,gy-b,19)
	for q in [["o_door",bx+11],["o_workbench",bx+2],["o_chair",bx+5]]: p.add(q[0],1); p.sel=wi.call(q[0]); g.mouse=Vector2(q[1]*16+8,(gy-1)*16+8); st(20,{"use":true,"usep":true}); ck("摆放 "+q[0],p.count(q[0])==0)
	p.add("o_torch",3); p.sel=wi.call("o_torch"); g.mouse=Vector2((bx+6)*16+8,(gy-4)*16+8); st(12,{"use":true,"usep":true}); ck("屋子合格",g.find_rooms().size()>=1,g.find_rooms())
	p.coins=60; st(400); ck("旅商来了",g.npcs.any(func(z): return z.k=="trader")); st(400); ck("旅商搬进新屋",g.npcs.any(func(z): return z.k=="trader" and z.home.x>0),g.npcs.map(func(z): return [z.k,z.home]))
	# 挖矿
	p.sel=1; p.pos_reset(Vector2i(bx-6,w.surf[bx-6])); st(20); var hx:=int(p.p.x/16); var hy:=int(p.p.y/16)+2; g.mouse=Vector2(hx*16+8,hy*16+8); n=0
	while w.solid(hx,hy) and n<600: st(1,{"use":true,"usep":true}); n+=1
	ck("挖一格土用时（秒）",n<60,n/60.0)
	# 火种与塔
	p.add("flame1",1); p.pos_reset(Vector2i(w.sites.tower.x,w.sites.tower.y)); st(20); g.mouse=Vector2(w.sites.tower)*16-Vector2(0,30); g.interact(); ck("火种归位",g.embers[0]); st(300); ck("铁匠来了",g.npcs.any(func(z): return z.k=="smith"))
	# 死亡
	p.ifr=0; g.god=false; p.hurt(9999,p.p,"测试"); ck("死亡",p.dead>0); st(400); ck("重生",p.dead<=0 and p.hp>0,p.hp)
	# 升级、宝箱
	var ch={}; for o in w.objs.values(): if o.get("wild",false): ch=o; break
	p.pos_reset(Vector2i(ch.x-1,ch.y+ch.h)); g.mouse=Vector2(ch.x*16+8,ch.y*16+8); g.interact(); ck("开箱",g.ui.mode=="chest" and ch.inv.any(func(s): return s!=null),ch.inv.filter(func(s): return s!=null).map(func(s): return s.id)); g.ui.close()
	# 一天的长度
	var t0=g.time; st(600); print("一天约 %.1f 分钟"%(10/(g.time-t0)/60)); g.ui.goal_check(); print("目标 ",g.goal," 失败数 ",fail); get_tree().quit()
