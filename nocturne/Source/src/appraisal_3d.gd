extends Control
## Reusable instrument UI: actual perspective-dependent 3-D meshes, not image turntables.
## present() only accepts a public item view; all economic commands are emitted to the host.
signal evidence_selected(id: String)
signal inspect_requested(uid: String)
signal scan_requested(uid: String)

const Props=preload("res://src/appraisal_meshes.gd")
const PAPER:=Color("#eaf0dd")
const MUTE:=Color("#aebcb7")
const MINT:=Color("#7ae3ca")
const AMBER:=Color("#ffd295")
const WARN:=Color("#ff8a7c")
const OUTLINE:=Color("#41615e")
const DARK:=Color("#13252a")
const DEEP:=Color("#0d1b21")
const INITIAL_YAW:=-18.0
const INITIAL_PITCH:=4.0
const LIGHT_NAMES:=["常光", "冷光", "斜光"]
const PART_NAMES:=["外壳", "接合", "背标"]
const PART_IDS:=["housing", "seam", "mark"]
const ZERO_POS:=Vector3.ZERO
var presentation:RefCounted
var public_view: Dictionary = {}
var rotor: Node3D
var prop: Node3D
var arena: SubViewport
var camera: Camera3D
var key_light: DirectionalLight3D
var edge_light: DirectionalLight3D
var accent: SpotLight3D
var board: TextureRect
var reticle: Control
var rig_mark: Label
var heading: Label
var meta: Label
var description: Label
var light_btn: Button
var close_btn: Button
var zoom_btn: Button
var inspect_btn: Button
var scan_btn: Button
var marker_buttons: Array[Button] = []
var controls: Array[Button] = []
var hotspots: Array[Dictionary] = []
var font_: Font
var light_mode:=0
var zoom:=1.0
var yaw:=INITIAL_YAW
var pitch:=INITIAL_PITCH
var current_part:=-1
var scan_cost:=4
var allow_requests:=true
var allow_evidence:=true
var _dragging:=false
var _test_mode:=false
var _prop_id:=""
var _prop_uid:=""

func _copy(key:String,original:String,args:Dictionary={}) -> String:
	return presentation.text(key,original,args) if presentation else (original if args.is_empty() else original.format(args))

func _light_copy() -> String:
	return _copy(["bench.normal","bench.cool","bench.rake"][light_mode],LIGHT_NAMES[light_mode])

func _part_copy(idx:int) -> String:
	return _copy(["bench.face","bench.joint","bench.back"][idx],PART_NAMES[idx])

func _ready() -> void:
	if ResourceLoader.exists("res://assets/ui/NocturneSC.otf"):
		font_=load("res://assets/ui/NocturneSC.otf")
	custom_minimum_size=Vector2(303,243)
	_build_ui()
	_build_world()
	resized.connect(_resized)
	visibility_changed.connect(_visibility)
	_resized.call_deferred()
	var prior:=public_view.duplicate(true)
	public_view={}
	present(prior,_test_mode)

func _theme_style(background:Color,line:Color,wide:=1) -> StyleBoxFlat:
	var style:=StyleBoxFlat.new()
	style.bg_color=background
	style.border_color=line
	style.border_width_left=wide
	style.border_width_top=wide
	style.border_width_right=wide
	style.border_width_bottom=wide
	style.content_margin_left=6
	style.content_margin_right=6
	return style

func _font(control:Control,sz:int,col:Color) -> void:
	if font_: control.add_theme_font_override("font",font_)
	control.add_theme_font_size_override("font_size",sz)
	control.add_theme_color_override("font_color",col)

func _label(txt:String,sz:int,col:Color) -> Label:
	var node:=Label.new()
	node.text=txt
	_font(node,sz,col)
	node.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	node.mouse_filter=Control.MOUSE_FILTER_IGNORE
	return node

