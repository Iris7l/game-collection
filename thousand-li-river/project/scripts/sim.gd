class_name Sim
extends RefCounted
## 城市模拟：不依赖画面，可由 bot 无头运行。画面与界面从 fx 队列取得事件。
var w:=W.new(); var rng:=RandomNumberGenerator.new(); var ch:=0; var diff:=1; var endless:=false
var time:=0.0; var st:=0.0; var season:=0; var year:=1; var money:=0.0; var stock:={}; var cap:=80.0; var rep:=0; var lvl:=0
var blds:={}; var nid:=1; var people:={}; var npid:=1; var joy:=60.0; var joyt:=0.0; var pop:=0; var idle:=0; var tcount:=[0,0,0,0,0]
var cards:=[]; var offers:=[]; var rerolls:=1; var buffs:=[]; var ev={}; var evt:=95.0; var evseen:=[]; var orders:=[]; var ordt:=60.0; var trib:={}
var trade:={}; var shipt:=30.0; var ships:=[]; var partners:=0; var taxr:=1; var hold_up:=false; var miles:={}; var un:={}; var fest:={}; var festjoy:=0.0; var festt:=0.0
var fin:={}; var fout:={}; var made:={}; var hist:=[]; var histt:=0.0; var peak:=0.0; var fbase:=0.0; var fforest:=0.0; var fcanal:=0.0; var flooded_houses:=0; var harvest:=false; var crop:=1.0
var won:=false; var wonder:=0; var fx:=[]; var acc:=0.0; var dirty:=true; var svcdirty:=true; var rd:=PackedInt32Array(); var link:=PackedByteArray(); var immt:=5.0; var relief_paid:=false; var dawn:=0.0; var lastkind:=""; var tut:=0; var yields:={}; var log_:=[]; var starving:=false; var income:=0.0; var expense:=0.0
const DM:=[0.65,1.0,1.25]
const REPT:=[3,7,12,18,25,33,42,52,63,75,88,102,117,133]
static func dn(k:String)->Dictionary: return D.B[k]
func emit(a:Array): fx.append(a); if fx.size()>900: fx.pop_front()
func note(kind:String,s:String,at=null): emit(["note",kind,s,at]); log_.append([year,season,kind,s]); if log_.size()>60: log_.pop_front()
func start(chapter:int,difficulty:int,legacy:=[],part:=0,sd:=-1,kd:=""):
	ch=chapter; diff=difficulty; partners=part; endless=sd>=0; var c=D.CH[ch]; rng.seed=sd if endless else c.seed+3
	if endless: w.setup(kd,sd,{"ford":5.6,"delta":4.6,"hill":4.4,"coast":10.0}[kd])
	else: w.setup(c.kind,c.seed,c.river_w)
	w.gen(); for g in D.GOODS: stock[g]=0.0; fin[g]=0.0; fout[g]=0.0; made[g]=0.0; trade[g]=[0,20]
	for g in c.start:
		if g=="m":
			money=c.start.m*[1.4,1.0,0.8][diff]
		else:
			stock[g]=float(c.start[g])
	for l in legacy: cards.append(l)
	var p=_yamen_spot(); _put("yamen",p.x,p.y,0,true)
	for i in 7: var q=Vector2i(p.x-1+i-0,p.y+4); if W.inb(q.x,q.y) and w.water[W.idx(q.x,q.y)]==0 and w.bid[W.idx(q.x,q.y)]<0: _road(q.x,q.y)
	refresh(); forecast(); check_unlock(true)
func _yamen_spot()->Vector2i:
	var best=Vector2i(46,30); var bs=-1e9
	for y in range(14,W.N-14): for x in range(24,W.N-28):
		if w.water[W.idx(x,y)]: continue
		var side=float(y)-w.river_z(x); if w.kind!="delta" and side>0: continue
		var d=w.river_d(x+2,y+5); if d<5.0 or d>13.0: continue
		var ok=true
		for j in range(y-1,y+6): for i in range(x-2,x+6): if w.water[W.idx(i,j)] or w.dep[W.idx(i,j)]: ok=false; break
		if not ok: continue
		var s=-w.span(x-2,y-2,9,9)*14.0-absf(x-46)*0.16; for q in [1,2]: s-=minf(_near_dep(x+2,y+2,q),30)*0.35
		s-=absf(w.ch(x+2,y+2)-0.62)*10.0
		if s>bs: bs=s; best=Vector2i(x,y)
	return best
func _near_dep(x:int,y:int,v:int)->float:
	var b=99.0
	for j in range(maxi(0,y-26),mini(W.N,y+26),2): for i in range(maxi(0,x-26),mini(W.N,x+26),2): if w.dep[W.idx(i,j)]==v: b=minf(b,Vector2(i-x,j-y).length())
	return b
# ---------- 修正 ----------
func mod(k:String,base:=1.0)->float: # 乘法修正
	var r=base
	for c in cards: if D.CARDS[c].e.has(k): r*=D.CARDS[c].e[k]
	for b in buffs: if b[0]==k: r*=b[1]
	return r
func add(k:String)->float:
	var r=0.0
	for c in cards: if D.CARDS[c].e.has(k): r+=D.CARDS[c].e[k]
	return r
func has(c:String)->bool: return cards.has(c)
func size(k:String,rot:int)->Vector2i: var s=D.B[k].s; return Vector2i(s[0],s[1]) if rot%2==0 else Vector2i(s[1],s[0])
func radius(k:String)->float: return float(D.B[k].get("r",0))+(add("radius") if k in ["well","market","shrine"] else 0.0)
func cost(k:String)->Dictionary:
	var c={}; var m=mod("cost")
	for g in D.B[k].c: c[g]=D.B[k].c[g] if g=="m" or D.B[k].has("tool") else int(ceil(D.B[k].c[g]*(m if g in ["wood","brick"] else 1.0)))
	return c
func have(g:String)->float: return money if g=="m" else stock[g]
func afford(c:Dictionary,n:=1)->String:
	for g in c: if have(g)<c[g]*n: return "钱不够了" if g=="m" else D.GOODS[g].n+"不足"
	return ""
func pay(c:Dictionary,n:=1.0):
	for g in c:
		if g=="m":
			money-=c[g]*n
			expense+=c[g]*n
		else:
			take(g,c[g]*n)
func take(g:String,n:float): stock[g]=maxf(0,stock[g]-n); fout[g]+=n
func give(g:String,n:float): made[g]+=n; fin[g]+=n; stock[g]=minf(stock[g]+n,maxf(capof(g),stock[g]))
func capof(g:String)->float: return cap*(2.0 if g=="rice" else 1.0)
func nm(k:String)->String: return D.B[k].n
func unlocked(k:String)->bool: return un.get(k,false) or not D.B[k].has("un")
func untext(k:String)->String:
	var u=D.B[k].get("un",{}); var s=""
	if u.has("pop"): s="人口达到"+D.cn(u.pop)+"后可建"
	if u.has("t2"): s="有"+D.cn(u.t2)+"户匠户后可建"
	if u.has("t3"): s="有"+D.cn(u.t3)+"户商户后可建"
	return s
