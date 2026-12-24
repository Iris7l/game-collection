extends "res://test/base.gd"
func run()->void:
	await g.new_game(777); g.god=true; g.ui.mode=""; go(1012,146); g.pl.sel=3; var x0=g.pl.p.x; g.npcs.clear()
	var i:=0
	for k in D.NPCS: g.npcs.append({"k":k,"p":g.pl.p+Vector2(-190+i*28,0),"v":Vector2.ZERO,"f":1,"st":"idle","t":0.0,"at":0.0,"home":Vector2.ZERO} if g.npcs.is_empty() and false else {}) if false else null; i+=1
	for z in [["p",0],["q",1]]:
		g.enemies=[]; var ks:=D.ene.keys(); for j in 12: var q:int=j+z[1]*12; if q<ks.size(): g.enemies.append(g.mk(ks[q],Vector2(x0-330+j*56,g.pl.p.y-20-(D.ene[ks[q]].h*.5))))
		await fr(8); g.ui.ban=[]; await fr(1); await shot("k_"+z[0])
	get_tree().quit()
