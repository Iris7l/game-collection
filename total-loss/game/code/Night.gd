class_name Night
# 夜班的改装、成套、条款、路线和挑战
# 每件：id、名字、说明、最多几件、1 是稀有。流派、图标和前置写在下面的 META 里
const P := [
	["speed", "换新轴承", "走得更快一些", 3], ["mag", "加长弹匣", "每把枪多装三成五的子弹", 3], ["dash_len", "长弹簧", "一次撞出去的距离更远", 2], ["dash_cd", "回弹垫片", "撞完以后更快就能再撞", 3], ["dash_kill", "实心前额", "被你撞到的人直接散架", 1, 1], ["trail", "漏油", "撞过的地方会烧起来", 1], ["silent", "棉花塞", "你开枪没有人听得见", 1], ["multi", "双份零件", "每次开枪多打出一颗子弹", 2, 1],
	["focus", "校准过的眼睛", "子弹散布减半", 1], ["pierce", "穿甲钉", "子弹可以多穿过一个人", 2], ["bounce", "橡皮弹头", "子弹碰到墙会弹起来", 2], ["rof", "上油的扳机", "开枪更快", 3], ["melee", "软手腕", "挥打更快", 2], ["reach", "加长手臂", "近战够得更远", 2], ["throw", "铅球手套", "扔出去的东西能直接打散敌人", 1], ["combo", "延长的倒计时", "连击断得更慢", 2],
	["film", "备用胶片", "慢动作时间多一半", 2], ["film_kill", "自动倒片", "击倒敌人补回更多胶片", 2], ["boom_kill", "不稳定的内芯", "被击倒的敌人有机会爆炸", 3], ["fire_kill", "易燃填充物", "被击倒的敌人有机会烧起来", 2], ["vamp", "零件回收", "连击够长的时候，重新装好一个气囊", 3, 1], ["ammo_kill", "顺手牵羊", "每击倒一个人，手里的枪补一颗子弹", 2], ["airbag", "安全气囊", "每层能挡下第一次致命伤", 1, 1], ["second", "备用脑袋", "第一次散架以后还能站起来，只有一次", 1, 1],
	["fireproof", "石棉外套", "火烧不着你", 1], ["dash_dodge", "侧身", "撞出去的那一瞬间子弹打不中你", 1, 1],
	["dash2", "第二颗弹簧", "可以连着多撞一次，再等冷却", 2, 1], ["dash_shock", "气压靴", "每次冲撞结束，把身边的人震倒", 1], ["dash_flect", "抛光漆", "冲撞的时候，碰到的子弹全部弹回去", 1, 1], ["dash_load", "惯性装弹", "每次冲撞补回一成多的子弹", 3],
	["homing", "磁性弹头", "子弹会朝敌人拐弯", 2, 1], ["split", "开花弹", "子弹打倒人以后，分成两颗继续飞", 2], ["fastb", "加压枪管", "子弹飞得更快", 2], ["heavy", "铅芯", "每一下对大块头和头目多打掉一点", 3], ["bigb", "胖子弹", "子弹更大，更容易打中", 2], ["bshot", "火药桶盖", "子弹有机会爆炸", 3], ["back", "后视镜", "开枪的时候，背后也打出一颗", 1], ["ring", "转盘弹鼓", "每开八枪，朝四周打出一圈子弹", 2], ["last", "最后一颗", "弹匣里最后一颗子弹会爆炸", 1], ["first_shot", "头一枪", "满弹匣的第一枪能穿过六个人", 1], ["thrift", "省着点用", "开枪有机会不消耗子弹", 3], ["regen", "自动送弹", "手里的枪会自己慢慢补上子弹", 2], ["pellets", "大号弹壳", "霰弹枪多打两颗弹丸，也打得更远", 2], ["auto_up", "滚珠轴承", "连发枪打得更快", 2], ["brace", "支架", "开枪几乎没有后坐力", 1],
	["chain", "漏电", "击倒敌人的时候，电会跳到旁边的人身上", 3], ["fear", "汽笛", "连击每满几次，附近的敌人吓倒在地", 2], ["wave", "弹力棒", "近战每一下都甩出一道气浪", 2, 1], ["lunge", "弓步", "挥打的时候往前冲一段", 1], ["deflect", "棒球训练", "任何近战武器都能把子弹打回去", 1, 1], ["arc", "大回环", "挥打的范围更宽", 2], ["mfire", "点烟器", "近战打倒的人会烧起来", 1],
	["tboom", "最后通牒", "扔出去的武器会爆炸", 1, 1], ["tret", "弹力绳", "扔出去的武器会飞回手里", 1], ["tpierce", "旋转飞盘", "扔出去的武器能穿过一排人", 1], ["tmulti", "复印件", "扔东西的时候，多扔出两件复印件", 2, 1], ["reload_throw", "快手", "扔完东西马上就能再动手", 1],
	["plates", "旋转挡板", "身边多两块挡板，每块挡一颗子弹，每层补满", 2], ["thorns", "图钉外套", "近身打你的人会先被扎散", 2], ["dodge", "松动的关节", "子弹有机会从你身边滑过去", 2], ["revenge", "爆炸气囊", "气囊弹开的时候，炸倒周围的敌人", 1], ["panic", "本能反应", "子弹快打中你的时候，自动进入慢动作", 1, 1], ["film_regen", "手摇发电", "胶片会自己慢慢补回来", 2],
	["drone", "蜂箱零件", "多一架跟着你开火的小飞机", 3, 1], ["saw", "备用锯片", "多一片绕着你转的锯子", 3], ["pet", "长条气球", "多一只跟着你咬人的气球狗", 2, 1], ["calm", "舒缓音乐", "敌人反应更慢", 2], ["deaf", "隔音棉", "你弄出的声音只传一半远", 1], ["first_blood", "临时请假", "每层开始的时候，少一个敌人", 2], ["boom_up", "加量炸药", "所有爆炸的范围更大", 2], ["boom_safe", "防爆头盔", "你自己引起的爆炸伤不到你", 1], ["ownfire", "防火靴底", "你自己放的火烧不着你", 1],
	["g_shotgun", "行李：霰弹枪", "每层开始时手里就有一把泵动霰弹枪", 1], ["g_tommy", "行李：汤姆逊", "每层开始时手里就有一把汤姆逊冲锋枪", 1], ["g_crossbow", "行李：弩", "每层开始时手里就有一把弩", 1], ["g_saber", "行李：军刀", "每层开始时手里就有一把军刀", 1], ["g_gl", "行李：榴弹枪", "每层开始时手里就有一把榴弹枪", 1, 1], ["g_boomer", "行李：回旋镖", "每层开始时手里就有一只回旋镖", 1], ["g_hammer", "行李：大锤", "每层开始时手里就有一把大锤", 1], ["g_rail", "行李：激光炮", "每层开始时手里就有一台测距激光炮", 1, 1],
	["coin", "加班费", "每层多拿一半的零件币", 2], ["luck", "会挑的人", "更容易挑到金色的改装", 2],
	# ---- 2.1：弹道 ----
	["overheat", "越打越热", "按住扳机不放，枪会越打越快，松开以后慢慢凉下来", 1], ["dump", "清空库存", "弹匣剩下最后三分之一的时候，开枪快得多", 2], ["ricoshot", "台球高手", "弹过墙的子弹威力翻倍，还能多穿过两个人", 1], ["crossf", "交叉路口", "每次开枪，左右两边也各飞出一颗子弹", 1, 1], ["spiral", "长途邮件", "子弹飞得越远，打大块头和头目就越疼", 2], ["magnum", "加压火药", "每颗子弹对大块头和头目多打掉两点，代价是开枪慢一点", 2],
	["shrapnel", "二次开花", "开花弹分出来的子弹再多两颗", 1], ["refund", "回收弹壳", "没有打中任何人的子弹，有机会回到弹匣里", 2], ["empty_b", "清仓甩卖", "打光弹匣的那一下，会朝前面喷出一大片弹丸", 1], ["holster", "先拔先赢", "刚拿到枪的头几秒，开枪快一倍", 1], ["mark", "红色记号笔", "被你打中过的大块头和头目会留下记号，之后挨的每一下都更疼", 1], ["overpen", "一石二鸟", "一颗子弹打倒两个以上的人，弹匣马上补回五颗", 1], ["steady", "站稳了再说", "站着不动的时候，子弹不会打偏，还能多穿过一个人", 1], ["dance", "边走边打", "只要还在走动，开枪就更快", 2],
	# ---- 爆破 ----
	["cluster", "买一送三", "爆炸以后会蹦出三颗小炸弹，再炸一轮", 1, 1], ["boom_fire", "余温", "爆炸过的地方会继续烧上一阵", 1], ["boom_ring", "冲击波", "站在爆炸边上没被炸到的敌人，也会被震倒", 1], ["boom_dash", "屁股着火", "冲撞起步的地方会爆炸，不会伤到你", 1, 1], ["delay", "口香糖炸药", "打中大块头和头目的子弹会粘在身上，过一会儿就炸", 1], ["boom_gun", "火药味", "每次爆炸，手里的枪都会补上两颗子弹", 1], ["boom_chain", "连锁反应", "接连不断的爆炸会一次比一次大", 1], ["boom_film", "特效镜头", "每次爆炸都会补回一点胶片", 1], ["mine_walk", "沿途推销", "你走着走着就会掉下一颗地雷，等敌人自己踩上去", 1, 1], ["boom_door", "爆破开门", "撞开门的时候，门口会跟着炸一下", 1], ["dud", "拆弹执照", "不管是谁引起的爆炸，都伤不到你", 1, 1],
	# ---- 火 ----
	["burnfast", "助燃剂", "着了火的敌人倒得更快，大块头也烧得更疼", 1], ["spread", "隔壁也着了", "着火的敌人会把旁边的人一起点着", 1], ["fbullet", "曳光弹", "每打出五颗子弹，就有一颗会在打中的地方点起火", 1], ["napalm", "黏糊糊的燃料", "你放的火烧得更久，范围也更大", 2], ["fheat", "暖手", "踩在自己放的火里，跑得更快，开枪也更快", 1], ["fvamp", "烤棉花糖", "每烧倒一个敌人，就补回一段胶片", 1], ["fring", "火圈", "冲撞停下来的地方会烧起一整圈火", 1], ["ash", "浓烟", "着火的敌人忙着拍火，顾不上朝你开枪", 1], ["pepper", "辣椒弹", "霰弹枪打出的弹丸会点着地面", 1, 1],
	# ---- 电 ----
	["zshot", "通电弹头", "每打出六颗子弹，就有一颗会把电传给旁边的人", 1], ["zrange", "加长电线", "电能跳得更远", 2], ["zstun", "静电", "大块头被电到以后会僵上一会儿", 1], ["zdash", "摩擦起电", "冲撞时会电倒你经过的一个敌人", 1], ["zpulse", "心脏起搏器", "每隔几秒，就会朝最近的敌人放一次电", 2, 1], ["zammo", "充电宝", "每电倒一个人，手里的枪补一颗子弹，随身道具也恢复得更快", 1], ["zplate", "带电的挡板", "挡板挡下子弹的时候，会顺着弹道把开枪的人电倒", 1], ["zfilm", "过曝", "慢动作里，你身边会不停地放电", 1, 1], ["zmore", "串联", "每次放电都多跳过两个人", 1],
	# ---- 近战 ----
	["mspeed", "肾上腺素", "用近战打倒人以后，有一小会儿跑得更快", 1], ["spin", "转体动作", "每挥到第三下，会打一整圈", 1], ["exec2", "手脚利落", "补脚和补刀更快，而且这时候子弹打不中你", 1], ["mknock", "顺势一推", "被近战打倒的人会撞翻他身后的人", 1], ["leech", "磨刀石", "每用近战打倒三个人，身边就多一块挡板", 1], ["riposte", "回敬", "你打回去的子弹会自己找人，还能连穿两个", 1], ["heavyarm", "抡圆了", "近战对大块头和头目多打掉两点", 2], ["mpull", "弯钩把手", "挥打的时候，会把前方稍远处的人拽到跟前", 1, 1], ["crit", "背后来客", "从背后打大块头，一下就能打散", 1], ["mboom", "带引信的球棒", "被近战打倒的人有机会爆炸，不会伤到你", 2],
	# ---- 冲撞 ----
	["dash3", "第三颗弹簧", "再多撞一次，才需要等冷却", 1, 1], ["dash_slow", "撞击回放", "冲撞停下以后，时间会免费慢上半秒", 1], ["dash_steal", "顺走了", "空着手撞到拿枪的人，枪就到了你手里", 1], ["dash_long", "滑行", "冲撞停下以后，有一阵子跑得特别快", 1], ["dash_wall", "蹬墙", "撞上墙不会头晕，而且马上就能再撞", 1], ["dash_shot", "车窗射击", "冲撞的时候也能开枪", 1], ["dash_shadow", "残影", "冲撞起步的地方会留下一个影子，敌人会先去打它", 1, 1], ["dash_big", "越级挑战", "撞上大块头不会被弹回来，还能让他掉一截血", 1],
	# ---- 投掷 ----
	["tpow", "旋转发力", "东西扔得更快，也飞得更远", 2], ["thome", "认得路", "扔出去的东西会朝敌人拐弯", 1], ["tzap", "漏电的把手", "扔中人的时候会放电", 1], ["tfire", "打火机油", "扔出去的东西落在哪儿，哪儿就起火", 1], ["tgun", "退货换新", "扔出打空的枪，只要砸中人，枪里就会重新装满", 1], ["tsplit", "碎成一地", "扔中人的时候，会溅出一圈碎片", 1], ["tkeep", "备用库存", "手里空着的时候，过一会儿就会摸出一支飞镖", 1, 1], ["tstun", "正中脑门", "大块头被扔中以后会倒地", 1], ["tspeed", "两手空空", "手里没拿东西的时候跑得更快", 1],
	# ---- 伙伴 ----
	["drone_fast", "高转速马达", "小飞机开火更快", 2], ["drone_fire", "喷火涂装", "小飞机打出的子弹会点火", 1], ["drone_guard", "护航任务", "小飞机每隔几秒，能替你挡下一颗子弹", 1], ["saw_big", "大号锯片", "锯片转得更远，也转得更快", 1], ["saw_def", "淬火锯片", "锯片碰到敌人的子弹，会把它磨掉", 1], ["saw_throw", "飞锯", "每隔几秒会飞出一片锯子，在屋里弹来弹去", 1, 1], ["pet_boom", "充了氢气", "气球狗咬到人的时候会爆炸，不会伤到你", 1], ["pet_fetch", "会叼东西", "气球狗每咬倒一个人，就给你叼回几颗子弹", 1], ["pet_fast", "多打两口气", "气球狗跑得更快，歇得更短", 2], ["echo", "回音", "你每开一枪，过一会儿原来的地方会再响一枪", 1, 1], ["turret_pal", "流水线", "每打倒五个人，脚边就会自动架起一座小炮塔", 1, 1],
	# ---- 防护 ----
	["plate_more", "加购挡板", "每层开始的时候，身边多两块挡板", 1], ["plate_shard", "碎玻璃", "挡板碎掉的时候，会朝四周射出一圈碎片", 1], ["armor", "纸箱盔甲", "每层第一次被人近身打中，不会散架", 1], ["calm_hit", "虚惊一场", "气囊弹开以后，时间会慢下来，让你先离开这里", 1], ["dodge2", "没一个螺丝拧紧", "跑起来的时候，子弹更容易从你身边滑过去", 1], ["regenbag", "备用气瓶", "每层打倒一半敌人以后，气囊会重新装好一次", 1, 1], ["thorns2", "铁丝网", "图钉外套恢复得更快，还会把旁边的人一起震倒", 1], ["coinbag", "花钱消灾", "本来要散架的时候，自动花掉二十枚零件币免去这一次，每层只能用一次", 1, 1], ["stand", "原地待命", "站着不动，过一会儿身边就会多一块挡板", 1],
	# ---- 慢动作 ----
	["film_pow", "特写镜头", "慢动作里打出的子弹，威力翻倍", 1], ["film_rof", "替身演员", "慢动作里，你自己的动作更快", 1], ["film_free", "片头", "每层开始的几秒自动放慢，不用胶片", 1], ["film_end", "一刀剪掉", "慢动作结束的时候，附近的敌方子弹全部消失", 1], ["film_dodge", "差一点点", "子弹擦着你飞过去，就补回一段胶片", 1], ["film_mark", "提前走位", "慢动作里打出的子弹会朝敌人拐弯", 1], ["film_bank", "满格电量", "胶片全满的时候，开枪更快", 1], ["film_ghost", "重影", "慢动作里，子弹有机会直接穿过你", 1], ["stopk", "定格", "每打倒六个人，敌人会整个停住一小会儿", 1, 1],
	# ---- 潜行 ----
	["q_first", "攻其不备", "敌人还没发现你的时候，子弹对大块头更疼", 1], ["q_fov", "壁纸花纹", "敌人只看得见正前方", 1], ["q_spot", "过目就忘", "敌人跟丢你以后，很快就不找了", 1], ["q_chain", "下一位", "趁人没看见时打倒他，接下来一阵跑得更快", 1], ["q_noise", "口技", "枪声会从子弹落地的地方传出来，敌人都跑去那边看", 1], ["q_ghost", "橱窗假人", "站着不动的时候，离得远的敌人看不出你是谁", 1, 1], ["q_bag", "干净利落", "一层里悄悄打倒五个人，就能多装好一个气囊", 1], ["q_wall", "听诊器", "隔着墙也能看见所有敌人的位置和朝向", 1],
	# ---- 道具 ----
	["d_cd", "快速充电", "随身道具恢复得更快", 3], ["d_double", "一式两份", "随身道具可以多存一次", 2], ["d_dur", "加长待机", "随身道具的效果维持得更久", 2], ["d_kill", "边打边充", "每打倒一个人，随身道具都会提前一点恢复", 2], ["d_ammo", "附赠子弹", "使用随身道具的时候，手里的枪补满一半子弹", 1], ["d_film", "附赠胶片", "使用随身道具的时候，胶片补回一半", 1], ["d_shock", "开箱巨响", "使用随身道具的时候，会把身边的人震倒", 1],
	["decoy_boom", "假人里的炸药", "充气假人破掉的时候会爆炸，不会伤到你", 1], ["decoy_two", "双胞胎", "一次放出两个充气假人", 1], ["turret_fast", "电动供弹", "折叠炮塔开火快得多", 1], ["turret_fire", "加热枪管", "折叠炮塔的子弹会点火", 1], ["flash_big", "体育场大灯", "闪光照得更远，敌人也倒得更久", 1], ["flash_kill", "烧坏了保险丝", "离闪光最近的敌人会直接散架", 1, 1], ["mine_zap", "漏电地雷", "地雷炸开的时候，电会跳到附近的人身上", 1], ["mine_more", "整箱批发", "一次放下三颗地雷", 1], ["rewind_boom", "剪掉这一段", "倒带的时候，离开的地方会爆炸", 1], ["rewind_bag", "自动倒带", "每层第一次要散架的时候，会自动倒回几秒以前", 1, 1], ["magnet_ammo", "磁选弹药", "每吸走一把枪，手里的枪就多几颗子弹", 1], ["magnet_hit", "铁器横飞", "被吸过来的武器，一路上碰到谁就打散谁", 1], ["bubble_slam", "啪的一声", "肥皂泡破掉的时候，会把周围的人都推出去", 1], ["bubble_gun", "泡泡糖", "待在肥皂泡里的时候，开枪更快", 1], ["hook_kill", "倒刺", "被钩爪拉过来的人直接散架", 1], ["hook_cd", "自动收线", "钩爪只要钩中人，就能马上再用", 1], ["disc_more", "一叠唱片", "一次飞出三张唱片", 1], ["disc_fire", "刮花的唱片", "唱片碰到人的地方会烧起来", 1], ["whistle_more", "全家出动", "哨子多叫来两只气球狗", 1], ["whistle_stay", "不肯回家", "哨子叫来的气球狗会待得更久，咬得也更勤", 1], ["air_more", "加量投放", "空投多扔几颗炸弹", 1], ["air_fire", "燃烧空投", "空投落下的地方会一直烧着", 1],
	# ---- 生意 ----
	["greed", "见钱眼开", "身上的零件币越多，开枪就越快", 1], ["interest", "活期利息", "每清完一层，按手里的零件币多发一点", 2], ["collector", "收藏癖", "这一层用过的武器种类越多，跑得越快", 1], ["more_re", "熟客待遇", "每清完一层，多一次重新抽的机会", 1], ["pocket", "第二个口袋", "多带一把武器。捡新的会先收进口袋，手里的扔掉以后自动换上", 1, 1]]
