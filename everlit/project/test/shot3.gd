extends "res://test/boss.gd"
func run()->void:
	await g.new_game(4242); g.ui.mode=""; g.god=true; var w=OS.get_environment("W").split(",")
	for k in w:
		g.bosses=[]; g.projs=[]; g.enemies=[]; g.motes=[]; g.time=.8 if k=="eater" else .4; var c:Array=S[k]; var p=g.pl
		p.inv[0]={"id":c[0][0],"c":1,"pre":0}; p.inv[1]={"id":c[0][1],"c":1,"pre":0}; p.inv[2]={"id":"arrow","c":900,"pre":0}
		for sl in ["head","body","legs"]: p.eq[sl]={"id":c[1]+"_"+sl,"c":1,"pre":0}
		p.pos_reset(g.world.sites[k]+Vector2i(8,-1)); g.snap_cam(); g.zone=g.zone_at(p.p); g.summon(k,false); g.bot=bot
		for i in 3: await fr({"eater":55,"worm":75}.get(k,60)); g.ui.ban=[]; await fr(1); await shot("b_%s%d"%[k,i])
	get_tree().quit()
