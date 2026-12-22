extends Control
## NOCTURNE: the playable after-hours panel. All gameplay deltas belong to Core.
## Host passes public lifecycle view and handles commands. Physical walking is visual;
## a location hotspot does not consume time, award goods, or change cash until Core confirms.
signal command_requested(action:String,args:Dictionary)
signal close_requested()

const Grid=preload("res://src/inventory_grid.gd")
const PALE:=Color("#e8eddf")
const MINT:=Color("#8de1be")
const GOLD:=Color("#ffd18c")
const SUB:=Color("#9ab3b6")
const NIGHT:=Color("#12212c")
const DARK:=Color("#0b1924")
const TEAL:=Color("#193843")
const EDGE:=Color("#40606a")
const ALARM:=Color("#ff9c8b")
const PATH_VIS:={
	"salvage_yard":"salvage", "salvage":"salvage",
	"commissary":"commissary", "workshop":"workshop",
	"exchange_post":"exchange", "exchange":"exchange"
}
const DESCRIPTIONS:={
	"salvage_yard":"循着吊车的检修灯走。坏轨和积水会拖慢脚步。",
	"commissary":"厨房还有没拆封的干粮。",
	"workshop":"旧工位夜里还亮着。零件、校验和返修分在不同的台面。",
	"exchange_post":"旧货站刚清过仓，看看有没有漏下的货。"
}

