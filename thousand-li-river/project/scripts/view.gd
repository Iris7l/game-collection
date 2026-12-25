class_name View
extends Node3D
## 把 Sim 的状态画出来：屋舍、行人、船只、稻田、炊烟、节庆
var sim:Sim; var w:W; var tv:TerrainView; var sky:SkyLight; var cam:Cam; var kit:ShaderMaterial; var root:=Node3D.new()
var nodes:={}; var ghost:Node3D; var ghk:=""; var sel:=-1; var rng:=RandomNumberGenerator.new()
var cells_d:=true; var chunk_d:=[]; var glow_t:=0.0; var seg_d:=true; var crop_t:=0.0; var crop_d:=true; var seg:={}; var cropmm:MultiMesh; var cropmi:MultiMeshInstance3D; var cropcells:=[]
var day:=0.33; var festive:=0.0; var festid:=-1; var quality:=2; var wind:=0.0; var mask_d:=true; var paused:=false
const PT:=["p_man","p_woman","p_farmer","p_porter","p_scholar","p_elder","a_hen","a_duck","a_ox","a_crane","a_gull"]
const CAPN:=64
var amm:={}; var ag:=[]; var agt:=0.0; var pathq:=0; var bobs:=[]; var boats:=[]; var amb_t:=6.0; var shipbusy:=false; var tribboat=null; var puffs:=[]; var pmm:MultiMesh; var lmm:MultiMesh; var lans:=[]; var fw:GPUParticles3D; var fwt:=0.0; var wheels:=[]; var dust:GPUParticles3D
const ROBE:=["5d6f86","7a5a45","8f7a4e","6b7f5e","9a4f3c","4d5f74","b89b62","7c8c8a","a6785a","3f5a66"]
func setup(s:Sim,c:Cam,sk:SkyLight):
	sim=s; w=s.w; cam=c; sky=sk; rng.seed=9; kit=TerrainView.smat("kit"); tv=TerrainView.new(); add_child(tv); tv.setup(w); tv.decor_all(); add_child(root); cam.w=w
	for k in ["dyke","seawall","bridgeseg"]: seg[k]=_mm(k,kit,400)
	var cm=TerrainView.smat("leaf"); cm.set_shader_parameter("crop",1.0); cropmm=MultiMesh.new(); cropmm.transform_format=MultiMesh.TRANSFORM_3D; cropmm.use_custom_data=true; cropmm.use_colors=true; cropmm.mesh=TerrainView.m("t_rice"); cropmm.instance_count=900; TerrainView.white(cropmm); cropmm.visible_instance_count=0; cropmi=MultiMeshInstance3D.new(); cropmi.multimesh=cropmm; cropmi.material_override=cm; cropmi.cast_shadow=0; cropmi.custom_aabb=AABB(Vector3(-5,-5,-5),Vector3(110,30,110)); add_child(cropmi)
	var pm=TerrainView.smat("person")
	for k in PT:
		var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.use_custom_data=true; mm.use_colors=true; mm.mesh=TerrainView.m(k); mm.instance_count=CAPN; TerrainView.white(mm); mm.visible_instance_count=0; var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=pm; mi.custom_aabb=AABB(Vector3(-5,-5,-5),Vector3(110,30,110)); add_child(mi); amm[k]=mm
	pmm=_sprites(220,Color(0.86,0.83,0.78,0.5)); lmm=_sprites(160,Color(1,0.62,0.25,1),true); _fire()
	for b in sim.blds.values(): _build(b.id)
	for i in W.N*W.N:
		if w.road[i] or w.field[i]: tv.paint_circle(Vector2(i%W.N+0.5,i/W.N+0.5),3.0)
	if w.level>0: tv.set_level(w.level)
	river_paint(); tv.step_paint(1.0,true); season_now()
func _mm(k:String,m:Material,n:int)->MultiMesh:
	var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.mesh=TerrainView.m(k); mm.instance_count=n; mm.visible_instance_count=0; var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=m; mi.custom_aabb=AABB(Vector3(-5,-5,-5),Vector3(110,30,110)); add_child(mi); return mm
func _sprites(n:int,c:Color,glow:=false)->MultiMesh:
	var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.use_colors=true; var q=QuadMesh.new(); q.size=Vector2.ONE; mm.mesh=q; mm.instance_count=n; mm.visible_instance_count=0; var m=StandardMaterial3D.new(); m.shading_mode=0; m.transparency=1; m.albedo_color=c; m.vertex_color_use_as_albedo=true; m.albedo_texture=SkyLight.dot(); m.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED; m.billboard_keep_scale=true; m.disable_receive_shadows=true
	if glow: m.emission_enabled=true; m.emission=Color(1,0.5,0.15); m.emission_energy_multiplier=2.0; m.blend_mode=BaseMaterial3D.BLEND_MODE_ADD
	var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=m; mi.cast_shadow=0; mi.custom_aabb=AABB(Vector3(-5,-5,-5),Vector3(110,40,110)); add_child(mi); return mm
