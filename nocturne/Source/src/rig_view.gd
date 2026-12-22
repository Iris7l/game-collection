extends RefCounted
## Inlet extension. Draws only public facts supplied by the authoritative store.
const Pump=preload("res://src/inlet.gd")
const Kit=preload("res://src/water_rig.gd")
const PANEL:=Rect2(664,341,286,137)
const MESH:=Rect2(670,347,96,28)
const PLANT:=Rect2(769,347,110,28)
const EJECT:=Rect2(881,347,63,28)
const WET:=Rect2(809,380,64,68)
const POWER:=Rect2(879,380,61,68)
const WARN:=Color("#ffad72")
const CYAN:=Color("#8cdccc")
const DARK:=Color("#0e1824")
const INFO:=Color("#f9e2b7")
const NOTES:={"KIT_PRICE":"价格变化，请重新选择。","NO_CASH":"信用点不足，未扣款。","KIT_DUPLICATE":"已有一座夜净架。","UNSEAT_FIRST":"先把已装电芯拖回原格。","CELL_FULL":"这个电芯格已经有电。","KIT_SOURCE":"请先向工坊购入带票滤纹盒。","KIT_OCCUPIED":"设备锁定，先卸下相关部件。","REMOVE_FILTER":"请先按退芯，移除滤网。","FILTER_SLOT_BUSY":"原瓶已有滤网，先退芯。","FILTER_IN_USE":"这片滤网已在别处安装。","FILTER_DRY":"滤网寿命已尽，请退芯更换。","SLOT_BUSY":"卡槽占用，先拖回原位。","DISPLAY_HELD":"先从展柜撤下，再装入机器。","NO_ACCESS":"请先把自有瓶登记到水台。","NO_SPACE":"仓格不足，未购入。","IND_SPACE":"仓格不足，未购入。"}
var cell:=""
var from_rig:=false
var start_rev:=-1
var retire:=""

static func bay(k:int)->Rect2:
	return Rect2(670+k*69,380,66,68)

func active()->bool:
	return cell!=""

func interrupt()->void:
	cell=""
	from_rig=false
	start_rev=-1
	retire=""

func machine(c)->Dictionary:
	return Kit.machine(c.v.dry)

func seated(c)->String:
	return str(machine(c).get("vessel",""))

func held_mesh(c,id:String)->bool:
	if not c.v.has("dry") or not c.v.dry.kit.filters.has(id):return false
	for v in c.v.dry.vessels.values():
		if v.filter==id:return true
	return false

func owner(c,n:int)->String:
	for uid in c.v.dry.kit.cells:
		if c.v.dry.kit.cells[uid].bay==n:return uid
	return ""

func control(c,p:Vector2)->String:
	if not c.inlet.opened or not PANEL.has_point(p):return ""
	if MESH.has_point(p):return "mesh"
	if PLANT.has_point(p):return "plant"
	if EJECT.has_point(p):return "eject"
	if WET.has_point(p):return "wet"
	if POWER.has_point(p):return "power"
	for k in 2:
		if bay(k).has_point(p):return "bay"+str(k)
	return "frame"

func command(c,key:String,args:Dictionary)->bool:
	var result:Dictionary=c._send("dry_"+key,args)
	if not result.ok:
		c._message(NOTES.get(result.code,c.shop._explain(result.code)),true)
		return false
	return true

func seat(c,slot:String,uid:String)->bool:
	var ids:Array=c.v.dry.machines.keys()
	if ids.is_empty():c._message("请先购置夜净架。",true);return false
	return command(c,"seat",{"machine":ids[0],"slot":slot,"insert":uid})

func grip(c,p:Vector2)->bool:
	if not c.inlet.opened:return false
	var k:=control(c,p)
	if k!="eject":retire=""
	if k in ["bay0","bay1"]:
		var id:=owner(c,0 if k=="bay0" else 1)
		if id=="" or c.v.dry.kit.cells[id].charge==0:return false
		if id==machine(c).get("battery",""):c._message("已装机，抓右边电芯拖回这里。");return true
		cell=id
		from_rig=false
	elif k=="power":
		cell=machine(c).get("battery","")
		if cell=="":return false
		from_rig=true
	else:return false
	start_rev=c.v.rev
	c._message("拖回电芯原格可卸下。" if from_rig else "拖到最右供电槽 · 每夜需额定 4。")
	return true

