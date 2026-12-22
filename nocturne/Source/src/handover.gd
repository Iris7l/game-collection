extends RefCounted
## B17 / open palm. Pure view projection; frame time is never a game clock.
## Only public projections are retained. No RNG, no commands, no hidden price,
## no input surface. A note or an unaffordable quote is not a customer refusal.
const Craft=preload("res://src/house_craft.gd")
const FACES=preload("res://assets/characters/portraits.png")
# Existing registered project portrait, two native 96x112 cells.
const FERRY_FACE=preload("res://assets/characters/ji_bai.png")
# Public NPC and current visit are matched below; these filenames are never built from input.
const ORDINARIES_ROSTER:="cn02-v1"
const ORDINARIES_BUSTS:={
	"nc001":"res://assets/characters/canonical_busts/nc001.png",
	"nc002":"res://assets/characters/canonical_busts/nc002.png",
	"nc004":"res://assets/characters/canonical_busts/nc004.png",
	"nc015":"res://assets/characters/canonical_busts/nc015.png",
	"nc051":"res://assets/characters/canonical_busts/nc051.png",
	"nc104":"res://assets/characters/canonical_busts/nc104.png",
	"nc123":"res://assets/characters/canonical_busts/nc123.png",
	"nc146":"res://assets/characters/canonical_busts/nc146.png",
}
const EDGE:=Color("#111523")
const STEEL:=Color("#455263")
const COOL:=Color("#88cfca")
const GLINT:=Color("#ffe6aa")
const PEN:=Color("#343040")
const RUST:=Color("#863e33")
const SEAM:=Color("#fbb873")
const RED:=Color("#fd946c")
const MINT:=Color("#99f0d9")
const JACKETS:=["733e2d","39435f","1f5a63","964c35","68805d","573969","334967","90472d","444257","2a5060","287469"]
const LIPS:=["d89064","97614a","97553e","b36e50","e4af89","b27259","945342","df936a","e4a981","cf8156","a8674a"]
const DEPART:=["WALKED","APPRAISAL_WALKED","APPRAISAL_PAID"]
const SUPPORTED:=["DESK_TRADED","COUNTERED","QUOTE_ACCEPTED","WALKED","APPRAISAL_WALKED","APPRAISAL_PAID","APPRAISAL_RETRY"]
var event:=""
var age:=0.0
var caption:=""
var actor:Dictionary={}
var leaving:=false
var defer_to_book:=false
var freight:Array=[]
var owner_id:=""
var signed_amount:=0
var partial:=false
var lifetime:=0.0
var grip_visit:=""
var grips:Array=[]
var current_idx:=0
var current_x:=481.0
var frame_bob:=0.0
var _sent_away_ordinary_bust:Texture2D=null
var old_idx:=0
var old_x:=481.0
var old_y:=0.0
var ordinary_busts:Dictionary={}

func clear()->void:
	event=""
	actor={}
	freight.clear()
	leaving=false
	defer_to_book=false
	age=0.0
	caption=""
	owner_id=""
	signed_amount=0
	partial=false
	lifetime=0.0
	_sent_away_ordinary_bust=null

