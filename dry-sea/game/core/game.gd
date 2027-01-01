extends Node
## 全局：时间、人物名册、势力、物资、记事。画面节点只通过这里取规则数据。
signal logged(text: String, kind: String)
signal notice(text: String, who: int, kind: String)
signal squad_changed
const US := "我们"
const SPEEDS: Array[float] = [0.0, 1.0, 3.0, 8.0]
var items: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/items.json"))
var rng := RandomNumberGenerator.new()
var day := 0.33   ## 0.33 即第一天早上八点
var speed := 1.0
var paused := false
var people := {}   ## id -> Person
var actors := {}   ## id -> Actor
var stock := {}   ## 随身公用行囊
var store := {}   ## 据点仓库
var money := 0
var town_owner := "盐政司"
var wells := {"东井": "盐政司", "中井": "盐政司", "旱井": "拆船帮"}
var facs := {}
var flood := {"next": 6.0, "state": "静", "t": 0.0, "peak": 0.0}
var base := {"on": false, "pos": Vector3.ZERO, "attention": 0.0, "raid": {}, "name": ""}
var builds: Array = []   ## 据点建筑的存档数据
var history: Array = []   ## 大事记
var log_lines: Array = []
var flags := {}
var contract := {}
var root: Node3D   ## 当前世界场景
var slow_t := 0.0
var shake := 0.0
var stats := {"起": 0.0, "败": 0, "俘": 0, "救": 0, "杀": 0}

func _ready() -> void:
	rng.randomize()
	process_mode = Node.PROCESS_MODE_ALWAYS
func reset(seed_ := 0) -> void:
	if seed_: rng.seed = seed_
	day = 0.33
	speed = 1.0
	paused = false
	people.clear()
	actors.clear()
	stock = {}
	store = {}
	money = 0
	town_owner = "盐政司"
	wells = {"东井": "盐政司", "中井": "盐政司", "旱井": "拆船帮"}
	flood = {"next": 6.0 + rng.randf() * 2.0, "state": "静", "t": 0.0, "peak": 0.0}
	base = {"on": false, "pos": Vector3.ZERO, "attention": 0.0, "raid": {}, "name": ""}
	builds = []
	history = []
	log_lines = []
	flags = {}
	contract = {}
	stats = {"起": 0.0, "败": 0, "俘": 0, "救": 0, "杀": 0}
	facs = {"盐政司": {"人手": 46, "存粮": 60.0, "首领": 0, "乱": 0.0, "友": {"我们": 0.0, "拆船帮": -80.0, "沿岸行": 45.0, "平民": 30.0}},
		"拆船帮": {"人手": 38, "存粮": 40.0, "首领": 0, "乱": 0.0, "友": {"我们": -45.0, "盐政司": -80.0, "沿岸行": -55.0, "平民": -45.0}},
		"沿岸行": {"人手": 30, "存粮": 99.0, "首领": 0, "乱": 0.0, "友": {"我们": 5.0, "盐政司": 45.0, "拆船帮": -55.0, "平民": 40.0}},
		"平民": {"人手": 0, "存粮": 0.0, "首领": 0, "乱": 0.0, "友": {"我们": 5.0, "盐政司": 30.0, "拆船帮": -45.0, "沿岸行": 40.0}}}
	Person.next_id = 1

func today() -> int: return int(day) + 1
func clock() -> float: return fposmod(day, 1.0) * 24.0
func night() -> bool: return clock() < 5.5 or clock() > 19.5
func us() -> Array: return people.values().filter(func(p): return p.faction == US and not p.dead)
func act(id: int) -> Actor: return actors.get(id)

func rel(a: String, b: String) -> float:
	if a == b: return 100.0
	if a == "兽" or b == "兽": return -100.0
	if a == "虱" or b == "虱": return 0.0
	if facs.has(a): return facs[a]["友"].get(b, 0.0)
	return facs[b]["友"].get(a, 0.0) if facs.has(b) else 0.0
func add_rel(f: String, v: float, why := "") -> void:
	if not facs.has(f): return
	var o: float = facs[f]["友"][US]
	facs[f]["友"][US] = clampf(o + v, -100.0, 100.0)
	if why != "" and absf(v) >= 1.0: say("%s对我们的态度%s了：%s。" % [f, "缓和" if v > 0 else "变差", why], "势力")
	if o > -40.0 and facs[f]["友"][US] <= -40.0: say("%s已经把我们当作敌人。" % f, "危")

func say(t: String, kind := "事", who := 0) -> void:
	log_lines.append([day, t, kind])
	if log_lines.size() > 300: log_lines.pop_front()
	logged.emit(t, kind)
	if kind in ["危", "要事"]: notice.emit(t, who, kind)
func chronicle(t: String) -> void:
	history.append([today(), t])
	say(t, "要事")

func count(i: String) -> int: return int(stock.get(i, 0)) + int(store.get(i, 0))
func add(i: String, n: int, to_store := false) -> void:
	var d := store if to_store else stock
	d[i] = int(d.get(i, 0)) + n
	if d[i] <= 0: d.erase(i)
func take(i: String, n: int) -> bool:
	if count(i) < n: return false
	var a := mini(n, int(store.get(i, 0)))
	if a > 0: add(i, -a, true)
	if n - a > 0: add(i, a - n)
	return true
func weight() -> float:
	var s := 0.0
	for i in stock: s += items[i]["重"] * stock[i]
	return s
func carry_cap() -> float:
	var s := 0.0
	for p in us():
		if p.can_act(): s += 22.0 + p.skill["力量"] * 0.8 + (14.0 if p.look.get("pack", false) else 0.0)
	return maxf(s, 1.0)

## 价格随存量、战事和城的归属变动
var market := "横舟"   ## 眼下在哪里做买卖
func price(i: String, buy: bool) -> int:
	var v: float = items[i]["价"]
	var k := 1.0
	if market == "横舟" and items[i]["类"] == "食": k *= clampf(1.6 - facs["盐政司"]["存粮"] / 100.0, 0.8, 2.2)
	if market == "横舟" and town_owner == "拆船帮": k *= 1.35 if items[i]["类"] in ["食", "药"] else 0.85
	k *= Realm.factor(market, i) * (1.0 if buy else Realm.glut(market, i))
	return maxi(1, roundi(v * k * (1.15 if buy else 0.55)))

func tick_time(dt: float) -> void: day += dt / Rules.DAY
