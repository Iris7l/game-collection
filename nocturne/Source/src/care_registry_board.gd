extends Control
## Private projection of authentic paid feed, actual enclosure + resident, and actual dawn.
## Every mutating button is a typed request to Shop/Core. Opening native care is navigation only.
signal close_requested
signal native_care_requested(uid:String,enclosure:String)
signal command_requested(verb:String,args:Dictionary)

const PAPER:=Color("#213635")
const FLOOR:=Color("#111f24")
const WASH:=Color("#182d30")
const EDGE:=Color("#52716f")
const LIGHT:=Color("#e7e1cc")
const MUTED:=Color("#afc1b8")
const AMBER:=Color("#efc484")
const CYAN:=Color("#a9e1d2")
const RED:=Color("#f4ac95")
const GREEN:=Color("#aee2b1")
const WIDTH:=932
const HEIGHT:=454
var _doc:Dictionary={}
var _ctx:Dictionary={}
var _font:Font
var _lang:="zh_CN"
var _pane:Control
var _receipt:=""
var _uid:=""
var _home:=""
var _history:=false
var _history_id:=""
var _first:=true
var _focus_name:=""

func _ready()->void:
	name="CleanLampBoard"
	custom_minimum_size=Vector2(WIDTH,HEIGHT)
	size=custom_minimum_size
	clip_contents=true
	mouse_filter=MOUSE_FILTER_STOP

func forget()->void:
	_receipt=""
	_uid=""
	_home=""
	_history=false
	_history_id=""
	_first=true
	_focus_name=""

func present(model:Dictionary,context:Dictionary={})->void:
	_doc=model.duplicate(true)
	_ctx=context.duplicate(true)
	_lang="en" if context.get("language","")=="en" else "zh_CN"
	_font=context.get("font") as Font
	if _font==null:_font=ThemeDB.fallback_font
	if not _archive_rows().any(func(row:Dictionary)->bool:return str(row.get("id",""))==_history_id):
		_history_id=""
	if _archive_rows().is_empty():_history=false
	if _receipt_row().is_empty():
		_receipt=""
		var rows:Array=_doc.get("candidates",[])
		if rows.size()==1 and rows[0].get("usable",true): _receipt=str(rows[0].get("purchase_id",""))
	if _resident_row().is_empty():
		_uid=""
		_home=""
	_build()

func _say(zh:String,en:String)->String:return en if _lang=="en" else zh

func _phrase(key:String,fallback:String="",parameters:Dictionary={})->String:
	var words:=str(_doc.get("locale",{}).get(_lang,{}).get(key,fallback))
	return words if parameters.is_empty() else words.format(parameters)

func _date(n:int)->String:
	return _say("第 %d 天","Day %d")%n if n>0 else "—"

func _style(color:Color,border:Color,width:int=1)->StyleBoxFlat:
	var a:=StyleBoxFlat.new()
	a.bg_color=color
	a.border_color=border
	a.set_border_width_all(width)
	a.content_margin_left=8
	a.content_margin_right=8
	return a

func _panel(where:Control,id:String,r:Rect2,color:Color,edge:Color=EDGE)->Panel:
	var b:=Panel.new()
	b.name=id
	b.position=r.position
	b.size=r.size
	b.mouse_filter=MOUSE_FILTER_IGNORE
	b.add_theme_stylebox_override("panel",_style(color,edge))
	where.add_child(b)
	return b

func _text(where:Control,id:String,words:String,r:Rect2,px:int,ink:Color=LIGHT,wrap:bool=false)->Label:
	var a:=Label.new()
	a.name=id
	a.position=r.position
	a.size=r.size
	a.mouse_filter=MOUSE_FILTER_IGNORE
	a.add_theme_font_override("font",_font)
	a.add_theme_font_size_override("font_size",px)
	a.add_theme_color_override("font_color",ink)
	a.clip_text=true
	a.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	if wrap:a.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	a.text=words
	a.size=r.size
	where.add_child(a)
	return a

