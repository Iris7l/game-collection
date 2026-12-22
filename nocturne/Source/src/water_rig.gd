extends RefCounted
## Original station hardware. Physical articles use shop title/typed equipment serials,
## never pseudo-stock loaded from the standalone liquid fixture.
const D=preload("res://src/dry_works.gd")
const IND=preload("res://src/industries.gd")
const RIG_COST:=95
const NEED:=4
const LIMITS:=[3,4]
const PRICES:=[18,24]
const CHARGE:=12
const YIELD_UL:=42000
const CAP_BP:=9910
const MESH_LIFE:=30000
const MESH:="filter_mesh"
const NOTES:={"NO_VESSEL":"缺瓶","NO_CELL":"未装电芯","LIMIT":"额定太低","DEPLETED":"电芯耗尽","CEILING":"已达上限","EMPTY":"原瓶为空","PROCESSED":"完成","NO_WORK":"停机"}
static func machine(d:Dictionary)->Dictionary:
	return d.machines.values()[0] if d.machines.size()>0 else {}
static func held(d:Dictionary,id:String)->bool:
	if not d.vessels.has(id) and not d.filters.has(id):return false
	if d.vessels.has(id):return D._contains_machine_vessel(d,id) or d.vessels[id].filter!=""
	for v in d.vessels.values():
		if v.filter==id:return true
	return false
static func exists(obj:Dictionary)->bool:
	return obj.get("kind","") in ["machine","cell3","cell4"]
static func mesh_price(s:Dictionary)->int:
	var section:Dictionary=s.exp.get("industry",{})
	if section.is_empty():return 0
	return IND._scaled(int(IND._rules().supplier[MESH].price),section,"supplier_bp")
static func public_view(s:Dictionary)->Dictionary:
	var d:Dictionary=s.dry
	return {"mesh_price":mesh_price(s),"rig_cost":RIG_COST,"cell_cost":PRICES.duplicate(),"need":NEED,"initial":CHARGE,
		"limits":LIMITS.duplicate(),"cells":d.batteries.duplicate(true),"filters":d.filters.duplicate(true),
		"bills":d.get("bills",[]).duplicate(true),"last":d.get("rig_last",{}).duplicate(true)}
static func item(s:Dictionary,uid:String)->Dictionary:
	for i in s.items:
		if i.uid==uid:return i
	return {}
static func kit_price(kind:String)->int:
	match kind:
		"machine":return RIG_COST
		"cell3":return PRICES[0]
		"cell4":return PRICES[1]
	return 0
static func _bill(s:Dictionary,id:String,kind:String,cost:int)->void:
	if not s.dry.has("bills"):s.dry.bills=[]
	s.dry.bills.append({"uid":id,"kind":kind,"credits":cost,"day":s.day})
static func buy(s:Dictionary,kind:String,price:Variant)->Dictionary:
	var d:Dictionary=s.dry
	var m:=machine(d)
	var cost:=kit_price(kind)
	if cost<=0 or not D._int(price,cost,cost):return {"ok":false,"code":"KIT_PRICE"}
	if s.cash<cost:return {"ok":false,"code":"NO_CASH"}
	var seq:int=d.get("bills",[]).size()+1
	var uid:="uq%07d"%seq
	if kind=="machine":
		if not m.is_empty():return {"ok":false,"code":"KIT_DUPLICATE"}
		d.machines[uid]={"vessel":"","battery":"","active":true,"power":NEED,"yield_ul":YIELD_UL,"ceiling_bp":CAP_BP}
	else:
		var k:int=0 if kind=="cell3" else 1
		for id in d.batteries.keys():
			if d.batteries[id].bay!=k:continue
			if m.get("battery","")==id:return {"ok":false,"code":"UNSEAT_FIRST"}
			if d.batteries[id].charge>0:return {"ok":false,"code":"CELL_FULL"}
			d.batteries.erase(id)
		d.batteries[uid]={"owner":"shop","charge":CHARGE,"limit":LIMITS[k],"bay":k}
	_bill(s,uid,kind,cost)
	s.cash-=cost
	s.ledger.closing=s.cash
	s.ledger.purchases+=cost
	s.dry.rev+=1
	return {"ok":true,"code":"KIT_INSTALLED","events":[d.bills.back().duplicate()]}
static func paid_mesh(s:Dictionary,first_serial:int,price:int)->bool:
	# Fetch only the fresh title created via the real industrial supplier.
	if price!=mesh_price(s):return false
	var id:="i%07d"%(first_serial+1)
	var i:=item(s,id)
	if i.get("def","")!=MESH or i.fake or not str(i.provenance).begins_with("industry_supply/"):return false
	_bill(s,id,MESH,price)
	s.dry.rev+=1
	return true
