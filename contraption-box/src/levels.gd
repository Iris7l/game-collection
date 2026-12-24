class_name Levels
## 二十封来信：关卡搭建、目标、星级、来信文字
static func FWD() -> Vector3: return Vector3.FORWARD
const CH := [["青草匣", "grass", "外公留下的铺子重新开了门。"], ["海湾匣", "sea", "潮声从木板缝里传出来。"], ["沙谷匣", "sand", "风一吹，匣底便落下一层细沙。"], ["雪夜匣", "snow", "最后一只匣子，锁上没有钥匙孔。"]]
const ALL_ORDER := ["g1","g2","g3","g4","g5","s1","s2","s3","s4","s5","d1","d2","d3","d4","d5","w1","w2","w3","w4","w5"]
const BASE := ["wood", "plank", "wheel", "ram"]

static func info(id: String) -> Dictionary: return DATA[id]
static func unlocked_parts(id: String) -> Array:
	var a := BASE.duplicate()
	for k in ALL_ORDER:
		a.append_array(DATA[k].new)
		if k == id: break
	return a
static func open(id: String) -> bool:
	var i := ALL_ORDER.find(id)
	return i == 0 or Save.stars(ALL_ORDER[i - 1]) > 0 or Save.stars(id) > 0

## star3: [类型, 数值, 说明]
const DATA := {
	g1 = {name = "开匣", ch = 0, new = ["beam"], budget = 24, star3 = ["time", 15.0, "十五秒之内完成"], from = "住在街尾的孩子",
		text = "老板您好，我是街尾那家的孩子。您外公从前答应过我，等铺子重新开张，要让我看一回木头小车撞倒积木塔的样子。塔我已经搭好了，就摆在匣子里，搭得很用力，一般的风吹不倒它。请您千万别手下留情。",
		tip = "车已经停在起点。按“发动”，再按住 W 往前冲。想改装就先选下方的部件，再点车身。"},
	g2 = {name = "墙头的弓手", ch = 0, new = ["cannon", "frame"], budget = 58, star3 = ["lost", 2, "损失的部件不超过两件"], from = "木偶剧团团长",
		text = "敬启者：我们剧团新排了一出攻城的戏，演弓手的几只木偶却入戏太深，占着墙头怎么也不肯下来，连吃饭都要人递上去。眼看就要开演，只好请您想个办法，把他们从墙上请下来。墙倒是不必心疼，本来就是要拆的。",
		tip = "铜炮有后坐力，车身轻了会往后退。箭会扎坏木头，用护板挡一挡。"},
	g3 = {name = "过沟", ch = 0, new = ["bigwheel", "spring", "iron"], budget = 36, star3 = ["parts", 12, "用不超过十二件部件"], from = "邮差老周",
		text = "小老板，我送了三十年的信，最怕的就是匣子里这条路。前半截全是石头疙瘩，后半截横着一条沟，从前您外公总说要替我修，一直也没腾出空来。如今我膝盖不行了，想请您做一辆车，替我把这封信送到对面的旗子底下。",
		tip = "轮子越大，越能跨过沟坎。车身长一些，过沟时前轮先够到对岸。"},
	g4 = {name = "易碎品", ch = 0, new = ["grabber", "caster", "wedge"], budget = 40, star3 = ["time", 30.0, "三十秒之内送到"], from = "养鸟的何太太",
		text = "您好，我托人从很远的地方带回来一枚彩蛋，里面说不定还睡着什么。蛋就搁在您的车上，送到山坡那头的窝里就行。路上请慢些，也请您给它留一个安稳的座位，我上一回托的那位师傅，车倒是跑得很快。",
		tip = "彩蛋会放在发条心的正上方，不会自己固定。用木块或护板在四周围一圈，它就滚不下去了。"},
	g5 = {name = "红顶城", ch = 0, new = ["bomb", "weight"], budget = 60, star3 = ["time", 60.0, "一分钟之内攻下"], from = "玩具博物馆",
		text = "先生或女士：敝馆收藏的这座红顶城，是您外公二十九岁那年的作品。按他当年留下的字条，城建成之后必须由一位后辈亲手攻破，才算真正完工。我们等了很多年，如今总算等到铺子又亮起了灯。城上的火炮仍然能用，请务必小心。",
		tip = "先拆炮台再拆城。火药弹可以装在车头，撞上去就炸，但别离发条心太近。"},
	s1 = {name = "摆渡", ch = 1, new = ["barrel", "sail", "prop"], budget = 40, star3 = ["no", ["prop"], "不使用螺旋桨"], from = "渡口的看守人",
		text = "渡口的船去年冬天沉了，这几个月来，对岸的人想过来，只能站在水边朝我挥手。我听说您这里什么都能做，便冒昧写信问一问，能不能替我造一条船？样子难看些不要紧，只要不沉，又能靠到对岸的旗子边上就好。",
		tip = "浮桶越多，船吃水越浅。这里一直吹着向前的风，布帆装上就能走；想快一些，再在船尾加螺旋桨。"},
	s2 = {name = "熄灭的灯塔", ch = 1, new = ["flamer", "piston", "hinge"], budget = 50, star3 = ["cost", 34, "造价不超过三十四"], from = "灯塔看守的女儿",
		text = "父亲守了一辈子灯塔，上个月摔伤了腿，灯就再也没有亮过。昨晚有一条渔船在礁石边转了整整一夜，天亮才敢靠岸。塔的楼梯已经朽坏，人上不去了。请您想办法把塔下和塔顶的火盆点燃，让他从病床的窗口能够看见。",
		tip = "喷火筒的火能飞出四五格远。塔顶那盆可以用伸缩杆或长木梁把喷火筒举高，也可以干脆飞上去。"},
	s3 = {name = "穿过云环", ch = 1, new = ["gyro", "balloon", "wing"], budget = 46, star3 = ["time", 40.0, "四十秒之内穿完"], from = "退休的飞行员",
		text = "我年轻时开过飞机，如今眼睛坏了，再也上不了天。可我还记得穿过云层那一刻的样子：四周忽然安静下来，机翼底下全是光。匣子里的四只铜环，是照着我记忆里的航线挂的。请您替我再飞一次，飞完以后，写信告诉我云有多高。",
		tip = "定心仪能让机身保持平正，还能用方向键前倾和转弯。空格上升，Shift 下降，四只螺旋桨摆成方形最稳。"},
	s4 = {name = "搁浅的海盗船", ch = 1, new = ["repeater", "rocket"], budget = 62, star3 = ["lost", 10, "损失的部件不超过十件"], from = "渔村的村民",
		text = "海湾里漂来一条大船，挂着骷髅旗，搁在浅滩上动弹不得。起先我们还给船上的人送过淡水，谁知他们缓过气来，就开始拿弩箭射我们的渔网。村里商量了一晚上，决定请您来把船拆了，拆下来的木板，正好够我们修补码头。",
		tip = "船是木头做的，怕火也怕炮。浮桶能让你的车下水不沉。"},
	s5 = {name = "风里的火", ch = 1, new = ["bellows", "decoupler"], budget = 44, star3 = ["frac", 0.85, "村子保住八成五以上"], from = "磨坊主",
		text = "快来，磨坊旁边的草料堆起火了，风正往村子的方向吹。水井离得太远，提水根本来不及。您外公以前说过，火和人一样，没了去处便会自己安静下来，所以要么把火吹灭，要么在它前面拆出一条空地。我们先把老人和孩子带出来，剩下的就拜托您了。",
		tip = "风箱能吹灭正在烧的东西。也可以直接撞散草料堆和木栅栏，不让火传过去。"},
	d1 = {name = "千斤一柱", ch = 2, new = ["spike"], budget = 34, star3 = ["parts", 12, "用不超过十二件部件"], from = "石匠行会",
		text = "谷里这座石桥建成的时候，师傅夸口说它能站五百年。可是如今桥墩已经裂了，每天还有商队从底下经过，我们几个老石匠夜里睡不踏实，决定趁没人的时候把它放倒。石头的脾气我们都清楚，不必一块一块去敲，只要找对了承重的那一根。",
		tip = "上面的重量都压在桥墩上。桥墩断了，桥面会自己掉下来，记得留好退路。"},
	d2 = {name = "流星锤", ch = 2, new = ["rotor", "chain"], budget = 60, star3 = ["lost", 3, "损失的部件不超过 3 件"], from = "驼队首领",
		text = "谷口原本只有一座瞭望塔，后来不知是谁又添了两座，三座塔从早到晚盯着我们，骆驼都吓得不肯走路。听说您外公造过一种会转圈的铁家伙，站在原地便能扫平一片。年轻时我没赶上看，不知道如今还有没有这个机会。",
		tip = "转盘上接铁链，铁链末端挂铁坠，转起来就是流星锤。底盘要足够重，否则先飞出去的会是你自己。"},
	d3 = {name = "借来的王冠", ch = 2, new = ["trigger"], budget = 56, star3 = ["time", 45.0, "四十五秒之内带回"], from = "一位不愿署名的演员",
		text = "说来惭愧，我演了一辈子国王，戴的一直是纸糊的王冠。下个月是我的最后一场，我想戴一回真的。沙丘后面的高台上就供着一顶，守卫们也不过是一群发条小人。只借一个晚上，散场以后，我一定亲手把它送回去，顺便向他们道歉。",
		tip = "铜爪碰到王冠时按 R 抓牢。可以开车撞塌高台再捡，也可以从空中取走。把它带回起点的圆圈里。"},
	d4 = {name = "会走的塔", ch = 2, new = ["saw"], budget = 70, star3 = ["time", 40.0, "四十秒之内拦下"], from = "守着果园的老夫妇",
		text = "昨天夜里地面一直在震，今早推开门，看见一座木塔正从沙丘那边朝我们的果园走过来。它走得很慢，可是一步也不停。我们俩年纪大了，搬不动，也不想搬，这几棵树是孩子们小时候种下的。请您在它走到院墙之前把它拦住。",
		tip = "塔的重量全在底下的木架上。飞锯、铁矛和火都很管用，打断它的腿，它就再也走不动了。"},
	d5 = {name = "沙城之王", ch = 2, new = [], budget = 95, star3 = ["lost", 8, "损失的部件不超过八件"], from = "沙城的使者",
		text = "我奉国王之命前来送信。陛下在城里坐了太久，城墙一年比一年高，如今连太阳也照不进来，他却仍然不肯走出那扇门。大臣们私下商量，与其让他一个人待在黑暗里，不如请外人来推倒这些墙。请不要伤了他的自尊，只要让他从王座上下来就好。",
		tip = "正面有城门，两侧有炮台。先想好从哪一面进去，再决定带什么。"},
	w1 = {name = "雪坡", ch = 3, new = [], budget = 44, star3 = ["time", 20.0, "二十秒之内登顶"], from = "山上的气象员",
		text = "山上的雪已经封了路，我这里还剩三天的煤。广播里说你们镇上开了一家什么都能造的铺子，我便用最后一只信鸽把这封信捎下去。坡很陡，中间还有一道冰坎，寻常的车爬到一半就会滑回去。如果您能上来，我请您喝一杯热的。",
		tip = "车越重越难爬坡。大轮的力气更足，焰火筒能在最陡的地方推一把。"},
	w2 = {name = "一根火柴", ch = 3, new = [], budget = 26, star3 = ["cost", 14, "造价不超过十四"], cap = 26, from = "节俭的烟花匠",
		text = "仓库里存着三十年来没有卖出去的烟花，如今受了潮，谁也不敢搬动。我打算一次把它们全部点了，算是给镇上放一场迟来的烟火。只是做了一辈子小本生意，我实在舍不得多花钱，听说您手艺好，能不能只用一点点材料，就让它们一个接一个地响起来？",
		tip = "这一关造价有上限。看清火药桶之间的距离，只要点着第一个，剩下的会自己传下去。"},
	w3 = {name = "守夜", ch = 3, new = [], budget = 85, star3 = ["frac", 0.8, "小屋保住八成以上"], from = "林中小屋的主人",
		text = "每到这个时节，山谷里的骨头兵就会爬起来，顺着灯光往有人的地方走。它们不是坏心肠，只是忘了自己已经死去，还想回家烤一烤火。可是我的屋子太小，实在容不下它们。请您陪我守过这一夜，等天亮了，它们便会各自散去。",
		tip = "敌人会从三面分批过来，直扑小屋。连弩、飞锯和喷火筒都很合适，跑起来比站着强。"},
	w4 = {name = "齿轮上山", ch = 3, new = [], budget = 60, star3 = ["parts", 24, "用不超过二十四件部件"], from = "钟楼的敲钟人",
		text = "钟楼的大齿轮裂了，全镇的钟一起停在四点十分。新的齿轮已经铸好，却没有人能把它运上山坡。这几天镇上的人过得颠三倒四，面包房半夜出炉，学校傍晚才打上课铃。请您务必把它送到钟楼脚下，让大家重新知道现在是什么时候。",
		tip = "齿轮放在车的后面，很沉。把铜爪装在车尾，倒车碰到它，按 R 抓牢再往坡上拖。车要有足够的重量和抓地力。"},
	w5 = {name = "外公的匣子", ch = 3, new = [], budget = 120, star3 = ["time", 90.0, "九十秒之内让它停下"], from = "外公",
		text = "孩子，等你读到这封信，铺子应该已经重新热闹起来了。这只匣子里装着我做过的最大的一件东西，我把它造得太结实，也太固执，上了发条以后，连我自己都停不住它，只好锁起来。它的胸口有一颗和你手里一样的发条心。去让它歇一歇吧，不必难过，好的机关本来就是要被人拆开，再重新装起来的。往后的匣子，就由你来做了。",
		tip = "巨人的发条心藏在胸甲后面。打断双腿让它倒下，胸甲便会震裂，发条心也会慢慢走完；也可以飞到它面前，直接轰开胸口。"},
}

