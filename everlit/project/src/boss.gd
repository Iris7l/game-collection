class_name Boss extends RefCounted
var g; var k; var p: Vector2; var v := Vector2.ZERO; var hp := 1.0; var mhp := 1.0; var df := 0.0; var dmg := 0.0; var d: Dictionary
var f := 1; var t := 0.0; var st := "intro"; var s := 0.0; var an := "idle"; var at := 0.0; var fl := 0.0; var gone := false; var dead := false; var home: Vector2; var sq := Vector2.ONE; var fl_ := false; var n := 0; var last := ""; var ph := 1; var far := 0.0; var segs := []; var rot := 0.0; var hands := []; var shield := 0.0; var stun := 0.0; var eaten := 0; var tele := []; var beam := {}; var alpha := 0.0; var far2 := 0; var hit_cd := 0.0
func _init(game,key:String,at_:Vector2)->void:
	g=game; k=key; d=D.bosses[k]; home=at_; var m:float=(1+g.ng*.55); mhp=d.hp*m; hp=mhp; df=d.def*(1+g.ng*.25); dmg=d.dmg*(1+g.ng*.25)
	p=at_-Vector2(0,d.h*.5+2)
	match k:
		"king": p=at_+Vector2(0,-420)
		"worm": p=at_+Vector2(0,420); v=Vector2(0,-300); for i in 15: segs.append(p+Vector2(0,i*34))
		"eater": p=at_+Vector2(0,-520); hands=[{"p":p+Vector2(-150,60),"v":Vector2.ZERO,"st":"idle","t":0.0,"f":-1,"fist":false},{"p":p+Vector2(150,60),"v":Vector2.ZERO,"st":"idle","t":0.0,"f":1,"fist":false}]
func col()->Color: return {"king":Color(.45,.85,.45),"keeper":Color(.65,.85,1),"myco":Color(.95,.45,.7),"golem":Color(.8,.55,1),"worm":Color(1,.55,.2),"eater":Color(.7,.35,1)}[k]
func take_mul()->float:
	if shield>0: return .05
	if stun>0: return 1.6
	if k=="golem" and st=="guard": return .3
	return 1.0
func boxes()->Array:
	if st=="intro" and k!="king": return []
	if k=="worm":
		var o:=[[Rect2(p-Vector2(24,20),Vector2(48,40)),1.0]]; for q in segs: o.append([Rect2(q-Vector2(16,16),Vector2(32,32)),.55])
		return o
	if k=="eater":
		var o:=[[Rect2(p-Vector2(34,60),Vector2(68,110)),1.0]]; for h in hands: o.append([Rect2(h.p-Vector2(24,34),Vector2(48,68)),.5])
		return o
	var w:float=d.w*sq.x; var h:float=d.h*sq.y; return [[Rect2(p+Vector2(-w*.5,d.h*.5-h),Vector2(w,h)),1.0]]
func to(a:String,anim_:="")->void: st=a; s=0; n=0; if anim_!="": an=anim_; at=0
func pick(o:Array)->String: var c:=o.filter(func(x): return x!=last); last=c[randi()%c.size()]; return last
func bul(kd:String,a:Vector2,vel:Vector2,m:=.75)->void: g.shoot(kd,a,vel,dmg*m,false)
func touch(m:=1.0)->void:
	if g.pl.dead>0: return
	for b in boxes(): if b[0].grow(-5).intersects(Rect2(g.pl.p-Vector2(6,18),Vector2(12,37))): g.pl.hurt(dmg*m*(.62 if k in ["keeper","golem","myco"] else .85),b[0].get_center(),d.n+"把你留在了这里。"); return
func ground(x:float,y:float)->float: # 从 y 往下找地面
	var c:=int(x/16); var r:=int(y/16); for i in 60: if g.world.solid(c,r+i): return (r+i)*16.0
	return y
func update(dt:float)->void:
	t+=dt; s+=dt; at+=dt; fl=maxf(0,fl-dt); stun=maxf(0,stun-dt); hit_cd=maxf(0,hit_cd-dt); alpha=minf(1,alpha+dt)
	var P:Vector2=g.pl.p; var dv:=P-p
	if dead: _death(dt); return
	far=far+dt if (g.pl.dead>0 or dv.length()>1500) else 0.0
	if far>3.5: gone=true; g.toast(d.n+"离开了。"); g.ui.banner(d.n+"退回了黑暗里","准备好以后再来。",Color(.8,.8,.9)); return
	var r:=hp/mhp; var np:=1 if r>.6 else (2 if r>.28 else 3)
	if np>ph: ph=np; g.shake(10); Snd.play("roar",0,1.1); g.ring(p,col(),220,.7)
	for q in tele.duplicate(): q.t-=dt; if q.t<=0: tele.erase(q); q.f.call()
	match k:
		"king": _king(dt,P,dv)
		"keeper": _keeper(dt,P,dv)
		"myco": _myco(dt,P,dv)
		"golem": _golem(dt,P,dv)
		"worm": _worm(dt,P,dv)
		"eater": _eater(dt,P,dv)
