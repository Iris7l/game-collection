extends Control
var imprint:=0
var ink:=Color("#83e5cf")
func _draw()->void:
	var c:=size*.5
	draw_circle(c,24,Color("#051820"))
	draw_arc(c,22,0,TAU,48,ink,1.4,true)
	var path:=PackedVector2Array()
	match imprint:
		0,3:
			var sides:=8 if imprint==0 else 5
			for k in range(sides*2+1):
				path.append(c+Vector2.UP.rotated(PI*k/sides)*(15 if k%2==0 else (10 if imprint==0 else 6)))
		1:
			for k in range(3):draw_arc(c+Vector2(0,8),6+4*k,PI,TAU,30,ink,2,true)
		2:
			for k in [7,14]:draw_arc(c,k,0,TAU,40,ink,2,true)
		4:
			for k in range(29):path.append(c+Vector2(k-14,sin(k*.37)*6))
		5:
			for v in [Vector2(-12,8),Vector2(-4,-8),Vector2(4,8),Vector2(12,-8)]:path.append(c+v)
		6:
			for k in range(33):path.append(c+Vector2(sin(k*PI/16)*7,cos(k*PI/16)*14).rotated(.5))
			draw_line(c+Vector2(-7,13),c+Vector2(5,-9),ink,1.5,true)
		7:
			for j in range(6):draw_circle(c+Vector2.UP.rotated(j*TAU/6)*12,2.6,ink)
			draw_circle(c,3,ink)
	if path.size()>1:draw_polyline(path,ink,2,true)
