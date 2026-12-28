shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "terrain_lib.gdshaderinc"
uniform sampler2DArray ground_ah : source_color, repeat_enable, filter_linear_mipmap_anisotropic;  // rgb 反照率 a 高度
uniform sampler2DArray ground_nr : repeat_enable, filter_linear_mipmap_anisotropic;                // rg 法线 b 粗糙 a 遮蔽
uniform sampler2D splat_a : repeat_disable, filter_linear;   // 波纹湿沙 干沙 泥滩 碎贝砾石
uniform sampler2D splat_b : repeat_disable, filter_linear;   // 台地草 台地土 岩 深海床
uniform sampler2D water_tex : repeat_enable, filter_linear_mipmap;
uniform sampler2D marks_tex : repeat_disable, filter_linear; // r 足迹车辙 g 弹坑 b 焦痕
uniform sampler2D cells_tex : repeat_disable, filter_nearest; // 建造状态 0 无 1 可 2 不可 3 将被淹
const float layer_scale[8] = { 0.21, 0.19, 0.17, 0.27, 0.20, 0.20, 0.17, 0.13 };
uniform vec2 marks_texel = vec2(0.0003);
uniform vec4 forecast = vec4(-99.0, 30.0, 0.0, 30.0);  // x 将到达的水位 y 剩余秒 z 强度 w 预警窗口秒
uniform vec3 forecast_color : source_color = vec3(0.95, 0.90, 0.74);
uniform vec3 forecast_hot : source_color = vec3(0.93, 0.36, 0.20);
uniform vec4 build = vec4(0.0);                         // xy 中心 z 半径 w 强度
uniform vec3 build_ok : source_color = vec3(0.80, 0.90, 0.82);
uniform vec3 build_bad : source_color = vec3(0.80, 0.22, 0.14);
uniform vec3 build_wet : source_color = vec3(0.93, 0.72, 0.30);
uniform float wet_reflect = 1.0;
uniform float quality = 1.0;                            // 0 低：不做二次取样与焦散
varying vec3 wp;
varying vec3 wn;

void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = NORMAL; }

const mat2 R1 = mat2(vec2(0.829, 0.559), vec2(-0.559, 0.829));
// 单层取样：两组旋转偏移的取样按低频噪声交替，消去平铺感
void layer(int i, vec2 p, float k, out vec4 ah, out vec4 nr) {
	vec2 uv = p * layer_scale[i]; vec2 dx = dFdx(uv), dy = dFdy(uv); float l = float(i);
	ah = textureGrad(ground_ah, vec3(uv, l), dx, dy); nr = textureGrad(ground_nr, vec3(uv, l), dx, dy); nr.xy = nr.xy * 2.0 - 1.0; nr.y = -nr.y;
	if (k > 0.02 && i != 0) {
		vec2 u2 = R1 * uv * 0.83 + vec2(0.37, 0.61);
		vec4 a2 = textureGrad(ground_ah, vec3(u2, l), R1 * dx * 0.83, R1 * dy * 0.83), n2 = textureGrad(ground_nr, vec3(u2, l), R1 * dx * 0.83, R1 * dy * 0.83);
		n2.xy = n2.xy * 2.0 - 1.0; n2.y = -n2.y; n2.xy = n2.xy * R1;
		float t = smoothstep(0.25, 0.75, k + (a2.a - ah.a) * 0.6); ah = mix(ah, a2, t); nr = mix(nr, n2, t);
	}
}
float dent(float v) { return smoothstep(0.02, 0.22, v) * 0.35 - smoothstep(0.18, 0.95, v) * 1.35; }  // 先隆起的边，再下陷

