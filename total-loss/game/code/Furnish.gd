class_name Furnish
# 按房间类型自动摆家具，保证门口、出生点和主要路线不被堵
# wall 靠墙；mid 房间中间；light 会被撞飞；flat 地毯
const S := {
	"office": {wall=["cabinet", "copier", "bookshelf", "plant", "cooler", "cabinet"], mid=["desk", "desk", "divider"], light=["chair", "trash"], dens=.5},
	"hall": {wall=["plant", "cooler", "sofa", "vending", "cabinet"], mid=[], light=["trash", "cone"], dens=.25},
	"corridor": {wall=["plant", "vending", "boxes"], mid=[], light=["trash"], dens=.2},
	"lab": {wall=["rack", "console", "rack", "cabinet", "spare"], mid=["console", "workbench"], light=["chair", "cone"], dens=.5},
	"crash": {wall=["barrel", "tires", "spare", "barrier", "redbarrel"], mid=["tripod", "barrier", "wreck"], light=["cone", "cone"], dens=.35},
	"garage": {wall=["workbench", "tires", "barrel", "redbarrel", "cabinet"], mid=["carred", "caryellow", "tires"], light=["cone", "trash"], dens=.45},
	"storage": {wall=["crate", "boxes", "crate", "barrel", "redbarrel"], mid=["crate", "crate", "boxes"], light=["trash"], dens=.55},
	"lobby": {wall=["plant", "sofa", "vending", "palm"], mid=["coffeetable", "statue"], light=["rope"], dens=.35},
	"diner": {wall=["booth", "booth", "jukebox", "vending", "plant"], mid=["dinertable", "dinertable"], light=["stool", "stool"], dens=.55},
	"kitchen": {wall=["fridge", "stove", "sink", "stove", "fridge"], mid=["preptable", "preptable"], light=["trash"], dens=.6},
	"motelroom": {wall=["bed", "dresser", "nightstand", "lamp", "wardrobe"], mid=[], light=["chair"], dens=.5},
	"bath": {wall=["sink", "toilet", "toilet"], mid=[], light=["trash"], dens=.5},
	"lot": {wall=["dumpster", "bush"], mid=["carblue", "carpink", "caryellow", "carred"], light=["cone", "trash"], dens=.18},
	"grass": {wall=["bush", "bush", "mallbench"], mid=["bush"], light=[], dens=.25},
	"store": {wall=["gondola", "rackclothes", "wardrobe", "rackclothes"], mid=["rackclothes", "gondola", "rackclothes"], light=["stool"], dens=.5},
	"toy": {wall=["gondola", "teddy", "gifts", "claw"], mid=["gifts", "gondola", "teddy"], light=["cone"], dens=.5},
	"mallhall": {wall=["mallbench", "photobooth", "vending", "palm"], mid=["mallbench", "palm", "pillar"], light=["trash"], dens=.25},
	"arcade": {wall=["arcade", "arcade2", "arcade3", "pinball", "claw"], mid=["pinball", "arcade2", "arcade"], light=["stool", "stool"], dens=.75},
	"food": {wall=["counter", "vending", "fridge"], mid=["dinertable", "dinertable"], light=["stool", "stool", "trash"], dens=.45},
	"studio": {wall=["speaker", "spotstand", "wardrobe"], mid=["tvcam", "spotstand", "seats"], light=["chair"], dens=.35},
	"control": {wall=["console", "rack", "console"], mid=["console", "desk"], light=["chair", "chair"], dens=.6},
	"dressing": {wall=["vanity", "wardrobe", "vanity", "rackclothes"], mid=["rackclothes"], light=["stool"], dens=.6},
	"backstage": {wall=["crate", "wardrobe", "speaker", "rackclothes"], mid=["crate", "rackclothes", "spotstand"], light=["chair"], dens=.5},
	"casino": {wall=["slot", "slot2", "slot", "slot2", "palm"], mid=["roulette", "blackjack", "blackjack"], light=["stool", "stool", "rope"], dens=.6},
	"bar": {wall=["barshelf", "barshelf", "jukebox"], mid=["dinertable", "barcounter"], light=["stool", "stool"], dens=.5},
	"vip": {wall=["sofa", "barshelf", "palm", "sculpture"], mid=["roulette", "coffeetable", "blackjack"], light=["rope"], dens=.5},
	"vault": {wall=["safe", "safe", "crate"], mid=["safe", "statue"], light=[], dens=.55},
	"exec": {wall=["bookshelf", "plant", "safe", "sofa"], mid=["execdesk"], light=["chair"], dens=.45},
	"board": {wall=["plant", "cooler", "sculpture"], mid=["boardtable"], light=["chair", "chair", "chair"], dens=.3},
	"marble": {wall=["palm", "sculpture", "sofa", "pillar"], mid=["pillar", "statue", "pillar"], light=["rope"], dens=.3},
	"runway": {wall=["tires", "barrier", "barrel"], mid=["barrier", "tires"], light=["cone", "cone", "cone"], dens=.1},
	"rust": {wall=["barrel", "redbarrel", "crate", "spare", "workbench"], mid=["wreck", "crate", "conveyor"], light=["trash", "cone"], dens=.5},
	"film": {wall=["bookshelf", "cabinet", "filmcan", "crate"], mid=["bookshelf", "filmcan", "desk"], light=["chair"], dens=.6},
	"scrap": {wall=["spare", "spare", "tires", "barrel"], mid=["wreck", "robotarm", "spare"], light=["trash"], dens=.5},
	"pool": {wall=["palm", "mallbench", "plant"], mid=["poolwater"], light=["stool"], dens=.35},
	"gym": {wall=["treadmill", "cooler", "treadmill", "mallbench"], mid=["treadmill", "weights"], light=["stool"], dens=.5},
	"bowl": {wall=["pinrack", "vending", "jukebox"], mid=["lane", "lane"], light=["stool"], dens=.4},
	"library": {wall=["bookshelf", "bookshelf", "lamp"], mid=["bookshelf", "coffeetable", "bookshelf"], light=["chair"], dens=.6},
	"freezer": {wall=["fridge", "crate", "fridge"], mid=["meatrack", "meatrack", "crate"], light=["trash"], dens=.55},
	"laundry": {wall=["washer", "washer", "washer", "sink"], mid=["washer", "preptable"], light=["trash"], dens=.6},
	"server": {wall=["rack", "rack", "rack"], mid=["rack", "rack"], light=["chair"], dens=.6},
}
static func run(L: Level, sd: int):
	var r := RandomNumberGenerator.new(); r.seed = sd; var keep := {}; var used := {}
	var mark := func(p: Vector2, rad: int):
		for y in range(-rad, rad + 1): for x in range(-rad, rad + 1): keep[Vector2i(int(p.x) + x, int(p.y) + y)] = true
	mark.call(L.start, 1)
	for s in L.spawns: mark.call(s.p, 0)
	for s in L.items: mark.call(s.p, 0)
	for y in L.h + 1:
		for x in L.w + 1:
			var t := L.gv(x, y) if y < L.h else 0
			if y < L.h and (t in [Level.DOOR, Level.GLASS, Level.DRY] or (t == 0 and L.cell(x - 1, y) != L.cell(x, y))): for d in [-2, -1, 0, 1] if t == Level.DOOR or t == 0 else [-1, 0]: keep[Vector2i(x + d, y)] = true
			t = L.gh(x, y) if x < L.w else 0
			if x < L.w and (t in [Level.DOOR, Level.GLASS, Level.DRY] or (t == 0 and L.cell(x, y - 1) != L.cell(x, y))): for d in [-2, -1, 0, 1] if t == Level.DOOR or t == 0 else [-1, 0]: keep[Vector2i(x, y + d)] = true
	for q in L.props: _use(used, q)
	var cells := {}
	for y in L.h: for x in L.w:
		var c := L.cell(x, y)
		if c != ".": if not cells.has(c): cells[c] = []
		if c != ".": cells[c].append(Vector2i(x, y))
	for c in cells:
		var ty: String = L.rooms.get(c, {type="hall"}).type
		if L.rooms.get(c, {floor=""}).floor == "bare" or not S.has(ty): continue
		var set_: Dictionary = S[ty]; var area: int = cells[c].size(); var wi: int = r.randi() % set_.wall.size(); var budget := int(area * set_.dens * .34)
		# 靠墙
		var slots := []
		for q in cells[c]:
			for d in 4:
				var o: Vector2i = [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)][d]
				var t: int = [L.gh(q.x, q.y), L.gv(q.x + 1, q.y), L.gh(q.x, q.y + 1), L.gv(q.x, q.y)][d]
				if t == Level.SOLID: slots.append([q, d])
		_shuffle(slots, r)
		for s in slots:
			if budget <= 0: break
			var id: String = set_.wall[wi % set_.wall.size()]; var d: Dictionary = Props.D[id]; var sz := Vector2(d.s[0], d.s[1]); var rot: float = [0., PI / 2, PI, -PI / 2][s[1]]; var ctr := Vector2(s[0]) + Vector2(.5, .5); var n: Vector2 = [Vector2(0, -1), Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0)][s[1]]
			var p := ctr + n * (.5 - .1 - sz.y / 2.); 
			if sz.x > 1.3: p += n.orthogonal() * (.5 if r.randf() < .5 else -.5)
			if _try(L, id, p, rot, keep, used, c): budget -= maxi(1, int(sz.x * sz.y)); wi += 1
		# 中间
		if not set_.mid.is_empty() and area >= 20:
			var tries := area; var n2 := int(area * set_.dens / 9.) + 1; var mi := r.randi()
			while tries > 0 and n2 > 0:
				tries -= 1; var q: Vector2i = cells[c][r.randi() % area]; var id: String = set_.mid[mi % set_.mid.size()]; var rot: float = [0., 0., PI / 2][r.randi() % 3] if not id.begins_with("car") else [0., PI][r.randi() % 2]
				if _try(L, id, Vector2(q) + Vector2(.5, .5), rot, keep, used, c, true): n2 -= 1; mi += 1
		for i in int(area / 13.) if not set_.light.is_empty() else 0:
			var q: Vector2i = cells[c][r.randi() % area]
			if not used.has(q): L.add_prop(set_.light[r.randi() % set_.light.size()], Vector2(q) + Vector2(.5 + r.randf_range(-.2, .2), .5 + r.randf_range(-.2, .2)), r.randf() * TAU)