func check_unlock(silent:=false):
	for k in D.B:
		var u=D.B[k].get("un",{}); if u.is_empty() or un.get(k,false): continue
		if (u.has("pop") and pop>=u.pop) or (u.has("t2") and tcount[2]+tcount[3]+tcount[4]>=u.t2) or (u.has("t3") and tcount[3]+tcount[4]>=u.t3): un[k]=true; if not silent: emit(["unlock",k])
# ---------- 营造 ----------
func cells_of(k:String,x:int,y:int,rot:int)->Array:
	var s=size(k,rot); var r=[]
	for j in s.y: for i in s.x: r.append(Vector2i(x+i,y+j))
	return r
func fwd(rot:int)->Vector2i: return [Vector2i(0,1),Vector2i(1,0),Vector2i(0,-1),Vector2i(-1,0)][rot%4]
func can_place(k:String,x:int,y:int,rot:int)->String:
	var b=D.B[k]; var s=size(k,rot); if x<1 or y<1 or x+s.x>W.N-1 or y+s.y>W.N-1: return "超出画卷边界"
	var nw=0; var f=fwd(rot); var shore=b.has("shore"); var dep=0; var hmin=99.0; var hmax=-99.0
	for c in cells_of(k,x,y,rot):
		var i=W.idx(c.x,c.y)
		if w.bid[i]>=0: return "此处已有建筑"
		if w.road[i] or w.bridge[i]: return "此处已铺道路"
		if w.dyke[i]: return "此处已有堤坝"
		if w.field[i]: return "此处是稻田"
		if w.water[i]: nw+=1
		if w.water[i]==2: return "此处是沟渠"
		if b.has("dep") and w.dep[i]==(1 if b.dep=="clay" else 2): dep+=1
		if w.water[i]==0: hmin=minf(hmin,w.ch(c.x,c.y)); hmax=maxf(hmax,w.ch(c.x,c.y))
		if shore:
			var u=(c.x-x) if f.x!=0 else (c.y-y); var L=s.x if f.x!=0 else s.y; if f.x<0 or f.y<0: u=L-1-u
			if u==0 and w.water[i]: return "靠岸的一端须落在实地上"
			if u==L-1 and not w.water[i]: return "须临水而建，船埠一端朝向江面"
	if k=="w_bridge":
		var L=18; var ends=0
		for q in 3: for e in [0,1,L-1,L-2]: var c=Vector2i(x+q,y+e) if s.y==18 else Vector2i(x+e,y+q); if w.water[W.idx(c.x,c.y)]==0: ends+=1
		if ends<11: return "桥的两端都须落在岸上"
		if nw<18: return "须横跨大江"
		return ""
	if nw>0 and not shore: return "不能建在水上"
	if k in ["w_pagoda","w_tower"]:
		if w.river_d(x+s.x/2.0,y+s.y/2.0)>16: return "须建在江岸附近"
	if b.has("dep") and dep<maxi(2,s.x*s.y/2): return "须建在"+("赭红色的黏土地" if b.dep=="clay" else "山脚的石脉")+"上"
	if b.has("hill") and hmin<float(b.hill)*0.82: return "地势太低，茶树须种在山坡上"
	if hmax-hmin>0.30*maxf(s.x,s.y)+(0.7 if b.has("hill") or b.has("dep") else 0.0): return "地势太陡"
	return ""
func why_not(k:String)->String:
	if not unlocked(k): return untext(k)
	if D.B[k].has("wonder"):
		if not endless and k!=D.CH[ch].wonder: return "这一卷的名胜是"+nm(D.CH[ch].wonder)
		for b in blds.values(): if b.k==k: return "已经动工"
		if pop<goal().pop*0.45: return "人口达到"+D.cn(int(goal().pop*0.45))+"后方可动工"
	return afford(cost(k))
func goal()->Dictionary: return D.CH[ch].goal
func best_rot(k:String,x:int,y:int,rot:int)->int:
	if can_place(k,x,y,rot)=="": return rot
	if D.B[k].has("shore") or k=="w_bridge": for r in 4: if can_place(k,x,y,r)=="": return r
	return rot
func place(k:String,x:int,y:int,rot:int)->String:
	var e=why_not(k); if e!="": return e
	e=can_place(k,x,y,rot); if e!="": return e
	var c=cost(k); pay(c); var id=_put(k,x,y,rot,false); blds[id].paid=c; refresh(); return ""
func _put(k:String,x:int,y:int,rot:int,free:bool)->int:
	var b=D.B[k]; var s=size(k,rot); var id=nid; nid+=1; var hh=0.0
	if k=="w_bridge": hh=0.28
	else: hh=w.flatten(x,y,s.x,s.y,b.has("shore"))
	for c in cells_of(k,x,y,rot): var i=W.idx(c.x,c.y); w.bid[i]=id; w.tree[i]=0; w.nav(c.x,c.y); emit(["tree",i])
	var o={"id":id,"k":k,"x":x,"y":y,"r":rot,"sx":s.x,"sy":s.y,"h":hh,"t0":time,"built":1.0 if free else 0.0,"on":true,"pri":1,"wk":[],"pg":0.0,"act":false,"st":"","dist":0,"conn":false,"fl":false,"dmg":0.0,"paid":{},"var":rng.randi()%3,"eff":0.0,"n":0}
	if k=="house": o.merge({"tier":1,"res":[],"met":{},"g":{},"fuel":1.0,"upt":0.0,"dnt":0.0,"sat":60.0,"bty":0.0,"miss":[],"lock":false,"foods":0})
	if b.has("wonder"): o.merge({"stage":0,"got":{},"lab":0.0,"done":false})
	blds[id]=o; emit(["put",id]); svcdirty=true; return id
func center(b:Dictionary)->Vector2: return Vector2(b.x+b.sx*0.5,b.y+b.sy*0.5)
func _road(x:int,y:int): var i=W.idx(x,y); w.road[i]=1; w.tree[i]=0; w.nav(x,y); emit(["tree",i]); emit(["cell",x,y])
## 拖动类工具：返回可施工的格子与原因
func tool_ok(k:String,x:int,y:int)->String:
	if not W.inb(x,y) or x<1 or y<1 or x>=W.N-1 or y>=W.N-1: return "超出画卷边界"
	var i=W.idx(x,y)
	match k:
		"road":
			if w.road[i]: return "-"
			if w.water[i]: return "水面上要架木桥"
			if w.bid[i]>=0: return "此处已有建筑"
			if w.field[i]: return "此处是稻田"
			if w.span(x,y,1,1)>1.0: return "地势太陡"
		"bridge":
			if w.bridge[i]: return "-"
			if w.water[i]==0: return "-" if w.road[i] else "木桥要架在水面上"
			if w.bid[i]>=0: return "此处已有建筑"
		"field":
			if w.field[i]: return "-"
			if w.water[i] or w.bid[i]>=0 or w.road[i] or w.dyke[i]: return "此处不能开田"
			if w.irr[i]==0: return "离水太远，或地势过高，须引水灌溉"
			if w.span(x,y,1,1)>0.45: return "地势太陡"
		"dyke","seawall":
			var d=D.B[k].dyke; if w.dyke[i]>=d: return "-"
			if w.water[i] or w.bid[i]>=0 or w.field[i]: return "此处不能筑堤"
			if w.road[i]: return "堤坝会截断道路"
		"canal":
			if w.water[i]: return "-"
			if w.bid[i]>=0 or w.road[i] or w.dyke[i] or w.field[i]: return "此处不能开渠"
			if w.ch(x,y)>1.05: return "地势太高，水引不上来"
		"tree":
			if w.tree[i] or w.water[i] or w.bid[i]>=0 or w.road[i] or w.field[i] or w.dyke[i]: return "-"
	return ""
