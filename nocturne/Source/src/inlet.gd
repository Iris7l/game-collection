extends RefCounted
## Counter-mounted inlet. No stock or liquid is created by this projection.
## Pins reserve a visible owned UID; rotating the rack shut gives it back.
const LID:=Rect2(31,241,139,75)
const CASE:=Rect2(20,31,258,309)
const FOLD:=Rect2(207,39,61,26)
const LEVER:=Rect2(31,68,104,31)
const MINUS:=Rect2(143,68,30,31)
const PLUS:=Rect2(239,68,30,31)
const PURCHASE:=Rect2(32,267,106,30)
const PAPER:=Rect2(143,267,125,30)
const DRAIN:=Rect2(32,301,106,30)
const CANCEL:=Rect2(143,301,125,30)
const SAMPLE_CASE:=Rect2(40,444,243,82)
const SAMPLE_TITLE:=Rect2(48,470,93,48)
const SAMPLE_CUP:=Rect2(190,478,38,37)
const WF2_PRESS:=Rect2(146,474,38,38)
const BASE:=Color("#111c27")
const SEAM:=Color("#0b121c")
const LED:=Color("#87efdb")
const STEEL:=Color("#61747b")
const AMBER:=Color("#ffc875")
const HAZARD:=Color("#ffa48b")
const TEXT:=Color("#fbe4be")
const BRIDGE=preload("res://src/dry_bridge.gd")
const LABEL:={"":"空签","prism":"棱澈","glow":"微光","clear":"清透","clouded":"混浊"}
const REMEDY:={"FILTER_DRY":"滤纹盒已耗尽，请退芯更换。","KIT_OCCUPIED":"先从机座取回原瓶。","DRY_CUSTODY":"仅限自有真瓶，先到鉴物台核验。","NO_STRIP":"请先购买一张试纸，再拖到瓶身。","NOTHING_TO_TEST":"这只瓶是空的，试纸未耗用。","ALREADY_READ":"有本批测值，未重耗试纸。","STALE_READING":"换过内容，需再测才可换签。","ALREADY_LABELED":"原签与测值一致，无需重贴。","DEST_FULL":"接收瓶已满，未移出液体。","SOURCE_EMPTY":"源瓶已空，未移出液体。","EMPTY":"此瓶已空。","NO_CASH":"余额不足或试纸匣已满。","STALE":"柜台刚有变化，请重新取放。"}
const SAMPLE_ERRORS:={"WF1_CLOSED_ONLY":"只在未锁夜的水务间操作。","WF1_OCCUPIED":"封杯托已有原封杯；来样仍在你手中。","WF1_RIG":"请先装好真实夜净架。","WF1_SOURCE":"只接合法供给的浮穗单样；普通回潮液不收。","WF1_EMPTY_A":"A 要放已核验的自有空瓶；来样未用。","WF1_FILTER":"先装上能用的真滤纹盒；来样未用。","WF1_FILTER_SHORT":"本次滤芯余量不足，不取部分来样。","WF1_FLOW":"样本未交割，全部保留。","WF1_PROFILE":"这不是浮穗来样的单一路径。"}
var wf1_sample:=""
var wf2_hold:=""
var wf2_cup:=""
var wf2_rev:=-1
var opened:=false
var pins:=["",""]
var dose:=150000
var draining:=""
var drawing:=false
var sampling:=false
var valve_x:=0.0
var begin_rev:=-1
var nozzle_flash:=0.0
var nozzle_slot:=-1
var nozzle_amt:=0
var jet:Tween
var last_read:={}
var aim:=Vector2.ZERO

static func ml(n:int)->String:
	if n%1000==0:return str(n/1000)
	return "%d.%03d"%[n/1000,n%1000]

static func label(key:String)->String:
	return str(LABEL.get(key,"未标"))

static func slot(n:int)->Rect2:
	return Rect2(32+n*119,102,116,129)

static func stamp(n:int)->Rect2:
	return Rect2(32+n*119,233,116,30)

static func socket(p:Vector2)->int:
	for n in 2:
		if slot(n).has_point(p):return n
	return -1

func release(uid:String)->void:
	if uid==wf1_sample:wf1_sample=""
	var k:int=pins.find(uid)
	if k!=-1:pins[k]=""
	if uid==draining:draining=""

func close()->void:
	wf1_sample=""
	wf2_cancel()
	pins=["",""]
	opened=false
	interrupt()
	nozzle_flash=0

func interrupt()->void:
	drawing=false
	sampling=false
	draining=""
	valve_x=0

func active()->bool:
	return drawing or sampling

func projected(w:Dictionary)->Dictionary:
	return {"serial":w.serial,"volume_ul":w.volume_ul,"visible_tag":w.visible_tag}

