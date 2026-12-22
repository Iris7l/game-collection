extends RefCounted
## NOCTURNE original end-of-season adjudicator. Only Core calls observe/night with committed evidence.
## No UI action sets an ending, qualification counter, paid fact, or owner day.
const VERSION:=1
const HISTORY_DAYS:=128
const MAX_DAY:=99999
const MAX_DAILY:=48
const MAX_WALLET:=1000000000
const KINDS:=["trade_sale","contract_delivered","route_delivered","night_returned","repair_completed",
	"harvest_collected","water_batch","fish_batch","care_sale","cask_aged","licensed_sale",
	"review_resolved","archive_registered","appointment_completed","inspection","manual_inspection","property_acquired"]
const TERMINALS:={"rent_default":{"id":"shutter","name":"卷帘落地","text":"宽限已尽，最后的收据仍留在抽屉。"},
	"loan_default":{"id":"foreclosure","name":"交还钥匙","text":"分期违约后，店门由清算所收回。"},
	"custody":{"id":"custody","name":"白纸封条","text":"失去经营资格后，这扇柜台窗不再营业。"}}
const TRACKS:={
	"network":{"name":"外环调拨季","fee":36,"text":"在 28 天内把真实到港货和完成的委托连成稳定线。","steps":[
		[{"kind":"route_delivered","route":"dispatch","n":1,"days":1},{"kind":"contract_delivered","n":1,"days":1}],
		[{"kind":"route_delivered","route":"dispatch","n":2,"days":2},{"kind":"contract_delivered","n":2,"days":2}],
		[{"kind":"route_delivered","route":"dispatch","n":3,"days":3},{"kind":"contract_delivered","n":4,"days":4}],
		[{"kind":"route_delivered","route":"dispatch","n":4,"days":4},{"kind":"contract_delivered","n":6,"days":6,"amount":500}]]},
	"steward":{"name":"街坊保障季","fee":24,"text":"跨 28 天维持维修、照料和社区供给；少一个环节都不算走完。","steps":[
		[{"kind":"repair_completed","n":1,"days":1},{"kind":"contract_delivered","cat":"daily","n":1,"days":1}],
		[{"kind":"repair_completed","n":2,"days":2},{"kind":"care_sale","n":1,"days":1},{"kind":"contract_delivered","cat":"daily","n":2,"days":2}],
		[{"kind":"repair_completed","n":4,"days":3},{"kind":"care_sale","n":2,"days":2},{"kind":"contract_delivered","cat":"daily","n":4,"days":4}],
		[{"kind":"repair_completed","n":6,"days":5},{"kind":"care_sale","n":4,"days":3},{"kind":"contract_delivered","cat":"daily","n":6,"days":6}]]}
}
const TRACK_ORDER:=["network","steward"]
const LABELS:={"trade_sale":"柜台售货","contract_delivered":"履约","route_delivered":"实际接收在途货",
	"night_returned":"带货返店","repair_completed":"交付维修成品","harvest_collected":"领取种植收成",
	"water_batch":"领取净水批次","fish_batch":"领取水产批次","care_sale":"实际交付养护资产",
	"cask_aged":"领取熟成批次","licensed_sale":"有证审核售货","review_resolved":"办结复核",
	"archive_registered":"登记真实档案","appointment_completed":"完成实际预约","inspection":"完成鉴定","manual_inspection":"手工判鉴",
	"property_acquired":"正式取得产权"}
