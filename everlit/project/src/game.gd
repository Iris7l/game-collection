extends Node2D
var world: World; var pl: Player; var ui; var cam := Vector2.ZERO; var view := Vector2(960,540); var mouse := Vector2.ZERO; var smouse := Vector2.ZERO
var state := "title"  # title gen play
var enemies := []; var bosses := []; var projs := []; var drops := []; var parts := []; var nums := []; var npcs := []; var fxs := []; var lfx := []; var rings := []
var time := .30; var day := 1; var embers := [false,false,false,false,false]; var ng := 0; var won := false; var night_event := false; var dark := 0.0
var stats := {}; var letters := []; var flags := {}; var towerfx := 0.0; var god := false; var shake_ := 0.0; var hitstop := 0.0; var hurtfx := 0.0; var spawn_t := 0.0; var liq_t := 0.0; var map_t := 0; var save_t := 0.0; var npc_t := 0.0; var grow_t := 0.0; var clock := 0.0; var zone := ""; var zone_t := 0.0; var musz := ""; var eater_dark := 0.0; var motes := []; var goal := 0; var boss_kills := {}
var win_tex: ImageTexture; var emit_img: Image; var emit_tex: ImageTexture; var surf_tex: ImageTexture; var ws := Vector2i(100,74); var worg := Vector2i.ZERO
var lights := []; var lvps := []; var mats := {}; var cam2: Camera2D; var L := {}; var bgs := []; var skyr: ColorRect; var bgfade := {}; var sun: Color
const DAYLEN := 780.0
var cfg := {"mus":.7,"sfx":.8,"shake":true,"full":false}
class Layer extends Node2D:
	var f: Callable
	func _draw()->void: if f.is_valid(): f.call(self)
func _ready()->void:
	process_mode=PROCESS_MODE_ALWAYS
	RenderingServer.set_default_clear_color(Color(.02,.02,.05)); load_cfg()
	var cl:=CanvasLayer.new(); cl.layer=-10; add_child(cl)
	skyr=ColorRect.new(); skyr.material=sm("sky"); cl.add_child(skyr)
	for i in 12: var r:=TextureRect.new(); r.material=sm("bg"); r.stretch_mode=TextureRect.STRETCH_SCALE; r.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; r.visible=false; cl.add_child(r); bgs.append(r)
	cam2=Camera2D.new(); cam2.anchor_mode=Camera2D.ANCHOR_MODE_FIXED_TOP_LEFT; add_child(cam2)
	var ter:=ColorRect.new(); ter.material=sm("terrain"); add_child(ter); L["ter"]=ter
	for n in ["back","ents","glow"]: _layer(n)
	var wa:=ColorRect.new(); wa.material=sm("terrain"); wa.material.set_shader_parameter("pass_id",1); add_child(wa); L["water"]=wa
	_layer("fx"); _layer("top")
	mats.lit=sm("sprite"); L.back.material=mats.lit; L.ents.material=mats.lit
	var add:=CanvasItemMaterial.new(); add.blend_mode=CanvasItemMaterial.BLEND_MODE_ADD; L.glow.material=add; L.fx.material=add
	L.back.f=draw_back; L.ents.f=draw_ents; L.glow.f=draw_glow; L.fx.f=draw_fx; L.top.f=draw_top
	var ul:=CanvasLayer.new(); ul.layer=10; add_child(ul); ui=load("res://src/ui.gd").new(); ui.g=self; ul.add_child(ui)
	_light_setup(); Snd.music("title")
	for n in ["ter","back","ents","glow","water","fx","top"]: L[n].visible=false
	if OS.has_environment("CM_TEST"): var t=load("res://test/"+OS.get_environment("CM_TEST")+".gd").new(); t.g=self; add_child(t)
func _layer(n:String)->void: var l:=Layer.new(); L[n]=l; add_child(l)
func sm(n:String)->ShaderMaterial: var m:=ShaderMaterial.new(); m.shader=load("res://shaders/%s.gdshader"%n); return m
func _light_setup()->void:
	var par:Node=self; ws=Vector2i(ceili(view.x/16)+44,ceili(view.y/16)+42); ws.x=mini(ws.x,160); ws.y=mini(ws.y,120)
	for v in lvps: if is_instance_valid(v): v.queue_free(); break
	lvps=[]; var chain:=[]; emit_img=Image.create(ws.x,ws.y,false,Image.FORMAT_RGBA8); emit_tex=ImageTexture.create_from_image(emit_img)
	win_tex=ImageTexture.create_from_image(Image.create(ws.x,ws.y,false,Image.FORMAT_RGBA8))
	var n:=13
	for i in range(n-1,-1,-1): # 嵌套保证先算内层
		var vp:=SubViewport.new(); vp.size=ws; vp.disable_3d=true; vp.render_target_update_mode=SubViewport.UPDATE_ALWAYS; par.add_child(vp); par=vp; chain.push_front(vp)
	for i in n:
		var r:=ColorRect.new(); r.size=Vector2(ws); r.material=sm("light"); var m:ShaderMaterial=r.material
		m.set_shader_parameter("win",win_tex); m.set_shader_parameter("emit",emit_tex); m.set_shader_parameter("win_size",Vector2(ws)); m.set_shader_parameter("first",i==0)
		if i>0: m.set_shader_parameter("prev",chain[i-1].get_texture())
		chain[i].add_child(r)
	lvps=[chain[n-1]]; mats["chain"]=chain
	var lt:=lvps[0].get_texture() as ViewportTexture
	for m in [mats.lit,L.ter.material,L.water.material]:
		m.set_shader_parameter("light",lt); m.set_shader_parameter("win_size",Vector2(ws))
	for r in bgs: r.material.set_shader_parameter("light",lt)
	for q in [L.ter.material,L.water.material]: q.set_shader_parameter("win",win_tex); q.set_shader_parameter("atlas",D.t("terrain"))
# ================= 开局与存档 =================
func new_game(sd:int)->void:
	state="gen"; ui.gen=[0.0,""]; world=World.new(); await world.generate(sd,func(p,s): ui.gen=[p,s]; await get_tree().process_frame)
	_reset(); pl=Player.new(self)
	for a in [["sword_wood",1],["pick_wood",1],["axe_wood",1],["o_torch",10],["p_heal",3]]: pl.add(a[0],a[1],0,true)
	pl.eq.lamp={"id":"lamp1","c":1,"pre":0}; pl.pos_reset(world.spawn)
	npcs=[]; add_npc("elder"); start(); ui.intro()
func _reset()->void:
	enemies=[]; bosses=[]; projs=[]; drops=[]; parts=[]; nums=[]; fxs=[]; lfx=[]; rings=[]; motes=[]; time=.30; day=1; embers=[false,false,false,false,false]; ng=0; won=false; stats={}; letters=[]; flags={}; goal=0; boss_kills={}; night_event=false; eater_dark=0
func start()->void:
	state="play"; for n in ["ter","back","ents","glow","water","fx","top"]: L[n].visible=true
	var im:=Image.create(World.W,1,false,Image.FORMAT_RF); for x in World.W: im.set_pixel(x,0,Color(world.surf[x]+4,0,0))
	surf_tex=ImageTexture.create_from_image(im); mats.chain[0].get_child(-1).material.set_shader_parameter("surf",surf_tex)
	pl.recalc(); snap_cam(); musz=""; save_t=60
func add_npc(k:String)->void:
	var h:=world.spawn; npcs.append({"k":k,"p":Vector2(world.sites.home.x*16.0 if k=="elder" else h.x*16.0+randf_range(-120,120),h.y*16-20.0),"v":Vector2.ZERO,"f":1,"t":0.0,"af":0.0,"home":world.sites.home if k=="elder" else Vector2i(-1,-1),"walk":0,"hp":100.0})
func save_game()->void:
	if state!="play" or bosses.size()>0: return
	var s:={"v":1,"world":world.save(),"pl":pl.save(),"time":time,"day":day,"embers":embers,"ng":ng,"won":won,"stats":stats,"letters":letters,"flags":flags,"goal":goal,"npcs":npcs,"bk":boss_kills}
	var f:=FileAccess.open("user://world.sav",FileAccess.WRITE); if f: f.store_var(s); f.close(); ui.saved=2.0
func has_save()->bool: return FileAccess.file_exists("user://world.sav")
func load_game()->bool:
	var f:=FileAccess.open("user://world.sav",FileAccess.READ); if f==null: return false
	var s=f.get_var(); if not s is Dictionary: return false
	_reset(); world=World.new(); world.restore(s.world); pl=Player.new(self); pl.restore(s.pl)
	for k in ["time","day","embers","ng","won","stats","letters","flags","goal","npcs"]: set(k,s[k])
	boss_kills=s.bk
	var hm:Vector2i=world.sites.home; var dx:=hm.x+5; if range(1,4).all(func(c): return world.gt(dx,hm.y-c)==19 and world.obj_at(dx,hm.y-c).is_empty()):
		for c in range(1,4): world.set_t(dx,hm.y-c,0)
		world.add_obj("door",dx,hm.y-3,1,3)
	if goal>0 and not flags.has("tut"): flags["tut"]=99
	start(); return true
func load_cfg()->void:
	var c:=ConfigFile.new(); if c.load("user://cfg.ini")==OK: for k in cfg: cfg[k]=c.get_value("a",k,cfg[k])
	apply_cfg()
func apply_cfg()->void:
	Snd.bus.mus=cfg.mus; Snd.bus.sfx=cfg.sfx; var c:=ConfigFile.new(); for k in cfg: c.set_value("a",k,cfg[k])
	c.save("user://cfg.ini")
func quit_title()->void:
	save_game(); state="title"
	for n in ["ter","back","ents","glow","water","fx","top"]: L[n].visible=false
	Snd.music("title"); Snd.ambience(""); musz=""
# ================= 主循环 =================
var keys := {}
func jp(k:String,b:bool)->bool: var r:bool=b and not keys.get(k,false); keys[k]=b; return r
func inputs()->Dictionary:
	var K:=func(k): return Input.is_physical_key_pressed(k)
	if ui.block or ui.capture_kb: return {"x":0.0,"jp":false,"jh":false,"down":false,"dash":false,"use":false,"usep":false,"alt":false}
	var j:bool=K.call(KEY_SPACE) or K.call(KEY_W); var u:=Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
	var i:={"x":float(K.call(KEY_D) or K.call(KEY_RIGHT))-float(K.call(KEY_A) or K.call(KEY_LEFT)),"jh":j,"jp":jp("j",j),"down":K.call(KEY_S) or K.call(KEY_DOWN),"dash":jp("d",K.call(KEY_SHIFT)),"use":u,"usep":jp("u",u),"alt":jp("a",Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT))}
	return i
var bot: Callable
func _process(dt:float)->void:
	var nv:=get_viewport_rect().size; if nv!=view and nv.x>10: view=nv; _light_setup()
	smouse=get_viewport().get_mouse_position(); clock+=dt; dt=minf(dt,.05)
	if state!="play": _title_bg(dt); ui.queue_redraw(); return
	mouse=smouse+cam
	if hitstop>0: hitstop-=dt; dt*=.08
	if ui.paused: dt=0
	var inp:Dictionary=bot.call() if bot.is_valid() else inputs()
	if dt>0: step(dt,inp)
	_camera(dt); _render(dt); ui.queue_redraw()
func step(dt:float,inp:Dictionary)->void:
	time+=dt/DAYLEN; if flags.get("sleep",false) and is_night(): time+=dt/DAYLEN*40
	elif flags.get("sleep",false): flags.sleep=false; toast("你睡得很沉，醒来时天已经亮了一些。"); pl.hp=pl.maxhp()
	if time>=1: time-=1; day+=1
	var nn:=is_night(); if nn!=flags.get("wasn",false): flags["wasn"]=nn; _nightfall(nn)
	pl.update(dt,inp)
	if inp.x!=0 and pl.dead<=0: var dr:=world.obj_at(floori((pl.p.x+signf(inp.x)*15)/16),floori(pl.p.y/16)); if not dr.is_empty() and dr.k=="door" and not dr.get("open",false): _autodoor(dr)
	if flags.get("tut",0)==0: stats["walked"]=stats.get("walked",0.0)+absf(pl.v.x)*dt; if inp.jp: stats["jumped"]=true
	if inp.alt and pl.dead<=0: interact()
	world.mob=true; _enemies(dt); world.mob=false; for b in bosses.duplicate(): b.update(dt); if b.gone: bosses.erase(b); eater_dark=0; motes=[]
	_projs(dt); _drops(dt); _npcs(dt)
	for q in parts: q.p+=q.v*dt; q.v.y+=q.g*dt; q.v*=1-dt*q.get("dr",.6); q.l-=dt
	parts=parts.filter(func(q): return q.l>0); if parts.size()>420: parts=parts.slice(-420)
	for q in nums: q.p.y+=q.v*dt; q.v=move_toward(q.v,0,dt*90); q.l-=dt
	nums=nums.filter(func(q): return q.l>0)
	for a in [fxs,lfx,rings]: for q in a: q.t+=dt
	fxs=fxs.filter(func(q): return q.t<q.d); lfx=lfx.filter(func(q): return q.t<q.d); rings=rings.filter(func(q): return q.t<q.d)
	spawn_t-=dt; if spawn_t<=0: spawn_t=.4; _spawns()
	liq_t-=dt; if liq_t<=0: liq_t=.045; world.sim_liquid(260)
	_reveal(); _slow(dt); shake_=maxf(0,shake_-dt*22); hurtfx=maxf(0,hurtfx-dt*2); towerfx=maxf(0,towerfx-dt)
	for i in world.dmg.keys(): world.dmg[i][1]-=dt; if world.dmg[i][1]<=0: world.dmg.erase(i); world.px(i%World.W,i/World.W)
