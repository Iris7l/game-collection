extends Control
## A single borrowed object in two local fixtures. Neither is a modal scene.
## This node holds grade/price edits only. PhysicalCounter validates title/visit
## and sends the existing service command; this node has no Core or save access.
signal returned
signal submitted(grade:String,estimate:int)
const Folio=preload("res://src/folio_dock.gd")
const TapeShell=preload("res://src/commission_tape_shell.gd")
const RELAY_SHELL_SOURCE:="res://src/relay_chip_shell.gd"
const MODELS:={"memory_tape":3,"relay_chip":7}
const LEFT:=Rect2(35,217,259,132)
const RIGHT:=Rect2(750,80,193,153)
const FACE_DRAG:=Rect2(5,22,130,83)
const SEA:=Color("#a5e2cf")
const PAPER:=Color("#e7d7ad")
const INK:=Color("#172630")
const GOLD:=Color("#ffc978")
const HOT:=Color("#ffb49c")

var lens:Control
var slip:Control
var price:LineEdit
var sign:Button
var grade_buttons:Array[Button]=[]
var face:Font
var marks:Array=[]
var model:int
var item_name:String
var catalog_base:int
var has_guide:bool
var english:bool
var angle:=0.0
var initial_angle:=0.0
var start:=0.0
var gripping:=false
var viewed:=1
var grade:=-1
var reply:=""
var warn:=false
var tape_view:SubViewport
var tape_pivot:Node3D
var tape_guard:=Callable()
var tape_grip:=Vector2.ZERO
var tape_rest:=Vector2.ZERO
var optical_sku:=""

func mount(sku:String,title:String,relief:Array,base:int,guide:bool,font_:Font,en:bool,optical_look:Dictionary={},guard:Callable=Callable())->void:
	name="CounterCommissionView"
	size=Vector2(960,540)
	mouse_filter=MOUSE_FILTER_IGNORE
	face=font_
	english=en
	model=int(MODELS[sku])
	item_name=title
	marks=relief.duplicate()
	catalog_base=base
	has_guide=guide
	lens=_panel("CommissionLens",LEFT)
	slip=_panel("CommissionSlip",RIGHT)
	lens.draw.connect(_paint_lens)
	lens.gui_input.connect(_lens_pointer)
	slip.draw.connect(_paint_slip)
	if guard.is_valid() and optical_look.get("mesh_id","")==sku:
		_mount_optic(sku,optical_look,guard)
		if uses_paid_optic():marks.clear() # no fourth render detail in the physical optic
	_button(lens,"CommissionReturn",Rect2(176,105,76,23),"Return" if english else "放回同柜",func():returned.emit())
	price=LineEdit.new()
	price.name="CommissionPrice"
	price.position=Vector2(76,29)
	price.size=Vector2(112,26)
	price.max_length=4
	price.placeholder_text="1–9999"
	price.virtual_keyboard_type=LineEdit.KEYBOARD_TYPE_NUMBER
	price.add_theme_font_override("font",face)
	price.add_theme_font_size_override("font_size",15)
	slip.add_child(price)
	price.text_changed.connect(func(value:String):
		var digits:=""
		for c in value:
			if c in "0123456789":digits+=c
		if digits!=value:
			price.text=digits
			price.caret_column=digits.length()
		_update()
	)
	for k in 3:
		var names:=["Sealed","Worn","Copy"] if english else ["原封","磨损","仿件"]
		var button:=_button(slip,"CommissionGrade%d"%k,Rect2(5+62*k,61,60,26),names[k],_grade.bind(k))
		button.toggle_mode=true
		grade_buttons.append(button)
	sign=_button(slip,"CommissionSubmit",Rect2(88,92,100,26),"Submit" if english else "递交估单",_submit)
	_update()

func uses_paid_optic()->bool:
	return is_instance_valid(tape_pivot)

func uses_tape_optic()->bool:
	return optical_sku=="memory_tape" and uses_paid_optic()

func uses_relay_optic()->bool:
	return optical_sku=="relay_chip" and uses_paid_optic()