func bridge_span_ok(cells:Array)->String:
	var run=0; for c in cells: if w.water[W.idx(c.x,c.y)]: run+=1; if run>8: return "水面太宽，便桥至多跨过八格"
	if cells.is_empty(): return "-"
	for e in [cells[0],cells[-1]]:
		var ok=w.water[W.idx(e.x,e.y)]==0 or w.bridge[W.idx(e.x,e.y)]>0
		if not ok: for q in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]: var c=e+q; if W.inb(c.x,c.y) and not cells.has(c) and w.water[W.idx(c.x,c.y)]==0: ok=true
		if not ok: return "桥的两端都要落在岸上"
	return ""
func do_tool(k:String,cells:Array)->Array: # [成功数, 原因]
	if not unlocked(k): return [0,untext(k)]
	var n=0; var why=""; var c=cost(k)
	if k=="bridge": why=bridge_span_ok(cells); if why!="": return [0,why]
	if k=="canal": cells=_canal_order(cells)
	for p in cells:
		if k=="demolish": 
			if demolish(p.x,p.y): n+=1
			continue
		var e=tool_ok(k,p.x,p.y); if e!="":
			if e!="-": why=e
			continue
		if k=="canal" and not w.canal_ok(p.x,p.y): why="沟渠须与江水相连，从水边开始挖"; continue
		e=afford(c); if e!="": why=e; break
		pay(c); n+=1; var i=W.idx(p.x,p.y); if w.tree[i] and k!="tree": w.tree[i]=0; emit(["tree",i])
		match k:
			"road": _road(p.x,p.y)
			"bridge": w.bridge[i]=1; w.road[i]=1; w.nav(p.x,p.y); emit(["cell",p.x,p.y])
			"field": w.field[i]=1; emit(["cell",p.x,p.y])
			"dyke","seawall": w.dyke[i]=D.B[k].dyke; w.nav(p.x,p.y); emit(["dyke",p.x,p.y])
			"canal": w.dig(p.x,p.y); w.nav(p.x,p.y); emit(["dig",p.x,p.y])
			"tree": w.tree[i]=1+rng.randi()%5; w.age[i]=0.35; emit(["tree",i])
	if n>0 and k!="tree":
		if k=="canal": reirr()
		refresh(); if k!="road" and k!="bridge": forecast()
	return [n,why]
func _canal_order(cells:Array)->Array:
	var rest=cells.duplicate(); var out=[]; var wet={}
	while true:
		var moved=false
		for c in rest:
			var ok=w.canal_ok(c.x,c.y); if not ok: for q in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]: if wet.has(c+q): ok=true
			if ok: wet[c]=true; out.append(c); rest.erase(c); moved=true; break
		if not moved: break
	return out+rest
func reirr():
	var ws=[]; for b in blds.values(): if b.k=="waterwheel": ws.append([b.x,b.y,int(D.B.waterwheel.r)])
	w.irrigate(ws)
func demolish(x:int,y:int)->bool:
	if not W.inb(x,y): return false
	var i=W.idx(x,y); var id=w.bid[i]
	if id>=0:
		var b=blds[id]; if b.k=="yamen": note("bad","县衙不能拆除"); return false
		if b.get("done",false): note("bad","名胜既已落成，不能拆除"); return false
		var f=1.0 if time-b.t0<12.0 else 0.5
		for g in b.paid:
			if g=="m":
				money+=b.paid[g]*f
			else:
				stock[g]+=float(int(b.paid[g]*f))
		if b.has("got"): for g in b.got: stock[g]+=float(int(b.got[g]*0.5))
		_remove(id); refresh(); return true
	if w.dyke[i]: w.dyke[i]=0; w.nav(x,y); emit(["dyke",x,y]); return true
	if w.field[i]: w.field[i]=0; emit(["cell",x,y]); return true
	if w.road[i] or w.bridge[i]: w.road[i]=0; w.bridge[i]=0; w.nav(x,y); emit(["cell",x,y]); refresh(); return true
	return false
func _remove(id:int):
	var b=blds[id]
	if b.has("res"): for p in b.res.duplicate(): _leave(p)
	for p in b.wk: if people.has(p): people[p].work=-1
	for j in b.sy: for i in b.sx: var q=W.idx(b.x+i,b.y+j); w.bid[q]=-1; if b.k=="w_bridge": w.road[q]=0; w.bridge[q]=0
	for j in b.sy: for i in b.sx: w.nav(b.x+i,b.y+j)
	if b.k!="w_bridge": w.unlock(b.x,b.y,b.sx,b.sy)
	blds.erase(id); emit(["gone",id,b]); svcdirty=true; if b.k=="waterwheel": reirr()
func undo_ok(b)->bool: return time-b.t0<12.0
# ---------- 道路连通 ----------
func adj(b:Dictionary)->Array:
	var r=[]
	for i in b.sx: r.append(Vector2i(b.x+i,b.y-1)); r.append(Vector2i(b.x+i,b.y+b.sy))
	for j in b.sy: r.append(Vector2i(b.x-1,b.y+j)); r.append(Vector2i(b.x+b.sx,b.y+j))
	return r
func _bfs(src:Array)->PackedInt32Array:
	var d=PackedInt32Array(); d.resize(W.N*W.N); d.fill(-1); var q=PackedInt32Array()
	for b in src: for c in adj(b): if W.inb(c.x,c.y): var i=W.idx(c.x,c.y); if w.road[i] and d[i]<0: d[i]=1; q.append(i)
	var k=0
	while k<q.size():
		var i=q[k]; k+=1; var x=i%W.N; var y=i/W.N
		for o in [[1,0],[-1,0],[0,1],[0,-1]]:
			var xx=x+o[0]; var yy=y+o[1]; if xx<0 or yy<0 or xx>=W.N or yy>=W.N: continue
			var j=yy*W.N+xx; if w.road[j] and d[j]<0: d[j]=d[i]+1; q.append(j)
	return d
func refresh():
	var ym=null; var st_=[]
	for b in blds.values(): if b.k=="yamen": ym=b
	var d0=_bfs([ym]); st_.append(ym)
	for b in blds.values(): b.conn=b==ym; for c in adj(b): if W.inb(c.x,c.y) and d0[W.idx(c.x,c.y)]>=0: b.conn=true; break
	cap=80.0+add("store")
	for b in blds.values(): if b.k=="granary" and b.conn: st_.append(b); cap+=60.0+add("store")
	rd=_bfs(st_)
	for b in blds.values(): var m=99; for c in adj(b): if W.inb(c.x,c.y) and rd[W.idx(c.x,c.y)]>=0: m=mini(m,rd[W.idx(c.x,c.y)]); b.dist=m if m<99 else 0
	svcdirty=true
