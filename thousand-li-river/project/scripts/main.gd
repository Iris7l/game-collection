class_name Main
extends Node3D
## 流程、输入、存档
var sim:Sim; var view:View; var cam:Cam; var sky:SkyLight; var snd:Snd; var ui:UI
var spd:=1; var lastspd:=1; var tool:=""; var rot:=0; var autor:=true; var hov:=Vector2i(-1,-1); var ds:=Vector2i(-1,-1); var cells:=[]; var picked:=-1; var playing:=false; var saveid:=-1; var photo_on:=false; var wint:=-1.0; var lastput:=[]; var lastkey:=""; var pressing:=false; var follow_id:=-1
var cfg:={"bgm":0.7,"amb":0.7,"sfx":0.8,"cam":1.0,"quality":2,"edge":1,"full":1,"scale":1}; var prof:={"done":[],"legacy":[],"last":-1}
const DIR:="user://"
func _ready():
	process_mode=Node.PROCESS_MODE_ALWAYS; var a=_rd("cfg.dat"); if a: cfg.merge(a,true)
	a=_rd("prof.dat"); if a: prof.merge(a,true)
	snd=Snd.new(); add_child(snd); cam=Cam.new(); add_child(cam); sky=SkyLight.new(); add_child(sky); ui=UI.new(); add_child(ui); ui.setup(self); cam.lock=true; apply_cfg(); ui.title_screen(); snd.music("spring"); get_tree().auto_accept_quit=false
func _notification(n:int):
	if n==NOTIFICATION_WM_CLOSE_REQUEST:
		if playing: save_town()
		get_tree().quit()
# ---------- 文件 ----------
func _rd(f:String):
	if not FileAccess.file_exists(DIR+f): return null
	var h=FileAccess.open(DIR+f,FileAccess.READ); if h==null: return null
	var v=h.get_var(); h.close(); return v if v is Dictionary else null
func _wr(f:String,v): # 先写临时文件，再替换，防止中途断电损坏
	var h=FileAccess.open(DIR+f+".tmp",FileAccess.WRITE); if h==null: return
	h.store_var(v); h.close(); var d=DirAccess.open(DIR)
	if d.file_exists(f): d.remove(f)
	d.rename(f+".tmp",f)
func save_prof(): _wr("prof.dat",prof)
func save_town():
	if sim==null or saveid<0: return
	_wr("town%d.sav"%saveid,sim.save()); prof.last=saveid; save_prof()
func has_town(i:int)->bool: return FileAccess.file_exists(DIR+"town%d.sav"%i)
func apply_cfg():
	for k in ["bgm","amb","sfx"]: Snd.vol[k]=cfg[k]
	cam.speed=cfg.cam; cam.edge=cfg.edge==1; var q=int(cfg.quality); var vp=get_viewport(); vp.msaa_3d=[Viewport.MSAA_DISABLED,Viewport.MSAA_2X,Viewport.MSAA_4X][q]; vp.scaling_3d_scale=[0.75,1.0,1.0][q]; sky.env.ssao_enabled=q>0; sky.env.glow_enabled=q>0 and RenderingServer.get_current_rendering_method()!="gl_compatibility"; RenderingServer.directional_shadow_atlas_set_size([2048,4096,8192][q],true); sky.sun.directional_shadow_mode=DirectionalLight3D.SHADOW_ORTHOGONAL if q==0 else DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	if view: view.quality=q
	get_window().content_scale_factor=[0.88,1.0,1.18][int(cfg.scale)]
	if DisplayServer.get_name()!="headless" and not OS.get_cmdline_user_args().has("win"):
		var want=DisplayServer.WINDOW_MODE_FULLSCREEN if cfg.full==1 else DisplayServer.WINDOW_MODE_MAXIMIZED
		if DisplayServer.window_get_mode()!=want: DisplayServer.window_set_mode(want)
	_wr("cfg.dat",cfg)