func _fire():
	fw=GPUParticles3D.new(); fw.amount=260; fw.lifetime=2.0; fw.one_shot=true; fw.explosiveness=0.97; fw.emitting=false; fw.visibility_aabb=AABB(Vector3(-20,-20,-20),Vector3(40,40,40)); var m=ParticleProcessMaterial.new(); m.spread=180; m.initial_velocity_min=2.6; m.initial_velocity_max=3.6; m.gravity=Vector3(0,-1.1,0); m.damping_min=1.0; m.damping_max=1.4; var g=Gradient.new(); g.set_color(0,Color(1,0.95,0.7)); g.set_color(1,Color(1,0.25,0.05,0)); var gt=GradientTexture1D.new(); gt.gradient=g; m.color_ramp=gt; fw.process_material=m
	var q=QuadMesh.new(); q.size=Vector2(0.16,0.16); var s=StandardMaterial3D.new(); s.shading_mode=0; s.transparency=1; s.vertex_color_use_as_albedo=true; s.albedo_texture=SkyLight.dot(); s.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED; s.blend_mode=BaseMaterial3D.BLEND_MODE_ADD; s.emission_enabled=true; s.emission=Color(1,0.6,0.3); q.material=s; fw.draw_pass_1=q; add_child(fw)
	dust=GPUParticles3D.new(); dust.amount=26; dust.lifetime=0.9; dust.one_shot=true; dust.explosiveness=0.95; dust.emitting=false; var dm=ParticleProcessMaterial.new(); dm.emission_shape=ParticleProcessMaterial.EMISSION_SHAPE_RING; dm.emission_ring_axis=Vector3.UP; dm.emission_ring_radius=1.1; dm.emission_ring_inner_radius=0.9; dm.emission_ring_height=0.05; dm.direction=Vector3.UP; dm.spread=70; dm.initial_velocity_min=0.3; dm.initial_velocity_max=0.9; dm.gravity=Vector3(0,-0.4,0); var dg=Gradient.new(); dg.set_color(0,Color(0.85,0.72,0.5,0.55)); dg.set_color(1,Color(0.85,0.72,0.5,0)); var dt=GradientTexture1D.new(); dt.gradient=dg; dm.color_ramp=dt; dust.process_material=dm
	var dq=QuadMesh.new(); dq.size=Vector2(0.5,0.5); var ds=s.duplicate(); ds.blend_mode=BaseMaterial3D.BLEND_MODE_MIX; ds.emission_enabled=false; dq.material=ds; dust.draw_pass_1=dq; add_child(dust)
# ---------- 屋舍 ----------
static func model_of(b:Dictionary)->String:
	if b.k=="house": return "house%d%s"%[b.tier,["a","b","c"][b.var%(2 if b.tier==4 else 3)]]
	return D.B[b.k].get("deco",b.k)
func cpos(b:Dictionary)->Vector3: return Vector3(b.x+b.sx*0.5,b.h,b.y+b.sy*0.5)
func _build(id:int):
	if nodes.has(id): nodes[id].queue_free(); nodes.erase(id)
	var b=sim.blds[id]; var n=Node3D.new(); n.position=cpos(b); n.rotation.y=b.r*PI/2; root.add_child(n); nodes[id]=n; var d=D.B[b.k]
	n.set_meta("p",0.0)
	if d.has("wonder"):
		for i in 4: if i<=b.stage: _part(n,b.k+str(i))
	else:
		_part(n,model_of(b))
		if b.k=="waterwheel": var wh=_part(n,"wheel"); wh.position=Vector3(0,0.62,0.35); wheels.append(wh)
	for c in sim.cells_of(b.k,b.x,b.y,b.r): tv.decor_clear(W.idx(c.x,c.y))
	tv.paint_circle(Vector2(n.position.x,n.position.z),maxf(b.sx,b.sy)*0.5+(4.6 if d.cat!="scene" else 3.0)); _upd(b)
func _part(n:Node3D,k:String)->MeshInstance3D:
	var m=MeshInstance3D.new(); m.mesh=TerrainView.m(k); m.material_override=tv.lmat(k) if k.begins_with("t_") else kit; n.add_child(m); return m
func _upd(b:Dictionary):
	var n=nodes.get(b.id); if n==null: return
	var d=D.B[b.k]; var h=float(d.get("h",2.0)); var lit=1.0
	if b.has("res"): lit=1.0 if b.res.size()>0 else 0.0
	elif d.has("w"): lit=1.0 if b.wk.size()>0 or b.get("done",false) else 0.15
	for i in n.get_child_count():
		var m=n.get_child(i); if not m is MeshInstance3D or m.material_override!=kit: continue
		m.set_instance_shader_parameter("hgt",m.mesh.get_aabb().end.y+0.05); m.set_instance_shader_parameter("lit",lit)
		var bl=b.built
		if d.has("wonder"): bl=1.0 if i<b.stage else clampf(b.lab,0.02,1.0)*(1.0 if b.built>=1 else 0.0)
		m.set_instance_shader_parameter("build",bl); m.set_instance_shader_parameter("hl",1.0 if b.id==sel else 0.0)
	n.set_meta("bl",b.built)
func select(id:int):
	var o=sel; sel=id
	for q in [o,id]: if sim.blds.has(q): _upd(sim.blds[q])
