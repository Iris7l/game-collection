extends RefCounted
## Typed content registry. Data may authorize listed optional intents, never a script, payment or grant.
const SCHEMA:=1
const CONTENT:="service_ring.supper_stub"
const ALIAS:="sr_supper_stub"
const VENDOR:="staple_counter"
const SKU:="ration_pack"
const PATH:="res://data/narrative/registry_service_ring.json"
const CAP:=4
const BUY_DAYS:=[5,26]
const COOL_DOWN:=7
const ACTIVE:=["registered","review_live","inspected","return_path","invited","confirmed","buyer_live"]
const END:=["sold","returned","withdrawn","expired","unavailable"]
const EFFECTS:=["quote_exact","open_existing_return","withdraw_intent"]
const PROFILE_CODES:=["review","buyer"]
const TIMING:={"min_day":5,"max_day":26,"review_from":1,"review_days":2,"rsvp_after":1,"buyer_after":2,"buyer_days":2}

static func _int(v:Variant,lo:int=0,hi:int=10000000)->bool:
	return v is int and v>=lo and v<=hi

static func _text(v:Variant,max_len:int=320)->bool:
	return v is String and not v.is_empty() and v.length()<=max_len

static func _id(v:Variant,prefix:String,len:int)->bool:
	return _text(v,len) and v.length()==len and v.begins_with(prefix) and v.substr(prefix.length()).is_valid_int() and v.substr(prefix.length()).to_int()>0

static func _bounded_keys(d:Dictionary,allow:Array)->bool:
	for k in d:
		if not k in allow:return false
	return true

static func load_definition()->Dictionary:
	if not FileAccess.file_exists(PATH):return {}
	var raw:Variant=JSON.parse_string(FileAccess.get_file_as_string(PATH))
	if not raw is Dictionary:return {}
	return parse_definition(raw.runtime) if raw.get("runtime") is Dictionary else {}

static func parse_definition(raw:Dictionary)->Dictionary:
	if not _bounded_keys(raw,["schema","pack_id","events"]) or raw.get("schema")!=SCHEMA or raw.get("pack_id")!="service_ring_d05_26":
		return {}
	if not raw.get("events") is Array or raw.events.size()!=1 or not raw.events[0] is Dictionary:return {}
	var d:Dictionary=raw.events[0]
	if not _bounded_keys(d,["content_id","alias","trigger","timing","effects","presentation","locale"]):return {}
	if d.get("content_id")!=CONTENT or d.get("alias")!=ALIAS or d.get("effects")!=EFFECTS:return {}
	if d.get("trigger")!={"domain":"staple","code":"STAPLE_BOUGHT","vendor":VENDOR,"def":SKU}:return {}
	if not d.get("timing") is Dictionary or d.timing.size()!=TIMING.size():return {}
	for k in TIMING:
		var v:Variant=d.timing.get(k)
		if not (v is int or v is float) or v!=TIMING[k]:return {}
	if not d.get("presentation") is Dictionary or d.presentation.size()!=2 or not d.get("locale") is Dictionary or d.locale.size()!=2:return {}
	for key in PROFILE_CODES:
		var p:Variant=d.presentation.get(key)
		if not p is Dictionary or not _bounded_keys(p,["npc","side","item","quote_bp","budget_bp","min_quality","tier"]):return {}
		if p.get("item")!=SKU:return {}
		if key=="review":
			if p.get("npc")!="he_lu" or p.get("side")!="service" or p.get("tier")!="civic":return {}
		else:
			if p.get("npc")!="mi_su" or p.get("side")!="seeks" or p.get("tier")!="neighborhood":return {}
			if p.get("quote_bp")!=10400 or p.get("budget_bp")!=10400 or p.get("min_quality")!=55:return {}
	for lang in ["zh_CN","en"]:
		var row:Variant=d.locale.get(lang)
		if not row is Dictionary:return {}
		for k in ["title","review_name","review_line","buyer_name","buyer_line","eligible","registered","go_return",
			"terminal_sold","terminal_returned","terminal_withdrawn","terminal_expired","terminal_unavailable"]:
			if not _text(row.get(k)):return {}
		for k in row:
			if not _text(k,64) or not _text(row[k],512):return {}
	var normalized:=d.duplicate(true)
	for k in ["quote_bp","budget_bp","min_quality"]:
		normalized.presentation.buyer[k]=int(normalized.presentation.buyer[k])
	for k in normalized.timing:normalized.timing[k]=int(normalized.timing[k])
	return normalized

