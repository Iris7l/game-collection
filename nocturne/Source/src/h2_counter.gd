extends Control
## Renders the paid physical object and feed allocation; pure draw, no state.
## On release sends an intention to Core through the same Shop transaction.
signal command_requested(action:String,args:Dictionary)
signal house_requested(uid:String,origin:String,target:String,stamp:Dictionary)
const BOX:=Rect2(36,112,222,112)
const RACK:=Rect2(620,112,222,112)
# The crate still lands anywhere in RACK. Food needs the small chute itself.
const CHUTE:=Rect2(654,147,154,53)
const BUY:=Rect2(36,240,222,42)
const FEED:=Rect2(36,240,222,42)
const ADOPT:=Rect2(620,240,222,42)
const H1_CAGE:=Rect2(36,289,382,74)
const B_CAGE:=Rect2(460,289,382,74)
const PARCHMENT:=Color("#d9be87")
const INK:=Color("#14282a")
const TEAL:=Color("#89c6b6")
var state:Dictionary={}
var page_font:Font
var held:=""
var feed_grip_kit:=""
var feed_local_note:=""
var pressed_action:=""
var pointer:=Vector2.ZERO
var cash:=0
var house_scope:Dictionary={}
var house_grip:Dictionary={}
var house_note:=""
var house_swallow_up:=false
var house_english:=false


# Small registered-B view of the original feeder. H2's legacy board and all
# its original purchase/install/adopt/transfer surfaces retain their old bounds.
const BENCH_PORTION:=Rect2(12,73,111,44)
const BENCH_CHUTE:=Rect2(134,73,120,44)
var bench_only:bool=false
var bench_model:Dictionary={}
var bench_began:=Vector2.ZERO
var bench_cancelled_release:bool=false
var bench_feedback:PackedStringArray=PackedStringArray()
var bench_feedback_bad:bool=false

static func bench_feed_look(rats:Dictionary)->Dictionary:
	var kit:=_house_kit(rats)
	var cage:=_house_cage(rats,"h2")
	if kit.is_empty() or cage.is_empty() or not kit.get("uid") is String or not kit.get("issuer") is String or not kit.get("hopper") is int:return {}
	if not cage.get("capacity") is int or cage.capacity<=0 or not rats.get("feed") is int or kit.hopper<0:return {}
	var residents:Variant=rats.get("rats")
	var total:Variant=rats.get("needs",{}).get("feed")
	if not residents is Array or residents.is_empty() or not total is int or total<=0 or total%residents.size()!=0:return {}
	var b_ids:Array[String]=[]
	for mouse:Variant in residents:
		if not mouse is Dictionary or mouse.get("home","")!="h2":continue
		if not mouse.get("uid") is String or mouse.uid.is_empty() or mouse.uid in b_ids:return {}
		b_ids.append(mouse.uid)
	if b_ids.is_empty() or b_ids.size()!=cage.get("residents") or b_ids.size()>cage.capacity:return {}
	b_ids.sort()
	# This is the public total divided by all residents, from the same rule
	# used in Husbandry._h2_meals; not a new per-rat consumption rule.
	var portion:int=int(float(total)/float(residents.size()))
	var capacity:int=cage.capacity*portion
	if kit.hopper>capacity or kit.hopper>rats.feed:return {}
	return {"kit":kit.uid,"issuer":kit.issuer,"installed_day":kit.installed_day,"residents":b_ids,"hopper":kit.hopper,"need":b_ids.size()*portion,"can_stage":kit.hopper<capacity and kit.hopper<rats.feed}

func present_bench_feed(rats:Dictionary,f:Font,wallet:int,english:bool)->bool:
	var model:=bench_feed_look(rats)
	if model.is_empty():return false
	bench_only=true
	bench_model=model
	bench_cancelled_release=false
	present(rats,f,wallet,{},english)
	return true

func bench_cancel_feed()->bool:
	if not bench_only or held!="feed":return false
	_cancel_feed()
	bench_cancelled_release=true
	bench_report(PackedStringArray([_house_word("已放回，未预留。","Returned. Nothing reserved.")]))
	return true

