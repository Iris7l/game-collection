extends RefCounted
## Owned substate only: Core owns money, items, placement, phase, saves and transaction commit.

const SCHEMA := 1
const MAX_MACHINES := 24
const MAX_RECIPES := 128
const MAX_PART := 64
const MAX_COUNTER := 9999999
const MAX_COST := 100000
const CRATE_SLOTS := 3
const KEY_CAP := 3
const DAILY_BOX := 1
const DAILY_KEY := 2
const DAILY_SUPPLY := 3
const MODULUS := 2147483647
const ARCHIVABLE := {
	"memory_tape":"tape","restored_reel":"tape","dock_pass":"card",
	"harbor_stamp":"card","last_ticket":"card"
}
const KEY_NAMES := {"dock":"泊务封签","relay":"继电封签"}
const SHOP := {
	"bottled_water":53,"wire_spool":79,"relay_chip":98,"sun_pear":59,
	"ration_pack":47,"cargo_case":110
}
const CRATES := {
	"dock": {"label":"回潮补给箱","key":"dock","cost":96,"resale":64,"cells":7,
		"base":{"wire_spool":1},"pool":["bottled_water","ration_pack","dock_pass"]},
	"relay":{"label":"退役继电箱","key":"relay","cost":142,"resale":96,"cells":7,
		"base":{"relay_chip":1},"pool":["memory_tape","wire_spool","relay_chip"]}
}
const KEY_COST := {"dock":21,"relay":29}
const MESSAGES := {
	"OPS_MACHINE":"未找到工坊机位。","OPS_RECIPE":"该机位不支持所选配方。","OPS_NOT_INSTALLED":"请先安装设备。",
	"OPS_QUEUE_FULL":"机位已满，先领取或取消一项作业。","OPS_OUTPUT_FULL":"设备的成品托盘没有可预留的位置。",
	"OPS_NO_CASH":"信用点不足，未扣款。","OPS_NO_INPUT":"库存原料不足。","OPS_BAD_ITEMS":"库存已变动，未执行。",
	"OPS_QUEUED":"已锁料，夜间加工。未开工前可取消，退原料不退费用。","OPS_RUNNING":"机器已开工，不能取消。",
	"OPS_NOT_READY":"加工尚未完工。","OPS_NO_SPACE":"仓格空间不足，原料或成品仍保留原处。",
	"OPS_CANCELLED":"已取消，原料原样退回。","OPS_COLLECTED":"成品已转入仓格。","OPS_JOB":"这项作业已不存在。",
	"OPS_INSTALLED":"设备可用。","OPS_CRATE_SOURCED":"密封物资箱已放入货箱架。","OPS_NO_CRATE":"未找到这个货箱。",
	"OPS_ALREADY_OPEN":"该箱已经开封。","OPS_WRONG_KEY":"封签不匹配，未消耗。","OPS_NO_KEY":"缺少与货箱匹配的封签。",
	"OPS_REVEALED":"封签已消耗；货品打开放在箱内，可按需取出。","OPS_LOCKED":"先用匹配封签开箱。",
	"OPS_INVALID_STACK":"物品或数量不在该箱中。","OPS_CRATE_TAKEN":"箱内货品已转入仓格。",
	"OPS_CRATE_SOLD":"未开封物资箱已退回。","OPS_OPENED_CRATE":"已开封的货箱不能按密封价回收。",
	"OPS_SUPPLY_LIMIT":"今日的进货额度用完，次日刷新。","OPS_CRATE_SHELF":"货箱架已满。",
	"OPS_KEY_RING":"该类封签已达携带上限。","OPS_KEY_SOURCED":"封签已存入钥匙夹。",
	"OPS_SUPPLIED":"供应品已转入仓格。","OPS_NOT_ARCHIVABLE":"这不是可收藏的磁带或票卡。",
	"OPS_ALREADY_ARCHIVED":"同类型藏品已有记录。","OPS_NO_ITEM":"需要选中自有商品。",
	"OPS_ARCHIVE_SCAN":"先鉴定再登记真品。","OPS_ARCHIVE_REPLICA":"可保存赝品，但不能登记为真品。",
	"OPS_ARCHIVED":"已登记原始藏品，实物仍留在仓格。","OPS_BAD_STATE":"这笔订单有误，请重新核对。"
}

static func _integer(v: Variant, low: int, high: int) -> bool:
	if v is int: return v >= low and v <= high
	return v is float and is_finite(v) and v >= low and v <= high and floor(v) == v

static func _number(v: Variant, low: int, high: int, fallback: int) -> int:
	return int(v) if _integer(v,low,high) else fallback

static func _stable(v: Variant) -> bool:
	if not v is String or v.is_empty() or v.length() > 40: return false
	for c in v:
		if not c in "abcdefghijklmnopqrstuvwxyz0123456789_": return false
	return true

static func _uid(v: Variant) -> bool:
	return v is String and not v.is_empty() and v.length() <= 80

