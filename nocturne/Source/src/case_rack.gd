extends RefCounted
## Game-only compartment titles and fictional workshop seal cards.
const Ops=preload("res://src/operations.gd")
const ISSUER:="tideladder_workshop"
const TRAY:=Rect2i(0,0,4,2)
const STOP:=Rect2i(3,0,1,1)
const MAX_NUMBER:=9999999

static func ensure(s:Dictionary)->void:
	if s.has("case_ledger"):return
	s["case_ledger"]={"next_card":1,"cards":{},"boxes":{},"staged":""}
	for fam in ["dock","relay"]:
		for n in range(int(s.exp.ops.keys[fam])):
			mint(s.case_ledger,fam,"legacy_locker",int(s.exp.ops.seen_keys[fam]),0)

static func mint(l:Dictionary,fam:String,source:String,d:int,cost:int)->String:
	if int(l.next_card)>=MAX_NUMBER:return ""
	var k:="k%07d"%int(l.next_card)
	l.next_card+=1
	l.cards[k]={"key_uid":k,"family":fam,"issuer":ISSUER,"source":source,"day":d,"cost":cost}
	return k

static func legacy_consume(l:Dictionary,fam:String)->bool:
	var keys:Array=l.cards.keys()
	keys.sort()
	for uid in keys:
		if l.cards[uid].family!=fam:continue
		l.cards.erase(uid)
		return true
	return false

static func uid_number(k:Variant,prefix:String)->int:
	if not k is String or not k.begins_with(prefix) or k.length()!=8 or not k.substr(1).is_valid_int():return -1
	var n:=int(k.substr(1))
	return n if n>0 and k==prefix+("%07d"%n) else -1

static func _shape(def:Dictionary,turn:int)->Vector2i:
	var v:=Vector2i(int(def.get("w",1)),int(def.get("h",1)))
	return v if turn%2==0 else Vector2i(v.y,v.x)

static func _place_for(def:Dictionary,occ:Array)->Dictionary:
	for y in range(TRAY.size.y):
		for x in range(TRAY.size.x):
			for turn in [0,1]:
				var r:=Rect2i(Vector2i(x,y),_shape(def,turn))
				if not TRAY.encloses(r) or r.intersects(STOP) or occ.any(func(o):return r.intersects(o)):continue
				occ.append(r)
				return {"x":x,"y":y,"turn":turn}
	return {}

static func enroll(s:Dictionary,id:String,defs:Dictionary,source:String,cost:int)->bool:
	var existing:Dictionary=s.exp.ops.crates.get(id,{})
	var l:Dictionary=s.case_ledger
	if existing.is_empty():return false
	if l.boxes.has(id):return true
	var spec:Dictionary=Ops.CRATES[existing.kind]
	var remaining:Dictionary=existing.contents.duplicate()
	var chosen:Array=[]
	var base:Array=spec.base.keys()
	base.sort()
	# A source-locked full box has its known fixed component first, original sampled component second.
	for sku in base:
		for _n in range(mini(int(remaining.get(sku,0)),int(spec.base[sku]))):
			chosen.append(sku)
			remaining[sku]-=1
	var ids:=remaining.keys()
	ids.sort()
	for sku in ids:
		for _n in range(int(remaining[sku])):chosen.append(sku)
	var box:={"crate_id":id,"family":existing.kind,"source":source,"source_day":s.day,"cost":cost,
		"layout":1,"source_id":source+"/"+id,"children":[],"opening":{}}
	if existing.open:
		box.opening={"opening_id":"legacy-open/"+id,"source":"legacy_open","key_uid":""}
	var occ:Array=[]
	for sku in chosen:
		var slot:=_place_for(defs.get(sku,{}),occ)
		if slot.is_empty():return false
		var ref:="%s/%s%02d"%[id,"p" if source=="supplier" else "l",box.children.size()+1]
		box.children.append({"child_ref":ref,"sku":sku,"tray":slot,"state":"in_box","title_uid":""})
	l.boxes[id]=box
	existing["physical_case"]=true
	return true

