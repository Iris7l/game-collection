extends Node
## 数据表：机关部件、城砖材料、解锁与数值。所有平衡数字集中在这里。

const G := 12.0
enum L { GROUND = 1, WORLD = 2, MACHINE = 4, FIGURE = 8 }

## 材料：tol=冲量低于此值不掉血  span=横向最多悬挑几格  load=承重（质量单位）
const MATS := {
	wood  = {tol = 5.0, flam = 1.0, buoy = 1.25, snd = "wood", fx = "splinter", col = Color("#b9773f"), span = 5, load = 40.0},
	metal = {tol = 12.0, flam = 0.0, buoy = 0.8, snd = "metal", fx = "spark", col = Color("#8b95a1"), span = 6, load = 200.0},
	stone = {tol = 7.0, flam = 0.0, buoy = 0.6, snd = "stone", fx = "rubble", col = Color("#97a3b2"), span = 3, load = 62.0},
	cloth = {tol = 3.0, flam = 1.6, buoy = 1.0, snd = "wood", fx = "splinter", col = Color("#efdcb4"), span = 2, load = 6.0},
}

const CATS := [["struct", "结构"], ["move", "行走"], ["joint", "关节"], ["air", "风与水"], ["arms", "兵器"]]

## 机关部件。cells 为占用格（局部坐标，底座朝 -Y）；faces: all / base / nofront / notop
## keys: [动作, 默认键, 说明, 方式 hold/toggle/tap]
var parts := {
	core = {name = "发条心", desc = "整台机关的动力源，碎了就得重来。", cat = "", cost = 0, mass = 1.6, hp = 320.0, mat = "metal"},
	wood = {name = "木块", desc = "最常用的骨架，轻便，但怕火。", cat = "struct", cost = 1, mass = 0.6, hp = 34.0, mat = "wood"},
	beam = {name = "长木梁", desc = "一根顶三格，比拼起来的木块更结实。", cat = "struct", cost = 2, mass = 1.2, hp = 52.0, mat = "wood", cells = [Vector3i(0,0,0), Vector3i(0,1,0), Vector3i(0,2,0)]},
	frame = {name = "空心架", desc = "只有木块一半重，适合飞行器。", cat = "struct", cost = 1, mass = 0.28, hp = 20.0, mat = "wood"},
	plank = {name = "护板", desc = "薄而轻的木甲，挡箭正合适。", cat = "struct", cost = 1, mass = 0.3, hp = 24.0, mat = "wood", faces = "base"},
	iron = {name = "铁块", desc = "沉重、坚固、不怕火。用它撞墙，墙会先认输。", cat = "struct", cost = 4, mass = 2.4, hp = 130.0, mat = "metal", hit = 1.25},
	wedge = {name = "铁铲", desc = "把挡路的东西铲起来推开。", cat = "struct", cost = 3, mass = 1.3, hp = 95.0, mat = "metal", hit = 1.2, faces = "notop"},
	weight = {name = "铁坠", desc = "极重的一坨铁，挂在链子上就是流星锤。", cat = "struct", cost = 3, mass = 6.0, hp = 220.0, mat = "metal", hit = 1.5},
	wheel = {name = "木轮", desc = "装在侧面，按方向键就能行驶和转弯。", cat = "move", cost = 2, mass = 0.7, hp = 42.0, mat = "wood", joint = "wheel", faces = "base", r = 0.62, w = 0.36, speed = 15.0, torque = 34.0,
		keys = [["fwd", KEY_W, "前进", "hold"], ["back", KEY_S, "后退", "hold"], ["left", KEY_A, "左转", "hold"], ["right", KEY_D, "右转", "hold"]]},
	bigwheel = {name = "铜箍大轮", desc = "跨得过乱石和矮墙，力气也更大。", cat = "move", cost = 4, mass = 1.6, hp = 80.0, mat = "wood", joint = "wheel", faces = "base", r = 1.12, w = 0.46, speed = 10.0, torque = 90.0,
		keys = [["fwd", KEY_W, "前进", "hold"], ["back", KEY_S, "后退", "hold"], ["left", KEY_A, "左转", "hold"], ["right", KEY_D, "右转", "hold"]]},
	caster = {name = "滚珠脚", desc = "没有动力的光滑支脚，往哪儿都能滑。", cat = "move", cost = 1, mass = 0.5, hp = 70.0, mat = "metal", faces = "base", slick = true},
	rotor = {name = "转盘", desc = "接在上面的东西会跟着旋转。", cat = "joint", cost = 4, mass = 1.0, hp = 80.0, mat = "metal", joint = "rotor", speed = 9.0, torque = 160.0,
		keys = [["cw", KEY_E, "正转", "hold"], ["ccw", KEY_Q, "反转", "hold"]], slider = ["speed", "转速", 2.0, 18.0]},
	hinge = {name = "舵节", desc = "按住弯折，松手自动回正。", cat = "joint", cost = 4, mass = 0.9, hp = 80.0, mat = "metal", joint = "hinge", torque = 320.0, angle = 90.0,
		keys = [["pos", KEY_Z, "上扬", "hold"], ["neg", KEY_X, "下压", "hold"]], slider = ["angle", "角度", 15.0, 120.0]},
	piston = {name = "伸缩杆", desc = "按一下推出，再按一下收回。", cat = "joint", cost = 4, mass = 1.0, hp = 80.0, mat = "metal", joint = "piston", speed = 9.0, torque = 420.0,
		keys = [["ext", KEY_C, "伸缩", "toggle"]], slider = ["speed", "速度", 2.0, 16.0]},
	spring = {name = "弹簧座", desc = "吃掉颠簸和冲击，车身更稳。", cat = "joint", cost = 2, mass = 0.6, hp = 80.0, mat = "metal", joint = "spring"},
	chain = {name = "铁链", desc = "一节一节接起来，另一头随意摆动。", cat = "joint", cost = 1, mass = 0.4, hp = 110.0, mat = "metal", joint = "chain"},
	decoupler = {name = "脱钩栓", desc = "按下之后，上下两截立刻分家。", cat = "joint", cost = 1, mass = 0.6, hp = 60.0, mat = "metal", joint = "decouple",
		keys = [["cut", KEY_V, "脱钩", "tap"]]},
	prop = {name = "螺旋桨", desc = "朝上装能升空，朝后装能推进。", cat = "air", cost = 5, mass = 0.8, hp = 44.0, mat = "wood", faces = "base", thrust = 46.0,
		keys = [["up", KEY_SPACE, "推进", "hold"], ["down", KEY_SHIFT, "反推", "hold"]], slider = ["thrust", "推力", 10.0, 46.0]},
	wing = {name = "翼板", desc = "飞快时能托住机身，也能当船帆使。", cat = "air", cost = 2, mass = 0.4, hp = 22.0, mat = "cloth", cells = [Vector3i(0,0,0), Vector3i(0,1,0)], faces = "base", area = 1.8},
	sail = {name = "布帆", desc = "有风的时候，它就是不要钱的动力。", cat = "air", cost = 3, mass = 0.7, hp = 26.0, mat = "cloth", cells = [Vector3i(0,0,0), Vector3i(0,1,0), Vector3i(0,2,0)], faces = "base", area = 5.0},
	balloon = {name = "热气球", desc = "稳稳往上托，被箭射中就会破。", cat = "air", cost = 4, mass = 0.3, hp = 12.0, mat = "cloth", cells = [Vector3i(0,0,0), Vector3i(0,1,0), Vector3i(0,2,0)], faces = "base", lift = 24.0, slider = ["lift", "浮力", 4.0, 24.0]},
	barrel = {name = "浮桶", desc = "在水里能驮起几倍于自己的重量。", cat = "air", cost = 2, mass = 0.5, hp = 34.0, mat = "wood", buoy = 5.0},
	gyro = {name = "定心仪", desc = "让机身自己保持平正；在空中还能听方向键转向。", cat = "air", cost = 5, mass = 0.8, hp = 60.0, mat = "metal", faces = "base",
		keys = [["fwd", KEY_W, "前倾", "hold"], ["back", KEY_S, "后仰", "hold"], ["left", KEY_A, "左转", "hold"], ["right", KEY_D, "右转", "hold"]]},
	rocket = {name = "焰火筒", desc = "一次性猛推，烧完会炸开。", cat = "air", cost = 3, mass = 0.7, hp = 20.0, mat = "cloth", cells = [Vector3i(0,0,0), Vector3i(0,1,0)], faces = "base", thrust = 130.0,
		keys = [["go", KEY_T, "点火", "tap"]]},
	bellows = {name = "风箱", desc = "喷出强风，吹得动小人，也吹得灭火。", cat = "air", cost = 3, mass = 0.8, hp = 34.0, mat = "wood", faces = "nofront",
		keys = [["blow", KEY_G, "鼓风", "hold"]]},
	cannon = {name = "铜炮", desc = "十发实心弹，一发能轰穿一层城墙。后坐力不小。", cat = "arms", cost = 8, mass = 2.6, hp = 90.0, mat = "metal", faces = "nofront", ammo = 10, reload = 1.1,
		keys = [["fire", KEY_F, "开炮", "hold"]], slider = ["power", "装药", 16.0, 36.0]},
	repeater = {name = "连弩", desc = "射得又快又准，专打墙头的小人。", cat = "arms", cost = 6, mass = 1.2, hp = 40.0, mat = "wood", faces = "nofront", ammo = 40, reload = 0.18,
		keys = [["fire", KEY_F, "放箭", "hold"]]},
	bomb = {name = "火药弹", desc = "撞重了、烧着了或按下引爆键都会炸。", cat = "arms", cost = 4, mass = 1.2, hp = 16.0, mat = "metal", faces = "base", boom = 1.0,
		keys = [["boom", KEY_B, "引爆", "tap"]]},
	flamer = {name = "喷火筒", desc = "木头、布和茅草，一点就着。", cat = "arms", cost = 6, mass = 1.4, hp = 60.0, mat = "metal", faces = "nofront", ammo = 18,
		keys = [["fire", KEY_G, "喷火", "hold"]]},
	saw = {name = "飞锯", desc = "启动后一直转，碰到什么切什么。", cat = "arms", cost = 5, mass = 1.2, hp = 90.0, mat = "metal", joint = "saw", faces = "base", speed = 26.0, torque = 60.0,
		keys = [["on", KEY_H, "开关", "toggle"]]},
	spike = {name = "铁矛", desc = "冲得越快，扎得越深。", cat = "arms", cost = 2, mass = 0.8, hp = 70.0, mat = "metal", faces = "base", hit = 2.6, cells = [Vector3i(0,0,0), Vector3i(0,1,0)]},
	ram = {name = "撞锤", desc = "破门专用，自己几乎不会受损。", cat = "arms", cost = 5, mass = 3.0, hp = 260.0, mat = "metal", faces = "base", hit = 3.0, cells = [Vector3i(0,0,0), Vector3i(0,1,0)]},
	grabber = {name = "铜爪", desc = "按一下抓牢碰到的东西，再按一下松开。", cat = "arms", cost = 5, mass = 0.9, hp = 80.0, mat = "metal", faces = "base",
		keys = [["grab", KEY_R, "抓放", "toggle"]]},
	trigger = {name = "触发杆", desc = "顶端一碰到东西，就替你按下一个键。", cat = "arms", cost = 3, mass = 0.4, hp = 40.0, mat = "metal", faces = "base",
		keys = [["send", KEY_B, "触发", "send"]]},
}

