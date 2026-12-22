extends RefCounted
## Original district contracts. Model credits, goods and time, not accounts outside the game.
const JOBS=[
	{"id":"air","name":"坡道维修团","def":"wire_spool","qty":2,"rate":13200,"days":3,"min_day":2,"track":"repair"},
	{"id":"canteen","name":"夜灶补给","def":"ration_pack","qty":3,"rate":13800,"days":2,"min_day":1,"track":"daily"},
	{"id":"signal","name":"失联台复播","def":"memory_tape","qty":2,"rate":14000,"days":4,"min_day":3,"track":"archive"},
	{"id":"cistern","name":"横梁供水","def":"bottled_water","qty":3,"rate":13000,"days":2,"min_day":1,"track":"water"},
	{"id":"grower","name":"果架重开","def":"sun_pear","qty":2,"rate":13600,"days":3,"min_day":2,"track":"produce"},
	{"id":"radio","name":"夜波换新","def":"relay_chip","qty":2,"rate":14500,"days":4,"min_day":3,"track":"electronics"},
	{"id":"clean_water","name":"配给站洁水","def":"cleansed_water","qty":2,"rate":11700,"days":4,"min_day":6,"track":"water"},
	{"id":"fresh_fish","name":"供餐冷鲜","def":"lumen_fish","qty":1,"rate":11600,"days":3,"min_day":8,"track":"produce"},
	{"id":"private_cask","name":"合页馆陈酿","def":"glimmer_draught","qty":1,"rate":11800,"days":4,"min_day":9,"track":"daily"},
	{"id":"market_bloom","name":"棚顶花台","def":"braid_bloom","qty":2,"rate":11400,"days":4,"min_day":7,"track":"produce"}
]
const CLEAN_GRADE:=75
const CLEAN_UNIT_PREMIUM_MAX:=22
const CLEAN_UNIT_PREMIUM_PER_GRADE:=2
const CLEAN_CERT_TERMS:="普通核验正品按底价；有冷滤或精整凭据、品质和耐久均分满 %d，每个不同工单最多加 %d C。"
const ROUTES={
	"rim":{"name":"外环检修廊","cost":8,"days":1,"min_day":1,"goods":["wire_spool","relay_chip","cargo_case"]},
	"canopy":{"name":"空置温室平台","cost":14,"days":1,"min_day":2,"goods":["sun_pear","bottled_water","ration_pack"]},
	"echo":{"name":"失声观测台","cost":22,"days":2,"min_day":3,"goods":["memory_tape","dock_pass","relay_chip"]}
}
const TRACKS={"repair":"修造","daily":"供给","archive":"档案","water":"水务","produce":"温室","electronics":"远讯"}
const CYCLES=[
	{"name":"平潮班次","k":"","adj":0},
	{"name":"共灶会临时加餐","k":"daily","adj":1450},
	{"name":"外环管道检修","k":"repair","adj":1850},
	{"name":"地方电台复播周","k":"archive","adj":1800},
	{"name":"水库分流检修","k":"water","adj":1650},
	{"name":"穹顶果架休耕","k":"produce","adj":-1300},
	{"name":"下港电子排查","k":"electronics","adj":1750}
]

static func init() -> Dictionary:
	return {"day":1,"signal":0,"until":1,"contracts":[],"tickets":{},"trust":{},"history":[],"owner":false,
		"routes":[],"route_last":0,"route_serial":0,"charter":"","owner_day":0,"bailed":false,"expansion_paid":false,"renown":0,"lost":0}