static func _use(u: Dictionary, q):
	for y in range(int(floor(q.p.y - q.s.y + .06)), int(floor(q.p.y + q.s.y - .06)) + 1): for x in range(int(floor(q.p.x - q.s.x + .06)), int(floor(q.p.x + q.s.x - .06)) + 1): u[Vector2i(x, y)] = true
static func _try(L: Level, id: String, p: Vector2, rot: float, keep: Dictionary, used: Dictionary, c: String, mid := false) -> bool:
	var d: Dictionary = Props.D[id]; var s := Vector2(d.s[0], d.s[1]) / 2.; if absf(fposmod(rot, PI) - PI / 2) < .1: s = Vector2(s.y, s.x)
	var m := .95 if mid else 0.
	for y in range(int(floor(p.y - s.y - m + .06)), int(floor(p.y + s.y + m - .06)) + 1):
		for x in range(int(floor(p.x - s.x - m + .06)), int(floor(p.x + s.x + m - .06)) + 1):
			var k := Vector2i(x, y); if L.cell(x, y) != c or used.has(k): return false
			if keep.has(k) and Rect2(p - s, s * 2.).grow(.3).intersects(Rect2(k, Vector2.ONE)): return false
	L.add_prop(id, p, rot); var q = L.props.back(); _use(used, q)
	if not _connected(L): L.props.pop_back(); return false
	return true
