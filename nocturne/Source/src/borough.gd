extends RefCounted
const GROUPS=["上城区","中城区","下城区","治安部","夜市","码头工会"]
const WORDS=["那块表是我收来的，背面还有当票号。你去查查，别急着叫人。","我替弟弟签了那张货单。他还在医院，我得先去接他。","我承认是我撬的锁。里面是给下港送的药，等批文下来就晚了。","他们在找那班船上的人。我看见是谁动了手脚，给我一晚，我去拿航行记录。"]
const ORIGIN={"lu_ning": "中城区", "wen_zhou": "上城区", "cistern_keeper": "中城区", "rigging_runner": "中城区", "greenhouse_runner": "下城区", "archive_listener": "上城区", "pier_porter": "码头工会", "mess_runner": "下城区", "registry_auditor": "治安部", "radio_refitter": "夜市", "mi_su": "下城区", "nc001": "下城区", "nc002": "中城区", "nc004": "下城区", "nc015": "下城区", "nc051": "下城区", "nc104": "上城区", "nc123": "上城区", "nc146": "夜市", "lin_du": "中城区", "gu_xian": "中城区", "xia_zhi": "下城区", "he_xun": "上城区", "zhao_an": "码头工会", "bo_tang": "下城区", "lu_qi": "治安部", "you_sheng": "夜市", "pier_001": "中城区", "pier_002": "中城区", "pier_003": "中城区", "pier_004": "中城区", "pier_005": "中城区", "pier_006": "中城区", "pier_007": "中城区", "pier_008": "中城区", "pier_009": "中城区", "pier_010": "中城区", "pier_011": "中城区", "pier_012": "中城区", "pier_013": "中城区", "pier_014": "中城区", "pier_015": "中城区", "pier_016": "中城区", "pier_017": "中城区", "pier_018": "中城区", "pier_019": "中城区", "pier_020": "中城区", "pier_021": "中城区", "pier_022": "中城区", "pier_023": "中城区", "pier_024": "中城区", "pier_025": "中城区", "pier_026": "中城区", "pier_027": "中城区", "pier_028": "中城区", "pier_029": "中城区", "pier_030": "中城区", "pier_031": "中城区", "pier_032": "中城区", "pier_033": "下城区", "pier_034": "下城区", "pier_035": "下城区", "pier_036": "下城区", "pier_037": "下城区", "pier_038": "下城区", "pier_039": "下城区", "pier_040": "下城区", "pier_041": "下城区", "pier_042": "下城区", "pier_043": "下城区", "pier_044": "下城区", "pier_045": "下城区", "pier_046": "下城区", "pier_047": "下城区", "pier_048": "上城区", "pier_049": "上城区", "pier_050": "上城区", "pier_051": "上城区", "pier_052": "上城区", "pier_053": "上城区", "pier_054": "上城区", "pier_055": "上城区", "pier_056": "上城区", "pier_057": "上城区", "pier_058": "上城区", "pier_059": "上城区", "pier_060": "上城区", "pier_061": "上城区", "pier_062": "上城区", "pier_063": "码头工会", "pier_064": "码头工会", "pier_065": "码头工会", "pier_066": "码头工会", "pier_067": "码头工会", "pier_068": "码头工会", "pier_069": "码头工会", "pier_070": "码头工会", "pier_071": "码头工会", "pier_072": "码头工会", "pier_073": "码头工会", "pier_074": "码头工会", "pier_075": "码头工会", "pier_076": "码头工会", "pier_077": "码头工会", "pier_078": "下城区", "pier_079": "下城区", "pier_080": "下城区", "pier_081": "下城区", "pier_082": "下城区", "pier_083": "下城区", "pier_084": "下城区", "pier_085": "下城区", "pier_086": "下城区", "pier_087": "下城区", "pier_088": "下城区", "pier_089": "下城区", "pier_090": "下城区", "pier_091": "下城区", "pier_092": "下城区", "pier_093": "下城区", "pier_094": "治安部", "pier_095": "治安部", "pier_096": "治安部", "pier_097": "治安部", "pier_098": "治安部", "pier_099": "治安部", "pier_100": "治安部", "pier_101": "治安部", "pier_102": "治安部", "pier_103": "治安部", "pier_104": "治安部", "pier_105": "治安部", "pier_106": "治安部", "pier_107": "治安部", "pier_108": "治安部", "pier_109": "夜市", "pier_110": "夜市", "pier_111": "夜市", "pier_112": "夜市", "pier_113": "夜市", "pier_114": "夜市", "pier_115": "夜市", "pier_116": "夜市", "pier_117": "夜市", "pier_118": "夜市", "pier_119": "夜市", "pier_120": "夜市", "pier_121": "夜市", "pier_122": "夜市", "pier_123": "夜市"}
static func group(id:String)->String:
	return ORIGIN.get(id,"中城区")
