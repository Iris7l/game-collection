shader_type spatial;
render_mode cull_disabled, specular_schlick_ggx, depth_draw_always;
// 卤水：浅处透绿，深处发黑，岸边结白沫
global uniform float water_y;
uniform sampler2D depth_tex : hint_depth_texture, repeat_disable, filter_nearest;
varying vec3 wp;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { VERTEX.y += water_y; wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float z = texture(depth_tex, SCREEN_UV).r; vec4 v = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, z, 1.0); float dep = max(0.0, (VERTEX.z - v.z / v.w)) * abs(normalize(VIEW).y + 0.15);
	vec2 p = wp.xz; float t = TIME * 0.35; float e = 0.15; float a = vn(p * 1.3 + t) + 0.5 * vn(p * 3.1 - t * 1.4), b = vn((p + vec2(e, 0)) * 1.3 + t) + 0.5 * vn((p + vec2(e, 0)) * 3.1 - t * 1.4), c = vn((p + vec2(0, e)) * 1.3 + t) + 0.5 * vn((p + vec2(0, e)) * 3.1 - t * 1.4);
	float k = 0.10 * smoothstep(200.0, 5.0, length(VERTEX)); vec3 n = normalize(vec3((a - b) / e * k, 1.0, (a - c) / e * k)); NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	vec3 col = mix(vec3(0.20, 0.31, 0.29), vec3(0.030, 0.075, 0.085), smoothstep(0.0, 3.0, dep)); float foam = smoothstep(0.35, 0.05, dep + (vn(p * 2.5 + t * 0.4) - 0.5) * 0.4);
	ALBEDO = mix(col, vec3(0.72, 0.71, 0.66), foam * 0.7); ALPHA = clamp(max(smoothstep(0.0, 1.1, dep) * 0.94, foam * 0.8), 0.0, 1.0); ROUGHNESS = mix(0.08, 0.8, foam); SPECULAR = 0.55;
}
