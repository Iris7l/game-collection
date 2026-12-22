extends Control
## Original counter purchase/sale sheet. All prices, eligibility and placements come from Core.
## Selection, pager state and focus are local to one active visitor and never serialized.
signal close_requested
signal settlement_requested(payload:Dictionary)

const INK:=Color("#0c1b23")
const BRASS:=Color("#f3d096")
const PAPER:=Color("#e5eadb")
const QUIET:=Color("#9eb4b2")
const MINT:=Color("#93dfc3")
const CORAL:=Color("#ff9b82")
const EDGE:=Color("#476b70")
const PANEL:=Color("#14272f")
const SELL_PAGE_SIZE:=5
const FAILURE:={
	"BAD_SELECTION":"选择的物件无效。", "DUPLICATE_SELECTION":"这件物件已在清单上。",
	"EMPTY_ORDER":"先勾选供方货物或本店库存。", "UNAVAILABLE_LOT":"所选供货批次已不可用。",
	"PERMIT_REQUIRED":"此项需要对应通行许可。", "UNKNOWN_LOT":"此供货批次已变更。",
	"RESERVED_ITEM":"这件本店货已另有预留。", "DISPLAY_LOCKED":"这件货在陈列架上；须先撤下。", "NO_BID":"商贩暂不收购此件。",
	"UNKNOWN_ITEM":"所选货物已不在本店持有。", "PLAYER_GROSS_LIMIT":"现金不足以支付进货总额；售货款不能先垫付。",
	"VENDOR_GROSS_LIMIT":"商贩现金不足以支付出售总额；不能用你的货款垫付。",
	"NO_CASH":"现金不足，未扣款。", "AMOUNT_LIMIT":"金额或数量超过单次限额。",
	"NO_SPACE":"释放交出物件的格位后，仍放不下全部来货。", "PLACEMENT_BUDGET":"格位组合过多；请减少来货或整理仓格。",
	"STALE_QUOTE":"原报价失效。请重新核价，再确认。", "STALE":"柜台状态已变更。请重新核价。",
	"DUPLICATE_RECEIPT":"这张单已入账，不会再次结算。", "REV_LIMIT":"该单无法生成下一版。",
	"BAD_SNAPSHOT":"暂时无法校验双方账本。", "BAD_RESULT":"无法核对交易结果，请重试。",
	"NOT_OPEN":"营业时才可结算。", "STALE_VISIT":"计白已离开，原清单不能结算。",
	"WHOLESALE_WINDOW":"目前没有可结算的批发来客。", "WHOLESALE_REQUIRED":"请使用批发单结算。",
	"NO_QUOTE":"暂无有效单据，请重新核价。", "CLOSED_VISIT":"交易窗口已关闭。",
	"WHOLESALE_NOT_READY":"这次批发来访已不可接待。", "BUYBACK_LIMIT":"本次商贩最多收两件。",
	"PURCHASE_LIMIT":"本次批发最多进三件。", "BUY_SKU_LIMIT":"同一种货只能买一项；先取消另一页的同款。"
}

var buy:Array[String]=[]
var sell:Array[String]=[]
var stock_page:=0
var own_page:=0
var only_selected:=false
var quote:Dictionary={}
var code:=""
var notice:=""
var busy:=false
var context:Dictionary={}
var active_id:=""
var state_rev:=-1
var wallet:=0
var font_:Font
var draw_icon:Callable
var preview:Callable
var content:Control

func _ready() -> void:
	name="WholesaleBoard"
	custom_minimum_size=Vector2(932,454)
	size=custom_minimum_size
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	mouse_filter=Control.MOUSE_FILTER_STOP
	clip_contents=true

func forget_visit() -> void:
	buy.clear()
	sell.clear()
	stock_page=0
	own_page=0
	only_selected=false
	context={}
	active_id=""
	state_rev=-1
	quote={}
	code=""
	notice=""
	busy=false

func present(data:Dictionary,live_rev:int,cash:int,f:Font,icon:Callable,estimator:Callable,opening:bool=false) -> void:
	var incoming:=str(data.get("visit_id",""))
	var same_visit:=incoming==active_id and not incoming.is_empty()
	var changed_rev:=live_rev!=state_rev or int(data.get("stock_rev",-1))!=int(context.get("stock_rev",-1))
	if not same_visit: forget_visit()
	active_id=incoming
	context=data.duplicate(true)
	state_rev=live_rev
	wallet=cash
	font_=f if f else ThemeDB.fallback_font
	draw_icon=icon
	preview=estimator
	if not bool(context.get("active",false)):
		quote={}
	else:
		var trimmed:=_prune()
		if trimmed: notice="可用库存已变动，已移除失效项。"
		if not same_visit or changed_rev or trimmed: _refresh()
	_redraw("WholesaleClose" if opening else "")

