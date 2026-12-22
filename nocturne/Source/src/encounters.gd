extends RefCounted
## NOCTURNE. Walk-ins only. No game state, engine RNG, wall clock, or inventory reads.
## The caller alone creates lots/UIDs, checks funds, writes receipts, and advances.
## A scheduled visit or tutorial is NOT a walk-in and must not use these functions.
const CATS := ["water","repair","archive","cargo","daily","produce","electronics","voucher"]
const EVENT_BP := 6750
const CAT_BONUS := 42
const DISPLAY_BONUS := 58
const UNIQUE_LIMIT := 5
const BUDGET_BONUS := 850
const DAILY_FLOW_VERSION := 1
const ADJACENT_POLICY_V1 := "ordinary-adjacent-v1"
# Proposed cohort token. Absent in NDR1 and every pre-existing save.
const CANONICAL_ROSTER_V1 := "cn02-v1"
const CANONICAL_BUYER_BP := 1500

static func _r(key:String,axis:String,n:int)->int:
	return (key+":"+axis).sha256_text().substr(0,7).hex_to_int()%maxi(n,1)

# Separate from actual visitor, title, market and story random streams.
# Adjacent days choose disjoint 1–2 versus 3–4 bands, with a seeded offset.
# Repeat opening and other actions never reroll the day's saved result.
static func daily_walkin_bonus(seed:int,day:int)->int:
	if day<1:return 0
	var phase:=_r("nocturne:flow:v1:%d"%seed,"phase",2)
	var band:=posmod(day+phase,2)
	return 1+2*band+_r("nocturne:flow:v1:%d:%d"%[seed,day],"band",2)

static func _bp(n:int,rate:int)->int:
	return (n*rate+5000)/10000

static func _between(key:String,axis:String,x:Array)->int:
	return int(x[0])+_r(key,axis,int(x[1])-int(x[0])+1)

static func _pick(key:String,axis:String,pool:Dictionary)->String:
	var ids:Array=pool.keys()
	ids.sort()
	var total:=0
	for id in ids:total+=int(pool[id])
	if total<=0:return ""
	# Fixed quantile, never reroll every face when a single weight changes.
	var draw:=_r(key,axis,268435456)*total/268435456
	for id in ids:
		draw-=int(pool[id])
		if draw<0:return str(id)
	return ""

## Daily demand signal. A quiet day is meaningful. Adjacent active signals
## differ: alternate disjoint halves of a seed-specific permutation.
static func weather(seed:int,day:int)->String:
	var k:="n11:%d:%d"%[seed,day]
	if _r(k,"quiet",10000)>=EVENT_BP:return ""
	var stride:=1+2*_r("n11:%d"%seed,"stride",4)
	var start:=_r("n11:%d"%seed,"start",8)
	# Mix the days within disjoint halves to avoid the same category twice.
	var phase:=posmod(day,2)
	var slot:=_r(k,"demand",4)
	return str(CATS[(start+stride*(slot*2+phase))%8])

static func _interest(c:Dictionary,ec:String,display:Array,bond:int)->int:
	var w:=100+bond*7
	for cat in c.need:
		if cat==ec:w+=CAT_BONUS
		if cat in display:w+=DISPLAY_BONUS
	return maxi(1,int(c.get("weight",1))*maxi(30,w))

static func _catalogue(defs:Dictionary,ctx:Dictionary,offering:bool)->Array:
	var ids:Array=[]
	var eligible:Array=ctx.get("eligible",[])
	var supply:Array=ctx.get("supply",[])
	for id in defs:
		if not eligible.is_empty() and id not in eligible:continue
		if offering and not supply.is_empty() and id not in supply:continue
		ids.append(id)
	ids.sort()
	return ids

## Prebook opposite directions at two random seats in a three-seat block.
## The third is a coin toss. Avoid five sellers / five buyers AND rigid ABAB.
## Scheduled visitors may preempt a seat; there is no attempt to force sales.
static func _is_offer(seed:int,day:int,slot:int,key:String)->bool:
	var block:="n11:%d:%d:block:%d"%[seed,day,(slot-1)/3]
	var offer_seat:=_r(block,"seller",3)
	var buy_seat:=(offer_seat+1+_r(block,"buyer",2))%3
	var seat:=(slot-1)%3
	if seat==offer_seat:return true
	if seat==buy_seat:return false
	return _r(key,"walkin",10000)<4700

# Read only the next slot's existing base direction. Does not generate a visit.
static func ordinary_offer_slot(seed:int,day:int,slot:int)->bool:
	return _is_offer(seed,day,slot,"n11:%d:%d:%d"%[seed,day,slot])

