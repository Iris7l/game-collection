extends Control
## Local observation and paper only. The parent owns the real title and every action.
signal requested(kind:String,verdict:String)
const Folio=preload("res://src/folio_dock.gd")
const BOX:=Rect2(35,217,259,132)
const GLASS:=Rect2(6,6,120,91)
const GRIP:=Rect2(6,6,120,69)
const FLIP:=Rect2(9,76,114,20)
const CARD:=Rect2(132,6,121,91)
const BOOK:=Rect2(137,58,110,32)
const SIGN:=Rect2(145,101,51,27)
const BACK:=Rect2(201,101,52,27)
const INK:=Color("#101c25")
const PANEL:=Color("#253a42")
const TRIM:=Color("#81978f")
const PAPER:=Color("#eadabd")
const AQUA:=Color("#9ce1d4")
const ALERT:=Color("#ffb18d")
const DARK_INK:=Color("#23343a")
const GOLD:=Color("#f3cc86")
var face:Font
var enabled_guard:=Callable()
var identified:=false
var booked:=false
var price:int=0
var en:=false
var kind_index:int=-1
var marks:Array=[]
var angle:=0.0
var seen_position:=Vector2.ZERO
var start_angle:=0.0
var dragging:=false
var press_name:=""
var selected:int=-1
var viewed:int=0
var note:=""
var note_bad:=false

func attach(look:Dictionary,guard:Callable,got_book:bool,book_price:int,signed:bool,font_:Font,english:bool)->bool:
	var sku:String=str(look.get("def",""))
	var source:Array=look.get("marks",[])
	if sku=="memory_tape" or sku not in Folio.BASIC or source.size()!=3:return false
	if not source[0] is int or not source[1] is int or not source[2] is int:return false
	if int(source[0]) not in [0,1,2] or int(source[1]) not in [0,1,2] or int(source[2]) not in [2,3]:return false
	kind_index=Folio.BASIC.find(sku)
	# The existing illustration helper expects a fourth purely decorative value.
	# Use a constant neutral texture chip; all three evidentiary marks are this title's.
	marks=[source[0],source[1],source[2],2]
	face=font_
	booked=got_book
	identified=signed
	price=book_price
	en=english
	enabled_guard=guard
	name="CounterBasicFolio"
	position=BOX.position
	size=BOX.size
	mouse_filter=MOUSE_FILTER_STOP
	focus_mode=FOCUS_ALL
	clip_contents=true
	queue_redraw()
	grab_focus()
	return true

func active_optic()->bool:
	return not marks.is_empty() and enabled_guard.is_valid() and bool(enabled_guard.call())

func rebind_optic(guard:Callable)->void:
	enabled_guard=guard
	press_name=""
	dragging=false

func retire_optic()->void:
	rebind_optic(Callable())
	marks.clear()
	viewed=0
	selected=-1
	set_process_input(false)

func update_book(got_book:bool,signed:bool)->void:
	booked=got_book
	identified=signed
	queue_redraw()

func feedback(message:String,bad:=false)->void:
	note=message
	note_bad=bad
	queue_redraw()

func _face(relative:float)->void:
	angle=wrapf(relative,-PI,PI)
	note=""
	queue_redraw()

func _turn_over()->void:
	_face(0.0 if cos(angle)<0.0 else PI)

func rotate_key(key:Key)->void:
	if not active_optic() or dragging:return
	match key:
		KEY_SPACE:_turn_over()
		KEY_LEFT:_face(angle-PI/4.0)
		KEY_RIGHT:_face(angle+PI/4.0)
		KEY_UP,KEY_DOWN:_turn_over()

func _words(t:String,r:Rect2,px:int,col:Color)->void:
	draw_string(face,Vector2(r.position.x,r.get_center().y+px*.33),t,HORIZONTAL_ALIGNMENT_CENTER,r.size.x,px,col)

func _chip(r:Rect2,t:String,enabled:=true,picked:=false)->void:
	draw_rect(r,Color("#625240") if picked else (PANEL if enabled else INK))
	draw_rect(r,GOLD if picked else TRIM,false,1)
	_words(t,r,12,PAPER if enabled else TRIM)

func _grade(k:int)->Rect2:
	return Rect2(6+k*46,101,43,27)

func _draw_peek()->void:
	draw_rect(GLASS,INK)
	draw_rect(GLASS,TRIM,false,1)
	if not active_optic():return
	var cos_facing:=cos(angle)
	var width:=absf(cos_facing)
	var reverse:=cos_facing<0.0
	var scale_factor:=.34
	# Exact Folio body for the real SKU, not a texture dragged from a catalog.
	draw_set_transform(Vector2(48,47),0.0,Vector2(scale_factor*(.22+.78*width),scale_factor))
	Folio._body(self,kind_index,marks if width>.58 else [],reverse,angle,true)
	draw_set_transform(Vector2.ZERO)
	if cos_facing>.80:viewed|=1
	if cos_facing<-.80:viewed|=2
	# Magnify the SAME public impressions on the face already exposed.
	if width>.80:
		draw_rect(Rect2(81,31,42,38),Color("#263d43"))
		draw_line(Vector2(74,50),Vector2(81,50),TRIM)
		Folio._glyph(self,Vector2(102,44 if not reverse else 49),8,int(marks[0]) if not reverse else 3+int(marks[1]),AQUA)
		if not reverse:Folio._ribs(self,Vector2(103,59),.55,int(marks[2]),GOLD)
	var side_label:=("侧缘" if width<.62 else ("背面" if reverse else "正面")) if not en else ("EDGE" if width<.62 else ("BACK" if reverse else "FRONT"))
	_words(side_label,Rect2(7,6,52,17),11,AQUA)
	_words(("%s / %s"%["正" if viewed&1 else "·","背" if viewed&2 else "·"]) if not en else ("%s / %s"%["F" if viewed&1 else "·","B" if viewed&2 else "·"]),Rect2(67,6,57,17),11,PAPER)
	_chip(FLIP,"翻面" if not en else "Turn over")

