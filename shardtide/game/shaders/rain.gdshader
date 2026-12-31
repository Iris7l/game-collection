shader_type canvas_item;
// 雨丝：三层远近不同的斜线，近处疏而长，远处密而短；再压一层极淡的水汽。
uniform float amount = 1.0; uniform float now = 0.0;
float h1(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float layer(vec2 uv, float n, float len, float speed, float slant, float seed) {
	uv.x += uv.y * slant; uv.x *= n; float col = floor(uv.x); float r = h1(vec2(col, seed)); float y = uv.y * len + now * speed * (0.8 + 0.4 * r) + r * 17.0; float cell = floor(y); float q = h1(vec2(col + 0.5, cell + seed));
	float fx = abs(fract(uv.x) - 0.5) * 2.0; float fy = fract(y); return step(0.62, q) * smoothstep(0.24, 0.0, fx) * smoothstep(0.0, 0.7, fy) * smoothstep(1.0, 0.9, fy) * (0.5 + 0.5 * r);
}
void fragment() {
	vec2 uv = SCREEN_UV; uv.x *= SCREEN_PIXEL_SIZE.y / SCREEN_PIXEL_SIZE.x; uv.y = -uv.y;
	float a = layer(uv, 210.0, 3.6, 5.6, 0.10, 1.0) * 0.16 + layer(uv, 130.0, 2.6, 5.0, 0.12, 7.0) * 0.17 + layer(uv, 70.0, 1.7, 4.4, 0.15, 13.0) * 0.14;
	COLOR = vec4(vec3(0.80, 0.87, 0.92), (a + 0.018) * amount);
}
