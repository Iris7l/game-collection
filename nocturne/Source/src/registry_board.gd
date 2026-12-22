extends Control
## Presents the committed native invoice, real schedule and precise public commands. Browsing mutates nothing.
signal close_requested
signal command_requested(verb:String,args:Dictionary)
signal return_requested(uid:String,invoice:String)

const PITCH:=Color("#112629")
const BODY:=Color("#1b353b")
const INK:=Color("#10282f")
const EDGE:=Color("#4c7073")
const PALE:=Color("#e9eadb")
const MUTE:=Color("#adbbb3")
const COPPER:=Color("#ebbd84")
const TEAL:=Color("#99dcca")
const BAD:=Color("#ffb39d")
const ALLOWED:=["registry_request","registry_enter","registry_respond","registry_rsvp"]

var _doc:Dictionary={}
var _ctx:Dictionary={}
var _font:Font
var _lang:="zh_CN"
var _surface:Control
var _selected:=""
var _archive_mode:=false
var _archive_id:=""
var _first:=true

func _ready()->void:
	name="RegistryBoard"
	custom_minimum_size=Vector2(932,454)
	size=custom_minimum_size
	mouse_filter=Control.MOUSE_FILTER_STOP
	clip_contents=true

func forget()->void:
	_selected=""
	_archive_mode=false
	_archive_id=""
	_first=true

func present(model:Dictionary,context:Dictionary={})->void:
	_doc=model.duplicate(true)
	_ctx=context.duplicate(true)
	_lang="en" if context.get("language")=="en" else "zh_CN"
	_font=context.get("font") as Font
	if _font==null:_font=ThemeDB.fallback_font
	if not _doc.get("candidates",[]).any(func(x:Dictionary)->bool:return x.uid==_selected):
		_selected=""
	_render()

func _say(zh:String,en:String)->String:
	return en if _lang=="en" else zh

func _l(key:String,default:String="")->String:
	return str(_doc.get("locale",{}).get(_lang,{}).get(key,default))

func _day(n:int)->String:
	if n<1:return "—"
	return _say("第 %d 天","Day %d")%n

func _style(bg:Color,border:Color,width:int=1)->StyleBoxFlat:
	var box:=StyleBoxFlat.new()
	box.bg_color=bg
	box.border_color=border
	box.set_border_width_all(width)
	box.content_margin_left=8
	box.content_margin_right=8
	return box

func _panel(id:String,r:Rect2,bg:Color,edge:Color=EDGE)->Panel:
	var p:=Panel.new()
	p.name=id
	p.position=r.position
	p.size=r.size
	p.add_theme_stylebox_override("panel",_style(bg,edge))
	p.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_surface.add_child(p)
	return p

func _label(where:Control,id:String,word:String,r:Rect2,px:int,col:Color=PALE,wrap:bool=false)->Label:
	var l:=Label.new()
	l.name=id
	l.position=r.position
	l.size=r.size
	l.text=word
	l.clip_text=true
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART if wrap else TextServer.AUTOWRAP_OFF
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.add_theme_font_override("font",_font)
	l.add_theme_font_size_override("font_size",px)
	l.add_theme_color_override("font_color",col)
	where.add_child(l)
	return l

func _button(where:Control,id:String,word:String,r:Rect2,cb:Callable,disabled:bool=false,primary:bool=false)->Button:
	var b:=Button.new()
	b.name=id
	b.position=r.position
	b.size=r.size
	b.text=word
	b.tooltip_text=word
	b.accessibility_name=word
	b.clip_text=true
	b.disabled=disabled
	b.add_theme_font_override("font",_font)
	b.add_theme_font_size_override("font_size",13)
	b.add_theme_color_override("font_color",COPPER if primary else PALE)
	b.add_theme_color_override("font_disabled_color",MUTE)
	b.add_theme_stylebox_override("normal",_style(BODY if primary else INK,COPPER if primary else EDGE))
	b.add_theme_stylebox_override("hover",_style(BODY,TEAL))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,COPPER,2))
	b.add_theme_stylebox_override("disabled",_style(PITCH,EDGE))
	b.pressed.connect(cb)
	where.add_child(b)
	return b