func is_night()->bool: return time>.72 or time<.18
func n_embers()->int: return embers.count(true)
func _nightfall(n:bool)->void:
	if n:
		night_event=n_embers()>0 and randf()<.16 and not won or (won and randf()<.2)
		if night_event: ui.banner("无灯之夜","今晚没有一盏灯肯亮。待在屋里，或者握紧武器。",Color(1,.4,.4)); Snd.play("bell",2,.8)
		else: toast("天色暗下来了，林子里有东西开始走动。")
	else:
		if night_event: toast("熬过去了。塔上的火还在。"); pl.add("goldbar",4+n_embers()*2)
		night_event=false; toast("第 %d 天，天边有了一点亮。"%day)
func _slow(dt:float)->void:
	save_t-=dt; if save_t<=0: save_t=90; save_game()
	grow_t-=dt
	if grow_t<=0:
		grow_t=1.0; var px:=int(pl.p.x/16)
		for k in 6: # 补种树与草
			var x:=clampi(px+randi_range(-140,140),40,World.W-40); if absi(x-px)<36: continue
			var y:int=world.surf[x]-3; while y<world.surf[x]+12 and world.tile[y*World.W+x]==0: y+=1
			if world.gw(x,y-1)>0 or absi(x-1000)<30: continue
			if k<1 and randf()<.12 and world.tile[y*World.W+x] in [1,4,6]:
				var near:=false; for a in range(-4,5): var o:=world.obj_at(x+a,y-1); if not o.is_empty() and o.k=="tree": near=true
				if not near: world._tree(["oak","snow","cactus"][world.biome[x]],x,y)
			elif world.gt(x,y)==1 and world.flag[y*World.W+x]==0 and world.gt(x,y-1)==0: world.flag[y*World.W+x]=1 if world.biome[x]!=1 else 3; world.px(x,y)
	npc_t-=dt; if npc_t<=0: npc_t=6; _arrivals()
	zone_t-=dt
	if zone_t<=0:
		zone_t=.7; var z:=zone_at(pl.p)
		if z!=zone:
			zone=z; if not flags.has("z_"+z) and ZN.has(z): flags["z_"+z]=true; ui.banner(ZN[z][0],ZN[z][1],ZN[z][2])
		_music()
	ui.goal_check()
const ZN := {"forest":["守灯谷","草还是绿的，这已经算一件好事。",Color(.7,.95,.6)],"snow":["静雪原","雪把脚印和声音一起埋掉了。",Color(.75,.9,1)],"desert":["无人沙丘","风经过这里的时候，会把名字也带走。",Color(1,.85,.5)],"cave":["旧矿道","墙上有凿痕，手摸上去还是凉的。",Color(.8,.8,.9)],"ice":["冰封洞","冰里冻着一些没来得及飞走的虫子。",Color(.6,.9,1)],"sand":["砂岩窟","沙子从看不见的地方一直往下漏。",Color(1,.8,.45)],"fungus":["荧菌林","这里不需要灯，蘑菇会替你照着路。",Color(.4,1,.85)],"crystal":["晶窟","每走一步，都有另一个你在石壁里跟着走。",Color(.85,.6,1)],"magma":["熔心层","热气从石缝里往上涌，像有人在底下呼吸。",Color(1,.6,.3)],"sky":["浮屿","云在脚下慢慢地走。",Color(.9,.95,1)]}
func zone_at(p:Vector2)->String:
	var x:=clampi(int(p.x/16),0,World.W-1); var y:=int(p.y/16); var b:int=world.biome[x]
	if y<world.surf[x]-50: return "sky"
	if y<world.surf[x]+14: return ["forest","snow","desert"][b]
	if y>=world.y_mag[x]: return "magma"
	if y>=world.y_crys[x]: return "crystal"
	if b==1 and y<430: return "ice"
	if b==2 and y<430: return "sand"
	return "fungus" if y>=world.y_fung[x] else "cave"
func _music()->void:
	var m:=""; var am:=""
	if bosses.size()>0: m=D.bosses[bosses[0].k].music
	else:
		match zone:
			"forest","sky","desert": m="dusk" if night_event else ("night" if is_night() else "day"); am="night" if is_night() else "wind"
			"snow","ice": m="snow"; am="wind"
			"cave","sand": m="cave"; am="drip"
			"fungus": m="fungus"; am="drip"
			"crystal": m="crystal"; am=""
			"magma": m="magma"; am=""
	Snd.music(m); Snd.ambience(am)
func _reveal()->void:
	map_t=(map_t+1)%8; var cx:=int(pl.p.x/16); var cy:=int(pl.p.y/16); var r:=23 if cy<world.surf[clampi(cx,0,World.W-1)]+10 else 17
	for y in range(cy-r+map_t,cy+r+1,8):
		if y<0 or y>=World.H: continue
		var w:=int(sqrt(maxf(0,r*r-(y-cy)*(y-cy)))*1.25)
		for x in range(maxi(0,cx-w),mini(World.W,cx+w+1)): if world.mapimg.get_pixel(x,y).a<.5: world.reveal(x,y)
# ================= 镜头与渲染 =================
func snap_cam()->void: if pl: cam=pl.p-view*.5; _clampcam()
func _clampcam()->void: cam=cam.clamp(Vector2(26*16,0),Vector2((World.W-26)*16-view.x,World.H*16-view.y))
func _camera(dt:float)->void:
	var la:=(smouse-view*.5)*.10 if not ui.block else Vector2.ZERO; var tg:=pl.p-Vector2(0,20)+la-view*.5
	if pl.dead>0: tg=cam
	cam=cam.lerp(tg,1-exp(-dt*7.5)) if cam.distance_to(tg)<1400 else tg; _clampcam()
	var o:=Vector2(randf_range(-1,1),randf_range(-1,1))*minf(shake_,14)*.6 if cfg.shake else Vector2.ZERO; cam2.position=(cam+o).round()
func light(p:Vector2,c:Color)->void:
	var q:=p/16.0-Vector2(worg)-Vector2(.5,.5); var x:=floori(q.x); var y:=floori(q.y); if x<0 or y<0 or x>=ws.x-1 or y>=ws.y-1: return
	var f:=q-Vector2(x,y)
	for d in [[0,0,(1-f.x)*(1-f.y)],[1,0,f.x*(1-f.y)],[0,1,(1-f.x)*f.y],[1,1,f.x*f.y]]:
		var k:=minf(1.0,sqrt(d[2])*1.04); var o:=emit_img.get_pixel(x+d[0],y+d[1]); emit_img.set_pixel(x+d[0],y+d[1],Color(maxf(o.r,c.r*k),maxf(o.g,c.g*k),maxf(o.b,c.b*k)))
func skycol()->Color:
	var e:=n_embers()*.05; var t:=time; var c:Color
	var K:=[[0.0,Color(.13,.16,.33)],[.16,Color(.15,.18,.36)],[.24,Color(.82,.62,.58)],[.32,Color(.98,.92,.84)],[.55,Color(1,.97,.9)],[.66,Color(1,.74,.5)],[.73,Color(.42,.32,.5)],[.8,Color(.15,.17,.36)],[1.0,Color(.13,.16,.33)]]
	for i in K.size()-1: if t>=K[i][0] and t<=K[i+1][0]: c=K[i][1].lerp(K[i+1][1],(t-K[i][0])/(K[i+1][0]-K[i][0])); break
	c=c*(.9+e*.4)+Color(e*.2,e*.2,e*.2); if night_event: c=Color(.22,.07,.10)
	return c*(1-eater_dark*.85)
func _render(dt:float)->void:
	var cs:=Vector2i(floori(cam.x/16),floori(cam.y/16)); worg=cs-Vector2i(22,21); worg=worg.clamp(Vector2i.ZERO,Vector2i(World.W-ws.x,World.H-ws.y))
	win_tex.update(world.img.get_region(Rect2i(worg,ws))); emit_img.fill(Color(0,0,0)); sun=skycol()
	# 灯
	var deep:=clampf((pl.p.y/16-300)/330,0,1); var air:=lerpf(.948,.925,deep)
	if pl.dead<=0:
		var c:=Color(.42,.36,.30); if pl.eq.lamp: var a:Array=D.items[pl.eq.lamp.id].lamp; c=Color(a[0],a[1],a[2]); air+=[0,0,.012,.028,.04][int(pl.eq.lamp.id.right(1))]*deep
		if pl.buffs.has("light"): c=c*1.25; air+=.012
		if pl.st.set in ["fungal","dawn"]: c+=Color(.1,.15,.12)
		var h:=pl.held(); if h.get("obj","")=="torch": c=Color(1,.8,.54)
		light(pl.p-Vector2(0,8),c*(1-eater_dark*.4)); light(pl.p-Vector2(0,-8),c*.9*(1-eater_dark*.4))
	vis=world_vis()
	for o in vis:
		var d:Dictionary=D.objs.get(o.k,{})
		if d.has("light"):
			var fl:=.93+.07*sin(clock*9+o.x*3.1)+.03*sin(clock*23+o.y); if o.k=="tower": _tower_light(o); continue
			light(Vector2((o.x+o.w*.5)*16,(o.y+(.4 if o.h>1 else .5))*16),Color(d.light[0],d.light[1],d.light[2])*fl*(1-eater_dark*.7))
		elif o.k=="tree" and o.sp=="shroom": light(Vector2(o.x*16+8,(o.y-2)*16),Color(.1,.42,.44))
		elif o.k=="tower": _tower_light(o)
	for e in enemies: var lc=D.ene[e.k].get("light"); if lc: light(e.p,Color(lc[0],lc[1],lc[2]))
	for b in bosses: b.lights()
	for q in projs: if q.has("lc"): light(q.p,q.lc)
	for q in lfx: light(q.p,q.c*(1-q.t/q.d))
	for m in motes: light(m,Color(1,.95,.7))
	for d in drops: if D.items.get(d.id,{}).get("r",0)>=3: light(d.p,D.RAR[D.items[d.id].r]*.6)
	emit_tex.update(emit_img)
	for c in mats.chain: var m:ShaderMaterial=c.get_child(-1).material; m.set_shader_parameter("sky",Vector3(sun.r,sun.g,sun.b)); m.set_shader_parameter("win_org",Vector2(worg)); m.set_shader_parameter("air",air)
	for n in ["ter","water"]:
		var r:ColorRect=L[n]; r.position=cam.floor()-Vector2(16,16); r.size=view+Vector2(32,32); var m:ShaderMaterial=r.material; m.set_shader_parameter("cam",r.position); m.set_shader_parameter("view",r.size); m.set_shader_parameter("win_org",Vector2(worg)); m.set_shader_parameter("spelunk",1.0 if pl.st.spelunk else 0.0)
	mats.lit.set_shader_parameter("win_org",Vector2(worg))
	for n in ["back","ents","glow","fx","top"]: L[n].queue_redraw()
	_bg(dt)
func _tower_light(o:Dictionary)->void:
	var n:=n_embers(); var c:=Color(1,.8,.5)*(.55+.12*n+towerfx*.3); for k in 3: light(Vector2((o.x+3)*16,(o.y+1.5+k*5)*16),c if k==0 else c*.6)
var vis := []
func world_vis()->Array:
	var out:=[]; var a:=worg.x>>5; var b:=(worg.x+ws.x)>>5; var c:=worg.y>>5; var d:=(worg.y+ws.y)>>5
	for y in range(c,d+1): for x in range(a-1,b+1): for id in world.chunks.get(y*1000+x,[]): out.append(world.objs[id])
	return out
func _bgset(zone_:String)->String: return {"forest":"forest","sky":"forest","snow":"snow","desert":"desert","cave":"cave","ice":"cave","sand":"cave","fungus":"fungus","crystal":"crystal","magma":"magma"}.get(zone_,"forest")
func _bg(dt:float)->void:
	skyr.size=view; var m:ShaderMaterial=skyr.material; var s:=sun; var n:=1.0-clampf((s.r+s.g+s.b)/2.2,0,1)
	m.set_shader_parameter("view",view); m.set_shader_parameter("t",clock); m.set_shader_parameter("stars",n); m.set_shader_parameter("top",V(Color(.16,.27,.52)*(s.b*.9+.12)+Color(.01,.01,.05))); m.set_shader_parameter("mid",V(Color(.55,.66,.84)*s)); m.set_shader_parameter("bot",V(Color(1,.86,.72)*s*(1.0+.25*(s.r-s.b)))); m.set_shader_parameter("aur",Vector3(.06,.25,.2)*n*(.25+n_embers()*.18) if not night_event else Vector3(.25,.0,.04))
	var cx:=clampi(int((cam.x+view.x*.5)/16),0,World.W-1); var gy:float=world.surf[cx]*16.0; var want:=_bgset(zone_at(cam+view*.5)); var under:=want in ["cave","fungus","crystal","magma"]
	for k in ["forest","snow","desert","cave","fungus","crystal","magma"]: bgfade[k]=move_toward(bgfade.get(k,0.0),1.0 if k==want else 0.0,dt*1.6)
	var i:=0
	for k in bgfade:
		if bgfade[k]<=0: continue
		var un:bool=k in ["cave","fungus","crystal","magma"]
		for l in (2 if un else 3):
			if i>=bgs.size(): break
			var r:TextureRect=bgs[i]; i+=1; r.visible=true; r.texture=D.t("bg_%s_%d"%[k,l]); var mt:ShaderMaterial=r.material; var par:float=([.12,.26] if un else [.06,.16,.32])[l]
			var hgt:=maxf(view.y+80,540.0)
			if un: r.position=Vector2(0,-40-fposmod(cam.y*.03*(l+1),40.0)+20); r.size=Vector2(view.x,hgt)
			else: r.position=Vector2(0,view.y-420+(gy-(cam.y+view.y*.62))*[.10,.22,.40][l]+[0,20,46][l]); r.size=Vector2(view.x,maxf(view.y-r.position.y,420))
			var W_:=1024.0*hgt/360 if un else 1024.0*1.15; var h_:=hgt if un else 414.0
			mt.set_shader_parameter("rep",Vector2(view.x/W_,r.size.y/h_)); mt.set_shader_parameter("scroll",fposmod(cam.x*par/W_,1.0)); mt.set_shader_parameter("under",1.0 if un else 0.0); mt.set_shader_parameter("fade",bgfade[k]); var tn:=s if not un else Color(1,1,1); mt.set_shader_parameter("tint",V(tn)); mt.set_shader_parameter("fog",V(Color(.6,.68,.82)*s)); mt.set_shader_parameter("fogk",[.75,.5,.25][l] if not un else 0.0)
			mt.set_shader_parameter("cam_uv",(cam/16-Vector2(worg))/Vector2(ws)); mt.set_shader_parameter("uv_k",view/16/Vector2(ws))
	while i<bgs.size(): bgs[i].visible=false; i+=1
	skyr.visible=not (under and bgfade.get(want,0)>=1); if under and not skyr.visible: RenderingServer.set_default_clear_color(Color(.015,.012,.03))
