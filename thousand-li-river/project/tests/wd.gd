extends Node3D
## 名胜四阶段与完工图
func _ready():
	var s=Sim.new(); s.start(3,1,[],0,777,"coast"); s.pop=400; s.money=99999
	for g in D.GOODS: s.stock[g]=9999.0
	var y=s.blds[1]; var X=y.x-16
	for k in ["w_pagoda","w_library","w_tower"]:
		var done=false
		for yy in range(y.y-14,y.y+14):
			for x in range(X,X+14):
				if not done and s.can_place(k,x,yy,0)=="": s._put(k,x,yy,0,false); done=true; var b=s.blds[s.nid-1]; b.built=1.0; b.stage=3 if k!="w_tower" else 2; b.lab=0.55 if k=="w_tower" else 1.0
		X+=13
	s.w.unlock(0,0,1,1); var c=Cam.new(); add_child(c); c.lock=true; var sk=SkyLight.new(); add_child(sk); var v=View.new(); add_child(v); v.setup(s,c,sk); v.set_process(false); v.fixday=0.42; v.paint_all(); s.st=30; s.season=0
	c.jump(Vector2(y.x+3,y.y-2)); c.t_dist=52; c.zoom(1.0); c.t_pitch=0.46; c.snap()
	for i in 12: v._process(0.1)
	v.tv.step_paint(3,true); c.snap()
	for i in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("res://shots/w.png"); get_tree().quit()
