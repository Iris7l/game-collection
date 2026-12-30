shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled, shadows_disabled;
uniform sampler2D dt : hint_depth_texture, filter_nearest;
uniform sampler2D nt : hint_normal_roughness_texture, filter_nearest;
uniform float width = 1.5;
uniform vec3 ink : source_color = vec3(0.05,0.03,0.10);
void vertex(){ POSITION = vec4(VERTEX.xy * 2.0, 1.0, 1.0); }
float lin(vec2 uv, mat4 ip){ vec4 v = ip * vec4(uv * 2.0 - 1.0, textureLod(dt, uv, 0.0).r, 1.0); return -v.z / v.w; }
vec3 nr(vec2 uv){ return textureLod(nt, uv, 0.0).xyz * 2.0 - 1.0; }
void fragment(){
	vec2 e = width * VIEWPORT_SIZE.y / 1080.0 / VIEWPORT_SIZE;
	vec2 u = SCREEN_UV;
	float c = lin(u, INV_PROJECTION_MATRIX);
	float a = lin(u + vec2(e.x, 0.0), INV_PROJECTION_MATRIX), b = lin(u - vec2(e.x, 0.0), INV_PROJECTION_MATRIX);
	float f = lin(u + vec2(0.0, e.y), INV_PROJECTION_MATRIX), g = lin(u - vec2(0.0, e.y), INV_PROJECTION_MATRIX);
	float dd = max(abs(a + b - 2.0 * c), abs(f + g - 2.0 * c));
	vec3 n = nr(u);
	float nd = max(length(nr(u + vec2(e.x, 0.0)) - n), length(nr(u + vec2(0.0, e.y)) - n));
	float k = max(smoothstep(0.06, 0.12, dd), smoothstep(0.75, 1.05, nd) * 0.85);
	ALBEDO = ink; ALPHA = k;
}