class WalkField extends Control:
	signal pin_selected(id:String)
	signal examine_requested(id:String)
	signal step()
	signal arrived(id:String)
	signal cargo_grabbed(uid:String,viewport_point:Vector2)
	const WHITE:=Color("#dce9db")
	const MARK:=Color("#a4dbbf")
	const YELLOW:=Color("#ffcf87")
	const RED:=Color("#fc9c8b")
	const MUTED:=Color("#9eabb7")
	const SHEET:="res://assets/characters/nightwalker.png"
	const TRACKS:=[Vector2(.198,.643),Vector2(.496,.600),Vector2(.786,.623)]
	const MAPS:=[Vector2(.198,.397),Vector2(.456,.281),Vector2(.714,.453),Vector2(.748,.666)]
	var writing: Font
	var board: Texture2D
	var player: Texture2D
	var pins: Array=[]
	var active:=false
	var art_key:=""
	var chosen:=""
	var near:=""
	var mode_title:=""
	var _x:=.083
	var _target:=.083
	var _walk_t:=0.0
	var _dir:=1
	var _foot_key:=0
	var _moving:=false
	var _nearby_delay:=0.0
	var reduce_motion:=false
	var _mouse_on:=false
	var available_items:Array=[]
	var atlas:Texture2D
	var atlas_ids:Dictionary={}
	var held_uid:=""
	func show_loose(rows:Array,image:Texture2D,indices:Dictionary)->void:
		available_items=rows.filter(func(r:Dictionary):return r.get("status","")=="found")
		atlas=image
		atlas_ids=indices
		queue_redraw()
	func item_rect(uid:String)->Rect2:
		if not active:return Rect2()
		for row:Dictionary in available_items:
			if row.get("offer_uid","")!=uid:continue
			for n in range(pins.size()):
				if pins[n].get("id","")!=row.get("site",""):continue
				var pin:=_mark(n)
				var x:=clampf(pin.x+size.x*.071,27.0,size.x-29.0)
				var y:=maxf(pin.y+14.0,size.y*.718)
				return Rect2(x-24,y,48,42)
		return Rect2()
	func _goods()->void:
		for row:Dictionary in available_items:
			var uid:=str(row.get("offer_uid",""))
			var r:=item_rect(uid)
			if not r.has_area():continue
			var c:=r.get_center().x
			var y:=r.position.y
			var border:=Color("#eecd97") if held_uid!=uid else Color("#eecd9766")
			draw_colored_polygon(PackedVector2Array([Vector2(c-22,y+32),Vector2(c+17,y+32),Vector2(c+24,y+39),Vector2(c-16,y+39)]),Color("#13202fde"))
			draw_line(Vector2(c-18,y+39),Vector2(c+23,y+39),border,1.4)
			var frame:=Rect2(c-18,y+1,36,31)
			draw_rect(frame,Color("#20323de5"))
			draw_rect(frame,border,false,1)
			var def:=str(row.get("def_id",""))
			if atlas and atlas_ids.has(def):
				var idx:=int(atlas_ids[def])
				draw_texture_rect_region(atlas,Rect2(c-14,y-1,28,28),Rect2((idx%8)*32,floori(idx/8.0)*32,32,32),Color(1,1,1,.32 if held_uid==uid else 1.0))
			else:draw_rect(Rect2(c-7,y+9,14,9),border,false,2)
			draw_rect(Rect2(c-15,y+27,30,11),Color("#091621db"))
			draw_string(writing,Vector2(c-14,y+36),"%d×%d"%[int(row.w),int(row.h)],HORIZONTAL_ALIGNMENT_CENTER,28,10,border)


	func _ready() -> void:
		focus_mode=Control.FOCUS_ALL
		mouse_filter=Control.MOUSE_FILTER_STOP
		clip_contents=true
		texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
		player=_load_pixel(SHEET)
		mouse_entered.connect(func():_mouse_on=true)
		mouse_exited.connect(func():_mouse_on=false)
		set_process(false)

	func _load_pixel(path:String) -> Texture2D:
		if ResourceLoader.exists(path): return load(path)
		return null

	func set_field(in_route:bool,visual:String,locations:Array,selection:String,title:String,font_f:Font) -> void:
		var art_changed:=(art_key!=visual or active!=in_route)
		pins=locations.duplicate(true)
		active=in_route
		writing=font_f
		if writing==null: writing=ThemeDB.fallback_font
		mode_title=title
		if art_changed:
			art_key=visual
			board=_load_pixel("res://assets/environments/night_"+art_key+".png")
			_x=.084
			_target=_x
			_walk_t=0
			_dir=1
			_moving=false
			near=""
		if selection!=chosen: chosen=selection
		if not active: near=""
		queue_redraw()

	func _draw() -> void:
		var bounds:=Rect2(Vector2.ZERO,size)
		draw_rect(bounds,Color("#132430"))
		if board: draw_texture_rect(board,bounds,false)
		var bottom:=Rect2(0,size.y-32,size.x,32)
		draw_rect(bottom,Color("#07121dc7"))
		var top:=Rect2(0,0,size.x,31)
		draw_rect(top,Color("#0a1623db"))
		draw_line(Vector2(0,31),Vector2(size.x,31),Color("#456978"))
		draw_line(Vector2(0,size.y-32),Vector2(size.x,size.y-32),Color("#456978"))
		draw_rect(bounds.grow(-.5),Color("#416273"),false,1)
		if not writing: return
		draw_string(writing,Vector2(11,21),mode_title,HORIZONTAL_ALIGNMENT_LEFT,-1,14,WHITE)
		var help:="路线节点 · 左右键切换 / 点击选择" if not active else "点击地点或用左右键行走 · 到达后 Enter 查看"
		if active and near!="":
			var b:=_pin(near)
			help="已到达 "+str(b.get("name",near))+" · "+("已查看" if bool(b.get("visited",false)) else "Enter 或点击「搜索此处」")
		draw_string(writing,Vector2(11,size.y-11),help,HORIZONTAL_ALIGNMENT_LEFT,-1,13,WHITE)
		if not active:
			var origin:=Vector2(size.x*.10,size.y*.74)
			draw_line(origin+Vector2(-9,0),origin+Vector2(9,0),YELLOW)
			draw_line(origin+Vector2(0,-9),origin+Vector2(0,9),YELLOW)
			draw_string(writing,origin+Vector2(-12,22),"B-17",HORIZONTAL_ALIGNMENT_LEFT,-1,11,YELLOW)
			for i in range(pins.size()):
				var co:=_mark(i)
				var bend:=Vector2(origin.x+(co.x-origin.x)*.4,origin.y+(co.y-origin.y)*.66)
				var item:Dictionary=pins[i]
				var pathcolor:=Color("#ffc786cf") if item.get("id","")==chosen else Color("#72d2b882")
				draw_line(origin,bend,pathcolor,1.6)
				draw_line(bend,co,pathcolor,1.6)
		for i in range(pins.size()):
			var port: Dictionary=pins[i]
			_draw_pin(_mark(i),i,port)
		if active and player:
			var sc:=clampf(size.y/181.0,1.2,2.6)
			var xp:=roundf(_x*size.x)
			var yp:=roundf(size.y*.831)
			var frame:=1+int(_walk_t*8)%4 if _moving and not reduce_motion else (5 if _nearby_delay>0 else 0)
			draw_texture_rect_region(player,Rect2(xp-11*sc,yp-27*sc,22*sc,28*sc),Rect2(frame*22,0 if _dir>0 else 28,22,28))
			if _moving:
				var dest:=Vector2(roundf(_target*size.x),yp+4)
				draw_line(dest+Vector2(-6,-4),dest,dest_color(),1.5)
				draw_line(dest,dest+Vector2(6,-4),dest_color(),1.5)
		if active:_goods()
		if has_focus(): draw_rect(bounds.grow(-2),YELLOW,false,1)

	func dest_color() -> Color: return Color("#ffc98cb3")

	func _draw_pin(at:Vector2,i:int,row:Dictionary) -> void:
		var key:=str(row.get("id",""))
		var available:bool=row.get("available",true)==true
		var done:=bool(row.get("visited",false))
		var selected:=(key==chosen)
		var accent:=YELLOW if selected else (MUTED if done else MARK)
		if not available: accent=RED
		var radius:=11.0 if selected else 9.0
		if active:
			draw_line(at+Vector2(0,radius+1),Vector2(at.x,minf(at.y+34,size.y*.75)),Color("#d1a780bb") if selected else Color("#91c9ae71"),1.2)
		draw_circle(at,radius+2,Color("#06131dc9"))
		draw_circle(at,radius,accent,false,1.25)
		var s:="×" if not available else ("✓" if done else str(i+1))
		draw_string(writing,at+Vector2(-8,5),s,HORIZONTAL_ALIGNMENT_CENTER,16,13,accent)
		var label:=str(row.get("name",key))
		if label.length()>13: label=label.left(12)+"…"
		var w:=clampf(writing.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,13).x+13,40,154)
		var here:=Vector2(clampf(at.x-w*.5,5,size.x-w-5),maxf(33,at.y-radius-24))
		draw_rect(Rect2(here,Vector2(w,20)),Color("#101b28e7"))
		draw_string(writing,here+Vector2(1,14),label,HORIZONTAL_ALIGNMENT_CENTER,w-2,13,accent)

	func _mark(i:int) -> Vector2:
		var coordinates:Array=TRACKS if active else MAPS
		if i<coordinates.size(): return Vector2(coordinates[i])*size
		return Vector2(.17+fposmod(i*.193,.70),.66 if i%2 else .44)*size

	func _pin(id:String) -> Dictionary:
		for row in pins:
			if str(row.get("id",""))==id: return row
		return {}

	func visit(id:String) -> void:
		for i in range(pins.size()):
			if str(pins[i].get("id",""))!=id: continue
			chosen=id
			pin_selected.emit(id)
			if active:
				_target=clampf(_mark(i).x/maxf(size.x,1.0),.07,.93)
				_dir=1 if _target>=_x else -1
				_moving=true
				_walk_t=0
				_foot_key=0
				near=""
				set_process(true)
				if reduce_motion: _land()
			queue_redraw()
			break

	func _process(delta:float) -> void:
		var work:=_moving
		if _moving:
			_walk_t+=delta
			var k:=int(_walk_t*3.7)
			if k!=_foot_key:
				_foot_key=k
				step.emit()
			_x=move_toward(_x,_target,delta*.74)
			if absf(_x-_target)<.001: _land()
		if _nearby_delay>0.0:
			_nearby_delay=maxf(0.0,_nearby_delay-delta)
			work=true
		if work: queue_redraw()
		if not _moving and _nearby_delay<=0: set_process(false)

	func _land() -> void:
		_x=_target
		_moving=false
		near=chosen
		_nearby_delay=.58
		arrived.emit(near)
		queue_redraw()

	func _gui_input(event:InputEvent) -> void:
		if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:
			for row:Dictionary in available_items:
				var id:=str(row.get("offer_uid",""))
				if item_rect(id).has_point(event.position):
					grab_focus()
					cargo_grabbed.emit(id,get_global_transform_with_canvas()*event.position)
					accept_event()
					return
			grab_focus()
			var best_id:=""
			var best:=INF
			for i in range(pins.size()):
				var pin:=_mark(i)
				var hit:float=event.position.distance_to(pin)
				var other:float=event.position.distance_to(pin-Vector2(0,24))
				var d:=minf(hit,other)
				if active and event.position.y>size.y*.57 and event.position.y<size.y*.84:
					d=minf(d,absf(event.position.x-pin.x)+13)
				if d<best:
					best=d; best_id=str(pins[i].get("id",""))
			if best<=42 and best_id!="":
				if active and not _moving and near==best_id and event.double_click:
					examine_requested.emit(near)
				else: visit(best_id)
			accept_event()
		elif event is InputEventKey and event.pressed and not event.echo:
			match event.keycode:
				KEY_LEFT,KEY_RIGHT:
					if pins.is_empty(): return
					var current:=-1
					for i in range(pins.size()):
						if str(pins[i].get("id",""))==chosen: current=i
					var idx:=posmod(current+(1 if event.keycode==KEY_RIGHT else -1),pins.size())
					visit(str(pins[idx].get("id","")))
				KEY_ENTER,KEY_KP_ENTER,KEY_SPACE:
					if active and near!="" and not _moving: examine_requested.emit(near)
					else: return
				_: return
			accept_event()

