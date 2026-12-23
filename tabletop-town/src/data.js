export const DAY=75;
// t: n 自然 / r 物资 / b 建筑
export const CARDS={
 tree:{t:'n',n:'树林',job:'chop',time:6,uses:4,out:['wood'],d:'可采集木头，共 4 次'},
 bush:{t:'n',n:'番茄丛',job:'farm',time:5,uses:4,out:['tomato'],d:'可采集番茄，共 4 次'},
 rock:{t:'n',n:'石堆',job:'mine',time:7,uses:4,out:['stone'],d:'可开采石头，共 4 次'},
 vein:{t:'n',n:'铁矿脉',job:'mine',time:9,uses:4,out:['ore'],d:'可开采铁矿石，共 4 次'},
 wild:{t:'n',n:'野生麦田',job:'farm',time:7,uses:4,out:['wheat'],d:'可收割麦子，共 4 次'},
 wood:{t:'r',n:'木头',v:1},stone:{t:'r',n:'石头',v:1},ore:{t:'r',n:'铁矿石',v:2},iron:{t:'r',n:'铁锭',v:5},
 wheat:{t:'r',n:'麦子',v:2},flour:{t:'r',n:'面粉',v:3},
 tomato:{t:'r',n:'番茄',v:1,f:1},carrot:{t:'r',n:'胡萝卜',v:1,f:1},bread:{t:'r',n:'面包',v:3,f:2},stew:{t:'r',n:'炖菜',v:6,f:4},ham:{t:'r',n:'火腿',v:3,f:3},beer:{t:'r',n:'麦酒',v:6},
 sword:{t:'r',n:'铁剑',v:10,arm:'sword'},bow:{t:'r',n:'弩',v:6,arm:'bow'},axe:{t:'r',n:'战斧',v:15,arm:'axe'},
 home:{t:'b',n:'房子',need:{wood:3,stone:2},d:'人口上限 +3。安排两名居民入住，一段时间后会增加一名新居民',cap:2},
 field:{t:'b',n:'麦田',need:{wood:2},job:'farm',rc:[{in:{},out:['wheat'],time:9}],d:'持续产出麦子'},
 garden:{t:'b',n:'菜园',need:{wood:1,stone:1},job:'farm',rc:[{in:{},out:['carrot'],time:8}],d:'持续产出胡萝卜'},
 lumber:{t:'b',n:'伐木场',need:{wood:4,stone:3},job:'chop',rc:[{in:{},out:['wood'],time:6}],d:'持续产出木头'},
 quarry:{t:'b',n:'采石场',need:{wood:4,stone:3},job:'mine',rc:[{in:{},out:['stone'],time:7}],d:'持续产出石头'},
 mine:{t:'b',n:'铁矿',need:{wood:5,stone:5},job:'mine',rc:[{in:{},out:['ore'],time:9}],d:'持续产出铁矿石'},
 mill:{t:'b',n:'风车',need:{wood:4,stone:3},job:'cook',rc:[{in:{wheat:1},out:['flour'],time:5}],d:'将麦子磨成面粉'},
 bakery:{t:'b',n:'面包房',need:{wood:2,stone:5},job:'cook',rc:[{in:{flour:1},out:['bread','bread'],time:7}],d:'每份面粉可制作 2 个面包'},
 tavern:{t:'b',n:'酒馆',need:{wood:5,stone:3},job:'cook',rc:[{in:{carrot:1,tomato:1},out:['stew'],time:7},{in:{wheat:2},out:['beer'],time:8}],d:'用胡萝卜和番茄制作炖菜，用麦子酿造麦酒'},
 smith:{t:'b',n:'铁匠铺',need:{stone:5,ore:2},job:'craft',rc:[{in:{ore:1,wood:1},out:['iron'],time:8},{in:{iron:1,wood:1},out:['sword'],time:10},{in:{wood:3},out:['bow'],time:9},{in:{iron:2,wood:1},out:['axe'],time:13}],d:'冶炼铁锭，打造武器'},
 market:{t:'b',n:'集市',need:{wood:5,stone:2},job:'craft',sell:1,time:2.5,d:'有居民经营时，自动出售相邻格子的物资，售价提高 50%'},
 well:{t:'b',n:'水井',need:{stone:4},cap:0,d:'相邻的麦田和菜园，生产速度提高 50%'},
 depot:{t:'b',n:'仓库',need:{wood:5,stone:1},cap:0,d:'相邻格子的物资，堆叠上限提高到 30'},
 barracks:{t:'b',n:'训练场',need:{wood:5,stone:3,ore:1},cap:2,train:1,time:18,d:'训练居民，每升一级，生命和攻击都会提高'},
 tower:{t:'b',n:'箭塔',need:{wood:3,stone:6},cap:0,hp:60,atk:5,d:'骷髅来袭时自动射击'},
 church:{t:'b',n:'教堂',need:{stone:8,iron:1},cap:0,d:'战斗时，附近的居民持续恢复生命'},
 castle:{t:'b',n:'城堡',need:{wood:15,stone:24,iron:8},cap:0,hp:260,atk:12,d:'全体居民的生命和攻击提高 25%，并会自动射击'},
};
export const IDEAS0=['home','field','garden','lumber','quarry'];
export const JOBS={chop:'伐木',farm:'耕种',mine:'采矿',cook:'烹饪',craft:'工艺',build:'建造'};
export const LV=[0,5,14,32],SPD=[1,1.25,1.55,2];
export const PACKS={
 wildp:{n:'荒野',c:3,k:3,d:'树林、番茄丛、石堆等基础资源',w:{tree:5,bush:5,rock:4,wild:2,wood:3,stone:3,ham:1},idea:.12},
 farmp:{n:'田园',c:7,k:4,d:'食物和农作物，可能获得风车、酒馆等蓝图',w:{wild:4,bush:3,wheat:3,carrot:3,ham:3,tomato:2},idea:.55,ids:['mill','bakery','tavern','well','market']},
 craftp:{n:'工匠',c:10,k:4,d:'矿石和建材，可能获得铁匠铺、箭塔等蓝图',w:{vein:4,rock:3,ore:4,stone:3,wood:3},idea:.65,ids:['mine','smith','depot','tower','barracks','church','castle']},
 armsp:{n:'军械',c:22,k:2,d:'两件武器',w:{sword:4,bow:4,axe:2},idea:0,day:4},
 manp:{n:'旅人',c:14,k:1,d:'一名新居民，并携带少量食物',w:{ham:1},man:1,idea:0},
};
export const ROLES={none:{n:'居民',hp:16,atk:2,as:1,rng:.8},sword:{n:'剑士',hp:34,atk:5.5,as:1,rng:.8},axe:{n:'斧兵',hp:30,atk:10,as:.75,rng:.85},bow:{n:'弩手',hp:20,atk:6,as:.9,rng:4}};
export const FOES={minion:{n:'骷髅兵',hp:12,atk:2.4,as:.9,rng:.8,spd:1.5},archer:{n:'骷髅弩手',hp:12,atk:3.2,as:.7,rng:3,spd:1.3},warrior:{n:'骷髅战士',hp:38,atk:5.5,as:.75,rng:.85,spd:1.2},fmage:{n:'骷髅法师',hp:24,atk:6,as:.5,rng:3.4,spd:1.1,aoe:1},king:{n:'骷髅王',hp:360,atk:11,as:.65,rng:1.3,spd:1.1,boss:1}};
export const RAIDS={3:{minion:2},6:{minion:5,archer:2},9:{minion:6,archer:3,warrior:4,fmage:1},12:{minion:6,archer:4,warrior:4,fmage:2,king:1}};
export const LAWS={
 axes:{n:'精制斧镐',d:'伐木和采矿速度 +35%'},seeds:{n:'优良种子',d:'耕种速度 +35%'},salt:{n:'烹饪心得',d:'烹饪速度 +35%'},tools:{n:'精良工具',d:'工艺速度 +35%'},crew:{n:'协力建造',d:'建造速度翻倍，每种材料的需求减少 1 个'},
 thrift:{n:'节约粮食',d:'每名居民每天少消耗 1 份食物'},trade:{n:'贸易协定',d:'物资售价 +40%'},packs:{n:'商会优惠',d:'卡包价格降低 2 金币，每包多一张卡'},teach:{n:'学徒制度',d:'居民的熟练度提升速度翻倍'},
 cradle:{n:'鼓励生育',d:'新居民的诞生时间减半，人口上限 +2'},drill:{n:'全民训练',d:'所有居民的生命和攻击 +30%'},forge:{n:'武器精炼',d:'持有武器的居民攻击 +35%'},wall:{n:'加固工事',d:'建筑生命翻倍，箭塔攻击 +50%'},dawn:{n:'开拓荒野',d:'每天早晨额外获得两张荒野卡'},lucky:{n:'丰收',d:'每次产出时，有 20% 概率额外获得一份'}};
