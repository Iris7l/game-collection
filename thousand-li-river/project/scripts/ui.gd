class_name UI
extends CanvasLayer
## 主界面：顶栏、货物、目标、营造栏、资讯、各类面板与引导
var m # Main
var sim:Sim
var root:=Control.new(); var hud:=Control.new(); var marks:=Marks.new(); var tipbox:U.Paper; var tipsrc:Control; var hint:U.Paper; var hintl:Label; var hintc:HBoxContainer
var modals:=[]; var L:={}; var goodl:={}; var catb:={}; var items:HBoxContainer; var cat:=""; var itemb:={}
var rcol:VBoxContainer; var goalp:U.Paper; var infop:U.Paper; var alerts:VBoxContainer; var notes:VBoxContainer; var bar:VBoxContainer; var info_id:=-1; var info_t:=0.0; var acc:=0.0; var alertkey:=""; var over:=""; var overb:={}; var goalkey:=""; var newk:={}
const ST:={"nolink":"未与县衙通路","flood":"被水淹没","paused":"已停工","winter":"冬季歇工","full":"仓廪已满","noworker":"缺少人手","notree":"近处无树可伐","empty":"虚位以待","hungry":"断粮","gather":"正在备料"}
class Marks extends Control:
	var ui; var fl:=[]
	func _init(): mouse_filter=Control.MOUSE_FILTER_IGNORE; set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	func add(p:Vector3,t:String,ic=null,c:=U.CREAM):
		if fl.size()<40: fl.append([p,t,ic,c,0.0])
	func _process(dt:float):
		dt/=maxf(Engine.time_scale,0.01)
		for f in fl: f[4]+=dt/1.7
		fl=fl.filter(func(f): return f[4]<1.0)
		if visible: queue_redraw()
	func _draw():
		if ui==null or ui.sim==null or ui.m.view==null: return
		var cam:Camera3D=ui.m.cam.cam; var fnt=get_theme_default_font(); var vr=get_viewport_rect()
		var far=ui.m.cam.dist; var s=clampf(26.0-far*0.16,13.0,24.0)
		for b in ui.sim.blds.values():
			var ch=""; var tex=null; var col=U.RED
			if b.built<1.0: continue
			var st:String=b.st
			if st=="nolink": ch="路"
			elif st=="flood": ch="水"; col=U.BLUE
			elif st=="hungry": ch="饥"
			elif st=="noworker": ch="人"; col=Color("8a6a2c")
			elif st=="notree": ch="林"; col=Color("6b5a3a")
			elif st=="paused": ch="停"; col=Color("6b5a3a")
			elif st.begins_with("noin:"): tex=U.goods(st.substr(5)); col=Color("8a6a2c")
			if ch=="" and tex==null: continue
			if D.B[b.k].cat=="scene": continue
			var p=ui.m.view.cpos(b)+Vector3(0,float(D.B[b.k].get("h",2.0))+0.7,0)
			if cam.is_position_behind(p): continue
			var q=cam.unproject_position(p)
			if not vr.has_point(q): continue
			q.y+=sin(Time.get_ticks_msec()*0.003+b.id)*2.0
			draw_circle(q,s*0.80,Color(0.12,0.08,0.04,0.55)); draw_circle(q,s*0.72,col if tex==null else Color("e8d6a6")); draw_arc(q,s*0.72,0,TAU,24,Color("f0dca6"),1.5,true)
			if tex: draw_texture_rect(tex,Rect2(q-Vector2.ONE*s*0.55,Vector2.ONE*s*1.1),false); draw_line(q+Vector2(-s*0.5,s*0.5),q+Vector2(s*0.5,-s*0.5),U.RED,2.5,true)
			else: draw_string(fnt,q+Vector2(-s*0.5,s*0.36),ch,HORIZONTAL_ALIGNMENT_CENTER,s,int(s),U.CREAM)
		for f in fl:
			var p:Vector3=f[0]+Vector3(0,f[4]*0.9,0)
			if cam.is_position_behind(p): continue
			var q=cam.unproject_position(p)-Vector2(0,f[4]*24); var a=clampf((1.0-f[4])*2.2,0,1)
			if f[2]: draw_texture_rect(f[2],Rect2(q-Vector2(24,13),Vector2(24,24)),false,Color(1,1,1,a))
			draw_string_outline(fnt,q+Vector2(2,7),f[1],HORIZONTAL_ALIGNMENT_LEFT,-1,19,5,Color(0.10,0.06,0.03,a*0.8)); draw_string(fnt,q+Vector2(2,7),f[1],HORIZONTAL_ALIGNMENT_LEFT,-1,19,Color(f[3],a))
class SpdIcon extends Control:
	var n:=0; var c:=U.CREAM
	func _init(k:int): n=k; mouse_filter=Control.MOUSE_FILTER_IGNORE; set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	func _draw():
		var o=size/2
		if n==0:
			draw_rect(Rect2(o+Vector2(-6,-7),Vector2(4,14)),c); draw_rect(Rect2(o+Vector2(2,-7),Vector2(4,14)),c); return
		for i in n:
			var x=o.x-n*4.5+i*9.0; draw_colored_polygon(PackedVector2Array([Vector2(x,o.y-7),Vector2(x+9,o.y),Vector2(x,o.y+7)]),c)
class Chart extends Control:
	var d:=[]; var k:=0; var c:=U.BLUE
	func _init(data:Array,i:int,col:Color): d=data; k=i; c=col; custom_minimum_size=Vector2(250,86); mouse_filter=Control.MOUSE_FILTER_IGNORE
	func _draw():
		draw_rect(Rect2(Vector2.ZERO,size),Color(0.3,0.2,0.1,0.10)); draw_line(Vector2(0,size.y),size,U.INK2,1.0)
		if d.size()<3: return
		var hi=1.0; for v in d: hi=maxf(hi,v[k])
		var p=PackedVector2Array(); for i in d.size(): p.append(Vector2(size.x*i/(d.size()-1.0),size.y-4-(size.y-10)*maxf(0,d[i][k])/hi))
		var q=p.duplicate(); q.append(size); q.append(Vector2(0,size.y)); draw_colored_polygon(q,Color(c,0.18)); draw_polyline(p,c,2.0,true)
# ---------- 建立 ----------
func setup(main):
	m=main; layer=5; process_mode=Node.PROCESS_MODE_ALWAYS; add_child(root); root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); root.mouse_filter=Control.MOUSE_FILTER_IGNORE
	marks.ui=self; root.add_child(marks); hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); hud.mouse_filter=Control.MOUSE_FILTER_IGNORE; root.add_child(hud); hud.visible=false; marks.visible=false
	tipbox=U.Paper.new("card",14); tipbox.mouse_filter=Control.MOUSE_FILTER_IGNORE; tipbox.visible=false; tipbox.z_index=100; root.add_child(tipbox)
	hint=U.Paper.new("card",9); hint.mouse_filter=Control.MOUSE_FILTER_IGNORE; hint.visible=false; hint.z_index=90; hintl=U.lbl("",17); hintc=U.row(); hint.add_child(U.col([hintl,hintc],3)); root.add_child(hint)
func tip(c:Control,f:Callable):
	c.mouse_entered.connect(func(): tipsrc=c; U.clear(tipbox); var q=f.call(); if q: tipbox.add_child(q); tipbox.reset_size(); tipbox.visible=q!=null; _tippos())
	c.mouse_exited.connect(func(): if tipsrc==c: tipbox.visible=false; tipsrc=null)
	c.tree_exiting.connect(func(): if tipsrc==c: tipbox.visible=false; tipsrc=null)
func ttip(c:Control,t:String,w:=260): tip(c,func(): return U.lbl(t,17,U.INK,w if t.length()*17>w else 0))
func _tippos():
	var vs=root.size; var s=tipbox.size; var p=root.get_local_mouse_position()+Vector2(16,18)
	if p.x+s.x>vs.x-8: p.x=vs.x-s.x-8
	if p.y+s.y>vs.y-8: p.y=root.get_local_mouse_position().y-s.y-14
	tipbox.position=Vector2(maxf(8,p.x),maxf(8,p.y))
func _process(dt:float):
	if tipbox.visible: _tippos()
	if sim==null or not hud.visible: return
	acc-=dt/maxf(Engine.time_scale,0.01)
	if acc<=0: acc=0.25; refresh()