func V(c:Color)->Vector3: return Vector3(c.r,c.g,c.b)
func _title_bg(dt:float)->void:
	var t:=.70+.02*sin(clock*.05); time=t; sun=skycol(); for r in bgs: r.visible=false
	skyr.size=view; skyr.visible=true; var m:ShaderMaterial=skyr.material; m.set_shader_parameter("view",view); m.set_shader_parameter("t",clock); m.set_shader_parameter("stars",.9); m.set_shader_parameter("top",Vector3(.07,.09,.22)); m.set_shader_parameter("mid",Vector3(.36,.28,.46)); m.set_shader_parameter("bot",Vector3(.98,.58,.38)); m.set_shader_parameter("aur",Vector3(.05,.16,.15))
	for l in 3:
		var r:TextureRect=bgs[l]; r.visible=true; r.texture=D.t("bg_forest_%d"%l); var mt:ShaderMaterial=r.material; r.position=Vector2(0,view.y-430+l*52); r.size=Vector2(view.x,430); mt.set_shader_parameter("rep",Vector2(view.x/1180,1.04)); mt.set_shader_parameter("scroll",fposmod(clock*[.0008,.002,.004][l],1.0)); mt.set_shader_parameter("under",0.0); mt.set_shader_parameter("fade",1.0); mt.set_shader_parameter("tint",Vector3([.75,.42,.24][l],[.5,.32,.2][l],[.62,.46,.34][l])); mt.set_shader_parameter("fog",Vector3(.75,.45,.42)); mt.set_shader_parameter("fogk",[.6,.35,.1][l])
# ================= 绘制 =================
func spr(ci:Node2D,n:String,rect:Rect2,at:Vector2,f:=1.0,rot:=0.0,c:=Color.WHITE,sc:=Vector2.ONE,piv:=Vector2.ZERO)->void:
	ci.draw_set_transform_matrix(Transform2D(0,Vector2(f,1),0,at)*Transform2D(rot,sc,0,Vector2.ZERO)); ci.draw_texture_rect_region(D.t(n),Rect2(-piv,rect.size),rect,c)
func draw_back(ci:Node2D)->void:
	var vr:=Rect2(cam-Vector2(80,140),view+Vector2(160,260))
	for o in vis:
		var q:=Vector2(o.x*16+o.w*8.0,(o.y+o.h)*16.0); if not vr.has_point(q): continue
		var n:String=o.k; var f:=1.0; var sh:=0.0
		if n=="tree":
			n="tree_%s%d"%[o.sp,o.v]
			f=-1.0 if o.f else 1.0
			sh=o.get("sh",0.0)
			if sh>0: o.sh=maxf(0,sh-.03)
		elif n=="deco": n=o.s; f=-1.0 if o.x%2==0 else 1.0
		elif n=="door" and o.get("open",false): n="dooropen"
		var m=D.meta.get(n); if m==null: continue
		var sw:=sin(clock*1.3+o.x)*.008+sin(clock*40)*sh*.05 if o.k=="tree" else 0.0
		if n in ["lantern"] and world.solid(o.x,o.y-1): q.y=o.y*16.0+m.h
		var c:=Color.WHITE; if o.get("hit",0)>0: o.hit-=1; c=Color(1.8,1.8,1.8)
		spr(ci,n,Rect2(0,0,m.w,m.h),q+Vector2(0,1),f,sw,c,Vector2.ONE,Vector2(m.w*.5,m.h))
	for d in drops:
		var it=D.items.get(d.id,{}); var b:=sin(clock*3+d.p.x)*1.5; if d.id=="coin": _icon(ci,"goldcoin",d.p+Vector2(0,b),14)
		else: _icon(ci,it.icon,d.p+Vector2(0,b-1),16)
	ci.draw_set_transform_matrix(Transform2D())
func _icon(ci:CanvasItem,ic:String,p:Vector2,s:float,c:=Color.WHITE)->void:
	if ci.has_method("draw_set_transform_matrix"): ci.draw_set_transform_matrix(Transform2D())
	if ic.begins_with("#"):
		var k:=int(ic.substr(1)); if k==40: k=19
		k-=1; ci.draw_texture_rect_region(D.t("terrain"),Rect2(p-Vector2(s,s)*.38,Vector2(s,s)*.76),Rect2(k%8*128+8,k/8*128+8,20,20),c); return
	var n:=ic.substr(1) if ic.begins_with("@") else "i_"+ic; if D.t(n)==null and D.t(ic)!=null: n=ic
	var m=D.meta.get(n); if m==null: return
	if not icr.has(n):
		var im:Image=D.t(n).get_image(); if im.is_compressed(): im.decompress()
		icr[n]=Rect2(im.get_region(Rect2i(0,0,int(m.w),int(m.h))).get_used_rect()) if ic.begins_with("@") else Rect2(0,0,m.w,m.h)
	var R:Rect2=icr[n]; var z:float=s/maxf(R.size.x,R.size.y); if ic.begins_with("@"): z=minf(z,1.5)
	ci.draw_texture_rect_region(D.t(n),Rect2(p-R.size*z*.5,R.size*z),R,c)
var icr := {}
func anim(ci:Node2D,n:String,a:String,t:float,feet:Vector2,f:float,c:=Color.WHITE,sc:=Vector2.ONE,once:=false,rot:=0.0)->void:
	var m:Dictionary=D.meta[n]; var A:Dictionary=m.anims; if not A.has(a): a=A.keys()[0]
	var q:Array=A[a]; var i:=int(t*q[2]); i=mini(i,q[1]-1) if once else i%int(q[1]); var fh:float=m.h/float(A.size())
	spr(ci,n,Rect2(i*m.size,q[0]*fh,m.size,fh),feet,f,rot,c,sc,Vector2(m.size*.5,m.feet))
func draw_ents(ci:Node2D)->void:
	for n in npcs: anim(ci,D.NPCS[n.k].s,"talk" if n.t<0 else ("walk" if absf(n.v.x)>5 else "idle"),clock*(1.7 if absf(n.v.x)>5 else 1.0),n.p+Vector2(0,20),n.f)
	for b in bosses: b.draw(ci)
	for e in enemies: draw_enemy(ci,e)
	pl.draw(ci); ci.draw_set_transform_matrix(Transform2D())
	for q in projs:
		if q.has("icon"): _rot_icon(ci,q.icon,q.p,(q.v.angle() if not q.get("spin",false) else clock*18)+PI/4)
	ci.draw_set_transform_matrix(Transform2D())
func _rot_icon(ci:Node2D,ic:String,p:Vector2,a:float)->void:
	var m:Dictionary=D.meta["i_"+ic]; ci.draw_set_transform_matrix(Transform2D(a,p)); ci.draw_texture_rect_region(D.t("i_"+ic),Rect2(-m.w*.5,-m.h*.5,m.w,m.h),Rect2(0,0,m.w,m.h))
func draw_enemy(ci:Node2D,e)->void:
	var d:Dictionary=D.ene[e.k]; var c:=Color(1,1,1,e.al); if e.fl>0: c=Color(4,4,4,1)
	elif e.chill>0: c=Color(.7,1,1.6)
	var sc:Vector2=e.sq; if e.elite: sc*=1.3; c*=Color(1.25,1.1,.8)
	anim(ci,d.s,e.an,e.at,e.p+Vector2(0,d.h*.5*(1.3 if e.elite else 1.0)+1),e.f,c,sc,e.an in ["attack","shoot","cast"])
func glowq(ci:Node2D,p:Vector2,r:float,c:Color)->void: ci.draw_texture_rect(D.t("glow"),Rect2(p-Vector2(r,r),Vector2(r,r)*2),false,c)
func draw_glow(ci:Node2D)->void:
	for o in vis:
		var d:Dictionary=D.objs.get(o.k,{}); if not d.has("light"): continue
		var p:=Vector2((o.x+o.w*.5)*16,(o.y+(.35 if o.h>1 else .4))*16); var c:=Color(d.light[0],d.light[1],d.light[2]); var fl:=.85+.15*sin(clock*8+o.x*2.3); glowq(ci,p,34*fl+o.w*5,Color(c.r,c.g,c.b,.20)); 
		if o.k in ["torch","candle","skull"]: # 火苗
			var fp:=p+Vector2(0,-4 if o.k=="torch" else -6); var k:=int(clock*11+o.x*5)%12; ci.draw_texture_rect_region(D.t("fx_9"),Rect2(fp-Vector2(13,20) if o.k=="torch" else fp-Vector2(8,13),Vector2(26,26) if o.k=="torch" else Vector2(16,16)),Rect2(k*100+20,20,60,60),Color(1,.85,.7,.95))
	for o in vis: if o.k=="tower":
		var n:=n_embers(); var p:=Vector2((o.x+3)*16,(o.y+1.2)*16); glowq(ci,p,60+n*22+towerfx*60,Color(1,.75,.4,.28+n*.05)); glowq(ci,p,20+n*4,Color(1,.9,.7,.5))
		for i in 5: if embers[i]: var q:=p+Vector2.from_angle(clock*.8+i*TAU/5)*Vector2(30,9); glowq(ci,q,10,FC[i]); glowq(ci,q,4,Color(1,1,1,.9))
		if n>0: for k in 2: var a:=clock*.25+k*PI; ci.draw_colored_polygon(PackedVector2Array([p,p+Vector2.from_angle(a-.07)*(260+n*50),p+Vector2.from_angle(a+.07)*(260+n*50)]),Color(1,.85,.55,.035+n*.012))
	for q in projs: if q.has("fx"):
		var k:=int(q.t*18)%12; ci.draw_set_transform_matrix(Transform2D(q.v.angle()+q.get("ro",0.0),Vector2(q.sc,q.sc),0,q.p)); ci.draw_texture_rect_region(D.t("fx_%d"%q.fx),Rect2(-50,-50,100,100),Rect2(k*100,0,100,100),q.get("col",Color.WHITE)); ci.draw_set_transform_matrix(Transform2D()); glowq(ci,q.p,16*q.sc*1.6+6,Color(q.lc.r,q.lc.g,q.lc.b,.35))
	for q in projs: if q.has("orb"): glowq(ci,q.p,q.orb*2.4,Color(q.lc.r,q.lc.g,q.lc.b,.55)); glowq(ci,q.p,q.orb*1.1,Color(1,1,1,.8))
	for m in motes: glowq(ci,m,26+4*sin(clock*5),Color(1,.9,.5,.5)); glowq(ci,m,9,Color(1,1,1,1))
	for b in bosses: b.glow(ci)
const FC := [Color(.4,1,.6,.8),Color(.4,.8,1,.8),Color(.3,1,.85,.8),Color(.8,.5,1,.8),Color(1,.5,.2,.8)]
func draw_fx(ci:Node2D)->void:
	for q in fxs: # 帧动画
		var k:=clampi(int(q.t/q.d*q.n),0,q.n-1); ci.draw_set_transform_matrix(Transform2D(q.get("r",0.0),Vector2(q.s,q.s),0,q.p)); ci.draw_texture_rect_region(D.t(q.tx),Rect2(-q.w*.5,-q.w*.5,q.w,q.w),Rect2(k*q.w,0,q.w,q.w),q.c)
	ci.draw_set_transform_matrix(Transform2D())
	for q in rings: var k:float=q.t/q.d; ci.draw_arc(q.p,q.r*sqrt(k),0,TAU,48,Color(q.c.r,q.c.g,q.c.b,(1-k)*.9),maxf(1,6*(1-k)))
	for q in parts: if q.a: var s:float=q.s; ci.draw_rect(Rect2(q.p-Vector2(s,s)*.5,Vector2(s,s)),Color(q.c.r,q.c.g,q.c.b,minf(1,q.l*3)))
	# 挥砍弧光
	if pl.dead<=0 and pl.up=="slice":
		var k:=1-pl.use/pl.use_max
		if k>.08 and k<.75:
			var it:Dictionary=pl.use_it; var R:float=it.get("reach",40)+6; var c:Color=[Color(.95,.95,1),Color(1,.8,.6),Color(.9,.95,1),Color(.6,.9,1),Color(.5,1,.7),Color(.85,.6,1),Color(1,.55,.25),Color(1,.92,.6)][maxi(0,D.TIERS.find(it.id.substr(6)))] if it.id.begins_with("sword_") else Color(1,.8,.5)
			var e:=smoothstep(.0,.55,k); var a1:=lerpf(-2.2,1.05,e); var a0:=maxf(-2.3,a1-1.9*(1-k*.6)); var N:=12; var pts:=PackedVector2Array(); var cols:=PackedColorArray(); var ce:=pl.p+Vector2(pl.face*2,-6)
			for i in N+1: var a:=lerpf(a0,a1,i/float(N)); var v:=Vector2.from_angle(a); v.x*=pl.face; pts.append(ce+v*R); cols.append(Color(c.r,c.g,c.b,.75*i/N*(1-k)))
			for i in range(N,-1,-1): var a:=lerpf(a0,a1,i/float(N)); var v:=Vector2.from_angle(a); v.x*=pl.face; pts.append(ce+v*(R-R*.42*sin(PI*(i+.6)/(N+1.2)))); cols.append(Color(c.r,c.g,c.b,.25*i/N*(1-k)))
			ci.draw_polygon(pts,cols)
