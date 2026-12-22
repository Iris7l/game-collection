extends RefCounted
## Three living trades. All paths are custom, opaque by default, painted in
## the counter's local logical coordinates. No control, input, or simulation.
const INK:=Color("#101420")
const COAL:=Color("#212338")
const IRON:=Color("#454559")
const SALT:=Color("#ffebbb")
const FOAM:=Color("#b6f8e4")
const JADE:=Color("#54b6a4")
const VERD:=Color("#2a6869")
const COPPER:=Color("#bf7151")
const DARK:=Color("#633c41")
const GOLD:=Color("#ecaa61")
const RUST:=Color("#974632")
const BONE:=Color("#fcd598")
const PAPAYA:=Color("#ef764a")
const SLATE:=Color("#345060")
const LILAC:=Color("#8cb1cb")
const STONE:=Color("#757787")
const GRASS:=Color("#6d9c65")
const LEAF:=Color("#c2da7a")
const VINE:=Color("#345345")
const BRONZE:=Color("#9f6742")
const GEOMETRY:=["moon_seed","freight_scale","choir_radio"]

static func _r(c:CanvasItem,x:float,y:float,w:float,h:float,col:Color)->void:
	c.draw_rect(Rect2(x,y,w,h),col)

static func _l(c:CanvasItem,x:float,y:float,a:float,b:float,col:Color,width:=2.0)->void:
	c.draw_line(Vector2(x,y),Vector2(a,b),col,width)

static func _dot(c:CanvasItem,x:float,y:float,r:float,col:Color)->void:
	c.draw_circle(Vector2(x,y),r,col)

static func _quad(c:CanvasItem,a:Vector2,b:Vector2,d:Vector2,e:Vector2,col:Color)->void:
	c.draw_colored_polygon(PackedVector2Array([a,b,d,e]),col)

static func _stud(c:CanvasItem,x:float,y:float,col:Color=GOLD,r:=3.0)->void:
	_dot(c,x,y,r+1.7,INK)
	_dot(c,x,y,r,col.darkened(.27))
	_dot(c,x,y-1.0,r*.75,col)
	_r(c,x-1,y-2,2,1,SALT)

static func _lens(c:CanvasItem,x:int,y:int,r:int)->void:
	_dot(c,x,y,r+3,INK)
	_dot(c,x,y,r+1,BRONZE)
	_dot(c,x,y,r,COAL)
	_dot(c,x,y,r-2,VERD)
	_l(c,x-r+3,y+2,x+2,y-r+3,JADE,3)
	_l(c,x-r+3,y-2,x-2,y-r+3,FOAM,2)
	_r(c,x+2,y+2,2,2,FOAM)

static func _leaf(c:CanvasItem,x:float,y:float,u:float,v:float,b:int)->void:
	var p:=Vector2(x,y)
	var q:=Vector2(u,v)
	var a:=(q-p).normalized().orthogonal()*float(b)
	_quad(c,p,p.lerp(q,.42)+a,q,p.lerp(q,.61)-a,VINE)
	_quad(c,p,p.lerp(q,.42)+a*.65,q-Vector2(0,1),p.lerp(q,.61)-a*.48,GRASS)
	_l(c,x,y,u,v,LEAF,1)

static func proportion(n:int)->Vector2:
	match n:
		4:return Vector2(.91,.91) # orchard • short, lifted scale comes from the rack
		6:return Vector2(1.14,1.0) # porter • wide, stooped stance
		9:return Vector2(.91,1.05) # radio • level face, high mast
	return Vector2.ONE

static func offset(n:int)->Vector2:
	match n:
		4:return Vector2(-4,10)
		6:return Vector2(0,1)
		9:return Vector2(2,-4)
	return Vector2.ZERO

static func anchor(n:int,side:int)->Vector2:
	var shift:=offset(n)
	var scale:=proportion(n)
	return shift+Vector2(51*side*scale.x,39+116*scale.y)

