// Status bars, constant pixel size, one draw for all. Instance origin = world anchor.
//   COLOR rgb team, a opacity | INSTANCE_CUSTOM x life 0..1 | y second bar 0..1 (-1 none) | z width px + 1024*gild + 4096*flags(1 enemy, 2 building, 4 second is heat) | w life ticks + trail/1000
shader_type spatial;
render_mode unshaded, cull_disabled, depth_test_disabled, depth_draw_never, shadows_disabled, blend_mix, fog_disabled, skip_vertex_transform;
uniform float ui_scale = 1.;
varying vec2 v_p; varying flat vec4 v_col; varying flat vec4 v_k; varying flat vec3 v_z;
const float H = 5.; const float H2 = 3.;
void vertex() {
	int k = int(INSTANCE_CUSTOM.z + .5); float w = float(k & 1023), gild = float((k >> 10) & 3), fl = float(k >> 12);
	v_col = COLOR; v_k = INSTANCE_CUSTOM; v_z = vec3(w, gild, fl);
	vec2 half_px = vec2(w * .5 + 8., 14.); v_p = VERTEX.xy * half_px * 2.;
	vec4 c = PROJECTION_MATRIX * VIEW_MATRIX * vec4((MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz, 1.);
	vec2 snap = (floor((c.xy / c.w * .5 + .5) * VIEWPORT_SIZE) + .5) / VIEWPORT_SIZE * 2. - 1.;     // whole pixels: no shimmering while units walk
	POSITION = vec4((snap + v_p * ui_scale * 2. / VIEWPORT_SIZE) * c.w, c.z, c.w);
}
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float hash(float n) { return fract(sin(n * 91.7) * 43758.5); }
void fragment() {
	int fl = int(v_z.z + .5); bool enemy = (fl & 1) == 1; bool bld = (fl & 2) == 2; bool heat = (fl & 4) == 4; float w = v_z.x * .5; vec2 p = v_p; float h = bld ? H * .5 + 1. : H * .5;
	float aa = .7 / ui_scale; float d = enemy ? max(abs(p.y) - h, abs(p.x) + abs(p.y) * .8 - w - .5) : box(p, vec2(w, h), h);
	float x = (p.x + w) / (2. * w); float life = v_k.x; float trail = fract(v_k.w); float ticks = floor(v_k.w);
	vec3 c = vec3(.030, .027, .025); vec3 full = v_col.rgb; bool low = life < .4;
	vec3 fill = low ? mix(vec3(.94, .90, .82), full, .35) : full; fill *= .92 + .20 * smoothstep(h, -h, -p.y);
	float f = 1. - smoothstep(life - .004, life + aa / (2. * w), x);
	if (x < trail && x > life) c = vec3(.95, .55, .38) * .8;
	c = mix(c, fill, f);
	if (ticks > 1.5) { float t = abs(fract(x * ticks + .5) - .5) / ticks * 2. * w; float inner = step(.5 / ticks, x) * step(x, 1. - .5 / ticks); c = mix(c, c * .42, (1. - smoothstep(.25, .9, t)) * inner * f); }
	if (low) {      // the bar itself cracks
		float s = x * (2. * w) / 7.; float ci = floor(s); float zig = (hash(ci) - .5) * 3. + (abs(fract(p.y * .33 + hash(ci + 7.)) - .5) - .25) * 5.; float cd = abs((fract(s) - .5) * 7. + zig);
		c = mix(c, vec3(.05, .03, .02), (1. - smoothstep(.45, 1.15, cd)) * f * step(hash(ci + 3.), 1.15 - life * 1.4));
	}
	float notch = abs(p.x + w - .4 * 2. * w); if (!low) c = mix(c, vec3(.05), (1. - smoothstep(.2, .8, notch)) * step(p.y, 0.) * .75 * f);
	float a = 1. - smoothstep(1.1, 1.1 + aa * 1.4, d); c = mix(c, vec3(.018, .016, .015), smoothstep(-aa, aa * .3, d)); a *= .96;
	if (v_k.y >= 0.) {
		vec2 q = p + vec2(0., h + 4.6); float d2 = box(q, vec2(w, H2 * .5), 1.2); float a2 = 1. - smoothstep(1., 1. + aa * 1.4, d2);
		vec3 c2 = mix(vec3(.03), heat ? vec3(1., .42, .10) : vec3(.93, .82, .55), 1. - smoothstep(v_k.y, v_k.y + .01, x)); c2 = mix(c2, vec3(.018), smoothstep(-aa, aa * .3, d2)); if (d2 < d) { c = c2; } a = max(a, a2 * .96);
	}
	for (int g = 0; g < 3; g++) if (float(g) < v_z.y) {  // kintsugi marks
		vec2 q = abs(p - vec2(-w + 4. + float(g) * 8., h + 5.6)); float dd = (q.x + q.y) - 3.; float ga = 1. - smoothstep(.9, .9 + aa * 2., dd); if (ga > a) { c = mix(vec3(1., .74, .26), vec3(.05, .03, .01), smoothstep(-.2, .6, dd)); a = ga; }
	}
	ALBEDO = c; ALPHA = a * v_col.a;
}
