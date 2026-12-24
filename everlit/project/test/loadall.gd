extends Node
var g
func _ready()->void:
	for f in DirAccess.get_files_at("res://src"): if f.ends_with(".gd"): load("res://src/"+f)
	for f in DirAccess.get_files_at("res://test"): if f.ends_with(".gd"): load("res://test/"+f)
	get_tree().quit()
