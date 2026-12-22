extends RefCounted
## Original imaginary prop; physical drafts are previews, authoritative tickets remain in Core.
const PANEL:=Rect2(673,350,265,120)
const SHELL:=Rect2(686,380,105,53)
const FRUIT:=Rect2(820,380,105,53)
const SWITCH:=Rect2(749,440,122,24)
const OUTPUT:=Rect2(817,381,107,74)
const DARK:=Color("#172326")
const TRIM:=Color("#796148")
const CREAM:=Color("#f6deaf")
const GOLD:=Color("#ffcb7c")
const STEEL:=Color("#7d968a")
var slots:Dictionary={"shell":"","fruit":""}
var carrying:=false
var turn:=0
var pickup_rev:=0
var file_press:Dictionary={}

func shown(c)->bool:
	return c.prep and c.v.has("dry") and not c.inlet.opened and not is_instance_valid(c.folio) and c.shop.core.has_method("public_amber")

func job(c)->Dictionary:
	return c.v.get("amber",{})

func draft(uid:String)->Rect2:
	if uid.is_empty():return Rect2()
	if uid==slots.shell:return SHELL.grow(-6)
	if uid==slots.fruit:return FRUIT.grow(-6)
	return Rect2()

func put_back(uid:String)->void:
	for k in slots:
		if slots[k]==uid:slots[k]=""

func reset()->void:
	slots={"shell":"","fruit":""}
	carrying=false
	file_press.clear()

func refresh(c)->void:
	if not c.items.has(slots.shell):slots.shell=""
	if not c.items.has(slots.fruit):slots.fruit=""
	if not job(c).is_empty():
		slots.shell=""
		slots.fruit=""

func drop_draft(c,uid:String,p:Vector2)->bool:
	if not shown(c) or not PANEL.has_point(p):return false
	var which:="shell" if SHELL.has_point(p) else ("fruit" if FRUIT.has_point(p) else "")
	if which.is_empty() or not job(c).is_empty():
		c._message("架上只接受可用的指定摆位 · 原件未交割",true)
		return true
	var spec:Dictionary=c.items.get(uid,{})
	if spec.is_empty() or uid in c.visitors or spec.has("amber_ticket"):
		c._message("只可用你已持有的原件。",true)
		return true
	if which=="shell":
		var water:Dictionary=c.v.dry.vessels.get(uid,{})
		if spec.def!="bottled_water" or water.is_empty() or int(water.volume_ul)!=0 or water.filter!="":
			c._message("原瓶须经核验、水台倒空，并且未装滤芯。",true)
			return true
	elif spec.def!="sun_pear":
		c._message("此槽只收实际自有冬灯梨。",true)
		return true
	put_back(uid)
	slots[which]=uid
	c.inlet.release(uid)
	c.staged.erase(uid)
	c.wet_basis.erase(uid)
	c._price()
	c._message("已摆放，尚未封存；可拖回仓格。")
	return true

func file_intent(c)->Dictionary:
	var p:=job(c)
	if not shown(c) or carrying or not c.held.is_empty() or not c.staged.is_empty() or p.get("status")!="sold" or p.get("can_file")!=true:return {}
	var sale:Dictionary=p.get("sale",{})
	if sale.get("ticket")!=p.get("ticket") or sale.get("uid")!=p.get("vessel_uid") or int(sale.get("credits",0))<=0:return {}
	return {"rev":int(c.v.rev),"ticket":p.ticket,"vessel_uid":p.vessel_uid,"paid":sale.credits}

func begin_file(c)->void:
	file_press=file_intent(c)

func do_file(c,signed:Dictionary)->void:
	if signed.is_empty() or signed!=file_intent(c) or int(c.shop.core.view().rev)!=signed.rev:return
	var r:Dictionary=c._send("amber_file",{"ticket":signed.ticket,"vessel_uid":signed.vessel_uid,"paid":signed.paid})
	if r.ok:
		reset()
		c._message("Sale filed. No new payment." if c.shop._launch_english() else "首批收据已归档 · 空架可续批。未再次收款。")
	else:
		c._message("Nothing filed. Original kept." if c.shop._launch_english() else "未归档 · 保留原收据和货权。",true)

