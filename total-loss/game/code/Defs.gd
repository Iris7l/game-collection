class_name Defs
# 全部数值都在这里。速度单位：米每秒；时间：秒。
const DT := 1.0 / 120.0
const PSPEED := 8.6          # 玩家
const PR := 0.34
const DASH_V := 25.0
const DASH_T := 0.17
const DASH_CD := 0.85
const VIEW := Vector2(13.2, 7.6)   # 敌人只在玩家看得见的范围里开枪
const COMBO_T := 2.6
const FILM := 2.2            # 慢动作胶片，按现实秒数算

# k: gun|melee  mag 弹匣  cd 间隔  sp 散布(度)  n 弹丸  v 弹速  au 连发  no 噪音半径  pi 穿人  sh 震动  kb 后坐  two 双手  dm 对大块头的伤害
const BIG := ["c", "q", "u"]      # 要打好几下的
const W := {
	"fists": {k="melee", cd=.34, reach=1.2, arc=100, sh=.12, no=0, len=0., cn="拳头"},
	"iron": {k="melee", cd=.32, reach=1.45, arc=120, sh=.2, no=0, cn="撬棍"},
	"bat": {k="melee", cd=.36, reach=1.55, arc=135, sh=.24, no=0, cn="球棒", two=true},
	"axe": {k="melee", cd=.52, reach=1.65, arc=130, sh=.32, no=0, cn="消防斧", two=true, lethal=true, big=true},
	"golf": {k="melee", cd=.42, reach=1.75, arc=150, sh=.22, no=0, cn="高尔夫球杆", two=true},
	"sign": {k="melee", cd=.58, reach=1.9, arc=190, sh=.34, no=0, cn="路牌", two=true, guard=true},
	"pan": {k="melee", cd=.3, reach=1.3, arc=120, sh=.2, no=0, cn="平底锅", parry=true},
	"cleaver": {k="melee", cd=.24, reach=1.25, arc=90, sh=.16, no=0, cn="剁刀", lethal=true},
	"pistol": {k="gun", mag=12, cd=.13, sp=2.2, n=1, v=40, no=13, sh=.22, kb=1.0, cn="手枪", dm=1},
	"revolver": {k="gun", mag=6, cd=.27, sp=.8, n=1, v=50, no=15, sh=.42, kb=2.5, cn="左轮", pi=1, dm=3},
	"smg": {k="gun", mag=32, cd=.062, sp=7.0, n=1, v=38, au=true, no=13, sh=.16, kb=.7, cn="冲锋枪", dm=1},
	"rifle": {k="gun", mag=24, cd=.085, sp=3.0, n=1, v=48, au=true, no=16, sh=.24, kb=1.1, cn="步枪", two=true, dm=1},
	"shotgun": {k="gun", mag=6, cd=.62, sp=9.0, n=8, v=36, no=17, sh=.6, kb=5.0, cn="泵动霰弹枪", two=true, dm=1, fall=9.0},
	"sawn": {k="gun", mag=2, cd=.2, sp=15.0, n=11, v=34, no=17, sh=.75, kb=7.0, cn="双管短枪", two=true, dm=1, fall=6.5},
	"nail": {k="gun", mag=20, cd=.11, sp=2.5, n=1, v=30, au=true, no=0, sh=.1, kb=.4, cn="射钉枪", pin=true, dm=1},
	"flare": {k="gun", mag=4, cd=.5, sp=1.0, n=1, v=24, no=8, sh=.3, kb=2.0, cn="信号枪", fire=true, dm=3},
	"tshirt": {k="gun", mag=5, cd=.55, sp=2.0, n=1, v=26, no=6, sh=.55, kb=6.0, cn="T 恤炮", two=true, blast=true, dm=3},
	"lmg": {k="gun", mag=70, cd=.055, sp=6.0, n=1, v=46, au=true, no=18, sh=.26, kb=1.5, cn="机枪", two=true, dm=1},
	"nutrifle": {k="gun", mag=5, cd=1.0, sp=.2, n=1, v=70, no=18, sh=.5, kb=3.0, cn="猎枪", two=true, pi=3, wall=true, dm=4},
	# ---- 2.0 近战 ----
	"wrench": {k="melee", cd=.3, reach=1.35, arc=110, sh=.2, no=0, cn="扳手"},
	"pipe": {k="melee", cd=.35, reach=1.65, arc=125, sh=.24, no=0, cn="水管", two=true},
	"hammer": {k="melee", cd=.72, reach=1.75, arc=125, sh=.5, no=7, cn="大锤", two=true, big=true, slam=2.1, dm=6},
	"machete": {k="melee", cd=.3, reach=1.5, arc=120, sh=.2, no=0, cn="砍刀", lethal=true},
	"saber": {k="melee", cd=.27, reach=1.7, arc=150, sh=.2, no=0, cn="军刀", parry=true, lethal=true},
	"chainsaw": {k="melee", cd=.09, reach=1.45, arc=85, sh=.1, no=9, cn="电锯", two=true, saw=true, dm=2},
	"hockey": {k="melee", cd=.4, reach=1.85, arc=145, sh=.24, no=0, cn="冰球杆", two=true, parry=true},
	"guitar": {k="melee", cd=.46, reach=1.6, arc=150, sh=.3, no=10, cn="电吉他", two=true, big=true},
	"umbrella": {k="melee", cd=.38, reach=1.65, arc=75, sh=.2, no=0, cn="防弹雨伞", front=true},
	"skate": {k="melee", cd=.36, reach=1.4, arc=130, sh=.22, no=0, cn="滑板", glide=true},
	"cue": {k="melee", cd=.28, reach=2.2, arc=55, sh=.18, no=0, cn="台球杆", two=true},
	"trophy": {k="melee", cd=.42, reach=1.3, arc=115, sh=.28, no=0, cn="年度销售奖杯", big=true, dm=5},
	"fish": {k="melee", cd=.36, reach=1.5, arc=135, sh=.26, no=0, cn="冻鱼", fling=17.0},
	"knife": {k="melee", cd=.2, reach=1.15, arc=85, sh=.14, no=0, cn="小刀", lethal=true},
	"baton": {k="melee", cd=.32, reach=1.4, arc=110, sh=.2, no=0, cn="电击棍", zap=3.2},
	"racket": {k="melee", cd=.27, reach=1.5, arc=165, sh=.18, no=0, cn="网球拍", parry=true},
	"exting": {k="melee", cd=.5, reach=1.35, arc=120, sh=.26, no=0, cn="灭火器", thr="puff", foam=true},
	# ---- 左键直接扔出去的 ----
	"bottle": {k="melee", lob=true, mag=1, cd=.2, reach=1.2, arc=90, sh=.1, no=0, cn="酒瓶", lethal=true, frag=true},
	"dart": {k="melee", lob=true, mag=6, cd=.16, reach=1.2, arc=90, sh=.08, no=0, cn="飞镖", lethal=true, frag=true},
	"molotov": {k="melee", lob=true, mag=2, cd=.4, reach=1.2, arc=90, sh=.1, no=0, cn="燃烧瓶", thr="fire", frag=true},
	"alarm": {k="melee", lob=true, mag=2, cd=.4, reach=1.2, arc=90, sh=.1, no=0, cn="闹钟炸弹", thr="boom", frag=true},
	"bball": {k="melee", lob=true, mag=1, cd=.4, reach=1.2, arc=90, sh=.2, no=0, cn="保龄球", lethal=true, roll=true},
	"boomer": {k="melee", lob=true, mag=1, cd=.2, reach=1.2, arc=90, sh=.1, no=0, cn="回旋镖", lethal=true, ret=true, roll=true},
	"flash": {k="melee", lob=true, mag=3, cd=.4, reach=1.2, arc=90, sh=.1, no=0, cn="闪光灯泡", thr="flash", frag=true},
	# ---- 2.0 枪 ----
	"deagle": {k="gun", mag=7, cd=.29, sp=1.4, n=1, v=52, no=16, sh=.4, kb=2.6, cn="大口径手枪", pi=1, dm=2},
	"dual": {k="gun", mag=24, cd=.075, sp=5.0, n=1, v=40, no=13, sh=.2, kb=.8, cn="双枪", two=true, dm=1},
	"silenced": {k="gun", mag=10, cd=.16, sp=1.6, n=1, v=40, no=0, sh=.12, kb=.5, cn="消音手枪", dm=1},
	"burst": {k="gun", mag=27, cd=.34, sp=2.0, n=1, v=48, no=15, sh=.2, kb=.9, cn="三连发步枪", two=true, brs=2, dm=1},
	"autoshot": {k="gun", mag=10, cd=.26, sp=10.0, n=6, v=36, au=true, no=17, sh=.5, kb=3.6, cn="自动霰弹枪", two=true, dm=1, fall=7.5},
	"crossbow": {k="gun", mag=5, cd=.5, sp=.5, n=1, v=54, no=0, sh=.2, kb=1.0, cn="弩", two=true, pin=true, pi=4, dm=3},
	"gl": {k="gun", mag=4, cd=.7, sp=1.0, n=1, v=22, no=12, sh=.5, kb=5.0, cn="榴弹枪", two=true, boom=2.3, dm=4},
	"flame": {k="gun", mag=90, cd=.045, sp=9.0, n=1, v=13, au=true, no=6, sh=.06, kb=.2, cn="喷火器", two=true, fire=true, life=.36, dm=1},
	"minigun": {k="gun", mag=140, cd=.036, sp=8.0, n=1, v=46, au=true, no=19, sh=.22, kb=1.4, cn="转管机枪", two=true, slow=.62, wind=.4, dm=1},
	"rail": {k="gun", mag=4, cd=.85, sp=.1, n=1, v=110, no=15, sh=.6, kb=6.0, cn="测距激光炮", two=true, pi=99, ghost=true, dm=8},
	"harpoon": {k="gun", mag=4, cd=.6, sp=.5, n=1, v=36, no=6, sh=.35, kb=3.0, cn="鱼叉枪", two=true, drag=24.0, dm=4},
	"soda": {k="gun", mag=40, cd=.07, sp=3.5, n=1, v=24, au=true, no=4, sh=.08, kb=.8, cn="高压汽水枪", two=true, drag=12.5, life=.42, dm=0},
	"carbine": {k="gun", mag=15, cd=.17, sp=.9, n=1, v=54, no=15, sh=.24, kb=1.2, cn="卡宾枪", two=true, pi=1, dm=2},
	"tommy": {k="gun", mag=50, cd=.07, sp=6.0, n=1, v=40, au=true, no=15, sh=.2, kb=.9, cn="汤姆逊冲锋枪", two=true, dm=1},
	"confetti": {k="gun", mag=2, cd=.35, sp=32.0, n=20, v=30, no=12, sh=.7, kb=8.0, cn="彩带炮", two=true, dm=1, fall=4.4},
	"tray": {k="gun", mag=4, cd=.28, sp=1.0, n=1, v=25, no=0, sh=.12, kb=.3, cn="餐盘", bn=1, dm=1},
	# ---- 只在规则里用 ----
	"wave": {k="gun", hid=true, mag=1, cd=1, sp=0, n=1, v=26, no=0, sh=0, kb=0, cn="", pi=9, life=.3, dm=2},
	"drone": {k="gun", hid=true, mag=1, cd=1, sp=2, n=1, v=36, no=0, sh=0, kb=0, cn="", dm=1},
	"disc": {k="gun", hid=true, mag=1, cd=1, sp=0, n=1, v=17, no=0, sh=0, kb=0, cn="", pi=99, life=3.2, dm=2},
	"needle": {k="gun", hid=true, mag=1, cd=1, sp=2, n=1, v=20, no=0, sh=0, kb=0, cn="", dm=1},
}
# hp 只对大块头有意义；react 第一次看见到开火；alert 已警觉时
const E := {
	"g": {m="guard", w="pistol", sp=3.3, run=5.6, react=[.46,.72], alert=[.24,.4], cn="保安"},
	"s": {m="suit_d", w="smg", sp=3.3, run=5.6, react=[.5,.78], alert=[.26,.42], burst=6, cn="冲锋枪手"},
	"h": {m="suit_c", w="shotgun", sp=3.0, run=5.2, react=[.55,.8], alert=[.34,.5], cn="霰弹枪手"},
	"r": {m="suit_a", w="rifle", sp=3.2, run=5.4, react=[.5,.75], alert=[.26,.42], burst=4, cn="步枪手"},
	"m": {m="sketch", w="bat", sp=3.4, run=9.6, react=[.2,.35], alert=[.08,.15], cn="画室木偶"},
	"d": {m="dog", w="bite", sp=2.4, run=11.0, react=[.12,.22], alert=[.05,.1], r=.3, cn="气球狗"},
	"c": {m="chuck", w="slam", sp=2.6, run=6.4, react=[.4,.5], alert=[.2,.3], hp=9, r=.55, cn="大个查克"},
	"n": {m="nut", w="nutrifle", sp=0.0, run=0.0, react=[.25,.35], alert=[.2,.3], aim=.62, cn="胡桃夹子"},
	"b": {m="cop", w="pistol", sp=2.4, run=3.6, react=[.55,.75], alert=[.35,.5], shield=true, cn="摇头警察"},
	"v": {m="vent", w="revolver", sp=3.0, run=5.0, react=[.5,.7], alert=[.3,.45], pup=true, cn="口技师"},
	"p": {m="pup", w="cleaver", sp=4.0, run=10.0, react=[.1,.2], alert=[.05,.1], r=.26, cn="木偶"},
	"k": {m="monkey", w="bang", sp=0.0, run=3.0, react=[.35,.5], alert=[.2,.3], r=.3, cn="敲钹猴"},
	"f": {m="fire", w="flame", sp=2.4, run=3.7, react=[.55,.8], alert=[.35,.5], cn="喷火消防员"},
	"w": {m="waiter", w="tray", sp=3.6, run=7.0, react=[.45,.7], alert=[.3,.45], cn="轮滑服务员"},
	"x": {m="rcbomb", w="boom", sp=3.0, run=9.4, react=[.25,.4], alert=[.1,.2], r=.26, cn="遥控车"},
	"t": {m="tosser", w="molotov", sp=2.8, run=4.6, react=[.5,.7], alert=[.35,.5], cn="投瓶手"},
	"q": {m="turret", w="smg", sp=0.0, run=0.0, react=[.55,.65], alert=[.4,.5], burst=9, hp=5, r=.38, cn="自动炮塔"},
	"u": {m="lineman", w="slam", sp=2.8, run=4.4, react=[.35,.5], alert=[.2,.3], hp=5, r=.5, cn="橄榄球前锋"},
	"l": {m="stunt", w="dual", sp=3.6, run=6.4, react=[.42,.62], alert=[.24,.36], burst=3, dodge=1, cn="特技演员"},
	"z": {m="fixer", w="wrench", sp=3.6, run=7.4, react=[.35,.5], alert=[.2,.3], cn="修理工"},
	"o": {m="sketch", w="fists", sp=0.0, run=0.0, react=[99,99], alert=[99,99], cn="练习木偶"},
	"j": {m="jack", w="boom", sp=0.0, run=0.0, react=[9,9], alert=[9,9], r=.36, cn="弹簧小丑"},
}
# 脑袋
const HEADS := [
	{id="stock", cn="原装脑袋", d="没有任何改装，出厂什么样就什么样。", need=0},
	{id="airbag", cn="安全气囊", d="每层能挡下第一颗打中你的子弹，之后就瘪了。", need=3},
	{id="spring", cn="弹簧脑袋", d="扔出去的任何东西都能直接打散敌人。", need=7},
	{id="bumper", cn="镀铬保险杠", d="撞得更远，冷却也短了一半。", need=12},
	{id="magnet", cn="磁铁", d="附近的武器会自己飞到手里，弹匣也多装一半。", need=17},
	{id="rubber", cn="橡胶轮胎", d="你打出的子弹碰到墙会弹起来一次。", need=23},
	{id="film", cn="放映机", d="慢动作的胶片长度翻倍。", need=30},
	{id="radar", cn="雷达天线", d="隔着墙也能看见所有敌人的位置和朝向。", need=38},
	{id="muffler", cn="消音器", d="你开枪没有人听得见，不过子弹少了三分之一。", need=47},
	{id="hotrod", cn="改装火焰", d="撞过的地方会烧起来，火不认人，你自己也别踩。", need=57},
	{id="ornament", cn="车头飞翼", d="每层开始时手里就有一把随机的枪。", need=68},
	{id="bowling", cn="保龄球", d="撞到谁谁就散架，代价是你走得慢一些。", need=80},
	{id="disco", cn="迪斯科球", d="连击时间延长一倍，分数多三成。", need=94},
	{id="glass", cn="玻璃脑袋", d="得分翻倍，可是敌人反应也快了一倍。", need=110},
	# m 里的效果和夜班改装共用一套规则
	{id="siren", cn="警灯", d="敌人看见你的时候会先愣一下，过一会儿才动手。", need=122, m={calm=2}},
	{id="toaster", cn="烤面包机", d="开枪一段时间以后，会自动朝四周打出一圈子弹。", need=134, m={ring=1}},
	{id="cactus", cn="仙人掌", d="靠近身边打你的敌人会先被扎散，之后要等几秒才能再次生效。", need=146, m={thorns=1}},
	{id="fishbowl", cn="金鱼缸", d="手里的枪会慢慢自己补上子弹。", need=158, m={regen=2}},
	{id="popcorn", cn="爆米花桶", d="被你击倒的敌人有机会爆炸。", need=170, m={boom_kill=2}},
	{id="jackbox", cn="弹簧盒", d="可以连续冲撞两次，然后才需要等待。", need=182, m={dash2=1}},
	{id="lighthouse", cn="灯塔", d="子弹会朝附近的敌人微微拐弯。", need=194, m={homing=1}},
	{id="umbrella", cn="遮阳伞", d="身边转着三块挡板，每块能挡下一颗子弹。", need=206, m={plates=3}},
	{id="chandelier", cn="水晶吊灯", d="击倒敌人时，电会跳到旁边的人身上。", need=218, m={chain=1}},
	{id="gramophone", cn="留声机", d="连续击倒几个敌人以后，附近的敌人会吓得摔倒在地。", need=230, m={fear=1}},
	{id="kettle", cn="茶炊", d="每次近战挥打都会甩出一道气浪，打到远处的敌人。", need=242, m={wave=1}},
	{id="globe", cn="地球仪", d="扔出去的武器会自己飞回手里。", need=254, m={tret=1, throw=1}},
	{id="beehive", cn="蜂箱", d="有一架小飞机跟着你，看见敌人就会开火。", need=266, m={drone=1}},
	{id="blade", cn="圆锯片", d="两片锯子绕着你转，碰到的敌人会直接散架。", need=278, m={saw=2}},
	{id="balloon", cn="气球狗", d="有一只气球狗跟着你，会去咬离你最近的敌人。", need=290, m={pet=1}},
	{id="zero", cn="零号的脑袋", d="每撞散一个敌人就能马上再撞，但是不能使用慢动作。", need=0, tape=36, m={x_train=1, c_film=1}},
]
static func head(id: String) -> Dictionary:
	for h in HEADS: if h.id == id: return h
	return HEADS[0]
