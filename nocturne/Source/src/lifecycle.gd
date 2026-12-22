extends RefCounted
## Isolated lifecycle reducer. World, wallet, inventory, and overnight effects are committed by Core.
## Public state uses only data, and unsuccessful actions never modify input.
const Grid=preload("res://src/inventory_grid.gd")
const SCHEMA:=1
const MAX_DAY:=99999
const MAX_CREDIT:=1000000000
const MAX_HISTORY:=12
const MODULUS:=2147483647
const EVENING_TIME:=11
const START_VOUCHERS:=2
const PHASES:=["prep","open","closed_prep","away","ready_dawn","ended"]
const SERVICES:={
	"grid_power":{"name":"夜班电力","fee":11,"effect":"energy","units":10},
	"shop_clean":{"name":"柜台和货架整备","fee":4,"effect":"cleaning","units":2},
	"cargo_cover":{"name":"夜间仓货保额","fee":6,"effect":"coverage","units":30},
	"guest_referral":{"name":"明早来客推荐","fee":7,"effect":"guest_referral","units":1}
}
const SERVICE_ORDER:=["grid_power","shop_clean","cargo_cover","guest_referral"]
const PLACE_ORDER:=["salvage_yard","commissary","workshop","exchange_post"]
const PLACES:={
	"salvage_yard":{"name":"外环回收场","visual":"salvage_yard","travel":1,"min_day":1,"risk":"medium","permit":"","sites":[
		{"id":"lit_crates","name":"灯下货箱","time":2,"risk":"low","chance":84,"credit":0,"voucher":0,"pool":["wire_spool","brass_dial"]},
		{"id":"rail_siding","name":"旧轨末端","time":3,"risk":"medium","chance":75,"credit":0,"voucher":0,"pool":["wire_spool","cargo_case","relay_chip"]},
		{"id":"sorting_bench","name":"回收台","time":2,"risk":"low","chance":95,"credit":0,"voucher":0,"pool":["wire_spool","warm_shawl","rain_bell"]}
	]},
	"commissary":{"name":"下港旧食堂","visual":"commissary","travel":1,"min_day":1,"risk":"none","permit":"","sites":[
		{"id":"ration_shelf","name":"配给架","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["ration_pack"]},
		{"id":"water_dispenser","name":"冷凝池","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["bottled_water"]},
		{"id":"return_window","name":"旧餐台","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["sun_pear","ration_pack"]}
	]},
	"workshop":{"name":"联社废料间","visual":"workshop","travel":2,"min_day":2,"risk":"none","permit":"","sites":[
		{"id":"parts_wall","name":"零件架","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["wire_spool"]},
		{"id":"calibration_stool","name":"校验凳","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["relay_chip","brass_dial"]},
		{"id":"repair_counter","name":"手艺柜","time":2,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["cargo_case","freight_scale"]}
	]},
	"exchange_post":{"name":"渡光旧货站","visual":"exchange_post","travel":2,"min_day":3,"risk":"low","permit":"freight","sites":[
		{"id":"registry_desk","name":"签章台","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["dock_pass","last_ticket"]},
		{"id":"trade_locker","name":"调拨柜","time":2,"risk":"low","chance":100,"credit":0,"voucher":0,"pool":["relay_chip","cargo_case"]},
		{"id":"dispatch_board","name":"路单架","time":1,"risk":"none","chance":100,"credit":0,"voucher":0,"pool":["harbor_stamp","star_chart"]}
	]}
}
const FALLBACK:={
	"wire_spool":{"name":"月铜线卷","w":2,"h":1},"brass_dial":{"name":"黄铜表盘","w":1,"h":1},
	"cargo_case":{"name":"空运匣","w":2,"h":2},"relay_chip":{"name":"中继芯片","w":1,"h":1},
	"warm_shawl":{"name":"保温披巾","w":2,"h":1},"rain_bell":{"name":"雨铃","w":1,"h":2},
	"ration_pack":{"name":"便携配给","w":1,"h":1},"bottled_water":{"name":"潮汐冷凝水","w":1,"h":2},
	"sun_pear":{"name":"冬灯梨","w":1,"h":1},"freight_scale":{"name":"货秤","w":2,"h":1},
	"dock_pass":{"name":"泊务票签","w":1,"h":1},"last_ticket":{"name":"末梯车票","w":1,"h":1},
	"harbor_stamp":{"name":"潮港印签","w":1,"h":1},"star_chart":{"name":"航图","w":2,"h":1}
}

static func _integer(v:Variant, lo:int, hi:int)->bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=lo and v<=hi

static func _num(v:Variant,lo:int,hi:int,fallback:int)->int:
	return int(v) if _integer(v,lo,hi) else fallback

static func _label(v:Variant,max_size:int=96,allow_empty:bool=false)->bool:
	return v is String and v.length()<=max_size and (allow_empty or not v.is_empty())

static func _items(catalog:Dictionary)->Dictionary:
	var input:Variant=catalog.get("items")
	var records:Dictionary={}
	if input is Dictionary:
		records=input
	elif input is Array:
		for r in input:
			if r is Dictionary and _label(r.get("id")):
				records[r.id]=r
	else:
		records=FALLBACK
	var out:Dictionary={}
	for id in FALLBACK:
		var row:Variant=records.get(id)
		if not row is Dictionary or not _integer(row.get("w"),1,8) or not _integer(row.get("h"),1,8): continue
		out[id]={"name":str(row.get("name",FALLBACK[id].name)).left(96),"w":int(row.w),"h":int(row.h)}
	return out

static func init(day:int=1,seed:int=1,catalog:Dictionary={})->Dictionary:
	var starting_day:=clampi(day,1,MAX_DAY-1)
	return {"schema":SCHEMA,"day":starting_day,"phase":"prep","rng":posmod(seed,MODULUS-1)+1,
		"types":_items(catalog),"minutes":EVENING_TIME,"strain":0,"vouchers":START_VOUCHERS,
		"daily_found":0,"daily_visited":{},"serial":0,"outing":{},"services":{}, "route_history":[],
		"plan":{},"report":{},"last_dawn":starting_day-1,"preopen":{}}

static func _out(ok:bool,code:String,message:String="",cost:int=0,stock:Dictionary={},grants:Array=[],events:Array=[])->Dictionary:
	return {"ok":ok,"code":code,"message":message,"cost":cost,"reward":0,
		"stock":stock,"grants":grants,"events":events}

static func _site(place:String, site_id:String)->Dictionary:
	if not PLACES.has(place): return {}
	for row in PLACES[place].sites:
		if row.id==site_id: return row
	return {}

static func _draw(s:Dictionary,mod:int)->int:
	s.rng=(int(s.rng)*48271)%MODULUS
	return int(s.rng)%mod

static func _profile(a:Dictionary)->Dictionary:
	return {"risk_bp":_num(a.get("risk_bp",0),-5000,5000,0),
		"fatigue_bp":_num(a.get("fatigue_bp",0),-4000,4000,0)}

static func _time(base:int,fatigue_bp:int)->int:
	return maxi(1,int((base*(10000+fatigue_bp)+5000)/10000))

static func _roll_bp(s:Dictionary)->int:
	# Same stream step and integer percentile as neutral legacy paths; extra two digits resolve
	# fractional profile differences without creating or skipping a random draw.
	var band:=_draw(s,100)
	return band*100+int(int(s.rng)/100)%100

static func _wallet(a:Dictionary)->int:
	return _num(a.get("wallet",a.get("cash",-1)),0,MAX_CREDIT,-1)

static func _permitted(a:Dictionary,id:String)->bool:
	var p:Variant=a.get("permits",[])
	if p is Array: return id in p
	return p is Dictionary and p.get(id,false)==true

static func _offer_count(s:Dictionary,place:String)->int:
	var count:=0
	for row in PLACES[place].sites:
		for id in row.pool:
			if s.types.has(id): count+=1; break
	return count

static func _availability(s:Dictionary,id:String,a:Dictionary)->String:
	if not PLACES.has(id): return "没有这个地点。"
	var cfg:Dictionary=PLACES[id]
	if s.phase!="closed_prep": return "只在关窗整备时出发。"
	if s.day<cfg.min_day: return "这处设施尚未开放。"
	if not cfg.permit.is_empty() and not _permitted(a,cfg.permit): return "需渡光授权。"
	if _offer_count(s,id)==0: return "没有可用物资。"
	var leg:=_time(int(cfg.travel),_profile(a).fatigue_bp)
	if int(s.minutes)<leg*2+1: return "夜班时间不足，需为回程留出余量。"
	return ""

static func _site_has_stock(s:Dictionary,place:String,id:String)->bool:
	if not PLACES.has(place): return false
	for item in _site(place,id).get("pool",[]):
		if s.types.has(item): return true
	return false

static func _depart(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="closed_prep": return _out(false,"LIFE_PHASE","关窗整备后才可出发。")
	if not _label(a.get("location")): return _out(false,"LIFE_LOCATION","请选择夜间去处。")
	var id:String=a.location
	var why:=_availability(s,id,a)
	if not why.is_empty(): return _out(false,"LIFE_UNAVAILABLE",why)
	var which:Variant=a.get("bag_uid","")
	if not _label(which,80,true): return _out(false,"LIFE_BAG","背包无效。")
	var w:int=3
	var h:int=2
	if not which.is_empty():
		if not _integer(a.get("bag_w"),1,8) or not _integer(a.get("bag_h"),1,8):
			return _out(false,"LIFE_BAG","找不到已装备小包。")
		w=int(a.bag_w); h=int(a.bag_h)
	var cfg:Dictionary=PLACES[id]
	var profile:=_profile(a)
	var leg:=_time(int(cfg.travel),profile.fatigue_bp)+(1 if which=="canvas" else 0)
	if s.minutes<2*leg+1:return _out(false,"LIFE_TIME","来不及了，换个轻便的袋子吧。")
	s.minutes-=leg
	s.phase="away"
	s.outing={"location":id,"stage":"arrived","backpack_uid":which,"w":w,"h":h,"offers":[],
		"spent":0,"voucher_spent":0,"started_at":int(s.minutes),"travel":leg,
		"risk_bp":profile.risk_bp,"fatigue_bp":profile.fatigue_bp,"salvage_limit":3}
	return _out(true,"LIFE_ARRIVED","到达："+str(cfg.name)+"。已留绕回店铺的时间。",0,{},[],
		[{"type":"arrive","location":id,"minutes":s.minutes}])

static func _search(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="away": return _out(false,"LIFE_PHASE","在夜间地点才能找货。")
	var id:Variant=a.get("site")
	if not _label(id): return _out(false,"LIFE_SITE","请选择一处可查看的位置。")
	var p:Dictionary=s.outing
	var row:=_site(p.location,id)
	if row.is_empty(): return _out(false,"LIFE_SITE","当前地点没有这个位置。")
	if s.daily_visited.has(id): return _out(false,"LIFE_VISITED","本夜已经查过这里。")
	if p.location=="salvage_yard" and int(s.daily_found)>=int(p.get("salvage_limit",2)):
		return _out(false,"LIFE_SALVAGE_LIMIT","已用完当晚 %d 份回收机会。"%int(p.get("salvage_limit",2)))
	if not _site_has_stock(s,p.location,id): return _out(false,"LIFE_STOCK","此处未登记可用物资。")
	var home:int=int(p.get("travel",PLACES[p.location].travel))
	var profile:=_profile(p)
	var search_time:=_time(int(row.time),profile.fatigue_bp)
	if int(s.minutes)-search_time<home: return _out(false,"LIFE_TIME","剩余时间须留给回程。")
	s.minutes-=search_time
	s.daily_visited[id]=p.location
	if p.location=="salvage_yard": s.daily_found+=1
	var failure_bp:=clampi(int((100-int(row.chance))*(10000+int(profile.risk_bp))/100),0,10000)
	var roll:=_roll_bp(s)
	if roll>=10000-failure_bp:
		var snag_bp:=clampi(int(4500*(10000+int(profile.fatigue_bp)+int(profile.risk_bp))/10000),0,9500)
		var hiccup:bool=row.risk=="medium" and _roll_bp(s)<snag_bp
		if hiccup:
			s.strain=mini(4,int(s.strain)+1)
			s.minutes=maxi(home,int(s.minutes)-1)
		return _out(true,"LIFE_EMPTY","位置已记录，未找到可带走的物资。"+("绕行警戒线多花了一点时间。" if hiccup else ""),0,{},[],
			[{"type":"search_empty","site":id,"minutes":s.minutes,"strain":s.strain}])
	var pool:Array=[]
	for def in row.pool:
		if s.types.has(def): pool.append(def)
	var def_id:String=pool[_draw(s,pool.size())]
	var data:Dictionary=s.types[def_id]
	var quality:int=(38+_draw(s,33)) if p.location=="salvage_yard" else (78+_draw(s,17))
	var offer:={"uid":"n%05d.%02d"%[int(s.day),int(s.serial)+1],"def_id":def_id,"site":id,
		"w":int(data.w),"h":int(data.h),"quality":quality,"cost":int(row.credit),"voucher":int(row.voucher),
		"status":"found","x":-1,"y":-1}
	s.serial+=1
	p.offers.append(offer)
	return _out(true,"LIFE_FOUND","找到：%s。先确认是否带走。"%data.name,0,{},[],
		[{"type":"search_found","site":id,"offer_uid":offer.uid}])

static func _lookup(p:Dictionary,uid:String)->Dictionary:
	for row in p.offers:
		if row.uid==uid: return row
	return {}

static func _packed(p:Dictionary)->Array:
	return p.offers.filter(func(x:Dictionary)->bool: return x.status=="packed")

static func _select(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if s.phase!="away": return _out(false,"LIFE_PHASE","尚未到达夜间地点。")
	if not _label(a.get("offer_uid"),30): return _out(false,"LIFE_OFFER","没有这件待取物。")
	var p:Dictionary=s.outing
	var r:=_lookup(p,a.offer_uid)
	if r.is_empty() or r.status=="left": return _out(false,"LIFE_OFFER","没有这件待取物。")
	if verb=="life_leave" or verb=="life_unpack":
		if verb=="life_unpack" and r.status!="packed": return _out(false,"LIFE_OFFER","物资尚未装包。")
		if r.status=="packed":
			p.spent-=int(r.cost)
			p.voucher_spent-=int(r.voucher)
		r.status="left" if verb=="life_leave" else "found"
		r.x=-1; r.y=-1
		return _out(true,"LIFE_LEFT" if verb=="life_leave" else "LIFE_UNPACKED","放回原处了。")
	if r.status=="packed" and not a.has("x"):return _out(false,"LIFE_OFFER","已经装包。")
	var packed:=_packed(p).filter(func(other):return other.uid!=r.uid)
	var pos:=Grid.first_fit(packed,r,int(p.w),int(p.h))
	if a.has("x") or a.has("y"):
		if not _integer(a.get("x"),0,7) or not _integer(a.get("y"),0,7):
			return _out(false,"LIFE_BAG_FULL","落点无效。")
		pos=Vector2i(int(a.x),int(a.y))
		if not Grid.fit(packed,r,pos.x,pos.y,int(p.w),int(p.h)):
			return _out(false,"LIFE_BAG_FULL","所选位置放不下。")
	if pos.x<0: return _out(false,"LIFE_BAG_FULL","背包无合适的空位；可放回原处或少拿一件。")
	r.status="packed"; r.x=pos.x; r.y=pos.y
	p.spent+=int(r.cost); p.voucher_spent+=int(r.voucher)
	return _out(true,"LIFE_PACKED","装好了，回店就能入库。")

static func _return_home(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="away": return _out(false,"LIFE_PHASE","已经在店铺。")
	var p:Dictionary=s.outing
	var home:int=int(p.get("travel",PLACES[p.location].travel))
	if int(s.minutes)<home: return _out(false,"LIFE_TIME","回程时间不够。")
	var packed:=_packed(p)
	var stock:Dictionary={}
	var grants:Array=[]
	for r in packed:
		stock[r.def_id]=int(stock.get(r.def_id,0))+1
		grants.append({"def":r.def_id,"qty":1,"origin":p.location,"source":r.uid,
			"quality":r.quality,"durability":r.quality,"fake":false})
	var credits:int=0
	s.minutes-=home
	p.voucher_spent=0
	s.route_history.push_back({"location":p.location,"count":packed.size(),"credits":credits,
		"vouchers":p.voucher_spent,"time":int(p.started_at)-int(s.minutes)+home})
	if s.route_history.size()>MAX_HISTORY: s.route_history.pop_front()
	s.outing={}
	s.phase="closed_prep"
	return _out(true,"LIFE_HOME","已回店。装好的物资入库，未装的仍留在原处。",credits,stock,grants,
		[{"type":"returned","location":p.location,"count":packed.size(),"vouchers":p.voucher_spent}])

static func _plan(s:Dictionary)->Dictionary:
	var cost:=0
	var effects:Dictionary={"energy":0,"cleaning":0,"coverage":0,"guest_referral":0}
	var picks:Array=[]
	for id in SERVICE_ORDER:
		if not s.services.has(id): continue
		var rules:Dictionary=SERVICES[id]
		cost+=int(rules.fee)
		effects[rules.effect]+=int(rules.units)
		picks.append(id)
	return {"id":"d%05d.sleep"%int(s.day),"day":int(s.day),"service_cost":cost,
		"services":picks,"effects":effects}

static func _service(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="closed_prep": return _out(false,"LIFE_PHASE","仅可在关窗整备时约夜间服务。")
	var id:Variant=a.get("service")
	if not _label(id) or not SERVICES.has(id) or not a.get("enabled") is bool:
		return _out(false,"LIFE_SERVICE","没有这项服务。")
	if bool(a.enabled)==s.services.has(id): return _out(false,"LIFE_UNCHANGED","服务状态未改变。")
	if a.enabled: s.services[id]=true
	else: s.services.erase(id)
	return _out(true,"LIFE_SERVICE_CHANGED","已更新夜间服务；过夜确认时才收费。")

static func _sleep(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="closed_prep":
		return _out(false,"LIFE_PHASE","请先关窗并回店。")
	if int(s.day)>=MAX_DAY:
		return _out(false,"LIFE_DAY_LIMIT","当前存档达到日期上限。")
	var plan:=_plan(s)
	if plan.service_cost>0 and _wallet(a)<int(plan.service_cost):
		return _out(false,"LIFE_NO_CASH","资金不足；请取消不必要的服务。")
	s.phase="ready_dawn"
	s.plan=plan
	var out:=_out(true,"LIFE_NIGHT_BOOKED","夜结计划已确认。",int(plan.service_cost),{},[],
		[{"type":"night_plan","token":plan.id,"fee":plan.service_cost}])
	out.plan=plan.duplicate(true)
	return out

static func _normalized_events(input:Variant)->Array:
	var out:Array=[]
	if not input is Array: return out
	for v in input:
		if out.size()>=32: break
		if _label(v,256): out.append({"message":v})
		elif v is Dictionary:
			var clean:Dictionary={}
			for k in ["type","code","message","location","machine","item","source","def","name"]:
				if _label(v.get(k),256): clean[k]=v[k]
			for k in ["qty","amount","credits","delay"]:
				if _integer(v.get(k),0,MAX_CREDIT): clean[k]=int(v[k])
			if not clean.is_empty(): out.append(clean)
	return out

static func _dawn(s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="ready_dawn" or s.plan.is_empty(): return _out(false,"LIFE_PHASE","没有待报的过夜结算。")
	var p:Dictionary=s.plan
	if a.get("plan_id")!=p.id: return _out(false,"LIFE_PLAN","结束单与当前班次不符。")
	if not _integer(a.get("fees_paid",0),0,MAX_CREDIT) or int(a.get("fees_paid",0))!=int(p.service_cost):
		return _out(false,"LIFE_FEES","服务费用未与夜结确认单对齐。")
	var rent:Variant=a.get("rent",0)
	if not _integer(rent,0,MAX_CREDIT): return _out(false,"LIFE_REPORT","租金回执不有效。")
	var cash:=_wallet(a)
	if cash<0: return _out(false,"LIFE_REPORT","缺少次日现金回执。")
	var ended:Variant=a.get("ended",false)
	var reason:Variant=a.get("reason","")
	if not ended is bool or not _label(reason,180,true) or (ended and reason.is_empty()):
		return _out(false,"LIFE_REPORT","结束原因不有效。")
	var report:={"day":int(s.day),"plan_id":p.id,"fees":int(p.service_cost),"rent":int(rent),
		"cash_after":cash,"services":p.services.duplicate(),"effects":p.effects.duplicate(),
		"routes":s.route_history.duplicate(true),"events":_normalized_events(a.get("events",[])),
		"ended":ended,"reason":reason}
	s.report=report
	s.last_dawn=s.day
	s.day+=1
	s.minutes=EVENING_TIME
	s.strain=maxi(0,int(s.strain)-1)
	if int(s.day)%7==1: s.vouchers=mini(12,int(s.vouchers)+1)
	s.services={}
	s.daily_visited={}
	s.daily_found=0
	s.serial=0
	s.route_history=[]
	s.plan={}
	s.preopen={}
	s.phase="ended" if ended else "prep"
	var result:=_out(true,"LIFE_ENDED" if ended else "LIFE_DAWN",reason if ended else "昨夜账单和来料已汇入晨报。")
	result.report=report.duplicate(true)
	return result

static func _dispatch(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if a.has("day") and (not _integer(a.day,1,MAX_DAY) or int(a.day)!=int(s.day)):
		return _out(false,"LIFE_STALE_DAY","当前班次已改变。")
	match verb:
		"life_open":
			if s.phase!="prep": return _out(false,"LIFE_PHASE","此刻无法开门。")
			var tags:Variant=a.get("display_tags",[])
			if not tags is Array or tags.size()>32: return _out(false,"LIFE_DISPLAY","展区配置无效。")
			for t in tags:
				if not _label(t,48): return _out(false,"LIFE_DISPLAY","展区配置无效。")
			s.phase="open"
			s.preopen={"display_tags":tags.duplicate(),"day":int(s.day)}
			return _out(true,"LIFE_OPEN","开始接待顾客。",0,{},[],[{"type":"open","day":s.day}])
		"life_close":
			if s.phase!="open": return _out(false,"LIFE_PHASE","本班已结束接客。")
			s.phase="closed_prep"
			return _out(true,"LIFE_CLOSED","柜台已关窗。可整理、安排服务、外出或过夜。")
		"life_service": return _service(s,a)
		"life_depart": return _depart(s,a)
		"life_search": return _search(s,a)
		"life_pack","life_leave","life_unpack": return _select(s,verb,a)
		"life_return": return _return_home(s,a)
		"life_sleep": return _sleep(s,a)
		"life_dawn": return _dawn(s,a)
	return _out(false,"LIFE_UNKNOWN","无此夜班操作。")

static func _int_tree(v:Variant)->Variant:
	# JSON decodes whole numbers as floats. Restore canonical integer types before a new commit.
	if v is float and is_finite(v) and floor(v)==v and absf(v)<9007199254740992.0:
		return int(v)
	if v is Dictionary:
		var d:Dictionary={}
		for key in v: d[key]=_int_tree(v[key])
		return d
	if v is Array:
		var a:Array=[]
		for x in v: a.append(_int_tree(x))
		return a
	return v

static func action(section:Dictionary,verb:String,args:Dictionary={})->Dictionary:
	if not validate(section):
		return _out(false,"LIFE_BAD_STATE","夜班档案无效。")
	var candidate:Dictionary=_int_tree(section)
	var result:=_dispatch(candidate,verb,args)
	if not result.ok: return result
	if not validate(candidate):
		return _out(false,"LIFE_INVARIANT","夜班记录校验失败；未作改动。")
	section.assign(candidate)
	return result

static func _fits_offer(s:Dictionary,p:Dictionary,r:Variant)->bool:
	if not r is Dictionary or not _label(r.get("uid"),24) or not _label(r.get("site"),48) or not _label(r.get("def_id"),48):
		return false
	if not s.types.has(r.def_id) or s.daily_visited.get(r.site)!=p.location:
		return false
	var row:=_site(p.location,r.site)
	if row.is_empty() or r.def_id not in row.pool: return false
	if not r.uid.begins_with("n%05d."%int(s.day)) or not r.uid.substr(7).is_valid_int():
		return false
	var serial:int=String(r.uid).substr(7).to_int()
	if serial<1 or serial>int(s.serial) or r.uid!="n%05d.%02d"%[int(s.day),serial]: return false
	var quality_lo:=38 if p.location=="salvage_yard" else 78
	var quality_hi:=70 if p.location=="salvage_yard" else 94
	if not _integer(r.get("quality"),quality_lo,quality_hi) or not _integer(r.get("cost"),int(row.credit),int(row.credit)) or not _integer(r.get("voucher"),int(row.voucher),int(row.voucher)):
		return false
	var width:int=int(s.types[r.def_id].w)
	var height:int=int(s.types[r.def_id].h)
	if not _integer(r.get("w"),width,width) or not _integer(r.get("h"),height,height): return false
	if not r.get("status") in ["found","packed","left"]: return false
	if r.status=="packed":
		return _integer(r.get("x"),0,int(p.w)-width) and _integer(r.get("y"),0,int(p.h)-height)
	return _integer(r.get("x"),-1,-1) and _integer(r.get("y"),-1,-1)

static func _valid_outing(s:Dictionary)->bool:
	var p:Dictionary=s.outing
	if s.phase!="away": return p.is_empty()
	if not PLACES.has(p.get("location")) or p.get("stage")!="arrived" or not _label(p.get("backpack_uid"),80,true):
		return false
	var cfg:Dictionary=PLACES[p.location]
	if int(s.day)<int(cfg.min_day) or not _integer(p.get("w"),1,8) or not _integer(p.get("h"),1,8):
		return false
	if p.backpack_uid.is_empty() and (p.w!=3 or p.h!=2):
		return false
	if not _integer(p.get("spent"),0,MAX_CREDIT) or not _integer(p.get("voucher_spent"),0,int(s.vouchers)):
		return false
	if not _integer(p.get("risk_bp",0),-5000,5000) or not _integer(p.get("fatigue_bp",0),-4000,4000) or not _integer(p.get("salvage_limit",2),1,3): return false
	var leg:=_time(int(cfg.travel),_profile(p).fatigue_bp)+(1 if p.backpack_uid=="canvas" else 0)
	if not _integer(p.get("travel",cfg.travel),leg,leg): return false
	if not _integer(p.get("started_at"),leg,EVENING_TIME-leg) or s.minutes>p.started_at or int(s.minutes)<leg:
		return false
	if not p.get("offers") is Array or p.offers.size()>cfg.sites.size():
		return false
	var seen:Dictionary={}
	var slots:Dictionary={}
	var spent:=0
	var tickets:=0
	for row in p.offers:
		if not _fits_offer(s,p,row) or seen.has(row.uid) or seen.has(row.site): return false
		seen[row.uid]=true
		seen[row.site]=true
		if row.status!="packed": continue
		spent+=int(row.cost); tickets+=int(row.voucher)
		for y in range(int(row.y),int(row.y)+int(row.h)):
			for x in range(int(row.x),int(row.x)+int(row.w)):
				var pos:=Vector2i(x,y)
				if slots.has(pos): return false
				slots[pos]=true
	return spent==int(p.spent) and tickets==int(p.voucher_spent)

static func _valid_route_history(history:Variant)->bool:
	if not history is Array or history.size()>MAX_HISTORY: return false
	for r in history:
		if not r is Dictionary or not PLACES.has(r.get("location")) or not _integer(r.get("count"),0,3) or not _integer(r.get("credits"),0,MAX_CREDIT) or not _integer(r.get("vouchers"),0,3) or not _integer(r.get("time"),2,EVENING_TIME):
			return false
	return true

static func _valid_report(s:Dictionary)->bool:
	var r:Dictionary=s.report
	if r.is_empty(): return s.phase!="ended"
	if not _integer(r.get("day"),int(s.day)-1,int(s.day)-1) or r.get("plan_id")!="d%05d.sleep"%int(r.day):
		return false
	for k in ["rent","fees","cash_after"]:
		if not _integer(r.get(k),0,MAX_CREDIT): return false
	if not r.get("ended") is bool or r.ended!=(s.phase=="ended") or not _label(r.get("reason"),180,true) or (r.ended and r.reason.is_empty()):
		return false
	if not r.get("services") is Array or not r.get("effects") is Dictionary or not _valid_route_history(r.get("routes")):
		return false
	var services:Dictionary={}
	for id in r.services:
		if not SERVICES.has(id) or services.has(id): return false
		services[id]=true
	var planned:=_plan({"services":services,"day":r.day})
	return (planned.effects==_int_tree(r.effects) and planned.service_cost==int(r.fees) and planned.services==r.services
		and r.get("events") is Array and _normalized_events(r.events)==_int_tree(r.events))

static func validate(section:Variant)->bool:
	if not section is Dictionary: return false
	var s:Dictionary=section
	if not _integer(s.get("schema"),SCHEMA,SCHEMA) or not _integer(s.get("day"),1,MAX_DAY) or not s.get("phase") in PHASES:
		return false
	if not _integer(s.get("rng"),1,MODULUS-1) or not _integer(s.get("minutes"),0,EVENING_TIME) or not _integer(s.get("vouchers"),0,12):
		return false
	if not _integer(s.get("strain"),0,4) or not _integer(s.get("last_dawn"),int(s.day)-1,int(s.day)-1):
		return false
	if not _integer(s.get("daily_found"),0,3) or not _integer(s.get("serial"),0,16):
		return false
	for key in ["types","daily_visited","outing","services","plan","report","preopen"]:
		if not s.get(key) is Dictionary: return false
	if s.types.size()>FALLBACK.size() or s.daily_visited.size()>12 or not _valid_route_history(s.get("route_history")):
		return false
	for k in s.types:
		var t:Variant=s.types[k]
		if not FALLBACK.has(k) or not t is Dictionary or not _label(t.get("name")) or not _integer(t.get("w"),1,8) or not _integer(t.get("h"),1,8):
			return false
	var salvage:=0
	for site in s.daily_visited:
		var place:Variant=s.daily_visited[site]
		if not _label(site,48) or not _label(place,48) or _site(place,site).is_empty() or not _site_has_stock(s,place,site):
			return false
		if place=="salvage_yard": salvage+=1
	if salvage!=int(s.daily_found) or int(s.serial)>s.daily_visited.size(): return false
	for id in s.services:
		if not SERVICES.has(id) or not s.services[id] is bool or not s.services[id]:
			return false
	if not _valid_outing(s) or not _valid_report(s): return false
	if s.phase in ["prep","ended"]:
		if s.minutes!=EVENING_TIME or not s.daily_visited.is_empty() or not s.route_history.is_empty() or not s.services.is_empty() or not s.preopen.is_empty():
			return false
	elif not _integer(s.preopen.get("day"),int(s.day),int(s.day)) or not s.preopen.get("display_tags") is Array or s.preopen.display_tags.size()>32:
		return false
	else:
		for t in s.preopen.display_tags:
			if not _label(t,48): return false
	if s.phase=="ready_dawn":
		return _int_tree(s.plan)==_plan(s)
	return s.plan.is_empty()

static func _offer_view(row:Dictionary,types:Dictionary)->Dictionary:
	var r:=row.duplicate()
	r.offer_uid=row.uid
	r.name=types[row.def_id].name
	r.erase("uid")
	r.erase("quality")
	return r

static func view(section:Dictionary,args:Dictionary={})->Dictionary:
	if not validate(section): return {}
	var s:Dictionary=section
	var places:Array=[]
	for id in PLACE_ORDER:
		var cfg:Dictionary=PLACES[id]
		var disabled:=_availability(s,id,args)
		var locations:Array=[]
		var profile:=_profile(s.outing) if s.phase=="away" and s.outing.location==id else _profile(args)
		for row in cfg.sites:
			locations.append({"id":row.id,"name":row.name,"time":_time(int(row.time),profile.fatigue_bp),"risk":row.risk,
				"visited":s.daily_visited.has(row.id),"eligible":_site_has_stock(s,id,row.id),
				"cost":row.credit,"voucher":row.voucher})
		places.append({"id":id,"name":cfg.name,"visual":cfg.visual,"available":disabled.is_empty(),"disabled_reason":disabled,
			"travel_time":_time(int(cfg.travel),profile.fatigue_bp),"potential_risk":cfg.risk,"sites":locations,
			"risk_bp":profile.risk_bp,"fatigue_bp":profile.fatigue_bp})
	var outing:Dictionary={"location":"","stage":"","backpack_uid":"","capacity":0,"used_cells":0,"minutes_left":s.minutes,"found":[],"packed":[]}
	if s.phase=="away":
		var p:Dictionary=s.outing
		var found:Array=[]
		var packed:Array=[]
		var used:=0
		for r in p.offers:
			if r.status=="left": continue
			var public_row:=_offer_view(r,s.types)
			found.append(public_row)
			if r.status=="packed":
				packed.append(public_row.duplicate())
				used+=int(r.w)*int(r.h)
		outing={"location":p.location,"stage":p.stage,"backpack_uid":p.backpack_uid,"capacity":int(p.w)*int(p.h),
			"w":p.w,"h":p.h,"grid":{"w":p.w,"h":p.h},"time_limit":EVENING_TIME,"used_cells":used,"minutes_left":s.minutes,"found":found,"packed":packed,"credits_reserved":p.spent,"vouchers_reserved":p.voucher_spent,
			"return_time":int(p.get("travel",PLACES[p.location].travel)),"salvage_remaining":maxi(0,int(p.get("salvage_limit",2))-int(s.daily_found))}
	var bag_options:Array=[{"uid":"","name":"随身袋","w":3,"h":2}]
	var bags:Variant=args.get("bags",[])
	if bags is Array:
		for bag in bags:
			if bag_options.size()>=12: break
			if not bag is Dictionary or not _label(bag.get("uid"),80) or not _label(bag.get("name")):
				continue
			if not _integer(bag.get("w"),1,8) or not _integer(bag.get("h"),1,8): continue
			bag_options.append({"uid":bag.uid,"name":bag.name,"w":int(bag.w),"h":int(bag.h)})
	var services:Array=[]
	for id in SERVICE_ORDER:
		var r:Dictionary=SERVICES[id]
		services.append({"id":id,"name":r.name,"fee":r.fee,"enabled":s.services.has(id),
			"effect":r.effect,"units":r.units})
	return {"phase":s.phase,"stage":s.phase,"day":s.day,"minutes":s.minutes,"minutes_left":s.minutes,"night_minutes":EVENING_TIME,"strain":s.strain,
		"vouchers":s.vouchers,"location":outing.location,"outing":outing,"locations":places,"pack_options":bag_options,
		"services":services,"service_total":_plan(s).service_cost,"report":s.report.duplicate(true),
		"routes":s.route_history.duplicate(true)}
