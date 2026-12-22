extends Control
## A read-only rendering of the actual Second Bottle authority, plus scoped inputs.
## The offer cannot reveal evidence, money or an invitation that Core has not exposed.
signal close_requested
signal command_requested(verb:String,args:Dictionary)

const DARK:=Color("#15252c")
const CASE:=Color("#20373b")
const WELL:=Color("#10282f")
const LINE:=Color("#537778")
const PAPER:=Color("#e0e6d4")
const QUIET:=Color("#a8bbb4")
const AMBER:=Color("#f5cf92")
const AQUA:=Color("#a0e0cf")
const RED:=Color("#ffad91")
const ERROR_TEXT:={
	"STALE":"柜台记录已更新；原请求未执行。",
	"VISIT_MISSING_UNIT":"原件不在本店仓内。本次不报号、不转移、不收款。",
	"VISIT_ACTUAL":"须等对方实际到窗再办理。没有发邀约或收款。",
	"VISIT_ORDER":"须按次序核对真实工单；本次未执行。",
	"VISIT_WRONG_UNIT":"不是本单指定的原件，没有交割。",
	"VISIT_WRONG_ITEM":"不是本单指定的原件，没有交割。",
	"SECOND_NO_BOTTLES":"两张原件须仍在本店；没有通知、转移或收费。",
	"SECOND_OPTIONAL":"先结束原有的普通来访，再自愿接待新核对。",
	"SECOND_BOTTLE_MISSING":"至少一瓶已不在现有仓内；没有联络、交付或收款。",
	"SECOND_BOTTLE_STALE":"现场或产权记录已更新；没有动账。",
	"SECOND_BOTTLE_UNREADY":"现场尚未具备这次复核条件；没有激活后果。",
	"SECOND_BOTTLE_NOT_READY":"实际复核尚未就绪；没有激活后果。",
	"SECOND_BOTTLE_VISIT":"这不是本章已到柜台的实际来访。",
	"SECOND_BOTTLE_PROOF":"不能证明两条不同工单的在仓原件。",
	"SECOND_BOTTLE_WINDOW":"不在办理期限内。",
	"NO_CASH":"现金不足，本次没有付款。",
	"ALREADY_SCANNED":"本件已鉴定，不重复收费。",
	"WRONG_ITEM":"这不是本单签收的那件原水，未交割。",
	"NO_ITEM":"所选原件不在当前库存，未交割。"
}

var d:Dictionary={}
var live_kind:=""
var day:=0
var font_:Font
var outline:Control
var choice_a:=""
var choice_b:=""
var status_text:=""
var negative:=false
var focus_hint:=""
var draw_icon:Callable
var owning:Dictionary={}
var actual:Dictionary={}
var accept_invite:Dictionary={}
var revoke_invite:Dictionary={}
var defer_invite:Dictionary={}
var invitation_seen:=false
var invitation_state:=""
var appointment_open:=false
var workshop_available:=false
var contract_available:=false
var material_mode:=false
var material_control:Dictionary={}
var collect_control:Dictionary={}
var chosen_parts:Dictionary={"substrate_pod":"","bud_kernel":""}
var buyer_quote:=-1
var scan_cost:=0
var current_ticket:=""
var initial_focus:=false

func _ready() -> void:
	name="SecondBottleBoard"
	custom_minimum_size=Vector2(932,454)
	size=custom_minimum_size
	mouse_filter=Control.MOUSE_FILTER_STOP
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	clip_contents=true

func forget() -> void:
	choice_a=""
	choice_b=""
	current_ticket=""
	live_kind=""
	d={}
	actual={}
	owning={}
	status_text=""
	negative=false
	material_mode=false
	chosen_parts={"substrate_pod":"","bud_kernel":""}

