extends Control
const RentNote=preload("res://src/rent_note.gd")
const LeaseWelcome=preload("res://src/lease_welcome.gd")
var _lease_welcome_new:=false
var _lease_resolution_sheet:Dictionary={}
const VaultSkin=preload("res://src/vault_skin.gd")
const NeutralArt=preload("res://src/runtime_art01_sheet.gd")
var _vault_reply:=""
const LiveCaseBoard=preload("res://src/case_live_board.gd")
var case_desk
const PhysicalCounter=preload("res://src/physical_counter.gd")
const FrontAppointmentStage=preload("res://src/booth_stage.gd")
const FrontOwnedBottle=preload("res://src/front_owned_bottle_view.gd")
const FRONT_PORTRAITS:={"ji_bai":"res://assets/characters/ji_bai.png","song_ce":"res://assets/characters/song_ce.png","he_shuan":"res://assets/characters/he_shuan.png"}
const FRONT_PAPER_MODES:=["wholesale","equipment","staple","second_bottle","registry","routine_review","service_slip","paper_trade"]
const IDENTITY_DUTY_MATCH:="值班印与今日班表同号。有权核对，不代表有权替你签货。"
const IDENTITY_DUTY_MISMATCH:="值班印和今日班表对不上，需要转送复核。"
const WHITE_APPRAISAL_MODE: String = "white_appraisal_slip"
const WHITE_APPRAISAL_PUBLIC_LINES: Array[String] = ["内缘有脱层，目录戳与材质组不吻合。估值偏低。", "齿边有正常磨损；登记与出厂组一致。估值普通。", "封边和登记无缺，存放记录完整。估值较高。"]
const WITNESS_MODE:String="original_witness_slip"
const WITNESS_PUBLIC_CLUE:String="日期与柜台号相符；此记录不转移任何货权。"
var _witness_mounted:bool=false
var _witness_epoch:int=0
var _witness_press_sequence:int=0
var _witness_press:Dictionary={}
var _witness_dispatch:Dictionary={}
var physical:Control
const Core=preload("res://src/core.gd")
const LaunchLocale=preload("res://src/launch_locale.gd")
const ArchiveAudio=preload("res://src/archive_audio.gd")
const WholesaleBoard=preload("res://src/wholesale_board.gd")
const EquipmentBoard=preload("res://src/equipment_board.gd")
const StapleBoard=preload("res://src/staple_board.gd")
const SecondBottleBoard=preload("res://src/second_bottle_board.gd")
const RegistryBoard=preload("res://src/registry_board.gd")
const CleanLampBoard=preload("res://src/care_registry_board.gd")
const RoutineDesk=preload("res://src/routine_desk_stage.gd")
const Content=preload("res://src/content.gd")
const SizeX=960
const SizeY=540
const INK=Color("#101b20")
const PANEL=Color("#17292d")
const BORDER=Color("#3d6461")
const TEXT=Color("#e2debc")
const MUTED=Color("#adbbb2")
const GOLD=Color("#efd28c")
const AQUA=Color("#89d9bc")
const RED=Color("#f59883")
const CODES={"NEW_GAME":"已开新档。规矩很简单：看清货，再谈钱。","INSPECTED":"取得一条外观线索。","SCANNED":"鉴定完成，费用已入账。","QUOTE_ACCEPTED":"对方接受新价格，按成交才会记账。","COUNTERED":"对方坚持还价，仍可成交或送客。","TRADED":"成交，货物和资金已同步记账。","DECLINED":"客人离开。","MOVED":"已移入指定仓位。","CLOSED":"已锁门。查阅账本再开始下一天。","NEXT_DAY":"开始新的一天。","NO_CASH":"现金不足，未扣款。","NO_SPACE":"仓格不足，未成交。","WRONG_ITEM":"这不是当前顾客要的商品。","STALE":"状态已改变，指令未执行。","ALREADY_INSPECTED":"外观已经检查。","ALREADY_SCANNED":"这件货已经鉴定，不重复收费。","OVER_BUDGET":"报价超出顾客预算。","INVALID_SLOT":"空间不足或仓位越界。","QUOTE_EXHAUSTED":"本次来访的议价已结束。","SAME_SLOT":"货物已在此仓位。","NO_ITEM":"先选中一件商品。","NOT_SETTLED":"先结束当天营业。","BAD_SAVE":"存档无效。"}

var launch_text:RefCounted
var catalog:=Content.load_all()
var core:=Core.new(catalog)
var slots:RefCounted
var shell:Control
var screen:Control
const PreserverInputTray=preload("res://src/preserver_input_tray.gd")
var _preserver_tray:Control
var _preserver_tray_open:bool=false
var _preserver_epoch:int=0
var _preserver_submitted_epoch:int=-1
var _preserver_dispatch_epoch:int=-1
var _preserver_collect_dispatch:Dictionary={}
var font:Font
var status:Label
var price:SpinBox
var selection:=""
var toast:=""
var detail_mode:=""
var _counter_backroom_armed:Dictionary={}
var _counter_backroom_epoch:int=0
var _counter_backroom_dispatch_permit:Dictionary={}
# Local paper visibility follows the visit that explicitly opened it, never the save.
var _front_slip_visit_id:=""
var _bunk_paper_scope:Dictionary={}
# Transient UI authority for the newly bridged seasonal paper only; never saved.
var _seasonal_paper_grab:Dictionary={}
var _seasonal_paper_pick:Dictionary={}
var _bunk_bottle_inline:=false
var _front_bottle_pad
var _front_bottle_stamp:Dictionary={}
var _front_bottle_grab:Dictionary={}
var _front_bottle_serial:=0
var _front_bottle_faces:=1
var _front_bottle_back:=false
var menu_visible:=true
var seed_field:LineEdit
var _career_prev:Button
var _career_next:Button
var _career_current:Label
var _career_position:Label
var _career_blurb:Label
var _career_start:Button
var _difficulty_prev:Button
var _difficulty_next:Button
var _difficulty_current:Label
var _difficulty_position:Label
var selected_slot:=1
var volume_on:=true
var sound:AudioStreamPlayer
var room_sound:AudioStreamPlayer
var archive_voice:AudioStreamPlayer
var cached_assets:Dictionary={}
var dialogues:Dictionary={}
var shot_dir:=""
var testing:=false
var last_trade_msec:=-1000
var drag_at:=Vector2.ZERO
var drag_uid:=""
var blink:=false
var visitor_picture:TextureRect
var visitor_col:=0
var portrait_indexes:Dictionary={}
var item_indexes:Dictionary={}
var bay_page:=0
var _night_slip_state:Dictionary={}
# Synchronous read-only ShiftFold handoff. Never serialized.
var _desk_first_morning_fold:Dictionary={}
var group_select:Array[String]=[]
var stock_group_shadow
var exp_tab:="ops"
var appraiser_script:Script
var walk_script:Script
var industry_board_script:Script
var ind_visual_focus:=""
var industry_icons:Dictionary={}
var show_setup:=false
var selected_traits:Array[String]=[]
var custom_options:Dictionary={}
var saved_career:="broker"
var saved_preset:="normal"
var saved_seed:=""
var tutorial_on:=false
var automatic_stow:=false
var walk_control:Control
var wholesale_board:Control
var wholesale_open_focus:=false
var wholesale_lobby_focus:=false
var equipment_board:Control
var equipment_origin:=""
var equipment_pane:="orders"
var equipment_open_focus:=false
var equipment_lobby_focus:=false
var equipment_ui_rev:=-1
var equipment_feedback:=""
var equipment_warn:=false
var equipment_target:=""
var staple_board:Control
var staple_origin:=""
var staple_opening:=false
var staple_lobby_focus:=false
var staple_seen_rev:=-1
var staple_feedback:=""
var staple_bad:=false
var bottle_board:Control
var bottle_origin:=""
var bottle_opening:=false
var bottle_seen_rev:=-1
var bottle_feedback:=""
var bottle_denied:=false
var bottle_counter_focus:=false
var registry_board:Control
var registry_origin:=""
var registry_seen_rev:=-1
var registry_feedback:=""
var registry_denied:=false
var registry_return_focus:Dictionary={}
var routine_board:Control
var routine_toast:=""
var routine_denied:=false
var care_board:Control
var care_origin:=""
var care_seen_rev:=-1
var care_feedback:=""
var care_denied:=false
var care_native_target:=""
var care_native_focus:=false
const EXP_TABS={"market":"市场与买断","ops":"工坊与箱卡","rats":"鼠舍","industry":"产业线","lore":"人物与治安","visits":"预约簿","tickets":"票档","loan":"产权分期","bulletin":"公告板","longgame":"买断后"}
const R3_MESSAGES={
	"ROTATED":"已在原位旋转。","GROUP_ROTATED":"整组旋转成功。","BAD_GROUP":"同页选择两件以上才可整组旋转。",
	"STOCK_MAX":"外仓页数已达上限。","MODULE_PENDING":"该模块当前不可用。","OPS_OK":"工坊状态已更新。",
	"STACK_MEMBER":"先选整叠或分出一件。","STACK_PROOF":"只有已经鉴定的货可合放。","STACK_LIMIT":"此商品不能再叠或超过上限。","STACK_MISMATCH":"品质、真伪或来源不同；分别摆放。","STACK_EMPTY":"没有可分出的同叠货。","DISPLAY_FULL":"现有展架只容三份陈列。",
	"RAT_FEED":"已补给鼠舍。","RAT_WATER":"已补给鼠舍。","BAD_EXPANSION":"经营扩展存档无法读取。",
}

var _draining_exit:=false

func _request_exit() -> void:
	# Only player-initiated application shutdown. State commits already own the save.
	if _draining_exit:return
	_draining_exit=true
	var tree:=get_tree()
	get_window().gui_disable_input=true
	set_process_input(false)
	set_process_unhandled_input(false)
	volume_on=false
	var pending:=false
	for node in find_children("*","AudioStreamPlayer",true,false):
		var player:=node as AudioStreamPlayer
		if player.stream==null:continue
		pending=true
		player.stop()
		player.stream=null
	if pending:
		# Stop is consumed by the audio thread, not the frame that requested it.
		# Wait for two observed mix boundaries (stop + release); no sleep on mute.
		# Devices that cannot report a clock must not block closing indefinitely.
		var began:=Time.get_ticks_usec()
		var prev:=began-roundi(AudioServer.get_time_since_last_mix()*1000000.0)
		var cycles:=0
		while cycles<2 and Time.get_ticks_usec()-began<130000:
			await tree.process_frame
			var now:=Time.get_ticks_usec()-roundi(AudioServer.get_time_since_last_mix()*1000000.0)
			if now-prev>500:
				cycles+=1
				prev=now
		if OS.is_stdout_verbose():print("B17 release cycles=",cycles," elapsed_us=",Time.get_ticks_usec()-began)
	tree.quit()

func _ready() -> void:
	get_window().title="NOCTURNE  ·  梯潮港夜班当铺"
	get_tree().auto_accept_quit=false
	get_window().close_requested.connect(_request_exit)
	get_window().focus_exited.connect(_front_bottle_focus_lost)
	get_window().focus_exited.connect(_witness_window_focus_out)
	get_window().focus_entered.connect(_witness_window_focus_in)
	launch_text=LaunchLocale.new()
	tree_exiting.connect(launch_text.close)
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	if ResourceLoader.exists("res://src/appraisal_3d.gd"): appraiser_script=load("res://src/appraisal_3d.gd")
	if ResourceLoader.exists("res://src/nightwalk.gd"): walk_script=load("res://src/nightwalk.gd")
	if ResourceLoader.exists("res://src/industry_board.gd"): industry_board_script=load("res://src/industry_board.gd")
	if FileAccess.file_exists("res://assets/items/industry_index.json"):
		var icons:Variant=JSON.parse_string(FileAccess.get_file_as_string("res://assets/items/industry_index.json"))
		if icons is Dictionary: industry_icons=icons
	for pair in [["characters","portraits"],["items","items"]]:
		var path:="res://assets/%s/index.json"%pair[0]
		if FileAccess.file_exists(path):
			var table:Variant=JSON.parse_string(FileAccess.get_file_as_string(path))
			if table is Dictionary:
				if pair[0]=="characters": portrait_indexes=table
				else: item_indexes=table
	var lines:Variant=JSON.parse_string(FileAccess.get_file_as_string("res://data/narrative/dialogues.json"))
	if lines is Array:
		for row in lines: dialogues[row.id]=row.zh
	var script_path:="res://src/save_slots.gd"
	if ResourceLoader.exists(script_path):
		var script:Script=load(script_path)
		slots=script.new()
	if ResourceLoader.exists("res://assets/ui/NocturneSC.otf"):
		font=load("res://assets/ui/NocturneSC.otf")
	sound=AudioStreamPlayer.new()
	add_child(sound)
	sound.volume_db=-12.0
	room_sound=AudioStreamPlayer.new()
	add_child(room_sound)
	room_sound.volume_db=-24.0
	room_sound.finished.connect(func(): if volume_on and not menu_visible: room_sound.play())
	shell=Control.new()
	shell.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(shell)
	# Native verification runs only from external tests. Player arguments never select a testing schedule.
	_render()
	var timer:=Timer.new()
	timer.wait_time=4.3
	timer.autostart=true
	timer.timeout.connect(_blink)
	add_child(timer)

func _tex(path:String) -> Texture2D:
	if path not in cached_assets:
		cached_assets[path]=load(path) if ResourceLoader.exists(path) else null
	return cached_assets[path]

func _sprite(parent:Control, path:String, area:Rect2, region:Rect2=Rect2()) -> TextureRect:
	var t:=_tex(path)
	if not t: return null
	var node:=TextureRect.new()
	node.mouse_filter=Control.MOUSE_FILTER_IGNORE
	node.position=area.position
	node.size=area.size
	node.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	if region.size.x>0:
		var at:=AtlasTexture.new()
		at.atlas=t
		at.region=region
		at.filter_clip=true
		node.texture=at
	else: node.texture=t
	parent.add_child(node)
	return node

func _box(parent:Control, x:float,y:float,w:float,h:float,bg:Color,edge:Color=BORDER) -> Panel:
	var p:=Panel.new()
	p.position=Vector2(x,y)
	p.size=Vector2(w,h)
	p.mouse_filter=Control.MOUSE_FILTER_IGNORE
	p.add_theme_stylebox_override("panel",_style(bg,edge))
	parent.add_child(p)
	return p

func _style(bg:Color,edge:Color) -> StyleBoxFlat:
	var st:=StyleBoxFlat.new()
	st.bg_color=bg
	st.border_width_left=1
	st.border_width_right=1
	st.border_width_top=1
	st.border_width_bottom=1
	st.border_color=edge
	st.content_margin_left=8
	st.content_margin_right=8
	return st

func _label(parent:Control,txt:String,x:float,y:float,w:float,h:float,sz:int=15,col:Color=TEXT,wrap:bool=false) -> Label:
	var l:=Label.new()
	l.text=txt.replace(" · ","  ").replace(" / ","  ")
	l.position=Vector2(x,y)
	l.size=Vector2(w,h)
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	if font: l.add_theme_font_override("font",font)
	l.add_theme_font_size_override("font_size",sz)
	l.add_theme_color_override("font_color",col)
	l.clip_text=not wrap
	l.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	if wrap: l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	parent.add_child(l)
	return l

# Fixed-size translated copy: set wrapping before text to avoid stale multiline minimum width.
func _launch_copy(parent:Control,txt:String,x:float,y:float,w:float,h:float,sz:int,col:Color)->Label:
	var label:=_label(parent,"",x,y,w,h,sz,col)
	label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	label.clip_text=true
	label.text=txt
	label.size=Vector2(w,h)
	return label

func _btn(parent:Control,txt:String,x:float,y:float,w:float,h:float,fn:Callable,off:bool=false,accent:bool=false) -> Button:
	var b:=Button.new()
	b.position=Vector2(x,y)
	b.size=Vector2(w,h)
	b.text=txt.replace(" · ","  ").replace(" / ","  ")
	b.tooltip_text=b.text if b.text.length()*14>w else ""
	b.disabled=off
	b.clip_text=true
	if font: b.add_theme_font_override("font",font)
	b.add_theme_font_size_override("font_size",14)
	b.add_theme_color_override("font_color",GOLD if accent else TEXT)
	b.add_theme_color_override("font_hover_color",Color.WHITE)
	b.add_theme_color_override("font_disabled_color",Color("#778884"))
	b.add_theme_stylebox_override("normal",_style(Color("#283c3d") if accent else INK,GOLD if accent else BORDER))
	b.add_theme_stylebox_override("hover",_style(Color("#355855"),AQUA))
	b.add_theme_stylebox_override("pressed",_style(Color("#375c51"),GOLD))
	b.add_theme_stylebox_override("focus",_style(Color.TRANSPARENT,GOLD))
	b.add_theme_stylebox_override("disabled",_style(Color("#192629"),Color("#314746")))
	b.pressed.connect(fn)
	parent.add_child(b)
	return b

func _sound(id:String) -> void:
	if not volume_on: return
	for ext in ["wav","ogg"]:
		var path:="res://assets/audio/%s.%s"%[id,ext]
		if ResourceLoader.exists(path):
			sound.stream=load(path)
			sound.play()
			return

func _ambient() -> void:
	if not volume_on:
		room_sound.stop()
		return
	if ResourceLoader.exists("res://assets/audio/station.wav") and not room_sound.playing:
		room_sound.stream=load("res://assets/audio/station.wav")
		room_sound.play()

func _new_game(surface:int) -> void:
	last_knock=-1
	# Read only the qualified role presently shown on the actual title surface.
	# An old/invalid chooser must not silently start as the default role.
	if not _career_surface(surface) or not is_instance_valid(_career_start) or _career_start.disabled:return
	var roles:=_career_rows(core.career_options())
	var index:=_career_index(roles)
	if index<0 or _career_current.get_meta("career_id","")!=saved_career:return
	if _career_current.text!=_career_name(roles[index]):return
	var p:String=saved_career
	var d:String=_difficulty_id(_difficulty_rows(core.career_options()))
	if d.is_empty():return
	var seed:=seed_field.text.to_int() if not seed_field.text.strip_edges().is_empty() else randi_range(1,2147483646)
	var r:=core.start(seed,p,str(d),selected_traits,custom_options if str(d)=="custom" else {},true,not tutorial_on,tutorial_on,true,"day1_only" if tutorial_on else "free")
	if not r.ok:
		toast=_explain(r.code)
	else:
		menu_visible=false
		detail_mode=""
		_front_slip_visit_id=""
		selection=""
		if is_instance_valid(wholesale_board): wholesale_board.forget_visit()
		_equipment_forget()
		_staple_forget()
		_bottle_forget()
		_registry_forget()
		_care_forget()
		_lease_welcome_new=not LeaseWelcome.terms(core.view()).is_empty()
		toast=_ui("status.newgame",CODES.NEW_GAME)
		_sound("door")
		_ambient()
		_save(0,false)
	_render()

func _ui(key:String,original:String,args:Dictionary={}) -> String:
	return launch_text.text(key,original,args) if launch_text else (original if args.is_empty() else original.format(args))

func _launch_english() -> bool:
	return is_instance_valid(launch_text) and launch_text.is_english()

func _toggle_launch_language() -> void:
	if not is_instance_valid(launch_text): return
	var changed:bool=launch_text.choose(launch_text.next_language())
	toast=_ui("launch.lang_saved","显示语言已保存。") if changed else _ui("launch.lang_failed","无法保存显示语言，未更改。")
	_render()

func _explain(code:String) -> String:
	match code:
		"APPRAISAL_REGISTERED":return "Registered. No fee. Visits depend on the schedule." if _launch_english() else "代鉴已登记，未收费。来客仍按原排班。"
		"APPRAISAL_REGISTER_PREP":return "Register during morning preparation only." if _launch_english() else "只能在晨间开门前登记。"
		"APPRAISAL_NOT_QUALIFIED":return "Use your guide and judge by hand. Scanning alone doesn’t count." if _launch_english() else "请使用手册亲手验对；扫描本身不算。"
		"PORTRAIT_CORRECTION_WRONG_CELL":return "Check the original route and choose Other slip." if _launch_english() else "请核对原路签，选择非本联。"
		"PORTRAIT_CORRECTION_ALREADY":return "Already amended. The original remains on file." if _launch_english() else "这一案已补正；原签仍保留。"
		"PORTRAIT_CORRECTION_NO_MISTAKE":return "There is no incorrect filing to amend." if _launch_english() else "这一案没有可追加更正的错误签。"
		"PORTRAIT_NO_VISITOR","PORTRAIT_WRONG_PAPER":return "The visit has ended or changed. Read the original only." if _launch_english() else "柜口已换班或换客；原纸只能翻阅。"
		"CIVIC_COPY_WRONG_PAPER","CIVIC_COPY_NOT_PRESENT":return "This copy session is no longer current." if _launch_english() else "这份副联或本次接洽已不是当前场次。"
		"CIVIC_COPY_WAIT","CIVIC_COPY_BUSY":return "The side window is busy. Try later today." if _launch_english() else "侧窗暂时不能办理，今天可稍后再来。"
		"CIVIC_COPY_ALREADY_BOOKED","CIVIC_COPY_ALREADY_RECEIVED":return "This copy is already on record." if _launch_english() else "这份副联已有记录，不重复办理。"
		"APPRAISAL_ALREADY_REGISTERED":return "Already registered." if _launch_english() else "已经登记，无须重复。"
	return _ui("status."+code,CODES.get(code,R3_MESSAGES.get(code,code)))

func _save(slot:int,feedback:bool=true) -> bool:
	if not slots or core.state.is_empty():
		if feedback: toast=_ui("save.missing_state","当前没有可保存的进度。")
		return false
	var r:Dictionary=slots.write(slot,core.snapshot(),Callable(core,"validate"))
	if feedback: toast=_ui("save.saved","已保存到槽位 {slot}。",{"slot":slot}) if r.ok else _ui("save.failed","存档失败：")+(" / "+str(r.code) if not _launch_english() else "")
	return r.ok

func _load(slot:int) -> void:
	if not slots:
		toast=_ui("save.unavailable","读档模块不可用。")
		_render()
		return
	var r:Dictionary=slots.read(slot,Callable(core,"validate"))
	if not r.ok:
		if not _launch_english(): toast="槽位 %d 无可用存档：%s"%[slot,r.code]
		elif r.code=="EMPTY":
			toast=_ui("save.auto_empty","没有可继续的自动存档。") if slot==0 else _ui("save.slot_empty","槽位 {slot} 没有存档。",{"slot":slot})
		else: toast=_ui("save.unsupported","该存档版本不受支持。") if r.code=="UNSUPPORTED" else _ui("save.bad","此存档无法读取或验证。")
	else:
		var result:=core.restore(r.state)
		if result.ok:
			_lease_welcome_new=false
			selection=""
			menu_visible=false
			detail_mode=""
			_front_slip_visit_id=""
			if is_instance_valid(wholesale_board): wholesale_board.forget_visit()
			_equipment_forget()
			_staple_forget()
			_bottle_forget()
			_registry_forget()
			_care_forget()
			if not _launch_english(): toast="已载入槽位 %d%s。"%[slot,"（从备份恢复）" if r.get("recovered",false) else ""]
			elif r.get("recovered",false): toast=_ui("save.recovered","已从备份恢复槽位 {slot}。",{"slot":slot})
			else: toast=_ui("save.auto_restore","已载入自动存档。") if slot==0 else _ui("save.restore","已载入槽位 {slot}。",{"slot":slot})
			_ambient()
		else: toast=_ui("save.bad","存档验证失败。")
	_render()

func _auto() -> void:
	if slots and not _save(0,false): toast+=" "+_ui("save.auto_failed","自动存档失败，请尝试手动保存。")

# Dispatcher seam only. No existing page mounts or calls this optional paper.
func _counter_backroom_stamp(v:Dictionary,paper:Control,kind:String) -> Dictionary:
	if kind=="separator_pickup":
		if not PhysicalCounter.COUNTER_SEPARATOR_PICKUP or menu_visible or not detail_mode.is_empty() or not is_instance_valid(screen) or not is_instance_valid(physical):return {}
		if not is_instance_valid(paper) or paper.name!=&"CounterSeparatorPickupPaper":return {}
		var row:Dictionary=physical.counter_separator_owns(paper,v)
		if row.is_empty():return {}
		return {"screen":screen.get_instance_id(),"counter":physical.get_instance_id(),"paper":paper.get_instance_id(),
			"day":v.day,"rev":v.rev,"visit":"","ticket":"","kind":kind,"row":row,"clause":""}
	if menu_visible or not detail_mode.is_empty() or not is_instance_valid(screen) or not is_instance_valid(physical):return {}
	if not is_instance_valid(paper) or paper.is_queued_for_deletion() or not paper.is_visible_in_tree():return {}
	if paper.name!=&"CounterBackroomPaper" or paper.get_parent()!=physical or physical.get_parent()!=screen:return {}
	if physical.is_queued_for_deletion() or not physical.is_visible_in_tree() or not get_window().has_focus():return {}
	if v.get("phase","")!="open" or v.get("exp",{}).get("life",{}).get("phase","")!="open" or not bool(v.get("strict_day",false)):return {}
	if not PhysicalCounter.on_counter(v) or not physical._bunk_room_clear():return {}
	if not selection.is_empty() or not drag_uid.is_empty() or not physical.pressed.is_empty() or not physical.bunk_paper_press.is_empty() or not physical.standard_paper.is_empty():return {}
	var guest:Dictionary=v.get("visit",{})
	if str(guest.get("id","")).is_empty() or physical.v.get("rev",-1)!=v.get("rev",-2) or physical.visit!=guest:return {}
	var section:String
	var action:String
	var args:Dictionary
	var clause:String=""
	if kind=="supply":
		if PhysicalCounter.commercial_ticket(v)!="sell" or guest.get("want","")!="bottled_water":return {}
		section="ops"
		action="ops_supply"
		args={"item":"bottled_water"}
	elif kind=="aftersales":
		if guest.get("side","")!="seeks" or guest.has("ticket") or not guest.has("funds_hint") or guest.get("commission",false):return {}
		var letter:Dictionary=PhysicalCounter._prep_letter_public(v)
		if letter.is_empty():return {}
		section="lore"
		action="lore_return"
		args={"id":letter.id,"choice":"log"}
		clause=letter.line
	else:return {}
	var projected:Dictionary=v.exp.get(section,{})
	if projected.get("day",-1)!=v.get("day",0):return {}
	var picked:Dictionary={}
	for source:Variant in projected.get("buttons",[]):
		if not source is Dictionary or source.get("action","")!=action or source.get("args",{})!=args:continue
		if not picked.is_empty() or source.get("disabled",false) or str(source.get("label","")).is_empty():return {}
		picked=source.duplicate(true)
	if picked.is_empty():return {}
	return {"screen":screen.get_instance_id(),"counter":physical.get_instance_id(),"paper":paper.get_instance_id(),
		"day":int(v.day),"rev":int(v.rev),"visit":str(guest.id),"ticket":str(guest.get("ticket","")),
		"kind":kind,"row":picked,"clause":clause}

func _counter_backroom_arm(paper:Control,kind:String) -> Dictionary:
	_counter_backroom_cancel()
	_counter_backroom_armed=_counter_backroom_stamp(core.view(),paper,kind)
	if not _counter_backroom_armed.is_empty():_counter_backroom_armed["epoch"]=_counter_backroom_epoch
	return _counter_backroom_armed.duplicate(true)

func _counter_backroom_cancel() -> void:
	_counter_backroom_epoch+=1
	_counter_backroom_armed.clear()
	_counter_backroom_dispatch_permit.clear()

func _counter_backroom_confirm(paper:Control,stamp:Dictionary) -> void:
	var armed:Dictionary=_counter_backroom_armed.duplicate(true)
	_counter_backroom_cancel()
	if armed.is_empty() or stamp!=armed:return
	armed.erase("epoch")
	if armed!=_counter_backroom_stamp(core.view(),paper,str(armed.kind)):return
	# Mint only after the original arm has been retired and the exact current paper rechecked.
	# The synchronous _run leg consumes this private copy before touching any other dispatch.
	armed["epoch"]=_counter_backroom_epoch
	_counter_backroom_dispatch_permit={"stamp":armed.duplicate(true),"paper":paper.get_instance_id()}
	_run(str(armed.row.action),armed.row.args,armed,paper)
	_counter_backroom_dispatch_permit.clear()


const DeskHomeNightQuay=preload("res://src/night_quay.gd")
var _desk_night:Control

func _desk_night_owns(layer:Control)->bool:
	return is_instance_valid(layer) and layer==_desk_night and not layer.is_queued_for_deletion() and layer.is_visible_in_tree() and is_instance_valid(physical) and is_instance_valid(screen) and physical.get_parent()==screen and layer.get_parent()==physical and not menu_visible and detail_mode=="night_hub"

func _desk_night_live()->bool:
	return _desk_night_owns(_desk_night)

func _desk_night_clear()->void:
	var old:Control=_desk_night
	_desk_night=null
	if is_instance_valid(old):
		old.hide()
		old.queue_free()

func _desk_night_install(desk:Control,after:Dictionary)->bool:
	if not is_instance_valid(desk) or desk!=physical or not is_instance_valid(screen) or desk.get_parent()!=screen or menu_visible or detail_mode!="night_hub":return false
	if desk.identity_readonly or desk.night_rig or DeskHomeNightQuay.home_basis(after).is_empty():return false
	_desk_night_clear()
	desk._refresh(after)
	var layer:Control=DeskHomeNightQuay.new()
	_desk_night=layer
	desk.add_child(layer)
	layer.setup(self,after,_night_slip_state,true)
	# Original desk stays fixed. Only these local forms own the pointer/focus.
	desk.queue_redraw()
	return true

func _desk_close_current_counter(desk:Control)->void:
	var eligible:bool=is_instance_valid(desk) and desk==physical and is_instance_valid(screen) and desk.get_parent()==screen and not desk.identity_readonly and desk._bunk_room_clear()
	var v:Dictionary=core.view()
	eligible=eligible and v.get("strict_day")==true and v.get("phase")=="open" and v.get("visit",null)=={} and v.get("visits_left",-1)==0
	_run("close",{}, {},null,null,null,{},null,desk if eligible else null)

func _desk_night_leave(layer:Control,title:bool)->void:
	if not _desk_night_owns(layer):return
	_desk_night_clear()
	if title:_booth_page("menu")
	else:_render() # explicit player's original full NightQuay; no action.

func _desk_night_fold(layer:Control,returning:Dictionary)->bool:
	if not _desk_night_owns(layer):return false
	var fresh:Dictionary=core.view()
	var now:Dictionary=DeskHomeNightQuay.home_basis(fresh)
	if now.is_empty() or now.phase!="prep" or not PhysicalCounter.on_counter(fresh):return false
	var desk:Control=physical
	_desk_night_clear()
	detail_mode=""
	desk._desk_day2_shift_fold=returning.duplicate(true)
	desk._refresh(fresh)
	desk.note=toast
	desk.note_bad=false
	desk.queue_redraw()
	if desk.is_visible_in_tree() and get_window().has_focus():desk.grab_focus()
	return true


