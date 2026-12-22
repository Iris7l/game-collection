extends Control
## Nocturne original native layered 2.5D box/carton art, no commands, ownership, rewards, or randomness.
const GROUND:=Color("#131a25")
const DARK:=Color("#2b2831")
const MINT:=Color("#b7e3cf")
const DUST:=Color("#a68b69")
const GOLD:=Color("#eac288")
const PALE:=Color("#e6cfa8")
const PEN:=Color("#292b32")
const RUST:=Color("#963c53")
const WOOD:=Color("#5d4f48")
const DOCK:=Color("#547b7c")
const RELAY:=Color("#94684d")
const SLOT:=Rect2(552,226,96,35)
const CHILD:=Rect2(375,268,73,32)
const CLIP_A:=Rect2(39,234,118,38)
const CLIP_B:=Rect2(39,286,118,38)
const GRID_ORIGIN:=Vector2(304,352)
const PITCH:=44.0
const BOX_MAT:=Rect2(278,225,377,106)
var family:="dock"
var rear:=false
var lid_amount:=0.0
var sealed:=true
var child_inside:=false
var child_mark:=""
var title_uid:=""
var label_c:=""
var card_rear:Dictionary={"dock":false,"relay":false}
var card_uids:Dictionary={}
var spent:Dictionary={}
var pending_slot:=""
var held:=""
var cursor:=Vector2.ZERO
var hover_code:=""
var store_cell:=Vector2i(-1,-1)
var preview_cell:=Vector2i(-1,-1)
var ink:Font

func _ready()->void:
	mouse_filter=MOUSE_FILTER_IGNORE
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST

func ink_at(x:float,y:float,s:String,w:int,px:int,col:Color)->void:
	var font_use:=ink if ink!=null else ThemeDB.fallback_font
	draw_string(font_use,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,w,px,col)

func plate(ps:PackedVector2Array,col:Color)->void:
	draw_colored_polygon(ps,col)

func line(a:Vector2,b:Vector2,col:Color,t:=1.0)->void:
	draw_line(a,b,col,t)

func frame(q:Rect2,fill:Color,edge:Color,l:=1.)->void:
	draw_rect(q,fill)
	draw_rect(q,edge,false,l)

func fleck(q:Rect2i,amount:int,k:int)->void:
	for i in amount:
		var x:=q.position.x+posmod(587*i+997*(i%21)+31*k,q.size.x)
		var y:=q.position.y+posmod(307*i+599*(i%13)+91*k,q.size.y)
		draw_rect(Rect2(x,y,1+int(i%9==0),1),Color("#261e2034") if i%4 else Color("#fcdda53a"))

func pin(at:Vector2,s:=3)->void:
	draw_rect(Rect2(at-Vector2(s,s),Vector2(s*2,s*2)),GROUND)
	draw_rect(Rect2(at-Vector2(s-1,s-2),Vector2(s+1,s-1)),DUST)
	draw_rect(Rect2(at+Vector2(0,0),Vector2(s-1,s-1)),Color("#6d5553"))

func _draw()->void:
	_draw_clipper()
	_body()
	_contents()
	_lid()
	_slot_overlay()
	_badges()
	_store_projection()
	if held.begins_with("key:"):
		var row:=held.trim_prefix("key:")
		_card(cursor-Vector2(46,20),row,true)
	elif held=="child":
		_child(cursor-Vector2(0,5),family,true)

func _draw_clipper()->void:
	frame(Rect2(31,224,138,116),GROUND,Color("#5d7779"),1)
	fleck(Rect2i(34,229,132,106),54,3)
	for tag in ["dock","relay"]:
		var r:=CLIP_A if tag=="dock" else CLIP_B
		var vacancy:bool=spent.get(tag,false) or pending_slot==tag or held=="key:"+tag
		if vacancy:
			frame(r,Color("#0e1921"),Color("#42555a"))
			ink_at(r.position.x+8,r.position.y+24,"已用封签" if spent.get(tag,false) else "空夹，原封签移出",103,11,MINT)
		else:_card(r.position,tag,false)
	ink_at(40,280,"文件夹 · 独立封签号",124,10,PALE)
	ink_at(40,337,"点翻页 · 实际拖到箱右后止槽",125,9,PALE)