# ---------- 流程 ----------
func _open(s:Sim,id:int):
	if view: view.queue_free(); view=null
	ui.front_clear(); ui.unmodal_all(); sim=s; saveid=id; set_tool(""); picked=-1; wint=-1.0; photo_on=false; view=View.new(); add_child(view); view.setup(sim,cam,sky); view.quality=int(cfg.quality); ui.hud_build(sim); playing=true; cam.lock=false; lastput.clear(); set_speed(1); var y=sim.blds[1]; cam.t_yaw=0.0; cam.t_dist=50.0; cam.jump(Vector2(y.x+2,y.y+8)); cam.zoom(1.0); cam.snap(); _music(); prof.last=id; save_prof()
func begin(i:int,d:int):
	var s=Sim.new(); s.start(i,d,prof.legacy.duplicate(),prof.done.size()); _open(s,i); save_town(); var c=D.CH[i]; ui.banner(c.n,c.sub); ui.dialogue(c.intro,func(): pass)
func begin_free(k:String,d:int,sd:int):
	var s=Sim.new(); s.start(3,d,[],0,maxi(1,sd),k); _open(s,4); save_town(); ui.banner("自在卷")
func enter(i:int):
	var d=_rd("town%d.sav"%i); if d==null: return
	var s=Sim.new(); s.load_from(d); _open(s,i); ui.banner("自在卷" if i==4 else D.CH[i].n,"第%s年 %s"%[D.cn(s.year),D.SNAME[s.season]])
func resume(): 
	if has_town(prof.last): enter(prof.last)
	else: ui.map_screen()
func load_last(): 
	if has_town(saveid): enter(saveid)
func to_map():
	playing=false; cam.lock=true; Engine.time_scale=1.0
	if view: view.queue_free(); view=null
	sim=null; ui.sim=null; ui.map_screen(); snd.music("spring"); snd.ambience({})
func finish_chapter(k:String):
	if not prof.done.has(sim.ch): prof.done.append(sim.ch)
	if k!="" and not prof.legacy.has(k): prof.legacy.append(k)
	save_town(); prof.last=mini(sim.ch+1,3) if sim.ch<3 else 3; save_prof()
	if sim.ch==3: ui.letter("长卷既成，沿江四城都还在那里。灯火照旧，船也照旧来往，什么时候想回去看看，打开画卷便是。\n\n倘若意犹未尽，“自在卷”中另有一方空绢，山川形势任凭挑选，没有期限，也没有卷尾。\n\n多谢你走完这一程。",to_map,"key")
	else: to_map()
func _music():
	if sim==null: return
	var n="spring"
	if sim.season==1 and sim.w.level>0.02: n="flood"
	elif sim.season==2: n="autumn"
	elif sim.season==3 or (sim.season==1 and sim.pop>=60): n="market"
	snd.music(n)
func set_speed(n:int):
	if n>0: lastspd=n
	spd=n
# ---------- 操作 ----------
func set_tool(k:String,r:=-1):
	if k!="" and not sim.unlocked(k): ui.say("bad",sim.untext(k)); Snd.ui("err"); return
	if k!="" and D.B[k].has("wonder") and sim.why_not(k)!="" and sim.afford(sim.cost(k))=="": ui.say("bad",sim.why_not(k)); Snd.ui("err"); return
	tool=k; ds=Vector2i(-1,-1); lastkey=""; autor=r<0
	if r>=0: rot=r
	if view:
		view.ghost_hide(); view.cells_show([]); view.ring(Vector2.ZERO,0); view.highlight({}); if ui.hud.visible: ui.draw_over(_toolover())
	ui.set_hint("")
	if k!="" and ui.cat!=D.B[k].cat and ui.hud.visible: ui.open_cat(D.B[k].cat,false)
	if k!="": pick(-1)
func _toolover()->String:
	if tool in ["field","farmhouse","claypit","quarry","waterwheel"]: return "soil"
	if tool in ["dyke","seawall"]: return "flood"
	if tool!="" and D.B[tool].cat=="scene" and tool!="tree": return "bty"
	return ""
func pick(id:int):
	if follow_id>=0 and id<0: follow_id=-1; cam.follow=Callable()
	picked=id
	if view==null: return
	view.select(id); ui.show_info(id); view.highlight({}); view.ring(Vector2.ZERO,0)
	if id>=0: _range(sim.blds[id].k,sim.center(sim.blds[id]),id)
