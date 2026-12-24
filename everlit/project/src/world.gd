class_name World extends RefCounted
const W := 2000
const H := 800
var tile := PackedByteArray(); var wall := PackedByteArray(); var liq := PackedByteArray(); var flag := PackedByteArray()
var og := PackedInt32Array()          # 摆放物索引
var objs := {}                         # id -> {k,x,y,w,h,...}
var next_id := 1
var chunks := {}                       # 区块 -> [id]
var img: Image; var dirty := true
var surf := PackedInt32Array(); var biome := PackedByteArray()
var y_fung := PackedInt32Array(); var y_crys := PackedInt32Array(); var y_mag := PackedInt32Array()
var dmg := {}                          # 正在被挖的方块
var active := {}                       # 活动液体
var sites := {}                        # 头目地点等
var spawn := Vector2i(1000, 100)
var seed_ := 1
var mapimg: Image
var rng := RandomNumberGenerator.new()
var mcol := []

func idx(x:int,y:int)->int: return y*W+x
func inb(x:int,y:int)->bool: return x>=0 and y>=0 and x<W and y<H
func gt(x:int,y:int)->int: return tile[y*W+x] if (x>=0 and y>=0 and x<W and y<H) else (0 if y<0 else 13)
func gw(x:int,y:int)->int: return wall[y*W+x] if (x>=0 and y>=0 and x<W and y<H) else 0
func solid(x:int,y:int)->bool:
	if y<0: return x<0 or x>=W
	if x<0 or x>=W or y>=H: return true
	var i:=y*W+x; var t:=tile[i]
	if t>0 and t!=40: return true
	var o:=og[i]
	return o>0 and objs[o].k=="door" and (not objs[o].get("open",false) or (mob and objs[o].has("ot")))
# 自动打开的门只让人过，怪物进不来；自己敞开的或被撞开的门例外
var mob := false
func airy(x:int,y:int)->bool: return inb(x,y) and (tile[y*W+x]==0 or tile[y*W+x]==40)
func stand(x:int,y:int)->bool: return airy(x,y) and airy(x,y-1) and airy(x,y-2) and tile[(y+1)*W+x]>0 and liq[y*W+x]==0
func nav(a:Vector2i,rad:int)->Dictionary: # 居民能走到的所有落脚点，值为上一步
	var out:={a:a}; var q:=[a]; var i:=0
	while i<q.size() and q.size()<700:
		var c:Vector2i=q[i]; i+=1
		for s in [-1,1]:
			var x:int=c.x+s; if absi(x-a.x)>rad: continue
			var e:=Vector2i(-1,-1)
			if stand(x,c.y): e=Vector2i(x,c.y)
			elif airy(x,c.y):
				if airy(x,c.y-1) and airy(x,c.y-2):
					for d in range(1,7):
						if stand(x,c.y+d): e=Vector2i(x,c.y+d); break
						if not airy(x,c.y+d): break
			else:
				for u in range(1,4):
					if not airy(c.x,c.y-2-u): break
					if stand(x,c.y-u): e=Vector2i(x,c.y-u); break
			if e.x>=0 and not out.has(e): out[e]=c; q.append(e)
	return out
func px(x:int,y:int)->void:
	var i:=y*W+x; var cr:int=0
	if dmg.has(i): cr=clampi(int(dmg[i][0]/float(maxi(1,D.THP[tile[i]][0] if tile[i]<36 else 30))*4),0,3)
	img.set_pixel(x,y,Color8(tile[i],wall[i],liq[i],(flag[i]&3)|(cr<<2))); dirty=true
func set_t(x:int,y:int,t:int)->void:
	if not inb(x,y): return
	var i:=y*W+x; tile[i]=t; flag[i]=0; dmg.erase(i)
	if t>0 and t!=40: liq[i]=0
	px(x,y); wake(x,y); if y>0 and t>0 and t!=40 and flag[i+W if y<H-1 else i]>0: flag[i+W]=0; px(x,y+1)
	mapcol(x,y)
func set_w(x:int,y:int,t:int)->void: wall[y*W+x]=t; px(x,y); mapcol(x,y)
func wake(x:int,y:int)->void:
	for d in [Vector2i(0,0),Vector2i(1,0),Vector2i(-1,0),Vector2i(0,-1),Vector2i(0,1)]:
		var a:int=x+d.x; var b:int=y+d.y
		if inb(a,b) and liq[b*W+a]>0: active[b*W+a]=true
func rebuild_img()->void:
	var d:=PackedByteArray(); d.resize(W*H*4)
	for i in W*H:
		var j:=i*4; d[j]=tile[i]; d[j+1]=wall[i]; d[j+2]=liq[i]; d[j+3]=flag[i]&3
	img=Image.create_from_data(W,H,false,Image.FORMAT_RGBA8,d); dirty=true
	for i in 36: mcol.append(_avg(i))

func _avg(i:int)->Color:
	if i==0: return Color(0,0,0)
	var a:Image=D.t("terrain").get_image(); if a.is_compressed(): a.decompress()
	var k:=i-1; var c:=Color(0,0,0); var o:=Vector2i(k%8*128,k/8*128)
	for y in 6: for x in 6: c+=a.get_pixel(o.x+x*21+3,o.y+y*21+3)
	return c/36.0
