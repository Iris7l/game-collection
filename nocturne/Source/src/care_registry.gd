extends RefCounted
## Typed shared husbandry observation, intentionally owns no goods, fees, or visitor slots.
const SCHEMA:=1
const CONTENT:="service_ring.clean_lamp"
const ALIAS:="sr_clean_lamp"
const PATH:="res://data/narrative/registry_service_ring_care.json"
const CAP:=4
const POOL_CAP:=10000
const LIFE:=["watching","cleaned","proof_ready"]
const TERMINAL:=["archived","forgotten","withdrawn","moved","departed","shortage","expired"]
const TIMING:={"min_day":5,"max_day":26,"watch_from":1,"watch_days":2,"clean_days":2,"cooldown":7}
const EFFECTS:=["watch_exact_resident","open_existing_enclosure","archive_observation","forget_observation"]
const TRIGGER:={"domain":"husbandry","code":"H_RESTOCKED","action":"rat_feed","resource":"feed"}
const COPY_KEYS:=["title","signer","offer","offer_window","choose_resident","watch","withdraw","archive","forget","started",
	"cleanup_paid","cleanup_window","cleanup_pending","verified_ready","archived","forgotten","moved","departed","shortage","expired",
	"phase","resident","wrong_home","empty","duplicate","no_change","late","ignore","withdrawn","care_open","outcome_not_stored"]

static func num(v:Variant,lo:int=0,hi:int=10000000)->bool:
	return v is int and v>=lo and v<=hi

static func _text(v:Variant,n:int=600)->bool:
	return v is String and not v.is_empty() and v.length()<=n

static func _keys(d:Dictionary,allow:Array)->bool:
	if d.size()!=allow.size():return false
	for k in allow:
		if not d.has(k):return false
	return true

static func resident(v:Variant)->bool:
	return _text(v,9) and v.length()>=5 and v.begins_with("r") and v.substr(1).is_valid_int() and v.substr(1).to_int()>0

static func home(v:Variant)->bool:
	return _text(v,5) and v.length()>=2 and v.begins_with("h") and v.substr(1).is_valid_int() and v.substr(1).to_int()>0

static func load_definition()->Dictionary:
	if not FileAccess.file_exists(PATH):return {}
	var p:Variant=JSON.parse_string(FileAccess.get_file_as_string(PATH))
	return parse_definition(p.runtime) if p is Dictionary and p.get("runtime") is Dictionary else {}

static func parse_definition(p:Dictionary)->Dictionary:
	if not _keys(p,["schema","content_id","alias","trigger","timing","effects","locale"]):return {}
	if p.schema!=SCHEMA or p.content_id!=CONTENT or p.alias!=ALIAS or p.trigger!=TRIGGER or p.effects!=EFFECTS:return {}
	if not p.timing is Dictionary or not _keys(p.timing,TIMING.keys()) or not p.locale is Dictionary or not _keys(p.locale,["zh_CN","en"]):return {}
	for k in TIMING:
		if not (p.timing[k] is int or p.timing[k] is float) or p.timing[k]!=TIMING[k]:return {}
	for lang in ["zh_CN","en"]:
		var m:Variant=p.locale[lang]
		if not m is Dictionary or not _keys(m,COPY_KEYS):return {}
		for k in m:
			if not _text(m[k]):return {}
	var parsed:=p.duplicate(true)
	for k in TIMING:parsed.timing[k]=TIMING[k]
	return parsed

static func init()->Dictionary:
	return {"schema":SCHEMA,"episodes":[]}

static func authority()->Dictionary:
	return {"schema":SCHEMA,"receipts":[],"pins":{}}

static func active(state:Dictionary)->Dictionary:
	for x in state.get("episodes",[]):
		if x.stage in LIFE:return x
	return {}

static func log_key(day:int,rev:int)->String:
	return "care-feed-d%05d-r%08d"%[day,rev]

