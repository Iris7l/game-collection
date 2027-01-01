shader_type spatial;
render_mode unshaded,shadows_disabled,cull_disabled,blend_add,depth_draw_never;
#include "atmos.gdshaderinc"
uniform vec3 col=vec3(1.0,.8,.4); uniform float a=.5; uniform float flow=0.0;
varying vec3 wp; varying vec3 wn;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; wn=normalize((MODEL_MATRIX*vec4(VERTEX.x,0.0,VERTEX.z,0.0)).xyz); }
void fragment(){ float e=smoothstep(0.0,.5,UV.x)*smoothstep(1.0,.5,UV.x); float k=flow>.5?smoothstep(.45,.75,nz(vec2(UV.x*.35,UV.y*.9-TIME*.35*flow)))*smoothstep(0.0,.12,UV.y)*smoothstep(1.0,.8,UV.y):pow(UV.y,1.6); float d=distance(wp,CAMERA_POSITION_WORLD); float day=1.0-.62*smoothstep(.5,.85,dot(g_hor,vec3(.33))); vec3 vd=normalize((CAMERA_POSITION_WORLD-wp)*vec3(1.0,0.0,1.0)); if(flow>.5) e=pow(abs(dot(normalize(wn*vec3(1.0,0.0,1.0)+1e-4),vd)),1.6)*(.55+.45*smoothstep(260.0,60.0,d)); ALBEDO=col*k*a*e*day*smoothstep(3.0,14.0,d); }
