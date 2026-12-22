extends RefCounted
## PC2 — additive, own-shop portable storage. Loaded shells never transfer.
## Private data is a single optional custody bank; public projection is separate.
const BANK: String = "portable_case_v1"
const DEFINITION: String = "cargo_case"
const WIDTH: int = 4
const HEIGHT: int = 3
const MAX_ROOTS: int = 24
const ORDINARY: Array[String] = ["wire_spool", "line_harness", "ration_pack", "relay_chip", "brass_dial", "sun_pear"]

const COLD: Array[String] = ["sun_pear","pear_jelly","ration_pack","dawn_bento","moon_seed","nutrient_feed"]
static func accepts(s:Dictionary,root:String,sku:String)->bool:
	return sku in COLD if owned(s,root).get("def")=="insulated_case" else sku in ORDINARY

static func owned(s: Dictionary, uid: String) -> Dictionary:
	for row in s.get("items", []):
		if row is Dictionary and row.get("uid") == uid:
			return row
	return {}

static func stow_roots(s: Dictionary) -> Dictionary:
	var value: Variant = s.get(BANK)
	return value if value is Dictionary else {}

static func loaded(s: Dictionary, root: String) -> bool:
	return stow_roots(s).has(root)

static func contents(s: Dictionary, root: String) -> Dictionary:
	var payload: Variant = stow_roots(s).get(root)
	return payload if payload is Dictionary else {}

static func eligible_root(s: Dictionary, root: String) -> bool:
	var box: Dictionary = owned(s, root)
	return not box.is_empty() and box.get("def") in [DEFINITION,"insulated_case"] and box.get("w") == 2 and box.get("h") == 2 and not box.has("pile") and not box.get("reserved", false) and root not in s.get("display", [])

static func unavailable_item(s: Dictionary, item: Dictionary) -> bool:
	var uid: String = str(item.get("uid", ""))
	return uid.is_empty() or item.has("pile") or item.get("reserved", false) or uid in s.get("display", []) or item.has("amber_ticket") or item.has("wf1_source") or s.get("dry", {}).get("vessels", {}).has(uid) or s.get("dry", {}).get("filters", {}).has(uid) or _g22_title(s, uid)

static func _g22_title(s: Dictionary, uid: String) -> bool:
	for box in s.get("case_ledger", {}).get("boxes", {}).values():
		for child in box.get("children", []):
			if child.get("title_uid", "") == uid:
				return true
	return false

static func _n(v: Variant, lo: int, hi: int) -> bool:
	if not (v is int or v is float):
		return false
	return is_finite(float(v)) and floorf(float(v)) == float(v) and v >= lo and v <= hi

static func _uid(uid: Variant) -> bool:
	return uid is String and uid.length() == 8 and uid.begins_with("i") and uid.substr(1).is_valid_int() and uid.substr(1).to_int() > 0

static func _rect(held: Dictionary) -> Rect2i:
	var i: Dictionary = held.item
	return Rect2i(int(held.x), int(held.y), int(i.w), int(i.h))

static func _fit(rows: Dictionary, candidate: Dictionary) -> bool:
	var r: Rect2i = _rect(candidate)
	if r.position.x < 0 or r.position.y < 0 or r.end.x > WIDTH or r.end.y > HEIGHT:
		return false
	for row in rows.values():
		if r.intersects(_rect(row)):
			return false
	return true

## Correlate with Core._check_asset_titles, which additionally includes other
## actual custody domains and live guest originals. No two independent ledgers own a UID.
static func reserved_uids(s: Dictionary) -> Array:
	var out: Array = []
	for rows in stow_roots(s).values():
		if rows is Dictionary:
			out.append_array(rows.keys())
	return out

