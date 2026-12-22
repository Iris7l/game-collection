extends Control
## Disconnected = invisible. This is neither a Core nor a main input listener.
const EXTENT := Vector2(248, 224)
const LINER := Rect2(52, 114, 144, 66)
const CLASP := Rect2(207, 10, 36, 26)
const SHAPE := Vector2i(4, 3)
const STEP := Vector2(36, 22)
const METAL := Color("#26383c")
const PAPER := Color("#fbdfad")
const EDGE := Color("#97bfaa")
const OK_TINT := Color(0.42, 0.82, 0.70, 0.36)
const NO_TINT := Color(0.84, 0.43, 0.33, 0.49)

@export var shell: Texture2D
@export var lettering: Font
var _reader: Callable
var _command: Callable
var _stock_target: Callable
var _catalog_visual: Callable
var cold_shell:=false
var _box_uid := ""
var _lang := "zh"
var _authority: Dictionary = {}
var _grip: Dictionary = {}
var _clasp_down := false
var _eat_left_release := false
var _at := Vector2(-1000, -1000)
var _refused := false
var _host_note := ""
var _host_note_bad := false
var _busy := false
var _epoch := 0

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	focus_mode = Control.FOCUS_NONE
	size = EXTENT
	hide()

## Future host calls only after Core issues a token and this corner owns input.
func connect_open_case(box_uid: String, read_now: Callable, send_exact: Callable, real_stock_slot: Callable, read_art: Callable = Callable(), lang: String = "zh") -> bool:
	disconnect_view()
	if box_uid.is_empty() or shell == null or not read_now.is_valid() or not send_exact.is_valid() or not real_stock_slot.is_valid():
		return false
	_reader = read_now
	_command = send_exact
	_stock_target = real_stock_slot
	_catalog_visual = read_art
	_box_uid = box_uid
	_lang = "en" if lang.begins_with("en") else "zh"
	return refresh_from_host()

func disconnect_view() -> void:
	_epoch += 1
	cancel_pointer()
	_authority.clear()
	_grip.clear()
	_clasp_down = false
	_box_uid = ""
	_reader = Callable()
	_command = Callable()
	_stock_target = Callable()
	_catalog_visual = Callable()
	_refused = false
	_host_note = ""
	_host_note_bad = false
	_at = Vector2(-1000, -1000)
	hide()
	queue_redraw()

func refresh_from_host() -> bool:
	if _box_uid.is_empty() or not _reader.is_valid() or not _command.is_valid() or not _stock_target.is_valid():
		disconnect_view()
		return false
	var fresh: Dictionary = _from_projection(_reader.call(), _box_uid)
	if fresh.is_empty():
		disconnect_view()
		return false
	if not _authority.is_empty() and (fresh.token != _authority.token or fresh.rev != _authority.rev):
		# A different token is a different opening. It must be bound explicitly.
		if fresh.token != _authority.token:
			disconnect_view()
			return false
		cancel_pointer()
		_refused = false
	_authority = fresh
	show()
	queue_redraw()
	return true

## The sole host routes each event here once, before ordinary handlers.
## 'point' is LOCAL. The outer-slot reader receives a viewport-space point.
func route_pointer(event: InputEvent, point: Vector2) -> bool:
	# A retiring panel still owns its cancelled grip's next left release.
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and _eat_left_release:
		_eat_left_release = false
		if not event.pressed:
			return true
	if not visible:
		return false
	var here: bool = Rect2(Vector2.ZERO, EXTENT).has_point(point)
	var had_capture: bool = not _grip.is_empty() or _clasp_down
	if not refresh_from_host():
		if had_capture and event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and not event.pressed:
			_eat_left_release = false
		return here or had_capture
	if had_capture and _grip.is_empty() and not _clasp_down:
		if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and not event.pressed:
			_eat_left_release = false
		return true # no late release into a newly drawn ordinary trading mat
	_at = point
	if event is InputEventMouseMotion:
		queue_redraw()
		return here or had_capture
	if not event is InputEventMouseButton:
		return false
	if event.button_index == MOUSE_BUTTON_RIGHT and event.pressed and (here or had_capture):
		cancel_pointer()
		return true
	if event.button_index != MOUSE_BUTTON_LEFT:
		return here or had_capture
	if event.pressed:
		if not here:
			return had_capture
		if _grip.is_empty():
			_clasp_down = CLASP.has_point(point)
			var row: Dictionary = _row_at(_cell(point))
			if not row.is_empty():
				_grip = _bound_grip("portable_take", row.uid, Vector2i(row.w,row.h), row.turn, _cell(point) - Vector2i(row.x,row.y))
				_refused = false
				queue_redraw()
		return true
	if not _grip.is_empty():
		var drag: Dictionary = _grip.duplicate()
		_grip.clear()
		queue_redraw()
		if drag.token != _authority.token or drag.rev != _authority.rev:
			return true
		if drag.op == "portable_put":
			if LINER.has_point(point):
				var cell: Vector2i = _cell(point) - (drag.offset as Vector2i)
				_send("portable_put", str(drag.uid), {"x":cell.x, "y":cell.y, "turn":int(drag.turn)})
			return true
		if not here:
			var dest: Variant = _stock_target.call(get_global_transform_with_canvas() * point, drag.offset, drag.turn)
			if _outer_slot(dest):
				_send("portable_take", str(drag.uid), {"bay":int(dest.bay), "x":int(dest.x), "y":int(dest.y), "turn":int(drag.turn)})
		return true
	var close: bool = _clasp_down and CLASP.has_point(point)
	_clasp_down = false
	if close:
		_send("portable_close")
	return here or had_capture

