// Built-in glaze. Self-contained, so the renderer works with or without module 42.
uniform vec3 col_main : source_color = vec3(.68, .80, .74);
uniform vec3 col_second : source_color = vec3(.92, .92, .89);
uniform vec3 col_clay : source_color = vec3(.63, .48, .39);
uniform float rough_main = .16;
uniform float ash : hint_range(0, 2) = 0.;       // 0 celadon, 1 wood-fired stoneware, 2 raw river clay

void glaze_shade(in GlazeIn i, out GlazeOut o) {
	float id = floor(i.paint.b * 8. + .5); float ao = i.paint.r, pool = i.paint.a;
	vec3 so = vec3(i.seed * 7.13, i.seed * 3.7, i.part * .37);
	vec4 n1 = texture(pottery_noise, i.rest_pos * .55 + so);
	vec4 n2 = texture(pottery_noise, i.rest_pos * 2.1 + so.yzx);
	float near = smoothstep(.012, .003, i.px);                       // fine detail only when a pixel is smaller than ~5 mm
	bool glazed = id < 1.5;
	vec3 a; float r = rough_main, m = 0., cc = 0.; vec3 e = vec3(0.);
	if (id < .5) a = col_main; else if (id < 1.5) { a = col_second; r = mix(rough_main, .3, .6); }
	else if (id < 2.5) { a = col_clay; r = .82; } else if (id < 3.5) { a = vec3(.075, .070, .072); r = .42; m = .85; }
	else if (id < 4.5) { a = vec3(.93, .64, .24); r = .26; m = 1.; } else if (id < 5.5) { a = vec3(.30, .175, .085); r = .74; }
	else if (id < 6.5) { a = vec3(.35, .06, .015); r = .9; e = vec3(1., .27, .045) * (1.6 + 1.6 * n1.r); } else { a = vec3(.46, .36, .25); r = .93; }
	a = mix(a, i.team, i.paint.g * (id > 5.5 && id < 6.5 ? 0. : 1.));
	vec3 clay = col_clay * (.82 + .36 * n2.r);
	if (glazed) {
		float thick = clamp(pool + (n1.r - .5) * .55, 0., 1.);  // glaze runs off edges and gathers in hollows
		if (ash > 1.5) {
			a *= .80 + .42 * n2.r; a = mix(a, col_second * .62, smoothstep(.62, .84, n1.g * .6 + n2.g * .4) * .42 * (1. - i.paint.g)); // dried slip in patches
			a *= mix(1.10, .66, smoothstep(.35, .8, pool)); r += (n2.g - .5) * .24;
			float water = smoothstep(.80, .88, pool); a = mix(a, vec3(.055, .085, .080), water * .85); r = mix(r, .07, water); cc = water;
		} else if (ash < .5) {
			vec3 deep = a * a * vec3(.80, 1.02, .98) + a * vec3(.10, .16, .15);
			a = mix(a * 1.06, deep, smoothstep(.45, .95, thick) * .85);
			a = mix(a, clay * 1.15, smoothstep(.36, .08, thick) * .62 * (1. - i.paint.g * .7));
			a *= .94 + .12 * n1.g;
			a = mix(a, a * vec3(.74, .70, .62), smoothstep(.050, .015, n2.b) * .42 * near);         // craquelure
			cc = 1.; a += vec3(.05, .075, .07) * pow(1. - i.ndv, 3.);                                // light scattered inside the glaze
		} else {
			float fall = clamp(i.rest_nrm.y * .75 + (n1.r - .5) * 1.7 + .12, 0., 1.);                // ash lands on shoulders
			a = mix(a, vec3(.50, .40, .235) * (.8 + .4 * n2.r), smoothstep(.45, .85, fall) * .72 * (1. - i.paint.g));
			a = mix(a, vec3(.42, .135, .05), smoothstep(.52, .72, n1.g * .5 + n1.r * .5) * .55 * (1. - i.paint.g)); // flame marks
			a *= .86 + .30 * n2.g; r += (n2.g - .5) * .28 - fall * .1; cc = .35 * smoothstep(.4, .8, fall);
			a = mix(a, a * .45, smoothstep(.62, .95, thick) * .6);
		}
	} else if (id < 2.5) { a = clay * (.85 + .3 * n2.g); }
	// damage: fracture lines creep out from a few origins as life drops below 70 %, crossing the "cracked" rule line at 40 %
	float cs = 1.15 / max(i.size, .8); vec4 fr = texture(pottery_noise, i.rest_pos * cs * .62 + so.zxy);
	float d = fr.a, sel = fr.r; float hurt = clamp((.72 - i.hp) / .72, 0., 1.);
	bool hard = !(id > 4.5); float w = max(.030, i.px * cs * 1.1);
	float grown = smoothstep(sel - .10, sel + .04, .27 + hurt * .52);
	float crack = (hard && hurt > 0.) ? smoothstep(w * (.55 + hurt), w * .25, d) * grown : 0.;
	a = mix(a, vec3(.045, .030, .024), crack * .93); r = mix(r, .95, crack); cc *= 1. - crack; m *= 1. - crack;
	float chip = hard ? smoothstep(.08, .02, d) * smoothstep(.74, .80, hurt * .55 + n2.r * .62) : 0.; a = mix(a, clay * 1.1, chip * .9); r = mix(r, .9, chip); cc *= 1. - chip;
	// kintsugi: each mended wound turns another stretch of the same network to gold
	if (i.gild > .5 && hard) {
		float g = smoothstep(w * 1.45, w * .75, d) * smoothstep(.02, -.02, abs(sel - .5) - (.02 + .058 * i.gild));
		a = mix(a, vec3(1., .70, .25), g); m = mix(m, 1., g); r = mix(r, .22, g); e += vec3(1., .55, .12) * g * .16; o.bump = vec3(0.);
	}
	// construction: damp, unfired clay with throwing rings
	if (i.raw > 0.) { float ring = .5 + .5 * sin(i.rest_pos.y * 46. + n1.r * 5.); a = mix(a, vec3(.235, .165, .118) * (.82 + .22 * ring * near + .25 * n1.r), i.raw); r = mix(r, .5, i.raw); m *= 1. - i.raw; cc *= 1. - i.raw; e *= 1. - i.raw; }
	// residual heat glows from hollows and from below
	float h = i.heat * clamp((1. - ao) * 1.5 + (.5 - i.rest_pos.y / i.size) * .7 + n1.r * .5 - .15, 0., 1.); e += vec3(1., .20, .03) * h * h * 1.5; a = mix(a, vec3(.22, .05, .02), h * .35);
	if (i.wet > 0.) { float porous = glazed && ash < 1.5 ? .25 : 1.; a *= mix(1., .62, i.wet * porous); r = mix(r, .14, i.wet * .8); cc = max(cc, i.wet * (ash > 1.5 ? .45 : .8)); }
	e += mix(vec3(1., .93, .82), a, .25) * i.flash * 1.5;
	o.albedo = a; o.roughness = clamp(r, .06, 1.); o.metallic = m; o.specular = .5; o.clearcoat = cc; o.clearcoat_roughness = .09; o.emission = e; o.ao = ao;
	o.bump = vec3(0.);
	if (crack + chip > .01 && near > 0.) o.bump = (vec3(n2.r, n2.g, n2.b) - .5) * (crack + chip) * .8;
	if (ash > .5 && glazed && near > 0.) o.bump += (vec3(n2.g, n1.g, n2.r) - .5) * .30 * near;
}
