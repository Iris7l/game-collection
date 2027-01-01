class_name Realm
## 横舟以外的世界：各处的势力、驻军、店家、行情、传闻，以及它们每个时辰自己怎么动。
const FACS := {
	"礁盟": {"人手": 34, "存粮": 80.0, "友": {"我们": 0.0, "拆船帮": -45.0, "沿岸行": 35.0, "平民": 30.0, "盐政司": 5.0, "押工社": -60.0, "流匪": -60.0, "渊下": 20.0, "守潮会": 15.0}},
	"渊下": {"人手": 22, "存粮": 60.0, "友": {"我们": 0.0, "拆船帮": -30.0, "沿岸行": 20.0, "平民": 10.0, "盐政司": 0.0, "押工社": -55.0, "流匪": -60.0, "礁盟": 20.0, "守潮会": -10.0}},
	"守潮会": {"人手": 40, "存粮": 80.0, "友": {"我们": 0.0, "拆船帮": -50.0, "沿岸行": 10.0, "平民": 25.0, "盐政司": -20.0, "押工社": -30.0, "流匪": -60.0, "礁盟": 15.0, "渊下": -10.0}},
	"押工社": {"人手": 44, "存粮": 60.0, "友": {"我们": -5.0, "拆船帮": 5.0, "沿岸行": 5.0, "平民": -20.0, "盐政司": 15.0, "流匪": -45.0, "礁盟": -60.0, "渊下": -55.0, "守潮会": -30.0}},
	"流匪": {"人手": 60, "存粮": 40.0, "友": {"我们": -55.0, "拆船帮": -10.0, "沿岸行": -60.0, "平民": -50.0, "盐政司": -60.0, "押工社": -45.0, "礁盟": -60.0, "渊下": -60.0, "守潮会": -60.0}}}
const NOTE := {
	"礁盟": "叠礁寨和附近几座礁寨结成的同盟，多是礁裔。他们记得哪一家收留过自己，也记得哪一家把人卖进了硫场。",
	"渊下": "住在裂谷边上的渊民，靠灯胶和铜活换粮食。外人只要不碰堂里的灯，就可以在沉灯住下来。",
	"守潮会": "守着旧岸的观潮塔，把每一次回潮记在册子上。他们认为低地迟早还是海的，不赞成任何人在那里安家。",
	"押工社": "替硫场和井主招人做工，欠债的、落单的都要。契书写得很周全，只是很少有人看得懂。",
	"流匪": "没有统一的头领，各占一段路过活。人少的队伍从他们的地盘经过，总要留下一点东西。"}
const ARMS := {
	"礁盟": [[26, "长柄", "皮"], [22, "砍刀", "布"], [27, "弩", "皮"]], "渊下": [[24, "长柄", "布"], [28, "短刃", "皮"], [26, "弩", "布"]],
	"守潮会": [[30, "长柄", "甲片"], [27, "砍刀", "皮"], [30, "弩", "皮"]], "押工社": [[24, "重锤", "皮"], [28, "砍刀", "甲片"], [22, "长柄", "皮"]],
	"流匪": [[14, "短刃", "布"], [18, "砍刀", "布"], [21, "长柄", "皮"]], "平民": [[14, "长柄", "布"], [12, "砍刀", "布"], [15, "弩", "布"]],
	"沿岸行": [[26, "长柄", "皮"], [24, "砍刀", "皮"], [26, "弩", "皮"]]}
## 会缉拿、会收监的势力；其余的只认拳头
const LAW := ["盐政司", "礁盟", "渊下", "守潮会", "沿岸行"]
const RACE := {"礁盟": ["礁裔", 0.75], "渊下": ["渊民", 0.9], "高脚寮": ["礁裔", 0.25], "贝村": ["礁裔", 0.2]}

## 势力, 队名, 地点, 人数, 行动：守 / 行（沿站点往返）/ 巡 / 劫 / 捉
const SQUADS := [
	["盐政司", "白仓守军", "白仓", 7, "守", []], ["盐政司", "白仓巡队", "白仓", 5, "巡", ["北卡", "白仓", "贝村"]], ["盐政司", "北卡守军", "北卡", 4, "守", []],
	["拆船帮", "剖坞守备", "剖坞", 7, "守", []], ["拆船帮", "拆骨队", "剖坞", 5, "劫", ["铁肋谷", "沉钟"]],
	["渊下", "提灯人", "沉灯", 5, "守", []], ["礁盟", "寨丁", "叠礁寨", 7, "守", []], ["礁盟", "巡礁队", "叠礁寨", 5, "巡", ["断桅坡", "叠礁寨", "草棚"]],
	["守潮会", "守塔人", "观潮台", 6, "守", []], ["守潮会", "量潮队", "观潮台", 4, "巡", ["塌口营", "观潮台", "油罐场"]],
	["押工社", "社丁", "硫场", 7, "守", []], ["押工社", "捉工队", "硫场", 6, "捉", ["贝村", "油罐场", "北卡", "锚阵"]], ["押工社", "渊边哨丁", "渊边哨", 4, "守", []],
	["流匪", "旧港的人", "旧港", 9, "劫", []], ["流匪", "黑豆营的人", "黑豆营", 6, "劫", []], ["流匪", "塌口营的人", "塌口营", 5, "劫", []], ["流匪", "泥口营的人", "泥口营", 5, "劫", []],
	["沿岸行", "埠上护卫", "十字埠", 6, "守", []], ["平民", "贝村乡勇", "贝村", 3, "守", []], ["平民", "草棚牧人", "草棚", 4, "守", []], ["平民", "撑篙人", "高脚寮", 3, "守", []],
	["沿岸行", "北路商队", "十字埠", 5, "行", ["贝村", "白仓", "贝村", "十字埠"]], ["沿岸行", "南路商队", "草棚", 5, "行", ["高脚寮", "草棚", "横舟", "草棚"]], ["沿岸行", "岸路商队", "叠礁寨", 5, "行", ["横舟", "十字埠", "横舟", "叠礁寨"]]]
