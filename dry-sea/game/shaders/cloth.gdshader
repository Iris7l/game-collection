shader_type spatial;
render_mode cull_disabled, diffuse_burley;
uniform vec3 col = vec3(0.6, 0.53, 0.42); uniform float wind = 1.0;
varying vec3 wp;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float k = sin(TIME * 1.7 + wp.x * 0.8 + wp.z * 0.6) * 0.5 + sin(TIME * 3.1 + wp.x * 1.9) * 0.25; VERTEX += NORMAL * k * 0.06 * wind; }
void fragment() {
	float st = vn(wp.xz * 0.7 + wp.y) * 0.6 + vn(UV * 2.3) * 0.4; float weave = 0.5 + 0.25 * (sin(UV.x * 420.0) + sin(UV.y * 420.0)) * smoothstep(12.0, 2.0, length(VERTEX));
	vec3 c = col * (0.62 + 0.5 * st) * (0.88 + 0.24 * weave) * (0.8 + 0.4 * COLOR.b); c = mix(c, mix(col * 1.25, vec3(0.62, 0.57, 0.48), 0.45), smoothstep(0.42, 0.90, vn(wp.xz * 0.8 + 4.0) * 0.72 + vn(wp.xz * 9.0 + wp.y * 7.0) * 0.20 + vn(wp.xz * 41.0 + wp.y * 31.0) * 0.16) * 0.34);
	float seam = smoothstep(0.03, 0.0, abs(fract(UV.x * 0.8) - 0.5)); c *= 1.0 - seam * 0.3;
	ALBEDO = c; ROUGHNESS = 0.95; SPECULAR = 0.15; BACKLIGHT = c * 0.55;
}
