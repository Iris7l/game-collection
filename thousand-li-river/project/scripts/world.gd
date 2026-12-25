class_name W
extends RefCounted
## 地形与格子数据（纯数据，可无画面运行）
const N:=96
var kind:="ford"; var seed_:=0; var rw:=5.6
var hv:=PackedFloat32Array()  # 顶点高 (N+1)^2
var water:=PackedByteArray()  # 1 江 2 沟渠
var road:=PackedByteArray(); var bid:=PackedInt32Array(); var field:=PackedByteArray() # 1 稻田
var dyke:=PackedByteArray()   # 高度(尺)
var bridge:=PackedByteArray(); var dep:=PackedByteArray() # 1黏土 2石脉
var tree:=PackedByteArray(); var age:=PackedFloat32Array() # tree 种类+1
var silt:=PackedByteArray(); var irr:=PackedByteArray(); var fl:=PackedByteArray() # 淹没
var n1:=FastNoiseLite.new(); var n2:=FastNoiseLite.new(); var n3:=FastNoiseLite.new()
var lock:=PackedByteArray(); var trees0:=1; var level:=0.0; var canals:=0; var astar:=AStarGrid2D.new(); var south_open:=true
static func idx(x:int,y:int)->int: return y*N+x
static func inb(x:int,y:int)->bool: return x>=0 and y>=0 and x<N and y<N
func setup(k:String,s:int,w:float):
	kind=k; seed_=s; rw=w
	n1.seed=s; n1.frequency=0.022; n1.fractal_octaves=4
	n2.seed=s+7; n2.frequency=0.010; n2.fractal_type=FastNoiseLite.FRACTAL_RIDGED; n2.fractal_octaves=4
	n3.seed=s+13; n3.frequency=0.06; n3.fractal_octaves=3
func river_z(x:float)->float: return 48.0+n1.get_noise_2d(x*0.55,700.0)*17.0+sin(x*0.045+float(seed_%7))*4.0
func river_d(x:float,z:float)->float:
	var hw=rw
	if kind=="coast": hw+=pow(maxf(0.0,x-40.0),1.25)*0.13
	var d=absf(z-river_z(x))-hw
	if kind=="delta": # 江心洲：两汊
		var u=clampf((x-14.0)/68.0,0.0,1.0); var sp=sin(u*PI)*15.0; var c=river_z(x)
		if sp>0.5: d=minf(absf(z-(c-sp))-hw*0.72,absf(z-(c+sp))-hw*0.72)
	return d
func height(x:float,z:float)->float:
	var d=river_d(x,z); var a=n1.get_noise_2d(x,z); var b=n3.get_noise_2d(x,z)
	if d<0.0: return maxf(-1.5,-0.14-0.24*(-d)+b*0.05)
	var lo={"ford":0.24,"delta":0.20,"hill":0.34,"coast":0.24}[kind]; var hi={"ford":0.86,"delta":0.72,"hill":1.0,"coast":0.86}[kind]
	var h=lerpf(0.05,lo,smoothstep(0.0,1.6,d))+(hi-lo)*smoothstep(3.0,17.0,d+a*11.0)+b*0.055
	var hs={"ford":21.0,"delta":26.0,"hill":11.0,"coast":25.0}[kind]
	var m=smoothstep(hs,hs+17.0,d+a*13.0); var r=clampf(n2.get_noise_2d(x*1.3,z*1.3)*0.5+0.62,0.0,1.3)
	var hill=m*(0.7+8.5*pow(r,3.6))
	var ox=maxf(maxf(-x,x-N),maxf(-z,z-N)) # 图外群山
	if ox>0.0: hill+=smoothstep(3.0,34.0,ox)*smoothstep(3.0,20.0,d)*(1.0+27.0*pow(clampf(n2.get_noise_2d(x*0.75+300.0,z*0.75)*0.75+0.50,0.0,1.4),2.6))
	h+=hill
	if kind=="hill" and h>1.0 and ox<=0.0: # 梯台
		var st=0.8; var q=(h-1.0)/st; var f=q-floorf(q); h=1.0+st*(floorf(q)+smoothstep(0.62,1.0,f))+b*0.03
	return h
