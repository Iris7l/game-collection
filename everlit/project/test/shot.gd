extends "res://test/base.gd"
func run()->void:
	await fr(5); await shot("s_title"); var t0:=Time.get_ticks_msec(); await g.new_game(12345); print("gen ms ",Time.get_ticks_msec()-t0); g.ui.mode=""; g.god=true
	await fr(12); await shot("s_home"); var s:Dictionary=g.world.sites
	for k in ["king","keeper","myco","golem","worm"]: go(s[k].x+6,s[k].y); await fr(10); await shot("s_"+k)
	g.world.mapimg.fill(Color(0,0,0,1)); for y in World.H: for x in World.W: g.world.reveal(x,y)
	g.world.mapimg.save_png(out+"s_map.png"); get_tree().quit()
