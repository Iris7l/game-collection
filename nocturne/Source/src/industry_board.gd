extends Control
## Original backroom instrument panel. Only copies Industries.view and forwards provided ind_* rows.
## The visible status, load readings and job selection are projections, never a second simulation.
signal command_requested(action:String,args:Dictionary)
signal station_changed(id:String)

const TEXT:=Color("#e4e8d7")
const SUB:=Color("#a1b3b5")
const GOLD:=Color("#ffd08d")
const MINT:=Color("#85dec3")
const ALERT:=Color("#ff997e")
const DARK:=Color("#0d1e27")
const PANEL:=Color("#142731")
const LINE:=Color("#3b606a")
const ORDER:=["separator","cultivator","aquarium","cask","salvage_bench","sigil_press"]
const ROLES:={
	"water":["净化","潮线净化工位"],
	"hydro":["栽培","拾光温室"],
	"fish":["培育","巡潮培养舱"],
	"brew":["熟藏","暮桥熟藏舱"],
	"salvage":["分拣","退相回收工作台"],
	"sealed":["授权","白印授权工作台"]
}
const PAUSES:={
	"grid":"夜班电力未开启", "power":"共享电储不足",
	"wear":"需要维护", "filter":"需要更换滤纹", "filter_tray":"回收架已满",
	"tank_water":"槽水不足", "tank_feed":"槽料不足", "ready":"有成品待取"
}