func command(c,verb:String,args:Dictionary)->Dictionary:
	var was_signed:bool=int(c.visit.get("agreed",0))>0
	var out:Dictionary=c._send("dry_"+verb,args)
	if not out.ok:
		c._message(REMEDY.get(out.code,"操作未提交 · "+out.code),true)
		return out
	if was_signed and not c.visit.get("agreed",0):
		out["old_price_void"]=true
	c._price()
	return out

func _cue(out:Dictionary)->String:
	return " · 旧报价作废" if out.get("old_price_void",false) else ""

func _stream(c,k:int,arrived:int)->void:
	nozzle_slot=k
	nozzle_amt=arrived
	nozzle_flash=1.0
	if not c.is_inside_tree():return
	if jet:jet.kill()
	jet=c.create_tween()
	jet.tween_method(func(f:float):nozzle_flash=f;c.queue_redraw(),1.0,0.0,0.74)

func dock(c,uid:String,index:int)->bool:
	if uid in c.visitors or not c.items.has(uid) or c.items[uid].def!="bottled_water":
		c._message("只接自有冷凝瓶 · 客人物件不能动。",true)
		return false
	if not c.v.dry.vessels.has(uid):
		if not command(c,"adopt",{"uid":uid}).ok:return false
	var prev:int=pins.find(uid)
	if prev!=-1:pins[prev]=""
	pins[index]=uid
	c.staged.erase(uid)
	c.wet_basis.erase(uid)
	c._price()
	opened=true
	draining=""
	c._message("拖至排液口后确认倒空\n或由源瓶拖向接收瓶分装。")
	return true

func wf1_zone(c)->bool:
	return opened and c.night_rig and c.v.get("dry",{}).has("wf1") and not c.v.dry.machines.is_empty()

func sample_slot(c,uid:String)->Rect2:
	return SAMPLE_TITLE.grow(-4) if wf1_zone(c) and uid==wf1_sample else Rect2()

func sample_drop(c,uid:String,p:Vector2)->bool:
	if not wf1_zone(c) or not SAMPLE_CASE.has_point(p):return false
	var proj:Dictionary=c.v.dry.wf1
	if not SAMPLE_TITLE.has_point(p) or not proj.cup.is_empty():
		c._message("封杯托不收物件 · 未移交。",true)
		return true
	if uid not in proj.titles or uid in c.visitors or uid in c.v.get("display",[]):
		c._message(SAMPLE_ERRORS.WF1_SOURCE,true)
		return true
	wf1_sample=uid
	c._message("浮穗原件暂摆 · A 放已验空瓶并装真芯，再拉原阀。")
	return true

func wf2_mode(c)->String:
	return str(c.v.get("dry",{}).get("wf2",{}).get("status",""))

func wf2_cancel()->void:
	wf2_hold=""
	wf2_cup=""
	wf2_rev=-1

func wf2_control(c,p:Vector2)->bool:
	return wf1_zone(c) and WF2_PRESS.has_point(p) and wf2_mode(c)=="" and not c.v.dry.wf1.cup.is_empty()

func wf2_grip(c,p:Vector2)->bool:
	if not wf1_zone(c):return false
	var status:=wf2_mode(c)
	var cup:Dictionary=c.v.dry.wf1.cup
	if status=="pending" and SAMPLE_CUP.has_point(p):
		wf2_hold="piece"
		wf2_rev=int(c.v.rev)
		c._message("原片仍属托盘。拖到仓格松手。")
		return true
	if status!="" or cup.is_empty():return false
	if (wf2_cup=="" and SAMPLE_CUP.has_point(p)) or (wf2_cup==cup.id and SAMPLE_TITLE.has_point(p)):
		wf2_hold="cup"
		wf2_cup=""
		wf2_rev=int(c.v.rev)
		c._message("握住原封杯 · 拖入夹座。")
		return true
	return false

func wf2_finish(c,p:Vector2)->void:
	var held_kind:=wf2_hold
	var good_rev:bool=wf2_rev==int(c.v.rev) and wf2_rev==int(c.shop.core.state.rev)
	wf2_hold=""
	wf2_rev=-1
	if not wf1_zone(c) or not good_rev:
		c._message("状态已变化 · 出口仍保留原件。",true)
		return
	if held_kind=="cup":
		if SAMPLE_TITLE.has_point(p) and wf2_mode(c)=="" and not c.v.dry.wf1.cup.is_empty():
			wf2_cup=str(c.v.dry.wf1.cup.id)
			c._message("原封杯已夹好 · 尚未压制。")
		else:c._message("原封杯回到出口 · 没有压制。")
		return
	if held_kind!="piece":return
	if not c.GRID.has_point(p):
		c._message("未放入仓格 · 原片留在出口。",true)
		return
	var at:=Vector2i(((p-c.GRID.position)/44.0).floor())
	var got:=command(c,"wf2_claim",{"uid":c.v.dry.wf2.uid,"slot":{"bay":c.page,"x":at.x,"y":at.y,"turn":0}})
	if got.ok:c._message("同一原留样片已放入指定仓格 · 不可交易。")
	else:c._message("仓格被占或越界 · 同一原片仍在出口。",true)