func _mark(at:Vector2,kind:String,c:Color,back:bool=false)->void:
	if kind=="dock":
		draw_circle(at,7,c,false,2)
		if back:
			draw_line(at+Vector2(-5,-5),at+Vector2(5,5),c,2)
			draw_line(at+Vector2(-5,5),at+Vector2(5,-5),c,2)
		else:
			line(at+Vector2(-3,0),at+Vector2(3,0),c,1.5)
	else:
		var ps:=PackedVector2Array([at+Vector2(-8,4),at+Vector2(0,-7),at+Vector2(8,4),at+Vector2(-8,4)])
		draw_polyline(ps,c,2)
		if back:
			line(at+Vector2(-4,3),at+Vector2(0,-2),c,1.5)
			line(at+Vector2(0,-2),at+Vector2(4,3),c,1.5)
		else:draw_rect(Rect2(at-Vector2(1,1),Vector2(3,3)),c)

func _card(p:Vector2,kind:String,lifted:bool)->void:
	var back:=bool(card_rear.get(kind,false))
	var w:=118.0
	var h:=38.0
	var t:=Color("#aec2b0") if kind=="dock" else Color("#e3ba88")
	var back_t:=Color("#63545a") if kind=="dock" else Color("#584e50")
	draw_rect(Rect2(p+Vector2(3,5),Vector2(w,h)),Color("#0b1220bc") if lifted else Color("#1b1825"))
	var shape:=PackedVector2Array([p,p+Vector2(w-12,0),p+Vector2(w,11),p+Vector2(w,h-4),p+Vector2(w-8,h),p+Vector2(0,h)])
	plate(shape,back_t if back else t)
	draw_rect(Rect2(p+Vector2(2,h-5),Vector2(w-7,3)),Color("#4b4b50") if back else DUST)
	fleck(Rect2i(int(p.x)+1,int(p.y)+1,114,34),68,17)
	_mark(p+Vector2(13,12),kind,PALE if back else PEN,back)
	if not back:
		ink_at(p.x+28,p.y+14,"泊务封签" if kind=="dock" else "继电封签",80,14,PEN)
		ink_at(p.x+29,p.y+29,str(card_uids.get(kind,"")),83,12,PEN)
		line(p+Vector2(7,34),p+Vector2(111,34),Color("#784958"))
	else:
		for i in 8:
			var h1:=8 if i%2==0 else 11
			draw_rect(Rect2(p+Vector2(32+i*6,6),Vector2(2,h1)),PALE)
		ink_at(p.x+27,p.y+29,str(card_uids.get(kind,"")),87,10,PALE)
		draw_rect(Rect2(p+Vector2(4,30),Vector2(16,4)),Color("#242b36"))

func _top_pts(y:=0.0)->PackedVector2Array:
	return PackedVector2Array([Vector2(329,228+y),Vector2(611,228+y),Vector2(650,298+y),Vector2(284,298+y)])