func bench_report(lines:PackedStringArray,bad:bool=false)->void:
	bench_feedback=lines
	bench_feedback_bad=bad
	queue_redraw()

func _bench_words(text:String,at:Vector2,width:float,color:Color=PARCHMENT)->void:
	if page_font:draw_string(page_font,at,text,HORIZONTAL_ALIGNMENT_LEFT,width,13,color)

func _bench_feed_draw()->void:
	draw_rect(Rect2(Vector2.ZERO,size),INK)
	_bench_words(_house_word("B 笼 · 原登记漏斗","B cage · registered hopper"),Vector2(12,22),242,TEAL)
	_draw_registered_b_canopy(Rect2(12,51,242,18),true)
	_bench_words(_house_word("住员 %d · 已预留 %d / 今夜需 %d","%d rats · %d/%d for tonight")%[bench_model.residents.size(),bench_model.hopper,bench_model.need],Vector2(12,46),242)
	for target:Rect2 in [BENCH_PORTION,BENCH_CHUTE]:
		draw_rect(target,Color("#233c3e"))
		var lit:bool=bench_model.can_stage and (target==BENCH_PORTION or (held=="feed" and target.has_point(pointer)))
		draw_rect(target,TEAL if lit else Color("#597075"),false,2)
	_bench_words(_house_word("拖一份饲片","Drag one ration"),BENCH_PORTION.position+Vector2(7,26),101,TEAL if bench_model.can_stage else PARCHMENT)
	_bench_words(_house_word("B 漏斗放入口","B hopper drop"),BENCH_CHUTE.position+Vector2(7,26),110,TEAL)
	var status:=_house_word("预留不是消耗，不扣款。","Reserve only. No charge.")
	if not bench_model.can_stage:status=_house_word("没有可分配饲片或漏斗已满。","No ration free / hopper full.")
	_bench_words(status,Vector2(12,137),242)
	for i in mini(2,bench_feedback.size()):
		_bench_words(bench_feedback[i],Vector2(12,157+i*18),242,Color("#ff9074") if bench_feedback_bad else TEAL)
	if held=="feed":
		var mark:=Rect2((pointer-Vector2(7,7)).clamp(Vector2(1,1),size-Vector2(15,15)),Vector2(14,14))
		draw_rect(mark,TEAL)

func _bench_grip(event:InputEvent)->void:
	if not event is InputEventMouseButton or not event.pressed or event.button_index!=MOUSE_BUTTON_LEFT:return
	pointer=event.position
	var kit:=_subject()
	if BENCH_PORTION.has_point(pointer) and bench_model.can_stage and held.is_empty() and _feed_free(kit)>0 and _feed_kit(kit)==bench_model.kit:
		held="feed"
		feed_grip_kit=_feed_kit(kit)
		bench_began=pointer
		bench_feedback=PackedStringArray()
		grab_focus()
		queue_redraw()
	accept_event()

func _bench_capture(event:InputEvent)->void:
	if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and bench_cancelled_release:
		bench_cancelled_release=false
		if not event.pressed:
			get_viewport().set_input_as_handled()
			return
	if held!="feed" or not event is InputEventMouse:return
	pointer=get_global_transform_with_canvas().affine_inverse()*event.position
	if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_RIGHT and event.pressed:
		bench_cancel_feed()
	elif event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and not event.pressed:
		var kit:=_subject()
		var original:=feed_grip_kit
		_cancel_feed()
		get_viewport().set_input_as_handled()
		if BENCH_CHUTE.has_point(pointer) and pointer.distance_to(bench_began)>=8.0 and bench_model.can_stage:
			_release_original_feed(original,kit,pointer,BENCH_CHUTE)
		else:bench_report(PackedStringArray([_house_word("没落入口，原粮未动。","Missed the hopper. Nothing moved.")]))
		return
	get_viewport().set_input_as_handled()
	queue_redraw()

func _release_original_feed(source_kit:String,kit:Dictionary,at:Vector2,chute:Rect2)->void:
	if not chute.has_point(at) or source_kit.is_empty() or source_kit!=_feed_kit(kit) or _feed_free(kit)<=0:
		feed_local_note="未落入口，原粮留仓。"
		if bench_only:bench_report(PackedStringArray([_house_word("原粮未动。","Nothing moved.")]))
		return
	# Same authorized source and exact original native signal as the legacy board.
	command_requested.emit("rat_h2_stage",{"uid":source_kit})