func present(view_:Dictionary,c:Dictionary,opening:bool=false,feedback:String="",denial:bool=false) -> void:
	d=view_.duplicate(true)
	actual=c.get("visit",{}).duplicate(true)
	day=int(c.get("day",0))
	font_=c.get("font") as Font
	if not font_: font_=ThemeDB.fallback_font
	draw_icon=c.get("icon",Callable())
	buyer_quote=int(c.get("quote",-1))
	scan_cost=int(c.get("scan_fee",0))
	accept_invite=c.get("invite",{}).duplicate(true)
	revoke_invite=c.get("revoke",{}).duplicate(true)
	defer_invite=c.get("defer",{}).duplicate(true)
	invitation_seen=bool(c.get("invitation_seen",false))
	invitation_state=str(c.get("invitation_state",""))
	appointment_open=bool(c.get("appointment_open",false))
	workshop_available=bool(c.get("workshop",false))
	contract_available=bool(c.get("contract",false))
	material_control=c.get("material_control",{}).duplicate(true)
	collect_control=c.get("collect_control",{}).duplicate(true)
	if not workshop_available or opening: material_mode=false
	owning={}
	for it in c.get("items",[]): owning[str(it.get("uid",""))]=it.duplicate()
	live_kind=str(actual.get("second_bottle",""))
	var scope:=str(actual.get("ticket","")) if live_kind in ["review","buyer"] else ""
	if current_ticket!=scope:
		status_text=""
		negative=false
	current_ticket=scope
	if opening:
		status_text=""
		negative=false
		focus_hint="BottleClose"
	if not feedback.is_empty():
		status_text=feedback
		negative=denial
	_redraw()

func _uid(x:Variant) -> String:
	if x is Dictionary: return str(x.get("uid",""))
	return str(x) if x is String else ""

func _known(uid:String) -> Dictionary:
	for row in d.get("source_rows",[]):
		if str(row.get("uid",""))==uid: return row.duplicate()
	return {}

func _issued() -> bool:
	return not str(d.get("review_ticket","")).is_empty() or not _uid(d.get("a","")).is_empty()

func _db_case() -> String: return str(d.get("status",""))
func _clock(x:int) -> String: return "第 %d 天"%x if x>0 else "—"
func _slug(uid:String) -> String: return uid.replace(":","_").replace(".","_").replace("/","_").replace("@","_")

func _opt(role:String,uid:String) -> void:
	if role=="a":
		choice_a=uid
		if not _matching(choice_a,choice_b): choice_b=""
	else: choice_b=uid
	status_text=""
	negative=false
	focus_hint="BottlePick"+role.to_upper()+"_"+_slug(uid)
	_redraw()

func _matching(a:String,b:String) -> bool:
	if a.is_empty() or b.is_empty() or a==b:return false
	for candidate in d.get("a_candidates",[]):
		if str(candidate.get("uid",""))==a: return b in candidate.get("matching_b",[])
	return false

func _choose_materials(on:bool) -> void:
	material_mode=on
	focus_hint="BottleQueueExactB" if on else "BottlePrepareUseB"
	_redraw()

func _take_part(def:String,uid:String) -> void:
	chosen_parts[def]=uid
	focus_hint="BottleMaterial_"+def+"_"+_slug(uid)
	_redraw()

func _qualifying_material(uid:String,def:String) -> bool:
	var item:Dictionary=owning.get(uid,{})
	return item.get("def","")==def and bool(item.get("scanned",false)) and item.get("authenticity","")=="真品" and not bool(item.get("reserved",false))

func _send(verb:String,args:Dictionary) -> void:
	match verb:
		"visit_respond":
			match args.get("choice",""):
				"inspect": focus_hint="BottleChoosePrivate"
				"archive": focus_hint="BottleConsequence"
				"forward","keep": focus_hint="BottleDue"
		"second_bottle_request": focus_hint="BottleDue"
		"visit_rsvp": focus_hint="BottleDue"
		"trade": focus_hint="BottleConsequence"
		"scan": focus_hint="BottleTrade" if live_kind=="buyer" else "BottlePrepareUseB"
		"ind_queue","ind_collect": focus_hint="BottleConsequence"
	command_requested.emit(verb,args)