func record(d,action:String,args:Dictionary,previous:Dictionary,old_rects:Dictionary,result:Dictionary)->void:
	if not result.get("ok",false):
		if action in ["desk_quote","desk_trade","quote"]:clear()
		return
	var verdict:=str(result.get("code",""))
	if not verdict in SUPPORTED:return
	clear()
	event=verdict
	actor=previous
	owner_id=str(actor.get("id",""))
	var moved:=owner_id!=str(d.visit.get("id",""))
	var appraised:=event in ["APPRAISAL_WALKED","APPRAISAL_PAID"]
	leaving=(event in DEPART and (not appraised or moved)) or (event=="DESK_TRADED" and moved)
	partial=(event=="DESK_TRADED" or appraised) and not moved
	lifetime=.45 if leaving else .92
	defer_to_book=event.begins_with("APPRAISAL") and is_instance_valid(d.folio)
	var receipts:Array=result.get("events",[])
	match event:
		"COUNTERED","QUOTE_ACCEPTED":
			signed_amount=int(receipts[0].price)
			caption=("还价 %d C · 等你答复" if event=="COUNTERED" else "点头同意 %d C · 未结账")%signed_amount
		"APPRAISAL_PAID","APPRAISAL_WALKED","APPRAISAL_RETRY":
			var uid:=str(args.get("uid",""))
			var relevant:Array=([actor.get("item",{})]+actor.get("extra",[])).filter(func(x):return x.get("uid","")==uid)
			if receipts.is_empty() or relevant.size()!=1 or receipts[0].get("uid","")!=uid or receipts[0].get("visit","")!=owner_id:
				clear()
				return
			signed_amount=int(receipts[0].fee)
			caption="正在交还 · 工钱 %d C"%signed_amount if event=="APPRAISAL_PAID" else ("正在收回 · 未付费" if appraised else "摇头 · 等你改估价")
			if appraised:
				freight.append({"item":relevant[0],"start":Vector2(314,266),"wet":{}})
				lifetime=.70

		"WALKED":
			caption="正在拿回 · 未成交" if actor.get("side")=="offers" else "摇头离场 · 未成交"
			for i in old_rects.values():
				if i.origin=="visitor":freight.append(i)
		"DESK_TRADED":
			for rec in receipts:
				signed_amount+=int(rec.credits)
				if rec.direction=="sell" and old_rects.has(rec.uid):freight.append(old_rects[rec.uid])
			caption=("接过货物" if not freight.is_empty() else "收下货款")+" · %d C"%signed_amount
	# Appraisal effects above require a property/revision event from this exact actor.

func before(d,action:String)->Dictionary:
	var result:={}
	if not action in ["desk_quote","desk_trade","quote","decline"]:return result
	var positions:Dictionary=d._objects()
	for id in positions:
		if id not in d.visitors and not d.staged.has(id):continue
		var r:Rect2=positions[id]
		# A provisional slot is just the buyer's proposed destination. When a
		# guest withdraws the actual title, retract it from the original mat.
		if id in d.visitors:r=d._on_mat(d.visitors.find(id),d.visitors.size())
		result[id]={"item":d.items[id].duplicate(true),"start":r.get_center(),"origin":"visitor" if id in d.visitors else "shop","wet":d.v.get("dry",{}).get("vessels",{}).get(id,{}).duplicate(true)}
	return result

func sent_away(d,prior:Dictionary,records:Dictionary)->void:
	# Host._run owns decline, sale bookkeeping, saves, and view reconstruction.
	# Only animate the actual next public revision with no added trade receipt.
	if prior.visit.is_empty() or int(d.v.rev)!=int(prior.rev)+1:return
	if prior.visit.id==d.visit.get("id","") or d.v.cash!=prior.cash:return
	if d.v.get("receipts",[])!=prior.get("receipts",[]):return
	clear()
	actor=prior.visit
	owner_id=actor.id
	event="SENT_AWAY"
	# Keep the previous public cabinet portrait, never the next visitor.
	if actor.get("npc","") in ["nc001","nc051"] and d.v.get("phase","")=="open" and prior.get("day",0)>0 and prior.get("day")==d.v.get("day"):
		_sent_away_ordinary_bust=_ordinary_portrait(prior,actor)
	lifetime=.44
	leaving=true
	caption="送客 · 本次未收付"
	if int(actor.get("units",0))>0:
		caption="送客 · 只退余货" if actor.get("side")=="offers" else "送客 · 前单已结清"
	for rec in records.values():
		if rec.origin=="visitor" and not d.items.has(rec.item.uid):freight.append(rec)

func after_folio()->void:
	if defer_to_book:
		defer_to_book=false
		age=0.0

func advance(d,delta:float)->void:
	if event.is_empty() or defer_to_book:return
	age+=delta
	if age>=lifetime or d.held!="" or d.spinning:clear()
	d.queue_redraw()
	if is_instance_valid(d._stage):d._stage.queue_redraw()

func _active()->bool:return not event.is_empty() and not defer_to_book

func _wardrobe(n:int)->Color:return Color(JACKETS[posmod(n,JACKETS.size())])
func _skin(n:int)->Color:return Color(LIPS[posmod(n,LIPS.size())])

