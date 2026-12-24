extends "res://test/base.gd"
# 居民与怪物的行走：统计推墙时间、怪物进屋、夜里是否到家
func run()->void:
	seed(9); await g.new_game(4242); g.ui.mode=""; g.set_process(false); g.god=true; var w=g.world; var hm:Vector2i=w.sites.home
	for k in ["trader","smith","healer","miner","guard"]: g.add_npc(k)
	g.npcs[1].p=Vector2(1023*16+8,146*16-20) # 一个在小屋右侧
	g.npcs[0].p=Vector2(hm)*16+Vector2(60,-20)
	g.pl.p=Vector2(hm.x*16,hm.y*16-20); var push:={}; var tot:=0; var ins:=0; var mobs:=0; var bed:=0; var bedn:=0; var last:={}; var worst:={}; var run_:={}
	var inp:={"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":false,"usep":false,"alt":false}
	var kin:={}; var seen:={}; var dis:={}; var us:=0; var steps:=60*60*int(OS.get_environment("M") if OS.has_environment("M") else "20")
	for i in steps:
		var t0:=Time.get_ticks_usec(); g.clock+=1/60.0; g.step(1/60.0,inp); us+=Time.get_ticks_usec()-t0; g.pl.hp=g.pl.maxhp(); g.night_event=false
		if i%240==0: g.enemies=g.enemies.filter(func(e): return absf(e.p.x/16-hm.x)<40)
		if i%240==0 and g.enemies.size()<9: g.enemies.append(g.mk(["skel","slime","bat","zombie","ghost","skelwar"][i/240%6] if D.ene.has(["skel","slime","bat","zombie","ghost","skelwar"][i/240%6]) else "skel",Vector2((hm.x+(14 if randf()<.5 else -14))*16,hm.y*16-40)))
		if i%6==0:
			tot+=1
			for n in g.npcs:
				var q:Vector2=last.get(n.k,Vector2.INF); if n.get("want",n.walk)!=0 and absf(q.x-n.p.x)<.3 and absf(q.y-n.p.y)<30: push[n.k]=push.get(n.k,0)+1; run_[n.k]=run_.get(n.k,0)+1; worst[n.k]=maxi(worst.get(n.k,0),run_[n.k])
				else: run_[n.k]=0
				if q.x<1e8: dis[n.k]=dis.get(n.k,0.0)+q.distance_to(n.p)
				last[n.k]=n.p
			for e in g.enemies: mobs+=1; if e.p.x/16-hm.x>-4 and e.p.x/16-hm.x<5 and e.p.y/16>hm.y-5 and e.p.y/16<hm.y: ins+=1; kin[e.k]=kin.get(e.k,0)+1; if not seen.has(e): seen[e]=true; print("safe",g.safe.size()," t",g.npc_t," "); print(e.k," 进屋 ",(e.p/16-Vector2(hm)).round()," 门 ",w.obj_at(hm.x-5,hm.y-2).get("open"),w.obj_at(hm.x+5,hm.y-2).get("open")," 秒",i/60)
			if g.time>.80 or g.time<.15: bedn+=1; if absf(g.npcs[0].p.x/16-hm.x)<5 and absf(g.npcs[0].p.y/16-hm.y)<6: bed+=1
		if i%1200==0: await get_tree().process_frame
	print("天数 ",g.day," 每步 %.2f ms"%(us/1000.0/steps))
	for n in g.npcs: print(D.NPCS[n.k].n," 走了 %d 格"%(dis.get(n.k,0)/16)," 推墙占比 %.1f%% 最长连续 %.0f 秒"%[100.0*push.get(n.k,0)/tot,worst.get(n.k,0)*.1])
	print("怪物在小屋内的时间占比 %.1f%%"%(100.0*ins/maxi(1,mobs)),"  守灯人夜里在屋内 %.0f%%"%(100.0*bed/maxi(1,bedn))); get_tree().quit()