class CargoSlots extends Control:
	var grid_w:=3
	var grid_h:=2
	var packed:Array=[]
	var font_:Font
	var atlas:Texture2D
	var atlas_ids:Dictionary={}
	var hover_box:=Rect2i()
	var hover_ok:=false
	func inner()->Rect2:return Rect2(5,7,maxf(1,size.x-10),maxf(1,size.y-14))
	func step()->Vector2:return inner().size/Vector2(grid_w,grid_h)
	func cell(p:Vector2)->Vector2i:
		if not inner().has_point(p):return Vector2i(-1,-1)
		return Vector2i(((p-inner().position)/step()).floor())
	func center(x:int,y:int)->Vector2:return inner().position+(Vector2(x,y)+Vector2(.5,.5))*step()
	func _draw()->void:
		var print_area:=inner()
		var pitch:=step()
		draw_rect(Rect2(Vector2.ZERO,size),Color("#233945"))
		draw_colored_polygon(PackedVector2Array([Vector2.ZERO,Vector2(size.x,0),Vector2(print_area.end.x,print_area.position.y),print_area.position]),Color("#61767b"))
		draw_colored_polygon(PackedVector2Array([Vector2(0,size.y),Vector2(size.x,size.y),print_area.end,Vector2(print_area.position.x,print_area.end.y)]),Color("#4b6268"))
		draw_rect(print_area,Color("#101e2a"))
		for y in grid_h:
			for x in grid_w:draw_rect(Rect2(print_area.position+Vector2(x,y)*pitch,pitch-Vector2.ONE),Color("#537078"),false,1)
		for row:Dictionary in packed:
			var dst:=Rect2(print_area.position+Vector2(row.x,row.y)*pitch+Vector2.ONE,Vector2(row.w,row.h)*pitch-Vector2(2,2))
			if not print_area.encloses(dst):continue
			draw_rect(dst,Color("#31545a"))
			draw_rect(dst,Color("#90b6a6"),false,1)
			var key:=str(row.get("def_id",""))
			if atlas and atlas_ids.has(key):
				var j:=int(atlas_ids[key])
				var side:=clampf(minf(dst.size.y,dst.size.x)-7,1,24)
				draw_texture_rect_region(atlas,Rect2(dst.position+Vector2(3,2),Vector2.ONE*side),Rect2((j%8)*32,floori(j/8.0)*32,32,32))
			if font_ and dst.size.x>=52:
				draw_string(font_,dst.position+Vector2(25,minf(17,dst.size.y-1)),str(row.get("name",""))+" %d×%d"%[int(row.w),int(row.h)],HORIZONTAL_ALIGNMENT_LEFT,dst.size.x-27,11,Color("#efdfb9"))
		if hover_box.has_area():
			var h:=Rect2(print_area.position+Vector2(hover_box.position)*pitch,Vector2(hover_box.size)*pitch)
			var r:=print_area.intersection(h).grow(-1.0)
			var col:=Color("#a8edd0") if hover_ok else Color("#ff9c86")
			if r.has_area():
				draw_rect(r,Color(col,.28))
				draw_rect(r,col,false,1.8)
				if not hover_ok:
					draw_line(r.position+Vector2(4,3),r.end-Vector2(4,3),col,1.5,true)
					draw_line(Vector2(r.end.x-4,r.position.y+3),Vector2(r.position.x+4,r.end.y-3),col,1.5,true)

var state:Dictionary={}
var _field:WalkField
var cargo:CargoSlots
var _title:Label
var _stats:Label
var _location_title:Label
var _place_hint:Label
var _site_label:Label
var _status:Label
var _voice:AudioStreamPlayer
var _bed:AudioStreamPlayer
var _turn_meter:ProgressBar
var _bag:OptionButton
var _routes:HBoxContainer
var _manifest:VBoxContainer
var _manifest_scroll:ScrollContainer
var _primary:Button
var _return_btn:Button
var _font:Font
var _target_loc:=""
var _selected_site:=""
var _bag_id:=""
var _ready_flag:=false
var _audio_enabled:=true
var _reduce_motion:=false
var _armed:=false
var _last_state:Dictionary={}
var _audio_cache:Dictionary={}
var _sprite_sheet:Texture2D
var _sprite_index:Dictionary={}
var _outcome_text:=""
var held_offer:=""
var peg_at:=Vector2.ZERO
var drag_point:=Vector2.ZERO
var dragging_offer:=false
var floating:Control