func phys(dt:float,gr:=950.0)->Dictionary:
	v.y=minf(v.y+gr*dt,900); var r:Dictionary=g.world.move(p,v,d.w*.36,d.h*.5,dt,g.pl.p.y>p.y+d.h*.5+20); p=r.p; v=r.v; var land:bool=r.floor and not fl_; fl_=r.floor; r["land"]=land; return r
func stuck(P:Vector2)->void: # 走不过来时直接出现在旁边
	var x:=P.x+(-160 if randf()<.5 else 160); var y:=ground(x,P.y-120); if g.world.solid(int(x/16),int((y-40)/16)): x=P.x; y=ground(x,P.y)
	g.fx("8",p,1.8); for i in 20: g.part(p,Vector2.from_angle(randf()*TAU)*150,col(),.8,4,true)
	p=Vector2(x,y-d.h*.5-2); v=Vector2.ZERO; g.fx("8",p,1.8); Snd.play("magic",-3,.7)
func quake(a:Vector2,m:=1.0,nn:=2)->void: # 贴地震波
	g.shake(9*m); Snd.play("explode",-4,1.2); g.dust(a,16); for sg in [-1,1]: g.shoot("wave",a+Vector2(sg*24,-14),Vector2(sg*250,0),dmg*.7*m,false,{"life":.5+.35*nn,"v":Vector2(sg*250,0),"ro":-1.57 if sg>0 else 1.57})
func spike(x:float,delay:float,kind:String)->void: # 预警后从地面冒出
	var y:=ground(x,g.pl.p.y-60); tele.append({"t":delay,"x":x,"y":y,"d":delay,"k":"col","f":func():
		g.fx("5" if kind!="fire" else "9",Vector2(x,y-34),1.0,col(),.5); g.light_fx(Vector2(x,y-20),col(),.4); Snd.at("impact",Vector2(x,y),g.pl.p,-6); for i in 10: g.part(Vector2(x,y),Vector2(randf_range(-40,40),randf_range(-300,-100)),col(),.7,3,true)
		if absf(g.pl.p.x-x)<20 and g.pl.p.y>y-88 and g.pl.p.y<y+6: g.pl.hurt(dmg,Vector2(x,y))})
# ---------- 1 苔冠史莱姆王 ----------
func _king(dt:float,P:Vector2,dv:Vector2)->void:
	var r:=phys(dt); sq=sq.lerp(Vector2.ONE if fl_ else Vector2(.88,1.16),dt*7)
	if r.land: sq=Vector2(1.35,.62); Snd.play("slime",3,.5); quake(p+Vector2(0,d.h*.5),.8 if st!="slam" else 1.3,1 if st!="slam" else 3); if st=="slam": for i in 8: bul("gelb",p,Vector2(randf_range(-260,260),randf_range(-420,-240)))
	if r.land and st in ["hop","slam","intro"]: to("rest")
	match st:
		"rest":
			v.x=move_toward(v.x,0,900*dt); f=1 if dv.x>0 else -1
			if s>[.75,.55,.38][ph-1]:
				if absf(dv.x)>560 or dv.y<-260 or dv.y>240: to("tele")
				else:
					match pick(["hop","hop2","slam","spit","brood"] if g.enemies.size()<5 else ["hop","hop2","slam","spit"]):
						"hop","hop2": to("hop"); v=Vector2(clampf(dv.x*1.05,-330,330),-430)
						"slam": to("up"); v=Vector2(clampf(dv.x*.9,-300,300),-640)
						"spit": to("spit")
						"brood": to("brood")
		"up": if v.y>-60: v=Vector2(clampf(dv.x*2.2,-280,280),v.y); if absf(dv.x)<30 or v.y>40: to("slam"); v=Vector2(0,120)
		"slam": v.y+=1500*dt; v.x=0
		"spit":
			sq=sq.lerp(Vector2(1.15,.85+sin(s*30)*.04),dt*12); 
			if s>.45+n*.3 and n<2+ph: n+=1; Snd.play("slime",0,.8); for i in 3+ph: var a:=dv+Vector2((i-(2+ph)*.5)*70,0); bul("gelb",p-Vector2(0,30),Vector2(a.x*.95,-300+clampf(a.y,-200,60)))
			if s>.7+(2+ph)*.3: to("rest")
		"brood":
			if s>.5 and n==0: n=1; for i in 1+ph: var e=g.mk("slime",p+Vector2(randf_range(-40,40),-20)); e.v=Vector2(randf_range(-200,200),-300); g.enemies.append(e)
			if s>.9: to("rest")
		"tele": sq=sq.lerp(Vector2(1.5,.1),dt*8); if s>.6: stuck(P); sq=Vector2(.3,1.4); to("rest")
	touch(1.0 if st!="slam" else 1.4)
