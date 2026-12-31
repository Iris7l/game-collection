class_name Waves
# 波次牌组：每个函数返回一串刷怪指令 [拍数, 种类, 位置, 移动参数]
static func _p(a: Array) -> Array: return a
static func mirror(pts: Array) -> Array: return pts.map(func(v): return Vector2(-v.x, v.y))

static func make(n: String, g) -> Array:
	var r: RandomNumberGenerator = g.rng; var o := []; var k: float = g.rank; var s := 1 if r.randf() < 0.5 else -1
	match n:
		"snake": # 锥桶长蛇，适合连击
			var pts := [Vector2(-13 * s, -5), Vector2(-6 * s, -4), Vector2(0, 0.5), Vector2(6 * s, -3.5), Vector2(2 * s, -7), Vector2(-5 * s, -4.5), Vector2(-3 * s, 2), Vector2(3 * s, 5), Vector2(13 * s, 6)]
			for i in 12 + int(k * 2): o.append([i * 0.5, "cone", pts[0], {"t": "path", "pts": pts, "dur": 8.5}])
		"twin": # 双蛇交错
			var pts := [Vector2(-9, -11), Vector2(-8, -5), Vector2(-2, -1), Vector2(4, 1), Vector2(8, -3), Vector2(4, -6.5), Vector2(-3, -5), Vector2(-13, -2)]
			for i in 9 + int(k): o.append([i * 0.5, "cone", pts[0], {"t": "path", "pts": pts, "dur": 7.5}]); o.append([i * 0.5, "cone", -pts[0], {"t": "path", "pts": mirror(pts), "dur": 7.5}])
		"rain":
			for i in 14 + int(k * 3): o.append([i * 0.5, "cone" if i % 4 else "tire", Vector2(r.randf_range(-9, 9), -9.5), {"t": "dive", "vy": r.randf_range(3.4, 5.2), "amp": r.randf_range(0, 1.6), "x0": r.randf_range(-8.5, 8.5), "p": r.randf() * 6}])
		"patrol":
			for i in 3 + int(k * 0.8): o.append([i * 2.0, "police", Vector2((i - 1.5) * 5, -11), {"t": "hover", "x": (i % 4 - 1.5) * 4.6, "y": -4.8 + (i % 2) * 1.8, "stay": 9.0, "off": i * 4}])
			for i in 6: o.append([3 + i * 0.5, "cone", Vector2(-9 * s + i * 3.4 * s, -9.5), {"t": "dive", "vy": 4.4, "x0": -9 * s + i * 3.4 * s}])
		"tows":
			for i in 2 + int(k * 0.5): o.append([i * 3.0, "tow", Vector2(-6 + i * 6, -11), {"t": "hover", "x": [-5.5, 5.5, 0.0, -2.5][i % 4], "y": -4.8 + (i % 2), "stay": 10.0, "off": i * 8}])
			for i in 8: o.append([4 + i * 0.75, "tire", Vector2(0, -9.5), {"t": "dive", "vy": 5.0, "x0": -7 + (i * 5) % 15, "amp": 0.8}])
		"lights":
			for i in 2 + int(k * 0.6): o.append([i * 2.0, "signal", Vector2(0, -11), {"t": "hover", "x": [-5.0, 5.0, 0.0, -8.0][i % 4], "y": [-4.0, -4.0, -5.8, -2.5][i % 4], "stay": 15.0}])
			for i in 5: o.append([6 + i, "cone", Vector2(0, -9.5), {"t": "dive", "vy": 3.8, "x0": -8 + i * 4, "amp": 1.2}])
		"snipers":
			for i in 3 + int(k * 0.7): o.append([i * 1.5, "camera", Vector2(-13 * (1 if i % 2 else -1), -5), {"t": "hover", "x": (9.0 - (i / 2) * 2.4) * (-1 if i % 2 else 1), "y": -5.5 + (i / 2) * 2.4, "stay": 13.0, "off": i * 9}])
			for i in 9: o.append([3 + i * 0.75, "cone", Vector2(0, -9.5), {"t": "dive", "vy": 4.2, "x0": sin(i * 1.3) * 6.0, "amp": 1.5}])
		"heli":
			o.append([0, "heli", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -4.6, "stay": 14.0}])
			if k > 1.4: o.append([3, "heli", Vector2(9, -11), {"t": "hover", "x": 6.5 * s, "y": -3.4, "stay": 12.0}])
			for i in 6: o.append([4 + i * 1.5, "clamp", Vector2(12 * (1 if i % 2 else -1), -6), {"t": "home", "a": PI / 2, "v": 5.4, "turn": 1.5}])
		"mines":
			for i in 4 + int(k): o.append([i * 1.5, "meter", Vector2(0, -10), {"t": "hover", "x": -8.0 + fmod(i * 6.3, 16.5), "y": -5.2 + (i % 3) * 2.2, "stay": 30.0}])
			for i in 3: o.append([5 + i * 2, "police", Vector2(-13 * s, -6), {"t": "cross", "vx": 5.5 * s, "off": i * 4}])
		"bus":
			o.append([0, "bus", Vector2(-15 * s, -5.0), {"t": "cross", "vx": 2.3 * s}])
			for i in 8: o.append([4 + i * 1.0, "cone", Vector2(0, -9.5), {"t": "dive", "vy": 4.0, "x0": r.randf_range(-8, 8), "amp": 1.4}])
		"medic":
			o.append([0, "tow", Vector2(-5, -11), {"t": "hover", "x": -4.0, "y": -3.6, "stay": 16.0, "off": 0}]); o.append([0, "tow", Vector2(5, -11), {"t": "hover", "x": 4.0, "y": -3.6, "stay": 16.0, "off": 8}])
			o.append([2, "medic", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -6.0, "stay": 16.0}])
			for i in 5: o.append([6 + i, "cone", Vector2(-13 * s, -1), {"t": "cross", "vx": 6.0 * s}])
		"dozer":
			o.append([0, "dozer", Vector2(0, -11), {"t": "dive", "vy": 1.0, "x0": 4.0 * s, "amp": 1.0, "w": 0.6}])
			if k > 1.5: o.append([4, "dozer", Vector2(0, -11), {"t": "dive", "vy": 1.0, "x0": -5.0 * s, "amp": 1.0, "w": 0.6}])
			for i in 8: o.append([3 + i * 0.75, "tire", Vector2(0, -9.5), {"t": "dive", "vy": 5.4, "x0": -8 + (i * 7) % 17, "amp": 0.5}])
		"dump":
			o.append([0, "dump", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -4.8, "stay": 22.0}])
			for i in 4: o.append([6 + i * 3, "police", Vector2(13 * s, -5), {"t": "cross", "vx": -5.0 * s}])
		"swarm":
			for i in 9 + int(k * 2): o.append([i * 0.75, "clamp", Vector2((12 if i % 2 else -12), -7 + (i % 3) * 2), {"t": "home", "a": PI / 2, "v": 5.0 + k * 0.3, "turn": 1.6}])
		"missiles":
			for i in 3: o.append([i * 1.0, "police", Vector2(-13, -6), {"t": "hover", "x": -7.0 + i * 7, "y": -5.4, "stay": 11.0, "off": i * 5}])
			for i in 10 + int(k * 2): o.append([2 + i * 0.9, "missile", Vector2(-8 + (i * 5) % 17, -9.5), {"t": "home", "a": PI / 2, "v": 7.0, "turn": 1.1, "lock": 1.6}])
		"cross": # 十字路口：左右车流
			for i in 10 + int(k * 2): var q := 1 if i % 2 else -1; o.append([i * 0.75, "tire" if i % 3 else "barrel", Vector2(-13 * q, -5.0 + (i % 4) * 2.2), {"t": "cross", "vx": (5.0 + (i % 3)) * q}])
			o.append([4, "signal", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -5.5, "stay": 13.0}])
		"wall":
			for j in 3: 
				var gap := r.randi_range(1, 7)
				for i in 9: if i != gap: o.append([j * 5.0, "barrel", Vector2(-9.2 + i * 2.3, -9.5), {"t": "dive", "vy": 3.0}])
			o.append([3, "camera", Vector2(12, -5), {"t": "hover", "x": 8.5 * s, "y": -5.6, "stay": 11.0}])
		"elite_police":
			o.append([0, "police", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -3.8, "stay": 22.0, "elite": true, "off": 0}])
			for i in 2: o.append([1, "police", Vector2(8 - i * 16, -11), {"t": "hover", "x": 6.0 - i * 12.0, "y": -5.4, "stay": 14.0, "off": 8}])
		"elite_heli":
			o.append([0, "heli", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -4.4, "stay": 24.0, "elite": true}]); o.append([4, "camera", Vector2(-12, -5), {"t": "hover", "x": -8.5, "y": -5.5, "stay": 16.0}]); o.append([4, "camera", Vector2(12, -5), {"t": "hover", "x": 8.5, "y": -5.5, "stay": 16.0, "off": 16}])
		"elite_dozer":
			o.append([0, "dozer", Vector2(0, -11), {"t": "hover", "x": 0.0, "y": -4.6, "stay": 26.0, "elite": true}])
			for i in 2: o.append([3, "medic", Vector2(9 - i * 18, -11), {"t": "hover", "x": 6.5 - i * 13, "y": -6.0, "stay": 20.0}])
		"elite_bus":
			o.append([0, "bus", Vector2(0, -12), {"t": "hover", "x": 0.0, "y": -5.0, "stay": 26.0, "elite": true}])
			for i in 8: o.append([4 + i * 1.5, "clamp", Vector2(12 * (1 if i % 2 else -1), -4), {"t": "home", "a": PI / 2, "v": 5.2, "turn": 1.4}])
		"elite_camera":
			for i in 3: o.append([i * 2.0, "camera", Vector2(0, -11), {"t": "hover", "x": -7.0 + i * 7.0, "y": -5.0 + (i % 2), "stay": 18.0, "elite": i == 1, "off": i * 11}])
			for i in 10: o.append([3 + i * 0.75, "missile", Vector2(-8 + (i * 5) % 17, -9.5), {"t": "home", "a": PI / 2, "v": 6.6, "turn": 1.0, "lock": 1.6}])
	return o
# 关卡牌组：前半、精英、后半
const DECK := [
	[["snake", "patrol", "rain"], "elite_police", ["tows", "twin", "mines"]],
	[["lights", "twin", "cross"], "elite_bus", ["snipers", "bus", "lights"]],
	[["missiles", "snipers", "swarm"], "elite_heli", ["heli", "twin", "mines"]],
	[["dozer", "wall", "medic"], "elite_dozer", ["dump", "swarm", "cross"]],
	[["lights", "missiles", "heli"], "elite_camera", ["medic", "bus", "wall"]],
]
const ALL := ["snake", "twin", "rain", "patrol", "tows", "lights", "snipers", "heli", "mines", "bus", "medic", "dozer", "dump", "swarm", "missiles", "cross", "wall"]
