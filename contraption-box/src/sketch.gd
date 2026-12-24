class_name Sketch
## “外公的草图”：每关一份可用的参考机关 + 自动验证用的按键脚本

static func up(v: Vector3) -> int: return Db.up_index(v) * 4
static func e(id: String, x: int, y: int, z: int, r := 0, v = null) -> Dictionary:
	var d := Blueprint.entry(id, Vector3i(x, y, z), r)
	if v != null: d.v = v
	return d
static func side(id: String, x: int, y: int, z: int) -> Dictionary: ## 装在侧面
	return e(id, x, y, z, up(Vector3(signi(x), 0, 0)))
static func front(id: String, x: int, y: int, z: int) -> Dictionary: return e(id, x, y, z, up(Vector3.FORWARD))
## 基础底盘：宽 w(奇数) 长 z0..z1，四或六轮
static func cart(z0: int, z1: int, hw := 0, wheel := "wheel", mid := false, body := "wood") -> Array:
	var L := [e("core", 0, 0, 0)]
	for z in range(-1, z0 - 1, -1): L.append(e(body, 0, 0, z))
	for z in range(1, z1 + 1): L.append(e(body, 0, 0, z))
	for x in range(1, hw + 1): for s in [-1, 1]: for z in range(z0, z1 + 1): L.append(e(body, s * x, 0, z))
	for z in ([z0, 0, z1] if mid else [z0, z1]): for s in [-1, 1]: L.append(side(wheel, s * (hw + 1), 0, z))
	return L
static func copter(arm := 1, n := 4) -> Array:
	var L := [e("core", 0, 0, 0), e("gyro", 0, 1, 0)]
	for s in [-1, 1]:
		for i in range(1, arm + 1): L.append(e("frame", s * i, 0, 0))
		for z in [-1, 1]: L.append(e("frame", s * arm, 0, z)); L.append(e("prop", s * arm, 1, z, 0))
	return L
static func hold(k: Array, t := 999.0, t0 := 0.0) -> Array: return [t0, t0 + t, k]

const KW := KEY_W
static func ram_cart() -> Array: var L := cart(-1, 1); L.append(front("ram", 0, 0, -2)); return L
static func tank(n := 2, z0 := -2, z1 := 2, armor := true) -> Array: ## 重底盘炮车
	var L := cart(z0, z1, 1, "wheel", true)
	var xs: Array = {1: [0], 2: [-1, 1], 3: [-1, 0, 1]}[n]
	for x in xs: L.append(e("cannon", x, 1, z0 + 1))
	if armor: for x in [-1, 0, 1]: L.append(front("plank", x, 0, z0 - 1))
	return L
