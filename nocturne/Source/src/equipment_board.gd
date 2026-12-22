extends Control
## Player-facing equipment quotation and locker records. The displayed clauses are projections
## of one Core view. No prices, deadlines, refunds, capacity, stock or receipts originate here.
signal close_requested
signal pane_changed(mode:String)
signal command_requested(action:String,args:Dictionary)

const INK:=Color("#122026")
const PANEL:=Color("#182f33")
const DARK:=Color("#10272c")
const EDGE:=Color("#537578")
const PAPER:=Color("#e7ead9")
const MUTED:=Color("#aec0b6")
const GOLD:=Color("#f3d099")
const GREEN:=Color("#a9e3cf")
const ALERT:=Color("#ffab95")
const STATUS:={"reserved":"已排单，尚未到柜","ready":"实物已到柜，可领取","collected":"实物已领取","cancelled":"订单已取消","expired":"已过期限，订单关闭"}
const ERRORS:={
	"NO_SPACE":"仓格放不下。未扣尾款、未交付；整理或出售腾位后再试。",
	"NO_CASH":"钱包不足；本次没有扣款，原订单不变。",
	"EQUIP_NOT_READY":"器材当前未备妥，不能扣尾款领取。",
	"EQUIP_PHASE":"此时不开放器材交接，请在营业或店内整备时办理。",
	"EQUIP_REPLAY":"本操作已经记录；没有再次扣费、退款或交付。",
	"EQUIP_LIMIT":"先处理已有预约；没有新收订金。",
	"EQUIP_VISIT":"宋策当前不在窗口；没有收取订金。",
	"EQUIP_MISSING":"未找到该订单或型号；没有扣款。",
	"EQUIP_ORDER":"订单状态已变，请查看最新领件簿。",
	"EQUIP_WINDOW":"当前不在该手续的办理期限内；没有扣费。",
	"EQUIP_PERMIT":"此型号需要许可；未收订金。",
	"PERMIT_REQUIRED":"此型号需要许可；未收订金。",
	"EQUIP_ALREADY":"此手续已处理；没有重复交付。",
	"EQUIP_RESCHEDULE":"当前不能再次改期，未扣费。",
	"STALE":"店铺状态已变，旧操作未执行；请核对最新单据。"
}

var context:Dictionary={}
var pane:="orders"
var offer_id:=""
var order_id:=""
var pending_cancel:=""
var local_notice:=""
var global_notice:=""
var warn:=false
var day:=0
var cash:=0
var f:Font
var sheets:Control
var icon:Callable
var plate:Texture2D
var focus_after:=""
var _opened:=false

func _ready() -> void:
	name="EquipmentBoard"
	custom_minimum_size=Vector2(932,454)
	size=custom_minimum_size
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	mouse_filter=Control.MOUSE_FILTER_STOP
	clip_contents=true
	if ResourceLoader.exists("res://assets/machines/equipment_filter_plate.png"):
		plate=load("res://assets/machines/equipment_filter_plate.png")

func present(model:Dictionary,mode:String,today:int,wallet:int,font_:Font,draw_icon:Callable,opening:bool=false,feedback:String="",danger:bool=false,preferred_id:String="") -> void:
	context=model.duplicate(true)
	cash=wallet
	day=today
	f=font_ if font_ else ThemeDB.fallback_font
	icon=draw_icon
	if mode in ["models","orders"] and mode!=pane:
		pane=mode
		local_notice=""
		pending_cancel=""
	if pane=="models" and not bool(context.get("active",false)): pane="orders"
	if not preferred_id.is_empty(): order_id=preferred_id
	if not feedback.is_empty():
		global_notice=feedback
		warn=danger
		if not danger: pending_cancel=""
	if opening:
		global_notice=feedback
		warn=danger
		local_notice=""
		pending_cancel=""
		focus_after="EquipmentClose"
	_opened=true
	_redraw()

func drop_session() -> void:
	pane="orders"
	offer_id=""
	order_id=""
	pending_cancel=""
	local_notice=""
	global_notice=""
	warn=false
	_opened=false

func set_last_command(action:String) -> void:
	match action:
		"equip_reserve": focus_after="EquipmentOrdersTab"
		"equip_pickup": focus_after="EquipmentCollect"
		"equip_reschedule": focus_after="EquipmentReschedule"
		"equip_cancel": focus_after="EquipmentConfirmCancel"