static func build(id: String, s: Stage) -> void: Levels.new().call("_" + id, s)
func _dress(s: Stage, trees: Array, n: int, clear := 6.0) -> void:
	s.scatter(trees, n, 1.6, 2.6, func(x, z): return absf(x) > s.size.x / 2 - 4.2 or (z < -s.size.y / 2 + 4), false)
	s.scatter(["rock_single_A", "rock_single_C", "rock_single_E", "rock_single_D"], int(n * .7), 1.4, 3.0, func(x, _z): return absf(x) > clear, false)
func _raze(s: Stage, n: Array, f: float, t: String) -> void: s.goals.append({t = "raze", s = n, f = f, text = t})
func _down(s: Stage, t: String, kinds := []) -> void: s.goals.append({t = "down", k = kinds, text = t})
func _zone(s: Stage, x: float, z: float, r: float, y = null) -> int: s.zones.append({p = Vector3(x, s.height(x, z) if y == null else y, z), r = r}); return s.zones.size() - 1
func _reach(s: Stage, z: int, t: String) -> void: s.goals.append({t = "reach", z = z, text = t})

func _g1(s: Stage) -> void:
	s.size = Vector2(26, 34); s.start = Vector3(0, 0, 11); s.path([Vector2(0, 17), Vector2(0, 2), Vector2(0, -8)], 3.4); s.build_ground()
	s.begin("塔", 0, -5)
	for y in 7:
		for x in range(-1, 2):
			for z in range(-1, 2):
				if y > 4 and absi(x) + absi(z) > 1: continue
				s.put(["crate", "wood", "plaster"][(x + y + z + 9) % 3], x, y, z)
	s.put("cone", 0, 7, 0); s.end(); for c in s.structs["塔"].chunks: c.hp *= .55; c.hp_max = c.hp
	for x in [-5, 5]:
		s.begin("垛%d" % x, x, -3); for y in 3: for i in range(-1, 2): if absi(i) + y < 3: s.put("crate", i, y, 0)
		s.end(false)
	for x in [-3.4, 3.4]: s.fig("folk", x * 2, 2, null, PI)
	_raze(s, ["塔"], .6, "撞毁积木塔的六成"); _dress(s, ["tree_single_A", "tree_single_B"], 26)
	for q in [[-9, 6, "building_home_A_red"], [9, 4, "building_home_B_blue"], [9.5, -8, "building_windmill_red"]]: s.prop(q[2], q[0], q[1], 3.0, -signf(q[0]) * PI / 2)