func _ready() -> void:
	custom_minimum_size=Vector2(710,338)
	if ResourceLoader.exists("res://assets/ui/NocturneSC.otf"):
		_font=load("res://assets/ui/NocturneSC.otf")
	_setup()
	if ResourceLoader.exists("res://assets/items/items.png"):
		_sprite_sheet=load("res://assets/items/items.png")
	if FileAccess.file_exists("res://assets/items/index.json"):
		var index:Variant=JSON.parse_string(FileAccess.get_file_as_string("res://assets/items/index.json"))
		if index is Dictionary: _sprite_index=index
	_ready_flag=true
	present(state)
	visibility_changed.connect(_visibility)

func _font_label(control:Control,size_:int,color:Color) -> void:
	if _font: control.add_theme_font_override("font",_font)
	control.add_theme_font_size_override("font_size",size_)
	control.add_theme_color_override("font_color",color)

func _label(s:String,px:=13,color:=PALE,wrap:=false) -> Label:
	var l:=Label.new()
	l.text=s
	_font_label(l,px,color)
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.text_overrun_behavior=TextServer.OVERRUN_NO_TRIMMING if wrap else TextServer.OVERRUN_TRIM_ELLIPSIS
	l.clip_text=true
	l.autowrap_mode=TextServer.AUTOWRAP_OFF
	return l

func _box(fill:Color,border:Color,width:=1) -> StyleBoxFlat:
	var st:=StyleBoxFlat.new()
	st.bg_color=fill; st.border_color=border
	st.border_width_left=width; st.border_width_right=width
	st.border_width_top=width; st.border_width_bottom=width
	st.content_margin_left=6; st.content_margin_right=6
	return st

func _style_button(b:Button,accent:=false) -> void:
	b.clip_text=true
	b.custom_minimum_size=Vector2(31,28)
	_font_label(b,13,GOLD if accent else PALE)
	b.add_theme_color_override("font_disabled_color",SUB.darkened(.2))
	b.add_theme_stylebox_override("normal",_box(TEAL if accent else DARK,GOLD if accent else EDGE))
	b.add_theme_stylebox_override("hover",_box(TEAL,MINT))
	b.add_theme_stylebox_override("pressed",_box(TEAL.lightened(.14),GOLD))
	b.add_theme_stylebox_override("focus",_box(Color.TRANSPARENT,GOLD,2))
	b.add_theme_stylebox_override("disabled",_box(NIGHT.darkened(.18),EDGE.darkened(.42)))

func _button(t:String,callback:Callable,accent:=false) -> Button:
	var b:=Button.new()
	b.text=t; b.tooltip_text=t
	_style_button(b,accent)
	b.pressed.connect(callback)
	return b

func _setup() -> void:
	var background:=Panel.new()
	background.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(background)
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	background.add_theme_stylebox_override("panel",_box(NIGHT,EDGE))
	var full:=VBoxContainer.new()
	full.add_theme_constant_override("separation",6)
	add_child(full)
	full.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	full.offset_left=10; full.offset_right=-10; full.offset_top=7; full.offset_bottom=-7
	var header:=HBoxContainer.new()
	header.add_theme_constant_override("separation",6)
	full.add_child(header)
	_title=_label("梯潮港夜行",19,GOLD)
	_title.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	header.add_child(_title)
	_stats=_label("待出发",13,MINT)
	_stats.custom_minimum_size.x=180
	_stats.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	header.add_child(_stats)
	_turn_meter=ProgressBar.new()
	_turn_meter.custom_minimum_size.y=5
	_turn_meter.show_percentage=false
	_turn_meter.min_value=0
	_turn_meter.max_value=120
	_turn_meter.add_theme_stylebox_override("background",_box(DARK,EDGE))
	_turn_meter.add_theme_stylebox_override("fill",_box(MINT,MINT))
	full.add_child(_turn_meter)
	var body:=HBoxContainer.new()
	body.size_flags_vertical=Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation",8)
	full.add_child(body)
	var left:=VBoxContainer.new()
	left.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	left.add_theme_constant_override("separation",5)
	body.add_child(left)
	_field=WalkField.new()
	_field.name="RouteInEngine"
	_field.custom_minimum_size=Vector2(382,180)
	_field.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	_field.size_flags_vertical=Control.SIZE_EXPAND_FILL
	_field.pin_selected.connect(_entered_node)
	_field.arrived.connect(_at_site)
	_field.cargo_grabbed.connect(_take_pointer)
	_field.examine_requested.connect(func(id:String): _selected_site=id; _primary_clicked())
	_field.step.connect(func(): _sfx("step"))
	left.add_child(_field)
	_routes=HBoxContainer.new()
	_routes.custom_minimum_size.y=31
	_routes.add_theme_constant_override("separation",4)
	left.add_child(_routes)
	var sidebar:=PanelContainer.new()
	sidebar.custom_minimum_size.x=252
	sidebar.add_theme_stylebox_override("panel",_box(DARK,EDGE))
	body.add_child(sidebar)
	var column:=VBoxContainer.new()
	column.add_theme_constant_override("separation",4)
	sidebar.add_child(column)
	_location_title=_label("请选择一处目的地",16,GOLD)
	column.add_child(_location_title)
	_place_hint=_label("",12,SUB,true)
	_place_hint.custom_minimum_size.y=43
	column.add_child(_place_hint)
	_bag=OptionButton.new()
	_style_button(_bag)
	_bag.item_selected.connect(_bag_change)
	column.add_child(_bag)
	_site_label=_label("随身袋",13,MINT,true)
	_site_label.custom_minimum_size.y=24
	column.add_child(_site_label)
	cargo=CargoSlots.new()
	cargo.custom_minimum_size.y=37
	cargo.font_=_font
	cargo.mouse_filter=Control.MOUSE_FILTER_IGNORE
	column.add_child(cargo)
	_manifest_scroll=ScrollContainer.new()
	_manifest_scroll.custom_minimum_size.y=30
	_manifest_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	_manifest_scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL
	column.add_child(_manifest_scroll)
	_manifest=VBoxContainer.new()
	_manifest.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	_manifest.add_theme_constant_override("separation",3)
	_manifest_scroll.add_child(_manifest)
	var buttons:=HBoxContainer.new()
	buttons.add_theme_constant_override("separation",4)
	column.add_child(buttons)
	_primary=_button("出发",_primary_clicked,true)
	_primary.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	buttons.add_child(_primary)
	_return_btn=_button("关闭地图",_return_clicked)
	_return_btn.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	buttons.add_child(_return_btn)
	_status=_label("路标与地图可以反复查看，不消耗时间。",12,SUB)
	full.add_child(_status)
	_voice=AudioStreamPlayer.new()
	_voice.volume_db=-12.0
	add_child(_voice)
	_bed=AudioStreamPlayer.new()
	_bed.volume_db=-23.0
	_bed.finished.connect(_ence)
	add_child(_bed)
	floating=Control.new()
	floating.name="NightPackagePaint"
	floating.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(floating)
	floating.draw.connect(_held_paint)