# ---------- 2 守墓人 ----------
func _keeper(dt:float,P:Vector2,dv:Vector2)->void:
	var r:=phys(dt); var sg:=1 if dv.x>0 else -1; var sp:=1.0+.22*(ph-1)
	match st:
		"intro": an="taunt"; if s>1.6: to("walk","walk")
		"walk":
			f=sg; v.x=move_toward(v.x,sg*(105.0+25*ph),600*dt); an="walk"; if r.wall!=0 and fl_: v.y=-380
			if s>2.2 and (dv.y<-190 or absf(dv.x)>620 or dv.y>260): stuck(P); to("walk","walk"); return
			if s>(1.0 if ph==1 else .55) and fl_:
				if absf(dv.x)<95 and absf(dv.y)<110 and randf()<.72: to("chop","chop")
				elif s>1.5:
					var o:=["leap","soul","spin"]; if g.enemies.size()<4: o.append("summon")
					match pick(o):
						"leap": to("leap","jump"); v=Vector2(clampf(dv.x*1.15,-460,460),-520)
						"soul": to("soul","taunt")
						"spin": to("spin","spin")
						"summon": to("summon","summon")
		"chop":
			v.x=move_toward(v.x,0,900*dt)
			if s>.42/sp and n==0:
				n=1; v.x=f*220; Snd.play("swing",3,.6); quake(p+Vector2(f*60,d.h*.5),1,2 if ph<3 else 3); if absf(P.x-p.x-f*50)<80 and absf(dv.y)<90: g.pl.hurt(dmg*1.35,p,"守墓人为你挖好了坑。")
			if s>.8/sp:
				if ph>=2 and randf()<.35 and far2<2: far2+=1; f=sg; to("chop","chop")
				else: far2=0; to("tired","idle")
		"leap":
			if r.land: quake(p+Vector2(0,d.h*.5),1.3,3)
			if r.land and ph>=2: for i in 5: spike(p.x+(i-2)*90.0,.5+absf(i-2)*.12,"soul")
			if (fl_ and s>.2): v.x=0; to("walk","idle")
		"spin":
			if s<.5: v.x=move_toward(v.x,0,800*dt); at=0
			else: v.x=move_toward(v.x,sg*(230.0+40*ph),520*dt); if int(s*4)!=int((s-dt)*4): Snd.play("swing",0,.7)
			if s>2.4+ph*.4: to("tired","idle")
		"tired": v.x=move_toward(v.x,0,700*dt); if s>.8: to("walk","walk")
		"soul":
			v.x=0; if s>.5+n*.16 and n<4+ph*2: n+=1; Snd.play("ghost",-10,1.6); var a:=-PI*.5+(n-(3+ph))*.32; g.shoot("soul",p+Vector2(0,-46),Vector2.from_angle(a)*150,dmg*.7,false,{"home":2.2,"life":3.6})
			if s>1.4+ph*.35: to("walk","walk")
		"summon":
			v.x=0
			if s>.7 and n==0:
				n=1; for i in 1+ph: var e=g.mk(["skel","skelrog","skelwar"][mini(i,ph-1)],Vector2(P.x+randf_range(-220,220),P.y-10)); var gy:=ground(e.p.x,P.y-90); e.p.y=gy-22; if not g.world.solid(int(e.p.x/16),int(e.p.y/16)): g.enemies.append(e); g.fx("5",e.p,1.0,col(),.5)
			if s>1.2: to("walk","walk")
	touch(1.0 if st!="spin" else 1.25)
