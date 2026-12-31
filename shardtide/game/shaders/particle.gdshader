shader_type spatial;
render_mode unshaded, blend_premul_alpha, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled, skip_vertex_transform;
// COLOR: 线性颜色与不透明度。INSTANCE_CUSTOM: x 种类 y 进度 z 随机 w 拉伸长度（世界速度在变换的第三列里）
uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap;
uniform sampler2D depth_tex : hint_depth_texture, filter_nearest;
varying flat vec4 cu; varying flat vec4 col;
void vertex() {
	cu = INSTANCE_CUSTOM; col = COLOR; float k = cu.x; vec3 c = MODEL_MATRIX[3].xyz; float s = length(MODEL_MATRIX[0].xyz); vec3 v = MODEL_MATRIX[2].xyz / max(s, 1e-4);
	if (k == 3.0) { VERTEX = (VIEW_MATRIX * vec4(c + vec3(VERTEX.x, 0.0, VERTEX.y) * 2.0 * s, 1.0)).xyz; }
	else {
		vec3 cv = (VIEW_MATRIX * vec4(c, 1.0)).xyz; vec2 q = VERTEX.xy * 2.0; 
		if (cu.w > 0.0) { vec2 d = (VIEW_MATRIX * vec4(v, 0.0)).xy; float l = length(d); d = l > 1e-3 ? d / l : vec2(0.0, 1.0); q = d * q.y * (1.0 + cu.w * l) + vec2(d.y, -d.x) * q.x; }
		else { float a = cu.z * 6.28 + cu.y * (cu.z - 0.5) * 1.6; q = mat2(vec2(cos(a), sin(a)), vec2(-sin(a), cos(a))) * q; }
		VERTEX = cv + vec3(q * s, 0.0);
	}
	NORMAL = vec3(0.0, 0.0, 1.0); POSITION = PROJECTION_MATRIX * vec4(VERTEX, 1.0);
}
void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p); float a = 0.0; vec3 c = col.rgb; float add = 0.0; float k = cu.x; float t = cu.y;
	if (k == 0.0) { float n = texture(noise_tex, UV * 0.55 + cu.z * 7.0).r * 0.6 + texture(noise_tex, UV * 1.3 - cu.z * 3.0 + t * 0.12).g * 0.4; a = smoothstep(1.0, 0.25, r + (n - 0.5) * 1.1) * mix(1.0, n * 1.4, t); c *= 0.72 + 0.5 * n + 0.18 * (-p.y); }
	else if (k == 1.0) { a = smoothstep(1.0, 0.55, r); c *= 0.8 + 0.4 * (1.0 - r); }
	else if (k == 2.0) { a = smoothstep(1.0, 0.0, r); a *= a; add = 1.0; }
	else if (k == 3.0) { float w = 0.16 * (1.0 - t * 0.6); a = smoothstep(w, 0.0, abs(r - (1.0 - w))) * (0.6 + 0.6 * texture(noise_tex, p * 0.4 + cu.z).r); }
	else if (k == 4.0) { a = pow(max(0.0, 1.0 - r), 2.2); add = 1.0; }
	else { float x = max(0.0, 1.0 - r); float st = x * x * 0.5 + pow(max(0.0, 1.0 - abs(p.x) * 9.0), 1.5) * x + pow(max(0.0, 1.0 - abs(p.y) * 9.0), 1.5) * x; a = st; add = 1.0; }
	if (k == 0.0 || k == 4.0) { float d = texture(depth_tex, SCREEN_UV).r; vec4 w = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, d, 1.0); a *= clamp((VERTEX.z - w.z / w.w) * 2.2, 0.0, 1.0); }
	a *= col.a; ALBEDO = c * a; ALPHA = a * (1.0 - add);
}
