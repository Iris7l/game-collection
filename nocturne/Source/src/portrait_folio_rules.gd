extends RefCounted
## Original fictional archived waypoint patterns, not identification of
## a real person. No authority, detention, time, stock or visitor scheduling.
const PROFILE:="greenhouse_runner"
const SCHOOL_DAY:=3
const PATTERN_CLASP:="wedge"
const PATTERN_WAYPOINT:="C-2"
const CELLS:={"d003.v03":"C-2","d003.v04":"K-4"}
const ART:={"C-2":"record_chenlu","K-4":"record_linyu"}

static func _token(st:Dictionary,id:String)->Dictionary:
	if not CELLS.has(id):return {}
	var mark:="FOLIO-WAY:%s:%s"%[str(st.seed),id]
	return {"case_id":mark,"visit_id":id,"token_id":mark+"/tile","subject_id":mark+"/sight","clasp":PATTERN_CLASP,
		"waypoint":CELLS[id],"picture":ART[CELLS[id]],"status":"unfiled","receipt_id":""}

static func active(st:Dictionary)->Dictionary:
	if not st.get("strict_day",false) or st.get("day",0)!=SCHOOL_DAY or st.get("phase","")!="open":return {}
	var v:Dictionary=st.get("visit",{})
	if v.get("npc","")!=PROFILE or not v.get("key") is String or v.get("commission",false) or v.has("ticket") or not v.get("side") in ["offers","seeks"]:return {}
	return _token(st,str(v.get("id","")))

static func _sealed(st:Dictionary,id:String)->Dictionary:
	for row in st.get("portrait_receipts",[]):
		if row.case_id==id:return row
	return {}

static func _amendment(st:Dictionary,id:String)->Dictionary:
	for row in st.get("portrait_corrections",[]):
		if row.case_id==id:return row
	return {}

static func _history(st:Dictionary,r:Dictionary)->Dictionary:
	var correction:=_amendment(st,r.case_id)
	return {"case_id":str(r.case_id),"first_day":int(r.day),"first_receipt":str(r.receipt_id),
		"first_cell":PATTERN_WAYPOINT,"first_delta":int(r.reputation_delta),"corrected":not correction.is_empty(),
		"actual_waypoint":str(correction.get("waypoint","")),"correction_day":int(correction.get("day",0)),
		"correction_rev":int(correction.get("filing_rev",0))}

static func read(st:Dictionary)->Dictionary:
	if st.get("phase","")!="open" or not st.get("strict_day",false):return {}
	var subject:=active(st)
	var history:Array=[]
	for row in st.get("portrait_receipts",[]):
		if row.status=="mistaken":history.append(_history(st,row))
	if st.day!=SCHOOL_DAY and history.is_empty():return {}
	var prior:=_sealed(st,str(subject.get("case_id",""))) if not subject.is_empty() else {}
	if not prior.is_empty():
		subject.status=str(prior.status)
		subject.receipt_id=str(prior.receipt_id)
		if prior.status=="mistaken":
			subject["record"]=_history(st,prior)
			subject["can_correct"]=not bool(subject.record.corrected)
	return {"pattern":{"clasp":PATTERN_CLASP,"waypoint":PATTERN_WAYPOINT},"current":subject,"history":history}

static func correct(st:Dictionary,args:Dictionary)->Dictionary:
	var deal:=active(st)
	if deal.is_empty():return {"ok":false,"code":"PORTRAIT_NO_VISITOR"}
	for k in ["case_id","visit_id","token_id","subject_id"]:
		if args.get(k)!=deal[k]:return {"ok":false,"code":"PORTRAIT_WRONG_PAPER"}
	var prior:=_sealed(st,deal.case_id)
	if prior.get("status","")!="mistaken":return {"ok":false,"code":"PORTRAIT_CORRECTION_NO_MISTAKE"}
	if not _amendment(st,deal.case_id).is_empty():return {"ok":false,"code":"PORTRAIT_CORRECTION_ALREADY"}
	if args.get("basis","")!="not_this_folio" or args.get("waypoint","")!=deal.waypoint or deal.waypoint==PATTERN_WAYPOINT:
		return {"ok":false,"code":"PORTRAIT_CORRECTION_WRONG_CELL"}
	var record:={"case_id":deal.case_id,"visit_id":deal.visit_id,"token_id":deal.token_id,"subject_id":deal.subject_id,
		"day":int(st.day),"filing_rev":int(st.rev)+1,"original_receipt":prior.receipt_id,"clasp":deal.clasp,
		"from":PATTERN_WAYPOINT,"waypoint":deal.waypoint,"placement":"not_this_folio","reputation_delta":0,
		"commit_departure_allowed":false}
	if not st.has("portrait_corrections"):st["portrait_corrections"]=[]
	st.portrait_corrections.append(record)
	return {"ok":true,"code":"PORTRAIT_CORRECTED","message":"已追加同号更正。原签与原信誉记录保留，不重结账。","proof":record}

