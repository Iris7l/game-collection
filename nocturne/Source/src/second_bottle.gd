extends RefCounted
## Optional original after-title vignette. No items, cash, market credit, or awards granted here.
const VERSION:=1
const REVIEW:="second_bottle_review"
const BUYER:="second_bottle_transfer"
# These normal recipes already emit a positive non-water production fact; merely recycling or relabeling B is not a completed commission.
const KEEP_RECIPES:=["canopy_crop","canopy_cut","tide_grow","dusk_house"]
const OUTPUT_EVENTS:={"braid_bloom":"harvest_collected","lumen_fish":"fish_batch","glimmer_draught":"cask_aged"}
const STATES:=["planned","review_live","inspected","kept","keep_work","keep_complete",
	"forwarded","transfer_live","delivered","unavailable","archived"]

static func _i(v:Variant,low:int=0,high:int=10000000)->bool:
	return v is int and v>=low and v<=high

static func _s(v:Variant,limit:int=204)->bool:
	return v is String and not v.is_empty() and v.length()<=limit

static func _uid(v:Variant)->bool:
	return _s(v,8) and v.length()==8 and v.begins_with("i") and v.substr(1).is_valid_int() and v.substr(1).to_int()>0

static func _job(v:Variant)->bool:
	return _s(v,16) and v.length()>=7 and v.begins_with("n") and v.substr(1).is_valid_int() and v.substr(1).to_int()>0

static func _fact(v:Variant,title_day:int,day:int)->bool:
	if not v is Dictionary or not _uid(v.get("uid")) or not _job(v.get("job")) or not _i(v.get("day"),title_day+1,day) or not _s(v.get("source")):
		return false
	var p:=str(v.source).split("/")
	return p.size()>=5 and p[0]=="industry" and p[1]=="separator" and p[2] in ["cold_filter","clean_refinish"] and p[3]==v.job

static func pair(a:Dictionary,b:Dictionary,title_day:int,day:int)->bool:
	return _fact(a,title_day,day) and _fact(b,title_day,day) and a.uid!=b.uid and a.job!=b.job and a.day<b.day and a.job<b.job and 		_uid(a.get("filter_uid")) and _s(a.get("order_id"),10)

static func start(a:Dictionary,b:Dictionary,owner_day:int,day:int,ticket:String,review_due:int,review_end:int)->Dictionary:
	if not pair(a,b,owner_day,day) or not _s(ticket) or review_due!=day+1 or review_end<review_due or review_end>review_due+2:return {}
	return {"version":VERSION,"owner_day":owner_day,"request_day":day,"a":a.duplicate(true),"b":b.duplicate(true),
		"status":"planned","reason":"","review_ticket":ticket,"review_due":review_due,"review_end":review_end,
		"review_day":0,"seen_day":0,"choice_day":0,"keep_after":0,"keep_job":"","keep_rig":"",
		"output_uid":"","output_def":"","output_source":"","output_day":0,"transfer_ticket":"","transfer_orig_due":0,"transfer_due":0,"transfer_end":0,"deferred":false,
		"buyer_day":0,"paid":0,"paid_day":0}

static func can_enter(s:Dictionary,day:int)->bool:
	if s.get("status")=="planned":return day>=int(s.review_due) and day<=int(s.review_end)
	if s.get("status")=="forwarded":return day>=int(s.transfer_due) and day<=int(s.transfer_end)
	return false

static func arrive(s:Dictionary,which:String,ticket:String,day:int)->bool:
	if not can_enter(s,day):return false
	if which==REVIEW and s.status=="planned" and ticket==s.review_ticket:
		s.status="review_live"
		s.review_day=day
		return true
	if which==BUYER and s.status=="forwarded" and ticket==s.transfer_ticket:
		s.status="transfer_live"
		s.buyer_day=day
		return true
	return false

static func inspected(s:Dictionary,ticket:String,day:int)->bool:
	if not s.get("status") in ["review_live","unavailable"] or ticket!=s.review_ticket or day!=s.review_day or s.seen_day!=0:return false
	s.seen_day=day
	if s.status=="review_live":s.status="inspected"
	return true