static func valid(s: Dictionary, item_validator: Callable) -> bool:
	if not s.has(BANK):
		return true
	var bank: Variant = s[BANK]
	if not bank is Dictionary or bank.is_empty() or bank.size() > MAX_ROOTS or not s.get("items") is Array or s.get("strict_day") != true:
		return false
	var seen: Dictionary = {}
	for i in s.items:
		if not i is Dictionary or not _uid(i.get("uid")) or seen.has(i.uid):
			return false
		seen[i.uid] = true
	for root in bank:
		var rows: Variant = bank[root]
		if not _uid(root) or not eligible_root(s, root) or not rows is Dictionary or rows.is_empty() or rows.size() > WIDTH * HEIGHT:
			return false
		var spaced: Dictionary = {}
		for uid in rows:
			var cell: Variant = rows[uid]
			if not _uid(uid) or seen.has(uid) or not cell is Dictionary or cell.size() != 3 or not _n(cell.get("x"), 0, WIDTH-1) or not _n(cell.get("y"), 0, HEIGHT-1):
				return false
			var i: Variant = cell.get("item")
			if not i is Dictionary or i.get("uid") != uid or not accepts(s,root,str(i.get("def",""))) or not item_validator.call(i):
				return false
			if i.x != -1 or i.y != -1 or int(i.get("bay",0)) != 0 or unavailable_item(s, i) or not _fit(spaced, cell):
				return false
			seen[uid] = true
			spaced[uid] = cell
	return true

static func _no(code: String) -> Dictionary:
	return {"ok": false, "code": code}

## Mutates only Core's prospective copy; keeps item metadata, never allocates a UID.
static func put(s: Dictionary, root: String, uid: String, slot: Variant) -> Dictionary:
	if uid == root:
		return _no("PORTABLE_SELF")
	var i: Dictionary = owned(s, uid)
	if i.is_empty():
		return _no("PORTABLE_NOT_OWNED")
	if not accepts(s,root,str(i.get("def",""))):
		return _no("PORTABLE_TYPE")
	if unavailable_item(s, i):
		return _no("PORTABLE_RESERVED")
	if not slot is Dictionary or slot.size() != 3 or not _n(slot.get("x"),0,WIDTH-1) or not _n(slot.get("y"),0,HEIGHT-1) or not _n(slot.get("turn"),0,3):
		return _no("PORTABLE_SLOT")
	var rows: Dictionary = contents(s, root)
	var bank: Dictionary = stow_roots(s)
	if not bank.has(root) and bank.size() >= MAX_ROOTS:
		return _no("PORTABLE_LIMIT")
	var child: Dictionary = i.duplicate(true)
	var turn: int = int(slot.turn)
	if (turn % 2 == 1) != bool(child.get("rotated",false)):
		var w: int = int(child.w)
		child.w = child.h
		child.h = w
	child.rot = turn
	child.rotated = turn % 2 == 1
	child.x = -1
	child.y = -1
	child.bay = 0
	var cell: Dictionary = {"x": int(slot.x), "y": int(slot.y), "item": child}
	if not _fit(rows, cell):
		return _no("PORTABLE_NO_SPACE")
	rows[uid] = cell
	bank[root] = rows
	s[BANK] = bank
	s.items.erase(i)
	return {"ok":true, "code":"PORTABLE_STORED", "event":{"box_uid":root,"uid":uid,"slot":{"x":cell.x,"y":cell.y,"turn":turn}}}

## Core places detached copy with its actual warehouse validator before remove().
static func probe_take(s: Dictionary, root: String, uid: String) -> Dictionary:
	var entry: Dictionary = contents(s, root).get(uid, {})
	return entry.get("item", {}).duplicate(true)

static func remove(s: Dictionary, root: String, uid: String) -> void:
	s[BANK][root].erase(uid)
	if s[BANK][root].is_empty():
		s[BANK].erase(root)
	if s[BANK].is_empty():
		s.erase(BANK)

static func public_child_cells(s: Dictionary, root: String) -> Array:
	var out: Array = []
	var rows: Dictionary = contents(s, root)
	for uid in rows:
		var cell: Dictionary = rows[uid]
		var i: Dictionary = cell.item
		out.append({"uid":uid,"def":i.def,"x":cell.x,"y":cell.y,"w":i.w,"h":i.h,"turn":i.get("rot",0)})
	return out
