extends RefCounted
## Deterministic, abstract ring-creature management. Prices and all care values are fictional.
## This section has no references to global state, stock, wallet, or engine clocks.
## Core clones and commits root state; this module additionally does not mutate on rejected actions.

const DATA_FILE="res://data/husbandry.json"
const KINDS=["amber","ivory"]
const H2_ISSUER="Zhou-Deng:station-cooperative"
const H2_COPY={"H2_EXISTING":"站内已有 B 位；旧批不重开票，也不会买成 C 位。","H2_SOURCE":"只能使用登记在本柜的原件与 B 位。",
	"H2_PAID":"站内原匣已付，请拖至 B。","H2_INSTALLED":"原匣安装完成，未二次扣款。","H2_STOCK":"四份饲片已入仓。",
	"H2_PORTION":"漏斗无可分配饲片或已达上限。","H2_STAGED":"只装一份，尚未消耗。","H2_ADOPTED":"已转交付费登记的同一住户。"}
const ACTIONS=["rat_h2_buy","rat_h2_install","rat_h2_stock","rat_h2_stage","rat_h2_adopt","rat_feed","rat_water","rat_expand","rat_adopt","rat_house","rat_pair","rat_sell","rat_clean","rat_rehome"]
static var _content:Dictionary={}

static func _rules() -> Dictionary:
	if _content.is_empty():
		var parsed:Variant=JSON.parse_string(FileAccess.get_file_as_string(DATA_FILE))
		assert(parsed is Dictionary and int(parsed.get("content_version",0))==1,"Invalid husbandry catalog")
		if parsed is Dictionary:
			_content=parsed
	return _content

static func care_evidence_terms()->Dictionary:
	return {"feed":int(_rules().resource_cost.feed),"clean":int(_rules().care.voluntary_clean_cost)}

static func _int(v:Variant, lo:int, hi:int) -> bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=lo and v<=hi

static func _no(code:String) -> Dictionary:
	return {"ok":false,"code":code,"message":_rules().messages.get(code,H2_COPY.get(code,code)),"cost":0,"reward":0,"events":[]}

static func _yes(code:String,cost:int=0,reward:int=0,event:Dictionary={}) -> Dictionary:
	return {"ok":true,"code":code,"message":_rules().messages.get(code,H2_COPY.get(code,code)),"cost":cost,"reward":reward,"events":[] if event.is_empty() else [event]}

static func _housing(d:Dictionary) -> Dictionary:
	return {"id":d.id,"capacity":int(d.capacity),"cleanness":100,"pairing":false,"cycle":0,"pair_uids":[],"pause":"disabled"}

static func _empty_report(day:int) -> Dictionary:
	return {"day":day,"births":[],"departed":[],"aged":[],"feed_used":0,"water_used":0,"stress_delta":0,"shortage":false}

static func init(day:int=1) -> Dictionary:
	var r:=_rules()
	var s:Dictionary={"version":1,"day":maxi(1,day),"serial":0,"rats":[],"housing":[_housing(r.enclosures[0])],
		"feed":int(r.starter.feed),"water":int(r.starter.water),"cash_cost":0,"sale_total":0,"sold_today":0,
		"born_total":0,"departed_total":0,"adopted_total":0,"last_report":_empty_report(maxi(1,day)-1)}
	for side in KINDS:
		s.rats.append(_new_rat(s,"h1",side,int(r.starter.age),int(r.starter.health),int(r.starter.stress),
			int(r.starter.gene)+(4 if side=="ivory" else 0),true,[]))
	return s

static func _new_rat(s:Dictionary,home:String,side:String,days:int,health:int,stress:int,gene:int,founder:bool,roots:Array) -> Dictionary:
	s.serial=int(s.serial)+1
	var uid:String="r%04d"%int(s.serial)
	return {"uid":uid,"home":home,"sex":side,"days":days,"entered":int(s.day),"health":health,"stress":stress,
		"gene":gene,"founder":founder,"lineage":[uid] if founder else roots.duplicate()}

static func _rat(s:Dictionary,uid:String) -> Dictionary:
	for a in s.rats:
		if a.uid==uid: return a
	return {}

static func _home(s:Dictionary,id:String) -> Dictionary:
	for h in s.housing:
		if h.id==id: return h
	return {}

