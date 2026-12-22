extends RefCounted
## Independent fictional industry. Core remains sole owner of cash, physical inventory and revisions.
## Queue reserves actual item UIDs; night touches only industry state; a receipt transfers output once.

const FILE="res://data/industries.json"
const CULTIVATE="cultivator"
const TANK="aquarium"
const CASK="cask"
const WATER="separator"
const STALLS=["","idle","grid","power","wear","filter","filter_tray","tank_water","tank_feed","ready"]
const MESSAGES={
	"IND_BAD_ACTION":"未识别的工坊操作。","IND_ARGUMENT":"工坊操作参数无效。","IND_STATION":"找不到该工位。","IND_LICENSE":"需要白印授权，或专精已持有效许可。",
	"IND_INSTALLED":"设备已部署。","IND_ALREADY":"工位已经部署。","IND_LOCKED":"先部署所需工位。","NO_CASH":"信用点不足，工坊操作未生效。",
	"IND_SUPPLY_LIMIT":"此处今日补给额度已用完。","IND_POWER_CAP":"本次购买超过电量仓容量或今日额度。","IND_POWERED":"能量钱款已入账，电量已入共享电仓。",
	"IND_SUPPLY":"补给已进入仓格；按需核验。","IND_INPUT":"没有足够的已核验真品，或选中的原料不符合配方。","IND_RECIPE":"该工位不支持这个工单。",
	"IND_QUEUE_FULL":"工位队列和出料架已满。","IND_QUEUED":"原料已按件锁定，夜间视电量和机况推进。","IND_NO_JOB":"找不到该工单。",
	"IND_RESERVED":"工序已经启动，原料不能退回。","IND_CANCELLED":"未开工原料按原 UID 退回，工本已结不退款。","IND_UNREADY":"还没有完工。",
	"IND_COLLECTED":"已领取实际产物。依据批次履历可辨来源。","IND_SPACE":"仓格装不下，领取不了。","IND_SERVICED":"工位维护完成。",
	"IND_UNNEEDED":"设备当前不需这项维护。","IND_MODULE":"模块与这个工位不匹配。","IND_MOUNTED":"模块已经生效，影响以后过夜。",
	"IND_FILTER":"已有有效滤纹盒；请先完成批次。","IND_FILTERED":"滤纹盒已安装，只有有效工序会消耗它。",
	"IND_NO_RESIDUE":"未积存可领取的退相件。","IND_RESIDUE":"回收物已进入仓格。","IND_PRIORITY":"夜班调度顺序已调整。",
	"IND_SAMPLE":"已登记原料状态和工序风险，不改变货品。","IND_SAMPLED":"该物件已有可复查的样本记录。","IND_PERMITED":"白印授权已生效。",
	"IND_TANK_CARE":"槽况补给已计入对应批次。","IND_TANK_FULL":"该批次储量充足，未耗用物件。","IND_TANK_PHASE":"该动作只用于尚未完成的水产批次。",
	"IND_AGING":"切换熟藏。经过后续夜班才会变化。","IND_AGING_END":"该批已经达到可熟藏上限。","IND_TO_CARE":"已把库存实物转成鼠舍补给。"
}
static var _data:Dictionary={}

static func _rules() -> Dictionary:
	if _data.is_empty():
		var parsed:Variant=JSON.parse_string(FileAccess.get_file_as_string(FILE))
		if not parsed is Dictionary or int(parsed.get("version",0))!=1:
			push_error("Industry content is missing or invalid")
			return {}
		_data=_normalize(parsed)
		_data.rig_map={}
		_data.recipe_map={}
		_data.names={}
		_data.cells={}
		for row in _data.rigs: _data.rig_map[row.id]=row
		for row in _data.recipes: _data.recipe_map[row.id]=row
		for file in ["res://data/items.json","res://data/industry_items.json"]:
			var rows:Variant=JSON.parse_string(FileAccess.get_file_as_string(file))
			if rows is Array:
				for d in rows:
					_data.names[d.id]=d.name
					_data.cells[d.id]=int(d.w)*int(d.h)
	return _data

static func init(day:int=1,starter:Array=[],modifiers:Dictionary={}) -> Dictionary:
	var r:=_rules()
	if r.is_empty(): return {}
	var s:Dictionary={"version":1,"day":maxi(1,day),"serial":0,"power":int(r.limits.default_power),"permits":[],
		"filter":int(r.limits.default_filter),"spent_filters":0,"rigs":{},"effects":_effects(modifiers),"samples":{},"sample_order":[],
		"spent":0,"drawn":0,"units_out":0,"units_committed":0,"sent_to_care":0,
		"daily":{"power":0,"supply":0},"last":{"day":maxi(1,day)-1,"power_used":0,"external_used":0,"stored_used":0,"finished":[],"held":[],"aged":[],"activity":[]},"history":[]}
	for d in r.rigs:
		s.rigs[d.id]={"installed":bool(d.get("installed",false)) or d.id in starter,"wear":100,"priority":int(d.priority),"module":"","jobs":[],"pause":"idle"}
	for permit in ["seal"]:
		if permit in starter or (r.rig_map.sigil_press.id in starter and permit=="seal"): s.permits.append(permit)
	return s

static func _effects(raw:Dictionary) -> Dictionary:
	var rules:Dictionary={"industry_cost_bp":[7500,14500],"supplier_bp":[6000,17000],"energy_bp":[6000,17000]}
	var out:Dictionary={}
	for key in rules:
		var x:Variant=raw.get(key,10000)
		out[key]=clampi(int(x),int(rules[key][0]),int(rules[key][1])) if _int(x,0,25000) else 10000
	return out

static func _scaled(amount:int,s:Dictionary,key:String) -> int:
	var tuning:Dictionary=s.get("effects",{})
	return maxi(1,(amount*int(tuning.get(key,10000))+5000)/10000)

