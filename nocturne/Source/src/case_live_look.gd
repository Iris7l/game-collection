extends "res://src/case_crate_art.gd"
## Read-only art adapter for Core.public_case_rack(). No inputs or command construction.
const FOLIO=preload("res://src/folio_dock.gd")
const WARES=preload("res://assets/items/pier_wares.png")
const WORLD=preload("res://assets/environments/slip17.png")
const SHUTTER=preload("res://assets/environments/tidegate.png")
const GREEN:=Color("#345958")
const VOID:=Color("#14212f")
const SHADOW:=Color("#1b1c2abf")
const GROOM:=Color("#ebd996")
const RACK_BOXES:=[Rect2(42,89,174,52),Rect2(42,147,174,52)]
const MAT_RELEASE:=Rect2(278,225,377,106)
var view:Dictionary={}
var rack:Dictionary={}
var cur:Dictionary={}
var clips:Array=[]
var shelves:Array=[]
var page_now:=0
var cards_page:=0
var staged_live:=false
var carry_view:Dictionary={}
var carry_type:=""
var hover_rect:=Rect2()
var hover_ok:=false
var owned_icons:Dictionary={}
var industry_icons:Dictionary={}
var names:Dictionary={}
var cursor_hint:=""
var current_receipt:Dictionary={}
var receipt_visible:=false
var notes_open:=false

static func crate_name(family_id:String)->String:
	return "退役继电箱" if family_id=="relay" else "回潮补给箱"

static func card_name(family_id:String)->String:
	return "继电封签" if family_id=="relay" else "泊务封签"

static func short_stamp(raw:String)->String:
	# Minimum four digits, but no truncation or changes from paging, custody or cold loading.
	if raw.length()>1 and raw.substr(1).is_valid_int():return "#%04d"%int(raw.substr(1))
	return ""

func _status(box:Dictionary)->String:
	match str(box.get("status","")):
		"sealed":return "封存"
		"open_empty":return "空壳"
		"open":return "已开 · %d件"%box.get("children",[]).size()
		_:return "状态未记"

func _case_tag(box:Dictionary)->String:
	return crate_name(str(box.get("family","dock")))+" "+short_stamp(str(box.get("crate_id","")))

static func tray_points(child:Dictionary)->PackedVector2Array:
	var t:Dictionary=child.tray
	var row_dims:=Vector2i(int(child.width),int(child.height))
	if int(t.turn)%2:row_dims=Vector2i(row_dims.y,row_dims.x)
	var xy:=Vector2i(int(t.x),int(t.y))
	var a:=Vector2(329,230)
	var b:=Vector2(610,230)
	var d:=Vector2(293,295)
	var c:=Vector2(642,295)
	var points:=PackedVector2Array()
	for rc in [Vector2i(0,0),Vector2i(row_dims.x,0),row_dims,Vector2i(0,row_dims.y)]:
		var x:float=float(xy.x+rc.x)/4.0
		var y:float=float(xy.y+rc.y)/2.0
		points.append(a.lerp(b,x).lerp(d.lerp(c,x),y))
	return points

static func child_hit_center(child:Dictionary)->Vector2:
	var center:=Vector2.ZERO
	for p in tray_points(child):center+=p*.25
	return center

func _draw()->void:
	draw_texture(WORLD,Vector2.ZERO,Color("#c8c8ca"))
	draw_texture_rect_region(SHUTTER,Rect2(294,41,376,168),Rect2(0,15,376,168),Color("#58647a"))
	draw_rect(Rect2(0,0,960,38),VOID)
	draw_rect(Rect2(0,37,960,1),Color("#4f7777"))
	draw_rect(Rect2(0,514,960,26),VOID)
	draw_rect(Rect2(31,373,247,73),Color("#12212b"))
	draw_rect(Rect2(31,373,247,73),Color("#688883"),false)
	_draw_shelf()
	_draw_clipper()
	_draw_warehouse()
	if receipt_visible:
		frame(Rect2(702,467,245,40),Color("#16232de8"),Color("#746d58"))
		draw_rect(Rect2(707,476,2,21),Color("#b8824f"))
	if notes_open:
		_draw_notes()
	if staged_live:
		_body()
		_contents()
		_lid()
		_slot_overlay()
		_badges()
	else:
		ink_at(369,316,"储货台空着 · 从左架取一只原箱",240,14,MINT)
	if carry_type=="box":
		_draw_box_token(Rect2(cursor-Vector2(69,19),Vector2(139,39)),carry_view,true)
	elif carry_type=="key":
		_card_row(cursor-Vector2(46,20),carry_view,true)
	elif carry_type=="child":
		_draw_good(cursor,34,carry_view,true)
	if hover_rect.has_area():
		draw_rect(hover_rect,MINT if hover_ok else Color("#f2a68f"),false,2)
	if not cursor_hint.is_empty():ink_at(37,460,cursor_hint,244,12,PALE)

