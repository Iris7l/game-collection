extends RefCounted
## Original optional equipment appointment. Core owns currency, global physical UIDs and warehouse positions.
const SCHEMA:=1
const VENDOR:="equipment_depot"
const NPC:="song_ce"
const LABEL:="宋策"
const DEF:="filter_mesh"
const FIRST:=4
const PERIOD:=7
const LEAD:=2
const GRACE:=1
const PRICE:=35
const DEPOSIT:=12
const BALANCE:=23
const EARLY_REFUND:=10
const LATE_REFUND:=8
const RESCHEDULE_FEE:=3
const RESCHEDULE_SHIFT:=2
const QUALITY:=93
const DURABILITY:=95
const PENDING:=["reserved","ready"]
const STATES:=["reserved","ready","collected","cancelled","expired"]
const MESSAGES:={"EQUIP_RESERVED":"预约已入账，只收订金。","EQUIP_ARRIVED":"宋策的滤纹盒已到交接柜，未付尾款。","EQUIP_PICKED_UP":"已交付仓格里的原件，只扣了尾款。","EQUIP_RESCHEDULED":"已改期。之前的订金和物件仍有效。","EQUIP_CANCELLED":"已取消预约并按票面规则退回部分订金。","EQUIP_EXPIRED":"已过领取宽限，扣除留货费后的订金退款已入账。"}

