extends Node
# 存档、属性推导、功法生成、场景流转
signal changed
const PATH := "user://save_%d.json"
var S := {}          # 当前存档
var slot := 0
var opt := {"music": .7, "sfx": .85, "shake": 1.0, "diff": 1, "full": false, "dmgnum": true}
var run = null       # 当前历练（不为空即在途中）
var main: Node

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	var c := FileAccess.open("user://opt.json", FileAccess.READ)
	if c:
		var d = JSON.parse_string(c.get_as_text())
		if d is Dictionary: opt.merge(d, true)
	_input_map()

func save_opt() -> void:
	FileAccess.open("user://opt.json", FileAccess.WRITE).store_string(JSON.stringify(opt))

func _input_map() -> void:
	var K := {"up": [KEY_W, KEY_UP], "down": [KEY_S, KEY_DOWN], "left": [KEY_A, KEY_LEFT], "right": [KEY_D, KEY_RIGHT], "dash": [KEY_SPACE, KEY_SHIFT], "s1": [KEY_Q], "s2": [KEY_E], "s3": [KEY_R], "ult": [KEY_F], "pill": [KEY_C], "use": [KEY_E, KEY_ENTER], "pause": [KEY_ESCAPE], "bag": [KEY_TAB, KEY_B], "skip": [KEY_SPACE, KEY_ENTER], "ally": [KEY_G]}
	var J := {"dash": JOY_BUTTON_B, "s1": JOY_BUTTON_Y, "s2": JOY_BUTTON_RIGHT_SHOULDER, "pill": JOY_BUTTON_DPAD_UP, "use": JOY_BUTTON_A, "pause": JOY_BUTTON_START, "bag": JOY_BUTTON_BACK, "atk": JOY_BUTTON_X, "guard": JOY_BUTTON_LEFT_SHOULDER, "skip": JOY_BUTTON_A, "ally": JOY_BUTTON_DPAD_DOWN}
	var A := {"left": [JOY_AXIS_LEFT_X, -1.0], "right": [JOY_AXIS_LEFT_X, 1.0], "up": [JOY_AXIS_LEFT_Y, -1.0], "down": [JOY_AXIS_LEFT_Y, 1.0], "s3": [JOY_AXIS_TRIGGER_RIGHT, 1.0], "ult": [JOY_AXIS_TRIGGER_LEFT, 1.0], "aim_l": [JOY_AXIS_RIGHT_X, -1.0], "aim_r": [JOY_AXIS_RIGHT_X, 1.0], "aim_u": [JOY_AXIS_RIGHT_Y, -1.0], "aim_d": [JOY_AXIS_RIGHT_Y, 1.0]}
	var M := {"atk": MOUSE_BUTTON_LEFT, "guard": MOUSE_BUTTON_RIGHT}
	for n in K.keys() + J.keys() + A.keys() + M.keys():
		if not InputMap.has_action(n): InputMap.add_action(n, .3)
	for n in K:
		for k in K[n]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(n, e)
	for n in J:
		var e := InputEventJoypadButton.new(); e.button_index = J[n]; InputMap.action_add_event(n, e)
	for n in A:
		var e := InputEventJoypadMotion.new(); e.axis = A[n][0]; e.axis_value = A[n][1]; InputMap.action_add_event(n, e)
	for n in M:
		var e := InputEventMouseButton.new(); e.button_index = M[n]; InputMap.action_add_event(n, e)

# ---------- 存档 ----------
func new_game(s: int, sex: String) -> void:
	slot = s
	S = {"v": 1, "sex": sex, "name": "沈砚" if sex == "m" else "沈知微", "gen": 1, "L": 0, "exp": 0, "age": 18.0, "life_bonus": 0.0, "stones": 60,
		"herbs": {"jin": 1, "mu": 3, "shui": 2, "huo": 1, "tu": 2}, "pills": {"huiyuan": 2, "juqi": 0, "yanshou": 0, "pozhang": 0, "cuiti": 0},
		"mats": {"1": 0, "2": 0, "3": 0, "4": 0}, "arts": [], "uid": 1, "sword": -1, "skills": [-1, -1, -1], "hearts": [-1, -1, -1], "talents": [], "grades": [], "cuiti": 0, "yanshou_n": 0,
		"yin": [], "flags": {}, "seen": [], "love": {"master": 0, "suwenhe": 0, "peizhao": 0}, "tower": 0, "runs": 0, "kills": 0, "deaths": 0, "time": 0.0, "legacy": {"atk": 0, "hp": 0, "exp": 0}, "forebears": [], "talked": {}, "ending": [], "month": 0}
	var a := make_art("sword", "qingya", 0); S.sword = a.uid
	var b := make_art("skill", "luohua", 0); S.skills[0] = b.uid
	var c := make_art("heart", "tuna", 0); S.hearts[0] = c.uid
	run = null; save()