func _button(where:Control,id:String,words:String,r:Rect2,action:Callable,disabled:bool=false,main:bool=false)->Button:
	var b:=Button.new()
	b.name=id
	b.position=r.position
	b.size=r.size
	b.text=words
	b.clip_text=true
	b.tooltip_text=words
	b.accessibility_name=words
	b.disabled=disabled
	b.add_theme_font_override("font",_font)
	b.add_theme_font_size_override("font_size",13)
	b.add_theme_color_override("font_color",AMBER if main else LIGHT)
	b.add_theme_color_override("font_disabled_color",MUTED)
	b.add_theme_stylebox_override("normal",_style(PAPER if main else WASH,AMBER if main else EDGE))
	b.add_theme_stylebox_override("hover",_style(PAPER,CYAN))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,AMBER,2))
	b.add_theme_stylebox_override("disabled",_style(FLOOR,EDGE))
	b.pressed.connect(action)
	where.add_child(b)
	return b

func _token(n:String)->String:
	return n.replace("/","_").replace(":","_").replace(".","_").replace(" ","_").replace("@","_")

func _receipt_row()->Dictionary:
	for row in _doc.get("candidates",[]):
		if str(row.get("purchase_id",""))==_receipt:return row
	return {}

func _resident_row()->Dictionary:
	for row in _doc.get("residents",[]):
		if str(row.get("uid",""))==_uid and str(row.get("enclosure",""))==_home:return row
	return {}

func _pick_receipt(id:String)->void:
	_receipt=id
	_focus_name="CleanLampPurchase_"+_token(id)
	_build()

func _pick_resident(uid:String,home:String)->void:
	_uid=uid
	_home=home
	_focus_name="CleanLampResident_"+_token(uid)
	_build()

func _archive_rows()->Array:
	return _doc.get("history",[]).filter(func(row:Dictionary)->bool:return str(row.get("stage",""))=="archived")

func _toggle_history()->void:
	_history=not _history
	var rows:Array=_archive_rows()
	if _history and _history_id.is_empty() and not rows.is_empty():_history_id=str(rows.back().get("id",""))
	_focus_name="CleanLampHistory"
	_build()

func _pick_history(id:String)->void:
	_history_id=id
	_focus_name="CleanLampHistory_"+_token(id)
	_build()

func _watch_allowed()->bool:
	if _receipt_row().is_empty() or _resident_row().is_empty():return false
	var address:={"purchase_id":_receipt,"uid":_uid,"enclosure":_home}
	return _doc.get("buttons",[]).any(func(b:Dictionary)->bool:
		return b.get("action","")=="registry_care_watch" and b.get("args",{})==address and not b.get("disabled",true))

func _choose()->void:
	if not _watch_allowed():return
	command_requested.emit("registry_care_watch",{"purchase_id":_receipt,"uid":_uid,"enclosure":_home})

func _typed(verb:String,case_id:String,choice:String="")->void:
	if verb=="registry_care_withdraw":command_requested.emit(verb,{"case_id":case_id})
	elif verb=="registry_care_resolve" and choice in ["archive","forget"]:command_requested.emit(verb,{"case_id":case_id,"choice":choice})

func _enabled(verb:String,choice:String="",otherwise:bool=true)->bool:
	var any_for_verb:=false
	for b in _doc.get("buttons",[]):
		if str(b.get("action",""))!=verb:continue
		any_for_verb=true
		if choice.is_empty() or str(b.get("args",{}).get("choice",""))==choice:return not bool(b.get("disabled",false))
	return otherwise and not any_for_verb

