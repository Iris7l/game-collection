extends Control
## NOCTURNE • 熄灯前的验货台  |  detached GDScript 4.7.2
## The player compares a die at the front with its partner at the rear.
## Projection returns only visible geometry. No check, money or custody can
## change in this Control; the host must adjudicate the submitted grade.
signal dismissed
signal book_requested
signal judged(grade:String)
signal value_judged(grade:String,estimate:int)

const INK := Color("213b3e")
const CREAM := Color("f6e7bf")
const SEA := Color("95e4d0")
const GOLD := Color("f4b660")
const RUST := Color("9c402c")
const DARK := Color("0a1a21")
const GRADES := ["prime","worn","copy"]
const LABELS := ["原封","磨损","仿件"]
const BASIC := ["bottled_water","wire_spool","sun_pear","memory_tape","cargo_case","ration_pack","dock_pass","relay_chip"]
const CATS := ["water","repair","produce","archive","cargo","daily","voucher","electronics"]
const PALETTE := ["4eacb1","df8944","f4ad4a","548c92","526d80","c88148","816c96","7b9992"]
const PAIRS := [2,0,1]
const MID := Vector2(184,251)
const PAD := Rect2(18,112,339,276)
const TURN := Rect2(18,391,164,33)
const GLASS := Rect2(191,391,166,33)
const BACK := Rect2(821,27,116,35)
const BOOK := Rect2(627,314,296,44)
const SEAL := Rect2(782,462,150,44)
const LESS := Rect2(429,462,51,44)
const MORE := Rect2(590,462,51,44)
var _item:Dictionary = {}
var _font:Font
var _book := false
var _angle := 0.0
var _zoom := 1.0
var _seen := 0
var _grade := -1
var _status := ""
var _drag := false
var _stamp := false
var _grip := Vector2.ZERO
var _pointer := Vector2.ZERO
var _done := false
var _estimate := -1

static func project(private_item:Dictionary,public_item:Dictionary)->Dictionary:
	var safe := public_item.duplicate(true)
	for key in ["quality","durability","fake","grade","truth","answer","provenance","value","hint","condition","authenticity"]:
		safe.erase(key)
	if not private_item.has("fake") or not private_item.has("quality"):
		safe.erase("relief")
		return safe
	var seed_text := str(private_item.get("uid",""))+"|"+str(private_item.get("def",""))+"|relief:1"
	var h := seed_text.sha256_text().substr(0,7).hex_to_int()
	var die := h%3
	var reverse := int(PAIRS[die])
	if bool(private_item.fake):
		reverse = (reverse + 1 + ((h >> 7)&1)) % 3
	safe["relief"]=[die,reverse,3 if int(private_item.quality)>=76 else 2,(h>>3)%5]
	return safe

static func _family(it:Dictionary)->int:
	var at := BASIC.find(str(it.get("def","")))
	if at >= 0: return at
	return maxi(0,CATS.find(str(it.get("category","cargo"))))

static func _rect(c:CanvasItem,x:float,y:float,w:float,h:float,color:Color)->void:
	c.draw_rect(Rect2(x,y,w,h),color)

static func _rod(c:CanvasItem,x:float,y:float,ex:float,ey:float,col:Color,w:float=2.0)->void:
	c.draw_line(Vector2(x,y),Vector2(ex,ey),col,w,true)

static func _path(c:CanvasItem,points:Array,color:Color,w:float=0.0)->void:
	var p := PackedVector2Array()
	for i in range(0,points.size(),2): p.append(Vector2(points[i],points[i+1]))
	if w>0.0: c.draw_polyline(p,color,w,true)
	else: c.draw_colored_polygon(p,color)

static func _rivet(c:CanvasItem,x:float,y:float,r:float=4.0)->void:
	c.draw_circle(Vector2(x,y),r+1,DARK)
	c.draw_circle(Vector2(x,y),r,Color("94a99c"))
	_rod(c,x-r*0.6,y+r*0.5,x+r*0.6,y-r*0.5,INK,maxf(1,r*0.5))

