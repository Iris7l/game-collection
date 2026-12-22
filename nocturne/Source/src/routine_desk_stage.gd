extends Control
## Detached visual component only. The host, not this card, applies or authorizes a command.
signal inspected_witness_requested(ticket:String,shown_rev:int)
signal reconcile_requested(sale_uid:String,witness_ticket:String,shown_rev:int)
signal ordinary_file_requested(ticket:String,shown_rev:int)
signal close_requested

const MAX_ROWS:=8
const INK:=Color("#142a30")
const FLOOR:=Color("#1d3538")
const RIM:=Color("#557271")
const AMBER:=Color("#edc789")
const SOFT:=Color("#e6eadb")
const MUTE:=Color("#b1c0b4")
const TEAL:=Color("#aadeca")
const RUST:=Color("#f5ac9a")
var _view:Dictionary={}
var _w:Dictionary={}
var _font:Font
var _lang:="zh_CN"
var _rev:=-1
var _selection:=""
var _ticket:=""
var _surface:Control
var _wanted_focus:=""
var _rows:Array[Dictionary]=[]
var _names:Dictionary={}
var _file:=false
var _inspect:=false
var _feedback:=""
var _warning:=false

func _ready()->void:
	name="RoutineDeskDraft"
	custom_minimum_size=Vector2(529,243)
	size=custom_minimum_size
	clip_contents=true
	mouse_filter=MOUSE_FILTER_STOP

func _s(zh:String,en:String)->String:return en if _lang=="en" else zh

func present(witness:Dictionary,projection:Dictionary,context:Dictionary={})->void:
	var next_ticket:=str(witness.get("ticket",""))
	var next_rev:=int(context.get("rev",-1))
	if _ticket!=next_ticket or _rev!=next_rev:_selection=""
	_w=witness.duplicate(true)
	_view=projection.duplicate(true)
	_lang="en" if context.get("language","")=="en" else "zh_CN"
	_font=context.get("font") as Font
	if _font==null:_font=ThemeDB.fallback_font
	_rev=next_rev
	_ticket=next_ticket
	_names=context.get("item_labels",{}).duplicate(true)
	_file=bool(context.get("native_file_enabled",false))
	_inspect=bool(context.get("native_inspect_enabled",false))
	_feedback=str(context.get("feedback",""))
	_warning=bool(context.get("denied",false))
	_rows.clear()
	if _actual_proof():
		for item in _view.get("candidates",[]):
			if _rows.size()>=mini(MAX_ROWS,maxi(0,int(_view.get("posted_limit",MAX_ROWS)))):break
			if not item is Dictionary:continue
			var uid:=str(item.get("uid",""))
			if uid.length()!=8 or not uid.begins_with("i") or not uid.substr(1).is_valid_int() or str(item.get("sale_event","")).is_empty() or int(item.get("day",0))<1 or int(item.get("original_paid",0))<=0:continue
			if _rows.any(func(x:Dictionary)->bool:return str(x.uid)==uid):continue
			_rows.append(item)
	if not _rows.any(func(x:Dictionary)->bool:return str(x.uid)==_selection):_selection=""
	_render()

func _live()->bool:
	return _rev>=0 and not _ticket.is_empty() and _w.get("side","")=="service" and _w.get("npc","")=="ruo_qu"

func _actual_proof()->bool:
	# V3 only projects this nonempty exact ticket after its existing actual checked witness.
	return _live() and not _view.is_empty() and str(_view.get("ticket",""))==_ticket

func _actual_ready()->bool:
	return _actual_proof() and bool(_view.get("ready",false)) and not _rows.is_empty()

func choose(uid:String)->void:
	if not _actual_ready() or not _rows.any(func(x:Dictionary)->bool:return str(x.uid)==uid):return
	_selection=uid
	_wanted_focus="RoutineSale_"+uid
	_render()

func commit()->void:
	if not _actual_ready() or _selection.is_empty():return
	if not _rows.any(func(x:Dictionary)->bool:return str(x.uid)==_selection):return
	reconcile_requested.emit(_selection,_ticket,_rev)

func _file_original()->void:
	if _live() and _file:ordinary_file_requested.emit(_ticket,_rev)

func _inspect_original()->void:
	if _live() and _inspect and not _actual_proof():inspected_witness_requested.emit(_ticket,_rev)

func _bg(base:Color,edge:Color,margin:=6)->StyleBoxFlat:
	var s:=StyleBoxFlat.new()
	s.bg_color=base
	s.border_color=edge
	s.set_border_width_all(1)
	s.content_margin_left=margin
	s.content_margin_right=margin
	return s

func _text(where:Control,id:String,body:String,x:int,y:int,w:int,h:int,siz:int,tone:=SOFT,wrap:=false)->Label:
	var l:=Label.new()
	l.name=id
	l.position=Vector2(x,y)
	l.size=Vector2(w,h)
	l.clip_text=true
	l.mouse_filter=MOUSE_FILTER_IGNORE
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	if wrap:l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_override("font",_font)
	l.add_theme_font_size_override("font_size",siz)
	l.add_theme_color_override("font_color",tone)
	l.text=body
	l.size=Vector2(w,h)
	where.add_child(l)
	return l