static func sold_feed(near:Dictionary,full:Dictionary,event:Dictionary,day:int,rev:int,paid:int)->Dictionary:
	# Called exclusively after actual native rat_feed success and deduction in the candidate.
	var qty:Variant=event.get("amount")
	if event.get("resource")!="feed" or not num(qty,1,POOL_CAP) or not num(paid,1,100000) or not num(day,TIMING.min_day,TIMING.max_day) or not num(rev,2):return {}
	if int(full.get("pool",-1))-int(near.get("pool",0))!=qty or int(near.get("wallet",0))-int(full.get("wallet",-1))!=paid:return {}
	if int(full.get("purchases",-1))-int(near.get("purchases",0))!=paid or int(full.get("care_total",-1))-int(near.get("care_total",0))!=paid:return {}
	return {"id":log_key(day,rev),"domain":TRIGGER.domain,"code":TRIGGER.code,"action":TRIGGER.action,"resource":TRIGGER.resource,
		"day":day,"rev":rev,"amount":qty,"paid":paid,"pool_before":near.pool,"pool_after":full.pool,"wallet_before":near.wallet,
		"wallet_after":full.wallet,"purchases_before":near.purchases,"purchases_after":full.purchases,
		"care_before":near.care_total,"care_after":full.care_total}

static func _feed(f:Variant,day:int,rev:int)->bool:
	if not f is Dictionary or not _keys(f,["id","domain","code","action","resource","day","rev","amount","paid","pool_before","pool_after",
		"wallet_before","wallet_after","purchases_before","purchases_after","care_before","care_after"]):return false
	if not num(f.day,TIMING.min_day,min(day,TIMING.max_day)) or not num(f.rev,2,rev) or f.id!=log_key(f.day,f.rev):return false
	for k in TRIGGER:
		if f[k]!=TRIGGER[k]:return false
	if not num(f.amount,1,POOL_CAP) or not num(f.paid,1,100000):return false
	for k in ["pool_before","pool_after","wallet_before","wallet_after","purchases_before","purchases_after","care_before","care_after"]:
		if not num(f[k],0,1000000000):return false
	return f.pool_after-f.pool_before==f.amount and f.wallet_before-f.wallet_after==f.paid and \
		f.purchases_after-f.purchases_before==f.paid and f.care_after-f.care_before==f.paid

static func prune(book:Dictionary,day:int)->void:
	book.receipts=book.get("receipts",[]).filter(func(f:Dictionary)->bool:return int(f.day)+2>=day)

static func append_feed(book:Dictionary,receipt:Dictionary,day:int)->bool:
	if receipt.is_empty():return false
	prune(book,day)
	if book.receipts.size()>=3 or book.receipts.any(func(f:Dictionary)->bool:return f.day==day):return false
	book.receipts.append(receipt.duplicate(true))
	return true

static func capacity(state:Dictionary,day:int)->String:
	if not active(state).is_empty():return "CARE_ACTIVE"
	var rows:Array=state.get("episodes",[])
	if rows.size()>=CAP:return "CARE_CAP"
	if not rows.is_empty() and day<int(rows.back().watch_day)+TIMING.cooldown:return "CARE_COOLDOWN"
	return ""

static func was_used(state:Dictionary,id:String)->bool:
	return state.get("episodes",[]).any(func(x:Dictionary)->bool:return x.feed.id==id)

static func watch(state:Dictionary,book:Dictionary,f:Dictionary,uid:String,room:String,day:int,rev:int)->Dictionary:
	if not resident(uid) or not home(room) or not _feed(f,day,rev) or was_used(state,str(f.id)) or not capacity(state,day).is_empty():return {}
	if f.rev>=rev or day<int(f.day)+TIMING.watch_from or day>int(f.day)+TIMING.watch_from+TIMING.watch_days-1:return {}
	if not book.get("receipts",[]).has(f):return {}
	var id:="watch-"+str(f.id)
	if book.pins.has(id):return {}
	var x:={"content_id":CONTENT,"id":id,"uid":uid,"enclosure":room,"stage":"watching","watch_day":day,"watch_rev":rev,
		"clean_until":day+TIMING.clean_days-1,"clean_day":0,"await_dawn":0,"feed":f.duplicate(true),"proof":{},
		"closed_day":0,"resolved_rev":0,"reason":""}
	state.episodes.append(x)
	book.pins[id]={"feed":f.duplicate(true),"watch":{"uid":uid,"enclosure":room,"day":day,"rev":rev},"clean":{},"dawn":{},"breakage":{},"end":{}}
	return x

