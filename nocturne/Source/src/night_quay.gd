extends Control
const RentNote=preload("res://src/rent_note.gd")
const WelcomeArt=preload("res://src/lease_welcome.gd")
## Original B-17 close-up after the shutters go down. Public snapshot only.
## Host owns every command, revision check, persistence and ledger update.
const PAPER=preload("res://assets/environments/closed_morning.png")
const ROOM=preload("res://assets/environments/slip17.png")
const GATE=preload("res://assets/environments/tidegate.png")
const MAP=preload("res://assets/environments/closed_transit.png")
const CLOCK=preload("res://assets/environments/closed_clock.png")
const ORDER=preload("res://assets/environments/closed_service.png")
const CASE=preload("res://assets/environments/closed_case.png")
const LAMP=preload("res://assets/environments/closed_lamp.png")
const GOODS=preload("res://assets/items/pier_wares.png")
const FOLIO=preload("res://src/folio_dock.gd")
const CREAM:=Color("#ffe7b8")
const GOLD:=Color("#ffc374")
const MINT:=Color("#9aefd3")
const PEN:=Color("#3c2926")
const INK:=Color("#10192b")
const ACCENT:=Color("#9e382e")
var shop
var v:Dictionary
var life:Dictionary
var locked:=false
var morning:=false
var lines:Array[String]=[]
var sheet:=0
const LINES_PER_SHEET:=7
var face:Font
var hover:=""
var pulled:=0.0
var page:int
var phase:=""
var lease:Dictionary={}
var lease_open:=false
var lease_end_prompt:=false
const NATIVE_MANUAL_RENT_PAY_GUARD:bool=false
var _manual_rent_dispatched:=false
const SERVICE_ROWS:=4
const SERVICE_PREV:=Rect2(727,305,32,21)
const SERVICE_NEXT:=Rect2(797,305,32,21)
const DOCK_TAB:=Rect2(838,305,96,21)
var slip:Dictionary
var service_page:=0
var service_pages:=1
var desk_links:Array[String]=[]
var forms:=false

class PullCord extends Control:
	signal moved(distance:float)
	signal fired
	var beginning:Vector2
	var held:=false
	var amount:=0.0
	func _ready()->void:
		mouse_filter=MOUSE_FILTER_STOP
		mouse_default_cursor_shape=CURSOR_DRAG
		focus_mode=FOCUS_ALL
		focus_exited.connect(cancel)
	func cancel()->void:
		held=false
		amount=0.0
		moved.emit(0.0)
	func _notification(what:int)->void:
		if what==NOTIFICATION_APPLICATION_FOCUS_OUT and held:cancel()
	func _gui_input(e:InputEvent)->void:
		if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:
			accept_event()
			if e.pressed:
				grab_focus()
				beginning=e.position
				held=true
				amount=0.0
			elif held:
				var down:Vector2=e.position-beginning
				var yes:bool=down.y>=31 and absf(down.x)<56 and amount>=31
				cancel()
				if yes:fired.emit()
		elif e is InputEventMouseMotion and held:
			amount=clampf(e.position.y-beginning.y,0.0,39.0)
			if absf(e.position.x-beginning.x)>=56:amount=0
			moved.emit(amount)
			accept_event()
		elif e is InputEventKey and e.pressed and not e.echo:
			if e.keycode==KEY_ESCAPE:
				cancel()
				accept_event()
			elif e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE] and not held:
				accept_event()
				fired.emit()

func _where(key:String,active:bool)->void:
	if active:hover=key
	elif hover==key:hover=""
	queue_redraw()

func _hover(c:Control,key:String)->void:
	c.mouse_entered.connect(_where.bind(key,true))
	c.mouse_exited.connect(_where.bind(key,false))
	c.focus_entered.connect(_where.bind(key,true))
	c.focus_exited.connect(_where.bind(key,false))

func _button(id:String,txt:String,q:Rect2,fn:Callable,off:=false)->Button:
	var b:Button=shop._btn(self,txt,q.position.x,q.position.y,q.size.x,q.size.y,fn,off)
	b.name=id
	b.accessibility_name=txt
	b.mouse_default_cursor_shape=CURSOR_POINTING_HAND if not off else CURSOR_FORBIDDEN
	for mode in ["normal","hover","pressed","focus","disabled","hover_pressed"]:
		b.add_theme_stylebox_override(mode,StyleBoxEmpty.new())
	for mode in ["font_color","font_focus_color","font_pressed_color","font_hover_color","font_disabled_color","font_hover_pressed_color"]:
		b.add_theme_color_override(mode,Color.TRANSPARENT)
	if not off:_hover(b,id)
	return b

func _go(place:String)->void:
	# Only original ShiftFold binds the empty place in this scene. Keep its
	# original navigation and never route ShiftOpen, payment or report input here.
	var live_shop:Control=shop
	var returning:Dictionary={}
	if place.is_empty() and morning and not locked and is_instance_valid(live_shop) and get_parent()==live_shop.screen and not live_shop.menu_visible:
		var fold:=get_node_or_null("ShiftFold") as Button
		if is_instance_valid(fold) and fold.is_visible_in_tree() and not fold.disabled:
			var fresh:Dictionary=live_shop.core.view()
			var heard:=WelcomeArt.day2_care_authority(fresh)
			if not heard.is_empty() and heard==WelcomeArt.day2_care_authority(v) and not WelcomeArt.day2_care_line(fresh,live_shop._launch_english()).is_empty():returning=heard
	if home_local and place!="walk":
		if place.is_empty() and morning and _home_live():live_shop._desk_night_fold(self,returning)
		return
	live_shop._desk_first_morning_fold=returning
	if place=="exp":live_shop.exp_tab="choose"
	live_shop.detail_mode=place
	live_shop._render()
	live_shop._desk_first_morning_fold={}