static func _residents(s:Dictionary,id:String) -> Array:
	var result:Array=[]
	for a in s.rats:
		if a.home==id: result.append(a)
	return result

static func _stage(a:Dictionary,r:Dictionary) -> String:
	if int(a.days)<int(r.growth.maturity): return "juvenile"
	return "adult" if int(a.days)+3<int(r.growth.retire) else "retiring"

static func _sale(s:Dictionary,a:Dictionary,r:Dictionary) -> Dictionary:
	var p:Dictionary=r.sale
	var age:int=int(a.days)
	var mature:bool=age>=int(p.min_age) and int(s.day)-int(a.entered)>=int(p.min_residence)
	var ready:bool=mature and int(a.health)>=int(p.health_min) and int(a.stress)<=int(p.stress_max)
	var peak:int=maxi(0,int(p.age_bonus)-absi(age-int(p.peak_age))*int(p.age_decay))
	var quote:int=maxi(1,int(p.base)+peak+int(a.gene)/10+int(a.health)/20-int(a.stress)/10)
	if a.founder: quote=maxi(1,(quote*int(p.founder_multiplier_bp)+5000)/10000)
	return {"ready":ready,"quote":quote if ready else 0}

static func view(s:Dictionary) -> Dictionary:
	if s.is_empty(): return {}
	var r:=_rules()
	var v:Dictionary=s.duplicate(true)
	# Registry case cards expose their own redacted projections. Native care UI must not leak private replay pins.
	v.erase("care_witness")
	var need:Dictionary={"feed":v.rats.size()*int(r.care.feed),"water":v.rats.size()*int(r.care.water)}
	v.needs=need
	v.full_care=v.feed>=need.feed and v.water>=need.water
	v.limits={"stock":int(r.stock_limit),"sale":int(r.sale.daily_limit),"adopt_cost":int(r.adopt.cost),
		"feed_cost":int(r.resource_cost.feed),"water_cost":int(r.resource_cost.water),"clean_cost":int(r.care.voluntary_clean_cost),
		"expand_cost":0 if v.housing.size()>=r.enclosures.size() else int(r.enclosures[v.housing.size()].price),
		"restock":int(r.restock_default),"h2_cost":int(r.enclosures[1].price)}
	for a in v.rats:
		var sale:=_sale(s,a,r)
		a.sale_ready=sale.ready and int(s.sold_today)<int(r.sale.daily_limit)
		a.sale_quote=sale.quote
		a.stage=_stage(a,r)
		a.label=str(r.strings.get(a.sex,a.sex))
		a.erase("lineage")
	for h in v.housing:
		var d:Dictionary=r.enclosures[int(str(h.id).substr(1))-1]
		h.name=d.name
		h.en=d.en
		h.residents=_residents(v,h.id).size()
		h.free=int(h.capacity)-int(h.residents)
		h.erase("pair_uids")
	v.buttons=_buttons(v,r)
	v.lines=_lines(v,r)
	return v

static func _button(id:String,label:String,args:Dictionary={},disabled:bool=false) -> Dictionary:
	return {"action":id,"label":label,"args":args,"disabled":disabled}

static func _buttons(v:Dictionary,r:Dictionary) -> Array:
	var amount:int=int(r.restock_default)
	var result:Array=[
		_button("rat_feed","购订饲料 ×%d · %d C" % [amount,amount*int(r.resource_cost.feed)],{"amount":amount},int(v.feed)+amount>int(r.stock_limit)),
		_button("rat_water","购订清水 ×%d · %d C" % [amount,amount*int(r.resource_cost.water)],{"amount":amount},int(v.water)+amount>int(r.stock_limit)),
		_button("rat_expand","增设鼠舍 · %d C"%int(v.limits.expand_cost),{},int(v.limits.expand_cost)<=0)
	]
	for h in v.housing:
		result.append(_button("rat_pair",("暂停繁育" if h.pairing else "允许繁育")+" · "+str(h.name),{"enclosure":h.id,"enabled":not h.pairing}))
		result.append(_button("rat_clean","整理 %s · %d C"%[h.name,int(r.care.voluntary_clean_cost)],{"enclosure":h.id},int(h.cleanness)>=100))
		for side in KINDS:
			result.append(_button("rat_adopt","引入 %s · %s · %d C"%[r.strings[side],h.name,int(r.adopt.cost)],{"enclosure":h.id,"sex":side},int(h.free)<=0))
	for a in v.rats:
		result.append(_button("rat_sell","互助站交付 %s · %d C"%[a.uid,int(a.sale_quote)],{"uid":a.uid},not a.sale_ready))
		result.append(_button("rat_rehome","转交照护 %s · 无报酬"%a.uid,{"uid":a.uid},int(a.days)<int(r.growth.rehoming_min_age)))
		for h in v.housing:
			if h.id!=a.home:result.append(_button("rat_house","转入 %s · %s"%[h.name,a.uid],{"uid":a.uid,"enclosure":h.id},int(h.free)<=0))
	return result

