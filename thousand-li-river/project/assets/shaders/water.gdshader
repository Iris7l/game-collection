shader_type spatial;
render_mode diffuse_lambert_wrap, specular_disabled, cull_disabled;
#include "scroll.gdshaderinc"
global uniform sampler2D height_tex : filter_linear, repeat_disable; // R 地高(-2..10) G 淹没遮罩
global uniform sampler2D flood_tex : filter_linear, repeat_disable;
uniform vec2 flow=vec2(1.0,0.0);
uniform float is_far=0.0;
varying vec3 wp;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
float lines(vec2 p,float t){ // 墨线水纹
	float a=texture(noise_tex,p*0.055+vec2(t*0.006,0.0)).r; float b=texture(noise_tex,p*0.13-vec2(t*0.010,t*0.004)).b;
	float w=p.y*2.1+a*5.0+b*1.6; float f=abs(fract(w)-0.5); return smoothstep(0.075,0.015,f)*smoothstep(0.45,0.72,texture(noise_tex,p*vec2(0.045,0.09)+vec2(t*0.008,0.3)).r);
}
void fragment(){
	vec2 uv=wp.xz/map_n; float inmap=step(0.0,uv.x)*step(0.0,uv.y)*step(uv.x,1.0)*step(uv.y,1.0);
	float ground=texture(height_tex,clamp(uv,0.0,1.0)).r*12.0-2.0; float depth=wp.y-ground; float m=texture(flood_tex,clamp(uv,0.0,1.0)).r;
	float n=texture(noise_tex,wp.xz*0.4+TIME*0.01).r;
	float a=1.0;
	if(is_far<0.5){ if(inmap<0.5) discard; a=smoothstep(0.34,0.60,m+(n-0.5)*0.12)*smoothstep(-0.01,0.05,depth); if(a<0.35) discard; } else { if(inmap>0.5) discard; depth=1.2; m=1.0; }
	float t=TIME; vec2 d=normalize(flow); vec2 p=vec2(dot(wp.xz,d),dot(wp.xz,vec2(-d.y,d.x)));
	float ln=lines(p-vec2(t*0.22,0.0),t);
	vec3 shallow=vec3(0.56,0.415,0.205), deep=vec3(0.235,0.262,0.140);
	float dd=smoothstep(0.03,0.95,depth+(n-0.5)*0.15);
	vec3 c=mix(shallow,deep,dd);
	c=mix(c,vec3(0.27,0.19,0.092),wet*0.72); // 汛期浑浊
	c=mix(c,c*vec3(0.52,0.50,0.46),ln*0.75);
	float shore=smoothstep(0.17,0.03,depth+0.05*sin(t*0.9+n*9.0)+(n-0.5)*0.08); float f2=smoothstep(0.03,0.0,abs(depth-0.20-0.05*sin(t*0.6+n*6.0)))*0.5;
	c=mix(c,vec3(0.74,0.64,0.42),max(shore*0.45,f2*0.40)*step(is_far,0.5));
	c=mix(c,vec3(0.72,0.77,0.80),snow*0.45*smoothstep(0.5,0.1,depth+n*0.3)); // 岸冰
	c=to_scroll(c,wp,ln*0.35+shore*0.15);
	vec3 V=normalize(CAMERA_POSITION_WORLD-wp); float fr=pow(1.0-clamp(V.y,0.0,1.0),3.0);
	vec3 sky=mix(vec3(0.80,0.66,0.40),vec3(0.045,0.07,0.14),night); c=mix(c,sky,fr*0.55);
	float gl=smoothstep(0.80,0.93,texture(noise_tex,p*vec2(0.10,0.42)-vec2(t*0.03,t*0.02)).g*0.6+texture(noise_tex,p*vec2(0.23,0.6)+vec2(t*0.02,0.0)).b*0.55); 
	ALBEDO=OUTC(c); EMISSION=OUTC(mix(vec3(0.55,0.42,0.20),vec3(0.20,0.24,0.34),night)*gl*0.35*(1.0-wet*0.7));
	ROUGHNESS=1.0;
}