static func _connected(L: Level) -> bool:
	# 从出生点能走到所有敌人、道具和每扇门
	var blk := {}
	for q in L.props:
		if q.light or q.flat: continue
		for y in range(int(floor(q.p.y - q.s.y - .22)), int(floor(q.p.y + q.s.y + .22)) + 1): for x in range(int(floor(q.p.x - q.s.x - .22)), int(floor(q.p.x + q.s.x + .22)) + 1):
			if absf(x + .5 - q.p.x) < q.s.x + .22 and absf(y + .5 - q.p.y) < q.s.y + .22: blk[Vector2i(x, y)] = true
	var st := Vector2i(int(L.start.x), int(L.start.y)); var seen := {st: true}; var qu := [st]; var i := 0
	while i < qu.size():
		var a: Vector2i = qu[i]; i += 1
		for o in 4:
			var b: Vector2i = a + [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)][o]
			if seen.has(b) or blk.has(b) or L.cell(b.x, b.y) == ".": continue
			var t: int = [L.gv(a.x + 1, a.y), L.gv(a.x, a.y), L.gh(a.x, a.y + 1), L.gh(a.x, a.y)][o]
			if t == Level.SOLID or t == Level.GLASS or t == Level.DRY: continue
			seen[b] = true; qu.append(b)
	for s in L.spawns: if not seen.has(Vector2i(int(s.p.x), int(s.p.y))) and not s.has("far"): return false
	for s in L.items: if not seen.has(Vector2i(int(s.p.x), int(s.p.y))): return false
	var free := 0
	for y in L.h: for x in L.w: if L.cell(x, y) != "." and not blk.has(Vector2i(x, y)): free += 1
	return seen.size() >= free * .97
static func _shuffle(a: Array, r: RandomNumberGenerator):
	for i in range(a.size() - 1, 0, -1): var j := r.randi() % (i + 1); var t = a[i]; a[i] = a[j]; a[j] = t