func wf2_press(c)->void:
	if not wf1_zone(c) or wf2_hold!="" or wf2_mode(c)!="":return
	var cup:Dictionary=c.v.dry.wf1.cup
	if cup.is_empty() or wf2_cup!=cup.id:
		c._message("先把原封杯拖入夹座。",true)
		return
	var rigs:Array=c.v.dry.machines.keys()
	if rigs.is_empty():return
	var done:=command(c,"wf2_press",{"cup":cup.id,"rig":rigs[0]})
	if done.ok:
		wf2_cancel()
		c._message("已压成一枚留样片 · 出口待取。")
	else:c._message("未压制 · 原封杯保留。",true)

static func witness_art(c,rect:Rect2)->void:
	var q:=rect.grow(-minf(6.0,rect.size.x*.14))
	var cham:=4.0
	var pts:=PackedVector2Array([q.position+Vector2(cham,0),Vector2(q.end.x-cham,q.position.y),Vector2(q.end.x,q.position.y+cham),Vector2(q.end.x,q.end.y-cham),q.end-Vector2(cham,0),Vector2(q.position.x+cham,q.end.y),Vector2(q.position.x,q.end.y-cham),q.position+Vector2(0,cham)])
	c.draw_colored_polygon(pts,Color("#553b47"))
	c.draw_rect(Rect2(q.position+Vector2(5,5),Vector2(q.size.x-10,3)),AMBER)
	c.draw_line(Vector2(q.position.x+5,q.get_center().y+3),Vector2(q.end.x-5,q.get_center().y+3),LED,2.0)
	c.draw_circle(q.get_center()+Vector2(0,5),2.3,TEXT)

func wf2_container(c,rect:Rect2)->void:
	var p:=rect.get_center()
	c.draw_colored_polygon(PackedVector2Array([p+Vector2(-11,-8),p+Vector2(11,-8),p+Vector2(8,13),p+Vector2(-8,13)]),Color("#95765d"))
	c.draw_rect(Rect2(p+Vector2(-13,-13),Vector2(26,6)),LED)

func draw_wf1(c)->void:
	if not wf1_zone(c):return
	var got:Dictionary=c.v.dry.wf1.cup
	c.draw_rect(SAMPLE_CASE,BASE)
	c.draw_rect(SAMPLE_CASE.grow(-2),STEEL,false,1.4)
	var progress:=wf2_mode(c)
	if not got.is_empty():
		var heading:="夹座待压 · 原封杯未核销" if wf2_cup!="" else ("原片待取 · 拖入同仓" if progress=="pending" else ("留样已归仓 · 非商品" if progress=="stored" else "封杯在右 · 拖至左夹座"))
		c._words(heading,46,463,231,13,LED)
		c.draw_rect(SAMPLE_TITLE,Color("#283844"))
		c.draw_rect(SAMPLE_TITLE.grow(-2),LED if wf2_cup!="" else STEEL,false,1.0)
		if wf2_cup!="":wf2_container(c,SAMPLE_TITLE)
		else:c._words("杯夹",54,499,80,13,TEXT)
		if progress=="":
			c.draw_rect(WF2_PRESS,Color("#765f43") if wf2_cup!="" else Color("#283c47"))
			c.draw_rect(WF2_PRESS,STEEL,false,1.1)
			c._words("按压",146,496,38,12,AMBER if wf2_cup!="" else TEXT)
		c.draw_rect(SAMPLE_CUP,Color("#4b4040") if progress=="pending" else Color("#1e2d36"))
		c.draw_rect(SAMPLE_CUP.grow(-2),AMBER if wf2_hold!="" else STEEL,false,1.0)
		if wf2_hold=="cup":wf2_container(c,Rect2(c.cursor-Vector2(19,18),Vector2(38,36)))
		elif progress=="pending":
			if wf2_hold=="piece":
				if c.GRID.has_point(c.cursor):
					var at:=Vector2i(((c.cursor-c.GRID.position)/44.0).floor())
					var hint:=Rect2(c.GRID.position+Vector2(at)*44,Vector2(44,44))
					c.draw_rect(hint.grow(-2),Color("#74bfa95b"))
				witness_art(c,Rect2(c.cursor-Vector2(16,14),Vector2(32,28)))
			else:witness_art(c,SAMPLE_CUP)
		elif progress=="" and wf2_cup=="":wf2_container(c,SAMPLE_CUP)
		if progress=="pending":c._words("#"+str(c.v.dry.wf2.uid).right(3),232,498,43,12,AMBER)
		elif progress=="stored":c._words("已入",232,498,43,12,TEXT)
		return
	c._words("浮穗采收 · 只接单一来样",46,463,231,13,LED)
	c.draw_rect(SAMPLE_TITLE,Color("#283844"))
	c.draw_rect(SAMPLE_TITLE.grow(-2),LED if wf1_sample!="" else STEEL,false,1.0)
	if wf1_sample=="":c._words("原包落位" if got.is_empty() else "采收完成",50,495,87,13,TEXT)
	c.draw_rect(SAMPLE_CUP,Color("#4b4040") if not got.is_empty() else Color("#1e2d36"))
	c.draw_rect(SAMPLE_CUP.grow(-2),AMBER if not got.is_empty() else STEEL,false,1.0)
	if not got.is_empty():
		c.draw_colored_polygon(PackedVector2Array([Vector2(198,488),Vector2(219,488),Vector2(216,510),Vector2(201,510)]),Color("#95765d"))
		c.draw_rect(Rect2(196,483,25,7),LED)
		c._words("#"+str(got.source.uid).right(3),232,498,43,12,AMBER)
	c._words("封杯",146,498,41,13,TEXT)

