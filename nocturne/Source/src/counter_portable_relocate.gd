extends RefCounted
## Local intent only. Portable case custody and warehouse fit stay in Core.
const START := Rect2(675,380,263,38)
const PANEL := Rect2(673,350,265,120)
const YES := Rect2(683,432,155,29)
const CANCEL := Rect2(844,432,84,29)
const PAGE := Rect2(670,480,103,32)
const INK := Color("#15262e")
const LIGHT := Color("#d1e3d8")
const READY := Color("#86d7b4")
const STOP := Color("#f2a693")
var phase: String = ""
var stamp: Dictionary = {}
var original: Dictionary = {}
var target: Dictionary = {}
var failure: String = ""
var pressed: String = ""
var left_down := false
var swallow_release := false

func _enabled(d) -> bool:
	return d._portable_ready() and d.v.get("bays",0)>1 and d.v.get("portable_case",{}).get("active",{}).is_empty() and not d.owner_market.opened and not d.stock_filter.pointer_owned() and not d.amber_station.shown(d) and d.inlet.wf2_hold.is_empty() and d.inlet.wf2_cup.is_empty() and int(d.visit.get("agreed",0))==0

func _same(d) -> bool:
	return _enabled(d) and not stamp.is_empty() and stamp.rev==d.v.get("rev") and stamp.visit==d.visit.get("id")

func cancel() -> void:
	if left_down:swallow_release=true
	left_down=false
	pressed=""
	phase=""
	stamp.clear()
	original.clear()
	target.clear()
	failure=""

func sync(d) -> void:
	if not phase.is_empty() and not _same(d):cancel()

func _loaded(d,uid:String) -> bool:
	for b: Dictionary in d.v.get("portable_case",{}).get("boxes",[]):
		if b.get("uid")==uid:return int(b.get("loaded",0))>0
	return false

func _has_source(d) -> bool:
	for row: Dictionary in d.v.get("items",[]):
		if row.get("bay",0)==d.page and row.get("def") in ["cargo_case","insulated_case"] and _loaded(d,str(row.uid)):return true
	return false

func _action(d,at:Vector2) -> String:
	if phase.is_empty():return "start" if START.has_point(at) and _enabled(d) and _has_source(d) else ""
	if CANCEL.has_point(at):return "cancel"
	if phase=="destination":
		if YES.has_point(at) and not target.is_empty():return "confirm"
		if PAGE.has_point(at):return "page"
	if not d.GRID.has_point(at):return "hold"
	if phase=="source":
		var box: Dictionary=d._portable_outer_at(at,true)
		return "source/"+str(box.uid) if not box.is_empty() and _loaded(d,str(box.uid)) else "hold"
	var cell:=Vector2i(((at-d.GRID.position)/44.0).floor())
	return "cell/%d/%d/%d"%[d.page,cell.x,cell.y]

func _fits(d) -> bool:
	if target.is_empty() or original.is_empty() or target.bay==original.bay:return false
	var row: Dictionary=d.items.get(original.uid,{})
	return not row.is_empty() and d.shop.core.can_drop(original.uid,{"bay":target.bay,"x":target.x,"y":target.y,"turn":d._turn(row)})

func _execute(d, action:String) -> void:
	if action=="start":
		stamp={"rev":int(d.v.rev),"visit":str(d.visit.id)}
		phase="source"
		return
	if action=="cancel":
		cancel()
		return
	if not _same(d):
		cancel()
		return
	if action.begins_with("source/") and phase=="source":
		var row: Dictionary=d._portable_outer_at(d.cursor,true)
		if row.is_empty() or row.uid!=action.trim_prefix("source/") or not _loaded(d,str(row.uid)):return
		original={"uid":str(row.uid),"bay":int(row.bay),"x":int(row.x),"y":int(row.y)}
		phase="destination"
		return
	if action=="page" and phase=="destination":
		target.clear()
		failure=""
		d._act("shift")
		return
	if action.begins_with("cell/") and phase=="destination":
		var f:=action.split("/")
		target={"bay":int(f[1]),"x":int(f[2]),"y":int(f[3])}
		failure=""
		return
	if action!="confirm" or target.is_empty() or phase!="destination":return
	var payload: Dictionary={"rev":stamp.rev,"visit":stamp.visit,"box_uid":original.uid,
		"from":{"bay":original.bay,"x":original.x,"y":original.y},"to":target.duplicate()}
	var result: Dictionary=d.shop.core.apply("portable_relocate",payload)
	if not result.get("ok",false):
		failure=str(result.get("code","PORTABLE_RELOCATE_SCOPE"))
		d.shop._sound("warn")
		return
	cancel()
	d.shop._auto()
	d._refresh(d.shop.core.view())
	d.shop._sound("place")
	d._message("Loaded crate moved; contents unchanged." if d.shop._launch_english() else "原装货匣已换仓 · 内件未动。")