static func _keys(dict: Dictionary) -> Array:
	var ids := dict.keys()
	ids.sort()
	return ids

static func _keyed(input: Variant) -> Dictionary:
	var result: Dictionary = {}
	if input is Array:
		for row in input:
			if row is Dictionary and _stable(row.get("id")) and not result.has(row.id): result[row.id] = row
	elif input is Dictionary:
		for id in input:
			if _stable(id) and input[id] is Dictionary: result[id] = input[id]
	return result

static func _value_name(row: Dictionary, id: String) -> String:
	var name: Variant = row.get("name",id)
	return name if name is String and not name.is_empty() and name.length() <= 80 else id

static func init(catalog: Dictionary = {}, seed: int = 1, day: int = 1) -> Dictionary:
	var types: Dictionary = {}
	var machines: Dictionary = {}
	var recipes: Dictionary = {}
	var products := _keyed(catalog.get("items",[]))
	for id in _keys(products):
		var row: Dictionary = products[id]
		if _integer(row.get("w"),1,16) and _integer(row.get("h"),1,16):
			types[id] = {"name":_value_name(row,id),"cells":int(row.w)*int(row.h)}
	var machine_rows := _keyed(catalog.get("machines",[]))
	for id in _keys(machine_rows):
		if machines.size() == MAX_MACHINES: break
		var row: Dictionary = machine_rows[id]
		if not _integer(row.get("price"),0,MAX_COST) or not _integer(row.get("max_jobs"),1,8): continue
		var jobs := int(row.max_jobs)
		machines[id] = {
			"name":_value_name(row,id),"price":int(row.price),"installed":false,
			"max_jobs":jobs,"output_cells":_number(row.get("output_cells"),1,MAX_PART,jobs*4),
			"energy":_number(row.get("energy"),0,96,0),
			"jobs":[]
		}
	var recipe_rows := _keyed(catalog.get("recipes",[]))
	for id in _keys(recipe_rows):
		if recipes.size() == MAX_RECIPES: break
		var r: Dictionary = recipe_rows[id]
		if not (r.get("machine") is String and machines.has(r.machine)
				and r.get("output") is String and types.has(r.output)
				and _integer(r.get("qty"),1,MAX_PART) and _integer(r.get("cost"),0,MAX_COST)
				and _integer(r.get("days"),1,30) and r.get("inputs") is Dictionary): continue
		if not _known_counts(r.inputs,types,false): continue
		if int(r.qty)*int(types[r.output].cells) > int(machines[r.machine].output_cells): continue
		var inputs: Dictionary = {}
		for def in r.inputs: inputs[def] = int(r.inputs[def])
		recipes[id] = {"name":_value_name(r,id),"machine":r.machine,"input":inputs,
			"output":r.output,"qty":int(r.qty),"cost":int(r.cost),"days":int(r.days)}
	var starter: Variant = catalog.get("ops_starter",["still"])
	if starter is Array:
		for id in starter:
			if id is String and machines.has(id): machines[id].installed = true
	var starting_day := clampi(day,1,MAX_COUNTER)
	var patch: Variant=catalog.get("ops_price",{})
	var prices: Dictionary=patch if patch is Dictionary else {}
	return {
		"schema":SCHEMA,"day":starting_day,"last_night":starting_day-1,
		"rng":posmod(seed,MODULUS-1)+1,"next_job":1,"next_crate":1,
		"types":types,"machines":machines,"recipes":recipes,"crates":{},
		"keys":{"dock":0,"relay":0},"seen_keys":{},"album":{},
		"daily":{"crate":0,"key":0,"supply":0},"events":[],"power_used":0,
		"prices":{"supplier_bp":_number(prices.get("supplier_bp"),6000,17000,10000),
			"industry_cost_bp":_number(prices.get("industry_cost_bp"),7500,14500,10000),
			"energy_bp":_number(prices.get("energy_bp"),6000,17000,10000)}
	}

static func _known_counts(row: Variant, types: Dictionary, empty: bool) -> bool:
	if not row is Dictionary or (row.is_empty() and not empty): return false
	var size := 0
	for def in row:
		if not def is String or not types.has(def) or not _integer(row[def],1,MAX_PART): return false
		size += int(row[def])
	return size <= MAX_PART

static func _receipt_fits(s: Dictionary, stock: Dictionary, args: Dictionary) -> bool:
	var cap: Variant = args.get("capacity",0)
	if not _integer(cap,0,MAX_COUNTER): return false
	var required := 0
	for id in stock:
		if stock[id] > 0: required += int(s.types[id].cells)*int(stock[id])
	return required <= int(cap)

static func _can_pay(cost: int, args: Dictionary) -> bool:
	return _integer(args.get("cash",0),cost,MAX_COUNTER*MAX_COST)

static func _rate(s: Dictionary, kind: String) -> int:
	return int(s.get("prices",{}).get(kind,10000))

static func _scaled(base: int, bp: int) -> int:
	return int((base*bp+5000)/10000)