# ---------- 事件 ----------
func handle(f:Array):
	match f[0]:
		"put":
			if sim.blds.has(f[1]):
				var b=sim.blds[f[1]]; chunk_d.append([b.x,b.y,b.sx,b.sy]); _build(f[1]); nodes[f[1]].set_meta("p",1.0); cells_d=true; dust.position=cpos(b)+Vector3(0,0.05,0); dust.scale=Vector3.ONE*maxf(b.sx,b.sy)*0.55; dust.restart(); dust.emitting=true
		"gone": if nodes.has(f[1]): nodes[f[1]].queue_free(); nodes.erase(f[1]); cells_d=true
		"tier": if sim.blds.has(f[1]): _build(f[1]); nodes[f[1]].set_meta("p",1.0); dust.position=cpos(sim.blds[f[1]]); dust.scale=Vector3.ONE*1.3; dust.restart(); dust.emitting=true
		"stage": if sim.blds.has(f[1]): _build(f[1])
		"cell": cells_d=true; seg_d=true; crop_d=true; tv.decor_clear(W.idx(f[1],f[2])); tv.paint_circle(Vector2(f[1]+0.5,f[2]+0.5),3.0)
		"cells": cells_d=true; seg_d=true; crop_d=true
		"tree":
			tv.tree_update(f[1]); if w.tree[f[1]]>0 and w.age[f[1]]<0.4 and w.age[f[1]]>0.3: tv.paint_circle(Vector2(f[1]%W.N+0.5,f[1]/W.N+0.5),2.4)
			cells_d=true
		"fell": tv.tree_update(f[1])
		"dyke": seg_d=true; mask_d=true; tv.decor_clear(W.idx(f[1],f[2])); tv.paint_circle(Vector2(f[1]+0.5,f[2]+0.5),2.6)
		"dig": chunk_d.append([f[1],f[2],1,1]); mask_d=true; cells_d=true; tv.decor_clear(W.idx(f[1],f[2])); tv.paint_circle(Vector2(f[1]+0.5,f[2]+0.5),2.6)
		"level": tv.set_level(w.level); mask_d=true
		"season": crop_d=true; river_paint()
		"fest": festid=f[1]; festive=80.0; _fest_begin()
		"done": if sim.blds.has(f[1]): _upd(sim.blds[f[1]])
		"trib": if f[1]>=2 and tribboat!=null: tribboat.leave=true
func river_paint(): # 人烟越盛，江水着色越远
	var y=sim.blds.get(1)
	if y==null: return
	var R=4.0+sim.pop*0.16
	for x in range(0,W.N,3):
		if absf(x-y.x)<R: tv.paint_circle(Vector2(x,w.river_z(x)),w.rw+2.0)
func paint_all(): tv.target.fill(1.0); tv.pdirty=true
# ---------- 帧 ----------
func season_now():
	var s=sim.season; var q=sim.st/D.SEASON; var a=0.0; var sp=0.0; var sn=0.0
	match s:
		0: sp=smoothstep(0.0,0.3,q); sn=1.0-smoothstep(0.0,0.18,q)
		1: sp=1.0-smoothstep(0.0,0.4,q); a=0.0
		2: a=smoothstep(0.05,0.5,q)
		3: a=1.0-smoothstep(0.0,0.35,q); sn=smoothstep(0.12,0.5,q)
	if sim.year==1 and s==0: sn=0.0
	sky.spring=sp; sky.autumn=a; sky.snow=sn
	var r=0.0
	if s==1: r=smoothstep(0.10,0.22,q)*(1.0-smoothstep(0.72,0.86,q))*0.95
	if s==0: r=smoothstep(0.55,0.62,q)*(1.0-smoothstep(0.75,0.8,q))*0.35
	sky.wet=lerpf(sky.wet,r,0.02); return [r,smoothstep(0.1,0.25,q)*(1.0-smoothstep(0.8,0.95,q)) if s==3 else 0.0]
func _process(dt:float):
	if sim==null: return
	var gd=dt*(0.0 if paused else 1.0); dt=minf(dt,0.1); gd=minf(gd,0.25)
	# 昼夜：每季一昼夜，夜占四分之一
	var q=fposmod(sim.st/D.SEASON,1.0); day=lerpf(0.31,0.76,q/0.74) if q<0.74 else fposmod(0.76+(q-0.74)/0.26*0.55,1.0)
	if fixday>=0: sky.tod=fixday
	else: sky.tod=day
	var rs=season_now(); sky.apply(cam,rs[0] if quality>0 else 0.0,rs[1]); RenderingServer.global_shader_parameter_set("far_paint",0.30+0.62*clampf(sim.pop/float(maxi(60,sim.goal().pop)),0,1))
	if chunk_d.size()>0:
		for c in chunk_d.slice(0,4): tv.rebuild_at(c[0],c[1],c[2],c[3])
		chunk_d=chunk_d.slice(4); mask_d=true
	if cells_d: cells_d=false; tv.cells()
	if mask_d: mask_d=false; tv.mask()
	if seg_d: seg_d=false; _segs()
	tv.step_paint(dt); crop_t-=dt; if crop_t<=0 or crop_d: crop_t=0.7; _crops()
	glow_t-=dt; if glow_t<=0: glow_t=2.5; _glow()
	for id in nodes:
		var b=sim.blds.get(id); if b==null: continue
		var n=nodes[id]; var p=n.get_meta("p")
		if p>0.0:
			p=maxf(0.0,p-dt*1.9); n.set_meta("p",p); var v=sin(p*9.0)*p*p
			for m in n.get_children(): if m is MeshInstance3D and m.material_override==kit: m.set_instance_shader_parameter("pop_",v)
		if b.built<1.0 or n.get_meta("bl")<1.0 or b.has("stage"): _upd(b)
	wheels=wheels.filter(func(x): return is_instance_valid(x))
	for wh in wheels: wh.rotation.x+=gd*0.8
	_agents(gd); _boats(gd); _puffs(gd); _lanterns(gd)