const CHIEF := {"礁盟": ["叠礁寨", "何照礁", "女", 42, "长柄", "甲片"], "渊下": ["沉灯", "沈听澜", "男", 38, "短刃", "皮"], "守潮会": ["观潮台", "顾守潮", "男", 45, "长柄", "甲片"], "押工社": ["硫场", "梁九斤", "男", 44, "重锤", "甲片"], "沿岸行": ["十字埠", "苏行远", "女", 24, "短刃", "皮"]}

const TOWN := {
	"横舟": {"价": {"灯胶": 1.25, "硫块": 1.3, "黑豆": 1.3, "毛毡": 1.3, "贝粉": 1.2}},
	"白仓": {"见": "盐堆远远看去像一排矮山，走近了才发现山脚下全是房子。这里是白仓，盐政司的盐大半从这里运出去。", "人": 10,
		"价": {"盐": 0.45, "食": 1.3, "铁": 1.2, "粗布": 1.3, "木料": 1.45, "毛毡": 1.4}, "货": ["盐", "口粮", "绷带", "粗布", "木料"],
		"闲": ["这里的盐白得晃眼，新来的人头几天总是流眼泪，用布遮一遮就好了。", "衙门每天收盐，少一斤都要记在账上，所以大家都宁愿多晒一点。", "北卡那边的弟兄换防，路过的时候常给我们带贝村的干粮。"]},
	"剖坞": {"见": "十几条船并排搁在沙地上，有的只剩下骨架，锤声隔着很远就能听见。这里是剖坞，拆船帮真正的老家。", "人": 9,
		"价": {"废铁": 0.45, "铁": 0.65, "木料": 0.5, "食": 1.35, "盐": 1.45, "药": 1.2, "灯胶": 1.35}, "货": ["废铁", "铁锭", "木料", "粗布", "绷带"],
		"闲": ["先看清楚头顶再走路，上面的人拆下什么，从来不喊第二声。", "你脚下踩的那块铁板，原来是一条船的名字，现在已经没人认得出来了。", "横舟那条船迟早也要拆的，就看谁先动手。"]},
	"沉灯": {"见": "裂谷边上亮着一片青绿色的灯，灯下的屋子都盖着旧帆布。这里是沉灯，渊民世代住在这里。", "人": 9,
		"价": {"灯胶": 0.5, "粗布": 1.35, "铁": 1.4, "木料": 1.6, "食": 1.15, "黑豆": 1.5}, "货": ["灯胶", "口粮", "药膏", "绷带"],
		"闲": ["灯一年四季都亮着。你要是夜里迷了路，朝着绿光走就不会错。", "我们的眼睛怕太阳，白天和你说话要是眯着眼，不是看不起你。", "谷底的水从来没有干过，只是没有人愿意下去看第二次。"]},
	"高脚寮": {"见": "泥滩上立着许多木桩，屋子都架在半人高的台子上，晾着成排的草束。这里是高脚寮。", "人": 8,
		"价": {"海蓬子": 0.6, "食": 0.8, "纤维": 0.6, "铁": 1.4, "盐": 1.3, "灯胶": 1.3, "毛毡": 1.2}, "货": ["口粮", "海蓬子", "纤维", "粗布", "绷带"],
		"闲": ["走泥滩要看草，草根密的地方才踩得住。", "旱鳅闻得到脚步声，成群过来的时候，你就往台子上跑。", "水来的时候我们只要把梯子收起来，所以从来不搬家。"]},
	"叠礁寨": {"见": "礁石一层一层叠上去，寨墙和石头长在了一起，门口挂着成串的贝壳。这里是叠礁寨，礁盟的人在墙头看着我们。", "人": 11,
		"价": {"粗布": 0.75, "药": 0.8, "铁": 1.45, "盐": 1.2, "硫块": 1.3, "毛毡": 1.35}, "货": ["粗布", "药膏", "绷带", "口粮", "贝粉"],
		"闲": ["我弟弟前年让押工社的人带走了，到现在也没有回来。你们要是去北边，帮我留意一下。", "墙是老一辈人一块一块垒的，所以谁家结婚都要来添一块。", "外面的人说我们头上长石头，其实那是角，摸起来是温的。"]},
	"观潮台": {"见": "悬崖顶上立着一座石塔，塔身刻满了横线，每一道都是一次回潮的高度。这里是观潮台。", "人": 8,
		"价": {"灯胶": 1.6, "贝粉": 1.5, "硫块": 1.4, "食": 1.15, "药": 1.1, "毛毡": 1.3}, "货": ["绷带", "药膏", "口粮", "铁锭"],
		"闲": ["塔上最高的那条线比我家屋顶还高，写下它的人说，那一年整个盐原都是海。", "守塔的每个时辰记一次井水的味道，连下雨天也不例外，虽然这里从来不下雨。", "会里劝过低地的人搬走，劝不动就不再劝了，可是账册上还留着他们的名字。"]},
	"旧港": {"见": "石头码头伸向一片沙地，吊架还立着，船却一条也没有了。旧港现在归流匪所有，有人从屋顶上往这边看。", "人": 0},
	"十字埠": {"见": "沙海当中立着几根巨大的肋骨，肋骨底下搭满了帐篷。这里是十字埠，四条商路在这里交汇，什么口音都能听见。", "人": 9,
		"价": {"毛毡": 1.15, "灯胶": 1.2, "盐": 1.2, "废铁": 1.2}, "货": ["口粮", "绷带", "药膏", "粗布", "木料", "盐", "铁锭", "毛毡", "贝粉", "硫块"],
		"闲": ["出了埠往西没有井，水囊没装满就不要逞强。", "驮甲兽走得慢，可是它记得路，起风沙的时候跟着它比跟着人可靠。", "这里只认货不认旗子，想打架请到肋骨外面去。"]},
	"硫场": {"见": "黄烟贴着地面走，几座窑日夜不停地烧，看不清有多少人在里面做工。这里是硫场，押工社的招牌就钉在大门上。", "人": 0,
		"价": {"硫块": 0.45, "食": 1.5, "药": 1.5, "粗布": 1.35}, "货": ["硫块", "铁锭"]},
	"贝村": {"见": "村子建在一座贝壳堆成的小山旁边，墙上抹着贝灰，在太阳底下白得发亮。这里是贝村。", "人": 9,
		"价": {"贝粉": 0.5, "食": 0.85, "铁": 1.3, "盐": 1.2, "木料": 1.2, "硫块": 1.25}, "货": ["贝粉", "口粮", "粗布", "绷带"],
		"闲": ["我们村的墙十年都不用补，白仓的衙门也来买我们的灰。", "贝山下面挖出过整条的船板，老人说那座山比村子早得多。", "最近路上有押工社的人，落单的时候别和他们搭话。"]},
	"草棚": {"见": "风把草吹得一边倒，草丛里露出几座低矮的棚子，远处有几头驮甲兽在慢慢地走。这里是草棚，牧人的村子。", "人": 8,
		"价": {"毛毡": 0.5, "兽肉": 0.6, "食": 0.75, "铁": 1.3, "盐": 1.5, "硫块": 1.2}, "货": ["毛毡", "口粮", "兽肉", "纤维", "绷带"],
		"闲": ["驮甲兽认人，你给它喂过一次盐，下回它老远就会走过来。", "草长得最高的那片底下有泉眼，可是也最容易碰上旱鳅。", "我家的毡子送到横舟能卖双倍的价，可惜路上不太平。"]},
	"北卡": {"见": "路边有一座石头哨卡，盐政司的兵在这里查过往的车。这里是北卡，再往北就是白仓。", "人": 0},
	"黑豆营": {"见": "满地都是黑色的圆石，石头中间有几顶帐篷和一堆冒烟的火。黑豆营是流匪的地盘，最好绕着走。", "人": 0},
	"塌口营": {"见": "裂谷在这里塌出了一道斜坡，坡口扎着几顶帐篷，过路的人都得从他们眼前经过。这是塌口营，流匪的地盘。", "人": 0},
	"泥口营": {"见": "泥滩边上的高地插着几根绑了布条的杆子。这是泥口营，流匪在这里等着去高脚寮的人。", "人": 0},
	"渊边哨": {"见": "裂谷边上有一圈木栅和几只铁笼，押工社的人在这里等渊民落单。这是渊边哨。", "人": 0},
	"铁肋谷": {"见": "两排船肋从沙里伸出来，像一条没有屋顶的长廊。这里是铁肋谷，拆骨队常来这里找铁。", "人": 0},
	"锚阵": {"见": "几十只大锚东倒西歪地插在沙里，最大的一只比房子还高。这里是锚阵，没人说得清它们是谁放下的。", "人": 0},
	"沉钟": {"见": "白得像镜子一样的盐面上立着一口大钟，风大的时候它会自己响。这里是沉钟。", "人": 0},
	"油罐场": {"见": "几只生锈的大罐子半埋在沙丘里，里面早就空了，正好可以挡风。这里是油罐场。", "人": 0},
	"断桅坡": {"见": "坡上插着一根断掉的桅杆，上面系满了过路人留下的布条。这里是断桅坡，再往南就是叠礁寨。", "人": 0},
	"拆船营": {"见": "几顶帐篷围着一堆废铁，栅栏上挂着锈红的布。这里是拆船帮在横舟外面的营地。", "人": 0},
	"哑灯塔": {"见": "灯塔孤零零地立在低地中间，灯早就灭了，塔下的屋子也塌了一半。这里是哑灯塔。", "人": 0}}