func draw_top(ci:Node2D)->void:
	for q in parts: if not q.a: var s:float=q.s; ci.draw_rect(Rect2(q.p-Vector2(s,s)*.5,Vector2(s,s)),Color(q.c.r,q.c.g,q.c.b,minf(q.c.a,q.l*3)))
	if not pl.hook.is_empty():
		var a:=pl.p; var b:Vector2=pl.hook.p; var n:=int(a.distance_to(b)/6); for i in n: ci.draw_circle(a.lerp(b,i/float(n)),1.6 if i%2 else 1.1,Color(.55,.55,.65))
	var f:Font=ui.font
	for e in enemies: if e.hp<e.mhp: var w:float=D.ene[e.k].w+6; var p:Vector2=e.p+Vector2(-w*.5,-D.ene[e.k].h*.5-9); ci.draw_rect(Rect2(p-Vector2(1,1),Vector2(w+2,4)),Color(0,0,0,.7)); ci.draw_rect(Rect2(p,Vector2(w*maxf(0,e.hp/e.mhp),2)),Color(.9,.25,.25) if not e.elite else Color(1,.75,.2))
	for q in nums: var s:=int(12*q.s); var a:=minf(1,q.l*2.5); ci.draw_string_outline(f,q.p,q.x,1,-1,s,4,Color(0,0,0,a*.8)); ci.draw_string(f,q.p,q.x,1,-1,s,Color(q.c.r,q.c.g,q.c.b,a))
	if ui.block: return
	# 选中的方块与摆放预览
	var it:=pl.held(); var tc:=Vector2i(floori(mouse.x/16),floori(mouse.y/16)); if it.is_empty(): return
	var rc:=(Vector2(tc)*16+Vector2(8,8)-pl.p).length()<=104
	if it.t=="tool":
		var q:=smart(tc)
		if q.x>=0: ci.draw_rect(Rect2(q.x*16,q.y*16,16,16),Color(1,.9,.6,.55+.2*sin(clock*6)),false,1.0)
	elif it.t in ["tile","wall"]: ci.draw_rect(Rect2(tc.x*16,tc.y*16,16,16),Color(.6,1,.6,.6) if rc else Color(1,.4,.4,.6),false,1.0)
	elif it.t=="obj": var d:Dictionary=D.objs[it.obj]; var ft:=fit(tc,it); var o:Vector2i=ft[0]; var m:Dictionary=D.meta[it.obj]; ci.draw_texture_rect_region(D.t(it.obj),Rect2(o.x*16+d.w*8-m.w*.5,(o.y+d.h)*16-m.h,m.w,m.h),Rect2(0,0,m.w,m.h),Color(.85,1.15,.85,.8+.15*sin(clock*5)) if ft[1] else Color(1.1,.45,.45,.65)); ci.draw_rect(Rect2(o.x*16,o.y*16,d.w*16,d.h*16),Color(.6,1,.6,.7) if ft[1] else Color(1,.4,.4,.6),false,1.0)
# ================= 特效小工具 =================
func part(p:Vector2,v:Vector2,c:Color,l:=.6,s:=2.0,a:=false,gr:=320.0)->void: parts.append({"p":p,"v":v,"c":c,"l":l*randf_range(.7,1.2),"s":s,"a":a,"g":gr if not a else (gr if gr<0 else 0.0)})
func dust(p:Vector2,n:int)->void: for i in n: part(p+Vector2(randf_range(-8,8),0),Vector2(randf_range(-50,50),randf_range(-30,-5)),Color(.75,.7,.65,.6),.35,2,false,0)
func num(p:Vector2,x:String,c:Color,s:=1.0)->void: nums.append({"p":p+Vector2(randf_range(-10,4),0),"x":x,"c":c,"s":s,"v":-52.0,"l":.8})
func ring(p:Vector2,c:Color,r:float,d:=.5)->void: rings.append({"p":p,"c":c,"r":r,"t":0.0,"d":d})
func fx(n:String,p:Vector2,s:=1.0,c:=Color.WHITE,d:=.4,r:=0.0)->void: var b:=n=="boom"; fxs.append({"tx":"fx_"+n,"p":p,"s":s,"c":c,"d":d,"t":0.0,"n":10 if b else 12,"w":92 if b else 100,"r":r})
func light_fx(p:Vector2,c:Color,d:float)->void: lfx.append({"p":p,"c":c,"t":0.0,"d":d})
func shake(a:float)->void: shake_=minf(16,maxf(shake_,a))
func stop(t:float)->void: hitstop=maxf(hitstop,t)
func toast(s:String)->void: ui.toast(s)
func pick_note(id:String,c:int)->void: ui.picked(id,c)
func on_death(w:String)->void: ui.death=w
# ================= 方块 =================
func smart(tc:Vector2i)->Vector2i:
	var ok:=func(q): return (Vector2(q)*16+Vector2(8,8)-pl.p).length()<=104
	if ok.call(tc) and world.gt(tc.x,tc.y)==0: # 点到树冠或树干旁边，也算点到这棵树
		var oo:=world.obj_at(tc.x,tc.y); if oo.is_empty() or oo.k=="deco":
			for dx in [0,1,-1]: for dy in range(0,6): var tr:=world.obj_at(tc.x+dx,tc.y+dy); if not tr.is_empty() and tr.k=="tree" and ok.call(Vector2i(tr.x,tr.y+1)): return Vector2i(tr.x,tr.y+1)
	if ok.call(tc) and (world.gt(tc.x,tc.y)>0 or not world.obj_at(tc.x,tc.y).is_empty()): return tc
	if ok.call(tc) and world.gw(tc.x,tc.y)>0 and Input.is_physical_key_pressed(KEY_X): return tc
	var a:=pl.p; var d:=mouse-a; var n:=int(minf(d.length(),100)/5)
	for i in n: var q:=a+d.normalized()*i*5; var c:=Vector2i(floori(q.x/16),floori(q.y/16)); if world.gt(c.x,c.y)>0: return c
	return Vector2i(-1,-1)
func best_axe()->int: 
	var b:=0
	for s in pl.inv: if s and D.items[s.id].has("axe"): b=maxi(b,D.items[s.id].axe)
	return b
func mine(tc0:Vector2i,it:Dictionary,_p)->void:
	var tc:=smart(tc0); if tc.x<0: return
	var o:=world.obj_at(tc.x,tc.y); var c:=Vector2(tc)*16+Vector2(8,8)
	if not o.is_empty(): hit_obj(o,it); return
	var t:=world.gt(tc.x,tc.y)
	if t==0: # 拆墙
		if world.gw(tc.x,tc.y)>0 and tc.y>2: var w:=world.gw(tc.x,tc.y); world.set_w(tc.x,tc.y,0); Snd.at("dig_stone",c,pl.p,-6); if D.items.has("w_"+D.TN[w]): drop("w_"+D.TN[w],1,c)
		return
	if not it.has("pick") and not t in [19,20,21,40]: return
	hit_tile(tc.x,tc.y,float(it.get("pick",it.get("axe",20))))
func hit_tile(x:int,y:int,pw:float,force:=false)->void:
	var t:=world.gt(x,y); if t==0 or x<26 or x>=World.W-26 or y>=World.H-8: return
	var th:Array=D.THP[t] if t<36 else [20,0]; var c:=Vector2(x*16+8,y*16+8)
	for a in [Vector2i(x,y-1)]: var ob:=world.obj_at(a.x,a.y); if not ob.is_empty() and (D.objs.get(ob.k,{}).get("fix",false) or ob.k=="tree"): if not force: toast("上面的东西还压着它。") if randf()<.2 else null; return
	if pw<th[1]:
		Snd.at("dig_stone",c,pl.p,-3,1.7); for i in 3: part(c,Vector2(randf_range(-80,80),randf_range(-90,0)),Color(1,.95,.7),.25,1.5,true)
		if clock-flags.get("tw",-9.0)>4: flags["tw"]=clock; toast("%s太硬了，手里的镐还敲不动它。"%D.tname(t))
		return
	var i:=y*World.W+x; var d:Array=world.dmg.get(i,[0.0,5.0]); d[0]+=pw; d[1]=5.0; world.dmg[i]=d
	Snd.at("dig_dirt" if t in [1,4,6,8,22,3] else ("chop" if t in [19,20,21,40] else ("dig_stone" if randf()<.5 else "dig_stone2")),c,pl.p,-4); var col:Color=world.mcol[t] if t<36 else Color(.5,.35,.2)
	for k in 4: part(c+Vector2(randf_range(-7,7),randf_range(-7,7)),Vector2(randf_range(-70,70),randf_range(-110,-10)),col*randf_range(.8,1.5),.5,2)
	if d[0]>=th[0]: break_tile(x,y)
	else: world.px(x,y)
func break_tile(x:int,y:int,dropit:=true)->void:
	var t:=world.gt(x,y); var c:=Vector2(x*16+8,y*16+8); var col:Color=world.mcol[t] if t<36 else Color(.5,.35,.2); world.set_t(x,y,0)
	for k in 7: part(c+Vector2(randf_range(-7,7),randf_range(-7,7)),Vector2(randf_range(-90,90),randf_range(-140,20)),col*randf_range(.8,1.6),.7,randf_range(2,3.5))
	Snd.at("break",c,pl.p,-9,1.3); if dropit: drop(D.tdrop(t),1,c); stats["mine"]=stats.get("mine",0)+1
	if t>=24: Snd.at("crystal",c,pl.p,-10,1.4)
	for q in [Vector2i(x,y-1),Vector2i(x,y+1),Vector2i(x-1,y),Vector2i(x+1,y)]: # 失去依托的摆件掉落
		var o:=world.obj_at(q.x,q.y); if o.is_empty() or D.objs.get(o.k,{}).get("fix",false): continue
		if o.k=="deco": kill_obj(o); continue
		if q.y==y-1 or D.objs.get(o.k,{}).get("any",false): if not supported(o): kill_obj(o)
func supported(o:Dictionary)->bool:
	if D.objs.get(o.k,{}).get("any",false): return world.gw(o.x,o.y)>0 or world.solid(o.x,o.y+1) or world.solid(o.x-1,o.y) or world.solid(o.x+1,o.y) or world.solid(o.x,o.y-1) or world.gt(o.x,o.y+1)==40
	for a in range(o.x,o.x+o.w): if world.solid(a,o.y+o.h) or world.gt(a,o.y+o.h)==40: return true
	return not world.obj_at(o.x,o.y+o.h).is_empty()
func hit_obj(o:Dictionary,it:Dictionary)->void:
	var d:Dictionary=D.objs.get(o.k,{}); if d.get("fix",false): return
	var c:=Vector2((o.x+o.w*.5)*16,(o.y+o.h*.5)*16)
	if o.k=="tree":
		var ax:=maxi(it.get("axe",0),best_axe()); if ax==0: toast("要有一把斧子才行。"); return
		o.hp-=ax*.62; o["sh"]=1.0; Snd.at("chop",c,pl.p); for i in 5: part(c+Vector2(randf_range(-6,6),randf_range(-10,10)),Vector2(randf_range(-90,90),randf_range(-90,0)),Color(.6,.42,.25),.5,2)
		if o.hp<=0: kill_obj(o)
		return
	if d.has("pick") and it.get("pick",0)<d.pick: toast("镐尖在上面滑开了，得换一把更硬的。"); return
	if o.has("inv") and o.inv.any(func(s): return s!=null): toast("里面还有东西，先拿出来吧。"); return
	o["hp"]=o.get("hp",d.get("hp",20))-maxf(18,it.get("pick",it.get("axe",20))); o["hit"]=3; Snd.at("dig_stone" if d.has("pick") or o.k in ["furnace","anvil","grave","pillar","shrine"] else "chop",c,pl.p,-4)
	if o.hp<=0: kill_obj(o)
func kill_obj(o:Dictionary)->void:
	var d:Dictionary=D.objs.get(o.k,{}); var c:=Vector2((o.x+o.w*.5)*16,(o.y+o.h*.5)*16); if not world.objs.has(o.id): return
	world.del_obj(o.id)
	if o.k=="tree":
		Snd.at("treefall",c,pl.p,-4); var n:=randi_range(10,16); var mt:="wood" if o.sp!="shroom" else "spore"; if o.sp=="shroom": n=randi_range(4,8)
		if o.sp=="cactus": n=5
		for i in 4: drop(mt,ceili(n/4.0),c+Vector2(randf_range(-10,10),-i*18))
		if o.sp in ["oak","birch"] and randf()<.3: drop("mushroom",1,c)
		for i in 26: part(c+Vector2(randf_range(-30,30),randf_range(-80,0)),Vector2(randf_range(-40,40),randf_range(-20,40)),Color(.35,.6,.3) if o.sp in ["oak","birch","spruce"] else Color(.8,.85,.95),1.2,3,false,60)
		stats["tree"]=stats.get("tree",0)+1; return
	for i in 8: part(c+Vector2(randf_range(-8,8)*o.w,randf_range(-8,8)),Vector2(randf_range(-90,90),randf_range(-140,-10)),Color(.6,.45,.3) if not d.has("pick") else Color(d.light[0],d.light[1],d.light[2]),.7,2.5,d.has("pick"))
	if o.k=="deco":
		if o.s in ["d_agaric","d_honey","d_ceps"] or (o.s.begins_with("shroom") and randf()<.5): drop("mushroom",1,c)
		Snd.at("slime",c,pl.p,-16,1.5); return
	Snd.at("crystal" if d.has("pick") else "break",c,pl.p,-3)
	if d.has("drop"): drop(d.drop[0],d.drop[1],c)
	elif d.get("loot",false): _potloot(c)
	elif D.items.has("o_"+o.k): drop("o_"+o.k,1,c)
	if o.k=="door": pass