func _focus() -> String:
	var had:=get_viewport().gui_get_focus_owner()
	return str(had.name) if is_instance_valid(had) and is_ancestor_of(had) else ""

func _switch(to:String) -> void:
	pane=to
	pane_changed.emit(pane)
	local_notice=""
	pending_cancel=""
	focus_after="EquipmentModelsTab" if pane=="models" else "EquipmentOrdersTab"
	_redraw()

func _select(selected:String,is_model:bool) -> void:
	if is_model: offer_id=selected
	else: order_id=selected
	pending_cancel=""
	local_notice=""
	focus_after=("EquipmentModel_" if is_model else "EquipmentOrder_")+_key(selected)
	_redraw()

func _ask_cancel(id:String) -> void:
	pending_cancel=id
	local_notice="取消不是领件。请在价单右栏核对实际退款，再确认。"
	focus_after="EquipmentConfirmCancel"
	_redraw()

func _go_back() -> void:
	pending_cancel=""
	local_notice=""
	focus_after="EquipmentCancel"
	_redraw()

func _dispatch(kind:String,payload:Dictionary) -> void:
	local_notice=""
	command_requested.emit(kind,payload)

func _key(id:String) -> String:
	return id.replace(".","_").replace(":","_").replace("/","_").replace("@","_")

func _style(fill:Color,stroke:Color,pixels:int=1) -> StyleBoxFlat:
	var st:=StyleBoxFlat.new()
	st.bg_color=fill
	st.border_color=stroke
	st.set_border_width_all(pixels)
	st.content_margin_left=7
	st.content_margin_right=7
	return st

func _box(parent:Control,area:Rect2,fill:Color,stroke:Color=EDGE) -> Panel:
	var p:=Panel.new()
	p.position=area.position
	p.size=area.size
	p.mouse_filter=Control.MOUSE_FILTER_IGNORE
	p.add_theme_stylebox_override("panel",_style(fill,stroke))
	parent.add_child(p)
	return p

func _cut(text:String,max_width:float,px:int) -> String:
	var line:=""
	var lines:Array[String]=[]
	for c in text:
		if c=="\r": continue
		if c=="\n":
			lines.append(line)
			line=""
			continue
		if not line.is_empty() and f.get_string_size(line+c,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>max_width:
			if c in "，。；：！？）》】" and line.length()>1:
				lines.append(line.left(line.length()-1))
				line=line.right(1)
			else:
				lines.append(line)
				line=""
		line+=c
	if not line.is_empty(): lines.append(line)
	return "\n".join(lines)

func _label(where:Control,id:String,text:String,area:Rect2,px:int,color:Color=PAPER,fold:bool=false) -> Label:
	var l:=Label.new()
	l.name=id
	l.text=_cut(text,area.size.x-3,px) if fold else text
	l.position=area.position
	l.size=area.size
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.clip_text=true
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.add_theme_font_override("font",f)
	l.add_theme_font_size_override("font_size",px)
	l.add_theme_color_override("font_color",color)
	where.add_child(l)
	return l

func _btn(where:Control,id:String,text:String,area:Rect2,callback:Callable,locked:bool=false,selected:bool=false,tip:String="") -> Button:
	var b:=Button.new()
	b.name=id
	b.text=text
	b.accessibility_name=text if tip.is_empty() else text+"："+tip
	b.tooltip_text=text if tip.is_empty() else tip
	b.position=area.position
	b.size=area.size
	b.disabled=locked
	b.clip_text=true
	b.add_theme_font_override("font",f)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",GOLD if selected else PAPER)
	b.add_theme_color_override("font_disabled_color",MUTED)
	b.add_theme_stylebox_override("normal",_style(Color("#34463d") if selected else DARK,GOLD if selected else EDGE))
	b.add_theme_stylebox_override("hover",_style(Color("#35594f"),GREEN))
	b.add_theme_stylebox_override("pressed",_style(Color("#44594a"),GOLD))
	b.add_theme_stylebox_override("disabled",_style(Color("#202e30"),Color("#465758")))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,GOLD,2))
	b.pressed.connect(callback)
	where.add_child(b)
	return b

func _get_rows() -> Array:
	return context.get("offers",[]) if pane=="models" else context.get("orders",[])

