extends Control
# 界面全部即时绘制：每帧画一遍，同时处理点击
var g; var font: Font; var block := false; var capture := false; var capture_kb := false; var paused := false; var gen := [0.0,""]
var mode := ""   # "" inv chest talk shop reforge map note ask pause title_opts end intro letters
var cur = null; var chest = null; var npc = null; var toasts := []; var picks := []; var ban = []; var saved := 0.0; var death := ""; var noted := []; var askd := []; var m := Vector2.ZERO; var clk := false; var rclk := false; var held_ := false; var tip = null; var scroll := 0; var wheel := 0; var filt := ""; var t := 0.0; var line := ""; var endt := 0.0; var mapz := 1.0; var mapo := Vector2.ZERO; var maptex: ImageTexture; var mapt := 0.0; var csel := -1; var cans := []; var cansT := 0.0; var intro_t := 0.0; var intro_i := 0; var rfx := 0.0; var typ := 0.0; var drag := false; var confirm_new := false; var slam := 0.0; var minimap := true; var allrec := false
const GOLD := Color(.98,.80,.45); const TXT := Color(.93,.90,.86); const DIM := Color(.62,.58,.66)
func _ready()->void: font=load("res://fonts/px12.ttf"); mouse_filter=MOUSE_FILTER_IGNORE; Input.set_custom_mouse_cursor(_cur(),Input.CURSOR_ARROW,Vector2(2,2))
func _cur()->Image:
	var im:Image=D.t("ui_cursor").get_image()
	if im.is_compressed(): im.decompress()
	im.convert(Image.FORMAT_RGBA8); im.resize(im.get_width()*3,im.get_height()*3,Image.INTERPOLATE_NEAREST); return im
func _input(e:InputEvent)->void:
	if e is InputEventMouseButton and e.pressed:
		if e.button_index==1: clk=true
		elif e.button_index==2: rclk=true
		elif e.button_index==4: wheel=-1
		elif e.button_index==5: wheel=1
	elif e is InputEventKey and e.pressed and not e.echo: _key(e.physical_keycode)
func _key(k:int)->void:
	if g.state=="title":
		if k==KEY_ESCAPE: mode=""; confirm_new=false
		return
	if g.state!="play": return
	if mode=="intro" or mode=="end": clk=true; return
	match k:
		KEY_ESCAPE:
			if mode!="": close()
			else: mode="pause"
		KEY_TAB,KEY_I: 
			if mode=="": open_inv()
			elif mode in ["inv","chest","shop","reforge"]: close()
		KEY_M: 
			if mode=="": mode="map"; mapz=2.0; mapo=g.pl.p/16
			elif mode=="map": close()
		KEY_L: if mode=="": mode="letters"; csel=0
		KEY_E: if mode=="": g.pl.throw_hook(g.mouse)
		KEY_F: 
			if mode=="": g.interact(true)
			elif mode=="talk": close()
		KEY_H: if mode=="": quick("heal")
		KEY_J: if mode=="": quick("mana_")
		KEY_B: if mode=="": quick("buff")
		KEY_N: minimap=not minimap
		KEY_F1: if mode=="": note("操作说明",HELP)
		KEY_F11: g.cfg.full=not g.cfg.full; get_window().mode=Window.MODE_FULLSCREEN if g.cfg.full else Window.MODE_WINDOWED
	if k>=KEY_0 and k<=KEY_9 and g.pl.use<=0: g.pl.sel=(k-KEY_1) if k!=KEY_0 else 9
func quick(w:String)->void:
	for i in g.pl.inv.size():
		var s=g.pl.inv[i]
		if s and D.items[s.id].t=="use" and D.items[s.id].has(w) and not (w=="buff" and g.pl.buffs.has(D.items[s.id].buff[0])): g.pl.use_item(i); return
	g.toast({"heal":"身上没有治疗药水了。","mana_":"身上没有魔力药水了。","buff":"没有别的药水可以喝了。"}[w])
func open_inv()->void: mode="inv"; scroll=0; cansT=0; Snd.play("click")
func open_chest(o)->void: mode="chest"; chest=o
func close()->void:
	if cur: var l:int=g.pl.add(cur.id,cur.c,cur.get("pre",0),true); if l>0: g.drop(cur.id,l,g.pl.p,Vector2(g.pl.face*120,-120))
	cur=null; mode=""; chest=null; npc=null; csel=-1; Snd.play("click",-4,.8)
func toast(s:String)->void:
	for q in toasts: if q[0]==s: q[1]=4.0; return
	toasts.append([s,4.2]); if toasts.size()>4: toasts.pop_front()
func picked(id:String,c:int)->void:
	for q in picks: if q[0]==id: q[1]+=c; q[2]=2.6; return
	picks.append([id,c,2.6]); if picks.size()>7: picks.pop_front()
func banner(a:String,b:String,c:Color)->void: ban=[a,b,c,4.6]
func note(a:String,b:String)->void: mode="note"; noted=[a,b]; typ=0; Snd.play("click",0,.7)
func ask(b:String,yes:String,f:Callable)->void: mode="ask"; askd=[b,yes,f]
func intro()->void: mode="intro"; intro_t=0; intro_i=0
func ending()->void: get_tree().create_timer(5.0).timeout.connect(func(): mode="end"; endt=0; Snd.music("title"))
# ================= 画笔 =================
func nine(n:String,r:Rect2,b:=7.0,c:=Color.WHITE)->void:
	var x:=D.t("ui_"+n); if x==null: draw_rect(r,Color(.1,.08,.15,.9)); return
	var w:=float(x.get_width()); var h:=float(x.get_height()); var X:=[0.0,b,w-b,w]; var Y:=[0.0,b,h-b,h]; var DX:=[r.position.x,r.position.x+b,r.end.x-b,r.end.x]; var DY:=[r.position.y,r.position.y+b,r.end.y-b,r.end.y]
	for j in 3: for i in 3: draw_texture_rect_region(x,Rect2(DX[i],DY[j],DX[i+1]-DX[i],DY[j+1]-DY[j]),Rect2(X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j]),c)
func tx(p:Vector2,s:String,c:=TXT,sz:=12,al:=0,w:=-1.0,ol:=0,nos:=false)->void: # p 为左上
	var q:=p+Vector2(0,sz*.92); if ol>0: draw_string_outline(font,q,s,al,w,sz,ol,Color(0,0,0,.75*c.a))
	elif not nos: draw_string(font,q+Vector2(1,1),s,al,w,sz,Color(0,0,0,.5*c.a))
	draw_string(font,q,s,al,w,sz,c)
func para(p:Vector2,s:String,w:float,c:=TXT,sz:=12,lh:=18.0,maxc:=-1)->float:
	var y:=p.y; var n:=0
	for ln in s.split("\n"):
		var a:=""
		for ch in ln:
			if maxc>=0 and n>=maxc: break
			n+=1; if font.get_string_size(a+ch,0,-1,sz).x>w and not ch in "，。、；：？！”’）…": tx(Vector2(p.x,y),a,c,sz); y+=lh; a=""
			a+=ch
		tx(Vector2(p.x,y),a,c,sz); y+=lh
	return y-p.y
func btn(r:Rect2,s:String,on:=true,sz:=12)->bool:
	var h:=r.has_point(m) and on; nine("btnp" if not on else ("btnh" if h else "btn"),r,5); tx(Vector2(r.position.x,r.position.y+(r.size.y-sz)*.5-1+(1 if h and Input.is_mouse_button_pressed(1) else 0)),s,Color(.22,.09,.05) if on else Color(.75,.6,.5),sz,1,r.size.x,0,true)
	if h: capture=true; if clk: clk=false; Snd.play("click"); return true
	return false
func win(sz:Vector2,ti:="",off:=Vector2.ZERO)->Rect2:
	var r:=Rect2(((size-sz)*.5+off).round(),sz); nine("panel",r); if r.grow(4).has_point(m): capture=true
	if ti!="": var w:=font.get_string_size(ti,0,-1,12).x+34; nine("panel",Rect2(r.position.x+r.size.x*.5-w*.5,r.position.y-13,w,24)); tx(Vector2(r.position.x+r.size.x*.5-w*.5,r.position.y-8),ti,GOLD,12,1,w)
	var x:=Rect2(r.end.x-15,r.position.y-9,19,24); if ti!="": draw_texture_rect(D.t("ui_close"),x,false); if x.has_point(m) and clk: clk=false; close()
	return r
func icon(id:String,c:Vector2,s:=26.0,mod:=Color.WHITE)->void: if D.items.has(id): g._icon(self,D.items[id].icon,c,s,mod)
func slot(r:Rect2,s,hot:=false,c:=Color.WHITE)->bool: # 返回是否悬停
	nine("slot",r,4,c)
	if s:
		var it:Dictionary=D.items[s.id]; if it.r>0: draw_rect(r.grow(-3),Color(D.RAR[it.r].r,D.RAR[it.r].g,D.RAR[it.r].b,.13))
		icon(s.id,r.get_center(),r.size.x-6); if s.c>1: tx(Vector2(r.position.x,r.end.y-13),str(s.c),TXT,12,2,r.size.x-3,3)
	if hot: draw_rect(r.grow(-1),GOLD,false,2)
	if r.has_point(m): 
		draw_rect(r.grow(-2),Color(1,1,1,.12))
		if s: tip=s
		return true
	return false
