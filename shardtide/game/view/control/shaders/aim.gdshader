// 技能瞄准：射程圈、落点圆盘、扇形。实例数据：x 样式（0 射程圈，1 圆盘，2 扇形），y 半角，z 朝向，w 备用。
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled, world_vertex_coords;
uniform sampler2D height_tex : filter_linear, repeat_disable, hint_default_black;
uniform vec2 map_size = vec2(128.0); uniform float water = -10.0; uniform float now = 0.0; uniform float mpp = 0.03;
varying flat vec4 cd; varying flat float R; varying vec2 lp;
void vertex() {
	cd = INSTANCE_CUSTOM; R = length(MODEL_MATRIX[0].xyz); vec2 v = VERTEX.xz - MODEL_MATRIX[3].xz; v *= 1.0 + 0.25 / max(R, 0.1); lp = v; VERTEX.xz = MODEL_MATRIX[3].xz + v;
	VERTEX.y = max(textureLod(height_tex, VERTEX.xz / map_size, 0.0).r, water) + 0.05; VERTEX += normalize(CAMERA_POSITION_WORLD - VERTEX) * 0.2;
}
float ln(float d, float w, float fw) { return 1.0 - smoothstep(w * 0.5 - fw * 0.6, w * 0.5 + fw * 0.6, abs(d)); }
void fragment() {
	float r = length(lp); float fw = max(1e-4, 0.5 * (length(dFdx(lp)) + length(dFdy(lp)))); float w = max(0.07, 2.0 * fw); int st = int(cd.x + 0.5); float d = r - R; float core, fil = 0.0;
	if (st == 0) { float an = atan(lp.y, lp.x); float z = abs(fract(an * R * 0.45 / 3.14159 * 1.0 + now * 0.25) - 0.5); core = ln(d, w, fw) * mix(0.55, 1.0, smoothstep(0.12, 0.16, z)); fil = smoothstep(R * 0.80, R, r) * step(r, R) * 0.16; }
	else if (st == 1) { core = max(ln(d, w * 1.2, fw), ln(r - R * (0.35 + 0.6 * fract(now * 0.8)), w * 0.6, fw) * 0.4 * (1.0 - fract(now * 0.8))); fil = step(r, R) * (0.12 + 0.16 * smoothstep(R * 0.2, R, r)); }
	else { float an = atan(lp.y, lp.x) - cd.z; an = abs(mod(an + 3.14159265, 6.2831853) - 3.14159265); float e = (an - cd.y) * r; float in_ = step(an, cd.y) * step(r, R); core = max(ln(d, w * 1.2, fw) * step(an, cd.y), ln(e, w * 1.2, fw) * step(r, R)); float s = fract(r / 1.6 - now * 1.2); fil = in_ * (0.14 + 0.20 * smoothstep(0.7, 1.0, s)); }
	float halo = ln(d, w * 2.4, fw * 1.5) * (st == 2 ? 0.0 : 0.4); float al = max(max(core, fil), halo); ALBEDO = mix(vec3(0.012), COLOR.rgb, clamp((core + fil) / max(al, 1e-3), 0.0, 1.0)); ALPHA = al * COLOR.a;
}