static func _lines(v:Dictionary,r:Dictionary) -> Array:
	var out:Array=["今夜预计使用：饲料 %d、清水 %d。%s" % [v.needs.feed,v.needs.water,"补给充足。" if v.full_care else "补给不足，请先购订。"]]
	var report:Dictionary=v.last_report
	if int(report.day)>0:
		out.append("昨夜：新增 %d、转交照护或休养 %d；耗饲料 %d、清水 %d；压力总变化 %+d。"%[
			report.births.size(),report.departed.size(),int(report.feed_used),int(report.water_used),int(report.stress_delta)])
	for h in v.housing:
		out.append("%s · %d/%d　维护 %d　%s　繁育进度 %d/%d" % [h.name,h.residents,h.capacity,h.cleanness,
			r.strings.pause.get(h.pause,"等待评估"),h.cycle,int(r.growth.pair_days)])
	for a in v.rats:
		var availability:String="可交付 · %d C"%int(a.sale_quote) if a.sale_ready else "暂需照护"
		out.append("%s · %s · %s · 第 %d 天 · 状态 %d · 压力 %d · %s"%[a.uid,a.label,r.strings.get(a.stage,a.stage),a.days,a.health,a.stress,availability])
	return out

static func action(section:Dictionary, action_name:String,args:Dictionary={}) -> Dictionary:
	if not action_name in ACTIONS: return _no("H_UNKNOWN")
	if section.is_empty(): return _no("H_NOT_READY")
	var s:=section
	var r:=_rules()
	var raw_wallet:Variant=args.get("wallet",0)
	if not _int(raw_wallet,0,1000000000): return _no("H_WALLET")
	var wallet:int=int(raw_wallet)
	var raw_home:Variant=args.get("enclosure","h1")
	var raw_uid:Variant=args.get("uid","")
	if not raw_home is String or not raw_uid is String: return _no("H_PARAMETER")
	var h:=_home(s,raw_home)
	var a:=_rat(s,raw_uid)
	match action_name:
		"rat_h2_buy":
			# A physical registered B well is unique and cannot be attached to legacy h2 or turned into h3.
			if not _home(s,"h2").is_empty() or s.has("supply_cage"):return _no("H2_EXISTING")
			if s.housing.size()!=1 or r.enclosures[1].id!="h2":return _no("H2_EXISTING")
			var due:=int(r.enclosures[1].price)
			if wallet<due:return _no("NO_CASH")
			var box:Dictionary=_housing(r.enclosures[1])
			var id:="G17-h2-D%03d"%int(s.day)
			box["registered_ticket"]=id
			s.housing.append(box)
			s.cash_cost+=due
			s["supply_cage"]={"uid":id,"home":"h2","issuer":H2_ISSUER,"cost":due,"purchased":int(s.day),"installed_day":0,
				"feed_paid":0,"portions":0,"hopper":0,"adoptions":[]}
			return _yes("H2_PAID",due,0,{"uid":id,"home":"h2"})
		"rat_h2_install","rat_h2_stock","rat_h2_stage","rat_h2_adopt":
			var kit:Dictionary=s.get("supply_cage",{})
			if kit.is_empty() or raw_uid!=kit.uid:return _no("H2_SOURCE")
			if action_name=="rat_h2_install":
				if args.get("rack","")!="b" or kit.installed_day!=0:return _no("H2_SOURCE")
				kit.installed_day=int(s.day)
				return _yes("H2_INSTALLED",0,0,{"uid":kit.uid,"home":"h2"})
			if kit.installed_day<1:return _no("H2_SOURCE")
			if action_name=="rat_h2_stock":
				var stock:=action(s,"rat_feed",{"wallet":wallet,"amount":4})
				if not stock.ok:return stock
				kit.feed_paid+=int(stock.cost)
				kit.portions+=4
				return _yes("H2_STOCK",int(stock.cost),0,{"uid":kit.uid,"portions":4})
			if action_name=="rat_h2_stage":
				if kit.hopper>=s.feed or kit.hopper>=int(_home(s,"h2").capacity)*int(r.care.feed):return _no("H2_PORTION")
				kit.hopper+=1
				return _yes("H2_STAGED",0,0,{"uid":kit.uid,"portions":1})
			var intake:=_paid_adopt(s,_home(s,"h2"),wallet,"amber")
			if not intake.ok:return intake
			var granted:String=intake.events[0].uid
			kit.adoptions.append({"uid":granted,"home":"h2","kit":kit.uid,"source":H2_ISSUER,"day":int(s.day),"price":int(intake.cost)})
			return _yes("H2_ADOPTED",int(intake.cost),0,{"uid":granted,"kit":kit.uid})
		"rat_feed","rat_water":
			var key:String="feed" if action_name=="rat_feed" else "water"
			var amount:Variant=args.get("amount",int(r.restock_default))
			if not _int(amount,1,int(r.stock_limit)): return _no("H_AMOUNT")
			if int(s[key])+int(amount)>int(r.stock_limit): return _no("H_STOCK_CAP")
			var cost:int=int(r.resource_cost[key])*int(amount)
			if cost>wallet: return _no("NO_CASH")
			s[key]=int(s[key])+int(amount)
			s.cash_cost=int(s.cash_cost)+cost
			return _yes("H_RESTOCKED",cost,0,{"resource":key,"amount":int(amount)})
		"rat_expand":
			if s.housing.size()>=r.enclosures.size(): return _no("H_MAX_HOUSING")
			var d:Dictionary=r.enclosures[s.housing.size()]
			var cost:int=int(d.price)
			if cost>wallet: return _no("NO_CASH")
			s.housing.append(_housing(d))
			s.cash_cost=int(s.cash_cost)+cost
			return _yes("H_EXPANDED",cost,0,{"enclosure":d.id})
		"rat_adopt":
			if raw_home=="h2" and s.has("supply_cage"):return _no("H2_SOURCE")
			return _paid_adopt(s,h,wallet,args.get("sex",""))
		"rat_house":
			if h.is_empty(): return _no("H_NO_ENCLOSURE")
			if a.is_empty(): return _no("H_NO_RAT")
			if raw_home=="h2" and s.has("supply_cage"):
				var kit:Dictionary=s.supply_cage
				if int(kit.installed_day)==0:return _no("H2_SOURCE")
				if a.founder and not kit.adoptions.any(func(n):return n.uid==a.uid):return _no("H2_SOURCE")
			if h.id==a.home: return _no("H_ALREADY_HERE")
			if _residents(s,h.id).size()>=int(h.capacity): return _no("H_HOUSING_FULL")
			var old:=_home(s,a.home)
			old.cycle=0
			old.pair_uids=[]
			old.pause="changed"
			a.home=h.id
			h.cycle=0
			h.pair_uids=[]
			h.pause="changed"
			return _yes("H_HOUSED",0,0,{"uid":a.uid,"enclosure":h.id})
		"rat_pair":
			if h.is_empty(): return _no("H_NO_ENCLOSURE")
			var flag:Variant=args.get("enabled",not h.pairing)
			if not flag is bool: return _no("H_PARAMETER")
			if flag==h.pairing: return _no("H_NO_CHANGE")
			h.pairing=flag
			h.cycle=0
			h.pair_uids=[]
			h.pause="ready" if flag else "disabled"
			return _yes("H_PAIRING",0,0,{"enclosure":h.id,"enabled":flag})
		"rat_clean":
			if h.is_empty(): return _no("H_NO_ENCLOSURE")
			if int(h.cleanness)>=100: return _no("H_ALREADY_CLEAN")
			var cost:int=int(r.care.voluntary_clean_cost)
			if cost>wallet: return _no("NO_CASH")
			h.cleanness=100
			s.cash_cost=int(s.cash_cost)+cost
			return _yes("H_CLEANED",cost,0,{"enclosure":h.id})
		"rat_sell":
			if int(s.sold_today)>=int(r.sale.daily_limit): return _no("H_SALE_CAP")
			if a.is_empty() and raw_uid=="":
				for option in s.rats:
					if _sale(s,option,r).ready:
						a=option
						break
			if a.is_empty(): return _no("H_NO_RAT")
			var sale:=_sale(s,a,r)
			if not sale.ready: return _no("H_NOT_SALEABLE")
			var reward:int=sale.quote
			s.sold_today=int(s.sold_today)+1
			s.sale_total=int(s.sale_total)+reward
			_remove(s,a)
			return _yes("H_SOLD",0,reward,{"uid":a.uid,"amount":reward})
		"rat_rehome":
			if a.is_empty() and raw_uid=="" and not s.rats.is_empty(): a=s.rats.back()
			if a.is_empty(): return _no("H_NO_RAT")
			if int(a.days)<int(r.growth.rehoming_min_age): return _no("H_TOO_YOUNG")
			_remove(s,a)
			return _yes("H_REHOMED",0,0,{"uid":a.uid})
	return _no("H_UNKNOWN")

