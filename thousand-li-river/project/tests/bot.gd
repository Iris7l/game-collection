extends SceneTree
## 无头自动试玩：godot --headless --path . -s tests/bot.gd -- ch=0 years=12 diff=1
var A:={"ch":"0","years":"12","diff":"1","v":"1","sd":"-1","kind":"ford","legacy":"0"}
var s:Sim; var ym:Vector2i; var streets:=[]; var failk:={}; var rsv:=Rect2i(); var rsr:=0; var t0:=0.0; var firsts:={}
func _init():
	for a in OS.get_cmdline_user_args():
		var p=a.split("=")
		if p.size()==2: A[p[0]]=p[1]
	s=Sim.new(); var leg=[]
	for i in int(A.legacy): leg.append(["carts","fish2","apprentice"][i])
	s.start(int(A.ch),int(A.diff),leg,int(A.legacy),int(A.sd),A.kind)
	for b in s.blds.values(): ym=Vector2i(b.x,b.y)
	var T=Time.get_ticks_msec(); reserve(); var nt=0.0; var rep_=0.0
	while s.time<float(A.years)*300.0-float(A.get("cut","0")):
		s.tick(0.5); nt+=0.5
		if nt>=2.0: nt=0.0; think()
		for f in s.fx:
			if f[0]=="note" and f[1] in ["bad","envoy"] and int(A.v)>1: print("   ",f[1]," ",f[2])
			if f[0]=="tier" and f[2]: var h=s.blds.get(f[1]); if h and not firsts.has("t%d"%h.tier): firsts["t%d"%h.tier]=[s.year,s.season,int(s.st)]
			if f[0]=="stage": firsts["st%d"%f[2]]=[s.year,s.season,int(s.st)]
			if f[0]=="win": print("*** 通关 第%d年%s 第%d秒"%[s.year,D.SNAME[s.season],int(s.time)])
		s.fx.clear()
		if s.time-rep_>=75.0: rep_=s.time; if int(A.v)>0: report()
		if s.won and not A.has("save"): break
	if A.has("save"): var f=FileAccess.open(A.save,FileAccess.WRITE); f.store_var(s.save()); f.close()
	report(); print("firsts ",firsts," cards ",s.cards," ms ",Time.get_ticks_msec()-T," notes bad: ",s.log_.filter(func(l): return l[2]=="bad").map(func(l): return l[3]).slice(-6)); var c={}
	for b in s.blds.values(): c[b.k]=c.get(b.k,0)+1
	print(c)
	var mm={}
	for h in hs(): for q in s.next_missing(h)+h.get("miss",[]): mm[q]=mm.get(q,0)+1
	for b in s.blds.values():
		if D.B[b.k].has("wonder") or b.k in ["quarry","dock"]: print("  ",b.k," 期",b.get("stage",-1)," 已备 ",b.get("got",{})," 状态 ",b.st," 人",b.get("wk",[]).size()," 通路",b.conn," 出 ",b.get("n",0))
	print("升级缺口 ",mm," 例 ",hs()[0].upt," ",hs()[0].res.size()," ",hs()[0].foods); quit()
func report():
	var r=s.money_rate(); var g=[]
	for k in s.stock: if s.stock[k]>0.5 or s.fin[k]>0.5: g.append("%s%d(%+d)"%[D.GOODS[k].n,s.stock[k],s.fin[k]-s.fout[k]])
	var bad={}
	for b in s.blds.values(): if b.st!="": bad[b.k+":"+b.st]=bad.get(b.k+":"+b.st,0)+1
	print("%d年%s 人%d 闲%d 民心%d 钱%d(+%d-%d) 名望%d 户%s 峰%.1f 淹%d | %s | %s"%[s.year,D.SNAME[s.season],s.pop,s.idle,s.joy,s.money,r[0],r[1],s.rep,str(s.tcount.slice(1)),s.peak,s.flooded_houses," ".join(g),str(bad)])
