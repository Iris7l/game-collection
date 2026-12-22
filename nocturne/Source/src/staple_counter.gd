extends RefCounted
## Fixed co-op window. Core owns actual titles, warehousing, payment and revision.
const SCHEMA:=1
const VENDOR:="staple_counter"
const NPC:="he_shuan"
const LABEL:="贺栓"
const FIRST:=5
const PERIOD:=7
const RESTOCK_FIRST:=7
const CAP:=2
const DAY_CAP:=2
const RETURN_WINDOW:=2
const PICKUP_GRACE:=1
const FEE:=2
const QUALITY:=84
const DURABILITY:=82
const SHELVES:={"cold_draw":{"def":"bottled_water","label":"冷柜配额","price":60},
	"shift_shelf":{"def":"ration_pack","label":"夜班货架","price":55}}
const ACTIVE:=["waiting","held"]
const ORDER_STATES:=["waiting","held","claimed","cancelled","expired"]
const MONEY:=["buy","claim","return"]
const KINDS:=["register","buy","request","claim","cancel","release","restock","return"]

static func nope(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func yes(code:String,receipt:Dictionary={},stock:Dictionary={})->Dictionary:
	return {"ok":true,"code":code,"receipt":receipt,"stock":stock}

static func _n(x:Variant,lo:int=0,hi:int=10000000)->bool:
	return x is int and x>=lo and x<=hi

static func _t(x:Variant,max_len:int=120)->bool:
	return x is String and not x.is_empty() and x.length()<=max_len

static func next_visit(day:int)->int:
	return FIRST if day<=FIRST else day+posmod(FIRST-day,PERIOD)

static func next_restock(day:int)->int:
	return RESTOCK_FIRST if day<RESTOCK_FIRST else day+PERIOD-posmod(day-RESTOCK_FIRST,PERIOD)

static func init(day:int)->Dictionary:
	return {"schema":SCHEMA,"day":day,"registered_day":0,"ticket":"","stock_rev":0,"serial":0,
		"request_serial":0,"daily":0,"shelves":{"cold_draw":[],"shift_shelf":[]},
		"request":{},"invoices":{},"receipts":[],"returns":[]}

static func shelf_for(def:String)->String:
	for k in SHELVES:
		if SHELVES[k].def==def:return k
	return ""

static func shelf_label(k:String)->String:
	return str(SHELVES.get(k,{}).get("label","常供货架"))

static func amount(k:String)->int:
	return int(SHELVES.get(k,{}).get("price",0))

static func fair_refund(paid:int,current:int)->int:
	return maxi(0,mini(paid*85/100,current*90/100)-FEE)

static func available(s:Dictionary,k:String)->int:
	var left:=0
	for lot in s.shelves.get(k,[]):
		if lot.hold.is_empty():left+=1
	return left

static func sku(k:String)->String:
	return str(SHELVES.get(k,{}).get("def",""))

static func needs(s:Dictionary,day:int)->Dictionary:
	var out:Dictionary={}
	if int(s.registered_day)<1 or day<RESTOCK_FIRST or day%PERIOD!=0:return out
	for k in SHELVES:
		var count:=CAP-int(s.shelves[k].size())
		if count>0:out[k]=count
	return out

static func row(s:Dictionary,uid:String)->Dictionary:
	for k in SHELVES:
		for lot in s.shelves[k]:
			if lot.uid==uid:return lot
	return {}

static func _receipt(s:Dictionary,kind:String,extra:Dictionary={})->Dictionary:
	s.serial+=1
	var rec:Dictionary={"id":"st%07d"%int(s.serial),"kind":kind,"day":int(s.day),
		"vendor":VENDOR,"uid":"","def":"","shelf":"","cost":0,"refund":0,
		"request_id":"","invoice_id":"","current_fair":0}
	rec.merge(extra,true)
	s.receipts.append(rec)
	return rec.duplicate(true)

static func make_row(k:String,i:Dictionary,day:int,slot:int)->Dictionary:
	return {"uid":i.uid,"def":i.def,"shelf":k,"lot":"st.%d.%s"%[day,k],
		"stocked_day":day,"slot":slot,"hold":"","item":i.duplicate(true)}

static func _goods_match(by_shelf:Dictionary,need:Dictionary,day:int)->bool:
	if by_shelf.size()!=need.size():return false
	for k in need:
		if not by_shelf.get(k) is Array or by_shelf[k].size()!=int(need[k]):return false
		for lot in by_shelf[k]:
			if not lot is Dictionary or not lot.get("item") is Dictionary or lot.get("shelf")!=k or lot.get("stocked_day")!=day:return false
	return true

static func register(s:Dictionary,ticket:String,allocated:Dictionary)->Dictionary:
	if s.registered_day>0:return nope("STAPLE_REPLAY")
	if int(s.day)!=next_visit(int(s.day)) or not _t(ticket) or not _goods_match(allocated,{"cold_draw":CAP,"shift_shelf":CAP},s.day):
		return nope("STAPLE_VISIT")
	s.registered_day=s.day
	s.ticket=ticket
	var units:Array=[]
	for k in SHELVES:
		for lot in allocated[k]:
			s.shelves[k].append(lot)
			units.append(lot.uid)
	s.stock_rev+=1
	return yes("STAPLE_REGISTERED",_receipt(s,"register",{"ticket":ticket,"units":units}))

static func step(s:Dictionary,day:int,allocated:Dictionary)->Dictionary:
	if day!=int(s.day)+1:return nope("STAPLE_DAY")
	var shortage:=needs(s,day)
	if not _goods_match(allocated,shortage,day):return nope("STAPLE_STOCK")
	s.day=day
	s.daily=0
	var extra:Array=[]
	var req:Dictionary=s.request
	if req.get("status","") in ACTIVE and int(req.pickup_until)<day:
		_release(s,req)
		req.status="expired"
		extra.append(_receipt(s,"release",{"request_id":req.id,"shelf":req.shelf,"def":sku(req.shelf),"uid":req.uid}))
	if not shortage.is_empty():
		var new_units:Array=[]
		for k in SHELVES:
			for lot in allocated.get(k,[]):
				s.shelves[k].append(lot)
				new_units.append(lot.uid)
				if req.get("status","")=="waiting" and int(req.due)==day and req.shelf==k:
					req.status="held"
					req.uid=lot.uid
					lot.hold=req.id
		s.stock_rev+=1
		extra.append(_receipt(s,"restock",{"units":new_units,"request_id":req.get("id","") if req.get("status","")=="held" else ""}))
	return {"ok":true,"receipts":extra}

static func _release(s:Dictionary,req:Dictionary)->void:
	if req.get("status","")!="held":return
	var lot:=row(s,str(req.uid))
	if not lot.is_empty() and lot.hold==req.id:
		lot.hold=""
		s.stock_rev+=1

static func request_reason(s:Dictionary,k:Variant)->String:
	if not k is String or not SHELVES.has(k):return "STAPLE_NO_STOCK"
	if s.registered_day<1:return "STAPLE_VISIT"
	if s.request.get("status","") in ACTIVE:return "STAPLE_LIMIT"
	if available(s,k)>0:return "STAPLE_IN_STOCK"
	var day:=next_restock(s.day)
	for r in s.receipts:
		if r.kind=="request" and r.shelf==k and next_restock(int(r.day))==day:return "STAPLE_LIMIT"
	return ""

static func request(s:Dictionary,k:Variant)->Dictionary:
	var reason:=request_reason(s,k)
	if not reason.is_empty():return nope(reason)
	var day:=next_restock(s.day)
	s.request_serial+=1
	var id:="sq%07d"%int(s.request_serial)
	s.request={"id":id,"shelf":k,"status":"waiting","day":s.day,"due":day,"pickup_until":day+PICKUP_GRACE,"uid":""}
	return yes("STAPLE_REQUESTED",_receipt(s,"request",{"request_id":id,"shelf":k,"def":sku(k)}))

static func cancel(s:Dictionary,id:Variant)->Dictionary:
	var req:Dictionary=s.request
	if not _t(id) or req.get("id")!=id:return nope("STAPLE_NOT_READY")
	if not req.status in ACTIVE:return nope("STAPLE_REPLAY")
	_release(s,req)
	req.status="cancelled"
	return yes("STAPLE_CANCELLED",_receipt(s,"cancel",{"request_id":id,"shelf":req.shelf,"def":sku(req.shelf),"uid":req.uid}))

static func take(s:Dictionary,uid:String,wallet:int,claim_id:String="")->Dictionary:
	if s.registered_day<1:return nope("STAPLE_VISIT")
	if int(s.daily)>=DAY_CAP:return nope("STAPLE_LIMIT")
	var lot:=row(s,uid)
	var req:Dictionary=s.request
	if not claim_id.is_empty():
		if req.get("id")!=claim_id or req.get("status")!="held" or req.uid!=uid or s.day<req.due or s.day>req.pickup_until:
			return nope("STAPLE_REPLAY" if req.get("id")==claim_id and not req.get("status") in ACTIVE else "STAPLE_NOT_READY")
	if lot.is_empty():return nope("STAPLE_NO_STOCK")
	if lot.hold!=claim_id:return nope("STAPLE_HELD")
	var paid:=amount(lot.shelf)
	if wallet<paid:return nope("NO_CASH")
	var copy:Dictionary=lot.item.duplicate(true)
	s.shelves[lot.shelf].erase(lot)
	s.daily+=1
	s.stock_rev+=1
	if not claim_id.is_empty():req.status="claimed"
	var bill:=_receipt(s,"buy" if claim_id.is_empty() else "claim",
		{"uid":uid,"def":lot.def,"shelf":lot.shelf,"cost":paid,"lot":lot.lot,"request_id":claim_id})
	s.invoices[bill.id]={"id":bill.id,"uid":uid,"def":lot.def,"shelf":lot.shelf,"paid":paid,"day":s.day,
		"return_until":int(s.day)+RETURN_WINDOW,"continuous":true,"lost_day":0,"return_id":"","returned_day":0}
	return yes("STAPLE_BOUGHT" if claim_id.is_empty() else "STAPLE_CLAIMED",bill,copy)

static func reconcile(s:Dictionary,held:Array,day:int)->void:
	if s.invoices.is_empty():return
	var titles:Dictionary={}
	for i in held:titles[i.uid]=true
	for inv in s.invoices.values():
		if inv.continuous and not titles.has(inv.uid):
			inv.continuous=false
			inv.lost_day=day

static func condition(s:Dictionary,inv:Dictionary,i:Dictionary,display:Array)->String:
	if not str(inv.return_id).is_empty():return "STAPLE_REPLAY"
	if s.day>inv.return_until:return "STAPLE_RETURN_DATE"
	if not inv.continuous or i.is_empty() or i.get("uid")!=inv.uid or i.get("def")!=inv.def:return "STAPLE_RETURN_CUSTODY"
	if inv.uid in display or bool(i.get("reserved",false)): return "STAPLE_RETURN_LOCKED"
	if not i.get("scanned",false) or bool(i.get("fake",true)) or int(i.get("quality",0))<55 or int(i.get("durability",0))<55:return "STAPLE_RETURN_PROOF"
	return ""

static func returned(s:Dictionary,inv_id:Variant,uid:String,owned:Dictionary,display:Array,fair:int)->Dictionary:
	if not _t(inv_id) or not s.invoices.has(inv_id):return nope("STAPLE_RETURN_PROOF")
	var inv:Dictionary=s.invoices[inv_id]
	if inv.uid!=uid:return nope("STAPLE_RETURN_CUSTODY")
	var which:=condition(s,inv,owned,display)
	if not which.is_empty():return nope(which)
	var refund:=fair_refund(int(inv.paid),fair)
	if refund<1:return nope("STAPLE_RETURN_VALUE")
	var copy:=owned.duplicate(true)
	copy.erase("pile")
	copy.x=-1
	copy.y=-1
	copy.bay=0
	s.returns.append(copy)
	var proof:=_receipt(s,"return",{"uid":uid,"def":inv.def,"shelf":inv.shelf,"invoice_id":inv_id,
		"current_fair":fair,"refund":refund,"paid":inv.paid,"fee":FEE})
	inv.return_id=proof.id
	inv.returned_day=s.day
	inv.continuous=false
	inv.lost_day=s.day
	return yes("STAPLE_RETURNED",proof)

static func quote(verb:String,rev:int,stock_rev:int,day:int,uid:String,subject:String,cost:int)->String:
	return ("%s|%s|%d|%d|%d|%s|%s|%d"%[VENDOR,verb,rev,stock_rev,day,uid,subject,cost]).sha256_text()

static func _asset(l:Dictionary,k:String,day:int)->bool:
	if not _t(l.get("uid")) or l.get("def")!=sku(k) or l.get("shelf")!=k or not _n(l.get("slot"),0,CAP-1) or not _n(l.get("stocked_day"),FIRST,day) or 		l.get("lot")!="st.%d.%s"%[l.stocked_day,k] or not l.get("hold") is String or not l.get("item") is Dictionary:return false
	var i:Dictionary=l.item
	return i.get("uid")==l.uid and i.get("def")==l.def and i.get("fake")==false and i.get("quality")==QUALITY and i.get("durability")==DURABILITY 		and i.get("provenance")=="staple:"+VENDOR+":"+l.lot

static func valid_state(s:Variant,day:int)->bool:
	if not s is Dictionary or s.get("schema")!=SCHEMA or s.get("day")!=day:return false
	for k in ["registered_day","stock_rev","serial","request_serial","daily"]:
		if not _n(s.get(k)):return false
	if s.registered_day>day or not s.get("ticket") is String or not s.get("shelves") is Dictionary or s.shelves.size()!=2 or 		not s.get("request") is Dictionary or not s.get("invoices") is Dictionary or not s.get("receipts") is Array or 		not s.get("returns") is Array:return false
	if s.daily>DAY_CAP or s.receipts.size()!=s.serial or (s.registered_day>0 and int(s.registered_day)!=next_visit(int(s.registered_day))):return false
	var req:Dictionary=s.request
	var held:=0
	var titles:Dictionary={}
	var stocked:Dictionary={}
	for k in SHELVES:
		if not s.shelves.get(k) is Array or s.shelves[k].size()>CAP:return false
		var distinct_slots:Dictionary={}
		for lot in s.shelves[k]:
			if not lot is Dictionary or not _asset(lot,k,day) or titles.has(lot.uid) or distinct_slots.has(lot.slot):return false
			titles[lot.uid]=true
			distinct_slots[lot.slot]=true
			if lot.stocked_day!=s.registered_day and (lot.stocked_day<RESTOCK_FIRST or lot.stocked_day%PERIOD!=0):return false
			if not lot.hold.is_empty():
				if req.get("status")!="held" or req.get("id")!=lot.hold or req.get("uid")!=lot.uid or req.get("shelf")!=k:return false
				held+=1
	if s.registered_day==0:
		return s.ticket.is_empty() and s.stock_rev==0 and s.serial==0 and s.request_serial==0 and s.daily==0 and titles.is_empty() and req.is_empty() and 			s.invoices.is_empty() and s.returns.is_empty()
	if not _t(s.ticket) or s.stock_rev<1:return false
	if not req.is_empty():
		if not _t(req.get("id")) or req.id!="sq%07d"%int(s.request_serial) or not SHELVES.has(req.get("shelf")) or not req.get("status") in ORDER_STATES or 			not _n(req.get("day"),int(s.registered_day),day) or req.get("due")!=next_restock(int(req.day)) or 			req.get("pickup_until")!=req.due+PICKUP_GRACE or not req.get("uid") is String:return false
		if req.status=="waiting" and (not req.uid.is_empty() or day>=req.due):return false
		if req.status=="held" and (held!=1 or day<req.due or day>req.pickup_until):return false
		if req.status!="held" and held>0:return false
	elif held>0 or s.request_serial!=0:return false

	var bills:Dictionary={}
	var returns:Dictionary={}
	var asks:Dictionary={}
	var terminal_requests:Dictionary={}
	var request_waves:Dictionary={}
	var old_day:=0
	var today_paid:=0
	var last_stock_rev:=0
	var request_count:=0
	for j in s.receipts.size():
		var r:Variant=s.receipts[j]
		if not r is Dictionary or r.get("id")!="st%07d"%(j+1) or r.get("vendor")!=VENDOR or not _n(r.get("day"),int(s.registered_day),day) or r.day<old_day or 			not r.get("kind") in KINDS or not _n(r.get("cost")) or not _n(r.get("refund")) or not _n(r.get("current_fair")):return false
		old_day=r.day
		if j==0 and r.kind!="register":return false
		if r.kind not in MONEY and (r.cost!=0 or r.refund!=0 or r.current_fair!=0):return false
		if r.kind in ["register","restock"]:
			if not r.get("units") is Array or r.units.is_empty() or r.units.size()>4:return false
			if r.kind=="register" and (j!=0 or r.day!=s.registered_day or r.get("ticket")!=s.ticket or r.units.size()!=4):return false
			if r.kind=="restock" and (r.day<RESTOCK_FIRST or r.day%PERIOD!=0):return false
			for uid in r.units:
				if not _t(uid) or stocked.has(uid):return false
				stocked[uid]=r.day
			last_stock_rev+=1
		else:
			if not SHELVES.has(r.get("shelf")) or sku(r.shelf)!=r.get("def"):return false
			if r.kind in ["request","claim","cancel","release"]:
				if not _t(r.get("request_id")):return false
				if r.kind=="request":
					request_count+=1
					var wave:="%s|%d"%[r.shelf,next_restock(int(r.day))]
					if asks.has(r.request_id) or r.request_id!="sq%07d"%request_count or request_waves.has(wave):return false
					request_waves[wave]=true
					asks[r.request_id]=r
				else:
					if not asks.has(r.request_id) or asks[r.request_id].shelf!=r.shelf or terminal_requests.has(r.request_id):return false
					var scheduled:=next_restock(int(asks[r.request_id].day))
					if r.kind=="claim" and (r.day<scheduled or r.day>scheduled+PICKUP_GRACE):return false
					if r.kind=="release" and r.day!=scheduled+PICKUP_GRACE+1:return false
					if r.kind=="release" or (r.kind=="cancel" and not str(r.uid).is_empty()):last_stock_rev+=1
					terminal_requests[r.request_id]=r
			if r.kind in ["buy","claim"]:
				if not _t(r.get("uid")) or not stocked.has(r.uid) or bills.has(r.uid) or titles.has(r.uid) or r.cost!=amount(r.shelf) or r.refund!=0 or r.current_fair!=0:return false
				bills[r.uid]=r
				last_stock_rev+=1
				if r.day==day:today_paid+=1
			if r.kind=="return":
				if not _t(r.get("uid")) or not bills.has(r.uid) or returns.has(r.uid) or r.get("invoice_id")!=bills[r.uid].id or r.cost!=0 or 					r.day>bills[r.uid].day+RETURN_WINDOW or r.get("fee")!=FEE or r.get("paid")!=bills[r.uid].cost or r.refund<=0 or 					r.refund!=fair_refund(int(r.paid),int(r.current_fair)):return false
				returns[r.uid]=r
	if today_paid!=s.daily or request_count!=s.request_serial or last_stock_rev!=s.stock_rev:return false
	if not req.is_empty() and (not asks.has(req.id) or asks[req.id].day!=req.day or asks[req.id].shelf!=req.shelf or 		terminal_requests.has(req.id)==(req.status in ACTIVE)):return false
	if s.invoices.size()!=bills.size() or s.returns.size()!=returns.size() or s.receipts.is_empty():return false
	for k in SHELVES:
		for l in s.shelves[k]:
			if not stocked.has(l.uid) or stocked[l.uid]!=l.stocked_day:return false
	for id in s.invoices:
		var i:Variant=s.invoices[id]
		if not i is Dictionary or i.get("id")!=id or not bills.has(i.get("uid")) or not i.get("continuous") is bool or not _n(i.get("lost_day"),0,day) or 			not _n(i.get("returned_day"),0,day) or not i.get("return_id") is String:return false
		var b:Dictionary=bills[i.uid]
		if id!=b.id or i.get("def")!=b.def or i.get("shelf")!=b.shelf or i.get("paid")!=b.cost or i.get("day")!=b.day or 			i.get("return_until")!=b.day+RETURN_WINDOW or i.continuous!=(i.lost_day==0):return false
		if not i.continuous and i.lost_day<i.day:return false
		var r:Dictionary=returns.get(i.uid,{})
		if r.is_empty():
			if i.returned_day!=0 or not i.return_id.is_empty():return false
		elif i.returned_day!=r.day or i.return_id!=r.id or i.lost_day!=r.day:return false
	for i in s.returns:
		if not i is Dictionary or not returns.has(i.get("uid")) or i.def!=returns[i.uid].def or titles.has(i.uid):return false
		titles[i.uid]=true
	return true
