extends Control
const RentNote=preload("res://src/rent_note.gd")
const OwnerMarket=preload("res://src/counter_owner_market.gd")
var owner_market:=OwnerMarket.new()
var owner_market_press:Dictionary={}
const StockFilter=preload("res://src/counter_stock_filter.gd")
var stock_filter:=StockFilter.new()
const STORE_WORKTOP=preload("res://assets/environments/store_skin/worktop.png")
const STORE_SHOWCASE=preload("res://assets/environments/store_skin/left_showcase.png")
const STORE_DAY_DRAWER=preload("res://assets/environments/store_skin/day_drawer.png")
const PortableRelocate=preload("res://src/counter_portable_relocate.gd")
var portable_relocate:=PortableRelocate.new()
const PortableView=preload("res://src/portable_case_view.tscn")
const PORTABLE_AT:=Vector2(34,218)
var portable_view
var portable_press:Dictionary={}
var portable_open_release:=false
## All counter gestures live here. The only authority for funds and item titles
## is Core. Rendering, pointer movement, cancellation and staging never write it.
const Folio=preload("res://src/folio_dock.gd")
const TapeLens=preload("res://src/counter_tape_lens.gd")
const BasicFolio=preload("res://src/counter_basic_folio.gd")
const CommissionView=preload("res://src/counter_commission_view.gd")
const Permit=preload("res://src/shop_permit.gd")
const CIVIC_OFFICER=preload("res://assets/dossier_r/civic_duty_reviewer.svg")
const ARCHIVE_CLERK=preload("res://assets/dossier_r/attendant_rest.svg")
const CourierDesk=preload("res://src/counter_courier_desk.gd")
const CourierRules=preload("res://src/counter_courier.gd")
var courier_board
var _courier_view:Dictionary={}
const VisitorLines=preload("res://src/visitor_lines.gd")
const FrontD8Busts=preload("res://src/front_d8_busts.gd")
const Inlet=preload("res://src/inlet.gd")
var inlet:=Inlet.new()
var rig=preload("res://src/rig_view.gd").new()
var amber_station=preload("res://src/amber_station_ui.gd").new()
var night_rig:=false
var gesture:=preload("res://src/handover.gd").new()
var pending_visit:=""
var ferry_portrait_visit:=""
const BUNK_PAPER_TAB:=Rect2(758,246,176,32)
var bunk_paper_press:Dictionary={}
# Local paper and gesture only. Not a new appointment, ledger row or saved state.
const STANDARD_SLIP_TAB:=Rect2(758,246,176,32)
const STANDARD_SLIP_BAY:=Rect2(751,90,191,188)
const STANDARD_SLIP_FOLD:=Rect2(757,245,86,30)
const STANDARD_SLIP_RETURN:=Rect2(849,245,87,30)
var standard_paper:Dictionary={}
var standard_press:Dictionary={}
var standard_epoch:int=0
var identity_readonly:=false
var witness_readonly:bool=false
var mist_vendor_close_readonly:bool=false
# A local paper on otherwise unused closed shutter space, not an action.
const PREP_LETTER_PAPER:=Rect2(341,155,278,64)
const PREP_LETTER_TAB:=Rect2(400,166,160,30)
const PREP_LETTER_FOLD:=Rect2(520,155,86,26)
var _prep_letter_tab:Button
var _prep_letter_fold:Button
var _prep_letter_doc:Dictionary={}
const DeskFirstMorning=preload("res://src/lease_welcome.gd")
var _desk_day2_shift_fold:Dictionary={}
var _prep_letter_is_open:=false
var _prep_letter_press:Dictionary={}
var _prep_letter_epoch:=0
var _prep_letter_pointer_owned:=false
var _prep_letter_key_owned:=0
var _prep_letter_escape_owned:=false
var _prep_letter_refocus:=false
# No child, hit, or focus exists at rest. Bounds are local to this existing counter.
const WATER_SUPPLY_PAPER:=Rect2(750,128,193,118)
const WATER_SUPPLY_ORDER:=["fold","confirm","legacy"]
const WATER_SUPPLY_BUTTONS:={"fold":Rect2(125,1,60,28),"confirm":Rect2(8,60,177,25),"legacy":Rect2(8,87,177,25)}
var _water_supply_paper:Panel
var _water_supply_quote:Label
var _water_supply_buttons:Dictionary={}
var _water_supply_stamp:Dictionary={}
var _water_supply_press:Dictionary={}
var _water_supply_ups:Dictionary={}
# Ready separator pickup at the front is a review build switch, not a new job.
const COUNTER_SEPARATOR_PICKUP:bool=true
const COUNTER_SEPARATOR_TAB:=Rect2(899,96,53,28)
const COUNTER_SEPARATOR_PAPER:=Rect2(710,31,244,56)
var _counter_collect_tab:Button
var _counter_collect_paper:Panel
var _counter_collect_fold:Button
var _counter_collect_take:Button
var _counter_collect_open_basis:Dictionary={}
var _counter_collect_press:Dictionary={}
var _counter_collect_ups:Dictionary={}
func _process(delta:float)->void:
	if is_instance_valid(shop) and shop._desk_night_live():return
	if is_instance_valid(_water_supply_paper) and not is_instance_valid(_water_supply_focused()):_water_supply_close()
	if identity_readonly:
		if _town_rain_mode not in ["","invalid"] and is_instance_valid(shop) and int(shop.core.state.get("rev",-1))!=int(town_credential_stamp.rev):_town_rain_invalidate()
		return
	_desk_care_sync()
	if _desk_care_live():return
	_prep_letter_sync()
	if COUNTER_SEPARATOR_PICKUP:_counter_collect_sync()
	if _bunk_bottle_active() and not shop._bunk_bottle_current(self):shop._bunk_bottle_close()
	if copy_page and not _copy_slot_open():_copy_close()
	if _compact_active() and not _compact_current():_compact_close()
	if _paid_active() and not _paid_current():_paid_close()
	gesture.advance(self,delta)
	if pending_visit!="" and not gesture.hide_incoming():
		var expected:=pending_visit
		pending_visit=""
		if str(visit.get("id",""))==expected:
			# No added command or delay to the Sim. This is just the new
			# actor's local arrival after the previous hands clear the sill.
			_incoming(.23 if not visitors.is_empty() else .14)
	if is_instance_valid(courier_board):courier_board.visible=_courier_ready()

func _incoming(seconds:float)->void:
	var identity:String=visit.get("id","")
	if desk_tween:desk_tween.kill()
	arriving=true
	_animate(0.0)
	desk_tween=create_tween()
	desk_tween.tween_method(_animate,0.0,1.0,seconds)
	desk_tween.tween_callback(func():
		if identity==str(visit.get("id","")) and pending_visit=="":
			arriving=false
			queue_redraw()
	)

func _exchange_gate()->void:
	var incoming:String=visit.get("id","")
	if incoming=="" or incoming==gesture.owner_id or not gesture.hide_incoming():return
	if desk_tween:desk_tween.kill()
	pressed=""
	pressed_visit=""
	pending_visit=incoming
	arriving=true
	_animate(0.0)

var wet_basis:Dictionary={}
const GRID:=Rect2(304,352,352,176)
const PAD:=Rect2(198,248,135,74)
const MAT:=Rect2(342,235,269,93)
const GLASS:=Rect2(35,68,214,147)
const KNOB:=Vector2(707,281)
const HANDLE:=Rect2(762,292,94,40)
const BELL:=Rect2(865,292,74,40)
const Familiar=preload("res://src/familiar_return.gd")
const FAMILIAR_BUTTON:=Rect2(758,243,176,35)
var familiar_draft:Dictionary={}
var familiar_gesture:Dictionary={}
var familiar_press:Dictionary={}
const INK:=Color("#132127")
const CREAM:=Color("#fbe4b3")
const GOLD:=Color("#ffc973")
const AQUA:=Color("#98e8cf")
const HOT:=Color("#ff9074")
const NAV:={"exp":Rect2(762,145,140,29),"ledger":Rect2(762,177,140,29),"menu":Rect2(762,209,140,29)}
const PERMIT_TAB:=Rect2(42,320,143,32)
const PERMIT_BAY:=Rect2(750,76,193,162)
const PERMIT_ACTION:=Rect2(758,164,176,32)
const PERMIT_BACK:=Rect2(758,199,176,32)
var permit_sheet:=false
# This tab is only for the active same-case ordinary visitor. Jiang's tab
# uses the same ledge only when no such ordinary visitor is present.
const CIVIC_TAB:=Rect2(758,246,176,32)
const CIVIC_WORLD:=Rect2(565,54,86,122)
var civic_sheet:=false
var civic_initialized:=false
var civic_goal_scope:=""
var civic_visual_scope:=""
var civic_pose:=0.0
var civic_tween:Tween
var civic_press:Dictionary={}
const CIVIC_ONLY_CLOSE:=Rect2(758,160,88,32)
const CIVIC_BOOK_COPY:=Rect2(850,160,88,32)
const COPY_TAB:=Rect2(901,92,42,34)
const COPY_CALL:=Rect2(758,160,178,32)
const COPY_CLAIM:=Rect2(758,198,178,32)
const COPY_FOLD:=Rect2(881,81,55,31)
var copy_page:=false
var copy_scope:=0
var copy_press:Dictionary={}
var copy_session:=""
var copy_presented:=""
const STAFF_TAB:=Rect2(42,320,143,32)
const STAFF_BAY:=Rect2(750,76,193,162)
const STAFF_CLASP:=Rect2(758,127,88,27)
const STAFF_ROUTE:=Rect2(850,127,86,27)
const STAFF_ACTION:=Rect2(758,160,178,32)
const STAFF_HIDE:=Rect2(758,199,178,31)
const STAFF_WORLD:=Rect2(565,53,86,123)
var staff_sheet:=false
var staff_check_clasp:=false
var staff_check_route:=false
var staff_context:=""
var shop
var v:Dictionary
var visit:Dictionary
var face:Font
var items:Dictionary={}
var visitors:Array=[]
var staged:Dictionary={}
var held:=""
var angle:=0
var local_cell:=Vector2i.ZERO
var cursor:=Vector2.ZERO
var page:=0
var note:=""
var note_bad:=false
var bid:=0
var fair:=0
var spinning:=false
var spun:=0.0
var last_angle:=0.0
var pressed:=""
var pressed_visit:=""
var prep:=false
var _stage:Control
var folio:Control
var compact_lens
var compact_ticket:Dictionary={}
var compact_seq:=0
var paid_view
var paid_token:=0
var paid_scope:Dictionary={}
var keyboard:=false
var selected_for_folio:=""
var arriving:=false
var desk_tween:Tween
var slide:=1.0

## These are the ordinary commercial appointments that still transact via
## Core's legacy one-item ticket path. Reconcile both public projections.
## This never rewrites the ticket or turns a visitor into a dynamic desk customer.
# This is a read-only gate for the already called original seller, not a booking.
static func _original_vendor_scope(v:Dictionary,person:String,profile:String,allowed_skus:Array)->Dictionary:
	var guest:Dictionary=v.get("visit",{})
	var ticket:String=str(guest.get("ticket",""))
	if v.get("phase","")!="open" or not v.get("strict_day",false) or v.get("exp",{}).get("life",{}).get("phase","")!="open":return {}
	if ticket.is_empty() or guest.get("npc","")!=person or guest.get("side","")!="offers" or str(guest.get("id",""))=="":return {}
	# Core.view redacts the dynamic key but projects its presence as funds_hint.
	for forbidden:String in ["key","funds_hint","cap","registry","second_bottle","commission"]:
		if guest.has(forbidden):return {}
	var visits:Dictionary=v.get("exp",{}).get("visits",{})
	if visits.get("day",-1)!=v.day:return {}
	var active:Dictionary=visits.get("active",{})
	if active.get("ticket","")!=ticket or active.get("npc","")!=person or active.get("profile","")!=profile or active.get("source","")!="vendor":return {}
	if active.get("side","")!="offers" or active.get("vendor","")!="" or active.get("service","")!="" or active.get("proof",true)!=false:return {}
	var first:Variant=active.get("planned_day")
	var last:Variant=active.get("due")
	if not first is int or not last is int or int(first)>int(v.day) or int(last)<int(v.day):return {}
	# Visits.validate requires the one called row's called_day to be its current day.
	var bound:=false
	for called:Dictionary in visits.get("rows",[]):
		if called.get("ticket","")!=ticket:continue
		bound=called.get("state","")=="called" and called.get("profile","")==profile and called.get("source","")=="vendor" and called.get("item","")==active.get("item","")
		break
	if not bound:return {}
	var sku:String=str(guest.get("want",""))
	var lot:Dictionary=guest.get("item",{})
	if sku not in allowed_skus or sku!=active.get("item","") or sku!=lot.get("def","") or not guest.get("extra",[]).is_empty():return {}
	var uid:String=str(lot.get("uid",""))
	if uid.is_empty():return {}
	return {"visit":str(guest.id),"ticket":ticket,"uid":uid,"rev":int(v.rev)}

static func bunk_counter_scope(v:Dictionary)->Dictionary:
	return _original_vendor_scope(v,"hen_shi","bunk_supply",["brass_dial","wire_spool"])

static func seasonal_counter_scope(v:Dictionary)->Dictionary:
	# Preserve the established cargo_case and explicit original-paper path.
	# The other seasonal container uses the native supply-paper scope.
	var scope:=_original_vendor_scope(v,"lai_ru","seasonal_exchange",["cargo_case"])
	if scope.is_empty():return {}
	var original:Dictionary=v.visit.item
	if original.get("w",0)!=2 or original.get("h",0)!=2:return {}
	return scope

static func original_vendor_scope(_v:Dictionary)->Dictionary:
	return {}

# R1: original sealed water sale only. The second salt SKU, protected
# seekers and all specialist permissions remain on their own original path.
static func standard_bottle_offer(v:Dictionary)->Dictionary:
	var scope:=_original_vendor_scope(v,"xie_run","salt_supplies",["bottled_water"])
	if scope.is_empty():return {}
	var lot:Dictionary=v.visit.item
	var uid:String=scope.uid
	if lot.get("w",0)!=1 or lot.get("h",0)!=2 or lot.get("x",0)!=-1 or lot.get("y",0)!=-1:return {}
	for key:String in ["amber_ticket","wf2_custody","pile"]:
		if lot.has(key):return {}
	if v.visit.has("amber_offer") or int(v.visit.get("quote",0))<=0:return {}
	var dry:Dictionary=v.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return {}
	for row:Dictionary in v.get("items",[]):
		if row.get("uid","")==uid:return {}
	scope["day"]=int(v.day)
	return scope

# The original only. A bought/owned trunk and any portable or reserved
# title, service appointment, proof case or substituted lot stay excluded.
# Unlike the older cargo_case legacy paper, this supplied sealed parcel
# uses the existing optional native one-item paper and Core settlement.
static func _seasonal_thermal_offer(v:Dictionary)->Dictionary:
	var scope:Dictionary=_original_vendor_scope(v,"lai_ru","seasonal_exchange",["insulated_case"])
	if scope.is_empty() or v.exp.visits.active.get("role","")!="exchange":return {}
	var lot:Dictionary=v.visit.get("item",{})
	var uid:String=scope.uid
	if lot.get("w",0)!=2 or lot.get("h",0)!=2 or lot.get("x",0)!=-1 or lot.get("y",0)!=-1:return {}
	if lot.get("bay",-1)!=0 or lot.get("rotated",true)!=false:return {}
	if not uid.begins_with("i") or uid.length()!=8 or not uid.substr(1).is_valid_int() or int(uid.substr(1))<1:return {}
	for key:String in ["amber_ticket","wf2_custody","pile","reserved","hidden_in_pile"]:
		if lot.has(key):return {}
	if v.visit.has("amber_offer") or int(v.visit.get("quote",0))<=0:return {}
	for row:Dictionary in v.get("items",[]):
		if row.get("uid","")==uid:return {}
	var dry:Dictionary=v.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return {}
	var contents:Dictionary=v.get("portable_case",{})
	for outer:Dictionary in contents.get("boxes",[]):
		if outer.get("uid","")==uid:return {}
	var open_box:Dictionary=contents.get("active",{})
	for child:Dictionary in open_box.get("cells",[]):
		if child.get("uid","")==uid:return {}
	scope["day"]=int(v.day)
	scope["variant"]="seasonal_thermal"
	return scope

static func standard_counter_offer(_v:Dictionary)->Dictionary:
	return {}

static func town_credential_readout(v:Dictionary)->Dictionary:
	if v.get("strict_day",false)!=true or v.get("phase","")!="open" or v.get("exp",{}).get("life",{}).get("phase","")!="open":return {}
	var day:Variant=v.get("day")
	var rev:Variant=v.get("rev")
	if not day is int or day<1 or not rev is int or rev<1:return {}
	var g:Dictionary=v.get("visit",{})
	var visit_id:String=str(g.get("id",""))
	var ticket:String=str(g.get("ticket",""))
	var prefix:String="d%03d.v"%day
	var tail:String=visit_id.trim_prefix(prefix)
	if not visit_id.begins_with(prefix) or tail.length()!=2 or not tail.is_valid_int() or int(tail)<1 or int(tail)>12 or tail!="%02d"%int(tail):return {}
	var number:String=ticket.trim_prefix("t")
	if not ticket.begins_with("t") or number.length()!=7 or not number.is_valid_int() or int(number)<1 or number!="%07d"%int(number):return {}
	if g.get("npc","")!="hua_ji" or g.get("side","")!="seeks" or g.get("want","")!="rain_bell" or not g.get("item",{}).is_empty() or not g.get("extra",[]).is_empty():return {}
	for forbidden:String in ["key","funds_hint","cap","registry","second_bottle","commission","group_request","amber_offer","permit_docket"]:
		if g.has(forbidden):return {}
	var lane:Dictionary=v.get("exp",{}).get("visits",{})
	var active:Dictionary=lane.get("active",{})
	if lane.get("day",0)!=day or not _town_credential_same_row(active,ticket):return {}
	var first:Variant=active.get("planned_day")
	var last:Variant=active.get("due")
	if not first is int or not last is int or first>day or last<day:return {}
	var rows_found:int=0
	for r:Dictionary in lane.get("rows",[]):
		if r.get("ticket","")!=ticket:continue
		if not _town_credential_same_row(r,ticket) or r.get("state","")!="called" or r.get("planned_day")!=first or r.get("due")!=last:return {}
		rows_found+=1
	if rows_found!=1:return {}
	var person:String=str(g.get("npc_name",""))
	var item_name:String=str(g.get("want_name",""))
	if person.is_empty() or person!=active.get("name","") or item_name.is_empty():return {}
	return {"kind":"town_credential_readout","visit":visit_id,"ticket":ticket,"day":day,"rev":rev,"name":person,
		"sku":"rain_bell","item_name":item_name,"requires_proof":true}

static func _town_credential_same_row(r:Dictionary,ticket:String)->bool:
	return r.get("ticket","")==ticket and r.get("npc","")=="hua_ji" and r.get("profile","")=="town_collect" and r.get("source","")=="credential" \
		and r.get("side","")=="seeks" and r.get("item","")=="rain_bell" and r.get("service","")=="" and r.get("vendor","")=="" \
		and r.get("role","")=="buyer" and r.get("proof",false)==true


# A native folded paper and a native optional optic child. All controls are presentation only.
var town_credential_stamp:Dictionary={}
var _town_rain_original:Dictionary={}
var _town_rain_host_ids:Array[int]=[]
var _town_rain_mode:String=""
var _town_rain_paper:Panel
var _town_rain_card:Control
var _town_rain_controls:Dictionary={}
var _town_rain_escape:bool=false
var _town_optic_layer:Control
var _town_optic_bench:Control
var _town_optic_back:Button
var _town_optic_camera:Camera3D
var _town_optic_world:World3D
const TOWN_OPTIC_PANEL:=Rect2(52,46,856,446)
const TOWN_OPTIC_BENCH:=Rect2(16,54,623,376)

static func town_rain_candidate(v:Dictionary,bay:int)->Dictionary:
	if bay<0 or bay>=int(v.get("bays",0)):return {}
	var found:Dictionary={}
	for i:Dictionary in v.get("items",[]):
		if i.get("def","")!="rain_bell" or i.get("bay",-1)!=bay or i.get("scanned",true)!=false:continue
		var uid:String=str(i.get("uid",""))
		if uid.length()!=8 or not uid.begins_with("i") or not uid.substr(1).is_valid_int() or int(uid.substr(1))<1 or uid!="i%07d"%int(uid.substr(1)):return {}
		if int(i.get("x",-1))<0 or int(i.get("y",-1))<0 or i.has("pile") or i.get("hidden_in_pile",false) or not found.is_empty():return {}
		found=i
	if found.is_empty():return {}
	var copies:int=0
	for i:Dictionary in v.get("items",[]):
		if i.get("uid","")==found.uid:copies+=1
	return found if copies==1 else {}

func _town_rain_native_ids()->Array[int]:
	if not identity_readonly or not is_instance_valid(shop) or shop.physical!=self or shop.menu_visible or not shop.detail_mode.is_empty() \
		or not is_instance_valid(shop.screen) or not is_instance_valid(_stage) or _stage.get_parent()!=self or get_parent()!=shop.screen or not is_visible_in_tree() or is_queued_for_deletion():return []
	return [shop.screen.get_instance_id(),get_instance_id(),_stage.get_instance_id(),page]

func _town_rain_current()->bool:
	if town_credential_stamp.is_empty() or _town_rain_original.is_empty() or _town_rain_host_ids.is_empty() or _town_rain_native_ids()!=_town_rain_host_ids:return false
	var live:Dictionary=shop.core.view()
	var uid:String=str(_town_rain_original.uid)
	var footprint:Rect2=_rect(_town_rain_original,_town_rain_original)
	return town_credential_readout(live)==town_credential_stamp and town_rain_candidate(live,page)==_town_rain_original \
		and GRID.encloses(footprint) and _objects().get(uid,Rect2())==footprint \
		and shop.core.public_town_rain_visual_owned(uid,town_credential_stamp.visit,town_credential_stamp.ticket,town_credential_stamp.day,town_credential_stamp.rev,page)

func town_rain_bind(stamp:Dictionary,original:Dictionary)->bool:
	if not town_credential_stamp.is_empty() or stamp.is_empty() or original.is_empty() or town_credential_readout(v)!=stamp or town_rain_candidate(v,page)!=original:return false
	town_credential_stamp=stamp.duplicate(true)
	_town_rain_original=original.duplicate(true)
	_town_rain_host_ids=_town_rain_native_ids()
	if not _town_rain_current():return false
	_town_rain_paper=shop._box(self,721,40,225,211,Color("#1e2929"),Color("#9f805a"))
	_town_rain_paper.name="TownRainOriginalTicket"
	shop._label(_town_rain_paper,shop._front_word("原凭证预约","Original proof booking"),11,8,203,25,15,GOLD)
	shop._label(_town_rain_paper,str(stamp.ticket),11,35,203,23,12,AQUA)
	_town_rain_card=Control.new()
	_town_rain_card.position=Vector2.ZERO
	_town_rain_card.size=_town_rain_paper.size
	_town_rain_card.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_town_rain_paper.add_child(_town_rain_card)
	var title:String=shop.launch_text.item(str(stamp.sku),str(stamp.item_name))
	shop._launch_copy(_town_rain_card,shop._front_word("求购 ","Seeks · ")+title,11,62,203,34,14,CREAM)
	shop._label(_town_rain_card,shop._front_word("先选原仓格，只观察","Select the original in stock"),11,99,203,23,12,CREAM)
	_town_rain_button(_town_rain_paper,"read","TownRainRead","打开原预约单","Read the booking",65,true)
	_town_rain_button(_town_rain_paper,"original","TownRainOriginalBusiness","转原交易界面","Original business screen",106)
	_town_rain_button(_town_rain_card,"optic","TownRainVisualOpen","打开原件 3D 观察","Open original 3D view",126,true)
	_town_rain_button(_town_rain_card,"fold","TownRainFold","合上原预约单","Fold the booking",162)
	var spot:Rect2=_rect(original,original)
	var cell:=Button.new()
	cell.name="TownRainOwnedStockTile"
	cell.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
	cell.position=spot.position
	cell.size=spot.size
	cell.tooltip_text=shop._front_word("选择仓中原件：","Select original in stock: ")+title
	cell.accessibility_name=cell.tooltip_text
	var rim:=StyleBoxFlat.new()
	rim.bg_color=Color("#7fcdbd10")
	rim.border_color=AQUA
	rim.border_width_top=2
	rim.border_width_bottom=2
	rim.border_width_left=2
	rim.border_width_right=2
	cell.add_theme_stylebox_override("normal",StyleBoxEmpty.new())
	for style:String in ["focus","hover","pressed"]:cell.add_theme_stylebox_override(style,rim)
	cell.pressed.connect(_town_rain_edge.bind("select"))
	add_child(cell)
	_town_rain_controls["select"]=cell
	_town_rain_show("folded")
	return true

func _town_rain_button(parent:Control,key:String,node_name:String,zh:String,en:String,y:int,accent:bool=false)->void:
	var b:Button=shop._btn(parent,shop._front_word(zh,en),11,y,203,29,_town_rain_edge.bind(key),false,accent)
	b.name=node_name
	b.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
	_town_rain_controls[key]=b

func _town_rain_show(mode:String)->void:
	_town_rain_mode=mode
	var folded:bool=mode=="folded"
	var paper:bool=mode in ["paper","selected"]
	_town_rain_paper.visible=folded or paper
	_town_rain_card.visible=paper
	_town_rain_controls["read"].visible=folded
	_town_rain_controls["original"].visible=folded
	_town_rain_controls["select"].visible=paper
	_town_rain_controls["optic"].visible=mode=="selected"
	var target:Control=null
	match mode:
		"folded":target=_town_rain_controls["read"]
		"paper":target=_town_rain_controls["select"]
		"selected":target=_town_rain_controls["optic"]
		"optical":target=_town_optic_back
	if is_instance_valid(target):_town_rain_focus.call_deferred(target,mode)

func _town_rain_focus(target:Control,mode:String)->void:
	if _town_rain_mode==mode and _town_rain_current() and is_instance_valid(target) and is_ancestor_of(target) and target.is_visible_in_tree():target.grab_focus()

func _town_rain_edge(key:String)->void:
	if not _town_rain_current():return
	var owner:Button=_town_rain_controls.get(key) as Button
	if not is_instance_valid(owner) or owner.disabled or not is_ancestor_of(owner) or not owner.is_visible_in_tree():return
	match key:
		"read":
			if _town_rain_mode=="folded":_town_rain_show("paper")
		"select":
			if _town_rain_mode in ["paper","selected"] and owner.get_rect()==_rect(_town_rain_original,_town_rain_original):_town_rain_show("selected")
		"fold":
			if _town_rain_mode in ["paper","selected"]:_town_rain_show("folded")
		"optic":
			if _town_rain_mode=="selected":_town_rain_open_optic()
		"original":
			if town_rain_can_leave(town_credential_stamp):shop._town_rain_original_business(self,town_credential_stamp)

func town_rain_can_leave(stamp:Dictionary)->bool:
	return stamp==town_credential_stamp and _town_rain_mode=="folded" and _town_rain_current() and (not is_instance_valid(_town_optic_layer) or not _town_optic_layer.visible)

func _town_rain_invalidate()->void:
	if is_instance_valid(_town_optic_layer):
		_town_optic_layer.hide()
		if _town_optic_layer.get_parent()==self:remove_child(_town_optic_layer)
		_town_optic_layer.queue_free()
	_town_optic_layer=null
	_town_rain_show("invalid")

func _town_optic_graph(bench:Control,uid:String)->bool:
	if not is_instance_valid(bench) or bench.get_script()!=shop.appraiser_script:return false
	var arena:=bench.get("arena") as SubViewport
	var board:=bench.get("board") as TextureRect
	var eye:=bench.get("camera") as Camera3D
	var rotor:=bench.get("rotor") as Node3D
	var prop:=bench.get("prop") as Node3D
	var inspect_button:=bench.get("inspect_btn") as Button
	var scan_button:=bench.get("scan_btn") as Button
	var shown:Dictionary=bench.get("public_view")
	if not is_instance_valid(arena) or not is_instance_valid(board) or not is_instance_valid(eye) \
		or not is_instance_valid(rotor) or not is_instance_valid(prop) or not is_instance_valid(inspect_button) or not is_instance_valid(scan_button):return false
	if shown.get("uid","")!=uid or shown.get("def","")!=town_credential_stamp.sku or str(bench.get("_prop_uid"))!=uid \
		or str(bench.get("_prop_id"))!=town_credential_stamp.sku or prop.get_parent()!=rotor or rotor.get_viewport()!=arena \
		or arena.get_parent()!=bench or not arena.own_world_3d or arena.find_world_3d()==null or eye.get_viewport()!=arena \
		or arena.get_camera_3d()!=eye or not eye.current or board.texture!=arena.get_texture() \
		or not bench.is_ancestor_of(board) or not board.gui_input.is_connected(Callable(bench,"_board_input")):return false
	# No gate for a charge: these are intentionally unreachable in this view.
	if bench.get("allow_requests")!=false or not inspect_button.disabled or not scan_button.disabled or inspect_button.visible or scan_button.visible \
		or not bench.get_signal_connection_list("inspect_requested").is_empty() or not bench.get_signal_connection_list("scan_requested").is_empty():return false
	for part:Node in prop.get_children():
		var original_part:=part as MeshInstance3D
		if is_instance_valid(original_part) and original_part.mesh!=null and original_part.mesh.get_aabb().has_volume():return true
	return false


func _town_rain_open_optic()->void:
	if is_instance_valid(_town_optic_layer):
		if not _town_rain_same_optic():
			_town_rain_invalidate()
			return
		_town_optic_layer.show()
		_town_rain_show("optical")
		return
	var source:Script=shop.appraiser_script
	if not is_instance_valid(source) or source.resource_path!="res://src/appraisal_3d.gd":return
	var bench:=source.new() as Control
	if not is_instance_valid(bench):return
	var layer:=ColorRect.new()
	layer.name="TownCredentialOpticalOverlay"
	layer.color=Color("#0b1724bf")
	layer.size=Vector2(960,540)
	layer.mouse_filter=Control.MOUSE_FILTER_STOP
	add_child(layer)
	_town_optic_layer=layer
	var panel:Panel=shop._box(layer,TOWN_OPTIC_PANEL.position.x,TOWN_OPTIC_PANEL.position.y,TOWN_OPTIC_PANEL.size.x,TOWN_OPTIC_PANEL.size.y,Color("#152329"),GOLD)
	panel.name="TownCredentialOpticalPanel"
	shop._label(panel,shop._front_word("原件光谱鉴物台","Original optical bench"),16,12,610,33,21,GOLD)
	_town_optic_back=shop._btn(panel,shop._front_word("回同一柜台","Back to counter"),684,12,152,33,_town_rain_optic_back,false,true)
	_town_optic_back.name="TownCredentialOpticalBack"
	shop._label(panel,shop._front_word("只观察 · 不记档","View only"),655,88,181,25,16,AQUA)
	shop._launch_copy(panel,shop._front_word("%s · %s\n不查验、不扫描、不出价。","%s · %s\nNo inspection, scan or offer.")%[str(town_credential_stamp.ticket),str(_town_rain_original.uid)],655,120,181,70,13,CREAM)
	bench.name="TownCredentialOriginalAppraisal3D"
	bench.position=TOWN_OPTIC_BENCH.position
	bench.size=TOWN_OPTIC_BENCH.size
	bench.set("presentation",shop.launch_text)
	bench.call("set_actions_available",false,0,true)
	panel.add_child(bench)
	_town_optic_bench=bench
	bench.call("present",_town_rain_original)
	var inspect:=bench.get("inspect_btn") as Button
	var scan:=bench.get("scan_btn") as Button
	if is_instance_valid(inspect):inspect.hide()
	if is_instance_valid(scan):scan.hide()
	if not _town_optic_graph(bench,str(_town_rain_original.uid)) or not _town_rain_current():
		_town_rain_invalidate()
		return
	_town_optic_camera=bench.get("camera") as Camera3D
	var arena:=bench.get("arena") as SubViewport
	_town_optic_world=arena.find_world_3d()
	_town_rain_show("optical")

