extends RefCounted
## Original miniature props sculpted from engine primitives plus custom bevel surfaces.
## No asset from the reference game; meshes never consume an item's hidden state.

const STEEL := Color("#708b98")
const INK := Color("#27353c")
const VOID := Color("#121c28")
const RUBBER := Color("#18292d")
const BLUE := Color("#3f7287")
const TEAL := Color("#287f78")
const GLASS := Color("#54c4bc")
const JADE := Color("#99dbc1")
const BONE := Color("#dbd8ac")
const GOLD := Color("#e4ad67")
const ORANGE := Color("#be704e")
const BURG := Color("#883d42")
const MAUVE := Color("#7c6797")
const PLUM := Color("#3b3556")
const PURPLE := Color("#ada0bf")
const MILK := Color("#dfded8")
static var _mats: Dictionary = {}
var root: Node3D

func make(item_id: String) -> Node3D:
	root=Node3D.new()
	root.name="OriginalProp"
	match item_id:
		"memory_tape": _cassette()
		"restored_reel": _reel(true)
		"bottled_water": _vessel(false, false)
		"rain_bell": _vessel(true, false)
		"mist_lens": _vessel(false, true)
		"wire_spool": _reel(false)
		"line_harness": _harness()
		"sun_pear": _pear()
		"pear_jelly": _jar()
		"moon_seed": _seed_pod()
		"cargo_case": _cargo(false)
		"insulated_case": _cargo(true)
		"ration_pack": _ration()
		"dawn_bento": _bento()
		"dock_pass": _ticket(false)
		"last_ticket": _ticket(true)
		"relay_chip": _relay()
		"harbor_stamp": _stamp()
		"signal_lamp": _lantern()
		"brass_dial": _dial()
		"star_chart": _star_chart()
		"freight_scale": _scale_model()
		"warm_shawl": _shawl()
		"choir_radio": _radio()
		"raw_water","filter_mesh","cleansed_water","sealed_casing","substrate_pod","bud_kernel","braid_bloom","nutrient_feed","tidal_egg","lumen_fish","luminescent_filament","glimmer_draught","resonator","spent_filter","sealed_reagent","controlled_module": _industry(item_id)
		_: _cargo(false)
	return root

static func material(col: Color, metal: float, rough: float, emission: float=0.0) -> StandardMaterial3D:
	var id: String="%s:%s:%s:%s"%[col.to_html(), metal, rough, emission]
	if _mats.has(id): return _mats[id]
	var m:=StandardMaterial3D.new()
	m.albedo_color=Color(col.r,col.g,col.b,1)
	m.metallic=metal
	m.roughness=rough
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	if emission>0.0:
		m.emission_enabled=true
		m.emission=col
		m.emission_energy_multiplier=emission
	if col.a<.99:
		m.albedo_color=col
		m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
		m.cull_mode=BaseMaterial3D.CULL_BACK
	_mats[id]=m
	return m

static func bevel_box(draw_size: Vector3, cut: float) -> ArrayMesh:
	# Four rings form an octagonal prism with front/back chamfered edges.
	var hx:=draw_size.x*.5
	var hy:=draw_size.y*.5
	var hz:=draw_size.z*.5
	var b:=minf(cut,minf(hx,minf(hy,hz))*.79)
	var sides: Array[PackedVector3Array]=[]
	for i in range(4):
		var inset:=b if i==0 or i==3 else 0.0
		var x:=hx-inset
		var y:=hy-inset
		var z: float=[-hz,-hz+b,hz-b,hz][i]
		var q:=minf(b+inset*.25,minf(x,y)*.6)
		sides.append(PackedVector3Array([
			Vector3(-x+q,-y,z),Vector3(x-q,-y,z),Vector3(x,-y+q,z),Vector3(x,y-q,z),
			Vector3(x-q,y,z),Vector3(-x+q,y,z),Vector3(-x,y-q,z),Vector3(-x,-y+q,z)
		]))
	var st:=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_smooth_group(-1)
	for i in range(3):
		for j in range(8):
			var k:=(j+1)%8
			st.add_vertex(sides[i][j]); st.add_vertex(sides[i+1][j]); st.add_vertex(sides[i][k])
			st.add_vertex(sides[i][k]); st.add_vertex(sides[i+1][j]); st.add_vertex(sides[i+1][k])
	for j in range(1,7):
		st.add_vertex(sides[0][0]); st.add_vertex(sides[0][j]); st.add_vertex(sides[0][j+1])
		st.add_vertex(sides[3][0]); st.add_vertex(sides[3][j+1]); st.add_vertex(sides[3][j])
	st.generate_normals()
	return st.commit()

static func mesh(node:Node3D, shape:Mesh, at:Vector3, col:Color, rot:=Vector3.ZERO, metal:=0.08, rough:=0.62, emission:=0.0) -> MeshInstance3D:
	var mi:=MeshInstance3D.new()
	mi.mesh=shape
	mi.position=at
	mi.rotation_degrees=rot
	mi.material_override=material(col,metal,rough,emission)
	mi.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.add_child(mi)
	return mi