func _range(k:String,c:Vector2,id:=-1):
	var r=sim.radius(k); if D.B[k].has("tree"): r=float(D.B[k].tree)
	if r<=0 and D.B[k].has("b") and D.B[k].cat=="scene": r=float(D.B[k].b[1])
	view.ring(c,r); var ids={}
	if r>0 and (D.B[k].has("serv") and D.B[k].serv!="irrig" or D.B[k].cat=="scene"):
		for b in sim.blds.values():
			if b.has("tier") and b.id!=id and sim.center(b).distance_to(c)<=r: ids[b.id]=1
	view.highlight(ids)
func focus(id:int,sel:=true):
	var b=sim.blds.get(id); if b==null: return
	set_tool(""); cam.jump(sim.center(b),minf(cam.t_dist,24)); if sel: pick(id)
func follow(pid:int):
	view.summon(pid); var p=sim.people.get(pid); if p==null: return
	follow_id=pid; cam.follow=func(): return view.agent_pos(follow_id) if view else null
	cam.zoom(11.0/cam.t_dist); ui.say("info","正随着%s走动，移动视角即可停下"%p.n)
func ask_demolish(id:int):
	var b=sim.blds.get(id); if b==null: return
	var big=b.has("stage") or b.get("tier",1)>1 or sim.time-b.t0>90
	var go=func(): sim.demolish(b.x,b.y); Snd.play("sfx_wood",-4); pick(-1)
	if big: ui.confirm("拆去这座%s？材料退还一半。"%(D.TIERS[b.tier].n+"民居" if b.has("tier") else sim.nm(b.k)),"拆除",go)
	else: go.call()
func photo(on:bool):
	photo_on=on; ui.hud.visible=not on; ui.marks.visible=not on; set_tool(""); pick(-1)
	if on:
		ui.set_hint("入画：P 存下画面，H 或 Esc 返回")
		get_tree().create_timer(3.0,true,false,true).timeout.connect(func(): if photo_on: ui.set_hint(""))
	else: ui.set_hint("")
func snap_photo():
	ui.set_hint(""); await RenderingServer.frame_post_draw; var t=Time.get_datetime_string_from_system().replace(":","").replace("T","_"); var dir=OS.get_system_dir(OS.SYSTEM_DIR_PICTURES); var p=(dir if dir!="" else OS.get_user_data_dir())+"/千里上河_%s.png"%t; var e=get_viewport().get_texture().get_image().save_png(p); Snd.play("sfx_scroll"); ui.set_hint("已存入 "+p if e==OK else "没有存成，请检查图片文件夹")
	get_tree().create_timer(2.5,true,false,true).timeout.connect(func(): ui.set_hint(""))
func undo():
	while lastput.size()>0:
		var id=lastput.pop_back(); var b=sim.blds.get(id)
		if b and sim.undo_ok(b): sim.demolish(b.x,b.y); Snd.play("sfx_wood",-6); return
	ui.say("info","没有可以撤回的营造")
func over_ui()->bool: return get_viewport().gui_get_hovered_control()!=null
func pick_b(sp:Vector2)->int:
	var o=cam.cam.project_ray_origin(sp); var d=cam.cam.project_ray_normal(sp); if d.y>-0.01: return -1
	var p=o+d*maxf(0.0,(o.y-14.0)/-d.y)
	for i in 240:
		p+=d*0.14; var x=int(floor(p.x)); var y=int(floor(p.z))
		if not W.inb(x,y): continue
		var id=sim.w.bid[W.idx(x,y)]
		if id>=0 and sim.blds.has(id):
			var b=sim.blds[id]; if p.y<=b.h+float(D.B[b.k].get("h",1.0))*0.85: return id
		if p.y<sim.w.h_at(Vector2(p.x,p.z))-0.1: break
	return -1