# ---------- 覆盖 ----------
func serving(b:Dictionary)->bool: var d=D.B[b.k]; return b.conn and b.on and not b.fl and b.built>=1.0 and (not d.has("w") or b.wk.size()>0)
func service_at(sv:String,p:Vector2)->bool:
	for b in blds.values(): if D.B[b.k].get("serv","")==sv and serving(b) and center(b).distance_to(p)<=radius(b.k)+0.5: return true
	return false
func bval(b:Dictionary)->float:
	var d=D.B[b.k]; if not d.has("b"): return 0.0
	var v=float(d.b[0]); if d.cat=="scene": v*=mod("scene")
	if b.k=="fishery": v+=add("fishb")
	if d.has("wonder") and not b.done: v=0.0
	return v
func beauty_at(p:Vector2)->float:
	var n={}; var s=0.0
	for b in blds.values():
		var d=D.B[b.k]; if not d.has("b") or d.b[1]==0: continue
		var r=float(d.b[1])+maxf(b.sx,b.sy)*0.5; var q=center(b).distance_to(p); if q>r: continue
		var v=bval(b); if v==0.0: continue
		if v>0: var c=n.get(b.k,0); n[b.k]=c+1; v*=[1.0,0.6,0.3,0.15][c] if c<4 else 0.0
		s+=v*(1.0-0.45*q/r)
	return s
# ---------- 主循环 ----------
func tick(dt:float):
	acc+=dt
	while acc>=0.25: acc-=0.25; step(0.25)
var _sl:=0
func step(dt:float):
	time+=dt; st+=dt; _sl+=1
	for b in buffs.duplicate(): b[2]-=dt; if b[2]<=0: buffs.erase(b)
	joyt=move_toward(joyt,0.0,dt*0.12); if festt>0: festt-=dt; if festt<=0: festjoy=0.0
	var de=exp(-dt/D.SEASON); for g in fin: fin[g]*=de; fout[g]*=de
	if _sl%4==0: _labor()
	if _sl%4==2: _houses(1.0)
	if _sl%8==5: _people2(2.0)
	_produce(dt); _flood(dt); _trade(dt); _nature(dt); _wonders(dt)
	histt-=dt; if histt<=0: histt=6.0; hist.append([pop,joy,money,food()]); if hist.size()>200: hist.pop_front()
	if st>=D.SEASON: st-=D.SEASON; season+=1; if season>3: season=0; year+=1; _newyear()
	if st<dt: _newseason()
	evt-=dt; if evt<=0: evt=rng.randf_range(120,170); _event()
	ordt-=dt; if ordt<=0: ordt=rng.randf_range(80,120); _order()
	for o in orders.duplicate(): o.t-=dt; if o.t<=0: orders.erase(o); note("info",o.who+"的委托过了期限")
	if _sl%8==1: check_unlock(); _miles()
func food()->float: return stock.rice+stock.fish+stock.veg
func food_need()->float: return pop*0.5
func money_rate()->Array: # 每季 税入, 维护
	var a=0.0; var u=0.0
	for b in blds.values():
		if b.has("tier"): a+=D.TIERS[b.tier].tax*b.res.size()/float(D.TIERS[b.tier].cap)
		u+=D.B[b.k].up
		if b.k=="market" and serving(b): a+=add("night")
	return [a*mod("tax")*[0.7,1.0,1.35][taxr],(u+office())*mod("upkeep")]
func office()->float: return 34.0*pow(pop/100.0,1.7) # 官俸、巡夜与河工，随城池增大
func active_season(k:String)->bool: return not (D.B[k].has("nowinter") and season==3)
func wants(b:Dictionary)->int:
	var d=D.B[b.k]; if not d.has("w") or not b.on or not b.conn or b.fl or b.built<1.0: return 0
	if d.has("wonder"): return 0 if b.done else int(d.w)
	if not active_season(b.k): return 0
	if d.has("out"):
		var full=true
		for g in d.out: if stock[g]<capof(g)-0.5: full=false
		if full: return 0
	return int(d.w)
func _labor():
	var tierof={}; var free=[]
	for b in blds.values():
		if not b.has("wk"): continue
		var n=wants(b)
		b.wk=b.wk.filter(func(p): return people.has(p))
		while b.wk.size()>n: people[b.wk.pop_back()].work=-1
	for p in people.values(): if p.ab and p.work<0 and p.tier<4: free.append(p)
	idle=free.size(); var want=[[],[],[]]
	for b in blds.values(): if b.wk.size()<wants(b): want[clampi(b.pri,0,2)].append(b)
	for q in [2,1,0]:
		want[q].sort_custom(func(a,b): return a.wk.size()<b.wk.size())
		for b in want[q]:
			var wt=D.B[b.k].get("wt",1); var c=center(b)
			while b.wk.size()<wants(b):
				var bi=-1; var bd=1e9
				for i in free.size():
					if free[i].tier<wt: continue
					var h=blds.get(free[i].home); if h==null: continue
					var d=center(h).distance_to(c)+(free[i].tier-wt)*14.0; if d<bd: bd=d; bi=i
				if bi<0:
					if q>0: # 从次要工坊抽调
						var s=_steal(q,wt); if s!=null: s.work=b.id; b.wk.append(s.id); continue
					break
				var p=free[bi]; free.remove_at(bi); p.work=b.id; b.wk.append(p.id)
	idle=free.size()
func _steal(q:int,wt:int):
	for r in range(0,q): for b in blds.values(): if b.pri==r and b.wk.size()>0: for p in b.wk: if people[p].tier>=wt: b.wk.erase(p); return people[p]
	return null
func prod_joy()->float: return 0.82+0.36*joy/100.0
func inputs(b:Dictionary)->Dictionary:
	var d=D.B[b.k]; var r=d.get("in",{}).duplicate()
	if has("kiln") and b.k in ["brickkiln","dragonkiln"]: r.erase("charcoal")
	if b.k=="winery" and has("wine"): r["rice"]-=1
	return r
func outputs(b:Dictionary)->Dictionary:
	var r=D.B[b.k].get("out",{}).duplicate(); if b.k=="fishery": r.fish+=int(add("fish"))
	if b.k=="weaver": r.silk+=int(add("silk"))
	return r
func cycle(b:Dictionary)->float:
	var c=float(D.B[b.k].cyc)/mod("craft") if D.B[b.k].cat=="craft" else float(D.B[b.k].cyc)
	return c+minf(b.dist,40)*0.22*mod("haul")