func _pull(n:float)->void:
	pulled=n
	queue_redraw()

func _service_row(index:int)->Rect2:
	return Rect2(727,124+index*37,207,36)

func _relayout(section:String,offset:int=0)->void:
	if section=="forms":
		slip["forms"]=not forms
	elif section=="page":
		slip["page"]=clampi(service_page+offset,0,service_pages-1)
	shop._render()

func _dock_links()->Array[String]:
	var out:Array[String]=[]
	if shop._staple_access(v):out.append("_staple_link")
	if shop._bottle_available(v):out.append("_bottle_link")
	if not locked and shop._registry_available(v):out.append("_registry_link")
	if shop._care_available(v):out.append("_care_link")
	if not locked and shop._equipment_has_orders(v) and shop._equipment_allowed(v):out.append("_equipment_order_button")
	return out

func _dock_tab_text()->String:
	if forms:
		if morning:return "晨报摘要"
		return "服务账纸"
	return "办理事项"

func _lease_owns_right()->bool:
	return locked and not lease.is_empty() and lease_open

func _dock_controls()->void:
	if _lease_owns_right():return
	if not desk_links.is_empty():
		_button("NightDeskForms",_dock_tab_text(),DOCK_TAB,_relayout.bind("forms"))
	if forms:
		for i in range(desk_links.size()):
			shop.call(desk_links[i],self,728,124+i*29,201,26,"night_hub")
		return
	if morning:return
	if not locked:
		for i in range(SERVICE_ROWS):
			var index:=service_page*SERVICE_ROWS+i
			if index>=life.services.size():break
			var row:Dictionary=life.services[index]
			var caption:=(("取消 " if row.get("enabled",false) else "选约 ")+str(row.name)+" · "+str(row.fee)+" C")
			var b:=_button("Service_"+str(row.id),caption,_service_row(i),shop._run.bind("life_service",{"service":row.id,"enabled":not bool(row.enabled)}))
			b.tooltip_text=caption
	if service_pages>1:
		_button("NightServicePrev","上一页服务",SERVICE_PREV,_relayout.bind("page",-1),service_page<=0)
		_button("NightServiceNext","下一页服务",SERVICE_NEXT,_relayout.bind("page",1),service_page>=service_pages-1)


# Neither a second settlement receiver nor an afterhours room. This instance
# only adapts the existing controls to the close that actually left this desk.
var home_local:bool=false
var _home_basis:Dictionary={}
const HOME_MORE:=Rect2(731,73,198,34)
const HOME_MENU:=Rect2(731,117,198,32)
const HOME_FOLD:=Rect2(35,299,203,33)
const HOME_PREV:=Rect2(328,298,72,34)
const HOME_NEXT:=Rect2(409,298,72,34)

static func home_basis(view:Dictionary)->Dictionary:
	if view.get("strict_day")!=true or view.get("phase")!="settled" or view.get("visit",null)!={} or view.get("visits_left",-1)!=0:return {}
	for key:String in ["seed","day","rev"]:
		if not view.get(key) is int:return {}
	var life:Dictionary=view.get("exp",{}).get("life",{})
	var phase_id:String=str(life.get("phase",""))
	if life.get("day")!=view.day or phase_id not in ["closed_prep","ready_dawn","prep"]:return {}
	if view.get("exp",{}).get("visits",{}).get("active",null)!={}:return {}
	if life.get("location","")!="" or life.get("outing",{}).get("stage","")!="" or not life.get("routes") is Array or not life.routes.is_empty():return {}
	if not life.get("service_total") is int or life.service_total!=0 or not life.get("services") is Array:return {}
	for service:Variant in life.services:
		if not service is Dictionary or service.get("enabled")!=false or not service.get("enabled") is bool:return {}
	var bill:Dictionary={}
	if view.has("lease_choice"):
		bill=_manual_rent_stamp(view)
		if bill.is_empty() or phase_id!="ready_dawn":return {}
	elif phase_id=="ready_dawn":
		var settlement:Dictionary=view.get("settlement",{})
		if settlement.get("pending",false)!=true or settlement.get("due",-1)!=0 or settlement.get("charged",-1)!=0:return {}
	if phase_id=="prep":
		var report:Dictionary=life.get("report",{})
		if report.get("day")!=view.day-1 or report.get("plan_id","")!="d%05d.sleep"%(view.day-1) or report.get("ended",true)!=false:return {}
	return {"seed":view.seed,"day":view.day,"rev":view.rev,"phase":phase_id,"rent":bill}

func _home_live()->bool:
	if not home_local or _home_basis.is_empty() or not is_instance_valid(shop) or not shop._desk_night_owns(self):return false
	return home_basis(shop.core.view())==_home_basis

func home_allows(action:String,args:Dictionary)->bool:
	if not _home_live():return false
	if action=="life_sleep":return not morning and not locked and phase=="closed_prep" and args.is_empty()
	if action=="life_dawn":return locked and not morning and lease.is_empty() and args.is_empty()
	if action!="lease_resolve" or not locked or morning or not lease_open or lease.is_empty():return false
	var choice:String=str(args.get("choice",""))
	if choice not in ["pay","explicit_defer"]:return false
	if args!={"choice":choice,"rev":int(v.rev),"plan_id":str(lease.plan_id),"due_day":int(lease.due_day),"due":int(lease.due)}:return false
	if choice=="pay":return _manual_rent_dispatched and _home_basis.rent.bill.can_pay==true
	return not bool(lease.defer_ends) or lease_end_prompt