class InstrumentWindow extends Control:
	var art:Texture2D
	var font_:Font
	var station:Dictionary={}
	var job:Dictionary={}
	var kind:=""
	var code:=""
	var caption:=""
	var is_locked:=true
	var clock:=0.0
	var hide_motion:=false
	var drift:=false
	var status_tint:=Color("#a4c8be")
	var _frame:=0

	func show_station(f:Font,tex:Texture2D,current:Dictionary,j:Dictionary,state_code:String,msg:String,tint:Color,reduced:=false)->void:
		font_=f if f else ThemeDB.fallback_font
		art=tex
		var changed:=kind!=str(current.get("kind","")) or str(job.get("id",""))!=str(j.get("id",""))
		station=current.duplicate(true)
		job=j.duplicate(true)
		kind=str(station.get("kind",""))
		code=state_code
		caption=msg
		is_locked=not bool(station.get("installed",false))
		hide_motion=reduced
		status_tint=tint
		drift=int(job.get("done",0))>0 and kind=="fish" and not is_locked
		if changed: clock=0; _frame=0
		set_process(drift and not hide_motion)
		queue_redraw()

	func _process(dt:float)->void:
		clock+=dt
		var step:=int(clock*11.0)
		if _frame!=step: _frame=step; queue_redraw()

	func _draw()->void:
		var canvas:=Rect2(Vector2.ZERO,size)
		draw_rect(canvas,Color("#101f2a"))
		if art: draw_texture_rect(art,canvas,false)
		if is_locked: draw_rect(canvas,Color("#0d1927a6"))
		if drift: _fish()
		draw_rect(Rect2(0,0,size.x,24),Color("#0a141cf0"))
		draw_rect(Rect2(0,size.y-18,size.x,18),Color("#0a141cd0"))
		draw_line(Vector2(0,24),Vector2(size.x,24),Color("#456471"),1.0)
		draw_rect(canvas.grow(-.5),Color("#42646d"),false,1)
		if not font_: return
		var title:=str(station.get("name","工位设备"))
		draw_string(font_,Vector2(8,17),title,HORIZONTAL_ALIGNMENT_LEFT,-1,14,Color("#e8f0db"))
		var word_width:=font_.get_string_size(caption,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x
		draw_rect(Rect2(size.x-word_width-26,5,8,10),status_tint)
		draw_string(font_,Vector2(size.x-word_width-13,16),caption,HORIZONTAL_ALIGNMENT_LEFT,-1,12,status_tint)
		var diagram:="设备布局 · 尚未建设" if is_locked else "现场工位 · 状态图"
		if not job.is_empty():
			diagram+="  "+str(job.get("id",""))+"  /  "+str(job.get("phase",""))
		draw_string(font_,Vector2(8,size.y-5),diagram,HORIZONTAL_ALIGNMENT_LEFT,-1,11,Color("#a9c1bd"))

	func _fish()->void:
		# This is only a stage glyph over the visible job; it never represents catch quantity.
		var stamp:=Vector2(384,142)
		var scale_xy:=size/stamp
		var t:=clock if not hide_motion else 0.0
		var stage:=float(job.get("done",0))/maxf(1.0,float(job.get("days",1)))
		for i in range(1 if stage<.65 else 2):
			var pos:=Vector2(140+i*89+17*sin(t*1.1+float(i)),72+i*11+4*sin(t*2.0+i))
			var a:=.83+stage*.46
			var side:=1 if cos(t*1.1+float(i))>=0 else -1
			var bod:=PackedVector2Array()
			for v in [Vector2(-13,0),Vector2(-7,-6),Vector2(5,-5),Vector2(12,-1),Vector2(10,4),Vector2(1,7),Vector2(-7,4)]:
				bod.append((pos+Vector2(v.x*side,v.y)*a)*scale_xy)
			draw_colored_polygon(bod,Color("#8edecd"))
			var tail:=PackedVector2Array()
			for v in [Vector2(-9,0),Vector2(-20,-6),Vector2(-18,0),Vector2(-20,6)]:
				tail.append((pos+Vector2(v.x*side,v.y)*a)*scale_xy)
			draw_colored_polygon(tail,Color("#569eab"))
			var eye:Vector2=(pos+Vector2(7*side,-2)*a)*scale_xy
			draw_rect(Rect2(eye,Vector2(1.6,1.6)),Color("#153c54"))
			draw_line((pos+Vector2(-6*side,1)*a)*scale_xy,(pos+Vector2(5*side,1)*a)*scale_xy,Color("#ffdd91"),1.2)

var data:Dictionary={}
var _station_id:=""
var _job_id:=""
var _is_supply:=false
var _mounted:=false
var _locked:=false
var _reduce_motion:=false
var _font:Font
var _tabs:HBoxContainer
var _panel_title:Label
var _supply_btn:Button
var _status:Label
var _grid:Label
var _room:InstrumentWindow
var _job:OptionButton
var _stage_text:Label
var _stats:Label
var _more:Label
var _meter:ProgressBar
var _menus:VBoxContainer
var _menu_scroll:ScrollContainer
var _icons:Dictionary={}
var _last_feedback:=""
var _ok_result:=true

func _ready()->void:
	custom_minimum_size=Vector2(695,272)
	if ResourceLoader.exists("res://assets/ui/NocturneSC.otf"): _font=load("res://assets/ui/NocturneSC.otf")
	_make_ui()
	_mounted=true
	present(data)

func _font_for(n:Control,sz:int,col:Color)->void:
	if _font: n.add_theme_font_override("font",_font)
	n.add_theme_font_size_override("font_size",sz)
	n.add_theme_color_override("font_color",col)

func _label(txt:String,sz:=13,col:=TEXT)->Label:
	var l:=Label.new()
	l.text=txt
	l.clip_text=true
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_font_for(l,sz,col)
	return l

func _style(col:Color,border:Color,thick:=1)->StyleBoxFlat:
	var b:=StyleBoxFlat.new()
	b.bg_color=col
	b.border_color=border
	b.border_width_left=thick; b.border_width_right=thick; b.border_width_top=thick; b.border_width_bottom=thick
	b.content_margin_left=7; b.content_margin_right=7
	return b

func _theme_btn(b:Button,primary:=false)->void:
	b.clip_text=true
	b.custom_minimum_size=Vector2(38,25)
	_font_for(b,13,GOLD if primary else TEXT)
	b.add_theme_color_override("font_disabled_color",SUB.darkened(.28))
	b.add_theme_stylebox_override("normal",_style(Color("#254452") if primary else DARK,GOLD if primary else LINE))
	b.add_theme_stylebox_override("hover",_style(Color("#294c57"),MINT))
	b.add_theme_stylebox_override("pressed",_style(Color("#356153"),GOLD))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,GOLD,2))
	b.add_theme_stylebox_override("disabled",_style(DARK.darkened(.22),LINE.darkened(.43)))

