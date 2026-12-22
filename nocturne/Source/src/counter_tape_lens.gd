extends Control
## A left-hand lamp and a folding imprint card; no world overlay or item custody.
signal requested(kind:String,verdict:String)
const Folio=preload("res://src/folio_dock.gd")
const TapeShell=preload("res://src/commission_tape_shell.gd")
const BOX:=Rect2(35,217,259,132)
const GLASS:=Rect2(6,6,120,91)
const CARD:=Rect2(132,6,121,91)
const BOOK:=Rect2(138,56,109,32)
const BACK:=Rect2(201,101,52,27)
const SIGN:=Rect2(145,101,51,27)
const SEA:=Color("#a5e2cf")
const GAUGE:=Color("#80a4a1")
const DARK:=Color("#0c1a24")
const FRAME:=Color("#6d6751")
const PAPER:=Color("#e7d7ad")
const INK:=Color("#24333b")
const GOLD:=Color("#ffc978")
const ALERT:=Color("#ffaf92")
const GRADES:=["prime","worn","copy"]
var face:Font
var booked:=false
var complete:=false
var english:=false
var price:=0
var selected:=-1
var angle:=0.0
var viewed:=1
var current_pointer:=Vector2.ZERO
var start:=Vector2.ZERO
var start_pose:=Vector2.ZERO
var grip:=false
var optic:SubViewport
var pivot:Node3D
var observe_guard:=Callable()
var pressed:=""
var reply:=""
var reply_bad:=false

func attach(look:Dictionary,guard:Callable,has_book:bool,book_price:int,signed:bool,font_:Font,en:bool)->bool:
	var shape:=TapeShell.create(look)
	if not is_instance_valid(shape):return false
	name="CounterTapeLens"
	position=BOX.position
	size=BOX.size
	mouse_filter=MOUSE_FILTER_STOP
	focus_mode=FOCUS_ALL
	clip_contents=true
	booked=has_book
	price=book_price
	complete=signed
	face=font_
	english=en
	observe_guard=guard
	_mount_optic(shape)
	queue_redraw()
	grab_focus()
	return true

# Read-only local world. The ordinary book/grade/sign stays on the old paper
# controls and cannot be triggered by this viewport or its visual projection.
func _mount_optic(shape:Node3D)->void:
	optic=SubViewport.new()
	optic.name="OrdinaryOriginalTapeViewport"
	optic.own_world_3d=true
	optic.gui_disable_input=true
	optic.size=Vector2i(GLASS.size)*2
	optic.transparent_bg=true
	optic.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	add_child(optic)
	var studio:=Node3D.new()
	optic.add_child(studio)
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
	camera.size=1.34
	camera.near=.05
	camera.far=8.0
	camera.position=Vector3(0,0,3.1)
	camera.current=true
	studio.add_child(camera)
	pivot=Node3D.new()
	pivot.name="OrdinaryOriginalTapePivot"
	studio.add_child(pivot)
	pivot.add_child(shape)
	pivot.rotation=Vector3(-.08,.12,0)

func active_optic()->bool:
	return is_instance_valid(pivot) and observe_guard.is_valid() and bool(observe_guard.call())

func rebind_optic(guard:Callable)->void:
	observe_guard=guard
	pressed=""
	grip=false
	start=Vector2.ZERO
	start_pose=Vector2.ZERO

func retire_optic()->void:
	rebind_optic(Callable())
	viewed=1
	selected=-1
	angle=0.0
	if is_instance_valid(pivot):pivot.rotation=Vector3.ZERO
	if is_instance_valid(optic):optic.render_target_update_mode=SubViewport.UPDATE_DISABLED
	set_process_input(false)

func update_book(has_book:bool,signed:bool)->void:
	booked=has_book
	complete=signed
	queue_redraw()

func feedback(message:String,bad:=false)->void:
	reply=message
	reply_bad=bad
	queue_redraw()

