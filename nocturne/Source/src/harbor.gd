extends RefCounted
const GROUPS=["巡查队","街坊会","档案馆","船商会"]
const PORTS=["蓄水街","北货栈","回声巷"]
const GOODS=[["shelf_0","shelf_1","shelf_3","shelf_8"],["shelf_2","shelf_4","shelf_5"],["shelf_6","shelf_7","shelf_9"]]
const SEALS=["齿纹","弧纹","环纹","星纹","浪纹","折纹","叶纹","点纹"]
const POSTCARDS=[
	["冬梨的第一口","sun_pear","果农给整条巷子分了梨。大家把核留下来，等明年开花。"],
	["往高处流","bottled_water","电梯恢复的第一晚，水车终于开到了顶层。"],
	["旧铜新灯","wire_spool","有人用拆下来的铜线，给楼梯扶手缠了一圈小灯。"],
	["一粒春天","moon_seed","花盆搁在最亮的舷窗下。今晚值班的人又多了一件事。"],
	["归零","brass_dial","那只表停了整整十年。修好以后，守夜人把它拨回出发的那天。"],
	["轻装","cargo_case","两个空箱子摞在一起，成了船上最受欢迎的棋桌。"],
	["夜航天气","choir_radio","播音员念完风向，悄悄加了一句，妈，我今晚回家。"],
	["末班不散","last_ticket","车票背面写着重逢的日子。日子到了，两个人都没迟到。"],
	["活的灯塔","lumen_fish","鱼群在暗水里转了个弯，领航员才看见礁石的位置。"],
	["远方的回答","controlled_module","呼号发出去三十七天，终于有人敲了三下。"],
	["掌心的月亮","mist_lens","师傅收起偏光镜。下一件，轮到你给新人讲了。"],
	["十二扇窗","harbor_stamp","卷宗归档那天，值班室的十二扇窗同时亮了起来。"]]
const SERIES=[[0,1,3,8],[2,4,5,9],[6,7,10,11]]
const TITLES=["温室来信","拆船工的口袋","灯灭之前"]
static func owned(b:Dictionary,idx:int)->bool:
	if idx==10:return b.xp>=5
	if idx==11:return b.log.size()==12
	return (int(b.get("prints",0)) & (1<<idx))!=0
static func complete(b:Dictionary,j:int)->bool:
	for idx in SERIES[j]:
		if not owned(b,idx):return false
	return true
static var book:Dictionary={}
static func records()->Dictionary:
	if book.is_empty():book=JSON.parse_string(FileAccess.get_file_as_string("res://data/harbor.json"))
	return book
static func tab(s:Dictionary)->Dictionary:
	return s.get("harbor",{"log":[],"clues":0,"day":0,"votes":[0,0,0,0],"trust":0,"sites":[0,0,0],"trades":[0,0,0],"history":[],"ending":-1,"xp":0,"miss":0,"lens":false,"last":"","coupon":0,"paid":0,"claims":0,"run":0,"job":-1,"status":0,"count":0})
static func valid(c,s:Dictionary)->bool:
	if not s.has("harbor"):return true
	if not s.harbor is Dictionary:return false
	var b:Dictionary=s.harbor
	for pair in [["prints",1023],["framed",7]]:
		var mask:Variant=b.get(pair[0],0)
		if not c._intlike(mask) or mask<0 or mask>pair[1]:return false
	if not b.get("mail",{}) is Dictionary or b.get("mail",{}).size()>20:return false
	for key in b.get("mail",{}):
		var row:Variant=b.mail[key]
		if not key is String or not key.is_valid_int() or int(key) not in range(20) or not row is Array or row.size()!=3:return false
		for v in row:
			if not c._intlike(v) or v<0:return false
		if row[0]>5 or row[1]>s.day or row[2]>4 or row[2]>row[0]:return false
	for k in tab({}):
		if not b.has(k):return false
		if tab({})[k] is int and (not c._intlike(b[k]) or b[k]<(-1 if k in ["ending","job"] else 0) or b[k]>10000000):return false
	for k in ["sites","votes","trades","history","log"]:
		if not b[k] is Array:return false
		if k in ["sites","votes","trades"] and b[k].size()!=tab({})[k].size():return false
	if not b.last is String or not b.lens is bool or b.log.size()>12 or b.history.size()>20:return false
	if b.day>s.day or b.clues>3 or b.ending>11 or b.job>263 or b.status>3 or b.paid>s.day or b.run>s.day:return false
	for x in b.sites+b.votes+b.trades:
		if not c._intlike(x) or x<0 or x>10000000:return false
	for x in b.sites:
		if x>3:return false
	for j in range(3):
		if (int(b.get("framed",0))&(1<<j))!=0 and not complete(b,j):return false
	for x in b.log+b.history:
		if not x is String or x.length()>300:return false
	return true
static func memo(b:Dictionary,s:Dictionary,line:String)->void:
	b.last=line
	b.history.push_front("D%02d   "%s.day+line)
	if b.history.size()>20:b.history.pop_back()
