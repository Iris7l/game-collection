class_name Talk extends Node
## 开局与对话。每句话都按说话人的身份写，选项写清楚后果。
static var STARTS := [
	{"name": "独行客", "hard": "偏难", "desc": "一个人，一把短刃，几天的干粮。没有牵挂，也没有人在身后。", "open": "走了十一天的盐路，横舟的桅杆终于从地平线上升了起来。", "make": func(m: Main) -> void:
	G.money = 90
	G.stock = {"口粮": 5, "绷带": 5}
	m.talker.join(12, "短刃", "布", "", "", Vector3(-104, 0, 74))
},
	{"name": "散伙的商队", "hard": "适中", "desc": "三个伙计，货被劫了，东家也跑了。好在人都还在，也都认识路。", "open": "货没了，东家也没了。剩下三个人坐在城外的沙地上，商量往后怎么办。", "make": func(m: Main) -> void:
	G.money = 210
	G.stock = {"口粮": 9, "绷带": 8, "粗布": 3}
	for t in [[14, "砍刀", "力量", 26.0], [10, "短刃", "医术", 20.0], [9, "徒手", "劳作", 22.0]]:
		var x: Person = m.talker.join(t[0], t[1], "布", "", "", Vector3(-104, 0, 74))
		x.skill[t[2]] = t[3]
		x.look = {"pack": t[1] == "徒手"}
},
	{"name": "逃潮的一家", "hard": "艰难", "desc": "五口人从低处逃上来，身上带伤，手里没有像样的兵器。人多，但是都不会打架。", "open": "水是半夜来的。天亮时一家人站在高处往回看，屋顶已经不见了。", "make": func(m: Main) -> void:
	G.money = 60
	G.stock = {"口粮": 11, "绷带": 6, "木料": 6}
	var su: String = Director.SUR[G.rng.randi() % Director.SUR.size()]
	for i in 5:
		var x: Person = m.talker.join([9, 8, 6, 5, 7][i], ["短刃", "徒手", "徒手", "徒手", "徒手"][i], "布", ["男", "女", "女", "男", "男"][i], su + ["守田", "桂枝", "晚晴", "石头", "归舟"][i], Vector3(-104, 0, 74))
		x.skill["耕作"] = 22.0
		if i in [0, 3]:
			x.hp["左腿" if i == 0 else "左臂"] = 38.0
},
	{"name": "断臂的老兵", "hard": "适中", "desc": "打了半辈子仗，左臂留在了旱井。本事还在，只是身边已经没有人了。", "open": "旧部的坟在旱井边上，立了七块木牌。看完他们，路又只剩下一条。", "make": func(m: Main) -> void:
	G.money = 160
	G.stock = {"口粮": 6, "绷带": 6}
	var x: Person = m.talker.join(33, "砍刀", "皮", "", "", Vector3(-104, 0, 74))
	x.lost["左臂"] = ""
	x.hp["左臂"] = 0.0
	x.look = {"age": 0.9}
	x.scars.append({"part": "左臂", "by": "拆船帮", "day": 0, "kind": "断"})
}]
var who: Actor
var npc: Actor

func join(lv: float, wp: String, ar: String, sex: String, nm: String, at: Vector3) -> Person:
	var x: Person = G.root.director.make(G.US, "队员", lv, wp, ar, at, "", nm, sex)
	x.money = 0
	x.joined = 1
	jobs_default(x)
	return x
static func jobs_default(x: Person) -> void:
	x.jobs = {}
	for j in Brain.JOBS: x.jobs[j] = 3
	x.jobs["救护"] = 1
	x.jobs["搬扶"] = 1
	x.jobs["建造"] = 2
	x.jobs["拆铁"] = 0
	x.jobs["采集"] = 0
	x.jobs["操练"] = 4
	for t in [["医术", "救护"], ["劳作", "晒盐"], ["耕作", "种植"], ["锻造", "锻造"]]:
		if x.skill[t[0]] > 15.0: x.jobs[t[1]] = 1

