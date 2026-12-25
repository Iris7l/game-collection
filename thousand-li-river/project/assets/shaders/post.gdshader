shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled, shadows_disabled;
// 全屏：墨线勾勒、绢纹、四角压暗
uniform sampler2D scr : hint_screen_texture, filter_nearest;
uniform sampler2D dep : hint_depth_texture, filter_nearest;
#if CURRENT_RENDERER == RENDERER_FORWARD_PLUS
uniform sampler2D nrm : hint_normal_roughness_texture, filter_nearest;
#endif
uniform sampler2D silk : filter_linear_mipmap, repeat_enable;
uniform sampler2D noi : filter_linear_mipmap, repeat_enable;
uniform float ink=1.0;
uniform float dist=34.0;
void vertex(){ POSITION=vec4(VERTEX.xy*2.0,1.0,1.0); }
#if CURRENT_RENDERER == RENDERER_COMPATIBILITY
#define NDC(d) ((d)*2.0-1.0)
#define OUTC(c) pow(max(c,vec3(0.0)),vec3(0.4545))
#define INC(c) pow(max(c,vec3(0.0)),vec3(2.2))
#else
#define NDC(d) (d)
#define OUTC(c) (c)
#define INC(c) (c)
#endif
float zz(vec2 uv,float d,mat4 ip){ vec4 v=ip*vec4(uv*2.0-1.0,NDC(d),1.0); return -v.z/v.w; }
vec3 gn(vec2 uv){
#if CURRENT_RENDERER == RENDERER_FORWARD_PLUS
	return texture(nrm,uv).xyz*2.0-1.0;
#else
	return vec3(0.0,0.0,1.0);
#endif
}
void fragment(){
	vec2 px=1.0/VIEWPORT_SIZE; float asp=VIEWPORT_SIZE.x/VIEWPORT_SIZE.y; vec2 uv=SCREEN_UV; float k=VIEWPORT_SIZE.y/900.0;
	vec3 wob=texture(noi,uv*vec2(asp,1.0)*3.0).rgb-0.5; vec2 u=uv+wob.xy*px*1.6*k;
	float z=zz(u,texture(dep,u).r,INV_PROJECTION_MATRIX); float w=clamp(1.15-z/dist*0.16,0.75,1.1)*k; vec2 o=px*w;
	float a=zz(u+vec2(o.x,0),texture(dep,u+vec2(o.x,0)).r,INV_PROJECTION_MATRIX),b=zz(u-vec2(o.x,0),texture(dep,u-vec2(o.x,0)).r,INV_PROJECTION_MATRIX),c=zz(u+vec2(0,o.y),texture(dep,u+vec2(0,o.y)).r,INV_PROJECTION_MATRIX),d=zz(u-vec2(0,o.y),texture(dep,u-vec2(0,o.y)).r,INV_PROJECTION_MATRIX);
	float e1=max(abs(a+b-2.0*z),abs(c+d-2.0*z))/z; float ed=smoothstep(0.0016,0.0065,e1);
	vec3 n=gn(u); float e2=max(length(gn(u+vec2(o.x,0))-n),length(gn(u+vec2(0,o.y))-n)); float en=smoothstep(0.35,0.85,e2)*0.7;
	float far=smoothstep(dist*3.4,dist*1.3,z); float e=max(ed*0.85,en)*mix(0.12,1.0,far)*ink; e*=0.72+0.75*(wob.z+0.3);
	vec3 col=INC(textureLod(scr,uv,0.0).rgb); if(!(dot(col,vec3(1.0))<60.0)) col=vec3(0.5); 
	col=mix(col,col*vec3(0.20,0.155,0.13),clamp(e,0.0,0.86));
	float s=texture(silk,uv*vec2(asp,1.0)*1.25).r; col*=0.90+0.20*s;
	vec2 q=(uv-0.5)*vec2(1.0,0.92); float v=smoothstep(0.42,0.80,length(q)); col*=mix(vec3(1.0),vec3(0.74,0.66,0.55),v*0.7);
#if CURRENT_RENDERER == RENDERER_COMPATIBILITY
	col=mix(vec3(dot(col,vec3(0.3333))),col,1.12);
#endif
	ALBEDO=OUTC(col);
}
