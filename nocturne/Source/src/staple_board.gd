extends Control
## Finite co-op shelf and its own paid-receipt desk. Every price, slot, identity and
## signed quote is supplied by Core. Preferences here never alter warehouse authority.
signal close_requested
signal command_requested(verb:String,args:Dictionary)

const INK:=Color("#142029")
const PANEL:=Color("#192f37")
const DARK:=Color("#112731")
const EDGE:=Color("#52777b")
const PAPER:=Color("#e4e8d6")
const QUIET:=Color("#aac0bc")
const WARM:=Color("#f1cd90")
const COLD:=Color("#a8dcc9")
const RED:=Color("#ffac90")
const STATUS:={
	"waiting":"登记后等待下次补货","pending":"登记后等待下次补货","reserved":"配额等待补货",
	"ready":"已从同批来货中分配实物","held":"已从同批来货中分配实物",
	"claimed":"已付价领取","cancelled":"已取消，未收款","expired":"已过期，未收款"
}
const WHY:={
	"INSPECT":"先在鉴物台完成普通扫描。","UNSCANNED":"此原件尚未扫描，不能退款。",
	"NOT_SCANNED":"此原件尚未扫描，不能退款。","EXPIRED":"已过原单退货期限。",
	"TOO_LATE":"已过原单退货期限。","LOCKED":"这件货另有占用，须先解除。",
	"RESERVED":"这件货另有占用，须先解除。","DISPLAY_LOCKED":"这件货正在陈列。",
	"NOT_OWNED":"这张采购单的原件已不在仓。","NOT_FOUND":"这张采购单的原件已不在仓。",
	"WRONG_ITEM":"这不是该采购单的原件。","BAD_QUALITY":"原件未达到退货品相要求。",
	"CONDITION":"原件未达到退货品相要求。","FAKE":"核验不符合原单退货条件。",
	"ALREADY_RETURNED":"原件已退回，不会再次退款。","RETURNED":"原件已退回，不会再次退款。",
	"NO_REFUND":"当前核价不能产生退款。","NOT_ELIGIBLE":"此件目前不能办理原单退货。",
	"SOLD":"此货位的原件已售出。","HELD":"该实物留给已登记的配额。",
	"NOT_AVAILABLE":"此货位目前不能购买。", "STAPLE_HELD":"该件留给现有配额。",
	"STAPLE_LIMIT":"今日额度已用","STAPLE_PHASE":"本班暂不能取货。",
	"STAPLE_REPLAY":"这张原单已退过，不会重复入账。", "STAPLE_RETURN_DATE":"已过原单退货期限。",
	"STAPLE_RETURN_CUSTODY":"本店原件已不在可退库存。", "STAPLE_RETURN_LOCKED":"先解除陈列、委托或其他实物占用。",
	"STAPLE_RETURN_PROOF":"先核对原件并完成普通鉴定。", "STAPLE_RETURN_VALUE":"当前核价不能产生退款。"
}
const ERRORS:={
	"NO_CASH":"现金不足，未扣款、未交货。",
	"NO_SPACE":"仓格不足，未扣款、未交货；腾位后可重试。",
	"STALE":"柜台状态已更新。未动账，请重新核对。",
	"STALE_QUOTE":"旧报价不再有效。未动账，请重新核对。",
	"STAPLE_QUOTE":"旧报价不再有效。未动账，请重新核对。",
	"STAPLE_REPLAY":"原单手续已办理，没有再次扣款或退款。",
	"STAPLE_WINDOW":"当前没有常供台办理窗口；没有动账。",
	"STAPLE_PHASE":"此时不能办理常供台手续；没有动账。",
	"STAPLE_VISIT":"当前没有可登记的值柜来访。",
	"STAPLE_NOT_READY":"此来访／配额未准备好，没有扣款。",
	"STAPLE_LIMIT":"今日采购与领配额共用限额，没有再次扣款。",
	"STAPLE_NOT_EMPTY":"货架仍有现货，不能再留免费补货配额。",
	"STAPLE_REQUEST":"现在不能新建或取消该配额；没有动账。",
	"STAPLE_RETURN":"该原件目前不能退款；没有转移货物。",
	"STAPLE_MISSING":"未找到对应的实物或原单；没有动账。",
	"STAPLE_HELD":"这件实物已留给现有配额；没有扣款。",
	"STAPLE_EXPIRED":"已过办理期限；没有再次动账。", "STAPLE_NO_STOCK":"该货位没有可交实物，未扣款。",
	"STAPLE_IN_STOCK":"仍有现货，不能预留同类免费配额。", "STAPLE_RETURN_DATE":"已过原单期限，原件和钱包未动。",
	"STAPLE_RETURN_CUSTODY":"本店原件不在可退仓格，没收货或退款。", "STAPLE_RETURN_LOCKED":"该原件另有占用，没收货或退款。",
	"STAPLE_RETURN_PROOF":"原件尚不具备可退凭证，没收货或退款。", "STAPLE_RETURN_VALUE":"本次可退额为零，没有交割。"
}

