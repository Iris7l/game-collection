shader_type spatial;
render_mode unshaded,shadows_disabled,cull_back,depth_draw_always;
#include "atmos.gdshaderinc"
uniform vec3 tint=vec3(1.0,.95,.85); uniform vec3 tint2=vec3(.55,.8,.9); uniform float a=1.0; uniform float wob=.04; uniform float run=0.0; uniform float swim=0.0;
varying vec3 wp; varying vec3 wn; varying vec3 lp;
void vertex(){ lp=VERTEX; vec3 v=VERTEX; float t=TIME; v.y+=sin(v.x*3.2-t*7.0*run)*.10*run*(1.0-swim); { float q=smoothstep(-.9,1.9,v.x); v.y+=swim*(sin(v.x*.9-t*1.7)*.26*q*q-abs(v.z)*abs(v.z)*.05*sin(t*1.7+.6)); } v+=NORMAL*(nz(v.xy*.7+t*.05)-.5)*wob*2.0; vec4 w=MODEL_MATRIX*vec4(v,1.0); wp=w.xyz; wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); VERTEX=v; }
void fragment(){ vec3 v=normalize(CAMERA_POSITION_WORLD-wp); vec3 n=normalize(wn); float f=1.0-max(dot(n,v),0.0); float s=nz(lp.xy*vec2(.35,1.1)+vec2(-TIME*.06,lp.z*.4)); s=smoothstep(.30,.74,s); float l=dot(n,normalize(vec3(g_sundir.x,.8,g_sundir.z)))*.5+.5;
 vec3 c=mix(tint2*(g_amb*.75+.10),tint*.92,smoothstep(.25,.95,l*.8+.28*s)); c+=tint*pow(f,3.0)*.30; vec4 g=fog_of(wp,CAMERA_POSITION_WORLD); ALBEDO=mix(c,g.rgb,g.a*.35); ALPHA=a*clamp(.60+.35*s+pow(f,2.0)*.5,0.0,1.0)*(1.0-smoothstep(.0,.9,a<.99?1.0-a:0.0)*.5); }