static func choose(s:Dictionary,which:String,ticket:String,day:int,handoff:Dictionary={})->bool:
	if (s.get("status")!="inspected" and not (s.get("status")=="unavailable" and which=="archive")) or 		ticket!=s.review_ticket or day!=s.review_day or day!=s.seen_day or s.choice_day!=0:return false
	if which=="keep":
		s.choice_day=day
		s.keep_after=day+1
		s.status="kept"
		return true
	if which=="forward":
		var due:=int(handoff.get("transfer_due",0))
		var end:=int(handoff.get("transfer_end",due+1))
		if not _s(handoff.get("transfer_ticket")) or due!=int(s.seen_day)+2 or end<due or end>due+2:return false
		s.choice_day=day
		s.transfer_ticket=handoff.transfer_ticket
		s.transfer_orig_due=due
		s.transfer_due=due
		s.transfer_end=end
		s.status="forwarded"
		return true
	if which=="archive":
		s.choice_day=day
		s.status="archived"
		return true
	return false

static func rsvp(s:Dictionary,ticket:String,choice:String,scheduled:int,expires:int)->bool:
	if s.get("status")!="forwarded" or ticket!=s.transfer_ticket:return false
	if choice=="cancel":
		lose(s,"BUYER_CANCELLED")
		return true
	if choice=="hold":return scheduled==int(s.transfer_due) and expires==int(s.transfer_end)
	if choice=="defer" and not s.deferred and scheduled==int(s.transfer_due)+1 and expires==int(s.transfer_end)+1:
		s.deferred=true
		s.transfer_due=scheduled
		s.transfer_end=expires
		return true
	return false

static func lose(s:Dictionary,why:String)->void:
	if s.is_empty() or s.status in ["unavailable","archived","delivered","keep_complete"]:return
	s.status="unavailable"
	s.reason=why

static func reconcile(s:Dictionary,held:Dictionary)->void:
	match s.get("status",""):
		"planned","review_live","inspected":
			if not held.has(s.a.uid) or not held.has(s.b.uid):lose(s,"PAIR_CUSTODY_LOST")
		"forwarded","transfer_live":
			if not held.has(s.a.uid):lose(s,"NAMED_A_UNAVAILABLE")
		"kept":
			if not held.has(s.b.uid):lose(s,"RETAINED_B_UNAVAILABLE")

static func tick(s:Dictionary,day:int)->void:
	if s.get("status")=="planned" and day>int(s.review_end):lose(s,"REVIEW_MISSED")
	if s.get("status")=="forwarded" and day>int(s.transfer_end):lose(s,"BUYER_MISSED")

static func sale(s:Dictionary,ticket:String,uid:String,day:int,credits:int)->bool:
	if s.get("status")!="transfer_live" or ticket!=s.transfer_ticket or uid!=s.a.uid or day!=s.buyer_day or credits<1:return false
	s.paid=credits
	s.paid_day=day
	s.status="delivered"
	return true

static func process(s:Dictionary,job:String,rig:String,consumed:Array,day:int)->bool:
	if s.get("status")!="kept" or day<int(s.keep_after) or not _job(job) or not _s(rig) or not s.b.uid in consumed:return false
	s.keep_job=job
	s.keep_rig=rig
	s.status="keep_work"
	return true

static func return_to_hold(s:Dictionary,job:String,rig:String,restored:Array)->bool:
	if s.get("status")!="keep_work" or s.keep_job!=job or s.keep_rig!=rig:return false
	for item in restored:
		if item is Dictionary and item.get("uid")==s.b.uid:
			s.keep_job=""
			s.keep_rig=""
			s.status="kept"
			return true
	return false

static func output_source_matches(s:Dictionary,provenance:String)->bool:
	var source:=provenance.split("/")
	return source.size()>=5 and source[0]=="industry" and source[1]==s.keep_rig and source[3]==s.keep_job and 		("%s=cleansed_water"%s.b.uid) in source[4].split(",")

static func output_receipt(s:Dictionary)->String:
	return "work:%s:%s:%s:%s" % [s.keep_job,s.output_uid,s.output_day,
		("%s|%s"%[s.output_def,s.output_source]).sha256_text().substr(0,32)]

static func industry_record(s:Dictionary)->Dictionary:
	# The industry section retains only the one already journaled reference for this optional chapter.
	return {"kind":str(OUTPUT_EVENTS[s.output_def]),"job":s.keep_job,"rig":s.keep_rig,"input_uid":s.b.uid,
		"output_uid":s.output_uid,"output_def":s.output_def,"source":s.output_source,"day":s.output_day}