func reject(reason:String) -> void:
	busy=false
	quote={}
	notice=""
	code=reason
	if is_inside_tree(): _redraw("WholesaleRequote")

func _enabled() -> bool:
	return bool(context.get("active",false)) and not active_id.is_empty() and state_rev>=0

func _requirement(stock_side:bool) -> int:
	var caps:Dictionary=context.get("caps",{})
	return clampi(int(caps.get("buy_order" if stock_side else "sell_order",caps.get("order",8))),0,8)

func _stock() -> Array:
	var all:Array=[]
	for page in context.get("pages",[]):
		if page is Dictionary: all.append_array(page.get("rows",[]))
	return all

func _can_pick(row:Dictionary) -> bool:
	return bool(row.get("available",false)) and not bool(row.get("blocked",false)) and not bool(row.get("sold",false))

func _prune() -> bool:
	var n:=buy.size()+sell.size()
	var held:Dictionary={}
	var offer:Dictionary={}
	for row in _stock():
		if row is Dictionary and _can_pick(row): offer[str(row.get("uid",""))]=true
	for row in context.get("sell_rows",[]):
		if row is Dictionary and _can_pick(row): held[str(row.get("uid",""))]=true
	for uid in buy.duplicate():
		if not offer.has(uid): buy.erase(uid)
	for uid in sell.duplicate():
		if not held.has(uid): sell.erase(uid)
	return n!=buy.size()+sell.size()

func _payload() -> Dictionary:
	return {"rev":state_rev,"visit":active_id,"buy":buy.duplicate(),"sell":sell.duplicate()}

func _refresh() -> void:
	quote={}
	code=""
	if buy.is_empty() and sell.is_empty(): return
	if not _enabled() or not preview.is_valid():
		code="WHOLESALE_WINDOW"
		return
	var result:Dictionary=preview.call(_payload())
	if not bool(result.get("ok",false)):
		code=str(result.get("code","NO_QUOTE"))
		return
	var next_quote:Dictionary=result.get("quote",{})
	for key in ["quote_id","purchases","sales","net_to_player","incoming","outgoing","places","rev","stock_rev","visit"]:
		if not next_quote.has(key):
			code="BAD_RESULT"
			return
	if int(next_quote.rev)!=state_rev or int(next_quote.stock_rev)!=int(context.get("stock_rev",-1)) or str(next_quote.visit)!=active_id or str(next_quote.quote_id).is_empty():
		code="STALE_QUOTE"
		return
	quote=next_quote.duplicate(true)

func _focus_name() -> String:
	var focused:=get_viewport().gui_get_focus_owner()
	return str(focused.name) if is_instance_valid(focused) and is_ancestor_of(focused) else ""

func _page(stock_side:bool,amount:int) -> void:
	var focus:=_focus_name()
	if stock_side: stock_page+=amount
	else: own_page+=amount
	_redraw(focus)

func _filter() -> void:
	only_selected=not only_selected
	_redraw("WholesaleOnly")

func _clear() -> void:
	buy.clear()
	sell.clear()
	notice=""
	_refresh()
	_redraw()

func _toggle(stock_side:bool,uid:String) -> void:
	var picked:=buy if stock_side else sell
	if not _enabled() or busy or uid.is_empty(): return
	if uid in picked: picked.erase(uid)
	else:
		var rows:=_stock() if stock_side else context.get("sell_rows",[]) as Array
		if not rows.any(func(r:Dictionary)->bool: return str(r.get("uid",""))==uid and _can_pick(r)): return
		if picked.size()>=_requirement(stock_side):
			notice="%s最多 %d 项；先取消一项。"%["进货" if stock_side else "出售",_requirement(stock_side)]
			_redraw(_row_id(stock_side,uid))
			return
		picked.append(uid)
	notice=""
	_refresh()
	_redraw(_row_id(stock_side,uid))

func _re_quote() -> void:
	if busy: return
	notice=""
	_refresh()
	_redraw("WholesaleSettle" if not quote.is_empty() else "WholesaleRequote")

func _commit() -> void:
	if busy or not _enabled() or quote.is_empty(): return
	var payload:=_payload()
	payload.quote_id=quote.quote_id
	busy=true
	settlement_requested.emit(payload)

func _look_and_feel(fill:Color,outline:Color,border:int=1)->StyleBoxFlat:
	var style:=StyleBoxFlat.new()
	style.bg_color=fill
	style.border_color=outline
	style.set_border_width_all(border)
	style.content_margin_left=8
	style.content_margin_right=8
	return style