func _potloot(c:Vector2)->void:
	var r:=randf(); var z:=int(clampf((c.y/16-150)/160,0,3)); drop("coin",randi_range(3,9)*(z+1),c)
	if pl.hp<pl.maxhp()*.6 and randf()<.5: drop("p_heal",1,c)
	elif r<.22: drop("o_torch",randi_range(3,7),c)
	elif r<.36: drop("arrow",randi_range(8,20),c)
	elif r<.44: drop("bomb",randi_range(1,2),c)
	elif r<.52: drop(["p_heal","p_mana","p_light","p_iron"][randi()%4],1,c)
	elif r<.58: drop("silk",randi_range(1,3),c)
func smash(b:Rect2)->void:
	for y in range(floori(b.position.y/16),floori(b.end.y/16)+1): for x in range(floori(b.position.x/16),floori(b.end.x/16)+1):
		var o:=world.obj_at(x,y); if not o.is_empty() and (o.k in ["barrel","crate","deco","rubble","skull","ribcage","crys_small"]) and (o.k!="deco" or not o.s in ["d_stump","d_log","d_rock0","d_rock1","d_rock2"]) and not o.has("mine"): kill_obj(o)
func fit(tc:Vector2i,it:Dictionary)->Array: # 家具摆放位置：[左上角, 能否放, 原因]
	var d:Dictionary=D.objs[it.obj]; var pc:=Vector2i(floori(pl.p.x/16),floori(pl.p.y/16)); var o0:=Vector2i((d.w-1)/2,d.h-1)
	tc=Vector2i(clampi(tc.x,pc.x-6,pc.x+6),clampi(tc.y,pc.y-6,pc.y+6)) # 指得太远时放在够得着的边上
	var L:=[]
	if it.obj=="door":
		for dx in [0,1,-1]: for k in range(0,6): if world.solid(tc.x+dx,tc.y+1+k) or world.gt(tc.x+dx,tc.y+1+k)==40: L.append(Vector2i(tc.x+dx,tc.y+k-2)); break
	elif d.get("any",false):
		for a in range(-2,3): for b in range(-2,3): L.append(tc+Vector2i(a,b))
		L.sort_custom(func(u,v): return (Vector2(u-tc).length()+Vector2(u-pc).length()*.01)<(Vector2(v-tc).length()+Vector2(v-pc).length()*.01))
	else:
		for dx in [0,1,-1,2,-2]: for dy in [0,1,-1,2,-2,3,-3,4,5,6]: L.append(tc-o0+Vector2i(dx,dy))
	for q in L:
		if world.can_obj(it.obj,q.x,q.y) and q.x>27 and q.x+d.w<World.W-28 and absi(q.y+d.h-1-pc.y)<9: return [q,true,""]
	return [tc-o0,false,"这里没有可以插火把的地方，靠着墙面或地面试试" if d.get("any",false) else ("门要装在三格高的空当里" if it.obj=="door" else "需要一块平整的空地")]
func to_hand(id:String)->bool: # 把物品换到快捷栏并拿在手上
	var i:=-1
	for k in pl.inv.size(): if pl.inv[k] and pl.inv[k].id==id: i=k; break
	if i<0: return false
	if i>=10:
		var j:=-1
		for k in 10: if pl.inv[k]==null: j=k; break
		if j<0: for k in range(9,-1,-1): if not D.items[pl.inv[k].id].t in ["tool","weapon","use"]: j=k; break
		if j<0: j=9
		var o=pl.inv[j]; pl.inv[j]=pl.inv[i]; pl.inv[i]=o; i=j
	pl.sel=i; return true
func why(tc:Vector2i,it:Dictionary)->String: # 方块放不下的原因
	if (Vector2(tc)*16+Vector2(8,8)-pl.p).length()>104: return "太远了，走近一点"
	if it.t=="wall": return "这里已经有背景墙了" if world.gw(tc.x,tc.y)>0 else "背景墙要挨着别的墙或方块铺"
	if world.gt(tc.x,tc.y)>0: return ""
	if not world.obj_at(tc.x,tc.y).is_empty(): return "这里已经放了东西"
	if Rect2(tc.x*16,tc.y*16,16,16).intersects(Rect2(pl.p-Vector2(6,18),Vector2(12,36))): return "你正站在这个位置上"
	return "方块要挨着别的方块或背景墙放"
func place(tc:Vector2i,it:Dictionary,p)->bool:
	var W:=World.W; var x:=tc.x; var y:=tc.y; if not world.inb(x,y) or x<27 or x>W-28 or y>World.H-10 or y<3: return false
	if it.t=="wall":
		if world.gw(x,y)>0: return false
		if world.gw(x-1,y)+world.gw(x+1,y)+world.gw(x,y-1)+world.gw(x,y+1)==0 and not (world.solid(x-1,y) or world.solid(x+1,y) or world.solid(x,y-1) or world.solid(x,y+1)): return false
		world.set_w(x,y,it.wall); pl.take(it.id,1); Snd.play("place",-10,1.2); return true
	if it.t=="tile":
		if world.gt(x,y)>0: return false
		var o:=world.obj_at(x,y)
		if not o.is_empty():
			if o.k!="deco": return false
			kill_obj(o)
		var ok:=world.gw(x,y)>0; for d in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]: if world.gt(x+d.x,y+d.y)>0: ok=true
		if not ok: return false
		if it.tile!=40:
			var r:=Rect2(x*16,y*16,16,16); if r.intersects(Rect2(pl.p-Vector2(6,18),Vector2(12,36))): return false
			for e in enemies: if r.intersects(e.box()): return false
		world.set_t(x,y,it.tile); pl.take(it.id,1); Snd.play("place",-6); stats["place"]=stats.get("place",0)+1; return true
	var d:Dictionary=D.objs[it.obj]; var ft:=fit(tc,it); if not ft[1]: return false
	var q:Vector2i=ft[0]
	for b in range(q.y,q.y+d.h): for a in range(q.x,q.x+d.w): var o2:=world.obj_at(a,b); if not o2.is_empty(): kill_obj(o2)
	var ex:={"mine":true}; if d.get("chest",false): ex["inv"]=[]; 
	world.add_obj(it.obj,q.x,q.y,d.w,d.h,ex); pl.take(it.id,1); Snd.play("place",-2,.8); npc_t=minf(npc_t,1.5); stats["p_"+it.obj]=true; return true
# ================= 互动 =================
func _usable(o:Dictionary)->bool: var d:Dictionary=D.objs.get(o.k,{}); return d.get("chest",false) or d.get("door",false) or d.has("st") or d.get("bed",false) or o.k in ["tower","altar","telescope"] or o.has("text")
func hover_obj()->Dictionary:
	var o:=world.obj_at(floori(mouse.x/16),floori(mouse.y/16)); if o.is_empty(): return {}
	if Vector2((o.x+o.w*.5)*16,(o.y+o.h*.5)*16).distance_to(pl.p)>130+o.h*6: return {}
	return o
func hover_npc()->Dictionary:
	for n in npcs: if Rect2(n.p-Vector2(12,22),Vector2(24,44)).has_point(mouse) and n.p.distance_to(pl.p)<130: return n
	return {}
func interact(key:=false)->void:
	var n:=hover_npc(); if not n.is_empty(): ui.talk(n); return
	var o:=hover_obj()
	if key and (o.is_empty() or not _usable(o)): # 按 F 时不必用鼠标对准
		var b:=62.0; o={}
		for q in npcs: if q.p.distance_to(pl.p)<b: b=q.p.distance_to(pl.p); n=q
		if not n.is_empty(): ui.talk(n); return
		for q in world.near_obj(pl.p,5): var ds=Vector2((q.x+q.w*.5)*16,(q.y+q.h)*16-16).distance_to(pl.p)-q.w*8; if _usable(q) and ds<b: b=ds; o=q
	if o.is_empty(): return
	var d:Dictionary=D.objs.get(o.k,{})
	if d.get("chest",false):
		if not o.has("inv"): o["inv"]=[]
		var v:Array=o.inv; for i in v.size(): if v[i] is Array: v[i]={"id":v[i][0],"c":v[i][1],"pre":(randi()%9+1 if D.items.get(v[i][0],{}).get("t","")=="weapon" else 0)}
		for i in range(v.size()-1,-1,-1): if v[i] and v[i].id=="coin": pl.coins+=v[i].c; Snd.play("coin"); num(pl.p-Vector2(0,30),"+%d"%v[i].c,Color(1,.85,.4)); v.remove_at(i)
		while v.size()<30: v.append(null)
		if o.get("wild",false): o.wild=false; stats["chest"]=stats.get("chest",0)+1
		ui.open_chest(o); Snd.play("chest")
	elif d.get("door",false):
		if o.get("open",false):
			if Rect2(o.x*16,o.y*16,16,48).intersects(Rect2(pl.p-Vector2(7,19),Vector2(14,38))): return
		o["open"]=not o.get("open",false); o.erase("ot"); o.erase("bash"); Snd.play("door",-4)
	elif d.has("st"): ui.open_inv()
	elif d.get("bed",false):
		pl.bed=Vector2i(o.x+1,o.y+o.h); toast("以后你会在这里醒来。"); if is_night() and bosses.is_empty() and not night_event: flags["sleep"]=true
	elif o.k=="tower": use_tower()
	elif o.k=="altar": use_altar(o)
	elif o.has("text"): ui.note("木牌" if o.k=="sign" else "墓碑",o.text)
	elif o.k=="telescope": toast(["望远镜里只有云。再等等看。","很远的地方有一点光，眨了一下就不见了。","你看见了自己来时的路。"][randi()%3])
	elif o.k=="well": toast("水面上映着你的脸，还有塔上的灯。")
func use_tower()->void:
	for i in 5: if not embers[i] and pl.count("flame%d"%(i+1))>0:
		pl.take("flame%d"%(i+1),1); embers[i]=true; towerfx=4.0; shake(8); Snd.play("ember",2); Snd.play("fanfare"); Snd.play("bell",0,.9); var t:=Vector2(world.sites.tower)*16-Vector2(0,190)
		for k in 5: ring(t,FC[i],200.0+k*160,.8+k*.4)
		for k in 60: part(t,Vector2.from_angle(randf()*TAU)*randf_range(30,260),FC[i],1.8,3,true,-20)
		ui.banner(D.EMBERS[i][1]+"归位",["塔身亮起了第一圈灯。远处的雪原上，似乎有门开了。","灯光更白了一些。地下的荧菌跟着一明一暗。","光照进了更深的石头里，晶石开始回应它。","整座山谷都听见了那一声钟响。最底下的东西也听见了。","五枚火种聚齐了。今夜，会有东西循着光找过来。"][i],FC[i])
		if i==4: world.seed_ore(32,420,300,785); toast("曜日石从深处的岩层里长了出来。")
		pl.buffs["blessing"]=600.0; pl.hp=pl.maxhp(); npc_t=2; save_t=8; return
	if n_embers()==5 and not flags.get("eater",false) or (n_embers()==5 and won):
		if is_night(): toast("需要一盏熄灭的灯，才能把它引来。用余烬、曜日锭和旧提灯可以做出来。")
		else: toast("塔在等夜晚。")
		return
	pl.buffs["blessing"]=300.0; toast(["塔里只剩一点余温。火种一共有五枚，都散落在外面。","塔上的火跳了一下，像是在看你。"][mini(1,n_embers())])
const SK := [20,24,28,34,40]
func use_altar(o:Dictionary)->void:
	var i:int=o.boss; if bosses.size()>0: return
	if i>0 and not embers[i-1] and not won: ui.note("沉睡的祭坛","祭坛上落着厚厚的灰，摸上去是冷的。\n也许要等塔上再亮一圈灯，它才会醒来。"); return
	if boss_kills.get(D.BORDER[i],0)>0: ui.note("空祭坛","它已经不在这里了。\n如果还想再见它一面，需要带上合适的贡品。"); return
	ui.ask(["一座长满青苔的石坛，缝隙里渗出绿色的黏液。\n底下有什么东西在缓慢地翻身。","墓室正中立着一座石坛，上面刻满了守灯人的名字。\n有脚步声停在你身后不远的地方。","石坛已经和菌丝长在了一起。\n把手放上去时，整片菌林都暗了一下。","晶石环绕着石坛，彼此轻声共鸣。\n洞顶有碎屑落下来。","石坛烫得无法触碰。\n熔岩下面，有一个很长的影子正在游动。"][i],"唤醒它",func(): summon(D.BORDER[i],false))