func cancel_pointer()->void:
	pressed=""
	grip=false
	if not complete:selected=-1
	queue_redraw()

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT:cancel_pointer()

func _text(t:String,r:Rect2,px:int,c:Color,center:=true)->void:
	draw_string(face,Vector2(r.position.x,r.position.y+(r.size.y+px)*.5-2),t,HORIZONTAL_ALIGNMENT_CENTER if center else HORIZONTAL_ALIGNMENT_LEFT,r.size.x,px,c)

func _grade_cell(k:int)->Rect2:
	return Rect2(6+float(k)*46,101,43,27)

func _chip(r:Rect2,caption:String,on:=true,active:=false)->void:
	draw_rect(r,Color("#61443c") if active else Color("#213c40") if on else Color("#1a292e"))
	draw_rect(r,GOLD if active else FRAME, false,1)
	_text(caption,r,12,PAPER if on else GAUGE)

func _draw()->void:
	if face==null or not is_instance_valid(pivot):return
	draw_rect(Rect2(Vector2.ZERO,size),Color("#21343b"))
	draw_rect(Rect2(Vector2.ZERO,size),FRAME,false,1)
	draw_rect(GLASS,DARK)
	draw_rect(GLASS,FRAME,false,1)
	for y in [23,44,65]:draw_line(Vector2(11,y),Vector2(121,y),Color("#1c3945"))
	var c:=_facing()
	if active_optic():draw_texture_rect(optic.get_texture(),GLASS,false)
	_text(("正面" if c>.6 else "背面" if c<-.6 else "侧缘") if not english else ("FRONT" if c>.6 else "BACK" if c<-.6 else "EDGE"),Rect2(9,8,51,15),11,SEA,false)
	_text("拖动翻面或倾斜" if not english else "Drag to turn or tilt",Rect2(6,82,120,14),11,SEA)
	if booked:
		draw_rect(CARD,PAPER)
		_text("工印配对图" if not english else "IMPRINT GUIDE",Rect2(137,9,111,15),12,INK)
		for k in 3:
			var xx:=148+float(k)*40
			Folio._glyph(self,Vector2(xx,36),5,k,INK)
			Folio._glyph(self,Vector2(xx+19,36),5,3+int(Folio.PAIRS[k]),INK)
			draw_line(Vector2(xx+7,36),Vector2(xx+12,36),INK,1)
		_text("错配＝仿件" if not english else "Mismatch = copy",Rect2(135,44,116,14),11,INK)
		Folio._ribs(self,Vector2(148,66),.62,3,INK)
		Folio._ribs(self,Vector2(148,84),.62,2,INK)
		_text("完整：原封" if not english else "Intact: sealed",Rect2(161,57,88,17),10,INK,false)
		_text("断痕：磨损" if not english else "Split: worn",Rect2(161,75,88,17),10,INK,false)
	else:
		draw_rect(CARD,Color("#1a2529"))
		_text("手册未取得" if not english else "Guide not owned",Rect2(136,12,112,18),12,SEA)
		_text("仍可看两面" if not english else "View both faces",Rect2(136,31,112,17),11,PAPER)
		_chip(BOOK,("购册 %d C" if not english else "Guide %d C")%price,price>0)
	if booked and not complete:
		for k in 3:_chip(_grade_cell(k),["原封","磨损","仿件"][k] if not english else ["Seal","Wear","Copy"][k],true,k==selected)
		_chip(SIGN,"盖签" if not english else "Sign",viewed==3 and selected>=0)
	elif complete:
		_text("原件已签" if not english else "Signed",Rect2(6,102,189,26),12,SEA)
	else:
		_text("仅观察 · 不可签" if not english else "View only",Rect2(6,102,189,26),12,SEA)
	_chip(BACK,"放回" if not english else "Return")
	if not reply.is_empty():
		var plaque:=Rect2(132,6,121,91)
		# A transient two-line note does not move the specimen, returns or footer.
		draw_rect(Rect2(133,8,119,35),Color("#0c1a24") if not booked else Color("#24333b"))
		var rows:=reply.split("\n",true,1)
		_text(rows[0],Rect2(plaque.position+Vector2(3,3),Vector2(115,16)),11,ALERT if reply_bad else PAPER)
		if rows.size()>1:_text(rows[1],Rect2(plaque.position+Vector2(3,19),Vector2(115,16)),10,PAPER)

