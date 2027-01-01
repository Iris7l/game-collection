class_name Mats
## 材质按名字统一发放。模型文件里只写名字，外观全在这里定。
static var cache := {}
const DEF := {
	"hull": {"layer": 0, "layer2": 1, "scale": 0.16, "streak": 1.0, "metal": 0.25, "salt": 0.75}, "painted": {"layer": 0, "layer2": 1, "scale": 0.3, "streak": 0.7, "metal": 0.2, "tint": Color(1.25, 1.22, 1.12)},
	"plate": {"layer": 5, "layer2": 2, "scale": 0.3, "metal": 0.3}, "rust": {"layer": 2, "scale": 0.35, "metal": 0.2, "salt": 0.45}, "corrugated": {"layer": 3, "scale": 0.45, "metal": 0.25},
	"plank": {"layer": 4, "scale": 0.45, "salt": 0.7}, "darkwood": {"layer": 6, "scale": 0.5}, "plaster": {"layer": 7, "scale": 0.3, "salt": 0.5}, "rope": {"layer": 4, "scale": 2.0, "tint": Color(1.2, 1.1, 0.9)},
	"stone": {"layer": 7, "scale": 0.9, "tint": Color(0.62, 0.57, 0.50), "salt": 0.25}, "clay": {"layer": 7, "scale": 0.8, "tint": Color(0.72, 0.43, 0.28), "salt": 0.1}, "hide": {"layer": 7, "scale": 1.4, "tint": Color(0.60, 0.50, 0.38), "salt": 0.0},
	"char": {"layer": 6, "scale": 1.2, "tint": Color(0.22, 0.20, 0.19), "salt": 0.0}, "ash": {"layer": 7, "scale": 1.5, "tint": Color(0.42, 0.41, 0.40), "salt": 0.0},
	"reef": {"layer": 7, "scale": 0.7, "tint": Color(1.12, 0.84, 0.68), "salt": 0.45}, "slate": {"layer": 7, "scale": 0.6, "tint": Color(0.56, 0.61, 0.65), "salt": 0.45}, "lime": {"layer": 7, "scale": 0.5, "tint": Color(1.26, 1.24, 1.16), "salt": 0.2}, "shell": {"layer": 7, "scale": 0.35, "tint": Color(1.30, 1.10, 0.95), "salt": 0.15}, "thatch": {"layer": 4, "scale": 1.5, "tint": Color(1.12, 1.10, 0.56), "salt": 0.3}, "bronze": {"layer": 2, "scale": 0.4, "tint": Color(0.80, 1.55, 1.70), "metal": 0.3, "salt": 0.5},
	"dead": {"layer": 4, "scale": 1.0, "tint": Color(0.95, 0.93, 0.92), "salt": 0.7}, "dark": {"layer": 6, "scale": 0.5, "tint": Color(0.16, 0.16, 0.17), "salt": 0.1}}
static func get_mat(n: String) -> Material:
	if cache.has(n): return cache[n]
	var m: Material
	if n.begins_with("canvas"):
		m = ShaderMaterial.new(); m.shader = load("res://shaders/cloth.gdshader")
		m.set_shader_parameter("col", {"canvas": Color(0.60, 0.53, 0.42), "canvas_teal": Color(0.27, 0.37, 0.36), "canvas_red": Color(0.42, 0.17, 0.11), "canvas_white": Color(0.74, 0.71, 0.63), "canvas_blue": Color(0.17, 0.25, 0.36)}[n])
	elif n in ["salt", "saltpan", "dirt", "plant", "eye_black", "kelp"]:
		m = StandardMaterial3D.new(); m.albedo_color = {"salt": Color(0.80, 0.78, 0.73), "saltpan": Color(0.55, 0.60, 0.58), "dirt": Color(0.26, 0.21, 0.165), "plant": Color(0.33, 0.35, 0.20), "eye_black": Color(0.02, 0.02, 0.02), "kelp": Color(0.36, 0.33, 0.17)}[n]; m.roughness = 0.12 if n in ["saltpan", "eye_black"] else 0.9
		if n == "kelp": m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.backlight_enabled = true; m.backlight = Color(0.16, 0.15, 0.05)
	elif n in ["rock", "coral", "sulfur", "nodule", "shellrock", "nodrock"]: m = Region.rock_mat(n)
	elif n == "glow_sea":
		m = StandardMaterial3D.new(); m.albedo_color = Color(0.10, 0.26, 0.24); m.roughness = 0.15; m.emission_enabled = true; m.emission = Color(0.25, 0.95, 0.80); m.emission_energy_multiplier = 0.4
	elif n == "glow":
		m = StandardMaterial3D.new(); m.albedo_color = Color(0.12, 0.09, 0.06); m.emission_enabled = true; m.emission = Color(1.0, 0.55, 0.22); m.emission_energy_multiplier = 0.25
	else:
		var d: Dictionary = DEF.get(n, DEF.plate)
		m = ShaderMaterial.new(); m.shader = load("res://shaders/build.gdshader")
		m.set_shader_parameter("ba", load("res://tex/build_a.webp")); m.set_shader_parameter("bn", load("res://tex/build_n.webp"))
		for k in d: m.set_shader_parameter(k, Vector3(d[k].r, d[k].g, d[k].b) if d[k] is Color else float(d[k]))
	cache[n] = m
	return m
static func apply(n: Node) -> void:
	if n is MeshInstance3D and n.mesh:
		for i in n.mesh.get_surface_count():
			var sm: Material = n.mesh.surface_get_material(i)
			if sm: n.set_surface_override_material(i, get_mat(sm.resource_name))
	for c in n.get_children(): apply(c)