func swap(a:Array,i:int)->void: # 通用格子点击
	var s=a[i]
	if clk:
		clk=false; Snd.play("click",-6)
		if Input.is_key_pressed(KEY_SHIFT) and s: 
			if mode=="chest": _move(a,i); return
			if mode=="shop": _sell(i); return
			quick_equip(i); return
		if cur and s and cur.id==s.id and D.items[s.id].stack>1:
			var k:=mini(D.items[s.id].stack-s.c,cur.c)
			s.c+=k
			cur.c-=k
			if cur.c<=0: cur=null
		else: a[i]=cur; cur=s
	elif rclk:
		rclk=false
		if cur==null and s:
			if s.c>1:
				var h:=int(ceil(s.c/2.0))
				cur={"id":s.id,"c":h,"pre":s.get("pre",0)}
				s.c-=h
				if s.c<=0: a[i]=null
			else: quick_equip(i)
		elif cur and (s==null or (s.id==cur.id and s.c<D.items[s.id].stack)):
			if s==null: a[i]={"id":cur.id,"c":1,"pre":cur.get("pre",0)}
			else: s.c+=1
			cur.c-=1; if cur.c<=0: cur=null
func _move(a:Array,i:int)->void:
	var s=a[i]
	if a==g.pl.inv:
		for q in chest.inv: if q and q.id==s.id and D.items[s.id].stack>1: var k:=mini(D.items[s.id].stack-q.c,s.c); q.c+=k; s.c-=k
		if s.c>0: for j in chest.inv.size(): if chest.inv[j]==null: chest.inv[j]=s; a[i]=null; return
		if s.c<=0: a[i]=null
	else: s.c=g.pl.add(s.id,s.c,s.get("pre",0),true); if s.c<=0: a[i]=null
func quick_equip(i:int)->void:
	var s=g.pl.inv[i]; if s==null: return
	var it:Dictionary=D.items[s.id]; var k:=""
	match it.t:
		"armor": k=it.slot
		"lamp": k="lamp"
		"hook": k="hook"
		"acc":
			for q in ["a0","a1","a2","a3","a4"]: if g.pl.eq[q] and g.pl.eq[q].id==s.id: toast("同样的饰品只能戴一件。"); return
			for q in ["a0","a1","a2","a3","a4"]: if g.pl.eq[q]==null: k=q; break
			if k=="": k="a0"
	if it.t in ["obj","tile","wall"]: g.to_hand(s.id); close(); return
	if k=="": return
	var o=g.pl.eq[k]; g.pl.eq[k]=s; g.pl.inv[i]=o; Snd.play("craft",-12,1.6)
# ================= 主绘制 =================
func _draw()->void:
	size=get_viewport_rect().size; var dt:=minf(get_process_delta_time(),.05); t+=dt; m=get_viewport().get_mouse_position(); block=mode in ["pause","map","note","ask","intro","end","letters","talk","shop","reforge","opts"] or g.state!="play"; capture=block; paused=mode in ["pause","intro","end","opts","map","letters"]; tip=null; capture_kb=false
	if g.state=="title": _title(); _fin(); return
	if g.state=="gen": _gen(); _fin(); return
	if wheel!=0 and mode=="" and g.pl.use<=0: g.pl.sel=posmod(g.pl.sel+wheel,10); wheel=0
	_hud(dt)
	if not mode in ["","inv","chest","shop","reforge"]: tip=null
	match mode:
		"inv": _inv()
		"chest": _chest()
		"talk": _talk(dt)
		"shop": _shop()
		"reforge": _reforge(dt)
		"map": _map()
		"note": _note(dt)
		"ask": _ask()
		"pause": _pause()
		"opts": _opts()
		"letters": _letters()
		"intro": _intro(dt)
		"end": _end(dt)
	if cur: icon(cur.id,m+Vector2(10,10),26); if cur.c>1: tx(m+Vector2(12,16),str(cur.c),TXT,12,0,-1,3)
	if cur and clk and not capture and D.items[cur.id].t in ["tile","wall","obj"]: # 从背包里拿着东西点外面，直接放下
		var it:Dictionary=D.items[cur.id]; var l:int=g.pl.add(cur.id,cur.c,cur.get("pre",0),true); if l>0: g.drop(cur.id,l,g.pl.p)
		cur=null; mode=""; clk=false; g.to_hand(it.id); var tc:=Vector2i(floori(g.mouse.x/16),floori(g.mouse.y/16)); g.pl.use=.25; g.pl.use_max=.25; g.pl.use_it=it; if it.t=="obj" or (Vector2(tc)*16+Vector2(8,8)-g.pl.p).length()<=104: g.place(tc,it,g.pl)
	if cur and clk and not capture: g.drop(cur.id,cur.c,g.pl.p-Vector2(0,10),Vector2(g.pl.face*220,-120),cur.get("pre",0)); g.drops[-1].t=-1.0; cur=null
	if tip and not cur: _tip(tip)
	_fin()
func _fin()->void: clk=false; rclk=false; wheel=0
func bar(r:Rect2,k:float,c:Color,s:="")->void:
	nine("slot",r.grow(2),4); draw_rect(r,Color(.07,.05,.1,.9)); var w:=r.size.x*clampf(k,0,1); draw_rect(Rect2(r.position,Vector2(w,r.size.y)),c); draw_rect(Rect2(r.position,Vector2(w,r.size.y*.35)),c.lightened(.3)); draw_rect(Rect2(r.position+Vector2(0,r.size.y-2),Vector2(w,2)),c.darkened(.35)); if s!="": tx(Vector2(r.position.x,r.position.y+(r.size.y-13)*.5),s,TXT,12,1,r.size.x,3)
func _hud(dt:float)->void:
	var p=g.pl; var S:=size
	if g.hurtfx>0 or p.hp<p.maxhp()*.25: # 受伤时屏幕边缘发红
		var a:float=maxf(g.hurtfx*.35,.18+.08*sin(t*5) if p.hp<p.maxhp()*.25 else 0.0); for i in 10: draw_rect(Rect2(Vector2(i*5,i*5),S-Vector2(i,i)*10),Color(.7,.05,.1,a*(1-i/10.0)*.45),false,5)
	for i in 10: # 快捷栏
		var r:=Rect2(12+i*38,10,36,36)
		if slot(r,p.inv[i],i==p.sel):
			capture=true
			if mode=="":
				if clk: p.sel=i; clk=false
			elif mode in ["inv","chest","shop"]: swap(p.inv,i)
		tx(r.position+Vector2(4,1),str((i+1)%10),DIM,12)
	var h=p.held(); if not h.is_empty() and mode=="": tx(Vector2(14,50),(p.pre()[0] if h.get("stack",0)==1 else "")+h.n,D.RAR[h.r],12,0,-1,3)
	bar(Rect2(S.x-226,14,214,14),p.hp/p.maxhp(),Color(.80,.20,.26),"%d / %d"%[ceili(p.hp),p.maxhp()]); bar(Rect2(S.x-186,34,174,10),p.mp/p.maxmp(),Color(.25,.42,.86),"")
	g._icon(self,"goldcoin",Vector2(S.x-206,39),14); tx(Vector2(S.x-300,33),str(p.coins),GOLD,12,2,84,3)
	var bx:=S.x-14; for k in p.buffs: var n:Dictionary={"speed":["p_speed","疾步"],"iron":["p_iron","铁皮"],"light":["p_light","明目"],"might":["p_might","勇力"],"fed":["food","饱足"],"blessing":["lantern","塔佑"],"burn":["flame1","灼烧"],"poison":["flame3","中毒"],"chill":["flame2","寒冷"]}; bx-=26; g._icon(self,n[k][0],Vector2(bx+12,62),20); tx(Vector2(bx,72),("%d分"%(p.buffs[k]/60) if p.buffs[k]>=60 else "%d"%p.buffs[k]),DIM,12,1,24,3)
	if minimap and mode!="map": _mini(dt)
	if tut()=="": _goal()
	_tut(dt); _dock()
	for i in toasts.size(): var q:Array=toasts[toasts.size()-1-i]; q[1]-=dt; var a:=minf(1,q[1]*2); tx(Vector2(0,S.y-86-i*20),q[0],Color(TXT.r,TXT.g,TXT.b,a),12,1,S.x,4)
	toasts=toasts.filter(func(q): return q[1]>0)
	for i in picks.size(): var q:Array=picks[i]; q[2]-=dt; var a:=minf(1,q[2]*2); var y:=S.y-30-(picks.size()-1-i)*20; var nm:String="钱币" if q[0]=="coin" else D.items[q[0]].n; g._icon(self,"goldcoin" if q[0]=="coin" else D.items[q[0]].icon,Vector2(22,y+7),16,Color(1,1,1,a)); tx(Vector2(36,y),"%s  %d"%[nm,q[1]],Color(TXT.r,TXT.g,TXT.b,a),12,0,-1,3)
	picks=picks.filter(func(q): return q[2]>0)
	if g.bosses.size()>0: # 头目血条
		var b=g.bosses[0]; var w:=460.0; var r:=Rect2(S.x*.5-w*.5,S.y-44,w,16); tx(Vector2(0,S.y-66),b.d.n,GOLD,12,1,S.x,4); bar(r,b.hp/b.mhp,Color(.62,.16,.30) if b.shield<=0 else Color(.4,.3,.6)); for k in [.6,.28]: draw_rect(Rect2(r.position.x+w*k,r.position.y,1,16),Color(0,0,0,.6))
		tx(Vector2(r.position.x,r.position.y+1),"%d"%ceili(b.hp),TXT,12,1,w,3)
	if ban.size()>0:
		ban[3]-=dt; var a:float=clampf(minf(ban[3],(4.6-ban[3])*2.5),0,1); var c:Color=ban[2]; c.a=a; var y:=S.y*.23; draw_rect(Rect2(S.x*.5-150*a,y+31,300*a,1),Color(c.r,c.g,c.b,a*.6)); tx(Vector2(0,y),ban[0],c,24,1,S.x,6); tx(Vector2(0,y+40),ban[1],Color(TXT.r,TXT.g,TXT.b,a),12,1,S.x,4); if ban[3]<=0: ban=[]
	if saved>0: saved-=dt; tx(Vector2(0,S.y-50),"进度已保存",Color(DIM.r,DIM.g,DIM.b,minf(1,saved)),12,2,S.x-12,3)
	if p.dead>0: draw_rect(Rect2(Vector2.ZERO,S),Color(.03,.01,.05,clampf((4-p.dead)*.5,0,.72))); tx(Vector2(0,S.y*.42),death,Color(1,.75,.7),24,1,S.x,4); tx(Vector2(0,S.y*.42+40),"灯还亮着，你会在火边醒来。",DIM,12,1,S.x)
	if mode=="": # 悬停提示
		var n:Dictionary=g.hover_npc(); var s:=""; if not n.is_empty(): s=D.NPCS[n.k].n+"    右键交谈"
		else:
			var o:Dictionary=g.hover_obj()
			if not o.is_empty():
				var d:Dictionary=D.objs.get(o.k,{})
				if d.get("chest",false): s=d.n+"    右键打开"
				elif d.get("door",false): s="右键开关门"
				elif d.has("st"): s=d.n+"    右键制作"
				elif d.get("bed",false): s=d.n+"    右键休息"
				elif o.k=="tower": s="长明塔    右键点亮"
				elif o.k=="altar": s="祭坛    右键触碰"
				elif o.has("text"): s=d.n+"    右键查看"
				elif d.has("pick"): s=d.n
		var hl:Dictionary=p.held()
		if s=="" and hl.get("t","")=="obj": var ft:Array=g.fit(Vector2i(floori(g.mouse.x/16),floori(g.mouse.y/16)),hl); s="左键放下"+hl.n if ft[1] else ft[2]; if not capture: tx(m+Vector2(16,14),s,Color(.7,1,.7) if ft[1] else Color(1,.6,.55),12,0,-1,4)
		elif s!="": tx(m+Vector2(16,14),s,GOLD,12,0,-1,4)