func _home_dispatch(action:String)->void:
	if _home_live():shop._run(action,{}, {},null,null,null,{},self)

func _home_mount()->void:
	name="DeskHomeNight"
	mouse_filter=MOUSE_FILTER_STOP
	z_index=25
	var more:=_lease_ui("夜班安排","Night shift")
	_lease_button(self,"DeskHomeOriginalNight",more,731,73,198,34,_home_leave.bind(false))
	_lease_button(self,"DeskHomeMenu",_lease_ui("菜单","Menu"),731,117,198,32,_home_leave.bind(true))
	if not str(shop.toast).is_empty():
		var feedback:Label=shop._launch_copy(self,str(shop.toast),718,265,210,65,12,CREAM)
		feedback.name="DeskHomeNightFeedback"
	if morning:
		_report()
		_button("ShiftFold",_lease_ui("收起晨报","Fold report"),HOME_FOLD,_go.bind(""))
		if lines.size()>LINES_PER_SHEET:
			_button("NewsPrev",_lease_ui("前页","Prev"),HOME_PREV,_turn.bind(-1))
			_button("NewsNext",_lease_ui("后页","Next"),HOME_NEXT,_turn.bind(1))
		var fold:=get_node_or_null("ShiftFold") as Button
		if is_instance_valid(fold):fold.grab_focus.call_deferred()
	elif not locked:
		_lease_button(self,"GoOut","背包出门",731,161,198,32,_go.bind("walk"))
		_mount_original_cord(_home_dispatch.bind("life_sleep"))
	elif lease.is_empty():
		_button("CleanLampDawnNative",shop._ui("morning.dawn","进入晨报"),Rect2(741,344,192,168),_home_dispatch.bind("life_dawn"))
	else:
		_lease_paper()

func _home_leave(menu:bool)->void:
	if _home_live():shop._desk_night_leave(self,menu)

func _home_draw()->void:
	draw_rect(Rect2(Vector2.ZERO,size),Color("#090f1972"))
	var frame:=Rect2(28,58,464,279)
	draw_rect(frame,Color("#152429"))
	draw_rect(frame,Color("#a68c5f"),false,1.0)
	_words(_lease_ui("第 %d 日 · 本柜"%v.day,"Day %d · This desk"%v.day),42,93,418,17,GOLD,HORIZONTAL_ALIGNMENT_LEFT)
	if morning:
		for j:int in range(LINES_PER_SHEET):
			var idx:int=sheet*LINES_PER_SHEET+j
			if idx<lines.size():_words(lines[idx],43,125+j*23,422,15,CREAM,HORIZONTAL_ALIGNMENT_LEFT)
		_dock_key(HOME_FOLD,_lease_ui("收起晨报，回原柜","Fold report · same desk"),"ShiftFold")
		if lines.size()>LINES_PER_SHEET:
			_dock_key(HOME_PREV,_lease_ui("前页","Prev"),"NewsPrev")
			_dock_key(HOME_NEXT,_lease_ui("后页","Next"),"NewsNext")
		return
	if locked and not lease.is_empty():
		_lease_actor_at(Vector2(-95,10))
		_words(_lease_ui("原租联等候本期决定。","The original rent slip awaits your choice."),42,235,420,15,CREAM,HORIZONTAL_ALIGNMENT_LEFT)
		_words(_lease_ui("只看租联不会扣款。","Reading the slip does not charge."),42,263,420,15,MINT,HORIZONTAL_ALIGNMENT_LEFT)
	elif locked:
		_words(_lease_ui("已锁夜单，晨报待取。","Night locked. Morning report ready."),42,141,420,15,CREAM,HORIZONTAL_ALIGNMENT_LEFT)
	else:
		_words(_lease_ui("已打烊。今夜未选额外服务。","Shop closed. No optional services selected."),42,141,420,15,CREAM,HORIZONTAL_ALIGNMENT_LEFT)
		_words(_lease_ui("下拉原灯绳，松手确认过夜。","Pull and release the original cord to lock night."),42,169,420,15,MINT,HORIZONTAL_ALIGNMENT_LEFT)
	if lease.is_empty():
		draw_texture_rect(panorama.get_texture(),Rect2(266,188,196,136),false)
		_lamp()


