class_name Auto
# 自动通关，用于检查流程与数值。参数: auto [log] [runs=N] [L=..] [reg=..]
static var M: Main; static var runs := 3; static var n := 0; static var brk := 0
static func start(m: Main, a: Array) -> void:
	M = m; for x in a: if x.begins_with("runs="): runs = int(x.substr(5))
	Game.new_game(9, "m"); Game.opt.diff = 1
	for x in a: if x.begins_with("skill="): Bot.skill = float(x.substr(6))
	M.fade.modulate.a = 0
	for x in a: if x.begins_with("case="): case(x.substr(5)); return
	loop()
static func case(c: String) -> void:   # 单项检查
	var S: Dictionary = Game.S; S.L = 5; S.yin = ["bamboo", "kiln", "snow", "abyss"]; S.flags.pages = [1, 2, 3, 4]; S.flags.pei_home = true; S.runs = 5
	match c:
		"tower": M.go_hub(); await M.get_tree().process_frame; await M.tower(); print("LOG tower=", S.tower, " exp=", S.exp, " stones=", S.stones)
		"spar": S.love.peizhao = 2; M.go_hub(); await M.get_tree().process_frame; await M.spar(); print("LOG love=", S.love.peizhao)
		"ending": S.yin.append("void"); for i in 3: pick = i; await M.ending(); print("LOG end ", S.ending, " ng=", S.ng, " yin=", S.yin)
		"pass": S.age = Game.lifespan() + 1; await M.go_hub(); print("LOG gen=", Game.S.gen, " L=", Game.S.L, " age=", Game.S.age, "/", Game.lifespan(), " arts=", Game.S.arts.size())
	await M.get_tree().process_frame; print("LOG hub=", M.hub != null, " END"); M.get_tree().quit()
static var pick := 0
static func loop() -> void:
	while n < runs:
		M.go_hub(); await M.get_tree().process_frame
		while Game.left() <= 0: await M.get_tree().process_frame
		prep()
		if Game.can_major() and Game.S.mats[str(Game.S.L / 3 + 1)] > 0: await M.breakthrough(); print("LOG 突破 -> L", Game.S.L, " ", Game.S.talents); brk += 1; continue
		n += 1; var r := 0
		for i in 5: if MapView.unlocked(i) and MapView.E_of(i) <= Game.S.L + 1.3: r = i
		M.start_run(r); await M.get_tree().process_frame
		while M.hub == null: await M.get_tree().process_frame
		print("LOG run %d reg=%d L=%d exp=%d/%d age=%d/%d stones=%d arts=%d yin=%s score=%d pages=%s" % [n, r, Game.S.L, Game.S.exp, Data.need_exp(Game.S.L), Game.S.age, Game.lifespan(), Game.S.stones, Game.S.arts.size(), Game.S.yin, Game.score(), Game.S.flags.get("pages", [])])
	print("LOG END"); M.get_tree().quit()
static func prep() -> void:
	var S: Dictionary = Game.S
	while Game.can_minor(): Game.minor()
	for a in S.arts.duplicate():
		if Game.equipped(a.uid): continue
		if a.k == "sword": if a.r > Game.art(S.sword).r: Bag.equip(a)
		if a.k == "sword": continue
		var A: Array = S.skills if a.k == "skill" else S.hearts; var ns := Game.skill_slots() if a.k == "skill" else Game.heart_slots()
		for i in ns: if Game.art(A[i]) == null or Game.art(A[i]).r < a.r: Bag.equip(a, i); break
	for a in S.arts.duplicate(): if not Game.equipped(a.uid): S.stones += Game.art_value(a); S.arts.erase(a)
	for u in [S.sword] + S.skills + S.hearts:
		var a = Game.art(u); if a and a.r < 4 and S.stones > [40, 100, 260, 700][a.r]: S.stones -= [40, 100, 260, 700][a.r]; a.r += 1; Game.reroll(a)
	while S.herbs.mu >= 2 and S.herbs.tu >= 1 and S.pills.huiyuan < 4: S.herbs.mu -= 2; S.herbs.tu -= 1; S.pills.huiyuan += 2
	while S.pills.cuiti > 0 and S.cuiti < 10: S.pills.cuiti -= 1; S.cuiti += 1
static func node(x: Expedition) -> int: return x.avail().pick_random()
static func choose(_m: Main, t: String, o: Array, _x: Dictionary) -> int:
	if t.begins_with("突破"): return 0
	if t == "画的缺口": return pick
	if t in ["歇脚处", "登天梯"]: return 0
	if t == "坊市": return o.size() - 1
	if t == "灵泉" and Game.run.hp < .6: return 0
	var k := []; for i in o.size(): if o[i].size() < 2 or o[i][1]: k.append(i)
	return k.pick_random()
static func cards(_m: Main, l: Array, _o: Dictionary) -> int:
	for c in l: c.queue_free()
	return 0
