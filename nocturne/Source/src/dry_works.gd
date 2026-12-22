extends RefCounted
## Detached fictional liquid rules (Godot 4 reference). No commerce or UI.
## µL are integer space-station game units. Component labels and yields are fictional.
const SCHEMA:=1
const LIMIT:=50000000
const KINDS:=["clear","spark","grit","haze"]
const TAPS:=["dock","tower"]

static func _row(p:Dictionary={})->Dictionary:
	var out:Dictionary={}
	for k in KINDS:out[k]=int(p.get(k,0))
	return out

static func _vessel(cap:int)->Dictionary:
	return {"cap":cap,"parts":_row(),"filter":"","seal":false,"owner":"shop","tag":"","read":{},"serial":0}

static func new_game(seed:int)->Dictionary:
	return {"schema":SCHEMA,"seed":seed,"rev":1,"day":1,"armed":false,"last_night":0,
		"vessels":{"jug":_vessel(3000000),"small":_vessel(450000),"standard":_vessel(750000),"barrel":_vessel(6000000)},
		"filters":{"woven":{"life":30000,"maximum":30000,"owner":"shop"}},
		"machines":{"evening":{"active":true,"vessel":"","battery":"","yield_ul":42000,"ceiling_bp":9910,"power":4}},
		"batteries":{"pack":{"charge":40,"limit":10,"owner":"shop"}},
		"taps":{"dock":true,"tower":false},"tap":"dock",
		"strips":3,
		"audit":{"draw":0,"filtered":0,"transmuted":0,"powered":0,"strips":0}}

static func _int(v:Variant,low:int,high:int)->bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=low and v<=high

static func volume(v:Dictionary)->int:
	var n:=0
	for k in KINDS:n+=int(v.parts.get(k,0))
	return n

# Uses integer concentration for a non-negative small enum. Never writes a rounded readout back.
static func grade(v:Dictionary)->String:
	var total:=volume(v)
	if total<1:return ""
	var bp:=10000*int(v.parts["clear"])/total
	if bp>=9990:return "prism"
	if bp>=9900:return "glow"
	if bp>=9800:return "clear"
	return "clouded"

static func _grade_ok(k:Variant)->bool:
	return k is String and k in ["","prism","glow","clear","clouded"]

static func _contains_machine_vessel(s:Dictionary,uid:String)->bool:
	for m in s.machines.values():
		if m.vessel==uid:return true
	return false

static func _valid_parts(parts:Variant)->bool:
	if not parts is Dictionary or parts.size()!=KINDS.size():return false
	for k in KINDS:
		if not _int(parts.get(k),0,LIMIT):return false
	return true