func _unhandled_input(e:InputEvent):
	if not playing or view==null: return
	if ui.modals.size()>0:
		if e.is_action_pressed("ui_cancel"): ui.esc()
		return
	if e is InputEventMouseMotion and cam.drag==1: cam.t_yaw-=e.relative.x*0.005; return
	if e is InputEventMagnifyGesture: cam.zoom(1.0/e.factor,e.position)
	if e is InputEventPanGesture: cam.zoom(1.0+e.delta.y*0.04,e.position)
	if e is InputEventMouseButton:
		match e.button_index:
			MOUSE_BUTTON_WHEEL_UP: if e.pressed: cam.zoom(0.88,e.position)
			MOUSE_BUTTON_WHEEL_DOWN: if e.pressed: cam.zoom(1.14,e.position)
			MOUSE_BUTTON_MIDDLE: cam.drag=1 if e.pressed else 0
			MOUSE_BUTTON_RIGHT:
				if e.pressed:
					if ds.x>=0: ds=Vector2i(-1,-1); lastkey=""
					elif tool!="": set_tool("")
					elif picked>=0: pick(-1)
					else: ui.close_cat()
			MOUSE_BUTTON_LEFT:
				if e.pressed: _press()
				else: _release()
		return
	if e is InputEventKey and e.pressed and not e.echo: _key(e.physical_keycode)
func _key(k:int):
	if photo_on:
		if k in [KEY_H,KEY_ESCAPE]: photo(false)
		if k==KEY_P: snap_photo()
		return
	match k:
		KEY_ESCAPE:
			if tool!="": set_tool("")
			elif picked>=0: pick(-1)
			elif ui.L.ip.visible: ui.close_cat()
			else: ui.menu()
		KEY_SPACE: set_speed(0 if spd>0 else lastspd)
		KEY_1: set_speed(1)
		KEY_2: set_speed(2)
		KEY_3: set_speed(4)
		KEY_R: autor=false; rot=(rot+1)%4; lastkey=""; Snd.ui("click")
		KEY_X: set_tool("" if tool=="demolish" else "demolish")
		KEY_Z: undo()
		KEY_C:
			var id=picked if picked>=0 else pick_b(get_viewport().get_mouse_position())
			if id>=0 and sim.blds[id].k!="yamen" and not D.B[sim.blds[id].k].has("wonder"): set_tool(sim.blds[id].k,sim.blds[id].r)
		KEY_V: ui.set_over("flood")
		KEY_B: ui.set_over("bty")
		KEY_N: ui.set_over("soil")
		KEY_T: ui.trade_panel()
		KEY_G: ui.gov_panel()
		KEY_H: photo(true)
		KEY_F5: save_town(); ui.say("good","已经存好")
		KEY_DELETE: if picked>=0: ask_demolish(picked)
	if k>=KEY_F1 and k<=KEY_F8 and k!=KEY_F5: ui.open_cat(D.CATS[k-KEY_F1][0])
	elif k==KEY_F5: pass
func isline()->bool: return tool in ["road","dyke","seawall","canal","bridge"]
func _press():
	pressing=true
	if tool=="":
		var mp=get_viewport().get_mouse_position(); var g=cam.ground(mp); var pid=view.pick_agent(g,0.55) if cam.dist<26 else -1
		if pid>=0:
			var p=sim.people.get(pid); follow(pid); picked=-1; if p and sim.blds.has(p.home): view.select(p.home); picked=p.home; ui.show_info(p.home)
			return
		var id=pick_b(mp); pick(id); if id>=0: Snd.ui("click")
		return
	if D.B[tool].has("tool"): ds=hov; lastkey=""; return
	_place(true)
func _place(first:bool):
	var o=_origin(); var r=_rot(o); var e=sim.place(tool,o.x,o.y,r)
	if e=="":
		var id=sim.nid-1; lastput.append(id); Snd.pluck(); Snd.play("sfx_wood",-13,randf_range(0.9,1.15)); lastkey=""; cam.shake=maxf(cam.shake,0.25)
		var c=sim.blds[id].paid; if c.has("m"): ui.marks.add(view.cpos(sim.blds[id])+Vector3(0,1.4,0),"-%d"%c.m,U.goods("m"),Color("f3c79a"))
		if D.B[tool].has("wonder"): Snd.play("sfx_drum"); set_tool("")
	elif first: Snd.ui("err"); ui.say("bad",e)
