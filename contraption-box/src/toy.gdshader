shader_type spatial;
render_mode cull_back, diffuse_burley, specular_schlick_ggx;
// 彩漆木玩具材质：顶点色 + 种类(UV.x) + 顶点AO(UV.y) + 三平面木纹
uniform sampler2D grain : filter_linear_mipmap_anisotropic, repeat_enable;
varying vec3 lp; varying vec3 ln; varying flat float kind; varying float ao; varying vec4 inst;
void vertex(){
	lp = VERTEX; ln = NORMAL; kind = floor(UV.x*8.0); ao = 1.0 - UV.y;
	inst = INSTANCE_CUSTOM; // x 焦黑 y 发热 z 受损 w 随机
}
float tri(vec3 p, vec3 n, float s){
	vec3 w = pow(abs(n), vec3(6.0)); w /= (w.x+w.y+w.z);
	return texture(grain,p.zy*s).r*w.x + texture(grain,p.xz*s).r*w.y + texture(grain,p.xy*s).r*w.z;
}
void fragment(){
	vec3 c = COLOR.rgb;
	float g = tri(lp + inst.w*7.3, normalize(ln), 0.45);
	float d = g/0.42 - 1.0;
	float rough = 0.55, metal = 0.0, spec = 0.5;
	if(kind < 0.5){ c *= vec3(1.35,1.6,1.8); c *= 1.0 + d*0.55; rough = 0.62 - d*0.1; }
	else if(kind < 1.5){ metal = 0.72; rough = 0.34 + d*0.12; c *= 1.08; }
	else if(kind < 2.5){ c *= 1.0 + d*0.22; rough = 0.82; }
	else if(kind < 3.5){ rough = 0.9; c *= 1.0 + d*0.12; }
	else if(kind < 4.5){ rough = 0.38 + d*0.08; c *= 1.0 + d*0.14; }
	else { EMISSION = c * 1.6; }
	c *= 0.94 + 0.12*inst.w;
	float a = mix(0.35, 1.0, smoothstep(0.1, 1.0, ao));
	c *= a;
	c = mix(c, vec3(0.015,0.012,0.01), inst.x*0.93);
	rough = mix(rough, 0.95, inst.x);
	c = mix(c, c*0.62, inst.z*step(0.5, fract(sin(dot(floor(lp*5.0),vec3(12.9,78.2,37.7)))*4375.5)));
	EMISSION += vec3(1.0,0.28,0.05)*inst.y*(0.7+0.5*d);
	ALBEDO = c; ROUGHNESS = rough; METALLIC = metal*(1.0-inst.x); SPECULAR = spec; AO = a; AO_LIGHT_AFFECT = 0.25;
}