static func go(pts: Array, o := {}) -> Dictionary: var d := {go = pts}; d.merge(o); return d
static func rot(id: String, x: int, y: int, z: int, sp: int, v = null) -> Dictionary: return e(id, x, y, z, sp, v) ## 直立部件转向：1 朝左，2 朝后，3 朝右
static func down_(id: String, x: int, y: int, z: int) -> Dictionary: return e(id, x, y, z, up(Vector3.DOWN))
static func of(id: String) -> Dictionary:
	var L := []; var S := []
	match id:
		"g1": L = ram_cart(); S = [go([Vector2(0, -16)])]
		"g2":
			L = cart(-2, 2, 1, "wheel", true)
			for x in [-1, 1]: L.append(e("beam", x, 1, 0)); L.append(e("cannon", x, 4, 0, 0, 30.0))
			L.append(e("cannon", 0, 1, -2))
			S = [{hunt = "archer", stand = 9.0, fire = .015}, {hunt = ["墙"], f = .9, stand = 6.0}]
		"g3": L = cart(-2, 2, 0, "bigwheel", false); S = [go([Vector2(0, -24)])]
		"g4":
			L = cart(-1, 1, 0, "wheel"); for q in [[-1, 0], [1, 0]]: L.append(e("wood", q[0], 0, 0))
			for q in [[-1, 1, 0], [1, 1, 0], [0, 1, -1], [0, 1, 1], [-1, 2, 0], [0, 2, 0]]: L.append(e("wood", q[0], q[1], q[2]))
			S = [go([Vector2(-2, 9), Vector2(-1, 2), Vector2(2, -6), Vector2(0, -20)], {v = 5.0, r = 2.0})]
		"g5": L = tank(3, -2, 3, true); S = [{hunt = ["红顶城"], f = .72, stand = 12.0}]
		"s1":
			L = [e("core", 0, 0, 0)]
			for z in [-1, 1, -2, 2]: L.append(e("wood", 0, 0, z))
			for z in range(-2, 3): for x in [-1, 1]: L.append(e("barrel", x, 0, z))
			for z in [-1, 1]: L.append(e("sail", 0, 1, z))
			S = [[0, 1, []]]
		"s2":
			L = cart(-1, 1, 0); L.append(e("beam", 0, 1, 0)); L.append(e("beam", 0, 4, 0)); L.append(e("flamer", 0, 7, 0)); L.append(e("wood", 0, 1, -1)); L.append(rot("flamer", -1, 1, -1, 1)); L.append(rot("flamer", 1, 1, -1, 3))
			S = [go([Vector2(0, 0)], {v = 4.0}), go([Vector2(0, -3)], {v = 2.0, r = .8, keys = [KEY_G]}), go([Vector2(0, -6.6)], {v = 2.2, r = .5, keys = [KEY_G], t = 4.0, calm = true, wait = 9.0}), [8, 30, [KEY_G]], [0, 0, []]]
		"s3": L = copter(1); S = [go([Vector3(0, 7, 12), Vector3(-5, 9, 2), Vector3(2, 11, -9), Vector3(7, 9, -19), Vector3(10, 9, -24)], {fly = 7, v = 7.0, r = 1.3})]
		"s4":
			L = cart(-2, 2, 1); for z in range(-1, 2): for x in [-2, 2]: L.append(e("barrel", x, 0, z))
			for x in [-1, 1]: L.append(e("flamer", x, 1, -2)); L.append(e("prop", x, 0, 3, up(Vector3.BACK)))
			S = [go([Vector2(0, -9)], {v = 7.0, r = 3.0}), go([Vector2(0, -14)], {keys = [KEY_G]})]
		"s5": L = ram_cart(); S = [go([Vector2(-3, 2), Vector2(-3, -12), Vector2(-12, -12)], {v = 12.0})]
		"d1": L = cart(-1, 2, 0); L.append(e("cannon", 0, 1, -1, 0, 32.0)); L.append(e("cannon", 0, 1, 1, 0, 32.0)); S = [{hunt = ["石桥"], f = .95, stand = 9.0}]
		"d2": L = tank(3, -2, 2, false); S = [{hunt = ["塔1", "塔3", "塔2"], f = .45, stand = 8.0}]
		"d2x": ## 不用炮的解法（验证第三颗星）
			L = cart(-2, 2, 1, "bigwheel", false); for x in [-1, 0, 1]: L.append(front("ram", x, 0, -3)); L.append(e("iron", x, 1, 1))
			S = [{hunt = ["塔1", "塔2", "塔3"], f = .45, stand = 0.0}]
		"d3": L = copter(1); L.append(down_("grabber", 0, -1, 0)); S = [go([Vector3(0, 9, 4), Vector3(0, 8.4, -10.4)], {fly = 9, v = 7.0, r = 1.0}), go([Vector3(0, 6.9, -11)], {fly = 7, v = 2.0, r = .5, tap = [KEY_R]}), go([Vector3(0, 10, -4), Vector3(0, 6, 18)], {fly = 9, v = 7.0, r = 1.2, wait = .5})]
		"d4":
			L = cart(-1, 1, 2); for x in [-2, 2]: for z in [-1, 1]: L.append(e("cannon", x, 1, z))
			S = [{hunt = ["木塔"], stand = 15.0, range = 26.0, mid = true, fire = .02}]
		"d5":
			L = cart(-2, 2, 2, "wheel", true); for x in [-2, 2]: for z in [-2, 0, 2]: L.append(e("cannon", x, 1, z))
			for x in range(-2, 3): L.append(front("plank", x, 0, -3))
			S = [{hunt = ["沙城"], f = .8, stand = 12.0, range = 28.0}, {hunt = "king", stand = 10.0}]
		"w1": L = cart(-2, 2, 0, "bigwheel"); S = [go([Vector2(0, -22)], {v = 9.0})]
		"w2": L = cart(-1, 1, 0); L.append(front("bomb", 0, 0, -2)); S = [go([Vector2(0, 0)])]
		"w3":
			L = cart(-2, 2, 1, "wheel", true); for x in [-1, 1]: L.append(e("repeater", x, 1, -2)); L.append(e("repeater", x, 1, 0)); L.append(front("spike", x, 0, -3))
			var P := []; for i in 60: P.append(Vector2(cos(i * .7) * 8.5, sin(i * .7) * 8.5))
			S = [{hunt = "", stand = 6.0, v = 8.0, stay = true, near = Vector3(0, 0, 11)}]
		"w4":
			L = cart(-2, 2, 1, "wheel", false); L.append(e("grabber", 0, 0, 3, up(Vector3.BACK)));
			S = [[.4, 2.6, [KEY_S]], [1.0, 1.1, []], [2.7, 2.85, [KEY_R]], go([Vector2(0, -23)], {t = 3.2, v = 6.0})]
		"w5":
			L = cart(-2, 2, 2, "wheel", true); for x in [-2, 2]: for z in [-2, 0, 2]: L.append(e("cannon", x, 1, z))
			S = [{hunt = "tag:心", stand = 9.0, range = 30.0, steady = true}]
	return {bp = L, script = S}
