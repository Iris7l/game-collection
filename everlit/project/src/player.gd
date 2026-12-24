class_name Player extends RefCounted
var g; var w: World
var p := Vector2.ZERO; var v := Vector2.ZERO; const HW := 6.5; const HH := 19.0
var face := 1; var floor_ := false; var hp := 100.0; var mp := 20.0; var bhp := 100; var bmp := 20
var inv := []; var sel := 0; var coins := 0; var eq := {"head":null,"body":null,"legs":null,"a0":null,"a1":null,"a2":null,"a3":null,"a4":null,"lamp":null,"hook":null}
var buffs := {}; var st := {}
var coy := 0.0; var jbuf := 0.0; var jhold := 0.0; var jumps := 0; var ifr := 0.0; var use := 0.0; var use_max := 1.0; var use_it := {}; var use_ang := 0.0; var use_dir := 1; var hitset := {}; var swing_n := 0
var dash := 0.0; var dash_cd := 0.0; var hook := {}; var anim := "idle"; var af := 0.0; var up := ""; var dead := 0.0; var fall_y := 0.0; var flash := 0.0; var potcd := 0.0; var regt := 0.0; var mpt := 0.0; var bed := Vector2i(-1,-1); var stepy := 0.0; var trail := []; var stepd := 0.0; var wet := false
var knock := 0.0; var kills := {}; var best := {}
func _init(game)->void:
	g=game; w=g.world
	for i in 50: inv.append(null)
func pos_reset(c:Vector2i)->void: p=Vector2(c.x*16+8,c.y*16-HH-.1); v=Vector2.ZERO; fall_y=p.y; hook={}
# ---------- 背包 ----------
func add(id:String,c:int,pre:=0,quiet:=false)->int: # 返回放不下的数量
	if id=="coin": coins+=c; return 0
	var it:Dictionary=D.items[id]; var m:int=it.stack; var total:=c
	if m>1:
		for s in inv: if s and s.id==id and s.c<m: var k:=mini(m-s.c,c); s.c+=k; c-=k; if c<=0: break
	if c>0:
		for i in inv.size():
			if inv[i]==null: var k:=mini(m,c); inv[i]={"id":id,"c":k,"pre":pre}; c-=k; if c<=0: break
	if total-c>0 and not quiet: g.pick_note(id,total-c)
	return c
func count(id:String)->int:
	var n:=0; for s in inv: if s and s.id==id: n+=s.c
	return n
func take(id:String,c:int)->bool:
	if count(id)<c: return false
	for i in range(inv.size()-1,-1,-1):
		var s=inv[i]; if s and s.id==id: var k:=mini(s.c,c); s.c-=k; c-=k; if s.c<=0: inv[i]=null; if c<=0: break
	return true
func held()->Dictionary: return D.items[inv[sel].id] if inv[sel] else {}
func pre()->Array: return D.PREFIX[inv[sel].get("pre",0)] if inv[sel] else D.PREFIX[0]
func recalc()->void:
	var s:={"def":0,"speed":0.0,"regen":0.0,"djump":0,"dash":false,"nofall":false,"magnet":0.0,"melee":0.0,"ranged":0.0,"magic":0.0,"crit":4,"atkspd":0.0,"alldmg":0.0,"manamax":0,"manaregen":0.0,"luck":0.0,"minespd":0.0,"spelunk":false,"kbres":false,"noburn":false,"set":"","aura":false,"ammo":0.0}
	for k in eq:
		var e=eq[k]; if e==null: continue
		var it:Dictionary=D.items[e.id]; s.def+=it.get("def",0)+it.get("adef",0)
		if it.t in ["acc","lamp"]: for q in ["speed","regen","djump","magnet","melee","crit","atkspd","alldmg","manamax","manaregen","luck","minespd"]: s[q]+=it.get(q,0)
		for q in ["dash","nofall","spelunk","aura"]: if it.get(q,false): s[q]=true
	if eq.head and eq.body and eq.legs:
		var a:String=D.items[eq.head.id].set
		if a==D.items[eq.body.id].set and a==D.items[eq.legs.id].set:
			s.set=a
			match a:
				"copper": s.def+=2
				"iron": s.def+=3; s.kbres=true
				"bone": s.ranged+=.15; s.ammo=.25
				"fungal": s.magic+=.15; s.manamax+=60
				"crystal": s.crit+=12
				"ember": s.melee+=.18; s.noburn=true
				"dawn": s.alldmg+=.18; s.regen+=2.5; s.noburn=true
	if buffs.has("speed"): s.speed+=.25
	if buffs.has("iron"): s.def+=8
	if buffs.has("might"): s.alldmg+=.12
	if buffs.has("fed"): s.def+=2; s.alldmg+=.04; s.regen+=1.0
	if buffs.has("blessing"): s.regen+=1.5; s.def+=3
	st=s