## 城砖 / 场景块：mesh, 质量, 耐久, 材料, 尺寸(碰撞盒), 偏移
var blocks := {
	stone = {mass = 1.6, hp = 34.0, mat = "stone"},
	stoneb = {mass = 1.6, hp = 34.0, mat = "stone"},
	stone2 = {mass = 3.2, hp = 48.0, mat = "stone", cells = [Vector3i(0,0,0), Vector3i(1,0,0)], size = Vector3(1.98,.98,.98), off = Vector3(.5,0,0)},
	battle = {mass = 1.2, hp = 26.0, mat = "stone", size = Vector3(.98,.8,.98), off = Vector3(0,-.1,0)},
	window = {mass = 1.2, hp = 26.0, mat = "stone"},
	pillar = {mass = 1.4, hp = 40.0, mat = "stone", size = Vector3(.8,1,.8)},
	plaster = {mass = 0.8, hp = 20.0, mat = "wood"},
	plasterw = {mass = 0.8, hp = 18.0, mat = "wood"},
	timber = {mass = 0.5, hp = 24.0, mat = "wood", size = Vector3(.44,1,.44)},
	floor = {mass = 0.4, hp = 16.0, mat = "wood", size = Vector3(.98,.36,.98), off = Vector3(0,.31,0)},
	floorl = {mass = 1.2, hp = 26.0, mat = "wood", cells = [Vector3i(0,0,0), Vector3i(0,0,1), Vector3i(0,0,2)], size = Vector3(.98,.36,2.98), off = Vector3(0,.31,1)},
	roof = {mass = 0.6, hp = 14.0, mat = "wood", shape = "wedge"},
	ridge = {mass = 0.5, hp = 14.0, mat = "wood", size = Vector3(.98,.4,.9), off = Vector3(0,-.28,0)},
	cone = {mass = 2.6, hp = 24.0, mat = "wood", shape = "cone", cells = [Vector3i(0,0,0),Vector3i(1,0,0),Vector3i(-1,0,0),Vector3i(0,0,1),Vector3i(0,0,-1),Vector3i(1,0,1),Vector3i(-1,0,1),Vector3i(1,0,-1),Vector3i(-1,0,-1)]},
	gate = {mass = 3.0, hp = 90.0, mat = "wood", size = Vector3(2,2.94,.3), off = Vector3(0,.95,0), cells = [Vector3i(0,0,0),Vector3i(0,1,0),Vector3i(0,2,0)], half = true},
	flag = {mass = 0.3, hp = 8.0, mat = "wood", size = Vector3(.12,2.2,.12), off = Vector3(0,.6,0)},
	crate = {mass = 0.5, hp = 14.0, mat = "wood", size = Vector3(.9,.9,.9)},
	tnt = {mass = 1.0, hp = 9.0, mat = "wood", boom = 1.15, size = Vector3(.8,.98,.8)},
	barrel = {mass = 0.6, hp = 16.0, mat = "wood", size = Vector3(.86,.98,.86), buoy = 4.0},
	brazier = {mass = 1.4, hp = 60.0, mat = "metal", size = Vector3(.8,.9,.8), light = true},
	turret = {mass = 2.0, hp = 30.0, mat = "metal", size = Vector3(.9,.8,.9), turret = true},
	crown = {mass = 0.8, hp = 1e9, mat = "metal", size = Vector3(.8,.7,.8)},
	egg = {mass = 1.0, hp = 30.0, mat = "cloth", shape = "sphere", r = .46},
	iron = {mass = 2.4, hp = 130.0, mat = "metal"},
	wood = {mass = 0.6, hp = 24.0, mat = "wood"},
	beam = {mass = 1.2, hp = 34.0, mat = "wood", cells = [Vector3i(0,0,0), Vector3i(0,1,0), Vector3i(0,2,0)], size = Vector3(.64,2.98,.64), off = Vector3(0,1,0)},
	ball = {mass = 2.2, hp = 1e9, mat = "metal", shape = "sphere", r = .26, hit = 1.0},
	weight = {mass = 6.0, hp = 1e9, mat = "metal", shape = "sphere", r = .56, hit = 1.3},
	sheep = {mass = 1.0, hp = 60.0, mat = "cloth", size = Vector3(.56, .98, 1.2)}, anvil = {mass = 9.0, hp = 1e9, mat = "metal", size = Vector3(.94, .88, 1.9), hit = 1.6},
	robot = {mass = 1.4, hp = 50.0, mat = "metal", size = Vector3(.8, 1.66, .5)}, cube = {mass = 1.2, hp = 60.0, mat = "wood", size = Vector3(.94, .94, .94)},
	core_b = {mass = 2.0, hp = 28.0, mat = "metal", mesh = "core"},
	gearprop = {mass = 3.0, hp = 160.0, mat = "metal", shape = "cyl", r = 1.6, h = .3},
}

