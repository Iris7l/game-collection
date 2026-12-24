extends "res://test/base.gd"
func run()->void:
	# 1. 合成链可达性：从能挖/能掉落的东西出发推导
	var got:={}; var src:={}
	var all:=[]; for r in D.recipes:
		if not D.items.has(r.o): print("配方产物不存在 ",r.o)
		for n in r.need: if not D.items.has(n[0]): print("材料不存在 ",n[0]," in ",r.o)
	for id in D.items:
		if D.items[id].icon[0] in "#@": continue
		if D.t("i_"+D.items[id].icon)==null and D.t(D.items[id].icon)==null: print("缺图标 ",id," ",D.items[id].icon)
	for k in D.ene: for q in D.ene[k].get("drop",[]): src[q[0]]=1; if not D.items.has(q[0]): print("掉落不存在 ",k,q)
	for k in D.bosses: for q in D.bosses[k].drop: src[q[0]]=1; if not D.items.has(q[0]): print("掉落不存在 ",k,q)
	for k in g.ui.SHOP: for q in g.ui.SHOP[k]: if not D.items.has(q[0]): print("商店物品不存在 ",k,q)
	for k in D.objs: 
		var dr=D.objs[k].get("drop",[]); 
		if dr is Array: for q in dr: if q is Array: src[q[0]]=1; if not D.items.has(q[0]): print("物件掉落不存在 ",k,q)
	await g.new_game(99); var w=g.world; g.god=true; g.ui.mode=""
	var cntt:={}; for i in w.tile.size(): cntt[w.tile[i]]=cntt.get(w.tile[i],0)+1
	for t in cntt: var td=D.tdrop(t); if td is String and td!="": src[td]=1
	var oc:={}; for o in w.objs.values() if w.objs is Dictionary else w.objs: oc[o.k]=oc.get(o.k,0)+1
	print("物件 ",oc); print("地块 ",cntt)
	src["bomb"]=1; src["life"]=1; src["wood"]=1; var ch:=true
	while ch:
		ch=false; for r in D.recipes: if not src.has(r.o) and r.need.all(func(n): return src.has(n[0])): src[r.o]=1; ch=true
	for r in D.recipes: if not src.has(r.o): print("做不出 ",r.o," 缺 ",r.need.filter(func(n): return not src.has(n[0])).map(func(n): return n[0]))
	# 2. 存档往返
	g.pl.add("sword_iron",1,3,true); g.pl.coins=77; g.embers[0]=true; var h1:=hash(w.tile); var inv1:=str(g.pl.inv); var on=(w.objs as Variant).size(); g.save_game(); g.pl.coins=0; g.embers[0]=false; g.load_game(); print("存档: 地形",hash(g.world.tile)==h1," 背包",str(g.pl.inv)==inv1," 钱",g.pl.coins," 火种",g.embers," 物件",on,"=",g.world.objs.size())
	var f:=FileAccess.open("user://world.sav",FileAccess.READ); print("存档大小 ",f.get_length() if f else -1, DirAccess.get_files_at("user://"))
	get_tree().quit()
