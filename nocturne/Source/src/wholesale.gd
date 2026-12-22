extends RefCounted
## Live physical lot and compound trade protocol. Core supplies the single authoritative candidate.
## Only callers with authority may supply the state. Player commands supply UIDs and quote ID.
const GRID = preload("res://src/inventory_grid.gd")
const PAGE_SIZE := 6
const ORDER_CAP := 8
const BUYBACK_CAP := 2
const PURCHASE_CAP := 3
const BID_LIMIT := 130
const WALLET := 360
const SKU = ["cargo_case","freight_scale","brass_dial","warm_shawl","rain_bell","choir_radio"]
const VENDOR := "ferry_depot"
const NPC := "ji_bai"
const LABEL := "计白"
const FIRST_DAY := 3
const PERIOD := 7
const LOTS := 18
const SPEND_CAP := 1_000_000_000
const PLACEMENT_BUDGET := 30_000


## Piles are legal Core stock: a shared cell counts once, not once per physical UID.
static func _physical(rows:Array)->Array:
	var out:Array=[]
	var stack_groups:Dictionary={}
	for item in rows:
		var group:String=str(item.get("pile",""))
		if not group.is_empty():
			if stack_groups.has(group): continue
			stack_groups[group]=true
		out.append(item)
	return out

static func _normalize_piles(rows:Array)->void:
	var groups:Dictionary={}
	for i in rows:
		if not i.has("pile"): continue
		if not groups.has(i.pile): groups[i.pile]=[]
		groups[i.pile].append(i)
	for id in groups:
		var members:Array=groups[id]
		if members.size()==1:
			members[0].erase("pile")
		elif not members.any(func(i:Dictionary)->bool:return i.uid==id):
			members.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return a.uid<b.uid)
			for i in members: i.pile=members[0].uid

static func schedule_at_or_after(day:int)->int:
	if day<=FIRST_DAY:return FIRST_DAY
	return day+posmod(FIRST_DAY-day,PERIOD)

static func init(day:int=1)->Dictionary:
	return {"schema":1,"vendor":VENDOR,"stock_rev":0,"cash":WALLET,"lots":[],"returns":[],
		"receipts":[],"last_visit_day":0,"next_day":schedule_at_or_after(day),"cycle":0}

## Planning supplies never allocates. Core assigns every incoming UID using its global serial.
static func fill_slots(section:Dictionary,day:int)->Array:
	if day<section.next_day or schedule_at_or_after(day)!=day or int(section.last_visit_day)>=day:return []
	if section.lots.is_empty(): return range(LOTS)
	var slots:Array=[]
	var filled:Dictionary={}
	for lot in section.lots:
		if lot.sold and not filled.has(lot.def):
			filled[lot.def]=true
			slots.append(lot.slot)
	return slots

static func arrive(section:Dictionary,day:int,rows:Array)->bool:
	if day<section.next_day or day!=schedule_at_or_after(day) or day<=int(section.last_visit_day):return false
	var planned:=fill_slots(section,day)
	if rows.size()!=planned.size():return false
	for row in rows:
		if row.slot not in planned:return false
		if row.slot==section.lots.size():section.lots.append(row)
		elif row.slot<section.lots.size():section.lots[row.slot]=row
		else:return false
	section.last_visit_day=day
	section.next_day=day+PERIOD
	section.cycle+=1
	if not rows.is_empty():section.stock_rev+=1
	return true

static func step(section:Dictionary,day:int)->void:
	if day>int(section.next_day):section.next_day=schedule_at_or_after(day)

static func catalog_slot(slot:int)->String:
	return SKU[posmod(slot,SKU.size())]

static func public_board(section:Dictionary,active:bool=false,truth:Dictionary={},seller_rows:Array=[])->Dictionary:
	var caps:={"order":ORDER_CAP,"sell_order":BUYBACK_CAP,"buy_order":PURCHASE_CAP,"vendor_cash":mini(BID_LIMIT,int(section.cash))}
	var result:Dictionary={"active":active,"visit_id":str(truth.get("visit","")),"vendor_id":VENDOR,
		"name":LABEL,"next_day":int(section.next_day),"stock_rev":int(section.stock_rev),"pages":[],
		"sell_rows":[],"caps":caps,"page_size":PAGE_SIZE}
	if not active:return result
	for i in LOTS/PAGE_SIZE:
		var p:=page(truth,i)
		if p.ok:result.pages.append({"index":i,"rows":p.rows})
	result.sell_rows=seller_rows.duplicate(true)
	return result

