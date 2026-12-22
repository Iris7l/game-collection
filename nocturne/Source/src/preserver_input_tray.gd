extends Control
## A local view of the current warehouse page, not a second inventory.
## Stock/price/jobs are still exclusively written by Shop's original ops_queue.

const Folio=preload("res://src/folio_dock.gd")
const Atlas=preload("res://assets/items/items.png")
const NeutralArt=preload("res://src/runtime_art01_sheet.gd")
const IndustryAtlas=preload("res://assets/items/industry_items.png")
const RECIPE:String="pack_meal"
const MACHINE:String="preserver"
const INPUT_DEF:String="ration_pack"
const RACK_ORIGIN:=Vector2(15,73)
const STEP:=Vector2(35,33)
const SLOT_A:=Rect2(318,73,75,51)
const SLOT_B:=Rect2(318,130,75,51)
const OUTPUT_CARTON:=Rect2(16,88,143,65)
const OUTPUT_MOUTH:=Rect2(249,88,149,65)
const OUTPUT_SKU:String="dawn_bento"
const OUTPUT_NAME:String="破晓便当"
const OLD_COLLECT:String="领取破晓便当×1"
const DARK:=Color("#10191d")
const METAL:=Color("#25393b")
const EDGE:=Color("#638487")
const GOLD:=Color("#e7bd70")
const CREAM:=Color("#f3e2bd")
const MUTED:=Color("#9bb2a5")
var host:Control
var stamp:Dictionary={}
var board:Dictionary={}
var stock:Array[Dictionary]=[]
var slots:Array[String]=["",""]
var grab:Dictionary={}
var arm:Dictionary={}
var press_serial:int=0
var pointer:=Vector2.ZERO
var note:String=""
var face:Font
var lever:Button
var withdraw:Button
var carton:Texture2D

## The unchanged Operations._choose is canonical. Only when the whole true owned
## inventory contains two unambiguous, placeable units can its two sources be staged here.
static func scope(v:Dictionary,page:int)->Dictionary:
	var life:Dictionary=v.get("exp",{}).get("life",{})
	var phase:String=str(life.get("phase",""))
	var ops:Dictionary=v.get("exp",{}).get("ops",{})
	var grid:Dictionary=v.get("grid",{})
	if not v.get("strict_day",false) or v.get("phase","")!="settled" or phase not in ["prep","closed_prep"]:return {}
	if int(grid.get("w",0))!=8 or int(grid.get("h",0))!=4 or page<0 or page>=int(grid.get("bays",0)):return {}
	var machine:Dictionary={}
	for m:Dictionary in ops.get("machines",[]):
		if m.get("id","")==MACHINE and m.get("installed",false):machine=m
	if machine.is_empty():return {}
	var z:Dictionary={"rev":int(v.get("rev",-1)),"day":int(v.get("day",-1)),"phase":phase,"page":page,"cash":int(v.get("cash",-1))}
	if int(z.rev)<0 or int(z.day)<1 or int(z.cash)<0:return {}
	var jobs:Array=machine.get("jobs",[])
	if not jobs.is_empty():
		if jobs.size()!=1:return {}
		var job:Dictionary=jobs[0]
		if job.get("recipe","")!=RECIPE or job.get("output","")!="dawn_bento" or str(job.get("id","")).is_empty():return {}
		z["job"]={"id":job.id,"state":str(job.get("state","")),"days_left":int(job.get("days_left",-1))}
		z["sources"]=[]
		var proof:Dictionary=_ready_receipt(ops,job)
		if not proof.is_empty():
			z["collect"]=proof
			z["has_horizontal_room"]=output_space(v)
		return z
	var picked:Array[Dictionary]=[]
	var uid_seen:Dictionary={}
	for item:Dictionary in v.get("items",[]):
		if item.get("def","")!=INPUT_DEF:continue
		var uid:String=str(item.get("uid",""))
		if uid.length()!=8 or not uid.begins_with("i") or not uid.substr(1).is_valid_int() or uid_seen.has(uid):return {}
		uid_seen[uid]=true
		# Don't silently hide a third source or pick from another shelf, a stack,
		# a non-stock object, or a foreign authority state.
		var tx:int=int(item.get("x",-1))
		var ty:int=int(item.get("y",-1))
		if item.has("pile") or item.get("hidden_in_pile",false) or int(item.get("quantity",1))!=1 or item.has("amber_ticket") or int(item.get("bay",-1))!=page or tx<0 or tx>=8 or ty<0 or ty>=4 or int(item.get("w",0))!=1 or int(item.get("h",0))!=1:return {}
		picked.append({"uid":uid,"x":tx,"y":ty,"bay":page})
	if picked.size()!=2:return {}
	picked.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return str(a.uid)<str(b.uid))
	var fees:Array[int]=[]
	for rule:Dictionary in machine.get("recipes",[]):
		if rule.get("id","")==RECIPE and rule.get("input",{})=={"ration_pack":2} and rule.get("output","")=="dawn_bento" and int(rule.get("qty",0))==1:
			fees.append(int(rule.get("cost",-1)))
	if fees.size()!=1 or fees[0]<=0:return {}
	var count:int=0
	for row:Dictionary in ops.get("buttons",[]):
		if row.get("action","")=="ops_queue" and row.get("args",{})=={"machine":MACHINE,"recipe":RECIPE} and not row.get("disabled",false) and row.get("label","")=="排产夜餐配装 · %d C"%fees[0]:
			count+=1
	if count!=1:return {}
	z["sources"]=picked
	z["fee"]=fees[0]
	z["job"]={}
	return z