static func pay(s:Dictionary,cash:int)->void:
	s.cash+=cash
	if cash>0:s.ledger.sales+=cash
	else:s.ledger.fees-=cash
	s.ledger.closing=s.cash
static func peak(a:Array)->int:
	return a.find(a.max())
static func settle(s:Dictionary,b:Dictionary)->void:
	if b.ending>=0 or b.log.size()<12 or not s.exp.market.owner or b.sites.max()<3:return
	var scores:Array=[]
	for j in range(3):
		scores.append(b.trades[j] if b.sites[j]==3 else -1)
	if scores.max()<6:return
	b.ending=peak(scores)*4+peak(b.votes)
	memo(b,s,"港区终章 · "+records().endings[b.ending][0])
static func order(s:Dictionary)->Dictionary:
	var id:int=posmod((int(s.day)-1)*37+int(s.seed),264)
	var z:int=id/12
	var o:int=id%12
	var clients=["夜航医务艇","技校夜班","老站救援队","声像工作室","码头公寓","潮井幼儿园","船员食堂","旧塔检修处","堤坝巡逻员","浮桥修理社","温室售货亭","短驳运输线","内港急救处","港报资料室","灯船班组","旧街消防站","社区夜校","旅店前台","电台录音室","养护中心","浮市快递站","滨河义仓"]
	var cat:="shelf_"+str([0,1,2,5,3,7,6,8,4,9,1,4][o])
	return {"id":id,"client":clients[z],"cat":cat,"q":55+5*((z+o)%6),"qty":1+((z+o*3)%3),"mode":(z+o)%3,"bonus":12+((z*7+o)%10)+6*((z+o*3)%3)}
const AFTER=["验过的真货每件多分 5 C","每次收货多分 3 C","品质达到 80 的真货多分 6 C","单件达到 45 C 多分 4 C"]
static func premium(b:Dictionary,event:String,i:Dictionary,credits:int,j:int)->int:
	if b.ending<0 or int(b.ending/4)!=j:return 0
	match int(b.ending)%4:
		0:return 5 if i.get("scanned",false) and not i.get("fake",true) else 0
		1:return 3 if event=="buy" else 0
		2:return 6 if i.get("quality",0)>=80 and not i.get("fake",true) else 0
		3:return 4 if credits>=45 else 0
	return 0
static func trade(c,s:Dictionary,event:String,i:Dictionary,credits:int)->void:
	if not event in ["sale","buy"] or credits<=0 or not c.item_defs.has(i.def):return
	var b:Dictionary=tab(s)
	s.harbor=b
	var cat:String=c.item_defs[i.def].shelf
	var no:=int(cat.trim_prefix("shelf_"))
	if cat.begins_with("shelf_") and no in range(10) and not owned(b,no):
		b.prints=int(b.get("prints",0))|(1<<no)
		memo(b,s,"收到画片《"+POSTCARDS[no][0]+"》")
	if b.job==order(s).id and b.run==s.day and b.status==1:
		var o:=order(s)
		if cat==o.cat and ((event=="sale")==(o.mode!=1)) and i.quality>=o.q and not i.fake and (o.mode!=2 or i.scanned):
			b.count+=1
			if b.count>=o.qty:
				b.status=2
				memo(b,s,o.client+"的委托已达到要求，请在今天打烊前领取。")
	for j in range(3):
		if b.sites[j]>0 and cat in GOODS[j]:
			b.trades[j]+=1
			b.coupon+=int(b.sites[j])*2+premium(b,event,i,credits,j)
	settle(s,b)
static func eligible(c,s:Dictionary)->Array:
	var items:Array=[]
	for it in s.items:
		if it.scanned or not c._is_sale(s,it) or c._amber_held(s,it.uid):continue
		if it.has("pile") and it.pile!=it.uid:continue
		items.append(it)
	if s.visit.get("side","")=="offers" and not s.visit.get("commission",false) and not s.visit.get("item",{}).is_empty():
		for it in [s.visit.item]+s.visit.get("extra",[]):
			if not it.scanned:items.push_front(it)
	return items
static func mark(i:Dictionary,axis:int)->int:
	var pattern:int=(str(i.def)+str(axis)).sha256_text().left(5).hex_to_int()%8
	return pattern
static func actual(i:Dictionary,axis:int)->int:
	var k:int=str(i.uid).sha256_text().left(5).hex_to_int()
	return (mark(i,axis)+(1+k%7 if i.fake and k%3==axis else 0))%8