func open(a: Actor, t: Actor) -> void:
	who = a
	npc = t
	if G.root.hud == null: return
	a.turn(atan2(t.position.x - a.position.x, t.position.z - a.position.z), 1.0)
	if npc.p.squad == "讨债队" and G.base.raid.get("talk", "") == "来":
		G.root.director.parley_start(a)
		return
	if npc.p.squad == "讨债队" and G.base.raid.get("talk", "") == "等": _demand()
	else: _main(_greet())
func _demand() -> void:
	var n: int = G.base.raid.pay
	var d: Director = G.root.director
	var war := func():
		G.root.hud.close_dialog()
		d.parley_break("话谈崩了，拆船帮的人拔出了兵器。")
	var half := func():
		if not d.parley_half():
			say("你们这几个人，也配跟我讲价？%d张，一张都不能少。" % n, [["给你。", func(): _paid(n)], ["那就没什么好谈的了。", war]])
		elif G.money < n / 2: say("一半也拿不出来，那你还谈什么？", [["那就没什么好谈的了。", war]])
		else: say("看你们人手不少，今天就当交个朋友。一半就一半，下回可没有这个价。", [["拿去吧。（%d张盐票）" % (n / 2), func(): _paid(n / 2)], ["我改主意了，一张也不给。", war]])
	say("这一带的地，向来是拆船帮说了算。你们在这里盖房子、支炉灶，事先也没有打过招呼。拿%d张盐票出来，我们马上就走，往后几天不会有人来打扰你们。" % n, [["钱给你们，请回吧。（%d张盐票）" % n, func(): _paid(n)], ["我们刚落脚，最多只能给一半。", half], ["我们不欠谁的钱。要动手就来。", war], bye("让我们商量一下。")])
func _paid(n: int) -> void:
	if G.money < n:
		say("钱不够。你们有什么可以变卖的，赶紧去凑，我等不了多久。", [bye("我去想想办法。")])
		return
	if G.base.raid.get("talk", "") != "等": return
	G.root.director.parley_pay(n)
	say("数目对了。你们是明白人，好好过日子吧。", [bye("慢走。")])
func say(text: String, opts: Array) -> void: G.root.hud.dialog(npc, text, opts)
func bye(t := "没别的事了。") -> Array: return [t, func(): G.root.hud.close_dialog()]
func pick(a: Array) -> String: return a[G.rng.randi() % a.size()]

func _greet() -> String:
	var p := npc.p
	var sour: bool = G.rel(G.US, p.faction) < -10.0
	match p.role:
		"掌柜":
			return "坐吧。底舱这家店开了二十年，见过各种各样的人进来，也见过他们被抬出去。你要喝水、要睡觉，还是要找人？" if not sour else "店里不想惹麻烦，你有话快说。"
		"大夫":
			return "先让我看看伤。能走的自己走到床边，不能走的叫人抬过去，费用事后再算。"
		"铁匠":
			return "兵器在架上，价钱写在牌子上。别拿手指试刃口，上个月就有人为这个去看了大夫。"
		"货郎":
			return "吃的用的都有，就是盐不能多买，盐政司盯得紧。"
		"工头":
			return "城里总有搬不完的东西。肯出力气的，今天就能领到钱。"
		"书吏":
			return "办什么事？交罚金在这边，领悬赏也在这边，请把话说清楚，我要记到簿子上。"
		"待雇":
			return _drifter()
		"提举":
			return "横舟能有今天，靠的是井和规矩。你若守规矩，城里自然有你的位置。"
		"头目":
			return "敢一个人走到我面前，胆子不小。说吧，来做什么？"
		"行商":
			return "我们只走路，不站队。你有盐有布，我都收。"
	if p.faction == "盐政司": return pick(["公务在身，有事去官署说。", "东边不太平，出城的话天黑前回来。", "进城可以，兵器收好，不要在街上拔出来。"])
	if p.faction == "拆船帮": return "看什么看？没事就走远一点。"
	return pick(["听说%s现在归%s了，水又要涨价。" % [_well()[0], _well()[1]], "这几天井水有点发苦，我奶奶说过，水发苦就是要回潮。", "你们从外面来？外面的盐壳上最近常见到成群的盐虱。", "我在这船底下住了一辈子，还没见过海是什么样子。", "招工处天天要人，钱不多，胜在当天就给。", "东南边那座灯塔早就不亮了，附近有只背船蟹，大得像间屋子，离它远一点。"])