static func _int(v:Variant,lo:int,hi:int) -> bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=lo and v<=hi

static func _reply(code:String,ok:bool,cost:int=0,stock:Dictionary={},ids:Array=[],grants:Array=[],returns:Array=[],extras:Dictionary={}) -> Dictionary:
	return {"ok":ok,"code":code,"message":MESSAGES.get(code,code),"cost":cost,"reward":0,"stock":stock,
		"consumed_uids":ids,"grants":grants,"restore_items":returns,"events":[]}.merged(extras,true)

static func _deny(code:String) -> Dictionary:
	return _reply(code,false)

static func _accept(s:Dictionary,code:String,cost:int=0,stock:Dictionary={},ids:Array=[],grants:Array=[],returns:Array=[],info:Dictionary={}) -> Dictionary:
	s.spent=int(s.spent)+cost
	var receipt:Dictionary={"day":int(s.day),"code":code,"cost":cost}.merged(info,true)
	s.history.append(receipt)
	if s.history.size()>int(_rules().limits.receipt_limit):s.history.pop_front()
	return _reply(code,true,cost,stock,ids,grants,returns,{"events":[receipt.duplicate(true)]})

static func _cells(items:Dictionary,r:Dictionary) -> int:
	var total:=0
	for key in items: total+=int(r.cells.get(key,10000))*int(items[key])
	return total

static func _fits(items:Dictionary,args:Dictionary,r:Dictionary) -> bool:
	var capacity:Variant=args.get("capacity",0)
	return _int(capacity,0,1000) and _cells(items,r)<=int(capacity)

static func _job(s:Dictionary,rid:String,uid:String) -> Dictionary:
	if not s.rigs.has(rid): return {}
	for j in s.rigs[rid].jobs:
		if j.id==uid: return j
	return {}

static func _eligible_item(i:Variant) -> bool:
	return i is Dictionary and i.get("uid") is String and i.get("def") is String and _int(i.get("quality"),0,100) 		and _int(i.get("durability"),0,100) and i.get("scanned",false)==true and i.get("fake",true)==false

static func _choose(args:Dictionary,needed:Dictionary) -> Array:
	var inventory:Variant=args.get("items",[])
	var ids:Variant=args.get("input_uids",[])
	if not inventory is Array or not ids is Array: return []
	var matching:Array=[]
	var selected:Dictionary={}
	var unique:Dictionary={}
	for x in ids:
		if not x is String or unique.has(x):return []
		unique[x]=true
	for i in inventory:
		if not _eligible_item(i) or not needed.has(i.def) or (not unique.is_empty() and not unique.has(i.uid)): continue
		if selected.has(i.uid): return []
		selected[i.uid]=true
		matching.append(i)
	matching.sort_custom(func(a:Dictionary,b:Dictionary)->bool: return str(a.uid)<str(b.uid))
	var out:Array=[]
	var left:Dictionary=needed.duplicate()
	for i in matching:
		if int(left[i.def])<1:continue
		left[i.def]=int(left[i.def])-1
		out.append(i.duplicate(true))
	for key in left:
		if int(left[key])!=0:return []
	if not ids.is_empty() and out.size()!=ids.size():return []
	return out

static func _uids(items:Array) -> Array:
	return items.map(func(a:Dictionary)->String: return str(a.uid))

static func _debits(items:Dictionary) -> Dictionary:
	var out:Dictionary={}
	for k in items: out[k]=-int(items[k])
	return out

static func _kind_quality(items:Array,def:String) -> int:
	for i in items:
		if i.def==def:return (int(i.quality)+int(i.durability))/2
	return 0

static func _grant(def:String,n:int,q:int,provenance:String,source:String) -> Dictionary:
	return {"def":def,"qty":n,"origin":"industry","source":source,"condition":q,"quality":q,"durability":clampi(q+2,45,100),"fake":false,"provenance":provenance}

static func _receipt(s:Dictionary,job:Dictionary) -> String:
	var parts:Array=[]
	for x in job.inputs:parts.append("%s=%s" % [x.uid,x.def])
	for id in job.support:parts.append(str(id))
	return "industry/%s/%s/%s/%s" % [job.rig,job.recipe,job.id,",".join(parts)]

static func _new_job(s:Dictionary,rid:String,rec:Dictionary,items:Array) -> Dictionary:
	s.serial=int(s.serial)+1
	var sum_health:int=0
	for i in items:sum_health+=int(i.quality)+int(i.durability)
	var quality:int=clampi(sum_health/maxi(1,2*items.size())+int(rec.get("grade_bonus",0)),45,98)
	var tank:Dictionary={}
	var hydro:Dictionary={}
	if rec.has("tank"):
		var w:=_kind_quality(items,"cleansed_water")
		var f:=_kind_quality(items,"nutrient_feed")
		tank={"water":int(rec.tank.water)+int(w>=84),"feed":int(rec.tank.feed)+int(f>=79),"clarity":w,"stress":0,"cohort":1}
	if rid==CULTIVATE:
		hydro={"reserve":int(rec.days)+int(_kind_quality(items,"cleansed_water")>=84),"vigor":quality}
	return {"id":"n%06d"%int(s.serial),"rig":rid,"recipe":rec.id,"queued_day":int(s.day),"done":0,"blocked_nights":0,
		"started":false,"ready":false,"quality":quality,"age":0,"aging":false,"inputs":items,"support":[],
		"tank":tank,"hydro":hydro,"outputs":{}}