var panorama:=preload("res://src/quayside.gd").new()
var resident:=preload("res://src/cutout.gd").new()
func setup(host:Control,view:Dictionary,projection_state:Dictionary={},in_place_home:=false) -> void:
	if panorama.get_parent()==null:
		add_child(panorama)
		panorama.build(int(view.day)%12)
	if resident.get_parent()==null:
		add_child(resident)
		resident.portrait("lease_owner")
	shop=host
	v=view
	life=v.exp.life
	face=shop.font if shop.font else ThemeDB.fallback_font
	phase=life.phase
	locked=phase=="ready_dawn"
	lease=v.get("lease_choice",{}) if locked else {}
	morning=phase=="prep"
	name="B17Afterhours"
	page=clampi(shop.bay_page,0,int(v.bays)-1)
	size=Vector2(960,540)
	mouse_filter=MOUSE_FILTER_IGNORE
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	slip=projection_state
	var context:="%d:%d:%s"%[int(v.seed),int(v.day),phase]
	if slip.get("context","")!=context:
		slip.clear()
		slip["context"]=context
	desk_links=_dock_links()
	forms=bool(slip.get("forms",false)) and not desk_links.is_empty()
	service_pages=maxi(1,ceili(float(life.services.size())/SERVICE_ROWS))
	service_page=clampi(int(slip.get("page",0)),0,service_pages-1)
	home_local=in_place_home
	if home_local:
		_home_basis=home_basis(view)
		if not _home_basis.is_empty():_home_mount()
		queue_redraw()
		return
	if morning:
		_report()
		_button("ShiftOpen",shop._ui("morning.open","打开店门"),Rect2(741,344,192,168),shop._run.bind("life_open",{}))
		_button("ShiftWorkshop","准备材料",Rect2(523,219,183,109),_go.bind("exp"))
		_button("ShiftStock",shop._ui("morning.stock","整理与陈列"),Rect2(288,346,386,163),_go.bind("stock"))
		_button("ShiftFold","收起晨报",Rect2(36,366,245,73),_go.bind(""))
		if lines.size()>LINES_PER_SHEET:
			_button("NewsPrev","前页",Rect2(43,281,143,33),_turn.bind(-1))
			_button("NewsNext","后页",Rect2(349,281,143,33),_turn.bind(1))
	elif not locked:
		_button("ShiftTransit","夜间外出",Rect2(29,57,228,171),_go.bind("walk"),not shop.walk_script)
		_button("ShiftWorkshop","安排生产",Rect2(338,229,271,103),_go.bind("exp"))
		_button("ShiftStock","整理仓格",Rect2(288,346,386,163),_go.bind("stock"))
		_mount_original_cord(shop._run.bind("life_sleep",{}))
	else:
		if lease.is_empty():
			_button("CleanLampDawnNative",shop._ui("morning.dawn","进入晨报"),Rect2(741,344,192,168),shop._run.bind("life_dawn",{}))
		else:
			_lease_paper()
			# Lease owns the console while unfolded; the local forms selection
			# is retained for its return, but is not drawn or clickable now.
			if _lease_owns_right():forms=false
	_button("ShiftLedger",shop._ui("morning.ledger","账页"),Rect2(863,86,65,35),_go.bind("ledger"))
	_dock_controls()
	queue_redraw()

func _mount_original_cord(receiver:Callable)->void:
	var cord:=PullCord.new()
	cord.name="ShiftCord"
	cord.position=Vector2(749,397)
	cord.size=Vector2(181,116)
	cord.accessibility_name="下拉灯绳确认过夜；键盘选中后按回车确认"
	cord.tooltip_text="向下拉动灯绳，再松手确认过夜"
	add_child(cord)
	cord.moved.connect(_pull)
	cord.fired.connect(receiver)
	_hover(cord,"cord")

func _lease_ui(zh:String,en:String)->String:
	return en if shop._launch_english() else zh

func _lease_mode(which:String)->void:
	if home_local and not _home_live():return
	var local:Dictionary=shop._lease_resolution_sheet
	local["open"]=which!="closed"
	local["risk"]=which=="risk"
	if home_local:
		shop._desk_night_install(get_parent(),shop.core.view())
	else:shop._render()

func _lease_submit(choice:String)->void:
	if lease.is_empty() or (home_local and not _home_live()):return
	if choice=="explicit_defer" and bool(lease.defer_ends) and not lease_end_prompt:
		_lease_mode("risk")
		return
	var args:Dictionary={"choice":choice,"rev":int(v.rev),"plan_id":str(lease.plan_id),"due_day":int(lease.due_day),"due":int(lease.due)}
	if home_local:shop._run("lease_resolve",args,{},null,null,null,{},self)
	else:shop._run("lease_resolve",args)

static func _manual_rent_stamp(view:Dictionary)->Dictionary:
	# Only existing Core public authority; never a private rent or payments model.
	if view.get("strict_day")!=true or not view.get("strict_day") is bool or view.get("phase")!="settled":return {}
	var expansion:Variant=view.get("exp")
	if not expansion is Dictionary:return {}
	var night:Variant=expansion.get("life")
	if not night is Dictionary or night.get("phase")!="ready_dawn":return {}
	var bill:Variant=view.get("lease_choice")
	var settled:Variant=view.get("settlement")
	if not bill is Dictionary or not settled is Dictionary:return {}
	for k:String in ["seed","rev","day","last_closed","cash"]:
		if not view.get(k) is int:return {}
	for k:String in ["day","due_day","due","cash","short","grace_remaining"]:
		if not bill.get(k) is int:return {}
	if not bill.get("plan_id") is String or bill.plan_id.is_empty():return {}
	if not bill.get("can_pay") is bool or not bill.get("defer_ends") is bool:return {}
	if not settled.get("pending") is bool or settled.pending!=true or not settled.get("due") is int or not settled.get("charged") is int:return {}
	if view.rev<1 or view.day<1 or view.last_closed!=view.day or view.day!=bill.day or bill.due_day<1 or bill.due_day>bill.day:return {}
	if bill.due<1 or settled.due!=bill.due or settled.charged!=0 or bill.cash<0 or bill.cash!=view.cash or bill.grace_remaining<0:return {}
	if bill.short!=maxi(0,bill.due-bill.cash) or bill.can_pay!=(bill.short==0) or bill.defer_ends!=(bill.grace_remaining==0):return {}
	return {"seed":view.seed,"rev":view.rev,"bill":bill.duplicate(true)}