func _release():
	pressing=false
	if ds.x<0 or tool=="": return
	var cs=_cells(); ds=Vector2i(-1,-1); lastkey=""
	if tool=="demolish":
		var big=0
		for c in cs:
			var id=sim.w.bid[W.idx(c.x,c.y)]
			if id>=0 and (sim.blds[id].get("tier",1)>1 or sim.blds[id].has("stage")): big+=1
		if big>0: ui.confirm("划中的地方有已经翻修的民居或名胜，仍要拆除？","拆除",_run.bind(tool,cs)); return
	_run(tool,cs)
func _run(t:String,cs:Array):
	var r=sim.do_tool(t,cs)
	if r[0]>0: Snd.pluck(); Snd.play({"canal":"sfx_dig","field":"sfx_dig","tree":"sfx_dig","dyke":"sfx_dig"}.get(t,"sfx_wood"),-8); if ui.over!="" or _toolover()!="": ui.draw_over(_toolover())
	if r[1]!="" and r[1]!="-" and (r[0]==0 or r[1].begins_with("钱") or r[1].ends_with("不足")): ui.say("bad",r[1]); if r[0]==0: Snd.ui("err")
func _origin()->Vector2i:
	var g=cam.ground(get_viewport().get_mouse_position()); var s=sim.size(tool,rot); return Vector2i(int(floor(g.x-s.x*0.5+0.5)),int(floor(g.z-s.y*0.5+0.5)))
func _rot(o:Vector2i)->int:
	if not autor: return rot
	var d=D.B[tool]
	if d.has("shore") or d.has("wonder"): return sim.best_rot(tool,o.x,o.y,rot)
	if d.s[0]!=d.s[1] or d.cat=="scene": return rot
	for r in [rot,(rot+1)%4,(rot+3)%4,(rot+2)%4]:
		var f=sim.fwd(r); var c=Vector2i(o.x+d.s[0]/2,o.y+d.s[1]/2); if f.x>0: c.x=o.x+d.s[0]
		if f.x<0: c.x=o.x-1
		if f.y>0: c.y=o.y+d.s[1]
		if f.y<0: c.y=o.y-1
		if W.inb(c.x,c.y) and sim.w.road[W.idx(c.x,c.y)]: return r
	return rot
func _cells()->Array:
	var r=[]; var a=ds if ds.x>=0 else hov; var b=hov
	if isline():
		var p=a; r.append(p); var hx=absi(b.x-a.x)>=absi(b.y-a.y)
		for ax in ([0,1] if hx else [1,0]):
			while p[ax]!=b[ax]: p[ax]+=signi(b[ax]-p[ax]); r.append(p)
	else:
		for y in range(mini(a.y,b.y),maxi(a.y,b.y)+1):
			for x in range(mini(a.x,b.x),maxi(a.x,b.x)+1):
				if r.size()<900: r.append(Vector2i(x,y))
	return r.filter(func(c): return W.inb(c.x,c.y))