func _choose(uid:String)->void:
	_selected=uid
	_render()

func _archive_toggle()->void:
	_archive_mode=not _archive_mode
	_render()

func _archive_pick(id:String)->void:
	_archive_id=id
	_render()

func _emit(row:Dictionary)->void:
	if row.get("action") in ALLOWED and not row.get("disabled",true):
		command_requested.emit(str(row.action),row.args.duplicate(true))

func _paint_choices(left:Control)->Dictionary:
	var rows:Array=_doc.get("candidates",[])
	_label(left,"RegistryOriginalReceipt",_l("original_invoice",_say("常供台原单","Staples receipt")),Rect2(10,8,406,30),16,COPPER)
	_label(left,"RegistrySelectHint",_say("只列原单对应的在仓原件。浏览不锁货、不收费。","Only the original held meals qualify. Viewing doesn’t lock stock or charge you."),
		Rect2(10,40,406,41),13,MUTE,true)
	var chosen:Dictionary={}
	for n in mini(rows.size(),4):
		var x:Dictionary=rows[n]
		var uid:=str(x.uid)
		var word:="%s  ·  %s  ·  %d C"%[uid,x.invoice,int(x.paid)]
		_button(left,"RegistryPick_"+uid,word,Rect2(12,87+n*35,400,31),_choose.bind(uid),false,_selected==uid)
		if _selected==uid:chosen=x
	return chosen

func _paint_proof(left:Control,entry:Dictionary)->void:
	var proof:Dictionary=entry.get("proof",entry)
	var uid:=str(entry.get("uid",""))
	_label(left,"RegistryOriginalReceipt",_l("original_invoice",_say("常供台原单","Staples receipt")),Rect2(10,8,400,30),16,COPPER)
	_label(left,"RegistryPhysicalUid",_l("original_item",_say("原单那一份","Receipt's original meal"))+"  "+uid,Rect2(11,46,396,30),20,PALE)
	_label(left,"RegistryInvoiceId",str(entry.get("invoice",""))+"  ·  "+_day(int(proof.get("day",0))),Rect2(12,83,398,25),15,TEAL)
	_label(left,"RegistryOriginalPaid",_say("这次原单实付：%d C","Original payment: %d C")%int(proof.get("paid",0)),Rect2(12,110,397,26),15,PALE)
	var d:=int(proof.get("return_until",0))
	var deadline:=_l("return_deadline",_say("原单退货截至第 {day} 天。","Original return deadline: day {day}.")).replace("{day}",str(d))
	_label(left,"RegistryOriginalDeadline",deadline,Rect2(12,145,400,72),14,COPPER,true)

func _stage(stage:String,c:Dictionary)->Dictionary:
	var key:=""
	var body:=""
	var visit:Dictionary=_ctx.get("visit",{})
	match stage:
		"registered":
			key=_say("自愿接待 · 等旧队列","Optional visit · after regular queue")
			body=_l("review_wait")
		"review_live":
			key=_say("何芦实际到柜","He Lu at the counter")
			body=_l("review_entry")
		"inspected":
			key=_say("实付单与在仓原件相符","Paid receipt matches the original")
			body=_l("proof")+" "+_l("no_guarantee")
		"return_path":
			key=_say("按原单办理 · 尚未退款","Original-receipt route · not yet refunded")
			body=_l("return_wait")
		"invited":
			key=_say("签收意向 · 未到柜、未成交","Proposed visit · no arrival or sale")
			body=_l("invite_wait")
		"confirmed":
			key=_say("到店已确认 · 未成交","Visit confirmed · not a sale")
			body=_l("no_extra")+" "+_l("no_guarantee")
		"buyer_live":
			key=_say("米粟实际到柜 · 只收原件","Mi Su at the counter · original only")
			body=_l("buyer_entry")
			if int(_doc.get("quote",0))<1:body+=" "+_l("no_known_price")
		"sold","returned","withdrawn","expired","unavailable":
			key=_say("已归档的实绩","Recorded outcome")
			body=_l("terminal_"+stage)
		_:
			key=_say("常供台实付之后 · 可选择核对","An optional follow-up to a real staples purchase")
			body=_l("registered")
	if body.is_empty(): body=str(visit.get("line",""))
	return {"heading":key,"body":body}