func set_audio_enabled(on:bool) -> void:
	_audio_enabled=on
	if is_instance_valid(_voice) and not on:
		_voice.stop()
		_bed.stop()
	elif on and _ready_flag: _ence()

func set_reduced_motion(on:bool) -> void:
	_reduce_motion=on
	if is_instance_valid(_field): _field.reduce_motion=on

func _clip(val:Variant) -> String: return str(val) if val!=null else ""

func _arr(v:Variant) -> Array: return v if v is Array else []

func _dict(v:Variant) -> Dictionary: return v if v is Dictionary else {}

func _phase() -> String: return str(state.get("phase",""))

func _away() -> bool: return _phase()=="away" and str(_outing().get("stage","arrived"))=="arrived"

func _outing() -> Dictionary: return _dict(state.get("outing",{}))

func _locations() -> Array: return _arr(state.get("locations",[]))

func _location(id:String) -> Dictionary:
	for row in _locations():
		if row is Dictionary and str(row.get("id",""))==id: return row
	return {}

func _site(id:String) -> Dictionary:
	for row in _arr(_location(str(_outing().get("location",""))).get("sites",[])):
		if row is Dictionary and str(row.get("id",""))==id: return row
	return {}

func present(view:Dictionary) -> void:
	var input:Dictionary=view
	if input.has("lifecycle") and input.lifecycle is Dictionary: input=input.lifecycle
	elif input.has("life") and input.life is Dictionary: input=input.life
	state=input.duplicate(true)
	if not _ready_flag: return
	if not held_offer.is_empty():_clear_pointer()
	var old_out:Dictionary=_dict(_last_state.get("outing",{}))
	var new_out:=_outing()
	if _last_state.get("phase","")== "away" and not _away():
		_outcome_text="已返回。请根据日结账和库位清单核对带回物品。"
		_sfx("return")
	elif _away():
		if old_out.get("location","")!=new_out.get("location",""): _sfx("arrival")
		elif _arr(new_out.get("found",[])).size()>_arr(old_out.get("found",[])).size():
			_outcome_text="把想带走的东西拖进背包。"
			_sfx("find")
		elif int(new_out.get("used_cells",0))>int(old_out.get("used_cells",0)):
			_outcome_text="已装入随身包；回店后才结转入库。"
			_sfx("pack")
	_last_state=state.duplicate(true)
	_armed=false
	if _away(): _target_loc=str(new_out.get("location",""))
	elif not _location(_target_loc).is_empty():
		pass
	else:
		_target_loc=""
		for row in _locations():
			if row is Dictionary and bool(row.get("available",false)):
				_target_loc=str(row.get("id","")); break
		if _target_loc.is_empty() and not _locations().is_empty() and _locations()[0] is Dictionary:
			_target_loc=str(_locations()[0].get("id",""))
	_render_panel()
	_ence()

func report_result(ok:bool,message:String) -> void:
	_armed=false
	if not message.strip_edges().is_empty(): _outcome_text=message
	if is_instance_valid(_status):
		_status.text=_outcome_text
		_status.tooltip_text=_outcome_text
		_status.add_theme_color_override("font_color",MINT if ok else ALARM)
	if not ok: _sfx("warn")

func _render_panel() -> void:
	var active:=_away()
	var outing:=_outing()
	var loc:=_location(_target_loc)
	var name_:String=str(loc.get("name","夜班路线图"))
	var sites: Array=_arr(loc.get("sites",[]))
	var art_key: String=str(PATH_VIS.get(str(loc.get("visual","")),PATH_VIS.get(_target_loc,"salvage"))) if active else "map"
	var t: int=int(outing.get("minutes_left",state.get("minutes",0)))
	var cap:=int(outing.get("capacity",0))
	var used:=int(outing.get("used_cells",0))
	if _field.art_key!=art_key or _field.active!=active: _selected_site=""
	_field.reduce_motion=_reduce_motion
	_field.set_field(active,art_key,sites if active else _locations(),_selected_site if active else _target_loc,(name_) if active else "今晚去哪儿？",_font)
	_title.text=(name_) if active else "梯潮港夜行"
	_stats.text=("还有 %d 分钟　已用 %d 格，共 %d 格"%[t,used,cap]) if active else ("夜行余 %d 分"%t if _phase()=="closed_prep" else "暂无可安排的行程")
	_stats.tooltip_text="路上要留出回程时间。"
	_turn_meter.max_value=float(maxi(1,int(outing.get("time_limit",state.get("night_minutes",11)))))
	_turn_meter.value=clampi(t,0,int(_turn_meter.max_value)) if active or _phase()=="closed_prep" else 0
	_turn_meter.tooltip_text="点击亮起的位置搜索，记得留出回程时间。"
	_location_title.text=name_
	_location_title.tooltip_text=_location_title.text
	var desc:=str(DESCRIPTIONS.get(_target_loc,"地点可用才可以出发。"))
	if loc.has("description"): desc=str(loc.description)
	if not active and loc.get("available",false)!=true:
		desc=str(loc.get("disabled_reason","当前不能出发。"))
	_place_hint.text=_sidebar_copy(desc); _place_hint.tooltip_text=desc
	_render_route_buttons(active,sites)
	_render_bags(active)
	_render_cargo(active,outing)
	_render_found(active,_arr(outing.get("found",[])))
	_field.show_loose(_arr(outing.get("found",[])) if active else [],_sprite_sheet,_sprite_index)
	_sync_buttons()
	_status.text=_outcome_text if not _outcome_text.is_empty() else ("选择地点并查看路标，不会自动带走任何物品。" if active else "路线节点可以预览；确认出发才会消耗时段。")
	_status.tooltip_text=_status.text

