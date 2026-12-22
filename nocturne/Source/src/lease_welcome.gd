extends Control
## Presentation only. No Core, save, fees, appointments, or RNG capability.
const FRONT=preload("res://assets/characters/landlord_candidate_front.png")
const ARRIVE=preload("res://assets/characters/landlord_candidate_arrive.png")
const HATCH:=Rect2(99,3,140,124)
const PAPER:=Rect2(0,119,338,62)
const WORLD:=Rect2(313,38,338,181)

static func terms(v:Dictionary)->Dictionary:
	var life:Dictionary=v.get("exp",{}).get("life",{})
	var market:Dictionary=v.get("exp",{}).get("market",{})
	var day:int=int(v.get("day",0))
	var due:int=int(v.get("due_day",0))
	var rent:int=int(v.get("rent_due",0))
	if day!=1 or v.get("phase","")!="settled" or not v.get("strict_day",false) or life.get("phase","")!="prep":return {}
	if not v.get("visit",{}).is_empty() or market.get("owner",false) or v.get("rent_kind","")=="分期":return {}
	if int(v.get("arrears",0))!=0 or due<=day or rent<=0:return {}
	return {"due_day":due,"rent_due":rent}

static func copy(lease:Dictionary,en:bool)->PackedStringArray:
	if en:
		return PackedStringArray(["Landlord · This Window","First rent: {rent_due} C. I'll come after close on day {due_day}.".format(lease),"No rent today. Pull the green lever to open.","Got it"])
	return PackedStringArray(["房东","第 {due_day} 天我来收租，记得留 {rent_due} 块。".format(lease),"别急着把钱都花在进货上。拉绿闸开门吧。","知道了"])

static func due_voice(lease:Dictionary,reading:bool,en:bool)->String:
	if not reading:return "Rent's due. Check this slip first." if en else "我来收这期租。先看右边那张。"
	if not bool(lease.get("can_pay",false)):
		var short:int=int(lease.get("short",0))
		if bool(lease.get("defer_ends",false)):
			return ("Short %d C. No extension." if en else "还差 %d 点，今夜没法再缓。")%short
		return ("You're %d C short. You can defer." if en else "还差 %d 点，手头紧就先缓缓。")%short
	if bool(lease.get("defer_ends",false)):return "No extension tonight. Read it first." if en else "今夜没宽限。看完再签。"
	return "Nothing comes out till you confirm." if en else "你确认，我才收。没按就不扣。"

## Follow-up uses only the already-posted night receipt. It is not another visit.
static func paid_copy(v:Dictionary,report:Dictionary,en:bool)->Dictionary:
	var day:int=int(v.get("day",0))
	var when:int=int(report.get("day",0))
	var paid:int=int(report.get("rent",0))
	var next:int=int(v.get("due_day",0))
	if not bool(v.get("strict_day",false)) or v.get("phase","")!="settled":return {}
	if v.get("exp",{}).get("life",{}).get("phase","")!="prep":return {}
	if v.get("exp",{}).get("market",{}).get("owner",false) or v.get("rent_kind","")=="分期":return {}
	if paid<=0 or str(report.get("plan_id","")).is_empty() or report.get("ended",false):return {}
	if when!=day-1 or next<=day or int(v.get("arrears",0))>0:return {}
	var caption:String=("Landlord signed · %d C" if en else "房东签收 · 实缴 %d C")%paid
	var note:String=("Landlord: Rent's settled. Day %d, after close." if en else "房东留话：这期收齐了。第 %d 天打烊后见。")%next
	return {"caption":caption,"note":note}


# A true, already-posted, unopened Day 2 care observation, not a new story
# action, rent decision, individual resident claim, or save field.
const DAY2_CARE_COPY_PATH:="res://data/narrative/pc_ch01_this_window_remaining.json"
static var _day2_care_copy_cache:Dictionary={}