func _mount_optic(sku:String,look:Dictionary,guard:Callable)->void:
	if sku not in ["memory_tape","relay_chip"]:return
	var original:Node3D
	if sku=="memory_tape":
		original=TapeShell.create(look)
	else:
		# Only the current authorized second commission original can load
		# this asset. Failure leaves the old paper and flat lens untouched.
		_clear_unmounted_optical_scope()
		if not guard.is_valid() or not bool(guard.call()):return
		var relay:Variant=ResourceLoader.load(RELAY_SHELL_SOURCE,"GDScript")
		if not relay is GDScript or not relay.can_instantiate():return
		var has_create:=false
		for method:Dictionary in relay.get_script_method_list():
			if method.get("name","")=="create" and (int(method.get("flags",0)) & METHOD_FLAG_STATIC)!=0:
				has_create=true
				break
		if not has_create:return
		original=relay.create(look) as Node3D
	if not is_instance_valid(original):return
	optical_sku=sku
	tape_guard=guard
	tape_view=SubViewport.new()
	tape_view.name="OriginalTapeViewport" if sku=="memory_tape" else "OriginalRelayViewport"
	tape_view.own_world_3d=true
	tape_view.gui_disable_input=true
	tape_view.size=Vector2i(FACE_DRAG.size)*2
	tape_view.transparent_bg=true
	tape_view.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	lens.add_child(tape_view)
	var studio:=Node3D.new()
	tape_view.add_child(studio)
	var env:=WorldEnvironment.new()
	env.environment=Environment.new()
	env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color=Color("#beced2")
	env.environment.ambient_light_energy=.77
	studio.add_child(env)
	var key:=DirectionalLight3D.new()
	key.rotation_degrees=Vector3(-28,-21,0)
	key.light_color=Color("#ffe5ba")
	key.light_energy=.90
	studio.add_child(key)
	var fill:=DirectionalLight3D.new()
	fill.rotation_degrees=Vector3(-27,152,0)
	fill.light_color=Color("#b6e3e3")
	fill.light_energy=.65
	studio.add_child(fill)
	var camera:=Camera3D.new()
	camera.projection=Camera3D.PROJECTION_ORTHOGONAL
	camera.size=1.19
	camera.near=.05
	camera.far=8.0
	camera.position=Vector3(0,0,3.1)
	camera.current=true
	studio.add_child(camera)
	tape_pivot=Node3D.new()
	tape_pivot.name="OriginalTapePivot" if sku=="memory_tape" else "OriginalRelayPivot"
	studio.add_child(tape_pivot)
	tape_pivot.add_child(original)
	tape_pivot.rotation=Vector3(-.08,.12,0)

# No world/viewport is constructed until the rented visual leaf exists.
# The desk's legitimate commission token is separate from this scope.
func _clear_unmounted_optical_scope()->void:
	if is_instance_valid(tape_pivot):return
	gripping=false
	tape_guard=Callable()
	tape_grip=Vector2.ZERO
	tape_rest=Vector2.ZERO
	optical_sku=""

func rebind_paid_optic(guard:Callable)->void:
	if not uses_paid_optic():return
	gripping=false
	tape_guard=guard
	tape_grip=Vector2.ZERO
	tape_rest=Vector2.ZERO

func retire_paid_optic()->void:
	if not uses_paid_optic():return
	gripping=false
	tape_guard=Callable()
	tape_grip=Vector2.ZERO
	tape_rest=Vector2.ZERO
	tape_pivot.rotation=Vector3.ZERO
	angle=0.0
	viewed=1
	tape_view.render_target_update_mode=SubViewport.UPDATE_DISABLED
	set_process_input(false)

func _tape_live()->bool:
	return tape_guard.is_valid() and bool(tape_guard.call())

func _panel(id:String,box:Rect2)->Control:
	var p:=Control.new()
	p.name=id
	p.position=box.position
	p.size=box.size
	p.mouse_filter=MOUSE_FILTER_STOP
	p.clip_contents=true
	add_child(p)
	return p

func _button(p:Control,id:String,box:Rect2,caption:String,action:Callable)->Button:
	var b:=Button.new()
	b.name=id
	b.text=caption
	b.position=box.position
	b.size=box.size
	b.focus_mode=FOCUS_NONE
	b.add_theme_font_override("font",face)
	b.add_theme_font_size_override("font_size",13)
	p.add_child(b)
	b.pressed.connect(action)
	return b

func _grade(index:int)->void:
	grade=index
	_update()

func _update()->void:
	if is_instance_valid(sign):
		sign.disabled=viewed!=3 or grade<0 or not price.text.is_valid_int() or int(price.text)<1
		for i in grade_buttons.size():grade_buttons[i].set_pressed_no_signal(i==grade)
	lens.queue_redraw()
	slip.queue_redraw()

func _submit()->void:
	if sign.disabled:return
	submitted.emit(str(Folio.GRADES[grade]),int(price.text))

func feedback(message:String,bad:=false)->void:
	reply=message
	warn=bad
	slip.queue_redraw()

func _label(p:Control,t:String,x:float,y:float,w:float,px:int,c:Color)->void:
	p.draw_string(face,Vector2(x,y),t,HORIZONTAL_ALIGNMENT_LEFT,w,px,c)

