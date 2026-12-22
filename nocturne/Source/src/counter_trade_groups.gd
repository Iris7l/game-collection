extends RefCounted
## Detached experiment: ordinary buyer product-use screening only.
## No wallet, quality, quote, ownership, scheduler, or persistence API.

const SCHEMA := "nocturne.trade_groups.v1"
const ORDINARY_LANE := "ordinary_walkin"


static func _string_list(v: Variant, vocabulary: Dictionary) -> bool:
	if not (v is Array):
		return false
	var seen: Dictionary = {}
	for entry in v:
		if not (entry is String) or entry.is_empty() or not vocabulary.has(entry):
			return false
		if seen.has(entry):
			return false
		seen[entry] = true
	return true


static func _group_map(rules: Dictionary) -> Dictionary:
	if rules.get("schema") != SCHEMA or not (rules.get("groups") is Dictionary):
		return {}
	var groups: Dictionary = rules["groups"]
	if groups.is_empty():
		return {}
	for key in groups:
		if not (key is String) or key.is_empty() or not (groups[key] is Dictionary):
			return {}
		var labels: Dictionary = groups[key]
		for field in ["label_zh", "label_en"]:
			var label: Variant = labels.get(field)
			if not (label is String) or label.strip_edges().is_empty():
				return {}
	return groups


static func _prepare_failed(reason: String) -> Dictionary:
	return {"ok": false, "reason": reason, "definitions": {}}


## Run once when building the candidate's read-only trade catalog.
## Overlay metadata annotates existing definitions only. An untagged definition
## explicitly gets an empty list; absent data can never appear as a category rejection.
static func prepare_catalog(canonical_defs: Dictionary, rules: Dictionary) -> Dictionary:
	var groups: Dictionary = _group_map(rules)
	if groups.is_empty() or not (rules.get("definition_tags") is Dictionary):
		return _prepare_failed("TRADE_GROUP_RULES")
	if canonical_defs.is_empty():
		return _prepare_failed("TRADE_DEFINITIONS_MISSING")
	var marks: Dictionary = rules["definition_tags"]
	for id in marks:
		if not (id is String) or not canonical_defs.has(id) or not _string_list(marks[id], groups):
			return _prepare_failed("TRADE_GROUP_UNKNOWN_MARK")
	var projected: Dictionary = canonical_defs.duplicate(true)
	for id in projected:
		if not (id is String) or id.is_empty() or not (projected[id] is Dictionary):
			return _prepare_failed("TRADE_DEFINITION_INVALID")
		var record: Dictionary = projected[id]
		if record.get("id") != id:
			return _prepare_failed("TRADE_DEFINITION_INVALID")
		var embedded: Variant = record.get("trade_groups", [])
		if not _string_list(embedded, groups):
			return _prepare_failed("TRADE_DEFINITION_BAD_TAG")
		var merged: Array[String] = []
		for raw_tag in embedded:
			merged.append(raw_tag)
		for raw_tag in marks.get(id, []):
			if not merged.has(raw_tag):
				merged.append(raw_tag)
		merged.sort()
		record["trade_groups"] = merged
	return {"ok": true, "reason": "TRADE_GROUPS_READY", "definitions": projected}


static func _unbound(v: Variant) -> bool:
	return v == null or (v is String and v.is_empty())


static func _ordinary_seeker(lane: String, visit: Dictionary) -> bool:
	# The authoritative caller opts an ordinary roll into this lane. Never infer
	# the lane from a label, customer identity, wish list, or a client's drag.
	if lane != ORDINARY_LANE or visit.get("side") != "seeks":
		return false
	var roll_key: Variant = visit.get("key")
	if not (roll_key is String) or roll_key.is_empty():
		return false
	var commission: Variant = visit.get("commission", false)
	if not (commission is bool) or commission:
		return false
	for field in ["ticket", "registry", "second_bottle", "courier"]:
		if not _unbound(visit.get(field)):
			return false
	return true


static func _answer(evaluated: bool, candidate: bool, reason: String) -> Dictionary:
	return {"evaluated": evaluated, "candidate": candidate, "reason": reason}


## visit.trade_group is the authoritative visible request chosen for this visit.
## product is the canonical prepared definition, never a raw customer payload.
## candidate means class-compatible only; all real transaction gates still apply.
static func classify(lane: String, visit: Dictionary, product: Dictionary, rules: Dictionary) -> Dictionary:
	if not _ordinary_seeker(lane, visit):
		return _answer(false, false, "TRADE_GROUP_NOT_APPLICABLE")
	var groups: Dictionary = _group_map(rules)
	var request: Variant = visit.get("trade_group")
	if not (request is String) or not groups.has(request):
		return _answer(false, false, "TRADE_GROUP_NOT_CONFIGURED")
	var id: Variant = product.get("id")
	var tags: Variant = product.get("trade_groups")
	if not (id is String) or id.is_empty() or not _string_list(tags, groups):
		return _answer(false, false, "TRADE_DEFINITION_NOT_PREPARED")
	if request in tags:
		return _answer(true, true, "TRADE_GROUP_MATCH")
	return _answer(true, false, "TRADE_GROUP_MISMATCH")