static func kit_behind(c:CanvasItem,n:int)->void:
	match n:
		4:
			# A water-filled cutting sleeve, chipped rectangular carrying basket.
			_r(c,32,62,43,88,INK)
			_r(c,39,66,32,72,VINE)
			_r(c,47,69,20,36,VERD)
			for j in 6:
				_r(c,45,72+j*10,23,2,GRASS)
			_l(c,56,100,71,25,INK,5)
			_l(c,56,100,71,25,LEAF,2)
			_l(c,65,65,87,52,VINE,3)
			_leaf(c,63,59,45,32,7)
			_leaf(c,67,47,89,33,7)
			_leaf(c,67,42,67,14,6)
			_leaf(c,58,78,86,52,8)
			_leaf(c,61,64,42,51,6)
			_dot(c,86,53,5,DARK)
			_dot(c,85,52,4,PAPAYA)
			_r(c,83,49,3,2,SALT)
			for x in [-72,-58]:
				_r(c,x,73,13,55,INK)
				_r(c,x+2,67,9,12,BRONZE)
				_r(c,x+3,78,7,31,JADE)
				_r(c,x+4,78,2,23,FOAM)
				_r(c,x+1,91,11,5,VINE)
		6:
			# Paired lifting-yoke shoulders. Working copper and indigo dock cloth.
			for side in [-1,1]:
				var x:int=side*62
				_r(c,x-14,74,29,55,INK)
				_r(c,x-12,77,25,52,SLATE)
				_r(c,x-10,80,21,9,GOLD)
				_r(c,x-9,81,17,3,SALT)
				_r(c,x-8,84,4,5,BRONZE)
				_r(c,x-12,90,24,4,IRON)
				_r(c,x-8,98,14,23,COAL)
				for j in 4:_r(c,x-6,100+5*j,11,2,STONE)
				_l(c,x,90,side*37,101,INK,16)
				_l(c,x,89,side*37,100,COPPER,10)
				_l(c,x,87,side*37,98,GOLD,2)
				_stud(c,x,94)
		9:
			# Receiver pack with scalloped folding aerial.
			_r(c,-81,77,45,65,INK)
			_r(c,-78,80,38,48,SLATE)
			_r(c,-76,82,27,4,JADE)
			_r(c,-75,88,27,5,COAL)
			for i in 6:_r(c,-76+i*4,89,2,3,FOAM if i<3 else JADE)
			for j in 4:_r(c,-77,97+j*6,25,2,IRON)
			_l(c,-69,81,-85,22,INK,5)
			_l(c,-69,81,-85,22,LILAC,2)
			_l(c,-79,49,-73,77,INK,8)
			_l(c,-79,49,-73,77,VERD,4)
			_stud(c,-85,22,PAPAYA)
			for k in 4:
				var y:=29+k*6
				_l(c,-91+k,y+2,-76+k,y-2,SLATE,3)
				_l(c,-91+k,y+1,-76+k,y-3,LILAC,1)
			_l(c,38,89,65,80,COAL,8)
			_l(c,66,81,65,120,SLATE,11)
			for j in 4:_r(c,62,84+j*6,6,3,JADE)
			_stud(c,65,81,JADE,4)

static func kit_front(c:CanvasItem,n:int)->void:
	match n:
		4:
			# A brass nursery ring and two cuffs of green twill. Keep the jaw clear.
			_l(c,-44,103,-18,136,INK,9)
			_l(c,-44,103,-18,136,GRASS,5)
			_l(c,43,104,19,134,INK,9)
			_l(c,43,104,19,134,GRASS,5)
			_stud(c,23,129,GOLD)
			_l(c,24,125,31,118,LEAF,2)
			_leaf(c,27,122,38,118,4)
			_leaf(c,28,122,24,112,4)
			_l(c,-38,47,-32,75,VINE,4)
			_stud(c,-32,78,GOLD,4)
			_r(c,-34,82,4,8,JADE)
		6:
			# Riveted scale harness, one round jeweller's glass folded above the brow.
			_l(c,-42,99,-22,140,INK,12)
			_l(c,-42,99,-22,140,BRONZE,8)
			_l(c,-45,101,-25,142,GOLD,2)
			_l(c,40,99,18,141,INK,12)
			_l(c,40,99,18,141,BRONZE,8)
			_l(c,43,100,21,142,GOLD,2)
			_l(c,-23,134,18,134,COAL,8)
			_l(c,-23,131,18,131,COPPER,2)
			for a in [-1,1]:_stud(c,a*31,120,GOLD)
			_lens(c,24,27,10)
			_l(c,37,34,39,55,INK,6)
			_l(c,37,34,39,55,BRONZE,3)
		9:
			# Scanning coils and asymmetrical throat guard.
			_lens(c,-37,65,9)
			_l(c,-43,69,-55,95,INK,5)
			_l(c,-43,69,-55,95,LILAC,2)
			_l(c,-55,95,-26,117,INK,7)
			_l(c,-55,95,-26,117,VERD,3)
			_stud(c,-27,117,JADE)
			_l(c,8,110,44,97,INK,8)
			_l(c,9,109,44,96,JADE,4)
			_r(c,15,113,23,13,INK)
			_r(c,17,115,19,9,SLATE)
			for j in 4:_r(c,19+4*j,118-j%2*2,2,4+j%2*2,FOAM)