# ---------- 3 菌冠母王 ----------
func _myco(dt:float,P:Vector2,dv:Vector2)->void:
	var r:=phys(dt); var sg:=1 if dv.x>0 else -1; sq=sq.lerp(Vector2.ONE,dt*6); f=sg if st=="rest" else f
	match st:
		"intro": sq=Vector2(1+.1*sin(s*20),1-.1*sin(s*20)); if s>1.4: to("rest")
		"rest":
			v.x=move_toward(v.x,0,700*dt)
			if s>[.8,.55,.35][ph-1]:
				if absf(dv.x)>640 or absf(dv.y)>280: stuck(P); to("rest"); return
				match pick(["charge","rain","vine","leap","ring","brood"] if g.enemies.size()<4 else ["charge","rain","vine","leap","ring"]):
					"charge": to("charge")
					"rain": to("rain")
					"vine": to("vine")
					"leap": to("leap"); v=Vector2(clampf(dv.x*1.0,-420,420),-560); sq=Vector2(.8,1.25)
					"ring": to("ring")
					"brood": to("brood")
		"charge":
			if s<.55: sq=Vector2(1.18,.84); v.x=-f*40
			else: v.x=f*(330+50*ph); if randf()<dt*16: bul("spore",p+Vector2(-f*20,-20),Vector2(-f*60,-220),.6)
			if s>.7 and (r.wall!=0 or s>1.9):
				if r.wall!=0: g.shake(12); Snd.play("impact",3,.6); v=Vector2(-f*160,-260); stun=1.2 if ph==1 else .7
				to("rest"); s=-stun
		"rain":
			sq=Vector2(1.1+.05*sin(s*30),.92); if s>.4+n*.14 and n<9+ph*4: n+=1; bul("spore",p-Vector2(randf_range(-40,40),50),Vector2(randf_range(-330,330),randf_range(-460,-300)),.65); if n%3==0: Snd.play("slime",-8,1.4)
			if s>.9+(9+ph*4)*.14: to("rest")
		"vine":
			if s>.2+n*.22 and n<3+ph*2: n+=1; spike(P.x+g.pl.v.x*.35+randf_range(-26,26),.55,"vine")
			if s>.9+(3+ph*2)*.22: to("rest")
		"leap":
			if r.land: sq=Vector2(1.35,.65); quake(p+Vector2(0,d.h*.5),1.2,3); for i in 6+ph*2: bul("spore",p,Vector2.from_angle(-PI*(i+.5)/(6+ph*2))*300,.7)
			if fl_ and s>.15: to("rest")
		"ring":
			if s>.5+n*.5 and n<ph: n+=1; Snd.play("magic",-2,.8); var c:=8+ph*2; for i in c: g.shoot("sporeh",p-Vector2(0,20),Vector2.from_angle(TAU*i/c+n*.3)*130,dmg*.65,false)
			if s>.9+ph*.5: to("rest")
		"brood":
			if s>.4 and n==0: n=1; for i in 1+ph: var e=g.mk("shroom",p+Vector2(randf_range(-60,60),-40)); e.v=Vector2(randf_range(-260,260),-320); g.enemies.append(e)
			if s>.8: to("rest")
	touch(1.0 if st!="charge" else 1.3)
