// 数值与物品表。季节：0春 1夏 2秋 3冬，每季14天
export const SEASON = ['春', '夏', '秋', '冬'], DAYS = 14, WEEK = ['一', '二', '三', '四', '五', '六', '日'];
export const Q_NAME = ['', '银', '金'], Q_MUL = [1, 1.25, 1.5];
// id: [名称, 售价, 类别, 说明, {附加}]
const I = {};
const add = (cat, o) => { for (const k in o) { const [name, price, desc, x] = o[k]; I[k] = { id: k, name, price, cat, desc, ...x }; } };
export const CROPS = {
  potato:   { s: [0], d: 4, seed: 30, extra: .25 }, pea: { s: [0], d: 5, re: 2, seed: 40 }, strawberry: { s: [0], d: 5, re: 2, seed: 90 }, bokchoy: { s: [0], d: 3, seed: 20 },
  carrot:   { s: [0, 2], d: 2, seed: 14 }, tulip: { s: [0], d: 4, seed: 25 },
  tomato:   { s: [1], d: 5, re: 2, seed: 40 }, corn: { s: [1, 2], d: 6, re: 2, seed: 60 }, melon: { s: [1], d: 7, seed: 90, giant: 'c_giant_melon' }, pepper: { s: [1], d: 3, re: 2, seed: 35 },
  blueberry:{ s: [1], d: 6, re: 2, seed: 80, n: 3 }, sunflower: { s: [1], d: 5, seed: 40 }, rice: { s: [1], d: 5, seed: 25 },
  pumpkin:  { s: [2], d: 7, seed: 100, giant: 'c_giant_pumpkin' }, eggplant: { s: [2], d: 3, re: 2, seed: 25 }, sweetp: { s: [2], d: 4, seed: 50 }, wheat: { s: [2], d: 3, seed: 10 },
  grape:    { s: [2], d: 6, re: 2, seed: 75 }, chrys: { s: [2], d: 5, seed: 45 },
  cabbage:  { s: [3], d: 6, seed: 45, giant: 'c_giant_cabbage' }, radish: { s: [3], d: 4, seed: 25 }, spinach: { s: [3], d: 3, seed: 18 }, onion: { s: [3], d: 3, seed: 15 }, snowlotus: { s: [3], d: 7, seed: 110 }
};
add('crop', {
  potato: ['土豆', 55, '沾着泥的土豆，切丝、炖肉、烤着吃都行。', { e: 10 }], pea: ['豌豆', 28, '趁嫩摘下来，剥一颗尝尝是甜的。', { e: 10 }], strawberry: ['草莓', 70, '个头不大，香味倒是隔着篮子都闻得到。', { e: 20 }], bokchoy: ['青菜', 36, '霜打过的更甜，不过春天的也水灵。', { e: 10 }],
  carrot: ['胡萝卜', 24, '拔出来在裤腿上蹭两下就能啃。', { e: 14 }], tulip: ['郁金香', 46, '白露说，送花别挑开得最盛的，要挑明天才开的。', { flower: 1 }], tomato: ['番茄', 38, '晒足了太阳，里头的沙瓤才起得来。', { e: 14 }], corn: ['玉米', 42, '须子变成深褐色，就是熟了。', { e: 14 }],
  melon: ['西瓜', 210, '拍一拍，声音发闷的那个最好吃。', { e: 40 }], pepper: ['辣椒', 30, '看着喜庆，下嘴之前先想清楚。', { e: 6 }], blueberry: ['蓝莓', 30, '手指头会被染成紫色，藏不住偷吃。', { e: 10 }], sunflower: ['向日葵', 88, '整片花田一起转头的样子，看多少回都有意思。', { flower: 1 }], rice: ['稻穗', 50, '弯得越低，粒儿越满。可以磨成米。'],
  pumpkin: ['南瓜', 270, '一个人抱着有点吃力，正好找人搭把手。'], eggplant: ['茄子', 32, '紫得发亮，油多才好吃。', { e: 8 }], sweetp: ['红薯', 95, '埋进灶灰里，半个钟头以后满屋子都香。', { e: 14 }], wheat: ['小麦', 24, '风一过，整块地像在喘气。可以磨成面粉。'], grape: ['葡萄', 62, '架子底下最凉快。', { e: 14 }], chrys: ['菊花', 92, '晒干了泡茶，对眼睛好。', { flower: 1 }],
  cabbage: ['大白菜', 120, '一棵能吃好几天，过冬全靠它。', { e: 14 }], radish: ['白萝卜', 58, '冬吃萝卜，大夫没活儿干。温大夫不同意这句。', { e: 14 }], spinach: ['菠菜', 36, '红根的那种最甜。', { e: 12 }], onion: ['大葱', 32, '烙饼少不了它。', { e: 6 }], snowlotus: ['雪莲', 260, '开在雪地里，好像不知道冷。', { flower: 1 }],
  apple: ['苹果', 60, '自家树上结的，丑一点也甜。', { e: 16, fruit: 1 }], orange: ['橘子', 60, '剥开以后，手上能香一下午。', { e: 16, fruit: 1 }], cherry: ['樱桃', 50, '一把一把地吃才过瘾。', { e: 16, fruit: 1 }], peach: ['桃子', 80, '外婆最爱吃软的。', { e: 20, fruit: 1 }]
});
for (const k in CROPS) I['seed_' + k] = { id: 'seed_' + k, name: I[k].name + '种子', price: CROPS[k].seed >> 1, cat: 'seed', crop: k, icon: 'seed', over: k, desc: `适合${CROPS[k].s.map(x => SEASON[x] + '季').join('、')}播种，${CROPS[k].d}天成熟${CROPS[k].re ? '，之后每隔' + CROPS[k].re + '天还能再收' : ''}。` };
for (const [k, n, p] of [['cherry', '樱桃', 500], ['orange', '橘子', 650], ['peach', '桃', 650], ['apple', '苹果', 600]]) I['sap_' + k] = { id: 'sap_' + k, name: n + '树苗', price: p / 2, buy: p, cat: 'sapling', fruit: k, icon: 'seed', over: k, desc: '种在农场里，七天长成，到了季节每天都会结果。' };
add('forage', {
  herb: ['荠菜', 24, '田埂边上就有，包饺子最香。', { e: 10 }], bamboo: ['春笋', 40, '一场雨过后，竹林里到处冒头。', { e: 10 }], dand: ['蒲公英', 18, '不许愿也可以吹着玩。', { e: 8, flower: 1 }], mush: ['香菇', 38, '长在倒木背阴的那一面。', { e: 12 }], matsu: ['松茸', 120, '找到一朵，周围多半还有一朵。', { e: 20 }], berry: ['树莓', 26, '刺扎手，可是忍不住。', { e: 14 }], chest: ['板栗', 45, '踩开刺壳，里头挤着两三颗。', { e: 10 }], cone: ['松果', 15, '壁炉边放几颗，屋里有松香味。'], plum: ['梅枝', 70, '雪天折一枝插瓶，屋子里就有了精神。', { flower: 1 }],
  shell: ['扇贝壳', 28, '海水把边缘磨得很圆。'], conch: ['海螺', 55, '放到耳边，听见的其实是你自己。'], coral: ['珊瑚', 85, '潮水送上来的一小截红。'], clay: ['黏土', 10, '河边挖的，捏什么像什么。']
});
add('mat', {
  wood: ['木头', 3, '盖房子、做家什，样样离不开。'], stone: ['石头', 2, '垒墙铺路的基本材料。'], fiber: ['草绳', 2, '割下的野草搓成的，结实得很。'], hardwood: ['硬木', 18, '老树桩里才有，纹理又密又沉。'], coal: ['煤', 14, '炉子的口粮。'],
  ore_cu: ['铜矿石', 6, '泛着一点红。'], ore_fe: ['铁矿石', 12, '沉甸甸的，往深处才多。'], ore_au: ['金矿石', 28, '在灯下一晃，祁山能认出来。'], cu: ['铜锭', 60, '熔炉里炼出来的铜。'], fe: ['铁锭', 120, '打农具的好料子。'], au: ['金锭', 250, '老秦说，好农具值得用它。'],
  hay: ['干草', 4, '牲口过冬的口粮。', { model: 'haypack' }], fert: ['肥料', 12, '翻地后撒上，收成的品质会更好。'], fert2: ['上等肥料', 34, '撒下去，土都是黑亮的。'], bait: ['鱼饵', 4, '带在身上钓鱼，鱼上钩更快。']
});
add('gem', { quartz: ['石英', 35, '洞里最常见的亮晶晶。'], am: ['紫水晶', 120, '颜色像傍晚的最后一刻。'], ja: ['翡翠', 220, '凉凉的，握久了会变暖。'], ru: ['红宝石', 300, '矿底才有，像一小块炭火。'] });
add('animal', { egg: ['鸡蛋', 50, '还是温的。', { e: 10 }], milk: ['牛奶', 120, '早上刚挤的，上头浮着一层奶皮。', { e: 24 }], wool: ['羊毛', 170, '软得像抱着一团云。'], honey: ['蜂蜜', 110, '花多的地方，蜜也更香。', { e: 24 }] });
export const FISH = {  // 地点 r河 s海 p塘 m矿; 季节; 时段; 难度; 权重
  crucian: { at: 'rp', s: [0, 1, 2, 3], h: [6, 26], k: .18, w: 10 }, carp: { at: 'rp', s: [0, 1, 2], h: [6, 26], k: .26, w: 8 }, loach: { at: 'rp', s: [0, 1, 2], h: [6, 26], k: .3, w: 6, rain: 1 }, grasscarp: { at: 'r', s: [0, 1], h: [6, 19], k: .4, w: 5 }, trout: { at: 'r', s: [0, 2, 3], h: [6, 19], k: .5, w: 4 }, catfish: { at: 'r', s: [0, 1, 2], h: [6, 26], k: .62, w: 4, rain: 2 }, mandarin: { at: 'r', s: [0, 2], h: [16, 26], k: .7, w: 2 }, koi: { at: 'p', s: [0, 1, 2, 3], h: [6, 26], k: .85, w: 1 },
  shrimp: { at: 's', s: [0, 1, 2, 3], h: [6, 26], k: .2, w: 8 }, croaker: { at: 's', s: [0, 1, 2], h: [6, 19], k: .35, w: 7 }, ribbon: { at: 's', s: [2, 3], h: [6, 26], k: .45, w: 6 }, bream: { at: 's', s: [0, 1], h: [6, 19], k: .5, w: 4 }, squid: { at: 's', s: [1, 3], h: [18, 26], k: .5, w: 5 }, crab: { at: 's', s: [1, 2], h: [6, 26], k: .3, w: 4 }, puffer: { at: 's', s: [1], h: [12, 18], k: .72, w: 2 }, grouper: { at: 's', s: [2, 3], h: [6, 26], k: .8, w: 1.5 }
};
add('fish', { crucian: ['鲫鱼', 30, '小归小，熬汤最白。'], carp: ['鲤鱼', 45, '力气大，会拽着你走两步。'], loach: ['泥鳅', 42, '下雨前最活跃，滑得抓不住。'], grasscarp: ['草鱼', 70, '河里的老实鱼。'], trout: ['虹鳟', 95, '水越凉它越精神。'], catfish: ['鲶鱼', 130, '雨天趴在河底，江叔说它比人还懒。'], mandarin: ['鳜鱼', 170, '桃花流水的时候最肥。'], koi: ['锦鲤', 320, '舍不得吃，也舍不得卖。'], shrimp: ['河虾', 26, '一网能上来不少。'], croaker: ['黄鱼', 60, '会咕咕地叫，凑近了能听见。'], ribbon: ['带鱼', 80, '银亮的一长条，像把软刀。'], bream: ['鲷鱼', 110, '办喜事的桌上少不了它。'], squid: ['鱿鱼', 90, '夜里追着灯光来。'], crab: ['螃蟹', 105, '小心手。'], puffer: ['河豚', 190, '生气的样子很好笑，不过千万别自己做来吃。'], grouper: ['石斑鱼', 260, '藏在礁石缝里的大家伙。'] });
add('good', { jam: ['果酱', 0, '一罐夏天。', { e: 30 }], pickle: ['腌菜', 0, '下粥的好东西。', { e: 24 }], wine: ['果酒', 0, '闷了好些天，开盖的时候要先闻一闻。', { e: 30 }], cheese: ['奶酪', 230, '切开的时候，整间屋子都是奶香。', { e: 50 }], cloth: ['羊毛布', 400, '织布机响了一夜才得这么一匹。'], flour: ['面粉', 45, '新磨的面，带着麦子味。'], ricebowl: ['白米饭', 90, '新米焖的，不就菜也能吃两碗。', { e: 40 }], tea: ['清茶', 40, '采几片，晒一晒，够喝很久。', { e: 20 }], letter: ['旧信', 0, '外婆写好却没有寄出的信。'] });
// 菜：{材料} 精力 售价
export const DISH = {
  d_potato: [{ potato: 1, onion: 0, egg: 0 }, 50, 120, '土豆饼'], d_tomato: [{ tomato: 1, egg: 1 }, 75, 170, '番茄炒蛋'], d_corn: [{ corn: 1, milk: 1 }, 90, 240, '玉米羹'], d_cake: [{ strawberry: 1, flour: 1, egg: 1 }, 110, 300, '草莓蛋糕'], d_veg: [{ '@veg': 2 }, 55, 110, '清炒时蔬'], d_fish: [{ '@fish': 1, pepper: 1 }, 85, 200, '烤鱼'], d_fsoup: [{ '@fish': 1, radish: 1 }, 95, 230, '鱼汤'], d_pumpkin: [{ pumpkin: 1, rice: 1 }, 130, 440, '南瓜粥'],
  d_onion: [{ flour: 1, onion: 1 }, 65, 140, '葱油饼'], d_mush: [{ mush: 2 }, 60, 130, '蘑菇汤'], d_dump: [{ flour: 1, herb: 1, cabbage: 1 }, 120, 280, '饺子'], d_melon: [{ melon: 1 }, 70, 260, '西瓜汁'], d_sweetp: [{ sweetp: 1 }, 55, 130, '烤红薯'], d_pie: [{ blueberry: 3, flour: 1 }, 100, 250, '蓝莓派'], d_laba: [{ rice: 1, chest: 1, pea: 1 }, 115, 240, '腊八粥'], d_chest: [{ chest: 3 }, 60, 180, '糖炒栗子']
};
DISH.d_potato[0] = { potato: 1 };
const DD = { d_potato: '外婆灶台上的头一道菜，煎到两面焦黄。', d_tomato: '每家做的都不一样，每家都说自家的最正宗。', d_corn: '甜丝丝的，老人小孩都爱喝。', d_cake: '过生日的人最大，草莓归他。', d_veg: '火要大，手要快。', d_fish: '外头焦脆，里头还冒汽。', d_fsoup: '熬到汤色发白才算数。', d_pumpkin: '金黄黏稠的一大碗，喝完额头冒汗。', d_onion: '层层都有葱花，凉了就不脆了。', d_mush: '鲜味全在汤里。', d_dump: '几个人围着包，比一个人吃有意思。', d_melon: '暑天里救命的一杯。', d_sweetp: '两手倒来倒去，烫也舍不得放下。', d_pie: '格子编得歪，是手工的证据。', d_laba: '抓一把这个，抓一把那个，就熬成了。', d_chest: '纸袋捂在怀里，走一路香一路。' };
for (const k in DISH) I[k] = { id: k, name: DISH[k][3], price: DISH[k][2], cat: 'dish', e: DISH[k][1], desc: DD[k] };
add('tool', { hoe: ['锄头', 0, '翻地用。'], can: ['水壶', 0, '给作物浇水，到水边或井边装水。'], axe: ['斧头', 0, '砍树、劈树桩。'], pick: ['镐', 0, '敲石头，也能把翻过的地恢复原样。'], rod: ['鱼竿', 0, '江叔送的，对着水面甩出去。'], sickle: ['镰刀', 0, '割野草，割下的能当饲料。'], sword: ['桃木剑', 0, '洞里的小家伙会缠人，用它拍一拍就散了。'] });
export const TOOL_LV = ['旧', '铜', '铁', '金'];
export const UPG = [null, { cu: 5, coin: 800 }, { fe: 5, coin: 2000 }, { au: 5, coin: 5000 }];
// 可放置：model, 材料, 解锁
export const PLACE = {
  chest: ['木箱', { wood: 30 }, 'chest', '再多放三只也不嫌多。做东西时会自动用箱子里的材料。', 0], scare: ['稻草人', { wood: 20, fiber: 10, coal: 0 }, 'scarecrow2', '附近八步之内，乌鸦不敢来。', 0], fur: ['熔炉', { stone: 25, ore_cu: 10 }, 'furnace', '五块矿石加一块煤，炼成一块锭。', 0], campfire: ['篝火', { wood: 10, stone: 10 }, 'campfire', '天黑以后坐在旁边，什么都不做。', 0],
  jar: ['腌菜坛', { wood: 30, stone: 20, coal: 4 }, 'jar', '菜放进去是腌菜，果子放进去是果酱。', 3], sprink1: ['铜喷头', { cu: 1, fe: 0, stone: 10 }, 'sprink1', '每天早上给上下左右四格浇水。', 3], hive: ['蜂箱', { wood: 35, coal: 6, fe: 1 }, 'hive2', '三天一罐蜜，冬天蜜蜂不出门。', 4], keg: ['酒桶', { wood: 30, cu: 1, fe: 1, hardwood: 4 }, 'keg', '果子酿酒，稻麦也能酿。得等上几天。', 5], press: ['奶酪机', { wood: 40, stone: 30, cu: 1 }, 'press', '牛奶进去，奶酪出来。', 4], loom: ['织布机', { wood: 50, fiber: 30, fe: 1 }, 'loom', '把羊毛织成布。', 5], sprink2: ['铁喷头', { fe: 1, au: 0, quartz: 1 }, 'sprink2', '每天早上给周围八格浇水。', 6], sprink3: ['金喷头', { au: 1, am: 1, fe: 1 }, 'sprink3', '每天早上给周围二十四格浇水。', 8],
  fence: ['木栅栏', { wood: 1 }, 'fence', '围不围得住另说，看着像个家。', 0], fence_w: ['白栅栏', { wood: 2 }, 'fence_w', '刷了白漆，讲究。', 2], fence_s: ['石墙', { stone: 2 }, 'fence_s', '老式垒法，不用灰浆。', 2], lamp: ['灯笼杆', { wood: 8, coal: 1, fiber: 2 }, 'lamp', '天一黑自己就亮。', 2], hayb: ['草垛', { fiber: 20 }, 'hay', '放在院子里，好看，还能靠。', 1], bench: ['长凳', { wood: 15 }, 'bench', '可以坐下来看一会儿天。', 1], redlantern: ['红灯笼', { wood: 4, fiber: 4, coal: 1 }, 'redlantern', '过节的颜色。', 3], snowman: ['雪人', { stone: 1, wood: 2 }, 'snowman', '到了春天也不会化，别问为什么。', 1]
};
for (const k in PLACE) { const [n, c, m, d, lv] = PLACE[k]; for (const q in c) if (!c[q]) delete c[q]; I['p_' + k] = { id: 'p_' + k, name: n, price: 10, cat: 'place', place: k, model: m, desc: d, lv }; }
// 家具：买来摆屋里（也能摆院子）
export const FURN = { kf_rug_rectangle_stripes_A: ['格纹地毯', 180, 1], kf_rug_oval_A: ['圆地毯', 180, 1], kf_armchair_pillows: ['单人沙发', 420], kf_couch_pillows: ['长沙发', 680], kf_cactus_medium_A: ['仙人掌', 120], kf_lamp_standing: ['落地灯', 260], kf_table_low: ['矮桌', 240], kf_table_small: ['小圆桌', 200], kf_bed_double_A: ['双人床', 900], kf_shelf_B_large_decorated: ['摆件架', 460], kf_pictureframe_medium: ['画框', 160], kf_chair_A_wood: ['木椅', 140], bookcase: ['书柜', 520], cabinet: ['衣柜', 480], nightstand: ['床头柜', 220], table: ['长桌', 380], stool: ['圆凳', 90], pot: ['陶罐', 80], vase2: ['花瓶', 150], shelf_b: ['置物架', 260], workbench: ['工作台', 420], barrel: ['木桶', 110], crate_a: ['苹果筐', 130], bookstack: ['一摞书', 90], banner: ['挂旗', 160], scroll: ['旧卷轴', 90], cauldron: ['大铁锅', 360], chandelier: ['吊灯', 600] };
for (const k in FURN) I['f_' + k] = { id: 'f_' + k, name: FURN[k][0], price: FURN[k][1] / 2 | 0, buy: FURN[k][1], cat: 'furn', model: k, flat: !!FURN[k][2], desc: '摆在屋里，或者院子里。拿在手上按动作键放下，对着它再按一次可以收起来。' };
export const ITEM = I;
// 修缮
export const PROJ = [
  { id: 'luo', npc: 'luo', name: '木匠铺', need: { wood: 40, stone: 15 }, coin: 100, gives: '可以请罗大川盖鸡舍、谷仓，扩建屋子，还能向他买牲口。' },
  { id: 'smith', npc: 'qin', name: '铁匠铺', need: { wood: 40, stone: 50, coal: 5 }, coin: 400, gives: '可以请秦守业升级农具，也能买到矿石和煤。' },
  { id: 'post', npc: 'ji', name: '邮局', need: { wood: 60, stone: 30, fiber: 20 }, coin: 600, gives: '订货第二天送到，公告板上的委托也会多起来。' },
  { id: 'inn', npc: 'tang', name: '客栈', need: { wood: 90, stone: 60, cu: 3 }, coin: 1200, gives: '每晚都有热菜卖，大家收工以后会聚到这里。' },
  { id: 'clinic', npc: 'wen', name: '诊所', need: { wood: 80, stone: 80, herb: 6, fiber: 20 }, coin: 1500, gives: '温大夫会配补药，精力上限也能慢慢提高。' },
  { id: 'bai', npc: 'bai', name: '花坊', need: { wood: 100, hardwood: 6, '@flower': 10 }, coin: 1800, gives: '出售全季花种和果树苗，镇上到处都会开花。' },
  { id: 'qi', npc: 'qi', name: '矿工小屋', need: { wood: 100, stone: 120, fe: 4 }, coin: 2200, gives: '矿洞敲石头更容易出好东西，还能向祁山收矿石。' },
  { id: 'museum', npc: 'tao', name: '画馆', need: { wood: 120, stone: 120, hardwood: 12, quartz: 6 }, coin: 3500, gives: '可以把找到的东西捐给画馆展出，换来谢礼。' },
  { id: 'school', npc: 'gu', name: '学堂', need: { wood: 160, stone: 100, hardwood: 16, cloth: 2 }, coin: 5000, gives: '钟声会重新响起来，顾先生能教你省力的窍门。' }
];
export const GOALS = [
  ['till', '翻三块地', '选中锄头，对着农场的空地按动作键。', 3], ['plant', '种下外婆留的土豆', '选中种子，对着翻好的地按动作键。', 3], ['water', '给种子浇水', '选中水壶，对着种下的地方按动作键。', 3], ['meet', '去镇上见见沈奶奶', '过桥往东走，红屋顶那间就是杂货铺。', 1], ['ship', '往出货箱里放一样东西', '出货箱在屋子旁边，第二天早上结账。', 1], ['fish', '去海边找江叔', '沿着镇子往南一直走，他会送你一根鱼竿。', 1], ['wood', '攒够四十根木头', '农场和北边的林子里有的是树。', 40], ['restore', '修好木匠铺', '到南街那间破房子门口看看缺什么。', 1]
];
export const SKILL = { farm: '农耕', forage: '采集', mine: '采矿', fish: '钓鱼' };
export const SKXP = [0, 60, 160, 320, 560, 900, 1400, 2100, 3000, 4200, 6000];
export const MUSEUM = ['quartz', 'am', 'ja', 'ru', 'au', 'coral', 'conch', 'shell', 'plum', 'matsu', 'chest', 'cone', 'bamboo', 'snowlotus', 'tulip', 'sunflower', 'chrys', 'pumpkin', 'koi', 'mandarin', 'catfish', 'trout', 'grouper', 'puffer', 'bream', 'squid', 'ribbon', 'cloth', 'cheese', 'honey'];
export const isVeg = i => ['potato', 'pea', 'bokchoy', 'carrot', 'tomato', 'corn', 'pepper', 'eggplant', 'sweetp', 'cabbage', 'radish', 'spinach', 'onion', 'pumpkin'].includes(i);
export const isFruit = i => I[i]?.fruit || ['strawberry', 'melon', 'blueberry', 'grape', 'berry'].includes(i);
export const matches = (need, id) => need === '@veg' ? isVeg(id) : need === '@fish' ? I[id]?.cat === 'fish' : need === '@flower' ? !!I[id]?.flower : need === id;
export const needName = k => ({ '@veg': '任意蔬菜', '@fish': '任意一条鱼', '@flower': '任意鲜花' })[k] || I[k].name;