func _mini(dt:float)->void:
	mapt-=dt; var c:Vector2=g.pl.p/16; var W_:=150; var H_:=96
	if mapt<=0 or maptex==null:
		mapt=.3; var im:Image=g.world.mapimg.get_region(Rect2i(clampi(int(c.x)-W_/2,0,World.W-W_),clampi(int(c.y)-H_/2,0,World.H-H_),W_,H_)); maptex=ImageTexture.create_from_image(im); mapo=Vector2(clampi(int(c.x)-W_/2,0,World.W-W_),clampi(int(c.y)-H_/2,0,World.H-H_)) if mode!="map" else mapo
		set_meta("mo",Vector2(clampi(int(c.x)-W_/2,0,World.W-W_),clampi(int(c.y)-H_/2,0,World.H-H_)))
	var r:=Rect2(size.x-164,92,150,96); nine("panel",r.grow(6)); draw_rect(r,Color(.05,.04,.08)); draw_texture_rect(maptex,r,false); var q:Vector2=r.position+c-get_meta("mo"); draw_rect(Rect2(q-Vector2(1,2),Vector2(3,4)),GOLD)
	for n in g.npcs: var z:Vector2=r.position+n.p/16-get_meta("mo"); if r.has_point(z): draw_rect(Rect2(z-Vector2(1,1),Vector2(2,3)),Color(.5,1,.6))
	var hr:=int(g.time*24); var mn:=int(fmod(g.time*24,1)*6)*10; tx(Vector2(r.position.x,r.end.y+8),"第%d天  %02d:%02d"%[g.day,hr,mn],DIM if not g.night_event else Color(1,.5,.5),12,1,150,3)
# ================= 新手引导 =================
# [文字，按键写在方括号里], 完成条件
const TUT := ["move","wood","bench","put","near","torch","stone","furnace","door","elder"]
func tut()->String: var i:int=g.flags.get("tut",0); return TUT[i] if i<TUT.size() else ""
func _held_is(o:String)->bool: return g.pl.held().get("obj","")==o
func _slotkey(id:String)->String:
	for i in 10: if g.pl.inv[i] and g.pl.inv[i].id==id: return str((i+1)%10)
	return ""
func _bar_or(id:String,a:String,b:String)->String: var k:=_slotkey(id); return b if k=="" else a%k
func _tut_text()->String:
	var p=g.pl
	match tut():
		"move": return "按 [A] [D] 走动，按 [空格] 跳跃"
		"wood":
			var h:Dictionary=p.held(); var pr:="（木材 %d / 10）"%mini(10,p.count("wood"))
			return ("对着树干按住 [左键] 砍树，走近就能捡起木材"+pr) if h.has("axe") else _bar_or("axe_wood","先按 [%s] 拿起斧头"+pr.replace("%","%%"),"先把斧头拿在手上"+pr)
		"bench":
			if mode=="inv": return "在下面的“制作”里找到闪光的工作台，点一下 [左键]"
			return "木材够了，按 [Tab] 打开背包，做一座工作台"
		"put":
			if _held_is("workbench"): return "把鼠标移到附近的地面上，看见绿影就点 [左键] 放下"
			return _bar_or("o_workbench","按 [%s] 把工作台拿在手上","工作台在背包里，按 [Tab] 打开背包，把它拿起来点到地面上")
		"near": return "站到工作台旁边，对它点 [右键]，能做的东西会变多"
		"torch":
			if _held_is("torch"): return "在地面或洞壁上点 [左键] 插一支火把，亮处不容易冒出怪物"
			return _bar_or("o_torch","按 [%s] 拿出火把","火把用完了，按 [Tab] 用木材和凝胶再做几支")
		"stone":
			var pr2:="（石头 %d / 20）"%mini(20,p.count("stone")); if p.held().has("pick"): return "对着地面按住 [左键] 往下挖，深一点就是石头"+pr2
			for i in 10: if p.inv[i] and D.items[p.inv[i].id].has("pick"): return "按 [%d] 拿起镐"%((i+1)%10)+pr2
			return "把镐放进快捷栏，拿在手上"+pr2
		"furnace":
			if _held_is("furnace"): return "挑一块空地，点 [左键] 放下熔炉"
			if _slotkey("o_furnace")!="": return "按 [%s] 把熔炉拿在手上"%_slotkey("o_furnace")
			if mode=="inv" and stations().has("workbench"): return "点闪光的熔炉，需要石头、木材和三支火把"
			return "回到工作台旁边，点 [右键] 做一座熔炉"
		"door": return "走到小屋门口，门会自己打开，身后关好以后怪物进不来"
		"elder": return "不知道往哪里去的时候，对老守灯人点 [右键] 问一问"
	return ""
func _tut_done()->bool:
	var p=g.pl; var s:Dictionary=g.stats
	match tut():
		"move": return s.get("walked",0.0)>150 and s.has("jumped")
		"wood": return p.count("wood")>=10 or p.count("o_workbench")>0 or s.has("p_workbench")
		"bench": return p.count("o_workbench")>0 or s.has("p_workbench")
		"put": return s.has("p_workbench")
		"near": return mode=="inv" and stations().has("workbench")
		"torch": return s.has("p_torch")
		"stone": return p.count("stone")>=20 or s.has("p_furnace")
		"furnace": return s.has("p_furnace")
		"door": return g.safe.has(Vector2i(floori(p.p.x/16),floori(p.p.y/16)))
		"elder": return s.has("talk")
	return false
