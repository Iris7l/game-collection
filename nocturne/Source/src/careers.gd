extends RefCounted
## Pure, versioned character/start setup compiler. No filesystem, globals, RNG or game-state writes.

const SCHEMA := 1
const MAX_TRAITS := 6
const FX := {
	"cash":[-220,220], "bays":[-2,2], "rent":[-100,100], "lease_days":[-4,4],
	"visits_per_day":[-3,3], "reputation":[-6,6], "scan_fee_delta":[-4,8],
	"start_bp":[-2500,2500], "budget_bp":[-4000,4000], "supplier_bp":[-4000,4000],
	"risk_bp":[-5000,5000], "energy_bp":[-4000,4000], "fatigue_bp":[-4000,4000],
	"industry_cost_bp":[-3000,5000]
}
const PRESET_FIELDS := [
	"start_bp","rent","rent_bp","grace","budget_bp","lease_days","visits_per_day",
	"supplier_bp","risk_bp","energy_bp","fatigue_bp","hints"
]
const OPTIONAL_POWER := ["separator","cultivator","aquarium","cask","salvage_bench","sigil_press"]
const CODES := {
	"START_CATALOG":"开局配置版本不匹配。","START_CAREER":"此职业未开放。","START_PRESET":"此难度未开放。",
	"START_TRAIT":"有未登记特性。","START_TRAIT_DUPLICATE":"一次只能选同一项特性一次。",
	"START_TRAIT_CONFLICT":"选中的特性互斥。","START_TRAIT_CAP":"已超过可选特性数量上限。",
	"START_POINTS":"特性点数不足。","START_TRAIT_UNAVAILABLE":"这项负面特性对当前开局无实际代价，不能用来换点。","START_CUSTOM_PRESET":"需选择自定义难度才能改写参数。",
	"START_CUSTOM_FIELD":"有未知或只读的自定义参数。","START_CUSTOM_VALUE":"自定义参数超界或类型不符。",
	"START_CAREER_DATA":"职业的初始库存、机位或许可配置不完整。","START_PROFILE":"开局快照不匹配。"
}

static func _failure(code: String, field: String = "") -> Dictionary:
	return {"ok":false,"code":code,"message":str(CODES.get(code,code)),"field":field}

static func _int(v: Variant, low: int, high: int) -> bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=low and v<=high

static func _id(v: Variant) -> bool:
	if not v is String or v.is_empty() or v.length()>48: return false
	for ch in v:
		if not ch in "abcdefghijklmnopqrstuvwxyz0123456789_": return false
	return true

static func _index(raw: Variant) -> Dictionary:
	var out: Dictionary={}
	if raw is Array:
		for row in raw:
			if not row is Dictionary or not _id(row.get("id")) or out.has(row.id): return {}
			out[row.id]=row
	elif raw is Dictionary:
		for k in raw:
			if not _id(k) or not raw[k] is Dictionary: return {}
			out[k]=raw[k]
	return out

static func _rules(catalog: Dictionary) -> Dictionary:
	var r: Variant=catalog.get("start_rules")
	if not r is Dictionary or not _int(r.get("schema"),SCHEMA,SCHEMA): return {}
	var presets:=_index(r.get("presets"))
	var custom:=_index(r.get("custom"))
	var traits:=_index(r.get("traits"))
	if (presets.size()!=4 or not presets.has("normal") or traits.is_empty()
			or custom.size()!=PRESET_FIELDS.size() or not _int(r.get("trait_points"),0,12)
			or not _int(r.get("trait_cap"),1,MAX_TRAITS) or not r.get("career_aliases") is Dictionary
			or not r.get("preset_aliases") is Dictionary or not r.get("merchant_tiers") is Array
			or r.merchant_tiers.size()!=4): return {}
	for row in r.merchant_tiers:
		if not row is Dictionary or not _int(row.get("id"),0,3) or not row.get("label") is String: return {}
	for key in PRESET_FIELDS:
		if not custom.has(key): return {}
		var field: Dictionary=custom[key]
		if not field.get("label") is String: return {}
		if key=="hints":
			if field.get("kind")!="bool": return {}
		elif field.get("kind")!="int" or not _int(field.get("min"),0,16000) or not _int(field.get("max"),field.min,20000):
			return {}
	for id in presets:
		var row: Dictionary=presets[id]
		if not row.get("label") is String or not row.get("values") is Dictionary or row.values.size()!=PRESET_FIELDS.size(): return {}
		for field in PRESET_FIELDS:
			if not _field_value(custom[field],row.values.get(field)): return {}
	for id in traits:
		var t: Dictionary=traits[id]
		if not t.get("label") is String or not _int(t.get("points"),-3,4) or not _id(t.get("group")) or not _effects(t.get("effects")):
			return {}
	return r

