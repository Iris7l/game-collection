extends Control
## Copyright (c) 2026 PROJECT NOCTURNE; original native, mouse-transparent drawing.
const ROOM=preload("res://assets/environments/slip17.png")
const GATE=preload("res://assets/environments/tidegate.png")
const WARES=preload("res://assets/items/pier_wares.png")
const FOLIO=preload("res://src/folio_dock.gd")
const NeutralArt=preload("res://src/runtime_art01_sheet.gd")
const MINERAL:=Color("#718686")
const PALE:=Color("#e7d6aa")
const HOT:=Color("#ffcc86")
const BODY:=Color("#19282f")
const LOW:=Color("#0b141d")
const BRASS:=Color("#7f5b47")
const MINT:=Color("#a9e1cc")
enum Layer {WORLD, RACK, DRAWER, LOAD}
var layer:=Layer.WORLD
var kind:Dictionary={}
var active:=false
var atlas_slot:=-1
var stacked:=false
var _pictured_sku:=""
var _stock_picture:Texture2D

func _ready()->void:
	mouse_filter=MOUSE_FILTER_IGNORE
	focus_mode=FOCUS_NONE
	texture_filter=TEXTURE_FILTER_NEAREST

func _draw()->void:
	match layer:
		Layer.WORLD:_world()
		Layer.RACK:_rack()
		Layer.DRAWER:_drawer()
		Layer.LOAD:_load()

func _stroke(x:float,y:float,w:float,c:Color)->void:
	draw_rect(Rect2(x,y,w,1),c)

func _seam(a:Vector2,b:Vector2,c:Color,thick:=1.0)->void:
	draw_line(a,b,c,thick)

func _pin(x:float,y:float)->void:
	draw_rect(Rect2(x-2,y-2,5,5),LOW)
	draw_rect(Rect2(x-2,y-2,3,3),MINERAL)
	draw_rect(Rect2(x,y,2,2),BRASS)

func _speckle(box:Rect2i,count:int,offset:int)->void:
	# Static scratches; never read or advance the shop RNG.
	for i in count:
		var x:=box.position.x+posmod(i*10427+(i%17)*1543+offset*31,box.size.x)
		var y:=box.position.y+posmod(i*1117+(i%13)*601+offset*83,box.size.y)
		draw_rect(Rect2(x,y,1+int(i%5==0),1),Color("#3d7c710a") if i%4 else Color("#ecbd891c"))

func _world()->void:
	draw_texture(ROOM,Vector2.ZERO,Color("#c0c8ce"))
	# Shutter geometry inherited from the original B-17 night shift view.
	draw_texture_rect_region(GATE,Rect2(294,45,376,174),Rect2(0,11,376,174),Color("#52637b"))
	draw_rect(Rect2(0,41,960,469),Color("#14162938"))
	draw_rect(Rect2(0,510,960,30),Color("#0c0f1ace"))
	var corner:=PackedVector2Array([Vector2(412,54),Vector2(949,54),Vector2(930,503),Vector2(407,509)])
	draw_colored_polygon(corner,Color("#090d1694"))
	for i in range(7):
		draw_circle(Vector2(441,304),140-i*14,Color("#f6bc7609"))

func _shell(w:float,h:float)->void:
	draw_rect(Rect2(1,1,w+2,h+4),Color("#090d16"))
	draw_rect(Rect2(0,0,w,h),BODY)
	draw_rect(Rect2(1,1,w-2,h-2),MINERAL,false,1)
	draw_rect(Rect2(4,4,w-8,h-8),LOW,false,1)
	draw_rect(Rect2(5,h-7,w-10,5),Color("#0d1920"))
	_stroke(4,5,w-8,Color("#8b7562"))
	_stroke(8,h-5,w-16,Color("#52463e"))
	for x in [9.0,w-11]:
		for y in [9.0,h-10]:_pin(x,y)

func _rack()->void:
	_shell(529.0,242.0)
	draw_rect(Rect2(10,31,510,122),Color("#111e27"))
	draw_rect(Rect2(10,31,510,122),Color("#45686c"),false)
	_stroke(12,34,506,Color("#12191c"))
	# Load-bearing horizontal rails, not pictured controls.
	draw_rect(Rect2(16,75,495,21),Color("#101e26"))
	for y in range(78,94,4):_stroke(18,y,485,Color("#435760"))
	draw_rect(Rect2(10,148,510,51),Color("#322a2e"))
	_stroke(12,149,505,BRASS)
	for x in range(322,504,9):draw_rect(Rect2(x,153,2,3),Color("#9c70414e"))
	draw_rect(Rect2(6,201,515,35),Color("#101b22"))
	_stroke(8,201,514,Color("#655747"))
	_speckle(Rect2i(10,11,501,221),293,53)