static func validate(v:Variant) -> bool:
	if not v is Dictionary: return false
	for k in ["day","signal","until","renown","lost","owner_day","route_last","route_serial"]:
		if not whole(v.get(k)) or v[k]<0: return false
	if v.signal>=CYCLES.size() or v.day<1: return false
	if not v.get("contracts") is Array or not v.get("tickets") is Dictionary or not v.get("trust") is Dictionary or not v.get("history") is Array: return false
	if v.contracts.size()>3 or v.history.size()>24 or not v.get("routes") is Array or v.routes.size()>2: return false
	var route_seen:Dictionary={}
	for trip in v.routes:
		if not trip is Dictionary or not trip.get("id") is String or route_seen.has(trip.id): return false
		if not ROUTES.has(trip.get("route","")) or not whole(trip.get("due")) or not trip.get("loot") is Dictionary or trip.loot.size()>3: return false
		route_seen[trip.id]=true
		for key in trip.loot:
			if not key in ROUTES[trip.route].goods or not whole(trip.loot[key]) or trip.loot[key]<1 or trip.loot[key]>2: return false
	if not v.get("owner") is bool or not v.get("bailed") is bool or not v.get("expansion_paid") is bool or not v.get("charter") is String: return false
	if v.owner:
		if v.owner_day<1 or v.owner_day>v.day or not v.charter in ["独立产权","合作社产权","持契产权"]: return false
	elif v.owner_day!=0 or not v.charter.is_empty() or v.expansion_paid: return false
	var seen:Dictionary={}
	for c in v.contracts:
		if not c is Dictionary or not c.get("id") is String or _job(c.id).is_empty() or seen.has(c.id) or not whole(c.get("due")): return false
		seen[c.id]=true
	for k in v.tickets:
		if _job(k).is_empty() or not whole(v.tickets[k]) or v.tickets[k]<0: return false
	for k in v.trust:
		if not TRACKS.has(k) or not whole(v.trust[k]) or absi(int(v.trust[k]))>10000: return false
	for h in v.history:
		if not h is String: return false
	return true

static func whole(x:Variant) -> bool:
	return x is int or x is float and is_finite(x) and x==floor(x)

static func _job(id:String) -> Dictionary:
	for j in JOBS:
		if j.id==id: return j
	return {}

static func _active(s:Dictionary,id:String) -> Dictionary:
	for c in s.contracts:
		if c.id==id: return c
	return {}

static func _r(ok:bool,code:String,text:String="",cost:int=0,reward:int=0,stock:Dictionary={}) -> Dictionary:
	return {"ok":ok,"code":code,"message":text,"cost":cost,"reward":reward,"stock":stock}

static func _log(s:Dictionary,txt:String) -> void:
	s.history.push_front(txt)
	if s.history.size()>24: s.history.resize(24)