## No new stock item, no fee or slot in the payload. Public job/view must
## actually agree with one original no-price collection action.
static func _ready_receipt(ops:Dictionary,job:Dictionary)->Dictionary:
	var uid:String=str(job.get("id",""))
	if uid.length()!=8 or not uid.begins_with("j") or not uid.substr(1).is_valid_int() or job.get("state","")!="ready" or int(job.get("days_left",-1))!=0 or int(job.get("qty",0))!=1 or job.get("output","")!=OUTPUT_SKU or job.get("name","")!=OUTPUT_NAME:return {}
	var seen:int=0
	for row:Dictionary in ops.get("buttons",[]):
		if row.get("action","")=="ops_collect" and row.get("args",{})=={"machine":MACHINE,"job":uid}:
			if row.get("disabled",false) or row.get("label","")!=OLD_COLLECT:return {}
			seen+=1
	return {"job":uid,"label":OLD_COLLECT} if seen==1 else {}

## Geometry is only an availability hint. Inspect the entire public stock,
## including overlapped stacks and the separate real sample stocks. The
## original Core alone can choose or approve a warehouse cell.
static func output_space(v:Dictionary)->bool:
	var grid:Dictionary=v.get("grid",{})
	var bays:int=int(grid.get("bays",0))
	if int(grid.get("w",0))!=8 or int(grid.get("h",0))!=4 or bays<1 or bays>3:return false
	var occupied:Array[Dictionary]=[]
	for _bay:int in range(bays):occupied.append({})
	var items:Array=v.get("items",[])
	var sample_rows:Array=v.get("dry",{}).get("wf2",{}).get("stock_rows",[])
	for row:Dictionary in items+sample_rows:
		var w:int=int(row.get("w",1))
		var h:int=int(row.get("h",1))
		var x:int=int(row.get("x",-1))
		var y:int=int(row.get("y",-1))
		var page:int=int(row.get("bay",-1))
		if page<0 or page>=bays or w<1 or h<1 or x<0 or y<0 or x+w>8 or y+h>4:return false
		for cell_y:int in range(y,y+h):
			for cell_x:int in range(x,x+w):occupied[page][Vector2i(cell_x,cell_y)]=true
	for page:Dictionary in occupied:
		for y_pos:int in range(4):
			for x_pos:int in range(7):
				if not page.has(Vector2i(x_pos,y_pos)) and not page.has(Vector2i(x_pos+1,y_pos)):return true
	return false

func present(shop:Control,v:Dictionary,guard:Dictionary)->void:
	host=shop
	stamp=guard.duplicate(true)
	board=stamp.get("scope",{}).duplicate(true)
	face=shop.font
	stock.clear()
	for item:Dictionary in v.get("items",[]):
		if int(item.get("bay",-1))==int(board.page) and not item.get("hidden_in_pile",false):
			stock.append(item.duplicate(true))
	mouse_filter=Control.MOUSE_FILTER_STOP
	focus_mode=Control.FOCUS_NONE
	clip_contents=true
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	get_viewport().gui_focus_changed.connect(_on_focus_owner)
	if not board.get("collect",{}).is_empty():carton=NeutralArt.stock(OUTPUT_SKU)
	if board.get("job",{}).is_empty():
		withdraw=host._btn(self,"撤回并收托",15,244,113,34,_cancel_and_fold,false)
		withdraw.name="PreserverTrayLiftBack"
		withdraw.accessibility_name="撤回暂放并返回原列表；真实仓格不变"
		lever=host._btn(self,"压入封盒机 · 排产 %d C"%int(board.fee),144,244,255,34,_commit,false,true)
		lever.name="PreserverTrayLever"
		lever.accessibility_name=lever.text
		lever.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
		lever.button_down.connect(_arm_lever)
		lever.button_up.connect(_release_lever)
		lever.focus_exited.connect(_forget_press)
		_refresh_controls()
	queue_redraw()

