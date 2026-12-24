shader_type canvas_item;
// 移轴：画面上下虚化，做出微缩模型的景深；另加轻微暗角
uniform sampler2D scr : hint_screen_texture, filter_linear, repeat_disable;
uniform float focus = 0.52; uniform float band = 0.24; uniform float amount = 1.0; uniform float flash = 0.0; uniform vec4 fcol : source_color = vec4(1.0);
void fragment(){
	vec2 uv = SCREEN_UV; float d = max(0.0, abs(uv.y - focus) - band); float r = min(d * 14.0, 4.2) * amount;
	vec3 c = texture(scr, uv).rgb;
	if (r > 0.3) {
		vec2 px = SCREEN_PIXEL_SIZE * r; vec3 s = c; float w = 1.0;
		for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996; float q = sqrt((float(i) + 0.5) / 16.0) * 1.5; vec3 t = texture(scr, uv + vec2(cos(a), sin(a)) * q * px).rgb; float k = 1.0 + dot(t, vec3(0.33)) * 1.6; s += t * k; w += k; }
		c = s / w;
	}
	vec2 v = uv - 0.5; c *= 1.0 - dot(v, v) * 0.42 * amount;
	COLOR = vec4(mix(c, fcol.rgb, flash), 1.0);
}