func _pour_gate(c,source:String,k:int)->Dictionary:
	# Public measurements bound the intake, never predict the filtered yield.
	# Core remains authoritative for custody, filters, prices, and the actual receipt.
	if k<0 or k>=pins.size():return {"ok":false,"code":"PORT_CHANGED"}
	var target:String=pins[k]
	if source=="" or target=="" or source==target or source not in pins or source in c.visitors or target in c.visitors:
		return {"ok":false,"code":"PORT_CHANGED"}
	var wet:Dictionary=c.v.get("dry",{}).get("vessels",{})
	if not wet.has(source) or not wet.has(target) or not c.items.has(source) or not c.items.has(target):
		return {"ok":false,"code":"PORT_CHANGED"}
	var vessel:Dictionary=wet[target]
	var space:int=int(vessel.cap_ul)-int(vessel.volume_ul)
	var available:int=int(wet[source].volume_ul)
	if space<=0:return {"ok":false,"code":"DEST_FULL"}
	if available<=0:return {"ok":false,"code":"SOURCE_EMPTY"}
	return {"ok":true,"to":target,"space_ul":space,"max_ul":mini(mini(available,space),dose),"filtered":str(vessel.filter)!=""}

func _pour_status(c,code:String)->String:
	var en:bool=c.shop._launch_english()
	match code:
		"DEST_FULL":return "Receiver is full.\nNo liquid will move." if en else "接收瓶已满。\n不会移出液体。"
		"SOURCE_EMPTY":return "Source bottle is empty.\nNo liquid will move." if en else "源瓶已空。\n不会移出液体。"
		_:return "Seat both bottles again.\nNo liquid has moved." if en else "瓶位有变，重新放稳两只瓶。\n没有移出液体。"

func drop(c,uid:String,p:Vector2)->bool:
	if not opened:
		if not LID.has_point(p):return false
		dock(c,uid,0)
		return true
	draining=""
	if not CASE.has_point(p):return false
	if DRAIN.has_point(p):
		if uid not in pins:
			c._message("请先把自有瓶放进 A 或 B 槽。",true)
		elif c.v.dry.vessels[uid].volume_ul<=0:
			c._message("瓶已空，没有液体可回收。",true)
		else:
			draining=uid
			c._message("确认排出 %s mL？\n按左下红闸，原液不可取回。"%ml(c.v.dry.vessels[uid].volume_ul),true)
		return true
	var k:=socket(p)
	if k<0:
		c._message("对准瓶身卡槽放下。",true)
		return true
	var target:String=pins[k]
	if uid==target:
		c._message("原瓶原位 · 不会倒入自身。")
		return true
	if target=="":
		dock(c,uid,k)
		return true
	if uid not in pins:
		c._message("先放另一空槽，再抓源瓶拖向目标瓶。",true)
		return true
	var gate:=_pour_gate(c,uid,k)
	if not gate.ok:
		c._message(_pour_status(c,str(gate.code)),true)
		return true
	var out:=command(c,"pour",{"from":uid,"to":str(gate.to),"limit_ul":int(gate.max_ul)})
	if out.ok:
		_stream(c,k,out.events[0].arrived_ul)
		var prefix:="A → B" if k==1 else "B → A"
		var flow:Dictionary=out.events[0]
		if flow.filtered_out_ul>0:c._message("%s 流入 %s mL\n滤出 %s mL · 留 %s mL"%[prefix,ml(flow.carried_ul),ml(flow.filtered_out_ul),ml(flow.arrived_ul)])
		else:c._message("%s %s mL  ·  余 %s mL%s"%[prefix,ml(flow.arrived_ul),ml(c.v.dry.vessels[uid].volume_ul),_cue(out)])
	return true