var tutt := 0.0; var tutp := 0.0
func _tut(dt:float)->void:
	if tut()=="" or not mode in ["","inv","chest"]: return
	if tutp>0: 
		tutp-=dt
		if tutp<=0: g.flags["tut"]=g.flags.get("tut",0)+1; if tut()=="": toast("剩下的路，你已经知道怎么走了。")
	elif _tut_done(): tutp=.9; Snd.play("chime",-5)
	if tut()=="": return
	var s:=_tut_text(); var L:=_rich(s,346.0); var h:=L.size()*20+12.0; var r:=Rect2(410,54,366,h); nine("panel",r); if r.has_point(m): capture=true
	for i in L.size(): for q in L[i]:
		var a:Vector2=r.position+Vector2(10+q[1],7+i*20)
		if q[2]: draw_rect(Rect2(a-Vector2(1,0),Vector2(q[3]-2,17)),Color(.95,.86,.62)); draw_rect(Rect2(a+Vector2(-1,14),Vector2(q[3]-2,3)),Color(.62,.45,.25)); tx(a,q[0],Color(.2,.1,.05),12,1,q[3]-4,0,true)
		else: tx(a,q[0],Color(.6,1,.6) if tutp>0 else TXT)
	tx(r.position+Vector2(0,h+2),"%d / %d"%[g.flags.get("tut",0)+1,TUT.size()],DIM,12,0,-1,3); var sk:=Rect2(r.end.x-58,h+56,58,16); tx(sk.position,"跳过引导",GOLD if sk.has_point(m) else DIM,12,2,58,3)
	if sk.has_point(m): capture=true; if clk: clk=false; g.flags["tut"]=99; Snd.play("click")
	# 世界里的指示箭头
	if mode!="": return
	tutt-=dt; if tutt<=0: tutt=.5; tutw=_tut_target()
	if tutw!=Vector2.INF:
		var c:Vector2=tutw-g.cam; var e:=c.clamp(Vector2(30,150),size-Vector2(30,60)); var b:=sin(t*5)*3
		if e==c: draw_colored_polygon(PackedVector2Array([c+Vector2(-7,-14+b),c+Vector2(7,-14+b),c+Vector2(0,-4+b)]),Color(1,.85,.45,.95))
		else: var an:=(c-e).angle(); draw_set_transform(e,an,Vector2.ONE); draw_colored_polygon(PackedVector2Array([Vector2(9+b,0),Vector2(-5+b,-7),Vector2(-5+b,7)]),Color(1,.85,.45,.9)); draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
var tutw := Vector2.INF
func _tut_target()->Vector2:
	var p:Vector2=g.pl.p; var out:=Vector2.INF; var bd:=1e9
	match tut():
		"wood","near":
			var k:="tree" if tut()=="wood" else "workbench"
			for o in g.world.objs.values(): if o.k==k and absf(o.x*16-p.x)<1400 and absf(o.y*16-p.y)<500: var q:=Vector2((o.x+o.w*.5)*16,(o.y+o.h-(3 if k=="tree" else 1))*16.0); if q.distance_to(p)<bd: bd=q.distance_to(p); out=q
		"door": out=Vector2(g.world.sites.home)*16-Vector2(0,60)
		"elder": for n in g.npcs: if n.k=="elder": out=n.p-Vector2(0,24)
	return out
func _rich(s:String,w:float)->Array: # 把 [按键] 排成键帽，自动换行；每段 [文字, x, 是否键帽, 宽]
	var L:=[[]]; var x:=0.0; var i:=0
	while i<s.length():
		var kc:=s[i]=="["; var a:=s[i]
		if kc: var e:=s.find("]",i); a=s.substr(i+1,e-i-1); i=e
		i+=1; if a==" " and not kc: x+=3; continue
		var ww:=font.get_string_size(a,0,-1,12).x+(12 if kc else 0)
		if x+ww>w and not a in ["，","。","、","）"]: L.append([]); x=0
		if not kc and L[-1].size()>0 and not L[-1][-1][2] and absf(L[-1][-1][1]+L[-1][-1][3]-x)<.5: L[-1][-1][0]+=a; L[-1][-1][3]+=ww
		else: L[-1].append([a,x+(2 if kc else 0),kc,ww])
		x+=ww+(3 if kc else 0)
	return L
# 屏幕下方的常用按钮，点或按键都行
func _dock()->void:
	if mode!="" or g.pl.dead>0: return
	var B:=[["背包","Tab",open_inv],["地图","M",func(): mode="map"; mapz=2.0; mapo=g.pl.p/16],["手记","L",func(): mode="letters"; csel=0],["操作","F1",func(): note("操作说明",HELP)]]
	var x:=size.x-12-B.size()*76
	for q in B:
		var r:=Rect2(x,size.y-28,72,20); var h:=r.has_point(m); draw_rect(r,Color(.05,.03,.09,.75 if h else .5)); draw_rect(r,GOLD if h else Color(.5,.42,.4,.6),false,1); tx(r.position+Vector2(7,3),q[0],GOLD if h else TXT); tx(r.position+Vector2(36,3),q[1],DIM,12,2,30); x+=76
		if h: capture=true; if clk: clk=false; Snd.play("click"); q[2].call(); return
# ================= 目标 =================
const GOALS := [
 ["砍几棵树，按 Tab 打开背包，做一座工作台放下","tree"],["往地下挖，石头里泛橙红色的就是铜矿，先带六块回来","copper"],["站在熔炉旁边打开背包，把铜矿石炼成铜锭","bar"],["用铜锭做一把好镐，去更深处找铁，再打一座铁砧","anvil"],["地表的林子里有一座长满青苔的石坛，去唤醒它守着的东西","b0"],["把苔火带回长明塔","e0"],["雪原底下有一座古墓。备好铁制的武器和护甲再下去","b1"],["把霜火带回长明塔","e1"],["旧矿道再往下，是会发光的荧菌林，菌火就在那里","b2"],["把菌火带回长明塔","e2"],["穿过菌林，继续向下，到晶窟去","b3"],["把晶火带回长明塔","e3"],["最底下是熔心层。最后一枚火种沉在熔岩里","b4"],["把熔火带回长明塔","e4"],["采集曜日石，做一盏熄灭的灯，夜里在塔下等它来","b5"],["长夜结束了。你可以继续生活，也可以向守灯人提起“更长的夜”","x"]]
func goal_check()->void:
	while g.goal<GOALS.size()-1:
		var k:String=GOALS[g.goal][1]; var ok:=false
		match k:
			"tree": ok=g.stats.has("p_workbench")
			"copper": ok=g.pl.count("copper")>=6 or g.pl.count("copperbar")>0 or g.goal<3 and g.pl.count("iron")>0
			"bar": ok=g.pl.count("copperbar")>0 or g.pl.count("ironbar")>0 or g.pl.count("pick_copper")>0
			"anvil": ok=g.stats.has("p_anvil") or g.boss_kills.has("king")
			_:
				if k[0]=="b": ok=g.boss_kills.get(D.BORDER[int(k[1])],0)>0
				elif k[0]=="e": ok=g.embers[int(k[1])]
		if not ok: return
		g.goal+=1; Snd.play("chime",-4)
func _goal()->void:
	if mode in ["map","intro","end","inv","reforge","shop"]: return
	var s:String=GOALS[g.goal][0]; var y:=226.0; var w:=164.0; if not minimap: y=92.0
	var ln:=ceili(font.get_string_size(s,0,-1,12).x/w); draw_rect(Rect2(size.x-w-18,y-4,w+10,ln*17+8),Color(.05,.03,.09,.45)); draw_rect(Rect2(size.x-w-18,y-4,2,ln*17+8),GOLD); para(Vector2(size.x-w-10,y),s,w,TXT,12,17)
	var k:String=GOALS[g.goal][1]
	if k[0]=="b" and k.length()==2 and mode=="":
		var tg:Vector2=Vector2(g.world.sites[D.BORDER[int(k[1])]]); var dv:Vector2=tg-g.pl.p/16; if dv.length()>34: var a:=dv.angle(); var c:=size*.5+Vector2.from_angle(a)*Vector2(size.x*.40,size.y*.36); draw_set_transform(c,a,Vector2.ONE); draw_colored_polygon(PackedVector2Array([Vector2(9,0),Vector2(-5,-6),Vector2(-2,0),Vector2(-5,6)]),Color(1,.8,.45,.45+.25*sin(t*3))); draw_set_transform(Vector2.ZERO,0,Vector2.ONE); tx(c+Vector2(-40,10),"约%d步"%(int(dv.length()/10)*10),Color(1,.85,.6,.6),12,1,80,3)
# ================= 背包与制作 =================
func stations()->Dictionary:
	var o:={"":true}; for b in g.world.near_obj(g.pl.p,8): var d:Dictionary=D.objs.get(b.k,{}); if d.has("st"): o[d.st]=true
	return o
func near_chests()->Array: return g.world.near_obj(g.pl.p,10).filter(func(o): return o.has("inv") and not o.get("wild",false) and o.inv.size()>0)
func cnt(id:String)->int:
	var n:int=g.pl.count(id); for o in near_chests(): for s in o.inv: if s is Dictionary and s.id==id: n+=s.c
	return n
func _want()->String: return {"bench":"o_workbench","furnace":"o_furnace"}.get(tut(),"")
func _recipes()->void:
	cansT-=get_process_delta_time(); if cansT>0: return
	cansT=.35; var st:=stations(); var have:={}; cans=[]; for s in g.pl.inv: if s: have[s.id]=have.get(s.id,0)+s.c
	for o in near_chests(): for s in o.inv: if s is Dictionary: have[s.id]=have.get(s.id,0)+s.c
	for r in D.recipes:
		var ok:bool=st.has(r.st); var part:=0
		for n in r.need:
			if have.get(n[0],0)<n[1]: ok=false
			if have.get(n[0],0)>0: part+=1
		if ok: cans.append([r,true])
		elif allrec or r.o==_want() or (st.has(r.st) and part>0 and part>=r.need.size()-1): cans.append([r,false])
	var wn:=_want(); cans.sort_custom(func(a,b): return a[0].o==wn if (a[0].o==wn)!=(b[0].o==wn) else int(a[1])>int(b[1]) if a[1]!=b[1] else D.recipes.find(a[0])<D.recipes.find(b[0]))