func _style(fill:Color,e:Color,w:int=1) -> StyleBoxFlat:
	var s:=StyleBoxFlat.new()
	s.bg_color=fill
	s.border_color=e
	s.set_border_width_all(w)
	s.content_margin_left=7
	s.content_margin_right=7
	return s

func _pane(host:Control,r:Rect2,bg:Color,edge:Color=LINE) -> Panel:
	var p:=Panel.new()
	p.position=r.position
	p.size=r.size
	p.mouse_filter=Control.MOUSE_FILTER_IGNORE
	p.add_theme_stylebox_override("panel",_style(bg,edge))
	host.add_child(p)
	return p

func _measured(words:String,width:float,px:int) -> String:
	var out:Array[String]=[]
	var row:=""
	for c in words:
		if c=="\r":continue
		if c=="\n":
			out.append(row); row=""; continue
		if not row.is_empty() and font_.get_string_size(row+c,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x>width:
			if c in "，。；：！？）》】" and row.length()>1:
				out.append(row.left(row.length()-1)); row=row.right(1)
			else:
				out.append(row); row=""
		row+=c
	if not row.is_empty():out.append(row)
	return "\n".join(out)

func _label(where:Control,id:String,txt:String,r:Rect2,px:int,col:Color=PAPER,fold:bool=false) -> Label:
	var l:=Label.new()
	l.name=id
	l.text=_measured(txt,r.size.x-3,px) if fold else txt
	l.position=r.position
	l.size=r.size
	l.clip_text=true
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.add_theme_font_override("font",font_)
	l.add_theme_font_size_override("font_size",px)
	l.add_theme_color_override("font_color",col)
	where.add_child(l)
	return l

func _button(where:Control,id:String,txt:String,r:Rect2,cb:Callable,off:bool=false,primary:bool=false,tip:String="")->Button:
	var b:=Button.new()
	b.name=id
	b.text=txt
	b.tooltip_text=txt if tip.is_empty() else tip
	b.accessibility_name=b.tooltip_text
	b.position=r.position
	b.size=r.size
	b.clip_text=true
	b.disabled=off
	b.add_theme_font_override("font",font_)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",AMBER if primary else PAPER)
	b.add_theme_color_override("font_disabled_color",QUIET)
	b.add_theme_stylebox_override("normal",_style(Color("#374a3d") if primary else WELL,AMBER if primary else LINE))
	b.add_theme_stylebox_override("hover",_style(Color("#386058"),AQUA))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,AMBER,2))
	b.add_theme_stylebox_override("pressed",_style(Color("#3a544a"),AMBER))
	b.add_theme_stylebox_override("disabled",_style(Color("#243639"),Color("#516367")))
	b.pressed.connect(cb)
	where.add_child(b)
	return b

func _focus_current() -> String:
	var n:=get_viewport().gui_get_focus_owner()
	return str(n.name) if is_instance_valid(n) and is_ancestor_of(n) else ""

