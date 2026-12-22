extends RefCounted
const Street=preload("res://src/borough.gd")
const Harbor=preload("res://src/harbor.gd")
## Deterministic game state. No scene, time, signal, or filesystem dependencies.
const Encounters=preload("res://src/encounters.gd")
const TradeGroups=preload("res://src/counter_trade_groups.gd")
const PANTRY_POLICY:="pantry-food-v1"
const PANTRY_GROUP:="pantry_food"
const WORKSHOP_POLICY:="workshop-fittings-v1"
const WORKSHOP_GROUP:="workshop_fittings"
const WORKSHOP_BUYER:="radio_refitter"
const WORKSHOP_SKUS:=["brass_dial","line_harness"]
const CARGO_SHELLS_GROUP:="cargo_shells"
const CARGO_SHELLS_POLICY:="cargo-shells-v1"
const CARGO_SHELLS_BUYER:="pier_porter"
const CARGO_SHELLS_SKUS:=["cargo_case","insulated_case"]
const CaseRack=preload("res://src/case_rack.gd")
const Portable=preload("res://src/portable_case.gd")
const Kit=preload("res://src/water_rig.gd")
const DryBridge=preload("res://src/dry_bridge.gd")
const Amber=preload("res://src/amber_rack.gd")
const WF1=preload("res://src/wf1_sample.gd")
const WF2=preload("res://src/wf2_witness.gd")
const Folio=preload("res://src/folio_dock.gd")
const AppraisalFee=preload("res://src/folio_fee_proposal.gd")
const DESK_BOOK_COST:=18
const SW=8
const SH=4
const VERSION=1
const District=preload("res://src/district.gd")
const Grid=preload("res://src/inventory_grid.gd")
const Tickets=preload("res://src/tickets.gd")
const Property=preload("res://src/property.gd")
const Wholesale=preload("res://src/wholesale.gd")
const Equipment=preload("res://src/equipment_vendor.gd")
const Staple=preload("res://src/staple_counter.gd")
const Second=preload("res://src/second_bottle.gd")
const Registry=preload("res://src/content_registry.gd")
const Care=preload("res://src/care_registry.gd")
const FoldCase=preload("res://src/fold_case.gd")
const PortraitFolio=preload("res://src/portrait_folio_rules.gd")
const CivicReview=preload("res://src/civic_review_c2.gd")
const CivicCopy=preload("res://src/civic_counter_copy.gd")
const ArchiveStaff=preload("res://src/archive_staff.gd")
const CounterCourier=preload("res://src/counter_courier.gd")
const ShopPermit=preload("res://src/shop_permit.gd")
const Familiar=preload("res://src/familiar_return.gd")
const ReceiptJournal=preload("res://src/longgame.gd")
const ADV_PATHS={"ops":"res://src/operations.gd","rats":"res://src/husbandry.gd","lore":"res://src/consequences.gd","life":"res://src/lifecycle.gd","industry":"res://src/industries.gd","visits":"res://src/visits.gd","bulletin":"res://src/event_board.gd","longgame":"res://src/longgame.gd"}
const PREFIXES={"ops_":"ops","rat_":"rats","lore_":"lore","market_":"market","life_":"life","ind_":"industry","visit_":"visits","ticket_":"tickets","loan_":"loan","event_":"bulletin","long_":"longgame"}
const NPC_NAMES={"lu_ning":"陆宁", "wen_zhou":"温舟", "mi_su":"米粟","zhu_li":"祝黎", "tide_tech":"潮务技师", "loom_runner":"缆织跑单员", "quay_broker":"码头经纪"}
var catalog:Dictionary
var state:Dictionary={}
var _portable_window:Dictionary={}
var _portable_epoch:int=0
var _civic_copy_session:Dictionary={}
var params:Dictionary
var item_defs:Dictionary
var trade_group_rules:Dictionary={}
var trade_group_defs:Dictionary={}
var workshop_group_ready:=false
var cargo_shells_ready:=false
var difficulties:Dictionary
var professions:Dictionary
var customers:Dictionary
var adv_modules:Dictionary={}
var careers_script:Script
var registry_def:Dictionary=Registry.load_definition()
var care_def:Dictionary=Care.load_definition()

func _init(content:Dictionary={}) -> void:
	catalog=content.duplicate(true)
	item_defs=_keyed(catalog.get("items",{}))
	trade_group_rules=catalog.get("counter_trade_groups",{})
	var grouping:=TradeGroups.prepare_catalog(item_defs,trade_group_rules)
	if grouping.ok:
		trade_group_defs=grouping.definitions
		var addition:=_pantry_overlay(trade_group_rules)
		if not addition.is_empty():
			var qualified:=TradeGroups.prepare_catalog(item_defs,addition)
			if qualified.ok:
				trade_group_rules=addition
				trade_group_defs=qualified.definitions
		var fittings:=_workshop_overlay(trade_group_rules)
		if not fittings.is_empty():
			var classified:=TradeGroups.prepare_catalog(item_defs,fittings)
			if classified.ok:
				trade_group_rules=fittings
				trade_group_defs=classified.definitions
				workshop_group_ready=true
		var shells:=_cargo_shells_overlay(trade_group_rules)
		if not shells.is_empty():
			var validated_shells:=TradeGroups.prepare_catalog(item_defs,shells)
			if validated_shells.ok:
				trade_group_rules=shells
				trade_group_defs=validated_shells.definitions
				cargo_shells_ready=true
	difficulties=_keyed(catalog.get("difficulty",{}))
	professions=_keyed(catalog.get("professions",{}))
	customers=_keyed(catalog.get("customers",{}))
	params=catalog.get("economy",{})
	if ResourceLoader.exists("res://src/careers.gd"): careers_script=load("res://src/careers.gd")
	for key in ADV_PATHS:
		var path:String=ADV_PATHS[key]
		if ResourceLoader.exists(path):
			var candidate:Script=load(path)
			if candidate and candidate.can_instantiate() and candidate.has_method("init"):
				adv_modules[key]=candidate

static func _keyed(v:Variant) -> Dictionary:
	if v is Dictionary: return v
	var out:Dictionary={}
	if v is Array:
		for a in v:
			if a is Dictionary and a.has("id"): out[str(a.id)]=a
	return out

func start(seed:int, profession:String="broker", difficulty:String="normal",traits:Array=[],custom:Dictionary={},strict_day:bool=false,free_trade:bool=false,guided_intro:bool=false,dry_pilot:bool=false,launch_guidance:String="") -> Dictionary:
	# Absent marker means a legacy API caller, never an inferred player choice.
	if launch_guidance!="" and (not strict_day or not launch_guidance in ["free","day1_only"] or guided_intro!=(launch_guidance=="day1_only") or free_trade!=(launch_guidance=="free")):
		return _no("BAD_GUIDANCE")
	var req=["memory_tape","ration_pack"]
	for id in req:
		if not item_defs.has(id): return _no("CATALOG_MISSING")
	var p:Dictionary=professions.get(profession,{})
	var d:Dictionary=difficulties.get(difficulty,{})
	if difficulty=="standard" and not difficulties.has(difficulty):
		difficulty="normal"
		d=difficulties.get(difficulty,{})
	var plan:Dictionary={}
	var setup:Dictionary={}
	if careers_script and catalog.has("careers") and catalog.has("start_rules"):
		plan=careers_script.prepare(catalog,profession,difficulty,traits,custom)
		if not plan.get("ok",false): return _no(str(plan.get("code","BAD_SETUP")))
		setup=plan.setup
		profession=str(plan.career)
		difficulty=str(plan.preset)
		if plan.has("entry"): plan.erase("entry")
		plan.erase("summary")
	else:
		if (not professions.is_empty() and p.is_empty()) or (not difficulties.is_empty() and d.is_empty()): return _no("BAD_SETUP")
	var init_cash:=int(setup.get("cash",_bp(int(d.get("starting_cash",p.get("starting_cash",p.get("cash",320)))),int(d.get("start_bp",10000)))))
	_portable_window={}
	_civic_copy_session.clear()
	state={"schema":VERSION,"seed":seed,"rng":posmod(seed,2147483646)+1,"rev":1,"day":1,"phase":"open","cash":init_cash,
		"profession":profession,"difficulty":difficulty,"due_day":int(setup.get("first_rent_day",d.get("first_rent_day",params.get("week",7)))),
		"rent":int(setup.get("rent",d.get("base_rent",d.get("rent",104)))),"arrears":0,"misses":0,"visits_left":_visits({"start_plan":plan}),
		"serial":0,"visit":{},"items":[],"receipts":[],"ledger":_ledger(init_cash),"market":{},
		"reputation":int(setup.get("reputation",0)),"callback":"","memory_uid":"","memory_status":"","settlement":{},"last_closed":0}
	state["start_plan"]=plan
	state["kennel"]=false
	state["edition"]=4
	state["strict_day"]=strict_day
	state["free_trade"]=free_trade
	# A new explicit route can graduate, but callers of the old 7-arg API retain
	# prepatch behavior. The UI passes guided_intro separately from free_trade.
	state["guided_intro"]=guided_intro
	if launch_guidance!="":state["launch_guidance"]=launch_guidance
	# start() alone is creation. restore() must not infer this from old free saves.
	if launch_guidance=="free":
		state["npc_roster"]=Encounters.CANONICAL_ROSTER_V1
		if trade_group_rules.get("groups",{}).has(PANTRY_GROUP):state["pantry_demand_policy"]=PANTRY_POLICY
		state["ordinary_repeat_policy"]=Encounters.ADJACENT_POLICY_V1
	state["folio"]=false
	if dry_pilot and strict_day and free_trade:
		state["dry"]=DryBridge.create(seed,1)
	state["bond"]={}
	state["day_effects"]={}
	state["display"]=[]
	state["exp"]=_new_exp(seed,1,setup)
	# Only start() may enroll a newly created one-day guided campaign.
	if launch_guidance=="day1_only" and strict_day and _has_phase_model(state):
		state["guided_walkin_enrollment"]=GUIDED_WALKIN_ENROLLMENT_V1
	# Only an explicit new strict free game can opt in; restore never adds it.
	if _canonical_roster(state) and _has_phase_model(state) and workshop_group_ready:
		state["workshop_demand_policy"]=WORKSHOP_POLICY
	# Creation only. Never infer this opt-in from an imported seed or ordinary visit.
	if _canonical_roster(state) and _has_phase_model(state) and cargo_shells_ready:
		state["cargo_shells_policy"]=CARGO_SHELLS_POLICY
	state["bays"]=clampi(int(setup.get("bays",1)),1,3)
	if strict_day and _has_phase_model(state):
		state.phase="settled"
		state.visits_left=0
		_begin_daily_walkins(state)
		# Only a successful explicit new free campaign starts this optional policy chain.
		if state.day==1 and state.last_closed==0 and _neighbor_day_eligible(state):
			state[ORDINARY_NEIGHBOR_DAY_V1]=1
	else:
		_prepare_life_for(state,"open")
	_tick_visits(state)
	for id in item_defs:
		state.market[id]=clampi(int(setup.get("market_bp",{}).get(str(item_defs[id].get("category","")),10000)),int(params.get("market_min_bp",7200)),int(params.get("market_max_bp",13400)))
	var starters:Array=setup.get("stock",p.get("items",[])).duplicate()
	if setup.is_empty() and not "ration_pack" in starters: starters.append("ration_pack")
	for item_id in starters:
		if not item_defs.has(item_id): continue
		var item:=_make(state,item_id,82,false)
		if not _allocate(state,item): continue
		item.known=true
		item.scanned=true
		state.items.append(item)
	if state.phase=="open": _spawn(state,1)
	return _yes("NEW_GAME",[])

func _setup(s:Dictionary) -> Dictionary:
	return s.get("start_plan",{}).get("setup",{})

func _legacy_visits(s:Dictionary={}) -> int:
	return clampi(int(_setup(s).get("visits_per_day",params.get("visits_per_day",5)))+int(s.get("day_effects",{}).get("guest_referral",0))+int(s.get("day_effects",{}).get("display_bonus",0)),3,12)

const GUIDED_WALKIN_ENROLLMENT_V1 := "day1-then-ordinary-v1"

func _guided_walkin_enrolled(s:Dictionary)->bool:
	return s.get("guided_walkin_enrollment","")==GUIDED_WALKIN_ENROLLMENT_V1 and s.get("launch_guidance","")=="day1_only" and s.get("strict_day")==true and s.has("exp") and _has_phase_model(s)

func _eligible_daily_walkins(s:Dictionary)->bool:
	if s.get("strict_day")!=true or s.get("free_trade")!=true or s.get("guided_intro")!=false:return false
	if s.get("launch_guidance","")=="free":return true
	# First generated after the completed first unguided shift, not on open/restore.
	return _guided_walkin_enrolled(s) and int(s.get("day",0))>=3 and int(s.get("last_closed",0))>=2

# Version 1/unstamped saves keep the existing count for their current day.
# V2 only affects freshly created days. Its explicit count seed domain never
# enters visit content, identity, NPC bonds, serial allocation, or appointment time.
const WALKIN_COUNT_V2 := 2
# Optional calendar-day lease on the new-start neighbor rule, NOT a new count version.
const ORDINARY_NEIGHBOR_DAY_V1 := "ordinary_neighbor_day_v1"
const WALKIN_COUNT_DOMAIN_V2 := "nocturne:daily-ordinary-count:v2:"

func _walkin_quantity_v2(seed:int,day:int)->int:
	if day<1:return 0
	var count_seed:String=WALKIN_COUNT_DOMAIN_V2+str(seed)+":day:"+str(day)
	var draw:int=count_seed.sha256_text().left(7).hex_to_int()%10000
	if draw<1200:return 2
	if draw<3300:return 3
	if draw<6600:return 4
	if draw<8700:return 5
	return 6

func _begin_daily_walkins(s:Dictionary)->void:
	if s.get("phase","")=="lost" or not _eligible_daily_walkins(s) or not _has_phase_model(s):
		s.erase("walkin_day")
		return
	s.walkin_day={"version":WALKIN_COUNT_V2,"day":int(s.day),
		"bonus":_walkin_quantity_v2(int(s.seed),int(s.day))}

func _neighbor_day_eligible(s:Dictionary)->bool:
	var day:int=int(s.get("day",0))
	if day<1 or s.get("phase","")=="lost" or not _canonical_roster(s) or not _adjacent_policy(s):return false
	var stamp:Variant=s.get("walkin_day",{})
	return stamp is Dictionary and stamp.get("version")==WALKIN_COUNT_V2 and stamp.get("day")==day and _valid_daily_walkins(s)

func _neighbor_day_active(s:Dictionary)->bool:
	var note:Variant=s.get(ORDINARY_NEIGHBOR_DAY_V1)
	return _intlike(note) and int(note)==int(s.get("day",0)) and _neighbor_day_eligible(s)

func _carry_neighbor_day_after_real_dawn(s:Dictionary,closed_day:int,outcome:String)->void:
	# Never enroll a legacy free save at dawn. The chain requires the immediately
	# preceding actual day note. Missing, invalid, stale or lost never reactivates.
	var note:Variant=s.get(ORDINARY_NEIGHBOR_DAY_V1)
	if not s.has(ORDINARY_NEIGHBOR_DAY_V1):return
	s.erase(ORDINARY_NEIGHBOR_DAY_V1)
	var today:int=int(s.get("day",0))
	if not _intlike(note) or int(note)!=closed_day or today!=closed_day+1:return
	if outcome=="settled" and int(s.get("last_closed",0))==closed_day and _neighbor_day_eligible(s):
		s[ORDINARY_NEIGHBOR_DAY_V1]=today

func _valid_daily_walkins(s:Dictionary)->bool:
	if not s.has("walkin_day"):return true
	if not _eligible_daily_walkins(s) or not _has_phase_model(s) or s.get("phase","")=="lost":return false
	var stamp:Variant=s.walkin_day
	if not stamp is Dictionary or stamp.size()!=3:return false
	if not _intlike(stamp.get("version")) or not _intlike(stamp.get("day")) or not _intlike(stamp.get("bonus")):return false
	if int(stamp.day)!=int(s.day) or int(stamp.day)<1:return false
	if int(stamp.version)==Encounters.DAILY_FLOW_VERSION:
		return int(stamp.bonus)==Encounters.daily_walkin_bonus(int(s.seed),int(s.day))
	if int(stamp.version)==WALKIN_COUNT_V2:
		return int(stamp.bonus)==_walkin_quantity_v2(int(s.seed),int(s.day))
	return false

func _visits(s:Dictionary={}) -> int:
	var core_slots:=_legacy_visits(s)
	var stamp:Dictionary=s.get("walkin_day",{})
	return mini(12,core_slots+int(stamp.get("bonus",0)))

func career_options() -> Dictionary:
	return careers_script.view(catalog) if careers_script and catalog.has("careers") else {}
func _ledger(opening:int) -> Dictionary:
	return {"opening":opening,"sales":0,"purchases":0,"fees":0,"rent":0,"closing":opening}
func _rand(s:Dictionary,m:int) -> int:
	s.rng=(int(s.rng)*48271)%2147483647
	return int(s.rng)%m
func _make(s:Dictionary,id:String,q:int,fake:bool) -> Dictionary:
	s.serial+=1
	var d:Dictionary=item_defs[id]
	return {"uid":"i%07d"%s.serial,"def":id,"x":-1,"y":-1,"bay":0,"rotated":false,"w":clampi(int(d.get("w",1)),1,SW),
		"h":clampi(int(d.get("h",1)),1,SH),"quality":q,"durability":clampi(q-2,40,100),"fake":fake,"known":false,"scanned":false,
		"provenance":"unknown","history":[]}

func _bp(amount:int,rate:int) -> int:
	return (amount*rate+5000)/10000

func _value(s:Dictionary,it:Dictionary) -> int:
	var d:Dictionary=item_defs[it.def]
	var condition:=int(params.get("tier_bp",5000))+int(it.quality)*int(params.get("quality_weight",35))+int(it.durability)*int(params.get("durability_weight",15))
	var honest:=10000 if not it.fake else int(params.get("fake_value_bp",2600))
	return maxi(1,_bp(_bp(_bp(int(d.base),condition),honest),_bp(int(s.market.get(it.def,10000)),int(_board_effects(s,str(d.get("category",""))).get("price_bp",10000)))))

func _spawn(s:Dictionary,seq:int) -> void:
	if s.visits_left<=0:
		s.visit={}
		return
	# A guided new run graduates after its first bill; old Dev.10 files lack
	# the marker and retain old behavior. Due scripted appointments still win.
	if bool(s.get("guided_intro",false)) and s.day>1:
		s.guided_intro=false
		s.free_trade=true
	# Additional seats are ordinary walk-ins only. Existing appointment
	# priority and appraisal slot eligibility remain in their original span.
	if seq<=_legacy_visits(s):
		var appointment:=_take_visit(s,seq)
		if not appointment.is_empty() and _set_special(s,seq,appointment): return
		if bool(s.get("free_trade",false)) and _spawn_commission(s,seq):return
	if bool(s.get("free_trade",false)) and _spawn_walkin(s,seq):return
	var offer:=seq%2==1
	var id:="ration_pack"
	var npc:="mi_su"
	if s.day==1:
		match seq:
			1: id="memory_tape"; npc="lu_ning"; offer=true
			2: id="memory_tape"; npc="wen_zhou"; offer=false
			3: id="ration_pack"; npc="mi_su"; offer=false
			4: id="bottled_water" if item_defs.has("bottled_water") else "ration_pack"; npc="cistern_keeper" if customers.has("cistern_keeper") else "tide_tech"; offer=true
			_: id="bottled_water" if item_defs.has("bottled_water") else "ration_pack"; npc="cistern_keeper" if customers.has("cistern_keeper") else "tide_tech"; offer=false
	else:
		var ids:=item_defs.keys()
		ids.sort()
		if offer: ids=ids.filter(_market_raw)
		id=_choose_market_item(s,ids,offer)
		npc=_select_regular(s)
		var needs:Array=customers.get(npc,{}).get("need",[]).duplicate()
		if not offer and not s.get("day_effects",{}).get("display_tags",[]).is_empty() and seq%3==0:
			needs=s.day_effects.display_tags.duplicate()
		var fits:Array=[]
		for k in ids:
			if item_defs[k].get("category","") in needs: fits.append(k)
		if not fits.is_empty(): id=_choose_market_item(s,fits,offer)
		if not offer and not s.items.is_empty() and seq==2:
			id=s.items[_rand(s,s.items.size())].def
	var item:Dictionary={}
	var price:int
	var budget:int
	if offer:
		var q:=57+_rand(s,42)
		var counterfeit:=_rand(s,10000)<int(item_defs[id].get("fake_bp",450))
		if s.day==1:
			counterfeit=false
			q=int(params.get("tutorial_quality",90))
		item=_make(s,id,q,counterfeit)
		if npc=="lu_ning":
			item.provenance="tide_archive"
			item.durability=int(params.get("tutorial_durability",90))
		var claimed:=item.duplicate()
		claimed.fake=false
		price=maxi(1,_bp(_value(s,claimed),int(params.get("buy_bp",7000))))
		budget=0
	else:
		var b:=int(item_defs[id].base)
		price=maxi(1,b*115/100)
		var range_:Array=customers.get(npc,{}).get("budget",[])
		var cap:=int(b*160/100)+12
		if range_.size()>=2:
			cap=int(range_[0])+_rand(s,maxi(1,int(range_[1])-int(range_[0])+1))
		if int(s.day)>=5 and str(item_defs[id].get("source",""))=="industry" and not _market_raw(id):
			for owned in s.items:
				if owned.def==id and owned.scanned and not owned.fake and int(owned.quality)>=62:
					cap=maxi(cap,int(b*115/100))
					break
		budget=maxi(1,_bp(cap,int(_setup(s).get("budget_bp",difficulties.get(s.difficulty,{}).get("budget_bp",10000)))))
		budget=maxi(1,_bp(budget,int(_board_effects(s,str(item_defs[id].get("category",""))).get("budget_bp",10000))))
		budget=maxi(budget,price+1)
	s.visit={"id":"d%03d.v%02d"%[s.day,seq],"npc":npc,"side":"offers" if offer else "seeks","want":id,
		"item":item,"quote":price,"round":0,"agreed":0,"budget":budget,"quote_uid":""}
	if npc=="lu_ning": s.memory_uid=item.uid

func _spawn_commission(s:Dictionary,seq:int)->bool:
	if not _appraisal_registered(s):return false
	# Optional, seed-stable add-on: 45% of days select one of the open slots.
	# A booked meeting retains priority; do not reroll if it took that slot.
	if int(s.day)<2:return false
	var key:="folio-client:v1:%d:%d"%[int(s.seed),int(s.day)]
	if (key+":chance").sha256_text().left(7).hex_to_int()%100>=45:return false
	if seq!=1+(key+":slot").sha256_text().left(7).hex_to_int()%maxi(1,_legacy_visits(s)):return false
	var candidate:Array=["memory_tape","relay_chip","wire_spool"]
	candidate=candidate.filter(func(id:String)->bool:return item_defs.has(id))
	if candidate.is_empty():return false
	var sku:String=candidate[(key+":sample").sha256_text().left(7).hex_to_int()%candidate.size()]
	var grade_q:=45+(key+":condition").sha256_text().left(7).hex_to_int()%56
	var imitation:=(key+":imitation").sha256_text().left(7).hex_to_int()%100<18
	var sample:=_make(s,sku,grade_q,imitation)
	# Reserve a sample serial in v.item, not in the player's goods.
	s.visit={"id":"d%03d.v%02d"%[int(s.day),seq],"key":key,"npc":"xu_kui","display":"徐葵",
		"side":"offers","want":sku,"item":sample,"extra":[],"asks":{},"quote":0,
		"round":0,"agreed":0,"budget":0,"quote_uid":"","quote_key":"","units":0,
		"cap":1,"wishes":[sku],"patience":3,"need":[str(item_defs[sku].category)],
		"bond":int(s.get("bond",{}).get("xu_kui",0)),
		"commission":true,"signatures":[]}
	var alternatives:Array=candidate.filter(func(id):return id!=sku)
	if not alternatives.is_empty() and (key+":g09-duo").sha256_text().left(7).hex_to_int()%100<55:
		var variant:String=alternatives[(key+":g09-second").sha256_text().left(7).hex_to_int()%alternatives.size()]
		var more_q:=45+(key+":g09-condition").sha256_text().left(7).hex_to_int()%56
		var more_fake:=(key+":g09-imitation").sha256_text().left(7).hex_to_int()%100<18
		var second:=_make(s,variant,more_q,more_fake)
		s.visit.extra=[second]
		s.visit.cap=2
		s.visit.g09={"origin":[{"uid":sample.uid,"def":sample.def,"piece":1},{"uid":second.uid,"def":second.def,"piece":2}],
			"tries":{sample.uid:[],second.uid:[]},"closed":{}}
	return true

## Commission order owns no merchandise. The extra original follows the
## existing receipt slot but has its own signatures and completed outcome.
func _commission_case(v:Dictionary)->Dictionary:
	var row:Variant=v.get("g09")
	return row if row is Dictionary else {}

func _commission_front(v:Dictionary)->Array:
	return [v.item]+v.extra if not v.get("item",{}).is_empty() else []

func _commission_foreign(v:Dictionary,id:String)->Dictionary:
	for lot in _commission_front(v):
		if lot.uid==id:return lot
	return {}

func _commission_sample_ok(raw:Dictionary,lot:Dictionary,seen:Dictionary)->bool:
	return _valid_item(lot) and lot.def in ["memory_tape","relay_chip","wire_spool"] and not lot.scanned and not lot.known and not lot.get("folio_judged",false) and not seen.has(lot.uid) and _uid_number(lot.uid)>0 and _uid_number(lot.uid)<=raw.serial and lot.x==-1 and lot.y==-1

func _commission_signatures_ok(signatures:Variant,limit:int)->bool:
	if not signatures is Array or signatures.size()>limit:return false
	var recs:={}
	for sig in signatures:
		if not sig is String or recs.has(sig):return false
		var parts:PackedStringArray=sig.split(":")
		if parts.size()!=2 or parts[0] not in AppraisalFee.GRADES or not parts[1].is_valid_int() or int(parts[1])<1 or int(parts[1])>AppraisalFee.MAX_ESTIMATE:return false
		recs[sig]=true
	return true

func _commission_origin(v:Dictionary,uid:String)->Dictionary:
	for line in _commission_case(v).get("origin",[]):
		if line.uid==uid:return line
	return {}

func _commission_finish(v:Dictionary,uid:String,fee:int)->int:
	var case_:=_commission_case(v)
	if case_.is_empty():return 0
	case_.closed[uid]={"fee":fee,"attempt":case_.tries[uid].size()}
	case_.tries.erase(uid)
	var remain:Array=_commission_front(v).filter(func(lot):return lot.uid!=uid)
	if not remain.is_empty():
		v.item=remain.pop_front()
		v.extra=remain
		v.want=v.item.def
		v.units=case_.closed.size()
		return remain.size()+1
	return 0

func _valid_commission_pair(raw:Dictionary,v:Dictionary,used:Dictionary)->bool:
	var work:=_commission_case(v)
	if work.is_empty() or not work.get("origin") is Array or work.origin.size()!=2 or not work.get("tries") is Dictionary or not work.get("closed") is Dictionary or work.closed.size()>1:return false
	if not v.get("signatures") is Array or not v.signatures.is_empty() or v.get("cap")!=2 or v.get("units")!=work.closed.size():return false
	if v.extra.size()!=1-work.closed.size() or work.tries.size()!=2-work.closed.size():return false
	var expected:={}
	var local:=used.duplicate()
	var positions:=0
	var first_serial:=0
	for original in work.origin:
		positions+=1
		if not original is Dictionary or not original.get("uid") is String or original.get("piece")!=positions or not original.get("def") in ["memory_tape","relay_chip","wire_spool"]:return false
		var nr:=_uid_number(original.uid)
		if nr<1 or nr>raw.serial or expected.has(original.uid) or used.has(original.uid):return false
		if positions==1:first_serial=nr
		else:
			if nr!=first_serial+1 or work.origin[0].def==original.def:return false
		expected[original.uid]=original
	for lot in _commission_front(v):
		if not lot is Dictionary or not _commission_sample_ok(raw,lot,local) or not expected.has(lot.uid) or expected[lot.uid].def!=lot.def or work.closed.has(lot.uid):return false
		if not work.tries.has(lot.uid) or not _commission_signatures_ok(work.tries[lot.uid],AppraisalFee.MAX_ATTEMPTS-1):return false
		local[lot.uid]=true
	for id in work.closed:
		if not expected.has(id) or local.has(id) or work.tries.has(id):return false
		var r:Variant=work.closed[id]
		if not r is Dictionary or not _intlike(r.get("fee")) or not _intlike(r.get("attempt")) or int(r.fee)<0 or int(r.fee)>AppraisalFee.MAX_FEE or int(r.attempt)<1 or int(r.attempt)>AppraisalFee.MAX_ATTEMPTS:return false
		if int(r.fee)==0 and int(r.attempt)!=AppraisalFee.MAX_ATTEMPTS:return false
	return v.want==v.item.def

func _active_commission_receipts(v:Dictionary,receipts:Array)->bool:
	var work:=_commission_case(v)
	if work.is_empty():return true
	var counted:={}
	for x in receipts:
		if x.visit!=v.id:continue
		var line:=_commission_origin(v,str(x.uid))
		if line.is_empty() or not work.closed.has(x.uid) or x.get("piece")!=line.piece or x.get("sku")!=line.def:return false
		var done:Dictionary=work.closed[x.uid]
		if x.fee!=done.fee or x.attempt!=done.attempt or x.get("remaining")!=1:return false
		counted[x.uid]=true
	for id in work.closed:
		if (int(work.closed[id].fee)>0)!=counted.has(id):return false
	return true

func _valid_commission(raw:Dictionary,v:Dictionary,seen:Dictionary)->bool:
	if not bool(raw.get("free_trade",false)) or int(raw.day)<2:return false
	if not v.get("commission") is bool or not v.commission or v.side!="offers" or v.npc!="xu_kui":return false
	if v.key!="folio-client:v1:%d:%d"%[int(raw.seed),int(raw.day)]:return false
	if v.quote!=0 or v.round!=0 or v.agreed!=0 or v.budget!=0 or not v.quote_uid.is_empty():return false
	if not v.extra is Array or not v.asks is Dictionary or not v.asks.is_empty():return false
	if v.has("g09"):return _valid_commission_pair(raw,v,seen)
	# Older in-progress F5s are permanently single-order. Never regenerate
	# samples or derive another object from an old seed during restore.
	if not v.extra.is_empty() or not _commission_signatures_ok(v.get("signatures"),AppraisalFee.MAX_ATTEMPTS-1):return false
	return _commission_sample_ok(raw,v.item,seen) and v.item.def==v.want

func _commission_apply(s:Dictionary,args:Dictionary)->Dictionary:
	var v:Dictionary=s.visit
	if s.phase!="open" or not v.get("commission",false) or str(args.get("visit",""))!=str(v.get("id","")):return _no("STALE_VISIT")
	var uid:=str(args.get("uid",""))
	var sample:=_commission_foreign(v,uid)
	if sample.is_empty():return _no("WRONG_ITEM")
	var order:=_commission_case(v)
	var signatures:Array=v.signatures if order.is_empty() else order.tries[uid]
	if not _intlike(args.get("estimate")) or not args.get("grade") is String:return _no("INVALID_PRICE")
	var estimate:=int(args.estimate)
	var grade:=str(args.grade)
	var signature:="%s:%d"%[grade,estimate]
	if signature in signatures:return _no("APPRAISAL_DUPLICATE")
	var outcome:=AppraisalFee.verdict(sample,_value(s,sample),signatures.size(),grade,estimate)
	if not outcome.consumed:return _no("INVALID_PRICE")
	signatures.append(signature)
	var fee:=int(outcome.fee)
	var receipt:={"kind":"appraisal","visit":str(v.id),"sku":str(sample.def),"uid":str(sample.uid),
		"fee":fee,"estimate":estimate,"attempt":int(outcome.attempts),"owner":"guest","retry":bool(outcome.retry),
		"bias":int(outcome.get("bias",0))}
	var remaining:=0
	if not order.is_empty():
		remaining=_commission_front(v).size()
		receipt["piece"]=_commission_origin(v,uid).piece
		if fee>0 or not outcome.retry:remaining=_commission_finish(v,uid,fee)
		receipt["remaining"]=remaining
	if fee>0:
		s.cash+=fee
		# Service revenue is not a sale or transfer of guest-owned property.
		s.ledger.sales+=fee
		s.ledger.closing=s.cash
		if not s.has("service_receipts"):s.service_receipts=[]
		s.service_receipts.append(receipt.duplicate(true))
		_adjust_bond(s,v.npc,1)
		if remaining==0:_advance(s)
		return _commit(s,"APPRAISAL_PAID",[receipt])
	if not outcome.retry:
		_adjust_bond(s,v.npc,-1)
		if remaining==0:_advance(s)
		return _commit(s,"APPRAISAL_WALKED",[receipt])
	return _commit(s,"APPRAISAL_RETRY",[receipt])


func _adjacent_policy(s:Dictionary)->bool:
	return s.get("ordinary_repeat_policy")==Encounters.ADJACENT_POLICY_V1 and _eligible_daily_walkins(s) and _has_phase_model(s)

func _prior_ordinary_slot(s:Dictionary,seq:int)->Dictionary:
	if seq<=1 or not _adjacent_policy(s):return {}
	# Read the real immediately preceding visit, not an imagined earlier draw.
	# A ticket, guided visit, special lane or closed shift breaks adjacency.
	var prior:Dictionary=s.visit
	if prior.get("key","")!="n11:%d:%d:%d"%[int(s.seed),int(s.day),seq-1] or prior.get("id","")!="d%03d.v%02d"%[int(s.day),seq-1]:return {}
	for field in ["ticket","commission","registry","second_bottle","courier","vendor","display","service","tier","provenance","line"]:
		if prior.has(field):return {}
	var npc:String=prior.get("npc","")
	if not customers.has(npc) or customers[npc].get("tutorial",false) or customers[npc].get("role","regular")!="regular":return {}
	var side:String=prior.get("side","")
	if not side in ["offers","seeks"]:return {}
	return {"npc":npc,"side":side}

func _prefer_distinct_ordinary_buyer(s:Dictionary,seq:int,prior:Dictionary,ctx:Dictionary,normal:Dictionary)->Dictionary:
	if not _neighbor_day_active(s):return normal
	if prior.get("side")!="offers" or normal.get("side")!="seeks" or prior.get("npc")!=normal.get("npc"):return normal
	if s.visit.has("trade_group") or _canonical_npc(str(normal.get("npc",""))) or not _group_for_roll(s,normal).is_empty():return normal
	# Keep the next slot independent of this identity under the old same-side guard.
	# Existing protected visits still pre-empt either slot using the original dispatcher.
	if int(s.visits_left)>1 and not Encounters.ordinary_offer_slot(int(s.seed),int(s.day),seq+1):return normal
	var alternate_ctx:Dictionary=ctx.duplicate()
	alternate_ctx["avoid_previous_seller_as_buyer"]=true
	var alternative:Dictionary=Encounters.roll(s.seed,s.day,seq,customers,item_defs,alternate_ctx)
	if alternative.is_empty() or alternative.get("key")!=normal.get("key") or alternative.get("side")!="seeks":return normal
	if alternative.get("npc")==normal.get("npc") or not alternative.get("adjacent_legal_pool",false) or _canonical_npc(str(alternative.get("npc",""))):return normal
	if alternative.get("cap")!=normal.get("cap") or alternative.get("weather")!=normal.get("weather"):return normal
	alternative.id=normal.id
	if not _group_for_roll(s,alternative).is_empty():return normal
	var supply:Array=ctx.get("supply",[])
	if not alternative.want in supply:return normal
	var eligible:Array=[]
	for sku in alternative.wishes:
		if sku in supply and item_defs.get(sku,{}).get("legal",-1)==0 and not sku in eligible and Encounters.match_bp(alternative,sku,item_defs)>0:
			eligible.append(sku)
	return alternative if eligible.size()>=2 else normal

func _spawn_walkin(s:Dictionary,seq:int)->bool:
	var raw:=item_defs.keys().filter(_market_raw)
	if raw.is_empty():return false
	var ctx:={"display_tags":s.get("day_effects",{}).get("display_tags",[]),"bond":s.get("bond",{}),"supply":raw,
		"budget_bp":int(_setup(s).get("budget_bp",difficulties.get(s.difficulty,{}).get("budget_bp",10000)))}
	# _spawn calls this after due tickets and commissioned appraisal, never for them.
	if _canonical_roster(s):ctx["npc_roster"]=Encounters.CANONICAL_ROSTER_V1
	var prior:=_prior_ordinary_slot(s,seq)
	if not prior.is_empty():ctx["prior_ordinary"]=prior
	var booked:=_tide_callback(s)
	var pool:=customers
	if not booked.is_empty():
		pool={booked:customers[booked]}
		ctx.erase("npc_roster")
		ctx.erase("prior_ordinary")
	var v:=Encounters.roll(s.seed,s.day,seq,pool,item_defs,ctx)
	if v.is_empty() and not booked.is_empty():
		booked=""
		v=Encounters.roll(s.seed,s.day,seq,customers,item_defs,ctx)
	if v.is_empty():return false
	v.id="d%03d.v%02d"%[s.day,seq]
	if booked.is_empty():v=_prefer_distinct_ordinary_buyer(s,seq,prior,ctx,v)
	elif s.tide_calls[booked].step==2:
		s.tide_calls[booked].step=3
		s.tide_calls[booked].day=s.day
	if s.get("street",{}).get("gone",{}).has(v.npc):
		for offset in range(1,81):
			var other:=Encounters.roll(s.seed+offset,s.day,seq,customers,item_defs,ctx)
			if not other.is_empty() and not _canonical_npc(other.npc) and not s.street.gone.has(other.npc):
				v=other
				v.id="d%03d.v%02d"%[s.day,seq]
				break
	var k:String=v.key
	v.item={}
	v.extra=[]
	v.asks={}
	v.agreed=0
	v.round=0
	v.quote_uid=""
	v.quote_key=""
	v.units=0
	v.quote=maxi(1,_bp(int(item_defs[v.want].base),11500))
	if v.side=="offers":
		var options:Array=[]
		for sku in raw:
			if sku==v.want or not item_defs[sku].category in v.need:continue
			if v.get("adjacent_legal_pool",false) and item_defs[sku].get("legal",-1)!=0:continue
			options.append(sku)
		options.sort()
		var count:=2+(k+":more").sha256_text().left(6).hex_to_int()%2
		v.cap=count
		for j in range(count):
			var id:String=v.want
			if j>0 and not options.is_empty():id=options[(k+":extra"+str(j)).sha256_text().left(6).hex_to_int()%options.size()]
			var d:Dictionary=item_defs[id]
			var q:int=v.quality
			var dur:int=v.durability
			var fake:bool=v.fake
			if j>0:
				var h:int=(k+":lot"+str(j)).sha256_text().left(7).hex_to_int()
				q=int(d.quality[0])+h%(int(d.quality[1])-int(d.quality[0])+1)
				dur=int(d.durability[0])+(h/113)%(int(d.durability[1])-int(d.durability[0])+1)
				fake=(h/23)%10000<int(d.get("fake_bp",0))
			var i:=_make(s,id,q,fake)
			i.durability=dur
			var claimed:=i.duplicate()
			claimed.fake=false
			v.asks[i.uid]=maxi(1,_bp(_value(s,claimed),int(v.ask_bp)))
			if j==0:v.item=i
			else:v.extra.append(i)
		v.quote=v.asks[v.item.uid]
	for f in ["quality","durability","fake","ask_bp","adjacent_legal_pool"]:v.erase(f)
	# A separate signed demand-style roll never rerolls identity, schedule, or budget.
	if s.get("strict_day",false):
		var request:=_group_for_roll(s,v)
		if not request.is_empty():v.trade_group=request
	if v.side=="seeks":
		var target:=_retail(s,v.want)
		var reserve:=500+(k+":margin").sha256_text().left(6).hex_to_int()%1101
		var low:=target+maxi(1,_bp(target,reserve))
		var high:=maxi(low,_bp(target,13500+8500*(int(v.cap)-1)))
		v.budget=clampi(int(v.budget),low,high)
		v.quote=target
	var rep:=Street.score(s,Street.group(v.npc))
	if absi(rep)>=10:v.patience=clampi(v.patience+signi(rep),1,4)
	s.visit=v
	return true

func _select_regular(s:Dictionary) -> String:
	var ids:=customers.keys()
	ids.sort()
	var total:=0
	for id in ids:
		if not customers[id].get("tutorial",false): total+=maxi(1,int(customers[id].get("weight",1)))
	if total<=0: return "zhu_li"
	var point:=_rand(s,total)
	for id in ids:
		if customers[id].get("tutorial",false): continue
		point-=maxi(1,int(customers[id].get("weight",1)))
		if point<0: return id
	return "zhu_li"

func _advance(s:Dictionary) -> void:
	if s.visit.get("side","") in ["wholesale","equipment","staple"] or s.visit.has("second_bottle") or s.visit.has("registry"):
		s.visit={}
		return
	s.visits_left-=1
	_spawn(s,_visits(s)-int(s.visits_left)+1)

func snapshot() -> Dictionary:
	return _plain_tree(state)

func _plain_tree(v:Variant) -> Variant:
	if v is Dictionary:
		var out:Dictionary={}
		for k in v: out[str(k)]=_plain_tree(v[k])
		return out
	if v is Array:
		var out:Array=[]
		for x in v: out.append(_plain_tree(x))
		return out
	if v is StringName: return str(v)
	if v is float and is_finite(v) and floor(v)==v and absf(v)<9007199254740992.0: return int(v)
	return v

func view() -> Dictionary:
	if state.is_empty(): return {}
	var v:Dictionary=state.duplicate(true)
	v.erase("guided_walkin_enrollment")
	v.erase(ORDINARY_NEIGHBOR_DAY_V1)
	v.erase("rng")
	v.erase("serial")
	v.erase("memory_uid")
	v.erase("appraisal_service")
	v["appraisal_paper"]=_appraisal_registration_view(state)
	v.erase(Portable.BANK)
	var portable_view:=public_portable_case()
	if not portable_view.is_empty():v["portable_case"]=portable_view
	v.erase("case_ledger")
	if state.has("case_ledger"):v["case_rack"]=public_case_rack()
	v.erase("fold_case")
	var fold:=FoldCase.projection(state)
	if not fold.is_empty():v["fold_slip"]=fold
	if v.has("amber"):v.amber=public_amber()
	# A filed ticket is a receipt, never a reservoir/input or a stock object.
	v.erase("amber_first_archive")
	var filed:Dictionary=_amber_first_archive(state)
	if not filed.is_empty():
		v["amber_archive_copy"]={"ticket":filed.job.id,"vessel_uid":Amber.vessel_uid(filed.job),"sale_day":filed.job.sale.day,"filed_day":filed.day,"paid":filed.job.sale.credits}
	v.erase("portrait_receipts")
	v.erase("portrait_corrections")
	v.erase("civic_review")
	var civic:=CivicReview.view(state)
	if not civic.is_empty():v["civic_review_case"]=civic
	v.erase(CivicCopy.KEY)
	if state.has(CivicCopy.KEY):
		var copy_ok:=_civic_copy_available(state)
		var copy_view:=CivicCopy.project(state,copy_ok,_civic_copy_session if copy_ok and _civic_copy_matches_host(state) else {})
		if not copy_view.is_empty():v["civic_copy"]=copy_view
	v.erase("staff_presence")
	v.erase("wf1_cup")
	v.erase("wf2_piece")
	v.erase("wf3_first")
	var staff:=ArchiveStaff.view(state)
	if not staff.is_empty():v["staff_desk"]=staff
	var notice:=PortraitFolio.read(state)
	if not notice.is_empty():v["portrait_folio"]=notice
	v.erase("counter_courier")
	var dispatch:=CounterCourier.view(state)
	if not dispatch.is_empty():v["courier_desk"]=dispatch
	v.erase("shop_license")
	v.erase("familiar_return")
	var familiar_paper:=public_familiar_return()
	if not familiar_paper.is_empty():v["familiar_desk"]=familiar_paper
	if state.has("shop_license"):
		v["shop_permit"]=ShopPermit.public_view(state,_permit_previous_ready(state))
	if v.has("dry"):
		v.dry=DryBridge.Dry.public_view(state.dry)
		v.dry["kit"]=Kit.public_view(state)
		v.dry["wf1"]=WF1.project(state)
		var chosen:Variant=WF2.archive(state).get("next_source",{}).get("uid","")
		if chosen!="":v.dry.wf1.titles=v.dry.wf1.titles.filter(func(t):return t==chosen)
		v.dry["wf2"]=WF2.project(state)
	v.rent_due=state.arrears if state.arrears else state.rent
	v.rent_in=maxi(0,int(state.due_day)-int(state.day))
	v.grid={"w":SW,"h":SH,"bays":int(state.get("bays",1))}
	v.exp=_exp_view(state)
	var lease:=_lease_choice(state)
	if not lease.is_empty():v["lease_choice"]=lease
	if v.exp.market.get("owner",false):
		v.rent_due=0
		v.rent_in=0
	elif Property.is_active(state.exp.get("loan",{})):
		v.rent_due=Property.payment(state.exp.loan)
		v.rent_in=maxi(0,int(state.exp.loan.loan.due)-int(state.day))
		v["rent_kind"]="分期"
	var counts:Dictionary={}
	for i in v.items:
		if i.has("pile"): counts[i.pile]=int(counts.get(i.pile,0))+1
		_redact(i,state)
	for i in v.items:
		if i.has("pile"):
			i["quantity"]=int(counts.get(i.pile,1))
			i["hidden_in_pile"]=i.uid!=i.pile
	if not v.visit.is_empty():
		if not v.visit.item.is_empty(): _redact(v.visit.item,state)
		for it in v.visit.get("extra",[]):_redact(it,state)
		v.visit.wish_names=[]
		var group:=_group_for_visit(state,state.visit)
		if group.is_empty():
			for i in v.visit.get("wishes",[v.visit.want]):
				if item_defs.has(i):v.visit.wish_names.append(item_defs[i].get("short",item_defs[i].name))
		else:
			var labels:Dictionary=trade_group_rules.groups[group]
			v.visit.group_request={"id":group,"zh":labels.label_zh,"en":labels.label_en}
			v.visit.erase("wishes")
			v.visit.erase("trade_group")
		v.visit.conversation_rounds=maxi(0,int(v.visit.get("patience",1))-int(v.visit.round))
		if v.visit.has("key"):v.visit.funds_hint=int(v.visit.budget)
		for hidden in ["budget","taste_bp","asks","key","signatures","g09","quote_water_basis"]:v.visit.erase(hidden)
		var amber_offer:=_amber_offer(state)
		if not amber_offer.is_empty():v.visit["amber_offer"]=amber_offer
		if v.visit.get("side","")==Familiar.SIDE:v.visit["quote"]=0
		v.visit["tide_line"]=_tide_line(state,str(v.visit.npc))
		v.visit.npc_name=v.visit.get("display",customers.get(v.visit.npc,{}).get("name",NPC_NAMES.get(v.visit.npc,v.visit.npc)))
		v.visit.want_name=item_defs.get(v.visit.want,{}).get("short",item_defs.get(v.visit.want,{}).get("name","预约事项")) if group.is_empty() else v.visit.group_request.zh
	return v

func _redact(i:Dictionary,s:Dictionary) -> void:
	var d:Dictionary=item_defs[i.def]
	var mark:int=posmod(int(str(i.uid).substr(1))*137+int(s.seed)*17,100)
	i.name=d.get("short",d.name)
	i.en=d.get("en",d.name)
	i.description=d.get("description", "")
	if WF1.licensed_title(i,int(s.day)):
		i.name="回潮液 · 浮穗来样"
		i.en="Return Condensate · Float-Sprig Sample"
		i.description="有供给凭签的单一来样。仅用夜间水台、真滤纹盒和已验空瓶采收。"
	i.erase("wf1_source")
	i.category=d.get("category", "")
	i.condition=("良好" if int(i.quality)>=76 else "磨损") if i.known else ""
	i.hint=("封印有二次处理痕迹" if mark < (70 if i.fake else 28) else "触点磨损与铭牌大致一致") if i.known else ""
	i.value=_value(s,i) if i.scanned else 0
	i.authenticity=("仿件" if i.fake else "真品") if i.scanned else ""
	if _amber_held(s,str(i.uid)):
		i.name="琥珀封存瓶"
		i.en="Sealed Amber"
		i.description="经架上成熟后领回的原瓶；仅能在符合意愿的柜台访客面前单独报价。"
		i.category="amber"
		i.value=0
		i.hint=""
	i.erase("quality")
	i.erase("durability")
	i.erase("fake")
	if not i.scanned: i.erase("provenance")

func public_amber()->Dictionary:
	var active:=Amber.public_view(state.get("amber",{}))
	if active.get("status")=="sold":
		active["can_file"]=_can_prepare(state) and not state.has("amber_first_archive") and not state.get("dry",{}).get("armed",true)
	return active

func _amber_first_archive(s:Dictionary)->Dictionary:
	var v:Variant=s.get("amber_first_archive")
	return v if v is Dictionary else {}

func _amber_titled_id(s:Dictionary,uid:String)->bool:
	var serial:=_uid_number(uid)
	return serial>0 and serial<=int(s.serial) and uid=="i%07d"%serial

func _amber_file(s:Dictionary,args:Dictionary)->Dictionary:
	if not s.get("strict_day",false) or not s.has("dry") or not _can_prepare(s) or s.dry.armed:return _no("AMBER_PREP")
	if s.has("amber_first_archive"):return _no("AMBER_ALREADY_FILED")
	var job:Dictionary=s.get("amber",{})
	if job.get("status")!="sold":return _no("AMBER_UNSOLD")
	if args.get("ticket")!=job.id or args.get("vessel_uid")!=Amber.vessel_uid(job):return _no("AMBER_TICKET")
	if not _intlike(args.get("paid")) or int(args.paid)!=int(job.sale.credits) or not _amber_consistent(s):return _no("AMBER_SALE_RECEIPT")
	# Archive only this immutable first settlement. Never modify a ledger or a stock row.
	s["amber_first_archive"]={"day":int(s.day),"job":job.duplicate(true)}
	s.erase("amber")
	return _commit(s,"AMBER_FILED",[{"type":"amber_filed","ticket":job.id,"uid":Amber.vessel_uid(job),"paid":job.sale.credits,"day":s.day}])

func _amber_held(s:Dictionary,uid:String)->bool:
	var job:Dictionary=s.get("amber",{})
	return job.get("status")=="claimed" and job.get("vessel_uid")==uid

func _amber_ticket_basis(job:Dictionary)->Dictionary:
	return {"ticket":job.id,"uid":Amber.vessel_uid(job)}

func _amber_offer(s:Dictionary)->Dictionary:
	var v:Dictionary=s.get("visit",{})
	var j:Dictionary=s.get("amber",{})
	if s.get("phase")!="open" or j.get("status")!="claimed" or int(v.get("units",0))>=int(v.get("cap",0)):return {}
	var motive:=Amber.intent(v)
	if motive.is_empty():return {}
	var anchor:Dictionary=item_defs.get(Amber.BENCHMARK,{})
	if anchor.is_empty():return {}
	var daily:=int(s.market.get(Amber.BENCHMARK,10000))
	var district:=int(_board_effects(s,str(anchor.category)).get("price_bp",10000))
	var own_fair:=_bp(_bp(_bp(int(anchor.base),daily),district),int(params.get("sell_bp",11600)))
	return {"basis":_amber_ticket_basis(j),"motive":motive,"fair":maxi(1,_bp(own_fair,Amber.SUBSTITUTE_BP))}

func _amber_desk(s:Dictionary,action:String,args:Dictionary,raw:Dictionary)->Dictionary:
	var j:Dictionary=s.amber
	var uid:=Amber.vessel_uid(j)
	if j.status=="sold":return _no("AMBER_ALREADY_SOLD")
	if raw.size()!=1 or not raw.get(uid) is Dictionary or not raw[uid].is_empty():return _no("AMBER_SINGLE")
	if args.get("amber_basis")!=_amber_ticket_basis(j):return _no("AMBER_STALE_TICKET")
	if not args.get("water_basis",{}) is Dictionary or not args.get("water_basis",{}).is_empty():return _no("STALE_WATER_BASIS")
	var offer:=_amber_offer(s)
	var v:Dictionary=s.visit
	if offer.is_empty():return _no("AMBER_NO_MATCH")
	var title:=_find(s,uid)
	if title.is_empty() or title.get("amber_ticket")!=j.id or not _is_sale(s,title):return _no("AMBER_CUSTODY")
	if action=="desk_quote":
		if not _intlike(args.get("price")) or int(args.price)<1 or int(args.price)>100000:return _no("INVALID_PRICE")
		var q:=Encounters.terms(v,int(offer.fair),int(args.price),int(v.round))
		if not q.ok:return _no(q.code)
		if q.code=="WALKED":
			_advance(s)
			return _commit(s,"WALKED")
		v.round+=1
		v.agreed=int(q.price)
		v.quote_key=uid
		v["quote_amber_ticket"]=j.id
		v.erase("quote_water_basis")
		return _commit(s,q.code,[{"price":v.agreed}])
	var signed:bool=v.agreed>0 and v.quote_key==uid and v.get("quote_amber_ticket")==j.id
	var total:=int(v.agreed) if signed else int(offer.fair)
	if total>int(v.budget):return _no("OVER_BUDGET")
	var rec:={"kind":"amber","uid":uid,"def":Amber.RECEIPT_DEF,"npc":v.npc,"direction":"sell","credits":total,
		"day":s.day,"ticket":j.id,"visit":v.id,"basis":offer.motive,"buyer_opening":v.budget,"buyer_closing":v.budget-total}
	s.items.erase(title)
	s.cash+=total
	s.ledger.sales+=total
	s.ledger.closing=s.cash
	v.budget-=total
	v.units+=1
	v.agreed=0
	v.quote_key=""
	v.erase("quote_amber_ticket")
	v.erase("quote_water_basis")
	j.status="sold"
	j["sale"]=rec.duplicate(true)
	s.receipts.append(rec.duplicate(true))
	# Retain the existing cap and original time slot schedule. No new prices,
	# market pulse, story rewards, contact memory or RNG calls.
	if int(v.units)>=int(v.cap) or int(v.budget)<=0:_advance(s)
	return _commit(s,"DESK_TRADED",[rec])

func _amber_consistent(s:Dictionary)->bool:
	var receipts:Array=s.receipts.filter(func(r):return r.get("kind")=="amber" or r.get("def")==Amber.RECEIPT_DEF)
	var expected:Array=[]
	var archived_uids:Array=[]
	var filed_day:=0
	if s.has("amber_first_archive"):
		var filed:=_amber_first_archive(s)
		if not s.has("dry") or filed.size()!=2 or not filed.get("day") is int or not filed.get("job") is Dictionary:return false
		var historic:Dictionary=filed.job
		if historic.get("status")!="sold" or not Amber.valid(historic,int(s.day)):return false
		filed_day=int(filed.day)
		if int(historic.sale.day)>filed_day or filed_day>int(s.day):return false
		archived_uids=[Amber.vessel_uid(historic),historic.fruit_uid]
		for id in archived_uids:
			if not _amber_titled_id(s,id) or not _find(s,id).is_empty() or s.dry.vessels.has(id) or id in s.get("display",[]):return false
			if id in Portable.reserved_uids(s) or id in WF2.titles(s):return false
		expected.append(historic.sale)
	if not s.has("amber"):return receipts==expected and s.items.all(func(x):return not x.has("amber_ticket"))
	if not s.has("dry") or not Amber.valid(s.amber,int(s.day)):return false
	var job:Dictionary=s.amber
	var uid:=Amber.vessel_uid(job)
	if _uid_number(uid)<1 or _uid_number(uid)>int(s.serial) or s.dry.vessels.has(uid) or uid in s.get("display",[]):return false
	if not archived_uids.is_empty() and (uid in archived_uids or job.fruit_uid in archived_uids or int(job.sealed_day)<filed_day):return false
	if job.status=="sold":
		expected.append(job.sale)
		return receipts==expected and s.items.all(func(x):return not x.has("amber_ticket") and x.uid!=uid)
	if receipts!=expected:return false
	if job.status!="claimed":
		return _valid_item(job.vessel) and s.items.all(func(x):return not x.has("amber_ticket") and x.uid!=uid)
	var rows:Array=s.items.filter(func(x):return x.uid==uid or x.has("amber_ticket"))
	var origin:Dictionary=job.claim_slot
	return rows.size()==1 and rows[0].uid==uid and rows[0].get("amber_ticket")==job.id and rows[0].def==Amber.SHELL and not rows[0].has("pile") and origin.x<SW and origin.y<SH and origin.bay<int(s.get("bays",1)) and origin.turn<4

func _amber_claim(s:Dictionary,args:Dictionary)->Dictionary:
	if not s.get("strict_day",false) or not s.has("dry") or not _can_prepare(s) or s.dry.armed:return _no("AMBER_PREP")
	var job:Dictionary=s.get("amber",{})
	if job.is_empty() or args.get("ticket")!=job.id or args.get("vessel_uid")!=Amber.vessel_uid(job):return _no("AMBER_TICKET")
	if job.status in ["claimed","sold"]:return _no("AMBER_ALREADY_CLAIMED")
	if job.status!="mature":return _no("AMBER_WAIT")
	var dest:Variant=args.get("slot")
	if not dest is Dictionary or dest.size()!=4:return _no("AMBER_SLOT")
	for part in ["x","y","bay","turn"]:
		if not _intlike(dest.get(part)) or int(dest[part])<0:return _no("AMBER_SLOT")
	if int(dest.bay)>=int(s.bays) or int(dest.turn)>3 or int(dest.x)>=SW or int(dest.y)>=SH:return _no("AMBER_SLOT")
	var title:Dictionary=job.vessel.duplicate(true)
	if not _place_at(s,title,dest):return _no("AMBER_NO_SPACE")
	title["amber_ticket"]=job.id
	s.items.append(title)
	Amber.mark_claim(job,title,int(s.day))
	return _commit(s,"AMBER_CLAIMED",[{"type":"amber_claimed","ticket":job.id,"uid":title.uid,"slot":job.claim_slot}])

func _amber_seal(s:Dictionary,args:Dictionary)->Dictionary:
	if not s.get("strict_day",false) or not s.has("dry") or not _can_prepare(s) or s.dry.armed:return _no("AMBER_PREP")
	if s.has("amber"):return _no("AMBER_RACK_BUSY")
	var shell_uid:Variant=args.get("vessel_uid")
	var fruit_uid:Variant=args.get("fruit_uid")
	if not shell_uid is String or not fruit_uid is String or shell_uid==fruit_uid:return _no("AMBER_TITLES")
	var shell:=_find(s,shell_uid)
	var fruit:=_find(s,fruit_uid)
	if shell.get("def")!=Amber.SHELL or fruit.get("def")!=Amber.FRUIT or not _is_sale(s,shell) or not _is_sale(s,fruit):return _no("AMBER_TITLES")
	if not s.dry.vessels.has(shell_uid) or not shell.scanned or shell.fake:return _no("AMBER_VESSEL")
	var vessel:Dictionary=s.dry.vessels[shell_uid]
	if not DryBridge.Dry._useable(s.dry,shell_uid) or Kit.held(s.dry,shell_uid) or DryBridge.Dry.volume(vessel)!=0:return _no("AMBER_VESSEL_BUSY")
	s["amber"]=Amber.book(shell,fruit,int(s.day))
	s.items.erase(shell)
	s.items.erase(fruit)
	s.dry.vessels.erase(shell_uid)
	s.dry.rev+=1
	return _commit(s,"AMBER_SEALED",[{"type":"amber_sealed","ticket":s.amber.id,"uid":shell_uid}])

func _find(s:Dictionary,uid:String) -> Dictionary:
	for i in s.items:
		if i.uid==uid: return i
	if not s.visit.is_empty() and not s.visit.item.is_empty() and s.visit.item.uid==uid: return s.visit.item
	for pending in s.get("visit",{}).get("extra",[]):
		if pending.uid==uid:return pending
	return {}

func public_case_rack()->Dictionary:
	return CaseRack.layer(state,item_defs) if not state.is_empty() else {}

func _case_cmd(s:Dictionary,action:String,args:Dictionary)->Dictionary:
	if not bool(s.get("strict_day",false)) or not _can_prepare(s):return _no("CASE_PREP")
	var id:Variant=args.get("crate_id")
	var ops:Dictionary=s.exp.ops
	if not id is String or not ops.crates.has(id):return _no("CASE_NO_SHELL")
	var shop_box:Dictionary=ops.crates[id]
	if action=="case_stage":
		var target:Variant=args.get("target")
		if target!="bench" and target!="rack":return _no("CASE_TARGET")
		var prior:String=s.get("case_ledger",{}).get("staged","")
		if target=="rack":
			if prior!=id:return _no("CASE_NOT_ON_BENCH")
			s.case_ledger.staged=""
			return _commit(s,"CASE_BACK_ON_RACK",[{"crate_id":id}])
		if prior==id:return _yes("CASE_ALREADY_ON_BENCH",[])
		if not prior.is_empty():return _no("CASE_BENCH_OCCUPIED")
		CaseRack.ensure(s)
		if not CaseRack.enroll(s,id,item_defs,"legacy_rack",0):return _no("CASE_LEGACY_LAYOUT")
		s.case_ledger.staged=id
		return _commit(s,"CASE_ON_BENCH",[{"crate_id":id}])
	var ledger:Dictionary=s.get("case_ledger",{})
	if ledger.get("staged","")!=id:return _no("CASE_NOT_ON_BENCH")
	var box:Dictionary=ledger.boxes[id]
	if action=="case_open":
		if shop_box.open:return _no("CASE_ALREADY_OPEN")
		var key_id:Variant=args.get("key_uid")
		if not key_id is String or not ledger.cards.has(key_id):return _no("CASE_NO_CARD")
		var card:Dictionary=ledger.cards[key_id]
		if card.family!=box.family:return _no("CASE_WRONG_CARD")
		if int(ops.keys[card.family])<1:return _no("CASE_CARD_LEDGER")
		ops.keys[card.family]-=1
		ledger.cards.erase(key_id)
		shop_box.open=true
		box.opening={"opening_id":"open/"+id,"source":"physical","key_uid":key_id,"family":card.family,"day":s.day,"card_source":card.source}
		return _commit(s,"CASE_OPENED",[{"crate_id":id,"key_uid":key_id,"receipt_id":box.opening.opening_id}])
	if not shop_box.open:return _no("CASE_SEALED")
	var row:=CaseRack.child(box,args.get("child_ref"))
	if row.is_empty():return _no("CASE_NO_CHILD")
	var direction:Variant=args.get("direction")
	if direction=="to_case":
		if row.state!="out" or args.get("title_uid")!=row.title_uid:return _no("CASE_NOT_OWNED")
		if args.has("slot") and args.slot!=row.tray:return _no("CASE_TARGET")
		var returning:=_find(s,row.title_uid)
		if returning.is_empty() or not _is_sale(s,returning) or returning.def!=row.sku or returning.has("pile") or returning.get("reserved",false) or returning.uid in s.display:return _no("CASE_NOT_OWNED")
		if s.has("dry") and (s.dry.vessels.has(returning.uid) or s.dry.filters.has(returning.uid)):return _no("CASE_WET_HELD")
		s.items.erase(returning)
		returning.x=-1
		returning.y=-1
		returning.bay=0
		row["stored"]=returning
		row.state="stored"
		shop_box.contents[row.sku]=int(shop_box.contents.get(row.sku,0))+1
		return _commit(s,"CASE_STOWED",[{"crate_id":id,"child_ref":row.child_ref,"title_uid":row.title_uid,"slot":row.tray.duplicate()}])
	if direction!="to_stock":return _no("CASE_TARGET")
	if row.state=="out":return _no("CASE_CHILD_TAKEN")
	var slot:Variant=args.get("slot")
	var d:Dictionary=item_defs[row.sku]
	var probe:Dictionary=row.stored.duplicate(true) if row.state=="stored" else {"uid":"","w":clampi(int(d.get("w",1)),1,SW),"h":clampi(int(d.get("h",1)),1,SH),"rotated":false}
	if not _place_at(s,probe,slot):return _no("CASE_NO_SPACE")
	var item:Dictionary
	if row.state=="stored":
		item=probe
		row.erase("stored")
	else:
		# Only allocate, permanently, after the exact intended destination was legal.
		var inherited:Dictionary=CaseRack.Ops._grant(row.sku,1,"crate",id)[0]
		item=_make(s,row.sku,int(inherited.quality),bool(inherited.fake))
		item.durability=int(inherited.durability)
		item.provenance=inherited.provenance
		for part in ["x","y","bay","w","h","rot","rotated"]:item[part]=probe[part]
		row.title_uid=item.uid
	s.items.append(item)
	row.state="out"
	shop_box.contents[row.sku]-=1
	if shop_box.contents[row.sku]<=0:shop_box.contents.erase(row.sku)
	return _commit(s,"CASE_CLAIMED",[{"crate_id":id,"child_ref":row.child_ref,"title_uid":item.uid,
		"slot":{"bay":item.bay,"x":item.x,"y":item.y,"turn":item.rot}}])

func _fit(s:Dictionary,i:Dictionary,x:int,y:int,bay:int=-1) -> bool:
	if bay<0: bay=int(i.get("bay",0))
	if bay>=int(s.get("bays",1)) or x<0 or y<0 or x+int(i.w)>SW or y+int(i.h)>SH: return false
	var rect:=Rect2i(x,y,i.w,i.h)
	for sample in WF2.all_stocks(s):
		if sample.uid!=i.uid and sample.bay==bay and rect.has_point(Vector2i(sample.x,sample.y)):return false
	for j in s.items:
		if j.uid in s.get("display",[]):continue
		var group:String=str(i.get("pile",""))
		if not group.is_empty() and j.get("pile","") == group: continue
		if int(j.get("bay",0))==bay and j.uid!=i.uid and rect.intersects(Rect2i(j.x,j.y,j.w,j.h)): return false
	return true

func _first_fit(s:Dictionary,i:Dictionary) -> Vector2i:
	var bay:=int(i.get("bay",0))
	for y in range(SH):
		for x in range(SW):
			if _fit(s,i,x,y,bay): return Vector2i(x,y)
	return Vector2i(-1,-1)

func _allocate(s:Dictionary,i:Dictionary) -> bool:
	for b in range(int(s.get("bays",1))):
		i.bay=b
		var slot:=_first_fit(s,i)
		if slot.x>=0:
			i.x=slot.x
			i.y=slot.y
			return true
	return false

# Pointer drops are proposed against immutable UID + revision. Never trust
# caller-supplied dimensions and never auto-allocate a failed explicit drop.
func _place_at(s:Dictionary,i:Dictionary,slot:Variant)->bool:
	if not slot is Dictionary:return false
	for field in ["x","y","bay","turn"]:
		if not _intlike(slot.get(field)):return false
	var turn:=int(slot.turn)
	if turn<0 or turn>3 or slot.bay<0 or slot.bay>=int(s.bays):return false
	if (turn%2==1)!=bool(i.get("rotated",false)):
		if i.has("pile"):return false
		var w:=int(i.w)
		i.w=i.h
		i.h=w
	i.rot=turn
	i.rotated=turn%2==1
	if not _fit(s,i,int(slot.x),int(slot.y),int(slot.bay)):return false
	i.x=int(slot.x)
	i.y=int(slot.y)
	i.bay=int(slot.bay)
	return true

func can_drop(uid:String,slot:Dictionary)->bool:
	var piece:=WF2.by_uid(state,uid)
	if piece.get("state")=="stored":return _wf2_fits(state,uid,slot)
	var item:=_find(state,uid)
	return not item.is_empty() and _place_at(state,item.duplicate(),slot)


## Additive own-shop storage. Opening/closing is non-durable and never a trade.
func _portable_available(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and (_can_prepare(s) or (s.phase=="open" and _phase_accepts(s,"ops","portable")))

func public_portable_case()->Dictionary:
	if state.is_empty() or not _portable_available(state):return {}
	var boxes:Array=[]
	for i in state.items:
		if Portable.eligible_root(state,i.uid):
			boxes.append({"uid":i.uid,"loaded":Portable.contents(state,i.uid).size()})
	var active:Dictionary={}
	var uid:String=str(_portable_window.get("box_uid",""))
	if not uid.is_empty() and Portable.eligible_root(state,uid):
		active={"box_uid":uid,"token":int(_portable_window.token),"cells":Portable.public_child_cells(state,uid)}
	return {"width":Portable.WIDTH,"height":Portable.HEIGHT,"boxes":boxes,"active":active}

# One warehouse placement of a closed, loaded shell. Its UID-keyed
# inner bank and existing sale restrictions are not touched.
func _portable_relocate(s:Dictionary,a:Dictionary)->Dictionary:
	var live:Dictionary=s.get("visit",{})
	if s.phase!="open" or not _portable_available(s) or not _portable_window.is_empty():return _no("PORTABLE_RELOCATE_SCOPE")
	if str(live.get("id","")).is_empty() or a.get("visit")!=live.id or str(live.get("key","")).is_empty() or live.get("side","") not in ["offers","seeks"]:return _no("PORTABLE_RELOCATE_SCOPE")
	if live.has("ticket") or live.has("registry") or live.has("second_bottle") or live.get("commission",false) or int(live.get("agreed",0))>0:return _no("PORTABLE_RELOCATE_SCOPE")
	var raw:Variant=a.get("box_uid")
	if not raw is String or not Portable.eligible_root(s,raw) or not Portable.loaded(s,raw):return _no("PORTABLE_RELOCATE_BOX")
	var shell:Dictionary=Portable.owned(s,raw)
	if Portable.unavailable_item(s,shell):return _no("PORTABLE_RELOCATE_BOX")
	var source:Variant=a.get("from")
	var dest:Variant=a.get("to")
	for slot in [source,dest]:
		if not slot is Dictionary or slot.size()!=3:return _no("PORTABLE_RELOCATE_SLOT")
		for k in ["bay","x","y"]:
			if not _intlike(slot.get(k)):return _no("PORTABLE_RELOCATE_SLOT")
	if int(shell.get("bay",0))!=int(source.bay) or shell.x!=int(source.x) or shell.y!=int(source.y):return _no("PORTABLE_RELOCATE_STALE_ORIGIN")
	var bay:int=int(dest.bay)
	if bay<0 or bay>=int(s.bays) or bay==int(source.bay):return _no("PORTABLE_RELOCATE_BAY")
	var x:int=int(dest.x)
	var y:int=int(dest.y)
	if x<0 or x>=SW or y<0 or y>=SH or not _fit(s,shell,x,y,bay):return _no("PORTABLE_RELOCATE_NO_SPACE")
	shell.x=x
	shell.y=y
	shell.bay=bay
	return _commit(s,"PORTABLE_RELOCATED",[{"box_uid":raw,"from":{"bay":int(source.bay),"x":int(source.x),"y":int(source.y)},"to":{"bay":bay,"x":x,"y":y}}])

func _portable_apply(s:Dictionary,action:String,a:Dictionary)->Dictionary:
	if not _portable_available(s):return _no("PORTABLE_UNAVAILABLE")
	var raw_root:Variant=a.get("box_uid")
	if not raw_root is String or not Portable.eligible_root(s,raw_root):return _no("PORTABLE_NO_OWN_BOX")
	var root:String=raw_root
	if action=="portable_open":
		if _portable_epoch>=2147483647:return _no("PORTABLE_TOKEN_LIMIT")
		_portable_epoch+=1
		_portable_window={"box_uid":root,"token":_portable_epoch}
		_civic_copy_session.clear()
		return _yes("PORTABLE_OPEN",[_portable_window.duplicate(true)])
	if not _intlike(a.get("token")) or _portable_window.get("box_uid")!=root or a.token!=_portable_window.get("token"):
		return _no("PORTABLE_CLOSED_OR_STALE")
	if action=="portable_close":
		_portable_window={}
		return _yes("PORTABLE_CLOSED",[{"box_uid":root}])
	var input_uid:Variant=a.get("uid")
	if not input_uid is String or input_uid.is_empty():return _no("PORTABLE_NOT_OWNED")
	var uid:String=input_uid
	if action=="portable_put":
		var trial:Dictionary=Portable.put(s,root,uid,a.get("slot"))
		if not trial.ok:return _no(trial.code)
		return _commit(s,trial.code,[trial.event])
	if action=="portable_take":
		var child:Dictionary=Portable.probe_take(s,root,uid)
		if child.is_empty():return _no("PORTABLE_WRONG_PARENT")
		var slot:Variant=a.get("slot")
		if not slot is Dictionary or slot.size()!=4:return _no("PORTABLE_SLOT")
		for k in ["bay","x","y","turn"]:
			if not _intlike(slot.get(k)):return _no("PORTABLE_SLOT")
		if slot.turn<0 or slot.turn>3 or slot.bay<0 or slot.bay>=s.bays:return _no("PORTABLE_SLOT")
		if not _place_at(s,child,slot):return _no("PORTABLE_OUTER_NO_SPACE")
		Portable.remove(s,root,uid)
		s.items.append(child)
		return _commit(s,"PORTABLE_RETRIEVED",[{"box_uid":root,"uid":uid,
			"slot":{"bay":child.bay,"x":child.x,"y":child.y,"turn":child.get("rot",0)}}])
	return _no("PORTABLE_COMMAND")

func _is_sale(s:Dictionary,i:Dictionary) -> bool:
	return not Portable.loaded(s,str(i.uid)) and s.items.any(func(j:Dictionary)->bool: return j.uid==i.uid)

func _yes(code:String,events:Array) -> Dictionary:
	return {"ok":true,"code":code,"events":events,"rev":int(state.get("rev",0))}
func _no(code:String) -> Dictionary:
	return {"ok":false,"code":code,"events":[],"rev":int(state.get("rev",0))}
func _commit(s:Dictionary,code:String,events:Array=[]) -> Dictionary:
	_reconcile_staple(s)
	_second_reconcile(s)
	_registry_reconcile(s)
	_normalize_piles(s)
	if s.has("display"):
		var owned:Array=s.items.map(func(x:Dictionary)->String: return x.uid)
		s.display=s.display.filter(func(id:String)->bool: return id in owned)
	if s.has("dry") and not Kit.lock_ok(state,s):return _no("KIT_OCCUPIED")
	if s.has("dry") and not DryBridge.validate(s.dry,s.items,int(s.day)):return _no("DRY_CUSTODY")
	if not FoldCase.valid(s):return _no("BAD_FOLD_CUSTODY")
	if not _amber_consistent(s):return _no("AMBER_CUSTODY")
	if not _wf1_cup_ok(s):return _no("WF1_CUSTODY")
	if not _wf2_check(s):return _no("WF2_CUSTODY")
	if not CaseRack.check(s,item_defs):return _no("CASE_CUSTODY")
	if not PortraitFolio.valid(s,true):return _no("BAD_PORTRAIT_RECEIPT")
	CivicReview.reconcile(s)
	if not CivicReview.valid(s,true):return _no("BAD_CIVIC_REVIEW")
	if not CivicCopy.valid(s,true):return _no("BAD_CIVIC_COPY")
	ArchiveStaff.reconcile(s)
	if not ArchiveStaff.valid(s,true):return _no("BAD_ARCHIVE_PRESENCE")
	if not CounterCourier.valid(s):return _no("BAD_COURIER_CUSTODY")
	if not ShopPermit.valid(s):return _no("BAD_SHOP_LICENSE")
	if not _familiar_valid(s):return _no("BAD_FAMILIAR_CUSTODY")
	if state.has(Portable.BANK) and not s.has(Portable.BANK) and code!="PORTABLE_RETRIEVED":return _no("PORTABLE_TRANSFER_HELD")
	if s.has(Portable.BANK):
		if not Portable.valid(s,Callable(self,"_valid_item")):return _no("PORTABLE_CUSTODY")
		var portable_seen:Dictionary={}
		for it in s.items:portable_seen[it.uid]=true
		if not _check_asset_titles(s,portable_seen,s.visit):return _no("PORTABLE_CUSTODY")
	Street.sync(self,s,code)
	s.rev=int(state.rev)+1
	state=s
	# Side presence is never saved or carried through another committed player action.
	_civic_copy_session.clear()
	if code not in ["PORTABLE_STORED","PORTABLE_RETRIEVED"]:_portable_window={}
	return _yes(code,events.duplicate(true))

func apply(action:String,args:Dictionary={}) -> Dictionary:
	if state.is_empty(): return _no("NO_GAME")
	if not _intlike(args.get("rev")) or int(args.rev)!=int(state.rev): return _no("STALE")
	var s:Dictionary=state.duplicate(true)
	if action=="street":return Street.act(self,s,args)
	if action=="keeper_accept":
		if s.get("kennel",true) or s.day<3 or s.phase not in ["settled","open"] or s.get("guided_intro",false):return _no("LOCKED")
		s.kennel=true
		var pair:Array=s.exp.rats.rats
		if pair.size()==2:
			pair[0].days=8
			pair[1].days=3
		return _commit(s,"KEEPER_SIGNED")
	if action.begins_with("rat_") and not s.get("kennel",true):return _no("LOCKED")
	if action=="harbor":return Harbor.act(self,s,args)
	if action=="portable_relocate":return _portable_relocate(s,args)
	if action in ["portable_open","portable_close","portable_put","portable_take"]:return _portable_apply(s,action,args)
	var v:Dictionary=s.visit
	var uid:=str(args.get("uid",""))
	if action in ["quote","trade","display_toggle"] and Portable.loaded(s,uid):return _no("PORTABLE_TRANSFER_HELD")
	var i:=_find(s,uid)
	if action=="move" and not WF2.by_uid(s,uid).is_empty():return _wf2_stow(s,args,false)
	if action!="dry_wf2_claim" and WF2.referenced(s,args):return _no("WF2_REFERENCE_ONLY")
	if action=="stock_group_place":return _stock_group_place(s,args)
	if action=="amber_seal":return _amber_seal(s,args)
	if action=="amber_claim":return _amber_claim(s,args)
	if action=="amber_file":return _amber_file(s,args)
	if _amber_held(s,uid) and action in ["quote","trade","display_toggle","scan","folio_judge","dry_adopt","ops_archive","staple_return"]:return _no("AMBER_HELD")
	if action in ["case_stage","case_open","case_move"]:return _case_cmd(s,action,args)
	if action.begins_with("dry_"):
		if not s.has("dry"):return _no("PILOT_HELD")
		return _dry_command(s,action.trim_prefix("dry_"),args)
	if action.begins_with("fold_"):
		var result:=FoldCase.transact(s,action,args)
		if not result.ok:return _no(str(result.code))
		var fee:=int(result.fee)
		if fee<0 or fee>s.cash:return _no("NO_CASH")
		s.cash-=fee
		s.ledger.fees+=fee
		s.ledger.closing=s.cash
		return _commit(s,str(result.code),[{"message":result.message,"cost":fee}])
	if action=="portrait_seal":
		var proof:=PortraitFolio.decide(s,args)
		if not proof.ok:return _no(str(proof.code))
		return _commit(s,str(proof.code),[{"message":proof.message,"portrait":proof.proof}])
	if action=="portrait_correct":
		var proof:=PortraitFolio.correct(s,args)
		if not proof.ok:return _no(str(proof.code))
		return _commit(s,str(proof.code),[{"message":proof.message,"portrait_correction":proof.proof}])
	if action in ["civic_copy_book_close","civic_copy_enter","civic_copy_claim"]:return _civic_copy_apply(s,action,args)
	if action in ["civic_review_request","civic_review_close"]:
		var reply:=CivicReview.apply(s,action,args)
		if not reply.ok:return _no(str(reply.code))
		return _commit(s,str(reply.code))
	if action=="archive_staff_request" and CivicReview.live(s):return _no("CIVIC_REVIEW_BUSY")
	if action in ["archive_staff_request","archive_staff_end"]:
		var result:=ArchiveStaff.act(s,action,args)
		if not result.ok:return _no(str(result.code))
		return _commit(s,str(result.code))
	if action.begins_with("courier_"):
		var reply:=CounterCourier.apply(s,action,args)
		if not reply.ok:return _no(str(reply.code))
		return _commit(s,str(reply.code),[{"message":reply.message,"amount":0}])
	if v.get("side","")==CounterCourier.SIDE:
		if action in ["quote","trade","desk_quote","desk_trade"]:return _no("COURIER_PAPER_ONLY")
		if action=="decline":return _no("COURIER_EXPLICIT_REFUSAL")
	if action in ["permit_enter","permit_leave","permit_confirm"]:
		var result:=ShopPermit.act(s,action,args,_permit_previous_ready(s))
		if not result.ok:return _no(str(result.code))
		var fee:int=result.fee
		if fee>0:
			s.cash-=fee
			s.ledger.fees+=fee
			s.ledger.closing=s.cash
		return _commit(s,str(result.code),[{"amount":fee,"document":s.shop_license.receipt.duplicate(true)}])
	if v.get("side","")==ShopPermit.SIDE and action in ["quote","trade","desk_quote","desk_trade","decline"]:
		return _no("PERMIT_PAPER_ONLY")
	if action in ["familiar_enter","familiar_book","familiar_leave","familiar_sell"]:
		var basis:=int(s.market.get(Familiar.SKU,10000))
		var response:=Familiar.act(s,action,args,_familiar_prior(s),_familiar_anchor(basis),basis)
		if not response.ok:return _no(str(response.code))
		if response.code=="FAMILIAR_SOLD":
			# No ordinary-price nudge, bond, queue event or extra receipt in this lane.
			return _commit(s,"FAMILIAR_SOLD",[s.familiar_return.receipt.duplicate(true)])
		return _commit(s,str(response.code))
	if v.get("side","")==Familiar.SIDE and action in ["quote","trade","desk_quote","desk_trade","decline"]:
		return _no("FAMILIAR_EXPLICIT_ONLY")
	if action=="appraisal_register":return _register_appraisal(s)
	if action=="front_owned_folio":return _front_owned_folio(s,args)
	if action=="folio_value":return _commission_apply(s,args)
	if v.get("commission",false):
		if action in ["trade","quote","desk_trade","desk_quote"]:return _no("SERVICE_WINDOW")
		if not _commission_foreign(v,uid).is_empty() and action not in ["decline","close"]:
			return _no("SERVICE_WINDOW")
	if action in ["folio_book","folio_judge"]:return _folio_apply(s,action,args)
	if action in ["desk_quote","desk_trade"]:
		if s.phase!="open" or v.is_empty() or str(args.get("visit",""))!=v.id:return _no("STALE_VISIT")
		if not v.has("key"):return _no("WRONG_ITEM")
		return _desk_apply(s,action,args)
	if action in ["quote","trade"] and v.has("key"):return _no("USE_DESK")
	if action in ["quote","trade"] and s.has("dry") and (s.dry.vessels.has(uid) or s.dry.filters.has(uid)):return _no("USE_DESK")
	if action in ["wholesale_enter","wholesale_preview","wholesale_settle"]:
		return _apply_wholesale(s,action,args)
	if action in ["equip_enter","equip_reserve","equip_pickup","equip_cancel","equip_reschedule"]:
		return _apply_equipment(s,action,args)
	if action in ["staple_enter","staple_register","staple_buy","staple_request","staple_claim","staple_cancel","staple_return"]:
		return _apply_staple(s,action,args)
	if action in ["registry_care_watch","registry_care_withdraw","registry_care_resolve"]:return _apply_care(s,action,args)
	if action in ["registry_request","registry_enter","registry_respond","registry_rsvp"]:return _apply_registry(s,action,args)
	if action=="second_bottle_request":return _second_request(s,args)
	if action=="second_bottle_enter":return _second_enter(s)
	if action=="registry_routine_reconcile":return _routine_ledger_settle(s,args)
	if action in ["quote","trade"] and v.get("second_bottle","")=="buyer":
		var arc:Dictionary=s.exp.get("second_bottle",{})
		if arc.get("status")!="transfer_live" or uid!=arc.a.uid:return _no("SECOND_WRONG_A")
		if action=="quote" and (i.is_empty() or not _special_accepts(s,v,i)):return _no("VISIT_PROOF_REQUIRED")
	if action in ["quote","trade"] and v.get("registry","")=="buyer":
		var which:=Registry.active(s.exp.get("registry",{}))
		if which.get("status")!="buyer_live" or which.get("uid")!=uid:return _no("REGISTRY_WRONG_ITEM")
		if action=="quote" and (i.is_empty() or not _registry_accepts(s,v,i)):return _no("VISIT_PROOF_REQUIRED")
	if action=="life_close": action="close"
	if action=="life_open": return _open_lifecycle(s)
	if action=="life_dawn": return _resolve_night(s,false)
	if action=="lease_resolve": return _resolve_night(s,false,args)
	for prefix in PREFIXES:
		if action.begins_with(prefix):
			var key:=str(PREFIXES[prefix])
			if not _phase_accepts(s,key,action): return _no("NOT_OPEN")
			return _apply_expansion(s,key,action,args,uid)
	if action in ["quote","trade","decline","close"] and s.phase!="open": return _no("NOT_OPEN")
	if action in ["inspect","scan","move","rotate","rotate_group","stock_expand","move_group","stack_group","split_stack"] and s.phase!="open" and not _can_prepare(s): return _no("NOT_OPEN")
	if action in ["quote","trade"] and v.get("side","")=="service": return _no("SERVICE_WINDOW")
	if action in ["quote","trade"] and v.get("side","")=="wholesale": return _no("WHOLESALE_WINDOW")
	if action in ["quote","trade"] and v.get("side","")=="equipment": return _no("EQUIP_VISIT")
	if action in ["quote","trade"] and v.get("side","")=="staple": return _no("STAPLE_VISIT")
	if action in ["quote","trade","decline"] and (v.is_empty() or str(args.get("visit",""))!=v.id): return _no("STALE_VISIT")
	match action:
		"inspect":
			if i.is_empty(): return _no("NO_ITEM")
			if i.known: return _no("ALREADY_INSPECTED")
			i.known=true
			return _commit(s,"INSPECTED")
		"scan":
			if i.is_empty(): return _no("NO_ITEM")
			if i.scanned: return _no("ALREADY_SCANNED")
			var fee:=scan_fee(s)
			if s.cash<fee: return _no("NO_CASH")
			s.cash-=fee
			s.ledger.fees+=fee
			s.ledger.closing=s.cash
			i.known=true
			i.scanned=true
			_observe(s,"scan",i,v.get("npc",""),0)
			return _commit(s,"SCANNED",[{"cost":fee}])
		"quote":
			if i.is_empty(): return _no("NO_ITEM")
			if int(v.round)>0: return _no("QUOTE_EXHAUSTED")
			if not _intlike(args.get("price")): return _no("INVALID_PRICE")
			var bid:=int(args.price)
			if bid<1 or bid>100000: return _no("INVALID_PRICE")
			if v.side=="offers":
				if v.item.uid!=i.uid: return _no("NO_ITEM")
				if bid>s.cash: return _no("NO_CASH")
				v.agreed=bid if bid>=maxi(1,int(v.quote)*90/100) and bid<=v.quote else int(v.quote)
			else:
				if not _is_sale(s,i) or i.def!=v.want: return _no("WRONG_ITEM")
				if bid>v.budget: return _no("OVER_BUDGET")
				var fair:=_sell_quote(s,v,i)
				v.agreed=bid if bid<=mini(int(v.budget),fair*110/100) else fair
			v.quote_uid=i.uid
			v.round+=1
			return _commit(s,"QUOTE_ACCEPTED" if v.agreed==bid else "COUNTERED",[{"price":v.agreed}])
		"trade":
			if i.is_empty(): return _no("NO_ITEM")
			if not str(v.quote_uid).is_empty() and v.quote_uid!=i.uid: return _no("WRONG_ITEM")
			var buying:bool=v.side=="offers"
			var total:=int(v.agreed) if v.agreed else (int(v.quote) if buying else _sell_quote(s,v,i))
			if total<1 or total>100000: return _no("INVALID_PRICE")
			if buying:
				if v.item.uid!=i.uid: return _no("NO_ITEM")
				if total>s.cash: return _no("NO_CASH")
				if args.has("slot"):
					if not _place_at(s,i,args.slot):return _no("INVALID_SLOT")
				elif not _allocate(s,i): return _no("NO_SPACE")
				s.items.append(i)
				s.cash-=total
				s.ledger.purchases+=total
			else:
				if not _is_sale(s,i) or i.def!=v.want: return _no("WRONG_ITEM")
				if total>v.budget: return _no("OVER_BUDGET")
				if not _special_accepts(s,v,i): return _no("VISIT_PROOF_REQUIRED")
				s.items.erase(i)
				s.cash+=total
				s.ledger.sales+=total
				if v.npc=="wen_zhou" and i.uid==s.memory_uid: s.memory_status="fulfilled"
			var rec:={"uid":i.uid,"def":i.def,"npc":v.npc,"direction":"buy" if buying else "sell","credits":total,"day":s.day}
			if v.get("second_bottle","")=="buyer":
				var arc:Dictionary=s.exp.second_bottle
				if buying or not Second.sale(arc,str(v.ticket),i.uid,int(s.day),total):return _no("SECOND_WRONG_A")
				rec["second_bottle"]={"transfer_uid":i.uid,"buyer_ticket":v.ticket,"review_ticket":arc.review_ticket}
			if v.get("registry","")=="buyer":
				var arc:=Registry.active(s.exp.registry)
				if buying or v.get("ticket")!=arc.get("buyer_ticket") or i.uid!=arc.get("uid") or not Registry.outcome(arc,"sold",str(v.ticket),int(s.day),total):
					return _no("REGISTRY_WRONG_ITEM")
				rec["registry"]={"case_id":arc.id,"origin_invoice":arc.invoice,"ticket":v.ticket}
			i.history.append(rec.duplicate(true))
			s.receipts.append(rec)
			_observe(s,"buy" if buying else "sale",i,v.npc,total)
			s.reputation=mini(int(s.reputation)+1,int(params.get("max_rep",100)))
			s.ledger.closing=s.cash
			s.market[i.def]=clampi(int(s.market[i.def])+ (70 if buying else -50),int(params.get("market_min_bp",7200)),int(params.get("market_max_bp",13400)))
			_advance(s)
			return _commit(s,"TRADED",[rec.duplicate(true)])
		"decline":
			if v.has("registry"):_registry_leave(s)
			if v.has("second_bottle"):Second.lose(s.exp.second_bottle,"SECOND_LEFT_COUNTER")
			_observe_visit(s,"decline",{},"",0)
			_advance(s)
			return _commit(s,"DECLINED")
		"move":
			if uid in s.get("display",[]):s.display.erase(uid)
			if i.is_empty() or not _is_sale(s,i): return _no("NO_ITEM")
			if i.has("pile") and i.uid!=i.pile: return _no("STACK_MEMBER")
			if args.has("slot"):
				if not _place_at(s,i,args.slot):return _no("INVALID_SLOT")
				return _commit(s,"MOVED")
			if not _intlike(args.get("x")) or not _intlike(args.get("y")): return _no("INVALID_SLOT")
			var x:=int(args.x)
			var y:=int(args.y)
			if not _intlike(args.get("bay",i.get("bay",0))): return _no("INVALID_SLOT")
			var bay:=int(args.get("bay",i.get("bay",0)))
			if bay<0 or not _fit(s,i,x,y,bay): return _no("INVALID_SLOT")
			if i.x==x and i.y==y and int(i.get("bay",0))==bay: return _no("SAME_SLOT")
			i.x=x
			i.y=y
			i.bay=bay
			return _commit(s,"MOVED")
		"rotate":
			if i.is_empty() or not _is_sale(s,i): return _no("NO_ITEM")
			if i.w==i.h: return _no("SAME_SLOT")
			var old:=int(i.w)
			i.w=i.h
			i.h=old
			i.rot=posmod(int(i.get("rot",1 if i.get("rotated",false) else 0))+1,4)
			i.rotated=int(i.rot)%2==1
			if not _fit(s,i,int(i.x),int(i.y)): return _no("INVALID_SLOT")
			return _commit(s,"ROTATED")
		"rotate_group":
			return _rotate_group(s,args)
		"move_group":
			return _move_group(s,args)
		"stack_group":
			return _stack(s,args)
		"split_stack":
			return _split(s,uid)
		"display_toggle":
			if not _can_prepare(s) or i.is_empty() or not _is_sale(s,i): return _no("DISPLAY_WAIT")
			var selected:Array=s.get("display",[]).duplicate()
			if i.uid in selected:
				if not _fit(s,i,i.x,i.y):
					var free:=_first_fit(s,i)
					if free.x<0:return _no("NO_SPACE")
					i.x=free.x
					i.y=free.y
				selected.erase(i.uid)
			elif i.has("pile"):return _no("STACK_MEMBER")
			elif selected.size()>=3: return _no("DISPLAY_FULL")
			else: selected.append(i.uid)
			s["display"]=selected
			return _commit(s,"DISPLAY_UPDATED",[{"message":"已更新陈列，下次开门时按物件锁定回响和客流。"}])
		"stock_expand":
			if int(s.bays)>=3: return _no("STOCK_MAX")
			var cost:=125 if int(s.bays)==1 else 230
			if s.cash<cost: return _no("NO_CASH")
			s.bays+=1
			s.cash-=cost
			s.ledger.purchases+=cost
			s.ledger.closing=s.cash
			return _commit(s,"STOCK_EXPANDED",[{"message":"已开通一页新仓格。","cost":cost}])
		"close":
			if v.has("registry"):_registry_leave(s)
			if v.get("side","")==CounterCourier.SIDE:CounterCourier.close_shift(s)
			if v.get("side","")==ShopPermit.SIDE:ShopPermit.leave(s)
			if v.has("second_bottle"):Second.lose(s.exp.second_bottle,"SECOND_CLOSED_COUNTER")
			if v.get("side","")==Familiar.SIDE:Familiar.leave(s)
			else:_observe_visit(s,"close",{},"",0)
			var next_phase:="settled"
			if not s.get("strict_day",false):
				next_phase=_bill_rent(s)
			else:
				s.settlement={"charged":0,"due":int(s.arrears) if int(s.arrears)>0 else (int(s.rent) if s.day>=s.due_day and not s.exp.market.owner else 0),"grace":false,"pending":true}
			s.phase=next_phase
			s.last_closed=s.day
			s.visit={}
			s.visits_left=0
			_prepare_life_for(s,next_phase)
			return _commit(s,"CLOSED",[s.settlement.duplicate(true)])
		"next":
			# Legacy non-strict stores alone opt into auto-resolution.
			# A strict live file must present the locked bill, dawn and open phases.
			if bool(s.get("strict_day",false)):return _no("NIGHT_CONFIRM_REQUIRED")
			return _resolve_night(s,true)
	return _no("UNKNOWN_COMMAND")

func _wf1_cup_ok(s:Dictionary)->bool:
	if not s.has("wf1_cup"):return true
	if not s.has("dry") or not WF1.cup_valid(s.wf1_cup,int(s.day),int(s.serial)):return false
	return int(s.wf1_cup.wet_rev)<=int(s.dry.rev) and _find(s,s.wf1_cup.source.uid).is_empty()

func _wf1_filter(s:Dictionary,args:Dictionary)->Dictionary:
	if not _is_evening(s) or not s.get("strict_day",false) or s.dry.armed:return _no("WF1_CLOSED_ONLY")
	if s.has("wf1_cup"):return _no("WF1_OCCUPIED")
	if Kit.machine(s.dry).is_empty():return _no("WF1_RIG")
	if not args.get("source_uid") is String or not args.get("to") is String:return _no("WF1_SOURCE")
	var uid:String=args.source_uid
	var to:String=args.to
	var sample:=_find(s,uid)
	if sample.is_empty() or uid in s.display or not _is_sale(s,sample) or not WF1.licensed_title(sample,int(s.day)):return _no("WF1_SOURCE")
	var authorized:=WF2.archive(s)
	if not authorized.is_empty() and sample.wf1_source!=authorized.next_source:return _no("WF1_SOURCE")
	var bottle:=_find(s,to)
	if bottle.is_empty() or to in s.display or not _is_sale(s,bottle) or bottle.get("def")!="bottled_water" or bottle.get("fake",true) or not bottle.get("scanned",false) or not DryBridge.Dry._useable(s.dry,to):return _no("WF1_EMPTY_A")
	var w:Dictionary=s.dry.vessels[to]
	if DryBridge.Dry.volume(w)!=0 or int(w.cap)<WF1.DOSE:return _no("WF1_EMPTY_A")
	var mesh:String=w.filter
	var media:Dictionary=s.dry.filters.get(mesh,{})
	var raw_mesh:=_find(s,mesh)
	if raw_mesh.get("def")!=Kit.MESH or mesh in s.display or raw_mesh.get("fake",true) or not _is_sale(s,raw_mesh) or media.is_empty():return _no("WF1_FILTER")
	var r0:=WF1.uncut(s.dry)
	if r0<=0 or r0>=WF1.DOSE:return _no("WF1_PROFILE")
	if int(media.life)<r0:return _no("WF1_FILTER_SHORT")
	var out:=DryBridge.act(s.dry,"draw",{"to":to,"limit_ul":WF1.DOSE})
	if not out.ok:return _no(str(out.code))
	if out.facts.size()!=1:return _no("WF1_FLOW")
	var f:Dictionary=out.facts[0]
	var aft:Dictionary=out.state
	var delivered:=WF1.DOSE-r0
	if f.get("source")!=WF1.PROFILE or f.get("dest")!=to or f.get("carried_ul")!=WF1.DOSE or f.get("filtered_out_ul")!=r0 or f.get("arrived_ul")!=delivered or DryBridge.Dry.volume(aft.vessels[to])!=delivered or int(media.life)-int(aft.filters[mesh].life)!=r0 or int(aft.audit.filtered)-int(s.dry.audit.filtered)!=r0:return _no("WF1_FLOW")
	var proof:=sample.wf1_source as Dictionary
	var cup:Dictionary={"id":WF1.cup_id(uid),"source":proof.duplicate(true),"profile":WF1.PROFILE,"vessel":to,"filter":mesh,"day":int(s.day),"wet_rev":int(aft.rev),"dose":WF1.DOSE,"filtered":r0,"delivered":delivered}
	s.items.erase(sample)
	s.dry=aft
	s["wf1_cup"]=cup
	_dry_invalidate(s,[uid,to])
	var report:=f.duplicate(true)
	report["sample_uid"]=uid
	report["cup_id"]=cup.id
	return _commit(s,"WF1_CAPTURED",[report])

func _wf2_check(s:Dictionary)->bool:
	if not WF2.valid(s):return false
	for uid in WF2.titles(s):
		if not _find(s,uid).is_empty():return false
	for frame in WF2.all_stocks(s):
		if not _fit(s,frame,frame.x,frame.y,frame.bay):return false
	return true

func _wf2_press(s:Dictionary,args:Dictionary)->Dictionary:
	if not _is_evening(s) or s.dry.armed:return _no("WF2_NIGHT_ONLY")
	if s.has("wf2_piece"):return _no("WF2_ALREADY")
	var cup:Dictionary=s.get("wf1_cup",{})
	if cup.is_empty() or not _wf1_cup_ok(s) or args.get("cup")!=cup.id:return _no("WF2_NO_CUP")
	var rig:=str(args.get("rig",""))
	if not s.dry.machines.has(rig) or not s.dry.get("bills",[]).any(func(row):return row.get("kind")=="machine" and row.get("uid")==rig):return _no("WF2_NO_RIG")
	if int(s.serial)>=9999999:return _no("WF2_SERIAL")
	s.serial+=1
	var uid:="i%07d"%s.serial
	s["wf2_piece"]={"uid":uid,"state":"pending","slot":{},"cup":cup.id,"rig":rig,"day":int(s.day)}
	return _commit(s,"WF2_PRESSED",[{"uid":uid,"cup":cup.id}])

func _wf2_fits(s:Dictionary,uid:String,slot:Variant)->bool:
	if not slot is Dictionary or slot.size()!=4:return false
	for k in ["bay","x","y","turn"]:
		if not _intlike(slot.get(k)):return false
	if slot.bay<0 or slot.turn<0 or slot.turn>3:return false
	return _fit(s,{"uid":uid,"w":1,"h":1},int(slot.x),int(slot.y),int(slot.bay))

func _wf2_stow(s:Dictionary,args:Dictionary,pending:bool)->Dictionary:
	if (pending and not _is_evening(s)) or (not pending and s.phase!="open" and not _can_prepare(s)) or s.get("dry",{}).get("armed",true):return _no("WF2_NIGHT_ONLY")
	var sample:Dictionary=s.get("wf2_piece",{}) if pending else WF2.by_uid(s,args.get("uid"))
	if sample.is_empty() or args.get("uid")!=sample.uid or sample.state!=("pending" if pending else "stored"):return _no("WF2_NO_PIECE")
	var slot:Variant=args.get("slot")
	if not _wf2_fits(s,sample.uid,slot):return _no("WF2_NO_SPACE")
	var place:Dictionary={"bay":int(slot.bay),"x":int(slot.x),"y":int(slot.y)}
	if not pending and sample.slot==place:return _no("SAME_SLOT")
	sample.state="stored"
	sample.slot=place
	return _commit(s,"WF2_STOWED" if pending else "WF2_MOVED",[{"uid":sample.uid,"slot":place.duplicate(true)}])

func _dry_command(s:Dictionary,verb:String,args:Dictionary)->Dictionary:
	if verb=="wf2_press":return _wf2_press(s,args)
	if verb=="wf2_claim":return _wf2_stow(s,args,true)
	if verb=="wf1_filter":return _wf1_filter(s,args)
	if (s.phase!="open" and not _can_prepare(s)) or s.dry.armed:return _no("NOT_OPEN")
	if verb=="buy_kit":
		var purchase:=Kit.buy(s,str(args.get("kind","")),args.get("price"))
		if not purchase.ok:return _no(purchase.code)
		return _commit(s,purchase.code,purchase.events)
	if verb=="buy_mesh":
		if not _intlike(args.get("price")) or args.price!=Kit.mesh_price(s):return _no("KIT_PRICE")
		return _apply_expansion(s,"industry","ind_supply",{"item":"filter_mesh"},"")
	if verb=="fit_filter":
		var id:=str(args.get("vessel",""))
		var mesh:=str(args.get("filter",""))
		var result:=Kit.fit(s,id,mesh)
		if not result.ok:return _no(result.code)
		s.dry=result.state
		_dry_invalidate(s,[id,mesh])
		return _commit(s,"KIT_FILTER_ON",[{"uid":mesh,"vessel":id}])
	if verb=="seat":
		var seat_id:=str(args.get("insert",""))
		if seat_id in s.display:return _no("DISPLAY_HELD")
		if s.dry.vessels.has(seat_id) and s.dry.vessels[seat_id].filter!="":return _no("REMOVE_FILTER")
		var result:=DryBridge.act(s.dry,verb,args)
		if not result.ok:return _no(result.code)
		s.dry=result.state
		_dry_invalidate(s,[seat_id])
		return _commit(s,"KIT_SEATED",[{"uid":seat_id,"slot":args.slot}])
	if verb=="retire_filter":
		var id:=str(args.get("uid",""))
		if not s.dry.filters.has(id) or Kit.held(s.dry,id) or s.dry.filters[id].life>0:return _no("FILTER_LIVE")
		var f:=_find(s,id)
		if f.is_empty() or f.def!="filter_mesh" or not _is_sale(s,f):return _no("NO_ITEM")
		s.items.erase(f)
		s.dry.filters.erase(id)
		s.dry.rev+=1
		return _commit(s,"KIT_RETIRED",[{"uid":id}])
	if verb=="adopt":
		var i:=_find(s,str(args.get("uid","")))
		if i.is_empty() or not _is_sale(s,i) or not DryBridge.admit(s.dry,i):return _no("DRY_CUSTODY")
		_dry_invalidate(s,[i.uid])
		return _commit(s,"DRY_ADMITTED",[{"uid":i.uid}])
	if verb=="buy_strip":
		if s.cash<DryBridge.STRIP_PRICE or s.dry.strips>=48:return _no("NO_CASH")
		s.cash-=DryBridge.STRIP_PRICE
		s.ledger.purchases+=DryBridge.STRIP_PRICE
		s.ledger.closing=s.cash
		s.dry.rev+=1
		s.dry.strips+=1
		return _commit(s,"DRY_STRIP_BOUGHT",[{"cost":DryBridge.STRIP_PRICE}])
	if verb not in ["tap_switch","draw","pour","drain","test","relabel","unfit_filter"]:return _no("DRY_HELD")
	for f in ["from","to","vessel"]:
		if f in args and DryBridge.Dry._contains_machine_vessel(s.dry,str(args[f])):return _no("KIT_OCCUPIED")
	if verb in ["draw","pour"] and s.dry.vessels.has(args.get("to","")):
		var mesh:String=s.dry.vessels[args.to].filter
		if mesh!="" and s.dry.filters[mesh].life<=0:return _no("FILTER_DRY")
	for f in ["from","to","vessel"]:
		if args.has(f) and not s.dry.vessels.has(args[f]):return _no("DRY_CUSTODY")
	var out:=DryBridge.act(s.dry,verb,args)
	if not out.ok:return _no(str(out.code))
	s.dry=out.state
	if verb in ["draw","pour","drain","relabel"]:_dry_invalidate(s,[args.get("from",""),args.get("to",""),args.get("vessel","")])
	return _commit(s,"DRY_UPDATED",out.facts)

func _dry_invalidate(s:Dictionary,urls:Array)->void:
	var v:Dictionary=s.visit
	if not v.has("key") or not v.get("agreed",0):return
	var quoted:PackedStringArray=str(v.get("quote_key","")).split(",",false)
	for uid in urls:
		if uid in quoted:
			v.agreed=0
			v.quote_key=""
			v.erase("quote_water_basis")
			return

func _dry_night(s:Dictionary,closed_day:int)->Dictionary:
	if not s.has("dry"):return {"ok":true,"facts":[]}
	var work:=DryBridge.act(s.dry,"arm_night",{})
	if not work.ok:return work
	var result:=DryBridge.act(work.state,"night",{"night":closed_day})
	if result.ok:
		var token:=str(s.get("night_plan",{}).get("id",""))
		result["incident"]=Kit.outcome(s.dry,result.state,result.facts,token)
		s.dry=result.state
	return result

# Optional marker is fixed only at a newly spawned ordinary encounter; old visits
# with no marker are read as they were, including any existing signed basket.
func _pantry_overlay(rules:Dictionary)->Dictionary:
	# A bad future pantry migration cannot disable the original three groups.
	var cfg:Variant=rules.get("pantry_policy",{})
	if not cfg is Dictionary or cfg.get("version")!=PANTRY_POLICY or cfg.get("buyer")!="nc051":return {}
	if rules.groups.has(PANTRY_GROUP) or not cfg.get("labels") is Dictionary:return {}
	var ids:Variant=cfg.get("definitions")
	if not ids is Array or ids.size()<2 or ids.size()>16:return {}
	var result:=rules.duplicate(true)
	result.groups[PANTRY_GROUP]=cfg.labels.duplicate(true)
	var seen:Dictionary={}
	for id in ids:
		if not id is String or seen.has(id) or not item_defs.has(id):return {}
		var legal:Variant=item_defs[id].get("legal")
		if not _intlike(legal) or int(legal)!=0:return {}
		seen[id]=true
		var labels:Array=result.definition_tags.get(id,[])
		if PANTRY_GROUP in labels:return {}
		labels.append(PANTRY_GROUP)
		result.definition_tags[id]=labels
	return result

func _pantry_enabled(s:Dictionary)->bool:
	return s.get("pantry_demand_policy")==PANTRY_POLICY and _canonical_roster(s) and trade_group_rules.get("groups",{}).has(PANTRY_GROUP)

func _pantry_hit(s:Dictionary,v:Dictionary,key:String)->bool:
	if not _pantry_enabled(s) or v.get("npc")!=trade_group_rules.pantry_policy.buyer:return false
	# Nothing with a special identity, ticket or exhibition enters this channel.
	for f in ["ticket","commission","registry","second_bottle","courier","vendor","display","service","tier","provenance","line"]:
		if v.has(f):return false
	return (key+":pantry-food:v1").sha256_text().left(7).hex_to_int()%10000<3000

func _workshop_legal_sku(sku:Variant)->bool:
	if not sku is String or sku not in WORKSHOP_SKUS or not item_defs.has(sku):return false
	var legal:Variant=item_defs[sku].get("legal")
	return _intlike(legal) and int(legal)==0

func _workshop_overlay(rules:Dictionary)->Dictionary:
	# Fittings is optional, layered only after the other catalog groups.
	# Bad data stops the new group without disabling old food/lines/crops.
	var cfg:Variant=rules.get("workshop_policy",{})
	if not cfg is Dictionary or cfg.get("version")!=WORKSHOP_POLICY or cfg.get("buyer")!=WORKSHOP_BUYER:return {}
	if rules.groups.has(WORKSHOP_GROUP) or not cfg.get("labels") is Dictionary or cfg.get("definitions")!=WORKSHOP_SKUS:return {}
	var overlay:=rules.duplicate(true)
	overlay.groups[WORKSHOP_GROUP]=cfg.labels.duplicate(true)
	for sku in WORKSHOP_SKUS:
		if not _workshop_legal_sku(sku):return {}
		var labels:Array=overlay.definition_tags.get(sku,[])
		if WORKSHOP_GROUP in labels:return {}
		labels.append(WORKSHOP_GROUP)
		overlay.definition_tags[sku]=labels
	return overlay

func _workshop_enabled(s:Dictionary)->bool:
	return workshop_group_ready and s.get("workshop_demand_policy")==WORKSHOP_POLICY and _canonical_roster(s)

func _workshop_hit(s:Dictionary,v:Dictionary)->bool:
	if not _workshop_enabled(s) or s.get("phase")!="open" or v.get("npc")!=WORKSHOP_BUYER:return false
	if not TradeGroups._ordinary_seeker(TradeGroups.ORDINARY_LANE,v):return false
	for f in ["ticket","commission","registry","second_bottle","courier","vendor","display","service","tier","provenance","line"]:
		if v.has(f):return false
	var profile:Dictionary=customers.get(WORKSHOP_BUYER,{})
	if profile.get("role")!="regular" or profile.get("tutorial")!=false or profile.has("shop_demand_view"):return false
	var seq:int=_visits(s)-int(s.get("visits_left",0))+1
	if seq<1 or int(s.get("visits_left",0))<1:return false
	if v.get("key")!="n11:%d:%d:%d"%[int(s.seed),int(s.day),seq] or v.get("id")!="d%03d.v%02d"%[int(s.day),seq]:return false
	if not str(s.get("exp",{}).get("visits",{}).get("active","")).is_empty():return false
	var primary:Variant=v.get("want")
	var wishes:Variant=v.get("wishes")
	return _workshop_legal_sku(primary) and wishes is Array and not wishes.is_empty() and wishes[0]==primary

func _cargo_shells_overlay(rules:Dictionary)->Dictionary:
	var cfg:Variant=rules.get("cargo_shells_policy",{})
	if not cfg is Dictionary or cfg.get("version")!=CARGO_SHELLS_POLICY or cfg.get("buyer")!=CARGO_SHELLS_BUYER:return {}
	if rules.groups.has(CARGO_SHELLS_GROUP) or not cfg.get("labels") is Dictionary or cfg.get("definitions")!=CARGO_SHELLS_SKUS:return {}
	var overlay:=rules.duplicate(true)
	overlay.groups[CARGO_SHELLS_GROUP]=cfg.labels.duplicate(true)
	for sku in CARGO_SHELLS_SKUS:
		if not item_defs.has(sku) or not _market_raw(sku):return {}
		var definition:Dictionary=item_defs[sku]
		var legal:Variant=definition.get("legal")
		if not _intlike(legal) or int(legal)!=0 or definition.get("category","")!="cargo":return {}
		var labels:Array=overlay.definition_tags.get(sku,[])
		if CARGO_SHELLS_GROUP in labels:return {}
		labels.append(CARGO_SHELLS_GROUP)
		overlay.definition_tags[sku]=labels
	return overlay

func _cargo_shells_enabled(s:Dictionary)->bool:
	return cargo_shells_ready and s.get("cargo_shells_policy")==CARGO_SHELLS_POLICY and _canonical_roster(s) and _has_phase_model(s)

func _cargo_shells_hit(s:Dictionary,v:Dictionary)->bool:
	if not _cargo_shells_enabled(s) or s.get("phase")!="open" or v.get("npc")!=CARGO_SHELLS_BUYER:return false
	if not TradeGroups._ordinary_seeker(TradeGroups.ORDINARY_LANE,v):return false
	for f in ["ticket","commission","registry","second_bottle","courier","vendor","display","service","tier","provenance","line"]:
		if v.has(f):return false
	var profile:Dictionary=customers.get(CARGO_SHELLS_BUYER,{})
	if profile.get("role")!="regular" or profile.get("tutorial")!=false or profile.has("shop_demand_view"):return false
	var left:int=int(s.get("visits_left",0))
	var seq:int=_visits(s)-left+1
	if left<1 or seq<1:return false
	if v.get("key")!="n11:%d:%d:%d"%[int(s.seed),int(s.day),seq] or v.get("id")!="d%03d.v%02d"%[int(s.day),seq]:return false
	if not str(s.get("exp",{}).get("visits",{}).get("active","")).is_empty():return false
	var want:Variant=v.get("want")
	var wishes:Variant=v.get("wishes")
	# Existing deterministic primary, no new draw, no stock or hidden truth lookup.
	return want is String and want in CARGO_SHELLS_SKUS and wishes is Array and not wishes.is_empty() and wishes[0]==want

func _group_for_roll(s:Dictionary,v:Dictionary)->String:
	if trade_group_defs.is_empty() or not TradeGroups._ordinary_seeker(TradeGroups.ORDINARY_LANE,v):return ""
	var key:String=v.key
	if not key.begins_with("n11:"):return ""
	if _pantry_hit(s,v,key):return PANTRY_GROUP
	if _cargo_shells_hit(s,v):return CARGO_SHELLS_GROUP
	var raw:Dictionary=customers.get(v.get("npc",""),{}).get("shop_demand_view",{})
	var id:String=str(raw.get("group",""))
	if id==WORKSHOP_GROUP:return ""
	if not trade_group_rules.get("groups",{}).has(id):
		return WORKSHOP_GROUP if _workshop_hit(s,v) else ""
	var chance:int=clampi(int(raw.get("chance_bp",0)),0,10000)
	return id if (key+":crew-food:v1").sha256_text().left(7).hex_to_int()%10000<chance else ""

func _group_for_visit(s:Dictionary,v:Dictionary)->String:
	var active:String=str(v.get("trade_group",""))
	return active if not active.is_empty() and active==_group_for_roll(s,v) else ""

func _group_suitability(s:Dictionary,v:Dictionary,i:Dictionary)->Dictionary:
	if _group_for_visit(s,v).is_empty():return {}
	return TradeGroups.classify(TradeGroups.ORDINARY_LANE,v,trade_group_defs.get(i.get("def",""),{}),trade_group_rules)

# This exposes only eligibility for an owned current title, never generation keys,
# true grade, customer funds, or any promise to buy.
func public_group_match(uid:String)->String:
	var i:=_find(state,uid)
	if i.is_empty() or not _is_sale(state,i):return "NO_ITEM"
	var result:=_group_suitability(state,state.get("visit",{}),i)
	return str(result.get("reason","TRADE_GROUP_NOT_APPLICABLE"))

func _retail(s:Dictionary,sku:String)->int:
	var base:=int(item_defs[sku].base)
	var price:=maxi(1,_bp(base,int(s.market.get(sku,10000))))
	return maxi(1,_bp(price,int(params.get("sell_bp",11600))))

func _desk_value(s:Dictionary,v:Dictionary,i:Dictionary)->int:
	if _amber_held(s,str(i.uid)):return 0
	if v.side=="offers":return int(v.asks.get(i.uid,0))
	if not _is_sale(s,i):return 0
	var category:=_group_suitability(s,v,i)
	if not category.is_empty() and not category.get("candidate",false):return 0
	var rate:=Encounters.match_bp(v,i.def,item_defs,category.get("candidate",false))
	if rate<=0:return 0
	# Uninspected sale quotes reflect public baseline, not concealed truth.
	var estimated:int=_value(s,i) if i.scanned else 0
	var retail:=_bp(estimated,int(params.get("sell_bp",11600))) if i.scanned else _retail(s,i.def)
	var fair:=maxi(1,_bp(retail,rate))
	return DryBridge.lawful_quote(s.dry,i.uid,fair) if s.has("dry") else fair

func _adjust_bond(s:Dictionary,id:String,delta:int)->void:
	if not s.has("bond"):s.bond={}
	s.bond[id]=clampi(int(s.bond.get(id,0))+delta,-5,5)
	if s.visit.get("npc","")==id:s.visit.bond=s.bond[id]

# Economic identity is a title UID plus bounded factual contents; do not sign hidden composition.
func _wet_basis(s:Dictionary,ids:Variant)->Dictionary:
	var out:Dictionary={}
	var vessels:Dictionary=s.get("dry",{}).get("vessels",{})
	for uid in ids:
		if not vessels.has(uid):continue
		var unit:Dictionary=vessels[uid]
		out[str(uid)]={"serial":int(unit.serial),"volume_ul":DryBridge.Dry.volume(unit),"visible_tag":str(unit.tag)}
	return out

func _wet_line_shape(raw:Variant)->bool:
	if not raw is Dictionary or raw.size()!=3:return false
	if not _intlike(raw.get("serial")) or raw.serial<0 or raw.serial>1000000000:return false
	if not _intlike(raw.get("volume_ul")) or raw.volume_ul<0 or raw.volume_ul>DryBridge.Dry.LIMIT:return false
	if not raw.get("visible_tag") is String or not raw.visible_tag in ["","prism","glow","clear","clouded"]:return false
	return true

func _wet_matches(supplied:Variant,expected:Dictionary)->bool:
	if not supplied is Dictionary or supplied.size()!=expected.size():return false
	for uid in expected:
		if not supplied.has(uid) or not _wet_line_shape(supplied[uid]):return false
		var line:Dictionary=supplied[uid]
		if int(line.serial)!=expected[uid].serial or int(line.volume_ul)!=expected[uid].volume_ul or line.visible_tag!=expected[uid].visible_tag:return false
	return true

func _desk_apply(s:Dictionary,action:String,args:Dictionary)->Dictionary:
	var v:Dictionary=s.visit
	var raw:Variant=args.get("basket")
	if raw is Dictionary:
		for selected_uid in raw:
			if Portable.loaded(s,str(selected_uid)):return _no("PORTABLE_TRANSFER_HELD")
	if raw is Dictionary and s.has("amber") and raw.has(Amber.vessel_uid(s.amber)) and s.amber.status in ["claimed","sold"]:
		return _amber_desk(s,action,args,raw)
	if args.has("amber_basis"):return _no("AMBER_STALE_TICKET")
	if not raw is Dictionary or raw.is_empty() or raw.size()>3 or raw.size()>int(v.cap)-int(v.units):return _no("INVALID_BASKET")
	var ids:Array=raw.keys()
	ids.sort()
	var signature:String=",".join(ids)
	var basis:=_wet_basis(s,ids)
	if args.has("water_basis") and not _wet_matches(args.water_basis,basis):return _no("STALE_WATER_BASIS")
	var signed:bool=int(v.agreed)>0 and signature==v.quote_key
	if action=="desk_trade" and signed and not _wet_matches(v.get("quote_water_basis",{}),basis):return _no("STALE_WATER_BASIS")
	var buying:bool=v.side=="offers"
	var lots:Array=[]
	var subtotal:=0
	for uid in ids:
		var i:=_find(s,str(uid))
		if i.is_empty() or not raw[uid] is Dictionary:return _no("NO_ITEM")
		var shown:=_desk_value(s,v,i)
		if shown<=0:
			var verdict:=_group_suitability(s,v,i) if not buying and _is_sale(s,i) else {}
			return _no("TRADE_GROUP_MISMATCH" if verdict.get("reason","")=="TRADE_GROUP_MISMATCH" else "WRONG_ITEM")
		lots.append({"i":i,"shown":shown})
		subtotal+=shown
	if action=="desk_quote":
		if not _intlike(args.get("price")) or int(args.price)<lots.size():return _no("INVALID_PRICE")
		if buying and int(args.price)>s.cash:return _no("NO_CASH")
		var verdict:=Encounters.terms(v,subtotal,int(args.price),int(v.round))
		if not verdict.ok:return _no(verdict.code)
		if verdict.code=="WALKED":
			_tide_note(s,str(v.npc),false)
			_adjust_bond(s,v.npc,-1)
			_advance(s)
			return _commit(s,"WALKED")
		if int(verdict.price)<lots.size():return _no("INVALID_PRICE")
		v.round+=1
		v.agreed=verdict.price
		v.quote_key=signature
		v.erase("quote_amber_ticket")
		if basis.is_empty():v.erase("quote_water_basis")
		else:v["quote_water_basis"]=basis
		return _commit(s,verdict.code,[{"price":v.agreed}])
	var total:=int(v.agreed) if signed else subtotal
	if total<lots.size() or total>100000:return _no("INVALID_PRICE")
	if buying and total>s.cash:return _no("NO_CASH")
	if not buying and total>v.budget:return _no("OVER_BUDGET")
	if buying:
		# Guarded manual placements always win over implicit AUTO allocation,
		# regardless of UID ordering. All writes are isolated in prospective s.
		for lot in lots:
			var i:Dictionary=lot.i
			var dest:Dictionary=raw[i.uid]
			if dest.is_empty():continue
			if not _place_at(s,i,dest):return _no("INVALID_SLOT")
			s.items.append(i)
		for lot in lots:
			var i:Dictionary=lot.i
			if not raw[i.uid].is_empty():continue
			if not _allocate(s,i):return _no("NO_SPACE")
			s.items.append(i)
	else:
		for lot in lots:
			s.items.erase(lot.i)
			if s.has("dry") and s.dry.vessels.has(lot.i.uid):
				lot["liquid"]=s.dry.vessels[lot.i.uid].duplicate(true)
				s.dry.vessels.erase(lot.i.uid)
				s.dry.rev+=1
	var to_return:Array=[]
	# Allocate the quoted bundle adjustment deterministically, conserving total
	# down to one credit and leaving per-item receipt proofs for other systems.
	var remainder:int=total-lots.size()
	var weight:int=subtotal
	for lot in lots:
		var i:Dictionary=lot.i
		var part:int=1+(remainder*int(lot.shown))/weight
		remainder-=part-1
		weight-=int(lot.shown)
		var rec:={"uid":i.uid,"def":i.def,"npc":v.npc,"direction":"buy" if buying else "sell","credits":part,"day":s.day}
		if lot.has("liquid"):
			rec["liquid"]={"volume_ul":DryBridge.Dry.volume(lot.liquid),"label":lot.liquid.tag}
			rec["liquid_basis"]=basis[i.uid].duplicate(true)
		i.history.append(rec.duplicate(true))
		s.receipts.append(rec)
		_observe(s,"buy" if buying else "sale",i,v.npc,part)
		to_return.append(rec)
		if not buying:ShopPermit.observe_sale(s,v,rec,int(item_defs[i.def].get("legal",0)))
		s.market[i.def]=clampi(int(s.market[i.def])+(70 if buying else -50),int(params.get("market_min_bp",7200)),int(params.get("market_max_bp",13400)))
	if buying:
		s.cash-=total
		s.ledger.purchases+=total
		var rest:Array=([v.item]+v.extra).filter(func(i):return i.uid not in ids)
		for uid in ids:v.asks.erase(uid)
		v.item=rest.pop_front() if not rest.is_empty() else {}
		v.extra=rest
		if not v.item.is_empty():
			v.want=v.item.def
			v.quote=v.asks[v.item.uid]
	else:
		s.cash+=total
		s.ledger.sales+=total
		v.budget-=total
	_adjust_bond(s,v.npc,1)
	s.reputation=mini(int(s.reputation)+1,int(params.get("max_rep",100)))
	s.ledger.closing=s.cash
	v.units+=lots.size()
	v.agreed=0
	v.quote_key=""
	v.erase("quote_amber_ticket")
	v.erase("quote_water_basis")
	if int(v.units)>=int(v.cap) or (buying and v.item.is_empty()) or (not buying and int(v.budget)<=0):_advance(s)
	return _commit(s,"DESK_TRADED",to_return)

# In the verified Bunk Supply front room, our bottle never becomes the booked visitor's lot.
func _front_bottle_room(s:Dictionary)->Dictionary:
	if s.get("phase","")!="open" or not s.get("strict_day",false):return {}
	if s.get("exp",{}).get("life",{}).get("phase","")!="open":return {}
	var guest:Dictionary=s.get("visit",{})
	if guest.get("npc","")!="hen_shi" or guest.get("side","")!="offers" or guest.has("key") or guest.has("registry") or guest.has("second_bottle") or guest.get("commission",false):return {}
	var visit_id:String=str(guest.get("id",""))
	var ticket:String=str(guest.get("ticket",""))
	var lane:Dictionary=s.get("exp",{}).get("visits",{})
	if visit_id.is_empty() or ticket.is_empty() or lane.get("active","")!=ticket:return {}
	var booked:Dictionary=lane.get("rows",{}).get(ticket,{})
	if booked.get("ticket","")!=ticket or booked.get("profile","")!="bunk_supply" or booked.get("source","")!="vendor" or booked.get("state","")!="called":return {}
	return {"visit":visit_id,"ticket":ticket,"rev":int(s.rev)}

func front_owned_folio_room()->Dictionary:
	return _front_bottle_room(state)

func _front_owned_bottle(s:Dictionary,uid:String)->Dictionary:
	if uid.is_empty() or uid in s.get("display",[]) or _amber_held(s,uid) or s.get("dry",{}).get("vessels",{}).has(uid):return {}
	for item in s.items:
		if item.uid==uid and item.def=="bottled_water" and item.x>=0 and item.y>=0 and not item.has("pile"):
			return item
	return {}

func public_front_owned_bottle(uid:String,room:Dictionary)->Dictionary:
	if room.is_empty() or room!=_front_bottle_room(state):return {}
	var item:=_front_owned_bottle(state,uid)
	if item.is_empty():return {}
	var shape:Array=Folio.project(item,{}).get("relief",[])
	if shape.size()!=4:return {}
	return {"uid":uid,"def":item.def,"w":int(item.w),"h":int(item.h),"relief":shape.slice(0,3),
		"book":bool(state.get("folio",false)),"book_price":DESK_BOOK_COST,"signed":bool(item.get("folio_judged",false))}

func _front_owned_folio(s:Dictionary,args:Dictionary)->Dictionary:
	var room:=_front_bottle_room(s)
	if room.is_empty() or args.get("visit")!=room.visit or args.get("ticket")!=room.ticket:return _no("STALE_VISIT")
	var uid:Variant=args.get("uid")
	if not uid is String or _front_owned_bottle(s,uid).is_empty():return _no("FRONT_OWNED_BOTTLE_ONLY")
	match args.get("kind"):
		"book":return _folio_apply(s,"folio_book",args,true)
		"judge":
			if not s.get("folio",false):return _no("FOLIO_BOOK_REQUIRED")
			return _folio_apply(s,"folio_judge",args,true)
	return _no("WRONG_ITEM")

func public_folio(uid:String)->Dictionary:
	if _amber_held(state,uid):return {}
	var i:=_find(state,uid)
	if i.is_empty():return {}
	if i.def not in Folio.BASIC:return {}
	var visible:=i.duplicate(true)
	_redact(visible,state)
	visible["book_price"]=DESK_BOOK_COST
	if state.visit.get("commission",false) and not _commission_foreign(state.visit,uid).is_empty():
		visible["manual_estimate"]=true
		visible["service"]=true
		visible["catalog_base"]=int(item_defs[i.def].base)
	return Folio.project(i,visible)

# This marker belongs to an ordinary hand-signed qualification, not the price,
# scan, book purchase, or fee of a guest-owned appraisal.
func _appraisal_registered(s:Dictionary)->bool:
	return not s.get("appraisal_service",{}).get("registration",{}).is_empty()

func _appraisal_stamp(s:Dictionary,i:Dictionary,args:Dictionary)->bool:
	if not s.get("strict_day",false) or not s.get("folio",false) or s.has("appraisal_service"):return false
	var v:Dictionary=s.visit
	if s.phase!="open" or str(args.get("visit",""))!=v.get("id",""):return false
	if v.get("side","") not in ["","offers","seeks"] or v.has("ticket") or v.has("registry") or v.has("second_bottle") or v.get("commission",false):return false
	var uid:String=i.uid
	if _amber_held(s,uid) or i.has("amber_ticket"):return false
	var dry:Dictionary=s.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return false
	if not _is_sale(s,i):
		if v.get("side","")!="offers":return false
		if v.get("item",{}).get("uid","")!=uid and not v.get("extra",[]).any(func(piece):return piece.get("uid","")==uid):return false
	s["appraisal_service"]={"schema":1,"proof":{"uid":uid,"sku":i.def,"day":int(s.day),"rev":int(s.rev)+1,"source":"qualified_manual_folio"},"registration":{}}
	return true

func _can_register_appraisal(s:Dictionary)->bool:
	return s.get("strict_day",false) and _can_prepare(s) and s.exp.life.phase=="prep" and s.visit.is_empty()

func _appraisal_registration_id(day:int,rev:int)->String:
	return "AD-D%05d-R%08d"%[day,rev]

func _register_appraisal(s:Dictionary)->Dictionary:
	if not _can_register_appraisal(s):return _no("APPRAISAL_REGISTER_PREP")
	if not s.get("folio",false) or not s.has("appraisal_service"):return _no("APPRAISAL_NOT_QUALIFIED")
	if _appraisal_registered(s):return _no("APPRAISAL_ALREADY_REGISTERED")
	var receipt:Dictionary={"id":_appraisal_registration_id(int(s.day),int(s.rev)+1),"day":int(s.day),"rev":int(s.rev)+1,"fee":0}
	s.appraisal_service.registration=receipt
	return _commit(s,"APPRAISAL_REGISTERED",[{"registration":receipt.duplicate(true)}])

func _appraisal_registration_view(s:Dictionary)->Dictionary:
	var registered:=_appraisal_registered(s)
	return {"state":"registered" if registered else ("ready" if s.has("appraisal_service") else ("manual_needed" if s.get("folio",false) else "book_needed")),
		"can_register":s.has("appraisal_service") and not registered and _can_register_appraisal(s),
		"receipt":s.get("appraisal_service",{}).get("registration",{}).duplicate(true)}

func _valid_appraisal_service(raw:Dictionary)->bool:
	if not raw.has("appraisal_service"):return true
	var r:Variant=raw.appraisal_service
	if not raw.get("strict_day",false) or not raw.get("folio",false) or not r is Dictionary or r.size()!=3 or r.get("schema")!=1:return false
	var proof:Variant=r.get("proof")
	var registration:Variant=r.get("registration")
	if not proof is Dictionary or proof.size()!=5 or proof.get("source")!="qualified_manual_folio" or not registration is Dictionary:return false
	var uid:Variant=proof.get("uid")
	if not uid is String or _uid_number(uid)<1 or _uid_number(uid)>int(raw.serial) or uid!="i%07d"%_uid_number(uid) or proof.get("sku") not in Folio.BASIC or not item_defs.has(proof.get("sku","")):return false
	if not _intlike(proof.get("day")) or not _intlike(proof.get("rev")) or proof.day<1 or proof.day>raw.day or proof.rev<2 or proof.rev>raw.rev:return false
	if registration.is_empty():return true
	if registration.size()!=4 or not _intlike(registration.get("fee")) or registration.fee!=0:return false
	if not _intlike(registration.get("day")) or not _intlike(registration.get("rev")) or registration.day<proof.day or registration.day>raw.day or registration.rev<=proof.rev or registration.rev>raw.rev:return false
	return registration.get("id")==_appraisal_registration_id(int(registration.day),int(registration.rev))

func _folio_apply(s:Dictionary,action:String,args:Dictionary,front_owned:=false)->Dictionary:
	if action=="folio_book":
		if not _can_prepare(s) and s.phase!="open":return _no("NOT_OPEN")
		if s.get("folio",false):return _no("ALREADY_INSPECTED")
		if s.cash<DESK_BOOK_COST:return _no("NO_CASH")
		s.cash-=DESK_BOOK_COST
		s.ledger.fees+=DESK_BOOK_COST
		s.ledger.closing=s.cash
		s.folio=true
		return _commit(s,"FOLIO_OWNED")
	var i:=_find(s,str(args.get("uid","")))
	if s.phase!="open":return _no("NOT_OPEN")
	if i.is_empty():return _no("NO_ITEM")
	if i.def not in Folio.BASIC:return _no("FOLIO_NOT_COVERED")
	if i.get("folio_judged",false):return _no("ALREADY_SCANNED")
	var grade:Variant=args.get("grade")
	if grade not in ["prime","worn","copy"]:return _no("WRONG_ITEM")
	var expected:String="copy" if i.fake else ("prime" if int(i.quality)>=76 else "worn")
	i.folio_judged=true
	var correct:bool=grade==expected
	var guest_piece:bool=s.visit.get("side","")=="offers" and not _is_sale(s,i)
	var qualification:Array=[]
	if correct:
		if not front_owned and _appraisal_stamp(s,i,args):qualification.append({"kind":"appraisal_qualification"})
		i.known=true
		i.scanned=true
		# Our private inspection is not an observation of the booked customer's goods.
		if not front_owned:_observe(s,"manual_folio",i,s.visit.get("npc",""),0)
		if guest_piece and s.visit.has("key") and s.visit.asks.has(i.uid):
			# Authenticated evidence can correct an overstated seller claim.
			s.visit.asks[i.uid]=mini(int(s.visit.asks[i.uid]),maxi(1,_bp(_value(s,i),int(params.get("buy_bp",7000)))))
			s.visit.quote=s.visit.asks[s.visit.item.uid]
			s.visit.agreed=0
			s.visit.quote_key=""
			s.visit.erase("quote_water_basis")
	elif guest_piece:
		_adjust_bond(s,s.visit.npc,-1)
	return _commit(s,"FOLIO_CORRECT" if correct else "FOLIO_WRONG",qualification)

func _sell_quote(s:Dictionary,v:Dictionary,i:Dictionary) -> int:
	return clampi(_bp(_value(s,i),int(params.get("sell_bp",11600))),1,int(v.budget))

static func _intlike(v:Variant) -> bool:
	return v is int or (v is float and is_finite(v) and absf(v)<9007199254740992.0 and floor(v)==v)

func restore(raw:Dictionary) -> Dictionary:
	raw=_normalize_transport(raw)
	_free_old(raw)
	var verdict:=validate(raw)
	if not verdict.ok: return _no(verdict.code)
	state=raw.duplicate(true)
	if not state.has("kennel"):
		var old:Dictionary=state.get("exp",{}).get("rats",{})
		state.kennel=state.day>1 or int(old.get("cash_cost",0))>0 or old.get("housing",[]).size()>1 or old.has("care_witness") or (not old.get("housing",[]).is_empty() and old.housing[0].pairing)
	_civic_copy_session.clear()
	_portable_window={}
	# A legacy pilot save has no signed wet basis. Preserve funds and rounds but
	# retire only the unverifiable wet agreement; ordinary legacy saves are unchanged.
	var pending:Dictionary=state.visit
	if pending.get("agreed",0)>0 and not pending.has("quote_water_basis") and not _wet_basis(state,str(pending.get("quote_key","")).split(",",false)).is_empty():
		pending.agreed=0
		pending.quote_key=""
	var defaults:=_new_exp(int(state.seed),int(state.day),_setup(state))
	if not state.has("exp"): state["exp"]=defaults
	else:
		for key in ADV_PATHS:
			if state.exp.get(key,{}).is_empty(): state.exp[key]=defaults[key]
	if not state.exp.has("tickets"): state.exp["tickets"]=defaults.tickets
	if not state.exp.has("loan"): state.exp["loan"]=defaults.loan
	if not state.exp.has("wholesale"): state.exp["wholesale"]=defaults.wholesale
	state["edition"]=maxi(4,int(raw.get("edition",1)))
	if not raw.has("exp") or not raw.exp.has("life"): _prepare_life_for(state,str(state.phase))
	for id in item_defs:
		if not state.market.has(id): state.market[id]=10000
	if not state.has("bays"): state["bays"]=1
	if not state.has("display"): state["display"]=[]
	for it in state.items:
		if not it.has("bay"): it.bay=0
		if not it.has("rotated"): it.rotated=false
	for k in ["schema","seed","rng","rev","day","cash","due_day","rent","arrears","misses","visits_left","serial","reputation","last_closed"]:
		state[k]=int(state[k])
	for k in state.ledger: state.ledger[k]=int(state.ledger[k])
	for k in state.market: state.market[k]=int(state.market[k])
	if not state.visit.is_empty():
		for k in ["quote","round","agreed","budget"]: state.visit[k]=int(state.visit[k])
	return _yes("RESTORED",[])

func validate(raw:Dictionary) -> Dictionary:
	raw=_normalize_transport(raw)
	_free_old(raw)
	for k in ["schema","seed","rng","rev","day","cash","due_day","rent","arrears","misses","visits_left","serial","reputation","last_closed"]:
		if not _intlike(raw.get(k)): return {"ok":false,"code":"BAD_SAVE"}
	if not raw.get("kennel",true) is bool:return _no("BAD_KENNEL")
	if not Street.valid(raw,self):return _no("BAD_STREET")
	if not Harbor.valid(self,raw):return _no("BAD_HARBOR")
	if not _tide_valid(raw):return _no("BAD_TIDE_CALL")
	if not raw.get("free_trade",false) is bool or not raw.get("guided_intro",false) is bool or not raw.get("folio",false) is bool or not raw.get("bond",{}) is Dictionary:return {"ok":false,"code":"BAD_SAVE"}
	if raw.has("launch_guidance"):
		if not raw.launch_guidance is String or not raw.launch_guidance in ["free","day1_only"] or raw.get("strict_day")!=true:return {"ok":false,"code":"BAD_GUIDANCE"}
		var pending_guide:bool=raw.launch_guidance=="day1_only" and (raw.day==1 or (raw.day==2 and raw.get("phase")=="settled" and raw.get("last_closed")==1))
		if raw.get("guided_intro")!=pending_guide or raw.get("free_trade")==pending_guide:return {"ok":false,"code":"BAD_GUIDANCE"}
	if raw.has("npc_roster") and not _canonical_roster(raw):return {"ok":false,"code":"BAD_NPC_ROSTER"}
	if raw.has("pantry_demand_policy") and not _pantry_enabled(raw):return {"ok":false,"code":"BAD_PANTRY_POLICY"}
	if raw.has("workshop_demand_policy") and not _workshop_enabled(raw):return {"ok":false,"code":"BAD_WORKSHOP_POLICY"}
	if raw.has("cargo_shells_policy") and not _cargo_shells_enabled(raw):return {"ok":false,"code":"BAD_CARGO_SHELLS_POLICY"}
	if raw.has("ordinary_repeat_policy") and not _adjacent_policy(raw):return {"ok":false,"code":"BAD_REPEAT_POLICY"}
	for id in raw.get("bond",{}):
		if not _valid_npc(str(id)) or not _intlike(raw.bond[id]) or abs(int(raw.bond[id]))>5:return {"ok":false,"code":"BAD_SAVE"}
		if _canonical_npc(str(id)) and not _canonical_roster(raw):return {"ok":false,"code":"BAD_NPC_ROSTER"}
	for k in ["profession","difficulty","phase","callback","memory_uid","memory_status"]:
		if not raw.get(k) is String: return {"ok":false,"code":"BAD_SAVE"}
	if int(raw.schema)!=VERSION or (_intlike(raw.get("edition",1)) and int(raw.get("edition",1))>5): return {"ok":false,"code":"SAVE_SCHEMA"}
	if not _intlike(raw.get("edition",1)) or int(raw.get("edition",1))<1: return {"ok":false,"code":"BAD_SAVE"}
	if int(raw.get("edition",1))>=4 and not raw.has("exp"): return {"ok":false,"code":"BAD_EXPANSION"}
	if not _intlike(raw.get("bays",1)) or raw.get("bays",1)<1 or raw.get("bays",1)>3: return {"ok":false,"code":"BAD_SAVE"}
	if raw.has("exp") and not _valid_exp(raw.exp,int(raw.day),int(raw.get("edition",1))): return {"ok":false,"code":"BAD_EXPANSION"}
	var has_registry:bool=raw.get("exp",{}).has("registry")
	if has_registry and (registry_def.is_empty() or not bool(raw.get("strict_day",false)) or not Registry.valid(raw.exp.registry,int(raw.day))):
		return {"ok":false,"code":"BAD_REGISTRY"}
	var has_staple:bool=raw.get("exp",{}).has("staple")
	if raw.has("staple_version")!=has_staple or (has_staple and raw.staple_version!=Staple.SCHEMA):return {"ok":false,"code":"BAD_EXPANSION"}
	var has_second:bool=raw.get("exp",{}).has("second_bottle")
	if raw.has("second_bottle_version")!=has_second or (has_second and raw.second_bottle_version!=Second.VERSION):return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
	if raw.get("exp",{}).get("industry",{}).has("second_bottle_collection")!=(
			has_second and raw.exp.second_bottle.get("status")=="keep_complete"):
		return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
	if not _valid_schedule(raw): return {"ok":false,"code":"BAD_SCHEDULE"}
	if not raw.get("start_plan",{}) is Dictionary: return {"ok":false,"code":"BAD_SETUP"}
	if not raw.get("start_plan",{}).is_empty():
		if not careers_script: return {"ok":false,"code":"BAD_SETUP"}
		var check:Variant=careers_script.validate(raw.start_plan,catalog)
		if not _accepted(check) or raw.profession!=raw.start_plan.get("career") or raw.difficulty!=raw.start_plan.get("preset"): return {"ok":false,"code":"BAD_SETUP"}
	elif (not professions.is_empty() and not professions.has(raw.profession)) or (not difficulties.is_empty() and not difficulties.has(raw.difficulty)): return {"ok":false,"code":"BAD_SETUP"}
	if raw.has("guided_walkin_enrollment") and not _guided_walkin_enrolled(raw):return {"ok":false,"code":"BAD_GUIDED_WALKIN_ENROLLMENT"}
	if not _valid_daily_walkins(raw):return {"ok":false,"code":"BAD_WALKIN_DAY"}
	if raw.serial<1 or raw.serial>9999999 or raw.visits_left<0 or raw.visits_left>_visits(raw) or raw.misses<0: return {"ok":false,"code":"BAD_SAVE"}
	if raw.rev<1 or raw.day<1 or raw.rng<1 or raw.rng>=2147483647 or raw.cash<0 or raw.rent<1 or raw.arrears<0 or not raw.phase in ["open","settled","lost"]: return {"ok":false,"code":"BAD_SAVE"}
	if not raw.get("items") is Array or not raw.get("receipts") is Array: return {"ok":false,"code":"BAD_SAVE"}
	for k in ["visit","ledger","market","settlement"]:
		if not raw.get(k) is Dictionary: return {"ok":false,"code":"BAD_SAVE"}
	for k in ["opening","sales","purchases","fees","rent","closing"]:
		if not _intlike(raw.ledger.get(k)) or raw.ledger[k]<0: return {"ok":false,"code":"BAD_SAVE"}
	var refunds:Variant=raw.ledger.get("refunds",0)
	if not _intlike(refunds) or refunds<0 or raw.ledger.opening+raw.ledger.sales+refunds-raw.ledger.purchases-raw.ledger.fees-raw.ledger.rent!=raw.cash or raw.ledger.closing!=raw.cash:
		return {"ok":false,"code":"BAD_LEDGER"}
	if not FoldCase.valid(raw):return {"ok":false,"code":"BAD_FOLD_CUSTODY"}
	if not PortraitFolio.valid(raw):return {"ok":false,"code":"BAD_PORTRAIT_RECEIPT"}
	if not CivicReview.valid(raw):return {"ok":false,"code":"BAD_CIVIC_REVIEW"}
	if not CivicCopy.valid(raw):return {"ok":false,"code":"BAD_CIVIC_COPY"}
	if not ArchiveStaff.valid(raw):return {"ok":false,"code":"BAD_ARCHIVE_PRESENCE"}
	var confirmed_refunds:=0
	var confirmed_equipment_upfront:=0
	var confirmed_equipment_fees:=0
	for receipt in raw.get("exp",{}).get("equipment",{}).get("receipts",[]):
		if receipt.day!=raw.day:continue
		confirmed_refunds+=int(receipt.refund)
		if receipt.kind=="reschedule":confirmed_equipment_fees+=int(receipt.cost)
		else:confirmed_equipment_upfront+=int(receipt.cost)
	var confirmed_staple_upfront:=0
	for receipt in raw.get("exp",{}).get("staple",{}).get("receipts",[]):
		if receipt.day==raw.day:
			confirmed_refunds+=int(receipt.refund)
			confirmed_staple_upfront+=int(receipt.cost)
	if refunds!=confirmed_refunds or confirmed_equipment_upfront+confirmed_staple_upfront>raw.ledger.purchases or confirmed_equipment_fees>raw.ledger.fees:return {"ok":false,"code":"BAD_LEDGER"}
	for id in raw.market:
		if not item_defs.has(id): return {"ok":false,"code":"BAD_MARKET"}
	if raw.has("exp") and int(raw.get("edition",1))>=2 and raw.market.size()!=item_defs.size(): return {"ok":false,"code":"BAD_MARKET"}
	var batch_receipts:Array=[]
	for r in raw.receipts:
		if not r is Dictionary: return {"ok":false,"code":"BAD_RECEIPT"}
		for k in ["uid","def","npc","direction"]:
			if not r.get(k) is String: return {"ok":false,"code":"BAD_RECEIPT"}
		var special_amber:bool=r.def==Amber.RECEIPT_DEF and r.get("kind")=="amber"
		var familiar_receipt:bool=r.npc==Familiar.NPC
		if familiar_receipt and not Familiar.receipt_ok(raw,r):return {"ok":false,"code":"BAD_FAMILIAR_RECEIPT"}
		if _uid_number(r.uid)<1 or _uid_number(r.uid)>raw.serial or (not special_amber and not item_defs.has(r.def)) or not r.direction in ["buy","sell","wholesale"] or (not familiar_receipt and not _valid_npc(r.npc)): return {"ok":false,"code":"BAD_RECEIPT"}
		if _canonical_npc(r.npc) and (not _canonical_roster(raw) or r.direction!="sell" or r.has("registry") or r.has("second_bottle") or r.has("wholesale")):
			return {"ok":false,"code":"BAD_NPC_ROSTER"}
		if special_amber and (r.has("liquid") or r.has("liquid_basis") or r.has("wholesale")):return {"ok":false,"code":"BAD_RECEIPT"}
		if not _intlike(r.get("day")) or r.day<1 or r.day>raw.day or not _intlike(r.get("credits")) or r.credits<1 or r.credits>100000: return {"ok":false,"code":"BAD_RECEIPT"}
		if r.has("liquid_basis"):
			var wet:Variant=r.liquid_basis
			var declared:Variant=r.get("liquid")
			if r.direction!="sell" or r.def!="bottled_water" or not _wet_line_shape(wet) or not declared is Dictionary:return {"ok":false,"code":"BAD_RECEIPT"}
			if not _intlike(declared.get("volume_ul")) or int(declared.volume_ul)!=int(wet.volume_ul) or declared.get("label")!=wet.visible_tag:return {"ok":false,"code":"BAD_RECEIPT"}
		if r.direction=="wholesale":
			if not Wholesale.valid_receipt(r.get("wholesale"),int(raw.day)) or r.npc!=Wholesale.NPC: return {"ok":false,"code":"BAD_RECEIPT"}
			var receipt:Dictionary=r.wholesale
			var lines:Array=receipt.received+receipt.handed_over
			if r.uid!=lines[0].uid or r.def!=lines[0].def or r.day!=receipt.day or r.credits!=receipt.purchases+receipt.sales: return {"ok":false,"code":"BAD_RECEIPT"}
			for line in lines:
				if _uid_number(line.uid)<1 or _uid_number(line.uid)>raw.serial or not item_defs.has(line.def):return {"ok":false,"code":"BAD_RECEIPT"}
			batch_receipts.append(receipt)
	if batch_receipts!=raw.get("exp",{}).get("wholesale",{}).get("receipts",[]):return {"ok":false,"code":"BAD_RECEIPT"}
	for id in item_defs:
		if not raw.market.has(id) and (not raw.has("exp") or int(raw.get("edition",1))<2): continue
		if not _intlike(raw.market.get(id)) or raw.market[id]<int(params.get("market_min_bp",7200)) or raw.market[id]>int(params.get("market_max_bp",13400)): return {"ok":false,"code":"BAD_SAVE"}
	var seen:Dictionary={}
	for i in raw.items:
		if not _valid_item(i) or seen.has(i.uid) or _uid_number(i.uid)>raw.serial: return {"ok":false,"code":"BAD_ITEM"}
		seen[i.uid]=true
	for i in raw.items:
		if not raw.get("display",[]) is Array:return _no("BAD_DISPLAY")
		if i.uid in raw.get("display",[]):
			if i.x<0 or i.y<0 or i.x+i.w>SW or i.y+i.h>SH or int(i.get("bay",0)) not in range(int(raw.get("bays",1))):return _no("BAD_DISPLAY")
			continue
		if not _fit(raw,i,int(i.x),int(i.y)): return {"ok":false,"code":"BAD_ITEM"}
	if raw.has("dry") and (not raw.get("free_trade",false) or not raw.get("strict_day",false) or not raw.dry is Dictionary or not DryBridge.validate(raw.dry,raw.items,int(raw.day))):return {"ok":false,"code":"BAD_DRY"}
	if not _amber_consistent(raw):return {"ok":false,"code":"BAD_AMBER"}
	if not _wf1_cup_ok(raw):return {"ok":false,"code":"BAD_WF1"}
	if not _wf2_check(raw):return {"ok":false,"code":"BAD_WF2"}
	if not CaseRack.check(raw,item_defs):return {"ok":false,"code":"BAD_CASE"}
	if not _valid_piles(raw): return {"ok":false,"code":"BAD_PILE"}
	var disp:Variant=raw.get("display",[])
	if not disp is Array or disp.size()>3: return {"ok":false,"code":"BAD_DISPLAY"}
	var placed:Dictionary={}
	for id in disp:
		if not id is String or not seen.has(id) or placed.has(id): return {"ok":false,"code":"BAD_DISPLAY"}
		placed[id]=true
	var v:Dictionary=raw.visit
	if _workshop_hit(raw,v) and v.get("trade_group")!=WORKSHOP_GROUP:return {"ok":false,"code":"BAD_TRADE_GROUP"}
	if _cargo_shells_hit(raw,v) and v.get("trade_group")!=CARGO_SHELLS_GROUP:return {"ok":false,"code":"BAD_TRADE_GROUP"}
	if v.has("trade_group") and (not raw.get("strict_day",false) or not v.trade_group is String or _group_for_visit(raw,v).is_empty() or v.get("key","")!="n11:%d:%d:%d"%[int(raw.seed),int(raw.day),_visits(raw)-int(raw.visits_left)+1]):
		return {"ok":false,"code":"BAD_TRADE_GROUP"}
	var bulk:bool=v.get("side","")=="wholesale"
	var equipment:bool=v.get("side","")=="equipment"
	var staple:bool=v.get("side","")=="staple"
	var second:bool=v.has("second_bottle")
	var registry:bool=v.has("registry")
	var courier:bool=v.get("side","")==CounterCourier.SIDE
	if not CounterCourier.valid(raw):return {"ok":false,"code":"BAD_COURIER_CUSTODY"}
	var permit:bool=v.get("side","")==ShopPermit.SIDE
	if not ShopPermit.valid(raw):return {"ok":false,"code":"BAD_SHOP_LICENSE"}
	var familiar:bool=v.get("side","")==Familiar.SIDE
	if not _familiar_valid(raw):return {"ok":false,"code":"BAD_FAMILIAR_CUSTODY"}
	var added:bool=bulk or equipment or staple or second or registry or courier or permit or familiar
	if raw.phase=="open" and not added and (raw.visits_left>0)==v.is_empty(): return {"ok":false,"code":"BAD_VISIT"}
	if not v.is_empty():
		if raw.phase!="open" or (raw.visits_left<1 and not added): return {"ok":false,"code":"BAD_SAVE"}
		for k in ["id","npc","side","want","quote_uid"]:
			if not v.get(k) is String: return {"ok":false,"code":"BAD_SAVE"}
		for k in ["quote","round","agreed","budget"]:
			if not _intlike(v.get(k)) or v[k]<0: return {"ok":false,"code":"BAD_SAVE"}
		if courier:
			if v.id!=CounterCourier.VISIT_ID:return {"ok":false,"code":"BAD_VISIT"}
		elif not permit and not familiar and (not _valid_npc(v.npc) or v.id!="d%03d.v%02d"%[int(raw.day),_visits(raw)-int(raw.visits_left)+1]): return {"ok":false,"code":"BAD_VISIT"}
		if _canonical_npc(v.npc) and not _valid_canonical_walkin(raw,v):return {"ok":false,"code":"BAD_NPC_ROSTER"}
		if v.has("key"):
			if v.get("commission",false):
				if not _valid_commission(raw,v,seen):return {"ok":false,"code":"BAD_COMMISSION"}
			elif not _valid_desk_visit(raw,v,seen):return {"ok":false,"code":"BAD_QUOTE"}
		elif v.quote<1 or v.quote>100000 or v.round>1 or (v.agreed>0)!=(v.round>0) or (v.agreed>0)==v.quote_uid.is_empty() or v.agreed>100000 or (v.side=="seeks" and (v.budget<1 or v.agreed>v.budget)) or (v.side=="offers" and v.agreed>v.quote): return {"ok":false,"code":"BAD_QUOTE"}
		if (not courier and not permit and not familiar and not v.side in ["service","wholesale","equipment","staple"] and not item_defs.has(v.want)) or (not courier and not permit and not familiar and not v.side in ["offers","seeks","service","wholesale","equipment","staple"]) or not v.get("item") is Dictionary: return {"ok":false,"code":"BAD_SAVE"}
		if second:
			var chapter:Dictionary=raw.get("exp",{}).get("second_bottle",{})
			var visits:Dictionary=raw.get("exp",{}).get("visits",{})
			if chapter.is_empty() or raw.visits_left!=0 or not v.get("ticket") is String or v.ticket!=visits.get("active"):
				return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
			if v.second_bottle=="review":
				if not chapter.status in ["review_live","inspected","unavailable"] or chapter.review_ticket!=v.ticket or v.side!="service":return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
			elif v.second_bottle=="buyer":
				if not chapter.status in ["transfer_live","unavailable"] or chapter.transfer_ticket!=v.ticket or v.side!="seeks":return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
			else:return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
		if registry:
			if not has_registry or raw.visits_left!=0 or bulk or equipment or staple or second:return {"ok":false,"code":"BAD_REGISTRY"}
			var episode:=Registry.active(raw.exp.registry)
			var is_review:bool=v.registry=="review"
			var is_buyer:bool=v.registry=="buyer"
			if episode.is_empty() or not v.get("ticket") is String or (not is_review and not is_buyer):return {"ok":false,"code":"BAD_REGISTRY"}
			if is_review and (not episode.status in ["review_live","inspected"] or v.ticket!=episode.review_ticket or v.side!="service" or v.npc!="he_lu" or episode.review_day!=raw.day):
				return {"ok":false,"code":"BAD_REGISTRY"}
			if is_buyer and (episode.status!="buyer_live" or v.ticket!=episode.buyer_ticket or v.side!="seeks" or v.npc!="mi_su" or episode.buyer_day!=raw.day):
				return {"ok":false,"code":"BAD_REGISTRY"}
			if v.want!=Registry.SKU or not raw.exp.visits.get("active","").is_empty():return {"ok":false,"code":"BAD_REGISTRY"}
		if staple:
			var calls:Dictionary=raw.get("exp",{}).get("visits",{})
			var st:Dictionary=raw.get("exp",{}).get("staple",{})
			if st.is_empty() or st.registered_day!=0 or not bool(raw.get("strict_day",false)) or raw.visits_left!=0 or v.npc!=Staple.NPC or v.get("vendor")!=Staple.VENDOR or v.want!="":
				return {"ok":false,"code":"BAD_VISIT"}
			if not v.get("ticket") is String or v.ticket.is_empty() or calls.get("active")!=v.ticket or v.round!=0 or v.quote!=1 or v.budget!=0:
				return {"ok":false,"code":"BAD_VISIT"}
			var ticket_data:Dictionary=calls.get("rows",{}).get(v.ticket,{})
			if ticket_data.get("profile")!=Staple.VENDOR:return {"ok":false,"code":"BAD_VISIT"}
		if equipment:
			var calls:Dictionary=raw.get("exp",{}).get("visits",{})
			if not raw.get("exp",{}).has("equipment") or not bool(raw.get("strict_day",false)) or raw.visits_left!=0 or v.npc!=Equipment.NPC or v.get("vendor")!=Equipment.VENDOR or v.want!=Equipment.DEF:
				return {"ok":false,"code":"BAD_VISIT"}
			if not v.get("ticket") is String or v.ticket.is_empty() or calls.get("active")!=v.ticket or v.round!=0 or v.quote!=1 or v.budget!=0:
				return {"ok":false,"code":"BAD_VISIT"}
			var ticket_data:Dictionary=calls.get("rows",{}).get(v.ticket,{})
			if ticket_data.get("profile")!=Equipment.VENDOR:return {"ok":false,"code":"BAD_VISIT"}
		if bulk:
			var wholesale:Dictionary=raw.get("exp",{}).get("wholesale",{})
			var visits:Dictionary=raw.get("exp",{}).get("visits",{})
			if not bool(raw.get("strict_day",false)) or raw.visits_left!=0 or wholesale.get("last_visit_day")!=raw.day or v.npc!=Wholesale.NPC or v.get("vendor")!=Wholesale.VENDOR or v.want!="":
				return {"ok":false,"code":"BAD_VISIT"}
			if not v.get("ticket") is String or v.ticket.is_empty() or visits.get("active")!=v.ticket or v.round!=0 or v.quote!=1 or v.budget!=0:
				return {"ok":false,"code":"BAD_VISIT"}
			var ticket_row:Dictionary=visits.get("rows",{}).get(v.ticket,{})
			if ticket_row.get("profile")!=Wholesale.VENDOR:return {"ok":false,"code":"BAD_VISIT"}
		if v.side=="offers" and (not _valid_item(v.item) or seen.has(v.item.uid) or _uid_number(v.item.uid)>raw.serial or v.item.def!=v.want): return {"ok":false,"code":"BAD_ITEM"}
		if (courier or permit or familiar or v.side in ["seeks","service","wholesale","equipment","staple"]) and not v.item.is_empty(): return {"ok":false,"code":"BAD_SAVE"}
		if v.agreed>0 and not v.has("key"):
			var valid_reference:bool=v.quote_uid==v.item.get("uid","") if v.side=="offers" else seen.has(v.quote_uid)
			if not valid_reference: return {"ok":false,"code":"BAD_QUOTE"}
	if not _valid_appraisal_service(raw):return {"ok":false,"code":"BAD_APPRAISAL_ACCESS"}
	var served:Dictionary={}
	if not raw.get("service_receipts",[]) is Array:return {"ok":false,"code":"BAD_COMMISSION"}
	for service in raw.get("service_receipts",[]):
		if not service is Dictionary or service.get("kind","")!="appraisal" or service.get("owner","")!="guest":return {"ok":false,"code":"BAD_COMMISSION"}
		var id:=str(service.get("uid",""))
		if _uid_number(id)<1 or _uid_number(id)>int(raw.serial) or seen.has(id) or served.has(id):return {"ok":false,"code":"BAD_COMMISSION"}
		served[id]=true
		var fee:Variant=service.get("fee")
		var estimate:Variant=service.get("estimate")
		var attempts:Variant=service.get("attempt")
		if not _intlike(fee) or fee<1 or fee>16 or not _intlike(estimate) or estimate<1 or estimate>9999 or not _intlike(attempts) or attempts<1 or attempts>AppraisalFee.MAX_ATTEMPTS:return {"ok":false,"code":"BAD_COMMISSION"}
		if not service.get("visit") is String or not item_defs.has(service.get("sku","")):return {"ok":false,"code":"BAD_COMMISSION"}
		if service.has("piece") or service.has("remaining"):
			if not _intlike(service.get("piece")) or service.piece<1 or service.piece>2 or not _intlike(service.get("remaining")) or service.remaining<0 or service.remaining>1:return {"ok":false,"code":"BAD_COMMISSION"}
	if not v.get("item",{}).is_empty() and (served.has(v.item.uid) or (v.get("commission",false) and _commission_front(v).any(func(p):return served.has(p.uid)))):return {"ok":false,"code":"BAD_COMMISSION"}
	if not _active_commission_receipts(v,raw.get("service_receipts",[])):return {"ok":false,"code":"BAD_COMMISSION"}
	if not Portable.valid(raw,Callable(self,"_valid_item")):return {"ok":false,"code":"BAD_PORTABLE_CASE"}
	if not _check_asset_titles(raw,seen,v): return {"ok":false,"code":"BAD_ASSET_TITLE"}
	if has_second and not _second_save_consistent(raw,seen):return {"ok":false,"code":"BAD_SECOND_BOTTLE"}
	if not _registry_save_consistent(raw,seen):return {"ok":false,"code":"BAD_REGISTRY"}
	if not _care_save_consistent(raw):return {"ok":false,"code":"BAD_CARE_REGISTRY"}
	return {"ok":true,"code":"VALID"}

func _valid_desk_visit(raw:Dictionary,v:Dictionary,seen:Dictionary)->bool:
	if not raw.get("free_trade",false) or v.side not in ["offers","seeks"] or not v.key is String:return false
	for f in ["cap","units","patience","tone","taste_bp","bond"]:
		if f=="tone" and not v.has(f):continue
		if not _intlike(v.get(f)):return false
	if v.cap<1 or v.cap>3 or v.units<0 or v.units>=v.cap or v.patience<1 or v.patience>4 or v.round>v.patience or absi(int(v.bond))>5:return false
	if not v.wishes is Array or v.wishes.is_empty() or v.wishes.size()>5 or not v.need is Array:return false
	for id in v.wishes:
		if not item_defs.has(id):return false
	if not v.extra is Array or v.extra.size()>2 or not v.asks is Dictionary:return false
	if v.side=="offers":
		var known:=seen.duplicate()
		if v.extra.size()+1!=v.cap-v.units or v.asks.size()!=v.extra.size()+1:return false
		for i in [v.item]+v.extra:
			if not _valid_item(i) or known.has(i.uid) or _uid_number(i.uid)>raw.serial or i.x!=-1 or i.y!=-1:return false
			known[i.uid]=true
			var ask:Variant=v.asks.get(i.uid)
			if not _intlike(ask) or ask<=0 or ask>100000:return false
		if v.quote!=v.asks[v.item.uid]:return false
	elif v.budget<1 or v.agreed>v.budget or not v.extra.is_empty() or not v.asks.is_empty():return false
	if not v.quote_key is String or (v.agreed==0)!=v.quote_key.is_empty() or v.agreed>100000:return false
	if v.has("quote_amber_ticket"):
		var seal:=_amber_offer(raw)
		if seal.is_empty() or v.agreed<1 or v.agreed>v.budget or v.quote_key!=seal.basis.uid or v.quote_amber_ticket!=seal.basis.ticket or v.has("quote_water_basis"):return false
	elif raw.get("amber",{}).get("status")=="claimed" and Amber.vessel_uid(raw.amber) in str(v.quote_key).split(",",false):return false
	if v.has("quote_water_basis"):
		if v.agreed<1:return false
		var basis:=_wet_basis(raw,str(v.quote_key).split(",",false))
		if basis.is_empty() or not _wet_matches(v.quote_water_basis,basis):return false
	return true

func _check_asset_titles(raw:Dictionary,owned:Dictionary,visit:Dictionary)->bool:
	var all:=owned.duplicate()
	var incoming:Dictionary=visit.get("item",{})
	if not incoming.is_empty():
		if all.has(incoming.uid): return false
		all[incoming.uid]=true
	for it in visit.get("extra",[]):
		if all.has(it.uid):return false
		all[it.uid]=true
	var ex:Dictionary=raw.get("exp",{})
	var reserved:Array=CaseRack.reserve(raw.get("case_ledger",{}))
	reserved.append_array(Portable.reserved_uids(raw))
	if raw.has("wf1_cup"):reserved.append(raw.wf1_cup.source.uid)
	if raw.has("wf3_first"):reserved.append(raw.wf3_first.cup.source.uid)
	reserved.append_array(WF2.titles(raw))
	for b in raw.get("case_ledger",{}).get("boxes",{}).values():
		for line in b.children:
			if line.state=="stored" and (not _valid_item(line.stored) or line.stored.x!=-1 or line.stored.y!=-1 or line.stored.bay!=0 or line.stored.has("pile")):return false
	if raw.has("amber"):
		if raw.amber.status!="claimed":reserved.append(Amber.vessel_uid(raw.amber))
		reserved.append(raw.amber.fruit_uid)
	var filed_amber:=_amber_first_archive(raw)
	if not filed_amber.is_empty():
		reserved.append(Amber.vessel_uid(filed_amber.job))
		reserved.append(filed_amber.job.fruit_uid)
	var shop_ops:Dictionary=ex.get("ops",{})
	for machine in shop_ops.get("machines",{}).values():
		for job in machine.get("jobs",[]):
			for item in job.get("units",[]):
				if item is Dictionary: reserved.append(str(item.get("uid","")))
				else: return false
	if adv_modules.has("industry") and not ex.get("industry",{}).is_empty():
		reserved.append_array(adv_modules.industry.reserved_uids(ex.industry))
	var w:Dictionary=ex.get("wholesale",{})
	var dealer_stock:Array=w.get("returns",[]).duplicate()
	for lot in w.get("lots",[]):
		var lot_number:=_uid_number(str(lot.uid))
		if lot_number<=0 or lot_number>raw.serial:return false
		if not lot.sold:dealer_stock.append(lot.item)
	for item in dealer_stock:
		if not _valid_item(item) or int(item.x)!=-1 or int(item.y)!=-1 or int(item.get("bay",0))!=0 or item.has("pile"):
			return false
		reserved.append(item.uid)
	var eq:Dictionary=ex.get("equipment",{})
	var equipment_stock:Array=eq.get("returns",[]).duplicate()
	for o in eq.get("orders",{}).values():
		if not str(o.uid).is_empty() and (_uid_number(o.uid)<1 or _uid_number(o.uid)>raw.serial):return false
		if not o.item.is_empty():equipment_stock.append(o.item)
	for item in equipment_stock:
		if not _valid_item(item) or int(item.x)!=-1 or int(item.y)!=-1 or int(item.get("bay",0))!=0 or item.has("pile") or item.known or item.scanned:return false
		reserved.append(item.uid)
	for f in eq.get("work",{}).values():
		if not f.output_uid.is_empty() and (_uid_number(f.output_uid)<1 or _uid_number(f.output_uid)>raw.serial):return false
	var staple:Dictionary=ex.get("staple",{})
	var communal:Array=staple.get("returns",[]).duplicate()
	for units in staple.get("shelves",{}).values():
		for lot in units:
			if bool(lot.item.get("scanned",false)) or bool(lot.item.get("known",false)):return false
			communal.append(lot.item)
	for item in communal:
		if not _valid_item(item) or int(item.x)!=-1 or int(item.y)!=-1 or int(item.get("bay",0))!=0 or item.has("pile"):return false
		reserved.append(item.uid)
	for i in staple.get("invoices",{}).values():
		if _uid_number(i.uid)<1 or _uid_number(i.uid)>raw.serial or (i.continuous and not owned.has(i.uid)):return false
	for r in staple.get("receipts",[]):
		for id in r.get("units",[]):
			if _uid_number(id)<1 or _uid_number(id)>raw.serial:return false
	for id in reserved:
		var n:=_uid_number(str(id))
		if n<1 or n>int(raw.serial) or all.has(id): return false
		all[id]=true
	return true

func _uid_number(uid:String) -> int:
	if uid.length()!=8 or not uid.begins_with("i") or not uid.substr(1).is_valid_int(): return -1
	return uid.substr(1).to_int()

func _valid_item(v:Variant) -> bool:
	if not v is Dictionary: return false
	for k in ["uid","def","provenance"]:
		if not v.get(k) is String: return false
	for k in ["x","y","w","h","quality","durability"]:
		if not _intlike(v.get(k)): return false
	for k in ["fake","known","scanned"]:
		if not v.get(k) is bool: return false
	if v.has("wf1_source") and not WF1.licensed_title(v,100000):return false
	if not item_defs.has(v.def) or _uid_number(v.uid)<1 or not _intlike(v.get("bay",0)) or int(v.get("bay",0))<0 or not v.get("rotated",false) is bool: return false
	var d:Dictionary=item_defs[v.def]
	if v.has("rot") and (not _intlike(v.rot) or int(v.rot)<0 or int(v.rot)>3 or (int(v.rot)%2==1)!=bool(v.get("rotated",false))): return false
	var w:=clampi(int(d.get("w",1)),1,SW)
	var h:=clampi(int(d.get("h",1)),1,SH)
	if v.get("rotated",false):
		var swap:=w
		w=h
		h=swap
	return v.w==w and v.h==h and v.quality>=0 and v.quality<=100 and v.durability>=0 and v.durability<=100 and v.get("history") is Array

# Presentation-only, read-only eligibility; sale proof is deliberately not consulted.
# A view of an unscanned original grants neither a scan nor a sale.
func public_town_rain_visual_owned(uid:String,visit_id:String,ticket:String,day:int,rev:int,bay:int)->bool:
	if state.is_empty() or state.get("strict_day",false)!=true or state.phase!="open" or state.exp.get("life",{}).get("phase","")!="open" \
		or state.day!=day or state.rev!=rev or bay<0 or bay>=int(state.get("bays",0)) or ticket.is_empty() or uid.is_empty():return false
	var guest:Dictionary=state.visit
	if guest.get("id","")!=visit_id or guest.get("ticket","")!=ticket or guest.get("npc","")!="hua_ji" \
		or guest.get("side","")!="seeks" or guest.get("want","")!="rain_bell" or not guest.get("item",{}).is_empty() \
		or not guest.get("extra",[]).is_empty() or int(guest.get("round",0))!=0 or int(guest.get("agreed",0))!=0 or not str(guest.get("quote_uid","")).is_empty():return false
	for special:String in ["key","cap","registry","second_bottle","commission","permit_docket","courier"]:
		if guest.has(special):return false
	if not adv_modules.has("visits"):return false
	var book:Dictionary=state.exp.get("visits",{})
	var row:Dictionary=book.get("rows",{}).get(ticket,{})
	if book.get("day",-1)!=day or book.get("active","")!=ticket or row.get("state","")!="called" \
		or row.get("profile","")!="town_collect" or row.get("source","")!="credential" or row.get("item","")!="rain_bell" \
		or not row.get("fact",{}).is_empty() or not str(row.get("required_permit","")).is_empty() \
		or int(row.get("planned_day",day+1))>day or int(row.get("due",-1))<day:return false
	var original:Dictionary=_find(state,uid)
	if original.is_empty() or not _is_sale(state,original) or original.get("def","")!="rain_bell" \
		or original.get("scanned",true)!=false or original.get("bay",-1)!=bay or int(original.get("x",-1))<0 or int(original.get("y",-1))<0 \
		or original.has("pile") or original.get("reserved",false) or _amber_held(state,uid) or not WF2.by_uid(state,uid).is_empty():return false
	var dry:Dictionary=state.get("dry",{})
	return not dry.get("vessels",{}).has(uid) and not dry.get("filters",{}).has(uid)

func public_quote(uid:String) -> int:
	if Portable.loaded(state,uid):return 0
	if _amber_held(state,uid):return int(_amber_offer(state).get("fair",0))
	var i:=_find(state,uid)
	var v:Dictionary=state.get("visit",{})
	if v.is_empty() or i.is_empty(): return 0
	if v.has("key"):return _desk_value(state,v,i)
	if state.has("dry") and (state.dry.vessels.has(uid) or state.dry.filters.has(uid)):return 0
	if v.get("second_bottle","")=="buyer":
		var arc:Dictionary=state.exp.get("second_bottle",{})
		if arc.get("status")!="transfer_live" or uid!=arc.a.uid or not _special_accepts(state,v,i):return 0
	if v.get("registry","")=="buyer" and not _registry_accepts(state,v,i):return 0
	return _sell_quote(state,v,i) if v.side=="seeks" else int(v.quote)

func _new_exp(seed:int,day:int=1,setup:Dictionary={}) -> Dictionary:
	var exp:={"market":District.init(),"ops":{},"rats":{},"lore":{},"life":{},"industry":{},"visits":{},"bulletin":{},"longgame":{},"tickets":Tickets.init(day,seed,bool(setup.get("modifiers",{}).get("early_tickets",false))),"loan":Property.init(day),"wholesale":Wholesale.init(day)}
	exp.market.day=day
	if adv_modules.has("ops"):
		var ops_catalog:=catalog.duplicate(true)
		if not setup.is_empty(): ops_catalog["ops_starter"]=setup.get("equipment",["still"]); ops_catalog["ops_price"]=setup.get("modifiers",{})
		exp.ops=adv_modules.ops.init(ops_catalog,seed,day)
	if adv_modules.has("rats"):
		exp.rats=adv_modules.rats.init(day)
		var supplies:Dictionary=setup.get("starter_husbandry",{})
		if not supplies.is_empty():
			var delta:Dictionary={}
			for key in ["feed","water"]:
				delta[key]=maxi(0,int(supplies.get(key,0))-int(exp.rats.get(key,0)))
			adv_modules.rats.receive_supplies(exp.rats,delta)
	if adv_modules.has("lore"):
		exp.lore=adv_modules.lore.init()
		exp.lore.day=day
		for permit in setup.get("permits",[]):
			if permit in ["well","bench","garden","reprint","manifest","kitchen","registry","airwave"]: exp.lore.permits[permit]=day
		for f in setup.get("standing",{}):
			if exp.lore.standing.has(f): exp.lore.standing[f]=int(setup.standing[f])
	if adv_modules.has("life"): exp.life=adv_modules.life.init(day,seed,catalog)
	if adv_modules.has("industry"): exp.industry=adv_modules.industry.init(day,setup.get("industry_equipment",[]),setup.get("modifiers",{}))
	if adv_modules.has("visits"): exp.visits=adv_modules.visits.init(day)
	if adv_modules.has("bulletin"): exp.bulletin=adv_modules.bulletin.init(day,seed,catalog.get("event_board",{}))
	if adv_modules.has("longgame"): exp.longgame=adv_modules.longgame.init(day)
	return exp

func _valid_exp(v:Variant,day:int,edition:int=1) -> bool:
	if not v is Dictionary or not District.validate(v.get("market")) or int(v.market.day)!=day: return false
	if v.has("tickets") and (not Tickets.validate(v.tickets) or int(v.tickets.day)!=day): return false
	if edition>=2 and not v.has("tickets"): return false
	if edition>=4 and not v.has("wholesale"):return false
	if v.has("wholesale") and not Wholesale.valid_state(v.wholesale,day):return false
	if edition>=5 and not v.has("equipment"):return false
	if v.has("equipment") and (edition<5 or not Equipment.valid_state(v.equipment,day)):return false
	if v.has("staple") and not Staple.valid_state(v.staple,day):return false
	if v.has("second_bottle") and (not bool(v.market.owner) or not Second.valid(v.second_bottle,day,int(v.market.owner_day))):return false
	if v.has("loan"):
		if not Property.validate(v.loan) or int(v.loan.day)!=day: return false
		var l:String=v.loan.get("loan",{}).get("status","")
		if l in ["active","defaulted"] and bool(v.market.owner): return false
		if l=="paid" and (not v.market.owner or v.market.charter!="持契产权"): return false
	for key in ADV_PATHS:
		if not v.has(key) and edition<2 and key in ["life","industry","visits"]: continue
		if not v.has(key) and edition<3 and key in ["bulletin","longgame"]: continue
		var section:Variant=v.get(key)
		if not section is Dictionary: return false
		if section.is_empty() and adv_modules.has(key): return false
		if not section.is_empty() and int(section.get("day",-1))!=day: return false
		if not section.is_empty() and adv_modules.has(key) and adv_modules[key].has_method("validate"):
			var test:Variant=adv_modules[key].validate(section)
			if test is Dictionary:
				if not bool(test.get("ok",false)): return false
			elif not bool(test): return false
	return true

func _exp_night(s:Dictionary,closed_day:int,effects:Dictionary={}) -> void:
	District.night(s.exp.market,int(s.day),int(s.seed))
	Tickets.night(s.exp.tickets,closed_day)
	Wholesale.step(s.exp.wholesale,int(s.day))
	if adv_modules.has("bulletin") and not s.exp.bulletin.is_empty():
		var news_result:Dictionary=adv_modules.bulletin.tick(s.exp.bulletin,int(s.day),{"merchant_tier":int(_setup(s).get("merchant_tier",1)),"owned":s.exp.market.owner})
		s["news_report"]=news_result.get("events",[]).duplicate(true)
	var strict:bool=bool(s.get("strict_day",false))
	var total:=clampi(int(effects.get("energy",0)),0,100)
	var remaining:=total
	var ops_used:=0
	var ext_used:=0
	var stored_used:=0
	for key in ["ops","industry","rats","lore"]:
		if not adv_modules.has(key) or s.exp[key].is_empty(): continue
		var script:Script=adv_modules[key]
		if key=="ops":
			var result:Dictionary=script.night(s.exp[key],closed_day,not strict or remaining>0,remaining if strict else -1)
			ops_used=int(result.get("power_used",0))
			remaining=maxi(0,remaining-ops_used)
		elif key=="industry":
			var energy:Variant=remaining if strict else true
			var filter_before:=int(s.exp.industry.get("filter",0))
			script.night(s.exp[key],closed_day,energy)
			var energy_result:Dictionary=s.exp.industry.get("last",{})
			if s.exp.has("equipment") and int(s.exp.industry.get("filter",0))<filter_before:
				for work in energy_result.get("activity",[]):
					if work.rig=="separator":
						Equipment.worked(s.exp.equipment,str(work.job),closed_day)
			ext_used=int(energy_result.get("external_used",0))
			stored_used=int(energy_result.get("stored_used",0))
			remaining=maxi(0,remaining-ext_used)
		elif key=="rats" and not s.get("kennel",true):
			var sleeping:Dictionary=script.init(s.day)
			for field in ["feed","water"]:sleeping[field]=s.exp.rats[field]
			s.exp.rats=sleeping
		else: script.night(s.exp[key])
	s["energy_report"]={"budget":total,"workshop":ops_used,"industrial_grid":ext_used,"industrial_bank":stored_used,
		"surplus":remaining,"strict":strict}
	_tick_visits(s)
	if adv_modules.has("longgame") and not s.exp.longgame.is_empty():
		var result:Variant=adv_modules.longgame.night(s.exp.longgame,closed_day,{"day":s.day,"owned":s.exp.market.owner,
			"owner_day":s.exp.market.owner_day,"reputation":s.reputation,"cash":s.cash,"phase":s.phase,
			"terminal":("loan_default" if s.exp.loan.loan.get("status","")=="defaulted" else "rent_default") if s.phase=="lost" else ""})
		if result is Dictionary: s["longgame_report"]=result.get("events",[]).duplicate(true)

func _observe(s:Dictionary,event:String,i:Dictionary,npc:String,credits:int) -> void:
	Harbor.trade(self,s,event,i,credits)
	_observe_visit(s,event,i,npc,credits)
	if event=="scan":
		_long_observe(s,"inspection",{"uid":i.uid,"def":i.def,"cat":item_defs[i.def].get("category",""),"source":"paid_appraisal","amount":scan_fee(s)})
	if event=="manual_folio":
		_long_observe(s,"manual_inspection",{"uid":i.uid,"def":i.def,"cat":item_defs[i.def].get("category",""),"source":"manual_folio","amount":0})
	if event=="sale":
		var def:Dictionary=item_defs[i.def]
		var fact:Dictionary={"uid":i.uid,"def":i.def,"cat":def.get("category",""),"amount":credits,"npc":npc}
		_long_observe(s,"trade_sale",fact)
		if bool(i.scanned) and not bool(i.fake) and int(def.get("legal",0))>0 and _licensed_for(s,def):
			_long_observe(s,"licensed_sale",fact)
	if not adv_modules.has("lore") or s.exp.lore.is_empty(): return
	var queue_owns:=false
	if adv_modules.has("visits") and adv_modules.visits.has_method("handles_feedback"):
		queue_owns=adv_modules.visits.handles_feedback(s.exp.visits,i.uid)
	adv_modules.lore.observe(s.exp.lore,"scan" if event=="manual_folio" else event,{"day":s.day,"uid":i.uid,"def":i.def,"npc":npc,
		"credits":credits,"fake":i.fake,"scanned":i.scanned,"provenance":i.provenance,"legal":item_defs[i.def].get("legal",0),
		"queue_feedback":queue_owns,"suppress_return":queue_owns,"risk_bp":_board_effects(s,str(item_defs[i.def].category)).get("risk_bp",10000)})

func _exp_view(s:Dictionary) -> Dictionary:
	var counts:Dictionary={}
	var goods:Array=s.items.filter(func(x):return not _amber_held(s,str(x.uid)))
	for i in goods:
		if i.scanned and not i.fake: counts[i.def]=int(counts.get(i.def,0))+1
	var bases:Dictionary={}
	var names:Dictionary={}
	for id in item_defs:
		bases[id]=item_defs[id].base
		names[id]=item_defs[id].name
	var out:={"market":District.view(s.exp.market,{"inventory":counts,"items":goods,"bases":bases,"names":names,"strict":s.get("strict_day",false),"water_batch_receipts":_water_market_receipts(s)}),
		"ops":{},"rats":{},"lore":{},"life":{},"industry":{},"visits":{},"bulletin":{},"longgame":{},"tickets":Tickets.view(s.exp.tickets),"loan":Property.view(s.exp.get("loan",Property.init(s.day)),{"owned":s.exp.market.owner,"renown":s.exp.market.renown})}
	var active:bool=s.visit.get("side","")=="wholesale"
	if active:
		var wh:=_wholesale_context(s)
		out["wholesale"]=Wholesale.public_board(s.exp.wholesale,true,wh.truth,wh.sell_rows)
	else:
		out["wholesale"]=Wholesale.public_board(s.exp.wholesale)
	out.wholesale["ready"]=_wholesale_ready(s)
	var equipment_active:bool=s.visit.get("side","")=="equipment"
	var equipment:Dictionary=s.exp.equipment if s.exp.has("equipment") else Equipment.init(int(s.day))
	out["equipment"]=Equipment.view(equipment,_equipment_ready(s),equipment_active,str(s.visit.get("id","")),
		_equipment_access(s),int(s.cash),item_defs.get(Equipment.DEF,{}))
	out["staple"]=_staple_view(s)
	out["second_bottle"]=_second_view(s)
	var registry_projection:=_registry_view(s)
	if not registry_projection.is_empty():out["registry"]=registry_projection
	var care_projection:=_care_view(s) if s.get("kennel",true) else {}
	if not care_projection.is_empty():out["care_registry"]=care_projection
	var routine:=_routine_ledger_view(s)
	if not routine.is_empty():out["routine_reconciliation"]=routine
	for key in ADV_PATHS:
		if key=="rats" and not s.get("kennel",true):continue
		if adv_modules.has(key) and not s.exp[key].is_empty():
			if key=="life": out[key]=adv_modules[key].view(s.exp[key],{"wallet":s.cash,"permits":_effective_permits(s)+(["freight"] if Street.score(s,"码头工会")>=10 else []),"bags":_bags(s),"risk_bp":clampi(int(_setup(s).get("modifiers",{}).get("risk_bp",10000))-10000,-5000,5000),"fatigue_bp":clampi(int(_setup(s).get("modifiers",{}).get("fatigue_bp",10000))-10000,-4000,4000)})
			elif key=="industry": out[key]=adv_modules[key].view(s.exp[key],{"wallet":s.cash,"day":s.day,"items":goods,"grid_enabled":s.exp.get("life",{}).get("services",{}).has("grid_power"),"wf1_allowed":not _wf3_order_stage(s).is_empty()})
			elif key=="longgame": out[key]=adv_modules[key].view(s.exp[key],{"owned":s.exp.market.owner,"owner_day":s.exp.market.owner_day,"day":s.day})
			else: out[key]=adv_modules[key].view(s.exp[key])
	if not out.lore.is_empty() and adv_modules.has("lore"):
		var outcome:String=adv_modules.lore.outcome(s.exp.lore,{"phase":s.phase,"owned":s.exp.market.owner,"days_owned":maxi(0,int(s.day)-int(s.exp.market.get("owner_day",s.day)))})
		if not s.get("strict_day",false) and not outcome.is_empty() and str(out.lore.get("outcome","")).is_empty() and s.phase=="open":
			out.lore.buttons.append({"action":"lore_ending","label":"登记长期经营结果","args":{}})
	return out


## Private research prototype only. This is no-cost routine filing, not complaint correction.
func _routine_ledger_desk(s:Dictionary)->Dictionary:
	if s.phase!="open" or not bool(s.get("strict_day",false)) or not s.exp.market.owner or not adv_modules.has("visits"):return {}
	if s.visit.get("side")!="service" or s.visit.get("npc")!="ruo_qu":return {}
	if s.exp.lore.hold or not s.exp.lore.case.is_empty():return {}
	var desk:Dictionary=adv_modules.visits.current(s.exp.visits)
	if desk.get("profile")!="seal_circle" or desk.get("service")!="witness" or desk.get("ticket")!=s.visit.get("ticket"):return {}
	var row:Dictionary=s.exp.visits.rows.get(desk.ticket,{})
	if row.get("state")!="called" or int(row.get("called_day",0))!=int(s.day):return {}
	return {"ticket":desk.ticket,"checked":bool(row.get("checked",false)) and int(row.get("seen_day",0))==int(s.day)}

const ROUTINE_POSTED_LIMIT:=8
const ROUTINE_FACT_LIMIT:=128

func _routine_ledger_fact(s:Dictionary,uid:String)->Dictionary:
	if uid.length()!=8 or _uid_number(uid)<=0:return {}
	var lg:Dictionary=s.exp.longgame
	var day:=int(lg.entity_seen.get("licensed_sale|"+uid,0))
	if day<=int(s.exp.market.owner_day) or day>=int(s.day) or int(s.day)-day>ReceiptJournal.HISTORY_DAYS:return {}
	for fact in lg.journal.get(str(day),[]):
		if fact.kind!="licensed_sale" or fact.uid!=uid or int(fact.amount)<1 or not item_defs.has(fact.def):continue
		if int(item_defs[fact.def].get("legal",0))<=0 or not _licensed_for(s,item_defs[fact.def]):return {}
		return fact
	return {}

func _routine_ledger_match(receipt:Dictionary,fact:Dictionary)->bool:
	return receipt.get("direction")=="sell" and receipt.get("uid")==fact.uid and receipt.get("def")==fact.def and \
		int(receipt.get("day",0))==int(fact.day) and int(receipt.get("credits",0))==int(fact.amount)

func _routine_ledger_project(fact:Dictionary)->Dictionary:
	return {"uid":fact.uid,"day":int(fact.day),"def":fact.def,"name":str(item_defs[fact.def].name),"original_paid":int(fact.amount),"sale_event":fact.event_id}

# Direct original proof lookup used for named guard checks; never called per raw receipt by the view.
func _routine_ledger_original(s:Dictionary,uid:String)->Dictionary:
	var fact:=_routine_ledger_fact(s,uid)
	if fact.is_empty():return {}
	for n in range(s.receipts.size()-1,-1,-1):
		if _routine_ledger_match(s.receipts[n],fact):return _routine_ledger_project(fact)
	return {}

func _routine_ledger_offers(s:Dictionary)->Dictionary:
	var lg:Dictionary=s.exp.longgame
	var counted:=0
	var rows_touched:=0
	var raw_touched:=0
	var chosen:Dictionary={}
	var min_day:=maxi(int(s.exp.market.owner_day)+1,int(s.day)-ReceiptJournal.HISTORY_DAYS)
	# Pinned history is at most HISTORY_DAYS per season with MAX_DAILY rows each.
	for day in range(int(s.day)-1,min_day-1,-1):
		var journal:Array=lg.journal.get(str(day),[])
		for idx in range(journal.size()-1,-1,-1):
			rows_touched+=1
			var f:Dictionary=journal[idx]
			if f.kind!="licensed_sale" or str(f.uid).length()!=8 or _uid_number(str(f.uid))<=0 or int(f.amount)<1 or not item_defs.has(f.def) or int(lg.entity_seen.get("licensed_sale|"+str(f.uid),0))!=day:continue
			counted+=1
			if not lg.entity_seen.has("review_resolved|routine:"+str(f.uid)) and int(item_defs[f.def].get("legal",0))>0 and _licensed_for(s,item_defs[f.def]):
				chosen[f.uid]=f
			if counted>=ROUTINE_FACT_LIMIT:break
		if counted>=ROUTINE_FACT_LIMIT:break
	var found:Array=[]
	if not chosen.is_empty():
		# Actual paid retail receipts append in transaction order. One backwards pass
		# establishes exact by-UID matches, never nested in candidate or receipt iteration.
		for raw in range(s.receipts.size()-1,-1,-1):
			raw_touched+=1
			var r:Dictionary=s.receipts[raw]
			var uid:Variant=r.get("uid")
			if not uid is String or not chosen.has(uid):continue
			var f:Dictionary=chosen[uid]
			if not _routine_ledger_match(r,f):continue
			found.append(_routine_ledger_project(f))
			chosen.erase(uid)
			if found.size()>=ROUTINE_POSTED_LIMIT or chosen.is_empty():break
	return {"candidates":found,"stats":{"typed_facts":counted,"retained_rows_touched":rows_touched,"raw_receipt_rows":s.receipts.size(),"raw_rows_touched":raw_touched,"raw_passes":int(raw_touched>0)}}

func _routine_ledger_used_today(s:Dictionary)->bool:
	# A second proof kind cannot accelerate the distinct-date milestone. Existing complaints still settle normally.
	return s.exp.longgame.journal.get(str(s.day),[]).any(func(j:Dictionary)->bool:return j.kind=="review_resolved")

func _routine_ledger_view(s:Dictionary)->Dictionary:
	var d:=_routine_ledger_desk(s)
	if d.is_empty() or not d.checked:return {}
	var today_blocked:=_routine_ledger_used_today(s)
	var offers:Array=[] if today_blocked else _routine_ledger_offers(s).candidates
	return {"ticket":d.ticket,"candidates":offers,"posted_limit":ROUTINE_POSTED_LIMIT,"typed_fact_limit":ROUTINE_FACT_LIMIT,
		"age_days":ReceiptJournal.HISTORY_DAYS,"ready":not offers.is_empty(),"ordinary_file_still_available":true,
		"copy_key":"routine_today" if today_blocked else ("routine_none" if offers.is_empty() else "routine_newest_posted")}

func _routine_ledger_settle(s:Dictionary,a:Dictionary)->Dictionary:
	if not a.get("ticket") is String or not a.get("sale_uid") is String:return _no("ROUTINE_PROOF")
	var d:=_routine_ledger_desk(s)
	if d.is_empty() or a.ticket!=d.ticket:return _no("ROUTINE_DESK")
	if not d.checked:return _no("ROUTINE_CHECK")
	var uid:String=a.sale_uid
	var ref:="routine:"+uid
	if s.exp.longgame.entity_seen.has("review_resolved|"+ref):return _no("ROUTINE_ALREADY")
	if _routine_ledger_used_today(s):return _no("ROUTINE_DAY")
	var fact:=_routine_ledger_fact(s,uid)
	if fact.is_empty():return _no("ROUTINE_ORIGINAL")
	var proof:Dictionary={}
	for x in _routine_ledger_offers(s).candidates:
		if x.uid==uid:proof=x;break
	if proof.is_empty():return _no("ROUTINE_NOT_POSTED")
	# No reservation, amount, party/id, grading or authority is accepted from request data.
	var result:Dictionary=adv_modules.visits.respond(s.exp.visits,"visit_respond",{"id":d.ticket,"choice":"file","day":s.day,"wallet":s.cash})
	if not result.ok or result.get("code")!="VISIT_FILED" or not result.get("advance",false) or int(result.get("cost",-1))!=0 or int(result.get("reward",-1))!=0:return _no("ROUTINE_SEQUENCE")
	# Narrow file witness contract: all grants, restores, consumed assets, care/ownership fields
	# or otherwise unexpected response data are rejected before the prospective state commits.
	const ACK_KEYS=["ok","code","message","advance","cost","reward"]
	for k in result:
		if not k in ACK_KEYS:return _no("ROUTINE_SEQUENCE")
	var closed:Dictionary=s.exp.visits.rows.get(d.ticket,{})
	if closed.get("state")!="fulfilled" or closed.get("ticket")!=d.ticket or closed.get("profile")!="seal_circle" or int(closed.get("seen_day",0))!=int(s.day) or not str(s.exp.visits.active).is_empty() or s.visit.get("ticket")!=d.ticket or _routine_ledger_used_today(s):return _no("ROUTINE_SEQUENCE")
	var event:={"event_id":"day%05d-rev%05d-review_resolved-%s"%[int(s.day),int(s.rev)+1,uid],
		"kind":"review_resolved","id":ref,"day":int(s.day),"uid":uid,"def":proof.def,
		"source":"routine:"+str(d.ticket),"route":"routine_reconciliation","amount":1}
	if not ReceiptJournal.observe(s.exp.longgame,event):return _no("ROUTINE_REJECT")
	_long_observe(s,"appointment_completed",{"uid":d.ticket,"amount":0,"route":"receipt"})
	_advance(s)
	return _commit(s,"ROUTINE_VERIFIED",[{"message":"已核对原有合规交割单。本次未收款或转交货品。","source":proof,"ticket":d.ticket}])

func _water_market_receipts(s:Dictionary) -> Dictionary:
	var proof:Dictionary={}
	var long:Dictionary=s.exp.get("longgame",{})
	var seen:Dictionary=long.get("entity_seen",{})
	var journal:Dictionary=long.get("journal",{})
	for i in s.items:
		if i.def!="cleansed_water" or not i.scanned or i.fake:continue
		var d:=int(seen.get("water_batch|"+str(i.uid),0))
		if d<=0:continue
		for fact in journal.get(str(d),[]):
			if fact.kind=="water_batch" and fact.uid==i.uid and fact.def==i.def and fact.source==i.provenance:
				proof[i.uid]=fact.source
				break
	return proof

# An actual independent supplier choice is the only way to free the single
# activity slot. Passive old saves remain untouched. If an earmarked raw
# purchase was later sold/used by the player, only another real paid grant can
# replace it before capture. It never reopens the completed second batch.
func _wf3_order_stage(s:Dictionary)->String:
	if not s.has("dry") or not s.get("strict_day",false):return ""
	var prior:=WF2.archive(s)
	if not prior.is_empty():
		if s.has("wf1_cup") or not Kit.item(s,str(prior.next_source.uid)).is_empty():return ""
		return "replace"
	if not s.has("wf1_cup"):return "first"
	return "second" if s.get("wf2_piece",{}).get("state")=="stored" else ""

func _apply_expansion(s:Dictionary,key:String,action:String,original:Dictionary,uid:String) -> Dictionary:
	var a:=original.duplicate(true)
	var wf1:bool=key=="industry" and action=="ind_supply" and a.has("wf1_order")
	var step:=_wf3_order_stage(s) if wf1 else ""
	if wf1 and (step.is_empty() or a.get("item")!=WF1.RAW or a.get("wf1_order")!=WF1.MODE):return _no("WF1_SOURCE")
	a.erase("wf1_order")
	a.erase("cask_ready_age")
	a.erase("second_bottle")
	if action=="ind_collect" and str(a.get("rig",""))=="cask":
		var jobs:Array=s.exp.get("industry",{}).get("rigs",{}).get("cask",{}).get("jobs",[])
		for job in jobs:
			if str(job.get("id",""))==str(a.get("job","")) and bool(job.get("ready",false)):
				a["cask_ready_age"]=int(job.get("age",0))
				break
	var serial_before:=int(s.serial)
	var route_record:Dictionary=s.exp.get("life",{}).get("outing",{}).duplicate(true)
	var route_before:=str(route_record.get("location",""))
	# Match the existing called ticket before Visits can resolve it; do not store or trust a caller-supplied service label.
	var visit_kind:=""
	if key=="visits" and action=="visit_respond" and s.visit.get("side")=="service" and adv_modules.has("visits"):
		var desk:Dictionary=adv_modules.visits.current(s.exp.visits)
		if not desk.is_empty() and desk.get("ticket")==s.visit.get("ticket") and desk.get("ticket")==a.get("id") and desk.get("npc")==s.visit.get("npc"):
			visit_kind=str(desk.get("service",""))
	var review_command:bool=key=="visits" and str(s.visit.get("second_bottle",""))=="review" and str(s.visit.get("ticket",""))==str(a.get("id",""))
	a.day=s.day
	a.seed=s.seed
	a.strict=s.get("strict_day",false)
	a.wallet=s.cash
	a.cash=s.cash
	a.arrears=s.arrears
	a.bays=s.bays
	a.phase=s.phase
	a.owned=s.exp.market.owner
	a.owner_day=s.exp.market.owner_day
	a.renown=s.exp.market.renown
	a.permits=[] if s.exp.lore.get("hold",false) else s.exp.lore.get("permits",{}).keys()
	if "manifest" in a.permits: a.permits.append("freight")
	a["preset_modifiers"]=_setup(s).get("modifiers",{}).duplicate(true)
	a.risk_bp=clampi(int(a.preset_modifiers.get("risk_bp",10000))-10000,-5000,5000)
	a.fatigue_bp=clampi(int(a.preset_modifiers.get("fatigue_bp",10000))-10000,-4000,4000)
	a.salvage_limit=2 if not s.get("strict_day",false) or int(s.day)==1 or s.profession=="engineer" else 1
	a.days_owned=maxi(0,int(s.day)-int(s.exp.market.get("owner_day",s.day)))
	var counts:Dictionary={}
	var bases:Dictionary={}
	var own:Array=[]
	var used:=0
	for i in s.items:
		if not _amber_held(s,str(i.uid)) and (key!="market" or (i.scanned and not i.fake)):
			counts[i.def]=int(counts.get(i.def,0))+1
			own.append(i.duplicate(true))
		if not i.has("pile") or i.pile==i.uid: used+=int(i.w)*int(i.h)
	for id in item_defs: bases[id]=item_defs[id].base
	a.inventory=counts
	a.items=own
	a["current_catalog"]={ "role":_setup(s).get("role",""),"industry":s.exp.get("industry",{}).get("rigs",{}).keys() }
	if key=="visits" and not uid.is_empty(): a["uid"]=uid
	if key=="life":
		a.erase("bag_w")
		a.erase("bag_h")
		var bag:=_find(s,str(a.get("bag_uid","")))
		if not bag.is_empty() and _is_sale(s,bag) and "bag" in item_defs[bag.def].get("tags",[]):
			a.bag_w=4
			a.bag_h=3
		elif a.get("bag_uid","")=="freight_bag" and s.get("street",{}).get("claimed",{}).get("码头工会10",false):
			a.bag_w=4
			a.bag_h=3
		elif a.get("bag_uid","")=="canvas":
			a.bag_w=3
			a.bag_h=3
		elif a.get("bag_uid","")!="":return _no("BAD_BAG")
	if key=="life" and Street.score(s,"码头工会")>=10:a.permits.append("freight")
	if key=="industry": a["licences"]=a.permits
	if key=="visits" and s.exp.has("second_bottle"):a["second_bottle"]=_second_context(s)
	a.bases=bases
	a.capacity=int(s.bays)*SW*SH-used-WF2.all_stocks(s).size()
	if action=="ops_archive":
		var selected:=_find(s,uid)
		if selected.is_empty() or not _is_sale(s,selected): return _no("NO_ITEM")
		a.item=selected.def
		a.uid=selected.uid
		var definition:Dictionary=item_defs[selected.def]
		a.public_item={"uid":selected.uid,"def":selected.def,"name":definition.name,"category":definition.get("category","")}
	var care_before:=_care_rat_before(s,action,a) if key=="rats" else {}
	var case_action:bool=key=="ops" and bool(s.get("strict_day",false))
	if case_action and action in ["ops_source_crate","ops_source_key"]:CaseRack.ensure(s)
	var case_family:=""
	if case_action and s.has("case_ledger") and action=="ops_open_crate":
		case_family=str(s.exp.ops.crates.get(a.get("crate",""),{}).get("kind",""))
	var out:Dictionary
	if key=="market":
		a["water_batch_receipts"]=_water_market_receipts(s)
		if action=="market_buyout" and Property.is_active(s.exp.loan): return _no("LOAN_EXISTS")
		out=District.action(s.exp.market,action,a)
	elif key=="tickets": out=Tickets.action(s.exp.tickets,action,a)
	elif key=="loan": out=Property.action(s.exp.loan,action,a)
	else:
		if not adv_modules.has(key) or s.exp[key].is_empty(): return _no("MODULE_PENDING")
		if key=="visits": out=adv_modules.visits.respond(s.exp.visits,action,a)
		else: out=adv_modules[key].action(s.exp[key],action,a)
	if not out.get("ok",false):
		return {"ok":false,"code":out.get("code","REFUSED"),"events":[{"message":out.get("message","")}],"rev":int(state.rev)}
	var cost:=int(out.get("cost",0))
	var reward:=int(out.get("reward",0))
	if cost<0 or reward<0 or cost>s.cash: return _no("NO_CASH")
	if case_action and s.has("case_ledger"):
		var l:Dictionary=s.case_ledger
		if action=="ops_source_crate":
			var cid:String=out.events[0].crate
			if not CaseRack.enroll(s,cid,item_defs,"supplier",cost):return _no("CASE_LAYOUT")
		if action=="ops_source_key":
			var card:=CaseRack.mint(l,str(a.key),"supplier",int(s.day),cost)
			if card.is_empty():return _no("CASE_ID_LIMIT")
			out.events[0]["key_uid"]=card
		if action=="ops_open_crate" and not CaseRack.legacy_consume(l,case_family):return _no("CASE_CARD_LEDGER")
		if action=="ops_sell_crate":
			var sold_case:String=out.events[0].crate
			l.boxes.erase(sold_case)
			if l.staged==sold_case:l.staged=""
	if s.exp.has("second_bottle") and key=="visits" and not _second_visit_result(s,action,a,out):return _no("SECOND_PROOF")
	if not _translate_stock(s,key,out): return _no("NO_SPACE")
	if wf1:
		var sample:=_find(s,"i%07d"%(serial_before+1))
		if int(s.serial)!=serial_before+1 or not _is_sale(s,sample) or not WF1.issue(sample,out.get("grants"),int(s.day),cost):return _no("WF1_SOURCE")
		out["message"]="已购回潮液 · 浮穗来样 %s · %d C"%[sample.uid,cost]
		if step=="second":
			s["wf3_first"]={"cup":s.wf1_cup.duplicate(true),"piece":s.wf2_piece.duplicate(true),"next_source":sample.wf1_source.duplicate(true)}
			s.erase("wf1_cup")
			s.erase("wf2_piece")
		elif step=="replace":
			s.wf3_first.next_source=sample.wf1_source.duplicate(true)
		out.events.append({"kind":"wf1_purchase","uid":sample.uid,"supplier_ref":sample.wf1_source.ref,"credits":cost})
	if s.has("dry") and key=="industry" and action=="ind_supply" and a.get("item","")=="filter_mesh":
		if not Kit.paid_mesh(s,serial_before,cost):return _no("KIT_SOURCE")
	if key=="industry" and s.exp.has("equipment"):
		if action=="ind_filter":
			var exact:Array=out.get("consumed_uids",[])
			if exact.size()==1:Equipment.mount(s.exp.equipment,str(exact[0]),int(s.day))
		elif action=="ind_collect":
			_equipment_production(s,a,serial_before)
	if key=="life" and action=="life_return" and route_before=="exchange_post" and adv_modules.has("visits"):
		for landed in s.items:
			if _uid_number(landed.uid)>serial_before and landed.def in ["dock_pass","last_ticket","harbor_stamp"]:
				adv_modules.visits.observe(s.exp.visits,"route",{"day":s.day,"location":route_before,
					"uid":landed.uid,"def":landed.def,"authorized": "freight" in a.permits or "manifest" in a.permits})
	if not out.get("care_delta",{}).is_empty():
		if not adv_modules.has("rats") or not adv_modules.rats.receive_supplies(s.exp.rats,out.care_delta): return _no("CARE_CAP")
	if key=="life" and action=="life_sleep":
		if not out.get("plan") is Dictionary: return _no("BAD_NIGHT_PLAN")
		s["night_plan"]=out.plan.duplicate(true)
	if key=="visits" and out.get("advance",false):
		if str(s.visit.get("ticket",""))!=str(a.get("id","")) or s.visit.get("side","")!="service": return _no("STALE_VISIT")
		_advance(s)
	s.cash+=reward-cost
	s.ledger.purchases+=cost
	s.ledger.sales+=reward
	s.ledger.closing=s.cash
	if action=="market_branch": s.bays=mini(3,int(s.bays)+1)
	if out.get("ownership_grant",false): _grant_mortgage_deed(s,int(s.day))
	a["visit_kind"]=visit_kind
	if not review_command:_long_from_action(s,action,a,out,serial_before,route_before)
	if key=="industry" and s.exp.has("second_bottle"):_second_industry_result(s,action,a,out,serial_before)
	if key=="rats":_care_rat_result(s,action,out,care_before)
	var events:Array=out.get("events",[]).duplicate(true)
	events.push_front({"message":out.get("message",""),"cost":cost,"reward":reward})
	return _commit(s,str(out.get("code","DONE")),events)

func _translate_stock(s:Dictionary,key:String,out:Dictionary) -> bool:
	var delta:Dictionary=out.get("stock",{}).duplicate(true)
	for u in out.get("consumed_uids",[]):
		var i:=_find(s,str(u))
		if i.is_empty() or _amber_held(s,str(i.uid)) or not _is_sale(s,i) or int(delta.get(i.def,0))>=0: return false
		delta[i.def]+=1
		s.items.erase(i)
	for id in delta:
		while int(delta[id])<0:
			var chosen:Dictionary={}
			for i in s.items:
				if i.def==id and not _amber_held(s,str(i.uid)) and (key!="market" or (i.scanned and not i.fake)):
					chosen=i
					break
			if chosen.is_empty(): return false
			s.items.erase(chosen)
			delta[id]+=1
	_normalize_piles(s)
	for item in out.get("restore_items",[]):
		if not _valid_item(item) or not _find(s,str(item.uid)).is_empty() or int(delta.get(item.def,0))<1: return false
		var restored:Dictionary=item.duplicate(true)
		restored.erase("pile")
		if not _allocate(s,restored): return false
		s.items.append(restored)
		delta[item.def]-=1
	var grants:Array=out.get("grants",[])
	var by_item:Dictionary={}
	for grant in grants:
		if not grant is Dictionary: return false
		var def:=str(grant.get("item",grant.get("def","")))
		if not by_item.has(def): by_item[def]=[]
		for n in range(clampi(int(grant.get("qty",1)),1,128)): by_item[def].append(grant)
	for id in delta:
		if int(delta[id])>0 and not item_defs.has(id): return false
		for index in range(int(delta[id])):
			var i:=_make(s,id,82,false)
			i.scanned=true
			i.known=true
			i.provenance="district_fulfillment"
			var candidates:Array=by_item.get(id,[])
			if index<candidates.size():
				var grant:Dictionary=candidates[index]
				i.provenance=str(grant.get("provenance",grant.get("origin","district_fulfillment")))
				i.quality=clampi(int(grant.get("condition",grant.get("quality",82))),0,100)
				i.durability=clampi(int(grant.get("durability",int(i.quality)-2)),0,100)
				i.fake=bool(grant.get("fake",false))
				i.scanned=false
				i.known=false
			if not _allocate(s,i): return false
			s.items.append(i)
	return true

## Identical policy/geometry for a harmless preview and a single explicit commit.
func preview_stock_group(a:Dictionary)->Dictionary:
	return _stock_group_plan(state,a)

func _stock_group_plan(s:Dictionary,a:Dictionary)->Dictionary:
	if not s.get("strict_day",false) or not _can_prepare(s):return {"ok":false,"code":"GROUP_NOT_READY"}
	if not _intlike(a.get("grab_rev")) or int(a.grab_rev)!=int(s.rev):return {"ok":false,"code":"STALE_GROUP"}
	var ids:Variant=a.get("uids")
	if not ids is Array or ids.size()<2 or ids.size()>16:return {"ok":false,"code":"GROUP_INVALID"}
	for k in ["bay","x","y","turn"]:
		if not _intlike(a.get(k)):return {"ok":false,"code":"GROUP_INVALID"}
	if a.bay<0 or a.bay>=s.bays or a.turn<0 or a.turn>3:return {"ok":false,"code":"GROUP_INVALID"}
	if a.x < -SW or a.x>SW or a.y < -SH or a.y>SH:return {"ok":false,"code":"GROUP_BOUNDS"}
	var wanted:Dictionary={}
	for uid in ids:
		if not uid is String or _uid_number(uid)<1 or wanted.has(uid):return {"ok":false,"code":"GROUP_INVALID"}
		wanted[uid]=true
	var page:Array=[]
	var present:Dictionary={}
	var dry:Dictionary=s.get("dry",{})
	var locked:=CaseRack.reserve(s.get("case_ledger",{}))
	for item in s.items:
		if item.uid in wanted:
			if int(item.get("bay",0))!=int(a.bay) or item.has("pile") or item.get("reserved",false) or item.uid in s.display or item.uid in locked or item.has("amber_ticket") or dry.get("vessels",{}).has(item.uid) or dry.get("filters",{}).has(item.uid):
				return {"ok":false,"code":"GROUP_BLOCKED","blocked_uid":item.uid}
			present[item.uid]=true
		if int(item.get("bay",0))!=int(a.bay) or (item.has("pile") and item.pile!=item.uid):continue
		var shape:Dictionary=item.duplicate()
		shape.rot=int(shape.get("rot",1 if shape.get("rotated",false) else 0))
		page.append(shape)
	if present.size()!=wanted.size():return {"ok":false,"code":"GROUP_BLOCKED"}
	for witness in WF2.all_stocks(s):
		if int(witness.bay)==int(a.bay):page.append(witness)
	return Grid.rigid_stock_plan(page,ids,int(a.turn),Vector2i(int(a.x),int(a.y)),SW,SH)

func _stock_group_place(s:Dictionary,a:Dictionary)->Dictionary:
	var p:=_stock_group_plan(s,a)
	if not p.ok:return _no(str(p.code))
	if p.unchanged:return _no("GROUP_UNCHANGED")
	var by_uid:Dictionary={}
	for rec in p.footprints:by_uid[rec.uid]=rec
	for item in s.items:
		if not by_uid.has(item.uid):continue
		var target:Dictionary=by_uid[item.uid]
		for k in ["x","y","w","h","rot"]:item[k]=target[k]
		item.rotated=int(target.rot)%2==1
	return _commit(s,"STOCK_GROUP_PLACED",[{"message":"同组 %d 件已落入本仓"%p.footprints.size()}])

func _rotate_group(s:Dictionary,args:Dictionary) -> Dictionary:
	var ids:Variant=args.get("uids")
	if not ids is Array or ids.size()<2 or ids.size()>16: return _no("BAD_GROUP")
	if not _intlike(args.get("turn",1)): return _no("BAD_GROUP")
	var page:=-1
	for uid in ids:
		var item:=_find(s,str(uid))
		if item.is_empty() or not _is_sale(s,item) or (item.has("pile") and item.pile!=item.uid): return _no("BAD_GROUP")
		var bay:=int(item.get("bay",0))
		if page<0: page=bay
		if page!=bay: return _no("BAD_GROUP")
	var items:Array=[]
	for item in s.items:
		if int(item.get("bay",0))==page and (not item.has("pile") or item.pile==item.uid):
			var model:Dictionary=item.duplicate(true)
			model.rot=int(model.get("rot",1 if model.get("rotated",false) else 0))
			items.append(model)
	for witness in WF2.all_stocks(s):
		if int(witness.bay)==page:items.append(witness)
	var r:Dictionary=Grid.rotate_group(items,ids,int(args.get("turn",1)),SW,SH)
	if not r.ok: return _no("INVALID_SLOT")
	var result:Dictionary={}
	for item in r.items:
		item.rotated=int(item.rot)%2==1
		result[item.uid]=item
	for index in range(s.items.size()):
		var item:Dictionary=s.items[index]
		if result.has(item.uid): s.items[index]=result[item.uid]
	return _commit(s,"GROUP_ROTATED")

func public_compliance(uid:String) -> String:
	if state.is_empty() or not adv_modules.has("lore") or state.exp.lore.is_empty(): return ""
	var i:=_find(state,uid)
	if i.is_empty() or not _is_sale(state,i): return ""
	var response:Dictionary=adv_modules.lore.preflight(state.exp.lore,{"legal":item_defs[i.def].get("legal",0),"scanned":i.scanned,"provenance":i.provenance,"known_fake":bool(i.scanned and i.fake)})
	return str(response.get("warning",""))

func _accepted(v:Variant)->bool:
	return bool(v.get("ok",false)) if v is Dictionary else bool(v)

func _has_phase_model(s:Dictionary)->bool:
	return adv_modules.has("life") and not s.exp.get("life",{}).is_empty()

func _is_evening(s:Dictionary)->bool:
	return s.phase=="settled" and _has_phase_model(s) and s.exp.life.get("phase","")=="closed_prep"

func _can_prepare(s:Dictionary)->bool:
	return s.phase=="settled" and _has_phase_model(s) and s.exp.life.get("phase","") in ["prep","closed_prep"]

func _display_tags(s:Dictionary)->Array:
	var tags:Array=[]
	for id in s.get("display",[]):
		var item:=_find(s,id)
		if item.is_empty(): continue
		var tag:=str(item_defs[item.def].get("category",""))
		if not tag.is_empty() and not tag in tags: tags.append(tag)
	return tags

func _phase_accepts(s:Dictionary,key:String,action:String)->bool:
	if s.phase=="lost": return false
	if key=="life":
		return _has_phase_model(s)
	if s.phase=="open": return not _has_phase_model(s) or s.exp.life.get("phase","open")=="open"
	if not _can_prepare(s): return false
	if key in ["ops","industry","rats"]: return true
	return false

func _prepare_life_for(s:Dictionary,phase:String)->void:
	if not _has_phase_model(s): return
	var life:Dictionary=s.exp.life
	var args:Dictionary={"day":s.day,"seed":s.seed,"wallet":s.cash}
	if phase=="open" and life.get("phase","")=="prep":
		adv_modules.life.action(life,"life_open",args)
	elif phase=="settled" and life.get("phase","")!="closed_prep":
		if life.get("phase","")=="prep": adv_modules.life.action(life,"life_open",args)
		adv_modules.life.action(life,"life_close",args)
	elif phase=="lost":
		if life.get("phase","")=="open": adv_modules.life.action(life,"life_close",args)
		# Loss is external to the route; no night/economic action can follow a lost game.

func _open_lifecycle(s:Dictionary)->Dictionary:
	if not _has_phase_model(s) or s.phase!="settled" or s.exp.life.get("phase","")!="prep": return _no("NOT_SETTLED")
	var tags:=_display_tags(s)
	var result:Dictionary=adv_modules.life.action(s.exp.life,"life_open",{"day":s.day,"seed":s.seed,"wallet":s.cash,"display_tags":tags})
	if not result.get("ok",false): return _no(str(result.get("code","BAD_NIGHT_PLAN")))
	s.phase="open"
	s.day_effects["display_bonus"]=1 if tags.size()>=3 else 0
	s.day_effects["display_tags"]=tags
	s.visits_left=_visits(s)
	# The marked one-day introduction ends only at a successful D2 opening.
	# Seed an EMPTY journal, never titles. Restoring, closing or opening a lid
	# cannot create it. Earlier, unmarked and already-graduated saves stay as-is.
	var graduating:bool=s.day==2 and s.get("launch_guidance","")=="day1_only" and s.get("guided_intro",false)
	_spawn(s,1)
	if graduating and not s.guided_intro and s.free_trade and not s.has("dry"):
		s["dry"]=DryBridge.create(int(s.seed),int(s.day))
	return _commit(s,"OPENED",result.get("events",[]))

func scan_fee(s:Dictionary={}) -> int:
	if s.is_empty(): s=state
	return maxi(1,int(params.get("scan_cost",4))+int(_setup(s).get("modifiers",{}).get("scan_fee_delta",0)))

func _rent_due_today(s:Dictionary)->int:
	if int(s.day)<int(s.due_day) or s.exp.market.owner or Property.is_active(s.exp.get("loan",{})):return 0
	return int(s.arrears) if s.arrears else int(s.rent)

func _lease_choice(s:Dictionary)->Dictionary:
	# No new save flag: an already-booked, genuine unpaid bill is the authority.
	if not s.get("strict_day",false) or s.phase!="settled" or not _has_phase_model(s):return {}
	if s.exp.life.get("phase","")!="ready_dawn" or int(s.last_closed)!=int(s.day):return {}
	var due:=_rent_due_today(s)
	if due<=0:return {}
	var plan:Dictionary=s.get("night_plan",{})
	if int(plan.get("day",0))!=int(s.day) or not _same_plan(plan,s.exp.life.get("plan",{})):return {}
	var bill:Dictionary=s.settlement
	if bill.get("pending")!=true or bill.get("due")!=due or bill.get("charged")!=0 or int(s.ledger.rent)!=0:return {}
	var cash:=int(s.cash)
	var grace:=maxi(0,int(_setup(s).get("grace",difficulties.get(s.difficulty,{}).get("grace",1)))-int(s.misses))
	return {"plan_id":plan.id,"day":int(s.day),"due_day":int(s.due_day),"due":due,"cash":cash,
		"short":maxi(0,due-cash),"can_pay":cash>=due,"grace_remaining":grace,"defer_ends":grace==0}

func _bill_rent(s:Dictionary,explicit_defer:bool=false) -> String:
	var due:=_rent_due_today(s)
	var outcome:="settled"
	if due>0:
		if s.cash>=due and not explicit_defer:
			s.cash-=due
			s.ledger.rent+=due
			s.arrears=0
			s.misses=0
			s.due_day=int(s.day)+int(params.get("week",7))
			s.rent=mini(int(params.get("max_rent",1100)),_bp(int(s.rent),int(_setup(s).get("rent_bp",difficulties.get(s.difficulty,{}).get("growth_bp",10400)))))
		elif int(s.misses)>=int(_setup(s).get("grace",difficulties.get(s.difficulty,{}).get("grace",1))): outcome="lost"
		else:
			s.arrears=due
			s.misses+=1
			s.due_day=int(s.day)+1
	s.ledger.closing=s.cash
	s.settlement={"charged":s.ledger.rent,"due":due,"grace":s.arrears>0 and outcome!="lost","pending":false}
	return outcome

func _resolve_night(s:Dictionary,auto_open:bool,lease_args:Variant=null)->Dictionary:
	if s.phase!="settled": return _no("NOT_SETTLED")
	var closed_day:=int(s.day)
	var effects:Dictionary={}
	var events:Array=[]
	var plan:Dictionary={}
	if _has_phase_model(s):
		var life:Dictionary=s.exp.life
		if life.get("phase","")=="away": return _no("STILL_AWAY")
		if life.get("phase","")=="closed_prep" and auto_open:
			var sleep_result:Dictionary=adv_modules.life.action(life,"life_sleep",{"day":s.day,"seed":s.seed,"wallet":s.cash})
			if not sleep_result.get("ok",false): return _no(str(sleep_result.get("code","BAD_NIGHT_PLAN")))
			var fee:=int(sleep_result.get("cost",0))
			if fee<0 or fee>s.cash: return _no("NO_CASH")
			s.cash-=fee
			s.ledger.purchases+=fee
			s.ledger.closing=s.cash
			s["night_plan"]=sleep_result.get("plan",{}).duplicate(true)
		if life.get("phase","")!="ready_dawn": return _no("NOT_READY_DAWN")
		plan=s.get("night_plan",{})
		if plan.is_empty() or int(plan.get("day",-1))!=closed_day or not _same_plan(plan,life.get("plan",{})): return _no("BAD_NIGHT_PLAN")
	var defer_payment:=false
	if s.get("strict_day",false) and _has_phase_model(s) and _rent_due_today(s)>0:
		var bill:=_lease_choice(s)
		if bill.is_empty():return _no("LEASE_BILL_MISMATCH")
		if lease_args==null:return _no("LEASE_CHOICE_REQUIRED")
		if not lease_args.get("plan_id") is String or lease_args.plan_id!=bill.plan_id:return _no("LEASE_STALE")
		for key in ["due_day","due"]:
			if not _intlike(lease_args.get(key)) or int(lease_args[key])!=bill[key]:return _no("LEASE_STALE")
		var choice:Variant=lease_args.get("choice")
		if not choice is String or not choice in ["pay","explicit_defer"]:return _no("LEASE_CHOICE")
		defer_payment=choice=="explicit_defer"
		if not defer_payment and not bill.can_pay:return _no("NO_CASH")
	elif lease_args!=null:return _no("LEASE_NOT_DUE")
	effects=plan.get("effects",{}).duplicate(true)
	var outcome:="settled"
	if s.get("strict_day",false): outcome=_bill_rent(s,defer_payment)
	if int(s.settlement.get("due",0))>0:
		var rent_log:="已缴租 %d C。"%int(s.ledger.rent) if s.ledger.rent>0 else ("资金不足，租约结束。" if outcome=="lost" else "租金未清，进入宽限。")
		if defer_payment:rent_log="已确认不缴本期租金，租约终止。" if outcome=="lost" else "已暂缓本期租金，进入宽限。"
		events.append({"type":"rent","message":rent_log})
	var mortgage:Dictionary=Property.night(s.exp.loan,closed_day,int(s.cash))
	if not mortgage.get("ok",false): return _no(str(mortgage.get("code","LOAN_STALE")))
	var loan_debit:=int(mortgage.get("cost",0))
	if loan_debit<0 or loan_debit>s.cash: return _no("NO_CASH")
	s.cash-=loan_debit
	s.ledger.purchases+=loan_debit
	s.ledger.closing=s.cash
	if mortgage.get("ownership_grant",false):
		_grant_mortgage_deed(s,closed_day)
		_long_observe(s,"property_acquired",{"amount":loan_debit,"route":"loan"})
	var outcome_reason:="租约因欠款终止。" if outcome=="lost" else ""
	if mortgage.get("ending",false):
		outcome="lost"
		outcome_reason=str(mortgage.message)
	if not str(mortgage.get("message","")).is_empty(): events.append({"type":"loan","message":mortgage.message})
	if outcome=="lost":
		s.phase="lost"
	var dry_result:=_dry_night(s,closed_day)
	if not dry_result.ok:return _no("DRY_NIGHT")
	if not dry_result.get("incident",{}).is_empty():events.append(dry_result.incident)
	_apply_night_services(s,effects,events,closed_day)
	if s.has("amber"):
		var amber_result:=Amber.apply_dawn(s.amber,closed_day,str(plan.get("id","")))
		if not amber_result.ok:return _no("AMBER_NIGHT")
		if amber_result.has("event"):events.append(amber_result.event)
	s.day+=1
	var equipment_posted:Dictionary=_equipment_dawn(s)
	if not equipment_posted.ok:return _no("EQUIP_DAY")
	var equipment_refund:=int(equipment_posted.get("refund",0))
	if equipment_posted.has("event"):events.append(equipment_posted.event)
	var staple_posted:=_staple_dawn(s)
	if not staple_posted.ok:return _no("STAPLE_DAY")
	for receipt in staple_posted.get("receipts",[]):
		events.append(_staple_event("STAPLE_RESTOCKED" if receipt.kind=="restock" else "STAPLE_RELEASED",receipt))
	if s.exp.has("second_bottle"):Second.tick(s.exp.second_bottle,int(s.day))
	if s.exp.has("registry"):
		var chapter:=Registry.active(s.exp.registry)
		if not chapter.is_empty():Registry.expire(chapter,int(s.day))
	var before_care:Dictionary={}
	if s.exp.rats.has("care_witness"):
		before_care={"feed":int(s.exp.rats.feed),"water":int(s.exp.rats.water)}
	_exp_night(s,closed_day,effects)
	events.append_array(_overnight_events(s))
	events.append_array(s.get("longgame_report",[]))
	events.append_array(s.get("news_report",[]))
	if _has_phase_model(s):
		if outcome=="settled":
			var fold:=FoldCase.after_real_dawn(s,closed_day)
			if not fold.is_empty():events.push_front(fold)
		var dawn:Dictionary=adv_modules.life.action(s.exp.life,"life_dawn",{
			"plan_id":plan.get("id",""),"day":closed_day,"fees_paid":int(plan.get("service_cost",0)),
			"wallet":int(s.cash)+equipment_refund,"rent":s.ledger.rent,"events":events,"ended":outcome=="lost","reason":outcome_reason
		})
		if not dawn.get("ok",false): return _no(str(dawn.get("code","BAD_NIGHT_PLAN")))
		s["dawn_report"]=dawn.get("report",{}).duplicate(true)
		s.erase("night_plan")
		if not before_care.is_empty():_care_dawn(s,closed_day,before_care,outcome=="lost")
	s.ledger=_ledger(s.cash)
	if equipment_refund>0:_equipment_money(s,0,equipment_refund)
	for id in s.market:
		var aim:=10000+District.adjustment(s.exp.market,str(item_defs[id].get("category","")))
		s.market[id]=clampi(aim+(int(s.market[id])-aim)*3/4,int(params.get("market_min_bp",7200)),int(params.get("market_max_bp",13400)))
	if int(s.day)==2: s.callback="route_received" if s.memory_status=="fulfilled" else "route_open"
	else: s.callback=""
	# No restore/open-time backfill. Only a new successful day gets a result.
	if outcome=="lost":s.erase("walkin_day")
	else:_begin_daily_walkins(s)
	_carry_neighbor_day_after_real_dawn(s,closed_day,outcome)
	if outcome=="lost":
		s.phase="lost"
		s.visits_left=0
		s.visit={}
	elif auto_open or not _has_phase_model(s):
		_prepare_life_for(s,"open")
		s.phase="open"
		s.visits_left=_visits(s)
		_spawn(s,1)
	else:
		s.phase="settled"
		s.visits_left=0
		s.visit={}
	return _commit(s,"ENDED" if outcome=="lost" else "NEXT_DAY",events)

func _valid_schedule(raw:Dictionary)->bool:
	if not raw.has("exp") or raw.exp.get("life",{}).is_empty(): return not raw.has("night_plan")
	var life:Dictionary=raw.exp.life
	var tomorrow:=str(life.get("phase",""))
	if raw.phase=="open" and tomorrow!="open": return false
	if raw.phase=="settled" and not tomorrow in ["prep","closed_prep","away","ready_dawn"]: return false
	if raw.phase=="lost" and not tomorrow in ["ended","closed_prep"]: return false
	if tomorrow=="ready_dawn":
		if not raw.get("night_plan") is Dictionary: return false
		if not _same_plan(raw.night_plan,life.get("plan",{})): return false
	elif raw.has("night_plan"): return false
	return true

func _same_plan(a:Dictionary,b:Dictionary)->bool:
	return not a.is_empty() and _plain_tree(a)==_plain_tree(b)

func _bags(s:Dictionary)->Array:
	var out:Array=[{"uid":"canvas","w":3,"h":3,"name":"帆布包"}]
	if s.get("street",{}).get("claimed",{}).get("码头工会10",false):out.append({"uid":"freight_bag","w":4,"h":3,"name":"货运包"})
	for i in s.get("items",[]):
		if _is_sale(s,i) and "bag" in item_defs[i.def].get("tags",[]):
			out.append({"uid":i.uid,"name":item_defs[i.def].name,"w":4,"h":3})
	return out

func _apply_night_services(s:Dictionary,e:Dictionary,events:Array,day:int)->void:
	s["day_effects"]={"guest_referral":clampi(int(e.get("guest_referral",0)),0,2),"cleaning":int(e.get("cleaning",0))}
	if int(e.get("guest_referral",0))>0: events.append({"type":"guests","message":"客源推荐已生效，下一班有额外访客。"})
	if int(e.get("cleaning",0))>0: events.append({"type":"clean","message":"清洁服务完成，次日磨损风险已降低。"})
	if s.get("strict_day",false) and day>=4 and posmod(day*13+int(s.seed)%113,11)==0 and not s.items.is_empty():
		if int(e.get("coverage",0))>0 or int(e.get("cleaning",0))>0:
			events.append({"type":"coverage","message":"昨夜有渗潮，已由服务保护仓内货物。"})
		else:
			var item:Dictionary=s.items[0]
			item.durability=maxi(0,int(item.durability)-8)
			item.scanned=false
			events.append({"type":"wear","message":"渗潮造成一件存货受损，旧鉴定失效。","item":str(item.def)})

func _overnight_events(s:Dictionary)->Array:
	var result:Array=[]
	var p:Dictionary=s.get("energy_report",{})
	if p.get("strict",false):
		result.append({"type":"power","message":"供电 %d；工坊耗电 %d；产业使用外电 %d / 储电 %d；未用 %d。"%[
			p.get("budget",0),p.get("workshop",0),p.get("industrial_grid",0),p.get("industrial_bank",0),p.get("surplus",0)]})
	if adv_modules.has("industry") and not s.exp.industry.is_empty():
		var ind:Dictionary=adv_modules.industry.view(s.exp.industry,{"wallet":s.cash,"day":s.day})
		var details:Array=ind.get("last_report",ind.get("events",[])) if ind.get("last_report",ind.get("events",[])) is Array else []
		if details.is_empty():
			var lost_lines:Array=ind.get("lines",[])
			result.append({"type":"industry","message":str(ind.get("summary","产业批次已结算。"))})
			for i in range(mini(lost_lines.size(),2)): result.append({"type":"industry","message":str(lost_lines[i])})
		else: result.append_array(details.slice(0,8))
	if s.get("kennel",true) and adv_modules.has("rats") and not s.exp.rats.is_empty():
		var z:Dictionary=s.exp.rats.last_report
		var count:int=z.births.size() if z.get("births",[]) is Array else int(z.get("births",0))
		result.append({"type":"animals","message":"鼠舍：新增 %d；用粮 %d；用水 %d。"%[count,int(z.get("feed_used",0)),int(z.get("water_used",0))]})
	if adv_modules.has("ops") and not s.exp.ops.is_empty():
		var ready:=0
		for m in s.exp.ops.get("machines",{}).values():
			for job in m.get("jobs",[]):
				if int(job.get("days_left",-1))==0: ready+=1
		result.append({"type":"ops","message":"设备的待领取工单：%d。"%ready})
	return result

func _skip_mentor(s:Dictionary)->bool:
	# Hints used to double as a calendar switch. Preserve existing saves exactly.
	if not s.has("launch_guidance"):return not bool(_setup(s).get("modifiers",{}).get("hints",true))
	return s.launch_guidance=="free" or int(s.day)>1

func _tick_visits(s:Dictionary)->void:
	if adv_modules.has("visits") and not s.exp.visits.is_empty():
		adv_modules.visits.tick(s.exp.visits,{"day":s.day,"seed":s.seed,"rep":s.reputation,"skip_tutorial":_skip_mentor(s),"lore":s.exp.lore.duplicate(true),"wholesale":bool(s.get("strict_day",false)),"equipment":bool(s.get("strict_day",false)),"staple":bool(s.get("strict_day",false)),
		"staple_enabled":int(s.exp.get("staple",{}).get("registered_day",0))>0})

# Exactly this optional after-roster lane. Reads never call, consume or advance a scheduled visitor.
func _familiar_prior(s:Dictionary)->bool:
	if not Familiar.booth(s) or not s.visit.is_empty() or not int(s.day) in [Familiar.FIRST,Familiar.RETURN]:return false
	if CounterCourier.available(s) or _wholesale_ready(s) or _equipment_ready(s) or _staple_ready(s) or _second_ready(s):return true
	if not _registry_ready(s,Registry.active(s.exp.get("registry",{}))).is_empty():return true
	return ShopPermit.public_view(s,_permit_previous_ready(s)).get("state")=="ready"

# Copy service admission never takes or advances a scheduled visit.
func _civic_copy_available(s:Dictionary)->bool:
	if not CivicCopy.pending(s) or s.phase!="open" or int(s.last_closed)!=int(s.day)-1:return false
	if s.exp.get("life",{}).get("phase","")!="open" or not _portable_window.is_empty():return false
	if CivicReview.live(s) or s.get("staff_presence",{}).get("state","")=="live" or s.get("shop_license",{}).get("stage","")=="live":return false
	if not str(s.exp.get("visits",{}).get("active","")).is_empty():return false
	var guest:Dictionary=s.visit
	if guest.is_empty():
		if int(s.visits_left)!=0:return false
	else:
		if guest.get("side","") not in ["offers","seeks"] or int(guest.get("agreed",0))>0:return false
		for field:String in ["ticket","commission","registry","second_bottle","courier","vendor","service","permit_docket"]:
			if guest.has(field):return false
		var seq:=_visits(s)-int(s.visits_left)+1
		if seq<1 or guest.get("key")!="n11:%d:%d:%d"%[int(s.seed),int(s.day),seq] or guest.get("id")!="d%03d.v%02d"%[int(s.day),seq]:return false
	if _wholesale_ready(s) or _equipment_ready(s) or _staple_ready(s) or _second_ready(s) or CounterCourier.available(s):return false
	if not _registry_ready(s,Registry.active(s.exp.get("registry",{}))).is_empty():return false
	if ShopPermit.public_view(s,_permit_previous_ready(s)).get("state","")=="ready":return false
	return Familiar.project(s,_familiar_prior(s)).get("state","") not in ["invite_first","invite_return"]

func _civic_copy_matches_host(s:Dictionary)->bool:
	return not _civic_copy_session.is_empty() and _civic_copy_session.day==int(s.day) and _civic_copy_session.rev==int(s.rev) and _civic_copy_session.host==s.visit.get("id","")

func retire_civic_copy_view(token:String)->bool:
	# Presentation may relinquish a matching active session on unmount/focus loss only.
	if _civic_copy_session.is_empty() or _civic_copy_session.id!=token:return false
	_civic_copy_session.clear()
	return true

func _civic_copy_apply(s:Dictionary,action:String,a:Dictionary)->Dictionary:
	if action=="civic_copy_book_close":
		if not _portable_window.is_empty() or int(s.visit.get("agreed",0))>0:return _no("CIVIC_COPY_BUSY")
		if s.has(CivicCopy.KEY):return _no("CIVIC_COPY_ALREADY_BOOKED")
		var old:=CivicReview.apply(s,"civic_review_close",a)
		if not old.ok:return _no(str(old.code))
		var booked:=CivicCopy.record(s)
		if booked.is_empty():return _no("BAD_CIVIC_COPY")
		s[CivicCopy.KEY]=booked
		return _commit(s,"CIVIC_COPY_BOOKED")
	if not CivicCopy.matches(s,a):return _no("CIVIC_COPY_WRONG_PAPER")
	if a.get("visit")!=s.visit.get("id","") or not _civic_copy_available(s):return _no("CIVIC_COPY_WAIT")
	if action=="civic_copy_enter":
		if _civic_copy_matches_host(s):return _no("CIVIC_COPY_BUSY")
		# Ephemeral identity only: never consumes or writes the game's deterministic RNG.
		var token:=Crypto.new().generate_random_bytes(16).hex_encode()
		if token.length()!=32:return _no("CIVIC_COPY_BUSY")
		_civic_copy_session={"id":token,"day":int(s.day),"rev":int(s.rev),"host":s.visit.get("id",""),"service":a.service_id}
		return _yes("CIVIC_COPY_ARRIVED",[])
	if action!="civic_copy_claim" or not _civic_copy_matches_host(s):return _no("CIVIC_COPY_NOT_PRESENT")
	if not a.get("session_id") is String or a.session_id!=_civic_copy_session.id or _civic_copy_session.service!=a.service_id:return _no("CIVIC_COPY_NOT_PRESENT")
	var slip:=CivicCopy.issue(s)
	if slip.is_empty():return _no("CIVIC_COPY_ALREADY_RECEIVED")
	return _commit(s,"CIVIC_COPY_RECEIVED",[slip])

func _familiar_anchor(bp:int)->int:
	var base:=int(item_defs.get(Familiar.SKU,{}).get("base",0))
	return _bp(_bp(base,bp),int(params.get("sell_bp",11600))) if base>0 else 0

func _familiar_valid(s:Dictionary)->bool:
	var row:Variant=s.get("familiar_return")
	if s.has("familiar_return"):
		if not row is Dictionary or not row.get("basis_bp") is int:return false
		if int(row.basis_bp)<int(params.get("market_min_bp",7200)) or int(row.basis_bp)>int(params.get("market_max_bp",13400)):return false
		if row.get("stage")=="sold" and row.get("uid") in Portable.reserved_uids(s):return false
	return Familiar.valid(s,_familiar_anchor(int(row.basis_bp) if row is Dictionary else 10000))

func public_familiar_return()->Dictionary:
	if state.is_empty():return {}
	return Familiar.project(state,_familiar_prior(state))

func _permit_previous_ready(s:Dictionary)->bool:
	# These existing optional, dated face-to-face shop appointments retain
	# priority. The permit never calls Visits.take, mutates its rows, or
	# consumes a roster slot. Independent letters and case files remain open
	# before or after this voluntarily entered endpoint.
	if s.get("shop_license",{}).get("stage","")!="waiting" or not s.visit.is_empty():return false
	if _wholesale_ready(s) or _equipment_ready(s) or _staple_ready(s) or _second_ready(s):return true
	return not _registry_ready(s,Registry.active(s.exp.get("registry",{}))).is_empty()

func _take_visit(s:Dictionary,seq:int)->Dictionary:
	if int(s.day)==1 or not adv_modules.has("visits") or s.exp.visits.is_empty(): return {}
	var counts:Dictionary={}
	for i in s.items: counts[i.def]=int(counts.get(i.def,0))+1
	return adv_modules.visits.take(s.exp.visits,{"day":s.day,"seed":s.seed,"slot":seq,"inventory":counts,
		"permits":s.exp.lore.get("permits",{}).keys(),"standing":s.exp.lore.get("standing",{}).duplicate(true)})

func _set_special(s:Dictionary,seq:int,a:Dictionary)->bool:
	var id:=str(a.get("item",""))
	var side:=str(a.get("side",""))
	if not side in ["offers","seeks","service"] or (side!="service" and not item_defs.has(id)): return false
	var npc_id:=str(a.get("npc",""))
	if not _valid_npc(npc_id) or _canonical_npc(npc_id): return false
	var unit:Dictionary={}
	var quote:=1
	var budget:=0
	if side=="offers":
		unit=_make(s,id,clampi(int(a.get("quality",77)),1,100),bool(a.get("fake",false)))
		unit.known=bool(a.get("known",false))
		unit.provenance=str(a.get("provenance","special_visitor"))
		quote=maxi(1,_bp(int(item_defs[id].base),clampi(int(a.get("quote_bp",8000)),3000,20000)))
	elif side=="seeks":
		budget=maxi(1,_bp(int(item_defs[id].base),clampi(int(a.get("budget_bp",14500)),5000,25000)))
		quote=maxi(1,_bp(int(item_defs[id].base),clampi(int(a.get("quote_bp",11000)),3000,20000)))
		budget=maxi(budget,quote+1)
	s.visit={"id":"d%03d.v%02d"%[s.day,seq],"npc":str(a.npc),"side":side,"want":id,
		"item":unit,"quote":quote,"round":0,"agreed":0,"budget":budget,"quote_uid":"",
		"ticket":str(a.get("ticket","")),"display":str(a.get("name",a.npc)),"line":str(a.get("line_zh","")),
		"tier":str(a.get("tier","")),"provenance":str(a.get("provenance",""))}
	return true

# Explicit roster capability, created only for a new independent free run.
func _canonical_roster(s:Dictionary)->bool:
	return s.get("npc_roster","")==Encounters.CANONICAL_ROSTER_V1 and s.get("launch_guidance","")=="free" 		and s.get("strict_day")==true and s.get("free_trade")==true and s.get("guided_intro")==false

func _canonical_npc(id:String)->bool:
	return customers.get(id,{}).get("role","")=="canonical_ordinary_v1"

func _valid_canonical_walkin(s:Dictionary,v:Dictionary)->bool:
	if not _canonical_roster(s) or v.get("side")!="seeks":return false
	for field in ["ticket","commission","registry","second_bottle","courier","vendor","display","service","tier","provenance","line"]:
		if v.has(field):return false
	var key:String="n11:%d:%d:%d"%[int(s.seed),int(s.day),_visits(s)-int(s.visits_left)+1]
	if v.get("key")!=key:return false
	if Encounters._canonical_buyer(key,customers,item_defs.keys(),{"npc_roster":s.npc_roster})!=v.npc:return false
	var profile:Dictionary=customers[v.npc]
	var attrs:Dictionary=profile.canonical_ordinary
	if v.get("wishes")!=attrs.wishes or v.get("want")!=attrs.wishes[0] or v.get("need")!=profile.need:return false
	return v.get("trade_group","")==_group_for_roll(s,v)

func _valid_npc(id:String)->bool:
	if NPC_NAMES.has(id) or customers.has(id): return true
	return adv_modules.has("visits") and adv_modules.visits.has_method("is_special_npc") and adv_modules.visits.is_special_npc(id)

func _observe_visit(s:Dictionary,event:String,i:Dictionary,npc:String,credits:int)->void:
	if event in ["sale","buy","decline","close"]:
		_tide_note(s,str(s.visit.get("npc","")),event in ["sale","buy"] and credits>0)
	if not adv_modules.has("visits") or s.exp.visits.is_empty(): return
	var v:Dictionary=s.visit
	if v.has("registry"):return
	if npc.is_empty(): npc=str(v.get("npc",""))
	adv_modules.visits.observe(s.exp.visits,event,{"day":s.day,"ticket":v.get("ticket",""),"npc":npc,"side":v.get("side",""),
		"uid":i.get("uid",""),"def":i.get("def",""),"credits":credits,"quality":i.get("quality",0),"visit":v.get("id",""),"fake":i.get("fake",false),"scanned":i.get("scanned",false)})

func _special_accepts(s:Dictionary,v:Dictionary,i:Dictionary)->bool:
	if v.get("registry","")=="buyer":return _registry_accepts(s,v,i)
	if str(v.get("ticket","")).is_empty() or not adv_modules.has("visits") or not adv_modules.visits.has_method("accepts"): return true
	return _accepted(adv_modules.visits.accepts(s.exp.visits,str(v.ticket),i))

func _move_group(s:Dictionary,a:Dictionary)->Dictionary:
	var ids:Variant=a.get("uids")
	if not ids is Array or ids.is_empty() or ids.size()>16 or not _intlike(a.get("bay")): return _no("BAD_GROUP")
	var bay:=int(a.bay)
	if bay<0 or bay>=int(s.bays): return _no("INVALID_SLOT")
	var selected:Dictionary={}
	for uid in ids:
		if selected.has(uid): return _no("BAD_GROUP")
		var item:=_find(s,str(uid))
		if item.is_empty() or not _is_sale(s,item) or (item.has("pile") and item.pile!=item.uid): return _no("BAD_GROUP")
		selected[uid]=item
	var moved:=0
	for uid in ids:
		var item:Dictionary=selected[uid]
		if int(item.get("bay",0))==bay: continue
		item.bay=bay
		var pos:=_first_fit(s,item)
		if pos.x<0: return _no("NO_SPACE")
		item.x=pos.x
		item.y=pos.y
		moved+=1
	if moved==0: return _no("SAME_SLOT")
	return _commit(s,"GROUP_MOVED",[{"message":"整组移仓完成，改变了 %d 件的仓位。"%moved}])


func _grant_mortgage_deed(s:Dictionary,day:int)->void:
	s.exp.market.owner=true
	s.exp.market.owner_day=day
	s.exp.market.charter="持契产权"


func _effective_permits(s:Dictionary)->Array:
	if s.exp.lore.get("hold",false): return []
	var p:Array=s.exp.lore.get("permits",{}).keys()
	if "manifest" in p: p.append("freight")
	return p


func _signature(item:Dictionary)->String:
	return "%s|%d|%d|%s|%s|%s|%d×%d"%[item.def,int(item.quality),int(item.durability),str(item.fake),str(item.scanned),
		str(item.provenance),int(item.w),int(item.h)]

func _normalize_piles(s:Dictionary)->void:
	var all:Dictionary={}
	for it in s.items:
		if not it.has("pile"): continue
		if not all.has(it.pile): all[it.pile]=[]
		all[it.pile].append(it)
	for group in all:
		var rows:Array=all[group]
		if rows.size()==1:
			rows[0].erase("pile")
			continue
		var root:Dictionary=rows[0]
		for it in rows:
			if it.uid==group: root=it; break
		for it in rows:
			it.pile=root.uid
			it.x=root.x
			it.y=root.y
			it.bay=root.get("bay",0)

func _valid_piles(s:Dictionary)->bool:
	var all:Dictionary={}
	for it in s.items:
		if not it.has("pile"): continue
		if not it.pile is String or it.pile.is_empty() or not it.scanned: return false
		if not all.has(it.pile): all[it.pile]=[]
		all[it.pile].append(it)
	for id in all:
		var rows:Array=all[id]
		var root:Dictionary={}
		for it in rows:
			if it.uid==id: root=it; break
		if root.is_empty() or rows.size()<2 or rows.size()>int(item_defs[root.def].get("stack",1)): return false
		for it in rows:
			if _signature(it)!=_signature(root) or it.x!=root.x or it.y!=root.y or it.get("bay",0)!=root.get("bay",0): return false
	return true

func _stack(s:Dictionary,a:Dictionary)->Dictionary:
	var ids:Variant=a.get("uids")
	if not ids is Array or ids.size()<2 or ids.size()>16: return _no("BAD_GROUP")
	var found:Array=[]
	for id in ids:
		var item:=_find(s,str(id))
		if item.is_empty() or not _is_sale(s,item) or item in found or not item.scanned: return _no("STACK_PROOF")
		found.append(item)
	var root:Dictionary=found[0]
	var cap:=int(item_defs[root.def].get("stack",1))
	if cap<2: return _no("STACK_LIMIT")
	var collected:Dictionary={}
	for item in found:
		if _signature(item)!=_signature(root): return _no("STACK_MISMATCH")
		collected[item.uid]=item
		if item.has("pile"):
			for member in s.items:
				if member.get("pile","") == item.pile: collected[member.uid]=member
	if collected.size()<2 or collected.size()>cap: return _no("STACK_LIMIT")
	for selected in collected.values():
		selected["pile"]=root.uid
		selected.x=root.x
		selected.y=root.y
		selected.bay=root.get("bay",0)
	return _commit(s,"STACKED",[{"message":"已将 %d 件同状态与来源的货并放；各件收据仍独立。"%collected.size()}])

func _split(s:Dictionary,uid:String)->Dictionary:
	var root:=_find(s,uid)
	if root.is_empty() or not _is_sale(s,root) or not root.has("pile"): return _no("STACK_EMPTY")
	var target:Dictionary={}
	for member in s.items:
		if member.uid!=root.uid and member.get("pile","")==root.pile:
			target=member
			break
	if target.is_empty(): return _no("STACK_EMPTY")
	target.erase("pile")
	if not _allocate(s,target): return _no("NO_SPACE")
	return _commit(s,"STACK_SPLIT",[{"message":"已分出一件并放入空格；物件与收据编号不变。"}])

func _board_effects(s:Dictionary,category:String) -> Dictionary:
	if int(s.get("day",1))<=1 or not adv_modules.has("bulletin"): return {}
	var board:Dictionary=s.get("exp",{}).get("bulletin",{})
	if board.is_empty(): return {}
	return adv_modules.bulletin.effects(board,category,int(s.day))

func _choose_market_item(s:Dictionary,ids:Array,is_supply:bool) -> String:
	if not is_supply or not adv_modules.has("bulletin") or int(s.day)<=1:
		return ids[_rand(s,ids.size())]
	var pool:Array=[]
	var sum:=0
	var customized:=false
	for id in ids:
		var def:Dictionary=item_defs[id]
		var weight:=clampi(int(_board_effects(s,str(def.get("category",""))).get("stock_bp",10000)),3000,22000)
		customized=customized or weight!=10000
		pool.append(weight)
		sum+=weight
	if not customized: return ids[_rand(s,ids.size())]
	var p:=_rand(s,sum)
	for i in range(ids.size()):
		p-=int(pool[i])
		if p<0: return ids[i]
	return ids[0]

func _long_observe(s:Dictionary,k:String,fact:Dictionary) -> void:
	if not adv_modules.has("longgame") or s.exp.longgame.is_empty(): return
	var event:=fact.duplicate(true)
	event["event_id"]="day%05d-rev%05d-%s-%s"%[int(s.day),int(s.rev)+1,k,str(fact.get("uid",""))]
	event["day"]=s.day
	event["kind"]=k
	event["type"]=k
	if event.has("category") and not event.has("cat"): event["cat"]=event.category
	adv_modules.longgame.observe(s.exp.longgame,event)

func _long_from_action(s:Dictionary,action:String,a:Dictionary,out:Dictionary,serial_before:int,route:String)->void:
	if not adv_modules.has("longgame") or s.exp.longgame.is_empty(): return
	var amount:=int(out.get("reward",0))
	match action:
		"market_deliver":
			var track:Dictionary={"canteen":"daily","air":"repair","signal":"archive","cistern":"water","grower":"produce","radio":"electronics",
				"clean_water":"water","fresh_fish":"produce","private_cask":"daily","market_bloom":"produce"}
			var id:=str(a.get("id",""))
			_long_observe(s,"contract_delivered",{"id":id,"source":"market","cat":track.get(id,"daily"),"amount":amount})
		"life_return":
			if not out.get("grants",[]).is_empty(): _long_observe(s,"night_returned",{"route":route,"amount":out.grants.size(),"source":"night"})
		"market_recover":
			for i in s.items:
				if _uid_number(i.uid)>serial_before: _long_observe(s,"route_delivered",{"uid":i.uid,"def":i.def,"route":"dispatch",
					"source":str(a.get("id","")),"cat":item_defs[i.def].category,"amount":1})
		"ops_collect","ind_collect":
			for i in s.items:
				if _uid_number(i.uid)>serial_before:
					var k:=str({"cleansed_water":"water_batch","braid_bloom":"harvest_collected","lumen_fish":"fish_batch","glimmer_draught":"cask_aged"}.get(i.def,""))
					if action=="ops_collect" and i.def in ["line_harness","insulated_case"] and i.provenance=="workshop:"+str(a.get("job","")):
						k="repair_completed"
					if not k.is_empty():
						_long_observe(s,k,{"uid":i.uid,"def":i.def,"source":i.provenance,
							"category":item_defs[i.def].category,"amount":1,"age":int(a.get("cask_ready_age",0))})
		"rat_sell": _long_observe(s,"care_sale",{"uid":str(a.get("uid","")),"source":"rats","amount":amount})
		"lore_case":
			if str(out.get("code","")) in ["LORE_CASE_SETTLED","LORE_REVIEW_ACCEPTED"]:
				_long_observe(s,"review_resolved",{"id":str(a.get("id","")),"amount":1})
		"ops_archive": _long_observe(s,"archive_registered",{"uid":str(a.get("uid","")),"def":str(a.get("item","")),"amount":1})
		"visit_respond":
			if out.get("advance",false) and not str(out.get("code","")).ends_with("DECLINED"):
				_long_observe(s,"appointment_completed",{"uid":str(a.get("id","")),"amount":amount,
					"route":"appraisal" if a.get("visit_kind","")=="appraise" and amount>0 else "receipt"})
		"market_buyout","loan_payoff":
			if s.exp.market.owner:
				_long_observe(s,"property_acquired",{"route":str(a.get("route","loan")),"amount":int(out.get("cost",0))})


func _market_raw(id:String)->bool:
	if not item_defs.has(id): return false
	if item_defs[id].get("source","")!="industry": return true
	return id in ["raw_water","filter_mesh","sealed_casing","substrate_pod","bud_kernel","tidal_egg",
		"luminescent_filament","resonator","sealed_reagent"]


func _normalize_transport(v:Variant) -> Variant:
	if v is Dictionary:
		var out:Dictionary={}
		for k in v: out[k]=_normalize_transport(v[k])
		return out
	if v is Array:
		var out:Array=[]
		for a in v: out.append(_normalize_transport(a))
		return out
	if v is float and is_finite(v) and floor(v)==v and absf(v)<9007199254740992.0:
		return int(v)
	return v


func _licensed_for(s:Dictionary,definition:Dictionary)->bool:
	var required:=str({"archive":"reprint","cargo":"manifest","electronics":"registry","water":"well","repair":"bench",
		"produce":"garden","daily":"kitchen","voucher":"manifest"}.get(str(definition.get("category","")),"registry"))
	return required in _effective_permits(s)

## Additive dealer appointment. No ordinary guest slot, RNG, wallet or UID is touched by readiness.
func _wholesale_ready(s:Dictionary)->bool:
	if not bool(s.get("strict_day",false)) or s.phase!="open" or not s.visit.is_empty() or s.visits_left!=0: return false
	if not adv_modules.has("visits") or not adv_modules.visits.has_method("wholesale_ready") or not adv_modules.visits.has_method("take_wholesale"):return false
	if int(s.exp.wholesale.next_day)!=int(s.day):return false
	for id in Wholesale.SKU:
		if not item_defs.has(id):return false
	return adv_modules.visits.wholesale_ready(s.exp.visits)

func _wholesale_catalog()->Dictionary:
	if adv_modules.has("visits") and adv_modules.visits.has_method("wholesale_profile"):return adv_modules.visits.wholesale_profile()
	return {}

func _wholesale_enter(s:Dictionary)->Dictionary:
	if not _wholesale_ready(s):return _no("WHOLESALE_NOT_READY")
	var appointment:Dictionary=adv_modules.visits.take_wholesale(s.exp.visits,{"day":s.day,"seed":s.seed})
	if appointment.get("vendor")!=Wholesale.VENDOR or appointment.get("npc")!=Wholesale.NPC or not appointment.get("ticket") is String:
		return _no("WHOLESALE_NOT_READY")
	var w:Dictionary=s.exp.wholesale
	var rows:Array=[]
	var profile:=_wholesale_catalog()
	var authored:Array=profile.get("lots",[])
	for slot in Wholesale.fill_slots(w,int(s.day)):
		var id:=Wholesale.catalog_slot(slot)
		var line:Dictionary={}
		if slot<authored.size() and authored[slot] is Dictionary and authored[slot].get("def")==id:
			line=authored[slot]
		var q:=clampi(int(line.get("quality",80+posmod(int(s.seed)+slot*11+int(s.day)*3,11))),80,90)
		var item:=_make(s,id,q,false)
		item.durability=clampi(int(line.get("durability",q-2)),40,100)
		var batch:="fd.%03d.%s"%[int(s.day),id]
		item.provenance="wholesale:"+Wholesale.VENDOR+":"+batch
		rows.append({"slot":slot,"uid":item.uid,"batch":batch,"def":id,"sold":false,
			"label":str(line.get("label",{}).get("zh",item_defs[id].name)),
			"ask_floor":maxi(1,int(line.get("ask",1))),"item":item})
	if not Wholesale.arrive(w,int(s.day),rows):return _no("WHOLESALE_NOT_READY")
	var seq:=_visits(s)+1
	s.visit={"id":"d%03d.v%02d"%[s.day,seq],"npc":Wholesale.NPC,"side":"wholesale","want":"",
		"item":{},"quote":1,"round":0,"agreed":0,"budget":0,"quote_uid":"",
		"ticket":appointment.ticket,"vendor":Wholesale.VENDOR,"display":appointment.get("name",Wholesale.LABEL),
		"line":appointment.get("line_zh","仓页可翻，今天的收据只盖一次。"),"tier":"wholesale"}
	return _commit(s,"WHOLESALE_ENTERED",[{"type":"wholesale_arrival","message":"计白已在柜台展开批发货页。"}])

func _wholesale_context(s:Dictionary)->Dictionary:
	var w:Dictionary=s.exp.wholesale
	var permits:=_effective_permits(s)
	permits.sort()
	var lots:Array=w.lots.duplicate(true)
	for lot in lots:
		var d:Dictionary=item_defs[lot.def]
		lot.w=int(d.get("w",1))
		lot.h=int(d.get("h",1))
		if not lot.sold:
			var fair:=_value(s,lot.item)
			# Signed dealer floor and conservative live fair price; no career supplier discount.
			lot.ask=maxi(int(lot.ask_floor),(fair*102+99)/100)
			if int(d.get("legal",0))>0 and not _licensed_for(s,d):lot.permit="__dealer_permit_missing"
	var bids:Dictionary={}
	var blocked_bids:Dictionary={}
	var offers:Array=[]
	for i in s.items:
		if _amber_held(s,str(i.uid)):
			blocked_bids[i.uid]="AMBER_HELD"
			continue
		if Portable.loaded(s,i.uid):
			blocked_bids[i.uid]="PORTABLE_TRANSFER_HELD"
			continue
		var d:Dictionary=item_defs[i.def]
		var allowed:bool=bool(i.scanned) and not i.fake and int(i.quality)>=55 and int(d.get("legal",0))==0
		var reason:="NO_BID"
		if bool(i.get("reserved",false)):
			allowed=false
			reason="RESERVED_ITEM"
		if i.uid in s.display:
			allowed=false
			reason="DISPLAY_LOCKED"
		var bought_here:=false
		var paid_here:=0
		for h in i.history:
			if h is Dictionary and h.get("vendor")==Wholesale.VENDOR and h.get("direction")=="buy":
				bought_here=bought_here or int(h.get("day",0))==int(s.day)
				paid_here=int(h.get("credits",0))
		var bid:=0
		if allowed and not bought_here:
			bid=maxi(1,_value(s,i)*60/100)
			if paid_here>0:bid=mini(bid,maxi(1,paid_here*60/100))
			bids[i.uid]=bid
		if bought_here and reason=="NO_BID":reason="SAME_VISIT_RETURN"
		if bid<1:blocked_bids[i.uid]=reason
		offers.append({"uid":i.uid,"def":i.def,"label":d.name,"bid":bid,"available":bid>0,
			"reason":"" if bid>0 else reason,"w":i.w,"h":i.h})
	return {"truth":{"rev":s.rev,"stock_rev":w.stock_rev,"day":s.day,"phase":s.phase,
		"market_rev":s.rev,"permit_rev":s.rev,"cash":s.cash,"vendor_cash":w.cash,"bid_limit":Wholesale.BID_LIMIT,
		"seed":s.seed,"visit":s.visit.id,"vendor":Wholesale.VENDOR,"columns":SW,"rows":SH,
		"bays":s.bays,"items":s.items,"lots":lots,"returns":w.returns,"receipts":w.receipts,
		"permits":permits,"bids":bids,"blocked_bids":blocked_bids},"sell_rows":offers}

func _apply_wholesale(s:Dictionary,action:String,args:Dictionary)->Dictionary:
	if s.phase!="open":return _no("NOT_OPEN")
	if action=="wholesale_enter":return _wholesale_enter(s)
	var quote_id:Variant=args.get("quote_id","")
	var w:Dictionary=s.exp.wholesale
	if action=="wholesale_settle":
		if not quote_id is String or quote_id.length()!=64:return _no("STALE_QUOTE")
		for prior in w.receipts:
			if quote_id==prior.quote_id:return _no("DUPLICATE_RECEIPT")
	if s.visit.get("side","")!="wholesale":return _no("WHOLESALE_WINDOW")
	if args.get("visit")!=s.visit.id:return _no("STALE_VISIT")
	var selected:={"buy":args.get("buy"),"sell":args.get("sell")}
	var ctx:=_wholesale_context(s)
	if action=="wholesale_preview":
		var quote:=Wholesale.preview(ctx.truth,selected)
		if not quote.ok:return _no(quote.code)
		var result:=_yes("QUOTED",[])
		result["quote"]=quote
		return result
	var out:=Wholesale.settle(ctx.truth,selected,quote_id)
	if not out.ok:return _no(out.code)
	var done:Dictionary=out.receipt
	var result_assets:Dictionary=out.next
	if int(result_assets.cash)!=int(s.cash)-int(done.purchases)+int(done.sales):return _no("BAD_RESULT")
	s.items=result_assets.items
	s.cash=int(result_assets.cash)
	s.ledger.sales+=int(done.sales)
	s.ledger.purchases+=int(done.purchases)
	s.ledger.closing=s.cash
	w.cash=int(result_assets.vendor_cash)
	w.stock_rev=int(result_assets.stock_rev)
	w.returns=result_assets.returns
	var sold_ids:Array=done.received.map(func(x:Dictionary)->String:return x.uid)
	for lot in w.lots:
		if lot.uid in sold_ids:
			lot.sold=true
			lot.erase("item")
	w.receipts.append(done.duplicate(true))
	var pulse:Dictionary={}
	for line in done.received:
		var landed:=_find(s,line.uid)
		if landed.is_empty():return _no("BAD_RESULT")
		_wholesale_history(s,landed,line,"buy",done.id)
		pulse[line.def]=int(pulse.get(line.def,0))+1
	for line in done.handed_over:
		var item:Dictionary={}
		for transferred in w.returns:
			if transferred.uid==line.uid:
				item=transferred
				break
		if item.is_empty():return _no("BAD_RESULT")
		_wholesale_history(s,item,line,"sell",done.id)
		pulse[line.def]=int(pulse.get(line.def,0))-1
		_long_observe(s,"trade_sale",{"uid":item.uid,"def":item.def,"cat":item_defs[item.def].category,
			"amount":line.amount,"npc":Wholesale.NPC,"source":"wholesale:"+Wholesale.VENDOR})
	for id in pulse:
		if pulse[id]==0:continue
		s.market[id]=clampi(int(s.market[id])+(70 if pulse[id]>0 else -50),
			int(params.get("market_min_bp",7200)),int(params.get("market_max_bp",13400)))
	var first:Dictionary=(done.received+done.handed_over)[0]
	s.receipts.append({"uid":first.uid,"def":first.def,"npc":Wholesale.NPC,"direction":"wholesale",
		"credits":int(done.purchases)+int(done.sales),"day":s.day,"wholesale":done.duplicate(true)})
	var fact:=done.duplicate(true)
	fact["ticket"]=s.visit.ticket
	fact["npc"]=s.visit.npc
	fact["side"]="wholesale"
	adv_modules.visits.observe(s.exp.visits,"wholesale",fact)
	if not str(s.exp.visits.active).is_empty():return _no("BAD_RESULT")
	s.reputation=mini(int(s.reputation)+1,int(params.get("max_rep",100)))
	_advance(s)
	_normalize_piles(s)
	var owned:Dictionary={}
	for i in s.items:owned[i.uid]=true
	s.display=s.display.filter(func(id:String)->bool:return owned.has(id))
	_reconcile_staple(s)
	if not validate(s).ok:return _no("BAD_RESULT")
	return _commit(s,"WHOLESALE_SETTLED",[{"type":"wholesale","message":"批发单已双向交割，柜台仅入账一次。","receipt":done}])

func _wholesale_history(s:Dictionary,i:Dictionary,line:Dictionary,direction:String,bill:String)->void:
	i.history.append({"uid":i.uid,"def":i.def,"npc":Wholesale.NPC,"direction":direction,"credits":line.amount,
		"day":s.day,"vendor":Wholesale.VENDOR,"receipt_id":bill})

## Optional technician; the untouched shop does not mint an item or write this authority at all.
func _equipment_ready(s:Dictionary)->bool:
	if not bool(s.get("strict_day",false)) or s.phase!="open" or not s.visit.is_empty() or s.visits_left!=0:return false
	if not item_defs.has(Equipment.DEF) or not Equipment.scheduled(int(s.day)):return false
	if not adv_modules.has("visits") or not adv_modules.visits.has_method("equipment_ready") or not adv_modules.visits.has_method("take_equipment"):return false
	return adv_modules.visits.equipment_ready(s.exp.visits)

func _equipment_access(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and (s.phase=="open" or _can_prepare(s))

func _equipment_event(out:Dictionary)->Dictionary:
	return {"type":"equipment","code":str(out.get("code","")),"message":str(out.get("message","")),
		"cost":int(out.get("cost",0)),"refund":int(out.get("refund",0)),
		"credits":maxi(int(out.get("refund",0)),int(out.get("cost",0))),"source":Equipment.VENDOR,
		"def":Equipment.DEF,"receipt":out.get("receipt",{}).duplicate(true)}

func _equipment_money(s:Dictionary,cost:int,refund:int,fee:bool=false)->void:
	s.cash+=refund-cost
	if fee:s.ledger.fees+=cost
	else:s.ledger.purchases+=cost
	if refund>0:s.ledger["refunds"]=int(s.ledger.get("refunds",0))+refund
	s.ledger.closing=s.cash

func _equipment_enter(s:Dictionary)->Dictionary:
	if not _equipment_ready(s):return _no("EQUIP_NOT_READY")
	var offered:Dictionary=adv_modules.visits.take_equipment(s.exp.visits,{"day":s.day,"seed":s.seed})
	if offered.get("vendor")!=Equipment.VENDOR or offered.get("npc")!=Equipment.NPC or not offered.get("ticket") is String:
		return _no("EQUIP_VISIT")
	if not s.exp.has("equipment"):s.exp["equipment"]=Equipment.init(int(s.day))
	s.edition=5
	var seq:=_visits(s)+1
	s.visit={"id":"d%03d.v%02d"%[s.day,seq],"npc":Equipment.NPC,"side":"equipment","want":Equipment.DEF,
		"item":{},"quote":1,"round":0,"agreed":0,"budget":0,"quote_uid":"","ticket":offered.ticket,"vendor":Equipment.VENDOR,
		"display":str(offered.get("name",Equipment.LABEL)),"line":str(offered.get("line_zh","现场登记，到期从交接柜领取。")),"tier":"equipment"}
	if not validate(s).ok:return _no("EQUIP_VISIT")
	return _commit(s,"EQUIP_ENTERED",[{"type":"equipment","message":"宋策已到柜台。"}])

func _apply_equipment(s:Dictionary,which:String,args:Dictionary)->Dictionary:
	if which=="equip_enter":return _equipment_enter(s)
	if not _equipment_access(s):return _no("EQUIP_PHASE")
	if not s.exp.has("equipment"):return _no("EQUIP_MISSING")
	var w:Dictionary=s.exp.equipment
	if which=="equip_reserve":
		if s.visit.get("side","")!="equipment" or args.get("visit")!=s.visit.id:return _no("EQUIP_VISIT")
		var booked:=Equipment.book(w,int(s.day),str(s.visit.id),str(s.visit.ticket),int(s.cash),args.get("offer"))
		if not booked.ok:return _no(booked.code)
		var packet:Dictionary=booked.receipt.duplicate(true)
		packet["id"]=booked.receipt.order_id
		packet["ticket"]=s.visit.ticket
		packet["npc"]=Equipment.NPC
		adv_modules.visits.observe(s.exp.visits,"equipment_reserved",packet)
		if not str(s.exp.visits.active).is_empty():return _no("EQUIP_VISIT")
		_advance(s)
		_equipment_money(s,int(booked.cost),0)
		if not validate(s).ok:return _no("EQUIP_BAD_RESULT")
		return _commit(s,booked.code,[_equipment_event(booked)])
	var out:=Equipment.action(w,which,args.get("id"),int(s.cash))
	if not out.ok:return _no(out.code)
	if which=="equip_pickup":
		var item:Dictionary=out.item
		if not _valid_item(item) or not _find(s,item.uid).is_empty():return _no("EQUIP_TITLE")
		if not _allocate(s,item):return _no("NO_SPACE")
		item.history.append({"uid":item.uid,"def":item.def,"npc":Equipment.NPC,"direction":"buy","credits":Equipment.PRICE,"day":s.day,
			"vendor":Equipment.VENDOR,"order_id":out.receipt.order_id,"receipt_id":out.receipt.id})
		s.items.append(item)
	_equipment_money(s,int(out.cost),int(out.refund),which=="equip_reschedule")
	if not validate(s).ok:return _no("EQUIP_BAD_RESULT")
	return _commit(s,out.code,[_equipment_event(out)])

func _equipment_dawn(s:Dictionary)->Dictionary:
	if not s.exp.has("equipment"):return {"ok":true}
	var w:Dictionary=s.exp.equipment
	var item:Dictionary={}
	if Equipment.dispatch(w,int(s.day)):
		if not item_defs.has(Equipment.DEF) or int(s.serial)>=9999999:return _no("EQUIP_TITLE")
		item=_make(s,Equipment.DEF,Equipment.QUALITY,false)
		item.durability=Equipment.DURABILITY
		for o in w.orders.values():
			if o.status=="reserved" and o.arrive_day==s.day and o.uid.is_empty():
				item.provenance="equipment:"+Equipment.VENDOR+":"+str(o.id)
				break
	var out:=Equipment.step(w,int(s.day),item)
	if not out.ok:return out
	var result:Dictionary={"ok":true,"refund":out.refund}
	if not out.receipt.is_empty():result["event"]=_equipment_event(out)
	return result

func _equipment_production(s:Dictionary,a:Dictionary,serial_before:int)->void:
	if a.get("rig")!="separator" or not adv_modules.has("visits"):return
	var job:=str(a.get("job",""))
	for landed in s.items:
		if _uid_number(landed.uid)<=serial_before or landed.def!="cleansed_water" or landed.fake:continue
		var source:=str(landed.provenance).split("/")
		if source.size()<5 or source[0]!="industry" or source[1]!="separator" or not source[2] in ["cold_filter","clean_refinish"] or source[3]!=job:continue
		var proof:=Equipment.output(s.exp.equipment,job,landed.uid,int(s.day))
		if proof.is_empty():continue
		adv_modules.visits.observe(s.exp.visits,"equipment_production",{"day":s.day,"vendor":Equipment.VENDOR,"npc":Equipment.NPC,
			"order_id":proof.order_id,"source_uid":proof.uid,"order_uid":proof.uid,"uid":landed.uid,"def":landed.def,
			"job":job,"provenance":landed.provenance})

## Co-op is a fixed physical stock channel, not an alternate button for Ops supply.
func _staple_access(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and (s.phase=="open" or _can_prepare(s))

func _staple_ready(s:Dictionary)->bool:
	if not bool(s.get("strict_day",false)) or s.phase!="open" or not s.visit.is_empty() or s.visits_left!=0:return false
	if int(s.exp.get("staple",{}).get("registered_day",0))>0 or int(s.day)!=Staple.next_visit(int(s.day)):return false
	for k in Staple.SHELVES:
		if not item_defs.has(Staple.sku(k)):return false
	if not adv_modules.has("visits") or not adv_modules.visits.has_method("staple_ready") or not adv_modules.visits.has_method("take_staple"):return false
	return adv_modules.visits.staple_ready(s.exp.visits)

func _staple_enter(s:Dictionary)->Dictionary:
	if not _staple_ready(s):return _no("STAPLE_VISIT")
	var call:Dictionary=adv_modules.visits.take_staple(s.exp.visits,{"day":s.day})
	if call.get("vendor")!=Staple.VENDOR or call.get("npc")!=Staple.NPC or not call.get("ticket") is String:return _no("STAPLE_VISIT")
	if not s.exp.has("staple"):s.exp["staple"]=Staple.init(int(s.day))
	s["staple_version"]=Staple.SCHEMA
	s.visit={"id":"d%03d.v%02d"%[s.day,_visits(s)+1],"npc":Staple.NPC,"side":"staple","want":"","item":{},
		"quote":1,"round":0,"agreed":0,"budget":0,"quote_uid":"","ticket":call.ticket,"vendor":Staple.VENDOR,
		"display":call.get("name",Staple.LABEL),"line":call.get("line_zh","先登记，货架售罄才可预留一件。"),"tier":"staple"}
	adv_modules.visits.observe(s.exp.visits,"seen",{"day":s.day,"ticket":call.ticket})
	if not validate(s).ok:return _no("STAPLE_VISIT")
	return _commit(s,"STAPLE_ENTERED",[_staple_event("STAPLE_ENTERED",{})])

func _staple_allocate(s:Dictionary,need:Dictionary)->Dictionary:
	var out:Dictionary={}
	var st:Dictionary=s.exp.staple
	for key in need:
		var sku:String=Staple.sku(key)
		if not item_defs.has(sku) or int(s.serial)+int(need[key])>9999999:return {}
		var filled:Dictionary={}
		for kept in st.shelves[key]:filled[kept.slot]=true
		var arrivals:Array=[]
		for slot in range(Staple.CAP):
			if filled.has(slot) or arrivals.size()>=int(need[key]):continue
			var item:=_make(s,sku,Staple.QUALITY,false)
			item.durability=Staple.DURABILITY
			item.provenance="staple:"+Staple.VENDOR+":st.%d.%s"%[int(s.day),key]
			arrivals.append(Staple.make_row(key,item,int(s.day),slot))
		out[key]=arrivals
	return out

func _staple_dawn(s:Dictionary)->Dictionary:
	if not s.exp.has("staple"):return {"ok":true}
	var need:=Staple.needs(s.exp.staple,int(s.day))
	return Staple.step(s.exp.staple,int(s.day),_staple_allocate(s,need))

func _staple_event(code:String,r:Dictionary)->Dictionary:
	var text:={"STAPLE_ENTERED":"贺栓到了柜台；登记免费。","STAPLE_REGISTERED":"已登记常供柜。原有工坊供给仍可用。",
		"STAPLE_RESTOCKED":"常供台的有限补货已到柜。","STAPLE_RELEASED":"已过领取期限，未付款的原件恢复可售。",
		"STAPLE_REQUESTED":"只留下免费配额请求，未收款也未发货。","STAPLE_CANCELLED":"已取消配额；没有预付款。",
		"STAPLE_BOUGHT":"已付款并收下所选原件。","STAPLE_CLAIMED":"配额原件已收费领出。","STAPLE_RETURNED":"已收回同单原件，退款单独入账。"}
	return {"type":"staple","code":code,"message":text.get(code,""),"receipt":r.duplicate(true),
		"cost":int(r.get("cost",0)),"refund":int(r.get("refund",0)),"credits":maxi(int(r.get("cost",0)),int(r.get("refund",0)))}

func _reconcile_staple(s:Dictionary)->void:
	if s.get("exp",{}).has("staple"):Staple.reconcile(s.exp.staple,s.items,int(s.day))

func _staple_seal(s:Dictionary,k:String,uid:String,what:String,amount:int)->String:
	return Staple.quote(k,int(s.rev),int(s.exp.staple.stock_rev),int(s.day),uid,what,amount)

func _apply_staple(s:Dictionary,k:String,args:Dictionary)->Dictionary:
	if k=="staple_enter":return _staple_enter(s)
	if not _staple_access(s):return _no("STAPLE_PHASE")
	if not s.exp.has("staple"):return _no("STAPLE_VISIT")
	var st:Dictionary=s.exp.staple
	var result:Dictionary={}
	if k=="staple_register":
		if s.visit.get("side","")!="staple" or args.get("visit")!=s.visit.id:return _no("STAPLE_VISIT")
		var initial:Dictionary={"cold_draw":Staple.CAP,"shift_shelf":Staple.CAP}
		result=Staple.register(st,str(s.visit.ticket),_staple_allocate(s,initial))
		if not result.ok:return _no(result.code)
		adv_modules.visits.observe(s.exp.visits,"staple_registered",{"day":s.day,"ticket":s.visit.ticket,"vendor":Staple.VENDOR,
			"npc":Staple.NPC,"total":0,"cost":0})
		if not str(s.exp.visits.active).is_empty():return _no("STAPLE_VISIT")
		_advance(s)
	elif k=="staple_request":
		result=Staple.request(st,args.get("shelf"))
	elif k=="staple_cancel":
		result=Staple.cancel(st,args.get("id"))
	elif k in ["staple_buy","staple_claim"]:
		if not args.get("uid") is String:return _no("STAPLE_NO_STOCK")
		var uid:String=args.uid
		var id:Variant=args.get("id","") if k=="staple_claim" else ""
		if not id is String:return _no("STAPLE_NOT_READY")
		if k=="staple_claim" and (st.request.get("id")!=id or st.request.get("status")!="held"):
			return _no("STAPLE_REPLAY" if st.request.get("id")==id and not st.request.get("status") in Staple.ACTIVE else "STAPLE_NOT_READY")
		var lot:=Staple.row(st,uid)
		if lot.is_empty():return _no("STAPLE_NO_STOCK")
		if lot.hold!=id:return _no("STAPLE_HELD")
		if args.get("quote_id")!=_staple_seal(s,k,uid,id,Staple.amount(lot.shelf)):return _no("STALE_QUOTE")
		result=Staple.take(st,uid,int(s.cash),id)
		if not result.ok:return _no(result.code)
		var item:Dictionary=result.stock
		if not _valid_item(item) or not _find(s,item.uid).is_empty():return _no("STAPLE_STOCK")
		if not _allocate(s,item):return _no("NO_SPACE")
		item.history.append({"uid":item.uid,"def":item.def,"npc":Staple.NPC,"direction":"buy","credits":result.receipt.cost,
			"day":s.day,"vendor":Staple.VENDOR,"invoice_id":result.receipt.id})
		s.items.append(item)
	elif k=="staple_return":
		if not args.get("uid") is String or not args.get("invoice_id") is String:return _no("STAPLE_RETURN_PROOF")
		var uid:String=args.uid
		var inv:Dictionary=st.invoices.get(args.invoice_id,{})
		if inv.is_empty():return _no("STAPLE_RETURN_PROOF")
		if inv.uid!=uid:return _no("STAPLE_RETURN_CUSTODY")
		var item:=_find(s,uid)
		if item.is_empty() or not _is_sale(s,item):item={}
		var reason:=Staple.condition(st,inv,item,s.display)
		if not reason.is_empty():return _no(reason)
		var fair:=_value(s,item)
		var amount:=Staple.fair_refund(int(inv.paid),fair)
		if amount<=0:return _no("STAPLE_RETURN_VALUE")
		if args.get("quote_id")!=_staple_seal(s,k,uid,str(inv.id),amount):return _no("STALE_QUOTE")
		result=Staple.returned(st,inv.id,uid,item,s.display,fair)
		if not result.ok:return _no(result.code)
		s.items.erase(item)
	if not result.get("ok",false):return _no(str(result.get("code","STAPLE_ARGUMENT")))
	_equipment_money(s,int(result.receipt.get("cost",0)),int(result.receipt.get("refund",0)))
	_normalize_piles(s)
	_reconcile_staple(s)
	_registry_reconcile(s)
	if not validate(s).ok:return _no("STAPLE_BAD_RESULT")
	return _commit(s,result.code,[_staple_event(result.code,result.receipt)])

func _staple_view(s:Dictionary)->Dictionary:
	var st:Dictionary=s.exp.get("staple",{})
	var access:=_staple_access(s)
	var active:bool=s.visit.get("side","")=="staple"
	var ready:=_staple_ready(s)
	var registered:bool=int(st.get("registered_day",0))>0
	var result:Dictionary={"ready":ready,"active":active,"visit_id":s.visit.get("id","") if active else "",
		"registered":registered,"can_access":access,"name":Staple.LABEL,"vendor_id":Staple.VENDOR,
		"next_visit":Staple.next_visit(int(s.day)+(0 if ready or active else 1)),
		"next_restock":Staple.next_restock(int(s.day)),"day_limit":Staple.DAY_CAP,"day_remaining":Staple.DAY_CAP-int(st.get("daily",0)),
		"stock_rev":int(st.get("stock_rev",0)),"shelves":[],"request":{},"returns":[],"receipts":[]}
	if not registered:return result
	var req:Dictionary=st.request.duplicate(true)
	if not req.is_empty():
		var held:bool=req.status=="held"
		var shelf:=str(req.shelf)
		req["price"]=Staple.amount(shelf)
		req["label"]=Staple.shelf_label(shelf)
		req["quote_id"]=_staple_seal(s,"staple_claim",str(req.uid),str(req.id),int(req.price)) if held else ""
		req["can_claim"]=held and access and result.day_remaining>0
		req["can_cancel"]=access and req.status in Staple.ACTIVE
		result.request=req
	for k in Staple.SHELVES:
		var code:=Staple.sku(k)
		var d:Dictionary=item_defs[code]
		var price:=Staple.amount(k)
		var rows:Array=[]
		var left:=Staple.available(st,k)
		for lot in st.shelves[k]:
			var usable:bool=lot.hold.is_empty()
			var reason:="STAPLE_HELD" if not usable else ("STAPLE_LIMIT" if result.day_remaining<=0 else ("STAPLE_PHASE" if not access else ""))
			rows.append({"uid":lot.uid,"def":code,"label":d.name,"w":d.w,"h":d.h,"slot":lot.slot,"ask":price,"lot":lot.lot,
				"available":reason.is_empty(),"reason":reason,"quote_id":_staple_seal(s,"staple_buy",str(lot.uid),"",price) if usable else ""})
		rows.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return a.slot<b.slot)
		result.shelves.append({"id":k,"def":code,"label":Staple.shelf_label(k),"price":price,"capacity":Staple.CAP,
			"remaining":left,"held":rows.size()-left,"can_request":access and Staple.request_reason(st,k).is_empty(),"rows":rows})
	var latest:Array=st.invoices.values()
	latest.reverse()
	for inv in latest:
		var i:=_find(s,inv.uid)
		if i.is_empty() or not _is_sale(s,i):i={}
		var reason:=Staple.condition(st,inv,i,s.display)
		var fair:=_value(s,i) if not i.is_empty() and i.scanned and not i.fake else 0
		var refund:=Staple.fair_refund(int(inv.paid),fair)
		if reason.is_empty() and refund<=0:reason="STAPLE_RETURN_VALUE"
		if reason.is_empty() and not access:reason="STAPLE_PHASE"
		result.returns.append({"uid":inv.uid,"invoice_id":inv.id,"def":inv.def,"label":item_defs[inv.def].name,
			"paid":inv.paid,"paid_cap":int(inv.paid)*85/100,"current_fair":fair,"fair_cap":fair*90/100,
			"refund":refund if reason.is_empty() else 0,"fee":Staple.FEE,"return_until":inv.return_until,
			"eligible":reason.is_empty(),"reason":reason,"quote_id":_staple_seal(s,"staple_return",str(inv.uid),str(inv.id),refund) if reason.is_empty() else ""})
	result.receipts=st.receipts.duplicate(true)
	return result

## No title or story state is created by browsing or automatic production.
func _second_live_title(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and bool(s.exp.market.owner) and int(s.exp.market.owner_day)>0 and int(s.day)>int(s.exp.market.owner_day)

func _second_caps(s:Dictionary)->Dictionary:
	var first:Array=[]
	var later:Array=[]
	if not _second_live_title(s):return {"first":first,"later":later}
	var owner_day:=int(s.exp.market.owner_day)
	var e:Dictionary=s.exp.get("equipment",{})
	var water:Dictionary=s.exp.get("longgame",{})
	for i in s.items:
		if i.def!="cleansed_water" or i.fake:continue
		var p:=str(i.provenance).split("/")
		if p.size()<5 or p[0]!="industry" or p[1]!="separator" or not p[2] in ["cold_filter","clean_refinish"]:continue
		var historic:=int(water.get("entity_seen",{}).get("water_batch|"+str(i.uid),0))
		if historic<=owner_day:continue
		var witnessed:=false
		for fact in water.get("journal",{}).get(str(historic),[]):
			if fact.kind=="water_batch" and fact.uid==i.uid and fact.source==i.provenance:
				witnessed=true
				break
		if not witnessed:continue
		var copy:Dictionary={"uid":i.uid,"job":p[3],"day":historic,"source":i.provenance}
		later.append(copy)
		var record:Dictionary=e.get("work",{}).get(p[3],{})
		if record.get("output_uid")!=i.uid or int(record.get("output_day",0))!=historic or int(record.get("day",0))<=owner_day:continue
		var order:Dictionary=e.get("orders",{}).get(record.get("order_id",""),{})
		if order.get("status")!="collected" or order.get("uid")!=record.get("uid"):continue
		var proof:=copy.duplicate(true)
		proof["filter_uid"]=record.uid
		proof["order_id"]=record.order_id
		first.append(proof)
	return {"first":first,"later":later}

func _second_held(s:Dictionary,uid:String)->Dictionary:
	var i:=_find(s,uid)
	if i.is_empty() or not _is_sale(s,i) or i.def!="cleansed_water" or i.fake:return {}
	return i

func _second_fact_for(rows:Array,uid:Variant)->Dictionary:
	if not uid is String:return {}
	for row in rows:
		if row.uid==uid:return row
	return {}

func _second_request(s:Dictionary,args:Dictionary)->Dictionary:
	if not (_can_prepare(s) or s.phase=="open") or not _second_live_title(s):return _no("SECOND_TITLE")
	if s.exp.has("second_bottle"):return _no("SECOND_EXISTS")
	if not adv_modules.has("visits") or not adv_modules.visits.has_method("second_bottle_offer"):return _no("SECOND_UNAVAILABLE")
	var caps:=_second_caps(s)
	var a:=_second_fact_for(caps.first,args.get("a_uid"))
	var b:=_second_fact_for(caps.later,args.get("b_uid"))
	var epoch:=int(s.exp.market.owner_day)
	var day:=int(s.day)
	if not Second.pair(a,b,epoch,day):return _no("SECOND_MISSING_PROOF")
	var out:Dictionary=adv_modules.visits.second_bottle_offer(s.exp.visits,{"day":day,"owner_day":epoch,
		"a_uid":a.uid,"b_uid":b.uid,"a_job":a.job,"b_job":b.job,"a_day":a.day,"b_day":b.day})
	if not out.get("ok",false):return _no(str(out.get("code","SECOND_UNAVAILABLE")))
	var arc:=Second.start(a,b,epoch,day,str(out.get("ticket","")),int(out.get("day",0)),int(out.get("due",0)))
	if arc.is_empty():return _no("SECOND_PROOF")
	s.exp["second_bottle"]=arc
	s["second_bottle_version"]=Second.VERSION
	if not validate(s).ok:return _no("SECOND_PROOF")
	return _commit(s,"SECOND_REQUESTED",[{"type":"second_bottle","message":out.get("message","仅登记实物核对，不改钱包与货物。"),
		"review_ticket":arc.review_ticket,"review_due":arc.review_due,"review_end":arc.review_end,"transfer_uid":a.uid}])

func _second_ready(s:Dictionary)->bool:
	if s.phase!="open" or not s.visit.is_empty() or s.visits_left!=0 or not s.exp.has("second_bottle"):return false
	if not _second_live_title(s) or not Second.can_enter(s.exp.second_bottle,int(s.day)):return false
	if not adv_modules.has("visits") or not adv_modules.visits.has_method("second_bottle_ready"):return false
	var q:Dictionary=s.exp.second_bottle
	if q.status=="forwarded" and _second_held(s,q.a.uid).is_empty():return false
	return adv_modules.visits.second_bottle_ready(s.exp.visits)

func _second_enter(s:Dictionary)->Dictionary:
	if not _second_ready(s):return _no("SECOND_VISIT")
	var a:Dictionary=adv_modules.visits.take_second_bottle(s.exp.visits,{"day":s.day})
	var source:=str(a.get("source",""))
	var kind:="review" if source==Second.REVIEW else ("buyer" if source==Second.BUYER else "")
	if kind.is_empty() or not Second.arrive(s.exp.second_bottle,source,str(a.get("ticket","")),int(s.day)):return _no("SECOND_VISIT")
	if not _set_special(s,_visits(s)+1,a):return _no("SECOND_VISIT")
	s.visit["second_bottle"]=kind
	if not validate(s).ok:return _no("SECOND_PROOF")
	return _commit(s,"SECOND_ENTERED",[{"type":"second_bottle","message":str(s.visit.line),"transfer_uid":s.exp.second_bottle.a.uid}])

func _second_context(s:Dictionary)->Dictionary:
	var arc:Dictionary=s.exp.second_bottle
	return {"a_uid":arc.a.uid,"b_uid":arc.b.uid,"transfer_uid":arc.a.uid,"owner_day":arc.owner_day,"status":arc.status,
		"a_held":not _second_held(s,arc.a.uid).is_empty(),"b_held":not _second_held(s,arc.b.uid).is_empty()}

func _second_visit_result(s:Dictionary,verb:String,args:Dictionary,out:Dictionary)->bool:
	var arc:Dictionary=s.exp.second_bottle
	var r:Dictionary=out.get("second_bottle",{})
	if not r.is_empty():
		if int(out.get("cost",0))!=0 or int(out.get("reward",0))!=0 or not out.get("stock",{}).is_empty():return false
		if s.visit.get("second_bottle","")!="review" or r.get("ticket")!=s.visit.ticket:return false
		var choice:=str(r.get("choice",""))
		if choice=="inspect":return Second.inspected(arc,str(r.ticket),int(s.day))
		if choice!="archive" and (_second_held(s,arc.a.uid).is_empty() or _second_held(s,arc.b.uid).is_empty()):return false
		return Second.choose(arc,choice,str(r.ticket),int(s.day),r)
	if verb=="visit_rsvp" and not str(arc.transfer_ticket).is_empty() and args.get("id")==arc.transfer_ticket:
		var row:Dictionary=s.exp.visits.rows.get(arc.transfer_ticket,{})
		if row.is_empty():return false
		return Second.rsvp(arc,str(arc.transfer_ticket),str(args.get("choice","")),int(row.planned_day),int(row.due))
	if verb=="visit_respond" and out.get("advance",false) and s.visit.get("second_bottle","")=="review":
		Second.lose(arc,"SECOND_LEFT_COUNTER")
	return true

func _second_reconcile(s:Dictionary)->void:
	if not s.exp.has("second_bottle"):return
	var arc:Dictionary=s.exp.second_bottle
	var held:Dictionary={}
	for i in s.items:
		if i.def=="cleansed_water" and not i.fake:held[i.uid]=true
	Second.reconcile(arc,held)

func _second_industry_result(s:Dictionary,verb:String,a:Dictionary,out:Dictionary,prior_serial:int)->void:
	var arc:Dictionary=s.exp.second_bottle
	if verb=="ind_queue":
		if not a.get("recipe") in Second.KEEP_RECIPES:return
		for e in out.get("events",[]):
			if e.get("code")=="IND_QUEUED":
				Second.process(arc,str(e.get("job","")),str(e.get("rig","")),out.get("consumed_uids",[]),int(s.day))
	elif verb=="ind_cancel":
		Second.return_to_hold(arc,str(a.get("job","")),str(a.get("rig","")),out.get("restore_items",[]))
	elif verb=="ind_collect" and arc.status=="keep_work" and a.get("job")==arc.keep_job and a.get("rig")==arc.keep_rig:
		for i in s.items:
			var kind:=str(Second.OUTPUT_EVENTS.get(i.def,""))
			if _uid_number(i.uid)<=prior_serial or kind.is_empty() or not _second_output_observed(s,kind,str(i.uid),str(i.def),str(i.provenance),int(s.day)):
				continue
			var tested:Dictionary=arc.duplicate(true)
			if not Second.completion(tested,str(a.get("job","")),str(a.get("rig","")),i,int(s.day)):continue
			adv_modules.visits.observe(s.exp.visits,"second_bottle_used",{"day":s.day,"uid":arc.b.uid,
				"receipt_id":Second.output_receipt(tested),"kind":"industry_output","output_uid":i.uid,"job":arc.keep_job})
			if s.exp.visits.second_bottle.get("receipt")==Second.output_receipt(tested):
				s.exp.industry["second_bottle_collection"]=Second.industry_record(tested)
				s.exp.second_bottle=tested
				return
		# Even if the ordinary journal refuses a new entry, do not undo the ordinary paid work or strand an invalid active job.
		Second.lose(arc,"SECOND_OUTPUT_UNRECORDED")

func _second_output_observed(s:Dictionary,kind:String,uid:String,def:String,source:String,day:int)->bool:
	var observed:Dictionary=s.exp.get("longgame",{})
	if observed.get("entity_seen",{}).get(kind+"|"+uid)!=day:return false
	for fact in observed.get("journal",{}).get(str(day),[]):
		if fact.get("kind")==kind and fact.get("uid")==uid:
			return fact.get("def")==def and fact.get("source")==source
	return false

func _second_public_item(s:Dictionary,fact:Dictionary,role:String)->Dictionary:
	var desc:=fact.duplicate(true)
	var i:=_second_held(s,str(fact.uid))
	desc["role"]=role
	desc["label"]=str(item_defs.get("cleansed_water",{}).get("name","澄潮液"))
	desc["owned"]=not i.is_empty()
	desc["scanned"]=bool(i.get("scanned",false))
	return desc

func _second_view(s:Dictionary)->Dictionary:
	var ret:Dictionary={"eligible":false,"active":false,"status":"none","review_ready":false,"buyer_ready":false,"entry_ready":false,
		"owner_day":s.exp.market.owner_day,"a":{},"b":{},"source_rows":[],"a_candidates":[],"b_candidates":[],"transfer_uid":""}
	if not s.exp.has("second_bottle"):
		var caps:=_second_caps(s)
		for a in caps.first:
			var ready_for:Array=[]
			for b in caps.later:
				if Second.pair(a,b,int(s.exp.market.owner_day),int(s.day)):
					ready_for.append(b.uid)
					if not ret.b_candidates.any(func(x:Dictionary)->bool:return x.uid==b.uid):
						ret.b_candidates.append(_second_public_item(s,b,"b"))
			if not ready_for.is_empty():
				var one:=_second_public_item(s,a,"a")
				one["matching_b"]=ready_for
				ret.a_candidates.append(one)
		ret["eligible"]=not ret.a_candidates.is_empty() and (_can_prepare(s) or s.phase=="open")
		ret.source_rows=ret.a_candidates+ret.b_candidates
		return ret
	var arc:Dictionary=s.exp.second_bottle
	ret.merge(arc.duplicate(true),true)
	ret.a=_second_public_item(s,arc.a,"a")
	ret.b=_second_public_item(s,arc.b,"b")
	ret["transfer_uid"]=arc.a.uid
	ret["source_rows"]=[ret.a,ret.b]
	ret["active"]=not arc.status in ["archived","unavailable","keep_complete","delivered"]
	ret["entry_ready"]=_second_ready(s)
	ret["review_ready"]=ret.entry_ready and arc.status=="planned"
	ret["buyer_ready"]=ret.entry_ready and arc.status=="forwarded"
	ret["choices_ready"]=arc.status=="inspected" and bool(ret.a.owned) and bool(ret.b.owned)
	ret["archive_available"]=s.visit.get("second_bottle","")=="review" and int(arc.seen_day)==int(s.day) and arc.choice_day==0
	return ret

func _second_save_consistent(raw:Dictionary,held:Dictionary)->bool:
	var arc:Dictionary=raw.exp.second_bottle
	var agenda:Dictionary=raw.exp.get("visits",{}).get("second_bottle",{})
	if agenda.get("a_uid")!=arc.a.uid or agenda.get("b_uid")!=arc.b.uid or agenda.get("a_job")!=arc.a.job or agenda.get("b_job")!=arc.b.job or 		agenda.get("a_day")!=arc.a.day or agenda.get("b_day")!=arc.b.day or agenda.get("owner_day")!=arc.owner_day or agenda.get("review_ticket")!=arc.review_ticket:
		return false
	var eq:Dictionary=raw.exp.get("equipment",{})
	var origin:Dictionary=eq.get("work",{}).get(arc.a.job,{})
	var order:Dictionary=eq.get("orders",{}).get(arc.a.order_id,{})
	if origin.get("output_uid")!=arc.a.uid or origin.get("output_day")!=arc.a.day or origin.get("uid")!=arc.a.filter_uid or 		origin.get("order_id")!=arc.a.order_id or int(origin.get("day",0))<=int(arc.owner_day) or order.get("uid")!=arc.a.filter_uid or order.get("status")!="collected":
		return false
	if _uid_number(arc.a.uid)<1 or _uid_number(arc.a.uid)>raw.serial or _uid_number(arc.b.uid)<1 or _uid_number(arc.b.uid)>raw.serial:return false
	match arc.status:
		"planned","review_live","inspected":
			if not held.has(arc.a.uid) or not held.has(arc.b.uid):return false
		"kept":
			if not held.has(arc.b.uid):return false
		"forwarded","transfer_live":
			if not held.has(arc.a.uid) or agenda.get("buyer_ticket")!=arc.transfer_ticket:return false
		"keep_work":
			var found:=false
			for job in raw.exp.get("industry",{}).get("rigs",{}).get(arc.keep_rig,{}).get("jobs",[]):
				if job.id==arc.keep_job:found=job.inputs.any(func(i:Dictionary)->bool:return i.uid==arc.b.uid)
			if not found:return false
		"keep_complete":
			if _uid_number(arc.output_uid)<=_uid_number(arc.b.uid) or _uid_number(arc.output_uid)>raw.serial or held.has(arc.b.uid):
				return false
			if not item_defs.has(arc.output_def) or agenda.get("phase")!="kept_use" or agenda.get("receipt")!=Second.output_receipt(arc):
				return false
			if raw.exp.industry.get("second_bottle_collection")!=Second.industry_record(arc):return false
			# If the original remains in stock it must agree exactly, while later ordinary use/sale is allowed.
			if held.has(arc.output_uid):
				var item:=_find(raw,arc.output_uid)
				if item.get("def")!=arc.output_def or item.get("provenance")!=arc.output_source or item.get("fake",true):
					return false
			if int(arc.output_day)>=int(raw.day)-ReceiptJournal.HISTORY_DAYS and not _second_output_observed(raw,
					str(Second.OUTPUT_EVENTS[arc.output_def]),str(arc.output_uid),str(arc.output_def),str(arc.output_source),int(arc.output_day)):
				return false
		"delivered":
			if held.has(arc.a.uid) or agenda.get("buyer_ticket")!=arc.transfer_ticket:return false
			var paid:=0
			for bill in raw.receipts:
				if bill.get("second_bottle",{}).get("buyer_ticket")==arc.transfer_ticket:
					if bill.direction!="sell" or bill.uid!=arc.a.uid or bill.day!=arc.paid_day or bill.credits!=arc.paid:return false
					paid+=1
			if paid!=1:return false
	return true

## Registry bindings are computed from committed native authorities, never from a screen claim.
func _registry_receipt(st:Dictionary,id:String)->Dictionary:
	if id.length()!=9 or not id.begins_with("st") or not id.substr(2).is_valid_int():return {}
	var idx:=id.substr(2).to_int()-1
	var r:Array=st.get("receipts",[])
	if idx<0 or idx>=r.size() or r[idx].get("id")!=id:return {}
	return r[idx]

func _registry_original(s:Dictionary,x:Dictionary)->Dictionary:
	var st:Dictionary=s.exp.get("staple",{})
	var inv:Dictionary=st.get("invoices",{}).get(x.get("invoice",""),{})
	var uid:=str(x.get("uid",""))
	if inv.get("uid")!=uid or inv.get("continuous")!=true:return {}
	var i:=_find(s,uid)
	if i.is_empty() or i.def!=Registry.SKU or i.fake or not _is_sale(s,i):return {}
	if not str(i.provenance).begins_with("staple:"+Registry.VENDOR+":"):return {}
	return i

func _registry_phase(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and not registry_def.is_empty() and (s.phase=="open" or _can_prepare(s))

func _registry_ready(s:Dictionary,x:Dictionary)->String:
	if x.is_empty() or not _registry_phase(s) or s.phase!="open" or not s.visit.is_empty() or int(s.visits_left)!=0:return ""
	if not s.exp.get("visits",{}).get("active","").is_empty() or _registry_original(s,x).is_empty():return ""
	return Registry.readiness(x,int(s.day))

func _registry_accepts(s:Dictionary,v:Dictionary,i:Dictionary)->bool:
	var x:=Registry.active(s.exp.get("registry",{}))
	if x.get("status")!="buyer_live" or x.get("buyer_ticket")!=v.get("ticket") or x.get("buyer_day")!=s.day or i.get("uid")!=x.uid:return false
	return not _registry_original(s,x).is_empty() and i.get("scanned",false) and not i.get("reserved",false) and int(i.get("quality",0))>=int(registry_def.presentation.buyer.min_quality)

func _registry_leave(s:Dictionary)->void:
	var x:=Registry.active(s.exp.get("registry",{}))
	if not x.is_empty():Registry.close(x,"withdrawn","LEFT_COUNTER",int(s.day))

func _registry_reconcile(s:Dictionary)->void:
	if not s.exp.has("registry"):return
	var x:=Registry.active(s.exp.registry)
	if x.is_empty():return
	var st:Dictionary=s.exp.get("staple",{})
	var inv:Dictionary=st.get("invoices",{}).get(x.invoice,{})
	var returned:=_registry_receipt(st,str(inv.get("return_id","")))
	if returned.get("kind")=="return" and returned.get("uid")==x.uid and returned.get("invoice_id")==x.invoice and returned.get("day")==s.day:
		Registry.outcome(x,"returned",str(returned.id),int(s.day),int(returned.get("refund",0)))
	elif _registry_original(s,x).is_empty():
		Registry.close(x,"unavailable","ORIGINAL_LEFT_CUSTODY",int(s.day))
	else:return
	if s.visit.has("registry"):s.visit={}

func _registry_candidates(s:Dictionary,reg:Dictionary)->Array:
	var ret:Array=[]
	if registry_def.is_empty() or not bool(s.get("strict_day",false)):return ret
	var day:int=s.day
	if day<Registry.BUY_DAYS[0]+1 or day>Registry.BUY_DAYS[1]+2:return ret
	var st:Dictionary=s.exp.get("staple",{})
	var reason:=Registry.capacity(reg,day)
	for inv in st.get("invoices",{}).values():
		if day<inv.day+1 or day>inv.day+2 or inv.def!=Registry.SKU or Registry.used(reg,str(inv.uid),str(inv.id)):continue
		var fact:=Registry.typed_purchase(_registry_receipt(st,str(inv.id)),inv)
		if fact.is_empty() or _registry_original(s,fact).is_empty():continue
		var row:=fact.duplicate(true)
		row["usable"]=reason.is_empty() and _registry_phase(s)
		row["reason"]=reason
		ret.append(row)
	ret.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return a.invoice<b.invoice)
	return ret

func _apply_registry(s:Dictionary,cmd:String,a:Dictionary)->Dictionary:
	if not _registry_phase(s):return _no("REGISTRY_PHASE")
	if cmd=="registry_request":
		if not a.get("uid") is String or not a.get("invoice_id") is String:return _no("REGISTRY_MISSING_PROOF")
		var reg:Dictionary=s.exp.get("registry",Registry.init())
		var reason:=Registry.capacity(reg,int(s.day))
		if not reason.is_empty():return _no(reason)
		if Registry.used(reg,a.uid,a.invoice_id):return _no("REGISTRY_REPLAY")
		var st:Dictionary=s.exp.get("staple",{})
		var inv:Dictionary=st.get("invoices",{}).get(a.invoice_id,{})
		var evidence:=Registry.typed_purchase(_registry_receipt(st,a.invoice_id),inv)
		if evidence.is_empty() or evidence.uid!=a.uid or _registry_original(s,evidence).is_empty():return _no("REGISTRY_MISSING_PROOF")
		var x:=Registry.start(reg,registry_def,evidence,int(s.day))
		if x.is_empty():return _no("REGISTRY_WINDOW")
		s.exp["registry"]=reg
		if not validate(s).ok:return _no("REGISTRY_INVALID")
		return _commit(s,"REGISTRY_REQUESTED",[{"type":"registry","message":registry_def.locale.zh_CN.registered,"case":x.id}])
	var current:=Registry.active(s.exp.get("registry",{}))
	if current.is_empty():return _no("REGISTRY_NO_CASE")
	if _registry_original(s,current).is_empty():return _no("REGISTRY_WRONG_ITEM")
	if s.phase!="open":return _no("REGISTRY_PHASE")
	var which:=str(a.get("choice",""))
	var ticket:=str(a.get("ticket",""))
	var label:="no_extra"
	if cmd=="registry_enter":
		var kind:=_registry_ready(s,current)
		if kind.is_empty() or not Registry.entered(current,kind,int(s.day)):return _no("REGISTRY_NOT_READY")
		var row:=Registry.profile(registry_def,kind,str(current.review_ticket if kind=="review" else current.buyer_ticket))
		if not _set_special(s,_visits(s)+1,row):return _no("REGISTRY_NOT_READY")
		s.visit["registry"]=kind
		label=kind+"_entry"
	elif cmd=="registry_respond":
		if s.visit.get("registry")!="review" or s.visit.get("ticket")!=ticket:return _no("REGISTRY_NOT_READY")
		if not Registry.respond(current,registry_def,ticket,which,int(s.day)):return _no("REGISTRY_CHOICE")
		label={"inspect":"proof","forward":"invite_wait","check_return":"return_wait","withdraw":"withdrawn"}.get(which,"no_extra")
		if which!="inspect":_advance(s)
	elif cmd=="registry_rsvp":
		if not Registry.rsvp(current,registry_def,ticket,which,int(s.day)):return _no("REGISTRY_RSVP")
		label="withdrawn" if which=="cancel" else "no_extra"
	if not validate(s).ok:return _no("REGISTRY_INVALID")
	var receipt:={"type":"registry","message":registry_def.locale.zh_CN[label],"case":current.id}
	if which=="check_return":receipt["view"]="staple_original_invoice"
	return _commit(s,{"registry_enter":"REGISTRY_ENTERED","registry_respond":"REGISTRY_RESPONDED","registry_rsvp":"REGISTRY_RSVP_RECORDED"}[cmd],[receipt])

func _registry_button(action:String,args:Dictionary,label:String,disabled:bool=false)->Dictionary:
	return {"action":action,"args":args,"label":registry_def.locale.zh_CN.get(label,label),
		"label_en":registry_def.locale.en.get(label,label),"disabled":disabled}

func _registry_view(s:Dictionary)->Dictionary:
	if registry_def.is_empty() or not bool(s.get("strict_day",false)):return {}
	var reg:Dictionary=s.exp.get("registry",{})
	var x:=Registry.active(reg)
	var candidates:=_registry_candidates(s,reg)
	var old:Array=reg.get("episodes",[]).filter(func(y:Dictionary)->bool:return y.status in Registry.END)
	if x.is_empty() and candidates.is_empty() and old.is_empty():return {}
	var kind:=_registry_ready(s,x)
	var ret:={"enabled":true,"available":not candidates.is_empty() or not x.is_empty(),"content_id":Registry.CONTENT,
		"stage":x.get("status","none") if not x.is_empty() or old.is_empty() or not candidates.is_empty() else old.back().status,
		"ready":not kind.is_empty(),"entry_kind":kind,"case":x.duplicate(true),"candidates":candidates,"history":old.duplicate(true),
		"buttons":[],"locale":registry_def.locale.duplicate(true),"quote":0}
	for row in candidates:
		ret.buttons.append(_registry_button("registry_request",{"uid":row.uid,"invoice_id":row.invoice},"eligible",not row.usable))
	if x.is_empty():return ret
	if not kind.is_empty():
		ret.buttons.append(_registry_button("registry_enter",{},"enter_"+kind))
	if s.visit.get("registry")=="review":
		if x.status=="review_live":ret.buttons.append(_registry_button("registry_respond",{"ticket":x.review_ticket,"choice":"inspect"},"look"))
		if x.status=="inspected":
			for pair in [["forward","pass_to_mi_su"],["check_return","check_return"],["withdraw","withdraw"]]:
				ret.buttons.append(_registry_button("registry_respond",{"ticket":x.review_ticket,"choice":pair[0]},pair[1],
					pair[0]=="check_return" and s.day>x.proof.return_until))
	if x.status in ["invited","confirmed"] and s.day>=x.choice_day+1 and s.day<=x.buyer_end:
		if x.status=="invited":ret.buttons.append(_registry_button("registry_rsvp",{"ticket":x.buyer_ticket,"choice":"hold"},"rsvp",s.phase!="open"))
		ret.buttons.append(_registry_button("registry_rsvp",{"ticket":x.buyer_ticket,"choice":"cancel"},"withdraw",s.phase!="open"))
	if s.visit.get("registry")=="buyer":
		var i:=_registry_original(s,x)
		if not i.is_empty() and _registry_accepts(s,s.visit,i):
			ret["quote"]=int(s.visit.agreed) if int(s.visit.agreed)>0 else _sell_quote(s,s.visit,i)
	return ret

func _registry_save_consistent(s:Dictionary,held:Dictionary)->bool:
	var reg:Dictionary=s.get("exp",{}).get("registry",{})
	var visits:Dictionary=s.visit
	var st:Dictionary=s.get("exp",{}).get("staple",{})
	var tagged:Dictionary={}
	for r in s.receipts:
		if not r.has("registry"):continue
		var marker:Variant=r.registry
		if not marker is Dictionary or not marker.get("case_id") is String or tagged.has(marker.case_id):return false
		if marker.size()!=3:return false
		tagged[marker.case_id]=r
	if reg.is_empty():return tagged.is_empty()
	var posted_today:=0
	var active:=Registry.active(reg)
	var in_person:bool=active.get("status") in ["review_live","inspected","buyer_live"]
	if in_person!=visits.has("registry"):return false
	for x in reg.episodes:
		var inv:Dictionary=st.get("invoices",{}).get(x.invoice,{})
		var proof:=Registry.typed_purchase(_registry_receipt(st,str(x.invoice)),inv)
		if proof.is_empty() or x.proof!=proof or _uid_number(x.uid)>s.serial:return false
		if x.status in Registry.ACTIVE and (not held.has(x.uid) or _registry_original(s,x).is_empty()):return false
		if x.status=="returned":
			var note:=_registry_receipt(st,str(x.outcome.id))
			if note.get("kind")!="return" or note.get("invoice_id")!=x.invoice or note.get("uid")!=x.uid or note.get("refund")!=x.outcome.amount or note.get("day")!=x.closed_day:
				return false
			if inv.get("return_id")!=note.id or tagged.has(x.id) or held.has(x.uid):return false
		elif x.status=="sold":
			var sale:Dictionary=tagged.get(x.id,{})
			if sale.get("direction")!="sell" or sale.get("npc")!="mi_su" or sale.get("uid")!=x.uid or sale.get("def")!=Registry.SKU or sale.get("credits")!=x.outcome.amount:
				return false
			var seal:Dictionary=sale.registry
			if sale.day!=x.closed_day or seal.get("origin_invoice")!=x.invoice or seal.get("ticket")!=x.buyer_ticket or x.outcome.id!=x.buyer_ticket:
				return false
			if not str(inv.get("return_id","")).is_empty() or inv.get("continuous")!=false or held.has(x.uid):return false
			var normal_budget:=_bp(int(item_defs[Registry.SKU].base),int(registry_def.presentation.buyer.budget_bp))
			if int(sale.credits)>normal_budget:return false
			if sale.day==s.day:posted_today+=int(sale.credits)
			tagged.erase(x.id)
	return tagged.is_empty() and posted_today<=int(s.ledger.sales)

## Care witness: observation of native currency/pool, actual occupancy and native dawn, never authority over them.
func _care_phase(s:Dictionary)->bool:
	return bool(s.get("strict_day",false)) and not care_def.is_empty() and (s.phase=="open" or _can_prepare(s))

func _care_resident(s:Dictionary,uid:String)->Dictionary:
	for x in s.exp.rats.get("rats",[]):
		if x.uid==uid and int(x.get("health",0))>0:return x
	return {}

func _care_house(s:Dictionary,id:String)->Dictionary:
	for x in s.exp.rats.get("housing",[]):
		if x.id==id:return x
	return {}

func _care_pools(s:Dictionary)->Dictionary:
	return {"pool":int(s.exp.rats.feed),"wallet":int(s.cash),"purchases":int(s.ledger.purchases),"care_total":int(s.exp.rats.cash_cost)}

func _care_room_snapshot(s:Dictionary,uid:String,room:String)->Dictionary:
	var v:=_care_pools(s)
	var x:=_care_resident(s,uid)
	v["uid"]=str(x.get("uid",""))
	v["home"]=str(x.get("home",""))
	v["cleanness"]=int(_care_house(s,room).get("cleanness",-1))
	return v

func _care_rat_before(s:Dictionary,k:String,args:Dictionary)->Dictionary:
	if not _care_phase(s):return {}
	if k=="rat_feed" and int(s.day)>=Care.TIMING.min_day and int(s.day)<=Care.TIMING.max_day:
		return _care_pools(s)
	if k=="rat_clean":
		var x:=Care.active(s.exp.get("care_registry",{}))
		if x.get("stage")=="watching" and args.get("enclosure","h1")==x.get("enclosure"):
			return _care_room_snapshot(s,str(x.uid),str(x.enclosure))
	return {}

func _care_rat_result(s:Dictionary,k:String,out:Dictionary,before:Dictionary)->void:
	if not _care_phase(s):return
	var notes:Array=out.get("events",[])
	if notes.is_empty() or not notes[0] is Dictionary:return
	var note:Dictionary=notes[0]
	var code:=str(out.get("code",""))
	var revision:=int(s.rev)+1
	if k=="rat_feed" and code=="H_RESTOCKED" and not before.is_empty():
		var f:=Care.sold_feed(before,_care_pools(s),note,int(s.day),revision,int(out.get("cost",0)))
		var book:Dictionary=s.exp.rats.get("care_witness",Care.authority())
		if Care.append_feed(book,f,int(s.day)):
			s.exp.rats["care_witness"]=book
		return
	var x:=Care.active(s.exp.get("care_registry",{}))
	if x.is_empty():return
	var pins:Dictionary=s.exp.rats.get("care_witness",{}).get("pins",{})
	var pin:Dictionary=pins.get(x.id,{})
	if pin.is_empty():return
	if k=="rat_clean" and code=="H_CLEANED" and not before.is_empty() and note.get("enclosure")==x.enclosure:
		Care.cleaned(x,pin,str(x.enclosure),int(s.day),revision,int(out.get("cost",0)),before,_care_room_snapshot(s,str(x.uid),str(x.enclosure)))
	elif (k=="rat_house" and code=="H_HOUSED") or (k=="rat_rehome" and code=="H_REHOMED") or (k=="rat_sell" and code=="H_SOLD"):
		# Native action reports the exact successful identity, including when the player left the UID empty.
		Care.movement(x,pin,code,str(note.get("uid","")),int(s.day),revision,str(note.get("enclosure","")) if code=="H_HOUSED" else "")

func _care_dawn(s:Dictionary,closed:int,before:Dictionary,failed_store:bool)->void:
	var book:Dictionary=s.exp.rats.get("care_witness",{})
	if book.is_empty():return
	Care.prune(book,int(s.day))
	var x:=Care.active(s.exp.get("care_registry",{}))
	if not x.is_empty():
		var pin:Dictionary=book.pins[x.id]
		var native:Dictionary=s.exp.rats.last_report
		var revision:=int(s.rev)+1
		if x.stage=="cleaned":
			Care.first_dawn(x,pin,closed,int(s.day),revision,native,_care_resident(s,str(x.uid)),
				int(before.feed),int(s.exp.rats.feed),int(before.water),int(s.exp.rats.water))
		elif x.stage=="watching":
			for gone in native.get("departed",[]):
				if Care.movement(x,pin,"NATIVE_DAWN_DEPARTED",str(gone.get("uid","")),int(s.day),revision):break
		if x.stage in ["watching","cleaned"] and failed_store:Care.close(x,pin,"expired","SHOP_ENDED",int(s.day),revision)
		Care.expire(x,pin,int(s.day),revision)
	if book.receipts.is_empty() and book.pins.is_empty():s.exp.rats.erase("care_witness")

func _care_event(key:String)->Dictionary:
	return {"type":"care_registry","message":care_def.locale.zh_CN.get(key,""),"message_key":key}

func _apply_care(s:Dictionary,k:String,args:Dictionary)->Dictionary:
	if not _care_phase(s):return _no("CARE_PHASE")
	var book:Dictionary=s.exp.rats.get("care_witness",{})
	if book.is_empty():return _no("CARE_NO_PAYMENT")
	var state_:Dictionary=s.exp.get("care_registry",Care.init())
	var today:=int(s.day)
	var revision:=int(s.rev)+1
	var msg:="started"
	if k=="registry_care_watch":
		if not args.get("purchase_id") is String or not args.get("uid") is String or not args.get("enclosure") is String:return _no("CARE_PROOF")
		var reason:=Care.capacity(state_,today)
		if not reason.is_empty():return _no(reason)
		var uid:String=args.uid
		var room:String=args.enclosure
		var a:=_care_resident(s,uid)
		if a.is_empty() or a.get("home")!=room or _care_house(s,room).is_empty():return _no("CARE_WRONG_HOME")
		if Care.was_used(state_,str(args.purchase_id)):return _no("CARE_REPLAY")
		var f:Dictionary={}
		for row in book.receipts:
			if row.id==args.purchase_id:f=row;break
		if f.is_empty():return _no("CARE_NO_PAYMENT")
		var x:=Care.watch(state_,book,f,uid,room,today,revision)
		if x.is_empty():return _no("CARE_WINDOW")
		s.exp["care_registry"]=state_
	else:
		var x:=Care.active(state_)
		if x.is_empty() or x.id!=args.get("case_id"):return _no("CARE_NO_CASE")
		var pin:Dictionary=book.pins[x.id]
		if k=="registry_care_withdraw":
			if x.stage not in ["watching","cleaned"] or not Care.close(x,pin,"withdrawn","PLAYER_WITHDREW",today,revision):return _no("CARE_CHOICE")
			msg="withdrawn"
		if k=="registry_care_resolve":
			var which:=str(args.get("choice",""))
			if not Care.resolve(x,pin,which,today,revision):return _no("CARE_CHOICE")
			msg="archived" if which=="archive" else "forgotten"
	s.rev=revision
	if not validate(s).ok:return _no("CARE_PROOF")
	return _commit(s,{"registry_care_watch":"CARE_WATCH_STARTED","registry_care_withdraw":"CARE_WATCH_WITHDRAWN",
		"registry_care_resolve":"CARE_WATCH_RECORDED"}[k],[_care_event(msg)])

func _care_button(verb:String,args:Dictionary,key:String,off:bool=false)->Dictionary:
	return {"action":verb,"args":args,"label":care_def.locale.zh_CN.get(key,key),"label_en":care_def.locale.en.get(key,key),"disabled":off}

func _care_public_case(x:Dictionary)->Dictionary:
	# Forget removes the identifying public projection, not the independent bounded replay evidence.
	if x.stage=="forgotten":return {"stage":"forgotten","closed_day":x.closed_day,"reason":x.reason}
	var ret:=x.duplicate(true)
	ret.feed={"id":x.feed.id,"day":x.feed.day,"amount":x.feed.amount,"paid":x.feed.paid}
	ret.erase("watch_rev")
	ret.erase("resolved_rev")
	ret.proof.erase("clean_rev")
	ret.proof.erase("dawn_rev")
	return ret

func _care_view(s:Dictionary)->Dictionary:
	if care_def.is_empty() or not bool(s.get("strict_day",false)):return {}
	var book:Dictionary=s.exp.rats.get("care_witness",{})
	if book.is_empty():return {}
	var state_:Dictionary=s.exp.get("care_registry",{})
	var a:=Care.active(state_)
	var day:int=s.day
	var candidates:Array=[]
	var residents:Array=[]
	var history:Array=[]
	var buttons:Array=[]
	var reason:=Care.capacity(state_,day)
	for r in s.exp.rats.get("rats",[]):
		if int(r.health)>0:residents.append({"uid":r.uid,"enclosure":r.home})
	for f in book.receipts:
		if day<int(f.day)+1 or day>int(f.day)+2 or Care.was_used(state_,str(f.id)):continue
		var usable:=reason.is_empty() and _care_phase(s) and not residents.is_empty()
		candidates.append({"purchase_id":f.id,"day":f.day,"paid":f.paid,"amount":f.amount,"watch_from":f.day+1,"watch_until":f.day+2,"usable":usable,"reason":reason})
		if a.is_empty():
			for r in residents:
				buttons.append(_care_button("registry_care_watch",{"purchase_id":f.id,"enclosure":r.enclosure,"uid":r.uid},"watch",not usable))
	for x in state_.get("episodes",[]):
		if x.stage in Care.TERMINAL:history.append(_care_public_case(x))
	if a.is_empty() and candidates.is_empty() and history.is_empty():return {}
	if not a.is_empty():
		if a.stage in ["watching","cleaned"]:
			buttons.append(_care_button("registry_care_withdraw",{"case_id":a.id},"withdraw",not _care_phase(s)))
		elif a.stage=="proof_ready":
			for which in ["archive","forget"]:
				buttons.append(_care_button("registry_care_resolve",{"case_id":a.id,"choice":which},which,not _care_phase(s)))
	return {"enabled":true,"available":not a.is_empty() or not candidates.is_empty(),"content_id":Care.CONTENT,
		"stage":a.stage if not a.is_empty() else ("none" if not candidates.is_empty() or history.is_empty() else history.back().stage),
		"candidates":candidates,"residents":residents,"case":_care_public_case(a) if not a.is_empty() else {},
		"history":history,"buttons":buttons,"locale":care_def.locale.duplicate(true)}

func _care_save_consistent(raw:Dictionary)->bool:
	var ex:Dictionary=raw.get("exp",{})
	var rats:Dictionary=ex.get("rats",{})
	if not rats.has("care_witness"):return not ex.has("care_registry")
	if not bool(raw.get("strict_day",false)) or care_def.is_empty() or not adv_modules.has("rats"):return false
	var state_:Variant=ex.get("care_registry",{})
	if not state_ is Dictionary or (state_.is_empty() and ex.has("care_registry")):return false
	var terms:Dictionary=adv_modules.rats.care_evidence_terms()
	var book:Variant=rats.care_witness
	if not Care.valid(state_,book,int(raw.day),int(raw.rev),int(raw.cash),int(terms.feed),int(terms.clean)):return false
	var paid:Dictionary={}
	var totals:=0
	var current_day_paid:=0
	for f in book.receipts:paid[f.id]=f
	for x in state_.get("episodes",[]):
		if paid.has(x.feed.id) and paid[x.feed.id]!=x.feed:return false
		paid[x.feed.id]=x.feed
		var pinned:Dictionary=book.pins[x.id]
		var c:Dictionary=pinned.clean
		var d:Dictionary=pinned.dawn
		if not c.is_empty():
			totals+=int(c.cost)
			if c.day==raw.day:current_day_paid+=int(c.cost)
		if x.stage in ["watching","cleaned"]:
			var selected:=_care_resident(raw,str(x.uid))
			if selected.get("home")!=x.enclosure or _care_house(raw,str(x.enclosure)).is_empty():return false
		if not d.is_empty() and d.dawn_day==raw.day:
			var native:Dictionary=rats.last_report
			if native.get("day")!=d.closed_day or native.get("feed_used")!=d.feed_used or native.get("water_used")!=d.water_used or native.get("shortage")!=d.shortage:
				return false
	for f in paid.values():
		totals+=int(f.paid)
		if f.care_after>int(rats.cash_cost):return false
		if f.day==raw.day:current_day_paid+=int(f.paid)
	return totals<=int(rats.cash_cost) and current_day_paid<=int(raw.ledger.purchases)

# An ordinary customer may reserve one future ordinary seat, never a scripted seat.
const TIDE_CALLS := {
	"lin_du":["井下又多了两个学徒。你肯搭把手吗？","两个孩子都熬过头班了，师傅让我来道谢。","那晚我自己下的井。孩子们还得再等一班。"],
	"gu_xian":["明晚试梯，我想再跟你做笔生意。","旧梯开了。外婆坐头一趟，非说一点都不晃。","试梯推迟了。外婆还在等我接她。"],
	"xia_zhi":["小满想自己守摊。今天这单，算她的。","她第一天就算对账了。喏，连你的份也记着。","小满等了一晚上。明天还是我去摆摊吧。"],
	"he_xun":["我妹明早就走。再做一单，路费应该够了。","妹妹捎话来了，老码头还有一块写着我爸名字的牌子。","她还是没赶上船。旧码头下周就要拆了。"],
	"zhao_an":["拖船还有半舱空位。咱们再走一笔？","船到了，走失的工友也在渡口找到了。","空船走了。再等一趟得下个月了。"],
	"bo_tang":["我想把夜灶再开一班，就差这笔账了。","昨晚最后一碗汤卖给了扫街的阿姨。她说明晚还来。","夜灶没开成。明早我得把钥匙还回去。"],
	"lu_qi":["这单要归到公账。你愿意留下店名吗？","账过了。以后来公所，报你店名就行。","结账册上我留了空。明年再找机会吧。"],
	"you_sheng":["台里只给我十分钟。帮我把这单办了吧。","昨晚播的海浪，有个听众认出是她家那段岸。","那十分钟让给广告了。我把海浪留在了带子里。"]
}
func _tide_active(s:Dictionary,id:String)->bool:
	return s.get("free_trade",false)==true and id in TIDE_CALLS and s.visit.get("npc","")==id and str(s.visit.get("key","")).begins_with("n11:")
func _tide_callback(s:Dictionary)->String:
	var choice:=""
	var earliest:=1000000
	for id in TIDE_CALLS:
		var row:Dictionary=s.get("tide_calls",{}).get(id,{})
		if not row.is_empty() and row.step<3 and row.day<s.day and row.day<earliest and customers.has(id):
			choice=id
			earliest=row.day
	return choice
func _tide_note(s:Dictionary,id:String,deal:bool)->void:
	if not _tide_active(s,id):return
	var book:Dictionary=s.get("tide_calls",{})
	var row:Dictionary=book.get(id,{})
	if row.is_empty():
		if deal:
			book[id]={"step":1,"day":s.day,"helped":false}
			s.tide_calls=book
	elif row.day<s.day and row.step==1:
		row.step=2
		row.day=s.day
		row.helped=deal
		_adjust_bond(s,id,1 if deal else -1)
func _tide_line(s:Dictionary,id:String)->String:
	if not _tide_active(s,id):return ""
	var row:Dictionary=s.get("tide_calls",{}).get(id,{})
	if row.is_empty():return ""
	if row.step==1:
		return "明天我还来。给我留一会儿，行吗？" if row.day==s.day else TIDE_CALLS[id][0]
	if row.step==2 and row.day==s.day:return "成交。明天我来告诉你结果。" if row.helped else "知道了。我再想想别的办法。"
	if row.step==3 and row.day==s.day:return TIDE_CALLS[id][1 if row.helped else 2]
	return ""
func _tide_valid(s:Dictionary)->bool:
	var rows:Variant=s.get("tide_calls",{})
	if not rows is Dictionary:return false
	for id in rows:
		var r:Variant=rows[id]
		if id not in TIDE_CALLS or not r is Dictionary or not _intlike(r.get("day")) or not _intlike(r.get("step")) or not r.get("helped") is bool:return false
		if r.day<1 or r.day>s.day or r.step<1 or r.step>3:return false
	return true

func _free_old(raw:Dictionary)->void:
	var p:Variant=raw
	for k in ["exp","life","outing"]:
		if not p is Dictionary or not p.has(k):return
		p=p[k]
	if not p is Dictionary or not p.get("offers") is Array:return
	p.spent=0
	p.voucher_spent=0
	for r in p.offers:
		if r is Dictionary:
			r.cost=0
			r.voucher=0
