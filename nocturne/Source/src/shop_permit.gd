extends RefCounted
## An ordinary-shop document. Neither a commodity title, a named faction's
## permit, a court case, a loan, an appraisal enrollment nor a scheduled slot.
const SIDE:="shop_license"
const CLERK:="ji_gui"
const PERSON:="季归"
const ISSUER:="b17_trade_desk"
const COST:=8
const SALE_PREFIX:="n11:"
const FEE_TERMS:="sp1:8"

static func _denied(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _accepted(code:String,fee:int=0)->Dictionary:
	return {"ok":true,"code":code,"fee":fee}

static func _day(s:Dictionary)->int:
	return int(s.day)

static func _id(s:Dictionary,sale:Dictionary)->String:
	return "B17-%d-%s"%[int(s.seed),str(sale.uid).trim_prefix("i")]

static func _sale_is_ordinary(s:Dictionary,v:Dictionary,r:Dictionary,legal:int)->bool:
	return bool(s.get("strict_day",false)) and not s.has("shop_license") and s.phase=="open" and v.side=="seeks" and str(v.get("key","")).begins_with(SALE_PREFIX) and not v.has("ticket") and not v.get("commission",false) and not v.has("second_bottle") and not v.has("registry") and r.direction=="sell" and r.credits>0 and legal==0

static func observe_sale(s:Dictionary,v:Dictionary,r:Dictionary,legal:int)->void:
	if not _sale_is_ordinary(s,v,r,legal):return
	var first_day:=_day(s)+1
	s["shop_license"]={"docket":_id(s,r),"origin":r.duplicate(true),"first_day":first_day,
		"next_day":first_day,"stage":"waiting","called_day":0,"receipt":{}}

static func _booth(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and s.phase=="open" and s.exp.get("life",{}).get("phase","")=="open" and int(s.visits_left)==0 and s.exp.get("visits",{}).get("active","")==""

static func _can_call(s:Dictionary,busy:bool)->bool:
	var p:Dictionary=s.get("shop_license",{})
	return not busy and _booth(s) and s.visit.is_empty() and p.get("stage","")=="waiting" and _day(s)>=int(p.get("next_day",999999))

static func _actor(p:Dictionary)->Dictionary:
	return {"id":"permit.d%03d.%s"%[int(p.called_day),p.docket],"npc":CLERK,
		"display":PERSON,"side":SIDE,"item":{},"want":"","round":0,"agreed":0,"quote":1,"budget":0,"quote_uid":"",
		"line":"这是普通营业证。看过价签再决定，没办也能继续营业。","permit_docket":p.docket}

static func public_view(s:Dictionary,busy:bool)->Dictionary:
	var p:Dictionary=s.get("shop_license",{})
	if p.is_empty():return {}
	var stage:String=p.stage
	if stage=="waiting" and _can_call(s,busy):stage="ready"
	var price_id:="SP/"+str(p.docket)+"/"+FEE_TERMS
	return {"state":stage,"docket":str(p.docket),"first_day":int(p.first_day),"next_day":int(p.next_day),
		"fee":COST,"can_pay":int(s.cash)>=COST,"price_id":price_id,"visit_id":str(s.visit.get("id","")) if stage=="live" else "",
		"document":p.receipt.duplicate(true)}

static func valid(s:Dictionary)->bool:
	var v:Dictionary=s.get("visit",{})
	var live:bool=v.get("side","")==SIDE
	if not s.has("shop_license"):return not live
	if not s.get("shop_license") is Dictionary or not bool(s.get("strict_day",false)):return false
	var p:Dictionary=s.shop_license
	if p.size()!=7 or not p.get("origin") is Dictionary:return false
	var origin:Dictionary=p.origin
	if not origin.get("uid") is String or not str(origin.uid).begins_with("i") or origin.get("direction")!="sell" or not origin.get("day") is int or int(origin.day)<1 or int(origin.day)>_day(s) or not origin.get("credits") is int or int(origin.credits)<1 or not s.get("receipts") is Array or not s.receipts.has(origin):return false
	if p.get("docket")!=_id(s,origin) or p.get("first_day")!=int(origin.day)+1:return false
	if not p.get("next_day") is int or p.next_day<p.first_day or p.next_day>_day(s)+1 or not p.get("called_day") is int or not p.get("receipt") is Dictionary:return false
	if p.stage=="live":
		return live and _booth(s) and p.called_day==_day(s) and p.called_day>=p.next_day and p.receipt.is_empty() and v==_actor(p)
	if live:return false
	if p.stage=="waiting":return p.called_day==0 and p.receipt.is_empty()
	if p.stage=="issued":
		return p.called_day>=p.next_day and p.called_day<=_day(s) and p.receipt==_document(p)
	return false

static func _document(p:Dictionary)->Dictionary:
	return {"id":"LICENSE/"+str(p.docket),"title":"普通营业证","issuer":ISSUER,"holder":"B-17",
		"day":int(p.called_day),"amount":COST,"price_id":"SP/"+str(p.docket)+"/"+FEE_TERMS}

static func act(s:Dictionary,cmd:String,args:Dictionary,busy:bool)->Dictionary:
	var p:Dictionary=s.get("shop_license",{})
	if p.is_empty() or args.get("docket")!=p.docket:return _denied("PERMIT_NOT_DUE")
	if cmd=="permit_enter":
		if not _can_call(s,busy):return _denied("PERMIT_NOT_DUE")
		p.stage="live"
		p.called_day=_day(s)
		s.visit=_actor(p)
		return _accepted("PERMIT_IN_WINDOW")
	if p.stage!="live" or s.visit!=_actor(p) or args.get("visit")!=s.visit.id or not _booth(s):return _denied("PERMIT_WRONG_VISIT")
	if cmd=="permit_leave":
		leave(s)
		return _accepted("PERMIT_LEFT")
	if cmd=="permit_confirm":
		if args.get("price_id")!="SP/"+str(p.docket)+"/"+FEE_TERMS:return _denied("PERMIT_WRONG_PRICE")
		if int(s.cash)<COST:return _denied("PERMIT_NO_CASH")
		p.receipt=_document(p)
		p.stage="issued"
		s.visit={}
		return _accepted("PERMIT_ISSUED",COST)
	return _denied("PERMIT_UNKNOWN")

static func leave(s:Dictionary)->void:
	var p:Dictionary=s.get("shop_license",{})
	if p.get("stage","")=="live" and s.visit.get("side","")==SIDE:
		p.stage="waiting"
		p.called_day=0
		p.next_day=_day(s)+1
		s.visit={}