func _btn(txt:String,tip:String,callback:Callable,small:=false) -> Button:
	var node:=Button.new()
	node.text=txt
	node.tooltip_text=tip
	node.clip_text=true
	node.custom_minimum_size=Vector2(40,23) if small else Vector2(44,24)
	_font(node,12 if small else 13,PAPER)
	for k in ["font_hover_color","font_pressed_color"]: node.add_theme_color_override(k,PAPER)
	node.add_theme_color_override("font_disabled_color",Color("#71817b"))
	node.add_theme_stylebox_override("normal",_theme_style(DEEP,OUTLINE))
	node.add_theme_stylebox_override("hover",_theme_style(Color("#1d3b40"),MINT))
	node.add_theme_stylebox_override("focus",_theme_style(Color.TRANSPARENT,AMBER,2))
	node.add_theme_stylebox_override("pressed",_theme_style(Color("#274846"),AMBER))
	node.add_theme_stylebox_override("disabled",_theme_style(DEEP,Color("#2c4748")))
	node.pressed.connect(callback)
	return node

func _build_ui() -> void:
	var frame:=Panel.new()
	frame.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(frame)
	frame.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	frame.add_theme_stylebox_override("panel",_theme_style(DARK,OUTLINE))
	var area:=VBoxContainer.new()
	area.add_theme_constant_override("separation",5)
	add_child(area)
	area.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	area.offset_top=6.0; area.offset_bottom=-7.0; area.offset_left=8.0; area.offset_right=-8.0
	var title_row:=HBoxContainer.new()
	title_row.add_theme_constant_override("separation",4)
	area.add_child(title_row)
	heading=_label(_copy("bench.title_empty","鉴定工位"),16,AMBER)
	heading.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	heading.clip_text=true
	title_row.add_child(heading)
	light_btn=_btn(_light_copy(),_copy("bench.light_tip","常光／冷光／斜光"),cycle_light,true)
	title_row.add_child(light_btn)
	zoom_btn=_btn(_copy("bench.zoom","放大"),_copy("bench.zoom_tip","放大两级；滚轮也可自由缩放"),_zoom_loupe,true)
	title_row.add_child(zoom_btn)
	close_btn=_btn(_copy("bench.reset","复位"),_copy("bench.reset_tip","恢复视角和倍率（Home）"),reset_view,true)
	if presentation and presentation.is_english():
		for action_button in [light_btn,zoom_btn,close_btn]: action_button.custom_minimum_size.x=59
	title_row.add_child(close_btn)
	board=TextureRect.new()
	board.name="OpticalViewportDisplay"
	board.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR
	board.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	board.stretch_mode=TextureRect.STRETCH_SCALE
	board.custom_minimum_size=Vector2(210,117)
	board.size_flags_vertical=Control.SIZE_EXPAND_FILL
	board.mouse_filter=Control.MOUSE_FILTER_STOP
	board.focus_mode=Control.FOCUS_ALL
	board.clip_contents=true
	board.tooltip_text="拖动转动；滚轮或 +/- 缩放；聚焦后可用方向键"
	board.resized.connect(_resized)
	board.gui_input.connect(_board_input)
	area.add_child(board)
	reticle=Control.new()
	reticle.mouse_filter=Control.MOUSE_FILTER_IGNORE
	board.add_child(reticle)
	reticle.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	reticle.draw.connect(_draw_reticle)
	var frame_label:=_label("B-17   /   OPTICAL BENCH",10,MINT)
	frame_label.position=Vector2(8,2)
	frame_label.size=Vector2(184,18)
	board.add_child(frame_label)
	rig_mark=_label("TIDAL LENS     1.00×",10,Color("#9bb6af"))
	board.add_child(rig_mark)
	rig_mark.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	rig_mark.offset_left=8; rig_mark.offset_right=210; rig_mark.offset_top=-19; rig_mark.offset_bottom=0
	meta=_label(_copy("bench.empty","等待货物"),10,AMBER)
	meta.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	board.add_child(meta)
	meta.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	meta.offset_left=-205; meta.offset_right=-7; meta.offset_top=2; meta.offset_bottom=18
	for i in range(3):
		var b:=_btn("%02d"%(i+1),_part_copy(i),_pick_part.bind(i,false),true)
		b.custom_minimum_size=Vector2i(28,23)
		b.size=Vector2(28,23)
		b.focus_mode=Control.FOCUS_NONE
		board.add_child(b)
		marker_buttons.append(b)
	var button_row:=HBoxContainer.new()
	button_row.add_theme_constant_override("separation",4)
	area.add_child(button_row)
	for i in range(3):
		var b:=_btn(_part_copy(i),_copy("bench.part_tip","转向并选中 {part}",{"part":_part_copy(i)}),_pick_part.bind(i,true))
		b.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		button_row.add_child(b)
		controls.append(b)
	inspect_btn=_btn(_copy("bench.inspect","查验"),_copy("bench.inspect_tip","查看表面线索；不扣费"),_request_inspect)
	inspect_btn.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	button_row.add_child(inspect_btn)
	scan_btn=_btn(_copy("bench.scan","扫描 {cost}",{"cost":4}),_copy("bench.scan_tip","提交扫描前由柜台核对费用"),_request_scan)
	scan_btn.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	button_row.add_child(scan_btn)
	description=_label("",13,PAPER)
	description.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	description.custom_minimum_size.y=43
	area.add_child(description)