func _g2(s: Stage) -> void:
	s.size = Vector2(30, 40); s.start = Vector3(0, 0, 14); s.path([Vector2(0, 20), Vector2(0, -20)], 3.0); s.build_ground()
	s.begin("墙", 0, -8); s.wall(-8, 0, -2, 0, 4, {battle = true}); s.wall(2, 0, 8, 0, 4, {battle = true}); s.wall(-1, 0, 1, 0, 1, {y = 3, battle = true}); s.put("gate", -1, 0, 0); 
	for x in range(-8, 9): s.put("stone", x, 3, -1); s.put("timber", x, 2, -1) if x % 2 == 0 else null
	for x in range(-8, 9, 2): s.put("timber", x, 1, -1); s.put("timber", x, 0, -1)
	s.end(); var top := s.height(0, -8) + 4.0
	for x in [-6.5, -3.0, 3.0, 6.5]: s.fig("archer", x, -9, top)
	s.fig("knight", -3, -3, null, PI, false); s.fig("knight", 3, -3, null, PI, false)
	_down(s, "让墙头的弓手全部下来", ["archer"]); _dress(s, ["tree_single_A", "tree_single_B"], 34)
	for q in [[-11, 8, "building_tavern_red"], [11, 6, "building_market_red"]]: s.prop(q[2], q[0], q[1], 3.0, -signf(q[0]) * PI / 2)
func _g3(s: Stage) -> void:
	s.size = Vector2(22, 56); s.start = Vector3(0, 0, 22); s.path([Vector2(0, 28), Vector2(0, -28)], 3.0); s.bumps(4, 15, .75, 1.3); s.trench(-6, 1.1, 3.0, .5); s.ridge(-14, 4.0, 1.5); s.build_ground()
	for i in 6: s.loose("crate", -2.5 + i, 1.0, 0)
	_reach(s, _zone(s, 0, -23, 2.6), "把车开到对面的旗子底下"); s.prop("flag_blue", 3, -23, 6.0); _dress(s, ["tree_single_A", "tree_single_B"], 46, 5.0)
	s.prop("building_home_A_blue", 7, -24, 3.2, -PI / 2)
func _g4(s: Stage) -> void:
	s.size = Vector2(24, 52); s.start = Vector3(0, 0, 20); s.path([Vector2(0, 26), Vector2(-3, 8), Vector2(3, -6), Vector2(0, -26)], 3.2); s.ridge(4, 7, 2.2); s.ridge(-10, 6, 1.6); s.bumps(-4, 0, .3, 2.0); s.build_ground()
	s.loose("egg", s.start.x, s.start.z, 0, 0, "蛋").set_meta("cargo", true); s.set_meta("cargo", true)
	for i in 5: s.loose("crate", -4 + i * 2.1, 11.5)
	s.goals.append({t = "deliver", tag = "蛋", z = _zone(s, 0, -20, 3.0), n = 1, text = "把彩蛋完好地送进窝里"}); s.goals.append({t = "keep", tag = "蛋", text = "彩蛋不能碎"})
	_dress(s, ["tree_single_B", "trees_B_medium"], 40, 5.0); s.prop("building_home_B_red", 7, -20, 3.2, -PI / 2)
	for a in 9: s.prop("resource_lumber", cos(a * TAU / 9) * 3.3, -20 + sin(a * TAU / 9) * 3.3, 2.0, -a * TAU / 9, false)