func hud_build(s:Sim):
	sim=s; U.clear(hud); L.clear(); goodl.clear(); catb.clear(); itemb.clear(); overb.clear(); info_id=-1; cat=""; alertkey=""; goalkey=""; over=""; tstep_shown=-1; newk.clear(); hud.visible=true; marks.visible=true; marks.fl.clear()
	# 顶栏
	var top=U.Paper.new("dark",8); top.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE); top.offset_bottom=58; hud.add_child(top)
	var h=U.row([],10); top.add_child(h); h.add_child(U.gap(4,0)); h.add_child(U.brush("自在卷" if sim.endless else D.CH[sim.ch].n,30,Color("f0d79a"))); h.add_child(U.gap(4,0))
	L.date=U.title("",21,U.CREAM); L.date.custom_minimum_size.x=112; L.sbar=U.Bar.new(5,112); var dc=U.col([L.date,L.sbar],2); dc.mouse_filter=Control.MOUSE_FILTER_PASS; dc.alignment=BoxContainer.ALIGNMENT_CENTER; h.add_child(dc)
	tip(dc,func(): return U.lbl("四季轮转，每季一昼夜。\n春日插秧，夏日防汛，秋日收割，冬日御寒。",17,U.INK,300))
	for q in [["money","g_money"],["pop","g_people"],["joy","peach"],["food","g_rice"],["rep","g_seal"]]:
		var r=U.row([U.pic(U.ico(q[1]),32)],6); r.mouse_filter=Control.MOUSE_FILTER_PASS; var a=U.lbl("",21,U.CREAM); var b=U.lbl("",14,Color("cdb27c")); L[q[0]]=a; L[q[0]+"2"]=b; var c=U.col([a,b],-4); c.custom_minimum_size.x=92; c.alignment=BoxContainer.ALIGNMENT_CENTER; r.add_child(c); h.add_child(r); tip(r,_toptip.bind(q[0]))
	h.add_child(U.grow())
	L.spd=[]
	for i in 4:
		var n=[0,1,2,4][i]; var b=U.btn("",func(): m.set_speed(n),"dark"); b.custom_minimum_size=Vector2(44,36); b.add_child(SpdIcon.new([0,1,2,3][i])); h.add_child(b); L.spd.append([n,b]); ttip(b,["暂停（空格）","常速（1）","两倍速（2）","四倍速（3）"][i])
	h.add_child(U.gap(6,0))
	for q in [["贸易",trade_panel,"设定货船买卖的货物（T）"],["政务",gov_panel,"赋税、政令与县志（G）"],["菜单",menu,"存档、设置与返回（Esc）"]]:
		var b=U.btn(q[0],q[1],"dark",18,62); h.add_child(b); ttip(b,q[2])
	# 货物
	var gp=U.Paper.new("silk",10); gp.position=Vector2(10,68); hud.add_child(gp); L.goods=GridContainer.new(); L.goods.columns=2; L.goods.add_theme_constant_override("h_separation",10); L.goods.add_theme_constant_override("v_separation",2); gp.add_child(L.goods)
	for g in D.GOODS:
		var a=U.lbl("",18); a.custom_minimum_size.x=36; a.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT; var tr=U.lbl("",14,U.GREEN); tr.custom_minimum_size.x=30; var r=U.row([U.pic(U.goods(g),27),a,tr],4); r.mouse_filter=Control.MOUSE_FILTER_PASS; L.goods.add_child(r); goodl[g]=[r,a,tr]; tip(r,_goodtip.bind(g))
	# 右栏
	rcol=U.col([],8); rcol.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT); rcol.offset_left=-332; rcol.offset_right=-10; rcol.offset_top=68; hud.add_child(rcol)
	goalp=U.Paper.new("silk",16); rcol.add_child(goalp); infop=U.Paper.new("silk",16); infop.visible=false; rcol.add_child(infop); alerts=U.col([],6); rcol.add_child(alerts)
	# 消息
	notes=U.col([],4); notes.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT); notes.offset_left=12; notes.offset_right=480; notes.offset_top=-330; notes.offset_bottom=-172; notes.alignment=BoxContainer.ALIGNMENT_END; hud.add_child(notes)
	# 营造栏
	bar=U.col([],4); bar.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE); bar.offset_top=-164; bar.offset_bottom=-8; bar.grow_vertical=Control.GROW_DIRECTION_BEGIN; bar.alignment=BoxContainer.ALIGNMENT_END; hud.add_child(bar)
	L.ip=U.Paper.new("silk",8); L.ip.size_flags_horizontal=Control.SIZE_SHRINK_CENTER; items=U.row([],4); L.ip.add_child(items); L.ip.visible=false; bar.add_child(L.ip)
	var cp=U.Paper.new("dark",6); cp.size_flags_horizontal=Control.SIZE_SHRINK_CENTER; var cr=U.row([],4); cp.add_child(cr); bar.add_child(cp)
	for i in D.CATS.size():
		var c=D.CATS[i]; var b=U.btn(c[1],func(): open_cat(c[0]),"dark",20,78); catb[c[0]]=b; cr.add_child(b); ttip(b,"按 F%d 打开"%(i+1))
	cr.add_child(U.gap(10,0))
	for q in [["flood","水患","照现在的水势，标出夏天会被淹没的地方（V）"],["bty","景致","各处的景致高低，商户与士绅最看重（B）"],["soil","地利","可种稻的田地、黏土与石脉（N）"]]:
		var b=U.btn(q[1],func(): set_over(q[0]),"dark",17,58); overb[q[0]]=b; cr.add_child(b); ttip(b,q[2])
	refresh()
# ---------- 刷新 ----------
func sg(v:float)->String: return ("+%d"%roundi(v)) if v>=0 else "%d"%roundi(v)
func refresh():
	var mr=sim.money_rate(); L.date.text="第%s年 %s"%[D.cn(sim.year),D.SNAME[sim.season]]; L.sbar.set_v(sim.st/D.SEASON,Color("c9a24c"))
	L.money.text=str(int(sim.money)); L.money.add_theme_color_override("font_color",Color("ef8a6a") if sim.money<0 else U.CREAM); L.money2.text="每季"+sg(mr[0]*(0.75+0.5*sim.joy/100.0)-mr[1])
	var room=0
	for b in sim.blds.values():
		if b.has("tier") and b.conn: room+=maxi(0,sim.capres(b.tier)-b.res.size())
	L.pop.text=str(sim.pop); L.pop2.text="闲%d 空位%d"%[sim.idle,room]; L.joy.text=str(int(sim.joy)); L.joy2.text="民心"+("安乐" if sim.joy>=80 else ("尚可" if sim.joy>=55 else ("不满" if sim.joy>=38 else "愤懑")))
	var fn=sim.food_need(); L.food.text=str(int(sim.food())); L.food2.text="可支%.1f季"%(sim.food()/fn) if fn>0 else "口粮"; L.food.add_theme_color_override("font_color",Color("ef8a6a") if fn>0 and sim.food()<fn*0.5 else U.CREAM)
	L.rep.text=str(sim.rep); L.rep2.text="名望 %d级"%sim.lvl
	for q in L.spd: q[1].modulate=Color(1.35,1.2,0.8) if q[0]==m.spd else Color(0.78,0.75,0.7)
	for g in goodl:
		var q=goodl[g]; var on=sim.stock[g]>=1 or sim.made[g]>0 or sim.fin[g]>0.5; q[0].visible=on
		if not on: continue
		var s=sim.stock[g]; q[1].text=str(int(s)); q[1].add_theme_color_override("font_color",U.GOLD.darkened(0.1) if s>=sim.capof(g)-0.6 else (U.RED if s<1 else U.INK))
		var n=sim.fin[g]-sim.fout[g]; q[2].text="" if absf(n)<0.6 else sg(n); q[2].add_theme_color_override("font_color",U.GREEN if n>0 else U.RED)
	for k in itemb: _itemstate(k)
	_goals(); _alerts(); tut_tick()
	if info_id>=0: _info()
func _toptip(k:String)->Control:
	var v=[]
	match k:
		"money":
			var r=sim.money_rate(); v=["县库的钱，单位为贯。","税入 %d，随民心高低增减"%int(r[0]*(0.75+0.5*sim.joy/100.0)),"维护 %d，其中官俸与河工 %d，城池越大花费越多"%[int(r[1]),int(sim.office()*sim.mod("upkeep"))],"贸易与委托所得另计"]
		"pop": v=["全城人口。有空屋、有余粮、民心不低，就会有人迁来。","闲：尚未派到差事的壮丁","空位：现有民居还能住下的人数"]
		"joy": v=["民心来自日用齐备、饮食多样与周围景致。","民心越高，迁来的人越多，税入与工坊产量也越高；低于三十，便会有人离开。"]
		"food": v=["稻米、鱼鲜、菜蔬合计。每人每季约吃半份。","三样齐全，民心更高，也是人家兴旺的条件。"]
		"rep":
			var nx=Sim.REPT[sim.lvl] if sim.lvl<Sim.REPT.size() else 0; v=["名望每升一级，朝廷便准你颁行一条政令。","距下一级还差 %d"%maxi(0,nx-sim.rep) if nx>0 else "已至最高一级"]
	return U.lbl("\n".join(v),17,U.INK,320)
func _goodtip(g:String)->Control:
	var who=[]; var use=[]
	for k in D.B:
		if D.B[k].get("out",{}).has(g): who.append(D.B[k].n)
		if D.B[k].get("in",{}).has(g): use.append(D.B[k].n)
	if g=="rice": who=["稻农舍"]
	for i in range(1,5):
		if D.TIERS[i].need.has(g): use.append(D.TIERS[i].n)
	var c=U.col([U.row([U.pic(U.goods(g),40),U.title(D.GOODS[g].n,24)]),U.lbl("存量 %d，仓廪上限 %d"%[int(sim.stock[g]),int(sim.capof(g))],17),U.lbl("近一季 入 %d，出 %d"%[roundi(sim.fin[g]),roundi(sim.fout[g])],17,U.INK2)])
	if who.size()>0: c.add_child(U.lbl("产自 "+"、".join(who),17))
	if use.size()>0: c.add_child(U.lbl("用于 "+"、".join(use),17,U.INK,300 if use.size()>4 else 0))
	c.add_child(U.lbl("卖价 %.1f 贯，买价 %.1f 贯"%[sim.sellp(g),sim.buyp(g)],17,U.INK2)); return c
# ---------- 目标与提醒 ----------
func goals()->Array:
	if sim.endless: return []
	var g=sim.goal(); var r=[]; r.append(["人口达到"+D.cn(g.pop),sim.pop,g.pop])
	for i in [2,3,4]:
		if g.has("t%d"%i):
			var n=0
			for j in range(i,5): n+=sim.tcount[j]
			r.append(["安居的%s满%s户"%[D.TIERS[i].n,D.cn(g["t%d"%i])],n,g["t%d"%i]])
	r.append(["建成"+sim.nm(D.CH[sim.ch].wonder),sim.wonder,4]); return r
