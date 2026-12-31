shader_type spatial;
// 弹丸：瓷珠、炭火、瓦矢、水团。INSTANCE_CUSTOM x 发光 y 光泽
varying flat vec4 cu; varying flat vec4 col;
void vertex() { cu = INSTANCE_CUSTOM; col = COLOR; }
void fragment() { float f = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0); ALBEDO = col.rgb; ROUGHNESS = 1.0 - cu.y; SPECULAR = 0.6; EMISSION = col.rgb * cu.x * (1.0 + 1.5 * f); }
