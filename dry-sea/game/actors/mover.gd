class_name Mover
## 寻路排队，把开销摊到多帧；顺带记录卡住的次数
static var queue: Array[Actor] = []
static var water_y := -12.6
static var stuck_total := 0
static var gave_up := 0
static func want(a: Actor) -> void:
	if not queue.has(a): queue.append(a)
static func pump(us := 2500) -> void:
	var t := Time.get_ticks_usec()
	var k := queue.size()
	while queue and k > 0 and Time.get_ticks_usec() - t < us:
		k -= 1
		var a: Actor = queue.pop_front()
		if is_instance_valid(a) and a.moving and a.path.is_empty(): a.leg()