func _surface(parent:Control,r:Rect2,fill:Color,outline:Color=EDGE)->Panel:
	var box:=Panel.new()
	box.position=r.position
	box.size=r.size
	box.mouse_filter=Control.MOUSE_FILTER_IGNORE
	box.add_theme_stylebox_override("panel",_look_and_feel(fill,outline))
	parent.add_child(box)
	return box

func _label(parent:Control,id:String,text_:String,r:Rect2,sz:int,col:Color=PAPER,align:int=HORIZONTAL_ALIGNMENT_LEFT)->Label:
	var l:=Label.new()
	l.name=id
	l.text=text_
	l.position=r.position
	l.size=r.size
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.horizontal_alignment=align
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.clip_text=true
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.add_theme_font_override("font",font_)
	l.add_theme_font_size_override("font_size",sz)
	l.add_theme_color_override("font_color",col)
	parent.add_child(l)
	return l

func _btn(parent:Control,id:String,text_:String,r:Rect2,callback:Callable,off:bool=false,primary:bool=false)->Button:
	var b:=Button.new()
	b.name=id
	b.text=text_
	b.tooltip_text=text_
	b.accessibility_name=text_
	b.position=r.position
	b.size=r.size
	b.clip_text=true
	b.disabled=off
	b.add_theme_font_override("font",font_)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",BRASS if primary else PAPER)
	b.add_theme_color_override("font_disabled_color",QUIET)
	b.add_theme_stylebox_override("normal",_look_and_feel(Color("#2a453e") if primary else Color("#172c34"),BRASS if primary else EDGE))
	b.add_theme_stylebox_override("hover",_look_and_feel(Color("#33534d"),MINT))
	b.add_theme_stylebox_override("pressed",_look_and_feel(Color("#3e544a"),BRASS))
	b.add_theme_stylebox_override("disabled",_look_and_feel(Color("#1a272e"),Color("#364c51")))
	b.add_theme_stylebox_override("focus",_look_and_feel(Color.TRANSPARENT,BRASS,2))
	if callback.is_valid(): b.pressed.connect(callback)
	parent.add_child(b)
	return b

func _redraw(focus_request:String="") -> void:
	if not is_inside_tree(): return
	var intended:=focus_request if not focus_request.is_empty() else _focus_name()
	if is_instance_valid(content):
		# Keep the retiring frame owned until the end-of-frame queue drains (including normal quit).
		content.hide()
		content.queue_free()
	content=Control.new()
	content.mouse_filter=Control.MOUSE_FILTER_IGNORE
	content.size=size
	add_child(content)
	var frame:=_surface(content,Rect2(0,0,932,454),INK,BRASS)
	_surface(frame,Rect2(1,1,930,73),Color("#192f34"))
	_surface(frame,Rect2(2,4,7,68),BRASS,BRASS)
	_label(frame,"WholesaleTitle","批发窗口  /  BILATERAL DOCKET",Rect2(17,6,533,30),22,BRASS)
	_label(frame,"WholesaleVendor","%s  ·  临柜现货  ·  钱包 %d C"%[str(context.get("name","批发商")),wallet],Rect2(17,39,527,23),14,MINT)
	_btn(frame,"WholesaleOnly","返回全货" if only_selected else "查看已选",Rect2(550,17,107,35),_filter,not _enabled())
	_btn(frame,"WholesaleClear","清空草案",Rect2(664,17,108,35),_clear,buy.is_empty() and sell.is_empty())
	_btn(frame,"WholesaleClose","返回柜台",Rect2(779,17,134,35),func()->void: close_requested.emit(),false,true)

	var stock_panel:=_surface(frame,Rect2(12,84,339,324),PANEL)
	var own_panel:=_surface(frame,Rect2(361,84,339,324),PANEL)
	var terms:=_surface(frame,Rect2(710,84,210,324),PANEL,BRASS)
	_pane(stock_panel,true)
	_pane(own_panel,false)
	_terms(terms)
	_surface(frame,Rect2(12,414,908,1),EDGE,EDGE)
	var status_:String="草案仅本次来客保留，不会扣款或预留。Tab 切换 · 回车选择 · Esc 返回"
	var status_tint:=QUIET
	if not notice.is_empty():
		status_=notice
		status_tint=CORAL
	elif not code.is_empty():
		status_=FAILURE.get(code,"本单暂未通过校验（%s）。"%code)
		status_tint=CORAL
	elif not quote.is_empty():
		status_="已核价 · 只有确认才会完成整张单。仓格为交出货物之后的拟入库位置。"
		status_tint=MINT
	_label(frame,"WholesalePreviewStatus",status_,Rect2(17,419,896,25),13,status_tint)

	if not intended.is_empty():
		var target:=content.find_child(intended,true,false) as Button
		if not is_instance_valid(target) or target.disabled:
			var fallback:="WholesaleOnly"
			if intended=="WholesaleStockNext": fallback="WholesaleStockPrev"
			elif intended=="WholesaleStockPrev": fallback="WholesaleStockNext"
			elif intended=="WholesaleSellNext": fallback="WholesaleSellPrev"
			elif intended=="WholesaleSellPrev": fallback="WholesaleSellNext"
			target=content.find_child(fallback,true,false) as Button
		if is_instance_valid(target) and not target.disabled: target.grab_focus.call_deferred()