func _body()->void:
	var tint:=DOCK if family=="dock" else RELAY
	plate(PackedVector2Array([Vector2(285,295),Vector2(654,297),Vector2(667,331),Vector2(298,336)]),Color("#151622b8"))
	plate(PackedVector2Array([Vector2(329,228),Vector2(284,298),Vector2(290,326),Vector2(336,258)]),tint.darkened(.39))
	plate(PackedVector2Array([Vector2(611,228),Vector2(650,298),Vector2(648,325),Vector2(607,253)]),tint.darkened(.49))
	plate(PackedVector2Array([Vector2(284,298),Vector2(650,298),Vector2(648,325),Vector2(290,326)]),tint.darkened(.27))
	plate(PackedVector2Array([Vector2(287,300),Vector2(645,300),Vector2(645,305),Vector2(289,306)]),tint.lightened(.22))
	plate(PackedVector2Array([Vector2(291,320),Vector2(647,320),Vector2(648,325),Vector2(292,325)]),GROUND)
	line(Vector2(296,325),Vector2(641,325),Color("#a08060"))
	fleck(Rect2i(291,304,355,17),142,7)
	plate(_top_pts(),GROUND)
	plate(PackedVector2Array([Vector2(333,232),Vector2(608,232),Vector2(642,295),Vector2(293,295)]),Color("#65594b"))
	for t in [.05,.46,.98]:
		var a:=Vector2(329,228).lerp(Vector2(284,298),t)
		var b:=Vector2(611,228).lerp(Vector2(650,298),t)
		line(a+Vector2(2,0),b-Vector2(2,0),GROUND,2)
	for i in range(1,4):
		var u:=float(i)/4
		line(Vector2(329,228).lerp(Vector2(611,228),u),Vector2(292,299).lerp(Vector2(643,299),u),GROUND,2)
	for x in [303,632]:
		pin(Vector2(x,311),5)
		draw_rect(Rect2(x-7,318,14,4),tint.darkened(.53))

func _contents()->void:
	if sealed or rear or not child_inside:return
	if held=="child":
		draw_rect(CHILD,Color("#1516248a"))
		draw_rect(CHILD.grow(-2),MINT,false,1)
	else:_child(CHILD.get_center(),family,false)
	ink_at(447,291,child_mark,98,12,MINT)

func _lid()->void:
	var m:=clampf(lid_amount,0.0,1.0)
	if rear:
		m=0.0
	var a:=Vector2(329,227)
	var b:=Vector2(611,227)
	var scale_x:=1-m*.30
	var top_y:=291.0-132.0*m
	var c:=Vector2(470+(650-470)*scale_x,top_y)
	var d:=Vector2(470+(284-470)*scale_x,top_y)
	var color:=DOCK if family=="dock" else RELAY
	var shape:=PackedVector2Array([a,b,c,d])
	plate(shape,color.darkened(.18))
	var inset:=PackedVector2Array([a.lerp(Vector2(470,top_y),.08),b.lerp(Vector2(470,top_y),.08),c.lerp(Vector2(470,227),.11),d.lerp(Vector2(470,227),.11)])
	plate(inset,color.lightened(.13) if m<.5 else color.darkened(.28))
	var lip:=PackedVector2Array([d,c,c+Vector2(0,7),d+Vector2(0,7)])
	plate(lip,color.darkened(.59))
	line(d+Vector2(2,0),c-Vector2(2,0),color.lightened(.43),2)
	if family=="dock":
		for i in range(2,19):
			var t:=float(i)/20.0
			var x:=a.lerp(b,t).lerp(d.lerp(c,t),.27)
			var y:=a.lerp(b,t).lerp(d.lerp(c,t),.70)
			line(x,y,color.darkened(.20),2)
			line(x+Vector2(2,1),y+Vector2(2,0),color.lightened(.22),1)
	else:
		# Reinforced opposing chevrons set this cover apart in grayscale, not just orange hue.
		for v in [.16,.25,.34,.65,.74,.83]:
			var z:=a.lerp(b,v).lerp(d.lerp(c,v),.14)
			var t:=a.lerp(b,v).lerp(d.lerp(c,v),.49)
			var q:=a.lerp(b,v).lerp(d.lerp(c,v),.83)
			var side:=1.0 if v<.50 else -1.0
			t+=Vector2(11.0*side,0.0)
			line(z,t,color.darkened(.43),5)
			line(t,q,color.darkened(.43),5)
			line(z+Vector2(-2,-1),t+Vector2(-2,-1),color.lightened(.40),1.5)
			line(t+Vector2(-2,-1),q+Vector2(-2,-1),color.lightened(.40),1.5)
	if rear:
		for x in [352,423,482,560]:
			frame(Rect2(x,242,35,10),Color("#222831"),DUST)
			pin(Vector2(x+5,246),3)
		ink_at(407,283,"后缘 · 真铰链的样张层",160,14,PALE)
	elif m<.26:
		frame(Rect2(381,247,119,30),color.darkened(.29),DUST)
		_mark(Vector2(396,262),family,PALE)
		ink_at(411,266,"泊务圆印" if family=="dock" else "继电角印",84,14,PALE)
		for x in [330,576]:
			frame(Rect2(x,284,24,14),color.darkened(.56),GOLD)
			draw_rect(Rect2(x+3,285,17,3),Color("#b98e65"))
	else:
		line(a+Vector2(2,-1),b-Vector2(2,-1),Color("#cfaa82"),2)
		pin(Vector2(358,225),4)
		pin(Vector2(580,225),4)
	# Right-back insertion zone is one top layer, never a duplicated card painting.