func _well() -> Array:
	var k: String = G.wells.keys()[G.rng.randi() % 3]
	return [k, G.wells[k]]
func _drifter() -> String:
	var p := npc.p
	return "我叫%s。%s你要是缺人手，一天%d张盐票，管饭就行。" % [p.name, p.origin, _wage(p)]
func _wage(p: Person) -> int:
	var h: Dictionary = Rules.B["雇佣"]
	return roundi(h["日薪基础"] + p.power() * h["日薪每点战力"])
func _sign(p: Person) -> int:
	var h: Dictionary = Rules.B["雇佣"]
	return roundi(h["签约基础"] + p.power() * h["签约每点战力"] * 0.6)

func _main(text: String) -> void:
	var o := []
	var p := npc.p
	var back := func(): _main("还有别的事吗？")
	match p.role:
		"掌柜":
			o.append(["这附近有什么活路？", func(): _ways()])
			o.append(["给我们开几张床。（每人每天十二张盐票）", func():
				var k := 0
				for x in G.us():
					var a := G.act(x.id)
					if a and a.up() and a.flat(npc.position) < 40.0:
						var b = G.root.world_api.spots("底舱旅店", "bed").filter(func(s): return s.user == null and not s.has("hold"))
						if b and k < b.size():
							a.brain.command({"k": "歇", "t": b[k]})
							k += 1
				say("床在里屋，自己过去就行。被褥是上个月洗的。" if k else "床都满了，明天再来问吧。", [bye()])
			])
			o.append(["看看你卖的吃食。", func(): G.root.hud.trade(npc, ["口粮", "海蓬子", "盐虱肉"])])
		"大夫":
			o.append(["请你给我们的人看伤。（按伤势收费）", func(): _doctor()])
			o.append(["买些绷带和药。", func(): G.root.hud.trade(npc, ["绷带", "药膏"])])
			o.append(["想装一条义肢。", func(): G.root.hud.trade(npc, ["木制义肢", "铁制义肢"])])
		"铁匠":
			o.append(["看看兵器和护甲。", func(): G.root.hud.trade(npc, ["短刃", "砍刀", "长柄", "重锤", "弩", "皮甲", "甲片衣", "板甲", "铁锭", "废铁"])])
			o.append(["有蟹壳片要卖。", func(): G.root.hud.trade(npc, ["蟹壳片", "废铁", "铁锭"])])
		"货郎", "行商":
			o.append(["看看货。", func(): G.root.hud.trade(npc, ["口粮", "绷带", "木料", "废铁", "粗布", "纤维", "海蓬子", "盐", "铁锭"])])
		"工头":
			o.append(["有没有当天结钱的短工？", func(): _labour()])
			o.append(["有没有跑腿的活？", func(): _contract()])
		"书吏":
			var fine := 0
			for x in G.us(): fine += int(ceil(x.wanted.get(p.faction, 0.0) * 120.0))
			if fine > 0:
				o.append(["替我们的人交罚金。（%d张盐票）" % fine, func():
					if G.money < fine: say("钱不够就不要排队了，后面还有人等着。", [bye()])
					else:
						G.money -= fine
						for x in G.us():
							x.wanted.erase(p.faction)
							if x.captive_of == p.faction: G.root.release(x, "罚金交清，看守放了人")
						say("收到，案子销了。下回不要再让我看见你们的名字。", [bye()])
				])
			o.append(["拆船帮的悬赏怎么算？", func(): say("活的送进牢房，交给看守就行，每人六十张盐票，头领鲁大疤六百。死的我们不收，城里没有地方埋。", [["知道了。", back]])])
			if G.rel(G.US, p.faction) < 0.0:
				o.append(["捐一笔钱，请官署对我们客气些。（二百张盐票）", func():
					if G.money >= 200:
						G.money -= 200
						G.add_rel(p.faction, 12.0, "我们向官署捐了钱")
						say("我会照实记下来，上面的人看得到。", [bye()])
					else:
						say("等你有了二百张再来说这句话。", [bye()])
				])
		"待雇":
			if G.us().size() >= 12: o.append(["我们队里已经满了。", func(): G.root.hud.close_dialog()])
			else: o.append(["跟我们走吧。（签约%d张盐票，日薪%d）" % [_sign(p), _wage(p)], func(): _hire()])
			o.append(["说说你会些什么。", func(): say(_skills(p), [["知道了。", back]])])
		"头目":
			if G.rel(G.US, p.faction) > -90.0:
				var due := 150 + G.us().size() * 40
				o.append(["交一笔过路钱，往后互不相扰。（%d张盐票）" % due, func():
					if G.money >= due:
						G.money -= due
						G.add_rel("拆船帮", 30.0, "我们交了过路钱")
						say("爽快。我会跟底下人说一声，见了你们让条路。", [bye()])
					else:
						say("空着手来谈，你当我这里是善堂？", [bye()])
				])
	if p.faction == G.town_owner and p.role == "守卫" and who.carrying: _hand_in(o)
	if G.contract.get("to", "") == p.name: o.append(["%s，东西送到了。" % p.name, func(): _done()])
	if p.role == "工头" and G.contract.get("kind", "") == "收" and G.count(G.contract.item) >= G.contract.n: o.append(["你要的%s凑齐了。" % G.contract.item, func(): _done()])
	if G.flags.has("肯归_%d" % p.id) or (p.captive_of == G.US and p.caged != ""): _captive(o)
	if p.faction == G.US and p != who.p: o.append(["最近怎么样？", func(): say(_mood(p), [bye("好好歇着。")])])
	o.append(bye())
	say(text, o)