func _goals():
	goalp.visible=not infop.visible and not (tut_on() and sim.won)
	var ad=advise(); var gs=goals(); var key=str(gs)+str(sim.tut)+str(ad.map(func(a): return a[0]))+str(snappedf(sim.peak,0.1))+str(sim.won)
	if key==goalkey: return
	goalkey=key; U.clear(goalp); var c=U.col([],7); goalp.add_child(c)
	if tut_on():
		var t=TUT[sim.tut]; c.add_child(U.row([U.title(t[0],22,U.RED),U.grow(),U.lbl("%d／%d"%[sim.tut+1,TUT.size()],15,U.INK2)])); c.add_child(U.lbl(t[1],18,U.INK,288)); var sk=U.btn("不再指引",func(): sim.tut=99; goalkey=""; pulse_off(),"flat",14); sk.size_flags_horizontal=Control.SIZE_SHRINK_END; c.add_child(sk); return
	if gs.size()>0:
		c.add_child(U.title("此卷所求" if not sim.won else "此卷已成",22,U.RED))
		for q in gs:
			var done=q[1]>=q[2]; var b=U.Bar.new(6,288); b.set_v(float(q[1])/q[2],U.GREEN if done else U.GOLD); c.add_child(U.row([U.lbl(q[0],18,U.INK2 if done else U.INK),U.grow(),U.lbl("已成" if done else "%d／%d"%[q[1],q[2]],16,U.GREEN if done else U.INK2)])); c.add_child(b)
		c.add_child(U.gap(0,2))
	var pr=U.row([U.lbl("来夏水位" if sim.season>1 or (sim.season==1 and sim.st>60) else "今夏水位",18),U.lbl("%.1f 尺"%sim.peak,20,U.BLUE),U.grow(),U.btn("看水患",func(): set_over("flood"),"silk",15)]); pr.mouse_filter=Control.MOUSE_FILTER_PASS; c.add_child(pr)
	tip(pr,func(): return U.lbl("江水年年见涨，汛期在夏季中段。\n本年水势 %.1f 尺\n山林 %s 尺（砍伐愈多，水愈高）\n沟渠 %s 尺（每四十段降一尺）\n合计 %.1f 尺"%[sim.fbase,"%+.1f"%sim.fforest,"%+.1f"%sim.fcanal,sim.peak],17,U.INK,320))
	if ad.size()>0:
		c.add_child(U.line(288)); c.add_child(U.title("眼下要紧的事",19,U.INK2))
		for a in ad:
			var b=U.btn(a[0],a[1],"flat",17); b.alignment=HORIZONTAL_ALIGNMENT_LEFT; b.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART; b.custom_minimum_size=Vector2(288,0); c.add_child(b)
func pickb(k:String)->Callable: return func(): open_cat(D.B[k].cat); m.set_tool(k)
func advise()->Array:
	var r=[]; var s=sim; var vac=0; var fl=0; var cnt={}; var nl=null; var nw=0
	for b in s.blds.values():
		cnt[b.k]=cnt.get(b.k,0)+1
		if b.st=="nolink" and b.built>=1 and nl==null: nl=b
		if b.st=="noworker": nw+=1
		if b.has("tier") and b.conn: vac+=maxi(0,s.capres(b.tier)-b.res.size())
	if nl: r.append([s.nm(nl.k)+"还没有接上道路",func(): m.focus(nl.id)])
	var fn=s.food_need()
	if s.pop>8 and s.food()<fn*0.7: r.append(["口粮只够%s，要添渔埠或菜圃"%("半季" if s.food()<fn*0.5 else "大半季"),pickb("fishery")])
	if s.season==2 and s.stock.charcoal+s.stock.wood<s.tcount[1]+s.tcount[2]+s.tcount[3]+s.tcount[4]: r.append(["冬天将至，柴炭备得不够",pickb("charcoal")])
	if vac==0 and s.joy>=38: r.append(["民居已经住满，新来的人无处落脚",pickb("house")])
	elif nw>=2 and s.idle==0: r.append(["%s处缺少人手，可添民居招人"%D.cn(nw),pickb("house")])
	if s.season==0 or s.season==3:
		var fc=s.flood_cells(); var hit=null
		for b in s.blds.values():
			if hit==null and not D.B[b.k].has("shore") and D.B[b.k].cat!="scene" and fc[W.idx(b.x+b.sx/2,b.y+b.sy/2)] and s.peak*D.CHI>b.h: hit=b
			if hit!=null: fl+=1; hit=hit if fl==1 else hit; break
		if hit: r.append(["照此水势，%s一带夏天会被淹"%s.nm(hit.k),func(): set_over("flood",true); m.focus(hit.id,false)])
	if r.size()<3:
		var miss={}
		for h in s.blds.values():
			if h.has("tier") and h.res.size()>0:
				for q in (h.miss if h.get("miss",[]).size()>0 else s.next_missing(h)): miss[q]=miss.get(q,0)+1
		var ks=miss.keys(); ks.sort_custom(func(a,b): return miss[a]>miss[b]); var n=0
		for q in ks:
			if n>=2 or r.size()>=3: break
			var k=_provider(q); n+=1; r.append(["%s户人家在等：%s"%[D.cn(miss[q]),q.replace("（","，").replace("）","")],pickb(k) if k!="" else func(): pass])
	if not s.endless and s.wonder==0 and not cnt.has(D.CH[s.ch].wonder) and s.pop>=int(s.goal().pop*0.45): r.push_front(["%s可以动工了"%s.nm(D.CH[s.ch].wonder),pickb(D.CH[s.ch].wonder)])
	return r.slice(0,3)
func _provider(q:String)->String:
	for g in D.GOODS:
		if q.begins_with(D.GOODS[g].n):
			for k in D.B:
				if D.B[k].get("out",{}).has(g): return k
	if q.contains("食物"): return "garden"
	if q.begins_with("景致"): return "peach"
	if q=="冬季柴炭": return "charcoal"
	for k in D.B:
		if D.B[k].n==q: return k
	return ""
func _alerts():
	var a=[]
	if sim.offers.size()>0: a.append(["rep","可颁行政令%s条"%D.cn(sim.offers.size()),cards_panel,"g_seal","red"])
	if not sim.ev.is_empty(): a.append(["ev",sim.ev.t,event_panel,"g_paper","red"])
	if not sim.fest.is_empty() and sim.fest.at<=0: a.append(["fest",D.FESTIVALS[sim.fest.i][0]+"将至",fest_panel,"g_wine","silk"])
	if not sim.trib.is_empty():
		a.append(["trib","秋后交漕粮"+("，已备齐" if sim.can_trib() else ""),trib_panel,"g_rice","silk"])
	for o in sim.orders: a.append(["o"+str(o.who)+o.g+str(o.n),"%s订%s%d%s"%[o.who,D.GOODS[o.g].n,o.n,"，可交" if sim.stock[o.g]>=o.n else ""],order_panel,"g_"+o.g,"silk"])
	var k=str(a.map(func(q): return [q[0],q[1]]))
	if k==alertkey: return
	var old=alertkey; alertkey=k; U.clear(alerts)
	for q in a:
		var b=U.btn(" "+q[1],q[2],q[4],18); b.icon=U.ico(q[3]); b.expand_icon=true; b.add_theme_constant_override("icon_max_width",30); b.alignment=HORIZONTAL_ALIGNMENT_LEFT; b.custom_minimum_size=Vector2(322,42); b.clip_text=true; alerts.add_child(b)
		if old!="" and not old.contains(q[1]) and q[4]=="red": U.pop.call_deferred(b)
func say(kind:String,t:String,at=null):
	if not hud.visible: return
	if notes.get_child_count()>=5: var o=notes.get_child(0); notes.remove_child(o); o.queue_free()
	var c={"good":Color("cfe0a8"),"bad":Color("f3a487"),"info":U.CREAM,"envoy":Color("f0c48a"),"flood":Color("9cc8e0"),"rep":Color("f3d47c")}.get(kind,U.CREAM)
	var p=PanelContainer.new(); p.add_theme_stylebox_override("panel",U.sb(Color(0.13,0.085,0.045,0.80),Color(0.6,0.45,0.22,0.6),1,3,10)); p.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN; var l=U.lbl(t,17,c); p.add_child(l); notes.add_child(p)
	if t.length()>26: l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x=440
	if at is Vector2:
		p.mouse_filter=Control.MOUSE_FILTER_STOP; p.mouse_default_cursor_shape=Control.CURSOR_POINTING_HAND; p.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed: m.cam.jump(at,minf(m.cam.t_dist,26)))
	else: p.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var tw=p.create_tween().set_ignore_time_scale(true); p.modulate.a=0; tw.tween_property(p,"modulate:a",1.0,0.2); tw.tween_interval(7.0); tw.tween_property(p,"modulate:a",0.0,1.2); tw.tween_callback(p.queue_free)
# ---------- 营造栏 ----------
func open_cat(c:String,toggle:=true):
	if cat==c and toggle and L.ip.visible: close_cat(); m.set_tool(""); return
	cat=c; U.clear(items); itemb.clear(); L.ip.visible=true
	for q in catb: catb[q].modulate=Color(1.35,1.2,0.85) if q==c else Color.WHITE
	for k in D.B:
		if D.B[k].cat!=c or (D.B[k].has("wonder") and not sim.endless and k!=D.CH[sim.ch].wonder): continue
		var b=U.btn("",func(): m.set_tool(k),"flat"); b.custom_minimum_size=Vector2(78,88); var v=U.col([U.pic(U.ico(k),58),U.lbl(D.B[k].n,17)],0); v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); v.alignment=BoxContainer.ALIGNMENT_CENTER; v.get_child(1).horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; b.add_child(v); items.add_child(b); itemb[k]=b; tip(b,_btip.bind(k)); newk.erase(k); _itemstate(k)
	if newk.values().has(c)==false: _catnew()
	L.ip.reset_size()