func gen():
	hv.resize((N+1)*(N+1)); lock.resize(hv.size()); lock.fill(0)
	for y in N+1: for x in N+1: hv[y*(N+1)+x]=height(x,y)
	for a in [water,road,field,dyke,bridge,dep,tree,silt,irr,fl]: a.resize(N*N); a.fill(0)
	bid.resize(N*N); bid.fill(-1); age.resize(N*N)
	var r=RandomNumberGenerator.new(); r.seed=seed_
	for y in N: for x in N:
		if ch(x,y)<0.02: water[idx(x,y)]=1
	_blobs(r,1,5,func(x,y): var d=river_d(x,y); return d>3.0 and d<13.0 and ch(x,y)<1.3)
	_blobs(r,2,5,func(x,y): return ch(x,y)>0.95 and ch(x,y)<2.4 and river_d(x,y)<32.0)
	for y in N: for x in N:
		var i=idx(x,y)
		if water[i] or dep[i] or ch(x,y)<0.16: continue
		var h=ch(x,y); var f=n1.get_noise_2d(x*1.9+90.0,y*1.9)+n3.get_noise_2d(x,y)*0.3
		var p=0.06+smoothstep(-0.02,0.20,f)*0.90+smoothstep(1.2,2.2,h)*0.10; if h>2.0: p*=0.42*smoothstep(-0.1,0.25,f)+0.06
		if h>5.0: p*=0.4
		if r.randf()<p: tree[i]=_ttype(h,r); age[i]=0.75+0.25*r.randf()
	trees0=maxi(1,ntree()); irrigate(); init_nav()
func init_nav():
	astar.region=Rect2i(0,0,N,N); astar.diagonal_mode=AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES; astar.default_compute_heuristic=AStarGrid2D.HEURISTIC_OCTILE; astar.default_estimate_heuristic=AStarGrid2D.HEURISTIC_OCTILE; astar.update()
	for y in N: for x in N: nav(x,y)
func _ttype(h:float,r:RandomNumberGenerator)->int:
	var q=r.randf()
	if h>2.6: return 4 if q<0.55 else 5 if q<0.85 else 3
	if h<0.4: return 1 if q<0.4 else 2 if q<0.75 else 6
	return 1 if q<0.30 else 2 if q<0.55 else 3 if q<0.75 else 4 if q<0.88 else 7
func _blobs(r:RandomNumberGenerator,v:int,n:int,ok:Callable):
	var c=0
	for t in 4000:
		if c>=n: return
		var x=r.randi_range(10,N-11); var y=r.randi_range(10,N-11)
		if not ok.call(x,y): continue
		var far=true
		for yy in range(y-9,y+10): for xx in range(x-9,x+10):
			if inb(xx,yy) and dep[idx(xx,yy)]==v: far=false
		if not far: continue
		c+=1; var rr=r.randf_range(2.6,3.8)
		for yy in range(y-5,y+6): for xx in range(x-5,x+6):
			if inb(xx,yy) and Vector2(xx-x,yy-y).length()<rr+n3.get_noise_2d(xx*3.0,yy*3.0)*1.6 and water[idx(xx,yy)]==0: dep[idx(xx,yy)]=v
func vh(x:int,y:int)->float: return hv[y*(N+1)+x]
func ch(x:int,y:int)->float: return (vh(x,y)+vh(x+1,y)+vh(x,y+1)+vh(x+1,y+1))*0.25
func h_at(p:Vector2)->float:
	var x=clampf(p.x,0,N-0.001); var y=clampf(p.y,0,N-0.001); var i=int(x); var j=int(y); var u=x-i; var v=y-j
	return lerpf(lerpf(vh(i,j),vh(i+1,j),u),lerpf(vh(i,j+1),vh(i+1,j+1),u),v)
func ntree()->int:
	var c=0
	for i in N*N: if tree[i]>0 and age[i]>0.5: c+=1
	return c
func nav(x:int,y:int):
	var i=idx(x,y); var p=Vector2i(x,y); var solid=(water[i]>0 and bridge[i]==0) or (bid[i]>=0 and road[i]==0) or dyke[i]>3
	astar.set_point_solid(p,solid); astar.set_point_weight_scale(p,1.0 if road[i] or bridge[i] else 3.2)
func flatten(x:int,y:int,w:int,d:int,keep_water:=false)->float:
	var s=0.0; var n=0.0
	for j in range(y,y+d+1): for i in range(x,x+w+1):
		if keep_water and vh(i,j)<0.05: continue
		var k=3.0 if lock[j*(N+1)+i] else 1.0; s+=vh(i,j)*k; n+=k
	s=maxf(s/maxf(n,1.0),0.15)
	for j in range(y,y+d+1): for i in range(x,x+w+1):
		var q=j*(N+1)+i
		if keep_water and hv[q]<0.05: continue
		if lock[q]==0: hv[q]=s
		if lock[q]<250: lock[q]+=1
	return s
