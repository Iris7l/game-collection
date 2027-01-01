shader_type spatial;
render_mode unshaded,shadows_disabled,cull_disabled,blend_add,depth_draw_never;
#include "atmos.gdshaderinc"
varying vec3 wp;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
void fragment(){ float e=smoothstep(0.0,.5,UV.x)*smoothstep(1.0,.5,UV.x); float k=smoothstep(.50,.74,nz(vec2(UV.x*.05,UV.y*.23-TIME*.42)))+.10; float d=distance(wp,CAMERA_POSITION_WORLD); ALBEDO=(g_hor*.6+vec3(.35))*k*e*.75*smoothstep(380.0,60.0,d)*smoothstep(1.0,6.0,d); }