func close_cat():
	cat=""; L.ip.visible=false
	for q in catb: catb[q].modulate=Color.WHITE
func _itemstate(k:String):
	var b=itemb[k]; var why=sim.why_not(k); var ul=sim.unlocked(k); b.get_child(0).modulate=Color.WHITE if why=="" else (Color(1,1,1,0.62) if ul else Color(0.25,0.2,0.15,0.35)); var on=m.tool==k; if b.get_meta("on",false)!=on: b.set_meta("on",on); b.add_theme_stylebox_override("normal",U.sb(Color(0.65,0.22,0.12,0.22),U.RED,2) if on else U.sb(Color(0,0,0,0),Color(0,0,0,0)))
func _catnew():
	for c in catb:
		var n=newk.values().has(c); catb[c].text=(D.CATS.filter(func(q): return q[0]==c)[0][1])+(" ·" if n else "")
func unlock(k:String):
	newk[k]=D.B[k].cat; _catnew()
	if itemb.has(k): _itemstate(k)
func _btip(k:String)->Control:
	var d=D.B[k]; var c=U.col([U.row([U.title(d.n,24),U.grow(),U.lbl("" if d.has("tool") else "占地 %d×%d"%[d.s[0],d.s[1]],15,U.INK2)]),U.lbl(d.d,17,U.INK,330)],5)
	if not sim.unlocked(k): c.add_child(U.lbl(sim.untext(k),18,U.RED)); return c
	if k!="demolish": c.add_child(U.row([U.lbl("每格" if d.has("tool") else "造价",16,U.INK2),U.costs(sim.cost(k),sim,17)]))
	if d.get("up",0)>0 or d.has("w"): c.add_child(U.lbl(("每季维护 %d 贯"%d.up if d.get("up",0)>0 else "")+("    用工 %d 人%s"%[d.w,"（须%s以上）"%D.TIERS[d.wt].n if d.get("wt",1)>1 else ""] if d.has("w") else ""),16,U.INK2))
	if d.has("out"): c.add_child(_io(d.get("in",{}),d.out,D.SEASON/d.cyc))
	if d.has("b") and d.b[0]!=0: c.add_child(U.lbl("周围景致 %+d"%d.b[0],16,U.GREEN if d.b[0]>0 else U.RED))
	var w=sim.why_not(k); if w!="" and d.has("wonder"): c.add_child(U.lbl(w,17,U.RED,330))
	return c
func _io(i:Dictionary,o:Dictionary,n:float)->HBoxContainer:
	var r=U.row([],3)
	for g in i: r.add_child(U.pic(U.goods(g),24)); r.add_child(U.lbl(str(roundi(i[g]*n)),16))
	if i.size()>0: r.add_child(U.lbl(" 制成 ",15,U.INK2))
	for g in o: r.add_child(U.pic(U.goods(g),24)); r.add_child(U.lbl(str(roundi(o[g]*n)),16))
	r.add_child(U.lbl("  每季",15,U.INK2)); return r
func set_hint(t:String,ok:=true,cost:={}):
	if t=="" and cost.is_empty(): hint.visible=false; return
	hintl.text=t; hintl.visible=t!=""; hintl.add_theme_color_override("font_color",U.INK if ok else U.RED); U.clear(hintc)
	if cost.size()>0: hintc.add_child(U.costs(cost,sim,16))
	hint.visible=true; hint.reset_size(); var p=root.get_local_mouse_position()+Vector2(26,24); hint.position=Vector2(minf(p.x,root.size.x-hint.size.x-6),minf(p.y,root.size.y-hint.size.y-6))
# ---------- 叠加图 ----------
func set_over(k:String,force:=false):
	over="" if over==k and not force else k
	for q in overb: overb[q].modulate=Color(1.35,1.2,0.85) if q==over else Color.WHITE
	draw_over()
const LEGEND:={"flood":[["1a4d9e","眼下的水势会淹到"],["bf8026","堤岸"]],"bty":[["1f8052","景致宜人"],["9e3819","嘈杂脏乱"]],"soil":[["9e8517","淤泥肥田"],["408038","水源可及"],["b3401f","黏土"],["6b7585","山石"]]}
var legp:U.Paper; var legk:=""
func _legend(o:String):
	if o==legk and is_instance_valid(legp): return
	legk=o
	if is_instance_valid(legp): legp.queue_free()
	if not LEGEND.has(o): return
	legp=U.Paper.new("card",14); legp.mouse_filter=Control.MOUSE_FILTER_IGNORE; legp.size_flags_horizontal=Control.SIZE_SHRINK_CENTER; var rr=U.row([],14)
	for q in LEGEND[o]:
		var cr=ColorRect.new(); cr.color=Color(q[0]); cr.custom_minimum_size=Vector2(16,16); cr.size_flags_vertical=Control.SIZE_SHRINK_CENTER; cr.mouse_filter=Control.MOUSE_FILTER_IGNORE; rr.add_child(U.row([cr,U.lbl(q[1],16)],6))
	legp.add_child(rr); bar.add_child(legp); bar.move_child(legp,0)
func draw_over(k:=""):
	var o=k if k!="" else over; var w=sim.w; var tv=m.view.tv; _legend(o)
	match o:
		"": tv.overlay(false)
		"flood":
			var f=sim.flood_cells(); tv.overlay(true,func(x,y): var i=y*W.N+x; return Color(0.10,0.30,0.62,0.78) if f[i] and not w.water[i] else (Color(0.75,0.5,0.15,0.9) if w.dyke[i] else Color(0,0,0,0)))
		"bty": tv.overlay(true,func(x,y): var v=sim.beauty_at(Vector2(x+0.5,y+0.5)); return Color(0,0,0,0) if absf(v)<0.6 or w.water[y*W.N+x]==1 else (Color(0.12,0.50,0.32,clampf(v/12.0,0.12,0.85)) if v>0 else Color(0.62,0.22,0.10,clampf(-v/6.0,0.15,0.8))))
		"soil": tv.overlay(true,func(x,y): var i=y*W.N+x; return Color(0.70,0.25,0.12,0.8) if w.dep[i]==1 else (Color(0.42,0.46,0.52,0.9) if w.dep[i]==2 else (Color(0,0,0,0) if w.water[i] or w.irr[i]==0 else (Color(0.62,0.52,0.10,0.8) if w.silt[i]>0 else Color(0.25,0.50,0.22,0.55)))))
# ---------- 资讯 ----------
func show_info(id:int):
	info_id=id; infop.visible=id>=0; goalp.visible=id<0; info_t=0; ikey=""
	if id>=0: _info()
var ikey:=""
func _info():
	var b=sim.blds.get(info_id); if b==null: show_info(-1); m.view.select(-1); return
	var d=D.B[b.k]; var key=str([b.st,b.wk.size(),b.on,b.pri,b.get("tier",0),b.get("res",[]).size(),snappedf(b.eff,0.1),b.get("lock",false),b.get("miss",[]),b.get("stage",0),int(b.get("sat",0)/4.0),b.get("got",{}).values().map(func(v): return int(v)),int(b.get("lab",0)*10),b.built>=1,sim.next_missing(b) if b.has("tier") else 0])
	if key==ikey: return
	ikey=key; U.clear(infop); var c=U.col([],7); infop.add_child(c); var tn=sim.nm(b.k)
	if b.has("tier"): tn=D.TIERS[b.tier].n if b.res.is_empty() else sim.people[b.res[0]].n+"家"
	c.add_child(U.row([U.pic(U.ico(b.k),52),U.col([U.title(tn,25),U.lbl(D.TIERS[b.tier].n+"民居" if b.has("tier") else ("名胜" if d.has("wonder") else D.CATS.filter(func(q): return q[0]==d.cat)[0][1] if d.cat!="" else "官署"),15,U.INK2)],0),U.grow(),U.btn("合上",func(): m.pick(-1),"flat",16)]))
	if b.built<1.0: c.add_child(U.lbl("正在营造",18,U.INK2))
	elif b.st!="":
		var t=ST.get(b.st,""); if b.st.begins_with("noin:"): t="缺少"+D.GOODS[b.st.substr(5)].n
		c.add_child(U.lbl(t,18,U.RED if b.st!="full" and b.st!="winter" and b.st!="gather" else U.INK2))
	if b.has("tier"): _info_house(c,b)
	elif d.has("wonder"): _info_wonder(c,b)
	else:
		c.add_child(U.lbl(d.d,16,U.INK2,288))
		if d.has("cyc"): c.add_child(_io(sim.inputs(b),sim.outputs(b),sim.rate(b) if b.eff>0 else 0.0))
		if b.k=="farmhouse": var n=sim.farm_cells(b).size(); c.add_child(U.lbl("照管稻田 %d／%d 块，秋收约 %d"%[n,d.field,int(sim.farm_yield(b))],17,U.INK if n>=d.field*0.7 else U.RED))
		if b.k=="fishery" and b.get("crowd",0)>0: c.add_child(U.lbl("附近还有%s处渔埠，鱼群不够分"%D.cn(b.crowd),16,U.RED,288))
		if d.has("cyc") and b.dist>16: c.add_child(U.lbl("离仓廪较远，往返费时",16,U.RED))
		if b.k=="yamen": c.add_child(U.lbl("全城营造、仓储与政令皆出于此。",17,U.INK,288))
	if d.has("w"):
		c.add_child(U.row([U.lbl("人手 %d／%d"%[b.wk.size(),d.w],18),U.grow(),U.lbl("%s以上"%D.TIERS[d.wt].n if d.get("wt",1)>1 else "",15,U.INK2)])); _names(c,b.wk)
	var r=U.row([],5)
	if d.has("w"):
		r.add_child(U.btn("停工" if b.on else "开工",func(): b.on=not b.on; ikey="","silk",16)); var pb=U.btn(("寻常派工" if b.pri>1 else "先派人手"),func(): b.pri=1 if b.pri>1 else 2; ikey="","silk",16); r.add_child(pb); ttip(pb,"人手不足时，优先补足这一处")
	if b.has("tier"):
		var lb=U.btn("准许翻修" if b.lock else "暂不翻修",func(): b.lock=not b.lock; ikey="","silk",16); r.add_child(lb); ttip(lb,"翻修后能住更多人，税入更高，日用所需也随之增加")
	if b.k!="yamen" and not d.has("wonder"): r.add_child(U.btn("照样再建",func(): m.set_tool(b.k,b.r),"silk",16))
	if b.k!="yamen": r.add_child(U.btn("拆除",func(): m.ask_demolish(b.id),"silk",16))
	c.add_child(r)
