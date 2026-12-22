extends Control
## Live input adapter. Does not create or change case/card/child custody; Core owns every result.
const Look=preload("res://src/case_live_look.gd")
const Art=preload("res://src/case_crate_art.gd")
const Grid=preload("res://src/inventory_grid.gd")
const CLIP_REGIONS:=[Rect2(39,234,118,38),Rect2(39,286,118,38)]
const STOCK:=Rect2(304,352,352,176)
const REASONS={
	"CASE_ON_BENCH":"原箱已上台。","CASE_ALREADY_ON_BENCH":"原箱本就在台上。","CASE_BACK_ON_RACK":"原箱已回架。",
	"CASE_WRONG_CARD":"封签不匹配，原卡回夹，未消耗。","CASE_NO_CARD":"该封签不在卡夹，未开壳。",
	"CASE_ALREADY_OPEN":"这只箱已拆封，不能再扣卡。","CASE_OPENED":"已核原封签，正展开同一只箱。",
	"CASE_CLAIMED":"原件已进指定仓位。","CASE_NO_SPACE":"指定仓格占用或越界，原件留在箱内。",
	"CASE_STOWED":"同一原件已放回原箱槽。","CASE_NOT_OWNED":"这件原物不在可用仓格。","CASE_WET_HELD":"这件原物仍在水务登记中。","CASE_TARGET":"这不是该原件的原箱槽。",
	"CASE_BENCH_OCCUPIED":"台上已有原箱，先把它收回左架。","CASE_NOT_ON_BENCH":"这只箱不在台上。",
	"CASE_NO_CHILD":"台上没有这个未取原件。","CASE_CHILD_TAKEN":"这件原物已经取出。",
	"CASE_PREP":"只可在开门前或打烊后整理。","CASE_SEALED":"先用原有的匹配封签开壳。"
}
signal command_requested(verb:String,payload:Dictionary)
signal exit_requested
signal menu_requested
var host
var look
var v:Dictionary={}
var carrier:Dictionary={}
var carry_kind:=""
var start:=Vector2.ZERO
var cursor:=Vector2.ZERO
var moved:=false
var turn:=0
var tray_page:=0
var clip_page:=0
var warehouse_page:=0
var anim:=1.0
var anim_hits:=0
var pending:Dictionary={}
var last_event:Dictionary={}
var latest_code:=""
var info:Label
var balance:Label
var receipt:Label
var receipt_detail:Label
var detail_open:=false
var state_text:Label
var controls:Dictionary={}
var return_outline:Line2D

func _ready()->void:
	mouse_filter=MOUSE_FILTER_IGNORE
	set_process(false)

func setup(h,now:Dictionary)->void:
	host=h
	look=Look.new()
	look.name="CasePhysicalLook"
	look.size=Vector2(960,540)
	look.ink=host.font
	look.owned_icons=host.item_indexes
	look.industry_icons=host.industry_icons
	for sku in host.core.item_defs:
		look.names[sku]=str(host.core.item_defs[sku].get("name",sku))
	add_child(look)
	return_outline=Line2D.new()
	return_outline.name="CaseOriginalReturnOutline"
	return_outline.width=2.0
	return_outline.closed=true
	return_outline.hide()
	add_child(return_outline)
	_l("B-17 / 工坊实体箱台",14,5,522,28,17,Color("#edce99"))
	balance=_l("",583,6,202,25,14,Color("#b2dec6"))
	_button("LaunchMenu","菜单",Rect2(872,5,73,27),func():menu_requested.emit())
	_button("CaseExitNative","返回箱卡工坊",Rect2(756,100,164,33),func():exit_requested.emit())
	_button("CaseReturnRack","把原箱收回架",Rect2(756,144,164,33),_rack_back)
	_button("CaseReadReceipt","箱单：展开",Rect2(756,187,164,30),_toggle_detail)
	_button("CaseRackPrev","前架",Rect2(40,205,83,19),_rack_page.bind(-1))
	_button("CaseRackNext","后架",Rect2(132,205,84,19),_rack_page.bind(1))
	_button("CaseClipPrev","前签",Rect2(39,347,54,21),_clip_page.bind(-1))
	_button("CaseClipNext","后签",Rect2(105,347,54,21),_clip_page.bind(1))
	_button("CaseBayPrevious","前仓",Rect2(758,397,79,32),_warehouse.bind(-1))
	_button("CaseBayNext","后仓",Rect2(844,397,77,32),_warehouse.bind(1))
	state_text=_l("",40,377,232,27,14,Color("#e9cba8"))
	info=_l("",40,405,232,37,12,Color("#bcdfc8"))
	info.clip_text=false
	info.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	info.text_overrun_behavior=TextServer.OVERRUN_NO_TRIMMING
	receipt=_l("",710,474,236,33,12,Color("#f3d6a7"))
	receipt.clip_text=false
	receipt.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	receipt.text_overrun_behavior=TextServer.OVERRUN_NO_TRIMMING
	receipt_detail=_l("",746,228,182,142,13,Color("#292b35"))
	receipt_detail.vertical_alignment=VERTICAL_ALIGNMENT_TOP
	receipt_detail.add_theme_constant_override("line_spacing",1)
	_l("左架拖原箱 · 原卡落右后止槽 · 拖入仓格或归原箱槽 · 持箱件 R 转向 · Esc 取消",15,516,867,22,13,Color("#e2bc91"))
	info.text="只在柜台整备时取放。"
	_rebuild(now)
	if not str(host.toast).is_empty() and str(host.toast).begins_with("已保存"):info.text=str(host.toast)