func _ways() -> void:
	say("路有三条，都不好走，可是都走得通。招工处的丁把头天天要人搬货，当天给钱，饿不死。城外到处是船上掉下来的废铁，自己带把力气去拆，石老锚论斤收。再有就是出东门去井边，那里要人也死人，盐政司和拆船帮抢了好几年，谁都缺帮手。你要是想要自己的地方，就往低处走，低处有卤水，能晒盐。只是记得留意井水，水一发苦就赶紧往高处搬。", [["低处在哪里？", func(): say("过了裂谷上的桥，东南那一片最低，盐壳底下全是卤水。西边也有几处洼地，离城近，但是来往的人多，眼睛也多。", [bye("多谢。")])], bye("多谢，我记下了。")])
func _skills(p: Person) -> String:
	var l := p.skill.keys()
	l.sort_custom(func(a, b): return p.skill[a] > p.skill[b])
	return "%s\n\n我最拿得出手的是%s和%s，%s也还过得去。你要是指望我%s，那就要失望了。" % [p.origin, l[0], l[1], l[2], {"攻击": "打头阵", "防御": "站在前面挨刀", "医术": "给人缝伤口", "锻造": "打铁", "耕作": "种地", "潜行": "偷偷摸摸", "建造": "盖房子"}.get(l[-1], l[-1])]
func _mood(p: Person) -> String:
	if p.worst_wound() != "": return "%s还在疼，走路的时候忍一忍就过去了。你不用管我，先看看别人。" % p.worst_wound()
	if p.unpaid > 0: return "我不是计较的人，不过工钱已经欠了%d天了。" % p.unpaid
	if p.hunger > 1.0: return "说实话，有点饿。"
	if p.scars.size() > 3: return "身上的疤多了几道，阴天会痒。大夫说这是好事，说明长上了。"
	return pick(["还行。昨天梦见海了，醒过来满嘴都是咸味。", "能吃饱，有地方睡，比去年强多了。", "我在想，等攒够了钱，要不要给自己打一把好一点的刀。", "没什么，刚才在听风。你听，船壳里有回声。"])
