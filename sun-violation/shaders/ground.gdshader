shader_type spatial;
render_mode unshaded, cull_disabled;
global uniform vec4 g_fog : source_color;
uniform sampler2D tex : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec2 scroll; uniform float tile = 30.0; uniform float road = 0.0; uniform vec4 tint : source_color = vec4(1.0);
uniform float glow = 0.0; uniform float flash = 0.0; uniform float now; uniform float fogd = 0.012;
varying vec3 wp;
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment(){
	vec2 u = (wp.xz - scroll) / tile;
	if (glow > 0.0) u += 0.012 * vec2(sin(now * 0.7 + u.y * 12.0), cos(now * 0.6 + u.x * 11.0));
	vec3 c = texture(tex, u).rgb;
	if (road > 0.0) {
		float x = abs(wp.x); float z = wp.z - scroll.y;
		float r = smoothstep(road + 0.1, road, x); float ed = smoothstep(road + 0.45, road + 0.35, x);
		c = mix(c, vec3(0.028, 0.018, 0.045), ed);
		vec3 as_ = vec3(0.105, 0.072, 0.13) * (0.92 + 0.08 * step(0.5, fract(sin(floor(z * 2.0) * 7.1 + floor(wp.x * 2.0) * 3.3) * 91.7)));
		c = mix(c, as_, r);
		c = mix(c, vec3(0.62, 0.36, 0.07), step(abs(x - 0.35), 0.13) * r);
		c = mix(c, vec3(0.5, 0.42, 0.45), step(abs(x - road * 0.54), 0.14) * step(0.5, fract(z / 7.0)));
		c = mix(c, vec3(0.5, 0.42, 0.45), step(abs(x - road * 0.93), 0.12));
	}
	c *= tint.rgb;
	if (glow > 0.0) { float b = smoothstep(0.10, 0.6, c.r); c += c * b * glow * (0.7 + 0.3 * sin(now * 1.7 + u.x * 9.0)); }
	float d = length(wp.xz - vec2(0.0, 0.0));
	c = mix(c, g_fog.rgb, clamp(max(-wp.z - 8.0, 0.0) * fogd + abs(wp.x) * fogd * 0.25, 0.0, 0.92));
	ALBEDO = c + flash;
}
