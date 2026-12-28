shader_type spatial;
// 反射与泡沫在这里，水下的吸收、焦散、折射在 terrain.gdshader 里算，因此不需要读回屏幕颜色。
render_mode blend_premul_alpha, depth_draw_never, cull_back, diffuse_lambert, specular_schlick_ggx;
#include "terrain_lib.gdshaderinc"
uniform sampler2D water_tex : repeat_enable, filter_linear_mipmap;    // r 泡沫花边 g 焦散 b 云 a 细泡
uniform sampler2D wave_tex : repeat_enable, filter_linear_mipmap;     // rg 法线
uniform sampler2DArray ground_ah : source_color, repeat_enable, filter_linear_mipmap;
uniform sampler2D depth_tex : hint_depth_texture, repeat_disable, filter_nearest;
uniform vec3 shallow_color : source_color = vec3(0.47, 0.60, 0.53);   // 青瓷浅釉
uniform vec3 deep_color : source_color = vec3(0.075, 0.165, 0.175);
uniform vec3 foam_color : source_color = vec3(0.90, 0.89, 0.84);
uniform float ripple_scale = 0.21;
uniform float reflect_strength = 1.0;
uniform float contact_foam = 1.0;                                     // 单位、礁石入水处的泡沫圈，低画质可关
varying vec3 wp;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float d = t_shore(w.xz);
	w.y = tide_level + 0.03 + t_swell(w.xz).x * smoothstep(1.0, 14.0, d) + swash_amp * smoothstep(8.0, 0.0, d) * 1.05;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz; wp = w;
}
void fragment() {
	vec2 p = wp.xz; float dist = t_shore(p); float h = t_height(p).r; float lev = t_local_level(p, dist); float d0 = lev - h;
	if (d0 < -0.09) discard;
	vec3 n2 = texture(noise_tex, p * 0.047).rgb, n1 = texture(noise_tex, p * 0.012 + tide_time * 0.0011).rgb;
	// 先灌满沙纹的沟，再没过沙脊
	float mic = d0 < 0.25 ? texture(ground_ah, vec3(p * ripple_scale, 0.0)).a : 0.5;
	float d = d0 - (mic - 0.42) * 0.065 * smoothstep(0.25, 0.05, d0);
	if (d < 0.0) discard;
	float e = 1.2; vec2 gs = vec2(t_shore(p + vec2(e, 0.0)) - t_shore(p - vec2(e, 0.0)), t_shore(p + vec2(0.0, e)) - t_shore(p - vec2(0.0, e))); gs /= max(length(gs), 0.05); // 指向深水
	float cover = smoothstep(0.0, 0.014, d);
	float open = smoothstep(0.05, 1.3, d0);
	// ---- 波面 ----
	vec2 drift = -gs * tide_rate * 6.0;                                     // 涨潮向岸，退潮离岸
	float f0 = fract(tide_time * 0.11), f1 = fract(tide_time * 0.11 + 0.5); float fm = abs(f0 * 2.0 - 1.0);
	vec2 a0 = texture(wave_tex, p * 0.105 + vec2(0.013, 0.021) * tide_time - drift * f0 * 0.30).rg - 0.5;
	vec2 a1 = texture(wave_tex, p * 0.105 + vec2(0.013, 0.021) * tide_time + 0.43 - drift * f1 * 0.30).rg - 0.5;
	vec2 b0 = texture(wave_tex, (p * mat2(vec2(0.6, 0.8), vec2(-0.8, 0.6))) * 0.031 - vec2(0.006, 0.004) * tide_time).rg - 0.5;
	vec2 wn = mix(a0, a1, fm) * mix(0.035, 0.17, open) + b0 * mix(0.02, 0.20, open);
	wn -= t_swell(p).yz * smoothstep(1.0, 14.0, dist) * 1.6;
	// ---- 近岸浪线 ----
	float al = texture(noise_tex, p * 0.021 + tide_time * 0.0016).r; float ph = dist / 5.2 + tide_time * 0.135 + al * 2.4 + n2.g * 0.35; float fr = fract(ph);
	float broken = smoothstep(0.42, 0.62, texture(noise_tex, p * 0.017 + vec2(-tide_time * 0.002, 0.31)).g);
	float zone = smoothstep(0.4, 2.2, dist) * smoothstep(17.0, 5.0, dist) * smoothstep(0.03, 0.12, d0);
	float crest = smoothstep(0.80, 0.965, fr) * (1.0 - smoothstep(0.975, 1.0, fr));   // 朝岸一侧陡
	float tail = pow(1.0 - fr, 3.0);                                                   // 浪后拖出的花边
	float back = smoothstep(0.35, 0.97, fr) * (1.0 - smoothstep(0.97, 1.0, fr));
	wn += gs * (crest * 0.20 - back * 0.05) * zone;
	// ---- 泡沫 ----
	vec2 q = p + gs * sin(tide_time * 0.42 + al * 9.0) * 0.35;
	float lace = texture(water_tex, q * 0.17 + n2.rg * 0.05).r; float fine = texture(water_tex, q * 0.46 + 0.2).a; lace = lace * 0.75 + fine * 0.35;
	float sw = t_swash(p); float nearshore = smoothstep(3.6, 0.0, dist);
	float amt = zone * broken * (crest * 1.0 + tail * 0.42) + nearshore * (0.20 + 0.42 * sw) * smoothstep(0.0, 0.05, d0) + smoothstep(0.004, 0.02, abs(tide_rate)) * nearshore * 0.12;
	amt += smoothstep(0.60, 0.80, n1.g) * 0.10 * open;                                 // 开阔水面稀疏的漂沫
	float foam = smoothstep(1.02 - amt, 1.42 - amt, lace);
	float lip = (1.0 - smoothstep(0.004, 0.030, d)) * smoothstep(0.0, 0.004, d) * smoothstep(0.05, 0.0, d0) * (0.45 + 0.55 * smoothstep(0.35, 0.6, n2.r)); // 水舌前缘的细白边
	foam = max(foam, lip * 0.62);
	if (contact_foam > 0.5) {
		float zd = textureLod(depth_tex, SCREEN_UV, 0.0).r; vec4 v = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, zd, 1.0); vec3 vp = v.xyz / v.w;
		vec3 sp = (INV_VIEW_MATRIX * vec4(vp, 1.0)).xyz; float sd = wp.y - sp.y; float gd = d0;   // 场景物比地面高很多才算入水物
		float obj = smoothstep(0.12, 0.30, gd - sd) * (1.0 - smoothstep(0.0, 0.26, sd)); foam = max(foam, obj * smoothstep(0.35, 0.75, lace + obj * 0.35) * 0.85);
	}
	// ---- 水色 ----
	float path = d / max(VIEW_MATRIX[1].z * 0.0 + abs((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).y), 0.35);
	float a = 1.0 - exp(-path * 0.78); vec3 sc = mix(shallow_color, deep_color, 1.0 - exp(-path * 0.62)); sc *= 0.92 + 0.2 * (n1.r - 0.5) * 2.0;
	a *= 0.94;
	vec3 body = sc * a; foam *= cover; 
	ALBEDO = mix(body, foam_color, foam * 0.88); ALPHA = mix(a * cover, 1.0, foam * 0.88); ALBEDO *= mix(cover, 1.0, foam);
	PREMUL_ALPHA_FACTOR = 1.0;
	ROUGHNESS = mix(mix(0.05, 0.10, open), 0.75, foam); SPECULAR = mix(1.0 * reflect_strength, 0.2, foam) * cover;
	vec3 N = normalize(vec3(wn.x, 1.0, wn.y)); NORMAL = normalize((VIEW_MATRIX * vec4(N, 0.0)).xyz);
}