func _run(action:String,extra:Dictionary={},counter_stamp:Dictionary={},counter_paper:Control=null,casing_paper:Control=null,desk_care_layer:Control=null,desk_care_basis:Dictionary={},home_night_layer:Control=null,home_close_desk:Control=null) -> void:
	var home_request:bool=home_night_layer!=null
	if home_request:
		if home_close_desk!=null or not counter_stamp.is_empty() or counter_paper!=null or casing_paper!=null or desk_care_layer!=null or not desk_care_basis.is_empty():return
		if not _desk_night_owns(home_night_layer) or not home_night_layer.home_allows(action,extra):return
	elif _desk_night_live():return
	var home_origin:Control=physical if home_request else home_close_desk

	var desk_care:bool=desk_care_layer!=null or not desk_care_basis.is_empty()
	var desk_care_host:Control=null
	var desk_care_toast_before_save:String=""
	if desk_care:
		if not counter_stamp.is_empty() or counter_paper!=null or casing_paper!=null or not is_instance_valid(physical):return
		desk_care_host=physical
		if not desk_care_host._desk_care_take(desk_care_layer,desk_care_basis,action,extra):return
	var casing_bound:Dictionary={}
	var separator_claim_copy:String=""
	var casing_host:Control=null
	if casing_paper!=null:
		if action!="scan" or extra.size()!=1 or not extra.get("uid") is String or not counter_stamp.is_empty() or counter_paper!=null:return
		if not is_instance_valid(physical):return
		casing_host=physical
		casing_bound=casing_host._take_owned_casing_scan(casing_paper,str(extra.uid))
		if casing_bound.is_empty():return
	var inline_backroom:bool=not counter_stamp.is_empty() or counter_paper!=null
	if inline_backroom:
		var permit:Dictionary=_counter_backroom_dispatch_permit.duplicate(true)
		_counter_backroom_dispatch_permit.clear()
		if permit.is_empty() or counter_stamp.is_empty() or not is_instance_valid(counter_paper):return
		if permit.get("stamp",{})!=counter_stamp or permit.get("paper",0)!=counter_paper.get_instance_id() or counter_stamp.get("epoch",-1)!=_counter_backroom_epoch:return
		if action!=counter_stamp.row.action or extra!=counter_stamp.row.args:return
	# A held or stale right-side original button may not bypass an explicitly
	# open input tray. The only private permit exists during its synchronous
	# verified lever dispatch, never on staging, Tab, cancel, or a pointer position.
	if _preserver_blocks_original_queue(action,extra):return
	var carton_handoff:Dictionary={}
	if action=="ops_collect" and extra.get("machine","")=="preserver":
		var visible_collect:Dictionary=_preserver_output_in_view()
		if not visible_collect.is_empty() and extra.get("job","")==visible_collect.get("job",""):
			carton_handoff=_preserver_collect_dispatch.duplicate(true)
			_preserver_collect_dispatch.clear()
			if carton_handoff.get("job","")!=visible_collect.job or carton_handoff.get("surface",0)!=screen.get_instance_id() or carton_handoff.get("epoch",-1)!=_preserver_epoch:return
	var v:=core.view()
	if v.is_empty() or v.phase=="lost": return
	if inline_backroom:
		var bound:Dictionary=counter_stamp.duplicate(true)
		bound.erase("epoch")
		if bound!=_counter_backroom_stamp(v,counter_paper,str(bound.get("kind",""))):return
	var identity:=PhysicalCounter.identity_service_scope(v)
	var folded_note:=false
	if extra.has("_note_id"):
		if menu_visible or not detail_mode.is_empty() or not is_instance_valid(screen):return
		var live:=screen.get_node_or_null("CounterLetter")
		if not live or live.get_instance_id()!=extra._note_id or v.rev!=extra.get("rev",-1):return
		if action=="visit_respond":
			for current in v.exp.visits.active_buttons:
				if current.action==action and current.args.id==v.visit.get("ticket","") and current.args.choice==extra.get("choice","") and current.args.id==extra.get("id","") and not current.get("disabled",false):folded_note=true
		elif action=="decline":folded_note=true
		if not folded_note:return
	var identity_view:=not folded_note and not menu_visible and detail_mode in ["","service_slip","paper_trade"] and not identity.is_empty()
	if identity_view or extra.has("_identity_counter_stamp") or extra.has("_identity_close_mode"):
		# Paper/desk instances and revision are checked again at the write boundary.
		if not identity_view or not is_instance_valid(screen) or extra.get("_identity_surface",0)!=screen.get_instance_id() or extra.get("_identity_counter_stamp",{})!=identity or extra.get("id","")!=identity.ticket:return
		if action=="close":
			# A direct store close is not the paper action "decline".
			if detail_mode not in ["","service_slip"] or extra.get("_identity_close_mode")!=detail_mode:return
			if detail_mode=="service_slip" and _front_slip_visit_id!=str(identity.visit):return
		else:
			if action!="visit_respond" or detail_mode!="service_slip" or extra.has("_identity_close_mode"):return
			var row:=_identity_service_action(v,identity,str(extra.get("choice","")))
			if row.is_empty():return
	var white:Dictionary=PhysicalCounter.white_appraisal_service_scope(v)
	var white_marked:bool=extra.has("_white_paper_stamp") or extra.has("_white_paper_surface") or extra.has("_white_paper_mode")
	if white_marked or (not folded_note and not white.is_empty()):
		if not white_marked or extra.get("_white_paper_stamp",{})!=white or extra.get("id","")!=white.get("ticket",""):return
		if not _white_surface_matches(v,white,int(extra.get("_white_paper_surface",0)),str(extra.get("_white_paper_mode","invalid"))):return
		if action=="visit_respond":
			var which:String=str(extra.get("choice",""))
			if detail_mode!=WHITE_APPRAISAL_MODE or _white_appraisal_row(v,white,which).is_empty():return
			if which in ["low","fair","high"] and _white_appraisal_public_clue(v,white).is_empty():return
		elif action=="decline":
			if detail_mode!="":return
		elif action!="close":return
	var witness_write:bool=extra.has("_witness_wire")
	if _witness_mounted or witness_write:
		if not _witness_accept_write(v,action,extra):return
	if not casing_bound.is_empty() and (v.get("rev")!=casing_bound.rev or v.get("day")!=casing_bound.day or core.scan_fee()!=casing_bound.fee):return
	var payload:=extra.duplicate()
	payload.erase("_note_id")
	payload.erase("_witness_wire")
	payload.erase("_white_paper_stamp")
	payload.erase("_white_paper_surface")
	payload.erase("_white_paper_mode")
	payload.erase("_identity_counter_stamp")
	payload.erase("_identity_surface")
	payload.erase("_identity_close_mode")
	if action!="lease_resolve" or not payload.has("rev"):payload.rev=v.rev
	if inline_backroom:payload.rev=int(counter_stamp.rev)
	payload.visit=v.visit.get("id","")
	if not payload.has("uid"):
		payload.uid=selection
		if payload.uid.is_empty() and not v.visit.get("item",{}).is_empty(): payload.uid=v.visit.item.uid
	if action=="trade" and not testing and Time.get_ticks_msec()-last_trade_msec<260: return
	var r:=core.apply(action,payload)
	toast=_explain(r.code)
	if not r.ok and action in ["life_dawn","lease_resolve"]:
		match str(r.code):
			"LEASE_CHOICE_REQUIRED":
				toast="Open the rent slip at the counter. No payment made." if _launch_english() else "请在柜台打开当期租联。没有扣款。"
			"LEASE_BILL_MISMATCH","LEASE_STALE","LEASE_NOT_DUE","STALE":
				toast="This rent slip is not current. No payment made." if _launch_english() else "这张租联不是当前有效单。没有扣款。"
			"NO_CASH":
				var bill:Dictionary=core.view().get("lease_choice",{})
				if action=="lease_resolve" and int(bill.get("short",0))>0:
					toast=("You're %d C short. Nothing was taken." if _launch_english() else "还差 %d C，一分没收。")%int(bill.short)
	var mapped_launch:bool=_launch_english() and launch_text.has_key("status."+str(r.code)) and action in ["life_open","inspect","scan","trade","quote","decline","move","rotate","close","next"]
	if not mapped_launch:
		for evt in r.get("events",[]):
			if evt is Dictionary and not str(evt.get("message","")).is_empty():
				toast=str(evt.message)
				break
	if not carton_handoff.is_empty():
		if r.ok:
			var actual_carton:Dictionary=_preserver_actual_delivery(v,core.view(),r,carton_handoff)
			if not actual_carton.is_empty():
				toast="破晓便当已入 %s 仓第 %d 列、第 %d 行，占横两格。未扣款。"%[String.chr(65+int(actual_carton.bay)),int(actual_carton.x)+1,int(actual_carton.y)+1]
		elif r.code in ["OPS_NO_SPACE","NO_SPACE"]:
			toast="仓内没有可用的横向两格。成品仍在原托，未扣款。"
	if r.ok and action=="portrait_correct" and _launch_english():
		toast="Amendment added. The original and its reputation result stay on file. No fee."
	if identity_view and r.ok and action=="visit_respond" and r.code=="VISIT_CHECKED" and payload.get("choice","")=="inspect":
		# The verified clue belongs on the current original slip, not the
		# persistent general counter message after the player closes it.
		toast=_front_word("已核对。请看原值班单。","Checked. See the duty slip.")
	if witness_write and r.ok and action=="visit_respond" and r.code=="VISIT_CHECKED" and payload.get("choice","")=="inspect":
		toast="已核对。请看原预约单。"
	if not white.is_empty() and r.ok and action=="visit_respond" and r.code=="VISIT_CHECKED" and payload.get("choice","")=="inspect":
		toast=_front_word("已核对。请看原预约单。","Checked. See the booking slip.")
	if r.ok:
		match action:
			"trade":
				last_trade_msec=Time.get_ticks_msec()
				var e:Dictionary=r.events[0]
				toast=_ui("status.trade_buy" if e.direction=="buy" else "status.trade_sell","已支付 {amount} 信用点，收据入账。" if e.direction=="buy" else "已收取 {amount} 信用点，收据入账。",{"amount":e.credits})
				_sound("trade")
				selection=""
			"decline","next":
				selection=""
				_sound("door")
			"close":
				detail_mode="night_hub" if core.view().get("strict_day",false) else "ledger"
				if detail_mode=="night_hub":
					toast="Shutter closed. Choose services, then pull the lamp cord to confirm." if _launch_english() else "已打烊。先安排夜班，再拉下灯绳确认过夜。"
				selection=""
				_sound("click")
			"scan": _sound("scan")
			"move","rotate","rotate_group": _sound("place")
			_: _sound("click")
		if action=="next": detail_mode=""
		if action=="life_open":
			_lease_welcome_new=false
			detail_mode=""
		if action in ["life_sleep","life_dawn","life_return","lease_resolve"]:
			detail_mode="night_hub"
		if action=="move_group": group_select.clear()
		if action in ["trade","next","close","rotate_group","stack_group"]: group_select.clear()
		# Keep the actual original autosave warning downstream of the claim copy.
		if inline_backroom and counter_stamp.kind=="separator_pickup" and r.get("code")=="IND_COLLECTED":
			separator_claim_copy="Clear Tide is in stock. No charge." if _launch_english() else "澄潮液已入仓，未扣款。"
			toast=separator_claim_copy
		if desk_care:desk_care_toast_before_save=toast
		_auto()
	elif action in ["trade","quote","move"]: _sound("warn")
	if _vault_active(v):
		_vault_reply=""
		if not r.ok and str(r.code)=="INVALID_SLOT":
			_vault_reply=_vault_refusal(v,action,payload)
			if _vault_reply!="":toast=_vault_reply
	if is_instance_valid(home_origin):
		# The one original action above already wrote its legitimate state and
		# autosave. Only repaint this layer; resolving twice is never allowed.
		if home_request or (action=="close" and r.ok and r.code=="CLOSED"):
			if _desk_night_install(home_origin,core.view()):return
	if desk_care:
		if is_instance_valid(desk_care_host) and physical==desk_care_host and is_instance_valid(screen) and desk_care_host.get_parent()==screen and not menu_visible and detail_mode.is_empty():
			var care_current:Dictionary=core.view()
			desk_care_host._refresh(care_current)
			var care_unsaved:bool=r.ok and toast!=desk_care_toast_before_save
			desk_care_host.note=_front_word("补给已入本局。\n自动存档失败，请 F5。","Supplies are in this session.\nAutosave failed. Press F5.") if care_unsaved else toast
			desk_care_host.note_bad=not r.ok or care_unsaved
			if action=="rat_h2_stage":desk_care_host._desk_b_finish(care_current,r,care_unsaved)
			desk_care_host._desk_care_sync()
			var next_focus:Button=desk_care_host._desk_care_tab
			if is_instance_valid(next_focus) and next_focus.is_visible_in_tree() and get_window().has_focus():next_focus.grab_focus()
			desk_care_host.queue_redraw()
		return
	if detail_mode=="case_desk" and is_instance_valid(case_desk) and action in ["case_stage","case_open","case_move"]:
		case_desk.accept_core(core.view(),r,toast)
		return
	if detail_mode=="walk" and is_instance_valid(walk_control) and action.begins_with("life_"):
		walk_control.present(core.view().exp.get("life",{}))
		walk_control.report_result(r.ok,toast)
		if is_instance_valid(status): status.text=toast
		return
	if not casing_bound.is_empty():
		# The regular scan already supplied the only Core action, fee, sound and auto-save.
		if is_instance_valid(casing_host) and physical==casing_host and is_instance_valid(screen) and screen.get_instance_id()==casing_bound.screen and casing_host.get_parent()==screen:
			casing_host._refresh(core.view())
			casing_host.note=toast
			casing_host.note_bad=not r.ok
			casing_host.queue_redraw()
		return
	if inline_backroom and counter_stamp.kind=="separator_pickup":
		var after:Dictionary=core.view()
		if is_instance_valid(screen) and is_instance_valid(physical) and screen.get_instance_id()==counter_stamp.screen and physical.get_instance_id()==counter_stamp.counter and physical.get_parent()==screen and not menu_visible and detail_mode.is_empty():
			if after.get("phase")=="settled" and after.get("day")==v.day and after.get("exp",{}).get("life",{}).get("phase")=="prep" and after.get("visit",{})=={}:
				if not r.ok and r.get("code") in ["IND_SPACE","NO_SPACE"]:
					toast="No room. Item still at station." if _launch_english() else "仓格不足，成品仍在净化台。"
				physical._refresh(after)
				var save_failed:bool=not separator_claim_copy.is_empty() and toast!=separator_claim_copy
				# Same session contains the item; canonical Shop.toast still carries the full original warning.
				var unsaved:="Clear Tide in current stock.\nAutosave failed. Save manually." if _launch_english() else "澄潮液已在本局仓内。\n自动存档失败，请手动保存。"
				physical.note=unsaved if save_failed else toast
				physical.note_bad=not r.ok or save_failed
				physical.queue_redraw()
		return
	if inline_backroom and is_instance_valid(physical) and is_instance_valid(screen) and screen.get_instance_id()==counter_stamp.screen and physical.get_instance_id()==counter_stamp.counter:
		var live:Dictionary=core.view()
		var visitor:Dictionary=live.get("visit",{})
		if live.get("phase","")=="open" and live.get("day",0)==v.day and live.get("visits_left",-1)==v.get("visits_left",-2) and visitor.get("id","")==counter_stamp.visit and visitor.get("ticket","")==counter_stamp.ticket and visitor.get("npc","")==v.visit.get("npc","") and visitor.get("side","")==v.visit.get("side",""):
			if is_instance_valid(counter_paper):counter_paper.hide()
			physical._refresh(live)
			physical.note=toast
			physical.note_bad=not r.ok
			physical.queue_redraw()
			return
	_render()

func _render() -> void:
	street_busy=false
	_port_end()
	_desk_night_clear()
	_counter_backroom_cancel()
	# Never inherit an unfinished tray across a surface rebuild, even when rev is unchanged.
	_preserver_epoch+=1
	_preserver_collect_dispatch.clear()
	_preserver_tray=null
	if menu_visible or detail_mode!="exp" or exp_tab!="ops":_preserver_tray_open=false
	if _witness_mounted:
		_witness_invalidate()
		_witness_mounted=false
	# A held old page is never transferred to a rebuilt page, even for the
	# same visit/revision (F5, language, menu or switching a bay).
	if not _seasonal_paper_grab.is_empty():_end_seasonal_paper_grab()
	if _bunk_bottle_inline:_bunk_bottle_close()
	_front_bottle_pad=null
	if not _front_bottle_grab.is_empty():drag_uid=""
	_front_bottle_grab.clear()
	if menu_visible or not detail_mode.is_empty():_front_bottle_clear()
	if menu_visible or not detail_mode.is_empty():_lease_welcome_new=false
	if menu_visible or detail_mode!="stock":_vault_reply=""
	case_desk=null
	if is_instance_valid(physical):physical._copy_close(false)
	physical=null
	visitor_picture=null
	stock_group_shadow=null
	if screen:
		if is_instance_valid(wholesale_board) and wholesale_board.get_parent()==screen:
			# Keep the persistent draft board owned by the live tree even after close and settlement.
			wholesale_board.hide()
			wholesale_board.reparent(shell,false)
		if is_instance_valid(equipment_board) and equipment_board.get_parent()==screen:
			equipment_board.hide()
			equipment_board.reparent(shell,false)
		if is_instance_valid(staple_board) and staple_board.get_parent()==screen:
			staple_board.hide()
			staple_board.reparent(shell,false)
		if is_instance_valid(bottle_board) and bottle_board.get_parent()==screen:
			bottle_board.hide()
			bottle_board.reparent(shell,false)
		if is_instance_valid(registry_board) and registry_board.get_parent()==screen:
			registry_board.hide()
			registry_board.reparent(shell,false)
		if is_instance_valid(care_board) and care_board.get_parent()==screen:
			care_board.hide()
			care_board.reparent(shell,false)
		if is_instance_valid(routine_board) and routine_board.get_parent()==screen:
			routine_board.hide()
			routine_board.reparent(shell,false)
		shell.remove_child(screen)
		screen.queue_free()
	screen=Control.new()
	screen.size=Vector2(SizeX,SizeY)
	shell.add_child(screen)
	_box(screen,0,0,960,540,INK,INK)
	_sprite(screen,"res://assets/environments/shop.png",Rect2(0,0,960,540))
	if menu_visible and show_setup:
		_render_setup()
		_diorama(screen,Rect2(3,5,73,51),0)
	elif menu_visible: _render_menu()
	else: _render_shop()
	if is_instance_valid(physical) or is_instance_valid(case_desk):
		status=null
		return
	status=_label(screen,toast,16,516,928,20,13,GOLD)
	_box(screen,0,538,960,2,BORDER,BORDER)

func _diorama(parent:Control,box:Rect2,code:int)->void:
	var world:=preload("res://src/quayside.gd").new()
	parent.add_child(world)
	world.build(code)
	var photo:=TextureRect.new()
	photo.texture=world.get_texture()
	photo.position=box.position
	photo.size=box.size
	photo.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	photo.mouse_filter=Control.MOUSE_FILTER_IGNORE
	parent.add_child(photo)
func _render_menu() -> void:
	_box(screen,18,90,385,351,Color("#091c25e8"),BORDER)
	_diorama(screen,Rect2(20,97,381,264),1+4*(int(core.state.get("day",1))%3))
	_lease_resolution_sheet.clear()
	_night_slip_state.clear()
	var p:=_box(screen,421,62,494,435,Color("#16262b"),GOLD)
	_label(p,_ui("launch.title","PROJECT / NOCTURNE"),24,18,310,31,25,GOLD)
	var toggle:=_btn(p,_ui("launch.locale","English"),338,18,126,30,_toggle_launch_language,not launch_text.offers_english(),true)
	toggle.name="LaunchLanguage"
	toggle.accessibility_name=toggle.text
	_label(p,_ui("launch.subtitle","梯潮港 · 夜班当铺"),25,59,430,31,21,AQUA)
	_label(p,"十七码头　·　自由经营",25,98,430,23,13,MUTED)
	if _launch_english(): _label(p,_ui("launch.preview","English preview: launch and Day 1 counter only."),25,123,430,15,11,AQUA)
	_label(p,_ui("launch.seed","种子"),25,144,82,24,14)
	seed_field=LineEdit.new()
	seed_field.name="LaunchSeed"
	seed_field.position=Vector2(106,141)
	seed_field.size=Vector2(170,30)
	seed_field.text=saved_seed
	seed_field.placeholder_text="留空随机" if not _launch_english() else "Random"
	seed_field.text_changed.connect(func(v:String): saved_seed=v)
	seed_field.max_length=10
	p.add_child(seed_field)
	var config:=core.career_options()
	var roles:=_career_rows(config)
	var presets:=_difficulty_rows(config)
	var surface:int=screen.get_instance_id()
	_career_mount(p,surface)
	_difficulty_mount(p,surface)
	_career_blurb=null
	if not config.is_empty():
		var setup:=_btn(p,_ui("launch.rules","开局细则"),344,175,120,68,func(): show_setup=true; _render())
		setup.name="LaunchSetup"
		_career_blurb=_launch_copy(p,"",26,392,434,42,12,MUTED)
		_career_blurb.name="LaunchCareerSummary"
	var guide:=_btn(p,"仅首日引导" if tutorial_on else "自由经营",283,135,181,32,func(): tutorial_on=not tutorial_on;_render())
	guide.name="LaunchToggleTutorial"
	_career_start=_btn(p,_ui("launch.start","开始经营"),25,260,210,38,_new_game.bind(screen.get_instance_id()),true,true)
	_career_start.name="LaunchNewGame"
	_difficulty_sync(presets)
	_career_sync(roles)
	var cont:=_btn(p,_ui("launch.autosave","继续自动档"),246,260,218,38,func(): _load(0),not slots)
	cont.name="LaunchContinue"
	for idx in range(1,4):
		var load_btn:=_btn(p,_ui("launch.load_slot","读档 {slot}",{"slot":idx}),25+(idx-1)*149,309,140,33,_load.bind(idx),not slots)
		load_btn.name="LaunchLoadSlot%d"%idx
	var back_label:="返回终局" if core.state.get("phase","")=="lost" else _ui("launch.back_counter","返回柜台")
	_btn(p,back_label,25,355,143,35,func(): menu_visible=false; _render(),core.state.is_empty())
	_btn(p,_ui("launch.sound_on" if volume_on else "launch.sound_off","声音：开" if volume_on else "声音：关"),177,355,133,35,_toggle_audio)
	_btn(p,_ui("launch.quit","退出游戏"),321,355,142,35,_request_exit)
	_label(screen,"TIDELADDER STATION\\n   B-17 / RETURN WINDOW".replace("\\n","\n"),24,361,381,58,18,GOLD)

# The inline title role picker has no separate choice/default/persistence.
func _career_rows(config:Dictionary)->Array:
	var entries:Variant=config.get("careers",catalog.get("professions",[]))
	if not entries is Array:return []
	var ids:Dictionary={}
	for row:Variant in entries:
		if not row is Dictionary:return []
		var id:Variant=row.get("id")
		var label:Variant=row.get("name")
		if not id is String or id.strip_edges().is_empty() or ids.has(id) or not label is String or label.strip_edges().is_empty():return []
		ids[id]=true
	return entries

func _career_index(roles:Array)->int:
	for i:int in range(roles.size()):
		if roles[i].get("id","")==saved_career:return i
	return -1

func _career_name(row:Dictionary)->String:
	return _ui("career."+str(row.id),str(row.name))

func _career_surface(surface:int)->bool:
	return menu_visible and not show_setup and is_instance_valid(screen) and not screen.is_queued_for_deletion() and screen.get_instance_id()==surface and is_instance_valid(_career_current) and screen.is_ancestor_of(_career_current)

func _career_mount(p:Control,surface:int)->void:
	_label(p,_ui("launch.career","职业"),25,180,78,20,14)
	var rail:=_box(p,106,177,222,29,INK,BORDER)
	rail.name="LaunchCareer"
	_career_prev=_btn(rail,"‹",0,0,34,29,_career_step.bind(-1,surface),true)
	_career_prev.name="LaunchCareerPrevious"
	_career_current=_label(rail,"",37,0,148,17,14,GOLD)
	_career_current.name="LaunchCareerCurrent"
	_career_current.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	_career_position=_label(rail,"",37,17,148,11,10,MUTED)
	_career_position.name="LaunchCareerPosition"
	_career_position.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	_career_next=_btn(rail,"›",188,0,34,29,_career_step.bind(1,surface),true)
	_career_next.name="LaunchCareerNext"

func _career_sync(roles:Array)->void:
	var index:=_career_index(roles)
	var valid:bool=index>=0
	var row:Dictionary=roles[index] if valid else {}
	var en:bool=_launch_english()
	var current:=_career_name(row) if valid else ("Role unavailable" if en else "职业暂不可用")
	_career_current.set_meta("career_id",saved_career if valid else "")
	_career_current.text=current
	_career_current.tooltip_text=current
	_career_current.accessibility_name=("Career: " if en else "当前职业：")+current
	var font_px:=14
	var typeface:Font=font if font else ThemeDB.fallback_font
	while font_px>11 and typeface.get_string_size(current,HORIZONTAL_ALIGNMENT_LEFT,-1,font_px).x>144.0:font_px-=1
	_career_current.add_theme_font_size_override("font_size",font_px)
	_career_position.text="%d / %d"%[index+1,roles.size()] if valid else ""
	_career_prev.accessibility_name=("Previous career. Current: " if en else "上一职业。当前：")+current
	_career_next.accessibility_name=("Next career. Current: " if en else "下一职业。当前：")+current
	_career_prev.tooltip_text=_career_prev.accessibility_name
	_career_next.tooltip_text=_career_next.accessibility_name
	var focus:=get_viewport().gui_get_focus_owner()
	_career_prev.disabled=not valid or index==0
	_career_next.disabled=not valid or index==roles.size()-1
	_launch_start_sync()
	if is_instance_valid(_career_blurb):
		var summary:=""
		if valid:
			var key:="career."+str(row.id)
			summary=(_ui(key+".summary",str(row.get("summary","")))+" "+_ui(key+".cost",str(row.get("cost_note","")))).strip_edges()
		_career_blurb.text=summary
	if focus==_career_prev and _career_prev.disabled and not _career_next.disabled:_career_next.grab_focus()
	if focus==_career_next and _career_next.disabled and not _career_prev.disabled:_career_prev.grab_focus()

func _career_step(delta:int,surface:int)->void:
	if not _career_surface(surface) or delta not in [-1,1]:return
	var roles:=_career_rows(core.career_options())
	var from:=_career_index(roles)
	if from<0 or _career_current.get_meta("career_id","")!=saved_career:return
	var target:=from+delta
	if target<0 or target>=roles.size():return
	saved_career=str(roles[target].id)
	_career_sync(roles)

# Same preset IDs as the old title selector. The two buttons only change the
# live title choice. They never start the game, redraw the screen or write a save.
func _difficulty_rows(config:Dictionary)->Array:
	var rows:Variant=config.get("presets",catalog.get("difficulty",[]))
	if not rows is Array:return []
	var ids:Dictionary={}
	for row:Variant in rows:
		if not row is Dictionary:return []
		var id:Variant=row.get("id")
		var label:Variant=row.get("name")
		if not id is String or id.strip_edges().is_empty() or ids.has(id) or not label is String or label.strip_edges().is_empty():return []
		ids[id]=true
	return rows

func _difficulty_index(rows:Array)->int:
	for i:int in range(rows.size()):
		if rows[i].get("id","")==saved_preset:return i
	return -1

func _difficulty_name(row:Dictionary)->String:
	return _ui("preset."+str(row.id),str(row.name))

func _difficulty_surface(surface:int)->bool:
	return _career_surface(surface) and is_instance_valid(_difficulty_current) and screen.is_ancestor_of(_difficulty_current)

func _difficulty_id(rows:Array)->String:
	if not is_instance_valid(screen) or not _difficulty_surface(screen.get_instance_id()):return ""
	var index:int=_difficulty_index(rows)
	if index<0 or _difficulty_current.get_meta("preset_id","")!=saved_preset:return ""
	return saved_preset if _difficulty_current.text==_difficulty_name(rows[index]) else ""

func _difficulty_mount(p:Control,surface:int)->void:
	_label(p,_ui("launch.difficulty","难度"),25,217,78,20,14)
	var rail:=_box(p,106,214,222,29,INK,BORDER)
	rail.name="LaunchDifficulty"
	_difficulty_prev=_btn(rail,"‹",0,0,34,29,_difficulty_step.bind(-1,surface),true)
	_difficulty_prev.name="LaunchDifficultyPrevious"
	_difficulty_current=_label(rail,"",37,3,107,23,14,GOLD)
	_difficulty_current.name="LaunchDifficultyCurrent"
	_difficulty_current.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	_difficulty_current.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	_difficulty_position=_label(rail,"",152,3,33,23,10,MUTED)
	_difficulty_position.name="LaunchDifficultyPosition"
	_difficulty_position.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	_difficulty_position.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	_difficulty_next=_btn(rail,"›",188,0,34,29,_difficulty_step.bind(1,surface),true)
	_difficulty_next.name="LaunchDifficultyNext"

func _difficulty_sync(rows:Array)->void:
	var index:int=_difficulty_index(rows)
	var valid:bool=index>=0
	var en:bool=_launch_english()
	var current:String=_difficulty_name(rows[index]) if valid else ("Difficulty unavailable" if en else "难度暂不可用")
	_difficulty_current.set_meta("preset_id",saved_preset if valid else "")
	_difficulty_current.text=current
	_difficulty_current.tooltip_text=current
	_difficulty_current.accessibility_name=("Difficulty: " if en else "当前难度：")+current
	_difficulty_current.size.x=107.0 if valid else 148.0
	_difficulty_position.visible=valid
	var font_px:int=14
	var typeface:Font=font if font else ThemeDB.fallback_font
	var text_budget:float=_difficulty_current.size.x-4.0
	while font_px>11 and typeface.get_string_size(current,HORIZONTAL_ALIGNMENT_LEFT,-1,font_px).x>text_budget:font_px-=1
	_difficulty_current.add_theme_font_size_override("font_size",font_px)
	_difficulty_position.text="%d / %d"%[index+1,rows.size()] if valid else ""
	_difficulty_prev.accessibility_name=("Previous difficulty. Current: " if en else "上一难度。当前：")+current
	_difficulty_next.accessibility_name=("Next difficulty. Current: " if en else "下一难度。当前：")+current
	_difficulty_prev.tooltip_text=_difficulty_prev.accessibility_name
	_difficulty_next.tooltip_text=_difficulty_next.accessibility_name
	var focus:=get_viewport().gui_get_focus_owner()
	_difficulty_prev.disabled=not valid or index==0
	_difficulty_next.disabled=not valid or index==rows.size()-1
	# On a newly disabled endpoint, leave focus in the same selector, not Start.
	if focus==_difficulty_prev and _difficulty_prev.disabled and not _difficulty_next.disabled:_difficulty_next.grab_focus()
	if focus==_difficulty_next and _difficulty_next.disabled and not _difficulty_prev.disabled:_difficulty_prev.grab_focus()
	_launch_start_sync()

func _difficulty_step(delta:int,surface:int)->void:
	if not _difficulty_surface(surface) or delta not in [-1,1]:return
	var rows:=_difficulty_rows(core.career_options())
	if _difficulty_id(rows).is_empty():return
	var target:int=_difficulty_index(rows)+delta
	if target<0 or target>=rows.size():return
	saved_preset=str(rows[target].id)
	_difficulty_sync(rows)

func _launch_start_sync()->void:
	var role_valid:bool=is_instance_valid(_career_current) and not saved_career.is_empty() and _career_current.get_meta("career_id","")==saved_career
	var preset_valid:bool=not _difficulty_id(_difficulty_rows(core.career_options())).is_empty()
	_career_start.disabled=not role_valid or not preset_valid
	if not role_valid:
		_career_start.tooltip_text="Choose a valid career first." if _launch_english() else "职业不可用，无法开始经营。"
	elif not preset_valid:
		_career_start.tooltip_text="Choose a valid difficulty first." if _launch_english() else "难度不可用，无法开始经营。"
	else:_career_start.tooltip_text=_career_start.text

func _toggle_audio() -> void:
	volume_on=not volume_on
	if not volume_on: sound.stop()
	_ambient()
	_render()

func _booth_page(page:String)->void:
	if page=="menu":
		menu_visible=true
		room_sound.stop()
		_stop_archive()
	elif page=="exp":_tools();return
	else:detail_mode=page
	_render()

func _mount_lease_welcome(v:Dictionary)->void:
	var lease:=LeaseWelcome.terms(v)
	if lease.is_empty():
		_lease_welcome_new=false
		return
	var text:=LeaseWelcome.copy(lease,_launch_english())
	var hatch:=LeaseWelcome.new()
	hatch.name="LeaseWelcome"
	hatch.position=LeaseWelcome.WORLD.position
	hatch.size=LeaseWelcome.WORLD.size
	screen.add_child(hatch)
	var title:=_label(hatch,text[0],10,120,220,23,14,GOLD)
	title.name="LeaseWelcomeTitle"
	var main:=_label(hatch,text[1],10,143,318,18,13,TEXT)
	main.name="LeaseWelcomeTerms"
	var today:=_label(hatch,text[2],10,161,318,17,12,AQUA)
	today.name="LeaseWelcomeNoFee"
	var skip:=_btn(hatch,text[3],240,119,91,23,func():
		_lease_welcome_new=false
		hatch.hide()
		hatch.queue_free()
	)
	skip.name="LeaseWelcomeSkip"
	skip.accessibility_name=text[3]


const TOWN_RAIN_BOOKING_ON_COUNTER:bool=false
var _town_rain_original_route:Dictionary={}

func _town_rain_session_id(stamp:Dictionary)->Dictionary:
	return {"day":stamp.day,"visit":stamp.visit,"ticket":stamp.ticket}

func _town_rain_maybe_mount(v:Dictionary)->bool:
	if menu_visible or not detail_mode.is_empty() or not is_instance_valid(screen) or is_instance_valid(physical) \
		or not drag_uid.is_empty() or not group_select.is_empty():return false
	var stamp:Dictionary=PhysicalCounter.town_credential_readout(v)
	if stamp.is_empty() or _town_rain_original_route==_town_rain_session_id(stamp):return false
	if not is_instance_valid(appraiser_script) or appraiser_script.resource_path!="res://src/appraisal_3d.gd":return false
	var original:Dictionary=PhysicalCounter.town_rain_candidate(v,bay_page)
	if original.is_empty() or not core.public_town_rain_visual_owned(str(original.uid),stamp.visit,stamp.ticket,stamp.day,stamp.rev,bay_page):return false
	_mount_physical_counter(v,true)
	var desk:Control=physical
	if is_instance_valid(desk) and desk.town_rain_bind(stamp,original):return true
	# Never replace the old route if ownership or original host proof fails.
	physical=null
	if is_instance_valid(desk):
		desk.hide()
		if desk.get_parent()==screen:screen.remove_child(desk)
		desk.queue_free()
	return false

func _town_rain_original_business(desk:Control,stamp:Dictionary)->void:
	if not TOWN_RAIN_BOOKING_ON_COUNTER or not is_instance_valid(desk) or desk!=physical or menu_visible or not detail_mode.is_empty() \
		or not desk.town_rain_can_leave(stamp) or PhysicalCounter.town_credential_readout(core.view())!=stamp:return
	# Explicit original business is not part of the passive uninterrupted route.
	_town_rain_original_route=_town_rain_session_id(stamp)
	_render()

func _render_shop() -> void:
	var v:=core.view()
	if v.is_empty():
		menu_visible=true
		_render_menu()
		return
	# Lost is terminal, irrespective of the previous overlay or the save's age.
	if v.phase=="lost":
		_render_closed_book(v)
		return
	if v.phase=="open" and detail_mode in ["","paper_trade","service_slip",WHITE_APPRAISAL_MODE,WITNESS_MODE,"appraisal","routine_review"]:
		detail_mode=""
		var special:=not PhysicalCounter.on_counter(v)
		_mount_physical_counter(v,special)
		if special:_counter_note(v)
		elif v.visit.is_empty():_waiting_note(v)
		return
	if detail_mode=="exp":
		_mount_physical_counter(v,true)
		_render_expansion(v)
		return
	if detail_mode in ["equipment","staple","wholesale","registry","second_bottle"] and v.phase=="open":
		_mount_physical_counter(v,true)
		match detail_mode:
			"equipment":_render_equipment(v)
			"staple":_render_staple(v)
			"wholesale":_render_wholesale(v)
			"registry":_render_registry(v)
			"second_bottle":_render_second_bottle(v)
		return
	if detail_mode=="case_desk":
		if _case_can_show(v):
			_render_case_desk(v)
			return
		detail_mode="exp"
	var native_paper:=detail_mode=="paper_trade" and not _bunk_paper_scope.is_empty()
	var front_kind:String=_front_visit_kind(v,native_paper)
	if front_kind!="legacy_trade":_front_bottle_clear()
	if detail_mode in ["service_slip","paper_trade"]:
		var expected_kind:="service" if detail_mode=="service_slip" else "legacy_trade"
		var bound:=not native_paper or _bunk_paper_scope==_bunk_paper_identity(PhysicalCounter.original_vendor_scope(v))
		if not bound or front_kind!=expected_kind or _front_slip_visit_id!=str(v.visit.get("id","")):
			if not _seasonal_paper_pick.is_empty() or not _seasonal_paper_grab.is_empty() or not PhysicalCounter.seasonal_counter_scope(v).is_empty():_clear_seasonal_paper_stock()
			detail_mode=""
			_front_slip_visit_id=""
			front_kind=_front_visit_kind(v)
	if detail_mode!="paper_trade":_bunk_paper_scope={}
	var inlet_night:bool=detail_mode=="night_inlet" and v.has("dry") and v.exp.get("life",{}).get("phase","")=="closed_prep"
	if inlet_night or (detail_mode.is_empty() and PhysicalCounter.on_counter(v)):
		_mount_physical_counter(v)
		if not inlet_night and _lease_welcome_new:_mount_lease_welcome(v)
		return
	var front_room:bool=not front_kind.is_empty() and (detail_mode.is_empty() or detail_mode in FRONT_PAPER_MODES)
	if front_room and front_kind=="legacy_trade" and detail_mode.is_empty() and _mist_close_mount(v):return
	if front_room:_mount_front_visit_room(v)
	if _vault_active(v):
		_vault_surface(screen,VaultSkin.Layer.WORLD)
	_box(screen,0,0,960,45,Color("#17262c"))
	_label(screen,_ui("shop.hud_brand","NOCTURNE / 梯潮港 B-17"),14,7,287,29,19,GOLD)
	var life_stage:=str(v.exp.get("life",{}).get("phase",""))
	var labels:Dictionary={"prep":"整备","open":"营业中","closed_prep":"已关窗","away":"夜行","ready_dawn":"等待晨报","ended":"结局"}
	var phase_id:="lost" if v.phase=="lost" else (life_stage if labels.has(life_stage) else ("open" if v.phase=="open" else "settled"))
	var phase_text:=_ui("phase."+phase_id,str(labels.get(phase_id,"停业" if phase_id=="lost" else "已结算")))
	_label(screen,_ui("shop.hud_day","第 {day} 天 · {phase}",{"day":"%02d"%v.day,"phase":phase_text}),307,10,165,25,15,AQUA)
	_label(screen,_ui("shop.hud_cash","{amount} 信用点",{"amount":v.cash}),470,9,121,26,16,GOLD)
	var due:=_ui("shop.rent_today","今晚") if v.rent_in==0 else _ui("shop.rent_days","{days} 天后",{"days":v.rent_in})
	var rent_text:=_ui("shop.owned","已买断") if v.rent_due==0 else (str(v.get("rent_kind","租金"))+" "+str(v.rent_due)+" / "+due if not _launch_english() else _ui("shop.rent","租金 {amount} / {due}",{"amount":v.rent_due,"due":due}))
	if v.get("arrears",0)>0 and not _launch_english():rent_text=RentNote.title(v)
	_label(screen,rent_text,596,10,127,24,13,RED if v.rent_in==0 and v.rent_due>0 else MUTED)
	var backroom:=_btn(screen,"工具箱",725,8,78,29,func(): detail_mode="" if detail_mode=="exp" else "exp"; _render(),v.phase=="lost",detail_mode=="exp")
	backroom.name="LaunchBackroom"
	if _launch_english():backroom.add_theme_font_size_override("font_size",12)
	_btn(screen,_ui("shop.ledger","账本"),805,8,67,29,func(): detail_mode="" if detail_mode=="ledger" else "ledger"; _render())
	var menu:=_btn(screen,_ui("shop.menu","菜单"),881,8,64,29,func(): menu_visible=true; room_sound.stop(); _stop_archive(); _render())
	menu.name="LaunchMenu"
	if v.has("fold_slip") and detail_mode.is_empty() and v.phase=="open":
		_btn(screen,"值班纸",300,233,105,32,func():detail_mode="files";_render())
	var visit:Dictionary=v.visit
	var selected:Dictionary={}
	for it in v.items:
		if it.uid==selection: selected=it
	if not visit.get("item",{}).is_empty() and (selection==visit.item.uid or selected.is_empty() and selection.is_empty()): selected=visit.item
	var life:Dictionary=v.exp.get("life",{})
	if is_instance_valid(wholesale_board) and not _wholesale_open_state(v): wholesale_board.forget_visit()
	if detail_mode=="wholesale":
		if _wholesale_open_state(v):
			_render_wholesale(v)
			return
		detail_mode=""
	if detail_mode=="routine_review" and not _routine_projection_matches(v):
		detail_mode=""
	if detail_mode=="clean_lamp":
		if _care_available(v):
			_render_care(v)
			return
		detail_mode=care_origin
	if detail_mode=="registry":
		if _registry_available(v):
			_render_registry(v)
			return
		detail_mode=registry_origin
	if detail_mode=="second_bottle":
		if _bottle_available(v):
			_render_second_bottle(v)
			return
		detail_mode=bottle_origin
	if detail_mode=="staple":
		if _staple_access(v) or _staple_active(v):
			_render_staple(v)
			return
		detail_mode=staple_origin
	if detail_mode=="equipment":
		if _equipment_allowed(v):
			_render_equipment(v)
			return
		detail_mode=equipment_origin
	if detail_mode=="fold_case":
		if v.has("fold_slip"):
			_render_fold_case(v)
			return
		detail_mode="files"
	if detail_mode=="portrait_folio":
		if v.has("portrait_folio") or _staff_archive_visible(v) or _civic_archive_visible(v):
			_render_portrait_folio(v)
			return
		detail_mode="files"
	if detail_mode=="files":
		_render_counter_files(v)
		return
	if detail_mode=="archive" and v.phase!="lost":
		_render_archive(v)
		return
	if detail_mode=="walk" and v.phase!="lost":
		_render_outing(v)
		return
	if detail_mode=="night_hub" or (detail_mode.is_empty() and v.get("strict_day",false) and v.phase=="settled"):
		_render_afterhours(v)
		return
	if detail_mode=="h2_registry" and v.phase!="lost":
		_render_h2_registry(v)
		return
	if detail_mode=="exp" and v.phase!="lost":
		_render_expansion(v)
		return
	if detail_mode=="appraisal" and v.phase=="open":
		_render_appraisal(v,selected)
		return
	if _vault_active(v):
		_render_vault(v,selected)
		return
	if front_room and detail_mode.is_empty():
		_render_front_visit(v,front_kind,selected)
		return
	if front_room and detail_mode in ["service_slip","paper_trade","routine_review"]:
		# An explicitly opened board retains the original control sizes and
		# callbacks; the left side is now the store, not another visitor portrait.
		var back:=_btn(screen,_front_word("返回柜台","Back to counter"),35,237,205,36,_close_front_slip,false,true)
		back.name="FrontSlipBack"
		if detail_mode=="service_slip":_render_service_window(v,visit)
		elif detail_mode=="routine_review":_render_routine_board(v)
		else:_render_trade(v,visit,selected)
		_render_inventory(v,selected)
		return
	if not visit.is_empty():
		var pf:=preload("res://src/cutout.gd").new()
		screen.add_child(pf)
		pf.portrait(str(visit.npc))
		var viewport_face:=TextureRect.new()
		viewport_face.texture=pf.get_texture()
		viewport_face.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		viewport_face.position=Vector2(108,66)
		viewport_face.size=Vector2(192,224)
		viewport_face.mouse_filter=Control.MOUSE_FILTER_IGNORE
		screen.add_child(viewport_face)
	var n:=_ui("booth.no_visitor","窗口无人")
	var line:=_ui("booth.empty_caption","闭店后会生成当天财务报表。")
	if not visit.is_empty():
		n=visit.npc_name
		line=({
			"lu_ning":"这卷停站磁带，我留得太久了。先看触点。",
			"wen_zhou":"我找旧线的记忆磁带。别擦掉那一站。",
			"mi_su":"夜灶得赶下一班，我需要一份配给包。",
			"tide_tech":"今天有雾凝水。水务票别夹在瓶盖下面。"
		}).get(visit.npc,"窗口一开，我就知道今天能谈。")
		if visit.get("side","")=="wholesale": line="我把卸下的货分了三页。你要出手的，也写在同一张单上。"
		line=str(visit.get("line",dialogues.get(visit.npc+"."+visit.side,line)))
		if str(visit.npc)=="lu_ning":
			n=_ui("visitor.lu_ning",n)
			if int(v.day)==1 and str(visit.side)=="offers" and str(visit.get("want",""))=="memory_tape" and line=="尾带别剪。最后两秒，有人报了一站。":
				line=_ui("visitor.lu_ning.first_offer",line)
	var note:=_box(screen,21,278,382,83,Color("#152329"),BORDER)
	_label(note,n,12,6,346,25,19,AQUA)
	if visit.get("npc","") in ["ji_bai","song_ce","he_shuan"] or _bottle_kind(v)!="":
		_label(note,_wholesale_wrap(line,350.0,13),12,33,356,44,13,TEXT)
	else:
		_label(note,_wholesale_wrap(line,349.0,14),12,33,356,44,14,TEXT)
	var left:=_box(screen,21,372,382,133,Color("#152329"),BORDER)
	_label(left,_ui("booth.receipt_heading","收据与回音"),12,6,351,24,14,GOLD)
	var callback_text:=_ui("booth.receipt_empty","下次开门时，来客有时会问起经手的货。")
	if v.callback=="route_received": callback_text="温舟留了条消息：那一站找回来了。回访与这卷磁带的独立收据编号匹配。"
	if v.callback=="route_open": callback_text="旧线依然缺一站。没有配对收据，温舟的寻物线索尚未完成。"
	callback_text=dialogues.get(v.callback,callback_text)
	_label(left,callback_text,12,32,356,59,13,MUTED,true)
	var shortcut:="Tab 转向器材台" if visit.get("side","")=="equipment" else ("Tab 转向批发窗口" if visit.get("side","")=="wholesale" else "Space 送客")
	if visit.get("side","")=="staple": shortcut="Tab 转向常供台"
	if _bottle_kind(v)!="": shortcut="Tab 转向水位线复核簿"
	if not str(visit.get("registry","")).is_empty(): shortcut="Tab: receipt review" if _launch_english() else "Tab 转向原单复核"
	_label(left,_ui("booth.keys","Space 送客 · F5 保存 · Esc 菜单") if shortcut=="Space 送客" else shortcut+"   ·   F5 保存   ·   Esc 菜单",12,103,355,23,12,AQUA)
	if detail_mode=="stock":
		var staging:=_box(screen,417,54,530,243,PANEL)
		_label(staging,"关窗整备 · 格位和来料",13,12,491,35,20,GOLD)
		_label(staging,"关窗或开门前可收货、跨页移动、组转和挑三件陈列。",13,54,480,36,14,TEXT)
		_btn(staging,"陈列 / 撤下选中物件",13,105,236,38,func(): _run("display_toggle"),selection.is_empty())
		_btn(staging,"移至下一仓页",267,105,222,38,_move_to_other_bay,selection.is_empty() or int(v.grid.bays)<2)
		_btn(staging,"合放选中组",13,205,166,28,func(): _run("stack_group",{"uids":group_select.duplicate()}),group_select.size()<2)
		_btn(staging,"分出一件",190,205,133,28,func(): _run("split_stack"),selection.is_empty())
		_label(staging,"当前陈列 %d / 3 · 三类陈列带来额外来客"%v.get("display",[]).size(),236,168,284,24,13,AQUA)
		_btn(staging,"返回夜班",13,163,200,38,func(): detail_mode="night_hub"; _render(),false,true)
		_render_inventory(v,selected)
	elif detail_mode=="ledger" or v.phase!="open":
		_render_ledger(v)
	else:
		if not str(visit.get("registry","")).is_empty(): _render_registry_guest(v)
		elif _bottle_kind(v)!="" or _bottle_waiting(v): _render_bottle_guest(v)
		elif visit.get("side","")=="service":
			if detail_mode=="routine_review":_render_routine_board(v)
			else:_render_service_window(v,visit)
		elif visit.get("side","")=="wholesale" or _wholesale_waiting(v): _render_wholesale_guest(v)
		elif visit.get("side","")=="equipment" or _equipment_waiting(v): _render_equipment_guest(v)
		elif visit.get("side","")=="staple" or _staple_waiting(v): _render_staple_guest(v)
		else: _render_trade(v,visit,selected)
		_render_inventory(v,selected)