static func completion(s:Dictionary,job:String,rig:String,i:Dictionary,day:int)->bool:
	if s.get("status")!="keep_work" or s.keep_job!=job or s.keep_rig!=rig or not _uid(i.get("uid")) or 		i.uid in [s.a.uid,s.b.uid] or not OUTPUT_EVENTS.has(i.get("def")) or bool(i.get("fake",true)):
		return false
	# The authority stores the true producing job and B input, not just the output display label.
	var source:=str(i.get("provenance",""))
	if not _s(source) or not output_source_matches(s,source):return false
	s.output_uid=i.uid
	s.output_def=i.def
	s.output_source=source
	s.output_day=day
	s.status="keep_complete"
	return true

static func valid(s:Variant,day:int,owner_day:int)->bool:
	if not s is Dictionary or s.get("version")!=VERSION or s.get("owner_day")!=owner_day or not _i(owner_day,1,day) or not s.get("status") in STATES:return false
	for k in ["reason","review_ticket","transfer_ticket","keep_job","keep_rig","output_uid","output_def","output_source"]:
		if not s.get(k) is String:return false
	for k in ["request_day","review_due","review_end","review_day","seen_day","choice_day","transfer_orig_due","transfer_due","transfer_end","buyer_day",
		"keep_after","output_day","paid","paid_day"]:
		if not _i(s.get(k)):return false
	if not s.get("a") is Dictionary or not s.get("b") is Dictionary or not pair(s.a,s.b,owner_day,day):return false
	if s.request_day<s.b.day or s.request_day>day or s.review_due!=s.request_day+1 or s.review_end<s.review_due or s.review_end>s.review_due+2 or not _s(s.review_ticket):
		return false
	if s.review_day!=0 and (s.review_day<s.review_due or s.review_day>s.review_end or s.review_day>day):return false
	if s.seen_day!=0 and s.seen_day!=s.review_day:return false
	if s.choice_day!=0 and s.choice_day!=s.seen_day:return false
	if s.status in ["review_live","inspected","kept","keep_work","keep_complete","forwarded","transfer_live","delivered","archived"] and s.review_day==0:return false
	if s.status in ["inspected","kept","keep_work","keep_complete","forwarded","transfer_live","delivered","archived"] and s.seen_day==0:return false
	if s.status in ["kept","keep_work","keep_complete","forwarded","transfer_live","delivered","archived"] and s.choice_day==0:return false
	if s.status in ["kept","keep_work","keep_complete"] and s.keep_after!=s.choice_day+1:return false
	if s.keep_after!=0 and (s.choice_day==0 or s.keep_after!=s.choice_day+1 or not s.transfer_ticket.is_empty()):return false
	if s.status in ["keep_work","keep_complete"] and (not _job(s.keep_job) or not _s(s.keep_rig)):return false
	if s.status=="keep_complete":
		if not _uid(s.output_uid) or s.output_uid in [s.a.uid,s.b.uid] or not OUTPUT_EVENTS.has(s.output_def) or not _i(s.output_day,s.keep_after,day):
			return false
		if not _s(s.output_source) or not output_source_matches(s,s.output_source):return false
	elif not s.output_uid.is_empty() or not s.output_def.is_empty() or not s.output_source.is_empty() or s.output_day!=0:
		return false
	if s.status in ["forwarded","transfer_live","delivered"] and not _s(s.transfer_ticket):return false
	if not s.get("deferred") is bool:return false
	if not s.transfer_ticket.is_empty() and (s.choice_day==0 or s.transfer_orig_due!=s.seen_day+2 or
		s.transfer_due!=s.transfer_orig_due+(1 if s.deferred else 0) or s.transfer_end<s.transfer_due or s.transfer_end>s.transfer_due+2):
		return false
	if s.buyer_day!=0 and (s.transfer_ticket.is_empty() or s.buyer_day<s.transfer_due or s.buyer_day>s.transfer_end or s.buyer_day>day):return false
	if s.status in ["transfer_live","delivered"] and s.buyer_day==0:return false
	if s.status=="delivered" and (s.paid<1 or s.paid_day!=s.buyer_day):return false
	if s.status!="delivered" and (s.paid!=0 or s.paid_day!=0):return false
	if s.status=="unavailable" and not _s(s.reason):return false
	return true