static func _hash(v:Variant)->bool:
	if not v is String or v.length()!=64:return false
	for c in v:
		if not c in "0123456789abcdef":return false
	return true

static func valid_receipt(r:Variant,day:int)->bool:
	if not r is Dictionary or not _id(r.get("id")) or not _hash(r.get("quote_id")) or not _id(r.get("visit")) or r.get("vendor")!=VENDOR:return false
	if not _amount(r.get("day")) or r.day<FIRST_DAY or r.day>day or schedule_at_or_after(int(r.day))!=r.day:return false
	if not _amount(r.get("purchases")) or not _amount(r.get("sales")) or r.sales>BID_LIMIT:return false
	if not (r.get("net_to_player") is int) or r.net_to_player!=r.sales-r.purchases:return false
	if not r.id.begins_with("wholesale:"+r.visit+":") or not r.visit.begins_with("d%03d.v"%int(r.day)):return false
	if not r.get("received") is Array or not r.get("handed_over") is Array:return false
	if r.received.size()>PURCHASE_CAP or r.handed_over.size()>BUYBACK_CAP or r.received.size()+r.handed_over.size()==0:return false
	var ids:Dictionary={}
	for key in ["received","handed_over"]:
		var value:=0
		for line in r[key]:
			if not line is Dictionary or not _id(line.get("uid")) or not _id(line.get("def")) or not _amount(line.get("amount")) or line.amount<=0 or ids.has(line.uid):return false
			if key=="received" and not _id(line.get("batch")):return false
			ids[line.uid]=true
			value+=int(line.amount)
		if value!=int(r.purchases if key=="received" else r.sales):return false
	return true

## Private physical custody validation; Core additionally checks each UID and item shape globally.
static func valid_state(s:Variant,day:int)->bool:
	if not s is Dictionary or s.get("schema")!=1 or s.get("vendor")!=VENDOR:return false
	for k in ["stock_rev","cash","last_visit_day","next_day","cycle"]:
		if not _amount(s.get(k)):return false
	if not s.get("lots") is Array or not s.get("returns") is Array or not s.get("receipts") is Array:return false
	if s.last_visit_day>day or s.next_day<day or schedule_at_or_after(int(s.next_day))!=s.next_day:return false
	if s.last_visit_day>0 and (s.last_visit_day<FIRST_DAY or schedule_at_or_after(int(s.last_visit_day))!=s.last_visit_day or s.next_day<=s.last_visit_day):return false
	if s.last_visit_day==0:
		return s.cycle==0 and s.stock_rev==0 and s.cash==WALLET and s.lots.is_empty() and s.returns.is_empty() and s.receipts.is_empty()
	if s.cycle<1 or s.cycle>(int(s.last_visit_day)-FIRST_DAY)/PERIOD+1 or s.stock_rev<1 or s.stock_rev>s.cycle+s.receipts.size() or s.lots.size()!=LOTS:return false
	var ids:Dictionary={}
	for slot in s.lots.size():
		var lot:Variant=s.lots[slot]
		if not lot is Dictionary or not _id(lot.get("uid")) or ids.has(lot.uid) or not _id(lot.get("batch")) or lot.get("slot")!=slot or lot.get("def")!=catalog_slot(slot) or not lot.get("sold") is bool:return false
		if not _id(lot.get("label")) or not _amount(lot.get("ask_floor")) or lot.ask_floor<1:return false
		if lot.sold:
			if lot.has("item"):return false
		elif not lot.get("item") is Dictionary or lot.item.get("uid")!=lot.uid or lot.item.get("def")!=lot.def:return false
		ids[lot.uid]=true
	if not _register(s.returns,ids):return false
	var receipts:Dictionary={}
	var visits:Dictionary={}
	var accepted_custody:Dictionary={}
	var sold_custody:Dictionary={}
	var wallet:=WALLET
	for r in s.receipts:
		if not valid_receipt(r,day) or r.day>s.last_visit_day or receipts.has(r.quote_id) or visits.has(r.visit):return false
		receipts[r.quote_id]=true
		visits[r.visit]=true
		wallet+=int(r.purchases)-int(r.sales)
		for line in r.received:
			if sold_custody.has(line.uid):return false
			sold_custody[line.uid]=line
		for line in r.handed_over:
			if accepted_custody.has(line.uid):return false
			accepted_custody[line.uid]=line
	if wallet!=int(s.cash) or accepted_custody.size()!=s.returns.size():return false
	for i in s.returns:
		if not accepted_custody.has(i.uid) or accepted_custody[i.uid].def!=i.get("def"):return false
	for lot in s.lots:
		if lot.sold and (not sold_custody.has(lot.uid) or sold_custody[lot.uid].batch!=lot.batch or sold_custody[lot.uid].def!=lot.def):return false
	return true