## Hand off an already-held, genuine stock UID when that drag enters this view.
## Footprint and grab offset affect only the drawing/anchor, not authorization.
func begin_stock_grip(uid: String, footprint: Vector2i, turn: int, source_cell_offset: Vector2i) -> bool:
	if not visible or not refresh_from_host() or not _grip.is_empty() or _clasp_down or uid.is_empty() or uid == _box_uid:
		return false
	if turn < 0 or turn > 3 or footprint.x < 1 or footprint.y < 1 or footprint.x > 8 or footprint.y > 4:
		return false
	if source_cell_offset.x < 0 or source_cell_offset.y < 0 or source_cell_offset.x >= footprint.x or source_cell_offset.y >= footprint.y:
		return false
	for row in _authority.cells:
		if row.uid == uid:
			return false
	_eat_left_release = false
	_grip = _bound_grip("portable_put", uid, footprint, turn, source_cell_offset)
	_refused = false
	queue_redraw()
	return true

## The original F5 route reports the actual save result in this corner.
func set_host_feedback(line: String,bad: bool) -> void:
	_host_note = line
	_host_note_bad = bad
	queue_redraw()

func has_local_grip() -> bool:
	return not _grip.is_empty()

func cancel_pointer() -> void:
	if not _grip.is_empty() or _clasp_down:
		_eat_left_release = true
	_grip.clear()
	_clasp_down = false
	queue_redraw()

## First Escape cancels a hold only; another may request closing the same box.
func escape_or_close() -> bool:
	if not visible or not refresh_from_host():
		return false
	if not _grip.is_empty() or _clasp_down:
		cancel_pointer()
	else:
		_send("portable_close")
	return true

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_WINDOW_FOCUS_OUT:
		disconnect_view()

func _send(op: String, uid: String = "", slot: Dictionary = {}) -> void:
	if _busy or _authority.is_empty() or not _command.is_valid():
		return
	var epoch_now: int = _epoch
	var args: Dictionary = {"rev":_authority.rev,"box_uid":_box_uid,"token":_authority.token}
	if op == "portable_put" or op == "portable_take":
		args.uid = uid
		args.slot = slot.duplicate()
	elif op != "portable_close":
		return
	_host_note = ""
	_host_note_bad = false
	_busy = true
	var result: Variant = _command.call(op,args)
	_busy = false
	if epoch_now != _epoch:
		return
	if refresh_from_host() and result is Dictionary and result.get("ok", false) == false:
		_refused = true
		queue_redraw()

func _bound_grip(op: String, uid: String, span: Vector2i, turn: int, offset: Vector2i) -> Dictionary:
	return {"op":op,"uid":uid,"size":span,"turn":turn,"offset":offset,"rev":_authority.rev,"token":_authority.token}

static func _int(v: Variant, lo: int, hi: int) -> bool:
	return (v is int or v is float) and is_finite(float(v)) and floorf(float(v)) == float(v) and v >= lo and v <= hi

static func _outer_slot(v: Variant) -> bool:
	return v is Dictionary and _int(v.get("bay"),0,31) and _int(v.get("x"),0,7) and _int(v.get("y"),0,3)

