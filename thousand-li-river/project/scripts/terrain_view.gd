class_name TerrainView
extends Node3D
const CK:=16
const TT:=["","t_broada","t_broadb","t_broadc","t_pinea","t_pineb","t_willow","t_bamboo"]
var w:W; var mat:ShaderMaterial; var wmat:ShaderMaterial; var chunks:={}; var tmm:={}; var tslot:={}
var cimg:Image; var ctex:ImageTexture; var fimg:Image; var ftex:ImageTexture; var himg:Image; var htex:ImageTexture; var pimg:Image; var ptex:ImageTexture; var oimg:Image; var otex:ImageTexture
var paint:=PackedFloat32Array(); var target:=PackedFloat32Array(); var glow:=PackedByteArray(); var pdirty:=true; var waterm:MeshInstance3D
var leafm:={}
static func m(n:String)->Mesh:
	var s=load("res://assets/models/%s.glb"%n); if s==null: push_error("no model "+n); return BoxMesh.new()
	var i=s.instantiate(); var r=_find(i); i.free(); return r
static func _find(n:Node)->Mesh:
	if n is MeshInstance3D: return n.mesh
	for c in n.get_children(): var r=_find(c); if r: return r
	return null
static func smat(sh:String)->ShaderMaterial:
	var q=ShaderMaterial.new(); q.shader=load("res://assets/shaders/%s.gdshader"%sh)
	if sh=="kit" or sh=="leaf": q.set_shader_parameter("leaf_tex",load("res://assets/img/leaf.png"))
	return q
static func gset(n:String,v): RenderingServer.global_shader_parameter_set(n,v)
func setup(world:W):
	w=world; mat=smat("terrain"); wmat=smat("water"); gset("map_n",float(W.N))
	var P=W.N*2; paint.resize(P*P); glow.resize(P*P); target.resize(P*P); paint.fill(0.0); target.fill(0.0)
	pimg=Image.create_empty(P,P,false,Image.FORMAT_RG8); ptex=ImageTexture.create_from_image(pimg); gset("paint_tex",ptex)
	cimg=Image.create_empty(W.N,W.N,false,Image.FORMAT_RGBA8); ctex=ImageTexture.create_from_image(cimg); gset("cell_tex",ctex)
	himg=Image.create_empty(W.N*2,W.N*2,false,Image.FORMAT_RF); htex=ImageTexture.create_from_image(himg); gset("height_tex",htex)
	fimg=Image.create_empty(W.N,W.N,false,Image.FORMAT_L8); ftex=ImageTexture.create_from_image(fimg); gset("flood_tex",ftex)
	oimg=Image.create_empty(W.N,W.N,false,Image.FORMAT_RGBA8); otex=ImageTexture.create_from_image(oimg); gset("over_tex",otex)
	for y in range(0,W.N,CK): for x in range(0,W.N,CK):
		var mi=MeshInstance3D.new(); mi.material_override=mat; add_child(mi); chunks[Vector2i(x/CK,y/CK)]=mi; build_chunk(x/CK,y/CK)
	_outer(); cells(); heights(); mask(); trees_all()
	waterm=MeshInstance3D.new(); var pm=PlaneMesh.new(); pm.size=Vector2(W.N,W.N); pm.subdivide_depth=1; waterm.mesh=pm; waterm.position=Vector3(W.N/2.0,0,W.N/2.0); waterm.material_override=wmat; waterm.cast_shadow=0; add_child(waterm)
	var fm=smat("water"); fm.set_shader_parameter("is_far",1.0); var f=MeshInstance3D.new(); var fp=PlaneMesh.new(); fp.size=Vector2(620,620); f.mesh=fp; f.position=Vector3(W.N/2.0,-0.01,W.N/2.0); f.material_override=fm; f.cast_shadow=0; add_child(f)
func _nrm(x:int,y:int)->Vector3:
	var a=w.vh(maxi(x-1,0),y)-w.vh(mini(x+1,W.N),y); var b=w.vh(x,maxi(y-1,0))-w.vh(x,mini(y+1,W.N)); return Vector3(a,2.0,b).normalized()