var data:Dictionary={}
var room="shelf"
var target_uid:=""
var target_invoice:=""
var confirm_invoice:=""
var status_text:=""
var bad:=false
var day:=0
var cash:=0
var base_font:Font
var icon:Callable
var texture:Texture2D
var sheet:Control
var restore_focus:=""

func _ready() -> void:
	name="StapleBoard"
	custom_minimum_size=Vector2(932,454)
	size=custom_minimum_size
	clip_contents=true
	mouse_filter=Control.MOUSE_FILTER_STOP
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	if ResourceLoader.exists("res://assets/environments/staple_counter.png"):
		texture=load("res://assets/environments/staple_counter.png")

func present(model:Dictionary,today:int,money:int,f:Font,item_icon:Callable,opening:bool=false,feedback:String="",negative:bool=false) -> void:
	data=model.duplicate(true)
	day=today
	cash=money
	base_font=f if f else ThemeDB.fallback_font
	icon=item_icon
	if opening:
		room="shelf"
		confirm_invoice=""
		status_text=""
		bad=false
		restore_focus="StapleClose"
	if not feedback.is_empty():
		status_text=feedback
		bad=negative
		if not negative: confirm_invoice=""
	_redraw()

func forget() -> void:
	room="shelf"
	target_uid=""
	target_invoice=""
	confirm_invoice=""
	status_text=""
	restore_focus=""
	bad=false
	data={}

func _coin(m:int) -> String: return "%d C"%m
func _date(d:int) -> String: return "第 %d 天"%d if d>0 else "—"
func _key(uid:String) -> String: return uid.replace(":","_").replace(".","_").replace("/","_").replace("@","_")

func _say(code:String) -> String:
	return str(WHY.get(code,"此原件目前不符合条件。"))

func _locate_stock(uid:String) -> Dictionary:
	for shelf in data.get("shelves",[]):
		for row in shelf.get("rows",[]):
			if str(row.get("uid",""))==uid:
				var copy:Dictionary=row.duplicate()
				copy["def"]=str(shelf.get("def",""))
				copy["label"]=str(row.get("label",shelf.get("label","物件")))
				return copy
	return {}

func _locate_return(id:String) -> Dictionary:
	for row in data.get("returns",[]):
		if str(row.get("invoice_id",""))==id: return row
	return {}

func _allow(row:Dictionary) -> bool:
	return not row.is_empty() and bool(row.get("available",false)) and not str(row.get("quote_id","")).is_empty()

# Presentation-only bridge from another board. It cannot alter the invoice or dispatch a refund.
func show_original_return(uid:String,invoice:String) -> bool:
	var verified:=_locate_return(invoice)
	if verified.is_empty() or str(verified.get("uid",""))!=uid:return false
	room="returns"
	target_invoice=invoice
	confirm_invoice=""
	restore_focus="StapleReceipt_"+_key(invoice)
	_redraw()
	return true

func _choose_tab(selected:String) -> void:
	room=selected
	confirm_invoice=""
	status_text=""
	bad=false
	restore_focus="StapleShelfTab" if room=="shelf" else "StapleReturnsTab"
	_redraw()

func _choose_unit(uid:String) -> void:
	target_uid=uid
	status_text=""
	bad=false
	restore_focus="StapleLot_"+_key(uid)
	_redraw()

func _choose_receipt(invoice:String) -> void:
	target_invoice=invoice
	confirm_invoice=""
	status_text=""
	bad=false
	restore_focus="StapleReceipt_"+_key(invoice)
	_redraw()

func _ask_return(id:String) -> void:
	confirm_invoice=id
	restore_focus="StapleConfirmRefund"
	_redraw()

func _keep_item() -> void:
	confirm_invoice=""
	restore_focus="StapleRefund"
	_redraw()