func reserve():
	var k=D.CH[s.ch].wonder; var bs=1e9
	for y in range(1,W.N-2): for x in range(maxi(1,ym.x-30),mini(W.N-2,ym.x+30)):
		var d=Vector2(x,y).distance_to(Vector2(ym.x+9,ym.y+7))
		if d>=bs: continue
		if s.w.kind!="delta" and k!="w_bridge" and float(y)>s.w.river_z(x): continue
		var r=s.best_rot(k,x,y,0)
		if s.can_place(k,x,y,r)=="": bs=d; rsr=r; rsv=Rect2i(x,y,0,0)
	rsv.size=s.size(k,rsr); print("预留 ",rsv)
func grid(n:int): # 街网：每 5 行一条横街，每 13 列一条纵街
	var cx=ym.x+1; var cy=ym.y+4; var cells=[]
	for k in range(-n,n+1):
		var y=cy+k*5
		for x in range(cx-7-n*4,cx+8+n*4): cells.append(Vector2i(x,y))
	for m in [-13,0,13]: for y in range(cy-n*5,cy+n*5+1): cells.append(Vector2i(cx+m-3,y))
	for c in cells: if not rsv.has_point(c) and s.tool_ok("road",c.x,c.y)=="" and s.money>140 and s.w.ch(c.x,c.y)>0.16: s.do_tool("road",[c])
func count(k:String)->int:
	var c=0; for b in s.blds.values(): if b.k==k: c+=1
	return c
func near(k:String,score:Callable,R:=26)->bool:
	if D.B[k].has("dep"): R=44
	if failk.get(k,-1.0)>s.time: return false
	if s.why_not(k)!="": return false
	var best=null; var bs=-1e9; var c=Vector2(ym.x+2,ym.y+4)
	for y in range(maxi(1,ym.y-R),mini(W.N-2,ym.y+R)): for x in range(maxi(1,ym.x-R),mini(W.N-2,ym.x+R)):
		var sz=D.B[k].s; var d=Vector2(x,y).distance_to(c)
		if rsv.intersects(Rect2i(x,y,sz[0],sz[1])) or rsv.intersects(Rect2i(x,y,sz[1],sz[0])): continue
		if s.w.kind!="delta" and k!="w_bridge" and (float(y)-s.w.river_z(x))*(ym.y-s.w.river_z(ym.x))<0: continue
		var base=-d+float(score.call(Vector2(x+sz[0]/2.0,y+sz[1]/2.0))); if base<=bs: continue
		if not D.B[k].has("shore") and s.can_place(k,x,y,0)!="": continue
		var rot=0
		if D.B[k].has("shore") or D.B[k].has("wonder"): rot=s.best_rot(k,x,y,0); if s.can_place(k,x,y,rot)!="": continue
		bs=base; best=[x,y,rot]
	if best==null: failk[k]=s.time+60; return false
	var e=s.place(k,best[0],best[1],best[2]); if e!="": return false
	var id=s.nid-1; if not s.blds[id].conn: connect_(s.blds[id])
	return true
func connect_(b):
	var ast=AStarGrid2D.new(); ast.region=Rect2i(0,0,W.N,W.N); ast.diagonal_mode=AStarGrid2D.DIAGONAL_MODE_NEVER; ast.update()
	for y in W.N: for x in W.N:
		var i=W.idx(x,y); var sf=s.w.bid[i]>=0 and s.blds[s.w.bid[i]].k in ["peach","pavilion","garden","mulberry","house"]; var free=s.w.road[i]>0 or s.tool_ok("road",x,y)=="" or sf; ast.set_point_solid(Vector2i(x,y),not free); if free: ast.set_point_weight_scale(Vector2i(x,y),0.4 if s.w.road[i] else (9.0 if sf else 1.0))
	var y0=s.blds[1]; var tgt=null
	for c in s.adj(y0): if W.inb(c.x,c.y) and s.w.road[W.idx(c.x,c.y)]: tgt=c; break
	var best=[]
	for c in s.adj(b): if W.inb(c.x,c.y) and not ast.is_point_solid(c): var p=ast.get_id_path(c,tgt); if p.size()>0 and (best.is_empty() or p.size()<best.size()): best=p
	for c in best: if s.w.bid[W.idx(c.x,c.y)]>=0: s.demolish(c.x,c.y)
	s.do_tool("road",best)
