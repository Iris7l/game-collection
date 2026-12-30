class_name Mats
# 把导入模型的材质统一换成波普漫画材质
static var cache := {}
static var toon: Shader = preload("res://shaders/toon.gdshader")
static func conv(m: Material) -> ShaderMaterial:
	var key = m
	if cache.has(key): return cache[key]
	var s := ShaderMaterial.new(); s.shader = toon
	if m is BaseMaterial3D:
		s.set_shader_parameter("col", m.albedo_color); s.set_shader_parameter("gloss", clampf(m.roughness, .05, 1.)); s.set_shader_parameter("metal", m.metallic)
		if m.albedo_texture: s.set_shader_parameter("tex", m.albedo_texture); s.set_shader_parameter("use_tex", true)
		if m.emission_enabled: s.set_shader_parameter("emit", m.emission_energy_multiplier)
	cache[key] = s; return s
static func flat(c: Color, gloss := .6, emit := 0.) -> ShaderMaterial:
	var key := "%s|%.2f|%.2f" % [c.to_html(), gloss, emit]
	if cache.has(key): return cache[key]
	var s := ShaderMaterial.new(); s.shader = toon
	s.set_shader_parameter("col", c); s.set_shader_parameter("gloss", gloss); s.set_shader_parameter("emit", emit)
	cache[key] = s; return s
static func apply(n: Node) -> Node:
	if n is MeshInstance3D and n.mesh:
		for i in n.mesh.get_surface_count():
			var m = n.get_active_material(i)
			if m and not (m is ShaderMaterial): n.set_surface_override_material(i, conv(m))
	for c in n.get_children(): apply(c)
	return n
