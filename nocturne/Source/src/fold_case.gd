extends RefCounted
## Fictional consignment on the files desk; never a tradable stock unit.
## No calls to ordinary visit scheduling, inventory serial or RNG.
const FEE:=32
const OWNER:="que_jin"
const OPEN_DAY:=2
const REPORT_DAY:=3
const REPORTED:="report_ready"
const EXPIRED_RETURN:="expired_return"

static func docket(st:Dictionary)->String:
	return "FC-D2-%04d"%posmod(int(st.seed),10000)

static func object(st:Dictionary)->String:
	return docket(st)+"/folded-case"

static func report_id(st:Dictionary)->String:
	return docket(st)+"/D3-review"

static func claim(st:Dictionary)->bool:
	return st.get("strict_day",false) and int(st.get("day",0))==OPEN_DAY and st.get("phase","")=="open" and int(st.get("last_closed",0))==1

static func fees_receipt(st:Dictionary)->Dictionary:
	return {"id":docket(st)+"/return-paid","docket":docket(st),"object":object(st),"person":OWNER,"report":report_id(st),"day":REPORT_DAY,"fee":FEE}

static func expired_pickup_possible(st:Dictionary)->bool:
	# The prior daytime workflow does not create a new visitor. This late
	# handback uses the same files cabinet, only once the shop window is free.
	return st.get("strict_day",false) and st.get("phase")=="open" and int(st.get("day",0))>REPORT_DAY and int(st.get("last_closed",0))==int(st.day)-1 and int(st.get("visits_left",-1))==0 and st.get("visit",{}).is_empty() and st.get("exp",{}).get("visits",{}).get("active","")==""

static func expired_receipt(st:Dictionary,return_day:int)->Dictionary:
	return {"id":docket(st)+"/returned-after-expiry","docket":docket(st),"object":object(st),"owner":OWNER,"report":report_id(st),
		"day":return_day,"fee":0,"kind":"expired_original_return"}

static func projection(st:Dictionary)->Dictionary:
	var f:Dictionary=st.get("fold_case",{})
	if f.is_empty() and not claim(st):return {}
	if f.is_empty():return {"phase":"offered","docket":docket(st),"object":object(st),"fee":FEE,"report":""}
	return {"phase":f.phase,"docket":f.docket,"object":f.property.uid,"fee":FEE,"holding":f.property.location=="desk",
		"can_file":f.phase=="held" and claim(st),"can_pay":f.phase==REPORTED and st.phase=="open" and st.day==REPORT_DAY,
		"report":f.report,"receipt":f.receipt.get("id",""),"owner":f.property.owner,
		"expired":f.phase==REPORTED and int(st.day)>REPORT_DAY,
		"can_late_return":f.phase==REPORTED and expired_pickup_possible(st)}