func _l(s:String,x:float,y:float,w:float,h:float,px:int,col:Color)->Label:
	return host._label(self,s,x,y,w,h,px,col)

func _button(id:String,title:String,q:Rect2,f:Callable)->void:
	var b:Button=host._btn(self,title,q.position.x,q.position.y,q.size.x,q.size.y,f)
	b.name=id
	controls[id]=b

func _box_list()->Array:
	var r:Dictionary=v.get("case_rack",{})
	return r.get("boxes",[]).filter(func(b):return str(b.crate_id)!=str(r.get("staged","")))

func _clip_list()->Array:
	return v.get("case_rack",{}).get("cards",[])

func _part(arr:Array,pg:int)->Array:
	return arr.slice(pg*2,pg*2+2)

func _rack_page(d:int)->void:
	tray_page=clampi(tray_page+d,0,maxi(0,int((_box_list().size()-1)/2)))
	_rebuild(v)

func _clip_page(d:int)->void:
	clip_page=clampi(clip_page+d,0,maxi(0,int((_clip_list().size()-1)/2)))
	_rebuild(v)

func _warehouse(d:int)->void:
	warehouse_page=clampi(warehouse_page+d,0,int(v.grid.bays)-1)
	host.bay_page=warehouse_page
	_rebuild(v)

func _rack_back()->void:
	var id:=str(look.cur.get("crate_id",""))
	if not id.is_empty():_request("case_stage",{"crate_id":id,"target":"rack"})

func _rebuild(now:Dictionary)->void:
	v=now
	var r:Dictionary=v.get("case_rack",{})
	look.view=v
	look.rack=r
	look.cur={}
	for box in r.get("boxes",[]):
		if str(box.crate_id)==str(r.get("staged","")):
			look.cur=box
			break
	look.staged_live=not look.cur.is_empty()
	look.family=str(look.cur.get("family","dock"))
	look.label_c=str(look.cur.get("crate_id",""))
	look.sealed=str(look.cur.get("status",""))=="sealed"
	look.child_inside=not look.cur.get("children",[]).is_empty()
	look.lid_amount=0.0 if look.sealed or not look.staged_live else smoothstep(0.0,1.0,anim)
	tray_page=clampi(tray_page,0,maxi(0,int((_box_list().size()-1)/2)))
	clip_page=clampi(clip_page,0,maxi(0,int((_clip_list().size()-1)/2)))
	warehouse_page=clampi(host.bay_page,0,int(v.grid.bays)-1)
	look.page_now=warehouse_page
	look.clips=_part(_clip_list(),clip_page)
	look.shelves=_part(_box_list(),tray_page)
	look.current_receipt=last_event
	controls.CaseRackPrev.disabled=tray_page<=0
	controls.CaseRackNext.disabled=tray_page*2+2>=_box_list().size()
	controls.CaseClipPrev.disabled=clip_page<=0
	controls.CaseClipNext.disabled=clip_page*2+2>=_clip_list().size()
	controls.CaseBayPrevious.disabled=warehouse_page<=0
	controls.CaseBayNext.disabled=warehouse_page>=int(v.grid.bays)-1
	controls.CaseReturnRack.disabled=not look.staged_live
	state_text.text=Look.crate_name(look.family)+"  "+Look.short_stamp(look.label_c) if look.staged_live else "工位空着"
	balance.text="第 %02d 日 · %d C"%[int(v.day),int(v.cash)]
	_receipt_label()
	_update_look()