static func validate(s:Dictionary)->bool:
	if not _int(s.get("schema"),SCHEMA,SCHEMA) or not _int(s.get("rev"),1,1000000000):return false
	if not _int(s.get("seed"),-2147483648,2147483647) or not _int(s.get("day"),1,100000) or not _int(s.get("last_night"),0,int(s.day)-1):return false
	if not s.get("armed") is bool or not _int(s.get("strips"),0,1000000):return false
	for k in ["vessels","filters","machines","batteries","taps","audit"]:
		if not s.get(k) is Dictionary:return false
	for k in ["draw","filtered","transmuted","powered","strips"]:
		if not _int(s.audit.get(k),0,1000000000000000):return false
	for k in TAPS:
		if not s.taps.get(k) is bool:return false
	if s.get("tap","") not in TAPS or not bool(s.taps[s.tap]):return false
	var unique:Dictionary={}
	for group in ["vessels","filters","machines","batteries"]:
		for uid in s[group]:
			if not uid is String or uid.is_empty() or unique.has(uid):return false
			if not s[group][uid] is Dictionary:return false
			unique[uid]=true
	var occupied:Dictionary={}
	for uid in s.vessels:
		var v:Dictionary=s.vessels[uid]
		if not _int(v.get("cap"),1,LIMIT) or not _valid_parts(v.get("parts")) or volume(v)>int(v.cap):return false
		if not v.get("seal") is bool or v.get("owner","") not in ["shop","guest"] or not _grade_ok(v.get("tag")):return false
		if not _int(v.get("serial"),0,1000000000) or not v.get("read") is Dictionary:return false
		if not v.read.is_empty() and (v.read.get("serial")!=v.serial or v.read.get("grade")!=grade(v) or v.read.get("volume_ul")!=volume(v)):return false
		if not v.get("filter") is String:return false
		if not v.filter.is_empty():
			if not s.filters.has(v.filter) or occupied.has(v.filter) or v.owner!="shop":return false
			occupied[v.filter]=true
	for f in s.filters.values():
		if f.get("owner","")!="shop" or not _int(f.get("maximum"),1,LIMIT) or not _int(f.get("life"),0,int(f.maximum)):return false
	for b in s.batteries.values():
		if b.get("owner","")!="shop" or not _int(b.get("limit"),1,10000) or not _int(b.get("charge"),0,1000000):return false
	for m in s.machines.values():
		if not m.get("active") is bool or not _int(m.get("yield_ul"),1,LIMIT) or not _int(m.get("ceiling_bp"),0,10000) or not _int(m.get("power"),1,10000):return false
		if not m.get("vessel") is String or not m.get("battery") is String:return false
		for k in ["vessel","battery"]:
			var uid:String=m[k]
			if uid.is_empty():continue
			var group:Dictionary=s.vessels if k=="vessel" else s.batteries
			if not group.has(uid) or occupied.has(uid) or group[uid].owner!="shop" or (k=="vessel" and group[uid].seal):return false
			occupied[uid]=true
	return true

static func _plain(value:Variant)->Variant:
	if value is Dictionary:
		var copy:={}
		for k in value:copy[k]=_plain(value[k])
		return copy
	if value is Array:
		var copy:=[]
		for it in value:copy.append(_plain(it))
		return copy
	if value is float and is_finite(value) and floor(value)==value and absf(value)<9007199254740992.0:
		return int(value)
	return value

static func restore(raw:Dictionary)->Dictionary:
	if not validate(raw):return {"ok":false,"code":"INVALID_STATE","state":{}}
	return {"ok":true,"code":"RESTORED","state":_plain(raw)}

static func _touch(v:Dictionary)->void:
	v.serial+=1
	v.read={}

## Hamilton partition: exact carried amount, then biggest remainder; KINDS breaks ties.
static func _share(parts:Dictionary,total:int,carried:int)->Dictionary:
	var result:=_row()
	if total<=0 or carried<=0:return result
	var residuals:=[]
	var placed:=0
	for k in KINDS:
		var n:=int(parts[k])*carried
		var share:=n/total
		result[k]=share
		placed+=share
		residuals.append({"k":k,"rest":n%total,"pos":KINDS.find(k)})
	residuals.sort_custom(func(a,b):return int(a.pos)<int(b.pos) if int(a.rest)==int(b.rest) else int(a.rest)>int(b.rest))
	for j in range(carried-placed):result[residuals[j].k]+=1
	return result

static func _drip(s:Dictionary)->Dictionary:
	var key:="tap:%d:%d:%s"%[s.seed,s.day,s.tap]
	var roll:=key.sha256_text().left(6).hex_to_int()%40
	var dirty:=850+roll*2 if s.tap=="dock" else 460+roll*2
	return {"clear":10000-dirty,"spark":dirty/3,"grit":dirty/2,"haze":dirty-dirty/2-dirty/3}