static func _fail(code:String)->Dictionary:
	return {"ok":false,"code":code}

static func _id(s:Variant)->bool:
	return s is String and not s.is_empty() and s.length()<=88

static func _amount(v:Variant)->bool:
	return (v is int or (v is float and is_finite(v) and floor(v)==v)) and v>=0 and v<=SPEND_CAP

static func _grid_size(s:Dictionary)->bool:
	return _amount(s.get("columns")) and _amount(s.get("rows")) and _amount(s.get("bays")) and int(s.columns) in range(1,17) and int(s.rows) in range(1,17) and int(s.bays) in range(1,9)

static func _register(rows:Array,by_uid:Dictionary)->bool:
	for i in rows:
		if not i is Dictionary or not _id(i.get("uid")) or by_uid.has(i.uid): return false
		by_uid[i.uid]=true
	return true

static func _schema(s:Dictionary)->bool:
	for k in ["rev","stock_rev","day","market_rev","permit_rev","cash","vendor_cash"]:
		if not _amount(s.get(k)):return false
	if not _id(s.get("visit")) or not _id(s.get("vendor")) or not _grid_size(s): return false
	for k in ["items","lots","returns","receipts","permits"]:
		if not s.get(k) is Array:return false
	if not s.get("bids") is Dictionary:return false
	var held:Dictionary={}
	if not _register(s.items,held) or not _register(s.returns,held):return false
	var lot_slots:Dictionary={}
	var lot_ids:Dictionary={}
	for lot in s.lots:
		if not lot is Dictionary or not _id(lot.get("uid")) or not _id(lot.get("batch")) or not _amount(lot.get("slot")) or lot_slots.has(int(lot.slot)) or lot_ids.has(lot.uid):return false
		if not lot.get("sold") is bool:return false
		lot_slots[int(lot.slot)]=true
		lot_ids[lot.uid]=true
		if lot.sold:
			if lot.has("item"):return false
		else:
			if not lot.get("item") is Dictionary or lot.item.get("uid","")!=lot.uid or held.has(lot.uid) or not _amount(lot.get("ask")):return false
			held[lot.uid]=true
	var bays:=_bay_layout(s.items,int(s.bays))
	if bays.is_empty():return false
	for bay in bays:
		if bay.is_empty(): continue
		var anchor:Dictionary=_physical(bay)[0]
		var layout:=GRID.plan(_physical(bay),[{"uid":anchor.uid,"x":anchor.get("x"),"y":anchor.get("y")}],int(s.columns),int(s.rows))
		if not layout.ok:return false
	return true

## Permanent slot index: pages do not compact even after a partial purchase.
static func page(s:Dictionary,index:int)->Dictionary:
	if not _schema(s):return _fail("BAD_SNAPSHOT")
	var maximum:=-1
	for lot in s.lots: maximum=maxi(maximum,int(lot.slot))
	if index<0 or maximum<0 or index>maximum/PAGE_SIZE:return _fail("BAD_PAGE")
	var rows:Array=[]
	for lot in s.lots:
		if int(lot.slot)/PAGE_SIZE!=index:continue
		var row:Dictionary={"uid":lot.uid,"batch":lot.batch,"slot":int(lot.slot),"available":not lot.sold and not lot.get("held",false),"sold":lot.sold}
		row["def"]=str(lot.get("def",""))
		row["label"]=str(lot.get("label","商品"))
		row["ask"]=int(lot.get("ask",0))
		row["w"]=int(lot.get("w",1))
		row["h"]=int(lot.get("h",1))
		var reason:="SOLD" if lot.sold else ("HELD" if lot.get("held",false) else ("PERMIT_REQUIRED" if not _has_permit(s,lot) else ""))
		row["reason"]=reason
		row["blocked"]=not reason.is_empty()
		row["available"]=reason.is_empty()
		rows.append(row)
	rows.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return int(a.slot)<int(b.slot))
	return {"ok":true,"page":index,"pages":maximum/PAGE_SIZE+1,"rows":rows}