func _send(action:String,args:Dictionary={}) -> void:
	match action:
		"staple_register": restore_focus="StapleShelfTab"
		"staple_buy": restore_focus="StapleBuy"
		"staple_request": restore_focus="StapleCancel"
		"staple_claim": restore_focus="StapleClaim"
		"staple_cancel": restore_focus="StapleShelfTab"
		"staple_return": restore_focus="StapleConfirmRefund"
	command_requested.emit(action,args)

func _style(fill:Color,edge:Color,pixels:int=1)->StyleBoxFlat:
	var st:=StyleBoxFlat.new()
	st.bg_color=fill
	st.border_color=edge
	st.set_border_width_all(pixels)
	st.content_margin_left=6
	st.content_margin_right=6
	return st

func _box(parent:Control,area:Rect2,fill:Color,edge:Color=EDGE)->Panel:
	var b:=Panel.new()
	b.position=area.position
	b.size=area.size
	b.mouse_filter=Control.MOUSE_FILTER_IGNORE
	b.add_theme_stylebox_override("panel",_style(fill,edge))
	parent.add_child(b)
	return b

func _wrap(s:String,width:float,px:int)->String:
	var row:=""
	var out:Array[String]=[]
	for ch in s:
		if ch=="\r": continue
		if ch=="\n":
			out.append(row); row=""; continue
		if not row.is_empty() and base_font.get_string_size(row+ch,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>width:
			if ch in "，。；：！？）》】" and row.length()>1:
				out.append(row.left(row.length()-1)); row=row.right(1)
			else:
				out.append(row); row=""
		row+=ch
	if not row.is_empty(): out.append(row)
	return "\n".join(out)

func _label(parent:Control,id:String,txt:String,area:Rect2,px:int,col:Color=PAPER,fold:bool=false)->Label:
	var l:=Label.new()
	l.name=id
	l.text=_wrap(txt,area.size.x-3,px) if fold else txt
	l.position=area.position
	l.size=area.size
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.clip_text=true
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.add_theme_font_override("font",base_font)
	l.add_theme_font_size_override("font_size",px)
	l.add_theme_color_override("font_color",col)
	parent.add_child(l)
	return l

func _button(parent:Control,id:String,txt:String,area:Rect2,cb:Callable,off:bool=false,on:bool=false,spoken:String="")->Button:
	var b:=Button.new()
	b.name=id
	b.position=area.position
	b.size=area.size
	b.text=txt
	b.tooltip_text=spoken if not spoken.is_empty() else txt
	b.accessibility_name=b.tooltip_text
	b.disabled=off
	b.clip_text=true
	b.add_theme_font_override("font",base_font)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",WARM if on else PAPER)
	b.add_theme_color_override("font_disabled_color",QUIET)
	b.add_theme_stylebox_override("normal",_style(Color("#384a3e") if on else DARK,WARM if on else EDGE))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,WARM,2))
	b.add_theme_stylebox_override("hover",_style(Color("#40614f"),COLD))
	b.add_theme_stylebox_override("pressed",_style(Color("#4b5949"),WARM))
	b.add_theme_stylebox_override("disabled",_style(Color("#223239"),Color("#45595d")))
	b.pressed.connect(cb)
	parent.add_child(b)
	return b

func _redraw() -> void:
	if not is_inside_tree(): return
	var focused:=get_viewport().gui_get_focus_owner()
	var keep:=restore_focus
	if keep.is_empty() and is_instance_valid(focused) and is_ancestor_of(focused): keep=str(focused.name)
	restore_focus=""
	if is_instance_valid(sheet):
		sheet.hide()
		sheet.queue_free()
	sheet=Control.new()
	sheet.mouse_filter=Control.MOUSE_FILTER_IGNORE
	sheet.size=size
	add_child(sheet)
	var f:=_box(sheet,Rect2(0,0,932,454),INK,WARM)
	_box(f,Rect2(2,1,928,73),Color("#254046"))
	_box(f,Rect2(3,4,6,66),WARM,WARM)
	_label(f,"StapleTitle","常供台  /  CO-OP STOCK",Rect2(16,5,459,32),24,WARM)
	_label(f,"StapleVendor",str(data.get("name","贺栓"))+"  ·  第 %d 天  ·  钱包 %d C"%[day,cash],Rect2(16,41,455,23),14,COLD)
	_button(f,"StapleShelfTab","现货与配额",Rect2(473,16,137,37),_choose_tab.bind("shelf"),false,room=="shelf")
	_button(f,"StapleReturnsTab","凭原单退款",Rect2(620,16,138,37),_choose_tab.bind("returns"),not bool(data.get("registered",false)),room=="returns")
	_button(f,"StapleClose","返回柜台",Rect2(768,16,146,37),func()->void: close_requested.emit(),false,true)
	var shelf:=_box(f,Rect2(12,83,510,326),PANEL)
	var deal:=_box(f,Rect2(532,83,388,326),PANEL,WARM)
	if room=="returns" and bool(data.get("registered",false)):
		_invoice_list(shelf)
		_invoice_detail(deal)
	else:
		_stock(shelf)
		_docket(deal)
	_box(f,Rect2(12,415,908,1),EDGE,EDGE)
	_label(f,"StapleStatus",status_text if not status_text.is_empty() else "Tab 切换 · 回车选择 · Esc 返回。查看货架或原单不会动账。",Rect2(18,421,894,24),13,RED if bad else COLD)
	if not keep.is_empty():
		var to:=sheet.find_child(keep,true,false) as Button
		if not is_instance_valid(to) or to.disabled: to=sheet.find_child("StapleClose",true,false) as Button
		if is_instance_valid(to): to.grab_focus.call_deferred()

