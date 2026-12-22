extends Control
## Local confirmation for the already-owned Fired Casing. No persistent state or Core dispatcher.
const REQUIRED := ["enabled","owner","prep","empty_visit","clear_desk","plain_title","rack","separator","fee"]
const PAPER := Rect2(323,112,314,159)
var _host
var _basis:Dictionary={}
var _armed:Dictionary={}
var _dispatch:Dictionary={}
var _cancel_button:Button
var _pay_button:Button
var _retired:=false
var _scope_check_elapsed:=0.0
var _original_window:int=0

# The literals in this function are also the offline table's direct input.
static func allows(facts:Dictionary)->bool:
	if facts.size()!=REQUIRED.size():return false
	for key:String in REQUIRED:
		if not facts.get(key) is bool or facts[key]!=true:return false
	return true

static func title(view:Dictionary,uid:String,page:int)->Dictionary:
	if not uid.begins_with("i") or uid.length()!=8 or not uid.substr(1).is_valid_int():return {}
	if int(uid.substr(1))<1 or uid!="i%07d"%int(uid.substr(1)):return {}
	if uid not in view.get("display",[]) and view.get("amber",{}).get("vessel_uid","")!=uid:
		var dry:Dictionary=view.get("dry",{})
		if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return {}
		var selected:Dictionary={}
		for row:Dictionary in view.get("items",[]):
			if row.get("uid","")!=uid:continue
			if not selected.is_empty():return {}
			selected=row
		if selected.get("def","")!="sealed_casing" or selected.get("scanned")!=false:return {}
		for key:String in ["pile","wf2_custody","amber_ticket"]:
			if selected.has(key):return {}
		for key:String in ["reserved","hidden_in_pile"]:
			var value:Variant=selected.get(key,false)
			if not value is bool or value:return {}
		var quantity:Variant=selected.get("quantity",1)
		if not quantity is int or quantity!=1:return {}
		for key:String in ["bay","x","y","w","h"]:
			if not selected.get(key) is int:return {}
		if selected.bay!=page or selected.w!=1 or selected.h!=1:return {}
		var grid:Dictionary=view.get("grid",{})
		if selected.x<0 or selected.y<0 or selected.x>=int(grid.get("w",0)) or selected.y>=int(grid.get("h",0)):return {}
		if not selected.get("scanned") is bool or not selected.get("rotated") is bool:return {}
		return {"uid":uid,"bay":page,"x":selected.x,"y":selected.y,"rotated":selected.rotated}
	return {}

static func separator_ready(view:Dictionary)->bool:
	var industry:Dictionary=view.get("exp",{}).get("industry",{})
	if industry.get("day")!=view.get("day"):return false
	var matches:=0
	for station:Dictionary in industry.get("stations",[]):
		if station.get("id","")!="separator":continue
		if not station.get("installed") is bool or station.installed!=true:return false
		matches+=1
	return matches==1

func mount(host:Control,basis:Dictionary,en:bool,font:Font)->void:
	_host=host
	_basis=basis.duplicate(true)
	name="OwnedIndustryCasingScanSlip"
	size=host.size
	mouse_filter=MOUSE_FILTER_STOP
	mouse_force_pass_scroll_events=false
	var card:=Panel.new()
	card.position=PAPER.position
	card.size=PAPER.size
	card.mouse_filter=MOUSE_FILTER_IGNORE
	var skin:=StyleBoxFlat.new()
	skin.bg_color=Color("#192b30")
	skin.border_color=Color("#e5c890")
	skin.set_border_width_all(2)
	card.add_theme_stylebox_override("panel",skin)
	add_child(card)
	var label:=Label.new()
	label.position=Vector2(12,12)
	label.size=Vector2(290,39)
	label.text="Fired Casing inspection" if en else "封釉罐 · 付费鉴定"
	label.add_theme_font_override("font",font)
	label.add_theme_font_size_override("font_size",18)
	label.mouse_filter=MOUSE_FILTER_IGNORE
	card.add_child(label)
	var detail:=Label.new()
	detail.position=Vector2(12,55)
	detail.size=Vector2(290,45)
	detail.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	detail.text="Your original stays in its stock slot." if en else "原件留在当前仓格；确认前不扣款。"
	if int(_basis.cash)<int(_basis.fee):
		detail.text="Not enough cash. Nothing paid." if en else "现款不足，未扣款。"
	detail.add_theme_font_override("font",font)
	detail.add_theme_font_size_override("font_size",13)
	detail.mouse_filter=MOUSE_FILTER_IGNORE
	card.add_child(detail)
	_cancel_button=_make_button(card,"CasingScanCancel","Cancel" if en else "取消",Rect2(12,107,93,40),font)
	var caption:=("Scan · %d C" if en else "确认鉴定 · %d C")%int(_basis.fee)
	_pay_button=_make_button(card,"CasingScanPay",caption,Rect2(116,107,186,40),font)
	_pay_button.disabled=int(_basis.cash)<int(_basis.fee)
	_original_window=get_window().get_instance_id()
	get_window().focus_exited.connect(_retire.bind(false))
	_cancel_button.grab_focus()