func _build_world() -> void:
	arena=SubViewport.new()
	arena.name="IndependentOpticalWorld"
	arena.own_world_3d=true
	arena.size=Vector2i(350,181)
	arena.render_target_update_mode=SubViewport.UPDATE_ONCE
	arena.render_target_clear_mode=SubViewport.CLEAR_MODE_ALWAYS
	arena.gui_disable_input=true
	arena.msaa_3d=Viewport.MSAA_2X
	add_child(arena)
	board.texture=arena.get_texture()
	var scene:=Node3D.new()
	arena.add_child(scene)
	var environment:=WorldEnvironment.new()
	var env:=Environment.new()
	env.background_mode=Environment.BG_COLOR
	env.background_color=Color("#172931")
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color("#b0bfb8")
	env.ambient_light_energy=.65
	environment.environment=env
	scene.add_child(environment)
	camera=Camera3D.new()
	camera.projection=Camera3D.PROJECTION_ORTHOGONAL
	camera.size=3.36
	camera.position=Vector3(0,1.06,5.72)
	scene.add_child(camera)
	camera.look_at(Vector3(0,.055,0),Vector3.UP)
	camera.current=true
	key_light=DirectionalLight3D.new()
	key_light.rotation_degrees=Vector3(-43,-37,-6)
	key_light.light_energy=1.42
	key_light.light_color=Color("#ffdec1")
	scene.add_child(key_light)
	edge_light=DirectionalLight3D.new()
	edge_light.rotation_degrees=Vector3(-18,143,0)
	edge_light.light_energy=1.28
	edge_light.light_color=Color("#91f0df")
	scene.add_child(edge_light)
	accent=SpotLight3D.new()
	accent.position=Vector3(3.2,.22,1.9)
	accent.spot_range=12.0
	accent.spot_angle=54.0
	accent.light_color=Color("#ffc580")
	accent.light_energy=0.0
	scene.add_child(accent)
	accent.look_at(Vector3(-.45,-.04,0),Vector3.UP)
	rotor=Node3D.new()
	scene.add_child(rotor)
	_bench(scene)
	_update_world()

