shader_type spatial;
render_mode ambient_light_disabled,specular_disabled,cull_disabled;
#include "atmos.gdshaderinc"
uniform float sway=1.0; uniform float rock=0.0;
varying vec3 wp; varying vec3 wn; varying float ti;
void vertex(){ ti=INSTANCE_CUSTOM.x; vec4 w=MODEL_MATRIX*vec4(VERTEX,1.0); wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); float l=.06+live(w.xz)*1.0; w.xz+=windv(w.xz,g_wt*1.4)*UV.y*sway*l; w.y+=sin(g_wt*4.0+w.x*.7+w.z)*UV.y*sway*.12*l;
 vec2 dp=w.xz-g_pl.xz; float dd=length(vec3(dp,(w.y-g_pl.y)*.7)); w.xz+=normalize(dp+.001)*UV.y*sway*smoothstep(6.0,1.0,dd)*g_pl.w*.9; wp=w.xyz; VERTEX=(inverse(MODEL_MATRIX)*w).xyz; }
void fragment(){ float cd=distance(CAMERA_POSITION_WORLD,wp); if(rock<.5&&cd<9.0&&hash1(floor(FRAGCOORD.xy))>smoothstep(2.5,9.0,cd)+.06) discard; vec3 c=COLOR.rgb; c*=mix(vec3(.78,.84,.9),vec3(1.22,1.12,.92),ti)*1.06; vec3 n=normalize(wn); if(rock<.5){ n=normalize(n+vec3(0.0,.55,0.0)); if(!FRONT_FACING) n=normalize(vec3(n.x*.3,abs(n.y)+.4,n.z*.3)); float lm=dot(c,vec3(.33)); c=mix(c,vec3(.66,.63,.56)*lm*1.05,smoothstep(.62,.80,min(c.r,c.b))*.8); } if(rock>.5){ c=mix(c,vec3(.42,.52,.30),smoothstep(.55,.9,n.y+nz(wp.xz*.2)*.3-.15)*step(wp.y,130.0)*.8); c=mix(c,vec3(.90,.94,.98),smoothstep(.3,.7,n.y)*smoothstep(130.0,170.0,wp.y)); }
 else c=mix(c,vec3(.88,.93,.97),smoothstep(.15,.6,n.y)*smoothstep(95.0,140.0,wp.y)*.8); c=waken(c,wp.xz);
 if(!FRONT_FACING&&rock<.5) n=n; NORMAL=normalize((VIEW_MATRIX*vec4(n,0.0)).xyz); ALBEDO=c; ROUGHNESS=1.0; vec3 v=normalize(CAMERA_POSITION_WORLD-wp); float bk=pow(max(dot(-v,normalize(g_sundir)),0.0),4.0)*(1.0-rock);
 EMISSION=c*ambient_at(n)+c*g_sun*bk*.16*g_glow; FOG=fog_of(wp,CAMERA_POSITION_WORLD); }
#include "light.gdshaderinc"