static func _deny(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _ok(code:String,text:String,fee:int=0)->Dictionary:
	return {"ok":true,"code":code,"message":text,"fee":fee}

static func transact(st:Dictionary,verb:String,ask:Dictionary)->Dictionary:
	if st.get("phase","")!="open":return _deny("FOLD_NOT_OPEN")
	if ask.get("docket")!=docket(st) or ask.get("uid")!=object(st):return _deny("FOLD_WRONG_PROPERTY")
	var row:Dictionary=st.get("fold_case",{})
	match verb:
		"fold_receive":
			if not claim(st) or not row.is_empty():return _deny("FOLD_NOT_AVAILABLE")
			st["fold_case"]={"docket":docket(st),"received":OPEN_DAY,"sent":0,"resolved":0,"phase":"held","report":"",
				"property":{"uid":object(st),"def":"cargo_case","owner":OWNER,"location":"desk"},"receipt":{}}
			return _ok("FOLD_HELD","雀槿的原匣暂存在值班柜。账上没有一笔买卖。")
		"fold_file":
			if row.is_empty() or row.phase!="held" or not claim(st):return _deny("FOLD_NOT_D2_HELD")
			row.phase="filed"
			row.sent=OPEN_DAY
			return _ok("FOLD_FILED","纸单已经递交。原匣不移动，下一次真正查晨报才会收到回复。")
		"fold_return":
			if row.is_empty() or row.phase!="held":return _deny("FOLD_NOT_HELD")
			row.phase="returned"
			row.resolved=int(st.day)
			row.property.location="owner"
			return _ok("FOLD_HANDBACK","未递交纸单；原匣原样交还雀槿，没有费用。")
		"fold_expired_return":
			if row.is_empty() or row.phase!=REPORTED or int(st.day)<=REPORT_DAY:return _deny("FOLD_NOT_EXPIRED")
			if not expired_pickup_possible(st):return _deny("FOLD_WAIT_FREE_WINDOW")
			if ask.get("owner")!=row.property.owner or ask.get("report")!=row.report:return _deny("FOLD_WRONG_HANDOFF")
			row.phase=EXPIRED_RETURN
			row.resolved=int(st.day)
			row.property.location="owner"
			row.receipt=expired_receipt(st,int(st.day))
			return _ok("FOLD_EXPIRED_RETURNED","原匣已原样交还雀槿，实付 0 C。整备委托已到期，不会重新开启。")
		"fold_pay_return":
			if row.is_empty() or row.phase!=REPORTED or int(st.day)!=REPORT_DAY:return _deny("FOLD_NO_REPORT")
			if ask.get("report")!=row.report:return _deny("FOLD_WRONG_REPORT")
			if int(st.cash)<FEE:return _deny("NO_CASH")
			row.phase="paid_return"
			row.resolved=REPORT_DAY
			row.property.location="owner"
			row.receipt=fees_receipt(st)
			return _ok("FOLD_PAID_RETURN","已登记 %d C 整备费，并把原匣交还雀槿。"%FEE,FEE)
	return _deny("FOLD_UNKNOWN")

static func after_real_dawn(st:Dictionary,closed_day:int)->Dictionary:
	var f:Dictionary=st.get("fold_case",{})
	if closed_day!=OPEN_DAY or st.day!=REPORT_DAY or f.get("phase")!="filed" or f.get("sent")!=OPEN_DAY:return {}
	f.phase=REPORTED
	f.report=report_id(st)
	return {"type":"fold_review","case":f.docket,"report":f.report,"uid":f.property.uid,
		"message":"雀槿的折页匣有正式回复。原件仍在值班柜。回函："+str(f.report)}

static func valid(st:Dictionary)->bool:
	if not st.has("fold_case"):return true
	if not st.get("strict_day",false) or st.day<OPEN_DAY or not st.fold_case is Dictionary:return false
	var f:Dictionary=st.fold_case
	if not f.get("property") is Dictionary or not f.get("receipt") is Dictionary or not f.get("phase") is String:return false
	if f.get("docket")!=docket(st) or f.get("received")!=OPEN_DAY:return false
	var p:Dictionary=f.property
	if p.get("uid")!=object(st) or p.get("def")!="cargo_case" or p.get("owner")!=OWNER:return false
	if (st.items as Array).any(func(x):return x is Dictionary and x.get("uid")==p.uid):return false
	var settled:bool=f.phase in ["returned","paid_return",EXPIRED_RETURN]
	if p.get("location")!=("owner" if settled else "desk"):return false
	var sent:Variant=f.get("sent")
	var due:Variant=f.get("resolved")
	if not (due is int or due is float and is_finite(due) and floor(due)==due):return false
	if f.phase not in ["paid_return",EXPIRED_RETURN] and not f.receipt.is_empty():return false
	match f.phase:
		"held":return sent==0 and due==0 and f.get("report")==""
		"filed":return sent==OPEN_DAY and due==0 and f.get("report")=="" and (st.day==OPEN_DAY or st.get("phase")=="lost")
		REPORTED:return sent==OPEN_DAY and due==0 and f.get("report")==report_id(st) and st.day>=REPORT_DAY
		"returned":return sent==0 and due>=OPEN_DAY and due<=st.day and f.get("report")==""
		EXPIRED_RETURN:return sent==OPEN_DAY and due>REPORT_DAY and due<=st.day and f.get("report")==report_id(st) and f.receipt==expired_receipt(st,int(due))
		"paid_return":return sent==OPEN_DAY and due==REPORT_DAY and f.get("report")==report_id(st) and st.day>=REPORT_DAY and f.receipt==fees_receipt(st) and (st.day>REPORT_DAY or int(st.ledger.fees)>=FEE)
	return false
