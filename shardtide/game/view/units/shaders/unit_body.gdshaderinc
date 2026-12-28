// Batched pottery. One MultiMesh per model and LOD. Per instance:
//   COLOR           x build progress 0..1 | y head yaw rad | z rim emphasis 0..1 | w visibility 0..1 (dithered)
//   INSTANCE_CUSTOM x row A | y row B (fractional rows of the part-matrix texture) | z blend7 flash5 heat5 wet5 | w hp8 team3 gild2 seed8
// Mesh: UV = (part index, local thickness in metres); CUSTOM0 = ceramic_kit paint
#include "noise.gdshaderinc"
#include "glaze_contract.gdshaderinc"
#include "glaze_select.gdshaderinc"
uniform sampler2D vat : filter_nearest, repeat_disable;
uniform vec4 team_colors[8];
uniform int head_mask = 0;
uniform vec3 head_pivot = vec3(0.);
uniform float model_height = 1.8;
uniform float model_top = 1.8;
uniform float min_pixels = 1.35;            // spears and straps never get thinner than this
uniform float mask_mode = 0.;               // 1 = flat white silhouette (tests)
varying flat vec4 v_a;                      // hp, heat, wet, flash
varying flat vec4 v_b;                      // gild, seed, build, emphasis
varying flat vec4 v_team;                   // rgb, visibility
varying vec3 v_rest; varying vec3 v_rnrm; varying vec4 v_paint; varying vec3 v_obj; varying flat float v_part;

void rows(float row, int p, out vec4 a, out vec4 b, out vec4 c) {
	int r = int(row); float f = row - float(r); int x = p * 3; int r2 = min(r + 1, textureSize(vat, 0).y - 1);
	a = mix(texelFetch(vat, ivec2(x, r), 0), texelFetch(vat, ivec2(x, r2), 0), f);
	b = mix(texelFetch(vat, ivec2(x + 1, r), 0), texelFetch(vat, ivec2(x + 1, r2), 0), f);
	c = mix(texelFetch(vat, ivec2(x + 2, r), 0), texelFetch(vat, ivec2(x + 2, r2), 0), f);
}

void vertex() {
	int part = int(UV.x + .5); int za = int(INSTANCE_CUSTOM.z + .5), zb = int(INSTANCE_CUSTOM.w + .5);
	float blend = float(za & 127) / 127.;
	v_a = vec4(float(zb & 255) / 255., float((za >> 12) & 31) / 31., float((za >> 17) & 31) / 31., float((za >> 7) & 31) / 31.);
	v_b = vec4(float((zb >> 11) & 3), float((zb >> 13) & 255) / 255., COLOR.x, COLOR.z);
	v_team = vec4(team_colors[(zb >> 8) & 7].rgb, COLOR.w);
	vec4 a, b, c; rows(INSTANCE_CUSTOM.x, part, a, b, c);
	if (blend > 0.) { vec4 a2, b2, c2; rows(INSTANCE_CUSTOM.y, part, a2, b2, c2); a = mix(a, a2, blend); b = mix(b, b2, blend); c = mix(c, c2, blend); }
	vec3 p = VERTEX, n = NORMAL; v_rest = p; v_rnrm = n; v_paint = CUSTOM0; v_part = UV.x;
	if (COLOR.y != 0. && part < 24 && ((head_mask >> part) & 1) == 1) {
		float s = sin(COLOR.y), k = cos(COLOR.y); mat2 R = mat2(vec2(k, s), vec2(-s, k));
		vec3 q = p - head_pivot; q.xz = R * q.xz; p = q + head_pivot; n.xz = R * n.xz;
	}
	vec4 h = vec4(p, 1.); VERTEX = vec3(dot(a, h), dot(b, h), dot(c, h));
	// inverse-transpose through cofactors: correct for stretched parts as well
	vec3 c0 = cross(b.xyz, c.xyz), c1 = cross(c.xyz, a.xyz), c2 = cross(a.xyz, b.xyz);
	NORMAL = normalize(vec3(dot(c0, n), dot(c1, n), dot(c2, n)));
	if (PROJECTION_MATRIX[3][3] < .5) {
		float depth = -(VIEW_MATRIX * (MODEL_MATRIX * vec4(VERTEX, 1.))).z; float wpp = 2. * depth / (abs(PROJECTION_MATRIX[1][1]) * VIEWPORT_SIZE.y);
		VERTEX += NORMAL * clamp((min_pixels * wpp - UV.y) * .5, 0., .035);
	} else VERTEX += NORMAL * clamp((.045 - UV.y) * .5, 0., .02);      // keep thin things in the shadow map
	v_obj = VERTEX;
}

