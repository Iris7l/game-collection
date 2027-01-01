shader_type spatial;
render_mode ambient_light_disabled,specular_disabled,cull_disabled;
#include "atmos.gdshaderinc"
uniform vec3 pal_body=vec3(.80,.47,.32); uniform vec3 pal_pat=vec3(.30,.66,.58); uniform vec3 pal_enam=vec3(.80,.22,.20); uniform vec3 pal_brass=vec3(.90,.68,.30);
uniform float metal=1.0; uniform float patina=1.0; uniform float hero=0.0; uniform float lit=0.0; uniform float hot=0.0; uniform vec3 head=vec3(0.0); uniform float tuck=0.0; uniform float flash=0.0; uniform vec3 headp=vec3(0.0,.62,-.22); uniform vec3 legp=vec3(0.0,.21,.04); uniform float ember=0.0; uniform float a=1.0; uniform float sleep=0.0;
varying vec3 wp; varying vec3 wn; varying vec3 lp;
vec3 rx(vec3 p,float a_){ float c=cos(a_),s=sin(a_); return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c); }
vec3 ry(vec3 p,float a_){ float c=cos(a_),s=sin(a_); return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); }
vec3 rz(vec3 p,float a_){ float c=cos(a_),s=sin(a_); return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z); }
void vertex(){ lp=VERTEX; float h=COLOR.a,l=UV.y; vec3 v=VERTEX,n=NORMAL; if(h>0.0){ v=rz(ry(rx(v-headp,head.x*h),head.y*h),head.z*h)+headp; n=rz(ry(rx(n,head.x*h),head.y*h),head.z*h); } if(l>0.0){ v=rx(v-legp,-tuck*l*1.45)+legp; n=rx(n,-tuck*l*1.45); v.y+=tuck*l*.06; }
 VERTEX=v; wp=(MODEL_MATRIX*vec4(v,1.0)).xyz; wn=normalize((MODEL_MATRIX*vec4(n,0.0)).xyz); }
void fragment(){ float id=floor(COLOR.b*8.0+.5); vec3 v=normalize(CAMERA_POSITION_WORLD-wp); vec3 n=normalize(wn); if(dot(n,v)<-.02) n=-n; float ao=COLOR.g; float m=metal; vec3 c=pal_body*(.86+.26*nz(lp.xz*.9+lp.y*.7)); 
 if(id>.5&&id<1.5){ c=pal_enam; m*=.35; } else if(id>1.5&&id<2.5) c=pal_brass; else if(id>2.5&&id<3.5){ c=vec3(.97,.95,.88); m=0.0; } else if(id>3.5&&id<4.5){ c=vec3(.06,.05,.06); m=.0; }
 float pt=clamp(COLOR.r*patina,0.0,1.0)*(id<2.5?1.0:0.0); c=mix(c,pal_pat*(.8+.4*nz(lp.xy*2.3)),smoothstep(.25,.62,pt+nz(lp.zy*3.1)*.25-.1)); m*=1.0-pt*.75; c*=mix(.38,1.08,ao); if(hero<.5) c=waken(c,wp.xz);
 float e=UV.x; vec3 r=reflect(-v,n); vec3 en=sky_grad(vec3(r.x,abs(r.y),r.z))*mix(.55,1.0,smoothstep(-.4,.3,r.y)); float sp=pow(max(dot(r,normalize(g_sundir)),0.0),12.0); float hs=smoothstep(.25,.9,r.y);
 float rim=pow(1.0-max(dot(n,v),0.0),3.0); ALBEDO=c*(1.0-.38*m); ROUGHNESS=1.0; vec3 warm=mix(vec3(1.0,.62,.25),vec3(1.0,.36,.12),ember);
 EMISSION=c*ambient_at(n)*(1.0-m*.45)+en*c*(.30+.42*hs)*m*ao+sp*g_sun*(c+.15)*.55*m+rim*g_hor*(.14+.16*m)+c*hero*(.16+.10*(1.0-g_sun.r*.5))+(id>2.5&&id<4.5?.0:1.0)*flash*vec3(1.0,.7,.35)*(.35+rim)+lit*warm*(e*1.1+.10)+hot*warm*(.3+rim*.6);
 NORMAL=normalize((VIEW_MATRIX*vec4(n,0.0)).xyz); FOG=fog_of(wp,CAMERA_POSITION_WORLD); FOG.a*=1.0-.5*hero; }
#include "light.gdshaderinc"