func _glyph(where:Control,r:Rect2,tone:Color,status:String)->void:
	var base:=_panel(where,"CleanLampGlyph"+status,r,FLOOR,tone)
	var shape:PackedVector2Array
	match status:
		"feed":shape=[Vector2(4,11),Vector2(9,11),Vector2(9,5),Vector2(25,5),Vector2(25,11),Vector2(30,11),Vector2(30,30),Vector2(4,30)]
		"nest":shape=[Vector2(4,29),Vector2(4,14),Vector2(17,5),Vector2(30,14),Vector2(30,29),Vector2(21,29),Vector2(21,23),Vector2(13,23),Vector2(13,29)]
		_:shape=[Vector2(6,21),Vector2(11,21),Vector2(11,16),Vector2(16,16),Vector2(16,9),Vector2(20,9),Vector2(20,16),Vector2(25,16),Vector2(25,21),Vector2(30,21),Vector2(30,29),Vector2(6,29)]
	var outline:=Polygon2D.new()
	outline.color=tone
	outline.polygon=shape
	outline.position=Vector2(4,4)
	base.add_child(outline)
	if status=="feed":_panel(base,"CleanLampMark_"+status,Rect2(13,20,17,5),FLOOR,FLOOR)
	if status=="dawn":_panel(base,"CleanLampMark_"+status,Rect2(14,24,17,4),FLOOR,FLOOR)

func _title_for(stage:String)->String:
	var statuses:Dictionary={
		"none":_say("一份不必回应的便笺","A note you can leave unanswered"),
		"watching":_say("观察已登记 · 未整理","Watch logged · cleanup pending"),
		"cleaned":_say("原舱已付费整理 · 等实际晨报","Paid cleanup · waiting for actual dawn"),
		"proof_ready":_say("同舱观察已核对","Continuous stay verified"),
		"archived":_say("已归入私人簿","Filed privately"),
		"forgotten":_say("不显示这条结果","Result left unfiled"),
		"moved":_say("实际离过原舱 · 观察失效","Left the nest · watch not verified"),
		"departed":_say("已转交或离开 · 观察结束","Transferred or departed · watch ended"),
		"shortage":_say("共同食水不足 · 观察失效","Shared supplies ran short · unverified"),
		"expired":_say("已超过原整理期限","Cleanup deadline passed"),
		"withdrawn":_say("已主动结束观察","Watch ended by choice"),
	}
	return str(statuses.get(stage,statuses.none))

func _status_color(stage:String)->Color:
	if stage in ["moved","departed","shortage"]:return RED
	if stage in ["archived","proof_ready"]:return GREEN
	if stage=="cleaned":return CYAN
	if stage in ["forgotten","expired","withdrawn"]:return MUTED
	return AMBER

func _resident_label(uid:String,enclosure:String)->String:
	return _phrase("resident",_say("观察对象：{resident} · {enclosure}","Resident on this watch: {resident} · {enclosure}"),{"resident":uid,"enclosure":enclosure})

func _list(where:Control,id:String,r:Rect2)->VBoxContainer:
	var sc:=ScrollContainer.new()
	sc.name=id
	sc.position=r.position
	sc.size=r.size
	sc.follow_focus=true
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	where.add_child(sc)
	var col:=VBoxContainer.new()
	col.custom_minimum_size.x=r.size.x-10
	col.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation",5)
	sc.add_child(col)
	return col

func _paint_selection(left:Control)->void:
	_text(left,"CleanLampPaidProofTitle",_say("共同饲料 · 实付凭据","Shared feed · proof of payment"),Rect2(13,11,392,28),17,AMBER)
	var feed_rows:Array=_doc.get("candidates",[])
	var shelf:=_list(left,"CleanLampPurchaseList",Rect2(12,45,408,80))
	for row in feed_rows:
		var id:=str(row.get("purchase_id",""))
		var title:=_date(int(row.get("day",0)))+_say("   ·   实付 %d C   ·   %d 份","   ·   Paid %d C   ·   %d units")%[int(row.get("paid",0)),int(row.get("amount",0))]
		var b:=_button(shelf,"CleanLampPurchase_"+_token(id),title,Rect2(0,0,395,33),_pick_receipt.bind(id),not row.get("usable",true),id==_receipt)
		b.custom_minimum_size.y=33
		if not id.is_empty():b.tooltip_text=title+"   /   "+id
	if feed_rows.is_empty():_text(left,"CleanLampNoOffer",_phrase("empty"),Rect2(14,52,383,54),14,MUTED,true)
	_text(left,"CleanLampResidentTitle",_phrase("choose_resident",_say("选择当前在舱的住户","Choose a current resident")),Rect2(13,130,393,24),15,CYAN)
	var residents:Array=_doc.get("residents",[])
	var roster:=_list(left,"CleanLampResidentList",Rect2(12,161,408,75))
	for r in residents:
		var uid:=str(r.get("uid",""))
		var enclosure:=str(r.get("enclosure",""))
		if uid.is_empty() or enclosure.is_empty():continue
		var title:=uid+"    ·    "+enclosure
		var b:=_button(roster,"CleanLampResident_"+_token(uid),title,Rect2(0,0,395,31),_pick_resident.bind(uid,enclosure),not r.get("usable",true),uid==_uid and enclosure==_home)
		b.custom_minimum_size.y=31
	if residents.is_empty():_text(left,"CleanLampNoResident",_say("没有当前在舱的住户。","No current resident occupies a nest."),Rect2(14,169,393,36),14,MUTED,true)