static func _price(s: Dictionary, base: int, kind: String) -> int:
	return clampi(_scaled(base,_rate(s,kind)),1 if base>0 else 0,MAX_COST)

static func _crate_price(s: Dictionary, row: Dictionary) -> int:
	return maxi(int(row.resale)+1,_price(s,int(row.cost),"supplier_bp"))

static func _stock(args: Dictionary) -> Dictionary:
	var inv: Variant = args.get("inventory",{})
	return inv if inv is Dictionary else {}

static func _items(args: Dictionary) -> Variant:
	return args.get("items")

static func _have(args: Dictionary, required: Dictionary) -> bool:
	var count := _stock(args)
	for id in required:
		if not _integer(count.get(id),int(required[id]),MAX_COUNTER): return false
	return true

static func _choose(args: Dictionary, required: Dictionary) -> Dictionary:
	var result := {"ok":true,"units":[]}
	var rows: Variant = _items(args)
	if rows == null: return result  # counts-only adapter, no item-preserving cancellation
	if not rows is Array: return {"ok":false,"units":[]}
	var by_uid: Dictionary = {}
	for item in rows:
		if not item is Dictionary or not _uid(item.get("uid")) or not _stable(item.get("def")) or by_uid.has(item.uid):
			return {"ok":false,"units":[]}
		by_uid[item.uid] = item
	var ids := by_uid.keys()
	ids.sort()
	for def in _keys(required):
		var remains: int = required[def]
		for id in ids:
			if by_uid[id].def == def and remains > 0:
				var unit: Dictionary = by_uid[id]
				result.units.append(unit.duplicate(true))
				remains -= 1
		if remains != 0: return {"ok":false,"units":[]}
	return result

static func _result(ok: bool, code: String, cost: int = 0, reward: int = 0, stock: Dictionary = {},
		events: Array = [], consumed_uids: Array = [], restore_items: Array = [], grants: Array = []) -> Dictionary:
	return {
		"ok":ok,"code":code,"message":MESSAGES.get(code,code),"cost":cost,"reward":reward,"stock":stock.duplicate(true),
		"events":events.duplicate(true),"consumed_uids":consumed_uids.duplicate(),
		"restore_items":restore_items.duplicate(true),"grants":grants.duplicate(true)
	}

static func _find_job(jobs: Array, id: Variant) -> int:
	if not id is String: return -1
	for i in jobs.size():
		if jobs[i].id == id: return i
	return -1

static func _cells(s: Dictionary, stock: Dictionary) -> int:
	var cells := 0
	for id in stock: cells += int(s.types[id].cells)*int(stock[id])
	return cells

static func _lcg(s: Dictionary, m: int) -> int:
	s.rng = (int(s.rng)*48271) % MODULUS
	return int(s.rng) % m

static func _crate_offers(s: Dictionary, kind: String) -> bool:
	if not CRATES.has(kind): return false
	var entry: Dictionary = CRATES[kind]
	if not _known_counts(entry.base,s.types,false): return false
	for id in entry.pool:
		if not s.types.has(id): return false
		var variant: Dictionary = entry.base.duplicate()
		variant[id] = int(variant.get(id,0))+1
		if _cells(s,variant) > int(entry.cells): return false
	return true

static func _grant(def: String, qty: int, origin: String, source: String, condition: int = 76, fake: bool = false) -> Array:
	return [{"def":def,"qty":qty,"origin":origin,"source":source,
			"provenance":origin+":"+source,"quality":condition,"durability":condition,"fake":fake}]

static func _queue(s: Dictionary, args: Dictionary) -> Dictionary:
	var id: Variant = args.get("machine")
	var recipe: Variant = args.get("recipe")
	if not id is String or not s.machines.has(id): return _result(false,"OPS_MACHINE")
	if not recipe is String or not s.recipes.has(recipe) or s.recipes[recipe].machine != id: return _result(false,"OPS_RECIPE")
	var machine: Dictionary = s.machines[id]
	var r: Dictionary = s.recipes[recipe]
	if not machine.installed: return _result(false,"OPS_NOT_INSTALLED")
	if machine.jobs.size() >= machine.max_jobs: return _result(false,"OPS_QUEUE_FULL")
	var space := int(machine.output_cells)
	for prior in machine.jobs:
		space -= int(s.types[prior.output].cells)*int(prior.qty)
	if space < int(s.types[r.output].cells)*int(r.qty): return _result(false,"OPS_OUTPUT_FULL")
	var cost:=_price(s,int(r.cost),"industry_cost_bp")
	if not _can_pay(cost,args): return _result(false,"OPS_NO_CASH")
	if not _have(args,r.input): return _result(false,"OPS_NO_INPUT")
	var reserved := _choose(args,r.input)
	if not reserved.ok: return _result(false,"OPS_BAD_ITEMS")
	if s.next_job >= MAX_COUNTER: return _result(false,"OPS_ID_LIMIT")
	var job_id := "j%07d" % s.next_job
	s.next_job += 1
	var stock: Dictionary = {}
	var ids: Array = []
	var quality := 84
	var fake := false
	for def in r.input: stock[def] = -int(r.input[def])
	for item in reserved.units:
		ids.append(item.uid)
		quality = mini(quality,mini(_number(item.get("quality"),0,100,75),_number(item.get("durability"),0,100,75)))
		fake = fake or item.get("fake",false) == true
	machine.jobs.append({
		"id":job_id,"recipe":recipe,"input":r.input.duplicate(true),"units":reserved.units,
		"output":r.output,"qty":r.qty,"quality":quality,"fake":fake,
		"days_left":r.days,"started":false,"queued_day":s.day,"blocked":false
	})
	return _result(true,"OPS_QUEUED",cost,0,stock,[{"type":"queued","job":job_id,"machine":id}],ids)

