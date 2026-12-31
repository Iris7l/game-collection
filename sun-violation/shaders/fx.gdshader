shader_type spatial;
render_mode unshaded, blend_premul_alpha, depth_draw_never, depth_test_disabled, cull_disabled, skip_vertex_transform;
uniform float now = 0.0;
varying flat vec4 cu;
varying flat vec4 co;
varying flat float k;
void vertex(){
	vec2 o = MODEL_MATRIX[3].xz; vec2 v = MODEL_MATRIX[0].xy; float sz = MODEL_MATRIX[0].z; float rot = MODEL_MATRIX[1].x;
	cu = INSTANCE_CUSTOM; co = COLOR;
	float t = now - MODEL_MATRIX[1].y; k = t / MODEL_MATRIX[1].z;
	if (k < 0.0 || k >= 1.0) { POSITION = vec4(2.0, 2.0, 2.0, 1.0); }
	else {
		int s = int(cu.z + 0.5);
		float dr = 2.6; float tt = (1.0 - exp(-dr * t)) / dr;
		vec2 c = o + v * tt; float r = sz;
		vec2 q = VERTEX.xy;
		if (s == 0) r *= 1.0 - k * 0.4;
		else if (s == 1) r *= 0.15 + 0.85 * (1.0 - pow(1.0 - k, 3.0));
		else if (s == 2) r *= (0.4 + 0.6 * smoothstep(0.0, 0.25, k)) * (1.0 - smoothstep(0.35, 1.0, k) * 0.95);
		else if (s == 5) r *= 0.5 + 0.5 * smoothstep(0.0, 0.12, k);
		else if (s == 4) r *= 1.0 - k * k;
		else if (s == 6) r *= 0.5 + k;
		if (s == 3) { float l = length(v) * exp(-dr * t); rot = atan(v.y, v.x); q *= vec2(1.0 + l * 0.16 / max(sz, 0.05), 0.55 * (1.0 - k)); }
		else if (s == 4 || s == 7) { rot += t * cu.w * 9.0; if (s == 7) q.x *= cos(t * 9.0 + rot); }
		float cs = cos(rot), sn = sin(rot); q = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs) * r;
		POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(c.x + q.x, 0.0, c.y + q.y, 1.0);
	}
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.7, 78.2))) * 43758.5); }
void fragment(){
	vec2 p = (UV - 0.5) * 2.0; int s = int(cu.z + 0.5); vec3 c = pow(co.rgb, vec3(2.2)); float L = length(p); float a = 0.0; vec3 rgb = vec3(0.0); float an = atan(p.y, p.x);
	if (s == 0) { float g = pow(max(0.0, 1.0 - L), 2.0) * (1.0 - k); rgb = c * g * 1.6; }
	else if (s == 1) { float w = 0.20 * (1.0 - k) + 0.01; float d = abs(L - 0.86) - w * 0.5; float m = smoothstep(0.03, 0.0, d); float ink = smoothstep(0.03, 0.0, d - 0.03); rgb = mix(vec3(0.03, 0.0, 0.05), mix(vec3(1.0), c, smoothstep(0.0, 0.3, k)), m) * ink * (1.0 - k * k); a = ink * (1.0 - k * k); }
	else if (s == 2) { float r = 0.80 + 0.07 * sin(an * 5.0 + cu.w * 9.0); float body = smoothstep(r, r - 0.05, L); float ink = smoothstep(r + 0.14, r + 0.09, L); vec3 hot = mix(vec3(1.0, 0.95, 0.7), c, smoothstep(0.05, 0.25, k)); vec3 q = mix(hot * 0.55, hot, step(0.0, -p.y * 0.7 - p.x * 0.5 + 0.25)); q = mix(q, vec3(0.16, 0.11, 0.2), smoothstep(0.45, 0.9, k)); rgb = mix(vec3(0.03, 0.0, 0.05), q, body) * ink; a = ink; }
	else if (s == 3) { float m = smoothstep(1.0, 0.2, abs(p.y)) * smoothstep(1.0, 0.6, abs(p.x)); rgb = mix(c, vec3(1.0), m * 0.6) * m * (1.0 - k) * 1.5; }
	else if (s == 4) { float q = max(abs(p.x), abs(p.y) * 1.5); float ink = smoothstep(0.85, 0.8, q); rgb = mix(vec3(0.03, 0.0, 0.05), c, smoothstep(0.65, 0.6, q)) * ink; a = ink; }
	else if (s == 5) { float q = abs(fract(an / 6.28318 * 9.0 + cu.w) - 0.5) * 2.0; float r = mix(0.46, 0.92 - 0.22 * hash(vec2(floor(an / 6.28318 * 9.0 + cu.w), 1.0)), q); float o = 1.0 - smoothstep(0.55, 1.0, k); float ink = smoothstep(r + 0.08, r + 0.04, L) * o; float b = smoothstep(r, r - 0.04, L); float w = smoothstep(r * 0.62, r * 0.62 - 0.04, L); rgb = mix(vec3(0.03, 0.0, 0.05), mix(c, vec3(1.0, 0.97, 0.8), w), b) * ink; a = ink; }
	else if (s == 6) { float g = smoothstep(1.0, 0.3, L) * (1.0 - k) * 0.5; a = g; rgb = c * g; }
	else if (s == 7) { float q = max(abs(p.x) * 1.0, abs(p.y) * 1.7); float o = 1.0 - smoothstep(0.7, 1.0, k); float ink = smoothstep(0.9, 0.86, q) * o; float ln = step(0.5, fract(p.y * 4.0)) * step(abs(p.x), 0.5); rgb = mix(vec3(0.03, 0.0, 0.05), mix(c, c * 0.5, ln), smoothstep(0.74, 0.7, q)) * ink; a = ink; }
	ALBEDO = rgb * co.a; ALPHA = a * co.a;
}