func castle(s: Stage, n: String, x: float, z: float, w: int, d: int, h: int, o := {}) -> void: ## 方城：四角塔、城门、主楼
	s.begin(n, x, z)
	for q in [[-w, -d], [w, -d], [-w, d], [w, d]]: s.tower(q[0], q[1], h + 2, o.get("roof", true))
	for t in o.get("tur", []): s.put("turret", t[0], h if t.size() < 3 else t[2], t[1])
	s.wall(-w + 2, d, -2, d, h, {battle = true}); s.wall(2, d, w - 2, d, h, {battle = true}); s.put("gate", -1, 0, d); s.put("stone", -1, 0, d) ; s.wall(-1, d, 1, d, h - 3, {y = 3, battle = true}) if h > 3 else null; s.wall(1, d, 1, d, mini(3, h))
	s.wall(-w + 2, -d, w - 2, -d, h, {battle = true}); s.wall(-w, -d + 2, -w, d - 2, h, {battle = true}); s.wall(w, -d + 2, w, d - 2, h, {battle = true})
	var k: int = o.get("keep", 0)
	if k > 0:
		for y in k: for i in range(-2, 3): for j in range(-2, 2): if absi(i) == 2 or j == -2 or j == 1: s.put("window" if y % 3 == 2 and (i + j) % 2 == 0 else ("stoneb" if (i + j + y) % 4 == 0 else "stone"), i, y, j)
		for i in range(-2, 3): for j in [-1, 0]: if absi(i) < 2: s.put("floor", i, k - 1, j)
		if o.get("gable", true):
			for i in range(-2, 3): s.put("roof", i, k, -2, 0); s.put("roof", i, k, 1, 2); s.put("plaster" if absi(i) == 2 else "timber", i, k, -1); s.put("plaster" if absi(i) == 2 else "timber", i, k, 0); s.put("roof", i, k + 1, -1, 0); s.put("roof", i, k + 1, 0, 2)
			s.put("flag", 0, k + 2, 0) if false else null
	s.end()
func _g5(s: Stage) -> void:
	s.size = Vector2(34, 46); s.start = Vector3(0, 0, 17); s.path([Vector2(0, 23), Vector2(0, -8)], 3.2); s.hill(-12, 8, 6, 1.6); s.hill(12, 5, 5, 1.2); s.build_ground()
	castle(s, "红顶城", 0, -9, 6, 5, 4, {keep = 7, tur = [[-4, 5], [4, 5]]})
	for q in [[-3, 5], [3, 5]]: s.fig("archer", q[0], -9 + q[1], s.height(0, -9) + 5.0) if false else null
	for x in [-3.0, 0.0, 3.0]: s.fig("knight", x, -1, null, PI, false)
	for x in [-9, 9]: s.loose("tnt", x, -3); s.loose("tnt", x + 1, -3)
	for q in [[-11, 10], [-12, 12], [-10, 13], [11, 8], [12, 10]]: s.loose("sheep", q[0], q[1], 0, q[0] * 1.7)
	_raze(s, ["红顶城"], .5, "拆毁红顶城的一半"); _dress(s, ["tree_single_A", "tree_single_B", "trees_A_medium"], 40, 9)
