shader_type spatial;
render_mode cull_disabled;
uniform sampler2DArray wa : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform int kind = 0;
void vertex() {
	float k = UV.x; float t = TIME * 2.6 + NODE_POSITION_WORLD.x;
	VERTEX.z += sin(k * 5.0 - t + UV.y * 1.5) * 0.16 * k + sin(k * 9.0 - t * 1.7) * 0.05 * k; VERTEX.y -= k * k * 0.12;
	NORMAL = normalize(vec3(-cos(k * 5.0 - t + UV.y * 1.5) * 0.45 * k, 0.0, 1.0));
}
void fragment() {
	vec2 u = UV; vec3 w = texture(wa, vec3(u * vec2(1.0, 1.7), 1.0)).rgb; float n = texture(wa, vec3(u * 0.7 + 0.3, 1.0)).g;
	float edge = max(abs(u.y - 0.5) * 2.0 - 0.86 + n * 0.20, u.x - 0.86 + n * 0.20 - sin(u.y * 37.0) * 0.02); if (edge > 0.16) discard;
	vec3 c = vec3(0.60, 0.56, 0.46); vec3 k = vec3(0.045, 0.16, 0.17); float m = 0.0; vec2 q = (u - vec2(0.48, 0.42)) * vec2(1.5, 2.6);
	if (kind == 0) { m = step(abs(u.y - 0.80), 0.035) + step(abs(u.y - 0.88), 0.012); float d = max(abs(q.x), abs(q.y)); m += step(d, 0.36) * step(0.27, d) + step(max(abs(q.x), abs(q.y - 0.02)), 0.13); }
	if (kind == 1) { c = vec3(0.36, 0.17, 0.05); k = vec3(0.045, 0.035, 0.03); vec2 r = mat2(vec2(0.707, -0.707), vec2(0.707, 0.707)) * q; m = step(abs(r.x), 0.055) * step(abs(r.y), 0.46) + step(abs(r.y), 0.055) * step(abs(r.x), 0.46) + step(abs(length(q) - 0.30), 0.035); }
	if (kind == 2) { c = vec3(0.22, 0.27, 0.20); k = vec3(0.62, 0.55, 0.40); m = step(abs(q.y + sin(q.x * 9.0) * 0.06), 0.045) + step(abs(q.y - 0.18 + sin(q.x * 9.0 + 1.0) * 0.06), 0.045) + step(length(q - vec2(0.0, -0.30)), 0.13); }
	c = mix(c, k, clamp(m, 0.0, 1.0) * smoothstep(0.1, 0.5, n + 0.25)); ALBEDO = c * (0.55 + w.g * 0.9) * mix(1.0, 0.7, smoothstep(0.6, 1.0, u.y)); ROUGHNESS = 0.95; BACKLIGHT = c * 0.25; SPECULAR = 0.1;
}
