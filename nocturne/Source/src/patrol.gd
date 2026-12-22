extends Control
const B=preload("res://src/borough.gd")
var shop
var paper
var locked=false
var visit=""
func mount(owner_shop):
	shop=owner_shop
	mouse_filter=MOUSE_FILTER_IGNORE
	size=Vector2(960,540)
	button(self,"街坊簿",32,221,76,open.bind("book"))
	button(self,"通缉令",112,221,76,open.bind("case"))
func button(parent,t,x,y,w,cb):
	var b=Button.new()
	parent.add_child(b)
	b.text=t
	b.position=Vector2(x,y)
	b.size=Vector2(w,29)
	b.add_theme_font_size_override("font_size",14)
	if shop.font:b.add_theme_font_override("font",shop.font)
	b.pressed.connect(cb)
	return b
func label(t,x,y,w,h,px=16):
	var l=Label.new()
	paper.add_child(l)
	if shop.font:l.add_theme_font_override("font",shop.font)
	l.add_theme_font_size_override("font_size",px)
	l.add_theme_color_override("font_color",Color("392e23"))
	l.position=Vector2(x,y)
	l.size=Vector2(w,h)
	l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	l.text=t
	return l
func close():
	if locked:return
	if is_instance_valid(paper):
		paper.get_parent().queue_free()
		paper=null
	shop.street_busy=false
func open(mode):
	if locked:return
	close()
	shop.street_busy=true
	var shade=ColorRect.new()
	add_child(shade)
	shade.z_index=90
	shade.size=size
	shade.color=Color(0.02,0.05,0.09,0.78)
	paper=ColorRect.new()
	shade.add_child(paper)
	paper.position=Vector2(204,66)
	paper.size=Vector2(552,408)
	paper.color=Color("e8d7b2")
	var c=shop.core
	var s=c.state
	var b=B.ensure(s.duplicate(true))
	var v=s.visit
	visit=v.get("id","")
	button(paper,"收好",450,16,80,close)
	if mode=="book":
		label("街坊簿",28,16,140,39,23)
		if B.regular(v):label("眼前的客人来自"+B.group(v.npc),177,19,259,32,15)
		for i in range(6):
			var g=B.GROUPS[i]
			var n=B.score(s,g)
			label("%s　　%+d　　%s"%[g,n,"信得过" if n>=10 else ("有过节" if n<0 else "点头之交")],30,65+i*41,340,33)
			for t in [10,35,70]:
				if n>=t and not b.claimed.has(g+str(t)):
					button(paper,"收下谢礼",395,66+i*41,115,act.bind("claim",g))
					break
		label(b.news if b.due>0 and s.day>=b.due else (b.receipt if b.receipt!="" else "码头的工头说，等大伙儿信得过你了，就把旧货站的钥匙借你。"),29,319,490,72,15)
		return
	label("治安部    访查函",26,17,374,36,22)
	if mode=="receipt" or b.poster=="":
		label(b.receipt if b.receipt!="" else "今天没有新的通缉令。",34,109,461,143,19)
		return
	var pic=TextureRect.new()
	paper.add_child(pic)
	pic.texture=get_parent()._actor_photo(b.poster)
	pic.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	pic.position=Vector2(20,75)
	pic.size=Vector2(188,188)
	label(c.customers[b.poster].name.split(" · ")[0],62,264,151,32,19)
	var matching=v.get("npc","")==b.poster
	var line="请核对来客和画像。认错了人，店里的信誉也会受损。"
	if mode=="hear":line=B.WORDS[b.poster.sha256_text().left(4).hex_to_int()%4]
	if mode=="gun":line="你拔出了枪。开枪后就没法回头了。"
	label(line,226,97,287,156,18)
	if not B.regular(v) or not c.customers.has(v.npc):return
	if mode=="gun":
		button(paper,"放下枪",80,341,159,open.bind("case"))
		button(paper,"确认开枪",305,341,159,act.bind("fire",""))
		return
	button(paper,"通知治安员",24,341,130,act.bind("report",""))
	if matching:
		if mode=="hear":button(paper,"让他走后门",169,341,158,act.bind("spare",""))
		else:button(paper,"听听解释",169,341,158,open.bind("hear"))
	button(paper,"拔枪",401,341,125,open.bind("gun"))
func act(op,g):
	if locked:return
	var c=shop.core
	var right=c.state.street.poster==c.state.visit.get("npc","")
	var r=c.apply("street",{"rev":c.state.rev,"visit":visit,"op":op,"group":g,"confirm":op=="fire"})
	if not r.ok:return
	shop._auto()
	locked=true
	paper.hide()
	if op=="report":
		await walk(false)
		if right:await walk(true)
	if op=="fire":
		paper.get_parent().color=Color("ffc37e")
		await get_tree().create_timer(.08).timeout
	locked=false
	close()
	shop._render()
	var next=shop.physical
	if is_instance_valid(next) and is_instance_valid(next.get_node_or_null("Patrol")):next.get_node("Patrol").open("receipt")
func walk(pair):
	var img=Image.new()
	if img.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/characters/"+("escort" if pair else "patrol")+".bin"))!=OK:return
	var sprite=Sprite2D.new()
	paper.get_parent().add_child(sprite)
	sprite.texture=ImageTexture.create_from_image(img)
	sprite.hframes=4
	sprite.vframes=2
	sprite.scale=Vector2(.59,.59)
	if pair:
		var mat=ShaderMaterial.new()
		mat.shader=Shader.new()
		mat.shader.code="shader_type canvas_item;void fragment(){vec4 c=texture(TEXTURE,UV);c.a*=1.0-smoothstep(0.51,0.80,min(c.r,min(c.g,c.b)));COLOR=c;}"
		sprite.material=mat
	var start=Time.get_ticks_msec()
	while true:
		var elapsed=(Time.get_ticks_msec()-start)/1000.0
		var t=minf(elapsed/(1.85 if pair else 1.45),1)
		sprite.position=Vector2(lerpf(480 if pair else -108,1090 if pair else 480,t),253)
		sprite.frame=int(elapsed*9)%8
		if t>=1:break
		await get_tree().process_frame
	sprite.queue_free()
func _input(e):
	if is_instance_valid(paper) and e is InputEventKey and e.pressed:
		if e.keycode==KEY_ESCAPE:close()
		get_viewport().set_input_as_handled()
