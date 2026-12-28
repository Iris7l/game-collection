// 建筑虚影：边缘亮、中间透，像还没上釉的坯。
shader_type spatial;
render_mode blend_mix, depth_draw_always, cull_back, shadows_disabled, unshaded;
uniform vec4 tint : source_color = vec4(0.6, 0.95, 0.75, 1.0); uniform float now = 0.0;
varying float wy;
void vertex() { wy = (MODEL_MATRIX * vec4(VERTEX, 1.0)).y; }
void fragment() { float f = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 1.6); float l = 0.5 + 0.5 * dot(NORMAL, normalize((VIEW_MATRIX * vec4(-0.5, 0.8, 0.3, 0.0)).xyz)); float s = smoothstep(0.86, 1.0, sin(wy * 9.0 - now * 2.0)); ALBEDO = tint.rgb * (0.35 + 0.65 * l) + f * 0.25; ALPHA = clamp(0.42 + f * 0.45 + s * 0.10, 0.0, 0.92); }