# 赌一把：有得有失，每晚最多三件
const WILD := [["wild_glass", "一碰就碎", "开枪快四成，但是再也装不上气囊"], ["wild_big", "放大三倍", "近战够得远得多，但是走得更慢"], ["wild_rand", "随机弹药", "每次开枪，打出来的都可能是另一把枪的子弹"], ["wild_noslow", "关掉摄像机", "没有慢动作，但是跑得更快，冲撞也恢复得更快"], ["wild_blood", "限时供应", "弹匣只剩一半大，但是每打倒一个人就会装满"], ["wild_crowd", "人气爆棚", "每层的敌人多四成，但是每次可以多挑一件改装"], ["wild_blink", "跳帧", "冲撞变成瞬移，能直接穿过墙，但是不会再撞倒人"], ["wild_melee", "放下枪", "再也捡不到枪，但是挥打快一半，还能把子弹打回去"], ["wild_star", "全场焦点", "敌人一开始就知道你在哪儿，但是零件币和得分都翻倍"], ["wild_debt", "先买后付", "马上拿到一百二十枚零件币，但是以后每层都少拿一半"]]
# 成套：几件都有了才会出现，每套都会改变打法
const SETS := [
	["x_gas", "流动加油站", "被火烧倒的敌人都会爆炸", "trail", "boom_kill"], ["x_pinball", "弹珠台", "子弹多弹四次，越弹越快，还会自己找人", "bounce", "homing"], ["x_swarm", "蜂群", "再多两架小飞机，射速翻倍", "drone", "rof"], ["x_grinder", "绞肉机", "再多三片锯子，转得更远", "saw", "melee"], ["x_train", "特快列车", "撞散一个人，马上就能再撞", "dash_kill", "dash2"], ["x_storm", "雷雨天", "电会一口气跳过更多的人", "chain", "pierce"], ["x_rain", "大甩卖", "一次扔出五件，全都会爆炸", "tmulti", "tboom"], ["x_matrix", "逐帧播放", "慢动作的时候，敌人的子弹几乎停住", "film", "panic"], ["x_knight", "旋转木马", "挡板每三秒补一块，挡下的子弹全部弹回去", "plates", "deflect"], ["x_vamp", "金属心脏", "气囊弹开以后，有半秒谁也伤不到你", "vamp", "airbag"], ["x_blade", "大风车", "近战气浪变成三道", "wave", "arc"], ["x_pack", "气球狗群", "气球狗咬完人不用休息", "pet", "speed"], ["x_quiet", "无声电影", "趁敌人没看见时打倒他，胶片直接补满，敌人反应也更慢", "silent", "first_blood"], ["x_lead", "导航系统", "分裂出来的子弹也会自己找人", "split", "focus"],
	["x_sun", "人工太阳", "靠近你的敌人会自己烧起来", "napalm", "boom_fire"], ["x_tesla", "特斯拉线圈", "起搏器放电的时候，屋里看得见的敌人全都会被电到", "zpulse", "zrange"], ["x_rail", "一条直线", "所有子弹都能穿过一整排人", "magnum", "pierce"], ["x_orbit", "金属风暴", "转盘弹鼓每次转完，都会甩出两片飞锯", "saw_throw", "ring"], ["x_army", "全自动夜班", "炮塔开火快一倍，再多一架小飞机", "turret_pal", "drone_fast"], ["x_echo", "山谷", "回音会连着响三次", "echo", "multi"], ["x_stop", "永远的定格", "定格的时间翻倍，这时候打中的每一下威力都是三倍", "stopk", "film_kill"], ["x_tools", "百宝箱", "每次用随身道具，都会再随机送一样别的", "d_double", "d_cd"], ["x_dancer", "踢踏舞", "只要跑起来，三颗子弹里就有一颗打不中你", "dance", "dash_long"], ["x_ghost", "查无此人", "悄悄打倒人以后，有一会儿谁也看不见你", "q_ghost", "silent"], ["x_meteor", "陨石雨", "扔出去的东西爆炸以后，天上会接着掉炸弹", "cluster", "tboom"],
	["x_spin", "陀螺", "近战每一下都打一整圈", "spin", "melee"], ["x_boxer", "拳王金腰带", "用近战打倒人，冲撞马上恢复，半秒之内谁也伤不到你", "mspeed", "exec2"], ["x_lava", "地板是岩浆", "冲撞留下的火会烧很久，敌人踩上去走不动", "fring", "trail"], ["x_bank", "破产保护", "花钱消灾不再限次数，每次也只要十枚", "coinbag", "interest"], ["x_hive", "蜂王", "伙伴每打倒一个人，都会给你补子弹和胶片", "pet_fast", "drone_guard"], ["x_post", "雷电快递", "扔出去的东西飞到哪儿，电就打到哪儿", "tzap", "tpow"], ["x_mirror", "镜子迷宫", "慢动作里，靠近你的子弹会自己掉头", "plate_shard", "film_end"], ["x_barrage", "弹幕", "转盘弹鼓每四枪就转一圈，交叉路口多两个方向", "crossf", "ring"], ["x_domino", "多米诺骨牌", "被你撞倒的人，会一个接一个撞倒身边的人", "mknock", "dash_shock"], ["x_last", "最后一幕", "备用脑袋派上用场的时候，看得见你的敌人全部散架", "second", "panic"], ["x_arsenal", "军火库", "开枪的时候，口袋里的那把也会一起开火", "pocket", "holster"], ["x_plague", "着火的传闻", "被电倒的人会烧起来，被烧倒的人会放电", "spread", "zmore"], ["x_volley", "三连重播", "慢动作里每次开枪都会连响两次", "film_pow", "film_rof"]]