func _button(txt:String,fn:Callable,primary:=false)->Button:
	var b:=Button.new()
	b.text=txt; b.tooltip_text=txt
	_theme_btn(b,primary)
	b.pressed.connect(fn)
	return b

func _make_ui()->void:
	var back:=Panel.new()
	back.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(back)
	back.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	back.add_theme_stylebox_override("panel",_style(PANEL,LINE))
	var outer:=VBoxContainer.new()
	outer.add_theme_constant_override("separation",5)
	add_child(outer)
	outer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	outer.offset_left=7; outer.offset_right=-7; outer.offset_top=6; outer.offset_bottom=-6
	_tabs=HBoxContainer.new()
	_tabs.add_theme_constant_override("separation",4)
	outer.add_child(_tabs)
	var split:=HBoxContainer.new()
	split.add_theme_constant_override("separation",7)
	split.size_flags_vertical=Control.SIZE_EXPAND_FILL
	outer.add_child(split)
	var left:=VBoxContainer.new()
	left.add_theme_constant_override("separation",4)
	left.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	split.add_child(left)
	_room=InstrumentWindow.new()
	_room.custom_minimum_size=Vector2(349,104)
	_room.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	_room.size_flags_vertical=Control.SIZE_EXPAND_FILL
	_room.mouse_filter=Control.MOUSE_FILTER_IGNORE
	left.add_child(_room)
	_grid=_label("",13,MINT)
	_grid.custom_minimum_size.y=21
	left.add_child(_grid)
	_stats=_label("",13,TEXT)
	_stats.custom_minimum_size.y=21
	left.add_child(_stats)
	_more=_label("",12,SUB)
	_more.custom_minimum_size.y=19
	left.add_child(_more)
	_meter=ProgressBar.new()
	_meter.show_percentage=false
	_meter.max_value=1
	_meter.custom_minimum_size.y=5
	_meter.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_meter.add_theme_stylebox_override("background",_style(DARK,LINE))
	_meter.add_theme_stylebox_override("fill",_style(MINT,MINT))
	left.add_child(_meter)
	var right:=PanelContainer.new()
	right.custom_minimum_size.x=291
	right.add_theme_stylebox_override("panel",_style(DARK,LINE))
	split.add_child(right)
	var side:=VBoxContainer.new()
	side.add_theme_constant_override("separation",4)
	right.add_child(side)
	var header:=HBoxContainer.new()
	header.add_theme_constant_override("separation",4)
	side.add_child(header)
	_panel_title=_label("作业面板",15,GOLD)
	_panel_title.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	header.add_child(_panel_title)
	_supply_btn=_button("公用事项",_toggle_supply)
	_supply_btn.custom_minimum_size.x=90
	header.add_child(_supply_btn)
	_job=OptionButton.new()
	_theme_btn(_job)
	_job.item_selected.connect(_job_selected)
	if _font: _job.get_popup().add_theme_font_override("font",_font)
	side.add_child(_job)
	_stage_text=_label("",12,SUB)
	_stage_text.custom_minimum_size.y=20
	side.add_child(_stage_text)
	_menu_scroll=ScrollContainer.new()
	_menu_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	_menu_scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL
	side.add_child(_menu_scroll)
	_menus=VBoxContainer.new()
	_menus.add_theme_constant_override("separation",4)
	_menus.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	_menu_scroll.add_child(_menus)
	_status=_label("",12,SUB)
	_status.custom_minimum_size.y=20
	outer.add_child(_status)

