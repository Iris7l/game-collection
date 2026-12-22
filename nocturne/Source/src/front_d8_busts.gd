extends RefCounted
## Pure art projection. Never creates or changes a visit, a ticket, or merchandise.
const STORY:={
	"lai_ru":{"id":"seasonal_exchange","path":"res://assets/characters/front_story_busts/lai_ru.png",
		"skus":["cargo_case","insulated_case"]},
	"gui_man":{"id":"surplus_probe","path":"res://assets/characters/front_story_busts/gui_man.png",
		"skus":["warm_shawl","ration_pack","dawn_bento"]},
}

static func texture_path(v:Dictionary,shown:Dictionary,room_kind:String)->String:
	if room_kind!="legacy_trade" or v.get("phase","")!="open" or v.get("strict_day",false)!=true:return ""
	var current:Variant=v.get("visit",{})
	if not current is Dictionary:return ""
	var id:Variant=shown.get("id")
	var who:Variant=shown.get("npc")
	var ticket:Variant=shown.get("ticket")
	if not id is String or id.is_empty() or not who is String or not ticket is String or ticket.is_empty():return ""
	if not STORY.has(who) or current.get("id")!=id or current.get("npc")!=who or current.get("ticket")!=ticket:return ""
	var record:Dictionary=STORY[who]
	var sku:Variant=shown.get("want")
	if not sku is String or not sku in record.skus or sku!=current.get("want"):return ""
	for row in [current,shown]:
		if row.get("side","")!="offers" or row.has("commission") or row.has("registry") or row.has("second_bottle") or row.has("cap"):return ""
		if not row.get("item",{}) is Dictionary:return ""
	var unit:Dictionary=current.get("item",{})
	var drawn_unit:Dictionary=shown.get("item",{})
	var uid:Variant=unit.get("uid")
	if not uid is String or uid.is_empty() or drawn_unit.get("uid")!=uid:return ""
	if unit.get("def")!=sku or drawn_unit.get("def")!=sku:return ""
	var appointment:Dictionary=v.get("exp",{}).get("visits",{}).get("active",{})
	if appointment.get("profile")!=record.id or appointment.get("source")!="vendor":return ""
	if appointment.get("npc")!=who or appointment.get("side")!="offers" or appointment.get("ticket")!=ticket or appointment.get("item")!=sku:return ""
	return record.path