func finish(c,p:Vector2)->void:
	var uid:=cell
	var held:=from_rig
	var rev:=start_rev
	interrupt()
	if c.v.rev!=rev or c.shop.core.state.rev!=rev or not c.v.dry.kit.cells.has(uid):
		c._message("此电芯状态刚刚改变，请再取放。",true)
		return
	var spec:Dictionary=c.v.dry.kit.cells[uid]
	if held and bay(spec.bay).has_point(p):
		if seat(c,"battery",""):c._message("电芯已卸回原格，剩 %d 格。"%spec.charge)
	elif not held and POWER.has_point(p):
		if seat(c,"battery",uid):
			var weak:bool=spec.limit<c.v.dry.kit.need or spec.charge<c.v.dry.kit.need
			c._message("额定不足 · 本夜停机不耗电。" if weak else "已接独立电芯 · 有效转换才耗 4 格。",weak)
	else:c._message("未落到匹配槽位，未改装。")

func drop(c,uid:String,p:Vector2)->bool:
	if not c.v.has("dry"):return false
	if uid==seated(c):
		var n:=Pump.socket(p)
		if n<0 or c.inlet.pins[n]!="":
			c._message("把机上瓶拖回左侧空 A/B 座。",true)
		elif seat(c,"vessel",""):
			c.inlet.pins[n]=uid
			c._message("已取回 #%s，试纸可以复核水况。"%uid.right(3))
		return true
	if not c.inlet.opened:return false
	if c.items[uid].def=="filter_mesh" and uid not in c.visitors:
		if Pump.DRAIN.has_point(p) and c.v.dry.kit.filters.get(uid,{}).get("life",1)==0:
			retire=uid
			c._message("旧芯失效，按右侧退芯确认报废。")
			return true
		var n:=Pump.socket(p)
		if n>=0:
			var bottle:String=c.inlet.pins[n]
			if bottle=="":c._message("先把已验真冷凝瓶放进槽。",true);return true
			if command(c,"fit_filter",{"vessel":bottle,"filter":uid}):
				c.staged.erase(uid)
				c._price()
				c._message("滤芯 #%s 就位 · 仅处理流入量。"%uid.right(3))
			return true
	if WET.has_point(p):
		if not c.v.dry.vessels.has(uid):
			c._message("先把自有瓶放进左侧水务台。",true)
			return true
		if seat(c,"vessel",uid):
			c.inlet.release(uid)
			c.staged.erase(uid)
			c.wet_basis.erase(uid)
			c._price()
			c._message("瓶已就位 · 关窗后还能撤回。")
		return true
	return false

func act(c,key:String)->void:
	var kit:Dictionary=c.v.dry.kit
	match key:
		"mesh":
			if command(c,"buy_mesh",{"price":kit.mesh_price}):
				var bill:Dictionary=c.v.dry.kit.bills.back()
				c._message("工坊实付 %d C · 盒 #%s 入仓\n拖滤纹盒到左侧瓶身。"%[bill.credits,bill.uid.right(3)])
		"plant":
			if not machine(c).is_empty():c._message("仅接独立电芯，不接夜班外电或产业电仓。");return
			if command(c,"buy_kit",{"kind":"machine","price":kit.rig_cost}):
				c._message("夜净架 −%d C · 拖入瓶和独立电芯。"%kit.rig_cost)
		"bay0","bay1":
			var k:=0 if key=="bay0" else 1
			var uid:=owner(c,k)
			if uid!="" and kit.cells[uid].charge==0 and machine(c).get("battery","")==uid:c._message("先把耗尽的电芯拖回原格。");return
			if command(c,"buy_kit",{"kind":"cell"+str(kit.limits[k]),"price":kit.cell_cost[k]}):
				c._message("购芯 −%d C · 额定 %d / 需 4\n从新电芯格拖至最右电座。"%[kit.cell_cost[k],kit.limits[k]])
		"eject":
			if retire!="":
				var old:=retire
				retire=""
				if command(c,"retire_filter",{"uid":old}):c._message("失效滤纹盒已回收，未转为新芯。")
				return
			for id in c.inlet.pins:
				if id!="" and c.v.dry.vessels[id].filter!="":
					if command(c,"unfit_filter",{"vessel":id}):
						c._message("滤纹盒回原格 · 保留剩余效期。")
					return
			c._message("把有滤芯的瓶放进左槽，再按退芯。")
		"wet":c._message("将左座自有水瓶拖到夜净瓶座。")
		_:c._message("夜净架只接独立电芯 · 每次需 4。")
	c.queue_redraw()

