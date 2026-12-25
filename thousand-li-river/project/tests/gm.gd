extends Node3D
## 量兼容渲染的伽马行为
func q(code:String,x:float,z:=-3.0,s:=0.5,pr:=0):
	var m=ShaderMaterial.new(); var sh=Shader.new(); sh.code=code; m.shader=sh; m.render_priority=pr; var i=MeshInstance3D.new(); var me=QuadMesh.new(); me.size=Vector2(s,s); i.mesh=me; i.material_override=m; i.position=Vector3(x,0,z); add_child(i)
func _ready():
	var c=Camera3D.new(); add_child(c); c.current=true
	if OS.get_cmdline_user_args().has("env"):
		var e=Environment.new(); e.background_mode=Environment.BG_COLOR; e.background_color=Color(0.5,0.5,0.5); e.tonemap_mode=Environment.TONE_MAPPER_LINEAR; e.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color=Color.WHITE; e.ambient_light_energy=0.5; var u=OS.get_cmdline_user_args(); e.glow_enabled=u.has("glow"); e.adjustment_enabled=u.has("adj"); e.fog_enabled=u.has("fog"); e.ssao_enabled=u.has("ssao"); var w=WorldEnvironment.new(); w.environment=e; add_child(w)
	q("shader_type spatial;render_mode unshaded;void fragment(){ALBEDO=vec3(0.5);}",-1.2)
	q("shader_type spatial;void fragment(){ALBEDO=vec3(0.5);}",0.0)
	q("shader_type spatial;render_mode unshaded;uniform sampler2D s:hint_screen_texture;void fragment(){ALBEDO=texture(s,vec2(0.5+(SCREEN_UV.x-0.5)-0.0,SCREEN_UV.y)).rgb;}",-1.2,-2.9,0.2)
	q("shader_type spatial;render_mode unshaded;void fragment(){ALBEDO=vec3(0.0);EMISSION=vec3(0.5);}",1.2,-3.0,0.3)
	q("shader_type spatial;render_mode ambient_light_disabled;void fragment(){ALBEDO=vec3(0.0);EMISSION=vec3(0.5);}",0.6,-3.0,0.3)
	var sm=StandardMaterial3D.new(); sm.shading_mode=0; sm.albedo_color=Color(0.5,0.5,0.5); var i2=MeshInstance3D.new(); i2.mesh=QuadMesh.new(); i2.mesh.size=Vector2(0.3,0.3); i2.material_override=sm; i2.position=Vector3(-0.6,0,-3); add_child(i2)
	for i in 4: await get_tree().process_frame
	await RenderingServer.frame_post_draw; var im=get_viewport().get_texture().get_image(); var o=[]
	for x in [-1.2,-1.03,0.0,1.2,0.6,-0.6]: var p=c.unproject_position(Vector3(x,0,-3.0)); o.append(im.get_pixelv(Vector2i(p*Vector2(im.get_size())/get_viewport().get_visible_rect().size)).r8)
	print("屏读方片/素方片/环境光方片/无光自发/自发/标准材质 ",o); get_tree().quit()
