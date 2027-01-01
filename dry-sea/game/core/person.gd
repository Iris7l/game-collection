class_name Person extends RefCounted
## 一个人的全部规则数据。与画面无关，可整体存档。
const SKILLS: Array[String] = ["攻击", "防御", "坚韧", "力量", "灵巧", "医术", "劳作", "潜行", "建造", "耕作", "锻造"]
const SAVE: Array[String] = ["id", "name", "sex", "race", "look", "skill", "hp", "blood", "bleed", "bandaged", "lost", "scars", "history", "weapon", "armor", "faction", "wage", "unpaid", "hunger", "down", "dead", "captive_of", "captive_days", "traits", "role", "jobs", "stance", "pos", "squad", "home", "work", "caged", "bag", "money", "wanted", "bounty", "leader", "note", "joined", "hp_max", "origin"]
signal hurt_at(part: String, amount: float)
var id := 0
var name := ""
var sex := "男"
var race := "普通人"
func beast() -> bool: return race in ["背船蟹", "盐虱", "驮甲兽", "旱鳅"]
var look := {}
var skill := {}
var hp := {}
var blood := 100.0
var bleed := {}   ## 部位 -> 每秒失血
var bandaged := {}   ## 部位 -> 包扎质量 0..1
var lost := {}   ## 部位 -> 义肢名，空串为没装
var scars := []   ## [{part, by, day, kind}]
var history := []
var weapon := "徒手"
var armor := "布"
var faction := ""
var wage := 0
var unpaid := 0
var hunger := 0.0   ## 0 饱，1 该吃了，3 以上开始饿坏身体
var down := false
var dead := false
var captive_of := ""
var captive_days := 0.0
var traits := []
var role := ""
var jobs := {}
var stance := "放手去打"
var pos := Vector3.ZERO
var squad := ""   ## 同一队的人共享目标
var home := Vector3.ZERO
var work := ""   ## 固定岗位的名字
var caged := ""   ## 关在哪处牢笼
var bag := {}   ## 随身物品，倒下会被搜走
var money := 0
var wanted := {}   ## 势力 -> 罪名分量，关满才清
var bounty := 0
var leader := false
var note := ""   ## 此刻在做什么，给界面看
var joined := 0
var hp_max := 100.0
var origin := ""
var today := 0
static var next_id := 1

static func make(lv: float, r: RandomNumberGenerator, wp := "徒手", ar := "布") -> Person:
	var p := Person.new()
	p.id = next_id
	next_id += 1
	for s in SKILLS: p.skill[s] = 5.0
	for s in ["攻击", "防御", "坚韧", "力量", "灵巧"]: p.skill[s] = maxf(1.0, lv + r.randf_range(-4, 4))
	for q in Rules.PARTS: p.hp[q] = p.hp_max
	p.weapon = wp
	p.armor = ar
	return p

func learn(s: String, v: float) -> void: skill[s] = minf(100.0, skill[s] + v)
func can_act() -> bool: return not (down or dead)
func power() -> float: return (skill["攻击"] + skill["防御"]) * 0.3 + skill["坚韧"] * 0.25 + skill["力量"] * 0.15
func effective() -> float: return power() * (1.0 + 0.25 * {"无": 0.0, "布": 0.4, "皮": 1.0, "甲片": 1.7, "板甲": 2.3, "蟹壳": 2.0}.get(armor, 0.0)) * (0.6 if weapon == "徒手" else 1.0) * health()
func health() -> float:
	var s := 0.0
	for p in hp: s += maxf(0.0, hp[p])
	return clampf(s / 700.0, 0.05, 1.0) * (0.4 if blood < 50.0 else 1.0)
func ko_line() -> float: return Rules.B["身体"]["昏迷线_基础"] + Rules.B["身体"]["昏迷线_每点坚韧"] * skill["坚韧"]
func limb(p: String) -> float:
	if lost.has(p): return {"": 0.0, "木制": 0.55, "铁制": 0.85, "精工": 1.1}[lost[p]]
	return maxf(0.0, hp[p]) / 100.0
func arm() -> float:
	var m: float = Rules.B["命中"]["受伤手臂系数"]
	return m + (1.0 - m) * (limb("左臂") * 0.4 + limb("右臂") * 0.6)
func leg() -> float: return clampf((limb("左腿") + limb("右腿")) * 0.5, 0.1, 1.1)
func can_walk() -> bool: return limb("左腿") + limb("右腿") > 0.25
func tau() -> float: return Rules.B["流血"]["凝血时间常数秒"] / (1.0 + skill["坚韧"] / Rules.B["流血"]["坚韧凝血半值"])
func total_bleed() -> float:
	var s := 0.0
	for p in bleed: s += bleed[p]
	return s
## 不处理的话还会流掉多少血
func bleed_ahead() -> float: return total_bleed() * tau()
func will_die() -> bool: return blood - bleed_ahead() <= 0.0

func hurt(p: String, cut: float, blunt: float, by := "") -> void:
	hp[p] = maxf(-100.0, hp[p] - cut - blunt)
	bleed[p] = bleed.get(p, 0.0) + cut * Rules.B["流血"]["每点砍伤每秒"]
	if cut > 1.0: bandaged.erase(p)
	if cut + blunt > 22.0:
		scars.append({"part": p, "by": by, "day": today, "kind": "砍" if cut > blunt else "砸"})
		if scars.size() > 40: scars.pop_front()
	hurt_at.emit(p, cut + blunt)