var fixday:=-1.0
func _glow():
	tv.glow.fill(0)
	for b in sim.blds.values():
		var d=D.B[b.k]; if d.cat=="scene" and b.k!="stonelamp": continue
		if (b.has("res") and b.res.is_empty()) or b.built<1: continue
		_upd(b); var f=sim.fwd(b.r); var c=Vector2(b.x+b.sx*0.5,b.y+b.sy*0.5)+Vector2(f)*0.8; tv.set_glow(c,2.0+maxf(b.sx,b.sy)*0.45,0.85 if b.k in ["market","teahouse","stage","stonelamp","yamen"] else 0.5)
func _segs():
	var L={"dyke":[],"seawall":[],"bridgeseg":[]}
	for i in W.N*W.N:
		var x=i%W.N; var y=i/W.N
		if w.dyke[i]:
			var h=w.dyke[W.idx(x-1,y)]>0 or w.dyke[W.idx(x+1,y)]>0; var v=w.dyke[W.idx(x,y-1)]>0 or w.dyke[W.idx(x,y+1)]>0; var k="dyke" if w.dyke[i]<4 else "seawall"; var p=Vector3(x+0.5,w.ch(x,y)-0.04,y+0.5)
			if h or not v: L[k].append(Transform3D(Basis(),p))
			if v: L[k].append(Transform3D(Basis(Vector3.UP,PI/2),p))
		elif w.bridge[i] and w.bid[i]<0:
			var h2=w.road[W.idx(x-1,y)]>0 or w.road[W.idx(x+1,y)]>0; L.bridgeseg.append(Transform3D(Basis(Vector3.UP,0.0 if h2 else PI/2),Vector3(x+0.5,0.30,y+0.5)))
	for k in L:
		var mm=seg[k]; if mm.instance_count<L[k].size(): mm.instance_count=L[k].size()+200
		mm.visible_instance_count=L[k].size()
		for q in L[k].size(): mm.set_instance_transform(q,L[k][q])
func growth()->Array: # 高度比例, 颜色, 是否收割
	var q=sim.st/D.SEASON
	match sim.season:
		0: return [lerpf(0.0,0.42,smoothstep(0.2,1.0,q)),Color(0.17,0.34,0.07),0.0]
		1: return [lerpf(0.42,0.95,q),Color(0.10,0.27,0.05).lerp(Color(0.30,0.33,0.06),smoothstep(0.6,1.0,q)),0.0]
		2: return [1.0,Color(0.30,0.33,0.06).lerp(Color(0.62,0.40,0.08),smoothstep(0.0,0.1,q)),clampf((sim.st-6.0)/40.0,0,1)]
	return [0.0,Color.BLACK,1.0]
func _crops():
	if crop_d:
		crop_d=false; cropcells.clear(); for i in W.N*W.N: if w.field[i]: cropcells.append(i)
		if cropmm.instance_count<cropcells.size(): cropmm.instance_count=cropcells.size()+300
	var g=growth(); var k=0
	for i in cropcells:
		var h=fposmod(float(i*73%997)/997.0,1.0)
		if g[0]<=0.02 or h<g[2]: continue
		var x=i%W.N; var y=i/W.N; cropmm.set_instance_transform(k,Transform3D(Basis().scaled(Vector3(1,g[0]*(0.85+0.3*h),1)),Vector3(x+0.5,w.ch(x,y),y+0.5))); cropmm.set_instance_custom_data(k,g[1]*(0.85+0.3*h)); k+=1
	cropmm.visible_instance_count=k
# ---------- 行人 ----------
func gate(b:Dictionary)->Vector2i: # 门前道路
	var c=Vector2(b.x+b.sx*0.5,b.y+b.sy*0.5)+Vector2(sim.fwd(b.r))*(maxf(b.sx,b.sy)*0.5+0.5); var best=Vector2i(-1,-1); var bd=1e9
	for a in sim.adj(b): if W.inb(a.x,a.y) and w.road[W.idx(a.x,a.y)]: var d=(Vector2(a)+Vector2(0.5,0.5)).distance_to(c); if d<bd: bd=d; best=a
	return best