func mapcol(x:int,y:int)->void:
	if mapimg==null or mapimg.get_pixel(x,y).a<.5: return
	reveal(x,y)
func reveal(x:int,y:int)->void:
	var i:=y*W+x; var c:Color; var t:=tile[i]
	if t==40: c=Color(.5,.35,.22)
	elif t>0: c=mcol[t]
	elif liq[i]>=128: c=Color(1,.45,.15)
	elif liq[i]>0: c=Color(.2,.45,.8)
	elif wall[i]>0: c=mcol[wall[i]]*.38
	elif y<surf[x]: c=Color(.42,.55,.78)
	else: c=Color(.07,.06,.11)
	if flag[i]==1: c=Color(.4,.66,.3)
	elif flag[i]==2: c=Color(.2,.8,.7)
	c.a=1; mapimg.set_pixel(x,y,c)

# ---------------- 摆放物 ----------------
func ck(x:int,y:int)->int: return (y>>5)*1000+(x>>5)
func add_obj(k:String,x:int,y:int,w:int,h:int,extra:Dictionary={})->int:
	var o:={"k":k,"x":x,"y":y,"w":w,"h":h}; o.merge(extra); var id:=next_id; next_id+=1; o["id"]=id; objs[id]=o
	for b in range(y,y+h): for a in range(x,x+w): if inb(a,b): og[b*W+a]=id
	var c:=ck(x,y); if not chunks.has(c): chunks[c]=[]
	chunks[c].append(id); return id
func del_obj(id:int)->void:
	var o:Dictionary=objs[id]
	for b in range(o.y,o.y+o.h): for a in range(o.x,o.x+o.w): if inb(a,b) and og[b*W+a]==id: og[b*W+a]=0
	chunks[ck(o.x,o.y)].erase(id); objs.erase(id)
func obj_at(x:int,y:int)->Dictionary:
	if not inb(x,y): return {}
	var i:=og[y*W+x]; return objs[i] if i>0 else {}
func can_obj(k:String,x:int,y:int)->bool:
	var d:Dictionary=D.objs[k]
	for b in range(y,y+d.h): for a in range(x,x+d.w):
		if not inb(a,b) or tile[b*W+a]>0: return false
		var o:=og[b*W+a]; if o>0 and objs[o].k!="deco": return false
		if liq[b*W+a]>=128: return false
	if d.get("any",false):
		if gw(x,y)>0 or solid(x,y+1) or solid(x-1,y) or solid(x+1,y) or solid(x,y-1) or gt(x,y+1)==40: return true
		var u:=obj_at(x,y+1); return not u.is_empty() and D.objs.get(u.k,{}).get("surf",false)
	if d.h==1 and d.w==1:
		var u2:=obj_at(x,y+1); if not u2.is_empty() and D.objs.get(u2.k,{}).get("surf",false): return true
	for a in range(x,x+d.w): if not (solid(a,y+d.h) or gt(a,y+d.h)==40): return false
	return true
func near_obj(p:Vector2,r:int)->Array:
	var out:=[]; var cx:=int(p.x/16); var cy:=int(p.y/16)
	for c in range((cy-r)>>5,((cy+r)>>5)+1): for a in range((cx-r)>>5,((cx+r)>>5)+1):
		for id in chunks.get(c*1000+a,[]):
			var o:Dictionary=objs[id]; if absf(o.x+o.w*.5-cx)<=r and absf(o.y+o.h*.5-cy)<=r: out.append(o)
	return out

# ---------------- 碰撞 ----------------
# pos 为中心；返回 {p,v,floor,wall,ceil}
func move(p:Vector2,v:Vector2,hw:float,hh:float,dt:float,drop:=false,step:=false)->Dictionary:
	var r:={"floor":false,"wall":0,"ceil":false,"step":0.0}
	var n:=ceili(maxf(absf(v.x),absf(v.y))*dt/12.0); n=maxi(n,1); var s:=v*dt/n
	for k in n:
		if s.x!=0:
			p.x+=s.x; var x:=floori((p.x+signf(s.x)*hw)/16.0); var hit:=false; var y0:=floori((p.y-hh+.01)/16); var y1:=floori((p.y+hh-.01)/16)
			for y in range(y0,y1+1): if solid(x,y): hit=true; break
			if hit and step and v.y>=0 and solid(x,y1):
				var ok:=true
				for y in range(y0-1,y1): if solid(x,y): ok=false; break
				var bx0:=floori((p.x-hw+.01)/16); var bx1:=floori((p.x+hw-.01)/16)
				for bx in range(bx0,bx1+1): if solid(bx,y0-1): ok=false
				if ok:
					var ny:=y1*16.0-hh-.01
					if p.y-ny<=16.5: r.step=p.y-ny; p.y=ny; hit=false
			if hit:
				p.x=(x*16.0-hw-.01) if s.x>0 else ((x+1)*16.0+hw+.01); r.wall=int(signf(s.x)); s.x=0; v.x=0
		if s.y!=0:
			var ob:=p.y+hh; p.y+=s.y; var x0:=floori((p.x-hw+.01)/16); var x1:=floori((p.x+hw-.01)/16)
			if s.y>0:
				var y:=floori((p.y+hh)/16)
				for x in range(x0,x1+1):
					if solid(x,y) or (not drop and gt(x,y)==40 and ob<=y*16.0+.5):
						p.y=y*16.0-hh-.001; r.floor=true; v.y=0; s.y=0; break
			else:
				var y:=floori((p.y-hh)/16)
				for x in range(x0,x1+1): if solid(x,y): p.y=(y+1)*16.0+hh+.001; r.ceil=true; v.y=0; s.y=0; break
	r["p"]=p; r["v"]=v; return r