var meshes := {}          ## 名字 -> Mesh（机关、城砖）
var props := {}           ## KayKit 摆件
var toy_mat: ShaderMaterial
var _shapes := {}
var order: Array[String] = []

func _ready() -> void:
	toy_mat = ShaderMaterial.new()
	toy_mat.shader = load("res://src/toy.gdshader")
	toy_mat.set_shader_parameter("grain", load("res://assets/tex/fine_grained_wood_Diffuse.jpg"))
	_grab(load("res://assets/kit/kit.glb"), meshes, toy_mat)
	var tm := StandardMaterial3D.new(); tm.vertex_color_use_as_albedo = true; tm.roughness = .6; _grab(load("res://assets/kit/toys.glb"), meshes, tm)
	_grab(load("res://assets/props/props.glb"), props, null)
	for id in parts: 
		parts[id].id = id
		if not parts[id].has("cells"): parts[id].cells = [Vector3i.ZERO]
		if not parts[id].has("faces"): parts[id].faces = "all"
		if not parts[id].has("keys"): parts[id].keys = []
		if id != "core": order.append(id)
	for id in blocks:
		if not blocks[id].has("cells"): blocks[id].cells = [Vector3i.ZERO]

func _grab(ps: PackedScene, into: Dictionary, mat) -> void:
	var n := ps.instantiate()
	for c in n.find_children("*", "MeshInstance3D", true, false):
		var m: Mesh = c.mesh
		if mat: for i in m.get_surface_count(): m.surface_set_material(i, mat)
		into[String(c.name)] = m
	n.free()