func _preview():
	var mp=get_viewport().get_mouse_position(); var g=cam.ground(mp); hov=Vector2i(int(floor(g.x)),int(floor(g.z)))
	if tool=="":
		var id=-1 if over_ui() else pick_b(mp)
		if id>=0 and id!=picked: var b=sim.blds[id]; ui.set_hint((sim.people[b.res[0]].n+"家" if b.has("tier") and b.res.size()>0 else sim.nm(b.k))+("，"+UI.ST.get(b.st,"缺少原料") if b.st!="" else ""))
		else: ui.set_hint("")
		return
	if over_ui() or not W.inb(hov.x,hov.y): view.ghost_hide(); view.cells_show([]); view.ring(Vector2.ZERO,0); ui.set_hint(""); lastkey=""; return
	var d=D.B[tool]
	if d.has("tool"):
		var key=str(ds)+str(hov); if key==lastkey: return
		lastkey=key; var cs=_cells(); var a=[]; var n=0; var why=""; if tool=="bridge": why=sim.bridge_span_ok(cs)
		for c in cs:
			if tool=="demolish":
				var i=W.idx(c.x,c.y); if sim.w.bid[i]>=0 or sim.w.road[i] or sim.w.field[i] or sim.w.dyke[i] or cs.size()==1: a.append([c,false]); n+=1
				continue
			var e=sim.tool_ok(tool,c.x,c.y); if e=="-": continue
			a.append([c,e=="" and why==""])
			if e=="":
				n+=1
			else: why=e if why=="" else why
		view.cells_show(a); var t=""; var co={}
		if tool!="demolish": for q in sim.cost(tool): co[q]=sim.cost(tool)[q]*maxi(n,1)
		if n==0 or tool=="bridge": t=why
		elif n>1: t="%d 格"%n
		if tool=="field" and n>0 and why=="": var near=false; for b in sim.blds.values(): if b.k=="farmhouse" and sim.center(b).distance_to(Vector2(hov))<=9: near=true
		ui.set_hint(t if t!="-" else "",n>0 and (tool!="bridge" or why==""),co); return
	var o=_origin(); var r=_rot(o); var key=str(o)+str(r)+str(int(sim.money)/20); var fresh=key!=lastkey
	if fresh:
		lastkey=key; var why=sim.can_place(tool,o.x,o.y,r); var ok=why==""; if ok: why=sim.why_not(tool); ok=why==""
		_ok=ok; var s=sim.size(tool,r); var c=Vector2(o.x+s.x*0.5,o.y+s.y*0.5); _rc=c; _range(tool,c); var t=why
		if ok:
			if not _nearroad(o,s) and d.cat!="scene" and not d.has("wonder"): t="尚未挨着道路"
			elif tool=="fishery":
				for b in sim.blds.values(): if b.k=="fishery" and sim.center(b).distance_to(c)<8.0: t="离别的渔埠太近，收获会减少"
			elif tool=="woodcutter":
				var n=0
				for i in W.N*W.N:
					if sim.w.tree[i] and Vector2(i%W.N,i/W.N).distance_to(c)<=d.tree:
						n+=1
			elif D.B[tool].has("serv") and tool!="waterwheel": t="可照应%s户"%D.cn(view.hls.size())
			var fc=_floodmask(); if fc[W.idx(clampi(int(c.x),0,95),clampi(int(c.y),0,95))] and not d.has("shore"): t+=("，" if t!="" else "")+"夏天会淹水"
		ui.set_hint(t,ok,sim.cost(tool))
	else: ui.set_hint(ui.hintl.text,_ok,sim.cost(tool))
	view.ghost_show(tool,o.x,o.y,r,_ok)
	if D.B[tool].cat=="scene" and pressing and _ok:
		_place(false)
	elif tool=="house" and pressing and _ok: _place(false)
var _ok:=false; var _rc:=Vector2.ZERO; var fmt:=-9.0; var fm:PackedByteArray
func _floodmask()->PackedByteArray:
	if absf(sim.time-fmt)>4.0 or fm.is_empty(): fmt=sim.time; fm=sim.flood_cells()
	return fm
func _nearroad(o:Vector2i,s:Vector2i)->bool:
	for i in range(o.x,o.x+s.x):
		for y in [o.y-1,o.y+s.y]: if W.inb(i,y) and sim.w.road[W.idx(i,y)]: return true
	for j in range(o.y,o.y+s.y):
		for x in [o.x-1,o.x+s.x]: if W.inb(x,j) and sim.w.road[W.idx(x,j)]: return true
	return false