func _bench(stage:Node3D) -> void:
	# Dark baked service-wall silhouettes separate the subject from the empty viewport.
	Props.mesh(stage,Props.bevel_box(Vector3(10.7,4.38,.19),.07),Vector3(0,.64,-2.70),Color("#102631"),Vector3.ZERO,.06,.91)
	for n in range(6):
		var x:=-4.25+n*1.64
		Props.mesh(stage,Props.bevel_box(Vector3(1.58,2.81,.075),.055),Vector3(x,.27,-2.58),Color("#152e3a"),Vector3.ZERO,.05,.90)
		if n in [0,1,4,5]:
			for j in range(5):
				var s:=BoxMesh.new()
				s.size=Vector3(.68,.026,.04)
				Props.mesh(stage,s,Vector3(x+.13,.49-j*.13,-2.512),Color("#29414b"),Vector3.ZERO,0.0,.91)
				if j in [0,3]:
					var led:=BoxMesh.new()
					led.size=Vector3(.043,.026,.048)
					Props.mesh(stage,led,Vector3(x+.57,.49-j*.13,-2.500),Color("#42766d"),Vector3.ZERO,.04,.6,.09)
	# Silver optical rail with replaceable ceramic ring. Shelf never rotates with the object.
	Props.mesh(stage,Props.bevel_box(Vector3(8.3,.21,5.6),.08),Vector3(0,-1.18,0),Color("#253f49"),Vector3.ZERO,.26,.61)
	for x in [-3.6,3.6]:
		Props.mesh(stage,Props.bevel_box(Vector3(.23,.13,4.4),.043),Vector3(x,-1.02,0),Color("#60707a"),Vector3.ZERO,.37,.47)
	for i in range(17):
		var x:=-3.20+.39*i
		var z:=1.88 if i%4==0 else 1.93
		var col:=Color("#b89c68") if i%4==0 else Color("#547275")
		var gouge:=BoxMesh.new()
		gouge.size=Vector3(.025,.012,.105 if i%4==0 else .041)
		Props.mesh(stage,gouge,Vector3(x,-1.069,z),col,Vector3.ZERO,0.0,.78)
	var soft_pad:=CylinderMesh.new()
	soft_pad.radial_segments=36
	soft_pad.rings=1
	soft_pad.top_radius=.89
	soft_pad.bottom_radius=.89
	soft_pad.height=.005
	var deck:=CylinderMesh.new()
	deck.radial_segments=48
	deck.rings=1
	deck.top_radius=1.53
	deck.bottom_radius=1.61
	deck.height=.18
	Props.mesh(stage,deck,Vector3(0,-1.03,0),Color("#192d3a"),Vector3.ZERO,.33,.57)
	Props.mesh(stage,soft_pad,Vector3(0,-.937,0),Color("#101c26"),Vector3.ZERO,.025,.89)
	var ring:=TorusMesh.new()
	ring.inner_radius=1.40
	ring.outer_radius=1.45
	ring.rings=48
	ring.ring_segments=8
	Props.mesh(stage,ring,Vector3(0,-.934,0),Color("#77cdb2"),Vector3.ZERO,.18,.44,.34)
	for i in range(18):
		var tick:=BoxMesh.new()
		tick.size=Vector3(.033,.019,.118)
		var a:=i*TAU/18.0
		Props.mesh(stage,tick,Vector3(1.33*sin(a),-.931,1.33*cos(a)),Color("#5c9a8c"),Vector3(0,rad_to_deg(a),0),.24,.58)
	for x in [-1.78,1.78]:
		Props.mesh(stage,Props.bevel_box(Vector3(.46,.199,.52),.043),Vector3(x,-.983,.357),Color("#6e7e89"),Vector3.ZERO,.51,.46)
		Props.mesh(stage,Props.bevel_box(Vector3(.25,.031,.262),.011),Vector3(x,-.872,.357),Color("#e4bd79"),Vector3.ZERO,.24,.31,.25)

func _resized() -> void:
	if not is_instance_valid(arena) or not is_instance_valid(board): return
	# Cap the independent 3D pass even for a 4K window or enlarged accessibility overlay.
	var factor:=minf(1.0,640.0/maxf(2.0,board.size.x))
	var width:=clampi(roundi(board.size.x*factor),64,640)
	var height:=clampi(roundi(board.size.y*factor),64,410)
	arena.size=Vector2i(width,height)
	_update_world.call_deferred()

func _visibility() -> void:
	if not is_instance_valid(arena): return
	arena.render_target_update_mode=SubViewport.UPDATE_ONCE if is_visible_in_tree() else SubViewport.UPDATE_DISABLED

func _public_item(input:Dictionary) -> Dictionary:
	if input.is_empty() or str(input.get("def","")).is_empty(): return {}
	var known:bool=bool(input.get("known",false))
	var scanned:bool=bool(input.get("scanned",false))
	var view:= {
		"uid":str(input.get("uid","")), "def":str(input["def"]),
		"name":str(input.get("name","未命名货物")), "category":str(input.get("category","")),
		"known":known, "scanned":scanned, "hint":str(input.get("hint","")) if known else "",
		"condition":str(input.get("condition","")) if known else "",
		"authenticity":str(input.get("authenticity","")) if scanned else "",
		"value":int(input.get("value",0)) if scanned else 0,
		"w":clampi(int(input.get("w",1)),1,8), "h":clampi(int(input.get("h",1)),1,8)
	}
	return view