func _names(c:Control,ids:Array):
	var f=HFlowContainer.new(); f.custom_minimum_size.x=288
	for p in ids.slice(0,14):
		if sim.people.has(p): var q=sim.people[p]; var b=U.btn(q.n,func(): m.follow(p),"flat",16); f.add_child(b); ttip(b,"%d岁，%s，第%s年迁来。点按可随行"%[q.age,D.TIERS[q.tier].n if q.work<0 or not sim.blds.has(q.work) else "在"+sim.nm(sim.blds[q.work].k)+"做事",D.cn(q.y)])
	c.add_child(f)
func _info_house(c:Control,b:Dictionary):
	var T=D.TIERS[b.tier]; c.add_child(U.row([U.lbl("住 %d／%d 人"%[b.res.size(),sim.capres(b.tier)],18),U.grow(),U.lbl("景致 %d"%int(floor(b.bty)),16,U.INK2)]))
	if b.res.is_empty(): c.add_child(U.lbl("屋子已经收拾停当，等人家搬来。" if b.conn else "门前没有道路，没有人愿意搬来。",17,U.INK2,288)); return
	var sb=U.Bar.new(8,180); sb.set_v(b.sat/100.0,U.GREEN if b.sat>=60 else (U.GOLD if b.sat>=38 else U.RED)); c.add_child(U.row([U.lbl("满意",16,U.INK2),sb,U.lbl(str(int(b.sat)),16)]))
	var f=HFlowContainer.new(); f.custom_minimum_size.x=288; f.add_theme_constant_override("h_separation",10)
	for n in T.need: var ok=sim.need_ok(b,n); f.add_child(U.lbl(("有" if ok else "缺")+D.NEED[n],16,U.GREEN if ok else U.RED))
	c.add_child(U.lbl("日用所需",16,U.INK2)); c.add_child(f)
	if b.tier<4:
		var nm=sim.next_missing(b); c.add_child(U.line(288))
		if b.get("miss",[]).size()>0: c.add_child(U.lbl("日用齐备之后才会翻修",16,U.INK2))
		elif nm.is_empty(): c.add_child(U.lbl("诸事齐备，不久便会翻修为%s人家"%D.TIERS[b.tier+1].n if b.res.size()>=T.cap*0.6 else "再多几口人，便会翻修",17,U.GREEN,288))
		else: c.add_child(U.lbl("要成为%s，还差："%D.TIERS[b.tier+1].n,16,U.INK2)); c.add_child(U.lbl("、".join(nm),17,U.INK,288))
	_names(c,b.res)
func _info_wonder(c:Control,b:Dictionary):
	var S=D.B[b.k].stages; c.add_child(U.lbl(D.B[b.k].d,16,U.INK2,288))
	for i in S.size():
		var done=i<b.stage; var cur=i==b.stage; c.add_child(U.lbl(("已成  " if done else ("在建  " if cur else "待建  "))+S[i][0],18,U.GREEN if done else (U.RED if cur else U.INK2)))
		if cur:
			var f=HFlowContainer.new(); f.custom_minimum_size.x=288
			for g in S[i][1]: f.add_child(U.row([U.pic(U.goods(g),26),U.lbl("%d／%d "%[int(b.got.get(g,0)),S[i][1][g]],17,U.GREEN if b.got.get(g,0)>=S[i][1][g] else U.INK)],2))
			c.add_child(f); var pb=U.Bar.new(8,288); pb.set_v(b.lab,U.GOLD); c.add_child(pb)
# ---------- 面板 ----------
func modal(w:Control,close:=true,dim:=0.45)->Control:
	var bg=ColorRect.new(); bg.color=Color(0.06,0.04,0.02,dim); bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); bg.mouse_filter=Control.MOUSE_FILTER_STOP; root.add_child(bg); root.move_child(tipbox,-1); var cc=CenterContainer.new(); cc.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); cc.mouse_filter=Control.MOUSE_FILTER_IGNORE; bg.add_child(cc); cc.add_child(w); modals.append(bg); bg.set_meta("close",close)
	if close: bg.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed: unmodal())
	U.pop.call_deferred(w); Snd.ui("open"); tipbox.visible=false; hint.visible=false; return bg
func unmodal():
	if modals.is_empty(): return
	var x=modals.pop_back(); x.queue_free(); tipbox.visible=false
func unmodal_all():
	while modals.size()>0: unmodal()
func esc()->bool:
	if modals.size()>0:
		if modals[-1].get_meta("close"): unmodal()
		return true
	return false
func head(t:String,close:=true)->HBoxContainer:
	var r=U.row([U.title(t,30),U.grow()])
	if close: r.add_child(U.btn("合上",unmodal,"flat",18))
	return r
func portrait(k:String,h:=300)->Control:
	var f=PanelContainer.new(); f.add_theme_stylebox_override("panel",U.sb(Color("c49a4c"),Color("6a4a28"),2,2,4)); var t=U.pic(load("res://assets/img/p_%s.webp"%k),0); t.custom_minimum_size=Vector2(h*0.727,h); f.add_child(t); return f
const NM:={"painter":"知微  画师","elder":"陶守田  老渡工","envoy":"裴度之  漕运使","merchant":"秦九娘  客商","carpenter":"蒋承  大木匠"}
func event_panel():
	if sim.ev.is_empty(): return
	var e=sim.ev; var p=U.Paper.new("silk",26); var c=U.col([],12); c.custom_minimum_size.x=520; p.add_child(U.row([U.col([portrait(e.w,330),U.lbl(NM[e.w],18,U.INK2)]),c],24)); c.add_child(head(e.t)); c.add_child(U.lbl(e.d,20,U.INK,520)); c.add_child(U.gap(0,8))
	for i in e.o.size():
		var o=e.o[i]; var why=sim.opt_ok(i); var b=U.btn(o[0],func():
			var t=sim.choose_event(i); U.clear(c); c.add_child(U.title(e.t,30)); c.add_child(U.lbl(t,20,U.INK,520)); c.add_child(U.gap(0,10)); c.add_child(U.btn("知道了",unmodal,"red",20,140)); Snd.jingle("card"),"silk",19); b.alignment=HORIZONTAL_ALIGNMENT_LEFT; b.disabled=why!=""; c.add_child(b)
		var eff=U.row([],4); var x=o[1]
		if x.has("pay"): eff.add_child(U.lbl("付出",15,U.INK2)); eff.add_child(U.costs(x.pay,sim,15))
		if x.has("gain"): eff.add_child(U.lbl("得到",15,U.INK2)); eff.add_child(U.costs(x.gain,null,15))
		if x.get("rep",0)!=0: eff.add_child(U.lbl("名望 %+d"%x.rep,15,U.GREEN if x.rep>0 else U.RED))
		if x.get("joy",0)!=0: eff.add_child(U.lbl("民心 %+d"%x.joy,15,U.GREEN if x.joy>0 else U.RED))
		if x.has("people"): eff.add_child(U.lbl("来 %d 人"%x.people,15,U.GREEN))
		if x.has("crop") or x.has("sick") or x.has("burn"): eff.add_child(U.lbl("恐有后患",15,U.RED))
		if eff.get_child_count()>0: c.add_child(eff)
	modal(p)
func card(k:String,cb:Callable,w:=236)->Control:
	var q=D.CARDS[k]; var b=U.Paper.new("card",12); b.mouse_default_cursor_shape=Control.CURSOR_POINTING_HAND; var im=TextureRect.new(); im.texture=U.ico("c_"+k); im.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; im.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.custom_minimum_size=Vector2(w,w*1.12); im.mouse_filter=Control.MOUSE_FILTER_IGNORE; im.clip_contents=true
	var t=U.title(q.n,26,U.RED); t.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; var l=U.lbl(q.d,18,U.INK,w); l.custom_minimum_size.y=86; l.vertical_alignment=VERTICAL_ALIGNMENT_TOP; b.add_child(U.col([im,t,l],8))
	if cb.is_valid():
		b.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed and e.button_index==1: cb.call())
		b.mouse_entered.connect(func(): Snd.ui("hover"); b.pivot_offset=b.size/2; var tw=b.create_tween().set_ignore_time_scale(true); tw.tween_property(b,"scale",Vector2(1.045,1.045),0.12))
		b.mouse_exited.connect(func(): var tw=b.create_tween().set_ignore_time_scale(true); tw.tween_property(b,"scale",Vector2.ONE,0.12))
	return b
func cards_panel():
	if sim.offers.is_empty(): return
	var c=U.col([],18); c.alignment=BoxContainer.ALIGNMENT_CENTER; var t=U.title("颁行一条政令",38,U.CREAM); t.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; c.add_child(t); var r=U.row([],22); c.add_child(r)
	for k in sim.offers[0]: r.add_child(card(k,func(): sim.choose_card(k); Snd.jingle("card"); unmodal(); refresh(); say("good","《%s》已颁行全城"%D.CARDS[k].n)))
	var br=U.row([],12); br.alignment=BoxContainer.ALIGNMENT_CENTER; c.add_child(br); br.add_child(U.btn("暂且搁置",unmodal,"dark",18)); var rr=U.btn("另拟三条（余%d次）"%sim.rerolls,func(): if sim.reroll(): unmodal(); cards_panel(),"dark",18); rr.disabled=sim.rerolls<=0; br.add_child(rr); modal(c,true,0.62)