func finish_file(c,same_spot:bool)->void:
	var signed:=file_press.duplicate()
	file_press.clear()
	if same_spot:do_file(c,signed)

func seal(c)->void:
	if not shown(c) or not job(c).is_empty():return
	if slots.shell.is_empty() or slots.fruit.is_empty():
		c._message("先把已验空瓶和冬灯梨分别放上台。",true)
		return
	var r:Dictionary=c._send("amber_seal",{"vessel_uid":slots.shell,"fruit_uid":slots.fruit})
	if r.ok:
		reset()
		c._message("原瓶已封存 · 等待两次实际晨报。")
	else:c._message("封存未提交，原物与钱包保持。",true)

func can_pick(c,p:Vector2)->bool:
	return shown(c) and OUTPUT.has_point(p) and job(c).get("status")=="mature"

func begin(c,p:Vector2)->bool:
	if not can_pick(c,p):return false
	carrying=true
	turn=0
	pickup_rev=int(c.v.rev)
	c._message("正在取回原瓶 · 选真实仓位放下，Q / E 转向")
	return true

func slot(c,p:Vector2)->Dictionary:
	var at:=Vector2i(((p-c.GRID.position)/44.0).floor())
	return {"x":at.x,"y":at.y,"bay":c.page,"turn":turn}

func format_size(c)->Vector2i:
	var d:Dictionary=c.shop.core.item_defs.get("bottled_water",{})
	var base:=Vector2i(int(d.get("w",1)),int(d.get("h",2)))
	return Vector2i(base.y,base.x) if turn%2==1 else base

func preview(c,p:Vector2)->Rect2:
	var target:=slot(c,p)
	var dim:=format_size(c)
	return Rect2(c.GRID.position+Vector2(target.x,target.y)*44,Vector2(dim)*44)

func fits_preview(c,p:Vector2)->bool:
	var target:=slot(c,p)
	var dim:=format_size(c)
	if target.x<0 or target.y<0 or target.x+dim.x>int(c.v.grid.w) or target.y+dim.y>int(c.v.grid.h):return false
	var here:=Rect2i(target.x,target.y,dim.x,dim.y)
	for i in c.v.items:
		if int(i.bay)==int(target.bay) and here.intersects(Rect2i(i.x,i.y,i.w,i.h)):return false
	return true

func finish(c,p:Vector2)->void:
	if not carrying:return
	carrying=false
	var booked:=job(c)
	if not c.GRID.has_point(p) or int(c.v.rev)!=pickup_rev or booked.get("status")!="mature":
		c._message("原瓶留在架上，没有领取。",true)
		return
	var r:Dictionary=c._send("amber_claim",{"ticket":booked.ticket,"vessel_uid":booked.vessel_uid,"slot":slot(c,p)})
	if r.ok:c._message("同一原瓶 %s 已放进仓格。"%booked.vessel_uid)
	elif r.code in ["AMBER_NO_SPACE","AMBER_SLOT"]:c._message("仓格放不下 · 原瓶仍在架上。",true)
	else:c._message("没有领取 · 原瓶仍在架上。",true)

func key(c,e:InputEventKey)->bool:
	if not carrying:return false
	match e.keycode:
		KEY_ESCAPE:
			carrying=false
			c._message("取件取消 · 原瓶仍在架上。")
		KEY_Q,KEY_E,KEY_R: turn=posmod(turn+(-1 if e.keycode==KEY_Q else 1),4)
		KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN:
			var delta:Vector2={KEY_LEFT:Vector2.LEFT,KEY_RIGHT:Vector2.RIGHT,KEY_UP:Vector2.UP,KEY_DOWN:Vector2.DOWN}[e.keycode]
			c.cursor=(c.cursor+delta*(4 if e.shift_pressed else 22)).clamp(Vector2(3,3),Vector2(957,537))
		KEY_ENTER,KEY_KP_ENTER:
			if not e.echo:finish(c,c.cursor)
		_:pass
	c.queue_redraw()
	return true

