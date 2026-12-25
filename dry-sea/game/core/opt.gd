extends Node
## 设置，随时写盘
var v := {"字号": 1.0, "震动": 1.0, "贴边": 0.0, "声音": 0.8, "音乐": 0.6, "战斗降速": 1.0, "提示": 1.0, "血": 1.0, "画质": 1.0, "看过": {}}
func _ready() -> void:
	var f := FileAccess.open("user://options.dat", FileAccess.READ)
	if f:
		var d = f.get_var()
		if d is Dictionary: v.merge(d, true)
	apply()
func put(k: String, x: Variant) -> void:
	v[k] = x
	apply()
	var f := FileAccess.open("user://options.dat", FileAccess.WRITE)
	if f: f.store_var(v)
func apply() -> void: AudioServer.set_bus_volume_db(0, linear_to_db(clampf(v["声音"], 0.0001, 1.0)))
