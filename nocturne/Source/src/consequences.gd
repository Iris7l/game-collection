extends RefCounted
## Original Tideladder NPC callbacks and commerce disputes; pure runtime state, no I/O.
## The host commits transaction effects and any resulting wallet cost atomically.

const SCHEMA := 1
const MAX_FAMILY := 100
const ARC_ORDER := ["tape","supper","warranty","freight"]
const FACTION_ORDER := ["tide","loom","orchard","echo","ferry","hearth","seal","drift"]
const FACTIONS := {
	"tide":["潮务公所","well","冷凝柜",2,12],
	"loom":["缆织联社","bench","共用工台",2,13],
	"orchard":["穹顶果园","garden","冷柜票",2,12],
	"echo":["余音馆","reprint","复写权",2,12],
	"ferry":["渡光航运","manifest","跨区货单",2,14],
	"hearth":["共灶会","kitchen","夜灶订货",2,10],
	"seal":["白印清算所","registry","公证窗口",2,15],
	"drift":["漂泊电台","airwave","播报时段",2,12]
}
const NPC_FACTION := {
	"lu_ning":"tide","wen_zhou":"echo","mi_su":"hearth","zhu_li":"ferry",
	"cistern_keeper":"tide","tide_tech":"tide","rigging_runner":"loom",
	"loom_runner":"loom","greenhouse_runner":"orchard","archive_listener":"echo",
	"pier_porter":"ferry","quay_broker":"ferry","mess_runner":"hearth",
	"registry_auditor":"seal","radio_refitter":"drift"
}
const ARTIFACTS := ["memory_tape","restored_reel"]
const REPAIR := ["wire_spool","line_harness"]
const FREIGHT := ["cargo_case","insulated_case","dock_pass","harbor_stamp"]
const SUPPER := ["ration_pack","dawn_bento"]
const ARC_TITLE := {
	"tape":"陆宁与温舟：最后两秒",
	"supper":"米粟：还要一份晚饭",
	"warranty":"缆织联社：工单不能撕",
	"freight":"祝黎：只有一个货梯窗口"
}
const STAGES := {
	"tape":["dormant","ready","waiting","done"],
	"supper":["dormant","ready","promised","delivered","missed","done"],
	"warranty":["dormant","ready","working","done"],
	"freight":["dormant","ready","scheduled","done"]
}
const MODE := {
	"tape":["","anonymous","private"], "supper":["","reserve","walkin"],
	"warranty":["","deposit","observe"],"freight":["","local","express"]
}
const LORE_ACTIONS := ["lore_arc","lore_permit","lore_case","lore_return","lore_ending"]
const SNAP_LIMIT := 4096
const MESSAGES := {
	"LORE_UNKNOWN":"这个柜台选项不再可用。",
	"LORE_WRONG_DAY":"这张回执不属于当天。请重新打开来信。",
	"LORE_MISSING_WALLET":"没有读取到有效的店铺余额。",
	"LORE_UNKNOWN_PERMIT":"找不到这项许可。",
	"LORE_ALREADY_REGISTERED":"这项许可已登记，不会再次扣费。",
	"LORE_HOLD":"请先处理补正案；普通柜台买卖照常。",
	"LORE_STANDING_REQUIRED":"对应派系还没有足够的有效成交记录。",
	"LORE_NO_CREDIT":"信用点不足，无扣费。",
	"LORE_PERMIT_ISSUED":"许可登记完成。",
	"LORE_UNKNOWN_ARC":"找不到这张来信。",
	"LORE_INACTIVE":"这张来信已归档，不能重复确认。",
	"LORE_PENDING":"请等回执所列日期再处理。",
	"LORE_CONSENT_RECORDED":"保存了录音的使用范围，明天还有一张回执。",
	"LORE_ARCHIVE_FILED":"旧环的回执已经归档。",
	"LORE_SUPPER_PROMISED":"米粟记下承诺，请按期完成另一份夜食交易。",
	"LORE_ORDERS_OPEN":"没作固定承诺，夜灶仍可按柜台现货购买。",
	"LORE_SUPPER_FILED":"末班夜食归档，到账 6 信用点。",
	"LORE_SUPPER_RELEASED":"米粟划掉了未交付的一份，普通订单照常。",
	"LORE_WORK_ORDER":"工单已登记；届时请查看复函。",
	"LORE_WARRANTY_FILED":"维修记录已归档。",
	"LORE_NEEDS_MANIFEST":"快线需要有效的跨区货单。",
	"LORE_WINDOW_BOOKED":"已安排唯一的货梯时段；明天核对回执。",
	"LORE_FREIGHT_FILED":"货梯签收记录已归档。",
	"LORE_INVALID_CHOICE":"该选项与当前回执不符，未改动任何数值。",
	"LORE_CASE_CLOSED":"这张补正案已处理。",
	"LORE_CASE_SETTLED":"已缴补正费，登记窗口恢复。",
	"LORE_PLAN_ACTIVE":"复核已申请，不必重复预约。",
	"LORE_REVIEW_ACCEPTED":"新的成交凭据已核对，登记窗口恢复。",
	"LORE_REVIEW_NEEDS_RECEIPT":"先完成一张与已鉴定货物有关的有效成交回执。",
	"LORE_REVIEW_BOOKED":"复核已安排，请在限期内补交合规回执。",
	"LORE_RETURN_CLOSED":"这张来信已归档或已过期。",
	"LORE_COMPLAINT_RECORDED":"来件已归档，不会凭空生成退货库存。",
	"LORE_ALREADY_FILED":"本季已有经营回顾。",
	"LORE_ENDING_LOCKED":"暂未满足经营回顾的条件。"
}
const ENDING_LABELS := {
	"shutter":"卷帘落地",
	"custody":"白纸封条（登记状态回顾）",
	"archive":"不外借的声音",
	"supper":"长桌",
	"workshop":"旧梯新缆",
	"freight":"夜行快线",
	"independent":"有间自己的店"
}