func _slot_overlay()->void:
	if rear:return
	var q:=SLOT.grow(-2)
	frame(q,Color("#242c38"),GOLD if sealed else Color("#777567"))
	_mark(q.position+Vector2(13,15),family,PALE)
	ink_at(q.position.x+26,q.position.y+21,"止槽" if sealed else "右后止槽",64,12,PALE)
	if hover_code!="":draw_rect(q.grow(2),MINT if hover_code=="match" else Color("#f1a285"),false,2)
	if pending_slot!="":_card(q.position+Vector2(-21,-6),pending_slot,false)

func _badges()->void:
	frame(Rect2(338,303,220,20),Color("#293033"),Color("#997c62"),1)
	ink_at(347,318,label_c+" · "+("封壳" if sealed else "有原件" if child_inside else "空壳原号仍在"),207,13,PALE)
	if not sealed and not child_inside:
		ink_at(419,272,"空盘 / 同一壳",166,15,MINT)

func _child(at:Vector2,kind:String,lifted:bool)->void:
	var x:=at.x
	var y:=at.y
	draw_rect(Rect2(x-26,y-9,58,23),Color("#151623a3"))
	var u:=DOCK if kind=="dock" else RELAY
	var pts:=PackedVector2Array([at+Vector2(-24,-11),at+Vector2(24,-15),at+Vector2(30,7),at+Vector2(-24,9)])
	plate(pts,u)
	line(at+Vector2(-25,9),at+Vector2(29,7),GROUND,4)
	line(at+Vector2(-23,-10),at+Vector2(23,-14),u.lightened(.49),2)
	if kind=="dock":
		for a in [-10,7,14]:draw_circle(at+Vector2(a,-2),3,PALE,false,1.5)
	else:
		for i in range(4):
			draw_rect(Rect2(x-14+i*8,y-8,4,13),Color("#5d3d45"))
			draw_rect(Rect2(x-14+i*8,y-8,2,12),GOLD)
	if lifted:draw_rect(Rect2(x-28,y-16,61,29),GOLD,false,1)

func _store_projection()->void:
	if preview_cell.x>=0:
		var pending_at:=GRID_ORIGIN+Vector2(preview_cell)*PITCH
		draw_rect(Rect2(pending_at+Vector2(1,1),Vector2(86,42)),MINT,false,2)
		ink_at(pending_at.x+7,pending_at.y+25,"仅暂摆",80,12,MINT)
	if store_cell.x<0:return
	var at:=GRID_ORIGIN+Vector2(store_cell)*PITCH
	frame(Rect2(at+Vector2(1,1),Vector2(86,42)),Color("#263744e9"),MINT)
	_child(at+Vector2(43,20),family,false)
	ink_at(at.x+8,at.y+39,title_uid,84,11,PALE)