func _make_button(card:Control,id:String,caption:String,box:Rect2,font:Font)->Button:
	var b:=Button.new()
	b.name=id
	b.position=box.position
	b.size=box.size
	b.text=caption
	b.accessibility_name=caption
	b.focus_mode=FOCUS_ALL
	b.mouse_filter=MOUSE_FILTER_STOP
	b.mouse_force_pass_scroll_events=false
	b.add_theme_font_override("font",font)
	b.add_theme_font_size_override("font_size",15)
	card.add_child(b)
	b.gui_input.connect(_pointer_edge.bind(b))
	return b

func _has_owner()->bool:
	if _retired or not is_inside_tree() or not is_visible_in_tree() or not is_instance_valid(_host) or not _host.is_inside_tree() or get_parent()!=_host:return false
	if not is_instance_valid(_host.shop) or _host.shop.physical!=_host or not is_instance_valid(_host.shop.screen) or _host.get_parent()!=_host.shop.screen:return false
	return not _basis.is_empty() and get_window().has_focus() and _host.shop.core.state.get("rev") == _basis.rev

func _valid()->bool:
	return _has_owner() and _host._owned_casing_scan_scope(str(_basis.title.uid))==_basis

func _process(delta:float)->void:
	if not _has_owner():
		_retire()
		return
	_scope_check_elapsed+=delta
	if _scope_check_elapsed<0.125:return
	_scope_check_elapsed=0.0
	if not _valid():_retire()

func _casing_same_visual_owner()->bool:
	if not is_inside_tree() or not is_instance_valid(_host) or not _host.is_inside_tree() or _host.is_queued_for_deletion() or get_parent()!=_host:return false
	if _basis.is_empty() or not is_instance_valid(_host.shop) or not is_instance_valid(_host.shop.screen) or _host.shop.physical!=_host or _host.shop._witness_mounted:return false
	return _host.is_visible_in_tree() and _host.get_parent()==_host.shop.screen and _host.get_instance_id()==_basis.counter and _host.shop.get_instance_id()==_basis.shop and _host.shop.screen.get_instance_id()==_basis.screen and get_window().get_instance_id()==_original_window and _host.get_window()==get_window() and not _host.shop.menu_visible and _host.shop.detail_mode.is_empty() and not _host.identity_readonly and not _host.witness_readonly

func _retire(allow_focus_restore:=true)->void:
	if _retired:return
	var restore:=false
	if allow_focus_restore and _casing_same_visual_owner() and get_window().has_focus():
		var before:Control=get_viewport().gui_get_focus_owner()
		restore=is_instance_valid(before) and (before==self or is_ancestor_of(before))
	_retired=true
	_armed.clear()
	_dispatch.clear()
	hide()
	if restore and _casing_same_visual_owner() and get_window().has_focus() and _host.focus_mode!=FOCUS_NONE:
		var after:Control=get_viewport().gui_get_focus_owner()
		if not is_instance_valid(after) or after==self or is_ancestor_of(after):
			_host.grab_focus()
	queue_free()

func _casing_left_native_target(target:int,serial:int,at:Vector2)->Variant:
	if target==0 or not _valid() or _armed.get("method","")!="pointer" or _armed.get("serial",0)!=serial:return null
	var b:Button=null
	if target==_pay_button.get_instance_id():b=_pay_button
	elif target==_cancel_button.get_instance_id():b=_cancel_button
	if not is_instance_valid(b) or b.disabled or not b.is_visible_in_tree() or _armed.get("button",0)!=target:return null
	if get_viewport().gui_get_hovered_control()!=b or get_viewport().gui_get_focus_owner()!=b:return null
	var local:Vector2=b.get_global_transform_with_canvas().affine_inverse()*at
	if not Rect2(Vector2.ZERO,b.size).has_point(local):return null
	return local

