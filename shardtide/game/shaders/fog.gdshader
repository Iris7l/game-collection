shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, depth_test_disabled, cull_disabled, shadows_disabled, fog_disabled;
// 战争迷雾：按深度还原世界位置，查“此刻可见、曾经探明”两张图。未探明处沉入夜色，探明过的地方褪色变冷。
uniform sampler2D depth_tex : hint_depth_texture, filter_nearest;
uniform sampler2D fog_tex : filter_linear, repeat_disable;
uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap;
uniform vec2 map_size; uniform float now; uniform float strength = 1.0;
void vertex() { POSITION = vec4(VERTEX.xy * 2.0, 1.0, 1.0); }
void fragment() {
	float d = texture(depth_tex, SCREEN_UV).r; vec4 v = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, d, 1.0); vec3 w = (INV_VIEW_MATRIX * vec4(v.xyz / v.w, 1.0)).xyz;
	vec2 p = w.xz; float n = texture(noise_tex, p * 0.021 + now * 0.004).r; float n2 = texture(noise_tex, p * 0.06 - now * 0.007).g;
	vec2 q = p + (vec2(n, n2) - 0.5) * 1.6; vec2 f = texture(fog_tex, q / map_size).rg; vec2 e = min(p, map_size - p); float out_ = smoothstep(-6.0, 1.0, min(e.x, e.y)); f *= out_;
	float vis = smoothstep(0.05, 0.95, f.r), ex = smoothstep(0.05, 0.95, f.g);
	vec3 dark = vec3(0.012, 0.016, 0.022) * (0.6 + 0.9 * n * n2 * 2.0); vec3 seen = vec3(0.055, 0.070, 0.095);
	float a_seen = 0.60; float a = mix(1.0, a_seen, ex); ALBEDO = mix(dark, seen, ex); ALPHA = a * (1.0 - vis) * strength;
}