const STN := {"":"徒手","workbench":"工作台","furnace":"熔炉","anvil":"铁砧","alchemy":"调药台","cook":"炖锅"}
func craft(r:Dictionary)->bool:
	for n in r.need: if cnt(n[0])<n[1]: return false
	if not stations().has(r.st): return false
	for n in r.need:
		var c:int=n[1]; var k:=mini(g.pl.count(n[0]),c); g.pl.take(n[0],k); c-=k
		for o in near_chests(): for i in o.inv.size(): var s=o.inv[i]; if c>0 and s and s.id==n[0]: var q:=mini(s.c,c); s.c-=q; c-=q; if s.c<=0: o.inv[i]=null
	var pr:=0; if D.items[r.o].t=="weapon" and randf()<.45: pr=randi_range(1,9)
	if D.items[r.o].stack==1: g.pl.add(r.o,1,pr,true)
	else: var l:int=g.pl.add(r.o,r.c,0,true); if l>0: g.drop(r.o,l,g.pl.p)
	Snd.play("craft" if r.st in ["anvil","furnace"] else ("potion" if r.st=="alchemy" else "place"),-3); g.stats["craft"]=g.stats.get("craft",0)+1; cansT=0; return true
func _bag(o:Vector2)->void:
	for i in range(10,50): var r:=Rect2(o+Vector2((i%10)*38,(i/10-1)*38),Vector2(36,36)); if slot(r,g.pl.inv[i]): capture=true; swap(g.pl.inv,i)
func _inv()->void:
	var o:=Vector2(12,56); var r0:=Rect2(o-Vector2(6,4),Vector2(392,166)); nine("panel",r0); if r0.has_point(m): capture=true
	_bag(o+Vector2(1,4))
	if btn(Rect2(o.x,o.y+168,64,20),"整理"): _sort()
	if btn(Rect2(o.x+70,o.y+168,64,20),"手记"): mode="letters"; csel=0
	var tr:=Rect2(o.x+140,o.y+168,64,20); if btn(tr,"丢弃",cur!=null): g.drop(cur.id,cur.c,g.pl.p,Vector2(g.pl.face*220,-120),cur.get("pre",0)); g.drops[-1].t=-1; cur=null
	# 装备
	var e:=Vector2(size.x-172,206); nine("panel",Rect2(e-Vector2(12,10),Vector2(176,238))); if Rect2(e-Vector2(12,10),Vector2(176,238)).has_point(m): capture=true
	var L:=[["head","头"],["body","身"],["legs","腿"],["lamp","灯"],["hook","钩"]]
	for i in 5: _eqslot(Rect2(e+Vector2(0,i*38),Vector2(36,36)),L[i][0],L[i][1])
	for i in 5: _eqslot(Rect2(e+Vector2(116,i*38),Vector2(36,36)),"a%d"%i,"饰")
	var pc:=e+Vector2(76,60); draw_rect(Rect2(pc-Vector2(34,56),Vector2(68,84)),Color(0,0,0,.25)); var A:Array=D.meta.p_cloth_body.anims.idle; var fr:=int(t*6)%6
	for l in ["legs","body","head"]: var nm:String="p_base_head" if l=="head" and g.pl.eq.head==null else "p_%s_%s"%[g.pl.look(l),l]; draw_texture_rect_region(D.t(nm),Rect2(pc-Vector2(48,68),Vector2(96,96)),Rect2(fr*64,A[0]*64,64,64))
	var s:Dictionary=g.pl.st; tx(pc+Vector2(-36,36),"防御 %d"%s.def,TXT,12,1,72); tx(pc+Vector2(-36,54),"暴击 %d%%"%s.crit,DIM,12,1,72); tx(pc+Vector2(-36,72),"移速 +%d%%"%(s.speed*100),DIM,12,1,72)
	if s.set!="" : para(pc+Vector2(-76,136),D.items[s.set+"_head"].setdesc,152,Color(.6,.95,.7),12,15)
	# 制作
	_recipes(); var c:=Vector2(12,254); var ch:=size.y-c.y-14; var rows:=int((ch-34)/38); nine("panel",Rect2(c-Vector2(6,2),Vector2(392,ch))); if Rect2(c,Vector2(392,ch)).has_point(m): capture=true; scroll=clampi(scroll+wheel,0,maxi(0,ceili(cans.size()/10.0)-rows)); wheel=0
	var ss:=stations().keys().map(func(x): return STN[x]); tx(c+Vector2(4,6),"制作    "+"、".join(ss),GOLD); if btn(Rect2(c.x+306,c.y+3,76,18),"显示全部" if not allrec else "只看可做",true): allrec=not allrec; cansT=0; scroll=0
	if cans.is_empty(): tx(c+Vector2(0,ch*.42),"身上还没有材料。先去砍几棵树，能做的东西会出现在这里。",DIM,12,1,380)
	for i in rows*10:
		var j:=i+scroll*10; if j>=cans.size(): break
		var q:Array=cans[j]; var rr:=Rect2(c+Vector2(1+(i%10)*38,26+(i/10)*38),Vector2(36,36))
		if slot(rr,{"id":q[0].o,"c":q[0].c},false,Color.WHITE if q[1] else Color(.5,.5,.55)):
			tip={"id":q[0].o,"c":q[0].c,"rec":q[0]}
			if clk:
				clk=false
				if q[1]:
					var did:=false; for z in (5 if Input.is_key_pressed(KEY_SHIFT) else 1): did=craft(q[0]) or did
					var oi:Dictionary=D.items[q[0].o]
					if did and oi.t=="obj" and D.objs[oi.obj].has("st") and cur==null: g.to_hand(q[0].o); close(); g.pl.use=.3; g.pl.use_max=.3; g.pl.use_it=oi; toast("%s拿在手里了，移动鼠标挑好位置，点左键放下。"%oi.n); return
				else: Snd.play("click",-4,.6)
		if not q[1]: draw_rect(rr.grow(-2),Color(.05,.03,.08,.5))
		if q[0].o==_want(): draw_rect(rr.grow(1+sin(t*6)),Color(1,.85,.4,.7+.3*sin(t*6)),false,2)
func _eqslot(r:Rect2,k:String,l:String)->void:
	if g.pl.eq[k]==null: nine("slot",r,4); tx(r.position+Vector2(0,11),l,Color(.45,.4,.5),12,1,36)
	if slot(r,g.pl.eq[k]) or r.has_point(m):
		capture=true
		if clk or rclk:
			clk=false; rclk=false; var it=D.items[cur.id] if cur else null; var ok:=cur==null
			if cur: ok=(it.t=="armor" and it.slot==k) or (it.t=="lamp" and k=="lamp") or (it.t=="hook" and k=="hook") or (it.t=="acc" and k[0]=="a")
			if ok and cur and k[0]=="a": for q in ["a0","a1","a2","a3","a4"]: if q!=k and g.pl.eq[q] and g.pl.eq[q].id==cur.id: ok=false; toast("同样的饰品只能戴一件。")
			if ok: var x=g.pl.eq[k]; g.pl.eq[k]=cur; cur=x; Snd.play("craft",-12,1.6)
func _sort()->void:
	var a:Array=g.pl.inv.slice(10); var ids:={}; var one:=[]
	for s in a:
		if s==null: continue
		if D.items[s.id].stack==1: one.append(s)
		else: ids[s.id]=ids.get(s.id,0)+s.c
	var out:=[]; for k in ids: var n:int=ids[k]; while n>0: var q:=mini(n,D.items[k].stack); out.append({"id":k,"c":q,"pre":0}); n-=q
	out=one+out; var ty:=["tool","weapon","throw","ammo","use","summon","key","armor","acc","lamp","hook","tile","wall","obj","mat","letter"]
	out.sort_custom(func(x,y): var i:=ty.find(D.items[x.id].t); var j:=ty.find(D.items[y.id].t); return i<j if i!=j else (D.items[x.id].r>D.items[y.id].r if D.items[x.id].r!=D.items[y.id].r else x.id<y.id))
	for i in 40: g.pl.inv[10+i]=out[i] if i<out.size() else null
func _tip(s:Dictionary)->void:
	var it:Dictionary=D.items[s.id]; var L:=[]; var pr:Array=D.PREFIX[s.get("pre",0)]; L.append([pr[0]+it.n,D.RAR[it.r]])
	if it.has("dmg") and it.t!="ammo":
		var c:String={"melee":"近战","ranged":"远程","magic":"魔法"}.get(it.get("cls",""),""); L.append(["%d 点%s伤害"%[it.dmg*pr[1]*(g.pl.dmgmul(it.get("cls","")) if g.pl.st.has("alldmg") else 1),c],TXT]); var u:float=it.get("ut",.4)/pr[2]; L.append([["攻速极快","攻速很快","攻速中等","攻速缓慢"][clampi(int((u-.2)/.12),0,3)]+"，暴击率 %d%%"%(g.pl.st.crit+pr[3]),DIM])
	if it.t=="ammo": L.append(["箭伤 +%d"%it.dmg,TXT])
	if it.has("mana"): L.append(["每次消耗 %d 点魔力"%it.mana,Color(.6,.75,1)])
	if it.has("pick"): L.append(["镐力 %d"%it.pick,TXT])
	if it.has("axe"): L.append(["斧力 %d"%it.axe,TXT])
	if it.has("def"): L.append(["防御 %d"%it.def,TXT]); L.append(["整套："+it.setdesc,Color(.6,.95,.7)])
	if it.has("heal"): L.append(["恢复 %d 点生命"%it.heal,TXT])
	if it.has("mana_"): L.append(["恢复 %d 点魔力"%it.mana_,TXT])
	if it.desc!="": for q in it.desc.split("\n"): L.append([q,Color(.85,.78,.65)])
	if it.t in ["tile","obj","wall"]: L.append(["拿在手上，对准位置点左键放置",DIM])
	if s.has("rec"):
		L.append(["需要"+STN[s.rec.st] if s.rec.st!="" else "徒手就能做",GOLD if stations().has(s.rec.st) else Color(1,.5,.45)]); for n in s.rec.need: var h:=cnt(n[0]); L.append(["  %s  %d / %d"%[D.items[n[0]].n,h,n[1]],TXT if h>=n[1] else Color(1,.5,.45)])
	elif mode=="shop" and s.has("price"): L.append(["售价 %d"%s.price,GOLD])
	elif mode=="shop": L.append(["按住 Shift 点击卖出，可得 %d"%price(s,true),GOLD])
	var w:=0.0; for q in L: w=maxf(w,font.get_string_size(q[0],0,-1,12).x)
	w=minf(w,300)+20; var h:=L.size()*17+14.0; var p:=m+Vector2(18,12); p.x=minf(p.x,size.x-w-6); p.y=minf(p.y,size.y-h-6); nine("panel",Rect2(p,Vector2(w,h))); for i in L.size(): tx(p+Vector2(10,7+i*17),L[i][0],L[i][1])
