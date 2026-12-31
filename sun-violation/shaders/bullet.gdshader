shader_type spatial;
render_mode unshaded, blend_premul_alpha, depth_draw_never, depth_test_disabled, cull_disabled, skip_vertex_transform;
uniform float now = 0.0;
uniform float ypos = 0.0;
varying flat vec4 cu;
varying flat vec4 co;
void vertex(){
	vec2 o = MODEL_MATRIX[3].xy;
	vec2 w = o + VERTEX.x * MODEL_MATRIX[0].xy + VERTEX.y * MODEL_MATRIX[1].xy;
	cu = INSTANCE_CUSTOM; co = COLOR;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w.x, ypos, w.y, 1.0);
}
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void fragment(){
	vec2 p = (UV - 0.5) * 2.0;
	int s = int(cu.x + 0.5);
	vec3 c = pow(co.rgb, vec3(2.2)); float g = cu.z;
	c = mix(c, vec3(0.30, 0.32, 0.36), g);
	vec3 rgb = vec3(0.0); float a = 0.0; float d; float halo = 0.0;
	float aa = fwidth(p.x) + 0.02;
	if (s >= 20) { // beams  x along length (0..1), y across
		float y = abs(p.y); float ph = cu.y;
		if (s == 20) { float l = smoothstep(0.55, 0.45, y); float dash = step(0.45, fract(UV.x * cu.w * 0.6 - now * 2.0)); a = l * (0.16 + 0.5 * dash * ph); rgb = c * a; a *= 0.5; }
		else { float w = 0.72 * ph; float body = smoothstep(w, w - 0.08, y); float core = smoothstep(w * 0.55, w * 0.55 - 0.1, y + 0.06 * sin(UV.x * cu.w * 3.0 - now * 40.0)); float ink = smoothstep(w + 0.14, w + 0.06, y);
			rgb = mix(vec3(0.02, 0.0, 0.05), c * 1.1, body); rgb = mix(rgb, vec3(1.0), core); a = ink; rgb *= a; rgb += c * 0.35 * smoothstep(1.0, w, y) * (1.0 - a); }
		ALBEDO = rgb * co.a; ALPHA = a * co.a;
	} else {
		if (s == 0) d = length(p) - 0.62;
		else if (s == 1) d = length(p) - 0.70;
		else if (s == 2) d = length(p) - 0.78;
		else if (s == 3) { float k = 0.34 * sqrt(max(0.0, 1.0 - p.x * p.x / 0.72)); d = (abs(p.y) - k) * 0.9; if (abs(p.x) > 0.84) d = 0.2; }
		else if (s == 4) d = length(vec2(p.x / max(0.25, abs(cos(cu.y * 5.0))), p.y)) - 0.68;
		else if (s == 5) { d = box(p, vec2(0.74, 0.46), 0.08); d = max(d, 0.13 - length(vec2(abs(p.x) - 0.74, p.y))); }
		else if (s == 6) d = max(dot(vec2(abs(p.y), p.x), vec2(0.90, 0.42)) - 0.30, -p.x - 0.66);
		else if (s == 7) { float an = atan(p.y, p.x) + cu.y * 3.0; float q = abs(fract(an / 6.28318 * 5.0) - 0.5) * 2.0; d = length(p) - mix(0.42, 0.80, q); d *= 0.7; }
		else if (s == 8) d = abs(length(p) - 0.58) - 0.20;
		else if (s == 9) d = abs(length(p) - 0.82) - (cu.w > 0.0 ? cu.w : 0.05);
		else if (s == 10) d = box(p, vec2(0.80, 0.20), 0.2);           // player shot
		else if (s == 11) { float an = atan(p.y, p.x) + cu.y * 14.0; d = length(p) - 0.62 - 0.12 * sign(sin(an * 8.0)); d = max(d, 0.18 - length(p)); }
		else if (s == 12) { float an = atan(p.y, p.x) + cu.y * 4.0; float seg = 1.0472; float a2 = mod(an, seg) - seg * 0.5; d = length(p) * cos(a2) - 0.62; d = max(d, 0.26 - length(p)); } // nut
		else if (s == 13) { d = box(p, vec2(0.62, 0.24), 0.1); d = min(d, box(p - vec2(0.55, 0.0), vec2(0.3, 0.1), 0.05)); }
		else if (s == 14) { vec2 q = vec2(abs(p.x), -p.y + 0.12); q *= 1.15; d = (q.x + q.y > 1.0) ? length(q - vec2(0.25, 0.75)) - 0.354 : min(length(q - vec2(0.0, 1.0)), length(q - 0.5 * max(q.x + q.y, 0.0))) * sign(q.x - q.y); d -= 0.04; d = d; }
		else if (s == 15) { vec2 q = p; float zz = abs(q.x + q.y * 0.35 - 0.22 * sign(q.y)) - 0.26 + abs(q.y) * 0.22; d = max(zz, abs(q.y) - 0.86) * 0.8; }
		else d = length(p) - 0.6;
		float pul = 0.5 + 0.5 * sin(now * 9.0 + cu.y * 6.0);
		float outer = smoothstep(aa, -aa, d - (cu.w > 0.0 && s == 9 ? cu.w : 0.10));
		float body = smoothstep(aa, -aa, d);
		float inn = (s == 9) ? 1.0 : smoothstep(aa, -aa, d + (s == 2 ? 0.34 : s == 8 ? 0.10 : s == 3 || s == 6 ? 0.13 : s >= 10 ? 0.12 : 0.27));
		vec3 inkc = (s == 10 || s == 11) ? c * 0.25 : vec3(0.02, 0.0, 0.045);
		vec3 core = (s >= 12) ? mix(c, vec3(1.0), 0.45) : vec3(1.0);
		core = mix(core, vec3(0.45, 0.47, 0.5), g);
		if (s == 2) core = mix(c * 1.25, vec3(1.0), smoothstep(-0.38, -0.62, d + 0.12 * pul));
		rgb = mix(inkc, c * 1.15, body);
		rgb = mix(rgb, core, inn);
		if (s == 5 && g < 0.5) { float ln = step(0.35, fract(p.y * 4.0)) * step(abs(p.x), 0.4) * step(abs(p.y), 0.32); rgb = mix(rgb, c * 0.6, ln * 0.7); }
		a = outer; rgb *= a;
		float gl = exp(-max(d, 0.0) * (s == 9 && cu.w > 0.0 ? 60.0 : 6.0)) * smoothstep(1.0, 0.75, length(p)) * (1.0 - a);
		rgb += c * gl * (s >= 12 ? 0.25 : 0.55) * (1.0 - g * 0.8);
		ALBEDO = rgb * co.a; ALPHA = a * co.a;
	}
}