func los(a:Vector2,b:Vector2)->bool:
	var n:=int(a.distance_to(b)/12)+1
	for i in n: var q:=a.lerp(b,i/float(n)); if solid(int(q.x/16),int(q.y/16)): return false
	return true
func liq_at(p:Vector2)->int:
	var x:=int(p.x/16); var y:=int(p.y/16); if not inb(x,y): return 0
	var q:=liq[y*W+x]; if q==0: return 0
	var a:=(q&127)/100.0; if fposmod(p.y,16.0)/16.0<1.0-a and liq[maxi(0,y-1)*W+x]==0: return 0
	return 2 if q>=128 else 1

# ---------------- 液体 ----------------
func sim_liquid(budget:int)->void:
	if active.is_empty(): return
	var keys:=active.keys(); var n:=0
	keys.sort(); keys.reverse()
	for i in keys:
		n+=1; if n>budget: break
		active.erase(i); var q:=liq[i]; if q==0: continue
		var f:=q&128; var a:=q&127; var x:int=i%W; var y:int=i/W
		if y>=H-1: continue
		var b:int=i+W; var ch:=false
		if not solid(x,y+1):
			var o:=liq[b]
			if o>0 and (o&128)!=f: _react(i,b); continue
			var room:=100-(o&127); var m:=mini(room,a)
			if m>0: liq[b]=((o&127)+m)|f; a-=m; ch=true; px(x,y+1); active[b]=true
		if a>0 and a<=3 and not ch and solid(x,y+1): a=0; ch=true
		if a>0:
			for dx in ([-1,1] if rng.randf()<.5 else [1,-1]):
				if x+dx<0 or x+dx>=W or solid(x+dx,y): continue
				var j:int=i+dx; var o:=liq[j]
				if o>0 and (o&128)!=f: _react(i,j); a=liq[i]&127; break
				var oa:=o&127
				if oa<a-1:
					var m:=(a-oa)/2; if f>0 and rng.randf()<.5: active[i]=true; continue
					liq[j]=(oa+m)|f; a-=m; ch=true; px(x+dx,y); active[j]=true
		if ch: liq[i]=(a|f) if a>0 else 0; px(x,y); wake(x,y)
func _react(i:int,j:int)->void:
	var l:=i if liq[i]>=128 else j; var w:=j if l==i else i
	liq[w]=0; liq[l]=0; tile[l]=13; px(l%W,l/W); px(w%W,w/W); wake(l%W,l/W); wake(w%W,w/W)

# ---------------- 生成 ----------------
func _n(sd:int,fr:float,type:int=FastNoiseLite.TYPE_SIMPLEX_SMOOTH,oct:int=3,rid:=false)->FastNoiseLite:
	var n:=FastNoiseLite.new(); n.seed=sd; n.frequency=fr; n.noise_type=type; n.fractal_octaves=oct; n.fractal_type=FastNoiseLite.FRACTAL_RIDGED if rid else FastNoiseLite.FRACTAL_FBM; return n