func _chest()->void:
	if g.pl.p.distance_to(Vector2((chest.x+1)*16,chest.y*16))>170: close(); return
	var o:=Vector2(12,56); nine("panel",Rect2(o-Vector2(6,4),Vector2(392,166))); if Rect2(o,Vector2(392,166)).has_point(m): capture=true
	_bag(o+Vector2(1,4)); var c:=Vector2(12,250); nine("panel",Rect2(c-Vector2(6,6),Vector2(392,126))); if Rect2(c-Vector2(6,6),Vector2(392,126)).has_point(m): capture=true
	for i in 30: var r:=Rect2(c+Vector2(1+(i%10)*38,1+(i/10)*38),Vector2(36,36)); if slot(r,chest.inv[i]): swap(chest.inv,i)
	if btn(Rect2(c.x,c.y+124,84,20),"全部取出"): for i in 30: if chest.inv[i]: _move(chest.inv,i)
	if btn(Rect2(c.x+90,c.y+124,84,20),"存入同类"):
		for i in range(10,50): var s=g.pl.inv[i]; if s and chest.inv.any(func(q): return q and q.id==s.id): _move(g.pl.inv,i)
	tx(Vector2(c.x+186,c.y+128),"按住 Shift 点击可以快速移动",DIM)
# ================= 居民 =================
const TALK := {
 "elder":["塔高十九丈，我年轻时一口气能跑上去。现在要歇三回，每回都忘了自己上来做什么。","夜里若听见有人叫你的名字，先别答应。看看脚下有没有影子。","你提的那盏灯，灯芯换过七次，灯罩是我母亲补的。别嫌它旧。","从前每家窗台上都摆一盏灯，从山顶望下去，像另一片天。","下雪那年我送走了最后一批人。他们问我为什么不走，我说总得有人把门关好。"],
 "trader":["我走过很多地方，天黑得都差不多，只有这里的黑里头有一点亮。","这把伞是去年收来的，主人说再也用不上了。那地方已经一年没下过雨。","生意不好做啊。路上能遇见的人，十个里有七个是骨头。","你要是路过沙丘，替我看看有没有一顶蓝帐篷。那是我的。"],
 "smith":["铁这东西老实，你敲它几下，它就记得几下。","我爹打过一把剑，挂在墙上三十年没出过鞘。后来有一天它自己不见了。","别心疼材料，心疼你自己。盔甲坏了我能补。","炉火一旺，我就觉得天快亮了。骗骗自己也好。"],
 "healer":["伤口要用温水洗，心事要趁天亮说。","荧菌泡的水有点苦，喝完会梦见小时候住过的屋子。","你又瘦了。去煮点东西吃，锅就在那边。","我师父说过，药只治一半，另一半要靠想活下去。"],
 "miner":["听见石头唱歌的时候就该往回走了，我那几个弟兄没听进去。","铜在浅处，铁要深一点。看见发紫的石壁，说明你已经走得很远了。","我习惯了黑，反倒是阳光让我有点睁不开眼。","炸药别省着用，也别在自己脚底下用。"],
 "guard":["我巡夜的时候不点灯。它们看得见灯，我看得见它们。","昨晚有个影子在塔下站了很久，天亮前自己走了，没有进来。","守墓的那位，是我从前的上司。他答应过替我站第二班岗。","等天真的亮了，我想睡上整整一个月。"]}
func talk(n)->void: g.stats["talk"]=true; npc=n; mode="talk"; typ=0; var a:Array=TALK[n.k]; line=a[randi()%a.size()]; Snd.play("click",0,.8)
	
func hint()->String:
	var k:String=GOALS[g.goal][1]; var fl:bool=g.world.sites.flip; var W_:="东" if fl else "西"; var E_:="西" if fl else "东"
	return {"tree":"先去砍些木头。手里有了木板，心里就不慌了。打开背包，就能做工作台。","copper":"铜矿不难找，顺着山洞往下走，石头上泛橙红的就是。带够火把。","bar":"石头凑够二十块，就能砌一座熔炉。烧炼的时候离火近一些。","anvil":"铁比铜埋得深，颜色发白。五块铁锭可以打一座铁砧，往后要紧的东西都离不开它。","b0":"从塔往%s走，林子里有一座长满青苔的石坛。那底下的东西吞过一枚火种，所以才会长得那么大。去之前先穿上铁甲，在石坛附近搭几层木平台，躲闪起来方便。"%W_,"b1":"%s边雪原的地下，有一座给守灯人修的墓。守墓的人还在那里，他不认得活人了。他举起斧子的时候，不要站在他面前。"%W_,"b2":"%s面，旧矿道再往下，墙壁会自己发光。菌丝缠住了第三枚火种，长成了一位母亲的样子。它低头蓄力时，你就跳起来。"%E_,"b3":"%s面的晶窟里坐着一尊石像。它抱住自己的时候，刀剑都伤不了它，等它松开手再说。"%W_,"b4":"最底下全是火。那条虫子原本只有手指那么长，它把火种咽下去以后，就再也没有停止生长。打它的头，身子太硬。","b5":"五枚火种都在了，那么它也该来了。它把光吃掉的时候，不要慌，去把散落的光捡回来。它怕的就是这个。","x":"天亮了，孩子。我这辈子还能看见这个，已经没有什么可求的了。"}.get(k,"把火种放回塔里吧，它认得回家的路。")
func _talk(dt:float)->void:
	if npc==null or g.pl.p.distance_to(npc.p)>190: close(); return
	typ+=dt*34; var nm:Dictionary=D.NPCS[npc.k]; var w:=560.0; var r:=Rect2((size.x-w)*.5,size.y-196,w,140); nine("panel",r); capture=true
	var nw:=font.get_string_size(nm.n,0,-1,12).x+34; nine("panel",Rect2(r.position+Vector2(100,-13),Vector2(nw,24))); tx(r.position+Vector2(100,-8),nm.n,GOLD,12,1,nw)
	draw_rect(Rect2(r.position+Vector2(12,14),Vector2(78,92)),Color(0,0,0,.3)); var a:Array=D.meta[nm.s].anims.talk; draw_texture_rect_region(D.t(nm.s),Rect2(r.position+Vector2(-13,-14),Vector2(128,128)),Rect2(int(t*6)%int(a[1])*64,a[0]*64,64,64))
	para(r.position+Vector2(104,20),line,w-124,TXT,12,19,int(typ))
	var x:=r.position.x+104; var y:=r.end.y-30; var B:=[["闲聊",_chat]]
	match npc.k:
		"elder":
			B.append(["接下来去哪里",func(): line=hint(); typ=0])
			if g.won: B.append(["请求更长的夜",_ng])
		"smith": B.append(["买卖",_toshop]); B.append(["重铸武器",func(): mode="reforge"])
		"healer": B.append(["买卖",_toshop]); B.append(["治疗（%d）"%_healc(),_heal])
		_: B.append(["买卖",_toshop])
	B.append(["告辞",close])
	for b in B:
		var bw:=font.get_string_size(b[0],0,-1,12).x+24
		if btn(Rect2(x,y,bw,20),b[0]): b[1].call(); return
		x+=bw+8
func _chat()->void:
	var q:Array=TALK[npc.k]; var o:=line
	while line==o: line=q[randi()%q.size()]
	typ=0
func _toshop()->void: mode="shop"; scroll=0
func _healc()->int: return int(maxf(0,(g.pl.maxhp()-g.pl.hp)*.5))
func _heal()->void:
	var c:=_healc(); typ=0
	if g.pl.hp>=g.pl.maxhp()-1: line="你身上没有伤。多出去走走。"
	elif g.pl.coins>=c: g.pl.coins-=c; g.pl.hp=g.pl.maxhp(); line="好了。下次跑快一点。"; Snd.play("chime")
	else: line="钱先欠着吧，把手伸过来。"; g.pl.hp=minf(g.pl.maxhp(),g.pl.hp+30)