static func action(s:Dictionary,verb:String,a:Dictionary) -> Dictionary:
	var day:=int(a.get("day",s.day))
	var id:=str(a.get("id",""))
	var j:=_job(id)
	var wallet:=int(a.get("wallet",0))
	var stock:Dictionary=a.get("inventory",{})
	var base:Dictionary=a.get("bases",{})
	match verb:
		"market_enroll":
			if j.is_empty() or day<j.min_day: return _r(false,"CHARTER_LOCK","尚未开放这张订单。")
			if not _active(s,id).is_empty(): return _r(false,"CHARTER_HELD","已有这张订单。")
			if int(s.tickets.get(id,0))>day: return _r(false,"CHARTER_COOLDOWN","同一委托方还没发新的单。")
			if s.contracts.size()>=3: return _r(false,"CHARTER_LIMIT","最多挂三张单；先履约或撤单。")
			s.contracts.append({"id":id,"due":day+int(j.days)-1})
			_log(s,"第 %d 天接单：%s"%[day,j.name])
			return _r(true,"CHARTER_ENROLLED","已登记：%s。最晚第 %d 天交付。"%[j.name,day+int(j.days)-1])
		"market_deliver":
			var c:=_active(s,id)
			if j.is_empty() or c.is_empty(): return _r(false,"CHARTER_ABSENT","没有已接单的合同。")
			if day>c.due: return _r(false,"CHARTER_EXPIRED","这张订单已经逾期。")
			if int(stock.get(j.def,0))<j.qty: return _r(false,"CHARTER_STOCK","在库符合需要的货不足；仿件、未鉴定货不算。")
			var offer:=_clearing(j,a)
			if not offer.ok:
				var reason:="普通澄潮液须已鉴定、正品且品质至少 45；认证加价不是交付必需条件。" if j.id=="clean_water" and bool(a.get("strict",false)) else "库存须经鉴定且达标。回收货至少 55 品质；低品可先修复或分销。"
				return _r(false,"CHARTER_QUALITY",reason)
			var amount:=int(offer.amount)
			var uids:Array=offer.uids
			s.contracts.erase(c)
			s.renown+=2 if int(c.due)>day else 1
			s.trust[j.track]=mini(10000,int(s.trust.get(j.track,0))+2)
			s.tickets[id]=day+2
			_log(s,"第 %d 天交付：%s · +%d C"%[day,j.name,amount])
			var receipt:=_r(true,"CHARTER_DELIVERED","交付成功，获得 %d 信用点与委托信誉。"%amount,0,amount,{j.def:-int(j.qty)})
			if not uids.is_empty(): receipt["consumed_uids"]=uids
			return receipt
		"market_cancel":
			var c:=_active(s,id)
			if j.is_empty() or c.is_empty(): return _r(false,"CHARTER_ABSENT","找不到要撤销的订单。")
			s.contracts.erase(c)
			s.trust[j.track]=maxi(-10000,int(s.trust.get(j.track,0))-1)
			s.tickets[id]=day+1
			_log(s,"第 %d 天撤单：%s"%[day,j.name])
			return _r(true,"CHARTER_CANCELLED","已撤单，对方信誉下降。")
		"market_send_route":
			if bool(a.get("strict",false)) and not s.owner: return _r(false,"USE_NIGHTWALK","未买断时须在打烊后亲自外出；有产权后才能开调度线路。")
			if not ROUTES.has(id): return _r(false,"UNKNOWN_ROUTE","找不到这条路线。")
			var r:Dictionary=ROUTES[id]
			if day<int(r.min_day): return _r(false,"ROUTE_LOCKED","要等路线开放。")
			var cooldown:=2 if bool(a.get("strict",false)) else 1
			if int(s.route_last)>0 and day-int(s.route_last)<cooldown: return _r(false,"ROUTE_ROTATION","队伍尚在补充车辆与材料。")
			if s.routes.size()>=2: return _r(false,"ROUTE_TRAYS_FULL","回收柜满了，先取走归来物资。")
			var paid:=int(r.cost)
			if bool(a.get("strict",false)): paid=int({"rim":33,"canopy":40,"echo":62}.get(id,62))
			if wallet<paid: return _r(false,"NO_CASH","现金不够支付运输与工钱。")
			s.route_last=day
			s.route_serial+=1
			var sx:=posmod(int(a.get("seed",1)),999983)
			var ix:=posmod(sx+day*73+int(s.route_serial)*131,3)
			var drops:Dictionary={r.goods[ix]:1}
			if bool(a.get("strict",false)):
				if posmod(sx+day*11+int(s.route_serial),3)==0: drops[r.goods[(ix+1)%3]]=1
			else:
				drops[r.goods[(ix+1)%3]]=1
				if id=="rim" and posmod(sx+day,4)==0: drops[r.goods[ix]]=2
			s.routes.append({"id":"route%04d"%int(s.route_serial),"route":id,"due":day+int(r.days),"loot":drops})
			_log(s,"第 %d 天安排外出：%s"%[day,r.name])
			return _r(true,"ROUTE_SENT","已预订%s，将在第 %d 天返回。"%[r.name,day+int(r.days)],paid)
		"market_recover":
			var job:Dictionary={}
			for row in s.routes:
				if row.id==id: job=row; break
			if job.is_empty() or day<int(job.due): return _r(false,"ROUTE_PENDING","队伍还没回来。")
			var item:=str(a.get("item",""))
			if not job.loot.has(item): return _r(false,"ROUTE_EMPTY","该回收柜没有这件货。")
			job.loot[item]-=1
			if int(job.loot[item])==0: job.loot.erase(item)
			if job.loot.is_empty(): s.routes.erase(job)
			var received:=_r(true,"ROUTE_TAKEN","已从回收柜收取一件货。需要鉴定后才能作为合规货交付。",0,0,{item:1})
			received.grants=[{"def":item,"qty":1,"condition":68,"origin":"district_salvage","fake":false}]
			return received
		"market_buyout":
			if s.owner: return _r(false,"DEED_OWNED","商铺已归你。")
			if int(a.get("arrears",0))>0: return _r(false,"RENT_ARREARS","先结清租金欠款。")
			var route:=str(a.get("route","cash"))
			if not route in ["cash","cooperative"]: return _r(false,"BAD_DEED_ROUTE","没有这条购铺路线。")
			var cooperative:=route=="cooperative"
			if bool(a.get("strict",false)) and cooperative and day<14: return _r(false,"DEED_EARLY","合作社产权审查须覆盖两周账期。")
			var cost:=960 if cooperative else 1750
			if cooperative and s.renown<11: return _r(false,"DEED_TRUST","合作社名额需要至少 11 点履约声望。")
			if wallet<cost: return _r(false,"NO_CASH","资金不足。")
			s.owner=true
			s.owner_day=day
			s.charter="合作社产权" if cooperative else "独立产权"
			_log(s,"第 %d 天购入：%s"%[day,s.charter])
			return _r(true,"DEED_SIGNED","获得%s，往后不再扣原铺租金；经营、订单与剧情仍会继续。"%s.charter,cost)
		"market_branch":
			if not s.owner: return _r(false,"DEED_REQUIRED","先完成买断。")
			if s.expansion_paid: return _r(false,"BRANCH_EXISTS","外环柜台已经开张。")
			if int(a.get("bays",1))>=3: return _r(false,"STOCK_MAX","仓格已满三页，外环扩仓不会再次收费。")
			if s.renown<16: return _r(false,"BRANCH_TRUST","外环扩张需要 16 点履约声望。")
			if wallet<410: return _r(false,"NO_CASH","外环柜台需 410 信用点。")
			s.expansion_paid=true
			s.renown+=2
			_log(s,"第 %d 天开通外环转运柜"%day)
			return _r(true,"BRANCH_OPEN","外环外仓已开张，新增一页仓格。",410)
	return _r(false,"BAD_MARKET_ACTION","未知经营命令。")