static func ensure(s):
	if not s.has("street"):s.street={"scores":{},"claimed":{},"gone":{},"poster":"","day":0,"visit":"","news":"","due":0,"receipt":""}
	return s.street
static func score(s,g)->int:return s.get("street",{}).get("scores",{}).get(g,0)
static func change(s,g,n):
	ensure(s).scores[g]=clampi(score(s,g)+n,-100,100)
static func valid(s,c)->bool:
	if not s.has("street"):return true
	var b=s.street
	if not b is Dictionary:return false
	for k in ["scores","claimed","gone"]:
		if not b.get(k) is Dictionary:return false
	for k in ["poster","visit","news","receipt"]:
		if not b.get(k) is String:return false
	for k in ["day","due"]:
		if not b.get(k) is int:return false
	for g in b.scores:
		if not g in GROUPS or not b.scores[g] is int or abs(b.scores[g])>100:return false
	for id in b.gone:
		if not c.customers.has(id):return false
	return b.poster=="" or c.customers.has(b.poster)
static func regular(v)->bool:
	return v.has("key") and v.get("side") in ["offers","seeks"] and not v.has("commission") and not v.has("registry") and not v.has("second_bottle")
static func sync(c,s,code):
	var b=ensure(s)
	var old=c.state.get("visit",{})
	if code in ["TRADED","DESK_TRADED"] and regular(old) and b.visit!=old.id:
		b.visit=old.id
		change(s,group(old.npc),2)
	if s.phase!="open" or s.day==b.day:return
	b.day=s.day
	b.poster=""
	if s.day<3 or s.day%2==0 or s.get("guided_intro",false):return
	var f=s.duplicate(true)
	for i in range(mini(f.visits_left,8)):
		if i>=1 and regular(f.visit) and c.customers.has(f.visit.npc) and not b.gone.has(f.visit.npc):
			b.poster=f.visit.npc
			break
		if f.visit.is_empty():break
		c._observe_visit(f,"decline",{},"",0)
		c._advance(f)
static func act(c,s,a):
	var b=ensure(s)
	var v=s.visit
	var op=a.get("op","")
	if s.phase!="open":return c._no("CLOSED")
	var amount=0
	if op=="claim":
		var g=a.get("group","")
		if not g in GROUPS:return c._no("GROUP")
		for t in [10,35,70]:
			var key=g+str(t)
			if score(s,g)>=t and not b.claimed.has(key):
				b.claimed[key]=true
				amount={10:12,35:28,70:55}[t]
				break
		if amount==0:return c._no("CLAIMED")
		b.receipt=g+"送来了谢礼，收下了 %d 元。"%amount
		if g=="码头工会" and amount==12:b.receipt+=" 工头还送了个能装十二格的货运包。"
	else:
		if b.poster=="" or not regular(v) or a.get("visit")!=v.id or op not in ["report","fire","spare"]:return c._no("STALE")
		var id=v.npc
		var right=id==b.poster
		if not c.customers.has(v.npc):return c._no("SPECIAL")
		if op=="fire" and not a.get("confirm",false):return c._no("CONFIRM")
		if op=="spare" and not right:return c._no("MISMATCH")
		var g=group(id)
		if op=="spare":
			change(s,g,6)
			change(s,"治安部",-4)
			b.due=s.day+1
			b.news=c.customers[id].name.split(" · ")[0]+"托人留了张字条：“昨晚多亏你肯听我说话。我已经到港了，别担心。”"
			b.receipt="你把后门打开了。那人回头看了你一眼，消失在雨里。"
		elif not right:
			change(s,"治安部",-6)
			change(s,g,-5)
			b.receipt="认错人了。治安员核过证件，取消了这次指认。"
			if op=="fire":
				b.gone[id]=op
				change(s,"治安部",-18)
				b.receipt="误伤了无辜的客人。治安部已立案。"
		else:
			amount=32 if score(s,"治安部")>=10 else 24
			change(s,"治安部",6 if op=="report" else 2)
			change(s,g,-2 if op=="report" else -8)
			b.gone[id]=op
			b.receipt=("治安员已把%s带走。"%c.customers[id].name.split(" · ")[0] if op=="report" else "枪响过后，治安员封存了现场。")+"赏金 %d 元已到账。"%amount
		if right:b.poster=""
		c._observe_visit(s,"decline",{},"",0)
		c._advance(s)
	s.cash+=amount
	s.ledger.sales+=amount
	s.ledger.closing=s.cash
	return c._commit(s,"STREET",[{"message":b.receipt}])