func maxhp()->float: return bhp
func maxmp()->float: return bmp+st.manamax
func dmgmul(cls:String)->float: return 1.0+st.alldmg+st.get(cls,0.0)
# ---------- 更新 ----------
func update(dt:float,inp:Dictionary)->void:
	recalc(); w=g.world
	if dead>0:
		dead-=dt; if dead<=0: respawn()
		return
	for k in buffs.keys(): buffs[k]-=dt; if buffs[k]<=0: buffs.erase(k)
	ifr=maxf(0,ifr-dt); flash=maxf(0,flash-dt*5); potcd=maxf(0,potcd-dt); dash_cd=maxf(0,dash_cd-dt); knock=maxf(0,knock-dt); stepy=move_toward(stepy,0,dt*110)
	# 恢复
	regt+=dt; var rg:float=.45+st.regen+(minf(regt,40)*.05); if absf(v.x)<5 and floor_: rg*=1.4
	if buffs.has("burn"): rg=-5.0; if randf()<dt*14: g.part(p+Vector2(randf_range(-7,7),randf_range(-14,14)),Vector2(0,-40),Color(1,.6,.25),.5,2,true)
	if buffs.has("poison"): rg=-3.0
	hp=minf(hp+rg*dt,maxhp()); if hp<=0: die("你倒在了路上。"); return
	mpt+=dt; mp=minf(mp+(2.0+st.manaregen+maxmp()*.06*clampf(mpt,0,2))*dt,maxmp())
	var lq:=w.liq_at(p+Vector2(0,8)); wet=lq==1
	if lq>0 and w.liq_at(p+Vector2(0,8)-v*dt)==0 and absf(v.y)>90: Snd.play("splash",-8); for i in 8: g.part(p+Vector2(randf_range(-8,8),0),Vector2(randf_range(-50,50),randf_range(-140,-40)),Color(.5,.8,1) if lq==1 else Color(1,.6,.2),.5,2,lq==2)
	if lq==2:
		if st.set in ["ember","dawn"]:
			if randf()<dt*1.5: hurt(20,p,"熔岩淹没了你。",true)
		else: hurt(45,p,"熔岩淹没了你。",true); buffs["burn"]=4.0
	# 移动
	var mx:float=inp.x; var spd=172.0*(1+st.speed)*(.7 if buffs.has("chill") else 1.0); var acc:=1150.0 if floor_ else 820.0
	if knock>0: acc*=.25
	if dash>0:
		dash-=dt; v=Vector2(face*470,0); ifr=maxf(ifr,.1); trail.append([p,face,.25])
	elif hook.get("on",false):
		var t:Vector2=hook.p; var dv:=t-p; if dv.length()>12: v=dv.normalized()*560
		else: v=Vector2.ZERO
	else:
		if mx!=0:
			v.x=move_toward(v.x,mx*spd,acc*dt*(1.6 if signf(mx)!=signf(v.x) else 1.0))
			if use<=0: face=int(signf(mx))
		else: v.x=move_toward(v.x,0,(1500.0 if floor_ else 500.0)*dt)
		var gr:=980.0; if lq>0: gr=330.0
		v.y=minf(v.y+gr*dt,150.0 if lq>0 else 620.0)
	if not hook.is_empty(): _hook(dt)
	coy=.09 if floor_ else coy-dt; jbuf=.11 if inp.jp else jbuf-dt
	if floor_: jumps=int(st.djump)
	if jbuf>0:
		if hook.get("on",false): hook={}; v.y=-310; jbuf=0; jhold=.12; Snd.play("jump",-6)
		elif coy>0: v.y=-315; jhold=.2; jbuf=0; coy=0; Snd.play("jump",-6); g.dust(p+Vector2(0,HH),4)
		elif lq>0: v.y=-190; jbuf=0
		elif jumps>0: jumps-=1; v.y=-330; jhold=.16; jbuf=0; Snd.play("jump",-4,1.3); for i in 12: g.part(p+Vector2(randf_range(-10,10),HH),Vector2(randf_range(-70,70),randf_range(10,60)),Color(.9,.95,1,.8),.4,3)
	if inp.jh and jhold>0: jhold-=dt; v.y=minf(v.y,-300)
	else: jhold=0
	if lq>0 and inp.jh: v.y=maxf(v.y-700*dt,-150)
	if inp.dash and st.dash and dash_cd<=0: dash=.17; dash_cd=.9; hook={}; if mx!=0: face=int(signf(mx)); Snd.play("swing2",-2,.7)
	var vy:=v.y; var was:=floor_; var r:=w.move(p,v,HW,HH,dt,inp.down,mx!=0 or absf(v.x)>20)
	p=r.p; v=r.v; floor_=r.floor; if r.step>0: stepy=r.step
	if floor_ and not was:
		var f:=(p.y-fall_y)/16; if vy>200: g.dust(p+Vector2(0,HH),6); Snd.play("step",-6)
		if f>24 and not st.nofall and lq==0: hurt((f-24)*8,p,"你从高处跌了下来。",true)
	if floor_ or v.y<=0 or lq>0 or hook.get("on",false): fall_y=p.y
	if floor_ and absf(v.x)>30:
		stepd+=absf(v.x)*dt; if stepd>40: stepd=0; var ft:=w.gt(int(p.x/16),int((p.y+HH+4)/16)); Snd.play("step" if ft in [1,4,6,8,22,3] else "step2",-15)
		if st.speed>.35 and randf()<dt*30: g.part(p+Vector2(0,HH-2),Vector2(0,-20),Color(1,.6,.2),.4,2,true)
	p.x=clampf(p.x,30*16,(World.W-30)*16)
	# 发光与光环
	if st.aura and Engine.get_process_frames()%30==0: for e in g.enemies: if e.p.distance_to(p)<150: g.hit_enemy(e,14,Vector2.ZERO,false)
	_use(dt,inp)
	# 动画
	var a:="idle"
	if not floor_: a="jump"
	elif absf(v.x)>14 and mx!=0: a="run"
	if a!=anim: anim=a; af=0
	af+=dt*(clampf(absf(v.x)/172,.5,1.8)*15 if a=="run" else 6.0)
	for t in trail: t[2]-=dt
	while trail.size()>0 and trail[0][2]<=0: trail.pop_front()