func _manual_rent_pay(card:Control,shown:Dictionary)->void:
	# This is the existing native button callback, not any new input recognizer.
	if not (NATIVE_MANUAL_RENT_PAY_GUARD or home_local) or _manual_rent_dispatched or morning or not locked or not lease_open or lease_end_prompt:return
	if not is_instance_valid(shop) or shop.menu_visible or shop.detail_mode not in ["","night_hub"]:return
	if not is_instance_valid(shop.screen) or not is_visible_in_tree() or is_queued_for_deletion():return
	if home_local:
		if not _home_live():return
	elif get_parent()!=shop.screen:return
	if not is_instance_valid(card) or card.get_parent()!=self or not card.is_visible_in_tree() or card.is_queued_for_deletion() or card.name!="LeaseCurrentSlip":return
	var pay:=card.get_node_or_null("LeasePay") as Button
	if pay==null or pay.disabled or not pay.is_visible_in_tree() or pay.is_queued_for_deletion():return
	var local:Dictionary=shop._lease_resolution_sheet
	if local.get("open")!=true or not local.get("open") is bool or local.get("risk",false)!=false:return
	if local.get("key","")!="%d:%s:%d:%d"%[int(v.seed),str(lease.plan_id),int(lease.due_day),int(lease.due)]:return
	var current:Dictionary=_manual_rent_stamp(shop.core.view())
	if shown.is_empty() or current.is_empty() or shown!=_manual_rent_stamp(v) or current!=shown or current.bill.can_pay!=true:return
	_manual_rent_dispatched=true
	_lease_submit("pay")

func _manual_rent_help()->PackedStringArray:
	if not lease_open:return PackedStringArray()
	var stamp:=_manual_rent_stamp(v)
	if stamp.is_empty():return PackedStringArray([_lease_ui("租联已失效，不会扣款。","This slip is no longer current.")])
	var bill:Dictionary=stamp.bill
	if bill.can_pay:
		return PackedStringArray([_lease_ui("核对金额，按实付才扣款。","Check the amount; only Pay charges.")])
	if bill.defer_ends:
		return PackedStringArray([_lease_ui("本期没有宽限。","No extension remains."),_lease_ui("今天不能再开门赚租金。","You can’t reopen to earn tonight.")])
	return PackedStringArray([_lease_ui("可选暂缓，下一班照常开门。","If you defer, open next shift as usual."),_lease_ui("营业赚取后，下次打烊再缴。","Earn next shift; pay after close.")])

func _lease_button(p:Control,id:String,label:String,x:int,y:int,w:int,h:int,fn:Callable,accent:bool=false,off:bool=false)->void:
	var b:Button=shop._btn(p,label,x,y,w,h,fn,off,accent)
	b.name=id
	b.accessibility_name=label

func _lease_paper()->void:
	var local:Dictionary=shop._lease_resolution_sheet
	var key:="%d:%s:%d:%d"%[int(v.seed),str(lease.plan_id),int(lease.due_day),int(lease.due)]
	if local.get("key","")!=key:
		local.clear()
		local["key"]=key
	lease_open=bool(local.get("open",false))
	lease_end_prompt=bool(lease.defer_ends) and bool(local.get("risk",false))
	if not lease_open:
		_lease_button(self,"LeaseRead",_lease_ui("查看当期租联","Read current rent slip"),741,445,192,48,_lease_mode.bind("open"),true)
		return
	var card:Control=shop._box(self,713,344,226,175,Color("#172630"),Color("#aa8b5e"))
	card.name="LeaseCurrentSlip"
	card.mouse_filter=Control.MOUSE_FILTER_STOP
	shop._label(card,_lease_ui("房东 · 当前租联","Landlord · Current rent"),10,7,151,21,13,GOLD)
	_lease_button(card,"LeaseClose",_lease_ui("合上","Close"),162,6,54,24,_lease_mode.bind("closed"))
	var term:String=_lease_ui("第 %d 日到期 · 应付 %d C","Due day %d · %d C")%[int(lease.due_day),int(lease.due)]
	var line:Label=shop._label(card,term,10,32,204,19,14,CREAM)
	line.name="LeaseExactTerms"
	var facts:String=(_lease_ui("实际余额 %d C","Actual balance %d C")%int(lease.cash)) if bool(lease.can_pay) else (_lease_ui("余额 %d C · 差 %d C","Balance %d C · short %d C")%[int(lease.cash),int(lease.short)])
	shop._label(card,facts,10,52,204,19,12,MINT if bool(lease.can_pay) else Color("#f6aa8d")).name="LeaseExactWallet"
	if lease_end_prompt:
		shop._label(card,_lease_ui("本期不能再缓，确认即失去店铺。","No extension. Confirm to lose the shop."),10,74,203,36,12,Color("#f6aa8d"),true)
		_lease_button(card,"LeaseDeferFinal",_lease_ui("确认不付，交回铺子","Confirm no pay; lose shop"),10,117,205,39,_lease_submit.bind("explicit_defer"),true)
	else:
		if NATIVE_MANUAL_RENT_PAY_GUARD or home_local:
			var stamp:=_manual_rent_stamp(v)
			var enabled:bool=not stamp.is_empty() and stamp.bill.can_pay
			var label:String=_lease_ui("实付 %d C，进入晨报","Pay %d C and open report")%int(lease.due)
			if stamp.is_empty():label=_lease_ui("租联已失效","Rent slip not current")
			elif not enabled:label=_lease_ui("余额不足 · 不扣款","Funds short · no charge")
			_lease_button(card,"LeasePay",label,10,75,205,36,_manual_rent_pay.bind(card,stamp),true,not enabled)
		else:
			_lease_button(card,"LeasePay",_lease_ui("实付 %d C，进入晨报","Pay %d C and open report")%int(lease.due),10,75,205,36,_lease_submit.bind("pay"),true)
		var defer_label:String=_lease_ui("留欠并看晨报","Leave unpaid; view report")
		if bool(lease.defer_ends):defer_label=_lease_ui("不付的后果…","Not paying: consequences…")
		_lease_button(card,"LeaseDefer",defer_label,10,117,205,36,_lease_submit.bind("explicit_defer"))

