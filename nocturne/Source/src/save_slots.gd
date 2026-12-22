extends RefCounted
## NOCTURNE offline saves. A/B copies, same-directory stage, verify before replacement.
## The UI is the single writer. A checksum detects corruption, not deliberate editing.

const FORMAT := 2
const MAX_FILE := 16 * 1024 * 1024
const MAX_DEPTH := 48
const MAX_GENERATION := 2147483647
const DIRECTORY := "user://nocturne_saves"
var _dir := DIRECTORY
var _preserve: Dictionary = {}

func _init(test_profile: String = "") -> void:
	if not test_profile.is_empty():
		# Test runs never share or address the player's four slots.
		_dir = "user://nocturne_tests/" + test_profile.sha256_text().left(24)

func _failure(code: String) -> Dictionary:
	return {"ok":false, "code":code, "state":{}, "generation":0, "recovered":false, "migrated":false}

func _path(slot: int, copy: int) -> String:
	return _dir.path_join("slot%d.%s.json" % [slot, "ab"[copy]])

func _digest(version: int, slot: int, gen: int, payload: String) -> String:
	return ("NOCTURNE/%d/%d/%d\n" % [version,slot,gen] + payload).sha256_text()

func _whole(n: Variant, low: int, high: int) -> bool:
	if n is int: return n >= low and n <= high
	return n is float and is_finite(n) and n >= low and n <= high and floor(n) == n

func _tree(value: Variant, mode: int, check: Array, depth: int = 0) -> Variant:
	# Mode 0: encode, 1: legacy JSON -> safe integers, 2: decode lossless signed 64-bit.
	if depth > MAX_DEPTH or not check[0]:
		check[0] = false
		return null
	match typeof(value):
		TYPE_DICTIONARY:
			var result: Dictionary = {}
			for key in value:
				if not key is String:
					check[0] = false
					return null
				result[key] = _tree(value[key],mode,check,depth+1)
				if not check[0]: return null
			return result
		TYPE_ARRAY:
			var result: Array = []
			for item in value:
				result.append(_tree(item,mode,check,depth+1))
				if not check[0]: return null
			return result
		TYPE_INT:
			return "~i" + str(value) if mode == 0 else value
		TYPE_STRING:
			var s: String = value
			if not s.begins_with("~") or mode == 1: return s
			if mode == 0: return "~" + s
			if s.begins_with("~~"): return s.substr(1)
			var digits := s.substr(2)
			if s.begins_with("~i") and digits.is_valid_int() and str(digits.to_int()) == digits:
				return digits.to_int()
			check[0] = false
		TYPE_FLOAT:
			if not is_finite(value):
				check[0] = false
			elif mode == 1 and floor(value) == value:
				# The preceding format could not represent larger integers exactly.
				if absf(value) >= 9007199254740992.0:
					check[0] = false
					return null
				return int(value)
			return value
		TYPE_BOOL, TYPE_NIL:
			return value
		_:
			# Do not accept objects, Resources, executable Callables or Nodes.
			check[0] = false
	return null

func _validate(validator: Callable, state: Dictionary) -> String:
	if not validator.is_valid(): return "OK"
	var verdict: Variant = validator.call(state.duplicate(true))
	if verdict is Dictionary:
		if verdict.get("code") == "SAVE_SCHEMA": return "UNSUPPORTED"
		return "OK" if verdict.get("ok") == true else "INVALID"
	return "OK" if verdict is bool and verdict else "INVALID"

func _candidate(path: String, slot: int, validator: Callable) -> Dictionary:
	if not FileAccess.file_exists(path): return _failure("EMPTY")
	var file := FileAccess.open(path,FileAccess.READ)
	if file == null: return _failure("SAVE_IO")
	var size := file.get_length()
	if size <= 0 or size > MAX_FILE:
		file.close()
		return _failure("CORRUPT")
	var raw := file.get_as_text()
	file.close()
	var parsed := JSON.new()
	if parsed.parse(raw) != OK or not parsed.data is Dictionary:
		return _failure("CORRUPT")
	var h: Dictionary = parsed.data
	if not _whole(h.get("format"),1,MAX_GENERATION) or not _whole(h.get("slot"),slot,slot) or not _whole(h.get("generation"),1,MAX_GENERATION):
		return _failure("CORRUPT")
	if not h.get("payload") is String or not h.get("sha256") is String:
		return _failure("CORRUPT")
	var gen := int(h.generation)
	var ver := int(h.format)
	if h.sha256 != _digest(ver,slot,gen,h.payload): return _failure("CORRUPT")
	if ver > FORMAT: return _failure("UNSUPPORTED")
	var body := JSON.new()
	if body.parse(h.payload) != OK or not body.data is Dictionary or body.data.is_empty():
		return _failure("CORRUPT")
	var check := [true]
	var result: Variant = _tree(body.data,ver,check)
	if not check[0] or not result is Dictionary: return _failure("CORRUPT")
	var validity := _validate(validator,result)
	if validity != "OK": return _failure(validity)
	return {"ok":true, "code":"LOADED", "state":result, "generation":gen, "migrated":ver < FORMAT, "recovered":false}

