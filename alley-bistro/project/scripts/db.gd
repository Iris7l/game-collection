class_name DB
## 全部数值与文字都在这里：菜谱、家当、每晚安排、剧情。

# ---------------------------------------------------------------- 食材
const ING := {
	"tomato": {"name": "番茄", "chop": "tomato_c"},
	"egg": {"name": "鸡蛋"},
	"greens": {"name": "青菜", "chop": "greens_c"},
	"pepper": {"name": "青椒", "chop": "pepper_c"},
	"meat": {"name": "五花肉", "chop": "meat_c"},
	"shrimp": {"name": "鲜虾"},
	"noodle": {"name": "面条"},
	"dough": {"name": "面团"},
	"rice": {"name": "米饭"},
	"tomato_c": {"name": "番茄片"}, "greens_c": {"name": "青菜段"},
	"pepper_c": {"name": "青椒丝"}, "meat_c": {"name": "肉丝"},
}

# ---------------------------------------------------------------- 下锅的配方
# t 做熟要几秒；ok 最佳火候持续几秒；over 过火多久之后烧焦（0 表示不会焦）
const COOK := {
	"wok": [
		{"in": ["egg", "tomato_c"], "out": "tomato_egg", "t": 7.0},
		{"in": ["greens_c"], "out": "greens", "t": 5.0},
		{"in": ["meat_c", "pepper_c"], "out": "pepper_pork", "t": 8.0},
		{"in": ["egg", "shrimp"], "out": "shrimp_egg", "t": 7.0},
		{"in": ["egg", "rice"], "out": "egg_rice", "t": 7.0},
		{"in": ["egg", "rice", "shrimp"], "out": "shrimp_rice", "t": 9.0},
	],
	"pot": [
		{"in": ["noodle"], "out": "noodles", "t": 7.0},
		{"in": ["greens_c", "noodle"], "out": "noodles_green", "t": 8.0},
	],
	"steamer": [
		{"in": ["dough", "meat_c"], "out": "xlb", "t": 12.0},
		{"in": ["dough", "shrimp"], "out": "shrimp_dump", "t": 12.0},
	],
}
const VESSEL := {
	"wok": {"name": "炒锅", "ok": 5.0, "over": 5.5},
	"pot": {"name": "汤锅", "ok": 8.0, "over": 9.0},
	"steamer": {"name": "蒸笼", "ok": 16.0, "over": 0.0},
}

# ---------------------------------------------------------------- 菜单
const DISH := {
	"tomato_egg": {"name": "番茄炒蛋", "parts": ["tomato_egg"], "price": 14, "on": "plate", "need": ["tomato", "egg", "wok"]},
	"egg_rice": {"name": "蛋炒饭", "parts": ["egg_rice"], "price": 15, "on": "plate", "need": ["egg", "rice", "wok"]},
	"greens_d": {"name": "清炒时蔬", "parts": ["greens"], "price": 12, "on": "plate", "need": ["greens", "wok"]},
	"noodles_green": {"name": "青菜面", "parts": ["noodles_green"], "price": 17, "on": "bowl", "need": ["noodle", "greens", "pot"]},
	"tomato_egg_rice": {"name": "番茄鸡蛋盖饭", "parts": ["rice", "tomato_egg"], "price": 20, "on": "plate", "need": ["tomato", "egg", "rice", "wok"]},
	"pepper_pork": {"name": "青椒肉丝", "parts": ["pepper_pork"], "price": 22, "on": "plate", "need": ["pepper", "meat", "wok"]},
	"xlb": {"name": "小笼包", "parts": ["xlb"], "price": 25, "on": "steam_tray", "need": ["dough", "meat", "steamer"]},
	"tomato_egg_noodle": {"name": "番茄鸡蛋面", "parts": ["noodles", "tomato_egg"], "price": 27, "on": "bowl", "need": ["tomato", "egg", "noodle", "wok", "pot"]},
	"shrimp_egg": {"name": "虾仁滑蛋", "parts": ["shrimp_egg"], "price": 23, "on": "plate", "need": ["shrimp", "egg", "wok"]},
	"pork_rice": {"name": "肉丝盖饭", "parts": ["pepper_pork", "rice"], "price": 28, "on": "plate", "need": ["pepper", "meat", "rice", "wok"]},
	"shrimp_dump": {"name": "水晶虾饺", "parts": ["shrimp_dump"], "price": 28, "on": "steam_tray", "need": ["dough", "shrimp", "steamer"]},
	"shrimp_rice": {"name": "虾仁炒饭", "parts": ["shrimp_rice"], "price": 29, "on": "plate", "need": ["shrimp", "egg", "rice", "wok"]},
	"pork_noodle": {"name": "肉丝面", "parts": ["noodles", "pepper_pork"], "price": 33, "on": "bowl", "need": ["pepper", "meat", "noodle", "wok", "pot"]},
}
const PART_MESH := {"rice": "f_rice", "tomato_egg": "f_tomato_egg", "greens": "f_greens", "pepper_pork": "f_pepper_pork", "shrimp_egg": "f_shrimp_egg",
	"egg_rice": "f_egg_rice", "shrimp_rice": "f_shrimp_rice", "noodles": "f_noodles", "noodles_green": "f_noodles_green", "xlb": "f_xlb", "shrimp_dump": "f_shrimp_dump"}