static func _effects(raw: Variant) -> bool:
	if not raw is Dictionary: return false
	for name in raw:
		if not FX.has(name) or not _int(raw[name],FX[name][0],FX[name][1]): return false
	return true

static func _field_value(spec: Dictionary, v: Variant) -> bool:
	return v is bool if spec.kind=="bool" else _int(v,int(spec.min),int(spec.max))

static func _items(catalog: Dictionary) -> Dictionary:
	var types:=_index(catalog.get("items"))
	var extra:=_index(catalog.get("industry_items"))
	var merged:=types.duplicate()
	merged.merge(extra,false)
	return merged

static func _permits(catalog: Dictionary) -> Dictionary:
	var out: Dictionary={}
	for faction in _index(catalog.get("factions")).values():
		if _id(faction.get("license")): out[faction.license]=true
	return out

static func _str_list(items: Variant, limit: int, unique: bool = false) -> bool:
	if not items is Array or items.size()>limit: return false
	var seen: Dictionary={}
	for id in items:
		if not _id(id) or (unique and seen.has(id)): return false
		seen[id]=true
	return true

static func ready(catalog: Dictionary) -> bool:
	return not _rules(catalog).is_empty() and not _index(catalog.get("careers")).is_empty()

static func _bp(x: int, rate: int) -> int:
	return (x*rate+5000)/10000

static func _cn_label(id: int, rows: Array) -> String:
	for row in rows:
		if int(row.id)==id: return str(row.label)
	return str(id)

static func _detail(c: Dictionary, items: Dictionary, machines: Dictionary, permits: Dictionary, factions: Dictionary) -> bool:
	if not c.get("label") is String or not _id(c.get("route")) or not c.get("role") is String: return false
	for pair in [["cash",0,1000],["bays",1,3],["merchant_tier",0,3],["reputation",0,20],
			["rent_delta",-75,90],["lease_delta",-3,4]]:
		if not _int(c.get(pair[0]),int(pair[1]),int(pair[2])): return false
	for pair in [["stock",16,false],["special_stock",8,false],["equipment",8,true],
			["industry_equipment",8,true],["permits",8,true]]:
		if not _str_list(c.get(pair[0]),int(pair[1]),bool(pair[2])): return false
	for id in c.stock:
		if not items.has(id): return false
	if not _effects(c.get("modifiers",{})): return false
	for id in c.equipment:
		if not machines.has(id): return false
	for id in c.industry_equipment:
		if not id in OPTIONAL_POWER: return false
	for permit in c.permits:
		if not permits.has(permit): return false
	if not c.get("standing") is Dictionary or not c.get("market",{}) is Dictionary: return false
	for id in c.standing:
		if not factions.has(id) or not _int(c.standing[id],-10,10): return false
	var market: Dictionary=c.get("market",{})
	for category in market:
		if not _id(category) or not _int(market[category],-1500,1500): return false
	if not c.get("starter_husbandry",{}) is Dictionary: return false
	var rats: Dictionary=c.get("starter_husbandry",{})
	if not rats.is_empty():
		for pair in [["feed",0,32],["water",0,32],["stock",0,4],["age_bonus",-2,5]]:
			if not _int(rats.get(pair[0]),pair[1],pair[2]): return false
	return true