static func action(section:Dictionary,verb:String,args:Dictionary={}) -> Dictionary:
	var s:=section
	var r:=_rules()
	if s.is_empty() or r.is_empty(): return _deny("IND_ARGUMENT")
	var w:Variant=args.get("wallet",0)
	if not _int(w,0,int(r.limits.spend_limit)):return _deny("IND_ARGUMENT")
	var wallet:int=int(w)
	var raw_rid:Variant=args.get("rig","")
	var raw_id:Variant=args.get("job","")
	if not raw_rid is String or not raw_id is String:return _deny("IND_ARGUMENT")
	var rid:String=raw_rid
	var id:String=raw_id
	var rig:Dictionary=s.rigs.get(rid,{})
	var spec:Dictionary=r.rig_map.get(rid,{})
	var j:=_job(s,rid,id)
	match verb:
		"ind_power":
			var amount:Variant=args.get("amount",int(r.limits.power_qty))
			if not _int(amount,1,int(r.limits.power_daily)):return _deny("IND_ARGUMENT")
			if int(s.power)+int(amount)>int(r.limits.power_max) or int(s.daily.power)+int(amount)>int(r.limits.power_daily):return _deny("IND_POWER_CAP")
			var cost:int=_scaled(int(amount)*int(r.limits.power_cost),s,"energy_bp")
			if wallet<cost:return _deny("NO_CASH")
			s.power=int(s.power)+int(amount)
			s.daily.power=int(s.daily.power)+int(amount)
			return _accept(s,"IND_POWERED",cost,{},[],[],[],{"amount":int(amount)})
		"ind_permit":
			if "seal" in s.permits:return _deny("IND_ALREADY")
			if int(s.day)<int(r.limits.permit_min_day):return _deny("IND_LICENSE")
			var cost:int=int(r.limits.permit_cost)
			if wallet<cost:return _deny("NO_CASH")
			s.permits.append("seal")
			return _accept(s,"IND_PERMITED",cost)
		"ind_supply":
			var good:Variant=args.get("item")
			if not good is String or not r.supplier.has(good):return _deny("IND_ARGUMENT")
			if int(s.daily.supply)>=int(r.limits.supply_limit):return _deny("IND_SUPPLY_LIMIT")
			var cfg:Dictionary=r.supplier[good]
			if int(s.day)<int(cfg.get("min_day",1)) or (good=="sealed_reagent" and not "seal" in s.permits):return _deny("IND_LICENSE")
			var cost:int=_scaled(int(cfg.price),s,"supplier_bp")
			if wallet<cost:return _deny("NO_CASH")
			var stock:Dictionary={good:1}
			if not _fits(stock,args,r):return _deny("IND_SPACE")
			s.daily.supply=int(s.daily.supply)+1
			var q:int=clampi(int(cfg.condition)+posmod(int(s.day)*11+int(s.daily.supply)*17,11)-5,45,97)
			var ref:String="s%d.%d" % [int(s.day),int(s.daily.supply)]
			return _accept(s,"IND_SUPPLY",cost,stock,[],[_grant(good,1,q,"industry_supply/"+ref,ref)],[],{"item":good})
		"ind_sample":
			var sample_id:Variant=args.get("uid","")
			if not sample_id is String:return _deny("IND_ARGUMENT")
			if s.samples.has(sample_id):return _deny("IND_SAMPLED")
			for i in args.get("items",[]):
				if not _eligible_item(i) or i.uid!=sample_id:continue
				var fee:int=int(r.limits.service_fee)
				if wallet<fee:return _deny("NO_CASH")
				var n:int=(int(i.quality)+int(i.durability))/2
				s.samples[sample_id]={"def":i.def,"grade":"高稳" if n>=84 else "中稳" if n>=68 else "低稳","condition":n,"day":s.day}
				s.sample_order.append(sample_id)
				if s.sample_order.size()>12:s.samples.erase(s.sample_order.pop_front())
				return _accept(s,"IND_SAMPLE",fee,{},[],[],[],{"item":i.def,"grade":s.samples[sample_id].grade})
			return _deny("IND_INPUT")
		"ind_transfer_care":
			var good:Variant=args.get("item")
			if not good is String or not r.care.has(good):return _deny("IND_ARGUMENT")
			var chosen:=_choose(args,{good:1})
			if chosen.is_empty():return _deny("IND_INPUT")
			var move:Dictionary=r.care[good].duplicate(true)
			if _kind_quality(chosen,good)<68:
				move.feed=maxi(0,int(move.feed)-1)
				move.water=maxi(0,int(move.water)-1)
			s.sent_to_care=int(s.sent_to_care)+1
			var reply:=_accept(s,"IND_TO_CARE",0,{good:-1},_uids(chosen),[],[],{"item":good})
			reply.care_delta=move
			return reply
		"ind_collect_filter":
			if int(s.spent_filters)<=0:return _deny("IND_NO_RESIDUE")
			var delta:Dictionary={"spent_filter":1}
			if not _fits(delta,args,r):return _deny("IND_SPACE")
			s.spent_filters=int(s.spent_filters)-1
			var ref:String="filter%d" % int(s.day)
			return _accept(s,"IND_RESIDUE",0,delta,[],[_grant("spent_filter",1,62,"industry_residue/"+ref,ref)])
	if rig.is_empty() or spec.is_empty():return _deny("IND_STATION")
	if verb=="ind_build":
		if rig.installed:return _deny("IND_ALREADY")
		if spec.has("permit") and not spec.permit in s.permits:return _deny("IND_LICENSE")
		var cost:int=_scaled(int(spec.price),s,"industry_cost_bp")
		if wallet<cost:return _deny("NO_CASH")
		rig.installed=true
		return _accept(s,"IND_INSTALLED",cost,{},[],[],[],{"rig":rid})
	if not rig.installed:return _deny("IND_LOCKED")
	match verb:
		"ind_service":
			if int(rig.wear)>=100:return _deny("IND_UNNEEDED")
			var cost:int=_scaled(int(spec.service),s,"industry_cost_bp")
			if wallet<cost:return _deny("NO_CASH")
			rig.wear=100
			return _accept(s,"IND_SERVICED",cost,{},[],[],[],{"rig":rid})
		"ind_dispatch":
			var weight:Variant=args.get("priority")
			if not _int(weight,0,999) or int(weight)==int(rig.priority):return _deny("IND_ARGUMENT")
			rig.priority=int(weight)
			return _accept(s,"IND_PRIORITY",0,{},[],[],[],{"rig":rid})
		"ind_filter":
			if rid!=WATER:return _deny("IND_STATION")
			if int(s.filter)>1:return _deny("IND_FILTER")
			if int(s.filter)>0 and int(s.spent_filters)>=16:return _deny("IND_FILTER")
			var chosen:=_choose(args,{"filter_mesh":1})
			if chosen.is_empty():return _deny("IND_INPUT")
			if int(s.filter)>0:s.spent_filters=int(s.spent_filters)+1
			s.filter=clampi(_kind_quality(chosen,"filter_mesh")/13,3,int(r.limits.max_filter))
			return _accept(s,"IND_FILTERED",0,{"filter_mesh":-1},_uids(chosen),[],[],{"rig":rid})
		"ind_mount":
			var part:Variant=args.get("module")
			if not part is String or not r.modules.has(part) or rig.module==part:return _deny("IND_MODULE")
			var spec_module:Dictionary=r.modules[part]
			var cost:int=_scaled(int(spec_module.cost),s,"industry_cost_bp")
			if wallet<cost:return _deny("NO_CASH")
			var item_id:String=spec_module.item
			var chosen:=_choose(args,{item_id:1})
			if chosen.is_empty():return _deny("IND_INPUT")
			rig.module=part
			return _accept(s,"IND_MOUNTED",cost,{item_id:-1},_uids(chosen),[],[],{"rig":rid,"module":part})
		"ind_queue":
			var recipe:Variant=args.get("recipe")
			if not recipe is String or not r.recipe_map.has(recipe):return _deny("IND_RECIPE")
			var rec:Dictionary=r.recipe_map[recipe]
			if rec.unit!=rid:return _deny("IND_RECIPE")
			if spec.has("permit") and not spec.permit in s.permits:return _deny("IND_LICENSE")
			if rig.jobs.size()>=int(spec.capacity) or int(s.serial)>=int(r.limits.max_id):return _deny("IND_QUEUE_FULL")
			var cost:int=_scaled(int(rec.cost),s,"industry_cost_bp")
			if wallet<cost:return _deny("NO_CASH")
			var materials:=_choose(args,rec.inputs)
			if materials.is_empty():return _deny("IND_INPUT")
			var created:=_new_job(s,rid,rec,materials)
			rig.jobs.append(created)
			s.units_committed=int(s.units_committed)+materials.size()
			return _accept(s,"IND_QUEUED",cost,_debits(rec.inputs),_uids(materials),[],[],{"rig":rid,"job":created.id})
		"ind_cancel","ind_collect","ind_tank_water","ind_tank_feed","ind_age":
			if j.is_empty():return _deny("IND_NO_JOB")
			var rec:Dictionary=r.recipe_map[j.recipe]
			if verb=="ind_cancel":
				if j.started:return _deny("IND_RESERVED")
				if not _fits(rec.inputs,args,r):return _deny("IND_SPACE")
				rig.jobs.erase(j)
				s.units_committed=int(s.units_committed)-j.inputs.size()
				return _accept(s,"IND_CANCELLED",0,rec.inputs.duplicate(true),[],[],j.inputs.duplicate(true),{"rig":rid,"job":j.id})
			if verb=="ind_collect":
				if not j.ready:return _deny("IND_UNREADY")
				if not _fits(j.outputs,args,r):return _deny("IND_SPACE")
				var grants:Array=[]
				for k in j.outputs:
					grants.append(_grant(k,int(j.outputs[k]),int(j.quality),_receipt(s,j),j.id))
					s.units_out=int(s.units_out)+int(j.outputs[k])
				rig.jobs.erase(j)
				return _accept(s,"IND_COLLECTED",0,j.outputs.duplicate(true),[],grants,[],{"rig":rid,"job":j.id})
			if verb=="ind_age":
				if rid!=CASK or not j.ready or int(j.age)>=int(r.limits.age_limit):return _deny("IND_AGING_END")
				j.aging=not j.aging
				return _accept(s,"IND_AGING",0,{},[],[],[],{"rig":rid,"job":j.id,"aging":j.aging})
			if rid!=TANK or j.ready or not j.started:return _deny("IND_TANK_PHASE")
			var slot:String="water" if verb=="ind_tank_water" else "feed"
			if int(j.tank[slot])>=4 or j.support.size()>=8:return _deny("IND_TANK_FULL")
			var good:String="cleansed_water" if slot=="water" else "nutrient_feed"
			var extra:=_choose(args,{good:1})
			if extra.is_empty():return _deny("IND_INPUT")
			var q:=_kind_quality(extra,good)
			j.tank[slot]=mini(5,int(j.tank[slot])+2+int(q>=84))
			if slot=="water":j.tank.clarity=(int(j.tank.clarity)+q+1)/2
			j.tank.stress=maxi(0,int(j.tank.stress)-maxi(1,q/24))
			j.support.append(str(extra[0].uid)+"="+good)
			s.units_committed=int(s.units_committed)+1
			return _accept(s,"IND_TANK_CARE",0,{good:-1},_uids(extra),[],[],{"rig":rid,"job":j.id,"supply":slot})
	return _deny("IND_BAD_ACTION")

