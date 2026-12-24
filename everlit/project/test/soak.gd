extends "res://test/base.gd"
# 乱走乱挖乱打 20 分钟，看有没有报错、单步耗时
func run()->void:
	var sd:=int(OS.get_environment("SEED")); seed(sd); await g.new_game(sd); g.ui.mode=""; g.set_process(false); g.god=true; var w=g.world; var spots:=[w.sites.tower]; for k in D.BORDER: spots.append(w.sites[k])
	for x in [220,600,1500,1800]: spots.append(Vector2i(x,w.surf[x]-2))
	for id in ["pick_ember","bomb","sword_dawn","staff_fire","spore_staff","bow_dawn","o_torch","p_heal","hook2","crystal_bow"]: if D.items.has(id): g.pl.add(id,20,0,true)
	var ku:={}; var tm:=0; var worst:=0; var t0:=Time.get_ticks_msec()
	for i in 24000:
		if i%1200==0: var s=spots[(i/1200)%spots.size()]; g.pl.pos_reset(Vector2i(s)); g.pl.sel=randi()%10
		if i%180==0: g.pl.sel=randi()%10; g.mouse=g.pl.p+Vector2.from_angle(randf()*TAU)*randf_range(10,90)
		if i%900==0: g.pl.throw_hook(g.mouse)
		if i%7==0: g.ui.capture=false
		var inp:={"x":signf(sin(i*.004+sd)),"jp":i%50==0,"jh":i%50<20,"down":i%400<20,"dash":i%160==0,"use":true,"usep":i%30==0,"alt":i%300==0}
		var a:=Time.get_ticks_usec(); g.step(1/60.0,inp); a=Time.get_ticks_usec()-a; worst=maxi(worst,a); tm+=a; g.pl.hp=g.pl.maxhp(); g.pl.dead=0; g.ui.mode=""
		for e in g.enemies: ku[e.k]=1
		if not g.world.inside_ok(g.pl.p) if g.world.has_method("inside_ok") else false: print("出界")
		if Time.get_ticks_msec()-t0>48000: print("停在 ",i); break
	print("种子%d 平均每步 %.2f ms 最差 %.1f ms 天数%d 见过怪物 %s 粒子%d 掉落%d"%[sd,tm/24000.0/1000,worst/1000.0,g.day,ku.keys(),g.parts.size(),g.drops.size()]); get_tree().quit()
