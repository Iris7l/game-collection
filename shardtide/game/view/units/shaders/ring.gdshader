// Ground marks projected through the depth buffer, so they hug any slope. Units are masked out by stencil, so feet stay clean.
//   COLOR rgb colour, a opacity | INSTANCE_CUSTOM x shape (0 circle own, 1 diamond enemy, 2 square building, 3 disc fill) | y selected 0..1 | z radius m | w pulse 0..1
shader_type spatial;
render_mode unshaded, cull_front, depth_test_disabled, depth_draw_never, shadows_disabled, blend_mix, fog_disabled;
stencil_mode read, compare_not_equal, 1;
uniform sampler2D depth_tex : hint_depth_texture, filter_nearest;
uniform float now = 0.;
varying flat vec4 v_col; varying flat vec4 v_k; varying flat vec3 v_c;
void vertex() { v_col = COLOR; v_k = INSTANCE_CUSTOM; v_c = (MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz; }
void fragment() {
	float z = texture(depth_tex, SCREEN_UV).r; vec4 p = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2. - 1., z, 1.); vec3 w = (INV_VIEW_MATRIX * vec4(p.xyz / p.w, 1.)).xyz;
	vec3 q = w - v_c; if (abs(q.y) > 1.1) discard;
	float R = v_k.z; vec2 g = q.xz; float d; vec2 ag = abs(g);
	if (v_k.x < .5) d = length(g) - R; else if (v_k.x < 1.5) d = (ag.x + ag.y - R * 1.30) * .7071; else if (v_k.x < 2.5) { vec2 b = ag - vec2(R - .25); d = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .25; } else d = length(g) - R;
	float px = 2. * -VERTEX.z / (abs(PROJECTION_MATRIX[1][1]) * VIEWPORT_SIZE.y); px = max(px, length(p.xyz / p.w) * 2. / (abs(PROJECTION_MATRIX[1][1]) * VIEWPORT_SIZE.y)); float aa = px * 1.1;
	float sel = v_k.y; float hw = max(.030, px * .95) * (1. + sel * .35); float ink = max(.035, px * 1.3);
	float line = 1. - smoothstep(hw, hw + aa, abs(d)); float edge = 1. - smoothstep(hw + ink, hw + ink + aa, abs(d)); float fill = (1. - smoothstep(-aa, aa, d));
	if (v_k.x > 2.5) { ALBEDO = v_col.rgb; ALPHA = fill * v_col.a; }
	else {
		vec3 bright = mix(v_col.rgb, vec3(.96, .93, .86), .55 * sel); float soft = fill * smoothstep(-R, 0., d);
		float a = max(line, edge * (.35 + .35 * sel)); vec3 c = mix(vec3(.012, .010, .009), bright, line);
		float body = soft * (.22 + .16 * sel); c = mix(mix(v_col.rgb, c, a / max(a + body, 1e-3)), c, line); a = max(a, body);
		if (v_k.w > 0.) { float pr = R * (1. + v_k.w * .5); float d2 = abs(d + R - pr) ; float l2 = (1. - smoothstep(hw, hw + aa * 2., d2)) * (1. - v_k.w); a = max(a, l2); c = mix(c, bright, l2); }
		ALBEDO = c * 1.05; ALPHA = a * v_col.a;
	}
}