func _lease_actor()->void:
	_lease_actor_at(Vector2.ZERO)

func _lease_actor_at(offset:Vector2)->void:
	var hatch:=Rect2(Vector2(414,45)+offset,Vector2(149,131))
	draw_rect(hatch,Color("#101b28"))
	draw_rect(hatch.grow(-3),Color("#202d36"))
	draw_rect(hatch,Color("#a88a63"),false,2.0)
	# A look toward the desk, not a new arrival animation or a new roster entry.
	resident.glance=0.0 if lease_open else -.32
	var portrait:Texture2D=resident.get_texture()
	draw_texture_rect(portrait,Rect2(Vector2(434,49)+offset,Vector2(111,129)),false)
	draw_rect(Rect2(Vector2(398,169)+offset,Vector2(181,22)),INK)
	_words(_lease_ui("房东 · 到期核对","Landlord · Rent due"),398+int(offset.x),184+int(offset.y),181,14,GOLD)

func _rent_receipt(report:Dictionary)->void:
	var actual:int=int(report.get("rent",0))
	if actual<=0 or str(report.get("plan_id","")).is_empty():return
	var when:int=int(report.get("day",0))
	var signed:=WelcomeArt.paid_copy(v,report,shop._launch_english())
	var caption:String=str(signed.get("caption",_lease_ui("第 %d 日 · 已缴 %d C","Day %d · Rent paid %d C")%[when,actual]))
	_words(caption,738,298,185,14,ACCENT)

func _words(s:String,x:int,y:int,w:int,sz:int,col:Color,alignment:=HORIZONTAL_ALIGNMENT_CENTER)->void:
	draw_string(face,Vector2(x,y),s,alignment,w,sz,col)

func _light(at:Vector2,r:int,col:Color)->void:
	for n in range(6):
		draw_circle(at,r*(1.0-n*.135),Color(col,.031+.007*n))

func _storage()->void:
	# Preview real current bay; no second inventory. Re-arranging opens stock.
	var tint:=Color.WHITE if hover=="ShiftStock" else Color("#afc0d1")
	for i in v.items:
		if i.get("hidden_in_pile",false) or int(i.bay)!=page:continue
		var c:=Vector2(304+(float(i.x)+float(i.w)*.5)*44,352+(float(i.y)+float(i.h)*.5)*44)
		var n:=minf(minf(i.w*44.0,i.h*44.0)-5.0,67.0)
		var yaw:=float(i.get("rot",1 if i.get("rotated",false) else 0))*PI*.5
		if i.def in FOLIO.BASIC:
			FOLIO.draw_item(self,c,n*.45,i,yaw)
		else:
			var idx:=int(shop.industry_icons[i.def])+16 if shop.industry_icons.has(i.def) else int(shop.item_indexes.get(i.def,-1))-8
			if idx<0 or idx>=32:continue
			draw_set_transform(c,yaw)
			draw_texture_rect_region(GOODS,Rect2(-n/2,-n/2,n,n),Rect2((idx%8)*80,(idx/8)*80,80,80),tint)
			draw_set_transform(Vector2.ZERO)
	if locked:
		draw_rect(Rect2(302,350,355,164),Color("#10132988"))
		return
	if hover=="ShiftStock":draw_rect(Rect2(288,346,386,166),GOLD,false,2)
	var t:=4 if hover=="ShiftStock" else 0
	draw_rect(Rect2(387,468-t,184,38),Color("#120f1e"))
	draw_rect(Rect2(391,470-t,176,31),Color("#845540"))
	draw_rect(Rect2(393,470-t,170,2),GOLD)
	_words("整理与陈列" if morning else "整理仓格",393,491-t,170,16,CREAM)
	for x in [403,554]:draw_circle(Vector2(x,484-t),3,Color("#392734"))

func _clock()->void:
	draw_texture_rect(panorama.get_texture(),Rect2(336,31,280,194),false)
	draw_rect(Rect2(313,91,338,68),Color("#081820c9"))
	var values:=[int(v.day),int(life.get("minutes",0)),int(life.get("strain",0))]
	for i in 3:
		var n:int=values[i]
		_words("%02d"%n,330+i*104,120,87,25 if n<1000 else 18,CREAM if i==0 else MINT)
		_words(["营业日","余时","疲劳"][i],330+i*104,150,87,14,Color("#e8c596"))
	_words("晨报待取" if locked else "关窗后 · 夜班",385,180,184,15,GOLD)

func _dock_title(caption:String)->void:
	draw_texture(ORDER,Vector2(708,53))
	_words("办理事项" if forms else caption,728,109,115,18,PEN)
	draw_rect(Rect2(864,89,62,28),ACCENT if hover!="ShiftLedger" else PEN)
	_words("账页",864,109,62,15,CREAM)

func _dock_key(box:Rect2,label:String,id:String,enabled:bool=true)->void:
	draw_rect(box,PEN if hover==id else (ACCENT if enabled else Color("#716650")))
	_words(label,int(box.position.x),int(box.end.y)-5,int(box.size.x),12,CREAM)

func _dock_footer()->void:
	if _lease_owns_right():return
	if not desk_links.is_empty():_dock_key(DOCK_TAB,_dock_tab_text(),"NightDeskForms")
	if not morning and not forms and service_pages>1:
		_dock_key(SERVICE_PREV,"上页","NightServicePrev",service_page>0)
		_dock_key(SERVICE_NEXT,"下页","NightServiceNext",service_page<service_pages-1)
		_words("%d/%d"%[service_page+1,service_pages],759,320,38,12,PEN)

