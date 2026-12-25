extends Node
## 规则层：战斗、伤势、成长。数值全部来自 data/balance.json，与 plan/sim/core.py 是同一套公式。
const PARTS: Array[String] = ["头", "胸", "腹", "左臂", "右臂", "左腿", "右腿"]
const VITAL: Array[String] = ["头", "胸", "腹"]
const LIMBS: Array[String] = ["左臂", "右臂", "左腿", "右腿"]
var B: Dictionary
var DAY := 1440.0
var part_w: PackedFloat32Array

func _init() -> void:
	B = JSON.parse_string(FileAccess.get_file_as_string("res://data/balance.json"))
	DAY = B["时间"]["一天现实秒数_1倍速"]
	for p in PARTS: part_w.append(B["身体"]["部位"][p]["命中权重"])

func gain(own: float, opp: float, base: float) -> float:
	var g: Dictionary = B["成长"]
	return base * clampf(1.0 + (opp - own) / g["对手差距除数"], g["倍率下限"], g["倍率上限"]) * pow(maxf(0.0, 1.0 - own / 100.0), g["高级衰减指数"])

func pick_part(r: RandomNumberGenerator) -> String:
	return PARTS[r.rand_weighted(part_w)]

func interval(p: Person) -> float:
	return B["武器"][p.weapon]["间隔"] * (1.0 + B["护甲"][p.armor]["迟缓"]) / ((0.85 + 0.004 * p.skill["灵巧"]) * (0.6 + 0.4 * p.health()))

func block_chance(a: Person, d: Person, n_on: int) -> float:
	var h: Dictionary = B["命中"]
	var pb: float = clampf(h["格挡基础"] + (d.skill["防御"] - a.skill["攻击"]) * h["每点差距"], h["下限"], h["上限"]) * d.arm() - h["被围每人格挡惩罚"] * (n_on - 1)
	return pb * 0.35 if B["武器"][a.weapon].has("远程") else pb

## a 出手打 d。返回 {blocked, part, cut, blunt, severed, down, dead}，画面层据此选动作、声音和血迹。
func strike(a: Person, d: Person, n_on: int, r: RandomNumberGenerator, blunt_only := false) -> Dictionary:
	var w: Dictionary = B["武器"][a.weapon]; var ar: Dictionary = B["护甲"][d.armor]
	var dm: Dictionary = B["伤害"]; var g: Dictionary = B["成长"]
	var ad: float = a.skill["攻击"]; var dd: float = d.skill["防御"]
	a.learn("攻击", gain(ad, dd, g["战斗每次出手"]))
	a.learn("力量", gain(a.skill["力量"], a.skill["力量"], g["力量每次重击"]) * (1.0 + w["重量"] / 6.0))
	var pb := block_chance(a, d, n_on)
	d.learn("防御", gain(dd, ad, g["防御每次受击"]))
	var out := {"blocked": false, "part": "", "cut": 0.0, "blunt": 0.0, "severed": false, "down": false, "dead": false}
	if d.can_act() and r.randf() < pb:
		out.blocked = true
		return out
	var m: float = (dm["基础系数"] + dm["每点武器技能"] * ad + dm["每点力量"] * a.skill["力量"]) * r.randf_range(1.0 - dm["浮动"], 1.0 + dm["浮动"]) * a.arm()
	if a.weapon == "徒手": m *= 1.0 + ad * 0.012
	var res: float = 1.0 - dm["坚韧减伤上限"] * d.skill["坚韧"] / (d.skill["坚韧"] + dm["坚韧减伤半值"])
	var c: float = w["砍"] * m; var bl: float = w["钝"] * m
	if blunt_only:   # 打晕为止：用刀背，砍伤折成较轻的钝伤
		bl += c * 0.55; c = 0.0
	var cut: float = c * (1.0 - ar["砍防"]) * res
	var blunt: float = (bl + c * ar["砍防"] * dm["砍伤被挡转钝伤"]) * (1.0 - ar["钝防"]) * res
	var p := pick_part(r)
	if d.lost.has(p): p = "胸"
	var was_down := d.down
	d.hurt(p, cut, blunt, a.name)
	d.learn("坚韧", gain(d.skill["坚韧"], ad, g["坚韧每点伤害"] * (cut + blunt)))
	if p in LIMBS and d.hp[p] <= B["身体"]["断肢线"] and cut > blunt:
		d.sever(p); out.severed = true
	d.check()
	out.part = p; out.cut = cut; out.blunt = blunt; out.down = d.down and not was_down; out.dead = d.dead
	return out