static func _job_action(s: Dictionary, command: String, args: Dictionary) -> Dictionary:
	var id: Variant = args.get("machine")
	if not id is String or not s.machines.has(id): return _result(false,"OPS_MACHINE")
	var machine: Dictionary = s.machines[id]
	var index := _find_job(machine.jobs,args.get("job"))
	if index < 0: return _result(false,"OPS_JOB")
	var j: Dictionary = machine.jobs[index]
	if command == "ops_cancel":
		if j.started: return _result(false,"OPS_RUNNING")
		if not _receipt_fits(s,j.input,args): return _result(false,"OPS_NO_SPACE")
		machine.jobs.remove_at(index)
		return _result(true,"OPS_CANCELLED",0,0,j.input,[{"type":"cancelled","job":j.id}],[],j.units)
	if j.days_left != 0: return _result(false,"OPS_NOT_READY")
	var out: Dictionary = {}
	out[j.output] = j.qty
	if not _receipt_fits(s,out,args): return _result(false,"OPS_NO_SPACE")
	machine.jobs.remove_at(index)
	return _result(true,"OPS_COLLECTED",0,0,out,[{"type":"collected","job":j.id}],[],[],
		_grant(j.output,j.qty,"workshop",j.id,j.quality,j.fake))

static func _archive(s: Dictionary, args: Dictionary) -> Dictionary:
	var id: Variant = args.get("item")
	var uid: Variant = args.get("uid")
	if not id is String or not ARCHIVABLE.has(id) or not s.types.has(id): return _result(false,"OPS_NOT_ARCHIVABLE")
	if s.album.has(id): return _result(false,"OPS_ALREADY_ARCHIVED")
	if not _have(args,{id:1}): return _result(false,"OPS_NO_ITEM")
	var rows: Variant = _items(args)
	var archived_uid := ""
	if rows is Array:
		if not _uid(uid): return _result(false,"OPS_NO_ITEM")
		var match_found := false
		for entry in rows:
			if entry is Dictionary and entry.get("uid") == uid and entry.get("def") == id:
				if entry.get("scanned",false) != true: return _result(false,"OPS_ARCHIVE_SCAN")
				if entry.get("fake",false) == true: return _result(false,"OPS_ARCHIVE_REPLICA")
				match_found = true
				archived_uid = uid
				break
		if not match_found: return _result(false,"OPS_NO_ITEM")
	s.album[id] = {"uid":archived_uid,"kind":ARCHIVABLE[id],"day":s.day}
	return _result(true,"OPS_ARCHIVED",0,0,{},[{"type":"archived","item":id,"kind":ARCHIVABLE[id]}])

static func _crate_action(s: Dictionary, command: String, args: Dictionary) -> Dictionary:
	var id: Variant = args.get("crate")
	if not id is String or not s.crates.has(id): return _result(false,"OPS_NO_CRATE")
	var crate: Dictionary = s.crates[id]
	var row: Dictionary = CRATES[crate.kind]
	if crate.get("physical_case",false) and command in ["ops_open_crate","ops_take_crate"]:return _result(false,"OPS_PHYSICAL_CASE")
	match command:
		"ops_open_crate":
			if crate.open: return _result(false,"OPS_ALREADY_OPEN")
			var key: Variant = args.get("key",row.key)
			if key != row.key: return _result(false,"OPS_WRONG_KEY")
			if s.keys[key] < 1: return _result(false,"OPS_NO_KEY")
			s.keys[key] -= 1
			crate.open = true
			return _result(true,"OPS_REVEALED",0,0,{},[{"type":"opened_crate","crate":id}])
		"ops_take_crate":
			if not crate.open: return _result(false,"OPS_LOCKED")
			var def: Variant = args.get("item")
			var qty: Variant = args.get("qty",1)
			if not def is String or not crate.contents.has(def) or not _integer(qty,1,int(crate.contents[def])):
				return _result(false,"OPS_INVALID_STACK")
			var out: Dictionary = {}
			out[def] = int(qty)
			if not _receipt_fits(s,out,args): return _result(false,"OPS_NO_SPACE")
			crate.contents[def] -= int(qty)
			if crate.contents[def] == 0: crate.contents.erase(def)
			if crate.contents.is_empty(): s.crates.erase(id)
			return _result(true,"OPS_CRATE_TAKEN",0,0,out,[{"type":"crate_pickup","crate":id}],[],[],
				_grant(def,int(qty),"crate",id))
		"ops_sell_crate":
			if crate.open: return _result(false,"OPS_OPENED_CRATE")
			s.crates.erase(id)
			return _result(true,"OPS_CRATE_SOLD",0,row.resale,{},[{"type":"sealed_turn_in","crate":id}])
	return _result(false,"OPS_UNKNOWN")