const CURSE := [["c_fast", "催单", "敌人反应更快"], ["c_more", "爆满", "每层多三成的敌人"], ["c_dark", "停电", "整栋楼的灯都关了"], ["c_mag", "缩水弹匣", "每把枪只装一半的子弹"], ["c_bomb", "危险品", "被击倒的敌人有时会留下一颗炸弹"], ["c_elite", "金牌员工", "更多敌人要打两次才会倒"]]
const PERK := [["p_coin", "备用零钱", "每次上班自带四十枚零件币", 30], ["p_reroll", "再看一眼", "每次上班可以重新抽三次改装", 40], ["p_four", "第四格", "每次挑改装多一个选择", 90], ["p_bag", "崭新气囊", "第一层自带一个安全气囊", 40], ["p_gun", "自带工具", "上班的时候手里就有一把手枪", 25], ["p_luck", "老主顾", "金色改装更常见", 70], ["p_shop", "会员卡", "仓库里的东西便宜三成", 60], ["p_one", "入职礼包", "上班就先挑一件改装", 80], ["p_heal", "维修手册", "维修站除了补气囊，还送一件改装", 70], ["p_heads", "帽架", "夜班每五层可以换一次脑袋", 50]]
const CHAL := [["fist", "赤手空拳", "整栋楼找不到一把枪", {c_noguns=1, melee=1}], ["dark", "停电夜", "每一层都没有灯", {c_dark=1}], ["glass", "玻璃人生", "敌人反应快得多，得分翻倍", {c_fast=1, calm=-1}], ["crowd", "人山人海", "每层的敌人多出一大半", {c_more=2, mag=1}], ["mag", "一个弹匣", "子弹减半，也没有慢动作", {c_mag=1, c_film=1}], ["boom", "烟花工厂", "谁倒下都可能爆炸，包括你面前的那个", {c_bomb=2, boom_kill=2}], ["elite", "全员金牌", "大多数敌人要打两次才会倒", {c_elite=4}], ["boss", "车轮战", "七位头目，一层一位", {}]]
# ---------- 开工前先配好的三样 ----------
# 流派：id、名字、说明、开局的武器、偏向的流派、夜班到过第几层才开放
const SCHOOL := [["w_cow", "快枪手", "每层带着左轮开工。用子弹打倒一个人，枪里就补回一颗。", "revolver", "lead", 0], ["w_shot", "上门推销", "每层带着霰弹枪开工。贴近了打倒人会补回子弹，还能把后面的人震倒。", "shotgun", "lead", 0], ["w_blade", "后厨帮工", "每层带着砍刀开工。用近战打倒人以后跑得更快。", "machete", "blade", 0], ["w_throw", "投球手", "每层带着飞镖开工。扔出去的东西都能打散人，打中了还会补回一支。", "dart", "throw", 0], ["w_spray", "清仓促销员", "每层带着冲锋枪开工。扣住扳机不放，枪会越打越快。", "smg", "lead", 3], ["w_fire", "烧烤师傅", "每层带着喷火器开工。自己放的火烧不着你，敌人着了火会互相传。", "flame", "fire", 5], ["w_zap", "电工", "每层带着电击棍开工。所有放电都会多跳过两个人。", "baton", "zap", 7], ["w_bomb", "拆迁队", "每层带着榴弹枪开工。自己引起的爆炸伤不到你。", "gl", "boom", 10], ["w_bow", "夜间猎人", "每层带着弩开工。趁敌人没看见时打倒他，弩箭会回到手里。", "crossbow", "quiet", 12], ["w_none", "空手道", "什么武器也不带，拳头就能把人打散。捡起来的东西只能扔出去。", "fists", "blade", 15]]
# 身子：长处和短处各一样
const BODY := [["b_std", "原厂身子", "没有短处。开工之前可以先挑一件改装。", 0], ["b_spring", "弹簧底盘", "可以多撞一次再等冷却，走路稍慢一点。", 0], ["b_fat", "加厚泡沫", "每层自带一个气囊，走得更慢。", 0], ["b_thin", "铁丝架子", "跑得更快，也更不容易被打中，冲撞恢复得更慢。", 2], ["b_ghost", "毛绒脚垫", "敌人要过更久才注意到你，每把枪少装四分之一子弹。", 4], ["b_film", "高速快门", "慢动作的胶片长六成，连击断得更快。", 6], ["b_pocket", "满身口袋", "多带一把武器，手里的扔掉以后自动换上。每把枪打得慢一点。", 9], ["b_cell", "大号电池", "随身道具恢复得快得多，冲撞恢复得更慢。", 11]]
# 随身道具：id、名字、说明、冷却秒数、开放层数
const GADGET := [["d_decoy", "充气假人", "吹起一个和你一样的假人，敌人会先去打它。", 14, 0], ["d_mine", "地雷", "在脚边放一颗地雷，敌人靠近就炸，不会伤到你。", 9, 0], ["d_flash", "闪光灯", "把屋里看得见你的人全部晃倒。", 15, 0], ["d_turret", "折叠炮塔", "架起一座小炮塔，自己朝敌人开火。", 16, 0], ["d_hook", "钩爪", "钩住敌人就拉到跟前，钩住墙就把自己拉过去。", 6, 2], ["d_bubble", "肥皂泡", "吹一个泡泡把自己罩住，子弹碰到会弹回去。", 13, 4], ["d_disc", "金曲唱片", "甩出一张唱片，在屋里弹来弹去，碰到谁就打散谁。", 11, 6], ["d_rewind", "倒带", "回到几秒以前站的地方，附近的子弹全部消失。", 14, 8], ["d_magnet", "报废厂磁铁", "把周围敌人手里的武器全部吸过来。", 13, 10], ["d_whistle", "狗哨", "叫来三只气球狗，帮你咬上一阵。", 18, 12], ["d_air", "空投", "朝准星的方向扔下一排炸弹，不会伤到你。", 17, 14]]
# 流派标签：名字、颜色、图标、凑满三件和六件的好处
const TAG := {"lead": ["弹道", "ffcb1f", "每把枪多装两成子弹", "所有子弹都能多穿过一个人"], "boom": ["爆破", "ff7a2f", "爆炸范围更大", "爆炸范围再大一圈，而且伤不到你"], "fire": ["火", "ff4b3a", "自己放的火烧不着你", "敌人一着火就倒"], "zap": ["电", "35c8ff", "每次放电多跳过一个人", "大块头被电到会僵住"], "blade": ["近战", "ff5fa2", "挥打更快", "用近战打倒人以后，半秒之内子弹打不中你"], "dash": ["冲撞", "ff9a3a", "冲撞恢复得更快", "冲撞停下以后，有一瞬间谁也伤不到你"], "throw": ["投掷", "8fd14f", "离得更远也能捡起东西", "扔出去的东西都能打散人"], "pal": ["伙伴", "c58bff", "伙伴动作更快", "多一架小飞机"], "guard": ["防护", "5ff0c0", "多一块挡板", "每层多一个气囊"], "film": ["慢动作", "8fb7ff", "胶片更长", "慢动作更慢"], "quiet": ["潜行", "a79fc9", "敌人反应更慢", "没被发现的时候跑得更快，枪也没有声音"], "tool": ["道具", "f5e08a", "随身道具恢复得更快", "随身道具多存一次"], "coin": ["生意", "ffd76b", "仓库的东西更便宜", "每次多一个选择"]}
# 班次：上一档撑过十五层才开放下一档，条件一直累加
const ASC := ["普通夜班", "敌人多一成。", "地上的武器少一半。", "敌人反应更快。", "头目更耐打。", "从第三层起，每层都有要打两次才会倒的敌人。", "仓库涨价三成。", "每次挑改装少一个选择。", "胶片少三成。", "敌人再多两成。", "头目来得更勤，每隔四层就有一位。"]
# id 流派(可以有两个) 图标 前置(有其中一件就行)
const META := """
speed - run
mag lead machine-gun-magazine
dash_len dash bouncing-spring
dash_cd dash back-forth
dash_kill dash skull-crack
trail dash+fire fire-tail
silent quiet speaker-off
multi lead double-shot
focus lead crosshair
pierce lead arrowhead
bounce lead ricochet
rof lead oil-can
melee blade swiss-army-knife
reach blade robot-grab
throw throw baseball-glove
combo - stopwatch
film film film-spool
film_kill film film-projector
boom_kill boom unstable-orb
fire_kill fire match-tip
vamp guard recycle
ammo_kill lead pouch-with-beads
airbag guard air-balloon
second guard cyborg-face
fireproof fire lab-coat
dash_dodge dash sideswipe
dash2 dash spring
dash_shock dash boot-stomp
dash_flect dash shield-reflect
dash_load dash+lead reload-gun-barrel
homing lead convergence-target
split lead split-arrows
fastb lead supersonic-bullet
heavy lead heavy-bullets
bigb lead bullet-bill
bshot lead+boom bright-explosion
back lead return-arrow
ring lead bullet-impacts
last lead+boom rolling-bomb
first_shot lead gunshot
thrift lead piggy-bank
regen lead factory
pellets lead shotgun-rounds
auto_up lead gears
brace lead anvil
chain zap chain-lightning
fear quiet terror
wave blade sonic-boom
lunge blade fencer
deflect blade baseball-bat
arc blade saber-slash
mfire blade+fire lighter
tboom throw+boom time-bomb
tret throw boomerang
tpierce throw frisbee
tmulti throw files
reload_throw throw catch
plates guard shield-echoes
thorns guard pin
dodge guard dodge
revenge guard+boom mine-explosion
panic film awareness
film_regen film lever
drone pal delivery-drone
saw pal circular-sawblade
pet pal balloon-dog
calm film musical-notes
deaf quiet headphones
first_blood quiet calendar
boom_up boom dynamite
boom_safe boom helmet
ownfire fire boots
g_shotgun lead sawed-off-shotgun
g_tommy lead thompson-m1928
g_crossbow quiet crossbow
g_saber blade sabers-choc
g_gl boom grenade
g_boomer throw boomerang-cross
g_hammer blade flat-hammer
g_rail lead laser-gun
coin coin coins-pile
luck coin clover
overheat lead thermometer-hot
dump lead empty-hourglass
ricoshot lead pool-triangle bounce
crossf lead crossroad back
spiral lead spiral-thrust fastb
magnum lead desert-eagle heavy
shrapnel lead fragmented-meteor split
refund lead cycle thrift|regen
empty_b lead spray
holster lead cowboy-holster
mark lead highlighter
overpen lead human-target pierce|homing
steady lead sentry-gun focus|brace
dance lead ballerina-shoes speed|auto_up|rof
cluster boom cluster-bomb boom_kill|boom_up|bshot|tboom
boom_fire boom+fire inferno-bomb
boom_ring boom quake-stomp
boom_dash boom+dash rocket-thruster boom_kill|dash_shock
delay boom sticky-boot
boom_gun boom+lead powder-bag
boom_chain boom nuclear boom_kill|cluster
boom_film boom+film clapperboard
mine_walk boom land-mine boom_kill|boom_up
boom_door boom exploding-planet
dud boom defibrilate boom_safe
burnfast fire jerrycan
spread fire arson
fbullet fire+lead flaming-arrow
napalm fire fuel-tank trail|fire_kill|mfire|tfire|fbullet
fheat fire campfire ownfire|fireproof
fvamp fire+film marshmallows
fring fire+dash fire-ring trail|dash_len
ash fire smoke-bomb
pepper fire+lead chili-pepper pellets|fire_kill
zshot zap+lead bolt-spell-cast
zrange zap power-lightning chain|zshot|zpulse|zdash
zstun zap static
zdash zap+dash electric-whip
zpulse zap heart-beats chain|zshot|zdash
zammo zap+tool battery-pack chain|zpulse|zshot
zplate zap+guard electrical-socket plates|stand|leech
zfilm zap+film photo-camera film|chain|zpulse
zmore zap lightning-tree chain|zshot|zdash
mspeed blade heart-battery
spin blade spinning-blades
exec2 blade boot-kick
mknock blade push
leech blade+guard stone-crafting
riposte blade tennis-racket deflect
heavyarm blade biceps melee
mpull blade meat-hook reach|arc
crit blade+quiet backstab
mboom blade+boom celebration-fire boom_kill|melee
dash3 dash triple-needle dash2
dash_slow dash+film play-button
dash_steal dash+lead snatch
dash_long dash roller-skate dash_len|dash_cd
dash_wall dash jump-across
dash_shot dash+lead car-door dash_load|dash_dodge
dash_shadow dash+quiet two-shadows dash_dodge|dash2
dash_big dash charging-bull dash_kill
tpow throw spinning-top
thome throw paper-plane
tzap throw+zap plug
tfire throw+fire molotov
tgun throw+lead box-unpacking
tsplit throw shattered-glass
tkeep throw dart throw|tret|tmulti
tstun throw knocked-out-stars
tspeed throw running-shoe
drone_fast pal computer-fan drone
drone_fire pal+fire fire-ray drone
drone_guard pal+guard interceptor-ship drone
saw_big pal saw-claw saw
saw_def pal+guard circular-saw saw
saw_throw pal thrown-charcoal saw
pet_boom pal+boom balloons pet
pet_fetch pal+lead dog-bowl pet
pet_fast pal jumping-dog pet
echo lead+pal echo-ripples
turret_pal pal+tool factory-arm
plate_more guard checked-shield plates
plate_shard guard shatter plates|leech|stand
armor guard cardboard-box-closed
calm_hit guard+film sleepy airbag|vamp
dodge2 guard screw dodge|dash_dodge
regenbag guard air-man airbag|vamp
thorns2 guard barbed-wire thorns
coinbag guard+coin pay-money coin|interest
stand guard position-marker
film_pow film magnifying-glass
film_rof film fast-forward-button
film_free film film-strip
film_end film scissors
film_dodge film bleeding-wound
film_mark film+lead targeting
film_bank film+lead battery-100
film_ghost film ghost film|film_kill|film_regen
stopk film pause-button film_kill|film
q_first quiet surprised
q_fov quiet blindfold
q_spot quiet uncertainty
q_chain quiet next-button
q_noise quiet megaphone
q_ghost quiet target-dummy silent|deaf|q_fov
q_bag quiet+guard broom
q_wall quiet stethoscope
d_cd tool battery-plus
d_double tool stack
d_dur tool duration
d_kill tool power-generator
d_ammo tool+lead ammo-box
d_film tool+film video-camera
d_shock tool open-chest
decoy_boom tool+boom unlit-bomb d_decoy
decoy_two tool face-to-face d_decoy
turret_fast tool+pal chaingun d_turret
turret_fire tool+fire flamethrower d_turret
flash_big tool+film light-projector d_flash
flash_kill tool light-bulb d_flash
mine_zap tool+zap mine-wagon d_mine
mine_more tool+boom wooden-crate d_mine
rewind_boom tool+boom cancel d_rewind
rewind_bag tool+guard anticlockwise-rotation d_rewind
magnet_ammo tool+lead magnet-blast d_magnet
magnet_hit tool+throw magnet-man d_magnet
bubble_slam tool+guard bubbles d_bubble
bubble_gun tool+lead lips d_bubble
hook_kill tool fishing-hook d_hook
hook_cd tool pulley-hook d_hook
disc_more tool compact-disc d_disc
disc_fire tool+fire laser-burst d_disc
whistle_more tool+pal sitting-dog d_whistle
whistle_stay tool+pal dog-house d_whistle
air_more tool+boom carpet-bombing d_air
air_fire tool+fire burning-meteor d_air
greed coin+lead money-stack coin
interest coin bank coin
collector coin shopping-bag
more_re coin perspective-dice-six-faces-random
pocket coin+lead backpack
wild_glass - glass-heart
wild_big - giant
wild_rand - rolling-dices
wild_noslow - sight-disabled
wild_blood - bleeding-heart
wild_crowd - rally-the-troops
wild_blink - teleport
wild_melee - drop-weapon
wild_star - star-struck
wild_debt - credits-currency
x_gas - gas-pump
x_pinball - pinball-flipper
x_swarm - bee
x_grinder - manual-meat-grinder
x_train - subway-train
x_storm - lightning-storm
x_rain - falling-rocks
x_matrix - time-trap
x_knight - carousel
x_vamp - metal-disc
x_blade - windmill
x_pack - hound
x_quiet - silence
x_lead - gps
x_sun - sun
x_tesla - tesla-coil
x_rail - laser-precision
x_orbit - tornado-discs
x_army - tesla-turret
x_echo - mountains
x_stop - infinity
x_tools - toolbox
x_dancer - converse-shoe
x_ghost - floating-ghost
x_meteor - meteor-impact
x_spin - gyroscope
x_boxer - boxing-glove
x_lava - lava
x_bank - piggy-bank
x_hive - hive
x_post - lightning-shout
x_mirror - mirror-mirror
x_barrage - star-swirl
x_domino - falling
x_last - theater-curtains
x_arsenal - crossed-pistols
x_plague - fire-spell-cast
x_volley - triple-shells
c_fast - ringing-alarm
c_more - three-friends
c_dark - night-sky
c_mag - machine-gun-magazine
c_bomb - hazard-sign
c_elite - sport-medal
w_cow - revolver
w_shot - ringing-bell
w_blade - chef-toque
w_throw - throwing-ball
w_spray - price-tag
w_fire - barbecue
w_zap - spanner
w_bomb - wrecking-ball
w_bow - pocket-bow
w_none - punch
b_std - box-unpacking
b_spring - spring
b_fat - fat
b_thin - stick-frame
b_ghost - bunny-slippers
b_film - shuriken-aperture
b_pocket - knapsack
b_cell - batteries
d_decoy - pinata
d_mine - land-mine
d_flash - flash-grenade
d_turret - sentry-gun
d_hook - grapple
d_bubble - bubbling-beam
d_disc - compact-disc
d_rewind - fast-backward-button
d_magnet - magnet
d_whistle - whistle
d_air - parachute
t_lead - bullets
t_boom - explosion-rays
t_fire - flame
t_zap - electric
t_blade - machete
t_dash - sprint
t_throw - baseball-glove
t_pal - robot-golem
t_guard - shield
t_film - film-spool
t_quiet - hidden
t_tool - toolbox
t_coin - two-coins
"""
static var _m := {}
static func meta(id: String) -> Array:      # [流派数组, 图标, 前置数组]
	if _m.is_empty():
		for l in META.split("\n", false): var q := l.split(" ", false); if q.size() >= 3: _m[q[0]] = [Array(q[1].split("+", false)) if q[1] != "-" else [], q[2], Array(q[3].split("|", false)) if q.size() > 3 else []]
	return _m.get(id, [[], "cog", []])