static func _seed(c:CanvasItem)->void:
	# The long lunar seed pod is held by an archival tongs tag. Its two
	# green sheaths expose three pale kernels instead of a generic icon.
	_l(c,-24,29,-12,15,INK,6)
	_l(c,-24,29,-12,15,GOLD,3)
	_quad(c,Vector2(-22,20),Vector2(-10,-15),Vector2(25,-30),Vector2(11,8),INK)
	_quad(c,Vector2(-20,19),Vector2(-8,-13),Vector2(24,-28),Vector2(9,7),VERD)
	_quad(c,Vector2(-18,16),Vector2(-12,-2),Vector2(22,-26),Vector2(8,3),JADE)
	_l(c,-18,18,22,-25,INK,5)
	_l(c,-19,18,20,-24,FOAM,1.6)
	for j in 3:
		var x:int=-11+9*j
		var y:int=9-10*j
		_dot(c,x,y,6.1,Color("#235254"))
		_dot(c,x,y,4.3,Color("#6ebdba"))
		_dot(c,x+.5,y-1,3.7,BONE)
		_r(c,x-1,y-4,3,3,FOAM)
		_l(c,x-5,y-2,x-7,y-8,JADE,2)
		_l(c,x+3,y+5,x+9,y+4,GRASS,2)
	_l(c,-20,13,-9,-15,LEAF,2)
	_l(c,-9,-15,18,-25,FOAM,1.4)
	_l(c,-14,19,8,7,VINE,5)
	_l(c,-14,16,8,4,LEAF,2)
	_l(c,-20,26,-7,27,DARK,4)
	_r(c,-10,20,17,10,INK)
	_r(c,-8,21,14,7,COPPER)
	_r(c,-8,21,13,3,BONE)
	for j in range(3):_r(c,-3+j*3,23,1,4,DARK)
	_stud(c,-19,22,GOLD,2.5)

static func _scale(c:CanvasItem)->void:
	# Two deliberately unequal pick-up cords, a long and a short set of
	# marks, a mass pointer and a stepped heavy foot.
	_r(c,-16,20,32,10,INK)
	_r(c,-14,21,28,6,DARK)
	_r(c,-14,21,26,3,COPPER)
	_r(c,-11,21,7,2,BONE)
	_r(c,-8,17,16,5,INK)
	_r(c,-6,16,12,5,BRONZE)
	_r(c,-4,15,6,4,GOLD)
	_r(c,-4,-15,9,33,INK)
	_r(c,-2,-14,5,29,BRONZE)
	_r(c,-1,-12,2,26,SALT)
	_l(c,-26,-12,26,-19,INK,8)
	_l(c,-25,-12,26,-19,COPPER,5)
	_l(c,-25,-14,26,-21,BONE,1.5)
	for j in 8:
		var px:=j*6-22
		var py:=-16-px*.14
		_l(c,px,py-3,px,py+(2 if j%3==0 else 0),DARK,1.3)
	for side in [-1,1]:
		var x:int=side*21
		var y:=9 if side==-1 else 3
		var top:=-15 if side==-1 else -20
		for d in [-1,1]:
			_l(c,x,top,x+8*d,y,INK,3)
			_l(c,x,top,x+8*d,y,BONE,1.6)
		_stud(c,x,top,JADE,2)
		_quad(c,Vector2(x-11,y),Vector2(x+11,y),Vector2(x+6,y+8),Vector2(x-6,y+8),INK)
		_quad(c,Vector2(x-9,y+1),Vector2(x+8,y+1),Vector2(x+4,y+6),Vector2(x-5,y+6),VERD)
		_r(c,x-10,y,20,2,GOLD)
		_r(c,x-4,y+4,6,2,JADE)
	_lens(c,0,-16,8)
	_l(c,-2,-14,3,-19,SALT,1.6)
	_l(c,8,-14,11,-6,RUST,3)
	_r(c,8,-7,7,10,INK)
	_r(c,9,-7,5,8,PAPAYA)
	_r(c,9,-6,4,2,BONE)