func control(p:Vector2)->String:
	if not opened:return "inlet" if LID.has_point(p) else ""
	if not CASE.has_point(p):return ""
	if FOLD.has_point(p):return "fold"
	if MINUS.has_point(p):return "less"
	if PLUS.has_point(p):return "more"
	if LEVER.has_point(p):return "valve"
	if PURCHASE.has_point(p):return "buy_test"
	if PAPER.has_point(p):return "strip"
	if DRAIN.has_point(p):return "drain"
	if CANCEL.has_point(p):return "undo"
	for n in 2:
		if stamp(n).has_point(p):return "stamp"+str(n)
	return "housing"

func adjust(c,steps:int)->void:
	dose=clampi(dose+25000*steps,25000,750000)
	c._message("每次最多 %d mL · 余量不足会自动停。"%(dose/1000))

func act(c,key:String)->void:
	var pending:=draining
	draining=""
	match key:
		"inlet":
			opened=true
			c._message("从抽屉拖自有冷凝瓶进槽\n抓住 A 阀右拉接水。")
		"fold":
			close()
			c._message("水台收起 · 水量与签纸记录保留。")
		"less":adjust(c,-1)
		"more":adjust(c,1)
		"buy_test":
			var result:=command(c,"buy_strip",{})
			if result.ok:c._message("试纸扣 %d C · 从右侧抽一张拖到瓶上。"%BRIDGE.STRIP_PRICE)
		"drain":
			if pending=="" or pending not in pins:
				c._message("抓瓶拖向此口，再压一次红闸确认。")
				return
			var result:=command(c,"drain",{"vessel":pending})
			if result.ok:c._message("排出 %s mL · 瓶和旧签保留%s"%[ml(result.events[0].volume_ul),_cue(result)])
		"stamp0","stamp1":
			var uid:String=pins[0 if key=="stamp0" else 1]
			var read:Dictionary=c.v.dry.vessels.get(uid,{}).get("read",{})
			if read.is_empty():c._message("需先把试纸拖到有液体的瓶上。",true);return
			var result:=command(c,"relabel",{"vessel":uid,"sample":read.serial})
			if result.ok:c._message("已按实测换签 · "+label(read.grade)+_cue(result))
		"undo":
			if pending!="":c._message("已撤销排液 · 未改变液量。")
			else:
				pins=["",""]
				c._message("瓶子已回仓 · 保留水量与测值。")
		"strip","valve":c._message("按住阀门向右拉；试纸请拖到实瓶。")
		_:c._message("下方取实瓶，拖入 A 或 B 卡座。")
	c.queue_redraw()

func grip(c,p:Vector2)->bool:
	if not opened:return false
	var key:=control(p)
	if key!="drain" and key!="undo":draining=""
	if key not in ["valve","strip"]:return false
	if key=="strip":
		if c.v.dry.strips<1:c._message(REMEDY.NO_STRIP,true);return true
		sampling=true
		c._message("对准瓶身松手 · 挪开或按 Esc 不耗试纸。")
	else:
		if pins[0]=="":c._message("把自有空瓶拖进 A，再右拉阀门。",true);return true
		if p.x>78:c._message("从左侧铜把手向右拉，松手接水。");return true
		drawing=true
		valve_x=p.x
		c._message("右拉到尽头松手接水 · 移开或 Esc 取消。")
	begin_rev=c.v.rev
	aim=p
	return true

func motion(p:Vector2)->void:
	aim=p
	if drawing:valve_x=p.x