# This option is only accepted from a trusted Core caller. Never derive it from
# seed, UI, day, launch_guidance, an imported name or an old customer's bond.
# Missing token means the historical ordinary roster. No row enters the legacy
# profile picker or story because its type is different and old picker excludes it.
static func _canonical_buyer(key:String,customers:Dictionary,ids:Array,ctx:Dictionary)->String:
	if ctx.get("npc_roster","")!=CANONICAL_ROSTER_V1:return ""
	if _r(key,"canonical-buyer:admission:v1",10000)>=CANONICAL_BUYER_BP:return ""
	var eligible:Array[String]=[]
	for npc in customers:
		var row:Dictionary=customers[npc]
		if row.get("role","")!="canonical_ordinary_v1":continue
		var data:Variant=row.get("canonical_ordinary")
		if not data is Dictionary:continue
		var wishes:Variant=data.get("wishes")
		var cap:Variant=data.get("cap")
		if not wishes is Array or wishes.size()!=2 or wishes[0]==wishes[1] or not wishes[0] in ids or not wishes[1] in ids:continue
		if not cap is Array or cap.size()!=2 or int(cap[0])<1 or int(cap[1])<int(cap[0]) or int(cap[1])>3:continue
		eligible.append(str(npc))
	if eligible.is_empty():return ""
	eligible.sort()
	return eligible[_r(key,"canonical-buyer:profile:v1",eligible.size())]

# All replacement pools are existing and legal0. There must be at least one
# primary SKU with a genuine ordinary source. The rest of an ordinary run is
# not filtered, and the player's inventory was never an input.
static func _adjacent_has_primary(defs:Dictionary,ids:Array,needs:Array,sources:Array)->bool:
	for id in ids:
		if defs[id].category in needs and id in sources:return true
	return false

static func _adjacent_alternative(key:String,groups:Dictionary,customers:Dictionary,defs:Dictionary,ids:Array,old_npc:String,sources:Array)->String:
	var filtered:Dictionary={}
	var scores:Dictionary={}
	for faction in groups:
		for candidate in groups[faction]:
			if candidate==old_npc or not _adjacent_has_primary(defs,ids,customers[candidate].need,sources):continue
			if not filtered.has(faction):filtered[faction]={}
			var score:int=groups[faction][candidate]
			filtered[faction][candidate]=score
			scores[faction]=int(scores.get(faction,0))+score
	var team:=_pick(key,"adjacent:v1:team",scores)
	return "" if team.is_empty() else _pick(key,"adjacent:v1:profile",filtered[team])

static func roll(seed:int,day:int,slot:int,customers:Dictionary,defs:Dictionary,ctx:Dictionary={})->Dictionary:
	if day<1 or slot<1:return {}
	var key:="n11:%d:%d:%d"%[seed,day,slot]
	var ec:=weather(seed,day)
	var offering:=_is_offer(seed,day,slot,key)
	var ids:=_catalogue(defs,ctx,offering)
	if ids.is_empty():return {}
	var display:Array=ctx.get("display_tags",[])
	var bonds:Dictionary=ctx.get("bond",{})
	var groups:Dictionary={}
	var scores:Dictionary={}
	var categories:Dictionary={}
	for id in ids:categories[defs[id].category]=true
	for id in customers:
		var c:Dictionary=customers[id]
		if c.get("tutorial",false) or c.get("role","regular")!="regular":continue
		var compatible:=false
		for cat in c.need:
			if categories.has(cat):compatible=true
		if not compatible:continue
		var faction:=str(c.faction)
		var score:=_interest(c,ec,display,clampi(int(bonds.get(id,0)),-5,5))
		if not groups.has(faction):groups[faction]={}
		groups[faction][id]=score
		scores[faction]=int(scores.get(faction,0))+score
	var team:=_pick(key,"team",scores)
	if team.is_empty():return {}
	var npc:=_pick(key,"profile",groups[team])
	var canonical:=""
	if not offering:canonical=_canonical_buyer(key,customers,ids,ctx)
	var adjacent_legal_pool:=false
	if not canonical.is_empty():npc=canonical
	else:
		var prior:Dictionary=ctx.get("prior_ordinary",{})
		var crossed_from_seller:bool=ctx.get("avoid_previous_seller_as_buyer",false)==true and not offering and prior.get("side")=="offers"
		if prior.get("npc")==npc and (prior.get("side")==("offers" if offering else "seeks") or crossed_from_seller):
			var lawful:=ids.filter(func(id):return defs[id].get("legal",-1)==0)
			var sources:Array=ctx.get("supply",[])
			var different:=_adjacent_alternative(key,groups,customers,defs,lawful,npc,sources)
			if not different.is_empty():
				npc=different
				ids=lawful
				adjacent_legal_pool=true
	var client:Dictionary=customers[npc]
	var bond:=clampi(int(bonds.get(npc,0)),-5,5)
	var needs:Array=client.need.duplicate()
	var main:Dictionary={}
	var extras:Dictionary={}
	for id in ids:
		var d:Dictionary=defs[id]
		var cat:=str(d.category)
		if cat in needs:
			var wt:=132 if cat==needs[0] else 96
			if cat==ec:wt+=(-34 if offering else 85)
			if not offering and cat in display:wt+=63
			if int(d.get("rarity",1))>2:wt=wt*3/4
			main[id]=wt
			extras[id]=84
		elif not offering:
			for tag in d.get("tags",[]):
				if tag in needs:
					extras[id]=35
					break
	var want:=_pick(key,"main",main)
	if not canonical.is_empty():want=str(client.canonical_ordinary.wishes[0])
	if want.is_empty():return {}
	var wishes:Array=[want]
	var def:Dictionary=defs[want]
	var wallet:=0
	var cap:=1
	if not offering:
		if not canonical.is_empty():
			wishes=client.canonical_ordinary.wishes.duplicate()
		else:
			extras.erase(want)
			# A customer gives up to four concrete alternatives, not just 1 SKU.
			var limit:=mini(UNIQUE_LIMIT,2+_r(key,"breadth",4))
			while wishes.size()<limit and not extras.is_empty():
				var alt:=_pick(key,"also%d"%wishes.size(),extras)
				wishes.append(alt)
				extras.erase(alt)
		var base:=_between(key,"wallet",client.budget)
		var mod:=clampi(int(ctx.get("budget_bp",10000)),3500,22500)
		wallet=maxi(1,_bp(_bp(base,mod),10000+(BUDGET_BONUS if ec in needs else 0)))
		var qty:=_r(key,"qty",10000)
		cap=1 if qty<2400 else (2 if qty<7175 else 3)
		if not canonical.is_empty():cap=_between(key,"qty",client.canonical_ordinary.cap)
	var q:=_between(key,"quality",def.get("quality",[55,100]))
	var dur:=_between(key,"durability",def.get("durability",[60,100]))
	var counterfeit:=_r(key,"provenance",10000)<clampi(int(def.get("fake_bp",0)),0,10000)
	var answer:={"key":key,"npc":npc,"side":"offers" if offering else "seeks","want":want,
		"wishes":wishes,"need":needs,"budget":wallet,"cap":cap,"weather":ec,"bond":bond,
		"patience":clampi(int(client.get("patience",2))+(1 if bond>=3 else 0),1,4),
		"quality":q,"durability":dur,"fake":counterfeit,
		"ask_bp":clampi(6050+_r(key,"ask",3001)-bond*80+(380 if ec==def.category else 0),5500,9900),
		"taste_bp":clampi(9600+_r(key,"taste",2201)+bond*100,9000,12500)}
	if adjacent_legal_pool:answer["adjacent_legal_pool"]=true
	return answer