func _ng()->void:
	g.ng+=1; g.boss_kills={}; g.flags.eater=false; line="你听，风停了。它们又回来了，比上一次更沉。每熬过一层夜，留下来的东西也会更好。"; typ=0; g.ui.banner("长夜 · 第%s层"%["一","二","三","四","五","六","七","八","九","十"][mini(9,g.ng-1)],"各处的祭坛重新醒来。",Color(.75,.6,1))
	g.goal=GOALS.size()-1; Snd.play("bell")
const SHOP := {"trader":[["o_torch",2],["arrow",1],["p_heal",30],["mirror",600],["o_lantern",25],["magnet",500],["cloudjar",900],["o_telescope",160],["o_scarecrow",60],["o_tent",120],["silk",12],["glass",6],["letter",80]],"smith":[["ironbar",40],["copperbar",22],["goldbar",70],["pick_iron",260],["hook",900],["coal",6],["shell",1200],["glove",1100]],"healer":[["p_heal",24],["p_mana",20],["p_speed",45],["p_iron",45],["p_light",40],["p_might",60],["p_heal2",120],["stew",50],["lifecrystal",1500]],"miner":[["bomb",30],["o_torch",2],["p_light",36],["minerlens",1400],["o_minecart",120],["ruby",60],["sapphire",60],["emerald",60],["hook2",4000]],"guard":[["arrow",1],["firearrow",3],["dagger",4],["necklace",2200],["medal",6000],["sum_king",200],["sum_keeper",350],["sum_myco",500],["sum_golem",800],["sum_worm",1200]]}
func price(s,sell:=false)->int:
	var it:Dictionary=D.items[s.id]; var b:float={"tile":.4,"wall":.1,"obj":4,"mat":4,"ammo":.3,"use":8,"throw":4,"tool":30,"weapon":36,"armor":34,"acc":120,"lamp":40,"hook":150,"summon":30,"letter":10,"key":0}.get(it.t,1); b*=[1,1.8,3.2,6,11,20][it.r]; for k in SHOP: for q in SHOP[k]: if q[0]==s.id: b=minf(b,q[1]*.3) if sell else b
	return int(ceil(b*s.c))
func _sell(i:int)->void: var s=g.pl.inv[i]; if s and D.items[s.id].t!="key": g.pl.coins+=price(s,true); g.pl.inv[i]=null; Snd.play("coin")
func _shop()->void:
	if npc==null: close(); return
	var o:=Vector2(12,56); nine("panel",Rect2(o-Vector2(6,4),Vector2(392,166))); _bag(o+Vector2(1,4)); capture=true
	var L:Array=SHOP[npc.k]; var c:=Vector2(12,250); nine("panel",Rect2(c-Vector2(6,6),Vector2(392,ceili(L.size()/10.0)*38+44))); tx(c+Vector2(4,2),D.NPCS[npc.k].n+"的货物",GOLD)
	for i in L.size():
		var r:=Rect2(c+Vector2(1+(i%10)*38,22+(i/10)*38),Vector2(36,36)); var pr:int=L[i][1]
		if slot(r,{"id":L[i][0],"c":1},false,Color.WHITE if g.pl.coins>=pr else Color(.55,.45,.5)):
			tip={"id":L[i][0],"c":1,"price":pr}; var n:=1; if Input.is_key_pressed(KEY_SHIFT): n=10 if D.items[L[i][0]].stack>1 else 1
			if clk or rclk:
				clk=false; rclk=false
				if g.pl.coins>=pr*n:
					g.pl.coins-=pr*n; Snd.play("coin"); var l:int=g.pl.add(L[i][0],n,0,true)
					if l>0: g.drop(L[i][0],l,g.pl.p)
				else: toast("钱不够。")
	if cur and clk and Rect2(c-Vector2(6,6),Vector2(392,120)).has_point(m) and D.items[cur.id].t!="key": g.pl.coins+=price(cur,true); cur=null; clk=false; Snd.play("coin")
	tx(Vector2(c.x+4,c.y+26+ceili(L.size()/10.0)*38+14),"把东西拿到货架上即可卖出；按住 Shift 可以一次买十个。",DIM)
	if btn(Rect2(410,56,64,20),"返回"): mode="talk"; typ=999
func _reforge(dt:float)->void:
	if npc==null: close(); return
	var o:=Vector2(12,56); nine("panel",Rect2(o-Vector2(6,4),Vector2(392,166))); _bag(o+Vector2(1,4)); rfx=maxf(0,rfx-dt); var r:=win(Vector2(300,130),"重铸",Vector2(170,0)); var s=g.pl.inv[g.pl.sel]
	if mode!="reforge": return
	if s==null or not D.items[s.id].t in ["weapon","tool"]: para(r.position+Vector2(20,34),"“把要重铸的武器拿在手上，我看看。”\n（在快捷栏里选中它）",260); return
	slot(Rect2(r.position+Vector2(20,30),Vector2(44,44)),s,rfx>0); var pr:Array=D.PREFIX[s.get("pre",0)]; tx(r.position+Vector2(78,30),pr[0]+D.items[s.id].n,D.RAR[D.items[s.id].r]); tx(r.position+Vector2(78,50),"伤害 %+d%%  攻速 %+d%%  暴击 %+d"%[roundi((pr[1]-1)*100),roundi((pr[2]-1)*100),pr[3]],DIM); var c:=int(40+price(s)*.35)
	if btn(Rect2(r.position+Vector2(78,84),Vector2(140,22)),"重铸（%d 枚钱币）"%c,g.pl.coins>=c):
		g.pl.coins-=c; var n:int=s.get("pre",0)
		while n==s.get("pre",0): n=randi_range(1,10)
		s["pre"]=n; rfx=.5; Snd.play("craft",2)
# ================= 其他面板 =================
func _note(dt:float)->void:
	typ+=dt*46; var ln:=0; for q in noted[1].split("\n"): ln+=ceili(maxf(1,font.get_string_size(q,0,-1,12).x/380))
	draw_rect(Rect2(Vector2.ZERO,size),Color(0,0,0,.35)); var h:=ln*21+86.0; var r:=win(Vector2(440,h),noted[0]); if mode!="note": return
	para(r.position+Vector2(30,32),noted[1],380,TXT,12,21,int(typ)); if btn(Rect2(r.position+Vector2(180,h-34),Vector2(80,20)),"收好"): close()
func _ask()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(0,0,0,.35)); var r:=win(Vector2(420,140)); para(r.position+Vector2(30,24),askd[0],360,TXT,12,20)
	if btn(Rect2(r.position+Vector2(90,100),Vector2(100,22)),askd[1]): var f:Callable=askd[2]; close(); f.call(); return
	if btn(Rect2(r.position+Vector2(230,100),Vector2(100,22)),"先离开"): close()
func _pause()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(.02,.01,.05,.5)); var r:=win(Vector2(220,206),"歇一会儿"); if mode!="pause": return
	var B:=["继续","设置","操作说明","保存进度","回到标题"]
	for i in 5: if btn(Rect2(r.position+Vector2(40,26+i*34),Vector2(140,24)),B[i]):
			match i:
				0: close()
				1: mode="opts"
				2: note("操作说明",HELP)
				3: g.save_game(); if g.bosses.size()>0: toast("战斗时不能保存。")
				4: close(); g.quit_title()
const HELP := "A D 移动，空格或 W 跳跃，按住 S 穿下平台。Shift 闪避，需要先有披风。\n左键使用手里的东西：砍树、挖矿、攻击、放置都是它。\n右键或 F 与人物、箱子、门、床和祭坛互动。\n数字键或滚轮切换快捷栏里的物品。\nTab 打开背包，下半部分是制作。站在工作台、熔炉、铁砧旁边，能做的东西会变多。\n放置：把东西拿在手上，对准位置点左键。绿影表示可以放，红影表示放不下。\n在背包里拿起方块或家具，直接点外面的地面，也能放下。\n门走近时会自己打开。按住 X 再挥镐可以拆背景墙。\nE 抛出抓钩，H 喝治疗药水，J 喝魔力药水，B 喝增益药水。\nM 地图，N 收起小地图，L 手记，F1 再看一遍这些说明。\n一间有门、灯、桌子、椅子和背景墙的屋子，会有人搬来住。"
func slider(p:Vector2,l:String,v:float)->float:
	tx(p,l,TXT); var r:=Rect2(p+Vector2(70,4),Vector2(130,6)); nine("slot",r.grow(2),4); draw_rect(Rect2(r.position,Vector2(r.size.x*v,6)),GOLD); draw_rect(Rect2(r.position+Vector2(r.size.x*v-3,-4),Vector2(6,14)),TXT)
	if r.grow(8).has_point(m) and Input.is_mouse_button_pressed(1): v=clampf((m.x-r.position.x)/r.size.x,0,1)
	return v
func _opts()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(.02,.01,.05,.4)); var r:=win(Vector2(270,190),"设置"); if mode!="opts": g.apply_cfg(); return
	var a:=slider(r.position+Vector2(26,34),"音乐",g.cfg.mus); var b:=slider(r.position+Vector2(26,62),"音效",g.cfg.sfx); if a!=g.cfg.mus or b!=g.cfg.sfx: g.cfg.mus=a; g.cfg.sfx=b; Snd.bus.mus=a; Snd.bus.sfx=b
	if btn(Rect2(r.position+Vector2(26,92),Vector2(105,22)),"震屏：开" if g.cfg.shake else "震屏：关"): g.cfg.shake=not g.cfg.shake
	if btn(Rect2(r.position+Vector2(139,92),Vector2(105,22)),"全屏切换"): _key(KEY_F11); g.cfg.full=not g.cfg.full; get_window().mode=Window.MODE_FULLSCREEN if g.cfg.full else Window.MODE_WINDOWED
	if btn(Rect2(r.position+Vector2(85,140),Vector2(100,24)),"完成"): g.apply_cfg(); mode="" if g.state=="title" else "pause"