func present(rats:Dictionary,f:Font,wallet:int,scope:Dictionary={},english:bool=false)->void:
	_cancel_feed()
	_cancel_house(false,true)
	house_scope=scope.duplicate(true)
	house_english=english
	house_note=""
	feed_local_note=""
	state=rats.duplicate(true)
	page_font=f
	cash=wallet
	mouse_filter=Control.MOUSE_FILTER_STOP
	focus_mode=Control.FOCUS_ALL
	if not focus_exited.is_connected(_house_focus_lost):focus_exited.connect(_house_focus_lost)
	queue_redraw()

func _house_focus_lost()->void:
	if bench_only:bench_cancel_feed()
	_cancel_house(false,true)

func _stamp(s:String,x:float,y:float,color:Color=PARCHMENT)->void:
	if page_font:draw_string(page_font,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,17,color)

func _cell(rect:Rect2,caption:String,enabled:bool=true)->void:
	draw_rect(rect,Color("#233c3e") if enabled else Color("#1b2e30"))
	draw_rect(rect,TEAL if enabled else Color("#597075"),false,2.0)
	_stamp(caption,rect.position.x+12,rect.get_center().y+7,TEAL if enabled else Color("#839794"))

func _subject()->Dictionary:
	return state.get("supply_cage",{})

func _price(which:String)->int:
	var row:Dictionary=state.get("limits",{})
	return 4*int(row.get("feed_cost",0)) if which=="portions" else int(row.get(which,0))

func _legacy()->bool:
	return _subject().is_empty() and state.get("housing",[]).any(func(x):return x.id=="h2")

func _feed_free(kit:Dictionary)->int:
	return maxi(0,int(state.get("feed",0))-int(kit.get("hopper",0)))

func _feed_kit(kit:Dictionary)->String:
	var id:=str(kit.get("uid",""))
	if id.is_empty() or kit.get("home","")!="h2" or int(kit.get("installed_day",0))<1:return ""
	var rows:Array=state.get("housing",[])
	return id if rows.any(func(x):return x.get("id","")=="h2" and x.get("registered_ticket","")==id) else ""

func _cancel_feed()->void:
	if held!="feed":return
	held=""
	feed_grip_kit=""
	pressed_action=""
	queue_redraw()

func _notification(what:int)->void:
	if what==NOTIFICATION_WM_WINDOW_FOCUS_OUT or (what==NOTIFICATION_VISIBILITY_CHANGED and not is_visible_in_tree()):
		if bench_only:bench_cancel_feed()
		else:_cancel_feed()
		_cancel_house(false,true)


const BENCH_B_CANOPY_ART:="res://assets/environments/store_skin/single_bench/h2-habitat-canopy.svg"
const BENCH_B_CANOPY_INK:=Rect2(0,0,222,33)
var _bench_b_canopy_checked:bool=false
var _bench_b_canopy:Texture2D

func _draw_registered_b_canopy(to:Rect2,crop_top:bool)->void:
	if _house_kit(state).is_empty():return
	if not _bench_b_canopy_checked:
		_bench_b_canopy_checked=true
		if ResourceLoader.exists(BENCH_B_CANOPY_ART,"Texture2D"):
			var art:=ResourceLoader.load(BENCH_B_CANOPY_ART,"Texture2D") as Texture2D
			if art!=null and art.get_size()==Vector2(222,112):_bench_b_canopy=art
	if _bench_b_canopy==null:return
	if crop_top:draw_texture_rect_region(_bench_b_canopy,to,BENCH_B_CANOPY_INK)
	else:draw_texture_rect(_bench_b_canopy,to,false)