# Service and commerce use the same physical world; a service does not
# inherit the commercial input paths and never requires the legacy inventory.
func _mount_physical_counter(v:Dictionary,identity_only:=false)->void:
	physical=PhysicalCounter.new()
	physical.name="PhysicalCounter"
	physical.size=Vector2(960,540)
	screen.add_child(physical)
	physical.setup(self,v,identity_only)
	if not identity_only and v.day>=3 and v.phase=="settled" and _desk_available(9) and last_knock!=v.day and v.exp.life.phase=="prep":
		_keeper_call.call_deferred(physical)

var last_knock:=-1
func _keeper_call(desk:Control)->void:
	if not is_instance_valid(desk) or physical!=desk or htab>=0 or not _desk_available(9):return
	last_knock=core.state.day
	_port_open(9)

func _identity_service_action(v:Dictionary,stamp:Dictionary,which:String)->Dictionary:
	if stamp.is_empty() or not which in ["inspect","verify","refer","decline"] or PhysicalCounter.identity_service_scope(v)!=stamp:return {}
	for row:Dictionary in v.exp.visits.get("active_buttons",[]):
		var a:Dictionary=row.get("args",{})
		if row.get("action","")=="visit_respond" and not bool(row.get("disabled",false)) and a.get("id","")==stamp.ticket and a.get("choice","")==which:
			return row
	return {}

func _identity_service_clue(v:Dictionary,stamp:Dictionary)->String:
	# Authority already exposed this clue as the line following this exact
	# currently called role’s sentence only after an original check.
	if _identity_service_action(v,stamp,"verify").is_empty() or _identity_service_action(v,stamp,"refer").is_empty():return ""
	var ledger:Dictionary=v.exp.visits
	var speech:String=str(ledger.get("active",{}).get("line_zh",""))
	if speech.is_empty():return ""
	var lines:Array=ledger.get("lines",[])
	var at:=lines.find(speech)
	if at<0 or at!=lines.rfind(speech) or at+1>=lines.size():return ""
	var clue:String=str(lines[at+1])
	if clue not in [IDENTITY_DUTY_MISMATCH,IDENTITY_DUTY_MATCH]:return ""
	return clue

func _identity_service_clue_text(original:String)->String:
	# Translate only this visible same-ticket clue; never re-evaluate its outcome.
	if not _launch_english():return original
	match original:
		IDENTITY_DUTY_MATCH:return "Stamp number matches today's roster.\nThey may check, not sign for you."
		IDENTITY_DUTY_MISMATCH:return "Stamp doesn't match today's roster.\nRefer the slip for review."
		_:return original

func _identity_service_word(which:String,original:String)->String:
	if not _launch_english():return original
	match which:
		"inspect":return "Check this duty slip"
		"verify":return "File this duty slip"
		"refer":return "Refer for review"
		"decline":return "Decline this visit"
		_:return original

func _identity_service_focus(name:String)->void:
	var button:=screen.find_child(name,true,false) as Button
	if is_instance_valid(button) and not button.disabled:button.grab_focus.call_deferred()

func _identity_service_open(stamp:Dictionary,surface:int)->void:
	if menu_visible or detail_mode!="" or not is_instance_valid(screen) or screen.get_instance_id()!=surface or stamp.is_empty() or PhysicalCounter.identity_service_scope(core.view())!=stamp:return
	_front_slip_visit_id=stamp.visit
	detail_mode="service_slip"
	_render()
	_identity_service_focus("IdentitySlipBack")

func _identity_service_choose(stamp:Dictionary,which:String,surface:int)->void:
	if menu_visible or detail_mode!="service_slip" or not is_instance_valid(screen) or screen.get_instance_id()!=surface or _front_slip_visit_id!=str(stamp.get("visit","")):return
	var row:=_identity_service_action(core.view(),stamp,which)
	if row.is_empty():return
	var a:Dictionary=row.args.duplicate(true)
	a["_identity_counter_stamp"]=stamp
	a["_identity_surface"]=surface
	_run("visit_respond",a)
	if detail_mode=="service_slip":
		_identity_service_focus("IdentitySlipBack")
	elif is_instance_valid(physical) and not physical.identity_readonly:
		physical.grab_focus.call_deferred()

func _identity_service_close(stamp:Dictionary,surface:int)->void:
	if menu_visible or detail_mode!="service_slip" or not is_instance_valid(screen) or screen.get_instance_id()!=surface or PhysicalCounter.identity_service_scope(core.view())!=stamp:return
	_close_front_slip()

func _identity_close_shift(stamp:Dictionary,surface:int,opened_mode:String)->void:
	if menu_visible or opened_mode not in ["","service_slip"] or detail_mode!=opened_mode or not is_instance_valid(screen) or screen.get_instance_id()!=surface:return
	if stamp.is_empty() or PhysicalCounter.identity_service_scope(core.view())!=stamp:return
	if opened_mode=="service_slip" and _front_slip_visit_id!=str(stamp.visit):return
	_run("close",{"id":stamp.ticket,"_identity_counter_stamp":stamp,"_identity_surface":surface,"_identity_close_mode":opened_mode})

func _mount_identity_service(v:Dictionary,stamp:Dictionary)->void:
	drag_uid=""
	_front_bottle_grab.clear()
	selection=""
	group_select.clear()
	_mount_physical_counter(v,true)
	var surface:=screen.get_instance_id()
	var close_shop:=_btn(screen,_front_word("打烊","Close shop"),850,483,88,29,_identity_close_shift.bind(stamp,surface,detail_mode))
	close_shop.name="IdentityCloseShop"
	close_shop.accessibility_name=close_shop.text
	close_shop.tooltip_text=_front_word("结束营业，进入夜班整备；这不是给值班单签字。","End service for the day, not file the duty slip.")
	if detail_mode=="":
		var open:=_btn(screen,_front_word("打开原值班单","Open original duty slip"),758,246,176,32,_identity_service_open.bind(stamp,surface),false,true)
		open.name="IdentitySlipOpen"
		open.accessibility_name=open.text
		return
	var paper:=_box(screen,721,40,225,205,Color("#1e2929"),Color("#9f805a"))
	paper.name="IdentityDutySlip"
	paper.mouse_filter=Control.MOUSE_FILTER_STOP
	var text:=_identity_service_clue_text(_identity_service_clue(v,stamp))
	if not text.is_empty():
		var strip:=_box(screen,41,369,242,67,Color("#101e21ed"),Color("#688178"))
		_label(strip,_front_word("原联核对","Original slip check"),8,3,226,20,13,AQUA)
		var clue:=_label(strip,text,8,23,226,39,12,TEXT,true)
		clue.name="IdentityDutyOriginalClue"
	_label(paper,_front_word("本次值班凭联","Current duty slip"),11,9,201,21,15,GOLD)
	var receipt:=_label(paper,str(stamp.ticket),11,32,201,19,12,AQUA)
	receipt.name="IdentityDutyNumber"
	var y:=60
	for which:String in ["inspect","verify","refer","decline"]:
		var row:=_identity_service_action(v,stamp,which)
		if row.is_empty():continue
		var act:=_btn(paper,_identity_service_word(which,str(row.get("label",""))),11,y,203,30,_identity_service_choose.bind(stamp,which,surface),false,false)
		act.name="IdentitySlip_"+which
		act.accessibility_name=act.text
		y+=34
	var back:=_btn(paper,_front_word("合上，回柜台","Close slip"),11,163,203,30,_identity_service_close.bind(stamp,surface),false,true)
	back.name="IdentitySlipBack"
	back.accessibility_name=back.text

# This is a second, disjoint same-counter service; it never borrows the identity
# slip, its case action set, the legacy stock board, or commercial controls.
func _white_surface_matches(v:Dictionary,stamp:Dictionary,surface:int,mode:String)->bool:
	if menu_visible or mode not in ["",WHITE_APPRAISAL_MODE] or detail_mode!=mode:return false
	if not is_instance_valid(screen) or screen.is_queued_for_deletion() or screen.get_instance_id()!=surface:return false
	if not is_instance_valid(physical) or physical.is_queued_for_deletion() or not physical.identity_readonly or not screen.is_ancestor_of(physical):return false
	if mode==WHITE_APPRAISAL_MODE and _front_slip_visit_id!=str(stamp.get("visit","")):return false
	return not stamp.is_empty() and PhysicalCounter.white_appraisal_service_scope(v)==stamp

func _white_appraisal_row(v:Dictionary,stamp:Dictionary,which:String)->Dictionary:
	if which not in ["inspect","low","fair","high","decline"] or stamp.is_empty() or PhysicalCounter.white_appraisal_service_scope(v)!=stamp:return {}
	var found:Dictionary={}
	for row:Dictionary in v.exp.visits.get("active_buttons",[]):
		var args:Dictionary=row.get("args",{})
		if row.get("action","")!="visit_respond" or row.get("disabled",false) or args.get("id","")!=stamp.ticket or args.get("choice","")!=which:continue
		if not found.is_empty():return {}
		found=row
	return found

func _white_appraisal_public_clue(v:Dictionary,stamp:Dictionary)->String:
	# Only already-visible text emitted by the true inspection; this never
	# looks up a grade, privately scores a clue, or picks an answer.
	for answer:String in ["low","fair","high"]:
		if _white_appraisal_row(v,stamp,answer).is_empty():return ""
	var lane:Dictionary=v.exp.visits
	var speech:String=str(lane.get("active",{}).get("line_zh",""))
	var lines:Array=lane.get("lines",[])
	var at:int=lines.find(speech)
	if speech.is_empty() or at<0 or at!=lines.rfind(speech) or at+1>=lines.size():return ""
	var clue:String=str(lines[at+1])
	return clue if clue in WHITE_APPRAISAL_PUBLIC_LINES else ""

func _white_appraisal_open(stamp:Dictionary,surface:int)->void:
	if not _white_surface_matches(core.view(),stamp,surface,""):return
	_front_slip_visit_id=str(stamp.visit)
	detail_mode=WHITE_APPRAISAL_MODE
	_render()
	_identity_service_focus("WhiteAppraisalSlipBack")

func _white_appraisal_back(stamp:Dictionary,surface:int)->void:
	if not _white_surface_matches(core.view(),stamp,surface,WHITE_APPRAISAL_MODE):return
	detail_mode=""
	_front_slip_visit_id=""
	_render()
	_identity_service_focus("WhiteAppraisalSlipOpen")

func _white_appraisal_run(stamp:Dictionary,surface:int,mode:String,action:String,which:String="")->void:
	var v:Dictionary=core.view()
	if not _white_surface_matches(v,stamp,surface,mode):return
	var args:Dictionary={"id":str(stamp.ticket)}
	if action=="visit_respond":
		if mode!=WHITE_APPRAISAL_MODE:return
		var row:Dictionary=_white_appraisal_row(v,stamp,which)
		if row.is_empty():return
		args=row.get("args",{}).duplicate(true)
	args["_white_paper_stamp"]=stamp
	args["_white_paper_surface"]=surface
	args["_white_paper_mode"]=mode
	_run(action,args)
	if detail_mode==WHITE_APPRAISAL_MODE:
		_identity_service_focus("WhiteAppraisalSlipBack")

# Configure the empty label before the clue can establish an unwrapped minimum.
func _white_appraisal_clue_label(parent:Control,clue:String)->Label:
	var label:Label=_label(parent,"",8,23,226,39,12,TEXT,true)
	label.text=clue
	label.size=Vector2(226,39)
	return label

func _mount_white_appraisal_service(v:Dictionary,stamp:Dictionary)->void:
	_clear_seasonal_paper_stock()
	_bunk_paper_scope={}
	_front_bottle_clear()
	_mount_physical_counter(v,true)
	var surface:int=screen.get_instance_id()
	var close_shop:Button=_btn(screen,_ui("booth.close","结束营业"),850,483,88,29,_white_appraisal_run.bind(stamp,surface,detail_mode,"close",""))
	close_shop.name="WhiteAppraisalCloseShop"
	close_shop.accessibility_name=close_shop.text
	if detail_mode=="":
		var open:Button=_btn(screen,_front_word("打开预约单","Open booking slip"),758,246,176,32,_white_appraisal_open.bind(stamp,surface),false,true)
		open.name="WhiteAppraisalSlipOpen"
		open.accessibility_name=open.text
		var dismiss:Button=_btn(screen,_front_word("本次不办理，送客","Dismiss this visitor"),758,198,176,31,_white_appraisal_run.bind(stamp,surface,"","decline",""))
		dismiss.name="WhiteAppraisalDismiss"
		dismiss.accessibility_name=dismiss.text
		return
	var paper:Panel=_box(screen,721,40,225,231,Color("#1e2929"),Color("#9f805a"))
	paper.name="WhiteAppraisalOriginalSlip"
	paper.mouse_filter=Control.MOUSE_FILTER_STOP
	_label(paper,_front_word("原预约单 · 徐葵","Original booking · Xu Kui"),11,8,203,22,15,GOLD)
	var receipt:Label=_label(paper,str(stamp.ticket),11,34,203,19,12,AQUA)
	receipt.name="WhiteAppraisalOriginalNumber"
	var clue:String=_white_appraisal_public_clue(v,stamp)
	if not clue.is_empty():
		var strip:Panel=_box(screen,41,369,242,67,Color("#101e21ed"),Color("#688178"))
		_label(strip,_front_word("原预约单核对","Original slip check"),8,3,226,20,13,AQUA)
		var label:Label=_white_appraisal_clue_label(strip,clue)
		label.name="WhiteAppraisalOriginalClue"
	var y_by_action:Dictionary={"inspect":61,"low":61,"fair":95,"high":129,"decline":163}
	for which:String in ["inspect","low","fair","high","decline"]:
		var row:Dictionary=_white_appraisal_row(v,stamp,which)
		if row.is_empty() or (which in ["low","fair","high"] and clue.is_empty()):continue
		var b:Button=_btn(paper,str(row.get("label","")),11,int(y_by_action[which]),203,30,_white_appraisal_run.bind(stamp,surface,WHITE_APPRAISAL_MODE,"visit_respond",which))
		b.name="WhiteAppraisalSlip_"+which
		b.accessibility_name=b.text
	var back:Button=_btn(paper,_front_word("合上，回柜台","Close slip"),11,197,203,30,_white_appraisal_back.bind(stamp,surface),false,true)
	back.name="WhiteAppraisalSlipBack"
	back.accessibility_name=back.text

# Private-receipt witness only. Reading this fold never authorizes a public date.
# No reuse of Xu Kui's answer names, inventory, hidden signal, or follow-up data.
func _witness_scope(v:Dictionary)->Dictionary:
	if menu_visible or _launch_english() or not v.get("strict_day",false) or v.get("phase","")!="open":return {}
	var expanded:Dictionary=v.get("exp",{})
	var lane:Dictionary=expanded.get("visits",{})
	if expanded.get("life",{}).get("phase","")!="open" or expanded.get("market",{}).get("owner",true) or _routine_is_witness(v):return {}
	var g:Dictionary=v.get("visit",{})
	var day:int=int(v.get("day",0))
	var visit:String=str(g.get("id",""))
	var ticket:String=str(g.get("ticket",""))
	if day<1 or lane.get("day",0)!=day or not visit.begins_with("d%03d.v"%day) or ticket.is_empty() or g.get("npc","")!="ruo_qu" or g.get("side","")!="service" or g.get("want","")!="dock_pass" or not g.get("item",{}).is_empty() or not g.get("extra",[]).is_empty():return {}
	for excluded:String in ["key","funds_hint","cap","registry","second_bottle","commission"]:
		if g.has(excluded):return {}
	var active:Dictionary=lane.get("active",{})
	if not _witness_same_row(active,ticket):return {}
	var planned:Variant=active.get("planned_day")
	var due:Variant=active.get("due")
	if not planned is int or not due is int or planned>day or due<day:return {}
	var matches:int=0
	for row:Dictionary in lane.get("rows",[]):
		if row.get("ticket","")!=ticket:continue
		if not _witness_same_row(row,ticket) or row.get("state","")!="called":return {}
		matches+=1
	if matches!=1:return {}
	return {"kind":"witness","day":day,"visit":visit,"ticket":ticket,"rev":int(v.get("rev",0))}

func _witness_same_row(row:Dictionary,ticket:String)->bool:
	return row.get("ticket","")==ticket and row.get("npc","")=="ruo_qu" and row.get("profile","")=="seal_circle" and row.get("side","")=="service" and row.get("service","")=="witness" and row.get("source","")=="followup" and row.get("item","")=="dock_pass" and row.get("vendor","")==""

func _witness_row(v:Dictionary,stamp:Dictionary,choice:String)->Dictionary:
	if stamp.is_empty() or _witness_scope(v)!=stamp or choice not in ["inspect","file","register","decline"]:return {}
	var found:Dictionary={}
	for row:Dictionary in v.exp.visits.get("active_buttons",[]):
		var args:Dictionary=row.get("args",{})
		if row.get("action","")!="visit_respond" or row.get("disabled",false) or args.get("id","")!=stamp.ticket or args.get("choice","")!=choice:continue
		if not found.is_empty():return {}
		found=row
	return found

func _witness_clue(v:Dictionary,stamp:Dictionary)->String:
	if _witness_row(v,stamp,"file").is_empty() or _witness_row(v,stamp,"register").is_empty():return ""
	var lane:Dictionary=v.exp.visits
	var original:String=str(lane.get("active",{}).get("line_zh",""))
	var lines:Array=lane.get("lines",[])
	var at:int=lines.find(original)
	if original.is_empty() or at<0 or at!=lines.rfind(original) or at+1>=lines.size():return ""
	var clue:String=str(lines[at+1])
	return clue if clue==WITNESS_PUBLIC_CLUE else ""

func _witness_surface(v:Dictionary,stamp:Dictionary,surface:int,mode:String)->bool:
	return _witness_mounted and not menu_visible and mode in ["",WITNESS_MODE] and detail_mode==mode and is_instance_valid(screen) and not screen.is_queued_for_deletion() and screen.get_instance_id()==surface and is_instance_valid(physical) and physical.identity_readonly and physical.witness_readonly and screen.is_ancestor_of(physical) and (mode=="" or _front_slip_visit_id==stamp.get("visit","")) and not stamp.is_empty() and _witness_scope(v)==stamp

func _witness_invalidate()->void:
	_witness_epoch+=1
	_witness_press.clear()
	_witness_dispatch.clear()

func _witness_focus(surface:int,epoch:int)->void:
	if not _witness_mounted or not is_instance_valid(screen) or screen.get_instance_id()!=surface or _witness_epoch!=epoch:return
	var v:Dictionary=core.view()
	var stamp:Dictionary=_witness_scope(v)
	if not _witness_surface(v,stamp,surface,detail_mode):return
	var name:String="WitnessSlipBack" if detail_mode==WITNESS_MODE else "WitnessSlipOpen"
	var b:Button=screen.find_child(name,true,false) as Button
	if b!=null and not b.disabled and not b.is_queued_for_deletion() and screen.is_ancestor_of(b) and b.is_visible_in_tree():b.grab_focus()

func _witness_window_focus_out()->void:
	if not _witness_mounted:return
	_witness_invalidate()
	if not is_instance_valid(screen):return
	var held_focus:Control=get_viewport().gui_get_focus_owner()
	if held_focus!=null and screen.is_ancestor_of(held_focus):held_focus.release_focus()

func _witness_window_focus_in()->void:
	if _witness_mounted and is_instance_valid(screen):_witness_focus.call_deferred(screen.get_instance_id(),_witness_epoch)

func _notification(what:int)->void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT:_witness_window_focus_out()
	elif what==NOTIFICATION_APPLICATION_FOCUS_IN:_witness_window_focus_in()

func _witness_down(name:String,stamp:Dictionary,surface:int,mode:String,op:String)->void:
	_witness_press.clear()
	if not _witness_surface(core.view(),stamp,surface,mode):return
	var b:Button=screen.find_child(name,true,false) as Button
	if b==null or b.disabled or b.is_queued_for_deletion() or not b.is_visible_in_tree():return
	_witness_press_sequence+=1
	_witness_press={"stamp":stamp,"name":name,"button":b.get_instance_id(),"surface":surface,"mode":mode,"op":op,"epoch":_witness_epoch,"sequence":_witness_press_sequence}

func _witness_forget_edge(old:Dictionary)->void:
	if _witness_press==old:_witness_press.clear()

func _witness_up(name:String)->void:
	# Deferred so no assumption about BaseButton pressed/button_up signal order;
	# a genuinely new down is distinct even on the same widget and revision.
	if _witness_press.get("name","")==name:_witness_forget_edge.call_deferred(_witness_press.duplicate(true))

func _witness_focus_left(name:String)->void:
	if _witness_press.get("name","")==name:_witness_press.clear()

func _witness_wire_live(v:Dictionary,wire:Dictionary)->bool:
	if wire.is_empty() or wire.get("epoch",-1)!=_witness_epoch or not _witness_surface(v,wire.get("stamp",{}),int(wire.get("surface",0)),str(wire.get("mode","invalid"))):return false
	var b:Button=screen.find_child(str(wire.get("name","")),true,false) as Button
	return b!=null and b.get_instance_id()==wire.get("button",0) and not b.disabled and not b.is_queued_for_deletion() and b.is_visible_in_tree()

func _witness_pressed(name:String,stamp:Dictionary,surface:int,mode:String,op:String)->void:
	var accepted:Dictionary=_witness_press.duplicate(true)
	_witness_press.clear()
	if accepted.get("name","")!=name or accepted.get("stamp",{})!=stamp or accepted.get("surface",0)!=surface or accepted.get("mode","invalid")!=mode or accepted.get("op","")!=op:return
	var v:Dictionary=core.view()
	if not _witness_wire_live(v,accepted):return
	if op=="open":
		_front_slip_visit_id=stamp.visit
		detail_mode=WITNESS_MODE
		_render()
		_witness_window_focus_in()
		return
	if op=="back":
		_witness_back(v)
		return
	var params:Dictionary={"id":stamp.ticket}
	var action:String="visit_respond"
	match op:
		"close":action="close"
		"leave":action="decline"
		_:
			var row:Dictionary=_witness_row(v,stamp,op)
			if row.is_empty():return
			params=row.get("args",{}).duplicate(true)
	params["_witness_wire"]=accepted
	_witness_dispatch=accepted.duplicate(true)
	_run(action,params)
	_witness_dispatch.clear()
	_witness_window_focus_in()

func _witness_back(v:Dictionary)->void:
	var stamp:Dictionary=_witness_scope(v)
	if not is_instance_valid(screen) or not _witness_surface(v,stamp,screen.get_instance_id(),WITNESS_MODE):return
	_witness_invalidate()
	detail_mode=""
	_front_slip_visit_id=""
	_render()
	_witness_window_focus_in()

func _witness_accept_write(v:Dictionary,action:String,extra:Dictionary)->bool:
	var wire:Dictionary=extra.get("_witness_wire",{})
	var dispatch:Dictionary=_witness_dispatch.duplicate(true)
	_witness_dispatch.clear()
	if wire.is_empty() or wire!=dispatch or not _witness_wire_live(v,wire):return false
	var stamp:Dictionary=wire.stamp
	if extra.get("id","")!=stamp.ticket:return false
	match str(wire.get("op","")):
		"close":return action=="close"
		"leave":return action=="decline" and wire.mode==""
		"inspect","file","register","decline":
			var choice:String=str(wire.op)
			return action=="visit_respond" and wire.mode==WITNESS_MODE and extra.get("choice","")==choice and not _witness_row(v,stamp,choice).is_empty() and (choice not in ["file","register"] or not _witness_clue(v,stamp).is_empty())
	return false

func _witness_button(parent:Control,name:String,text:String,area:Rect2,stamp:Dictionary,op:String,accent:bool=false)->Button:
	var surface:int=screen.get_instance_id()
	var mode:String=detail_mode
	var button:Button=_btn(parent,text,area.position.x,area.position.y,area.size.x,area.size.y,_witness_pressed.bind(name,stamp,surface,mode,op),false,accent)
	button.name=name
	button.accessibility_name=text
	button.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
	button.button_down.connect(_witness_down.bind(name,stamp,surface,mode,op))
	button.button_up.connect(_witness_up.bind(name))
	button.focus_exited.connect(_witness_focus_left.bind(name))
	return button

func _witness_mount(v:Dictionary,stamp:Dictionary)->void:
	_clear_seasonal_paper_stock()
	_bunk_paper_scope={}
	_front_bottle_clear()
	_mount_physical_counter(v,true)
	physical.witness_readonly=true
	_witness_mounted=true
	_witness_button(screen,"WitnessCloseShop",_ui("booth.close","结束营业"),Rect2(850,483,88,29),stamp,"close")
	if detail_mode=="":
		_witness_button(screen,"WitnessSlipOpen","打开原预约单",Rect2(758,246,176,32),stamp,"open",true)
		_witness_button(screen,"WitnessDismiss","本次不办理，送客",Rect2(758,198,176,31),stamp,"leave")
		_witness_focus.call_deferred(screen.get_instance_id(),_witness_epoch)
		return
	var card:Panel=_box(screen,721,40,225,231,Color("#1e2929"),Color("#9f805a"))
	card.name="WitnessOriginalSlip"
	card.mouse_filter=Control.MOUSE_FILTER_STOP
	_label(card,"原预约单 · 若渠",11,8,203,22,15,GOLD)
	_label(card,str(stamp.ticket),11,34,203,19,12,AQUA).name="WitnessOriginalNumber"
	var clue:String=_witness_clue(v,stamp)
	if not clue.is_empty():
		var left:Panel=_box(screen,41,369,242,67,Color("#101e21ed"),Color("#688178"))
		_label(left,"原预约单核对",8,3,226,20,13,AQUA)
		_white_appraisal_clue_label(left,clue).name="WitnessOriginalClue"
	var y:Dictionary={"inspect":61,"file":61,"register":95,"decline":163}
	for choice:String in ["inspect","file","register","decline"]:
		if choice in ["file","register"] and clue.is_empty():continue
		var row:Dictionary=_witness_row(v,stamp,choice)
		if row.is_empty():continue
		_witness_button(card,"WitnessSlip_"+choice,str(row.get("label","")),Rect2(11,int(y[choice]),203,30),stamp,choice)
	_witness_button(card,"WitnessSlipBack","合上，回柜台",Rect2(11,197,203,30),stamp,"back",true)
	_witness_focus.call_deferred(screen.get_instance_id(),_witness_epoch)

# Normal reachable counter state and visual fallback are distinct. No late
# appointment crosses into the ordinary desk's quote or custody commands.
func _front_visit_kind(v:Dictionary,explicit_bunk_paper:=false)->String:
	var guest:Dictionary=v.get("visit",{})
	if v.get("phase","")!="open" or not v.get("strict_day",false) or guest.is_empty():return ""
	if PhysicalCounter.on_counter(v):
		return "legacy_trade" if explicit_bunk_paper and not PhysicalCounter.original_vendor_scope(v).is_empty() else ""
	if not str(guest.get("registry","")).is_empty():return "registry"
	if _bottle_kind(v)!="":return "bottle"
	if guest.get("side","")=="service":return "service"
	if _wholesale_open_state(v):return "wholesale"
	if _equipment_active(v):return "equipment"
	if _staple_active(v):return "staple"
	if guest.get("side","") in ["offers","seeks"]:return "legacy_trade"
	return ""

func _front_word(zh:String,en:String)->String:
	return en if _launch_english() else zh

func _mount_front_visit_room(v:Dictionary)->void:
	var guest:Dictionary=v.visit
	var who:String=str(guest.get("npc",""))
	var stage:Control=FrontAppointmentStage.new()
	stage.name="FrontAppointmentRoom"
	stage.mouse_filter=Control.MOUSE_FILTER_IGNORE
	stage.size=Vector2(960,540)
	screen.add_child(stage)
	# Preserve the primary shop's window coordinates. The default booth
	# portrait would cast an unrelated extra for unknown-special actors.
	stage.set_visit(guest)
	stage.set_phase(false)
	stage.set_progress(1.0)
	_sprite(screen,"res://assets/environments/store_skin/left_showcase.png",Rect2(25,57,233,171))
	_sprite(screen,"res://assets/environments/store_skin/worktop.png",Rect2(334,228,285,118))
	_sprite(screen,"res://assets/environments/store_skin/day_drawer.png",Rect2(292,348,375,192))

func _bunk_paper_identity(scope:Dictionary)->Dictionary:
	if scope.is_empty():return {}
	return {"visit":scope.visit,"ticket":scope.ticket,"uid":scope.uid}

func _end_seasonal_paper_grab()->void:
	_seasonal_paper_grab.clear()
	drag_uid=""
	drag_at=Vector2.ZERO
	_front_bottle_grab.clear()

func _clear_seasonal_paper_stock()->void:
	_end_seasonal_paper_grab()
	_seasonal_paper_pick.clear()
	selection=""
	group_select.clear()

func _seasonal_original_paper(v:Dictionary)->Dictionary:
	if menu_visible or detail_mode!="paper_trade" or not is_instance_valid(screen):return {}
	var live:=PhysicalCounter.seasonal_counter_scope(v)
	if live.is_empty() or str(live.visit)!=_front_slip_visit_id or _bunk_paper_identity(live)!=_bunk_paper_scope:return {}
	if not is_instance_valid(screen.find_child("FrontSlipBack",true,false)):return {}
	return live

func _seasonal_owned_stock(v:Dictionary,uid:String)->bool:
	if uid.is_empty():return false
	for item:Dictionary in v.get("items",[]):
		if item.get("uid","")==uid:
			return int(item.get("bay",-1))==bay_page and int(item.get("x",-1))>=0 and int(item.get("y",-1))>=0 and not bool(item.get("hidden_in_pile",false))
	return false

func _open_bunk_counter_paper(desk:Control,stamp:Dictionary)->void:
	if not is_instance_valid(physical) or physical!=desk or menu_visible or detail_mode!="":return
	var v:=core.view()
	var live:=PhysicalCounter.original_vendor_scope(v)
	if live.is_empty() or live!=stamp or stamp!=desk._bunk_paper_stamp():return
	if not PhysicalCounter.seasonal_counter_scope(v).is_empty():_clear_seasonal_paper_stock()
	_front_slip_visit_id=live.visit
	_bunk_paper_scope=_bunk_paper_identity(live)
	selection=""
	detail_mode="paper_trade"
	_render()
	var back:Button=screen.find_child("FrontSlipBack",true,false) as Button
	if is_instance_valid(back):back.grab_focus.call_deferred()

func _open_front_slip(mode:String,expected_kind:String,visit_id:String)->void:
	var v:=core.view()
	if _front_visit_kind(v)!=expected_kind or str(v.visit.get("id",""))!=visit_id:
		return
	_front_slip_visit_id=visit_id
	_bunk_paper_scope={}
	detail_mode=mode
	_render()

func _close_front_slip()->void:
	if detail_mode=="routine_review":
		_routine_close()
		return
	var closing_bunk:=not _bunk_paper_scope.is_empty()
	var closing_identity:=detail_mode=="service_slip" and not PhysicalCounter.identity_service_scope(core.view()).is_empty()
	if not _seasonal_original_paper(core.view()).is_empty() or not _seasonal_paper_grab.is_empty() or not _seasonal_paper_pick.is_empty():
		_clear_seasonal_paper_stock()
	detail_mode=""
	_front_slip_visit_id=""
	_bunk_paper_scope={}
	_render()
	var key:Button=screen.find_child("FrontSlipOpen",true,false) as Button
	if is_instance_valid(key):key.grab_focus.call_deferred()
	elif closing_identity:_identity_service_focus("IdentitySlipOpen")
	elif closing_bunk and is_instance_valid(physical):physical.grab_focus.call_deferred()

func _render_front_visit(v:Dictionary,kind:String,selected:Dictionary)->void:
	var guest:Dictionary=v.visit
	var visitor:=str(guest.get("npc_name",_front_word("预约来访","Booked visitor")))
	var strip:=_box(screen,301,190,363,31,Color("#172a2c"),Color("#917552"))
	strip.name="FrontAppointmentWindowName"
	_label(strip,visitor,9,1,342,27,17,GOLD)
	var note:=_box(screen,32,246,245,117,Color("#19282e"),Color("#625841"))
	var speech:=_bai_warranty_speech(_bai_warranty_scope(v,guest),str(guest.get("line","")),_launch_english())
	if speech.is_empty():speech=_front_word("原来登记的来访已到柜。","The booked visitor is at the counter.")
	_launch_copy(note,speech,10,8,225,82,14,TEXT)
	_label(note,_front_word("F5 存档 · Esc 菜单","F5 Save · Esc Menu"),10,89,225,22,12,AQUA)
	var paper:=_box(screen,683,52,263,242,Color("#1e2929"),Color("#9f805a"))
	paper.name="FrontAppointmentPaper"
	_label(paper,_front_word("当前来访 · 原单","CURRENT VISIT · ORIGINAL SLIP"),12,7,237,26,14,GOLD)
	var caption:=_front_word("打开预约单","Open booking slip")
	var route:Callable
	var primary_name:="FrontSlipOpen"
	var depart_name:="FrontDismiss"
	var focus_now:=false
	match kind:
		"wholesale":
			caption=_front_word("打开批发窗口","Open wholesale slip")
			route=_wholesale_open
			primary_name="WholesaleOpen"
			depart_name="WholesaleExitVisitor"
			focus_now=wholesale_lobby_focus
			wholesale_lobby_focus=false
		"equipment":
			caption=_front_word("打开器材预约","Open equipment booking")
			route=_equipment_open.bind("models","")
			primary_name="EquipmentOpen"
			depart_name="EquipmentDepart"
			focus_now=equipment_lobby_focus
			equipment_lobby_focus=false
		"staple":
			caption=_front_word("打开常供台登记","Open supply registration")
			route=_staple_open.bind("")
			primary_name="StapleOpen"
			depart_name="StapleDismiss"
			focus_now=staple_lobby_focus
			staple_lobby_focus=false
		"bottle":
			caption=_front_word("打开水位线复核","Open waterline review")
			route=_bottle_open.bind("")
			primary_name="BottleOpen"
			depart_name="BottleDecline"
			focus_now=bottle_counter_focus
			bottle_counter_focus=false
		"registry":
			_registry_link(paper,12,57,239,36,"")
		"service": route=_open_front_slip.bind("service_slip",kind,str(guest.id))
		"legacy_trade":
			caption=_front_word("打开本次交易单","Open original trade slip")
			route=_open_front_slip.bind("paper_trade",kind,str(guest.id))
	if route.is_valid():
		var enter:=_btn(paper,caption,12,57,239,36,route,false,true)
		enter.name=primary_name
		if focus_now:enter.grab_focus.call_deferred()
	if kind=="equipment" and _equipment_has_orders(v) and _equipment_allowed(v):
		_equipment_order_button(paper,12,100,239,29,"")
	if kind!="registry" and kind!="legacy_trade":
		var bye:=_btn(paper,_front_word("本次不办理，送客","Dismiss this visitor"),12,139,239,34,_run.bind("decline"))
		bye.name=depart_name
	if kind=="legacy_trade":
		_label(paper,_front_word("本次凭原票与原物办理。","This visit uses the original slip."),12,137,239,32,12,AQUA)
	var close_day:=_btn(paper,_ui("booth.close","结束营业"),12,192,239,34,_run.bind("close"))
	close_day.name={"wholesale":"WholesaleCloseShop","equipment":"EquipmentCloseShop","staple":"StapleCloseShop","bottle":"BottleCloseShop"}.get(kind,"FrontCloseShop")
	_render_inventory(v,selected)
	if kind=="legacy_trade":_front_bottle_mount()

