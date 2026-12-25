shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
// 石与珊瑚：世界坐标三向贴图，顶面积盐，水线以下发暗
uniform sampler2DArray ga : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray gn : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float layer = 3.0; uniform float scale = 0.14; uniform vec3 tint = vec3(1.0); uniform float saltiness = 0.8; uniform float strata = 1.0;
global uniform float water_y;
varying vec3 wp; varying vec3 wn; varying float hh;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); hh = VERTEX.y; }
void fragment() {
	vec3 b = pow(abs(normalize(wn)), vec3(5.0)); b /= b.x + b.y + b.z; vec3 q = wp * scale;
	vec4 a = texture(ga, vec3(q.zy, layer)) * b.x + texture(ga, vec3(q.xz, layer)) * b.y + texture(ga, vec3(q.xy, layer)) * b.z;
	vec4 nx = texture(gn, vec3(q.zy, layer)), ny = texture(gn, vec3(q.xz, layer)), nz = texture(gn, vec3(q.xy, layer));
	vec3 N = normalize(wn); vec3 d = vec3(0.0, nx.y - 0.5, nx.x - 0.5) * b.x + vec3(ny.x - 0.5, 0.0, ny.y - 0.5) * b.y + vec3(nz.x - 0.5, nz.y - 0.5, 0.0) * b.z;
	vec3 c = a.rgb * tint; c *= mix(1.0, 0.72 + 0.5 * vn(vec2(wp.y * 0.9 + vn(wp.xz * 0.15) * 2.0, 1.0)), strata); c *= 0.8 + 0.4 * vn(wp.xz * 0.12 + wp.y * 0.1);
	float s = smoothstep(0.35, 0.85, N.y + (a.a - 0.5) * 0.5) * saltiness; s = max(s, smoothstep(2.2, 0.0, hh + (a.a - 0.5) * 2.0) * 0.4 * saltiness);
	c = mix(c, vec3(0.66, 0.64, 0.585) * (0.75 + 0.4 * a.a), s); float wet = smoothstep(water_y + 0.7, water_y, wp.y); c *= 1.0 - 0.45 * wet;
	ALBEDO = c; ROUGHNESS = mix(0.92, 0.35, wet); SPECULAR = 0.3; AO = mix(0.6, 1.0, a.a); AO_LIGHT_AFFECT = 0.4;
	NORMAL = normalize((VIEW_MATRIX * vec4(normalize(N + d * 1.7), 0.0)).xyz);
}