## Six drawn dies can be compared without color discrimination or matching text.
static func _glyph(c:CanvasItem,p:Vector2,r:float,n:int,color:Color)->void:
	var w:=maxf(1.8,r*0.20)
	match n:
		0:
			c.draw_arc(p,r*0.84,0,TAU,36,color,w,true)
			c.draw_circle(p,r*0.22,color)
		1:
			c.draw_polyline(PackedVector2Array([p+Vector2(0,-r),p+Vector2(r,r*0.79),p+Vector2(-r,r*0.79),p+Vector2(0,-r)]),color,w,true)
		2:
			c.draw_rect(Rect2(p-Vector2.ONE*r*0.8,Vector2.ONE*1.6*r),color,false,w,true)
			c.draw_line(p+Vector2(-r,r)*0.77,p+Vector2(r,-r)*0.77,color,w,true)
		3:
			for dx in [-1,0,1]:
				c.draw_line(p+Vector2(dx*r*0.62,-r*0.93),p+Vector2(dx*r*0.62,r*0.07),color,w,true)
			c.draw_line(p-Vector2(r*0.7,0),p+Vector2(r*0.7,0),color,w,true)
			c.draw_line(p,p+Vector2(0,r),color,w,true)
		4:
			c.draw_polyline(PackedVector2Array([p+Vector2(-r,-r*0.65),p+Vector2(-r*0.5,r*0.75),p+Vector2(0,-r*0.3),p+Vector2(r*0.5,r*0.75),p+Vector2(r,-r*0.65)]),color,w,true)
		5:
			c.draw_line(p+Vector2(-r*0.95,0),p+Vector2(r*0.95,0),color,w,true)
			c.draw_line(p+Vector2(0,-r),p+Vector2(0,r),color,w,true)

static func _ribs(c:CanvasItem,p:Vector2,scale_factor:float,count:int,col:Color)->void:
	for j in 3:
		var x:=p.x+float(j-1)*10.0*scale_factor
		if count==2 and j==1:
			_rod(c,x,p.y-8*scale_factor,x,p.y-4*scale_factor,col,4*scale_factor)
			_rod(c,x,p.y+5*scale_factor,x,p.y+8*scale_factor,col,4*scale_factor)
		else:
			_rod(c,x,p.y-8*scale_factor,x,p.y+8*scale_factor,col,4*scale_factor)

static func _label_plate(c:CanvasItem,width:float,y:float,relief:Array,reverse:bool)->void:
	var p:=Vector2(0,y)
	var metal:=Color("eed29a")
	_rect(c,-width,y-18,2*width,36,DARK)
	_rect(c,-width+1,y-17,width*2-2,34,metal.darkened(.32))
	_rect(c,-width+2,y-16,width*2-4,30,metal)
	_rod(c,2-width,y-15,width-2,y-15,CREAM)
	if relief.size()!=4: return
	if reverse:
		_glyph(c,p,12.5,3+int(relief[1]),INK)
		for side in [-1,1]:
			_rivet(c,width*side*0.72,y,2.5)
			_rod(c,side*width*0.57,y-10,side*width*0.57,y+10,metal.darkened(.22),1)
	else:
		_glyph(c,p-Vector2(16,0),11.0,int(relief[0]),INK)
		_rod(c,0,y-13,0,y+13,metal.darkened(.29),1)
		_ribs(c,p+Vector2(16,0),.91,int(relief[2]),RUST)
		if int(relief[2])==2:
			_path(c,[7,y+15,11,y+6,8,y+3,21,y-1,19,y-6,27,y-16],RUST,1.5)