func hy(p:Vector2)->float:
	var x=int(p.x); var y=int(p.y); if not W.inb(x,y): return 0.0
	var i=W.idx(x,y)
	if w.bridge[i]:
		var id=w.bid[i]
		if id>=0 and sim.blds.has(id): var b=sim.blds[id]; var t=(p.y-b.y-9.0)/9.0 if b.sy==18 else (p.x-b.x-9.0)/9.0; return b.h+2.45*(1.0-t*t)+0.08
		return 0.31
	return maxf(w.h_at(p),w.level*0.98 if w.level>0 and w.fl[i] else -9.0)+0.015
func _want()->int: return int(mini(sim.pop*0.62,[70,140,230][quality])*(0.22 if night() else 1.0)*(1.6 if festive>0 and night() else 1.0))
func night()->bool: return day>0.80 or day<0.26
func summon(pid:int): # 让某人出门走动，便于随行
	for a in ag:
		if a.pid==pid: return
	_spawn(pid)
func _spawn(pid:=-1):
	var ks=sim.people.keys(); if ks.is_empty(): return
	var p=sim.people[ks[rng.randi()%ks.size()]] if pid<0 else sim.people[pid]
	var h=sim.blds.get(p.home); if h==null or not h.conn: return
	var g=gate(h); if g.x<0: return
	var ty="p_man"; var nm_=p.id%7
	if p.work>=0 and sim.blds.has(p.work): var wk=sim.blds[p.work].k; ty="p_farmer" if wk in ["farmhouse","garden","mulberry","teafarm","fishery"] else ("p_porter" if nm_%2==0 else "p_man")
	else: ty=["p_woman","p_woman","p_elder","p_man","p_woman","p_scholar","p_woman"][nm_] if p.tier<4 else ["p_scholar","p_woman"][nm_%2]
	ag.append({"pid":p.id,"ty":ty,"pos":Vector2(g)+Vector2(0.5,0.5),"path":PackedVector2Array(),"i":0,"wait":rng.randf()*2.0,"at":p.home,"goal":-1,"dir":0.0,"c":Color(ROBE[(p.id*7)%ROBE.size()]).srgb_to_linear()*(1.0+0.25*float(p.id%3)),"sp":rng.randf_range(0.55,0.8),"off":Vector2(rng.randf_range(-0.22,0.22),rng.randf_range(-0.22,0.22)),"life":0.0,"n":0,"hide":false})
func _next(a:Dictionary)->bool:
	var p=sim.people.get(a.pid); if p==null: return false
	if a.n>=3+a.pid%4 and a.at==p.home: return false
	var t=-1; a.n+=1
	if a.at!=p.home and (night() or a.n>5): t=p.home
	elif p.work>=0 and sim.blds.has(p.work):
		if a.at!=p.work: t=p.work
		else: var st=_near(["yamen","granary","market"],a.pos); t=st if st>=0 else p.home
	else:
		var l=[]; for b in sim.blds.values(): if b.k in ["well","market","shrine","teahouse","stage","temple","pavilion","w_bridge","academy"] and b.conn and b.id!=a.at: l.append(b.id)
		t=l[rng.randi()%l.size()] if l.size()>0 and a.at==p.home else p.home
	if t==a.at or not sim.blds.has(t): t=p.home
	if not sim.blds.has(t) or t==a.at: return false
	var g=gate(sim.blds[t]); if g.x<0: return false
	a.path=w.path(Vector2i(a.pos),g); if a.path.size()==0: return false
	a.i=0; a.goal=t; return true
func _near(ks:Array,p:Vector2)->int:
	var r=-1; var bd=1e9
	for b in sim.blds.values(): if b.k in ks and b.conn: var d=sim.center(b).distance_to(p); if d<bd: bd=d; r=b.id
	return r
func _agents(dt:float):
	agt-=dt; var want=_want()
	if agt<=0: agt=0.06; if ag.size()<want: _spawn()
	var cnt={}; for k in PT: cnt[k]=0
	var pq=3; var fast=sqrt(Engine.time_scale) if Engine.time_scale>1.0 else 1.0
	for a in ag.duplicate():
		var walk=false; a.life+=dt
		if a.wait>0: a.wait-=dt
		elif a.path.size()==0 or a.i>=a.path.size():
			if a.goal>=0: a.at=a.goal; a.goal=-1; a.wait=rng.randf_range(2.0,7.0); a.path=PackedVector2Array(); a.hide=sim.blds.has(a.at) and not sim.blds[a.at].k in ["market","well","shrine","stage","pavilion","yamen"]
			elif pq>0: pq-=1; a.hide=false; if not _next(a): ag.erase(a); continue
		else:
			var t=a.path[a.i]+a.off; var d=t-a.pos; var L=d.length(); var stp=a.sp*dt/fast
			if L<=stp or L<0.02: a.pos=t; a.i+=1
			else: a.pos+=d/L*stp; a.dir=lerp_angle(a.dir,atan2(d.x,d.y),minf(1,dt*8))
			walk=true
		if a.hide: continue
		var k=cnt[a.ty]; if k>=CAPN: continue
		cnt[a.ty]=k+1; var c=a.c; c.a=fposmod(a.life*a.sp*0.42,1.0)*0.99+0.005 if walk else 0.0
		amm[a.ty].set_instance_transform(k,Transform3D(Basis(Vector3.UP,a.dir).scaled(Vector3.ONE*1.12),Vector3(a.pos.x,hy(a.pos),a.pos.y))); amm[a.ty].set_instance_custom_data(k,c); a.w=Vector3(a.pos.x,hy(a.pos),a.pos.y)
	_critters(dt,cnt)
	for k in PT: amm[k].visible_instance_count=cnt[k]