func rate(b:Dictionary)->float: return 0.0 if b.eff<=0 else b.eff*D.SEASON/cycle(b) # 每季批次
func _produce(dt:float):
	var pj=prod_joy()
	for b in blds.values():
		if b.built<1.0: b.built=minf(1.0,b.built+dt/(3.0 if not D.B[b.k].has("wonder") else 2.0)); if b.built>=1.0: emit(["done",b.id]); svcdirty=true
		var d=D.B[b.k]; if not d.has("w") and not d.has("serv"): b.st="" if b.conn or d.cat=="scene" else "nolink"; continue
		var s=""; b.eff=0.0
		if not b.conn: s="nolink"
		elif b.fl: s="flood"
		elif not b.on: s="paused"
		elif not active_season(b.k): s="winter"
		elif d.has("w") and b.wk.is_empty(): s="full" if d.has("out") and wants(b)==0 else "noworker"
		b.st=s; if s!="" or not d.has("cyc"): b.act=s=="" and d.has("w"); continue
		b.eff=pj*b.wk.size()/float(d.w)
		if b.k=="fishery":
			var n=0; for o in blds.values(): if o.k=="fishery" and o.id!=b.id and center(o).distance_to(center(b))<8.0: n+=1
			b.eff/=1.0+0.3*n; b.crowd=n
		if not b.act:
			var ins=inputs(b); for g in ins: if stock[g]<ins[g]: b.st="noin:"+g; break
			if b.st=="" and d.has("tree") and _find_tree(b)<0: b.st="notree"
			if b.st=="notree": b.rp=b.get("rp",0.0)+dt*b.eff
			if b.st=="notree" and b.rp>6.0:
				b.rp=0.0
				_replant(b)
			if b.st!="": continue
			for g in ins: take(g,ins[g])
			b.act=true; b.pg=0.0
		b.pg+=dt*b.eff/cycle(b)
		if b.pg>=1.0:
			b.pg=0.0; b.act=false; b.n+=1
			if d.has("tree"):
				var i=_find_tree(b)
				if i>=0:
					w.age[i]=0.06
					emit(["fell",i,b.id])
				if i>=0 and rng.randf()<0.18: w.tree[i]=0
			var o=outputs(b); for g in o: give(g,o[g]); emit(["made",b.id,g,o[g]])
func _replant(b:Dictionary): # 林木砍尽时，伐木场在近旁补种，维持十二株轮伐
	var r:=6; var c=Vector2i(b.x+b.sx/2,b.y+b.sy/2); var n=0; var best=-1; var bs=-1e9
	for y in range(maxi(1,c.y-r),mini(W.N-1,c.y+r+1)):
		for x in range(maxi(1,c.x-r),mini(W.N-1,c.x+r+1)):
			var i=W.idx(x,y)
			if w.tree[i]>0:
				n+=1
				continue
			if w.water[i] or w.bid[i]>=0 or w.road[i] or w.field[i] or w.dyke[i] or w.dep[i]: continue
			var q=-Vector2(x-c.x,y-c.y).length()+rng.randf()*4.0
			if q>bs: bs=q; best=i
	if n<12 and best>=0:
		w.tree[best]=1+rng.randi()%5; w.age[best]=0.2; emit(["tree",best])
func _find_tree(b:Dictionary)->int:
	var r=int(D.B[b.k].tree); var c=Vector2i(b.x+b.sx/2,b.y+b.sy/2); var best=-1; var bd=1e9
	for y in range(maxi(0,c.y-r),mini(W.N,c.y+r+1)): for x in range(maxi(0,c.x-r),mini(W.N,c.x+r+1)):
		var i=W.idx(x,y); if w.tree[i]>0 and w.age[i]>0.55: var q=float((x-c.x)*(x-c.x)+(y-c.y)*(y-c.y)); if q<bd and q<=r*r: bd=q; best=i
	return best
# ---------- 民居 ----------
var svc:={}
func _svc():
	if not svcdirty: return
	svcdirty=false; svc.clear()
	for h in blds.values():
		if not h.has("tier"): continue
		var p=center(h); var s={}; for v in ["well","market","shrine","clinic","stage","teahouse","academy","temple","fire"]: s[v]=service_at(v,p)
		svc[h.id]=s; h.bty=beauty_at(p)
func need_ok(h:Dictionary,n:String)->bool:
	match n:
		"food1": return h.foods>=1
		"food2": return h.foods>=2
		"food3": return h.foods>=3
		"fuel": return season!=3 or h.fuel>0.0
		"well","market","shrine","clinic","stage","academy": return svc.get(h.id,{}).get(n,false)
	return h.g.get(n,0.0)>0.0
func next_missing(h:Dictionary)->Array: # 升级还缺什么
	if h.tier>=4: return []
	var t=D.TIERS[h.tier+1]; var r=[]
	for n in t.need:
		if n in D.TIERS[h.tier].need: 
			if not need_ok(h,n): r.append(D.NEED[n])
			continue
		if n=="food2" and h.foods<2: r.append("两种食物")
		elif n=="food3" and h.foods<3: r.append("三种食物")
		elif D.GOODS.has(n) and stock[n]<1.0: r.append(D.NEED[n])
		elif n in ["well","market","shrine","clinic","stage","academy"] and not need_ok(h,n): r.append(D.NEED[n])
	if h.bty<t.beauty: r.append("景致（现为%d，须达%d）"%[int(floor(h.bty)),t.beauty])
	for g in t.up: if stock[g]<t.up[g]: r.append("%s %d"%[D.GOODS[g].n,t.up[g]])
	return r
var _foodk:=0
func _houses(dt:float):
	_svc(); var s=0.0; var n=0; var fk=0; var tj=add("joy")+joyt+festjoy+[9.0,0.0,-12.0][taxr]; starving=false; flooded_houses=0; tcount=[0,0,0,0,0]
	for g in D.FOODS: if stock[g]>=0.5: fk+=1
	var inc=money_rate(); money+=(inc[0]*(0.75+0.5*joy/100.0)-inc[1])*dt/D.SEASON; income+=inc[0]*dt/D.SEASON; expense+=inc[1]*dt/D.SEASON
	for h in blds.values():
		if not h.has("tier"): continue
		var R=h.res.size(); var T=D.TIERS[h.tier]; tcount[h.tier]+=1 if R>0 else 0
		if R==0: h.st="nolink" if not h.conn else "empty"; continue
		h.st="" if h.conn else "nolink"; if h.fl: flooded_houses+=1; h.st="flood"
		# 吃饭
		var need=R*0.5*dt/D.SEASON
		if h.conn:
			var tot=0.0; for g in D.FOODS: tot+=stock[g]
			if tot>=need and tot>0:
				for g in D.FOODS:
					take(g,need*stock[g]/tot)
			else: need=-1.0
		else: need=-1.0
		h.foods=fk if need>0 else 0; h.hung=need<0; if need<0: starving=true; h.st="hungry" if h.conn else "nolink"
		if season==3:
			h.fuel-=dt/D.SEASON
			if h.fuel<=0: var f="charcoal" if stock.charcoal>=1 else ("wood" if stock.wood>=1 else ""); if f!="" and h.conn: take(f,1); h.fuel+=1.0
		else: h.fuel=maxf(h.fuel,0.0)
		for g in T.need:
			if not D.GOODS.has(g): continue
			var v=h.g.get(g,0.0)-dt/D.SEASON; if v<=0.0 and stock[g]>=1.0 and h.conn: take(g,1); v+=1.0
			h.g[g]=maxf(v,0.0)
		var ok=0; var miss=[]
		for q in T.need:
			if need_ok(h,q):
				ok+=1
			else:
				miss.append(D.NEED[q])
		h.miss=miss; var ratio=float(ok)/T.need.size()
		var tgt=27.0-5.0*(h.tier-1)+42.0*ratio+clampf(h.bty,-8,15)*1.0-minf(9.0,pop*0.018)+minf(h.foods,3)*2.5+tj-(26.0 if h.fl else 0.0)-(38.0 if h.hung else 0.0); if svc[h.id].get("temple",false): tgt+=6
		if svc[h.id].get("teahouse",false): tgt+=4
		h.sat=lerpf(h.sat,clampf(tgt,0,100),1.0-exp(-dt/12.0)); s+=h.sat*R; n+=R
		# 兴衰
		if h.tier<4 and not h.lock and not hold_up and miss.is_empty() and R>=T.cap*0.6:
			if next_missing(h).is_empty():
				h.upt+=dt
				if h.upt>18.0+float(h.id%9):
					h.upt=0.0
					pay(D.TIERS[h.tier+1].up)
					settier(h,h.tier+1)
			else: h.upt=maxf(0,h.upt-dt)
		else: h.upt=0.0
		if h.tier>1 and miss.size()>0:
			h.dnt+=dt*(1.0 if miss.size()<3 else 1.6)
			if h.dnt>80.0:
				h.dnt=0.0
				settier(h,h.tier-1)
		else: h.dnt=maxf(0,h.dnt-dt*2)
	joy=s/n if n>0 else 60.0