static func profile(d:Dictionary,which:String,ticket:String)->Dictionary:
	if d.is_empty() or not which in PROFILE_CODES or ticket.is_empty():return {}
	var ret:Dictionary=d.presentation[which].duplicate(true)
	ret["name"]=d.locale.zh_CN[which+"_name"]
	ret["line_zh"]=d.locale.zh_CN[which+"_line"]
	ret["line_en"]=d.locale.en[which+"_line"]
	ret["ticket"]=ticket
	ret["provenance"]="content_registry:"+CONTENT
	return ret

static func init()->Dictionary:
	return {"schema":SCHEMA,"episodes":[]}

static func active(s:Dictionary)->Dictionary:
	for x in s.get("episodes",[]):
		if x.status in ACTIVE:return x
	return {}

static func used(s:Dictionary,uid:String,bill:String)->bool:
	for x in s.get("episodes",[]):
		if x.uid==uid or x.invoice==bill:return true
	return false

static func capacity(s:Dictionary,day:int)->String:
	if not active(s).is_empty():return "REGISTRY_ACTIVE"
	if s.get("episodes",[]).size()>=CAP:return "REGISTRY_CAP"
	if not s.get("episodes",[]).is_empty() and day<int(s.episodes.back().accepted_day)+COOL_DOWN:return "REGISTRY_COOLDOWN"
	return ""

static func typed_purchase(receipt:Dictionary,invoice:Dictionary)->Dictionary:
	if receipt.get("kind")!="buy" or receipt.get("vendor")!=VENDOR or receipt.get("def")!=SKU or receipt.get("shelf")!="shift_shelf":return {}
	if not _id(receipt.get("id"),"st",9) or not _id(receipt.get("uid"),"i",8) or not _int(receipt.get("day"),BUY_DAYS[0],BUY_DAYS[1]):
		return {}
	if not _int(receipt.get("cost"),1,100000) or invoice.get("id")!=receipt.id or invoice.get("uid")!=receipt.uid or invoice.get("paid")!=receipt.cost:
		return {}
	if invoice.get("day")!=receipt.day or invoice.get("def")!=SKU or invoice.get("shelf")!="shift_shelf" or invoice.get("return_until")!=receipt.day+2:
		return {}
	return {"scope":CONTENT,"domain":"staple","code":"STAPLE_BOUGHT","event_id":receipt.id,
		"ordinal":int(str(receipt.id).substr(2)),"vendor":VENDOR,"uid":receipt.uid,"invoice":invoice.id,
		"def":SKU,"paid":receipt.cost,"day":receipt.day,"return_until":invoice.return_until}

static func _typed_shape(f:Variant)->bool:
	return f is Dictionary and _bounded_keys(f,["scope","domain","code","event_id","ordinal","vendor","uid","invoice","def","paid","day","return_until"]) and \
		f.get("scope")==CONTENT and f.get("domain")=="staple" and f.get("code")=="STAPLE_BOUGHT" and f.get("vendor")==VENDOR and f.get("def")==SKU and \
		_id(f.get("uid"),"i",8) and _id(f.get("invoice"),"st",9) and f.get("event_id")==f.invoice and f.get("ordinal")==int(str(f.invoice).substr(2)) and \
		_int(f.get("paid"),1,100000) and _int(f.get("day"),BUY_DAYS[0],BUY_DAYS[1]) and f.get("return_until")==f.day+2

static func start(s:Dictionary,d:Dictionary,f:Dictionary,day:int)->Dictionary:
	if d.is_empty() or not _typed_shape(f) or used(s,f.uid,f.invoice) or not capacity(s,day).is_empty():return {}
	var earliest:int=f.day+d.timing.review_from
	var latest:int=earliest+d.timing.review_days-1
	if day<earliest or day>latest:return {}
	var id:="sr-"+str(f.invoice)
	var ret:={"content_id":CONTENT,"id":id,"uid":f.uid,"invoice":f.invoice,"proof":f.duplicate(true),"accepted_day":day,
		"status":"registered","review_due":earliest,"review_end":latest,"review_ticket":"r-review-"+id,"review_day":0,"seen_day":0,
		"choice_day":0,"rsvp_day":0,"buyer_due":0,"buyer_end":0,"buyer_ticket":"","buyer_day":0,
		"closed_day":0,"reason":"","outcome":{}}
	s.episodes.append(ret)
	return ret