func _b(where:Control,id:String,caption:String,r:Rect2,call:Callable,blocked:=false,primary:=false)->Button:
	var b:=Button.new()
	b.name=id
	b.position=r.position
	b.size=r.size
	b.text=caption
	b.tooltip_text=caption
	b.accessibility_name=caption
	b.clip_text=true
	b.disabled=blocked
	b.add_theme_font_override("font",_font)
	b.add_theme_font_size_override("font_size",13)
	b.add_theme_color_override("font_color",AMBER if primary else SOFT)
	b.add_theme_color_override("font_disabled_color",MUTE)
	b.add_theme_stylebox_override("normal",_bg(FLOOR,RIM if not primary else AMBER))
	b.add_theme_stylebox_override("hover",_bg(FLOOR,TEAL))
	var focus:=_bg(Color.TRANSPARENT,AMBER)
	focus.set_border_width_all(2)
	b.add_theme_stylebox_override("focus",focus)
	b.add_theme_stylebox_override("disabled",_bg(INK,RIM))
	b.pressed.connect(call)
	where.add_child(b)
	return b

func _label_for(row:Dictionary)->String:
	var def:=str(row.get("def",""))
	return str(_names.get(def,row.get("name",def))) if _lang=="en" else str(row.get("name",def))

func _date(day:int)->String:return _s("第 %d 天","Day %d")%day

func _wording()->String:
	if not _live():return _s("若渠的实际见证未到柜；没有待办。","No live witness is at the counter. Nothing is pending.")
	if not _actual_proof():return _s("先查验当前实际到柜的见证，暂不显示旧售单。","First inspect the witness actually at the counter. Older receipts stay hidden.")
	match str(_view.get("copy_key","")):
		"routine_today":return _s("今天已有一条复核。仍可普通归档。","A review was filed today. You can still file normally.")
		"routine_none":return _s("没有合资格的旧成交单。仍可普通归档。","No eligible earlier sale. You can still file the ordinary receipt.")
		_:
			return _s("最新八张可核对旧成交","Up to 8 recent eligible sale receipts") if not _rows.is_empty() else _s("没有可选择的旧成交单。","No earlier sale can be selected.")

func _ledger(parent:Control)->void:
	var sc:=ScrollContainer.new()
	sc.name="RoutineReceiptList"
	sc.position=Vector2(12,91)
	sc.size=Vector2(504,96)
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	sc.follow_focus=true
	parent.add_child(sc)
	var col:=VBoxContainer.new()
	col.custom_minimum_size.x=492
	col.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation",3)
	sc.add_child(col)
	for row in _rows:
		var uid:=str(row.uid)
		var when:=_date(int(row.day))
		var property:=_label_for(row)
		var paid:=_s("原单已收 %d C","Previously received %d C")%int(row.original_paid)
		var b:=_b(col,"RoutineSale_"+uid,"",Rect2(0,0,492,29),choose.bind(uid),not _actual_ready(),_selection==uid)
		b.custom_minimum_size=Vector2(492,29)
		b.tooltip_text=when+"   ·   "+property+"   ·   "+uid+"   ·   "+paid
		b.accessibility_name=b.tooltip_text
		_text(b,"RoutineSaleDate",when,8,3,82,22,12)
		_text(b,"RoutineSaleSKU",property,95,3,142,22,12)
		_text(b,"RoutineSaleUID",uid,240,3,94,22,12,TEAL)
		_text(b,"RoutineSaleOriginalAmount",paid,334,3,151,22,12,AMBER)

func _render()->void:
	if not is_inside_tree():return
	if is_instance_valid(_surface):_surface.hide();_surface.queue_free()
	_surface=Panel.new()
	_surface.name="RoutineDesktopContent"
	_surface.size=size
	(_surface as Panel).add_theme_stylebox_override("panel",_bg(FLOOR,RIM))
	add_child(_surface)
	_text(_surface,"RoutineDeskHeading",_s("合规旧售单复核","Settled-sale reconciliation"),12,5,395,28,17,AMBER)
	_b(_surface,"RoutineBack",_s("回原柜台","Back to desk"),Rect2(412,7,100,28),func():close_requested.emit())
	_text(_surface,"RoutineDeskWitness",_s("若渠 · ", "Ruo Qu · ")+_ticket,12,34,330,21,12,TEAL)
	var word:=_wording()
	_text(_surface,"RoutineCopyReason",word,12,57,504,34,13,MUTE,true)
	if _actual_proof() and not _rows.is_empty():
		_ledger(_surface)
	else:
		if _actual_proof():
			_text(_surface,"RoutineCheckedWitness",_s("当前见证已实际查验。","The current witness has been inspected."),12,105,492,27,13,TEAL)
		else:
			_b(_surface,"RoutineInspectWitness",_s("查验当前见证","Inspect current witness"),Rect2(12,105,222,33),_inspect_original,not (_live() and _inspect))
		_text(_surface,"RoutineNoPending",_s("无待交货品；普通纸档不受影响。","No goods are pending; ordinary filing is separate."),12,146,492,37,13,MUTE,true)
	_text(_surface,"RoutineNoCharge",_feedback if not _feedback.is_empty() else _s("本次不收费、不发货。","No charge or stock movement today."),12,190,499,18,12,RUST if _warning else TEAL)
	_b(_surface,"RoutineReconcile",_s("核对这张旧售单","Reconcile this receipt"),Rect2(12,211,248,26),commit,not _actual_ready() or _selection.is_empty(),true)
	_b(_surface,"RoutineFileOrdinary",_s("照常归档当前纸档","File the ordinary receipt"),Rect2(270,211,245,26),_file_original,not (_live() and _file))
	if not _wanted_focus.is_empty():
		var b:=_surface.find_child(_wanted_focus,true,false) as Button
		if is_instance_valid(b) and not b.disabled:b.grab_focus.call_deferred()
	_wanted_focus=""