func save() -> void:
	if S.is_empty(): return
	S.date = Time.get_datetime_string_from_system(false, true)
	var f := FileAccess.open(PATH % slot, FileAccess.WRITE)
	if f: f.store_string(JSON.stringify({"S": S, "run": run}))

func peek(s: int):
	if not FileAccess.file_exists(PATH % s): return null
	var d = JSON.parse_string(FileAccess.open(PATH % s, FileAccess.READ).get_as_text())
	return d if d is Dictionary and d.has("S") else null

func load_game(s: int) -> bool:
	var d = peek(s)
	if d == null: return false
	slot = s; S = _fix(d.S); run = _fix(d.run) if d.run else null
	return true

func _fix(v):   # JSON 数字还原为整数
	if v is float and v == floorf(v) and absf(v) < 1e9: return int(v)
	if v is Dictionary:
		for k in v: v[k] = _fix(v[k])
	elif v is Array:
		for i in v.size(): v[i] = _fix(v[i])
	return v

func erase(s: int) -> void:
	if FileAccess.file_exists(PATH % s): DirAccess.remove_absolute(ProjectSettings.globalize_path(PATH % s))

func flag(k: String) -> bool: return S.flags.get(k, false)
func has_t(k: String) -> bool: return k in S.talents

# ---------- 功法 ----------
func make_art(kind: String, id: String, rar: int) -> Dictionary:
	var a := {"uid": S.uid, "k": kind, "id": id, "r": rar, "af": [], "w": ""}
	S.uid += 1
	reroll(a); S.arts.append(a)
	return a

func reroll(a: Dictionary) -> void:
	a.af = []
	var pool: Array = Data.AFFIX.keys(); pool.shuffle()
	for i in a.r:
		var k: String = pool[i]; var d: Array = Data.AFFIX[k]
		a.af.append([k, int(round(randf_range(d[1], d[2]) * (1.0 + .12 * a.r)))])
	a.w = Data.WONDER.keys().pick_random() if a.k == "skill" and (a.r == 4 or (a.r == 3 and randf() < .5)) else ""

func roll_rarity(E: float, bonus := 0.0) -> int:
	if S and has_t("t_luck"): bonus += .12
	var x := randf() - bonus - E * .018
	if x < .025: return 4
	if x < .12: return 3
	if x < .34: return 2
	if x < .68: return 1
	return 0

func random_art(E: float, bonus := 0.0, elem := "") -> Dictionary:
	var k: String = ["skill", "skill", "skill", "heart", "heart", "sword"].pick_random()
	var T: Dictionary = {"skill": Data.SKILLS, "heart": Data.HEARTS, "sword": Data.SWORDS}[k]
	var ids: Array = T.keys()
	if elem != "" and randf() < .6:
		var f := ids.filter(func(i): return T[i].e == elem)
		if f.size(): ids = f
	return make_art(k, ids.pick_random(), roll_rarity(E, bonus))

func info(a: Dictionary) -> Dictionary: return {"skill": Data.SKILLS, "heart": Data.HEARTS, "sword": Data.SWORDS}[a.k][a.id]
func art(uid) -> Variant:
	for a in S.arts:
		if a.uid == uid: return a
	return null
func equipped(uid) -> bool: return uid == S.sword or uid in S.skills or uid in S.hearts
func skill_slots() -> int: return 2 if S.L < 3 else 3
func heart_slots() -> int: return 1 if S.L < 3 else (2 if S.L < 6 else 3)
func art_value(a: Dictionary) -> int: return int([12, 28, 65, 150, 340][a.r])
func hearts() -> Array: return S.hearts.map(func(u): return art(u)).filter(func(a): return a != null)
func heart(id: String) -> float:   # 心法数值，未装备为 0
	var v := 0.0
	for a in hearts():
		if a.id == id: v = maxf(v, Data.HEARTS[id].v * Data.RMUL[a.r])
	return v

