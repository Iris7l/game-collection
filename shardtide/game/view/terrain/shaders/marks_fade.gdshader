shader_type canvas_item;
render_mode blend_sub, unshaded;
// 每秒一次的淡去。被水盖住的印记很快抹平。
uniform sampler2D height_tex : repeat_disable, filter_linear; uniform vec4 field_rect; uniform vec4 field_uv; uniform vec4 map_rect; uniform float tide_level; uniform vec3 rate = vec3(0.004); uniform vec3 wash = vec3(0.10, 0.02, 0.05);
void fragment() { vec2 p = map_rect.xy + UV * map_rect.zw; float h = textureLod(height_tex, (p - field_rect.xy) * field_uv.xy + field_uv.zw, 0.0).r; COLOR = vec4(rate + wash * smoothstep(-0.02, 0.10, tide_level - h), 1.0); }