static func _has_permit(s:Dictionary,lot:Dictionary)->bool:
	var permit:=str(lot.get("permit",""))
	return permit.is_empty() or permit in s.permits

static func _sorted_ids(raw:Variant)->Dictionary:
	if not raw is Array or raw.size()>ORDER_CAP:return _fail("BAD_SELECTION")
	var ids:Array=[]
	var seen:Dictionary={}
	for id in raw:
		if not _id(id):return _fail("BAD_SELECTION")
		if seen.has(id):return _fail("DUPLICATE_SELECTION")
		seen[id]=true
		ids.append(id)
	ids.sort()
	return {"ok":true,"ids":ids}

static func _bay_layout(items:Array,n:int)->Array:
	var bays:Array=[]
	bays.resize(n)
	for bay in n:bays[bay]=[]
	for i in items:
		if not _amount(i.get("bay",0)) or int(i.get("bay",0))>=n:return []
		bays[int(i.get("bay",0))].append(i)
	return bays

static func _try_pack(groups:Array,arrivals:Array,j:int,cols:int,rows:int,probes:Array)->bool:
	if j==arrivals.size():return true
	var i:Dictionary=arrivals[j]
	for b in groups.size():
		for y in range(rows-int(i.h)+1):
			for x in range(cols-int(i.w)+1):
				if int(probes[0])<=0:return false
				probes[0]=int(probes[0])-1
				if not GRID.fit(_physical(groups[b]),i,x,y,cols,rows):continue
				var placed:=i.duplicate(true)
				placed.x=x
				placed.y=y
				placed.bay=b
				groups[b].append(placed)
				if _try_pack(groups,arrivals,j+1,cols,rows,probes):return true
				groups[b].pop_back()
	return false

static func _plan(s:Dictionary,selection:Dictionary)->Dictionary:
	if not _schema(s):return _fail("BAD_SNAPSHOT")
	if s.get("phase")!="open":return _fail("CLOSED_VISIT")
	var buy:=_sorted_ids(selection.get("buy"))
	var sell:=_sorted_ids(selection.get("sell"))
	if not buy.ok:return buy
	if not sell.ok:return sell
	if buy.ids.is_empty() and sell.ids.is_empty():return _fail("EMPTY_ORDER")
	if sell.ids.size()>BUYBACK_CAP:return _fail("BUYBACK_LIMIT")
	if buy.ids.size()>PURCHASE_CAP:return _fail("PURCHASE_LIMIT")
	var bought_defs:Dictionary={}
	var incoming:Array=[]
	var outgoing:Array=[]
	var shelf:Array=[]
	var purchases:=0
	var sales:=0
	var buys:Array=[]
	var sells:Array=[]
	for lot in s.lots:
		if lot.uid not in buy.ids:continue
		if lot.sold or lot.get("held",false):return _fail("UNAVAILABLE_LOT")
		if not _has_permit(s,lot):return _fail("PERMIT_REQUIRED")
		var landed:Dictionary=lot.item
		if bought_defs.has(landed.def):return _fail("BUY_SKU_LIMIT")
		bought_defs[landed.def]=true
		if not _amount(landed.get("w")) or not _amount(landed.get("h")) or int(landed.w)<1 or int(landed.h)<1:return _fail("BAD_SNAPSHOT")
		incoming.append(landed)
		purchases+=int(lot.ask)
		buys.append({"uid":lot.uid,"batch":lot.batch,"amount":int(lot.ask),"def":landed.def})
	if incoming.size()!=buy.ids.size():return _fail("UNKNOWN_LOT")
	for i in s.items:
		if i.uid not in sell.ids:
			shelf.append(i.duplicate(true))
			continue
		if i.get("reserved",false):return _fail("RESERVED_ITEM")
		if not s.bids.has(i.uid) or not _amount(s.bids[i.uid]):
			return _fail(str(s.get("blocked_bids",{}).get(i.uid,"NO_BID")))
		outgoing.append(i)
		sales+=int(s.bids[i.uid])
		sells.append({"uid":i.uid,"amount":int(s.bids[i.uid]),"def":i.def})
	if outgoing.size()!=sell.ids.size():return _fail("UNKNOWN_ITEM")
	if purchases>int(s.cash):return _fail("PLAYER_GROSS_LIMIT")
	if sales>mini(int(s.vendor_cash),int(s.get("bid_limit",BID_LIMIT))):return _fail("VENDOR_GROSS_LIMIT")
	if int(s.cash)-purchases+sales>SPEND_CAP or int(s.vendor_cash)-sales+purchases>SPEND_CAP:return _fail("AMOUNT_LIMIT")
	incoming.sort_custom(func(a:Dictionary,b:Dictionary)->bool:
		var k:int=int(a.w)*int(a.h)
		var l:int=int(b.w)*int(b.h)
		return k>l or (k==l and a.uid<b.uid))
	_normalize_piles(shelf)
	var grouped:=_bay_layout(shelf,int(s.bays))
	var probes:Array=[PLACEMENT_BUDGET]
	if not _try_pack(grouped,incoming,0,int(s.columns),int(s.rows),probes):
		return _fail("PLACEMENT_BUDGET" if int(probes[0])<=0 else "NO_SPACE")
	var combined:Array=shelf.duplicate()
	var places:Array=[]
	for g in grouped:
		for i in g:
			if i.uid in buy.ids:
				combined.append(i)
				places.append({"uid":i.uid,"bay":i.bay,"x":i.x,"y":i.y})
	buys.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return a.uid<b.uid)
	sells.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return a.uid<b.uid)
	var public:Dictionary={"ok":true,"code":"QUOTED","visit":s.visit,"rev":int(s.rev),"stock_rev":int(s.stock_rev),"purchases":purchases,"sales":sales,
		"net_to_player":sales-purchases,"incoming":buys,"outgoing":sells,"places":places}
	# Integer-normalize plain-JSON Godot saves when sealing authoritative state and the draft.
	var binding:Dictionary={"schema":1,"state":_canonical(s),"buy":buy.ids,"sell":sell.ids}
	public["quote_id"]=JSON.stringify(binding).sha256_text()
	return {"ok":true,"public":public,"inventory":combined,"outgoing":outgoing,"buy_ids":buy.ids,"sell_ids":sell.ids}

