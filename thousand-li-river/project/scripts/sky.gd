class_name SkyLight
extends Node3D
## 日月、雾色、天候
var isgl:=RenderingServer.get_current_rendering_method()=="gl_compatibility" # 兼容渲染光照偏强
var env:=Environment.new(); var sun:=DirectionalLight3D.new(); var fill:=DirectionalLight3D.new(); var rain:GPUParticles3D; var snowp:GPUParticles3D
var tod:=0.35; var snow:=0.0; var wet:=0.0; var autumn:=0.0; var spring:=0.0
func _ready():
	env.background_mode=Environment.BG_COLOR; env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR; env.tonemap_mode=Environment.TONE_MAPPER_LINEAR; env.adjustment_enabled=RenderingServer.get_current_rendering_method()!="gl_compatibility"; var gl=RenderingServer.get_current_rendering_method()=="gl_compatibility"; env.adjustment_saturation=1.05 if gl else 1.12; env.adjustment_contrast=1.0 if gl else 1.04
	env.glow_enabled=not gl; env.glow_intensity=0.35; env.glow_bloom=0.0; env.glow_hdr_threshold=1.0; env.glow_blend_mode=Environment.GLOW_BLEND_MODE_SCREEN
	env.ssao_enabled=true; env.ssao_radius=0.7; env.ssao_intensity=2.2; env.ssao_light_affect=0.15; env.fog_enabled=true; env.fog_mode=Environment.FOG_MODE_DEPTH; env.fog_depth_curve=1.3; env.fog_sky_affect=1.0
	var we=WorldEnvironment.new(); we.environment=env; add_child(we)
	sun.shadow_enabled=true; sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS; sun.shadow_blur=1.4; sun.shadow_bias=0.04; sun.shadow_normal_bias=1.0; sun.light_angular_distance=0.6; add_child(sun); fill.shadow_enabled=false; fill.rotation=Vector3(-0.7,2.6,0); add_child(fill)
	rain=_part(5200,Vector3(0,-26,0),0.9,Vector2(0.012,0.62),Color(0.75,0.82,0.86,0.30)); snowp=_part(3200,Vector3(-1.2,-2.4,0.6),7.0,Vector2(0.06,0.06),Color(1,1,1,0.85),true)
func _part(n:int,v:Vector3,life:float,sz:Vector2,c:Color,bill:=false)->GPUParticles3D:
	var p=GPUParticles3D.new(); p.amount=n; p.lifetime=life; p.preprocess=life; p.emitting=false; p.visible=false; p.local_coords=false; p.visibility_aabb=AABB(Vector3(-40,-30,-40),Vector3(80,60,80)); var m=ParticleProcessMaterial.new(); m.emission_shape=ParticleProcessMaterial.EMISSION_SHAPE_BOX; m.emission_box_extents=Vector3(24,8,24); m.direction=v.normalized(); m.spread=8 if bill else 1; m.initial_velocity_min=v.length()*0.85; m.initial_velocity_max=v.length()*1.1; m.gravity=Vector3.ZERO
	if bill: m.turbulence_enabled=true; m.turbulence_noise_strength=0.6; m.turbulence_noise_scale=4.0
	p.process_material=m; var q=QuadMesh.new(); q.size=sz; var s=StandardMaterial3D.new(); s.shading_mode=0; s.transparency=1; s.albedo_color=c; s.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED if bill else BaseMaterial3D.BILLBOARD_FIXED_Y
	if bill: s.albedo_texture=dot()
	q.material=s; p.draw_pass_1=q; add_child(p); return p
static func dot()->GradientTexture2D:
	var g=GradientTexture2D.new(); g.fill=GradientTexture2D.FILL_RADIAL; g.fill_from=Vector2(0.5,0.5); g.fill_to=Vector2(1,0.5); g.width=32; g.height=32; var r=Gradient.new(); r.set_color(0,Color.WHITE); r.set_color(1,Color(1,1,1,0)); g.gradient=r; return g
static func ramp(t:float,k:Array)->Color:
	for i in k.size()-1:
		if t<=k[i+1][0]: return k[i][1].lerp(k[i+1][1],smoothstep(k[i][0],k[i+1][0],t))
	return k[-1][1]
func apply(cam:Cam,raining:float,snowing:float):
	var T=tod; var sunc=ramp(T,[[0.0,Color(0.42,0.52,0.86)],[0.20,Color(0.42,0.52,0.86)],[0.27,Color(1.0,0.83,0.68)],[0.36,Color(1.0,0.90,0.72)],[0.62,Color(1.0,0.91,0.74)],[0.74,Color(1.0,0.77,0.58)],[0.81,Color(0.42,0.52,0.86)],[1.0,Color(0.42,0.52,0.86)]])
	var day=smoothstep(0.21,0.31,T)*(1.0-smoothstep(0.72,0.81,T)); var night=1.0-day; var ov=maxf(raining,snowing*0.6)
	sun.light_color=sunc.lerp(Color(0.80,0.86,0.90),ov*0.7); sun.light_energy=lerpf(0.55,1.55,day)*(1.0-0.42*ov)*(0.5 if isgl else 1.0)
	var a=clampf((T-0.22)/0.58,0,1); var el=lerpf(0.42,1.02,sin(a*PI)) if day>0.02 else 0.85; sun.rotation=Vector3(-el,lerpf(-1.15,0.85,a) if day>0.02 else -0.6,0)
	var am=ramp(T,[[0.0,Color(0.27,0.34,0.56)],[0.21,Color(0.27,0.34,0.56)],[0.30,Color(0.67,0.63,0.62)],[0.40,Color(0.70,0.72,0.74)],[0.64,Color(0.70,0.71,0.72)],[0.75,Color(0.62,0.53,0.56)],[0.83,Color(0.27,0.34,0.56)],[1.0,Color(0.27,0.34,0.56)]])
	env.ambient_light_color=am; env.ambient_light_energy=0.42 if isgl else 0.62; fill.light_color=Color(0.72,0.80,0.95); fill.light_energy=(0.12+0.12*day)*(0.6 if isgl else 1.0)
	var fc=ramp(T,[[0.0,Color(0.085,0.115,0.20)],[0.21,Color(0.085,0.115,0.20)],[0.29,Color(0.85,0.70,0.52)],[0.40,Color(0.845,0.735,0.525)],[0.64,Color(0.845,0.735,0.525)],[0.75,Color(0.80,0.60,0.44)],[0.83,Color(0.085,0.115,0.20)],[1.0,Color(0.085,0.115,0.20)]]).lerp(Color(0.62,0.62,0.58)*lerpf(0.3,1.0,day),ov*0.5)
	env.background_color=fc; env.fog_light_color=fc; env.fog_depth_begin=cam.dist*1.05+16.0; env.fog_depth_end=cam.dist*1.7+118.0; env.fog_density=0.97
	RenderingServer.global_shader_parameter_set("night",night); RenderingServer.global_shader_parameter_set("snow",snow); RenderingServer.global_shader_parameter_set("wet",wet); RenderingServer.global_shader_parameter_set("autumn",autumn); RenderingServer.global_shader_parameter_set("spring",spring)
	sun.directional_shadow_max_distance=cam.dist*2.0+14.0
	for q in [[rain,raining],[snowp,snowing]]:
		var on=q[1]>0.05; q[0].visible=on; q[0].emitting=on; if on: q[0].amount_ratio=clampf(q[1],0.05,1.0); q[0].position=cam.at+Vector3(0,9 if q[0]==snowp else 11,4)