func box(at: Vector3, sz: Vector3, col: Color, bevel:=0.022, rot:=Vector3.ZERO,metal:=0.10,rough:=0.58, glow:=0.0) -> MeshInstance3D:
	if bevel<=0.0:
		var primitive:=BoxMesh.new()
		primitive.size=sz
		return mesh(root,primitive,at,col,rot,metal,rough,glow)
	return mesh(root,bevel_box(sz,bevel),at,col,rot,metal,rough,glow)

func cube(at: Vector3, sz: Vector3, col: Color, rot:=Vector3.ZERO, glow:=0.0) -> MeshInstance3D:
	return box(at,sz,col,0.0,rot,.08,.56,glow)

func cyl(at:Vector3, radius1:float, height:float, col:Color, degrees:=Vector3.ZERO, radius2:float=-1.0, steps:=28, metal:=.2, rough:=.46,glow:=0.0) -> MeshInstance3D:
	var p:=CylinderMesh.new()
	p.radial_segments=steps
	p.rings=1
	p.top_radius=radius1
	p.bottom_radius=radius1 if radius2<0.0 else radius2
	p.height=height
	return mesh(root,p,at,col,degrees,metal,rough,glow)

func dome(at:Vector3, axes:Vector3,col:Color,rot:=Vector3.ZERO,metal:=.12,rough:=.48,glow:=0.0) -> MeshInstance3D:
	var p:=SphereMesh.new()
	p.radial_segments=24
	p.rings=10
	p.radius=.5
	p.height=1.0
	var part:=mesh(root,p,at,col,rot,metal,rough,glow)
	part.scale=axes
	return part

func halo(at:Vector3,r:float,thickness:float,col:Color,rotation_:=Vector3.ZERO,metal:=.18,glow:=0.0) -> MeshInstance3D:
	var p:=TorusMesh.new()
	p.outer_radius=r+thickness*.5
	p.inner_radius=maxf(.02,r-thickness*.5)
	p.rings=32
	p.ring_segments=8
	return mesh(root,p,at,col,rotation_,metal,.49,glow)

func front(at:Vector3,r:float,h:float,col:Color,metal:=.18,rough:=.47,glow:=0.0,steps:=28) -> MeshInstance3D:
	return cyl(at,r,h,col,Vector3(90,0,0),r,steps,metal,rough,glow)

func front_ring(at:Vector3,r:float,t:float,col:Color,glow:=0.0) -> MeshInstance3D:
	return halo(at,r,t,col,Vector3(90,0,0),.18,glow)

func part_label(words:String,at:Vector3,col:Color,letter_scale:=.0035,degrees:=Vector3.ZERO) -> void:
	var item:=Label3D.new()
	item.position=at
	item.rotation_degrees=degrees
	item.pixel_size=letter_scale
	item.font_size=26
	item.text=words
	item.modulate=col
	item.outline_size=0
	item.shaded=false
	item.no_depth_test=false
	root.add_child(item)

func bar(from:Vector3,to:Vector3,width:float,col:Color) -> void:
	var d:=to-from
	var shape:=CylinderMesh.new()
	shape.top_radius=width*.5
	shape.bottom_radius=width*.5
	shape.height=d.length()
	shape.radial_segments=10
	shape.rings=1
	var b:=mesh(root,shape,(from+to)*.5,col)
	b.transform.basis=Basis(Quaternion(Vector3.UP,d.normalized()))

func screw(at:Vector3,r:float=.047,col:=STEEL,angle:=24.0) -> void:
	front(at,r,.022,col,.40,.30)
	cube(at+Vector3(0,0,.014),Vector3(r*1.45,.012,.008),VOID,Vector3(0,0,angle))
	cube(at+Vector3(0,0,.015),Vector3(r*.77,.012,.009),VOID,Vector3(0,0,angle+90))

func strip(at:Vector3,w:float,col:Color) -> void:
	for i in range(7):
		var width:float=[.08,.13,.15,.10,.07,.13,.11][i]*w
		cube(at+Vector3(i*w*.13,0,0),Vector3(width,.024,.008),col)

func _cassette() -> void:
	box(Vector3.ZERO,Vector3(2.36,1.36,.52),TEAL,.073,Vector3.ZERO,.28,.29)
	box(Vector3(0,.02,.23),Vector3(2.24,1.16,.09),STEEL,.038)
	box(Vector3(0,.04,.28),Vector3(2.17,.99,.075),BLUE,.022)
	box(Vector3(0,.11,.32),Vector3(1.92,.60,.026),VOID,.011)
	for x in [-.54,.54]:
		front(Vector3(x,.11,.342),.272,.021,RUBBER,.10,.54)
		front_ring(Vector3(x,.11,.365),.212,.047,JADE)
		for j in range(7):
			var angle:=j*TAU/7.0
			cube(Vector3(x+.186*cos(angle),.11+.186*sin(angle),.365),Vector3(.11,.034,.04),JADE,Vector3(0,0,rad_to_deg(angle)))
		front(Vector3(x,.11,.379),.071,.026,INK,.36)
		front_ring(Vector3(x,.11,.398),.038,.022,GOLD)
	for x in [-1.004,1.004]:
		screw(Vector3(x,-.42,.32),.041,STEEL)
		screw(Vector3(x,.498,.33),.041,STEEL)
	for x in [-.81,-.49,.49,.81]:
		cube(Vector3(x,-.605,.322),Vector3(.11,.038,.022),VOID)
	box(Vector3(0,-.228,.339),Vector3(.63,.15,.027),BONE,.009)
	part_label("T I D E   /   07",Vector3(0,-.229,.357),INK,.00254)
	part_label("MAGNETIC ARCHIVE",Vector3(0,.48,.323),BONE,.00251)
	for i in range(4):
		cube(Vector3(-.926+i*.051,-.32+.014*i,.331),Vector3(.043,.017,.022),ORANGE,Vector3(0,0,12))
	box(Vector3(0,0,-.275),Vector3(1.42,.87,.05),INK,.02)
	for j in range(5):
		cube(Vector3(-.54+j*.23,-.22,-.306),Vector3(.118,.028,.025),GOLD)
	box(Vector3(.04,-.20,-.303),Vector3(1.24,.19,.025),RUBBER,.012)
	part_label("B-17     MASTER",Vector3(.02,.15,-.306),JADE,.0029,Vector3(0,180,0))
	for j in range(10):
		cube(Vector3(-.81+j*.18,.661,0),Vector3(.12,.032,.20),INK)