func _stroke(c:CanvasItem,a:Vector2,b:Vector2,col:Color,w:=2.0)->void:
	c.draw_line(a.round(),b.round(),col,w)

func _bar(c:CanvasItem,x:float,y:float,w:float,h:float,col:Color)->void:
	c.draw_rect(Rect2(roundf(x),roundf(y),w,h),col)

func _stud(c:CanvasItem,p:Vector2,r:float,col:Color)->void:
	c.draw_circle(p.round(),r+2,EDGE)
	c.draw_circle(p.round(),r,col)
	_stroke(c,p-Vector2(r*.55,r*.33),p+Vector2(r*.55,-r*.33),col.lightened(.38),2)

func _job(c:CanvasItem,n:int)->void:
	# Anchored at the crown of each existing 96x112 bust, not a new identity.
	match n:
		2: # cistern keeper / graduated gauge pinned to the helmet
			_bar(c,-6,10,13,11,EDGE)
			_bar(c,-4,11,8,8,COOL)
			_stroke(c,Vector2(-38,30),Vector2(-34,59),STEEL,5)
			_stud(c,Vector2(-35,62),7,COOL)
			_stroke(c,Vector2(-38,66),Vector2(-33,59),EDGE,2)
			_stroke(c,Vector2(-38,68),Vector2(-57,100),EDGE,4)
			_stroke(c,Vector2(-37,68),Vector2(-56,100),Color("#559592"),2)
		3: # overhead cable service / paired inspection lenses
			for a in [-1,1]:
				var x:int=a*14
				_bar(c,x-14,27,27,13,EDGE)
				_bar(c,x-12,29,23,8,Color("#34787a"))
				_stroke(c,Vector2(x-10,36),Vector2(x-1,29),COOL)
				_stroke(c,Vector2(x-4,36),Vector2(x+3,30),Color("#6eabab"))
			_stud(c,Vector2(32,33),5,SEAM)
		4: # greenhouse sorting / asymmetrical seed sprig
			_stroke(c,Vector2(-25,36),Vector2(-46,14),Color("#495747"),3)
			for i in range(3):
				var pt:=Vector2(-41+i*6,18+i*6)
				_stroke(c,pt,pt+Vector2(-13,-2),Color("#3c745d"),6)
				_stroke(c,pt,pt+Vector2(-11,-3),Color("#7dbe87"),2)
			_stud(c,Vector2(-28,28),4,SEAM)
		5: # archive listener / earpiece gimbal and boom
			for side in [-1,1]:
				_stud(c,Vector2(35*side,61),9,Color("#9867a6"))
				_stud(c,Vector2(35*side,61),4,COOL)
			_stroke(c,Vector2(37,68),Vector2(31,83),EDGE,5)
			_stroke(c,Vector2(31,83),Vector2(16,88),EDGE,5)
			_stroke(c,Vector2(30,82),Vector2(16,87),STEEL,2)
			_bar(c,10,84,10,8,EDGE)
		6: # pier porter / hat brim and reflective tape
			_bar(c,-35,30,73,7,EDGE)
			_bar(c,-33,30,68,4,Color("#c57843"))
			for i in range(-4,5):_bar(c,i*7-2,28,4,4,GLINT)
			_stud(c,Vector2(-29,64),6,SEAM)
		7: # mess runner / oilcloth scarf and pin
			for side in [-1,1]:
				_stroke(c,Vector2(side*29,95),Vector2(-3,113),RUST,10)
				_stroke(c,Vector2(side*29,94),Vector2(-3,111),SEAM,2)
			_stud(c,Vector2(-5,113),5,GLINT)
		8: # clerk / ornate chain follows the spectator rims
			for k in 9:
				var p:=Vector2(31+sin(float(k)*.35)*6,60+k*4)
				c.draw_circle(p.round(),2,EDGE)
				c.draw_circle(p.round(),1,GLINT)
			_stud(c,Vector2(33,98),4,SEAM)
		9: # aerial technician / tuning fork and insulated terminal
			_stroke(c,Vector2(35,57),Vector2(43,7),EDGE,4)
			_stroke(c,Vector2(36,54),Vector2(43,7),COOL,1)
			_stud(c,Vector2(43,8),3,SEAM)
			_stud(c,Vector2(34,58),7,STEEL)
			_bar(c,30,51,6,12,COOL)

