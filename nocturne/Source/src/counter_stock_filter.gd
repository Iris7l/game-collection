extends RefCounted
## Presentation only. Never sends gameplay commands or returns shopping eligibility.
## Public catalogue class, not buyer wants, legal status, appraisal, or sequence.
## Design ITEM-CATEGORY01-R1 signed source: 74b28408621d63afa4313ed80f02da8a182a5f6571ff916ea39d6173eb69ab74.
const SKU_CLASS := {
	"bottled_water":"liquids",
	"braid_bloom":"cultivation",
	"brass_dial":"materials",
	"bud_kernel":"cultivation",
	"cargo_case":"equipment",
	"choir_radio":"equipment",
	"cleansed_water":"liquids",
	"controlled_module":"equipment",
	"dawn_bento":"food",
	"dock_pass":"papers",
	"filter_mesh":"materials",
	"freight_scale":"equipment",
	"glimmer_draught":"liquids",
	"harbor_stamp":"papers",
	"insulated_case":"equipment",
	"last_ticket":"papers",
	"line_harness":"materials",
	"lumen_fish":"cultivation",
	"luminescent_filament":"materials",
	"memory_tape":"archives",
	"mist_lens":"equipment",
	"moon_seed":"cultivation",
	"nutrient_feed":"cultivation",
	"pear_jelly":"food",
	"rain_bell":"equipment",
	"ration_pack":"food",
	"raw_water":"liquids",
	"relay_chip":"materials",
	"resonator":"materials",
	"restored_reel":"archives",
	"sealed_casing":"materials",
	"sealed_reagent":"materials",
	"signal_lamp":"equipment",
	"spent_filter":"materials",
	"star_chart":"archives",
	"substrate_pod":"cultivation",
	"sun_pear":"food",
	"tidal_egg":"cultivation",
	"warm_shawl":"daily",
	"wire_spool":"materials",
}
const ORDER := ["all","food","liquids","materials","equipment","cultivation","archives","papers","daily"]
const ZH := ["全部","食物","水务与液体","零件与耗材","设备与容器","种植与养护","档案与收藏","票据与印签","日用品"]
const EN := ["All","Food","Water and liquids","Parts and consumables","Equipment and cases","Growing and care","Archive and collectibles","Papers and seals","Everyday goods"]
const GRID := Rect2(304,352,352,176)
const BAND := Rect2(304,329,352,22)
const PREVIOUS := Rect2(304,329,44,22)
const RESET := Rect2(348,329,264,22)
const NEXT := Rect2(612,329,44,22)

var selection := 0
var _armed := 0
var _frame_token := ""

static func class_of(definition: String) -> String:
	return SKU_CLASS.get(definition,"")

func active_category() -> String:
	return ORDER[selection]

func reset_view() -> void:
	selection=0
	cancel_pointer()

func cancel_pointer() -> void:
	_armed=0
	_frame_token=""

func invalidate_target() -> void:
	if _armed!=0:_frame_token=""

func pointer_owned() -> bool:
	return _armed!=0

func zone_at(at:Vector2) -> int:
	if PREVIOUS.has_point(at):return -1
	if RESET.has_point(at):return 2
	if NEXT.has_point(at):return 1
	return 0

## Host yields input only after checking its actual more specific controls and no drag/modal.
## Frame token should encode screen instance/visit ID, current day, phase, page and revision.
func pointer_press(at:Vector2,idle:bool,frame_token:String) -> bool:
	if _armed!=0:return true
	if not idle or frame_token.is_empty():return false
	_armed=zone_at(at)
	if _armed==0:return false
	_frame_token=frame_token
	return true

## Even an invalid release is swallowed if this component owned the press.
## An unmatched release cannot fall through into the real shelf or trading controls.
func pointer_release(at:Vector2,idle:bool,frame_token:String) -> bool:
	if _armed==0:return false
	var expected:=_armed
	var remains:=idle and frame_token==_frame_token and zone_at(at)==expected
	cancel_pointer()
	if remains:
		if expected==2:selection=0
		else:selection=posmod(selection+expected,ORDER.size())
	return true

## Optional host accessibility actions; not bound to any keyboard shortcut in this file.
func navigate(step:int,idle:bool) -> bool:
	if not idle or pointer_owned() or not step in [-1,0,1]:return false
	selection=0 if step==0 else posmod(selection+step,ORDER.size())
	return true