static func prepare(catalog: Dictionary, career_id: String, preset_id: String,
		traits: Array = [], custom: Dictionary = {}) -> Dictionary:
	var r:=_rules(catalog)
	if r.is_empty(): return _failure("START_CATALOG")
	var careers:=_index(catalog.get("careers"))
	if careers.is_empty(): return _failure("START_CATALOG")
	var career:=str(r.career_aliases.get(career_id,career_id))
	var preset:=str(r.preset_aliases.get(preset_id,preset_id))
	if not careers.has(career): return _failure("START_CAREER",career)
	var presets:=_index(r.presets)
	if preset!="custom" and not presets.has(preset): return _failure("START_PRESET",preset)
	var c: Dictionary=careers[career]
	var p: Dictionary=presets["normal" if preset=="custom" else preset]
	var items:=_items(catalog)
	if not _detail(c,items,_index(catalog.get("machines")),_permits(catalog),_index(catalog.get("factions"))):
		return _failure("START_CAREER_DATA",career)
	if not custom.is_empty() and preset!="custom": return _failure("START_CUSTOM_PRESET")
	var changes: Dictionary={}
	var specs:=_index(r.custom)
	var v: Dictionary={}
	for id in PRESET_FIELDS:
		v[id]=p.values[id] if id=="hints" else int(p.values[id])
	for id in custom:
		if not id is String or not specs.has(id): return _failure("START_CUSTOM_FIELD",str(id))
		if not _field_value(specs[id],custom[id]): return _failure("START_CUSTOM_VALUE",id)
		changes[id]=custom[id] if id=="hints" else int(custom[id])
		v[id]=changes[id]
	if traits.size()>int(r.trait_cap): return _failure("START_TRAIT_CAP")
	var known:=_index(r.traits)
	var selected: Array=[]
	var groups: Dictionary={}
	var remain:=int(r.trait_points)
	var effects: Dictionary={}
	for key in c.get("modifiers",{}):
		effects[key]=int(c.modifiers[key])
	for id in traits:
		if not id is String or not known.has(id): return _failure("START_TRAIT",str(id))
		if id in selected: return _failure("START_TRAIT_DUPLICATE",id)
		var trait_row: Dictionary=known[id]
		if (id=="cash_short" and int(c.cash)<35) or (id=="short_lease" and int(v.lease_days)+int(c.lease_delta)<=3):
			return _failure("START_TRAIT_UNAVAILABLE",id)
		if groups.has(trait_row.group): return _failure("START_TRAIT_CONFLICT",id)
		groups[trait_row.group]=id
		selected.append(id)
		remain-=int(trait_row.points)
		for key in trait_row.effects:
			effects[key]=int(effects.get(key,0))+int(trait_row.effects[key])
	if remain<0: return _failure("START_POINTS")
	selected.sort()
	var stock: Array=c.stock.duplicate()
	var pending: Array=[]
	for id in c.special_stock:
		if items.has(id): stock.append(id)
		else: pending.append(id)
	var bays:=clampi(int(c.bays)+int(effects.get("bays",0)),1,3)
	var cells:=0
	for id in stock:
		var d: Dictionary=items[id]
		if not _int(d.get("w"),1,8) or not _int(d.get("h"),1,4): return _failure("START_CAREER_DATA",id)
		cells+=int(d.w)*int(d.h)
	if cells>bays*32: return _failure("START_CAREER_DATA","stock_capacity")
	var standing: Dictionary={}
	for k in c.standing: standing[k]=int(c.standing[k])
	var market: Dictionary={}
	for k in c.get("market",{}): market[k]=10000+int(c.market[k])
	var husbandry: Dictionary={"feed":6,"water":6,"stock":2,"age_bonus":0}
	for k in c.get("starter_husbandry",{}): husbandry[k]=int(c.starter_husbandry[k])
	var mods: Dictionary={}
	for key in ["supplier_bp","risk_bp","energy_bp","fatigue_bp","budget_bp"]:
		mods[key]=clampi(int(v[key])+int(effects.get(key,0)),6000,17000)
	mods["scan_fee_delta"]=clampi(int(effects.get("scan_fee_delta",0)),-3,5)
	mods["industry_cost_bp"]=clampi(10000+int(effects.get("industry_cost_bp",0)),7500,14500)
	mods["hints"]=v.hints
	var setup: Dictionary={
		"cash":_bp(maxi(0,int(c.cash)+int(effects.get("cash",0))),clampi(int(v.start_bp)+int(effects.get("start_bp",0)),5000,17500)),
		"bays":bays,"stock":stock,"equipment":c.equipment.duplicate(),"industry_equipment":c.industry_equipment.duplicate(),
		"special_stock_pending":pending,"permits":c.permits.duplicate(),"standing":standing,
		"merchant_tier":int(c.merchant_tier),"merchant_tier_label":_cn_label(c.merchant_tier,r.merchant_tiers),
		"reputation":clampi(int(c.reputation)+int(effects.get("reputation",0)),0,24),"market_bp":market,
		"first_rent_day":clampi(int(v.lease_days)+int(c.lease_delta)+int(effects.get("lease_days",0)),3,15),
		"rent":clampi(int(v.rent)+int(c.rent_delta)+int(effects.get("rent",0)),50,440),"rent_bp":int(v.rent_bp),
		"grace":int(v.grace),"budget_bp":mods.budget_bp,
		"visits_per_day":clampi(int(v.visits_per_day)+int(effects.get("visits_per_day",0)),4,8),
		"modifiers":mods,"starter_husbandry":husbandry,"route":c.route,"role":c.role
	}
	return {"ok":true,"code":"START_READY","schema":SCHEMA,"career":career,"preset":preset,
		"entry":c.duplicate(true),"preset_info":{"id":preset,"label":"自定义" if preset=="custom" else p.label,
			"values":v},"traits":selected,"custom":changes,"points_remaining":remain,"setup":setup,
		"summary":"%s · %s · %d 信用点 / %d 仓页 / 第 %d 日起租" % [c.label,setup.merchant_tier_label,setup.cash,bays,setup.first_rent_day]}

