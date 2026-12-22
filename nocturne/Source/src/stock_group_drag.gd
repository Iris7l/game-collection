extends Control
## The real warehouse uses one read-only drag shadow. No persistent draft or first-fit.
const SHEET:=Rect2(429,339,504,132)
const CELL:=Vector2(63,33)
var host
var holding:=false
var swallow_release:=false
var intent:Dictionary={}
var plan:Dictionary={}
var grip:=Vector2i.ZERO
var span:=Vector2i.ZERO
var page:=0
var explanation:=""
var bad:=false

func start(owner_shop, bay:int)->void:
	host=owner_shop
	page=bay
	mouse_filter=Control.MOUSE_FILTER_IGNORE

func _pos(e:InputEventMouse)->Vector2:
	return get_global_transform_with_canvas().affine_inverse()*e.position

func _cell(p:Vector2)->Vector2i:
	return Vector2i(((p-SHEET.position)/CELL).floor())

func _origin_box(rows:Array)->Rect2i:
	var a:=Vector2i(8,4)
	var b:=Vector2i.ZERO
	for v in rows:
		a=Vector2i(mini(a.x,v.x),mini(a.y,v.y))
		b=Vector2i(maxi(b.x,v.x+v.w),maxi(b.y,v.y+v.h))
	return Rect2i(a,b-a)

func _cursor_grip(q:int)->Vector2i:
	match q:
		1:return Vector2i(span.y-1-grip.y,grip.x)
		2:return span-Vector2i.ONE-grip
		3:return Vector2i(grip.y,span.x-1-grip.x)
	return grip

func _label_for(code:String)->String:
	match code:
		"STALE_GROUP","STALE":return "仓况变了 · 原组没移动，请重拿"
		"GROUP_BLOCKED":return "组内有受限货 · 整组不落"
		"GROUP_BOUNDS":return "至少一件越界 · 整组不落"
		"GROUP_OCCUPIED":return "至少一处撞格 · 整组不落"
		"GROUP_NOT_READY":return "当前不能理仓 · 整组不落"
		"GROUP_UNCHANGED":return "原位 · 未改仓格"
	return "未能成组 · 所有原件保留"

func report(code:String)->void:
	explanation=_label_for(code)
	bad=code!="GROUP_UNCHANGED"
	queue_redraw()

func _pick(p:Vector2)->bool:
	if host.group_select.size()<2 or not SHEET.has_point(p):return false
	var shown:Dictionary=host.core.view()
	var rows:Array=[]
	var on_piece:=false
	var c:=_cell(p)
	for row in shown.get("items",[]):
		if int(row.get("bay",0))!=page or row.get("hidden_in_pile",false) or row.uid not in host.group_select:continue
		rows.append(row)
		if Rect2i(row.x,row.y,row.w,row.h).has_point(c):on_piece=true
	if not on_piece:return false
	swallow_release=true
	if rows.size()!=host.group_select.size():
		report("GROUP_BLOCKED")
		return true
	var box:=_origin_box(rows)
	grip=c-box.position
	span=box.size
	intent={"grab_rev":shown.rev,"bay":page,"uids":host.group_select.duplicate(),"x":box.position.x,"y":box.position.y,"turn":0}
	plan=host.core.preview_stock_group(intent)
	if not plan.ok:
		report(str(plan.code))
		return true
	holding=true
	explanation=""
	bad=false
	queue_redraw()
	return true

func _aim(p:Vector2)->void:
	var a:=_cell(p)-_cursor_grip(int(intent.turn))
	intent.x=a.x
	intent.y=a.y
	plan=host.core.preview_stock_group(intent)
	queue_redraw()

func _cancel(text:String)->void:
	holding=false
	intent={}
	plan={}
	explanation=text
	bad=false
	queue_redraw()

func handle(e:InputEvent)->bool:
	if not is_instance_valid(host) or host.menu_visible or host.detail_mode!="stock" or host.bay_page!=page:return false
	if e is InputEventKey and holding and e.pressed:
		if e.keycode in [KEY_Q,KEY_E]:
			if not e.echo:
				intent.turn=posmod(int(intent.turn)+(1 if e.keycode==KEY_E else -1),4)
				_aim(get_local_mouse_position())
			return true
		if e.keycode==KEY_ESCAPE:
			if not e.echo:_cancel("已撤回组拖 · 仓格不变")
			return true
		if e.keycode==KEY_F5:
			if not e.echo:
				bad=not host._save(1)
				explanation=host.toast
				queue_redraw()
			return true
	if e is InputEventMouseMotion and holding:
		_aim(_pos(e))
		return true
	if not e is InputEventMouseButton:return false
	if e.pressed and e.button_index==MOUSE_BUTTON_RIGHT and holding:
		_cancel("已撤回组拖 · 仓格不变")
		return true
	if e.button_index!=MOUSE_BUTTON_LEFT:return false
	if e.pressed:
		if holding:return true
		swallow_release=false
		if e.shift_pressed:return false
		return _pick(_pos(e))
	if not swallow_release:return false
	swallow_release=false
	if not holding:return true
	_aim(_pos(e))
	var drop:=intent.duplicate(true)
	var result_code:=str(plan.code)
	var legal:=bool(plan.ok)
	holding=false
	intent={}
	plan={}
	if not legal:
		report(result_code)
		return true
	host._stock_group_drop(drop)
	return true

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and holding:
		_cancel("失焦 · 组货已留在原仓")

func _draw()->void:
	if not is_instance_valid(host):return
	var face:Font=host.font if host.font else ThemeDB.fallback_font
	if holding:
		var ink:=Color("#6dd4bb") if plan.get("ok",false) else Color("#f4af84")
		for rec in plan.get("footprints",[]):
			var rect:=Rect2(SHEET.position+Vector2(rec.x,rec.y)*CELL,Vector2(rec.w,rec.h)*CELL)
			var inner:=rect.intersection(SHEET).grow(-2)
			if inner.size.x<5 or inner.size.y<5:continue
			draw_rect(inner,Color(ink,.28))
			draw_rect(inner,ink,false,2)
			var pos:=inner.position+Vector2(10,12)
			var vec:=Vector2.RIGHT.rotated(float(rec.rot)*PI*.5)
			draw_line(pos-vec*4,pos+vec*5,ink,2)
			draw_line(pos+vec*5,pos-vec.orthogonal()*3,ink,1.5)
			draw_line(pos+vec*5,pos+vec.orthogonal()*3,ink,1.5)
			if inner.size.x>38:
				draw_string(face,inner.position+Vector2(17,16),str(rec.uid).right(3),HORIZONTAL_ALIGNMENT_LEFT,inner.size.x-18,12,ink)
	if holding or explanation!="":
		var blocked:bool=holding and not bool(plan.get("ok",false))
		var text:=explanation if explanation!="" else (_label_for(str(plan.get("code",""))) if blocked else "%d 件同组 · Q/E 转向 · 松手落位"%intent.get("uids",[]).size())
		draw_rect(Rect2(428,474,314,23),Color("#14282d"))
		draw_string(face,Vector2(431,490),text,HORIZONTAL_ALIGNMENT_LEFT,307,13,Color("#f4af84") if blocked or bad else Color("#ffe5a8"))