static func find(id: String) -> Array:      # [id, 名字, 说明, 上限, 类别]  类别 0 普通 1 稀有 2 成套 3 条款 4 赌一把 5 开工配置
	for q in P: if q[0] == id: return [q[0], q[1], q[2], q[3], 1 if q.size() > 4 else 0]
	for q in SETS: if q[0] == id: return [q[0], q[1], q[2], 1, 2]
	for q in CURSE: if q[0] == id: return [q[0], q[1], q[2], 9, 3]
	for q in WILD: if q[0] == id: return [q[0], q[1], q[2], 1, 4]
	for t in [SCHOOL, BODY, GADGET]: for q in t: if q[0] == id: return [q[0], q[1], q[2], 1, 5]
	return []
static func tags(m: Dictionary) -> Dictionary:
	var o := {}
	for k in m:
		if not (m[k] is int or m[k] is float) or String(k).begins_with("_"): continue
		for g in meta(k)[0]: o[g] = int(o.get(g, 0)) + int(m[k])
	return o
static func tier(m: Dictionary, g: String) -> int: var n := int(tags(m).get(g, 0)); return 2 if n >= 6 else (1 if n >= 3 else 0)
static func ready(m: Dictionary, q: Array) -> bool:      # 成套的条件齐了没有
	for i in range(3, q.size()): if int(m.get(q[i], 0)) <= 0: return false
	return true
