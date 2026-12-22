extends RefCounted
## Fictional shop installment contract. Credits never leave the save file.
const DOWN:=520
const PRINCIPAL:=1100
const SCHEDULE:=200
const FEE:=24
const TERM:=7
const QUALIFY_DAY:=9
const QUALIFY_TRUST:=7
const MAX_MISSES:=2

static func init(day:int=1)->Dictionary:
	return {"day":day,"loan":{},"history":[]}

static func _n(v:Variant,minimum:int,maximum:int)->bool:
	return (v is int or v is float and is_finite(v) and floor(v)==v) and v>=minimum and v<=maximum

static func validate(s:Variant)->bool:
	if not s is Dictionary or not _n(s.get("day"),1,9999999) or not s.get("loan") is Dictionary or not s.get("history") is Array or s.history.size()>32: return false
	for line in s.history:
		if not line is String: return false
	var d:Dictionary=s.loan
	if d.is_empty(): return true
	for k in ["started","due","principal","fees","payments","late"]:
		if not _n(d.get(k),0,9999999): return false
	if d.started<1 or d.started>s.day or d.due<d.started or d.principal>PRINCIPAL or d.late>MAX_MISSES: return false
	match d.get("status",""):
		"active": return d.principal>0 and d.late<MAX_MISSES
		"paid": return d.principal==0
		"defaulted": return d.principal>0 and d.late>=MAX_MISSES
	return false

static func is_active(s:Dictionary)->bool:
	return s.get("loan",{}).get("status","")=="active"

static func _result(ok:bool,code:String,msg:String,cost:int=0,grant:bool=false,ending:bool=false)->Dictionary:
	return {"ok":ok,"code":code,"message":msg,"cost":cost,"reward":0,"ownership_grant":grant,"ending":ending}

static func _add(s:Dictionary,msg:String)->void:
	s.history.push_front(msg)
	if s.history.size()>32: s.history.resize(32)

static func payment(s:Dictionary)->int:
	if not is_active(s): return 0
	return mini(int(s.loan.principal),SCHEDULE)+FEE

static func action(s:Dictionary,verb:String,a:Dictionary)->Dictionary:
	if not validate(s) or int(a.get("day",-1))!=int(s.day): return _result(false,"LOAN_STALE","合同日期已改变。")
	var wallet:=int(a.get("wallet",-1))
	match verb:
		"loan_apply":
			if bool(a.get("owned",false)) or not s.loan.is_empty(): return _result(false,"LOAN_EXISTS","店铺已经有产权或分期合同。")
			if int(a.get("arrears",0))>0: return _result(false,"LOAN_ARREARS","先付清到期租金。")
			if int(s.day)<QUALIFY_DAY or int(a.get("renown",0))<QUALIFY_TRUST: return _result(false,"LOAN_REPUTATION","分期从第 9 天起受理，需要 7 点履约声望。")
			if wallet<DOWN: return _result(false,"NO_CASH","现金未达到首付款。")
			s.loan={"status":"active","started":s.day,"due":int(s.day)+TERM,"principal":PRINCIPAL,"fees":0,"payments":0,"late":0}
			_add(s,"已付首款 %d C；分期余额 %d C。首期第 %d 天。"%[DOWN,PRINCIPAL,s.loan.due])
			return _result(true,"LOAN_ACTIVE","分期合同已签，分期期间不用再缴旧租；本金结清后才拥有产权。",DOWN)
		"loan_payoff":
			if not is_active(s): return _result(false,"LOAN_NOT_ACTIVE","没有可提前结清的合同。")
			var due:=int(s.loan.principal)+FEE*int(s.loan.late)
			if wallet<due: return _result(false,"NO_CASH","现金不足以提前结清。")
			s.loan.fees+=FEE*int(s.loan.late)
			s.loan.principal=0
			s.loan.status="paid"
			_add(s,"提前结清 %d C；本日转登记产权。"%due)
			return _result(true,"LOAN_PAID","已提前结清；今后不再付租或分期。",due,true)
	return _result(false,"LOAN_ACTION","柜台没有这项分期操作。")

static func night(s:Dictionary,for_day:int,wallet:int)->Dictionary:
	if not validate(s) or for_day!=int(s.day): return _result(false,"LOAN_STALE","分期账期不同步。")
	var out:=_result(true,"LOAN_NO_CHARGE","")
	if is_active(s) and for_day>=int(s.loan.due):
		var amount:=payment(s)+FEE*int(s.loan.late)
		if wallet>=amount:
			var paid_principal:=mini(int(s.loan.principal),SCHEDULE)
			s.loan.principal-=paid_principal
			s.loan.fees+=amount-paid_principal
			s.loan.payments+=1
			s.loan.late=0
			s.loan.due=for_day+TERM
			if s.loan.principal==0:
				s.loan.status="paid"
				out=_result(true,"LOAN_PAID","最后一期已付，合同转为产权。",amount,true)
			else:
				out=_result(true,"LOAN_INSTALLMENT","已付本期 %d C（本金 %d），余额 %d C。"%[amount,paid_principal,s.loan.principal],amount)
		else:
			s.loan.late+=1
			s.loan.due=for_day+1
			if int(s.loan.late)>=MAX_MISSES:
				s.loan.status="defaulted"
				out=_result(true,"LOAN_DEFAULTED","分期两次未缴，当前店铺经营结束。",0,false,true)
			else: out=_result(true,"LOAN_WARNING","本期未付；次夜须补缴。")
		_add(s,str(out.message))
	s.day+=1
	return out

static func view(s:Dictionary,a:Dictionary={})->Dictionary:
	var lines:Array=["分期是一份游戏内产权合同，不产生真实债务。"]
	var buttons:Array=[]
	if s.loan.is_empty() and not bool(a.get("owned",false)):
		lines.append("首付 %d C，本金 %d C，按 %d 天结一期。每期服务费 %d C。"%[DOWN,PRINCIPAL,TERM,FEE])
		buttons.append({"action":"loan_apply","label":"申请分期 · 首付 %d C"%DOWN,"args":{},"disabled":int(s.day)<QUALIFY_DAY or int(a.get("renown",0))<QUALIFY_TRUST})
	elif is_active(s):
		var charge:=payment(s)+FEE*int(s.loan.late)
		lines.append("分期本金 %d C；第 %d 天应付 %d C。未付次数：%d。"%[s.loan.principal,s.loan.due,charge,s.loan.late])
		buttons.append({"action":"loan_payoff","label":"现在结清 · %d C"%(int(s.loan.principal)+FEE*int(s.loan.late)),"args":{}})
	elif s.loan.get("status","")=="paid": lines.append("登记已结清。")
	elif s.loan.get("status","")=="defaulted": lines.append("逾期终止。")
	lines.append_array(s.history.slice(0,5))
	return {"day":s.day,"summary":"产权分期 · 信用点计划","status":s.loan.get("status","none"),"lines":lines,"buttons":buttons,
		"due":s.loan.get("due",0),"charge":payment(s) if is_active(s) else 0}