func generate(sd:int,cb:Callable)->void:
	seed_=sd; rng.seed=sd; var N:=W*H
	for a in [tile,wall,liq,flag]: a.resize(N); a.fill(0)
	og.resize(N); og.fill(0); surf.resize(W); biome.resize(W); y_fung.resize(W); y_crys.resize(W); y_mag.resize(W)
	await cb.call(.02,"山谷正在成形")
	var nh:=_n(sd,.006); var nh2:=_n(sd+1,.03); var ne:=_n(sd+2,.02); var flip:=rng.randf()<.5
	for x in W:
		var u:=x if not flip else W-1-x; var e:=ne.get_noise_1d(x)*30
		biome[x]=1 if u+e<620 and u+e>90 else (2 if u+e>1420 and u+e<1910 else 0)
		var amp:=34.0 if biome[x]!=2 else 16.0; var h:=150+nh.get_noise_1d(x)*amp*1.3+nh2.get_noise_1d(x)*7
		var c:=absf(x-1000.0); h=lerpf(146.0+nh2.get_noise_1d(x)*2,h,smoothstep(26,120,c)); if u<620 and u>90: h-=14*smoothstep(0,200,minf(u-90,620-u))
		if x<40 or x>W-41: h-=(40-mini(x,W-1-x))*1.6
		surf[x]=int(h); y_fung[x]=int(330+ne.get_noise_2d(x,500)*40); y_crys[x]=int(478+ne.get_noise_2d(x,900)*36); y_mag[x]=int(628+ne.get_noise_2d(x,1300)*26)
	sites["flip"]=flip
	await cb.call(.08,"水在石头里找路")
	var im:=[]
	for q in [_n(sd+10,.022,FastNoiseLite.TYPE_SIMPLEX_SMOOTH,2,true),_n(sd+11,.016,FastNoiseLite.TYPE_SIMPLEX_SMOOTH,3),_n(sd+12,.045,FastNoiseLite.TYPE_SIMPLEX_SMOOTH,3),_n(sd+13,.03,FastNoiseLite.TYPE_SIMPLEX_SMOOTH,3)]:
		im.append(q.get_image(W,H,false,false,false).get_data()); await cb.call(.08+.04*im.size(),"水在石头里找路")
	var n0:PackedByteArray=im[0]; var n1:PackedByteArray=im[1]; var n2:PackedByteArray=im[2]; var n3:PackedByteArray=im[3]
	for y in range(90,H):
		if y%60==0: await cb.call(.26+.4*(y-90)/float(H-90),["泥土一层层沉下来","有人在很深的地方敲石头","荧菌开始发光","晶石慢慢长大","最底下还烧着"][clampi((y-90)/142,0,4)])
		var row:=y*W
		for x in W:
			var s:=surf[x]; if y<s: continue
			var i:=row+x; var d:=y-s; var m:=n2[i]; var t:=2; var b:=biome[x] if d<12 else biome[clampi(x+(n1[i]-128)*mini(d,60)/110,0,W-1)]; var cav:=n1[i]; var tun:=n0[i]; var open:=false; var w:=0
			if y>=y_mag[x]: t=11 if m<150 else (10 if m<176 else 13); w=11; open=cav>146 or tun>222
			elif y>=y_crys[x]: t=12 if m<148 else 10; w=12; open=cav>150 or tun>224
			elif y>=y_fung[x]:
				var u:=x if not flip else W-1-x
				if b==1 and y+(m-128)/5<436: t=7 if m<150 else 2; w=7
				elif b==2 and y+(m-128)/5<436: t=5 if m<160 else 2; w=5
				elif u>430 and u<1580: t=9 if m<132 else (8 if m<168 else 2); w=9
				else: t=10 if m<150 else 2; w=10
				open=cav>144 or tun>222
			else:
				if b==1: t=(6 if d<7+m/30 else (7 if m>124 else 2)) if d<150 else (7 if m>140 else 2); w=7 if d>20 else 6
				elif b==2: t=4 if d<9+m/22 else (5 if m>84 else 2); w=5
				else:
					var k:=d/70.0; t=1 if (d<5 or m>90+k*70) else 2
					if t==2 and m<70: t=3
					if t==1 and n3[i]>178: t=22
					w=1 if d<40 else 2
				var th:=lerpf(178,150,clampf(d/90.0,0,1)); open=d>5 and (cav>th or tun>lerpf(240,224,clampf(d/70.0,0,1)))
			if open: tile[i]=0
			else: tile[i]=t
			if d>2 and (d<75 or n3[i]<(170 if y<330 else 150)): wall[i]=w
	await cb.call(.68,"矿脉埋进了山里")
	_entrances(); _ores(); _pools(); _structures(); await cb.call(.82,"旧时候的人盖过房子")
	_grass(); _plants(); await cb.call(.93,"种子落了地")
	mapimg=Image.create(W,H,false,Image.FORMAT_RGBA8)
	for x in range(0,26): for y in H:
		for a in [x,W-1-x]: if y>surf[a]-3 and tile[y*W+a]==0: tile[y*W+a]=2 if y<600 else 13
	for y in range(H-8,H): for x in W: tile[y*W+x]=13
	rebuild_img(); await cb.call(1.0,"天还没有亮")

func natural(t:int)->bool: return t>0 and t<14 or t==22
func blob(cx:float,cy:float,r:float,t:int,only:=true)->void:
	for y in range(int(cy-r),int(cy+r)+1): for x in range(int(cx-r),int(cx+r)+1):
		if inb(x,y) and Vector2(x-cx,y-cy).length()<r+rng.randf()*.7-.3 and (not only or natural(tile[y*W+x])): tile[y*W+x]=t
func dig(cx:float,cy:float,r:float)->void:
	for y in range(int(cy-r),int(cy+r)+1): for x in range(int(cx-r),int(cx+r)+1):
		if inb(x,y) and Vector2(x-cx,y-cy).length()<r+rng.randf()*.8-.4 and tile[y*W+x]!=13: tile[y*W+x]=0
func _entrances()->void:
	for k in 11:
		var x:=float(140+k*172+rng.randi_range(-40,40)); if absf(x-1000)<70: x+=90
		var y:=float(surf[int(x)]-2); var a:=rng.randf_range(.5,1.1)*(1 if rng.randf()<.5 else -1); var r:=3.0
		for s in 80: dig(x,y,r); x+=sin(a)*1.7; y+=cos(a)*1.5; a+=rng.randf_range(-.28,.28); a=clampf(a,-1.25,1.25); r=clampf(r+rng.randf_range(-.4,.4),2.2,4.2); x=clampf(x,40,W-40)