func _hook(dt:float)->void:
	if hook.get("on",false):
		if not w.solid(int(hook.p.x/16),int(hook.p.y/16)) and w.gt(int(hook.p.x/16),int(hook.p.y/16))!=40: hook={}
	elif hook.get("back",false):
		hook.p=hook.p.move_toward(p,dt*1200)
		if hook.p.distance_to(p)<12: hook={}
	else:
		for i in 4:
			hook.p+=hook.v*dt/4; if w.solid(int(hook.p.x/16),int(hook.p.y/16)): hook.on=true; Snd.play("dig_stone",-4,1.4); break
		if hook.p.distance_to(p)>hook.r and not hook.get("on",false): hook.back=true
func throw_hook(m:Vector2)->void:
	if eq.hook==null or dead>0: return
	var it:Dictionary=D.items[eq.hook.id]; hook={"p":p,"v":(m-p).normalized()*it.hspd,"r":it.range*16.0}; Snd.play("grapple",-6)
func hurt(d:float,from:Vector2,why:="",raw:=false)->bool:
	if ifr>0 or dead>0 or g.god: return false
	var x:=maxf(1,d*randf_range(.9,1.1)-(0.0 if raw else st.def*.6)); hp-=x; ifr=.9; flash=1; regt=0; g.num(p-Vector2(0,24),str(int(x)),Color(1,.35,.35),1.0); g.shake(4+x*.06); Snd.play("hurt",-3); g.hurtfx=1.0
	if not st.kbres: v=Vector2(signf(p.x-from.x)*190,-190) if from!=p else v; knock=.18
	if hook.get("on",false): hook={}
	for i in 8: g.part(p,Vector2(randf_range(-120,120),randf_range(-140,20)),Color(.75,.12,.18),.5,2)
	if st.set=="crystal": for i in 8: g.shoot("crysbolt",p,Vector2.from_angle(TAU*i/8)*300,40,true,{"life":.5})
	if hp<=0: die(why if why!="" else "黑暗追上了你。")
	return true