func _draw_notes()->void:
	var q:=Rect2(735,216,207,161)
	draw_rect(q.grow(4),Color("#0c111ac0"))
	var top:=q.position
	plate(PackedVector2Array([top,top+Vector2(203,0),top+Vector2(207,7),top+Vector2(207,149),
		top+Vector2(195,161),top+Vector2(0,161)]),Color("#d8b782"))
	draw_rect(Rect2(739,220,196,151),Color("#e3c696"),false,1)
	draw_rect(Rect2(739,221,3,146),Color("#a47850"))
	fleck(Rect2i(741,219,188,151),103,19)
	for i in range(1,8):
		var y:=float(225+i*16)
		line(Vector2(746,y),Vector2(932,y),Color("#b18a5b55"))
	plate(PackedVector2Array([Vector2(929,367),Vector2(942,365),Vector2(930,377)]),Color("#b18c63"))

func _draw_box_token(q:Rect2,box:Dictionary,held_now:bool=false)->void:
	var kind:=str(box.get("family","dock"))
	var col:=RELAY if kind=="relay" else DOCK
	var at:=q.position+Vector2(2,2)
	var w:=q.size.x-4
	var h:=q.size.y-4
	var low:=maxf(11.0,h-8)
	var shoulder:=Vector2(12,1)
	plate(PackedVector2Array([at+Vector2(-2,low),at+Vector2(w+2,low),at+Vector2(w+4,h+2),at+Vector2(-1,h+3)]),Color("#0d131dd8"))
	plate(PackedVector2Array([at+shoulder,at+Vector2(w-11,1),at+Vector2(w,10),at+Vector2(2,10)]),col.lightened(.23))
	plate(PackedVector2Array([at+Vector2(2,10),at+Vector2(w,10),at+Vector2(w-6,low),at+Vector2(3,low)]),col.darkened(.41))
	plate(PackedVector2Array([at+Vector2(w-6,low),at+Vector2(w,10),at+Vector2(w-1,low+7),at+Vector2(w-10,low+9)]),col.darkened(.56))
	line(at+Vector2(11,2),at+Vector2(w-12,2),col.lightened(.53))
	line(at+Vector2(4,low),at+Vector2(w-9,low),col.lightened(.16),1.5)
	fleck(Rect2i(int(at.x)+6,int(at.y)+10,maxi(1,int(w)-17),maxi(1,int(low)-10)),48,5)
	for i in range(4):
		var m:=float(i*11)
		line(at+Vector2(13+m,7),at+Vector2(16+m,3),col.darkened(.36),1.5)
	pin(at+Vector2(7,low-6),3)
	pin(at+Vector2(w-12,low-6),3)
	if held_now:line(at+Vector2(2,10),at+Vector2(w-2,10),GROOM,2)
	_mark(at+Vector2(20,20),kind,PALE)
	ink_at(at.x+33,at.y+20,crate_name(kind),maxi(54,int(w)-54),13,PALE)
	var status:=_status(box)
	if held_now:status=status.get_slice(" · ",0)
	ink_at(at.x+33,at.y+low-1,status,67,12,PALE)
	var stamp:=short_stamp(str(box.get("crate_id","")))
	if not stamp.is_empty():
		ink_at(at.x+w-62,at.y+low-1,stamp,54,12,GROOM)

func _draw_shelf()->void:
	var q:=Rect2(32,57,195,151)
	frame(q,Color("#172b34"),Color("#56767d"))
	draw_rect(Rect2(41,84,176,115),Color("#1a2832"))
	draw_rect(Rect2(46,85,166,113),Color("#1c3235"))
	fleck(Rect2i(47,86,162,110),170,14)
	for x in range(49,216,13):line(Vector2(x,85),Vector2(x,199),Color("#15262d"),1)
	for i in range(2):
		var r:Rect2=RACK_BOXES[i]
		var y:=r.end.y-7
		var x:=r.position.x
		plate(PackedVector2Array([Vector2(x+6,y-5),Vector2(r.end.x-8,y-5),
			Vector2(r.end.x+3,y+3),Vector2(x-3,y+3)]),Color("#4a5354"))
		draw_rect(Rect2(x-3,y+3,r.size.x+6,5),Color("#293136"))
		line(Vector2(x-3,y+4),Vector2(r.end.x+3,y+4),Color("#b19b74"))
		if i<shelves.size():
			var box:Dictionary=shelves[i]
			if not (carry_type=="box" and str(carry_view.get("crate_id",""))==str(box.crate_id)):
				_draw_box_token(r.grow(-3),box)
	for x in [38,221]:
		draw_rect(Rect2(x,86,5,114),Color("#485c63"))
		draw_rect(Rect2(x,86,1,114),Color("#92a29a"))
		for y in [91,145,193]:pin(Vector2(x+3,y),3)
	frame(Rect2(44,62,62,17),Color("#282e32"),Color("#7f7c63"))
	ink_at(51,75,"货架",50,13,PALE)