# ---------- 4 晶岩巨像 ----------
func _golem(dt:float,P:Vector2,dv:Vector2)->void:
	var r:=phys(dt); var sg:=1 if dv.x>0 else -1
	match st:
		"intro": an="guard"; if s>1.6: to("walk","walk")
		"walk":
			f=sg; v.x=move_toward(v.x,sg*(80.0+22*ph),400*dt); if fl_ and int(at*2)!=int((at-dt)*2): g.shake(2.5)
			if (absf(dv.x)>680 or absf(dv.y)>300) and s>1.5: stuck(P); to("walk","walk"); return
			if s>[1.2,.8,.5][ph-1]:
				if absf(dv.x)<120 and absf(dv.y)<120: to(["punch","slam"][randi()%2]); an="atk1" if st=="punch" else "atk2"; at=0
				else:
					match pick(["rain","beam","guard","toss","charge"]):
						"rain": to("rain","atk2")
						"beam": to("beam","atk3")
						"guard": to("guard","guard")
						"toss": to("toss","atk1")
						"charge": to("charge","walk")
		"punch":
			v.x=move_toward(v.x,0,600*dt); if s>.5 and n==0: n=1; v.x=f*260; Snd.play("swing",3,.5); g.shake(6); if absf(P.x-p.x-f*70)<85 and absf(dv.y)<100: g.pl.hurt(dmg*1.3,p)
			if s>1.0: to("walk","walk")
		"slam":
			v.x=move_toward(v.x,0,600*dt); if s>.6 and n==0: n=1; quake(p+Vector2(f*40,d.h*.5),1.4,3); for i in 3+ph: spike(p.x+f*(110+i*62),.35+i*.13,"crys")
			if s>1.1: to("walk","walk")
		"rain":
			v.x=0
			if s>.6 and int(s*(7+ph*2))!=int((s-dt)*(7+ph*2)) and s<2.4+ph*.3:
				var x:=P.x+randf_range(-240,240); var y:=P.y-240; for i in 16: if g.world.solid(int(x/16),int(y/16)): y+=16
				tele.append({"t":.5,"d":.5,"x":x,"y":y,"k":"drop","f":func(): g.shoot("crysfall",Vector2(x,y),Vector2(0,60),dmg*.7,false)})
			if s>3.0: to("walk","walk")
		"beam":
			v.x=0; var o:=p+Vector2(f*10,-22); var a:=(P-o).angle(); if s<.9: beam={"o":o,"a":a if s<.65 else beam.a,"w":0.0,"l":900.0}; f=sg if s<.65 else f
			elif s<2.1:
				beam.w=1.0
				beam.o=o
				beam.a=rotate_toward(beam.a,a,dt*(.28+.16*ph))
				if int(s*10)!=int((s-dt)*10): g.shake(4); Snd.play("trap",-8,.6)
			else: beam={}; to("tired","idle")
			if beam.get("w",0)>0:
				var l:=0.0; var dr:=Vector2.from_angle(beam.a); while l<900 and not g.world.solid(int((o.x+dr.x*l)/16),int((o.y+dr.y*l)/16)): l+=10
				beam.l=l; g.part(o+dr*l,Vector2.from_angle(randf()*TAU)*140,col(),.5,3,true); g.light_fx(o+dr*l*.5,col(),.1); g.light_fx(o+dr*l,col(),.1)
				var q:=P-o; var pr:=q.dot(dr); if pr>0 and pr<l and absf(q.dot(dr.orthogonal()))<16: g.pl.hurt(dmg*1.1,o,"晶光穿过了你。")
		"tired": v.x=0; if s>.9: to("walk","walk")
		"toss":
			v.x=0; if s>.45+n*.3 and n<1+ph: n+=1; for i in 5: bul("shardlet",p+Vector2(f*40,-40),(P-p-Vector2(f*40,-40)).normalized().rotated((i-2)*.16)*300,.65)
			if s>.9+ph*.3: to("walk","walk")
		"charge":
			if s<.5: v.x=0
			else: v.x=move_toward(v.x,f*330,900*dt); if randf()<dt*20: g.dust(p+Vector2(0,d.h*.5),3)
			if s>.6 and (r.wall!=0 or s>2.0):
				if r.wall!=0: g.shake(14); Snd.play("explode",0,1.1); stun=1.4; for i in 6: bul("crysfall",Vector2(p.x+randf_range(-200,200),p.y-180),Vector2(0,30),.6)
				to("tired","idle")
		"guard":
			v.x=0; if int(s*2.5)!=int((s-dt)*2.5): var c:=6+ph*2; for i in c: bul("shardlet",p-Vector2(0,10),Vector2.from_angle(TAU*i/c+s*.5)*170,.6)
			Snd.at("crystal",p,g.pl.p,-14) if randf()<dt*3 else null; hp=minf(mhp,hp+mhp*.004*dt)
			if s>2.4: to("walk","walk")
	touch()