func _draw_chute(kit:Dictionary)->void:
	draw_rect(RACK,Color("#172c30"))
	draw_rect(RACK,Color("#597075"),false,2.0)
	_draw_registered_b_canopy(RACK,false)
	_stamp("B 位饲料漏斗",633,136)
	var ready:=held=="feed" and _feed_kit(kit)==feed_grip_kit and not feed_grip_kit.is_empty() and _feed_free(kit)>0
	draw_rect(CHUTE,Color("#101e20"))
	draw_rect(CHUTE,TEAL if ready and CHUTE.has_point(pointer) else Color("#6f8175"),false,2.0)
	draw_line(CHUTE.position+Vector2(5,5),CHUTE.position+Vector2(CHUTE.size.x-5,5),Color("#a59271"),2.0)
	draw_line(CHUTE.position+Vector2(13,44),CHUTE.position+Vector2(CHUTE.size.x-13,44),Color("#365153"),3.0)
	_stamp("放一份到口内",CHUTE.position.x+15,CHUTE.position.y+35,TEAL if ready else PARCHMENT)
	_stamp("已预留 %d · 夜结用料"%int(kit.get("hopper",0)),631,218,TEAL)

# This surface is a projection of existing H1/B custody, never a new animal or bowl.
static func _house_row(rows:Array,id:String,key:String="id")->Dictionary:
	for row:Variant in rows:
		if row is Dictionary and row.get(key,"")==id:return row
	return {}

static func _house_cage(rats:Dictionary,id:String)->Dictionary:
	return _house_row(rats.get("housing",[]),id) if id in ["h1","h2"] else {}

static func _house_kit(rats:Dictionary)->Dictionary:
	var kit:Dictionary=rats.get("supply_cage",{})
	var b:=_house_cage(rats,"h2")
	var uid:String=str(kit.get("uid",""))
	if uid.is_empty() or _house_cage(rats,"h1").is_empty() or b.is_empty():return {}
	if kit.get("home","")!="h2" or int(kit.get("installed_day",0))<1 or b.get("registered_ticket","")!=uid:return {}
	if str(kit.get("issuer","")).is_empty():return {}
	return kit

static func transfer_scope(v:Dictionary)->Dictionary:
	var phase:String=str(v.get("phase",""))
	var exp:Dictionary=v.get("exp",{})
	var life:String=str(exp.get("life",{}).get("phase",""))
	if not ((phase=="open" and life=="open") or (phase=="settled" and life in ["prep","closed_prep"])):return {}
	var kit:=_house_kit(exp.get("rats",{}))
	if kit.is_empty():return {}
	return {"rev":int(v.rev),"day":int(v.day),"phase":phase,"life":life,"visit":str(v.get("visit",{}).get("id","")),"kit":str(kit.uid)}

static func _house_registered(rats:Dictionary,resident:Dictionary)->bool:
	var kit:=_house_kit(rats)
	if kit.is_empty() or resident.is_empty() or resident.get("founder",false)!=true:return false
	var a:=_house_row(kit.get("adoptions",[]),str(resident.get("uid","")),"uid")
	return not a.is_empty() and a.get("home","")=="h2" and a.get("kit","")==kit.uid and a.get("source","")==kit.issuer and int(a.get("day",0))==int(resident.get("entered",-1))

# A deliberately narrower drag route than the old general-purpose mouse-free buttons.
static func transfer_block(rats:Dictionary,uid:String,source:String,target:String)->String:
	if _house_kit(rats).is_empty() or source not in ["h1","h2"] or target not in ["h1","h2"]:return "invalid"
	if source==target:return "same"
	var a:=_house_row(rats.get("rats",[]),uid,"uid")
	if a.is_empty() or a.get("home","")!=source:return "invalid"
	if not _house_registered(rats,a):return "unregistered"
	if int(_house_cage(rats,target).get("free",0))<=0:return "full"
	return ""

func _house_word(zh:String,en:String)->String:return en if house_english else zh

func _house_message(code:String)->String:
	match code:
		"same":return _house_word("仍在原笼。","Still in the same cage.")
		"unregistered":return _house_word("没有这个 B 笼的领养联，原住户不动。","No adoption slip for this B cage. Resident stays.")
		"full":return _house_word("目标笼已满，原住户不动。","That cage is full. Resident stays.")
		"outside":return _house_word("没有落进另一笼，原住户不动。","Drop did not reach the other cage.")
		"cancel":return _house_word("已放回原笼。","Back in the original cage.")
		_:return _house_word("鼠舍状态已变，原住户不动。","The cages changed. Resident stays.")