## 有名有姓的店家：店名 -> [职业, 姓名, 性别, 见面的话]
const KEEPER := {
	"白仓客栈": ["掌柜", "方秋苓", "女", "先把鞋上的盐磕一磕再进来，不然地板一个月就要烂掉。住店还是吃饭？"],
	"白仓医局": ["大夫", "尹怀仁", "男", "来这里的多半是眼睛疼和手裂口子，你们这样的伤倒不多见。坐下来，我看看。"],
	"官铁作": ["铁匠", "常铁山", "男", "官家的活排在前面，不过架子上这些都是现成的，看中了可以直接拿走。"],
	"盐票行": ["货郎", "钱三多", "男", "整个盐原就数这里的盐便宜，运到南边去价钱能翻一番，路上的事就要看你们自己了。"],
	"大当家的屋子": ["头目", "邢老舵", "男", "我认得每一条从这里拆掉的船，却不认得你们。说吧，谁让你们来的？"],
	"龙骨酒铺": ["掌柜", "杜三姐", "女", "这张桌子是船长室里搬来的，别拿刀在上面刻字。喝什么？"],
	"断桨医铺": ["大夫", "鲍一针", "男", "手让铁板压了还是从架子上摔下来了？哦，是打架打的，那倒是省事。"],
	"拆船大炉": ["铁匠", "熊大锤", "男", "好铁都在船底下，海水泡过几十年还不烂的，才配拿来打刀。"],
	"旧货行": ["货郎", "侯六指", "男", "凡是能从船上拆下来的，我这里都有，至于是哪条船，就请你别打听了。"],
	"听潮屋": ["掌柜", "殷水娘", "女", "请进，把门带上，外面的光太亮。屋里有床，也有热汤。"],
	"海草医屋": ["大夫", "蓝伯", "男", "我们治伤用海草，闻着不好受，但是好得快。你先把袖子卷起来。"],
	"铜火铺": ["铁匠", "闻铜声", "女", "铜是从谷底的旧管子里取来的，铁要靠外面运，所以价钱贵一些，请你见谅。"],
	"灯下铺": ["货郎", "小满灯", "女", "灯胶是谷里的东西熬出来的，离了这里没有人会做。守潮会的塔上就爱用这个。"],
	"泥滩客寮": ["掌柜", "阮撑船", "男", "梯子在右边，上来的时候踩稳。住下以后，夜里听见水响不用怕，那是旱鳅在翻泥。"],
	"草药寮": ["大夫", "白婆婆", "女", "被旱鳅咬过的地方要用盐水洗，会很疼，洗完就没事了。"],
	"寮口杂货": ["货郎", "田小篙", "男", "草绳、干草和吃的都有。你们要是带了铁器来，我愿意出高一点的价。"],
	"礁下客舍": ["掌柜", "海月娘", "女", "寨子里好些年没来过这么多生人了。规矩只有一条，别问别人的角是怎么断的。"],
	"白礁医舍": ["大夫", "陆石斛", "男", "我这里的药膏是拿礁上的苔做的，寨里的孩子从小用到大，你尽管放心。"],
	"礁心炉": ["铁匠", "石连珠", "女", "铁在这里比粮食还紧，你们要是有多余的，我拿手艺来换。"],
	"贝钱铺": ["货郎", "钟小螺", "男", "布是寨里自己织的，掺了贝丝，比外面的结实。你摸一摸就知道了。"],
	"守潮客房": ["掌柜", "于净尘", "女", "这里原本是给记潮的人住的，现在空着几间，过路的人也可以用。请不要在墙上写字。"],
	"石灯医院": ["大夫", "顾青囊", "男", "会里的规矩，受了伤的人不问来历。你只要告诉我伤了几天就好。"],
	"刻石铁坊": ["铁匠", "凿子陈", "男", "我主要是打凿子，给塔上刻线用的，兵器也做一些，样子不好看，但是很耐用。"],
	"潮册铺": ["货郎", "裴录事", "男", "你们从低处来的话，我想问几句井水的味道，问完了再谈买卖，可以吗？"],
	"过路大帐": ["掌柜", "马兰香", "女", "帐里的火是不熄的，累了就坐下来烤一烤。你们打算往哪条路走？"],
	"随队医帐": ["大夫", "胡半夏", "女", "我跟着商队走了许多年，脱臼、晒伤、刀口都看过，你排在他后面就行。"],
	"蹄铁帐": ["铁匠", "乌大蹄", "男", "驮甲兽的脚也要包铁的，所以别笑这块招牌。刀在那边，随便看。"],
	"十字货栈": ["货郎", "骆平安", "男", "东西南北的货这里都有一点，价钱公道，出了门不退。"],
	"远货帐": ["货郎", "沙七娘", "女", "你要是知道哪里缺什么，就从我这里进货，挑过去卖掉，再把那边的东西带回来。做买卖无非就是这么回事。"],
	"押工社账房": ["货郎", "曹算盘", "男", "来找活做，还是来买硫块？找活的话契书在这里，按个手印就可以。我劝你先看清楚。"],
	"贝壳客店": ["掌柜", "江阿贝", "女", "院子里的贝壳是给孩子们玩的，踩碎了也没关系。你们是从白仓来的吗？"],
	"灰泥医馆": ["大夫", "孔灰", "男", "骨头断了我用贝灰给你糊上，干了以后比石头还硬，就是洗澡不方便。"],
	"村口铺子": ["货郎", "丘小米", "女", "贝粉刚磨好，抹墙、做药、垫井都用得上。观潮台的人每年都来订。"],
	"牧人客棚": ["掌柜", "牛大婶", "女", "棚子矮，当心碰头。锅里有肉汤，先喝一碗再说别的。"],
	"草棚铁炉": ["铁匠", "祁小锤", "男", "平时就修修锄头和栅栏，你要的那种兵器我也会打，是从横舟学回来的手艺。"],
	"毛皮铺": ["货郎", "雷毡匠", "男", "毡子是用驮甲兽换下来的绒毛压的，冬天垫在身下比什么都强。"]}