static func init() -> Dictionary:
	var arcs := {}
	var standing := {}
	for id in ARC_ORDER:
		arcs[id]={"stage":"dormant","mode":"","due":0,"source":"","result":""}
	for id in FACTION_ORDER: standing[id]=0
	return {"schema":SCHEMA,"day":1,"arcs":arcs,"standing":standing,"permits":{},
		"trade_seen":{},"scan_seen":{},"outcome":"","tape_origin":"","receipts":0,
		"reviewed_sales":0,"risk":0,"pending":{},"case":{},"returns":{},"case_seq":0,
		"return_seq":0,"corrected":0,"supplied":0,"custodial":0,"hold":false}

static func _num(v:Variant, lo:int, hi:int) -> bool:
	return (typeof(v)==TYPE_INT or (typeof(v)==TYPE_FLOAT and is_finite(v) and v==floor(v))) and v>=lo and v<=hi

static func _id(v:Variant,limit:int=128)->bool:
	return typeof(v)==TYPE_STRING and not v.is_empty() and v.length()<=limit

static func validate(section:Variant) -> bool:
	if not section is Dictionary or section.get("schema")!=SCHEMA:
		return false
	for key in ["day","receipts","reviewed_sales","risk","case_seq","return_seq","corrected","supplied","custodial"]:
		if not _num(section.get(key), 1 if key=="day" else 0, MAX_FAMILY if key=="risk" else 9999999): return false
	if not section.get("hold") is bool or not section.get("tape_origin") is String or not section.get("outcome") is String:
		return false
	if section.tape_origin.length()>128 or not section.outcome in ["","shutter","custody","archive","supper","workshop","freight","independent"]:
		return false
	for key in ["arcs","standing","permits","trade_seen","scan_seen","pending","case","returns"]:
		if not section.get(key) is Dictionary: return false
	if section.arcs.size()!=ARC_ORDER.size() or section.standing.size()!=FACTION_ORDER.size():
		return false
	for id in ARC_ORDER:
		var a:Variant=section.arcs.get(id)
		if not a is Dictionary or not a.get("stage","") in STAGES[id] or not a.get("mode","?") in MODE[id]:
			return false
		if not _num(a.get("due"),0,9999999) or not a.get("source") is String or a.source.length()>128:
			return false
		if not a.get("result") is String or a.result.length()>190: return false
	for id in FACTION_ORDER:
		if not _num(section.standing.get(id),-MAX_FAMILY,MAX_FAMILY): return false
	for permit in section.permits:
		if _permit_faction(str(permit)).is_empty() or not _num(section.permits[permit],1,int(section.day)):
			return false
	if section.trade_seen.size()>SNAP_LIMIT or section.scan_seen.size()>SNAP_LIMIT or section.pending.size()>64 or section.returns.size()>64:
		return false
	for key in section.trade_seen:
		if not _id(key,300) or not _num(section.trade_seen[key],1,int(section.day)): return false
	for key in section.scan_seen:
		var row:Variant=section.scan_seen[key]
		if not _id(key) or not row is Dictionary or not _id(row.get("def")) or not row.get("fake") is bool:
			return false
	for key in section.pending:
		if not _id(key) or not _id(section.pending[key]): return false
	for key in section.returns:
		var row:Variant=section.returns[key]
		if not _id(key) or not row is Dictionary or not _id(row.get("uid")) or not _id(row.get("def")) or not _id(row.get("npc")):
			return false
		if not _num(row.get("due"),1,9999999) or not _num(row.get("close"),int(row.due),9999999) or not _num(row.get("credit"),1,12):
			return false
	if not section.case.is_empty():
		var c:Dictionary=section.case
		if not _id(c.get("id")) or not _id(c.get("def")) or not _num(c.get("due"),1,9999999) or not _num(c.get("fee"),1,48):
			return false
		if not c.get("mode","?") in ["open","plan","hold"] or not _num(c.get("baseline"),0,9999999):
			return false
		if section.hold!=(c.mode=="hold"): return false
	elif section.hold:
		return false
	return true

