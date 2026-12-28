// Fallback shatter: sherds on closed-form ballistic paths. Uploaded once at death, never touched again.
//   instance transform = start pose (scale = sherd size) | COLOR x birth time, y ground height, z packed colour id*8+team, w seed | INSTANCE_CUSTOM xyz launch velocity, w lifetime
shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
uniform float now = 0.; uniform vec4 team_colors[8]; uniform vec4 palette[12]; varying flat vec3 v_col; varying flat vec3 v_clay; varying vec3 v_n; varying flat float v_mud;
mat3 rot(vec3 a, float g) { float s = sin(g), c = cos(g), o = 1. - c; return mat3(vec3(c + a.x * a.x * o, a.x * a.y * o + a.z * s, a.x * a.z * o - a.y * s), vec3(a.x * a.y * o - a.z * s, c + a.y * a.y * o, a.y * a.z * o + a.x * s), vec3(a.x * a.z * o + a.y * s, a.y * a.z * o - a.x * s, c + a.z * a.z * o)); }
void vertex() {
	float t = now - COLOR.x; float life = INSTANCE_CUSTOM.w; vec3 v = INSTANCE_CUSTOM.xyz; float sd = COLOR.w; vec3 o = MODEL_MATRIX[3].xyz; mat3 B = mat3(MODEL_MATRIX); float s = length(B[0]); const float G = 11.;
	float gy = COLOR.y + s * .10; float h = max(0., o.y - gy); float tl = (v.y + sqrt(v.y * v.y + 2. * G * h)) / G; float tb = min(v.y * .0 + sqrt(2. * G * h + v.y * v.y) * .30 * 2. / G, .5);  // first landing, one bounce
	float ta = clamp(t, 0., tl); vec3 p = o + v * ta + vec3(0., -.5 * G * ta * ta, 0.); float spin = (6. + 9. * sd) * ta; float t2 = clamp(t - tl, 0., tb);
	if (t > tl) { p.y = gy + max(0., .5 * G * t2 * (tb - t2)); p.xz += v.xz * .35 * (t2 - t2 * t2 / (2. * tb + 1e-3)); spin += (4. + 5. * sd) * t2; }
	vec3 ax = normalize(vec3(sd - .5, .3, fract(sd * 7.) - .5)); mat3 M = rot(ax, spin) * B; float rest = smoothstep(.0, 1., clamp((t - tl) / max(tb, .05), 0., 1.)); mat3 F = rot(vec3(0., 1., 0.), sd * 40.) * mat3(vec3(s, 0., 0.), vec3(0., s, 0.), vec3(0., 0., s)); 
	vec3 q = mix(M * VERTEX, F * VERTEX, rest); vec3 n = normalize(mix(normalize(M * NORMAL), normalize(F * NORMAL), rest)); float gone = smoothstep(life - 2.5, life, t); p.y -= gone * s * .5; if (t < 0. || t > life) q = vec3(0.);
	int id = int(COLOR.z + .5); v_col = (id >> 3) == 15 ? team_colors[id & 7].rgb : palette[id >> 3].rgb; v_clay = palette[(id >> 3) == 15 ? 2 : ((id >> 3) & 12) + 2].rgb; v_n = VERTEX; v_mud = (id >> 3) >= 8 && (id >> 3) < 12 ? 1. : 0.;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(p + q, 1.)).xyz; NORMAL = normalize(transpose(B) * n);
}
void fragment() { float edge = smoothstep(.035, .06, abs(v_n.y)) ; bool inner = v_n.y < -.02; ALBEDO = inner ? v_clay : v_col; ROUGHNESS = inner ? .85 : v_mud > .5 ? .6 : .2; CLEARCOAT = inner || v_mud > .5 ? 0. : 1.; CLEARCOAT_ROUGHNESS = .1; }