func present(item_view:Dictionary,fixture:=false) -> void:
	var incoming:=_public_item(item_view)
	_test_mode=fixture
	if not is_instance_valid(rotor):
		public_view=incoming
		return
	var uid:=str(incoming.get("uid",""))
	var id:=str(incoming.get("def",""))
	var changed:=(_prop_id!=id or _prop_uid!=uid)
	public_view=incoming
	if changed:
		_prop_id=id; _prop_uid=uid
		if is_instance_valid(prop):
			rotor.remove_child(prop)
			prop.queue_free()
		prop=null
		hotspots.clear()
		current_part=-1
		if not public_view.is_empty():
			var sculptor:=Props.new()
			prop=sculptor.make(id)
			rotor.add_child(prop)
			_normalize(id)
		yaw=INITIAL_YAW
		pitch=INITIAL_PITCH
		zoom=1.0
		zoom_btn.text=_copy("bench.zoom","放大")
	_refresh_readouts()
	_update_world()

func _normalize(id:String) -> void:
	var model_bounds:=AABB()
	var seeded:=false
	for n in prop.get_children():
		if not n is MeshInstance3D or not n.mesh: continue
		var bb:AABB=n.transform*n.get_aabb()
		model_bounds=model_bounds.merge(bb) if seeded else bb
		seeded=true
	if not seeded: return
	var scale_by:=2.02/maxf(maxf(model_bounds.size.x,model_bounds.size.y),model_bounds.size.z)
	prop.position=-model_bounds.get_center()*scale_by+Vector3(0,.04,0)
	prop.scale=Vector3.ONE*scale_by
	var b:=model_bounds.size*scale_by
	var points: Array[Vector3]=[
		Vector3(-.37*b.x,.22*b.y,.40*b.z),
		Vector3(.40*b.x,-.14*b.y,.29*b.z),
		Vector3(-.09*b.x,.08*b.y,-.49*b.z)
	]
	var words: Array[String]=["外壳和饰面", "接合处与触点", "背面厂记"]
	match id:
		"memory_tape": words=["左盘和潮痕", "封条与压舌", "背部批号"]
		"bottled_water","rain_bell","mist_lens": words=["光学读窗", "封口环", "容器底纹"]
		"wire_spool","restored_reel": words=["卷芯与护缘", "导线与卷轴", "返修喷记"]
		"ration_pack","dawn_bento","pear_jelly": words=["正面包装标签", "封口与印色", "批次与称标"]
		"dock_pass","last_ticket","star_chart": words=["正面票纹", "防拆纸口", "背面印记"]
		"relay_chip","signal_lamp","choir_radio","line_harness": words=["正面指示区", "接线与外壳", "检修面"]
		"sun_pear","moon_seed": words=["品相与水纹", "果梗与蒂痕", "另一侧擦伤"]
	for j in range(3):
		var norm: Vector3=[Vector3(-.17,.16,1).normalized(),Vector3(.81,-.03,.59).normalized(),Vector3.BACK*-1][j]
		hotspots.append({"id":PART_IDS[j],"position":points[j],"normal":norm,"name":words[j]})

func set_actions_available(enabled:bool, current_scan_cost:=4, evidence_enabled:=true) -> void:
	allow_requests=enabled
	allow_evidence=evidence_enabled
	scan_cost=maxi(0,current_scan_cost)
	if is_instance_valid(scan_btn): _refresh_readouts()

func _request_inspect() -> void:
	if allow_requests and not public_view.is_empty() and not public_view.known and not str(public_view.uid).is_empty():
		inspect_requested.emit(public_view.uid)

func _request_scan() -> void:
	if allow_requests and not public_view.is_empty() and not public_view.scanned and not str(public_view.uid).is_empty():
		scan_requested.emit(public_view.uid)