func _arr(v:Variant)->Array: return v if v is Array else []
func _dict(v:Variant)->Dictionary: return v if v is Dictionary else {}
func _rig(id:String)->Dictionary:
	for row in _arr(data.get("stations",[])):
		if row is Dictionary and str(row.get("id",""))==id: return row
	return {}

func _texture(kind:String)->Texture2D:
	if not kind in ROLES: return null
	if not _icons.has(kind):
		var path:="res://assets/environments/industry_"+kind+".png"
		_icons[kind]=load(path) if ResourceLoader.exists(path) else null
	return _icons[kind]

func present(view:Dictionary)->void:
	var source:=view
	if view.has("industry") and view.industry is Dictionary: source=view.industry
	data=source.duplicate(true)
	if not _mounted: return
	_locked=false
	if _rig(_station_id).is_empty():
		_station_id=""; _job_id=""
		for id in ORDER:
			var r:=_rig(id)
			if not r.is_empty(): _station_id=id; break
		if _station_id.is_empty() and not _arr(data.get("stations",[])).is_empty():
			_station_id=str(_dict(data.stations[0]).get("id",""))
	_rebuild(true)

func set_station(id:String)->bool:
	var r:=_rig(id)
	if r.is_empty(): return false
	if _station_id!=id:
		_station_id=id
		_job_id=""
		_is_supply=false
		if _mounted: _rebuild(true)
		station_changed.emit(id)
	return true

func set_reduced_motion(on:bool)->void:
	_reduce_motion=on
	if _mounted: _rebuild(false)

func report_result(ok:bool,message:String)->void:
	_locked=false
	_last_feedback=message
	_ok_result=ok
	if _mounted: _rebuild(false)

func _job_selected(idx:int)->void:
	_job_id=str(_job.get_item_metadata(idx)) if idx>=0 else ""
	_rebuild(false)

func _current_job(r:Dictionary)->Dictionary:
	var rows:=_arr(r.get("jobs",[]))
	for j in rows:
		if j is Dictionary and str(j.get("id",""))==_job_id: return j
	return _dict(rows[0]) if not rows.is_empty() else {}

func _clear(host:Node)->void:
	for c in host.get_children(): host.remove_child(c); c.queue_free()

func _toggle_supply()->void:
	_is_supply=not _is_supply
	_rebuild(false)

func _state(r:Dictionary,j:Dictionary)->String:
	if not bool(r.get("installed",false)): return "unbuilt"
	if j.is_empty(): return "idle"
	if bool(j.get("ready",false)): return "aged" if bool(j.get("aging",false)) else "ready"
	if bool(j.get("paused",false)): return "paused"
	var reason:=str(r.get("pause",""))
	if reason in PAUSES and reason!="ready" and not bool(j.get("started",false)):
		# A station-level last pause is distinct from this job being unstarted.
		var report:=_dict(data.get("last",{}))
		for hit in _arr(report.get("held",[])):
			if hit is Dictionary and str(hit.get("job",""))==str(j.get("id","")): return "paused"
	if bool(j.get("started",false)) or int(j.get("done",0))>0: return "work"
	return "queued"

func _display_caption(r:Dictionary,j:Dictionary,key:String)->String:
	match key:
		"unbuilt": return "未建设 · 布局预览"
		"idle": return "待机 · 无工单"
		"ready": return "完工 · 待取"
		"aged": return "完工 · 正熟藏"
		"paused": return "昨夜受阻"
		"work": return "进行中 · "+str(j.get("phase","加工"))
		_: return "已排产 · 未开工"