void fragment() {
	vec2 p = wp.xz;
	vec4 H = t_height(p); vec4 bas = t_basin(p);
	float dist = t_shore(p);
	float lev = t_local_level(p, dist);
	float depth = lev - wp.y;
	// 水下折射：随水深把取样点轻轻推开
	if (depth > 0.0) { vec2 w = textureLod(noise_tex, p * 0.09 + vec2(tide_time * 0.021, -tide_time * 0.016), 0.0).rg - 0.5; p += w * min(depth, 1.2) * 0.55; }
	vec3 n1 = texture(noise_tex, p * 0.0137).rgb, n2 = texture(noise_tex, p * 0.071).rgb, n3 = texture(noise_tex, p * 0.31).rgb;
	vec3 N = normalize(wn);

	// ---- 权重 ----
	vec2 suv = (p - field_rect.xy + (n2.rg - 0.5) * 1.3 + (n3.rg - 0.5) * 0.35 - 0.0) * field_uv.xy + field_uv.zw;
	vec4 A = textureLod(splat_a, suv, 0.0), B = textureLod(splat_b, suv, 0.0);
	float rock = max(smoothstep(0.80, 0.64, N.y + (n3.g - 0.5) * 0.16), B.b);
	float W[8] = { A.r, A.g, A.b, A.a, B.r, B.g, 0.0, B.a };
	int i0 = 0, i1 = 0, i2 = 0; float w0 = -1.0, w1 = -1.0, w2 = -1.0;
	for (int i = 0; i < 8; i++) { float w = W[i];
		if (w > w0) { w2 = w1; i2 = i1; w1 = w0; i1 = i0; w0 = w; i0 = i; } else if (w > w1) { w2 = w1; i2 = i1; w1 = w; i1 = i; } else if (w > w2) { w2 = w; i2 = i; } }
	float k = quality * smoothstep(0.38, 0.62, n1.g * 0.5 + n2.r * 0.5);
	vec4 ah = vec4(0.0), nr = vec4(0.0), a, n;
	if (rock < 0.98) {
		layer(i0, p, k, ah, nr); float b0 = w0 + ah.a * 0.55, b1 = -1.0, b2 = -1.0; vec4 a1 = ah, m1 = nr, a2 = ah, m2 = nr;
		if (w1 > 0.03) { layer(i1, p, k, a1, m1); b1 = w1 + a1.a * 0.55; }
		if (w2 > 0.06) { layer(i2, p, 0.0, a2, m2); b2 = w2 + a2.a * 0.55; }
		float mx = max(b0, max(b1, b2)) - 0.22; b0 = max(b0 - mx, 0.0); b1 = max(b1 - mx, 0.0); b2 = max(b2 - mx, 0.0); float s = b0 + b1 + b2;
		ah = (ah * b0 + a1 * b1 + a2 * b2) / s; nr = (nr * b0 + m1 * b1 + m2 * b2) / s;
	}
	vec3 G = normalize(vec3(N.x + nr.x * 1.1, N.y, N.z + nr.y * 1.1));
	float hmic = ah.a; float rippled = A.r;
	// ---- 岩壁：双平面投影，横向层理 ----
	if (rock > 0.02) {
		vec3 q = vec3(p.x, wp.y, p.y); vec2 bw = abs(N.xz) + 0.001; bw = pow(bw, vec2(4.0)); bw /= bw.x + bw.y;
		float sc = layer_scale[6]; float bend = (n2.g - 0.5) * 0.35; vec2 ux = vec2(q.z, -q.y * 1.25 + bend) * sc, uz = vec2(q.x, -q.y * 1.25 + bend) * sc;
		vec4 rx = texture(ground_ah, vec3(ux, 6.0)), rz = texture(ground_ah, vec3(uz + 0.43, 6.0)), mx = texture(ground_nr, vec3(ux, 6.0)), mz = texture(ground_nr, vec3(uz + 0.43, 6.0));
		vec4 ra = rx * bw.x + rz * bw.y; vec4 rn = mx * bw.x + mz * bw.y;
		vec2 tx = mx.xy * 2.0 - 1.0, tz = mz.xy * 2.0 - 1.0;
		vec3 rN = normalize(N + (vec3(0.0, tx.y, tx.x) * bw.x + vec3(tz.x, tz.y, 0.0) * bw.y) * 1.15);
		// 顶面的落土与草
		float strat = texture(noise_tex, vec2(p.x + p.y, wp.y * 7.0) * 0.035).g;
		ra.rgb *= mix(0.80, 1.18, strat); ra.rgb = mix(ra.rgb, ra.rgb * vec3(1.05, 0.98, 0.88), n1.b);
		float t = smoothstep(0.30, 0.70, rock + (ra.a - hmic) * 0.45);
		ah = mix(ah, ra, t); nr = mix(nr, rn, t); G = normalize(mix(G, rN, t)); rock = t; rippled *= 1.0 - t; 
	}
	vec3 col = ah.rgb; float rough = nr.b; float ao = nr.a;
	// ---- 大尺度变化 ----
	float mv = (n1.r - 0.5) * 0.9 + (n2.g - 0.5) * 0.45; col *= 1.0 + mv * 0.30;
	col = mix(col, col * vec3(1.07, 0.99, 0.88), clamp((n1.b - 0.45) * 2.2, 0.0, 1.0) * 0.6);
	float grass = B.r * (1.0 - rock);
	col = mix(col, col * vec3(1.22, 1.08, 0.78), grass * smoothstep(0.50, 0.75, n1.g * 0.6 + n2.r * 0.4) * 0.75);
	// ---- 坡道与古道：浅色磨损路面，砾石路缘 ----
	float path = bas.b * (1.0 - rock); float core = smoothstep(0.55, 0.85, path + (n3.r - 0.5) * 0.25);
	float lum = dot(col, vec3(0.3, 0.6, 0.1)); col = mix(col, vec3(0.50, 0.415, 0.30) * (0.45 + lum * 2.6), core * 0.72); 
	col *= 1.0 - 0.30 * smoothstep(0.12, 0.40, path) * (1.0 - smoothstep(0.45, 0.68, path));
	// ---- 悬崖：崖顶亮边、崖脚暗线 ----
	float lip = smoothstep(0.10, 0.45, bas.g) * smoothstep(0.55, 0.9, N.y); col = mix(col, col * vec3(1.35, 1.28, 1.12) + 0.012, lip * 0.75);
	float foot = smoothstep(0.08, 0.75, -bas.g); ao *= 1.0 - 0.72 * foot; col *= 1.0 - 0.38 * foot;

	// ---- 印记 ----
	vec2 muv = (wp.xz - map_rect.xy) / map_rect.zw; vec3 mk = vec3(0.0);
	if (all(greaterThan(muv, vec2(0.0))) && all(lessThan(muv, vec2(1.0)))) {
		mk = textureLod(marks_tex, muv, 0.0).rgb; vec3 mx = textureLod(marks_tex, muv + vec2(marks_texel.x, 0.0), 0.0).rgb, mz = textureLod(marks_tex, muv + vec2(0.0, marks_texel.y), 0.0).rgb;
		float soft = clamp(A.r + A.g + A.b * 1.2 + A.a * 0.5 + B.g * 0.75 + B.r * 0.45 + B.a, 0.0, 1.0) * (1.0 - rock); soft *= depth > 0.0 ? exp(-depth * 4.0) : 1.0;
		float d0 = dent(mk.r), e0 = dent(mk.g);
		vec2 g = vec2(dent(mx.r) - d0, dent(mz.r) - d0) * 1.5 * soft + vec2(dent(mx.g) - e0, dent(mz.g) - e0) * 9.0 * (1.0 - rock * 0.7);
		G = normalize(G - vec3(g.x, 0.0, g.y));
		float dk = clamp(-d0, 0.0, 1.0) * soft; col *= 1.0 - 0.34 * dk; ao *= 1.0 - 0.35 * dk; hmic = mix(hmic, 0.1, dk * 0.8); rippled *= 1.0 - dk * 0.9;
		float dc = clamp(-e0, 0.0, 1.0); col = mix(col, col * vec3(0.62, 0.55, 0.48), dc * 0.8); col *= 1.0 + 0.35 * clamp(e0 * 2.5, 0.0, 1.0); ao *= 1.0 - 0.5 * dc; hmic = mix(hmic, 0.0, dc);
		float sc = clamp(mk.b * 1.15 - (1.0 - mk.b) * ah.a * 0.35, 0.0, 1.0); col = mix(col, vec3(0.026, 0.022, 0.019) + col * 0.10, sc * 0.90); rough = mix(rough, 0.97, sc);
	}

	// ---- 潮水留下的湿 ----
	vec4 hist = t_history(H.r + (n3.g - 0.5) * 0.05);
	float ever = step(hist.r, 590.0); float age = hist.r;
	float above = wp.y - lev;                                           // 高出水面多少
	float hold = 1.0 + A.b * 1.5 + A.r * 0.35 - B.r * 0.35 - rock * 0.45; // 泥最能存水，岩面最快干
	float patchy = exp((n2.r - 0.5) * 2.6 + (n1.g - 0.5) * 1.8 + clamp(-bas.g, -0.2, 0.3) * 2.0);
	float dry = age / (34.0 * hold * patchy);
	float wet = ever * exp(-dry * dry * 0.55 - dry * 0.25);
	float film = ever * exp(-age / (11.0 * hold * patchy)) * (1.0 - rock);  // 刚退出时整片水膜
	wet = max(wet, 1.0 - smoothstep(0.015, 0.17, above + (n3.r - 0.5) * 0.05 - hmic * 0.03));  // 毛细渗湿，先于潮水抵达
	film = max(film, 1.0 - smoothstep(0.0, 0.035, above));
	float under = smoothstep(-0.005, 0.012, depth);
	// 波纹沟里的存水，随时间从峰到谷退去
	float trough = rippled * ever * smoothstep(0.10, -0.06, hmic - mix(0.60, 0.16, clamp(age / (80.0 * patchy), 0.0, 1.0))) * smoothstep(0.93, 0.985, N.y);
	// 洼地水潭
	float pool = 0.0; float spill = bas.r - H.r;
	if (spill > 0.002) { float pl = spill - age * 0.00035 - 0.004; pool = ever * smoothstep(0.0, 0.016, pl - hmic * 0.028); }
	float mirror = clamp(max(max(pool, trough * 0.85), film * smoothstep(0.93, 0.985, N.y) * smoothstep(0.95, 0.35, hmic * (1.0 - film * 0.5))), 0.0, 1.0) * (1.0 - under);
	wet = max(wet, mirror);
	vec3 wc = col * mix(vec3(0.50, 0.49, 0.48), vec3(0.62), rock); wc = mix(vec3(dot(wc, vec3(0.333))), wc, 1.22); col = mix(col, wc, wet * 0.92);
	// 潮痕：退水时一道道停留的细线；漂积线：最高潮留下的碎藻与贝屑
	float tidal = hist.b * (1.0 - rock);
	float ln = H.g * 21.0 + (n2.r - 0.5) * 1.6 + (n1.g - 0.5) * 2.0; float lines = smoothstep(0.80, 0.98, sin(ln * 6.2832) * 0.5 + 0.5) * smoothstep(0.30, 0.65, n2.g);
	col *= 1.0 - 0.13 * lines * tidal * (1.0 - under) * (1.0 - grass);
	float wrack = hist.a * smoothstep(0.52, 0.66, n3.g * 0.6 + n2.b * 0.4) * (1.0 - rock * 0.6) * (1.0 - under);
	col = mix(col, mix(vec3(0.060, 0.052, 0.034), vec3(0.62, 0.57, 0.48), step(0.80, n3.b)), wrack * 0.72);
	// 岩面潮间带：下部附着深色藻，上沿一线浅色藤壶
	float zone = hist.b * rock; col = mix(col, col * vec3(0.46, 0.52, 0.42), zone * 0.85);
	float barn = rock * smoothstep(0.35, 0.5, hist.b) * (1.0 - smoothstep(0.55, 0.8, hist.b)); col = mix(col, vec3(0.52, 0.50, 0.44), barn * smoothstep(0.50, 0.62, n3.b) * 0.7);

	rough = mix(rough, 0.44, wet * 0.85); rough = mix(rough, 0.055, mirror);
	G = normalize(mix(G, N, mirror * 0.97)); G = normalize(mix(G, N, wet * 0.25));
	col *= 1.0 - 0.34 * mirror;
	float spec = mix(0.32, 0.55, wet); spec = mix(spec, 1.0 * wet_reflect, mirror);
	// ---- 水下：逐通道吸收与焦散 ----
	if (depth > 0.0) {
		float dd = max(depth, 0.0) * under; col *= exp(-dd * vec3(1.25, 0.52, 0.60) * 1.5);
		if (quality > 0.5) {
			float c1 = texture(water_tex, p * 0.115 + vec2(tide_time * 0.012, tide_time * 0.017)).g, c2 = texture(water_tex, p.yx * 0.093 - vec2(tide_time * 0.015, tide_time * 0.009)).g;
			float ca = min(c1, c2) * 2.6 + c1 * c2 * 1.6; col *= 1.0 + ca * smoothstep(0.03, 0.35, dd) * exp(-dd * 0.9) * 1.5;
		}
		spec = mix(spec, 0.0, under); rough = mix(rough, 0.95, under);
	}
	vec3 emi = vec3(0.0);
	// ---- 即将被淹 ----
	if (forecast.z > 0.001) {
		float hf = H.g; float fw = max(length(vec2(dFdx(hf), dFdy(hf))), 1e-5); vec2 pw = vec2(length(dFdx(wp.xz)), length(dFdy(wp.xz))); float mpp = max(pw.x, pw.y);
		float dl = (hf - forecast.x) / fw * mpp;                       // 到潮线的米数
		float lw = max(0.13, mpp * 1.6); float line = 1.0 - smoothstep(lw * 0.55, lw, abs(dl));
		float inside = (1.0 - smoothstep(-0.05, 0.05, dl)) * step(lev, wp.y);
		float urgent = 1.0 - clamp(forecast.y / forecast.w, 0.0, 1.0); vec3 fc = mix(forecast_color, forecast_hot, smoothstep(0.45, 1.0, urgent));
		float glow = inside * exp(dl * 0.55) * 0.30;                    // 向低处化开的一层
		float hat = inside * smoothstep(0.90, 0.97, sin((p.x + p.y) * 2.1 - tide_time * 1.2) * 0.5 + 0.5) * 0.18;
		float pulse = 0.78 + 0.22 * sin(tide_time * mix(2.0, 6.0, urgent));
		float o = clamp(line * 0.92 + glow + hat, 0.0, 1.0) * forecast.z * pulse * smoothstep(0.80, 0.95, N.y + line * 0.1);
		col = mix(col, fc * 0.75, o); emi += fc * o * 0.30; rough = mix(rough, 0.8, o); spec *= 1.0 - o; 
		float edge = (1.0 - smoothstep(lw, lw * 2.6, abs(dl))) * (1.0 - line); col *= 1.0 - 0.35 * edge * forecast.z;
	}
	// ---- 建造网格 ----
	if (build.w > 0.001) {
		vec2 c = wp.xz - map_rect.xy; float r = length(wp.xz - build.xy); float fade = (1.0 - smoothstep(build.z * 0.55, build.z, r)) * build.w;
		if (fade > 0.001 && all(greaterThan(muv, vec2(0.0))) && all(lessThan(muv, vec2(1.0)))) {
			float st = floor(texture(cells_tex, muv).r * 255.0 + 0.5); vec2 f = fract(c); vec2 fwc = fwidth(c); vec2 e = min(f, 1.0 - f);
			float g = 1.0 - smoothstep(0.0, 1.0, min(e.x / (fwc.x * 1.2), e.y / (fwc.y * 1.2)) - 0.35);
			vec2 bx = abs(f - 0.5) - 0.36; float sq = 1.0 - smoothstep(0.0, 0.05, length(max(bx, 0.0)) - 0.06);
			vec3 bc = build_ok; float al = sq * 0.20;
			if (st > 2.5) { bc = build_wet; al = sq * (0.20 + 0.25 * step(0.5, fract((c.y + sin(c.x * 6.2832) * 0.08) * 3.0))); }
			else if (st > 1.5) { bc = build_bad; al = sq * (0.34 + 0.34 * step(0.5, fract((c.x + c.y) * 3.0))); }
			else if (st < 0.5) { al = 0.0; }
			al = max(al, g * 0.30) * fade; col = mix(col, bc, al); emi += bc * al * 0.18; rough = mix(rough, 0.85, al); spec *= 1.0 - al;
		}
	}
	ALBEDO = col; ROUGHNESS = rough; SPECULAR = spec; AO = clamp(ao + mirror * 0.3, 0.0, 1.0); AO_LIGHT_AFFECT = 0.35; EMISSION = emi;
	NORMAL = normalize((VIEW_MATRIX * vec4(G, 0.0)).xyz);
}