static func _permit_faction(id:String) -> String:
	for f in FACTION_ORDER:
		if FACTIONS[f][1]==id: return f
	return ""

static func has_permit(s:Dictionary,id:String) -> bool:
	return not s.get("hold",false) and s.get("permits",{}).has(id)

static func _stand(s:Dictionary,f:String,n:int) -> void:
	if s.standing.has(f): s.standing[f]=clampi(int(s.standing[f])+n,-MAX_FAMILY,MAX_FAMILY)

static func _trim(d:Dictionary) -> void:
	if d.size()>=SNAP_LIMIT:
		var key:Variant=d.keys()[0]
		d.erase(key)

static func preflight(s:Dictionary, fact:Dictionary)->Dictionary:
	var legal:int=int(fact.get("legal",0))
	if bool(fact.get("scanned",false)) and bool(fact.get("known_fake",false)):
		return {"warning":"已鉴定为仿件。作为当前订单要求的原件出售，可能收到补正通知。","code":"MISMATCH_KNOWN"}
	if legal>0 and not bool(fact.get("scanned",false)) and str(fact.get("provenance",""))!="tide_archive":
		return {"warning":"这件登记品还没有鉴定回执；可先鉴定，未核对便成交可能收到补正通知。","code":"DOCUMENTATION_NEEDED"}
	if bool(s.get("hold",false)) and bool(fact.get("permit_service",false)):
		return {"warning":"登记窗口暂停，普通柜台交易仍可进行。","code":"PERMIT_HOLD"}
	return {"warning":"","code":"OK"}

static func observe(s:Dictionary,event:String,fact:Dictionary) -> void:
	if s.is_empty() or not event in ["buy","sale","scan"]: return
	var day:Variant=fact.get("day",s.day)
	if not _num(day,int(s.day),int(s.day)): return
	if not _id(fact.get("uid")) or not _id(fact.get("def")): return
	var uid:String=fact.uid
	var product:String=fact.def
	var known_fake:bool=fact.get("fake",false)==true
	if event=="scan":
		if s.scan_seen.has(uid): return
		_trim(s.scan_seen)
		s.scan_seen[uid]={"def":product,"fake":known_fake}
		return
	if not _id(fact.get("npc")): return
	var npc:String=fact.npc
	var duplicate_key:String="%s|%s" % [event,uid]
	if s.trade_seen.has(duplicate_key): return
	_trim(s.trade_seen)
	s.trade_seen[duplicate_key]=day
	s.receipts+=1
	var faction:String=NPC_FACTION.get(npc,"")
	var a:Dictionary=s.arcs.tape
	if event=="buy":
		if a.stage=="dormant" and npc=="lu_ning" and product=="memory_tape": s.tape_origin=uid
		return
	var scanned:bool=bool(fact.get("scanned",s.scan_seen.has(uid)))
	var legal:int=int(fact.get("legal",0))
	var named_origin:bool=str(fact.get("provenance",""))=="tide_archive" and uid==s.tape_origin
	if known_fake:
		_stand(s,faction,-1)
		_queue_return(s,uid,product,npc,int(fact.get("credits",0)))
		if scanned or legal>0: _flag(s,uid,product,3)
		return
	if legal>0 and not scanned and not named_origin:
		_flag(s,uid,product,2)
	else:
		_stand(s,faction,1)
		if scanned or named_origin: s.reviewed_sales+=1
	if a.stage=="dormant" and npc=="wen_zhou" and uid==s.tape_origin and product=="memory_tape":
		a.stage="ready"
		a.due=s.day+1
		a.source=uid
	a=s.arcs.supper
	if product in SUPPER and faction=="hearth":
		if a.stage=="dormant":
			a.stage="ready"
			a.due=s.day+1
			a.source=uid
		elif a.stage=="promised" and uid!=a.source and s.day<=a.due:
			a.stage="delivered"
			a.due=s.day+1
			a.source=uid
			s.supplied+=1
	a=s.arcs.warranty
	if a.stage=="dormant" and product in REPAIR and scanned and legal<=0:
		a.stage="ready"
		a.due=s.day+1
		a.source=uid
	a=s.arcs.freight
	if a.stage=="dormant" and product in FREIGHT and (scanned or faction=="ferry"):
		a.stage="ready"
		a.due=s.day+1
		a.source=uid

