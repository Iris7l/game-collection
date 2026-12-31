shader_type spatial;
render_mode diffuse_burley;
// 皮肤：顶点色 R 部位，B 五官分区；伤口、旧疤、灰土都在这里画
uniform vec3 tone = vec3(0.62, 0.42, 0.31); uniform vec3 hair = vec3(0.06, 0.05, 0.045); uniform float beard = 0.0; uniform float shaved = 0.0; uniform float age = 0.2; uniform float reef = 0.0; uniform float deep = 0.0;
uniform float wound[16]; uniform float lost[16]; uniform float scar[16]; uniform float shrink[16]; uniform float dirt = 0.35; uniform float pale = 0.0; uniform float seed = 0.0; uniform float shod = 0.0; uniform float brows = 0.8; uniform float freck = 0.0; uniform float ruddy = 0.4;
uniform sampler2D fa : filter_linear_mipmap_anisotropic, repeat_disable;   // 眉、唇、发际、胡茬的位置
uniform sampler2DArray head : source_color, filter_linear_mipmap_anisotropic, repeat_disable; uniform sampler2DArray body : source_color, filter_linear_mipmap_anisotropic, repeat_disable;   // 真人皮肤：脸部图集、身体图集
uniform sampler2DArray browt : filter_linear_mipmap_anisotropic, repeat_disable; uniform vec4 browb = vec4(0.7, 0.3, 0.1, 0.05); uniform float browl = 0.0; uniform vec3 lipc = vec3(1.0);   // 眉毛图集、它在展开图上的位置、第几种；唇色
uniform float hl = 0.0; uniform float bl = 0.0; uniform vec3 havg = vec3(0.65, 0.37, 0.23); uniform vec3 bavg = vec3(0.7, 0.4, 0.25); uniform float keep = 0.35;   // 第几层、那一层的平均肤色、保留原色多少
varying vec3 lp; varying flat int sec; varying float foot; varying float line; uniform float cards = 0.0;   // cards：头上有发片，画上去的头皮色往里退
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 over(vec3 c, vec3 k, float a) { return mix(c, min(c * (0.22 + 0.5 * k / (k + 0.08)), c * 0.35 + k * 0.45), a); }   // 毛发压在皮肤上：保住底下的暖色，不会发灰
void vertex() { sec = int(COLOR.r * 16.0); foot = COLOR.g; line = COLOR.b; VERTEX -= NORMAL * shrink[sec]; lp = vec3(UV * 14.0, seed); }
void fragment() {
	if (lost[sec] > 0.5 || foot * shod > 0.5) discard;
	float d = length(VERTEX); float near = smoothstep(14.0, 2.0, d); vec3 p = vec3(UV * 60.0, seed);
	float m = n3(p) * 0.5 + n3(p * 3.1) * 0.3 + n3(p * 9.0) * 0.2;
	vec2 fu = (UV - vec2(0.62, 0.17)) / vec2(0.32, 0.70); vec4 A = vec4(0.0); bool on = sec == 0 && fu.x > 0.0 && fu.x < 1.0 && fu.y > 0.0 && fu.y < 1.0;
	vec3 c = texture(body, vec3(UV, bl)).rgb * mix(tone / bavg, vec3(1.0), keep * 0.6);
	c = mix(c, tone * dot(c, vec3(0.33)) / max(dot(tone, vec3(0.33)), 0.01), 0.45);   // 膝肘的血色收一收
	if (on) { A = texture(fa, fu); vec3 q = texture(head, vec3(fu, hl)).rgb * mix(tone / havg, vec3(1.0), keep); c = mix(c, q, smoothstep(1.0, 0.93, fu.x) * smoothstep(0.0, 0.02, fu.y) * smoothstep(1.0, 0.98, fu.y)); }
	float hgt = dot(c, vec3(0.33)) / max(dot(tone, vec3(0.33)), 0.01); c *= 0.94 + 0.12 * m;
	c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.05, 1.02, 0.98), pale * 0.6); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(0.80, 0.92, 1.02), deep * 0.75);
	float strand = 0.5 + 0.5 * n3(vec3(UV * vec2(900.0, 160.0), 2.0));
	c = mix(c, c * vec3(1.10, 0.86, 0.80), ruddy * 0.25 * float(on)); c = mix(c, c * vec3(0.66, 0.50, 0.42), smoothstep(0.62, 0.74, n3(vec3(UV * 420.0, seed))) * freck * 0.6 * float(on));
	c = mix(c, mix(c, tone * vec3(0.86, 0.70, 0.70) * (dot(c, vec3(0.33)) / max(dot(tone, vec3(0.33)), 0.01)) * 1.15, 0.5) * lipc, A.g * 0.85);
	vec2 bu = (UV - browb.xy) / browb.zw; if (on && bu.x > 0.0 && bu.x < 1.0 && bu.y > 0.0 && bu.y < 1.0) c = mix(c, c * vec3(0.10, 0.08, 0.07) + hair * 0.45, clamp(texture(browt, vec3(bu, browl)).r * 1.5, 0.0, 1.0) * brows);
	float sb = A.b * mix(1.0, 0.30, shaved) * mix(1.0, smoothstep(0.56, 0.78, line), cards); c = mix(over(c, hair, sb), hair * (0.32 + 0.35 * strand), smoothstep(0.55, 1.0, sb)); c = over(c, hair * (0.55 + 0.4 * strand), A.a * beard * 0.75);
	float r = 0.60 - 0.14 * clamp(hgt - 0.7, 0.0, 0.6) + 0.10 * m;
	if (reef > 0.0) { float cr = smoothstep(0.50, 0.66, n3(vec3(UV * 26.0, 3.0)) * 0.6 + n3(vec3(UV * 90.0, 1.0)) * 0.4); c = mix(c, mix(tone * 1.5, vec3(0.40, 0.30, 0.24), 0.30) * (0.6 + 0.6 * n3(vec3(UV * 200.0, 0.0))), cr * reef); r = mix(r, 0.9, cr * reef); }
	float sc = scar[sec]; if (sc > 0.0) { float ln = abs(fract(UV.x * 7.0 + UV.y * 4.0 + 0.6 * n3(vec3(UV * 20.0, 7.0)) + seed) - 0.5); c = mix(c, vec3(0.72, 0.50, 0.44), smoothstep(0.05, 0.015, ln) * sc * step(0.45, n3(vec3(UV * 9.0, 4.0)))); }
	float dt = smoothstep(0.45, 0.8, n3(vec3(UV * 11.0, 9.0)) * 0.6 + n3(vec3(UV * 45.0, 5.0)) * 0.4) * dirt; c = mix(c, mix(c * vec3(0.80, 0.74, 0.66), vec3(0.40, 0.33, 0.25), 0.35 * smoothstep(0.02, 0.25, tone.g)), dt * 0.7);
	float w = wound[sec]; if (w > 0.0) { float q = n3(vec3(UV * 13.0, 11.0 + seed)) * 0.65 + n3(vec3(UV * 50.0, 6.0)) * 0.35; float b = smoothstep(1.0 - w * 0.75, 1.0 - w * 0.75 + 0.08, q); c = mix(c, vec3(0.16, 0.012, 0.010), b * 0.93); r = mix(r, 0.28, b); float br = smoothstep(1.0 - w * 0.95, 1.0 - w * 0.75, q) * (1.0 - b); c = mix(c, c * vec3(0.62, 0.42, 0.52), br * 0.7); }
	if (near > 0.0) {   // 毛孔与皱纹：拿贴图明暗当高低，近看才算
		vec3 dx = dFdx(VERTEX), dy = dFdy(VERTEX); float hx = dFdx(hgt), hy = dFdy(hgt); vec3 r1 = cross(dy, NORMAL), r2 = cross(NORMAL, dx); float det = dot(dx, r1);
		vec3 g = sign(det) * (hx * r1 + hy * r2) * mix(0.0005, 0.0012, smoothstep(0.05, 0.3, tone.g)) * near; NORMAL = normalize(abs(det) * NORMAL - g);
	}
	ALBEDO = c; ROUGHNESS = r; SPECULAR = 0.30; SSS_STRENGTH = 0.0; RIM = 0.05 * near;
}