const ORDER:=[
	"export","commons","civic","cloister","salvage","orchard","ledger","signal","well","canal","cellar","independent"
]
const ENDINGS:={
	"export":{"name":"夜行快线","text":"外环调度屏留下了常设运输栏。那是完成的单子，不是一个赞助标语。","track":"network","age":28,"rules":[]},
	"commons":{"name":"长桌","text":"店里腾出的一格搁板被街坊用来放补货单。那张桌子每晚有人轮值。","track":"steward","age":28,"rules":[]},
	"civic":{"name":"下一站，零站","text":"开往夜班工段的路单上，有了会回应签收的人。","age":14,"rules":[
		{"kind":"contract_delivered","cat":"daily","n":4,"days":4},{"kind":"appointment_completed","n":3,"days":3},{"kind":"night_returned","n":2,"days":2}]},
	"cloister":{"name":"不外借的声音","text":"听音室没有标明来客姓名。每一份保管记录都能找到原件。","age":14,"rules":[
		{"kind":"archive_registered","n":4,"days":3},{"kind":"appointment_completed","route":"appraisal","n":2,"days":2},{"kind":"inspection","n":4,"days":3}]},
	"salvage":{"name":"旧梯新缆","text":"旧梯安静得让值班员忘记提醒乘客。修好的零件在夜报里有自己的行。","age":14,"rules":[
		{"kind":"repair_completed","n":8,"days":5},{"kind":"contract_delivered","cat":"repair","n":3,"days":3}]},
	"orchard":{"name":"逆季开花","text":"这批果实没留在礼品柜；赶早班的人也拿到了一份。","age":14,"rules":[
		{"kind":"harvest_collected","n":8,"days":5},{"kind":"contract_delivered","cat":"produce","n":3,"days":3}]},
	"ledger":{"name":"两本账之间","text":"公证窗口降低了台面。人在站着的时候也能读清自己的账。","age":14,"rules":[
		{"kind":"review_resolved","n":3,"days":3},{"kind":"inspection","n":12,"days":6},{"kind":"licensed_sale","n":3,"days":3}]},
	"signal":{"name":"全港静听","text":"电台读出更正时，夜岗没有切去音乐。所有人都等它念完。","age":14,"rules":[
		{"kind":"appointment_completed","route":"receipt","n":2,"days":2},{"kind":"archive_registered","n":3,"days":3},
		{"kind":"contract_delivered","cat":"archive","n":2,"days":2}]},
	"well":{"name":"水位线","text":"最后一班人也赶在铃声前拿到了水。隔夜水位没有再失约。","age":14,"rules":[
		{"kind":"water_batch","n":8,"days":5},{"kind":"contract_delivered","cat":"water","n":3,"days":3}]},
	"canal":{"name":"青灯鱼档","text":"水槽旁按批次挂着接收单。共同养护的钱没有从账上凭空消失。","age":14,"rules":[
		{"kind":"fish_batch","n":5,"days":4},{"kind":"care_sale","n":4,"days":3}]},
	"cellar":{"name":"手边的慢货","text":"仓角那一排不是滞销货，是你刻意等到这一班的熟成品。","age":14,"rules":[
		{"kind":"cask_aged","n":4,"days":3},{"kind":"trade_sale","def":"glimmer_draught","n":4,"days":3}]},
	"independent":{"name":"有间自己的店","text":"新钥匙和旧钥匙一样，往回拧一点才能开。窗边还留着干净的一格。","age":14,"rules":[
		{"kind":"trade_sale","n":12,"days":8}]}
}

static func _integer(v:Variant,lo:int,hi:int) -> bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=lo and v<=hi

static func _label(v:Variant,limit:int=96,allow_empty:bool=false) -> bool:
	return v is String and v.length()<=limit and (allow_empty or not v.is_empty())

static func _neutral_tree(v:Variant)->Variant:
	if v is float and is_finite(v) and floor(v)==v and absf(v)<9007199254740992.0:
		return int(v)
	if v is Dictionary:
		var d:Dictionary={}
		for k in v: d[k]=_neutral_tree(v[k])
		return d
	if v is Array:
		var a:Array=[]
		for x in v: a.append(_neutral_tree(x))
		return a
	return v

static func init(day:int=1)->Dictionary:
	var d:=clampi(day,1,MAX_DAY-1)
	return {"version":VERSION,"day":d,"last_day":d-1,"owner_day":0,"owner_source":"",
		"journal":{},"entity_seen":{},"tracks":{},"awards":{},"card_order":[],"terminal":{},"events":[]}