static func _remove(s:Dictionary,a:Dictionary) -> void:
	var h:=_home(s,a.home)
	h.cycle=0
	h.pair_uids=[]
	h.pause="changed"
	s.rats.erase(a)
	s.departed_total=int(s.departed_total)+1

static func _candidate_pair(arr:Array,r:Dictionary) -> Array:
	for a in arr:
		if a.sex!=KINDS[0] or not _pair_fit(a,r): continue
		for b in arr:
			if b.sex!=KINDS[1] or not _pair_fit(b,r): continue
			var roots:Array=a.lineage.duplicate()
			var related:=false
			for k in b.lineage:
				if k in roots:
					related=true
					break
				roots.append(k)
			if not related and roots.size()<=int(r.growth.lineage_max):
				roots.sort()
				return [a,b,roots]
	return []

static func _pair_fit(a:Dictionary,r:Dictionary) -> bool:
	return _stage(a,r)=="adult" and int(a.stress)<=int(r.growth.pair_stress) and int(a.health)>=int(r.growth.pair_health)

static func night(s:Dictionary) -> void:
	if s.is_empty(): return
	var r:=_rules()
	var day:int=int(s.day)
	s.day=day+1
	s.sold_today=0
	var report:=_empty_report(day)
	var demand_feed:int=s.rats.size()*int(r.care.feed)
	var demand_water:int=s.rats.size()*int(r.care.water)
	if int(s.get("supply_cage",{}).get("installed_day",0))>0:
		_h2_meals(s,r,report)
	else:
		report.feed_used=mini(int(s.feed),demand_feed)
		report.water_used=mini(int(s.water),demand_water)
	s.feed=int(s.feed)-int(report.feed_used)
	s.water=int(s.water)-int(report.water_used)
	report.shortage=report.feed_used<demand_feed or report.water_used<demand_water
	for h in s.housing:
		var arr:=_residents(s,h.id)
		var local:Dictionary=report.get("home_meals",{}).get(h.id,{})
		var lacks_feed:bool=local.feed<local.need_feed if not local.is_empty() else report.feed_used<demand_feed
		var lacks_reserve:bool=local.reserve<local.need_reserve if not local.is_empty() else report.water_used<demand_water
		var short_here:=lacks_feed or lacks_reserve
		if arr.is_empty():
			h.cleanness=mini(100,int(h.cleanness)+int(r.care.clean_base))
			h.cycle=0
			h.pair_uids=[]
			h.pause="no_pair" if h.pairing else "disabled"
			continue
		h.cleanness=maxi(0,int(h.cleanness)-int(r.care.clean_base)-arr.size()*int(r.care.clean_per_resident))
		var crowded:bool=arr.size()*100>=int(h.capacity)*int(r.care.crowded_threshold)
		var delta:int=-int(r.care.base_relief)
		if crowded: delta+=int(r.care.crowd_penalty)+maxi(0,arr.size()-2)*int(r.care.group_penalty)
		if int(h.cleanness)<int(r.care.dirty_threshold): delta+=int(r.care.dirty_penalty)
		if short_here:delta+=int(r.care.stress_short)*(int(lacks_feed)+int(lacks_reserve))
		for a in arr:
			var before_stage:=_stage(a,r)
			a.days=int(a.days)+1
			if before_stage!=_stage(a,r): report.aged.append({"uid":a.uid,"stage":_stage(a,r)})
			var old_stress:int=int(a.stress)
			a.stress=clampi(old_stress+delta,0,100)
			report.stress_delta=int(report.stress_delta)+int(a.stress)-old_stress
			var health:int=int(r.care.health_recover) if not short_here else -int(r.care.health_short)
			a.health=clampi(int(a.health)+health-maxi(0,int(a.stress)-40)/8,0,100)
			var reason:=""
			if int(a.days)>=int(r.growth.retire): reason="retirement"
			elif int(a.health)<=int(r.care.rest_min) or int(a.stress)>=int(r.care.stress_release): reason="care_transfer"
			if not reason.is_empty():
				report.departed.append({"uid":a.uid,"reason":reason})
				_remove(s,a)
		arr=_residents(s,h.id)
		if not h.pairing:
			h.pause="disabled"
			continue
		var vacancies:int=int(h.capacity)-arr.size()
		var candidates:=_candidate_pair(arr,r)
		h.pause="ready"
		if short_here: h.pause="supplies"
		elif vacancies<1: h.pause="space"
		elif int(h.cleanness)<int(r.growth.pair_cleanliness): h.pause="maintenance"
		elif candidates.is_empty(): h.pause="no_pair"
		if h.pause!="ready":
			h.cycle=0
			h.pair_uids=[]
			continue
		var identity:Array=[candidates[0].uid,candidates[1].uid]
		if h.pair_uids!=identity:
			h.cycle=0
			h.pair_uids=identity
		h.cycle=int(h.cycle)+1
		if int(h.cycle)<int(r.growth.pair_days): continue
		h.cycle=0
		h.pair_uids=[]
		var litters:int=1+int(posmod(int(s.serial)+day,3)==1)
		litters=mini(mini(litters,vacancies),int(r.growth.birth_max))
		var parent_a:Dictionary=candidates[0]
		var parent_b:Dictionary=candidates[1]
		for n in range(litters):
			var strain:String=KINDS[posmod(day+int(s.serial),2)]
			var phenotype:int=clampi((int(parent_a.gene)+int(parent_b.gene))/2+posmod(19*int(s.serial)+day,7)-3,0,100)
			var newborn:=_new_rat(s,h.id,strain,0,90,4,phenotype,false,candidates[2])
			s.rats.append(newborn)
			s.born_total=int(s.born_total)+1
			report.births.append({"uid":newborn.uid,"enclosure":h.id})
	s.last_report=report

