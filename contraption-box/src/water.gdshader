shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;
varying vec3 wp;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float wv(vec2 p){ return n(p*0.9+TIME*0.35)*0.6 + n(p*2.1-TIME*0.5)*0.4; }
void vertex(){ wp = (MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; VERTEX.y += (wv(wp.xz)-0.5)*0.16; }
void fragment(){
	float e=0.12; float a=wv(wp.xz); vec3 nn=normalize(vec3(a-wv(wp.xz+vec2(e,0)), 0.45, a-wv(wp.xz+vec2(0,e))));
	NORMAL = normalize((VIEW_MATRIX*vec4(nn,0.0)).xyz);
	float f = pow(1.0-clamp(dot(NORMAL,VIEW),0.0,1.0),3.0);
	vec3 c = mix(vec3(0.03,0.22,0.28), vec3(0.12,0.46,0.5), a);
	c = mix(c, vec3(0.8,0.93,0.95), smoothstep(0.74,0.8,a)*0.6);
	ALBEDO = c; ROUGHNESS = 0.08; SPECULAR = 0.7; METALLIC = 0.0; ALPHA = mix(0.78, 0.95, f);
}