float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

void fragment() {
	if (v_team.a < .996 && ign(FRAGCOORD.xy) >= v_team.a) discard;
	GlazeIn i; i.rest_pos = v_rest; i.rest_nrm = normalize(v_rnrm); i.paint = v_paint; i.part = v_part; i.team = v_team.rgb; i.hp = v_a.x; i.heat = v_a.y; i.wet = v_a.z; i.flash = v_a.w;
	i.gild = v_b.x; i.seed = v_b.y; i.size = model_height; i.raw = 0.; vec3 N = normalize(NORMAL); i.ndv = clamp(dot(N, VIEW), 0., 1.);
	i.px = length(fwidth(VERTEX)) * .7; float glow = 0.;
#ifdef BUILDING
	float bp = v_b.z;
	if (bp < .999) {   // thrown upward on the wheel, then the glaze front follows from below as the firing proceeds
		float wob = (texture(pottery_noise, v_rest * .32 + v_b.y).r - .5) * model_top * .13 + sin(atan(v_rest.z, v_rest.x) * 3. + bp * 40.) * .03;
		float rise = bp * 1.32 * (model_top * 1.1) - v_rest.y + wob; if (rise < 0.) discard;
		float fire = (bp - .30) / .70 * (model_top * 1.12) - v_rest.y + wob * 1.6;
		i.raw = smoothstep(.10, -.02, fire); glow = exp(-abs(fire) * 9.) * step(.30, bp) + exp(-rise * 16.) * .12 * step(bp, .7);
		if (!FRONT_FACING) i.raw = 1.;
	}
	if (!FRONT_FACING) i.paint.r *= .35;
	float sootm = clamp((.75 - v_a.x) * 1.5, 0., 1.);
#endif
	GlazeOut o; glaze_shade(i, o);
#ifdef BUILDING
	float so = smoothstep(.62, .30, texture(pottery_noise, v_rest * .23 + v_b.y * 3.).r + .28 - sootm * .5) * sootm;
	o.albedo = mix(o.albedo, vec3(.030, .026, .024), so * .85); o.clearcoat *= 1. - so; o.roughness = mix(o.roughness, .95, so);
	o.emission += vec3(1., .28, .05) * glow * 2.2;
#endif
	if (mask_mode > .5) { ALBEDO = vec3(0.); ROUGHNESS = 1.; SPECULAR = 0.; EMISSION = vec3(1.); }
	else {
		vec3 g = (VIEW_MATRIX * vec4(o.bump, 0.)).xyz; NORMAL = normalize(N - g * .45);
		// lower half a little darker, upper half lifted: the shape reads from above even in flat light
		float up = clamp(v_obj.y / model_height, 0., 1.); o.albedo *= mix(.80, 1.06, up);
		ALBEDO = o.albedo; ROUGHNESS = o.roughness; METALLIC = o.metallic; SPECULAR = o.specular; CLEARCOAT = o.clearcoat; CLEARCOAT_ROUGHNESS = o.clearcoat_roughness;
		AO = mix(.35, 1., o.ao); AO_LIGHT_AFFECT = .35;
		float rim = pow(1. - i.ndv, 3.);
		EMISSION = o.emission + rim * (vec3(.030, .036, .042) * (.4 + up) + v_b.w * mix(v_team.rgb, vec3(1., .96, .88), .65) * 1.1);
	}
}