static func cleaned(x:Dictionary,pin:Dictionary,room:String,day:int,rev:int,cost:int,before:Dictionary,after:Dictionary)->bool:
	if x.get("stage")!="watching" or room!=x.enclosure or day<x.watch_day or day>x.clean_until or rev<=x.watch_rev or cost<1:return false
	if not num(before.get("cleanness"),0,99) or after.get("cleanness")!=100 or before.get("uid")!=x.uid or after.get("uid")!=x.uid:return false
	if before.get("home")!=room or after.get("home")!=room or int(before.wallet)-int(after.wallet)!=cost or int(after.purchases)-int(before.purchases)!=cost:
		return false
	x.clean_day=day
	x.await_dawn=day+1
	x.stage="cleaned"
	var record:={"uid":x.uid,"enclosure":room,"day":day,"rev":rev,"cost":cost,"cleanness_before":before.cleanness,"cleanness_after":after.cleanness,
		"wallet_before":before.wallet,"wallet_after":after.wallet,"purchases_before":before.purchases,"purchases_after":after.purchases}
	x.proof={"clean_cost":cost,"clean_day":day,"clean_rev":rev}
	pin.clean=record
	return true

static func close(x:Dictionary,pin:Dictionary,status:String,why:String,day:int,rev:int)->bool:
	if not x.get("stage") in LIFE or not status in TERMINAL or not _text(why,56):return false
	x.stage=status
	x.reason=why
	x.closed_day=day
	x.resolved_rev=rev
	pin.end={"stage":status,"reason":why,"day":day,"rev":rev}
	return true

static func movement(x:Dictionary,pin:Dictionary,event:String,actual:String,day:int,rev:int,destination:String="")->bool:
	if x.get("stage") not in ["watching","cleaned"] or x.get("uid")!=actual:return false
	var ending:="departed"
	var reason:=event
	if event=="H_HOUSED":
		if not home(destination) or destination==x.enclosure:return false
		ending="moved"
		reason="RESIDENT_ACTUALLY_MOVED"
	elif not event in ["H_REHOMED","H_SOLD","NATIVE_DAWN_DEPARTED","RESIDENT_NOT_PRESENT_AT_DAWN"]:return false
	pin.breakage={"domain":"husbandry","kind":event,"uid":actual,"origin":x.enclosure,"destination":destination,"day":day,"rev":rev}
	return close(x,pin,ending,reason,day,rev)

static func first_dawn(x:Dictionary,pin:Dictionary,closed:int,day:int,rev:int,native:Dictionary,subject:Dictionary,
		feed_before:int,feed_after:int,water_before:int,water_after:int)->bool:
	if x.get("stage")!="cleaned" or x.clean_day!=closed or x.await_dawn!=day or day!=closed+1 or native.get("day")!=closed:return false
	for lost in native.get("departed",[]):
		if lost.get("uid")==x.uid:return movement(x,pin,"NATIVE_DAWN_DEPARTED",str(x.uid),day,rev)
	if subject.get("uid")!=x.uid or subject.get("home")!=x.enclosure or int(subject.get("health",0))<1:
		return movement(x,pin,"RESIDENT_NOT_PRESENT_AT_DAWN",str(x.uid),day,rev)
	if feed_before-feed_after!=native.get("feed_used",-1) or water_before-water_after!=native.get("water_used",-1):
		return close(x,pin,"expired","NATIVE_SUPPLY_REPORT_MISMATCH",day,rev)
	var trace:={"uid":x.uid,"enclosure":x.enclosure,"closed_day":closed,"dawn_day":day,"rev":rev,
		"feed_used":int(native.feed_used),"water_used":int(native.water_used),"shortage":bool(native.shortage),
		"feed_before":feed_before,"feed_after":feed_after,"water_before":water_before,"water_after":water_after}
	pin.dawn=trace
	x.proof.merge({"dawn_day":day,"dawn_rev":rev,"feed_used":trace.feed_used,"water_used":trace.water_used,"shortage":trace.shortage},true)
	if trace.shortage or trace.feed_used<1 or trace.water_used<1:
		return close(x,pin,"shortage","FIRST_DAWN_SHORTAGE",day,rev)
	x.stage="proof_ready"
	return true

