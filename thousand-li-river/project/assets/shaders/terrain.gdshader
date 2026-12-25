shader_type spatial;
render_mode diffuse_lambert_wrap, specular_disabled;
#include "scroll.gdshaderinc"
global uniform sampler2D cell_tex : filter_linear, repeat_disable; // R路 G田垄 B淤泥/受灾 A林地
global uniform sampler2D over_tex : filter_nearest, repeat_disable;
global uniform float over_on;
global uniform float grid_on;
global uniform float wlevel;
varying vec3 wp;
varying vec3 wn;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); }
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec3 vor(vec2 p){ vec2 i=floor(p),f=fract(p);float a=9.0,b=9.0,id=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(hash(i+g),hash(i+g+7.7))*0.7+0.15;float d=length(g+o-f);if(d<a){b=a;a=d;id=hash(i+g+3.3);}else if(d<b)b=d;}return vec3(a,b-a,id);}
void fragment(){
	vec3 n1=texture(noise_tex,wp.xz*0.035).rgb; vec3 n2=texture(noise_tex,wp.xz*0.17).rgb; vec3 n3=texture(noise_tex,wp.xz*0.6).rgb;
	float h=wp.y+(n1.r-0.5)*1.5+(n2.r-0.5)*0.5; float slope=1.0-wn.y;
	// 青绿设色：赭石山脚 -> 石绿 -> 石青山头
	vec3 ochre=vec3(0.50,0.355,0.165), grass=vec3(0.215,0.235,0.085), mal=vec3(0.105,0.285,0.180), azu=vec3(0.036,0.135,0.310);
	vec3 c=mix(grass,vec3(0.42,0.335,0.150),smoothstep(0.30,0.72,n1.b*0.65+n2.r*0.35)*0.85);
	c=mix(c,ochre,smoothstep(0.42,0.04,wp.y+0.16*(n2.r-0.5))*0.9);
	c=mix(c,vec3(0.30,0.42,0.14),spring*0.35*n2.r); c=mix(c,vec3(0.52,0.37,0.10),autumn*0.55*(0.4+0.6*n1.g));
	float g=smoothstep(1.15,2.6,h); c=mix(c,mal*(0.8+0.5*n2.r),g);
	float b=smoothstep(3.6,7.5,h+(n2.g-0.5)*1.6); c=mix(c,azu*(0.8+0.7*n2.b),b);
	c=mix(c,vec3(0.40,0.31,0.17),smoothstep(0.16,0.42,slope)*(1.0-smoothstep(3.0,5.0,h))*0.55*(1.0-g*0.5));
	// 皴笔：沿等高与坡向的墨线
	vec3 aw=abs(wn); aw.y=0.0; aw/=(aw.x+aw.z+1e-4); vec2 wob2=(n2.rg-0.5)*0.9;
	float ca=texture(noise_tex,vec2(wp.z*0.30+wob2.x*0.3,wp.y*0.050+wp.x*0.012)).b*aw.x+texture(noise_tex,vec2(wp.x*0.30+wob2.y*0.3,wp.y*0.050+wp.z*0.012)).b*aw.z;
	float cb=texture(noise_tex,vec2(wp.z*0.11,wp.y*0.03)).r*aw.x+texture(noise_tex,vec2(wp.x*0.11,wp.y*0.03)).r*aw.z;
	float ink=smoothstep(0.54,0.74,ca)*smoothstep(0.06,0.28,slope); c*=1.0-ink*0.50; c*=0.78+0.44*mix(0.5,smoothstep(0.3,0.75,cb),smoothstep(0.06,0.30,slope));
	// 草点
	float tuft=smoothstep(0.66,0.80,n3.g)*(1.0-g*0.6); c=mix(c,c*vec3(0.62,0.80,0.60),tuft*0.55*(1.0-smoothstep(0.1,0.3,slope)));
	vec2 cuv=wp.xz/map_n; vec4 cell=texture(cell_tex,cuv);
	if(cuv.x<0.0||cuv.y<0.0||cuv.x>1.0||cuv.y>1.0) cell=vec4(0.0);
	float e=(n3.r-0.5)*0.22+(n2.g-0.5)*0.12;
	c=mix(c,vec3(0.345,0.185,0.090)*(0.72+0.55*n2.g),smoothstep(0.3,0.6,COLOR.r+e)*0.85); c=mix(c,vec3(0.40,0.40,0.37)*(0.7+0.6*n3.r),smoothstep(0.3,0.6,COLOR.g+e)*0.8); c=mix(c,c*vec3(0.60,0.72,0.58),smoothstep(0.2,0.7,cell.a+e)*0.75);
	float farm=smoothstep(0.38,0.55,cell.g+e*0.5); float row=0.5+0.5*sin(wp.x*25.13); vec3 soil=mix(vec3(0.235,0.150,0.075),vec3(0.32,0.215,0.11),row); c=mix(c,soil,farm*0.9);
	float silt=smoothstep(0.25,0.7,cell.b+e); c=mix(c,vec3(0.205,0.150,0.085)*(0.8+0.5*n2.r),silt*0.65);
	float road=smoothstep(0.36,0.50,cell.r+e*0.7); vec3 vr=vor(wp.xz*6.4); vec3 pave=mix(vec3(0.40,0.33,0.215),vec3(0.50,0.435,0.31),vr.z)*(0.88+0.24*n3.r); pave=mix(vec3(0.24,0.18,0.10),pave,smoothstep(0.03,0.11,vr.y));
	float rim=smoothstep(0.24,0.38,cell.r+e*0.7)*(1.0-road); c=mix(c,vec3(0.36,0.26,0.13),rim*0.7); c=mix(c,pave,road);
	// 水下与湿岸
	float wb=smoothstep(wlevel+0.16,wlevel-0.02,wp.y); c=mix(c,c*vec3(0.52,0.50,0.46),wb*0.8*(1.0-road));
	float sn=snow*smoothstep(0.30,0.05,slope+(n2.r-0.5)*0.25)*(1.0-0.75*road)*smoothstep(0.25,0.6,snow+n2.g*0.35); c=mix(c,vec3(0.80,0.82,0.84),sn*0.93);
	c*=mix(1.0,0.72,wet*0.7);
	c=to_scroll(c,wp,ink*0.75+tuft*0.12);
	if(grid_on>0.0){ vec2 gg=abs(fract(wp.xz)-0.5); float ln=smoothstep(0.47,0.495,max(gg.x,gg.y)); if(cuv.x>0.0&&cuv.x<1.0&&cuv.y>0.0&&cuv.y<1.0) c=mix(c,vec3(0.10,0.07,0.04),ln*0.28*grid_on*step(wlevel+0.02,wp.y)); }
	vec3 em=vec3(0.0); em+=c*vec3(1.0,0.50,0.17)*texture(paint_tex,clamp(cuv,0.0,1.0)).g*night*2.6*(1.0-0.42*snow);
	if(over_on>0.0&&cuv.x>0.0&&cuv.x<1.0&&cuv.y>0.0&&cuv.y<1.0){ vec4 o=texture(over_tex,cuv); c=mix(c,o.rgb,o.a*over_on*0.72); em+=o.rgb*o.a*over_on*0.10; }
	ALBEDO=OUTC(c); ROUGHNESS=1.0; EMISSION=OUTC(em);
	
}
