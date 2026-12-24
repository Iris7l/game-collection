extends "res://test/base.gd"
func run()->void:
	g.ui.mode="poster"; await fr(5)
	if DisplayServer.get_name()!="headless": await shot("poster"); get_tree().quit(); return
	await g.new_game(777); g.ui.mode=""; g.god=true; var s=g.world.sites
	for q in [["家",s.tower],["菌林",s.myco],["熔心",s.worm]]:
		go(q[1].x+5,q[1].y); await fr(30); g.enemies=[]; for i in 10: g.enemies.append(g.mk("skel",g.pl.p+Vector2(i*20-100,-20)))
		var T:={"step":0,"render":0,"bake":0}; for i in 60:
			var a:=Time.get_ticks_usec(); g.step(1/60.0,g.inputs()); var b:=Time.get_ticks_usec(); g._camera(1/60.0); g._render(1/60.0); T.step+=b-a; T.render+=Time.get_ticks_usec()-b
		var dr:={}; for n in ["back","ents","glow","fx","top"]: g.L[n].draw.connect(func(): pass); 
		var t0:=Time.get_ticks_usec(); await fr(60); print(q[0]," step %.2f render %.2f ms；整帧(含绘制) %.2f ms"%[T.step/60000.0,T.render/60000.0,(Time.get_ticks_usec()-t0)/60000.0])
	g.ui.open_inv(); var t1:=Time.get_ticks_usec(); await fr(60); print("背包打开整帧 %.2f ms"%((Time.get_ticks_usec()-t1)/60000.0)); get_tree().quit()