func summon(k:String,item:bool)->bool:
	if bosses.size()>0: toast("现在不是时候。"); return false
	var z:=zone_at(pl.p); var ok:=true
	if item:
		match k:
			"king": ok=z in ["forest","snow","desert"]
			"keeper": ok=z=="ice" 
			"myco": ok=z=="fungus"
			"golem": ok=z=="crystal"
			"worm": ok=z=="magma"
			"eater": ok=n_embers()==5 and is_night() and absf(pl.p.x-world.sites.tower.x*16)<1000 and z=="forest"
		if not ok: toast("这里没有回应。贡品的说明上写着该去的地方。" if k!="eater" else "要等到夜里，站在长明塔下。"); return false
	var at:Vector2=Vector2(world.sites[k])*16 if not item or k=="eater" else pl.p; bosses.append(load("res://src/boss.gd").new(self,k,at)); enemies=enemies.filter(func(e): return e.p.distance_to(pl.p)>900)
	Snd.play("roar",2,.8); shake(12); ui.banner(D.bosses[k].n,"",Color(1,.5,.4)); _music(); return true
func recall()->void:
	if bosses.size()>0: toast("镜子里一片漆黑。它不肯放你走。"); return
	fx("8",pl.p,1.2); Snd.play("magic"); pl.pos_reset(world.spawn); snap_cam(); fx("8",pl.p,1.2)
func read_letter()->void:
	var left:=[]; for i in D.LETTERS.size(): if not i in letters: left.append(i)
	if left.is_empty(): toast("纸上的字已经读不出来了。"); pl.coins+=100; return
	var i:int=left[0]; letters.append(i); ui.note(D.LETTERS[i][0],D.LETTERS[i][1])
# ================= 掉落 =================
func drop(id:String,c:int,p:Vector2,v:=Vector2.INF,pre:=0)->void:
	if c<=0: return
	drops.append({"id":id,"c":c,"p":p,"v":v if v!=Vector2.INF else Vector2(randf_range(-60,60),randf_range(-150,-60)),"t":0.0,"pre":pre})
	if drops.size()>260: drops.pop_front()
func _drops(dt:float)->void:
	var mr:float=44.0+pl.st.magnet; var i:=0
	while i<drops.size():
		var d:Dictionary=drops[i]; d.t+=dt; var dv:Vector2=pl.p-d.p; var l:=dv.length()
		if pl.dead<=0 and d.t>.35 and l<mr and (d.id=="coin" or _fits(d.id)):
			d.v=dv.normalized()*(240+d.t*60); d.p+=d.v*dt
			if l<14:
				if d.id=="coin": pl.coins+=d.c; Snd.play("coin",-8); ui.picked("coin",d.c)
				else: var left:=pl.add(d.id,d.c,d.pre); Snd.play("pickup",-8,1.1); if left>0: d.c=left; d.t=-2; i+=1; continue
				drops.remove_at(i); continue
		else:
			d.v.y=minf(d.v.y+700*dt,400); if world.liq_at(d.p)==1: d.v.y=minf(d.v.y,30)
			var r:=world.move(d.p,d.v,4,6,dt); d.p=r.p; d.v=r.v; if r.floor: d.v.x*=pow(.01,dt)
			if world.liq_at(d.p)==2 and D.items.get(d.id,{}).get("r",0)<2 and d.id!="coin": drops.remove_at(i); fx("9",d.p,.4); continue
		if d.t>420: drops.remove_at(i); continue
		i+=1
func _fits(id:String)->bool:
	for s in pl.inv: if s==null or (s.id==id and s.c<D.items[id].stack): return true
	return false
# ================= 投射物 =================
const PT := {
 "arrow":{"icon":"arrow","g":260,"r":5},"farrow":{"icon":"arrow","g":220,"r":5,"lc":Color(1,.6,.2),"fire":true},"crysarrow":{"icon":"arrow","g":160,"r":5,"lc":Color(.6,.3,.9),"split":"shard_p"},"earrow":{"icon":"arrow","g":180,"r":5},"dagger":{"icon":"dagger","g":340,"r":6,"spin":true},"bomb":{"icon":"bomb","g":620,"r":6,"bounce":.45,"life":1.8,"boom":70,"spin":true},
 "spark":{"fx":4,"sc":.42,"lc":Color(.5,.6,1),"r":7,"hit":"4"},"icebolt":{"fx":3,"sc":.5,"ro":-2.1,"lc":Color(.4,.8,1),"r":8,"chill":true,"hit":"3"},"sporebolt":{"orb":6,"lc":Color(.3,1,.7),"r":8,"hit":"8","pierce":1},"crysbolt":{"fx":1,"sc":.5,"lc":Color(.75,.45,1),"r":8,"pierce":2,"hit":"1"},"firebolt":{"fx":9,"sc":.7,"ro":-1.57,"lc":Color(1,.5,.2),"r":9,"boom":46,"fire":true,"hit":"boom"},"dawnbolt":{"fx":7,"sc":.55,"lc":Color(1,.9,.6),"r":14,"pierce":4,"boom":40},"homing":{"orb":5,"lc":Color(.4,1,.6),"r":7,"home":7.0,"life":2.6},"homingdark":{"orb":7,"lc":Color(.7,.4,1),"r":9,"home":9.0,"life":2.6,"pierce":1},
 "frostwave":{"fx":3,"sc":.6,"ro":-2.1,"lc":Color(.4,.8,1),"r":10,"life":.45,"chill":true},"crystalwave":{"fx":1,"sc":.7,"lc":Color(.75,.45,1),"r":12,"life":.55,"pierce":2},"emberwave":{"fx":9,"sc":.9,"ro":-1.57,"lc":Color(1,.5,.2),"r":13,"life":.55,"pierce":3,"fire":true},"dawnwave":{"fx":7,"sc":.8,"lc":Color(1,.9,.6),"r":18,"life":.8,"pierce":6},"gelshot":{"orb":7,"lc":Color(.4,.9,.5),"r":8,"g":420,"bounce":.7,"life":1.8,"pierce":1},"soulwave":{"fx":5,"sc":.7,"ro":1.57,"lc":Color(.7,.9,1),"r":16,"life":.7,"pierce":5,"ghost":true},"darkwave":{"fx":2,"sc":.8,"lc":Color(.7,.3,1),"r":18,"life":.9,"pierce":8,"ghost":true},
 "shard_p":{"orb":3,"lc":Color(.7,.4,1),"r":5,"g":300,"life":.6},"spore":{"orb":6,"lc":Color(.4,1,.6),"r":7,"g":240,"poison":true},"shardlet":{"orb":5,"lc":Color(.75,.45,1),"r":6},"fireball":{"fx":9,"sc":.6,"ro":-1.57,"lc":Color(1,.5,.2),"r":7,"fire":true},"bolt":{"fx":4,"sc":.42,"lc":Color(.7,.5,1),"r":6,"ghost":true,"life":3.5},"gelb":{"orb":8,"lc":Color(.4,.9,.5),"r":9,"g":420},"soul":{"fx":5,"sc":.55,"ro":1.57,"lc":Color(.6,.85,1),"r":9,"ghost":true,"life":4.0},"sporeh":{"orb":7,"lc":Color(.4,1,.7),"r":8,"home":1.7,"life":4.5,"ghost":true,"poison":true},"crysfall":{"orb":8,"lc":Color(.75,.45,1),"r":10,"g":520,"brk":true},"embrain":{"fx":9,"sc":.8,"ro":-1.57,"lc":Color(1,.5,.2),"r":9,"g":200,"fire":true},"darkorb":{"fx":2,"sc":.5,"lc":Color(.6,.25,.9),"r":10,"ghost":true,"life":6.0},"darkhome":{"fx":2,"sc":.55,"lc":Color(.9,.25,.5),"r":10,"ghost":true,"life":4.0,"home":1.9},"wave":{"fx":5,"sc":.75,"ro":-1.57,"lc":Color(1,.8,.5),"r":14,"ghost":true,"life":1.3,"up":true}}
func shoot(k:String,p:Vector2,v:Vector2,dmg:float,mine_:bool,ex:={})->Dictionary:
	var q:={"k":k,"p":p,"v":v,"dmg":dmg,"m":mine_,"t":0.0,"life":3.5,"r":6,"g":0.0,"pierce":0,"hits":{},"crit":4,"kb":100.0}; q.merge(PT[k],true); q.merge(ex,true); projs.append(q); if projs.size()>260: projs.pop_front()
	return q
func _projs(dt:float)->void:
	var i:=0
	while i<projs.size():
		var q:Dictionary=projs[i]; q.t+=dt; var die:bool=q.t>q.life; q.v.y+=q.g*dt
		if q.has("home"):
			var tg=null
			if q.m:
				var bd:=420.0; for e in enemies: if e.k!="bunny": var d:float=e.p.distance_to(q.p); if d<bd: bd=d; tg=e.p
				for b in bosses: var d:float=b.p.distance_to(q.p); if d<bd+80: bd=d; tg=b.p
			elif q.t<q.life-1.0: tg=pl.p
			if tg!=null: var sp:float=q.v.length(); q.v=q.v.lerp((tg-q.p).normalized()*sp,minf(1,dt*q.home)).normalized()*sp
		q.p+=q.v*dt
		if q.has("lc") and randf()<dt*24: part(q.p,q.v*-.1+Vector2(randf_range(-20,20),randf_range(-20,20)),q.lc,.4,2,true)
		if not die and not q.get("ghost",false) and world.solid(floori(q.p.x/16),floori(q.p.y/16)):
			if q.has("bounce"):
				q.p-=q.v*dt; if world.solid(floori((q.p.x+q.v.x*dt*1.5)/16),floori(q.p.y/16)): q.v.x*=-q.bounce
				else: q.v.y*=-q.bounce; q.v.x*=.8
			else: die=true; if q.k in ["arrow","crysarrow"] and randf()<.4: drop("arrow",1,q.p-q.v*dt,Vector2.ZERO)
		if not die:
			var b:=Rect2(q.p-Vector2(q.r,q.r),Vector2(q.r,q.r)*2)
			if q.m:
				for e in enemies: if not q.hits.has(e) and b.intersects(e.box()):
					q.hits[e]=true; hit_enemy(e,q.dmg,q.v.normalized()*q.kb+Vector2(0,-50),randf()*100<q.crit,q.get("fire",false),q.get("chill",false)); if q.has("split"): _split(q)
					if q.hits.size()>q.pierce: die=true; break
				if not die: for bo in bosses:
					var hit:=false
					for h in bo.boxes(): if b.intersects(h[0]) and not q.hits.has(bo):
						q.hits[bo]=true; hit_boss(bo,q.dmg*h[1],q.p,randf()*100<q.crit); if q.has("split"): _split(q)
						hit=true; break
					if hit and q.hits.size()>q.pierce: die=true; break
			elif b.intersects(Rect2(pl.p-Vector2(6,17),Vector2(12,35))):
				if pl.hurt(q.dmg,q.p-q.v*.1):
					if q.get("fire",false) and not pl.st.noburn: pl.buffs["burn"]=3.0
					if q.get("poison",false): pl.buffs["poison"]=4.0
					if q.get("chill",false): pl.buffs["chill"]=3.0
					die=true
		if die:
			if q.has("boom") : boom(q.p,q.boom,q.dmg,q.m,q.k=="bomb")
			elif q.get("hit","")!="": fx(q.hit,q.p,.5,Color.WHITE,.25)
			if q.has("lc"): light_fx(q.p,q.lc,.2); for k in 6: part(q.p,Vector2.from_angle(randf()*TAU)*randf_range(20,110),q.lc,.4,2,true)
			projs.erase(q); continue
		i+=1
func _split(q:Dictionary)->void: for k in 4: shoot("shard_p",q.p,Vector2.from_angle(randf()*TAU)*230,q.dmg*.35,true,{"hits":q.hits.duplicate()})
func boom(p:Vector2,r:float,dmg:float,mine_:bool,terr:=false)->void:
	fx("boom",p,r/34.0,Color.WHITE,.45); light_fx(p,Color(1,.7,.35),.4); Snd.at("explode",p,pl.p,0 if terr else -10,1.0 if terr else 1.5); if terr: shake(10)
	for i in 14: part(p,Vector2.from_angle(randf()*TAU)*randf_range(40,220),Color(1,.6,.25),.6,3,true)
	if mine_: for e in enemies: if e.p.distance_to(p)<r+14: hit_enemy(e,dmg,(e.p-p).normalized()*260,false,true)
	if mine_: for b in bosses: if b.p.distance_to(p)<r+50: hit_boss(b,dmg*.8,p,false)
	if (terr or not mine_) and pl.p.distance_to(p)<r: pl.hurt(dmg*(.5 if mine_ else 1.0),p,"爆炸的火光吞没了你。")
	if terr:
		var cx:=int(p.x/16); var cy:=int(p.y/16)
		for y in range(cy-4,cy+5): for x in range(cx-4,cx+5): if Vector2(x-cx,y-cy).length()<4.2 and world.inb(x,y):
			var t:=world.gt(x,y); var o:=world.obj_at(x,y); if not o.is_empty() and (o.k in ["barrel","crate","deco","rubble"]): kill_obj(o)
			if t>0 and x>27 and x<World.W-28 and y<World.H-9 and (t>=36 or D.THP[t][1]<=70): var up:=world.obj_at(x,y-1); if up.is_empty() or not (D.objs.get(up.k,{}).get("fix",false) or up.k=="tree"): break_tile(x,y,randf()<.75 or t>=24)
# ================= 敌人 =================
class En extends RefCounted:
	var k; var p; var v:=Vector2.ZERO; var hp; var mhp; var f:=1; var t:=0.0; var an:="idle"; var at:=0.0; var fl:=0.0; var fire:=0.0; var chill:=0.0; var fl_:=false; var cd:=1.0; var sq:=Vector2.ONE; var al:=1.0; var elite:=false; var dmg:=0.0; var df:=0.0; var st:=0; var kb:=0.0
	func box()->Rect2: var d:Dictionary=D.ene[k]; var s:=1.3 if elite else 1.0; return Rect2(p-Vector2(d.w,d.h)*.5*s,Vector2(d.w,d.h)*s)
	func _get(n): return null