func _redraw() -> void:
	if not is_inside_tree():return
	var previous:=focus_hint if not focus_hint.is_empty() else _focus_current()
	focus_hint=""
	if is_instance_valid(outline):
		outline.hide()
		outline.queue_free()
	outline=Control.new()
	outline.mouse_filter=Control.MOUSE_FILTER_IGNORE
	outline.size=size
	add_child(outline)
	var frame:=_pane(outline,Rect2(0,0,932,454),DARK,AMBER)
	_pane(frame,Rect2(1,1,930,73),Color("#2c4241"))
	_pane(frame,Rect2(3,4,6,66),AMBER,AMBER)
	_label(frame,"BottleTitle","水位线 · 第二瓶",Rect2(17,4,679,34),24,AMBER)
	var speaker:="来访待核实" if live_kind=="review" else ("邱麻实际到柜" if live_kind=="buyer" else "本店复核簿")
	_label(frame,"BottleHeader",speaker+"   ·   第 %d 天"%day,Rect2(18,43,612,23),14,AQUA)
	_button(frame,"BottleClose","返回柜台",Rect2(773,16,142,37),func()->void: close_requested.emit(),false,true)
	var left:=_pane(frame,Rect2(12,85,447,177),CASE,AMBER)
	var right:=_pane(frame,Rect2(473,85,447,177),CASE,AQUA)
	var lower:=_pane(frame,Rect2(12,271,908,136),WELL)
	var scheduling:=bool(d.get("eligible",false)) and not _issued() and live_kind.is_empty()
	var seen:=int(d.get("seen_day",0))>0
	if material_mode:
		_materials(left,right,lower)
	else:
		_proof(left,true,scheduling,seen)
		_proof(right,false,scheduling,seen)
		_actions(lower,scheduling,seen)
	_pane(frame,Rect2(12,416,908,1),LINE,LINE)
	var guide:="Tab 切换 · 回车选择 · Esc 返回。查看不确认、也不动账。"
	_label(frame,"BottleStatus",status_text if not status_text.is_empty() else guide,Rect2(18,422,896,24),13,RED if negative else AQUA)
	if not previous.is_empty():
		var target:=outline.find_child(previous,true,false) as Button
		if not is_instance_valid(target) or target.disabled: target=outline.find_child("BottleClose",true,false) as Button
		if is_instance_valid(target): target.grab_focus.call_deferred()

func _proof(p:Control,a_side:bool,planning:bool,seen:bool)->void:
	var suffix:="A" if a_side else "B"
	var role:=suffix.to_lower()
	var ink:=AMBER if a_side else AQUA
	_label(p,"BottleProof"+suffix,"第一瓶 · 器材实产原签" if a_side else "第二瓶 · 另一工单原件",Rect2(14,7,420,28),18,ink)
	if planning:
		_label(p,"BottleSelectHint"+suffix,"选择实际已领原件 · 此时还未阅件或承诺。",Rect2(14,38,416,24),13,QUIET)
		var scroll:=ScrollContainer.new()
		scroll.position=Vector2(11,67)
		scroll.size=Vector2(425,102)
		scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
		scroll.follow_focus=true
		p.add_child(scroll)
		var list:=VBoxContainer.new()
		list.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		list.add_theme_constant_override("separation",5)
		scroll.add_child(list)
		var selected_uid:=choice_a if a_side else choice_b
		var picked_other:=choice_b if a_side else choice_a
		for entry in d.get("source_rows",[]):
			if str(entry.get("role",""))!=role:continue
			var id:=str(entry.get("uid",""))
			var label:=id+"  ·  工单 "+str(entry.get("job","—"))+"  ·  "+_clock(int(entry.get("day",0)))
			var off:=not bool(entry.get("owned",false)) or id==picked_other or (not a_side and not choice_a.is_empty() and not _matching(choice_a,id))
			var btn:=_button(list,"BottlePick"+suffix+"_"+_slug(id),label,Rect2(0,0,409,39),_opt.bind(role,id),off,selected_uid==id)
			btn.custom_minimum_size.y=39
		return
	_pane(p,Rect2(14,41,418,1),LINE,LINE)
	if not seen:
		_label(p,"BottleUid"+suffix,"未现场核对",Rect2(14,62,417,32),19,QUIET)
		_label(p,"BottleCustody"+suffix,"证据记录只在实际阅件后打开。",Rect2(14,109,417,28),14,QUIET)
		return
	var value:Variant=d.get(role,"")
	var uid:=_uid(value)
	var item:=_known(uid)
	if value is Dictionary: item.merge(value,true)
	var exists:=owning.has(uid)
	var current_view:Dictionary=owning.get(uid,{})
	if draw_icon.is_valid() and not uid.is_empty(): draw_icon.call(p,"cleansed_water",13.0,65.0,52)
	_label(p,"BottleUid"+suffix,("实物 "+uid) if not uid.is_empty() else "无可核实的实物编号",Rect2(76,52,355,29),20,ink)
	_label(p,"BottleJob"+suffix,"工单 "+str(item.get("job","—"))+"   ·   实领 "+_clock(int(item.get("day",0))),Rect2(76,86,350,26),15,PAPER)
	_label(p,"BottleCustody"+suffix,("本店在仓" if exists else "当前不在本店仓内")+(" · 见普通鉴定记录" if exists and bool(current_view.get("scanned",false)) else ""),
		Rect2(76,115,350,25),14,AQUA if exists else RED)
	var note:=str(item.get("label",""))
	_label(p,"BottleRole"+suffix,note if not note.is_empty() else "此栏只列已能核实的来件凭证。",Rect2(76,145,352,23),12,QUIET)