func settier(h:Dictionary,t:int):
	var up=t>h.tier; h.tier=t; h.t0=time-100; for p in h.res: people[p].tier=t; if people[p].work>=0 and D.B[blds[people[p].work].k].get("wt",1)>t: blds[people[p].work].wk.erase(p); people[p].work=-1
	for g in D.TIERS[t].need: if D.GOODS.has(g) and not h.g.has(g): h.g[g]=0.35
	while h.res.size()>capres(t): _leave(h.res.back())
	emit(["tier",h.id,up]); if up: if not miles.has("t%d"%t): miles["t%d"%t]=1; gain_rep([0,0,2,3,4][t],"第一户"+D.TIERS[t].n+"安了家")
func capres(t:int)->int: return D.TIERS[t].cap+int(add("cap"))
func _people2(dt:float):
	_svc(); immt-=dt; var vac=[]
	for h in blds.values(): if h.has("tier") and h.conn and not h.fl and h.built>=1.0 and h.res.size()<capres(h.tier): vac.append(h)
	pop=people.size()
	if immt<=0:
		if joy>=38 and vac.size()>0 and (food()>food_need()*0.35 or pop<12):
			vac.sort_custom(func(a,b): return a.res.size()<b.res.size())
			var h=vac[0] if rng.randf()<0.6 else vac[rng.randi()%vac.size()]; var k=mini(2+rng.randi()%2,capres(h.tier)-h.res.size()); for i in k: _arrive(h)
			emit(["arrive",h.id,k])
		immt=lerpf(10.0,3.6,clampf((joy-38)/45.0,0,1))
	if (joy<30 or starving) and pop>6 and rng.randf()<0.16*dt:
		var hs=blds.values().filter(func(h): return h.has("tier") and h.res.size()>0); hs.sort_custom(func(a,b): return a.sat<b.sat)
		var h=hs[0]; var p=people[h.res.back()]; note("bad",p.n+"一家离开了，说是"+("米缸已经见了底" if h.hung else "日子过得不顺心"),center(h)); for i in mini(2,h.res.size()): _leave(h.res.back())
	pop=people.size()
func _arrive(h:Dictionary):
	var id=npid; npid+=1; var sur=""; if h.res.size()>0 and h.res.size()%2==1: sur=people[h.res.back()].n.substr(0,1)
	var n=D.nam(rng); if sur!="": n=sur+n.substr(1)
	people[id]={"id":id,"n":n,"age":rng.randi_range(17,58),"home":h.id,"work":-1,"tier":h.tier,"ab":h.res.size()%2==0,"y":year,"from":rng.randi()%6}; h.res.append(id); pop=people.size()
func _leave(pid:int):
	var p=people.get(pid); if p==null: return
	if p.work>=0 and blds.has(p.work): blds[p.work].wk.erase(pid)
	if blds.has(p.home): blds[p.home].res.erase(pid)
	people.erase(pid); pop=people.size()
# ---------- 四时 ----------
func _newseason():
	emit(["season",season])
	if season==2: harvest=false; _start_harvest()
	if season==0: crop=1.0
	if ch>=1 or endless:
		if season==0: _demand()
		if season==3 and not trib.is_empty(): _tribute_end()
	if pop>=24 and not fest.has("i"): fest={"i":season,"t":D.SEASON*0.8,"at":14.0}
	if season==1: relief_paid=false
func _newyear(): 
	for i in W.N*W.N: if w.silt[i]>0: w.silt[i]-=1
	forecast(); emit(["year",year]); emit(["cells"])
func farm_cells(b:Dictionary)->Array:
	var r=float(D.B.farmhouse.r); var c=center(b); var out=[]; var l=[]
	for y in range(maxi(0,int(c.y-r)),mini(W.N,int(c.y+r)+1)): for x in range(maxi(0,int(c.x-r)),mini(W.N,int(c.x+r)+1)):
		if w.field[W.idx(x,y)] and Vector2(x+0.5,y+0.5).distance_to(c)<=r+0.5:
			var mine=true; var d=Vector2(x+0.5,y+0.5).distance_to(c)
			for o in blds.values(): if o.k=="farmhouse" and o.id!=b.id and (center(o).distance_to(Vector2(x+0.5,y+0.5))<d-0.01 or (absf(center(o).distance_to(Vector2(x+0.5,y+0.5))-d)<0.011 and o.id<b.id)): mine=false
			if mine: l.append([d,W.idx(x,y)])
	l.sort_custom(func(a,b_): return a[0]<b_[0]); for q in l.slice(0,int(D.B.farmhouse.field)): out.append(q[1])
	return out
func cell_yield(i:int)->float: return 4.0*(1.0+(0.5*(2.0 if has("silt") else 1.0) if w.silt[i]>0 else 0.0))*(1.2 if w.irr[i]==2 else 1.0)*mod("rice")*(1.0 if w.irr[i]>0 else 0.25)
func farm_yield(b:Dictionary)->float:
	var s=0.0
	for i in farm_cells(b): s+=cell_yield(i)
	return s*crop
func _start_harvest():
	yields.clear(); var tot=0.0
	for b in blds.values(): if b.k=="farmhouse" and b.conn: var y=farm_yield(b)*maxf(0.3,float(b.wk.size())/D.B.farmhouse.w)*prod_joy(); yields[b.id]=y; tot+=y
	if tot>0: note("good","稻子熟了，今年约可收得稻米%d"%int(tot))
func _nature(dt:float):
	if season==2 and st>6.0 and st<=46.0: for id in yields: if blds.has(id): give("rice",yields[id]*dt/40.0)
	if _sl%40==0: # 林木生长
		var gr=10.0/260.0*mod("tree")
		for i in W.N*W.N:
			if w.tree[i]>0 and w.age[i]<1.0:
				w.age[i]=minf(1.0,w.age[i]+gr)
				if (i+_sl/40)%3==0: emit(["tree",i])
	for k in 5: # 林木自生
		var i=rng.randi()%(W.N*W.N)
		if w.tree[i]>0:  continue
		if w.water[i] or w.bid[i]>=0 or w.road[i] or w.field[i] or w.dyke[i] or w.dep[i]: continue
		var x=i%W.N; var y=i/W.N; if x<1 or y<1 or x>W.N-2 or y>W.N-2: continue
		var n=0; for q in [1,-1,W.N,-W.N]: if w.tree[i+q]>0: n+=1
		if n>0 and rng.randf()<0.10*n*mod("tree"): w.tree[i]=w.tree[i+[1,-1,W.N,-W.N].filter(func(q): return w.tree[i+q]>0)[0]]; w.age[i]=0.15; emit(["tree",i])
