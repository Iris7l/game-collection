extends "res://test/base.gd"
func cave(z:String,y0:int,y1:int,x0:int,x1:int)->Vector2i:
	var w=g.world; var best:=Vector2i(x0,y0); var bs:=-1.0
	for k in 4000:
		var x:=randi_range(x0,x1); var y:=randi_range(y0,y1); if w.solid(x,y) or not w.solid(x,y+1) or g.zone_at(Vector2(x,y)*16)!=z: continue
		var c:=0.0; for a in range(-18,19,3): for b in range(-10,3,2): if w.gt(x+a,y+b)==0: c+=1
		if c>60: c=60-(c-60)
		if c>bs: bs=c; best=Vector2i(x,y)
	return best
func run()->void:
	seed(5); await g.new_game(777); var w=g.world; g.god=true; g.ui.mode=""; g.ui.intro_i=0; var P:=[]
	var sn:=0; var de:=0; for x in range(60,1940): if w.biome[x]==1: sn=x
	for x in range(1940,60,-1): if w.biome[x]==2: de=x
	P.append(["snow",Vector2i(sn-200,w.surf[sn-200]-1)]); P.append(["desert",Vector2i(de+200,w.surf[de+200]-1)]); P.append(["forest",Vector2i(860,w.surf[860]-1)])
	for z in [["cave",190,300,300,1600],["ice",190,420,60,1940],["sand",190,420,60,1940],["fungus",330,460,600,1500],["crystal",500,610,200,1800],["magma",650,780,200,1800]]: P.append([z[0],cave(z[0],z[1],z[2],z[3],z[4])])
	for q in P:
		go(q[1].x,q[1].y); g.pl.face=1; g.enemies=[]; g.pl.sel=3; for i in 80: g.step(1/30.0,{"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":false,"usep":false,"alt":false})
		var zz:=0
		for k in D.ene: if q[0] in D.ene[k].get("zone",[]) and zz<3: g.enemies.append(g.mk(k,g.pl.p+Vector2(60+zz*50,-30))); zz+=1
		await fr(25); g.ui.ban=[]; await fr(1); await shot("z_"+q[0])
	get_tree().quit()
