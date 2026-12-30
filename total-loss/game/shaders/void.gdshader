shader_type spatial;
render_mode unshaded, cull_back;
uniform vec4 a : source_color = vec4(0.16,0.05,0.35,1.0);
uniform vec4 b : source_color = vec4(0.23,0.08,0.48,1.0);
uniform float pulse = 0.0;
varying vec2 wp;
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX,1.0)).xz; }
void fragment(){ // 漫画放射线加网点
	vec2 p = wp * 0.55; float t = TIME * 0.6;
	vec2 q = vec2(p.x + p.y, p.y - p.x) * 0.7071; q.x += t * 0.4;
	float g = 0.22 + 0.17 * sin(p.x * 0.35 + t) * cos(p.y * 0.3 - t * 0.7) + pulse * 0.12;
	float d = length(fract(q) - 0.5);
	ALBEDO = mix(b.rgb, a.rgb, smoothstep(g - 0.02, g + 0.02, d));
}