static func decide(st:Dictionary,args:Dictionary)->Dictionary:
	var deal:=active(st)
	if deal.is_empty():return {"ok":false,"code":"PORTRAIT_NO_VISITOR"}
	for k in ["case_id","visit_id","token_id","subject_id"]:
		if args.get(k)!=deal[k]:return {"ok":false,"code":"PORTRAIT_WRONG_PAPER"}
	if args.get("clasp")!=deal.clasp or args.get("waypoint")!=deal.waypoint or args.get("basis")!="marked_folio":
		return {"ok":false,"code":"PORTRAIT_UNDRAFTED"}
	if not st.has("portrait_receipts"):st["portrait_receipts"]=[]
	for r in st.portrait_receipts:
		if r.case_id==deal.case_id:return {"ok":false,"code":"PORTRAIT_ALREADY_CLOSED"}
	var correct:bool=deal.clasp==PATTERN_CLASP and deal.waypoint==PATTERN_WAYPOINT
	var change:int=0 if correct else -mini(1,int(st.reputation))
	var line:={"case_id":deal.case_id,"visit_id":deal.visit_id,"token_id":deal.token_id,"subject_id":deal.subject_id,
		"day":SCHOOL_DAY,"status":"matched" if correct else "mistaken","receipt_id":str(deal.case_id)+"/sealed",
		"reputation_delta":change,"commit_departure_allowed":false}
	st.reputation+=change
	st.portrait_receipts.append(line)
	return {"ok":true,"code":"PORTRAIT_MATCHED" if correct else "PORTRAIT_MISTAKEN",
		"message":"现访纸单已结。没有费用，继续原交易。" if correct else ("图样不符，柜面信誉少 1。没有费用，仍可正常交易。" if change<0 else "图样不符。没有费用，仍可正常交易。"),
		"proof":line}

static func valid(st:Dictionary,committing:=false)->bool:
	if not st.has("portrait_receipts"):return not st.has("portrait_corrections")
	if not st.portrait_receipts is Array or st.portrait_receipts.size()>CELLS.size() or st.day<SCHOOL_DAY or not st.get("strict_day",false):return false
	var seen:={}
	for row in st.portrait_receipts:
		if not row is Dictionary or row.get("day")!=SCHOOL_DAY:return false
		if not row.get("case_id") is String or not row.get("visit_id") is String or seen.has(row.case_id):return false
		var source:=_token(st,row.visit_id)
		if source.is_empty() or row.case_id!=source.case_id or row.get("subject_id")!=source.subject_id or row.get("token_id")!=source.token_id:return false
		if row.get("receipt_id")!=str(source.case_id)+"/sealed" or row.get("commit_departure_allowed")!=false:return false
		var valid_state:="matched" if source.clasp==PATTERN_CLASP and source.waypoint==PATTERN_WAYPOINT else "mistaken"
		if row.get("status")!=valid_state or (row.get("reputation_delta")!=0 and (valid_state!="mistaken" or row.get("reputation_delta")!=-1)):return false
		seen[row.case_id]=true
	if not st.has("portrait_corrections"):return true
	if not st.portrait_corrections is Array or st.portrait_corrections.is_empty() or st.portrait_corrections.size()>seen.size():return false
	var done:={}
	for row in st.portrait_corrections:
		if not row is Dictionary or row.size()!=13 or not row.get("case_id") is String or done.has(row.case_id):return false
		var prior:=_sealed(st,row.case_id)
		if prior.get("status","")!="mistaken":return false
		for k in ["visit_id","token_id","subject_id"]:
			if row.get(k)!=prior[k]:return false
		var paper:=_token(st,str(prior.visit_id))
		if paper.is_empty() or row.get("clasp")!=paper.clasp or row.get("from")!=PATTERN_WAYPOINT or row.get("waypoint")!=paper.waypoint or paper.waypoint==PATTERN_WAYPOINT:return false
		if row.get("day")!=prior.day or row.get("placement")!="not_this_folio" or row.get("original_receipt")!=prior.receipt_id or row.get("reputation_delta")!=0 or row.get("commit_departure_allowed")!=false:return false
		if not row.get("filing_rev") is int or row.filing_rev<1 or row.filing_rev>int(st.rev)+(1 if committing else 0):return false
		done[row.case_id]=true
	return true
