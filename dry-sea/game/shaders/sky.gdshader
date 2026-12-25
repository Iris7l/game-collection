shader_type sky;
uniform vec3 zenith : source_color = vec3(0.42, 0.50, 0.56);
uniform vec3 horizon : source_color = vec3(0.78, 0.74, 0.66);
uniform float night = 0.0; uniform float storm = 0.0;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * mat2(vec2(1.6, 1.2), vec2(-1.2, 1.6)); a *= 0.5; } return s; }
void sky() {
	vec3 d = EYEDIR; float y = max(d.y, 0.0); vec3 c = mix(horizon, zenith, pow(smoothstep(0.0, 0.75, y), 0.55));
	float sd = max(dot(d, LIGHT0_DIRECTION), 0.0); vec3 sc = LIGHT0_COLOR * min(LIGHT0_ENERGY, 1.6);
	c += sc * (0.32 * pow(sd, 6.0) + 0.55 * pow(sd, 60.0)) * (1.0 - night);
	if (d.y > 0.01) {
		vec2 p = d.xz / (d.y + 0.12); float w = fbm(p * vec2(0.5, 1.5) + TIME * 0.002 + fbm(p * 0.7) * 1.3); float f = smoothstep(0.42 - storm * 0.25, 0.85, w) * smoothstep(0.01, 0.18, d.y);
		vec3 cl = mix(horizon * 1.12, vec3(0.93, 0.90, 0.84), 0.5) * (1.0 - night * 0.93) * (1.0 - storm * 0.45) + sc * 0.4 * pow(sd, 8.0); c = mix(c, cl, f * 0.75);
		if (night > 0.2) { vec2 g = floor(p * 90.0); float s = step(0.9965, h(g)); c += vec3(0.8, 0.85, 1.0) * s * night * (1.0 - f) * smoothstep(0.05, 0.4, d.y) * h(g + 3.0) * 0.7; }
	}
	if (!AT_CUBEMAP_PASS && sd > 0.99985) c += sc * 6.0 * (1.0 - night) * (1.0 - storm);
	COLOR = c;
}