static func night(s:Dictionary,day:int,seed:int) -> void:
	s.day=day
	if day>s.until:
		s.signal=1+posmod(day*11+posmod(seed,997)*3, CYCLES.size()-1)
		s.until=day+1
	for c in s.contracts.duplicate():
		if day>c.due:
			var j:=_job(c.id)
			s.contracts.erase(c)
			s.lost+=1
			s.trust[j.track]=maxi(-10000,int(s.trust.get(j.track,0))-2)
			s.tickets[c.id]=day+1
			_log(s,"第 %d 天超时：%s，信誉下降。"%[day,j.name])

static func adjustment(s:Dictionary,category:String) -> int:
	var current:Dictionary=CYCLES[int(s.signal)]
	return int(current.adj) if current.k==category else 0

static func view(s:Dictionary,a:Dictionary={}) -> Dictionary:
	var res:Dictionary=s.duplicate(true)
	res.summary="%s · 买断可走现金或履约合作社路线。当前履约声望 %d。"%[CYCLES[int(s.signal)].name,s.renown]
	res.event=CYCLES[int(s.signal)].duplicate(true)
	res.erase("routes")
	res.buttons=[]
	var names:Dictionary=a.get("names",{})
	# Secondary presentation only: use the already computed offer once.
	# No route contents are shared here; only arrived recover buttons expose SKU.
	var owner_desk:Dictionary={"trips":[],"orders":[]}
	if s.owner:res["owner_desk"]=owner_desk
	var lines:Array=["行情：%s　剩 %d 班次"%( [CYCLES[int(s.signal)].name, maxi(1,int(s.until)-int(s.day)+1)] )]
	for j in JOBS:
		if int(s.day)<j.min_day: continue
		var c:=_active(s,j.id)
		var offered:=_clearing(j,a)
		if j.id=="clean_water" and bool(a.get("strict",false)):
			lines.append(j.name+"："+CLEAN_CERT_TERMS%[CLEAN_GRADE,CLEAN_UNIT_PREMIUM_MAX])
			for lot in offered.get("lots",[]).slice(0,6):
				lines.append("%s · 均分 %d · %s"%[lot.uid,lot.grade,"工单合格" if lot.certified else "普通底价"])
		if c.is_empty():
			if int(s.tickets.get(j.id,0))<=s.day:
				res.buttons.append({"action":"market_enroll","label":"接单："+j.name,"args":{"id":j.id}})
		else:
			if s.owner:
				owner_desk.orders.append({"id":j.id,"title":j.name,"due":int(c.due),"required":int(j.qty),
					"qualified":int(offered.count),"quoted":int(offered.amount) if offered.ok else null})
			var board_price:="本件组合实付 %d C"%int(offered.amount) if offered.ok else "待补合格货"
			lines.append("%s　%s 合格 %d/%d　%s　截止第 %d 天"%[j.name,names.get(j.def,j.def),int(offered.count),j.qty,board_price,c.due])
			res.buttons.append({"action":"market_deliver","label":"交付："+j.name+(" · %d C"%int(offered.amount) if offered.ok else ""),"args":{"id":j.id},"disabled":not offered.ok})
			res.buttons.append({"action":"market_cancel","label":"撤单："+j.name,"args":{"id":j.id}})
	var strict:bool=bool(a.get("strict",false))
	var route_cooldown:=2 if strict else 1
	if (not strict or s.owner) and (s.route_last==0 or int(s.day)-int(s.route_last)>=route_cooldown) and s.routes.size()<2:
		for id in ROUTES:
			var r:Dictionary=ROUTES[id]
			if int(s.day)>=int(r.min_day):
				var paid:=int({"rim":33,"canopy":40,"echo":62}.get(id,62)) if strict else int(r.cost)
				res.buttons.append({"action":"market_send_route","label":("签调度：" if strict else "夜行：")+r.name+" · "+str(paid)+" C","args":{"id":id}})
	for trip in s.routes:
		var in_time:=int(trip.due)<=int(s.day)
		if s.owner:
			owner_desk.trips.append({"id":trip.id,"title":ROUTES[trip.route].name,"due":int(trip.due),"arrived":in_time})
		lines.append("%s：%s"%[ROUTES[trip.route].name,"已返回" if in_time else "第 %d 天返回"%trip.due])
		if in_time:
			for item in trip.loot:
				res.buttons.append({"action":"market_recover","label":"取回："+str(names.get(item,item))+" ×1","args":{"id":trip.id,"item":item}})
	if not s.owner:
		res.buttons.append({"action":"market_buyout","label":"现金买断 1750","args":{"route":"cash"}})
		res.buttons.append({"action":"market_buyout","label":"合作社买断 960 / 11 声望","args":{"route":"cooperative"}})
	else:
		lines.append("产权：%s。已退出原铺租金。"%s.charter)
		if not s.expansion_paid: res.buttons.append({"action":"market_branch","label":"外环转运柜 410 / 16 声望","args":{}})
	lines.append_array(s.history.slice(0,6))
	res.lines=lines
	return res