func _controls(panel:Control,stage:String,x:Dictionary,chosen:Dictionary)->void:
	var rows:Array=[]
	for b in _doc.get("buttons",[]):
		if not b is Dictionary or not b.get("action") in ALLOWED:continue
		if b.action=="registry_request" and (chosen.is_empty() or b.args.get("uid")!=chosen.get("uid")):continue
		rows.append(b)
	for n in mini(rows.size(),3):
		var row:Dictionary=rows[n]
		var verb:=str(row.action)
		var which:=str(row.args.get("choice",""))
		var title:=str(row.get("label_en","") if _lang=="en" else row.get("label",""))
		var name_:="RegistryCommand_"+verb+("_"+which if not which.is_empty() else "")
		if verb=="registry_request":
			name_="RegistryRequest";title=_say("登记所选原单","Record this receipt")
		if verb=="registry_enter":name_="RegistryEnter"
		if verb=="registry_rsvp" and which=="hold":
			name_="RegistryConfirm"
			if row.get("disabled",false):title=_say("开门后才能确认","Open shop to confirm")
		_button(panel,name_,title,Rect2(12+n*296,33,286,41),_emit.bind(row),row.get("disabled",false),n==0)
	if stage=="return_path":
		_button(panel,"RegistryNativeReturn",_say("转到常供台对应的原单","Go to the original staples receipt"),Rect2(12,33,330,41),
			func():return_requested.emit(str(x.uid),str(x.invoice)),int(_ctx.get("day",0))>int(x.proof.return_until),true)
	if stage=="buyer_live" and _ctx.get("visit",{}).get("registry")=="buyer":
		var uid:=str(x.get("uid",""))
		var i:Dictionary={}
		for item in _ctx.get("items",[]):
			if item.get("uid")==uid:i=item;break
		var price:=int(_doc.get("quote",0))
		_button(panel,"RegistryScanOriginal",_say("付费鉴定所选原件 · %d C","Appraise the original · %d C")%int(_ctx.get("scan_fee",0)),
			Rect2(12,33,296,41),func():command_requested.emit("scan",{"uid":uid}),i.is_empty() or i.get("scanned",false))
		_button(panel,"RegistryTradeOriginal",_say("交割原件 · %d C","Hand over original · %d C")%price if price>0 else _say("等待有效鉴定","Appraisal required"),
			Rect2(322,33,330,41),func():command_requested.emit("trade",{"uid":uid}),price<1,true)
		_button(panel,"RegistryDismissBuyer",_say("不成交，送客","End without sale"),Rect2(676,33,220,41),
			func():command_requested.emit("decline",{}))
	if stage in ["review_live","inspected","buyer_live"] and _ctx.get("visit",{}).has("registry") and rows.size()<3 and stage!="buyer_live":
		_button(panel,"RegistryDismiss",_say("结束这次接待","End this visit"),Rect2(720,33,178,41),
			func():command_requested.emit("decline",{}))