func fest_panel():
	if sim.fest.is_empty(): return
	var f=D.FESTIVALS[sim.fest.i]; var p=U.Paper.new("silk",24); var im=U.pic(load("res://assets/img/ev_festival.webp"),0); im.custom_minimum_size=Vector2(600,300); im.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.clip_contents=true; var c=U.col([im,head(f[0]),U.lbl(f[1]+"办起来，一季之内全城民心增加八点。",20,U.INK,600)],10); p.add_child(c); var r=U.row([],14); c.add_child(r)
	for mo in [false,true]:
		var co=sim.fest_cost(mo); var b=U.btn("用城中所备" if not mo else "出钱采买",func(): if sim.hold_fest(mo): unmodal(); Snd.play("sfx_firecracker",-4); Snd.jingle("up"),"red" if not mo else "silk",19); b.disabled=sim.afford(co)!=""; r.add_child(U.col([b,U.costs(co,sim,17)]))
	modal(p)
func trib_panel():
	if sim.trib.is_empty(): return
	var p=U.Paper.new("silk",26); var c=U.col([],12); c.custom_minimum_size.x=460; p.add_child(U.row([portrait("envoy",300),c],24)); c.add_child(head("漕粮")); c.add_child(U.lbl("今秋漕船到岸，请按下列数目装船。如数起运，名望增加四点，朝廷照市价九成给付；到冬天仍未交齐，名望与民心都要受损。",19,U.INK,460)); c.add_child(U.costs(sim.trib,sim,22)); var b=U.btn("装船起运",func(): sim.give_trib(); unmodal(),"red",20,150); b.disabled=not sim.can_trib(); c.add_child(b); modal(p)
func order_panel():
	var p=U.Paper.new("silk",24); var c=U.col([head("委托")],12); c.custom_minimum_size.x=620; p.add_child(c)
	if sim.orders.is_empty(): c.add_child(U.lbl("眼下没有委托。",19,U.INK2))
	for i in sim.orders.size():
		var o=sim.orders[i]; var b=U.btn("交付",func(): if sim.fill_order(i): unmodal(); order_panel(),"red",18,80); b.disabled=sim.stock[o.g]<o.n; c.add_child(U.row([U.pic(U.goods(o.g),40),U.col([U.lbl("%s要%s"%[o.who,D.GOODS[o.g].n],19),U.lbl("现有 %d，尚余%.1f季"%[int(sim.stock[o.g]),o.t/D.SEASON],15,U.INK2)],0),U.grow(),U.lbl("要 %d"%o.n,19),U.gap(12,0),U.pic(U.goods("m"),28),U.lbl(str(o.pay),19),U.lbl("名望 +%d"%o.rep,16,U.GREEN),U.gap(8,0),b])); c.add_child(U.line(620))
	modal(p)
func trade_panel():
	if m.view==null: return
	var p=U.Paper.new("silk",24); var c=U.col([head("贸易")],8); p.add_child(c); c.add_child(U.lbl("货船约每季来一趟半，每趟装卸各以三十份为限。" if sim.has_dock() else "建成码头并派足人手之后，货船便会来此停靠。",18,U.INK2 if sim.has_dock() else U.RED)); var g=GridContainer.new(); g.columns=2; g.add_theme_constant_override("h_separation",34); g.add_theme_constant_override("v_separation",4); c.add_child(g)
	for k in D.GOODS:
		var o=sim.trade[k]; var r=U.row([],6); r.add_child(U.pic(U.goods(k),32)); var n=U.lbl(D.GOODS[k].n,18); n.custom_minimum_size.x=42; r.add_child(n); var s=U.lbl("存%d"%int(sim.stock[k]),15,U.INK2); s.custom_minimum_size.x=48; r.add_child(s); var mb=U.btn("",func(): pass,"silk",16,64); var th=U.lbl("",17); th.custom_minimum_size.x=104; th.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; var pr=U.lbl("",15,U.INK2); pr.custom_minimum_size.x=66
		var up=func(): mb.text=["不买卖","卖出","买进"][o[0]]; U.skin(mb,["silk","red","dark"][o[0]]); th.text=["","留足 %d","补到 %d"][o[0]]%([o[1]] if o[0]>0 else []); pr.text="" if o[0]==0 else "每份%.1f"%(sim.sellp(k) if o[0]==1 else sim.buyp(k))
		mb.pressed.connect(func(): o[0]=(o[0]+1)%3; up.call()); r.add_child(mb); r.add_child(U.btn("减",func(): o[1]=maxi(0,o[1]-10); up.call(),"flat",16)); r.add_child(th); r.add_child(U.btn("增",func(): o[1]=mini(300,o[1]+10); up.call(),"flat",16)); r.add_child(pr); up.call(); g.add_child(r)
	modal(p)
func gov_panel():
	var p=U.Paper.new("silk",24); var c=U.col([head("政务")],10); c.custom_minimum_size.x=860; p.add_child(c); var tr=U.row([U.lbl("赋税",20)],8); c.add_child(tr)
	for i in 3:
		var b=U.btn(["轻税","常税","重税"][i],func(): sim.taxr=i; unmodal(); gov_panel(),"red" if sim.taxr==i else "silk",18,74); tr.add_child(b); ttip(b,["税入减三成，民心上升","不增不减","税入增三成五，民心下降"][i])
	tr.add_child(U.gap(30,0)); tr.add_child(U.lbl("民居翻修",20)); var hb=U.btn("全城暂缓" if sim.hold_up else "照常进行",func(): sim.hold_up=not sim.hold_up; unmodal(); gov_panel(),"red" if sim.hold_up else "silk",18); tr.add_child(hb); ttip(hb,"暂缓之后，各家都不再翻修，可以先积攒砖瓦")
	var g=GridContainer.new(); g.columns=4; g.add_theme_constant_override("h_separation",14); c.add_child(g)
	for q in [["人口",0,U.BLUE],["民心",1,U.GREEN],["县库",2,U.GOLD],["口粮",3,U.RED]]: var ct=Chart.new(sim.hist,q[1],q[2]); ct.custom_minimum_size.x=204; g.add_child(U.col([U.lbl(q[0]+("  %d"%int(sim.hist[-1][q[1]]) if sim.hist.size()>0 else ""),17),ct],3))
	c.add_child(U.line(860)); c.add_child(U.lbl("已颁政令",20)); var f=HFlowContainer.new(); f.custom_minimum_size.x=860; f.add_theme_constant_override("h_separation",8); f.add_theme_constant_override("v_separation",8)
	if sim.cards.is_empty(): f.add_child(U.lbl("尚未颁行政令。名望升级之后，可三选其一。",17,U.INK2))
	for k in sim.cards: var b=U.btn(D.CARDS[k].n,func(): pass,"silk",17); f.add_child(b); ttip(b,D.CARDS[k].d)
	c.add_child(f); c.add_child(U.line(860)); c.add_child(U.lbl("县志",20)); var sc=ScrollContainer.new(); sc.custom_minimum_size=Vector2(860,190); var lv=U.col([],3); sc.add_child(lv); c.add_child(sc); var lg=sim.log_.duplicate(); lg.reverse()
	for q in lg: lv.add_child(U.lbl("第%s年%s  %s"%[D.cn(q[0]),D.SNAME[q[1]],q[3]],16,U.RED if q[2]=="bad" else U.INK))
	modal(p)
func confirm(t:String,yes:String,cb:Callable):
	var p=U.Paper.new("silk",26); p.add_child(U.col([U.lbl(t,21,U.INK,420),U.gap(0,10),U.row([U.btn(yes,func(): unmodal(); cb.call(),"red",19,130),U.btn("再想想",unmodal,"silk",19,110)],14)],8)); modal(p)
func menu():
	var p=U.Paper.new("silk",30); var c=U.col([U.title("千里上河",36,U.RED)],10); c.get_child(0).horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; p.add_child(c)
	for q in [["继续",unmodal],["存档",func(): m.save_town(); unmodal(); say("good","已经存好")],["读取上次存档",func(): m.load_last()],["入画（隐去界面）",func(): unmodal(); m.photo(true)],["玩法说明",help],["设置",settings],["返回长卷",func(): m.save_town(); m.to_map()]]: c.add_child(U.btn(q[0],q[1],"silk",20,260))
	modal(p)
func help():
	var p=U.Paper.new("silk",28); var t="[b][/b]"; t="视角    WASD 或方向键平移，滚轮远近，按住中键或 Q、E 转动\n营造    F1 至 F8 打开各类，R 转向，按住拖动可连续铺设，右键或 Esc 收手\n修改    点选建筑可看详情；C 照样再建；X 拆除；Z 撤回刚建的一处，十二秒内全额退还\n时间    空格暂停，1、2、3 调节快慢。暂停时也能营造\n图层    V 水患，B 景致，N 地利；T 贸易，G 政务；H 入画\n\n城池如何兴旺\n一、民居靠近道路便有人迁来，有余粮、民心不低，来的人才多。\n二、日用齐备，备好砖瓦木料，茅屋便会翻修成瓦房，税入随之增加。\n三、江水年年见涨。筑堤、开渠、上山、护林，都是办法，可以并用。\n四、淹过的田地会留下淤泥，此后两年收成更好，低地未必都要护住。\n五、名望每升一级，可在三条政令中择一颁行，各卷的走向由此不同。\n六、建成名胜并达到此卷所求，便可题跋合卷，前往下游。"
	p.add_child(U.col([head("玩法说明"),U.lbl(t,19,U.INK,820)],12)); modal(p)
