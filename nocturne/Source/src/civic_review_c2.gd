extends RefCounted
## This city's fictional civic desk checks a paper route, not a person.
## The authoritative record never replaces the guest visit or moves custody.
const Folio=preload("res://src/portrait_folio_rules.gd")
const OFFICER:="civic_duty_reviewer"
const TITLE:=["case_id","visit_id","token_id","subject_id","original_receipt"]

static func _result(ok:bool,code:String)->Dictionary:
	return {"ok":ok,"code":code}

static func _same(a:Dictionary,b:Dictionary)->bool:
	for k:String in TITLE:
		var fact:Variant=a.get(k)
		if not fact is String or str(fact).is_empty() or b.get(k)!=fact:return false
	return true

static func _evidence(s:Dictionary,source:Dictionary)->Dictionary:
	if source.is_empty() or source.get("waypoint")!=Folio.PATTERN_WAYPOINT or source.get("clasp")!=Folio.PATTERN_CLASP:return {}
	var row:=Folio._sealed(s,str(source.case_id))
	if row.get("status")!="matched" or row.get("commit_departure_allowed")!=false:return {}
	for k:String in ["case_id","visit_id","token_id","subject_id"]:
		if row.get(k)!=source.get(k):return {}
	return {"case_id":source.case_id,"visit_id":source.visit_id,"token_id":source.token_id,
		"subject_id":source.subject_id,"original_receipt":row.receipt_id}

static func _current(s:Dictionary)->Dictionary:
	return _evidence(s,Folio.active(s))

static func _blocked(s:Dictionary)->bool:
	return s.get("staff_presence",{}).get("state","")=="live" or s.get("shop_license",{}).get("stage","")=="live" or not str(s.get("exp",{}).get("visits",{}).get("active","")).is_empty()

static func live(s:Dictionary)->bool:
	return s.get("civic_review",{}).get("state","")=="live"

static func view(s:Dictionary)->Dictionary:
	if s.has("civic_review"):return s.civic_review.duplicate(true)
	if _blocked(s):return {}
	var current:=_current(s)
	if current.is_empty():return {}
	current["officer"]=OFFICER
	current["state"]="ready"
	return current

static func _finish(s:Dictionary,reason:String)->void:
	var row:Dictionary=s.civic_review
	row.state="closed"
	row.closed_day=int(s.day)
	row.closed_rev=int(s.rev)+1
	row.reason=reason

static func reconcile(s:Dictionary)->void:
	if live(s) and not _same(s.civic_review,_current(s)):
		_finish(s,"original_visit_ended")

static func apply(s:Dictionary,cmd:String,args:Dictionary)->Dictionary:
	var proof:=_current(s)
	if not _same(proof,args) or args.get("visit")!=proof.get("visit_id") or args.get("basis")!="original_c2_paper":
		return _result(false,"CIVIC_REVIEW_WRONG_ORIGINAL")
	if cmd=="civic_review_request":
		if s.has("civic_review"):return _result(false,"CIVIC_REVIEW_ALREADY_RECORDED")
		if _blocked(s):return _result(false,"CIVIC_REVIEW_BUSY")
		proof["officer"]=OFFICER
		proof["state"]="live"
		proof["opened_day"]=int(s.day)
		proof["opened_rev"]=int(s.rev)+1
		proof["closed_day"]=0
		proof["closed_rev"]=0
		proof["reason"]=""
		s["civic_review"]=proof
		return _result(true,"CIVIC_REVIEW_ARRIVED")
	if cmd!="civic_review_close" or not live(s) or not _same(s.civic_review,proof):
		return _result(false,"CIVIC_REVIEW_NOT_PRESENT")
	_finish(s,"paper_review_closed")
	return _result(true,"CIVIC_REVIEW_CLOSED")

static func valid(s:Dictionary,committing:=false)->bool:
	if not s.has("civic_review"):return true
	if not s.civic_review is Dictionary or not bool(s.get("strict_day",false)):return false
	var row:Dictionary=s.civic_review
	if row.size()!=12 or row.get("officer")!=OFFICER or not row.get("visit_id") is String:return false
	var proof:=_evidence(s,Folio._token(s,str(row.visit_id)))
	if not _same(row,proof):return false
	var revision_cap:=int(s.rev)+(1 if committing else 0)
	if row.get("opened_day")!=Folio.SCHOOL_DAY or not row.get("opened_rev") is int or row.opened_rev<1 or row.opened_rev>revision_cap:return false
	if row.get("state","")=="live":
		return not _blocked(s) and row.opened_day==int(s.day) and _same(row,_current(s)) and row.get("closed_day")==0 and row.get("closed_rev")==0 and row.get("reason")==""
	if row.get("state","")!="closed":return false
	return row.get("closed_day")==row.opened_day and row.get("closed_rev") is int and row.closed_rev>row.opened_rev and row.closed_rev<=revision_cap and row.get("reason") in ["paper_review_closed","original_visit_ended"]