func _reel(open_reel:bool) -> void:
	if open_reel:
		front(Vector3.ZERO,.96,.37,INK,.33,.36,0,44)
		front_ring(Vector3(0,0,.22),.86,.122,JADE)
		front(Vector3(0,0,.24),.731,.086,TEAL)
		for j in range(5):
			var delta:=Vector3(.53*sin(j*TAU/5.0),.53*cos(j*TAU/5.0),.30)
			front(delta,.189,.037,VOID,.16)
			front_ring(delta+Vector3(0,0,.03),.185,.025,STEEL)
		for j in range(12):
			var a:=j*TAU/12.0
			cube(Vector3(.866*cos(a),.866*sin(a),.312),Vector3(.089,.036,.024),BONE,Vector3(0,0,rad_to_deg(a)))
		front(Vector3(0,0,.33),.25,.11,ORANGE)
		part_label("R-2",Vector3(0,0,.397),MILK,.003)
		front_ring(Vector3(0,0,-.20),.83,.105,STEEL)
		return
	var level:=Vector3(0,0,90)
	cyl(Vector3.ZERO,.66,1.75,ORANGE,level,.66,44)
	for j in range(26):
		halo(Vector3(-.795+.057*j,0,0),.662+float(j%3)*.009,.039,GOLD if j%8==0 else ORANGE,level,.67)
	for s in [-1.0,1.0]:
		cyl(Vector3(s*.892,0,0),.883,.17,INK,level,-1,40,.35)
		halo(Vector3(s*.978,0,0),.810,.096,STEEL,level,.42)
		cyl(Vector3(s*.98,0,0),.258,.21,VOID,level,.258,12)
		for j in range(5):
			var a:=j*TAU/5.0
			cyl(Vector3(s*.99,.570*cos(a),.570*sin(a)),.094,.052,BLUE,level,-1,16)
	bar(Vector3(.45,-.62,.3),Vector3(.99,-.90,.38),.041,GOLD)
	bar(Vector3(.99,-.90,.38),Vector3(1.29,-.82,.20),.045,ORANGE)

func _vessel(gauge:bool,lens:bool) -> void:
	var body:=BLUE if gauge else TEAL
	cyl(Vector3(0,-.25,0),.60,1.31,body,Vector3.ZERO,.59,36,.21,.34)
	cyl(Vector3(0,.51,0),.364,.30,body,Vector3.ZERO,.59,36,.21,.34)
	cyl(Vector3(0,.74,0),.349,.21,JADE,Vector3.ZERO,.353,28,.14,.39)
	cyl(Vector3(0,.88,0),.371,.15,INK)
	for i in range(18):
		var a:=i*TAU/18.0
		cube(Vector3(.372*sin(a),.876,.372*cos(a)),Vector3(.036,.115,.035),STEEL,Vector3(0,rad_to_deg(a),0))
	halo(Vector3(0,.648,0),.35,.041,GOLD)
	halo(Vector3(0,-.291,0),.603,.064,STEEL)
	halo(Vector3(0,-.849,0),.583,.095,INK)
	if lens:
		front(Vector3(0,-.128,.58),.410,.107,INK,.54,.3)
		front_ring(Vector3(0,-.128,.662),.339,.050,GOLD)
		dome(Vector3(0,-.128,.657),Vector3(.617,.617,.155),GLASS,Vector3.ZERO,.32,.20)
		front_ring(Vector3(0,-.129,.743),.220,.027,JADE,.07)
		part_label("R-04",Vector3(0,-.636,.592),BONE,.0038)
		return
	var panel:=Vector3(0,-.15,.562)
	box(panel,Vector3(.72,.92,.053),INK,.025)
	box(panel+Vector3(0,0,.039),Vector3(.59,.72,.034),GLASS,.014,Vector3.ZERO,.24,.24)
	box(panel+Vector3(0,-.214,.062),Vector3(.533,.262,.012),TEAL,.01)
	for i in range(7):
		cube(panel+Vector3(.18,.30-i*.090,.061),Vector3(.12 if i%3==0 else .075,.026,.014),BONE)
	if gauge:
		for i in range(5):
			front(Vector3(-.42,.152-i*.122,.430),.062,.119,GOLD,0,.56,0,14)
		part_label("TIDE METER",Vector3(0,-.672,.592),JADE,.0036)
	else:
		box(Vector3(0,-.647,.584),Vector3(.644,.187,.047),BONE,.013)
		part_label("B-17     0.8",Vector3(0,-.645,.612),INK,.00335)
		for i in range(5): cube(Vector3(-.23+i*.103,.266,.511),Vector3(.070,.042,.048),JADE)