func onroad(p:Vector2,k:String)->float: # 贴路加分
	var sz=D.B[k].s; var x=int(p.x-sz[0]/2.0); var y=int(p.y-sz[1]/2.0)
	for i in sz[0]: for q in [y-1,y+sz[1]]: if W.inb(x+i,q) and s.w.road[W.idx(x+i,q)]: return 0.0
	return -9.0
func hs()->Array: return s.blds.values().filter(func(b): return b.k=="house")
func prod(g:String)->float: # 理论每季产量
	var t=0.0
	for b in s.blds.values():
		var o=D.B[b.k].get("out",{}); if o.has(g): t+=o[g]*D.SEASON/s.cycle(b)*0.8
	if g=="rice": t+=count("farmhouse")*24.0
	return t
func use(g:String)->float:
	var t=0.0
	for b in s.blds.values(): var i=D.B[b.k].get("in",{}); if i.has(g): t+=i[g]*D.SEASON/s.cycle(b)*0.8
	for h in hs(): if g in D.TIERS[h.tier].need: t+=1
	return t
var gn:=0
func think():
	if not s.offers.is_empty(): s.choose_card(s.offers[0][0])
	if not s.ev.is_empty(): for i in 2: if s.opt_ok(i)=="": s.choose_event(i); break
	for i in range(s.orders.size()-1,-1,-1): if s.stock[s.orders[i].g]>=s.orders[i].n: s.fill_order(i)
	if not s.fest.is_empty() and s.fest.at<0 and s.money>250: if not s.hold_fest(false): s.hold_fest(true)
	if s.can_trib() and s.season==2: s.give_trib()
	if gn<4 and s.pop>=[0,16,60,130][gn]: gn+=1; grid(gn)
	var wk=D.CH[s.ch].wonder; if s.why_not(wk)=="" and s.money>160: 
		if s.place(wk,rsv.position.x,rsv.position.y,rsr)=="": connect_(s.blds[s.nid-1]); return
		rsv=Rect2i(); if near(wk,func(p): return 0.0,34): return
	var N=hs().size(); var pop=float(maxi(s.pop,6)); var flat=func(p): return onroad(p,"house")
	var H=func(k): return func(p:Vector2)->float: return onroad(p,k)
	var wneed={}
	for b in s.blds.values(): if b.has("stage") and not b.done:
		for g in D.B[b.k].stages[b.stage][1]:
			if b.got.get(g,0.0)<D.B[b.k].stages[b.stage][1][g] and s.stock[g]<4: wneed[g]=1
	if wneed.has("book"): wneed.paper=1
	if s.has_dock():
		for g in D.GOODS:
			s.trade[g]=[1,maxi(24,int(s.cap*0.45))]
			if g in ["clay","tealeaf","mulberry"]: s.trade[g]=[0,0]
			if g in ["fish","veg"]: s.trade[g]=[1,60]
			if g=="rice": s.trade[g]=[1,110]
			if g in ["wood","brick","stone"]: s.trade[g]=[2,40] if s.money>260 else [1,70]
			if wneed.has(g) and s.money>150: s.trade[g]=[2,12]
	if count("woodcutter")<2+N/6 and s.stock.wood<50: if near("woodcutter",func(p): return trees(p)*0.45+onroad(p,"woodcutter")*0.5): return
	var fp=prod("fish")+prod("veg")*0.75+prod("rice")
	if s.money>120 and failk.get("link",-1.0)<s.time:
		for b in s.blds.values():
			if b.st=="nolink" and D.B[b.k].has("w"):
				failk["link"]=s.time+15
				connect_(b)
				break
	var nw=0
	for b in s.blds.values():
		if b.st=="noworker": nw+=1
	if nw>=3: # 人手不足，先添民居
		if s.food()>pop*0.25 and hs().filter(func(h): return h.res.size()<s.capres(h.tier)-2).size()<4: near("house",func(p): return onroad(p,"house")-abs(p.y-ym.y)*0.2)
	if fp<pop*0.5*1.25+3 and s.idle>0 or (s.food()<pop*0.4 and fp<pop*0.9):
		if s.un.get("shrine",false) and count("garden")<count("fishery")/2: if near("garden",H.call("garden")): return
		if count("fishery")<5: if near("fishery",func(p): return -crowd(p)*8.0): return
		if near("garden",H.call("garden")): return
	var nojob=float(s.idle)
	var vac=0; for h in hs(): vac+=s.capres(h.tier)-h.res.size()
	if vac<4 and nojob<10 and s.food()>pop*0.3: if near("house",func(p): return onroad(p,"house")+minf(4,s.beauty_at(p))*1.0-abs(p.y-ym.y)*0.2): return
	if s.season!=1: for sv in ["well","market","shrine","clinic","stage","academy"]:
		if s.unlocked(sv): var miss=0; var c=Vector2.ZERO
		else: continue
		var ms=hs().filter(func(h): return not s.service_at(sv,s.center(h)))
		var tn={"well":1,"market":1,"shrine":1,"clinic":2,"stage":3,"academy":3}[sv]
		ms=ms.filter(func(h): return h.tier>=tn)
		if (sv in ["stage","academy"] or count(sv)<=1+N/7) and ms.size()>(1 if count(sv)>0 else 0) and blds_pending(sv)==0: if near(sv,func(p): return ms.filter(func(h): return s.center(h).distance_to(p)<=s.radius(sv)).size()*5.0+onroad(p,sv)): return
		if sv in ["stage","academy"] and ms.size()>2 and blds_pending(sv)==0 and failk.get(sv,-1.0)>s.time and failk.get("x"+sv,-1.0)<s.time:
			if clear_for(sv): return
	var chain=[["charcoal",["charcoal"]],["clay",["claypit"]],["brick",["brickkiln"]],["silk",["weaver"]],["mulberry",["mulberry"]],["furniture",["carpenter"]],["wine",["winery"]],["stone",["quarry"]],["tea",["tearoast"]],["tealeaf",["teafarm"]],["porcelain",["dragonkiln"]],["paper",["papermill"]],["book",["bookshop"]]]
	if (nojob>=2 or not wneed.is_empty()) and nw<3:
		for q in chain:
			var g=q[0]; var k=q[1][0]; if not s.unlocked(k): continue
			var want=use(g)*1.15; if g in ["brick"]: want+=8+N*0.7
			if g in ["stone"]: want+=4
			if g in ["silk","furniture","wine","tea","porcelain","book"]: want+=6
			if g=="clay": want+=N*0.6
			if wneed.has(g): want+=5.0
			if g=="clay" or g=="mulberry" or g=="tealeaf": want=maxf(want,3.0)
			if g=="charcoal": want+=N*0.4
			if prod(g)<want: if near(k,func(p): return onroad(p,k)-(4.0 if D.B[k].b[0]<0 and hs().any(func(h): return s.center(h).distance_to(p)<6) else 0.0),40): return
		if count("farmhouse")<1+int(pop/70): if s.season!=2 and farm(): return
		if s.stock.wood<20 and count("woodcutter")<4: if near("woodcutter",func(p): return trees(p)*0.45+onroad(p,"woodcutter")*0.5): return
	if s.unlocked("dock") and count("dock")<1: if near("dock",func(p): return 0.0): return
	if s.unlocked("dock") and count("granary")<1+int(pop/90) and s.money>200: if near("granary",H.call("granary")): return
	if s.money>350: # 造景
		var low=hs().filter(func(h): return h.bty<4 and h.tier>=2)
		if low.size()>0:
			var hc=s.center(low[0]); var k="pavilion" if s.unlocked("pavilion") and s.stock.brick>10 else "peach"; near(k,func(p): return -p.distance_to(hc)*3)
