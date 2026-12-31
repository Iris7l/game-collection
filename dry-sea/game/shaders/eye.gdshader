shader_type spatial;
// 眼球：虹膜取自真人照片，眼白带血丝和上眼睑的影子
uniform sampler2DArray tex : source_color, filter_linear_mipmap_anisotropic, repeat_disable; uniform float layer = 0.0; uniform float deep = 0.0; uniform float red = 0.3;
void fragment() {
	vec2 q = UV - 0.5; float r = length(q) * 2.0;   // 1 = 12.5 毫米
	vec3 w = mix(vec3(0.50, 0.455, 0.42), vec3(0.42, 0.24, 0.20), red * smoothstep(0.55, 1.0, r)); w = mix(w, vec3(0.12, 0.13, 0.13), deep);
	vec3 e = texture(tex, vec3(0.5 + q / 0.50 * 0.455, layer)).rgb; e = mix(vec3(dot(e, vec3(0.33))), e, 0.55) * vec3(1.05, 0.92, 0.80);
	vec3 c = mix(e, w, smoothstep(0.455, 0.52, r)); c *= mix(0.30, 1.0, smoothstep(0.30, -0.06, q.y));   // 图上 y 向下，上眼睑在小的一侧，见 look
	ALBEDO = c; ROUGHNESS = 0.10; SPECULAR = 0.5;
}