static func expire(x:Dictionary,pin:Dictionary,day:int,rev:int)->bool:
	if x.get("stage")=="watching" and day>x.clean_until:return close(x,pin,"expired","CLEANUP_WINDOW",day,rev)
	if x.get("stage")=="cleaned" and day>x.await_dawn:return close(x,pin,"expired","NATIVE_DAWN_MISSED",day,rev)
	return false

static func resolve(x:Dictionary,pin:Dictionary,choice:String,day:int,rev:int)->bool:
	if x.get("stage")!="proof_ready":return false
	if choice=="archive":return close(x,pin,"archived","VERIFIED_PRIVATE_OBSERVATION",day,rev)
	if choice=="forget":return close(x,pin,"forgotten","PRIVATE_OBSERVATION_FORGOTTEN",day,rev)
	return false

static func _verified(pin:Dictionary,x:Dictionary,day:int,rev:int)->bool:
	var d:Dictionary=pin.dawn
	if not _keys(d,["uid","enclosure","closed_day","dawn_day","rev","feed_used","water_used","shortage","feed_before","feed_after","water_before","water_after"]):
		return false
	if d.uid!=x.uid or d.enclosure!=x.enclosure or d.closed_day!=x.clean_day or d.dawn_day!=x.await_dawn or d.dawn_day>day or \
		not num(d.rev,int(pin.clean.rev)+1,rev) or not d.shortage is bool:
		return false
	for k in ["feed_used","water_used","feed_before","feed_after","water_before","water_after"]:
		if not num(d[k],0,POOL_CAP):return false
	if d.feed_before-d.feed_after!=d.feed_used or d.water_before-d.water_after!=d.water_used:return false
	return x.proof.get("dawn_day")==d.dawn_day and x.proof.get("dawn_rev")==d.rev and x.proof.get("feed_used")==d.feed_used and \
		x.proof.get("water_used")==d.water_used and x.proof.get("shortage")==d.shortage