func vein(t:int,n:int,y0:int,y1:int,sz:int,bio:=-1,host:=-1)->int:
	var made:=0
	for k in n*3:
		if made>=n: break
		var x:=rng.randi_range(45,W-46); var a:=maxi(y0,surf[x]+6); if a>=y1: continue
		var y:=rng.randi_range(a,y1); if bio>=0 and biome[x]!=bio: continue
		if not natural(tile[y*W+x]) or (host>=0 and tile[y*W+x]!=host): continue
		var fx:=float(x); var fy:=float(y); made+=1
		for s in rng.randi_range(sz/2,sz):
			for d in [Vector2i(0,0),Vector2i(1,0),Vector2i(0,1)]:
				var i=(int(fy)+d.y)*W+int(fx)+d.x; if inb(int(fx)+1,int(fy)+1) and natural(tile[i]): tile[i]=t; flag[i]=0
			fx+=rng.randf_range(-1.4,1.4); fy+=rng.randf_range(-1,1)
	return made
func _ores()->void:
	vein(24,360,0,470,10); vein(25,430,0,340,9); vein(26,430,185,480,9); vein(28,150,240,620,8); vein(27,230,200,470,9,1); vein(29,250,330,480,9,-1,9); vein(30,330,480,640,9); vein(31,300,640,785,9)
	vein(33,60,220,600,4); vein(34,60,220,600,4); vein(35,55,220,600,4); vein(3,160,0,470,16); vein(8,60,330,470,12)
func _pools()->void:
	for k in 1500:
		var x:=rng.randi_range(60,W-60); var y:=rng.randi_range(surf[x]+15,H-20); var lava:=y>y_mag[x]-10
		if k%4==0: y=rng.randi_range(y_mag[x],H-14); lava=true
		if tile[y*W+x]!=0: continue
		if not lava and k%3==0: continue
		while y<H-10 and tile[(y+1)*W+x]==0: y+=1
		for r in rng.randi_range(2,9):
			var a:=x; var b:=x; while a>30 and tile[y*W+a-1]==0 and x-a<34: a-=1
			while b<W-30 and tile[y*W+b+1]==0 and b-x<34: b+=1
			if x-a>=34 or b-x>=34: break
			var ok:=true
			for c in range(a,b+1): if tile[(y+1)*W+c]==0 and liq[(y+1)*W+c]==0: ok=false; break
			if not ok: break
			for c in range(a,b+1): liq[y*W+c]=100|(128 if lava else 0)
			y-=1; if tile[y*W+x]!=0: break
	for k in 5: # 地表湖
		var x:=rng.randi_range(660,1340); if absi(x-1000)<100: continue
		var r:=rng.randi_range(12,20); var y:=surf[x]
		for a in range(-r,r+1): y=maxi(y,surf[x+a])
		for a in range(-r,r+1):
			var dp:=int(sqrt(maxf(0,1-pow(a/float(r),2)))*r*.55)
			for b in range(mini(surf[x+a],y),y+dp): var i:=b*W+x+a; tile[i]=0; wall[i]=0; if b>=y: liq[i]=100
			for b in range(y+dp,y+dp+4): if tile[b*W+x+a]==0: tile[b*W+x+a]=1
			if dp>0: surf[x+a]=y+dp
func rect(x0:int,y0:int,w:int,h:int,t:int,wl:int,inner:=0)->void:
	for y in range(y0,y0+h): for x in range(x0,x0+w):
		if not inb(x,y): continue
		var i:=y*W+x; if og[i]>0: del_obj(og[i])
		liq[i]=0; flag[i]=0
		var ed:=x==x0 or x==x0+w-1 or y==y0 or y==y0+h-1; tile[i]=t if ed else inner; wall[i]=wl
func put(k:String,x:int,y:int,ex:Dictionary={})->void: # y 为地面方块行
	var d:Dictionary=D.objs[k]; var yy:int=y-d.h
	for b in range(yy,y): for a in range(x,x+d.w): if not inb(a,b) or tile[b*W+a]>0 or og[b*W+a]>0: return
	for a in range(x,x+d.w): if tile[y*W+a]==0: return
	add_obj(k,x,yy,d.w,d.h,ex)
func loot(z:int)->Array:
	var L:=[]; var r:=rng
	var sp:=[["boots","band","cloudjar","feathercharm","magnet","glove"],["band","bandmana","clover","feathercharm","cloudjar"],["clover","shell","bandmana","glove","minerlens"],["minerlens","clover","necklace","shell"],["necklace","medal","glove","cape"]]
	if r.randf()<[.55,.6,.65,.7,.8][z]: L.append([sp[z][r.randi()%sp[z].size()],1])
	L.append([["copperbar","ironbar","frostbar","crystalbar","emberbar"][z],r.randi_range(4,10)]); L.append([["p_heal","p_heal","p_heal","p_heal2","p_heal2"][z],r.randi_range(2,4)])
	if r.randf()<.6: L.append([["p_speed","p_iron","p_light","p_might","p_mana"][r.randi()%5],r.randi_range(1,3)])
	if r.randf()<.6: L.append(["o_torch",r.randi_range(8,20)])
	if r.randf()<.5: L.append(["arrow",r.randi_range(25,60)])
	if r.randf()<.4: L.append(["bomb",r.randi_range(2,6)])
	if r.randf()<.3: L.append([["ruby","sapphire","emerald"][r.randi()%3],r.randi_range(2,5)])
	L.append(["coin",r.randi_range(20,60)*(z+1)])
	return L