static func fit(s:Dictionary,id:String,filter:String)->Dictionary:
	var d:Dictionary=s.dry
	var i:=item(s,filter)
	var registered:=false
	for row in d.get("bills",[]):
		if row.kind==MESH and row.uid==filter:registered=true
	if not registered or i.is_empty() or i.def!=MESH or i.fake or i.has("pile") or filter in s.display or id in s.display:return {"ok":false,"code":"KIT_SOURCE"}
	if not d.filters.has(filter):
		d.filters[filter]={"life":MESH_LIFE,"maximum":MESH_LIFE,"owner":"shop"}
	if d.filters[filter].life<=0:return {"ok":false,"code":"FILTER_DRY"}
	return D.apply(d,"fit_filter",{"rev":d.rev,"vessel":id,"filter":filter})
static func lock_ok(old:Dictionary,s:Dictionary)->bool:
	if not old.has("dry") or not s.has("dry"):return true
	var d:Dictionary=old.dry
	for id in d.vessels.keys()+d.filters.keys():
		if not held(d,id):continue
		var a:=item(old,id)
		var b:=item(s,id)
		if a.is_empty() or b.is_empty() or (id in s.display):return false
		for k in ["bay","x","y","rot","rotated","pile"]:
			if a.get(k)!=b.get(k):return false
	return true
static func safe(d:Dictionary,stock:Dictionary,day:int)->bool:
	var issued:Dictionary={}
	if not d.get("bills",[]) is Array:return false
	var seq:=0
	for r in d.get("bills",[]):
		seq+=1
		if not r is Dictionary or not r.get("uid") is String or issued.has(r.uid):return false
		if not D._int(r.get("day"),1,day) or not D._int(r.get("credits"),1,100000):return false
		if r.get("kind","")==MESH:
			if not r.uid.begins_with("i"):return false
		elif not exists(r) or r.credits!=kit_price(r.kind) or r.uid!="uq%07d"%seq:return false
		issued[r.uid]=r.kind
	if d.machines.size()>1 or d.batteries.size()>2:return false
	for id in d.machines:
		var m:Dictionary=d.machines[id]
		if issued.get(id)!="machine" or m.power!=NEED or m.ceiling_bp!=CAP_BP or m.yield_ul!=YIELD_UL or not m.active:return false
	var bins:=[]
	for id in d.batteries:
		var cell:Dictionary=d.batteries[id]
		if not D._int(cell.get("bay"),0,1) or cell.bay in bins or cell.limit!=LIMITS[int(cell.bay)] or cell.charge>CHARGE:return false
		if issued.get(id)!="cell"+str(cell.limit):return false
		bins.append(cell.bay)
	for id in d.filters:
		if issued.get(id)!=MESH or d.filters[id].maximum!=MESH_LIFE or not stock.has(id) or stock[id].def!=MESH or stock[id].fake:return false
		if stock[id].has("pile"):return false
	if d.has("rig_last"):
		var l:Variant=d.rig_last
		if not l is Dictionary or not l.get("status","") in NOTES or not D._int(l.get("day"),1,day-1) or l.get("token")!="d%05d.sleep"%l.day:return false
		for k in ["converted_ul","energy","opening","closing","volume_ul"]:
			if not D._int(l.get(k),0,D.LIMIT):return false
		if l.get("machine") not in d.machines or not l.get("battery") is String or not l.get("vessel") is String:return false
		if l.energy!=(NEED if l.status=="PROCESSED" else 0) or l.opening-l.energy!=l.closing or (l.converted_ul>0)!=(l.status=="PROCESSED"):return false
	return true
static func outcome(before:Dictionary,after:Dictionary,facts:Array,token:String)->Dictionary:
	if before.machines.is_empty():return {}
	var f:Dictionary=facts.front()
	var old:=machine(before)
	var uid:String=old.vessel
	var cell:Dictionary=before.batteries.get(old.battery,{})
	var v:Dictionary=before.vessels.get(uid,{})
	var n:int=D.volume(v) if not v.is_empty() else 0
	var status:=str(f.status)
	if uid=="":status="NO_VESSEL"
	elif n==0:status="EMPTY"
	elif old.battery=="":status="NO_CELL"
	elif cell.limit<NEED:status="LIMIT"
	elif cell.charge<NEED:status="DEPLETED"
	elif status=="NO_WORK":status="CEILING"
	var record:={"day":before.day,"token":token,"machine":f.machine,"battery":old.battery,"vessel":uid,
		"status":status,"volume_ul":n,"converted_ul":f.converted_ul,"energy":f.energy,"opening":cell.get("charge",0),
		"closing":after.batteries.get(old.battery,{}).get("charge",0)}
	after["rig_last"]=record
	var debit:="电芯不扣" if f.energy==0 else "电芯 −%d"%f.energy
	return {"type":"tide_machine","message":"夜净架：%s，%s。瓶%s mL，转%s mL。"%[NOTES[status],debit,ml(n),ml(f.converted_ul)]}
static func ml(n:int)->String:
	if n%1000==0:return str(n/1000)
	return "%d.%03d"%[n/1000,n%1000]

