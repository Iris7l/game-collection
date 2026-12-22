extends RefCounted

static func load_all() -> Dictionary:
	var out:Dictionary={}
	for key in ["items","difficulty","professions","economy","customers","factions","machines","recipes","careers","start_rules","industry_items","industries","event_board","counter_trade_groups"]:
		var path:="res://data/%s.json"%key
		if FileAccess.file_exists(path):
			var parsed:Variant=JSON.parse_string(FileAccess.get_file_as_string(path))
			if parsed!=null: out[key]=parsed
	if out.get("industry_items",[]) is Array and out.has("items"):
		var known:Dictionary={}
		for item in out.items: known[item.id]=true
		for item in out.get("industry_items",[]):
			if not known.has(item.id): out.items.append(item); known[item.id]=true
	return out