func _actions(p:Control,planning:bool,seen:bool) -> void:
	if planning:
		_label(p,"BottleConsequence","自愿申请复核",Rect2(14,5,880,28),18,AMBER)
		_label(p,"BottleDue","先选两件不同的在仓实物。申请不联络邱麻、不收钱，也不保证后来成交。",Rect2(14,38,880,27),14,PAPER)
		var ready:=_matching(choice_a,choice_b) and bool(_known(choice_a).get("owned",false)) and bool(_known(choice_b).get("owned",false))
		_button(p,"BottleRequest","申请安梓复核  ·  不动账",Rect2(14,78,332,40),_send.bind("second_bottle_request",{"a_uid":choice_a,"b_uid":choice_b}),not ready,true)
		return
	if live_kind=="review":
		_label(p,"BottleConsequence","安梓实际到柜",Rect2(14,5,880,27),18,AMBER)
		if not seen:
			_label(p,"BottleDue","先阅原件记录。阅读不报名、不承诺交付，也不表示两瓶都还在店里。",Rect2(14,38,880,26),14,PAPER)
			_button(p,"BottleInspect","阅件并核对原单",Rect2(14,78,317,40),_send.bind("visit_respond",{"id":current_ticket,"choice":"inspect"}),false,true)
			return
		_label(p,"BottleDue","只可自愿指认第一瓶。另一条路不向任何人报号，也不锁定这两件货。",Rect2(14,37,880,27),14,PAPER)
		var permitted:=bool(d.get("choices_ready",false))
		_button(p,"BottleChooseContact","仅向邱麻报第一瓶",Rect2(14,75,274,43),_send.bind("visit_respond",{"id":current_ticket,"choice":"forward"}),not permitted,true)
		_button(p,"BottleChoosePrivate","两瓶留店，不报给任何人",Rect2(300,75,300,43),_send.bind("visit_respond",{"id":current_ticket,"choice":"keep"}),not permitted)
		if bool(d.get("archive_available",false)):_button(p,"BottleArchiveOnly","只存已发生的记录",Rect2(612,75,277,43),_send.bind("visit_respond",{"id":current_ticket,"choice":"archive"}))
		elif not permitted:_label(p,"BottleChoiceUnavailable","两瓶未能同时通过当前仓格核对；不能联络或作实物承诺。",Rect2(612,69,277,52),13,RED,true)
		return
	if live_kind=="buyer":
		var target:=_uid(d.get("transfer_uid",d.get("a","")))
		var unit:Dictionary=owning.get(target,{})
		var has_item:=not unit.is_empty()
		var checked:=bool(unit.get("scanned",false))
		_label(p,"BottleConsequence","邱麻只签实际原单上的第一瓶",Rect2(14,5,880,28),18,AMBER)
		var message:="原单 "+target+"；第二瓶不参与这笔交割。"
		if not has_item: message="第一瓶已不在仓，本次没有可签收的替代物。"
		_label(p,"BottleDue",message,Rect2(14,38,880,26),14,AQUA if has_item else RED)
		_button(p,"BottleScan","按正常方式鉴定  ·  %d C"%scan_cost,Rect2(14,78,312,40),_send.bind("scan",{"uid":target}),not has_item or checked)
		var line:="尚无可成交价" if buyer_quote<0 else "按原件交割  ·  收 %d C"%buyer_quote
		_button(p,"BottleTrade",line,Rect2(342,78,374,40),_send.bind("trade",{"uid":target}),not has_item or not checked or buyer_quote<0,true)
		return
	var status_code:=_db_case()
	var review_due:=int(d.get("review_due",0))
	var invited_due:=int(d.get("transfer_due",0))
	var output:=str(d.get("output_uid",""))
	var work:=str(d.get("keep_job",""))
	var paid:=int(d.get("paid",0))
	var message_title:="复核簿"
	var message_body:="本页没有可办理的新事项。"
	if not output.is_empty():
		message_title="第二瓶已实际投入本店工序"
		message_body="原工单 "+work+" 已关联实领产物 "+output+"。不计为邱麻签收。"
	elif not work.is_empty():
		message_title="第二瓶已进入本店工序"
		message_body="实际工单 "+work+"；还没有实领产物，不计加工完结。"
	elif paid>0:
		message_title="第一瓶已实际签收"
		message_body="实际收款 %d C；第二瓶未参与这笔交割。"%paid
	elif not accept_invite.is_empty():
		message_title="私下邀约待确认 · 未成交"
		message_body="拟见邱麻 "+_clock(invited_due)+"。没有付钱、没交货，不代表你已答应成交。"
	elif invited_due>0 and invitation_seen and status_code not in ["expired","failed","missed","revoked","archive","archived","unavailable"]:
		message_title="已确认到店 · 未成交" if invitation_state=="ready" else "仅第一瓶的私下邀约 · 未成交"
		message_body="安排见面日 "+_clock(invited_due)+"。真实遇到买家并核对原件后才可交割。"
	elif status_code in ["kept","private","keep"]:
		message_title="本店留存 · 未对外报号"
		message_body="没有成交或邀约。第二瓶仍按实际库存处理；只有真实工序有产出后才显示结果。"
	elif status_code in ["expired","failed","missed","revoked","archive","archived","unavailable"]:
		message_title="只留已经发生的记录"
		message_body="未完成的手续不能算成交、不能声称此刻仍持有实物。"
	elif status_code=="forwarded":
		message_title="已记录限定同意 · 尚未成交"
		message_body="只涉及第一瓶；待实际下一班来客簿发布后再决定是否赴约。"
	elif review_due>0 and not seen:
		message_title="复核申请已登记 · 尚未阅件"
		message_body="预计安梓 "+_clock(review_due)+" 到柜。还没有核对实物，也没有联系任何买主。"
	_label(p,"BottleConsequence",message_title,Rect2(14,5,880,28),18,AMBER)
	_label(p,"BottleDue",message_body,Rect2(14,42,880,30),14,PAPER,true)
	if not accept_invite.is_empty(): _button(p,"BottleFollowup","确认邱麻到店  ·  不成交" if appointment_open else "开门后才能确认到店",Rect2(14,81,290,39),
		_send.bind(str(accept_invite.action),accept_invite.get("args",{})),not appointment_open,true)
	if not defer_invite.is_empty(): _button(p,"BottleDefer","顺延一班  ·  不成交" if appointment_open else "开门后可办理顺延",Rect2(318,81,258,39),
		_send.bind(str(defer_invite.action),defer_invite.get("args",{})),not appointment_open)
	if not revoke_invite.is_empty(): _button(p,"BottleWithdraw","撤回未成交的安排" if appointment_open else "开门后可撤回",Rect2(590,81,297,39),
		_send.bind(str(revoke_invite.action),revoke_invite.get("args",{})),not appointment_open)

	if workshop_available:
		_button(p,"BottlePrepareUseB","核对第二瓶的实际用料",Rect2(14,81,295,39),_choose_materials.bind(true),false,true)
		_button(p,"BottleWorkshop","查看工位与来料供应",Rect2(320,81,267,39),_send.bind("bottle_view_workshop",{}))
	if contract_available: _button(p,"BottleExistingContract","查看当日洁水单",Rect2(600,81,286,39),_send.bind("bottle_view_contract",{}))
	if not collect_control.is_empty():_button(p,"BottleCollectOutput","领取这单实际产物",Rect2(14,81,351,39),
		_send.bind("ind_collect",collect_control.get("args",{})),false,true)