static func _flag(s:Dictionary,uid:String,product:String,points:int)->void:
	if s.pending.size()<64: s.pending[uid]=product
	s.risk=mini(MAX_FAMILY,int(s.risk)+points)

static func _queue_return(s:Dictionary,uid:String,product:String,npc:String,price:int)->void:
	if s.returns.size()>=64: return
	s.return_seq+=1
	var id:String="return_%06d" % int(s.return_seq)
	s.returns[id]={"uid":uid,"def":product,"npc":npc,"due":s.day+1,"close":s.day+3,"credit":clampi(price/8,1,12)}

static func night(s:Dictionary) -> void:
	if s.is_empty(): return
	s.day+=1
	for rid in s.returns.keys():
		if s.day>s.returns[rid].close:
			s.returns.erase(rid)
	if s.arcs.supper.stage=="promised" and s.day>s.arcs.supper.due:
		s.arcs.supper.stage="missed"
		_stand(s,"hearth",-1)
	if s.case.is_empty() and s.risk>=4 and not s.pending.is_empty():
		s.case_seq+=1
		s.case={"id":"review_%06d"%int(s.case_seq),"def":str(s.pending.values()[0]),"due":s.day+2,
			"fee":clampi(8+int(s.risk)*4,12,48),"mode":"open","baseline":s.reviewed_sales}
	elif not s.case.is_empty() and s.day>s.case.due:
		if s.case.mode=="plan" and s.reviewed_sales>s.case.baseline:
			_clear_case(s)
		else:
			s.case.mode="hold"
			s.hold=true
	elif s.case.is_empty() and s.pending.is_empty():
		s.risk=maxi(0,int(s.risk)-1)

static func _clear_case(s:Dictionary)->void:
	s.case={}
	s.pending={}
	s.risk=0
	s.hold=false
	s.corrected+=1
	_stand(s,"seal",1)

static func _response(ok:bool,code:String,cost:int=0,reward:int=0)->Dictionary:
	var message:String=MESSAGES.get(code,"")
	if message.is_empty() and code.begins_with("LORE_ENDING_"):
		message="本季经营回顾：%s" % str(ENDING_LABELS.get(code.trim_prefix("LORE_ENDING_").to_lower(),"已登记"))
	return {"ok":ok,"code":code,"cost":cost,"reward":reward,"message":message}

static func action(s:Dictionary,verb:String,args:Dictionary)->Dictionary:
	if not verb in LORE_ACTIONS: return _response(false,"LORE_UNKNOWN")
	if not _num(args.get("day"),int(s.day),int(s.day)): return _response(false,"LORE_WRONG_DAY")
	if not _num(args.get("wallet"),0,99999999): return _response(false,"LORE_MISSING_WALLET")
	var wallet:int=int(args.wallet)
	var id:String=str(args.get("id",""))
	var choice:String=str(args.get("choice",""))
	match verb:
		"lore_arc": return _arc(s,id,choice,wallet)
		"lore_permit":
			var f:String=_permit_faction(id)
			if f.is_empty(): return _response(false,"LORE_UNKNOWN_PERMIT")
			if s.permits.has(id): return _response(false,"LORE_ALREADY_REGISTERED")
			if s.hold: return _response(false,"LORE_HOLD")
			if s.day<2 or s.standing[f]<FACTIONS[f][3]: return _response(false,"LORE_STANDING_REQUIRED")
			var price:int=FACTIONS[f][4]
			if wallet<price: return _response(false,"LORE_NO_CREDIT")
			s.permits[id]=s.day
			return _response(true,"LORE_PERMIT_ISSUED",price)
		"lore_case": return _case(s,id,choice,wallet)
		"lore_return": return _return(s,id,choice,wallet)
		"lore_ending": return _ending(s,args)
	return _response(false,"LORE_UNKNOWN")