func _paint_bound(left:Control,entry:Dictionary,stage:String)->void:
	var uid:=str(entry.get("uid",""))
	var home:=str(entry.get("enclosure",""))
	var feed:Dictionary=entry.get("feed",{})
	var proof:Dictionary=entry.get("proof",{})
	if uid.is_empty() or home.is_empty():
		_text(left,"CleanLampHidden",_say("没有显示私下的住户或养护凭据。","No private resident or care evidence is displayed."),Rect2(13,14,398,68),16,MUTED,true)
		return
	_text(left,"CleanLampIdentity",_resident_label(uid,home),Rect2(13,12,396,27),18,AMBER)
	var observed:=int(entry.get("watch_day",0))
	if observed>0:_text(left,"CleanLampWatchStarted",_say("实际登记：","Watch started: ")+_date(observed),Rect2(13,45,392,24),14,MUTED)
	if not feed.is_empty():
		var f:=_date(int(feed.get("day",0)))+_say(" · 饲料 %d 份 · 实付 %d C"," · %d feed · paid %d C")%[int(feed.get("amount",0)),int(feed.get("paid",0))]
		_text(left,"CleanLampPaidProof",f,Rect2(55,79,360,24),14,LIGHT)
		_text(left,"CleanLampPaidProofId",str(feed.get("id",feed.get("purchase_id",""))),Rect2(55,104,360,20),11,MUTED)
		_glyph(left,Rect2(11,79,42,42),AMBER,"feed")
	var real_day:=int(proof.get("clean_day",entry.get("clean_day",0)))
	if real_day>0 and int(proof.get("clean_cost",entry.get("clean_cost",0)))>0:
		var paid:=int(proof.get("clean_cost",entry.get("clean_cost",0)))
		_text(left,"CleanLampPaidCleanup",_date(real_day)+_say(" · 原舱整理实付 %d C"," · paid cleanup %d C")%paid,Rect2(55,139,363,27),14,LIGHT)
		_glyph(left,Rect2(11,132,42,42),CYAN,"nest")
	var came_dawn:=int(proof.get("dawn_day",0))
	if came_dawn>0 and stage in ["shortage","proof_ready","archived"]:
		var totals:=_date(came_dawn)+_say(" · 共同用量：粮 %d / 水 %d"," · shared: feed %d / water %d")%[int(proof.get("feed_used",0)),int(proof.get("water_used",0))]
		_text(left,"CleanLampDawnTotals",totals,Rect2(55,192,362,27),14,_status_color(stage))
		_glyph(left,Rect2(11,185,42,42),_status_color(stage),"dawn")

