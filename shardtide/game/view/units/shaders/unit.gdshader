shader_type spatial;
render_mode cull_back, diffuse_burley, specular_schlick_ggx;
stencil_mode write, compare_always, 1;
#include "unit_body.gdshaderinc"