static func _out(ok:bool,code:String,message:String="",cost:int=0)->Dictionary:
	return {"ok":ok,"code":code,"message":message,"cost":cost,"reward":0,"stock":{},"grants":[],"events":[]}

static func _receipt_event(e:Dictionary,day:int)->Dictionary:
	var event_id:Variant=e.get("event_id",e.get("id"))
	var kind:Variant=e.get("kind")
	if not _label(event_id,112) or not _label(kind,45) or not kind in KINDS or not _integer(e.get("day"),day,day):
		return {}
	var amount:Variant=e.get("amount",0)
	if not _integer(amount,0,MAX_WALLET): return {}
	var f:={"event_id":event_id,"kind":kind,"day":day,"amount":int(amount)}
	for key in ["uid","def","cat","route","source"]:
		var v:Variant=e.get(key,e.get("category","") if key=="cat" else "")
		var limit:=100
		# Industry receipts preserve up to three actual inputs and eight supported
		# additions. A real canonical multi-input lineage can exceed an ordinary label.
		# Only production facts with their own exact physical UID get the larger bound.
		if key=="source" and kind in ["harvest_collected","water_batch","fish_batch","cask_aged"] and _label(f.uid,100) and v is String and v.begins_with("industry/"):
			limit=512
		if not _label(v,limit,true): return {}
		f[key]=v
	if kind in ["trade_sale","licensed_sale","care_sale","contract_delivered","night_returned"] and f.amount<=0: return {}
	if kind=="manual_inspection" and (f.source!="manual_folio" or f.amount!=0):return {}
	if kind=="cask_aged":
		if not _integer(e.get("age"),1,30): return {}
		f.age=int(e.age)
	# A real item/job/ticket reference is mandatory; no generic status toggles or anonymous points.
	var subject:String=str(f.source) if kind in ["route_delivered","contract_delivered","review_resolved","property_acquired"] else str(f.uid)
	var object_id:Variant=e.get("id","")
	if kind in ["contract_delivered","review_resolved"] and _label(object_id,100) and object_id!=event_id: subject=object_id
	if kind=="property_acquired" and subject.is_empty() and _label(f.route): subject="deed:"+f.route
	if subject.is_empty(): subject=str(f.uid if f.source=="" else f.source)
	if _label(e.get("ref"),100):
		# Existing normalized persisted row; original observation cannot override the subject below.
		subject=str(e.ref)
	if subject.is_empty(): return {}
	f.ref=subject
	return f

static func _observed_key(f:Dictionary)->String:
	# A type-specific domain object only qualifies once. Many unrelated outcomes can cite a real receipt.
	if f.kind=="contract_delivered": return str(f.kind)+"|"+str(f.ref)+"|%05d"%int(f.day)
	if f.kind=="night_returned": return str(f.kind)+"|"+str(f.route)+"|%05d"%int(f.day)
	return str(f.kind)+"|"+str(f.ref)

static func observe(section:Dictionary,event:Dictionary)->bool:
	if not validate(section) or not section.terminal.is_empty(): return false
	var trusted:=event.duplicate()
	trusted.erase("ref")
	var fact:=_receipt_event(trusted,int(section.day))
	if fact.is_empty(): return false
	var key:=_observed_key(fact)
	if section.entity_seen.has(key): return false
	var today:String=str(int(section.day))
	var rows:Array=section.journal.get(today,[])
	if rows.size()>=MAX_DAILY: return false
	for list in section.journal.values():
		for row in list:
			if row.event_id==fact.event_id: return false
	if fact.kind=="property_acquired":
		if section.owner_day!=0: return false
		section.owner_day=int(section.day)
		section.owner_source=fact.ref
	if not section.journal.has(today): section.journal[today]=[]
	section.journal[today].append(fact)
	section.entity_seen[key]=int(section.day)
	return true

