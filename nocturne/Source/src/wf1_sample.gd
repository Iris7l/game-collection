extends RefCounted
## Fictional certified station sample. No new stock definition or water formula.
const RAW:="raw_water"
const MODE:="float_sprig"
const DOSE:=150000 # existing inlet's ordinary default game dose
const PROFILE:="dock"
const D=preload("res://src/dry_works.gd")

static func title_id(id:Variant)->bool:
	return id is String and str(id).length()==8 and str(id).begins_with("i") and str(id).substr(1).is_valid_int() and int(str(id).substr(1))>0

static func proof_ok(p:Variant,day:int)->bool:
	if not p is Dictionary or p.size()!=6 or p.get("mode")!=MODE or not title_id(p.get("uid")):return false
	if p.get("dose")!=DOSE or not D._int(p.get("paid"),1,100000) or not D._int(p.get("day"),1,day):return false
	if not p.get("ref") is String:return false
	var lead:="s%d."%int(p.day)
	if not p.ref.begins_with(lead):return false
	var seq:String=p.ref.substr(lead.length())
	return seq.is_valid_int() and int(seq)>0 and int(seq)<=10000 and str(int(seq))==seq

static func licensed_title(item:Dictionary,day:int)->bool:
	var proof:Variant=item.get("wf1_source")
	return item.get("def")==RAW and item.get("fake")==false and not item.has("pile") and proof_ok(proof,day) and item.get("uid")==proof.uid and item.get("provenance")=="industry_supply/"+proof.ref

static func issue(item:Dictionary,grants:Variant,issued_day:int,price:int)->bool:
	if not grants is Array or grants.size()!=1 or not grants[0] is Dictionary:return false
	var g:Dictionary=grants[0]
	var ref:Variant=g.get("source")
	if not ref is String or g.get("def")!=RAW or g.get("qty")!=1 or g.get("fake")!=false or g.get("provenance")!="industry_supply/"+ref:return false
	item["wf1_source"]={"uid":item.uid,"ref":ref,"mode":MODE,"day":issued_day,"paid":price,"dose":DOSE}
	return licensed_title(item,issued_day)

static func cup_id(uid:String)->String:
	return "wf1/cup/"+uid

static func cup_valid(c:Variant,day:int,serial:int)->bool:
	if not c is Dictionary or c.size()!=10 or not proof_ok(c.get("source"),day):return false
	var p:Dictionary=c.source
	if c.get("id")!=cup_id(p.uid) or c.get("profile")!=PROFILE:return false
	if not title_id(c.get("vessel")) or not title_id(c.get("filter")) or c.vessel==c.filter or p.uid in [c.vessel,c.filter]:return false
	for uid in [p.uid,c.vessel,c.filter]:
		if int(uid.substr(1))>serial:return false
	if not D._int(c.get("day"),int(p.day),day) or not D._int(c.get("wet_rev"),2,1000000000):return false
	if c.get("dose")!=DOSE or not D._int(c.get("filtered"),1,DOSE-1) or not D._int(c.get("delivered"),1,DOSE-1):return false
	return int(c.filtered)+int(c.delivered)==DOSE

## Pure preflight on the untouched simulation, using the existing actual
## valve profile and split, not a caller-provided quantity or composition.
static func uncut(d:Dictionary)->int:
	if d.get("tap")!=PROFILE:return 0
	var split:Dictionary=D._share(D._drip(d),10000,DOSE)
	return int(split.grit)

static func project(s:Dictionary)->Dictionary:
	var titles:Array=[]
	for item in s.items:
		if licensed_title(item,int(s.day)):titles.append(str(item.uid))
	var c:Dictionary=s.get("wf1_cup",{})
	return {"titles":titles,"dose":DOSE,"cup":c.duplicate(true)}
