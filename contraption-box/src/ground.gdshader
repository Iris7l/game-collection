shader_type spatial;
uniform sampler2D tex : filter_linear_mipmap_anisotropic, repeat_enable;
void fragment(){
	vec3 t = texture(tex, UV*1.7).rgb; float l = dot(t, vec3(0.33));
	float l2 = dot(texture(tex, UV*0.43).rgb, vec3(0.33));
	vec3 c = pow(COLOR.rgb, vec3(2.2));
	ALBEDO = c * (0.55 + 0.75*l/0.35*0.5 + 0.35*l2/0.35*0.5);
	ROUGHNESS = 0.95; SPECULAR = 0.2;
}