## Caller supplies its actual visible-placement rectangles (e.g. Counter._objects()).
## Cross-check UID against public player-owned view.items. No customer/temporary geometry may
## become a filter match: if not fully in the currently visible drawer it is not a stock record.
## Returns presentation marks separate from original item list and original shapes.
func stock_projection(public_state:Dictionary,page:int,draw_rects:Dictionary,blocked_uids:Array=[]) -> Dictionary:
	var out:={"matched":[],"other":[]}
	if page<0:return out
	var active:=active_category()
	for row in public_state.get("items",[]):
		if not row is Dictionary or row.get("hidden_in_pile",false):continue
		if int(row.get("bay",-1))!=page:continue
		var uid:Variant=row.get("uid")
		if not uid is String or uid.is_empty() or uid in blocked_uids:continue
		var candidate:Variant=draw_rects.get(uid)
		if not candidate is Rect2 or not candidate.has_area() or not GRID.encloses(candidate):continue
		var tag:=class_of(str(row.get("def","")))
		var marker:Dictionary={"uid":uid,"rect":candidate}
		if active=="all" or tag==active:out.matched.append(marker)
		else:out.other.append(marker)
	return out

func _text(at:CanvasItem,face:Font,s:String,r:Rect2,color:Color) -> void:
	at.draw_string(face,Vector2(r.position.x,r.position.y+16),s,HORIZONTAL_ALIGNMENT_CENTER,r.size.x,13,color)

func _corners(at:CanvasItem,q:Rect2,color:Color) -> void:
	var r:=q.grow(-4)
	var d:=7.0
	# Two matching tick pairs are geometric. They are not the filled hover
	# highlight or the dashed inventory-fit hint on trade and drag.
	at.draw_line(r.position,r.position+Vector2(d,0),color,2.0)
	at.draw_line(r.position,r.position+Vector2(0,d),color,2.0)
	at.draw_line(r.end,r.end-Vector2(d,0),color,2.0)
	at.draw_line(r.end,r.end-Vector2(0,d),color,2.0)

## Draw into the existing shutter/drawer frame. Never remove or move stock,
## dim the whole scene, mask the aperture, draw a second item, or replace the item input surface.
func draw_in_counter(at:CanvasItem,face:Font,projected:Dictionary,mouse:Vector2,english:bool,visible:bool,interactive:bool,exempt_uid:String="") -> void:
	if not visible or not is_instance_valid(face):return
	at.draw_rect(BAND,Color("#243934"))
	at.draw_line(BAND.position,Vector2(BAND.end.x,BAND.position.y),Color("#7f9880"))
	if interactive and PREVIOUS.has_point(mouse):at.draw_rect(PREVIOUS,Color("#52645a"))
	if interactive and NEXT.has_point(mouse):at.draw_rect(NEXT,Color("#52645a"))
	if interactive and RESET.has_point(mouse):at.draw_rect(RESET,Color("#435b51"))
	at.draw_line(Vector2(348,331),Vector2(348,348),Color("#778578"))
	at.draw_line(Vector2(612,331),Vector2(612,348),Color("#778578"))
	var tint:=Color("#f6e0bb") if interactive else Color("#b6beb3")
	_text(at,face,"‹",PREVIOUS,tint)
	_text(at,face,"›",NEXT,tint)
	var matches:Array=projected.get("matched",[])
	var others:Array=projected.get("other",[])
	var label:String=(EN if english else ZH)[selection]
	var caption:=("Filter: %s · %d / %d · Reset" if english else "分类：%s · %d / %d · 全部")%[label,matches.size(),matches.size()+others.size()]
	_text(at,face,caption,RESET,tint)
	if selection==0:return
	# Only occupied nonmatching bounding rectangles receive the soft wash.
	# The texture, real hit region, and existing hover/selection remain real.
	for other in others:
		if other.get("uid","")!=exempt_uid and other.get("rect") is Rect2:
			at.draw_rect(other.rect.grow(-3),Color("#13212c58"))
	for hit in matches:
		if hit.get("rect") is Rect2:_corners(at,hit.rect,Color("#e1dcb3"))