static func validate(s:Dictionary) -> bool:
	var r:=_rules()
	if s.is_empty() or not s.get("rats") is Array or not s.get("housing") is Array or not s.get("last_report") is Dictionary: return false
	if not _int(s.get("version"),1,1): return false
	for field in ["day","serial","cash_cost","sale_total","born_total","departed_total","adopted_total"]:
		if not _int(s.get(field),1 if field=="day" else 0,1000000000): return false
	for field in ["feed","water"]:
		if not _int(s.get(field),0,int(r.stock_limit)): return false
	if not _int(s.get("sold_today"),0,int(r.sale.daily_limit)): return false
	if s.housing.is_empty() or s.housing.size()>r.enclosures.size(): return false
	if int(s.serial)!=2+int(s.born_total)+int(s.adopted_total) or int(s.serial)-int(s.departed_total)!=s.rats.size(): return false
	var count:Dictionary={}
	for n in range(s.housing.size()):
		var h:Variant=s.housing[n]
		if not h is Dictionary: return false
		var expected:Dictionary=r.enclosures[n]
		if h.get("id")!=expected.id or not _int(h.get("capacity"),int(expected.capacity),int(expected.capacity)): return false
		if not _int(h.get("cleanness"),0,100) or not _int(h.get("cycle"),0,int(r.growth.pair_days)-1): return false
		if not h.get("pair_uids") is Array or h.pair_uids.size()!=(2 if int(h.cycle)>0 else 0): return false
		if not h.get("pairing") is bool or not h.get("pause") in ["disabled","ready","changed","supplies","space","maintenance","no_pair"]: return false
		if h.id!="h2" and h.has("registered_ticket"):return false
		count[h.id]=0
	var seen:Dictionary={}
	for a in s.rats:
		if not a is Dictionary or not a.get("uid") is String or not a.get("home") in count: return false
		if seen.has(a.uid) or not _valid_uid(a.uid,int(s.serial)): return false
		seen[a.uid]=true
		count[a.home]=int(count[a.home])+1
		if count[a.home]>int(_home(s,a.home).capacity): return false
		for f in ["health","stress","gene"]:
			if not _int(a.get(f),0,100): return false
		if not _int(a.get("days"),0,int(r.growth.retire)-1) or not _int(a.get("entered"),1,int(s.day)): return false
		if not a.get("sex") in KINDS or not a.get("founder") is bool or not a.get("lineage") is Array: return false
		var roots:Array=a.lineage
		if roots.is_empty() or roots.size()>int(r.growth.lineage_max) or (a.founder and roots!=[a.uid]) or (not a.founder and (roots.size()<2 or a.uid in roots)): return false
		var ancestry:Dictionary={}
		for root_id in roots:
			if not root_id is String or not _valid_uid(root_id,int(s.serial)) or ancestry.has(root_id): return false
			if not a.founder and int(root_id.substr(1))>=int(str(a.uid).substr(1)): return false
			ancestry[root_id]=true
	for h in s.housing:
		if not h.pair_uids.is_empty():
			var a:=_rat(s,str(h.pair_uids[0]))
			var b:=_rat(s,str(h.pair_uids[1]))
			if not h.pairing or a.is_empty() or b.is_empty() or a.home!=h.id or b.home!=h.id or a.sex==b.sex: return false
	var report:Dictionary=s.last_report
	if not _int(report.get("day"),int(s.day)-1,int(s.day)-1) or not report.get("shortage") is bool: return false
	for key in ["births","departed","aged"]:
		if not report.get(key) is Array or report[key].size()>int(r.enclosures.size())*int(r.enclosures.back().capacity): return false
		for rec in report[key]:
			if not rec is Dictionary or not rec.get("uid") is String or not _valid_uid(rec.uid,int(s.serial)): return false
			if key=="births" and not rec.get("enclosure") in count: return false
			if key=="departed" and not rec.get("reason") in ["retirement","care_transfer"]: return false
			if key=="aged" and not rec.get("stage") in ["juvenile","adult","retiring"]: return false
	for key in ["feed_used","water_used"]:
		if not _int(report.get(key),0,int(r.stock_limit)): return false
	if not _int(report.get("stress_delta"),-2400,2400): return false
	return _h2_valid(s,r)

