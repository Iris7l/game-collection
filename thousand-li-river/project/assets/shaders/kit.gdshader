shader_type spatial;
render_mode diffuse_lambert_wrap, specular_disabled, cull_back;
#include "scroll.gdshaderinc"
instance uniform float build=1.0;      // 建造进度
instance uniform vec4 tint : source_color=vec4(1.0);
instance uniform float lit=1.0;        // 有人居住才亮灯
instance uniform float ghost=0.0;
instance uniform float hl=0.0;
instance uniform float hgt=3.0;
instance uniform float pop_=0.0;
uniform sampler2D leaf_tex : source_color, filter_linear_mipmap;
varying vec3 wp; varying vec3 wn; varying float ly;
void vertex(){ ly=VERTEX.y; VERTEX.xz*=1.0+pop_*0.10*(1.0-VERTEX.y/max(hgt,0.1)); VERTEX.y*=1.0-pop_*0.16; wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); }
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void fragment(){
	int id=int(UV2.x*16.0); float rnd=UV2.y; vec3 c=pow(clamp(COLOR.rgb,0.0,1.0),vec3(2.2)); float ao=clamp(COLOR.a,0.0,1.0); vec3 em=vec3(0.0); vec2 u=UV;
	vec3 n=texture(noise_tex,u*0.35+rnd*3.1).rgb; vec3 nf=texture(noise_tex,u*1.7+rnd).rgb; float ink=0.0;
	if(id==1){ float l0=dot(c,vec3(0.33)); c=mix(vec3(l0*1.25,l0*1.16,l0*1.02),c,0.42)*mix(3.1,1.15,smoothstep(0.03,0.25,l0))+0.012; float r=abs(fract(u.y*9.0)-0.5); c*=0.86+0.30*nf.r; c*=1.0-0.25*smoothstep(0.42,0.5,r); c=mix(c,c*vec3(0.8,1.1,0.85),smoothstep(0.6,0.8,n.b)*0.5); }
	else if(id==2){ c*=0.93+0.12*n.r; c=mix(c,c*vec3(0.74,0.66,0.52),smoothstep(0.55,0.95,n.b)*0.45); }
	else if(id==3||id==4){ float g=texture(noise_tex,u*vec2(5.0,0.7)+rnd*7.0).b; c*=0.74+0.5*g; if(id==4){ float pl=abs(fract(u.x*7.0)-0.5); c*=1.0-0.45*smoothstep(0.44,0.5,pl); c*=0.88+0.24*hs(vec2(floor(u.x*7.0+0.0),floor(rnd*50.0))); } }
	else if(id==5){ vec2 b=u*vec2(3.2,4.4); b.x+=0.5*mod(floor(b.y),2.0); vec2 f=abs(fract(b)-0.5); float j=max(smoothstep(0.43,0.49,f.x),smoothstep(0.41,0.48,f.y)); c*=(0.86+0.26*hs(floor(b)+rnd))*(0.9+0.2*nf.r); c*=1.0-0.42*j; }
	else if(id==6){ vec2 b=u*vec2(6.0,14.0); b.x+=0.5*mod(floor(b.y),2.0); vec2 f=abs(fract(b)-0.5); float j=max(smoothstep(0.42,0.49,f.x),smoothstep(0.36,0.46,f.y)); c*=(0.8+0.4*hs(floor(b)))*(1.0-0.35*j); }
	else if(id==7){ float g=texture(noise_tex,u*vec2(3.6,0.45)+rnd).b; float g2=texture(noise_tex,u*vec2(9.0,0.8)).g; c*=0.55+0.55*g+0.32*g2; }
	else if(id==8){ vec2 f=abs(fract(u*vec2(5.0,5.0))-0.5); float lat=max(smoothstep(0.36,0.42,f.x),smoothstep(0.36,0.42,f.y)); vec2 e=min(u,1.0-u); lat=max(lat,1.0-smoothstep(0.03,0.07,min(e.x,e.y))); c=mix(c,vec3(0.075,0.040,0.022),lat); float on=step(0.28,fract(rnd*7.3)); em=vec3(1.0,0.50,0.16)*(1.0-lat)*night*lit*on*2.1; }
	else if(id==9){ float w=0.5+0.5*sin(u.x*70.0)*sin(u.y*70.0); c*=0.88+0.16*w; }
	else if(id==10){ float rb=0.5+0.5*cos(u.x*60.0); c*=0.8+0.3*rb; em=c*vec3(1.6,0.9,0.6)*(0.10+night*lit*3.4); }
	else if(id==12){ c*=0.72+0.5*n.b; c*=1.0-0.2*smoothstep(0.6,0.7,nf.g); }
	else if(id==13){ float fl=0.7+0.3*sin(TIME*7.0+rnd*9.0)*sin(TIME*11.3); em=vec3(1.0,0.36,0.07)*fl*(0.9+1.4*night)*lit; }
	if(id<8||id==12) c*=INC(tint.rgb);
	else if(id==11){ vec4 t=texture(leaf_tex,u); t.rgb=INC(t.rgb); if(t.a<0.42) discard; c*=0.45+1.1*t.r; }
	c=mix(vec3(dot(c,vec3(0.3,0.59,0.11))),c,0.88);
	c*=mix(vec3(0.34,0.31,0.31),vec3(1.0),pow(ao,1.15));
	float up=smoothstep(0.35,0.75,wn.y); float sn=snow*up*smoothstep(0.35,0.75,snow+n.r*0.5-0.1); if(id!=8&&id!=10&&id!=13) c=mix(c,vec3(0.80,0.83,0.86)*(0.6+0.4*ao),sn*0.92);
	c*=mix(1.0,0.72,wet*0.6*(id==8?0.0:1.0));
	if(build<0.999){ float yb=build*hgt; if(ly>yb+0.10*(nf.r-0.5)) discard; em+=vec3(0.9,0.6,0.2)*smoothstep(0.10,0.0,abs(ly-yb))*0.5; }
	c=to_scroll(c,wp,(1.0-ao)*0.5);
	if(ghost>0.0){ c=mix(c,INC(tint.rgb),0.38); em=INC(tint.rgb)*0.20;  }
	em+=vec3(0.9,0.65,0.25)*hl*0.22; em=mix(em*0.0,em,max(paint_at(wp.xz),ghost));
	ALBEDO=OUTC(c); EMISSION=OUTC(em); ROUGHNESS=1.0;
}