func mk(k:String,p:Vector2,el:=false)->En:
	var e:=En.new(); var d:Dictionary=D.ene[k]; e.k=k; e.p=p; var s:=1.0+ng*.45+(.25 if won else 0.0); if night_event: s*=1.15
	e.elite=el; if el: s*=2.6
	e.hp=d.hp*s; e.mhp=e.hp; e.dmg=d.dmg*(1+ng*.28)*(1.25 if el else 1.0); e.df=d.def*(1+ng*.3); e.t=randf()*2; e.cd=randf_range(.6,1.6); return e
const SP := {"forest":[["slime",6],["bunny",3],["frog",2]],"forestn":[["slime",3],["wraith",5],["skel",4],["bat",2]],"snow":[["slimefrost",6],["bunny",2]],"snown":[["ghost",4],["yeti",3],["slimefrost",3]],"desert":[["raider",3],["slime",2],["moth",3]],"desertn":[["raider",4],["moth",4],["skelrog",3]],"cave":[["bat",4],["skel",4],["slime",3],["skelrog",2]],"ice":[["slimefrost",3],["ghost",3],["yeti",3],["frostwar",2],["skelmage",2]],"sand":[["raider",4],["moth",4],["skelwar",3],["skelrog",2]],"fungus":[["shroom",4],["shroombig",3],["myco",4],["bat",2]],"crystal":[["slimecrys",4],["squid",4],["skelwar",2],["skelmage",2]],"magma":[["slimeember",3],["drake",4],["imp",3],["embermage",3]],"sky":[["moth",4],["ghost",1]]}
func _spawns()->void:
	if bosses.size()>0 or pl.dead>0: return
	enemies=enemies.filter(func(e): return e.p.distance_to(pl.p)<1500 or e.hp<=0)
	var z:=zone; if z=="": return
	var surf:=z in ["forest","snow","desert"]; var n:=is_night(); var cap:=5 if surf and not n else 8; var ch:=.10 if surf and not n else .20
	if z in ["magma","crystal"]: cap=9
	if night_event and surf: cap=16; ch=.7
	if surf and absf(pl.p.x-world.spawn.x*16)<520 and not night_event: cap=2 if n_embers()>0 else 3; ch*=.45
	if day==1 and time<.6 and surf: ch*=.6
	if ui.tut() in ["move","wood","bench","put","near"] and surf and not n: return
	if enemies.size()>=cap or randf()>ch*(1.0+(cap-enemies.size())*.12): return
	var tb:Array=SP.get(z+("n" if surf and n else ""),SP.cave); var tot:=0; for q in tb: tot+=q[1]
	var r:=randi()%tot; var k:=""; for q in tb: r-=q[1]; if r<0: k=q[0]; break
	for tr in 24:
		var sx:=1 if randf()<.5 else -1; var x:=int(pl.p.x/16)+sx*randi_range(int(view.x/32)+3,int(view.x/32)+16); var y:=int(pl.p.y/16)+randi_range(-16,16)
		if not surf and randf()<.4: x=int(pl.p.x/16)+randi_range(-30,30); y=int(pl.p.y/16)+(1 if randf()<.5 else -1)*randi_range(int(view.y/32)+3,int(view.y/32)+12)
		if x<32 or x>World.W-32 or y<4 or y>World.H-12: continue
		var fl:bool=D.ene[k].ai in ["fly","flyshoot","ghost"]
		if world.solid(x,y) or safe.has(Vector2i(x,y)): continue
		if not fl: while y<World.H-10 and not world.solid(x,y+1): y+=1
		if safe.has(Vector2i(x,y)) or world.solid(x,y-1) or world.solid(x,y-2) or world.liq[y*World.W+x]>0: continue
		if world.gw(x,y) in D.STRAIGHT and D.NPCS and absi(x-1000)<60: continue
		var pp:=Vector2(x*16+8,(y+1)*16-D.ene[k].h*.5-1); if pp.distance_to(pl.p)<view.x*.42 and absf(pp.y-pl.p.y)<view.y*.5: continue
		var lit_:=false; for o in world.near_obj(pp,7): if D.objs.get(o.k,{}).has("light") and o.get("mine",false): lit_=true
		if lit_ and randf()<.75: continue
		enemies.append(mk(k,pp,randf()<.035+.02*ng and k!="bunny")); return
func hit_enemy(e,dmg:float,kb:Vector2,crit:bool,fire:=false,chill:=false)->void:
	if e.hp<=0: return
	var x:=maxf(1,dmg*randf_range(.87,1.15)*(2.0 if crit else 1.0)-e.df*.5); e.hp-=x; e.fl=.09; num(e.p-Vector2(0,D.ene[e.k].h*.5),str(int(x)),Color(1,.75,.2) if crit else Color(1,.95,.85),1.5 if crit else 1.0)
	var kr:=.35 if D.ene[e.k].w>28 or e.elite else 1.0; if kb!=Vector2.ZERO: e.v=kb*kr*(1.35 if crit else 1.0); e.kb=.16
	if fire: e.fire=4.0
	if chill: e.chill=3.0
	Snd.at("hit" if randf()<.5 else "hit2",e.p,pl.p,-5,1.1); if D.ene[e.k].has("snd") and randf()<.4: Snd.at(D.ene[e.k].snd,e.p,pl.p,-9)
	fx("10",e.p,.35 if not crit else .6,Color(1,.9,.7,.8),.16)
	for i in 5 if not crit else 10: part(e.p,kb.normalized()*randf_range(20,150)+Vector2(randf_range(-60,60),randf_range(-90,20)),world_blood(e.k),.5,2)
	if e.hp<=0: kill_enemy(e)
func world_blood(k:String)->Color: return Color(.45,.8,.4) if k in ["slime","shroom","shroombig","myco","frog"] else (Color(.85,.85,.8) if k.begins_with("skel") else (Color(.55,.8,1) if k in ["slimefrost","ghost","frostwar","wraith"] else (Color(1,.55,.2) if k in ["slimeember","imp","drake","embermage"] else (Color(.75,.5,1) if k in ["slimecrys","squid"] else Color(.75,.15,.2)))))
func kill_enemy(e)->void:
	var d:Dictionary=D.ene[e.k]; pl.kills[e.k]=pl.kills.get(e.k,0)+1; stats["kill"]=stats.get("kill",0)+1; Snd.at("impact",e.p,pl.p,-8,1.5); enemies.erase(e)
	for i in 18: part(e.p+Vector2(randf_range(-10,10),randf_range(-12,12)),Vector2.from_angle(randf()*TAU)*randf_range(20,170),world_blood(e.k),.9,randf_range(2,4))
	var m:float=(1.0+pl.st.luck)*(3.0 if e.elite else 1.0); if d.coin>0: drop("coin",int(d.coin*randf_range(.7,1.4)*(4 if e.elite else 1)*(2 if night_event else 1)*(1+ng*.5)),e.p)
	for q in d.drop: if randf()<q[1]*m: drop(q[0],randi_range(q[2],q[3]),e.p)
	if pl.hp<pl.maxhp()*.5 and randf()<.12: drop("p_heal",1,e.p)
	if e.elite or randf()<.008*(1+pl.st.luck*4):
		var ti:=clampi(int((e.p.y/16-150)/110),0,5)+ (1 if e.elite else 0); ti=clampi(ti,1,6); if d.dmg>0: drop(["sword_","bow_","staff_"][randi()%3]+D.TIERS[ti],1,e.p,Vector2.INF,randi_range(1,9))
	if e.elite and randf()<.35: drop(["band","bandmana","clover","magnet","glove","feathercharm","boots"][randi()%7],1,e.p)
	if d.dmg>0 and randf()<.012: drop("letter",1,e.p)
	if d.ai!="critter" and randf()<.014: drop("mirror" if pl.count("mirror")==0 else "lifecrystal",1,e.p)
func _enemies(dt:float)->void:
	for e in enemies.duplicate():
		var d:Dictionary=D.ene[e.k]; e.t+=dt; e.at+=dt; e.fl=maxf(0,e.fl-dt); e.cd-=dt; e.kb=maxf(0,e.kb-dt); e.chill=maxf(0,e.chill-dt)
		if e.fire>0:
			e.fire-=dt; e.hp-=dt*(6+pl.st.alldmg*20+n_embers()*3); if randf()<dt*12: part(e.p+Vector2(randf_range(-8,8),0),Vector2(0,-50),Color(1,.6,.2),.5,2,true)
			if e.hp<=0: kill_enemy(e); continue
		var dv:Vector2=pl.p-e.p; var dist:=dv.length(); if dist>1700: continue
		var sp:float=d.sp*(.55 if e.chill>0 else 1.0); var hw:float=d.w*.42*(1.25 if e.elite else 1.0); var hh:float=d.h*.5*(1.3 if e.elite else 1.0); var see:=pl.dead<=0 and dist<560; var sx:=1 if dv.x>0 else -1
		match d.ai:
			"hop":
				e.v.y+=900*dt
				if e.fl_:
					if e.kb<=0: e.v.x=move_toward(e.v.x,0,600*dt)
					if e.cd<=0:
						var far:=dist>700; e.cd=randf_range(.7,1.5) if see and d.dmg>0 else randf_range(1.5,3); if see and d.dmg>0 and (is_night() or dist<300 or e.hp<e.mhp or not zone in ["forest"]): e.f=sx
						elif randf()<.4: e.f=-e.f
						if not far: e.v=Vector2(e.f*sp*randf_range(.9,1.4),-randf_range(230,360)); if d.has("shoot") and see and randf()<.45 and world.los(e.p,pl.p): for k in 3: shoot(d.shoot,e.p,(dv.normalized().rotated((k-1)*.25))*210,e.dmg*.8,false)
				var r:=world.move(e.p,e.v,hw,hh,dt); if r.floor and not e.fl_: e.sq=Vector2(1.3,.7)
				if r.wall!=0 and not r.floor: r.v.x=e.f*sp*.6
				e.p=r.p; e.v=r.v; e.fl_=r.floor; e.sq=e.sq.lerp(Vector2.ONE if e.fl_ else Vector2(.9,1.12),dt*9); if world.liq_at(e.p)==1: e.v.y=maxf(e.v.y-1500*dt,-90)
			"critter":
				e.v.y+=900*dt; if e.cd<=0: e.cd=randf_range(.6,3); e.st=(e.st+1)%2; e.f=-sx if dist<140 else (1 if randf()<.5 else -1)
				if e.kb<=0: e.v.x=e.f*sp*(1.8 if dist<140 else 1.0) if e.st==1 or dist<140 else 0.0
				if e.fl_ and absf(e.v.x)>1: e.v.y=-130
				var r:=world.move(e.p,e.v,hw,hh,dt,false,true); e.p=r.p; e.v=r.v; e.fl_=r.floor
			"walk","fighter","archer","caster":
				e.v.y=minf(e.v.y+900*dt,600); var rng:=0.0; if d.ai=="archer": rng=300.0
				elif d.ai=="caster": rng=280.0
				var atk:bool=e.an in ["attack","shoot","cast"] and e.at<.62
				if not atk:
					if e.kb<=0:
						var w:=0.0; if see: e.f=sx; w=sx if absf(dv.x)>(rng if rng>0 and world.los(e.p,pl.p) else 14.0) else 0.0
						else: 
							if e.cd<=0: e.cd=randf_range(1,3); e.f=-e.f if randf()<.5 else e.f; e.st=randi()%2
							w=e.f*.5*e.st
						e.v.x=move_toward(e.v.x,w*sp*(1.25 if night_event else 1.0),500*dt)
					e.an="walk" if absf(e.v.x)>8 else "idle"
					if see and e.cd<=0 and e.fl_:
						if d.ai=="fighter" and dist<46: e.an="attack"; e.at=0; e.cd=1.1; e.st=9
						elif rng>0 and dist<420 and world.los(e.p,pl.p): e.an="shoot" if d.ai=="archer" else "cast"; e.at=0; e.cd=randf_range(1.8,2.8); e.st=8
				else:
					if e.fl_ and e.kb<=0: e.v.x=move_toward(e.v.x,0,900*dt)
					if e.st==9 and e.at>.3: e.st=0; Snd.at("swing",e.p,pl.p,-8,.8); e.v.x=e.f*90; if absf(dv.x)<54 and absf(dv.y)<44 and sx==e.f: pl.hurt(e.dmg*1.15,e.p)
					if e.st==8 and e.at>.32:
						e.st=0; var s:=300.0 if d.ai=="archer" else 190.0; var a:=dv.normalized()
						if d.ai=="archer": a=(dv+Vector2(0,-dist*dist*.0009)).normalized()
						shoot(d.shoot,e.p+Vector2(e.f*10,-6),a*s,e.dmg,false); Snd.at("bow" if d.ai=="archer" else "impact",e.p,pl.p,-8,1.4)
				var r:=world.move(e.p,e.v,hw,hh,dt,see and dv.y>40 and randf()<.05,true)
				if r.wall!=0 and e.fl_:
					var o:=world.obj_at(floori((e.p.x+r.wall*(hw+10))/16),floori(e.p.y/16)); var dr:bool=not o.is_empty() and o.k=="door"
					if not dr: r.v.y=-300
					if not see or (dr and not night_event): e.f=-r.wall
					if dr and night_event: _bash(o,dt)
				elif e.fl_ and r.floor and see and dv.y<-60 and randf()<dt*1.2: r.v.y=-330
				e.p=r.p; e.v=r.v; e.fl_=r.floor
				if world.liq_at(e.p)==1: e.v.y=maxf(e.v.y-1400*dt,-110)
			"spit":
				e.v.y+=900*dt; if see: e.f=sx
				if e.kb<=0: e.v.x=move_toward(e.v.x,(sx*sp if see and dist>200 else 0.0),300*dt)
				if see and e.cd<=0 and dist<380: e.cd=2.4; for k in 3: shoot(d.shoot,e.p-Vector2(0,14),Vector2(dv.x*randf_range(.6,1.1),-230-randf()*60),e.dmg*.8,false)
				if e.cd<.3: e.sq=e.sq.lerp(Vector2(1.2,.8),dt*10)
				else: e.sq=e.sq.lerp(Vector2.ONE,dt*8)
				var r:=world.move(e.p,e.v,hw,hh,dt,false,true); e.p=r.p; e.v=r.v; if r.wall!=0 and r.floor: e.v.y=-260
			"fly","flyshoot":
				var tg:Vector2=pl.p+Vector2(sin(e.t*1.7)*50,-20+sin(e.t*2.3)*30) if d.ai=="fly" else pl.p+Vector2(-sx*180,-90+sin(e.t*1.6)*40); if not see: tg=e.p+Vector2(sin(e.t*.7)*100,cos(e.t*.9)*60)
				if e.kb<=0: e.v=e.v.lerp((tg-e.p).normalized()*sp,dt*(2.2 if d.ai=="fly" else 1.6))
				if d.ai=="flyshoot" and see and e.cd<=0 and world.los(e.p,pl.p): e.cd=randf_range(1.8,2.8); shoot(d.shoot,e.p,dv.normalized()*230,e.dmg*.9,false); Snd.at("trap",e.p,pl.p,-9,1.3)
				e.f=sx if see else (1 if e.v.x>0 else -1); var r:=world.move(e.p,e.v,hw*.8,hh*.8,dt); e.p=r.p; e.v=r.v; if r.wall!=0 or r.floor or r.ceil: e.v+=Vector2(randf_range(-60,60),randf_range(-80,60))
			"ghost":
				var tg2:Vector2=pl.p if see else e.p+Vector2(sin(e.t*.5)*90,cos(e.t*.7)*40); if e.kb<=0: e.v=e.v.lerp((tg2-e.p).normalized()*sp*(1.0+.4*sin(e.t*2)),dt*1.4)
				var np:Vector2=e.p+e.v*dt; if safe.has(Vector2i(floori(np.x/16),floori(np.y/16))) and not safe.has(Vector2i(floori(e.p.x/16),floori(e.p.y/16))): e.v=-e.v*.6
				else: e.p=np
				e.f=1 if e.v.x>0 else -1; e.al=.62+.25*sin(e.t*3); if not is_night() and d.s=="e_wraith" and e.p.y/16<world.surf[clampi(int(e.p.x/16),0,World.W-1)]: e.hp-=dt*12; if e.hp<=0: enemies.erase(e)
		if e.dmg>0 and pl.dead<=0 and e.kb<=0 and e.box().grow(-4).intersects(Rect2(pl.p-Vector2(6,18),Vector2(12,37))):
			if pl.hurt(e.dmg,e.p,"%s带走了你。"%d.n): if d.get("fire",false) and not pl.st.noburn: pl.buffs["burn"]=3.0
		if world.liq_at(e.p)==2 and not e.k in ["slimeember","imp","drake","embermage"]: e.hp-=dt*60; e.fire=2