func _live()->bool:
	return is_instance_valid(host) and host._preserver_tray_matches(self,stamp)

func _slot_rect(index:int)->Rect2:
	return SLOT_A if index==0 else SLOT_B

func _stock_rect(item:Dictionary)->Rect2:
	return Rect2(RACK_ORIGIN+Vector2(int(item.x),int(item.y))*STEP,Vector2(int(item.w),int(item.h))*STEP).grow(-2.0)

func _source_item(uid:String)->Dictionary:
	for object:Dictionary in stock:
		if object.get("uid","")==uid:return object
	return {}

func _refresh_controls()->void:
	if is_instance_valid(lever):
		lever.disabled=not _fits_staged() or not grab.is_empty() or int(board.get("cash",0))<int(board.get("fee",1))
	queue_redraw()

func _fits_staged()->bool:
	var sources:Array=board.get("sources",[])
	return sources.size()==2 and not slots[0].is_empty() and not slots[1].is_empty() and slots[0]!=slots[1] and slots.has(str(sources[0].uid)) and slots.has(str(sources[1].uid))

func _forget_press()->void:
	arm.clear()

func _arm_lever()->void:
	arm.clear()
	if not _live() or not _fits_staged() or not grab.is_empty() or int(board.cash)<int(board.fee):return
	press_serial+=1
	arm={"sequence":press_serial,"stamp":stamp.duplicate(true),"uids":slots.duplicate()}

func _forget_previous(sequence:int)->void:
	if not arm.is_empty() and int(arm.get("sequence",0))==sequence:arm.clear()

func _release_lever()->void:
	if not arm.is_empty():_forget_previous.call_deferred(int(arm.sequence))

func _commit()->void:
	var prior:Dictionary=arm.duplicate(true)
	arm.clear()
	if prior.is_empty() or prior.get("uids",[])!=slots or prior.get("stamp",{})!=stamp or not _live() or not _fits_staged() or not grab.is_empty():return
	# The host performs one final authority check before the unchanged _run.
	host._preserver_tray_commit(self,stamp,slots.duplicate())

func _withdraw_all()->void:
	arm.clear()
	grab.clear()
	slots=["",""]
	note="暂放已撤回；原仓位一直未动。"
	_refresh_controls()

func _cancel_and_fold()->void:
	if not _live():return
	_withdraw_all()
	host._toggle_preserver_input_tray()

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and (not grab.is_empty() or _has_tentative()):
		_withdraw_all()

func _on_focus_owner(next:Control)->void:
	if not grab.is_empty() or _has_tentative():
		if next==null or (next!=self and not is_ancestor_of(next)):_withdraw_all()

func _has_tentative()->bool:
	return not slots[0].is_empty() or not slots[1].is_empty() or not arm.is_empty()

func _input(e:InputEvent)->void:
	# Consume Escape only on the live opt-in surface; folding restores its
	# original Ops list without issuing a business action.
	if not is_inside_tree() or not is_visible_in_tree():return
	if e is InputEventKey and e.keycode==KEY_ESCAPE and e.pressed and not e.echo and _live():
		get_viewport().set_input_as_handled()
		_cancel_and_fold()
		return
	# While holding the original ready carton, only this window may consume
	# the single left release, even if dragged over a right-list action.
	if grab.get("kind","")!="output":return
	if e is InputEventMouseMotion:
		pointer=get_global_transform_with_canvas().affine_inverse()*e.position
		queue_redraw()
		get_viewport().set_input_as_handled()
		return
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and not e.pressed:
		get_viewport().set_input_as_handled()
		_finish_carton(get_global_transform_with_canvas().affine_inverse()*e.position)