func _stock(panel:Control) -> void:
	_label(panel,"StapleShelfTitle","两组实物货位",Rect2(12,6,280,25),17,WARM)
	var pic:=_box(panel,Rect2(11,37,489,241),DARK)
	if is_instance_valid(texture):
		var backing:=TextureRect.new()
		backing.texture=texture
		backing.position=Vector2(1,1)
		backing.size=Vector2(487,239)
		backing.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		backing.mouse_filter=Control.MOUSE_FILTER_IGNORE
		pic.add_child(backing)
	var groups:Array=data.get("shelves",[])
	var totals:Array[String]=[]
	for n in range(2):
		var row_y:=n*112
		var group:Dictionary=groups[n] if n<groups.size() else {}
		var label:=str(group.get("label","冷屉 / COLD" if n==0 else "保温隔 / WARM"))
		_label(pic,"StapleGroup_"+str(n),label,Rect2(34,8+row_y,410,23),14,COLD if n==0 else WARM)
		var stock:Array=group.get("rows",[])
		var count:=int(group.get("remaining",0))
		var held:=int(group.get("held",0))
		totals.append("%s %d / %d%s"%[label,count,int(group.get("capacity",2)),(" · 留 %d"%held if held>0 else "")])
		for j in range(2):
			var unit:Dictionary={}
			for i in range(stock.size()):
				if int(stock[i].get("slot",i))==j: unit=stock[i]; break
			_stock_cell(pic,Rect2(35+214*j,33+row_y,202,65),unit,group,n,j)
	var registered:=bool(data.get("registered",false))
	var stock_read:="尚未登记，不生成首批货。" if not registered else "   ｜   ".join(totals)
	_label(panel,"StapleStockCount",stock_read,Rect2(12,282,486,21),13,COLD)
	_label(panel,"StapleRestock","下次公共补货  "+_date(int(data.get("next_restock",0))),Rect2(12,304,486,17),12,QUIET)

func _stock_cell(p:Control,rect:Rect2,unit:Dictionary,group:Dictionary,n:int,j:int) -> void:
	var uid:=str(unit.get("uid",""))
	var note:="空货位"
	var title:=str(unit.get("label",group.get("label","")))
	var allowed:=_allow(unit) and bool(data.get("can_access",false))
	if not bool(data.get("registered",false)): note="等待登记"
	elif not uid.is_empty():
		note=_coin(int(unit.get("ask",group.get("price",0)))) if _allow(unit) else _say(str(unit.get("reason","NOT_AVAILABLE")))
	if uid.is_empty():
		var open_slot:=_box(p,rect,Color("#192e389d"),EDGE)
		_label(open_slot,"StapleEmpty_%d_%d"%[n,j],note,Rect2(10,14,182,35),14,QUIET)
		return
	var btn:=_button(p,"StapleLot_"+_key(uid),"",rect,_choose_unit.bind(uid),not allowed,uid==target_uid,title+"；"+note+"；实物 "+uid)
	if icon.is_valid(): icon.call(btn,str(group.get("def","")),7.0,11.0,43)
	_label(btn,"StapleLotLabel",title,Rect2(56,3,135,26),14,PAPER)
	_label(btn,"StapleLotPrice",note,Rect2(56,31,135,24),12,WARM if allowed else QUIET)