func unlock(x:int,y:int,w:int,d:int):
	for j in range(y,y+d+1): for i in range(x,x+w+1):
		var q=j*(N+1)+i
		if lock[q]>0: lock[q]-=1
func span(x:int,y:int,w:int,d:int)->float:
	var a=99.0; var b=-99.0
	for j in range(y,y+d+1): for i in range(x,x+w+1): a=minf(a,vh(i,j)); b=maxf(b,vh(i,j))
	return b-a
func dig(x:int,y:int):
	for j in 2: for i in 2: hv[(y+j)*(N+1)+x+i]=minf(vh(x+i,y+j),0.02)
	hv[y*(N+1)+x]=minf(vh(x,y),-0.2); hv[(y+1)*(N+1)+x+1]=minf(vh(x+1,y+1),-0.2); hv[y*(N+1)+x+1]=minf(vh(x+1,y),-0.2); hv[(y+1)*(N+1)+x]=minf(vh(x,y+1),-0.2)
	water[idx(x,y)]=2
func canal_ok(x:int,y:int)->bool:
	for q in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]:
		if inb(x+q.x,y+q.y) and water[idx(x+q.x,y+q.y)]>0: return true
	return false
func irrigate(wheels:Array=[]):
	irr.fill(0); canals=0
	var q:=PackedInt32Array(); var dist:=PackedInt32Array(); dist.resize(N*N); dist.fill(99)
	for i in N*N:
		if water[i]>0: q.append(i); dist[i]=0
		if water[i]==2: canals+=1
	var k=0
	while k<q.size():
		var i=q[k]; k+=1; if dist[i]>=6: continue
		var x=i%N; var y=i/N
		for o in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]:
			if inb(x+o.x,y+o.y):
				var j=idx(x+o.x,y+o.y)
				if dist[j]>dist[i]+1 and ch(x+o.x,y+o.y)<1.15: dist[j]=dist[i]+1; q.append(j)
	for i in N*N: if dist[i]<=6 and water[i]==0: irr[i]=1
	for w in wheels:
		for y in range(w[1]-w[2],w[1]+w[2]+1): for x in range(w[0]-w[2],w[0]+w[2]+1):
			if inb(x,y) and Vector2(x-w[0],y-w[1]).length()<=w[2] and water[idx(x,y)]==0: irr[idx(x,y)]=2
## 水位 lv(世界单位) 时淹没的格子：从江面连通漫延，高地与堤坝阻挡
func flood(lv:float,bonus:=0)->PackedByteArray:
	var o:=PackedByteArray(); o.resize(N*N); var q:=PackedInt32Array()
	for i in N*N: if water[i]>0: q.append(i); o[i]=1
	var k=0
	while k<q.size():
		var i=q[k]; k+=1; var x=i%N; var y=i/N
		for e in 4:
			var xx=x+[1,-1,0,0][e]; var yy=y+[0,0,1,-1][e]
			if xx<0 or yy<0 or xx>=N or yy>=N: continue
			var j=yy*N+xx; if o[j]: continue
			var h=ch(xx,yy); if dyke[j]>0: h+=(dyke[j]+bonus)*D.CHI
			if h<lv-0.01: o[j]=1; q.append(j)
	return o
func path(a:Vector2i,b:Vector2i)->PackedVector2Array:
	if not inb(a.x,a.y) or not inb(b.x,b.y): return PackedVector2Array()
	var sa=astar.is_point_solid(a); var sb=astar.is_point_solid(b)
	if sa: astar.set_point_solid(a,false)
	if sb: astar.set_point_solid(b,false)
	var p=astar.get_id_path(a,b); if sa: astar.set_point_solid(a,true)
	if sb: astar.set_point_solid(b,true)
	var r=PackedVector2Array(); for c in p: r.append(Vector2(c)+Vector2(0.5,0.5))
	return r
const SAVED:=["hv","lock","water","road","bid","field","dyke","bridge","dep","tree","age","silt","irr","fl"]
func save()->Dictionary:
	var d={"kind":kind,"seed":seed_,"rw":rw,"trees0":trees0,"level":level,"canals":canals}
	for k in SAVED: d[k]=get(k)
	return d
func load_from(d:Dictionary):
	setup(d.kind,d.seed,d.rw); trees0=d.trees0; level=d.level; canals=d.canals
	for k in SAVED: set(k,d[k])
	init_nav()
