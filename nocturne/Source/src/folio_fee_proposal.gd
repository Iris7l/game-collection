extends RefCounted
## Detached commercial-service policy proposal. Not original math or R1
## production logic. The Core alone values the item and writes the ledger.
## This helper is purely economic and may not acquire, move, seal or sell it.
const MIN_ESTIMATE:=1
const MAX_ESTIMATE:=9999
const MAX_ATTEMPTS:=3
const ACCEPT_BP:=2500
const MIN_FEE:=4
const MAX_FEE:=16
const GRADES:=["prime","worn","copy"]

static func verdict(item:Dictionary,true_value:int,attempts:int,grade:String,estimate:int)->Dictionary:
	if not item.has("uid") or not item.has("quality") or not item.has("fake") or true_value<1 or attempts<0 or attempts>=MAX_ATTEMPTS or grade not in GRADES or estimate<MIN_ESTIMATE or estimate>MAX_ESTIMATE:
		return {"code":"INVALID_APPRAISAL_INPUT","consumed":false,"fee":0,"retry":attempts<MAX_ATTEMPTS}
	var grading:="copy" if bool(item.fake) else ("prime" if int(item.quality)>=76 else "worn")
	var diff:=absi(estimate-true_value)*10000
	var accepted:=grading==grade and diff<=true_value*ACCEPT_BP
	var fee:=clampi(MIN_FEE+(ACCEPT_BP-clampi(diff/true_value,0,ACCEPT_BP))*(MAX_FEE-MIN_FEE)/ACCEPT_BP,MIN_FEE,MAX_FEE) if accepted else 0
	return {"code":"PAID_APPRAISAL" if accepted else "REFUSED_APPRAISAL","consumed":true,"attempts":attempts+1,"fee":fee,"retry":not accepted and attempts+1<MAX_ATTEMPTS,"bias":signi(estimate-true_value),"custody":"guest","sample_uid":str(item.uid)}


