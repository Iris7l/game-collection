shader_type spatial;
render_mode ambient_light_disabled,specular_disabled;
#include "atmos.gdshaderinc"
uniform sampler2D tex : filter_linear_mipmap; uniform float gain=1.35; uniform float metal=0.0; uniform vec3 paint=vec3(1.0); uniform float paint_k=0.0; uniform float sat=1.0; uniform float hero=0.0;
uniform float flash=0.0;
varying vec3 wp; varying vec3 wn;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); }
void fragment(){ vec3 c=texture(tex,UV).rgb*gain; float y=dot(c,vec3(.3,.55,.15)); c=mix(vec3(y),c,sat); c=mix(c,paint*(y*2.4+.05),paint_k); if(hero<.5) c=waken(c,wp.xz); if(hero>.5) c=mix(vec3(y*gain),c,1.12); vec3 n=normalize(wn); vec3 v=normalize(CAMERA_POSITION_WORLD-wp); float rim=pow(1.0-max(dot(n,v),0.0),3.0);
 vec3 r=reflect(-v,n); vec3 mr=sky_grad(r)*c*.85*metal+pow(max(dot(r,normalize(g_sundir)),0.0),14.0)*g_sun*c*1.2*metal; ALBEDO=c; ROUGHNESS=1.0;
 EMISSION=c*ambient_at(n)*(1.0-metal*.35)+mr+rim*g_hor*(.12+.2*metal)+c*hero*.26+flash*vec3(1.0,.7,.35); FOG=fog_of(wp,CAMERA_POSITION_WORLD); }
#include "light.gdshaderinc"
