class_name Store
# 存档：成绩、挑战章、设置、收集。1.0 的存档直接能用，缺的项按默认补上
static var d := {ver=2, lv={}, lvh={}, night={best=0, floors=0, runs=0}, daily={}, head="stock", seen={}, set={master=.9, music=.7, sfx=.9, shake=1., full=true, diff=1, gfx=2, mis=true, flash=1, cue=1, assist=0, big=false}, deaths=0, kills=0, last=0, nrun=null, tapes={}, ach={}, how={}, weap={}, enem={}, time=0., wage=0, perks={}, chal={}, mseen={}, nlog=[], gear=["w_cow", "b_std", "d_decoy"], asc=0, asc_now=0, binds={}, tut=false, zero=false, levels=[], hub=0}
const PATH := "user://save.json"
static func load_():
	if not FileAccess.file_exists(PATH): return
	var j = JSON.parse_string(FileAccess.get_file_as_string(PATH)); if not j is Dictionary: return
	for k in j:
		if not d.has(k): continue
		if d[k] is Dictionary and j[k] is Dictionary: d[k].merge(j[k], true)
		elif not d[k] is Dictionary: d[k] = j[k]
	if int(j.get("ver", 1)) < 2 and d.lv.size() >= 6: d.tut = true      # 旧存档才打了几关的，也让他先看一遍新的教学
	d.ver = 2
static func save():
	var f := FileAccess.open(PATH + ".tmp", FileAccess.WRITE); if f == null: return
	f.store_string(JSON.stringify(d)); f.close(); DirAccess.rename_absolute(PATH + ".tmp", PATH)
const GV := {"S": 5, "A": 4, "B": 3, "C": 2, "D": 1}
static func _pt(m: Dictionary) -> int:
	var n := 0
	for k in m: var q = m[k]; n += GV.get(q.get("g", ""), 0); for b in 3: if int(q.get("st", 0)) & (1 << b): n += 1
	return n
static func points() -> int: return _pt(d.lv) + _pt(d.lvh) + int(d.night.floors) / 3
static func unlocked(h: Dictionary) -> bool: return d.tapes.size() >= h.tape if h.has("tape") else points() >= h.need
static func open_lv(i: int, hard := false) -> bool:
	if hard: return d.lv.has("6-6") and d.lv.has(Campaign.LV[i].id)
	if i >= 36: return ch7() and (i == 36 or d.lv.has(Campaign.LV[i - 1].id))
	return i == 0 or d.lv.has(Campaign.LV[i - 1].id)
static func ch7() -> bool: return d.lv.has("6-6") and d.tapes.size() >= 18
static func add(m: String, k: String, n := 1): d[m][k] = int(d[m].get(k, 0)) + n