static func _dispatch(s: Dictionary, command: String, args: Dictionary) -> Dictionary:
	match command:
		"ops_install":
			var id: Variant = args.get("machine")
			if not id is String or not s.machines.has(id): return _result(false,"OPS_MACHINE")
			var machine: Dictionary = s.machines[id]
			if machine.installed: return _result(false,"OPS_INSTALLED")
			if not _can_pay(machine.price,args): return _result(false,"OPS_NO_CASH")
			machine.installed = true
			return _result(true,"OPS_INSTALLED",machine.price,0,{},[{"type":"installed","machine":id}])
		"ops_queue": return _queue(s,args)
		"ops_cancel","ops_collect": return _job_action(s,command,args)
		"ops_source_crate":
			var kind: Variant = args.get("kind")
			if not kind is String or not _crate_offers(s,kind): return _result(false,"OPS_CRATE_KIND")
			if s.daily.crate >= DAILY_BOX: return _result(false,"OPS_SUPPLY_LIMIT")
			if s.crates.size() >= CRATE_SLOTS: return _result(false,"OPS_CRATE_SHELF")
			var r: Dictionary = CRATES[kind]
			var cost:=_crate_price(s,r)
			if not _can_pay(cost,args): return _result(false,"OPS_NO_CASH")
			if s.next_crate >= MAX_COUNTER: return _result(false,"OPS_ID_LIMIT")
			var id := "c%07d" % s.next_crate
			var contents: Dictionary = r.base.duplicate()
			var def: String = r.pool[_lcg(s,r.pool.size())]
			contents[def] = int(contents.get(def,0))+1
			s.next_crate += 1
			s.crates[id] = {"kind":kind,"open":false,"contents":contents}
			s.daily.crate += 1
			return _result(true,"OPS_CRATE_SOURCED",cost,0,{},[{"type":"crate_arrived","crate":id,"kind":kind}])
		"ops_source_key":
			var key: Variant = args.get("key")
			if not key is String or not KEY_COST.has(key): return _result(false,"OPS_KEY_KIND")
			if s.daily.key >= DAILY_KEY: return _result(false,"OPS_SUPPLY_LIMIT")
			if s.keys[key] >= KEY_CAP: return _result(false,"OPS_KEY_RING")
			var cost:=_price(s,int(KEY_COST[key]),"supplier_bp")
			if not _can_pay(cost,args): return _result(false,"OPS_NO_CASH")
			s.keys[key] += 1
			if not s.seen_keys.has(key): s.seen_keys[key] = s.day
			s.daily.key += 1
			return _result(true,"OPS_KEY_SOURCED",cost,0,{},[{"type":"key_arrived","key":key}])
		"ops_open_crate","ops_take_crate","ops_sell_crate": return _crate_action(s,command,args)
		"ops_supply":
			var id: Variant = args.get("item")
			if not id is String or not SHOP.has(id) or not s.types.has(id): return _result(false,"OPS_SUPPLY_KIND")
			if s.daily.supply >= DAILY_SUPPLY: return _result(false,"OPS_SUPPLY_LIMIT")
			var cost:=_price(s,int(SHOP[id]),"supplier_bp")
			if not _can_pay(cost,args): return _result(false,"OPS_NO_CASH")
			if not _receipt_fits(s,{id:1},args): return _result(false,"OPS_NO_SPACE")
			s.daily.supply += 1
			return _result(true,"OPS_SUPPLIED",cost,0,{id:1},[{"type":"supplied","item":id}],[],[],
				_grant(id,1,"supplier","day_%d" % s.day,82))
		"ops_archive": return _archive(s,args)
	return _result(false,"OPS_UNKNOWN")

static func action(section: Dictionary, command: String, args: Dictionary = {}) -> Dictionary:
	if not validate(section).ok: return _result(false,"OPS_BAD_STATE")
	var candidate := section.duplicate(true)
	var outcome := _dispatch(candidate,command,args)
	if outcome.ok:
		if not validate(candidate).ok: return _result(false,"OPS_INTERNAL")
		section.assign(candidate)
	return outcome

