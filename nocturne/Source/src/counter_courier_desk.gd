extends Control
## A neutral temporary UI, no stamp authority or real-case reenactment.
## The independent Core visit owns the presented paper and all revision updates.
signal requested(verb:String,args:Dictionary)
const PAPER:=Rect2(20,34,120,63)
const TRAY:=Rect2(162,28,143,70)
const PASS:=Rect2(26,109,122,31)
const TAB:=Rect2(168,109,139,31)
const INK:=Color("#15282b")
const GOLD:=Color("#eddca3")
const TEAL:=Color("#86caba")
var face:Font
var card:Dictionary={}
var held:=false
var show_copy:=false
var press:=""
var mouse:=Vector2.ZERO

func present(v:Dictionary,f:Font)->void:
	card=v.duplicate(true)
	face=f
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	queue_redraw()

func _line(s:String,x:float,y:float,c:Color=GOLD,n:int=14)->void:
	if face:draw_string(face,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,n,c)

func _cell(r:Rect2,c:Color=INK)->void:
	draw_rect(r,c)
	draw_rect(r,Color("#698c77"),false,2)

func _paper(r:Rect2)->void:
	draw_rect(Rect2(r.position+Vector2(3,4),r.size),Color("#10151c"))
	draw_rect(r,Color("#e4d5ae"))
	draw_rect(r,Color("#543f34"),false,2)
	var p:=r.position
	for i in range(3):
		draw_line(p+Vector2(11,33+i*6),p+Vector2(67,33+i*6),Color("#86765f"),1.4)
	_line("留存联",p.x+11,p.y+21,Color("#463a2e"),15)
	draw_rect(Rect2(p+Vector2(r.size.x-25,32),Vector2(11,10)),Color("#754951"),false,2)

func _draw()->void:
	if face==null or card.is_empty():return
	if card.state=="available":
		_cell(TAB,Color("#254646"))
		_line("档社来访 · 可邀入",TAB.position.x+8,TAB.position.y+21,TEAL)
		return
	if card.state=="returned":return
	if card.state=="kept" and not show_copy:
		_cell(TAB,Color("#254646"))
		_line("已暂存 · 查看原联",TAB.position.x+8,TAB.position.y+21,TEAL)
		return
	draw_rect(Rect2(1,2,326,153),INK)
	_line("回潮档社 / B-17 值班板",19,22,TEAL)
	if card.state=="waiting":
		_cell(TRAY,Color("#243e3a"))
		if not held:_paper(PAPER)
		else:_paper(Rect2(mouse-Vector2(45,25),Vector2(110,58)))
		_line("放入留存槽",TRAY.position.x+24,TRAY.position.y+43,TEAL)
		_cell(PASS)
		_line("礼貌谢绝",PASS.position.x+16,PASS.position.y+22,GOLD)
	else:
		_paper(Rect2(25,34,106,61))
		_line(str(card.uid),146,60,GOLD,12)
		_line("暂存 · 原属档社 · 0 C",146,82,TEAL,13)
		_cell(TAB)
		_line("合上纸夹",TAB.position.x+17,TAB.position.y+21,TEAL)

func handles(p:Vector2)->bool:
	return (card.get("state")=="waiting" and (PAPER.has_point(p) or TRAY.has_point(p) or PASS.has_point(p))) or (card.get("state") in ["available","kept"] and TAB.has_point(p))

func _target(p:Vector2)->String:
	match card.get("state"):
		"available":
			if TAB.has_point(p):return "enter"
		"kept":
			if TAB.has_point(p):return "inspect"
		"waiting":
			if PASS.has_point(p):return "refuse"
	return ""

func pointer(e:InputEvent)->bool:
	if card.is_empty() or card.get("state")=="returned":return false
	if not (e is InputEventMouseMotion or e is InputEventMouseButton):return false
	mouse=e.position
	if e is InputEventMouseMotion:
		if held:queue_redraw()
		return held
	if e.button_index!=MOUSE_BUTTON_LEFT:return false
	var args={"visit":str(card.visit_id),"uid":str(card.uid),"dispatch":str(card.id)}
	if e.pressed:
		press=_target(mouse)
		if card.state=="waiting" and PAPER.has_point(mouse):
			held=true
			queue_redraw()
		return held or press!=""
	if held:
		held=false
		queue_redraw()
		if TRAY.has_point(mouse):
			args["slot"]="paper_b17"
			requested.emit("courier_receive",args)
		return true
	var chosen:=press
	press=""
	if chosen=="":return false
	if _target(mouse)!=chosen:return true
	match chosen:
		"enter":requested.emit("courier_enter",args)
		"refuse":requested.emit("courier_refuse",args)
		"inspect":
			show_copy=not show_copy
			queue_redraw()
	return true