static func _arc(s:Dictionary,id:String,choice:String,wallet:int)->Dictionary:
	if not s.arcs.has(id): return _response(false,"LORE_UNKNOWN_ARC")
	var a:Dictionary=s.arcs[id]
	if a.stage=="dormant" or a.stage=="done": return _response(false,"LORE_INACTIVE")
	if s.day<a.due and not a.stage in ["promised"]: return _response(false,"LORE_PENDING")
	match id:
		"tape":
			if a.stage=="ready" and choice in ["anonymous","private"]:
				a.mode=choice
				a.stage="waiting"
				a.due=s.day+1
				return _response(true,"LORE_CONSENT_RECORDED")
			if a.stage=="waiting" and choice=="file":
				a.stage="done"
				if a.mode=="anonymous":
					a.result="零站进入路线公告；私人录音从未播出。"
					_stand(s,"drift",2)
				else:
					a.result="温舟收到馆内封存回执；馆员替换了错误的靠泊日期。"
					_stand(s,"echo",2)
				s.custodial+=1
				return _response(true,"LORE_ARCHIVE_FILED")
		"supper":
			if a.stage=="ready" and choice in ["reserve","walkin"]:
				a.mode=choice
				if choice=="reserve":
					a.stage="promised"
					a.due=s.day+2
					return _response(true,"LORE_SUPPER_PROMISED")
				a.stage="done"
				a.result="本周不许下固定份数，客流照常。"
				return _response(true,"LORE_ORDERS_OPEN")
			if a.stage=="delivered" and choice=="file":
				a.stage="done"
				a.result="米粟记住了你按期留票；夜灶会再来取货。"
				_stand(s,"hearth",2)
				return _response(true,"LORE_SUPPER_FILED",0,6)
			if a.stage=="missed" and choice=="reopen":
				a.stage="done"
				a.result="米粟把这份划掉了，下班前有货仍可成交。"
				return _response(true,"LORE_SUPPER_RELEASED")
		"warranty":
			if a.stage=="ready" and choice in ["deposit","observe"]:
				var fee:int=8 if choice=="deposit" else 0
				if wallet<fee: return _response(false,"LORE_NO_CREDIT")
				a.stage="working"
				a.mode=choice
				a.due=s.day+2 if fee>0 else s.day+1
				return _response(true,"LORE_WORK_ORDER",fee)
			if a.stage=="working" and choice=="file":
				a.stage="done"
				if a.mode=="deposit":
					a.result="联社记下了部件编号和返修凭证，质保登记生效。"
					_stand(s,"loom",3)
				else:
					a.result="工单只记当时的检验结果，不另承担质保。"
					_stand(s,"loom",1)
				return _response(true,"LORE_WARRANTY_FILED")
		"freight":
			if a.stage=="ready" and choice in ["local","express"]:
				if choice=="express" and not has_permit(s,"manifest"):
					return _response(false,"LORE_NEEDS_MANIFEST")
				var fee:int=6 if choice=="express" else 0
				if wallet<fee: return _response(false,"LORE_NO_CREDIT")
				a.stage="scheduled"
				a.mode=choice
				a.due=s.day+1
				return _response(true,"LORE_WINDOW_BOOKED",fee)
			if a.stage=="scheduled" and choice=="file":
				a.stage="done"
				if a.mode=="express":
					a.result="外环货船用了末班窗口；共灶会下次少留一个位置。"
					_stand(s,"ferry",2)
					_stand(s,"hearth",-1)
				else:
					a.result="补给车先过闸；渡光航运保留普通合同，不保优先次序。"
					_stand(s,"hearth",2)
				return _response(true,"LORE_FREIGHT_FILED")
	return _response(false,"LORE_INVALID_CHOICE")