## 一天里能走到哪里、哪里有什么，店家会告诉你
const HINT := {
	"白仓": "从横舟出西边的路一直往北，过了北卡就是白仓。盐在那里最便宜。", "剖坞": "东北方向全是搁浅的大船，剖坞就在那些船中间。拆船帮的人多，和他们不和的话不要去。",
	"沉灯": "裂谷往东走到最深的地方，能看见绿色的灯，那就是沉灯。渊民的灯胶运到哪里都有人要。", "高脚寮": "东南边是一大片泥滩，高脚寮就在泥滩里，路上有旱鳅，也有流匪。",
	"叠礁寨": "一直往南穿过珊瑚林，看见断桅坡上的布条就快到叠礁寨了。他们缺铁。", "观潮台": "西南边旧岸的悬崖顶上有一座石塔，叫观潮台。那里的人能算出回潮的日子。",
	"十字埠": "往西走进沙海，十字埠是唯一能歇脚的地方，商队都要经过那里。", "硫场": "西北边冒黄烟的地方是硫场。押工社专门抓落单的人去做工，没有要紧的事不要靠近。",
	"贝村": "西北方向有一座贝壳堆成的小山，贝村就在山下，那里的人很和气。", "草棚": "东南边过了裂谷有一片草地，牧人住在草棚，毛毡和肉都很便宜。",
	"沉钟": "往北的白盐面上有一口大钟，听说旁边散着不少旧货箱。", "锚阵": "往西去的路南边有一片大锚，那里的废铁没有多少人去捡。", "铁肋谷": "船坟里有一条铁肋谷，拆船帮的人在那里找铁。"}