func build_chunk(cx:int,cy:int):
	var v=PackedVector3Array(); var n=PackedVector3Array(); var c=PackedColorArray(); var ix=PackedInt32Array(); var x0=cx*CK; var y0=cy*CK; var S=CK+1
	for y in S: for x in S:
		var gx=x0+x; var gy=y0+y; v.append(Vector3(gx,w.vh(gx,gy),gy)); n.append(_nrm(gx,gy)); var a=0.0; var b=0.0
		for q in [[0,0],[-1,0],[0,-1],[-1,-1]]:
			var xx=gx+q[0]; var yy=gy+q[1]
			if W.inb(xx,yy): var d=w.dep[W.idx(xx,yy)]; a+=0.25*float(d==1); b+=0.25*float(d==2)
		c.append(Color(a,b,0))
	for y in CK: for x in CK:
		var i=y*S+x
		if absf(v[i].y-v[i+S+1].y)<=absf(v[i+1].y-v[i+S].y): ix.append_array([i,i+1,i+S+1,i,i+S+1,i+S])
		else: ix.append_array([i,i+1,i+S,i+1,i+S+1,i+S])
	var a=[]; a.resize(Mesh.ARRAY_MAX); a[0]=v; a[1]=n; a[3]=c; a[Mesh.ARRAY_INDEX]=ix; var am=ArrayMesh.new(); am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a); chunks[Vector2i(cx,cy)].mesh=am
func rebuild_at(x:int,y:int,ww:int,d:int):
	for cy in range(maxi(0,(y-1)/CK),mini(W.N/CK-1,(y+d+1)/CK)+1): for cx in range(maxi(0,(x-1)/CK),mini(W.N/CK-1,(x+ww+1)/CK)+1): build_chunk(cx,cy)
	heights(x,y,ww,d)
func _outer():
	var st=2.0; var R=136.0; var n=int((W.N+R*2)/st)+1; var v=PackedVector3Array(); var nn=PackedVector3Array(); var c=PackedColorArray(); var ix=PackedInt32Array(); var hh=PackedFloat32Array(); hh.resize(n*n)
	for y in n: for x in n: hh[y*n+x]=w.height(-R+x*st,-R+y*st)
	for y in n: for x in n:
		var px=-R+x*st; var pz=-R+y*st; var ins=px>=0 and pz>=0 and px<=W.N and pz<=W.N; v.append(Vector3(px,hh[y*n+x]-(0.12 if ins else 0.0),pz)); c.append(Color(0,0,0))
		nn.append(Vector3(hh[y*n+maxi(x-1,0)]-hh[y*n+mini(x+1,n-1)],2*st,hh[maxi(y-1,0)*n+x]-hh[mini(y+1,n-1)*n+x]).normalized())
	for y in n-1: for x in n-1:
		var px=-R+x*st; var pz=-R+y*st
		if px>=0 and pz>=0 and px+st<=W.N and pz+st<=W.N: continue
		var i=y*n+x; ix.append_array([i,i+1,i+n+1,i,i+n+1,i+n])
	var a=[]; a.resize(Mesh.ARRAY_MAX); a[0]=v; a[1]=nn; a[3]=c; a[Mesh.ARRAY_INDEX]=ix; var am=ArrayMesh.new(); am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
	var mi=MeshInstance3D.new(); mi.mesh=am; mi.material_override=mat; mi.cast_shadow=0; add_child(mi)
	# 图外疏林
	var r=RandomNumberGenerator.new(); r.seed=5; var lists={"t_pinea":[],"t_broadc":[],"t_broada":[]}
	for i in 9000:
		var p=Vector2(r.randf_range(-70,W.N+70),r.randf_range(-70,W.N+70)); if p.x>0 and p.y>0 and p.x<W.N and p.y<W.N: continue
		var h=w.height(p.x,p.y); if h<0.3 or h>7.0 or (h>2.0 and r.randf()<0.7) or w.n1.get_noise_2d(p.x*1.9+90.0,p.y*1.9)<-0.02: continue
		var k="t_pinea" if h>2.2 else ("t_broadc" if r.randf()<0.5 else "t_broada"); lists[k].append(Transform3D(Basis(Vector3.UP,r.randf()*6.28).scaled(Vector3.ONE*r.randf_range(0.9,1.5)),Vector3(p.x,h-0.05,p.y)))
	for k in lists:
		var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.mesh=m(k); mm.instance_count=lists[k].size()
		for i in lists[k].size(): mm.set_instance_transform(i,lists[k][i])
		var mmi=MultiMeshInstance3D.new(); mmi.multimesh=mm; mmi.material_override=lmat(k); mmi.cast_shadow=0; add_child(mmi)