func _materials(left:Control,right:Control,lower:Control) -> void:
	var b_uid:=_uid(d.get("b",""))
	var ok_b:=_qualifying_material(b_uid,"cleansed_water")
	var have_b:=owning.has(b_uid)
	_label(left,"BottleMaterialHeading","第二瓶 · 固定原件",Rect2(14,7,418,28),18,AQUA)
	_label(left,"BottleUseBUid","实物 "+b_uid,Rect2(15,44,414,24),18,PAPER)
	_label(left,"BottleUBCustody","只交第二瓶于本店工位，不用第一瓶顶替。",Rect2(15,74,414,22),13,AQUA)
	if have_b and not bool(owning[b_uid].get("scanned",false)):
		_button(left,"BottleScanB","普通鉴定第二瓶  ·  %d C"%scan_cost,Rect2(15,112,415,36),
			_send.bind("scan",{"uid":b_uid}),false,true)
	else:
		_label(left,"BottleMaterialReady","已普通鉴定，可作为本次原料。" if ok_b else "当前原件不能入料。",Rect2(15,112,414,29),14,AQUA if ok_b else RED)
	_label(right,"BottleSiblings","另外两项实际用料",Rect2(14,7,417,28),18,AMBER)
	var sc:=ScrollContainer.new()
	sc.position=Vector2(11,45)
	sc.size=Vector2(424,124)
	sc.follow_focus=true
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	right.add_child(sc)
	var c:=VBoxContainer.new()
	c.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	c.add_theme_constant_override("separation",4)
	sc.add_child(c)
	for def in ["substrate_pod","bud_kernel"]:
		var present_here:=false
		for iid in owning:
			if not _qualifying_material(str(iid),def):continue
			var it:Dictionary=owning[iid]
			present_here=true
			var button:=_button(c,"BottleMaterial_"+def+"_"+_slug(str(iid)),str(it.get("name",def))+"  ·  "+str(iid),
				Rect2(0,0,407,38),_take_part.bind(def,str(iid)),false,chosen_parts.get(def,"")==iid)
			button.custom_minimum_size.y=38
		if not present_here:
			var note:="暂无可用灰培樽，备货后完成普通鉴定。" if def=="substrate_pod" else "暂无可用拾光种芯，备货后完成普通鉴定。"
			var hint:=Label.new()
			hint.text=note
			hint.add_theme_font_override("font",font_)
			hint.add_theme_font_size_override("font_size",13)
			hint.add_theme_color_override("font_color",QUIET)
			c.add_child(hint)
	_label(lower,"BottleMaterialSummary","普通织光穗栽培。要安装温室、核验三项实际入料，再用本店流程排产。",Rect2(14,7,877,27),15,AMBER)
	_label(lower,"BottleMaterialChosen","来料编号 "+str(chosen_parts.substrate_pod)+" / "+str(chosen_parts.bud_kernel),Rect2(14,41,878,23),13,PAPER)
	var prepared:=ok_b and _qualifying_material(str(chosen_parts.substrate_pod),"substrate_pod") and _qualifying_material(str(chosen_parts.bud_kernel),"bud_kernel")
	var available:=not material_control.is_empty() and not bool(material_control.get("disabled",true))
	var cost_note:=str(material_control.get("label","该工位暂不能排产"))
	_button(lower,"BottleQueueExactB","用第二瓶：确认"+cost_note,Rect2(14,78,359,39),
		_send.bind("ind_queue",{"rig":"cultivator","recipe":"canopy_crop","input_uids":[b_uid,chosen_parts.substrate_pod,chosen_parts.bud_kernel]}),not prepared or not available,true)
	_button(lower,"BottleWorkshop","用普通工位补齐来料",Rect2(386,78,251,39),_send.bind("bottle_view_workshop",{}))
	_button(lower,"BottleMaterialsBack","回复核簿",Rect2(648,78,240,39),_choose_materials.bind(false))