static func _canonical(v:Variant)->Variant:
	if v is Dictionary:
		var obj:Dictionary={}
		for k in v:obj[k]=_canonical(v[k])
		return obj
	if v is Array:
		var xs:Array=[]
		for e in v:xs.append(_canonical(e))
		return xs
	if v is float and is_finite(v) and floor(v)==v and absf(v)<9007199254740992.0:return int(v)
	return v

static func preview(s:Dictionary,selection:Dictionary)->Dictionary:
	var prepared:=_plan(s,selection)
	if not prepared.ok:return prepared
	return prepared.public

## No side effects on input. Atomic owners can store next only after success.
static func settle(s:Dictionary,selection:Dictionary,quote_id:String)->Dictionary:
	if not _schema(s):return _fail("BAD_SNAPSHOT")
	for prior in s.get("receipts",[]):
		if prior is Dictionary and prior.get("quote_id","")==quote_id:return _fail("DUPLICATE_RECEIPT")
	var prepared:=_plan(s,selection)
	if not prepared.ok:return prepared
	var q:Dictionary=prepared.public
	if quote_id!=q.quote_id:return _fail("STALE_QUOTE")
	if int(s.rev)>=SPEND_CAP or int(s.stock_rev)>=SPEND_CAP:return _fail("REV_LIMIT")
	var next:=s.duplicate(true)
	next.cash=int(s.cash)+int(q.net_to_player)
	next.vendor_cash=int(s.vendor_cash)-int(q.net_to_player)
	next.rev=int(s.rev)+1
	next.stock_rev=int(s.stock_rev)+1
	next.items=prepared.inventory.duplicate(true)
	for lot in next.lots:
		if lot.uid in prepared.buy_ids:
			lot.sold=true
			lot.erase("item")
	for item in prepared.outgoing:
		var custody:Dictionary=item.duplicate(true)
		custody.erase("pile")
		custody.x=-1
		custody.y=-1
		custody.bay=0
		next.returns.append(custody)
		next.bids.erase(item.uid)
	var receipt:Dictionary={"id":"wholesale:%s:%d"%[s.visit,int(next.rev)],"quote_id":q.quote_id,"day":int(s.day),"vendor":s.vendor,"visit":s.visit,"purchases":q.purchases,"sales":q.sales,"net_to_player":q.net_to_player,"received":q.incoming,"handed_over":q.outgoing}
	next.receipts.append(receipt)
	if not _schema(next):return _fail("BAD_RESULT")
	return {"ok":true,"code":"WHOLESALE_SETTLED","next":next,"receipt":receipt.duplicate(true)}
