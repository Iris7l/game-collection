class_name U
extends RefCounted
## 绢本风格的控件
const INK:=Color("2a2018"); const INK2:=Color("6b5638"); const RED:=Color("a5361f"); const BLUE:=Color("2c5785"); const GREEN:=Color("3a7355"); const GOLD:=Color("a9782c"); const SILKC:=Color("e6d3a5"); const CREAM:=Color("f4e8c8")
static var icons:={}
static func ico(k:String)->Texture2D:
	if icons.has(k): return icons[k]
	var t=null
	for e in [".png",".webp"]:
		var p="res://assets/icons/%s%s"%[k,e]
		if ResourceLoader.exists(p): t=load(p); break
	icons[k]=t; return t
static func goods(g:String)->Texture2D: return ico("g_money" if g=="m" else "g_"+g)
class Paper extends PanelContainer:
	var kind:="silk"; var seed_:=0.0
	func _init(k:="silk",m:=14):
		kind=k; seed_=randf(); var s=StyleBoxEmpty.new(); s.set_content_margin_all(m); add_theme_stylebox_override("panel",s); mouse_filter=Control.MOUSE_FILTER_STOP; texture_repeat=CanvasItem.TEXTURE_REPEAT_ENABLED; resized.connect(queue_redraw)
	func _draw():
		var r=Rect2(Vector2.ZERO,size); var tx=load("res://assets/img/silk.png")
		for i in 5: draw_rect(r.grow(float(i)*2.0),Color(0.08,0.05,0.02,0.075),true)
		var c=Color("e2ca94") if kind=="silk" else Color("4a3524")
		if kind=="card": c=Color("e7d4a4")
		draw_rect(r,c); draw_texture_rect_region(tx,r,Rect2(Vector2(seed_*300,seed_*200),r.size*1.3),Color(1.0,0.88,0.62,0.26) if kind!="dark" else Color(0.6,0.42,0.26,0.20))
		var a=Color("6a4a28") if kind!="dark" else Color("b58d4e"); draw_rect(r.grow(-1),a,false,2.0); draw_rect(r.grow(-5),Color(a,0.55),false,1.0)
		var L=minf(15,minf(size.x,size.y)*0.25)
		for q in [[Vector2(5,5),1,1],[Vector2(size.x-5,5),-1,1],[Vector2(5,size.y-5),1,-1],[Vector2(size.x-5,size.y-5),-1,-1]]:
			var o:Vector2=q[0]; var sx=q[1]; var sy=q[2]; draw_polyline(PackedVector2Array([o+Vector2(sx*L,sy*4),o+Vector2(sx*4,sy*4),o+Vector2(sx*4,sy*L)]),a,1.5); draw_polyline(PackedVector2Array([o+Vector2(sx*L*0.62,sy*4),o+Vector2(sx*L*0.62,sy*L*0.62),o+Vector2(sx*4,sy*L*0.62)]),Color(a,0.7),1.0)
class Bar extends Control:
	var v:=0.0; var c:=GREEN; var t:=""; var mark:=-1.0
	func _init(h:=10,w:=80): custom_minimum_size=Vector2(w,h); mouse_filter=Control.MOUSE_FILTER_IGNORE
	func set_v(x:float,col=null):
		if col!=null: c=col
		if absf(v-x)>0.002 or col!=null: v=clampf(x,0,1); queue_redraw()
	func _draw():
		draw_rect(Rect2(Vector2.ZERO,size),Color(0.18,0.12,0.07,0.38)); draw_rect(Rect2(Vector2(1,1),Vector2((size.x-2)*v,size.y-2)),c); draw_rect(Rect2(Vector2(1,1),Vector2((size.x-2)*v,(size.y-2)*0.4)),Color(1,1,1,0.18)); draw_rect(Rect2(Vector2.ZERO,size),Color("5a3f22"),false,1.0)
		if mark>=0: draw_line(Vector2(size.x*mark,-2),Vector2(size.x*mark,size.y+2),RED,2)
static func lbl(t:String,s:=18,c:=INK,wrap:=0)->Label:
	var l=Label.new(); l.text=t; l.add_theme_font_size_override("font_size",s); l.add_theme_color_override("font_color",c); l.mouse_filter=Control.MOUSE_FILTER_IGNORE; l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	if wrap>0: l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x=wrap; l.add_theme_constant_override("line_spacing",5)
	return l
