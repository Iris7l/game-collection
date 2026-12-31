shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
stencil_mode write, compare_always, 1;
#define BUILDING
#include "unit_body.gdshaderinc"
