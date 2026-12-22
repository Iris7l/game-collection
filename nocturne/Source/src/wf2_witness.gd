extends RefCounted
## Evidence-only warehouse custody. No market/catalog/feed definition.
const DEF:="wf2_press_witness"
const SOURCE=preload("res://src/wf1_sample.gd")
const D=preload("res://src/dry_works.gd")

static func archive(s:Dictionary)->Dictionary:
	var row:Variant=s.get("wf3_first",{})
	return row if row is Dictionary else {}

static func first_piece(s:Dictionary)->Dictionary:
	var p:Variant=archive(s).get("piece",{})
	return p if p is Dictionary else {}

static func by_uid(s:Dictionary,id:Variant)->Dictionary:
	if not title_is_present(id):return {}
	var old:=first_piece(s)
	if old.get("uid")==id:return old
	var p:Variant=s.get("wf2_piece",{})
	return p if p is Dictionary and p.get("uid")==id else {}

static func title_is_present(id:Variant)->bool:
	return SOURCE.title_id(id)

static func titles(s:Dictionary)->Array:
	var accepted:Array=[]
	var old:=first_piece(s)
	var p:Variant=s.get("wf2_piece",{})
	if SOURCE.title_id(old.get("uid")):accepted.append(old.uid)
	if p is Dictionary and SOURCE.title_id(p.get("uid")):accepted.append(p.uid)
	return accepted

static func all_stocks(s:Dictionary)->Array:
	var out:Array=[]
	var first:=stock(first_piece(s))
	var active:=stocks(s)
	if not first.is_empty():out.append(first)
	if not active.is_empty():out.append(active)
	return out

static func stocks(s:Dictionary)->Dictionary:
	return stock(s.get("wf2_piece",{}))

static func stock(p:Variant)->Dictionary:
	if not p is Dictionary or p.get("state")!="stored" or not p.get("slot") is Dictionary:return {}
	var z:Dictionary=p.slot
	if not SOURCE.title_id(p.get("uid")):return {}
	if not D._int(z.get("bay"),0,2) or not D._int(z.get("x"),0,7) or not D._int(z.get("y"),0,3):return {}
	return {"uid":p.uid,"def":DEF,"name":"压制留样片","en":"Press witness tile","description":"只做封杯留样；不可出售、委托或投料。","category":"evidence","condition":"","bay":int(z.bay),"x":int(z.x),"y":int(z.y),"w":1,"h":1,"rot":0,"rotated":false,"wf2_custody":true}

static func project(s:Dictionary)->Dictionary:
	var p:Dictionary=s.get("wf2_piece",{})
	return {"status":str(p.get("state","")),"uid":str(p.get("uid","")),"cup":str(p.get("cup","")),"stock":stocks(s),"stock_rows":all_stocks(s)}

static func valid(s:Dictionary)->bool:
	if s.has("wf3_first"):
		var frozen:=archive(s)
		if frozen.size()!=3 or not frozen.get("cup") is Dictionary or not frozen.get("piece") is Dictionary:return false
		if not SOURCE.cup_valid(frozen.cup,int(s.day),int(s.serial)) or not pair_ok(s,frozen.piece,frozen.cup) or frozen.piece.state!="stored":return false
		if not D._int(frozen.cup.wet_rev,2,int(s.get("dry",{}).get("rev",0))):return false
		if not SOURCE.proof_ok(frozen.get("next_source"),int(s.day)):return false
		var q:Dictionary=frozen.next_source
		if num(q.uid)<=num(frozen.piece.uid) or num(q.uid)>int(s.serial) or int(q.day)<int(frozen.piece.day):return false
		if s.has("wf1_cup") and s.wf1_cup.get("source")!=q:return false
		if s.get("wf2_piece",{}).get("uid")==frozen.piece.uid:return false
	if not s.has("wf2_piece"):return true
	return pair_ok(s,s.wf2_piece,s.get("wf1_cup",{}))

static func num(uid:String)->int:
	return int(uid.substr(1))

static func pair_ok(s:Dictionary,p:Variant,anchor:Dictionary)->bool:
	if not p is Dictionary or p.size()!=6 or not p.get("state") in ["pending","stored"]:return false
	var dry:Dictionary=s.get("dry",{})
	if anchor.is_empty() or p.get("cup")!=anchor.get("id") or not p.get("rig") is String or not dry.get("machines",{}).has(p.rig):return false
	if not SOURCE.title_id(p.get("uid")) or p.uid in [anchor.source.uid,anchor.vessel,anchor.filter]:return false
	var serial:=int(p.uid.substr(1))
	if p.uid!="i%07d"%serial or serial>int(s.serial) or serial<=int(str(anchor.source.uid).substr(1)):return false
	if not D._int(p.get("day"),int(anchor.day),int(s.day)):return false
	if not p.get("slot") is Dictionary:return false
	if p.state=="pending":return p.slot.is_empty()
	if p.slot.size()!=3:return false
	return D._int(p.slot.get("bay"),0,int(s.bays)-1) and D._int(p.slot.get("x"),0,7) and D._int(p.slot.get("y"),0,3)

static func referenced(s:Dictionary,a:Dictionary)->bool:
	if a.get("item")==DEF or a.get("sku")==DEF or a.get("def")==DEF:return true
	var raw:Variant=a.get("basket",{})
	var ids:Variant=a.get("uids",[])
	for id in titles(s):
		for key in ["uid","sample_uid","bag_uid","source_uid","vessel_uid","insert","from","to","vessel","filter","target_uid"]:
			if a.get(key)==id:return true
		if (raw is Dictionary and raw.has(id)) or (ids is Array and id in ids):return true
	return false