func _front_bottle_mount()->void:
	var room:Dictionary=core.front_owned_folio_room()
	if room.is_empty():
		_front_bottle_clear()
		return
	_front_bottle_install(screen,FrontOwnedBottle.AREA.position)
	_front_bottle_present()

func _front_bottle_install(owner:Control,at:Vector2)->void:
	_front_bottle_pad=FrontOwnedBottle.new()
	_front_bottle_pad.name="FrontOwnedBottlePad"
	_front_bottle_pad.position=at
	_front_bottle_pad.size=FrontOwnedBottle.AREA.size
	owner.add_child(_front_bottle_pad)
	_front_bottle_pad.requested.connect(_front_bottle_request)

func _bunk_bottle_mounted(owner:Control)->bool:
	return _bunk_bottle_inline and is_instance_valid(owner) and is_instance_valid(_front_bottle_pad) and _front_bottle_pad.get_parent()==owner

func _bunk_bottle_current(owner:Control)->bool:
	if not _bunk_bottle_mounted(owner) or owner!=physical or menu_visible or detail_mode!="" or owner.inlet.opened or owner.inlet.active() or owner.rig.active():return false
	return not _front_bottle_projection().is_empty()

func _bunk_bottle_from_counter(owner:Control,uid:String,stamp:Dictionary)->bool:
	if not is_instance_valid(owner) or owner!=physical or not owner._bunk_room_clear() or not _front_bottle_stamp.is_empty():return false
	var live:=PhysicalCounter.bunk_counter_scope(core.view())
	if live.is_empty() or live!=stamp:return false
	var room:Dictionary=core.front_owned_folio_room()
	if room.is_empty() or room.visit!=live.visit or room.ticket!=live.ticket or int(room.rev)!=int(stamp.rev):return false
	if core.public_front_owned_bottle(uid,room).is_empty():return false
	_front_bottle_serial+=1
	_front_bottle_stamp={"uid":uid,"room":room,"nonce":_front_bottle_serial}
	_front_bottle_faces=1
	_front_bottle_back=false
	_bunk_bottle_inline=true
	_front_bottle_install(owner,Vector2(35,217))
	_front_bottle_present()
	owner.queue_redraw()
	return true

func _bunk_bottle_close()->void:
	if not _bunk_bottle_inline:return
	_bunk_bottle_inline=false
	var old:Control=_front_bottle_pad
	_front_bottle_pad=null
	_front_bottle_clear()
	if is_instance_valid(old):
		old.hide()
		old.set_block_signals(true)
		old.name="RetiredFrontOwnedBottle%d"%_front_bottle_serial
		old.queue_free()
	if is_instance_valid(physical):physical.queue_redraw()

func _front_bottle_projection()->Dictionary:
	if _front_bottle_stamp.is_empty():return {}
	return core.public_front_owned_bottle(str(_front_bottle_stamp.uid),_front_bottle_stamp.room)

func _front_bottle_present()->void:
	if not is_instance_valid(_front_bottle_pad):return
	var view:Dictionary=_front_bottle_projection()
	if view.is_empty():_front_bottle_clear()
	_front_bottle_pad.present(view,_front_bottle_faces,_front_bottle_back,int(_front_bottle_stamp.get("nonce",0)),font,_launch_english())

func _front_bottle_clear()->void:
	_front_bottle_stamp={}
	_front_bottle_faces=1
	_front_bottle_back=false

func _front_bottle_focus_lost()->void:
	if not _seasonal_paper_grab.is_empty():_end_seasonal_paper_grab()
	if not _front_bottle_grab.is_empty():drag_uid=""
	_front_bottle_grab.clear()
	if _bunk_bottle_inline:
		_bunk_bottle_close()
		return
	if _front_bottle_stamp.is_empty():return
	_front_bottle_clear()
	var prior:Control=_front_bottle_pad
	if is_instance_valid(prior):
		prior.hide()
		_front_bottle_unhide.call_deferred(prior)

func _front_bottle_unhide(prior:Control)->void:
	if is_instance_valid(prior) and _front_bottle_pad==prior and _front_bottle_stamp.is_empty():
		prior.show()
		_front_bottle_present()

func _front_bottle_request(kind:String,grade:String,nonce:int)->void:
	if menu_visible or not detail_mode.is_empty() or not is_instance_valid(_front_bottle_pad) or nonce!=_front_bottle_stamp.get("nonce",-1):return
	if _bunk_bottle_inline and not _bunk_bottle_current(physical):
		_bunk_bottle_close()
		return
	if kind=="return":
		if _bunk_bottle_inline:_bunk_bottle_close()
		else:
			_front_bottle_clear()
			_front_bottle_present()
		return
	var view:Dictionary=_front_bottle_projection()
	if view.is_empty():
		_front_bottle_present()
		return
	if kind=="flip":
		_front_bottle_back=not _front_bottle_back
		_front_bottle_faces|=2 if _front_bottle_back else 1
		_front_bottle_present()
		return
	if kind not in ["book","judge"]:return
	if kind=="judge" and (not view.book or view.signed or _front_bottle_faces!=3):return
	var payload:Dictionary=_front_bottle_stamp.room.duplicate()
	payload["uid"]=_front_bottle_stamp.uid
	payload["kind"]=kind
	if kind=="judge":payload["grade"]=grade
	var result:Dictionary=core.apply("front_owned_folio",payload)
	if result.ok:
		_front_bottle_stamp.room=core.front_owned_folio_room()
		match str(result.code):
			"FOLIO_OWNED":toast=_front_word("图册已入账。请自行比对原瓶。","Guide purchased. Compare the bottle yourself.")
			"FOLIO_CORRECT":toast=_front_word("工印吻合 · 原瓶已验。","Marks match. Your bottle is authenticated.")
			"FOLIO_WRONG":toast=_front_word("工印不符 · 原签已记。","Marks do not match. Your judgment remains on file.")
			_:toast=_explain(str(result.code))
		_auto()
	else:
		toast=_explain(str(result.code))
	if _bunk_bottle_inline:
		if _bunk_bottle_current(physical):
			physical._refresh(core.view())
			physical._message(toast,not result.ok)
			_front_bottle_present()
		else:_bunk_bottle_close()
		return
	_render()

func _front_bottle_drop(uid:String,cursor:Vector2,grab:Dictionary)->bool:
	if grab.is_empty() or not is_instance_valid(_front_bottle_pad) or not _front_bottle_pad.visible or menu_visible or not detail_mode.is_empty():return false
	var local:Vector2=screen.get_global_transform_with_canvas().affine_inverse()*cursor
	if not FrontOwnedBottle.AREA.has_point(local):return false
	get_viewport().set_input_as_handled()
	if not _front_bottle_stamp.is_empty() or uid!=grab.uid:return true
	var view:Dictionary=core.public_front_owned_bottle(uid,grab.room)
	if view.is_empty():return true
	_front_bottle_serial+=1
	_front_bottle_stamp={"uid":uid,"room":grab.room,"nonce":_front_bottle_serial}
	_front_bottle_faces=1
	_front_bottle_back=false
	_front_bottle_present()
	return true

func _render_counter_files(v:Dictionary)->void:
	var panel:=_box(screen,332,92,544,341,PANEL,GOLD)
	_label(panel,"梯潮港 / 柜台值班纸",23,17,490,37,22,GOLD)
	var files_intro:="使用手动档时，商品须拖到真实仓位；自动档只替你找仓位。无论哪种方式，都要压下绿闸才成交。"
	if v.get("appraisal_paper",{}).get("state","")=="ready":
		files_intro="已具备代鉴登记条件。请在晨间开门前，于整备纸栏办理。登记暂不收费；来客仍按排班。" if not _launch_english() else "Ready to register. Apply in the morning before opening. No fee; visits are not guaranteed."
	_launch_copy(panel,files_intro,24,67,492,72,17,TEXT)
	var pref:=_btn(panel,"收货方式：自动找空格" if automatic_stow else "收货方式：拖到格子",24,150,320,37,func():automatic_stow=not automatic_stow;_render())
	pref.name="PhysicalAutomaticStow"
	_btn(panel,"回到柜台",365,150,153,37,func():detail_mode="";_render(),false,true)
	if _registry_available(v):_registry_link(panel,25,202,153,35,"files")
	if _staple_access(v):_staple_link(panel,196,202,153,35,"files")
	if _equipment_allowed(v):_equipment_order_button(panel,362,202,157,35,"files")
	if _bottle_available(v):_bottle_link(panel,25,251,153,35,"files")
	if v.has("fold_slip"):
		var fold_link:=_btn(panel,"折页匣委托",195,251,158,35,func():detail_mode="fold_case";_render())
		fold_link.name="FoldDeskEntry"
	if v.has("portrait_folio") or _staff_archive_visible(v) or _civic_archive_visible(v):
		var portrait_link:=_btn(panel,"图样档册",365,251,153,35,func():detail_mode="portrait_folio";toast="翻阅、摆签和起草均不会自动提交。";_render())
		portrait_link.name="PortraitFolioEntry"
	_launch_copy(panel,"鼠标左键拿取、松手摆放，Q / E 转向。右键撤回。价盘可拖动或滚轮调价；按 Enter 拿取/摆放，方向键移动。",25,292,495,48,13,MUTED)
	_front_appointments(v)

func _staff_archive_visible(v:Dictionary)->bool:
	return v.get("phase","")=="open" and v.get("staff_desk",{}).get("state","")=="closed"

func _civic_archive_visible(v:Dictionary)->bool:
	return v.get("phase","")=="open" and v.get("civic_review_case",{}).get("state","")=="closed"

func _render_portrait_folio(v:Dictionary)->void:
	var pane:=_box(screen,22,53,913,454,Color("#192b2e"),GOLD)
	_label(pane,"回到值班台  /  地方图样",16,8,641,38,20,GOLD)
	if _staff_archive_visible(v):
		var staff:Dictionary=v.staff_desk
		var receipt:="Archived review · " if _launch_english() else "已结复核 · "
		_label(pane,receipt+str(staff.original_receipt),349,9,419,37,13,AQUA).name="ClosedStaffReceipt"
	if _civic_archive_visible(v):
		var civic:Dictionary=v.civic_review_case
		var mark:="Civic review closed · " if _launch_english() else "治安纸联复核已结 · "
		_label(pane,mark+str(civic.original_receipt),19,35,746,18,13,AQUA).name="ClosedCivicReceipt"
	_btn(pane,"返回值班纸",782,9,113,37,func():detail_mode="files";_render())
	var b:Control=preload("res://src/portrait_folio_desk.gd").new()
	b.name="PortraitFolioDesk"
	var copy:Dictionary=v.get("civic_copy",{})
	if _civic_archive_visible(v) and not copy.is_empty() and copy.get("case_id","")==v.civic_review_case.case_id and copy.get("original_receipt","")==v.civic_review_case.original_receipt:
		var en:=_launch_english()
		var line:=("Copy booked · D%d" if en else "已约副联 · 第 %d 天可领")%int(copy.pickup_day)
		match str(copy.state):
			"received":line=("Counter copy collected · " if en else "柜台副联已领 · ")+str(copy.receipt)
			"expired":line="Pickup expired. Original remains on file." if en else "副联领取已过期，原封联仍在档案。"
		_label(pane,line,19,54,835,16,12,AQUA).name="CivicCounterCopyArchive"
		b.position=Vector2(16,71)
		b.size=Vector2(882,383)
	else:
		b.position=Vector2(16,55)
		b.size=Vector2(882,385)
	pane.add_child(b)
	b.present(v.get("portrait_folio",{}),font,_launch_english())
	b.submitted.connect(func(data:Dictionary):_run("portrait_seal",data))
	b.amended.connect(func(data:Dictionary):_run("portrait_correct",data))


func _render_fold_case(v:Dictionary)->void:
	var f:Dictionary=v.fold_slip
	var paper:=_box(screen,288,74,636,377,PANEL,GOLD)
	_label(paper,"委托 / 雀槿的折页匣",24,16,555,40,24,GOLD)
	_launch_copy(paper,"纸单 "+str(f.docket)+"\n原匣 "+str(f.object),25,71,585,72,16,TEXT)
	var desc:=""
	var info:Dictionary={"docket":f.docket,"uid":f.object,"report":f.report,"owner":f.get("owner","")}
	match f.phase:
		"offered":
			desc="雀槿把这只折页匣交给值班柜暂存，不是拿来卖。签收不付钱。"
			_btn(paper,"签收原匣",25,209,263,39,_run.bind("fold_receive",info))
		"held":
			desc="原匣在柜内，仍属于雀槿。若不提交纸单，下一班不会有回复。"
			if f.can_file:_btn(paper,"递交纸单",25,209,263,39,_run.bind("fold_file",info))
			_btn(paper,"原样归还",319,209,264,39,_run.bind("fold_return",info))
		"filed":
			desc="纸单已递交但未回复。原件仍保存在柜，须正常过夜、查晨报。"
		"report_ready":
			if f.get("expired",false):
				desc="整备授权已到期。原匣仍属雀槿，留在值班柜。"+("\n可原样归还，不收费用。" if f.get("can_late_return",false) else "\n先接待完当班顾客，再原样归还。")
				_btn(paper,"原样归还雀槿",25,209,263,39,_run.bind("fold_expired_return",info),not f.get("can_late_return",false))
			else:
				desc="回函 "+str(f.report)+"\n此回函允许今日按定价整备后交还同一只匣。"
				if f.can_pay:_btn(paper,"实付 %d C 并归还"%int(f.fee),25,209,263,39,_run.bind("fold_pay_return",info),int(v.cash)<int(f.fee))
		"expired_return":
			desc="已原样交还雀槿，实付 0 C。整备授权已到期。\n交还凭证 "+str(f.receipt)
		"returned":
			desc="这只匣已原样回到雀槿手上。没有报告或付款。"
		"paid_return":
			desc="同一原匣已归还雀槿。实付回执 "+str(f.receipt)+"，不能再次付款。"
	_launch_copy(paper,desc,25,143,585,62,16,AQUA)
	_btn(paper,"返回值班纸",25,291,227,41,func():detail_mode="files";_render())
	_btn(paper,"回到柜台",319,291,264,41,func():detail_mode="";_render())

# Reading a waiting slip must not accept the visit. Only a marked action can
# enter; the existing host handlers re-read the current view before committing.
func _front_appointments(v:Dictionary)->void:
	var slips:Array=[]
	if _bottle_waiting(v):
		slips.append(["BottleEnter","接待邱麻" if bool(_bottle_view(v).get("buyer_ready",false)) else "接待安梓","水位线复核","",_bottle_enter])
	if _wholesale_waiting(v):slips.append(["WholesaleEnter","接待计白","批发清单","ji_bai",_wholesale_enter])
	if _equipment_waiting(v):slips.append(["EquipmentEnter","接待器材商","宋策  /  器材预约","song_ce",_equipment_enter])
	if _staple_waiting(v):slips.append(["StapleEnter","接待贺栓","联社常供登记","he_shuan",_staple_enter])
	if slips.is_empty():return
	var h:=81+slips.size()*83
	var ink:=Color("#422d27")
	var base:=_box(screen,32,89,276,h,Color("#533e39"),Color("#a87553"))
	base.name="WaitingSlips"
	_box(base,5,6,266,h-14,Color("#d9ae7d"),Color("#2d2930"))
	_box(base,10,9,256,h-21,Color("#ecd19e"),Color("#b88d67"))
	_box(base,91,-6,94,21,Color("#344355"),Color("#182336"))
	_box(base,99,-1,78,6,Color("#85969b"),Color("#bcc9ba"))
	_label(base,"等候接待  /  第 %d 天"%int(v.day),22,18,233,27,17,ink)
	for i in slips.size():
		var slot:Array=slips[i]
		var y:=48+i*83
		_box(base,19,y,237,1,Color("#a47149"),Color("#a47149"))
		_box(base,22,y+6,62,71,Color("#3c473f"),ink)
		if slot[3]!="":
			_live_portrait(base,str(slot[3]),Rect2(24,y+8,58,67))
		else:
			_label(base,"B-17",30,y+20,49,37,16,GOLD)
		_label(base,slot[2],99,y+5,150,28,15,ink)
		var b:=_btn(base,slot[1],96,y+35,153,37,slot[4],false,true)
		b.name=slot[0]
		b.accessibility_name=slot[1]+" · "+slot[2]
	_label(base,"不接待也可以回柜台打烊。",21,h-35,243,23,13,ink)

func _render_trade(v:Dictionary,visit:Dictionary,selected:Dictionary) -> void:
	var info:=_box(screen,417,54,306,243,PANEL)
	_label(info,_ui("booth.inspect_heading","鉴定台"),12,6,282,26,16,AQUA)
	_sprite(info,"res://assets/machines/cradle.png",Rect2(220,35,76,50),Rect2(0,0,96,64))
	var desc:=_ui("booth.inspect_empty","点柜台货物或仓格物品，然后查看和鉴定。")
	if not selected.is_empty():
		_draw_item(info,selected.def,12,41,49,true)
		_label(info,launch_text.item(str(selected.def),str(selected.name)),70,42,225,25,20,GOLD)
		var condition:String=launch_text.condition(str(selected.condition)) if selected.known else _ui("booth.unchecked","未检查")
		_label(info,_ui("booth.inspect_size","{w}×{h} 格 · {condition}",{"w":selected.w,"h":selected.h,"condition":condition}),70,71,218,22,13,MUTED)
		if selected.known: desc=launch_text.hint(str(selected.hint))
		if selected.scanned: desc=_ui("booth.value","{auth} · 参考估值 {amount} 信用点",{"auth":launch_text.authenticity(str(selected.authenticity)),"amount":selected.value})+"\n"+desc
		if selected.scanned and selected.get("provenance","")=="tide_archive": desc+=" · "+_ui("booth.archive_mark","潮务旧档")
		var compliance:=core.public_compliance(selected.uid)
		if not compliance.is_empty() and visit.get("side","")=="seeks": desc+="
"+compliance
	_label(info,_wholesale_wrap(desc,270.0,13),13,102,277,52,13,TEXT)
	var has:=not selected.is_empty()
	var look:=_btn(info,_ui("booth.inspect","查看外观"),12,184,126,37,func(): _run("inspect"),not has or selected.get("known",false))
	look.name="LaunchInspect"
	var scan:=_btn(info,_ui("booth.scan","付费鉴定 {fee}",{"fee":core.scan_fee()}),148,184,145,37,func(): _run("scan"),not has or selected.get("scanned",false))
	scan.name="LaunchScan"
	if visit.is_empty() and _equipment_has_orders(v) and _equipment_allowed(v):
		_equipment_order_button(info,154,144,139,31,"")
	else:
		var link:=_btn(info,_ui("booth.bench","3D 鉴物台"),154,150,139,29,func(): detail_mode="appraisal"; _render(),not has or not appraiser_script,true)
		link.name="Launch3DBench"
	if _registry_available(v): _registry_link(info,12,146,132,32,"")
	var box:=_box(screen,731,54,215,243,PANEL)
	_label(box,_ui("booth.trade_heading","交易窗"),11,6,193,24,16,GOLD)
	var description:=_ui("booth.no_trades","本日来访已结束。")
	var q:=0
	var tradable:=false
	if not visit.is_empty():
		description=_ui("booth.offer" if visit.side=="offers" else "booth.seeks","进货：{item}" if visit.side=="offers" else "售货：{item}",{"item":launch_text.item(str(visit.want),str(visit.want_name))})
		tradable=not selected.is_empty() and ((visit.side=="seeks" and visit.want==selected.def) or (visit.side=="offers" and visit.item.uid==selected.uid))
		q=int(visit.agreed) if visit.agreed else int(visit.quote)
		if visit.side=="seeks" and tradable and not visit.agreed:
			q=int(core.public_quote(selection))
	_label(box,description,11,39,193,29,15,TEXT)
	_label(box,_ui("booth.visits","{quote} · 余 {count} 人",{"quote":_ui("booth.amount","{amount} 信用点",{"amount":q}) if q else "—","count":v.visits_left}),11,75,195,26,14,AQUA)
	if visit.is_empty() and _staple_access(v):
		_staple_link(box,12,106,191,30,"")
	else:
		price=SpinBox.new()
		price.position=Vector2(12,106)
		price.size=Vector2(85,30)
		price.min_value=1
		price.max_value=100000
		price.value=maxi(1,q)
		price.editable=tradable and int(visit.get("round",0))==0
		box.add_child(price)
		_btn(box,_ui("booth.bargain","议价"),105,106,98,30,func(): _run("quote",{"price":int(price.value)}),not price.editable)
	var confirm:=_btn(box,_ui("booth.commit","确认成交"),12,145,104,37,func(): _run("trade"),not tradable,true)
	confirm.name="LaunchTrade"
	_btn(box,_ui("booth.dismiss","送客"),124,145,79,37,func(): _run("decline"),visit.is_empty())
	_btn(box,_ui("booth.close","结束营业"),12,194,191,35,func(): _run("close"))

func _draw_item(p:Control,id:String,x:float,y:float,n:int,detail:bool=false) -> void:
	# Decoration only: the original host and button still own every hit and action.
	var picture:=NeutralArt.detail(id) if detail else NeutralArt.stock(id)
	if picture==null and detail:picture=NeutralArt.stock(id)
	if picture!=null:
		var art:=TextureRect.new()
		art.name="ItemDetailArtwork" if detail else "StockArtwork"
		art.mouse_filter=Control.MOUSE_FILTER_IGNORE
		art.focus_mode=Control.FOCUS_NONE
		art.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		art.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		art.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR if detail else CanvasItem.TEXTURE_FILTER_NEAREST
		art.position=Vector2(x,y)
		art.size=Vector2(n,n)
		art.texture=picture
		p.add_child(art)
		return
	if industry_icons.has(id):
		var idx:=int(industry_icons[id])
		_sprite(p,"res://assets/items/industry_items.png",Rect2(x,y,n,n),Rect2((idx%8)*32,(idx/8)*32,32,32))
		return
	if item_indexes.has(id) and (item_indexes[id] is int or item_indexes[id] is float):
		var frame:=int(item_indexes[id])
		_sprite(p,"res://assets/items/items.png",Rect2(x,y,n,n),Rect2((frame%8)*32,(frame/8)*32,32,32))
		return
	var index:=0
	for row in catalog.get("items",[]):
		if row.id==id:
			_sprite(p,"res://assets/items/items.png",Rect2(x,y,n,n),Rect2((index%8)*32,(index/8)*32,32,32))
			return
		index+=1

# The existing closed-stock view's canvases use this layer as decoration only.
# Existing buttons remain the layer accepting and issuing all input.
func _vault_active(v:Dictionary)->bool:
	return detail_mode=="stock" and v.get("strict_day",false) and str(v.get("phase","")) in ["settled","prep"] and str(v.get("exp",{}).get("life",{}).get("phase","")) in ["closed_prep","prep"]

func _vault_surface(parent:Control,mode:int)->Control:
	var x:=VaultSkin.new()
	x.layer=mode
	x.mouse_filter=Control.MOUSE_FILTER_IGNORE
	x.size=parent.size
	parent.add_child(x)
	return x

func _vault_refusal(v:Dictionary,action:String,payload:Dictionary)->String:
	if action=="rotate_group":return "组转失败 · 原仓位保留"
	if action not in ["rotate","move"]:return ""
	for it in v.items:
		if str(it.uid)!=str(payload.get("uid","")):continue
		var shape:="%d×%d"%[int(it.w),int(it.h)]
		if action=="rotate":return "转向失败 · 仍 "+shape
		var x:=int(payload.get("x",-1))
		var y:=int(payload.get("y",-1))
		var edge:=x<0 or y<0 or x+int(it.w)>8 or y+int(it.h)>4
		return ("未移入 · 越过仓边，仍 " if edge else "未移入 · 格位不足，仍 ")+shape
	return ""

func _vault_item_hint(b:Button,it:Dictionary,rect:Rect2,chosen:bool)->void:
	var layer:=_vault_surface(b,VaultSkin.Layer.LOAD)
	layer.kind=it
	layer.active=chosen
	layer.stacked=int(it.get("quantity",1))>1
	layer.atlas_slot=int(industry_icons[it.def])+16 if industry_icons.has(it.def) else int(item_indexes.get(it.def,-1))-8
	b.accessibility_name=launch_text.item(str(it.def),str(it.name))+" · %d×%d"%[int(it.w),int(it.h)]
	b.tooltip_text+=" · %d×%d"%[int(it.w),int(it.h)]
	if int(it.w)>1 and int(it.h)==1:
		_label(b,"×%d"%int(it.quantity) if layer.stacked else "%d×%d"%[int(it.w),int(it.h)],56,3,rect.size.x-65,25,12,GOLD)
	elif int(it.h)>1 and int(it.w)==1:
		var dimension:Label=_label(b,"%d×%d"%[int(it.w),int(it.h)],11,rect.size.y-21,45,18,11,GOLD)
		dimension.update_minimum_size()
		dimension.size=Vector2(45,18)
	elif layer.stacked:
		_label(b,"×%d"%int(it.quantity),8,rect.size.y-25,45,20,11,GOLD)

func _vault_blank(b:Button)->void:
	for mode in ["normal","pressed","disabled"]:b.add_theme_stylebox_override(mode,StyleBoxEmpty.new())
	b.add_theme_stylebox_override("hover",_style(Color("#d2ebe822"),AQUA))
	b.add_theme_stylebox_override("hover_pressed",_style(Color("#f0bd752f"),GOLD))

func _vault_close()->void:
	_vault_reply=""
	detail_mode="night_hub"
	_render()

func _render_vault(v:Dictionary,selected:Dictionary)->void:
	var staging:=_box(screen,417,54,530,243,PANEL)
	_vault_surface(staging,VaultSkin.Layer.RACK)
	_label(staging,"B-17  /  关窗整备",15,8,476,29,20,GOLD)
	_label(staging,"展柜与仓位共用同一件货。摆上展柜，不会复制。",15,44,481,24,14,TEXT)
	_btn(staging,"陈列 / 撤下选中物件",13,105,236,38,func(): _run("display_toggle"),selection.is_empty())
	_btn(staging,"移至下一仓页",267,105,222,38,_move_to_other_bay,selection.is_empty() or int(v.grid.bays)<2)
	_btn(staging,"合放选中组",13,205,166,28,func(): _run("stack_group",{"uids":group_select.duplicate()}),group_select.size()<2)
	_btn(staging,"分出一件",190,205,133,28,func(): _run("split_stack"),selection.is_empty())
	_label(staging,"展品 %d 件"%v.get("display",[]).size(),228,168,287,23,12,AQUA)
	_btn(staging,"返回夜班",13,163,200,38,_vault_close,false,true)
	_render_inventory(v,selected)

func _render_inventory(v:Dictionary,selected:Dictionary) -> void:
	var p:=_box(screen,417,306,529,199,PANEL)
	var vault:=_vault_active(v)
	if vault:_vault_surface(p,VaultSkin.Layer.DRAWER)
	_label(p,_ui("stock.heading","货柜"),12,4,112,26,15,AQUA)
	bay_page=clampi(bay_page,0,int(v.grid.bays)-1)
	var page_items:Array=v.items.filter(func(it:Dictionary)->bool: return int(it.get("bay",0))==bay_page and it.uid not in v.get("display",[]) and not it.get("hidden_in_pile",false))
	_label(p,"Shift 多选 · 点旋转" if vault else _ui("stock.keys","Shift 多选 · R 旋转"),127,7,140,21,12,MUTED)
	for b in range(int(v.grid.bays)):
		var stock_bay:=_btn(p,_ui("stock.bay","仓 {bay}",{"bay":b+1}),263+b*49,4,49,25,_page.bind(b),false,bay_page==b)
		if _launch_english():stock_bay.add_theme_font_size_override("font_size",12)
	_btn(p,_ui("stock.expand","扩仓"),421,4,96,25,func(): _run("stock_expand"),int(v.grid.bays)>=3)
	var goods:Dictionary={}
	var witnesses:Dictionary={}
	for witness in v.get("dry",{}).get("wf2",{}).get("stock_rows",[]):
		if int(witness.bay)==bay_page:witnesses[Vector2i(int(witness.x),int(witness.y))]=witness
	for y in range(4):
		for x in range(8):
			for it in page_items:
				if Rect2i(it.x,it.y,it.w,it.h).has_point(Vector2i(x,y)):
					goods[Vector2i(x,y)]=it.uid
					break
			var cell:=_btn(p,"",12+x*63,33+y*33,61,31,_cell.bind(x,y,str(goods.get(Vector2i(x,y),""))))
			if vault:_vault_blank(cell)
			if witnesses.has(Vector2i(x,y)):
				cell.disabled=true
				cell.text="留样"
				cell.tooltip_text="真实保管位 · 回实体柜台可移。"
	for it in page_items:
		var rect:=Rect2(12+it.x*63,33+it.y*33,it.w*63-2,it.h*33-2)
		var b:=_btn(p,"",rect.position.x,rect.position.y,rect.size.x,rect.size.y,_pick.bind(it.uid),false,selected.get("uid","")==it.uid or it.uid in group_select or it.uid in v.get("display",[]))
		b.tooltip_text=launch_text.item(str(it.def),str(it.name))+" · "+launch_text.condition(str(it.condition))
		b.gui_input.connect(_drag_begin.bind(it.uid))
		if vault:
			_vault_blank(b)
			_vault_item_hint(b,it,rect,selected.get("uid","")==it.uid or it.uid in group_select)
		else:
			_draw_item(b,it.def,4,3,25)
			if int(it.get("quantity",1))>1: _label(b,"×%d"%int(it.quantity),33,1,27,26,12,GOLD)
			if it.w>1: _label(b,launch_text.item(str(it.def),str(it.name)),34,3,rect.size.x-36,25,12,TEXT)
	var picked_name:String=_ui("stock.none","未选择") if selected.is_empty() else launch_text.item(str(selected.def),str(selected.name))
	var line:=_ui("stock.selection","选中：{name} · {count} 件在库",{"name":picked_name,"count":v.items.size()})
	if vault and not selected.is_empty() and int(selected.get("bay",-1))>=0:
		line="%s  ·  %d×%d  ·  仓 %d"%[picked_name,int(selected.w),int(selected.h),int(selected.bay)+1]
	if vault and _vault_reply!="":
		line=_vault_reply
	if vault:
		var caption:=_label(p,line,90 if _vault_reply!="" else 12,168,237 if _vault_reply!="" else 310,24,13,RED if _vault_reply!="" else GOLD)
		caption.name="VaultReadout"
	else:
		_label(p,line,12,168,332,24,13,GOLD)
	_btn(p,_ui("stock.rotate","旋转"),331,167,71,25,_rotate_selection,selected.is_empty() or selected.get("x",-1)<0 and group_select.is_empty())
	_btn(p,_ui("stock.counter","选柜台货"),407,167,109,25,_pick.bind(v.visit.get("item",{}).get("uid","")),v.visit.get("item",{}).is_empty())
	if vault:
		stock_group_shadow=preload("res://src/stock_group_drag.gd").new()
		stock_group_shadow.name="StockGroupShadow"
		stock_group_shadow.size=Vector2(960,540)
		screen.add_child(stock_group_shadow)
		stock_group_shadow.start(self,bay_page)

func _blink() -> void:
	if not is_instance_valid(visitor_picture): return
	var portrait:=visitor_picture
	var at:=portrait.texture as AtlasTexture
	if not at: return
	at.region.position.y=112
	await get_tree().create_timer(0.13).timeout
	if is_instance_valid(portrait): at.region.position.y=0

func _drag_begin(e:InputEvent,uid:String) -> void:
	if not e is InputEventMouseButton: return
	if e.button_index==MOUSE_BUTTON_LEFT and e.pressed:
		var v:=core.view()
		if not PhysicalCounter.seasonal_counter_scope(v).is_empty() and detail_mode in ["","paper_trade"]:
			var source:=_seasonal_original_paper(v)
			if source.is_empty() or not _seasonal_owned_stock(v,uid):return
			_seasonal_paper_grab={"surface":screen.get_instance_id(),"scope":source,"uid":uid,"bay":bay_page}
		drag_uid=uid
		drag_at=e.global_position
		_front_bottle_grab.clear()
		if is_instance_valid(_front_bottle_pad) and _front_bottle_pad.visible and detail_mode.is_empty():
			var room:Dictionary=core.front_owned_folio_room()
			if not core.public_front_owned_bottle(uid,room).is_empty():_front_bottle_grab={"uid":uid,"room":room}

# Only a real GUI left-down owned by the exact casing child can populate this.
# A Shop lifetime survives normal screen replacement; a GUI release never
# transfers the old debt of a press to a replacement screen or a new pane.
var _casing_left_serial:int=0
var _casing_left_down:Dictionary={}
var _casing_left_delivery:Dictionary={}

func _casing_left_receiver(stamp:Dictionary)->Control:
	if not is_instance_valid(physical) or not is_instance_valid(screen) or not is_inside_tree():return null
	if physical.is_queued_for_deletion() or not physical.is_visible_in_tree() or physical.get_parent()!=screen:return null
	if get_window().get_instance_id()!=stamp.get("window",0) or get_viewport().get_instance_id()!=stamp.get("viewport",0):return null
	if screen.get_instance_id()!=stamp.get("screen",0) or physical.get_instance_id()!=stamp.get("host",0):return null
	if not physical._owned_casing_scan_live():return null
	var pane:Control=physical._owned_casing_scan_paper
	if not is_instance_valid(pane) or pane.get_instance_id()!=stamp.get("pane",0) or pane.get_parent()!=physical or pane.get_window()!=get_window():return null
	return pane

func _casing_left_begin(host:Control,pane:Control,target:Button,e:InputEventMouseButton)->int:
	if e.button_index!=MOUSE_BUTTON_LEFT or not e.pressed or not _casing_left_down.is_empty() or not _casing_left_delivery.is_empty():return 0
	if not is_instance_valid(host) or not is_instance_valid(pane) or not is_instance_valid(screen) or not is_inside_tree():return 0
	if not get_window().has_focus():return 0
	var target_id:int=target.get_instance_id() if is_instance_valid(target) else 0
	var stamp:Dictionary={"host":host.get_instance_id(),"pane":pane.get_instance_id(),"screen":screen.get_instance_id(),
		"window":get_window().get_instance_id(),"viewport":get_viewport().get_instance_id(),"device":e.device,"button":target_id}
	if _casing_left_receiver(stamp)!=pane:return 0
	_casing_left_serial+=1
	stamp.serial=_casing_left_serial
	_casing_left_down=stamp
	return _casing_left_serial

func _casing_left_discard_delivery(serial:int)->void:
	if _casing_left_delivery.get("serial",0)!=serial:return
	var old:Dictionary=_casing_left_delivery.duplicate()
	_casing_left_delivery.clear()
	var pane:Control=_casing_left_receiver(old)
	if is_instance_valid(pane):pane._casing_left_disarm(serial)

func _casing_left_input(e:InputEventMouseButton)->bool:
	if e.button_index!=MOUSE_BUTTON_LEFT:return false
	if _casing_left_down.is_empty():
		if _casing_left_delivery.is_empty() or e.device!=_casing_left_delivery.get("device"):return false
		get_viewport().set_input_as_handled()
		return true
	if e.device!=_casing_left_down.get("device"):return false
	if e.pressed:
		get_viewport().set_input_as_handled()
		return true
	var old:Dictionary=_casing_left_down.duplicate()
	_casing_left_down.clear()
	var pane:Control=_casing_left_receiver(old)
	if is_instance_valid(pane):
		var local:Variant=pane._casing_left_native_target(int(old.button),int(old.serial),e.position)
		if local is Vector2:
			old.local=local
			_casing_left_delivery=old
			_casing_left_discard_delivery.call_deferred(int(old.serial))
			# No synthetic event or signal. This edge continues into the same GUI.
			return true
		pane._casing_left_disarm(int(old.serial))
	get_viewport().set_input_as_handled()
	return true

func _casing_left_take(host:Control,pane:Control,target:Button,serial:int,e:InputEventMouseButton)->bool:
	var old:Dictionary=_casing_left_delivery
	if old.is_empty() or not is_instance_valid(host) or not is_instance_valid(pane) or not is_instance_valid(target) or e.pressed or e.button_index!=MOUSE_BUTTON_LEFT:return false
	if e.device!=old.device or serial!=old.serial or target.get_instance_id()!=old.button or host.get_instance_id()!=old.host or _casing_left_receiver(old)!=pane:return false
	if not old.get("local") is Vector2 or old.local.distance_to(e.position)>0.25:return false
	_casing_left_delivery={}
	return true