func cabin(x:int,y:int,z:int)->void:
	var w:=rng.randi_range(12,19); var h:=7; var b:int=[19,17,14,15,15][z] if z!=1 else 17; var wl:int=[19,20,14,15,15][z]; var fl:=2 if rng.randf()<.35 else 1
	for f in fl:
		var y0:=y-f*(h-1); rect(x,y0,w,h,b,wl)
		for k in rng.randi_range(2,7): var a:=x+rng.randi()%w; var c:=y0+rng.randi()%(h-1); if tile[c*W+a]>0: tile[c*W+a]=0
		for k in 6: wall[(y0+1+rng.randi()%(h-2))*W+x+1+rng.randi()%(w-2)]=2
		var g:=y0+h-1
		for a in range(x,x+w): tile[g*W+a]=b
		if f>0: for a in range(3): tile[g*W+x+w/2-1+a]=40
		put("chestgold" if z>=3 else "chest",x+2+rng.randi()%(w-5),g,{"inv":loot(z),"wild":true}) if f==fl-1 else null
		for q in 4: put(["table","chair","barrel","crate","bookcase","cabinet","candle","keg","banner","skull"][rng.randi()%10],x+1+rng.randi()%(w-4),g)
		add_obj("torch",x+1+rng.randi()%(w-2),y0+2,1,1) if rng.randf()<.5 and og[(y0+2)*W+x+1]==0 else null
	for s in [x,x+w-1]: # 门洞
		for c in 3: tile[(y+h-2-c)*W+s]=0
		for k in 4: var a:int=s+(k+1)*(-1 if s==x else 1); if s==x or true: for c in 3: if inb(a,y+h-2-c) and (a<x or a>=x+w): tile[(y+h-2-c)*W+a]=0
func _structures()->void:
	# 长明塔与老守灯人的小屋
	var gy:=146
	for x in range(975,1026):
		for y in range(gy-30,gy): tile[y*W+x]=0; wall[y*W+x]=0; liq[y*W+x]=0
		for y in range(gy,gy+14): if tile[y*W+x]==0 or y<gy+4: tile[y*W+x]=1
		surf[x]=gy
	for x in range(992,1009): tile[gy*W+x]=14; tile[(gy+1)*W+x]=14; 
	for x in range(994,1007): tile[(gy-1)*W+x]=14
	for x in range(992,1009): surf[x]=gy-1 if x>=994 and x<1007 else gy
	put("tower",997,gy-1); sites["tower"]=Vector2i(1000,gy-1); spawn=Vector2i(990,gy)
	# 小屋
	var hx:=1011; rect(hx,gy-6,11,7,19,19); for a in range(hx-1,hx+12): tile[(gy-6)*W+a]=21
	for a in range(hx+1,hx+10): tile[(gy-7)*W+a]=21
	for a in range(hx+3,hx+8): tile[(gy-8)*W+a]=21
	for c in 3: tile[(gy-1-c)*W+hx]=0; tile[(gy-1-c)*W+hx+10]=0
	add_obj("door",hx+10,gy-3,1,3)
	add_obj("door",hx,gy-3,1,3); put("bed",hx+7,gy); put("table",hx+3,gy); put("chair",hx+5,gy); add_obj("lantern",hx+5,gy-5,1,1); surf[hx+5]=gy; sites["home"]=Vector2i(hx+5,gy)
	put("sign",986,gy,{"text":"灯塔往东是荒原，往西也是荒原。请沿着有光的地方走。"}); put("lanternpost",982,gy); put("woodpile",978,gy); put("grave",1024,gy,{"text":"这里睡着上一位守灯人。墓前的泥土是新翻过的。"})
	# 地下房屋
	for k in 130:
		var x:=rng.randi_range(60,W-90); var z:=k%5; var y:=0
		match z:
			0: y=rng.randi_range(surf[x]+25,320)
			1:
				y=rng.randi_range(surf[x]+30,430); if biome[x]!=1: continue
			2: y=rng.randi_range(340,465)
			3: y=rng.randi_range(485,615)
			4: y=rng.randi_range(640,770)
		if absi(x-1000)<40 and y<200: continue
		var ov:=0
		for a in range(0,18,3): for b in range(0,7,3): ov+=1 if tile[(y+b)*W+x+a]==0 else (0 if natural(tile[(y+b)*W+x+a]) else -9)
		if ov>3 and ov<15: cabin(x,y,z)
	_mines(); _sites(); _sky()
	# 晶簇与散件
	var cnt:=0
	for k in 60000:
		if cnt>=70: break
		var x:=rng.randi_range(50,W-50); var y:=rng.randi_range(surf[x]+18,H-20)
		if tile[y*W+x]==0 and tile[(y+1)*W+x]>0 and liq[y*W+x]==0 and tile[y*W+x+1]==0:
			var n:=og[y*W+x]; put("crys_life" if cnt<42 else "crys_mana",x,y+1); if og[y*W+x]!=n: cnt+=1
	for k in 26000:
		var x:=rng.randi_range(40,W-40); var y:=rng.randi_range(surf[x]+8,H-16); if tile[y*W+x]!=0 or tile[(y+1)*W+x]==0 or tile[(y+1)*W+x]==40 or liq[y*W+x]>0: continue
		var r:=rng.randf(); var cr:=y>y_crys[x] and y<y_mag[x]; var fu:=y>y_fung[x] and y<y_crys[x] and tile[(y+1)*W+x] in [8,9]
		if cr and r<.35: put(["crys_small","crys_small","crys_big","crys_big","crys_huge"][rng.randi()%5],x,y+1)
		elif fu and r<.6:
			if r<.2: _tree("shroom",x,y+1)
			elif r<.55: add_obj("deco",x,y,1,1,{"s":"shroom%d"%rng.randi_range(0,7)})
			else: put("barrel",x,y+1)
		elif r<.18: put(["barrel","crate","barrel","crate","rubble","ribcage","skull","gravemark"][rng.randi()%8],x,y+1)
		elif r<.36: add_obj("deco",x,y,1,1,{"s":["d_rock0","d_rock1","d_rock2","d_agaric" if y<330 else "d_rock1"][rng.randi()%4]})