func finish(c,p:Vector2)->void:
	var was_drawing:=drawing
	interrupt()
	if c.v.rev!=begin_rev or c.shop.core.state.rev!=begin_rev:
		c._refresh(c.shop.core.view())
		c._message("状态已更新 · 本次未提交。",true)
		return
	if was_drawing:
		if p.x<108 or not LEVER.grow(10).has_point(p):
			c._message("阀已弹回 · 无取水。")
			return
		if wf1_sample!="":
			var out:=command(c,"wf1_filter",{"source_uid":wf1_sample,"to":pins[0]})
			if out.ok:
				var captured:Dictionary=out.events[0]
				_stream(c,0,captured.arrived_ul)
				c._message("浮穗已封一杯 · 原瓶留 %s mL"%ml(captured.arrived_ul))
			else:c._message(SAMPLE_ERRORS.get(out.code,"来样未处理，原物与钱保留。"),true)
			return
		var out:=command(c,"draw",{"to":pins[0],"limit_ul":dose})
		if out.ok:
			_stream(c,0,out.events[0].arrived_ul)
			var flow:Dictionary=out.events[0]
			if flow.filtered_out_ul>0:c._message("实接 %s mL · 滤出 %s\n瓶内净增 %s mL"%[ml(flow.carried_ul),ml(flow.filtered_out_ul),ml(flow.arrived_ul)])
			else:c._message("港口批次 D%d · 接入 %s mL%s"%[c.v.day,ml(flow.arrived_ul),_cue(out)])
	else:
		var k:=socket(p)
		if k<0 or pins[k]=="":
			c._message("未触到瓶身 · 试纸退回。")
			return
		var uid:String=pins[k]
		var out:=command(c,"test",{"vessel":uid})
		if out.ok:
			var read:Dictionary=out.events[0].read
			last_read[uid]=read.duplicate()
			c._message("试纸 −1 · %s mL\n实测%s · 旧签未改"%[ml(read.volume_ul),label(read.grade)])
			c.shop._sound("scan")
	c.queue_redraw()

func _shell(c,r:Rect2,color:Color)->void:
	c.draw_rect(r,SEAM)
	c.draw_rect(r.grow(-2),color.darkened(.38))
	c.draw_rect(Rect2(r.position+Vector2(2,2),r.size-Vector2(4,6)),color)
	c.draw_line(r.position+Vector2(3,3),r.position+Vector2(r.size.x-3,3),color.lightened(.33),1)
	c.draw_line(r.position+Vector2(2,4),r.position+Vector2(2,r.size.y-5),color.lightened(.18),1)

func _rivet(c,x:int,y:int)->void:
	c.draw_circle(Vector2(x,y),3,SEAM)
	c.draw_circle(Vector2(x-1,y-1),2,STEEL)
	c.draw_line(Vector2(x-1,y+1),Vector2(x+1,y-1),SEAM)

func _badge(c,r:Rect2,s:String,color:Color=STEEL)->void:
	var on:=r.has_point(c.cursor)
	_shell(c,r,color.lightened(.13) if on else color)
	c._words(s,int(r.position.x),int(r.get_center().y)+4,int(r.size.x),13,TEXT)

func _pipe(c,x:int,y:int,w:int)->void:
	for j in [[0,12,SEAM],[1,9,Color("#8b5442")],[2,4,Color("#df9963")],[2,1,TEXT],[7,2,Color("#513834")]]:
		c.draw_rect(Rect2(x,y+int(j[0]),w,int(j[1])),j[2])
	for a in [x+4,x+w-9]:
		_shell(c,Rect2(a,y-2,7,17),STEEL)

func _vial(c,p:Vector2,wet:Dictionary,scale:float=1.0,angle:float=0.0)->void:
	var ratio:float=float(wet.volume_ul)/float(wet.cap_ul)
	var h:int=floori(38*ratio)
	if wet.volume_ul>0:h=maxi(1,h)
	var glass:=Color("#426676")
	var tint:=Color("#3cabb4")
	c.draw_set_transform(p,angle,Vector2.ONE*scale)
	# Riveted glass jacket. Unknown grades use identical liquid colour.
	c.draw_rect(Rect2(-12,-24,24,52),SEAM)
	c.draw_rect(Rect2(-16,-19,32,43),SEAM)
	c.draw_rect(Rect2(-14,-18,28,41),glass)
	c.draw_rect(Rect2(-12,-17,24,39),Color("#133040"))
	if h>0:
		c.draw_rect(Rect2(-12,21-h,24,h),tint)
		c.draw_rect(Rect2(-12,21-h,24,1),LED)
		c.draw_rect(Rect2(6,22-h,5,maxi(0,h-1)),tint.darkened(.32))
	c.draw_rect(Rect2(-9,-16,2,34),Color("#b6f4ff90"))
	c.draw_rect(Rect2(-8,-15,5,3),Color("#d4fbffd0"))
	for y in range(-12,16,6):c.draw_line(Vector2(7,y),Vector2(10,y),TEXT)
	c.draw_rect(Rect2(-9,-26,18,7),STEEL)
	_shell(c,Rect2(-12,-33,24,12),STEEL)
	_shell(c,Rect2(-15,20,30,10),STEEL)
	c.draw_rect(Rect2(-14,21,27,2),AMBER)
	for x in range(-8,11,4):c.draw_rect(Rect2(x,-29,1,4),SEAM)
	c.draw_rect(Rect2(-14,0,20,8),Color("#d9bc86"))
	c.draw_rect(Rect2(-13,1,18,1),TEXT)
	c.draw_rect(Rect2(-10,3,9,2),Color("#615240"))
	c.draw_set_transform(Vector2.ZERO)