static func _facts(s:Dictionary,since:int,until:int)->Array:
	var out:Array=[]
	var begin:=maxi(since,until-HISTORY_DAYS)
	for d in range(begin,until+1):
		if s.journal.has(str(d)):
			out.append_array(s.journal[str(d)])
	return out

static func _count(facts:Array,rule:Dictionary)->Dictionary:
	var dates:Dictionary={}
	var refs:Array=[]
	var n:=0
	var amount:=0
	for f in facts:
		if f.kind!=rule.kind: continue
		if rule.has("cat") and f.cat!=rule.cat: continue
		if rule.has("def") and f.def!=rule.def: continue
		if rule.has("route") and f.route!=rule.route: continue
		n+=1
		dates[f.day]=true
		amount+=int(f.amount)
		if refs.size()<8: refs.append(f.event_id)
	var row:={"kind":rule.kind,"label":LABELS.get(rule.kind,rule.kind),
		"cat":str(rule.get("cat","")),"route":str(rule.get("route","")),"def":str(rule.get("def","")),
		"count":n,"required":int(rule.get("n",1)),"days":dates.size(),"required_days":int(rule.get("days",1)),
		"amount":amount,"required_amount":int(rule.get("amount",0)),"proof":refs}
	row.met=n>=row.required and row.days>=row.required_days and amount>=row.required_amount
	return row

static func _metrics(s:Dictionary,rules:Array,from_day:int,through_day:int)->Dictionary:
	var facts:=_facts(s,from_day,through_day)
	var goals:Array=[]
	var ok:=true
	for rule in rules:
		var r:=_count(facts,rule)
		goals.append(r)
		ok=ok and bool(r.met)
	return {"met":ok,"goals":goals}

static func _card(id:String,day:int,owner_day:int,goals:Array,terminal:bool=false)->Dictionary:
	var source:Dictionary=ENDINGS.get(id,{})
	if terminal:
		for rec in TERMINALS.values():
			if rec.id==id: source=rec; break
	var refs:Array=[]
	for g in goals:
		for proof in g.get("proof",[]):
			if refs.size()<32 and proof not in refs: refs.append(proof)
	return {"id":id,"name":str(source.get("name",id)),"text":str(source.get("text","")),"day":day,
		"owner_day":owner_day,"continue":not terminal,"goals":goals.duplicate(true),"proof":refs}

static func _track_status(s:Dictionary,id:String,t:Dictionary,through_day:int)->Dictionary:
	var d:Dictionary=TRACKS[id]
	var completed_weeks:int=t.checkpoints.size()
	var elapsed:=maxi(0,mini(int(t.start)+41,through_day)-int(t.start)+1)
	var cursor:=mini(3,completed_weeks)
	var progress:=_metrics(s,d.steps[cursor],int(t.start),through_day)
	return {"id":id,"name":d.name,"status":t.status,"start":t.start,"finished":t.finish,
		"elapsed":elapsed,"required_days":28,"deadline":int(t.start)+41,"next_checkpoint":(cursor+1)*7,
		"checkpoints":t.checkpoints.duplicate(),"goals":progress.goals,"met":progress.met,"text":d.text}