func _mines()->void:
	for k in 7:
		var x:=float(rng.randi_range(300,1700)); if absf(x-1000)<60: x+=120
		var y:=surf[int(x)]+rng.randi_range(40,130); var dir:=1 if rng.randf()<.5 else -1; var len_:=rng.randi_range(50,100)
		for s in len_:
			var ix:=int(x); if ix<50 or ix>W-50: break
			for c in 5: var i:=(y-1-c)*W+ix; tile[i]=0; liq[i]=0; if wall[i]==0 or c==4: wall[i]=19
			tile[y*W+ix]=19 if tile[y*W+ix]==0 or s%9<2 else tile[y*W+ix]
			if s%9==0: for c in 5: wall[(y-1-c)*W+ix]=21
			if s%9==4: add_obj("lantern",ix,y-5,1,1); 
			if s%9==4: tile[(y-6)*W+ix]=19
			if s%13==6: put(["crate","barrel","woodpile","keg"][rng.randi()%4],ix,y)
			if s==len_/2: put("chest",ix,y,{"inv":loot(0)+[["letter",1]],"wild":true})
			if s%17==16: y+=[-1,1,2][rng.randi()%3]
			x+=dir
		sites["mine%d"%k]=Vector2i(int(x),y)
func arena(cx:int,cy:int,w:int,h:int,b:int,wl:int,gaps:=true)->void:
	rect(cx-w/2-2,cy-h-2,w+4,h+5,b,wl)
	for y in range(cy-h-2,cy+3): for x in range(cx-w/2-2,cx+w/2+2):
		var i:=y*W+x; if x<cx-w/2 or x>=cx+w/2 or y<cy-h or y>=cy: tile[i]=b
		else: tile[i]=0
	if gaps: # 两侧入口
		for s in [-1,1]: 
			for k in range(w/2-1,w/2+9): for c in 5: var a:int=cx+s*k; if inb(a,cy-1-c): tile[(cy-1-c)*W+a]=0; liq[(cy-1-c)*W+a]=0
func plats(cx:int,cy:int,w:int,rows:int)->void:
	for r in rows: for s in [-1,1]:
		var c:=cx+int(s*w*.27); for a in range(-5,6): tile[(cy-6-r*6)*W+c+a]=40
func _sites()->void:
	var fl:bool=sites.flip
	# 1 苔冠：离塔约两百格的地表林地石坛
	var x1:=1000+(190 if fl else -190); var y1:=0
	for a in range(-6,7): y1=maxi(y1,surf[x1+a])
	for a in range(-7,8):
		for y in range(y1-20,y1): tile[y*W+x1+a]=0; wall[y*W+x1+a]=0; liq[y*W+x1+a]=0
		for y in range(y1,y1+3): tile[y*W+x1+a]=14
		surf[x1+a]=y1
	add_obj("altar",x1-1,y1-2,3,2,{"boss":0}); add_obj("pillar",x1-6,y1-4,2,4); add_obj("pillar",x1+5,y1-4,2,4); sites["king"]=Vector2i(x1,y1)
	# 2 墓地
	var x2:=360 if not fl else W-360; var y2:=310; arena(x2,y2,64,24,15,15); plats(x2,y2,64,2); add_obj("altar",x2-1,y2-2,3,2,{"boss":1}); add_obj("crypt",x2-20,y2-6,6,6); add_obj("crypt",x2+15,y2-6,6,6)
	for k in 8: put(["grave","gravemark","coffin","skull"][k%4],x2-29+k*7+rng.randi()%3,y2)
	for s in [-28,-12,10,27]: add_obj("torch",x2+s,y2-7,1,1)
	sites["keeper"]=Vector2i(x2,y2)
	# 3 菌林
	var x3:=760 if fl else 1240; var y3:=430; arena(x3,y3,70,26,9,9)
	for a in range(-35,35): tile[y3*W+x3+a]=8
	plats(x3,y3,70,2); add_obj("altar",x3-1,y3-2,3,2,{"boss":2}); for k in 7: _tree("shroom",x3-32+k*10+(4 if k>=3 else 0),y3)
	sites["myco"]=Vector2i(x3,y3)
	# 4 晶窟
	var x4:=620 if not fl else 1380; var y4:=575; arena(x4,y4,74,28,12,12); plats(x4,y4,74,2); add_obj("altar",x4-1,y4-2,3,2,{"boss":3}); for k in 6: put(["crys_huge","crys_big"][k%2],x4-34+k*12,y4)
	for k in [-30,-14,12,29]: add_obj("lantern",x4+k,y4-10,1,1)
	sites["golem"]=Vector2i(x4,y4)
	# 5 熔心
	var x5:=1000+rng.randi_range(-120,120); var y5:=735; arena(x5,y5,90,34,13,11); plats(x5,y5,90,3); add_obj("altar",x5-1,y5-2,3,2,{"boss":4}); sites["worm"]=Vector2i(x5,y5)
	sites["eater"]=sites["tower"]
