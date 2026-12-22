extends Control
## Slip 17 / Cold Harbor. World space = design pixels. No gameplay timer,
## input read, RNG, transaction, quote, or save write. Visual clock is local.
const CABIN=preload("res://assets/environments/slip17.png")
const PASSAGE_DEPTH=preload("res://assets/environments/slip17_inset_depth.png")
const GATE=preload("res://assets/environments/tidegate.png")
const FACES=preload("res://assets/characters/portraits.png")
const CUFF=["713f2e","363e55","284e5b","7a4339","5c745e","574363","425365","734632","543938","395660","35676a"]
const GLOVE=["db9164","97614a","9f5d41","bd6c4c","ebb281","b27259","91503e","db8c65","e5ae85","d78962","ad6346"]

var visit:Dictionary={}
var closed:=true
var indices:Dictionary={}
var p:=1.0
var tick:=0
var elapsed:=0.0
var focus_scope:=false
var holding:=false
var spinning:=false
var staged_count:=0
var note_bad:=false
var gear:=0
var cursor_zone:=""

func _ready()->void:
	texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
	var raw:Variant=JSON.parse_string(FileAccess.get_file_as_string("res://assets/characters/index.json"))
	if raw is Dictionary:indices=raw

var people:Dictionary={}
func bust(key:String)->Texture2D:
	if key.is_empty():return null
	_make_actor(key)
	return people[key].get_texture()
func _make_actor(key:String)->void:
	if key!="" and not people.has(key):
		if people.size()>=2:
			var first:String=people.keys()[0]
			people[first].queue_free()
			people.erase(first)
		var studio:=preload("res://src/cutout.gd").new()
		add_child(studio)
		studio.portrait(key)
		people[key]=studio
func set_visit(v:Dictionary)->void:
	_make_actor(v.get("npc",""))
	visit=v
	p=0
	queue_redraw()

func set_phase(preparing:bool)->void:
	closed=preparing
	queue_redraw()

func set_progress(n:float)->void:
	p=clampf(n,0,1)
	queue_redraw()

func _process(delta:float)->void:
	elapsed+=delta
	if elapsed<1.0/12.0:return
	elapsed=fmod(elapsed,1.0/12.0)
	tick=(tick+1)%2880
	# Optional read-only presentation state. The stage also works standalone.
	var desk:=get_parent()
	if desk!=null and desk.has_method("_control") and "held" in desk:
		focus_scope=is_instance_valid(desk.get("folio"))
		holding=not str(desk.get("held")).is_empty()
		spinning=bool(desk.get("spinning"))
		staged_count=desk.get("staged").size()
		note_bad=bool(desk.get("note_bad"))
		gear=int(desk.get("bid"))
		cursor_zone=desk.call("_control",desk.get("cursor"))
		desk.queue_redraw()
	queue_redraw()

func _passage()->void:
	# Braced passage falls into shadow, relative to both ledge and face.
	draw_rect(Rect2(294,35,376,181),Color("#060e22aa") if closed else Color("#0b132e68"))
	for n in range(6):
		var x:=302.0+n*66
		var y:=72.0+((n*83+tick*2)%71)
		draw_line(Vector2(x,y),Vector2(x-2,y+7),Color("#bfe2de33"))
	var beam:=305+float((tick*4)%530)
	if beam<654:
		draw_line(Vector2(beam,42),Vector2(beam-12,67),Color("#b0c8e326"),2)
	if closed:
		draw_texture(GATE,Vector2(294,34))
		return
	var desk:=get_parent()
	if (desk==null or not "gesture" in desk) and not visit.is_empty():
		var tex:=bust(visit.get("npc",""))
		if tex:draw_texture_rect(tex,Rect2(405,39,152,158),false)

func paint_opening(c:CanvasItem)->void:
	if str(visit.get("id","")).ends_with(".v01") and p<.53:
		var span:=roundf(185*(1-smoothstep(.0,.53,p)))
		if span>1:
			c.draw_texture_rect_region(GATE,Rect2(294,34,376,span),Rect2(0,185-span,376,span))
			c.draw_line(Vector2(294,34+span),Vector2(669,34+span),Color("#e0a562"),2)

func _telltales()->void:
	var ready:=Color("#8eeac8")
	var warm:=Color("#ffd175")
	var alert:=Color("#ed8166")
	var state:=warm if closed else (Color("#465b69") if visit.is_empty() else ready)
	for x in [264,692]:
		draw_rect(Rect2(x,131,6,21),state)
		draw_rect(Rect2(x+1,132,4,18),state.lightened(.55))
	# Handwheel arc lights follow the actual bid, not a fabricated timer.
	if staged_count>0 or spinning or cursor_zone=="knob":
		var dial:=Vector2(707,281)
		var a:=float(gear%48)/48.0*TAU
		draw_arc(dial,45,a-.93,a+.93,24,ready if spinning else warm,2)
	for i in range(3):
		draw_rect(Rect2(770+13*i,282,5,3),ready if staged_count>i else Color("#302d37"))
	for x in [205,318]:
		draw_circle(Vector2(x,313),3,ready if holding or cursor_zone=="scope" else Color("#4bada4"))
	if holding or cursor_zone=="scope" or focus_scope:
		var y:=258+tick*4%42
		draw_rect(Rect2(215,y-2,95,3),Color("#6cffe559"))
		draw_line(Vector2(215,y),Vector2(310,y),Color("#adffe9"),1)
	if cursor_zone=="glass" or (closed and holding):
		draw_rect(Rect2(41,72,199,134),Color("#8aded628"))
		draw_line(Vector2(43,169),Vector2(238,169),ready,2)
	var calc:=alert if note_bad else (warm if staged_count>0 else ready)
	draw_rect(Rect2(173,455,15,7),calc)
	draw_rect(Rect2(174,456,12,4),calc.lightened(.65))
	# The meter rests in standby when there is no visitor.
	for i in range(23):
		var a:float=sin(i*.8+tick*.39)
		var h:=roundi(1+(a+1)*(1.4 if visit.is_empty() else 3.1))
		draw_rect(Rect2(44+i*6,249,4,20),Color("#122b35"))
		draw_rect(Rect2(44+i*6,259-h,3,h*2),state.darkened(.3))
	for x in [305,657]:
		draw_circle(Vector2(x,224),4,Color("#131925"))
		draw_circle(Vector2(x,223),2,Color("#a38668"))

func _draw()->void:
	draw_texture(CABIN,Vector2.ZERO)
	draw_texture(PASSAGE_DEPTH,Vector2(309,64))
	_passage()
	_telltales()
	if closed:draw_rect(Rect2(291,33,381,185),Color("#14182830"))
