// Contract between the batch renderer (63) and the glaze module (42). Whoever implements it provides:  void glaze_shade(in GlazeIn i, out GlazeOut o)
struct GlazeIn {
	vec3 rest_pos;      // metres, model space in rest pose: paint and cracks stay glued to the part
	vec3 rest_nrm;      // rest pose normal
	vec4 paint;         // ceramic_kit COLOR_0: r ambient occlusion, g team mask, b material id / 8, a glaze pooling
	float part;         // part index
	vec3 team;          // linear team colour
	float hp;           // 0..1
	float gild;         // 0..3 golden seams
	float heat;         // 0..1 residual kiln heat
	float wet;          // 0..1
	float flash;        // 0..1 hit flash
	float seed;         // 0..1 per instance
	float raw;          // 0 = fired glaze, 1 = wet unfired clay (construction)
	float ndv;          // saturate(dot(N, V))
	float px;           // metres covered by one pixel: fade detail that would shimmer
	float size;         // model height, for crack scale
};
struct GlazeOut {
	vec3 albedo; float roughness; float metallic; float specular; float clearcoat; float clearcoat_roughness; vec3 emission; float ao;
	vec3 bump;          // object space gradient, subtracted from the normal
};
