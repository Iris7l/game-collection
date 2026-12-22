extends RefCounted
## First-party tape geometry derived from PairStudyR1 (see asset provenance).
## Receives only a public shape and marks. No stock/title/fee/command access.
const BLUE:=Color("#37636c")
const DULL:=Color("#24434f")
const PAPER:=Color("#dec094")
const INK:=Color("#171e2b")
const BRASS:=Color("#ad8b5a")
const SCRATCH:=Color("#c8b4a5")

static func mat(col:Color,roughness:=.78,metal:=.0)->StandardMaterial3D:
	var m:=StandardMaterial3D.new()
	m.albedo_color=col
	m.roughness=roughness
	m.metallic=metal
	return m

static func mesh(o:Node3D,id:String,source:Mesh,p:Vector3,m:Material)->MeshInstance3D:
	var x:=MeshInstance3D.new()
	x.name=id
	x.mesh=source
	x.position=p
	x.material_override=m
	o.add_child(x)
	return x

static func b(o:Node3D,id:String,p:Vector3,s:Vector3,m:Material)->MeshInstance3D:
	var g:=BoxMesh.new()
	g.size=s
	return mesh(o,id,g,p,m)

static func mark_seg(o:Node3D,id:String,a:Vector2,bx:Vector2,mid:Vector3,sc:float,m:Material,flip:=false)->void:
	# Two relief panels are mechanically different pieces, not a single rotating decal.
	var q:=Vector2(-1,1) if flip else Vector2.ONE
	var d:=(bx-a)*sc*q
	var p:=(a+bx)*.5*sc*q
	var mi:=b(o,id,mid+Vector3(p.x,p.y,0),Vector3(maxf(.012,d.length()),.018,.012),m)
	mi.rotation.z=atan2(d.y,d.x)

static func rings(n:int)->Array:
	match n:
		0:
			var p:Array=[]
			for k in range(13):
				var x:float=float(k)*PI/6
				p.append(Vector2(cos(x)*.92,sin(x)*.92))
			return [p,[Vector2(-.14,0),Vector2(.14,0)]]
		1:return [[Vector2(-.90,-.76),Vector2(0,.95),Vector2(.90,-.76),Vector2(-.90,-.76)]]
		2:return [[Vector2(-.8,-.8),Vector2(.8,-.8),Vector2(.8,.8),Vector2(-.8,.8),Vector2(-.8,-.8)],[Vector2(-.8,-.8),Vector2(.8,.8)]]
		3:return [[Vector2(-.68,.94),Vector2(-.68,0),Vector2(.68,0),Vector2(.68,.94)],[Vector2(0,.94),Vector2(0,-.9)]]
		4:return [[Vector2(-1,.65),Vector2(-.5,-.75),Vector2(0,.30),Vector2(.5,-.75),Vector2(1,.65)]]
		5:return [[Vector2(-.98,0),Vector2(.98,0)],[Vector2(0,-.94),Vector2(0,.94)]]
	return []

static func spool(o:Node3D,n:String,at:Vector3,rad:float,depth:float,m:Material)->MeshInstance3D:
	var c:=CylinderMesh.new()
	c.top_radius=rad
	c.bottom_radius=rad
	c.height=depth
	c.radial_segments=24
	var x:=mesh(o,n,c,at,m)
	x.rotation_degrees.x=90
	return x

static func block(o:Node3D,id:String,size:Vector3,cut:float,m:Material)->void:
	var w:=size.x
	var h:=size.y
	var q:=[Vector2(-w/2+cut,-h/2),Vector2(w/2-cut,-h/2),Vector2(w/2,-h/2+cut),Vector2(w/2,h/2-cut),Vector2(w/2-cut,h/2),Vector2(-w/2+cut,h/2),Vector2(-w/2,h/2-cut),Vector2(-w/2,-h/2+cut)]
	var vs:=PackedVector3Array()
	for side in [-1.0,1.0]:
		for a in q:vs.append(Vector3(a.x,a.y,side*size.z*.5))
	var brush:=SurfaceTool.new()
	brush.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in range(1,7):
		for j in [0,i,i+1,8,8+i+1,8+i]:brush.add_vertex(vs[j])
	for i in range(8):
		var j:=posmod(i+1,8)
		for k in [i,8+i,8+j,i,8+j,j]:brush.add_vertex(vs[k])
	brush.generate_normals()
	mesh(o,id,brush.commit(),Vector3.ZERO,m)