static func _body(c:CanvasItem,kind:int,relief:Array,reverse:bool,angle:float,details:bool)->void:
	var coat := Color(PALETTE[kind])
	var rim := coat.lightened(.49)
	var shade := coat.darkened(.51)
	var tin := Color("859a9c")
	var brass:=Color("e7af66")
	var spot:float=float(relief[3]) if relief.size()==4 else 1.0
	match kind:
		0: # blue glazed drinking flask
			_path(c,[-38,-47,-22,-61,-22,-78,22,-78,22,-61,38,-47,38,67,30,76,-30,76,-38,67],DARK)
			_path(c,[-35,-44,-19,-59,-19,-72,19,-72,19,-59,35,-44,35,66,28,73,-28,73,-35,66],shade)
			_path(c,[-32,-43,-16,-58,-16,-70,13,-70,13,-57,26,-42,26,65,20,71,-27,71,-32,65],coat)
			_rect(c,-30,-40,59,93,Color("116170"))
			_rect(c,-30,-29+spot,59,79,Color("2d8c94"))
			_rod(c,-30,-29+spot,28,-29+spot,SEA,2)
			if details:
				for i in 7: c.draw_circle(Vector2(-19+(i*21)%42,32-(i*13)%57),1+i%3,Color("5dbabb"))
			_rect(c,-29,-45,6,106,rim)
			_rect(c,-23,-44,2,99,SEA)
			_rect(c,-25,-80,50,19,DARK)
			_rect(c,-23,-78,46,12,tin)
			for x in range(-21,23,5): _rect(c,x,-78,2,11,INK)
			_rect(c,-23,-65,46,3,brass)
			for y in [-49,45,57]:
				_rect(c,-37,y,74,7,shade)
				_rect(c,-35,y,68,3,rim)
			_label_plate(c,35,6,relief,reverse)
		1: # lunar copper, hand-wound wire spindle
			_rect(c,-72,-46,144,92,DARK)
			_rect(c,-52,-54,104,108,shade)
			for x in range(-49,51,6):
				_rod(c,x,-52,x+3,52,coat,4)
				_rod(c,x,-46,x+1,-27,brass,3)
				_rod(c,x,-40,x,-34,rim,3)
			for x in [-73,54]:
				_path(c,[x,-48,x+6,-63,x+19,-63,x+19,63,x+6,63,x,48],DARK)
				_rect(c,x+4,-56,12,112,tin)
				_rect(c,x+3,-45,6,86,INK)
				_rect(c,x+9,-54,3,104,CREAM)
				for py in [-39,36]: _rivet(c,x+9,py,3)
			_path(c,[-49,20,-30,41,37,-47,50,-43],brass,3)
			_label_plate(c,39,4,relief,reverse)
		2: # frost pear, printed paper collar
			_path(c,[-3,-41,-2,-65,11,-83,17,-78,4,-56,4,-40],Color("854632"))
			_path(c,[0,-54,12,-74,38,-79,44,-76,29,-57],Color("417761"))
			_rod(c,3,-56,37,-75,SEA)
			_path(c,[-36,-3,-20,-51,-6,-56,10,-55,24,-37,32,-10,55,14,56,44,43,64,17,76,-18,75,-43,66,-56,48,-58,21],shade)
			_path(c,[-33,-6,-19,-48,-3,-52,12,-49,23,-28,28,-7,46,11,46,43,32,65,8,69,-28,66,-49,53,-54,22],coat)
			_path(c,[-46,27,-35,3,-22,-9,-14,-37,-11,-39,-16,-10,-36,24],rim)
			if details:
				for i in 23: c.draw_circle(Vector2(-33+(i*17)%67,8+(i*13)%47),1.2,shade)
			_path(c,[-56,18,-39,5,42,6,54,18,51,44,39,38,-42,39,-55,46],Color("90573f"))
			_label_plate(c,39,23,relief,reverse)
		3: # stereo memory cartridge
			_rect(c,-82,-56,164,112,DARK)
			_rect(c,-79,-53,158,103,shade)
			_rect(c,-76,-50,152,94,coat)
			_rect(c,-72,-45,144,61,INK)
			for x in [-37,37]:
				c.draw_circle(Vector2(x,-17),25,DARK)
				c.draw_arc(Vector2(x,-17),23,0,TAU,32,rim,3,true)
				c.draw_circle(Vector2(x,-17),15,tin)
				c.draw_circle(Vector2(x,-17),9,DARK)
				for j in 5:
					var offset:=Vector2.from_angle(j*TAU/5.0+spot+angle)*14
					c.draw_circle(Vector2(x,-17)+offset,3,shade)
			_rod(c,-35,7,35,7,brass,2)
			_label_plate(c,42,27,relief,reverse)
			for x in [-64,64]: _rivet(c,x,34,3)
		4: # folded cargo case
			_rect(c,-80,-59,160,118,DARK)
			_rect(c,-77,-56,154,110,shade)
			_rect(c,-74,-52,148,95,coat)
			_rect(c,-80,-10,160,8,DARK)
			for x in [-60,45]:
				_rect(c,x,-58,15,113,INK)
				_rect(c,x+3,-56,7,105,tin)
				_rect(c,x-2,-17,19,26,DARK)
				_rect(c,x,-15,15,18,brass)
				_rivet(c,x+7,-10,3)
			_path(c,[-23,-52,-23,-70,23,-70,23,-52],tin,7)
			_rect(c,-26,-73,52,9,DARK)
			_label_plate(c,39,9,relief,reverse)
		5: # crimped foil food pouch
			_path(c,[-56,-72,56,-72,49,-45,55,46,57,74,-57,74,-51,42,-50,-45],shade)
			_path(c,[-52,-70,53,-70,45,-46,49,43,51,68,-54,68,-49,43,-46,-46],coat)
			_rect(c,-48,-43,95,85,Color("ab5939"))
			_rect(c,-44,-39,86,76,Color("efcc86"))
			for x in range(-52,54,6):
				_rod(c,x,-69,x,-54,rim,2)
				_rod(c,x,51,x,68,rim,2)
			for x in [-17,-4,10]:
				_path(c,[x,-10,x+3,-17,x,-24,x+4,-32],RUST,2)
			_label_plate(c,37,9,relief,reverse)
		6: # embossed pass
			_rect(c,-78,-48,156,96,DARK)
			_rect(c,-75,-45,150,90,shade)
			_rect(c,-73,-44,146,83,coat)
			_rect(c,-70,-30,141,14,INK)
			for x in range(-65,65,5): _rect(c,x,27,2+x%2,7,rim)
			for x in [-60,60]:
				c.draw_circle(Vector2(x,-23),5,brass)
				_rod(c,x-8,10,x+8,10,CREAM)
			_label_plate(c,40,6,relief,reverse)
		_:
			_rect(c,-58,-58,116,116,DARK)
			_rect(c,-55,-55,110,110,shade)
			for i in 4:
				var normal:=Vector2.from_angle(i*PI/2)
				for j in range(-4,5):
					var a:=normal*40+normal.orthogonal()*j*11
					c.draw_line(a,a+normal*28,brass,6)
					c.draw_line(a,a+normal*19,DARK,3)
			_rect(c,-42,-42,84,84,INK)
			_rect(c,-39,-39,78,78,coat)
			for x in [-32,32]:
				for y in [-31,31]: _rivet(c,x,y,3)
			_label_plate(c,35,0,relief,reverse)