static func _need(spec:Dictionary,rig:Dictionary,r:Dictionary) -> int:
	var mod_:Dictionary=r.modules.get(rig.module,{})
	return maxi(1,int(spec.power)+int(mod_.get("energy_offset",0)))

static func _sorted_rigs(s:Dictionary) -> Array:
	var ids:Array=s.rigs.keys()
	ids.sort_custom(func(a:String,b:String)->bool:
		var x:int=int(s.rigs[a].priority)
		var y:int=int(s.rigs[b].priority)
		return a<b if x==y else x<y)
	return ids

static func _stall(s:Dictionary,job:Dictionary,spec:Dictionary,need:int,rec:Dictionary,allow_grid:bool,service_units:int) -> String:
	if not allow_grid:return "grid"
	if int(s.rigs[job.rig].wear)<int(spec.wear):return "wear"
	var filters:int=int(rec.get("filter",0))
	if filters>0:
		if int(s.filter)<filters:return "filter"
		if int(s.filter)==filters and int(s.spent_filters)>=16:return "filter_tray"
	if job.rig==TANK:
		if int(job.tank.water)<1:return "tank_water"
		if int(job.tank.feed)<1:return "tank_feed"
	if int(s.power)+service_units<need:return "power"
	return ""

static func _on_block(job:Dictionary,reason:String) -> void:
	if not job.started:return
	job.blocked_nights=mini(99,int(job.blocked_nights)+1)
	if job.rig==TANK:
		job.tank.stress=mini(80,int(job.tank.stress)+(8 if reason in ["tank_water","tank_feed"] else 3))
		if reason in ["power","grid"]: job.tank.clarity=maxi(0,int(job.tank.clarity)-2)
	if job.rig==CULTIVATE:job.hydro.vigor=maxi(40,int(job.hydro.vigor)-2)

