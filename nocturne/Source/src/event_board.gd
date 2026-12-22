extends RefCounted
## Independent original district calendar; no wallet, storage, process clocks or network side effects.
const FILE:="res://data/event_board.json"
const VERSION:=1
const MODULUS:=2147483647
const MAX_DAY:=99999
const KEEP_DAYS:=16
const MAX_ENTRIES:=96
const MAX_CARDS:=36
const MAX_CYCLES:=8
const AXES := {
	"price_bp":[8000,12500],"budget_bp":[7500,12600],"stock_bp":[6000,15000],"risk_bp":[7000,14500]
}
static var _data:Dictionary={}

static func _num(v:Variant,lo:int,hi:int)->bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=lo and v<=hi

static func _id(v:Variant)->bool:
	if not v is String or v.is_empty() or v.length()>64:return false
	for ch in v:
		if not ch in "abcdefghijklmnopqrstuvwxyz0123456789_": return false
	return true

static func _label(v:Variant,max_len:int)->bool:
	return v is String and not v.is_empty() and v.length()<=max_len

static func _error(code:String,msg:String)->Dictionary:
	return {"ok":false,"code":code,"message":msg}

static func _plain_keys(d:Dictionary)->Array:
	var k:=d.keys()
	k.sort()
	return k

static func _load(config:Dictionary)->Dictionary:
	if not config.is_empty(): return config
	if _data.is_empty() and FileAccess.file_exists(FILE):
		var raw:Variant=JSON.parse_string(FileAccess.get_file_as_string(FILE))
		if raw is Dictionary: _data=raw
	return _data

static func _date(v:Variant)->bool:
	return v is Dictionary and _num(v.get("first"),2,MAX_DAY-32) and _num(v.get("period"),3,365)

static func _factors(v:Variant,categories:Array)->bool:
	if not v is Dictionary or v.is_empty() or v.size()>categories.size()+1:return false
	for id in v:
		if not id in categories and id!="all":return false
		if not v[id] is Dictionary or v[id].is_empty() or v[id].size()>AXES.size():return false
		for axis in v[id]:
			if not AXES.has(axis) or not _num(v[id][axis],8500,12000):return false
	return true

static func _card(c:Variant,categories:Array)->bool:
	if not c is Dictionary or not _id(c.get("id")) or not _label(c.get("title"),70) or not _label(c.get("source"),48) or not _label(c.get("text"),260):
		return false
	if not _num(c.get("duration"),1,8) or not _num(c.get("lead"),0,3) or not _factors(c.get("factors"),categories):return false
	if c.has("fixed") and (not _date(c.fixed) or int(c.fixed.first)-int(c.lead)<1 or int(c.fixed.period)<int(c.duration)):return false
	if not c.has("fixed") and not _num(c.get("weight"),1,20):return false
	var gate:Variant=c.get("gate",{})
	if not gate is Dictionary:return false
	for k in gate:
		if k=="min_tier" and _num(gate[k],0,3):continue
		if k=="owned" and gate[k] is bool:continue
		return false
	return true

static func _compile(raw:Dictionary)->Dictionary:
	if not _num(raw.get("schema"),VERSION,VERSION) or not raw.get("categories") is Array or not raw.get("cards") is Array or not raw.get("cycles") is Array:return {}
	if raw.cards.is_empty() or raw.cards.size()>MAX_CARDS or raw.cycles.size()>MAX_CYCLES or raw.categories.is_empty() or raw.categories.size()>20:return {}
	var caps:Array=[]
	for k in raw.categories:
		if not _id(k) or k=="all" or k in caps:return {}
		caps.append(k)
	var cards:Dictionary={}
	var cycles:Dictionary={}
	var referenced:Dictionary={}
	for c in raw.cards:
		if not _card(c,caps) or cards.has(c.id):return {}
		var card:Dictionary=c.duplicate(true)
		card.duration=int(c.duration)
		card.lead=int(c.lead)
		if card.has("weight"):card.weight=int(c.weight)
		if card.has("fixed"):
			card.fixed.first=int(c.fixed.first)
			card.fixed.period=int(c.fixed.period)
		if card.get("gate",{}).has("min_tier"):card.gate.min_tier=int(c.gate.min_tier)
		for category in card.factors:
			for key in card.factors[category]:
				card.factors[category][key]=int(card.factors[category][key])
		cards[c.id]=card
	for c in raw.cycles:
		if not _date(c) or not _id(c.get("id")) or cycles.has(c.id) or not c.get("cards") is Array or c.cards.is_empty():return {}
		var seen:Array=[]
		for id in c.cards:
			if not id is String or not cards.has(id) or cards[id].has("fixed") or id in seen or referenced.has(id) or c.first<int(cards[id].lead)+1:return {}
			if int(c.period)<int(cards[id].lead)+int(cards[id].duration):return {}
			seen.append(id)
			referenced[id]=true
		cycles[c.id]={"id":c.id,"first":int(c.first),"period":int(c.period),"cards":c.cards.duplicate()}
	for id in cards:
		if not cards[id].has("fixed") and not referenced.has(id):return {}
	return {"categories":caps,"cards":cards,"cycles":cycles}