static func readiness(x:Dictionary,day:int)->String:
	if x.get("status")=="registered" and day>=int(x.review_due) and day<=int(x.review_end):return "review"
	if x.get("status")=="confirmed" and day>=int(x.buyer_due) and day<=int(x.buyer_end):return "buyer"
	return ""

static func entered(x:Dictionary,kind:String,day:int)->bool:
	if kind.is_empty() or kind!=readiness(x,day):return false
	if kind=="review":x.status="review_live";x.review_day=day
	else:x.status="buyer_live";x.buyer_day=day
	return true

static func close(x:Dictionary,status:String,reason:String,day:int,outcome:Dictionary={})->bool:
	if not x.get("status") in ACTIVE or not status in END or reason.is_empty():return false
	x.status=status
	x.reason=reason
	x.closed_day=day
	x.outcome=outcome.duplicate(true)
	return true

static func respond(x:Dictionary,d:Dictionary,ticket:String,choice:String,day:int)->bool:
	if x.get("review_ticket")!=ticket or x.get("review_day")!=day:return false
	if choice=="inspect" and x.status=="review_live":
		x.status="inspected"
		x.seen_day=day
		return true
	if x.status!="inspected" or x.seen_day!=day:return false
	if choice=="forward":
		x.status="invited"
		x.choice_day=day
		x.buyer_due=day+d.timing.buyer_after
		x.buyer_end=x.buyer_due+d.timing.buyer_days-1
		x.buyer_ticket="r-buyer-"+str(x.id)
		return true
	if choice=="check_return" and day<=int(x.proof.return_until):
		x.choice_day=day
		x.status="return_path"
		return true
	if choice=="withdraw":
		x.choice_day=day
		return close(x,"withdrawn","REVIEW_WITHDRAWN",day)
	return false

static func rsvp(x:Dictionary,d:Dictionary,ticket:String,choice:String,day:int)->bool:
	if not x.get("status") in ["invited","confirmed"] or x.get("buyer_ticket")!=ticket:return false
	if day<int(x.choice_day)+int(d.timing.rsvp_after) or day>int(x.buyer_end):return false
	if choice=="cancel":return close(x,"withdrawn","INVITE_WITHDRAWN",day)
	if choice!="hold" or x.status!="invited":return false
	x.status="confirmed"
	x.rsvp_day=day
	return true

static func expire(x:Dictionary,day:int)->void:
	if x.get("status")=="registered" and day>x.review_end:close(x,"expired","REVIEW_WINDOW",day)
	elif x.get("status") in ["invited","confirmed"] and day>x.buyer_end:close(x,"expired","BUYER_WINDOW",day)
	elif x.get("status")=="return_path" and day>x.proof.return_until:close(x,"expired","RETURN_WINDOW",day)

static func outcome(x:Dictionary,status:String,id:String,day:int,amount:int)->bool:
	if not _text(id) or amount<1:return false
	if status=="sold" and x.get("status")=="buyer_live" and day==x.buyer_day:
		return close(x,"sold","EXACT_NAMED_SALE",day,{"kind":"sale","id":id,"day":day,"amount":amount})
	if status=="returned" and day<=x.proof.return_until:
		return close(x,"returned","SIGNED_ORIGINAL_RETURN",day,{"kind":"return","id":id,"day":day,"amount":amount})
	return false