func _render()->void:
	if not is_inside_tree():return
	var focus:=get_viewport().gui_get_focus_owner()
	var was:=str(focus.name) if is_instance_valid(focus) and is_ancestor_of(focus) else ""
	if is_instance_valid(_surface):_surface.hide();_surface.queue_free()
	_surface=Control.new()
	_surface.size=size
	_surface.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(_surface)
	var bg:=_panel("RegistryFrame",Rect2(0,0,932,454),PITCH,COPPER)
	var head:=_panel("RegistryHeading",Rect2(1,1,930,71),BODY)
	_label(head,"RegistryTitle",_l("title",_say("末班还有一份","One for the Last Shift")),Rect2(16,10,655,31),24,COPPER)
	_label(head,"RegistryLocation",_say("底轨 · 原单跟进","LOWLINE · RECEIPT FOLLOW-UP")+"   /   "+_day(int(_ctx.get("day",0))),
		Rect2(17,43,655,18),13,TEAL)
	var back:=_button(head,"RegistryClose",_say("返回柜台","Back to counter"),Rect2(769,14,144,39),func():close_requested.emit(),false,true)
	var left:=_panel("RegistryLeft",Rect2(12,84,434,234),INK)
	var right:=_panel("RegistryRight",Rect2(460,84,460,234),INK)
	var stage:=str(_doc.get("stage","none"))
	var entry:Dictionary=_doc.get("case",{})
	var history:Array=_doc.get("history",[])
	if history.is_empty():_archive_mode=false
	else:
		_button(head,"RegistryHistory",_say("回当前","Current") if _archive_mode else _say("凭证历史","Receipt history"),
			Rect2(612,14,142,39),_archive_toggle)
	if entry.is_empty() and not history.is_empty() and stage!="none":entry=history.back()
	if _archive_mode:
		entry=history.back()
		for h in history:
			if h.id==_archive_id:entry=h;break
		stage=entry.status
	var chosen:Dictionary={}
	if entry.is_empty():chosen=_paint_choices(left)
	else:_paint_proof(left,entry)
	var line:=_stage(stage,entry)
	_label(right,"RegistryStage",line.heading,Rect2(12,8,434,27),17,COPPER)
	_label(right,"RegistryTruth",line.body,Rect2(12,42,431,97),14,PALE,true)
	var schedule:=""
	if stage=="none" and not chosen.is_empty():
		schedule=_l("return_deadline").replace("{day}",str(chosen.return_until))
		if not chosen.get("usable",false):
			schedule+=" "+_say("当前不能再登记一件。","Another item cannot be registered yet.")
	elif stage=="registered":
		schedule=_day(int(entry.get("review_due",0)))+" / "+_day(int(entry.get("review_end",0)))
	elif stage in ["invited","confirmed","buyer_live"]:
		schedule=_say("实际预约窗口：","Actual visit window: ")+_day(int(entry.get("buyer_due",0)))+" / "+_day(int(entry.get("buyer_end",0)))
	elif stage in ["sold","returned"]:
		schedule=_day(int(entry.outcome.day))+"   ·   "+str(entry.outcome.amount)+" C   ·   "+str(entry.outcome.id)
	if not schedule.is_empty():_label(right,"RegistryDeadlineOrBill",schedule,Rect2(12,153,429,51),16,TEAL,true)
	var ops:=_panel("RegistryActions",Rect2(12,328,908,87),BODY)
	_label(ops,"RegistryActionsHint",_say("独立操作 · 没有自动交割","Separate choices · no automatic settlement"),
		Rect2(12,4,879,24),13,MUTE)
	if _archive_mode:
		for k in mini(history.size(),4):
			var h:Dictionary=history[k]
			_button(ops,"RegistryHistory_"+str(h.invoice),str(h.invoice)+" · "+_day(int(h.closed_day)),Rect2(12+k*222,33,208,41),
				_archive_pick.bind(str(h.id)),false,h.id==entry.id)
	else:_controls(ops,stage,entry,chosen)
	var feedback:=str(_ctx.get("feedback",""))
	_label(bg,"RegistryFooter",feedback if not feedback.is_empty() else _say("Tab 切换 · 回车选择 · Esc 返回","Tab to move · Enter to select · Esc to go back"),
		Rect2(17,424,895,19),13,BAD if _ctx.get("denial",false) else TEAL)
	if _first:
		_first=false
		back.grab_focus.call_deferred()
	elif not was.is_empty():
		var new_node:=_surface.find_child(was,true,false) as Control
		if is_instance_valid(new_node) and not (new_node is Button and new_node.disabled):new_node.grab_focus.call_deferred()

func _unhandled_key_input(event:InputEvent)->void:
	if visible and event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()
		close_requested.emit()
