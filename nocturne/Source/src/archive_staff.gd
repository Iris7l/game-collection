extends RefCounted
## One optional fictional paperwork reviewer alongside a persistent ordinary
## visit. No authority to decide identity, arrest anyone, or transact goods.
const Folio=preload("res://src/portrait_folio_rules.gd")
const CLERK:="archive_reviewer_lianshu"
const FIELDS:=["case_id","visit_id","token_id","subject_id"]

static func _no(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _yes(code:String)->Dictionary:
	return {"ok":true,"code":code}

static func _same(a:Dictionary,b:Dictionary)->bool:
	if a.is_empty() or b.is_empty():return false
	for k in FIELDS:
		if not a.get(k) is String or a.get(k)!=b.get(k):return false
	return true

static func _proof(s:Dictionary,subject:Dictionary)->Dictionary:
	for original in s.get("portrait_receipts",[]):
		if original.status=="matched" and _same(original,subject):return original
	return {}

static func _current(s:Dictionary)->Dictionary:
	var raw:=Folio.active(s)
	if raw.is_empty() or _proof(s,raw).is_empty() or str(raw.waypoint)!=Folio.PATTERN_WAYPOINT or str(raw.clasp)!=Folio.PATTERN_CLASP:return {}
	return raw

static func view(s:Dictionary)->Dictionary:
	var p:Dictionary=s.get("staff_presence",{})
	if not p.is_empty():return p.duplicate(true)
	var raw:=_current(s)
	if raw.is_empty():return {}
	return {"case_id":raw.case_id,"visit_id":raw.visit_id,"token_id":raw.token_id,"subject_id":raw.subject_id,
		"original_receipt":_proof(s,raw).receipt_id,"clerk":CLERK,"state":"ready","clasp":raw.clasp,"waypoint":raw.waypoint}

static func _end(s:Dictionary,why:String)->void:
	var p:Dictionary=s.staff_presence
	p.state="closed"
	p.closed_day=int(s.day)
	p.closed_rev=int(s.rev)+1
	p.reason=why

static func reconcile(s:Dictionary)->void:
	var p:Dictionary=s.get("staff_presence",{})
	if p.get("state","")=="live" and not _same(p,_current(s)):
		_end(s,"original_visit_ended")

static func act(s:Dictionary,cmd:String,a:Dictionary)->Dictionary:
	var raw:=_current(s)
	if raw.is_empty() or not _same(raw,a):return _no("CS2_NO_CURRENT_PROOF")
	var p:Dictionary=s.get("staff_presence",{})
	if cmd=="archive_staff_request":
		if not p.is_empty():return _no("CS2_ALREADY_REQUESTED")
		if a.get("basis")!="manual_paper_recheck" or a.get("clasp")!=raw.clasp or a.get("waypoint")!=raw.waypoint:
			return _no("CS2_NEEDS_MANUAL_CHECK")
		var prior:=_proof(s,raw)
		s["staff_presence"]={"case_id":raw.case_id,"visit_id":raw.visit_id,"token_id":raw.token_id,
			"subject_id":raw.subject_id,"original_receipt":prior.receipt_id,"clerk":CLERK,"state":"live",
			"clasp":raw.clasp,"waypoint":raw.waypoint,"opened_day":int(s.day),"opened_rev":int(s.rev)+1,
			"closed_day":0,"closed_rev":0,"reason":""}
		return _yes("CS2_STAFF_PRESENT")
	if cmd=="archive_staff_end":
		if p.get("state","")!="live" or not _same(p,raw):return _no("CS2_NOT_PRESENT")
		_end(s,"paper_review_closed")
		return _yes("CS2_STAFF_FINISHED")
	return _no("CS2_UNKNOWN")

static func valid(s:Dictionary,committing:=false)->bool:
	if not s.has("staff_presence"):return true
	if not s.staff_presence is Dictionary or not bool(s.get("strict_day",false)):return false
	var p:Dictionary=s.staff_presence
	if p.size()!=14 or p.get("clerk","")!=CLERK or not p.get("visit_id") is String:return false
	var original:=Folio._token(s,p.visit_id)
	if original.is_empty() or not _same(original,p) or original.waypoint!=Folio.PATTERN_WAYPOINT or p.get("waypoint")!=original.waypoint or p.get("clasp")!=original.clasp:return false
	var matched:=_proof(s,original)
	if matched.is_empty() or p.get("original_receipt")!=matched.receipt_id or p.get("opened_day")!=matched.day:return false
	if not p.get("opened_rev") is int or p.opened_rev<1 or p.opened_rev>int(s.rev)+(1 if committing else 0):return false
	if p.get("state","")=="live":
		return _same(p,_current(s)) and p.opened_day==int(s.day) and p.get("closed_rev")==0 and p.get("closed_day")==0 and p.get("reason")==""
	if p.get("state","")=="closed":
		return p.get("closed_day")==p.opened_day and p.get("reason","") in ["original_visit_ended","paper_review_closed"] and p.get("closed_rev") is int and p.closed_rev>p.opened_rev and p.closed_rev<=int(s.rev)+(1 if committing else 0)
	return false