func pointer(d,event:InputEventMouse) -> bool:
	sync(d)
	var at: Vector2=event.position
	var action:=_action(d,at)
	if event is InputEventMouseMotion:
		if phase.is_empty() and not left_down:return false
		d.cursor=at
		d.queue_redraw()
		return true
	if not event is InputEventMouseButton:return false
	if event.button_index==MOUSE_BUTTON_LEFT and not event.pressed and swallow_release:
		swallow_release=false
		return true
	if phase.is_empty() and not left_down and action!="start":return false
	d.cursor=at
	if event.button_index==MOUSE_BUTTON_RIGHT and event.pressed:
		cancel()
	elif event.button_index==MOUSE_BUTTON_LEFT:
		if event.pressed:
			swallow_release=false
			left_down=true
			pressed=action
		elif left_down:
			var former:=pressed
			left_down=false
			pressed=""
			if former==action:_execute(d,action)
	d.queue_redraw()
	return true

func key(d,event:InputEventKey) -> bool:
	sync(d)
	if phase.is_empty() or event.keycode==KEY_F5:return false
	if event.keycode==KEY_ESCAPE and not event.echo:
		cancel()
		d.queue_redraw()
	# The explicit box move temporarily owns only this input lane. No Enter/Space sale.
	return true

func _button(d,r:Rect2,label:String,enabled:bool) -> void:
	d.draw_rect(r,Color("#365b57") if enabled else Color("#253b43"))
	d.draw_rect(r,READY if enabled else Color("#60737c"),false,1)
	d._words(label,int(r.position.x),int(r.get_center().y)+5,int(r.size.x),14,LIGHT)

func paint(d) -> void:
	var en: bool=d.shop._launch_english()
	if phase.is_empty():
		if _enabled(d) and _has_source(d):_button(d,START,"Move a loaded crate" if en else "迁移装货匣",true)
		return
	if not _same(d):return
	var ok:=_fits(d)
	if not original.is_empty() and original.bay==d.page:
		var src: Vector2=d.GRID.position+Vector2(original.x,original.y)*44
		d.draw_rect(Rect2(src,Vector2(88,88)).grow(-2),READY,false,2)
	if not target.is_empty() and target.bay==d.page:
		var dst: Vector2=d.GRID.position+Vector2(target.x,target.y)*44
		var outline: Rect2=Rect2(dst,Vector2(88,88)).intersection(d.GRID)
		d.draw_rect(outline,Color("#438b7164") if ok else Color("#914b4064"))
		d.draw_rect(outline,READY if ok else STOP,false,2)
	d.draw_rect(PANEL,INK)
	d.draw_rect(PANEL,READY,false,1)
	d._words("Warehouse transfer · 2×2" if en else "装货匣换仓 · 2×2",681,372,247,15,LIGHT)
	var line: String="Pick the loaded crate in stock." if en else "从当前仓格选中已装的原匣。"
	if phase=="destination":
		line="Switch bays. Pick the top-left cell." if en else "换到另一仓，点目标左上格。"
		if not target.is_empty():
			if target.bay==original.bay:line="Choose another warehouse bay." if en else "目标须在另一仓。"
			elif ok:line="Bay %d → %d · confirm the move."%[original.bay+1,target.bay+1] if en else "%d 仓 → %d 仓 · 等待确认。"%[original.bay+1,target.bay+1]
			else:line="That position does not fit." if en else "该位置被占或超出仓格。"
	if not failure.is_empty() and failure!="PORTABLE_RELOCATE_NO_SPACE":
		line="Nothing moved. Check the box and bay." if en else "未迁移，请核对原匣与目标仓。"
	d._words(line,683,396,246,12,STOP if not failure.is_empty() or (not target.is_empty() and not ok) else LIGHT,false)
	d._words("The contents stay inside." if en else "同一原匣，内件不拆出。",683,419,247,12,LIGHT,false)
	var command: String="Confirm transfer" if en else "确认迁移"
	if not target.is_empty() and not ok:command="Check this position" if en else "核对目标仓格"
	_button(d,YES,command,not target.is_empty())
	_button(d,CANCEL,"Cancel" if en else "取消",true)