static func _eligible(card:Dictionary,facts:Dictionary)->bool:
	var gate:Dictionary=card.get("gate",{})
	var tier:Variant=facts.get("merchant_tier",facts.get("tier",0))
	if not _num(tier,0,3):tier=0
	if gate.has("min_tier") and int(tier)<int(gate.min_tier):return false
	if gate.has("owned") and (facts.get("owned",false)==true)!=gate.owned:return false
	return true

static func _new_id(group:String,start_day:int)->String:
	return "%s_%05d"%[group,start_day]

static func _probe_int(seed:int,key:String,n:int,span:int)->int:
	var salt:=posmod(seed,MODULUS-1)+1
	for char in key.to_utf8_buffer():
		salt=(salt*131+int(char))%MODULUS
	return int(((salt+n*65537)%MODULUS)*48271%MODULUS)%span

static func _instance(s:Dictionary,c:Dictionary,group:String,start:int,origin:String)->Dictionary:
	return {"id":_new_id(group,start),"card":c.id,"group":group,"origin":origin,"start":start,
		"until":start+int(c.duration)-1,"announced":int(s.day),"read":false}

static func _issue(s:Dictionary,facts:Dictionary,history:bool)->void:
	var day:int=s.day
	for id in _plain_keys(s.cards):
		var c:Dictionary=s.cards[id]
		if not c.has("fixed") or not _eligible(c,facts):continue
		var from_day:=day-int(c.duration)+1 if history else day+int(c.lead)
		for start in range(maxi(int(c.fixed.first),from_day),day+int(c.lead)+1):
			if (start-int(c.fixed.first))%int(c.fixed.period)!=0:continue
			var row:=_instance(s,c,"fixed_"+id,start,"calendar")
			if not s.entries.has(row.id):s.entries[row.id]=row
	for id in _plain_keys(s.cycles):
		var group:Dictionary=s.cycles[id]
		if day<int(group.first) or (day-int(group.first))%int(group.period)!=0:continue
		var choices:Array=[]
		var total:=0
		for label in group.cards:
			var c:Dictionary=s.cards[label]
			if _eligible(c,facts):
				choices.append(c)
				total+=int(c.weight)
		if total==0:continue
		var roll:=_probe_int(s.seed,id,day,total)
		for c in choices:
			roll-=int(c.weight)
			if roll>=0:continue
			var key:=_new_id("cycle_"+id,day)
			var picked:=_instance(s,c,"cycle_"+id,day+int(c.lead),"cycle")
			picked.id=key
			if not s.entries.has(key):s.entries[key]=picked
			break
	var expire:Array=[]
	for id in s.entries:
		if int(s.entries[id].until)<day-KEEP_DAYS:expire.append(id)
	for id in expire:s.entries.erase(id)
	if s.entries.size()>MAX_ENTRIES:
		for row in _ordered(s):
			if s.entries.size()<=MAX_ENTRIES:break
			if int(row.until)<day:s.entries.erase(row.id)

