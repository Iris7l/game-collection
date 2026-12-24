extends Node
## 存档：关卡星级、机关图纸、远行记录、设置
var d := {stars = {}, bp = {}, slots = {}, exp = {best = 0, run = null}, seen = {}, set = {sfx = 1.0, mus = .7, q = 2}, keys = {}, tot = {broken = 0, launch = 0}}
var path := "user://save.json"
func _ready() -> void:
	if FileAccess.file_exists(path):
		var j = JSON.parse_string(FileAccess.get_file_as_string(path))
		if j is Dictionary: for k in j: 
			if d.get(k) is Dictionary and j[k] is Dictionary: d[k].merge(j[k], true)
			else: d[k] = j[k]
	Sfx.vol_sfx = d.set.sfx; Sfx.vol_mus = d.set.mus
func save() -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(d))
func stars(id: String) -> int: return int(d.stars.get(id, 0))
func star_count(id: String) -> int:
	var s := stars(id); return (s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1)
func total() -> int:
	var n := 0
	for k in d.stars: n += star_count(k)
	return n