func sever(p: String) -> void:
	lost[p] = ""
	bleed[p] = bleed.get(p, 0.0) * 0.5
	blood -= Rules.B["身体"]["断肢额外出血"]
	scars.append({"part": p, "by": scars[-1].by if scars else "", "day": today, "kind": "断"})

func check() -> void:
	if dead: return
	for v in Rules.VITAL:
		if hp[v] <= Rules.B["身体"]["要害死亡线"]: dead = true
	if blood <= 0.0: dead = true
	if dead:
		down = true
		return
	if blood < Rules.B["身体"]["昏迷血量"]: down = true
	for v in Rules.VITAL:
		if hp[v] <= ko_line(): down = true

## 流血按现实秒推进
func tick_bleed(dt: float) -> void:
	if dead: return
	var t := tau()
	for p in bleed.keys():
		blood -= bleed[p] * dt
		bleed[p] *= exp(-dt / t)
		if bleed[p] < 0.0002: bleed.erase(p)
	check()

## 恢复按天推进。rest: 行动/休息/卧床
func tick_heal(days: float, rest: String, medic := 5.0, r: RandomNumberGenerator = null) -> void:
	if dead: return
	var h: Dictionary = Rules.B["恢复"]
	var bl: Dictionary = Rules.B["流血"]
	if hunger < 3.0: blood = minf(100.0, blood + (bl["卧床每日回血"] if rest == "卧床" else bl["每日回血"]) * days)
	else: blood -= 6.0 * days
	var mul: float = h[rest + "倍率"] * (1.0 + medic * h["每点医术"])
	for p in hp:
		if hp[p] >= 100.0 or lost.has(p): continue
		var care: bool = bandaged.has(p) or hp[p] > 70.0
		if not care and hp[p] < 20.0 and r and r.randf() < h["感染每日概率_未处理重伤"] * days: hp[p] -= h["感染每日恶化"]
		hp[p] = minf(100.0, hp[p] + (h["每日基础_已包扎"] * mul if care else h["每日基础_未包扎"]) * days)
		if hp[p] >= 95.0: bandaged.erase(p)
	if down and blood > Rules.B["身体"]["昏迷血量"] + 5.0:
		var ok := true
		for v in Rules.VITAL:
			if hp[v] <= ko_line() + 5.0: ok = false
		if ok: down = false
	check()

func worst_wound() -> String:
	var best := ""
	var s := 0.0
	for p in hp:
		var need: float = bleed.get(p, 0.0) * 4000.0 + (0.0 if bandaged.has(p) or lost.has(p) else maxf(0.0, 70.0 - hp[p]))
		if need > s:
			s = need
			best = p
	return best

## 伤情写成话，从重到轻：[说法, 轻重 0..2]
func wounds_said() -> Array:
	var l := []
	for q in hp:
		if lost.has(q):
			if lost[q] == "": l.append([q + "断了，没有装义肢", 1, 40.0])
			continue
		if hp[q] >= 88.0 and not bleed.has(q): continue
		var s: String = q + ("动不了" if hp[q] <= 5.0 and not q in Rules.VITAL else "重伤" if hp[q] < 40.0 else "有伤" if hp[q] < 75.0 else "有点擦伤")
		var b: float = bleed.get(q, 0.0)
		if b > 0.004: s += "，还在流血"
		elif bandaged.has(q): s += "，已经包好"
		elif hp[q] < 70.0: s += "，还没有包扎"
		l.append([s, 2 if b > 0.004 or hp[q] < 20.0 and not bandaged.has(q) else (1 if hp[q] < 75.0 else 0), hp[q] - b * 4000.0])
	l.sort_custom(func(x, y): return x[2] - x[1] * 1000.0 < y[2] - y[1] * 1000.0)
	return l
## 照现在的条件，还要养几天才能好得差不多
func days_to_heal(rest: String, medic: float) -> float:
	var h: Dictionary = Rules.B["恢复"]
	var d := 0.0
	for q in hp:
		if not lost.has(q) and hp[q] < 90.0: d = maxf(d, (90.0 - hp[q]) / maxf(1.0, h["每日基础_已包扎"] * h[rest + "倍率"] * (1.0 + medic * h["每点医术"]) if bandaged.has(q) or hp[q] > 70.0 else h["每日基础_未包扎"]))
	return d

func bandage(p: String, medic: float) -> void:
	bandaged[p] = clampf(0.5 + medic * 0.005, 0.0, 1.0)
	if bleed.has(p): bleed[p] *= Rules.B["流血"]["队友包扎后剩余"] * (1.0 - medic * 0.005)

func to_dict() -> Dictionary:
	var d := {}
	for k in SAVE: d[k] = get(k)
	return d.duplicate(true)
static func from_dict(d: Dictionary) -> Person:
	var p := Person.new()
	for k in SAVE:
		if d.has(k): p.set(k, d[k].duplicate(true) if d[k] is Dictionary or d[k] is Array else d[k])
	next_id = maxi(next_id, p.id + 1)
	return p