func _cell(c,p:Vector2,s:Dictionary)->void:
	c.inlet._shell(c,Rect2(p.x-20,p.y-11,40,23),Color("#766655"))
	c.draw_rect(Rect2(p.x+19,p.y-6,4,10),INFO)
	c.draw_rect(Rect2(p.x-14,p.y-6,29,11),DARK)
	var f:=CYAN if int(s.limit)>=Kit.NEED else WARN
	for k in 4:
		if s.charge>k*3:c.draw_rect(Rect2(p.x-12+7*k,p.y-5,5,9),f)
	c.draw_rect(Rect2(p.x-15,p.y-12,30,1),INFO)

func draw(c)->void:
	if not c.inlet.opened:return
	var kit:Dictionary=c.v.dry.kit
	var m:=machine(c)
	var installed:String=m.get("battery","")
	var pump=c.inlet
	pump._shell(c,PANEL,Color("#46525e"))
	pump._badge(c,MESH,"购滤盒 %d C"%kit.mesh_price,Color("#625039"))
	pump._badge(c,PLANT,"夜净架 %d C"%kit.rig_cost if m.is_empty() else "夜净架 · 需 4",Color("#625039") if m.is_empty() else Color("#31535b"))
	pump._badge(c,EJECT,"报废" if retire!="" else "退芯",Color("#70544d"))
	for n in 2:
		var r:=bay(n)
		var id:=owner(c,n)
		var face:Color=Color("#283b44") if not r.has_point(c.cursor) else Color("#375766")
		pump._shell(c,r,face)
		var level:int=kit.limits[n]
		var x:=int(r.position.x)
		c._words("额定 %d"%level,x,397,66,13,WARN if level<kit.need else CYAN)
		if id=="" or (kit.cells[id].charge==0 and id!=installed):
			c._words("购芯" if id=="" else "换芯",x,419,66,13,INFO)
			c._words("%d C"%kit.cell_cost[n],x,438,66,13,WARN)
		elif id==installed:
			c._words("机上",x,420,66,13,INFO)
			c._words("返此格",x,438,66,12,CYAN)
		elif id!=cell:
			_cell(c,r.get_center()+Vector2(-1,0),kit.cells[id])
			c._words("%d / 12"%kit.cells[id].charge,x,440,66,12,INFO)
	for r in [WET,POWER]:
		pump._shell(c,r,Color("#142533"))
		if r.has_point(c.cursor):c.draw_rect(r.grow(-2),CYAN,false,1)
		for x in [r.position.x+6,r.end.x-7]:pump._rivet(c,int(x),386)
	var vessel:=seated(c)
	if vessel=="":
		c._words("入瓶",810,417,61,13,CYAN)
	elif c.held!=vessel:
		pump._vial(c,Vector2(841,408),c.v.dry.vessels[vessel],.66)
		c._words("#"+vessel.right(3),810,440,61,12,INFO)
	if installed=="":
		c._words("接芯",881,417,58,13,CYAN)
	elif cell!=installed:
		var b:Dictionary=kit.cells[installed]
		c._words("额定 %d"%b.limit,880,398,59,12,WARN if b.limit<kit.need else CYAN)
		_cell(c,Vector2(909,413),b)
		c._words("%d / 12"%b.charge,880,440,59,12,INFO)
	c.draw_rect(Rect2(670,449,273,20),DARK)
	c._words("独立电芯 · 不接夜班外电或产业电仓",670,464,273,13,CYAN)
	if cell!="":_cell(c,c.cursor,kit.cells[cell])
	for n in 2:
		var uid:String=pump.pins[n]
		if uid=="":continue
		var mesh:String=c.v.dry.vessels[uid].filter
		if mesh=="":continue
		var x:=int(Pump.slot(n).position.x)
		var life:int=kit.filters[mesh].life
		c.draw_rect(Rect2(x+77,138,31,39),DARK)
		for row in 4:
			c.draw_rect(Rect2(x+82,141+row*4,20,2),CYAN if life>row*Kit.MESH_LIFE/4 else Color("#655649"))
		c._words("%d%%"%(100*life/Kit.MESH_LIFE),x+75,173,35,11,INFO)

