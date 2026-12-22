extends RefCounted
## Two explicit, optional counter visits. Soft promise only; shop stock remains free.
const SIDE:="familiar_return"
const NPC:="jiang_lan"
const PERSON:="resident/jiang_lan"
const SKU:="ration_pack"
const FIRST:=2
const RETURN:=3
const LIMIT:=200
const FIRST_VISIT:="courtesy.d002.jl"
const RETURN_VISIT:="courtesy.d003.jl"

static func docket(s:Dictionary)->String:
	return "JL-RETURN-%s"%str(s.seed)

static func booth(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and s.phase=="open" and int(s.visits_left)==0 and int(s.last_closed)==int(s.day)-1 and s.get("exp",{}).get("life",{}).get("phase")=="open" and s.get("exp",{}).get("visits",{}).get("active","")==""

static func _row(s:Dictionary,price:int,basis:int)->Dictionary:
	return {"id":docket(s),"person":PERSON,"opened":FIRST,"due":RETURN,"anchor":price,"basis_bp":basis,"stage":"first","uid":"","choice":"","receipt":{}}

static func actor(s:Dictionary,second:bool)->Dictionary:
	return {"id":RETURN_VISIT if second else FIRST_VISIT,"npc":NPC,"display":"江阑","side":SIDE,"item":{},"want":"","round":0,"agreed":0,"quote":1,"budget":0,"quote_uid":"","familiar_case":docket(s),"person_id":PERSON,"line":"上次约的是原来那包。它还在的话，我们再成交。" if second else "下个班次我还会来。你可以先留个价，也可以不约。"}

static func item(s:Dictionary,uid:String)->Dictionary:
	if uid=="" or uid in s.get("display",[]):return {}
	# Only live ordinary stock, not a hidden child in an open crate or a vendor title.
	# The app never scans private containers to find a substitute.
	var dry:Dictionary=s.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return {}
	for i in s.items:
		if i.uid==uid and i.def==SKU and not i.has("pile") and not i.get("reserved",false) and not i.has("amber_ticket"):
			if int(i.get("x",-1))>=0 and int(i.get("y",-1))>=0 and int(i.get("bay",0))>=0:return i
	return {}

static func _price(s:Dictionary,r:Dictionary)->int:
	return mini(LIMIT,int(r.anchor)+(5 if r.choice=="counter" and posmod(int(s.seed),3)!=0 else 0))

static func _receipt(s:Dictionary,r:Dictionary)->Dictionary:
	return {"uid":r.uid,"def":SKU,"npc":NPC,"direction":"sell","credits":_price(s,r),"day":RETURN,"followup":r.id}

static func availability(s:Dictionary,prior:bool)->String:
	if prior or not booth(s) or not s.visit.is_empty():return ""
	var r:Dictionary=s.get("familiar_return",{})
	if int(s.day)==FIRST and r.is_empty():return "invite_first"
	if int(s.day)==RETURN and r.get("stage")=="booked":return "invite_return"
	return ""

static func project(s:Dictionary,prior:bool)->Dictionary:
	var waiting:=availability(s,prior)
	var r:Dictionary=s.get("familiar_return",{})
	if waiting!="":
		return {"state":waiting,"person":PERSON,"case_id":docket(s),"visit_id":FIRST_VISIT if waiting=="invite_first" else RETURN_VISIT}
	if s.visit.get("side")!=SIDE or not r.get("stage","") in ["first","return"]:return {}
	var q:Dictionary={"state":r.stage,"person":PERSON,"case_id":r.id,"visit_id":s.visit.id,"uid":r.uid}
	if r.stage=="first":q["anchor"]=r.anchor
	else:
		q["missing"]=item(s,r.uid).is_empty()
		if not q.missing:q["price"]=_price(s,r)
	return q

# Only used on the display side. The original stored actor/line stay intact for
# real historical JLR2 reads and cannot become an authority from rendered text.
static func words(state_name:String,missing:bool,en:bool)->String:
	if state_name=="first":return "First shift done? Got a meal pack?" if en else "上一班总算过了。还有热食吗？"
	if state_name=="booked":return "I'll ask tomorrow. You can still sell it." if en else "我明儿来问。有人买，你照常卖。"
	if missing:return "Can’t get that pack? No need for another." if en else "那包拿不出来就算了，不用换。"
	return "Yesterday's pack. Let's see the price." if en else "就昨天那包。摆上来看看价。"

static func _ok(code:String,amount:int=0)->Dictionary:
	return {"ok":true,"code":code,"amount":amount}

static func _no(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func act(s:Dictionary,action:String,a:Dictionary,prior:bool,anchor:int,basis:int)->Dictionary:
	if a.get("case_id")!=docket(s):return _no("FAMILIAR_WRONG_CASE")
	var r:Dictionary=s.get("familiar_return",{})
	if action=="familiar_enter":
		if a.get("visit")!="":return _no("FAMILIAR_WRONG_VISIT")
		var next:=availability(s,prior)
		if next=="invite_first":
			if anchor<1 or anchor>LIMIT or a.get("expected_visit")!=FIRST_VISIT:return _no("FAMILIAR_NOT_DUE")
			s["familiar_return"]= _row(s,anchor,basis)
			s.visit=actor(s,false)
			return _ok("FAMILIAR_FIRST")
		if next=="invite_return" and a.get("expected_visit")==RETURN_VISIT:
			r.stage="return"
			s.visit=actor(s,true)
			return _ok("FAMILIAR_RETURN")
		return _no("FAMILIAR_NOT_DUE")
	if not booth(s) or s.visit.get("side")!=SIDE or a.get("visit")!=s.visit.get("id") or not r.get("stage","") in ["first","return"]:return _no("FAMILIAR_WRONG_VISIT")
	match action:
		"familiar_leave":
			leave(s)
			return _ok("FAMILIAR_LEFT")
		"familiar_book":
			if r.stage!="first" or not a.get("choice") in ["anchor","counter"] or not a.get("uid") is String or item(s,a.uid).is_empty():return _no("FAMILIAR_WRONG_ITEM")
			r.uid=a.uid
			r.choice=a.choice
			r.stage="booked"
			s.visit={}
			return _ok("FAMILIAR_BOOKED")
		"familiar_sell":
			if r.stage!="return" or a.get("uid")!=r.uid:return _no("FAMILIAR_WRONG_ITEM")
			var product:=item(s,r.uid)
			if product.is_empty():return _no("FAMILIAR_ORIGINAL_GONE")
			var receipt:=_receipt(s,r)
			if not a.get("expected_price") is int or a.expected_price!=receipt.credits:return _no("FAMILIAR_STALE_PRICE")
			s.items.erase(product)
			s.receipts.append(receipt.duplicate(true))
			s.cash+=receipt.credits
			s.ledger.sales+=receipt.credits
			s.ledger.closing=s.cash
			r.stage="sold"
			r.receipt=receipt.duplicate(true)
			s.visit={}
			return _ok("FAMILIAR_SOLD",receipt.credits)
	return _no("FAMILIAR_UNKNOWN")

static func leave(s:Dictionary)->void:
	var r:Dictionary=s.get("familiar_return",{})
	if s.visit.get("side")!=SIDE or not r.get("stage","") in ["first","return"]:return
	r.stage="left_first" if r.stage=="first" else "left_return"
	s.visit={}

static func receipt_ok(s:Dictionary,entry:Dictionary)->bool:
	var raw:Variant=s.get("familiar_return")
	if not raw is Dictionary or raw.get("stage")!="sold" or not raw.get("uid") is String or not raw.get("anchor") is int or not raw.get("choice") in ["anchor","counter"] or not raw.get("id") is String:return false
	return entry==_receipt(s,raw)

static func valid(s:Dictionary,anchor:int)->bool:
	var live:bool=s.visit.get("side")==SIDE
	if not s.has("familiar_return"):return not live
	var raw:Variant=s.familiar_return
	if not raw is Dictionary or not s.get("strict_day",false) or int(s.day)<FIRST or raw.size()!=10:return false
	var r:Dictionary=raw
	if r.get("id")!=docket(s) or r.get("person")!=PERSON or r.get("opened")!=FIRST or r.get("due")!=RETURN or not r.get("basis_bp") is int or not r.get("anchor") is int or r.anchor<1 or r.anchor>LIMIT or r.anchor!=anchor or not r.get("receipt") is Dictionary:return false
	var status:String=str(r.get("stage",""))
	if status in ["first","left_first"]:
		if r.get("uid")!="" or r.get("choice")!="" or not r.receipt.is_empty():return false
		if status=="left_first":return not live
		return live and int(s.day)==FIRST and booth(s) and s.visit==actor(s,false)
	if not r.get("uid") is String or not r.get("choice") in ["anchor","counter"]:return false
	var n:String=r.uid
	if n.length()!=8 or not n.begins_with("i") or not n.substr(1).is_valid_int() or n.substr(1).to_int()<1 or n.substr(1).to_int()>int(s.serial):return false
	if status=="booked":return not live and r.receipt.is_empty()
	if int(s.day)<RETURN:return false
	if status=="return":return live and int(s.day)==RETURN and booth(s) and s.visit==actor(s,true) and r.receipt.is_empty()
	if status=="left_return":return not live and r.receipt.is_empty()
	if status=="sold":
		return not live and receipt_ok(s,r.receipt) and s.receipts.count(r.receipt)==1 and not s.items.any(func(i):return i.uid==n)
	return false