func _torso(s:Control,n:int,x:float,y:float,row:int,tilt:float,wide:float=1.0,ordinary_face:Texture2D=null)->void:
	if ordinary_face:
		s.draw_set_transform(Vector2(x,y+39),tilt,Vector2(wide,1))
		s.draw_texture_rect(ordinary_face,Rect2(-72,4,152,159),false,Color("#060b1666"))
		s.draw_texture_rect(ordinary_face,Rect2(-76,0,152,159),false)
		s.draw_set_transform(Vector2.ZERO)
	Craft.ledge(s)

func _arm(s:Control,n:int,start:Vector2,end:Vector2,side:int)->void:
	var cloth:=_wardrobe(n)
	var ray:=end-start
	var across:=ray.normalized().orthogonal() * side
	# The wrist can cross behind the shoulder during a bottle handover.
	# Keep elbow samples strictly inside the projected arm span even there.
	if ray.length()<8.0:
		s.draw_circle(start,17.0,EDGE)
		s.draw_circle(start,14.0,cloth)
		return
	var offset:=Vector2(side*8,-3).dot(across)
	var bend:=start.lerp(end,.54)+across*clampf(offset,-ray.length()*.18,ray.length()*.18)
	var pts:=PackedVector2Array([start+across*10,start-across*17,bend-across*18,end-across*13,end+across*13,bend+across*18])
	s.draw_colored_polygon(pts,EDGE)
	var inner:=PackedVector2Array([start+across*9,start-across*14,bend-across*15,end-across*10,end+across*10,bend+across*15])
	s.draw_colored_polygon(inner,cloth)
	_stroke(s,start-across*10,bend-across*13,cloth.lightened(.29),4)
	_stroke(s,bend-across*13,end-across*8,cloth.lightened(.22),3)
	_stroke(s,bend+across*11,end+across*8,cloth.darkened(.34),5)
	for j in 3:
		var tuck:=bend+Vector2(0,j*6-5)
		_stroke(s,tuck-across*7,tuck+across*8+Vector2(0,3),cloth.darkened(.27),2)
	var stud:=end-ray.normalized()*8
	_stroke(s,stud-across*14,stud+across*14,EDGE,10)
	_stroke(s,stud-across*13,stud+across*13,Color("#895849"),6)
	_stroke(s,stud-across*12-Vector2(0,2),stud+across*12-Vector2(0,2),SEAM,2)
	_stud(s,stud-across*7,2,GLINT)

func _palm(c:CanvasItem,pt:Vector2,n:int,side:int,front:bool,wide:=0.0)->void:
	# Two transparent layers: palm heel behind the parcel, thumb and three
	# fingertips in front. Face, cuticle and seam remain opaque at small sizes.
	var ochre:=_skin(n)
	var leather:=ochre.darkened(.32)
	var shift:=Vector2(float(side),0)
	if not front:
		var back:=pt+Vector2(0,8)
		c.draw_circle(back.round(),14,EDGE)
		c.draw_circle(back.round(),12,ochre.darkened(.15))
		_stroke(c,pt+shift*6,pt+shift*7+Vector2(0,17),leather,6)
		_stroke(c,pt-shift*6,pt-shift*7+Vector2(0,14),ochre.lightened(.22),3)
		return
	for i in 3:
		var k:=pt+Vector2(side*(6+i*3),8+i*5)
		var bend:=k+Vector2(-side*(4+wide*3),8-i*2)
		var end:=bend-shift*(10-i*2+wide*3)
		for pair in [[EDGE,7],[ochre,5]]:
			_stroke(c,k,bend,pair[0],pair[1])
			_stroke(c,bend,end,pair[0],pair[1])
			c.draw_circle(bend.round(),float(pair[1])*.5,pair[0])
		_stroke(c,bend-Vector2(0,1),end-Vector2(0,1),ochre.lightened(.24),1)
		_stroke(c,k+Vector2(0,3),k-shift*2+Vector2(0,4),leather,1)
	var root:=pt+Vector2(-side*4,7)
	var mid:=root+Vector2(-side*7,4)
	var tip:=root+Vector2(-side*(13+wide*2),5)
	for pair in [[EDGE,9],[ochre,6]]:
		_stroke(c,root,mid,pair[0],pair[1])
		_stroke(c,mid,tip,pair[0],pair[1])
		c.draw_circle(tip.round(),float(pair[1])*.5,pair[0])
	_stroke(c,tip+Vector2(0,-1),tip+Vector2(side*4,-1),ochre.lightened(.43),2)