var crit:=[]; var critt:=0.0
func _critters(dt:float,cnt:Dictionary):
	critt-=dt
	if critt<=0: # 鸡鸭牛鹤
		critt=9.0; crit.clear(); var n=0
		for b in sim.blds.values():
			var c=sim.center(b)
			if b.k=="house" and b.tier==1 and b.res.size()>0 and n<30 and (b.id%2)==0:
				for i in 2: crit.append({"t":"a_hen","o":c+Vector2(0.6-i*0.3,0.8),"r":0.35,"s":rng.randf()*9,"y":0.0}); n+=1
			if b.k=="farmhouse": crit.append({"t":"a_ox","o":c+Vector2(1.3,0.6),"r":0.5,"s":rng.randf()*9,"y":0.0})
			if b.k=="fishery" and b.id%2==0: var f=Vector2(sim.fwd(b.r)); for i in 3: crit.append({"t":"a_duck","o":c+f*2.6+Vector2(i*0.4-0.4,0.2*i),"r":0.7,"s":i*0.7,"y":-9.0})
			if b.k in ["lotuspond","temple"]: crit.append({"t":"a_crane","o":c+Vector2(0.7,0.9),"r":0.2,"s":1.0,"y":0.0})
		if not night(): for i in 7: crit.append({"t":"a_gull","o":Vector2(30+i*6+sin(i)*4,w.river_z(30+i*6)),"r":5.0+i%3,"s":i*1.3,"y":3.2+0.5*(i%4)})
	var T=Time.get_ticks_msec()*0.001
	for c in crit:
		var k=cnt[c.t]; if k>=CAPN: continue
		cnt[c.t]=k+1; var sp=0.5 if c.t=="a_gull" else 0.25; var th=T*sp+c.s; var p=c.o+Vector2(cos(th),sin(th*1.3))*c.r; var v=Vector2(-sin(th),1.3*cos(th*1.3)); var mv=c.t in ["a_gull","a_duck"] or sin(T*0.7+c.s*3)>0
		if not mv: p=c.o+Vector2(cos(c.s),sin(c.s*1.3))*c.r
		var y=c.y if c.y>0 else (w.level+0.01 if c.y<-1 else hy(p)); amm[c.t].set_instance_transform(k,Transform3D(Basis(Vector3.UP,atan2(v.x,v.y)),Vector3(p.x,y,p.y))); amm[c.t].set_instance_custom_data(k,Color(0.8,0.8,0.8,fposmod(T*0.4,1.0)*0.98+0.01 if mv else 0.0))
func pick_agent(p:Vector3,rad:float)->int:
	var r=-1; var bd=rad
	for a in ag: if not a.hide and a.has("w"): var d=a.w.distance_to(p); if d<bd: bd=d; r=a.pid
	return r
func agent_pos(pid:int):
	for a in ag: if a.pid==pid and a.has("w"): return a.w
	return null
# ---------- 舟船 ----------
func rz(x:float)->float:
	if w.kind=="delta": var u=clampf((x-14.0)/68.0,0,1); return w.river_z(x)+sin(u*PI)*15.0
	return w.river_z(x)
func _boat(k:String,x:float,v:float,o:={})->Dictionary:
	var n=MeshInstance3D.new(); n.mesh=TerrainView.m(k); n.material_override=kit; n.set_instance_shader_parameter("hgt",9.0); add_child(n); var b={"n":n,"k":k,"x":x,"v":v,"lane":0.0,"t":rng.randf()*9,"yaw":0.0 if v>0 else PI,"mode":"sail","leave":false,"stop":null,"wait":0.0}; b.merge(o,true); boats.append(b); var p=_bp(b); n.position=p; return b