func box(s: Vector3) -> Shape3D:
	var k := "b%s" % s
	if not _shapes.has(k):
		var b := BoxShape3D.new(); b.size = s; b.margin = 0.02; _shapes[k] = b
	return _shapes[k]

func sphere(r: float) -> Shape3D:
	var k := "s%s" % r
	if not _shapes.has(k):
		var b := SphereShape3D.new(); b.radius = r; _shapes[k] = b
	return _shapes[k]

func cyl(r: float, h: float) -> Shape3D:
	var k := "c%s,%s" % [r, h]
	if not _shapes.has(k):
		var b := CylinderShape3D.new(); b.radius = r; b.height = h; _shapes[k] = b
	return _shapes[k]

func hull(name: String, pts: PackedVector3Array) -> Shape3D:
	if not _shapes.has(name):
		var b := ConvexPolygonShape3D.new(); b.points = pts; _shapes[name] = b
	return _shapes[name]

func block_shape(id: String) -> Array: ## [shape, offset]
	var d: Dictionary = blocks[id]
	match d.get("shape", ""):
		"sphere": return [sphere(d.r), Vector3.ZERO]
		"cyl": return [cyl(d.r, d.h), Vector3.ZERO]
		"wedge": return [hull("wedge", PackedVector3Array([Vector3(-.49,-.49,-.49), Vector3(.49,-.49,-.49), Vector3(-.49,-.49,.49), Vector3(.49,-.49,.49), Vector3(-.49,.45,.49), Vector3(.49,.45,.49)])), Vector3.ZERO]
		"cone":
			var p := PackedVector3Array([Vector3(0, 2.4, 0)])
			for i in 8: p.append(Vector3(cos(i * PI / 4) * 1.65, -.48, sin(i * PI / 4) * 1.65))
			return [hull("cone", p), Vector3.ZERO]
	return [box(d.get("size", Vector3(.98, .98, .98))), d.get("off", Vector3.ZERO)]