func _pear() -> void:
	# One continuous skin profile. Hue varies by vertex with a slight vertical rib.
	var contours: Array[Vector2]=[
		Vector2(-.86,.045),Vector2(-.833,.23),Vector2(-.75,.405),Vector2(-.60,.568),
		Vector2(-.39,.655),Vector2(-.16,.641),Vector2(.02,.556),Vector2(.22,.447),
		Vector2(.45,.378),Vector2(.59,.313),Vector2(.684,.209),Vector2(.724,.058)
	]
	var st:=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var verts:=PackedVector3Array()
	var tones:=PackedColorArray()
	var segments:=40
	for i in range(contours.size()):
		var y:=contours[i].x
		var radius:=contours[i].y
		for j in range(segments):
			var a:=TAU*j/segments
			var ratio:=1.0+sin(a*5.0+y*2.0)*.017+cos(a*3.0-y)*.019
			var warmth:=clampf(0.55+cos(a)*0.33+y*.25+sin(a*3.0+y*7.0)*.041,0.0,1.0)
			verts.append(Vector3(-.096*maxf(0.0,y)+cos(a)*radius*ratio,y,sin(a)*radius*.93*ratio))
			tones.append(Color("#c25f38").lerp(Color("#ffd27e"),warmth))
	for i in range(contours.size()-1):
		for j in range(segments):
			var a:=i*segments+j
			var b:=i*segments+(j+1)%segments
			for index in [a,b,a+segments,b,b+segments,a+segments]:
				st.set_color(tones[index])
				st.add_vertex(verts[index])
	st.index()
	st.generate_normals()
	var skin:=mesh(root,st.commit(),Vector3.ZERO,Color.WHITE,Vector3.ZERO,.02,.45)
	var m:=material(Color.WHITE,.021,.451).duplicate() as StandardMaterial3D
	m.vertex_color_use_as_albedo=true
	skin.material_override=m
	for i in range(17):
		var a:=i*2.399
		var y:=-.625+float((i*11)%23)*.051
		var low:=0
		while low+1<contours.size()-1 and contours[low+1].x<y: low+=1
		var radius:=lerpf(contours[low].y,contours[low+1].y,inverse_lerp(contours[low].x,contours[low+1].x,y))+.006
		dome(Vector3(-.096*maxf(0.0,y)+cos(a)*radius,y,sin(a)*radius*.93),Vector3.ONE*(.025+float(i%3)*.008),ORANGE)
	bar(Vector3(-.14,.63,0),Vector3(-.04,.943,.03),.13,BURG)
	dome(Vector3(.27,.90,.052),Vector3(.72,.18,.29),TEAL,Vector3(8,4,35))
	bar(Vector3(-.005,.810,.171),Vector3(.60,1.05,.10),.032,JADE)

func _jar() -> void:
	cyl(Vector3(0,-.21,0),.62,1.19,TEAL,Vector3.ZERO,.59,36,.16,.24)
	cyl(Vector3(0,.42,0),.647,.19,STEEL,Vector3.ZERO,.60,36,.25,.36)
	halo(Vector3(0,.524,0),.571,.103,BONE)
	halo(Vector3(0,-.78,0),.579,.101,JADE)
	box(Vector3(0,-.126,.56),Vector3(.854,.674,.103),BLUE,.050,Vector3.ZERO,.09,.28)
	box(Vector3(0,-.115,.62),Vector3(.723,.511,.068),GOLD,.051,Vector3.ZERO,.11,.30,.19)
	part_label("WINTER  JELLY",Vector3(0,-.53,.589),BONE,.0036)
	for i in range(9):
		var a:=i*TAU/9.0
		cube(Vector3(.642*sin(a),.435,.642*cos(a)),Vector3(.083,.159,.056),INK,Vector3(0,rad_to_deg(a),0))

func _seed_pod() -> void:
	for s in [-1.0,1.0]:
		dome(Vector3(s*.208,-s*.061,-.04),Vector3(1.69,.39,.94),TEAL,Vector3(0,0,21),.07,.45)
	for i in range(4):
		var x:=-.58+.38*i
		dome(Vector3(x,x*.38,.408),Vector3(.356,(.28 if i in [0,3] else .369),.35),GOLD,Vector3(0,0,25),.13,.33)
	bar(Vector3(-.92,-.419,.02),Vector3(1.08,.42,.02),.062,JADE)
	bar(Vector3(.82,.35,.02),Vector3(1.193,.658,-.07),.075,BLUE)

func _harness() -> void:
	box(Vector3(-.85,-.05,0),Vector3(.58,1.38,.51),TEAL,.060)
	box(Vector3(.855,-.05,0),Vector3(.49,1.38,.47),INK,.052)
	for i in range(5):
		var yy:=-.51+i*.243
		var co:Color=[GOLD,JADE,PURPLE,ORANGE,BLUE][i]
		var p:=Vector3(-.56,yy,.035)
		for j in range(1,12):
			var t:=j/11.0
			var q:=Vector3(-.56+t*1.181,yy+sin(t*PI)*(.137+float(i)*.043),sin(t*PI)*.271)
			bar(p,q,.082,co); p=q
		for ex in [-.9,.866]:
			cube(Vector3(ex,yy,.265),Vector3(.132,.125,.075),co)
	for s in [-1.0,1.0]:
		screw(Vector3(s*.84,.548,.282),.067,GOLD)
	part_label("J-12",Vector3(-.85,-.069,-.264),BONE,.0037,Vector3(0,180,0))