export const TASKS=[
 {k:'job',n:'将一名居民拖到树林，开始伐木',c:2},{k:'pack',n:'购买一个荒野包',c:2},{k:'sell',n:'将多余的物资拖到「出售」',c:2},{k:'home',n:'打开「蓝图」，建造一座房子',c:4},{k:'baby',n:'安排两名居民入住房子，迎来一名新居民',c:4},{k:'garden',n:'建造一座菜园或麦田',c:4},
 {k:'idea',n:'获得一张新蓝图',c:4},{k:'chain',n:'将风车建在麦田旁边，并产出面粉',c:6},{k:'arm',n:'为一名居民装备武器',c:6},{k:'tower',n:'建造一座箭塔',c:8},{k:'pop8',n:'人口达到 8 人',c:10},{k:'castle',n:'建造城堡',c:20}];
export const DIFFS=[{n:'普通',d:'坚守十二天，期间骷髅来袭四次'},{n:'困难',d:'骷髅更强，每名居民每天多消耗 1 份食物'},{n:'严酷',d:'在困难的基础上，所有卡包价格提高 2 金币'}];
export const NAMES='阿福 小满 大山 秋娘 石头 阿梅 老周 小禾 铁柱 阿桃 春生 巧云 大牛 阿青 水生 小燕 根生 阿兰 长顺 小葵 阿木 玉米 二虎 阿枝'.split(' ');