func clear_for(k:String)->bool: # 本岸无空地：拆亭子、花木、菜圃，腾出一块
	if s.why_not(k)!="": return false
	var sz=D.B[k].s; var soft=["peach","pavilion","garden","mulberry","house","woodcutter"]; var g={}; var best=null; var bs=-1.0
	for b in s.blds.values(): var q=s.dims(b) if s.has_method("dims") else D.B[b.k].s; for yy in q[1]: for xx in q[0]: g[Vector2i(b.x+xx,b.y+yy)]=b
	var H=hs().filter(func(h): return h.tier>=3 and not s.service_at(k,s.center(h)))
	for y in range(ym.y-24,ym.y+24): for x in range(ym.x-24,ym.x+24):
		var bad=false; var n=0
		for yy in sz[1]: for xx in sz[0]:
			var c=Vector2i(x+xx,y+yy); if not W.inb(c.x,c.y): bad=true; continue
			var i=W.idx(c.x,c.y); if g.has(c): if g[c].k in soft: n+=1
			if (g.has(c) and not g[c].k in soft) or s.w.road[i] or s.w.water[i] or s.w.field[i]: bad=true
		if bad or n==0 or s.w.span(x,y,sz[0],sz[1])>0.29*maxf(sz[0],sz[1]): continue
		var sc=float(H.filter(func(h): return s.center(h).distance_to(Vector2(x+2,y+1.5))<=s.radius(k)).size())-n*0.3
		if sc>bs: bs=sc; best=Vector2i(x,y)
	if best==null or bs<1: return false
	for yy in sz[1]: for xx in sz[0]: s.demolish(best.x+xx,best.y+yy)
	var e=s.place(k,best.x,best.y,0); if e!="": print("腾地后仍不可建 ",k," ",e); failk["x"+k]=s.time+150; return false
	connect_(s.blds[s.nid-1]); return true