static func _case(s:Dictionary,id:String,choice:String,wallet:int)->Dictionary:
	var c:Dictionary=s.case
	if c.is_empty() or id!=c.id: return _response(false,"LORE_CASE_CLOSED")
	if choice=="pay":
		var fee:int=c.fee
		if wallet<fee: return _response(false,"LORE_NO_CREDIT")
		_clear_case(s)
		return _response(true,"LORE_CASE_SETTLED",fee)
	if choice=="review":
		# The business must show a new correctly documented sale; no instant reset.
		if c.mode=="plan": return _response(false,"LORE_PLAN_ACTIVE")
		if c.mode=="hold" and s.reviewed_sales>c.baseline:
			_clear_case(s)
			return _response(true,"LORE_REVIEW_ACCEPTED")
		if c.mode=="hold": return _response(false,"LORE_REVIEW_NEEDS_RECEIPT")
		c.mode="plan"
		c.baseline=s.reviewed_sales
		c.due=s.day+1
		return _response(true,"LORE_REVIEW_BOOKED")
	return _response(false,"LORE_INVALID_CHOICE")

static func _return(s:Dictionary,id:String,choice:String,wallet:int)->Dictionary:
	if not s.returns.has(id): return _response(false,"LORE_RETURN_CLOSED")
	var r:Dictionary=s.returns[id]
	if s.day<r.due or s.day>r.close: return _response(false,"LORE_PENDING")
	if not choice in ["log","goodwill"]: return _response(false,"LORE_INVALID_CHOICE")
	var fee:int=r.credit if choice=="goodwill" else 0
	if wallet<fee: return _response(false,"LORE_NO_CREDIT")
	# Metadata complaint and compensation only: no phantom refund/physical return.
	if fee>0: _stand(s,NPC_FACTION.get(r.npc,""),1)
	s.returns.erase(id)
	return _response(true,"LORE_COMPLAINT_RECORDED",fee)

static func outcome(s:Dictionary,context:Dictionary) -> String:
	if context.get("phase","")=="lost": return "shutter"
	if not s.outcome.is_empty(): return s.outcome
	if not bool(context.get("owned",false)) or int(context.get("days_owned",0))<14:
		return ""
	if s.hold and s.case_seq>=2 and s.risk>=10: return "custody"
	if s.arcs.tape.stage=="done" and s.arcs.tape.mode=="private" and s.reviewed_sales>=12: return "archive"
	if s.arcs.supper.stage=="done" and s.supplied>0 and s.standing.hearth>=8: return "supper"
	if s.arcs.warranty.stage=="done" and s.arcs.warranty.mode=="deposit" and s.standing.loom>=8: return "workshop"
	if s.arcs.freight.stage=="done" and s.arcs.freight.mode=="express" and s.standing.ferry>=8: return "freight"
	if s.receipts>=12: return "independent"
	return ""

static func _ending(s:Dictionary,args:Dictionary)->Dictionary:
	if not s.outcome.is_empty(): return _response(false,"LORE_ALREADY_FILED")
	var id:=outcome(s,args)
	if id.is_empty(): return _response(false,"LORE_ENDING_LOCKED")
	s.outcome=id
	return _response(true,"LORE_ENDING_"+id.to_upper())

static func _btn(verb:String,id:String,choice:String,label:String)->Dictionary:
	return {"action":verb,"label":label,"args":{"id":id,"choice":choice}}