func _bp(b:Dictionary)->Vector3: return Vector3(b.x,w.level,rz(b.x)+b.lane)
func _boats(dt:float):
	amb_t-=dt
	if amb_t<=0: amb_t=rng.randf_range(16,30); if boats.size()<9: _boat("boat_cargo",-24 if rng.randf()<0.6 else W.N+24,0.0,{"lane":rng.randf_range(-1.6,1.6)}); var b=boats[-1]; b.v=1.7 if b.x<0 else -1.5; b.yaw=0.0 if b.v>0 else PI
	var fs=0; for b in boats: if b.k=="boat_fish": fs+=1
	var nf=0; for b in sim.blds.values(): if b.k=="fishery" and b.act: nf+=1
	if fs<mini(nf,6): var L=sim.blds.values().filter(func(b): return b.k=="fishery"); var f=L[fs%L.size()]; var c=sim.center(f); _boat("boat_fish",c.x+rng.randf_range(-4,4),0.0,{"mode":"fish","ox":c.x,"lane":rng.randf_range(-w.rw*0.5,w.rw*0.5)})
	if sim.shipt<15.0 and not shipbusy:
		var dk=sim.dock_now()
		if dk!=null: shipbusy=true; var f=Vector2(sim.fwd(dk.r)); var c=sim.center(dk)+f*3.2; _boat("boat_cargo",maxf(-24,c.x-30.0),30.0/maxf(sim.shipt,3.0),{"mode":"dock","stop":c,"lane":0.6})
	if sim.shipt>20.0: shipbusy=false
	if (sim.ch>=1 or sim.endless) and sim.season==2 and sim.st>18 and not sim.trib.is_empty() and tribboat==null: var y=sim.blds[1] if sim.blds.has(1) else null; tribboat=_boat("boat_tribute",-24,2.4,{"mode":"trib","stopx":float(y.x+2 if y else 48),"lane":-w.rw*0.35})
	for b in boats.duplicate():
		b.t+=dt; var tp=b.n.position; var tyaw=b.yaw
		match b.mode:
			"fish": b.x=b.ox+sin(b.t*0.09)*6.0; tp=_bp(b); tyaw=0.0 if cos(b.t*0.09)>0 else PI
			"dock":
				if b.wait>0:
					b.wait-=dt
					if b.wait<=0:
						b.mode="sail"
						b.v=2.2
				else:
					b.x=move_toward(b.x,b.stop.x,b.v*dt); var u=smoothstep(7.0,0.0,absf(b.x-b.stop.x)); tp=_bp(b).lerp(Vector3(b.stop.x,w.level,b.stop.y),u); if absf(b.x-b.stop.x)<0.05: b.wait=5.0
					b.pz=tp.z
				tyaw=0.0
			"trib":
				if b.x<b.stopx: b.x+=b.v*dt
				elif b.leave or sim.season!=2: b.leave=true; b.x+=b.v*dt
				if b.leave and b.x>W.N+26: tribboat=null; b.x=999
				tp=_bp(b)
			"race": b.x+=b.v*(1.0+0.25*sin(b.t*1.7+b.lane))*dt; tp=_bp(b)
			_: b.x+=b.v*dt; tp=_bp(b); if b.has("pz"): b.pz=lerpf(b.pz,tp.z,1.0-exp(-dt*0.8)); tp.z=b.pz
		if b.mode in ["sail","trib","race"]: var z2=rz(b.x+signf(b.v)); tyaw=atan2(-(z2-rz(b.x))*1.0,1.0) if b.v>=0 else PI+atan2((z2-rz(b.x)),1.0)*-1.0
		tp.y=w.level+0.02+sin(b.t*1.5)*0.025; b.n.position=tp; b.yaw=lerp_angle(b.yaw,tyaw,minf(1,dt*1.6)); b.n.rotation=Vector3(sin(b.t*1.1)*0.018,b.yaw,sin(b.t*0.9)*0.014)
		if b.x<-28 or b.x>W.N+28: b.n.queue_free(); boats.erase(b)
# ---------- 炊烟、河灯、焰火 ----------
var pufft:=0.0
func _puffs(dt:float):
	pufft-=dt
	if pufft<=0 and dt>0:
		pufft=0.16; var hour=day; var meal=(hour>0.28 and hour<0.38) or (hour>0.68 and hour<0.80) or sim.season==3
		for b in sim.blds.values():
			if puffs.size()>=218: break
			var f=D.B[b.k].get("fire",false)
			if (f and b.act and rng.randf()<0.30) or (b.has("res") and b.res.size()>0 and meal and rng.randf()<0.05): var c=cpos(b); puffs.append([c+Vector3(rng.randf_range(-0.1,0.1)+0.35,D.B[b.k].h*0.85,rng.randf_range(-0.1,0.1)-0.2),0.0,rng.randf_range(0.8,1.3)*(1.4 if f else 0.8),0.7 if f else 0.4])
	var k=0
	for p in puffs.duplicate():
		p[1]+=dt/4.5; if p[1]>=1: puffs.erase(p); continue
		p[0]+=Vector3(0.22,0.42*(1.0-p[1]*0.5),0.05)*dt; var s=(0.18+p[1]*0.75)*p[2]; pmm.set_instance_transform(k,Transform3D(Basis().scaled(Vector3.ONE*s),p[0])); var nt=0.35 if night() else 1.0; pmm.set_instance_color(k,Color(nt,nt,nt*1.05,p[3]*sin(p[1]*PI)*0.8)); k+=1
	pmm.visible_instance_count=k
func _fest_begin():
	if festid==1: for i in 4: _boat("boat_dragon",-20.0-i*1.4,3.1+0.18*i,{"mode":"race","lane":-2.4+i*1.6})
	if festid in [0,2]: for i in 90: lans.append([rng.randf_range(2,W.N-4),rng.randf_range(-w.rw*0.7,w.rw*0.7),rng.randf()*9])
