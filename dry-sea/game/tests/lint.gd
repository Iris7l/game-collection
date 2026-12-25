extends Node
func _ready() -> void:
	for d in ["core", "actors", "world", "ui", "."]: for f in DirAccess.get_files_at("res://" + d): if f.ends_with(".gd"): print("## ", d, "/", f); load("res://%s/%s" % [d, f])
	get_tree().quit()