static func init(day:int=1,seed:int=1,config:Dictionary={}) -> Dictionary:
	var content:=_compile(_load(config))
	if content.is_empty():return {}
	var d:=clampi(day,1,MAX_DAY)
	var state:Dictionary={"schema":VERSION,"day":d,"seed":seed,"entries":{}}
	state.merge(content)
	_issue(state,{},true)
	return state

static func tick(section:Dictionary,day:int,facts:Dictionary={}) -> Dictionary:
	if not validate(section).ok:return _error("EVENT_BAD_STATE","商讯台状态未通过校验。")
	if day==section.day:return {"ok":true,"code":"EVENT_UNCHANGED","events":[]}
	if day!=int(section.day)+1 or day>MAX_DAY:return _error("EVENT_DAY","商讯日期不可跳跃。")
	var prepared:=section.duplicate(true)
	prepared.day=day
	_issue(prepared,facts,false)
	if not validate(prepared).ok:return _error("EVENT_INTERNAL","更新未通过校验。")
	var news:Array=[]
	for row in _ordered(prepared):
		if row.announced==day:news.append(_public(prepared,row))
	section.assign(prepared)
	return {"ok":true,"code":"EVENT_TICK","events":news}

static func night(section:Dictionary,closed_day:int=-1,facts:Dictionary={}) -> Dictionary:
	var wanted:=closed_day+1 if closed_day>=0 else int(section.get("day",0))+1
	return tick(section,wanted,facts)

static func _ordered(s:Dictionary)->Array:
	var rows:Array=s.entries.values()
	rows.sort_custom(func(a:Dictionary,b:Dictionary)->bool:
		if a.announced!=b.announced:return int(a.announced)<int(b.announced)
		return str(a.id)<str(b.id))
	return rows

static func _public(s:Dictionary,row:Dictionary)->Dictionary:
	var c:Dictionary=s.cards[row.card]
	var status:="scheduled" if int(s.day)<int(row.start) else ("expired" if int(s.day)>int(row.until) else "active")
	return {"id":row.id,"card":row.card,"source":c.source,"title":c.title,"text":c.text,
		"start":row.start,"until":row.until,"announced":row.announced,"read":row.read,
		"status":status,"factors":c.factors.duplicate(true),"type":"market_bulletin",
		"message":"商讯｜%s · %s（第 %d–%d 天）"%( [c.source,c.title,row.start,row.until] )}

static func _compose(value:int,bp:int)->int:
	return int((value*bp+5000)/10000)

static func effects(section:Dictionary,category:String,day:int=-1)->Dictionary:
	var result:Dictionary={"price_bp":10000,"budget_bp":10000,"stock_bp":10000,"risk_bp":10000,"sources":[]}
	if not section.get("entries") is Dictionary or not section.get("cards") is Dictionary or not _num(section.get("day"),1,MAX_DAY):return result
	var use_day:=int(section.day) if day<0 else day
	for row in _ordered(section):
		if use_day<int(row.start) or use_day>int(row.until):continue
		var card:Dictionary=section.cards[row.card]
		var matched:Dictionary={}
		var generic:Dictionary=card.factors.get("all",{})
		var exact:Dictionary=card.factors.get(category,{}) if category!="all" else {}
		for k in AXES:
			if not generic.has(k) and not exact.has(k):continue
			var term:=_compose(int(generic.get(k,10000)),int(exact.get(k,10000)))
			result[k]=_compose(int(result[k]),term)
			matched[k]=term
		if not matched.is_empty():result.sources.append({"id":row.id,"title":card.title,"source":card.source,
			"start":row.start,"until":row.until,"factors":matched})
	for k in AXES:result[k]=clampi(int(result[k]),int(AXES[k][0]),int(AXES[k][1]))
	return result

static func action(section:Dictionary,command:String,args:Dictionary={}) -> Dictionary:
	if command!="event_ack":return _error("EVENT_UNKNOWN","没有这项商讯操作。")
	if not validate(section).ok:return _error("EVENT_BAD_STATE","商讯台状态未通过校验。")
	var id:Variant=args.get("id")
	if not _id(id) or not section.entries.has(id):return _error("EVENT_MISSING","该公告不存在或已过保留期。")
	if section.entries[id].read:return _error("EVENT_READ","这条商讯已经标为已读。")
	section.entries[id].read=true
	var row:=_public(section,section.entries[id])
	return {"ok":true,"code":"EVENT_ACK","message":"已读：" + str(row.title),
		"cost":0,"reward":0,"stock":{},"events":[{"type":"bulletin_read","id":id,"message":str(row.title)}]}