static func _complete(job:Dictionary,rec:Dictionary,rig:Dictionary,r:Dictionary) -> void:
	var mod_:Dictionary=r.modules.get(rig.module,{})
	var quality:int=int(job.quality)+int(mod_.get("grade_offset",0))
	job.outputs=rec.outputs.duplicate(true)
	if job.rig==TANK:
		quality=(quality+int(job.tank.clarity))/2-int(job.tank.stress)/4
		if rec.id=="tide_seed" and (int(job.tank.stress)>=12 or int(job.tank.clarity)<68):
			job.outputs.tidal_egg=1
		job.tank.cohort=int(job.outputs.get("tidal_egg",1))
	if job.rig==CULTIVATE:
		quality=(quality+int(job.hydro.vigor))/2
		if int(job.hydro.vigor)<65 and int(job.outputs.get("nutrient_feed",0))>1: job.outputs.nutrient_feed=1
	job.quality=clampi(quality-mini(8,int(job.blocked_nights)),42,100)
	job.ready=true

static func night(s:Dictionary,closed_day:int=-1,external_energy:Variant=true) -> void:
	if s.is_empty():return
	var r:=_rules()
	var today:int=int(s.day)
	var grid:bool=bool(external_energy) if external_energy is bool else true
	var service_units:int=int(external_energy) if _int(external_energy,0,100) else 0
	if closed_day>=1 and closed_day!=today:return
	var log_:Dictionary={"day":today,"power_used":0,"external_used":0,"stored_used":0,"finished":[],"held":[],"aged":[],"activity":[]}
	for rid in _sorted_rigs(s):
		var spec:Dictionary=r.rig_map[rid]
		var rig:Dictionary=s.rigs[rid]
		if not rig.installed: continue
		var active:Dictionary={}
		rig.pause="idle"
		for j in rig.jobs:
			if j.ready:
				rig.pause="ready"
				if rid==CASK and j.aging and int(j.age)<int(r.limits.age_limit):
					j.age=int(j.age)+1
					j.quality=mini(100,int(j.quality)+int(r.limits.age_bonus))
					if int(j.age)>=int(r.limits.age_limit):j.aging=false
					log_.aged.append({"job":j.id,"age":int(j.age)})
			elif active.is_empty(): active=j
		if active.is_empty():continue
		var rec:Dictionary=r.recipe_map[active.recipe]
		var need:int=_need(spec,rig,r)
		var stop:=_stall(s,active,spec,need,rec,grid,service_units)
		if not stop.is_empty():
			rig.pause=stop
			_on_block(active,stop)
			log_.held.append({"rig":rid,"job":active.id,"reason":stop})
			continue
		rig.pause=""
		var from_grid:int=mini(service_units,need)
		var from_bank:int=need-from_grid
		service_units-=from_grid
		s.power=int(s.power)-from_bank
		log_.external_used=int(log_.external_used)+from_grid
		log_.stored_used=int(log_.stored_used)+from_bank
		s.drawn=int(s.drawn)+need
		log_.power_used=int(log_.power_used)+need
		log_.activity.append({"rig":rid,"job":active.id,"power":need})
		rig.wear=int(rig.wear)-int(spec.wear)
		var filters:int=int(rec.get("filter",0))
		if filters>0:
			s.filter=int(s.filter)-filters
			if int(s.filter)==0:s.spent_filters=int(s.spent_filters)+1
		if rid==TANK:
			active.tank.water=int(active.tank.water)-1
			active.tank.feed=int(active.tank.feed)-1
			active.tank.clarity=maxi(0,int(active.tank.clarity)-2)
			active.tank.stress=maxi(0,int(active.tank.stress)-3)
		if rid==CULTIVATE:
			active.hydro.reserve=maxi(0,int(active.hydro.reserve)-1)
			active.hydro.vigor=mini(100,int(active.hydro.vigor)+1)
		active.started=true
		active.done=int(active.done)+1
		if int(active.done)>=int(rec.days):
			_complete(active,rec,rig,r)
			log_.finished.append({"rig":rid,"job":active.id,"quality":int(active.quality)})
			rig.pause="ready"
	s.last=log_
	s.day=today+1
	s.daily={"power":0,"supply":0}