# ---------- 每帧 ----------
func _process(dt:float):
	if not playing or sim==null or view==null: return
	var hold=spd==0 or ui.modals.size()>0; Engine.time_scale=1.0 if hold else float(spd); view.paused=hold; cam.lock=ui.modals.size()>0 or photo_on and false
	if not hold: sim.tick(minf(dt,0.4))
	var q=sim.fx.duplicate(); sim.fx.clear()
	for f in q: view.handle(f); _fx(f)
	if ui.modals.is_empty() and not photo_on: _preview()
	if follow_id>=0 and not cam.follow.is_valid(): follow_id=-1
	if wint>0: wint-=dt/Engine.time_scale; if wint<=0: ui.win_panel(D.CH[sim.ch].outro)
	var near=clampf((44.0-cam.dist)/36.0,0,1); var n=view.night(); var rn=view.season_now(); var wd=sim.w.river_d(cam.at.x,cam.at.z); snd.ambience({"river":(0.25+0.6*near)*clampf(1.2-wd/22.0,0.15,1.0),"rain":rn[0]*0.9,"market":0.0 if n else near*clampf(sim.pop/120.0,0,1)*0.8,"birds":0.0 if n or sim.season==3 else 0.45*(1.0-rn[0]),"night":0.5 if n and sim.season!=3 else 0.0,"wind":0.35*(1.0-near)+(0.3 if sim.season==3 else 0.0)})
func _fx(f:Array):
	match f[0]:
		"note": ui.say(f[1],f[2],f[3])
		"made":
			if cam.dist<30 and sim.blds.has(f[1]) and spd<4: var b=sim.blds[f[1]]; ui.marks.add(view.cpos(b)+Vector3(0,D.B[b.k].h*0.8,0),"+%d"%f[3],U.goods(f[2]))
		"tier":
			if sim.blds.has(f[1]) and f[2]: ui.marks.add(view.cpos(sim.blds[f[1]])+Vector3(0,2,0),D.TIERS[sim.blds[f[1]].tier].n,U.ico("house"),Color("f8dc8c")); Snd.play("jingle_up",-9,1.0,1.5)
		"arrive": if sim.blds.has(f[1]) and spd<4: ui.marks.add(view.cpos(sim.blds[f[1]])+Vector3(0,1.6,0),"迁来%s人"%D.cn(f[2]),null,Color("d7e8b0"))
		"done": if cam.dist<40: Snd.play("sfx_wood",-10,1.2,0.3)
		"ship":
			var t=[]; if f[2]>0: t.append("卖得 %d 贯"%f[2])
			if f[3]>0: t.append("买货用去 %d 贯"%f[3])
			ui.say("info","货船靠岸，"+("，".join(t) if t.size()>0 else "没有成交")); Snd.play("sfx_boat",-6); if f[2]>0: Snd.play("sfx_coin",-6); if sim.blds.has(f[1]): ui.marks.add(view.cpos(sim.blds[f[1]])+Vector3(0,2,0),"+%d"%(f[2]-f[3]),U.goods("m"))
		"coin": Snd.play("sfx_coin")
		"offer": ui.say("rep","名望又升一级，可颁行一条新的政令"); Snd.play("sfx_bell",-3)
		"event": Snd.play("sfx_scroll"); ui.say("envoy","有人求见："+sim.ev.t)
		"unlock": ui.unlock(f[1]); ui.say("good","现在可以建%s了"%sim.nm(f[1]))
		"season":
			_music(); save_town(); ui.banner(D.SNAME[f[1]],["江水初涨，正好插秧","五月江深，留心堤岸","稻熟千顷，漕船将至" if sim.ch>0 or sim.endless else "稻熟千顷，家家开镰","霜雪渐紧，家家围炉"][f[1]]); fmt=-9.0
			if ui.over!="": ui.draw_over()
		"flood":
			_music(); if f[1]==1: Snd.play("sfx_thunder",-4)
		"year": Snd.play("sfx_rooster",-8)
		"stage": Snd.jingle("done"); if sim.blds.has(f[1]): view.boom(view.cpos(sim.blds[f[1]])+Vector3(0,6,0)); cam.shake=1.0
		"burn": Snd.jingle("bad")
		"trib": if f[1]==2: Snd.play("sfx_drum"); Snd.play("sfx_coin")
		"win":
			if sim.endless: return
			ui.unmodal_all(); view.paint_all(); wint=7.0; set_speed(1); var c=null
			for b in sim.blds.values(): if b.has("stage"): c=b
			if c: cam.jump(sim.center(c),44)
			Snd.jingle("up"); ui.banner("此卷已成","%s的山水，至此尽数着色"%D.CH[sim.ch].n)
