shader_type spatial;
render_mode diffuse_burley, cull_back;
// 崖脚碎石与滩涂礁石：与崖壁同料，同一套潮水湿痕
#include "terrain_lib.gdshaderinc"
uniform sampler2DArray ground_ah : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2DArray ground_nr : repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 wp; varying vec3 wn; varying float tint;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz); tint = INSTANCE_CUSTOM.x; }
void fragment() {
	vec3 N = normalize(wn); vec3 bw = pow(abs(N), vec3(4.0)); bw /= bw.x + bw.y + bw.z; vec3 q = wp * 0.33 + tint * 7.0;
	vec4 a = texture(ground_ah, vec3(q.zy, 6.0)) * bw.x + texture(ground_ah, vec3(q.xz, 6.0)) * bw.y + texture(ground_ah, vec3(q.xy, 6.0)) * bw.z;
	vec2 t = (texture(ground_nr, vec3(q.xz, 6.0)).rg * bw.y + texture(ground_nr, vec3(q.zy, 6.0)).rg * (1.0 - bw.y)) * 2.0 - 1.0;
	N = normalize(N + vec3(t.x, 0.0, -t.y) * 0.8);
	vec3 n3 = texture(noise_tex, wp.xz * 0.31 + wp.y * 0.2).rgb; vec4 hist = t_history(wp.y + (n3.g - 0.5) * 0.12); float ever = step(hist.r, 590.0);
	float lev = tide_level; float wet = max(ever * exp(-hist.r / 26.0), 1.0 - smoothstep(0.02, 0.22, wp.y - lev));
	vec3 col = a.rgb * mix(0.82, 1.12, tint); float gnd = t_height(wp.xz).r; float base = smoothstep(0.35, 0.0, wp.y - gnd);
	col = mix(col, col * vec3(0.44, 0.50, 0.40), hist.b * 0.85); float barn = smoothstep(0.35, 0.5, hist.b) * (1.0 - smoothstep(0.6, 0.85, hist.b)); col = mix(col, vec3(0.52, 0.50, 0.44), barn * smoothstep(0.48, 0.62, n3.b) * 0.7);
	col *= mix(1.0, 0.55, wet); float depth = lev - wp.y; if (depth > 0.0) col *= exp(-depth * vec3(1.25, 0.52, 0.60) * 1.5);
	ALBEDO = col * (1.0 - 0.30 * base); ROUGHNESS = mix(0.88, 0.32, wet); SPECULAR = mix(0.35, 0.6, wet); AO = 1.0 - 0.6 * base; NORMAL = normalize((VIEW_MATRIX * vec4(N, 0.0)).xyz);
}
