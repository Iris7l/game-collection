shader_type spatial;
render_mode unshaded,shadows_disabled,cull_disabled;
#include "atmos.gdshaderinc"
uniform vec3 col=vec3(1.0); uniform float a=1.0;
varying vec3 wp;
void vertex(){ wp=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; }
void fragment(){ vec4 g=fog_of(wp,CAMERA_POSITION_WORLD); ALBEDO=mix(col,g.rgb,g.a*.35); ALPHA=a; }