# ---------- 5 熔心长虫 ----------
func _worm(dt:float,P:Vector2,dv:Vector2)->void:
	var ins:bool=g.world.solid(int(p.x/16),int(p.y/16)); var sp:=270.0+55*ph; if st=="intro": st="hunt"
	match st:
		"hunt":
			# 在岩层中转向，出土后受重力
			if ins or p.y>home.y: v=v.normalized()*sp; v=v.lerp((P+Vector2(sin(t*2)*60,-30)-p).normalized()*sp,dt*2.1)
			else: v.y+=300*dt; v.x=lerpf(v.x,clampf(dv.x,-1,1)*sp,dt*.5)
			if s>6-ph and ins and p.y>home.y+40: to(pick(["leap","spit","ring"]))
		"leap": v=v.lerp((Vector2(P.x,P.y-40)-p).normalized()*(sp*1.75),dt*4); if s>1.3 or p.y<P.y-60: to("hunt"); Snd.play("roar2",0,.8); for i in 6+ph*2: g.shoot("embrain",p,Vector2(randf_range(-240,240),randf_range(-330,-150)),dmg*.6,false)
		"spit":
			v=v.lerp((home+Vector2(cos(t*.8)*330,-150+sin(t*1.6)*60)-p).normalized()*sp,dt*3); if s>1.0+n*.42 and n<4+ph: n+=1; Snd.play("trap",0,.8); for i in 1+ph: g.shoot("fireball",p+v.normalized()*30,dv.normalized().rotated((i-ph*.5)*.2)*310,dmg*.65,false)
			if s>1.4+(4+ph)*.42: to("hunt")
		"ring":
			var a:=t*2.0; v=v.lerp((P+Vector2.from_angle(a)*230-p).normalized()*sp*1.5,dt*5); if int(s*3)!=int((s-dt)*3): g.shoot("fireball",segs[randi()%segs.size()],dv.normalized()*180,dmg*.55,false)
			if s>3.6: to("hunt")
	p+=v*dt; rot=v.angle(); if ins!=g.world.solid(int(p.x/16),int(p.y/16)): g.shake(6); Snd.play("explode",-8,1.4); for i in 12: g.part(p,Vector2.from_angle(randf()*TAU)*160,Color(1,.5,.2),.7,3,true)
	if ins and int(t*5)!=int((t-dt)*5): g.shake(2)
	var q:=p
	for i in segs.size():
		var dd:Vector2=segs[i]-q; var L:=36.0 if i>0 else 42.0
		if dd.length()>L: segs[i]=q+dd.normalized()*L
		q=segs[i]
	p.x=clampf(p.x,home.x-1100,home.x+1100); p.y=minf(p.y,(World.H-10)*16.0); touch(1.0)
# ---------- 6 食光者 ----------
func _eater(dt:float,P:Vector2,dv:Vector2)->void:
	var thr:=.66 if eaten==0 else (.33 if eaten==1 else -1.0)
	g.eater_dark=move_toward(g.eater_dark,(1.0 if shield>0 else .35+.12*ph),dt*.6); var gy:=home.y-16
	if shield>0:
		p=p.lerp(Vector2(home.x,gy-250),dt*1.5); shield=1.0; if int(s*1.4)!=int((s-dt)*1.4): var c:=7+eaten*2; for i in c: g.shoot("darkorb",p,Vector2.from_angle(TAU*i/c+s)*120,dmg*.55,false)
		for m in g.motes.duplicate(): if m.distance_to(P)<30: g.motes.erase(m); Snd.play("crystal",2,1.0+.15*(3-g.motes.size())); g.ring(m,Color(1,.9,.5),120); g.light_fx(m,Color(1,.95,.7),.8); g.pl.hp=minf(g.pl.maxhp(),g.pl.hp+20)
		if g.motes.is_empty(): shield=0; stun=6.0; g.shake(14); Snd.play("fanfare"); g.ring(p,Color(1,.95,.7),400,.8); g.toast("光回来了。它睁不开眼睛。"); for h in hands: h.st="idle"; h.t=0
		to_hands(dt,P); return
	if stun>0: p=p.lerp(Vector2(p.x,gy-120),dt*2); to_hands(dt,P,true); return
	if hp/mhp<thr and st!="intro":
		eaten+=1; shield=1.0; s=0; Snd.play("roar",3,.6); g.ui.banner("它吃掉了光","去把散落的三点光捡回来。",Color(.8,.6,1)); g.motes=[]; for i in 3: var x:=home.x+(i-1)*330+randf_range(-60,60); g.motes.append(Vector2(x,ground(x,gy-200)-[60,120,60][i]))
		return
	if st=="intro":
		p=p.lerp(Vector2(home.x,gy-210),dt*1.6)
		to_hands(dt,P,true)
		if s>2.4: to("float")
	else:
		p=p.lerp(Vector2(P.x+sin(t*.6)*170,minf(P.y-150,gy-150)+sin(t*1.4)*24),dt*(.9+.2*ph)); f=1 if dv.x>0 else -1
		var busy:=0; for h in hands: if h.st!="idle": busy+=1
		if s>[1.5,1.05,.7][ph-1] and busy<(1 if ph==1 else 2):
			s=0; var h:Dictionary=hands[n%2]; n+=1; if h.st!="idle": h=hands[n%2]
			match pick(["slam","sweep","orbs","home","clap","lance"]):
				"slam": h.st="aim"; h.t=0; h.fist=true
				"sweep": h.st="sweep"; h.t=0; h.fist=false; h["y"]=P.y; h["d"]=1 if h.p.x<P.x else -1
				"orbs": Snd.play("magic",0,.6); var c:=9+ph*3; for i in c: g.shoot("darkorb",p,Vector2.from_angle(TAU*i/c+t)*165,dmg*.6,false)
				"home": for i in 2+ph: g.shoot("darkhome",p+Vector2((i-ph*.5)*40,-30),Vector2((i-ph*.5)*80,-160),dmg*.6,false)
				"clap": for q in hands: q.st="clap"; q.t=0; q.fist=false; q["c"]=P
				"lance": for i in 3+ph*2: spike(P.x+(i-(2+ph*2)*.5)*74+randf_range(-12,12),.75+i*.06,"dark")
	to_hands(dt,P); touch()
