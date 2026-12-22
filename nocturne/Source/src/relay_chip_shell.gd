extends RefCounted
## Project NOCTURNE original. Pure visual leaf; does not own a visit or an item.

const BODY := Color("#233c40")
const RIM := Color("#48807c")
const BACK := Color("#3b4c53")
const RUBBER := Color("#242932")
const COPPER := Color("#ac7652")
const PORCELAIN := Color("#e4cb9c")
const INK := Color("#222834")
const TIN := Color("#8eaaa6")
const SHELL := [
	Vector2(-.39, -.42), Vector2(.36, -.42), Vector2(.47, -.31),
	Vector2(.47, .234), Vector2(.30, .425), Vector2(-.364, .425),
	Vector2(-.472, .31), Vector2(-.472, -.314)
]

static func _material(color: Color, rough: float, metal := 0.0) -> StandardMaterial3D:
	var out := StandardMaterial3D.new()
	out.albedo_color = color
	out.roughness = rough
	out.metallic = metal
	return out

static func _attach(parent: Node3D, label: String, part: Mesh, at: Vector3, material: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.name = label
	node.mesh = part
	node.material_override = material
	node.position = at
	parent.add_child(node, true)
	return node

static func _brick(parent: Node3D, label: String, at: Vector3, extent: Vector3, material: Material) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = extent
	return _attach(parent, label, mesh, at, material)

static func _shell(parent: Node3D, label: String, at: Vector3, factor: float, thickness: float, material: Material) -> void:
	var points := PackedVector3Array()
	var n: int = SHELL.size()
	for side: float in [-1.0, 1.0]:
		for q: Vector2 in SHELL:
			points.append(Vector3(q.x*factor, q.y*factor, thickness*.5*side))
	var triangles := SurfaceTool.new()
	triangles.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in range(1, n-1):
		for index: int in [0, i, i+1, n, n+i+1, n+i]:
			triangles.add_vertex(points[index])
	for i in range(n):
		var j := (i+1)%n
		for index: int in [i, n+i, n+j, i, n+j, j]:
			triangles.add_vertex(points[index])
	triangles.generate_normals()
	_attach(parent, label, triangles.commit(), at, material)

static func _line(parent: Node3D, label: String, a: Vector2, b: Vector2, start: Vector3, scale: float, direction: float, ink: Material) -> void:
	var flipped := Vector2(direction, 1)
	var mid := (a+b)*.5*scale*flipped
	var step := (b-a)*scale*flipped
	var stroke := _brick(parent, label, start+Vector3(mid.x, mid.y, 0), Vector3(step.length()+.019,.027,.012), ink)
	stroke.rotation.z = step.angle()

static func _paths(symbol: int) -> Array:
	match symbol:
		0:
			var arc := PackedVector2Array()
			for i in range(13):
				var angle := TAU*float(i)/12.0
				arc.append(Vector2(cos(angle),sin(angle))*.86)
			return [arc, [Vector2(-.096,0),Vector2(.096,0)]]
		1: return [[Vector2(0, .9),Vector2(-.88, -.70),Vector2(.88, -.70),Vector2(0, .9)]]
		2: return [[Vector2(-.77, -.77),Vector2(.77, -.77),Vector2(.77,.77),Vector2(-.77,.77),Vector2(-.77,-.77)],
			[Vector2(-.77,-.77),Vector2(.77,.77)]]
		3: return [[Vector2(-.68,.90),Vector2(-.68,0),Vector2(.68,0),Vector2(.68,.90)],
			[Vector2(0,.90),Vector2(0,-.93)]]
		4: return [[Vector2(-1,.65),Vector2(-.5,-.73),Vector2(0,.30),Vector2(.5,-.73),Vector2(1,.65)]]
		5: return [[Vector2(-.98,0),Vector2(.98,0)],[Vector2(0,-.94),Vector2(0,.94)]]
	return []

static func _glyph(parent: Node3D, label: String, center: Vector3, symbol: int, scale: float, direction: float, ink: Material) -> void:
	for path: Variant in _paths(symbol):
		for i in range(path.size()-1):
			_line(parent, label, path[i], path[i+1], center, scale, direction, ink)

static func _shape_is_valid(input: Dictionary) -> bool:
	if input.size()!=3 or not input.has_all(["mesh_id","footprint","marks"]): return false
	if typeof(input.mesh_id)!=TYPE_STRING or input.mesh_id!="relay_chip": return false
	if not (input.footprint is Array) or input.footprint.size()!=2: return false
	for span: Variant in input.footprint:
		if typeof(span)!=TYPE_INT or span!=1: return false
	if not (input.marks is Dictionary): return false
	var marks: Dictionary = input.marks
	if marks.size()!=3 or not marks.has_all(["front","back","rib_pattern"]): return false
	for key: String in ["front","back","rib_pattern"]:
		if typeof(marks[key])!=TYPE_INT: return false
	return marks.front in [0,1,2] and marks.back in [0,1,2] and marks.rib_pattern in [2,3]

static func create(appearance: Dictionary) -> Node3D:
	if not _shape_is_valid(appearance): return null
	var marks: Dictionary = appearance.marks
	var root := Node3D.new()
	root.name = "OriginalEchoRelayShell"
	var body := _material(BODY,.83,.09)
	var rim := _material(RIM,.68,.24)
	var rear := _material(BACK,.81,.13)
	var bumper := _material(RUBBER,.89)
	var contacts := _material(COPPER,.53,.36)
	var paper := _material(PORCELAIN,.80)
	var ink := _material(INK,.82)
	var tin := _material(TIN,.54,.30)
	_shell(root,"AsymmetricCeramicBody",Vector3.ZERO,1.0,.214,body)
	_shell(root,"InsetFaceCap",Vector3(0,0,.110),.88,.030,rim)
	_shell(root,"RearCapturedBackplate",Vector3(0,0,-.114),.92,.030,rear)
	_brick(root,"SideKeyTop",Vector3(-.468,.188,0),Vector3(.042,.116,.137),bumper)
	_brick(root,"SideKeyBottom",Vector3(-.468,-.201,0),Vector3(.042,.135,.137),bumper)
	_brick(root,"LowerTerminalRail",Vector3(0,-.363,.015),Vector3(.685,.103,.247),bumper)
	for i in range(5):
		_brick(root,"RecessedCopperContact",Vector3(-.259+.1295*i,-.383,.138),Vector3(.067,.063,.018),contacts)
	_brick(root,"IndependentFrontInscription",Vector3(-.027,.034,.141),Vector3(.670,.357,.029),paper)
	_brick(root,"FrontCastDivider",Vector3(.023,.033,.160),Vector3(.014,.293,.009),contacts)
	_glyph(root,"RaisedFaceGlyph",Vector3(-.191,.034,.164),int(marks.front),.138,1.0,ink)
	for i in range(3):
		var x := .081+.075*i
		if i==1 and marks.rib_pattern==2:
			for y: float in [-.055,.123]:
				_brick(root,"SeparatedFaceRib",Vector3(x,y,.163),Vector3(.038,.070,.014),ink)
		else:
			_brick(root,"ContinuousFaceRib",Vector3(x,.034,.163),Vector3(.038,.257,.014),ink)
	for x: float in [-.314,.314]:
		_brick(root,"FrameRetainerCap",Vector3(x,.287,.127),Vector3(.054,.058,.023),tin)
	_brick(root,"IndependentRearInscription",Vector3(.028,.035,-.141),Vector3(.534,.327,.030),paper)
	_glyph(root,"RaisedReverseGlyph",Vector3(.028,.027,-.165),3+int(marks.back),.133,-1.0,ink)
	_brick(root,"RearGuideRail",Vector3(0,-.247,-.136),Vector3(.622,.059,.051),bumper)
	for x: float in [-.23,.23]:
		_brick(root,"RearMountShoulder",Vector3(x,.284,-.140),Vector3(.112,.052,.030),tin)
	return root