static func day2_care_authority(view:Dictionary)->Dictionary:
	if view.get("strict_day")!=true or not view.get("day") is int or view.day!=2 or not view.get("seed") is int or not view.get("rev") is int:return {}
	if view.get("phase")!="settled" or view.get("visit",null)!={} or view.has("lease_choice"):return {}
	var life:Dictionary=view.get("exp",{}).get("life",{})
	if life.get("phase")!="prep" or life.get("day")!=view.day:return {}
	if view.get("exp",{}).get("visits",{}).get("active",null)!={}:return {}
	var recent:Dictionary=life.get("report",{})
	if recent.get("day")!=1 or recent.get("plan_id")!="d00001.sleep" or recent.get("ended",true)!=false or recent.get("rent",-1)!=0 or not paid_copy(view,recent,false).is_empty():return {}
	var animals:Dictionary=view.get("exp",{}).get("rats",{})
	var meals:Dictionary=animals.get("last_report",{})
	if animals.get("day")!=2 or not meals.get("day") is int or meals.day!=view.day-1:return {}
	if not meals.get("feed_used") is int or not meals.get("water_used") is int or meals.feed_used<=0 or meals.water_used<=0:return {}
	return {"seed":view.seed,"day":view.day,"rev":view.rev,"plan":recent.plan_id,"feed":meals.feed_used,"water":meals.water_used}

static func day2_care_line(view:Dictionary,english:bool)->String:
	if day2_care_authority(view).is_empty():return ""
	if _day2_care_copy_cache.is_empty():
		if not FileAccess.file_exists(DAY2_CARE_COPY_PATH):return ""
		var doc:Variant=JSON.parse_string(FileAccess.get_file_as_string(DAY2_CARE_COPY_PATH))
		if not doc is Dictionary or doc.size()!=3 or doc.get("schema","")!="nocturne.first_morning_care/1":return ""
		for locale:String in ["zh_CN","en"]:
			if not doc.get(locale) is String or doc[locale].is_empty() or doc[locale].length()>150:return ""
		_day2_care_copy_cache=doc
	return str(_day2_care_copy_cache.get("en" if english else "zh_CN",""))


var resident:=preload("res://src/cutout.gd").new()
func _ready()->void:
	add_child(resident)
	resident.portrait("lease_owner")
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST

func _draw()->void:
	# A small speech hatch, not the business shutter. Its frame never reaches the
	# table, warehouse, right-hand controls, or the real green/open handle.
	draw_rect(HATCH,Color("#151d28"))
	draw_rect(HATCH.grow(-3.0),Color("#1d2934"))
	draw_rect(HATCH,Color("#a18865"),false,2.0)
	draw_line(HATCH.position+Vector2(4,6),HATCH.position+Vector2(136,6),Color("#5f7777"),1.0)
	draw_texture_rect(resident.get_texture(),Rect2(115,7,107,124),false)
	draw_rect(PAPER,Color("#101c25"))
	draw_rect(PAPER,Color("#a18865"),false,1.0)
	draw_line(Vector2(7,142),Vector2(331,142),Color("#4d6364"),1.0)
	_due_mark()

func _due_mark()->void:
	var caption:=get_node_or_null("LeaseWelcomeTerms") as Label
	if caption==null:return
	var start:=caption.text.rfind("第 ")
	var ending:int=caption.text.length()-1
	if start>=0:
		var day_word:int=caption.text.find(" 天",start)
		if day_word<0:return
		ending=day_word+2
	else:
		start=caption.text.rfind("day ")
	if start<0:return
	if ending<=start:return
	var face:Font=caption.get_theme_font("font")
	var px:int=caption.get_theme_font_size("font_size")
	var left:float=caption.position.x+face.get_string_size(caption.text.substr(0,start),HORIZONTAL_ALIGNMENT_LEFT,-1,px).x-1
	var right:float=caption.position.x+face.get_string_size(caption.text.substr(0,ending),HORIZONTAL_ALIGNMENT_LEFT,-1,px).x+1
	if right>caption.position.x+caption.size.x or right<=left:return
	draw_line(Vector2(left,159),Vector2(right,159),Color("#aa8e5d"),1.0)
