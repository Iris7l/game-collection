extends RefCounted
## Fictional in-game credits only. No network, accounts, real prizes, or purchases.
const START_DAY:=15
const MAX_ACTIVE:=16
const MAX_RECORDS:=24
const SCRATCH_PRICE:=9
const DRAW_PRICE:=12
const NUMBERS:=12

static func init(day:int=1,seed:int=1,unlocked_early:bool=false) -> Dictionary:
	return {"day":day,"serial":0,"rng":posmod(seed+20431,2147483646)+1,"early":unlocked_early,
		"last_buy":0,"buy_count":0,"last_draw":{},"rows":[],"archive":[],"spent":0,"claimed":0}

static func _whole(x:Variant,lo:int,hi:int)->bool:
	return (x is int or x is float and is_finite(x) and floor(x)==x) and x>=lo and x<=hi

static func validate(s:Variant)->bool:
	if not s is Dictionary: return false
	for k in ["day","serial","rng","last_buy","buy_count","spent","claimed"]:
		if not _whole(s.get(k),0,2147483646): return false
	if s.day<1 or s.rng<1 or s.last_buy>s.day or s.buy_count>2 or not s.get("early") is bool: return false
	if not s.get("rows") is Array or not s.get("archive") is Array or not s.get("last_draw") is Dictionary: return false
	if s.rows.size()>MAX_ACTIVE or s.archive.size()>MAX_RECORDS: return false
	var seen:Dictionary={}
	for r in s.rows+s.archive:
		if not r is Dictionary or not r.get("id") is String or not r.id.begins_with("T-"): return false
		if not r.id.substr(2).is_valid_int() or int(r.id.substr(2))<1 or int(r.id.substr(2))>s.serial or seen.has(r.id): return false
		seen[r.id]=true
		if not r.get("kind") in ["instant","weekly"] or not r.get("state") in ["sealed","waiting","won","blank","redeemed","expired"]: return false
		if not _whole(r.get("bought"),1,int(s.day)) or not _whole(r.get("draw"),1,9999999): return false
		if not _whole(r.get("value"),0,108) or not _whole(r.get("number"),0,NUMBERS-1): return false
		if r.kind=="weekly" and (r.state=="sealed" or r.draw<=r.bought): return false
		if r.kind=="instant" and (r.state=="waiting" or r.draw!=r.bought): return false
	var d:Dictionary=s.last_draw
	return d.is_empty() or (_whole(d.get("day"),1,int(s.day)) and _whole(d.get("number"),0,NUMBERS-1))

static func _random(s:Dictionary,maxv:int)->int:
	s.rng=posmod(int(s.rng)*48271,2147483647)
	return posmod(int(s.rng),maxv)

static func _r(ok:bool,code:String,msg:String,cost:int=0,reward:int=0)->Dictionary:
	return {"ok":ok,"code":code,"message":msg,"cost":cost,"reward":reward}

static func _draw_day(day:int)->int:
	return day+(7-posmod(day-1,7))

static func _ticket(s:Dictionary,id:String)->Dictionary:
	for r in s.rows:
		if r.id==id: return r
	return {}

static func _archive(s:Dictionary,r:Dictionary)->void:
	s.rows.erase(r)
	s.archive.push_front(r)
	if s.archive.size()>MAX_RECORDS: s.archive.resize(MAX_RECORDS)