static func _midnight(s:Dictionary,closed_day:int,ctx:Dictionary)->Dictionary:
	if int(s.day)!=closed_day or not s.terminal.is_empty() or closed_day>=MAX_DAY:
		return _out(false,"LONG_STALE","结局记录已结清，或不是这一班。")
	var owner:Variant=ctx.get("owner_day",s.owner_day)
	if not _integer(owner,0,closed_day) or (s.owner_day>0 and owner!=s.owner_day):
		return _out(false,"LONG_TITLE","产权记录与长期账单不同步。")
	if owner>0 and s.owner_day==0:
		# Migration or trustee at pre-open: this day is authoritative from the Core property ledger.
		s.owner_day=int(owner)
		s.owner_source="ownership_ledger"
	var terminal:Variant=ctx.get("terminal","")
	if not _label(terminal,40,true) or (not terminal.is_empty() and not TERMINALS.has(terminal)):
		return _out(false,"LONG_TERMINAL_KIND","没有这种终局原因。")
	var events:Array=[]
	var awards:Array=[]
	if not terminal.is_empty():
		var end:Dictionary=TERMINALS[terminal]
		s.terminal=_card(end.id,closed_day,int(s.owner_day),[],true)
		events.append({"type":"long_terminal","message":str(end.name)+"："+str(end.text)})
	else:
		for key in TRACK_ORDER:
			if not s.tracks.has(key) or s.tracks[key].status!="active": continue
			var t:Dictionary=s.tracks[key]
			var d:Dictionary=TRACKS[key]
			var elapsed:=closed_day-int(t.start)+1
			var next:int=t.checkpoints.size()
			var goals:Array=[]
			while next<4 and elapsed>=(next+1)*7 and elapsed<=42:
				var stage:=_metrics(s,d.steps[next],int(t.start),closed_day)
				if not stage.met: break
				t.checkpoints.append(closed_day)
				goals=stage.goals
				events.append({"type":"long_checkpoint","message":"%s：第 %d 阶段由收据核验。"%[d.name,next+1]})
				next+=1
			if next==4:
				t.status="done"
				t.finish=closed_day
				t.final_proof=goals
			elif elapsed>=42:
				t.status="expired"
				t.finish=closed_day
				events.append({"type":"long_expired","message":str(d.name)+"：第 42 天仍未达标，契约结清，原铺可继续经营。"})
		if int(s.owner_day)>0:
			for id in ORDER:
				if s.awards.has(id): continue
				var def:Dictionary=ENDINGS[id]
				if closed_day-int(s.owner_day)+1<int(def.age): continue
				var track_id:String=str(def.get("track",""))
				var goals:Array=[]
				if not track_id.is_empty():
					if not s.tracks.has(track_id) or s.tracks[track_id].status!="done": continue
					goals=s.tracks[track_id].final_proof
				else:
					var progress:=_metrics(s,def.rules,int(s.owner_day),closed_day)
					if not progress.met: continue
					goals=progress.goals
				var card:=_card(id,closed_day,int(s.owner_day),goals)
				s.awards[id]=card
				s.card_order.append(id)
				awards.append(card.duplicate(true))
				events.append({"type":"long_outcome","message":"经营志已登记「%s」。可继续经营。"%def.name})
	s.last_day=closed_day
	s.day=closed_day+1
	var threshold:=int(s.day)-HISTORY_DAYS
	for day in s.journal.keys():
		if int(day)<threshold: s.journal.erase(day)
	for key in s.entity_seen.keys():
		if int(s.entity_seen[key])<threshold: s.entity_seen.erase(key)
	s.events=events.duplicate(true)
	var r:=_out(true,"LONG_NIGHT","长期经营记录已结账。")
	r.events=events
	r.awards=awards
	r.terminal=s.terminal.duplicate(true)
	return r

static func night(section:Dictionary,closed_day:int,context:Dictionary={}) -> Dictionary:
	if not validate(section): return _out(false,"LONG_BAD_STATE","长期经营记录损坏。")
	var candidate:Dictionary=_neutral_tree(section)
	var r:=_midnight(candidate,closed_day,context)
	if not r.ok: return r
	if not validate(candidate): return _out(false,"LONG_INVARIANT","长期记录未能落盘。")
	section.assign(candidate)
	return r