static func _from_projection(raw: Variant, box_uid: String) -> Dictionary:
	if not raw is Dictionary or not _int(raw.get("rev"),0,2147483647):
		return {}
	var group: Variant = raw.get("portable_case")
	if not group is Dictionary or group.get("width",0) != SHAPE.x or group.get("height",0) != SHAPE.y:
		return {}
	var active: Variant = group.get("active")
	var boxes: Variant = group.get("boxes")
	if not active is Dictionary or active.get("box_uid") != box_uid or not active.get("token") is int or not _int(active.token,1,2147483647) or not boxes is Array:
		return {}
	var owner_count := 0
	var loaded := -1
	for one in boxes:
		if one is Dictionary and one.get("uid") == box_uid and _int(one.get("loaded"),0,12):
			owner_count += 1
			loaded = int(one.loaded)
	if owner_count != 1 or not active.get("cells") is Array or loaded != active.cells.size():
		return {}
	var cells: Array[Dictionary] = []
	var seen: Dictionary = {}
	var occupancy: Dictionary = {}
	for row in active.cells:
		if not row is Dictionary or not row.get("uid") is String or row.uid.is_empty() or row.uid == box_uid or seen.has(row.uid):
			return {}
		if not row.get("def") is String or row.def.is_empty() or row.def in ["cargo_case","insulated_case"]:
			return {}
		if not _int(row.get("x"),0,3) or not _int(row.get("y"),0,2) or not _int(row.get("w"),1,4) or not _int(row.get("h"),1,3) or not _int(row.get("turn"),0,3):
			return {}
		var bounds := Rect2i(int(row.x),int(row.y),int(row.w),int(row.h))
		if bounds.end.x > SHAPE.x or bounds.end.y > SHAPE.y:
			return {}
		for y in range(bounds.position.y,bounds.end.y):
			for x in range(bounds.position.x,bounds.end.x):
				var cell := Vector2i(x,y)
				if occupancy.has(cell):
					return {}
				occupancy[cell] = true
		seen[row.uid] = true
		cells.append({"uid":str(row.uid),"def":str(row.def),"x":bounds.position.x,"y":bounds.position.y,"w":bounds.size.x,"h":bounds.size.y,"turn":int(row.turn)})
	return {"rev":int(raw.rev),"token":int(active.token),"cells":cells}

func _cell(point: Vector2) -> Vector2i:
	if not LINER.has_point(point):
		return Vector2i(-1,-1)
	var q: Vector2 = (point - LINER.position) / STEP
	return Vector2i(floori(q.x),floori(q.y))

func _row_at(cell: Vector2i) -> Dictionary:
	for row in _authority.get("cells",[]):
		if Rect2i(row.x,row.y,row.w,row.h).has_point(cell):
			return row
	return {}

func _txt(zh: String, en: String) -> String:
	return en if _lang == "en" else zh


const BENCH_CASE_OPEN_ART:="res://assets/environments/store_skin/single_bench/cargo-case-open-shell.svg"
const BENCH_CASE_FLOOR_ART:="res://assets/environments/store_skin/single_bench/cargo-case-empty-4x3-floor.svg"
const BENCH_CASE_SHELL_DRAW:=Rect2(22,79.16666666666667,204,117.33333333333333)
var _bench_case_art_checked:bool=false
var _bench_case_shell:Texture2D
var _bench_case_floor:Texture2D

func _draw_bench_case_skins()->void:
	if _box_uid.is_empty() or _authority.is_empty() or not visible:return
	if not _bench_case_art_checked:
		_bench_case_art_checked=true
		if ResourceLoader.exists(BENCH_CASE_OPEN_ART,"Texture2D") and ResourceLoader.exists(BENCH_CASE_FLOOR_ART,"Texture2D"):
			var shell_tex:=ResourceLoader.load(BENCH_CASE_OPEN_ART,"Texture2D") as Texture2D
			var floor_tex:=ResourceLoader.load(BENCH_CASE_FLOOR_ART,"Texture2D") as Texture2D
			if shell_tex!=null and floor_tex!=null and shell_tex.get_size()==Vector2(272,256) and floor_tex.get_size()==Vector2(192,144):
				_bench_case_shell=shell_tex
				_bench_case_floor=floor_tex
	if _bench_case_shell==null or _bench_case_floor==null:return
	# Draw only; header, clasp, real grid and placed goods draw above both.
	draw_texture_rect(_bench_case_shell,BENCH_CASE_SHELL_DRAW,false)
	draw_texture_rect(_bench_case_floor,LINER,false)