func _toggle_detail()->void:
	if not carry_kind.is_empty() or look.cur.is_empty():return
	detail_open=not detail_open
	_receipt_label()
	look.queue_redraw()

func _receipt_label()->void:
	var opening:Dictionary=look.cur.get("opening",{})
	var box_id:=str(look.cur.get("crate_id",""))
	var open_id:=str(opening.get("opening_id",""))
	var key_id:=str(opening.get("key_uid",""))
	var recorded_kind:=str(opening.get("source",""))
	var claim:bool=last_event.get("crate_id","")==box_id and not str(last_event.get("child_ref","")).is_empty() and not str(last_event.get("title_uid","")).is_empty()
	var lines:=PackedStringArray()
	receipt.text=""
	if not box_id.is_empty():
		lines.append("箱号  "+box_id)
		if not open_id.is_empty():
			lines.append("开箱  "+open_id)
			if recorded_kind=="physical" and not key_id.is_empty():
				lines.append("封签  "+key_id)
				if opening.has("day"):lines.append("第 %d 日 · 已核验"%int(opening.day))
				receipt.text="已核%s"%Look.card_name(str(opening.get("family","dock")))
			elif recorded_kind=="legacy_open":
				lines.append("旧记录未载封签号")
				receipt.text="旧开箱记录可查"
		else:lines.append("封存 · 尚无开箱记录")
		if claim:
			var sl:Dictionary=last_event.get("slot",{})
			lines.append("末件 · "+str(last_event.child_ref))
			lines.append("原物  "+str(last_event.title_uid))
			if last_event.get("direction","")=="to_case":
				receipt.text="此原件已归原箱槽"
				lines.append("移回原槽 · 无结算")
			elif sl.has("x") and sl.has("y") and sl.has("bay"):
				receipt.text="已入第%d仓 · 第%d列第%d行"%[int(sl.bay)+1,int(sl.x)+1,int(sl.y)+1]
				lines.append("第%d仓 · 第%d列第%d行"%[int(sl.bay)+1,int(sl.x)+1,int(sl.y)+1])
		elif not open_id.is_empty():lines.append("此处只显示已载明细")
	else:detail_open=false
	receipt_detail.text="\n".join(lines)
	receipt_detail.visible=detail_open and not box_id.is_empty()
	controls.CaseReadReceipt.text="箱单：合上" if detail_open else "箱单：展开"
	controls.CaseReadReceipt.tooltip_text=controls.CaseReadReceipt.text
	controls.CaseReadReceipt.disabled=box_id.is_empty()
	look.notes_open=receipt_detail.visible
	look.receipt_visible=not receipt.text.is_empty()

func _request(verb:String,args:Dictionary)->void:
	pending={"verb":verb,"args":args.duplicate(true)}
	command_requested.emit(verb,args)