static func panels(o:Node3D,marks:Dictionary,front:Vector3,back:Vector3)->void:
	var base:=mat(PAPER,.81)
	var shadow:=mat(INK,.78)
	var gloss:=mat(BRASS,.65)
	b(o,"RaisedIvoryFrontPrintPlate",front,Vector3(.481,.254,.035),base)
	b(o,"RaisedIvoryBackPrintPlate",back,Vector3(.481,.254,.035),base)
	for side in [-1,1]:
		b(o,"FrontPlateFixedFastener",front+Vector3(.214*float(side),.102,.020),Vector3(.024,.019,.012),shadow)
		b(o,"BackPlateFixedFastener",back+Vector3(.214*float(side),.102,-.020),Vector3(.024,.019,.012),shadow)
	if marks.is_empty():return
	var at:=front+Vector3(-.127,0,.022)
	for run in rings(int(marks.front)):
		for i in range(run.size()-1):mark_seg(o,"OriginalFrontCastDie",run[i],run[i+1],at,.074,shadow)
	b(o,"FrontDieDivider",front+Vector3(-.029,0,.022),Vector3(.011,.207,.008),gloss)
	var count:=int(marks.rib_pattern)
	for i in range(3):
		var p:=front+Vector3(.032+.067*i,0,.024)
		if count==2 and i==1:
			b(o,"SplitMiddleRaisedRibEnd",p+Vector3(0,.058,0),Vector3(.025,.061,.012),shadow)
			b(o,"SplitMiddleRaisedRibEnd",p+Vector3(0,-.058,0),Vector3(.025,.061,.012),shadow)
		else:b(o,"ContinuousRaisedRib",p,Vector3(.025,.176,.012),shadow)
	for run in rings(3+int(marks.back)):
		for i in range(run.size()-1):mark_seg(o,"IndependentRearCastDie",run[i],run[i+1],back+Vector3(0,0,-.026),.092,shadow,true)

static func scuffs(o:Node3D,marks:Dictionary,side:float,rail:float)->void:
	if marks.is_empty():return
	var cut:=mat(SCRATCH,.92)
	# Noncolor surface detail projects only the legal rib channel, no new grade rule.
	for signum in [-1.0,1.0]:
		if int(marks.rib_pattern)==3:
			b(o,"SideContinuousRail",Vector3(signum*side,rail,0),Vector3(.016,.143,.015),cut)
		else:
			for i in range(3):
				var seg:=b(o,"SideErosionSegment",Vector3(signum*side,rail+.049-i*.051,-.055+i*.044),Vector3(.016,.048,.018),cut)
				seg.rotation_degrees.x=31

static func create(look:Dictionary)->Node3D:
	if look.get("mesh_id","")!="memory_tape" or look.get("footprint",[])!=[2,1]:return null
	var marks:Dictionary=look.get("marks",{})
	if marks.size()!=3 or not marks.has_all(["front","back","rib_pattern"]):return null
	if int(marks.front) not in [0,1,2] or int(marks.back) not in [0,1,2] or int(marks.rib_pattern) not in [2,3]:return null
	var o:=Node3D.new()
	var seal:=mat(DULL,.76,.16)
	var dark:=mat(INK,.68,.12)
	var dullgold:=mat(BRASS,.57,.39)
	var copper:=mat(Color("#a76f48"),.49,.32)
	o.name="OriginalTapeShell"
	var seam:=mat(Color("#635953"),.67,.04)
	var olive:=mat(Color("#78715c"),.51,.08)
	block(o,"TapeCartridgeContinuousShell",Vector3(1.29,.778,.249),.052,olive)
	block(o,"HalfThicknessProtectiveSeam",Vector3(1.30,.780,.10),.050,seam)
	b(o,"RecessedWindowFrame",Vector3(0,.108,.131),Vector3(1.048,.310,.031),dark)
	b(o,"SpoolLedge",Vector3(0,.103,.153),Vector3(.966,.256,.016),seal)
	b(o,"BandBetweenTurbines",Vector3(0,.111,.167),Vector3(.588,.11,.016),copper)
	for side in [-1.0,1.0]:
		var at:=Vector3(side*.258,.125,.178)
		spool(o,"ActualSpoolReel",at,.135,.030,dullgold)
		spool(o,"DarkSpoolHub",at+Vector3(0,0,.019),.058,.018,dark)
		for i in range(6):
			var dir:=float(i)*TAU/6
			spool(o,"SixPhysicalSpoolVoids",at+Vector3(cos(dir)*.091,sin(dir)*.091,.029),.018,.011,dark)
		b(o,"CaseSideImpactBumper",Vector3(side*.654,-.008,0),Vector3(.024,.423,.21),seal)
		b(o,"UpperSpoolPivotBolt",Vector3(side*.551,.279,.125),Vector3(.039,.037,.02),copper)
		b(o,"LowerSeamGuide",Vector3(side*.548,-.319,-.116),Vector3(.093,.026,.04),dullgold)
	b(o,"LowerTapeGuard",Vector3(0,-.392,.041),Vector3(.98,.035,.187),dark)
	b(o,"ReverseMountRibbon",Vector3(0,.211,-.132),Vector3(.915,.158,.036),seal)
	for i in range(3):b(o,"RearGuideGroove",Vector3(-.280+i*.282,.221,-.154),Vector3(.068,.061,.011),dullgold)
	panels(o,marks,Vector3(0,-.211,.143),Vector3(0,-.102,-.145))
	scuffs(o,marks,.671,-.022)
	return o