func _draw() -> void:
	if _authority.is_empty() or shell == null:
		return
	var f: Font = lettering if lettering != null else get_theme_default_font()
	if f == null:
		return
	draw_texture_rect(shell,Rect2(Vector2.ZERO,EXTENT),false)
	_draw_bench_case_skins()
	draw_rect(Rect2(7,9,195,24),Color("#304040"))
	draw_string(f,Vector2(12,25),(_txt("保温箱 · 食品 / 种荚 / 饲料","Food · pods · feed") if cold_shell else _txt("折叠货匣  ·  开盖","Foldflat crate · open")),HORIZONTAL_ALIGNMENT_LEFT,185,13,PAPER)
	draw_rect(CLASP,METAL)
	draw_rect(CLASP,EDGE,false,1.0)
	draw_string(f,CLASP.position+Vector2(5,18),_txt("扣盖","Close"),HORIZONTAL_ALIGNMENT_LEFT,29,11,PAPER)
	for y in range(SHAPE.y):
		for x in range(SHAPE.x):
			var r := Rect2(LINER.position+Vector2(x,y)*STEP,STEP).grow(-1.0)
			draw_rect(r,Color(0.05,0.12,0.11,0.3))
			draw_rect(r,Color(0.67,0.79,0.66,0.76),false,1.0)
	for row in _authority.cells:
		var slot := Rect2(LINER.position+Vector2(row.x,row.y)*STEP,Vector2(row.w,row.h)*STEP).grow(-2.0)
		draw_rect(slot,METAL)
		draw_rect(slot,EDGE,false,1.0)
		var visual: Variant = _catalog_visual.call(row.def) if _catalog_visual.is_valid() else null
		var title: String = str(row.uid).right(5)
		if visual is Dictionary:
			if visual.get("image") is Texture2D:
				var icon: Texture2D = visual.image
				var extent: Vector2 = icon.get_size()
				if extent.x > 0 and extent.y > 0:
					if int(row.turn) % 2 == 1:
						extent = Vector2(extent.y,extent.x)
					var available: Vector2 = slot.size - Vector2(4,4)
					var k: float = minf(available.x/extent.x,available.y/extent.y)
					var icon_size: Vector2 = icon.get_size()*k
					draw_set_transform(slot.get_center(),float(row.turn)*PI*0.5)
					draw_texture_rect(icon,Rect2(-icon_size*0.5,icon_size),false)
					draw_set_transform(Vector2.ZERO)
					continue
			var caption: Variant = visual.get("label")
			if caption is String and not caption.is_empty():
				title = caption.substr(0,16)
		draw_string(f,slot.position+Vector2(2,13),title,HORIZONTAL_ALIGNMENT_LEFT,slot.size.x-3.0,9,PAPER)
	if _grip.get("op") == "portable_put" and LINER.has_point(_at):
		var anchor: Vector2i = _cell(_at) - (_grip.offset as Vector2i)
		var footprint := Rect2i(anchor,_grip.size)
		var fit: bool = Rect2i(Vector2i.ZERO,SHAPE).encloses(footprint)
		for row in _authority.cells:
			if footprint.intersects(Rect2i(row.x,row.y,row.w,row.h)):
				fit = false
		var ghost: Rect2i = footprint.intersection(Rect2i(Vector2i.ZERO,SHAPE))
		if ghost.has_area():
			draw_rect(Rect2(LINER.position+Vector2(ghost.position)*STEP,Vector2(ghost.size)*STEP).grow(-1.0),OK_TINT if fit else NO_TINT)
	if _grip.get("op") == "portable_take":
		for row in _authority.cells:
			if row.uid == _grip.uid:
				draw_rect(Rect2(LINER.position+Vector2(row.x,row.y)*STEP,Vector2(row.w,row.h)*STEP).grow(-2.0),EDGE,false,2.0)
	var hint: String = _txt("拖到空格 · 不会自动放置","Drag to a free slot; no auto-fit")
	if not _grip.is_empty():
		hint = _txt("松手才提交 · 右键取消","Release to submit · Right click cancels")
	elif _refused:
		hint = _txt("未移动 · 原物仍在原处","Not moved · Item kept in place")
	if not _host_note.is_empty():
		hint = _host_note
	draw_rect(Rect2(12,197,224,21),Color("#243438"))
	draw_string(f,Vector2(19,212),hint,HORIZONTAL_ALIGNMENT_LEFT,209,11,Color("#ffd4bb") if _host_note_bad else PAPER)