func thanks():
	var p=U.Paper.new("silk",28); p.add_child(U.col([head("致谢"),U.lbl("字体    霞鹜文楷、站酷小薇、马善政楷书，均依 SIL OFL 1.1 授权\n声音    pepasystem、_lynks、Oscar de Ávila、Rimmer、Zeppo_Knight、LukaCafuka、cocoricosound、Filmscore、craigsmith、ganapataye、FenrirFangs、Vrymaa、rozhkovkirill、LiezelDippenaar、xkeril、ikbenraar、sophiehall3535，均取自 Freesound，依 CC0 授权\n图像与音乐    以 Astrocade 生成，经裁切与调整\n引擎    Godot Engine 4.5，依 MIT 授权\n\n谢谢《千里江山图》与《清明上河图》。",19,U.INK,760)],12)); modal(p)
func settings():
	var S=m.cfg; var p=U.Paper.new("silk",28); var c=U.col([head("设置")],12); c.custom_minimum_size.x=520; p.add_child(c)
	for q in [["bgm","音乐"],["amb","环境声"],["sfx","音效"]]:
		var s=HSlider.new(); s.max_value=1.0; s.step=0.05; s.value=S[q[0]]; s.custom_minimum_size=Vector2(300,28); s.value_changed.connect(func(v): S[q[0]]=v; m.apply_cfg()); var l=U.lbl(q[1],19); l.custom_minimum_size.x=110; c.add_child(U.row([l,s],12))
	var sp=HSlider.new(); sp.min_value=0.4; sp.max_value=2.0; sp.step=0.1; sp.value=S.cam; sp.custom_minimum_size=Vector2(300,28); sp.value_changed.connect(func(v): S.cam=v; m.apply_cfg()); var sl=U.lbl("移动视角",19); sl.custom_minimum_size.x=110; c.add_child(U.row([sl,sp],12))
	for q in [["quality","画质",["流畅","均衡","精细"]],["edge","贴边移动",["关","开"]],["full","全屏",["关","开"]],["scale","界面大小",["小","中","大"]]]:
		var l=U.lbl(q[1],19); l.custom_minimum_size.x=110; var r=U.row([l],8); var bs=[]; c.add_child(r)
		for i in q[2].size():
			var b=U.btn(q[2][i],func():
				S[q[0]]=i; m.apply_cfg()
				for j in bs.size(): U.skin(bs[j],"red" if j==i else "silk"),"red" if int(S[q[0]])==i else "silk",18,72); bs.append(b); r.add_child(b)
	modal(p)
# ---------- 对话与书信 ----------
var dlg:Control
func dialogue(lines:Array,done:Callable):
	var bg=Control.new(); bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); bg.mouse_filter=Control.MOUSE_FILTER_STOP; root.add_child(bg); modals.append(bg); bg.set_meta("close",false); dlg=bg; hint.visible=false
	var p=U.Paper.new("silk",22); p.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE); p.offset_left=230; p.offset_right=-230; p.offset_top=-300; p.offset_bottom=-28; bg.add_child(p); var i=[0]; var l=U.lbl("",23,U.INK,100); l.size_flags_horizontal=Control.SIZE_EXPAND_FILL; l.size_flags_vertical=Control.SIZE_EXPAND_FILL; l.vertical_alignment=VERTICAL_ALIGNMENT_TOP; var nmb=U.title("",23,U.RED); var ph=Control.new(); ph.custom_minimum_size=Vector2(166,226); var c=U.col([nmb,l],10); c.size_flags_horizontal=Control.SIZE_EXPAND_FILL; p.add_child(U.row([ph,c],24))
	var tw=[null]
	var show_=func():
		var q=lines[i[0]]; nmb.text=NM[q[0]]; l.text=q[1]; U.clear(ph); ph.add_child(portrait(q[0],226)); l.visible_ratio=0.0
		if tw[0]: tw[0].kill()
		tw[0]=l.create_tween().set_ignore_time_scale(true); tw[0].tween_property(l,"visible_ratio",1.0,q[1].length()*0.032)
	var nxt=func():
		if l.visible_ratio<0.98: tw[0].kill(); l.visible_ratio=1.0; return
		i[0]+=1; Snd.ui("click")
		if i[0]>=lines.size(): modals.erase(bg); bg.queue_free(); done.call()
		else: show_.call()
	var br=U.row([U.grow(),U.btn("略过",func(): modals.erase(bg); bg.queue_free(); done.call(),"flat",17),U.btn("继续",nxt,"red",18,90)],10); c.add_child(br); bg.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed and e.button_index==1: nxt.call()); show_.call()
func letter(t:String,after:Callable,img:="ev_painter"):
	var p=U.Paper.new("silk",36); var im=U.pic(load("res://assets/img/%s.webp"%img),0); im.custom_minimum_size=Vector2(430,560); im.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.clip_contents=true; var l=U.lbl(t,21,U.INK,560); l.add_theme_constant_override("line_spacing",9); l.visible_ratio=0.0; var tw=l.create_tween().set_ignore_time_scale(true); tw.tween_property(l,"visible_ratio",1.0,t.length()*0.05); var go=func():
		if l.visible_ratio<0.98:
			tw.kill()
			l.visible_ratio=1.0
			return
		unmodal()
		after.call()
	var b=U.btn("收信",go,"red",20,120)
	b.size_flags_horizontal=Control.SIZE_SHRINK_END; var c=U.col([l,U.gap(0,6),b],12); p.add_child(U.row([im,c],30)); modal(p,false,0.6)
func win_panel(outro:String):
	letter(outro,func():
		if sim.cards.is_empty(): m.finish_chapter(""); return
		var c=U.col([],16); var t=U.title("择一条政令，带往下游",36,U.CREAM); t.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; c.add_child(t); var f=GridContainer.new(); f.columns=5; f.add_theme_constant_override("h_separation",12); f.add_theme_constant_override("v_separation",12); c.add_child(f)
		for k in sim.cards.slice(0,10): f.add_child(card(k,func(): unmodal(); m.finish_chapter(k),150 if sim.cards.size()>5 else 190))
		modal(c,false,0.7))
# ---------- 引导 ----------
var tstep_shown:=-1; var pulse:Tween; var pulsed:Control
const TUT:=[
["看一看这片地方","按 WASD 平移，滚轮拉近拉远，按住鼠标中键转动。画面正中便是县衙，江水就在南边不远处。","","cam"],
["铺路","房屋都要挨着道路。打开“道路”，从县衙门前的石板路接着往外拖，先铺上十来格。","road","road"],
["给乡亲们安家","打开“民居”，沿路建上四处。门要朝着路，按 R 可以转向。没有铺到路的屋子不会有人搬来。","house","house"],
["一份口粮","在江边搭一处渔埠，船埠要伸进水里，靠岸的一头挨着路。渔埠一年四季都有收成。","fishery","fishery"],
["木料","营造样样要用木头。在树林近旁设一处伐木场，不过林子能拦住山洪，不可砍得太狠。","woodcutter","woodcutter"],
["水井","每户人家都要就近汲水。水井照应八步以内，摆放时亮起的圆圈便是它够得到的地方。","well","well"],
["再添一样吃食","菜圃种葵、芥、萝卜。家里有两样吃食，日子才算宽裕，往后翻修屋舍也少不了这一条。","garden","garden"],
["等人搬来","有空屋、有余粮，便会有船载着人来。把时间调快些，等城里满二十人。","","pop"],
["市集","人一多就要有个买卖东西的地方。在民居当中留一块三步见方的空地，设一处市集。","market","market"],
["备冬","冬天家家烧炭取暖。趁天还没冷，建一座炭窑，把木料烧成柴炭。","charcoal","charcoal"],
["认一认水势","江水每年夏天上涨，一年高过一年。点“水患”，蓝色之处便是今夏会淹到的地方，往后营造要避开，或者筑堤挡住。","","flood"],
["砖瓦","茅屋要翻成瓦房，少不了砖瓦。先在赭红的土地上设一处取土场，再到近旁砌一座砖瓦窑。两处都要人手，若是人不够，便再添几处民居。","claypit","brick"],
["放手去做","往后的路，大人自己拿主意吧。右边会写明此卷所求，还有眼下最要紧的事。陶伯和我都在城里。","","end"]]
func tut_on()->bool: return sim!=null and not sim.endless and sim.ch==0 and sim.tut<TUT.size()
func tut_tick():
	if not tut_on() or modals.size()>0: return
	var t=TUT[sim.tut]; if tstep_shown!=sim.tut: tstep_shown=sim.tut; tcam=m.cam.t_at; tdist=m.cam.t_dist; tt=0.0; goalkey=""
	tt+=0.25; pulse_to(t[2]); var n={}; for b in sim.blds.values(): n[b.k]=n.get(b.k,0)+1
	var ok=false
	match t[3]:
		"cam": ok=tt>3 and (m.cam.t_at.distance_to(tcam)>3 or absf(m.cam.t_dist-tdist)>4)
		"road": ok=sim.w.road.count(1)>=16
		"house": ok=n.get("house",0)>=4
		"pop": ok=sim.unlocked("market")
		"flood": ok=over=="flood" and tt>2
		"brick": ok=n.has("claypit") and n.has("brickkiln")
		"end": ok=tt>16
		_: ok=n.has(t[3])
	if ok: sim.tut+=1; goalkey=""; Snd.jingle("card"); pulse_off(); sim.money+=15
var tcam:=Vector3.ZERO; var tdist:=0.0; var tt:=0.0
func pulse_off():
	if pulse: pulse.kill(); pulse=null
	if is_instance_valid(pulsed): pulsed.self_modulate=Color.WHITE
	pulsed=null