func blds_pending(k):
	var c=0; for b in s.blds.values(): if b.k==k and (b.built<1 or (D.B[k].has("w") and b.wk.is_empty())): c+=1
	return c
func trees(p:Vector2)->float:
	var c=0; for y in range(int(p.y)-6,int(p.y)+7): for x in range(int(p.x)-6,int(p.x)+7): if W.inb(x,y) and s.w.tree[W.idx(x,y)]: c+=1
	return minf(c,60)
func crowd(p:Vector2)->float:
	var c=0.0; for b in s.blds.values(): if b.k=="fishery" and s.center(b).distance_to(p)<8: c+=1
	return c
func farm()->bool:
	var cnt=func(p:Vector2)->float:
		var c=0; for y in range(int(p.y)-5,int(p.y)+6): for x in range(int(p.x)-5,int(p.x)+6): if W.inb(x,y) and s.tool_ok("field",x,y)=="": c+=1
		return minf(c,40)*1.2
	if s.afford({"m":140,"wood":6})!="" or not near("farmhouse",cnt,34): return false
	var b=s.blds[s.nid-1]; var c=s.center(b); var l=[]
	for y in range(int(c.y)-6,int(c.y)+7): for x in range(int(c.x)-6,int(c.x)+7): if not rsv.has_point(Vector2i(x,y)) and s.tool_ok("field",x,y)=="": l.append(Vector2i(x,y))
	l.sort_custom(func(a,q): return Vector2(a).distance_to(c)<Vector2(q).distance_to(c)); s.do_tool("field",l.slice(0,24)); return true