func _finish_carton(at:Vector2)->void:
	var held:Dictionary=grab.duplicate(true)
	grab.clear()
	if not _live() or held.get("stamp",{})!=stamp or held.get("job","")!=board.get("collect",{}).get("job",""):return
	var origin:Vector2=held.origin
	if not OUTPUT_MOUTH.has_point(at) or at.distance_to(origin)<6.0 or not board.get("has_horizontal_room",false):
		note="没有落进入仓口；工单仍在原托。"
		queue_redraw()
		return
	# The host rechecks the same live job and original route synchronously.
	# Local geometry never becomes a warehouse placement instruction.
	host._preserver_tray_collect(self,stamp,held,at)

func output_gesture(proof:Dictionary,at:Vector2)->bool:
	if not _live() or not grab.is_empty() or not board.get("has_horizontal_room",false):return false
	var start:Variant=proof.get("origin",null)
	return proof.get("kind","")=="output" and proof.get("stamp",{})==stamp and proof.get("job","")==board.get("collect",{}).get("job","") and start is Vector2 and OUTPUT_CARTON.has_point(start) and OUTPUT_MOUTH.has_point(at) and at.distance_to(start)>=6.0

func _gui_input(e:InputEvent)->void:
	if board.is_empty():return
	if not board.get("job",{}).is_empty():
		if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.pressed and _live() and not board.get("collect",{}).is_empty() and board.get("has_horizontal_room",false) and grab.is_empty() and OUTPUT_CARTON.has_point(e.position):
			grab={"kind":"output","stamp":stamp.duplicate(true),"job":board.collect.job,"origin":e.position}
			pointer=e.position
			note="拖进标出的入仓口；还没有出库号。"
			queue_redraw()
			accept_event()
		return
	if e is InputEventMouseMotion:
		if not grab.is_empty():
			pointer=e.position
			queue_redraw()
			accept_event()
		return
	if not e is InputEventMouseButton or e.button_index!=MOUSE_BUTTON_LEFT:return
	if not _live():
		_withdraw_all()
		return
	var at:Vector2=e.position
	if e.pressed:
		arm.clear()
		for index:int in range(2):
			if _slot_rect(index).has_point(at) and not slots[index].is_empty():
				arm.clear()
				slots[index]=""
				note="本份暂放已撤回；原仓未动。"
				_refresh_controls()
				accept_event()
				return
		for source:Dictionary in board.sources:
			var unit:Dictionary=_source_item(str(source.uid))
			if unit.is_empty() or not _stock_rect(unit).has_point(at):continue
			arm.clear()
			if slots.has(str(source.uid)):
				note="这枚原料已暂放；可点托槽撤回。"
			else:
				grab={"uid":str(source.uid),"stamp":stamp.duplicate(true),"origin":at}
				pointer=at
				note="只在托盘上暂放，不会扣费。"
			_refresh_controls()
			accept_event()
			return
	elif not grab.is_empty():
		var held:Dictionary=grab.duplicate(true)
		grab.clear()
		for receiver:int in range(2):
			if _slot_rect(receiver).has_point(at) and slots[receiver].is_empty() and not slots.has(str(held.uid)) and held.get("stamp",{})==stamp and at.distance_to(held.origin)>=6.0:
				slots[receiver]=str(held.uid)
				note="两枚到齐；压杆才确认。" if _fits_staged() else "暂放一枚，尚未锁料。"
				_refresh_controls()
				accept_event()
				return
		note="没有放入空托；原仓位不变。"
		_refresh_controls()
		accept_event()

func _words(value:String,position:Vector2,width:float,px:int,tint:Color)->void:
	if face!=null:draw_string(face,position,value,HORIZONTAL_ALIGNMENT_LEFT,width,px,tint)

func _stock_art(it:Dictionary,r:Rect2,demote:bool=false)->void:
	var middle:Vector2=r.get_center()
	if it.get("def","")==INPUT_DEF:
		draw_set_transform(middle+Vector2(1,7),0.0,Vector2(1.0,0.25))
		draw_circle(Vector2.ZERO,12,Color("#0b121859"))
		draw_set_transform(Vector2.ZERO)
		if demote:
			draw_rect(r.grow(-2.0),Color("#c4b56b48"),false,1.0)
		else:
			Folio.draw_item(self,middle-Vector2(0,2),13,it)
		return
	var sku:String=str(it.get("def",""))
	var industry:bool=host.industry_icons.has(sku)
	var index:int=int(host.industry_icons.get(sku,host.item_indexes.get(sku,-1)))
	if index>=0:
		var region:=Rect2((index%8)*32,floori(float(index)/8.0)*32,32,32)
		draw_texture_rect_region(IndustryAtlas if industry else Atlas,Rect2(middle-Vector2(11,11),Vector2(22,22)),region,Color("#b8d0c2"))
	else:_words(str(it.get("name","")),r.position+Vector2(3,18),r.size.x-6,10,MUTED)