func _drawer()->void:
	_shell(529.0,199.0)
	draw_rect(Rect2(10,3,509,27),Color("#274048"))
	draw_rect(Rect2(6,28,515,136),LOW)
	draw_rect(Rect2(6,29,514,3),BRASS)
	draw_rect(Rect2(7,162,514,4),Color("#665349"))
	draw_rect(Rect2(8,166,513,30),Color("#26353a"))
	_stroke(12,194,504,BRASS)
	for y in range(4):
		for x in range(8):
			var at:=Vector2(12+x*63,33+y*33)
			var r:=Rect2(at,Vector2(61,31))
			draw_rect(r,Color("#263c44") if (x+y)%2==0 else Color("#293e43"))
			draw_rect(r.grow(-2),Color("#182933"))
			draw_rect(Rect2(at+Vector2(3,4),Vector2(55,23)),Color("#1c3038"))
			_stroke(at.x+2,at.y+1,57,Color("#607574"))
			_stroke(at.x+3,at.y+27,55,Color("#35464c"))
			_stroke(at.x+2,at.y+29,58,Color("#556160"))
			_seam(at+Vector2(1,2),at+Vector2(1,28),Color("#4c6060"))
			for n in range(4):
				draw_rect(Rect2(at+Vector2(4+n*3,4),Vector2(1,1)),Color("#a2b3a69e"))
			draw_rect(Rect2(at+Vector2(26,25),Vector2(10,1)),Color("#6e544c"))
	_speckle(Rect2i(15,35,497,127),392,79)
	for x in [11,515]:
		draw_rect(Rect2(x,164,3,30),BRASS)
		draw_rect(Rect2(x,173,3,10),HOT)

func _load()->void:
	var footprint:=Rect2(Vector2.ZERO,size)
	draw_rect(footprint.grow(-1),Color("#443c32b7") if active else Color("#29383cc7"))
	draw_rect(footprint.grow(-3),Color("#0b171f7e"),false)
	draw_rect(footprint.grow(-1),HOT if active else MINERAL,false,1)
	# Four high-contrast brackets and dimension ticks still read in grayscale.
	var col:=PALE if active else Color("#8fa9a0")
	for side in [0,1]:
		var x:=2.0 if side==0 else size.x-3
		var toward:=1 if side==0 else -1
		for cap in [0,1]:
			var y:=2.0 if cap==0 else size.y-4
			var vertical:=1 if cap==0 else -1
			_seam(Vector2(x,y),Vector2(x+toward*8,y),col,2)
			_seam(Vector2(x,y),Vector2(x,y+vertical*5),col,2)
	for x in range(1,int(kind.w)):
		draw_rect(Rect2(63*x-2,2,4,4),col)
		draw_rect(Rect2(63*x-2,size.y-7,4,4),col)
	for y in range(1,int(kind.h)):
		draw_rect(Rect2(2,33*y-3,4,4),col)
		draw_rect(Rect2(size.x-7,33*y-3,4,4),col)
	var angle:=float(kind.get("rot",1 if kind.get("rotated",false) else 0))*PI*.5
	var pivot:=size*.5
	var span:=minf(size.y-7,size.x-15)
	if int(kind.w)>1:
		pivot.x=26 if int(kind.h)==1 else size.x*.5
		span=minf(span,47)
	elif int(kind.h)>1:
		pivot.y-=4
		span=minf(span,49)
	draw_set_transform(pivot+Vector2(2,4),0.0,Vector2(1,.42))
	draw_circle(Vector2.ZERO,span*.44,Color("#070e18d1"))
	draw_set_transform(Vector2.ZERO)
	# Keep state-bearing optics (water, singular archive props, tinted filled vessels).
	# Only neutral ordinary inventory decoration gets the new picture.
	var sku:String=kind.def
	if _pictured_sku!=sku:
		_pictured_sku=sku
		_stock_picture=NeutralArt.stock(sku)
	var state_bearing:bool=sku in ["bottled_water","memory_tape","relay_chip"] or kind.has("amber_ticket") or kind.get("wf2_custody",false)
	if _stock_picture!=null and not state_bearing:
		var raw:=_stock_picture.get_size()
		var fit:=raw*(maxf(1.0,span)/maxf(raw.x,raw.y))
		draw_set_transform(pivot,angle)
		draw_texture_rect(_stock_picture,Rect2(-fit*.5,fit),false)
		draw_set_transform(Vector2.ZERO)
	elif kind.def in FOLIO.BASIC:
		FOLIO.draw_item(self,pivot,span*.68,kind,angle)
	elif atlas_slot>=0 and atlas_slot<32:
		var n:=span
		draw_set_transform(pivot,angle)
		draw_texture_rect_region(WARES,Rect2(-n/2,-n/2,n,n),Rect2((atlas_slot%8)*80,int(atlas_slot/8)*80,80,80))
		draw_set_transform(Vector2.ZERO)
	if stacked:
		draw_rect(Rect2(size.x-11,8,3,11),BRASS)
		_stroke(size.x-13,11,7,PALE)