static func title(t:String,s:=28,c:=INK)->Label: var l=lbl(t,s,c); l.add_theme_font_override("font",load("res://assets/fonts/xiaowei.ttf")); return l
static func brush(t:String,s:=60,c:=INK)->Label: var l=lbl(t,s,c); l.add_theme_font_override("font",load("res://assets/fonts/mashan.ttf")); return l
static func sb(c:Color,b:Color,w:=1,r:=3,m:=8)->StyleBoxFlat: var s=StyleBoxFlat.new(); s.bg_color=c; s.border_color=b; s.set_border_width_all(w); s.set_corner_radius_all(r); s.set_content_margin_all(m); s.content_margin_top=m*0.5; s.content_margin_bottom=m*0.5; return s
static func skin(b:Button,kind:="silk"):
	var N={"silk":[Color("e9d8ab"),Color("7a5730"),INK],"red":[Color("a5361f"),Color("5f1b0d"),CREAM],"dark":[Color("5b4129"),Color("a57f45"),CREAM],"flat":[Color(0,0,0,0),Color(0,0,0,0),INK]}[kind]
	b.add_theme_stylebox_override("normal",sb(N[0],N[1])); b.add_theme_stylebox_override("hover",sb(N[0].lightened(0.10) if kind!="flat" else Color(0.4,0.25,0.1,0.13),N[1])); b.add_theme_stylebox_override("pressed",sb(N[0].darkened(0.14) if kind!="flat" else Color(0.4,0.25,0.1,0.24),N[1])); b.add_theme_stylebox_override("disabled",sb(Color(N[0].lerp(Color("9a8a68"),0.5),0.55 if kind!="flat" else 0.0),Color(N[1],0.35))); b.add_theme_stylebox_override("focus",StyleBoxEmpty.new())
	for q in ["font_color","font_hover_color","font_pressed_color","font_focus_color","font_hover_pressed_color"]: b.add_theme_color_override(q,N[2])
	b.add_theme_color_override("font_disabled_color",Color(N[2],0.45))
static func btn(t:String,cb:Callable,kind:="silk",s:=18,w:=0)->Button:
	var b=Button.new(); b.text=t; b.focus_mode=Control.FOCUS_NONE; b.add_theme_font_size_override("font_size",s); skin(b,kind); b.custom_minimum_size=Vector2(w,s*1.9); b.pressed.connect(func(): Snd.ui("click"); cb.call()); b.mouse_entered.connect(func(): if not b.disabled: Snd.ui("hover")); return b
static func pic(t:Texture2D,s:=24)->TextureRect: var r=TextureRect.new(); r.texture=t; r.expand_mode=TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED; r.custom_minimum_size=Vector2(s,s); r.mouse_filter=Control.MOUSE_FILTER_IGNORE; r.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS; return r
static func row(a:=[],sep:=6)->HBoxContainer:
	var h=HBoxContainer.new(); h.add_theme_constant_override("separation",sep); h.mouse_filter=Control.MOUSE_FILTER_IGNORE; for c in a: h.add_child(c)
	return h
static func col(a:=[],sep:=6)->VBoxContainer:
	var h=VBoxContainer.new(); h.add_theme_constant_override("separation",sep); h.mouse_filter=Control.MOUSE_FILTER_IGNORE; for c in a: h.add_child(c)
	return h
static func gap(x:=8,y:=8)->Control: var c=Control.new(); c.custom_minimum_size=Vector2(x,y); c.mouse_filter=Control.MOUSE_FILTER_IGNORE; return c
static func grow()->Control: var c=gap(0,0); c.size_flags_horizontal=Control.SIZE_EXPAND_FILL; return c
static func line(w:=0)->ColorRect: var c=ColorRect.new(); c.color=Color(0.35,0.22,0.10,0.35); c.custom_minimum_size=Vector2(w,1); c.mouse_filter=Control.MOUSE_FILTER_IGNORE; return c
static func costs(c:Dictionary,sim:Sim,s:=16)->HBoxContainer:
	var h=row([],3)
	for g in c: h.add_child(pic(goods(g),s+8)); var n=str(int(c[g])); h.add_child(lbl(n,s,RED if sim!=null and sim.have(g)<c[g] else INK)); h.add_child(gap(4,0))
	if c.is_empty(): h.add_child(lbl("无需花费",s,INK2))
	return h
static func clear(n:Node): for c in n.get_children(): n.remove_child(c); c.queue_free()
static func pop(c:Control): c.pivot_offset=c.size/2; c.scale=Vector2(0.93,0.93); c.modulate.a=0.0; var t=c.create_tween().set_parallel().set_ignore_time_scale(true); t.tween_property(c,"scale",Vector2.ONE,0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); t.tween_property(c,"modulate:a",1.0,0.16)