func _selection(rows:Array) -> Dictionary:
	var wanted:=offer_id if pane=="models" else order_id
	for row in rows:
		if row is Dictionary and str(row.get("id",""))==wanted: return row
	if rows.is_empty(): return {}
	var choice:Dictionary=rows[0]
	if pane=="models": offer_id=str(choice.get("id",""))
	else:
		for row in rows:
			if str(row.get("status","")) in ["reserved","ready"]: choice=row
		order_id=str(choice.get("id",""))
	return choice

func _redraw() -> void:
	if not _opened or not is_inside_tree(): return
	var focused:=focus_after if not focus_after.is_empty() else _focus()
	focus_after=""
	if is_instance_valid(sheets):
		sheets.hide()
		sheets.queue_free()
	sheets=Control.new()
	sheets.mouse_filter=Control.MOUSE_FILTER_IGNORE
	sheets.size=size
	add_child(sheets)
	var frame:=_box(sheets,Rect2(0,0,932,454),INK,GOLD)
	_box(frame,Rect2(1,1,930,73),Color("#233b3b"))
	_box(frame,Rect2(3,5,5,64),GREEN,GREEN)
	_label(frame,"EquipmentTitle","器材台  /  SERVICE LOCKER",Rect2(16,5,493,33),24,GOLD)
	_label(frame,"EquipmentContext",str(context.get("name","宋策"))+"  ·  第 %d 天  ·  钱包 %d C"%[day,cash],
		Rect2(17,41,480,22),14,GREEN)
	_btn(frame,"EquipmentModelsTab","现场型号",Rect2(485,17,124,36),_switch.bind("models"),not bool(context.get("active",false)),pane=="models","宋策在场才可签新预约。")
	_btn(frame,"EquipmentOrdersTab","领件簿",Rect2(620,17,123,36),_switch.bind("orders"),false,pane=="orders")
	_btn(frame,"EquipmentClose","返回柜台",Rect2(755,17,157,36),func()->void: close_requested.emit(),false,true)
	var list:=_box(frame,Rect2(12,84,212,322),PANEL)
	var well:=_box(frame,Rect2(234,84,390,322),PANEL)
	var terms:=_box(frame,Rect2(634,84,286,322),PANEL,GOLD)
	var rows:=_get_rows()
	var current:=_selection(rows)
	_draw_catalog(list,rows,current)
	_draw_window(well,current)
	_draw_contract(terms,current)
	var display_text:="Tab 切换 · 回车确认按钮 · Esc 返回。只有标明扣款的确认会改变钱包。"
	if not global_notice.is_empty(): display_text=global_notice
	if not local_notice.is_empty(): display_text=local_notice
	_box(frame,Rect2(12,414,908,1),EDGE,EDGE)
	_label(frame,"EquipmentStatus",display_text,Rect2(18,420,895,25),13,ALERT if warn else GREEN)
	if not focused.is_empty():
		var look:=sheets.find_child(focused,true,false) as Button
		if not is_instance_valid(look) or look.disabled: look=sheets.find_child("EquipmentClose",true,false) as Button
		if is_instance_valid(look) and look.is_visible_in_tree(): look.grab_focus.call_deferred()

func _draw_catalog(area:Control,rows:Array,chosen:Dictionary) -> void:
	var is_model:=pane=="models"
	_label(area,"EquipmentListHeading","可预约器材" if is_model else "实际预约记录",Rect2(10,7,190,27),17,GOLD)
	var sc:=ScrollContainer.new()
	sc.position=Vector2(7,42)
	sc.size=Vector2(198,214)
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	sc.follow_focus=true
	area.add_child(sc)
	var items:=VBoxContainer.new()
	items.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	items.add_theme_constant_override("separation",5)
	sc.add_child(items)
	for row in rows:
		var id:=str(row.get("id",""))
		var label:=str(row.get("label","器材"))
		var txt:=label
		if not is_model: txt+=" · 第%d天"%int(row.get("arrive_day",0))
		var row_btn:=_btn(items,("EquipmentModel_" if is_model else "EquipmentOrder_")+_key(id),txt,Rect2(0,0,184,39),_select.bind(id,is_model),false,id==str(chosen.get("id","")),
			label if is_model else str(STATUS.get(str(row.get("status","")),"当前订单"))+" · "+id)
		row_btn.custom_minimum_size.y=39
	if rows.is_empty():
		_label(area,"EquipmentEmpty","这里尚无预约记录。" if not is_model else "本次来访无可预约型号。",Rect2(10,49,187,42),14,MUTED,true)
	var next_day:=int(context.get("next_day",0))
	var detail:="预约、领件、退款\n分别入账，不混作现货。"
	if next_day>day and not is_model: detail+="\n预计下次到访：第 %d 天"%next_day
	_label(area,"EquipmentNextVendor",detail,Rect2(10,257,192,60),12,MUTED)

