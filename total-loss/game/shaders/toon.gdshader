shader_type spatial;
render_mode cull_back, diffuse_lambert, specular_disabled;
uniform vec4 col : source_color = vec4(1.0);
uniform sampler2D tex : source_color, filter_nearest_mipmap;
uniform bool use_tex = false;
uniform float gloss = 0.5;
uniform float emit = 0.0;
uniform float metal = 0.0;
instance uniform float flash = 0.0;
instance uniform vec4 tint : source_color = vec4(1.0);
void fragment(){
	vec4 c = col;
	if(use_tex) c *= texture(tex, UV);
	c.rgb *= tint.rgb;
	ALBEDO = mix(c.rgb, vec3(1.0), flash);
	ROUGHNESS = gloss; METALLIC = 0.0;
	EMISSION = c.rgb * emit + vec3(flash) * 1.5;
	SPECULAR = 0.0;
}
void light(){
	float v = clamp(dot(NORMAL, LIGHT), 0.0, 1.0) * ATTENUATION;
	float px = VIEWPORT_SIZE.y / 180.0;                       // 网点间距随分辨率走
	vec2 p = FRAGCOORD.xy / px;
	p = vec2(p.x + p.y, p.y - p.x) * 0.7071;
	float d = length(fract(p) - 0.5) * 1.414;                  // 0 到 1
	float lit = smoothstep(0.30, 0.34, v);
	float dots = 1.0 - smoothstep(0.0, 0.12, d - clamp((v - 0.05) / 0.30, 0.0, 1.0));
	dots *= smoothstep(0.03, 0.06, v);
	float hi = smoothstep(0.72, 0.76, v);
	float k = max(lit * 0.80, dots * 0.62) + hi * 0.24;
	DIFFUSE_LIGHT += LIGHT_COLOR * k * 0.3183;
	vec3 h = normalize(VIEW + LIGHT);
	float s = pow(max(dot(NORMAL, h), 0.0), mix(180.0, 12.0, gloss)) * ATTENUATION;
	SPECULAR_LIGHT += LIGHT_COLOR * smoothstep(0.45, 0.55, s) * (1.0 - gloss) * mix(0.55, 1.2, metal) * 0.3183;
}
