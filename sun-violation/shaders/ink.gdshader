shader_type spatial;
render_mode unshaded, cull_front, skip_vertex_transform;
uniform float width = 3.0;
uniform vec4 ink : source_color = vec4(0.05,0.03,0.08,1.0);
void vertex(){
	vec2 e = UV2 * 2.0 - 1.0;
	vec3 n = vec3(e.x, e.y, 1.0 - abs(e.x) - abs(e.y));
	float t = max(-n.z, 0.0);
	n.x += n.x >= 0.0 ? -t : t; n.y += n.y >= 0.0 ? -t : t;
	n = normalize(n);
	mat4 m = PROJECTION_MATRIX * VIEW_MATRIX * MODEL_MATRIX;
	vec4 cp = m * vec4(VERTEX, 1.0);
	vec4 cn = m * vec4(n, 0.0);
	vec2 dir = cn.xy * VIEWPORT_SIZE; float L = length(dir);
	dir = L > 1e-5 ? dir / L : vec2(0.0);
	float w = width * VIEWPORT_SIZE.y / 1080.0;
	cp.xy += dir * w / VIEWPORT_SIZE * 2.0 * cp.w * clamp(27.0 / cp.w, 0.35, 1.6);
	POSITION = cp;
}
void fragment(){ ALBEDO = ink.rgb; }