static func draw_item(target:CanvasItem,center:Vector2,radius:float,item:Dictionary,turn:float=0.0)->void:
	var kind:=_family(item)
	target.draw_set_transform(center,turn,Vector2.ONE*(radius/82.0))
	_body(target,kind,item.get("relief",[]),false,0.0,false)
	target.draw_set_transform(Vector2.ZERO)
func setup(item:Dictionary,shop_font:Font,owned_book:bool)->void:
	if str(_item.get("uid",""))!=str(item.get("uid","")) or _item.is_empty():
		_angle=0
		_seen=1
		_zoom=1
		_grade=-1
		_estimate=-1
		_status=""
	_item=item.duplicate(true)
	_font=shop_font if shop_font!=null else ThemeDB.fallback_font
	_book=owned_book
	_done=false
	_drag=false
	_stamp=false
	mouse_filter=Control.MOUSE_FILTER_STOP
	focus_mode=Control.FOCUS_ALL
	if size.x<1 or size.y<1: size=Vector2(960,540)
	if is_inside_tree(): grab_focus()
	queue_redraw()

func _text(x:int,y:int,s:String,col:Color,size_px:int=16,w:int=-1,center:bool=false)->void:
	draw_string(_font,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_CENTER if center else HORIZONTAL_ALIGNMENT_LEFT,w,size_px,col)

func _tab(r:Rect2,caption:String,col:Color=SEA,bg:Color=INK,px:int=16)->void:
	draw_rect(r.grow(1),DARK)
	draw_rect(r,bg)
	draw_line(r.position,r.position+Vector2(r.size.x,0),bg.lightened(.24),2)
	if r.has_point(_pointer): draw_rect(r, col,false,2)
	_text(int(r.position.x),int(r.get_center().y)+int(px*.35),caption,col,px,int(r.size.x),true)

