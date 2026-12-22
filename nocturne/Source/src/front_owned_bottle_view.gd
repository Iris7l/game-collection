extends Control
## A small left-hand specimen area, not a second visitor/trade overlay.
signal requested(kind:String,grade:String,nonce:int)
const Folio=preload("res://src/folio_dock.gd")
const AREA:=Rect2(28,367,254,145)
const LIGHT:=Color("#e2debc")
const SEA:=Color("#95e4d0")
const PAPER:=Color("#efcf8c")
const PANEL:=Color("#182b30")
var _item:Dictionary={}
var _surface_font:Font
var _en:=false
var _back:=false
var _nonce:=0

func present(specimen:Dictionary,faces:int,back:bool,nonce:int,face:Font,english:bool)->void:
	for child in get_children():
		remove_child(child)
		child.queue_free()
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	_surface_font=face if face!=null else ThemeDB.fallback_font
	_en=english
	_back=back
	_nonce=nonce
	_item=specimen.duplicate(true)
	if not specimen.is_empty():
		_button("FrontOwnedBottleReturn",_word("放回","Return"),Rect2(180,3,66,22),"return")
		_button("FrontOwnedBottleFlip",_word("背面 · 翻到正面","Back · turn") if _back else _word("正面 · 翻到背面","Front · turn"),Rect2(92,29,154,24),"flip")
		if not specimen.book:
			_button("FrontOwnedBottleBuyGuide",_word("购册 %d C","Buy guide %d C")%int(specimen.book_price),Rect2(92,80,154,25),"book")
		elif not specimen.signed:
			for n in range(3):
				_button(["FrontOwnedBottlePrime","FrontOwnedBottleWorn","FrontOwnedBottleCopy"][n],
					(["Prime","Worn","Copy"] if _en else ["签原封","签磨损","签仿件"])[n],
					Rect2(92+n*52,112,50,26),"judge",["prime","worn","copy"][n],faces!=3)
	queue_redraw()

func _word(zh:String,en:String)->String:
	return en if _en else zh

func _button(node:String,caption:String,rect:Rect2,kind:String,grade:String="",off:bool=false)->void:
	var button:=Button.new()
	button.name=node
	button.position=rect.position
	button.size=rect.size
	button.text=caption
	button.clip_text=true
	button.disabled=off
	button.tooltip_text=caption
	button.add_theme_font_override("font",_surface_font)
	button.add_theme_font_size_override("font_size",12)
	button.pressed.connect(_request.bind(kind,grade,_nonce))
	add_child(button)

func _request(kind:String,grade:String,nonce:int)->void:
	requested.emit(kind,grade,nonce)

func _t(at:Vector2,value:String,color:Color,px:int=13)->void:
	draw_string(_surface_font,at,value,HORIZONTAL_ALIGNMENT_LEFT,-1,px,color)

func _draw()->void:
	if _surface_font==null:return
	var bounds:=Rect2(Vector2.ZERO,AREA.size)
	draw_rect(bounds,PANEL)
	draw_rect(bounds.grow(-1),Color("#9d8055"),false)
	_t(Vector2(9,18),_word("自有冷凝瓶 · 鉴物","Your condensate bottle"),PAPER,14)
	if _item.is_empty():
		_t(Vector2(13,63),_word("把自己的冷凝瓶拖到这里。","Drag in your own condensate bottle."),SEA)
		_t(Vector2(13,96),_word("只观察，不改变预约或仓位。","Looking changes no stock or booking."),LIGHT,12)
		return
	var marks:Array=_item.relief.duplicate()
	# The old bottle painter uses a fourth decorative offset. It is a constant here,
	# never another private property of the specimen.
	marks.append(1)
	draw_set_transform(Vector2(44,87),0,Vector2.ONE*0.52)
	Folio._body(self,0,marks,_back,0.0,true)
	draw_set_transform(Vector2.ZERO)
	if not _item.book:
		_t(Vector2(92,70),_word("可看两面；习图后才能盖签。","View both sides. Then sign."),LIGHT,11)
		return
	for j in range(3):
		var x:=108.0+float(j)*50.0
		Folio._glyph(self,Vector2(x,67),5.8,j,LIGHT)
		draw_line(Vector2(x+7,67),Vector2(x+12,67),PAPER,1.0)
		Folio._glyph(self,Vector2(x+20,67),5.8,3+int(Folio.PAIRS[j]),SEA)
	_t(Vector2(92,89),_word("不配为仿 · 配对再看封纹","Pair fails: copy. Then check ribs."),LIGHT,11)
	Folio._ribs(self,Vector2(99,100),0.46,3,SEA)
	_t(Vector2(110,105),_word("原封","Prime"),LIGHT,11)
	Folio._ribs(self,Vector2(173,100),0.46,2,PAPER)
	_t(Vector2(184,105),_word("磨损","Worn"),LIGHT,11)
	if _item.signed:_t(Vector2(92,132),_word("已盖签 · 仅查阅","Already signed · read only"),PAPER,12)