func die(why:String)->void:
	hp=0; dead=4.0; hook={}; dash=0; g.stats.death=g.stats.get("death",0)+1; Snd.play("ghost"); var lost:=coins/2; coins-=lost; if lost>0: g.drop("coin",lost,p,Vector2(0,-120))
	g.on_death(why); for i in 30: g.part(p,Vector2.from_angle(randf()*TAU)*randf_range(20,160),Color(1,.8,.45),1.2,2,true,-30)
func respawn()->void:
	hp=maxhp()*.6; mp=maxmp(); buffs={}; ifr=2.0; dead=0; pos_reset(bed if bed.x>0 and not w.solid(bed.x,bed.y-1) and not w.solid(bed.x,bed.y-2) else w.spawn); g.snap_cam()
# ---------- 使用物品 ----------
func hand(up_a:String,t:float)->Array:
	var a:Array=D.meta.p_cloth_body.anims[up_a]; var i:=clampi(int(t*a[1]),0,a[1]-1); return a[3][i]
func _use(dt:float,inp:Dictionary)->void:
	if use>0:
		use-=dt; var t:=1-use/use_max
		if use_it.get("cls","")=="melee" or use_it.t=="tool": _melee(t)
		if use<=0: up=""
		else: return
	if not inp.use or g.ui.capture or g.ui.cur: return
	var it:=held(); if it.is_empty(): return
	var m:Vector2=g.mouse; var px:=pre(); var ut:float=it.get("ut",.2)/float(px[2])
	var tc:=Vector2i(floori(m.x/16),floori(m.y/16)); var reach:=(Vector2(tc)*16+Vector2(8,8)-p).length()<=104
	match it.t:
		"weapon":
			if it.cls=="magic":
				var c:float=it.mana
				if mp<c:
					if inp.usep: g.toast("魔力还没有恢复过来。"); Snd.play("click",-6,.6)
					return
				mp-=c; mpt=0
			if it.cls=="ranged":
				var am:="firearrow" if count("firearrow")>0 else "arrow"
				if count(am)==0:
					if inp.usep: g.toast("箭已经用完了。")
					return
				if randf()>=st.ammo: take(am,1)
				use_it=it; begin(it,ut,"shoot",m); var d:=(m-p-Vector2(0,-4)).normalized(); var n:int=it.get("multi",1)
				for i in n: g.shoot(it.proj if am=="arrow" or it.proj!="arrow" else "farrow",p+Vector2(face*8,-3)+d*8,(d.rotated((i-(n-1)*.5)*.07))*it.vel*(1.0),(it.dmg+D.items[am].dmg)*px[1]*dmgmul("ranged"),true,{"crit":st.crit+px[3],"kb":it.kb*px[4]})
				Snd.play("bow",-4); return
			begin(it,ut/(1+(st.atkspd if it.cls=="melee" else 0.0)),"slice" if it.cls=="melee" else "cast",m)
			if it.cls=="magic":
				var d:=(m-p-Vector2(0,-6)).normalized(); g.shoot(it.proj,p+Vector2(face*14,-8)+d*10,d*it.vel,it.dmg*px[1]*dmgmul("magic"),true,{"crit":st.crit+px[3],"kb":it.kb*px[4],"tgt":m}); Snd.play("trap" if "fire" in it.proj else "impact",-9,1.3); g.light_fx(p+d*16,Color(.6,.6,1),.12)
			else:
				Snd.play("swing" if swing_n%2==0 else "swing2",-5,1.1-.1*float(it.get("reach",40)>55))
				if it.get("proj","")!="": var d2:=(m-p).normalized(); g.shoot(it.proj,p+d2*22,d2*430,it.dmg*.6*px[1]*dmgmul("melee"),true,{"crit":st.crit+px[3],"kb":it.kb*.5})
		"tool":
			begin(it,ut/(1+st.minespd),"chop",m); Snd.play("swing",-14,1.3); if reach: g.mine(tc,it,self)
		"tile","wall","obj":
			if it.t=="obj" and not inp.usep: return # 家具点一下放一件
			if (reach or it.t=="obj") and g.place(tc,it,self):
				use=.09 if it.t!="obj" else .2
				use_max=use; use_it=it; up="cast"; face=1 if m.x>p.x else -1
			elif inp.usep:
				var ws:String=g.fit(tc,it)[2] if it.t=="obj" else g.why(tc,it)
				if ws!="":
					g.toast(ws+"。"); Snd.play("click",-6,.6)
		"throw":
			take(it.id,1); begin(it,ut,"cast",m); var d3:=(m-p).normalized(); g.shoot(it.proj,p+Vector2(face*8,-8),d3*it.vel,it.dmg*dmgmul("ranged"),true,{"crit":st.crit,"kb":120}); Snd.play("swing2",-6,1.4)
		_:
			if inp.usep: use_item(sel)