static func _button(action_id:String,label:String,args:Dictionary={},disabled:bool=false) -> Dictionary:
	return {"action":action_id,"label":label,"args":args,"disabled":disabled}

static func _names(items:Dictionary,r:Dictionary) -> String:
	var rows:Array=[]
	for k in items:rows.append("%s×%d"%[r.names.get(k,k),int(items[k])])
	return "、".join(rows)

static func view(section:Dictionary,args:Dictionary={}) -> Dictionary:
	if section.is_empty():return {}
	var r:=_rules()
	var s:=section.duplicate(true)
	var view_:Dictionary={"version":s.version,"day":s.day,"power":s.power,"power_max":int(r.limits.power_max),"grid_enabled":bool(args.get("grid_enabled",false)),"drawn":s.drawn,"spent":s.spent,"daily":s.daily,
		"permits":s.permits,"samples":s.samples,"units_out":s.units_out,"units_committed":s.units_committed,
		"sent_to_care":s.sent_to_care,"history":s.history,"last":s.last,"filter":s.filter,"spent_filters":s.spent_filters,
		"stations":[],"summary":"产业总线 · 电量 %d/%d · 过夜用电 %d · 成品累计 %d"%[s.power,r.limits.power_max,s.last.power_used,s.units_out]}
	view_.last_report=[]
	if int(s.last.day)>0:
		view_.last_report.append({"type":"industry","message":"工坊第 %d 夜：用电 %d（服务 %d / 储备 %d），完工 %d 批。"%[s.last.day,s.last.power_used,s.last.get("external_used",0),s.last.get("stored_used",s.last.power_used),s.last.finished.size()]})
		for hit in s.last.held:
			view_.last_report.append({"type":"industry","message":"%s · %s：%s。"%[r.rig_map[hit.rig].name,hit.job,_pause(hit.reason)]})
	var plate:Array=["实际投入均须扫描且为真品。留仓可卖，锁入工艺后不能同时卖。","精制澄潮液可用于温室、巡潮槽、暮桥熟藏，或投送鼠舍。",
		"夜班电仓剩余 %d，净化滤纹剩 %d。缺能、缺供给或故障只暂停，不重复扣料。"%[s.power,s.filter]]
	var actions:Array=[]
	var supplied:Dictionary={}
	var has_stock_data:bool=args.has("items")
	for i in args.get("items",[]):
		if _eligible_item(i):supplied[i.def]=int(supplied.get(i.def,0))+1
	actions.append(_button("ind_power","预购电量 ×%d · %d C"%[int(r.limits.power_qty),_scaled(int(r.limits.power_qty)*int(r.limits.power_cost),s,"energy_bp")],{"amount":int(r.limits.power_qty)},int(s.power)+int(r.limits.power_qty)>int(r.limits.power_max) or int(s.daily.power)+int(r.limits.power_qty)>int(r.limits.power_daily)))
	if not "seal" in s.permits: actions.append(_button("ind_permit","申请白印授权 · %d C"%int(r.limits.permit_cost),{},int(s.day)<int(r.limits.permit_min_day)))
	for k in r.supplier:
		var d:Dictionary=r.supplier[k]
		if k=="sealed_reagent" and not "seal" in s.permits:continue
		actions.append(_button("ind_supply","购买 %s · %d C"%[r.names[k],_scaled(int(d.price),s,"supplier_bp")],{"item":k},int(s.daily.supply)>=int(r.limits.supply_limit)))
		if k=="raw_water" and args.get("wf1_allowed",false):
			actions.append(_button("ind_supply","购买 回潮液 · 浮穗来样 · %d C"%_scaled(int(d.price),s,"supplier_bp"),{"item":k,"wf1_order":"float_sprig"},int(s.daily.supply)>=int(r.limits.supply_limit)))
	for k in r.care:
		actions.append(_button("ind_transfer_care","转入鼠舍 · "+str(r.names[k]),{"item":k},has_stock_data and int(supplied.get(k,0))<1))
	if int(s.spent_filters)>0:actions.append(_button("ind_collect_filter","领取退相滤芯 ×1"))
	for rid in _sorted_rigs(s):
		var rig:Dictionary=s.rigs[rid]
		var spec:Dictionary=r.rig_map[rid]
		var rows:Array=[]
		var controls:Array=[]
		var module:Dictionary=r.modules.get(rig.module,{})
		var row:String="%s · %s · 机况 %d · 需电 %d · 优先 %d"%[spec.name,"可用" if rig.installed else "未建",rig.wear,_need(spec,rig,r),rig.priority]
		if not module.is_empty():row+=" · "+str(module.name)
		if not rig.pause in ["","idle"]: row+=" · "+_pause(str(rig.pause))
		plate.append(row)
		if not rig.installed:
			controls.append(_button("ind_build","建设 %s · %d C"%[spec.name,_scaled(int(spec.price),s,"industry_cost_bp")],{"rig":rid},spec.has("permit") and not spec.get("permit") in s.permits))
		else:
			if rid==WATER:controls.append(_button("ind_filter","更换滤纹盒",{"rig":rid},int(s.filter)>1))
			controls.append(_button("ind_service","维护 %s · %d C"%[spec.name,_scaled(int(spec.service),s,"industry_cost_bp")],{"rig":rid},int(rig.wear)>=100))
			controls.append(_button("ind_dispatch","调度置顶 · "+str(spec.name),{"rig":rid,"priority":0},int(rig.priority)==0))
			if int(rig.priority)!=int(spec.priority):controls.append(_button("ind_dispatch","恢复默认调度 · "+str(spec.name),{"rig":rid,"priority":int(spec.priority)}))
			for part in r.modules:
				var d:Dictionary=r.modules[part]
				controls.append(_button("ind_mount","安装 %s · %s · %d C"%[d.name,spec.name,_scaled(int(d.cost),s,"industry_cost_bp")],{"rig":rid,"module":part},rig.module==part))
			for rec in r.recipes:
				if rec.unit!=rid:continue
				var fit:bool=true
				if has_stock_data:
					for k in rec.inputs:
						if int(supplied.get(k,0))<int(rec.inputs[k]):fit=false
				controls.append(_button("ind_queue","排产 %s · %d C"%[rec.name,_scaled(int(rec.cost),s,"industry_cost_bp")],{"rig":rid,"recipe":rec.id},rig.jobs.size()>=int(spec.capacity) or not fit))
				plate.append("配方 %s：%s → %s · %d 夜" % [rec.name,_names(rec.inputs,r),_names(rec.outputs,r),int(rec.days)])
		for job in rig.jobs:
			var rec:Dictionary=r.recipe_map[job.recipe]
			var hints:Array=rec.get("stages",[])
			var phase:String="待取" if job.ready else "排班" if not job.started else str(hints[mini(int(job.done),hints.size()-1)]) if not hints.is_empty() else "加工"
			var line:String="%s · %s · %s %d/%d · 品级 %d" % [job.id,rec.name,phase,job.done,rec.days,job.quality]
			if report_job_in(s.last.held,job.id):line+=" · 昨夜受阻"
			if not job.tank.is_empty():
				line+=" · 水 %d / 配给 %d / 清度 %d / 压力 %d" % [job.tank.water,job.tank.feed,job.tank.clarity,job.tank.stress]
			if not job.hydro.is_empty():line+=" · 活力 %d / 储水 %d"%[job.hydro.vigor,job.hydro.reserve]
			if job.ready and rid==CASK:line+=" · 熟藏 %d"%int(job.age)
			plate.append(line)
			rows.append({"id":job.id,"name":rec.name,"phase":phase,"quality":job.quality,"done":job.done,"days":rec.days,"ready":job.ready,"age":job.age,"started":job.started,"aging":job.aging,"paused":report_job_in(s.last.held,job.id),"tank":job.tank,"hydro":job.hydro})
			var a:Dictionary={"rig":rid,"job":job.id}
			if job.ready:controls.append(_button("ind_collect","领取 %s · %s"%[rec.name,_names(job.outputs,r)],a))
			if not job.started:controls.append(_button("ind_cancel","退回未开工原料 · "+job.id,a))
			if rid==TANK and job.started and not job.ready:
				controls.append(_button("ind_tank_water","补入已核验澄潮液 · "+job.id,a,int(job.tank.water)>=4))
				controls.append(_button("ind_tank_feed","补入已核验星糠饼 · "+job.id,a,int(job.tank.feed)>=4))
			if rid==CASK and job.ready and int(job.age)<int(r.limits.age_limit):
				controls.append(_button("ind_age",("停止熟藏" if job.aging else "续入熟藏")+" · "+job.id,a))
		actions.append_array(controls)
		view_.stations.append({"id":rid,"name":spec.name,"installed":rig.installed,"wear":rig.wear,"kind":spec.kind,"jobs":rows,"need_power":_need(spec,rig,r),"pause":rig.pause,"pause_label":_pause(rig.pause),"priority":rig.priority,"module":rig.module,"module_label":module.get("name",""),"lines":controls.size(),"controls":controls})
	for uid in s.sample_order:
		var sample:Dictionary=s.samples[uid]
		plate.append("样本 %s · %s · %s (%d)"%[uid,r.names.get(sample.def,sample.def),sample.grade,sample.condition])
	view_.lines=plate
	view_.buttons=actions
	return view_

