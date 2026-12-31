shader_type spatial;
render_mode cull_disabled, diffuse_burley;
// 衣料、皮革、铁甲共用。uv 以米为单位，所以各件衣物的纹理密度一致
uniform sampler2DArray wa : filter_linear_mipmap_anisotropic; uniform sampler2DArray wn : filter_linear_mipmap_anisotropic, hint_normal;
uniform float layer = 0.0; uniform float scale = 5.0; uniform vec3 col = vec3(0.4); uniform vec3 trim = vec3(0.040, 0.075, 0.080); uniform float stripe = 0.0; uniform float metal = 0.0; uniform float rough = 0.0; uniform float salt = 0.6; uniform float fray = 0.0; uniform float patches = 0.0; uniform float seed = 0.0; uniform float lying = 0.0;
uniform float wound[16]; uniform float lost[16]; uniform float bump = 1.0; uniform float rust = 0.0; uniform float nk = 1.0; uniform float folds = 0.0;
varying flat int sec; varying vec3 lp;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float crease(vec2 u) { vec2 w = u + 0.05 * vec2(vn(u * 6.0 + seed), vn(u * 6.0 + 40.0)); float a = vn(w * vec2(17.0, 5.0) + seed); float b = vn(w * vec2(8.0, 24.0) + 9.0 + seed); float r = 1.0 - abs(vn(w * vec2(11.0, 7.0) + 21.0 + seed) * 2.0 - 1.0); return a * 0.5 + b * 0.28 + r * r * 0.22; }   // 衣褶：竖的长、横的碎
void vertex() { sec = int(COLOR.r * 16.0); lp = VERTEX; }
void fragment() {
	if (sec < 15 && lost[sec] > 0.5) discard;
	vec2 u = UV; if (fray > 0.0 && COLOR.b > 0.55 && vn(u * 95.0) * 0.7 + vn(u * 30.0) * 0.3 > 1.45 - COLOR.b * fray) discard;
	vec4 t = texture(wa, vec3(u * scale, layer)); vec4 n = texture(wn, vec3(u * scale, layer)); float big = vn(u * 5.0 + seed) * 0.6 + vn(u * 17.0 + seed * 3.0) * 0.4;
	vec3 k = col; if (stripe > 0.0 && abs(lp.x) < 0.045 && lp.z > 0.0) k = trim;
	if (patches > 0.0) { vec2 g = floor(u * vec2(5.0, 4.0) + 0.3); if (h(g + seed) > 1.0 - patches * 0.22) { vec2 q = fract(u * vec2(5.0, 4.0) + 0.3); float e = min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)); float st = step(0.45, fract((q.x + q.y) * 19.0)); if (e > 0.085) k = mix(k * 0.70, trim, 0.30) * mix(0.72, 1.0, smoothstep(0.085, 0.12, e)); if (e > 0.104 && e < 0.118 && st > 0.5) k = k * 1.35 + 0.012; } }
	vec3 c = t.rgb * 2.0 * k * (0.72 + 0.5 * big) * mix(0.45, 1.0, COLOR.g); float ed = COLOR.b;
	float r = mix(n.b, 0.9, 0.3) + rough; float me = metal;
	if (metal > 0.0) { float ru = smoothstep(0.62 - rust * 0.5, 0.80 - rust * 0.4, big * 0.7 + ed * 0.38 + (0.5 - t.a) * 0.3); vec3 rc = mix(vec3(0.20, 0.09, 0.045), vec3(0.34, 0.17, 0.08), t.a); c = mix(c, rc, ru); me = mix(metal, 0.0, ru); r = mix(0.42 + 0.25 * big, 0.92, ru); c = mix(c, vec3(0.62, 0.60, 0.56), ed * (1.0 - ru) * 0.5); }
	else c = mix(c, c * 1.5 + 0.03, ed * 0.45);
	float low = smoothstep(0.65, 0.05, lp.y) * (1.0 - lying * 0.8); float gr = vn(u * 23.0 + 5.0) * 0.40 + vn(u * 61.0) * 0.35 + vn(u * 160.0) * 0.25; float s = smoothstep(0.46, 0.74, gr * 0.75 + (t.a - 0.5) * 0.5 + low * 0.26 + vn(u * 4.0 + seed) * 0.16) * salt * (0.12 + 0.75 * low); c = mix(c, vec3(0.50, 0.47, 0.41), s * 0.7); me *= 1.0 - s; r = mix(r, 0.95, s);
	float w = sec < 15 ? wound[sec] : 0.0; if (w > 0.0) { float q = vn(u * 6.0 + seed) * 0.7 + vn(u * 26.0) * 0.3; float b = smoothstep(0.95 - w * 0.7, 1.02 - w * 0.7, q); c = mix(c, vec3(0.105, 0.012, 0.010), b * 0.92); r = mix(r, 0.55, b * 0.6); me *= 1.0 - b; }
	float fd = length(VERTEX); if (folds > 0.0 && fd < 28.0) {
		float h0 = crease(u); vec2 gr2 = vec2(crease(u + vec2(0.004, 0.0)), crease(u + vec2(0.0, 0.004))) - h0; vec3 dx = dFdx(VERTEX), dy = dFdy(VERTEX); vec2 ux = dFdx(u), uy = dFdy(u);
		float hx = dot(gr2, ux) / 0.004, hy = dot(gr2, uy) / 0.004; vec3 r1 = cross(dy, NORMAL), r2 = cross(NORMAL, dx); float det = dot(dx, r1);
		vec3 g = sign(det) * (hx * r1 + hy * r2) * 0.034 * folds * smoothstep(28.0, 12.0, fd); g *= min(1.0, abs(det) * 0.9 / max(length(g), 1e-9)); NORMAL = normalize(abs(det) * NORMAL - g); c *= mix(1.0, 0.80 + 0.36 * h0, folds);
	}
	ALBEDO = c; ROUGHNESS = clamp(r, 0.2, 1.0); METALLIC = me; SPECULAR = metal > 0.0 ? 0.5 : 0.22; NORMAL_MAP = vec3(n.rg, 1.0); NORMAL_MAP_DEPTH = nk * smoothstep(25.0, 4.0, length(VERTEX)); AO = mix(0.6, 1.0, COLOR.g);
}
