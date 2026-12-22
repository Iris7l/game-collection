extends Control
signal picked(which:int)
signal supply(water:bool)
var residents:Array=[]
var food:=0
var water:=0
var clean:=100
var selected:=0
var t:=0.0
var sites:Array[Vector2]=[]
var ink:=Color("#1d1923")
var brass:=Color("#cb9152")
static var coats:Texture2D
func _ready()->void:
	if coats==null:
		var picture:=Image.new()
		var err:=picture.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/characters/mice12.bin"))
		if err!=OK:push_error("Mouse sprites unreadable");return
		picture.generate_mipmaps()
		coats=ImageTexture.create_from_image(picture)
	texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	mouse_filter=Control.MOUSE_FILTER_STOP
	mouse_default_cursor_shape=Control.CURSOR_POINTING_HAND
func _process(delta:float)->void:
	t+=delta
	_layout()
	queue_redraw()
func _layout()->void:
	sites.clear()
	for k in range(residents.size()):
		sites.append(Vector2(103+(k%3)*88+sin(t*.9+k*3)*8,119+int(k/3)*55+cos(t*1.3+k)*4))
func _gui_input(e:InputEvent)->void:
	_layout()
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.pressed:
		accept_event()
		if e.position.x<65:supply.emit(false)
		elif e.position.x>329:supply.emit(true)
		else:
			for k in range(sites.size()-1,-1,-1):
				if e.position.distance_to(sites[k])<32:
					picked.emit(k)
					break
func _oval(x:float,y:float,w:float,h:float,col:Color)->void:
	var pts:=PackedVector2Array()
	for j in range(18):pts.append(Vector2(x+w*cos(j*TAU/18),y+h*sin(j*TAU/18)))
	draw_colored_polygon(pts,col)
func _mouse(k:int,p:Vector2)->void:
	var rat:Dictionary=residents[k]
	var facing:=1 if k%2==0 else -1
	var scale0:=clampf(.38+float(rat.days)*.09,.48,1.08)
	var coat:=k%4
	var cell:=coats.get_size()/2.0
	var frame:=Rect2(Vector2(coat%2,coat/2)*cell,cell)
	_oval(p.x,p.y+13,28*scale0,5,Color("#22162280"))
	if selected==k or get_local_mouse_position().distance_to(p)<32:_oval(p.x,p.y+14,31*scale0,4,Color("#f6cd76"))
	draw_set_transform(p+Vector2(0,13),0,Vector2(facing*scale0,scale0))
	draw_texture_rect_region(coats,Rect2(-39,-59+sin(3*t+k),78,78),frame)
	draw_set_transform(Vector2.ZERO)
func _draw()->void:
	draw_rect(Rect2(0,0,378,221),ink)
	draw_rect(Rect2(5,5,368,211),Color("#394852"))
	draw_rect(Rect2(10,10,358,111),Color("#182730"))
	for j in range(24):draw_rect(Rect2(18+15*j,12,2,106),Color("#415359"))
	draw_rect(Rect2(10,95,358,111),Color("#795338") if clean>45 else Color("#493a31"))
	for j in range(90):draw_line(Vector2(14+j*41%347,98+j*37%104),Vector2(20+j*41%347,100+j*37%104),Color("#af8359"),1.6)
	draw_rect(Rect2(89,44,84,57),Color("#984e35"))
	draw_rect(Rect2(83,40,96,9),brass)
	_oval(132,87,18,20,ink)
	draw_rect(Rect2(16,32,44,99),ink)
	draw_rect(Rect2(20,36,36,69),Color("#41505a"))
	var level:=minf(food*4,66)
	draw_rect(Rect2(21,104-level,34,level),brass)
	for j in range(mini(food*3,42)):draw_circle(Vector2(24+j*13%28,102-j*1.38),2,Color("#f4c778"))
	draw_rect(Rect2(15,25,46,12),Color("#985435"))
	draw_rect(Rect2(30,110,16,27),brass)
	_oval(40,145,24,9,ink)
	_oval(40,143,21,6,Color("#dfa45e") if food>0 else Color("#654333"))
	draw_rect(Rect2(335,31,26,84),ink)
	draw_rect(Rect2(338,34,20,76),Color("#bcd0cf"))
	var fill:=minf(water*5,74)
	draw_rect(Rect2(338,110-fill,20,fill),Color("#4095ac"))
	draw_line(Vector2(348,114),Vector2(338,134),Color("#c4cabc"),5)
	if water>0:draw_circle(Vector2(338,138+fmod(t*15,14)),2,Color("#a1eef0"))
	_layout()
	for k in range(residents.size()):_mouse(k,sites[k])
	draw_rect(Rect2(4,202,370,13),Color("#39424a"))
	for x in [6,366]:draw_rect(Rect2(x,5,6,205),brass)