static func report_job_in(rows:Array,id:String) -> bool:
	for row in rows:
		if row.job==id:return true
	return false

static func _pause(key:String) -> String:
	return {"grid":"夜班供电未开启","power":"电仓电量不足","wear":"机况不足","filter":"滤纹需更换","filter_tray":"退相架已满","tank_water":"槽水不足","tank_feed":"槽料不足","ready":"有产物待领"}.get(key,key)

static func _valid_uid(uid:Variant) -> bool:
	if not uid is String or not uid.begins_with("i") or not uid.substr(1).is_valid_int():return false
	var n:int=int(uid.substr(1))
	return n>=1 and n<=9999999 and uid=="i%07d"%n

static func _valid_job(j:Variant,r:Dictionary,s:Dictionary,rid:String,seen:Dictionary,reserved:Dictionary) -> bool:
	if not j is Dictionary or j.get("rig")!=rid or not j.get("recipe") in r.recipe_map:return false
	var rec:Dictionary=r.recipe_map[j.recipe]
	if rec.unit!=rid or not j.get("id") is String or not j.id.begins_with("n") or seen.has(j.id):return false
	var serial:int=int(j.id.substr(1))
	if serial<1 or serial>int(s.serial) or j.id!="n%06d"%serial:return false
	seen[j.id]=true
	for k in ["ready","started","aging"]:
		if not j.get(k) is bool:return false
	if not _int(j.get("done"),0,int(rec.days)) or j.ready!=(int(j.done)>=int(rec.days)) or j.started!=(int(j.done)>0):return false
	if not _int(j.get("queued_day"),1,int(s.day)) or not _int(j.get("blocked_nights"),0,99) or not _int(j.get("quality"),40,100) or not _int(j.get("age"),0,int(r.limits.age_limit)):return false
	if (j.aging or int(j.age)>0) and (not j.ready or rid!=CASK):return false
	if not j.get("inputs") is Array or not j.get("support") is Array or j.support.size()>8:return false
	var expected:Dictionary=rec.inputs.duplicate(true)
	for i in j.inputs:
		if not _eligible_item(i) or not _valid_uid(i.uid) or reserved.has(i.uid) or not expected.has(i.def) or int(expected[i.def])<1:return false
		reserved[i.uid]=true
		expected[i.def]=int(expected[i.def])-1
	for k in expected:
		if int(expected[k])!=0:return false
	if not j.get("outputs") is Dictionary or not j.get("tank") is Dictionary or not j.get("hydro") is Dictionary:return false
	if rid==TANK:
		for k in ["water","feed","cohort"]:
			if not _int(j.tank.get(k),0,5):return false
		if not _int(j.tank.get("clarity"),0,100) or not _int(j.tank.get("stress"),0,80):return false
		for entry in j.support:
			if not entry is String:return false
			var parts:=str(entry).split("=")
			if parts.size()!=2 or not _valid_uid(parts[0]) or reserved.has(parts[0]) or not parts[1] in ["cleansed_water","nutrient_feed"]:return false
			reserved[parts[0]]=true
	elif not j.tank.is_empty() or not j.support.is_empty():return false
	if rid==CULTIVATE:
		if not _int(j.hydro.get("reserve"),0,10) or not _int(j.hydro.get("vigor"),0,100):return false
	elif not j.hydro.is_empty():return false
	if j.ready:
		if j.outputs.size()!=rec.outputs.size():return false
		for k in rec.outputs:
			if not _int(j.outputs.get(k),1,int(rec.outputs[k])):return false
	elif not j.outputs.is_empty():return false
	return true

