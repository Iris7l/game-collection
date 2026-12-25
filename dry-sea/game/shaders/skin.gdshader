shader_type spatial;
render_mode diffuse_burley;
// 皮肤：顶点色 R 部位，B 五官分区；伤口、旧疤、灰土都在这里画
uniform vec3 tone = vec3(0.62, 0.42, 0.31); uniform vec3 hair = vec3(0.06, 0.05, 0.045); uniform float beard = 0.0; uniform float shaved = 0.0; uniform float age = 0.2; uniform float reef = 0.0; uniform float deep = 0.0;
uniform float wound[16]; uniform float lost[16]; uniform float scar[16]; uniform float shrink[16]; uniform float dirt = 0.35; uniform float pale = 0.0; uniform float seed = 0.0; uniform float shod = 0.0; uniform float brows = 0.8; uniform float freck = 0.0; uniform float ruddy = 0.4;
uniform sampler2D fa : filter_linear_mipmap_anisotropic, repeat_disable; uniform sampler2D fb : filter_linear_mipmap_anisotropic, repeat_disable;   // 五官贴图：眉唇发茬 / 眼线眼窝皱纹血色
varying vec3 lp; varying flat int sec; varying float foot;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void vertex() { sec = int(COLOR.r * 16.0); foot = COLOR.g; VERTEX -= NORMAL * shrink[sec]; lp = vec3(UV * 14.0, seed); }
void fragment() {
	if (lost[sec] > 0.5 || foot * shod > 0.5) discard;
	float d = length(VERTEX); float near = smoothstep(14.0, 2.0, d); vec3 p = vec3(UV * 60.0, seed);
	float m = n3(p) * 0.5 + n3(p * 3.1) * 0.3 + n3(p * 9.0) * 0.2; vec3 c = tone * mix(vec3(0.92, 0.80, 0.76), vec3(1.10, 1.10, 1.08), m); c = mix(c, c * vec3(1.12, 0.86, 0.82), smoothstep(0.4, 0.9, n3(p * 0.4)) * 0.22);
	c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.05, 1.02, 0.98), pale * 0.6); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(0.80, 0.92, 1.02), deep * 0.75);
	float strand = 0.5 + 0.5 * n3(vec3(UV * vec2(900.0, 160.0), 2.0));
	vec2 fu = (UV - vec2(0.62, 0.17)) / vec2(0.32, 0.70); vec4 A = vec4(0.0), B = vec4(0.0);
	if (sec == 0 && fu.x > 0.0 && fu.x < 1.0 && fu.y > 0.0 && fu.y < 1.0) { A = texture(fa, fu); B = texture(fb, fu); }
	c = mix(c, c * vec3(1.16, 0.80, 0.74), B.a * ruddy * 0.55); c = mix(c, c * vec3(0.66, 0.50, 0.42), smoothstep(0.62, 0.74, n3(vec3(UV * 420.0, seed))) * freck * 0.6 * step(0.01, B.a + B.g));
	c = mix(c, c * vec3(0.70, 0.60, 0.58), B.g * (0.30 + 0.45 * age)); c *= 1.0 - 0.45 * B.b * smoothstep(0.30, 0.85, age);
	c = mix(c, c * vec3(0.93, 0.58, 0.54), A.g * 0.85); c = mix(c, hair * 0.38, A.r * brows); c = mix(c, vec3(0.03, 0.022, 0.02), B.r * 0.8);
	c = mix(c, hair * (0.32 + 0.35 * strand), A.b * mix(0.92, 0.22, shaved)); c = mix(c, hair * (0.55 + 0.4 * strand), A.a * beard * 0.8);
	float r = 0.56 + 0.12 * m; 
	if (reef > 0.0) { float cr = smoothstep(0.50, 0.66, n3(vec3(UV * 26.0, 3.0)) * 0.6 + n3(vec3(UV * 90.0, 1.0)) * 0.4); c = mix(c, vec3(0.62, 0.50, 0.43) * (0.6 + 0.6 * n3(vec3(UV * 200.0, 0.0))), cr * reef); r = mix(r, 0.9, cr * reef); }
	float sc = scar[sec]; if (sc > 0.0) { float ln = abs(fract(UV.x * 7.0 + UV.y * 4.0 + 0.6 * n3(vec3(UV * 20.0, 7.0)) + seed) - 0.5); c = mix(c, vec3(0.72, 0.50, 0.44), smoothstep(0.05, 0.015, ln) * sc * step(0.45, n3(vec3(UV * 9.0, 4.0)))); }
	float dt = smoothstep(0.45, 0.8, n3(vec3(UV * 11.0, 9.0)) * 0.6 + n3(vec3(UV * 45.0, 5.0)) * 0.4) * dirt; c = mix(c, vec3(0.44, 0.38, 0.30), dt * 0.7);
	float w = wound[sec]; if (w > 0.0) { float q = n3(vec3(UV * 13.0, 11.0 + seed)) * 0.65 + n3(vec3(UV * 50.0, 6.0)) * 0.35; float b = smoothstep(1.0 - w * 0.75, 1.0 - w * 0.75 + 0.08, q); c = mix(c, vec3(0.16, 0.012, 0.010), b * 0.93); r = mix(r, 0.28, b); float br = smoothstep(1.0 - w * 0.95, 1.0 - w * 0.75, q) * (1.0 - b); c = mix(c, c * vec3(0.62, 0.42, 0.52), br * 0.7); }
	ALBEDO = c; ROUGHNESS = r; SPECULAR = 0.38; SSS_STRENGTH = 0.0; RIM = 0.05 * near;
}
