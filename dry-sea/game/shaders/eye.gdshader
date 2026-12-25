shader_type spatial;
uniform vec3 iris = vec3(0.10, 0.06, 0.035); uniform float deep = 0.0;
void fragment() { float r = COLOR.b; vec3 w = mix(vec3(0.46, 0.42, 0.385), vec3(0.12, 0.13, 0.13), deep); vec3 c = mix(iris, w, smoothstep(0.42, 0.50, r)); c = mix(vec3(0.01), c, smoothstep(0.16, 0.22, r)); ALBEDO = c; ROUGHNESS = 0.12; SPECULAR = 0.6; }
