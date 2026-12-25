extends Node
## 寻路抽查：地标两两互通，外加一千组随机起终点
func _ready() -> void:
	var w := World.new(); add_child(w); Region.build(w); Nav.start(w.get_world_3d()); await get_tree().physics_frame; await get_tree().physics_frame
	var L := {"广场": Region.SQUARE, "拆船帮营地": Vector3(412, 0, -345), "灯塔": Vector3(312, 0, 342), "西路口": Vector3(-560, 0, 50), "东路口": Vector3(600, 0, -170), "桥北": Vector3(154, 0, 104), "桥南": Vector3(160, 0, 160)}
	for t in Region.WELLS: L[t[0]] = Vector3(t[1] + 3, 0, t[2] + 3)
	for e in Region.placed:
		if e.label == "" or e.doors.is_empty(): continue
		var q: Array = e.spots.filter(func(s): return s.type in ["keeper", "customer", "seat"]); L[e.label] = q[0].pos if q else e.doors[0]
	for k in L: L[k].y = World.height(L[k].x, L[k].z)
	var bad := []
	for k in L: if not Nav.reach(L["广场"], L[k]) or not Nav.reach(L[k], L["广场"]): bad.append(k)
	print("地标 ", L.size(), "，走不到：", bad); var p := Nav.path(L["桥北"], L["桥南"]); print("过桥 ", p.size(), " 点，长 ", snappedf(length(p), 0.1))
	var r := RandomNumberGenerator.new(); r.seed = 3; var ok := 0; var n := 0; var us := 0; var worst := 0
	while n < 200:
		var a := Nav.snap(World.on_ground(Vector3(r.randf_range(-620, 620), 0, r.randf_range(-620, 620)))); var b := Nav.snap(World.on_ground(Vector3(r.randf_range(-620, 620), 0, r.randf_range(-620, 620)))); n += 1
		var t := Time.get_ticks_usec(); var q := Nav.path(a, b); var d := Time.get_ticks_usec() - t; us += d; worst = maxi(worst, d); if not q.is_empty() and q[-1].distance_to(b) < 2.0: ok += 1
	print("随机二百组：成功 ", ok, "，平均 ", us / 200, " 微秒，最慢 ", worst, " 微秒"); 
	r.seed = 4; ok = 0; us = 0; worst = 0; var legs := 0; var ratio := 0.0
	for k in 300:
		var a := Nav.snap(World.on_ground(Vector3(r.randf_range(-620, 620), 0, r.randf_range(-620, 620)))); var b := Nav.snap(World.on_ground(Vector3(r.randf_range(-620, 620), 0, r.randf_range(-620, 620)))); var L0 := Nav.length(Nav.path(a, b)); var t := Time.get_ticks_usec(); var via := Nav.route(a, b); us += Time.get_ticks_usec() - t; var c := a; var tot := 0.0; var good := true
		for i in via.size():
			t = Time.get_ticks_usec(); var q := Nav.path(c, via[i]); var d := Time.get_ticks_usec() - t; us += d; worst = maxi(worst, d); legs += 1; if q.is_empty() or q[-1].distance_to(via[i]) > 2.0: good = false; break
			tot += Nav.length(q); c = via[i]
		if good: ok += 1; ratio += tot / maxf(L0, 1.0)
	print("分段走三百组：成功 ", ok, "，每段平均 ", us / legs, " 微秒，最慢 ", worst, "，绕远 ", snappedf(ratio / ok, 0.01), " 倍"); Nav.stop(); get_tree().quit()
func length(p: PackedVector3Array) -> float:
	var s := 0.0
	for i in range(1, p.size()): s += p[i].distance_to(p[i - 1])
	return s