func use_item(i:int)->void:
	var s=inv[i]; if s==null: return
	var it:Dictionary=D.items[s.id]
	match it.t:
		"use":
			if it.has("recall"):
				g.recall(); return
			if it.has("maxhp"):
				if bhp>=400: g.toast("生命已经足够充盈了。"); return
				bhp+=20; hp+=20; Snd.play("fanfare",-6); g.ring(p,Color(1,.4,.5),90)
			elif it.has("maxmp"):
				if bmp>=200: g.toast("魔力已经足够充盈了。"); return
				bmp+=20; mp+=20; Snd.play("fanfare",-6); g.ring(p,Color(.4,.6,1),90)
			elif it.has("heal"):
				if potcd>0: g.toast("刚喝过药，还要等 %d 秒。"%ceili(potcd)); return
				var h:float=it.heal; hp=minf(maxhp(),hp+h); potcd=30 if not it.has("buff") else 20; g.num(p-Vector2(0,26),"+%d"%h,Color(.5,1,.5),1); Snd.play("potion")
			elif it.has("mana_"): mp=minf(maxmp(),mp+it.mana_); Snd.play("potion"); g.num(p-Vector2(0,26),"+%d"%it.mana_,Color(.5,.7,1),1)
			else: Snd.play("potion")
			if it.has("buff"): buffs[it.buff[0]]=float(it.buff[1])
			s.c-=1
		"letter": g.read_letter(); s.c-=1
		"summon": if g.summon(it.boss,true): s.c-=1
		"key": g.toast("把它带回长明塔，放进塔里。")
		"armor","acc","lamp","hook": g.ui.quick_equip(i); return
	if s.c<=0: inv[i]=null
func begin(it:Dictionary,ut:float,a:String,m:Vector2)->void:
	use_it=it; use=ut; use_max=ut; up=a; face=1 if m.x>=p.x else -1; use_dir=face; use_ang=(m-p-Vector2(0,-5)).angle(); hitset={}; swing_n+=1
func _melee(t:float)->void:
	if t<.12 or t>.72: return
	var it:=use_it; var px:=pre(); var r:float=it.get("reach",30)+14; var box:=Rect2(p.x-(8.0 if face>0 else r),p.y-r*.85,r+8,r*1.5)
	for e in g.enemies: if not hitset.has(e) and box.intersects(e.box()):
		hitset[e]=true; var c:bool=randf()*100<st.crit+px[3]; g.hit_enemy(e,it.dmg*px[1]*dmgmul("melee"),Vector2(face*it.get("kb",150)*px[4],-90),c,it.get("fire",false)); g.stop(.035 if not c else .06)
	for b in g.bosses: for h in b.boxes(): if not hitset.has(b) and box.intersects(h[0]):
		hitset[b]=true; var c2:bool=randf()*100<st.crit+px[3]; g.hit_boss(b,it.dmg*px[1]*dmgmul("melee")*h[1],h[0].get_center().lerp(p,.4),c2); g.stop(.03)
	if not hitset.has("obj"): hitset["obj"]=true; g.smash(box)
# ---------- 绘制 ----------
func look(sl:String)->String: return D.items[eq[sl].id].look if eq[sl] else "cloth"
func draw(ci:Node2D)->void:
	if dead>0: return
	for t in trail: _body(ci,t[0],t[1],Color(.5,.7,1.3,t[2]*2))
	var c:=Color(1.18,1.15,1.12,1) if fmod(ifr,.16)<.09 or dash>0 else Color(1,1,1,.45)
	if flash>.3: c=Color(3,2,2,1)
	_body(ci,p+Vector2(0,stepy),face,c)
