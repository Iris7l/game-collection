extends "res://tests/arc.gd"
func _ready() -> void:
	var g := Look.gear if Look.gear else null
	Look.prepare()
	for n in ["砍刀", "短刃", "长柄", "重锤", "弩"]: print(n, " ", (Look.gear.find_child(n, true, false) as MeshInstance3D).mesh.get_aabb())
	get_tree().quit()