func _docket(panel:Control) -> void:
	_label(panel,"StapleDocketTitle","交货与配额",Rect2(12,7,365,28),19,WARM)
	if bool(data.get("active",false)):
		_label(panel,"StapleRegistrationTerms","这是联社常供台，平时到柜可以买水与热食。登记不收费，只打开货架，不是购物。",Rect2(12,53,363,68),15,PAPER,true)
		_button(panel,"StapleRegister","免费登记  ·  不扣款",Rect2(12,147,363,44),_send.bind("staple_register",{}),false,true)
		_label(panel,"StapleRegistrationNote","实际拿到付费实物才产生采购单；填配额不收订金。",Rect2(12,213,363,52),13,COLD,true)
		return
	var left:=int(data.get("day_remaining",0))
	var cap:=int(data.get("day_limit",0))
	_label(panel,"StapleDayLimit","今日尚可付款领取 %d / %d 件（现购和配额共用）"%[left,cap],Rect2(12,38,365,21),13,COLD)
	var row:=_locate_stock(target_uid)
	var pass_now:=_allow(row) and bool(data.get("can_access",false)) and left>0
	var details:="先选一个实际货位，按确认才会扣款。"
	if not row.is_empty(): details="%s  ·  %d×%d 仓格  ·  %s"%[str(row.label),int(row.get("w",1)),int(row.get("h",1)),target_uid]
	_label(panel,"StapleUnit",details,Rect2(12,65,364,28),15,PAPER)
	_button(panel,"StapleBuy","确认现购  ·  付 "+_coin(int(row.get("ask",0))) if pass_now else ("今日支付限额已用" if left<=0 else "先选择可售实物"),
		Rect2(12,101,364,38),_send.bind("staple_buy",{"uid":target_uid,"quote_id":str(row.get("quote_id",""))}),not pass_now,true)
	_box(panel,Rect2(12,151,364,1),EDGE,EDGE)
	var q:Dictionary=data.get("request",{})
	var request_status:=str(q.get("status",""))
	var claimable:=bool(q.get("can_claim",false)) and not str(q.get("uid","")).is_empty() and not str(q.get("quote_id","")).is_empty()
	var cancellable:=bool(q.get("can_cancel",false))
	var pending:=claimable or cancellable or request_status in ["pending","waiting","reserved","held","ready"]
	_label(panel,"StapleAllotmentTitle","免费配额（不是订金）",Rect2(12,159,364,26),17,WARM)
	var text:="缺货时可免费留一件，收到实物才付款。"
	if not q.is_empty(): text=str(STATUS.get(request_status,"配额已记录。"))
	_label(panel,"StapleRequestStatus",text,Rect2(12,191,364,24),14,COLD)
	if pending:
		_label(panel,"StapleClaimWindow","补货 "+_date(int(q.get("due",0)))+"   ·   领取截止（含） "+_date(int(q.get("pickup_until",0))),Rect2(12,221,364,21),13,PAPER)
		if not str(q.get("uid","")).is_empty():
			_label(panel,"StapleClaimUid","柜内原件 "+str(q.uid),Rect2(12,246,364,20),12,QUIET)
		_button(panel,"StapleClaim","领取  ·  付 "+_coin(int(q.get("price",0))),Rect2(12,275,173,36),
			_send.bind("staple_claim",{"id":str(q.get("id","")),"uid":str(q.get("uid","")),"quote_id":str(q.get("quote_id",""))}),not claimable,true)
		_button(panel,"StapleCancel","取消配额  ·  无款可退",Rect2(195,275,181,36),_send.bind("staple_cancel",{"id":str(q.get("id",""))}),not cancellable)
	else:
		var groups:Array=data.get("shelves",[])
		for i in range(mini(2,groups.size())):
			var spec:Dictionary=groups[i]
			var id:=str(spec.get("id",""))
			var can:=bool(spec.get("can_request",false))
			var blocked:="余货可买，不留配额" if int(spec.get("remaining",0))>0 else "本轮暂不可申请"
			if int(spec.get("remaining",0))==0 and str(q.get("shelf",""))==id and int(q.get("due",0))==int(data.get("next_restock",0)) and not request_status.is_empty():
				blocked="本轮已用过这类配额"
			var display:="免费留配额 · "+str(spec.get("label","货物")) if can else blocked
			_button(panel,"StapleRequest_"+_key(id),display,Rect2(12,225+42*i,364,36),_send.bind("staple_request",{"shelf":id}),not can)