static func restore(raw:Dictionary) -> Dictionary:
	if not validate(raw): return {}
	return _normalize(raw)

static func _normalize(value:Variant) -> Variant:
	if value is Dictionary:
		var out:Dictionary={}
		for k in value: out[k]=_normalize(value[k])
		return out
	if value is Array:
		var row:Array=[]
		for v in value: row.append(_normalize(v))
		return row
	if value is float and is_finite(value) and value==floor(value): return int(value)
	return value

static func _valid_uid(uid:String,top:int) -> bool:
	if not uid.begins_with("r") or not uid.substr(1).is_valid_int(): return false
	var suffix:int=int(uid.substr(1))
	return suffix>0 and suffix<=top and uid=="r%04d"%suffix

## Core may transfer atomically from a verified industry stock lot. Do not use for shop cash handling.
static func receive_supplies(section:Dictionary,delta:Dictionary) -> bool:
	if section.is_empty() or delta.is_empty():return false
	var cap:int=int(_rules().stock_limit)
	for k in delta:
		if not k in ["feed","water"] or not _int(delta[k],0,cap):return false
	var f:int=int(delta.get("feed",0))
	var w:int=int(delta.get("water",0))
	if f+w==0 or int(section.feed)+f>cap or int(section.water)+w>cap:return false
	section.feed=int(section.feed)+f
	section.water=int(section.water)+w
	return true

