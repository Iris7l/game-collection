// Far-zoom marks. COLOR rgb team, a opacity | INSTANCE_CUSTOM x icon layer | y shape (0 circle own, 1 diamond enemy, 2 square building) | z size px | w life
shader_type spatial;
render_mode unshaded, cull_disabled, depth_test_disabled, depth_draw_never, shadows_disabled, blend_mix, fog_disabled, skip_vertex_transform;
uniform sampler2DArray icons : filter_linear_mipmap, repeat_disable; uniform float ui_scale = 1.;
varying vec2 v_p; varying flat vec4 v_col; varying flat vec4 v_k;
void vertex() {
	v_col = COLOR; v_k = INSTANCE_CUSTOM; v_p = VERTEX.xy * 2.; vec4 c = PROJECTION_MATRIX * VIEW_MATRIX * vec4((MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz, 1.);
	POSITION = vec4(c.xy + v_p * v_k.z * 1.2 * ui_scale / VIEWPORT_SIZE * c.w, c.z, c.w);
}
void fragment() {
	vec2 p = v_p * 1.2; float d = v_k.y < .5 ? length(p) - .92 : v_k.y < 1.5 ? (abs(p.x) + abs(p.y) - 1.18) * .7071 : max(abs(p.x), abs(p.y)) - .86; float px = 2. / (v_k.z * ui_scale);
	float a = 1. - smoothstep(px * .2, px * 1.4, d); vec2 u = p * (v_k.y > .5 && v_k.y < 1.5 ? .66 : .60) + .5; u.y = 1. - u.y; float s = texture(icons, vec3(u, v_k.x)).r; float e = fwidth(s) + .02; float g = smoothstep(.5 - e, .5 + e, s); if (min(u.x, min(u.y, min(1. - u.x, 1. - u.y))) < 0.) g = 0.;
	vec3 bg = v_col.rgb * (.52 + .20 * -p.y); vec3 c = mix(bg, vec3(.97, .94, .87), g); float dead = step(v_k.w * 2. - 1., -p.y * -1.) ; c *= mix(1., .45, dead);
	float rim = smoothstep(-px * 3.4, -px * 2.2, d); c = mix(c, vec3(.97, .94, .87), rim); c = mix(c, vec3(.02), smoothstep(-px * 1.6, -px * .6, d));
	ALBEDO = c; ALPHA = a * v_col.a;
}
