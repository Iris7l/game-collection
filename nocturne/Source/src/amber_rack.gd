extends RefCounted
## Original fictional rack: no recipe quantities, no default energy or valuation.
const WAIT:=2
const FRUIT:="sun_pear"
const SHELL:="bottled_water"
const RECEIPT_DEF:="amber_rack_lot" # An economic receipt type only; never a stock/catalog definition.
const BENCHMARK:="pear_jelly"
const SUBSTITUTE_BP:=9200

static func intent(v:Dictionary)->String:
	if v.get("side")!="seeks" or not v.has("key") or v.has("ticket") or v.get("commission",false):return ""
	var wishes:Array=v.get("wishes",[])
	if BENCHMARK in wishes:return BENCHMARK
	if "produce" in v.get("need",[]) and "glimmer_draught" in wishes:return "glimmer_draught"
	return ""

static func ticket_id(uid:String,d:int)->String:
	return "amber/%s/D%d"%[uid,d]

static func book(shell:Dictionary,fruit:Dictionary,d:int)->Dictionary:
	var vessel:=shell.duplicate(true)
	# The original shell is held on the rack, not duplicated in the physical grid.
	vessel.x=-1
	vessel.y=-1
	vessel.bay=0
	return {"id":ticket_id(vessel.uid,d),"vessel":vessel,"fruit_uid":fruit.uid,"sealed_day":d,
		"status":"sealed","processed":[],"ready_day":0}

static func apply_dawn(job:Dictionary,d:int,token:String)->Dictionary:
	var n:int=job.processed.size()
	if n>=WAIT:return {"ok":true}
	if d!=int(job.sealed_day)+n or token!="d%05d.sleep"%d:return {"ok":false}
	job.processed.append(token)
	if job.processed.size()==WAIT:
		job.status="mature"
		job.ready_day=d+1
		return {"ok":true,"event":{"type":"amber_mature","ticket":job.id,"uid":job.vessel.uid,
			"message":"琥珀封存批次已成熟；原瓶暂留架上，未报价。"}}
	return {"ok":true}

static func vessel_uid(job:Dictionary)->String:
	return str(job.get("vessel_uid",job.get("vessel",{}).get("uid","")))

static func mark_claim(job:Dictionary,item:Dictionary,d:int)->void:
	job.erase("vessel")
	job["vessel_uid"]=item.uid
	job["claimed_day"]=d
	job["claim_slot"]={"x":int(item.x),"y":int(item.y),"bay":int(item.bay),"turn":int(item.rot)}
	job.status="claimed"

static func valid(job:Variant,d:int)->bool:
	if not job is Dictionary or not job.get("processed") is Array:return false
	var claimed:bool=job.get("status") in ["claimed","sold"]
	if claimed:
		if job.has("vessel") or not job.get("vessel_uid") is String:return false
	else:
		if not job.get("vessel") is Dictionary or job.has("vessel_uid") or job.has("claimed_day") or job.has("claim_slot"):return false
		var v:Dictionary=job.vessel
		if not v.get("uid") is String or v.get("def")!=SHELL or v.get("scanned")!=true or v.get("fake")!=false:return false
		if v.get("x")!=-1 or v.get("y")!=-1 or v.get("bay")!=0 or v.has("pile"):return false
	var uid:=vessel_uid(job)
	if not job.get("fruit_uid") is String or job.fruit_uid==uid:return false
	var sealed:Variant=job.get("sealed_day")
	if not sealed is int or sealed<1 or sealed>d or job.get("id")!=ticket_id(uid,sealed):return false
	var completed:Array=job.processed
	if completed.size()!=mini(d-sealed,WAIT):return false
	for j in range(completed.size()):
		if completed[j]!="d%05d.sleep"%(sealed+j):return false
	var ripe:=completed.size()==WAIT
	if job.get("ready_day")!=((sealed+WAIT) if ripe else 0):return false
	if not claimed:return not job.has("sale") and job.get("status")==("mature" if ripe else "sealed")
	if not ripe or not job.get("claimed_day") is int or job.claimed_day<job.ready_day or job.claimed_day>d:return false
	var slot:Variant=job.get("claim_slot")
	if not slot is Dictionary or slot.size()!=4:return false
	for k in ["x","y","bay","turn"]:
		if not slot.get(k) is int or slot[k]<0:return false
	if job.status!="sold":return not job.has("sale")
	var r:Variant=job.get("sale")
	return r is Dictionary and r.get("kind")=="amber" and r.get("def")==RECEIPT_DEF and r.get("direction")=="sell" and r.get("uid")==uid and r.get("ticket")==job.id and r.get("npc") is String and r.get("visit") is String and r.get("basis") in [BENCHMARK,"glimmer_draught"] and r.get("day") is int and r.day>=job.claimed_day and r.day<=d and r.visit.begins_with("d%03d.v"%r.day) and r.get("credits") is int and r.credits>0 and r.get("buyer_opening") is int and r.get("buyer_closing") is int and r.buyer_closing>=0 and r.buyer_opening==r.buyer_closing+r.credits

static func public_view(job:Dictionary)->Dictionary:
	if job.is_empty():return {}
	var out:={"ticket":job.id,"vessel_uid":vessel_uid(job),"status":job.status,
		"sealed_day":job.sealed_day,"processed":job.processed.duplicate(),"ready_day":job.ready_day,
		"remaining":WAIT-job.processed.size(),"for_sale":false}
	if job.status in ["claimed","sold"]:
		out["claimed_day"]=job.claimed_day
		out["claim_slot"]=job.claim_slot.duplicate()
	if job.status=="sold":out["sale"]=job.sale.duplicate()
	return out