func _cargo(cold:bool) -> void:
	box(Vector3.ZERO,Vector3(2.36,1.44,.81),BLUE if cold else INK,.107,Vector3.ZERO,.16,.38)
	box(Vector3(0,.413,0),Vector3(2.38,.450,.85),STEEL,.041)
	box(Vector3(0,.188,0),Vector3(2.41,.129,.896),RUBBER,.039)
	for s in [-1.0,1.0]:
		box(Vector3(s*.88,0,.385),Vector3(.22,1.28,.14),JADE if cold else TEAL,.039)
		box(Vector3(s*.885,-.03,.462),Vector3(.13,.222,.06),GOLD,.027)
		screw(Vector3(s*.87,-.557,.461),.057,ORANGE)
		box(Vector3(s*.94,-.682,-.06),Vector3(.344,.119,.696),RUBBER,.045)
		if not cold:
			for x in [-.72,-.39,-.06,.27,.60]:
				box(Vector3(x,-.242,s*.404),Vector3(.151,.681,.081),BLUE,.028)
	box(Vector3(0,-.079,.493),Vector3(.512,.348,.074),INK,.024)
	box(Vector3(0,-.001,.539),Vector3(.404,.137,.042),GOLD if not cold else JADE,.018)
	if cold:
		for p in [Vector3(.0,-.091,.547)]:
			cube(p,Vector3(.162,.051,.041),GLASS)
			cube(p,Vector3(.050,.146,.041),GLASS)
	part_label("FOLDLOCK" if not cold else "INSULATED",Vector3(0,.430,.432),INK,.0035)
	part_label("STATION METER / 2",Vector3(0,-.379,-.44),JADE,.0030,Vector3(0,180,0))

func _ration() -> void:
	box(Vector3.ZERO,Vector3(1.55,1.78,.41),BURG,.066,Vector3.ZERO,.106,.71)
	box(Vector3(0,.022,.18),Vector3(1.32,1.716,.175),ORANGE,.062,Vector3.ZERO,.04,.53)
	for s in [-1.0,1.0]:
		box(Vector3(0,s*.818,0),Vector3(1.53,.126,.37),GOLD,.03)
		for i in range(12):
			cube(Vector3(-.66+i*.12,s*.81,.194),Vector3(.040,.090,.039),ORANGE)
	box(Vector3(0,-.06,.262),Vector3(1.19,.74,.049),BONE,.02)
	cube(Vector3(-.38,-.061,.290),Vector3(.142,.495,.021),BURG)
	part_label("NIGHT MESS",Vector3(.14,.06,.293),BURG,.0036)
	part_label("SHIFT / 03",Vector3(.13,-.175,.297),INK,.00285)
	strip(Vector3(-.46,-.549,-.223),.94,BONE)
	part_label("SEALED",Vector3(0,.3,-.211),JADE,.0033,Vector3(0,180,0))

func _bento() -> void:
	for y in [-.454,.107]:
		box(Vector3(0,y,0),Vector3(1.90,.69,.92),BURG,.092,Vector3.ZERO,.08,.61)
		box(Vector3(0,y+.238,0),Vector3(1.94,.144,.94),ORANGE,.039)
		box(Vector3(0,y+.063,.449),Vector3(.42,.235,.10),INK,.035)
		box(Vector3(0,y+.114,.51),Vector3(.23,.061,.033),GOLD,.011)
	for x in [-.57,.57]:
		box(Vector3(x,-.192,.465),Vector3(.116,1.367,.075),BONE,.021)
		box(Vector3(x,.460,0),Vector3(.114,.064,.916),BONE,.020)
	bar(Vector3(-.43,.485,.078),Vector3(.818,.75,.234),.051,GOLD)
	bar(Vector3(-.458,.477,-.054),Vector3(.794,.74,.101),.051,GOLD)
	part_label("DAWN",Vector3(0,-.583,.476),BONE,.00346)

func _ticket(ferry:bool) -> void:
	var paper:=GOLD if ferry else MAUVE
	var ink:=BURG if ferry else INK
	box(Vector3.ZERO,Vector3(2.35,1.14,.091),paper,.025,Vector3.ZERO,.08,.57)
	box(Vector3(0,.310,.050),Vector3(2.31,.218,.017),ink,.006)
	box(Vector3(0,.278,.061),Vector3(2.28,.036,.014),BONE,.005)
	box(Vector3(-.63,-.151,.051),Vector3(.607,.352,.027),BONE,.008)
	box(Vector3(-.63,-.150,.069),Vector3(.23,.193,.023),GLASS if ferry else GOLD,.007)
	cube(Vector3(.787,-.15,.066),Vector3(.072,.606,.013),TEAL)
	for i in range(6): cube(Vector3(.72-i*.105,-.286,.057),Vector3(.035+float(i%3)*.017,.107,.012),ink)
	for i in range(5): front(Vector3(1.058,.365-i*.167,.058),.04,.016,ink,0.0)
	part_label("LAST FERRY" if ferry else "BERTH CREDIT",Vector3(0,.299,.071),MILK,.00336)
	part_label("07 / B17",Vector3(.193,-.109,.063),MILK,.003)
	part_label("TIDELADDER",Vector3(0,-.026,-.052),ink,.0047,Vector3(0,180,0))