func _rebuild(all:bool)->void:
	var r:=_rig(_station_id)
	var kind:=str(r.get("kind",""))
	var cur:=_current_job(r)
	var state_name:=_state(r,cur)
	var state_tint:=ALERT if state_name=="paused" else (GOLD if state_name in ["unbuilt","ready","aged"] else MINT)
	_room.show_station(_font,_texture(kind),r,cur,state_name,_display_caption(r,cur,state_name),state_tint,_reduce_motion)
	if all:
		_clear(_tabs)
		for id in ORDER:
			var row:=_rig(id)
			if row.is_empty(): continue
			var k:=str(row.get("kind",""))
			var label:=str(ROLES.get(k,[row.get("name",id)])[0])
			var txt:=label
			if not bool(row.get("installed",false)): txt="◇ "+label
			else:
				var n:=_arr(row.get("jobs",[])).size()
				if n>0: txt+=" "+str(n)
			var b:=_button(txt,set_station.bind(id),id==_station_id)
			b.tooltip_text=str(row.get("name",id))+" · "+("未建设" if not bool(row.get("installed",false)) else "已建设")
			b.size_flags_horizontal=Control.SIZE_EXPAND_FILL
			_tabs.add_child(b)
	var maximum:=int(data.get("power_max",0))
	var power:=int(data.get("power",0))
	var last:=_dict(data.get("last",{}))
	var power_text:="储电 %d/%d"%[power,maximum] if maximum>0 else "储电 %d"%power
	var grid_text:=""
	if data.get("grid_enabled") is bool: grid_text=" · 今夜电已约" if data.grid_enabled else " · 今夜电未约"
	_grid.text=power_text+" · 昨夜用 %d"%int(last.get("power_used",0))+grid_text
	_grid.tooltip_text=_grid.text+" · 昨夜服务电 %d / 电仓 %d"%[int(last.get("external_used",0)),int(last.get("stored_used",0))]
	_grid.add_theme_color_override("font_color",MINT if power>0 else ALERT)
	var stats: Array=["机况 %d%%"%int(r.get("wear",0))] if bool(r.get("installed",false)) else ["工位未部署"]
	var req:=int(r.get("need_power",-1))
	if req>=0: stats.append("单批需电 %d"%req)
	var pri:=int(r.get("priority",-1))
	if pri>=0: stats.append("调度 %d"%pri)
	var mod:=str(r.get("module_label",""))
	if not mod.is_empty(): stats.append(mod)
	_stats.text=" · ".join(stats)
	_stats.tooltip_text=_stats.text
	var facts: Array[String]=[]
	if state_name=="paused":
		var code:=str(cur.get("pause",""))
		if code.is_empty(): code=str(r.get("pause",""))
		facts.append(str(PAUSES.get(code,r.get("pause_label","检查晨报"))))
	if kind=="water":
		facts.append("滤纹余 %d"%int(data.get("filter",0)))
		facts.append("退相架 %d"%int(data.get("spent_filters",0)))
	if not cur.is_empty():
		var tank:=_dict(cur.get("tank",{}))
		var hydro:=_dict(cur.get("hydro",{}))
		if not tank.is_empty():
			facts.append("水 %d / 饲 %d / 清度 %d / 压力 %d"%[int(tank.get("water",0)),int(tank.get("feed",0)),int(tank.get("clarity",0)),int(tank.get("stress",0))])
		if not hydro.is_empty(): facts.append("活力 %d / 储水 %d"%[int(hydro.get("vigor",0)),int(hydro.get("reserve",0))])
		if kind=="brew" and bool(cur.get("ready",false)): facts.append("熟藏 %d 夜"%int(cur.get("age",0)))
		facts.append("品级 %d"%int(cur.get("quality",0)))
	if facts.is_empty(): facts.append("设备图仅作位置识别；以工单和晨报为准。")
	_more.text=" · ".join(facts)
	_more.tooltip_text=_more.text
	_more.add_theme_color_override("font_color",ALERT if state_name=="paused" else SUB)
	var days:=maxi(1,int(cur.get("days",1)))
	var done:=clampi(int(cur.get("done",0)),0,days)
	_meter.visible=not cur.is_empty()
	_meter.max_value=days; _meter.value=done
	_meter.tooltip_text="已处理 %d / %d 夜"%[done,days]
	_refresh_jobs(r,cur)
	_refresh_commands(r,cur)
	_status.text=_last_feedback if not _last_feedback.is_empty() else "带「◇」的工位尚未建设 · 供给、排产和领料按实际账目执行。"
	_status.tooltip_text=_status.text
	_status.add_theme_color_override("font_color",MINT if _ok_result else ALERT)