func _casing_left_disarm(serial:int)->void:
	if _armed.get("method","")=="pointer" and _armed.get("serial",0)==serial:_armed.clear()

func _pointer_edge(e:InputEvent,b:Button)->void:
	if not e is InputEventMouseButton or e.button_index!=MOUSE_BUTTON_LEFT:return
	b.accept_event()
	if e.pressed:
		# Tombstone first, even if an old visible child is about to retire.
		# Only a current enabled native button can arm a payable action.
		var serial:int=0
		if _casing_same_visual_owner():serial=_host.shop._casing_left_begin(_host,self,b,e)
		if not _valid():
			_retire()
			return
		if serial<=0 or not _armed.is_empty():return
		if b.is_visible_in_tree() and not b.disabled and Rect2(Vector2.ZERO,b.size).has_point(e.position):
			b.grab_focus()
			_armed={"button":b.get_instance_id(),"device":e.device,"serial":serial,"method":"pointer","basis":_basis.duplicate(true)}
		return
	if _armed.get("method","")!="pointer" or _armed.get("device")!=e.device:return
	var before:Dictionary=_armed.duplicate(true)
	_armed.clear()
	if not Rect2(Vector2.ZERO,b.size).has_point(e.position) or not _valid():return
	if _host.shop._casing_left_take(_host,self,b,int(before.serial),e):_choose(b,before,"pointer")

func _gui_input(e:InputEvent)->void:
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.pressed and _casing_same_visual_owner():
		_host.shop._casing_left_begin(_host,self,null,e)
	accept_event()

func route_key(e:InputEventKey,edge_key:int)->void:
	# PhysicalCounter claims these edges before any ordinary shortcut sees them.
	# Invalid same-rev local scope always retires; a host capture consumes its
	# corresponding release even if this pane is already retired or replaced.
	if not _valid():
		_retire()
		return
	if e.echo:return
	var before:Dictionary={}
	if not e.pressed:
		if _armed.get("edge_key",0)!=edge_key:return
		before=_armed.duplicate(true)
		_armed.clear()
	# Physical match alone cannot complete a changed logical key binding.
	if e.keycode==KEY_TAB and e.pressed:
		_armed.clear()
		if _pay_button.has_focus() or _pay_button.disabled:_cancel_button.grab_focus()
		else:_pay_button.grab_focus()
		return
	if e.keycode not in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE,KEY_ESCAPE]:return
	var b:Button=_cancel_button if e.keycode==KEY_ESCAPE or _cancel_button.has_focus() else _pay_button
	var method:String="key:%d"%int(e.keycode)
	if e.pressed:
		if not _armed.is_empty() or b.disabled or (e.keycode!=KEY_ESCAPE and not b.has_focus()):return
		_armed={"button":b.get_instance_id(),"method":method,"edge_key":edge_key,"basis":_basis.duplicate(true)}
		return
	if before.get("method","")==method:_choose(b,before,method)

func _choose(b:Button,before:Dictionary,method:String)->void:
	if not _valid() or b.disabled or not b.is_visible_in_tree():return
	if before.get("button",0)!=b.get_instance_id() or before.get("method","")!=method or before.get("basis",{})!=_basis:return
	if b==_cancel_button:
		_retire()
		return
	if b!=_pay_button or not b.has_focus() or get_viewport().gui_get_focus_owner()!=b or int(_basis.cash)<int(_basis.fee):return
	# Only this matched native down/up can arm this owner's synchronous dispatch.
	_dispatch=_basis.duplicate(true)
	_host.shop._run("scan",{"uid":str(_basis.title.uid)},{},null,self)
	if not _retired:_retire()

func take_dispatch(uid:String)->Dictionary:
	var before:Dictionary=_dispatch.duplicate(true)
	_dispatch.clear()
	if before.is_empty() or not _valid() or before!=_basis or str(before.title.uid)!=uid:return {}
	if not _pay_button.has_focus() or _pay_button.disabled or int(before.cash)<int(before.fee):return {}
	_retire()
	return before
