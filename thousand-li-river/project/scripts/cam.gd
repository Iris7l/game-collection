class_name Cam
extends Node3D
var cam:=Camera3D.new(); var at:=Vector3(48,0,48); var yaw:=0.0; var pitch:=0.80; var dist:=34.0
var t_at:=Vector3(48,0,48); var t_yaw:=0.0; var t_dist:=34.0; var t_pitch:=0.80; var w:W; var lock:=false; var drag:=0; var follow:=Callable(); var shake:=0.0
var edge:=true; var invert:=false; var speed:=1.0; var post:ShaderMaterial
const MIN:=5.0; const MAX:=78.0
func _ready():
	cam.fov=30.0; cam.near=0.3; cam.far=420.0; add_child(cam); cam.current=true
	post=ShaderMaterial.new(); post.shader=load("res://assets/shaders/post.gdshader"); post.set_shader_parameter("silk",load("res://assets/img/silk.png")); post.set_shader_parameter("noi",load("res://assets/img/noise.png")); post.render_priority=-120
	var mi=MeshInstance3D.new(); var q=QuadMesh.new(); q.size=Vector2(1,1); mi.mesh=q; mi.material_override=post; mi.extra_cull_margin=16384; mi.cast_shadow=0; mi.position.z=-1; cam.add_child(mi); apply()
func key(k:int)->float: return 1.0 if Input.is_physical_key_pressed(k) else 0.0
func ground(sp:Vector2)->Vector3: # 屏幕点 -> 地面
	var o=cam.project_ray_origin(sp); var d=cam.project_ray_normal(sp); if d.y>-0.01: return Vector3(-99,0,-99)
	var t=(o.y-9.0)/-d.y; t=maxf(t,0.0); var p=o+d*t; var st=0.35
	for i in 160:
		p+=d*st; var gy=maxf(w.h_at(Vector2(p.x,p.z)),w.level) if w else 0.0
		if p.y<=gy:
			var a=p-d*st; var b=p
			for k in 6:
				var m=(a+b)*0.5
				if m.y<=maxf(w.h_at(Vector2(m.x,m.z)),w.level): b=m
				else: a=m
			return b
	return Vector3(-99,0,-99)
func zoom(f:float,sp:=Vector2(-1,-1)):
	var nd=clampf(t_dist*f,MIN,MAX)
	if sp.x>=0.0 and f<1.0: var g=ground(sp); if g.x>-50: t_at+=(g-t_at)*(1.0-nd/t_dist)*0.8
	t_dist=nd; t_pitch=lerpf(0.42,0.80,smoothstep(MIN,MAX,t_dist))
func jump(p:Vector2,d:=-1.0): t_at=Vector3(p.x,0,p.y); follow=Callable(); if d>0: zoom(d/t_dist)
func _process(dt:float):
	dt=minf(dt,0.05)/maxf(Engine.time_scale,0.001) if Engine.time_scale>0.0 else dt
	if not lock:
		var v=Vector2(Input.get_axis("ui_left","ui_right"),Input.get_axis("ui_up","ui_down")); v+=Vector2(key(KEY_D)-key(KEY_A),key(KEY_S)-key(KEY_W))
		if edge and get_window().has_focus() and drag==0:
			var m=get_viewport().get_mouse_position(); var s=get_viewport().get_visible_rect().size
			if m.x>=0 and m.y>=0 and m.x<=s.x and m.y<=s.y: v.x+=float(m.x>s.x-3)-float(m.x<3); v.y+=float(m.y>s.y-3)-float(m.y<3)
		if v!=Vector2.ZERO: follow=Callable(); v=v.limit_length(1.0).rotated(-t_yaw)*dt*speed*(t_dist*0.75+6.0); t_at+=Vector3(v.x,0,v.y)
		if Input.is_physical_key_pressed(KEY_Q): t_yaw+=dt*1.5
		if Input.is_physical_key_pressed(KEY_E): t_yaw-=dt*1.5
	if follow.is_valid(): var p=follow.call(); if p!=null: t_at=p
	t_at.x=clampf(t_at.x,3,W.N-3); t_at.z=clampf(t_at.z,3,W.N-3); if w and not follow.is_valid(): t_at.y=maxf(0,w.h_at(Vector2(t_at.x,t_at.z)))
	var k=1.0-exp(-dt*11.0); at=at.lerp(t_at,k); yaw=lerp_angle(yaw,t_yaw,k); dist=lerpf(dist,t_dist,k); pitch=lerpf(pitch,t_pitch,k); shake=maxf(0,shake-dt*2.0); apply()
func snap(): at=t_at; yaw=t_yaw; dist=t_dist; pitch=t_pitch; apply()
func apply():
	var d=Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)); cam.position=at+d*dist+Vector3(randf()-0.5,randf()-0.5,0)*shake*0.08; cam.look_at(at+Vector3(0,0.3,0))
	post.set_shader_parameter("dist",dist)
