extends RefCounted
## Nonplayer adapter for R2. No fixture title is loaded into an actual run.
## No scene may set the feature flag; Core persists it only at new explicit pilot.
const Dry=preload("res://src/dry_works.gd")
const Kit=preload("res://src/water_rig.gd")
const CAP:=750000
const STRIP_PRICE:=3

static func create(seed:int,day:int)->Dictionary:
	var state:=Dry.new_game(seed)
	for field in ["vessels","filters","machines","batteries"]:state[field]={}
	state.day=day
	state.last_night=day-1
	state.strips=0
	return state

static func admit(s:Dictionary,item:Dictionary)->bool:
	# Dev.10 only defines a sealed legacy beverage, not a free empty bottle.
	if item.is_empty() or item.get("def","")!="bottled_water" or s.vessels.has(item.uid) or s.armed:return false
	if not item.get("scanned",false) or item.get("fake",false):return false
	var v:=Dry._vessel(CAP)
	v.parts={"clear":CAP,"spark":0,"grit":0,"haze":0}
	v.tag=Dry.grade(v)
	s.vessels[item.uid]=v
	s.rev+=1
	return Dry.validate(s)

static func act(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if verb=="drain":
		var id:=str(a.get("vessel",""))
		if s.armed or not Dry._useable(s,id):return Dry._error("NO_ACCESS",s)
		var out:=s.duplicate(true)
		var v:Dictionary=out.vessels[id]
		var n:=Dry.volume(v)
		if n==0:return Dry._error("EMPTY",s)
		v.parts=Dry._row()
		Dry._touch(v)
		out.rev+=1
		return {"ok":true,"state":out,"facts":[{"drain":id,"volume_ul":n}]}
	var arg:=a.duplicate()
	arg.rev=s.rev
	return Dry.apply(s,verb,arg)

static func lawful_quote(s:Dictionary,uid:String,fair:int)->int:
	if Kit.held(s,uid) or s.filters.has(uid):return 0
	if not s.vessels.has(uid):return fair
	var item:Dictionary=s.vessels[uid]
	var n:=Dry.volume(item)
	var label:String=Dry.grade(item)
	if n<=0 or item.tag!=label or label not in ["clear","glow","prism"]:return 0
	return maxi(1,fair*n/int(item.cap))

static func validate(d:Dictionary,inventory:Array,day:int)->bool:
	if not Dry.validate(d) or d.day!=day:return false
	# No generic leftover fixture title, owner flag or world property may mint gear.
	# Installed hardware is valid only alongside real receipts, stock and UID sockets.
	var actual:Dictionary={}
	for i in inventory:actual[i.uid]=i
	if not Kit.safe(d,actual,day):return false
	for id in d.vessels:
		if not actual.has(id) or actual[id].def!="bottled_water" or d.vessels[id].owner!="shop" or d.vessels[id].cap!=CAP:return false
	return true