func _clear(n:Node) -> void:
	for c in n.get_children(): n.remove_child(c); c.queue_free()

func _render_route_buttons(active:bool,sites:Array) -> void:
	_clear(_routes)
	var values:=sites if active else _locations()
	for row in values:
		if not row is Dictionary: continue
		var id:=str(row.get("id",""))
		if id.is_empty(): continue
		var lab:=str(row.get("name",id))
		if active and bool(row.get("visited",false)): lab="✓ "+lab
		if not active and row.get("available",false)!=true: lab="× "+lab
		var b:=_button(lab,_field.visit.bind(id),(id==_selected_site if active else id==_target_loc))
		b.tooltip_text=lab+(" · "+str(row.get("time",0))+" 分" if active else " · 单程 "+str(row.get("travel_time",0))+" 分")
		b.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		_routes.add_child(b)

func _render_bags(active:bool) -> void:
	_bag.hide() if active else _bag.show()
	_bag.clear()
	if active: return
	var options: Array=_arr(state.get("pack_options",[]))
	if options.is_empty(): options=[{"uid":"","name":"随身袋","w":3,"h":2}]
	for row in options:
		if not row is Dictionary: continue
		var title:=str(row.get("name","随身袋"))
		var bag_id:=str(row.get("uid",""))
		title+="  %d 格"%(int(row.w)*int(row.h))
		_bag.add_item(title)
		var idx:=_bag.item_count-1
		_bag.set_item_metadata(idx,bag_id)
		if bag_id==_bag_id: _bag.select(idx)
	if _bag.item_count>0: _bag_id=str(_bag.get_item_metadata(_bag.selected))

func _render_cargo(active:bool,outing:Dictionary) -> void:
	var shape:=_dict(outing.get("grid",{}))
	var bag:=_dict(outing.get("pack",{}))
	var available_options:=_arr(state.get("pack_options",[]))
	cargo.custom_minimum_size.y=68 if active else 37
	cargo.atlas=_sprite_sheet
	cargo.atlas_ids=_sprite_index
	if active:
		var cap:=int(outing.get("capacity",6))
		var used:=int(outing.get("used_cells",0))
		for row in available_options:
			if row is Dictionary and str(row.get("uid",""))==str(outing.get("backpack_uid","")): bag=row
		cargo.grid_w=clampi(int(shape.get("w",outing.get("w",bag.get("w",3)))),1,12)
		cargo.grid_h=clampi(int(shape.get("h",outing.get("h",bag.get("h",ceili(cap/float(cargo.grid_w)))))),1,10)
		cargo.packed=_arr(outing.get("packed",[]))
		_site_label.text="还剩 %d 格"%(cap-used)
		_site_label.tooltip_text=_site_label.text
	else:
		bag={"name":"随身袋","w":3,"h":2}
		for row in available_options:
			if row is Dictionary and str(row.get("uid",""))==_bag_id: bag=row
		cargo.grid_w=clampi(int(bag.get("w",3)),1,12); cargo.grid_h=clampi(int(bag.get("h",2)),1,10)
		cargo.packed=[]
		var loc:=_location(_target_loc)
		_site_label.text="单程 %d 分  ·  %s"%[int(loc.get("travel_time",0))+(1 if _bag_id=="canvas" else 0),_risk(loc.get("potential_risk","–"))]
	cargo.queue_redraw()

func _render_found(active:bool,found:Array) -> void:
	_clear(_manifest)
	if not active:
		var leg:=_label("点击地图节点预览。\\n只有选「出发」后，行程才生效。".replace("\\n","\n"),12,SUB,true)
		leg.custom_minimum_size.y=41
		_manifest.add_child(leg)
		return
	if found.is_empty():
		var no_items:=_label("点亮着的地方找找看。",12,SUB,true)
		no_items.custom_minimum_size.y=23
		_manifest.add_child(no_items)
		return
	for row in found:
		if not row is Dictionary: continue
		var st:=str(row.get("status","found"))
		var lab:=str(row.get("name",row.get("def_id","拾获物")))
		var uid:=str(row.get("offer_uid",""))
		var h:=HBoxContainer.new()
		h.add_theme_constant_override("separation",2)
		_manifest.add_child(h)
		var size_:String="%d×%d"%[int(row.get("w",1)),int(row.get("h",1))]
		var title:=_label(lab+" "+size_,12,MINT if st=="packed" else PALE)
		title.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		title.custom_minimum_size.x=78
		title.tooltip_text=title.text
		var id:=str(row.get("def_id",""))
		if _sprite_sheet and _sprite_index.has(id):
			var frame:=int(_sprite_index[id])
			var region:=AtlasTexture.new()
			region.atlas=_sprite_sheet
			region.region=Rect2((frame%8)*32,floori(frame/8.0)*32,32,32)
			region.filter_clip=true
			var icon:=TextureRect.new()
			icon.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
			icon.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
			icon.custom_minimum_size=Vector2(21,21)
			icon.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			icon.mouse_filter=Control.MOUSE_FILTER_IGNORE
			icon.texture=region
			h.add_child(icon)
		h.add_child(title)
		if st=="left":
			var discard:=_label("已留置",12,SUB)
			h.add_child(discard)
			continue
		var take:=_button("卸下" if st=="packed" else "装包",_emit_offer.bind(uid,"life_unpack" if st=="packed" else "life_pack"),st!="packed")
		take.custom_minimum_size.x=43
		h.add_child(take)
		if st!="packed":
			var leave:=_button("放弃",_emit_offer.bind(uid,"life_leave"))
			leave.custom_minimum_size.x=43
			h.add_child(leave)