static func _radio(c:CanvasItem)->void:
	# Retired two-channel receiver. A rubbed-silver right knob, recessed
	# copper trim, pitched telescoping aerial and a folding handle.
	_l(c,14,-8,30,-28,INK,5)
	_l(c,15,-9,30,-28,LILAC,2)
	_stud(c,30,-28,JADE,1.6)
	for x in [-19,9]:
		_r(c,x,-23,6,18,INK)
		_r(c,x+1,-22,2,16,STONE)
	_r(c,-19,-25,34,6,INK)
	_r(c,-17,-24,28,3,COPPER)
	_r(c,-15,-24,21,1,BONE)
	_r(c,-27,18,9,7,INK)
	_r(c,17,18,9,7,INK)
	_quad(c,Vector2(-31,-11),Vector2(-25,-17),Vector2(33,-17),Vector2(28,-11),BRONZE)
	_quad(c,Vector2(25,-11),Vector2(33,-17),Vector2(33,16),Vector2(25,23),DARK)
	_l(c,32,-15,32,16,INK,2)
	_r(c,-32,-12,61,35,INK)
	_r(c,-30,-10,56,31,COPPER)
	_r(c,-29,-9,54,28,DARK)
	_r(c,-28,-8,53,26,COAL)
	_r(c,-27,-7,46,9,VERD)
	_r(c,-25,-6,43,2,FOAM)
	for j in range(11):_r(c,-24+j*4,-4,1,4 if j%3==0 else 2,JADE)
	_r(c,2,-7,2,9,PAPAYA)
	_dot(c,22,-4,2.1,GOLD)
	for i in range(4):
		_r(c,-26,4+3*i,19,2,STONE)
		_r(c,-26,4+3*i,15,1,LILAC)
	_lens(c,2,10,5)
	_stud(c,17,10,Color("#a79991"),5.3)
	_l(c,16,11,20,7,SALT,2)
	_r(c,-29,19,53,1,GOLD)
	_r(c,-29,19,12,1,SALT)

static func project(c:CanvasItem,id:String,center:Vector2,yaw:float,n:float,loose:bool,live:bool)->void:
	var size:=n/70.0
	if loose and not live:
		c.draw_set_transform(center+Vector2(0,n*.335),yaw,Vector2(size*.85,-size*.13))
		_r(c,-22,-9,45,18,Color("#8cc5c31b"))
	c.draw_set_transform(center-Vector2(0,2 if loose else 0),yaw,Vector2(size,size))
	match id:
		"moon_seed":_seed(c)
		"freight_scale":_scale(c)
		"choir_radio":_radio(c)
	c.draw_set_transform(Vector2.ZERO)


static func ledge(c:CanvasItem)->void:
	# Low glazing and the inside steel catch conceal the flat base of the bust.
	# Sleeves can project above the catch; trading surfaces start lower at y235.
	_r(c,297,182,370,35,INK)
	_r(c,298,183,368,32,Color("#1e2836"))
	_r(c,298,183,368,3,Color("#544951"))
	_r(c,298,183,368,1,Color("#93796c"))
	_r(c,342,185,280,1,Color("#ad967a"))
	_r(c,298,187,368,3,Color("#101828"))
	_r(c,304,192,354,16,Color("#182331"))
	for x in [304,360,580,636]:
		_r(c,x,194,20,8,INK)
		_r(c,x+2,195,17,4,SLATE)
		_r(c,x+2,195,14,1,STONE)
		_r(c,x+3,198,11,1,VERD)
	for j in 18:
		_r(c,393+j*10,193,6,13,INK)
		_r(c,393+j*10,193,6,1,SLATE)
	_r(c,298,208,368,3,Color("#332d3a"))
	_r(c,298,212,368,2,Color("#625561"))
	_r(c,319,213,60,1,Color("#bd8a64"))
	_r(c,587,213,60,1,Color("#bd8a64"))