static func validate(s:Dictionary) -> bool:
	var r:=_rules()
	if r.is_empty() or not _int(s.get("version"),1,1) or not _int(s.get("day"),1,1000000):return false
	if not _int(s.get("serial"),0,int(r.limits.max_id)) or not _int(s.get("power"),0,int(r.limits.power_max)) or not _int(s.get("filter"),0,int(r.limits.max_filter)) or not _int(s.get("spent_filters"),0,16):return false
	for k in ["spent","drawn","units_out","units_committed","sent_to_care"]:
		if not _int(s.get(k),0,int(r.limits.spend_limit)):return false
	if s.has("effects") and (not s.effects is Dictionary or _effects(s.effects)!=_normalize(s.effects)):return false
	if not s.get("daily") is Dictionary or not _int(s.daily.get("power"),0,int(r.limits.power_daily)) or not _int(s.daily.get("supply"),0,int(r.limits.supply_limit)):return false
	if not s.get("permits") in [[],["seal"]]:return false
	if not s.get("rigs") is Dictionary or s.rigs.size()!=r.rig_map.size():return false
	var seen:Dictionary={}
	var holding:Dictionary={}
	for rid in r.rig_map:
		var rig:Variant=s.rigs.get(rid)
		if not rig is Dictionary or not rig.get("installed") is bool or not rig.get("jobs") is Array:return false
		if not _int(rig.get("priority"),0,999) or not _int(rig.get("wear"),0,100) or not rig.get("pause") in STALLS:return false
		if rig.get("module","")!="" and not rig.module in r.modules:return false
		if not rig.installed and (not rig.jobs.is_empty() or rig.get("module","")!=""):return false
		if rig.installed and r.rig_map[rid].has("permit") and not r.rig_map[rid].permit in s.permits:return false
		if rig.jobs.size()>int(r.rig_map[rid].capacity):return false
		for j in rig.jobs:
			if not _valid_job(j,r,s,rid,seen,holding):return false
	if not s.get("samples") is Dictionary or not s.get("sample_order") is Array or s.sample_order.size()>12 or s.samples.size()!=s.sample_order.size():return false
	var sample_seen:Dictionary={}
	for id in s.sample_order:
		if not _valid_uid(id) or not s.samples.has(id) or sample_seen.has(id):return false
		sample_seen[id]=true
		var sample:Variant=s.samples[id]
		if not sample is Dictionary or not sample.get("def") in r.names or not sample.get("grade") in ["低稳","中稳","高稳"] or not _int(sample.get("condition"),0,100) or not _int(sample.get("day"),1,int(s.day)):return false
	if not s.get("history") is Array or s.history.size()>int(r.limits.receipt_limit) or not s.get("last") is Dictionary:return false
	for row in s.history:
		if not row is Dictionary or not row.get("code") in MESSAGES or not _int(row.get("day"),1,int(s.day)) or not _int(row.get("cost"),0,int(r.limits.spend_limit)):return false
	var last:Dictionary=s.last
	if not _int(last.get("day"),int(s.day)-1,int(s.day)-1) or not _int(last.get("power_used"),0,100+int(r.limits.power_max)):return false
	var ext:Variant=last.get("external_used",0)
	var bank:Variant=last.get("stored_used",last.power_used)
	if not _int(ext,0,100) or not _int(bank,0,int(r.limits.power_max)) or int(ext)+int(bank)!=int(last.power_used):return false
	for k in ["finished","held","aged","activity"]:
		if not last.get(k) is Array or last[k].size()>12:return false
		for row in last[k]:
			if not row is Dictionary or not row.get("job") is String:return false
			if k!="aged" and not row.get("rig") in r.rig_map:return false
	return true

static func _normalize(value:Variant) -> Variant:
	if value is Dictionary:
		var out:Dictionary={}
		for k in value:out[k]=_normalize(value[k])
		return out
	if value is Array:return value.map(func(x:Variant)->Variant:return _normalize(x))
	if value is float and is_finite(value) and value==floor(value):return int(value)
	return value

static func restore(raw:Dictionary) -> Dictionary:
	return _normalize(raw) if validate(raw) else {}

static func reserved_uids(section:Dictionary) -> Array:
	var refs:Array=[]
	for rig in section.get("rigs",{}).values():
		for job in rig.jobs:
			refs.append_array(_uids(job.inputs))
			for raw in job.support:refs.append(str(raw).get_slice("=",0))
	return refs
