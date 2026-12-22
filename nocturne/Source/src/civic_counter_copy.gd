extends RefCounted
## A fictional paper copy for B-17. The matched source remains read-only.
const Civic=preload("res://src/civic_review_c2.gd")
const KEY:="civic_counter_copy"
const VERSION:=1

static func _id(original:String)->String:
	return original+"/shop-copy"

static func _origin(s:Dictionary)->Dictionary:
	return s.get("civic_review",{})

static func _row(s:Dictionary)->Dictionary:
	return s.get(KEY,{})

static func record(s:Dictionary)->Dictionary:
	# Called only on the transaction copy AFTER the real original close.
	if s.has(KEY) or not Civic.valid(s,true):return {}
	var old:=_origin(s)
	if old.get("state")!="closed" or old.get("reason")!="paper_review_closed":return {}
	if old.get("closed_day")!=s.day or old.get("closed_rev")!=int(s.rev)+1:return {}
	return {"version":VERSION,"service_id":_id(str(old.original_receipt)),"case_id":old.case_id,
		"original_receipt":old.original_receipt,"booked_rev":old.closed_rev,"pickup_day":int(old.closed_day)+1,"receipt":{}}

static func valid(s:Dictionary,committing:=false)->bool:
	if not s.has(KEY):return true
	if not s.get(KEY) is Dictionary or not Civic.valid(s,committing):return false
	var row:=_row(s)
	var old:=_origin(s)
	if row.size()!=7 or not row.get("version") is int or row.version!=VERSION:return false
	if old.get("state")!="closed" or old.get("reason")!="paper_review_closed":return false
	for k:String in ["case_id","original_receipt"]:
		if not row.get(k) is String or row.get(k)!=old.get(k):return false
	if row.get("service_id")!=_id(str(old.original_receipt)) or not row.get("booked_rev") is int or row.booked_rev!=old.closed_rev:return false
	if not row.get("pickup_day") is int or row.pickup_day!=int(old.closed_day)+1:return false
	if not row.get("receipt") is Dictionary:return false
	var receipt:Dictionary=row.receipt
	if receipt.is_empty():return true
	if receipt.size()!=3 or receipt.get("id")!=str(row.service_id)+"/received":return false
	if not receipt.get("day") is int or receipt.day!=row.pickup_day or receipt.day>int(s.day):return false
	return receipt.get("rev") is int and receipt.rev>row.booked_rev and receipt.rev<=int(s.rev)+(1 if committing else 0)

static func pending(s:Dictionary)->bool:
	var row:=_row(s)
	return not row.is_empty() and row.receipt.is_empty() and row.pickup_day==s.day

static func matches(s:Dictionary,args:Dictionary)->bool:
	var row:=_row(s)
	return not row.is_empty() and args.get("service_id")==row.service_id and args.get("original_receipt")==row.original_receipt

static func issue(s:Dictionary)->Dictionary:
	if not pending(s):return {}
	var row:=_row(s)
	row.receipt={"id":str(row.service_id)+"/received","day":int(s.day),"rev":int(s.rev)+1}
	return {"id":row.receipt.id,"case_id":row.case_id,"original_receipt":row.original_receipt,"day":row.receipt.day}

static func project(s:Dictionary,allowed:bool,session:Dictionary)->Dictionary:
	var row:=_row(s)
	if row.is_empty():return {}
	var receipt:Dictionary=row.receipt
	var stage:="booked"
	if not receipt.is_empty():stage="received"
	elif int(s.day)>int(row.pickup_day):stage="expired"
	elif int(s.day)==int(row.pickup_day):
		stage="ready" if allowed else "waiting"
		if allowed and not session.is_empty():stage="live"
	var out:={"state":stage,"case_id":row.case_id,"original_receipt":row.original_receipt,"pickup_day":row.pickup_day}
	if stage in ["ready","live"]:
		out["service_id"]=row.service_id
		out["officer"]=Civic.OFFICER
		if stage=="live":out["session_id"]=session.id
	if stage=="received":out["receipt"]=receipt.id
	return out