static func _paid_adopt(s:Dictionary,h:Dictionary,wallet:int,raw_side:Variant)->Dictionary:
	var r:=_rules()
	if h.is_empty(): return _no("H_NO_ENCLOSURE")
	var arr:=_residents(s,h.id)
	if arr.size()>=int(h.capacity): return _no("H_HOUSING_FULL")
	var side:Variant=raw_side
	if side=="":
		var count:=0
		for existing in arr:
			if existing.sex==KINDS[0]: count+=1
		side=KINDS[0] if count*2<=arr.size() else KINDS[1]
	if not side is String or not side in KINDS: return _no("H_STRAIN")
	var cost:int=int(r.adopt.cost)
	if cost>wallet: return _no("NO_CASH")
	var phenotype:int=int(r.growth.founder_gene_min)+posmod(31*int(s.serial)+17*int(s.day),int(r.growth.founder_gene_span))
	var adopted:=_new_rat(s,h.id,side,int(r.adopt.age),int(r.adopt.health),int(r.adopt.stress),phenotype,true,[])
	s.rats.append(adopted)
	s.adopted_total=int(s.adopted_total)+1
	s.cash_cost=int(s.cash_cost)+cost
	return _yes("H_ADOPTED",cost,0,{"uid":adopted.uid,"enclosure":h.id})