func _draw_window(area:Control,current:Dictionary) -> void:
	var stage:=str(current.get("status",""))
	var model:=pane=="models"
	var title:=str(current.get("label","器材交接柜"))
	var spec:=str(current.get("spec",""))
	if not current.is_empty() and spec.is_empty() and current.get("def","")=="filter_mesh":
		spec="净化台耗材 · 领件后按现有鉴定与装配规则使用。"
	_label(area,"EquipmentItemName",title,Rect2(11,6,360,31),21,PAPER)
	var art:=_box(area,Rect2(11,42,368,146),Color("#172e34"))
	if not current.is_empty() and str(current.get("def",""))=="filter_mesh" and is_instance_valid(plate):
		var art_image:=TextureRect.new()
		art_image.texture=plate
		art_image.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		art_image.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		art_image.mouse_filter=Control.MOUSE_FILTER_IGNORE
		art_image.position=Vector2(1,1)
		art_image.size=Vector2(366,144)
		art.add_child(art_image)
	elif not current.is_empty() and icon.is_valid():
		icon.call(art,str(current.get("def","")),136.0,28.0,88)
	else:
		_label(art,"EquipmentNoItem","货柜没有可显示的型号",Rect2(14,56,330,27),15,MUTED)
	if not current.is_empty():
		var w:=int(current.get("w",1))
		var h:=int(current.get("h",1))
		_label(area,"EquipmentFootprint","收件需 %d×%d 仓格"%[w,h],Rect2(11,190,369,22),13,GREEN)
		var note:=str(current.get("requires","")) if model else ""
		_label(area,"EquipmentSpec",spec+("\n"+note if not note.is_empty() else ""),Rect2(11,211,369,42),13,MUTED,true)
		var stage_text:=("报价有效时，可付订金排单。" if model else str(STATUS.get(stage,"查看订单状态。")))
		var shifted:=bool(current.get("rescheduled",false))
		if not model and shifted and stage=="reserved": stage_text="已改期，交接柜继续保留原件。"
		var tracking:="预约选项 → 到柜 → 手动领取" if model else ("已使用一次改期" if shifted else "领件不会自动扣尾款")
		if not model and not str(current.get("uid","")).is_empty() and stage=="collected": tracking="已交付实物 "+str(current.uid)
		_label(area,"EquipmentOrderState",stage_text,Rect2(11,252,369,26),16,
			ALERT if stage in ["cancelled","expired"] else GOLD)
		_label(area,"EquipmentTracking",tracking,Rect2(11,285,369,24),12,MUTED,true)

func _points(n:int) -> String:
	return "%d C"%n

func _dated(n:int) -> String:
	return "第 %d 天"%n if n>0 else "—"