static func _exact(expected: Variant, value: Variant) -> bool:
	# Godot's ordinary JSON reader represents integral JSON numbers as floats.
	# Compare against the known schema; never cast strings, booleans or fractions to ints.
	match typeof(expected):
		TYPE_INT: return _int(value,expected,expected)
		TYPE_DICTIONARY:
			if not value is Dictionary or expected.size()!=value.size(): return false
			for key in expected:
				if not value.has(key) or not _exact(expected[key],value[key]): return false
			return true
		TYPE_ARRAY:
			if not value is Array or expected.size()!=value.size(): return false
			for i in expected.size():
				if not _exact(expected[i],value[i]): return false
			return true
		_: return typeof(expected)==typeof(value) and expected==value

static func validate(plan: Dictionary, catalog: Dictionary) -> Dictionary:
	if not _int(plan.get("schema"),SCHEMA,SCHEMA) or not plan.get("career") is String or not plan.get("preset") is String:
		return _failure("START_PROFILE")
	if not plan.get("traits") is Array or not plan.get("custom") is Dictionary or not plan.get("setup") is Dictionary:
		return _failure("START_PROFILE")
	var checked:=prepare(catalog,plan.career,plan.preset,plan.traits,plan.custom)
	if not checked.ok or checked.career!=plan.career or checked.preset!=plan.preset or checked.traits!=plan.traits:
		return _failure("START_PROFILE")
	if not _exact(checked.custom,plan.custom) or not _exact(checked.setup,plan.setup): return _failure("START_PROFILE")
	return {"ok":true,"code":"START_VALID","canonical":{"schema":SCHEMA,"career":checked.career,
		"preset":checked.preset,"traits":checked.traits,"custom":checked.custom,"setup":checked.setup}}

static func view(catalog: Dictionary) -> Dictionary:
	var r:=_rules(catalog)
	var roles:=_index(catalog.get("careers"))
	if r.is_empty() or roles.is_empty(): return {}
	var career_rows: Array=[]
	var seen_roles: Dictionary={}
	var ordered: Array=catalog.careers if catalog.careers is Array else roles.values()
	for c in ordered:
		if not c is Dictionary or not roles.has(c.id) or seen_roles.has(c.role): continue
		var p:=prepare(catalog,c.id,"normal")
		if not p.ok: continue
		seen_roles[c.role]=true
		career_rows.append({"id":c.id,"name":c.label,"label":c.label,"en":c.en,
			"role":c.role,"route":c.route,"summary":c.summary,"cost_note":c.cost_note,"setup":p.setup})
	var presets: Array=r.presets.duplicate(true)
	for row in presets:
		row.name=row.label
	presets.append({"id":"custom","name":"自定义","label":"自定义","en":"Custom",
		"summary":"以平潮为基线；仅指定已登记的边界内参数。"})
	var defaults: Dictionary=_index(r.presets).normal.values
	var custom_fields: Array=r.custom.duplicate(true)
	for field in custom_fields: field.default=defaults[field.id]
	return {"careers":career_rows,"presets":presets,"traits":r.traits.duplicate(true),
		"custom":custom_fields,"trait_points":int(r.trait_points),"trait_cap":int(r.trait_cap),
		"merchant_tiers":r.merchant_tiers.duplicate(true)}