func _bill()->void:
	_dock_title("夜班服务")
	if not forms:
		for i in range(SERVICE_ROWS):
			var index:=service_page*SERVICE_ROWS+i
			if index>=life.services.size():break
			var row:Dictionary=life.services[index]
			var y:=142+i*37
			if hover=="Service_"+str(row.id):draw_rect(Rect2(730,y-16,198,32),Color("#fff8cf91"))
			_words(str(row.name),769,y+5,115,15,PEN,HORIZONTAL_ALIGNMENT_LEFT)
			_words("%d C"%int(row.fee),880,y+5,46,14,PEN,HORIZONTAL_ALIGNMENT_RIGHT)
			if row.get("enabled",false):
				draw_polyline(PackedVector2Array([Vector2(736,y),Vector2(743,y+5),Vector2(755,y-10)]),ACCENT,4)
	if locked:
		draw_rect(Rect2(733,278,67,23),Color("#94452e"))
		_words("已锁单",734,295,65,14,CREAM)
	_words("合计   %d C"%int(life.get("service_total",0)),792 if locked else 746,297,117,16,ACCENT)
	_dock_footer()

func _lamp()->void:
	var active:=hover in ["cord","CleanLampDawnNative","ShiftOpen"]
	_light(Vector2(853,392),119 if active else 88,Color("#f69a44"))
	draw_texture(LAMP,Vector2(731,327),Color.WHITE if active or not locked else Color("#ccaebb"))
	if not locked and not morning:
		var end:=446+pulled
		draw_line(Vector2(894,391),Vector2(894,end),Color("#281a22"),5)
		for n in range(396,int(end),5):draw_circle(Vector2(894,n),2,GOLD)
		draw_circle(Vector2(894,end),11,INK)
		draw_circle(Vector2(894,end),8,MINT if pulled>=31 else GOLD)
		draw_circle(Vector2(894,end),4,Color("#743d2b"))
		draw_polyline(PackedVector2Array([Vector2(887,end+14),Vector2(894,end+20),Vector2(901,end+14)]),GOLD,2)
	if lease.is_empty():
		_words("打开店门" if morning else ("进入晨报" if locked else ("松手确认" if pulled>=31 else "下拉灯绳过夜")),755,476,121,15,MINT if active else CREAM)

func _line(s:String)->void:
	var buf:=""
	for ch in s:
		if not buf.is_empty() and (ch=="\n" or face.get_string_size(buf+ch,HORIZONTAL_ALIGNMENT_LEFT,-1,15).x>422):
			lines.append(buf)
			buf=""
		if ch!="\n":buf+=ch
	if not buf.is_empty():lines.append(buf)

func _rent_due_today_reminder(report:Dictionary,en:bool)->String:
	# A current-morning line only; reading or folding it does not resolve the lease.
	if not morning or locked or v.get("strict_day",false)!=true or v.get("phase","")!="settled":return ""
	var day:int=int(v.get("day",0))
	if day<2 or int(v.get("due_day",0))!=day or int(v.get("rent_in",-1))!=0 or int(v.get("rent_due",0))<=0:return ""
	if int(v.get("arrears",-1))!=0 or v.get("rent_kind","")=="分期":return ""
	var market:Dictionary=v.get("exp",{}).get("market",{})
	var bookings:Dictionary=v.get("exp",{}).get("visits",{})
	var active:Variant=bookings.get("active")
	var counter_visit:Variant=v.get("visit")
	if market.get("owner",true)!=false or not active is Dictionary or not active.is_empty():return ""
	if not counter_visit is Dictionary or not counter_visit.is_empty() or v.has("lease_choice"):return ""
	var settlement:Dictionary=v.get("settlement",{})
	if settlement.get("pending",true)!=false or int(settlement.get("charged",-1))!=0 or int(settlement.get("due",-1))!=0 or settlement.get("grace",true)!=false:return ""
	if int(life.get("day",0))!=day or report.get("ended",true)!=false or int(report.get("rent",-1))!=0:return ""
	if int(report.get("day",0))!=day-1 or report.get("plan_id","")!="d%05d.sleep"%(day-1):return ""
	return "Landlord: Open as usual. I’ll be by for rent after close." if en else "房东留话：今晚打烊我再来。今天照常开门。"

func _report()->void:
	var report:Dictionary=life.get("report",{})
	var paid_note:=WelcomeArt.paid_copy(v,report,shop._launch_english())
	var before_open:String="第 %d 天开门前，可先调整库存和展示柜。"%int(v.day)
	if paid_note.is_empty():
		var today_note:String=_rent_due_today_reminder(report,shop._launch_english())
		if not today_note.is_empty():before_open=today_note
	_line(before_open)
	if not paid_note.is_empty():
		_line(str(paid_note.get("note","")))
		# Original preceding-rent authority only. No first-payment claim or new choice.
		_line("Rent is settled for this term. The rest is tomorrow’s business." if shop._launch_english() else "这一期结清了。剩下的，是明天的生意。")
	else:
		var reminder:String=RentNote.five_day_note(v,shop._launch_english())
		if not reminder.is_empty():_line(reminder)
		var care_line:=WelcomeArt.day2_care_line(v,shop._launch_english())
		if not care_line.is_empty():_line(care_line)
	for entry in report.get("events",[]):
		if entry is Dictionary:
			_line(str(entry.get("message",entry.get("type","本日记录"))))
	if report.is_empty():_line("新铺第一班，尚无前夜结算。")