# —— 摆人 ——
static func pos_of(n: String) -> Vector3: return Region.places[n].pos
static func chief_of(f: String) -> bool: return CHIEF.has(f)
## 找一块没有房子的空地：从给定的点往外绕着找
static func clear(at: Vector3, m := 2.5) -> Vector3:
	var l := Region.placed.filter(func(e): return e.size[0] > 0.0 and Far.flat(e.pos, at) < 70.0)
	var tall := Region.solids_near(at, 40.0).filter(func(t): return t[4] > 6.0)
	for i in 60:
		var q := at + Vector3(sin(i * 2.4), 0, cos(i * 2.4)) * sqrt(i) * 3.4
		var y := World.height(q.x, q.z)
		if [Vector3(2, 0, 0), Vector3(-2, 0, 0), Vector3(0, 0, 2), Vector3(0, 0, -2)].any(func(o): return absf(World.height(q.x + o.x, q.z + o.z) - y) > 1.2): continue   # 陡坡上站不住人
		if tall.any(func(t): return _within(q, t, 1.5)): continue
		if not l.any(func(e): var v: Vector3 = (q - e.pos).rotated(Vector3.UP, -e.rot); return absf(v.x) < e.size[0] * 0.5 + m and absf(v.z) < e.size[1] * 0.5 + m): return World.on_ground(q)
	return World.on_ground(at)
static func _within(q: Vector3, t: Array, m: float) -> bool:
	var v: Vector3 = (q - t[0]).rotated(Vector3.UP, -t[1])
	return absf(v.x) < t[2] + m and absf(v.z) < t[3] + m
