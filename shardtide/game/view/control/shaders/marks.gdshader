// 地面标记：选中圈、敌我菱形、命令标记、站位、占格，全部一次绘制。实例数据：x 样式，y 进度或血量，z 强度，w 备用。
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled, world_vertex_coords;
uniform sampler2D height_tex : filter_linear, repeat_disable, hint_default_black;
uniform vec2 map_size = vec2(128.0); uniform float water = -10.0; uniform float now = 0.0;
varying flat vec4 cd; varying flat vec2 hf; varying vec2 lp; varying flat vec2 up2;
const float PAD = 0.4;
void vertex() {
	cd = INSTANCE_CUSTOM; hf = vec2(length(MODEL_MATRIX[0].xyz), length(MODEL_MATRIX[2].xyz)) * 0.5; lp = (UV - 0.5) * 2.0 * hf;
	up2 = normalize(-INV_VIEW_MATRIX[2].xz);
	float h = max(textureLod(height_tex, VERTEX.xz / map_size, 0.0).r, water);
	VERTEX.y = h + (cd.x > 19.5 ? 0.04 : 0.06); VERTEX += normalize(CAMERA_POSITION_WORLD - VERTEX) * 0.14;
}
float ln(float d, float w, float fw) { return 1.0 - smoothstep(w * 0.5 - fw * 0.6, w * 0.5 + fw * 0.6, abs(d)); }
float fillA(float d, float fw) { return 1.0 - smoothstep(-fw * 0.6, fw * 0.6, d); }
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float chev(vec2 p, float s, float w, float fw) { p.y = abs(p.y); float d = abs(dot(p - vec2(s, 0.0), vec2(0.7071, 0.7071))); return (1.0 - smoothstep(w * 0.5 - fw * 0.6, w * 0.5 + fw * 0.6, d)) * step(p.y, s * 0.95) ; }
void fragment() {
	int st = int(cd.x + 0.5); vec2 p = lp; vec2 q = vec2(dot(p, vec2(-up2.y, up2.x)), dot(p, up2)); float r = length(p);
	float fw = max(1e-4, 0.5 * (length(dFdx(p)) + length(dFdy(p)))); float R = hf.x - PAD; float w = max(0.065, 1.9 * fw);
	float core = 0.0, halo = 0.0, glow = 0.0; vec3 col = COLOR.rgb; float a = COLOR.a, t = cd.y, k = 1.0 - t; float TAU2 = 6.2831853;
	if (st == 0 || st == 3) {                       // 圆环：亮的一段是剩余生命；四成以下，圈上出现裂口
		w *= 1.0 + 0.45 * cd.z; float d = r - R; core = ln(d, w, fw); halo = ln(d, w * 2.4, fw * 1.5);
		float an = atan(q.x, q.y) / TAU2; an += an < 0.0 ? 1.0 : 0.0; float lit = smoothstep(cd.y + 0.004, cd.y - 0.004, an); if (cd.y > 0.995) lit = 1.0; core *= mix(0.22, 1.0, lit);
		if (cd.y < 0.4) { float z = fract(an * 3.0 + 0.17 + 0.035 * sin(r * 70.0)); core *= smoothstep(0.018, 0.03, abs(z - 0.5)); }
		glow = exp(-abs(d) * 5.0) * 0.30 * cd.z + fillA(d, fw) * 0.10 * cd.z;
		if (st == 3) { float z = abs(fract(atan(q.x, q.y) / TAU2 * 12.0 + now * 0.4) - 0.5); core = ln(d, w, fw) * smoothstep(0.17, 0.2, z); glow = 0.0; halo *= 0.6; }
	} else if (st == 1) {                            // 菱形：敌方
		w *= 1.0 + 0.45 * cd.z; float d = (abs(q.x) + abs(q.y)) * 0.7071 - R * 0.86; core = ln(d, w, fw); halo = ln(d, w * 2.4, fw * 1.5);
		float an = atan(q.x, q.y) / TAU2; an += an < 0.0 ? 1.0 : 0.0; core *= mix(0.25, 1.0, cd.y > 0.995 ? 1.0 : smoothstep(cd.y + 0.004, cd.y - 0.004, an)); glow = exp(-abs(d) * 5.0) * 0.28 * cd.z;
	} else if (st == 2) {                            // 建筑：四角粗，中间细
		vec2 b = hf - PAD; float d = box(p, b, 0.35); vec2 c = abs(p) / b; float corner = smoothstep(0.60, 0.62, min(c.x, c.y) + 0.0) + smoothstep(0.0, 0.01, 0.0);
		w *= 1.5; corner = step(0.62, min(c.x, c.y)); core = max(ln(d, w * 1.25, fw) * corner, ln(d, w * 0.5, fw) * 0.6); halo = ln(d, w * 2.4, fw * 1.5) * max(corner, 0.45); glow = exp(-abs(d) * 4.0) * 0.22 * cd.z;
	} else if (st == 4) {                            // 站位：小圈加朝向
		float d = r - R; core = ln(d, w * 0.8, fw); halo = ln(d, w * 2.2, fw * 1.5) * 0.8; core = max(core, chev(p - vec2(R * 0.05, 0.0), R * 0.55, w * 1.1, fw)); glow = fillA(d, fw) * 0.16;
	} else if (st == 10) {                           // 移动：圆环收拢到落点
		float e = 1.0 - k * k; float d = r - R * mix(1.0, 0.22, e); core = ln(d, w * 1.5, fw); halo = ln(d, w * 3.0, fw * 1.5); float d2 = r - R * mix(1.35, 0.5, e); core = max(core, ln(d2, w * 0.9, fw) * 0.45); core = max(core, fillA(r - R * 0.13, fw)); halo = max(halo, fillA(r - R * 0.22, fw)); glow = fillA(d, fw) * 0.18; a *= smoothstep(0.0, 0.35, k);
	} else if (st == 11) {                           // 攻击：四角合围
		float e = 1.0 - k * k; float s = R * mix(1.25, 0.82, e); vec2 c = abs(q); float d = max(c.x, c.y) - s; float corner = step(s * 0.45, min(c.x, c.y)); core = ln(d, w * 2.0, fw) * corner; halo = ln(d, w * 3.6, fw * 1.5) * corner; a *= smoothstep(0.0, 0.35, k);
	} else if (st == 12) {                           // 攻击移动：环加三枚向内的箭头
		float e = 1.0 - k * k; float s = mix(1.0, 0.55, e); float d = r - R * s; core = ln(d, w * 1.3, fw); halo = ln(d, w * 2.8, fw * 1.5);
		for (int i = 0; i < 3; i++) { float an = float(i) * TAU2 / 3.0 + 1.5708; vec2 dir = vec2(cos(an), sin(an)); vec2 m = vec2(-dot(q, dir) + R * mix(1.25, 0.62, e), dot(q, vec2(-dir.y, dir.x))); float c = chev(m, R * 0.26, w * 1.9, fw); core = max(core, c); halo = max(halo, c); }
		core = max(core, fillA(r - R * 0.1, fw)); glow = fillA(d, fw) * 0.16; a *= smoothstep(0.0, 0.35, k);
	} else if (st == 13) {                           // 采集、修补、建造、集结：断续的环转半圈
		float e = 1.0 - k * k; float d = r - R * mix(1.05, 0.7, e); float z = abs(fract(atan(q.x, q.y) / TAU2 * 4.0 + e * 0.5) - 0.5); core = ln(d, w * 1.7, fw) * smoothstep(0.09, 0.11, z); halo = ln(d, w * 3.0, fw * 1.5) * 0.8; core = max(core, fillA(r - R * 0.12, fw)); a *= smoothstep(0.0, 0.35, k);
	} else if (st == 14) {                           // 走不到
		vec2 c = abs(q); float d = abs(c.x - c.y) * 0.7071; float m = step(max(c.x, c.y), R * 0.42); core = ln(d, w * 1.8, fw) * m; halo = ln(d, w * 3.4, fw * 1.5) * step(max(c.x, c.y), R * 0.46); a *= smoothstep(0.0, 0.3, k);
	} else if (st == 16) {                           // 路线上的一站
		float d = r - R; core = fillA(d, fw); halo = fillA(d - w * 0.9, fw);
	} else {                                         // 占格
		float d = box(p, vec2(0.455), 0.10); float f = fillA(d, fw), e = ln(d, w * 0.6, fw); float wx = lp.x + MODEL_MATRIX[3].x, wz = lp.y + MODEL_MATRIX[3].z;
		if (st == 20) { core = max(f * 0.30, e * 0.9); }
		else if (st == 21) { float s = sin((wz + 0.13 * sin(wx * 3.0 - now * 2.0)) * 12.566); core = max(f * (0.26 + 0.30 * smoothstep(0.55, 0.75, s)), e * 0.9); }
		else if (st == 22) { float s = abs(fract((wx + wz) * 1.5) - 0.5); core = max(f * (0.28 + 0.42 * smoothstep(0.30, 0.34, s)), e * 0.95); }
		else { core = e * 0.55; }
		halo = f * 0.18;
	}
	core = clamp(core, 0.0, 1.0); float al = max(core, max(halo * 0.42, glow)); vec3 dark = vec3(0.012, 0.012, 0.014);
	float g = glow * (1.0 - halo); ALBEDO = mix(dark, col, clamp((core + g) / max(al, 1e-3), 0.0, 1.0)); ALPHA = al * a;
}