func _sky()->void:
	for k in 4:
		var x:=260+k*480+rng.randi_range(-60,60); var y:=rng.randi_range(44,66); var r:=rng.randi_range(13,18)
		for a in range(-r,r+1):
			var d:=int((1-pow(a/float(r),2))*7)+1
			for b in range(0,d): tile[(y+b)*W+x+a]=1 if b<3 else 2
		rect(x-5,y-6,11,7,18,18); for c in 3: tile[(y-1-c)*W+x-5]=0; tile[(y-1-c)*W+x+5]=0
		put("chestgold",x-1,y,{"inv":[["cloudjar" if k%2==0 else "feathercharm",1],["goldbar",8],["feather",10],["coin",150]],"wild":true}); add_obj("lantern",x+2,y-5,1,1); put("shrine",x-4,y) 
		sites["sky%d"%k]=Vector2i(x,y)
func _grass()->void:
	for x in range(26,W-26):
		for y in range(30,surf[x]+30):
			var i:=y*W+x; if tile[i]==1 and tile[i-W]==0 and liq[i-W]==0 and biome[x]==0: flag[i]=1
			elif tile[i]==1 and tile[i-W]==0 and biome[x]==1: flag[i]=3
		for y in range(y_fung[x]-20,y_crys[x]+30): var i:=y*W+x; if tile[i]==8 and tile[i-W]==0 and liq[i-W]==0: flag[i]=2
func _tree(sp:String,x:int,y:int,small:=false)->bool: # y 地面行
	for b in range(y-4,y): for a in range(x-1,x+2): if not inb(a,b) or tile[b*W+a]>0 or (og[b*W+a]>0 and objs[og[b*W+a]].k!="deco"): return false
	if tile[y*W+x]==0 or tile[y*W+x]==40: return false
	for b in range(y-3,y): if og[b*W+x]>0: del_obj(og[b*W+x])
	add_obj("tree",x,y-3,1,3,{"sp":sp,"v":rng.randi()%D.TREES[sp],"hp":60,"f":rng.randf()<.5}); return true
func _plants()->void:
	var last:=0
	for x in range(40,W-40):
		var y:=surf[x]; while y<H-1 and tile[y*W+x]==0: y+=1
		if liq[(y-1)*W+x]>0 or og[(y-1)*W+x]>0 or wall[(y-1)*W+x]>0 or tile[y*W+x]>13: continue
		var b:=biome[x]; var r:=rng.randf(); var gap:=x-last
		if absi(x-1000)>30 and gap>(4 if b!=2 else 9) and r<(.32 if b!=2 else .12):
			var sp:String=[["oak","oak","birch","oak","spruce"],["snow","snow","spruce","dead"],["cactus","cactus","dead"]][b][rng.randi()%([5,4,3][b])]
			if _tree(sp,x,y): last=x; continue
		if b==0 and rng.randf()<.42: add_obj("deco",x,y-1,1,1,{"s":["d_fern0","d_fern1","d_flower0","d_flower0","d_bush0","d_bush1","d_rock1","d_ceps","d_honey","d_agaric","d_stump","d_fern0"][rng.randi()%12]})
		elif b!=0 and rng.randf()<.1: add_obj("deco",x,y-1,1,1,{"s":["d_rock0","d_rock1","d_rock2"][rng.randi()%3]})
func seed_ore(t:int,n:int,y0:int,y1:int)->void:
	var before:=tile.duplicate(); vein(t,n,y0,y1,9)
	for i in W*H: if before[i]!=tile[i]: px(i%W,i/W)

func save()->Dictionary:
	return {"w":W,"h":H,"tile":tile.compress(2),"wall":wall.compress(2),"liq":liq.compress(2),"flag":flag.compress(2),"objs":objs,"nid":next_id,"surf":surf,"bio":biome,"yf":y_fung,"yc":y_crys,"ym":y_mag,"sites":sites,"spawn":spawn,"seed":seed_,"map":mapimg.get_data().compress(2)}
func restore(s:Dictionary)->void:
	var N:=W*H; tile=s.tile.decompress(N,2); wall=s.wall.decompress(N,2); liq=s.liq.decompress(N,2); flag=s.flag.decompress(N,2); next_id=s.nid; surf=s.surf; biome=s.bio; y_fung=s.yf; y_crys=s.yc; y_mag=s.ym; sites=s.sites; spawn=s.spawn; seed_=s.seed
	og.resize(N); og.fill(0); objs=s.objs
	for id in objs:
		var o:Dictionary=objs[id]; var c:=ck(o.x,o.y); if not chunks.has(c): chunks[c]=[]
		chunks[c].append(id); for b in range(o.y,o.y+o.h): for a in range(o.x,o.x+o.w): if inb(a,b): og[b*W+a]=id
	mapimg=Image.create_from_data(W,H,false,Image.FORMAT_RGBA8,s.map.decompress(N*4,2)); rebuild_img()