func _paint_lens()->void:
	lens.draw_rect(Rect2(Vector2.ZERO,lens.size),Color("#20363c"))
	lens.draw_rect(Rect2(Vector2.ZERO,lens.size),Color("#8b7c60"),false)
	lens.draw_rect(FACE_DRAG,Color("#10232e"))
	_label(lens,item_name,6,17,243,14,GOLD)
	var c:=cos(angle)
	if uses_paid_optic():
		c=cos(tape_pivot.rotation.y)*cos(tape_pivot.rotation.x)
		if _tape_live():
			lens.draw_texture_rect(tape_view.get_texture(),FACE_DRAG,false)
	else:
		lens.draw_set_transform(Vector2(70,66),0,Vector2(.68*maxf(.075,absf(c)),.60))
		Folio._body(lens,model,marks,c<0,angle,true)
		lens.draw_set_transform(Vector2.ZERO)
	var side:=("Front" if c>.60 else "Back" if c<-.60 else "Edge") if english else ("正面" if c>.60 else "背面" if c<-.60 else "侧沿")
	_label(lens,side,9,36,51,11,SEA)
	var hint:=("Drag to turn" if english else "按住物件翻看两面")
	if uses_paid_optic():hint="Drag to orbit" if english else "拖动翻转 · 上下可倾斜"
	_label(lens,hint,7,121,150,12,SEA)
	if has_guide:
		_label(lens,"Matching dies" if english else "工印配对图",144,36,108,12,PAPER)
		for k in 3:
			var pos:=Vector2(149+float(k)*35,52)
			Folio._glyph(lens,pos,4.1,k,PAPER)
			Folio._glyph(lens,pos+Vector2(17,0),4.1,3+int(Folio.PAIRS[k]),GOLD)
		_label(lens,"Mismatch: copy" if english else "工印不配：仿件",142,70,111,11,PAPER)
		_label(lens,"Intact / split" if english else "封纹：完整／断痕",142,88,111,11,PAPER)
	else:
		_label(lens,"Guide not owned" if english else "未取得参考册",142,49,111,11,PAPER)

func _paint_slip()->void:
	slip.draw_rect(Rect2(Vector2.ZERO,slip.size),Color("#273139"))
	slip.draw_rect(Rect2(Vector2.ZERO,slip.size),Color("#8b7c60"),false)
	_label(slip,"Appraisal · guest goods" if english else "委托估价 · 物归客人",5,17,183,13,GOLD)
	_label(slip,"Value / C" if english else "估价 · C",5,48,68,13,PAPER)
	var prior:="Value ≠ fee" if english else "估价非工钱"
	if has_guide and catalog_base>0:prior=("List: %d" if english else "目录 %d")%catalog_base
	_label(slip,prior,5,110,82,11,SEA)
	_label(slip,reply if not reply.is_empty() else ("No fee until accepted." if english else "估单获认可才结工钱"),5,139,182,12,HOT if warn else PAPER)

# Route an active grip before any counter or form GUI. The textured viewport
# has no GUI events; the existing small lens is the sole grip start region.
func _input(e:InputEvent)->void:
	if not uses_paid_optic() or not gripping or not e is InputEventMouse:return
	get_viewport().set_input_as_handled()
	if not _tape_live():
		gripping=false
		return
	if e is InputEventMouseMotion:
		var local:Vector2=lens.get_global_transform_with_canvas().affine_inverse()*e.position
		var d:Vector2=local-tape_grip
		var yaw:float=tape_rest.x+clampf(d.x/52.0,-1.0,1.0)*PI
		var pitch:float=clampf(tape_rest.y-d.y/90.0,-.53,.53)
		tape_pivot.rotation=Vector3(pitch,yaw,0)
		angle=yaw
		var side:float=cos(yaw)*cos(pitch)
		if side>.80:viewed|=1
		if side<-.80:viewed|=2
		_update()
	elif e is InputEventMouseButton:
		if e.button_index==MOUSE_BUTTON_LEFT and not e.pressed:gripping=false
		elif e.button_index==MOUSE_BUTTON_RIGHT and e.pressed:
			gripping=false
			returned.emit()

func _lens_pointer(e:InputEvent)->void:
	if uses_paid_optic():
		if e is InputEventMouseButton:
			if e.button_index==MOUSE_BUTTON_RIGHT and e.pressed and _tape_live():returned.emit()
			elif e.button_index==MOUSE_BUTTON_LEFT and e.pressed and FACE_DRAG.has_point(e.position) and _tape_live():
				tape_grip=e.position
				tape_rest=Vector2(tape_pivot.rotation.y,tape_pivot.rotation.x)
				gripping=true
		return
	if e is InputEventMouseMotion and gripping:
		angle=initial_angle+clampf((e.position.x-start)/52.0,-1.0,1.0)*PI
		if cos(angle)>.80:viewed|=1
		if cos(angle)<-.80:viewed|=2
		_update()
	elif e is InputEventMouseButton:
		if e.button_index==MOUSE_BUTTON_RIGHT and e.pressed:returned.emit()
		elif e.button_index==MOUSE_BUTTON_LEFT:
			gripping=e.pressed and FACE_DRAG.has_point(e.position)
			if gripping:
				start=e.position.x
				initial_angle=angle

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT:gripping=false