static func valid(state:Dictionary,book:Variant,day:int,rev:int,wallet:int,paid_feed_per_unit:int,clean_fee:int)->bool:
	if not book is Dictionary or not _keys(book,["schema","receipts","pins"]) or book.schema!=SCHEMA or not book.receipts is Array or not book.pins is Dictionary:
		return false
	if book.receipts.size()>3 or book.pins.size()>CAP:return false
	var prev_feed:=0
	for f in book.receipts:
		if not _feed(f,day,rev) or f.day<=prev_feed or f.day+2<day or f.paid!=f.amount*paid_feed_per_unit:return false
		prev_feed=f.day
	if state.is_empty():return not book.receipts.is_empty() and book.pins.is_empty()
	if not _keys(state,["schema","episodes"]) or state.schema!=SCHEMA or not state.episodes is Array or state.episodes.size()<1 or state.episodes.size()!=book.pins.size():
		return false
	var ids:Dictionary={}
	var previous:=0
	var moving:=0
	for x in state.episodes:
		if not x is Dictionary or not _keys(x,["content_id","id","uid","enclosure","stage","watch_day","watch_rev","clean_until","clean_day","await_dawn",
			"feed","proof","closed_day","resolved_rev","reason"]):return false
		if x.content_id!=CONTENT or not resident(x.uid) or not home(x.enclosure) or not _feed(x.feed,day,rev) or x.feed.paid!=x.feed.amount*paid_feed_per_unit:
			return false
		if x.id!="watch-"+str(x.feed.id) or ids.has(x.id) or not book.pins.get(x.id) is Dictionary:return false
		ids[x.id]=true
		var pin:Dictionary=book.pins[x.id]
		if not _keys(pin,["feed","watch","clean","dawn","breakage","end"]) or pin.feed!=x.feed or not pin.clean is Dictionary or not pin.dawn is Dictionary or not pin.breakage is Dictionary or not pin.end is Dictionary:
			return false
		if not num(x.watch_day,x.feed.day+1,min(day,x.feed.day+2)) or (previous>0 and x.watch_day<previous+TIMING.cooldown) or not num(x.watch_rev,x.feed.rev+1,rev):
			return false
		previous=x.watch_day
		if pin.watch!={"uid":x.uid,"enclosure":x.enclosure,"day":x.watch_day,"rev":x.watch_rev} or x.clean_until!=x.watch_day+TIMING.clean_days-1 or not x.proof is Dictionary:
			return false
		if pin.clean.is_empty():
			if x.clean_day!=0 or x.await_dawn!=0 or not x.proof.is_empty() or x.stage in ["cleaned","proof_ready","archived","forgotten","shortage"]:
				return false
		else:
			var c:Dictionary=pin.clean
			if not _keys(c,["uid","enclosure","day","rev","cost","cleanness_before","cleanness_after","wallet_before","wallet_after","purchases_before","purchases_after"]):
				return false
			if c.uid!=x.uid or c.enclosure!=x.enclosure or not num(c.day,x.watch_day,min(day,x.clean_until)) or not num(c.rev,x.watch_rev+1,rev) or c.cost!=clean_fee:
				return false
			if not num(c.cleanness_before,0,99) or c.cleanness_after!=100 or x.clean_day!=c.day or x.await_dawn!=c.day+1:
				return false
			for k in ["wallet_before","wallet_after","purchases_before","purchases_after"]:
				if not num(c[k],0,1000000000):return false
			if c.wallet_before-c.wallet_after!=c.cost or c.purchases_after-c.purchases_before!=c.cost:return false
			if x.proof.get("clean_cost")!=c.cost or x.proof.get("clean_day")!=c.day or x.proof.get("clean_rev")!=c.rev:return false
		if not pin.dawn.is_empty() and (pin.clean.is_empty() or not _verified(pin,x,day,rev)):return false
		if x.stage in ["proof_ready","archived","forgotten"]:
			if pin.dawn.is_empty() or pin.dawn.shortage or pin.dawn.feed_used<1 or pin.dawn.water_used<1:return false
		if x.stage=="shortage" and (pin.dawn.is_empty() or (not pin.dawn.shortage and pin.dawn.feed_used>0 and pin.dawn.water_used>0)):return false
		if x.stage=="watching" and (not pin.clean.is_empty() or day>x.clean_until):return false
		if x.stage=="cleaned" and (not pin.dawn.is_empty() or day>=x.await_dawn):return false
		if x.stage in ["moved","departed"]:
			var change:Dictionary=pin.breakage
			if not _keys(change,["domain","kind","uid","origin","destination","day","rev"]) or change.domain!="husbandry" or change.uid!=x.uid or change.origin!=x.enclosure:
				return false
			if change.day!=x.closed_day or change.rev!=x.resolved_rev:return false
			if x.stage=="moved" and (change.kind!="H_HOUSED" or not home(change.destination) or change.destination==x.enclosure or x.reason!="RESIDENT_ACTUALLY_MOVED"):
				return false
			if x.stage=="departed" and (change.kind!=x.reason or not change.kind in ["H_REHOMED","H_SOLD","NATIVE_DAWN_DEPARTED","RESIDENT_NOT_PRESENT_AT_DAWN"] or change.destination!=""):
				return false
		elif not pin.breakage.is_empty():return false
		if x.stage in LIFE:
			moving+=1
			if x.closed_day!=0 or x.resolved_rev!=0 or x.reason!="" or not pin.end.is_empty():return false
		elif x.stage in TERMINAL:
			if not num(x.closed_day,x.watch_day,day) or not num(x.resolved_rev,x.watch_rev+1,rev) or not _text(x.reason,56):return false
			if pin.end!={"stage":x.stage,"reason":x.reason,"day":x.closed_day,"rev":x.resolved_rev}:return false
			if not pin.dawn.is_empty() and x.stage in ["archived","forgotten","shortage"] and x.resolved_rev<pin.dawn.rev:return false
		else:return false
	return moving<=1