func _draw()->void:
	if board.is_empty():return
	draw_rect(Rect2(Vector2.ZERO,size),DARK)
	draw_rect(Rect2(6,5,400,225),METAL)
	draw_rect(Rect2(6,5,400,225),EDGE,false,1.0)
	_words("低温封盒机",Vector2(16,30),178,19,GOLD)
	var j:Dictionary=board.get("job",{})
	if not j.is_empty():
		_words("原工单 %s"%str(j.id),Vector2(17,55),365,15,CREAM)
		if not board.get("collect",{}).is_empty():
			_draw_ready_carton()
		else:
			_words("已完工；使用右侧列表领取。" if str(j.state)=="ready" else "已锁原料；按原夜班工艺处理。",Vector2(17,108),380,14,MUTED)
		return
	_words("仓 %s / 原货位置不变"%String.chr(65+int(board.page)),Vector2(15,57),280,13,CREAM)
	_words("暂放托盘",Vector2(318,58),80,12,GOLD)
	for y:int in range(4):
		for x:int in range(8):
			var slot:=Rect2(RACK_ORIGIN+Vector2(x,y)*STEP,STEP).grow(-1.0)
			draw_rect(slot,Color("#17262b"))
			draw_rect(slot,Color("#435c5c"),false,1.0)
	for item:Dictionary in stock:
		var r:Rect2=_stock_rect(item)
		if r.size.x<=0.0 or r.size.y<=0.0:continue
		var uid:String=str(item.get("uid",""))
		_stock_art(item,r,slots.has(uid) or grab.get("uid","")==uid)
	for index:int in range(2):
		var tray:Rect2=_slot_rect(index)
		draw_rect(tray.grow(2.0),Color("#152229"))
		draw_rect(tray,Color("#354848"))
		draw_rect(tray.grow(-2.0),GOLD if not slots[index].is_empty() else EDGE,false,1.0)
		if slots[index].is_empty():
			_words("%d"%(index+1),tray.position+Vector2(32,31),18,14,MUTED)
		else:
			var stage:Dictionary=_source_item(slots[index])
			if not stage.is_empty():_stock_art(stage,tray)
	if not grab.is_empty():
		var held:Dictionary=_source_item(str(grab.uid))
		if not held.is_empty():_stock_art(held,Rect2(pointer-Vector2(14,14),Vector2(28,28)))
	_words(note if not note.is_empty() else "拖两份原热食到右托；暂放不会锁料。",Vector2(15,226),385,13,CREAM)


func _draw_ready_carton()->void:
	var enabled:bool=board.get("has_horizontal_room",false)
	var held:bool=grab.get("kind","")=="output"
	_words("待领取 · 横两格",Vector2(17,79),175,14,CREAM)
	_words("入仓口 · 自动找横两格",Vector2(249,79),148,13,CREAM if enabled else MUTED)
	draw_rect(OUTPUT_CARTON,Color("#17262b"))
	draw_rect(OUTPUT_CARTON,GOLD if not held else EDGE,false,1.0)
	draw_rect(OUTPUT_MOUTH,Color("#203b38") if enabled else DARK)
	draw_rect(OUTPUT_MOUTH,GOLD if enabled and held and OUTPUT_MOUTH.has_point(pointer) else EDGE,false,1.0)
	draw_line(Vector2(323.5,91),Vector2(323.5,150),EDGE,1)
	if held:
		_draw_carton_marker(pointer)
	else:
		_draw_carton_marker(OUTPUT_CARTON.get_center())
	_words("领取 0 C · 仓位由仓库自动安排",Vector2(16,176),379,14,CREAM)
	_words(note if not note.is_empty() else ("拖入仓口才领取，其他位置不会放货。" if enabled else "没有可用的横向两格；成品仍留原托。"),Vector2(16,205),380,13,MUTED)

func _draw_carton_marker(center:Vector2)->void:
	var footprint:=Rect2(center-Vector2(48,24),Vector2(96,48))
	if carton!=null:draw_texture_rect(carton,footprint,false)
	else:
		draw_rect(footprint,Color("#4e5e4b"))
		draw_rect(footprint,GOLD,false,1.0)
		_words(OUTPUT_NAME,footprint.position+Vector2(11,29),83,13,CREAM)