static func _canonical_positive_id(id:String,prefix:String,width:int) -> int:
	if id.length()!=width+1 or not id.begins_with(prefix):return 0
	var suffix:=id.substr(1)
	if not suffix.is_valid_int():return 0
	var n:=int(suffix)
	if n<1 or suffix!=str(n).pad_zeros(width):return 0
	return n


static func _clean_batch(i:Dictionary) -> String:
	var part:=str(i.get("provenance","")).split("/")
	if part.size()!=5 or part[0]!="industry" or part[1]!="separator" or _canonical_positive_id(part[3],"n",6)==0:return ""
	var raw_def:=str({"cold_filter":"raw_water","clean_refinish":"bottled_water"}.get(part[2],""))
	if raw_def.is_empty():return ""
	var input_ids:Dictionary={}
	var defs:Dictionary={}
	var output_id:=_canonical_positive_id(str(i.get("uid","")),"i",7)
	var tokens:=part[4].split(",")
	if tokens.size()!=2:return ""
	for token in tokens:
		var item:=token.split("=")
		if item.size()!=2:return ""
		var input_id:=_canonical_positive_id(item[0],"i",7)
		if input_id==0 or input_id>=output_id or input_ids.has(input_id) or defs.has(item[1]):return ""
		input_ids[input_id]=true
		defs[item[1]]=true
	return part[3] if defs.has("sealed_casing") and defs.has(raw_def) else ""