func _letters()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(.02,.01,.05,.5)); var r:=win(Vector2(600,330),"手记"); if mode!="letters": return
	if g.letters.is_empty(): tx(r.position+Vector2(0,140),"还没有找到任何信件。矿道的箱子里，也许有人留下过什么。",DIM,12,1,600)
	for i in g.letters.size(): var b:=Rect2(r.position+Vector2(18,28+i*27),Vector2(140,22)); if btn(b,D.LETTERS[g.letters[i]][0]): csel=i
	if csel>=0 and csel<g.letters.size(): var q:Array=D.LETTERS[g.letters[csel]]; tx(r.position+Vector2(184,30),q[0],GOLD); para(r.position+Vector2(184,58),q[1],386,TXT,12,21)
	tx(r.position+Vector2(184,280),"击败 %d 个敌人，挖开 %d 块石土，打开 %d 只箱子"%[g.stats.get("kill",0),g.stats.get("mine",0),g.stats.get("chest",0)],DIM); tx(r.position+Vector2(184,299),"已归位的火种 %d / 5，信件 %d / %d"%[g.n_embers(),g.letters.size(),D.LETTERS.size()],DIM)
func _map()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(.03,.025,.05,1)); var im:Image=g.world.mapimg; if not has_meta("full") or clk or fmod(t,1.0)<get_process_delta_time(): set_meta("full",ImageTexture.create_from_image(im))
	var c:=size*.5; if wheel!=0: mapz=clampf(mapz*(1.25 if wheel<0 else .8),.45,8); wheel=0
	if Input.is_mouse_button_pressed(1):
		if has_meta("lm"): mapo-=(m-get_meta("lm"))/mapz
		set_meta("lm",m)
	elif has_meta("lm"): remove_meta("lm")
	mapo=mapo.clamp(Vector2.ZERO,Vector2(World.W,World.H)); var o:=c-mapo*mapz; draw_texture_rect(get_meta("full"),Rect2(o,Vector2(World.W,World.H)*mapz),false)
	var pin:=func(p:Vector2,s:String,col:Color): var q:=o+p*mapz; draw_circle(q,4,Color(0,0,0,.7)); draw_circle(q,3,col); tx(q+Vector2(-60,-20),s,col,12,1,120,4)
	pin.call(Vector2(g.world.sites.tower),"长明塔",GOLD); var i:=0
	for k in D.BORDER.slice(0,5): 
		if g.boss_kills.has(k) or g.goal>=4+i*2: pin.call(Vector2(g.world.sites[k]),["苔冠石坛","古墓","菌母的巢","晶岩石坛","熔心石坛"][i],Color(.6,.6,.7) if g.boss_kills.has(k) else Color(1,.5,.5))
		i+=1
	for n in g.npcs: if mapz>=3.0 and not (n.k=="elder" and mapz<4.0): pin.call(n.p/16,D.NPCS[n.k].n,Color(.6,1,.7))
	var pp:Vector2=o+g.pl.p/16*mapz; draw_circle(pp,5+sin(t*5),Color(1,1,1,.5)); draw_circle(pp,3,Color(1,1,1)); tx(Vector2(0,size.y-24),"拖动查看，滚轮缩放，按 M 收起",DIM,12,1,size.x,4)
	if btn(Rect2(size.x-84,12,70,22),"收起"): close()
const INTRO := ["很久以前，这座山谷里有一盏灯。\n灯在塔上，塔在谷底，夜里赶路的人顺着光走，总能走回家。","后来灯灭了。没有人说得清是哪一天，\n大家只记得，从那以后，每个夜晚都比前一个更长一些。","守灯人老了，他把自己用过的提灯交到你手上，\n说火种一共有五枚，都还在外面，等着有人去接它们回来。","天色还不算太晚。你可以先去砍几棵树。"]
func _intro(dt:float)->void:
	intro_t+=dt; draw_rect(Rect2(Vector2.ZERO,size),Color(.02,.015,.04,.94 if intro_i<3 else maxf(0,.94-intro_t*.12))); var s:String=INTRO[intro_i]; var a:=clampf(intro_t*1.2,0,1); var y:=size.y*.42; for q in s.split("\n"): tx(Vector2(0,y),q,Color(TXT.r,TXT.g,TXT.b,a),12,1,size.x,3); y+=28
	draw_texture_rect(D.t("glow"),Rect2(size.x*.5-50,size.y*.30-50,100,100),false,Color(1,.75,.4,.35+.08*sin(t*5))); g._icon(self,"lantern",Vector2(size.x*.5,size.y*.30),34)
	tx(Vector2(0,size.y-40),"点击继续",Color(DIM.r,DIM.g,DIM.b,.5+.3*sin(t*3)),12,1,size.x)
	if clk:
		clk=false
		if intro_t<.8: intro_t=.8
		else:
			intro_i+=1; intro_t=0
			if intro_i>=INTRO.size(): mode=""; intro_i=0; banner("第一天","天黑之前，还来得及做许多事。",GOLD)
const ENDING := ["它合拢的手慢慢松开，光从指缝里漏出来，\n一点一点地，像很多人提着灯往山谷里走。","你听见塔底的门开了。老守灯人扶着墙走上来，\n这一次他没有歇，也没有忘记自己上来做什么。","他站在灯前看了很久，然后对你说：\n“你去睡吧，今晚我来守。”","那天夜里，远处的山脊上亮起了第二盏灯。\n后来是第三盏，第四盏。\n再后来，就数不清了。"]
func _end(dt:float)->void:
	endt+=dt; draw_rect(Rect2(Vector2.ZERO,size),Color(.03,.02,.05,minf(.93,endt*.4))); var i:=mini(int(endt/8.0),4); var k:=fmod(endt,8.0) if i<4 else 4.0; var a:=clampf(minf(k,8-k),0,1); var y:=size.y*.36
	if i<4:
		for q in ENDING[i].split("\n"): tx(Vector2(0,y),q,Color(TXT.r,TXT.g,TXT.b,a),12,1,size.x,3); y+=28
	else:
		tx(Vector2(0,y-20),"长明",GOLD,48,1,size.x,6); tx(Vector2(0,y+52),"第 %d 天，天亮了。"%g.day,TXT,12,1,size.x); tx(Vector2(0,y+78),"山谷还在，你可以继续住下去。",DIM,12,1,size.x); if btn(Rect2(size.x*.5-60,y+120,120,26),"回到山谷"): close(); return
	if clk and i<4: clk=false; endt=(i+1)*8.0
func _gen()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color(.03,.025,.06)); draw_texture_rect(D.t("glow"),Rect2(size.x*.5-90,size.y*.36-90,180,180),false,Color(1,.75,.4,.25+.3*gen[0]+.05*sin(t*6))); g._icon(self,"lantern",Vector2(size.x*.5,size.y*.36),48); tx(Vector2(0,size.y*.55),gen[1],TXT,12,1,size.x); bar(Rect2(size.x*.5-130,size.y*.61,260,8),gen[0],GOLD)
func _title()->void:
	var y:=size.y*.16; draw_texture_rect(D.t("glow"),Rect2(size.x*.5-240,y-120,480,320),false,Color(1,.65,.35,.28+.04*sin(t*2))); var tw:Dictionary=D.meta.tower; draw_texture_rect_region(D.t("tower"),Rect2(size.x*.80-120,size.y-430,240,480),Rect2(0,0,tw.w,tw.h),Color(.42,.33,.42)); draw_texture_rect(D.t("glow"),Rect2(size.x*.80-110,size.y-490,220,220),false,Color(1,.75,.4,.55+.08*sin(t*4)))
	tx(Vector2(0,y),"长  明",Color(1,.9,.68),72,1,size.x,10); tx(Vector2(0,y+92),"夜很长，灯要有人提着走",Color(.95,.8,.7),12,1,size.x,4)
	if mode=="poster": return
	if mode=="opts": _opts(); return
	if mode=="note": _note(get_process_delta_time()); return
	var B:=[]; if g.has_save(): B.append(["继续旅程",func(): if not g.load_game(): toast("存档打不开了。")])
	B.append(["新的山谷" if not confirm_new else "旧的进度会消失，确定吗",_newg]); B.append(["设置",func(): mode="opts"]); B.append(["操作说明",func(): note("操作说明",HELP)]); B.append(["素材与致谢",func(): note("素材与致谢",FileAccess.get_file_as_string("res://CREDITS_short.txt"))])
	if not OS.has_feature("web"): B.append(["离开",func(): get_tree().quit()])
	for i in B.size(): if btn(Rect2(size.x*.5-90,size.y*.50+i*34,180,26),B[i][0]): B[i][1].call(); return
func _newg()->void:
	if g.has_save() and not confirm_new: confirm_new=true; return
	confirm_new=false; g.new_game(randi()%1000000)