func _town_rain_same_optic()->bool:
	if not _town_rain_current() or not is_instance_valid(_town_optic_layer) or not is_instance_valid(_town_optic_back) \
		or not _town_optic_layer.is_ancestor_of(_town_optic_back) or not _town_optic_graph(_town_optic_bench,str(_town_rain_original.uid)):return false
	var arena:=_town_optic_bench.get("arena") as SubViewport
	return _town_optic_bench.get("camera")==_town_optic_camera and arena.find_world_3d()==_town_optic_world

func _town_rain_optic_back()->void:
	if _town_rain_mode!="optical":return
	if not _town_rain_same_optic():
		_town_rain_invalidate()
		return
	# Reset only the UI's orbit drag latch. Existing Appraisal3D.visibility disables its own SubViewport rendering while hidden.
	_town_optic_bench.set("_dragging",false)
	_town_optic_layer.hide()
	_town_rain_show("selected")

func _town_rain_input(event:InputEvent)->bool:
	if event is InputEventKey:
		if event.keycode==KEY_F5:return true
		if event.keycode==KEY_ESCAPE:
			if _town_rain_escape:
				if not event.pressed:_town_rain_escape=false
				return true
			if event.pressed and not event.echo and _town_rain_mode in ["optical","paper","selected"]:
				_town_rain_escape=true
				if _town_rain_mode=="optical":_town_rain_optic_back()
				else:_town_rain_edge("fold")
				return true
	if _town_rain_mode!="optical":return false
	if not _town_rain_same_optic():
		_town_rain_invalidate()
		return event is InputEventMouse or event is InputEventKey
	if event is InputEventMouse:
		var board:=_town_optic_bench.get("board") as TextureRect
		if not is_instance_valid(board):return true
		var local_at:Vector2=board.get_global_transform_with_canvas().affine_inverse()*event.position
		return Rect2(Vector2.ZERO,board.size).has_point(local_at) and not _town_optic_board_bounds()
	if not event is InputEventKey:return false
	if event.keycode==KEY_R:return true
	var focus:Control=get_viewport().gui_get_focus_owner()
	if is_instance_valid(focus) and focus==_town_optic_bench.get("board") and not _town_optic_board_bounds():return true
	return not is_instance_valid(focus) or not _town_optic_layer.is_ancestor_of(focus)

func _town_optic_board_bounds()->bool:
	if not _town_optic_graph(_town_optic_bench,str(_town_rain_original.uid)):return false
	var board:=_town_optic_bench.get("board") as TextureRect
	if not board.is_visible_in_tree() or board.size.x<490.0 or board.size.y<190.0:return false
	var local:Transform2D=get_global_transform_with_canvas().affine_inverse()*board.get_global_transform_with_canvas()
	var actual:=Rect2(local*Vector2.ZERO,local*board.size-local*Vector2.ZERO)
	return TOWN_OPTIC_PANEL.encloses(actual) and actual.has_area()

static func commercial_ticket(v:Dictionary)->String:
	var guest:Dictionary=v.get("visit",{})
	if not guest.has("ticket") or guest.has("registry") or guest.has("second_bottle"):return ""
	var active:Dictionary=v.exp.visits.get("active",{})
	if active.get("ticket","")!=guest.ticket or active.get("npc","")!=guest.npc:return ""
	if guest.side=="offers" and not guest.item.is_empty():return "buy"
	if guest.side=="seeks":return "sell"
	return ""

# Only Sang Shi’s already called original identity service; never a trade scope.
static func identity_service_scope(v:Dictionary)->Dictionary:
	if v.get("phase","")!="open" or not v.get("strict_day",false) or v.get("exp",{}).get("life",{}).get("phase","")!="open":return {}
	var guest:Dictionary=v.get("visit",{})
	var id:String=str(guest.get("id",""))
	var ticket:String=str(guest.get("ticket",""))
	if id.is_empty() or ticket.is_empty() or guest.get("npc","")!="sang_shi" or guest.get("side","")!="service" or guest.get("want","")!="harbor_stamp":return {}
	if not guest.get("item",{}).is_empty() or not guest.get("extra",[]).is_empty():return {}
	for excluded:String in ["key","funds_hint","cap","registry","second_bottle","commission"]:
		if guest.has(excluded):return {}
	var lane:Dictionary=v.get("exp",{}).get("visits",{})
	if lane.get("day",-1)!=v.day:return {}
	var active:Dictionary=lane.get("active",{})
	if active.get("ticket","")!=ticket or active.get("npc","")!="sang_shi" or active.get("profile","")!="onboard_ledger":return {}
	if active.get("source","")!="civic" or active.get("side","")!="service" or active.get("service","")!="identity" or active.get("item","")!="harbor_stamp" or active.get("vendor","")!="" or active.get("proof",true)!=false:return {}
	var first:Variant=active.get("planned_day")
	var last:Variant=active.get("due")
	if not first is int or not last is int or int(first)>int(v.day) or int(last)<int(v.day):return {}
	for row:Dictionary in lane.get("rows",[]):
		if row.get("ticket","")!=ticket:continue
		if row.get("state","")!="called" or row.get("profile","")!="onboard_ledger" or row.get("source","")!="civic" or row.get("item","")!="harbor_stamp" or row.get("service","")!="identity":return {}
		return {"visit":id,"ticket":ticket,"rev":int(v.rev)}
	return {}

# Only the live white-paper fixed appraisal; unrelated D2 commissions and vendor
# goods never enter this presentation-only scope.
static func white_appraisal_service_scope(v:Dictionary)->Dictionary:
	if v.get("phase","")!="open" or not v.get("strict_day",false) or v.get("exp",{}).get("life",{}).get("phase","")!="open":return {}
	var day:int=int(v.get("day",0))
	var guest:Dictionary=v.get("visit",{})
	var id:String=str(guest.get("id",""))
	var ticket:String=str(guest.get("ticket",""))
	var subject:String=str(guest.get("want",""))
	if day<1 or not id.begins_with("d%03d.v"%day) or ticket.is_empty() or guest.get("npc","")!="xu_kui" or guest.get("side","")!="service":return {}
	if subject not in ["brass_dial","rain_bell","freight_scale"] or not guest.get("item",{}).is_empty() or not guest.get("extra",[]).is_empty():return {}
	for excluded:String in ["key","funds_hint","cap","registry","second_bottle","commission"]:
		if guest.has(excluded):return {}
	var lane:Dictionary=v.get("exp",{}).get("visits",{})
	var active:Dictionary=lane.get("active",{})
	if lane.get("day",0)!=day or active.get("ticket","")!=ticket or active.get("npc","")!="xu_kui" or active.get("profile","")!="white_appraise":return {}
	if active.get("source","")!="service" or active.get("side","")!="service" or active.get("service","")!="appraise" or active.get("item","")!=subject or active.get("vendor","")!="" or active.get("proof",true)!=false:return {}
	var first:Variant=active.get("planned_day")
	var last:Variant=active.get("due")
	if not first is int or not last is int or int(first)>day or int(last)<day:return {}
	for row:Dictionary in lane.get("rows",[]):
		if row.get("ticket","")!=ticket:continue
		if row.get("npc","")!="xu_kui" or row.get("state","")!="called" or row.get("profile","")!="white_appraise" or row.get("source","")!="service" or row.get("side","")!="service" or row.get("service","")!="appraise" or row.get("item","")!=subject:return {}
		return {"visit":id,"ticket":ticket,"rev":int(v.rev),"day":day}
	return {}

static func on_counter(v:Dictionary)->bool:
	var guest:Dictionary=v.visit
	var daytime:bool=v.phase=="open" or (v.phase=="settled" and v.exp.get("life",{}).get("phase","")=="prep")
	return daytime and guest.get("side","") in ["","offers","seeks","courier_slip",Permit.SIDE,Familiar.SIDE] and not guest.has("registry") and not guest.has("second_bottle") and (not guest.has("ticket") or not commercial_ticket(v).is_empty())


# One fixed-eye 2.5D workbench: the H1 care sheet only projects original public rows.
# No feed simulation, no automatic purchase, no extra save and no B-hopper alias.

const DESK_H2_TAB:=Rect2(46,476,198,32)
const DESK_H2_SHEET:=Rect2(29,197,267,234)
const DeskH2Board=preload("res://src/h2_counter.gd")
var _desk_b_tab:Button
var _desk_b_board:Control
var _desk_b_basis:Dictionary={}
var _desk_b_own_dispatch:bool=false

func _desk_b_projection(fresh:Dictionary)->Dictionary:
	if not _desk_quiet_prep(fresh):return {}
	var rats:Dictionary=fresh.get("exp",{}).get("rats",{})
	if rats.get("day")!=fresh.day or not fresh.get("cash") is int:return {}
	var model:Dictionary=DeskH2Board.bench_feed_look(rats)
	if model.is_empty():return {}
	return {"day":fresh.day,"rev":fresh.rev,"cash":fresh.cash,"model":model}

func _desk_b_mount()->void:
	var label:String=shop._front_word("B 笼 · 原漏斗","B cage hopper")
	var r:=DESK_H2_TAB
	_desk_b_tab=shop._btn(self,label,r.position.x,r.position.y,r.size.x,r.size.y,_desk_b_open)
	_desk_b_tab.name="CounterDeskRegisteredB"
	_desk_b_tab.accessibility_name=label
	_desk_b_tab.hide()

func _desk_b_open()->void:
	if _desk_care_live() or not is_instance_valid(_desk_b_tab) or not _desk_b_tab.is_visible_in_tree():return
	var fresh:Dictionary=shop.core.view()
	var basis:=_desk_b_projection(fresh)
	if basis.is_empty():return
	var area:=DESK_H2_SHEET
	var layer:=Control.new()
	layer.name="CounterDeskRegisteredBLayer"
	layer.size=size
	layer.mouse_filter=Control.MOUSE_FILTER_STOP
	layer.z_index=20
	_desk_care_layer=layer
	add_child(layer)
	var sheet:Panel=shop._box(layer,area.position.x,area.position.y,area.size.x,area.size.y,INK,GOLD)
	sheet.name="CounterDeskRegisteredBSheet"
	var board:Control=DeskH2Board.new()
	board.name="CounterDeskRegisteredBOriginalHopper"
	board.position=Vector2.ZERO
	board.size=area.size
	sheet.add_child(board)
	if not board.present_bench_feed(fresh.exp.rats,face,basis.cash,shop._launch_english()):
		_desk_care_close(false)
		return
	_desk_b_board=board
	_desk_b_basis=basis
	_desk_b_tab.hide()
	if is_instance_valid(_desk_care_tab):_desk_care_tab.hide()
	board.command_requested.connect(_desk_b_send.bind(layer,board))
	var label:String=shop._front_word("收起 · 不改照料账","Fold · no care change")
	var fold:Button=shop._btn(sheet,label,12,191,242,30,_desk_care_close.bind(true))
	fold.name="CounterDeskRegisteredBFold"
	fold.accessibility_name=label
	fold.grab_focus()

func _desk_b_send(action:String,args:Dictionary,layer:Control,board:Control)->void:
	if action!="rat_h2_stage" or args.size()!=1 or not args.get("uid") is String:return
	if not _desk_care_live() or layer!=_desk_care_layer or board!=_desk_b_board or not is_instance_valid(board) or not board.is_visible_in_tree() or not layer.is_ancestor_of(board):return
	if _desk_b_basis!=_desk_b_projection(shop.core.view()) or _desk_b_basis.is_empty() or args.uid!=_desk_b_basis.model.kit or not _desk_b_basis.model.can_stage:return
	# The live original H2 board emitted the sole request after retiring its
	# physical held ration. This short-lived permit cannot be obtained by a button.
	_desk_b_own_dispatch=true
	shop._run(action,args.duplicate(true),{},null,null,layer,_desk_b_basis.duplicate(true))
	_desk_b_own_dispatch=false

func _desk_b_take(layer:Control,basis:Dictionary,args:Dictionary)->bool:
	var issued:bool=_desk_b_own_dispatch
	_desk_b_own_dispatch=false
	if not issued or not _desk_care_live() or layer!=_desk_care_layer or not is_instance_valid(_desk_b_board) or not _desk_b_board.is_visible_in_tree() or not layer.is_ancestor_of(_desk_b_board):return false
	if basis.is_empty() or basis!=_desk_b_basis or basis!=_desk_b_projection(shop.core.view()):return false
	return basis.model.can_stage and args=={"uid":basis.model.kit}

func _desk_b_finish(fresh:Dictionary,reply:Dictionary,unsaved:bool)->void:
	if not _desk_care_live() or not is_instance_valid(_desk_b_board):return
	var basis:=_desk_b_projection(fresh)
	if basis.is_empty() or basis.model.kit!=_desk_b_basis.model.kit or basis.model.issuer!=_desk_b_basis.model.issuer or basis.model.installed_day!=_desk_b_basis.model.installed_day or basis.model.residents!=_desk_b_basis.model.residents:
		_desk_care_close(false)
		return
	if not _desk_b_board.present_bench_feed(fresh.exp.rats,face,basis.cash,shop._launch_english()):
		_desk_care_close(false)
		return
	var old:Dictionary=_desk_b_basis
	_desk_b_basis=basis
	var code:String=str(reply.get("code",""))
	var success:bool=reply.get("ok",false) and code=="H2_STAGED" and basis.day==old.day and basis.rev==old.rev+1 and basis.cash==old.cash and basis.model.hopper==old.model.hopper+1
	var msg:=PackedStringArray()
	var warning:bool=not success or unsaved
	if success:
		msg.append(shop._front_word("只预留一份，尚未消耗。","One reserved, not consumed."))
		if unsaved:msg.append(shop._front_word("自动存档失败；收起后按 F5。","Autosave failed. Fold, then F5."))
	elif not reply.get("ok",false) and code=="H2_PORTION":
		msg.append(shop._front_word("没有可分配饲片或漏斗已满。","No ration free / hopper full."))
	else:
		msg.append(shop._front_word("原照料账已更新，请核对。","Check the current care record."))
	_desk_b_board.bench_report(msg,warning)


const DESK_H1_TAB:=Rect2(46,439,198,32)
const DESK_H1_SHEET:=Rect2(29,219,267,213)
var _desk_care_tab:Button
var _desk_care_layer:Control
var _desk_care_basis:Dictionary={}

func _desk_quiet_prep(fresh:Dictionary)->bool:
	if not is_instance_valid(shop) or shop.physical!=self or not is_instance_valid(shop.screen) or get_parent()!=shop.screen:return false
	if not is_visible_in_tree() or not get_window().has_focus() or identity_readonly or night_rig or not prep or shop.menu_visible or not shop.detail_mode.is_empty() or shop._lease_welcome_new:return false
	if not is_instance_valid(_stage) or not _stage.closed or not _stock_filter_idle() or stock_filter.pointer_owned() or gesture.cover_dialog():return false
	if not shop.selection.is_empty() or not shop.drag_uid.is_empty() or not shop.group_select.is_empty():return false
	if _owned_casing_scan_live() or not _owned_casing_keys.is_empty() or _prep_letter_is_open or not _prep_letter_press.is_empty() or is_instance_valid(_water_supply_paper) or not _water_supply_ups.is_empty():return false
	if _bunk_bottle_active() or copy_page or _copy_slot_open() or owner_market.opened or not standard_paper.is_empty() or not _familiar_paper().is_empty():return false
	if is_instance_valid(_counter_collect_paper) or not _counter_collect_press.is_empty():return false
	if not portable_relocate.phase.is_empty() or portable_relocate.left_down or portable_relocate.swallow_release or portable_open_release:return false
	if not inlet.pins.all(func(u):return str(u).is_empty()) or not inlet.wf1_sample.is_empty() or not inlet.wf2_cup.is_empty():return false
	if not amber_station.file_press.is_empty() or amber_station.slots.get("shell","")!="" or amber_station.slots.get("fruit","")!="":return false
	if fresh.get("strict_day")!=true or fresh.get("phase")!="settled" or not fresh.get("day") is int or not fresh.get("rev") is int or fresh.day!=v.get("day") or fresh.rev!=v.get("rev"):return false
	if fresh.has("lease_choice") or fresh.get("visit",null)!={} or visit!={}:return false
	var life:Dictionary=fresh.get("exp",{}).get("life",{})
	if life.get("phase")!="prep" or life.get("day")!=fresh.day:return false
	if fresh.get("exp",{}).get("visits",{}).get("active",null)!={}:return false
	return fresh.get("portable_case",{}).get("active",null)=={}

func _desk_care_projection(fresh:Dictionary)->Dictionary:
	if not _desk_quiet_prep(fresh) or not fresh.get("cash") is int:return {}
	var rats:Dictionary=fresh.get("exp",{}).get("rats",{})
	if rats.get("day")!=fresh.day or not rats.get("feed") is int or not rats.get("water") is int:return {}
	var h1:Dictionary={}
	for h:Dictionary in rats.get("housing",[]):
		if h.get("id")!="h1":continue
		if not h1.is_empty() or not h.get("residents") is int or h.residents<1:return {}
		h1=h
	if h1.is_empty():return {}
	var limits:Dictionary=rats.get("limits",{})
	var labels:Dictionary={}
	for raw:Dictionary in rats.get("buttons",[]):
		var verb:String=str(raw.get("action",""))
		if verb not in ["rat_feed","rat_water"]:continue
		if labels.has(verb) or not raw.get("disabled") is bool or not raw.get("label") is String or raw.label.is_empty():return {}
		var args:Dictionary=raw.get("args",{})
		var amount:Variant=args.get("amount")
		var unit:Variant=limits.get("feed_cost" if verb=="rat_feed" else "water_cost")
		if args.size()!=1 or not amount is int or amount<=0 or amount!=limits.get("restock") or not unit is int or unit<0:return {}
		labels[verb]={"row":raw.duplicate(true),"amount":amount,"cost":amount*unit,"allowed":not raw.disabled and fresh.cash>=amount*unit}
	if labels.size()!=2:return {}
	return {"day":fresh.day,"rev":fresh.rev,"cash":fresh.cash,"feed":rats.feed,"water":rats.water,"residents":h1.residents,"rows":labels}

func _desk_care_live()->bool:
	return is_instance_valid(_desk_care_layer) and not _desk_care_layer.is_queued_for_deletion() and _desk_care_layer.get_parent()==self and _desk_care_layer.is_visible_in_tree()

func _desk_care_mount()->void:
	if identity_readonly:return
	_desk_b_mount()
	var title:String=shop._front_word("A 笼 · 照料","A cage care")
	var r:=DESK_H1_TAB
	_desk_care_tab=shop._btn(self,title,r.position.x,r.position.y,r.size.x,r.size.y,_desk_care_open)
	_desk_care_tab.name="CounterDeskH1Care"
	_desk_care_tab.accessibility_name=title
	_desk_care_tab.hide()
	_desk_care_sync()

func _desk_care_sync()->void:
	if not is_instance_valid(_desk_care_tab):return
	if _desk_care_live():
		var fresh:Dictionary=shop.core.view()
		if is_instance_valid(_desk_b_board):
			if _desk_b_basis!=_desk_b_projection(fresh):_desk_care_close(false)
			else:return
		elif _desk_care_basis!=_desk_care_projection(fresh):_desk_care_close(false)
		else:return
	var available:bool=not _desk_care_projection(v).is_empty()
	if _desk_care_tab.visible!=available:_desk_care_tab.visible=available
	if is_instance_valid(_desk_b_tab):
		var b_available:bool=not _desk_b_projection(v).is_empty()
		if _desk_b_tab.visible!=b_available:_desk_b_tab.visible=b_available

func _desk_care_open()->void:
	if _desk_care_live() or not is_instance_valid(_desk_care_tab) or not _desk_care_tab.is_visible_in_tree():return
	var fresh:Dictionary=shop.core.view()
	var current:=_desk_care_projection(fresh)
	if current.is_empty():return
	_desk_care_basis=current
	var layer:=Control.new()
	layer.name="CounterDeskH1CareLayer"
	layer.size=size
	layer.mouse_filter=Control.MOUSE_FILTER_STOP
	layer.z_index=20
	_desk_care_layer=layer
	add_child(layer)
	_desk_care_tab.hide()
	if is_instance_valid(_desk_b_tab):_desk_b_tab.hide()
	var p:=DESK_H1_SHEET
	var sheet:Panel=shop._box(layer,p.position.x,p.position.y,p.size.x,p.size.y,INK,GOLD)
	sheet.name="CounterDeskH1CareSheet"
	var title:String=shop._front_word("A 笼 · %d 只"%current.residents,"A cage · %d residents"%current.residents)
	shop._label(sheet,title,12,9,242,22,15,GOLD)
	var stocked:String=shop._front_word("共享补给：粮 %d · 水 %d"%[current.feed,current.water],"Shared stock: feed %d · water %d"%[current.feed,current.water])
	shop._label(sheet,stocked,12,35,242,26,13,AQUA)
	var index:=0
	for verb:String in ["rat_feed","rat_water"]:
		var offer:Dictionary=current.rows[verb]
		var line:String=offer.row.label
		if shop._launch_english():line=("Buy feed ×%d · %d C" if verb=="rat_feed" else "Buy water ×%d · %d C")%[offer.amount,offer.cost]
		var b:Button=shop._btn(sheet,line,12,69+index*39,242,32,func():pass,not offer.allowed,true)
		b.name="CounterDeskH1Feed" if verb=="rat_feed" else "CounterDeskH1Water"
		b.accessibility_name=line
		b.pressed.connect(_desk_care_confirm.bind(layer,b,verb,current))
		index+=1
	var fold:String=shop._front_word("收起 · 回原柜","Fold · back to counter")
	var back:Button=shop._btn(sheet,fold,12,158,242,36,_desk_care_close.bind(true))
	back.name="CounterDeskH1Fold"
	back.accessibility_name=fold
	# Never focus a purchase by default.
	back.grab_focus()

func _desk_care_confirm(layer:Control,button:Button,verb:String,basis:Dictionary)->void:
	if not _desk_care_live() or layer!=_desk_care_layer or not is_instance_valid(button) or button.disabled or not button.is_visible_in_tree() or not layer.is_ancestor_of(button):return
	if verb not in ["rat_feed","rat_water"] or _desk_care_basis!=basis or basis!=_desk_care_projection(shop.core.view()) or not basis.rows[verb].allowed:return
	var row:Dictionary=basis.rows[verb].row
	# Pass only the original verb and amount via Shop's original economic receiver.
	shop._run(str(row.action),row.args.duplicate(true),{},null,null,layer,basis)

func _desk_care_take(layer:Control,basis:Dictionary,verb:String,args:Dictionary)->bool:
	if verb=="rat_h2_stage":return _desk_b_take(layer,basis,args)
	if not _desk_care_live() or layer!=_desk_care_layer or basis.is_empty() or basis!=_desk_care_basis or basis!=_desk_care_projection(shop.core.view()):return false
	if verb not in ["rat_feed","rat_water"] or not basis.rows.has(verb) or not basis.rows[verb].allowed or basis.rows[verb].row.args!=args:return false
	# Retire the only receiver before dispatch so a second release has no old lease.
	_desk_care_close(false)
	return true

func _desk_care_close(restore:bool)->void:
	var old:Control=_desk_care_layer
	var was_b:bool=is_instance_valid(_desk_b_board)
	if was_b:_desk_b_board.bench_cancel_feed()
	_desk_care_layer=null
	_desk_care_basis={}
	_desk_b_board=null
	_desk_b_basis={}
	_desk_b_own_dispatch=false
	if is_instance_valid(old):
		old.hide()
		old.queue_free()
	if restore and is_inside_tree() and get_window().has_focus():
		_desk_care_sync()
		var returned:Button=_desk_b_tab if was_b else _desk_care_tab
		if is_instance_valid(returned) and returned.is_visible_in_tree():returned.grab_focus()

# The Core already supports strict unopened PREP. Add the one native access lane
# only for the original cargo_case; _portable_pointer owns the release/token.
func _desk_portable_prep()->bool:
	if not is_instance_valid(shop) or _desk_care_live():return false
	var fresh:Dictionary=shop.core.view()
	if not _desk_quiet_prep(fresh):return false
	var cases:Dictionary=fresh.get("portable_case",{})
	return cases.get("width")==4 and cases.get("height")==3 and cases.get("boxes",[]) is Array and not cases.boxes.is_empty() and cases==v.get("portable_case",{})


func setup(owner_shop:Control,public_state:Dictionary,identity_only:=false)->void:
	shop=owner_shop
	identity_readonly=identity_only
	face=shop.font if shop.font else ThemeDB.fallback_font
	mouse_filter=MOUSE_FILTER_STOP
	focus_mode=FOCUS_NONE if identity_readonly else FOCUS_ALL
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	if ResourceLoader.exists("res://src/booth_stage.gd"):
		_stage=load("res://src/booth_stage.gd").new()
		add_child(_stage)
		_stage.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		_stage.mouse_filter=MOUSE_FILTER_IGNORE
		_stage.show_behind_parent=true
	_desk_day2_shift_fold=shop._desk_first_morning_fold.duplicate(true) if not identity_readonly else {}
	_refresh(public_state)
	page=clampi(shop.bay_page,0,int(v.bays)-1)
	if not prep:note=shop.toast
	night_rig=shop.detail_mode=="night_inlet"
	if night_rig:
		inlet.opened=true
		note="夜班整备 · 回夜班再拉绳锁单。"
	_prep_letter_mount()
	_install_shelf()
	if not identity_readonly and v.phase=="open" and not has_node("Patrol"):
		var patrol=preload("res://src/patrol.gd").new()
		patrol.name="Patrol"
		add_child(patrol)
		patrol.mount(shop)


func _refresh(s:Dictionary)->void:
	var prior:String=visit.get("id","")
	if not familiar_draft.is_empty() and (int(familiar_draft.rev)!=int(s.rev) or familiar_draft.visit_id!=s.visit.get("id","")):
		staged.erase(familiar_draft.uid)
		familiar_draft.clear()
	v=s
	visit=v.visit
	var standard:=standard_counter_offer(v)
	if not standard_paper.is_empty() and standard_paper!=_standard_subject(standard):
		standard_paper.clear()
		standard_epoch+=1
		# A handoff clears local escrow only; its authoritative disposition is
		# still decided by the original quote/trade/decline/close code.
		staged.clear()
		wet_basis.clear()
		held=""
		bid=0
		fair=0
	if not standard_press.is_empty() and standard_press.get("basis",{})!=standard:
		standard_press.clear()
	if copy_session!="" and v.get("civic_copy",{}).get("session_id","")!=copy_session:_copy_close(false)
	ferry_portrait_visit=""
	if v.get("exp",{}).get("visits",{}).get("active",{}).get("profile","")=="ferry_depot" and commercial_ticket(v)=="buy":
		ferry_portrait_visit=str(visit.id)
	if visit.get("id","")!=prior:
		bunk_paper_press.clear()
		if desk_tween:desk_tween.kill()
		slide=0.0
		arriving=not visit.is_empty()
		pending_visit=""
		pressed=""
		pressed_visit=""
		if identity_readonly:
			slide=1.0
			arriving=false
		elif arriving:_incoming(.38)
	prep=v.phase=="settled"
	items.clear()
	visitors.clear()
	for i in v.items:
		if not i.get("hidden_in_pile",false):items[i.uid]=i
	for witness in v.get("dry",{}).get("wf2",{}).get("stock_rows",[]):
		items[witness.uid]=witness
	if not visit.get("item",{}).is_empty():
		var lot:Dictionary=visit.item
		visitors.append(lot.uid)
		items[lot.uid]=lot
		for i in visit.get("extra",[]):
			visitors.append(i.uid)
			items[i.uid]=i
	amber_station.refresh(self)
	if inlet.wf1_sample!="" and inlet.wf1_sample not in v.get("dry",{}).get("wf1",{}).get("titles",[]):inlet.wf1_sample=""
	for id in inlet.pins.duplicate():
		if id!="" and (not items.has(id) or not v.get("dry",{}).get("vessels",{}).has(id)):inlet.release(id)
	if is_instance_valid(_stage):
		_stage.set_visit(visit)
		if _stage.has_method("set_phase"):_stage.set_phase(prep)
		if _stage.has_method("set_progress"):_stage.set_progress(slide)
	var current:=str(visit.get("id",""))+"|"+str(v.get("staff_desk",{}).get("case_id",""))
	if staff_context!=current:
		staff_context=current
		staff_sheet=false
		staff_check_clasp=false
		staff_check_route=false
	_civic_sync()
	if not _civic_case().is_empty():
		owner_market.opened=false
		owner_market.selection.clear()
		owner_market_press.clear()
	owner_market.refresh(self)
	portable_relocate.sync(self)
	_courier_projection()
	_prep_letter_close()
	_prep_letter_doc=_prep_letter_public(v) if prep and v.get("exp",{}).get("life",{}).get("phase","")=="prep" else {}
	if _prep_letter_doc.is_empty() and prep and not identity_readonly:_prep_letter_doc=_desk_day2_care_doc(v)
	_prep_letter_sync()
	if is_instance_valid(_water_supply_paper):_water_supply_sync(s)
	queue_redraw()

# The same existing shop scene and custody command. A live special paper,
# inspector, wet bench, linked dispatch or actual held title retains priority.
func _bunk_bottle_active()->bool:
	return is_instance_valid(shop) and shop._bunk_bottle_mounted(self)

func _bunk_room_clear()->bool:
	if not is_instance_valid(shop) or prep or night_rig or shop.menu_visible or shop.detail_mode!="":return false
	if _receiving() or gesture.hide_incoming() or gesture.cover_dialog() or not held.is_empty() or not staged.is_empty() or spinning or not shop.group_select.is_empty():return false
	if inlet.opened or inlet.active() or inlet.draining!="" or rig.active() or amber_station.carrying or stock_filter.pointer_owned():return false
	if is_instance_valid(folio) or _compact_active() or _paid_active() or _portable_live() or not portable_press.is_empty() or _bunk_bottle_active():return false
	if copy_page or _permit_show() or _staff_show() or _civic_show() or owner_market.opened:return false
	return not is_instance_valid(courier_board) or not courier_board.visible

# Pure public projection: no private case row, item identity, price or action.
static func _prep_letter_public(view:Dictionary)->Dictionary:
	var expansions:Variant=view.get("exp",{})
	if not expansions is Dictionary:return {}
	var lore:Variant=expansions.get("lore",{})
	if not lore is Dictionary or lore.get("day",0)!=view.get("day",-1):return {}
	var rows:Variant=lore.get("buttons",[])
	var lines:Variant=lore.get("lines",[])
	if not rows is Array or not lines is Array:return {}
	var doc_id:String=""
	for source:Variant in rows:
		if not source is Dictionary or source.get("action","")!="lore_return":continue
		var args:Variant=source.get("args",{})
		if not args is Dictionary:return {}
		if args.get("choice","")!="log":continue
		var id:Variant=args.get("id","")
		if not doc_id.is_empty() or not id is String or not id.begins_with("return_"):return {}
		var serial:String=id.trim_prefix("return_")
		if serial.length()<6 or serial.length()>7:return {}
		for digit:int in serial.to_ascii_buffer():
			if digit<48 or digit>57:return {}
		if int(serial)<=0:return {}
		doc_id=id
	if doc_id.is_empty():return {}
	var heading:String="日常来信 "+doc_id+"："
	var body_prefix:String="顾客说货与预期不同。第 "
	var body_end:String=" 天截止。"
	var result:Dictionary={}
	for original:Variant in lines:
		if not original is String or not original.begins_with("日常来信 "):continue
		if not result.is_empty() or not original.begins_with(heading):return {}
		var body:String=original.substr(heading.length())
		if not body.begins_with(body_prefix) or not body.ends_with(body_end):return {}
		var due:String=body.trim_prefix(body_prefix).trim_suffix(body_end)
		if due.is_empty() or due.length()>7 or not due.is_valid_int() or str(int(due))!=due or int(due)<int(view.day):return {}
		# Break at the first original colon. Neither half changes the text.
		result={"id":doc_id,"line":original,"heading":original.left(heading.length()),"body":body}
	return result