static func view(section:Dictionary)->Dictionary:
	if not validate(section).ok:return {}
	var calendar:Array=[]
	var alerts:Array=[]
	var current:Array=[]
	var buttons:Array=[]
	var lines:Array=[]
	var prices:Dictionary={}
	var day:int=section.day
	for row in _ordered(section):
		var item:=_public(section,row)
		calendar.push_front(item)
		if item.status=="active":current.append(item)
		if int(row.until)>=day and not row.read:
			alerts.push_front(item)
			buttons.push_front({"action":"event_ack","args":{"id":item.id},"label":"已读 · "+str(item.title)})
		if item.status!="expired":
			lines.append("第 %d–%d 天｜%s：%s"%[item.start,item.until,item.source,item.title])
			lines.append(item.text)
	for category in section.categories:
		var e:=effects(section,category)
		if not e.sources.is_empty():prices[category]=e
	return {"summary":"梯潮港商讯 · 第 %d 天 · %d 条生效 / %d 条未读"%[day,current.size(),alerts.size()],
		"day":day,"calendar":calendar,"current":current,"alerts":alerts,"buttons":buttons,"effects":prices,"lines":lines}

static func validate(s:Dictionary)->Dictionary:
	var fail:=_error("EVENT_BAD_STATE","商讯状态不匹配。")
	if not _num(s.get("schema"),VERSION,VERSION) or not _num(s.get("day"),1,MAX_DAY) or not (s.get("seed") is int or _num(s.get("seed"),-9007199254740991,9007199254740991)):return fail
	if not s.get("entries") is Dictionary or not s.get("cards") is Dictionary or not s.get("cycles") is Dictionary or not s.get("categories") is Array:return fail
	if s.entries.size()>MAX_ENTRIES:return fail
	var normalized:=_compile({"schema":VERSION,"categories":s.categories,"cards":s.cards.values(),"cycles":s.cycles.values()})
	if normalized.is_empty() or normalized.cards.size()!=s.cards.size() or normalized.cycles.size()!=s.cycles.size():return fail
	for id in s.cards:
		if not normalized.cards.has(id) or id!=s.cards[id].id:return fail
	for id in s.cycles:
		if not normalized.cycles.has(id) or id!=s.cycles[id].id:return fail
	for id in s.entries:
		var row:Variant=s.entries[id]
		if not row is Dictionary or not _id(id) or not _id(row.get("card")) or not s.cards.has(row.card) or row.get("id")!=id or not row.get("read") is bool:return fail
		if not _id(row.get("group")) or not _num(row.get("start"),1,MAX_DAY+8) or not _num(row.get("announced"),1,int(s.day)):return fail
		var c:Dictionary=s.cards[row.card]
		if not _num(row.get("until"),row.start,row.start+int(c.duration)-1) or int(row.until)!=int(row.start)+int(c.duration)-1:return fail
		if row.until<int(s.day)-KEEP_DAYS:return fail
		if row.get("origin")=="calendar":
			if not c.has("fixed") or row.group!="fixed_"+str(c.id) or id!=_new_id(row.group,row.start) or row.start<c.fixed.first or (int(row.start)-int(c.fixed.first))%int(c.fixed.period)!=0:return fail
			if row.announced<int(row.start)-int(c.lead) or row.announced>int(row.until):return fail
		elif row.get("origin")=="cycle":
			if not row.group.begins_with("cycle_"):return fail
			var tag:String=row.group.substr(6)
			if not s.cycles.has(tag) or not row.card in s.cycles[tag].cards:return fail
			var group:Dictionary=s.cycles[tag]
			if row.announced<group.first or (int(row.announced)-int(group.first))%int(group.period)!=0:return fail
			if int(row.start)!=int(row.announced)+int(c.lead) or id!=_new_id(row.group,row.announced):return fail
		else:return fail
	return {"ok":true,"code":"EVENT_VALID"}