func _draw_book()->void:
	for i in range(4,0,-1):
		draw_rect(Rect2(596-i*2,75+i*3,346+i*2,344),Color("6a563c") if (i%2)==0 else Color("b3a280"))
	_rect(self,596,75,346,344,CREAM)
	_rect(self,602,75,6,344,Color("d0bb91"))
	_rect(self,616,75,1,344,Color("cf8c65"))
	for i in range(5):
		var y:=107+i*67
		draw_circle(Vector2(606,y),4,Color("544c3c"))
		_rod(self,588,y,606,y,DARK,5)
		_rod(self,588,y-1,605,y-1,Color("c49d66"),2)
	_text(629,107,"联港验讫图谱",INK,20)
	_text(823,105,"第三张",RUST,14,101,true)
	_rod(self,629,117,923,117,RUST)
	if not _book:
		_text(629,150,"先看实物，再决定是否添置。",INK,17)
		_text(629,178,"翻到背面，找另一枚工印。",INK,16)
		_text(629,205,"成对的印才可信，还要看封条。",INK,16)
		_path(self,[635,235,663,227,691,235,691,275,663,267,635,275,635,235],INK,2.0)
		_rod(self,663,228,663,267,INK)
		for y in range(242,264,7):
			_rod(self,641,y,657,y-5,INK)
			_rod(self,669,y-5,685,y,INK)
		_text(705,246,"永久保留，每件免费翻。",RUST,15)
		_text(705,270,"图谱不会替你给结论。",INK,15)
		_tab(BOOK,"购入全册   /   %d C"%int(_item.get("book_price",18)),CREAM,INK,17)
		_text(629,391,"不买也可验货。可以先放回。",INK,15)
		return
	_text(629,148,"一   正面工印和背印要配对",INK,17)
	for i in 3:
		var x:=671+i*100
		_rect(self,x-43,158,92,71,Color("e6d3a9"))
		_glyph(self,Vector2(x-19,181),12,i,INK)
		_rod(self,x-1,181,x+5,181,RUST)
		_glyph(self,Vector2(x+23,181),12,3+int(PAIRS[i]),RUST)
		_text(x-40,215,["圆 配 十","角 配 叉","斜框 配 双谷"][i],INK,14,86,true)
	_text(629,251,"背印配不上，就是仿件。",RUST,16)
	_rod(self,628,265,922,265,Color("b0926b"),1)
	_text(629,289,"二   配好后，查看正面封条",INK,17)
	_ribs(self,Vector2(644,319),1.07,3,INK)
	_text(669,325,"三道完整",INK,15)
	_ribs(self,Vector2(805,319),1.07,2,RUST)
	_text(829,325,"中间断裂",RUST,15)
	_text(668,347,"→ 原封",INK,15)
	_text(828,347,"→ 磨损",RUST,15)
	_rod(self,628,359,922,359,Color("b0926b"),1)
	if _estimate_mode() and int(_item.get("catalog_base",0))>0:
		var base:=int(_item.catalog_base)
		_text(628,383,"往日行情：原封 %d / 磨损 %d / 仿件 %d"%[base,base*73/100,maxi(1,base*26/100)],INK,14)
		_text(628,405,"站内行情会变，请自行报价。",RUST,13)
	else:
		_text(629,390,"委托只付工钱，不带走货。" if bool(_item.get("service",false)) else "验完仍要自己议价、核空间。",INK,16)

func _stamp_rect(i:int)->Rect2:
	return Rect2(23+102*i,462,97,44)