func _relay() -> void:
	box(Vector3.ZERO,Vector3(1.74,1.62,.20),TEAL,.039)
	box(Vector3(0,.03,.14),Vector3(1.24,1.24,.134),INK,.052)
	box(Vector3(0,.03,.22),Vector3(.80,.80,.075),PURPLE,.031,Vector3.ZERO,.33,.31)
	box(Vector3(0,.03,.262),Vector3(.28,.21,.022),GOLD,.009)
	for i in range(7):
		var offset:=-.62+i*.205
		for s in [-1.0,1.0]:
			box(Vector3(s*.970,offset,.071),Vector3(.325,.090,.081),GOLD,.012)
			box(Vector3(offset,s*.862,.071),Vector3(.090,.283,.081),GOLD,.012)
			cube(Vector3(.654*s,offset,.104),Vector3(.166,.033,.026),JADE)
	part_label("ER-4",Vector3(0,.63,.209),BONE,.0029)
	for y in [-.575,-.691]: cube(Vector3(-.55,y,-.119),Vector3(.622,.041,.025),INK)

func _stamp() -> void:
	box(Vector3(0,-.703,0),Vector3(1.630,.337,1.018),INK,.061,Vector3.ZERO,.36,.4)
	box(Vector3(0,-.887,0),Vector3(1.54,.132,.967),BURG,.027)
	cyl(Vector3(0,-.33,0),.282,.60,ORANGE,Vector3.ZERO,.394,24,.22)
	dome(Vector3(0,.22,0),Vector3(1.22,.95,1.12),BURG,Vector3.ZERO,.11,.30)
	halo(Vector3(0,.091,0),.591,.094,GOLD)
	front(Vector3(0,-.013,.604),.196,.104,GOLD,.48,.28,0.0,10)
	part_label("H-17",Vector3(0,-.013,.666),INK,.0031)
	for i in range(8): box(Vector3(-.61+i*.172,-.959,0),Vector3(.078,.033,.60),ORANGE,.004)

func _lantern() -> void:
	box(Vector3(0,-.036,0),Vector3(1.08,1.65,.77),BLUE,.065,Vector3.ZERO,.36,.41)
	for sign_ in [-1.0,1.0]:
		box(Vector3(sign_*.433,.053,.40),Vector3(.170,1.45,.131),INK,.033)
		box(Vector3(sign_*.558,.114,.07),Vector3(.105,.738,.367),STEEL,.030)
	box(Vector3(0,.144,.379),Vector3(.745,.848,.179),ORANGE,.042)
	box(Vector3(0,.151,.486),Vector3(.548,.665,.104),GOLD,.045,Vector3.ZERO,.17,.29,.63)
	box(Vector3(0,.148,.548),Vector3(.309,.524,.039),BONE,.015,Vector3.ZERO,.06,.26,.61)
	halo(Vector3(0,.864,0),.287,.124,TEAL,Vector3(90,0,0))
	box(Vector3(0,-.809,0),Vector3(1.191,.197,.841),RUBBER,.04)
	part_label("LOW BEAM",Vector3(0,-.535,.403),JADE,.0029)
	for i in range(5): cube(Vector3(-.31+i*.153,.07,-.405),Vector3(.082,.789,.045),INK)

func _dial() -> void:
	front(Vector3.ZERO,.884,.434,INK,.38,.37,0,44)
	front_ring(Vector3(0,0,.237),.768,.09,ORANGE)
	front(Vector3(0,0,.261),.704,.047,BONE,.09,.38)
	for j in range(13):
		var a:=deg_to_rad(-35.0+j*21.2)
		cube(Vector3(.61*cos(a),.61*sin(a),.29),Vector3(.125,.031,.022),INK,Vector3(0,0,rad_to_deg(a)))
	var angle:=deg_to_rad(63)
	var tip:=Vector3(.57*cos(angle),.57*sin(angle),.344)
	bar(Vector3(-.12,-.171,.345),tip,.061,BURG)
	front(Vector3(0,0,.346),.112,.067,GOLD,.21)
	cyl(Vector3(0,-.928,0),.301,.54,ORANGE,Vector3.ZERO,.29,6,.55)
	part_label("BORE PRESSURE",Vector3(0,-.425,.303),INK,.0033)
	front_ring(Vector3(0,0,-.226),.661,.086,STEEL)