static func child(box:Dictionary,ref:Variant)->Dictionary:
	if not ref is String:return {}
	for item in box.children:
		if item.child_ref==ref:return item
	return {}

static func layer(s:Dictionary,defs:Dictionary)->Dictionary:
	var l:Dictionary=s.get("case_ledger",{})
	if l.is_empty():return {"staged":"","cards":[],"boxes":[],"tray":{"w":4,"h":2,"blocked":[3,0]}}
	var rows:Array=[]
	# Read-only handles for previously claimed originals on this live bench.
	# Use actual warehouse ownership, not SKU, hidden provenance, or receipt history.
	var owned:Dictionary={}
	var life_phase:String=str(s.get("exp",{}).get("life",{}).get("phase",""))
	if s.get("strict_day",false) and s.get("phase","")=="settled" and life_phase in ["prep","closed_prep"]:
		var dry:Dictionary=s.get("dry",{})
		for i in s.get("items",[]):
			if i.has("pile") or i.get("reserved",false) or i.uid in s.get("display",[]):continue
			if dry.get("vessels",{}).has(i.uid) or dry.get("filters",{}).has(i.uid):continue
			owned[i.uid]=i.def
	var cards:Array=l.cards.values().duplicate(true)
	cards.sort_custom(func(a,b):return a.key_uid<b.key_uid)
	var ids:Array=l.boxes.keys()
	ids.sort()
	for id in ids:
		var b:Dictionary=l.boxes[id]
		var underlying:Dictionary=s.exp.ops.crates[id]
		var spec:Dictionary=Ops.CRATES[b.family]
		var status:="sealed" if not underlying.open else ("open_empty" if underlying.contents.is_empty() else "open")
		var visible:={"crate_id":id,"family":b.family,"source":b.source,"paint":b.family,"need_family":spec.key,
			"layout":b.layout,"source_id":b.source_id,"status":status,"children":[],"sealed_return":int(spec.resale) if status=="sealed" else 0,
			"paid":b.cost,"opening":b.opening.duplicate(true)}
		if status!="sealed":
			for row in b.children:
				if row.state!="out":
					var view:Dictionary=row.duplicate(true)
					view.erase("stored")
					var dims:=_shape(defs[row.sku],0)
					view["width"]=dims.x
					view["height"]=dims.y
					visible.children.append(view)
				elif id==l.staged and owned.has(row.title_uid) and owned[row.title_uid]==row.sku:
					var dims:=_shape(defs[row.sku],0)
					if not visible.has("returnable"):visible["returnable"]=[]
					visible.returnable.append({"crate_id":id,"title_uid":row.title_uid,"child_ref":row.child_ref,
						"sku":row.sku,"tray":row.tray.duplicate(true),"width":dims.x,"height":dims.y})
		rows.append(visible)
	return {"staged":l.staged,"cards":cards,"boxes":rows,"tray":{"w":4,"h":2,"blocked":[3,0]}}

static func reserve(l:Dictionary)->Array:
	var list:Array=[]
	for b in l.get("boxes",{}).values():
		for item in b.children:
			if item.state=="stored":list.append(item.title_uid)
	return list