static func _clearing(j:Dictionary,a:Dictionary)->Dictionary:
	var base:Dictionary=a.get("bases",{})
	var stock:Dictionary=a.get("inventory",{})
	var nominal:=maxi(1,int((int(base.get(j.def,40))*int(j.qty)*int(j.rate)+5000)/10000))
	var count:=int(stock.get(j.def,0))
	if not bool(a.get("strict",false)):
		return {"ok":count>=int(j.qty),"count":count,"amount":nominal,"uids":[]}
	var candidates:Array=[]
	var unique:Dictionary={}
	var certified:bool=j.id=="clean_water"
	var lots:Array=[]
	var receipts:Dictionary=a.get("water_batch_receipts",{})
	for i in a.get("items",[]):
		if i.get("def","")!=j.def or not i.get("scanned",false) or i.get("fake",true):continue
		var salvage:bool=str(i.get("provenance","")) in ["salvage_yard","district_salvage"]
		if int(i.get("quality",0))<(55 if salvage else 45):continue
		candidates.append(i)
	candidates.sort_custom(func(x:Dictionary,y:Dictionary)->bool: return str(x.uid)<str(y.uid))
	var distinct:Array=[]
	for i in candidates:
		var uid:=str(i.get("uid",""))
		if uid.is_empty() or unique.has(uid):continue
		unique[uid]=true
		if certified:
			var grade:int=(int(i.quality)+int(i.durability))/2
			var batch:=_clean_batch(i) if receipts.has(uid) and receipts[uid]==i.provenance else ""
			lots.append({"uid":uid,"grade":grade,"certified":not batch.is_empty() and grade>=CLEAN_GRADE,"batch":batch})
		distinct.append(i)
	candidates=distinct
	if candidates.size()<int(j.qty): return {"ok":false,"count":candidates.size(),"amount":nominal,"uids":[],"lots":lots}
	var scores:=0
	var ids:Array=[]
	for i in candidates.slice(0,int(j.qty)):
		var salvage:bool=str(i.get("provenance","")) in ["salvage_yard","district_salvage"]
		scores+=5000+int(i.quality)*35+int(i.durability)*15 if salvage else 10000
		ids.append(str(i.uid))
	var owner_price:=maxi(1,int((nominal*int(scores/int(j.qty))+5000)/10000))
	if certified:
		var paid_batches:Dictionary={}
		for lot in lots.slice(0,int(j.qty)):
			if lot.certified and not paid_batches.has(lot.batch):
				paid_batches[lot.batch]=true
				owner_price+=clampi((int(lot.grade)-CLEAN_GRADE)*CLEAN_UNIT_PREMIUM_PER_GRADE,0,CLEAN_UNIT_PREMIUM_MAX)
	return {"ok":true,"count":candidates.size(),"amount":owner_price,"uids":ids,"lots":lots}