# ---------- 属性 ----------
func stats() -> Dictionary:
	var L: int = S.L
	var add := {"atk": 0.0, "hp": 0.0, "crit": 5.0, "critd": 60.0, "cd": 0.0, "qi": 0.0, "qir": 0.0, "ls": 0.0, "spd": 0.0, "haste": 0.0, "def": 0.0, "react": 0.0, "d_jin": 0.0, "d_mu": 0.0, "d_shui": 0.0, "d_huo": 0.0, "d_tu": 0.0, "poise": 0.0, "will": 0.0, "elite": 0.0, "dmg": 0.0}
	var eq: Array = [art(S.sword)] + S.skills.map(func(u): return art(u)) + hearts()
	for a in eq:
		if a == null: continue
		for f in a.af: add[f[0]] += f[1]
		if a.k == "sword": add.atk += [0, 6, 13, 22, 34][a.r]
	for t in S.talents:
		for k in Data.TALENTS[t].get("s", {}): add[k] += Data.TALENTS[t].s[k]
	if run:
		for b in run.boons:
			for k in Data.BOONS[b].get("s", {}): add[k] += Data.BOONS[b].s[k]
		for k in run.get("mods", {}): add[k] += run.mods[k]
	add.qir += heart("tuna"); add.hp += heart("kunyuan"); add.poise += heart("zhenshan"); add.react += heart("xiangsheng"); add.cd += heart("huiyuan")
	add.dmg += heart("danqing") * S.yin.size()
	add.hp += S.cuiti * 2 + S.legacy.hp; add.atk += S.cuiti * 2 + S.legacy.atk
	for g in S.grades: add.atk += [0, 5, 12][g]; add.hp += [0, 5, 12][g]
	add.crit += 0
	var o := add.duplicate()
	o.hp_max = maxf(30, Data.base_hp(L) * (1 + add.hp / 100.0)); o.power = Data.base_atk(L) * (1 + add.atk / 100.0)
	o.cdm = 1.0 - minf(add.cd, 55) / 100.0; o.qi_max = 100.0 + add.qi; o.qi_reg = 7.0 * (1 + add.qir / 100.0)
	o.move = 6.4 * (1 + add.spd / 100.0); o.as = 1.0 + add.haste / 100.0; o.taken = 1.0 - clampf(add.def, -60, 60) / 100.0
	o.dashes = 2 + (1 if heart("taxue") > 0 else 0) + (1 if has_t("t_dash") else 0)
	o.swords = L / 3 + (1 if L >= 1 else 0) + (2 if has_t("t_swords") else 0) + (3 if run and "y_swords" in run.boons else 0)
	return o

func score() -> int:
	var s := stats()
	return int(s.power * 6 * (1 + s.crit / 100.0 * s.critd / 100.0) * (1 + s.haste / 200.0) * (1 + s.dmg / 100.0) + s.hp_max * .7 / s.taken)

# ---------- 修行 ----------
func lifespan() -> int: return int((Data.LIFE[S.L / 3] + S.life_bonus) * (1.3 if has_t("t_long") else 1.0))
func left() -> float: return lifespan() - S.age
func add_exp(v: float) -> int:
	v *= (1.3 if has_t("t_wise") else 1.0) * (1 + S.legacy.exp / 100.0)
	S.exp = int(S.exp + v)
	return int(v)
func can_minor() -> bool: return S.L % 3 < 2 and S.exp >= Data.need_exp(S.L)
func can_major() -> bool: return S.L % 3 == 2 and S.L < 14 and S.exp >= Data.need_exp(S.L)
func minor() -> void:
	S.exp -= Data.need_exp(S.L); S.L += 1; save(); changed.emit()
func pass_time(y: float) -> bool:   # 返回是否寿元已尽
	S.age += y
	return S.age >= lifespan()
func gain_stones(v: float) -> int:
	v *= 1.6 if has_t("t_rich") else 1.0
	S.stones += int(v); return int(v)

func inherit(keep: int) -> void:    # 坐化传承
	S.forebears.append({"n": S.name, "L": S.L, "age": int(S.age), "gen": S.gen})
	S.legacy.atk = mini(S.legacy.atk + 3 + S.L, 80); S.legacy.hp = mini(S.legacy.hp + 3 + S.L, 80); S.legacy.exp = mini(S.legacy.exp + 15 + S.L * 3, 150)
	var kept = art(keep)
	S.gen += 1; S.L = maxi(0, S.L - 3); S.exp = 0; S.age = 18.0; S.life_bonus = 0.0; S.talents = []; S.grades = []; S.cuiti = 0; S.yanshou_n = 0
	for i in S.L / 3: S.grades.append(0)
	S.skills = [-1, -1, -1]; S.hearts = [-1, -1, -1]
	S.name = ["沈", "陆", "苏", "林", "顾", "江"].pick_random() + (["怀瑾", "清和", "长风", "听雨", "行舟", "望舒"].pick_random())
	if kept == null: kept = art(S.sword)
	if kept.k == "sword": S.sword = kept.uid
	elif kept.k == "skill": S.skills[0] = kept.uid
	else: S.hearts[0] = kept.uid
	run = null; save()
