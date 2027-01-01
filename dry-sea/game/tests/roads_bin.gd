extends Node
## 把 tools/roads.py 量好的路网转成引擎直接读的二进制
func _ready() -> void:
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("/tmp/claude-0/s/054929613457/scratchpad/w/roads.json")); var at := PackedVector3Array(); for v in j.at: at.append(Vector3(v[0], v[1], v[2]))
	var a := PackedInt32Array(); var b := PackedInt32Array(); var c := PackedFloat32Array(); for l in j.l: a.append(int(l[0])); b.append(int(l[1])); c.append(l[2])
	var f := FileAccess.open("res://data/roads.bin", FileAccess.WRITE); f.store_buffer(var_to_bytes({"id": PackedInt32Array(j.id), "at": at, "a": a, "b": b, "cost": c})); f.close(); print("路网 ", f != null, " ", at.size()); get_tree().quit()