static func act(c,s:Dictionary,a:Dictionary)->Dictionary:
	if s.phase!="open" or s.get("guided_intro",false) or not s.get("free_trade",false):return c._no("CLOSED")
	var b:=tab(s)
	s.harbor=b
	var k:int=a.get("index",-1)
	var fee:int=0
	var line:=""
	var n:int=b.log.size()
	match a.get("op",""):
		"frame":
			if k not in range(3) or not complete(b,k) or (int(b.get("framed",0))&(1<<k))!=0:return c._no("ALREADY")
			b.framed=int(b.get("framed",0))|(1<<k)
			fee=-[35,45,60][k]
			line="画片展《"+TITLES[k]+"》开幕，展费已入账。"
		"letter":
			if k not in range(20) or a.get("who") not in [0,1]:return c._no("MISSING")
			var x:Array=records().letters[k]
			var id:String="pier_"+x[0]
			if not b.has("mail"):b.mail={}
			var row:Array=b.mail.get(str(k),[0,0,0])
			var pos:int=row[0]
			if row[1]>=s.day or pos>=5:return c._no("ALREADY")
			if pos<4 and a.who==1:
				fee=[2,4,6,12][pos]
				row[2]+=1
			elif pos==4 and row[2]>=3:b.trust+=1
			if pos<4 and a.who==1 and s.cash>=fee:c._adjust_bond(s,id,1)
			row[0]+=1
			row[1]=s.day
			b.mail[str(k)]=row
			line=x[1]+" · "+("已收到回信" if pos==4 else "明天再来看信")
		"clue":
			if n>=12 or s.day<=b.day or k not in [0,1] or (int(b.clues)&(1<<k))!=0:return c._no("ALREADY")
			fee=0 if k==0 or b.votes[2]>=2 else 4
			b.clues=int(b.clues)|(1<<k)
			line=records().cases[n][2+k]
		"file":
			var who:int=a.get("who",-1)
			if who not in [0,1] or k<0 or k>3 or n>=12 or b.clues==0 or s.day<=b.day:return c._no("EVIDENCE")
			var row:Array=records().cases[n]
			var ok:bool=who==int(row[8])
			if ok:
				b.trust+=1
				b.votes[k]+=1
				fee=-[20,14,12,26][k]
				line=row[9]+[" 巡查队立了案。"," 街坊会接下了善后。"," 原始证词已封存。"," 船商会支付了赔偿。"][k]
			else:
				fee=mini(6 if b.votes[0]>=2 else 12,s.cash)
				b.trust=maxi(0,b.trust-1)
				line="认错人了。复核指向"+row[4+2*int(row[8])]+"。赔付 %d C。"%fee
			b.log.append(row[0]+" · "+GROUPS[k]+"  /  "+line)
			b.day=s.day
			b.clues=0
		"appeal":
			if k<0 or k>=n or "认错人了" not in b.log[k]:return c._no("ALREADY")
			var group:int=a.get("who",-1)
			if group<0 or group>3:return c._no("EVIDENCE")
			fee=16
			b.votes[group]+=1
			b.trust+=1
			line=records().cases[k][0]+" · 更正与赔礼已由"+GROUPS[group]+"签收。"
			b.log[k]=line
		"lens":
			if b.lens:return c._no("ALREADY")
			fee=24 if s.profession in ["engineer","archivist"] else 42
			b.lens=true
			line="偏光镜已装好，可以比对背面批记。"
		"judge":
			var it:Dictionary=c._find(s,str(a.get("uid","")))
			if it.is_empty() or it not in eligible(c,s) or k not in [0,1]:return c._no("NO_ITEM")
			var ok:bool=(k==1)==bool(it.fake)
			fee=0 if ok else mini(9,s.cash)
			if ok:b.xp+=1
			else:b.miss+=1
			line=("判对了。" if ok else "误判，赔付 %d C。"%fee)+c.item_defs[it.def].name+" · "+("仿件" if it.fake else "真品")+" · 品质 %d · 估值 %d C"%[it.quality,c._value(s,it)]
			it.known=true
			it.scanned=true
		"site":
			if k<0 or k>2 or not s.exp.market.owner or b.trust<2 or b.sites[k]>=3:return c._no("LOCKED")
			if b.trades[k]<int(b.sites[k])*2:return c._no("TRADE")
			fee=[55,80,110][int(b.sites[k])]-(10 if b.votes[1]>=2 else 0)
			b.sites[k]+=1
			line=PORTS[k]+" 分店升至 %d 级。"%b.sites[k]
		"collect":
			if b.coupon<=0 or b.paid==s.day:return c._no("ALREADY")
			fee=-int(b.coupon)
			b.coupon=0
			b.paid=s.day
			line="联营收入已结算。"
		"order":
			if b.run==s.day:return c._no("ALREADY")
			b.run=s.day
			b.job=order(s).id
			b.count=0
			b.status=1
			line="已接单，请在柜台完成符合条件的真实交易。"
		"reward":
			if b.run!=s.day or b.status!=2:return c._no("ALREADY")
			fee=-int(order(s).bonus)-(6 if b.votes[3]>=2 else 0)
			b.status=3
			b.claims+=1
			line="今日委托结清。"
		_:return c._no("MISSING")
	if fee>s.cash:return c._no("NO_CASH")
	pay(s,-fee)
	memo(b,s,line+("  %+d C"%(-fee) if fee!=0 and a.op not in ["judge","file"] else ""))
	settle(s,b)
	if not valid(c,s):return c._no("BAD_HARBOR")
	return c._commit(s,"HARBOR")
