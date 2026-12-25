shader_type spatial;
render_mode diffuse_burley;
// 皮肤：顶点色 R 部位，B 五官分区；伤口、旧疤、灰土都在这里画
uniform vec3 tone = vec3(0.62, 0.42, 0.31); uniform vec3 hair = vec3(0.06, 0.05, 0.045); uniform float beard = 0.0; uniform float shaved = 0.0; uniform float age = 0.2; uniform float reef = 0.0; uniform float deep = 0.0;
uniform float wound[16]; uniform float lost[16]; uniform float scar[16]; uniform float shrink[16]; uniform float dirt = 0.35; uniform float pale = 0.0; uniform float seed = 0.0;
varying vec3 lp; varying flat int sec;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void vertex() { sec = int(COLOR.r * 16.0); VERTEX -= NORMAL * shrink[sec]; lp = vec3(UV * 14.0, seed); }
void fragment() {
	if (lost[sec] > 0.5) discard;
	float d = length(VERTEX); float near = smoothstep(14.0, 2.0, d); float f = COLOR.b; vec3 p = vec3(UV * 60.0, seed);
	float m = n3(p) * 0.5 + n3(p * 3.1) * 0.3 + n3(p * 9.0) * 0.2; vec3 c = tone * mix(vec3(0.92, 0.80, 0.76), vec3(1.10, 1.10, 1.08), m); c = mix(c, c * vec3(1.12, 0.86, 0.82), smoothstep(0.5, 0.8, n3(p * 0.4)) * 0.6);
	c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.05, 1.02, 0.98), pale * 0.6); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(0.80, 0.92, 1.02), deep * 0.75);
	float strand = 0.5 + 0.5 * n3(vec3(UV * vec2(900.0, 160.0), 2.0));
	float brow = smoothstep(0.08, 0.16, f) * smoothstep(0.30, 0.22, f), lip = smoothstep(0.32, 0.38, f) * smoothstep(0.50, 0.42, f), eye = smoothstep(0.52, 0.58, f) * smoothstep(0.70, 0.62, f), scalp = smoothstep(0.72, 0.79, f) * smoothstep(0.92, 0.84, f), stub = smoothstep(0.92, 0.99, f);
	c = mix(c, hair * 0.45, brow * 0.9); c = mix(c, c * vec3(0.92, 0.55, 0.50), lip * 0.8); c = mix(c, c * vec3(0.62, 0.52, 0.50), eye * (0.45 + 0.35 * age)); c = mix(c, hair * (0.7 + 0.6 * strand), scalp * (1.0 - shaved * 0.75)); c = mix(c, hair * 1.5, stub * beard * (0.35 + 0.4 * strand));
	float r = 0.56 + 0.12 * m; 
	if (reef > 0.0) { float cr = smoothstep(0.50, 0.66, n3(vec3(UV * 26.0, 3.0)) * 0.6 + n3(vec3(UV * 90.0, 1.0)) * 0.4); c = mix(c, vec3(0.62, 0.50, 0.43) * (0.6 + 0.6 * n3(vec3(UV * 200.0, 0.0))), cr * reef); r = mix(r, 0.9, cr * reef); }
	float sc = scar[sec]; if (sc > 0.0) { float ln = abs(fract(UV.x * 7.0 + UV.y * 4.0 + 0.6 * n3(vec3(UV * 20.0, 7.0)) + seed) - 0.5); c = mix(c, vec3(0.72, 0.50, 0.44), smoothstep(0.05, 0.015, ln) * sc * step(0.45, n3(vec3(UV * 9.0, 4.0)))); }
	float dt = smoothstep(0.45, 0.8, n3(vec3(UV * 11.0, 9.0)) * 0.6 + n3(vec3(UV * 45.0, 5.0)) * 0.4) * dirt; c = mix(c, vec3(0.44, 0.38, 0.30), dt * 0.7);
	float w = wound[sec]; if (w > 0.0) { float q = n3(vec3(UV * 13.0, 11.0 + seed)) * 0.65 + n3(vec3(UV * 50.0, 6.0)) * 0.35; float b = smoothstep(1.0 - w * 0.75, 1.0 - w * 0.75 + 0.08, q); c = mix(c, vec3(0.16, 0.012, 0.010), b * 0.93); r = mix(r, 0.28, b); float br = smoothstep(1.0 - w * 0.95, 1.0 - w * 0.75, q) * (1.0 - b); c = mix(c, c * vec3(0.62, 0.42, 0.52), br * 0.7); }
	ALBEDO = c; ROUGHNESS = r; SPECULAR = 0.38; SSS_STRENGTH = 0.0; RIM = 0.05 * near;
}