func _draw()->void:
	if _item.is_empty() or _font==null:return
	_rect(self,0,0,960,540,Color("04101743"))
	_rect(self,16,25,931,40,Color("101c23dc"))
	_text(29,51,"验货台",GOLD,21)
	_text(121,49,str(_item.get("name","未标件")),CREAM,18,229)
	_text(614,50,"送鉴 / 货归客人" if bool(_item.get("service",false)) else "进货 / 先验后议",SEA,16)
	_tab(BACK,"放回  ESC",SEA,INK,15)
	draw_rect(PAD.grow(3),INK)
	draw_rect(PAD,Color("0b1c24"))
	for i in range(25,355,15): _rod(self,i,117,i,387,Color("132c33"),1)
	for i in range(120,388,15): _rod(self,18,i,356,i,Color("132c33"),1)
	for r in [111,121,125]:
		draw_arc(MID,r,0,TAU,84,Color("295151"),1,true)
	for i in 72:
		var v:=Vector2.from_angle(i*TAU/72)
		draw_line(MID+v*125,MID+v*(131 if i%6==0 else 127),Color("5e9186") if i%6==0 else Color("356460"),2)
	var kind:=_family(_item)
	var tilt:=sin(_angle)
	var broad:=absf(cos(_angle))
	var reverse:=cos(_angle)<0
	var span:=1.10*_zoom
	var center:=MID+Vector2(tilt*10,0)
	var y_half:float=float([78,56,59,50,56,68,43,55][kind])
	var side_w:float=float([51,38,47,15,29,18,5,12][kind])
	var x_scale:=broad+(1.0-broad)*([.78,.18,.66,.03,.05,.07,.03,.05][kind] as float)
	var relief:Array=_item.get("relief",[])
	draw_set_transform(center,0,Vector2.ONE*span)
	_rect(self,-absf(tilt)*side_w-tilt*9,-y_half,2*absf(tilt)*side_w,y_half*2,Color(PALETTE[kind]).darkened(.52))
	for side in [-1,1]:
		_rect(self,-absf(tilt)*side_w-tilt*9,y_half*.76*side,2*absf(tilt)*side_w,5,Color(PALETTE[kind]).lightened(.2))
	if broad>0.17:
		draw_set_transform(center,0,Vector2(span*x_scale,span))
		_body(self,kind,relief,reverse,_angle,true)
		if reverse and kind in [1,3,4,6,7]:
			# Matching silhouette; hidden attachment edges/rivets visible from rear.
			_rod(self,-40,45,40,45,Color("9ca495"),2.0)
			for attach_x in [-34,0,34]: _rivet(self,attach_x,45,3)
	draw_set_transform(Vector2.ZERO)
	_rect(self,16,82,341,26,Color("10272d"))
	_text(26,101,"拖动翻面 · 滚轮细看",SEA,15)
	_text(239,101,("正" if _seen&1 else "·")+" / "+("背" if _seen&2 else "·")+" 已看",CREAM,14,107,true)
	_rect(self,28,123,66,24,DARK)
	_text(28,141,("背面" if reverse else "正面") if broad>.53 else "侧缘",CREAM,14,66,true)
	_tab(TURN,"翻到另一面")
	_tab(GLASS,"收起放大镜" if _zoom>1.05 else "放大查看")
	_draw_book()
	_rect(self,14,431,931,93,Color("132d33f3"))
	_rod(self,14,432,943,432,Color("73624f"),2)
	if not _book and not _estimate_mode():
		_text(24,458,"可免费查看 · 取得图册后才可盖签。",SEA,15)
		if _status!="":_text(24,493,_status,CREAM,14,900)
		return
	_text(24,454,"选印章，拖入签单处",SEA,15)
	for i in 3:
		var picked:=_grade==i
		_tab(_stamp_rect(i),LABELS[i],DARK if picked else CREAM,GOLD if picked else INK,17)
	var hint:="对照两面，再选印章。"
	if _seen==3:hint="没签单前可以改判。"
	if _status!="":hint=_status
	_text(343,454,hint,CREAM,14,452)
	if _estimate_mode():
		_tab(LESS,"−5",SEA,INK,14)
		_tab(MORE,"+5",SEA,INK,14)
		_rect(self,485,462,98,44,DARK)
		_text(344,490,"估价 / C",GOLD,15,79)
		_text(485,489,str(_estimate) if _estimate>=0 else "键入",CREAM,16,98,true)
		_text(659,490,"估价 ≠ 工钱",SEA,14)
	else:
		_text(344,492,"没把握可以把货放回。",SEA,15)
	_tab(SEAL,"已签单" if _done else ("签单 · "+str(LABELS[_grade]) if _grade>=0 else "签单处"),CREAM,RUST if _grade>=0 and _seen==3 and not _done else INK,17)
	if _stamp and _grade>=0:
		draw_circle(_pointer,27,Color("773029"))
		draw_arc(_pointer,24,0,TAU,32,CREAM,1.6,true)
		_text(int(_pointer.x)-26,int(_pointer.y)+5,LABELS[_grade],CREAM,15,52,true)

func _estimate_mode()->bool:
	return bool(_item.get("manual_estimate",false))

func show_feedback(message:String,allow_retry:bool)->void:
	# Only parent action can authorize a retry. Prevent repeated seal events
	# in one pointer press by requiring a fresh click or dropped stamp.
	_status=message
	_done=not allow_retry
	if allow_retry:
		_stamp=false
		_drag=false
	queue_redraw()