func accept_core(now:Dictionary,reply:Dictionary,fallback:String)->void:
	var evs:Array=reply.get("events",[])
	var event:Dictionary=evs[0] if not evs.is_empty() and evs[0] is Dictionary else {}
	var code:=str(reply.get("code",""))
	latest_code=code
	if code=="CASE_OPENED" and reply.get("ok",false) and str(pending.get("verb",""))=="case_open":
		var sent:Dictionary=pending.get("args",{})
		var real_rack:Dictionary=now.get("case_rack",{})
		if not event.is_empty() and not str(event.get("receipt_id","")).is_empty() and event.get("crate_id","")==sent.get("crate_id","") and event.get("key_uid","")==sent.get("key_uid","") and real_rack.get("staged","")==event.crate_id:
			for candidate in real_rack.get("boxes",[]):
				if candidate.crate_id==event.crate_id and candidate.status=="open" and candidate.opening.get("opening_id","")==event.receipt_id:
					last_event=event.duplicate(true)
					look.rear=false
					anim=0.0
					anim_hits+=1
					set_process(true)
					break
	elif reply.get("ok",false) and code=="CASE_CLAIMED" and str(pending.get("verb",""))=="case_move":
		if event.get("child_ref","")==pending.get("args",{}).get("child_ref","") and event.get("crate_id","")==pending.get("args",{}).get("crate_id","") and not str(event.get("title_uid","")).is_empty():
			last_event=event.duplicate(true)
	elif reply.get("ok",false) and code=="CASE_STOWED" and str(pending.get("verb",""))=="case_move":
		var sent:Dictionary=pending.get("args",{})
		if sent.get("direction","")=="to_case" and event.get("title_uid","")==sent.get("title_uid","") and event.get("child_ref","")==sent.get("child_ref","") and event.get("crate_id","")==sent.get("crate_id",""):
			last_event=event.duplicate(true)
			last_event["direction"]="to_case"
	elif reply.get("ok",false) and code in ["CASE_ON_BENCH","CASE_BACK_ON_RACK"]:
		last_event={}
		look.rear=false
		anim=1.0
		set_process(false)
	pending={}
	info.text=str(REASONS.get(code,fallback))
	_rebuild(now)

func _grid_at(p:Vector2)->Vector2i:
	var f:=(p-STOCK.position)/Art.PITCH
	return Vector2i(floori(f.x),floori(f.y))

func _prospective(at:Vector2i)->Rect2:
	var size:=Vector2(int(carrier.width),int(carrier.height))
	if turn%2:size=Vector2(size.y,size.x)
	return Rect2(Art.GRID_ORIGIN+Vector2(at)*Art.PITCH,size*Art.PITCH)

func _good_fit(at:Vector2i,rect:Rect2)->bool:
	var items:Array=v.items.filter(func(x):return int(x.get("bay",0))==warehouse_page and not x.get("hidden_in_pile",false))
	var candidate:={"uid":"candidate-shape-only","w":int(rect.size.x/Art.PITCH),"h":int(rect.size.y/Art.PITCH),"rot":turn}
	return Grid.fit(items,candidate,at.x,at.y,int(v.grid.w),int(v.grid.h))

func _original_return(uid:String)->Dictionary:
	if anim<1.0 or not look.staged_live or look.sealed or look.rear:return {}
	for row in look.cur.get("returnable",[]):
		if row.title_uid==uid and row.crate_id==look.cur.get("crate_id",""):return row
	return {}

func _held_return(subject:Dictionary)->Dictionary:
	if int(subject.get("hold_rev",-1))!=int(v.get("rev",-2)) or int(v.get("rev",-2))!=int(host.core.state.get("rev",-3)):return {}
	var row:=_original_return(str(subject.get("title_uid","")))
	if row.is_empty() or row.child_ref!=subject.get("child_ref","") or row.crate_id!=subject.get("crate_id",""):return {}
	return row