func _s1(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(24, 58); s.start = Vector3(0, 0, 23); s.water = -0.5; s.trench(-1, 17, 4.0, 3.0); s.w.wind = Vector3(0, 0, -7); s.build = Vector3i(9, 8, 11); s.start.z = 13; s.build_ground()
	_reach(s, _zone(s, 0, -19.6, 3.4), "让船靠上对岸"); s.prop("flag_blue", 3.4, -22.5, 6.0); s.prop("building_home_B_blue", -6, -24, 3.2, 0); s.prop("building_watermill_blue", 7.5, -22, 3.0, -PI / 2)
	for q in [[-6, 2], [5, -6], [-4, -10], [7, 6]]: s.prop("rock_single_E", q[0], q[1], 7.0, q[0], true, 2.6)
	for q in [[-8, 9], [8, -2], [-9, -4], [9, 11]]: s.prop("waterlily_A", q[0], q[1], 4.0, q[0], false, s.water - s.height(q[0], q[1]) + .1)
	s.scatter(["tree_single_B", "rock_single_C"], 16, 1.6, 2.4, func(_x, z): return z < -20 or z > 20, false)
func _s2(s: Stage) -> void:
	s.theme = "grass"; s.size = Vector2(28, 42); s.start = Vector3(0, 0, 14); s.path([Vector2(0, 21), Vector2(0, -6)], 2.8); s.mesa(0, -10, 6, 5, 1.6, 5); s.build_ground()
	s.begin("灯塔", 0, -10); s.tower(0, 0, 7, false); s.put("brazier", 0, 7, 0, 0, "塔顶火盆"); s.end()
	for x in [-5, 5]: s.begin("座%d" % x, x, -4); s.put("pillar", 0, 0, 0); s.put("brazier", 0, 1, 0, 0, "火盆"); s.end()
	s.goals.append({t = "light", n = 3, text = "点燃三只火盆"}); _dress(s, ["tree_single_B"], 24, 8); s.prop("building_home_A_blue", -9, 6, 3.2, PI / 2); s.fig("folk", -6, 6, null, PI)
	for q in [[9, 9], [10, 7]]: s.loose("barrel", q[0], q[1])
func _s3(s: Stage) -> void:
	s.theme = "grass"; s.size = Vector2(34, 56); s.start = Vector3(0, 0, 22); s.hill(-9, 0, 8, 4); s.hill(8, -14, 9, 5); s.build_ground()
	for q in [[0, 7, 12, 0.0], [-5, 9, 2, .5], [2, 11, -9, -.6], [7, 9, -19, -.3]]: s.goals.append({t = "ring", p = Vector3(q[0], q[1], q[2]), yaw = q[3], text = "依次穿过四只铜环"})
	for q in [[-11, 13, 14], [11, 15, 4], [-10, 16, -12], [10, 13, -20], [-3, 17, -24]]: s.prop("cloud_big" if q[0] < 0 else "cloud_small", q[0], q[2], 2.0, q[0], false, q[1])
	_dress(s, ["tree_single_A", "trees_A_medium", "tree_single_B"], 60, 7); s.prop("building_church_red", 11, 10, 3.4, -PI / 2); s.prop("building_windmill_red", -12, 12, 3.4, PI / 2)
func _s4(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(34, 48); s.start = Vector3(0, 0, 18); s.water = -0.7; s.trench(-12, 9.5, 2.2, 5.0); s.path([Vector2(0, 24), Vector2(0, 4)], 3); s.build_ground()
	s.begin("海盗船", 0, -11, 0, -2.0) # 船身沿 x
	for y in 4:
		var L: int = [6, 7, 8, 9][y]
		for x in range(-L, L + 1): for z in [-2, 2] if y > 0 else [-1, 1]: s.put("wood", x, y, z)
		for z in range(-1, 2): s.put("wood", -L, y, z); s.put("wood", L, y, z)
		if y == 0: for x in range(-L, L + 1): s.put("wood", x, 0, 0)
	for x in range(-8, 9): for z in range(-1, 2): s.put("timber" if x % 4 == 0 and z == 0 else "floor", x, 3, z) if x % 4 != 0 or z != 0 else s.put("timber", x, 3, z)
	for x in [-4, 0, 4]: for y in range(1, 3): s.put("timber", x, y, 0)
	for x in [-4, 4]: for y in range(4, 10): s.put("timber", x, y, 0)
	for x in [-4, 4]: s.put("flag", x, 10, 0)
	for x in range(6, 10): for z in range(-2, 3): if x in [6, 9] or absi(z) == 2: s.put("plasterw" if z % 2 == 0 else "plaster", x, 4, z)
	s.put("turret", -6, 4, 0); s.put("turret", 2, 4, 0); s.end()
	for x in [-2.0, 0.0, 6.0]: s.fig("bonearch", x, -11, 2.45 if x < 5 else 2.5)
	_raze(s, ["海盗船"], .45, "拆毁海盗船的四成半"); s.scatter(["tree_single_B", "rock_single_C", "rock_single_E"], 30, 1.6, 2.8, func(x, z): return absf(x) > 9 and z > 2, false)
	for q in [[-12, 10], [12, 12]]: s.prop("building_home_B_blue", q[0], q[1], 3.2, -signf(q[0]) * PI / 2)
func _s5(s: Stage) -> void:
	s.theme = "grass"; s.size = Vector2(38, 40); s.start = Vector3(-8, 0, 13); s.w.wind = Vector3(6, 0, 0); s.build_ground()
	s.begin("草料", -9, -4); for y in 3: for x in range(-2, 3): for z in range(-1, 2): if absi(x) + y < 4: s.put("crate", x, y, z)
	s.end(); s.set_meta("fire", ["草料"])
	s.begin("栅栏", -6, -4); for x in range(0, 6): s.put("crate", x, 0, 0); s.put("crate", x, 0, 1); 
	for x in range(0, 6, 2): s.put("crate", x, 1, 0)
	s.end()
	s.begin("村子", 3, -4); s.house(0, -2, 5, 4, 2); s.end(); s.begin("村子二", 9, -6); s.house(0, 0, 5, 4, 2); s.end(); s.begin("村子三", 3, 3); s.house(0, 0, 5, 4, 2); s.end()
	s.goals.append({t = "protect", s = ["村子", "村子二", "村子三"], f = .6, time = 45.0, text = "四十五秒后，村子保住六成以上"})
	for q in [[12, 4], [14, 2], [13, 7]]: s.fig("folk", q[0], q[1], null, PI / 2)
	s.fig("mage", 11, 8, null, PI / 2); _dress(s, ["tree_single_B"], 26, 14); s.prop("building_windmill_red", -14, -12, 3.6, 0)
func _d1(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(30, 40); s.start = Vector3(0, 0, 14); s.path([Vector2(0, 20), Vector2(0, -20)], 4); s.mesa(-12, -5, 3, 9, 3.0, 1.0); s.mesa(12, -5, 3, 9, 3.0, 1.0); s.build_ground()
	s.begin("石桥", 0, -5)
	for x in [-5, 0, 5]: for y in 6: for z in [0, 1]: s.put("stoneb" if (x + y + z) % 3 == 0 else "stone", x, y, z)
	for x in range(-8, 9): for z in range(-1, 3): s.put("stone", x, 6, z); 
	for x in range(-8, 9): for z in [-1, 2]: if x % 2 == 0: s.put("battle", x, 7, z)
	for x in [-6, 6]: s.put("pillar", x, 7, 0); s.put("cone", x, 8, 0) if false else null
	s.end()
	for x in [-3.0, 2.5]: s.fig("bone", x, -4.5, s.height(0, -5) + 7.0)
	_raze(s, ["石桥"], .7, "让石桥塌掉七成"); s.scatter(["rock_single_C", "rock_single_E", "rock_single_A"], 40, 2, 4, func(x, _z): return absf(x) > 6, false)
func _d2(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(34, 44); s.start = Vector3(0, 0, 15); s.path([Vector2(0, 22), Vector2(0, 0), Vector2(-9, -8)], 3); s.hill(13, 8, 6, 2); s.build_ground(); var i := 0
	for q in [[-8, -5], [8, -5], [0, -12]]:
		i += 1; s.begin("塔%d" % i, q[0], q[1]); s.tower(0, 0, 7, true); s.end(); s.fig("archer", q[0], q[1], s.height(q[0], q[1]) + 7.05)
	for x in [-2.0, 2.0]: s.fig("bone", x, 0, null, PI, false)
	for n in 3: _raze(s, ["塔%d" % (n + 1)], .4, "推倒%s瞭望塔" % ["左边的", "右边的", "远处的"][n])
	s.scatter(["rock_single_C", "rock_single_E"], 30, 2, 4, func(x, _z): return absf(x) > 12, false)
func _d3(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(32, 50); s.start = Vector3(0, 0, 18); s.path([Vector2(0, 25), Vector2(0, -8)], 3); s.ridge(4, 6, 1.8); s.build_ground()
	s.begin("高台", 0, -11)
	for y in 5: for x in range(-2, 3): for z in range(-2, 3): if maxi(absi(x), absi(z)) <= [2, 2, 1, 1, 1][y] and (y in [1, 4] or maxi(absi(x), absi(z)) == [2, 2, 1, 1, 1][y]): s.put("stone" if (x + z + y) % 3 else "stoneb", x, y, z)
	s.end(); s.loose("crown", 0, -11, 5.0, 0, "王冠")
	for q in [[-4, -7], [4, -7], [0, -5]]: s.fig("knight", q[0], q[1], null, PI, false)
	for x in [-7, 7]: s.begin("哨%d" % x, x, -9); s.tower(0, 0, 3, false); s.end(); s.fig("archer", x, -9, s.height(x, -9) + 3.0)
	s.goals.append({t = "deliver", tag = "王冠", z = _zone(s, 0, 18, 3.4), n = 1, text = "把王冠带回起点的圆圈里"}); s.scatter(["rock_single_C", "rock_single_E", "tree_single_B"], 34, 1.8, 3.4, func(x, _z): return absf(x) > 10, false)
func _d4(s: Stage) -> void:
	s.theme = "dusk"; s.size = Vector2(30, 60); s.start = Vector3(0, 0, 17); s.path([Vector2(0, 30), Vector2(0, -30)], 6); s.build_ground()
	s.begin("木塔", 0, -23)
	for y in 3: for x in [-2, 2]: for z in [-2, 2]: s.put("timber", x, y, z)
	for y in range(3, 11): for x in range(-2, 3): for z in range(-2, 3): if maxi(absi(x), absi(z)) == 2 or y in [3, 7]: s.put("floor" if maxi(absi(x), absi(z)) < 2 else ("plasterw" if y == 5 and (x + z) % 2 == 0 else ("wood" if y < 5 else "plaster")), x, y, z)
	for x in range(-2, 3): for z in range(-2, 3): if maxi(absi(x), absi(z)) < 2: s.put("floor", x, 10, z)
	s.put("turret", 0, 11, 2); s.put("turret", -2, 11, -2); s.put("flag", 2, 11, -2); var b := s.end(); b.set_meta("walk", {v = .62, dir = Vector3.BACK, to = 40.0})
	for x in [-1.2, 1.2]: s.fig("bonearch", x, -21.5, s.height(0, -23) + 11.0)
	for x in [-4.0, 4.0, -5.5, 5.5]: s.fig("bone", x, -17, null, PI, false)
	s.begin("院墙", 0, 24); s.wall(-5, 0, 5, 0, 2, {m = "plaster"}); s.end(); s.goals.append({t = "stop", s = "木塔", zmax = 21.0, text = "在走到院墙之前拦住木塔"})
	for q in [[-9, 25], [9, 25], [-11, 21], [11, 22], [-6, 27], [6, 27]]: s.prop("tree_single_B", q[0], q[1], 3.0, q[0], false)
	s.prop("building_home_A_red", 0, 27.5, 3.2, PI); s.scatter(["rock_single_C", "tree_single_A"], 40, 1.8, 3, func(x, _z): return absf(x) > 9, false)
func _d5(s: Stage) -> void:
	s.theme = "sand"; s.size = Vector2(44, 56); s.start = Vector3(0, 0, 22); s.path([Vector2(0, 28), Vector2(0, -12)], 4); s.mesa(0, -12, 10, 8, 1.0, 5); s.hill(-17, 10, 6, 2.4); s.hill(17, 12, 6, 2.4); s.build_ground(); s.build = Vector3i(9, 9, 13)
	castle(s, "沙城", 0, -12, 8, 6, 5, {keep = 9, gable = false, tur = [[-6, 6], [6, 6], [0, -6]]}); var y := s.height(0, -12)
	s.fig("king", 0, -12.5, y + 9.0, PI, true, "王"); s.structs["沙城"].body.set_meta("noroof", true)
	for x in [-5.0, 5.0]: s.fig("archer", x, -8.5, null)
	for x in [-4.0, -1.5, 1.5, 4.0]: s.fig("knight", x, -2, null, PI, false)
	for x in [-11, 11]: s.begin("外哨%d" % x, x, 2); s.tower(0, 0, 4, false); s.end(); s.fig("archer", x, 2, s.height(x, 2) + 4.0)
	s.goals.append({t = "down", k = ["king"], text = "让国王离开王座"}); s.scatter(["rock_single_C", "rock_single_E"], 40, 2, 4.4, func(x, _z): return absf(x) > 15, false)
func _w1(s: Stage) -> void:
	s.theme = "snow"; s.size = Vector2(24, 58); s.start = Vector3(0, 0, 23); s.path([Vector2(0, 29), Vector2(0, 14)], 3); s.mesa(0, -30, 30, 16, 9.0, 24); s.ridge(-2, 2.2, .7); s.build_ground()
	_reach(s, _zone(s, 0, -21, 3), "登上山顶"); s.prop("building_tower_A_red", 5, -23, 3.6, -.6); s.prop("flag_blue", -3, -22, 6.0); s.scatter(["tree_single_A", "trees_A_medium"], 60, 1.6, 2.6, func(x, _z): return absf(x) > 6, false)
	for x in [-5, -4, -3, 3, 4, 5]: s.loose("crate", x, 8, 0) ## 中间留出车道，散箱卡住轮底会让人莫名其妙地失败
func _w2(s: Stage) -> void:
	s.theme = "snow"; s.size = Vector2(34, 42); s.start = Vector3(0, 0, 15); s.path([Vector2(0, 21), Vector2(0, 8)], 3); s.build_ground(); var n := 0
	for q in [[0, 6], [-2, 3], [-4, 0], [-6, -3], [-8, -6], [2, 3], [4, 0], [6, -3], [8, -6]]:
		n += 1; s.begin("药%d" % n, q[0], q[1]); s.put("tnt", 0, 0, 0); s.put("tnt", 1, 0, 0) if absi(q[0]) > 5 else null; s.end()
	for x in [-9, 9]: s.begin("仓%d" % x, x - 2, -12); s.house(0, 0, 5, 4, 3); s.put("tnt", 2, 0, 2) ; s.end()
	s.begin("主仓", -3, -13); s.house(0, 0, 7, 5, 3); s.put("tnt", 3, 0, 1); s.put("tnt", 3, 0, 3); s.end()
	for q in [[-6, -8], [6, -8], [-3, -9], [0, -8], [3, -9]]: s.loose("tnt", q[0], q[1])
	_raze(s, ["主仓", "仓-9", "仓9"], .5, "把三座仓库炸掉一半以上"); _dress(s, ["tree_single_A"], 40, 12)
func _w3(s: Stage) -> void:
	s.theme = "snow"; s.size = Vector2(44, 44); s.start = Vector3(0, 0, 3); s.path([Vector2(0, 22), Vector2(0, -22)], 2.6); s.path([Vector2(-22, 0), Vector2(22, 0)], 2.6); s.build_ground(); s.begin("小屋", -3, 9); s.house(0, 0, 6, 5, 2); for c in s.end().chunks: c.hp *= 5.0; c.hp_max = c.hp
	s.set_meta("night", true); s.goals.append({t = "protect", s = ["小屋"], f = .5, time = 60.0, text = "守到天亮，小屋保住一半以上"})
	s.set_meta("waves", [[2, 5, "bone"], [14, 6, "bone"], [24, 3, "bonearch"], [30, 7, "bone"], [42, 8, "bone"], [48, 1, "bonelord"]]); s.set_meta("house", Vector3(0, 0, 11)); _dress(s, ["tree_single_A", "trees_A_medium"], 60, 16)
	for q in [[-6, 14], [6, 14], [5, -3], [-5, -3]]: s.begin("灯%d%d" % q, q[0], q[1]); s.put("brazier", 0, 0, 0); var b := s.end(); s.w.light_up(b.chunks[0])
func _w4(s: Stage) -> void:
	s.theme = "snow"; s.size = Vector2(24, 54); s.start = Vector3(0, 0, 17); s.path([Vector2(0, 27), Vector2(0, -27)], 3.6); s.mesa(0, -26, 30, 14, 3.0, 17); s.build_ground()
	var g := s.w.spawn_single("gearprop", Transform3D(Basis.IDENTITY, Vector3(0, s.height(0, 23.5) + .2, 23.5))); g.chunks[0].tag = "齿轮"; g.chunks[0].hp = 1e9; g.chunks[0].hp_max = 1e9
	s.goals.append({t = "deliver", tag = "齿轮", z = _zone(s, 0, -19, 4.6), n = 1, text = "把齿轮运到钟楼脚下"}); s.prop("building_church_red", 0, -24.5, 4.2, 0); s.scatter(["tree_single_A", "trees_A_medium"], 50, 1.6, 2.6, func(x, _z): return absf(x) > 6.5, false)
	for q in [[-2, 4], [2, 2]]: s.fig("bone", q[0], q[1], null, PI, false)
func titan(s: Stage, x: float, z: float, k := 0) -> void:
	s.begin("巨人", x, z)
	for sd in [-2, 2]:
		for y in 5: for i in [0, 1]: for j in [0, 1]: s.put("iron" if y == 0 else ("wood" if y != 2 else "stone"), sd + (i if sd > 0 else -i), y, j)
	for y in range(5, 11): for i in range(-3, 4): for j in range(-1, 3):
		var shell := absi(i) == 3 or j == -1 or j == 2 or y == 5 or y == 10
		if shell and not (absi(i) == 3 and y == 10): s.put("iron" if j == 2 and absi(i) < 2 and y in [7, 8, 9] and k > 0 else ("wood" if (i + y) % 3 else "plaster"), i, y, j)
	for y in range(6, 8): s.put("timber", 0, y, 0) if y < 8 else null
	s.put("core_b", 0, 8, 1, 0, "心"); s.put("core_b", 0, 8, 0, 0, "心")
	for sd in [-4, 4]:
		for y in range(6, 11): for j in [0, 1]: s.put("stone" if y == 6 else "wood", sd, y, j)
		s.put("turret", sd, 11, 0)
	for i in range(-1, 2): for j in range(0, 2): for y in [11, 12]: s.put("plasterw" if y == 12 else "wood", i, y, j)
	s.put("cone", 0, 13, 0); var b := s.end(); b.set_meta("walk", {v = .5, dir = Vector3.BACK, to = 30.0, stomp = true})
func _w5(s: Stage) -> void:
	s.theme = "snow"; s.size = Vector2(40, 60); s.start = Vector3(0, 0, 22); s.path([Vector2(0, 30), Vector2(0, -30)], 7); s.set_meta("night", true); s.build_ground(); s.build = Vector3i(9, 9, 13)
	titan(s, 0, -20, 0); s.goals.append({t = "break", tag = "心", text = "让巨人的发条心停下来"})
	for x in [-9.0, -6.0, 6.0, 9.0]: s.fig("bone", x, -10, null, PI, false)
	for x in [-10, 10]: s.begin("残墙%d" % x, x, 4); s.wall(-2, 0, 2, 0, 3); s.end()
	for q in [[-12, 14], [12, 14], [-12, -2], [12, -2]]: s.begin("灯%d%d" % q, q[0], q[1]); s.put("brazier", 0, 0, 0); var b := s.end(); s.w.light_up(b.chunks[0])
	_dress(s, ["tree_single_A", "trees_A_medium"], 60, 15)

# ---------- 远行：按种子生成 ----------
const MODS := {wind = ["横风", "一路都有大风从侧面吹来"], hard = ["老石料", "城砖更加结实"], powder = ["火药库", "城里堆满了火药桶"], guard = ["戒严", "守军多了一倍"], guns = ["重炮", "城头多了两座炮台"], calm = ["薄雾", "守军打起了瞌睡"]}
static func expedition(seed_: int, depth: int, s: Stage) -> void:
	var L := Levels.new(); var r := s.rng; r.seed = hash([seed_, depth]); var boss := depth % 6 == 5; s.theme = ["grass", "sand", "snow", "dusk", "stone"][r.randi() % 5]; var mod: String = MODS.keys()[r.randi() % 6] if depth > 0 else "calm"; var big := mini(depth, 12)
	s.size = Vector2(38, 50); s.start = Vector3(0, 0, 18); s.build = Vector3i(9, 9, 11); s.path([Vector2(0, 25), Vector2(r.randf_range(-3, 3), 6), Vector2(0, -8)], 3.2)
	for i in 3: s.hill(r.randf_range(9, 17) * (1 if r.randf() < .5 else -1), r.randf_range(-4, 14), r.randf_range(4, 7), r.randf_range(.8, 2.4))
	if r.randf() < .4 and depth > 1: s.bumps(4, 10, .4, 1.4)
	if mod == "wind": s.w.wind = Vector3(8 * (1 if r.randf() < .5 else -1), 0, 0)
	s.set_meta("mod", mod); s.build_ground(); var foes := 2 + big / 2 + (3 if mod == "guard" else 0); var z0 := -10.0; var y := s.height(0, z0)
	if boss: L.titan(s, 0, -18, 1 if depth > 6 else 0); s.goals.append({t = "break", tag = "心", text = "击碎巨人的发条心"})
	else:
		match r.randi() % 4:
			0:
				var w := 5 + r.randi() % 3; var h := 3 + mini(2, big / 3); var tur := [[-w + 2, 5], [w - 2, 5]] if depth > 1 else []
				if mod == "guns": tur.append_array([[-w + 2, -5], [w - 2, -5]])
				L.castle(s, "城", 0, z0, w, 5, h, {keep = 5 + r.randi() % 4, tur = tur, roof = r.randf() < .7}); L._raze(s, ["城"], minf(.62, .34 + .025 * big), "拆毁城堡" if big > 1 else "拆毁这座城的三成以上")
			1:
				var ns := []; var n := 3 + mini(2, big / 3)
				for i in n: var nm := "屋%d" % i; s.begin(nm, -13 + i * (26.0 / n), z0 + r.randf_range(-3, 3)); s.house(0, 0, 4 + r.randi() % 2, 4, 2 + r.randi() % 2); s.end(); ns.append(nm)
				L._raze(s, ns, minf(.7, .45 + .025 * big), "拆毁被占领的村屋")
			2:
				var ns := []; var n := 2 + mini(3, big / 2)
				for i in n: var nm := "塔%d" % i; var x := -11 + i * (22.0 / maxi(1, n - 1)); var z := z0 + (i % 2) * -5; s.begin(nm, x, z); s.tower(0, 0, 5 + r.randi() % 4, r.randf() < .6); s.end(); ns.append(nm); if i % 2 == 0: s.fig("archer", x, z, s.height(x, z) + 5.1) if false else null
				L._raze(s, ns, minf(.66, .42 + .025 * big), "推倒塔群")
			3:
				s.begin("堡", 0, z0); s.wall(-7, 4, 7, 4, 4, {battle = true}); s.wall(-7, -3, -7, 3, 3); s.wall(7, -3, 7, 3, 3)
				for q in 4 + big / 3: s.put("stone2", -3 + (q % 2) * 4, 0 + q / 2, 0) 
				s.end(); s.fig("bonelord", 0, z0 - 1.5, null, PI, true, "王"); for i in mini(3, 1 + big / 3) - 1: s.fig("bonelord", -8 + 16 * i, z0 + 6, null, PI, true, "王%d" % i)
				L._down(s, "击倒所有头目" if big > 2 else "击倒躲在墙后的头目", ["bonelord"])
		if depth >= 2: ## 第三站起再添一桩差事
			match (r.randi() % 3):
				0: s.begin("前哨", (8 if r.randf() < .5 else -8), 4); s.tower(0, 0, 4 + big / 2, true); s.end(); L._raze(s, ["前哨"], .5, "推倒路边的前哨")
				1:
					for i in 2 + big / 2: s.fig("bonearch", -10 + 20.0 * i / (1 + big / 2), 3 + (i % 2) * 2, null, PI, true, "哨%d" % i)
					L._down(s, "击倒全部弓手", ["bonearch"])
				2: s.begin("粮仓", (9 if r.randf() < .5 else -9), 3); s.house(0, 0, 5, 4, 2); s.end(); L._raze(s, ["粮仓"], .5, "拆掉敌人的粮仓")
	for i in foes: s.fig("bone" if r.randf() < .6 else "bonearch", r.randf_range(-9, 9), r.randf_range(-3, 1), null, PI, mod == "calm")
	if mod == "powder": for i in 10: s.loose("tnt", r.randf_range(-9, 9), z0 + r.randf_range(-3.5, 7))
	var tough := (1.4 if mod == "hard" else 1.0) * (1.0 + .13 * depth) ## 越往远处走，砖石越结实
	for k in s.structs: for c in s.structs[k].chunks: if c.hp < 1e6: c.hp *= tough; c.hp_max = c.hp
	L._dress(s, ["tree_single_A", "tree_single_B"], 34, 14)

static func sandbox(theme: String, s: Stage) -> void:
	s.theme = theme; s.size = Vector2(60, 60); s.start = Vector3(0, 0, 20); s.build = Vector3i(15, 12, 17); s.hill(-22, 8, 8, 3); s.hill(22, -4, 9, 4); s.bumps(26, 29, .4, 2.0); s.path([Vector2(0, 30), Vector2(0, -20)], 3.4)
	if theme == "sand": s.water = -.7; s.trench(-24, 4, 2.6, 3.0)
	s.build_ground(); s.scatter(["tree_single_A", "tree_single_B"], 40, 1.6, 2.6, func(x, _z): return absf(x) > 24, false)
static func spawn_set(kind: String, s: Stage, p: Vector3) -> void: ## 沙盒里放建筑
	var L := Levels.new(); var n := "%s%d" % [kind, Time.get_ticks_usec()]
	match kind:
		"城堡": L.castle(s, n, p.x, p.z, 6, 5, 4, {keep = 7, tur = []})
		"高塔": s.begin(n, p.x, p.z); s.tower(0, 0, 9); s.end()
		"村屋": s.begin(n, p.x - 2, p.z - 2); s.house(0, 0, 5, 4, 2); s.end()
		"石墙": s.begin(n, p.x, p.z); s.wall(-5, 0, 5, 0, 4, {battle = true}); s.end()
		"火药桶": for i in 6: s.loose("tnt", p.x + (i % 3) - 1, p.z + i / 3, 0)
		"木箱堆": s.begin(n, p.x, p.z); for y in 4: for i in range(-3 + y, 4 - y): s.put("crate", i, y, 0)
		"骑士": for i in 4: s.fig("knight", p.x + (i % 2) * 1.2, p.z + (i / 2) * 1.2, null, PI, false)
		"弓手": for i in 4: s.fig("archer", p.x + (i % 2) * 1.2, p.z + (i / 2) * 1.2, null, PI, true)
		"骨头兵": for i in 6: s.fig("bone", p.x + (i % 3) * 1.1, p.z + (i / 3) * 1.1, null, PI, false)
		"羊群": for i in 7: s.loose("sheep", p.x + (i % 3) * 1.4, p.z + (i / 3) * 1.4, 0, randf() * TAU)
		"铁砧": s.loose("anvil", p.x, p.z, 14)
		"玩具": s.loose("robot", p.x, p.z, .4); s.loose("cube", p.x + 1.6, p.z, 0)
		"炮台": s.begin(n, p.x, p.z); s.put("stone", 0, 0, 0); s.put("turret", 0, 1, 0); s.end()
		"巨人": L.titan(s, p.x, p.z)
	if kind == "木箱堆": s.end(false)
