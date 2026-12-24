shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;
varying flat vec4 c;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void vertex(){ c = COLOR; }
void fragment(){
	vec2 u = UV; float t = c.r; float y = 1.0-u.y;
	vec2 q = vec2(u.x-0.5, y);
	float ns = n(vec2(u.x*4.0+c.g*20.0, y*3.5-TIME*3.2+c.g*9.0))*0.65 + n(vec2(u.x*9.0, y*8.0-TIME*6.0))*0.35;
	float w = 0.36*(1.0-y*0.85)*smoothstep(0.0,0.16,y);
	float b = smoothstep(w, w*0.2, abs(q.x+(ns-0.5)*0.28*y)) * smoothstep(1.0,0.35,y+ns*0.45);
	b *= 1.0-t;
	vec3 col = mix(vec3(1.0,0.12,0.02), vec3(1.0,0.75,0.25), smoothstep(0.2,0.85,b));
	ALBEDO = col*b*2.0; ALPHA = clamp(b,0.0,1.0);
}