func to_hands(dt:float,P:Vector2,lim:=false)->void:
	for i in 2:
		var h:Dictionary=hands[i]; h.t+=dt; var sg:=-1 if i==0 else 1; var hm:=p+Vector2(sg*(120+12*sin(t*1.3+i)),30+18*sin(t*1.9+i*2)); if lim: h.st="idle"
		match h.st:
			"idle": h.p=h.p.lerp(hm if not lim else p+Vector2(sg*90,70),dt*4); h.fist=false
			"aim": h.p=h.p.lerp(Vector2(P.x+g.pl.v.x*.2,P.y-190),dt*7); if h.t>.75: h.st="fall"; h.t=0; h.v=Vector2(0,300)
			"fall": h.v.y+=2600*dt; h.p.y+=h.v.y*dt; if g.world.solid(int(h.p.x/16),int((h.p.y+40)/16)) or h.t>1.2: h.st="stay"; h.t=0; if h.p.y>P.y-300: quake(h.p+Vector2(0,40),1.2,3)
			"stay": if h.t>.5: h.st="idle"
			"sweep":
				if h.t<.6: h.p=h.p.lerp(Vector2(P.x-h.d*330,h.y),dt*8); h.y=lerpf(h.y,P.y,dt*3)
				else: h.p.x+=h.d*640*dt; if h.t>1.7: h.st="idle"
			"clap":
				if h.t<.7: h.p=h.p.lerp(h.c+Vector2(sg*210,0),dt*8); h.c=h.c.lerp(P,dt*3)
				else: h.p=h.p.move_toward(h.c+Vector2(sg*22,0),dt*900); if h.t>1.05: h.st="idle"; if i==0: g.shake(12); Snd.play("explode",0,1.2); g.ring(h.c,col(),160); for q in 8: g.shoot("darkorb",h.c,Vector2.from_angle(TAU*q/8)*170,dmg*.55,false)
		if h.st in ["fall","sweep","clap"] and h.t>.0 and Rect2(h.p-Vector2(22,32),Vector2(44,64)).intersects(Rect2(g.pl.p-Vector2(6,18),Vector2(12,36))) and not (h.st!="fall" and h.t<.6): g.pl.hurt(dmg*1.15,h.p,"食光者合上了手。")
# ---------- 死亡 ----------
func die()->void:
	if dead: return
	dead=true; hp=0; s=0; tele=[]; beam={}; shield=0; g.motes=[]; an="death"; at=0; g.projs=g.projs.filter(func(q): return q.m); g.shake(14); Snd.play("roar2",3,.7); g.stop(.3)
	for e in g.enemies.duplicate(): if e.p.distance_to(p)<900: g.kill_enemy(e)
func _death(dt:float)->void:
	if k!="worm" and k!="eater": v.x=0; phys(dt)
	if int(s*9)!=int((s-dt)*9):
		var o:=p+Vector2(randf_range(-1,1)*d.w*.5,randf_range(-1,1)*d.h*.5)
		if k=="worm" and segs.size()>0: o=segs.pop_back()
		g.fx("boom",o,randf_range(.6,1.1),col().lightened(.4),.4); g.shake(5); Snd.play("explode",-9,1.5); g.light_fx(o,col(),.3)
	if s>1.7: gone=true; g.boss_dead(self)