static func night(section: Dictionary, closed_day: int = -1, grid_allowed: bool = true,
		power_budget: int = -1) -> Dictionary:
	var empty := {"ok":false,"power_used":0,"events":[]}
	if not validate(section).ok or power_budget < -1 or power_budget > 10000: return empty
	var day: int = section.day
	var for_day := closed_day if closed_day >= 0 else day
	if for_day != day or for_day >= MAX_COUNTER or for_day <= section.last_night: return empty
	var notice: Array = []
	var spent := 0
	for id in _keys(section.machines):
		var machine: Dictionary = section.machines[id]
		for j in machine.jobs:
			if j.days_left<=0: continue
			var draw := _scaled(int(machine.get("energy",0)),_rate(section,"energy_bp"))
			if int(machine.get("energy",0))>0: draw=maxi(1,draw)
			if not grid_allowed or (power_budget>=0 and spent+draw>power_budget):
				j.blocked=true
				notice.append({"type":"production_held","reason":"power","machine":id,"job":j.id,
					"def":j.output,"qty":j.qty,"message":str(machine.name)+"缺电；货品和工序未丢失。"})
				continue
			j.blocked=false
			spent+=draw
			j.days_left-=1
			j.started=true
			if j.days_left==0:
				notice.append({"type":"production_ready","machine":id,"job":j.id,"def":j.output,"qty":j.qty,
					"message":str(section.types[j.output].name)+"已完工，等待领取。"})
	section.events=notice
	section.power_used=spent
	section.last_night=for_day
	section.day=for_day+1
	section.daily={"crate":0,"key":0,"supply":0}
	return {"ok":true,"power_used":spent,"events":notice.duplicate(true)}

static func _button(action_id: String, label: String, args: Dictionary) -> Dictionary:
	return {"action":action_id,"label":label,"args":args}

static func view(section: Dictionary) -> Dictionary:
	if not validate(section).ok: return {}
	var buttons: Array = []
	var machines: Array = []
	var crates: Array = []
	var album: Array = []
	var machine_labels: Array = []
	var crate_labels: Array = []
	var archive_labels: Array = []
	for id in _keys(section.machines):
		var m: Dictionary = section.machines[id]
		var record := {"id":id,"name":m.name,"installed":m.installed,"jobs":[],"recipes":[],"max_jobs":m.max_jobs,
			"price":m.price,"output_cells":m.output_cells,"reserved_cells":0}
		machine_labels.append("%s · %s" % [m.name,"已安装 %d/%d" % [m.jobs.size(),m.max_jobs] if m.installed else "尚未安装"])
		if not m.installed: buttons.append(_button("ops_install","购置%s · %d C" % [m.name,m.price],{"machine":id}))
		for key in _keys(section.recipes):
			var r: Dictionary = section.recipes[key]
			if r.machine != id: continue
			var row := r.duplicate(true)
			row.id = key
			row.cost = _price(section,int(r.cost),"industry_cost_bp")
			row.output_name = section.types[r.output].name
			row.input_names = {}
			for def in r.input: row.input_names[def] = section.types[def].name
			record.recipes.append(row)
			if m.installed and m.jobs.size() < m.max_jobs:
				buttons.append(_button("ops_queue","排产%s · %d C" % [r.name,row.cost],{"machine":id,"recipe":key}))
		for j in m.jobs:
			var label: String = section.types[j.output].name
			record.jobs.append({"id":j.id,"recipe":j.recipe,"output":j.output,"name":label,"qty":j.qty,
				"days_left":j.days_left,"state":"ready" if j.days_left==0 else ("held" if j.get("blocked",false) else ("running" if j.started else "queued"))})
			record.reserved_cells += int(section.types[j.output].cells)*int(j.qty)
			machine_labels.append("  %s×%d · %s" % [label,j.qty,"可领取" if j.days_left==0 else ("缺电待机" if j.get("blocked",false) else "剩 %d 晚" % j.days_left)])
			if j.days_left == 0: buttons.append(_button("ops_collect","领取%s×%d" % [label,j.qty],{"machine":id,"job":j.id}))
			elif not j.started: buttons.append(_button("ops_cancel","取消%s（返料不退费）" % label,{"machine":id,"job":j.id}))
		machines.append(record)
	for id in _keys(section.crates):
		var c: Dictionary = section.crates[id]
		var r: Dictionary = CRATES[c.kind]
		crates.append({"id":id,"kind":c.kind,"label":r.label,"key":r.key,"open":c.open,
			"contents":c.contents.duplicate() if c.open else {}})
		crate_labels.append("%s · %s" % [r.label,"已打开" if c.open else "需 "+str(KEY_NAMES[r.key])])
		if c.get("physical_case",false):
			if not c.open:buttons.append(_button("ops_sell_crate","退回未开%s · %d C" % [r.label,r.resale],{"crate":id}))
		elif c.open:
			for def in _keys(c.contents):
				buttons.append(_button("ops_take_crate","取出%s×%d" % [section.types[def].name,c.contents[def]],
					{"crate":id,"item":def,"qty":c.contents[def]}))
		else:
			buttons.append(_button("ops_open_crate","用%s开%s" % [KEY_NAMES[r.key],r.label],{"crate":id,"key":r.key}))
			buttons.append(_button("ops_sell_crate","退回未开%s · %d C" % [r.label,r.resale],{"crate":id}))
	if section.daily.crate < DAILY_BOX and section.crates.size() < CRATE_SLOTS:
		for kind in _keys(CRATES):
			if _crate_offers(section,kind):
				buttons.append(_button("ops_source_crate","订%s · %d C" % [CRATES[kind].label,_crate_price(section,CRATES[kind])],{"kind":kind}))
	if section.daily.key < DAILY_KEY:
		for key in _keys(KEY_COST):
			if section.keys[key] < KEY_CAP:
				buttons.append(_button("ops_source_key","购%s · %d C" % [KEY_NAMES[key],_price(section,int(KEY_COST[key]),"supplier_bp")],{"key":key}))
	if section.daily.supply < DAILY_SUPPLY:
		for id in _keys(SHOP):
			if section.types.has(id):
				buttons.append(_button("ops_supply","购%s · %d C" % [section.types[id].name,_price(section,int(SHOP[id]),"supplier_bp")],{"item":id}))
	for id in _keys(section.album):
		var rec: Dictionary = section.album[id]
		album.append({"item":id,"name":section.types[id].name,"kind":rec.kind,"uid":rec.uid,"day":rec.day})
		archive_labels.append("档案 · %s（第 %d 天）" % [section.types[id].name,rec.day])
	return {"day":section.day,"machines":machines,"crates":crates,"keys":section.keys.duplicate(),
		"seen_keys":section.seen_keys.duplicate(),"album":album,"notices":section.events.duplicate(true),"buttons":buttons,
		"power_used":int(section.get("power_used",0)),
		"daily":section.daily.duplicate(),"crate_capacity":CRATE_SLOTS,"archive_action":"ops_archive",
		"summary":"夜间工坊和货箱架 · 第 %d 天 · 箱位 %d/%d" % [section.day,crates.size(),CRATE_SLOTS],
		"machine_labels":machine_labels,"crate_labels":crate_labels,"archive_labels":archive_labels,
		"rail":["钥匙夹：泊务 %d / 继电 %d" % [section.keys.dock,section.keys.relay],
			"当日货箱 %d/%d · 供给 %d/%d" % [section.daily.crate,DAILY_BOX,section.daily.supply,DAILY_SUPPLY]]}