## The new cabinet marker and purchase ticket require each other. A file
## without either is an untouched legacy save, regardless of H2 occupancy.
static func _h2_valid(s:Dictionary,r:Dictionary)->bool:
	var home:=_home(s,"h2")
	var tag:Variant=home.get("registered_ticket")
	if not s.has("supply_cage"):return tag==null
	var kit:Variant=s.supply_cage
	if not kit is Dictionary or home.is_empty() or not tag is String:return false
	if kit.get("uid")!=tag or kit.get("home")!="h2" or kit.get("issuer")!=H2_ISSUER:return false
	var cost:=int(r.enclosures[1].price)
	if not _int(kit.get("cost"),cost,cost) or not _int(kit.get("purchased"),1,int(s.day)):return false
	if tag!="G17-h2-D%03d"%int(kit.purchased):return false
	if not _int(kit.get("installed_day"),0,int(s.day)):return false
	if kit.installed_day!=0 and kit.installed_day<kit.purchased:return false
	if not _int(kit.get("portions"),0,1000000000) or int(kit.portions)%4!=0:return false
	if not _int(kit.get("feed_paid"),0,1000000000) or int(kit.feed_paid)!=int(kit.portions)*int(r.resource_cost.feed):return false
	if not _int(kit.get("hopper"),0,mini(int(s.feed),int(home.capacity)*int(r.care.feed))):return false
	if not kit.get("adoptions") is Array or kit.adoptions.size()>int(s.adopted_total):return false
	if kit.installed_day==0 and (kit.portions!=0 or kit.hopper!=0 or not kit.adoptions.is_empty() or not _residents(s,"h2").is_empty()):return false
	var seen:={}
	var missing:=0
	var adoption_cost:=int(r.adopt.cost)
	for t in kit.adoptions:
		if not t is Dictionary or not t.get("uid") is String or not _valid_uid(t.uid,int(s.serial)) or t.uid in ["r0001","r0002"] or seen.has(t.uid):return false
		if t.get("kit")!=tag or t.get("home")!="h2" or t.get("source")!=H2_ISSUER:return false
		if not _int(t.get("price"),adoption_cost,adoption_cost) or not _int(t.get("day"),int(kit.installed_day),int(s.day)):return false
		var resident:=_rat(s,t.uid)
		if resident.is_empty():missing+=1
		elif not resident.founder or int(resident.entered)!=int(t.day):return false
		seen[t.uid]=true
	if int(s.cash_cost)<cost+int(kit.feed_paid)+adoption_cost*kit.adoptions.size() or missing>int(s.departed_total):return false
	for a in _residents(s,"h2"):
		if bool(a.founder) and not seen.has(a.uid):return false
	return true

static func _h2_meals(s:Dictionary,r:Dictionary,report:Dictionary)->void:
	var kit:Dictionary=s.supply_cage
	var h2_available:=int(kit.hopper)
	var pantry:=int(s.feed)-h2_available
	var reserves:=int(s.water)
	var home_meals:={}
	for h in s.housing:
		var n:=_residents(s,h.id).size()
		var need_feed:=n*int(r.care.feed)
		var need_reserve:=n*int(r.care.water)
		var is_b:bool=h.id=="h2"
		var fed:=mini(need_feed,h2_available if is_b else pantry)
		var reserved:=mini(need_reserve,reserves)
		if is_b:kit.hopper-=fed
		else:pantry-=fed
		reserves-=reserved
		home_meals[str(h.id)]={"feed":fed,"need_feed":need_feed,"reserve":reserved,"need_reserve":need_reserve,
			"shortage":fed<need_feed or reserved<need_reserve,"count":n}
		report.feed_used+=fed
		report.water_used+=reserved
	report["home_meals"]=home_meals
