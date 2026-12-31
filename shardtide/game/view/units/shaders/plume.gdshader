// Stateless smoke and flame: every puff is a function of time, nothing is simulated or uploaded while a plume burns steadily.
//   instance origin = emitter | COLOR x intensity 0..1, y kind (0 chimney smoke, 1 flame, 2 battle smoke), z phase 0..1, w opacity | INSTANCE_CUSTOM x seed, y radius m
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_premul_alpha, skip_vertex_transform;
#include "noise.gdshaderinc"
uniform sampler2D depth_tex : hint_depth_texture, filter_nearest; uniform float now = 0.; uniform vec3 wind = vec3(.9, 0., .35); uniform vec3 sun_dir = vec3(.5, .6, .3); uniform vec3 sun_color = vec3(1.25, .92, .66); uniform vec3 sky_color = vec3(.34, .40, .50);
varying vec2 v_p; varying flat vec4 v_c; varying flat vec4 v_k; varying flat vec2 v_t; varying float v_d; varying flat vec3 v_sun;
void vertex() {
	float I = COLOR.x, kind = COLOR.y, sd = INSTANCE_CUSTOM.x, R = INSTANCE_CUSTOM.y; float life = kind > .5 && kind < 1.5 ? .75 : (kind > 1.5 ? 4.2 : 5.2); float cyc = now / life + COLOR.z; float t = fract(cyc); float rnd = fract(sin((floor(cyc) + sd * 57. + COLOR.z * 13.) * 12.9898) * 43758.5453);
	vec3 o = (MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz; float T = t * life; vec3 j = (vec3(rnd, fract(rnd * 7.3), fract(rnd * 13.7)) - .5);
	float size; if (kind > .5 && kind < 1.5) { o += j * R * vec3(1.1, .2, 1.1) + vec3(0., T * (1.3 + 1.2 * I) * (.6 + R * .7), 0.) + wind * T * T * .5; size = R * (.95 - .55 * t) * (.7 + .5 * I); }
	else { float up = kind > 1.5 ? 1.15 : 1.0; o += j * R * .7 + vec3(0., T * up * (1. - .28 * t) * (.8 + .4 * I), 0.) + wind * (T * .35 + T * T * .10); size = R * (.75 + t * (2.1 + 1.5 * I)); }
	vec4 v = VIEW_MATRIX * vec4(o, 1.); float a = rnd * 6.283 + t * (rnd - .5) * 1.6; vec2 q = VERTEX.xy * 2.; v_p = q; vec2 rq = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); if (kind > .5 && kind < 1.5) rq = q * vec2(.75, 1.25);
	v.xy += rq * size; v_c = COLOR; v_k = vec4(sd + rnd, R, a, size); v_t = vec2(t, kind); v_d = v.z; vec3 s = (VIEW_MATRIX * vec4(sun_dir, 0.)).xyz; float ca = cos(-a), sa = sin(-a); v_sun = vec3(s.x * ca - s.y * sa, s.x * sa + s.y * ca, s.z);
	POSITION = PROJECTION_MATRIX * v;
}
void fragment() {
	float t = v_t.x, kind = v_t.y; float r2 = dot(v_p, v_p); if (r2 > 1.) discard; float r = sqrt(r2);
	vec3 u = vec3(v_p * .16 + v_k.x * 5., v_k.x * 3. + t * .22); vec4 n = texture(pottery_noise, u); vec4 m = texture(pottery_noise, u * 2.7 + t * .1);
	float z = texture(depth_tex, SCREEN_UV).r; vec4 pp = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2. - 1., z, 1.); float soft = clamp((v_d - pp.z / pp.w) / (v_k.w * .7), 0., 1.);
	if (kind > .5 && kind < 1.5) {
		float f = 1. - r + (m.r - .5) * 1.1 - t * .35; float a = smoothstep(.12, .62, f) * soft * smoothstep(0., .12, t) * (1. - t * t); vec3 c = mix(vec3(.85, .10, .015), vec3(1.5, .62, .16), smoothstep(.3, .9, f)) * 1.7; ALBEDO = c * a * v_c.w; ALPHA = a * .30 * v_c.w;
	} else {
		float dens = 1. - r2 + (n.r - .5) * 1.5 + (m.r - .5) * .7 - .22; float a = smoothstep(.05, .75, dens) * smoothstep(0., .10, t) * pow(1. - t, 1.4) * soft * mix(.30, .72, v_c.x) * v_c.w;
		vec3 N = normalize(vec3(v_p + (vec2(n.g, m.g) - .5) * 1.3, sqrt(max(0., 1. - r2)) + .25)); float l = clamp(dot(N, normalize(v_sun)) * .6 + .4, 0., 1.); vec3 base = kind > 1.5 ? mix(vec3(.055, .050, .047), vec3(.20, .185, .17), t) : mix(vec3(.30, .28, .26), vec3(.62, .60, .57), t) * mix(1.15, .62, v_c.x);
		vec3 c = base * (sky_color + sun_color * l); if (kind > 1.5) c += vec3(1., .30, .06) * smoothstep(.22, 0., t) * .55 * v_c.x; ALBEDO = c * a; ALPHA = a;
	}
}