func _refresh_readouts() -> void:
	var empty:=public_view.is_empty()
	heading.text=_copy("bench.title_empty","鉴定工位") if empty else (presentation.item(str(public_view.def),str(public_view.name)) if presentation else str(public_view.name))
	heading.tooltip_text=heading.text
	light_btn.disabled=empty
	zoom_btn.disabled=empty
	close_btn.disabled=empty
	for button in controls: button.disabled=empty or not allow_evidence
	scan_btn.text=_copy("bench.scan","扫描 {cost}",{"cost":scan_cost})
	inspect_btn.disabled=empty or not allow_requests or public_view.known
	scan_btn.disabled=empty or not allow_requests or public_view.scanned
	if empty:
		meta.text=_copy("bench.none","无样件")
		description.text=_copy("bench.choose_item","选择台上货物或仓格存货，把样件送入工位。")
		return
	meta.text=_copy("bench.geometry","{w}×{h} 格 · {light}",{"w":public_view.w,"h":public_view.h,"light":_light_copy()})
	var leading:=""
	if current_part>=0 and current_part<hotspots.size():
		leading=(_part_copy(current_part) if presentation and presentation.is_english() and public_view.def=="memory_tape" else str(hotspots[current_part].name))+": "
	var condition_at:=str(public_view.get("condition","外观未验"))
	if condition_at.is_empty():condition_at="外观未验"
	var hint_at:=str(public_view.get("hint",""))
	if presentation:
		condition_at=presentation.condition(condition_at)
		hint_at=presentation.hint(hint_at)
	if public_view.scanned:
		var authenticity:=str(public_view.authenticity)
		if presentation: authenticity=presentation.authenticity(authenticity)
		description.text=leading+_copy("bench.stat_scanned","{auth} · {condition} · 参考价 {value} 信用点",{"auth":authenticity,"condition":condition_at,"value":public_view.value})
		if not hint_at.is_empty():description.text+="\n"+hint_at
	elif public_view.known:
		description.text=leading+_copy("bench.stat_unscanned","{condition} · {hint}",{"condition":condition_at,"hint":hint_at})+"\n"+_copy("bench.wait_scan","真伪与估值尚未扫描。")
	elif current_part>=0:
		description.text=leading+_copy("bench.surface_only","这里可做外观比对。未查验，不推断真伪。")
	else:
		description.text=_copy("bench.start","查看外壳、接合与背标。查验前不显示货况。滚轮或「放大」可贴近观察。")

func cycle_light() -> void:
	light_mode=(light_mode+1)%3
	light_btn.text=_light_copy()
	_refresh_readouts()
	_update_world()

func _zoom_loupe() -> void:
	zoom=1.60 if zoom<1.57 else 1.0
	zoom_btn.text=_copy("bench.zoom_out","缩回") if zoom>1.1 else _copy("bench.zoom","放大")
	_update_world()

func set_magnification(amount:float) -> void:
	zoom=clampf(amount,.79,1.82)
	zoom_btn.text=_copy("bench.zoom_out","缩回") if zoom>1.1 else _copy("bench.zoom","放大")
	_update_world()

func orbit(yaw_delta:float,pitch_delta:float) -> void:
	yaw=wrapf(yaw+yaw_delta,-180.0,180.0)
	pitch=clampf(pitch+pitch_delta,-76.0,76.0)
	_update_world()

func reset_view() -> void:
	yaw=INITIAL_YAW
	pitch=INITIAL_PITCH
	zoom=1.0
	zoom_btn.text=_copy("bench.zoom","放大")
	_update_world()

func focus_evidence(id:String) -> bool:
	var n:=PART_IDS.find(id)
	if n<0 or n>=hotspots.size(): return false
	_pick_part(n,true)
	return true

func _pick_part(i:int,rotate_:bool) -> void:
	if not allow_evidence or i<0 or i>=hotspots.size(): return
	current_part=i
	if rotate_:
		yaw=[-12.0,-58.0,174.0][i]
		pitch=[2.0,-12.0,8.0][i]
		_update_world()
	_refresh_readouts()
	evidence_selected.emit(PART_IDS[i])

func _update_world() -> void:
	if not is_instance_valid(arena) or not is_instance_valid(rotor): return
	rotor.rotation_degrees=Vector3(pitch,yaw,0)
	var aspect:=float(arena.size.x)/maxf(1,arena.size.y)
	camera.size=maxf(2.95,2.58/aspect)/zoom
	if is_instance_valid(rig_mark): rig_mark.text="TIDAL LENS    %.2f×"%zoom
	var key_colors: Array[Color]=[Color("#ffe0c6"),Color("#a5ddff"),Color("#ffe1c8")]
	var rim_colors: Array[Color]=[Color("#83ffee"),Color("#bfcafb"),Color("#82787f")]
	var key_energy: Array[float]=[1.47,1.65,.70]
	var rim_energy: Array[float]=[1.38,1.02,.58]
	key_light.light_color=key_colors[light_mode]
	key_light.light_energy=key_energy[light_mode]
	edge_light.light_color=rim_colors[light_mode]
	edge_light.light_energy=rim_energy[light_mode]
	accent.light_energy=4.40 if light_mode==2 else 0.0
	_place_markers()
	if is_instance_valid(reticle): reticle.queue_redraw()
	if is_visible_in_tree():
		arena.render_target_update_mode=SubViewport.UPDATE_ONCE