func lmat(k:String)->ShaderMaterial:
	var ev=k.begins_with("t_pine") or k=="t_bamboo"; var key="ev" if ev else "de"
	if not leafm.has(key): var q=smat("leaf"); q.set_shader_parameter("leaf_tex",load("res://assets/img/leaf.png")); q.set_shader_parameter("evergreen",1.0 if ev else 0.0); leafm[key]=q
	return leafm[key]
func cells():
	var b=PackedByteArray(); b.resize(W.N*W.N*4)
	for i in W.N*W.N: b[i*4]=255*mini(1,w.road[i]); b[i*4+1]=255*w.field[i]; b[i*4+2]=mini(255,w.silt[i]*150); b[i*4+3]=255 if w.tree[i]>0 else 0
	cimg.set_data(W.N,W.N,false,Image.FORMAT_RGBA8,b); ctex.update(cimg)
func heights(x0:=0,y0:=0,ww:=W.N,d:=W.N):
	for y in range(maxi(0,y0*2-2),mini(W.N*2,(y0+d)*2+2)):
		for x in range(maxi(0,x0*2-2),mini(W.N*2,(x0+ww)*2+2)): himg.set_pixel(x,y,Color((w.h_at(Vector2(x*0.5+0.25,y*0.5+0.25))+2.0)/12.0,0,0))
	htex.update(himg)
func mask():
	var wet=w.fl if w.level>0.01 else w.water; var n=W.N; var b=PackedByteArray(); b.resize(n*n)
	for i in n*n:
		if wet[i]:
			b[i]=255; var x=i%n; var y=i/n
			for yy in range(maxi(0,y-1),mini(n,y+2)):
				for xx in range(maxi(0,x-1),mini(n,x+2)):
					var j=yy*n+xx
					if w.dyke[j]==0 and b[j]==0: b[j]=230
	fimg.set_data(n,n,false,Image.FORMAT_L8,b); ftex.update(fimg)
func trees_all():
	for k in tmm.values(): k.queue_free()
	tmm.clear(); tslot.clear(); var by={}
	for i in W.N*W.N:
		if w.tree[i]>0: var key=Vector3i((i%W.N)/32,(i/W.N)/32,w.tree[i]); by.get_or_add(key,[]).append(i)
	for key in by:
		var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.mesh=m(TT[key.z]); mm.instance_count=by[key].size()+40; mm.visible_instance_count=by[key].size()
		var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=lmat(TT[key.z]); add_child(mi); tmm[key]=mi; var k=0
		for i in by[key]: mm.set_instance_transform(k,ttr(i)); tslot[i]=[key,k]; k+=1
func ttr(i:int)->Transform3D:
	var h=hash(i*7919); var a=float(h%628)/100.0; var ox=float((h/7)%100)/100.0-0.5; var oz=float((h/701)%100)/100.0-0.5; var p=Vector2(i%W.N+0.5+ox*0.98,i/W.N+0.5+oz*0.98); var s=(1.12+0.6*float((h/31)%100)/100.0)*clampf(w.age[i],0.12,1.0)
	return Transform3D(Basis(Vector3.UP,a).scaled(Vector3(s,s*(0.9+0.25*ox),s)),Vector3(p.x,w.h_at(p)-0.03,p.y))
func tree_update(i:int):
	if tslot.has(i): var t=tslot[i]; tmm[t[0]].multimesh.set_instance_transform(t[1],ttr(i) if w.tree[i]>0 else Transform3D(Basis().scaled(Vector3.ONE*0.0001),Vector3(0,-9,0)))
	if w.tree[i]==0: tslot.erase(i)
	elif not tslot.has(i):
		var key=Vector3i((i%W.N)/32,(i/W.N)/32,w.tree[i])
		if not tmm.has(key) or tmm[key].multimesh.visible_instance_count>=tmm[key].multimesh.instance_count: trees_all(); return
		var mm=tmm[key].multimesh; var k=mm.visible_instance_count; mm.visible_instance_count=k+1; mm.set_instance_transform(k,ttr(i)); tslot[i]=[key,k]
