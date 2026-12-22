extends RefCounted
## Pure single-grid geometry. All changes are returned, never applied to caller data.
## Stored w/h are oriented dimensions; rot is a quarter-turn modulo four (legacy default 0).

static func _integer(v: Variant) -> bool:
	return v is int or (v is float and is_finite(v) and absf(v) < 9007199254740992.0 and floor(v) == v)

static func _dimensions(w: int, h: int) -> bool:
	return w > 0 and h > 0 and w <= 256 and h <= 256

static func _shape(item: Dictionary) -> bool:
	if not item.get("uid") is String or String(item.uid).is_empty():
		return false
	if not _integer(item.get("w")) or not _integer(item.get("h")):
		return false
	if not _dimensions(int(item.w), int(item.h)):
		return false
	var orientation: Variant = item.get("rot", 0)
	return _integer(orientation) and int(orientation) >= 0 and int(orientation) <= 3

static func _position(item: Dictionary, columns: int, rows: int) -> bool:
	if not _shape(item) or not _integer(item.get("x")) or not _integer(item.get("y")):
		return false
	var x: int = int(item.x)
	var y: int = int(item.y)
	return x >= 0 and y >= 0 and x <= columns - int(item.w) and y <= rows - int(item.h)

static func _rect(item: Dictionary) -> Rect2i:
	return Rect2i(int(item.x), int(item.y), int(item.w), int(item.h))

static func _error(code: String) -> Dictionary:
	return {"ok": false, "code": code}

## A new or relocated item may have unset incumbent x/y. Only the candidate rectangle can move.
static func fit(items: Array, item: Dictionary, x: int, y: int, columns: int, rows: int) -> bool:
	if not _dimensions(columns, rows) or not _shape(item):
		return false
	var w: int = int(item.w)
	var h: int = int(item.h)
	if x < 0 or y < 0 or x > columns - w or y > rows - h:
		return false
	var target := Rect2i(x, y, w, h)
	var known: Dictionary = {}
	for source in items:
		if not source is Dictionary or not _position(source, columns, rows):
			return false
		if known.has(source.uid):
			return false
		known[source.uid] = true
		if source.uid != item.uid and target.intersects(_rect(source)):
			return false
	return true

static func first_fit(items: Array, item: Dictionary, columns: int, rows: int) -> Vector2i:
	if not _dimensions(columns, rows) or not _shape(item):
		return Vector2i(-1, -1)
	for y in range(rows - int(item.h) + 1):
		for x in range(columns - int(item.w) + 1):
			if fit(items, item, x, y, columns, rows):
				return Vector2i(x, y)
	return Vector2i(-1, -1)

## Collect all changes before testing occupancy. Supports swaps with no transient collisions.
## moves: [{"uid": "...", "x": 0, "y": 1, "turn": 1}]; omitted turn is zero.
static func plan(items: Array, moves: Array, columns: int, rows: int) -> Dictionary:
	if not _dimensions(columns, rows):
		return _error("INVALID_GRID")
	if moves.is_empty():
		return _error("EMPTY_SELECTION")
	var locations: Dictionary = {}
	for index in range(items.size()):
		var item: Variant = items[index]
		if not item is Dictionary or not _position(item, columns, rows) or locations.has(item.uid):
			return _error("INVALID_LAYOUT")
		locations[item.uid] = index
	var next: Array = items.duplicate(true)
	var edited: Dictionary = {}
	for d in moves:
		if not d is Dictionary or not d.get("uid") is String or not locations.has(d.uid):
			return _error("NO_ITEM")
		if edited.has(d.uid):
			return _error("DUPLICATE_SELECTION")
		var raw_turn: Variant = d.get("turn", 0)
		if not _integer(d.get("x")) or not _integer(d.get("y")) or not _integer(raw_turn):
			return _error("INVALID_SLOT")
		var q: int = int(raw_turn)
		if q < -3 or q > 3:
			return _error("INVALID_TURN")
		var item: Dictionary = next[locations[d.uid]]
		var clean_turn: int = posmod(q, 4)
		var original_w: int = int(item.w)
		var original_h: int = int(item.h)
		if clean_turn % 2 == 1:
			item.w = original_h
			item.h = original_w
		if clean_turn != 0:
			item.rot = posmod(int(item.get("rot", 0)) + clean_turn, 4)
		item.x = int(d.x)
		item.y = int(d.y)
		edited[d.uid] = true
	var occupancy: Dictionary = {}
	for item in next:
		if not _position(item, columns, rows):
			return _error("INVALID_SLOT")
		for y in range(int(item.y), int(item.y) + int(item.h)):
			for x in range(int(item.x), int(item.x) + int(item.w)):
				var key := Vector2i(x, y)
				if occupancy.has(key):
					return _error("OCCUPIED")
				occupancy[key] = item.uid
	return {"ok": true, "code": "GRID_PLANNED", "items": next}

