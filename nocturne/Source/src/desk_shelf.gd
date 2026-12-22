extends Control
const NAMES=["案卷","验货","订单","地契","店志","货册","鼠舍","信件","画册","来客"]
var desk
var targets:Dictionary={}
var over:=-1
var phase:=0.0
func bind(d)->void:
	desk=d
	mouse_filter=MOUSE_FILTER_STOP
	mouse_exited.connect(func():over=-1;queue_redraw())
	_process(0)
func _process(dt:float)->void:
	if not is_instance_valid(desk):return
	var safe:bool=not desk.night_rig and not desk._prep_letter_is_open and not desk.shop._desk_night_live() and not desk.inlet.opened and not desk._portable_live() and not desk._compact_active() and not desk._paid_active() and not is_instance_valid(desk.folio) and not desk.owner_market.opened and not desk._civic_show() and not desk._staff_show() and not desk.permit_sheet and not desk.shop._lease_welcome_new
	visible=safe
	if not safe:return
	phase+=dt
	var old:=targets.duplicate()
	targets.clear()
	var x:=5
	for j in [5,1,2,7,0,4,8,3]:
		if not desk.shop._desk_available(j):continue
		targets[j]=Rect2(x,4,21,79)
		x+=22
	if desk.shop._desk_available(6):targets[6]=Rect2(181,14,69,69)
	elif desk.shop._desk_available(9):targets[9]=Rect2(182,12,68,71)
	if targets!=old or phase>.24:
		queue_redraw()
		phase=0
func _gui_input(e:InputEvent)->void:
	if not e is InputEventMouse:return
	over=-1
	for k in targets:
		if targets[k].has_point(e.position):over=k
	mouse_default_cursor_shape=Control.CURSOR_POINTING_HAND if over>=0 else Control.CURSOR_ARROW
	queue_redraw()
	if over>=0 and e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.pressed and desk.held.is_empty() and desk.staged.is_empty():
		accept_event()
		desk.shop._port_open(over)
func _draw()->void:
	if not is_instance_valid(desk):return
	draw_rect(Rect2(0,0,253,88),Color("#50392e"))
	draw_rect(Rect2(2,3,249,80),Color("#141c24"))
	draw_rect(Rect2(0,82,253,6),Color("#997250"))
	for k in targets:
		var r:Rect2=targets[k]
		var x:float=r.position.x
		var gold:=Color("#ffd78b") if k==over else Color("#bc986a")
		if k==6:
			draw_rect(r,Color("#142d33"))
			draw_rect(r,gold,false,2)
			draw_rect(Rect2(x+5,21,10,34),Color("#dfae58"))
			draw_rect(Rect2(x+53,21,9,31),Color("#86cfd8"))
			draw_circle(Vector2(x+32,50),10,Color("#cd956a"))
			draw_circle(Vector2(x+42,48),6,Color("#e6c295"))
			draw_circle(Vector2(x+40,43),4,Color("#e99e84"))
			draw_circle(Vector2(x+44,47),1.4,Color.BLACK)
			for i in range(6):draw_rect(Rect2(x+6+i*11,17,1,44),Color("#bcd5d48f"))
			draw_rect(Rect2(x+2,62,65,19),Color("#665143"))
			draw_string(desk.face,Vector2(x+20,77),"鼠舍",HORIZONTAL_ALIGNMENT_LEFT,45,13,Color("#ffe5a8"))
		elif k==9:
			draw_circle(Vector2(x+33,39),20,gold)
			draw_rect(Rect2(x+10,48,46,7),Color("#815234"))
			draw_circle(Vector2(x+33,19),5,gold)
			draw_string(desk.face,Vector2(x+8,76),"兰姐来访",HORIZONTAL_ALIGNMENT_LEFT,61,13,gold)
		else:
			var y:int=5+k%3*4-(4 if k==over else 0)
			draw_rect(Rect2(x,y,20,82-y),Color(["#884b42","#315463","#41635c","#846644","#424961","#286064","#446670","#71483a","#705073"][k]))
			draw_rect(Rect2(x+1,y,2,82-y),Color("#ffffff25"))
			draw_rect(Rect2(x+2,y+8,16,37),Color("#ffe7ad") if k==over else Color("#d9c796"))
			for i in range(2):draw_string(desk.face,Vector2(x+4,y+23+i*16),NAMES[k][i],HORIZONTAL_ALIGNMENT_LEFT,15,12,Color("#282526"))
			draw_circle(Vector2(x+10,72),3,gold)
			draw_circle(Vector2(x+10,72),1.5,Color("#262227"))
