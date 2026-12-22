extends "res://src/studio.gd"
var boat:=Node3D.new()
var signal_arm:=Node3D.new()
var elapsed:=0.0
var wakes:Array=[]
var district:=0
var tone:=0
func build(code:int)->void:
	district=code/4
	tone=code%4
	setup(650,450,6.0)
	body.rotation_degrees=Vector3(22,-24,0)
	var lamp:=Color(["#76e3ef","#f6bf61","#d590dc","#ff785e"][tone])
	var steel:=Color("#254359")
	var paint:=Color("#37808b")
	var red:=Color("#c05e40")
	var sand:=Color("#f9d5a4")
	var night:=Color("#142636")
	art.box(Vector3(0,-1.23,0),Vector3(6.54,.53,4.64),night,.09)
	art.box(Vector3(0,-.96,0),Vector3(6.45,.08,4.57),Color("#146375"))
	for i in range(22):
		wakes.append(art.cube(Vector3(-2.88+fmod(i*1.37,5.65),-.89,.38+fmod(i*1.63,1.76)),Vector3(.24+i%4*.11,.018,.027),Color("#64c7b7")))
	art.box(Vector3(0,-.68,-.96),Vector3(6.5,.63,2.63),steel)
	for n in range(18):
		var x:float=(n-8.5)*.35
		art.box(Vector3(x,-.32,-.96),Vector3(.334,.1,2.57),Color("#96664a") if n%2 else Color("#805139"))
		if n%3==0:
			art.cyl(Vector3(x,-.6,.38),.095,1.19,night)
			art.cyl(Vector3(x,.03,.38),.11,.09,lamp)
	for i in range(6):
		var h:float=.79+fmod(float(i*23+code*11),15.0)/13
		var x:float=i-2.5
		art.box(Vector3(x,h/2-.28,-1.89),Vector3(.95,h,.74),steel if i%2 else paint)
		art.box(Vector3(x,h-.27,-1.89),Vector3(1.0,.13,.84),night)
		for j in range(3):
			art.cube(Vector3(x+(j-1)*.25,h-.56,-1.506),Vector3(.14,.17,.026),lamp if (i+j+tone)%3 else night,Vector3.ZERO,.6)
	for i in range(2+tone):
		art.box(Vector3(-2.63+.36*(i%3),-.076+.37*(i/3),-.18),Vector3(.34,.37,.36),[red,sand,paint][i%3])
	if district==0:
		for i in range(2):
			var at:float=i*1.39-.6
			for j in [-1,1]:art.cyl(Vector3(at+.39*j,.14,-.69),.068,.91,steel)
			art.cyl(Vector3(at,1.18,-.69),.607,1.34,paint)
			for y in [.62,1.21,1.8]:art.cyl(Vector3(at,y,-.69),.63,.08,lamp)
			art.cyl(Vector3(at,2.06,-.69),.663,.4,red,Vector3.ZERO,.07)
			art.cyl(Vector3(at,.44,.021),.063,.89,sand)
	elif district==1:
		for x in [-1,1]:
			art.box(Vector3(x*1.32,.93,-.71),Vector3(.22,2.58,.47),red)
			art.cube(Vector3(x*1.01,1.86,-.71),Vector3(.14,1.14,.26),sand,Vector3(0,0,-x*46))
		art.box(Vector3(0,2.25,-.71),Vector3(3.9,.32,.55),red)
		for k in range(9):art.cube(Vector3((k-4)*.41,2.25,-.42),Vector3(.14,.29,.03),lamp,Vector3(0,0,30))
	else:
		art.box(Vector3(0,.39,-.68),Vector3(2.52,1.34,1.15),paint)
		for i in range(5):art.cube(Vector3((i-2)*.426,.58,-.09),Vector3(.37,.57,.04),lamp,Vector3.ZERO,.56)
		for x in [-1,1]:
			art.cyl(Vector3(.48*x,1.87,-.68),.063,1.9,steel,Vector3(0,0,19*x))
			art.dome(Vector3(.16*x,2.79,-.68),Vector3(.21,.21,.21),lamp)
		for h in [1.4,1.85,2.32]:art.cube(Vector3(0,h,-.68),Vector3(1.83-h*.53,.065,.11),sand)
	body.add_child(signal_arm)
	art.root=signal_arm
	if district==0:
		signal_arm.position=Vector3(2,.48,-.48)
		art.halo(Vector3.ZERO,.62,.075,red,Vector3(90,0,0))
		for k in range(4):art.cube(Vector3.ZERO,Vector3(1.21,.055,.08),sand,Vector3(0,0,k*45))
	elif district==1:
		art.cyl(Vector3(0,1.73,-.53),.023,.89,night)
		art.box(Vector3(0,.91,-.53),Vector3(1.02,.76,.79),lamp)
		for k in range(4):art.cube(Vector3(k*.23-.35,.91,-.119),Vector3(.06,.73,.025),steel)
	else:
		signal_arm.position=Vector3(0,2.22,-.68)
		art.halo(Vector3.ZERO,.52,.04,lamp,Vector3(90,0,0))
		art.front(Vector3.ZERO,.14,.21,sand)
	body.add_child(boat)
	art.root=boat
	art.box(Vector3.ZERO,Vector3(2.2,.47,.79),red,.19)
	art.box(Vector3(0,.23,0),Vector3(2.23,.105,.84),sand)
	art.box(Vector3(.38,.52,0),Vector3(.92,.57,.73),steel)
	art.box(Vector3(.38,.838,0),Vector3(1.09,.102,.83),lamp)
	for i in range(3):art.cube(Vector3(.1+.27*i,.57,.374),Vector3(.205,.24,.035),lamp,Vector3.ZERO,.9)
	art.cyl(Vector3(-.72,.67,0),.033,.88,sand)
	art.cube(Vector3(-.46,.94,0),Vector3(.5,.25,.051),lamp)
	_process(0)
func _process(dt:float)->void:
	elapsed+=dt
	boat.position=Vector3(1.71*sin(elapsed*.43),-.73+.047*cos(elapsed*2.8),1.41)
	boat.rotation.z=.055*sin(elapsed*1.75)
	for i in range(wakes.size()):wakes[i].scale.x=.69+.37*sin(i+elapsed*2)
	body.rotation.y=-.41+.167*sin(elapsed*.39)
	if district==0:signal_arm.rotation.z=elapsed*.9
	elif district==1:signal_arm.position=Vector3(.76*sin(elapsed*.61),-.26+.26*cos(elapsed*1.22),0)
	else:signal_arm.rotation.y=elapsed*1.28