static func _merge(s:Dictionary,d:Dictionary,inflow:Dictionary)->int:
	var removed:=0
	if not d.filter.is_empty():
		var media:Dictionary=s.filters[d.filter]
		# Removes only game category "grit" from this incoming portion. No retroactive filtering.
		removed=mini(int(inflow.grit),int(media.life))
		media.life-=removed
		inflow.grit-=removed
	for k in KINDS:d.parts[k]+=inflow[k]
	s.audit.filtered+=removed
	_touch(d)
	return removed

static func _useable(s:Dictionary,uid:String)->bool:
	if not s.vessels.has(uid):return false
	var row:Dictionary=s.vessels[uid]
	return row.owner=="shop" and not row.seal and not _contains_machine_vessel(s,uid)

static func _error(code:String,before:Dictionary)->Dictionary:
	# Copy returned state, including on failure, so an integration cannot alias authority.
	return {"ok":false,"code":code,"state":before.duplicate(true),"facts":[]}

static func public_view(s:Dictionary)->Dictionary:
	var visible:={}
	for id in s.get("vessels",{}):
		var v:Dictionary=s.vessels[id]
		visible[id]={"serial":v.serial,"volume_ul":volume(v),"cap_ul":v.cap,"visible_tag":v.tag,"seal":v.seal,
			"filter":v.filter,"read":v.read.duplicate(true)}
	return {"day":s.day,"rev":s.rev,"armed":s.armed,"vessels":visible,"machines":s.machines.duplicate(true),"tap":s.tap,"strips":s.strips}

