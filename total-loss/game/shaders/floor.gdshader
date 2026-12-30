shader_type spatial;
render_mode cull_back, diffuse_lambert, specular_disabled;
uniform int kind = 0;
uniform vec4 a : source_color = vec4(0.2,0.6,0.6,1.0);
uniform vec4 b : source_color = vec4(0.1,0.4,0.5,1.0);
uniform vec4 c : source_color = vec4(1.0,0.8,0.1,1.0);
varying vec2 wp;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX,1.0)).xz; }
float line(float v, float w){ float f = abs(fract(v - 0.5) - 0.5); float aa = fwidth(v) * 0.8; return 1.0 - smoothstep(w - aa, w + aa, f); }
void fragment(){
	vec3 col = a.rgb; vec2 p = wp; float aa = fwidth(p.x) * 1.2;
	if(kind == 0){ // 小方砖
		vec2 i = floor(p * 2.0); col = mix(a.rgb, b.rgb, mod(i.x + i.y, 2.0)); 
	} else if(kind == 1){ // 大方砖加缝
		col = mix(a.rgb, b.rgb, max(line(p.x, 0.022), line(p.y, 0.022))); col = mix(col, b.rgb, step(0.93, h2(floor(p))) * 0.5);
	} else if(kind == 2){ // 木地板
		float r = floor(p.y * 3.0); float o = h2(vec2(r, 3.0)) * 4.0; vec2 q = vec2(p.x * 0.5 + o, p.y * 3.0);
		col = mix(a.rgb, b.rgb, h2(vec2(floor(q.x), r)) * 0.75); col = mix(col, b.rgb * 0.55, max(line(q.y, 0.04), line(q.x, 0.012)));
	} else if(kind == 3){ // 孟菲斯花地毯
		vec2 g = p * 0.8; vec2 i = floor(g); vec2 f = fract(g) - 0.5; float r = h2(i); float t = h2(i + 7.0) * 6.28; f += (vec2(h2(i + 3.0), h2(i + 5.0)) - 0.5) * 0.3; f = mat2(vec2(cos(t), sin(t)), vec2(-sin(t), cos(t))) * f; float d;
		if(r < 0.25) d = length(f) - 0.17; else if(r < 0.45) d = max(abs(f.x) * 0.87 + f.y * 0.5, -f.y) - 0.13; else if(r < 0.7) d = abs(f.y - 0.07 * sin(f.x * 22.0)) - 0.035 + step(0.3, abs(f.x)); else if(r < 0.85) d = abs(length(f) - 0.15) - 0.035; else d = 1.0;
		col = mix(mix(b.rgb, c.rgb, step(0.5, h2(i + 11.0))), a.rgb, smoothstep(-0.012, 0.012, d));
	} else if(kind == 4){ // 水泥，斑点和裂纹
		vec2 i = floor(p * 5.0); col = mix(a.rgb, b.rgb, step(0.94, h2(i)) * 0.6); col = mix(col, b.rgb, line(p.x / 4.0, 0.006)); col = mix(col, b.rgb, line(p.y / 4.0, 0.006));
	} else if(kind == 5){ // 斜条纹
		col = mix(a.rgb, b.rgb, step(0.5, fract((p.x + p.y) * 0.5)));
	} else if(kind == 6){ // 草地
		vec2 i = floor(p * 4.0); float r = h2(i); vec2 f = fract(p * 4.0) - 0.5; col = mix(a.rgb, b.rgb, step(0.8, r) * step(abs(f.x), 0.12) * step(abs(f.y), 0.35)); col = mix(col, c.rgb, step(0.985, r) * step(length(f), 0.2));
	} else if(kind == 7){ // 柏油路
		col = mix(a.rgb, b.rgb, step(0.9, h2(floor(p * 8.0))) * 0.5); 
	} else if(kind == 8){ // 大波点
		vec2 g = p * 1.1; float o = mod(floor(g.y), 2.0) * 0.5; vec2 f = fract(vec2(g.x + o, g.y)) - 0.5; col = mix(b.rgb, a.rgb, smoothstep(0.24, 0.255, length(f)));
	} else if(kind == 9){ // 人字地砖
		vec2 g = p * 1.6; float s = abs(fract(g.x) - 0.5) * 2.0; col = mix(a.rgb, b.rgb, step(0.5, fract(g.y + s * 0.5)));
	} else if(kind == 10){ // 菱形赌场地毯
		vec2 g = p * 0.7; vec2 f = abs(fract(g) - 0.5); float d = f.x + f.y; col = mix(a.rgb, b.rgb, step(d, 0.36)); col = mix(col, c.rgb, step(abs(d - 0.36), 0.025)); col = mix(col, c.rgb, step(length(f), 0.09));
	}
	ALBEDO = col; ROUGHNESS = 0.9; SPECULAR = 0.0;
}
void light(){
	float v = clamp(dot(NORMAL, LIGHT), 0.0, 1.0) * ATTENUATION;
	float px = VIEWPORT_SIZE.y / 180.0; vec2 q = FRAGCOORD.xy / px; q = vec2(q.x + q.y, q.y - q.x) * 0.7071;
	float d = length(fract(q) - 0.5) * 1.414;
	float lit = smoothstep(0.30, 0.34, v); float dots = (1.0 - smoothstep(0.0, 0.12, d - clamp((v - 0.05) / 0.30, 0.0, 1.0))) * smoothstep(0.03, 0.06, v);
	DIFFUSE_LIGHT += LIGHT_COLOR * max(lit * 0.86, dots * 0.66) * 0.3183;
}