func _height(i:Dictionary)->float:
	return 22.0 if i.get("def","") in ["bottled_water","sun_pear","ration_pack","rain_bell"] else 14.0

func _standing(s:Control,d,n:int,x:float,y:float,phase:float)->void:
	var walking:bool=d.arriving and not d.visitors.is_empty() and phase<.997
	var offer:=event=="COUNTERED" or event=="APPRAISAL_RETRY"
	var respond:=_active() and not leaving
	var release:=smoothstep(.59,.96,phase)
	var poses:Dictionary=d._objects() if walking else {}
	for side in [-1,1]:
		var anchor:=Vector2(x,y)+Craft.anchor(n,side)
		var rest:=Vector2(x+side*72,183+y)
		if respond and partial and not freight.is_empty() and age<.35 and (side==-1 or freight.size()>1):
			var outbound_step:=age/.42
			var row:Dictionary=freight[0] if side<0 else freight.back()
			var point:Vector2=row.start.lerp(Vector2(481+side*35,181),smoothstep(.12,.64,outbound_step))
			var reach:=point+Vector2(side*18,-_height(row.item))
			var wrist:=rest.lerp(reach,smoothstep(0,.15,outbound_step)*(1.0-smoothstep(.61,.78,outbound_step)))
			_arm(s,n,anchor,wrist,side)
			if outbound_step<.75:
				_palm(s,wrist,n,side,false)
				grips.append([wrist,n,side,0.0])
		elif walking:
			var uid:String=d.visitors[0] if side<0 else d.visitors.back()
			var c:Vector2=poses.get(uid,Rect2()).get_center()
			var item:Dictionary=d.items[uid]
			var narrow:bool=item.def in ["bottled_water","raw_water","sun_pear","ration_pack","rain_bell"]
			var wrist:=c+Vector2(side*(18 if narrow else 26),-_height(item))
			var point:=wrist.lerp(rest,release).round()
			_arm(s,n,anchor,point,side)
			if release<.78:
				_palm(s,point,n,side,false)
				grips.append([point,n,side,1.0 if not narrow else 0.0])
		elif respond and side==1 and (event in ["COUNTERED","QUOTE_ACCEPTED","APPRAISAL_RETRY"] or (partial and freight.is_empty())):
			var t:=sin(PI*minf(age/.67,1.0))
			var hand:=rest.lerp(Vector2(x+94,133 if offer else 155),t).round()
			_arm(s,n,anchor,hand,side)
			if t>.1:
				s.draw_set_transform(hand,0.55 if offer else .21)
				var skin:=_skin(n)
				_stroke(s,Vector2(0,1),Vector2(1,-15),EDGE,23)
				_stroke(s,Vector2(0,0),Vector2(1,-15),skin,18)
				for k in 4:
					var root:=Vector2(8-k*5,-12)
					var ex:=root+Vector2((1.5-k)*2,-(14 if offer or k==3 else 5)-k%3*2)
					_stroke(s,root,ex,EDGE,7)
					_stroke(s,root,ex,skin,5)
				_stroke(s,Vector2(-6,-3),Vector2(-17,-14),EDGE,8)
				_stroke(s,Vector2(-6,-3),Vector2(-17,-14),skin.lightened(.15),5)
				s.draw_set_transform(Vector2.ZERO)
		else:
			_arm(s,n,anchor,rest,side)

func _trip()->float:
	return clampf(age/lifetime,0,1)

func _departing()->bool:
	return _active() and leaving and _trip()<.88

