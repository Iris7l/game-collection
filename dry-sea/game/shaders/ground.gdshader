shader_type spatial;
render_mode cull_back, diffuse_burley, specular_schlick_ggx;
uniform sampler2D height_near : filter_linear, repeat_disable;
uniform sampler2D height_far : filter_linear, repeat_disable;
uniform sampler2D wa : filter_linear_mipmap, repeat_disable; uniform sampler2D wb : filter_linear_mipmap, repeat_disable; uniform sampler2D wt : filter_linear_mipmap, repeat_disable;
uniform sampler2D splat : filter_linear_mipmap, repeat_disable;
uniform sampler2D road : filter_linear_mipmap, repeat_disable;
uniform sampler2DArray ga : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray gn : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec2 snap; uniform float cell; uniform float inner;
global uniform float water_y; global uniform float wetness;
varying vec3 wp;
float H(vec2 p) {
	float e = max(abs(p.x), abs(p.y));
	if (e > 639.0) return textureLod(height_far, (p + 4096.0) / 8192.0 * (4096.0 / 4097.0) + 0.5 / 4097.0, 0.0).r * 1023.984375 - 100.0;
	return textureLod(height_near, (p + 640.0) / 1280.0 * (1280.0 / 1281.0) + 0.5 / 1281.0, 0.0).r;
}
void vertex() {
	vec2 p = VERTEX.xz * cell + snap;
	float y = H(p);
	if (VERTEX.y < -0.5) y -= cell * 1.5 + 0.2;
	VERTEX = vec3(p.x, y, p.y); wp = VERTEX;
	NORMAL = vec3(0.0, 1.0, 0.0);
}
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h2(i).x, h2(i + vec2(1, 0)).x, f.x), mix(h2(i + vec2(0, 1)).x, h2(i + vec2(1, 1)).x, f.x), f.y); }
// 盐壳多边形：返回到最近边界的距离，zw 为指向边界的方向，y 为每块的随机数
vec4 cells(vec2 p) {
	vec2 n = floor(p), f = fract(p), mg, mr; float md = 8.0;
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 r = g + h2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
	float id = h2(n + mg + 7.0).x; md = 8.0; vec2 dir = vec2(0.0);
	for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(float(i), float(j)); vec2 r = g + h2(n + g) - f; if (dot(mr - r, mr - r) > 1e-5) { vec2 q = normalize(r - mr); float d = dot(0.5 * (mr + r), q); if (d < md) { md = d; dir = q; } } }
	return vec4(md, id, dir);
}
void lay(float l, vec2 uv, float w, inout vec4 a, inout vec4 n, inout float tw) {
	if (w < 0.01) return;
	vec4 t = texture(ga, vec3(uv, l)); float k = w * (0.25 + t.a) * w; a += t * k; n += texture(gn, vec3(uv, l)) * k; tw += k;
}
void fragment() {
	vec2 p = wp.xz; float dist = length(VERTEX); float e = max(abs(p.x), abs(p.y));
	float d = e > 638.0 ? 2.0 : 1.0; d = max(d, dist * 0.004);
	vec3 N = normalize(vec3(H(p - vec2(d, 0)) - H(p + vec2(d, 0)), 2.0 * d, H(p - vec2(0, d)) - H(p + vec2(0, d))));
	vec4 s = texture(splat, (p + 640.0) / 1280.0); float rd = texture(road, (p + 640.0) / 1280.0).r;
	float far = smoothstep(560.0, 639.0, e); vec2 wu = (p + 4096.0) / 8192.0; vec3 A = texture(wa, wu).rgb, B = texture(wb, wu).rgb, T = texture(wt, wu).rgb * 2.0; T = mix(vec3(1.0), T, far); B *= far; float mac = vn(p * 0.021) * 0.6 + vn(p * 0.0063 + 9.0) * 0.4; float m2 = vn(p * 0.23) * 0.5 + vn(p * 0.071) * 0.5;
	s = mix(s, vec4(A.r, A.g * (1.0 - A.r * 0.5), smoothstep(0.3, 0.6, 1.0 - N.y), A.b), far); rd = max(rd * (1.0 - far), B.r);
	float mir = B.g; float dune = B.b * (1.0 - rd); s.rga *= 1.0 - mir * 0.8;
	float steep = smoothstep(0.80, 0.62, N.y); s.b = max(s.b, steep);
	float ws = max(0.0, 1.0 - s.r - s.g - s.b - s.a);
	vec4 a = vec4(0.0), n = vec4(0.0); float tw = 1e-4;
	vec2 wob = vec2(vn(p * 0.5), vn(p * 0.5 + 31.0)) - 0.5;
	lay(0.0, p * 0.22, ws * (1.0 - s.b), a, n, tw); lay(1.0, p * 0.17, s.r * (1.0 - s.b), a, n, tw); lay(2.0, p * 0.24, s.g * (1.0 - s.b), a, n, tw); lay(4.0, p * 0.2, s.a * (1.0 - s.b), a, n, tw); lay(5.0, p * 0.23, rd * 0.75, a, n, tw);
	if (s.b > 0.01) { vec2 uv = abs(N.x) > abs(N.z) ? wp.zy : wp.xy; lay(3.0, uv * 0.13, s.b, a, n, tw); }
	a /= tw; n /= tw;
	vec3 c = a.rgb; float rough = n.b; vec2 bn = (n.xy * 2.0 - 1.0);
	// 远处用大尺度细节抹掉重复感
	c = mix(c, texture(ga, vec3(p * 0.021, ws > 0.4 ? 0.0 : 2.0)).rgb, 0.35 * smoothstep(20.0, 120.0, dist));
	float saltmask = clamp(ws + s.r * 0.35 * (1.0 - dune), 0.0, 1.0) * (1.0 - rd * 0.85) * (1.0 - steep);
	vec4 v = cells(p * 0.19 + wob * 0.55); vec4 v2 = cells(p * 0.62 + wob * 0.8);
	float brk = smoothstep(0.30, 0.62, vn(p * 0.55 + 17.0) * 0.6 + m2 * 0.5); float ridge = smoothstep(0.055, 0.008, v.x + (a.a - 0.5) * 0.03) * brk * 0.42 * smoothstep(120.0, 25.0, dist); float ridge2 = smoothstep(0.05, 0.005, v2.x + (a.a - 0.5) * 0.03) * 0.35 * brk * smoothstep(45.0, 12.0, dist);
	c *= mix(1.0, 0.86 + 0.2 * v.y, saltmask * smoothstep(260.0, 60.0, dist));
	c = mix(c, vec3(0.74, 0.725, 0.685) * (0.80 + 0.3 * a.a), clamp(max(ridge, ridge2) * saltmask, 0.0, 0.92));
	float rs = saltmask * smoothstep(90.0, 20.0, dist);
	bn -= v.zw * smoothstep(0.09, 0.03, v.x) * smoothstep(0.0, 0.03, v.x) * 1.5 * rs * (0.35 + 0.65 * brk);
	c *= (0.62 + 0.46 * mac) * (0.90 + 0.2 * vn(p * 0.9)); c = mix(c, c * vec3(1.06, 0.97, 0.84), vn(p * 0.013 + 4.0) * 0.8);
	c *= T;
	// 沙纹：顺着风向的细棱，远处淡掉
	if (dune > 0.02) { float rp = p.x * 0.9 + p.y * 0.38 + (vn(p * 0.35) + vn(p * 0.09) * 3.0) * 0.55; float wv = sin(rp * 9.0); float k = dune * smoothstep(75.0, 8.0, dist) * (1.0 - s.b); bn += vec2(0.9, -0.38) * cos(rp * 9.0) * 0.55 * k; c *= 1.0 + wv * 0.07 * k; }
	// 岩层横纹
	c *= mix(1.0, 0.82 + 0.3 * vn(vec2(wp.y * 1.6 + vn(p * 0.1) * 2.0, 3.0)), s.b);
	// 潮痕：水位附近变暗发亮，回潮前后的地面留着湿印
	float wet = clamp(smoothstep(water_y + 0.9, water_y + 0.05, wp.y) + wetness * smoothstep(3.2, 1.2, wp.y) * (0.4 + 0.6 * m2) + s.a * 0.25, 0.0, 1.0);
	float crust = smoothstep(0.25, 0.0, abs(wp.y - water_y - 0.55 - m2 * 0.3)) * step(wp.y, 1.0); c = mix(c, vec3(0.76, 0.75, 0.71), crust * 0.7);
	c *= mix(1.0, 0.52, wet); rough = mix(rough, 0.28, wet * 0.8);
	// 白镜：薄薄一层水盖着盐壳，天光整片映在里面
	if (mir > 0.01) { float film = mir * smoothstep(1.55, 0.95, wp.y + (vn(p * 0.05) - 0.5) * 0.5); c = mix(c, vec3(0.60, 0.61, 0.60) * (0.8 + 0.3 * a.a), mir * 0.6); c *= 1.0 - film * 0.45; rough = mix(rough, 0.035, film); bn *= 1.0 - film * 0.96; N = normalize(mix(N, vec3(0.0, 1.0, 0.0), film * 0.9)); n.a = mix(n.a, 1.0, film); }
	ALBEDO = c; ROUGHNESS = clamp(rough + 0.08 * (1.0 - mir), mix(0.2, 0.03, mir), 1.0); AO = mix(1.0, n.a, 0.8); AO_LIGHT_AFFECT = 0.25; SPECULAR = 0.35;
	vec3 wn = normalize(N + vec3(bn.x, 0.0, -bn.y) * 0.75 * smoothstep(160.0, 10.0, dist));
	NORMAL = normalize((VIEW_MATRIX * vec4(wn, 0.0)).xyz);
}