func pulse_to(k:String):
	var c=null
	if k!="" and m.tool!=k: c=itemb[k] if itemb.has(k) else catb[D.B[k].cat]
	elif TUT[sim.tut][3]=="flood" and over!="flood": c=overb.flood
	if c==pulsed and is_instance_valid(pulsed): return
	pulse_off()
	if c==null: return
	pulsed=c; pulse=c.create_tween().set_loops().set_ignore_time_scale(true)
	if itemb.has(k): c.add_theme_stylebox_override("normal",U.sb(Color(0.85,0.55,0.12,0.45),U.GOLD,2))
	pulse.tween_property(c,"self_modulate",Color(2.3,1.7,0.8),0.5); pulse.tween_property(c,"self_modulate",Color.WHITE,0.5)
# ---------- 题首与长卷 ----------
var front:Control
func front_clear():
	if front: front.queue_free(); front=null
func title_screen():
	front_clear(); hud.visible=false; marks.visible=false; front=Control.new(); front.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); front.clip_contents=true; root.add_child(front); root.move_child(front,0); var im=TextureRect.new(); im.texture=load("res://assets/img/key.webp"); im.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; im.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); front.add_child(im); im.pivot_offset=Vector2(800,450); im.scale=Vector2(1.12,1.12); var tw=im.create_tween().set_loops(); tw.tween_property(im,"position:x",70.0,26).set_trans(Tween.TRANS_SINE); tw.tween_property(im,"position:x",-70.0,26).set_trans(Tween.TRANS_SINE)
	var sh=TextureRect.new(); var g=GradientTexture2D.new(); var gr=Gradient.new(); gr.set_color(0,Color(0.90,0.78,0.52,0.96)); gr.set_color(1,Color(0.90,0.78,0.52,0.0)); g.gradient=gr; sh.texture=g; sh.set_anchors_and_offsets_preset(Control.PRESET_LEFT_WIDE); sh.offset_right=760; sh.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; front.add_child(sh)
	var c=U.col([],12); c.set_anchors_and_offsets_preset(Control.PRESET_LEFT_WIDE); c.offset_left=110; c.offset_right=560; c.alignment=BoxContainer.ALIGNMENT_CENTER; front.add_child(c); c.add_child(U.brush("千里上河",124,U.INK)); c.add_child(U.title("沿一条江，建四座城，画成一幅长卷。",24,U.INK2)); c.add_child(U.gap(0,26))
	var any=m.prof.get("last",-1)>=0
	if any: c.add_child(U.btn("续卷",func(): m.resume(),"red",26,250))
	for q in [["展卷" if any else "开卷",map_screen],["自在卷",free_panel],["设置",settings],["玩法说明",help],["致谢",thanks],["离开",func(): get_tree().quit()]]:
		if q[0]=="离开" and OS.has_feature("web"): continue
		c.add_child(U.btn(q[0],q[1],"red" if q[0]=="开卷" else "silk",22,250))
	for b in c.get_children(): if b is Button: b.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN
func map_screen():
	front_clear(); unmodal_all(); hud.visible=false; marks.visible=false; front=ColorRect.new(); front.color=Color("2b1e13"); front.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); root.add_child(front); root.move_child(front,0)
	var t=U.title("千里江岸，自西向东",32,Color("f0d79a")); t.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE); t.offset_top=26; t.offset_bottom=74; t.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; front.add_child(t); var r=U.row([],0); r.set_anchors_and_offsets_preset(Control.PRESET_HCENTER_WIDE); r.offset_left=60; r.offset_right=-60; r.offset_top=-330; r.offset_bottom=330; front.add_child(r); var sd=Shader.new(); sd.code="shader_type canvas_item; uniform float k; void fragment(){ vec4 c=texture(TEXTURE,UV); float l=dot(c.rgb,vec3(.3,.6,.1)); vec3 s=mix(vec3(.20,.14,.08),vec3(.93,.80,.55),smoothstep(.0,.85,l)); COLOR=vec4(mix(s,c.rgb,k),1.0);}"
	for i in 4:
		var done=m.prof.done.has(i); var open=i==0 or m.prof.done.has(i-1); var has=m.has_town(i); var v=Control.new(); v.size_flags_horizontal=Control.SIZE_EXPAND_FILL; v.clip_contents=true; r.add_child(v); var im=TextureRect.new(); var at=AtlasTexture.new(); at.atlas=load("res://assets/img/key.webp"); at.region=Rect2(1774.0/4*i,0,1774.0/4,887); im.texture=at; im.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; im.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED; im.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); var sm=ShaderMaterial.new(); sm.shader=sd; sm.set_shader_parameter("k",1.0 if done else (0.35 if has else 0.0)); im.material=sm; v.add_child(im)
		var p=U.Paper.new("silk",14); p.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE); p.offset_left=26; p.offset_right=-26; p.offset_top=-258; p.offset_bottom=-22; v.add_child(p); var C=D.CH[i]; var c=U.col([U.lbl(C.sub,17,U.INK2),U.brush(C.n,44,U.RED if open else U.INK2)],4); p.add_child(c)
		if not open: c.add_child(U.lbl("上一卷合卷之后，方可前往",17,U.INK2,250)); continue
		c.add_child(U.lbl(["渡口小城，水势平缓","江心沙洲，年年淹水","茶山瓷土，平地难求","江海相接，风潮最烈"][i]+("\n已合卷" if done else ""),17,U.INK,250))
		if has: c.add_child(U.btn("回到城中" if done else "续卷",func(): m.enter(i),"red",19,150))
		c.add_child(U.btn("重开此卷" if has else "开卷",func(): start_panel(i),"silk" if has else "red",19,150))
		for b in c.get_children(): if b is Button: b.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN
	var bk=U.btn("返回题首",title_screen,"dark",20,130); bk.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT); bk.offset_left=60; bk.offset_top=-64; bk.offset_bottom=-24; bk.offset_right=190; front.add_child(bk)
const DF:=[["闲居","水势平缓，县库宽裕，适合慢慢营造。"],["赴任","沿江寻常光景，需要早作打算。"],["险滩","大水更凶，银钱更紧。"]]
func start_panel(i:int):
	var p=U.Paper.new("silk",28); var c=U.col([head(D.CH[i].n)],12); c.custom_minimum_size.x=520; p.add_child(c)
	for q in 3: c.add_child(U.row([U.btn(DF[q][0],func():
			if m.has_town(i): confirm("重开之后，此卷原先的城池会被新的存档取代。",DF[q][0],func(): m.begin(i,q))
			else: m.begin(i,q),"red" if q==1 else "silk",21,110),U.lbl(DF[q][1],18,U.INK,380)],14))
	if m.prof.legacy.size()>0: c.add_child(U.lbl("随身带来的政令："+"、".join(m.prof.legacy.map(func(k): return D.CARDS[k].n)),17,U.INK2,500))
	modal(p)
func free_panel():
	var p=U.Paper.new("silk",28); var c=U.col([head("自在卷")],12); c.custom_minimum_size.x=620; p.add_child(c); c.add_child(U.lbl("没有卷尾，四处名胜都可以建。挑一处地形，城池能建多大便建多大。",19,U.INK,620)); var st={"k":"ford","d":1}; var sd=LineEdit.new(); sd.text=str(randi()%90000+10000); sd.custom_minimum_size=Vector2(140,36); sd.add_theme_font_size_override("font_size",19); sd.add_theme_stylebox_override("normal",U.sb(Color("f3e7c4"),Color("7a5730"))); sd.add_theme_stylebox_override("focus",U.sb(Color(0,0,0,0),Color("a5361f"),2)); sd.add_theme_color_override("font_color",U.INK); sd.add_theme_color_override("caret_color",U.INK); sd.max_length=9
	for q in [["k",[["ford","渡口"],["delta","沙洲"],["hill","山城"],["coast","江口"]],"地形"],["d",[[0,"闲居"],[1,"赴任"],[2,"险滩"]],"水势"]]:
		var r=U.row([U.lbl(q[2],19)],10); var bs=[]; c.add_child(r)
		for o in q[1]:
			var b=U.btn(o[1],func():
				st[q[0]]=o[0]
				for z in bs: U.skin(z[0],"red" if z[1]==o[0] else "silk"),"red" if st[q[0]]==o[0] else "silk",19,90); bs.append([b,o[0]]); r.add_child(b)
	c.add_child(U.row([U.lbl("画稿编号",19),sd],10)); var br=U.row([U.btn("新开一卷",func(): m.begin_free(st.k,st.d,int(sd.text)),"red",21,150)],12); if m.has_town(4): br.add_child(U.btn("续上一卷",func(): m.enter(4),"silk",21,150))
	c.add_child(br); modal(p)

func banner(t:String,sub:=""):
	var c=U.col([],0); c.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP); c.offset_top=96; c.grow_horizontal=Control.GROW_DIRECTION_BOTH; c.alignment=BoxContainer.ALIGNMENT_CENTER; var a=U.brush(t,78,Color("f6e6bd")); a.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; a.add_theme_constant_override("outline_size",14); a.add_theme_color_override("font_outline_color",Color(0.16,0.09,0.04,0.75)); c.add_child(a)
	if sub!="": var b=U.lbl(sub,21,Color("f6e6bd")); b.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER; b.add_theme_constant_override("outline_size",8); b.add_theme_color_override("font_outline_color",Color(0.16,0.09,0.04,0.75)); c.add_child(b)
	hud.add_child(c); c.modulate.a=0; var tw=c.create_tween().set_ignore_time_scale(true); tw.tween_property(c,"modulate:a",1.0,0.5); tw.tween_interval(1.9); tw.tween_property(c,"modulate:a",0.0,1.0); tw.tween_callback(c.queue_free)