const CRATES := ["tomato", "egg", "greens", "pepper", "meat", "shrimp", "noodle", "dough", "rice"]

# ---------------------------------------------------------------- 客人
# pat 耐心倍率，pay 付钱倍率，tip 小费倍率，eat 吃饭秒数，w 出现权重，from 第几天起出现
const GUEST := {
	"aunt": {"name": "王婶", "pat": 1.0, "pay": 1.0, "tip": 1.0, "eat": 7.0, "w": 10, "from": 1},
	"uncle": {"name": "陈伯", "pat": 1.35, "pay": 0.95, "tip": 0.8, "eat": 9.0, "w": 8, "from": 1},
	"student": {"name": "学生", "pat": 0.95, "pay": 0.9, "tip": 0.8, "eat": 5.0, "w": 10, "from": 1},
	"office": {"name": "上班族", "pat": 0.85, "pay": 1.15, "tip": 1.4, "eat": 5.5, "w": 8, "from": 3},
	"worker": {"name": "周师傅", "pat": 1.0, "pay": 1.1, "tip": 1.0, "eat": 5.0, "w": 7, "from": 4},
	"kid": {"name": "小孩", "pat": 0.9, "pay": 0.9, "tip": 1.2, "eat": 7.0, "w": 5, "from": 2},
	"rider": {"name": "骑手", "pat": 0.72, "pay": 1.1, "tip": 1.8, "eat": 1.6, "w": 6, "from": 6},
	"gourmet": {"name": "食评人", "pat": 1.1, "pay": 1.8, "tip": 2.0, "eat": 9.0, "w": 3, "from": 7, "picky": true},
}

# ---------------------------------------------------------------- 家当（打烊后用钱添置）
const UPG := {
	"shoes": {"name": "千层底布鞋", "desc": "走路更快，一整晚下来脚也不疼。", "cost": [50, 130, 260], "icon": "i_shoe"},
	"knife": {"name": "新磨的菜刀", "desc": "切菜明显更快。", "cost": [45, 120, 240], "icon": "i_cleaver"},
	"fire": {"name": "猛火灶", "desc": "炒锅热得快，出菜也快。", "cost": [70, 170, 320], "icon": "i_st_stove"},
	"plates": {"name": "青边瓷盘", "desc": "多添两只盘子，忙起来不必等着洗。", "cost": [40, 80, 140], "icon": "i_plate"},
	"table": {"name": "再添一桌", "desc": "多一张桌子，少让人在外面站着等。", "cost": [70, 130, 210, 300], "icon": "i_table"},
	"wok": {"name": "第二口炒锅", "desc": "两口锅一起开火，要顾得过来才行。", "cost": [160], "icon": "i_wok"},
	"board": {"name": "第二块砧板", "desc": "可以先把菜备好放着。", "cost": [70], "icon": "i_st_board"},
	"tea": {"name": "陈年老茶", "desc": "一杯热茶能让客人多等好一会儿。", "cost": [60, 130, 220], "icon": "i_tea"},
	"pot": {"name": "第二口汤锅", "desc": "面条可以两碗同时下。", "cost": [150], "icon": "i_pot", "req": "pot"},
	"steamer": {"name": "再添一屉蒸笼", "desc": "蒸得慢的东西，多一笼就从容许多。", "cost": [150], "icon": "i_steamer", "req": "steamer"},
	"washer": {"name": "洗碗机", "desc": "脏盘子放进去就好，自己会洗干净。", "cost": [240], "icon": "i_st_dishwasher", "day": 5},
	"helper": {"name": "请小满来帮忙", "desc": "放学后她会过来收拾桌子，把脏盘子送去水槽。", "cost": [340], "icon": "i_plate_dirty", "day": 7},
}