func _draw()->void:
	if face==null or marks.is_empty():return
	draw_rect(Rect2(Vector2.ZERO,size),PANEL)
	draw_rect(Rect2(Vector2.ZERO,size),TRIM,false,1)
	_draw_peek()
	if booked:
		draw_rect(CARD,PAPER)
		_words("工印配对图" if not en else "Imprint guide",Rect2(134,8,117,15),12,DARK_INK)
		for k in 3:
			var xx:=146.0+float(k)*40.0
			Folio._glyph(self,Vector2(xx,35),5,k,DARK_INK)
			Folio._glyph(self,Vector2(xx+19,35),5,3+int(Folio.PAIRS[k]),DARK_INK)
			draw_line(Vector2(xx+7,35),Vector2(xx+12,35),DARK_INK)
		_words("错配：仿件" if not en else "Mismatch: copy",Rect2(133,45,117,14),11,DARK_INK)
		Folio._ribs(self,Vector2(145,69),.56,3,DARK_INK)
		Folio._ribs(self,Vector2(145,84),.56,2,DARK_INK)
		_words("完整：原封" if not en else "Intact: sealed",Rect2(158,62,89,14),11,DARK_INK)
		_words("断痕：磨损" if not en else "Split: worn",Rect2(158,77,89,14),11,DARK_INK)
	else:
		draw_rect(CARD,INK)
		_words("未购图册 · 可翻看" if not en else "View free · no guide",Rect2(132,17,121,31),12,AQUA)
		_chip(BOOK,("图册 %d C" if not en else "Guide %d C")%price,price>0)
	if booked and not identified:
		for k in 3:_chip(_grade(k),Folio.LABELS[k] if not en else ["Seal","Wear","Copy"][k],true,selected==k)
		_chip(SIGN,"盖签" if not en else "Sign",viewed==3 and selected>=0)
	else:
		_words(("原件已签" if not en else "Signed") if identified else ("仅观察 · 不可签" if not en else "View only"),Rect2(6,101,189,27),12,AQUA)
	_chip(BACK,"放回" if not en else "Return")
	if not note.is_empty():
		var two:=note.split("\n",true,1)
		draw_rect(Rect2(132,6,121,37),INK)
		_words(two[0],Rect2(134,6,116,18),11,ALERT if note_bad else PAPER)
		if two.size()>1:_words(two[1],Rect2(134,24,116,15),10,PAPER)

func _key(at:Vector2)->String:
	if BACK.has_point(at):return "return"
	if FLIP.has_point(at):return "flip"
	if not booked and price>0 and BOOK.has_point(at):return "book"
	if not booked or identified:return ""
	if SIGN.has_point(at):return "sign"
	for k in 3:
		if _grade(k).has_point(at):return str(k)
	return ""

func _release(at:Vector2)->void:
	var hit:=press_name
	press_name=""
	dragging=false
	if hit.is_empty() or hit!=_key(at):return
	match hit:
		"return","book":requested.emit(hit,"")
		"flip":_turn_over()
		"sign":
			if viewed!=3:feedback("请先翻看两面" if not en else "See both faces",true)
			elif selected<0:feedback("请选择验章" if not en else "Choose a mark",true)
			else:requested.emit(hit,str(Folio.GRADES[selected]))
		_:selected=int(hit)
	queue_redraw()

func _input(event:InputEvent)->void:
	if not event is InputEventMouse or (not dragging and press_name.is_empty()):return
	if event is InputEventMouseMotion:
		if not dragging:return
		get_viewport().set_input_as_handled()
		if active_optic():
			var at:Vector2=get_global_transform_with_canvas().affine_inverse()*event.position
			_face(start_angle+clampf((at.x-seen_position.x)/48.0,-1.0,1.0)*PI)
		return
	if not event is InputEventMouseButton:return
	if event.button_index==MOUSE_BUTTON_LEFT and not event.pressed:
		get_viewport().set_input_as_handled()
		if active_optic():_release(get_global_transform_with_canvas().affine_inverse()*event.position)
		else:
			dragging=false
			press_name=""

func _gui_input(event:InputEvent)->void:
	if not event is InputEventMouse:return
	accept_event()
	if not event is InputEventMouseButton or not event.pressed or not active_optic():return
	if event.button_index==MOUSE_BUTTON_RIGHT:
		requested.emit("return","")
		return
	if event.button_index!=MOUSE_BUTTON_LEFT:return
	note=""
	press_name=_key(event.position)
	dragging=press_name.is_empty() and GRIP.has_point(event.position)
	if dragging:
		seen_position=event.position
		start_angle=angle
	grab_focus()
	queue_redraw()