func _draw_reticle() -> void:
	var width:=reticle.size.x
	var height:=reticle.size.y
	if width<100 or height<90: return
	var trace:=Color("#67b6a042")
	var rim:=Color("#95c7a970")
	for x in [7.0,width-7.0]:
		var inward:=1.0 if x<width*.5 else -1.0
		for y in [22.0,height-22.0]:
			var up:=1.0 if y<height*.5 else -1.0
			reticle.draw_line(Vector2(x,y),Vector2(x+inward*19.0,y),rim,1.0)
			reticle.draw_line(Vector2(x,y),Vector2(x,y+up*10.0),rim,1.0)
		for i in range(8):
			var y:=height*.27+(height*.063*i)
			reticle.draw_line(Vector2(x,y),Vector2(x+inward*(9.0 if i%3==0 else 4.0),y),trace,1.0)
	if not public_view.is_empty():
		var mid:=Vector2(width*.5,height*.48)
		for x in [-1.0,1.0]:
			reticle.draw_line(mid+Vector2(x*62.0,0),mid+Vector2(x*74.0,0),trace,1.0)
			reticle.draw_line(mid+Vector2(0,x*66.0),mid+Vector2(0,x*73.0),trace,1.0)

func _place_markers() -> void:
	for i in range(marker_buttons.size()):
		var b:=marker_buttons[i]
		if i>=hotspots.size() or not allow_evidence:
			b.hide()
			continue
		var mark:Dictionary=hotspots[i]
		var pt:Vector3=rotor.to_global(mark.position)
		var normal:Vector3=rotor.global_basis*Vector3(mark.normal)
		var facing:float=(camera.global_position-pt).normalized().dot(normal)
		if camera.is_position_behind(pt) or facing<.32:
			b.hide()
			continue
		var co:=camera.unproject_position(pt)*board.size/Vector2(arena.size)
		if not Rect2(Vector2(13,21),board.size-Vector2(26,32)).has_point(co):
			b.hide()
			continue
		b.position=co-Vector2(14,11)
		b.tooltip_text=mark.name
		b.modulate=Color(1,1,1,.92) if current_part==i else Color(.70,.92,.89,.80)
		b.show()

func _board_input(event:InputEvent) -> void:
	if public_view.is_empty(): return
	if event is InputEventMouseButton:
		if event.button_index==MOUSE_BUTTON_LEFT or event.button_index==MOUSE_BUTTON_MIDDLE:
			_dragging=event.pressed
			if _dragging: board.grab_focus()
			board.accept_event()
		elif event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
			set_magnification(zoom*(1.13 if event.button_index==MOUSE_BUTTON_WHEEL_UP else 1/1.13))
			board.accept_event()
	elif event is InputEventMouseMotion and _dragging:
		orbit(event.relative.x*.57,event.relative.y*.46)
		board.accept_event()
	elif event is InputEventKey and event.pressed:
		match event.keycode:
			KEY_LEFT: orbit(-10,0)
			KEY_RIGHT: orbit(10,0)
			KEY_UP: orbit(0,-9)
			KEY_DOWN: orbit(0,9)
			KEY_EQUAL,KEY_PLUS,KEY_KP_ADD: set_magnification(zoom*1.13)
			KEY_MINUS,KEY_KP_SUBTRACT: set_magnification(zoom/1.13)
			KEY_HOME: reset_view()
			KEY_1,KEY_2,KEY_3: _pick_part(event.keycode-KEY_1,true)
			_: return
		board.accept_event()

func inspect_state() -> Dictionary:
	var mesh_parts:=0
	if is_instance_valid(prop):
		for n in prop.get_children():
			if n is MeshInstance3D: mesh_parts+=1
	var exposed: Array[String]=[]
	for i in range(marker_buttons.size()):
		if marker_buttons[i].visible: exposed.append(PART_IDS[i])
	return {"id":_prop_id,"uid":_prop_uid,"mesh_parts":mesh_parts,"yaw":yaw,"pitch":pitch,"zoom":zoom,
		"light":light_mode,"visible_markers":exposed,"selected":PART_IDS[current_part] if current_part>=0 else "",
		"viewport":str(arena.size) if is_instance_valid(arena) else "", "description":description.text if is_instance_valid(description) else ""}