func _refresh_jobs(r:Dictionary,j:Dictionary)->void:
	_job.clear()
	var rows:=_arr(r.get("jobs",[]))
	_job.disabled=rows.is_empty()
	if rows.is_empty():
		_job.add_item("当前没有工单")
	else:
		for x in rows:
			if not x is Dictionary: continue
			var idx:=_job.item_count
			var jobid:=str(x.get("id",""))
			_job.add_item(str(x.get("name",jobid))+" · "+str(x.get("phase","工单")))
			_job.set_item_metadata(idx,jobid)
			if jobid==str(j.get("id","")): _job.select(idx)
	_stage_text.text=("%s · %d/%d 夜"%[j.get("phase",""),int(j.get("done",0)),int(j.get("days",1))]) if not j.is_empty() else "设置公用电量，或从可用工单开始。"
	_stage_text.tooltip_text=_stage_text.text

func _refresh_commands(r:Dictionary,j:Dictionary)->void:
	_panel_title.text="公用电仓与补给" if _is_supply else "工位操作"
	_supply_btn.text="返回工位" if _is_supply else "公用事项"
	_clear(_menus)
	var rows: Array=[]
	if _is_supply:
		for entry in _arr(data.get("buttons",[])):
			if entry is Dictionary and (not _dict(entry.get("args",{})).has("rig") or str(entry.get("action","")) in ["ind_collect_filter"]):
				rows.append(entry)
	else:
		rows=_arr(r.get("controls",[]))
	var matches: Array=[]
	for entry in rows:
		if not entry is Dictionary or not str(entry.get("action","")).begins_with("ind_"): continue
		var args:=_dict(entry.get("args",{}))
		if args.has("job") and not j.is_empty() and str(args.job)!=str(j.get("id","")): continue
		matches.append(entry)
	matches.sort_custom(func(a:Dictionary,b:Dictionary): return _command_priority(str(a.get("action","")))<_command_priority(str(b.get("action",""))))
	if matches.is_empty():
		var none:=_label("没有可显示的操作。",12,SUB)
		_menus.add_child(none)
	for entry in matches:
		var id:=str(entry.get("action",""))
		var label:=str(entry.get("label",id))
		var b:=_button(label,_command.bind(id,_dict(entry.get("args",{})).duplicate(true)),_command_priority(id)<=1)
		b.disabled=bool(entry.get("disabled",false)) or _locked
		b.tooltip_text=label+("（当前条件未满足）" if b.disabled else "")
		b.custom_minimum_size.y=25
		_menus.add_child(b)

func _command_priority(id:String)->int:
	if id in ["ind_collect","ind_build","ind_power"]: return 0
	if id in ["ind_queue","ind_tank_water","ind_tank_feed","ind_filter"]: return 1
	if id in ["ind_age","ind_service","ind_collect_filter","ind_permit"]: return 2
	if id in ["ind_cancel","ind_supply","ind_transfer_care"]: return 3
	return 4

func _command(id:String,args:Dictionary)->void:
	if _locked or not id.begins_with("ind_"): return
	_locked=true
	for button in _menus.get_children():
		if button is Button: button.disabled=true
	command_requested.emit(id,args)

func panel_debug()->Dictionary:
	var r:=_rig(_station_id)
	var j:=_current_job(r)
	return {"station":_station_id,"kind":str(r.get("kind","")),"state":_state(r,j),"grid":_grid.text,"stats":_stats.text,
		"detail":_more.text,"job":str(j.get("id","")),"done":int(j.get("done",0)),"days":int(j.get("days",0)),
		"rows":_menus.get_child_count(),"loaded":_room.art!=null,"selected_supply":_is_supply}

