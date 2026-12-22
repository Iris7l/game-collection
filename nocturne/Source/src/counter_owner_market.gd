extends RefCounted
## Read-only small owner slip. Rows and eligibility are taken from Core's
## currently published market buttons; this object has no cash/stock setter.
const TAB:=Rect2(758,246,176,32)
const BAY:=Rect2(750,76,193,163)
const SELECT:=Rect2(756,149,181,24)
const PREV:=Rect2(756,184,29,20)
const NEXT:=Rect2(908,184,29,20)
const EXEC:=Rect2(756,210,181,23)
const MODES:=[Rect2(756,123,60,22),Rect2(817,123,60,22),Rect2(878,123,59,22)]
const ALLOWED:=["market_send_route","market_recover","market_enroll","market_deliver"]
const MODAL:="owner_market/"
var opened:=false
var mode:=0
var cursor:=0
var selection:Dictionary={}
var rev:=-1
var visit:=""

func _market(desk)->Dictionary:
	return desk.v.get("exp",{}).get("market",{})

func refresh(desk)->void:
	var now:=str(desk.visit.get("id",""))
	var at:=int(desk.v.get("rev",-1))
	if at!=rev:selection.clear()
	if now!=visit:opened=false
	if not _market(desk).get("owner",false):opened=false
	rev=at
	visit=now

func _show(desk)->bool:
	return desk._owner_market_present() and _market(desk).get("owner_desk",{}) is Dictionary

func _row_group(desk)->Array:
	var options:Array=[]
	for v:Dictionary in _market(desk).get("buttons",[]):
		var k:=str(v.get("action",""))
		if k not in ALLOWED or not v.get("args") is Dictionary:continue
		if (mode==0 and k=="market_send_route") or (mode==1 and k=="market_recover") or (mode==2 and k in ["market_deliver","market_enroll"]):
			options.append(v)
	# Actual contracted jobs before available enrollment. The published
	# fields stay unmodified; on submit the same full row must still exist.
	if mode==2:
		var offers:=options.filter(func(r):return r.action=="market_deliver")
		var new_jobs:=options.filter(func(r):return r.action=="market_enroll")
		options=offers+new_jobs
	return options

func _at(desk)->Dictionary:
	var rows:=_row_group(desk)
	if rows.is_empty():return {}
	return rows[clampi(cursor,0,rows.size()-1)]

func _available(row:Dictionary)->bool:
	return not row.is_empty() and not bool(row.get("disabled",false)) and row.get("action") in ALLOWED

func stamp(desk,key:String)->Dictionary:
	if not _show(desk) or not key.begins_with(MODAL):return {}
	return {"rev":int(desk.v.rev),"visit":str(desk.visit.get("id","")),"opened":opened,
		"mode":mode,"cursor":cursor,"row":_at(desk).duplicate(true),"selected":selection.duplicate(true),"key":key}

func control(desk,p:Vector2)->String:
	if not _show(desk):return ""
	if TAB.has_point(p):return MODAL+"tab"
	if not opened or not BAY.has_point(p):return ""
	for i in MODES.size():
		if MODES[i].has_point(p):return MODAL+"mode"+str(i)
	var rows:=_row_group(desk)
	if PREV.has_point(p) and rows.size()>1:return MODAL+"prev"
	if NEXT.has_point(p) and rows.size()>1:return MODAL+"next"
	if SELECT.has_point(p) and _available(_at(desk)):return MODAL+"select"
	if EXEC.has_point(p) and _available(selection) and selection==_at(desk):return MODAL+"commit"
	return MODAL+"idle"

func _annotation(desk,row:Dictionary)->String:
	var board:Dictionary=_market(desk).get("owner_desk",{})
	if mode in [0,1]:
		var trips:Array=board.get("trips",[])
		if trips.is_empty():return "当前无已签调度"
		var args:Dictionary=row.get("args",{})
		var id:=str(args.get("id",""))
		var showing:Dictionary=trips[0]
		for t:Dictionary in trips:
			if t.id==id:showing=t
		return str(showing.get("id",""))+" · "+("已到" if showing.get("arrived",false) else "D%02d 到"%int(showing.due))
	var args:Dictionary=row.get("args",{})
	for order:Dictionary in board.get("orders",[]):
		if order.id==args.get("id",""):
			return "合格 %d/%d · D%02d 截止"%[int(order.qualified),int(order.required),int(order.due)]
	return "未接单" if not row.is_empty() else "当前暂无合同"

func paint(desk)->void:
	if not _show(desk):return
	desk._tag(TAB,"合上市务纸" if opened else "产权 · 调度与交单",Color("#405867"),MODAL+"tab")
	if not opened:return
	desk.draw_rect(BAY,Color("#213645"))
	desk.draw_rect(BAY,Color("#91aeb5"),false,2)
	desk._words("业主调度与交单",757,97,176,15,Color("#ffd498"))
	var market:=_market(desk)
	desk._words("%s · D%02d"%[str(market.charter),int(market.owner_day)],757,115,176,11,Color("#bce0dd"))
	var captions:=["派遣","取回","合同"]
	for i in MODES.size():
		desk._tag(MODES[i],captions[i],Color("#597865") if i==mode else Color("#395462"),MODAL+"mode"+str(i))
	var rows:=_row_group(desk)
	var row:=_at(desk)
	var label:=str(row.get("label","无可执行条目"))
	desk._tag(SELECT,label,Color("#456865") if _available(row) else Color("#374451"),MODAL+"select")
	desk._words(_annotation(desk,row),758,183,176,11,Color("#bce0dd"))
	if rows.size()>1:
		desk._tag(PREV,"<",Color("#435b6a"),MODAL+"prev")
		desk._tag(NEXT,">",Color("#435b6a"),MODAL+"next")
		desk._words("%d / %d"%[clampi(cursor,0,rows.size()-1)+1,rows.size()],812,199,84,11,Color("#bce0dd"))
	var armed:bool=_available(selection) and selection==row
	desk._tag(EXEC,"确认这条原单" if armed else "先选原单",Color("#6d6b4c") if armed else Color("#374451"),MODAL+"commit")

func act(desk,key:String)->void:
	if not _show(desk):return
	var op:=key.trim_prefix(MODAL)
	if op=="tab":
		opened=not opened
		selection.clear()
	elif not opened:return
	elif op.begins_with("mode"):
		var k:=int(op.trim_prefix("mode"))
		if k not in [0,1,2]:return
		mode=k
		cursor=0
		selection.clear()
	elif op in ["prev","next"]:
		var rows:=_row_group(desk)
		if rows.is_empty():return
		cursor=posmod(cursor+(1 if op=="next" else -1),rows.size())
		selection.clear()
	elif op=="select":
		var row:=_at(desk)
		if _available(row):selection=row.duplicate(true)
	elif op=="commit":
		var fresh:=_at(desk)
		if not _available(fresh) or fresh!=selection or rev!=int(desk.shop.core.state.rev) or visit!=str(desk.v.visit.get("id","")):return
		var action:=str(fresh.action)
		var args:Dictionary=fresh.args.duplicate(true)
		var result:Dictionary=desk._send(action,args)
		if result.ok:
			selection.clear()
			var receipts:Array=result.get("events",[])
			if not receipts.is_empty() and not str(receipts[0].get("message","")).is_empty():
				desk._message(str(receipts[0].message))
	desk.queue_redraw()