static func apply(before:Dictionary,verb:String,args:Dictionary)->Dictionary:
	if not validate(before):return _error("INVALID_STATE",before)
	if not _int(args.get("rev"),int(before.rev),int(before.rev)):return _error("STALE_REV",before)
	if bool(before.armed) and verb!="night":return _error("AFTER_ARM",before)
	var s:Dictionary=_plain(before)
	var facts:=[]
	match verb:
		"tap_switch":
			var source:=str(args.get("source",""))
			if not s.taps.get(source,false):return _error("TAP_LOCKED",before)
			if s.tap==source:return _error("ALREADY_SELECTED",before)
			s.tap=source
		"fit_filter":
			var id:=str(args.get("vessel",""))
			var filter:=str(args.get("filter",""))
			if not _useable(s,id):return _error("NO_ACCESS",before)
			if not s.filters.has(filter):return _error("NO_FILTER",before)
			if not s.vessels[id].filter.is_empty():return _error("FILTER_SLOT_BUSY",before)
			for row in s.vessels.values():
				if row.filter==filter:return _error("FILTER_IN_USE",before)
			s.vessels[id].filter=filter
		"unfit_filter":
			var id:=str(args.get("vessel",""))
			if not _useable(s,id):return _error("NO_ACCESS",before)
			if s.vessels[id].filter.is_empty():return _error("NO_FILTER",before)
			s.vessels[id].filter=""
		"draw","pour":
			var to:=str(args.get("to",""))
			var origin:=str(args.get("from",""))
			if not _useable(s,to) or (verb=="pour" and (to==origin or not _useable(s,origin))):return _error("NO_ACCESS",before)
			if not _int(args.get("limit_ul"),1,LIMIT):return _error("INVALID_AMOUNT",before)
			var to_v:Dictionary=s.vessels[to]
			var space:=int(to_v.cap)-volume(to_v)
			if space<=0:return _error("DEST_FULL",before)
			var portion:=mini(space,int(args.limit_ul))
			var split:Dictionary
			if verb=="draw":
				split=_share(_drip(s),10000,portion)
				s.audit.draw+=portion
			else:
				var from_v:Dictionary=s.vessels[origin]
				var available:=volume(from_v)
				if available<1:return _error("SOURCE_EMPTY",before)
				portion=mini(available,portion)
				split=_share(from_v.parts,available,portion)
				for k in KINDS:from_v.parts[k]-=split[k]
				_touch(from_v)
			var removed:=_merge(s,to_v,split)
			facts.append({"verb":verb,"source":s.tap if verb=="draw" else origin,"dest":to,
				"carried_ul":portion,"filtered_out_ul":removed,"arrived_ul":portion-removed})
		"test":
			var id:=str(args.get("vessel",""))
			if not s.vessels.has(id):return _error("NO_ACCESS",before)
			var v:Dictionary=s.vessels[id]
			if volume(v)<1:return _error("NOTHING_TO_TEST",before)
			if not v.read.is_empty():return _error("ALREADY_READ",before)
			if s.strips<1:return _error("NO_STRIP",before)
			s.strips-=1
			s.audit.strips+=1
			v.read={"volume_ul":volume(v),"grade":grade(v),"serial":v.serial}
			facts.append({"test":id,"read":v.read.duplicate(true),"strips":1})
		"relabel":
			var id:=str(args.get("vessel",""))
			if not _useable(s,id):return _error("NO_ACCESS",before)
			var v:Dictionary=s.vessels[id]
			if v.read.is_empty() or not _int(args.get("sample"),int(v.serial),int(v.serial)):return _error("STALE_READING",before)
			if v.tag==v.read.grade:return _error("ALREADY_LABELED",before)
			v.tag=v.read.grade
		"seat":
			var machine:=str(args.get("machine",""))
			var slot:=str(args.get("slot",""))
			if not s.machines.has(machine) or slot not in ["vessel","battery"]:return _error("BAD_SLOT",before)
			var uid:=str(args.get("insert",""))
			var m:Dictionary=s.machines[machine]
			if m[slot]==uid:return _error("ALREADY_SEATED",before)
			if not uid.is_empty() and not m[slot].is_empty():return _error("SLOT_BUSY",before)
			if not uid.is_empty():
				if slot=="vessel" and not _useable(s,uid):return _error("NO_ACCESS",before)
				if slot=="battery":
					if not s.batteries.has(uid):return _error("NO_ACCESS",before)
					for another in s.machines.values():
						if another.battery==uid:return _error("CELL_IN_USE",before)
			m[slot]=uid
		"arm_night":
			s.armed=true
		"night":
			var day:=int(s.day)
			if not s.armed:return _error("ARM_FIRST",before)
			if not _int(args.get("night"),day,day) or s.last_night>=day:return _error("WRONG_NIGHT",before)
			var ids:Array=s.machines.keys()
			ids.sort()
			for id in ids:
				var m:Dictionary=s.machines[id]
				var f:={"machine":id,"converted_ul":0,"energy":0,"status":"NO_WORK"}
				facts.append(f)
				if not m.active or m.vessel.is_empty() or m.battery.is_empty():continue
				var v:Dictionary=s.vessels[m.vessel]
				var power:Dictionary=s.batteries[m.battery]
				var n:=volume(v)
				if n<=0:continue
				var amount:=mini(int(m.yield_ul),(n*int(m.ceiling_bp))/10000-int(v.parts["clear"]))
				if amount<=0:continue
				if int(power.limit)<int(m.power) or int(power.charge)<int(m.power):
					f.status="NO_POWER"
					continue
				# Distribute fictional converted volume deterministically over non-clear parts.
				var dirty:Dictionary=v.parts.duplicate()
				dirty["clear"]=0
				var conversion:=_share(dirty,n-int(v.parts["clear"]),amount)
				for k in KINDS:v.parts[k]-=int(conversion[k])
				v.parts["clear"]+=amount
				power.charge-=m.power
				s.audit.powered+=int(m.power)
				s.audit.transmuted+=amount
				_touch(v)
				f.converted_ul=amount
				f.energy=m.power
				f.status="PROCESSED"
			s.last_night=day
			s.day+=1
			s.armed=false
			facts.append({"night":day})
		_:return _error("UNKNOWN_VERB",before)
	s.rev+=1
	if not validate(s):return _error("INVARIANT_REJECT",before)
	return {"ok":true,"code":"OK","state":s,"facts":facts}

