extends RefCounted
## Original voluntary after-roster mail handoff. No relation to the portrait
## file, folded consignment, actual identification, fines, or personnel action.
const DAY:=2
const PERSON:="xi_yin"
const PERSON_LABEL:="习音"
const SIDE:="courier_slip"
const VISIT_ID:="desk.d002.r01"
const ISSUER:="return_archive_union"
const B17:="B-17"
const TITLE:="回潮档社 · 留存联"
const CHAT:="本班抄件，不是提货凭证。可放值班槽，也可谢绝。"

static func dispatch(s:Dictionary)->String:
	return "RC-%s/D02-R1"%str(s.seed)

static func _calendar_idle(s:Dictionary)->bool:
	return s.get("exp",{}).get("visits",{}).get("active","")==""

static func available(s:Dictionary)->bool:
	return s.get("strict_day",false) and s.day==DAY and s.phase=="open" and s.last_closed==1 and s.visits_left==0 and s.visit.is_empty() and _calendar_idle(s) and not s.has("counter_courier")

static func visit(s:Dictionary)->Dictionary:
	return {"id":VISIT_ID,"npc":PERSON,"display":PERSON_LABEL,"role_label":"档社递联","side":SIDE,"want":"",
		"item":{},"quote":1,"round":0,"agreed":0,"budget":0,"quote_uid":"","line":CHAT,"courier_session":dispatch(s)}

static func create(s:Dictionary)->Dictionary:
	return {"id":dispatch(s),"day":DAY,"case_type":"after_roster_letter","visit_id":VISIT_ID,"carrier":PERSON,"issuer":ISSUER,
		"proof_uid":dispatch(s)+"/copy","addressee":B17,"owner":ISSUER,"holder":"courier","stage":"waiting","custody_day":0,"amount":0,
		"outcome":"unreceived"}

static func view(s:Dictionary)->Dictionary:
	var card:Dictionary=s.get("counter_courier",{})
	if not card.is_empty():
		return {"state":str(card.stage),"id":card.id,"uid":card.proof_uid,"visit_id":card.visit_id,"holder":card.holder,
			"addressee":card.addressee,"issuer_label":"回潮档社","title":TITLE,"person":PERSON_LABEL,
			"owner_label":"回潮档社","day":card.day,"amount":0}
	if available(s):return {"state":"available","id":dispatch(s),"uid":dispatch(s)+"/copy","visit_id":VISIT_ID,"person":PERSON_LABEL}
	return {}

static func _no(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _yes(code:String,text:String)->Dictionary:
	return {"ok":true,"code":code,"message":text}

static func apply(s:Dictionary,action:String,a:Dictionary)->Dictionary:
	if action=="courier_enter":
		if not available(s):return _no("COURIER_NOT_DUE")
		if a.get("dispatch")!=dispatch(s):return _no("COURIER_WRONG_DISPATCH")
		s["counter_courier"]=create(s)
		s.visit=visit(s)
		return _yes("COURIER_IN_WINDOW","习音拿着本班留存联到了柜口。暂存或谢绝都不收费。")
	var c:Dictionary=s.get("counter_courier",{})
	if c.get("stage")!="waiting" or s.phase!="open" or s.visit.get("side")!=SIDE or s.visit.get("id")!=VISIT_ID:return _no("COURIER_NO_CARRIER")
	if a.get("visit")!=VISIT_ID or a.get("dispatch")!=c.id or a.get("uid")!=c.proof_uid:return _no("COURIER_WRONG_DISPATCH")
	match action:
		"courier_receive":
			if a.get("slot")!="paper_b17":return _no("COURIER_WRONG_TRAY")
			c.holder="desk_b17"
			c.stage="kept"
			c.custody_day=DAY
			c.outcome="temporarily_held"
			s.visit={}
			return _yes("COURIER_KEPT","同一留存联已放入值班槽；产权仍在档社，本班未发生收付款。")
		"courier_refuse":
			c.stage="returned"
			c.outcome="declined"
			s.visit={}
			return _yes("COURIER_DECLINED","习音收回了原联；不扣款，也不重约。")
	return _no("COURIER_UNKNOWN")

static func close_shift(s:Dictionary)->void:
	# Ordinary closing remains available. A still-held-in-hand letter at the
	# guest side is returned; ignoring the appointment creates no receipt.
	var c:Dictionary=s.get("counter_courier",{})
	if c.get("stage")=="waiting" and s.visit.get("side")==SIDE:
		c.stage="returned"
		c.outcome="closed_unreceived"
		s.visit={}

static func valid(s:Dictionary)->bool:
	var v:Dictionary=s.get("visit",{})
	var is_live:bool=v.get("side")==SIDE
	if not s.has("counter_courier"):return not is_live
	if not s.counter_courier is Dictionary or not s.get("strict_day",false) or s.day<DAY:return false
	var r:Dictionary=s.counter_courier
	var initial:=create(s)
	for k in ["id","day","case_type","visit_id","carrier","issuer","proof_uid","addressee","owner","amount"]:
		if r.get(k)!=initial[k]:return false
	if (s.items as Array).any(func(it):return it is Dictionary and it.get("uid")==r.proof_uid):return false
	if r.get("stage")=="waiting":
		return r.get("holder")=="courier" and r.get("outcome")=="unreceived" and r.get("custody_day")==0 and is_live and v==visit(s) and s.phase=="open" and s.day==DAY and s.visits_left==0 and _calendar_idle(s)
	if is_live:return false
	if r.get("stage")=="kept":
		return r.get("holder")=="desk_b17" and r.get("custody_day")==DAY and r.get("outcome")=="temporarily_held"
	if r.get("stage")=="returned":
		return r.get("holder")=="courier" and r.get("custody_day")==0 and r.get("outcome") in ["declined","closed_unreceived"]
	return false
