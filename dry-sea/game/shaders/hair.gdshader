shader_type spatial;
render_mode cull_disabled, diffuse_burley;
uniform vec3 hair = vec3(0.06, 0.05, 0.045); uniform float grey = 0.0;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void fragment() { float s = vn(UV * vec2(700.0, 26.0)) * 0.6 + vn(UV * vec2(240.0, 12.0)) * 0.4; if (COLOR.b > 0.5 && s < COLOR.b * 0.62) discard; vec3 c = mix(hair, vec3(0.24, 0.23, 0.21), grey * smoothstep(0.35, 0.65, s)); ALBEDO = c * (0.45 + 1.1 * s) * mix(0.5, 1.0, COLOR.g); ROUGHNESS = 0.55 + 0.25 * s; SPECULAR = 0.4; }