func _pane(panel:Control,stock_side:bool) -> void:
	var picked:=buy if stock_side else sell
	var state_pages:Array=context.get("pages",[])
	var local:Array=context.get("sell_rows",[])
	var rows:Array=[]
	var page_max:=1
	var page_i:=0
	var title:="供方库存 · 进货" if stock_side else "本店库存 · 出售"
	_label(panel,"WholesaleStockTitle" if stock_side else "WholesaleSellTitle",title,Rect2(10,7,273,25),17,BRASS if stock_side else MINT)
	_label(panel,"WholesaleBuyCount" if stock_side else "WholesaleSellCount","已选 %d / %d"%[picked.size(),_requirement(stock_side)],Rect2(210,9,119,21),12,QUIET,HORIZONTAL_ALIGNMENT_RIGHT)
	if only_selected:
		for row in (_stock() if stock_side else local):
			if str(row.get("uid","")) in picked: rows.append(row)
	elif stock_side:
		page_max=maxi(1,state_pages.size())
		stock_page=clampi(stock_page,0,page_max-1)
		page_i=stock_page
		if not state_pages.is_empty(): rows=state_pages[page_i].get("rows",[])
	else:
		page_max=maxi(1,ceili(float(local.size())/float(SELL_PAGE_SIZE)))
		own_page=clampi(own_page,0,page_max-1)
		page_i=own_page
		rows=local.slice(page_i*SELL_PAGE_SIZE,mini(local.size(),(page_i+1)*SELL_PAGE_SIZE))
	_label(panel,"WholesaleStockSummary" if stock_side else "WholesaleSellSummary",
		"每款一件，可跨页增删。" if stock_side else "每行一件在仓实物，不会卖掉整叠。",Rect2(10,32,315,20),12,QUIET)
	var sc:=ScrollContainer.new()
	sc.name="WholesaleStockRows" if stock_side else "WholesaleOwnRows"
	sc.position=Vector2(8,58)
	sc.size=Vector2(323,222)
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	sc.follow_focus=true
	panel.add_child(sc)
	var column:=VBoxContainer.new()
	column.add_theme_constant_override("separation",4)
	column.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	sc.add_child(column)
	for row in rows:
		if row is Dictionary: _row(column,row,stock_side)
	if rows.is_empty():
		_label(panel,"WholesaleStockEmpty" if stock_side else "WholesaleOwnEmpty",
			"草案这侧暂无物件。" if only_selected else ("本页没有批次。" if stock_side else "本店暂没有已在仓物件。"),
			Rect2(12,70,310,25),14,QUIET)
	var id:="WholesaleStock" if stock_side else "WholesaleSell"
	var word:="供货" if stock_side else "出售"
	_btn(panel,id+"Prev",word+"上一页",Rect2(8,284,103,32),_page.bind(stock_side,-1),only_selected or page_i==0)
	_btn(panel,id+"Next",word+"下一页",Rect2(228,284,103,32),_page.bind(stock_side,1),only_selected or page_i>=page_max-1)
	_label(panel,id+"Page","仅已选 %d"%rows.size() if only_selected else "%d / %d"%[page_i+1,page_max],
		Rect2(119,286,101,26),15,BRASS,HORIZONTAL_ALIGNMENT_CENTER)

func _row_id(stock_side:bool,uid:String) -> String:
	return ("WholesaleBuy_" if stock_side else "WholesaleSell_")+uid.replace(".","_").replace(":","_").replace("/","_").replace("@","_")

