shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
// 所有船骸、房屋、器物共用：同一套锈蚀、积盐、褪色，外来与自制模型因此统一
uniform sampler2DArray ba : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray bn : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float layer = 1.0; uniform float layer2 = -1.0; uniform float scale = 0.4; uniform vec3 tint = vec3(1.0);
uniform float metal = 0.0; uniform float salt = 0.6; uniform float streak = 0.0; uniform float rough_add = 0.0;
global uniform vec4 cut_box; global uniform vec4 cut_at;   // 进屋时削去朝镜头一侧的墙
varying vec3 wp; varying vec3 wn; varying vec3 op;
void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; op = VERTEX;
	if (cut_at.w > 0.5) {   // 朝镜头那侧的墙压到腰高
		vec2 q = wp.xz - cut_box.xy; vec2 e = vec2(sin(cut_box.z), cos(cut_box.z));
		if (length(q) < cut_box.w && dot(q, e) > 0.9) { wp.y = min(wp.y, cut_at.y + 0.85); VERTEX = (inverse(MODEL_MATRIX) * vec4(wp, 1.0)).xyz; }
	}
	 wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); }
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 uv = UV * scale; vec4 a = texture(ba, vec3(uv, layer)), n = texture(bn, vec3(uv, layer));
	vec3 c = a.rgb * tint; float rust = 0.0; float dist = length(VERTEX);
	if (layer2 >= 0.0) {
		vec4 a2 = texture(ba, vec3(uv * 0.83 + 0.3, layer2)), n2 = texture(bn, vec3(uv * 0.83 + 0.3, layer2));
		float big = vn(UV * vec2(0.09, 0.06)) * 0.5 + vn(UV * vec2(0.33, 0.12) + 5.0) * 0.3 + vn(UV * vec2(1.6, 0.16) + 11.0) * 0.32 * streak;
		rust = smoothstep(0.42, 0.62, big * 0.75 + COLOR.r * 0.62 + (a2.a - 0.5) * 0.22 - 0.12); c = mix(c, a2.rgb, rust); n = mix(n, n2, rust);
		c *= 0.86 + 0.28 * vn(vec2(UV.x * 2.3, UV.y * 0.11)) * streak + (1.0 - streak) * 0.14;
	}
	c *= 0.78 + 0.42 * COLOR.b; c = mix(c, vec3(dot(c, vec3(0.33))), 0.12);
	vec3 gn = normalize(FRONT_FACING ? wn : -wn);
	float dust = smoothstep(0.45, 0.95, gn.y) * 0.55 + smoothstep(7.0, 0.5, wp.y - 3.0 + vn(wp.xz * 0.4) * 4.0) * 0.45; dust *= salt * (0.35 + 0.9 * vn(wp.xz * 1.3 + wp.y) );
	dust = clamp(dust * 1.7 * smoothstep(0.95, 0.15, a.a + (vn(wp.xz * 9.0 + wp.y * 7.0) - 0.5) * 0.35 - dust * 0.35), 0.0, 1.0);   // 盐只积在纹理的凹处，边缘有颗粒
	c = mix(c, vec3(0.63, 0.60, 0.54), clamp(dust * 0.8, 0.0, 0.62));
	ALBEDO = c; ROUGHNESS = clamp(n.b + rough_add + dust * 0.3, 0.25, 1.0); METALLIC = metal * (1.0 - rust) * (1.0 - dust); AO = n.a * mix(0.35, 1.0, COLOR.g); AO_LIGHT_AFFECT = 0.55; SPECULAR = 0.4;
	NORMAL_MAP = vec3(n.xy, 1.0); NORMAL_MAP_DEPTH = smoothstep(120.0, 15.0, dist) * 1.1;
}