func _lanterns(dt:float):
	festive=maxf(0,festive-dt)
	if festive<=0: lans.clear()
	var k=0
	for l in lans: l[0]=fposmod(l[0]+dt*0.35,W.N); var a=1.0 if night() else 0.25; lmm.set_instance_transform(k,Transform3D(Basis().scaled(Vector3.ONE*0.42),Vector3(l[0],w.level+0.14+0.02*sin(l[2]+festive*2),rz(l[0])+l[1]))); lmm.set_instance_color(k,Color(1,1,1,a)); k+=1
	lmm.visible_instance_count=k; fwt-=dt
	if festive>0 and festid in [0,3] and night() and fwt<=0: fwt=rng.randf_range(0.7,1.6); var y=sim.blds[1]; fw.position=cpos(y)+Vector3(rng.randf_range(-9,9),rng.randf_range(6,8.5),rng.randf_range(-7,5)); fw.restart(); fw.emitting=true
func boom(at:Vector3): fw.position=at; fw.restart(); fw.emitting=true
# ---------- 预览 ----------
func ghost_show(k:String,x:int,y:int,r:int,ok:bool):
	if ghk!=k:
		ghost_hide(); ghost=Node3D.new(); add_child(ghost); ghk=k; var ms=[]
		if D.B[k].has("wonder"):
			for i in 4:
				ms.append(k+str(i))
		else: ms=["house1a" if k=="house" else D.B[k].get("deco",k)]
		for m in ms: var q=MeshInstance3D.new(); q.mesh=TerrainView.m(m); q.material_override=kit if not m.begins_with("t_") else tv.lmat(m); q.set_instance_shader_parameter("ghost",1.0); q.set_instance_shader_parameter("hgt",20.0); q.cast_shadow=0; ghost.add_child(q)
	var s=sim.size(k,r); var h=0.0; var n=0
	for j in range(y,y+s.y+1): for i in range(x,x+s.x+1): if W.inb(i,j) and w.vh(i,j)>0.04: h+=w.vh(i,j); n+=1
	h=maxf(h/maxf(n,1),0.15) if k!="w_bridge" else 0.28; var t=Vector3(x+s.x*0.5,h+0.02,y+s.y*0.5); ghost.position=t if ghost.position==Vector3.ZERO else ghost.position.lerp(t,0.45); ghost.rotation.y=lerp_angle(ghost.rotation.y,r*PI/2,0.4)
	for q in ghost.get_children(): q.set_instance_shader_parameter("tint",Color(0.35,0.85,0.55) if ok else Color(0.95,0.25,0.15))
func ghost_hide(): if ghost: ghost.queue_free(); ghost=null; ghk=""

# ---------- 营造提示 ----------
var pcm:MultiMesh; var rmm:MultiMesh
func _flat(sz:float,round_:bool)->MultiMesh:
	var mm=MultiMesh.new(); mm.transform_format=MultiMesh.TRANSFORM_3D; mm.use_colors=true; var q=PlaneMesh.new(); q.size=Vector2(sz,sz); mm.mesh=q; mm.instance_count=1200; mm.visible_instance_count=0
	var mt=StandardMaterial3D.new(); mt.shading_mode=0; mt.transparency=1; mt.no_depth_test=true; mt.vertex_color_use_as_albedo=true; mt.disable_fog=true; mt.render_priority=5
	if round_: mt.albedo_texture=SkyLight.dot()
	var mi=MultiMeshInstance3D.new(); mi.multimesh=mm; mi.material_override=mt; mi.cast_shadow=0; mi.custom_aabb=AABB(Vector3(-5,-5,-5),Vector3(110,40,110)); add_child(mi); return mm
func gy(p:Vector2)->float: return maxf(w.h_at(p),0.0)+0.06
func cells_show(a:Array): # [[格, 可否], ...]
	if pcm==null: pcm=_flat(0.92,false)
	var n=mini(a.size(),1200); pcm.visible_instance_count=n
	for i in n:
		var c=a[i][0]; var p=Vector2(c.x+0.5,c.y+0.5); pcm.set_instance_transform(i,Transform3D(Basis(),Vector3(p.x,gy(p),p.y))); pcm.set_instance_color(i,Color(0.25,0.72,0.55,0.50) if a[i][1] else Color(0.85,0.22,0.12,0.55))
func ring(c:Vector2,r:float,col:=Color(1.0,0.86,0.45,0.9)):
	if rmm==null: rmm=_flat(0.34,true)
	if r<=0.0: rmm.visible_instance_count=0; return
	var n=clampi(int(r*14),24,400); rmm.visible_instance_count=n
	for i in n:
		var t=TAU*i/n+Time.get_ticks_msec()*0.00012; var p=c+Vector2(cos(t),sin(t))*r; p=p.clamp(Vector2(0.5,0.5),Vector2(W.N-0.5,W.N-0.5)); rmm.set_instance_transform(i,Transform3D(Basis(),Vector3(p.x,gy(p)+0.05,p.y))); rmm.set_instance_color(i,col)
var hls:={}
func highlight(ids:Dictionary): # 照应范围内的屋舍
	for id in hls:
		if not ids.has(id) and nodes.has(id): _hl(id,0.0)
	for id in ids:
		if not hls.has(id) and nodes.has(id): _hl(id,1.0)
	hls=ids
func _hl(id:int,v:float):
	for q in nodes[id].get_children():
		if q is MeshInstance3D and q.material_override==kit: q.set_instance_shader_parameter("hl",v)