func _outgoing(s:Control,d)->void:
	var phase:=_trip()
	var outbound:=smoothstep(.38,.89,phase)
	var span:=smoothstep(.12,.64,phase)
	var original:=event.begins_with("APPRAISAL")
	var approach:=smoothstep(0,.14,phase)
	old_x=roundf(481.0-100.0*outbound-(57.0 if original else 0.0))
	old_y=roundf(5*sin(phase*PI))+11*outbound
	old_idx=int(s.indices.get(actor.get("npc",""),7))
	var accepted:=event in ["DESK_TRADED","APPRAISAL_PAID"]
	var head:=.062 if accepted else -.115
	var old_key:String=actor.get("npc","")
	if s.people.has(old_key) and phase<.45:s.people[old_key].react(1 if accepted else -1,.48)
	var ordinary_face:Texture2D=s.bust(old_key)
	_torso(d,old_idx,old_x,old_y,2 if accepted else 0,(head-.08*outbound)*sin(phase*PI),1-.25*outbound,ordinary_face)
	for side in [-1,1]:
		var a:=Vector2(old_x,old_y)+Craft.anchor(old_idx,side)
		var r:=Vector2(old_x+side*64,184+old_y)
		if freight.is_empty() or (freight.size()==1 and side==1) or phase>.75:
			_arm(d,old_idx,a,r,side)
			continue
		var row:Dictionary=freight[0] if side<0 else freight.back()
		var destination:=Vector2(old_x+side*35,181+old_y)
		var start:Vector2=row.start
		var base:Vector2=start.lerp(destination,span)
		# Intake from the bay first passes the ledge, not an impossibly long arm.
		var hand_slot:=base+Vector2(side*17,-_height(row.item))
		hand_slot.y=minf(hand_slot.y,270.0)
		hand_slot.x=clampf(hand_slot.x,old_x-120.0,old_x+120.0)
		var wrist:=r.lerp(hand_slot,approach)
		_arm(d,old_idx,a,wrist,side)
		_palm(d,wrist,old_idx,side,false)
		grips.append([wrist,old_idx,side,0.0])

func fixed_ferry_portrait(d,visit_id:String)->Texture2D:
	if not visit_id.is_empty() and visit_id==d.ferry_portrait_visit:return FERRY_FACE
	return null

# Not a visitor selector. A missing or rejected public projection always renders the legacy path.
static func ordinary_portrait_id(public_state:Dictionary,shown:Dictionary)->String:
	if public_state.get("npc_roster","")!=ORDINARIES_ROSTER or public_state.get("phase","")!="open":return ""
	var active:Variant=public_state.get("visit",{})
	if not active is Dictionary:return ""
	var session:Variant=shown.get("id")
	var npc:Variant=shown.get("npc")
	if not session is String or session.is_empty() or not npc is String:return ""
	if active.get("id")!=session or active.get("npc")!=npc or not ORDINARIES_BUSTS.has(npc):return ""
	for visit in [active,shown]:
		if visit.get("side","")!="seeks":return ""
		for marker in ["ticket","commission","registry","second_bottle","vendor"]:
			if visit.has(marker):return ""
	return npc

func _ordinary_portrait(public_state:Dictionary,shown:Dictionary)->Texture2D:
	var npc:=ordinary_portrait_id(public_state,shown)
	if npc.is_empty():return null
	if not ordinary_busts.has(npc):
		var path:String=ORDINARIES_BUSTS[npc]
		var frame:Texture2D=null
		if ResourceLoader.exists(path,"Texture2D"):
			frame=ResourceLoader.load(path,"Texture2D") as Texture2D
			if frame!=null and frame.get_size()!=Vector2(96,112):frame=null
		# A broken or omitted asset can never prevent the legacy portrait rendering.
		ordinary_busts[npc]=frame
	return ordinary_busts[npc] as Texture2D