static func _f(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _i(v:Variant,low:int=0,high:int=10000000)->bool:
	return v is int and v>=low and v<=high

static func _str(v:Variant,cap:int=100)->bool:
	return v is String and not v.is_empty() and v.length()<=cap

static func next_day(day:int)->int:
	return FIRST if day<=FIRST else day+posmod(FIRST-day,PERIOD)

static func scheduled(day:int)->bool:
	return day>=FIRST and next_day(day)==day

static func init(day:int=1)->Dictionary:
	return {"schema":SCHEMA,"day":day,"serial":0,"orders":{},"receipts":[],"returns":[],
		"active_filter":{},"work":{}}

static func _active(s:Dictionary)->Dictionary:
	for o in s.orders.values():
		if o.status in PENDING:return o
	return {}

static func _receipt(s:Dictionary,o:Dictionary,kind:String,cost:int=0,refund:int=0)->Dictionary:
	var r:Dictionary={"id":o.id+":"+kind,"order_id":o.id,"kind":kind,"day":int(s.day),
		"vendor":VENDOR,"def":DEF,"uid":o.uid,"cost":cost,"refund":refund,"total":PRICE,"deposit":DEPOSIT,
		"balance":BALANCE,"arrive_day":o.arrive_day,"pickup_until":o.pickup_until}
	s.receipts.append(r)
	return r.duplicate(true)

static func _r(code:String,r:Dictionary={},item:Dictionary={})->Dictionary:
	return {"ok":true,"code":code,"receipt":r,"item":item,"cost":int(r.get("cost",0)),"refund":int(r.get("refund",0)),
		"message":MESSAGES.get(code,"")}

static func book(s:Dictionary,day:int,visit:String,ticket:String,wallet:int,offer:Variant)->Dictionary:
	if offer!=DEF or day!=s.day or not scheduled(day) or not _str(visit) or not _str(ticket):return _f("EQUIP_VISIT")
	if wallet<DEPOSIT:return _f("NO_CASH")
	if not _active(s).is_empty():return _f("EQUIP_LIMIT")
	for previous in s.orders.values():
		if previous.start_day==day or previous.visit==visit or previous.ticket==ticket:return _f("EQUIP_REPLAY")
	if int(s.serial)>=999999:return _f("EQUIP_LIMIT")
	s.serial+=1
	var id:="e%06d"%int(s.serial)
	var due:=day+LEAD
	var o:Dictionary={"id":id,"def":DEF,"vendor":VENDOR,"visit":visit,"ticket":ticket,"start_day":day,
		"original_due":due,"arrive_day":due,"pickup_until":due+GRACE,"status":"reserved","rescheduled":false,
		"rescheduled_day":0,"first_arrived":0,"resolved_day":0,"uid":"","item":{}}
	s.orders[id]=o
	return _r("EQUIP_RESERVED",_receipt(s,o,"deposit",DEPOSIT))

static func dispatch(s:Dictionary,day:int)->bool:
	var o:=_active(s)
	return not o.is_empty() and o.status=="reserved" and o.uid.is_empty() and day==int(o.arrive_day)

static func step(s:Dictionary,day:int,item:Dictionary={})->Dictionary:
	if day!=int(s.day)+1:return _f("EQUIP_DAY")
	var need:=dispatch(s,day)
	var o:=_active(s)
	if need and (item.is_empty() or not _str(item.get("uid")) or item.get("def")!=DEF):return _f("EQUIP_TITLE")
	if not need and not item.is_empty():return _f("EQUIP_TITLE")
	s.day=day
	if o.is_empty():return _r("EQUIP_NO_CHANGE")
	if day>int(o.pickup_until):
		o.status="expired"
		o.resolved_day=day
		_return_title(s,o)
		return _r("EQUIP_EXPIRED",_receipt(s,o,"expiry",0,LATE_REFUND))
	if o.status=="reserved" and day==int(o.arrive_day):
		o.status="ready"
		if need:
			o.uid=item.uid
			o.item=item.duplicate(true)
			o.first_arrived=day
			return _r("EQUIP_ARRIVED",_receipt(s,o,"arrival"))
		return _r("EQUIP_ARRIVED",_receipt(s,o,"redelivery"))
	return _r("EQUIP_NO_CHANGE")

static func _return_title(s:Dictionary,o:Dictionary)->void:
	if not o.item.is_empty():
		s.returns.append(o.item.duplicate(true))
		o.item={}

static func action(s:Dictionary,verb:String,id:Variant,wallet:int)->Dictionary:
	if not _str(id) or not s.orders.has(id):return _f("EQUIP_MISSING")
	var o:Dictionary=s.orders[id]
	if not o.status in PENDING:return _f("EQUIP_REPLAY")
	match verb:
		"equip_pickup":
			if o.status!="ready" or o.item.is_empty() or s.day<o.arrive_day or s.day>o.pickup_until:return _f("EQUIP_NOT_READY")
			if wallet<BALANCE:return _f("NO_CASH")
			var actual:Dictionary=o.item.duplicate(true)
			o.item={}
			o.status="collected"
			o.resolved_day=s.day
			return _r("EQUIP_PICKED_UP",_receipt(s,o,"pickup",BALANCE),actual)
		"equip_reschedule":
			if o.rescheduled or o.status!="ready" or s.day<o.arrive_day or s.day>o.pickup_until:return _f("EQUIP_NOT_READY")
			if wallet<RESCHEDULE_FEE:return _f("NO_CASH")
			o.status="reserved"
			o.rescheduled=true
			o.rescheduled_day=s.day
			o.arrive_day=int(o.original_due)+RESCHEDULE_SHIFT
			o.pickup_until=int(o.arrive_day)+GRACE
			return _r("EQUIP_RESCHEDULED",_receipt(s,o,"reschedule",RESCHEDULE_FEE))
		"equip_cancel":
			var refund:=EARLY_REFUND if o.uid.is_empty() else LATE_REFUND
			o.status="cancelled"
			o.resolved_day=s.day
			_return_title(s,o)
			return _r("EQUIP_CANCELLED",_receipt(s,o,"cancel",0,refund))
	return _f("EQUIP_ARGUMENT")

static func view(s:Dictionary,ready:bool,active:bool,visit:String,pickup_allowed:bool,wallet:int,d:Dictionary)->Dictionary:
	var label:=str(d.get("name","滤纹盒"))
	var spec:="净化台用滤纹盒 · 1 格 · 到货后仍需鉴定"
	var rows:Array=[]
	var recent:Array=s.orders.values()
	recent.reverse()
	var returned:Dictionary={}
	for receipt in s.receipts:
		if int(receipt.refund)>0:returned[receipt.order_id]=int(receipt.refund)
	for o in recent:
		var visible:Dictionary=o.duplicate()
		visible.erase("item")
		visible.erase("ticket")
		var pending:bool=o.status in PENDING
		var paid_back:=int(returned.get(o.id,0))
		visible.merge({"label":label,"w":int(d.get("w",1)),"h":int(d.get("h",1)),
			"total":PRICE,"deposit":DEPOSIT,"balance":BALANCE,"spec":spec,"refund_paid":paid_back,
			"refund":(EARLY_REFUND if o.uid.is_empty() else LATE_REFUND) if pending else 0,
			"reschedule_fee":RESCHEDULE_FEE,"reschedule_day":int(o.original_due)+RESCHEDULE_SHIFT,
			"remedy_until":o.pickup_until,"can_cancel":pending and pickup_allowed,
			"can_pickup":o.status=="ready" and pickup_allowed,
			"can_reschedule":o.status=="ready" and not o.rescheduled and pickup_allowed,
			"pickup_funded":wallet>=BALANCE},true)
		rows.append(visible)
	var offer:Dictionary={"id":DEF,"def":DEF,"label":label,"w":int(d.get("w",1)),"h":int(d.get("h",1)),
		"total":PRICE,"deposit":DEPOSIT,"balance":BALANCE,"arrive_day":int(s.day)+LEAD,
		"pickup_until":int(s.day)+LEAD+GRACE,"early_refund":EARLY_REFUND,"late_refund":LATE_REFUND,
		"reschedule_fee":RESCHEDULE_FEE,"reschedule_day":int(s.day)+LEAD+RESCHEDULE_SHIFT,
		"requires":"公开标准件；到账后需自行鉴定","spec":spec,"enabled":active and wallet>=DEPOSIT and _active(s).is_empty()}
	return {"ready":ready,"active":active,"visit_id":visit if active else "","name":LABEL,"vendor_id":VENDOR,
		"next_day":next_day(int(s.day)+(0 if ready else 1)),"offers":[offer] if active else [],"orders":rows,
		"receipts":s.receipts.duplicate(true),"pickup_allowed":pickup_allowed}

static func _custody(o:Dictionary,i:Dictionary)->bool:
	return i.get("uid")==o.uid and i.get("def")==DEF and i.get("quality")==QUALITY and i.get("durability")==DURABILITY and i.get("fake")==false and 		i.get("provenance")=="equipment:"+VENDOR+":"+str(o.id)

static func order_for_uid(s:Dictionary,uid:String)->Dictionary:
	if uid.is_empty():return {}
	for o in s.orders.values():
		if o.uid==uid and o.status=="collected":return o
	return {}

## Only called after actual Industry verifies consumed_uids. A different filter replacement clears attribution.
static func mount(s:Dictionary,uid:String,day:int)->void:
	var o:=order_for_uid(s,uid)
	s.active_filter={} if o.is_empty() else {"uid":uid,"order_id":o.id,"day":day}

## Industry activity and spent filter charges are checked by Core at the actual night tick.
static func worked(s:Dictionary,job:String,day:int)->void:
	if s.active_filter.is_empty() or not _str(job) or s.work.has(job):return
	s.work[job]={"uid":s.active_filter.uid,"order_id":s.active_filter.order_id,
		"day":day,"installed_day":s.active_filter.day,"output_uid":""}

static func output(s:Dictionary,job:String,uid:String,day:int)->Dictionary:
	var fact:Dictionary=s.work.get(job,{})
	if fact.is_empty() or not str(fact.output_uid).is_empty() or not _str(uid):return {}
	fact.output_uid=uid
	fact.output_day=day
	return fact.duplicate(true)

static func valid_state(s:Variant,day:int)->bool:
	if not s is Dictionary or s.get("schema")!=SCHEMA or s.get("day")!=day or not _i(s.get("serial"),0,999999):return false
	if not s.get("orders") is Dictionary or s.orders.size()!=int(s.serial) or not s.get("receipts") is Array or not s.get("returns") is Array or 		not s.get("active_filter") is Dictionary or not s.get("work") is Dictionary:return false
	var open:=0
	var seen_days:Dictionary={}
	var by_title:Dictionary={}
	var abandoned:Dictionary={}
	for id in s.orders:
		var o:Variant=s.orders[id]
		if not o is Dictionary or o.get("id")!=id or not id is String or not id.begins_with("e") or id.length()!=7 or not id.substr(1).is_valid_int():return false
		if not _i(id.substr(1).to_int(),1,int(s.serial)) or id!="e%06d"%id.substr(1).to_int() or o.get("vendor")!=VENDOR or o.get("def")!=DEF or 			not _str(o.get("visit")) or not _str(o.get("ticket")) or not o.get("status") in STATES or not o.get("rescheduled") is bool or not o.get("uid") is String or not o.get("item") is Dictionary:return false
		for k in ["start_day","original_due","arrive_day","pickup_until","rescheduled_day","first_arrived","resolved_day"]:
			if not _i(o.get(k)):return false
		if not scheduled(int(o.start_day)) or o.start_day>day or seen_days.has(o.start_day) or o.original_due!=o.start_day+LEAD:return false
		seen_days[o.start_day]=true
		if o.arrive_day!=o.original_due+(RESCHEDULE_SHIFT if o.rescheduled else 0) or o.pickup_until!=o.arrive_day+GRACE:return false
		if o.rescheduled and (o.rescheduled_day<o.original_due or o.rescheduled_day>o.original_due+GRACE or o.rescheduled_day>day):return false
		if not o.rescheduled and o.rescheduled_day!=0:return false
		if o.uid.is_empty()!=(o.first_arrived==0):return false
		if not o.uid.is_empty():
			if o.first_arrived!=o.original_due or o.first_arrived>day or by_title.has(o.uid):return false
			by_title[o.uid]=id
		if o.status in PENDING:
			open+=1
			if o.resolved_day!=0 or day>o.pickup_until:return false
			if o.status=="ready" and (day<o.arrive_day or o.item.is_empty() or not _custody(o,o.item)):return false
			if o.status=="reserved" and (day>=o.arrive_day or (o.rescheduled and (o.item.is_empty() or not _custody(o,o.item))) or
				(not o.rescheduled and (not o.item.is_empty() or not o.uid.is_empty()))):return false
		else:
			if not o.item.is_empty() or o.resolved_day<o.start_day or o.resolved_day>day:return false
			if o.status=="collected" and (o.uid.is_empty() or o.resolved_day<o.arrive_day or o.resolved_day>o.pickup_until):return false
			if o.status=="expired" and (o.resolved_day!=o.pickup_until+1 or o.uid.is_empty()):return false
			if o.status!="collected" and not o.uid.is_empty():abandoned[o.uid]=o
	if open>1 or abandoned.size()!=s.returns.size():return false
	for item in s.returns:
		if not item is Dictionary or not abandoned.has(item.get("uid")) or not _custody(abandoned[item.uid],item):return false
		abandoned.erase(item.uid)
	var got:Dictionary={}
	var last:=0
	for r in s.receipts:
		if not r is Dictionary or not s.orders.has(r.get("order_id")) or not _i(r.get("day"),1,day) or r.day<last or not _i(r.get("cost")) or not _i(r.get("refund")) or 			r.get("def")!=DEF or r.get("vendor")!=VENDOR or r.get("total")!=PRICE or r.get("deposit")!=DEPOSIT or r.get("balance")!=BALANCE:return false
		var o:Dictionary=s.orders[r.order_id]
		var k:Variant=r.get("kind")
		if not k in ["deposit","arrival","redelivery","reschedule","pickup","cancel","expiry"] or r.get("id")!=o.id+":"+k or got.has(r.id):return false
		var on:={"deposit":o.start_day,"arrival":o.first_arrived,"redelivery":o.arrive_day,"reschedule":o.rescheduled_day,
			"pickup":o.resolved_day,"cancel":o.resolved_day,"expiry":o.resolved_day}
		var due:int=o.arrive_day if k in ["redelivery","pickup","expiry"] or k=="reschedule" or (k=="cancel" and o.rescheduled) else o.original_due
		if r.day!=on[k] or r.day==0 or r.get("uid")!=("" if k=="deposit" else o.uid) or r.get("arrive_day")!=due or r.get("pickup_until")!=due+GRACE:return false
		var money:={"deposit":[DEPOSIT,0],"arrival":[0,0],"redelivery":[0,0],"pickup":[BALANCE,0],"reschedule":[RESCHEDULE_FEE,0],
			"cancel":[0,EARLY_REFUND if o.uid.is_empty() else LATE_REFUND],"expiry":[0,LATE_REFUND]}
		if [r.cost,r.refund]!=money[k]:return false
		got[r.id]=true
		last=r.day
	for o in s.orders.values():
		if not got.has(o.id+":deposit") or got.has(o.id+":arrival")!=(o.first_arrived>0) or got.has(o.id+":reschedule")!=o.rescheduled or 			got.has(o.id+":pickup")!=(o.status=="collected") or got.has(o.id+":cancel")!=(o.status=="cancelled") or got.has(o.id+":expiry")!=(o.status=="expired"):return false
		var redelivered:bool=o.rescheduled and day>=o.arrive_day and (o.resolved_day==0 or o.resolved_day>=o.arrive_day)
		if got.has(o.id+":redelivery")!=redelivered:return false
	var active:Dictionary=s.active_filter
	if not active.is_empty() and not _valid_work_ref(s,active,day):return false
	for job in s.work:
		var f:Variant=s.work[job]
		if not _str(job) or not f is Dictionary or not _valid_work_ref(s,f,day) or not _i(f.get("installed_day"),1,int(f.day)) or not f.get("output_uid") is String:return false
		if not f.output_uid.is_empty() and not _i(f.get("output_day"),int(f.day),day):return false
	return true

static func _valid_work_ref(s:Dictionary,f:Dictionary,day:int)->bool:
	var o:Dictionary=s.orders.get(f.get("order_id"),{})
	return not o.is_empty() and o.status=="collected" and o.uid==f.get("uid") and _i(f.get("day"),int(o.resolved_day),day)
