extends Node
## 规则层与 Python 模拟对照：同样的站桩对打，胜率应当接近。
func fight(A: Array, D: Array, r: RandomNumberGenerator) -> Array:
	var S := [A, D]; var nxt := {}; var tgt := {}; var t := 0.0
	for x in A + D: nxt[x] = r.randf_range(0.3, 2.0)
	while t < 240.0:
		t += 0.5
		for x in A + D: if not x.down: x.tick_bleed(0.5)
		var act := [A.filter(func(x): return not x.down), D.filter(func(x): return not x.down)]
		if act[0].is_empty() or act[1].is_empty(): break
		for k in 2:
			var on := {}
			for x in act[k]:
				var y = tgt.get(x)
				if y == null or y.down:
					var c: Array = act[1 - k].filter(func(z): return on.get(z, 0) < 3 and not z.down)
					if c.is_empty(): continue
					y = c[r.randi() % c.size()]
				tgt[x] = y; on[y] = on.get(y, 0) + 1
				if x.down or t < nxt[x]: continue
				Rules.strike(x, y, mini(3, on[y]), r)
				nxt[x] = t + Rules.interval(x)
	return [D.all(func(x): return x.down) and not A.all(func(x): return x.down), t]
func _ready() -> void:
	var r := RandomNumberGenerator.new(); r.seed = 7
	var mk := func(n, lv, w, a): return range(n).map(func(_i): return Person.make(lv, r, w, a))
	for c in [["同级30", 1, 30, 1, 30], ["高10级", 1, 40, 1, 30], ["高20级", 1, 50, 1, 30], ["三个15对一个50", 3, 15, 1, 50], ["四个15对一个50", 4, 15, 1, 50]]:
		var w := 0; var T := 0.0; var N := 200
		for i in N:
			var o := fight(mk.call(c[1], c[2], "砍刀", "皮"), mk.call(c[3], c[4], "砍刀", "皮"), r)
			w += int(o[0]); T += o[1]
		print(c[0], " 胜率 %.0f%% 用时 %.0f 秒" % [100.0 * w / N, T / N])
	var p := Person.make(30, r, "长柄", "甲片"); p.name = "老周"; p.hurt("左腿", 60, 0, "疤脸"); p.sever("左臂"); p.lost["左臂"] = "铁制"; p.bandage("左腿", 20)
	var q := Person.from_dict(bytes_to_var(var_to_bytes(p.to_dict())))
	print("人物存读一致 ", p.to_dict() == q.to_dict())
	get_tree().quit()
