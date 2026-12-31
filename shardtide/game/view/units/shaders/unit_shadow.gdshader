// Shadow-only proxy: the same posing, no paint. Used by one extra MultiMesh per model.
shader_type spatial;
render_mode cull_disabled, unshaded;
uniform sampler2D vat : filter_nearest, repeat_disable;
uniform sampler3D pottery_noise : filter_linear_mipmap, repeat_enable, hint_default_white;
uniform float model_top = 1.8;
varying flat vec2 v_s; varying vec3 v_rest;
void vertex() {
	int p = int(UV.x + .5) * 3; int za = int(INSTANCE_CUSTOM.z + .5); float bl = float(za & 127) / 127.; float row = INSTANCE_CUSTOM.x; if (bl > .5) row = INSTANCE_CUSTOM.y; int r = int(row + .5);
	vec4 h = vec4(VERTEX, 1.); v_rest = VERTEX; v_s = vec2(COLOR.x, float((int(INSTANCE_CUSTOM.w + .5) >> 13) & 255) / 255.);
	VERTEX = vec3(dot(texelFetch(vat, ivec2(p, r), 0), h), dot(texelFetch(vat, ivec2(p + 1, r), 0), h), dot(texelFetch(vat, ivec2(p + 2, r), 0), h));
	VERTEX += NORMAL * clamp((.045 - UV.y) * .5, 0., .02);
}
void fragment() {
	if (v_s.x < .999) { float wob = (texture(pottery_noise, v_rest * .32 + v_s.y).r - .5) * model_top * .13; if (v_s.x * 1.32 * (model_top * 1.1) - v_rest.y + wob < 0.) discard; }
	ALBEDO = vec3(0.);
}