func _update_look()->void:
	look.view=v
	if is_instance_valid(return_outline):return_outline.hide()
	look.carry_type=carry_kind if moved else ""
	look.carry_view=carrier.duplicate()
	if look.carry_type=="child":look.carry_view.turn=turn
	look.cursor=cursor
	look.cursor_hint=""
	look.hover_rect=Rect2()
	if carry_kind=="stock_return":
		var original:=_held_return(carrier)
		if not original.is_empty():
			var target:=Look.tray_points(original)
			return_outline.points=target
			return_outline.default_color=Color("#afe3c6") if Geometry2D.is_point_in_polygon(cursor,target) else Color("#d0a76b")
			return_outline.show()
			var horizontal:bool=(int(original.width)>int(original.height))!=(int(original.tray.turn)%2==1)
			var orient:="对位" if original.width==original.height else ("横放" if horizontal else "竖放")
			look.cursor_hint="原槽 · "+orient
			if moved:
				look.view=v.duplicate(false)
				look.view["items"]=v.items.filter(func(item):return item.uid!=original.title_uid)
				look.carry_type="child"
				look.carry_view.turn=int(carrier.get("stock_turn",0))
	elif moved and carry_kind=="child" and STOCK.has_point(cursor):
		var cell:=_grid_at(cursor)
		var rect:=_prospective(cell)
		var fits:=_good_fit(cell,rect)
		look.hover_rect=rect
		look.hover_ok=fits
		look.cursor_hint="指定格 %d,%d · %d×%d%s"%[cell.x+1,cell.y+1,int(rect.size.x/Art.PITCH),int(rect.size.y/Art.PITCH),"" if fits else " · 预计受阻"]
	elif moved and carry_kind=="key" and Art.SLOT.has_point(cursor) and look.staged_live and not look.rear:
		look.hover_rect=Art.SLOT
		look.hover_ok=look.sealed and str(carrier.get("family",""))==look.family
		look.cursor_hint=Look.card_name(str(carrier.family))+"  "+Look.short_stamp(str(carrier.key_uid))+" · 松手核验"
	elif moved and carry_kind=="box" and Look.MAT_RELEASE.has_point(cursor):
		look.hover_rect=Look.MAT_RELEASE
		look.hover_ok=not look.staged_live
	elif look.staged_live and not look.rear and not look.sealed:
		for row in look.cur.get("children",[]):
			if (carry_kind=="child" and carrier.get("child_ref","")==row.child_ref) or (carry_kind.is_empty() and Geometry2D.is_point_in_polygon(cursor,Look.tray_points(row))):
				var w:=int(row.width)
				var h:=int(row.height)
				if (turn if carry_kind=="child" else int(row.tray.turn))%2:
					var swap:=w
					w=h
					h=swap
				look.cursor_hint="%s · %d×%d"%[str(look.names.get(row.sku,"箱内原件")),w,h]
				break
	look.queue_redraw()

func _grip(kind:String,item:Dictionary,at:Vector2)->void:
	carrier=item
	carry_kind=kind
	moved=false
	turn=0
	start=at
	cursor=at
	if detail_open:
		detail_open=false
		_receipt_label()
	_update_look()

func _pick(at:Vector2)->bool:
	if anim<1.0:return false
	for i in look.clips.size():
		if CLIP_REGIONS[i].has_point(at):
			_grip("key",look.clips[i],at)
			return true
	for i in look.shelves.size():
		if Look.RACK_BOXES[i].has_point(at):
			_grip("box",look.shelves[i],at)
			return true
	if look.staged_live and not look.rear and not look.sealed:
		if STOCK.has_point(at):
			var cell:=_grid_at(at)
			for i in v.get("items",[]):
				if int(i.get("bay",0))!=warehouse_page:continue
				if not Rect2i(int(i.x),int(i.y),int(i.w),int(i.h)).has_point(cell):continue
				var ref:=_original_return(str(i.uid))
				if ref.is_empty():continue
				var held:=ref.duplicate(true)
				held["hold_rev"]=int(v.rev)
				held["stock_turn"]=int(i.get("rot",1 if i.get("rotated",false) else 0))
				_grip("stock_return",held,at)
				return true
		for child in look.cur.get("children",[]):
			if Geometry2D.is_point_in_polygon(at,Look.tray_points(child)):
				_grip("child",child,at)
				return true
	if look.staged_live and Look.MAT_RELEASE.has_point(at) and not Art.SLOT.has_point(at):
		_grip("look",look.cur,at)
		return true
	return false