static func settle(d: Director) -> void:
	for f in FACS:
		if not G.facs.has(f):
			var q: Dictionary = FACS[f].duplicate(true)
			q["首领"] = 0
			q["乱"] = 0.0
			G.facs[f] = q
			for o in G.facs: if o != f and not FACS.has(o): G.facs[o]["友"][f] = q["友"].get(o, 0.0)
	if G.flags.get("大世界", 0) >= 1: return
	G.flags["大世界"] = 1
	G.flags["见过_横舟"] = true
	var r := G.rng
	for s in SQUADS:
		var at := clear(pos_of(s[2]) + Vector3(sin(d.squads.size() * 1.7), 0, cos(d.squads.size() * 1.7)) * Region.places[s[2]].r * 0.3, 4.0)
		d.squad(s[1], s[0], at, s[3], "守")
		d.squads[s[1]].merge({"kind": s[4], "way": s[5], "i": 0, "out": true, "guard": s[4] == "守"})
		for i in s[3]:
			var q := clear(at + Vector3(sin(i * 2.1), 0, cos(i * 2.1)) * (4.0 + Region.places[s[2]].r * (0.4 if s[4] == "守" else 0.02)))
			var x := recruit(d, s[0], i, q, s[1])
			if s[4] == "行" and i == 3:
				x.role = "行商"
				x.skill["攻击"] = 8.0
				x.look = {"pack": true}
			if s[4] == "行" and i == 4: beast(x, "驮甲兽")
	for f in CHIEF:
		var c: Array = CHIEF[f]
		var at := pos_of(c[0])
		var hall: Array = {"叠礁寨": Region.found("礁塔"), "沉灯": Region.found("沉灯堂"), "观潮台": Region.found("观潮塔"), "硫场": Region.found("押工社账房"), "十字埠": Region.found("过路大帐")}[c[0]]
		if hall: at = hall[0].pos + Vector3(sin(hall[0].rot), 0, cos(hall[0].rot)) * (maxf(hall[0].size[1], 7.0) * 0.5 + 6.5)
		if c[0] == "观潮台": at = hall[0].pos + Vector3(-11.5, 0, -6)   # 塔前是悬空的一角，人只能站在西侧的山脊上
		at = clear(at)
		var x := d.make(f, "头目", c[3], c[4], c[5], at, "", c[1], c[2])
		x.leader = true
		x.origin = "首领"
		_race(x, f)
		G.facs[f]["首领"] = x.id
	for n in TOWN:
		if n == "横舟" or not Region.places.has(n): continue
		var pl: Dictionary = Region.places[n]
		for e in Region.placed:
			if e.label == "" or not KEEPER.has(e.label) or Far.flat(e.pos, pl.pos) > pl.r + 20.0: continue
			var k: Array = KEEPER[e.label]
			if G.people.values().any(func(q): return q.work == e.label): continue
			var s: Array = e.spots.filter(func(t): return t.type == ("smith" if k[0] == "铁匠" else "keeper"))
			if s.is_empty(): s = e.spots.filter(func(t): return t.type in ["keeper", "seat", "cook"])
			var x := d.make(pl.fac if pl.fac != "" else "平民", k[0], 46 if k[0] == "头目" else 14, "重锤" if k[0] == "头目" else "徒手", "甲片" if k[0] == "头目" else "布", s[0].pos if s else e.pos, "", k[1], k[2])
			x.work = e.label
			x.pos = s[0].pos if s else e.pos
			_race(x, pl.fac if RACE.has(pl.fac) else n)
			if k[0] == "大夫": x.skill["医术"] = 58.0
			if k[0] == "铁匠":
				x.skill["锻造"] = 52.0
				x.skill["力量"] = 38.0
		for i in int(TOWN[n].get("人", 0)):
			var x := d.make(pl.fac, "百姓", r.randf_range(4, 12), "徒手", "布", clear(pl.pos + Vector3(r.randf_range(-1, 1), 0, r.randf_range(-1, 1)) * pl.r * 0.5))
			x.work = ["闲逛", "做饭", "逛店", "串门"][i % 4]
			_race(x, pl.fac if RACE.has(pl.fac) else n)
	for t in [["驮甲兽", 4, [Vector3(1180, 0, 1560), Vector3(1000, 0, 1180), Vector3(1560, 0, 1080)]], ["旱鳅", 4, [Vector3(2250, 0, 1800), Vector3(2720, 0, 1720), Vector3(2250, 0, 2250), Vector3(2980, 0, 2150)]], ["旱鳅", 3, [Vector3(2150, 0, -2600), Vector3(1700, 0, 1500)]],
		["盐虱", 4, [Vector3(900, 0, 1400), Vector3(300, 0, 1900), Vector3(-900, 0, -900), Vector3(-700, 0, 1700), Vector3(1000, 0, -1500)]], ["背船蟹", 1, [Vector3(2850, 0, -1500), Vector3(1550, 0, -2450), Vector3(700, 0, 2050), Vector3(-1500, 0, 1350)]]]:
		for h in t[2]:
			for i in t[1]:
				if t[0] == "背船蟹": d.crab(h)
				else: beast(d.make("虱" if t[0] in ["盐虱", "驮甲兽"] else "兽", "兽", {"驮甲兽": 20, "旱鳅": 17, "盐虱": 5}[t[0]], "口器", "无", h + Vector3(i * 3.0, 0, i * 2.0 - 3.0)), t[0])
	hire(d)
	G.chronicle("听说裂谷、沙海和旧岸那边都有人住，路也还走得通。") if G.day > 1.0 else null
static func _race(x: Person, k: String) -> void: if RACE.has(k): x.race = RACE[k][0] if G.rng.randf() < RACE[k][1] else "普通人"
static func beast(x: Person, race: String) -> void:
	x.race = race
	x.name = race
	x.look = {}
	x.sex = "男"
	if race == "驮甲兽":
		if x.faction == "沿岸行": x.role = "驮兽"
		x.weapon = "冲撞"
		x.armor = "蟹壳"
		x.hp_max = 180.0
		x.blood = 260.0
		x.skill["坚韧"] = 60.0
	elif race == "旱鳅": x.weapon = "利齿"
	for q in x.hp: x.hp[q] = {"驮甲兽": 180.0, "旱鳅": 70.0}.get(race, 40.0)
static func recruit(d: Director, f: String, i: int, at: Vector3, sq: String) -> Person:
	var role: String = {"流匪": "匪", "拆船帮": "匪", "沿岸行": "护卫"}.get(f, "兵")
	if d.squads[sq].get("guard", false) and f != "流匪": role = "守卫"
	var x: Person = d.soldier(f, i, at, sq, role)
	x.home = at
	_race(x, f)
	return x
## 各处客店里等人雇的
static func hire(d: Director) -> void:
	for l in ["过路大帐", "贝壳客店", "牧人客棚", "礁下客舍", "泥滩客寮", "听潮屋"]:
		if G.people.values().any(func(q): return q.role == "待雇" and q.work == l and not q.dead): continue
		var s: Array = G.root.world_api.spots(l, "seat")
		if s.is_empty(): continue
		var pl := Region.place_at(s[0].pos, 30.0)
		var t: Array = [["从前给商队领路，认得各处的水井。", 18, "砍刀", "灵巧"], ["在硫场做过三年工，力气是那时候练出来的。", 14, "重锤", "力量"], ["跟着牧人长大，走多远的路都不觉得累。", 12, "长柄", "坚韧"], ["家里几代人都是打铁的，兄弟分了铺子，就自己出来找活。", 10, "徒手", "锻造"], ["在观潮台抄过几年册子，也学过一点医。", 8, "徒手", "医术"], ["替人看过盐仓，眼睛很尖。", 20, "弩", "攻击"]][G.rng.randi() % 6]
		var x := d.make("平民", "待雇", t[1], t[2], "布" if t[1] < 16 else "皮", s[G.rng.randi() % s.size()].pos)
		x.origin = t[0]
		x.work = l
		x.skill[t[3]] = maxf(x.skill[t[3]], 30.0)
		_race(x, pl.get("fac", "") if RACE.has(pl.get("fac", "")) else pl.get("name", ""))
		G.root.far.join(x)