func _risk(x:Variant) -> String:
	var k:=str(x)
	if k in ["low","1"]: return "低风险"
	if k in ["medium","2"]: return "中风险"
	if k in ["high","3"]: return "高风险"
	if k in ["0","none"]: return "无额外风险"
	return "风险 "+k

func _bag_change(index:int) -> void:
	_bag_id=str(_bag.get_item_metadata(index)); _render_cargo(false,{})

func _entered_node(id:String) -> void:
	if _away():
		_selected_site=id
		_outcome_text="前往「%s」…"%str(_site(id).get("name",id))
		_status.text=_outcome_text
	else:
		_target_loc=id
		_render_panel()
		_sfx("click")
	_sync_buttons()

func _at_site(id:String) -> void:
	_selected_site=id
	_outcome_text="已抵达「%s」。"%str(_site(id).get("name",id))
	_status.text=_outcome_text; _status.tooltip_text=_outcome_text
	_sync_buttons()

	if not _primary.disabled:_primary_clicked()

func _sidebar_copy(s:String,max_lines:=2) -> String:
	var out:Array[String]=[]
	var current:=""
	var units:=0
	for j in range(s.length()):
		var c:=s[j]
		var span:=1 if s.unicode_at(j)<127 else 2
		if c=="\n" or units+span>36:
			out.append(current)
			if out.size()>=max_lines:
				if not out.is_empty(): out[out.size()-1]=out.back().rstrip("。；，")+"…"
				return "\n".join(out)
			current=""
			units=0
			if c=="\n": continue
		current+=c
		units+=span
	if not current.is_empty(): out.append(current)
	return "\n".join(out)

func _sync_buttons() -> void:
	var active:=_away()
	var site:=_site(_selected_site)
	var loc:=_location(_target_loc)
	var at:=active and not site.is_empty() and _field.near==_selected_site and not _field._moving
	if active:
		var travel_time:=maxi(0,int(_outing().get("return_time",loc.get("travel_time",0))))
		var time:=maxi(0,int(site.get("time",0)))
		var risk:=_risk(site.get("risk",loc.get("potential_risk","–")))
		_primary.text=("此处已查看" if bool(site.get("visited",false)) else ("搜索此处 · %d 分"%time if at else "先靠近一处路标"))
		_primary.tooltip_text=str(site.get("name",""))+(" · "+risk+" · "+str(time)+" 分" if not site.is_empty() else "")
		if at and not site.is_empty():
			_place_hint.text=_sidebar_copy(str(DESCRIPTIONS.get(_target_loc,"")),1)+"\n"+str(site.get("name",""))+"  ·  "+risk
			_place_hint.tooltip_text=str(DESCRIPTIONS.get(_target_loc,""))+"\n"+_primary.tooltip_text
		var has_time:=int(_outing().get("minutes_left",0))>=time+travel_time
		var eligible:=bool(site.get("eligible",true))
		if at and not site.is_empty() and not bool(site.get("visited",false)):
			if not has_time: _primary.text="需留回程时间"
			elif not eligible: _primary.text="此处无可用物资"
		_primary.disabled=not at or bool(site.get("visited",false)) or not eligible or not has_time or _armed
		_return_btn.text="返店 · %d 分"%travel_time
		_return_btn.tooltip_text="返回店铺。包内物品由仓位验证入库。"
		_return_btn.disabled=_armed
	else:
		_primary.text="出发"
		_primary.tooltip_text="启程前确认目的地、背包、所需时段和风险。"
		_primary.disabled=(_phase()!="closed_prep" or not bool(loc.get("available",false)) or _armed)
		_return_btn.text="关闭地图"
		_return_btn.tooltip_text="回店。"
		_return_btn.disabled=_armed

func _primary_clicked() -> void:
	if _primary.disabled or _armed: return
	if _away():
		if _field.near!=_selected_site or _site(_selected_site).is_empty(): return
		_emit("life_search",{"site":_selected_site})
	else:
		var args:Dictionary={"location":_target_loc}
		if not _bag_id.is_empty(): args["bag_uid"]=_bag_id
		_emit("life_depart",args)

func _return_clicked() -> void:
	if _return_btn.disabled or _armed: return
	if _away(): _emit("life_return",{})
	else: close_requested.emit()

func _emit_offer(id:String,action:String) -> void:
	if not _away() or id.is_empty(): return
	_emit(action,{"offer_uid":id})

func _emit(action:String,args:Dictionary) -> void:
	if _armed: return
	_armed=true
	_sync_buttons()
	command_requested.emit(action,args)

func _find_offer(id:String)->Dictionary:
	if _away():
		for r:Dictionary in _arr(_outing().get("found",[])):
			if r.get("offer_uid","")==id and r.get("status","") in ["found","packed"]:return r
	return {}
# A WalkField GUI event starts in its local space. The signal normalizes it
# to viewport space, where the subsequent _input motion/release also arrive.
# Hover and hit-testing use that same event point, not an unrelated OS query.
func _drag_panel_point(viewport_point:Vector2)->Vector2:
	return get_global_transform_with_canvas().affine_inverse()*viewport_point

func _drag_cargo_cell(viewport_point:Vector2)->Vector2i:
	return cargo.cell(cargo.get_global_transform_with_canvas().affine_inverse()*viewport_point)

func _take_pointer(id:String,viewport_point:Vector2)->void:
	if not _armed and held_offer.is_empty() and not _find_offer(id).is_empty():
		held_offer=id
		drag_point=viewport_point
		peg_at=_drag_panel_point(drag_point)
func _clear_pointer()->void:
	held_offer=""
	dragging_offer=false
	peg_at=Vector2.ZERO
	drag_point=Vector2.ZERO
	_field.held_uid=""
	_field.queue_redraw()
	cargo.hover_box=Rect2i()
	cargo.queue_redraw()
	floating.queue_redraw()
func _shape(row:Dictionary)->Dictionary:
	return {"uid":str(row.offer_uid),"w":int(row.w),"h":int(row.h),"x":int(row.get("x",-1)),"y":int(row.get("y",-1))}