func _input(e:InputEvent)->void:
	if not is_inside_tree() or not is_instance_valid(look):return
	# Only this live work surface owns F5 here. Do not rebuild the board or commit its hold.
	if e is InputEventKey and e.pressed and e.keycode==KEY_F5 and is_instance_valid(host) and host.case_desk==self and host.detail_mode=="case_desk" and not host.menu_visible and host.core.state.get("phase","")!="lost":
		get_viewport().set_input_as_handled()
		if not e.echo:
			host._save(1)
			if is_instance_valid(info):info.text=str(host.toast)
		return
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:
		if e.pressed and carry_kind.is_empty() and _pick(e.position):
			get_viewport().set_input_as_handled()
		elif not e.pressed and not carry_kind.is_empty():
			get_viewport().set_input_as_handled()
			_drop(e.position)
	elif e is InputEventMouseMotion:
		var prior_hint:String=look.cursor_hint
		cursor=e.position
		if not carry_kind.is_empty():
			moved=moved or cursor.distance_to(start)>7
			_update_look()
			get_viewport().set_input_as_handled()
		elif look.staged_live and (Look.MAT_RELEASE.has_point(cursor) or not prior_hint.is_empty()):
			_update_look()
	elif e is InputEventKey and e.pressed and not e.echo:
		if e.keycode==KEY_ESCAPE:
			if not carry_kind.is_empty():_cancel("已取消，手中的东西仍在原处。")
			elif detail_open:_toggle_detail()
			else:exit_requested.emit()
			get_viewport().set_input_as_handled()
		elif e.keycode==KEY_R and carry_kind=="child":
			turn=posmod(turn+1,4)
			_update_look()
			get_viewport().set_input_as_handled()

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and not carry_kind.is_empty():
		_cancel("窗口失焦；未放置。")

func _cancel(why:String)->void:
	carrier={}
	carry_kind=""
	moved=false
	if is_instance_valid(info):info.text=why
	if is_instance_valid(look):_update_look()

func _drop(at:Vector2)->void:
	var kind:=carry_kind
	var subject:=carrier
	var did_move:=moved
	var box:=str(look.cur.get("crate_id",""))
	_cancel("")
	if not did_move:
		if kind=="key":
			var id:=str(subject.key_uid)
			look.card_rear[id]=not bool(look.card_rear.get(id,false))
			info.text="同号封签已翻看另一面。"
		elif kind=="look":
			look.rear=not look.rear
			info.text="翻看同一壳，物权没有变化。"
		else:info.text="拖动后再松手。"
		look.queue_redraw()
		return
	if kind=="box" and Look.MAT_RELEASE.has_point(at):
		_request("case_stage",{"crate_id":subject.crate_id,"target":"bench"})
	elif kind=="key" and not box.is_empty() and not look.rear and Art.SLOT.has_point(at):
		# Pass the actual wrong key too: only authority, never this look, decides whether to consume it.
		_request("case_open",{"crate_id":box,"key_uid":subject.key_uid})
	elif kind=="stock_return":
		var ref:=_held_return(subject)
		if not ref.is_empty() and box==ref.crate_id and Geometry2D.is_point_in_polygon(at,Look.tray_points(ref)):
			_request("case_move",{"crate_id":ref.crate_id,"child_ref":ref.child_ref,"title_uid":ref.title_uid,
				"direction":"to_case","slot":ref.tray.duplicate(true)})
		else:info.text="没有放进这件原物的原箱槽，仍在原仓。"
	elif kind=="child" and not box.is_empty() and STOCK.has_point(at):
		var aim:=_grid_at(at)
		_request("case_move",{"crate_id":box,"child_ref":subject.child_ref,"direction":"to_stock","slot":{"bay":warehouse_page,"x":aim.x,"y":aim.y,"turn":turn}})
	else:info.text="未放到对应工位；仍在原处。"

func _process(delta:float)->void:
	anim=minf(1.,anim+1.38*delta)
	look.lid_amount=smoothstep(0.0,1.0,anim)
	look.queue_redraw()
	if anim>=1.0:set_process(false)

func probe_readonly()->Dictionary:
	return {"latest_code":latest_code,"event":last_event.duplicate(true),"anim_hits":anim_hits,"lid":look.lid_amount,
		"stage":str(look.cur.get("crate_id","")),"text":info.text,"receipt":receipt.text,"carry":carry_kind,"bay":warehouse_page,
		"shell_label":state_text.text,"details":receipt_detail.text if detail_open else "","detail_visible":detail_open,"hint":look.cursor_hint}