func frame(s:Control,d)->void:
	grips.clear()
	var person:Dictionary=s.visit
	# Exactly one visit owns all visible hands on each camera frame.
	# A new business may already be committed beneath this presentation.
	if _departing():
		grip_visit=owner_id
		_outgoing(s,d)
		return
	grip_visit=str(person.get("id",""))
	if person.is_empty() or d.pending_visit!="":return
	var p:float=s.p
	var tick:int=s.tick
	var entrance:=1.0-p
	if not person.is_empty():
		var n:=int(s.indices.get(person.get("npc",""),7))
		current_idx=n
		var mood:=int(person.get("bond",0))
		var pose:=_active() and not leaving
		var pulse:=sin(PI*clampf(age/.63,0,1)) if pose else 0.0
		var disagreement:=event in ["COUNTERED","APPRAISAL_RETRY"]
		var sway:=4*sin(age*17)*pulse if disagreement else 0.0
		var row:=1 if (tick+n*7)%53<2 else (2 if p<.82 or (mood>0 and tick%81<9) else 0)
		if pose:row=0 if disagreement else 2
		current_x=481+roundf(91*entrance*entrance+sway)
		frame_bob=roundf(9*entrance+(1 if tick%49>27 else 0)+pulse*(1 if disagreement else 6))
		var tilt:=pulse*(-.075 if disagreement else .026)
		_torso(d,n,current_x,frame_bob,row,tilt,1.0,s.bust(person.get("npc","")))
		_standing(d,d,n,current_x,frame_bob,p)
	# Foreground glass, then the edges of the real aperture.
	for x in [301,622]:
		_stroke(d,Vector2(x,108),Vector2(x+26,71),Color("#b2e2e231"),2)
		_stroke(d,Vector2(x+3,115),Vector2(x+30,76),Color("#b2e2e21d"),1)
	_stroke(d,Vector2(299,212),Vector2(372,212),Color("#ffe0b967"),2)
	_stroke(d,Vector2(600,212),Vector2(664,212),Color("#ffe0b967"),2)

func hide_incoming()->bool:
	return _departing() or (defer_to_book and leaving)

func cover_dialog()->bool:
	return _departing() or (_active() and partial and not freight.is_empty() and age<.36)

func _release(d)->void:
	if not _active() or freight.is_empty():return
	var phase:=_trip() if leaving else age/.42
	if phase>=.78:return
	var span:=smoothstep(.12,.64,phase)
	var j:=0
	for rec in freight:
		# In a full basket the middle parcel follows the centre, not the
		# right hand. Never overlay copies of stock with a visible owner.
		var side:=-1 if j==0 else (0 if freight.size()==3 and j==1 else 1)
		j+=1
		if d.items.has(rec.item.uid):continue
		var start:Vector2=rec.start
		var anchor:=Vector2(old_x,old_y+181) if leaving else Vector2(481,181)
		var pos:=start.lerp(anchor+Vector2(side*35,0),span)
		var n:=lerpf(65,47,span)
		if rec.wet.is_empty():
			d._tile(rec.item,Rect2(pos-Vector2(n*.5,n*.5),Vector2(n,n)),d._turn(rec.item))
		else:d.inlet._vial(d,pos,rec.wet,.87-span*.35,0.0)

func over(d)->void:
	if is_instance_valid(d.folio):return
	_release(d)
	var visible_visit:String=owner_id if _departing() else str(d.visit.get("id",""))
	if grip_visit==visible_visit:
		for part in grips:
			_palm(d,part[0],part[1],part[2],true,part[3])
	if _active() and not caption.is_empty() and not (leaving and _trip()>.8):
		var warm:=event in ["COUNTERED","WALKED","APPRAISAL_RETRY","APPRAISAL_WALKED"]
		var x:=314
		var w:=332
		if cover_dialog():
			# Keep the signed line out of the parcel path.
			x=314;w=332
			_bar(d,x,26,w,21,EDGE)
			_bar(d,x,26,4,21,RED if warm else MINT)
			d._words(caption,x+4,42,w-8,14,RED if warm else MINT)
		else:
			_bar(d,x+4,179,w-8,18,Color("#2c1e22") if warm else Color("#103334"))
			d._words(caption,x+4,194,w-8,15,RED if warm else MINT)

func in_transit()->String:
	# Purely temporary wording; the simulation and receipt are final already.
	if not _departing():return ""
	match event:
		"APPRAISAL_PAID":return "工钱已付，正在交还原件。"
		"APPRAISAL_WALKED":return "估价未获认可，正在交还原件。"
		"SENT_AWAY","WALKED":
			if freight.is_empty():return "客人正在离开。"
			var count:String=["","一","两","三"][mini(3,freight.size())]
			return "客人正在拿回"+count+"件货物。"
	return ""