func _hire() -> void:
	var p := npc.p
	var c := _sign(p)
	if G.money < c:
		say("我也想跟你走，可是空口白话的亏我吃过。等你凑够%d张盐票再来吧。" % c, [bye()])
		return
	G.money -= c
	p.faction = G.US
	p.role = "队员"
	p.wage = _wage(p)
	p.joined = G.today()
	p.wanted = {}
	jobs_default(p)
	npc.brain.drop()
	npc.st = Actor.S.IDLE
	G.chronicle("%s入了伙。" % p.name)
	G.squad_changed.emit()
	G.root.tip("入伙")
	say("行。我的东西不多，现在就能走。", [bye("走吧。")])
func _doctor() -> void:
	var l := G.us().filter(func(x):
		var a := G.act(x.id)
		return a and a.flat(npc.position) < 30.0 and x.caged == "" and x.worst_wound() != ""
	)
	var fee := 0
	for x in l:
		for q in x.hp:
			if x.bleed.has(q) or (not x.bandaged.has(q) and x.hp[q] < 70.0 and not x.lost.has(q)): fee += 12
	if l.is_empty():
		say("没有要处理的伤。静养就好，床空着，可以躺。", [bye()])
		return
	say("%d个人要处理，一共%d张盐票。包好以后要卧床，床钱每天四十五。" % [l.size(), fee], [["请动手吧。", func():
		if G.money < fine_or(fee): say("钱不够我也会先止血，剩下的以后再说。", [bye("多谢。")])
		G.money = maxi(0, G.money - fee)
		for x in l:
			for q in x.hp:
				if x.bleed.has(q) or x.hp[q] < 70.0: x.bandage(q, 62.0)
		for x in l:
			var a := G.act(x.id)
			if a.look is Look: a.look.wounds()
		if G.money > 0:
			say("包好了。这几天不要沾水，也不要拿重东西。", [bye("多谢。")])
	], bye("先不用了。")])
func fine_or(v: int) -> int: return v
func _labour() -> void:
	var l := G.us().filter(func(x):
		var a := G.act(x.id)
		return a and a.up() and a.flat(npc.position) < 160.0 and x.can_walk() and x.total_bleed() < 0.004
	)
	say("码头那边有货要扛，一趟四张盐票，扛多少算多少，扛不动了随时可以走。天黑收工，第二天早上再来接着扛。你们来几个人？", [["附近的%d个人都去。" % l.size(), func():
		for x in l: haul(G.act(x.id))
		G.root.hud.close_dialog()
	], ["我一个人去。", func():
		haul(who)
		G.root.hud.close_dialog()
	], bye("今天算了。")])
static func haul(a: Actor) -> void:
	var from := Nav.snap(Vector3(-69.8, 0, -29.0))
	var to := Nav.snap(Vector3(-109, 0, 4.5))
	if from.distance_to(a.position) > 260.0: return
	a.brain.command({"k": "做", "t": {"k": "工", "say": "扛货", "pos": from + Vector3(a.p.id % 3 - 1, 0, 0), "near": 1.6, "anim": "PickUp_Table", "need": 1.5, "done": func(x: Actor) -> void:
		x.brain.order = {"k": "做", "t": {"k": "工", "say": "扛货", "pos": to + Vector3(0, 0, x.p.id % 3 - 1), "near": 1.6, "anim": "PickUp_Table", "need": 1.5, "done": func(y: Actor) -> void:
			var pay := 4
			if G.contract.is_empty() and y.p.skill["力量"] > 30.0: pay = 5
			G.money += pay
			y.p.learn("力量", Rules.gain(y.p.skill["力量"], y.p.skill["力量"] + 8.0, 0.05))
			y.p.learn("劳作", 0.03)
			if G.clock() < 21.0 and y.p.total_bleed() < 0.004 and y.p.can_walk(): haul(y)
			else:
				G.say("%s收了工。" % y.p.name, "事", y.p.id)
		}}
	}})
	a.p.look.haul = true   # 记着这份短工，天亮了自己接着去；玩家另下命令就算辞了