func _bottle(c,n:int)->void:
	var r:=slot(n)
	var x:=int(r.position.x)
	var uid:String=pins[n]
	var mark:="AB".substr(n,1)
	_shell(c,r,Color("#263c49"))
	c.draw_rect(Rect2(x+5,107,106,76),BASE)
	for k in range(0,10,2):c.draw_line(Vector2(x+9,118+k*6),Vector2(x+106,118+k*6),Color("#38515a61"))
	c._words(mark,x+9,124,18,16,AMBER)
	_pipe(c,x+35,103,46)
	c.draw_rect(Rect2(x+50,112,16,7),STEEL)
	var light:=LED if not uid.is_empty() else STEEL
	c.draw_rect(Rect2(x+91,111,12,4),light)
	var seat:=PackedVector2Array([Vector2(x+14,179),Vector2(x+26,166),Vector2(x+90,166),Vector2(x+102,179)])
	c.draw_colored_polygon(seat,STEEL)
	c.draw_rect(Rect2(x+14,179,88,4),SEAM)
	if uid.is_empty():
		c.draw_rect(Rect2(x+30,126,56,38),Color("#324c59"),false,1)
		c._words("入瓶",x+12,150,92,14,LED)
		c._words("空槽",x+4,199,108,14,TEXT)
		c._words("自有真瓶",x+4,218,108,13,STEEL.lightened(.45))
		_badge(c,stamp(n),"换签 "+mark,Color("#384750"))
	else:
		var w:Dictionary=c.v.dry.vessels[uid]
		if c.held!=uid:_vial(c,Vector2(x+58,148),w,.91)
		c._words(uid.right(3),x+77,137,34,12,TEXT)
		var scale:=Rect2(x+14,131,6,34)
		c.draw_rect(scale,SEAM)
		var h:=maxi(0,roundi(34.0*w.volume_ul/w.cap_ul))
		c.draw_rect(Rect2(x+15,165-h,4,h),LED)
		c._words(ml(w.volume_ul)+" mL",x+4,198,108,14,LED)
		var tested:=label(w.read.grade) if not w.read.is_empty() else ("已过期" if last_read.has(uid) else "未测")
		var issued:bool=not w.read.is_empty() and w.read.grade!=w.visible_tag
		c._words("签 "+label(w.visible_tag),x+5,216,106,13,AMBER)
		_badge(c,stamp(n),"测 "+tested+(" · 换签" if issued else ""),Color("#8b5441") if issued else Color("#254c54"))
		if nozzle_flash>.0 and n==nozzle_slot:
			c.draw_rect(Rect2(x+45,111,26,6),Color(LED,nozzle_flash))
			c.draw_rect(Rect2(x+19,145,79,22),Color(SEAM,nozzle_flash))
			c._words("+"+ml(nozzle_amt),x+19,161,78,13,Color(LED,nozzle_flash))
	if r.has_point(c.cursor) and (not c.held.is_empty() or sampling):
		var trim:=LED
		if c.held!="" and c.held in pins and uid!="" and uid!=c.held:
			var gate:=_pour_gate(c,c.held,n)
			if not gate.ok:trim=HAZARD
		c.draw_rect(r.grow(-1),trim,false,2)

func _paper(c,p:Vector2)->void:
	c.draw_set_transform(p,-.17,Vector2.ONE)
	c.draw_rect(Rect2(-23,-6,46,14),SEAM)
	c.draw_rect(Rect2(-22,-5,44,10),TEXT)
	for i in 3:
		c.draw_rect(Rect2(-19+8*i,-4,6,8),[AMBER,LED,STEEL][i])
	c.draw_set_transform(Vector2.ZERO)