func _house_text(text:String,x:float,y:float,w:float,px:int,tint:Color)->void:
	if page_font:draw_string(page_font,Vector2(x,y),text,HORIZONTAL_ALIGNMENT_LEFT,w,px,tint)

func _house_zone(id:String)->Rect2:return H1_CAGE if id=="h1" else B_CAGE

func _house_residents(id:String)->Array:
	return state.get("rats",[]).filter(func(a:Dictionary)->bool:return a.get("home","")==id)

func _house_tile(zone:Rect2,idx:int)->Rect2:
	return Rect2(zone.position+Vector2(14+68*idx,30),Vector2(64,36))

func _house_at(at:Vector2)->Dictionary:
	for id:String in ["h1","h2"]:
		var zone:=_house_zone(id)
		var rats:=_house_residents(id)
		for idx:int in rats.size():
			if _house_tile(zone,idx).has_point(at):return rats[idx]
	return {}

func _draw_house_icon(center:Vector2,tint:Color)->void:
	draw_circle(center+Vector2(-1,1),7.5,tint)
	draw_circle(center+Vector2(7,-1),5.2,tint)
	draw_circle(center+Vector2(5,-6),2.7,tint)
	draw_circle(center+Vector2(9,-5),2.5,tint)
	draw_circle(center+Vector2(9,-2),1.1,INK)
	draw_polyline(PackedVector2Array([center+Vector2(-6,3),center+Vector2(-12,6),center+Vector2(-16,3),center+Vector2(-15,-1)]),tint,1.6,true)

func _draw_house_pair()->void:
	var status:=house_note
	if status.is_empty():
		status=_house_word("现在只看笼内，不转舍。","Cage view only right now.") if house_scope.is_empty() else _house_word("拖有登记联的住户到另一笼。","Drag a registered resident into the other cage.")
	_house_text(status,276,272,331,13,TEAL)
	for id:String in ["h1","h2"]:
		var r:=_house_zone(id)
		var h:=_house_cage(state,id)
		var occupants:=_house_residents(id)
		var bright:=not house_grip.is_empty() and r.has_point(pointer) and transfer_block(state,house_grip.uid,house_grip.home,id).is_empty()
		draw_rect(r,Color("#0e252b"))
		var top:=r.position
		draw_colored_polygon(PackedVector2Array([top,top+Vector2(r.size.x,0),top+Vector2(r.size.x-11,8),top+Vector2(11,8)]),Color("#32565a"))
		draw_colored_polygon(PackedVector2Array([r.end,r.end-Vector2(r.size.x,0),r.end-Vector2(r.size.x-10,8),r.end-Vector2(10,8)]),Color("#284245"))
		draw_rect(r,TEAL if bright else Color("#759d96"),false,2.0)
		var label:=_house_word("H1 潮舱","H1 Tide Nest") if id=="h1" else _house_word("B 昼舱","B Dawn Nest")
		_house_text("%s  %d/%d"%[label,int(h.residents),int(h.capacity)],top.x+13,top.y+23,345,14,PARCHMENT)
		for idx:int in mini(occupants.size(),5):
			var resident:Dictionary=occupants[idx]
			var tile:=_house_tile(r,idx)
			var registered:=_house_registered(state,resident)
			var grip:bool=resident.uid==house_grip.get("uid","")
			draw_rect(tile,Color("#264146") if grip or not registered else Color("#3c5450"))
			draw_rect(tile,Color("#917950") if registered else Color("#547479"),false,1.0)
			var tint:=Color("#d6a370") if resident.get("sex","")=="amber" else Color("#e4dbc4")
			_draw_house_icon(tile.position+Vector2(32,12),tint if not grip else tint.darkened(.35))
			_house_text(str(resident.uid),tile.position.x+8,tile.position.y+30,50,11,TEAL)
			if registered:_house_text("B",tile.end.x-12,tile.position.y+12,10,10,PARCHMENT)
		if occupants.is_empty():_house_text(_house_word("空笼","Empty"),top.x+17,top.y+49,130,14,TEAL)
	if not house_grip.is_empty():
		var c:=pointer.clamp(Vector2(30,24),size-Vector2(30,32))
		draw_circle(c,21,Color("#162b2df2"))
		_draw_house_icon(c,PARCHMENT)
		_house_text(str(house_grip.uid),c.x-23,c.y+28,50,11,PARCHMENT)