static func view(s:Dictionary) -> Dictionary:
	if s.is_empty(): return {}
	var buttons:Array=[]
	var lines:Array=[ "第 %d 天 · 柜台来信与登记" % int(s.day) ]
	var arc_view:Array=[]
	for id in ARC_ORDER:
		var a:Dictionary=s.arcs[id]
		var line:String=_arc_view(s,id,a,buttons)
		if not line.is_empty():
			lines.append(line)
			arc_view.append({"id":id,"title":ARC_TITLE[id],"stage":a.stage,"text":line,"day":a.due})
	var permits:Array=[]
	for f in FACTION_ORDER:
		var def:Array=FACTIONS[f]
		var code:String=def[1]
		var acquired:bool=s.permits.has(code)
		var can_apply:bool=not acquired and not s.hold and s.day>=2 and s.standing[f]>=def[3]
		permits.append({"id":code,"faction":def[0],"label":def[2],"current":int(s.standing[f]),"required":def[3],
			"cost":def[4],"acquired":acquired,"usable":acquired and not s.hold,"eligible":can_apply})
		if can_apply: buttons.append(_btn("lore_permit",code,"","申办%s · %d" % [def[2],def[4]]))
	if not s.case.is_empty():
		var c:Dictionary=s.case
		lines.append("补正案 %s · %s · %d 点；第 %d 天前可提交。%s" % [
			c.id,"复核中" if c.mode=="plan" else ("窗口暂停" if c.mode=="hold" else "待补正"),
			c.fee,c.due,"普通交易照常。" if s.hold else ""])
		buttons.append(_btn("lore_case",c.id,"pay","缴纳补正费 %d" % int(c.fee)))
		if c.mode=="open": buttons.append(_btn("lore_case",c.id,"review","申请复核，补交合规成交回执"))
		elif c.mode=="plan": lines.append("复核需要一张新的合规成交回执。")
		elif s.reviewed_sales>c.baseline: buttons.append(_btn("lore_case",c.id,"review","提交新回执恢复登记"))
	elif s.risk>0:
		lines.append("本期有 %d 点待核对记录；登记品请先鉴定。" % int(s.risk))
	for rid in s.returns:
		var r:Dictionary=s.returns[rid]
		if s.day<r.due or s.day>r.close: continue
		lines.append("日常来信 %s：顾客说货与预期不同。第 %d 天截止。" % [rid,r.close])
		buttons.append(_btn("lore_return",str(rid),"log","记录售后"))
		buttons.append(_btn("lore_return",str(rid),"goodwill","致歉补偿 %d" % int(r.credit)))
	lines.append("行业许可 · 今日资格")
	for row in permits:
		var status:String=("有效" if row.usable else "暂停") if row.acquired else ("可办・%d 点" % int(row.cost) if row.eligible else "未获资格")
		lines.append("%s / %s · %d/%d · %s" % [row.faction,row.label,row.current,row.required,status])
	if not s.outcome.is_empty(): lines.append("本季经营回顾："+str(ENDING_LABELS.get(s.outcome,"已登记")))
	return {"day":int(s.day),"risk":int(s.risk),"hold":s.hold,"lines":lines,"summary":lines[0],
		"arcs":arc_view,"permits":permits,"case_id":s.case.get("id",""),"buttons":buttons,"outcome":s.outcome}

static func _arc_view(s:Dictionary,id:String,a:Dictionary,buttons:Array)->String:
	if a.stage=="dormant": return ""
	var title:String=ARC_TITLE[id]
	if a.stage=="done": return "%s · %s" % [title,a.result]
	if a.stage=="promised":
		return "%s · 第 %d 天前，向共灶会客人完成另一份夜食交易。" % [title,a.due]
	if s.day<a.due: return "%s · 第 %d 天有来信。" % [title,a.due]
	if a.stage=="missed":
		buttons.append(_btn("lore_arc",id,"reopen","取消过期的预留"))
		return title+" · 到期未交，可以照常交易。"
	if a.stage=="ready":
		match id:
			"tape":
				buttons.append(_btn("lore_arc",id,"anonymous","只公开零站站名"))
				buttons.append(_btn("lore_arc",id,"private","把原声留在档案馆"))
				return title+" · 陆宁同意写站名，不同意公开声音。"
			"supper":
				buttons.append(_btn("lore_arc",id,"reserve","答应留一份末班夜食"))
				buttons.append(_btn("lore_arc",id,"walkin","不承诺固定份数"))
				return title+" · 夜灶想再添一份。"
			"warranty":
				buttons.append(_btn("lore_arc",id,"deposit","登记质保 · 8 点"))
				buttons.append(_btn("lore_arc",id,"observe","保存检验结果，不承保"))
				return title+" · 联社寄来售后工单。"
			"freight":
				buttons.append(_btn("lore_arc",id,"local","把窗口让给夜班补给"))
				if has_permit(s,"manifest"): buttons.append(_btn("lore_arc",id,"express","接快线，登记费 6 点"))
				return title+" · 两张单据，只有一个窗口。"+("" if has_permit(s,"manifest") else "快线需跨区货单。")
	buttons.append(_btn("lore_arc",id,"file","将回信归档："+title))
	if id=="supper": return title+" · 夜食按期交付，归档最多结算一次。"
	return title+" · 到了一张回执，请核对归档。"
