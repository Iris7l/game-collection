shader_type spatial;
render_mode unshaded,shadows_disabled;
#include "atmos.gdshaderinc"
uniform float run=0.0; uniform float out_=0.0; uniform vec3 dir=vec3(0.0,0.0,1.0);
varying vec3 wn; varying vec3 wp;
void vertex(){ vec4 w=MODEL_MATRIX*vec4(VERTEX*vec3(1.0-.5*run,1.0+run*4.0,1.0-.5*run),1.0); float id=fract(float(INSTANCE_ID)*.618); w.y-=run*mod(TIME*70.0+id*200.0,200.0)*step(.02,run)*.6; w.xyz+=dir*out_*1500.0; w.y+=sin(TIME*.8+id*40.0)*.12*(1.0-run); wn=normalize((MODEL_MATRIX*vec4(NORMAL,0.0)).xyz); wp=w.xyz; VERTEX=(inverse(MODEL_MATRIX)*w).xyz; }
void fragment(){ vec3 v=normalize(CAMERA_POSITION_WORLD-wp); float f=max(dot(normalize(wn),v),0.0); vec3 c=sky_grad(reflect(-v,normalize(wn)))*1.1+g_hor*.55*pow(1.0-f,1.5)+.05; float d=distance(CAMERA_POSITION_WORLD,wp); ALBEDO=c; ALPHA=.72*smoothstep(420.0,120.0,d)*(1.0-out_); }