func paint_circle(c:Vector2,r:float,v:=1.0):
	var P=W.N*2; var p=c*2.0; var R=r*2.0
	for y in range(maxi(0,int(p.y-R)),mini(P,int(p.y+R)+1)): for x in range(maxi(0,int(p.x-R)),mini(P,int(p.x+R)+1)):
		var d=Vector2(x+0.5-p.x,y+0.5-p.y).length()/R; var a=v*smoothstep(1.0,0.45,d); if a>target[y*P+x]: target[y*P+x]=a; pdirty=true
func set_glow(c:Vector2,r:float,v:float): # 夜里屋前的灯影
	var P=W.N*2; var p=c*2.0; var R=r*2.0
	for y in range(maxi(0,int(p.y-R)),mini(P,int(p.y+R)+1)): for x in range(maxi(0,int(p.x-R)),mini(P,int(p.x+R)+1)):
		var d=Vector2(x+0.5-p.x,y+0.5-p.y).length()/R; var a=int(255*v*pow(maxf(0,1.0-d),1.6)); glow[y*P+x]=mini(255,glow[y*P+x]+a)
	pdirty=true
var _pt:=0.0
func step_paint(dt:float,instant:=false):
	_pt+=dt; if not pdirty or (_pt<0.05 and not instant): return
	var k=1.0 if instant else 1.0-exp(-_pt*1.1); _pt=0.0; var more=false; var b=PackedByteArray(); b.resize(paint.size()*2)
	for i in paint.size():
		var d=target[i]-paint[i]
		if d>0.004: paint[i]+=d*k; more=true
		b[i*2]=int(paint[i]*255.0); b[i*2+1]=glow[i]
	pimg.set_data(W.N*2,W.N*2,false,Image.FORMAT_RG8,b); ptex.update(pimg); pdirty=more
func paint_ratio()->float:
	var s=0.0; var n=0
	for i in range(0,target.size(),7): s+=target[i]; n+=1
	return s/n
func set_level(l:float): waterm.position.y=l; gset("wlevel",l)

func overlay(on:bool,f:Callable=Callable()):
	if not on: gset("over_on",0.0); return
	for y in W.N: for x in W.N: oimg.set_pixel(x,y,f.call(x,y))
	otex.update(oimg); gset("over_on",1.0)
var decor:={}
func decor_all(): # 石脉上的山石、水边的芦苇与灌木
	var L={"t_rock":[],"t_reed":[],"t_shrub":[]}; var r=RandomNumberGenerator.new(); r.seed=77
	for i in W.N*W.N:
		var x=i%W.N; var y=i/W.N
		if w.water[i] or w.bid[i]>=0 or w.road[i] or w.field[i] or w.tree[i] or w.dyke[i]: continue
		var k=""
		if w.dep[i]==2 and r.randf()<0.42: k="t_rock"
		elif w.canal_ok(clampi(x,1,W.N-2),clampi(y,1,W.N-2)) and r.randf()<0.34: k="t_reed"
		elif r.randf()<0.035: k="t_shrub"
		elif w.ch(x,y)>2.2 and r.randf()<0.05: k="t_rock"
		if k!="":
			var p=Vector2(x+r.randf(),y+r.randf()); L[k].append([Transform3D(Basis(Vector3.UP,r.randf()*6.28).scaled(Vector3.ONE*r.randf_range(0.7,1.25)),Vector3(p.x,w.h_at(p)-0.03,p.y)),i])
	for k in L:
		var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.mesh=m(k); mm.instance_count=L[k].size()
		for q in L[k].size(): mm.set_instance_transform(q,L[k][q][0]); decor[L[k][q][1]]=[mm,q]
		var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=smat("kit") if k=="t_rock" else lmat(k); add_child(mi)
func decor_clear(i:int):
	if decor.has(i): decor[i][0].set_instance_transform(decor[i][1],Transform3D(Basis().scaled(Vector3.ONE*0.0001),Vector3(0,-9,0))); decor.erase(i)

static func white(mm:MultiMesh): # 兼容渲染下，带自定义数据的实例若无颜色通道会变黑
	for i in mm.instance_count: mm.set_instance_color(i,Color.WHITE)