func forecast():
	var f=D.CH[ch].flood; fbase=f[mini(year-1,f.size()-1)]*DM[diff]; if endless or year>f.size(): fbase+=maxi(0,year-f.size())*0.12*DM[diff]; fbase=minf(fbase,6.0)
	var lost=clampf(1.0-float(w.ntree())/w.trees0,-0.3,1.0); fforest=lost*(1.6 if lost>0 else 1.0*mod("tree",0.75)); fcanal=-floorf(w.canals/40.0)
	peak=maxf(0.2,fbase+fforest+fcanal)
func flood_cells()->PackedByteArray: return w.flood(peak*D.CHI,int(add("dyke")))
func _flood(dt:float):
	var t=0.0; if season==1: t=pow(maxf(0.0,sin(clampf((st-14.0)/54.0,0,1)*PI)),0.7)
	if season==1 and st<dt*1.5: forecast()
	var lv=peak*D.CHI*t; if season==1 and st>12.0 and st-dt<=12.0: note("flood","汛期到了，江水正在上涨"); emit(["flood",1])
	if absf(lv-w.level)>0.012 or (lv<=0.0 and w.level>0.0):
		w.level=maxf(0,lv); w.fl=w.flood(w.level,int(add("dyke"))) if w.level>0 else w.water.duplicate(); emit(["level"]); var nf=0
		for b in blds.values():
			var c=0
			if D.B[b.k].has("shore") or b.k=="w_bridge":
				c=99 if w.level>b.h+0.62 else 0
			else: for j in b.sy: for i in b.sx: if w.fl[W.idx(b.x+i,b.y+j)]: c+=1
			var f=c*2>=b.sx*b.sy and w.level>b.h-0.02
			if f and not b.fl:
				b.fl=true
				nf+=1
				b.dmg=1.0
				svcdirty=true
				if b.k=="house":
					note("bad","江水进了"+(people[b.res[0]].n+"家" if b.res.size()>0 else "民居"),center(b))
				else:
					note("bad",nm(b.k)+"被水淹了",center(b))
			elif not f and b.fl:
				b.fl=false; svcdirty=true
				if not has("relief"): var m=minf(20.0,5.0+D.B[b.k].c.get("m",10)*0.08); money-=m; expense+=m
		if w.level>0: for i in W.N*W.N: if w.fl[i] and not w.water[i] and w.silt[i]==0: w.silt[i]=3 if has("silt") else 2; miles["silt"]=1
		if w.level<=0:
			emit(["flood",0]); emit(["cells"]); var any=false; for b in blds.values(): if b.dmg>0: any=true; b.dmg=0.0
			if not any and pop>10:
				gain_rep(2,"今年汛期，城中没有一处受灾")
			else:
				if any:
					note("info","大水退了，低处的田地留下一层淤泥，来年必有好收成")
			if has("relief"): money+=60
			forecast()
# ---------- 贸易、委托、漕粮 ----------
func has_dock()->bool:
	for b in blds.values(): if b.k=="dock" and serving(b): return true
	return false
func sellp(g:String)->float: return D.GOODS[g].p*0.8*mod("sell")*(mod("teap") if g=="tea" else 1.0)*(1.0+0.08*partners)
func buyp(g:String)->float: return D.GOODS[g].p*1.5*(1.0-0.04*partners)
func _trade(dt:float):
	shipt-=dt*mod("ship",1.0 if ch<1 else 1.1)
	if shipt>0: return
	if not has_dock(): shipt=6.0; return
	shipt=52.0
	var cp=30.0*mod("ship"); var sold=0.0; var spent=0.0; var ls=[]; var lb=[]
	for g in D.GOODS:
		var o=trade[g]; if o[0]==1: var n=minf(floorf(stock[g]-o[1]),minf(cp,14.0)); if n>0: take(g,n); cp-=n; var v=n*sellp(g); sold+=v; ls.append([g,int(n)]); made["sold"]=made.get("sold",0)+n
	cp=30.0*mod("ship")
	for g in D.GOODS:
		var o=trade[g]; if o[0]==2: var n=minf(minf(ceilf(o[1]-stock[g]),cp),floorf(maxf(0,money+sold-spent-30)/buyp(g))); if n>0: give(g,n); made[g]-=n; cp-=n; spent+=n*buyp(g); lb.append([g,int(n)])
	money+=sold-spent; income+=sold; expense+=spent; emit(["ship",dock_now().id,int(sold),int(spent),ls,lb])
func dock_now():
	for b in blds.values(): if b.k=="dock" and serving(b): return b
	return null
func makeable()->Array:
	var r=["wood","fish"]
	for b in blds.values(): for g in D.B[b.k].get("out",{}): if not r.has(g) and g!="tealeaf" and g!="mulberry": r.append(g)
	if made.rice>0: r.append("rice")
	return r
func _order():
	if pop<36 or orders.size()>=3: return
	var g=makeable()[rng.randi()%makeable().size()]; var v=60.0+pop*1.1+year*14.0; var n=int(clampf(v/D.GOODS[g].p,4,minf(cap*0.4,80))); var who=["下游的客商","邻县的主簿","江上的船行","州里的营造司"][rng.randi()%4]
	orders.append({"g":g,"n":n,"pay":int(n*D.GOODS[g].p*1.5+20),"rep":2,"t":D.SEASON*2.0,"who":who}); emit(["order"]); note("info",who+"来订%s%s"%[D.GOODS[g].n,D.cn(n)])
func fill_order(i:int)->bool:
	var o=orders[i]; if stock[o.g]<o.n: return false
	take(o.g,o.n); money+=o.pay; income+=o.pay; orders.remove_at(i); gain_rep(o.rep,"委托如期交付"); emit(["coin",o.pay]); return true
func _demand():
	var n=int(pop*0.22+8+year*3); trib={"rice":n}; var e=[]
	for g in ["silk","tea","porcelain","paper","wine"]: if made[g]>6: e.append(g)
	if e.size()>0 and year>=3: var g=e[rng.randi()%e.size()]; trib[g]=int(clampf(4+pop*0.03,4,16))
	var s=[]; for g in trib: s.append(D.GOODS[g].n+D.cn(trib[g]))
	note("envoy","裴大人来信，今秋应交漕粮："+"、".join(s)); emit(["trib",1])
func can_trib()->bool:
	for g in trib: if stock[g]<trib[g]: return false
	return not trib.is_empty()
func give_trib():
	if not can_trib(): return
	var v=0.0; for g in trib: take(g,trib[g]); v+=D.GOODS[g].p*trib[g]
	money+=v*0.9; income+=v*0.9; trib={}; gain_rep(4,"漕粮如数起运"); emit(["trib",2])