func _turn(delta:int)->void:
	sheet=posmod(sheet+delta,ceili(float(lines.size())/LINES_PER_SHEET))
	queue_redraw()

func _paper()->void:
	var pages:=ceili(float(lines.size())/LINES_PER_SHEET)
	var report:Dictionary=life.get("report",{})
	draw_texture(PAPER,Vector2(25,59))
	_words("梯潮晨讯",105,102,96,20,PEN)
	_words("第 %d 天"%int(v.day),204,100,122,15,PEN)
	_words("B–17  /  晨报与开门",333,100,148,14,ACCENT)
	for j in LINES_PER_SHEET:
		var idx:=sheet*LINES_PER_SHEET+j
		if idx<lines.size():_words(lines[idx],53,140+j*21,429,15,PEN,HORIZONTAL_ALIGNMENT_LEFT)
	_words("%d / %d"%[sheet+1,pages],192,302,141,16,PEN)
	if pages>1:
		_words("上页",46,302,137,15,MINT if hover=="NewsPrev" else CREAM)
		_words("下页",352,302,137,15,MINT if hover=="NewsNext" else CREAM)
	else:
		for x in [44,350]:
			draw_rect(Rect2(x,282,142,31),Color("#ead2a5"))
			draw_line(Vector2(x+8,299),Vector2(x+133,299),Color("#a17653"))
	_dock_title("前夜结算")
	if not forms:
		var amounts:=[report.get("cash_after",v.cash),report.get("fees",0),report.get("rent",0),report.get("routes",[]).size()]
		for k in range(4):
			var y:=142+k*37
			_words("%02d"%(k+1),735,y+5,18,12,PEN)
			_words(["余额","服务费","已缴租金","夜行次数"][k],770,y+5,72,15,PEN,HORIZONTAL_ALIGNMENT_LEFT)
			_words(str(amounts[k])+(" C" if k<3 else ""),840,y+5,83,14,PEN,HORIZONTAL_ALIGNMENT_RIGHT)
	_dock_footer()
	var rent:=RentNote.facts(v)
	if int(report.get("rent",0))>0 and not str(report.get("plan_id","")).is_empty():
		_rent_receipt(report)
	else:
		_words("宽限 · 欠租 %d C"%rent.due if rent.grace else "可核对账页",738,297,180,15,ACCENT)
	draw_texture_rect(CASE,Rect2(521,226 if hover=="ShiftWorkshop" else 232,181,86),false)
	draw_rect(Rect2(550,287,119,28),INK)
	_words("准备材料",550,307,119,15,MINT if hover=="ShiftWorkshop" else CREAM)
	draw_rect(Rect2(38,366,243,72),Color("#091922"))
	_words("打开店门前想再整理一下？",40,392,234,14,CREAM)
	_words("收起晨报，回到柜台",40,419,234,16,GOLD if hover=="ShiftFold" else MINT)
	_storage()
	_lamp()

func _draw()->void:
	if life.is_empty():return
	if home_local:
		if not _home_basis.is_empty():_home_draw()
		return
	var clip:=Rect2(0,45,960,470)
	draw_texture_rect_region(ROOM,clip,clip,Color("#e7d0b2") if morning else (Color("#6e779f") if not locked else Color("#929cbb")))
	draw_texture_rect_region(GATE,Rect2(294,45,376,174),Rect2(0,11,376,174),Color("#575778"))
	_light(Vector2(443,237),148,Color("#ae6b52"))
	_light(Vector2(136,113),123,Color("#35d0c3"))
	if morning:
		_paper()
		return
	if lease.is_empty():_clock()
	else:_lease_actor()
	var tag:=RentNote.shortline(v)
	if tag!="":
		draw_rect(Rect2(306,187,351,25),INK)
		_words(tag,308,205,347,14,GOLD if RentNote.facts(v).short>0 else MINT)
	draw_texture(MAP,Vector2(28,49 if hover=="ShiftTransit" else 56),Color("#607080") if locked else Color.WHITE)
	if not locked:
		var y:=196 if hover=="ShiftTransit" else 203
		_words("夜间外出",78,y,127,15,MINT if hover=="ShiftTransit" else CREAM)
		var outer:=GOLD if hover=="ShiftTransit" else MINT
		draw_circle(Vector2(129,y-63),10,outer,false,2)
	else:_words("已停航",78,203,127,15,CREAM)
	draw_texture(CASE,Vector2(339,213 if hover=="ShiftWorkshop" else 219),Color("#617080") if locked else Color.WHITE)
	_words("已封箱" if locked else "安排生产",401,305 if hover=="ShiftWorkshop" else 311,131,15,MINT if hover=="ShiftWorkshop" else CREAM)
	draw_rect(Rect2(38,366,243,72),Color("#091922"))
	if locked:
		_words("过夜已确认",41,389,234,16,GOLD)
		if lease.is_empty():
			_words("取晨报看结算和照护",41,416,234,14,MINT)
		else:
			var guidance:PackedStringArray=_manual_rent_help() if NATIVE_MANUAL_RENT_PAY_GUARD else PackedStringArray()
			if guidance.is_empty():
				_words(WelcomeArt.due_voice(lease,lease_open,shop._launch_english()),41,416,234,12,MINT)
			else:
				_words(guidance[0],41,410,234,12,MINT)
				if guidance.size()==2:_words(guidance[1],41,427,234,12,MINT)
	else:
		_words("关窗了，夜班还没结束。",41,387,234,15,GOLD)
		_words("勾选右侧服务，或点地图外出。",41,407,234,14,MINT)
		_words("下拉灯绳才会确认过夜。",41,428,234,14,CREAM)
	_storage()
	_bill()
	_lamp()