static func _counter_id(value: Variant, prefix: String, next: int) -> bool:
	if not value is String or value.length()!=8 or not value.begins_with(prefix): return false
	var digits: String = value.substr(1)
	if not digits.is_valid_int(): return false
	var n := digits.to_int()
	return n > 0 and n < next and value == prefix + ("%07d" % n)

static func _valid_units(units: Variant, required: Dictionary, ids: Dictionary) -> bool:
	if not units is Array or units.size() > MAX_PART: return false
	if units.is_empty(): return true # counts-only adapter has no identities to validate
	var counts: Dictionary = {}
	for u in units:
		if not u is Dictionary or not _uid(u.get("uid")) or not u.get("def") is String or not required.has(u.def): return false
		if ids.has(u.uid): return false
		ids[u.uid] = true
		counts[u.def] = int(counts.get(u.def,0))+1
	if counts.size()!=required.size(): return false
	for def in required:
		if int(counts.get(def,0))!=int(required[def]): return false
	return true

static func validate(s: Dictionary) -> Dictionary:
	# Data-only structural checks; never mutates the caller or invokes code from save data.
	var bad := {"ok":false,"code":"OPS_BAD_STATE"}
	if not _integer(s.get("schema"),SCHEMA,SCHEMA): return bad
	if not _integer(s.get("day"),1,MAX_COUNTER) or not _integer(s.get("last_night"),0,MAX_COUNTER-1) or s.day!=s.last_night+1:
		return bad
	if not _integer(s.get("rng"),1,MODULUS-1) or not _integer(s.get("next_job"),1,MAX_COUNTER) or not _integer(s.get("next_crate"),1,MAX_COUNTER):
		return bad
	for k in ["types","machines","recipes","crates","keys","seen_keys","album","daily"]:
		if not s.get(k) is Dictionary: return bad
	if s.types.size()>8192 or s.machines.size()>MAX_MACHINES or s.recipes.size()>MAX_RECIPES or s.crates.size()>CRATE_SLOTS:
		return bad
	if not s.get("events") is Array or s.events.size() > MAX_MACHINES*8: return bad
	if not _integer(s.get("power_used",0),0,40000): return bad
	if s.has("prices"):
		if not s.prices is Dictionary or s.prices.size()!=3: return bad
		for key in ["supplier_bp","energy_bp"]:
			if not _integer(s.prices.get(key),6000,17000): return bad
		if not _integer(s.prices.get("industry_cost_bp"),7500,14500): return bad
	for e in s.events:
		if not e is Dictionary or not e.get("type") in ["production_ready","production_held"] or not _stable(e.get("machine")) or not _uid(e.get("job")) or not _stable(e.get("def")) or not _integer(e.get("qty"),1,MAX_PART):
			return bad
		if e.type=="production_held" and e.get("reason")!="power": return bad
	for k in s.types:
		var row: Variant = s.types[k]
		if not _stable(k) or not row is Dictionary or not row.get("name") is String or not _integer(row.get("cells"),1,256): return bad
	var job_ids: Dictionary = {}
	var unit_ids: Dictionary = {}
	for k in s.machines:
		var m: Variant = s.machines[k]
		if not _stable(k) or not m is Dictionary or not m.get("name") is String or not m.get("installed") is bool: return bad
		if not _integer(m.get("price"),0,MAX_COST) or not _integer(m.get("max_jobs"),1,8) or not _integer(m.get("output_cells"),1,MAX_PART) or not _integer(m.get("energy",0),0,96): return bad
		if not m.get("jobs") is Array or m.jobs.size()>m.max_jobs or (not m.installed and not m.jobs.is_empty()): return bad
		var space := int(m.output_cells)
		for job in m.jobs:
			if not job is Dictionary or not _counter_id(job.get("id"),"j",s.next_job) or job_ids.has(job.id): return bad
			job_ids[job.id] = true
			if not job.get("recipe") is String or not s.recipes.has(job.recipe) or not job.get("output") is String or not s.types.has(job.output): return bad
			if not _integer(job.get("qty"),1,MAX_PART) or not _integer(job.get("quality"),0,100) or not job.get("fake") is bool: return bad
			if not _integer(job.get("days_left"),0,30) or not _integer(job.get("queued_day"),1,s.day) or not job.get("started") is bool: return bad
			if (job.started and job.queued_day>=s.day) or (not job.started and job.days_left==0) or not job.get("blocked",false) is bool: return bad
			if not _known_counts(job.get("input"),s.types,false) or not _valid_units(job.get("units"),job.input,unit_ids): return bad
			space -= int(s.types[job.output].cells)*int(job.qty)
		if space < 0: return bad
	for k in s.recipes:
		var r: Variant = s.recipes[k]
		if not _stable(k) or not r is Dictionary or not r.get("name") is String or not r.get("machine") is String or not s.machines.has(r.machine): return bad
		if not r.get("output") is String or not s.types.has(r.output) or not _known_counts(r.get("input"),s.types,false): return bad
		if not _integer(r.get("qty"),1,MAX_PART) or not _integer(r.get("cost"),0,MAX_COST) or not _integer(r.get("days"),1,30): return bad
		if int(s.types[r.output].cells)*int(r.qty)>s.machines[r.machine].output_cells: return bad
	for k in s.machines:
		for job in s.machines[k].jobs:
			var rec: Dictionary = s.recipes[job.recipe]
			if rec.machine!=k or rec.output!=job.output or rec.qty!=job.qty or rec.input!=job.input or job.days_left>rec.days: return bad
	for k in s.crates:
		var c: Variant = s.crates[k]
		if not _counter_id(k,"c",s.next_crate) or not c is Dictionary or not c.get("kind") is String or not _crate_offers(s,c.kind): return bad
		if not c.get("open") is bool or not c.get("physical_case",false) is bool or not _known_counts(c.get("contents"),s.types,c.open and c.get("physical_case",false)): return bad
		var layout: Dictionary = CRATES[c.kind]
		if _cells(s,c.contents)>layout.cells: return bad
		var total := 0
		for id in c.contents:
			total += int(c.contents[id])
			if not (layout.base.has(id) or id in layout.pool) or c.contents[id]>int(layout.base.get(id,0))+1: return bad
		if total>2 or (not c.open and total!=2): return bad
		if not c.open:
			for id in layout.base:
				if int(c.contents.get(id,0))<int(layout.base[id]): return bad
	for k in KEY_COST:
		if not _integer(s.keys.get(k),0,KEY_CAP): return bad
		if s.keys[k]>0 and not s.seen_keys.has(k): return bad
	if s.keys.size()!=KEY_COST.size(): return bad
	for k in s.seen_keys:
		if not KEY_COST.has(k) or not _integer(s.seen_keys[k],1,s.day): return bad
	for k in s.album:
		var a: Variant = s.album[k]
		if not ARCHIVABLE.has(k) or not s.types.has(k) or not a is Dictionary or a.get("kind") != ARCHIVABLE[k]: return bad
		if not a.get("uid") is String or a.uid.length()>80 or not _integer(a.get("day"),1,s.day): return bad
	if not _integer(s.daily.get("crate"),0,DAILY_BOX) or not _integer(s.daily.get("key"),0,DAILY_KEY) or not _integer(s.daily.get("supply"),0,DAILY_SUPPLY): return bad
	return {"ok":true,"code":"OPS_VALID"}