func _invoice_list(panel:Control) -> void:
	_label(panel,"StapleReturnsHeading","本站采购原单  /  ORIGINAL INVOICES",Rect2(12,6,486,28),17,WARM)
	_label(panel,"StapleInvoicePolicy","只有本站发出的原件可以提交；应急供货或同名旧件不在这里。",Rect2(12,38,486,38),13,QUIET,true)
	var sc:=ScrollContainer.new()
	sc.position=Vector2(11,77); sc.size=Vector2(489,236)
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	sc.follow_focus=true
	panel.add_child(sc)
	var rows:=VBoxContainer.new()
	rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	rows.add_theme_constant_override("separation",5)
	sc.add_child(rows)
	var receipts:Array=data.get("returns",[])
	if receipts.is_empty(): _label(panel,"StapleNoInvoices","尚没有本店实际付款的原单。",Rect2(12,92,486,44),15,QUIET)
	for entry in receipts:
		var id:=str(entry.get("invoice_id",""))
		var uid:=str(entry.get("uid",""))
		var cause:="可提交原单" if bool(entry.get("eligible",false)) else _say(str(entry.get("reason","")))
		var label:=str(entry.get("label","商品"))
		var b:=_button(rows,"StapleReceipt_"+_key(id),label+"  ·  "+uid+"  ·  "+cause,Rect2(0,0,466,39),
			_choose_receipt.bind(id),false,id==target_invoice,label+"；"+cause+"；原件 "+uid+"；原单 "+id)
		b.custom_minimum_size.y=39

func _invoice_detail(panel:Control) -> void:
	_label(panel,"StapleReturnTitle","原件核对  /  RETURN DESK",Rect2(12,7,365,28),19,WARM)
	var row:=_locate_return(target_invoice)
	if row.is_empty():
		_label(panel,"StaplePickInvoice","先选实付原单。仅退款办理才转移这件原件。",Rect2(12,52,364,56),15,PAPER,true)
		return
	var id:=str(row.get("invoice_id",""))
	var uid:=str(row.get("uid",""))
	var refundable:=bool(row.get("eligible",false)) and not str(row.get("quote_id","")).is_empty()
	var exact_refund:=int(row.get("refund",0))
	_label(panel,"StapleInvoiceId","凭据 "+id+"   ·   原件 "+uid,Rect2(12,39,365,22),13,COLD)
	_label(panel,"StapleOriginalPaid","原单实付　"+_coin(int(row.get("paid",0))),Rect2(12,65,365,26),15,PAPER)
	_label(panel,"StaplePriceLimit","当前核实价　"+(_coin(int(row.get("current_fair",0))) if refundable else "—"),Rect2(12,93,365,26),15,PAPER)
	if row.has("paid_cap") and row.has("fair_cap") and refundable:
		_label(panel,"StapleExactCeilings","实付上限 "+_coin(int(row.paid_cap))+"  ·  现价上限 "+_coin(int(row.fair_cap)),Rect2(12,122,365,19),12,QUIET)
	_label(panel,"StapleFee","处理费　"+(_coin(int(row.get("fee",0))) if refundable else "—"),Rect2(12,143,365,23),14,QUIET)
	var display:="实际可退　"+(_coin(exact_refund) if refundable else "—")
	_label(panel,"StapleNetRefund",display,Rect2(12,168,365,34),22,WARM)
	_label(panel,"StapleReturnDeadline","退货截止（含） "+_date(int(row.get("return_until",0))),Rect2(12,205,365,22),13,COLD)
	if not refundable:
		_label(panel,"StapleReason",_say(str(row.get("reason",""))),Rect2(12,234,365,58),14,RED,true)
		return
	if confirm_invoice==id:
		_label(panel,"StapleConfirmNote","确认后收回该原件，不再上架。退款只入本单。",Rect2(12,233,365,22),13,COLD)
		_button(panel,"StapleConfirmRefund","确认退原件  ·  收 "+_coin(exact_refund),Rect2(12,267,224,39),
			_send.bind("staple_return",{"uid":uid,"invoice_id":id,"quote_id":str(row.quote_id)}),false,true)
		_button(panel,"StapleKeepItem","保留原件",Rect2(245,267,131,39),_keep_item)
	else:
		_button(panel,"StapleRefund","复核原单退款  ·  "+_coin(exact_refund),Rect2(12,265,364,41),_ask_return.bind(id),false,true)