# —— 作息 ——
static func at_place(pl: Dictionary, type: String, kits: Array) -> Array:
	var o := []
	for e in Region.placed:
		if not kits.any(func(k): return e.kit.contains(k)) or Far.flat(e.pos, pl.pos) > pl.r + 15.0: continue
		for s in e.spots: if s.type == type and s.user == null: o.append(s)
	return o
static func routine(a: Actor, pl: Dictionary) -> void:
	var x := a.p
	var h := G.clock()
	if x.leader:
		if a.flat(x.home) > 2.0: a.go(x.home)
		else: a.brain.act = {"k": "站", "at": a.position, "rot": a.yaw, "anim": "Idle_FoldArms_Loop", "t": 0.0, "need": 60.0, "near": 2.0}
		return
	if x.work != "" and x.role in ["掌柜", "大夫", "铁匠", "货郎", "头目"]:
		if x.role == "大夫":
			for o in Actor.near(a.position, 70.0):
				if o.alive() and o.p.down and not o.p.beast() and o.p.worst_wound() != "" and o.p.wanted.get(x.faction, 0.0) < 1.0 and not a.hates(o):
					a.brain._treat(o)
					return
		var s: Array = G.root.world_api.spots(x.work, "smith" if x.role == "铁匠" else "keeper")
		if s.is_empty(): s = G.root.world_api.spots(x.work, "seat") + G.root.world_api.spots(x.work, "cook")
		if s.is_empty(): return
		var busy: bool = x.role == "铁匠" and h > 7.0 and h < 18.0
		a.brain.act = {"k": "守摊", "at": s[0].pos, "rot": s[0].rot, "anim": "TreeChopping_Loop" if busy else ("Idle_Talking_Loop" if G.rng.randf() < 0.3 else ["站甲", "站乙", "站丙"][x.id % 3]), "tool": "重锤" if busy else "", "t": 0.0, "need": 40.0, "near": 0.5}
		return
	var l := []
	var do := {}
	if x.role == "待雇" or h > 18.0 and h < 22.5 and x.id % 2 == 0:
		l = at_place(pl, "seat", ["旅店"])
		do = {"k": "坐", "anim": "Sitting_Talking_Loop" if x.id % 3 == 0 else "Sitting_Idle_Loop", "need": G.rng.randf_range(60, 160), "near": 0.9}
	elif h > 22.0 or h < 5.5:
		l = at_place(pl, "bed", ["屋", "民居", "帐篷", "营房"])
		do = {"k": "睡", "anim": "Death01", "need": 120.0, "near": 1.4}
	elif x.work == "做饭" and G.rng.randf() < 0.7:
		l = at_place(pl, "cook", ["屋", "民居", "旅店"])
		do = {"k": "做饭", "anim": "Interact", "need": G.rng.randf_range(15, 45), "near": 0.8}
	elif G.rng.randf() < 0.55:
		l = at_place(pl, "customer", ["杂货", "铁匠", "医馆", "摊位"])
		do = {"k": "逛店", "anim": ["Idle_Talking_Loop", "Idle_FoldArms_Loop", "站乙"][x.id % 3], "need": G.rng.randf_range(15, 45), "near": 0.8}
	if l:
		var t: Dictionary = l[(x.id * 7 + int(h)) % l.size()]
		a.brain.spot = t
		t.user = a
		do.merge({"at": t.pos, "rot": t.rot, "t": 0.0})
		a.brain.act = do
	else: a.go(Nav.snap(World.on_ground(pl.pos + Vector3(G.rng.randf_range(-1, 1), 0, G.rng.randf_range(-1, 1)) * pl.r * 0.55)))

# —— 每个时辰 ——
static func road_point(c: Vector3, r0: float, r1: float) -> Vector3:
	var l := []
	for n in Region.roads:
		for q in Region.roads[n]:
			var v := Vector3(q[0], 0, q[1])
			var m := Far.flat(v, c)
			if m > r0 and m < r1: l.append(v)
	return l[G.rng.randi() % l.size()] if l else Vector3.INF