func _body(ci:Node2D,q:Vector2,f:int,c:Color)->void:
	var A:Dictionary=D.meta.p_cloth_body.anims; var fr:=0; var an:=anim
	if an=="jump": fr=0 if v.y<0 else 1
	else: fr=int(af)%int(A[an][1])
	var ua:=an; var uf:=fr
	if up!="": ua=up; uf=clampi(int((1-use/use_max)*A[up][1]),0,A[up][1]-1)
	var o:=Vector2(-32,-58); q.y+=HH+1; var tr:=Transform2D(0,Vector2(f,1),0,q); ci.draw_set_transform_matrix(tr)
	# 背后的弓、法杖等由手持绘制
	ci.draw_texture_rect_region(D.t("p_%s_legs"%look("legs")),Rect2(o,Vector2(64,64)),Rect2(fr*64,A[an][0]*64,64,64),c)
	var H:Array=A[ua][3][uf]; var hp_:=Vector2(H[0],H[1])+o; var it:=use_it if up!="" else held(); var show=not it.is_empty() and it.t in ["weapon","tool"]; var ang:=0.0; var bob:=Vector2(0,[0,-1,-1,0,0,-1,-1,0][fr%8]) if an=="run" and up!="" else Vector2.ZERO
	if show:
		if up=="slice" or up=="chop":
			var k:=1-use/use_max; var e:=smoothstep(.0,.55,k); ang=lerpf(-2.2,1.05,e)+(.0 if k<.6 else -.35*(k-.6)); hp_=Vector2(2,-26)+Vector2.from_angle(ang)*9
		elif up=="shoot" or up=="cast": ang=use_ang if f>0 else PI-use_ang; hp_=Vector2(1,-24)+Vector2.from_angle(ang)*(11 if up=="shoot" else 8)
		else: ang=-1.15 if it.get("cls","")!="ranged" else -.2
	if show and up=="": _held(ci,it,hp_,ang,tr,c)
	ci.draw_texture_rect_region(D.t("p_%s_body"%look("body")),Rect2(o+bob,Vector2(64,64)),Rect2(uf*64,A[ua][0]*64,64,64),c)
	ci.draw_texture_rect_region(D.t("p_base_head" if eq.head==null else "p_%s_head"%look("head")),Rect2(o+bob,Vector2(64,64)),Rect2(uf*64,A[ua][0]*64,64,64),c)
	if show and up!="": _held(ci,it,hp_,ang,tr,c)
	elif it.get("obj","") in ["torch","candle","lantern"] and up=="": var M:Dictionary=D.meta[it.obj]; ci.draw_texture_rect_region(D.t(it.obj),Rect2(hp_+bob+Vector2(-M.w*.5+2,-M.h*.7),Vector2(M.w,M.h)),Rect2(0,0,M.w,M.h),Color(1.5,1.4,1.2))
	ci.draw_set_transform_matrix(Transform2D())
func _held(ci:Node2D,it:Dictionary,h:Vector2,ang:float,tr:Transform2D,c:Color)->void:
	var tx:=D.t("i_"+it.icon); if tx==null: return
	var sz:=Vector2(tx.get_width(),tx.get_height()/2.0); var piv:=Vector2(5,27)*sz.x/32.0; if it.get("cls","")=="ranged": piv=sz*.5
	var sc:=1.0 if it.get("reach",40)<54 else 1.2
	ci.draw_set_transform_matrix(tr*Transform2D(ang+PI/4,Vector2(sc,sc),0,h)); ci.draw_texture_rect_region(tx,Rect2(-piv,sz),Rect2(Vector2.ZERO,sz),c); ci.draw_set_transform_matrix(tr)
func save()->Dictionary: return {"p":p,"hp":hp,"mp":mp,"bhp":bhp,"bmp":bmp,"inv":inv,"sel":sel,"coins":coins,"eq":eq,"bed":bed,"buffs":buffs,"kills":kills}
func restore(s:Dictionary)->void:
	for k in s: set(k,s[k])
	fall_y=p.y