func draw_unit(c)->void:
	if not opened:
		_shell(c,LID,Color("#344550"))
		_pipe(c,35,250,125)
		c.draw_rect(Rect2(39,269,122,34),BASE)
		for x in [46,151]:
			_rivet(c,x,307)
		c.draw_line(Vector2(57,307),Vector2(140,307),LED if LID.has_point(c.cursor) else STEEL,2)
		c._words("水务台 · 接瓶",35,292,128,15,LED)
		if LID.has_point(c.cursor):c.draw_rect(LID,AMBER,false,2)
		return
	c.draw_rect(Rect2(24,35,259,311),Color("#0a101cae"))
	_shell(c,CASE,Color("#485665"))
	c.draw_rect(Rect2(28,38,241,28),BASE)
	for y in [47,154,316]:
		for x in [26,272]:_rivet(c,x,y)
	c._words("港口水务  /  D%02d"%int(c.v.day),32,57,165,15,LED)
	_badge(c,FOLD,"收起",Color("#614b40"))
	_shell(c,LEVER,BASE)
	c.draw_rect(Rect2(39,81,87,4),Color("#2c5f66"))
	for n in 3:
		var xx:=110+n*6
		c.draw_line(Vector2(xx,78),Vector2(xx+4,83),LED)
		c.draw_line(Vector2(xx+4,83),Vector2(xx,88),LED)
	var hand:float=clampf(valve_x,49,118) if drawing else 49.
	if drawing:c.draw_rect(Rect2(46,81,hand-46,4),LED)
	else:c._words("接水",66,88,39,13,TEXT)
	_shell(c,Rect2(hand-13,70,26,26),Color("#a35939"))
	for n in [-1,0,1]:c.draw_line(Vector2(hand+n*5,75),Vector2(hand+n*5,90),AMBER,2)
	_badge(c,MINUS,"−")
	_badge(c,PLUS,"+")
	c.draw_rect(Rect2(173,70,66,26),BASE)
	c._words(str(dose/1000)+" mL",173,88,66,13,AMBER)
	_bottle(c,0)
	_bottle(c,1)
	_badge(c,PURCHASE,"购试纸  %d C"%BRIDGE.STRIP_PRICE,Color("#69543e"))
	_shell(c,PAPER,Color("#23353d"))
	if c.v.dry.strips>0 and not sampling:_paper(c,Vector2(175,281))
	else:c._words("试纸",149,286,51,13,STEEL.lightened(.5))
	c._words("× %d"%c.v.dry.strips,201,287,53,14,LED if c.v.dry.strips else TEXT)
	_badge(c,DRAIN,"确认排液" if draining!="" else "排液口",Color("#9b4736") if draining!="" else Color("#604343"))
	_badge(c,CANCEL,"撤销排液" if draining!="" else "两瓶归仓",Color("#43535b"))
	if c.held!="" and DRAIN.has_point(c.cursor):c.draw_rect(DRAIN,HAZARD,false,2)
	if sampling:_paper(c,c.cursor)

func preview(c)->String:
	if not opened:return ""
	var en:bool=c.shop._launch_english()
	if drawing and pins[0]!="":
		if wf1_sample!="":
			return "Special sealed sample.\nSee the cup receipt." if en else "浮穗来样。\n结果以封杯回执为准。"
		var w:Dictionary=c.v.dry.vessels.get(pins[0],{})
		if w.is_empty():return _pour_status(c,"PORT_CHANGED")
		var space:int=int(w.cap_ul)-int(w.volume_ul)
		if space<=0:return _pour_status(c,"DEST_FULL")
		return ("Intake up to %s mL\nPull fully to the right." if en else "进阀最多 %s mL\n向右拉到头松手。")%ml(mini(dose,space))
	var k:=socket(c.cursor)
	if k<0:return ""
	var uid:String=pins[k]
	if uid=="" or c.held=="" or c.held not in pins or uid==c.held:return ""
	var gate:=_pour_gate(c,c.held,k)
	if not gate.ok:return _pour_status(c,str(gate.code))
	var top:=("Pour up to %s mL" if en else "最多流出 %s mL")%ml(gate.max_ul)
	var bottom:="Filter: see actual intake." if en else "装有滤芯 · 净入看回执。"
	if not gate.filtered:
		bottom=("Room for %s mL" if en else "接收瓶空余 %s mL")%ml(gate.space_ul)
	return top+"\n"+bottom

func draw_gauge(c,r:Rect2,w:Dictionary)->void:
	var level:=Rect2(r.end.x-9,r.position.y+9,5,r.size.y-18)
	c.draw_rect(level,BASE)
	var h:=float(w.volume_ul)*level.size.y/float(w.cap_ul)
	c.draw_rect(Rect2(level.position.x+1,level.end.y-h,3,h),LED)

func ghost(c,r:Rect2,n:int)->void:
	c.draw_rect(r.grow(-2),Color("#33485599"))
	c.draw_rect(r.grow(-5),STEEL,false,1)
	c._words("AB".substr(n,1),int(r.position.x),int(r.get_center().y)+4,int(r.size.x),13,LED)