func _draw_contract(area:Control,r:Dictionary) -> void:
	var model:=pane=="models"
	_label(area,"EquipmentContractHeading","预约价单" if model else "付款及期限",Rect2(11,6,262,26),18,GOLD)
	if r.is_empty():
		_label(area,"EquipmentNoTerms","等有真实报价或订单后才会显示费用和期限。",Rect2(11,44,260,49),14,MUTED,true)
		return
	var id:=str(r.get("id",""))
	var stage:=str(r.get("status",""))
	var balance:=int(r.get("balance",0))
	var deposit:=int(r.get("deposit",0))
	var canceled:=stage in ["cancelled","expired"]
	var tag:="今日订金" if model else "已付订金"
	var balance_name:="到柜后余额" if model else ("已付尾款" if stage=="collected" else ("尾款不再扣" if canceled else "领取时尾款"))
	var show_tail:="—" if canceled else _points(balance)
	_label(area,"EquipmentGross","原定总价　"+_points(int(r.get("total",0))),Rect2(11,36,264,23),15,PAPER)
	_label(area,"EquipmentDeposit",tag+"　"+_points(deposit),Rect2(11,62,264,23),15,GREEN)
	_label(area,"EquipmentRemaining",balance_name+"　"+show_tail,Rect2(11,87,264,23),15,GOLD)
	_box(area,Rect2(10,116,264,1),EDGE,EDGE)
	_label(area,"EquipmentReadyDay",("预计到柜" if model else "到柜日期")+"　"+_dated(int(r.get("arrive_day",0))),Rect2(11,121,264,23),13,PAPER)
	_label(area,"EquipmentDeadline","领取截止（含）　"+_dated(int(r.get("pickup_until",0))),Rect2(11,145,264,23),13,MUTED)
	var receipt_text:="今日只付订金，领取前不扣尾款。" if model else "改期费另收；原定价格不改。"
	if not model and stage=="collected": receipt_text="已交割；不会再次扣费。"
	if canceled:
		var refund_paid:=int(r.get("refund_paid",0))
		receipt_text="实际退款 "+_points(refund_paid)
	if not model:
		var latest:Dictionary={}
		for entry in context.get("receipts",[]):
			if entry is Dictionary and str(entry.get("order_id",""))==id: latest=entry
		if not latest.is_empty():
			var memo:="回执 "+str(latest.get("id","")).right(8)
			var delta:=int(latest.get("refund",0))-int(latest.get("cost",0))
			if delta!=0: memo+=" · "+("已退 " if delta>0 else "已付 ")+_points(absi(delta))
			receipt_text=memo
	_label(area,"EquipmentReceipt",receipt_text,Rect2(11,170,264,21),12,MUTED)
	if model:
		var allowed:=bool(context.get("active",false)) and bool(r.get("enabled",true))
		if r.has("early_refund") and r.has("late_refund") and r.has("reschedule_fee"):
			_label(area,"EquipmentCancellationTerms","到柜前取消退 %s；到柜后退 %s。"%[_points(int(r.early_refund)),_points(int(r.late_refund))],Rect2(11,191,263,24),12,PAPER)
			_label(area,"EquipmentRescheduleTerms","到柜后可改一次，改期费 %s。"%_points(int(r.reschedule_fee)),Rect2(11,215,263,24),12,PAPER)
		var block:=""
		if not allowed: block="订金不足" if cash<deposit else "先处理已有订单"
		_btn(area,"EquipmentReserve","确认预订  ·  付 "+_points(deposit) if allowed else block,Rect2(10,257,265,47),_dispatch.bind("equip_reserve",{"offer":id}),not allowed,true)
		return
	var can_pick:=bool(r.get("can_pickup",false))
	var can_cancel:=bool(r.get("can_cancel",false))
	var can_shift:=bool(r.get("can_reschedule",false))
	var refund:=int(r.get("refund",0))
	var fee:=int(r.get("reschedule_fee",0))
	if pending_cancel==id and can_cancel:
		_label(area,"EquipmentCancellationRefund","取消后退回 "+_points(refund)+"，本单关闭。",Rect2(11,191,254,25),14,ALERT)
		_btn(area,"EquipmentConfirmCancel","确认取消  ·  退 "+_points(refund),Rect2(10,222,265,37),_dispatch.bind("equip_cancel",{"id":id}),false,true)
		_btn(area,"EquipmentKeepOrder","保留订单",Rect2(10,266,265,36),_go_back)
		return
	if canceled or stage=="collected": return
	_btn(area,"EquipmentCollect","领取器材  ·  付 "+_points(balance),Rect2(10,195,265,35),_dispatch.bind("equip_pickup",{"id":id}),not can_pick,true,
		"仅实物在收件柜就绪才可领取；仓格或现金不足不会扣费。")
	var shift_day:=int(r.get("reschedule_day",0))
	var shift_text:="改期一次  ·  付 "+_points(fee)
	var shift_hint:="首次到柜后，只可改期一次。"
	if can_shift and shift_day>0: shift_text="改到第 %d 天  ·  付 %s"%[shift_day,_points(fee)]
	if bool(r.get("rescheduled",false)):
		shift_hint="本单已使用一次改期。"
		shift_text="已用改期  ·  不能再改"
	_btn(area,"EquipmentReschedule",shift_text,Rect2(10,235,265,33),_dispatch.bind("equip_reschedule",{"id":id}),not can_shift,false,shift_hint)
	_btn(area,"EquipmentCancel","取消预约  ·  退 "+_points(refund),Rect2(10,274,265,33),_ask_cancel.bind(id),not can_cancel,false)