static func hourly(d: Director) -> void:
	var h := int(G.clock())
	for n in d.squads:
		var q: Dictionary = d.squads[n]
		if not q.get("out", false) or q.goal != null or d.fit(n).size() < 2: continue
		match q.kind:
			"行", "巡":
				if h < 5 or h > 15 or q.kind == "巡" and G.rng.randf() < 0.7: continue
				var t: String = q.way[q.i % q.way.size()]
				q.i += 1
				var g := clear(pos_of(t) + Vector3(sin(q.way.size() + n.length()), 0, cos(q.way.size() + n.length())) * Region.places[t].r * 0.35, 5.0) if t != "横舟" else Vector3(-118, 0, 62)
				d.send(n, World.on_ground(g), "商" if q.kind == "行" else "巡", "赶往%s" % t, 1.6)
				if q.kind == "行": q.home = World.on_ground(g)
			"劫":
				if not h in [7, 13, 20] or G.rng.randf() < 0.45 or d.fit(n).size() < 3: continue
				var g := road_point(q.home, 120.0, 620.0)
				if q.way and G.rng.randf() < 0.5: g = pos_of(q.way[G.rng.randi() % q.way.size()])
				if g.is_finite(): d.send(n, World.on_ground(g), "劫", "去路边等人", 0.45)
			"捉":
				if not h in [6, 14] or G.rng.randf() < 0.35 or d.fit(n).size() < 4: continue
				var t: String = q.way[G.rng.randi() % q.way.size()]
				var g := road_point(pos_of(t), 130.0, 420.0)
				if g.is_finite(): d.send(n, World.on_ground(g), "捉", "沿路找人", 0.9)
	for k in G.flags.keys():
		if k.begins_with("行_"):
			G.flags[k] -= maxf(0.4, G.flags[k] * 0.02)
			if G.flags[k] <= 0.0: G.flags.erase(k)

# —— 走到新地方 ——
static func look_around() -> void:
	for n in Region.places:
		if G.flags.has("见过_" + n) or not TOWN.has(n): continue
		var pl: Dictionary = Region.places[n]
		for p in G.us():
			if p.caged == "" and Far.flat(p.pos, pl.pos) < pl.r + 70.0:
				G.flags["见过_" + n] = true
				G.chronicle(TOWN[n].get("见", "我们到了%s。" % n))
				break
static func known(n: String) -> bool: return G.flags.has("见过_" + n) or G.flags.has("听说_" + n)

# —— 行情 ——
static func factor(pl: String, i: String) -> float:
	var k: Dictionary = TOWN.get(pl, {}).get("价", {})
	var t: Dictionary = G.items[i]
	var c: String = {"食": "食", "药": "药", "兵": "铁", "甲": "铁", "肢": "铁"}.get(t["类"], "铁" if i == "铁锭" else "")
	return float(k.get(i, 1.0 + (float(k.get(c, 1.0)) - 1.0) * (1.0 if t["类"] in ["食", "药"] or i == "铁锭" else 0.4)))
static func glut(pl: String, i: String) -> float: return 1.0 / (1.0 + 0.02 * float(G.flags.get("行_%s_%s" % [pl, i], 0.0)))
static func sold(pl: String, i: String) -> void: G.flags["行_%s_%s" % [pl, i]] = float(G.flags.get("行_%s_%s" % [pl, i], 0.0)) + clampf(G.items[i]["价"] / 30.0, 0.5, 4.0)

# —— 收监 ——
static func jail(f: String, at: Vector3) -> Variant:
	var l := {"盐政司": ["白仓牢房"], "拆船帮": ["拆船帮的笼子", "剖坞的笼子"], "守潮会": ["观潮台石牢"], "押工社": ["硫场的笼子", "渊边哨的笼子"], "流匪": ["旧港的笼子", "黑豆营的笼子", "塌口营的笼子", "泥口营的笼子"]}.get(f, []) as Array
	l = l.duplicate()
	if f == G.town_owner: l.append("盐政司牢房")
	if f == "拆船帮" and G.town_owner == "拆船帮": l.erase("拆船帮的笼子")
	var best
	var bd := INF
	for k in l:
		for s in G.root.world_api.spots(k, "cage"):
			if s.user == null and not G.people.values().any(func(q): return q.caged != "" and q.pos.distance_to(s.pos) < 1.0) and Far.flat(s.pos, at) < bd:
				bd = Far.flat(s.pos, at)
				best = s
	return best
static func place_far(s: Variant, at: Vector3) -> bool: return s != null and Far.flat(s.pos, at) > 300.0 or s == null and Region.place_at(at, 60.0).get("name", "") != "横舟"
static func term(f: String, p: Person) -> float: return maxf(1.5, p.wanted.get(f, 1.0) * 1.2) if f in LAW else 5.0
static func freed(f: String) -> String:
	match f:
		"拆船帮": return "拆船帮嫌他吃得多干得少，把人扔出了营地"
		"押工社": return "契书上写的工期满了，押工社开门放人"
		"流匪": return "等不到赎金，流匪不愿意再多养一张嘴，把人赶了出来"
	return "刑期满了，看守开门放人"

static func chatter(p: Person) -> String:
	var pl := Region.place_at(p.pos, 30.0)
	match p.faction:
		"礁盟": if p.role != "百姓": return ["进寨可以，别往塔上走。", "墙头上有三把弩看着这条路，你们走得规矩一点。"][p.id % 2]
		"渊下": if p.role != "百姓": return ["堂里的灯不要碰，别的都可以商量。", "夜里我们看得比你们清楚，所以请你们不要乱走。"][p.id % 2]
		"守潮会": if p.role != "百姓": return ["你们在低处有没有住处？有的话，早一点搬上来。", "塔可以看，册子不可以翻。"][p.id % 2]
		"押工社": return ["看窑的人手总是不够，你们有没有兴趣？", "没有契书的人不要在场里走动，被认错了可别怪我们。"][p.id % 2]
		"沿岸行": return ["前面那段路不太平，一起走的话大家都安心一些。", "水带够了吗？下一口井还远着呢。"][p.id % 2]
		"流匪": return "你们怎么还敢站在这里说话？"
	var l: Array = TOWN.get(pl.get("name", ""), {}).get("闲", [])
	return l[(p.id + G.today()) % l.size()] if l else ""