var street_busy=false
func _input(e:InputEvent) -> void:
	if street_busy:return
	if e is InputEventKey and e.pressed and not e.echo:
		if htab>=0 and e.keycode==KEY_ESCAPE:
			get_viewport().set_input_as_handled()
			_port_close()
			return
	if htab>=0:return
	if _desk_night_live():return
	if is_instance_valid(physical) and physical._desk_care_live():return
	if e is InputEventMouseButton and _casing_left_input(e):return
	if _witness_mounted and e is InputEventKey and e.echo and e.keycode in [KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
		get_viewport().set_input_as_handled()
		return
	if is_instance_valid(physical) and physical.identity_readonly:
		# Do not mark the viewport handled here. The actual right-side GUI
		# buttons still get their event, but the old global drag has no path.
		drag_uid=""
		_front_bottle_grab.clear()
		return
	# Native fixed vendor uses its own live slot drag. Old global grabs
	# must not carry across a full scene change or a late mouse release.
	if is_instance_valid(physical) and not menu_visible and detail_mode.is_empty() and not PhysicalCounter.standard_counter_offer(physical.v).is_empty():
		drag_uid=""
		_front_bottle_grab.clear()
		_seasonal_paper_grab.clear()
		return
	if not _seasonal_paper_grab.is_empty() and e is InputEventKey and e.pressed and e.keycode in [KEY_R,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
		# Existing keyboard controls are still available after this one
		# pointer-owned legacy drag finishes. Escape may always cancel it.
		get_viewport().set_input_as_handled()
		return
	if is_instance_valid(stock_group_shadow) and stock_group_shadow.handle(e):
		get_viewport().set_input_as_handled()
		return
	if drag_uid.is_empty() or not e is InputEventMouseButton: return
	if e.button_index!=MOUSE_BUTTON_LEFT or e.pressed: return
	var uid:=drag_uid
	var seasonal_grab:=_seasonal_paper_grab.duplicate(true)
	_seasonal_paper_grab.clear()
	drag_uid=""
	var v:=core.view()
	if not seasonal_grab.is_empty() or (not PhysicalCounter.seasonal_counter_scope(v).is_empty() and detail_mode in ["","paper_trade"]):
		var live:=_seasonal_original_paper(v)
		if live.is_empty() or seasonal_grab.get("scope",{})!=live or seasonal_grab.get("uid","")!=uid or seasonal_grab.get("bay",-1)!=bay_page or seasonal_grab.get("surface",0)!=screen.get_instance_id() or not _seasonal_owned_stock(v,uid):
			_end_seasonal_paper_grab()
			get_viewport().set_input_as_handled()
			return
	var cursor:Vector2=e.position
	var bottle_grab:Dictionary=_front_bottle_grab
	_front_bottle_grab={}
	if cursor.distance_to(drag_at)<8: return
	if _front_bottle_drop(uid,cursor,bottle_grab):return
	if not Rect2(429,339,504,132).has_point(cursor): return
	var target:=(cursor-Vector2(429,339))/Vector2(63,33)
	selection=uid
	get_viewport().set_input_as_handled()
	_run("move",{"uid":uid,"x":int(target.x),"y":int(target.y),"bay":bay_page})

func _stock_group_drop(a:Dictionary)->void:
	var seen:=core.view()
	if not _vault_active(seen) or not is_instance_valid(stock_group_shadow):return
	# Keep the captured revision, not _run's later gathered revision.
	var payload:=a.duplicate()
	payload.rev=a.grab_rev
	var result:=core.apply("stock_group_place",payload)
	if not result.ok:
		stock_group_shadow.report(str(result.code))
		return
	toast=str(result.events[0].message)
	_vault_reply=""
	_sound("place")
	_auto()
	_render()

func _cell(x:int,y:int,uid:String) -> void:
	if not uid.is_empty(): _pick(uid)
	elif not selection.is_empty():
		var v:=core.view()
		if not PhysicalCounter.seasonal_counter_scope(v).is_empty() and detail_mode in ["","paper_trade"] and not _seasonal_paper_selection_current(v):return
		_run("move",{"x":x,"y":y,"bay":bay_page})

func _page(i:int) -> void:
	_vault_reply=""
	bay_page=i
	group_select.clear()
	_render()

func _seasonal_paper_selection_current(v:Dictionary)->bool:
	var live:=_seasonal_original_paper(v)
	if not _seasonal_paper_grab.is_empty() or live.is_empty() or _seasonal_paper_pick.get("scope",{})!=live or _seasonal_paper_pick.get("uid","")!=selection or _seasonal_paper_pick.get("bay",-1)!=bay_page or _seasonal_paper_pick.get("group",[])!=group_select:return false
	if not _seasonal_owned_stock(v,selection):return false
	for uid:String in group_select:
		if not _seasonal_owned_stock(v,uid):return false
	return true

func _rotate_selection() -> void:
	var v:=core.view()
	if not PhysicalCounter.seasonal_counter_scope(v).is_empty() and detail_mode in ["","paper_trade"] and not _seasonal_paper_selection_current(v):return
	if group_select.size()>1: _run("rotate_group",{"uids":group_select.duplicate()})
	elif not selection.is_empty(): _run("rotate")

func _pick(uid:String) -> void:
	_vault_reply=""
	var v:=core.view()
	var live:=_seasonal_original_paper(v)
	if not PhysicalCounter.seasonal_counter_scope(v).is_empty() and detail_mode in ["","paper_trade"]:
		if live.is_empty() or (not _seasonal_owned_stock(v,uid) and uid!=str(live.uid)):return
	if Input.is_key_pressed(KEY_SHIFT):
		if uid in group_select: group_select.erase(uid)
		else:
			if not selection.is_empty():
				var held:bool=core.view().items.any(func(it:Dictionary)->bool: return it.uid==selection and int(it.get("bay",0))==bay_page)
				if held and selection not in group_select: group_select.append(selection)
			group_select.append(uid)
	else:
		group_select.clear()
	selection=uid
	if not live.is_empty():
		_seasonal_paper_pick={"scope":live,"uid":uid,"bay":bay_page,"group":group_select.duplicate()}
	_sound("click")
	_render()

func _render_closed_book(v:Dictionary)->void:
	var ledger:bool=detail_mode=="ledger"
	detail_mode="ledger" if ledger else ""
	var left:=_box(screen,26,55 if ledger else 93,366,451 if ledger else 370,Color("#14282d"),GOLD)
	left.name="LastReceipt"
	var defaulted:bool=v.get("exp",{}).get("loan",{}).get("status","")=="defaulted"
	var unpaid:=RentNote.unpaid(v)
	var report:Dictionary=v.get("exp",{}).get("life",{}).get("report",{})
	var stamp:=int(report.day) if report.get("ended",false) and report.has("day") else int(v.day)
	_label(left,"B-17   /   LAST RECEIPT      %02d"%stamp,21,21,320,22,14,MUTED)
	_label(left,"已失店",20,49,320,48,32,GOLD)
	_label(left,"第 %d 日结清前终止了分期。" %stamp if defaulted else "第 %d 日结账时未缴清租金。"%stamp,21,106,322,28,16,TEXT)
	_box(left,21,146,324,2,BORDER,BORDER)
	_label(left,"剩余资金    %d C"%int(v.cash),21,160,319,30,19,AQUA)
	_label(left,"分期违约 · 产权未转让" if defaulted else "未缴租金    %d C"%unpaid,21,198,321,30,19,RED)
	_label(left,"本局已结束，账册仍可查阅。",21,254,324,28,15,TEXT)
	_btn(left,"收起账本" if ledger else "查看账本",20,302,153,42,func(): detail_mode="" if ledger else "ledger"; _render(),false,true).name="FinalBook"
	_btn(left,"返回菜单",186,302,157,42,func(): _booth_page("menu")).name="LaunchMenu"
	if ledger:_render_ledger(v)

func _render_ledger(v:Dictionary) -> void:
	var p:=_box(screen,417,55,529,451,Color("#182a2d"),GOLD)
	_label(p,"当日账本",15,10,384,34,25,GOLD)
	_label(p,"第 %d 天"%v.day,17,50,487,25,14,MUTED)
	var ll:Dictionary=v.ledger
	var rows=[["期初",ll.opening],["销售与经营收入",ll.sales],["进货与生产开支",-ll.purchases],["鉴定与其他费用",-ll.fees],["本日实缴租金",-ll.rent],["期末",ll.closing]]
	if int(ll.get("refunds",0))>0: rows.insert(5,["器材与原单退款",int(ll.refunds)])
	var y:=83
	for row in rows:
		_label(p,row[0],17,y,160,23,15,TEXT)
		_label(p,str(row[1])+" C",185,y,134,23,15,GOLD if row[1]>=0 else RED)
		y+=25 if rows.size()>6 else 29
	var f:=RentNote.facts(v)
	var line:=_label(p,RentNote.notice(v),17,266,492,45,14,RED if f.short>0 or f.grace else AQUA,true)
	line.name="RentNotice"
	var receipts:Array=v.receipts.filter(func(r:Dictionary)->bool: return int(r.day)==int(v.day))
	for i in range(mini(2,receipts.size())):
		var r:Dictionary=receipts[receipts.size()-1-i]
		var receipt_line:="%s   %s   %s C"%[r.uid,"进货" if r.direction=="buy" else "销售",r.credits]
		if r.has("liquid"):
			receipt_line+=" · %s mL · %s"%[PhysicalCounter.Inlet.ml(r.liquid.volume_ul),PhysicalCounter.Inlet.label(r.liquid.label)]
		if r.get("kind","")=="amber":
			receipt_line="琥珀原瓶 %s · 实收 %d C"%[r.uid,r.credits]
		if str(r.direction)=="wholesale":
			var docket:Dictionary=r.get("wholesale",{})
			var delta:=int(docket.get("net_to_player",0))
			receipt_line="批发 %s · 进 %d / 出 %d C · %s %d C"%[str(docket.get("id",r.uid)).right(8),int(docket.get("purchases",0)),int(docket.get("sales",0)),"收" if delta>0 else ("付" if delta<0 else "净额"),absi(delta)]
		_label(p,receipt_line,17,313+i*22,492,23,13,MUTED)
	if v.phase=="lost":
		_label(p,"终局账册 · 仅供查阅",17,382,492,44,15,MUTED)
		return
	if v.phase=="settled" and v.get("strict_day",false):
		var phase:=str(v.exp.get("life",{}).get("phase",""))
		if phase=="away":
			_btn(p,"返回夜行",17,382,204,44,func(): detail_mode="walk"; _render(),false,true)
		else:
			_btn(p,"返回晨报" if phase=="prep" else "返回夜班",17,382,204,44,func(): detail_mode="night_hub"; _render(),false,true)
	elif v.phase=="settled":
		_btn(p,"开启下一天",17,382,204,44,func(): _run("next"),false,true)
	elif v.phase=="open":
		_btn(p,"返回柜台",17,382,204,44,func(): detail_mode=""; _render(),false,true)
	else:
		_btn(p,"返回菜单",17,382,204,44,func(): menu_visible=true; _render())
	for idx in range(1,4):
		_btn(p,"存 %d"%idx,234+(idx-1)*88,382,81,44,func(): _save(idx); _render(),not slots)

func _unhandled_key_input(event:InputEvent) -> void:
	if htab>=0:return
	if _desk_night_live() and event is InputEventKey:
		# No fallthrough into the obscured shop, especially Space/Escape/R.
		get_viewport().set_input_as_handled()
		if event.pressed and not event.echo and event.keycode==KEY_F5 and not testing:
			_save(1)
			_desk_night_install(physical,core.view())
		return
	if is_instance_valid(physical) and physical._desk_care_live() and event is InputEventKey:
		get_viewport().set_input_as_handled()
		return
	if not event is InputEventKey or not event.pressed or event.echo or testing: return
	if event.keycode==KEY_F5 and is_instance_valid(physical) and physical.mist_vendor_close_readonly:
		get_viewport().set_input_as_handled()
		return
	if is_instance_valid(physical) and physical.identity_readonly and event.keycode in [KEY_R,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
		# After GUI handling, never let the original paper leak into legacy
		# stock rotation or the global Space shortcut for sending people away.
		get_viewport().set_input_as_handled()
		return
	if not menu_visible and detail_mode in ["","paper_trade"] and event.keycode in [KEY_R,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
		var here:Dictionary=core.view()
		if detail_mode.is_empty() and is_instance_valid(physical) and not PhysicalCounter.standard_counter_offer(here).is_empty():
			get_viewport().set_input_as_handled()
			return
		var live:=PhysicalCounter.seasonal_counter_scope(here)
		if not live.is_empty() and detail_mode.is_empty():
			# Unhandled means the physical pointer/keyboard does not own this
			# key. Do not let hidden old stock rotate, or send a held lot away.
			if event.keycode==KEY_SPACE and is_instance_valid(physical) and PhysicalCounter.seasonal_counter_scope(physical.v)==live and physical._bunk_room_clear() and physical.pressed.is_empty() and physical.bunk_paper_press.is_empty():
				physical._act("bell")
			get_viewport().set_input_as_handled()
			return
		if not live.is_empty() and detail_mode=="paper_trade" and event.keycode in [KEY_SPACE,KEY_ENTER,KEY_KP_ENTER]:
			# A focused real paper button is dispatched by GUI first. Blank
			# paper’s shortcut must not guess a confirmation or send the guest.
			get_viewport().set_input_as_handled()
			return
	match event.keycode:
		KEY_ESCAPE:
			if not menu_visible and not _front_bottle_stamp.is_empty():
				_front_bottle_clear()
				_front_bottle_present()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode==WITNESS_MODE:
				_witness_back(core.view())
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode==WHITE_APPRAISAL_MODE:
				if is_instance_valid(screen):_white_appraisal_back(PhysicalCounter.white_appraisal_service_scope(core.view()),screen.get_instance_id())
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode in ["service_slip","paper_trade"]:
				_close_front_slip()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="routine_review":
				_routine_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="clean_lamp":
				_care_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="registry":
				_registry_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="second_bottle":
				_bottle_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="staple":
				_staple_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="equipment":
				_equipment_close()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode=="wholesale":
				_wholesale_close()
				get_viewport().set_input_as_handled()
				return
			if menu_visible and show_setup:
				show_setup=false
				_render()
				get_viewport().set_input_as_handled()
				return
			if not menu_visible and detail_mode in ["files","exp","appraisal","stock","walk","night_hub","archive"]:
				if detail_mode=="archive": _stop_archive()
				detail_mode="night_hub" if detail_mode in ["stock","walk"] else ""
				_render()
				get_viewport().set_input_as_handled()
				return
			if menu_visible and core.state.is_empty(): return
			menu_visible=not menu_visible
			if menu_visible: room_sound.stop()
			else: _ambient()
			_render()
		KEY_F5:
			if not menu_visible and core.state.get("phase","")!="lost": _vault_reply=""; _save(1); _render()
		KEY_R:
			if not menu_visible and detail_mode in ["","paper_trade","service_slip"] and core.view().phase=="open": _rotate_selection()
		KEY_SPACE:
			if not _front_bottle_stamp.is_empty():
				get_viewport().set_input_as_handled()
				return
			var visit:Dictionary=core.view().get("visit",{})
			if not menu_visible and detail_mode in ["","paper_trade","service_slip"] and not visit.is_empty() and str(visit.get("second_bottle","")).is_empty() and str(visit.get("registry","")).is_empty() and visit.get("side","") not in ["equipment","wholesale","staple","courier_slip"]: _run("decline")
		_: return
	get_viewport().set_input_as_handled()

func _render_appraisal(v:Dictionary,item:Dictionary) -> void:
	var p:=_box(screen,14,52,932,454,PANEL,GOLD)
	_label(p,_ui("bench.shop_title","光谱鉴物台")+"  /  3D MATERIAL BENCH" if not _launch_english() else _ui("bench.shop_title","光谱鉴物台"),17,11,760,34,21,GOLD)
	var back:=_btn(p,_ui("booth.back","返回柜台"),757,12,155,33,func(): detail_mode=""; _render())
	back.name="LaunchBenchBack"
	if not appraiser_script:
		_label(p,_ui("bench.unavailable","3D 模块未加载。"),20,60,500,36,15,RED)
		return
	var bench:Control=appraiser_script.new()
	bench.position=Vector2(18,56)
	bench.presentation=launch_text
	p.add_child(bench)
	bench.size=Vector2(623,376)
	bench.present(item)
	bench.set_actions_available(true,core.scan_fee(),true)
	bench.inspect_requested.connect(func(uid:String): _run("inspect",{"uid":uid}))
	bench.scan_requested.connect(func(uid:String): _run("scan",{"uid":uid}))
	var well:=_box(p,657,56,254,375,INK)
	var specimen:String=_ui("bench.no_item","待放入商品") if item.is_empty() else launch_text.item(str(item.def),str(item.name))
	_label(well,specimen,12,13,226,29,19,GOLD)
	var notes:=_launch_copy(well,_ui("bench.info","旋转、调光和观察不同表面。\n外观和真伪不是同一件事。"),12,49,229,65,14,MUTED)
	notes.name="LaunchBenchInstructions"
	if item.get("known",false):
		_launch_copy(well,launch_text.hint(str(item.get("hint",""))),12,120,229,58,15,AQUA)
	if item.get("scanned",false):
		_launch_copy(well,_ui("booth.value","{auth} · 参考估值 {amount} 信用点",{"auth":launch_text.authenticity(str(item.get("authenticity",""))),"amount":item.get("value",0)}),12,178,229,60,15,GOLD)
	_btn(well,_ui("bench.shop_inspect","记录外观"),12,268,228,36,func(): _run("inspect",{"uid":item.get("uid","")}),item.is_empty() or item.get("known",false))
	var scan:=_btn(well,_ui("bench.shop_scan","光谱扫描 · {cost} C",{"cost":core.scan_fee()}),12,320,228,36,func(): _run("scan",{"uid":item.get("uid","")}),item.is_empty() or item.get("scanned",false),true)
	scan.name="LaunchBenchScan"

func _prepare_tab(k:String) -> void:
	exp_tab=k
	_render()
	# Only a pressed expansion tab requests focus restoration on its replacement.
	if menu_visible or detail_mode!="exp" or not is_instance_valid(screen): return
	_focus_rendered_exp_tab.call_deferred(screen.get_instance_id(),k)

func _focus_rendered_exp_tab(render_id:int,key:String) -> void:
	if menu_visible or detail_mode!="exp" or exp_tab!=key or not is_instance_valid(screen): return
	if screen.get_instance_id()!=render_id: return
	var tab:=screen.find_child("ExpansionReadTab_"+key,true,false) as Button
	if tab==null or tab.disabled or tab.focus_mode==Control.FOCUS_NONE or not tab.is_visible_in_tree(): return
	# An intervening native keyboard or pointer choice may already have moved focus.
	var focused:=get_viewport().gui_get_focus_owner()
	if focused!=null and focused!=tab: return
	tab.grab_focus()

const H2Board=preload("res://src/h2_counter.gd")

func _render_h2_registry(v:Dictionary)->void:
	# A previous stock drag must not deliver into this animal-only surface.
	drag_uid=""
	drag_at=Vector2.ZERO
	_front_bottle_grab.clear()
	var outer:=_box(screen,14,52,932,454,Color("#192b2e"),GOLD)
	_label(outer,"登记鼠舍 / B 位",18,10,705,34,22,GOLD)
	_btn(outer,"返回鼠舍",797,12,116,34,func():detail_mode="exp";exp_tab="rats";_render())
	var board:Control=H2Board.new()
	board.name="H2RegisteredBoard"
	board.position=Vector2(18,67)
	board.size=Vector2(895,369)
	outer.add_child(board)
	board.present(v.exp.rats,font,int(v.cash),H2Board.transfer_scope(v),_launch_english())
	board.command_requested.connect(func(action:String,args:Dictionary):_run(action,args))
	board.house_requested.connect(_h2_house_drop.bind(board,screen.get_instance_id()))

# The animal surface must still be the presently visible registered-cage panel.
# Unlike _run, this handoff preserves the exact revision captured on mouse-down.
func _h2_house_drop(uid:String,origin:String,target:String,stamp:Dictionary,board:Control,surface:int)->void:
	if menu_visible or detail_mode!="h2_registry" or not is_instance_valid(screen) or screen.get_instance_id()!=surface:return
	if not is_instance_valid(board) or board.is_queued_for_deletion() or not board.is_visible_in_tree() or not screen.is_ancestor_of(board):return
	var v:=core.view()
	var live:=H2Board.transfer_scope(v)
	if live.is_empty() or live!=stamp or not H2Board.transfer_block(v.exp.rats,uid,origin,target).is_empty():return
	# The original authority gets this (old) rev; it alone updates home and both pair states.
	var r:=core.apply("rat_house",{"uid":uid,"enclosure":target,"rev":int(stamp.rev)})
	if not r.ok:
		board.report_house_refusal()
		return
	toast=_explain(r.code)
	_sound("click")
	_auto()
	_render()


func _render_expansion(v:Dictionary) -> void:
	if exp_tab=="choose":_tool_drawer(v);return
	if exp_tab=="rats":exp_tab="ops"
	var p:=_box(screen,14,52,932,454,Color("#192b2e"),GOLD)
	_label(p,TOOL_NAMES.get(exp_tab,"工具箱"),20,11,420,34,21,GOLD)
	_btn(p,"换一件",650,12,116,34,_tools)
	_btn(p,"收起",797,12,116,34,_put_tools_away)
	var d:Dictionary=v.exp.get(exp_tab,{})
	if d.is_empty():
		_label(p,"当前工具尚未送到。",20,120,888,55,16,RED,true)
		return
	if exp_tab=="industry" and industry_board_script:
		var board:Control=industry_board_script.new()
		board.position=Vector2(18,98)
		p.add_child(board)
		board.size=Vector2(894,307)
		board.present(d)
		if not ind_visual_focus.is_empty(): board.set_station(ind_visual_focus)
		board.station_changed.connect(func(id:String): ind_visual_focus=id)
		board.command_requested.connect(func(verb:String,args:Dictionary): _run(verb,args))
		return
	var summary:=str(d.get("summary",EXP_TABS[exp_tab]))
	if exp_tab=="rats":
		summary="鼠舍 · 第 %d 天 · 饲料 %d · 水 %d · %d 只"%[v.day,int(d.get("feed",0)),int(d.get("water",0)),(d.get("rats",[]) as Array).size()]
	if exp_tab=="visits" and (_equipment_allowed(v) or _bottle_available(v)):
		if _bottle_available(v):
			_label(p,_wholesale_wrap(summary,539.0,15),20,96,555,34,15,AQUA)
			_bottle_link(p,584,99,157,30,"exp")
		else: _label(p,_wholesale_wrap(summary,690.0,15),20,96,705,34,15,AQUA)
		if _equipment_allowed(v): _equipment_order_button(p,750,99,162,30,"exp")
	elif exp_tab=="rats" and _care_available(v):
		_label(p,summary,20,96,707,34,15,AQUA)
		_care_link(p,743,99,169,30,"exp")
	elif exp_tab=="market" and _staple_access(v):
		_label(p,_wholesale_wrap(summary,690.0,15),20,96,705,34,15,AQUA)
		_staple_link(p,750,99,162,30,"exp")
	else:
		_label(p,summary,20,96,883,34,15,AQUA,true)
	if exp_tab=="rats":
		var link:=_btn(p,"登记柜具与补给",547,99,172,30,func(): detail_mode="h2_registry"; _render())
		link.name="H2RegisteredLink"
	var left:=_box(p,18,137,420,297,INK)
	var right:=_box(p,451,137,462,297,INK)
	var ls:Array=d.get("lines",[]).duplicate()
	var buttons:Array=d.get("buttons",[]).duplicate(true)
	if exp_tab=="rats":
		if ls.is_empty(): ls=_rat_lines(d)
		if buttons.is_empty(): buttons=_rat_options(d)
	elif exp_tab=="ops":
		if ls.is_empty(): ls=_ops_lines(d)
		var case_entry:=_btn(p,"实体箱台",577,103,157,27,_open_case_desk,not _case_can_show(v),true)
		case_entry.name="CaseOpenDesk"
		_btn(p,"藏品与播放器",753,103,151,27,func(): detail_mode="archive"; _render())
		var selected_id:=selection
		for i in v.items:
			if i.uid==selected_id:
				buttons.push_front({"action":"ops_archive","label":"归档："+str(i.name),"args":{"uid":i.uid}})
				break
	elif exp_tab=="lore" and ls.is_empty():
		ls=_lore_lines(d)
	var local:Dictionary=_preserver_current(v)
	if _preserver_tray_open and not local.is_empty():
		_mount_preserver_input_tray(left,v,local)
		# This is a presentation copy of ONLY this one original list row.
		for line:Dictionary in buttons:
			if _preserver_is_same_recipe(str(line.get("action","")),line.get("args",{})):
				line["label"]="收起托盘后可用列表"
				line["disabled"]=true
			elif _preserver_is_same_collect(str(line.get("action","")),line.get("args",{}),local.get("collect",{})):
				line["label"]="托盘开启；收起后可从列表领取"
				line["disabled"]=true
	else:
		_preserver_tray_open=false
		_stack_panel(left,ls,[],400.0,34.0 if not local.is_empty() else 0.0)
	_stack_panel(right,[],buttons,437.0,0.0,care_native_target if exp_tab=="rats" else "")
	if not local.is_empty() and not _preserver_tray_open:
		# Opt-in pointer tab. It is not on the original Ops keyboard traversal.
		var open_tray:Button=_btn(left,"打开封盒托盘",15,264,163,28,_toggle_preserver_input_tray)
		open_tray.name="PreserverInputTrayOpen"
		open_tray.focus_mode=Control.FOCUS_NONE

func _preserver_current(v:Dictionary)->Dictionary:
	if menu_visible or detail_mode!="exp" or exp_tab!="ops" or _launch_english() or not drag_uid.is_empty():return {}
	# Same page as the original warehouse. Mixed pages, hidden stock or >2
	# candidates retain the old list, not an invented two-item override.
	return PreserverInputTray.scope(v,bay_page)

func _toggle_preserver_input_tray()->void:
	if menu_visible or detail_mode!="exp" or exp_tab!="ops" or not drag_uid.is_empty():return
	if not _preserver_tray_open and _preserver_current(core.view()).is_empty():return
	var closing:bool=_preserver_tray_open
	_preserver_tray_open=not _preserver_tray_open
	_render()
	if closing and is_instance_valid(screen):_focus_rendered_exp_tab.call_deferred(screen.get_instance_id(),"ops")

func _mount_preserver_input_tray(parent:Control,v:Dictionary,current:Dictionary)->void:
	var tray:Control=PreserverInputTray.new()
	tray.name="PreserverInputTray"
	tray.position=Vector2(4,0)
	tray.size=Vector2(412,291)
	parent.add_child(tray)
	_preserver_tray=tray
	var stamp:Dictionary={"surface":screen.get_instance_id(),"epoch":_preserver_epoch,"scope":current.duplicate(true)}
	tray.present(self,v,stamp)
	var back:Button=_btn(tray,"返回列表详情",268,8,129,31,_toggle_preserver_input_tray)
	back.name="PreserverInputTrayFold"
	back.accessibility_name="收起封盒托盘，返回原列表"
	_preserver_focus_open_tray.call_deferred(tray,back,stamp)

func _preserver_focus_open_tray(tray:Control,back:Button,stamp:Dictionary)->void:
	if _preserver_tray_matches(tray,stamp) and is_instance_valid(back) and back.is_visible_in_tree() and get_viewport().gui_get_focus_owner()==null:
		back.grab_focus()

func _preserver_is_same_recipe(action:String,payload:Dictionary)->bool:
	return action=="ops_queue" and payload.get("machine","")=="preserver" and payload.get("recipe","")=="pack_meal"

func _preserver_blocks_original_queue(action:String,payload:Dictionary)->bool:
	if not _preserver_is_same_recipe(action,payload) or not _preserver_tray_open or not is_instance_valid(_preserver_tray) or not is_instance_valid(screen) or not screen.is_ancestor_of(_preserver_tray):return false
	var permit:bool=_preserver_dispatch_epoch==_preserver_epoch
	_preserver_dispatch_epoch=-1
	return not permit

func _preserver_tray_matches(tray:Control,stamp:Dictionary)->bool:
	return _preserver_tray_open and is_instance_valid(tray) and tray==_preserver_tray and not tray.is_queued_for_deletion() and is_instance_valid(screen) and screen.is_ancestor_of(tray) and stamp.get("surface",0)==screen.get_instance_id() and stamp.get("epoch",-1)==_preserver_epoch and _preserver_current(core.view())==stamp.get("scope",{}) and not stamp.get("scope",{}).is_empty()

func _preserver_tray_commit(tray:Control,stamp:Dictionary,staged:Array)->void:
	if not _preserver_tray_matches(tray,stamp) or _preserver_submitted_epoch==_preserver_epoch or staged.size()!=2 or tray.slots!=staged or not tray.grab.is_empty():return
	var bound:Dictionary=stamp.scope
	var sources:Array=bound.get("sources",[])
	if sources.size()!=2 or not bound.get("job",{}).is_empty() or int(bound.get("fee",0))<=0 or int(bound.get("cash",0))<int(bound.get("fee",0)):return
	var picked:Array=staged.duplicate()
	picked.sort()
	if picked!=[str(sources[0].uid),str(sources[1].uid)]:return
	_preserver_submitted_epoch=_preserver_epoch
	_preserver_dispatch_epoch=_preserver_epoch
	# Re-evaluated in this same stack, before the original _run supplies current rev.
	# Never pass a client UID, ingredient quantity, price or alternate application path.
	_run("ops_queue",{"machine":"preserver","recipe":"pack_meal"})
	_preserver_dispatch_epoch=-1

func _preserver_is_same_collect(action:String,payload:Dictionary,proof:Dictionary)->bool:
	return action=="ops_collect" and not proof.is_empty() and payload.get("machine","")=="preserver" and payload.get("job","")==proof.get("job","")

func _preserver_output_in_view()->Dictionary:
	if not _preserver_tray_open or not is_instance_valid(_preserver_tray) or _preserver_tray.is_queued_for_deletion() or not is_instance_valid(screen) or not screen.is_ancestor_of(_preserver_tray):return {}
	var output_board:Dictionary=_preserver_tray.get("board")
	return output_board.get("collect",{})

func _preserver_tray_collect(tray:Control,stamp:Dictionary,subject:Dictionary,at:Vector2)->void:
	if not _preserver_tray_matches(tray,stamp) or _preserver_submitted_epoch==_preserver_epoch or not tray.output_gesture(subject,at):return
	var current:Dictionary=_preserver_current(core.view())
	var proof:Dictionary=current.get("collect",{})
	var job_uid:String=str(proof.get("job",""))
	if job_uid.is_empty() or proof!=_preserver_output_in_view() or subject.get("job","")!=job_uid or not current.get("has_horizontal_room",false):return
	_preserver_submitted_epoch=_preserver_epoch
	_preserver_collect_dispatch={"job":job_uid,"surface":screen.get_instance_id(),"epoch":_preserver_epoch,"rev":current.rev}
	# Do not send a receiving bay, intended cell, UID, cost or alternative entry.
	_run("ops_collect",{"machine":"preserver","job":job_uid})
	_preserver_collect_dispatch.clear()

func _preserver_actual_delivery(before:Dictionary,after:Dictionary,result:Dictionary,handoff:Dictionary)->Dictionary:
	if result.code!="OPS_COLLECTED" or not result.ok or int(handoff.get("rev",-1))!=int(before.rev) or int(after.rev)!=int(before.rev)+1 or after.day!=before.day or after.cash!=before.cash:return {}
	var collected:int=0
	for fact:Dictionary in result.get("events",[]):
		if fact.get("type","")=="collected" and fact.get("job","")==handoff.job:collected+=1
		if int(fact.get("cost",0))!=0 or int(fact.get("reward",0))!=0:return {}
	if collected!=1:return {}
	for machine:Dictionary in after.get("exp",{}).get("ops",{}).get("machines",[]):
		if machine.get("id","")!="preserver":continue
		for old_job:Dictionary in machine.get("jobs",[]):
			if old_job.get("id","")==handoff.job:return {}
	var old_uids:Dictionary={}
	for piece:Dictionary in before.get("items",[]):old_uids[str(piece.uid)]=true
	var added:Array[Dictionary]=[]
	for piece:Dictionary in after.get("items",[]):
		if not old_uids.has(str(piece.uid)):added.append(piece)
	if added.size()!=1:return {}
	var carton:Dictionary=added[0]
	if carton.get("def","")!="dawn_bento" or int(carton.get("w",0))!=2 or int(carton.get("h",0))!=1 or int(carton.get("bay",-1))<0 or int(carton.get("bay",-1))>=int(after.grid.bays) or int(carton.get("x",-1))<0 or int(carton.get("x",-1))>6 or int(carton.get("y",-1))<0 or int(carton.get("y",-1))>3:return {}
	return carton

func _case_can_show(v:Dictionary)->bool:
	var phase:=str(v.get("exp",{}).get("life",{}).get("phase",""))
	return v.get("strict_day",false) and phase in ["prep","closed_prep"] and not v.get("case_rack",{}).get("boxes",[]).is_empty()

func _open_case_desk()->void:
	if not _case_can_show(core.view()):return
	detail_mode="case_desk"
	_render()

func _leave_case_desk()->void:
	detail_mode="exp"
	exp_tab="ops"
	_render()

func _case_title_menu()->void:
	menu_visible=true
	room_sound.stop()
	_stop_archive()
	_render()

func _render_case_desk(v:Dictionary)->void:
	case_desk=LiveCaseBoard.new()
	case_desk.name="CaseLiveDesk"
	case_desk.position=Vector2.ZERO
	case_desk.size=Vector2(960,540)
	screen.add_child(case_desk)
	case_desk.setup(self,v)
	case_desk.command_requested.connect(func(action:String,payload:Dictionary):_run(action,payload))
	case_desk.exit_requested.connect(_leave_case_desk)
	case_desk.menu_requested.connect(_case_title_menu)

func _stack_panel(p:Control,lines:Array,rows:Array,width:float,reserve_bottom:float=0.0,care_target:String="",routine_witness:bool=false) -> void:
	var sc:=ScrollContainer.new()
	sc.position=Vector2(8,8)
	sc.size=p.size-Vector2(14,16+reserve_bottom)
	sc.follow_focus=not care_target.is_empty()
	sc.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	p.add_child(sc)
	var column:=VBoxContainer.new()
	column.custom_minimum_size.x=width
	column.add_theme_constant_override("separation",7)
	sc.add_child(column)
	for line in lines:
		var l:=Label.new()
		l.text=str(line)
		l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		l.add_theme_font_size_override("font_size",14)
		l.add_theme_color_override("font_color",TEXT)
		if font: l.add_theme_font_override("font",font)
		column.add_child(l)
	for row in rows:
		if not row is Dictionary or str(row.get("action","")).is_empty(): continue
		var verb:=str(row.action)
		var args:Dictionary=row.get("args",{})
		var call:=_run.bind(verb,args)
		var exact:=verb=="rat_clean" and not care_target.is_empty() and str(args.get("enclosure",""))==care_target
		var b:=_btn(column,str(row.get("label",row.action)),0,0,width,34,call,row.get("disabled",false),exact)
		b.custom_minimum_size.y=34
		if routine_witness and verb=="visit_respond":
			match str(args.get("choice","")):
				"inspect":
					b.name="RoutineWitnessInspect"
					if _launch_english():b.text="Inspect current witness"
				"file":
					b.name="RoutinePreserveOrdinary"
					if _launch_english():b.text="File the ordinary receipt"
		match verb:
			"rat_feed":b.name="CleanLampFeedNative"
			"rat_water":b.name="CleanLampWaterNative"
			"rat_clean":b.name="CleanLampCleanNative" if exact else "CleanLampClean_"+str(args.get("enclosure",""))
			"rat_rehome":b.name="CleanLampRehome_"+str(args.get("uid",""))
			"rat_house":b.name="CleanLampMove_"+str(args.get("uid",""))+"_"+str(args.get("enclosure",""))
			"life_dawn":b.name="CleanLampDawnNative"
		if exact and care_native_focus and not b.disabled:
			b.grab_focus.call_deferred()
			care_native_focus=false

func _rat_lines(d:Dictionary) -> Array:
	var lines:Array=["补给不足和拥挤会影响下一晚。繁育可暂停；空间不足时先扩建或转送。"]
	for h in d.get("housing",[]):
		lines.append("鼠舍 %s　容量 %d　繁育：%s"%[h.id,h.capacity,"开放" if h.get("pairing",false) else "暂停"])
	for r in d.get("rats",[]):
		lines.append("%s · %s · %s 日 · 状态 %s · 压力 %s · %s"%[r.uid,r.get("home",""),r.get("days",0),r.get("health",""),r.get("stress",""),"可交付" if r.get("sale_ready",false) else "培育中"])
	var report:Dictionary=d.get("last_report",{})
	if not report.is_empty(): lines.append("上夜：新增 %s，喂养 %s，用水 %s。"%[report.get("births",0),report.get("feed_used",0),report.get("water_used",0)])
	return lines

func _rat_options(d:Dictionary) -> Array:
	var b:Array=[
		{"action":"rat_feed","label":"买饲料 ×4","args":{"amount":4}},
		{"action":"rat_water","label":"买水 ×4","args":{"amount":4}},
		{"action":"rat_expand","label":"增设鼠舍","args":{}},
	]
	for h in d.get("housing",[]):
		var id:=str(h.id)
		b.append({"action":"rat_pair","label":("暂停繁育" if h.get("pairing",false) else "开放繁育")+" · "+id,"args":{"enclosure":id,"enabled":not bool(h.get("pairing",false))}})
		b.append({"action":"rat_clean","label":"整理鼠舍 · "+id,"args":{"enclosure":id}})
		b.append({"action":"rat_adopt","label":"引入琥珀系 · "+id,"args":{"enclosure":id,"sex":"amber"}})
		b.append({"action":"rat_adopt","label":"引入象牙系 · "+id,"args":{"enclosure":id,"sex":"ivory"}})
	for r in d.get("rats",[]):
		b.append({"action":"rat_sell","label":"交付 %s（%s C）"%[r.uid,r.get("sale_quote",0)],"args":{"uid":r.uid},"disabled":not r.get("sale_ready",false)})
		for h in d.get("housing",[]):
			if str(h.id)!=str(r.get("home","")):
				b.append({"action":"rat_house","label":"转入 %s：%s"%[h.id,r.uid],"args":{"uid":r.uid,"enclosure":h.id}})
	return b

func _ops_lines(d:Dictionary) -> Array:
	var out:Array=["生产需要真库存；取消会返还原料。物资箱里的货要逐件取出，空间不足不会丢货。",
		"物资箱与解锁卡、声音档案分别记账。点击右侧可用操作，结果显示在底栏。"]
	for k in ["machine_labels","crate_labels","archive_labels","rail"]:
		var rows:Variant=d.get(k,[])
		if rows is Array:
			for row in rows: out.append(str(row))
	return out

func _lore_lines(d:Dictionary) -> Array:
	var ls:Array=["对话承诺、鉴定与实际收据会影响回访。检查、许可与补救在这里处理。"]
	for k in ["notice","summary","headline"]:
		if d.has(k) and d[k] is String: ls.append(d[k])
	for key in ["briefs","log"]:
		if d.get(key,[]) is Array:
			for x in d[key]: if x is String: ls.append(x)
	return ls

func _render_setup() -> void:
	var c:=core.career_options()
	var p:=_box(screen,84,52,792,454,PANEL,GOLD)
	_label(p,_ui("launch.details_header","开局规格"),20,10,560,32,22,GOLD)
	var back_start:=_btn(p,_ui("launch.back_start","返回开局"),634,10,133,34,func(): show_setup=false; _render())
	back_start.name="LaunchBackStart"
	var labels:Array=[_ui("launch.trait_budget","特质上限 {cap}，预算 {points}。",{"cap":int(c.get("trait_cap",0)),"points":int(c.get("trait_points",0))})]
	var rows:Array=[]
	for t in c.get("traits",[]):
		var trait_label:=_ui("trait."+str(t.id),str(t.label))
		rows.append({"label":("✓ " if t.id in selected_traits else "")+_ui("launch.trait_row","{name} · {points}",{"name":trait_label,"points":int(t.get("points",0))}),"fn":_toggle_trait.bind(str(t.id))})
		labels.append(trait_label+" · "+_ui("trait."+str(t.id)+".summary",str(t.get("description",t.get("summary","")))))
	var left:=_box(p,18,56,337,374,INK)
	var right:=_box(p,367,56,406,374,INK)
	var lc:=_menu_scroll(left,310)
	for l in labels: _label_row(lc,str(l))
	for row in rows:
		var button:=_btn(lc,row.label,0,0,300,30,row.fn)
		button.custom_minimum_size.y=30
	var rc:=_menu_scroll(right,382)
	if saved_preset!="custom": _label_row(rc,_ui("launch.choose_custom","选中「自定义」难度后可改右列；当前为预设档。"))
	for row in c.get("custom",[]):
		_label_row(rc,_ui("rule."+str(row.id),str(row.label)))
		var id:=str(row.id)
		if row.get("kind")=="bool":
			var ck:=CheckButton.new()
			ck.text=_ui("launch.enable","启用")
			if font: ck.add_theme_font_override("font",font)
			ck.button_pressed=bool(custom_options.get(id,row.get("default",true)))
			ck.disabled=saved_preset!="custom"
			ck.toggled.connect(_set_custom.bind(id))
			rc.add_child(ck)
		else:
			var sp:=SpinBox.new()
			sp.custom_minimum_size=Vector2(340,32)
			sp.min_value=int(row.get("min",0))
			sp.max_value=int(row.get("max",100))
			sp.step=int(row.get("step",1))
			sp.set_value_no_signal(int(custom_options.get(id,row.get("default",0))))
			sp.editable=saved_preset=="custom"
			sp.value_changed.connect(_set_custom_number.bind(id))
			rc.add_child(sp)

func _menu_scroll(p:Control,width:int) -> VBoxContainer:
	var scroll:=ScrollContainer.new()
	scroll.position=Vector2(7,6)
	scroll.size=p.size-Vector2(13,13)
	scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	p.add_child(scroll)
	var stack:=VBoxContainer.new()
	stack.custom_minimum_size.x=width
	stack.add_theme_constant_override("separation",6)
	scroll.add_child(stack)
	return stack

func _label_row(stack:Control,text:String) -> void:
	var l:=Label.new()
	l.text=text
	l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	if font: l.add_theme_font_override("font",font)
	l.add_theme_font_size_override("font_size",14)
	l.add_theme_color_override("font_color",TEXT)
	stack.add_child(l)

func _toggle_trait(id:String) -> void:
	if id in selected_traits: selected_traits.erase(id)
	else: selected_traits.append(id)
	_render()

func _set_custom(v:bool,id:String) -> void:
	custom_options[id]=v

func _set_custom_number(v:float,id:String) -> void:
	custom_options[id]=int(v)

# Read only the original public counter row; no paper choice is created here.
static func _bai_warranty_row(row:Dictionary,ticket:String,item:String)->bool:
	return row.get("ticket","")==ticket and row.get("npc","")=="bai_suo" and row.get("profile","")=="bench_callback" and row.get("service","")=="warranty" and row.get("source","")=="followup" and row.get("side","")=="service" and row.get("item","")==item

static func _bai_warranty_scope(v:Dictionary,guest:Dictionary)->Dictionary:
	var day:Variant=v.get("day")
	if v.get("phase","")!="open" or v.get("strict_day",false)!=true or not day is int or int(day)<1 or guest!=v.get("visit",{}):return {}
	var ticket:String=str(guest.get("ticket",""))
	var item:String=str(guest.get("want",""))
	if ticket.is_empty() or guest.get("npc","")!="bai_suo" or guest.get("side","")!="service" or item not in ["wire_spool","line_harness"] or not str(guest.get("id","")).begins_with("d%03d.v"%int(day)):return {}
	var exp:Dictionary=v.get("exp",{})
	var agenda:Dictionary=exp.get("visits",{})
	if exp.get("life",{}).get("phase","")!="open" or agenda.get("day",0)!=day:return {}
	var active:Dictionary=agenda.get("active",{})
	if not _bai_warranty_row(active,ticket,item):return {}
	var day_first:Variant=active.get("planned_day")
	var day_last:Variant=active.get("due")
	if not day_first is int or not day_last is int or int(day_first)>int(day) or int(day_last)<int(day):return {}
	var called:int=0
	for row:Dictionary in agenda.get("rows",[]):
		if row.get("ticket","")!=ticket:continue
		if row.get("state","")!="called" or not _bai_warranty_row(row,ticket,item):return {}
		called+=1
	return active if called==1 else {}

static func _bai_warranty_speech(active:Dictionary,original:String,en:bool)->String:
	var spoken:Variant=active.get("line_en" if en else "line_zh","")
	return str(spoken) if spoken is String and not str(spoken).strip_edges().is_empty() else original

static func _bai_warranty_button(active:Dictionary,row:Dictionary,en:bool)->Dictionary:
	if active.is_empty() or row.get("action","")!="visit_respond" or row.get("disabled",false)!=false:return row
	var args:Dictionary=row.get("args",{})
	if args.get("id","")!=active.get("ticket",""):return row
	var label:String
	match args.get("choice",""):
		"file":label="File only; no new booking." if en else "只留原单，不另约"
		"certify":label="Confirm warranty; ask the warehouse." if en else "确认质保，请仓里来"
		_:return row
	var localized:Dictionary=row.duplicate(true)
	localized["label"]=label
	return localized

func _render_service_window(v:Dictionary,visit:Dictionary) -> void:
	var p:=_box(screen,417,55,529,243,PANEL,GOLD)
	_label(p,"预约窗口 · "+str(visit.get("npc_name","访客")),14,8,494,32,19,GOLD)
	var active_copy:=_bai_warranty_scope(v,visit)
	var english:bool=_launch_english()
	_label(p,_bai_warranty_speech(active_copy,str(visit.get("line","")),english),14,43,496,50,15,TEXT,true)
	var rows:Array=[]
	for b in v.exp.get("visits",{}).get("active_buttons",v.exp.get("visits",{}).get("buttons",[])):
		if str(b.get("args",{}).get("id",""))==str(visit.get("ticket","")): rows.append(_bai_warranty_button(active_copy,b,english))
	if not rows.is_empty():
		var section:=_box(p,11,94,505,103,INK)
		_stack_panel(section,[],rows,477,0.0,"",_routine_is_witness(v))
	if _routine_is_witness(v):
		var ready:=_routine_projection_matches(v)
		var wording:=_routine_words("show") if ready else _routine_words("pre")
		var entry:=_btn(p,wording,153,201,214,30,_routine_open,not ready,ready)
		entry.name="RoutineOpen"
		entry.tooltip_text=_routine_words("show_help") if ready else _routine_words("pre_help")
	_btn(p,_ui("booth.dismiss","送客"),14,201,133,30,func(): _run("decline"))
	_btn(p,_ui("booth.close","结束营业"),375,201,134,30,func(): _run("close"))

func _appraisal_paper_copy(v:Dictionary)->String:
	var paper:Dictionary=v.get("appraisal_paper",{})
	if paper.get("state","")=="registered":
		var number:String=str(paper.get("receipt",{}).get("id",""))
		return ("Registered · "+number) if _launch_english() else ("代鉴已登记 · "+number)
	if paper.get("state","")=="ready":
		return "Eligible to register. A visit is not guaranteed." if _launch_english() else "已具备登记条件。不保证立刻来客。"
	return "Scanning alone doesn’t count." if _launch_english() else "图册＋手判；扫描本身不算。"

func _appraisal_paper_button(host:Control,v:Dictionary,x:int,y:int,w:int,h:int)->void:
	if v.get("appraisal_paper",{}).get("can_register",false):
		var start:=_btn(host,"Register appraisal · 0 C" if _launch_english() else "代鉴登记 · 0 C",x,y,w,h,func():_run("appraisal_register"))
		start.name="StartAppraisalRegistration"
		start.tooltip_text=_appraisal_paper_copy(v)
	else:
		var note:=_label(host,_appraisal_paper_copy(v),x,y,w,h,12,AQUA)
		note.name="AppraisalRegistrationStatus"


# Experimental presentation of one original vendor before the old trade room.
# No catalog or saved preference can opt a player in.
const NATIVE_MIST_LENS_CLOSE:bool=false
const MIST_CLOSE_PAPER:=Rect2(721,40,225,210)
var _mist_close_old_route:Dictionary={}

func _mist_close_scope(v:Dictionary)->Dictionary:
	var scope:Dictionary=PhysicalCounter._original_vendor_scope(v,"xie_run","salt_supplies",["mist_lens"])
	if scope.is_empty():return {}
	var day:Variant=v.get("day")
	var rent_in:Variant=v.get("rent_in")
	if not day is int or day<1 or not rent_in is int or rent_in<1:return {}
	var guest:Dictionary=v.visit
	var lot:Dictionary=guest.get("item",{})
	var uid:String=str(scope.uid)
	if uid.length()!=8 or not uid.begins_with("i") or not uid.substr(1).is_valid_int() or int(uid.substr(1))<1 or uid!="i%07d"%int(uid.substr(1)):return {}
	if lot.get("w",0)!=1 or lot.get("h",0)!=2 or lot.get("x",0)!=-1 or lot.get("y",0)!=-1 or lot.get("bay",-1)!=0 \
		or lot.get("rotated",true)!=false or lot.get("known",true)!=false or lot.get("scanned",true)!=false:return {}
	if guest.has("amber_offer") or guest.has("group_request") or guest.has("permit_docket") or guest.has("courier"):return {}
	for locked:String in ["amber_ticket","wf2_custody","pile","reserved","hidden_in_pile"]:
		if lot.has(locked):return {}
	for i:Dictionary in v.get("items",[]):
		if i.get("uid","")==uid:return {}
	var dry:Dictionary=v.get("dry",{})
	if dry.get("vessels",{}).has(uid) or dry.get("filters",{}).has(uid):return {}
	var lane:Dictionary=v.exp.visits
	if not lane.get("active_buttons",[]).is_empty():return {}
	var called:int=0
	var expires:Array[String]=[]
	for row:Dictionary in lane.get("rows",[]):
		var state:String=str(row.get("state",""))
		if state=="called":
			if row.get("ticket","")!=scope.ticket:return {}
			called+=1
		elif state in ["ready","invited"]:
			var due:Variant=row.get("due")
			if not due is int or due<day:return {}
			if due>day:continue
			# Only the existing optional rotation supplier projected in the known
			# original route is allowed to age out here. No required/civic papers.
			if row.get("profile","")!="cold_pedlar" or row.get("npc","")!="yan_he" or row.get("side","")!="offers" or row.get("source","")!="rotation" \
				or row.get("item","")!="sun_pear" or row.get("service","")!="" or row.get("vendor","")!="" or row.get("proof",true)!=false:return {}
			expires.append(str(row.get("ticket","")))
		else:return {}
	if called!=1 or expires.size()>1:return {}
	scope["day"]=day
	scope["expires"]=expires
	return scope

func _mist_close_route_id(stamp:Dictionary)->Dictionary:
	return {"visit":stamp.visit,"ticket":stamp.ticket,"day":stamp.day}

func _mist_close_mount(v:Dictionary)->bool:
	if not NATIVE_MIST_LENS_CLOSE or menu_visible or not detail_mode.is_empty() or is_instance_valid(physical) or not is_instance_valid(screen) \
		or not drag_uid.is_empty() or not group_select.is_empty() or not _seasonal_paper_grab.is_empty() or not _seasonal_paper_pick.is_empty() or not _front_bottle_stamp.is_empty() or _bunk_bottle_inline:return false
	var stamp:Dictionary=_mist_close_scope(v)
	if stamp.is_empty() or _mist_close_old_route==_mist_close_route_id(stamp):return false
	_mount_physical_counter(v,true)
	var desk:Control=physical
	if not is_instance_valid(desk):return false
	desk.mist_vendor_close_readonly=true
	var bounds:Rect2=MIST_CLOSE_PAPER
	var panel:Panel=_box(desk,bounds.position.x,bounds.position.y,bounds.size.x,bounds.size.y,Color("#1e2929"),Color("#9f805a"))
	panel.name="MistVendorClosingPaper"
	_label(panel,_front_word("原到柜来货","Original vendor visit"),11,8,203,25,15,GOLD)
	_label(panel,str(stamp.ticket),11,37,203,23,12,AQUA)
	_launch_copy(panel,_front_word("关柜不等于夜结。\n今日未办的预约可能错过。","Night is settled separately.\nUnserved bookings may expire."),11,67,203,52,12,TEXT)
	_mist_close_button(desk,panel,stamp,"MistVendorNativeClose",_ui("booth.close","结束营业"),126, true)
	_mist_close_button(desk,panel,stamp,"MistVendorOriginalBusiness",_front_word("转原交易界面","Original business screen"),169,false)
	desk.queue_redraw()
	return true

func _mist_close_button(desk:Control,panel:Panel,stamp:Dictionary,node_name:String,label:String,y:int,primary:bool)->void:
	var owner:Dictionary={}
	var b:Button=_btn(panel,label,11,y,203,30,_mist_close_edge.bind(owner,desk,panel,stamp,screen.get_instance_id(),node_name),false,primary)
	b.name=node_name
	b.action_mode=BaseButton.ACTION_MODE_BUTTON_RELEASE
	owner["button"]=b
	owner["armed"]=false
	b.button_down.connect(_mist_close_latch.bind(owner,true))
	b.focus_exited.connect(_mist_close_latch.bind(owner,false))
	b.mouse_exited.connect(_mist_close_latch.bind(owner,false))

func _mist_close_latch(owner:Dictionary,pressed:bool)->void:
	owner["armed"]=pressed

func _mist_close_edge(owner:Dictionary,desk:Control,panel:Panel,stamp:Dictionary,surface:int,node_name:String)->void:
	var button:=owner.get("button") as Button
	var armed:bool=owner.get("armed",false)==true
	owner["armed"]=false
	if not armed or not get_window().has_focus():return
	if not NATIVE_MIST_LENS_CLOSE or not is_instance_valid(screen) or screen.get_instance_id()!=surface or not is_instance_valid(desk) \
		or desk!=physical or desk.get_parent()!=screen or not desk.identity_readonly or not desk.mist_vendor_close_readonly \
		or not is_instance_valid(panel) or panel.name!="MistVendorClosingPaper" or panel.get_parent()!=desk or panel.get_rect()!=MIST_CLOSE_PAPER \
		or not is_instance_valid(button) or button.name!=node_name or button.get_parent()!=panel or button.disabled \
		or not button.is_visible_in_tree() or button.action_mode!=BaseButton.ACTION_MODE_BUTTON_RELEASE or menu_visible or not detail_mode.is_empty() \
		or not drag_uid.is_empty() or not group_select.is_empty() or not _seasonal_paper_grab.is_empty() or not _seasonal_paper_pick.is_empty() or not _front_bottle_stamp.is_empty() or _bunk_bottle_inline or not desk._bunk_room_clear():return
	var live:Dictionary=core.view()
	if _mist_close_scope(live)!=stamp or _front_visit_kind(live)!="legacy_trade":return
	match node_name:
		"MistVendorNativeClose":
			if button.get_rect()!=Rect2(11,126,203,30):return
			button.disabled=true
			_run("close")
		"MistVendorOriginalBusiness":
			if button.get_rect()!=Rect2(11,169,203,30):return
			button.disabled=true
			_mist_close_old_route=_mist_close_route_id(stamp)
			_render()

func _render_afterhours(v:Dictionary) -> void:
	var life:Dictionary=v.exp.get("life",{})
	if life.is_empty():
		_render_ledger(v)
		return
	var phase:=str(life.get("phase",""))
	if phase in ["closed_prep","ready_dawn","prep"]:
		var night:Control=preload("res://src/night_quay.gd").new()
		screen.add_child(night)
		night.setup(self,v,_night_slip_state)
		if phase=="prep":_appraisal_paper_button(night,v,44,450,239,38)
		if phase=="closed_prep" and v.has("dry"):
			var inlet_entry:=_btn(night,"水务整备",61,265,119,39,func():detail_mode="night_inlet";_render())
			inlet_entry.name="OpenInletNight"
		return
	var p:=_box(screen,14,52,932,454,PANEL,GOLD)
	var header:=_ui("morning.heading","晨报与开门") if phase=="prep" else (_ui("morning.ready","过夜已确认") if phase=="ready_dawn" else _ui("morning.closed","关窗后的梯潮港"))
	_label(p,header,17,12,718,39,23,GOLD)
	_btn(p,_ui("morning.ledger","账页"),799,10,112,34,func(): detail_mode="ledger"; _render())
	if _staple_access(v): _staple_link(p,635,10,151,34,"night_hub")
	if _bottle_available(v): _bottle_link(p,471,10,151,34,"night_hub")
	if _registry_available(v) and phase in ["prep","closed_prep"]: _registry_link(p,307,10,151,34,"night_hub")
	var l:=_box(p,18,62,445,357,INK)
	var r:=_box(p,476,62,436,357,INK)
	var lines:Array=[]
	var buttons:Array=[]
	if phase=="prep":
		var report:Dictionary=life.get("report",{})
		lines.append(_ui("morning.day","下一班：第 {day} 天 · 先整理和布置三格陈列，再对外营业。",{"day":v.day}))
		if not report.is_empty():
			lines.append("上一班关账余额 %s C · 服务费 %s C · 实缴租金 %s C"%[report.get("cash_after",0),report.get("fees",0),report.get("rent",0)])
			for e in report.get("events",[]):
				if e is Dictionary: lines.append(str(e.get("message",e.get("type","结算"))))
		buttons.append({"action":"life_open","label":_ui("morning.open","打开店门"),"args":{}})
		_appraisal_paper_button(p,v,422,424,203,25)
	elif phase=="ready_dawn":
		lines.append("已锁定夜结订单。确认晨报会结算当夜工单、饲养、租务与顾客预约。")
		lines.append("本次服务费 %d C。"%int(life.get("service_total",0)))
		buttons.append({"action":"life_dawn","label":_ui("morning.dawn","进入晨报"),"args":{}})
	else:
		lines.append("打烊不等于过夜。你仍可整理货物、安排服务、去夜间地点，再确认结束本班。")
		lines.append("余时 %s · 疲劳 %s · 本班服务总额 %s C"%[life.get("minutes",0),life.get("strain",0),life.get("service_total",0)])
		for svc in life.get("services",[]):
			var enabled:bool=svc.get("enabled",false)
			buttons.append({"action":"life_service","label":("取消 " if enabled else "选约 ")+str(svc.get("name",""))+" · "+str(svc.get("fee",0))+" C",
				"args":{"service":svc.id,"enabled":not enabled}})
		buttons.append({"action":"life_sleep","label":_ui("morning.sleep","确认过夜"),"args":{}})
	var has_note:=_care_available(v) and phase in ["prep","closed_prep","ready_dawn"]
	_stack_panel(l,lines,[],415,49.0 if has_note else 0.0)
	if has_note:_care_link(l,12,312,421,36,"night_hub")
	_stack_panel(r,[],buttons,400)
	if phase=="prep":
		_btn(p,_ui("morning.stock","整理与陈列"),18,424,195,25,func(): detail_mode="stock"; _render(),false,true)
		_btn(p,"备料",222,424,195,25,func(): detail_mode="exp"; _render())
	if phase=="closed_prep" or phase=="away":
		_btn(p,"夜间外出",18,424,195,25,func(): detail_mode="walk"; _render(),not walk_script,true)
		_btn(p,"安排生产",222,424,195,25,func(): detail_mode="exp"; _render(),phase=="away")
		_btn(p,"整理仓格",426,424,195,25,func(): detail_mode="stock"; _render(),phase=="away")
	if phase in ["prep","closed_prep"] and _equipment_has_orders(v) and _equipment_allowed(v):
		_equipment_order_button(p,634,424,277,25,"night_hub")

func _render_outing(v:Dictionary) -> void:
	if not walk_script: detail_mode="night_hub"; _render_afterhours(v); return
	var p:=_box(screen,16,51,928,456,INK,GOLD)
	var n:Control=walk_script.new()
	n.position=Vector2(8,8)
	n.size=Vector2(912,440)
	p.add_child(n)
	walk_control=n
	n.present(v.exp.get("life",{}))
	n.set_audio_enabled(volume_on)
	n.play_focus()
	n.command_requested.connect(func(action:String,args:Dictionary): _run(action,args))
	n.close_requested.connect(func(): detail_mode="night_hub"; _render())

func _move_to_other_bay() -> void:
	var v:=core.view()
	if int(v.grid.bays)<2: return
	var ids:Array=group_select.duplicate() if not group_select.is_empty() else [selection]
	_run("move_group",{"uids":ids,"bay":posmod(bay_page+1,int(v.grid.bays))})

func _clear_archive_status() -> void:
	if toast.begins_with("正在播放原创新录音："):
		toast="档案录音已停止。"
		if is_instance_valid(status): status.text=toast

func _stop_archive() -> void:
	if is_instance_valid(archive_voice):
		archive_voice.stop()
		archive_voice.stream=null
	_clear_archive_status()

func _play_archive(id:String) -> void:
	var album:Array=core.view().exp.get("ops",{}).get("album",[])
	var found:=album.any(func(record:Dictionary)->bool: return record.item==id and record.kind=="tape")
	if not found or not volume_on: return
	var entry:=ArchiveAudio.stream(id)
	if not entry: return
	if not is_instance_valid(archive_voice):
		archive_voice=AudioStreamPlayer.new()
		archive_voice.volume_db=-8.0
		add_child(archive_voice)
		archive_voice.finished.connect(_clear_archive_status)
	_stop_archive()
	archive_voice.stream=entry
	archive_voice.play()
	toast="正在播放原创新录音："+str(ArchiveAudio.CATALOG[id].name)
	if is_instance_valid(status): status.text=toast

func _render_archive(v:Dictionary) -> void:
	var p:=_box(screen,110,54,740,448,PANEL,GOLD)
	_label(p,"档案抽屉",20,16,576,45,24,GOLD)
	_label(p,"被登记的真实物件保留编号；票卡不会被误认成录音。",22,68,680,30,15,MUTED)
	_btn(p,"返回工具箱",594,19,121,35,func(): _stop_archive(); detail_mode="exp"; _render())
	var panel:=_box(p,22,112,696,292,INK)
	var rows:Array=[]
	var lines:Array=[]
	for r in v.exp.get("ops",{}).get("album",[]):
		lines.append("%s · %s · 第 %d 天归档"%[r.name,r.uid,r.day])
	if lines.is_empty(): lines.append("档案还是空的。先鉴定藏品，去工坊目录登记。")
	_stack_panel(panel,lines,rows,650)
	var y:=215
	for r in v.exp.get("ops",{}).get("album",[]):
		if r.kind!="tape" or not ArchiveAudio.CATALOG.has(r.item): continue
		_btn(p,"播放 "+str(ArchiveAudio.CATALOG[r.item].name),43,y,330,36,_play_archive.bind(str(r.item)),not volume_on,true)
		y+=43
	_btn(p,"停止",576,415,142,29,_stop_archive)

# Wholesale presentation has no stock or settlement simulation. One live Core visit owns both directions.
func _wholesale_open_state(v:Dictionary) -> bool:
	var visit:Dictionary=v.get("visit",{})
	var broker:Dictionary=v.get("exp",{}).get("wholesale",{})
	return v.get("phase","")=="open" and visit.get("side","")=="wholesale" and bool(broker.get("active",false)) and str(visit.get("id",""))==str(broker.get("visit_id",""))

func _wholesale_waiting(v:Dictionary) -> bool:
	return v.get("phase","")=="open" and (v.get("visit",{}) as Dictionary).is_empty() and bool(v.get("exp",{}).get("wholesale",{}).get("ready",false))

func _wholesale_enter() -> void:
	var v:=core.view()
	if not _wholesale_waiting(v): return
	var result:=core.apply("wholesale_enter",{"rev":v.rev})
	if bool(result.get("ok",false)) and _wholesale_open_state(core.view()):
		toast="计白到窗；拟单不扣款，核价后才可结算。"
		_sound("door")
		_auto()
		detail_mode=""
		wholesale_lobby_focus=true
		_render()
		return
	toast=WholesaleBoard.FAILURE.get(str(result.get("code","")),"此刻不能接待批发商。")
	_render()

func _wholesale_open() -> void:
	if not _wholesale_open_state(core.view()): return
	detail_mode="wholesale"
	wholesale_open_focus=true
	_render()

func _wholesale_close() -> void:
	detail_mode=""
	wholesale_lobby_focus=true
	_render()

func _render_wholesale_guest(v:Dictionary) -> void:
	var info:=_box(screen,417,54,306,243,PANEL)
	var d:Dictionary=v.exp.get("wholesale",{})
	var live:=_wholesale_open_state(v)
	_label(info,"卸货单  /  WHARF EXCHANGE",12,6,281,28,15,AQUA)
	var who:=str(d.get("name","计白"))
	_label(info,who,13,40,263,33,23,GOLD)
	var sheet_help:="查看供货不同页，把本店出手的物件列在同一张单上。只有最后确认才会入账。" if live else "柜台已清空，碰上计白的到访日。接待前可以检查你的仓格。"
	_label(info,_wholesale_wrap(sheet_help,270.0,15),13,77,279,79,15,TEXT)
	var next_day:=int(d.get("next_day",0))
	if next_day>int(v.day):
		_label(info,"之后的预计到访：第 %d 天"%next_day,13,163,279,27,13,MUTED)
	_label(info,"本单口径：双方各有付款上限。",13,202,279,26,13,AQUA)
	var deal:=_box(screen,731,54,215,243,PANEL)
	_label(deal,"批发来访  /  WHOLESALE",11,6,193,28,14,GOLD)
	_label(deal,"已到柜台" if live else "等候接待",11,41,193,26,15,AQUA)
	if live:
		var open_now:=_btn(deal,"打开批发窗口",12,77,191,37,_wholesale_open,false,true)
		open_now.name="WholesaleOpen"
		if wholesale_lobby_focus: open_now.grab_focus.call_deferred()
		var dismiss:=_btn(deal,"送走批发商",12,126,191,35,func(): _run("decline"))
		dismiss.name="WholesaleExitVisitor"
	elif _wholesale_waiting(v):
		var enter:=_btn(deal,"接待计白",12,77,191,37,_wholesale_enter,false,true)
		enter.name="WholesaleEnter"
	var close_shop:=_btn(deal,_ui("booth.close","结束营业"),12,194,191,35,func(): _run("close"))
	close_shop.name="WholesaleCloseShop"
	wholesale_lobby_focus=false

func _render_wholesale(v:Dictionary) -> void:
	if not is_instance_valid(wholesale_board):
		wholesale_board=WholesaleBoard.new()
		wholesale_board.close_requested.connect(_wholesale_close)
		wholesale_board.settlement_requested.connect(_wholesale_settle)
	if wholesale_board.get_parent(): wholesale_board.reparent(screen,false)
	else: screen.add_child(wholesale_board)
	wholesale_board.position=Vector2(14,52)
	wholesale_board.show()
	wholesale_board.present(v.exp.wholesale,int(v.rev),int(v.cash),font,_draw_item,_wholesale_preview,wholesale_open_focus)
	wholesale_open_focus=false

func _wholesale_preview(payload:Dictionary) -> Dictionary:
	var v:=core.view()
	if not _wholesale_open_state(v): return {"ok":false,"code":"WHOLESALE_WINDOW"}
	if str(payload.visit)!=str(v.visit.id) or int(payload.rev)!=int(v.rev): return {"ok":false,"code":"STALE_QUOTE"}
	return core.apply("wholesale_preview",payload)

func _wholesale_settle(payload:Dictionary) -> void:
	var before:=core.view()
	if not _wholesale_open_state(before):
		toast=WholesaleBoard.FAILURE.WHOLESALE_WINDOW
		_wholesale_close()
		return
	if str(payload.visit)!=str(before.visit.id) or int(payload.rev)!=int(before.rev):
		wholesale_board.present(before.exp.wholesale,int(before.rev),int(before.cash),font,_draw_item,_wholesale_preview)
		wholesale_board.reject("STALE_QUOTE")
		return
	var result:=core.apply("wholesale_settle",payload)
	if not bool(result.get("ok",false)):
		wholesale_board.reject(str(result.get("code","NO_QUOTE")))
		_sound("warn")
		return
	var after:=core.view()
	var delta:=int(after.cash)-int(before.cash)
	toast="批发收据已入账 · %s %d C。"%["你收款" if delta>0 else ("你付款" if delta<0 else "无需补款"),absi(delta)]
	var e:Dictionary=after.receipts[-1] if not after.receipts.is_empty() else {}
	if str(e.get("direction",""))=="wholesale":
		var detail:Dictionary=e.get("wholesale",{})
		toast+=" 进货 %d / 出售 %d C。" % [int(detail.get("purchases",0)),int(detail.get("sales",0))]
	_sound("trade")
	selection=""
	group_select.clear()
	wholesale_board.forget_visit()
	detail_mode=""
	_auto()
	_render()

func _wholesale_wrap(words:String,limit:float,font_px:int) -> String:
	# CJK has few spaces, and labels must not draw into adjacent counter controls.
	var face:=font if font else ThemeDB.fallback_font
	var lines:Array[String]=[]
	var row:=""
	for ch in words:
		if ch=="\r": continue
		if ch=="\n":
			lines.append(row)
			row=""
			continue
		if not row.is_empty() and face.get_string_size(row+ch,HORIZONTAL_ALIGNMENT_LEFT,-1,font_px).x>limit:
			if ch in "，。；：！？）》】" and row.length()>1:
				lines.append(row.left(row.length()-1))
				row=row.right(1)
			else:
				lines.append(row)
				row=""
		row+=ch
	if not row.is_empty(): lines.append(row)
	return "\n".join(lines)

# Equipment booking/locker is independent of Ji Bai's instant sale. Financial state lives only in Core.
func _equipment_view(v:Dictionary) -> Dictionary:
	return v.get("exp",{}).get("equipment",{})

func _equipment_has_orders(v:Dictionary) -> bool:
	return not (_equipment_view(v).get("orders",[]) as Array).is_empty()

func _equipment_active(v:Dictionary) -> bool:
	var seen:Dictionary=v.get("visit",{})
	var model:=_equipment_view(v)
	return v.get("phase","")=="open" and seen.get("side","")=="equipment" and bool(model.get("active",false)) and not str(seen.get("id","")).is_empty() and str(seen.get("id",""))==str(model.get("visit_id",""))

func _equipment_allowed(v:Dictionary) -> bool:
	return v.get("phase","")!="lost" and (_equipment_active(v) or bool(_equipment_view(v).get("pickup_allowed",false)))

func _equipment_waiting(v:Dictionary) -> bool:
	return v.get("phase","")=="open" and (v.get("visit",{}) as Dictionary).is_empty() and bool(_equipment_view(v).get("ready",false))

func _equipment_forget() -> void:
	if is_instance_valid(equipment_board): equipment_board.drop_session()
	equipment_origin=""
	equipment_open_focus=false
	equipment_lobby_focus=false
	equipment_pane="orders"
	equipment_ui_rev=-1
	equipment_feedback=""
	equipment_target=""
	equipment_warn=false

func _equipment_enter() -> void:
	var v:=core.view()
	if not _equipment_waiting(v): return
	var result:=core.apply("equip_enter",{"rev":v.rev})
	if bool(result.get("ok",false)) and _equipment_active(core.view()):
		toast="宋策已到窗口。可以核对器材总价、订金与领件期限。"
		_sound("door")
		_auto()
		detail_mode=""
		equipment_lobby_focus=true
		_render()
		return
	toast=EquipmentBoard.ERRORS.get(str(result.get("code","")),"此刻不能接待器材商。")
	_render()

func _equipment_open(pane:String,origin:String) -> void:
	var v:=core.view()
	if not _equipment_allowed(v) or (pane=="models" and not _equipment_active(v)): return
	equipment_origin=origin
	equipment_pane=pane
	equipment_open_focus=true
	equipment_feedback=""
	equipment_target=""
	equipment_warn=false
	detail_mode="equipment"
	_render()

func _equipment_close() -> void:
	detail_mode=equipment_origin
	equipment_lobby_focus=equipment_origin.is_empty()
	_render()

func _equipment_order_button(where:Control,x:float,y:float,w:float,h:float,origin:String) -> void:
	var b:=_btn(where,"器材预约及领件",x,y,w,h,_equipment_open.bind("orders",origin),false,true)
	b.name="EquipmentOrders"

func _render_equipment_guest(v:Dictionary) -> void:
	var model:=_equipment_view(v)
	var live:=_equipment_active(v)
	var info:=_box(screen,417,54,306,243,PANEL)
	_label(info,"器材档案  /  SERVICE TERMS",12,6,281,28,15,AQUA)
	_label(info,str(model.get("name","宋策")),13,40,263,33,23,GOLD)
	var intro:="先看备件规格、总价和到柜日。预约只收订金，剩下的在领实物时另付。" if live else "普通来访已结束。今天的器材商正在等候接待，拍板前可以先看费用和日期。"
	_label(info,_wholesale_wrap(intro,270.0,15),13,77,279,79,15,TEXT)
	var next_day:=int(model.get("next_day",0))
	if next_day>int(v.day): _label(info,"之后的预计到访：第 %d 天"%next_day,13,157,277,23,13,MUTED)
	if _equipment_has_orders(v) and _equipment_allowed(v):
		_equipment_order_button(info,13,190,279,31,"")
	else:
		_label(info,"不签预约，不会扣款。",13,202,279,26,13,AQUA)
	var deal:=_box(screen,731,54,215,243,PANEL)
	_label(deal,"器材来访  /  SUPPLIER",11,6,193,28,14,GOLD)
	_label(deal,"已到柜台" if live else "等候接待",11,41,193,27,15,AQUA)
	if live:
		var open_now:=_btn(deal,"打开器材预约",12,77,191,37,_equipment_open.bind("models",""),false,true)
		open_now.name="EquipmentOpen"
		if equipment_lobby_focus: open_now.grab_focus.call_deferred()
		var dismiss:=_btn(deal,"送走器材商",12,126,191,35,func(): _run("decline"))
		dismiss.name="EquipmentDepart"
	elif _equipment_waiting(v):
		var enter:=_btn(deal,"接待器材商",12,77,191,37,_equipment_enter,false,true)
		enter.name="EquipmentEnter"
	var close_shop:=_btn(deal,_ui("booth.close","结束营业"),12,194,191,35,func(): _run("close"))
	close_shop.name="EquipmentCloseShop"
	equipment_lobby_focus=false

func _render_equipment(v:Dictionary) -> void:
	if not is_instance_valid(equipment_board):
		equipment_board=EquipmentBoard.new()
		equipment_board.close_requested.connect(_equipment_close)
		equipment_board.pane_changed.connect(func(mode:String): equipment_pane=mode)
		equipment_board.command_requested.connect(_equipment_command)
	if equipment_board.get_parent(): equipment_board.reparent(screen,false)
	else: screen.add_child(equipment_board)
	equipment_board.position=Vector2(14,52)
	equipment_board.show()
	equipment_ui_rev=int(v.rev)
	equipment_board.present(_equipment_view(v),equipment_pane,int(v.day),int(v.cash),font,_draw_item,equipment_open_focus,
		equipment_feedback,equipment_warn,equipment_target)
	equipment_open_focus=false
	equipment_feedback=""
	equipment_target=""

func _equipment_command(verb:String,args:Dictionary) -> void:
	var before:=core.view()
	if not _equipment_allowed(before): return
	if verb not in ["equip_reserve","equip_pickup","equip_cancel","equip_reschedule"]: return
	equipment_board.set_last_command(verb)
	if equipment_ui_rev!=int(before.rev):
		equipment_feedback=EquipmentBoard.ERRORS.STALE
		equipment_warn=true
		_render()
		return
	var payload:Dictionary={"rev":equipment_ui_rev}
	if verb=="equip_reserve":
		if not _equipment_active(before): return
		payload.visit=before.visit.id
		payload.offer=str(args.get("offer",""))
	else:
		payload.id=str(args.get("id",""))
		equipment_target=payload.id
	var result:=core.apply(verb,payload)
	if not bool(result.get("ok",false)):
		equipment_feedback=EquipmentBoard.ERRORS.get(str(result.get("code","")),"本次未办理（%s），没有扣款。"%str(result.get("code","")))
		equipment_warn=true
		toast=equipment_feedback
		_sound("warn")
		_render()
		return
	var after:=core.view()
	var delta:=int(after.cash)-int(before.cash)
	var cash_note:="%s %d C"%["实际到账" if delta>0 else ("实际扣款" if delta<0 else "未变动"),absi(delta)]
	var rows:Array=result.get("events",[])
	var event:Dictionary=rows[0] if not rows.is_empty() and rows[0] is Dictionary else {}
	var receipt:Dictionary=event.get("receipt",{})
	if not str(receipt.get("order_id","")).is_empty(): equipment_target=str(receipt.order_id)
	if verb=="equip_reserve": equipment_pane="orders"
	var what:="预约已入账" if verb=="equip_reserve" else ("器材已实际交付" if verb=="equip_pickup" else ("预约已取消" if verb=="equip_cancel" else "已改期"))
	equipment_feedback=what+"，"+cash_note+"。"
	if not str(receipt.get("id","")).is_empty(): equipment_feedback+=" 回执 "+str(receipt.id)+"。"
	equipment_warn=false
	toast=equipment_feedback
	_sound("trade" if verb in ["equip_reserve","equip_pickup"] else "click")
	_auto()
	_render()

# Third supply channel. All stock, exact receipt ties, paid amounts and restock state are Core-owned.
func _staple_view(v:Dictionary) -> Dictionary:
	return v.get("exp",{}).get("staple",{})

func _staple_waiting(v:Dictionary) -> bool:
	return v.get("phase","")=="open" and (v.get("visit",{}) as Dictionary).is_empty() and bool(_staple_view(v).get("ready",false))

func _staple_access(v:Dictionary) -> bool:
	var d:=_staple_view(v)
	return v.get("phase","")!="lost" and bool(d.get("registered",false)) and bool(d.get("can_access",false))

func _staple_active(v:Dictionary) -> bool:
	var seen:Dictionary=v.get("visit",{})
	var d:=_staple_view(v)
	return v.get("phase","")=="open" and seen.get("side","")=="staple" and bool(d.get("active",false)) and not str(seen.get("id","")).is_empty() and str(seen.get("id",""))==str(d.get("visit_id",""))

func _staple_forget() -> void:
	if is_instance_valid(staple_board): staple_board.forget()
	staple_origin=""
	staple_opening=false
	staple_lobby_focus=false
	staple_seen_rev=-1
	staple_feedback=""
	staple_bad=false

func _staple_enter() -> void:
	var v:=core.view()
	if not _staple_waiting(v): return
	var result:=core.apply("staple_enter",{"rev":v.rev})
	if bool(result.get("ok",false)) and _staple_active(core.view()):
		toast="贺栓已到柜，免费登记不会扣款。"
		_sound("door")
		_auto()
		detail_mode=""
		staple_lobby_focus=true
		_render()
		return
	toast=StapleBoard.ERRORS.get(str(result.get("code","")),"这次常供来访不可开启。")
	_render()

func _staple_open(origin:String) -> void:
	var v:=core.view()
	if not (_staple_access(v) or _staple_active(v)): return
	staple_origin=origin
	staple_opening=true
	staple_feedback=""
	staple_bad=false
	detail_mode="staple"
	_render()

func _staple_close() -> void:
	detail_mode=staple_origin
	staple_lobby_focus=staple_origin.is_empty()
	_render()

func _staple_link(where:Control,x:float,y:float,w:float,h:float,origin:String) -> void:
	var b:=_btn(where,"联社常供台",x,y,w,h,_staple_open.bind(origin),false,true)
	b.name="StapleAccess"
	if staple_lobby_focus and origin.is_empty():
		b.grab_focus.call_deferred()
		staple_lobby_focus=false

func _render_staple_guest(v:Dictionary) -> void:
	var model:=_staple_view(v)
	var live:=_staple_active(v)
	var info:=_box(screen,417,54,306,243,PANEL)
	_label(info,"联社常供  /  CO-OP SERVICES",12,6,281,28,15,AQUA)
	_label(info,str(model.get("name","贺栓")),13,40,263,33,23,GOLD)
	var intro:="退休库管贺栓正值柜。免费登记后可到联社常供台，买真实现货，或在缺货时留一份配额。" if live else "普通来访已结束。今天还可以接待值柜的贺栓，或照常结束营业。"
	_label(info,_wholesale_wrap(intro,270.0,15),13,77,279,79,15,TEXT)
	var next_day:=int(model.get("next_restock",0))
	if next_day>int(v.day): _label(info,"下次公共补货：第 %d 天"%next_day,13,157,277,23,13,MUTED)
	if _staple_access(v): _staple_link(info,13,192,279,31,"")
	else: _label(info,"登记不等于购物。",13,202,279,26,13,AQUA)
	var deal:=_box(screen,731,54,215,243,PANEL)
	_label(deal,"常供来访  /  CO-OP",11,6,193,28,14,GOLD)
	_label(deal,"已到柜台" if live else "等候接待",11,41,193,27,15,AQUA)
	if live:
		var open_now:=_btn(deal,"打开常供台登记",12,77,191,37,_staple_open.bind(""),false,true)
		open_now.name="StapleOpen"
		if staple_lobby_focus: open_now.grab_focus.call_deferred()
		var dismiss:=_btn(deal,"送走贺栓",12,126,191,35,func(): _run("decline"))
		dismiss.name="StapleDismiss"
	elif _staple_waiting(v):
		var enter:=_btn(deal,"接待贺栓",12,77,191,37,_staple_enter,false,true)
		enter.name="StapleEnter"
	var close_shop:=_btn(deal,_ui("booth.close","结束营业"),12,194,191,35,func(): _run("close"))
	close_shop.name="StapleCloseShop"
	staple_lobby_focus=false

func _render_staple(v:Dictionary) -> void:
	if not is_instance_valid(staple_board):
		staple_board=StapleBoard.new()
		staple_board.close_requested.connect(_staple_close)
		staple_board.command_requested.connect(_staple_command)
	if staple_board.get_parent(): staple_board.reparent(screen,false)
	else: screen.add_child(staple_board)
	staple_board.position=Vector2(14,52)
	staple_board.show()
	staple_seen_rev=int(v.rev)
	staple_board.present(_staple_view(v),int(v.day),int(v.cash),font,_draw_item,staple_opening,staple_feedback,staple_bad)
	if not registry_return_focus.is_empty():
		staple_board.show_original_return(str(registry_return_focus.uid),str(registry_return_focus.invoice))
		registry_return_focus.clear()
	staple_opening=false
	staple_feedback=""

func _staple_command(verb:String,extra:Dictionary) -> void:
	var before:=core.view()
	if not (_staple_access(before) or _staple_active(before)): return
	if verb not in ["staple_register","staple_buy","staple_request","staple_claim","staple_cancel","staple_return"]: return
	if staple_seen_rev!=int(before.rev):
		staple_feedback=StapleBoard.ERRORS.STALE
		staple_bad=true
		_render()
		return
	var payload:Dictionary={"rev":staple_seen_rev}
	match verb:
		"staple_register":
			if not _staple_active(before): return
			payload.visit=before.visit.id
		"staple_buy":
			payload.uid=str(extra.get("uid",""))
			payload.quote_id=str(extra.get("quote_id",""))
		"staple_request": payload.shelf=str(extra.get("shelf",""))
		"staple_claim":
			payload.id=str(extra.get("id",""))
			payload.uid=str(extra.get("uid",""))
			payload.quote_id=str(extra.get("quote_id",""))
		"staple_cancel": payload.id=str(extra.get("id",""))
		"staple_return":
			payload.uid=str(extra.get("uid",""))
			payload.invoice_id=str(extra.get("invoice_id",""))
			payload.quote_id=str(extra.get("quote_id",""))
	var result:=core.apply(verb,payload)
	if not bool(result.get("ok",false)):
		staple_feedback=StapleBoard.ERRORS.get(str(result.get("code","")),"本次未办理（%s），货物与资金没有变动。"%str(result.get("code","")))
		staple_bad=true
		toast=staple_feedback
		_sound("warn")
		_render()
		return
	var after:=core.view()
	var delta:=int(after.cash)-int(before.cash)
	var settled:="实付 %d C"%absi(delta) if delta<0 else ("已到账 %d C"%delta if delta>0 else "未收款")
	var ways:Dictionary={"staple_register":"已登记并打开常供台","staple_buy":"现货已实际入仓","staple_request":"免费配额已登记","staple_claim":"配额实物已交付","staple_cancel":"配额已取消","staple_return":"本站原件已退回"}
	var events:Array=result.get("events",[])
	var event:Dictionary=events[0] if not events.is_empty() and events[0] is Dictionary else {}
	var receipt:Dictionary=event.get("receipt",{})
	staple_feedback=str(ways.get(verb,"已办理"))+"，"+settled+"。"
	if not str(receipt.get("id","")).is_empty(): staple_feedback+=" 回执 "+str(receipt.id)+"。"
	staple_bad=false
	toast=staple_feedback
	_sound("trade" if verb in ["staple_buy","staple_claim","staple_return"] else "click")
	_auto()
	_render()

# Optional Second Bottle case. Only special ticket metadata unlocks these controls;
# the original Lowline service still uses the unchanged ordinary window above.
func _bottle_view(v:Dictionary)->Dictionary:
	return v.get("exp",{}).get("second_bottle",{})

func _bottle_kind(v:Dictionary)->String:
	var vis:Dictionary=v.get("visit",{})
	var kind:=str(vis.get("second_bottle",""))
	var d:=_bottle_view(v)
	if kind=="review" and not str(vis.get("ticket","")).is_empty() and vis.ticket==d.get("review_ticket"): return kind
	if kind=="buyer" and not str(vis.get("ticket","")).is_empty() and vis.ticket==d.get("transfer_ticket"): return kind
	return ""

func _bottle_waiting(v:Dictionary)->bool:
	return v.get("phase","")=="open" and (v.get("visit",{}) as Dictionary).is_empty() and bool(_bottle_view(v).get("entry_ready",false))

func _bottle_available(v:Dictionary)->bool:
	var d:=_bottle_view(v)
	if v.is_empty() or v.get("phase","")=="lost": return false
	var stage:=str(v.get("exp",{}).get("life",{}).get("phase",""))
	if stage in ["away","ready_dawn","ended"]: return false
	return bool(d.get("eligible",false)) or bool(d.get("active",false)) or not str(d.get("review_ticket","")).is_empty() or _bottle_kind(v)!=""

func _bottle_forget()->void:
	if is_instance_valid(bottle_board): bottle_board.forget()
	bottle_origin=""
	bottle_opening=false
	bottle_seen_rev=-1
	bottle_feedback=""
	bottle_denied=false
	bottle_counter_focus=false

func _bottle_link(p:Control,x:float,y:float,w:float,h:float,origin:String)->void:
	var o:=_btn(p,"水位线复核簿",x,y,w,h,_bottle_open.bind(origin),false,true)
	o.name="BottleOpen"

func _bottle_open(origin:String)->void:
	if not _bottle_available(core.view()): return
	bottle_origin=origin
	bottle_opening=true
	bottle_feedback=""
	bottle_denied=false
	detail_mode="second_bottle"
	_render()

func _bottle_close()->void:
	detail_mode=bottle_origin
	bottle_counter_focus=bottle_origin.is_empty()
	_render()

func _bottle_enter()->void:
	var before:=core.view()
	if not _bottle_waiting(before): return
	var result:=core.apply("second_bottle_enter",{"rev":before.rev})
	if bool(result.get("ok",false)) and _bottle_kind(core.view())!="":
		var e:Dictionary=result.events[0] if not result.get("events",[]).is_empty() else {}
		toast=str(e.get("message","实际来访已到柜，尚未成交。"))
		_sound("door")
		_auto()
		detail_mode=""
		bottle_counter_focus=true
		_render()
		return
	toast=SecondBottleBoard.ERROR_TEXT.get(str(result.get("code","")),"今日这一场复核不能办理。")
	_render()

func _render_bottle_guest(v:Dictionary)->void:
	var d:=_bottle_view(v)
	var k:=_bottle_kind(v)
	var info:=_box(screen,417,54,306,243,PANEL)
	_label(info,"水位线 · 第二瓶",13,6,278,30,19,GOLD)
	var summary:="日常来访已结束，可以选择开启这一场额外核对。"
	if k=="review": summary="安梓已到。先当面阅件；核对不联系买家，不会自动动账。"
	if k=="buyer": summary="邱麻已到。只认本单对应的第一瓶，第二瓶不参与交割。"
	_label(info,_wholesale_wrap(summary,270.0,15),13,43,278,75,15,TEXT)
	var real_due:=int(d.get("transfer_due",0)) if k=="buyer" or bool(d.get("buyer_ready",false)) else int(d.get("review_due",0))
	if real_due>0: _label(info,"已安排日期：第 %d 天"%real_due,13,141,280,25,13,MUTED)
	_label(info,"不开启本窗，不提交任何物件。",13,202,279,24,13,AQUA)
	var deal:=_box(screen,731,54,215,243,PANEL)
	_label(deal,"实际来访 · 水务",11,6,193,28,14,GOLD)
	_label(deal,"已到柜台" if not k.is_empty() else "可选择接待",11,41,193,27,15,AQUA)
	if not k.is_empty():
		var open_now:=_btn(deal,"打开水位线复核",12,77,191,36,_bottle_open.bind(""),false,true)
		open_now.name="BottleOpen"
		if bottle_counter_focus: open_now.grab_focus.call_deferred()
		var dismiss:=_btn(deal,"本次不办理，送客",12,128,191,32,func(): _run("decline"))
		dismiss.name="BottleDecline"
	elif _bottle_waiting(v):
		var enter:=_btn(deal,"接待邱麻" if bool(d.get("buyer_ready",false)) else "接待安梓",12,77,191,36,_bottle_enter,false,true)
		enter.name="BottleEnter"
	var day_end:=_btn(deal,_ui("booth.close","结束营业"),12,193,191,36,func(): _run("close"))
	day_end.name="BottleCloseShop"
	bottle_counter_focus=false

func _bottle_rsvp(v:Dictionary,choice:String,presentation_only:bool=false)->Dictionary:
	if not presentation_only and v.get("phase","")!="open":return {}
	var d:=_bottle_view(v)
	var exact:=str(d.get("transfer_ticket",""))
	if exact.is_empty():return {}
	for b in v.get("exp",{}).get("visits",{}).get("buttons",[]):
		if not b is Dictionary or b.get("action","")!="visit_rsvp" or bool(b.get("disabled",false)):continue
		var a:Dictionary=b.get("args",{})
		if str(a.get("id",""))==exact and str(a.get("choice",""))==choice:return b
	return {}

func _bottle_invitation_state(v:Dictionary)->String:
	var exact:=str(_bottle_view(v).get("transfer_ticket",""))
	if exact.is_empty():return ""
	for row in v.get("exp",{}).get("visits",{}).get("rows",[]):
		if str(row.get("id",row.get("ticket","")))==exact:return str(row.get("state",""))
	return ""

func _render_second_bottle(v:Dictionary)->void:
	if not is_instance_valid(bottle_board):
		bottle_board=SecondBottleBoard.new()
		bottle_board.close_requested.connect(_bottle_close)
		bottle_board.command_requested.connect(_bottle_command)
	if bottle_board.get_parent(): bottle_board.reparent(screen,false)
	else: screen.add_child(bottle_board)
	bottle_board.position=Vector2(14,52)
	bottle_board.show()
	bottle_seen_rev=int(v.rev)
	var b:=_bottle_view(v).duplicate(true)
	if _bottle_kind(v)=="review":
		for row in v.exp.visits.get("active_buttons",[]):
			var opt:Dictionary=row.get("args",{})
			if row.get("action","")=="visit_respond" and opt.get("id","")==v.visit.ticket and opt.get("choice","")=="archive" and not bool(row.get("disabled",false)):
				b["archive_available"]=true
				break
	var quote:=-1
	if _bottle_kind(v)=="buyer":
		var transfer:=str(b.get("transfer_uid",""))
		for i in v.items:
			if i.uid==transfer and bool(i.get("scanned",false)):
				var real_price:=int(core.public_quote(transfer))
				if real_price>0:quote=real_price
	var private_ready:=str(v.exp.visits.get("second_bottle",{}).get("phase",""))=="keep_ready" and str(b.get("status",""))=="kept" and _bottle_kind(v).is_empty()
	var market_ready:=false
	if private_ready:
		for offer in v.exp.market.get("buttons",[]):
			if offer.get("action","")=="market_enroll" and offer.get("args",{}).get("id","")=="clean_water" and not bool(offer.get("disabled",false)):
				market_ready=true
				break
	var material:Dictionary={}
	var collecting:Dictionary={}
	for station in v.exp.industry.get("stations",[]):
		for control in station.get("controls",[]):
			var inputs:Dictionary=control.get("args",{})
			if private_ready and station.get("id","")=="cultivator" and control.get("action","")=="ind_queue" and inputs.get("recipe","")=="canopy_crop": material=control
			if str(b.get("status",""))=="keep_work" and control.get("action","")=="ind_collect" and inputs.get("job","")==b.get("keep_job","") and not bool(control.get("disabled",false)):collecting=control
	var context:={"visit":v.visit,"items":v.items,"day":v.day,"font":font,"icon":_draw_item,"quote":quote,"scan_fee":core.scan_fee(),
		"invite":_bottle_rsvp(v,"hold",true),"defer":_bottle_rsvp(v,"defer",true),"revoke":_bottle_rsvp(v,"cancel",true),
		"invitation_seen":not _bottle_invitation_state(v).is_empty(),"invitation_state":_bottle_invitation_state(v),"appointment_open":v.get("phase","")=="open",
		"workshop":private_ready and not v.exp.industry.is_empty(),"contract":market_ready,"material_control":material,"collect_control":collecting}
	bottle_board.present(b,context,bottle_opening,bottle_feedback,bottle_denied)
	bottle_opening=false
	bottle_feedback=""

func _bottle_command(action:String,args:Dictionary)->void:
	var prior:=core.view()
	if not _bottle_available(prior):return
	if action in ["bottle_view_workshop","bottle_view_contract"]:
		if str(prior.exp.visits.get("second_bottle",{}).get("phase",""))!="keep_ready":return
		detail_mode="exp"
		exp_tab="industry" if action=="bottle_view_workshop" else "market"
		if action=="bottle_view_workshop": ind_visual_focus="cultivator"
		_render()
		return
	if action not in ["second_bottle_request","visit_respond","visit_rsvp","scan","trade","ind_queue","ind_collect"]:return
	var d:=_bottle_view(prior)
	if bottle_seen_rev!=int(prior.rev):
		bottle_feedback=SecondBottleBoard.ERROR_TEXT.STALE
		bottle_denied=true
		_render()
		return
	var payload:Dictionary={"rev":bottle_seen_rev,"visit":prior.visit.get("id","")}
	match action:
		"second_bottle_request":
			if not bool(d.get("eligible",false)):return
			payload.a_uid=str(args.get("a_uid",""))
			payload.b_uid=str(args.get("b_uid",""))
		"visit_respond":
			if _bottle_kind(prior)!="review" or args.get("id","")!=prior.visit.get("ticket",""):return
			payload.id=prior.visit.ticket
			payload.choice=str(args.get("choice",""))
		"visit_rsvp":
			var choice:=str(args.get("choice",""))
			var address:=_bottle_rsvp(prior,choice)
			if address.is_empty() or args.get("id","")!=d.get("transfer_ticket",""):return
			payload.id=d.transfer_ticket
			payload.choice=choice
		"scan","trade":
			if _bottle_kind(prior)=="buyer" and args.get("uid","")==d.get("transfer_uid",""):payload.uid=d.transfer_uid
			elif action=="scan" and str(d.get("status",""))=="kept" and str(prior.exp.visits.get("second_bottle",{}).get("phase",""))=="keep_ready" and args.get("uid","")==d.get("b",{}).get("uid",""):payload.uid=d.b.uid
			else:return
		"ind_queue":
			var units:Variant=args.get("input_uids",[])
			if str(d.get("status",""))!="kept" or str(prior.exp.visits.get("second_bottle",{}).get("phase",""))!="keep_ready":return
			if not units is Array or units.size()!=3 or units[0]!=d.get("b",{}).get("uid",""):return
			payload.rig="cultivator"
			payload.recipe="canopy_crop"
			payload.input_uids=units.duplicate()
		"ind_collect":
			if str(d.get("status",""))!="keep_work" or args.get("job","")!=d.get("keep_job","") or args.get("rig","")!=d.get("keep_rig",""):return
			payload.job=d.keep_job
			payload.rig=d.keep_rig
	var result:=core.apply(action,payload)
	var events:Array=result.get("events",[])
	var event:Dictionary=events[0] if not events.is_empty() and events[0] is Dictionary else {}
	var why:=str(result.get("code",""))
	if not bool(result.get("ok",false)):
		bottle_feedback=str(event.get("message",SecondBottleBoard.ERROR_TEXT.get(why,"本次没有办理（%s）；仓货与资金未动。"%why)))
		bottle_denied=true
		toast=bottle_feedback
		_sound("warn")
		_render()
		return
	var after:=core.view()
	var delta:=int(after.cash)-int(prior.cash)
	var message:=str(event.get("message",""))
	if action=="second_bottle_request":message="现场复核已申请；此刻没有转移货物或付款。"
	if action=="scan": message="普通鉴定已入账，实付 %d C。"%absi(delta)
	if action=="trade":message="仅第一瓶完成实际签收，原单收款 %d C。"%delta
	if message.is_empty():message="手续已记录；本步不等于交割。"
	bottle_feedback=message
	bottle_denied=false
	toast=message
	_sound("trade" if action=="trade" else ("scan" if action=="scan" else "click"))
	_auto()
	_render()

func _registry_view(v:Dictionary)->Dictionary:
	return v.get("exp",{}).get("registry",{})

func _registry_available(v:Dictionary)->bool:
	return v.get("phase","")!="lost" and str(v.get("exp",{}).get("life",{}).get("phase",""))!="away" and not _registry_view(v).is_empty()

func _registry_forget()->void:
	if is_instance_valid(registry_board): registry_board.forget()
	registry_origin=""
	registry_seen_rev=-1
	registry_feedback=""
	registry_denied=false
	registry_return_focus.clear()

func _registry_link(p:Control,x:float,y:float,w:float,h:float,origin:String)->void:
	var link:=_btn(p,"Receipt review" if _launch_english() else "原单复核簿",x,y,w,h,_registry_open.bind(origin),false,true)
	link.name="RegistryOpen"
	link.accessibility_name=link.text

func _registry_open(origin:String)->void:
	if not _registry_available(core.view()):return
	registry_origin=origin
	registry_feedback=""
	registry_denied=false
	detail_mode="registry"
	_render()

func _registry_close()->void:
	detail_mode=registry_origin
	_render()
	var back:=screen.find_child("RegistryOpen",true,false) as Button
	if is_instance_valid(back):back.grab_focus.call_deferred()

func _render_registry_guest(v:Dictionary)->void:
	var d:=_registry_view(v)
	var language:String="en" if _launch_english() else "zh_CN"
	var names:Dictionary=d.get("locale",{}).get(language,{})
	var kind:=str(v.visit.get("registry",""))
	var card:=_box(screen,417,54,529,243,PANEL,GOLD)
	var title:=str(names.get("title","One for the Last Shift" if _launch_english() else "末班还有一份"))
	_label(card,title,14,8,498,32,20,GOLD)
	var speech:=str(names.get(kind+"_entry",str(v.visit.get("line",""))))
	_label(card,_wholesale_wrap(speech,491.0,15),14,55,499,79,15,TEXT)
	_registry_link(card,14,175,240,43,"")
	_btn(card,_ui("booth.close","结束营业"),307,175,204,43,func():_run("close"))

func _render_registry(v:Dictionary)->void:
	if not is_instance_valid(registry_board):
		registry_board=RegistryBoard.new()
		registry_board.close_requested.connect(_registry_close)
		registry_board.command_requested.connect(_registry_command)
		registry_board.return_requested.connect(_registry_native_return)
	if registry_board.get_parent(): registry_board.reparent(screen,false)
	else: screen.add_child(registry_board)
	registry_board.position=Vector2(14,52)
	registry_board.show()
	registry_seen_rev=int(v.rev)
	registry_board.present(_registry_view(v),{"language":"en" if _launch_english() else "zh_CN","font":font,"day":v.day,
		"visit":v.visit,"items":v.items,"scan_fee":core.scan_fee(),"feedback":registry_feedback,"denial":registry_denied})
	registry_feedback=""

func _registry_native_return(uid:String,invoice:String)->void:
	var v:=core.view()
	var d:=_registry_view(v)
	var c:Dictionary=d.get("case",{})
	if d.get("stage","")!="return_path" or c.get("uid","")!=uid or c.get("invoice","")!=invoice or not _staple_access(v):return
	var checked:bool=_staple_view(v).get("returns",[]).any(func(row:Dictionary)->bool:return row.get("uid","")==uid and row.get("invoice_id","")==invoice)
	if not checked:
		registry_feedback="The original receipt is not available at the staples counter." if _launch_english() else "常供台目前未列出这份原单；货物与账户未动。"
		registry_denied=true
		_render()
		return
	registry_return_focus={"uid":uid,"invoice":invoice}
	_staple_open("registry")

func _registry_command(verb:String,extra:Dictionary)->void:
	var v:=core.view()
	if detail_mode!="registry" or not _registry_available(v):return
	var data:=_registry_view(v)
	var actual:Dictionary={}
	var english:=_launch_english()
	if int(v.rev)!=registry_seen_rev:
		registry_feedback="This counter changed. Check the receipt and try again." if english else "柜台已经变化，请重新核对原单。"
		registry_denied=true
		_render()
		return
	var payload:Dictionary={"rev":v.rev,"visit":v.visit.get("id","")}
	if verb in ["registry_request","registry_enter","registry_respond","registry_rsvp"]:
		for row in data.get("buttons",[]):
			if row.get("action","")==verb and row.get("args",{})==extra and not row.get("disabled",true):
				actual=row;break
		if actual.is_empty():return
		payload.merge(actual.args)
	elif verb in ["scan","trade","decline"]:
		if str(v.visit.get("registry","")).is_empty():return
		if verb!="decline":
			var exact:=str(data.get("case",{}).get("uid",""))
			if v.visit.get("registry","")!="buyer" or exact.is_empty() or extra.get("uid","")!=exact:return
			payload.uid=exact
	else:return
	var result:=core.apply(verb,payload)
	registry_denied=not result.ok
	var events:Array=result.get("events",[])
	var evt:Dictionary=events[0] if not events.is_empty() else {}
	if not result.ok:
		registry_feedback="Nothing changed. Check the current visit or original receipt." if english else "没有办理。请核对当前接待或原单；货物与资金未动。"
		if result.code in ["NO_CASH","STALE","NOT_OPEN"]:registry_feedback=_explain(str(result.code))
		_sound("warn")
	elif verb=="scan" or verb=="trade":
		registry_feedback=_explain(str(result.code)) if verb=="scan" else _ui("status.trade_sell","已收取 {amount} 信用点，收据入账。",{"amount":evt.get("credits",0)})
		_sound("scan" if verb=="scan" else "trade")
	else:
		var msg_key:=""
		if verb=="registry_request":msg_key="registered"
		if verb=="registry_enter":msg_key=str(core.view().visit.get("registry",""))+"_entry"
		if verb=="registry_respond":msg_key=str({"inspect":"proof","forward":"invite_wait","check_return":"return_wait","withdraw":"withdrawn"}.get(extra.get("choice",""),"no_extra"))
		if verb=="registry_rsvp":msg_key="withdrawn" if extra.get("choice","")=="cancel" else "no_extra"
		var table:Dictionary=data.get("locale",{}).get("en" if english else "zh_CN",{})
		registry_feedback=str(table.get(msg_key,evt.get("message","")))
		_sound("click")
	if result.ok:
		toast=registry_feedback
		_auto()
	_render()

func _care_view(v:Dictionary)->Dictionary:
	return v.get("exp",{}).get("care_registry",{})

func _care_available(v:Dictionary)->bool:
	var life:Dictionary=v.get("exp",{}).get("life",{})
	var info:=_care_view(v)
	if v.get("phase","")=="lost" or str(life.get("phase","")) in ["away","ended"] or info.is_empty():return false
	if str(info.get("stage",""))!="forgotten":return true
	return info.get("history",[]).any(func(x:Dictionary)->bool:return x.get("stage","")=="archived")

func _care_native_available(v:Dictionary)->bool:
	return not v.get("exp",{}).get("rats",{}).is_empty() and (v.phase=="open" or str(v.exp.get("life",{}).get("phase","")) in ["prep","closed_prep"])

func _care_forget()->void:
	if is_instance_valid(care_board):care_board.forget()
	care_origin=""
	care_seen_rev=-1
	care_feedback=""
	care_denied=false
	care_native_target=""
	care_native_focus=false

func _care_link(where:Control,x:float,y:float,w:float,h:float,origin:String)->void:
	var title:="The Half-Lit Nest" if _launch_english() else "夜笼的半格灯"
	var link:=_btn(where,title,x,y,w,h,_care_open.bind(origin),false,true)
	link.name="CleanLampOpen"
	link.accessibility_name=title

func _care_open(origin:String)->void:
	if not _care_available(core.view()):return
	care_origin=origin
	care_feedback=""
	care_denied=false
	detail_mode="clean_lamp"
	_render()

func _care_close()->void:
	detail_mode=care_origin
	_render()
	var b:=screen.find_child("CleanLampOpen",true,false) as Button
	if is_instance_valid(b):b.grab_focus.call_deferred()

func _render_care(v:Dictionary)->void:
	if not is_instance_valid(care_board):
		care_board=CleanLampBoard.new()
		care_board.close_requested.connect(_care_close)
		care_board.native_care_requested.connect(_care_native)
		care_board.command_requested.connect(_care_command)
	if care_board.get_parent(): care_board.reparent(screen,false)
	else: screen.add_child(care_board)
	care_board.position=Vector2(14,52)
	care_board.show()
	care_seen_rev=int(v.rev)
	care_board.present(_care_view(v),{"language":"en" if _launch_english() else "zh_CN","font":font,"day":v.day,
		"phase":v.phase,"care_access":_care_native_available(v),"feedback":care_feedback,"denied":care_denied})
	care_feedback=""

func _care_native(uid:String,enclosure:String)->void:
	var v:=core.view()
	var c:Dictionary=_care_view(v).get("case",{})
	if not _care_native_available(v) or c.get("uid","")!=uid or c.get("enclosure","")!=enclosure:return
	detail_mode="exp"
	exp_tab="rats"
	care_native_target=enclosure
	care_native_focus=true
	_render()

func _care_command(action:String,args:Dictionary)->void:
	var before:=core.view()
	if detail_mode!="clean_lamp" or not _care_available(before):return
	var projection:=_care_view(before)
	var c:Dictionary=projection.get("case",{})
	if care_seen_rev!=int(before.rev):
		care_feedback="The note changed. Check the actual resident again." if _launch_english() else "便笺已经变化，请重新核对住户。"
		care_denied=true
		_render()
		return
	var payload:Dictionary={"rev":care_seen_rev}
	match action:
		"registry_care_watch":
			var id:=str(args.get("purchase_id",""))
			var uid:=str(args.get("uid",""))
			var home:=str(args.get("enclosure",""))
			var selected_payment:bool=projection.get("candidates",[]).any(func(row:Dictionary)->bool:return row.get("purchase_id","")==id and bool(row.get("usable",true)))
			var selected_resident:bool=projection.get("residents",[]).any(func(row:Dictionary)->bool:return row.get("uid","")==uid and row.get("enclosure","")==home and bool(row.get("usable",true)))
			if not selected_payment or not selected_resident:return
			payload.merge({"purchase_id":id,"uid":uid,"enclosure":home})
		"registry_care_withdraw","registry_care_resolve":
			if str(c.get("id","")).is_empty() or args.get("case_id","")!=c.get("id"):return
			payload.case_id=c.id
			if action=="registry_care_resolve":
				var option:=str(args.get("choice",""))
				if option not in ["archive","forget"]:return
				payload.choice=option
		_:return
	var answer:=core.apply(action,payload)
	var words:Dictionary=projection.get("locale",{}).get("en" if _launch_english() else "zh_CN",{})
	care_denied=not answer.ok
	if answer.ok:
		var key:="started" if action=="registry_care_watch" else ("withdrawn" if action=="registry_care_withdraw" else ("archived" if payload.choice=="archive" else "forgotten"))
		var events:Array=answer.get("events",[])
		var stamp:Dictionary=events[0] if not events.is_empty() and events[0] is Dictionary else {}
		care_feedback=str(words.get(str(stamp.get("message_key",key)),"Recorded." if _launch_english() else "已登记。"))
		if not _care_available(core.view()):detail_mode=care_origin
		toast=care_feedback
		_auto()
		_sound("click")
	else:
		var code:=str(answer.get("code",""))
		var keys:Dictionary={"CARE_REGISTRY_RESIDENT":"wrong_home","CARE_REGISTRY_REPLAY":"duplicate","CARE_REGISTRY_PHASE":"phase","CARE_REGISTRY_WINDOW":"late",
			"CARE_WRONG_HOME":"wrong_home","CARE_REPLAY":"duplicate","CARE_PHASE":"phase","CARE_WINDOW":"late"}
		care_feedback=str(words.get(str(keys.get(code,"no_change")),"The note was not changed." if _launch_english() else "没有修改这份便笺。"))
		toast=care_feedback
		_sound("warn")
	_render()

## Detached reviewed-sale UI host; existing ordinary witness action and Core authority stay intact.
func _routine_model(v:Dictionary)->Dictionary:
	return v.get("exp",{}).get("routine_reconciliation",{})

func _routine_is_witness(v:Dictionary)->bool:
	var call:Dictionary=v.get("visit",{})
	if v.get("phase","")!="open" or not v.get("strict_day",false) or call.get("side","")!="service" or call.get("npc","")!="ruo_qu" or str(call.get("ticket","")).is_empty():return false
	if not v.exp.market.get("owner",false) or v.exp.lore.get("hold",false) or not v.exp.lore.get("case",{}).is_empty():return false
	return v.exp.visits.get("rows",[]).any(func(o:Dictionary)->bool:
		return o.get("ticket","")==call.get("ticket","") and o.get("profile","")=="seal_circle" and o.get("service","")=="witness" and o.get("state","")=="called")

func _routine_row(v:Dictionary,which:String)->Dictionary:
	var vis:Dictionary=v.get("exp",{}).get("visits",{})
	var ticket:=str(v.get("visit",{}).get("ticket",""))
	for row in vis.get("active_buttons",[]):
		if row.get("action","")=="visit_respond" and row.get("args",{}).get("choice","")==which and row.get("args",{}).get("id","")==ticket:
			return row
	return {}

func _routine_projection_matches(v:Dictionary)->bool:
	var info:=_routine_model(v)
	if info.is_empty() or not _routine_is_witness(v):return false
	return not str(info.get("ticket","")).is_empty() and info.get("ticket","")==v.visit.get("ticket","")

func _routine_words(key:String)->String:
	var english:=_launch_english()
	match key:
		"show":return "Review earlier sale" if english else "核对旧合规售单"
		"pre":return "Inspect witness first" if english else "先查验现场见证"
		"show_help":return "Optional, no charge. Ordinary filing remains separate." if english else "可自愿核对，不收费；原纸档仍可照常办理。"
		"pre_help":return "The actual current witness must be inspected first." if english else "须先实际查验当前在柜见证。"
		"success":return "The original sale was reconciled. Nothing was paid or moved today." if english else "已核对旧成交；本次没有收付款或移动货件。"
		"ROUTINE_DESK","STALE":return "The witness or receipt list changed. Review it again; nothing was settled." if english else "见证或售单列表已变更，未办结；请重新核对。"
		"ROUTINE_CHECK":return "Inspect the actual witness first. No reconciliation was posted." if english else "请先实际查验见证；没有新增复核。"
		"ROUTINE_ALREADY":return "This original sale already has a review. There is no second entry." if english else "此原单已有复核，不能重复入档。"
		"ROUTINE_DAY":return "A review was filed today. You can still file normally." if english else "今天已有复核；仍可普通归档。"
		"ROUTINE_ORIGINAL","ROUTINE_NOT_POSTED":return "The original is no longer on the current list. Nothing was settled." if english else "原单不在本轮可办列表；本次没有办结。"
		_:return "No reconciliation was posted; your ordinary filing remains available." if english else "没有新增复核；普通归档仍按原规则办理。"

func _routine_open()->void:
	if not _routine_projection_matches(core.view()):return
	routine_toast=""
	routine_denied=false
	detail_mode="routine_review"
	_render()

func _routine_close()->void:
	detail_mode=""
	_render()
	var b:=screen.find_child("RoutineOpen",true,false) as Button
	if is_instance_valid(b) and not b.disabled:b.grab_focus.call_deferred()

func _render_routine_board(v:Dictionary)->void:
	if not is_instance_valid(routine_board):
		routine_board=RoutineDesk.new()
		routine_board.close_requested.connect(_routine_close)
		routine_board.reconcile_requested.connect(_routine_commit)
		routine_board.ordinary_file_requested.connect(_routine_native_file)
		routine_board.inspected_witness_requested.connect(_routine_native_inspect)
	if routine_board.get_parent():routine_board.reparent(screen,false)
	else:screen.add_child(routine_board)
	routine_board.position=Vector2(417,55)
	routine_board.show()
	var item_labels:Dictionary={}
	for row in catalog.get("items",[]):item_labels[str(row.id)]=str(row.get("en",row.get("name",row.id)))
	routine_board.present(v.visit,_routine_model(v),{"rev":v.rev,"font":font,"language":"en" if _launch_english() else "zh_CN",
		"item_labels":item_labels,"native_file_enabled":not _routine_row(v,"file").is_empty(),
		"native_inspect_enabled":not _routine_row(v,"inspect").is_empty(),
		"feedback":routine_toast,"denied":routine_denied})
	routine_toast=""

func _routine_native_file(ticket:String,shown_rev:int)->void:
	var v:=core.view()
	var b:=_routine_row(v,"file")
	if not _routine_is_witness(v) or int(v.rev)!=shown_rev or v.visit.get("ticket","")!=ticket or b.is_empty():return
	detail_mode=""
	_run("visit_respond",b.args)

func _routine_native_inspect(ticket:String,shown_rev:int)->void:
	var v:=core.view()
	var b:=_routine_row(v,"inspect")
	if not _routine_is_witness(v) or int(v.rev)!=shown_rev or v.visit.get("ticket","")!=ticket or b.is_empty():return
	_run("visit_respond",b.args)

func _routine_commit(uid:String,ticket:String,shown_rev:int)->void:
	var v:=core.view()
	if detail_mode!="routine_review" or not _routine_projection_matches(v) or int(v.rev)!=shown_rev or v.visit.get("ticket","")!=ticket:
		routine_toast=_routine_words("STALE")
		routine_denied=true
		_render()
		return
	var projected:=_routine_model(v)
	var original:bool=projected.get("candidates",[]).any(func(x:Dictionary)->bool:return x.get("uid","")==uid)
	if not projected.get("ready",false) or not original:return
	var r:=core.apply("registry_routine_reconcile",{"sale_uid":uid,"ticket":ticket,"rev":shown_rev,"visit":v.visit.id})
	if r.ok:
		toast=_routine_words("success")
		detail_mode=""
		_auto()
		_sound("click")
	else:
		routine_toast=_routine_words(str(r.code))
		routine_denied=true
		_sound("warn")
	_render()



const HQ=preload("res://src/harbor.gd")
var htab:=-1
var hindex:=0
var hpart:=0
var hwho:=-1
var hpage:=0
var hmsg:=""
var hpanel:Control
var hrot:Node3D
func _harbor_enabled()->bool:
	return not menu_visible and detail_mode=="" and core.state.get("phase","") in ["settled","open"] and not _desk_night_live() and drag_uid.is_empty()
func _desk_available(k:int)->bool:
	var s:=core.state
	if not _harbor_enabled() or s.is_empty():return false
	if k==5:return true
	if k==6:return s.get("kennel",true)
	if k==9:return s.day>=3 and not s.get("kennel",true) and not s.get("guided_intro",false)
	if s.get("guided_intro",false):return false
	if k==3:return s.exp.market.owner
	if k==8:return HQ.tab(s).get("prints",0)!=0 or HQ.tab(s).xp>=5 or HQ.tab(s).log.size()==12
	if k==4:return not HQ.tab(s).log.is_empty()
	return s.day>={0:4,1:2,2:2,7:3}.get(k,99999)
func _accept_keeper()->void:
	if htab!=9:return
	var result:=core.apply("keeper_accept",{"rev":core.state.rev})
	if not result.ok:return
	_sound("door")
	hmsg="一只八天大，一只三天大。粮和水都添好了。"
	if slots and not _save(0,false):hmsg="自动保存失败。"
	pen=0
	animal=0
	_port_open(6)
func _keeper(p:Control)->void:
	_live_portrait(p,"keeper_lan",Rect2(110,155,208,246))
	_label(p,"养殖员兰姐",363,164,430,35,22,GOLD)
	_label(p,"我明天跟船去北岸，家里这两只得找人照看。笼子给你留在柜子里，成吗？",363,216,452,82,18,TEXT,true)
	_label(p,"左边是粮斗，右边是水壶。想看看哪只，就点它。",363,294,455,54,15,AQUA,true)
	_btn(p,"我来养",361,365,206,42,_accept_keeper,false,true)
	_btn(p,"我再想想",584,365,206,42,_port_close)
func _inspect_on_mat(uid:String)->bool:
	if not _harbor_enabled() or htab>=0:return false
	var lots:=HQ.eligible(core,core.state)
	for k in range(lots.size()):
		if lots[k].uid!=uid:continue
		_port_open(1)
		if htab!=1:return false
		if k!=hindex:_browse(k,0)
		return true
	return false
func _port_open(t:int)->void:
	if not _desk_available(t):return
	if is_instance_valid(physical) and physical._desk_care_live():return
	if htab<0:
		_sound("night_pack")
		hmsg=""
		hwho=-1
		hpart=0
		hindex=0
		hpage=0
		screen.process_mode=Node.PROCESS_MODE_DISABLED
	if t==5 and htab!=5:
		var g:=core._group_for_visit(core.state,core.state.visit)
		if g.begins_with("shelf_"):shelf_no=int(g.trim_prefix("shelf_"))
	htab=t
	_port_draw()
	hpanel.position.y=16
	hpanel.modulate.a=.44
	var opening:=hpanel.create_tween().set_parallel()
	opening.tween_property(hpanel,"position:y",0.,.18).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	opening.tween_property(hpanel,"modulate:a",1.,.13)
func _port_end()->void:
	htab=-1
	if is_instance_valid(hpanel):
		hpanel.hide()
		hpanel.queue_free()
		hpanel=null
	if is_instance_valid(screen):screen.process_mode=Node.PROCESS_MODE_INHERIT
func _port_close()->void:
	_port_end()
	if is_instance_valid(physical) and not physical.identity_readonly and physical.visit.get("id","")==core.state.visit.get("id","") and detail_mode=="" and core.state.phase in ["settled","open"]:
		physical._refresh(core.view())
		physical.queue_redraw()
	else:_render()
func _port_go(op:String,idx:int,person:int,uid:String,rev:int)->void:
	if htab<0:return
	if core.state.phase!="open":
		hmsg="开门营业后再办这件事。"
		_port_draw()
		return
	var result:=core.apply("harbor",{"op":op,"index":idx,"who":person,"uid":uid,"rev":rev})
	if result.ok:
		_sound({"judge":"scan","clue":"click","file":"place","site":"motor","collect":"trade","reward":"trade","letter":"night_pack"}.get(op,"click"))
		hmsg=core.state.harbor.last
		if op=="file":hwho=-1
		if op=="judge":hpart=0
		if slots and not _save(0,false):hmsg+="  自动保存失败。"
	else:
		hmsg={"NO_CASH":"现金不够。","TRADE":"先完成更多本区交易。","LOCKED":"先买断店铺并取得两点公信。","ALREADY":"该操作已结算。","STALE":"交易已更新，请重新操作。"}.get(result.code,"尚未满足条件。")
	_port_draw()
func _pact(txt:String,x:int,y:int,w:int,op:String,idx:int=0,who:int=0,uid:String="",off:bool=false)->void:
	_btn(hpanel,txt,x,y,w,33,_port_go.bind(op,idx,who,uid,int(core.state.rev)),off,true)
func _port_draw()->void:
	if is_instance_valid(hpanel):
		hpanel.hide()
		hpanel.queue_free()
	hpanel=Control.new()
	hpanel.name="HarborDesk"
	hpanel.size=Vector2(960,540)
	hpanel.mouse_filter=Control.MOUSE_FILTER_STOP
	shell.add_child(hpanel)
	var p:=hpanel
	var s:=core.state
	var b:=HQ.tab(s)
	_box(p,0,0,960,540,Color("#050c117a"),INK)
	_box(p,38,77,897,433,Color("#100c0aab"),Color("#100c0aab"))
	_box(p,31,69,895,432,Color("#5e402c"),Color("#b68955"))
	_box(p,40,77,877,414,Color("#1a2c2e"),Color("#d9b777"))
	_box(p,60,61,229,61,Color("#d7b57c"),Color("#463225"))
	_label(p,["巡查案卷","验货镜","今日订单","分店契约","当铺纪事","货册","鼠舍","来信","港口画册","有人敲门"][htab],81,74,204,36,22,Color("#34241c"))
	for hole in [163,272,381]:
		_box(p,31,hole,24,9,Color("#ad8654"),Color("#74532c"))
		_box(p,33,hole+1,19,2,Color("#e3c482"),Color("#e3c482"))
	_label(p,"第 %d 天     余款 %d"%[s.day,s.cash],560,89,217,29,15,GOLD)
	_btn(p,"合上",798,87,94,32,_port_close)
	_box(p,60,134,838,1,BORDER,BORDER)
	if htab==0:_pcase(p,s,b)
	elif htab==1:_plens(p,s,b)
	elif htab==2:_porder(p,s,b)
	elif htab==3:_psites(p,s,b)
	elif htab==4:_plog(p,b)
	elif htab==5:_shelf(p,s)
	elif htab==6:_rats(p,s)
	elif htab==7:_mail(p,s,b)
	elif htab==8:_gallery(p,b)
	else:_keeper(p)
	_box(p,60,452,838,1,BORDER,BORDER)
	_label(p,hmsg,61,454,834,36,14,AQUA,true)
func _pick_person(i:int)->void:
	hwho=i
	_port_draw()
func _pcase(p:Control,s:Dictionary,b:Dictionary)->void:
	var n:int=b.log.size()
	if n==12 or b.day==s.day:
		_label(p,"十二案已归档" if n==12 else "今日已结案    明晨送达下一卷",65,155,812,33,20,GOLD)
		_live_portrait(p,"civic_inspector",Rect2(735,168,148,166))
		_label(p,b.log.back(),65,205,640,110,17,TEXT,true)
		_label(p,_next_chapter(b),65,340,800,45,15,AQUA,true)
		return
	var row:Array=HQ.records().cases[n]
	_label(p,"卷 %02d    %s"%[n+1,row[0]],64,145,805,30,19,GOLD)
	_label(p,row[1],64,179,824,39,15,TEXT,true)
	for j in range(2):
		var y:=218+j*41
		if int(b.clues)&(1<<j):
			_label(p,"✓   "+row[2+j],65,y+4,805,32,15,AQUA)
		else:
			_pact("调阅值班记录  免费" if j==0 else ("复核物证  免费" if b.votes[2]>=2 else "复核物证  4 C"),64,y,238,"clue",j)
		_live_portrait(p,"case_"+str(row[4+2*j]),Rect2(62+419*j,300,50,57))
		var suspect:=_btn(p,row[4+2*j]+"  "+row[5+2*j],116+419*j,307,358,40,_pick_person.bind(j),false,hwho==j)
		suspect.add_theme_font_size_override("font_size",14)
	_label(p,"选择责任人后移交。判错最多赔 12 C，可在经营志申诉。",64,357,830,26,14,TEXT)
	for j in range(4):
		_pact(HQ.GROUPS[j]+"  +%d C"%[20,14,12,26][j],64+209*j,393,201,"file",j,hwho,"",hwho<0 or b.clues==0)
func _browse(i:int,axis:int)->void:
	hindex=i
	hpart=axis
	_port_draw()
func _plens(p:Control,s:Dictionary,b:Dictionary)->void:
	var arr:=HQ.eligible(core,s)
	if arr.is_empty():
		_label(p,"当前没有待验货品。卖家的来货和货架上的未扫描单品会显示在这里。",64,184,810,60,16,AQUA,true)
		return
	hindex=posmod(hindex,arr.size())
	var it:Dictionary=arr[hindex]
	var title:String=core.item_defs[it.def].short+"  "+core.item_defs[it.def].name
	var available:bool=b.lens or b.xp>=5
	if not available and hpart==2:hpart=0
	_label(p,("%02d  %02d    "%[hindex+1,arr.size()])+title+("    在库" if it in s.items else "    来货"),66,147,390,26,17,GOLD)
	_btn(p,"上件",447,144,74,30,_browse.bind(hindex-1,0))
	_btn(p,"下件",527,144,74,30,_browse.bind(hindex+1,0))
	_label(p,"判对 %d    误判 %d"%[b.xp,b.miss],650,149,246,25,15,AQUA)
	var view:=SubViewportContainer.new()
	view.position=Vector2(66,184)
	view.size=Vector2(305,249)
	p.add_child(view)
	var vp:=SubViewport.new()
	vp.size=Vector2i(305,249)
	vp.own_world_3d=true
	view.add_child(vp)
	var cam:=Camera3D.new()
	vp.add_child(cam)
	cam.position=Vector3(0,0,3.9)
	cam.fov=42
	cam.current=true
	for j in range(2):
		var light:=DirectionalLight3D.new()
		vp.add_child(light)
		light.rotation_degrees=Vector3(-32,35-110*j,0)
		light.light_energy=1.4 if j==0 else 0.7
		light.light_color=Color("#fff0cc") if j==0 else AQUA
	hrot=Node3D.new()
	vp.add_child(hrot)
	var mesh=preload("res://src/appraisal_meshes.gd").new().make(it.def)
	hrot.add_child(mesh)
	var bounds:=AABB()
	var first:=true
	for part in mesh.get_children():
		if part is MeshInstance3D:
			var a:AABB=part.transform*part.get_aabb()
			bounds=a if first else bounds.merge(a)
			first=false
	var scale0:float=2.18/maxf(.01,bounds.size.length())
	mesh.scale=Vector3.ONE*scale0
	mesh.position=-bounds.get_center()*scale0
	hrot.rotation_degrees=Vector3(12,[-22,83,175][hpart],0)
	view.gui_input.connect(_spin_port)
	for k in range(3):
		_btn(p,["正面","接缝","背标"][k],390+k*169,189,161,31,_browse.bind(hindex,k),k==2 and not available,hpart==k)
	for j in range(2):
		var glyph:=preload("res://src/inspection_stamp.gd").new()
		glyph.imprint=HQ.mark(it,hpart) if j==0 else HQ.actual(it,hpart)
		glyph.position=Vector2(394+249*j,228)
		glyph.size=Vector2(50,50)
		glyph.ink=GOLD if j==0 else AQUA
		glyph.mouse_filter=Control.MOUSE_FILTER_IGNORE
		p.add_child(glyph)
		_label(p,("图例   " if j==0 else "实测   ")+HQ.SEALS[glyph.imprint],451+j*249,236,179,30,17,glyph.ink)
	_label(p,"拖动旋转，滚轮缩放。依次核对三处纹样，有一处不符即为仿件。误判最多赔付 9 C。",391,279,491,50,14,TEXT,true)
	if not available:
		_pact("装偏光镜  %d C"%(24 if s.profession in ["engineer","archivist"] else 42),390,335,204,"lens")
		_label(p,"或累计判对五件解锁背标",607,340,275,28,14,GOLD)
	else:_label(p,"偏光镜已启用    三面可查",392,340,480,30,15,GOLD)
	_pact("认定真品",390,390,245,"judge",0,0,it.uid)
	_pact("认定仿件",644,390,244,"judge",1,0,it.uid)
func _spin_port(e:InputEvent)->void:
	if is_instance_valid(hrot) and e is InputEventMouseButton and e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
		hrot.scale=Vector3.ONE*clampf(hrot.scale.x*(1.13 if e.button_index==MOUSE_BUTTON_WHEEL_UP else .885),.75,1.85)
	if e is InputEventMouseMotion and e.button_mask&MOUSE_BUTTON_MASK_LEFT and is_instance_valid(hrot):
		hrot.rotate_y(e.relative.x*.012)
		hrot.rotate_x(e.relative.y*.012)
func _porder(p:Control,s:Dictionary,b:Dictionary)->void:
	var o:=HQ.order(s)
	var cat:String=core.trade_group_rules.groups[o.cat].label_zh
	_label(p,"今日委托    "+o.client,66,161,817,40,21,GOLD)
	_label(p,["卖出","收进","验明后卖出"][o.mode]+"  %s类真品 × %d     品质至少 %d"%( [cat,o.qty,o.q] ),66,214,811,38,19,AQUA)
	var accepted:=PackedStringArray()
	for def in core.item_defs.values():
		if def.shelf==o.cat:accepted.append(def.short)
	_label(p,"可交   "+"、".join(accepted),66,245,810,22,14,GOLD)
	var progress:int=b.count if b.run==s.day else 0
	_label(p,"进度   %d  %d        报酬   %d C        已完成   %d 单"%[progress,o.qty,o.bonus+(6 if b.votes[3]>=2 else 0),b.claims],66,264,809,35,16,TEXT)
	_label(p,"接单后，回柜台与来客成交。整批逐件核算。请在打烊前回来领款，隔日换单。",66,311,792,50,15,TEXT,true)
	if b.run!=s.day:_pact("接下今天的委托",66,380,267,"order")
	elif b.status==2:_pact("领取报酬",66,380,267,"reward")
	else:_label(p,"已结清" if b.status==3 else "履约中",66,384,321,36,17,GOLD)
func _psites(p:Control,s:Dictionary,b:Dictionary)->void:
	_label(p,"持有店契且公信 ≥ 2 可开店。每级每笔匹配商品 +2 C，累计 2  4 笔可升级。",65,151,830,42,15,TEXT,true)
	for j in range(3):
		var x:=64+279*j
		_box(p,x,196,268,176,Color("#152b30"),BORDER)
		_label(p,HQ.PORTS[j]+"    Lv.%d"%b.sites[j],x+16,209,245,32,19,GOLD)
		_label(p,["食品、水品、种养材料、养殖熟成品","基础材料、维修配件、运输工具","生活用品、票证档案、特种物资"][j],x+10,247,252,24,13,AQUA)
		_label(p,"累计匹配 %d 件"%b.trades[j],x+16,276,226,24,14,TEXT)
		if b.sites[j]<3:_pact(("开店" if b.sites[j]==0 else "升级")+"  %d C"%([55,80,110][b.sites[j]]-(10 if b.votes[1]>=2 else 0)),x+15,319,238,"site",j,0,"",not s.exp.market.owner or b.trust<2 or b.trades[j]<b.sites[j]*2)
		else:_label(p,"已满级",x+15,322,209,30,16,GOLD)
	_pact("收取分成  %d C"%b.coupon,64,395,230,"collect",0,0,"",b.coupon==0 or b.paid==s.day)
	_label(p,"每日领取一次，余额可留到明天。",323,400,525,28,14,TEXT)
func _book_page(k:int)->void:
	hpage=k
	_port_draw()
func _plog(p:Control,b:Dictionary)->void:
	if b.ending>=0:
		var fin:Array=HQ.records().endings[b.ending]
		_btn(p,"回看港区近况",702,141,175,32,_aftermath.bind(int(b.ending)),false,true)
		_label(p,"终章    "+fin[0],64,143,600,29,19,GOLD)
		_label(p,fin[1],64,176,819,44,15,AQUA,true)
	else:
		_label(p,"旧账本里的签名     第 %d 卷"%mini(12,b.log.size()+1),64,145,802,30,18,GOLD)
		_label(p,_next_chapter(b),64,178,812,45,14,AQUA,true)
	_label(p,"巡查 %d    街坊 %d    档案 %d    船商 %d"%b.votes,64,219,812,27,15,TEXT)
	if b.log.is_empty():return
	hpage=posmod(hpage,b.log.size())
	_label(p,b.log[hpage],65,260,814,68,16,TEXT,true)
	_btn(p,"上一卷",65,333,120,32,_book_page.bind(hpage-1))
	_btn(p,"下一卷",194,333,120,32,_book_page.bind(hpage+1))
	_label(p,"%d  %d"%[hpage+1,b.log.size()],330,337,129,25,15,AQUA)
	if "认错人了" in b.log[hpage]:
		for k in range(4):_pact("申诉  "+HQ.GROUPS[k]+" 16 C",64+k*209,394,201,"appeal",hpage,k)
	else:_label(p,"巡查减赔    街坊减建设费    档案免费复核    船商加佣金",65,395,813,31,15,AQUA)
var shelf_no:=0
var chosen_sku:=""
var rear:=false
var pen:=0
var animal:=0
func _shelf_pick(k:int,id:String,rev:bool=false)->void:
	shelf_no=k
	chosen_sku=id
	rear=rev
	_port_draw()
func _shelf(p:Control,s:Dictionary)->void:
	var need:String=core._group_for_visit(s,s.visit)
	var bins:Array=[]
	for k in range(10):
		var key:="shelf_"+str(k)
		var name0:String=core.trade_group_rules.groups[key].label_zh
		_btn(p,("◆ " if need==key else "")+name0,62+k%5*168,143+int(k/5)*33,161,30,_shelf_pick.bind(k,""),false,k==shelf_no)
	for id in core.item_defs:
		if core.item_defs[id].get("shelf","")=="shelf_"+str(shelf_no):bins.append(id)
	if bins.is_empty():return
	if chosen_sku not in bins:chosen_sku=bins[0]
	for j in range(bins.size()):
		var sku:String=bins[j]
		var x:=62+int(j/3)*186
		var y:=219+int(j%3)*73
		var qty:=0
		for it in s.items:
			if it.def==sku:qty+=1
		_btn(p,"",x,y,180,68,_shelf_pick.bind(shelf_no,sku),false,sku==chosen_sku)
		_draw_item(p,sku,x+7,y+6,54)
		var def:Dictionary=core.item_defs[sku]
		_label(p,def.short,x+66,y+8,112,25,16,TEXT)
		_label(p,"库存 %d      %d C"%[qty,def.base],x+66,y+37,112,21,12,AQUA)
	var it:Dictionary=core.item_defs[chosen_sku]
	_box(p,443,219,451,214,Color("#192e35"),BORDER)
	var tex:=NeutralArt.detail(chosen_sku,rear)
	if tex!=null:
		var pic:=TextureRect.new()
		pic.texture=tex
		pic.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		pic.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		pic.position=Vector2(454,231)
		pic.size=Vector2(146,146)
		p.add_child(pic)
	else:_draw_item(p,chosen_sku,453,231,146)
	_btn(p,"翻到正面" if rear else "翻到背面",458,387,138,31,_shelf_pick.bind(shelf_no,chosen_sku,not rear))
	_label(p,it.name,610,229,278,27,17,GOLD)
	var accepted:=false
	if not need.is_empty():accepted=need in core.trade_group_defs.get(chosen_sku,{}).get("trade_groups",[])
	elif s.visit.get("side","")=="seeks":accepted=chosen_sku in s.visit.get("wishes",[])
	_label(p,it.aisle+"  "+("符合求购" if accepted else "参考价 %d C"%it.base),610,258,271,24,14,AQUA)
	_label(p,it.description,610,287,268,77,14,TEXT,true)
	var uses:Array=[]
	for r in core.catalog.recipes+core.catalog.industries.recipes:
		if r.inputs.has(chosen_sku):uses.append(str(r.name))
	_label(p,"加工用途  "+("、".join(uses) if not uses.is_empty() else "可留作库存或交易"),610,367,270,60,13,GOLD,true)
var care_offset:=0
func _care_page()->void:
	care_offset=1-care_offset
	_port_draw()
func _pen_nav(k:int,who:int)->void:
	care_offset=0
	pen=k
	animal=who
	_port_draw()
func _feed(cmd:String,args:Dictionary,rev:int)->void:
	if htab!=6:return
	var a:=args.duplicate()
	a.rev=rev
	var r:=core.apply(cmd,a)
	hmsg="办好了。" if r.ok else "暂时无法执行，请核对费用、空间和当前状态。"
	if r.ok and slots and not _save(0,false):hmsg+=" 自动保存失败。"
	_port_draw()
func _buy_supplies(wet:bool,rev:int)->void:
	if htab!=6 or core.state.rev!=rev:return
	var panel:=_box(hpanel,73,227,350,122,Color("#142428"),GOLD)
	panel.mouse_filter=Control.MOUSE_FILTER_STOP
	var cfg:Dictionary=preload("res://src/husbandry.gd").view(core.state.exp.rats).limits
	var amount:int=cfg.restock
	var cost:int=amount*(cfg.water_cost if wet else cfg.feed_cost)
	_label(panel,("补水" if wet else "添粮")+"   %d 份，花费 %d 信用点"%[amount,cost],16,15,326,33,16,GOLD)
	_btn(panel,"确定",16,65,152,35,_feed.bind("rat_water" if wet else "rat_feed",{"amount":amount},rev),false,true)
	_btn(panel,"算了",179,65,151,35,panel.queue_free)
func _rats(p:Control,s:Dictionary)->void:
	var v:Dictionary=preload("res://src/husbandry.gd").view(s.exp.rats)
	if v.is_empty():return
	pen=posmod(pen,v.housing.size())
	var h:Dictionary=v.housing[pen]
	var residents:Array=v.rats.filter(func(row):return row.home==h.id)
	var n:=residents.size()
	for j in range(v.housing.size()):
		_btn(p,"鼠舍 "+["A","B","C","D"][j],63+j*91,146,87,29,_pen_nav.bind(j,0),false,j==pen)
	_label(p,"粮 %d  每晚 %d     水 %d  每晚 %d     清洁 %d"%[v.feed,v.needs.feed,v.water,v.needs.water,h.cleanness],454,150,444,29,15,AQUA)
	var habitat:=preload("res://src/nest.gd").new()
	habitat.name="Nursery"
	habitat.position=Vector2(61,177)
	habitat.size=Vector2(378,221)
	habitat.residents=residents
	habitat.food=v.feed
	habitat.water=v.water
	habitat.clean=h.cleanness
	habitat.selected=posmod(animal,maxi(n,1))
	p.add_child(habitat)
	habitat.picked.connect(func(k:int):_pen_nav(pen,k))
	habitat.supply.connect(func(wet:bool):_buy_supplies(wet,s.rev))
	_label(p,"%s   住了 %d 只   %s"%[h.name,n,"允许繁育" if h.pairing else "暂停繁育"],68,405,361,35,15,GOLD)
	var uid:=""
	if n>0:
		animal=posmod(animal,n)
		var rat:Dictionary=residents[animal]
		uid=rat.uid
		_label(p,"%s    日龄 %d    健康 %d    压力 %d"%[rat.label,rat.days,rat.health,rat.stress],450,183,446,29,15,TEXT)
		_label(p,{"juvenile":"幼鼠","adult":"成年鼠","retiring":"老年鼠"}[rat.stage]+"     体质 %d     卖价 %d"%[rat.gene,rat.sale_quote],452,215,427,28,14,GOLD)
	else:_label(p,"本舍尚未入住",452,193,402,38,17,TEXT)
	var actions:Array=[]
	for row in v.buttons:
		if row.action in ["rat_feed","rat_water"]:continue
		if row.args.get("enclosure",h.id)!=h.id and row.action!="rat_house":continue
		if row.args.get("uid",uid)!=uid:continue
		if row.action=="rat_adopt" and h.id=="h2" and v.has("supply_cage"):continue
		if row.action=="rat_expand" and v.housing.size()==1:continue
		actions.append(row)
	if v.housing.size()==1:actions.append({"action":"rat_h2_buy","label":"购入 B 舍  %d C"%v.limits.h2_cost,"args":{},"disabled":false})
	if h.id=="h2" and v.has("supply_cage"):
		var kit:Dictionary=v.supply_cage
		for cmd in (["rat_h2_install"] if kit.installed_day==0 else ["rat_h2_adopt","rat_h2_stock","rat_h2_stage"]):
			actions.append({"action":cmd,"label":{"rat_h2_install":"安装 B 舍","rat_h2_adopt":"引入新鼠  %d C"%v.limits.adopt_cost,"rat_h2_stock":"购买四份饲料  %d C"%(4*v.limits.feed_cost),"rat_h2_stage":"投粮  已投 %d"%kit.hopper}[cmd],"args":{"rack":"b","uid":kit.uid},"disabled":false})
	var first:=care_offset*10 if actions.size()>12 else 0
	if actions.size()>12:_btn(p,"更多操作  ›" if first==0 else "‹  返回",453,413,434,30,_care_page)
	for j in range(mini(10 if actions.size()>12 else 12,actions.size()-first)):
		var x:=450+j%2*222
		var y:=251+int(j/2)*32
		var a:Dictionary=actions[j+first]
		var btn:=_btn(p,a.label,x,y,217,30,_feed.bind(a.action,a.args,int(s.rev)),a.disabled)
		btn.add_theme_font_size_override("font_size",12)

var hletter:=0
func _choose_mail(idx:int)->void:
	hletter=posmod(idx,20)
	_port_draw()
func _mail(p:Control,s:Dictionary,b:Dictionary)->void:
	var x:Array=HQ.records().letters[hletter]
	var r:Array=b.get("mail",{}).get(str(hletter),[0,0,0])
	var n:int=mini(4,r[0])
	var id:String="pier_"+x[0]
	_label(p,"%s     %s"%[x[1],core.customers[id].name],64,151,610,32,18,GOLD)
	_btn(p,"上一封",697,147,90,31,_choose_mail.bind(hletter-1))
	_btn(p,"下一封",797,147,90,31,_choose_mail.bind(hletter+1))
	_live_portrait(p,id,Rect2(687,201,184,208))
	_label(p,"这是%s寄来的第%d封信。"%[core.customers[id].name,n+1],66,200,799,30,15,AQUA)
	if r[1]==s.day and r[0]<5:
		_label(p,"信已经寄出了。明天再来收回音吧。",66,260,600,75,17,TEXT,true)
		return
	_label(p,x[n+2] if n<4 else x[7 if r[2]>=3 else 8],66,250,589,73,18,TEXT,true)
	if n<4:
		_label(p,"今天寄出，明天就能收到回信。",66,335,600,48,14,AQUA,true)
		_pact((["寄去回邮费","补贴走访","分担取证开支",x[6]][n])+"  %d C"%[2,4,6,12][n],66,389,330,"letter",hletter,1)
		_pact("只回信",415,389,223,"letter",hletter,0)
	elif r[0]==4:_pact("收下回信",66,389,320,"letter",hletter)
	else:_label(p,"已归档",66,390,400,30,16,AQUA)

func _live_portrait(parent:Control,key:String,box:Rect2)->void:
	var actor:=preload("res://src/cutout.gd").new()
	parent.add_child(actor)
	actor.portrait(key)
	var picture:=TextureRect.new()
	picture.texture=actor.get_texture()
	picture.position=box.position
	picture.size=box.size
	picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	picture.mouse_filter=Control.MOUSE_FILTER_IGNORE
	parent.add_child(picture)

func _aftermath(code:int)->void:
	if htab!=4 or not is_instance_valid(hpanel) or code<0 or code!=HQ.tab(core.state).ending:return
	var card:=_box(hpanel,51,137,858,312,Color("#0b1c26"),GOLD)
	card.mouse_filter=Control.MOUSE_FILTER_STOP
	_diorama(card,Rect2(5,8,426,295),code)
	var fin:Array=HQ.records().endings[code]
	var site:int=code/4
	_label(card,HQ.PORTS[site]+"    "+HQ.GROUPS[code%4],440,23,390,23,15,AQUA)
	_label(card,fin[0],438,52,395,42,27,GOLD)
	_label(card,fin[1],440,99,385,84,17,TEXT,true)
	_label(card,HQ.PORTS[site]+"分店  "+HQ.AFTER[code%4],440,186,390,53,15,AQUA,true)
	_btn(card,"收起近况",443,249,146,38,_port_draw)
	_btn(card,"继续营业",604,249,198,38,_port_close,false,true)
	_sound("night_arrival")

var print_set:=0
var plate:=0
var plate_back:=false
func _turn_card(group:int,slot:int,reverse:bool=false)->void:
	print_set=group
	plate=slot
	plate_back=reverse
	_port_draw()
func _gallery(p:Control,b:Dictionary)->void:
	var group:Array=HQ.SERIES[print_set]
	var idx:int=group[plate]
	var row:Array=HQ.POSTCARDS[idx]
	var found:=HQ.owned(b,idx)
	for j in range(3):
		_btn(p,HQ.TITLES[j],66,151+j*50,193,42,_turn_card.bind(j,0),false,j==print_set)
	var total:=0
	for j in range(12):
		if HQ.owned(b,j):total+=1
	_label(p,"收集进度   %02d  12"%total,72,311,185,30,16,AQUA)
	var framed:bool=(int(b.get("framed",0))&(1<<print_set))!=0
	_pact("已展出" if framed else "举办画展  +%d C"%[35,45,60][print_set],66,379,193,"frame",print_set,0,"",framed or not HQ.complete(b,print_set))
	var box:=_box(p,282,150,265,279,Color("#19313a"),GOLD if found else BORDER)
	_label(box,"B–17    %02d        "%(idx+1)+("已获" if found else "待收集"),17,10,230,28,14,GOLD)
	if found:
		var tex:=TextureRect.new()
		tex.texture=NeutralArt.detail(row[1],plate_back)
		tex.position=Vector2(37,40)
		tex.size=Vector2(188,183)
		tex.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		tex.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tex.mouse_filter=Control.MOUSE_FILTER_IGNORE
		box.add_child(tex)
		_btn(box,"翻到正面" if plate_back else "翻到背面",50,229,165,33,_turn_card.bind(print_set,plate,not plate_back))
	else:
		_diorama(box,Rect2(3,47,258,180),print_set*4+plate)
		_label(box,"完成右侧条件即可获得",45,229,210,32,15,MUTED)
	for j in range(4):
		var id:int=group[j]
		_btn(p,("◆  " if HQ.owned(b,id) else "◇  ")+HQ.POSTCARDS[id][0],571,151+j*40,318,36,_turn_card.bind(print_set,j),false,j==plate)
	var clue:String
	if idx==10:clue="累计正确鉴定五次。"
	elif idx==11:clue="办结十二份港区案卷。"
	else:clue="在柜台收进或卖出一件「"+core.trade_group_rules.groups["shelf_"+str(idx)].label_zh+"」类商品。"
	_label(p,row[2] if found else clue,577,327,308,98,16,TEXT,true)

const TOOL_NAMES={"ops":"备料和开箱","market":"进货和买店","visits":"预约簿","industry":"加工台","lore":"治安记录","bulletin":"今日公告","tickets":"票夹","loan":"分期账单","longgame":"分店账本"}
func _tools()->void:
	exp_tab="choose"
	detail_mode="exp"
	_render()

func _put_tools_away()->void:
	var v:=core.view()
	detail_mode="" if v.phase=="open" or v.exp.life.phase=="prep" else "night_hub"
	_render()

func _tool_drawer(v:Dictionary)->void:
	var drawer:=_box(screen,240,220,480,260,Color("#422f26"),Color("#ac8254"))
	drawer.name="ToolsDrawer"
	drawer.mouse_filter=Control.MOUSE_FILTER_STOP
	_label(drawer,"工具箱",23,10,220,30,19,GOLD)
	_btn(drawer,"收起",370,9,90,30,_put_tools_away)
	var idx:=0
	for key in TOOL_NAMES:
		var d:Dictionary=v.exp.get(key,{})
		if d.is_empty():continue
		if key=="longgame" and not v.exp.market.owner:continue
		if key=="loan" and d.get("status","") in ["","none","inactive"]:continue
		if key=="visits" and d.get("rows",[]).is_empty():continue
		if key=="lore" and v.day<4:continue
		if key in ["bulletin","tickets","industry"] and v.day<2:continue
		_btn(drawer,TOOL_NAMES[key],18+(idx%3)*149,55+(idx/3)*64,143,49,_prepare_tab.bind(key))
		idx+=1

func _waiting_note(v:Dictionary)->void:
	var callbacks:Dictionary={"接待器材商":_equipment_enter,"请贺栓进来":_staple_enter,"接收调货单":_wholesale_enter,"核对水瓶":_bottle_enter}
	var waiting:Array=[_equipment_waiting(v),_staple_waiting(v),_wholesale_waiting(v),_bottle_waiting(v)]
	var x:=285
	for j in range(waiting.size()):
		if waiting[j]:
			var key:String=callbacks.keys()[j]
			_btn(screen,key,x,275,110,35,callbacks[key])
			x+=114

func _note_answer(row:Dictionary,rev:int,sheet_id:int)->void:
	if rev!=core.state.rev:return
	var payload:Dictionary=row.args.duplicate(true)
	payload.rev=rev
	payload._note_id=sheet_id
	_run(row.action,payload)

func _counter_note(v:Dictionary)->void:
	var g:Dictionary=v.visit
	var slip:=_box(screen,245,225,470,124,Color("#e5cda1"),Color("#92623d"))
	slip.name="CounterLetter"
	slip.mouse_filter=Control.MOUSE_FILTER_STOP
	var ink:=Color("#362414")
	var lines:Array=v.exp.visits.get("lines",[])
	var say:=str(g.get("line",""))
	var at:=lines.find(str(v.exp.visits.get("active",{}).get("line_zh","")))
	var rows:Array=[]
	var title:="来访单"
	var action:=Callable()
	if g.has("registry"):
		title="领用单"
		action=_registry_open.bind("")
	elif _bottle_kind(v)!="":
		title="核对水瓶"
		action=_bottle_open.bind("")
	elif g.side=="equipment":
		title="看器材报价"
		action=_equipment_open.bind("models","")
	elif g.side=="staple":
		title="登记供货"
		action=_staple_open.bind("")
	elif g.side=="wholesale":
		title="看整批货"
		action=_wholesale_open
	else:
		for b in v.exp.visits.get("active_buttons",[]):
			if b.args.get("id","")==g.get("ticket","") and b.args.get("choice","")!="decline":rows.append(b)
		if at>=0 and at+1<lines.size() and not rows.is_empty() and rows[0].args.choice!="inspect":say=str(lines[at+1])
	if say.is_empty():say=title
	if core.item_defs.has(g.get("want","")):_draw_item(slip,g.want,9,6,43,true)
	var note0:=_label(slip,say.replace(" · ","  "),59,3,400,54,14,ink,true)
	note0.tooltip_text=say
	var labels={"inspect":"查看凭证","verify":"登记","refer":"送复核","learn":"听听建议","low":"低价","fair":"市价","high":"高价","record":"记下异议","voucher":"给补偿","replace":"换货","appoint":"约时间","certify":"保修","register":"登记","keep":"自留","archive":"存档"}
	if action.is_valid():_btn(slip,title,12,68,310,39,action,false,true)
	elif not rows.is_empty():
		var w:=int(337/rows.size())
		for j in range(rows.size()):
			var row:Dictionary=rows[j]
			var label:String=labels.get(row.args.choice,row.label)
			var button:=_btn(slip,label if label.length()<=6 else label.left(6)+"…",10+j*w,68,w-4,39,_note_answer.bind(row,v.rev,slip.get_instance_id()),row.get("disabled",false),j==0)
			button.tooltip_text=row.label
	_btn(slip,"送客",353,68,105,39,_note_answer.bind({"action":"decline","args":{}},v.rev,slip.get_instance_id()))
	slip.pivot_offset=Vector2(235,62)
	slip.scale=Vector2(.86,.86)
	slip.modulate.a=0
	var tween:=slip.create_tween().set_parallel()
	tween.tween_property(slip,"scale",Vector2.ONE,.24).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tween.tween_property(slip,"modulate:a",1.0,.2)

func _next_chapter(b:Dictionary)->String:
	var n:int=b.log.size()
	if n<4:return "房东说，上一任店主走得匆忙，连账本都没带。翻到缺水那天，我发现有人把签名刮掉了。"
	if n<7:return "三张不相干的单子，右下角都有同一道划痕。房东沉默了好一会儿，问我还留着那本旧账吗。"
	if n<11:return "我拿旧店契比过了。印章是真的，可他们把签字那一栏裁了下来。明天得问问巡查员，原件究竟在谁手上。"
	if n==11:return "清算所来电话，要我明早亲自签收最后一卷。他说我应该认得上面的笔迹。"
	if not core.state.exp.market.owner:return "他们拿我的名字签了字。得先把店买下来，才能拿自己的店契去清算所对印。"
	for j in range(3):
		if b.sites[j]>=3 and b.trades[j]>=6:return "分店的收据齐了。把账本带回清算所，看看谁愿意替你作证。"
	return "清算所要看分店的六笔交易。选一家分店升到三级，再替它接几单生意。"