func draw_base(c)->void:
	if not shown(c):return
	var p:=job(c)
	c.draw_rect(Rect2(PANEL.position+Vector2(3,5),PANEL.size),Color("#091515b8"))
	c.draw_rect(PANEL,Color("#142023"))
	c.draw_rect(PANEL.grow(-2),TRIM,false,2)
	c.draw_line(Vector2(679,374),Vector2(932,374),TRIM,1.5)
	c._words("梯潮港 · 琥珀封存架",680,370,247,14,GOLD)
	for x in [681,927]:c.draw_circle(Vector2(x,361),2.3,TRIM)
	if c.v.has("amber_archive_copy"):
		var stamp:="First sale filed" if c.shop._launch_english() else "首批收据已归档"
		c._words(stamp,820,369,105,12,STEEL)
	if p.is_empty():
		for k in slots:
			var pad:=SHELL if k=="shell" else FRUIT
			c.draw_rect(pad,DARK.lightened(.1))
			c.draw_rect(pad,STEEL if not slots[k].is_empty() else TRIM,false,1.2)
			if slots[k].is_empty():c._words("真空原瓶" if k=="shell" else "冬灯梨",int(pad.position.x),int(pad.get_center().y)+5,int(pad.size.x),13,CREAM)
		c._tag(SWITCH,"压签封存",Color("#6b5132") if slots.shell!="" and slots.fruit!="" else Color("#3e4544"),"amber_seal")
		return
	var status:String=p.status
	if status=="mature":
		c._words("成熟 · 拖原瓶入仓",679,400,139,13,GOLD)
		c._words("#%s · 未领取"%p.vessel_uid.right(3),679,425,135,12,CREAM)
		c.draw_rect(OUTPUT,Color("#574232"),false,1.3)
		return
	var state:="封存中 · 剩 %d 晨"%p.remaining if status=="sealed" else ("已经领取" if status=="claimed" else "原瓶已交割")
	c._words(state,687,413,234,16,GOLD if status=="sealed" else CREAM)
	if status=="sold" and p.get("can_file",false):
		var label:="File first sale" if c.shop._launch_english() else "首批归档 · 腾架"
		c._words("#%s · 已收 %d C"%[str(p.vessel_uid).right(3),int(p.sale.credits)],687,432,234,12,STEEL)
		c._tag(SWITCH,label,Color("#66593a"),"amber_file")
	else:
		c._words("原瓶 #"+str(p.vessel_uid).right(3),687,440,234,12,STEEL)

func draw_bottle(c,p:Vector2,angle:float=0.0)->void:
	c.draw_set_transform(p,angle)
	c.draw_rect(Rect2(-13,-20,26,36),Color("#374843"))
	c.draw_rect(Rect2(-10,-18,20,32),Color("#946238"))
	c.draw_rect(Rect2(-8,-26,16,10),Color("#75918a"))
	c.draw_rect(Rect2(-10,-7,20,12),Color("#c48746"))
	c.draw_colored_polygon(PackedVector2Array([Vector2(0,-5),Vector2(6,0),Vector2(0,5),Vector2(-6,0)]),Color("#f8da81"))
	c.draw_set_transform(Vector2.ZERO)

func draw_cap(c)->void:
	if not shown(c) or job(c).get("status")!="mature":return
	if carrying:
		if c.GRID.has_point(c.cursor):
			c.draw_rect(preview(c,c.cursor).intersection(c.GRID).grow(-2),Color("#51d2b466") if fits_preview(c,c.cursor) else Color("#df725b99"))
		draw_bottle(c,c.cursor,float(turn)*PI*.5)
	else:draw_bottle(c,OUTPUT.get_center()+Vector2(0,2))