# ---------------------------------------------------------------- 打烊后的抉择：经营主意
const PERK := {
	"regular": {"name": "老街坊", "desc": "熟客愿意多等一会儿，只是给起小费来也随意些。", "pat": 0.18, "tip": -0.15, "icon": "i_tea"},
	"jar": {"name": "柜台上的小费罐", "desc": "菜上得又快又好的时候，客人会往里多放一些。", "tip": 0.35, "icon": "i_tipjar"},
	"neon": {"name": "门口挂起灯箱", "desc": "从街口就看得见，客人会更多，也更集中。", "crowd": 0.2, "icon": "i_board_sign"},
	"slow": {"name": "慢慢吃", "desc": "把菜价提一提，客人吃得久一些，桌子也空得慢一些。", "price": 0.15, "eat": 0.4, "icon": "i_stool"},
	"pair": {"name": "两人同行", "desc": "结伴来的客人变多，一桌要做的菜也就更多。", "pair": 0.3, "icon": "i_table"},
	"heat": {"name": "看火的本事", "desc": "锅里的菜能在最佳火候多停一会儿。", "ok": 0.35, "icon": "i_wok"},
	"chili": {"name": "自家辣椒酱", "desc": "每桌都摆一碟，所有菜都能多卖一点钱。", "price": 0.1, "icon": "i_chili"},
	"calm": {"name": "门口摆长凳", "desc": "排队的人有地方坐，不那么容易走掉。", "queue": 0.6, "icon": "i_bench"},
}

# ---------------------------------------------------------------- 每晚
# n 几批客人，gap 平均隔几秒来一批，pair 两人同来的概率，goal 营业目标，pick 打烊后选菜或选主意
const DAYS := [
	{"n": 5, "gap": 17.0, "pair": 0.0, "goal": 70, "pick": "dish", "date": "腊月十六"},
	{"n": 7, "gap": 15.5, "pair": 0.15, "goal": 125, "pick": "perk", "date": "腊月十七"},
	{"n": 8, "gap": 15.0, "pair": 0.2, "goal": 165, "pick": "dish", "date": "腊月十八"},
	{"n": 9, "gap": 14.5, "pair": 0.25, "goal": 200, "pick": "perk", "date": "腊月十九"},
	{"n": 9, "gap": 14.5, "pair": 0.25, "goal": 210, "pick": "dish", "date": "腊月二十", "sky": "rain", "note": "今晚下雨。客人进门时又冷又湿，这时候递上一杯热茶，比平时更管用。"},
	{"n": 10, "gap": 14.0, "pair": 0.3, "goal": 270, "pick": "perk", "date": "腊月二十一", "note": "骑手也开始来这里取餐了。他们赶时间，但做得快就肯多给。"},
	{"n": 11, "gap": 15.0, "pair": 0.25, "goal": 320, "pick": "dish", "date": "腊月二十二", "note": "听说有位写食评的先生在这一带走动。他出手大方，只是火候差一点都吃得出来。"},
	{"n": 11, "gap": 14.5, "pair": 0.25, "goal": 350, "pick": "perk", "date": "小年", "note": "小年夜，街坊都出来置办年货，饭点会比往常更挤。", "rush": 1.4},
	{"n": 12, "gap": 14.0, "pair": 0.3, "goal": 410, "pick": "dish", "date": "腊月二十四", "sky": "snow"},
	{"n": 12, "gap": 13.8, "pair": 0.35, "goal": 460, "pick": "perk", "date": "腊月二十五", "note": "附近工地今天收工，师傅们说好了要一起来吃一顿。", "bias": "worker"},
	{"n": 13, "gap": 13.5, "pair": 0.35, "goal": 510, "pick": "dish", "date": "腊月二十六"},
	{"n": 13, "gap": 13.2, "pair": 0.4, "goal": 560, "pick": "perk", "date": "腊月二十七", "note": "学校放假了，来的多半是学生，胃口好，也等不得。", "bias": "student"},
	{"n": 14, "gap": 13.0, "pair": 0.4, "goal": 610, "pick": "dish", "date": "腊月二十八", "sky": "snow"},
	{"n": 14, "gap": 12.8, "pair": 0.4, "goal": 660, "pick": "perk", "date": "腊月二十九", "note": "明天就是除夕，今晚把该添的都添上吧。"},
	{"n": 16, "gap": 12.5, "pair": 0.45, "goal": 780, "pick": "", "date": "除夕", "sky": "snow", "note": "巷子里的人都来了。这一晚做好，这个年就算过圆满了。", "rush": 1.3},
]

