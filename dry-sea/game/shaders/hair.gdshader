shader_type spatial;
render_mode cull_disabled, diffuse_burley, alpha_to_coverage;
// 发片：真实发丝贴图只取明暗，颜色按人给。COLOR.g 是离颈根的高度，戴帽子时收掉头顶
uniform sampler2DArray tex : filter_linear_mipmap_anisotropic, repeat_disable;
uniform float layer = 0.0; uniform vec3 hair = vec3(0.06, 0.05, 0.045); uniform float grey = 0.0; uniform float cap = 9.0; uniform float soft = 0.0; uniform float seed = 0.0; uniform float dust = 0.0;
varying float up;
void vertex() { up = COLOR.g; }
void fragment() {
	if (up > cap) discard;
	vec4 t = texture(tex, vec3(UV, layer)); float s = t.r;
	vec2 q = UV * vec2(420.0, 24.0) + seed; vec2 i = floor(q); float n = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5);
	vec3 k = mix(mix(hair, vec3(dot(hair, vec3(0.33))), grey * 0.85), vec3(0.30, 0.29, 0.27), clamp(grey * (0.55 + 0.9 * n), 0.0, 1.0) * grey);
	vec3 c = k * (0.30 + 1.45 * s); c = mix(c, vec3(0.42, 0.36, 0.27), dust * 0.22 * smoothstep(0.35, 0.8, s));
	float rim = pow(1.0 - abs(dot(NORMAL, VIEW)), 3.0);
	ALBEDO = c * mix(0.62, 1.0, smoothstep(0.0, 0.5, up)); ROUGHNESS = 0.52 + 0.2 * (1.0 - s); SPECULAR = 0.34; RIM = 0.15 * rim; BACKLIGHT = k * 0.25;
	ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = mix(0.42, 0.25, soft); ALPHA_ANTIALIASING_EDGE = 0.3; ALPHA_TEXTURE_COORDINATE = UV * 1024.0;
}
