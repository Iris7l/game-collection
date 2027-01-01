shader_type spatial;
render_mode unshaded,shadows_disabled;
#include "atmos.gdshaderinc"
uniform float run=0.0; uniform float out_=0.0; uniform vec3 dir=vec3(0.0,0.0,1.0);
varying vec3 wp; varying vec3 wn; varying float sd;
void vertex(){ sd=INSTANCE_CUSTOM.x; vec3 n=normalize(NORMAL); float k=nz(vec2(atan(n.x,n.z)*.16+sd*7.0,n.y*.3+sd*3.0+g_ct*.01*run)); float k2=nz(vec2(atan(n.x,n.z)*.5+sd,n.y*.9+g_ct*.02*run)); vec3 v=VERTEX*(.62+k*.55+k2*.2); vec4 w=MODEL_MATRIX*vec4(v,1.0); w.xyz+=dir*out_*1500.0; w.y+=out_*90.0; wn=normalize(n*vec3(1.0,1.25,1.0)+(k2-.5)*.8); wp=w.xyz; VERTEX=(inverse(MODEL_MATRIX)*w).xyz; }
void fragment(){ vec3 v=normalize(CAMERA_POSITION_WORLD-wp); vec3 n=normalize(wn); float f=max(dot(n,v),0.0); float l=smoothstep(-.35,.9,dot(n,normalize(vec3(g_sundir.x,.75,g_sundir.z)))); vec3 dk=g_mid*.50+g_zen*.38; vec3 lt=g_hor*.62+g_sun*.22+g_mid*.12; vec3 c=mix(dk,lt,l*.8); c=mix(c,g_hor*.8+g_mid*.2,pow(1.0-f,2.0)*.35); vec4 g=fog_of(wp,CAMERA_POSITION_WORLD); ALBEDO=mix(c,g.rgb,g.a*.85); if(hash1(floor(FRAGCOORD.xy))<smoothstep(.6,1.0,out_)) discard; }