func _star_chart() -> void:
	for i in range(3):
		var xx:=-.75+.75*i
		var rot:=Vector3(0,[-17.,10.,-17.][i],0)
		box(Vector3(xx,0,0),Vector3(.799,1.46,.105),PLUM,.024,rot)
		box(Vector3(xx,0,.053),Vector3(.698,1.331,.022),MAUVE,.010,rot)
		for j in range(4):
			cube(Vector3(xx,-.45+.253*j,.108),Vector3(.629,.006,.019),PURPLE,rot)
			cube(Vector3(xx-.222+.15*j,0,.108),Vector3(.004,1.14,.019),PURPLE,rot)
		for j in range(3):
			var p:=Vector3(xx-.274+j*.221,(-.372+float((i*3+j*5)%11)*.074),.142)
			front(p,.055,.025,BONE,0,.55,.14,6)
			if j<2: bar(p,p+Vector3(.227,(j%2-.5)*.252,-.011),.02,JADE)
		strip(Vector3(xx-.302,-.575,.124),.522,BONE)
	part_label("FAULT LINE / 17",Vector3(0,-.48,-.095),JADE,.0031,Vector3(0,180,0))

func _scale_model() -> void:
	box(Vector3(0,-.85,0),Vector3(1.34,.245,.81),INK,.055)
	cyl(Vector3(0,-.173,0),.113,1.44,ORANGE,Vector3.ZERO,.119,10,.50)
	front(Vector3(0,.572,.157),.327,.299,INK,.33)
	front(Vector3(0,.571,.318),.243,.035,BONE,.12)
	front_ring(Vector3(0,.572,.344),.244,.035,GOLD)
	bar(Vector3(0,.571,.349),Vector3(.137,.714,.349),.031,BURG)
	bar(Vector3(-1.05,.392,.04),Vector3(1.05,.392,.04),.095,STEEL)
	for s in [-1.0,1.0]:
		var x:float=s*.886
		for corner in [Vector3(-.31,-.491,.176),Vector3(.31,-.491,.176),Vector3(0,-.491,-.219)]:
			bar(Vector3(x,.394,.066),Vector3(x,0,0)+corner,.024,BONE)
		cyl(Vector3(x,-.52,.027),.366,.085,GOLD,Vector3.ZERO,.245,24,.39)
		halo(Vector3(x,-.475,.027),.363,.035,ORANGE)
	part_label("QUAY / 02",Vector3(0,-.848,.418),JADE,.0035)

func _shawl() -> void:
	for i in range(5):
		var at:=Vector3(-.064+i*.028,-.63+i*.22,-.061-i*.031)
		box(at,Vector3(1.91-i*.033,.224,.93),ORANGE if i%2==0 else BURG,.058,Vector3(0,float(i%3)*3.0,0),0.0,.86)
		for j in range(11):
			cube(at+Vector3(-.79+j*.149,.092,.481),Vector3(.089,.035,.012),GOLD)
		box(at+Vector3(-.601,0,.468),Vector3(.14,.205,.035),BONE,.015,Vector3.ZERO,0.0,.87)
		box(at+Vector3(.499,0,.468),Vector3(.09,.197,.035),BONE,.015,Vector3.ZERO,0.0,.87)
	for j in range(16):
		var x:=-.83+j*.109
		bar(Vector3(x,.294,.381),Vector3(x-.04,.126-float(j%3)*.048,.587),.032,GOLD)

func _radio() -> void:
	box(Vector3.ZERO,Vector3(2.24,1.46,.67),BURG,.080,Vector3.ZERO,.19,.47)
	box(Vector3(0,0,.334),Vector3(2.11,1.31,.098),INK,.047)
	for x in [-.936,.933]:
		screw(Vector3(x,-.511,.394),.052,STEEL)
		screw(Vector3(x,.549,.394),.052,STEEL)
	front(Vector3(-.493,-.030,.394),.497,.056,RUBBER,.23)
	front_ring(Vector3(-.494,-.030,.430),.453,.039,STEEL)
	for i in range(7):
		var yy:=-.35+.104*i
		cube(Vector3(-.496,yy,.439),Vector3(.775*sqrt(maxf(.17,1.0-pow(yy/.434,2))),.035,.019),STEEL)
	box(Vector3(.553,.342,.409),Vector3(.738,.275,.047),BLUE,.014)
	box(Vector3(.553,.344,.443),Vector3(.606,.130,.023),TEAL,.010,Vector3.ZERO,.10,.61,.21)
	for i in range(9):
		cube(Vector3(.289+i*.066,.364,.458),Vector3(.018,.055,.013),JADE)
	cube(Vector3(.67,.35,.478),Vector3(.031,.13,.021),GOLD)
	for x in [.383,.758]:
		front(Vector3(x,-.222,.451),.135,.159,RUBBER,.17,.44,0,16)
		cube(Vector3(x,-.160,.543),Vector3(.023,.096,.020),BONE)
	bar(Vector3(.81,.65,-.26),Vector3(1.16,1.285,-.187),.071,STEEL)
	bar(Vector3(1.16,1.285,-.187),Vector3(1.42,1.74,-.131),.039,GOLD)
	part_label("CHOIR",Vector3(.55,.026,.40),BONE,.00375)
	for i in range(6): cube(Vector3(-.54+i*.252,.21,-.353),Vector3(.112,.484,.048),VOID)