# ---------------------------------------------------------------- 剧情：每晚开门前的一页
const STORY := [
	["外婆的信", "granny", "孩子，钥匙我放在门口的花盆底下了，你应该找得到。这间小馆我开了大半辈子，如今腿脚不行，站不了一整晚，你舅舅劝我关掉，我舍不得。你要是愿意，就替我把灯点到除夕，街坊们都习惯了路过时看见它亮着。先从番茄炒蛋做起吧，你小时候最会的就是这一道。"],
	["第二天", "aunt", "王婶一早就来敲门，说昨晚闻见味道，还以为是你外婆回来了。她在店里转了一圈，把歪掉的凳子一张张摆正，临走时嘱咐你，饭要用隔夜的才炒得散，这是你外婆教她的。"],
	["旧菜谱", "granny", "你在柜子最里面找到了外婆的菜谱，边角都被油浸透了。每道菜旁边都写着人名，有的字迹已经很淡。她不记菜名，只记这道菜是谁爱吃的。"],
	["陈伯", "uncle", "陈伯每次来都坐靠边的那张桌子，点了菜也不催，就看着门外。王婶悄悄告诉你，他和老伴以前常来，后来只剩他一个人，还是坐原来的位置。"],
	["下雨了", "student", "雨从下午开始就没有停。隔壁中学的学生没带伞，挤在屋檐底下，眼睛却一直往锅里看。你把门又推开了一些，让他们进来等。"],
	["外婆的电话", "granny", "外婆打电话来，问的全是小事：酱油还够不够，后门的灯修了没有，陈伯最近来不来。你说都好。她在那头停了一会儿，说听见锅响了，让你先去忙。"],
	["戴贝雷帽的先生", "gourmet", "昨晚打烊以后，有位戴贝雷帽的先生站在门口看了很久的招牌。他说二十年前在这里吃过一碗面，后来走了许多地方，写了许多馆子，却始终没有写过这一家，因为怕写不好。"],
	["小年", "kid", "巷口的小姑娘送来一张剪得歪歪扭扭的窗花，说是给店里的，不收钱，但是想换一只虾饺。你把窗花贴在了最显眼的那扇窗上。"],
	["初雪", "worker", "夜里落了雪，早晨推门时，门口的路已经有人扫干净了。周师傅扛着铁锹从巷尾走过来，说反正顺路，又说工地上的人都讲，这条街就数你这里的饭最暖和。"],
	["收工", "worker", "周师傅的工程今天完工，过两天他就要坐车回老家。他问你能不能给大家做一顿好的，说在外面忙了一年，散伙之前，总该坐下来一起吃顿像样的饭。"],
	["一篇文章", "gourmet", "王婶举着手机跑进来，说有人写了你们店。文章不长，没有夸哪道菜，只写了一个冬天的晚上，推门进去的时候眼镜上起了雾，等雾散了，看见满屋子的人都在低头吃饭。"],
	["空着的椅子", "uncle", "陈伯今天点了两份菜，把其中一份放在对面。吃完以后，他过来付钱，说今天是她的生日，谢谢你把那道菜做得和从前一样。"],
	["雪又下了", "office", "常来的那位上班族今天没有加班，也没有看手机。他说公司放假了，车票却没买到，除夕大概要一个人过。你告诉他，除夕这里也开门。"],
	["二十九", "granny", "外婆说她明天要过来，谁劝也不听，舅舅只好答应开车送她。挂电话以前她特意交代，别因为她来就多做什么，照平常那样开门就好。"],
	["除夕", "granny", "下午就有人陆续过来帮忙。王婶贴春联，周师傅没有走成，索性留下来修好了后门的灯，学生们把灯笼挂满了屋檐。天色暗下来的时候，巷口停了一辆车，外婆扶着车门，慢慢地站直了身子。"],
]
const ENDING := "最后一桌客人也没有走。桌子拼到了一起，菜重新热过，窗外有人放起了烟花。外婆坐在靠灶台的位置，把每一样都尝了一口，没有说好，也没有说不好，只是把菜谱翻到最后一页空白的地方，找了支笔递给你。\n\n你想了想，在上面写下了今晚这些人的名字。"

const TIPS := [
	"炒锅边上出现“颠勺”时，按一下干活键，菜里就有了锅气。",
	"圆环走进金色那一段再出锅，就是最好的火候。",
	"同一桌的菜上了一道，剩下的那位也会愿意多等一会儿。",
	"客人快等不住的时候，先递一杯热茶过去。",
	"连着上菜不出错，小费会越来越多。",
	"打烊以后可以调整厨房的摆放，少走几步路，就能多做一道菜。",
]