func _paint_truth(right:Control,stage:String,entry:Dictionary)->void:
	var proof:Dictionary=entry.get("proof",{})
	var vars:Dictionary={"resident":entry.get("uid",""),"enclosure":entry.get("enclosure",""),
		"last_day":entry.get("clean_until",0),"paid":proof.get("clean_cost",entry.get("clean_cost",0)),
		"feed_used":proof.get("feed_used",0),"water_used":proof.get("water_used",0)}
	_text(right,"CleanLampStage",_title_for(stage),Rect2(15,12,430,29),17,_status_color(stage))
	var line:=""
	var timing:=""
	match stage:
		"none":
			line=_phrase("offer")
			var row:=_receipt_row()
			if not row.is_empty():timing=_phrase("offer_window","",{"last_day":int(row.get("watch_until",0))})
			elif not _doc.get("candidates",[]).is_empty():
				var why:=str(_doc.candidates[0].get("reason",""))
				match why:
					"CARE_CAP":timing=_say("私人簿已达四次实际登记上限。","Your private file has reached its four-watch limit.")
					"CARE_ACTIVE":timing=_say("已有一个实际观察尚未结束。","One live watch is already underway.")
					"CARE_COOLDOWN":timing=_say("上次登记后的七天等待期还没结束。","The seven-day wait after your last watch is not over.")
					_:timing=_phrase("phase") if _doc.residents.size()>0 else _say("目前没有可登记的在舱住户。","No current resident can be selected.")
		"watching":
			line=_phrase("started")+" "+_phrase("cleanup_pending")
			timing=_phrase("cleanup_window","",vars)
		"cleaned":
			line=_phrase("cleanup_paid","",vars)
			timing=_say("关门、点确认过夜或浏览本页，都不是晨报。","Closing, confirming the night, or reading this note is not dawn.")
		"proof_ready","archived":
			line=_phrase("verified_ready","",vars)
			if stage=="archived":
				var completed:=line.trim_prefix(_say("结果可核对：","Ready to file: "))
				if not completed.is_empty() and _lang=="en":completed=completed.left(1).to_upper()+completed.substr(1)
				line=completed
			timing=_phrase("outcome_not_stored" if stage=="proof_ready" else "archived")
		"moved","departed","shortage","expired","withdrawn","forgotten":
			line=_phrase(stage)
			timing=_say("原有养护与费用照常。本便笺不发奖励、不退款。","Ordinary care and charges stand. This note pays no reward and refunds nothing.")
	_text(right,"CleanLampMeaning",line,Rect2(15,50,430,104),15,LIGHT,true)
	if not timing.is_empty():_text(right,"CleanLampWindow",timing,Rect2(15,162,430,53),13,_status_color(stage),true)
	_text(right,"CleanLampScope",_say("共同仓用量不是这一个住户的口粮记录。","Shared pool totals are not an individual feeding record."),Rect2(15,221,430,20),12,MUTED)

func _paint_actions(sp:Control,stage:String,entry:Dictionary)->void:
	var id:=str(entry.get("id",""))
	match stage:
		"none":
			var enabled:=_watch_allowed()
			_button(sp,"CleanLampWatch",_phrase("watch",_say("记为私人观察","Start a private watch")),Rect2(14,13,280,39),_choose,not enabled,true)
			_button(sp,"CleanLampDismiss",_phrase("ignore",_say("本次不跟踪","Not this time")),Rect2(310,13,222,39),func():close_requested.emit())
		"watching","cleaned":
			_button(sp,"CleanLampCareNative",_phrase("care_open",_say("打开原养护台","Open ordinary care")),Rect2(14,13,291,39),
				func():native_care_requested.emit(str(entry.get("uid","")),str(entry.get("enclosure",""))),not bool(_ctx.get("care_access",false)),true)
			_button(sp,"CleanLampWithdraw",_phrase("withdraw",_say("提前结束观察","End this watch")),Rect2(323,13,270,39),
				_typed.bind("registry_care_withdraw",id,""),not _enabled("registry_care_withdraw","",false) or id.is_empty())
		"proof_ready":
			_button(sp,"CleanLampArchive",_phrase("archive",_say("私下归档这次真实记录","File this actual record privately")),Rect2(14,13,351,39),
				_typed.bind("registry_care_resolve",id,"archive"),not _enabled("registry_care_resolve","archive",false) or id.is_empty(),true)
			_button(sp,"CleanLampForget",_phrase("forget",_say("不把这次结果写进档案","Leave this result unfiled")),Rect2(380,13,325,39),
				_typed.bind("registry_care_resolve",id,"forget"),not _enabled("registry_care_resolve","forget",false) or id.is_empty())
		_:
			_text(sp,"CleanLampReadOnly",_say("只读 · 不发奖金，也不退普通开支","Read-only · no award and no ordinary refund"),Rect2(14,14,843,38),14,MUTED)

