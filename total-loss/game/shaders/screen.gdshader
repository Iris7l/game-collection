shader_type canvas_item;
uniform sampler2D scr : hint_screen_texture, filter_linear;
uniform float slow = 0.0; uniform float dead = 0.0; uniform float hit = 0.0; uniform float base = 1.0; uniform float vhs = 0.0;
void fragment(){
	vec2 u = SCREEN_UV; vec2 c = u - 0.5;
	if(vhs > 0.0){ float l = step(0.985, fract(sin(floor(u.y * 90.0) * 12.9 + floor(TIME * 12.0) * 7.7) * 4375.5)); u.x += l * 0.012 * vhs; }
	float k = (0.0003 * base + 0.0035 * slow + 0.006 * hit) ;
	vec2 o = c * k * 2.2 + vec2(k * 0.5, 0.0);
	vec3 s = vec3(textureLod(scr, u - o, 0.0).r, textureLod(scr, u, 0.0).g, textureLod(scr, u + o, 0.0).b);
	float g = dot(s, vec3(0.3,0.59,0.11));
	s = mix(s, mix(vec3(0.05,0.08,0.28), vec3(0.75,1.0,0.98), smoothstep(0.0,0.9,g)), slow * 0.42);
	s = mix(s, mix(vec3(0.12,0.0,0.10), vec3(1.0,0.28,0.32), smoothstep(0.05,0.85,g)), dead * 0.75);
	float v = 1.0 - smoothstep(0.45, 0.95, length(c * vec2(1.05,1.15))) * 0.38; s *= v;
	if(vhs > 0.0) s *= 1.0 - 0.10 * vhs * step(0.5, fract(FRAGCOORD.y / 4.0));
	COLOR = vec4(s, 1.0);
}