func _facing()->float:
	return cos(pivot.rotation.y)*cos(pivot.rotation.x)

func _pose(yaw:float,pitch:float)->void:
	angle=yaw
	pivot.rotation=Vector3(clampf(pitch,-.53,.53),yaw,0)
	var facing:=_facing()
	if facing>.80:viewed|=1
	if facing<-.80:viewed|=2
	reply=""
	queue_redraw()

func rotate_key(key:Key)->void:
	if not active_optic() or grip:return
	match key:
		KEY_LEFT:_pose(pivot.rotation.y-PI/4,pivot.rotation.x)
		KEY_RIGHT:_pose(pivot.rotation.y+PI/4,pivot.rotation.x)
		KEY_UP:_pose(pivot.rotation.y,pivot.rotation.x+.14)
		KEY_DOWN:_pose(pivot.rotation.y,pivot.rotation.x-.14)

# Start only inside the existing glass. Capture later motion and late release
# before they reach the warehouse, bell, lever, card or ordinary shop controls.
func _input(e:InputEvent)->void:
	if not grip or not e is InputEventMouse:return
	get_viewport().set_input_as_handled()
	if not active_optic():
		cancel_pointer()
		return
	if e is InputEventMouseMotion:
		var local:Vector2=get_global_transform_with_canvas().affine_inverse()*e.position
		current_pointer=local
		var delta:Vector2=local-start
		_pose(start_pose.x+clampf(delta.x/56.0,-1.0,1.0)*PI,start_pose.y-delta.y/90.0)
	elif e is InputEventMouseButton:
		if e.button_index==MOUSE_BUTTON_LEFT and not e.pressed:
			grip=false
			pressed=""
		elif e.button_index==MOUSE_BUTTON_RIGHT and e.pressed:
			grip=false
			requested.emit("return","")

func _couple(p:Vector2)->String:
	if BACK.has_point(p):return "return"
	if not booked and price>0 and BOOK.has_point(p):return "book"
	if not booked or complete:return ""
	if SIGN.has_point(p):return "sign"
	for k in 3:
		if _grade_cell(k).has_point(p):return str(k)
	return ""

func _gui_input(e:InputEvent)->void:
	if e is InputEventMouseMotion:
		current_pointer=e.position
		accept_event()
		return
	if e is InputEventMouseButton:
		accept_event()
		if not active_optic():return
		if e.button_index==MOUSE_BUTTON_RIGHT and e.pressed:
			requested.emit("return","")
			return
		if e.button_index!=MOUSE_BUTTON_LEFT:return
		if e.pressed:
			reply=""
			pressed=_couple(e.position)
			grip=GLASS.has_point(e.position)
			if grip:
				start=e.position
				start_pose=Vector2(pivot.rotation.y,pivot.rotation.x)
			grab_focus()
		else:
			var key:=pressed
			pressed=""
			grip=false
			if key=="" or key!=_couple(e.position):return
			if key=="book" or key=="return":requested.emit(key,"")
			elif key=="sign":
				if viewed!=3:feedback("See both faces" if english else "请先翻看两面",true)
				elif selected<0:feedback("Choose a mark" if english else "请先选择验章",true)
				else:requested.emit(key,GRADES[selected])
			else:selected=int(key)
		queue_redraw()
		return
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode in [KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN]:
			rotate_key(e.keycode)
			accept_event()
		elif e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_SPACE]:accept_event()
