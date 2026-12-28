// 命令路线：贴着地面的流动虚线。实例数据：xy 终点，z 流速，w 起点处的累计长度。
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled, world_vertex_coords;
uniform sampler2D height_tex : filter_linear, repeat_disable, hint_default_black;
uniform vec2 map_size = vec2(128.0); uniform float water = -10.0; uniform float now = 0.0; uniform float mpp = 0.03;
varying float along; varying float side; varying flat float flow; varying flat float wid;
void vertex() {
	vec3 a = MODEL_MATRIX[3].xyz; vec2 b = INSTANCE_CUSTOM.xy; vec2 d = b - a.xz; float len = max(length(d), 0.001); d /= len; float t = VERTEX.x - a.x; side = (VERTEX.z - a.z) * 2.0;
	wid = max(0.09, 3.0 * mpp); vec2 p = a.xz + d * (t * len) + vec2(-d.y, d.x) * side * wid * 1.6; along = t * len + INSTANCE_CUSTOM.w; flow = INSTANCE_CUSTOM.z;
	VERTEX = vec3(p.x, max(textureLod(height_tex, p / map_size, 0.0).r, water) + 0.07, p.y); VERTEX += normalize(CAMERA_POSITION_WORLD - VERTEX) * 0.3;
}
void fragment() {
	float x = abs(side) * wid * 1.6; float fw = max(fwidth(side) * wid * 1.6, 1e-4); float per = max(1.1, wid * 9.0); float z = abs(fract((along - now * flow) / per) - 0.5) * per; float fl = max(fwidth(along), 1e-4);
	float dash = 1.0 - smoothstep(per * 0.30 - fl, per * 0.30 + fl, z); float core = (1.0 - smoothstep(wid * 0.5 - fw, wid * 0.5 + fw, x)) * dash; float halo = (1.0 - smoothstep(wid * 0.9, wid * 1.6, x)) * 0.35;
	float al = max(core, halo); ALBEDO = mix(vec3(0.012), COLOR.rgb, core / max(al, 1e-3)); ALPHA = al * COLOR.a;
}