static func valid(s:Variant,day:int)->bool:
	if not s is Dictionary or not _bounded_keys(s,["schema","episodes"]) or s.get("schema")!=SCHEMA or not s.get("episodes") is Array or not s.episodes.size() in range(1,CAP+1):
		return false
	var ids:Dictionary={}
	var uids:Dictionary={}
	var prior:=0
	var lives:=0
	for x in s.episodes:
		if not x is Dictionary or not _bounded_keys(x,["content_id","id","uid","invoice","proof","accepted_day","status","review_due","review_end","review_ticket",
			"review_day","seen_day","choice_day","rsvp_day","buyer_due","buyer_end","buyer_ticket","buyer_day","closed_day","reason","outcome"]):return false
		if not _typed_shape(x.get("proof")) or x.get("content_id")!=CONTENT or x.get("uid")!=x.proof.uid or x.get("invoice")!=x.proof.invoice:
			return false
		if x.get("id")!="sr-"+str(x.invoice) or ids.has(x.id) or uids.has(x.uid) or x.get("review_ticket")!="r-review-"+str(x.id):return false
		ids[x.id]=true
		uids[x.uid]=true
		for k in ["accepted_day","review_due","review_end","review_day","seen_day","choice_day","rsvp_day","buyer_due","buyer_end","buyer_day","closed_day"]:
			if not _int(x.get(k)):return false
		if not x.get("buyer_ticket") is String or not x.get("reason") is String or not x.get("outcome") is Dictionary:return false
		if x.review_due!=x.proof.day+TIMING.review_from or x.review_end!=x.review_due+TIMING.review_days-1 or \
			x.accepted_day<x.review_due or x.accepted_day>x.review_end or x.accepted_day>day or (prior>0 and x.accepted_day<prior+COOL_DOWN):
			return false
		prior=x.accepted_day
		if x.review_day!=0 and (x.review_day<x.accepted_day or x.review_day>x.review_end or x.review_day>day):return false
		if x.seen_day!=0 and x.seen_day!=x.review_day:return false
		if x.choice_day!=0 and x.choice_day!=x.seen_day:return false
		if x.buyer_ticket.is_empty():
			if x.buyer_due!=0 or x.buyer_end!=0 or x.rsvp_day!=0 or x.buyer_day!=0:return false
			if x.status in ["invited","confirmed","buyer_live","sold"]:return false
		else:
			if x.choice_day==0 or x.buyer_ticket!="r-buyer-"+str(x.id) or x.buyer_due!=x.choice_day+TIMING.buyer_after or x.buyer_end!=x.buyer_due+TIMING.buyer_days-1:
				return false
			if x.rsvp_day!=0 and (x.rsvp_day<x.choice_day+TIMING.rsvp_after or x.rsvp_day>x.buyer_end or x.rsvp_day>day):return false
			if x.buyer_day!=0 and (x.rsvp_day==0 or x.buyer_day<maxi(x.rsvp_day,x.buyer_due) or x.buyer_day>x.buyer_end or x.buyer_day>day):return false
		if x.status in ["review_live","inspected"] and not _int(x.review_day,day,day):return false
		if x.status=="registered" and (x.review_day!=0 or x.seen_day!=0 or x.choice_day!=0 or day>x.review_end):return false
		if x.status=="review_live" and (x.seen_day!=0 or x.choice_day!=0):return false
		if x.status=="inspected" and (x.seen_day!=day or x.choice_day!=0):return false
		if x.status=="return_path" and (x.choice_day>x.proof.return_until or day>x.proof.return_until or not x.buyer_ticket.is_empty()):return false
		if x.status=="invited" and (x.rsvp_day!=0 or x.buyer_day!=0 or day>x.buyer_end):return false
		if x.status=="confirmed" and (x.buyer_day!=0 or day>x.buyer_end):return false
		if x.status in ["return_path","invited","confirmed","buyer_live","sold"] and x.choice_day==0:return false
		if x.status in ["confirmed","buyer_live","sold"] and x.rsvp_day==0:return false
		if x.status=="buyer_live" and x.buyer_day!=day:return false
		if x.status in ACTIVE:
			lives+=1
			if x.closed_day!=0 or not x.reason.is_empty() or not x.outcome.is_empty():return false
		elif x.status in END:
			if not _int(x.closed_day,x.accepted_day,day) or not _text(x.reason,64):return false
			if x.status in ["sold","returned"]:
				if not _bounded_keys(x.outcome,["kind","id","day","amount"]) or not _text(x.outcome.get("id")) or \
					not _int(x.outcome.get("amount"),1,100000) or x.outcome.get("day")!=x.closed_day:return false
				if x.status=="sold" and (x.outcome.kind!="sale" or x.closed_day!=x.buyer_day):return false
				if x.status=="returned" and (x.outcome.kind!="return" or x.closed_day>x.proof.return_until):return false
			elif not x.outcome.is_empty():return false
		else:return false
	return lives<=1