func _contract() -> void:
	if G.contract:
		say("手上那件还没办完，一件一件来。", [["那件我不做了。", func():
			G.contract = {}
			say("行，我另外找人。", [bye()])
		], bye()])
		return
	var l := []
	var it: Array = [["废铁", 24, 420], ["海蓬子", 30, 260], ["盐虱肉", 8, 160], ["粗布", 6, 280]][(G.today() + 1) % 4]
	l.append(["收%s%d份，给%d张盐票。" % [it[0], it[1], it[2]], {"kind": "收", "item": it[0], "n": it[1], "pay": it[2], "name": "收%s" % it[0]}])
	var w: Array = Region.WELLS[G.today() % 3]
	if G.wells[w[0]] == G.town_owner:
		var c: Array = G.root.director.fit(w[0])
		if c: l.append(["给%s的%s送一包药，给一百四十张盐票。" % [w[0], c[0].name], {"kind": "送", "to": c[0].name, "at": Vector3(w[1], 0, w[2]), "pay": 140, "name": "送药去%s" % w[0]}])
	say("眼下有这几件。做不做给句话，三天之内要见到结果。", l.map(func(t): return [t[0], func():
		G.contract = t[1]
		G.contract.until = G.day + 3.0
		G.say("接下了丁把头的活：%s" % t[0], "要事")
		G.root.hud.close_dialog()
	]) + [bye("再看看。")])
func _done() -> void:
	var c := G.contract
	if c.kind == "收" and not G.take(c.item, c.n): return
	G.money += c.pay
	G.contract = {}
	G.add_rel(G.town_owner, 3.0, "我们办妥了%s" % c.name)
	G.add_rel("平民", 2.0)
	G.say("办完了%s，拿到%d张盐票。" % [c.name, c.pay], "财")
	say("辛苦了，这是说好的数目，你点一点。", [bye("没错，多谢。")])
func _hand_in(o: Array) -> void:
	var c: Actor = who.carrying
	if c.p.faction != "拆船帮" or c.p.dead: return
	var pay := 600 if c.p.leader else 60
	o.append(["把%s交给你们。（悬赏%d张盐票）" % [c.p.name, pay], func():
		var cell = G.root.world_api.spots("盐政司牢房", "cage").filter(func(s): return s.user == null)
		if cell.is_empty():
			say("牢房满了，你等两天再送来。", [bye()])
			return
		G.money += pay
		G.add_rel("盐政司", 4.0 if not c.p.leader else 25.0, "我们送来了拆船帮的人")
		G.root.put_in(who, cell[0])
		c.p.captive_of = "盐政司"
		say("人我们收下了，钱你点一点。", [bye()])
	])
func _captive(o: Array) -> void:
	var p := npc.p
	if G.flags.has("肯归_%d" % p.id) and G.us().size() < 12:
		o.append(["放你出来，以后跟我们一起做事。", func():
			G.flags.erase("肯归_%d" % p.id)
			G.root.release(p, "")
			p.faction = G.US
			p.role = "队员"
			p.squad = ""
			p.wage = _wage(p)
			p.joined = G.today()
			jobs_default(p)
			G.chronicle("%s从笼子里出来，成了我们的人。" % p.name)
			G.squad_changed.emit()
			say("好。以前的事我不提，你也别提。", [bye()])
		])
	o.append(["放你走，给你们的人带句话。", func():
		var f := p.faction
		G.root.release(p, "")
		G.add_rel(f, 12.0, "我们放了%s" % p.name)
		say("我会照实说的。", [bye("走吧。")])
	])
	if p.faction == "拆船帮":
		o.append(["让你们的人拿钱来赎。", func():
			var v := 90 if not p.leader else 700
			G.root.release(p, "")
			G.money += v
			G.say("拆船帮送来%d张盐票，领走了%s。" % [v, p.name], "财")
			G.root.hud.close_dialog()
		])