func _cancel_house(note:bool=false, swallow:bool=false)->void:
	if house_grip.is_empty():return
	house_grip.clear()
	house_swallow_up=swallow
	if note:house_note=_house_message("cancel")
	queue_redraw()

func _release_house(at:Vector2)->void:
	var ticket:=house_grip.duplicate(true)
	house_grip.clear()
	house_swallow_up=false
	queue_redraw()
	if ticket.is_empty() or ticket.get("scope",{})!=house_scope:return
	var dest:=""
	for id:String in ["h1","h2"]:
		if _house_zone(id).has_point(at):dest=id
	var reason:="outside" if dest.is_empty() else transfer_block(state,ticket.uid,ticket.home,dest)
	if at.distance_to(ticket.start)<8.0 and reason.is_empty():reason="same"
	if not reason.is_empty():
		house_note=_house_message(reason)
		queue_redraw()
		return
	# Raised once AFTER retiring the gesture. Board never edits residents or wallet.
	house_requested.emit(ticket.uid,ticket.home,dest,ticket.scope)

func report_house_refusal()->void:
	house_note=_house_message("invalid")
	queue_redraw()

func _input(event:InputEvent)->void:
	if not is_visible_in_tree():return
	if bench_only:
		_bench_capture(event)
		return
	if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and house_swallow_up:
		house_swallow_up=false
		if not event.pressed:
			get_viewport().set_input_as_handled()
			return
	if house_grip.is_empty():return
	if event is InputEventKey and event.pressed:
		if event.keycode==KEY_ESCAPE:
			_cancel_house(true,true)
			get_viewport().set_input_as_handled()
		elif event.keycode==KEY_F5:
			_cancel_house(false,true)
		elif event.keycode in [KEY_R,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
			get_viewport().set_input_as_handled()
		return
	if not event is InputEventMouse:return
	pointer=get_global_transform_with_canvas().affine_inverse()*event.position
	if event is InputEventMouseButton:
		if event.button_index==MOUSE_BUTTON_RIGHT and event.pressed:
			_cancel_house(true,true)
		elif event.button_index==MOUSE_BUTTON_LEFT and not event.pressed:
			# Capture before emission may synchronously redraw/retire this node.
			get_viewport().set_input_as_handled()
			_release_house(pointer)
			return
	get_viewport().set_input_as_handled()
	queue_redraw()

func _draw()->void:
	if state.is_empty():return
	if bench_only:
		if not bench_model.is_empty():_bench_feed_draw()
		return
	var kit:=_subject()
	var installed:=not kit.is_empty() and int(kit.installed_day)>0
	draw_rect(Rect2(Vector2.ZERO,size),INK)
	_stamp("周灯 · 站务寄存台 / B 位　　柜款：%d C"%cash,36,39)
	if _legacy():
		_cell(BOX,"本站无待签原匣",false)
		_cell(RACK,"B 位：沿用原鼠舍",false)
		_stamp("既有 B 位有自己的来路，正常照护不变。",36,81,TEAL)
		_stamp("不重开供货单，不补票，不转成 C 位。",36,270)
		return
	if kit.is_empty():
		_cell(BOX,"未付款 · 原匣仍属周灯",false)
		_cell(RACK,"安装位 B",false)
		_stamp("先付合法柜具，付完才可拿起封匣。",36,81,TEAL)
		_cell(BUY,"购买封匣 · %d C"%_price("h2_cost"),cash>=_price("h2_cost"))
	elif not installed:
		_cell(BOX,"本柜封匣 / 拖往 B",held.is_empty())
		_cell(RACK,"把原匣放入 B 位")
		_stamp("已购 / 未安装："+str(kit.uid),36,81,TEAL)
	else:
		_stamp("已登记："+str(kit.uid)+"　　共享存粮 %d"%int(state.feed),36,81,TEAL)
		var loose:=_feed_free(kit)
		_cell(BOX,"可拖 %d 份 · 取一份"%loose,loose>0 and held.is_empty() and not _feed_kit(kit).is_empty())
		_draw_chute(kit)
		if not feed_local_note.is_empty():_stamp(feed_local_note,300,136,TEAL)
		_cell(FEED,"补给四份 · %d C"%_price("portions"),cash>=_price("portions"))
		_cell(ADOPT,"合法领养 · %d C"%_price("adopt_cost"),cash>=_price("adopt_cost"))
		if not _house_kit(state).is_empty():
			_draw_house_pair()
		else:
			var list:Array=state.rats.filter(func(a):return a.home=="h2")
			for i in mini(list.size(),6):
				var a:Dictionary=list[i]
				_stamp("%s / %d 日 / 状态 %d"%[a.uid,a.days,a.health],36+270*(i%3),302+22*(i/3),TEAL)
			if list.is_empty():_stamp("空位，无住户。",36,302)
		var meals:Dictionary=state.last_report.get("home_meals",{}).get("h2",{})
		if not meals.is_empty():_house_text(_house_word("上夜 B 笼实际用料 %d 份。","B cage used %d portions last night.")%int(meals.feed),620,100,225,13,TEAL)
	if not held.is_empty():
		_cell(Rect2(pointer-Vector2(49,22),Vector2(105,46)),"已拿起" if held=="crate" else "饲片 ×1")

func _gui_input(event:InputEvent)->void:
	if bench_only:
		_bench_grip(event)
		return
	if held=="feed" and ((event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE) or
		(event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT)):
		_cancel_feed()
		feed_local_note="饲料已放回。"
		accept_event()
		return
	if event is InputEventMouseMotion:
		pointer=event.position
		if not held.is_empty():queue_redraw()
	if not event is InputEventMouseButton or event.button_index!=MOUSE_BUTTON_LEFT:return
	pointer=event.position
	var kit:=_subject()
	if _legacy():
		accept_event()
		return
	if event.pressed:
		pressed_action=""
		if held.is_empty() and not house_scope.is_empty():
			var resident:=_house_at(pointer)
			if not resident.is_empty():
				house_note=""
				house_grip={"uid":resident.uid,"home":resident.home,"start":pointer,"scope":house_scope.duplicate(true)}
				grab_focus()
				queue_redraw()
				accept_event()
				return
		if kit.is_empty() and BUY.has_point(pointer):pressed_action="buy"
		elif int(kit.get("installed_day",0))>0:
			if FEED.has_point(pointer):pressed_action="stock"
			elif ADOPT.has_point(pointer):pressed_action="adopt"
		if not kit.is_empty() and BOX.has_point(pointer):
			if kit.installed_day==0:held="crate"
			elif held.is_empty() and _feed_free(kit)>0 and not _feed_kit(kit).is_empty():
				held="feed"
				feed_grip_kit=_feed_kit(kit)
				feed_local_note=""
				grab_focus()
		queue_redraw()
		accept_event()
		return
	var was:=held
	var pressed:=pressed_action
	var source_kit:=feed_grip_kit
	pressed_action=""
	held=""
	feed_grip_kit=""
	queue_redraw()
	accept_event()
	if was=="crate" and RACK.has_point(pointer):command_requested.emit("rat_h2_install",{"uid":kit.uid,"rack":"b"})
	elif was=="feed":
		_release_original_feed(source_kit,kit,pointer,CHUTE)
	elif was.is_empty() and pressed=="buy" and kit.is_empty() and BUY.has_point(pointer):command_requested.emit("rat_h2_buy",{})
	elif was.is_empty() and int(kit.get("installed_day",0))>0:
		if pressed=="stock" and FEED.has_point(pointer):command_requested.emit("rat_h2_stock",{"uid":kit.uid})
		elif pressed=="adopt" and ADOPT.has_point(pointer):command_requested.emit("rat_h2_adopt",{"uid":kit.uid})