## Zero = reject, 10000 = preferred, 9200/8000 = substitutes.
static func match_bp(visit:Dictionary,def_id:String,defs:Dictionary,category_match:=false)->int:
	if not defs.has(def_id) or (not category_match and def_id not in visit.get("wishes",[])):return 0
	if visit.get("want","")==def_id:return 10000
	return 9200 if defs[def_id].category in visit.get("need",[]) else 8000

static func _result(ok:bool,code:String,price:int,left:int)->Dictionary:
	return {"ok":ok,"code":code,"price":price,"left":maxi(left,0)}

## For customer buying: shown_fair = uncapped fair * match_bp for each lot,
## summed over the selected basket. For customer selling: shown_fair = asking.
## A refused counter actually costs a round, whereas invalid UI data does not.
static func terms(visit:Dictionary,shown_fair:int,bid:int,round_:int=0)->Dictionary:
	var patience:=clampi(int(visit.get("patience",1)),1,4)
	var left:=patience-round_
	if shown_fair<1 or not visit.get("side","") in ["seeks","offers"]:return _result(false,"WRONG_ITEM",0,left)
	if round_<0 or left<=0:return _result(false,"QUOTE_EXHAUSTED",0,left)
	if bid<1 or bid>100000:return _result(false,"INVALID_PRICE",0,left)
	var selling:bool=visit.side=="seeks"
	if selling and bid>int(visit.budget):return _result(false,"OVER_BUDGET",0,left)
	var taste:=clampi(int(visit.get("taste_bp",10000)),9000,12500)
	var limit:int
	var counter:int
	if selling:
		limit=mini(int(visit.budget),maxi(1,_bp(shown_fair,taste+round_*150)))
		counter=mini(limit,maxi(1,_bp(shown_fair,9425+round_*200)))
		if bid<=limit:return _result(true,"QUOTE_ACCEPTED",bid,left-1)
	else:
		limit=maxi(1,_bp(shown_fair,clampi(19400-taste-round_*150,7600,9900)))
		counter=maxi(limit,_bp(shown_fair,9775-round_*225))
		if bid>=limit and bid<=shown_fair:return _result(true,"QUOTE_ACCEPTED",bid,left-1)
		if bid>shown_fair:return _result(false,"INVALID_PRICE",0,left)
	if left==1 and (round_>0 or (bid>shown_fair*14/10 if selling else bid<shown_fair*6/10)):
		return _result(true,"WALKED",0,0)
	return _result(true,"COUNTERED",counter,left-1)