static func action(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if not validate(s) or not _whole(a.get("day"),int(s.day),int(s.day)): return _r(false,"TICKET_BAD_DATE","票务日期与店铺不同步。")
	var id:=str(a.get("id",""))
	if verb in ["ticket_buy_weekly","ticket_buy_instant"]:
		if not s.early and int(s.day)<START_DAY: return _r(false,"TICKET_LOCK","票档第 15 天开张。")
		if int(s.last_buy)==int(s.day) and int(s.buy_count)>=2: return _r(false,"TICKET_QUOTA","这班只受理两张。")
		if s.rows.size()>=MAX_ACTIVE: return _r(false,"TICKET_FULL","先处理手上票券。")
		var weekly:=verb=="ticket_buy_weekly"
		var cost:=DRAW_PRICE if weekly else SCRATCH_PRICE
		if int(a.get("wallet",-1))<cost: return _r(false,"NO_CASH","信用点不足。")
		if int(s.last_buy)!=int(s.day): s.buy_count=0
		s.last_buy=s.day
		s.buy_count+=1
		s.spent+=cost
		s.serial+=1
		var num:=_random(s,NUMBERS)
		var instant_value:=0
		if not weekly:
			var poll:=_random(s,20)
			instant_value=35 if poll==0 else (12 if poll<=4 else (5 if poll<=11 else 0))
		s.rows.append({"id":"T-%06d"%s.serial,"kind":"weekly" if weekly else "instant","number":num,
			"bought":s.day,"draw":_draw_day(int(s.day)) if weekly else s.day,
			"value":instant_value,"state":"waiting" if weekly else "sealed"})
		return _r(true,"TICKET_BOUGHT","虚构票券已入票夹；补给费用计入当日账。",cost)
	var r:=_ticket(s,id)
	if r.is_empty(): return _r(false,"TICKET_MISSING","这张票不在票夹。")
	match verb:
		"ticket_reveal":
			if r.kind!="instant" or r.state!="sealed": return _r(false,"TICKET_ALREADY_READ","这张票不能重复揭示。")
			r.state="won" if r.value>0 else "blank"
			var msg:="即开票结果：%d C。另行兑换。"%r.value if r.value>0 else "这张即开票没有奖励。"
			if r.state=="blank": _archive(s,r)
			return _r(true,"TICKET_REVEALED",msg)
		"ticket_claim":
			if r.state!="won": return _r(false,"TICKET_NOT_READY","没有可兑换的奖励。")
			if int(s.day)>int(r.draw)+7: return _r(false,"TICKET_EXPIRED","这张票已过兑换期。")
			var reward:=int(r.value)
			s.claimed+=reward
			r.state="redeemed"
			_archive(s,r)
			return _r(true,"TICKET_CLAIMED","领取 %d 游戏信用点，已登记。"%reward,0,reward)
	return _r(false,"TICKET_UNKNOWN","票档没有这项服务。")

static func night(s:Dictionary,closed_day:int=-1)->void:
	if s.is_empty() or closed_day>=0 and closed_day!=int(s.day): return
	s.day+=1
	if posmod(int(s.day)-1,7)==0:
		var draw:=_random(s,NUMBERS)
		s.last_draw={"day":s.day,"number":draw}
		for row in s.rows.duplicate():
			if row.kind!="weekly" or row.state!="waiting" or row.draw!=s.day: continue
			row.value=108 if row.number==draw else 0
			row.state="won" if row.value>0 else "blank"
			if row.state=="blank": _archive(s,row)
	for row in s.rows.duplicate():
		if row.state=="won" and int(s.day)>int(row.draw)+7:
			row.state="expired"
			_archive(s,row)

static func view(s:Dictionary)->Dictionary:
	var lines:Array=["票务仅使用游戏内信用点。定期票 12 C，1/12 中 108 C；即开票 9 C，奖池 0/5/12/35 C，长期期望低于购买价。"]
	var buttons:Array=[]
	if s.early or int(s.day)>=START_DAY:
		if s.last_buy!=s.day or s.buy_count<2:
			buttons.append({"action":"ticket_buy_weekly","label":"定期票 · 12 C","args":{}})
			buttons.append({"action":"ticket_buy_instant","label":"即开票 · 9 C","args":{}})
	else: lines.append("票档第 15 天开张。部分开局可提前访问。")
	if not s.last_draw.is_empty():
		lines.append("第 %d 天的开奖号：%02d"%[s.last_draw.day,int(s.last_draw.number)+1])
	for row in s.rows:
		var label:=str(row.id)
		match str(row.state):
			"sealed":
				lines.append(label+"　未揭即开票")
				buttons.append({"action":"ticket_reveal","label":"揭示 "+label,"args":{"id":row.id}})
			"waiting": lines.append("%s　号码%02d　待第 %d 天开奖"%[label,int(row.number)+1,row.draw])
			"won":
				lines.append("%s　可兑 %d C"%[label,row.value])
				buttons.append({"action":"ticket_claim","label":"兑付 "+label,"args":{"id":row.id}})
	for row in s.archive.slice(0,8):
		lines.append("%s　%s"%[row.id,{"blank":"未中","expired":"逾期","redeemed":"已兑换"}.get(row.state,row.state)])
	return {"day":s.day,"summary":"票夹与开奖公告 · 已支付 %d C · 已领 %d C"%[s.spent,s.claimed],"lines":lines,"buttons":buttons}