## Rotate a selection by quarter turns around its current bounding-box top-left
## (or place the rotated selection at a supplied top-left). Selection order does not affect the layout.
static func rotate_group(items: Array, uids: Array, quarter_turns: int, columns: int, rows: int, destination: Variant = null) -> Dictionary:
	if not _dimensions(columns, rows):
		return _error("INVALID_GRID")
	if uids.is_empty():
		return _error("EMPTY_SELECTION")
	if quarter_turns < -3 or quarter_turns > 3 or quarter_turns == 0:
		return _error("INVALID_TURN")
	if destination != null and not destination is Vector2i:
		return _error("INVALID_SLOT")
	var selected: Dictionary = {}
	for uid in uids:
		if not uid is String or String(uid).is_empty():
			return _error("NO_ITEM")
		if selected.has(uid):
			return _error("DUPLICATE_SELECTION")
		selected[uid] = true
	var top_left := Vector2i(columns, rows)
	var bottom_right := Vector2i.ZERO
	var members: Array[Rect2i] = []
	var members_ids: Array[String] = []
	for v in items:
		if not v is Dictionary or not _position(v, columns, rows):
			return _error("INVALID_LAYOUT")
		if not selected.has(v.uid):
			continue
		var rect: Rect2i = _rect(v)
		top_left = Vector2i(mini(top_left.x, rect.position.x), mini(top_left.y, rect.position.y))
		bottom_right = Vector2i(maxi(bottom_right.x, rect.end.x), maxi(bottom_right.y, rect.end.y))
		members.append(rect)
		members_ids.append(v.uid)
	if members.size() != selected.size():
		return _error("NO_ITEM")
	var span: Vector2i = bottom_right - top_left
	var anchor: Vector2i = top_left if destination == null else destination
	if anchor.x < 0 or anchor.y < 0 or anchor.x >= columns or anchor.y >= rows:
		return _error("INVALID_SLOT")
	var delta: int = posmod(quarter_turns, 4)
	var moves: Array = []
	for idx in range(members.size()):
		var rect: Rect2i = members[idx]
		var p: Vector2i = rect.position - top_left
		var target: Vector2i
		match delta:
			1:
				target = Vector2i(span.y - p.y - rect.size.y, p.x)
			2:
				target = span - p - rect.size
			_:
				target = Vector2i(p.y, span.x - p.x - rect.size.x)
		target += anchor
		moves.append({"uid": members_ids[idx], "x": target.x, "y": target.y, "turn": delta})
	return plan(items, moves, columns, rows)

## An exact relative placement. No member may choose an alternate cell.
static func rigid_stock_plan(items:Array,uids:Array,turn:int,anchor:Vector2i,columns:int,rows:int)->Dictionary:
	if not _dimensions(columns,rows) or turn<0 or turn>3 or uids.size()<2 or uids.size()>16:return _error("GROUP_INVALID")
	var ids:Dictionary={}
	for uid in uids:
		if not uid is String or ids.has(uid):return _error("GROUP_INVALID")
		ids[uid]=true
	var bounds_lo:=Vector2i(columns,rows)
	var bounds_hi:=Vector2i.ZERO
	var found:Dictionary={}
	var fixed:Array=[]
	for item in items:
		if not item is Dictionary or not _position(item,columns,rows) or found.has(item.uid):return _error("GROUP_INVALID")
		found[item.uid]=item
		if not ids.has(item.uid):
			fixed.append(_rect(item))
			continue
		var a:=_rect(item)
		bounds_lo=Vector2i(mini(bounds_lo.x,a.position.x),mini(bounds_lo.y,a.position.y))
		bounds_hi=Vector2i(maxi(bounds_hi.x,a.end.x),maxi(bounds_hi.y,a.end.y))
	for uid in ids:
		if not found.has(uid):return _error("GROUP_INVALID")
	var span:=bounds_hi-bounds_lo
	var keys:Array=ids.keys()
	keys.sort()
	var moves:Array=[]
	var footprints:Array=[]
	var failure:=""
	var offender:=""
	for uid in keys:
		var source:Dictionary=found[uid]
		var rect:=_rect(source)
		var rel:=rect.position-bounds_lo
		var at:=rel
		match turn:
			1:at=Vector2i(span.y-rel.y-rect.size.y,rel.x)
			2:at=span-rel-rect.size
			3:at=Vector2i(rel.y,span.x-rel.x-rect.size.x)
		at+=anchor
		var dim:=rect.size if turn%2==0 else Vector2i(rect.size.y,rect.size.x)
		var target:=Rect2i(at,dim)
		footprints.append({"uid":uid,"x":at.x,"y":at.y,"w":dim.x,"h":dim.y,"rot":posmod(int(source.get("rot",0))+turn,4)})
		moves.append({"uid":uid,"x":at.x,"y":at.y,"turn":turn})
		if failure!="":continue
		if not Rect2i(0,0,columns,rows).encloses(target):
			failure="GROUP_BOUNDS"
			offender=uid
		elif fixed.any(func(other:Rect2i)->bool:return other.intersects(target)):
			failure="GROUP_OCCUPIED"
			offender=uid
	if failure!="":return {"ok":false,"code":failure,"blocked_uid":offender,"footprints":footprints}
	var layout:=plan(items,moves,columns,rows)
	if not layout.ok:return {"ok":false,"code":"GROUP_OCCUPIED","footprints":footprints}
	return {"ok":true,"code":"GROUP_PLANNED","footprints":footprints,"unchanged":turn==0 and anchor==bounds_lo}