# ================= 头目伤害与胜利 =================
func hit_boss(b,dmg:float,at:Vector2,crit:bool)->void:
	if b.dead: return
	var x:float=maxf(1,dmg*randf_range(.87,1.15)*(2.0 if crit else 1.0)-b.df*.5)*b.take_mul(); x=maxf(1,x); b.hp-=x; b.fl=.08; num(at-Vector2(0,20),str(int(x)),Color(1,.75,.2) if crit else (Color(.7,.7,.8) if b.take_mul()<1 else Color(1,.95,.85)),1.5 if crit else 1.0); Snd.at("hit",at,pl.p,-5); fx("10",at,.45,Color(1,.9,.7,.8),.16)
	for i in 5: part(at,Vector2(randf_range(-120,120),randf_range(-140,20)),b.col(),.5,2.5)
	if b.hp<=0: b.die()
func boss_dead(b)->void:
	var k:String=b.k; var d:Dictionary=D.bosses[k]; boss_kills[k]=boss_kills.get(k,0)+1; var first:bool=boss_kills[k]==1; Snd.play("explode",3,.8); Snd.play("fanfare",2); shake(16); stop(.25)
	for i in 5: ring(b.p,b.col(),90.0+i*70,.6+i*.2)
	for i in 8: drop("coin",int(d.coin/8.0*(1+ng*.5)),b.p,Vector2(randf_range(-160,160),randf_range(-260,-100)))
	for q in d.drop: drop(q[0],randi_range(q[2],q[3]),b.p,Vector2(randf_range(-120,120),-220))
	drop("p_heal" if d.ember<3 else "p_heal2",4,b.p)
	if d.ember>=0 and not embers[d.ember]: drop("flame%d"%(d.ember+1),1,b.p,Vector2(0,-260))
	match k:
		"king": if first: drop("mirror",1,b.p)
		"keeper": if first: drop("cape",1,b.p)
		"golem": if randf()<.5: drop("minerlens",1,b.p)
		"eater":
			drop(["eater_blade","eater_staff"][boss_kills[k]%2],1,b.p,Vector2.INF,9); flags["eater"]=true; if not won: won=true; ui.ending()
	ui.banner(d.n+"倒下了",["黏液里滚出一团小小的绿火。","他把斧子轻轻放下，像是终于等到了换班的人。","菌林安静了片刻，然后重新亮了起来。","石头回到了石头里。","熔岩缓慢地合拢，把那道影子盖住了。","长夜到这里为止了。"][D.BORDER.find(k)],Color(1,.88,.6)); npc_t=3; save_t=6
# ================= 居民 =================
func _arrivals()->void:
	var have:={}; for n in npcs: have[n.k]=true
	var want:=[["trader",pl.coins>=40 or n_embers()>0],["smith",n_embers()>=1],["healer",stats.get("lifec",false) or pl.bhp>100],["miner",n_embers()>=2],["guard",n_embers()>=3]]
	var rooms:=find_rooms(); var used:=[]
	for n in npcs: if n.home.x>0 and n.k!="elder":
		var ok:=false; for r in rooms: if (r[0]-n.home).length()<2: ok=true
		if not ok: n.home=Vector2i(-1,-1)
		else: used.append(n.home)
	for n in npcs: if n.home.x<0:
		for r in rooms: if not used.any(func(u): return (u-r[0]).length()<2): n.home=r[0]; used.append(r[0]); toast("%s搬进了新屋子。"%D.NPCS[n.k].n); stats["house"]=stats.get("house",0)+1; break
	for q in want: if q[1] and not have.has(q[0]): add_npc(q[0]); ui.banner(D.NPCS[q[0]].n+"来了",{"trader":"“我在山口就看见这点光了。能歇歇脚吗？”","smith":"“这塔亮了，我的炉子也该重新生起来。”","healer":"“听说这里有人受伤了，也有人愿意活下去。”","miner":"“我沿着矿道往上走，看见光，就一直没停。”","guard":"“夜里总得有人在外面走一走。这件事我熟。”"}[q[0]],Color(1,.9,.65)); break
var safe := {} # 关好门的屋子里每一格
func find_rooms()->Array: # 从门两侧查找合格的屋子
	var out:=[]; safe={}
	for o in world.objs.values():
		if o.k!="door" or absi(o.x-1000)>260: continue
		for s in [-1,1]:
			var a:=Vector2i(o.x+s,o.y+2); if not world.airy(a.x,a.y): continue
			var q:=[a]; var seen:={a:true}; var ok:=true; var li:=false; var ch:=false; var tb:=false; var i:=0
			while i<q.size():
				var c:Vector2i=q[i]; i+=1; if q.size()>420: ok=false; break
				if world.gw(c.x,c.y)==0: ok=false; break
				var b:=world.obj_at(c.x,c.y); if not b.is_empty(): var d:Dictionary=D.objs.get(b.k,{}); li=li or d.has("light"); ch=ch or d.get("tag","") in ["chair","bed"]; tb=tb or d.get("tag","")=="table" or b.k=="workbench"
				for v in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]: var e:Vector2i=c+v; if not seen.has(e) and not world.solid(e.x,e.y) and not (world.obj_at(e.x,e.y).get("k","")=="door") and world.gt(e.x,e.y)!=40: seen[e]=true; q.append(e)
			if ok: safe.merge(seen)
			if ok and a.distance_to(world.sites.home)>=9 and q.size()>=24 and li and ch and tb: out.append([Vector2i(o.x+s*3,o.y+3)])
	return out
func _plan(n:Dictionary)->void: # 选一个真正走得到的地方，再沿着路走过去
	n["path"]=[]; var fy:=floori((n.p.y+18.0)/16); var st:=Vector2i(floori(n.p.x/16),fy)
	if not world.stand(st.x,st.y): for s in [-1,1]: if world.stand(st.x+s,st.y): st.x+=s; break
	var hm:Vector2i=Vector2i(n.home.x,n.home.y-1) if n.home.x>0 else Vector2i(world.spawn.x+[-6,4,8,-10,12,-14][D.NPCS.keys().find(n.k)],world.spawn.y-1)
	var m:=world.nav(st,46); var in_:=is_night() or night_event; var rad:=(3 if n.home.x>0 else 5) if in_ else 13; var c:=[]; var best:=Vector2i(-1,-1); var bd:=1e9
	for e in m:
		var d:=absi(e.x-hm.x)+absi(e.y-hm.y)*2
		if d<bd: bd=d; best=e
		if d<=rad and world.obj_at(e.x,e.y).get("k","")!="door": c.append(e)
	if c.is_empty():
		n["lost"]=n.get("lost",0)+1
		if n.lost>=2: # 被困住了，悄悄送回去
			n.lost=0; dust(n.p,6); n.p=Vector2(hm.x*16+8,(hm.y+1)*16-20.0); n.v=Vector2.ZERO; dust(n.p,6); return
	else: n["lost"]=0; best=c[randi()%c.size()]
	var pa:=[]; while best!=m[best]: pa.push_front(best); best=m[best]
	n["path"]=pa; n["pt"]=0.0
func _npcs(dt:float)->void:
	for n in npcs:
		n.v.y=minf(n.v.y+900*dt,500); n.t=n.t-dt if n.t>0 else minf(0,n.t+dt); n.walk=0; var path:Array=n.get("path",[])
		if ui.npc==n: n.f=1 if pl.p.x>n.p.x else -1; n.t=-.2; n["path"]=[]
		elif path.is_empty():
			if n.t>=0 and n.t<=dt and n.get("fl",true): n.t=randf_range(3,9) if not is_night() else randf_range(6,16); _plan(n)
		else:
			var c:Vector2i=path[0]; var tx:=c.x*16+8.0; var fy:=floori((n.p.y+18.0)/16); n["pt"]=n.get("pt",0.0)+dt
			if absf(tx-n.p.x)<4 and (fy==c.y or not n.get("fl",true)): 
				if fy==c.y: path.pop_front(); n.pt=0.0
			elif n.pt>2.2: n["path"]=[]; n.t=randf_range(.5,1.5)
			else:
				n.walk=int(signf(tx-n.p.x)) if absf(tx-n.p.x)>2 else 0
				if c.y<fy-1 and n.get("fl",false) and absf(tx-n.p.x)<20: n.v.y=-345.0
		n.v.x=n.walk*46.0; if n.walk!=0: n.f=n.walk
		var r:=world.move(n.p,n.v,6,19.5,dt,false,true); n["fl"]=r.floor
		if r.wall!=0:
			var o:=world.obj_at(floori((n.p.x+r.wall*14)/16),floori(n.p.y/16)); if not o.is_empty() and o.k=="door" and not o.get("open",false): _autodoor(o)
			elif r.floor and n.get("pt",0.0)>.5: r.v.y=-345.0
		n.p=r.p; n.v=r.v
		if n.p.distance_to(Vector2(world.spawn)*16)>5200 or world.solid(int(n.p.x/16),int(n.p.y/16)): n.p=Vector2((n.home.x if n.home.x>0 else world.spawn.x)*16+8,(n.home.y if n.home.x>0 else world.spawn.y)*16-20.0); n["path"]=[]
	for o in vis: if o.k=="door" and o.has("ot") and clock-o.ot>.7 and o.get("open",false):
		var b:=Rect2(o.x*16-5,o.y*16,26,48); var busy:=b.intersects(Rect2(pl.p-Vector2(7,19),Vector2(14,38))); for n in npcs: if b.intersects(Rect2(n.p-Vector2(6,18),Vector2(12,36))): busy=true
		if not busy: o.open=false; o.erase("ot"); Snd.at("door",Vector2(o.x,o.y)*16,pl.p,-14,.9)
	if n_embers()>=3: for n in npcs: if n.k=="guard" and int(clock*2)!=int((clock-dt)*2): for e in enemies: if e.p.distance_to(n.p)<260 and e.k!="bunny": shoot("arrow",n.p-Vector2(0,6),(e.p-n.p).normalized()*520,34,true); break
func _bash(o:Dictionary,dt:float)->void: # 无灯之夜，怪物会撞门
	var a:float=o.get("bash",0.0); o["bash"]=a+dt; var c:=Vector2(o.x*16+8,o.y*16+24)
	if a==0: toast("有东西在撞门。")
	if int(a/.7)!=int((a+dt)/.7): Snd.at("impact",c,pl.p,-3,.7); dust(c,5)
	if o.bash>12: o["open"]=true; o.erase("ot"); o.erase("bash"); toast("门被撞开了。"); Snd.at("break",c,pl.p,0,.8); shake(4)
func _autodoor(o:Dictionary)->void: o["open"]=true; o["ot"]=clock; o.erase("bash"); Snd.at("door",Vector2(o.x,o.y)*16,pl.p,-9)