static func _track_action(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if not _integer(a.get("day",s.day),int(s.day),int(s.day)) or not s.terminal.is_empty():
		return _out(false,"LONG_STALE","不是可发起新契约的营业日。")
	var key:Variant=a.get("id")
	if not _label(key,32) or not TRACKS.has(key): return _out(false,"LONG_TRACK","无此长期契约。")
	if s.owner_day==0: return _out(false,"LONG_NO_TITLE","取得并登记产权以后才可参加。")
	var prior:Dictionary=s.tracks.get(key,{})
	if verb=="long_abandon":
		if prior.is_empty() or prior.status!="active": return _out(false,"LONG_NOT_ACTIVE","没有可以撤销的契约。")
		prior.status="abandoned"
		prior.finish=s.day
		return _out(true,"LONG_ABANDONED","已撤销长期契约。费用不退，七天后可再申请。")
	if not prior.is_empty():
		if prior.status=="done": return _out(false,"LONG_TROPHY","此模式已实际完结，经营志回顾仍然保留。")
		if prior.status=="active" or int(prior.finish)+7>int(s.day):
			return _out(false,"LONG_ALREADY_ACTIVE","契约正在执行，或上批尚在冷却。")
	var fee:int=int(TRACKS[key].fee)
	if not _integer(a.get("wallet",a.get("cash")),fee,MAX_WALLET): return _out(false,"LONG_NO_CASH","现金不足以登记。")
	s.tracks[key]={"status":"active","start":int(s.day),"finish":0,"checkpoints":[],"final_proof":[]}
	return _out(true,"LONG_ENROLLED","已登记「%s」。经营志按实际发生的证据推进，不是直接选择结局。"%TRACKS[key].name,fee)

static func action(section:Dictionary,verb:String,args:Dictionary={})->Dictionary:
	if not validate(section): return _out(false,"LONG_BAD_STATE","长期经营记录损坏。")
	if not verb in ["long_enroll","long_abandon","long_status"]: return _out(false,"LONG_ACTION","这不是长期经营命令。")
	if verb=="long_status":
		var result:=_out(true,"LONG_STATUS","长期经营记录可查看。")
		result.status=view(section)
		return result
	var candidate:Dictionary=_neutral_tree(section)
	var r:=_track_action(candidate,verb,args)
	if not r.ok: return r
	if not validate(candidate): return _out(false,"LONG_INVARIANT","长期记录未能落盘。")
	section.assign(candidate)
	return r

static func _valid_goals(goals:Variant,rules:Array)->bool:
	if not goals is Array or goals.size()!=rules.size(): return false
	for index in range(rules.size()):
		var rule:Dictionary=rules[index]
		var goal:Variant=goals[index]
		if not goal is Dictionary or goal.get("met")!=true:
			return false
		for k in ["kind","cat","route","def"]:
			if goal.get(k,"")!=rule.get(k,""): return false
		var required:int=int(rule.get("n",1))
		var dates:int=int(rule.get("days",1))
		var money:int=int(rule.get("amount",0))
		if not _integer(goal.get("required"),required,required) or not _integer(goal.get("required_days"),dates,dates) or not _integer(goal.get("required_amount"),money,money): return false
		if not _integer(goal.get("count"),required,MAX_DAILY*HISTORY_DAYS) or not _integer(goal.get("days"),dates,HISTORY_DAYS) or not _integer(goal.get("amount"),money,MAX_WALLET*HISTORY_DAYS): return false
		if not goal.get("proof") is Array or goal.proof.is_empty() or goal.proof.size()>8:
			return false
		var seen:Dictionary={}
		for proof in goal.proof:
			if not _label(proof,112) or seen.has(proof): return false
			seen[proof]=true
	return true

static func _valid_card(v:Variant,id:String,day:int,owner:int,is_terminal:bool)->bool:
	if not v is Dictionary or v.get("id")!=id or not _integer(v.get("day"),1,day) or v.get("continue")!=not is_terminal:
		return false
	if not _label(v.get("name"),90) or not _label(v.get("text"),240) or not _integer(v.get("owner_day"),owner,owner):
		return false
	if not v.get("proof") is Array or v.proof.size()>32 or not v.get("goals") is Array or v.goals.size()>8:
		return false
	var seen:Dictionary={}
	for proof in v.proof:
		if not _label(proof,112) or seen.has(proof): return false
		seen[proof]=true
	return true

static func validate(state:Variant)->bool:
	if not state is Dictionary: return false
	var s:Dictionary=state
	if not _integer(s.get("version"),VERSION,VERSION) or not _integer(s.get("day"),1,MAX_DAY):
		return false
	if not _integer(s.get("last_day"),int(s.day)-1,int(s.day)-1) or not _integer(s.get("owner_day"),0,int(s.day)):
		return false
	if not _label(s.get("owner_source"),100,true) or (s.owner_day==0)!=s.owner_source.is_empty():
		return false
	for k in ["journal","entity_seen","tracks","awards","terminal"]:
		if not s.get(k) is Dictionary: return false
	if s.journal.size()>HISTORY_DAYS+1 or s.tracks.size()>TRACKS.size() or s.awards.size()>ENDINGS.size():
		return false
	if not s.get("events") is Array or s.events.size()>20 or not s.get("card_order") is Array or s.card_order.size()!=s.awards.size(): return false
	for event in s.events:
		if not event is Dictionary or not _label(event.get("type"),40) or not _label(event.get("message"),256): return false
	var indexed:Dictionary={}
	var event_ids:Dictionary={}
	for k in s.journal:
		if not k is String or not k.is_valid_int() or str(k.to_int())!=k: return false
		var d:=int(k)
		if d<maxi(1,int(s.day)-HISTORY_DAYS) or d>int(s.day): return false
		var list:Variant=s.journal[k]
		if not list is Array or list.is_empty() or list.size()>MAX_DAILY: return false
		for f in list:
			if not f is Dictionary: return false
			var recorded:=_receipt_event(f,d)
			if recorded.is_empty() or recorded!=_neutral_tree(f): return false
			var index:=_observed_key(recorded)
			if indexed.has(index) or event_ids.has(recorded.event_id): return false
			indexed[index]=d
			event_ids[recorded.event_id]=true
	if indexed.size()!=s.entity_seen.size(): return false
	for idx in indexed:
		if not _integer(s.entity_seen.get(idx),indexed[idx],indexed[idx]): return false
	for id in s.tracks:
		if not TRACKS.has(id): return false
		var t:Variant=s.tracks[id]
		if not t is Dictionary or s.owner_day<1 or not _integer(t.get("start"),int(s.owner_day),int(s.day)): return false
		if not t.get("status") in ["active","done","expired","abandoned"]: return false
		if not _integer(t.get("finish"),0,int(s.day)) or (t.status=="active")!=(t.finish==0) or (t.finish!=0 and t.finish<t.start):
			return false
		if not t.get("checkpoints") is Array or t.checkpoints.size()>4 or not t.get("final_proof") is Array: return false
		if (t.status=="done")!=(t.checkpoints.size()==4) or (t.status=="done")!=not t.final_proof.is_empty(): return false
		if t.status=="expired" and int(t.finish)<int(t.start)+41: return false
		var last:=int(t.start)
		for index in range(t.checkpoints.size()):
			var mark:Variant=t.checkpoints[index]
			if not _integer(mark,maxi(last,int(t.start)+(index+1)*7-1),mini(int(s.last_day),int(t.start)+41)): return false
			last=int(mark)
		if t.status=="done":
			if t.finish!=last or not _valid_goals(t.final_proof,TRACKS[id].steps[3]): return false
			if int(t.start)>=int(s.day)-HISTORY_DAYS:
				var assessed:=_metrics(s,TRACKS[id].steps[3],int(t.start),int(t.finish))
				if not assessed.met or assessed.goals!=_neutral_tree(t.final_proof): return false
	var ids:Dictionary={}
	for id in s.card_order:
		if not ENDINGS.has(id) or not s.awards.has(id) or ids.has(id) or s.owner_day<1: return false
		if not _valid_card(s.awards[id],id,int(s.last_day),int(s.owner_day),false): return false
		if int(s.awards[id].day)-int(s.owner_day)+1<int(ENDINGS[id].age): return false
		var track:=str(ENDINGS[id].get("track",""))
		if not track.is_empty():
			if not s.tracks.has(track) or s.tracks[track].status!="done" or s.tracks[track].finish!=s.awards[id].day: return false
			if _neutral_tree(s.tracks[track].final_proof)!=_neutral_tree(s.awards[id].goals): return false
		else:
			if not _valid_goals(s.awards[id].goals,ENDINGS[id].rules): return false
			if int(s.owner_day)>=int(s.day)-HISTORY_DAYS:
				var assessed:=_metrics(s,ENDINGS[id].rules,int(s.owner_day),int(s.awards[id].day))
				if not assessed.met or assessed.goals!=_neutral_tree(s.awards[id].goals): return false
		ids[id]=true
	if not s.terminal.is_empty():
		var valid:=false
		for row in TERMINALS.values():
			if _valid_card(s.terminal,row.id,int(s.last_day),int(s.owner_day),true): valid=true; break
		if not valid or s.terminal.day!=s.last_day: return false
	return true

static func view(state:Dictionary,args:Dictionary={})->Dictionary:
	if not validate(state): return {}
	var s:Dictionary=state
	var source_day:int=int(s.owner_day)
	var lines:Array=[]
	var buttons:Array=[]
	var tracks:Array=[]
	var terminal:Dictionary=s.terminal.duplicate(true)
	var cards:Array=[]
	for id in s.card_order: cards.append(s.awards[id].duplicate(true))
	if not terminal.is_empty(): lines.append(str(terminal.name)+"："+str(terminal.text))
	if source_day==0: lines.append("购得产权后可发起两种 28 日长期经营契约。")
	else: lines.append("产权登记于第 %d 天。勋章根据长期账自动登记，不需选择结局。"%source_day)
	for id in TRACK_ORDER:
		var def:Dictionary=TRACKS[id]
		if not s.tracks.has(id):
			tracks.append({"id":id,"name":def.name,"status":"available" if source_day>0 else "locked","text":def.text})
			lines.append(str(def.name)+"："+str(def.text))
		else:
			var t:Dictionary=s.tracks[id]
			var progress:=_track_status(s,id,t,int(s.last_day))
			tracks.append(progress)
			lines.append("%s：第 %d/28 日，已核验 %d/4 阶段。"%[progress.name,progress.elapsed,progress.checkpoints.size()])
			if t.status=="active":
				for goal in progress.goals:
					var detail:="%s%s：%s/%d（%d/%d 天）"%[
						goal.label,(" · "+str(goal.cat)) if not str(goal.cat).is_empty() else "",
						goal.count,goal.required,goal.days,goal.required_days]
					if goal.required_amount>0: detail+=" · %d/%d C"%[goal.amount,goal.required_amount]
					lines.append(detail)
				if terminal.is_empty(): buttons.append({"action":"long_abandon","args":{"id":id},"label":"撤销："+str(def.name)})
		if terminal.is_empty() and source_day>0:
			var old:Dictionary=s.tracks.get(id,{})
			var wallet:Variant=args.get("wallet",args.get("cash",-1))
			if old.is_empty() or (old.status in ["expired","abandoned"] and int(old.finish)+7<=int(s.day)):
				buttons.append({"action":"long_enroll","args":{"id":id},"label":"登记："+str(def.name)+" · "+str(def.fee)+" C",
					"disabled":_integer(wallet,0,MAX_WALLET) and int(wallet)<int(def.fee)})
	for card in cards:
		lines.append("第 %d 天 · %s：%s"%[card.day,card.name,card.text])
	return {"day":s.day,"owner_day":source_day,"tracks":tracks,"cards":cards,"terminal":terminal,
		"events":s.events.duplicate(true),"lines":lines,"buttons":buttons,"summary":"买断后长期经营 · 已确认 %d 条"%cards.size()}