func _build()->void:
	if not is_inside_tree():return
	var focus:=get_viewport().gui_get_focus_owner()
	if is_instance_valid(focus) and is_ancestor_of(focus) and _focus_name.is_empty(): _focus_name=str(focus.name)
	if is_instance_valid(_pane): _pane.hide();_pane.queue_free()
	_pane=Control.new()
	_pane.name="CleanLampVisible"
	_pane.size=size
	_pane.mouse_filter=MOUSE_FILTER_IGNORE
	add_child(_pane)
	var frame:=_panel(_pane,"CleanLampFrame",Rect2(0,0,WIDTH,HEIGHT),FLOOR,AMBER)
	var header:=_panel(frame,"CleanLampHeading",Rect2(1,1,930,74),PAPER,EDGE)
	_text(header,"CleanLampTitle",_phrase("title",_say("夜笼的半格灯","The Half-Lit Nest")),Rect2(17,10,605,33),24,AMBER)
	_text(header,"CleanLampByline",_phrase("signer",_say("何芦 · 私人便笺","He Lu · Private note"))+"   /   "+_date(int(_ctx.get("day",0))),Rect2(18,47,590,19),13,CYAN)
	var history:Array=_archive_rows()
	if not history.is_empty():_button(header,"CleanLampHistory",_say("回当前","Current note") if _history else _say("私人簿","Private file"),Rect2(621,16,136,39),_toggle_history)
	var back:=_button(header,"CleanLampClose",_say("返回","Back"),Rect2(774,16,139,39),func():close_requested.emit(),false,true)
	var left:=_panel(frame,"CleanLampReceipt",Rect2(12,85,433,247),WASH)
	var right:=_panel(frame,"CleanLampProcess",Rect2(457,85,463,247),WASH)
	var rec:Dictionary=_doc.get("case",{})
	var stage:=str(_doc.get("stage","none"))
	var endings:Array=_doc.get("history",[])
	if rec.is_empty() and not endings.is_empty() and stage not in ["none","available","offered","offer","idle"]:
		rec=endings.back()
	if _history:
		for x in history:
			if str(x.get("id",""))==_history_id:rec=x; break
		stage=str(rec.get("status",rec.get("stage","archived")))
	if rec.is_empty() and (stage.is_empty() or stage in ["none","available","offered","offer","idle"]):
		stage="none"
		_paint_selection(left)
	else:_paint_bound(left,rec,stage)
	_paint_truth(right,stage,rec)
	var controls:=_panel(frame,"CleanLampActions",Rect2(12,343,908,68),PAPER)
	if _history:
		for i in mini(history.size(),4):
			var row:Dictionary=history[i]
			var rid:=str(row.get("id",""))
			_button(controls,"CleanLampHistory_"+_token(rid),_date(int(row.get("watch_day",0)))+" · "+str(row.get("enclosure","")),
				Rect2(12+i*222,13,213,39),_pick_history.bind(rid),false,rid==_history_id)
	else:_paint_actions(controls,stage,rec)
	var feedback:=str(_ctx.get("feedback",""))
	_text(frame,"CleanLampFooter",feedback if not feedback.is_empty() else _say("Tab 切换 · 回车选择 · Esc 返回","Tab to move · Enter to select · Esc to go back"),
		Rect2(15,423,897,22),13,RED if bool(_ctx.get("denied",false)) else CYAN)
	if _first:
		_first=false
		back.grab_focus.call_deferred()
	elif not _focus_name.is_empty():
		var next:=_pane.find_child(_focus_name,true,false) as Button
		if is_instance_valid(next) and not next.disabled:next.grab_focus.call_deferred()
	_focus_name=""