func _observe()->void:
	_angle=wrapf(_angle,-PI,PI)
	var side:=cos(_angle)
	if side>0.79: _seen|=1
	elif side< -0.79: _seen|=2
	_status=""
	queue_redraw()

func _commit()->void:
	if _done:return
	if not _book and not _estimate_mode():
		_status="尚未取得图册 · 本次没有盖签。"
		queue_redraw()
		return
	if _item.get("relief",[]).size()!=4:
		_status="没有可读工印，先放回。"
	elif _seen!=3:
		_status="还没看清背面，请把实物翻过来。"
	elif _grade<0:
		_status="先选原封、磨损或仿件。"
	elif _estimate_mode() and _estimate<=0:
		_status="请先输入估价，不是顾客的工钱。"
	else:
		_done=true
		if _estimate_mode():value_judged.emit(str(GRADES[_grade]),_estimate)
		else:judged.emit(str(GRADES[_grade]))
	queue_redraw()

func _gui_input(event:InputEvent)->void:
	if _done:
		if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:
			accept_event()
			dismissed.emit()
		elif event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT and BACK.has_point(event.position):
			accept_event()
			dismissed.emit()
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if _estimate_mode() and event.keycode in [KEY_BACKSPACE,KEY_0,KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6,KEY_7,KEY_8,KEY_9,KEY_KP_0,KEY_KP_1,KEY_KP_2,KEY_KP_3,KEY_KP_4,KEY_KP_5,KEY_KP_6,KEY_KP_7,KEY_KP_8,KEY_KP_9]:
			if event.keycode==KEY_BACKSPACE:
				_estimate=int(floor(maxi(_estimate,0)/10.0))
			else:
				var offset:int=KEY_0 if event.keycode<KEY_KP_0 else KEY_KP_0
				_estimate=mini(9999,maxi(_estimate,0)*10+event.keycode-offset)
			_status=""
			accept_event()
			queue_redraw()
			return
		match event.keycode:
			KEY_ESCAPE:
				accept_event()
				dismissed.emit()
				return
			KEY_LEFT,KEY_RIGHT:
				_angle+=(-1 if event.keycode==KEY_LEFT else 1)*PI/8
				_observe()
			KEY_SPACE:
				_angle=0.0 if cos(_angle)<0 else PI
				_observe()
			KEY_Z:
				_zoom=1.0 if _zoom>1.05 else 1.31
			_:return
		accept_event()
		queue_redraw()
		return
	if event is InputEventMouseMotion:
		_pointer=event.position
		if _drag:
			_angle+=(_pointer.x-_grip.x)*PI/180.0
			_grip=_pointer
			_observe()
		queue_redraw()
		return
	if not event is InputEventMouseButton:return
	_pointer=event.position
	if event.button_index==MOUSE_BUTTON_WHEEL_UP or event.button_index==MOUSE_BUTTON_WHEEL_DOWN:
		if PAD.has_point(_pointer) and event.pressed:
			_zoom=clampf(_zoom+(0.1 if event.button_index==MOUSE_BUTTON_WHEEL_UP else -0.1),.85,1.31)
			queue_redraw()
			accept_event()
		return
	if event.button_index!=MOUSE_BUTTON_LEFT: return
	accept_event()
	if not event.pressed:
		_drag=false
		var do_stamp:=_stamp and SEAL.has_point(_pointer)
		_stamp=false
		if do_stamp: _commit()
		queue_redraw()
		return
	_status=""
	if BACK.has_point(_pointer):
		dismissed.emit()
		return
	if not _book and BOOK.has_point(_pointer):
		book_requested.emit()
		return
	if TURN.has_point(_pointer):
		_angle=0.0 if cos(_angle)<0 else PI
		_observe()
	elif GLASS.has_point(_pointer):
		_zoom=1.0 if _zoom>1.05 else 1.31
	elif PAD.has_point(_pointer):
		_grip=_pointer
		_drag=true
	elif _estimate_mode() and LESS.has_point(_pointer):
		_estimate=maxi(0,_estimate-5)
	elif _estimate_mode() and MORE.has_point(_pointer):
		_estimate=mini(9999,maxi(_estimate,0)+5)
	elif SEAL.has_point(_pointer) and (_book or _estimate_mode()):
		_commit()
	elif _book or _estimate_mode():
		for i in 3:
			if _stamp_rect(i).has_point(_pointer):
				_grade=i
				_stamp=true
				break
	queue_redraw()