func _fits_offer(row:Dictionary,pos:Vector2i)->bool:
	var current:Array=[]
	for prior:Dictionary in cargo.packed:
		if prior.offer_uid!=row.offer_uid:current.append(_shape(prior))
	return Grid.fit(current,_shape(row),pos.x,pos.y,cargo.grid_w,cargo.grid_h)
func _vis_hover(row:Dictionary)->void:
	var at:=_drag_cargo_cell(drag_point)
	cargo.hover_box=Rect2i(at,Vector2i(int(row.w),int(row.h))) if at.x>=0 else Rect2i()
	cargo.hover_ok=at.x>=0 and _fits_offer(row,at)
	cargo.queue_redraw()
	floating.queue_redraw()
	var name_:=str(row.name)
	if at.x<0:_status.text="正拿着「%s」 · 对准袋格，或 Esc 放回。"%name_
	elif cargo.hover_ok:_status.text="「%s」 · 第%d列/%d排可以放下。"%[name_,at.x+1,at.y+1]
	else:_status.text="第%d列/%d排放不下 · 移到空格，或 Esc 放回。"%[at.x+1,at.y+1]
	_status.tooltip_text=_status.text
	_status.add_theme_color_override("font_color",MINT if at.x<0 or cargo.hover_ok else ALARM)
func _input(event:InputEvent)->void:
	if not is_visible_in_tree():return
	if held_offer.is_empty():
		if _away() and event is InputEventMouseButton and event.pressed and event.button_index==1:
			var point:=_drag_cargo_cell(event.position)
			for r in cargo.packed:
				if Rect2i(int(r.x),int(r.y),int(r.w),int(r.h)).has_point(point):
					_take_pointer(r.offer_uid,event.position)
					get_viewport().set_input_as_handled()
					return
		return
	var uid:=held_offer
	var row:=_find_offer(uid)
	if row.is_empty():_clear_pointer();return
	if (event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE) or (event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT):
		get_viewport().set_input_as_handled()
		_clear_pointer()
		report_result(true,"取消拿取 · 原物在原处。")
		return
	if event is InputEventMouseMotion:
		drag_point=event.position
		if not dragging_offer and peg_at.distance_to(_drag_panel_point(drag_point))>=7.0:
			dragging_offer=true
			_field.held_uid=uid
			_field.queue_redraw()
		if dragging_offer:_vis_hover(row)
		get_viewport().set_input_as_handled()
	elif event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and not event.pressed:
		get_viewport().set_input_as_handled()
		var was_held:=dragging_offer
		var at:=_drag_cargo_cell(event.position)
		_clear_pointer()
		if not was_held:return
		if at.x<0 and row.status=="packed" and Rect2(Vector2.ZERO,_field.size).has_point(_field.get_global_transform_with_canvas().affine_inverse()*event.position):
			_emit("life_unpack",{"offer_uid":uid})
			return
		if at.x<0:report_result(true,"未落进袋格 · 原物在原处。");return
		if not _fits_offer(row,at):report_result(false,"格位被占或越边 · 原物在原处。");return
		_emit("life_pack",{"offer_uid":uid,"x":at.x,"y":at.y})
func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and not held_offer.is_empty():
		_clear_pointer()
		report_result(true,"窗口失焦 · 原物在原处。")

func _held_paint()->void:
	if not dragging_offer:return
	var row:=_find_offer(held_offer)
	if row.is_empty():return
	var p:=_drag_panel_point(drag_point)+Vector2(-19,-33)
	p.x=clampf(p.x,0,size.x-57)
	p.y=maxf(0,p.y)
	var r:=Rect2(p,Vector2(56,28))
	floating.draw_rect(r.grow(1),Color("#171f2aef"))
	floating.draw_rect(r,Color("#304655"))
	floating.draw_rect(r,GOLD,false,1)
	var k:=str(row.def_id)
	if _sprite_sheet and _sprite_index.has(k):
		var idx:=int(_sprite_index[k])
		floating.draw_texture_rect_region(_sprite_sheet,Rect2(p+Vector2(2,1),Vector2.ONE*25),Rect2((idx%8)*32,floori(idx/8.0)*32,32,32))
	if _font:floating.draw_string(_font,p+Vector2(27,18),"%d×%d"%[int(row.w),int(row.h)],HORIZONTAL_ALIGNMENT_LEFT,27,12,GOLD)
func _stream(id:String) -> AudioStream:
	if _audio_cache.has(id): return _audio_cache[id]
	var path:="res://assets/audio/night_"+id+".wav"
	var sound:AudioStream
	if ResourceLoader.exists(path): sound=load(path)
	elif id=="warn" and ResourceLoader.exists("res://assets/audio/warn.wav"): sound=load("res://assets/audio/warn.wav")
	elif id=="click" and ResourceLoader.exists("res://assets/audio/click.wav"): sound=load("res://assets/audio/click.wav")
	_audio_cache[id]=sound
	return sound

func _sfx(id:String) -> void:
	if not _audio_enabled or not is_instance_valid(_voice) or not is_visible_in_tree(): return
	var stream:=_stream(id)
	if stream:
		_voice.stream=stream
		_voice.play()

func _ence() -> void:
	if not is_instance_valid(_bed) or not is_visible_in_tree() or not _audio_enabled:
		if is_instance_valid(_bed): _bed.stop()
		return
	if _bed.playing: return
	var stream:=_stream("ambient")
	if stream: _bed.stream=stream; _bed.play()

func _visibility() -> void: _ence()

func play_focus() -> void:
	if is_instance_valid(_field): _field.grab_focus()

func panel_debug() -> Dictionary:
	return {"phase":_phase(),"location":_target_loc,"active":_away(),"site":_selected_site,"near":_field.near,
		"art":_field.art_key,"pins":_field.pins.size(),"player_x":_field._x,"depart_or_search_disabled":_primary.disabled,
		"used":int(_outing().get("used_cells",0)),"capacity":int(_outing().get("capacity",0)),"awaiting":_armed}

