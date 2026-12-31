shader_type spatial;
render_mode diffuse_burley, cull_disabled;
// 布景小物：顶点色即固有色（开平方存），透明度是随风摆幅，UV.x 是釉面光泽。沾过潮水的部分会变深发亮。
#include "res://view/terrain/shaders/terrain_lib.gdshaderinc"
varying vec3 wp; varying vec3 alb; varying float gloss;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float a = COLOR.a; float g = textureLod(noise_tex, w.xz * 0.018 - vec2(tide_time * 0.022, tide_time * 0.009), 0.0).r;
	float s = (g - 0.42) * 0.60 + sin(tide_time * 2.1 + w.x * 1.7 + w.z * 1.1) * 0.05; w.xz += vec2(0.8, 0.35) * s * a; wp = w; VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz;
	alb = COLOR.rgb * COLOR.rgb * mix(0.86, 1.14, INSTANCE_CUSTOM.x); gloss = UV.x;
}
void fragment() {
	vec4 h = t_history(wp.y); float wet = max(step(h.r, 590.0) * exp(-h.r / 26.0), 1.0 - smoothstep(0.02, 0.22, wp.y - tide_level)); float n = texture(noise_tex, wp.xz * 0.7 + wp.y * 0.5).r;
	float depth = tide_level - wp.y; vec3 c = alb * mix(0.88, 1.12, n) * mix(1.0, 0.58, wet * (1.0 - gloss)); if (depth > 0.0) c *= exp(-depth * vec3(1.25, 0.52, 0.60) * 1.5);
	ALBEDO = c; ROUGHNESS = mix(mix(0.9, 0.18, gloss), 0.25, wet * 0.8); SPECULAR = mix(0.3, 0.6, max(gloss, wet)); if (!FRONT_FACING) NORMAL = -NORMAL;
	float gnd = wp.y - t_height(wp.xz).r; AO = mix(0.45, 1.0, smoothstep(0.0, 0.35, gnd)); AO_LIGHT_AFFECT = 0.4;
}
