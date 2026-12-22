extends RefCounted
## A read-only presentation; this script never books rent, reallocates fees, or changes the lease.
static func facts(v:Dictionary)->Dictionary:
	var bill:Dictionary=v.get("settlement",{})
	var life:Dictionary=v.get("exp",{}).get("life",{})
	var prior:Dictionary=life.get("report",{})
	var phase:String=life.get("phase","")
	var lease:bool=v.get("rent_kind","")!="分期" and int(v.rent_due)>0
	var pending:bool=lease and bool(bill.get("pending",false)) and int(bill.get("due",0))>0
	var due:int=int(bill.due) if pending else (int(v.rent_due) if lease and int(v.rent_in)==0 else 0)
	var grace:bool=lease and (v.get("arrears",0)>0 or bill.get("grace",false))
	var booked:bool=phase=="ready_dawn"
	var fee:int=life.get("service_total",0) if phase=="closed_prep" else (v.get("night_plan",{}).get("service_cost",0) if booked else 0)
	var wallet:int=int(v.cash)-fee if phase=="closed_prep" else int(v.cash)
	var previous:int=prior.get("rent",0) if prior.get("day",0)==int(v.day)-1 else 0
	return {"due":due,"grace":grace,"pending":pending,"cash":wallet,"short":maxi(0,due-wallet),"paid":previous,"fee":fee,"locked":booked,"phase":phase}

static func shortline(v:Dictionary)->String:
	var f:=facts(v)
	if not f.pending:return ""
	if f.cash<0:return "服务单超出余额 · 租金 %d C 未缴"%f.due
	var diff:="差 %d C"%f.short if f.short>0 else "款够，未缴"
	var wallet:="现有" if f.locked else "预留后"
	return "%s %d C · %s %d C · %s"%["欠租" if f.grace else "租金",f.due,wallet,f.cash,diff]

static func unpaid(v:Dictionary)->int:
	# A lease may have no grace (arrears stays zero on first missed payment).
	var bill:Dictionary=v.get("settlement",{})
	if v.get("exp",{}).get("loan",{}).get("status","")=="defaulted":return 0
	return maxi(int(v.get("arrears",0)),maxi(0,int(bill.get("due",0))-int(bill.get("charged",0))))

static func title(v:Dictionary)->String:
	if v.get("phase","")=="lost":return "已失店"
	if v.rent_due==0:return "已买断"
	var name:String="欠租" if int(v.get("arrears",0))>0 else v.get("rent_kind","租金")
	var due:="宽限中" if name=="欠租" else ("今晚" if v.rent_in==0 else "%d 日后"%v.rent_in)
	return "%s %d · %s"%[name,v.rent_due,due]

## The five-day cue is a calendar fact, not a separate visit, quest, or rent bill.
static func five_day_note(v:Dictionary,en:bool=false)->String:
	var exp:Dictionary=v.get("exp",{})
	if not bool(v.get("strict_day",false)) or exp.get("market",{}).get("owner",false):return ""
	if v.get("rent_kind","")=="分期" or int(v.get("arrears",0))>0 or int(v.get("rent_due",0))<=0:return ""
	if v.get("phase","")=="lost" or int(v.get("rent_in",-1))!=5:return ""
	var due:int=int(v.get("due_day",0))
	if due-int(v.get("day",0))!=5:return ""
	return ("Landlord: Five days left. I'll be back after close on day %d." if en else "房东留话：还有五天。第 %d 天打烊后我来。")%due

static func notice(v:Dictionary)->String:
	var f:=facts(v)
	if v.phase=="lost":
		var debt:=unpaid(v)
		if debt>0:return "未缴租金 %d C，租约已终止。剩余资金 %d C。"%[debt,v.cash]
		return "经营结束。剩余资金 %d C。"%int(v.cash)
	if v.rent_due==0:return "已买断，无需交租。"
	if v.get("rent_kind","")=="分期":return "当前为产权分期，非租金。请在分期账页核对还款日。"
	if not v.get("strict_day",false):
		return "本期已缴 %d C。"%int(v.ledger.rent) if v.ledger.rent>0 else ("已进入宽限，尚欠 %d C。"%f.due if f.grace else "请按店铺日历核对租期。")
	if f.pending:
		var instruction:String="看原租联，确认才扣款。" if f.locked else "夜班锁单后，房东来柜台。"
		var first:="第 %d 日%s %d C，未付。"%[v.day,"欠租" if f.grace else "租金",f.due]+instruction
		if f.cash<0:return first+"\n服务单已超出余额，请先撤掉部分服务。"
		var prefix:="已扣服务费 %d C，现有"%f.fee if f.locked else "预留服务费 %d C 后，余"%f.fee
		return first+"\n"+prefix+" %d C，"%f.cash+("还差 %d C。"%f.short if f.short>0 else "足够缴租。")
	if f.grace:
		return "前夜未扣租，尚欠 %d C。宽限至第 %d 日。\n现有 %d C，%s下次看原租联再决定。"%[f.due,v.due_day,v.cash,"还差 %d C。"%f.short if f.short else "已够缴租。"]
	if f.due>0:
		return "第 %d 日租金 %d C 今晚到期。关窗不扣租。\n房东会递租联，你确认才扣款。"%[v.day,f.due]
	if f.paid>0:
		return "前夜（第 %d 日）实缴租金 %d C，已计入今日期初。\n下次第 %d 日到期，应缴 %d C。"%[v.day-1,f.paid,v.due_day,v.rent_due]
	var reminder:String=five_day_note(v)
	if not reminder.is_empty():return reminder+"租金 %d C。"%int(v.rent_due)
	return "第 %d 日应缴租金 %d C；见到房东，再确认付款。"%[v.due_day,v.rent_due]