# The original ShiftFold briefly hands us this same campaign/revision. The
# existing original returns letter always takes precedence on its own paper.
func _desk_day2_care_doc(view:Dictionary)->Dictionary:
	if _desk_day2_shift_fold.is_empty() or _desk_day2_shift_fold!=DeskFirstMorning.day2_care_authority(view):return {}
	var raw:String=DeskFirstMorning.day2_care_line(view,shop._launch_english())
	if raw.is_empty() or not face:return {}
	var left:String=""
	var right:String=""
	for i:int in range(1,raw.length()):
		var a:String=raw.substr(0,i).strip_edges()
		var b:String=raw.substr(i).strip_edges()
		if a.is_empty() or b.is_empty():continue
		if shop._launch_english() and raw.substr(i,1)!=" " and raw.substr(i-1,1)!=" ":continue
		if face.get_string_size(a,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x>250.0 or face.get_string_size(b,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x>250.0:continue
		left=a;right=b
		if raw.substr(i-1,1) in [".","。"]:break
	if left.is_empty() or right.is_empty():return {}
	return {"id":"pc_ch01.release.middle.care_aggregate","line":raw,"heading":left,"body":right,"morning_care":true}


func _prep_letter_mount()->void:
	if identity_readonly:return
	_prep_letter_tab=_prep_letter_button(PREP_LETTER_TAB,"PrepLoreLetterOpen","售后来信")
	_prep_letter_fold=_prep_letter_button(PREP_LETTER_FOLD,"PrepLoreLetterFold","合上来信")
	get_window().focus_exited.connect(_prep_letter_close)
	_prep_letter_sync()


func _prep_letter_button(bounds:Rect2,node_name:String,caption:String)->Button:
	var b:=Button.new()
	b.name=node_name
	b.text=caption
	b.accessibility_name=caption
	b.tooltip_text=caption
	b.clip_text=true
	b.focus_mode=FOCUS_ALL
	b.mouse_filter=MOUSE_FILTER_STOP
	b.mouse_default_cursor_shape=CURSOR_POINTING_HAND
	b.add_theme_font_override("font",face)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",CREAM)
	b.add_theme_color_override("font_hover_color",Color.WHITE)
	b.add_theme_color_override("font_focus_color",Color.WHITE)
	b.add_theme_stylebox_override("normal",shop._style(Color("#382d24"),GOLD))
	b.add_theme_stylebox_override("hover",shop._style(Color("#514131"),GOLD))
	b.add_theme_stylebox_override("focus",shop._style(Color.TRANSPARENT,AQUA))
	b.hide()
	add_child(b)
	b.position=bounds.position
	b.size=bounds.size
	b.focus_exited.connect(_prep_letter_focus_left)
	return b


func _prep_letter_available()->bool:
	if _prep_letter_doc.is_empty() or identity_readonly or night_rig or not prep or not is_instance_valid(_stage) or not _stage.closed:return false
	if v.get("phase","")!="settled" or v.get("exp",{}).get("life",{}).get("phase","")!="prep" or not visit.is_empty():return false
	if not is_instance_valid(shop) or shop.physical!=self or shop._lease_welcome_new or not shop.drag_uid.is_empty():return false
	if _prep_letter_doc.get("morning_care",false) and (_desk_care_live() or _desk_day2_shift_fold!=DeskFirstMorning.day2_care_authority(shop.core.view())):return false
	if not _stock_filter_idle() or stock_filter.pointer_owned() or not shop.group_select.is_empty() or _bunk_bottle_active():return false
	if owner_market.opened or copy_page or not standard_paper.is_empty() or not _familiar_paper().is_empty():return false
	if not amber_station.file_press.is_empty() or not str(amber_station.slots.get("shell","")).is_empty() or not str(amber_station.slots.get("fruit","")).is_empty():return false
	if not inlet.wf1_sample.is_empty() or not inlet.wf2_cup.is_empty():return false
	# No clipping or rewording fallback: both original lines must fit as-is.
	return face.get_string_size(_prep_letter_doc.heading,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x<=250.0 and face.get_string_size(_prep_letter_doc.body,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x<=250.0


func _prep_letter_active_button()->Button:
	return _prep_letter_fold if _prep_letter_is_open else _prep_letter_tab


func _prep_letter_sync(transfer_focus:=false)->void:
	if not is_instance_valid(_prep_letter_tab):return
	var allowed:bool=_prep_letter_available()
	var is_care:bool=bool(_prep_letter_doc.get("morning_care",false))
	var toggle_name:String="DeskMorningCareOpen" if is_care else "PrepLoreLetterOpen"
	var fold_name:String="DeskMorningCareFold" if is_care else "PrepLoreLetterFold"
	if str(_prep_letter_tab.name)!=toggle_name:
		_prep_letter_tab.name=toggle_name
		_prep_letter_tab.text=shop._front_word("晨报 · 鼠舍记账","Morning care note") if is_care else "售后来信"
		_prep_letter_tab.accessibility_name=_prep_letter_tab.text
		_prep_letter_tab.tooltip_text=_prep_letter_tab.text
	if str(_prep_letter_fold.name)!=fold_name:
		_prep_letter_fold.name=fold_name
		_prep_letter_fold.text=shop._front_word("合上","Fold") if is_care else "合上来信"
		_prep_letter_fold.accessibility_name=_prep_letter_fold.text
		_prep_letter_fold.tooltip_text=_prep_letter_fold.text
	if not allowed and (_prep_letter_is_open or not _prep_letter_press.is_empty()):
		_prep_letter_is_open=false
		_prep_letter_press.clear()
		_prep_letter_epoch+=1
		queue_redraw()
	_prep_letter_refocus=true
	_prep_letter_tab.visible=allowed and not _prep_letter_is_open
	_prep_letter_fold.visible=allowed and _prep_letter_is_open
	if transfer_focus and allowed:_prep_letter_active_button().grab_focus()
	_prep_letter_refocus=false


func _prep_letter_close(transfer_focus:=false)->void:
	if not _prep_letter_is_open and _prep_letter_press.is_empty():return
	_prep_letter_is_open=false
	_prep_letter_press.clear()
	_prep_letter_epoch+=1
	_prep_letter_sync(transfer_focus)
	queue_redraw()


func _prep_letter_focus_left()->void:
	if not _prep_letter_refocus:_prep_letter_close()


func _prep_letter_stamp(b:Button)->Dictionary:
	if not is_instance_valid(b) or not b.is_visible_in_tree() or b!=_prep_letter_active_button() or not _prep_letter_available():return {}
	return {"desk":get_instance_id(),"button":b.get_instance_id(),"day":int(v.day),"rev":int(v.rev),"epoch":_prep_letter_epoch,
		"open":_prep_letter_is_open,"doc_id":_prep_letter_doc.id,"whole_line":_prep_letter_doc.line}


func _prep_letter_release(b:Button,confirmed:bool)->void:
	var original:Dictionary=_prep_letter_press.duplicate()
	_prep_letter_press.clear()
	if not confirmed or original.is_empty() or original!=_prep_letter_stamp(b):return
	var keep_focus:bool=b.has_focus()
	_prep_letter_is_open=not _prep_letter_is_open
	_prep_letter_epoch+=1
	_prep_letter_sync(keep_focus)
	queue_redraw()


func _prep_letter_input(e:InputEvent)->bool:
	if not is_instance_valid(_prep_letter_tab):return false
	if not (e is InputEventMouseButton or e is InputEventKey):return false
	_prep_letter_sync()
	var active:Button=_prep_letter_active_button()
	if e is InputEventMouseButton:
		var local:Vector2=get_global_transform_with_canvas().affine_inverse()*e.position
		var bounds:Rect2=PREP_LETTER_FOLD if _prep_letter_is_open else PREP_LETTER_TAB
		var on_button:bool=active.is_visible_in_tree() and bounds.has_point(local)
		if e.button_index==MOUSE_BUTTON_LEFT:
			if not e.pressed:
				if not _prep_letter_pointer_owned:return false
				_prep_letter_pointer_owned=false
				_prep_letter_release(active,on_button and active.has_focus() and _prep_letter_key_owned==0)
				return true
			# A new physical down is not the old discarded release. Normal
			# outside clicks continue unchanged, even if a prior drag was lost.
			_prep_letter_pointer_owned=false
			if on_button:
				_prep_letter_pointer_owned=true
				_prep_letter_press=_prep_letter_stamp(active) if _prep_letter_key_owned==0 else {}
				active.grab_focus()
				return true
		if e.pressed and (not _prep_letter_is_open or not PREP_LETTER_PAPER.has_point(local)):
			_prep_letter_close()
		return false
	if e.keycode==KEY_ESCAPE and _prep_letter_escape_owned:
		if not e.pressed:
			_prep_letter_escape_owned=false
			return true
		if e.echo:return true
		_prep_letter_escape_owned=false
	if not e.pressed:
		if _prep_letter_key_owned==0 or e.keycode!=_prep_letter_key_owned:return false
		_prep_letter_key_owned=0
		_prep_letter_release(active,active.has_focus() and not _prep_letter_pointer_owned)
		return true
	# After a window loses a physical key-up, the next fresh down is
	# not part of the cancelled stroke. Its old stamp is never re-used.
	if not e.echo and e.keycode==_prep_letter_key_owned:
		_prep_letter_key_owned=0
		_prep_letter_press.clear()
	var has_paper_focus:bool=active.is_visible_in_tree() and active.has_focus()
	if has_paper_focus and e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:
		if not e.echo and _prep_letter_key_owned==0:
			_prep_letter_key_owned=e.keycode
			_prep_letter_press=_prep_letter_stamp(active) if not _prep_letter_pointer_owned else {}
		return true
	if has_paper_focus and _prep_letter_is_open and e.keycode==KEY_ESCAPE:
		if not e.echo:
			_prep_letter_escape_owned=true
			_prep_letter_close(true)
		return true
	if not e.echo and e.keycode not in [KEY_SHIFT,KEY_CTRL,KEY_ALT,KEY_META,KEY_TAB]:
		_prep_letter_close()
	return false


func _draw_prep_letter()->void:
	if not _prep_letter_is_open or not is_instance_valid(_prep_letter_fold) or not _prep_letter_fold.is_visible_in_tree():return
	draw_rect(PREP_LETTER_PAPER,Color("#332b24"))
	draw_rect(PREP_LETTER_PAPER,Color("#a99070"),false,1)
	var heading:String=shop._front_word("晨报 · 鼠舍","Morning care") if _prep_letter_doc.get("morning_care",false) else "售后来信"
	_words(heading,354,174,141,14,GOLD,false)
	_words(_prep_letter_doc.heading,355,195,250,14,CREAM,false)
	_words(_prep_letter_doc.body,355,211,250,14,CREAM,false)


func _bunk_paper_stamp()->Dictionary:
	if not _bunk_room_clear() or int(v.get("rev",-1))!=int(shop.core.state.get("rev",-2)):return {}
	return original_vendor_scope(v)

# Every actionable stamp is sampled again at release/key activation. The
# open paper is tied to the ticket instance, not copied into Core or saves.
func _standard_subject(scope:Dictionary)->Dictionary:
	if scope.is_empty():return {}
	return {"day":scope.day,"visit":scope.visit,"ticket":scope.ticket,"uid":scope.uid}

func _standard_open(scope:Dictionary)->bool:
	return not scope.is_empty() and standard_paper==_standard_subject(scope)

func _standard_idle()->bool:
	return held.is_empty() and not spinning and not _receiving() and not gesture.hide_incoming() and not gesture.cover_dialog() and not _compact_active() and not _paid_active() and not is_instance_valid(folio) and not _bunk_bottle_active() and not rig.active() and not inlet.opened and not inlet.active() and inlet.draining=="" and not amber_station.carrying and not stock_filter.pointer_owned() and not copy_page and not _civic_show() and not _staff_show() and not _permit_show() and not owner_market.opened

func _standard_key(key:String)->bool:
	return key.begins_with("standard/") or key in ["handle","bell","close","knob"]

func _standard_stamp(key:String)->Dictionary:
	if not _standard_key(key) or not is_instance_valid(shop) or shop.physical!=self or shop.menu_visible or not shop.detail_mode.is_empty():return {}
	var basis:=standard_counter_offer(v)
	if basis.is_empty() or basis!=standard_counter_offer(shop.core.view()) or not _standard_idle():return {}
	var opened:=_standard_open(basis)
	match key:
		"standard/open":
			if opened or not _bunk_room_clear():return {}
		"standard/fold":
			if not opened:return {}
		"standard/return":
			if not opened or not staged.has(basis.uid):return {}
		"handle","knob":
			if not opened or staged.size()!=1 or not staged.has(basis.uid):return {}
		"bell":
			if not opened or not staged.is_empty():return {}
		"close":
			if not staged.is_empty():return {}
		_:
			return {}
	return {"key":key,"basis":basis,"open":opened,"epoch":standard_epoch,"bay":page,
		"slot":staged.get(basis.uid,{}).duplicate(true),"bid":bid,"fair":fair}

func _standard_fold()->void:
	if not staged.is_empty() or not held.is_empty():_cancel()
	standard_paper.clear()
	standard_press.clear()
	standard_epoch+=1
	queue_redraw()

func _standard_ask(scope:Dictionary)->int:
	if scope.is_empty():return 0
	# Same payable amount as Core trade: current agreed price only for
	# this exact original UID; otherwise the untouched public quote.
	if visit.get("quote_uid","")==scope.uid and int(visit.get("agreed",0))>0:return int(visit.agreed)
	return shop.core.public_quote(str(scope.uid))

func _standard_draw(scope:Dictionary)->void:
	var en:bool=shop._launch_english()
	if not _standard_open(scope):
		if _bunk_room_clear():_tag(STANDARD_SLIP_TAB,"Open original slip" if en else "打开原交易单",Color("#526b76"),"standard/open")
		return
	draw_rect(STANDARD_SLIP_BAY,Color("#192824"))
	draw_rect(STANDARD_SLIP_BAY,Color("#9d9b6e"),false,2)
	draw_line(Vector2(759,121),Vector2(933,121),Color("#68664c"),1)
	_words("ORIGINAL SUPPLY SLIP" if en else "预约供货 · 原交易单",759,114,175,14,GOLD)
	var thermal:bool=scope.get("variant","")=="seasonal_thermal"
	var english_seller:String="Lai Ru" if thermal else "Xie Run"
	_words(("Slip %s · %s" if en else "原票 %s · %s")%[scope.ticket,english_seller if en else visit.npc_name],758,141,178,13,AQUA)
	_words("%s · %d×%d"%[visit.item.get("en" if en else "name",""),int(visit.item.w),int(visit.item.h)],758,164,178,14)
	var held_title:bool=staged.has(scope.uid)
	_words(("Placed, not paid" if en else "已暂摆 · 尚未扣款") if held_title else ("Still the seller's" if en else "原件仍属来客"),758,184,178,13,AQUA)
	_words(("Payable %d C" if en else "当前应付 %d C")%_standard_ask(scope),758,206,178,15,GOLD)
	if held_title and bid!=fair:
		_words(("Proposed %d C" if en else "拟报价 %d C")%bid,758,228,178,13,AQUA)
	elif int(v.cash)<_standard_ask(scope):
		_words("Not enough cash" if en else "现款不足 · 不扣款",758,228,178,13,HOT)
	else:
		_words("Use a free stock slot" if en else "放入实际空格，再结账",758,228,178,13,AQUA)
	_tag(STANDARD_SLIP_FOLD,"Fold slip" if en else "合上原单",Color("#526b76"),"standard/fold")
	if held_title:_tag(STANDARD_SLIP_RETURN,"Return item" if en else "原件归位",Color("#526b76"),"standard/return")

func _original_vendor_identity()->void:
	# Real original seller, same stage/slide and stencil; never borrow another face.
	var x:=481.0+roundf(52.0*(1.0-slide)*(1.0-slide))
	var bunk:=not bunk_counter_scope(v).is_empty()
	var offer:Dictionary=standard_counter_offer(v)
	var standard:bool=not offer.is_empty()
	draw_texture_rect(_actor_photo(str(visit.npc)),Rect2(x-60,44,120,131),false)
	var card: String="衡石 · 预约供货" if bunk else (str(visit.npc_name)+" · 预约来货" if standard else "赖茹 · 预约来货")
	if shop._launch_english():card="Booked supply"
	_words(card,int(x)-62,161,124,12,AQUA)

func _owner_market_present()->bool:
	if prep or night_rig or not shop.detail_mode.is_empty() or shop.menu_visible or v.get("phase","")!="open":return false
	if not v.get("exp",{}).get("market",{}).get("owner",false):return false
	if not _civic_case().is_empty():return false
	if visit.get("side","") not in ["","offers","seeks"] or visit.has("ticket") or visit.has("registry") or visit.has("second_bottle") or visit.get("commission",false):return false
	if _receiving() or gesture.hide_incoming() or _permit_show() or _staff_show() or is_instance_valid(folio) or _compact_active() or _paid_active() or _portable_live():return false
	if is_instance_valid(courier_board) and courier_board.visible:return false
	if inlet.opened or inlet.active() or rig.active() or amber_station.carrying or stock_filter.pointer_owned():return false
	# Never allow a contract to remove a title still held or staged on our mat.
	return held.is_empty() and staged.is_empty() and not spinning and shop.group_select.is_empty() and _familiar_paper().is_empty()

func _familiar_live()->bool:
	return visit.get("side","")==Familiar.SIDE

func _familiar_paper()->Dictionary:
	if not is_instance_valid(shop) or prep or night_rig or inlet.opened or inlet.active() or rig.active() or amber_station.carrying or _receiving() or gesture.hide_incoming():return {}
	if not shop.detail_mode.is_empty() or shop.menu_visible or stock_filter.pointer_owned() or _portable_live() or not portable_press.is_empty():return {}
	if not visit.is_empty() and not _familiar_live():return {}
	if _permit_show() or _staff_show() or _compact_active() or _paid_active() or is_instance_valid(folio):return {}
	if is_instance_valid(courier_board) and courier_board.visible:return {}
	var q:Dictionary=v.get("familiar_desk",{})
	if q.get("person")!=Familiar.PERSON:return {}
	if _familiar_live() and q.get("visit_id")!=visit.get("id"):return {}
	return q

func _familiar_tag(q:Dictionary,uid:String="")->Dictionary:
	return {"rev":int(v.rev),"case_id":q.get("case_id",""),"visit_id":q.get("visit_id",""),"uid":uid}

func _familiar_ready(q:Dictionary)->bool:
	var id:String=str(familiar_draft.get("uid",""))
	return not id.is_empty() and familiar_draft==_familiar_tag(q,id) and staged.has(id)

func _familiar_right(q:Dictionary)->String:
	if q.get("state","") in ["invite_first","invite_return"] and held.is_empty() and staged.is_empty():return "familiar_invite"
	if q.get("state","")=="first" and _familiar_ready(q):return "familiar_counter"
	return ""

func _familiar_stage(uid:String)->void:
	var q:=_familiar_paper()
	var en:bool=shop._launch_english()
	if not q.get("state","") in ["first","return"] or familiar_gesture!=_familiar_tag(q,uid):return
	var row:Dictionary=items.get(uid,{})
	var self_stock:bool=v.items.any(func(i:Dictionary)->bool:return i.uid==uid)
	if not self_stock or row.get("def")!=Familiar.SKU or uid in visitors or uid in v.get("display",[]) or row.has("pile") or row.get("reserved",false) or int(row.get("quantity",1))!=1 or (q.state=="return" and (q.get("missing",true) or q.get("uid")!=uid)):
		_message("That isn't the original for this visit." if en else "不符合这次约定，已放回。",true)
		return
	if not staged.is_empty() and not staged.has(uid):
		_message("Put the first item back." if en else "请先把台面原包放回。",true)
		return
	staged[uid]={}
	familiar_draft=_familiar_tag(q,uid)
	_message(("On the mat · not sold" if en else "原包暂摆 · 尚未交易") if q.state=="return" else ("On the mat · not booked" if en else "热食包暂摆 · 尚未记约"))

func _familiar_execute(key:String)->void:
	var q:=_familiar_paper()
	if q.is_empty() or shop.core.public_familiar_return()!=q:return
	var payload:Dictionary={"case_id":q.case_id}
	var command:=""
	var en:bool=shop._launch_english()
	if key=="familiar_invite" and _familiar_right(q)==key:
		payload["expected_visit"]=q.visit_id
		command="familiar_enter"
	elif _familiar_live() and key=="familiar_leave":
		command="familiar_leave"
	elif _familiar_live() and key in ["familiar_confirm","familiar_counter"]:
		if not _familiar_ready(q):
			_message("Bring the agreed original first." if en else "请把符合本次约定的原包放上台。",true)
			return
		payload["uid"]=familiar_draft.uid
		if q.state=="first":
			payload["choice"]="counter" if key=="familiar_counter" else "anchor"
			command="familiar_book"
		elif q.state=="return" and key=="familiar_confirm" and not q.get("missing",true) and int(q.get("price",0))>0:
			payload["expected_price"]=int(q.price)
			command="familiar_sell"
	if command.is_empty():return
	var result:=_send(command,payload)
	if not result.ok:return
	staged.clear()
	familiar_draft.clear()
	familiar_gesture.clear()
	familiar_press.clear()
	held=""
	match str(result.code):
		"FAMILIAR_FIRST":_message("Jiang Lan · no payment." if en else "江阑到柜 · 今天只记约。")
		"FAMILIAR_BOOKED":_message(Familiar.words("booked",false,en))
		"FAMILIAR_RETURN":_message("Jiang Lan is back." if en else "江阑按约回柜。")
		"FAMILIAR_LEFT":_message("No sale at this window." if en else "本次没有交易。")
		"FAMILIAR_SOLD":
			var declared:Dictionary={} if result.events.size()!=1 else result.events[0]
			var amount:int=int(payload.get("expected_price",0))
			if declared.get("uid")==payload.get("uid") and declared.get("followup")==q.case_id and declared.get("credits")==amount and declared.get("direction")=="sell" and v.get("receipts",[]).count(declared)==1:
				_message(("Original sold · +%d C" if en else "原包已交付 · 实收 %d C")%amount)

func _familiar_draw()->void:
	var q:=_familiar_paper()
	var key:=_familiar_right(q)
	var en:bool=shop._launch_english()
	if key=="familiar_invite":
		var title:String=("Invite Jiang Lan" if en else "请江阑到柜") if q.state=="invite_first" else ("Invite Jiang Lan back" if en else "请江阑按约回柜")
		_tag(FAMILIAR_BUTTON,title,Color("#476554"),key)
	elif key=="familiar_counter":
		_tag(FAMILIAR_BUTTON,"Suggest a higher price" if en else "提个高价再记约",Color("#625537"),key)
		_words(("Book at %d C · no pay" if en else "按 %d C 记约 · 不收付")%int(q.anchor),755,286,182,12,AQUA)
	elif q.get("state","")=="return":
		if q.get("missing",true):_words("Original unavailable" if en else "原包不在可交仓位",755,266,184,14,HOT)
		elif _familiar_ready(q):_words(("Original · %d C" if en else "同号原包 · %d C")%int(q.price),755,266,184,14,AQUA)

func _familiar_identity_card()->void:
	# A nameplate, not a borrowed face or a false character animation.
	var paper:=Rect2(407,73,147,85)
	draw_rect(paper,Color("#172832"))
	draw_rect(paper,Color("#af966e"),false,2)
	_words("JIANG LAN" if shop._launch_english() else "江阑",417,113,126,19,GOLD)
	_words("Counter appointment" if shop._launch_english() else "同柜接洽",417,139,126,13,AQUA)

func _permit_live()->bool:
	return visit.get("side","")==Permit.SIDE

func _permit_ready()->bool:
	return not _receiving() and not gesture.hide_incoming()

func _permit_tab()->bool:
	return not prep and visit.is_empty() and not inlet.opened and not v.get("shop_permit",{}).is_empty() and _permit_ready()

func _permit_show()->bool:
	return _permit_live() or (_permit_tab() and permit_sheet)

func _permit_action_text(p:Dictionary)->String:
	var en:bool=shop._launch_english()
	if _permit_live():
		if not permit_sheet:return "Read price slip" if en else "查看当前价签"
		return ("Pay %d C · Issue" if en else "实付 %d C · 领证")%int(p.fee)
	if p.state=="ready":return "Invite clerk" if en else "请登记员到柜"
	if p.state=="issued":return "Paper issued" if en else "纸证已发"
	return "Not yet available" if en else "等候合法班次"

func _permit_act(key:String)->void:
	var p:Dictionary=v.get("shop_permit",{})
	var en:bool=shop._launch_english()
	if p.is_empty():return
	if key=="permit_tab":
		permit_sheet=not permit_sheet
		queue_redraw()
		return
	if key=="permit_hide":
		permit_sheet=false
		queue_redraw()
		return
	if not _permit_ready():return
	if key=="permit_read":
		permit_sheet=true
		queue_redraw()
		return
	if key=="permit_idle":return
	var r:=_send(key,{"docket":p.docket,"price_id":p.price_id})
	match r.code:
		"PERMIT_IN_WINDOW":
			permit_sheet=false
			_message("The clerk is at the window." if en else "登记员已到柜 · 请先看价签。")
		"PERMIT_LEFT":
			permit_sheet=false
			_message("Deferred. Nothing paid." if en else "本班未办 · 0 C，营业照常。")
		"PERMIT_ISSUED":
			permit_sheet=true
			_message(("Paid %d C. Paper issued." if en else "实付 %d C · 普通营业纸证已发。")%int(r.events[0].amount))
		"PERMIT_NO_CASH":
			_message("Not enough credits. Nothing paid." if en else "余额不足 · 未扣款，没发证。",true)
		_:
			_message("Not ready. Nothing paid." if en else "此刻不能办理 · 未扣款。",true)

func _permit_draw()->void:
	var p:Dictionary=v.get("shop_permit",{})
	if p.is_empty():return
	var en:bool=shop._launch_english()
	if _permit_tab():
		_tag(PERMIT_TAB,"Permit paper" if en else "营业许可纸",Color("#4c665b"),"permit_tab")
	if not _permit_show():return
	draw_rect(PERMIT_BAY,Color("#25373a"))
	draw_rect(PERMIT_BAY,Color("#b39b68"),false,2)
	var title:="Shop permit" if en else "普通营业许可"
	if p.state=="issued":title="Issued permit" if en else "普通营业证 · 已发"
	_words(title,756,99,181,16,GOLD)
	var line:String=p.docket
	var foot:="Trade remains open" if en else "未办仍可营业"
	if p.state=="issued":
		line=p.document.id
		foot=("Paid %d C · B-17" if en else "实付 %d C · 本店持证")%int(p.document.amount)
	elif _permit_live() and permit_sheet:
		line=("Fixed charge: %d C" if en else "登记价签：%d C")%int(p.fee)
		foot="You decide; reading is free." if en else "核对价签，确认才扣款"
	elif _permit_live():
		line="Clerk at the window" if en else "季归 · 营业登记员"
	elif p.state=="waiting":
		line=("From day %d" if en else "最早第 %d 日班末")%int(p.next_day)
	_words(line,757,124,178,13,CREAM)
	_words(foot,756,148,181,12,AQUA)
	if p.state in ["ready","live"]:
		_tag(PERMIT_ACTION,_permit_action_text(p),Color("#526a5d"),_control(PERMIT_ACTION.get_center()))
	_tag(PERMIT_BACK,("Later" if en else "暂不办理") if _permit_live() else ("Close paper" if en else "合上纸页"),Color("#654d43"),"permit_leave" if _permit_live() else "permit_hide")

func _civic_case()->Dictionary:
	var row:Dictionary=v.get("civic_review_case",{})
	if row.get("officer")!="civic_duty_reviewer" or row.get("state","") not in ["ready","live"]:return {}
	if str(row.get("visit_id","")).is_empty() or row.visit_id!=visit.get("id",""):return {}
	return row

func _civic_tab()->bool:
	return not prep and not night_rig and _permit_ready() and not _permit_show() and not _staff_show() and not inlet.opened and not _portable_live() and not _compact_active() and not _paid_active() and not is_instance_valid(folio) and not _civic_case().is_empty()

func _civic_show()->bool:
	return civic_sheet and _civic_tab()

func _civic_keys(at:Vector2)->String:
	if not _civic_tab():return ""
	if CIVIC_TAB.has_point(at):return "civic_paper"
	if not civic_sheet or not STAFF_BAY.has_point(at):return ""
	if _civic_can_book():
		if CIVIC_ONLY_CLOSE.has_point(at):return "civic_submit"
		if CIVIC_BOOK_COPY.has_point(at):return "civic_book"
	elif STAFF_ACTION.has_point(at):return "civic_submit"
	if STAFF_HIDE.has_point(at):return "civic_fold"
	return "civic_idle"

func _civic_tag(key:String)->Dictionary:
	var row:=_civic_case()
	if row.is_empty() or not _civic_tab():return {}
	return {"key":key,"rev":int(v.rev),"case":str(row.case_id),"visit":str(row.visit_id),
		"token":str(row.token_id),"subject":str(row.subject_id),"receipt":str(row.original_receipt)}

func _civic_act(key:String)->void:
	if not _civic_tab():return
	if key=="civic_paper" or key=="civic_fold":
		civic_sheet=not civic_sheet if key=="civic_paper" else false
		queue_redraw()
		return
	if key not in ["civic_submit","civic_book"] or not _civic_show() or int(v.rev)!=int(shop.core.state.rev):return
	if key=="civic_book" and not _civic_can_book():return
	var row:=_civic_case()
	var en:bool=shop._launch_english()
	var action:="civic_review_request" if row.state=="ready" else "civic_review_close"
	if key=="civic_book":action="civic_copy_book_close"
	var prior_toast:String=shop.toast
	var result:=_send(action,{"case_id":row.case_id,"visit_id":row.visit_id,"token_id":row.token_id,
		"subject_id":row.subject_id,"original_receipt":row.original_receipt,"basis":"original_c2_paper"})
	if result.code=="CIVIC_REVIEW_ARRIVED":
		_message("Civic reviewer at the side window. Trade stays open." if en else "治安值班核对员已到侧窗 · 原客照常交易。")
	elif result.code=="CIVIC_COPY_BOOKED":
		var saved:bool=shop.toast==prior_toast
		_message(("Review closed. Pick up the copy tomorrow." if en else "原案核对已结束。明天可来领副联。") if saved else
			("Copy booked. Auto-save failed; try F5." if en else "已约副联，但自动存档失败。可用 F5 手动存档。"),not saved)
	elif result.code=="CIVIC_REVIEW_CLOSED":
		_message("Paper review closed. The guest stays." if en else "同号纸联已核结 · 原客仍在。")

func _civic_draw()->void:
	if not _civic_tab():return
	var en:bool=shop._launch_english()
	_tag(CIVIC_TAB,"Civic review slip" if en else "治安纸联复核",Color("#496276"),"civic_paper")
	if not _civic_show():return
	var row:=_civic_case()
	draw_rect(STAFF_BAY,Color("#243549"))
	draw_rect(STAFF_BAY,Color("#a4b6b8"),false,2)
	_words("Civic desk · original case" if en else "治安值班台 · 原案",757,99,178,14,GOLD)
	_words(str(row.case_id),757,119,178,11,CREAM)
	_words("Review only · no payment" if en else "只核原联 · 不收费",757,144,178,12,AQUA)
	var action_text:="Invite reviewer" if en else "请核对员到侧窗"
	if row.state=="live":action_text="Finish this review" if en else "结束同号复核"
	if _civic_can_book():
		_tag(CIVIC_ONLY_CLOSE,"Close only" if en else "仅结束",Color("#4a665c"),"civic_submit")
		_tag(CIVIC_BOOK_COPY,"Close + copy" if en else "结束·留联",Color("#526b76"),"civic_book")
	else:_tag(STAFF_ACTION,action_text,Color("#4a665c"),"civic_submit")
	_tag(STAFF_HIDE,"Fold paper" if en else "合上纸页",Color("#67543f"),"civic_fold")

func _civic_set_pose(progress:float)->void:
	civic_pose=progress
	queue_redraw()

func _civic_sync()->void:
	var row:=_civic_case()
	var next:=str(row.get("visit_id","")) if row.get("state","")=="live" else ""
	var primary:=str(visit.get("id",""))
	if not civic_initialized:
		civic_initialized=true
		civic_goal_scope=next
		civic_visual_scope=next
		_civic_set_pose(0.0 if next.is_empty() else 1.0)
		return
	if row.is_empty():civic_sheet=false
	if next==civic_goal_scope:
		# Ordinary ledger refresh does not replay either visual transition.
		if next.is_empty() and not civic_visual_scope.is_empty() and civic_visual_scope!=primary:
			if civic_tween:civic_tween.kill()
			civic_visual_scope=""
			_civic_set_pose(0.0)
		return
	civic_goal_scope=next
	if civic_tween:civic_tween.kill()
	if next.is_empty() and (civic_visual_scope!=primary or prep or night_rig):
		civic_visual_scope=""
		_civic_set_pose(0.0)
		return
	civic_tween=create_tween()
	if not next.is_empty():
		civic_visual_scope=next
		civic_tween.tween_method(_civic_set_pose,0.0,1.0,.24)
	else:
		civic_tween.tween_method(_civic_set_pose,civic_pose,0.0,.21)
		civic_tween.tween_callback(func():civic_visual_scope="")

var side_actors:Dictionary={}
func _actor_photo(key:String)->Texture2D:
	if not side_actors.has(key):
		var photo:=preload("res://src/cutout.gd").new()
		add_child(photo)
		photo.portrait(key)
		side_actors[key]=photo
	return side_actors[key].get_texture()
func _civic_actor()->void:
	if civic_pose<=0.0 or civic_visual_scope!=visit.get("id","") or prep or night_rig or not _permit_ready():return
	var dims:=Vector2(78.0,112.0)
	var at:=Vector2(CIVIC_WORLD.get_center().x-dims.x*.5+(1.0-civic_pose)*20.0,CIVIC_WORLD.end.y-dims.y)
	draw_texture_rect(_actor_photo("civic_inspector"),Rect2(at,dims),false,Color(1.0,1.0,1.0,civic_pose))
	if civic_pose>.83:
		_words("Civic reviewer" if shop._launch_english() else "治安核对员",566,75,84,11,AQUA)

func _civic_can_book()->bool:
	return _civic_case().get("state","")=="live" and v.get("civic_copy",{}).is_empty() and held.is_empty() and staged.is_empty() and not spinning and not _receiving() and not gesture.hide_incoming()

func _copy_slot_open()->bool:
	if not is_instance_valid(shop) or v.is_empty() or prep or night_rig or shop.menu_visible or shop.detail_mode!="":return false
	if v.get("civic_copy",{}).get("state","") not in ["ready","live"]:return false
	if not _civic_case().is_empty() or owner_market.opened or _permit_show() or _staff_show():return false
	if not _familiar_paper().is_empty() or is_instance_valid(folio) or _compact_active() or _paid_active() or _portable_live():return false
	if is_instance_valid(courier_board) and courier_board.visible:return false
	if _receiving() or gesture.hide_incoming() or gesture.cover_dialog() or inlet.opened or inlet.active() or inlet.draining!="":return false
	if rig.active() or amber_station.carrying or stock_filter.pointer_owned() or not portable_press.is_empty():return false
	return held.is_empty() and staged.is_empty() and not spinning and shop.group_select.is_empty()

func _copy_keys(at:Vector2)->String:
	if not _copy_slot_open():return ""
	if not copy_page:return "copy_slip_tab" if COPY_TAB.has_point(at) else ""
	if not STAFF_BAY.has_point(at):return ""
	if COPY_FOLD.has_point(at):return "copy_slip_hide"
	if _copy_present() and copy_presented==copy_session and COPY_CLAIM.has_point(at):return "copy_slip_claim"
	if v.civic_copy.state=="ready" and COPY_CALL.has_point(at):return "copy_slip_enter"
	return "copy_slip_blank"

func _copy_present()->bool:
	var row:Dictionary=v.get("civic_copy",{})
	return row.get("state","")=="live" and not copy_session.is_empty() and row.get("session_id","")==copy_session

func _copy_stamp(key:String)->Dictionary:
	var row:Dictionary=v.get("civic_copy",{})
	if not _copy_slot_open() or row.is_empty():return {}
	return {"key":key,"panel":copy_scope,"rev":int(v.rev),"service":row.service_id,
		"receipt":row.original_receipt,"session":row.get("session_id",""),"host":visit.get("id","")}

func _copy_close(refresh_view:=true)->void:
	if not copy_page and copy_session.is_empty() and copy_press.is_empty():return
	if copy_session!="" and is_instance_valid(shop):
		shop.core.retire_civic_copy_view(copy_session)
	copy_session=""
	copy_presented=""
	if copy_page:
		copy_scope+=1
		copy_page=false
	copy_press.clear()
	if refresh_view and is_instance_valid(shop) and v.has("civic_copy"):
		var live:Dictionary=shop.core.view().get("civic_copy",{})
		if live.is_empty():v.erase("civic_copy")
		else:v["civic_copy"]=live
	queue_redraw()

func _copy_act(key:String)->void:
	if not _copy_slot_open():return
	if key=="copy_slip_tab":
		if copy_page:_copy_close()
		else:
			copy_page=true
			copy_scope+=1
			queue_redraw()
		return
	if not copy_page:return
	if key=="copy_slip_hide":
		_copy_close()
		return
	if key not in ["copy_slip_enter","copy_slip_claim"]:return
	var row:Dictionary=v.civic_copy
	if key=="copy_slip_claim" and (not _copy_present() or copy_presented!=copy_session):return
	if key=="copy_slip_enter" and row.state!="ready":return
	var args:={"rev":int(v.rev),"visit":visit.get("id",""),"service_id":row.service_id,"original_receipt":row.original_receipt}
	var command:="civic_copy_enter"
	if key=="copy_slip_claim":
		command="civic_copy_claim"
		args["session_id"]=copy_session
	var result:Dictionary=shop.core.apply(command,args)
	var public:Dictionary=shop.core.view()
	if public.has("civic_copy"):v["civic_copy"]=public.civic_copy
	var en:bool=shop._launch_english()
	if not result.ok:
		_message(shop._explain(str(result.code)),true)
		if v.get("civic_copy",{}).get("state","") not in ["ready","live"]:_copy_close(false)
		return
	if result.code=="CIVIC_COPY_ARRIVED":
		copy_session=str(v.civic_copy.get("session_id",""))
		copy_presented=""
		_message("The reviewer is at the side window." if en else "核对员已到侧窗。核对案号后，可以领副联。")
	elif result.code=="CIVIC_COPY_RECEIVED":
		var saved:bool=shop._save(0,false)
		_copy_close(false)
		_refresh(public)
		_message(("Counter copy collected. The original stays on file." if en else "副联已领，原封联仍在档案。") if saved else
			("Collected. Auto-save failed; try F5." if en else "副联已领，但自动存档失败。可用 F5 手动存档。"),not saved)

func _copy_pointer(event:InputEventMouseButton)->bool:
	var key:=_copy_keys(event.position)
	if not event.pressed and not copy_press.is_empty():
		var prior:=copy_press.duplicate()
		copy_press.clear()
		if event.button_index==MOUSE_BUTTON_LEFT and key!="" and prior==_copy_stamp(key):_copy_act(key)
		return true
	if not event.pressed:return false
	if key.is_empty():
		if copy_page and event.pressed:_copy_close()
		return false
	cursor=event.position
	if event.pressed:
		if event.button_index==MOUSE_BUTTON_RIGHT and copy_page:_copy_close()
		elif event.button_index==MOUSE_BUTTON_LEFT:copy_press=_copy_stamp(key)
	queue_redraw()
	return true

func _copy_draw()->void:
	if not _copy_slot_open():return
	var en:bool=shop._launch_english()
	if not copy_page:
		_tag(COPY_TAB,"Copy" if en else "副联",Color("#526b76"),"copy_slip_tab")
		return
	var row:Dictionary=v.civic_copy
	var present:=_copy_present()
	draw_rect(STAFF_BAY,Color("#243549"))
	draw_rect(STAFF_BAY,Color("#a4b6b8"),false,2)
	_words("Counter copy" if en else "留一份副联",757,100,119,14,GOLD)
	_words(str(row.case_id),757,120,178,10,CREAM)
	_words(("Check the case number." if en else "对上号就能领。") if present else ("No fee. Trade stays open." if en else "只领本店副联 · 不收费"),757,144,178,12,AQUA)
	_tag(COPY_FOLD,"Fold" if en else "合上",Color("#67543f"),"copy_slip_hide")
	if row.state=="ready":
		_tag(COPY_CALL,"Call reviewer" if en else "请核对员到侧窗",Color("#4a665c"),"copy_slip_enter")
	if present:
		var dims:=Vector2(78.0,112.0)
		var at:=Vector2(CIVIC_WORLD.get_center().x-dims.x*.5,CIVIC_WORLD.end.y-dims.y)
		draw_texture_rect(_actor_photo("civic_inspector"),Rect2(at,dims),false)
		_words("Civic reviewer" if en else "治安核对员",566,75,84,11,AQUA)
		_tag(COPY_CLAIM,"Collect copy" if en else "领取副联",Color("#4a665c"),"copy_slip_claim")
		# Only the same live session may claim after this actor+button draw pass.
		copy_presented=copy_session

func _staff_tab()->bool:
	if civic_sheet or v.get("civic_review_case",{}).get("state","")=="live":return false
	# Closed paper is archival. The local live booth sheet never carries a
	# different guest's completed case onto the next customer's window.
	var p:Dictionary=v.get("staff_desk",{})
	if p.get("state","") not in ["ready","live"] or p.get("visit_id","")=="" or p.visit_id!=visit.get("id",""):return false
	return not prep and not night_rig and not inlet.opened and not visit.is_empty() and visit.get("side","") in ["offers","seeks"] and not visit.get("commission",false) and not visit.has("ticket") and not visit.has("registry") and not visit.has("second_bottle") and not _permit_tab() and not _permit_show() and not _compact_active() and not _paid_active() and not is_instance_valid(folio) and not v.get("staff_desk",{}).is_empty() and _permit_ready()

func _staff_show()->bool:
	return staff_sheet and _staff_tab()

func _staff_actor_on()->bool:
	var p:Dictionary=v.get("staff_desk",{})
	return p.get("state","")=="live" and p.get("visit_id","")!="" and p.visit_id==visit.get("id","") and not prep and not night_rig and _permit_ready()

func _staff_act(key:String)->void:
	if not _staff_tab():return
	var p:Dictionary=v.staff_desk
	var mode:String=p.state
	var en:bool=shop._launch_english()
	match key:
		"staff_tab":staff_sheet=not staff_sheet
		"staff_hide":staff_sheet=false
		"staff_clasp":staff_check_clasp=mode=="ready"
		"staff_route":staff_check_route=mode=="ready"
		"staff_submit":
			if not _staff_show():return
			var verb:=""
			if mode=="live":verb="archive_staff_end"
			elif mode=="ready" and staff_check_clasp and staff_check_route:verb="archive_staff_request"
			if verb.is_empty():return
			var r:=_send(verb,{"case_id":p.case_id,"visit_id":p.visit_id,"token_id":p.token_id,"subject_id":p.subject_id,
				"basis":"manual_paper_recheck","clasp":p.clasp,"waypoint":p.waypoint})
			if r.code=="CS2_STAFF_PRESENT":
				_message("Archivist here. Trade continues." if en else "档案员已到侧窗 · 原交易继续。")
			elif r.code=="CS2_STAFF_FINISHED":
				_message("Paper review ended. Guest stays." if en else "已结束纸面复核 · 本客仍可交易。")
			elif not r.ok:
				_message("This original is no longer eligible." if en else "原联或到柜状态已变；未叫新访客。",true)
	queue_redraw()

func _staff_controls(p:Vector2)->String:
	if not _staff_tab():return ""
	if STAFF_TAB.has_point(p):return "staff_tab"
	if not _staff_show() or not STAFF_BAY.has_point(p):return ""
	if STAFF_HIDE.has_point(p):return "staff_hide"
	var stage:String=v.staff_desk.state
	if stage=="ready":
		if STAFF_CLASP.has_point(p):return "staff_clasp"
		if STAFF_ROUTE.has_point(p):return "staff_route"
	if STAFF_ACTION.has_point(p) and (stage=="live" or (stage=="ready" and staff_check_clasp and staff_check_route)):
		return "staff_submit"
	return "staff_idle"

func _staff_actor()->void:
	if not _staff_actor_on():return
	# The decorative side aperture is not an input surface. This layer is
	# between the station background and the original unchanged customer.
	var factor:=minf(STAFF_WORLD.size.x/ARCHIVE_CLERK.get_width(),STAFF_WORLD.size.y/ARCHIVE_CLERK.get_height())
	var d:Vector2=ARCHIVE_CLERK.get_size()*factor
	var loc:=Vector2(STAFF_WORLD.get_center().x-d.x*.5,STAFF_WORLD.end.y-d.y)
	draw_texture_rect(_actor_photo("record_keeper"),Rect2(loc,d),false)
	_words("Archivist" if shop._launch_english() else "档案员",566,75,84,11,AQUA)

func _staff_draw()->void:
	if not _staff_tab():return
	var en:bool=shop._launch_english()
	_tag(STAFF_TAB,"Case slip" if en else "原案复核纸",Color("#3e5d5a"),"staff_tab")
	if not _staff_show():return
	var view:Dictionary=v.staff_desk
	var mode:String=view.state
	draw_rect(STAFF_BAY,Color("#223a3d"))
	draw_rect(STAFF_BAY,Color("#b9a370"),false,2)
	_words("Paper review only" if en else "原案纸面复核",757,97,177,15,GOLD)
	_words(str(view.case_id),757,117,179,11,CREAM)
	if mode=="ready":
		_tag(STAFF_CLASP,"Clasp: wedge" if en else "核楔扣",Color("#526648") if staff_check_clasp else Color("#345455"),"staff_clasp")
		_tag(STAFF_ROUTE,"Route C-2" if en else "核 C-2",Color("#526648") if staff_check_route else Color("#345455"),"staff_route")
		_tag(STAFF_ACTION,"Request review" if en else "请档案员复核",Color("#347168") if staff_check_clasp and staff_check_route else Color("#465656"),"staff_submit")
	elif mode=="live":
		_words("Same guest · trade open" if en else "原客仍在 · 可交易",759,147,177,13,AQUA)
		_tag(STAFF_ACTION,"End paper review" if en else "结束本案复核",Color("#52665d"),"staff_submit")
	else:
		_words("Closed · read only" if en else "复核已结束 · 只读",759,140,175,13,AQUA)
		_words(("Day %d · same original" if en else "第 %d 日 · 同号原签")%int(view.closed_day),759,173,175,13,CREAM)
	_tag(STAFF_HIDE,"Fold paper" if en else "合上纸页",Color("#67543f"),"staff_hide")

func _courier_live()->bool:
	return visit.get("side","")==CourierRules.SIDE

func _courier_ready()->bool:
	return not _receiving() and not gesture.hide_incoming()

func _courier_projection()->void:
	var paper:Dictionary=v.get("courier_desk",{})
	if v.phase!="open" or not shop.detail_mode.is_empty() or (not visit.is_empty() and not _courier_live()) or paper.get("state","")=="returned":
		paper={}
	if paper==_courier_view:return
	_courier_view=paper.duplicate(true)
	if is_instance_valid(courier_board):
		remove_child(courier_board)
		courier_board.queue_free()
		courier_board=null
	if paper.is_empty():return
	courier_board=CourierDesk.new()
	courier_board.name="CourierSlipDesk"
	courier_board.position=Vector2(347,220)
	courier_board.size=Vector2(328,154)
	courier_board.scale=Vector2(.84,.84)
	add_child(courier_board)
	courier_board.present(paper,face)
	courier_board.visible=_courier_ready()
	courier_board.requested.connect(_courier_request)

func _courier_request(verb:String,args:Dictionary)->void:
	if not _courier_ready() or int(v.rev)!=int(shop.core.state.rev):return
	shop._run(verb,args)

func _animate(p:float)->void:
	slide=p
	if is_instance_valid(_stage) and _stage.has_method("set_progress"):_stage.set_progress(p)
	queue_redraw()

func _turn(i:Dictionary)->int:
	return int(i.get("rot",1 if i.get("rotated",false) else 0))

func _rect(i:Dictionary,slot:Dictionary)->Rect2:
	var d:=Vector2(i.w,i.h)
	if _turn(i)%2!=int(slot.get("turn",_turn(i)))%2:d=Vector2(i.h,i.w)
	return Rect2(GRID.position+Vector2(slot.x,slot.y)*44,d*44)

func _on_mat(n:int,count:int)->Rect2:
	return Rect2(473-38+89*(n-(count-1)*0.5),239,76,76)

func _objects()->Dictionary:
	var r:={}
	for uid in items:
		var i:Dictionary=items[uid]
		if v.has("dry") and rig.held_mesh(self,uid):continue
		if v.has("dry") and uid==rig.seated(self):
			if inlet.opened:r[uid]=rig.WET
			continue
		var draft:Rect2=inlet.sample_slot(self,uid)
		if not draft.has_area() and amber_station.shown(self):draft=amber_station.draft(uid)
		if draft.has_area():
			r[uid]=draft
		elif uid in inlet.pins:
			r[uid]=Inlet.slot(inlet.pins.find(uid))
		elif staged.has(uid):
			if uid in visitors:
				var dst:Dictionary=staged[uid]
				if dst.is_empty():r[uid]=_on_mat(visitors.find(uid),visitors.size())
				elif dst.bay==page:r[uid]=_rect(i,dst)
			else:r[uid]=_on_mat(staged.keys().find(uid),staged.size())
		elif uid in visitors:r[uid]=_on_mat(visitors.find(uid),visitors.size())
		elif i.bay==page and uid not in v.get("display",[]):r[uid]=_rect(i,i)
		if uid in visitors and arriving and r.has(uid):
			# Incoming foreign titles are already excluded by _hit until arrival.
			var portion:=smoothstep(.10,.58+visitors.find(uid)*.065,slide)
			r[uid].position.y-=60*(1-portion)
		if uid in visitors and arriving and r.has(uid):r[uid].position.y-=60*(1-slide)
	return r

func _receiving()->bool:
	return pending_visit!="" or arriving

func _hit(at:Vector2)->String:
	var rects:=_objects()
	for uid in rects:
		if uid in visitors and _receiving():continue
		if (_compact_active() and uid==compact_ticket.get("uid","")) or (_paid_active() and uid==paid_scope.uid):continue
		if rects[uid].has_point(at):return uid
	if not inlet.opened and GLASS.has_point(at):
		for idx in range(v.get("display",[]).size()):
			if _display_rect(idx).has_point(at) and (not _compact_active() or v.display[idx]!=compact_ticket.get("uid","")):return v.display[idx]
	return ""

func _slot()->Dictionary:
	var p:=Vector2i(((cursor-GRID.position)/44.0).floor())-local_cell
	return {"x":p.x,"y":p.y,"bay":page,"turn":angle}

func _fits(uid:String,slot:Dictionary)->bool:
	if not shop.core.can_drop(uid,slot):return false
	var candidate:=_rect(items[uid],slot)
	for id in staged:
		if id!=uid and id in visitors and not staged[id].is_empty() and staged[id].bay==page and candidate.intersects(_rect(items[id],staged[id])):return false
	return true

func _message(msg:String,bad:=false)->void:
	note=msg
	note_bad=bad
	shop._sound("warn" if bad else "place")
	queue_redraw()

func _cancel()->void:
	familiar_draft.clear()
	familiar_gesture.clear()
	familiar_press.clear()
	held=""
	spinning=false
	pressed=""
	inlet.interrupt()
	rig.interrupt()
	staged.clear()
	wet_basis.clear()
	bid=0
	fair=0
	_message("物件已归位 · 没有扣款")

func _begin(uid:String)->void:
	if _familiar_live():familiar_gesture=_familiar_tag(_familiar_paper(),uid)
	inlet.interrupt()
	held=uid
	local_cell=Vector2i.ZERO
	angle=int(staged.get(uid,{}).get("turn",_turn(items[uid])))
	var r:Rect2=_objects().get(uid,Rect2())
	if GRID.has_point(cursor) and r.has_point(cursor):local_cell=Vector2i(((cursor-r.position)/44).floor())
	_message("%s · %d×%d 格　 Q/E 转向"%[items[uid].name,items[uid].w,items[uid].h])

func _send(action:String,args:Dictionary)->Dictionary:
	args.rev=v.rev
	args.visit=visit.get("id","")
	var previous:=visit
	var old_rects:=gesture.before(self,action)
	var result:Dictionary=shop.core.apply(action,args)
	if result.ok:
		shop._auto()
		_refresh(shop.core.view())
	else:
		_message(shop._explain(result.code),true)
	if result.ok and not on_counter(v):shop._render.call_deferred()
	gesture.record(self,action,args,previous,old_rects,result)
	_exchange_gate()
	return result

static func _purchase_note(state:Dictionary,cost:int)->String:
	var balance:=int(state.cash)-cost
	if balance<0:return "还差 %d。\n试试还价，或者少收一件。"%(-balance)
	var due:=int(state.rent_due)
	var reserve:=due*clampi(7-int(state.rent_in),0,7)/7
	var after:="付完还剩 %d。"%balance
	if balance<reserve:
		return after+"\n按期留%s，还差 %d。"%[state.get("rent_kind","租金"),reserve-balance]
	return after+"\n转价盘还价，拉绿闸成交。"

func _price()->void:
	fair=0
	for uid in staged:fair+=shop.core.public_quote(uid)
	bid=fair
	if not staged.is_empty() and int(visit.get("agreed",0))>0:
		var ids:Array=staged.keys()
		ids.sort()
		if ",".join(ids)==str(visit.get("quote_key",visit.get("quote_uid",""))):fair=int(visit.agreed);bid=fair

func _ticket_block(mode:String,uid:String,slot:Dictionary)->String:
	var item:Dictionary=items.get(uid,{})
	if item.is_empty():return "WRONG_ITEM"
	if mode=="buy":
		if uid!=visit.item.uid or uid not in visitors:return "WRONG_ITEM"
		if slot.is_empty() or not _fits(uid,slot):return "INVALID_SLOT"
	else:
		if uid in visitors or item.def!=visit.want or item.has("amber_ticket") or v.get("amber",{}).get("vessel_uid","")==uid:return "WRONG_ITEM"
		var dry:Dictionary=v.get("dry",{})
		if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return "USE_DESK"
	if shop.core.public_quote(uid)<=0:return "WRONG_ITEM"
	return ""

func _ticket_reply(code:String)->void:
	var en:bool=shop._launch_english()
	match code:
		"INVALID_SLOT":_message("Choose an empty stock position.\nNothing has been charged." if en else "请放入指定空仓格。\n没有扣款。",true)
		"USE_DESK":_message("This slip does not accept\nwater-bench stock." if en else "该预约不收水台登记的货。\n原件仍在你手里。",true)
		_:_message(shop._explain(code),true)

func _group_denied()->void:
	var label:Dictionary=visit.get("group_request",{})
	var en:bool=shop._launch_english()
	var name:String=label.get("en" if en else "zh","")
	_message(("Seeking %s.\nThis item doesn't fit." if en else "在找%s。\n这件不合类，已退回。")%name,true)

func _stage_lot(uid:String,slot:Dictionary)->void:
	if _familiar_live():
		_familiar_stage(uid)
		return
	var standard:=standard_counter_offer(v)
	if not standard.is_empty() and not _standard_open(standard):
		_message("Open the original slip first." if shop._launch_english() else "请先打开右侧原交易单。",true)
		return
	var ticket_mode:=commercial_ticket(v)
	if not ticket_mode.is_empty():
		var invalid:=_ticket_block(ticket_mode,uid,slot)
		if not invalid.is_empty():_ticket_reply(invalid);return
		if not staged.is_empty() and not staged.has(uid):
			_message("This appointment takes one item." if shop._launch_english() else "该预约只结一件，先取回原件。",true)
			return
		staged[uid]=slot
		_price()
		_message("One item staged · press green to settle.\nNot paid yet." if shop._launch_english() else "预约原件已暂放。\n可议价，压绿闸才结算。")
		return
	var amber:Dictionary=visit.get("amber_offer",{})
	if items[uid].has("amber_ticket"):
		if amber.get("basis",{}).get("uid")!=uid or shop.core.public_quote(uid)<=0:
			_message("这位客人没询问琥珀 · 原件已退回",true)
			return
		if not staged.is_empty() and not staged.has(uid):
			_message("琥珀请单独结算 · 先取回其他货",true)
			return
		staged[uid]={}
		_price()
		_message("琥珀已上台 · %d C\n尚未成交，取回或压绿闸"%fair)
		return
	if not amber.is_empty() and staged.has(amber.basis.uid):
		_message("琥珀请单独结算 · 可先收回原瓶",true)
		return
	if visit.get("commission",false) and uid in visitors:
		_message("代鉴原件不能入库，请送到左侧鉴物台",true)
		return
	if uid not in visitors:
		if visit.has("group_request"):
			var label:String=shop.core.public_group_match(uid)
			if label=="TRADE_GROUP_MISMATCH":
				_group_denied()
				return
			if label!="TRADE_GROUP_MATCH":
				_message("客人没在找这件货 · 已退回",true)
				return
		elif visit.get("side","")!="seeks" or items[uid].def not in visit.get("wishes",[visit.get("want","")]):
			_message("客人没在找这件货 · 已退回",true)
			return
	if uid not in staged and staged.size()>=int(visit.get("cap",1))-int(visit.get("units",0)):
		_message("这次只收 %d 件"%visit.get("cap",1),true)
		return
	if v.get("dry",{}).get("vessels",{}).has(uid):
		var w:Dictionary=v.dry.vessels[uid]
		if shop.core.public_quote(uid)<=0:
			_message("先按退芯，再出售原瓶。" if w.filter!="" else ("空瓶不收。" if w.volume_ul<=0 else "客人拒收 · 请测水况，核对签纸与等级。"),true)
			return
		wet_basis[uid]=inlet.projected(w)
		inlet.release(uid)
		staged[uid]=slot
		_price()
		_message("%s mL · 签 %s\n合计 %d C · 压闸成交"%[Inlet.ml(w.volume_ul),Inlet.label(w.visible_tag),fair])
		return
	staged[uid]=slot
	_price()
	_message("转价盘还价，拉绿闸成交。")

func _drop()->void:
	var uid:=held
	held=""
	queue_redraw()
	if uid.is_empty():return
	if int(v.rev)!=int(shop.core.state.rev):
		_cancel()
		_refresh(shop.core.view())
		return
	if items[uid].get("wf2_custody",false):
		if not GRID.has_point(cursor):
			_message("留样片只在仓格保管，不能交易、鉴定或投料。",true)
			return
		var dest:=_slot()
		if not _fits(uid,dest):
			_message("仓格被占或越界 · 原留样片仍在原格。",true)
			return
		if _send("move",{"uid":uid,"slot":dest}).ok:_message("原留样片已移入指定仓格。")
		return
	if inlet.sample_drop(self,uid,cursor):return
	if amber_station.drop_draft(self,uid,cursor):return
	if v.has("dry") and rig.drop(self,uid,cursor):return
	if inlet.opened and PAD.has_point(cursor) and (_compact_supported(uid) or _paid_supported(uid)):
		_compact_water_hint()
		return
	if v.has("dry") and inlet.drop(self,uid,cursor):return
	if PAD.has_point(cursor):
		if _familiar_live() and items[uid].get("def","")==Familiar.SKU:
			_message("Shift Supper · use the center mat." if shop._launch_english() else "夜班热食包 · 请用中央台面。")
			return
		if uid in inlet.pins:
			_message("已验过瓶身，水况请拖试纸测量。")
			return
		_inspect(uid)
		return
	if visit.get("commission",false) and uid in visitors:
		_message("代鉴原件不能入库，请送到左侧鉴物台",true)
		return
	if GLASS.has_point(cursor) and uid not in visitors and prep:
		if uid in v.get("display",[]):return
		if _send("display_toggle",{"uid":uid}).ok:_message("摆好了")
		return
	if MAT.has_point(cursor):
		if uid in visitors:
			if shop.automatic_stow and not staged.has(uid):_stage_lot(uid,{})
			else:
				staged.erase(uid)
				_price()
				_message("原件退回台上")
		else:_stage_lot(uid,{})
		return
	if GRID.has_point(cursor):
		var target:=_slot()
		if not _fits(uid,target):
			_message("位置被占或越界 · 已归位",true)
			return
		if uid in visitors:
			_stage_lot(uid,target)
			return
		if _send("move",{"uid":uid,"slot":target}).ok:
			amber_station.put_back(uid)
			inlet.release(uid)
			wet_basis.erase(uid)
			staged.erase(uid)
			_price()
			_message("%s 已放入 %d 号仓格"%[items[uid].name,page+1])
		return
	_message("此处不能放置 · 已归位",true)

func _compact_active()->bool:
	return is_instance_valid(compact_lens)

func _compact_current()->bool:
	var uid:String=compact_ticket.get("uid","")
	if uid.is_empty() or v.phase!="open" or inlet.opened or _receiving():return false
	if v.rev!=compact_ticket.get("rev",-1) or int(v.rev)!=int(shop.core.state.rev):return false
	if visit.get("id","")!=compact_ticket.get("visit",""):return false
	if compact_ticket.get("kind","")=="basic":
		if not _basic_supported(uid):return false
	elif not _compact_supported(uid):return false
	if (uid in visitors)!=bool(compact_ticket.get("guest",false)):return false
	return true

func _compact_optic_live(uid:String,visit_id:String,rev:int,guest:bool,token:int)->bool:
	return _compact_active() and _compact_current() and uid==compact_ticket.uid and visit_id==compact_ticket.visit and rev==int(compact_ticket.rev) and guest==bool(compact_ticket.guest) and token==int(compact_ticket.token)

func _compact_guard()->Callable:
	return _compact_optic_live.bind(str(compact_ticket.uid),str(compact_ticket.visit),int(compact_ticket.rev),bool(compact_ticket.guest),int(compact_ticket.token))

func _compact_supported(uid:String)->bool:
	return items.get(uid,{}).get("def","")=="memory_tape" and not visit.get("commission",false) and not visit.has("ticket") and visit.get("side","") in ["","offers","seeks"]

# Do not widen _compact_supported: _drop's original early water guard uses it.
# This additional path is consulted only by _inspect, after real rack/drop routing.
func _basic_room()->bool:
	return not prep and not night_rig and v.phase=="open" and visit.get("side","") in ["","offers","seeks"] and not visit.has("ticket") and not visit.get("commission",false) and not visit.has("registry") and not visit.has("second_bottle")

func _basic_supported(uid:String)->bool:
	var standard:=standard_counter_offer(v)
	if not _basic_room() and not _standard_open(standard):return false
	if not is_instance_valid(shop) or shop.menu_visible or shop.detail_mode!="":return false
	if held!="" or not staged.is_empty() or _receiving() or gesture.hide_incoming() or gesture.cover_dialog():return false
	if _paid_active() or _portable_live() or not portable_press.is_empty() or _civic_show() or _staff_show() or _permit_show():return false
	if owner_market.opened or stock_filter.pointer_owned() or amber_station.carrying or rig.active() or inlet.opened or inlet.active() or inlet.draining!="":return false
	var item:Dictionary=items.get(uid,{})
	if item.get("def","") not in Folio.BASIC or item.get("def","")=="memory_tape" or item.get("wf2_custody",false) or item.has("pile"):return false
	if uid in inlet.pins or item.has("amber_ticket"):return false
	var dry:Dictionary=v.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return false
	for box:Dictionary in v.get("portable_case",{}).get("boxes",[]):
		if box.get("uid","")==uid and int(box.get("loaded",0))>0:return false
	if uid in visitors:
		return visit.get("side","")=="offers" and (visit.get("item",{}).get("uid","")==uid or visit.get("extra",[]).any(func(x):return x.get("uid","")==uid))
	return v.items.any(func(x):return x.get("uid","")==uid and x.get("def","")==item.get("def","") and int(x.get("x",-1))>=0 and int(x.get("y",-1))>=0)

func _basic_projection(uid:String,public_paper:Dictionary)->bool:
	return public_paper.get("uid","")==uid and public_paper.get("def","")==items.get(uid,{}).get("def","") and not public_paper.get("manual_estimate",false) and not public_paper.get("service",false) and public_paper.get("relief",[]) is Array and public_paper.get("relief",[]).size()==4

func _basic_open(uid:String,public_paper:Dictionary)->void:
	if inlet.opened:
		_compact_water_hint()
		return
	if not _basic_supported(uid) or not _basic_projection(uid,public_paper):
		_message("Clear the current station first. The original stays put." if shop._launch_english() else "请先收好正在操作的台面。原件仍在原处。",true)
		return
	var marks:Array=public_paper.relief
	var look:Dictionary={"def":public_paper.def,"marks":marks.slice(0,3)}
	compact_seq+=1
	compact_ticket={"kind":"basic","uid":uid,"visit":str(visit.get("id","")),"rev":int(v.rev),"guest":uid in visitors,"token":compact_seq}
	compact_lens=BasicFolio.new()
	add_child(compact_lens)
	if not compact_lens.attach(look,_compact_guard(),bool(v.get("folio",false)),int(public_paper.get("book_price",0)),bool(public_paper.get("folio_judged",false)),face,shop._launch_english()):
		_compact_close()
		_message("No readable marks." if shop._launch_english() else "这件原物没有可读工印。",true)
		return
	compact_lens.requested.connect(_compact_request.bind(compact_seq))
	_clear_pick()

func _compact_water_hint()->void:
	_message("Fold the water bench before inspecting." if shop._launch_english() else "请先收起水台，再查验原件。",true)

func _compact_open(uid:String,projection:Dictionary)->void:
	if inlet.opened:
		_compact_water_hint()
		return
	if _compact_active():return
	if staged.has(uid) or _receiving():
		_message("Return staged stock before examining." if shop._launch_english() else "先把暂摆货放回，再做查验。",true)
		return
	var marks:Array=projection.get("relief",[])
	var span:=Vector2i(int(projection.get("w",0)),int(projection.get("h",0)))
	if marks.size()!=4 or projection.get("uid","")!=uid or projection.get("def","")!="memory_tape" or span not in [Vector2i(2,1),Vector2i(1,2)]:
		_message("No readable marks." if shop._launch_english() else "这件原物没有可读工印。",true)
		return
	var look:Dictionary={"mesh_id":"memory_tape","footprint":[2,1],"marks":{"front":marks[0],"back":marks[1],"rib_pattern":marks[2]}}
	compact_seq+=1
	compact_ticket={"uid":uid,"visit":str(visit.get("id","")),"rev":v.rev,"guest":uid in visitors,"token":compact_seq}
	compact_lens=TapeLens.new()
	add_child(compact_lens)
	if not compact_lens.attach(look,_compact_guard(),bool(v.get("folio",false)),int(projection.get("book_price",0)),bool(projection.get("folio_judged",false)),face,shop._launch_english()):
		_compact_close()
		_message("No readable marks." if shop._launch_english() else "这件原物没有可读工印。",true)
		return
	compact_lens.requested.connect(_compact_request.bind(compact_seq))
	_clear_pick()

func _compact_close(defer_detach:=false)->void:
	if not _compact_active():return
	var old=compact_lens
	var basic:bool=compact_ticket.get("kind","")=="basic"
	old.retire_optic()
	compact_lens=null
	compact_ticket={}
	if defer_detach:
		old.hide()
		old.set_block_signals(true)
		old.name=("RetiredOrdinaryBasicFolio%d" if basic else "RetiredOrdinaryTapeOptic%d")%compact_seq
	else:
		remove_child(old)
	old.queue_free()
	queue_redraw()

func _compact_request(kind:String,grade:String,token:int)->void:
	if not _compact_active() or token!=int(compact_ticket.get("token",-1)):return
	if kind=="return":
		_compact_close()
		return
	if not _compact_current():
		_compact_close()
		_message("That original is no longer here." if shop._launch_english() else "原件状态已变动，请重新取件。",true)
		return
	var uid:String=compact_ticket.uid
	var en:bool=shop._launch_english()
	if compact_ticket.get("kind","")=="basic" and not _basic_projection(uid,shop.core.public_folio(uid)):
		_compact_close()
		_message("That original is no longer here." if en else "原件状态已变动，请重新取件。",true)
		return
	var result:Dictionary
	if kind=="book" and not bool(v.get("folio",false)):
		result=_send("folio_book",{})
		if not result.ok:
			compact_lens.feedback("Not purchased" if en else "未购买手册",true)
			return
		compact_ticket.rev=v.rev
		compact_lens.rebind_optic(_compact_guard())
		var prior:Dictionary=shop.core.public_folio(uid)
		compact_lens.update_book(bool(v.get("folio",false)),bool(prior.get("folio_judged",false)))
		compact_lens.feedback("Guide owned" if en else "手册已入账")
		return
	if kind!="sign" or not bool(v.get("folio",false)) or grade not in TapeLens.GRADES:return
	var p:Dictionary=shop.core.public_folio(uid)
	if p.get("folio_judged",false) or compact_lens.viewed!=3:return
	result=_send("folio_judge",{"uid":uid,"grade":grade})
	if not result.ok:
		compact_lens.feedback("Not signed" if en else "没有写入验章",true)
		return
	compact_ticket.rev=v.rev
	compact_lens.rebind_optic(_compact_guard())
	compact_lens.update_book(true,true)
	var good:bool=result.code=="FOLIO_CORRECT"
	compact_lens.feedback(("Match • signed" if good else "No match • signed") if en else ("工印吻合 · 已签" if good else "工印不符 · 已签"),not good)
	if uid in visitors:_price()
	if _appraisal_qualification_event(result):
		_message("Eligible to register at morning preparation." if en else "已具备代鉴登记条件。\n开门前到晨间纸栏办理。")
	queue_redraw()

func _appraisal_qualification_event(result:Dictionary)->bool:
	return result.code=="FOLIO_CORRECT" and result.get("events",[]).any(func(event):return event.get("kind","")=="appraisal_qualification")

# Only the paired Xu Kui service uses this view. A half order remains the same
# pair even when there is only one original left. Legacy singles and other SKUs
# retain their established FolioDock; this does not enroll or spawn any job.
func _paired_commission()->bool:
	# Legacy live jobs without the guide keep their original in-service book entry.
	return bool(v.get("folio",false)) and v.phase=="open" and visit.get("commission",false) and visit.get("npc","")=="xu_kui" and int(visit.get("cap",0))==2

func _paid_supported(uid:String)->bool:
	return _paired_commission() and uid in visitors and items.get(uid,{}).get("def","") in CommissionView.MODELS

func _paid_active()->bool:
	return is_instance_valid(paid_view)

func _paid_current()->bool:
	if not _paid_active() or inlet.opened or _receiving():return false
	if int(v.rev)!=int(shop.core.state.rev) or int(v.rev)!=int(paid_scope.rev):return false
	return visit.get("id","")==paid_scope.visit and _paid_supported(paid_scope.uid)

# Bind the optical leaf to the first original on this paired order, not the
# first remaining counter slot. Only this host reads the authoritative order.
func _first_paid_tape(uid:String)->bool:
	if items.get(uid,{}).get("def","")!="memory_tape":return false
	var raw:Dictionary=shop.core.state.visit
	if raw.get("id","")!=visit.get("id",""):return false
	for line in raw.get("g09",{}).get("origin",[]):
		if line.get("uid","")==uid and line.get("def","")=="memory_tape" and int(line.get("piece",0))==1:return true
	return false

func _paid_tape_live(uid:String,visit_id:String,rev:int,nonce:int)->bool:
	return _paid_current() and uid==paid_scope.uid and visit_id==paid_scope.visit and rev==int(paid_scope.rev) and nonce==int(paid_scope.nonce) and _first_paid_tape(uid)

# The second commission original has its own scope, even after the first
# has gone. The remaining slot index is not an acquisition or model rule.
func _second_paid_relay(uid:String)->bool:
	if items.get(uid,{}).get("def","")!="relay_chip":return false
	var raw:Dictionary=shop.core.state.visit
	if raw.get("id","")!=visit.get("id",""):return false
	for line in raw.get("g09",{}).get("origin",[]):
		if line.get("uid","")==uid and line.get("def","")=="relay_chip" and int(line.get("piece",0))==2:return true
	return false

func _paid_relay_live(uid:String,visit_id:String,rev:int,nonce:int)->bool:
	return _paid_current() and uid==paid_scope.uid and visit_id==paid_scope.visit and rev==int(paid_scope.rev) and nonce==int(paid_scope.nonce) and _second_paid_relay(uid)

func _paid_open(uid:String,p:Dictionary)->void:
	if inlet.opened:
		_compact_water_hint()
		return
	if _receiving() or staged.has(uid):return
	var relief:Array=p.get("relief",[])
	if p.get("uid","")!=uid or not p.get("manual_estimate",false) or not p.get("service",false) or relief.size()!=4:
		_message("Use the guest's current original." if shop._launch_english() else "请使用这张委托当前的原件。",true)
		return
	paid_token+=1
	paid_scope={"uid":uid,"visit":visit.id,"rev":v.rev,"nonce":paid_token}
	paid_view=CommissionView.new()
	add_child(paid_view)
	var optical_look:Dictionary={}
	var optical_guard:=Callable()
	if _first_paid_tape(uid) and int(p.get("w",0))==2 and int(p.get("h",0))==1:
		optical_look={"mesh_id":"memory_tape","footprint":[2,1],"marks":{"front":relief[0],"back":relief[1],"rib_pattern":relief[2]}}
		optical_guard=_paid_tape_live.bind(uid,str(visit.id),int(v.rev),paid_token)
	elif _second_paid_relay(uid) and p.def=="relay_chip" and int(p.get("w",0))==1 and int(p.get("h",0))==1:
		optical_look={"mesh_id":"relay_chip","footprint":[1,1],"marks":{"front":relief[0],"back":relief[1],"rib_pattern":relief[2]}}
		optical_guard=_paid_relay_live.bind(uid,str(visit.id),int(v.rev),paid_token)
	paid_view.mount(str(p.def),str(p.name),relief,int(p.get("catalog_base",0)),bool(v.get("folio",false)),face,shop._launch_english(),optical_look,optical_guard)
	paid_view.returned.connect(_paid_close)
	paid_view.submitted.connect(_paid_submit.bind(paid_token))
	_clear_pick()

func _paid_close(defer_detach:=false)->void:
	if not _paid_active():return
	var old=paid_view
	old.retire_paid_optic()
	paid_view=null
	paid_scope={}
	if defer_detach:
		# A focus notification traverses children. Make the retiring scope inert
		# immediately, but let Godot unlink it after the traversal completes.
		old.hide()
		old.set_block_signals(true)
		old.name="RetiredCommissionOptic%d"%paid_token
	else:
		remove_child(old)
	old.queue_free()
	queue_redraw()

func _paid_submit(grade:String,estimate:int,nonce:int)->void:
	if not _paid_current() or nonce!=int(paid_scope.get("nonce",-1)):return
	var uid:String=paid_scope.uid
	var p:Dictionary=shop.core.public_folio(uid)
	if p.get("uid","")!=uid or not p.get("service",false) or not p.get("manual_estimate",false):return
	var en:bool=shop._launch_english()
	var r:=_send("folio_value",{"uid":uid,"grade":grade,"estimate":estimate})
	if not r.ok:
		paid_view.feedback(("Already submitted" if en else "此估单已经报过。") if r.code=="APPRAISAL_DUPLICATE" else ("Estimate not accepted" if en else "未签单，请检查输入。"),true)
		return
	var receipt:Dictionary=r.events[0]
	match r.code:
		"APPRAISAL_RETRY":
			paid_scope.rev=v.rev
			if paid_view.uses_tape_optic():
				paid_view.rebind_paid_optic(_paid_tape_live.bind(uid,str(visit.id),int(v.rev),nonce))
			elif paid_view.uses_relay_optic():
				paid_view.rebind_paid_optic(_paid_relay_live.bind(uid,str(visit.id),int(v.rev),nonce))
			var left:int=3-int(receipt.attempt)
			paid_view.feedback(("Retry · %d left" if en else "估价未接受 · 还可重报 %d 次")%left,true)
		"APPRAISAL_PAID":
			_paid_close()
			_message(("Fee +%d C · original returned" if en else "工钱 +%d C · 原件已归还")%int(receipt.fee))
		"APPRAISAL_WALKED":
			_paid_close()
			_message("Original returned · no fee" if en else "原件已收回 · 未收工钱",true)

# Detached casing path stays dormant until explicitly enabled in a later exact build.
const _CASING_SCAN_ENABLED:=false
const _CasingScanSlip=preload("res://src/owned_casing_scan_slip.gd")
var _owned_casing_scan_paper:Control

func _owned_casing_scan_live()->bool:
	return is_instance_valid(_owned_casing_scan_paper) and not _owned_casing_scan_paper.is_queued_for_deletion() and _owned_casing_scan_paper.is_visible_in_tree()

func _owned_casing_scan_scope(uid:String)->Dictionary:
	if not _CASING_SCAN_ENABLED or not is_inside_tree() or is_queued_for_deletion() or not is_visible_in_tree() or not get_window().has_focus():return {}
	if not is_instance_valid(shop) or not is_instance_valid(shop.screen) or shop.physical!=self or get_parent()!=shop.screen:return {}
	if shop.menu_visible or not shop.detail_mode.is_empty() or shop._lease_welcome_new or shop._witness_mounted:return {}
	var fresh:Dictionary=shop.core.view()
	if fresh.is_empty() or not fresh.get("rev") is int or v.get("rev")!=fresh.rev or not fresh.get("cash") is int:return {}
	var fact:Dictionary=_CasingScanSlip.title(fresh,uid,page)
	var own_item:Dictionary=items.get(uid,{})
	var rack:=false
	if not fact.is_empty() and not own_item.is_empty() and uid not in visitors:
		var aligned:bool=own_item.get("bay") == fact.bay and own_item.get("x") == fact.x and own_item.get("y") == fact.y and own_item.get("rotated") == fact.rotated
		if aligned:rack=_objects().get(uid,Rect2())==_rect(own_item,own_item)
	var fee:int=shop.core.scan_fee()
	var life:Dictionary=fresh.get("exp",{}).get("life",{})
	var guests:Dictionary=fresh.get("exp",{}).get("visits",{})
	var clear:bool=_stock_filter_idle() and not stock_filter.pointer_owned() and shop.group_select.is_empty() and shop.drag_uid.is_empty() and not night_rig
	clear=clear and not identity_readonly and not witness_readonly and not _prep_letter_is_open and not is_instance_valid(_water_supply_paper) and not _bunk_bottle_active()
	clear=clear and not copy_page and standard_paper.is_empty() and not owner_market.opened and portable_press.is_empty() and pressed_visit.is_empty()
	clear=clear and not gesture.cover_dialog() and not amber_station.carrying and amber_station.file_press.is_empty() and amber_station.slots.get("shell","")=="" and amber_station.slots.get("fruit","")==""
	clear=clear and inlet.wf1_sample.is_empty() and inlet.wf2_cup.is_empty()
	var flags:Dictionary={
		"enabled":_CASING_SCAN_ENABLED,
		"owner":shop.physical==self and get_parent()==shop.screen,
		"prep":prep and fresh.get("day") is int and fresh.day==1 and fresh.get("phase","")=="settled" and life.get("phase","")=="prep" and fresh.get("strict_day") is bool and fresh.strict_day and fresh.get("profession","")=="water_merchant" and not fresh.has("lease_choice"),
		"empty_visit":visit.is_empty() and fresh.get("visit",{}).is_empty() and guests.get("active",{}).is_empty(),
		"clear_desk":clear,
		"plain_title":not fact.is_empty(),
		"rack":rack,
		"separator":_CasingScanSlip.separator_ready(fresh),
		"fee":fee>0,
	}
	if not _CasingScanSlip.allows(flags):return {}
	return {"shop":shop.get_instance_id(),"screen":shop.screen.get_instance_id(),"counter":get_instance_id(),"day":fresh.day,"rev":fresh.rev,"cash":fresh.cash,"fee":fee,"title":fact,"english":shop._launch_english()}

func _try_owned_casing_scan(uid:String)->bool:
	if _owned_casing_scan_live():return true
	if not PAD.has_point(cursor):return false
	var basis:=_owned_casing_scan_scope(uid)
	if basis.is_empty():return false
	var paper:=_CasingScanSlip.new()
	_owned_casing_scan_paper=paper
	add_child(paper)
	paper.mount(self,basis,bool(basis.english),face)
	return true

func _take_owned_casing_scan(paper:Control,uid:String)->Dictionary:
	if not _owned_casing_scan_live() or paper!=_owned_casing_scan_paper or paper.get_parent()!=self:return {}
	return paper.take_dispatch(uid)

var _owned_casing_keys:Dictionary={}

func _owned_casing_input(e:InputEventKey)->bool:
	# A capture belongs to this host and one exact pane until the matching up.
	# Never forward a retired pane's repeat/up to Rain or to a newly mounted pane.
	var key:int=int(e.physical_keycode if e.physical_keycode!=0 else e.keycode)
	var live:bool=_owned_casing_scan_live()
	if not live and not _owned_casing_keys.has(key):return false
	get_viewport().set_input_as_handled()
	if key==0:return true
	if _owned_casing_keys.has(key):
		if e.pressed:return true
		var original:int=int(_owned_casing_keys[key])
		_owned_casing_keys.erase(key)
		if live and _owned_casing_scan_paper.get_instance_id()==original:
			_owned_casing_scan_paper.route_key(e,key)
		return true
	if live and e.pressed and not e.echo:
		_owned_casing_keys[key]=_owned_casing_scan_paper.get_instance_id()
		_owned_casing_scan_paper.route_key(e,key)
	return true

func _inspect(uid:String)->void:
	if not prep and v.day<2 and not visit.get("commission",false) and not visit.has("ticket"):
		_message("明早送来验货镜。")
		return
	if prep and _try_owned_casing_scan(uid):return
	if prep:_message("开门后鉴物台通电",true);return
	var supplier:=original_vendor_scope(v)
	if not supplier.is_empty():
		# _drop already offered the release to the real water bench. Only the
		# existing Heng Shi authority may open the separate owned-bottle desk.
		if inlet.opened:_compact_water_hint();return
		if not _bunk_room_clear():return
		var bunk:=bunk_counter_scope(v)
		if not bunk.is_empty() and uid not in visitors and shop._bunk_bottle_from_counter(self,uid,bunk):return
		_message("Use the original slip for this item." if shop._launch_english() else "这件仍走原单。要查验，请打开右侧原合同。")
		return
	if is_instance_valid(folio) or _compact_active() or _paid_active():return
	if _paired_commission() and uid not in visitors:
		_message("Not a requested original." if shop._launch_english() else "已放回 · 这不是当前委托的原件。",true)
		return
	if not visit.get("commission",false) and not _paired_commission():
		if v.day<2:_message("明早送来验货镜。");return
		if shop._inspect_on_mat(uid):return
		if items.get(uid,{}).get("scanned",false):_message("已验过这件货。估价 %d"%shop.core.public_quote(uid));return
	var projection:Dictionary=shop.core.public_folio(uid)
	if _paid_supported(uid):
		_paid_open(uid,projection)
		return
	if projection.is_empty():
		_message("图册未收录这一型号 · 请勿出具结论",true)
		return
	if _compact_supported(uid):
		_compact_open(uid,projection)
		return
	if _basic_room() or not standard_counter_offer(v).is_empty():
		_basic_open(uid,projection)
		return
	# Legacy commissioned or ticketed inspection routes keep their original desk.
	selected_for_folio=uid
	folio=Folio.new()
	folio.name="FolioDock"
	folio.size=Vector2(960,540)
	add_child(folio)
	folio.setup(projection,face,bool(v.get("folio",false)))
	folio.dismissed.connect(_close_folio)
	folio.book_requested.connect(func():
		var result:=_send("folio_book",{})
		if result.ok:folio.setup(shop.core.public_folio(uid),face,true)
		elif folio.has_method("show_feedback"):folio.show_feedback(note,true)
	)
	var open_folio:Control=folio
	var open_visit:=str(visit.get("id",""))
	folio.judged.connect(func(grade:String):
		if not is_instance_valid(open_folio) or folio!=open_folio or selected_for_folio!=uid:return
		var fresh:Dictionary=shop.core.view()
		if fresh.get("phase","")!="open" or int(fresh.get("rev",-1))!=int(v.get("rev",-2)) or str(fresh.get("visit",{}).get("id",""))!=open_visit:return
		var current:Dictionary=shop.core.public_folio(uid)
		if current.get("uid","")!=uid or current.get("manual_estimate",false):return
		if not bool(fresh.get("folio",false)):
			folio.show_feedback("Guide required · nothing signed." if shop._launch_english() else "尚未取得图册 · 本次没有盖签。",true)
			return
		var outcome:=_send("folio_judge",{"uid":uid,"grade":grade})
		var detail:="印记比对正确，已写入货签。" if outcome.code=="FOLIO_CORRECT" else ("签单与工印不符，鉴定过失已记账。" if outcome.ok else note)
		if outcome.ok and uid in visitors:
			_price()
			if outcome.code=="FOLIO_CORRECT":detail="印记吻合，来货价格复核为 %d。"%shop.core.public_quote(uid)
			else:detail="印记误判 · %s 对你的信任下降。"%visit.npc_name
		if _appraisal_qualification_event(outcome):
			detail+=" 已具备代鉴登记条件。" if not shop._launch_english() else " Eligible to register."
		_message(detail,outcome.code!="FOLIO_CORRECT")
		if folio.has_method("show_feedback"):folio.show_feedback(detail,false)
		else:_close_folio()
	)
	folio.value_judged.connect(func(grade:String,estimate:int):
		var result:=_send("folio_value",{"uid":uid,"grade":grade,"estimate":estimate})
		var detail:=""
		var retry:=false
		match result.code:
			"APPRAISAL_PAID":
				detail="工钱入账 %d C，原件已归还。" % int(result.events[0].fee)
				if int(result.events[0].get("remaining",0))>0:detail+=" 客人还等另一件。"
			"APPRAISAL_RETRY":
				detail="客人拒绝此估价，还能重报 %d 次。" % (3-int(result.events[0].attempt))
				retry=true
			"APPRAISAL_WALKED":
				detail="客人收回这件，另一件仍待估。" if int(result.events[0].get("remaining",0))>0 else "客人收回原件离开。这次没有工钱。"
			"APPRAISAL_DUPLICATE":
				detail="这张估单已报过，请改判或换一个估价。"
				retry=true
			"INVALID_PRICE":
				detail="估价应为 1 到 9999 信用点。"
				retry=true
			_:
				detail="无法签单。请把原件放回。"
		_message(detail,result.code!="APPRAISAL_PAID")
		folio.show_feedback(detail,retry)
	)

	_clear_pick()

func _close_folio()->void:
	gesture.after_folio()
	_exchange_gate()
	if is_instance_valid(folio):
		folio.queue_free()
		folio=null
	selected_for_folio=""
	queue_redraw()

func _clear_pick()->void:
	held=""
	spinning=false
	pressed=""
	queue_redraw()

# The label names the action this green control can actually perform.
func _handle_caption()->String:
	if night_rig:return "回夜班"
	if _compact_active() or _paid_active() or _bunk_bottle_active():return "Return first" if shop._launch_english() else "先放回原件"
	if prep:return "开门营业"
	if visit.is_empty():return "闭店"
	if _courier_live():return "留存提示"
	if _permit_live():return "办理价签"
	if _familiar_live():
		var q:=_familiar_paper()
		var en:bool=shop._launch_english()
		if q.get("state","")=="first":return "Book only" if en else "按价记约"
		if q.get("state","")=="return" and _familiar_ready(q):return "Confirm sale" if en else "确认交付"
		return "Original item" if en else "等待原包"
	var standard:=standard_counter_offer(v)
	if not standard.is_empty():
		var en:bool=shop._launch_english()
		if not _standard_open(standard):return "Open slip" if en else "先开原单"
		if not staged.has(standard.uid):return "Place" if en else "先暂摆"
		if bid!=fair:return "Offer" if en else "提出报价"
		if int(v.cash)<_standard_ask(standard):return "No funds" if en else "现款不足"
		return ("Pay %d" if en else "实付 %d")%_standard_ask(standard)
	if visit.get("commission",false):return shop._ui("booth.appraisal_handle","鉴物提示")
	return "报价" if bid!=fair else "成交"

func _pull()->void:
	if night_rig:shop._booth_page("night_hub");return
	if _bunk_bottle_active():return
	if _compact_active():
		_compact_hint()
		return
	if prep:shop._run("life_open");return
	if visit.is_empty():shop._run("close");return
	if _familiar_live():_familiar_execute("familiar_confirm");return
	if _courier_live():
		_message("把当值原联拖进留存槽，或者礼貌谢绝。两者都不收费。")
		return
	if _permit_live():
		_message("请查看右侧价签；压绿闸不收费。")
		return
	if visit.get("commission",false):_message(shop._ui("booth.appraisal_handle_hint","这不是卖品。\n把原件拖到左侧鉴物盘。"),true);return
	if staged.is_empty() and note_bad and (note.begins_with("客人拒收") or note.begins_with("空瓶不收")):
		shop._sound("warn")
		return
	if staged.is_empty():_message("先把来货放入空格，或把货摆上台",true);return
	if int(shop.core.state.rev)!=int(v.rev):_cancel();return
	var ticket_mode:=commercial_ticket(v)
	if not ticket_mode.is_empty():
		_ticket_pull(ticket_mode)
		return
	var dynamic:bool=v.get("free_trade",false) and visit.has("cap")
	var id:String=staged.keys()[0]
	var args:={"uid":id} if not dynamic else {"basket":staged.duplicate(true)}
	if dynamic and v.has("dry"):args.water_basis=wet_basis.duplicate(true)
	var amber:Dictionary=visit.get("amber_offer",{})
	if dynamic and amber.get("basis",{}).get("uid")==id:args.amber_basis=amber.basis.duplicate(true)
	if not dynamic and id in visitors and not staged[id].is_empty():args.slot=staged[id]
	if bid!=fair:
		args.price=bid
		var quote:=_send("desk_quote" if dynamic else "quote",args)
		if quote.ok:
			if quote.code=="WALKED":
				staged.clear()
				wet_basis.clear()
				_price()
				_message("报价没谈拢，客人离开了",true)
				return
			bid=int(visit.agreed)
			fair=bid
			_message("客人还价 %d · 再压闸成交"%bid if quote.code=="COUNTERED" else "同意 %d · 再压闸成交"%bid)
		return
	if not dynamic:
		shop._run("trade",args)
		return
	var r:=_send("desk_trade",args)
	if not r.ok:
		if r.code=="STALE_WATER_BASIS":
			_cancel()
			_message("本批水况已变化 · 请重新摆货报价。",true)
		if r.code=="OVER_BUDGET":_message("超过客人余款 %d · 请转价盘或取回一件"%visit.get("funds_hint",0),true)
		if r.code=="TRADE_GROUP_MISMATCH":_group_denied()
		if r.code in ["INVALID_SLOT","NO_SPACE"]:_message("放不下 · 钱和物件都没动",true)
		if r.code=="AMBER_NO_MATCH":_message("这位客人没询问琥珀 · 未成交",true)
		if r.code in ["AMBER_STALE_TICKET","AMBER_ALREADY_SOLD"]:_message("原批次凭条已变化 · 请重新摆货",true)
		return
	staged.clear()
	wet_basis.clear()
	_price()
	var cash:=0
	for e in r.events:cash+=int(e.credits)
	shop._sound("trade")
	var wet:int=0
	for e in r.events:
		if e.has("liquid"):wet+=e.liquid.volume_ul
	if r.events.size()==1 and r.events[0].get("kind","")=="amber":
		_message("琥珀原瓶 %s\n实收 %d C"%[r.events[0].uid,cash])
	elif wet>0:_message("收据：%d 件 · 含水 %s mL\n实收 %d C"%[r.events.size(),Inlet.ml(wet),cash])
	else:_message("收据：%d 件 / %d 信用点"%[r.events.size(),cash])

func _ticket_pull(mode:String)->void:
	if _receiving() or staged.size()!=1:return
	var uid:String=staged.keys()[0]
	var slot:Dictionary=staged[uid]
	var standard:=standard_counter_offer(v)
	if not standard.is_empty():
		if uid!=standard.uid or _standard_stamp("handle").is_empty():return
		if bid==fair and int(v.cash)<_standard_ask(standard):
			_ticket_reply("NO_CASH")
			return
	var invalid:=_ticket_block(mode,uid,slot)
	if not invalid.is_empty():_ticket_reply(invalid);return
	var args:Dictionary={"uid":uid}
	if mode=="buy":args.slot=slot.duplicate(true)
	if bid!=fair:
		args.price=bid
		var q:=_send("quote",args)
		if q.ok:
			_price()
			_message(shop._explain(q.code))
		elif not standard.is_empty():
			# Leave the actual paper intact; only reset the local rejected proposal.
			_price()
		return
	var result:=_send("trade",args)
	if result.ok:
		var receipt:Dictionary=result.events[0]
		staged.clear()
		wet_basis.clear()
		gesture.clear()
		_price()
		var en:bool=shop._launch_english()
		var paid:bool=receipt.direction=="buy"
		var text:String=("%s %d C. Receipt recorded."%["Paid" if paid else "Received",receipt.credits]) if en else ("预约收据 · %s %d C"%["实付" if paid else "实收",receipt.credits])
		shop._sound("trade")
		shop.selection=""
		shop.group_select.clear()
		shop.last_trade_msec=Time.get_ticks_msec()
		shop.toast=text
		if not on_counter(v):
			shop._render()
			return
		_message(text)

func _compact_hint()->void:
	if not _compact_active() or not _compact_current() or note_bad:return
	# This notice belongs to the current optic/token only. Closing that
	# optic never replaces the desk's actual save, fee or purchase note.
	compact_lens.feedback("Check open.\nReturn it first." if shop._launch_english() else "正在查验\n先放回原件。",true)

# An opt-in paper on the existing right shelf, not another room.
# The two registered separator recipes in this manifest each produce one
# cleansed_water. Only the original uniquely published job and action decide.
static func counter_separator_row(vv:Dictionary)->Dictionary:
	if not vv.get("strict_day") is bool or not vv.strict_day or vv.get("phase")!="settled" or not vv.get("day") is int or vv.day<2:return {}
	if not vv.get("rev") is int or not vv.get("visit") is Dictionary or not vv.visit.is_empty() or vv.has("lease_choice"):return {}
	var expansions:Dictionary=vv.get("exp",{})
	var life:Dictionary=expansions.get("life",{})
	var appointments:Dictionary=expansions.get("visits",{})
	if life.get("phase")!="prep" or life.get("day")!=vv.day or not appointments.get("active") is Dictionary or not appointments.active.is_empty():return {}
	var board:Dictionary=expansions.get("industry",{})
	if not board.get("day") is int or board.day!=vv.day:return {}
	var station:Dictionary={}
	for entry:Dictionary in board.get("stations",[]):
		if entry.get("id","")!="separator":continue
		if not station.is_empty() or not entry.get("installed") is bool or not entry.installed:return {}
		station=entry
	if station.is_empty():return {}
	var id:=""
	for job:Dictionary in station.get("jobs",[]):
		if not job.get("ready") is bool:return {}
		if not job.ready:continue
		if not id.is_empty() or not job.get("started") is bool or not job.started or not job.get("id") is String:return {}
		id=job.id
		if id.length()!=7 or not id.begins_with("n") or not id.right(6).is_valid_int() or int(id.right(6))<=0 or id!="n%06d"%int(id.right(6)):return {}
	if id.is_empty():return {}
	var wanted:Dictionary={"rig":"separator","job":id}
	var current:Dictionary={}
	for control:Dictionary in station.get("controls",[]):
		if control.get("action")!="ind_collect":continue
		if not current.is_empty() or control.get("args")!=wanted or not control.get("disabled") is bool or control.disabled:return {}
		if not control.get("label") is String or control.label.is_empty():return {}
		current=control
	if current.is_empty():return {}
	var matches:=0
	for control:Dictionary in board.get("buttons",[]):
		if control.get("action")=="ind_collect" and control.get("args")==wanted:
			if control!=current:return {}
			matches+=1
	if matches!=1:return {}
	return current.duplicate(true)

func _counter_collect_local()->Dictionary:
	if not is_instance_valid(shop) or not is_instance_valid(shop.screen) or get_parent()!=shop.screen or shop.physical!=self:return {}
	if not is_visible_in_tree() or not get_window().has_focus() or not prep or identity_readonly or night_rig or shop.menu_visible or not shop.detail_mode.is_empty():return {}
	if v.is_empty() or not visit.is_empty() or not _stock_filter_idle() or stock_filter.pointer_owned() or gesture.cover_dialog():return {}
	if shop._lease_welcome_new or not shop.drag_uid.is_empty() or not shop.selection.is_empty() or not shop.group_select.is_empty():return {}
	if _owned_casing_scan_live() or not _owned_casing_keys.is_empty() or _prep_letter_is_open or is_instance_valid(_water_supply_paper) or not _water_supply_ups.is_empty():return {}
	if _bunk_bottle_active() or copy_page or _copy_slot_open() or owner_market.opened or not standard_paper.is_empty() or not _familiar_paper().is_empty():return {}
	if not portable_relocate.phase.is_empty() or portable_relocate.left_down or portable_relocate.swallow_release or portable_open_release:return {}
	if not inlet.pins.all(func(u):return str(u).is_empty()) or not inlet.wf1_sample.is_empty() or not inlet.wf2_cup.is_empty():return {}
	if not amber_station.file_press.is_empty() or amber_station.slots.get("shell","")!="" or amber_station.slots.get("fruit","")!="":return {}
	var frame:=Rect2(Vector2.ZERO,size)
	if not frame.encloses(COUNTER_SEPARATOR_TAB) or not frame.encloses(COUNTER_SEPARATOR_PAPER):return {}
	return counter_separator_row(v)

func counter_separator_owns(paper:Control,fresh:Dictionary)->Dictionary:
	if not COUNTER_SEPARATOR_PICKUP or not is_instance_valid(_counter_collect_paper) or paper!=_counter_collect_paper:return {}
	if not paper.is_visible_in_tree() or paper.is_queued_for_deletion() or paper.get_parent()!=self or _counter_collect_open_basis.is_empty():return {}
	var exact:=_counter_collect_local()
	if exact.is_empty() or fresh.get("rev")!=v.get("rev") or fresh.get("day")!=v.get("day") or counter_separator_row(fresh)!=exact:return {}
	if _counter_collect_open_basis!={"rev":v.rev,"day":v.day,"row":exact}:return {}
	return exact

func _counter_collect_close(keep_focus:=false)->void:
	var old:Panel=_counter_collect_paper
	var b:Control=get_viewport().gui_get_focus_owner() if is_inside_tree() else null
	var restore:bool=keep_focus and is_instance_valid(old) and is_instance_valid(b) and old.is_ancestor_of(b)
	if is_instance_valid(shop) and _counter_collect_press.has("intent") and not _counter_collect_press.intent.is_empty():shop._counter_backroom_cancel()
	_counter_collect_press.clear()
	_counter_collect_open_basis.clear()
	_counter_collect_paper=null
	_counter_collect_fold=null
	_counter_collect_take=null
	if is_instance_valid(old):
		old.hide()
		old.queue_free()
	if not restore or not is_inside_tree() or not is_visible_in_tree() or not get_window().has_focus() or not is_instance_valid(shop) or shop.physical!=self or get_parent()!=shop.screen:return
	var current_focus:Control=get_viewport().gui_get_focus_owner()
	if current_focus!=null and current_focus!=b:return
	if is_instance_valid(_counter_collect_tab) and not _counter_collect_local().is_empty():
		_counter_collect_tab.show()
		_counter_collect_tab.grab_focus()
	else:grab_focus()

func _counter_collect_button(parent:Control,name_:String,caption:String,area:Rect2)->Button:
	var b:Button=shop._btn(parent,caption,area.position.x,area.position.y,area.size.x,area.size.y,func():pass)
	b.name=name_
	b.accessibility_name=caption
	b.focus_mode=FOCUS_ALL
	b.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
	b.add_theme_font_size_override("font_size",12)
	return b

func _counter_collect_sync()->void:
	var row:=_counter_collect_local()
	if row.is_empty():
		if is_instance_valid(_counter_collect_tab):_counter_collect_tab.hide()
		_counter_collect_close()
		return
	if not _counter_collect_open_basis.is_empty():
		var focus:Control=get_viewport().gui_get_focus_owner()
		if _counter_collect_open_basis!={"rev":v.rev,"day":v.day,"row":row} or not is_instance_valid(_counter_collect_paper) or not is_instance_valid(focus) or not _counter_collect_paper.is_ancestor_of(focus):_counter_collect_close()
	if not is_instance_valid(_counter_collect_tab):
		var caption:="Ready" if shop._launch_english() else "领成品"
		if face.get_string_size(caption,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x>37.0:return
		_counter_collect_tab=_counter_collect_button(self,"CounterSeparatorPickup",caption,COUNTER_SEPARATOR_TAB)
	_counter_collect_tab.visible=not is_instance_valid(_counter_collect_paper)

func _counter_collect_open()->void:
	var row:=_counter_collect_local()
	if row.is_empty():return
	var fresh:Dictionary=shop.core.view()
	if row!=counter_separator_row(fresh) or not fresh.get("rev") is int or fresh.rev!=v.rev:return
	var english:bool=shop._launch_english()
	var heading:String=("Clear Tide ×1 · " if english else "澄潮液 ×1 · ")+str(row.args.job)
	var fold:="Fold" if english else "合上"
	var claim:="Collect · 0 C" if english else "领取 · 0 C"
	if face.get_string_size(heading,HORIZONTAL_ALIGNMENT_LEFT,-1,13).x>221.0:return
	if face.get_string_size(fold,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x>61.0 or face.get_string_size(claim,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x>108.0:return
	var paper:Panel=shop._box(self,710,31,244,56,Color("#302921"),GOLD)
	paper.name="CounterSeparatorPickupPaper"
	paper.clip_contents=true
	_counter_collect_paper=paper
	_counter_collect_open_basis={"rev":v.rev,"day":v.day,"row":row}
	var heading_label:Label=shop._label(paper,heading,9,2,226,20,13,CREAM)
	heading_label.accessibility_name=heading
	_counter_collect_fold=_counter_collect_button(paper,"CounterSeparatorPickupFold",fold,Rect2(7,25,78,26))
	_counter_collect_take=_counter_collect_button(paper,"CounterSeparatorPickupTake",claim,Rect2(108,25,126,26))
	_counter_collect_tab.hide()
	# Arrive on the harmless fold control, never the write action.
	_counter_collect_fold.grab_focus()

func _counter_collect_box(b:Button)->bool:
	if not is_instance_valid(b) or not b.is_visible_in_tree() or b.is_queued_for_deletion() or b.disabled:return false
	if is_instance_valid(_counter_collect_paper):return b==_counter_collect_take or b==_counter_collect_fold
	return b==_counter_collect_tab

func _counter_collect_input(e:InputEvent)->bool:
	if e is InputEventMouseMotion and _counter_collect_press.get("stroke")=="m:%d"%e.device:
		var target:Button=null
		for candidate:Button in [_counter_collect_tab,_counter_collect_fold,_counter_collect_take]:
			if is_instance_valid(candidate) and candidate.get_instance_id()==_counter_collect_press.get("button"):target=candidate
		if not _counter_collect_box(target) or not target.has_focus() or not Rect2(Vector2.ZERO,target.size).has_point(target.get_global_transform_with_canvas().affine_inverse()*e.position):
			_counter_collect_close()
		return true
	if not (e is InputEventKey or e is InputEventMouseButton):return false
	_counter_collect_sync()
	var mouse:=e is InputEventMouseButton
	var k:int=e.keycode if e is InputEventKey else 0
	var stroke:String=""
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:stroke="m:%d"%e.device
	elif e is InputEventKey and k in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE,KEY_ESCAPE]:
		stroke="k:%d:%d"%[e.device,e.physical_keycode if e.physical_keycode!=0 else k]
	var b:Button=(get_viewport().gui_get_hovered_control() if mouse else get_viewport().gui_get_focus_owner()) as Button
	var target:=_counter_collect_box(b)
	if mouse and target:
		var event:=e as InputEventMouseButton
		target=b.is_hovered() and Rect2(Vector2.ZERO,b.size).has_point(b.get_global_transform_with_canvas().affine_inverse()*event.position)
	if not stroke.is_empty() and not e.is_pressed() and _counter_collect_ups.erase(stroke):
		var prior:=_counter_collect_press.duplicate()
		if prior.get("stroke")!=stroke:return true
		_counter_collect_press.clear()
		if not target or not b.has_focus() or b.get_instance_id()!=prior.button or b.get_global_transform_with_canvas()!=prior.transform or b.size!=prior.size or _counter_collect_local()!=prior.row or v.rev!=prior.rev:
			if not prior.intent.is_empty():shop._counter_backroom_cancel()
			return true
		if b==_counter_collect_tab:_counter_collect_open()
		elif b==_counter_collect_fold:_counter_collect_close(true)
		elif b==_counter_collect_take and not prior.intent.is_empty():
			shop._counter_backroom_confirm(_counter_collect_paper,prior.intent)
			_counter_collect_close(true)
		return true
	if not e.is_pressed():return false
	if k==KEY_ESCAPE:
		if (is_instance_valid(_counter_collect_paper) and target) or not _counter_collect_press.is_empty():
			_counter_collect_ups[stroke]=true
			_counter_collect_close(true)
			return true
		return false
	if not target or stroke.is_empty():
		if is_instance_valid(_counter_collect_paper) and (mouse or k not in [KEY_TAB,KEY_SHIFT,KEY_CTRL,KEY_ALT,KEY_META]):_counter_collect_close()
		return false
	if e.is_echo():return true
	if _counter_collect_press.get("stroke")==stroke:return true
	_counter_collect_ups[stroke]=true
	# A simultaneous second input may be consumed, never armed.
	if not _counter_collect_press.is_empty():return true
	if e is InputEventMouseButton and e.double_click:return true
	if e is InputEventKey and (e.ctrl_pressed or e.alt_pressed or e.meta_pressed or e.shift_pressed):return true
	if mouse:b.grab_focus()
	if not b.has_focus() or k==KEY_ESCAPE:return true
	var row:=_counter_collect_local()
	if row.is_empty():return true
	var intent:Dictionary={}
	if b==_counter_collect_take:
		intent=shop._counter_backroom_arm(_counter_collect_paper,"separator_pickup")
		if intent.is_empty() or intent.get("row",{})!=row:
			shop._counter_backroom_cancel()
			return true
	_counter_collect_press={"button":b.get_instance_id(),"transform":b.get_global_transform_with_canvas(),"size":b.size,"rev":v.rev,"stroke":stroke,"row":row,"intent":intent}
	return true

func _water_supply_close(restore_focus:bool=false)->void:
	if not is_instance_valid(_water_supply_paper):return
	var old:Panel=_water_supply_paper
	_water_supply_paper=null
	_water_supply_quote=null
	_water_supply_buttons.clear()
	_water_supply_stamp.clear()
	_water_supply_press.clear()
	shop._counter_backroom_cancel()
	old.hide()
	old.queue_free()
	if restore_focus and is_inside_tree() and is_visible_in_tree():grab_focus()

func _water_supply_caption(key:String)->String:
	var words:Dictionary={
		"title":["柜边补货","Store supply"],"fold":["收起","Fold"],
		"confirm":["确认进货","Confirm order"],"legacy":["进货单","Order sheet"]}
	return str(words[key][1 if shop._launch_english() else 0])

func _water_supply_word_fits(word:String,width:float)->bool:
	return not word.is_empty() and not word.contains("\n") and face.get_string_size(word,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x<=width

func _water_supply_open()->bool:
	if is_instance_valid(_water_supply_paper):return true
	if prep or identity_readonly or night_rig or not _bunk_room_clear():return false
	if commercial_ticket(v)!="sell" or visit.get("want","")!="bottled_water":return false
	var paper:Panel=shop._box(self,WATER_SUPPLY_PAPER.position.x,WATER_SUPPLY_PAPER.position.y,WATER_SUPPLY_PAPER.size.x,WATER_SUPPLY_PAPER.size.y,Color("#332b24"),GOLD)
	paper.name="CounterBackroomPaper"
	paper.clip_contents=true
	_water_supply_paper=paper
	var stamp:Dictionary=shop._counter_backroom_stamp(shop.core.view(),paper,"supply")
	if stamp.is_empty() or not _water_supply_word_fits(str(stamp.row.label),161.0):
		_water_supply_close()
		return false
	for key:String in WATER_SUPPLY_ORDER:
		var area:Rect2=WATER_SUPPLY_BUTTONS[key]
		if not _water_supply_word_fits(_water_supply_caption(key),area.size.x-16.0):
			_water_supply_close()
			return false
	if not _water_supply_word_fits(_water_supply_caption("title"),98.0):
		_water_supply_close()
		return false
	shop._label(paper,_water_supply_caption("title"),8,5,114,23,14,GOLD)
	_water_supply_quote=shop._label(paper,str(stamp.row.label),8,32,177,23,14,CREAM)
	_water_supply_quote.accessibility_name=_water_supply_quote.text
	for key:String in WATER_SUPPLY_ORDER:
		var area:Rect2=WATER_SUPPLY_BUTTONS[key]
		# Real Controls for focus and the drawn button; _input owns an exact completed stroke.
		# No free-standing pressed callback can advance the operation.
		var b:Button=shop._btn(paper,_water_supply_caption(key),area.position.x,area.position.y,area.size.x,area.size.y,func():pass,false,key=="confirm")
		b.name={"fold":"CounterWaterFold","confirm":"CounterWaterConfirm","legacy":"CounterWaterLegacy"}[key]
		b.accessibility_name=b.text
		b.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
		_water_supply_buttons[key]=b
	_water_supply_stamp=stamp
	var fold:Button=_water_supply_buttons["fold"]
	fold.grab_focus()
	return true

func _water_supply_sync(fresh:Dictionary)->bool:
	if not is_instance_valid(_water_supply_paper):return false
	var observed:Dictionary=shop._counter_backroom_stamp(fresh,_water_supply_paper,"supply")
	if observed.is_empty() or not _water_supply_word_fits(str(observed.row.label),161.0):
		_water_supply_close()
		return false
	for key:String in ["screen","counter","paper","day","visit","ticket"]:
		if observed.get(key)!=_water_supply_stamp.get(key):
			_water_supply_close()
			return false
	if observed==_water_supply_stamp:return true
	# Repaint public price, but retire any old release, even at the same revision.
	shop._counter_backroom_cancel()
	_water_supply_press.clear()
	_water_supply_stamp=observed
	_water_supply_quote.text=str(observed.row.label)
	_water_supply_quote.accessibility_name=_water_supply_quote.text
	var fold:Button=_water_supply_buttons["fold"]
	fold.grab_focus()
	return false

func _water_supply_control(local:Vector2)->Button:
	if not is_instance_valid(_water_supply_paper):return null
	for key:String in WATER_SUPPLY_ORDER:
		var b:Button=_water_supply_buttons.get(key)
		if is_instance_valid(b) and b.is_visible_in_tree() and not b.disabled and b.get_rect().has_point(local-_water_supply_paper.position):
			return b
	return null

func _water_supply_focused()->Button:
	var focus:Control=get_viewport().gui_get_focus_owner()
	return focus as Button if focus in _water_supply_buttons.values() else null

func _water_supply_begin(b:Button,stroke:String)->void:
	if not is_instance_valid(b) or b.disabled or not b.is_visible_in_tree() or not b.has_focus():return
	if not _water_supply_press.is_empty():
		shop._counter_backroom_cancel()
		_water_supply_press.clear()
		return
	var intent:Dictionary={}
	if b==_water_supply_buttons["confirm"]:
		intent=shop._counter_backroom_arm(_water_supply_paper,"supply")
		if intent.is_empty() or intent.get("row",{})!=_water_supply_stamp.get("row",{}):
			shop._counter_backroom_cancel()
			return
	_water_supply_press={"stroke":stroke,"control":b.get_instance_id(),"basis":_water_supply_stamp.duplicate(true),
		"transform":b.get_global_transform_with_canvas(),"size":b.size,"intent":intent}

func _water_supply_end(b:Button,stroke:String)->void:
	var origin:Dictionary=_water_supply_press.duplicate(true)
	_water_supply_press.clear()
	if origin.is_empty() or origin.get("stroke","")!=stroke or not is_instance_valid(b) or not b.has_focus() or not b.is_visible_in_tree() or b.disabled:
		shop._counter_backroom_cancel()
		return
	if origin.control!=b.get_instance_id() or origin.basis!=_water_supply_stamp or origin.transform!=b.get_global_transform_with_canvas() or origin.size!=b.size:
		shop._counter_backroom_cancel()
		return
	if b==_water_supply_buttons["fold"]:
		_water_supply_close(true)
	elif b==_water_supply_buttons["legacy"]:
		_water_supply_close()
		shop._booth_page("exp")
	elif b==_water_supply_buttons["confirm"] and not origin.intent.is_empty():
		# Stay mounted through the original one-use guard. No stock write here.
		shop._counter_backroom_confirm(_water_supply_paper,origin.intent)
		if is_inside_tree() and is_visible_in_tree():
			_water_supply_close()
			grab_focus()

func _water_supply_input(e:InputEvent)->bool:
	var stroke:String=""
	var down:bool=false
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:
		stroke="mouse";down=e.pressed
	elif e is InputEventKey and e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE,KEY_TAB,KEY_ESCAPE]:
		stroke="key:"+str(e.keycode);down=e.pressed
	var consumed_up:bool=not stroke.is_empty() and not down and _water_supply_ups.erase(stroke)
	# A lost up dies with its old stroke; a fresh down is never that stroke.
	if not stroke.is_empty() and down and not (e is InputEventKey and e.echo):_water_supply_ups.erase(stroke)
	if not is_instance_valid(_water_supply_paper) or not _water_supply_paper.is_visible_in_tree():return consumed_up
	if e is InputEventMouseMotion:
		var at:Vector2=get_global_transform_with_canvas().affine_inverse()*e.position
		if not _water_supply_press.is_empty() and _water_supply_press.stroke=="mouse":
			var b:Button=_water_supply_control(at)
			if not is_instance_valid(b) or b.get_instance_id()!=_water_supply_press.control:
				shop._counter_backroom_cancel()
				_water_supply_press.clear()
			return true
		return WATER_SUPPLY_PAPER.has_point(at)
	if not (e is InputEventMouseButton or e is InputEventKey):return consumed_up
	var unchanged:bool=_water_supply_sync(shop.core.view())
	if not is_instance_valid(_water_supply_paper):return consumed_up
	if e is InputEventMouseButton:
		var at:Vector2=get_global_transform_with_canvas().affine_inverse()*e.position
		if e.pressed and not WATER_SUPPLY_PAPER.has_point(at):
			_water_supply_close()
			return false
		var b:Button=_water_supply_control(at)
		if e.button_index==MOUSE_BUTTON_LEFT:
			if consumed_up and unchanged:_water_supply_end(b,stroke)
			elif e.pressed and WATER_SUPPLY_PAPER.has_point(at):
				_water_supply_ups[stroke]=true
				if unchanged and is_instance_valid(b):
					b.grab_focus()
					_water_supply_begin(b,stroke)
		return consumed_up or WATER_SUPPLY_PAPER.has_point(at)
	if e.keycode in [KEY_SHIFT,KEY_CTRL,KEY_ALT,KEY_META]:return false
	if not e.pressed:
		if consumed_up and unchanged and e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:_water_supply_end(_water_supply_focused(),stroke)
		return consumed_up
	if not e.echo and not is_instance_valid(_water_supply_focused()):
		_water_supply_close()
		return false
	if stroke.is_empty():
		if not e.echo:_water_supply_close()
		return false
	if e.echo:return true
	_water_supply_ups[stroke]=true
	if e.keycode==KEY_ESCAPE:
		_water_supply_close(true)
	elif e.keycode==KEY_TAB:
		shop._counter_backroom_cancel()
		_water_supply_press.clear()
		var focused:Button=_water_supply_focused()
		var index:int=0
		for j:int in range(WATER_SUPPLY_ORDER.size()):
			if _water_supply_buttons[WATER_SUPPLY_ORDER[j]]==focused:index=j;break
		var next_key:String=WATER_SUPPLY_ORDER[posmod(index+(-1 if e.shift_pressed else 1),WATER_SUPPLY_ORDER.size())]
		var next:Button=_water_supply_buttons[next_key]
		next.grab_focus()
	elif unchanged:_water_supply_begin(_water_supply_focused(),stroke)
	return true

func _act(key:String)->void:
	if _bunk_bottle_active():return
	var standard:=standard_counter_offer(v)
	if not standard.is_empty() and _standard_key(key):
		var intent:=_standard_stamp(key)
		if intent.is_empty():return
		match key:
			"standard/open":
				standard_paper=_standard_subject(standard)
				standard_epoch+=1
				queue_redraw()
				return
			"standard/fold":_standard_fold();return
			"standard/return":_cancel();return
		# handle/bell/close reach the existing action below, not a substitute
		# contract, day transition, drawer or desk command.
	if key=="bunk_original_paper":
		var stamp:=_bunk_paper_stamp()
		if not stamp.is_empty():shop._open_bunk_counter_paper(self,stamp)
		return
	if key in ["familiar_invite","familiar_counter"]:_familiar_execute(key);return
	if key.begins_with("owner_market/"):
		owner_market.act(self,key)
		return
	if key.begins_with("stock_filter/"):
		var step:=int(key.trim_prefix("stock_filter/"))
		if stock_filter.navigate(step,_stock_filter_idle()):queue_redraw()
		return
	if key=="wf2_press":
		inlet.wf2_press(self)
		return
	if key.begins_with("civic_"):
		_civic_act(key)
		return
	if key.begins_with("copy_slip_"):
		_copy_act(key)
		return
	if copy_page:_copy_close()
	if key.begins_with("staff_"):
		_staff_act(key)
		return
	if key.begins_with("permit_"):
		_permit_act(key)
		return
	if _compact_active() and (key in ["bell","close","shift"] or key.begins_with("water/")):
		_compact_hint()
		return
	if key=="amber_file":
		# Keyboard activation is one deliberate event; mouse uses its captured ticket/revision.
		amber_station.do_file(self,amber_station.file_intent(self))
		return
	if key=="amber_seal":
		amber_station.seal(self)
		return
	if key=="amber_ready":
		amber_station.begin(self,cursor)
		return
	if key.begins_with("rig/"):
		rig.act(self,key.trim_prefix("rig/"))
		return
	if key.begins_with("water/"):
		inlet.act(self,key.trim_prefix("water/"))
		return
	match key:
		"handle":_pull()
		"bell":
			if prep:shop._booth_page("night_hub")
			elif visit.is_empty():shop._booth_page("files")
			elif _permit_live():_permit_act("permit_leave")
			elif _familiar_live():_familiar_execute("familiar_leave")
			elif _courier_live():
				if is_instance_valid(courier_board) and not courier_board.held:
					var card:Dictionary=courier_board.card
					_courier_request("courier_refuse",{"visit":card.visit_id,"uid":card.uid,"dispatch":card.id})
			else:
				var prior:=v
				var records:=gesture.before(self,"decline")
				var host=shop
				# The portrait has no authored carry-off pose. A genuine decline
				# clears it naturally; do not show another actor's hands or face.
				var custom_face:bool=not ferry_portrait_visit.is_empty() or not original_vendor_scope(prior).is_empty() or not standard_counter_offer(prior).is_empty()
				shop._run("decline")
				if not custom_face and is_instance_valid(host.physical) and host.physical!=self:
					host.physical.gesture.sent_away(host.physical,prior,records)
					host.physical._exchange_gate()
		"shift":
			inlet.close()
			page=posmod(page+1,int(v.bays))
			shop.bay_page=page
			queue_redraw()
		"glass":_message("整备时拖入最多三件样品，引来不同客人")
		"scope":
			if shop._desk_available(1):shop._port_open(1)
			elif not prep:_message("明早送来验货镜。")
		"close":shop._desk_close_current_counter(self)
		"files":shop._booth_page("night_hub" if prep else "files")
		"exp":
			if not _water_supply_open():shop._tools()
		_:shop._booth_page(key)

func _control(p:Vector2)->String:
	if _permit_tab() and PERMIT_TAB.has_point(p):return "permit_tab"
	if _permit_show() and PERMIT_BAY.has_point(p):
		if PERMIT_BACK.has_point(p):return "permit_leave" if _permit_live() else "permit_hide"
		if PERMIT_ACTION.has_point(p):
			if _permit_live():return "permit_confirm" if permit_sheet else "permit_read"
			if v.shop_permit.state=="ready":return "permit_enter"
		return "permit_idle"
	var civic:=_civic_keys(p)
	if not civic.is_empty():return civic
	var review:=_staff_controls(p)
	if not review.is_empty():return review
	var copy:=_copy_keys(p)
	if not copy.is_empty():return copy
	var market:=owner_market.control(self,p)
	if not market.is_empty():return market
	if FAMILIAR_BUTTON.has_point(p):
		var key:=_familiar_right(_familiar_paper())
		if not key.is_empty():return key
	if BUNK_PAPER_TAB.has_point(p) and not _bunk_paper_stamp().is_empty():return "bunk_original_paper"
	var standard:=standard_counter_offer(v)
	if not standard.is_empty():
		if _standard_open(standard):
			if STANDARD_SLIP_BAY.has_point(p):
				if STANDARD_SLIP_FOLD.has_point(p):return "standard/fold"
				if STANDARD_SLIP_RETURN.has_point(p) and staged.has(standard.uid):return "standard/return"
				return "standard/idle"
		elif STANDARD_SLIP_TAB.has_point(p) and _bunk_room_clear():return "standard/open"
		if HANDLE.has_point(p) and (not _standard_open(standard) or not staged.has(standard.uid)):return ""
		if BELL.has_point(p) and (not _standard_open(standard) or not staged.is_empty()):return ""
		if Rect2(850,483,88,29).has_point(p) and not staged.is_empty():return ""
	if _receiving() and (HANDLE.has_point(p) or BELL.has_point(p)):return ""
	if amber_station.shown(self):
		if amber_station.can_pick(self,p):return "amber_ready"
		if amber_station.SWITCH.has_point(p):
			if not amber_station.file_intent(self).is_empty():return "amber_file"
			if amber_station.job(self).is_empty():return "amber_seal"
	if v.has("dry"):
		if inlet.wf2_control(self,p):return "wf2_press"
		var actuator:String=rig.control(self,p)
		if actuator!="":return "rig/"+actuator
		var gear:=inlet.control(p)
		if gear!="":return "water/"+gear
	if HANDLE.has_point(p):return "handle"
	if BELL.has_point(p):return "bell"
	if PAD.has_point(p):return "scope"
	if GLASS.has_point(p):return "glass"
	if p.distance_to(KNOB)<43 and not _familiar_live():return "knob"
	if Rect2(670,480,103,32).has_point(p) and int(v.bays)>1:return "shift"
	if Rect2(850,483,88,29).has_point(p) and not prep:return "close"
	if Rect2(771,92,122,34).has_point(p):return "files"
	for key in NAV:
		if NAV[key].has_point(p):return key
	return ""

func _change(n:int)->void:
	if _familiar_live():return
	var standard:=standard_counter_offer(v)
	if not standard.is_empty() and (not _standard_open(standard) or int(visit.get("round",0))>0):return
	if staged.is_empty():_message("先摆货，再转动价盘",true);return
	bid=clampi(bid+n,1,100000)
	note="报价 %d · 参考 %d"%[bid,fair]
	note_bad=false
	queue_redraw()

# Quiet strict preparation, or the unchanged stable ordinary-day route.
# A valid Core case list is necessary; the art grants no scope or title.
func _portable_ready()->bool:
	if _desk_care_live():return false
	if prep:return _desk_portable_prep()
	return not prep and not night_rig and not shop.menu_visible and shop.detail_mode=="" and v.get("phase","")=="open" and not v.get("portable_case",{}).get("boxes",[]).is_empty() and visit.has("funds_hint") and not visit.has("ticket") and not visit.get("commission",false) and visit.get("side","") in ["offers","seeks"] and not _receiving() and not gesture.hide_incoming() and staged.is_empty() and held.is_empty() and pressed.is_empty() and not spinning and not is_instance_valid(folio) and not _compact_active() and not _paid_active() and not inlet.opened and not inlet.active() and inlet.draining=="" and not rig.active() and not amber_station.carrying and not _staff_show() and not _civic_show() and not _permit_show() and not (is_instance_valid(courier_board) and courier_board.visible)

func _portable_live()->bool:
	return is_instance_valid(portable_view) and portable_view.visible

func _portable_outer_at(at:Vector2,root_only:bool)->Dictionary:
	if not GRID.has_point(at):return {}
	var uid:String=_hit(at)
	if uid.is_empty() or uid in visitors or uid in inlet.pins:return {}
	for row in v.items:
		if row.uid!=uid or int(row.bay)!=page or not _rect(row,row).has_point(at):continue
		if not root_only:return row
		if row.def not in ["cargo_case","insulated_case"]:return {}
		for box in v.get("portable_case",{}).get("boxes",[]):
			if box.uid==uid:return row
	return {}

func _portable_stock_slot(at_viewport:Vector2,offset:Vector2i,_turn_value:int)->Dictionary:
	var point:Vector2=get_global_transform_with_canvas().affine_inverse()*at_viewport
	if not GRID.has_point(point):return {}
	var target:Vector2i=Vector2i(((point-GRID.position)/44.0).floor())-offset
	if target.x<0 or target.y<0:return {}
	return {"bay":page,"x":target.x,"y":target.y}

func _portable_art(sku:String)->Dictionary:
	var info:Dictionary=shop.core.item_defs.get(sku,{})
	var label:String=str(info.get("en" if shop._launch_english() else "name",""))
	var industry:bool=shop.industry_icons.has(sku)
	var raw:int=shop.industry_icons.get(sku,shop.item_indexes.get(sku,-1))
	if raw<0:return {"label":label}
	var idx:int=raw+16 if industry else raw-8
	var t:=AtlasTexture.new()
	if idx>=0 and idx<32:
		t.atlas=PIER_WARES
		t.region=Rect2((idx%8)*80,floori(idx/8.0)*80,80,80)
	else:
		t.atlas=shop._tex("res://assets/items/"+("industry_items" if industry else "items")+".png")
		t.region=Rect2((raw%8)*32,floori(raw/8.0)*32,32,32)
	return {"image":t,"label":label}

func _portable_reply(action:String,args:Dictionary)->Dictionary:
	if action not in ["portable_put","portable_take","portable_close"]:return {"ok":false,"code":"PORTABLE_COMMAND"}
	# No revision rewrite: the component sends the exact view it still owns.
	var result:Dictionary=shop.core.apply(action,args)
	if result.ok:
		if action in ["portable_put","portable_take"]:
			shop._auto()
			shop._sound("place")
		_refresh(shop.core.view())
	else:
		shop._sound("warn")
	return result

func _portable_open(row:Dictionary)->void:
	var result:Dictionary=shop.core.apply("portable_open",{"box_uid":row.uid,"rev":v.rev})
	if not result.ok:return
	_refresh(shop.core.view())
	if not is_instance_valid(portable_view):
		portable_view=PortableView.instantiate()
		add_child(portable_view)
		portable_view.position=PORTABLE_AT
		portable_view.lettering=face
	var lang:String="en" if shop._launch_english() else "zh"
	portable_view.cold_shell=row.def=="insulated_case"
	if portable_view.connect_open_case(row.uid,Callable(shop.core,"view"),_portable_reply,_portable_stock_slot,_portable_art,lang):
		shop._sound("click")
	else:
		var active:Dictionary=v.get("portable_case",{}).get("active",{})
		if active.get("box_uid")==row.uid and active.get("token") is int:
			_portable_reply("portable_close",{"box_uid":row.uid,"token":active.token,"rev":v.rev})
		_message("Crate unavailable." if lang=="en" else "货匣暂不可打开。",true)

func _portable_pointer(event:InputEventMouse)->bool:
	var at:Vector2=event.position
	if _portable_live():
		cursor=at
		var panel_point:Vector2=at-PORTABLE_AT
		if portable_open_release and event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and not event.pressed:
			portable_open_release=false
			return true
		if held!="" and Rect2(Vector2.ZERO,portable_view.EXTENT).has_point(panel_point):
			var row:Dictionary=items.get(held,{})
			if not row.is_empty():portable_view.begin_stock_grip(held,Vector2i(row.w,row.h),angle,local_cell)
			held=""
			queue_redraw()
		if portable_view.route_pointer(event,panel_point):
			if not _portable_live():held=""
			return true
		# While held open, do not let dormant tray/inspection buttons accept
		# a second drop; only a genuine outer title can begin a deposit.
		if event is InputEventMouseButton:
			if event.button_index==MOUSE_BUTTON_LEFT and event.pressed and held=="":
				var item:Dictionary=_portable_outer_at(at,false)
				var active:Dictionary=v.get("portable_case",{}).get("active",{})
				if not item.is_empty() and item.uid!=active.get("box_uid") and item.def not in ["cargo_case","insulated_case"]:
					_begin(item.uid)
			elif (event.button_index==MOUSE_BUTTON_LEFT and not event.pressed) or event.button_index==MOUSE_BUTTON_RIGHT:
				held=""
				queue_redraw()
		if event is InputEventMouseMotion:queue_redraw()
		return true
	if is_instance_valid(portable_view) and portable_view.route_pointer(event,at-PORTABLE_AT):return true
	if not portable_press.is_empty():
		if event is InputEventMouseMotion and at.distance_to(portable_press.at)>=7:
			var prior:Dictionary=portable_press
			portable_press={}
			var root_row:Dictionary=_portable_outer_at(prior.at,true)
			if _portable_ready() and root_row.get("uid")==prior.uid and int(v.rev)==int(prior.rev):
				cursor=prior.at
				_begin(prior.uid)
				cursor=at
				queue_redraw()
			return true
		if event is InputEventMouseButton and event.button_index in [MOUSE_BUTTON_LEFT,MOUSE_BUTTON_RIGHT]:
			portable_press={}
			return true
		return true
	if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and event.pressed and _portable_ready():
		var original:Dictionary=_portable_outer_at(at,true)
		if not original.is_empty():
			if event.double_click:
				portable_open_release=true
				_portable_open(original)
			else:
				portable_press={"at":at,"uid":original.uid,"rev":v.rev}
			return true
	return false

## A visible storage filter is local presentation, not a new Core lane.
func _stock_filter_visible()->bool:
	if not is_instance_valid(shop) or v.is_empty() or not shop.detail_mode.is_empty() or shop.menu_visible or night_rig:return false
	var daytime:bool=v.get("phase","")=="open" or (prep and v.get("exp",{}).get("life",{}).get("phase","")=="prep")
	if not daytime or v.get("lease_welcome",{}).get("active",false):return false
	if not visit.get("side","") in ["","offers","seeks"] or visit.has("ticket") or visit.get("commission",false):return false
	return not is_instance_valid(folio) and not _compact_active() and not _paid_active() and not _portable_live() and not _staff_show() and not _civic_show() and not _permit_show() and not (is_instance_valid(courier_board) and courier_board.visible) and not inlet.opened

func _stock_filter_idle()->bool:
	return _stock_filter_visible() and held.is_empty() and pressed.is_empty() and staged.is_empty() and not spinning and not _receiving() and not gesture.hide_incoming() and not rig.active() and not inlet.active() and inlet.draining.is_empty() and inlet.wf2_hold.is_empty() and not amber_station.carrying and portable_press.is_empty()

func _stock_filter_token()->String:
	return "%s|%s|%s|%s|%s|%s"%[get_instance_id(),v.get("day",0),v.get("phase",""),visit.get("id",""),page,v.get("rev",0)]

func _stock_filter_projection(rects:Dictionary)->Dictionary:
	var suspended:Array=inlet.pins.duplicate()
	if held!="":suspended.append(held)
	if v.has("dry"):
		var seated:String=rig.seated(self)
		if seated!="":suspended.append(seated)
	return stock_filter.stock_projection(v,page,rects,suspended)

func _gui_input(event:InputEvent)->void:
	if (is_instance_valid(shop) and shop._desk_night_live()) or _desk_care_live():
		accept_event()
		return
	if identity_readonly:
		accept_event()
		return
	if event is InputEventMouse and _bunk_bottle_active():
		if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT:shop._bunk_bottle_close()
		accept_event()
		return
	if event is InputEventMouse and portable_relocate.pointer(self,event):
		accept_event()
		return
	if event is InputEventMouse and _portable_pointer(event):
		accept_event()
		return
	if is_instance_valid(folio):return
	if _compact_active() and event is InputEventMouse:
		if event is InputEventMouseButton and event.pressed:
			if event.button_index==MOUSE_BUTTON_RIGHT:_compact_close()
			elif event.button_index==MOUSE_BUTTON_LEFT:_compact_hint()
		accept_event()
		return
	if _paid_active() and event is InputEventMouse:
		# The two child stations own their own hit areas. The unchanged counter
		# stays visible, but reaching it cannot trade, expand or dismiss a guest
		# until their original is deliberately put back on the same table.
		if event is InputEventMouseButton and event.pressed:
			if event.button_index==MOUSE_BUTTON_RIGHT:_paid_close()
			elif event.button_index==MOUSE_BUTTON_LEFT:paid_view.feedback("Put the original back first." if shop._launch_english() else "请先把原件放回同一柜台。",true)
		accept_event()
		return
	if is_instance_valid(courier_board) and courier_board.visible and event is InputEventMouse:
		if courier_board.held and event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_RIGHT and event.pressed:
			courier_board.held=false
			courier_board.press=""
			courier_board.queue_redraw()
			accept_event()
			return
		if courier_board.held or (held.is_empty() and not spinning and not rig.active() and not inlet.active() and inlet.draining=="" and not amber_station.carrying):
			var local:InputEventMouse=event.duplicate()
			local.position=courier_board.get_transform().affine_inverse()*event.position
			if courier_board.pointer(local):
				accept_event()
				return
	if event is InputEventMouseButton and _copy_pointer(event):
		accept_event()
		return
	if event is InputEventMouseMotion:
		cursor=event.position
		inlet.motion(cursor)
		keyboard=false
		if spinning:
			var a:float=(cursor-KNOB).angle()
			spun+=wrapf(a-last_angle,-PI,PI)
			last_angle=a
			var ticks:=int(spun*8)
			if ticks!=0:_change(ticks);spun-=ticks/8.0
		mouse_default_cursor_shape=CURSOR_DRAG if not held.is_empty() else (CURSOR_POINTING_HAND if not _hit(cursor).is_empty() or not _control(cursor).is_empty() else CURSOR_ARROW)
		queue_redraw()
	if not event is InputEventMouseButton:return
	cursor=event.position
	if event.button_index==MOUSE_BUTTON_RIGHT and event.pressed:
		amber_station.reset()
		inlet.wf1_sample=""
		inlet.wf2_cancel()
		_cancel()
		return
	if inlet.opened and event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN] and Rect2(141,64,128,37).has_point(cursor):
		inlet.adjust(self,1 if event.button_index==MOUSE_BUTTON_WHEEL_UP else -1)
		return
	if event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN] and STANDARD_SLIP_BAY.has_point(cursor) and _standard_open(standard_counter_offer(v)):
		# The open physical slip owns its wheel input, not the dial underneath.
		accept_event()
		return
	if event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN] and cursor.distance_to(KNOB)<46:
		_change((1 if event.button_index==MOUSE_BUTTON_WHEEL_UP else -1)*(5 if event.shift_pressed else 1))
		return
	if event.button_index!=MOUSE_BUTTON_LEFT:return
	accept_event()
	if event.pressed:
		if held.is_empty() and amber_station.begin(self,cursor):return
		if inlet.wf2_grip(self,cursor):return
		if rig.grip(self,cursor):return
		if inlet.grip(self,cursor):return
		var uid:=_hit(cursor)
		if not uid.is_empty():_begin(uid);return
		pressed=_control(cursor)
		pressed_visit=str(visit.get("id",""))
		bunk_paper_press=_bunk_paper_stamp() if pressed=="bunk_original_paper" else {}
		standard_press=_standard_stamp(pressed) if not standard_counter_offer(v).is_empty() else {}
		if pressed=="amber_file":amber_station.begin_file(self)
		else:amber_station.file_press.clear()
		owner_market_press=owner_market.stamp(self,pressed) if pressed.begins_with("owner_market/") else {}
		familiar_press.clear()
		civic_press=_civic_tag(pressed) if pressed.begins_with("civic_") else {}
		if pressed.begins_with("familiar_") or (_familiar_live() and pressed in ["handle","bell"]):
			familiar_press=_familiar_tag(_familiar_paper(),pressed)
		if pressed=="knob":
			spinning=true
			last_angle=(cursor-KNOB).angle()
			spun=0
		queue_redraw()
	else:
		if amber_station.carrying:amber_station.finish(self,cursor);return
		if inlet.wf2_hold!="":inlet.wf2_finish(self,cursor);return
		if rig.active():rig.finish(self,cursor);return
		if inlet.active():inlet.finish(self,cursor);return
		if not held.is_empty():_drop();return
		var cmd:=pressed
		var press_owner:=pressed_visit
		var prior_bunk:=bunk_paper_press.duplicate()
		bunk_paper_press.clear()
		var prior_standard:=standard_press.duplicate(true)
		standard_press.clear()
		var prior_civic:=civic_press.duplicate()
		civic_press.clear()
		var prior_market:=owner_market_press.duplicate()
		owner_market_press.clear()
		var prior_familiar:=familiar_press.duplicate()
		familiar_press.clear()
		pressed=""
		pressed_visit=""
		spinning=false
		queue_redraw()
		if cmd=="bunk_original_paper" and (prior_bunk.is_empty() or prior_bunk!=_bunk_paper_stamp()):return
		if not prior_standard.is_empty() or (not standard_counter_offer(v).is_empty() and _standard_key(cmd)):
			if prior_standard.is_empty() or prior_standard!=_standard_stamp(cmd):return
		if cmd.begins_with("civic_") and (prior_civic.is_empty() or prior_civic!=_civic_tag(cmd)):return
		if cmd.begins_with("owner_market/") and (prior_market.is_empty() or prior_market!=owner_market.stamp(self,cmd)):return
		if (cmd.begins_with("familiar_") or (_familiar_live() and cmd in ["handle","bell"])) and prior_familiar!=_familiar_tag(_familiar_paper(),cmd):return
		if cmd=="amber_file":
			amber_station.finish_file(self,_control(cursor)==cmd and press_owner==str(visit.get("id","")))
			return
		if cmd!="" and cmd!="knob" and cmd==_control(cursor) and press_owner==str(visit.get("id","")):_act(cmd)

func _input(e:InputEvent)->void:
	if is_instance_valid(shop) and shop.street_busy:return
	if is_instance_valid(shop) and shop._desk_night_live():return
	if _desk_care_live():
		if e is InputEventKey and e.pressed and e.keycode==KEY_ESCAPE:
			if not e.echo:
				if not is_instance_valid(_desk_b_board) or not _desk_b_board.bench_cancel_feed():_desk_care_close(true)
			get_viewport().set_input_as_handled()
		return
	if COUNTER_SEPARATOR_PICKUP and _counter_collect_input(e):
		get_viewport().set_input_as_handled()
		return
	if e is InputEventKey and _owned_casing_input(e):return
	if identity_readonly:
		if _town_rain_mode!="" and _town_rain_input(e):get_viewport().set_input_as_handled()
		return
	if is_instance_valid(_water_supply_paper) or not _water_supply_ups.is_empty():
		# The old whole-room link may detach this desk synchronously.
		var input_viewport:Viewport=get_viewport()
		if _water_supply_input(e):
			if is_instance_valid(input_viewport):input_viewport.set_input_as_handled()
			return
	if _prep_letter_input(e):
		get_viewport().set_input_as_handled()
		return
	if is_instance_valid(folio) or not e is InputEventKey or not e.pressed:return
	if e.keycode in [KEY_ENTER,KEY_KP_ENTER] and not bunk_paper_press.is_empty() and not seasonal_counter_scope(v).is_empty():
		# A pointer already owns the old-paper button. Do not turn a
		# simultaneous Return into a second, unrelated cabinet action.
		get_viewport().set_input_as_handled()
		return
	if _bunk_bottle_active():
		if e.keycode==KEY_ESCAPE:
			if not e.echo:shop._bunk_bottle_close()
			get_viewport().set_input_as_handled()
		elif e.keycode==KEY_F5:
			if not e.echo:
				var saved:bool=shop._save(1)
				_message(shop.toast,not saved)
			get_viewport().set_input_as_handled()
		elif e.keycode==KEY_R:
			# Do not let the legacy Shop shortcut rotate its previous stock selection.
			get_viewport().set_input_as_handled()
		# Other keys may focus/activate the existing bottle buttons, never the counter below.
		return
	if portable_relocate.key(self,e):
		get_viewport().set_input_as_handled()
		return
	if _portable_live():
		if not e.echo:
			if e.keycode==KEY_ESCAPE:
				if held!="":held=""
				else:portable_view.escape_or_close()
				queue_redraw()
			elif e.keycode==KEY_F5 and not shop.menu_visible:
				var saved:bool=shop._save(1)
				portable_view.set_host_feedback(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if _paid_active():
		if not e.keycode in [KEY_ESCAPE,KEY_F5,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:return
		if not e.echo:
			if e.keycode==KEY_ESCAPE:_paid_close()
			elif e.keycode==KEY_F5 and not shop.menu_visible:
				var saved:bool=shop._save(1)
				_message(shop.toast,not saved)
				paid_view.feedback(shop.toast,not saved)
			elif e.keycode==KEY_SPACE:paid_view.feedback("Put the original back first." if shop._launch_english() else "请先把原件放回同一柜台。",true)
		get_viewport().set_input_as_handled()
		return
	if _compact_active() and e.keycode in [KEY_ESCAPE,KEY_F5,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER,KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN]:
		if not e.echo:
			match e.keycode:
				KEY_ESCAPE:_compact_close()
				KEY_F5:
					if not shop.menu_visible and shop.core.state.get("phase","")!="lost":
						var saved:bool=shop._save(1)
						_message(shop.toast,not saved)
						var en:bool=shop._launch_english()
						compact_lens.feedback(("Saved • slot 1" if en else "已存档 · 槽 1") if saved else ("Save failed" if en else "没有存档"),not saved)
				KEY_SPACE:
					if compact_ticket.get("kind","")=="basic":compact_lens.rotate_key(e.keycode)
					else:_compact_hint()
				KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN:compact_lens.rotate_key(e.keycode)
		get_viewport().set_input_as_handled()
		return
	if _compact_active() and compact_ticket.get("kind","")=="basic" and e.keycode in [KEY_R,KEY_Q,KEY_E,KEY_A,KEY_MINUS,KEY_EQUAL]:
		get_viewport().set_input_as_handled()
		return
	# Native focus and pointer cannot send this original to hidden Shop
	# shortcuts. Let the existing held-item R and bench Escape still work.
	var standard:=standard_counter_offer(v)
	if not standard.is_empty():
		if e.keycode in [KEY_SPACE,KEY_KP_ENTER] or (e.keycode==KEY_ENTER and not pressed.is_empty()):
			get_viewport().set_input_as_handled()
			return
		if e.keycode==KEY_ESCAPE and not e.echo:
			var pressed_here:bool=not pressed.is_empty()
			standard_press.clear()
			pressed=""
			pressed_visit=""
			if _standard_open(standard) and held.is_empty() and not spinning and not inlet.opened and not rig.active() and not amber_station.carrying:
				_standard_fold()
				get_viewport().set_input_as_handled()
				return
			if pressed_here and held.is_empty() and not spinning:
				get_viewport().set_input_as_handled()
				return
	# Space belongs to the visible copy paper; outside it, retain the old guest shortcut.
	if e.keycode==KEY_SPACE and copy_page and _copy_slot_open():
		get_viewport().set_input_as_handled()
		return
	if copy_page and e.keycode in [KEY_ESCAPE,KEY_F5]:
		if not e.echo:
			if e.keycode==KEY_ESCAPE:_copy_close()
			elif not shop.menu_visible:
				var saved:bool=shop._save(1)
				_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if _staff_show() and e.keycode in [KEY_ESCAPE,KEY_F5]:
		if not e.echo:
			if e.keycode==KEY_ESCAPE:staff_sheet=false;queue_redraw()
			elif e.keycode==KEY_F5 and not shop.menu_visible:
				var saved:bool=shop._save(1)
				_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if _permit_show() and e.keycode in [KEY_SPACE,KEY_F5,KEY_ESCAPE]:
		if not e.echo:
			if e.keycode==KEY_ESCAPE and permit_sheet:
				permit_sheet=false
				queue_redraw()
			if e.keycode==KEY_F5 and not shop.menu_visible:
				var saved:bool=shop._save(1)
				_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if _familiar_live() and e.keycode in [KEY_SPACE,KEY_F5]:
		if not e.echo and e.keycode==KEY_F5 and not shop.menu_visible:
			var saved:bool=shop._save(1)
			_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if _receiving() and e.keycode in [KEY_SPACE,KEY_F5]:
		if e.keycode==KEY_F5 and not e.echo and not shop.menu_visible and shop.core.state.get("phase","")!="lost":
			var saved:bool=shop._save(1)
			_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	# Saving a committed base must not recreate this visible rack or end a pull.
	if e.keycode==KEY_F5 and (amber_station.shown(self) or inlet.wf1_zone(self)):
		if not e.echo and not shop.menu_visible and shop.core.state.get("phase","")!="lost":
			var saved:bool=shop._save(1)
			_message(shop.toast,not saved)
		get_viewport().set_input_as_handled()
		return
	if amber_station.key(self,e):
		get_viewport().set_input_as_handled()
		return
	if rig.active():
		if e.keycode==KEY_ESCAPE:
			rig.interrupt()
			_message("已撤销电芯拖动。")
		get_viewport().set_input_as_handled()
		return
	if e.keycode==KEY_ESCAPE and (inlet.active() or inlet.draining!=""):
		inlet.interrupt()
		_message("操作已撤销，未消耗液体或试纸。")
	elif e.keycode==KEY_ESCAPE and (inlet.wf2_hold!="" or inlet.wf2_cup!=""):
		inlet.wf2_cancel()
		_message("已松开夹座 · 原封杯或原片仍在右口。")
	elif e.keycode==KEY_ESCAPE and inlet.wf1_sample!="" and held.is_empty():
		inlet.wf1_sample=""
		_message("原包回格 · 未移交。")
	elif e.keycode==KEY_ESCAPE and inlet.opened and held.is_empty() and staged.is_empty():
		inlet.close()
		_message("水台收起。")
	elif inlet.active():
		get_viewport().set_input_as_handled()
		return
	elif e.keycode==KEY_A and not held.is_empty() and shop.automatic_stow and held in visitors:
		var uid:=held
		held=""
		_stage_lot(uid,{})
	elif not held.is_empty() and e.keycode in [KEY_Q,KEY_E,KEY_R]:
		angle=posmod(angle+(-1 if e.keycode==KEY_Q else 1),4)
		local_cell=Vector2i.ZERO
	elif e.keycode==KEY_ESCAPE and (not held.is_empty() or not staged.is_empty() or spinning):_cancel()
	elif e.keycode in [KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN]:
		var delta:Vector2={KEY_LEFT:Vector2.LEFT,KEY_RIGHT:Vector2.RIGHT,KEY_UP:Vector2.UP,KEY_DOWN:Vector2.DOWN}[e.keycode]
		if not keyboard:cursor=Vector2(473,277)
		keyboard=true
		cursor=(cursor+delta*(4 if e.shift_pressed else 22)).clamp(Vector2(3,3),Vector2(957,537))
	elif e.keycode in [KEY_MINUS,KEY_EQUAL] and not staged.is_empty():_change(-1 if e.keycode==KEY_MINUS else 1)
	elif e.keycode==KEY_ENTER and not e.echo:
		if not keyboard:keyboard=true;cursor=Vector2(473,277)
		if not held.is_empty():_drop()
		elif not _hit(cursor).is_empty():_begin(_hit(cursor))
		elif _control(cursor) not in ["","knob"]:_act(_control(cursor))
	else:return
	if is_inside_tree():get_viewport().set_input_as_handled();queue_redraw()

func _unhandled_key_input(e:InputEvent)->void:
	if identity_readonly:return
	if is_instance_valid(folio) and e is InputEventKey:get_viewport().set_input_as_handled()

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT:
		if _desk_care_live():_desk_care_close(false)
		if COUNTER_SEPARATOR_PICKUP:_counter_collect_close()
		_town_rain_escape=false
		if _town_rain_mode=="optical":_town_rain_optic_back()
		_water_supply_close()
		_prep_letter_close()
		bunk_paper_press.clear()
		standard_press.clear()
		if not standard_paper.is_empty():
			pressed=""
			pressed_visit=""
			_standard_fold()
		if _bunk_bottle_active():shop._bunk_bottle_close()
		if copy_page or not copy_session.is_empty():_copy_close()
		amber_station.file_press.clear()
		owner_market_press.clear()
		stock_filter.cancel_pointer()
		civic_press.clear()
		portable_press.clear()
		portable_relocate.cancel()
		if _familiar_live() or not familiar_press.is_empty():
			_cancel()
			pressed_visit=""
		if is_instance_valid(portable_view):portable_view.disconnect_view()
		if _paid_active() and paid_view.uses_paid_optic():_paid_close(true)
		if _compact_active():_compact_close(true)
		if is_instance_valid(courier_board):
			courier_board.held=false
			courier_board.press=""
			courier_board.queue_redraw()
		amber_station.carrying=false
		inlet.wf1_sample=""
		inlet.wf2_cancel()
		if not held.is_empty() or rig.active() or inlet.active() or inlet.draining!="":_cancel()

func _fixed_ferry_dialogue()->bool:
	return not ferry_portrait_visit.is_empty() and ferry_portrait_visit==visit.get("id","") and commercial_ticket(v)=="buy"

func _counter_dialogue()->String:
	if visit.is_empty():return ""
	if shop._launch_english():return str(visit.get("line",VisitorLines.line(visit,int(visit.get("bond",0)))))
	if _familiar_live():
		return "上回那包饭还在吗？我来取了。" if v.familiar_desk.state=="return" else "能替我留一包饭吗？下班来拿。"
	if _courier_live():return "有封信给你，麻烦签收一下。"
	if _permit_live():return "我是来办执照的，咱们对一下店名。"
	if visit.get("commission",false):return "先别收起来，我只想问问值多少钱。"
	if identity_readonly:
		var task:String=v.exp.visits.get("active",{}).get("service","")
		var request:Dictionary={"appraise":"能帮我估个价吗？东西我还要带走。","identity":"劳驾，帮我核对一下这张证。","return":"我上回买的东西有点问题，能换吗？","mentor":"我在这条街干了十年，跟你说件事。","witness":"麻烦你做个见证，日期可别写错了。","archive":"这卷录音，我能约个时间来听吗？","warranty":"这件还在保修期，你能帮我查查吗？"}
		if request.has(task):return request[task]
		return {"equipment":"我带了几种配件，订货先付定金。","staple":"缺什么就跟我说，我给你留一份。","wholesale":"今天刚卸船，你看看这批货吧。"}.get(visit.side,"有件事想请你帮忙，单子放这儿了。")
	var kind:=str(visit.get("group_request",{}).get("zh",""))
	var name0:=str(visit.get("want_name",""))
	if not kind.is_empty():name0=kind
	var salt:=str(visit.npc)+str(v.day)+str(visit.id)
	var pick:=salt.sha256_text().left(6).hex_to_int()
	var friend:=int(visit.get("bond",0))>=2
	if visit.side=="seeks":
		if int(visit.get("units",0))>0:return "这件我要了。还有别的能看吗？"
		if kind!="":
			var needs:=["你这儿卖%s吗？","想买点%s，有什么能挑的？","我来买%s，便宜些的就行。","我想看看%s，哪种都行。"]
			return needs[pick%needs.size()]%kind
		if friend:return "又来麻烦你了，今天有%s吗？"%name0
		var ask:=["你这儿还有%s吗？","我想买%s，能看看吗？","楼下卖完了，你这儿有%s吗？","我在找%s，你有现货吗？"]
		return ask[pick%ask.size()]%name0
	if visit.has("ticket"):return "咱们约好的%s，我带过来了。"%name0
	if friend:return "上回给的价挺公道，这回也帮我看看吧。"
	if visitors.size()>1:
		var first:String=items[visitors.front()].get("name",name0)
		var last:String=items[visitors.back()].get("name","")
		var multiple:=["先看看%s吧，其他的也能单卖。"%first,"我腾柜子翻出来的，有你想收的吗？","你看这%s能给多少？"%first,"我下周就搬了，这些都想卖掉。","要不先看%s？你慢慢挑。"%last,"我把东西都带来了，你挑吧。","能帮我估个价吗？先看%s。"%first,"我今天不赶时间，你仔细验吧。"]
		return multiple[pick%multiple.size()]
	var sell:=["我想把这件卖了，你能给多少？","搬家带不走了，你看能值多少？","我有点急着用钱，这个你收吗？","你先看看东西，价钱咱们好商量。","这东西我用不上了，能换点钱吗？"]
	return sell[pick%sell.size()]

# Read-only presentation. A familiar face is not evidence of an ordinary visit.
func _ordinary_trial_voice_ready()->bool:
	if not is_instance_valid(shop) or shop.physical!=self or shop.menu_visible or not shop.detail_mode.is_empty():return false
	if prep or night_rig or identity_readonly or note_bad or not is_instance_valid(_stage) or _stage.closed:return false
	# Existing drawer idle test owns the core drag, staging, press, dial and native overlay gates.
	if not _stock_filter_idle() or gesture.cover_dialog():return false
	if stock_filter.pointer_owned() or not shop.group_select.is_empty() or not shop.drag_uid.is_empty():return false
	if owner_market.opened or copy_page or _bunk_bottle_active() or not standard_paper.is_empty():return false
	if not portable_relocate.phase.is_empty() or portable_relocate.left_down or portable_relocate.swallow_release or portable_open_release:return false
	if _prep_letter_is_open or not _prep_letter_press.is_empty():return false
	if _courier_live() or _permit_live() or _familiar_live() or _staff_actor_on():return false
	if v.get("phase","")!="open" or v.get("exp",{}).get("life",{}).get("phase","")!="open" or v.get("strict_day",false)!=true or v.get("free_trade",false)!=true:return false
	if visit.is_empty() or visit!=v.get("visit",{}) or not v.get("day") is int:return false
	# This existing pair is projected for dynamic commerce; neither value selects wording.
	if not visit.has("funds_hint") or not visit.has("cap") or not visit.get("cap") is int or int(visit.cap)<1:return false
	var lane:Dictionary=v.get("exp",{}).get("visits",{})
	var called:Variant=lane.get("active")
	if not called is Dictionary or not called.is_empty():return false
	for field:String in ["ticket","commission","registry","second_bottle","courier","permit_docket","vendor","display","service","tier","provenance","line","amber_offer"]:
		if visit.has(field):return false
	if not str(visit.get("npc","")) in VisitorLines.TRIAL_CN:return false
	var lot:Variant=visit.get("item")
	var more:Variant=visit.get("extra")
	if not lot is Dictionary or not more is Array:return false
	if visit.get("side","")=="seeks":
		var wants:Variant=visit.get("wish_names")
		if not lot.is_empty() or not more.is_empty() or not visitors.is_empty() or not wants is Array or wants.is_empty():return false
		for wish_label:Variant in wants:
			if not wish_label is String or wish_label.is_empty():return false
		return true
	if visit.get("side","")!="offers" or lot.is_empty():return false
	var source_lots:Array=[lot]+more
	if source_lots.size()!=visitors.size() or source_lots.size()>3:return false
	var painted:Dictionary=_objects()
	var seen:Array[String]=[]
	var visible_lot:bool=false
	for offered:Variant in source_lots:
		if not offered is Dictionary:return false
		var uid:Variant=offered.get("uid")
		if not uid is String or uid.is_empty() or uid in seen or uid not in visitors or items.get(uid,{})!=offered:return false
		seen.append(uid)
		var bounds:Rect2=painted.get(uid,Rect2())
		if held!=uid and bounds.has_area() and MAT.intersects(bounds):visible_lot=true
	return visible_lot

func _paint_counter_dialogue(line:String)->void:
	if line.is_empty():return
	if not identity_readonly and not _fixed_ferry_dialogue() and original_vendor_scope(v).is_empty() and standard_counter_offer(v).is_empty():
		var font_px:=15
		while font_px>11 and face.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,font_px).x>321:font_px-=1
		_words(line,320,194,321,font_px,CREAM)
		return
	# Same existing dialogue strip. Keep the original public sentence;
	# its English translation is two distinct rows within that strip.
	var px:=15
	while px>11 and face.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>321:px-=1
	if face.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x<=321:
		_words(line,320,194,321,px,CREAM)
		return
	var period:=line.find(". ")
	if period>=0:
		var top:=line.left(period+1)
		var bottom:=line.substr(period+2)
		var small:=10
		while small>8 and maxf(face.get_string_size(top,HORIZONTAL_ALIGNMENT_LEFT,-1,small).x,face.get_string_size(bottom,HORIZONTAL_ALIGNMENT_LEFT,-1,small).x)>321:small-=1
		_words(top,320,187,321,small,CREAM)
		_words(bottom,320,197,321,small,CREAM)
	else:
		_words(line,320,194,321,px,CREAM)

func _words(txt:String,x:int,y:int,w:int,px:=14,col:=CREAM,center:=true)->void:
	draw_string(face,Vector2(x,y),txt.replace(" · ","  ").replace(" / ","  "),HORIZONTAL_ALIGNMENT_CENTER if center else HORIZONTAL_ALIGNMENT_LEFT,w,px,col)

func _display_rect(i:int)->Rect2:
	return Rect2(44+i*65,104,60,64)

func _showcase()->void:
	draw_rect(Rect2(42,105,196,73),Color("#83d8dc16"))
	for j in 3:
		var x:=45+65*j
		var top:=160 if j==1 else 165
		var lit:bool=j<v.get("display",[]).size()
		draw_colored_polygon(PackedVector2Array([Vector2(x,top+5),Vector2(x+8,top-4),Vector2(x+50,top-4),Vector2(x+58,top+5)]),Color("#457979") if lit else Color("#29414a"))
		draw_rect(Rect2(x,top+5,58,177-top),Color("#121e29"))
		draw_rect(Rect2(x+2,top+5,54,2),AQUA if lit else Color("#56838b"))
		draw_rect(Rect2(x+4,top+8,50,1),Color("#4b4242"))
		draw_rect(Rect2(x+20,top+10,18,2),GOLD if lit else Color("#434652"))
		if lit:
			draw_colored_polygon(PackedVector2Array([Vector2(x+10,102),Vector2(x+47,102),Vector2(x+58,top),Vector2(x,top)]),Color("#f5da8530"))

func _tag(r:Rect2,txt:String,col:Color,action:String)->void:
	var hot:bool=_control(cursor)==action
	var press:bool=pressed==action and hot
	var x:=int(r.position.x)
	var y:=int(r.position.y)
	var w:=int(r.size.x)
	var h:=int(r.size.y)
	var edge:=Color("#0f1421")
	var rim:=Color("#719096")
	if action=="files":
		var c:=Color("#602f26") if not hot else Color("#98422b")
		draw_rect(Rect2(x+7,y+2,w-14,h-4),c,false,2)
		draw_rect(Rect2(x+10,y+5,w-20,h-10),c,false,1)
		_words(txt,x,y+22,w,15,c)
		return
	var offset:=3 if press else (0 if not hot else -1)
	draw_rect(r,edge)
	draw_rect(Rect2(x+2,y+2,w-4,h-4),Color("#475462"))
	draw_rect(Rect2(x+3,y+3,w-6,h-6),Color("#161923"))
	var ty:=y+3+offset
	var shell:=Rect2(x+5,ty,w-10,h-10)
	draw_rect(shell,col.darkened(.19))
	draw_rect(Rect2(x+7,ty+2,w-14,h-16),col.lightened(.14 if hot else .025))
	draw_rect(Rect2(x+7,ty,w-14,2),col.lightened(.5) if not hot else CREAM)
	draw_rect(Rect2(x+8,ty+h-15,w-16,2),col.darkened(.34))
	if action=="handle" or action=="bell":
		var mx:=x+18
		var my:=ty+int((h-11)*.5)
		if action=="handle":
			draw_rect(Rect2(mx-7,my-9,14,19),edge)
			draw_rect(Rect2(mx-5,my-7,10,15),Color("#6d897d"))
			draw_rect(Rect2(mx-4,my-5,8,11),Color("#1d3839"))
			draw_rect(Rect2(mx-7,my-6+(7 if press else 0),14,7),Color("#d0b777"))
			draw_rect(Rect2(mx-6,my-6+(7 if press else 0),12,2),CREAM)
		else:
			draw_circle(Vector2(mx,my),9,edge)
			draw_circle(Vector2(mx,my),7,Color("#82452b"))
			draw_circle(Vector2(mx,my-2),6,Color("#f2b359") if hot else Color("#c4814a"))
			draw_rect(Rect2(mx-3,my-6,5,2),CREAM)
		_words(txt,x+26,my+5,w-34,14,CREAM)
	else:
		_words(txt,x,ty+int((h-10)*.5)+5,w,14,CREAM)
		for sx in [x+10,x+w-11]:
			draw_circle(Vector2(sx,ty+int((h-10)*.5)),2,rim)
const PIER_WARES=preload("res://assets/items/pier_wares.png")

func _corners(r:Rect2,col:Color)->void:
	for k in [r.position,r.end,Vector2(r.position.x,r.end.y),Vector2(r.end.x,r.position.y)]:
		var dx:=1 if k.x==r.position.x else -1
		var dy:=1 if k.y==r.position.y else -1
		draw_line(k,k+Vector2(8*dx,0),col,2)
		draw_line(k,k+Vector2(0,8*dy),col,2)

# Only the original player's visible, stationary outer-drawer title uses this art.
func _outer_harness_art(uid:String,it:Dictionary,r:Rect2)->bool:
	if it.get("def","")!="line_harness" or it.has("amber_ticket") or it.get("wf2_custody",false):return false
	if identity_readonly or night_rig or _portable_live():return false
	var daytime:bool=v.get("phase","")=="open" or (prep and v.get("exp",{}).get("life",{}).get("phase","")=="prep")
	if not daytime or uid in visitors or staged.has(uid) or uid==held:return false
	if int(it.get("bay",-1))!=page or int(it.get("x",-1))<0 or int(it.get("y",-1))<0:return false
	var turn:=_turn(it)
	if turn<0 or turn>3:return false
	var foot:=Vector2(2,1) if turn%2==0 else Vector2(1,2)
	if Vector2(it.get("w",0),it.get("h",0))!=foot or r.size!=foot*44 or not GRID.encloses(r) or r!=_rect(it,it):return false
	for original:Dictionary in v.get("items",[]):
		if original.get("uid","")==uid:
			return original==it and not original.get("hidden_in_pile",false) and not original.get("reserved",false)
	return false


# Visual-only alternative for the player's exact eligible original 2×2 root.
func _bench_owned_closed_case_art(i:Dictionary,r:Rect2,turn:int)->Texture2D:
	if i.get("def","")!="cargo_case" or identity_readonly or night_rig or _portable_live() or i.has("pile") or i.has("amber_ticket") or i.get("wf2_custody",false):return null
	var uid:String=str(i.get("uid",""))
	if uid.is_empty() or uid==held or uid in visitors or uid in inlet.pins or staged.has(uid):return null
	if int(i.get("bay",-1))!=page or int(i.get("x",-1))<0 or int(i.get("y",-1))<0 or int(i.get("w",0))!=2 or int(i.get("h",0))!=2:return null
	if turn<0 or turn>3 or turn!=_turn(i) or r.size!=Vector2(88,88) or not GRID.encloses(r) or r!=_rect(i,i):return null
	if i.get("hidden_in_pile",false) or i.get("reserved",false) or not v.get("items",[]).has(i):return null
	var portable:Dictionary=v.get("portable_case",{})
	if portable.get("active",{}).get("box_uid","")==uid:return null
	var hits:=0
	for owned:Dictionary in portable.get("boxes",[]):
		if owned.get("uid","")==uid:hits+=1
	if hits!=1:return null
	var tex:Texture2D=shop._tex("res://assets/environments/store_skin/single_bench/cargo-case-closed.svg")
	return tex if tex!=null and tex.get_size()==Vector2(272,256) else null


func _tile(i:Dictionary,r:Rect2,turn:int,live:bool=false,outer_harness:bool=false)->void:
	if i.get("wf2_custody",false):
		Inlet.witness_art(self,r)
		return
	var c:=r.get_center()
	var n:=minf(minf(r.size.x,r.size.y)-5,74.0)
	if live:n=66.0
	var in_tray:=MAT.has_point(c) or (arriving and c.y<235 and c.x>300)
	var on_shelf:=GLASS.has_point(c)
	var loose:=live or in_tray or on_shelf
	var yaw:=float(turn)*PI*.5
	# Separate penumbra, contact shadow and foreshortened reflection.
	# The shading is projected along local normals, never reused as a hit mask.
	var shadow:=c+Vector2((c.x-480.0)*.027,n*(.45 if live else .31))
	for j in range(3):
		var squash:=Vector2(1.0-j*.14,.26-j*.045)
		draw_set_transform(shadow+Vector2(j*1.3,2-j),0,squash)
		draw_circle(Vector2.ZERO,n*.49,Color("#09111e3e") if live else Color("#040d1b56"))
	draw_set_transform(Vector2.ZERO)
	var harness_stock:Texture2D=null
	if outer_harness and not loose:
		var sheet:Texture2D=shop._tex("res://assets/items/runtime_art01/stock.png")
		if sheet!=null and sheet.get_size()==Vector2(512,320):harness_stock=sheet
	var casing_stock:Texture2D=null
	if i.get("def","")=="sealed_casing" and not loose and not i.has("amber_ticket") and not identity_readonly and not night_rig and not _portable_live():
		var uid:String=str(i.get("uid",""))
		var daytime:bool=v.get("phase","")=="open" or (prep and v.get("exp",{}).get("life",{}).get("phase","")=="prep")
		if daytime and not uid.is_empty() and uid!=held and not (uid in visitors or uid in inlet.pins or staged.has(uid)):
			if int(i.get("bay",-1))==page and int(i.get("x",-1))>=0 and int(i.get("y",-1))>=0 and turn>=0 and turn<=3 and turn==_turn(i):
				if Vector2(i.get("w",0),i.get("h",0))==Vector2.ONE and r.size==Vector2(44,44) and GRID.encloses(r) and r==_rect(i,i) and not i.get("hidden_in_pile",false) and not i.get("reserved",false) and v.get("items",[]).has(i):
					var sheet:Texture2D=shop._tex("res://assets/items/runtime_art01/stock.png")
					if sheet!=null and sheet.get_size()==Vector2(512,320):casing_stock=sheet
	var case_skin:Texture2D=null
	if not loose:case_skin=_bench_owned_closed_case_art(i,r,turn)
	if case_skin!=null:
		const CASE_SCALE:=0.25
		draw_set_transform(c+Vector2(0,25).rotated(yaw),yaw)
		draw_texture_rect(case_skin,Rect2(-Vector2(136,242)*CASE_SCALE,case_skin.get_size()*CASE_SCALE),false)
		draw_set_transform(Vector2.ZERO)
	elif harness_stock!=null:
		# The original source is horizontal; turn this one decorative quad once.
		draw_set_transform(c,yaw)
		draw_texture_rect_region(harness_stock,Rect2(-36,-18,72,36),Rect2(64,80,64,32))
		draw_set_transform(Vector2.ZERO)
	elif casing_stock!=null:
		draw_set_transform(c,yaw)
		draw_texture_rect_region(casing_stock,Rect2(-18,-18,36,36),Rect2(208,208,32,32))
		draw_set_transform(Vector2.ZERO)
	elif i.def in Folio.BASIC:
		Folio.draw_item(self,c-Vector2(0,2 if loose else 0),n*0.46,i,yaw)
	else:
		var industry:bool=shop.industry_icons.has(i.def)
		var raw_idx:int=shop.industry_icons.get(i.def,shop.item_indexes.get(i.def,-1))
		var idx:=raw_idx+16 if industry else raw_idx-8
		if idx>=0 and idx<32:
			var dst:=Rect2(-n/2,-n/2,n,n)
			var src:=Rect2((idx%8)*80,(idx/8)*80,80,80)
			var material_tile:Texture2D=PIER_WARES
			if industry and i.def in ["filter_mesh","spent_filter"] and not loose and not i.has("amber_ticket") and not identity_readonly and not night_rig and not _portable_live() and not inlet.opened:
				var uid:String=str(i.get("uid",""))
				var daytime:bool=v.get("phase","")=="open" or (prep and v.get("exp",{}).get("life",{}).get("phase","")=="prep")
				if daytime and shop.physical==self and not uid.is_empty() and uid!=held and not (uid in visitors or uid in inlet.pins or staged.has(uid)):
					if int(i.get("bay",-1))==page and int(i.get("x",-1))>=0 and int(i.get("y",-1))>=0 and turn>=0 and turn<=3 and turn==_turn(i):
						if Vector2(i.get("w",0),i.get("h",0))==Vector2.ONE and r.size==Vector2(44,44) and GRID.encloses(r) and r==_rect(i,i) and not i.get("hidden_in_pile",false) and not i.get("reserved",false) and v.get("items",[]).has(i):
							var sheet:Texture2D=shop._tex("res://assets/items/runtime_art01/stock.png")
							if sheet!=null and sheet.get_size()==Vector2(512,320):
								material_tile=sheet
								dst=Rect2(-18,-18,36,36)
								src=Rect2(80,208,32,32) if i.def=="filter_mesh" else Rect2(336,272,32,32)
			if loose and not live:
				draw_set_transform(c+Vector2(2,n*.36),yaw,Vector2(.92,-.15))
				draw_texture_rect_region(material_tile,dst,src,Color("#92d7e531"))
			draw_set_transform(c+Vector2(1,2 if loose else 1),yaw)
			draw_texture_rect_region(material_tile,dst,src,Color("#0b1423bf"))
			draw_set_transform(c-Vector2(0,2 if loose else 0),yaw,Vector2.ONE*(1.065 if loose else 1.0))
			draw_texture_rect_region(material_tile,dst,src)
		else:
			var atlas:String="industry_items" if industry else "items"
			var sprite:Texture2D=shop._tex("res://assets/items/"+atlas+".png")
			draw_set_transform(c,yaw)
			raw_idx=maxi(raw_idx,0)
			draw_texture_rect_region(sprite,Rect2(-n/2,-n/2,n,n),Rect2((raw_idx%8)*32,(raw_idx/8)*32,32,32))
		draw_set_transform(Vector2.ZERO)
	if i.has("amber_ticket"):
		# Warm wax stripe identifies the original reclaimed bottle even at drawer scale.
		draw_set_transform(c-Vector2(0,2 if loose else 0),yaw)
		draw_rect(Rect2(-n*.165,-n*.12,n*.33,n*.24),Color("#532d22"))
		draw_rect(Rect2(-n*.145,-n*.095,n*.29,n*.19),Color("#c48746"))
		draw_colored_polygon(PackedVector2Array([Vector2(0,-n*.075),Vector2(n*.07,0),Vector2(0,n*.075),Vector2(-n*.07,0)]),Color("#f8da81"))
		draw_set_transform(Vector2.ZERO)
	if i.get("quantity",1)>1:_words("×%d"%i.quantity,int(r.end.x)-29,int(r.end.y)-5,29,12)

func _quote_dial_display_value()->int:
	if identity_readonly:return 0
	if _familiar_live():return 0
	var amount:int=bid if bid>0 else int(visit.get("quote",0))
	var supplier:=original_vendor_scope(v)
	var standard:=standard_counter_offer(v)
	if not standard.is_empty():amount=bid if staged.has(standard.uid) else _standard_ask(standard)
	if bid<=0 and not supplier.is_empty() and visit.get("quote_uid","")==supplier.uid and int(visit.get("agreed",0))>0:
		amount=int(visit.agreed)
	if _courier_live():amount=0
	if (visit.has("group_request") and staged.is_empty()) or (v.has("dry") and staged.is_empty() and visit.get("side","")=="seeks") or (gesture.cover_dialog() and gesture.leaving):amount=0
	return amount

# Only a reader of the current public request and real visible drawer.
# The badge is a group match, not a price, promised purchase or click target.
func _draw_workshop_alternatives(rects:Dictionary)->void:
	if identity_readonly or not is_instance_valid(shop) or shop.physical!=self:return
	if v.get("phase","")!="open" or visit.get("side","")!="seeks" or visit.get("npc","")!="radio_refitter":return
	if visit.get("group_request",{}).get("id","")!="workshop_fittings" or str(visit.get("id","")).is_empty():return
	if visit.has("ticket") or visit.has("commission") or visit.has("registry") or visit.has("second_bottle"):return
	if not v.get("exp",{}).get("visits",{}).get("active",{}).is_empty():return
	if not _stock_filter_idle() or gesture.cover_dialog() or copy_page or owner_market.opened or _bunk_bottle_active():return
	if not standard_paper.is_empty() or not inlet.wf2_hold.is_empty():return
	if not shop.group_select.is_empty() or int(v.get("rev",-1))!=int(shop.core.state.get("rev",-2)):return
	if visit.get("id","")!=shop.core.state.get("visit",{}).get("id",""):return
	var match_count:int=0
	for item:Dictionary in v.items:
		# Fixed current scope, not catalogue tagging. Only Core grants a match.
		if item.get("def","") not in ["line_harness","brass_dial"] or item.get("hidden_in_pile",false):continue
		var uid:String=item.get("uid","")
		if uid.is_empty() or uid in visitors or uid in inlet.pins or not rects.has(uid):continue
		if int(item.get("bay",-1))!=page or int(item.get("x",-1))<0 or int(item.get("y",-1))<0:continue
		var r:Rect2=rects[uid]
		if not r.has_area() or not GRID.encloses(r) or r!=_rect(item,item):continue
		if shop.core.public_group_match(uid)!="TRADE_GROUP_MATCH":continue
		match_count+=1
		# Upper right; the stock-filter's independent ticks use two other corners.
		var q:=Vector2(r.end.x-4,r.position.y+4)
		var elbow:=PackedVector2Array([q-Vector2(9,0),q,q+Vector2(0,9)])
		draw_polyline(elbow,INK,5.0)
		draw_polyline(elbow,AQUA,2.0)
	var en:bool=shop._launch_english()
	var copy:String
	if match_count>0:copy="Try the marked stock on this page." if en else "可把本页带角标的货拿来看看。"
	else:copy="No matching stock on this page." if en else "本页暂没有合类的货。"
	draw_rect(Rect2(320,220,320,14),INK)
	_words(copy,321,231,318,11,AQUA)

# Fixed daytime decoration: no input node, no model or visitor ownership.
func _draw_store_skin()->void:
	if prep or night_rig or v.get("phase","")!="open":return
	draw_texture(STORE_WORKTOP,Vector2(334,228))
	draw_texture(STORE_DAY_DRAWER,Vector2(292,348))
	if not inlet.opened and not is_instance_valid(folio) and not _compact_active() and not _paid_active():
		draw_texture(STORE_SHOWCASE,Vector2(25,57))

func _draw()->void:
	if v.is_empty():return
	_draw_store_skin()
	var white_service:bool=identity_readonly and not white_appraisal_service_scope(v).is_empty()
	var standard:=standard_counter_offer(v)
	if is_instance_valid(_stage) and not _stage.closed:
		if identity_readonly or _familiar_live() or not original_vendor_scope(v).is_empty() or not standard.is_empty():
			var shown_face:Texture2D=_stage.bust(visit.get("npc",""))
			if shown_face:draw_texture_rect(shown_face,Rect2(407+80*(1-slide),42,148,158),false)
		else:
			_civic_actor()
			_staff_actor()
			gesture.frame(_stage,self)
		_stage.paint_opening(self)
	draw_rect(Rect2(0,0,960,24),Color("#101c22de"))
	_words("梯潮港夜班当铺",15,17,210,14,GOLD,false)
	_words("第 %d 天    %s"%[v.day,("夜班整备" if night_rig or shop._desk_night_live() else ("开店整备" if prep else "营业中"))],239,17,158,13,AQUA)
	_words("%d 信用点"%v.cash,403,17,125,15,GOLD)
	_words(RentNote.title(v),548,17,175,13,CREAM)
	if not visit.is_empty() and not is_instance_valid(folio) and (not arriving or slide>.93) and not gesture.cover_dialog():
		var label:String=visit.npc_name
		if identity_readonly or visit.has("ticket") or _familiar_live() or _courier_live() or _permit_live() or visit.get("commission",false):
			var role:String={"wholesale":"批发商","equipment":"器材商","staple":"供货人","service":"委托人"}.get(visit.side,"预约客")
			if identity_readonly:
				var job:String=v.exp.visits.get("active",{}).get("service","")
				role={"identity":"值班员","appraise":"委托人","return":"回头客","witness":"证人","archive":"档案员","mentor":"老掌柜"}.get(job,role)
			if _familiar_live():role="熟客"
			elif _permit_live():role="办证员"
			elif _courier_live():role="邮差"
			elif visit.get("commission",false):role="委托人"
			label=role+"  "+label
		var order:String=("委托估价 · %d件不卖"%visitors.size()) if visit.get("commission",false) else ("来货 %d 件"%visitors.size() if visit.side=="offers" else "求购 %s"%visit.want_name)
		if identity_readonly:order={"equipment":"订购器材","wholesale":"整批调货","staple":"登记供货"}.get(visit.side,"来店委托")
		if _courier_live():order="受邀递联 · 非交易"
		if _permit_live():order="营业登记 · 非交易"
		if _familiar_live():
			var q:Dictionary=v.get("familiar_desk",{})
			order=("Booking only" if shop._launch_english() else "首访 · 只记约") if q.get("state")=="first" else ("The agreed original" if shop._launch_english() else "回访 · 只收同一原包")
		var group:Dictionary=visit.get("group_request",{})
		if not group.is_empty():order=("Seeking · "+str(group.en)) if shop._launch_english() else ("求购 "+str(group.zh))
		var ticket_mode:=commercial_ticket(v)
		if ticket_mode=="buy":order="Booked stock · 1 item" if shop._launch_english() else "预约来货 · 1 件"
		if ticket_mode=="sell":order=("Booked · " if shop._launch_english() else "预约 · ")+str(visit.want_name)
		if mist_vendor_close_readonly:order=shop._front_word("原来货预约 · 不交易","Vendor visit · no trade")
		draw_rect(Rect2(313,177,336,42),Color("#0f1826"))
		draw_line(Vector2(314,177),Vector2(648,177),Color("#8c7f62"),2)
		draw_rect(Rect2(316,180,330,18),Color("#172b35"))
		draw_rect(Rect2(316,199,330,20),Color("#101c25"))
		draw_line(Vector2(451,201),Vector2(451,216),Color("#466159"),2)
		_words(label,319,214,129,12 if label.length()>7 else 15,GOLD)
		_words(order,453,214,191,15)
		_paint_counter_dialogue(_counter_dialogue())
		var more:=str(visit.get("wish_names",[]).slice(1)).replace('"',"").trim_prefix("[").trim_suffix("]")
		if visit.side=="seeks" and group.is_empty() and not more.is_empty():
			var expanded:=Rect2(327,214,315,54)
			if expanded.has_point(cursor):
				draw_rect(expanded,INK)
				_words("替代品："+more.left(22),331,233,307,12,GOLD)
				if more.length()>22:_words(more.substr(22),331,252,307,12,GOLD)
			else:_words("也收： "+more.left(17)+("…" if more.length()>17 else ""),327,232,314,13,GOLD)
	if not inlet.opened:_showcase()
	_words("展  柜",53,89,165,13,AQUA)
	for index in range(v.get("display",[]).size()):
		var uid:String=v.display[index]
		if uid in items and uid!=held and uid not in staged and uid not in inlet.pins:_tile(items[uid],_display_rect(index),_turn(items[uid]))
	if identity_readonly:
		pass
	else:
		if not _paid_active() and not _permit_show() and not _staff_show() and not _standard_open(standard):
			var paper_ready:bool=v.get("appraisal_paper",{}).get("state","")=="ready"
			_tag(Rect2(771,92,122,34),("Eligible" if shop._launch_english() else "可登记代鉴") if paper_ready else "值班记录",Color("#68533a"),"files")
			var links:={"exp":"工具箱","ledger":"收支账簿","menu":"店铺手册"}
			for key in NAV:
				var rect:Rect2=NAV[key]
				var paper:=rect.grow(-1)
				if _control(cursor)==key:paper.position.x-=5
				draw_rect(Rect2(paper.position+Vector2(1,2),paper.size),Color("#66432f"))
				draw_rect(paper,Color("#e3c391") if key!="ledger" else Color("#c4a16c"))
				draw_rect(Rect2(paper.position,Vector2(8,26)),Color("#623f32"))
				draw_circle(paper.position+Vector2(17,13),3,Color("#997044"))
				_words(links[key],int(paper.position.x),int(paper.position.y)+19,int(paper.size.x),14,Color("#352e29"))
		_permit_draw()
		_civic_draw()
		_staff_draw()
		owner_market.paint(self)
		_familiar_draw()
		_copy_draw()
		if not inlet.opened:
			if v.day<2:
				draw_rect(Rect2(204,251,110,44),Color("#514130"))
				draw_rect(Rect2(206,253,106,40),Color("#9c7d56"),false,1)
				_words("待装镜片",204,277,110,13,CREAM)
			else:
				draw_circle(Vector2(259,266),20,Color("#76a5b14a"))
				draw_arc(Vector2(259,266),21,0,TAU,30,GOLD,3)
				draw_line(Vector2(274,281),Vector2(294,300),Color("#b67346"),7)
				draw_arc(Vector2(259,266),16,3.5,4.7,10,Color("#bbf1ec"),2)
			_words("鉴物台",198,319,135,13,AQUA)
		else:_words("鉴物",282,319,42,13,AQUA)
		var lever:=_handle_caption()
		_tag(HANDLE,lever,Color("#286c63") if not _compact_active() and not _paid_active() and not _bunk_bottle_active() and (prep or not staged.is_empty() or visit.is_empty()) else Color("#465656"),"handle")
		if not standard.is_empty():
			var en:bool=shop._launch_english()
			if _standard_open(standard) and staged.is_empty():_tag(BELL,"End visit" if en else "结束来访",Color("#944d3b"),"bell")
			_tag(Rect2(850,483,88,29),"Close shop" if en else "结束营业",Color("#59473b") if staged.is_empty() else Color("#465656"),"close")
		else:
			_tag(BELL,"夜单" if night_rig else ("晨报" if prep else ("预约" if visit.is_empty() else ("暂缓" if _permit_live() else ("谢绝" if _courier_live() else "送客")))),Color("#944d3b"),"bell")
			if not prep:_tag(Rect2(850,483,88,29),"打烊",Color("#59473b"),"close")
		if int(v.bays)>1:_tag(Rect2(670,480,103,32),"第 %d 仓"%(page+1),Color("#40615f"),"shift")
	var amount:int=_quote_dial_display_value()
	var a:=float(amount%48)/48.0*TAU
	if gesture.cover_dialog() and gesture.leaving:
		_words("交接中 · 已结算" if gesture.event in ["DESK_TRADED","APPRAISAL_PAID"] else "本次未收付",755,267,184,13,CREAM)
	elif visit.get("side","")=="seeks" and visit.has("funds_hint"):
		var text:="还剩 %d  最多再买 %d 件"%[visit.funds_hint,int(visit.cap)-int(visit.units)]
		if visit.has("amber_offer"):text="客余款  %d · 可询琥珀"%visit.funds_hint
		_words(text,755,267,184,13,AQUA)
	elif visit.get("commission",false):
		_words("代鉴 · 归还原件",755,269,184,14,AQUA)
	elif not standard.is_empty():
		_standard_draw(standard)
	elif not _bunk_paper_stamp().is_empty():
		_tag(BUNK_PAPER_TAB,"Original slip" if shop._launch_english() else "打开原合同",Color("#526b76"),"bunk_original_paper")
	elif not visit.is_empty() and visit.side=="offers":
		_words("旋转议价" if not staged.is_empty() else "待收货",755,269,184,14,AQUA)
	elif prep:
		_words("整备中",755,269,184,14,AQUA)
	draw_circle(KNOB,29,INK)
	draw_line(KNOB+Vector2.from_angle(a)*28,KNOB+Vector2.from_angle(a)*39,GOLD,4)
	_words(str(amount) if amount>0 else "—",676,287,62,17,AQUA)
	var hint:="拖一件样品入左柜，再拉绿闸开店" if prep else ("拖来货到左侧鉴物台或下方空格" if not visitors.is_empty() else "将求购物品从下方拖至台面")
	var demand:Dictionary=visit.get("group_request",{})
	if not demand.is_empty():
		if str(demand.id).begins_with("shelf_"):
			hint="求购"+str(demand.zh)+"，请翻货册"
		elif demand.id=="crew_food":
			hint="Bring matching food up from stock." if shop._launch_english() else "把合类食物从仓格拖到台面。"
		elif demand.id=="pantry_food":
			hint="Bring food up from stock." if shop._launch_english() else "把要卖的食品从仓格拖到台面。"
		elif demand.id=="grower_inputs":
			hint="Drag growing supplies onto the counter." if shop._launch_english() else "把合类棚栽材料拖到台面。"
		elif demand.id=="workshop_fittings":
			hint="Bring a matching fitting up from stock." if shop._launch_english() else "从下方仓格拖来合类装配件。"
		elif demand.id=="cargo_shells":
			hint="Bring a foldflat or insulated case." if shop._launch_english() else "把折叠货匣或保温货箱拖上柜台。"
		else:
			hint="Bring line spares up from stock." if shop._launch_english() else "把合类备件从仓格拖到台面。"
	if visit.is_empty() and not prep:hint="本班已结束 · 可办理预约或打烊"
	if _courier_live():hint="档社递联 / 没有交易费用"
	if _permit_live():hint="登记价签在右侧 · 尚未收费"
	if _familiar_live():hint="Bring the original to the mat." if shop._launch_english() else "把原热食包拖到中央台面。"
	if visit.get("commission",false):hint="来客委托 · 每件分别估价与归还" if visitors.size()>1 else "来客委托 · 估价后原件须归还"
	if not standard.is_empty() and staged.is_empty():
		var supply_hint:String="把原保温货箱放入空的 2×2 仓格。" if standard.get("variant","")=="seasonal_thermal" else "把原瓶拖入实际空仓格。"
		hint=("Drag the original into a free slot." if shop._launch_english() else supply_hint) if _standard_open(standard) else ("Open the original slip on the right." if shop._launch_english() else "右侧是本次原交易单。")
	if not original_vendor_scope(v).is_empty() and staged.is_empty():
		if not bunk_counter_scope(v).is_empty():
			hint="拖原货到空格；右边可开原合同。\n自有冷凝瓶可拖到左台。"
		else:
			hint="Drag the crate to a free slot.\nOriginal slip on the right." if shop._launch_english() else "把原货匣拖进空仓格。\n右边可打开原合同。"
	if identity_readonly:hint=""
	if not note.is_empty():hint=note
	if visit.get("side","")=="seeks" and not staged.is_empty() and bid>visit.get("funds_hint",100000):
		hint="客人还差 %d。\n转动价盘降价，或拿回一件。"%(bid-int(visit.funds_hint))
	var current_save_feedback:String=shop._ui("save.saved","",{"slot":1})
	if not _portable_live() and not note_bad and (current_save_feedback.is_empty() or note!=current_save_feedback) and _portable_ready() and not _portable_outer_at(cursor,true).is_empty():
		hint="Double-click the crate to open." if shop._launch_english() else "双击原货匣 · 开盖整理"
	if inlet.opened and inlet.preview(self)!="":hint=inlet.preview(self)
	if not staged.is_empty() and visit.get("side","")=="offers" and not note_bad:
		hint=_purchase_note(v,bid)
	elif note.is_empty() and shop.automatic_stow and not visitors.is_empty() and commercial_ticket(v).is_empty():hint="把货拖上台，拉绿闸收货。"
	draw_rect(Rect2(41,369,242,67),Color("#101e21ed"))
	if not inlet.opened and not gesture.in_transit().is_empty() and not note_bad and not note.begins_with("已保存到槽位"):hint=gesture.in_transit()
	var tip:=hint.split("\n",true,1)
	var top:String=tip[0]
	var bottom:String=tip[1] if tip.size()>1 else ""
	if tip.size()==1 and face.get_string_size(top,HORIZONTAL_ALIGNMENT_LEFT,-1,14).x>225:
		var pivot:=16
		for j in range(16,6,-1):
			if hint[j] in ["·","。","，","、","！","：","？"]:pivot=j+1;break
		top=hint.left(pivot).strip_edges()
		bottom=hint.substr(pivot).strip_edges()
	if not hint.is_empty() and not identity_readonly:
		_words(top.replace(" · ","  "),48,395,228,14,HOT if note_bad else AQUA)
		_words(bottom.replace(" · ","  "),48,419,228,13,HOT if note_bad else CREAM)
	else:
		_words("今日客单" if not prep else "今日备忘",48,391,226,13,GOLD)
		_words(("还有 %d 位客人"%int(v.get("visits_left",0))) if not prep else ("兰姐在门外等你" if v.day>=3 and not shop.core.state.get("kennel",true) else "记得换上今天的展品"),48,417,226,14,CREAM)
	if v.has("dry"):
		inlet.draw_unit(self)
		inlet.draw_wf1(self)
		rig.draw(self)
		for title in items:
			if title in visitors:continue
			var i:Dictionary=items[title]
			if i.bay!=page:continue
			if not rig.held_mesh(self,title) and title!=rig.seated(self):continue
			var q:=_rect(i,i)
			draw_rect(q.grow(-5),Color("#647480"),false,1)
			_words("芯" if rig.held_mesh(self,title) else "机",int(q.position.x),int(q.get_center().y)+5,int(q.size.x),13,AQUA)
	amber_station.draw_base(self)
	var rects:=_objects()
	var hover:="" if identity_readonly else _hit(cursor)
	for id in rects:
		var r:Rect2=rects[id]
		var it:Dictionary=items[id]
		if v.has("dry") and id==rig.seated(self):continue
		if id in inlet.pins:
			if it.bay==page:inlet.ghost(self,_rect(it,it),inlet.pins.find(id))
			continue
		if held==id or (id in visitors and (pending_visit!="" or gesture.hide_incoming())):continue
		if (_compact_active() and id==compact_ticket.get("uid","")) or (_paid_active() and id==paid_scope.uid):
			draw_rect(r.grow(-3),Color("#76a39c"),false,1)
			_words("On lens" if shop._launch_english() else "查验中",int(r.position.x),int(r.get_center().y)+4,int(r.size.x),12,AQUA)
			continue
		if GRID.has_point(r.position):
			draw_rect(r.grow(-2),Color("#43767568"))
			draw_rect(r.grow(-2),Color("#75a099"),false,1)
		if staged.has(id) or hover==id:draw_rect(r.grow(-3),GOLD if staged.has(id) else AQUA,false,2)
		if v.get("dry",{}).get("vessels",{}).has(id):
			var w:Dictionary=v.dry.vessels[id]
			inlet._vial(self,r.get_center(),w,.88 if MAT.has_point(r.get_center()) else .61,_turn(it)*PI*.5)
			inlet.draw_gauge(self,r,w)
		else:
			_tile(it,r,int(staged.get(id,{}).get("turn",_turn(it))),false,_outer_harness_art(id,it,r))
	_draw_workshop_alternatives(rects)
	if not identity_readonly and original_vendor_scope(v).is_empty() and standard.is_empty():gesture.over(self)
	if not held.is_empty():
		if not _portable_live() and GRID.has_point(cursor):
			var s:=_slot()
			var ok:=_fits(held,s)
			draw_rect(_rect(items[held],s).intersection(GRID),Color("#51d2b466") if ok else Color("#df725b99"))
		if not _portable_live():
			if not inlet.opened:draw_rect(PAD,AQUA,false,2)
			elif held not in inlet.pins:draw_rect(Rect2(283,248,48,74),AQUA,false,2)
			if not held in visitors:draw_rect(MAT,GOLD,false,2)
		if v.get("dry",{}).get("vessels",{}).has(held):
			var pouring:bool=inlet.preview(self)!=""
			inlet._vial(self,cursor+Vector2(-13,-23) if pouring else cursor,v.dry.vessels[held],.91,1.2 if pouring else angle*PI*.5)
		else:_tile(items[held],Rect2(cursor-Vector2(34,34),Vector2(68,68)),angle,true)
	elif hover!="" and not (hover in inlet.pins) and not inlet.active() and not rig.active():
		var it:Dictionary=items[hover]
		var txt:String="%s  %d×%d"%[it.name,it.w,it.h]
		if v.get("dry",{}).get("vessels",{}).has(hover):
			var wet:Dictionary=v.dry.vessels[hover]
			txt="#%s · %s mL · 签 %s"%[hover.right(3),Inlet.ml(wet.volume_ul),Inlet.label(wet.visible_tag)]
		draw_rect(Rect2(366,307,221,21),INK)
		_words(txt,366,323,221,13,GOLD)
	amber_station.draw_cap(self)
	portable_relocate.paint(self)
	_draw_prep_letter()
	if is_instance_valid(folio):return
	if keyboard and not identity_readonly:
		draw_circle(cursor,9,Color.WHITE,false,2.0)
		draw_circle(cursor,2,GOLD)

var shelf:Control
func _install_shelf()->void:
	shelf=preload("res://src/desk_shelf.gd").new()
	shelf.position=Vector2(35,439)
	shelf.size=Vector2(253,89)
	add_child(shelf)
	shelf.bind(self)