func _tribute_end():
	if can_trib(): give_trib(); return
	trib={}; rep=maxi(0,rep-2); joyt-=6; note("bad","漕粮没有交齐，裴大人只说了一句：明年务必早作打算"); emit(["trib",3])
# ---------- 名望与事件 ----------
func gain_rep(n:int,why:String):
	rep+=n; note("rep",why+"，名望增加"+D.cn(n)); emit(["rep"])
	while lvl<REPT.size() and rep>=REPT[lvl]: lvl+=1; _offer()
func _offer():
	var pool=D.CARDS.keys().filter(func(c): return not cards.has(c)); for o in offers: for c in o: pool.erase(c)
	if ch==0 and not endless: for c in ["tea","kiln"]: pool.erase(c)
	if pool.size()<3: return
	var o=[]; for i in 3: var k=pool[rng.randi()%pool.size()]; pool.erase(k); o.append(k)
	offers.append(o); emit(["offer"])
func reroll()->bool:
	if rerolls<=0 or offers.is_empty(): return false
	else: rerolls-=1; offers.pop_front(); _offer(); offers.push_front(offers.pop_back()); return true
func choose_card(c:String): cards.append(c); offers.pop_front(); refresh(); emit(["card",c])
func _miles():
	for p in [20,40,70,100,140,180,230,300,380]: if pop>=p and not miles.has("p%d"%p): miles["p%d"%p]=1; gain_rep(2,"城中人口已过"+D.cn(p))
	if not won and wonder>=4 and pop>=goal().pop and _tiers_ok(): won=true; emit(["win"])
func _tiers_ok()->bool:
	var g=goal(); if g.has("t2") and tcount[2]+tcount[3]+tcount[4]<g.t2: return false
	if g.has("t3") and tcount[3]+tcount[4]<g.t3: return false
	return not g.has("t4") or tcount[4]>=g.t4
const WCH:={"painter":0,"elder":0,"envoy":1,"merchant":2,"carpenter":2}
func _event():
	if pop<16 or not ev.is_empty() or (season==1 and st>10): evt=20.0; return
	var pool=[]
	for e in D.EVENTS:
		if evseen.has(e.id) or (not endless and WCH[e.w]>ch) or year<e.get("min",1) or (e.has("season") and season!=e.season): continue
		if e.get("kiln",false) and not blds.values().any(func(b): return D.B[b.k].get("fire",false)): continue
		if e.id=="locust" and not w.field.has(1): continue
		if e.id=="refugee" and (pop<24): continue
		pool.append(e)
	if pool.is_empty():
		if evseen.size()>5:
			evseen=evseen.slice(4)
	else: ev=pool[rng.randi()%pool.size()]; evseen.append(ev.id); emit(["event"])
func opt_ok(i:int)->String: return afford(ev.o[i][1].get("pay",{}))
func choose_event(i:int)->String:
	var o=ev.o[i]; var e=o[1]; pay(e.get("pay",{})); joyt+=e.get("joy",0)
	for g in e.get("gain",{}):
		if g=="m":
			money+=e.gain.m
		else:
			stock[g]+=e.gain[g]
	if e.has("buff"): buffs.append(e.buff.duplicate())
	if e.has("crop"): crop*=e.crop
	if e.has("sick"): for k in int(pop*e.sick*0.5): _leave(people.keys()[rng.randi()%people.size()])
	if e.has("burn"):
		var fs=blds.values().filter(func(b): return D.B[b.k].get("fire",false))
		if fs.size()>0:
			var b=fs[rng.randi()%fs.size()]
			if service_at("fire",center(b)):
				note("good","望火楼及早鸣锣，窑场保住了")
			else:
				emit(["burn",b.id])
				_remove(b.id)
				refresh()
	if e.has("people"):
		var left=int(e.people); for h in blds.values(): if h.has("tier") and h.conn: while left>0 and h.res.size()<capres(h.tier)+2: _arrive(h); left-=1
	ev={}
	if e.has("rep"):
		if e.rep>0:
			gain_rep(e.rep,"此事在沿江传开")
		else:
			rep=maxi(0,rep+e.rep)
	return o[2]
func hold_fest(money_only:=false)->bool:
	var c=fest_cost(money_only); if afford(c)!="": return false
	pay(c); festjoy=8.0; festt=D.SEASON*1.2; emit(["fest",fest.i]); fest={}; return true
func fest_cost(money_only:=false)->Dictionary: var f=D.FESTIVALS[fest.i][2]; return {"m":f.m+60} if money_only else f
# ---------- 名胜 ----------
func _wonders(dt:float):
	if not fest.is_empty(): fest.at-=dt; fest.t-=dt; if fest.t<=0: fest={}
	for b in blds.values():
		if not b.has("stage") or b.done or b.built<1.0: continue
		if not b.conn: b.st="nolink"; continue
		var s=D.B[b.k].stages[b.stage]; var all=true
		for g in s[1]:
			var need=s[1][g]-b.got.get(g,0.0)
			if need>0: all=false; var n=minf(minf(need,stock[g]-(4.0 if g in ["wood","brick","stone"] else 0.0)),1.6*dt); if n>0 and b.on: take(g,n); b.got[g]=b.got.get(g,0.0)+n; if b.got[g]>=s[1][g]-0.02: b.got[g]=float(s[1][g])
		b.st="" if all else "gather"
		if not b.on: b.st="paused"; continue
		if all:
			if b.wk.is_empty(): b.st="noworker"
			b.eff=b.wk.size()/float(D.B[b.k].w); b.lab+=dt*b.eff*mod("wonder")/50.0
			if b.lab>=1.0:
				b.lab=0.0; b.got={}; b.stage+=1; wonder=b.stage; emit(["stage",b.id,b.stage]); gain_rep(2,nm(b.k)+"的“"+s[0]+"”完工")
				if b.stage>=4:
					b.done=true; b.st=""; svcdirty=true; joyt+=12
					if b.k=="w_bridge":
						for j in 18: var c=Vector2i(b.x+1,b.y+j) if b.sy==18 else Vector2i(b.x+j,b.y+1); w.bridge[W.idx(c.x,c.y)]=1; w.road[W.idx(c.x,c.y)]=1; w.nav(c.x,c.y)
						refresh(); emit(["cells"])
					for p in b.wk: people[p].work=-1
					b.wk=[]
# ---------- 存档 ----------
const SV:=["ch","diff","endless","time","st","season","year","money","stock","cap","rep","lvl","blds","nid","people","npid","joy","joyt","cards","offers","rerolls","buffs","ev","evt","evseen","orders","ordt","trib","trade","shipt","partners","taxr","hold_up","miles","un","fest","festjoy","festt","fin","fout","made","hist","peak","fbase","fforest","fcanal","harvest","crop","won","wonder","tut","yields","log_","income","expense","pop","tcount"]
func save()->Dictionary:
	var d={}; for k in SV: d[k]=get(k)
	d["w"]=w.save(); d["rng"]=rng.state; d["ver"]=1; return d
func load_from(d:Dictionary):
	for k in SV: if d.has(k): set(k,d[k])
	w.load_from(d.w); rng.state=d.rng; refresh(); _svc(); fx.clear()