## 部件碰撞：返回 [[shape, Transform3D, "base"|"head"]...]
func part_shapes(id: String) -> Array:
	var I := Basis.IDENTITY
	match id:
		"beam": return [[box(Vector3(.64, 2.96, .64)), Transform3D(I, Vector3(0, 1, 0)), "head"]]
		"plank": return [[box(Vector3(.98, .24, .98)), Transform3D(I, Vector3(0, -.36, 0)), "head"]]
		"wedge": return [[hull("wedge_m", PackedVector3Array([Vector3(-.49,-.49,-.49), Vector3(.49,-.49,-.49), Vector3(-.49,-.49,.49), Vector3(.49,-.49,.49), Vector3(-.49,.49,.49), Vector3(.49,.49,.49)])), Transform3D.IDENTITY, "head"]]
		"wheel", "bigwheel": return [[box(Vector3(.3, .2, .3)), Transform3D(I, Vector3(0, -.4, 0)), "base"], [cyl(parts[id].r, parts[id].w), Transform3D.IDENTITY, "head"]]
		"caster": return [[sphere(.44), Transform3D(I, Vector3(0, .02, 0)), "head"]]
		"rotor": return [[cyl(.48, .24), Transform3D(I, Vector3(0, -.37, 0)), "base"], [cyl(.44, .62), Transform3D(I, Vector3(0, .16, 0)), "head"]]
		"hinge": return [[box(Vector3(.9, .24, .9)), Transform3D(I, Vector3(0, -.37, 0)), "base"], [box(Vector3(.8, .5, .8)), Transform3D(I, Vector3(0, .22, 0)), "head"]]
		"piston": return [[cyl(.4, .8), Transform3D(I, Vector3(0, -.1, 0)), "base"], [box(Vector3(.84, .16, .84)), Transform3D(I, Vector3(0, .42, 0)), "head"]]
		"spring": return [[box(Vector3(.84, .3, .84)), Transform3D(I, Vector3(0, -.34, 0)), "base"], [box(Vector3(.84, .3, .84)), Transform3D(I, Vector3(0, .34, 0)), "head"]]
		"chain": return [[box(Vector3(.5, .2, .5)), Transform3D(I, Vector3(0, -.39, 0)), "base"], [box(Vector3(.36, .4, .36)), Transform3D(I, Vector3(0, .28, 0)), "head"]]
		"decoupler": return [[box(Vector3(.96, .46, .96)), Transform3D(I, Vector3(0, -.25, 0)), "base"], [box(Vector3(.96, .46, .96)), Transform3D(I, Vector3(0, .25, 0)), "head"]]
		"prop": return [[cyl(.42, .6), Transform3D(I, Vector3(0, -.2, 0)), "head"]]
		"wing": return [[box(Vector3(.12, 1.95, .94)), Transform3D(I, Vector3(0, .5, 0)), "head"]]
		"sail": return [[box(Vector3(.3, 2.9, .3)), Transform3D(I, Vector3(0, .95, 0)), "head"]]
		"balloon": return [[sphere(1.0), Transform3D(I, Vector3(0, 1.55, 0)), "head"]]
		"barrel": return [[cyl(.45, .98), Transform3D.IDENTITY, "head"]]
		"rocket": return [[cyl(.26, 1.8), Transform3D(I, Vector3(0, .42, 0)), "head"]]
		"cannon": return [[box(Vector3(.9, .9, 1.2)), Transform3D(I, Vector3(0, -.05, -.1)), "head"]]
		"repeater", "flamer", "bellows", "gyro", "grabber": return [[box(Vector3(.8, .9, .9)), Transform3D(I, Vector3(0, -.05, 0)), "head"]]
		"bomb": return [[sphere(.47), Transform3D.IDENTITY, "head"]]
		"saw": return [[box(Vector3(.5, .3, .5)), Transform3D(I, Vector3(0, -.36, 0)), "base"], [cyl(.96, .12), Transform3D(I, Vector3(0, .1, 0)), "head"]]
		"spike": return [[hull("spike", PackedVector3Array([Vector3(-.36,-.49,-.36), Vector3(.36,-.49,-.36), Vector3(-.36,-.49,.36), Vector3(.36,-.49,.36), Vector3(0,1.36,0), Vector3(.28,.2,0), Vector3(-.28,.2,0), Vector3(0,.2,.28), Vector3(0,.2,-.28)])), Transform3D.IDENTITY, "head"]]
		"ram": return [[cyl(.44, 1.6), Transform3D(I, Vector3(0, .32, 0)), "head"]]
		"trigger": return [[box(Vector3(.4, 1.1, .4)), Transform3D(I, Vector3(0, .08, 0)), "head"]]
		"weight": return [[sphere(.56), Transform3D.IDENTITY, "head"]]
	return [[box(Vector3(.98, .98, .98)), Transform3D.IDENTITY, "head"]]

const UPS := [Vector3.UP, Vector3.DOWN, Vector3.LEFT, Vector3.RIGHT, Vector3.FORWARD, Vector3.BACK]
## 朝向编号 0..23 = 朝上方向 * 4 + 自转
func basis_of(r: int) -> Basis:
	var up: Vector3 = UPS[r >> 2]
	var fwd := Vector3.FORWARD if absf(up.z) < .5 else Vector3.UP
	var z := -fwd
	var b := Basis(up.cross(z), up, z)
	return Basis(up, (r & 3) * PI / 2) * b

func up_index(v: Vector3) -> int:
	for i in 6: if UPS[i].dot(v) > .7: return i
	return 0

## 水平镜像后的朝向
func mirror_rot(r: int) -> int:
	var b := basis_of(r)
	var up := b.y * Vector3(-1, 1, 1); var z := b.z * Vector3(-1, 1, 1)
	var ui := up_index(up)
	for s in 4:
		if basis_of(ui * 4 + s).z.dot(z) > .7: return ui * 4 + s
	return r

func cells_of(id: String, c: Vector3i, r: int) -> Array:
	var b := basis_of(r); var out := []
	for k in parts[id].cells: out.append(c + Vector3i((b * Vector3(k)).round()))
	return out
