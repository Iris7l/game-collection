shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap, specular_disabled;
// 台地草丛：实体叶片，不用透贴，避免过度绘制
#include "terrain_lib.gdshaderinc"
uniform vec3 root_color : source_color = vec3(0.25, 0.25, 0.15); uniform vec3 tip_color : source_color = vec3(0.56, 0.53, 0.34);
varying float hh; varying float tint;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; hh = UV.y; tint = INSTANCE_CUSTOM.x;
	float g = textureLod(noise_tex, w.xz * 0.018 - vec2(tide_time * 0.022, tide_time * 0.009), 0.0).r; float s = (g - 0.45) * 0.55 + sin(tide_time * 2.3 + w.x * 1.7 + w.z) * 0.035;
	w.xz += vec2(0.8, 0.35) * s * hh * hh; VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz; NORMAL = normalize(mix(NORMAL, vec3(0.0, 1.0, 0.0), 0.75));
}
void fragment() { vec3 t = mix(tip_color, tip_color * vec3(1.25, 1.05, 0.72), tint); ALBEDO = mix(root_color, t, hh) * mix(0.85, 1.1, fract(tint * 7.3)); ROUGHNESS = 0.95; AO = mix(0.35, 1.0, hh); if (!FRONT_FACING) NORMAL = -NORMAL; }
