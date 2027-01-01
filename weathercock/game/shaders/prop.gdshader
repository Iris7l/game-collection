shader_type spatial;
render_mode ambient_light_disabled,specular_disabled;
#include "atmos.gdshaderinc"
uniform float glow=1.0; uniform vec4 tint : source_color=vec4(1.0,1.0,1.0,0.0);
uniform float sway=0.0; uniform float metal=0.0; uniform float spin=0.0; uniform float house=0.0; uniform float lift=0.0;
varying vec3 wp; varying vec3 wn;
void vertex(){ vec4 w=MODEL_MATRIX*vec4(VERTEX,1.0); wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); if(sway>0.0){ float l=.12+live(w.xz); w.xz+=windv(w.xz,g_wt)*UV.y*sway*l; w.y+=sin(g_wt*3.0+w.x)*UV.y*sway*.2*l; } wp=w.xyz; VERTEX=(inverse(MODEL_MATRIX)*w).xyz; }
void fragment(){ vec3 c=COLOR.rgb*1.04; c=mix(c,tint.rgb,tint.a); float e=UV.x*glow; vec3 n=normalize(wn); c=mix(waken(c,wp.xz),c,e); vec3 v=normalize(CAMERA_POSITION_WORLD-wp);
 if(house>.5&&e<.1){ // clapboards on walls, staggered shingles on roofs; both fade out before they can shimmer
  float cd=distance(CAMERA_POSITION_WORLD,wp); float lum=dot(c,vec3(.33)); float t=dot(wp.xz,normalize(vec2(-n.z,n.x)+1e-4)); float wear=nz(vec2(t*.09,wp.y*.05)+wp.xz*.01);
  if(abs(n.y)<.12&&lum<.82){ float k=wp.y/.30; float f=fract(k); float a_=smoothstep(70.0,22.0,cd); float ln=smoothstep(.14,.0,f)+smoothstep(.93,1.0,f)*.4; c*=1.0-ln*.42*a_; c*=1.0+(f-.5)*.10*a_; c*=mix(1.0,.90+.2*hash1(vec2(floor(k),floor(t*.4+hash1(vec2(floor(k),3.0))*5.0))),a_); c*=.92+.16*wear; }
  else if(n.y>.30&&n.y<.93){ float sl=wp.y/max(sqrt(1.0-n.y*n.y),.2)/.42; float row=floor(sl); float f=fract(sl); float a_=smoothstep(85.0,28.0,cd); float u=t/.38+.5*mod(row,2.0)+hash1(vec2(row,1.0))*.3; float hf=hash1(vec2(floor(u),row)); float gap=smoothstep(.07,.0,min(fract(u),1.0-fract(u))); float lip=smoothstep(.20,.0,f); c*=1.0+a_*((hf-.5)*.34-gap*.35-lip*.45+f*.12); c=mix(c,vec3(.30,.40,.24),smoothstep(.56,.72,wear)*.35); } }
 float rim=pow(1.0-max(dot(n,v),0.0),3.0); ALBEDO=c*(1.0-e*.85); ROUGHNESS=1.0;
 vec3 r=reflect(-v,n); vec3 mr=metal>0.0?sky_grad(r)*c*.8*metal+pow(max(dot(r,normalize(g_sundir)),0.0),18.0)*g_sun*metal*.7:vec3(0.0);
 EMISSION=lift*c*vec3(1.0,.93,.80)+c*ambient_at(n)*(1.0-metal*.4)+mr+rim*g_hor*.16*(.5+metal)+vec3(1.0,.74,.40)*e*.95; FOG=fog_of(wp,CAMERA_POSITION_WORLD); FOG.a*=1.0-e*.45; }
#include "light.gdshaderinc"