func _draw_clipper()->void:
	frame(Rect2(31,224,138,116),GROUND,Color("#5d7779"),1)
	fleck(Rect2i(34,229,132,106),54,3)
	for i in range(2):
		var rr:=CLIP_A if i==0 else CLIP_B
		var held_row:bool=i<clips.size() and carry_type=="key" and clips[i].key_uid==carry_view.get("key_uid","")
		if i>=clips.size() or held_row:
			var pos:=rr.position
			plate(PackedVector2Array([pos+Vector2(3,11),pos+Vector2(116,11),pos+Vector2(118,35),pos+Vector2(0,35)]),Color("#233740"))
			draw_rect(Rect2(pos+Vector2(14,7),Vector2(83,7)),Color("#5e6462"))
			draw_rect(Rect2(pos+Vector2(20,8),Vector2(65,2)),Color("#b5916b"))
			pin(pos+Vector2(8,10),3)
			pin(pos+Vector2(109,10),3)
			ink_at(pos.x+15,pos.y+29,"封签在手" if held_row else "空夹",90,12,MINT)
		else:_card_row(rr.position,clips[i],false)
	ink_at(41,280,"点翻背 · 拖原封签",121,10,PALE)
	ink_at(41,337,"放在箱右后止槽",121,10,PALE)

func _card_row(at:Vector2,row:Dictionary,raised:bool)->void:
	var kind:=str(row.family)
	var rid:=str(row.key_uid)
	var old:Variant=card_uids.get(kind)
	var backed:Variant=card_rear.get(kind)
	var back:bool=card_rear.get(rid,false)
	card_uids[kind]=rid if back else short_stamp(rid)
	card_rear[kind]=back
	_card(at,kind,raised)
	if old==null:card_uids.erase(kind)
	else:card_uids[kind]=old
	if backed==null:card_rear.erase(kind)
	else:card_rear[kind]=backed

func _badges()->void:
	var q:=Rect2(320,304,287,19)
	frame(q,Color("#293033"),Color("#997c62"),1)
	ink_at(330,318,_case_tag(cur)+"  ·  "+_status(cur),269,13,PALE)
	if not sealed and not child_inside:
		ink_at(412,278,"空壳 · 可收回货架",166,15,MINT)

func _lid()->void:
	# The underlying geometric plates and motion are identical to CaseLiveR1.
	super._lid()
	if rear:
		var q:=Rect2(389,270,182,17)
		draw_rect(q,Color("#303d42") if family=="dock" else Color("#554135"))
		ink_at(404,282,"后铰链 · 原箱背面",159,13,PALE)

func _contents()->void:
	if sealed or rear:return
	for row in cur.get("children",[]):
		var ps:=tray_points(row)
		var center:=child_hit_center(row)
		plate(ps,Color("#57735e44"))
		for i in range(4):line(ps[i],ps[(i+1)%4],Color("#b0a188"))
		if carry_type=="child" and carry_view.get("child_ref","")==row.child_ref:
			plate(ps,Color("#243340b0"))
			for i in range(4):line(ps[i],ps[(i+1)%4],MINT,1.5)
		else:_draw_good(center,30,row,false)

func _draw_good(p:Vector2,s:float,row:Dictionary,held_now:bool)->void:
	var def_id:=str(row.get("sku",row.get("def","")))
	var prop:Dictionary={"def":def_id}
	var yaw:=float(row.get("turn",row.get("rot",0)))*PI*.5
	draw_set_transform(p+Vector2(1,6),0.0,Vector2(1,.25))
	draw_circle(Vector2.ZERO,s*.51,SHADOW)
	draw_set_transform(Vector2.ZERO)
	if def_id in FOLIO.BASIC:
		FOLIO.draw_item(self,p,s*.67,prop,yaw)
	elif industry_icons.has(def_id) or owned_icons.has(def_id):
		var ix:=int(industry_icons[def_id])+16 if industry_icons.has(def_id) else int(owned_icons[def_id])-8
		if ix>=0 and ix<32:
			draw_set_transform(p,yaw)
			draw_texture_rect_region(WARES,Rect2(-s*.5,-s*.5,s,s),Rect2((ix%8)*80,int(ix/8)*80,80,80))
			draw_set_transform(Vector2.ZERO)
		else:_child(p,family,held_now)
	else:_child(p,family,held_now)
	if held_now:draw_rect(Rect2(p-Vector2(s*.53,s*.49),Vector2(s*1.06,s)),GROOM,false,1)

func _draw_warehouse()->void:
	for it in view.get("items",[]):
		if it.get("hidden_in_pile",false) or int(it.get("bay",0))!=page_now:continue
		var at:=GRID_ORIGIN+Vector2(int(it.x),int(it.y))*PITCH
		var dims:=Vector2(int(it.w),int(it.h))*PITCH
		var is_receipt:=not current_receipt.is_empty() and str(it.uid)==str(current_receipt.get("title_uid",""))
		frame(Rect2(at+Vector2(1,1),dims-Vector2(2,2)),Color("#233a44b5"),MINT if is_receipt else Color("#52696e"),1)
		_draw_good(at+dims*.5-Vector2(0,3),minf(40.0,minf(dims.x,dims.y)-5),it,false)
		if is_receipt:
			line(at+Vector2(4,dims.y-5),at+Vector2(dims.x-4,dims.y-5),GROOM,1.5)
	if view.has("grid"):
		ink_at(308,343,"仓页 %d/%d · 释放决定落格"%[page_now+1,int(view.grid.bays)],269,12,PALE)