func _choose(slot: int, validator: Callable) -> Dictionary:
	if slot < 0 or slot > 3: return _failure("INVALID_SLOT")
	var selected: Dictionary = _failure("EMPTY")
	var damaged := false
	var latest := 0
	for index in 2:
		var entry := _candidate(_path(slot,index),slot,validator)
		if not entry.ok:
			# Never overwrite data from a future version or an unreadable file.
			if entry.code in ["UNSUPPORTED","SAVE_IO"]: return entry
			if entry.code != "EMPTY": damaged = true
			continue
		latest = maxi(latest,int(entry.generation))
		if not selected.ok or entry.generation > selected.generation:
			entry["index"] = index
			selected = entry
	if not selected.ok: return _failure("CORRUPT" if damaged else "EMPTY")
	selected.recovered = damaged
	if damaged: selected.code = "RECOVERED"
	elif selected.migrated: selected.code = "MIGRATED"
	selected["latest"] = latest
	return selected

func read(slot: int, validator: Callable = Callable()) -> Dictionary:
	var selected := _choose(slot,validator)
	if selected.ok:
		_preserve[slot] = {"index":selected.index, "generation":selected.generation}
	return selected

func write(slot: int, state: Dictionary, validator: Callable = Callable()) -> Dictionary:
	if slot < 0 or slot > 3: return _failure("INVALID_SLOT")
	if state.is_empty(): return _failure("BAD_STATE")
	var check := [true]
	var encoded: Variant = _tree(state,0,check)
	if not check[0] or _validate(validator,state) != "OK": return _failure("BAD_STATE")
	var payload := JSON.stringify(encoded,"",true,true)
	if payload.length() > MAX_FILE: return _failure("TOO_LARGE")
	var active := _choose(slot,validator)
	if not active.ok and active.code != "EMPTY": return active
	var current := int(active.get("generation",0))
	var target := 1-int(active.get("index",1))
	# A prior semantic fallback may be older than a checksum-valid broken copy.
	if _preserve.has(slot):
		var keep: Dictionary = _preserve[slot]
		if keep.generation < current and keep.index == target:
			var kept := _candidate(_path(slot,keep.index),slot,validator)
			if kept.ok and kept.generation == keep.generation: target = 1-target
	if current >= MAX_GENERATION: return _failure("GENERATION_LIMIT")
	var gen := current+1
	var envelope := JSON.stringify({"format":FORMAT, "slot":slot, "generation":gen, "payload":payload, "sha256":_digest(FORMAT,slot,gen,payload)})
	var bytes := envelope.to_utf8_buffer()
	if bytes.size() > MAX_FILE: return _failure("TOO_LARGE")
	if DirAccess.make_dir_recursive_absolute(_dir) != OK: return _failure("SAVE_IO")
	var dst := _path(slot,target)
	var tmp := dst + ".tmp"
	var file := FileAccess.open(tmp,FileAccess.WRITE)
	if file == null: return _failure("SAVE_IO")
	var written := file.store_buffer(bytes)
	file.flush()
	var error := file.get_error()
	file.close()
	if not written or error != OK: return _failure("SAVE_IO")
	var verified := _candidate(tmp,slot,validator)
	if not verified.ok or verified.generation != gen or verified.state != state:
		DirAccess.remove_absolute(tmp)
		return _failure("VERIFY_FAILED")
	if DirAccess.rename_absolute(tmp,dst) != OK: return _failure("SAVE_IO")
	_preserve[slot] = {"index":target,"generation":gen}
	return {"ok":true, "code":"SAVED", "generation":gen, "recovered":false, "migrated":false}
