shader_type sky;
// 演示用黄昏天穹；正式版由 51 号的 Atmos 提供。
uniform sampler2D water_tex : repeat_enable, filter_linear_mipmap; uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap; uniform vec3 sun = vec3(0.0, 0.5, 0.0); uniform float energy = 1.0; uniform vec3 tint = vec3(1.0);
void sky() {
	vec3 d = EYEDIR; float h = max(d.y, 0.0); float mu = max(dot(d, sun), 0.0);
	vec3 c = mix(vec3(0.98, 0.66, 0.42), vec3(0.62, 0.66, 0.70), smoothstep(0.0, 0.42, h)); c = mix(c, vec3(0.27, 0.40, 0.56), smoothstep(0.35, 1.0, h));
	c += vec3(1.0, 0.62, 0.30) * (pow(mu, 6.0) * 0.45 + pow(mu, 60.0) * 1.2);
	if (d.y > 0.02) { vec2 uv = d.xz / (h + 0.18); float n = texture(noise_tex, uv * 0.16 + 0.13).r * 0.55 + texture(noise_tex, uv * 0.42).g * 0.30 + texture(noise_tex, uv * 1.1).b * 0.15; float m = smoothstep(0.44, 0.64, n); float th = smoothstep(0.52, 0.78, n);
		vec3 cc = mix(vec3(1.25, 0.98, 0.76), vec3(0.50, 0.46, 0.50), th * 0.9); cc += vec3(0.6, 0.3, 0.1) * pow(mu, 3.0); c = mix(c, cc, m * smoothstep(0.02, 0.22, h) * 0.88); }
	c = mix(c, vec3(0.16, 0.17, 0.16), smoothstep(0.0, -0.12, d.y)); float g = dot(c, vec3(0.3, 0.55, 0.15)); COLOR = mix(vec3(g), c, clamp(0.25 + 0.75 * min(tint.r, 1.0), 0.0, 1.0)) * tint * energy;
}
