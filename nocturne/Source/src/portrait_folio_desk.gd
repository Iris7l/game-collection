extends Control
## Pure physical preview using FolioR's project-original, fictional marks.
## Only the explicit sealed report sends a command to the host.
signal submitted(args:Dictionary)
signal amended(args:Dictionary)
const SHEET=preload("res://assets/dossier_r/tabletop_folio.svg")
const SLIP=preload("res://assets/dossier_r/waypoint_slip.svg")
const RECORDS={
	"record_chenlu":preload("res://assets/dossier_r/record_chenlu.svg"),
	"record_linyu":preload("res://assets/dossier_r/record_linyu.svg"),
	"record_shenlan":preload("res://assets/dossier_r/record_shenlan.svg")
}
const CARDS=["record_chenlu","record_linyu","record_shenlan"]
const MARKS=["楔扣 / C-2","楔扣 / K-4","圆扣 / C-2"]
const COLLAR:=Rect2(47,126,28,28)
const WAYPOINT:=Rect2(80,128,39,22)
const TILE:=Rect2(514,246,111,67)
const SEAT:=Rect2(688,241,136,72)
const DRAFT:=Rect2(531,334,144,37)
const SUBMIT:=Rect2(690,334,144,37)
const BACK_TO_MARKED:=Rect2(513,280,145,32)
const NON_MATCHING:=Rect2(670,280,167,32)
const INK:=Color("#16282f")
const PAPER:=Color("#dbca9f")
const GOLD:=Color("#ffe2a0")
const SEA:=Color("#93d9ca")
var spec:Dictionary={}
var face:Font
var english:=false
var focus:=-1
var lifted:=false
var mounted:=false
var draft:=false
var correction_choice:=""
var pressed:=""
var cursor:=Vector2.ZERO

func present(v:Dictionary,font:Font,en:=false)->void:
	spec=v.duplicate(true)
	face=font
	english=en
	mouse_filter=Control.MOUSE_FILTER_STOP
	queue_redraw()

func _line(s:String,x:float,y:float,t:Color=GOLD,pixels:int=16)->void:
	if face:draw_string(face,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels,t)

func _rect(r:Rect2,style:Color=INK)->void:
	draw_rect(r,style)
	draw_rect(r,Color("#c8a879"),false,2)

func _card_rect(i:int)->Rect2:
	return Rect2(27+149*i,73,131,141)

func _tag(r:Rect2,s:String,enabled:bool)->void:
	_rect(r,Color("#284a47") if enabled else Color("#253337"))
	_line(s,r.position.x+8,r.position.y+24,SEA if enabled else Color("#869698"),14)

func _subject()->Dictionary:
	return spec.get("current",{})

func _writable()->bool:
	var s:=_subject()
	return not s.is_empty() and s.status=="unfiled"

func _correctable()->bool:
	return bool(_subject().get("can_correct",false))