# ---------- 绘制 ----------
func draw(ci:Node2D)->void:
	var c:=Color(1,1,1,1) if fl<=0 else Color(2.6,2.6,2.6); if shield>0: c=Color(.45,.3,.7)
	if stun>0: c=c*Color(1.3,1.25,1.0)
	var ft:=p+Vector2(0,d.h*.5+2); var sh:=Vector2(randf_range(-2,2),0) if dead else Vector2.ZERO
	match k:
		"king":
			g.anim(ci,"b_king","idle",t*1.1,ft+sh,f,c,sq); var m:Dictionary=D.meta.crown; var top:=ft-Vector2(0,86*sq.y); g.spr(ci,"crown",Rect2(0,0,m.w,m.h),top+Vector2(0,8),f,sin(t*3)*.06,c,Vector2.ONE,Vector2(m.w*.5,m.h*.72))
		"keeper": g.anim(ci,"b_keeper",an,at*(1.3 if ph>1 else 1.0),ft+sh,f,c,Vector2.ONE,an in ["chop","death","summon","jump"])
		"myco": g.anim(ci,"b_shroom","idle",t*(1.4 if st!="charge" else 3.0),ft+sh,f,c,sq)
		"golem": g.anim(ci,"b_golem",an if an!="death" else "guard",at,ft+sh,f,c,Vector2.ONE,an.begins_with("atk"))
		"worm":
			var ms:Dictionary=D.meta.b_wormseg; for i in range(segs.size()-1,-1,-1): var pr:Vector2=p if i==0 else segs[i-1]; var a:float=(pr-segs[i]).angle(); var z:=1.0-.42*maxf(0,(i-8)/7.0); g.spr(ci,"b_wormseg",Rect2(0,0,ms.w,ms.h),segs[i],1,a,c,Vector2(z*.95,z*(1 if absf(a)<PI*.5 else -1)),Vector2(ms.w,ms.h)*.5)
			var mh:Dictionary=D.meta.b_wormhead; if not dead or s<1.5: g.spr(ci,"b_wormhead",Rect2(0,0,mh.w,mh.h),p,1,rot,c,Vector2(1,1 if absf(rot)<PI*.5 else -1),Vector2(mh.w*.55,mh.h*.5))
		"eater":
			c.a=alpha; for h in hands: var nm:="b_fist" if h.fist else "b_hand"; var mm:Dictionary=D.meta[nm]; var i:=hands.find(h); g.spr(ci,nm,Rect2(0,0,mm.w,mm.h),h.p,-1 if i==0 else 1,(PI if h.fist and h.st in ["aim","fall","stay"] else sin(t*2+i)*.12+(-1.3 if h.st in ["sweep"] else 0.0)),c,Vector2.ONE,Vector2(mm.w,mm.h)*.5)
			g.anim(ci,"b_eater","idle",t,p+Vector2(0,92)+sh,1,c)
func lights()->void:
	var c:=col(); match k:
		"worm": g.light(p,c); for i in range(1,segs.size(),3): g.light(segs[i],c*.7)
		"eater": g.light(p,Color(.35,.2,.5)); for h in hands: g.light(h.p,Color(.3,.15,.4))
		"golem": g.light(p,c*.7)
		_: g.light(p,c*.45)
	for q in tele: g.light(Vector2(q.x,q.y-10),c*.6)
func glow(ci:Node2D)->void:
	var c:=col()
	for q in tele:
		var a:float=1-q.t/q.d; if q.k=="col": ci.draw_rect(Rect2(q.x-15,q.y-86*a,30,86*a),Color(c.r,c.g,c.b,.12+.16*a)); ci.draw_rect(Rect2(q.x-17,q.y-3,34,3),Color(c.r,c.g,c.b,.4+.5*a))
		else: g.glowq(ci,Vector2(q.x,q.y),8+16*a,Color(c.r,c.g,c.b,.7)); ci.draw_line(Vector2(q.x,q.y),Vector2(q.x,q.y+400),Color(c.r,c.g,c.b,.10),2)
	if not beam.is_empty():
		var dr=Vector2.from_angle(beam.a)*beam.l; if beam.w<=0: ci.draw_line(beam.o,beam.o+dr,Color(c.r,c.g,c.b,.25+.2*sin(t*40)),2); g.glowq(ci,beam.o,14+s*24,Color(c.r,c.g,c.b,.7))
		else: for w in [[26,.22],[15,.4],[7,.9]]: ci.draw_line(beam.o,beam.o+dr,Color(lerpf(c.r,1,w[1]*.8),lerpf(c.g,1,w[1]*.8),1,w[1]),w[0]+sin(t*50)*2); 
	if shield>0: ci.draw_arc(p,96,0,TAU,48,Color(.7,.4,1,.5+.2*sin(t*6)),3)
	if stun>0: for i in 4: g.glowq(ci,p+Vector2(cos(t*4+i*TAU/4)*40,-d.h*.5-8+sin(t*4+i*TAU/4)*8),6,Color(1,.9,.5,.9))
	if k=="keeper" and ph>1: g.glowq(ci,p-Vector2(0,30),50,Color(.4,.7,1,.18))
