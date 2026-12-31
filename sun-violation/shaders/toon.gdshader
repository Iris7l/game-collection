shader_type spatial;
render_mode unshaded, cull_back;
global uniform vec3 g_light;
global uniform vec4 g_sun : source_color;
global uniform vec4 g_shade : source_color;
global uniform vec4 g_fog : source_color;
uniform float flash = 0.0;
uniform vec4 flash_col : source_color = vec4(1.0);
uniform float grey = 0.0;
uniform float haze = 0.0;
uniform float bright = 1.0;
varying vec3 wn;
varying vec3 wp;
void vertex(){ wn = normalize(mat3(MODEL_MATRIX) * NORMAL); wp = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz; }
void fragment(){
	vec3 c = pow(COLOR.rgb, vec3(2.2));
	vec3 n = normalize(wn);
	float d = dot(n, normalize(g_light));
	vec2 p = FRAGCOORD.xy / 5.0;
	p = mat2(vec2(0.707,0.707), vec2(-0.707,0.707)) * p;
	float dot_ = length(fract(p) - 0.5);
	float edge = smoothstep(0.5, 0.05, d) * 0.62;
	float lit = smoothstep(0.02, 0.07, d);
	float half_ = smoothstep(edge - 0.08, edge + 0.08, dot_);
	float l = lit * mix(0.55, 1.0, half_);
	vec3 o = c * mix(g_shade.rgb, g_sun.rgb, l);
	vec3 v = normalize(CAMERA_POSITION_WORLD - wp);
	float rim = smoothstep(0.62, 0.8, 1.0 - max(dot(n, v), 0.0)) * step(0.1, d);
	o += c * rim * 0.45 * g_sun.rgb;
	float sp = pow(max(dot(n, normalize(normalize(g_light) + v)), 0.0), 40.0);
	o += smoothstep(0.45, 0.55, sp) * 0.22;
	float g = dot(o, vec3(0.3, 0.55, 0.15));
	o = mix(o, vec3(g) * 0.8, grey);
	float h = clamp(haze + (haze > 0.0 ? clamp(-wp.y * 0.018, 0.0, 0.5) : 0.0), 0.0, 1.0);
	o = mix(o, g_fog.rgb, h) * bright;
	ALBEDO = mix(o, flash_col.rgb, flash);
}