func _industry(k:String):
	var shades={"raw_water":BONE,"cleansed_water":GLASS,"sealed_casing":MILK,"glimmer_draught":MAUVE,"sealed_reagent":ORANGE}
	if shades.has(k):
		var tint:Color=shades[k]
		var radius:float=.42 if k=="sealed_casing" else (.23 if k=="sealed_reagent" else .33)
		var neck:float=.18 if k=="glimmer_draught" else radius*.77
		cyl(Vector3.ZERO,radius,1.04,tint)
		cyl(Vector3(0,.6,0),neck,.16,tint,Vector3.ZERO,radius)
		cyl(Vector3(0,.74,0),neck,.15,STEEL)
		for y in [-.49,.48]:halo(Vector3(0,y,0),radius,.055,INK)
		for i in range(6):cube(Vector3(-.04,i*.105-.32,radius),Vector3(.12 if i%2 else .21,.018,.018),VOID)
		if k=="raw_water":
			for i in range(9):dome(Vector3(sin(i)*.17,-.43+.06*(i%3),radius*.91),Vector3(.07,.06,.06),BURG)
		elif k=="glimmer_draught":
			for j in range(3):halo(Vector3(0,.13+j*.1,0),radius,.035,GOLD)
		elif k=="sealed_reagent":box(Vector3(0,.57,radius),Vector3(.15,.44,.035),BURG,.01)
		elif k=="sealed_casing":front(Vector3(0,.2,radius),.13,.05,GOLD)
		else:halo(Vector3(0,.34,0),radius,.04,JADE,Vector3.ZERO,.2,.4)
	elif k in ["filter_mesh","spent_filter"]:
		var spent:bool=k=="spent_filter"
		cyl(Vector3.ZERO,.29,1.1,VOID)
		for i in range(20):
			var a:=i*PI/10
			box(Vector3(sin(a)*.31,0,cos(a)*.31),Vector3(.065,1,.13),[BURG,ORANGE,INK][i%3] if spent else BONE,.01,Vector3(0,i*18,0))
		for y in [-.52,.52]:cyl(Vector3(0,y,0),.4,.11,STEEL)
		halo(Vector3(0,.59,0),.18,.08,RUBBER)
	elif k in ["substrate_pod","bud_kernel","braid_bloom"]:
		cyl(Vector3(0,-.37,0),.43,.49,TEAL,Vector3.ZERO,.28)
		halo(Vector3(0,-.12,0),.43,.055,GOLD)
		cyl(Vector3(0,-.11,0),.39,.03,INK)
		for i in range(7):
			var a:=i*TAU/7
			dome(Vector3(sin(a)*.27,-.06,cos(a)*.27),Vector3(.13,.12,.13),BONE)
		if k=="bud_kernel":dome(Vector3(0,.14,0),Vector3(.42,.57,.41),GOLD,Vector3(0,0,22))
		if k=="braid_bloom":
			cyl(Vector3(0,.24,0),.04,.7,JADE)
			for j in range(8):dome(Vector3(.13*(-1 if j%2 else 1),.03+j*.085,0),Vector3(.14,.39,.15),JADE if j<5 else GOLD,Vector3(0,0,44 if j%2==0 else -44))
	elif k=="nutrient_feed":
		for i in range(4):
			cyl(Vector3(0,i*.17-.26,0),.45,.15,GOLD if i%2 else ORANGE,Vector3.ZERO,.45,8)
		box(Vector3.ZERO,Vector3(.29,.71,.94),TEAL)
		for x in [-.07,0,.07]:cube(Vector3(x,0,.48),Vector3(.03,.26,.02),BONE)
	elif k=="tidal_egg":
		cyl(Vector3(0,-.37,0),.49,.22,INK)
		for i in range(6):dome(Vector3(sin(i*1.047)*.3,-.1,cos(i*1.047)*.3),Vector3(.25,.38,.25),GLASS)
		dome(Vector3(0,.09,0),Vector3(.39,.56,.39),JADE)
	elif k=="lumen_fish":
		dome(Vector3(.06,0,0),Vector3(1.2,.56,.38),TEAL)
		for sign0 in [-1,1]:
			dome(Vector3(-.55,.135*sign0,0),Vector3(.21,.52,.1),GLASS,Vector3(0,0,sign0*47))
			dome(Vector3(.44,.056,.145*sign0),Vector3(.09,.09,.05),GOLD)
			for j in range(6):dome(Vector3(.28-j*.11,.02,.19*sign0),Vector3(.05,.055,.035),JADE)
	elif k=="luminescent_filament":
		cyl(Vector3.ZERO,.23,.88,INK)
		for j in range(15):halo(Vector3(0,-.37+j*.053,0),.29,.047,GLASS if j%3 else JADE,Vector3.ZERO,.12,.35)
		for y in [-.44,.44]:cyl(Vector3(0,y,0),.41,.09,STEEL)
	elif k=="resonator":
		box(Vector3(0,-.35,0),Vector3(.25,.74,.23),INK)
		box(Vector3.ZERO,Vector3(.76,.13,.23),GOLD)
		for x in [-.31,.31]:box(Vector3(x,.35,0),Vector3(.14,.79,.21),GOLD)
		front(Vector3(0,0,.15),.095,.07,GLASS)
	else:
		box(Vector3.ZERO,Vector3(1.1,.76,.36),INK,.06)
		for i in range(7):box(Vector3(i*.12-.36,-.43,0),Vector3(.055,.14,.17),GOLD,.008)
		for j in range(3):halo(Vector3(0,0,.2),.1+.05*j,.03,GLASS,Vector3(90,0,0))
		for x in [-.44,.44]:
			for y in [-.27,.27]:front(Vector3(x,y,.19),.04,.05,STEEL)