func _receipt_label(row:Dictionary)->String:
	var tmp:=("Original receipt: " if english else "原回执号：")+str(row.first_receipt)
	if face!=null and face.get_string_size(tmp,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x>size.x-522:
		return "Full receipt number does not fit." if english else "原回执号过长，保留上方案号。"
	return tmp

func _record_text(row:Dictionary,y:int)->void:
	_line(("Case " if english else "案号 ")+str(row.case_id),510,y,SEA,14)
	_line(("Original · Day %d · Filed as %s" if english else "原签 · 第 %d 日 · 误归 %s")%[int(row.first_day),str(row.first_cell)],510,y+29,PAPER,15)
	_line(("Reputation %+d stays on record." if english else "原信誉记录 %+d，不返还。")%int(row.first_delta),510,y+54,PAPER,13)
	if row.corrected:
		_line(("Amendment · Day %d · %s / Other slip" if english else "补正 · 第 %d 日 · %s / 非本联")%[int(row.correction_day),str(row.actual_waypoint)],510,y+82,SEA,14)
		_line("Original kept. No new fee." if english else "原签在前，补正追加；无重结费用。",510,y+108,PAPER,13)
	else:
		_line("Not amended. You need the live slip." if english else "尚未补正。原抄联离柜后不得补签。",510,y+82,PAPER,13)
	_line(_receipt_label(row),510,y+129,PAPER,12)

func _choice(r:Rect2,s:String,selected:bool)->void:
	# Both options are actionable. Only the separate submit button has a
	# disabled presentation when the player has not picked a placement.
	_tag(r,s,true)
	if selected:
		draw_rect(r.grow(-2),GOLD,false,2)
		draw_rect(Rect2(r.position+Vector2(6,r.size.y-5),Vector2(r.size.x-12,2)),GOLD)

func _clasp(v:String)->String:
	return "楔扣" if v=="wedge" else "圆扣"

func _draw()->void:
	if face==null:return
	draw_rect(Rect2(Vector2.ZERO,size),INK)
	draw_texture_rect(SHEET,Rect2(9,51,464,183),false,Color("#b9a98e"))
	_line("地方图样公告  /  已登记：楔扣 ＋ C-2",25,35)
	_line("旧册三张（不是当值对象）",27,63,GOLD,14)
	for i in range(CARDS.size()):
		var r:=_card_rect(i)
		_rect(r,Color("#3b4244") if i==focus else INK)
		draw_texture_rect(RECORDS[CARDS[i]],r.grow(-8),false)
		_line(MARKS[i],r.position.x+18,229,PAPER,14)
	_line("点一张旧照可放大原图两处标志；不提交任何报告。",26,260,SEA,13)
	if focus>=0:
		var tex:Texture2D=RECORDS[CARDS[focus]]
		texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
		draw_texture_rect_region(tex,Rect2(28,273,93,94),COLLAR)
		draw_texture_rect_region(tex,Rect2(138,279,145,78),WAYPOINT)
		_line(MARKS[focus],299,340,PAPER,15)
	var live:=_subject()
	var new_context:bool=live.has("record") or (live.is_empty() and not spec.get("history",[]).is_empty())
	_line("On duty / Current paper" if english and new_context else "当前柜窗 / 只读来客抄片",510,65,SEA)
	if live.is_empty():
		var old:Array=spec.get("history",[])
		if not old.is_empty():
			_line("Archived · Read-only. No guest is notified." if english else "已归档 · 只读，不通知来客。",510,101,SEA,16)
			_record_text(old[0],142)
			return
		_line("这位来客没有可签的纸片。",512,106,PAPER)
		_line("旧册仍可翻看；未提交，不记角色结果。",512,140,PAPER,14)
		return
	var img:Texture2D=RECORDS[live.picture]
	draw_texture_rect(img,Rect2(513,86,104,134),false)
	draw_texture_rect_region(img,Rect2(630,90,81,76),COLLAR)
	draw_texture_rect_region(img,Rect2(728,89,113,75),WAYPOINT)
	var marks:String=("Clasp: Wedge    Route: "+str(live.waypoint)) if english and new_context else "领扣："+_clasp(live.clasp)+"    路签："+str(live.waypoint)
	_line(marks,626,195,SEA,15 if english and new_context else 16)
	if _correctable():
		_line("Original misfiled as C-2. It stays on record." if english else "首签：误归 C-2 · 原档仍保留",512,244,SEA,15)
		_line("Check the route again. No reputation is restored." if english else "重核原联的路签。另签补正不退信誉。",512,267,PAPER,13)
		_choice(BACK_TO_MARKED,"C-2 / This slip" if english else "C-2 / 本联",correction_choice=="marked")
		_choice(NON_MATCHING,("%s / Other slip" if english else "%s / 非本联")%str(live.waypoint),correction_choice=="other")
		_tag(SUBMIT,"Add amendment" if english else "追加更正",not correction_choice.is_empty())
		return
	if live.has("record"):
		_record_text(live.record,226)
		return
	if not _writable():
		_line("已结案："+("同图样" if live.status=="matched" else "不同图样"),512,256,SEA,16)
		_line(str(live.receipt_id),510,287,PAPER,12)
		_line("没有代扣费用，不影响继续交易。",512,323,PAPER,14)
		return
	_rect(SEAT)
	_line("把来客抄片拖入这里",SEAT.position.x+8,SEAT.position.y+19,PAPER,12)
	if not lifted:
		draw_texture_rect(SLIP,(SEAT if mounted else TILE).grow(-7),false)
		_line(live.waypoint,(SEAT if mounted else TILE).position.x+40,(SEAT if mounted else TILE).position.y+59,INK,13)
	if lifted:draw_texture_rect(SLIP,Rect2(cursor-Vector2(42,36),Vector2(84,52)),false)
	_tag(DRAFT,"起草：同一图样",mounted and not draft)
	_tag(SUBMIT,"签交留单",draft)
	if mounted:_line("临时放好 · 翻看 / 返回不算提交。",512,232,GOLD,13)
	if draft:_line("本次只声明两个符号相合；尚未签交。",512,321,GOLD,13)

func _target(p:Vector2)->String:
	for i in range(CARDS.size()):
		if _card_rect(i).has_point(p):return "archive%d"%i
	if _correctable():
		if BACK_TO_MARKED.has_point(p):return "correction_marked"
		if NON_MATCHING.has_point(p):return "correction_other"
		if not correction_choice.is_empty() and SUBMIT.has_point(p):return "correction_send"
		return ""
	if not _writable():return ""
	if mounted and not draft and DRAFT.has_point(p):return "draft"
	if draft and SUBMIT.has_point(p):return "submit"
	return ""

func _gui_input(e:InputEvent)->void:
	if e is InputEventMouseMotion:
		cursor=e.position
		if lifted:queue_redraw()
		return
	if not e is InputEventMouseButton or e.button_index!=MOUSE_BUTTON_LEFT:return
	cursor=e.position
	accept_event()
	if e.pressed:
		pressed=_target(cursor)
		if _writable() and not mounted and TILE.has_point(cursor):
			lifted=true
			queue_redraw()
		return
	if lifted:
		lifted=false
		mounted=SEAT.has_point(cursor)
		queue_redraw()
		return
	var chosen:=pressed
	pressed=""
	if chosen=="" or _target(cursor)!=chosen:return
	if chosen.begins_with("archive"):
		focus=int(chosen.trim_prefix("archive"))
	elif chosen=="draft":
		draft=true
	elif chosen=="correction_marked":
		correction_choice="marked"
	elif chosen=="correction_other":
		correction_choice="other"
	elif chosen=="correction_send":
		var current:=_subject()
		var other:=correction_choice=="other"
		amended.emit({"case_id":current.case_id,"visit_id":current.visit_id,"token_id":current.token_id,"subject_id":current.subject_id,
			"waypoint":current.waypoint if other else spec.pattern.waypoint,"basis":"not_this_folio" if other else "marked_folio"})
	elif chosen=="submit":
		var l:=_subject().duplicate(true)
		l["basis"]="marked_folio"
		submitted.emit(l)
	queue_redraw()