func _row(column:Control,row:Dictionary,stock_side:bool) -> void:
	var uid:=str(row.get("uid",""))
	var picked:=uid in (buy if stock_side else sell)
	var title:=str(row.get("label",row.get("def","货物")))
	var ask:=int(row.get("ask" if stock_side else "bid",0))
	var amount:=int(row.get("amount",1))
	var b:=_btn(column,_row_id(stock_side,uid),"",Rect2(0,0,300,40),_toggle.bind(stock_side,uid),not _enabled() or not _can_pick(row) or busy,picked)
	b.custom_minimum_size.y=40
	var mark:="已选" if picked else ("可进货" if stock_side else "可出售")
	if not _can_pick(row):
		mark=({"SOLD":"已售出","HELD":"已预留","PERMIT_REQUIRED":"需许可","RESERVED_ITEM":"另有预留","DISPLAY_LOCKED":"正在陈列","NO_BID":"商贩不收","SAME_VISIT_RETURN":"本次进货不回购"} as Dictionary).get(str(row.get("reason","")),"目前不可选")
	var price_line:="%d C"%ask if ask>0 else "—"
	var suffix:=" ×%d"%amount if amount>1 else ""
	var dims:="%d×%d 格"%[int(row.get("w",1)),int(row.get("h",1))]
	b.tooltip_text="%s%s　%s　%s\n%s · 物件 %s"%[title,suffix,mark,price_line,dims,uid]
	b.accessibility_name="%s%s；%s；%s；%s"%[title,suffix,mark,price_line,dims]
	_surface(b,Rect2(5,4,32,32),Color("#17242a"),EDGE)
	if draw_icon.is_valid(): draw_icon.call(b,str(row.get("def","")),5.0,4.0,32)
	_label(b,"ItemTitle",title+suffix,Rect2(44,0,182,23),14,PAPER)
	_label(b,"ItemSelection",mark+"  ·  "+dims,Rect2(44,22,179,15),11,MINT if picked else (CORAL if not _can_pick(row) else QUIET))
	_label(b,"ItemPrice",price_line,Rect2(218,0,77,40),14,BRASS,HORIZONTAL_ALIGNMENT_RIGHT)

func _terms(panel:Control) -> void:
	_label(panel,"WholesaleDocketTitle","拟结算单",Rect2(10,7,185,26),18,BRASS)
	var purse:=int(context.get("caps",{}).get("vendor_cash",0))
	_label(panel,"WholesaleVendorCash","商贩可付 %d C"%purse,Rect2(10,34,187,20),12,QUIET)
	var buy_text:="—"
	var sell_text:="—"
	var net_text:="—"
	var net_color:=QUIET
	var placements:=""
	var placement_tip:=""
	if not quote.is_empty():
		buy_text="%d C"%int(quote.purchases)
		sell_text="%d C"%int(quote.sales)
		var n:=int(quote.net_to_player)
		net_text="%s %d C"%["你收款" if n>0 else ("你付款" if n<0 else "无需补款"),absi(n)]
		net_color=MINT if n>=0 else BRASS
		var places:Array=quote.places
		var labels:Array[String]=[]
		var accessible_places:Array[String]=[]
		for p in places:
			var where:="仓%d·%d列%d行"%[int(p.bay)+1,int(p.x)+1,int(p.y)+1]
			labels.append(where)
			accessible_places.append("%s  %s"%[str(p.uid),where])
		for i in range(0,labels.size(),2):
			if not placements.is_empty(): placements+="\n"
			placements+=labels[i]+("   "+labels[i+1] if i+1<labels.size() else "")
		placement_tip="\n".join(accessible_places)
		if places.is_empty(): placements="无来货，不占新格位。"
	_label(panel,"WholesaleGrossBuy","进货总额　"+buy_text,Rect2(10,57,190,24),14,PAPER)
	_label(panel,"WholesaleGrossSell","出售总额　"+sell_text,Rect2(10,82,190,24),14,PAPER)
	_surface(panel,Rect2(9,113,192,1),EDGE,EDGE)
	_label(panel,"WholesaleNet",net_text,Rect2(10,116,190,34),20,net_color)
	_label(panel,"WholesalePlacementTitle","拟入库起始格",Rect2(10,158,186,19),12,MINT)
	var placement:=_label(panel,"WholesalePlacement",placements if not placements.is_empty() else "待通过核价",Rect2(10,178,190,70),11,QUIET)
	placement.tooltip_text=placement_tip
	if not placement_tip.is_empty():
		placement.mouse_filter=Control.MOUSE_FILTER_PASS
		placement.accessibility_name=placement_tip
	_btn(panel,"WholesaleRequote","重新核价",Rect2(9,248,192,28),_re_quote,(buy.is_empty() and sell.is_empty()) or not _enabled() or busy)
	_btn(panel,"WholesaleSettle","确认批发结算",Rect2(9,282,192,34),_commit,quote.is_empty() or not _enabled() or busy,true)