static func check(s:Dictionary,defs:Dictionary)->bool:
	var ops:Dictionary=s.get("exp",{}).get("ops",{})
	if not s.has("case_ledger"):
		return ops.get("crates",{}).values().all(func(b):return not b.get("physical_case",false))
	var l:Variant=s.case_ledger
	if ops.is_empty() or not l is Dictionary or not l.get("cards") is Dictionary or not l.get("boxes") is Dictionary or not l.get("staged") is String:return false
	if not l.get("next_card") is int or l.next_card<1 or l.next_card>MAX_NUMBER:return false
	if not l.staged.is_empty() and not l.boxes.has(l.staged):return false
	var card_counts:={"dock":0,"relay":0}
	var card_ids:={}
	for key in l.cards:
		var e:Variant=l.cards[key]
		var n:=uid_number(key,"k")
		if not e is Dictionary or n<1 or n>=l.next_card or e.get("key_uid")!=key or not card_counts.has(e.get("family")) or e.get("issuer")!=ISSUER:return false
		if not e.get("day") is int or e.day<1 or e.day>s.day or not e.get("cost") is int:return false
		if e.get("source")=="legacy_locker":
			if e.cost!=0:return false
		elif e.get("source")!="supplier" or e.cost<1:return false
		card_counts[e.family]+=1
		card_ids[key]=true
	if card_counts!=ops.keys:return false
	var assigned:={}
	for id in ops.crates:
		if ops.crates[id].get("physical_case",false)!=l.boxes.has(id):return false
	for id in l.boxes:
		if not ops.crates.has(id):return false
		var legacy:Dictionary=ops.crates[id]
		var b:Variant=l.boxes[id]
		if not b is Dictionary or b.get("crate_id")!=id or b.get("family")!=legacy.kind or b.get("layout")!=1 or not b.get("children") is Array or not b.get("opening") is Dictionary:return false
		if not b.get("source_day") is int or b.source_day<1 or b.source_day>s.day or not b.get("cost") is int:return false
		if b.get("source_id")!=str(b.get("source",""))+"/"+id:return false
		if b.get("source")=="supplier":
			if b.cost<1 or b.children.size()!=2:return false
		elif b.get("source")!="legacy_rack" or b.cost!=0 or b.children.is_empty() or b.children.size()>2:return false
		if legacy.open==b.opening.is_empty():return false
		if legacy.open:
			var o:Dictionary=b.opening
			if o.get("source")=="legacy_open":
				if b.source!="legacy_rack" or o.get("opening_id")!="legacy-open/"+id or o.get("key_uid")!="":return false
			else:
				var key:=uid_number(o.get("key_uid"),"k")
				if o.get("source")!="physical" or o.get("opening_id")!="open/"+id or o.get("family")!=b.family or not o.get("card_source") in ["legacy_locker","supplier"] or not o.get("day") is int or o.day<b.source_day or o.day>s.day or key<1 or key>=l.next_card or card_ids.has(o.key_uid):return false
				card_ids[o.key_uid]=true
		var count:={}
		var occ:Array=[]
		var section:Dictionary=Ops.CRATES[b.family]
		var promised:={}
		for n in range(b.children.size()):
			var row:Variant=b.children[n]
			if not row is Dictionary or not defs.has(row.get("sku")) or row.get("child_ref")!="%s/%s%02d"%[id,"p" if b.source=="supplier" else "l",n+1] or not row.get("tray") is Dictionary:return false
			if not (section.base.has(row.sku) or row.sku in section.pool):return false
			promised[row.sku]=int(promised.get(row.sku,0))+1
			if promised[row.sku]>int(section.base.get(row.sku,0))+1:return false
			var p:Dictionary=row.tray
			if not p.get("turn") is int or p.turn not in [0,1] or not p.get("x") is int or not p.get("y") is int:return false
			var r:=Rect2i(Vector2i(p.x,p.y),_shape(defs[row.sku],p.turn))
			if not TRAY.encloses(r) or r.intersects(STOP) or occ.any(func(other):return r.intersects(other)):return false
			occ.append(r)
			if row.get("state")=="in_box":
				if row.get("title_uid")!="" or row.has("stored"):return false
			else:
				var xu:=uid_number(row.get("title_uid"),"i")
				if not legacy.open or xu<1 or xu>s.serial or assigned.has(row.title_uid) or not row.get("state") in ["out","stored"]:return false
				assigned[row.title_uid]=true
				if row.state=="stored":
					var stored:Variant=row.get("stored")
					if not stored is Dictionary or stored.get("uid")!=row.title_uid or stored.get("def")!=row.sku:return false
				elif row.has("stored"):return false
			if row.state!="out":count[row.sku]=int(count.get(row.sku,0))+1
		if count!=legacy.contents:return false
	return true