static func open(m: Dictionary, id: String) -> bool:      # 前置有没有
	var r: Array = meta(id)[2]; if r.is_empty(): return true
	for k in r: if int(m.get(k, 0)) > 0: return true
	return false
static func leads(id: String) -> Array:      # 装上它以后会多出哪些选择
	var o := []; for q in P: if id in meta(q[0])[2] and not q[0] in o: o.append(q[0])
	return o
static func partner(m: Dictionary, id: String) -> Array:      # 再装上它就能凑齐的成套
	var o := []
	for q in SETS:
		if m.has(q[0]) or not id in q.slice(3): continue
		var ok := true; for i in range(3, q.size()): if q[i] != id and int(m.get(q[i], 0)) <= 0: ok = false
		if ok: o.append(q[0])
	return o
static func roll(night: Dictionary, n: int, rg: RandomNumberGenerator, rare := false) -> Array:
	var m: Dictionary = night.mods; var out := []; var luck := int(m.get("luck", 0)) + int(Store.d.perks.has("p_luck")); var tg := tags(m); var sch := ""
	for q in SCHOOL: if m.has(q[0]): sch = q[4]
	var st := SETS.filter(func(q): return not m.has(q[0]) and ready(m, q)); if not st.is_empty(): out.append(st[rg.randi() % st.size()][0])
	var pool := []; var ws := []; var sum := 0.
	for q in P:
		if int(m.get(q[0], 0)) >= q[3] or (String(q[0]).begins_with("g_") and night.get("gun", "") == q[0]) or not open(m, q[0]) or (q[0] == "pocket" and m.has("b_pocket")) or (q[0] in ["airbag", "vamp", "regenbag", "q_bag", "calm_hit", "revenge"] and m.has("wild_glass")): continue
		var w := 1.; var k := 0
		for g in meta(q[0])[0]: k = maxi(k, int(tg.get(g, 0))); if g == sch: w *= 1.5
		w *= 1. + .3 * mini(k, 6); if q.size() > 4: w *= (2.6 if rare else .34 + .14 * luck)
		elif rare: w *= .3
		if String(q[0]).begins_with("g_"): w *= .35
		if not meta(q[0])[2].is_empty(): w *= 1.5
		if not partner(m, q[0]).is_empty(): w *= 1.8
		pool.append(q[0]); ws.append(w); sum += w
	if rg.randf() < .16 and out.size() < n - 1:
		var wl := WILD.filter(func(q): return not m.has(q[0])); var have := WILD.size() - wl.size(); if have < 3 and not wl.is_empty(): out.append(wl[rg.randi() % wl.size()][0])
	while out.size() < n and not pool.is_empty():
		var r := rg.randf() * sum; var i := 0
		while i < pool.size() - 1 and r > ws[i]: r -= ws[i]; i += 1
		out.append(pool[i]); sum -= ws[i]; pool.remove_at(i); ws.remove_at(i)
	return out
static func names(m: Dictionary) -> String:
	var a := []
	for k in m: var q := find(k); if not q.is_empty() and (m[k] is int or m[k] is float) and int(m[k]) > 0: a.append(q[1] + (" ×%d" % m[k] if int(m[k]) > 1 else ""))
	return "、".join(a) if not a.is_empty() else "还没有"
