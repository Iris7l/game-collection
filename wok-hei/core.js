/* 锅气：规则和数值，不碰画面。浏览器和 node 都能用。 */
(function (root) {
'use strict';
const CATS = [{ n: '主食', s: '主' }, { n: '荤菜', s: '荤' }, { n: '素菜', s: '素' }, { n: '海鲜', s: '鲜' }, { n: '调味', s: '味' }];
// 名字，类别，用料
const ING = [
  ['米饭', 0, 3], ['面条', 0, 4], ['馒头', 0, 5], ['年糕', 0, 6],
  ['鸡蛋', 1, 4], ['鸡肉', 1, 6], ['猪肉', 1, 7], ['牛肉', 1, 9],
  ['青菜', 2, 3], ['番茄', 2, 4], ['土豆', 2, 5], ['豆腐', 2, 6],
  ['生蚝', 3, 6], ['鱿鱼', 3, 7], ['虾', 3, 8], ['鱼', 3, 9],
  ['葱', 4, 2], ['蒜', 4, 3], ['辣椒', 4, 4], ['孜然', 4, 5],
  ['粉丝', 0, 7], ['香肠', 1, 8], ['茄子', 2, 7], ['花甲', 3, 8], ['酸菜', 4, 6], ['芝士', 4, 7]
].map((a, i) => ({ i, n: a[0], c: a[1], v: a[2], x: i >= 20 }));
const I = {}; ING.forEach(g => I[g.n] = g.i);
const D = (n, ...k) => ({ n, k: k.map(q => I[q]) });
const DISH = [
  D('番茄炒蛋', '番茄', '鸡蛋'), D('蛋炒饭', '鸡蛋', '米饭'), D('葱油拌面', '葱', '面条'), D('肉夹馍', '猪肉', '馒头'), D('蒜蓉生蚝', '蒜', '生蚝'),
  D('铁板鱿鱼', '鱿鱼', '孜然'), D('小葱拌豆腐', '葱', '豆腐'), D('辣椒炒肉', '辣椒', '猪肉'), D('辣子鸡', '鸡肉', '辣椒'), D('葱爆牛肉', '葱', '牛肉'),
  D('孜然土豆', '土豆', '孜然'), D('蒜蓉虾', '蒜', '虾'), D('蒜蓉青菜', '蒜', '青菜'), D('辣炒年糕', '年糕', '辣椒'), D('番茄鱼', '番茄', '鱼'),
  D('鱼头豆腐汤', '鱼', '豆腐'), D('煎蛋馒头片', '鸡蛋', '馒头'), D('蒜蓉粉丝', '蒜', '粉丝'), D('烤肠夹馍', '香肠', '馒头'), D('蒜泥茄子', '茄子', '蒜'),
  D('辣炒花甲', '花甲', '辣椒'), D('酸菜鱼', '酸菜', '鱼'), D('芝士年糕', '芝士', '年糕'), D('孜然鸡架', '鸡肉', '孜然'),
  D('番茄鸡蛋面', '番茄', '鸡蛋', '面条'), D('土豆牛肉饭', '土豆', '牛肉', '米饭'), D('麻婆豆腐', '豆腐', '辣椒', '猪肉'), D('大盘鸡', '鸡肉', '土豆', '辣椒'),
  D('海鲜炒面', '虾', '鱿鱼', '面条'), D('虾仁炒饭', '虾', '鸡蛋', '米饭'), D('葱花牛肉面', '牛肉', '面条', '葱'), D('青菜肉丝面', '青菜', '猪肉', '面条'),
  D('肉丝炒年糕', '年糕', '猪肉', '青菜'), D('海蛎煎', '生蚝', '鸡蛋', '葱'), D('孜然烤鱼', '鱼', '辣椒', '孜然'), D('酸菜肉丝面', '酸菜', '猪肉', '面条'),
  D('粉丝蒸虾', '粉丝', '虾', '蒜'), D('肉末茄子饭', '茄子', '猪肉', '米饭'), D('芝士焗虾', '芝士', '虾', '蒜'), D('花甲粉', '花甲', '粉丝', '辣椒'),
  D('扬州炒饭', '米饭', '鸡蛋', '虾', '葱'), D('大盘鸡拌面', '鸡肉', '土豆', '辣椒', '面条'), D('麻辣烫', '豆腐', '青菜', '土豆', '辣椒'), D('番茄牛腩面', '番茄', '牛肉', '面条', '葱'),
  D('海鲜大拼盘', '虾', '鱿鱼', '生蚝', '鱼'), D('烤冷面', '鸡蛋', '香肠', '面条', '葱'),
  D('海鲜砂锅粥', '米饭', '虾', '生蚝', '鱿鱼', '葱'), D('全家福火锅', '牛肉', '豆腐', '青菜', '虾', '辣椒'), D('深夜炒河粉', '面条', '鸡蛋', '牛肉', '青菜', '蒜')
].map((d, i) => { d.i = i; const z = d.k.length; d.u = [0, 0, 15, 35, 60, 100][z]; d.h = [0, 0, 3, 7, 12, 18][z]; d.x = [1, 1, 1, 1, 1.5, 2][z]; return d; });
const BY = ING.map(g => DISH.filter(d => d.k[0] === g.i || d.k.includes(g.i)).sort((a, b) => b.k.length - a.k.length));

// 做法：名字，说明，用料，火候，每级加用料，每级加火候
const PAT = [
  ['随手小吃', '随便几样', 5, 1, 10, 1], ['双份料', '两份一样的食材', 10, 2, 14, 1], ['家常小炒', '三种不同类别', 15, 2, 15, 1.5], ['双拼', '两对一样的食材', 22, 3, 20, 1.5],
  ['四样搭', '四种不同类别', 26, 3, 20, 2], ['专做一类', '四份同一类别', 32, 4, 22, 2], ['五味俱全', '五种类别都有', 45, 5, 26, 2.5], ['三份料', '三份一样的食材', 45, 5, 26, 2.5],
  ['一锅端', '五份同一类别', 60, 7, 32, 3], ['豪华套餐', '三份一样，另外两份也一样', 65, 7, 32, 3], ['四份料', '四份一样的食材', 90, 9, 38, 3.5], ['满满一锅', '五份一样的食材', 130, 13, 48, 4]
].map((a, i) => ({ i, n: a[0], d: a[1], u: a[2], h: a[3], du: a[4], dh: a[5] }));

const TR = {
  nong: { n: '浓', d: '用料 +30' }, la: { n: '辣', d: '火候 +5，算辣菜' }, xian: { n: '鲜', d: '火候 ×1.4' }, cui: { n: '脆', d: '再算一次' },
  jiao: { n: '焦', d: '火候 ×2，用完有四分之一的机会糊掉' }, lu: { n: '卤', d: '留在手里时火候 ×1.3' }, jin: { n: '金', d: '上菜时得 2 块钱' }
};
const TK = Object.keys(TR);

/* 客人：w 是满足后的倍数。f(手牌信息) */
const CUST = [
  { id: 'meat', t: '有肉就行', q: '带荤菜', w: 1.2, f: x => x.cc[1] > 0 }, { id: 'veg', t: '想吃点素的', q: '带素菜', w: 1.2, f: x => x.cc[2] > 0 },
  { id: 'sea', t: '今天有海鲜吗', q: '带海鲜', w: 1.2, f: x => x.cc[3] > 0 }, { id: 'full', t: '要能管饱的', q: '带主食', w: 1.2, f: x => x.cc[0] > 0 },
  { id: 'big', t: '多来点，饿坏了', q: '用满五份', w: 1.2, f: x => x.n >= 5 }, { id: 'dish', t: '来个叫得上名的菜', q: '能叫出菜名', w: 1.25, f: x => !!x.dish },
  { id: 'hot', t: '越辣越好', q: '带辣椒或辣味', w: 1.4, f: x => x.hot }, { id: 'egg', t: '给我加个蛋', q: '带鸡蛋', w: 1.45, f: x => x.ic[I['鸡蛋']] > 0 },
  { id: 'fast', t: '我赶车，快一点', q: '最多三份', w: 1.5, f: x => x.n <= 3 }, { id: 'light', t: '清淡些，嗓子疼', q: '不辣，不带荤菜', w: 1.4, f: x => !x.hot && !x.cc[1] },
  { id: 'nogar', t: '别放葱蒜', q: '不带葱和蒜', w: 1.25, f: x => !x.ic[I['葱']] && !x.ic[I['蒜']] }, { id: 'pair', t: '一样的给我来两份', q: '有两份一样的', w: 1.4, f: x => x.k1 >= 2 },
  { id: 'new', t: '换个花样吧', q: '和上一道做法不同', w: 1.3, f: (x, S) => S.lastPat !== x.p }, { id: 'all', t: '每样都来一点', q: '至少四种类别', w: 1.35, f: x => x.d >= 4 },
  { id: 'plain', t: '别放调料，我忌口', q: '不带调味', w: 1.35, f: x => !x.cc[4] }, { id: 'one', t: '我就爱吃一种', q: '四份同一类别', w: 1.6, f: x => x.m >= 4 }
];
const CI = {}; CUST.forEach(c => CI[c.id] = c);

/* 深夜的难缠客人 */
const BOSS = {
  rush: { n: '末班车乘客', d: '上菜少一次，手里多拿一张', pay: 5 }, kid: { n: '挑嘴的小孩', d: '素菜不算用料，也不触发效果', pay: 5, cat: 2 },
  monk: { n: '吃素的客人', d: '荤菜不算用料，也不触发效果', pay: 5, cat: 1 }, allergy: { n: '海鲜过敏的客人', d: '海鲜不算用料，也不触发效果', pay: 5, cat: 3 },
  big: { n: '一桌大汉', d: '不满四份的菜，锅气减半', pay: 5 }, blog: { n: '探店的博主', d: '今晚做过的做法再做一次，锅气减半', pay: 6 },
  chef: { n: '隔壁的大厨', d: '叫不出名字的菜，锅气减半', pay: 6 }, rain: { n: '下雨了', d: '摊前只剩一位客人', pay: 5 },
  lazy: { n: '帮手闹肚子', d: '最左边的帮手歇着', pay: 6 }, drunk: { n: '喝多了的大哥', d: '每次上菜后，手里随机换掉两张', pay: 5 },
  wind: { n: '刮大风', d: '换菜少两次', pay: 6 }, busy: { n: '旅行团', d: '目标多四成', pay: 9, x: 1.4 },
  judge: { n: '老街的评委', d: '做法不能重复，重复的锅气减半', pay: 8, fin: 1 }, fair: { n: '庙会', d: '目标多五成，摊前多一位客人', pay: 8, x: 1.5, fin: 1 }, owner: { n: '管理处主任', d: '叫不出名字的菜锅气减半，换菜少一次', pay: 8, fin: 1 }
};

/* 帮手。r：0 常见 1 少见 2 稀有。g：流派标签。钩子：card 每张菜，hold 手里剩的，end 结尾，rep 重复次数 */
const H = [];
const add = (id, n, r, d, o) => H.push(Object.assign({ id, n, r, d, g: [], cost: [5, 7, 9][r] }, o));
const num = n => String(Math.round(n * 100) / 100);
add('app', '学徒', 0, '火候 +5', { cost: 4, end: (x) => x.h_(5) });
add('cut', '切配师傅', 0, '用料 +45', { cost: 4, end: x => x.u_(45) });
add('butcher', '肉铺老板', 0, '每份荤菜，火候 +4', { g: ['c1'], card: (c, x) => c.c === 1 && x.h_(4) });
add('farmer', '菜农', 0, '每份素菜，用料 +12，火候 +2', { g: ['c2'], card: (c, x) => c.c === 2 && (x.u_(12), x.h_(2)) });
add('fisher', '渔港大哥', 0, '每份海鲜，用料 +26', { g: ['c3'], card: (c, x) => c.c === 3 && x.u_(26) });
add('baker', '面点师傅', 0, '每份主食，火候 +4', { g: ['c0'], card: (c, x) => c.c === 0 && x.h_(4) });
add('spice', '调料贩子', 0, '每份调味，火候 +5', { g: ['c4'], card: (c, x) => c.c === 4 && x.h_(5) });
add('twins', '双胞胎服务员', 0, '有两份一样的食材，火候 +11', { g: ['pair'], end: x => x.i.k1 >= 2 && x.h_(11) });
add('mix', '搭菜大姐', 0, '四种以上类别，火候 +10', { g: ['mix'], end: x => x.i.d >= 4 && x.h_(10) });
add('glut', '老饕', 0, '做出叫得上名的菜，火候 +8', { g: ['dish'], end: x => x.i.dish && x.h_(8) });
add('tout', '拉客小弟', 0, '每哄好一位客人，火候 +4', { g: ['cust'], end: x => x.sat && x.h_(4 * x.sat) });
add('cash', '收银阿姨', 0, '每个时段结束，多拿 4 块钱', { g: ['money'], pay: () => 4 });
add('dish', '洗碗工', 0, '每剩一次换菜，用料 +35', { end: (x, S) => S.swaps && x.u_(35 * S.swaps) });
add('cat', '橘猫', 0, '每份海鲜，有一半机会叼来 1 块钱', { g: ['c3', 'money'], coin: (c, S) => c.c === 3 && rnd(S) < .5 ? 1 : 0 });
add('dog', '看摊的狗', 0, '三份以内的菜，火候 +16', { g: ['small'], end: x => x.i.n <= 3 && x.h_(16) });
add('horn', '大喇叭', 0, '每个时段第一道菜，火候 +16', { end: (x, S) => S.played === 0 && x.h_(16) });
add('jar', '存钱罐', 0, '手里每有 5 块钱，火候 +2', { g: ['money'], end: (x, S) => S.money >= 5 && x.h_(2 * Math.min(20, Math.floor(S.money / 5))) });
add('scale', '小秤', 0, '用料 4 以下的食材，每份火候 +3', { g: ['low'], card: (c, x) => c.v <= 4 && x.h_(3) });
add('guard', '夜班保安', 0, '每个时段多换一次菜', { on: S => S.mSwap++, off: S => S.mSwap-- });
add('stool', '塑料凳', 0, '手里多拿一张', { on: S => S.mHand++, off: S => S.mHand-- });
add('egg', '蛋贩', 1, '来的时候带两份鸡蛋。每份鸡蛋，火候 ×1.5', { g: ['i4'], bring: 4, card: (c, x) => c.i === 4 && x.m_(1.5) });
add('tofu', '豆腐阿姨', 1, '每份豆腐，用料 +25，火候 ×1.3', { g: ['i11'], card: (c, x) => c.i === 11 && (x.u_(25), x.m_(1.3)) });
add('chili', '剁椒坛子', 1, '来的时候带两份辣椒。每份辣椒或辣味食材，火候 ×1.4', { g: ['hot'], bring: 18, card: (c, x) => (c.i === 18 || c.t === 'la') && x.m_(1.4) });
add('plate', '铁板', 1, '第一份食材再算两次', { rep: (c, x, S, m, i) => i === 0 ? 2 : 0 });
add('soup', '老汤锅', 1, m => `每做一道叫得上名的菜，永久火候 +1。现在 +${m.s}`, { g: ['dish'], end: (x, S, m) => m.s && x.h_(m.s), after: (S, m, x) => { if (x.dish) m.s++; } });
add('pickle', '泡菜坛', 1, m => `每换掉一张菜，永久用料 +4。现在 +${m.s}`, { end: (x, S, m) => m.s && x.u_(m.s), swap: (S, m, n) => { m.s += 4 * n; } });
add('knife', '磨刀师傅', 1, m => `菜篮每少一张菜，火候 +0.2 倍。现在 ×${num(1 + .2 * m.s)}`, { g: ['thin'], end: (x, S, m) => m.s && x.m_(1 + .2 * m.s), gone: (S, m, n) => { m.s += n; } });
add('trike', '进货三轮', 1, m => `菜篮每多一张菜，火候 +0.15 倍。现在 ×${num(1 + .15 * m.s)}`, { g: ['fat'], end: (x, S, m) => m.s && x.m_(1 + .15 * m.s), got: (S, m, n) => { m.s += n; } });
add('steam', '蒸笼', 1, '手里剩的每份主食，火候 ×1.25', { g: ['c0'], hold: (c, x) => c.c === 0 && x.m_(1.25) });
add('ice', '冰柜', 1, '手里剩的每份海鲜，用料 +35', { g: ['c3'], hold: (c, x) => c.c === 3 && x.u_(35) });
add('story', '说书先生', 1, '这道菜每做过一次，火候 +5', { g: ['dish'], end: (x, S) => x.i.dish && S.made[x.i.dish.i] && x.h_(5 * S.made[x.i.dish.i]) });
add('vlog', '跟拍的学生', 1, '和上一道做法不同，火候 ×1.6', { g: ['vary'], end: (x, S) => S.lastPat != null && S.lastPat !== x.i.p && x.m_(1.6) });
add('book', '熟客本', 1, m => `每哄好一位客人，永久火候 +0.03 倍。现在 ×${num(1 + .03 * m.s)}`, { g: ['cust'], end: (x, S, m) => m.s && x.m_(1 + .03 * m.s), after: (S, m, x) => { m.s += x.sat; } });
add('fan', '大风扇', 1, '每位哄好的客人，倍数再加 0.15', { g: ['cust'], fan: .15 });
add('neon', '灯牌', 1, '摊前多站一位客人', { g: ['cust'], on: S => S.mCust++, off: S => S.mCust-- });
add('zen', '素斋师傅', 1, '不带荤菜和海鲜，火候 ×1.9', { g: ['c2'], end: x => !x.i.cc[1] && !x.i.cc[3] && x.m_(1.9) });
add('boat', '渔船老大', 1, '四份以上海鲜，火候 ×2.2', { g: ['c3', 'one'], end: x => x.i.cc[3] >= 4 && x.m_(2.2) });
add('grill', '烤串师傅', 1, '有孜然时，荤菜和海鲜再算一次', { g: ['c1', 'c3', 'i19'], rep: (c, x) => x.i.ic[19] && (c.c === 1 || c.c === 3) ? 1 : 0 });
add('five', '五香婆婆', 1, '五种类别都有，火候 ×1.9', { g: ['mix'], end: x => x.i.d >= 5 && x.m_(1.9) });
add('white', '白案师傅', 1, '凑做法时，主食可以当任意类别', { g: ['c0', 'mix', 'one'], wild: 0 });
add('eater', '大胃王', 1, '用满五份，火候 ×1.4', { end: x => x.i.n >= 5 && x.m_(1.4) });
add('owl', '夜猫子', 1, '深夜时段，火候 ×1.9', { end: (x, S) => S.per === 2 && x.m_(1.9) });
add('radio', '收音机', 1, '每个时段最后一道菜，火候 ×2.5', { end: (x, S) => S.plays === 1 && x.m_(2.5) });
add('debt', '赊账本', 1, '可以赊到负 15 块钱', { g: ['money'], on: S => S.mDebt += 15, off: S => S.mDebt -= 15 });
add('twoone', '拼桌大叔', 1, '两份以上一样的食材，这几份再算一次', { g: ['pair'], rep: (c, x) => x.i.ic[c.i] >= 2 ? 1 : 0 });
add('next', '隔壁摊主', 2, '学右边那位帮手的本事', { copy: 1 });
add('chef', '退休总厨', 2, '凑得出的菜名全都算，不只算一道', { g: ['dish'], multi: 1 });
add('wok', '大铁锅', 2, m => `每上三道菜，下一道火候 ×3。${m.s % 4 === 3 ? '就是现在' : '还差 ' + (3 - m.s % 4) + ' 道'}`, { end: (x, S, m) => m.s % 4 === 3 && x.m_(3), after: (S, m) => { m.s++; } });
add('flip', '翻锅师傅', 2, '带味道的食材再算一次', { g: ['trait'], rep: c => c.t ? 1 : 0 });
add('street', '老街坊', 2, '每过一晚，火候 +0.25 倍', { end: (x, S) => S.night > 1 && x.m_(1 + .25 * (S.night - 1)) , live: S => `现在 ×${num(1 + .25 * (S.night - 1))}` });
add('abacus', '金算盘', 2, '手里每有 10 块钱，火候 +0.2 倍，最多算 50 块', { g: ['money'], end: (x, S) => S.money >= 10 && x.m_(1 + .2 * Math.min(5, Math.floor(S.money / 10))) });
add('twin2', '孪生灶', 2, '四份以上一样的食材，火候 ×3', { g: ['pair'], end: x => x.i.k1 >= 4 && x.m_(3) });
add('moon', '月亮', 2, '手里剩得越少越好，每空一张火候 ×1.1', { end: (x, S) => { const k = Math.max(0, 8 - x.held); k && x.m_(Math.pow(1.1, k)); } });
add('host', '老板娘', 2, '一道菜哄好三位客人，火候 ×1.8', { g: ['cust'], end: x => x.sat >= 3 && x.m_(1.8) });
const HI = {}; H.forEach(h => HI[h.id] = h);
const RAR = ['常见', '少见', '稀有'];

/* 佐料：用一次就没 */
const ITEM = {
  i_nong: { n: '高汤', d: '最多两张菜变「浓」，用料 +30', pick: 2, tr: 'nong' }, i_la: { n: '辣油', d: '最多两张菜变「辣」，火候 +5', pick: 2, tr: 'la' },
  i_xian: { n: '鲜露', d: '一张菜变「鲜」，火候 ×1.4', pick: 1, tr: 'xian' }, i_cui: { n: '脆浆粉', d: '一张菜变「脆」，再算一次', pick: 1, tr: 'cui' },
  i_jiao: { n: '猛火', d: '一张菜变「焦」，火候 ×2，可能糊掉', pick: 1, tr: 'jiao' }, i_lu: { n: '卤包', d: '一张菜变「卤」，留在手里时火候 ×1.3', pick: 1, tr: 'lu' },
  i_jin: { n: '金箔', d: '最多两张菜变「金」，上菜时得 2 块钱', pick: 2, tr: 'jin' }, i_toss: { n: '垃圾桶', d: '扔掉最多两张菜', pick: 2 },
  i_copy: { n: '复印菜单', d: '照样多备一张选中的菜', pick: 1 }, i_same: { n: '照着来', d: '选两张，先选的变成后选的那种食材', pick: 2, min: 2 },
  i_c0: { n: '一袋米面', d: '最多三张菜变成主食', pick: 3, cat: 0 }, i_c1: { n: '半扇猪', d: '最多三张菜变成荤菜', pick: 3, cat: 1 }, i_c2: { n: '一筐青菜', d: '最多三张菜变成素菜', pick: 3, cat: 2 },
  i_c3: { n: '一箱海货', d: '最多三张菜变成海鲜', pick: 3, cat: 3 }, i_c4: { n: '调料架', d: '最多三张菜变成调味', pick: 3, cat: 4 },
  i_money: { n: '红包', d: '钱翻倍，最多多拿 20 块', pick: 0 }, i_help: { n: '招工启事', d: '来一位随机帮手，要有空位', pick: 0 }, i_learn: { n: '偷师', d: '最近做的那种做法，手艺升一级', pick: 0 }
};
const IK = Object.keys(ITEM);
/* 添置：买了一直有用 */
const VOU = {
  v_hand: { n: '大台面', d: '手里多拿一张', f: S => S.mHand++ }, v_play: { n: '多一口灶', d: '每个时段多上一道菜', f: S => S.mPlay++ }, v_swap: { n: '保鲜柜', d: '每个时段多换一次菜', f: S => S.mSwap++ },
  v_slot: { n: '加长摊位', d: '多一个帮手的位置', f: S => S.mSlot++ }, v_cheap: { n: '批发价', d: '店里的东西便宜四分之一', f: S => { S.mOff = .25; } }, v_shop: { n: '多个货架', d: '每次多摆一位帮手', f: S => S.mShop++ },
  v_int: { n: '存折', d: '利息上限从 5 块提到 10 块', f: S => { S.mInt = 10; } }, v_menu: { n: '手写菜单', d: '菜名带来的用料和火候翻倍', f: S => { S.mDish = 2; } }, v_bag: { n: '备料间', d: '佐料多放两份', f: S => { S.mBag += 2; } },
  v_seat: { n: '小方桌', d: '每位哄好的客人，倍数再加 0.15', f: S => { S.mFan += .15; } }
};
const VK = Object.keys(VOU);
const PACK = {
  ing: { n: '食材箱', d: '五样里挑两样放进菜篮', c: 4, n1: 5, take: 2 }, item: { n: '佐料盒', d: '三样里挑一样', c: 4, n1: 3, take: 1 }, learn: { n: '手艺书', d: '三种做法里挑一种升级', c: 4, n1: 3, take: 1 }, help: { n: '招工', d: '两位帮手里挑一位', c: 6, n1: 2, take: 1 }
};
/* 摊子：开局规则不同 */
const STALL = [
  { id: 's0', n: '街尾小摊', d: '每样食材两份，没有特别的地方。', need: 0 },
  { id: 's1', n: '海边排档', d: '海鲜和调味多一份，主食只有一份。开局多 4 块钱。', need: 1, deck: g => g.c === 3 || g.c === 4 ? 3 : g.c === 0 ? 1 : 2, f: S => { S.money += 4; } },
  { id: 's2', n: '夫妻店', d: '每样食材三份，只有十三种。少一个帮手的位置。', need: 2, deck: g => [2, 3, 5, 7, 10, 13, 15].includes(g.i) ? 0 : 3, f: S => { S.mSlot--; } },
  { id: 's3', n: '推车', d: '手里少拿一张，每个时段多上一道菜。', need: 3, f: S => { S.mHand--; S.mPlay++; } },
  { id: 's4', n: '老字号', d: '菜名带来的好处翻倍，其他做法的手艺升级减半。', need: 4, f: S => { S.mDish = 2; S.mLv = .5; } }
];
const DIFF = [
  { n: '平常日子', d: '标准难度' }, { n: '周末', d: '傍晚时段不给钱' }, { n: '旺季', d: '目标涨得更快' }, { n: '梅雨天', d: '每个时段少换一次菜' }, { n: '物价上涨', d: '店里的东西贵 1 块' }, { n: '街霸', d: '目标涨得更快，深夜的规矩一次来两条' }
];
const BASE = [0, 400, 1000, 2600, 6000, 12500, 25000, 50000, 96000];
const PERN = ['傍晚', '上客', '深夜'], PERX = [1, 1.5, 2];
const goal = (S, n, p, boss) => {
  let b = n <= 8 ? BASE[n] : BASE[8] * Math.pow(2.6, n - 8) * Math.pow(1.35, (n - 8) * (n - 9) / 2); const g = (S.diff >= 2 ? 1 : 0) + (S.diff >= 5 ? 1 : 0); b *= Math.pow(1 + .06 * g, n - 1);
  b *= PERX[p]; if (p === 2 && boss) for (const k of boss) b *= BOSS[k].x || 1; const m = Math.pow(10, Math.max(0, Math.floor(Math.log10(b)) - 1)); return Math.round(b / m) * m;
};

function rnd(S) { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (S, n) => Math.floor(rnd(S) * n), pickR = (S, a) => a[ri(S, a.length)];
const shuf = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(S, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const card = (S, i, t) => ({ id: S.uid++, i, c: ING[i].c, v: ING[i].v, t: t || null });

function newRun(seed, stall, diff) {
  const S = { v: 1, seed, rs: seed | 0, uid: 1, stall: stall || 0, diff: diff || 0, night: 1, per: 0, money: 4, deck: [], hand: [], draw: [], used: [], helpers: [], bag: [], lv: PAT.map(() => 1), made: {}, vou: [], cust: [], lastPat: null, patN: PAT.map(() => 0),
    mHand: 0, mPlay: 0, mSwap: 0, mSlot: 0, mOff: 0, mShop: 0, mInt: 5, mDish: 1, mBag: 0, mFan: 0, mCust: 0, mDebt: 0, mLv: 1, plays: 0, swaps: 0, played: 0, score: 0, target: 0, debt: 0, begged: 0, phase: 'play', boss: [], bossOpt: [], seenBoss: [], best: { v: 0, n: '' }, cnt: { dish: 0, sat: 0, played: 0 }, bought: 0, won: 0 };
  const st = STALL[S.stall]; ING.forEach(g => { if (g.x) return; const k = st.deck ? st.deck(g) : 2; for (let j = 0; j < k; j++) S.deck.push(card(S, g.i)); }); if (st.f) st.f(S); S.deck0 = S.deck.length;
  rollBoss(S); startRound(S); return S;
}
function rollBoss(S) {
  const fin = S.night % 8 === 0, all = Object.keys(BOSS).filter(k => !!BOSS[k].fin === fin && (fin || !S.seenBoss.includes(k)) && !(S.night === 1 && ['blog', 'chef', 'wind', 'busy', 'lazy'].includes(k))); if (all.length < 2) { S.seenBoss = []; return rollBoss(S); }
  shuf(S, all); S.bossOpt = all.slice(0, 2); S.boss = [];
}
const has = (S, k) => S.per === 2 && S.boss.includes(k);
const handMax = S => 8 + S.mHand + (has(S, 'rush') ? 1 : 0), slots = S => 5 + S.mSlot, bagMax = S => 2 + S.mBag, custMax = S => S.per === 0 && S.night === 1 ? 2 : has(S, 'rain') ? 1 : 3 + S.mCust + (has(S, 'fair') ? 1 : 0);
function startRound(S) {
  S.phase = 'play'; S.score = 0; S.played = 0; S.usedPat = []; S.lastPat = null; S.target = goal(S, S.night, S.per, S.boss) + S.debt; S.owed = S.debt; S.debt = 0;
  S.plays = 4 + S.mPlay - (has(S, 'rush') ? 1 : 0); S.swaps = Math.max(0, 3 + S.mSwap - (has(S, 'wind') ? 2 : 0) - (has(S, 'owner') ? 1 : 0) - (S.diff >= 3 ? 1 : 0));
  S.draw = shuf(S, S.deck.slice()); S.hand = []; S.used = []; S.cust = []; fillCust(S); fill(S);
}
function fill(S) { const m = handMax(S), got = []; while (S.hand.length < m && S.draw.length) { const c = S.draw.pop(); S.hand.push(c); got.push(c); } return got; }
function fillCust(S) { const m = custMax(S); let g = 0; while (S.cust.length < m && g++ < 60) { const c = pickR(S, CUST); if (S.cust.includes(c.id) || (S.night === 1 && ['one', 'plain', 'light'].includes(c.id)) || (S.cust.includes('hot') && c.id === 'light') || (S.cust.includes('light') && c.id === 'hot') || (S.cust.includes('fast') && ['big', 'all', 'one'].includes(c.id)) || (c.id === 'fast' && ['big', 'all', 'one'].some(q => S.cust.includes(q)))) continue; S.cust.push(c.id); } }

const wildCat = S => { for (const m of S.helpers) if (HI[m.id].wild != null) return HI[m.id].wild; return -1; };
const plv = (S, i) => { const p = PAT[i], l = (S.lv[i] - 1) * S.mLv; return [p.u + p.du * l, p.h + p.dh * l]; };
/* 看这几张菜是什么 */
function info(S, cs) {
  const cc = [0, 0, 0, 0, 0], ic = new Uint8Array(26); let hot = false; for (const c of cs) { cc[c.c]++; ic[c.i]++; if (c.i === 18 || c.t === 'la') hot = true; }
  let k1 = 0, k2 = 0; for (let i = 0; i < 26; i++) { const v = ic[i]; if (v > k1) { k2 = k1; k1 = v; } else if (v > k2) k2 = v; }
  const w = wildCat(S), n = cs.length; let d = 0, m = 0; for (let i = 0; i < 5; i++) { if (i === w) continue; if (cc[i]) d++; if (cc[i] > m) m = cc[i]; } if (w >= 0) { d = Math.min(5, d + cc[w]); m += cc[w]; }
  const ok = [n > 0, k1 >= 2, d >= 3, k1 >= 2 && k2 >= 2, d >= 4, m >= 4, d >= 5, k1 >= 3, m >= 5, k1 >= 3 && k2 >= 2, k1 >= 4, k1 >= 5]; let p = 0, b = -1; for (let i = 0; i < 12; i++) if (ok[i]) { const q = plv(S, i), s = q[0] * q[1]; if (s >= b) { b = s; p = i; } }
  let dish = null, all = null; const multi = S.helpers.some(x => HI[x.id].multi); for (let i = 0; i < 26; i++) if (ic[i]) for (const q of BY[i]) { if (q.k[0] !== i) continue; let y = true; for (const z of q.k) if (!ic[z]) { y = false; break; } if (y) { if (!dish || q.k.length > dish.k.length || (q.k.length === dish.k.length && (S.made[q.i] || 0) > (S.made[dish.i] || 0))) dish = q; if (multi) (all = all || []).push(q); } }
  return { n, cc, ic, k1, k2, d, m, p, dish, all, hot };
}
function lineup(S) { const L = S.helpers, out = []; for (let i = 0; i < L.length; i++) { if (i === 0 && has(S, 'lazy')) continue; let j = i; while (j < L.length && HI[L[j].id].copy) j++; if (j < L.length) out.push({ h: HI[L[j].id], m: L[j], at: i }); } return out; }
/* 算一道菜。ev 传数组就把每一步记下来 */
function cook(S, cs, ev) {
  const i = info(S, cs), L = lineup(S), P = plv(S, i.p); let u = P[0], h = P[1], src = null;
  const x = { i, sat: 0, held: S.hand.length - cs.length, u_: n => { u += n; if (ev) ev.push({ k: 'u', n, u, h, src }); }, h_: n => { h += n; if (ev) ev.push({ k: 'h', n, u, h, src }); }, m_: n => { h *= n; if (ev) ev.push({ k: 'm', n, u, h, src }); } };
  if (ev) ev.push({ k: 'pat', p: i.p, u, h });
  const sat = []; for (const id of S.cust) if (CI[id].f(i, S)) sat.push(id); x.sat = sat.length;
  const ds = i.all || (i.dish ? [i.dish] : []); for (const q of ds) { src = { t: 'dish', i: q.i }; x.u_(q.u * S.mDish); x.h_((q.h + Math.min(5, S.made[q.i] || 0)) * S.mDish); if (q.x > 1) x.m_(q.x); }
  let dead = -1; if (S.per === 2) for (const b of S.boss) if (BOSS[b].cat != null) dead = BOSS[b].cat;
  for (let a = 0; a < cs.length; a++) {
    const c = cs[a]; if (c.c === dead) { if (ev) ev.push({ k: 'dead', src: { t: 'card', id: c.id }, u, h }); continue; }
    let r = 1 + (c.t === 'cui' ? 1 : 0); for (const q of L) if (q.h.rep) r += q.h.rep(c, x, S, q.m, a);
    for (let z = 0; z < r; z++) { src = { t: 'card', id: c.id, again: z }; x.u_(c.v); if (c.t === 'nong') x.u_(30); else if (c.t === 'la') x.h_(5); else if (c.t === 'xian') x.m_(1.4); else if (c.t === 'jiao') x.m_(2); for (const q of L) if (q.h.card) { src = { t: 'help', at: q.at, id: c.id }; q.h.card(c, x, S, q.m); } }
  }
  for (const c of S.hand) { if (cs.includes(c) || c.c === dead) continue; if (c.t === 'lu') { src = { t: 'card', id: c.id }; x.m_(1.3); } for (const q of L) if (q.h.hold) { src = { t: 'help', at: q.at, id: c.id }; q.h.hold(c, x, S, q.m); } }
  let fan = S.mFan; for (const q of L) { if (q.h.fan) fan += q.h.fan; if (q.h.end) { src = { t: 'help', at: q.at }; q.h.end(x, S, q.m); } }
  for (const id of sat) { src = { t: 'cust', id }; x.m_(CI[id].w + fan); }
  let half = 0; if (has(S, 'big') && i.n < 4) half++; if ((has(S, 'blog') || has(S, 'judge')) && S.usedPat.includes(i.p)) half++; if ((has(S, 'chef') || has(S, 'owner')) && !i.dish) half++;
  let v = u * h; for (; half > 0; half--) { v /= 2; if (ev) ev.push({ k: 'half', u, h }); }
  return { v: Math.floor(v + 1e-6), u, h, i, sat, x };
}
function play(S, ids) {
  const cs = ids.map(q => S.hand.find(c => c.id === q)), ev = [], r = cook(S, cs, ev), L = lineup(S); let coin = r.sat.length >= 3 ? 2 : r.sat.length === 2 ? 1 : 0; const burnt = [];
  for (const c of cs) { if (c.t === 'jin') coin += 2; for (const q of L) if (q.h.coin) coin += q.h.coin(c, S); if (c.t === 'jiao' && rnd(S) < .25) burnt.push(c); }
  S.money += coin; S.score += r.v; S.hand = S.hand.filter(c => !cs.includes(c)); for (const c of cs) if (!burnt.includes(c)) S.used.push(c); if (burnt.length) lose(S, burnt);
  for (const q of S.helpers) if (HI[q.id].after) HI[q.id].after(S, q, { dish: r.i.dish, sat: r.sat.length });
  for (const q of (r.i.all || (r.i.dish ? [r.i.dish] : []))) { S.made[q.i] = (S.made[q.i] || 0) + 1; S.cnt.dish++; } S.cnt.sat += r.sat.length; S.cnt.played++; S.patN[r.i.p]++; S.usedPat.push(r.i.p); S.lastPat = r.i.p; S.plays--; S.played++; if (r.v > S.best.v) S.best = { v: r.v, n: r.i.dish ? r.i.dish.n : PAT[r.i.p].n };
  S.cust = S.cust.filter(q => !r.sat.includes(q)); let blown = []; const win = S.score >= S.target;
  if (!win && S.plays > 0) { if (has(S, 'drunk')) { for (let k = 0; k < 2 && S.hand.length; k++) { const c = S.hand.splice(ri(S, S.hand.length), 1)[0]; S.used.push(c); blown.push(c.id); } } fillCust(S); fill(S); }
  if (!win && (S.plays <= 0 || !S.hand.length)) S.phase = canBeg(S) ? 'beg' : 'lose'; else if (win) S.phase = 'win';
  return { r, ev, coin, burnt, win, blown };
}
const canBeg = S => !S.begged && S.per < 3 && S.score >= S.target * .5 && !(S.night === 8 && S.per === 2 && !S.won);
function beg(S) { S.begged = 1; S.debt = S.target - S.score; S.phase = 'win'; S.short = 1; }
function swap(S, ids) { if (S.swaps <= 0 || !ids.length) return []; const cs = S.hand.filter(c => ids.includes(c.id)); S.hand = S.hand.filter(c => !ids.includes(c.id)); S.used.push(...cs); S.swaps--; for (const q of S.helpers) if (HI[q.id].swap) HI[q.id].swap(S, q, cs.length); return fill(S); }
function lose(S, cs) { const k = cs.map(c => c.id), f = c => !k.includes(c.id); S.deck = S.deck.filter(f); S.hand = S.hand.filter(f); S.draw = S.draw.filter(f); S.used = S.used.filter(f); for (const q of S.helpers) if (HI[q.id].gone) HI[q.id].gone(S, q, cs.length); }
function gain(S, c) { S.deck.push(c); for (const q of S.helpers) if (HI[q.id].got) HI[q.id].got(S, q, 1); }
/* 收摊算钱，进店 */
function settle(S) {
  const L = []; const p = S.per === 2 ? S.boss.reduce((a, k) => Math.max(a, BOSS[k].pay), 5) : [S.diff >= 1 ? 0 : 3, 4][S.per]; if (S.short) { L.push(['说了情，这一场没有工钱', 0]); S.short = 0; } else { if (p) L.push([PERN[S.per] + '收工', p]); if (S.plays > 0) L.push(['剩下的上菜次数', S.plays]); }
  for (const q of S.helpers) if (HI[q.id].pay) L.push([HI[q.id].n, HI[q.id].pay(S, q)]); const it = Math.min(S.mInt, Math.max(0, Math.floor(S.money / 5))); if (it) L.push(['利息，每 5 块给 1 块', it]); S.money += L.reduce((a, b) => a + b[1], 0); return L;
}
function next(S) { S.per++; if (S.per > 2) { S.per = 0; S.night++; rollBoss(S); S.vouGot = 0; S.vouN = null; } if (S.per === 2) { S.phase = 'boss'; } else startRound(S); }
function chooseBoss(S, k) { S.boss = S.diff >= 5 ? S.bossOpt.slice() : [S.bossOpt[k]]; S.seenBoss.push(...S.boss); startRound(S); }
function wonRun(S) { return S.night === 8 && S.per === 2 && !S.won; }

const price = (S, c) => Math.max(1, Math.round(c * (1 - S.mOff)) + (S.diff >= 4 ? 1 : 0));
/* 看看这局在走什么路子，进货时稍微偏向一点 */
function lean(S) { const g = {}; for (const m of S.helpers) for (const q of HI[m.id].g) g[q] = (g[q] || 0) + 1; const cc = [0, 0, 0, 0, 0]; for (const c of S.deck) cc[c.c]++; cc.forEach((n, i) => { if (n / S.deck.length > .3) g['c' + i] = (g['c' + i] || 0) + 1; }); return g; }
function rollHelper(S, ex, warm) { const r0 = rnd(S), r = r0 < .62 ? 0 : r0 < .92 ? 1 : 2, own = S.helpers.map(m => m.id).concat(ex || []); let a = H.filter(h => h.r === r && !own.includes(h.id)); if (warm) { const g = lean(S), b = a.filter(h => h.g.some(q => g[q])); if (b.length) a = b; } if (!a.length) a = H.filter(h => !own.includes(h.id)); return a.length ? pickR(S, a).id : null; }
const rollLearn = (S, ex) => { const a = []; PAT.forEach((p, i) => { if ((ex || []).includes(i)) return; const w = i >= 10 ? (S.patN[i] ? 3 : 0) : i === 9 || i === 7 ? (S.patN[i] ? 4 : 1) : 2 + Math.min(4, S.patN[i] * .5); for (let k = 0; k < w; k++) a.push(i); }); return pickR(S, a); };
const rollItem = (S, ex) => pickR(S, IK.filter(k => !(ex || []).includes(k)));
function rollOne(S, cur) { const ids = cur.filter(q => q.t === 'help').map(q => q.k), r = rnd(S); if (r < .72) { const k = rollHelper(S, ids, rnd(S) < .4); return { t: 'help', k, c: price(S, HI[k].cost) }; } if (r < .87) return { t: 'learn', k: rollLearn(S), c: price(S, 3) }; return { t: 'item', k: rollItem(S), c: price(S, 3) }; }
function openShop(S) {
  S.phase = 'shop'; S.reroll = 5; const keep = (S.kept || null); S.kept = null; const g = []; if (keep) g.push(keep); while (g.length < 2 + S.mShop + (keep ? 1 : 0)) g.push(rollOne(S, g)); S.goods = g;
  const pk = Object.keys(PACK); if (S.night === 1 && S.per === 0) S.packs = ['help', 'ing']; else { shuf(S, pk); S.packs = pk.slice(0, 2); } S.packs = S.packs.map(k => ({ k, c: price(S, PACK[k].c) }));
  if (!S.vouN && !S.vouGot) { const a = VK.filter(k => !S.vou.includes(k)); S.vouN = a.length ? pickR(S, a) : null; }
}
const can = (S, c) => S.money + S.mDebt >= c;
function reroll(S) { if (!can(S, S.reroll)) return false; S.money -= S.reroll; S.reroll++; const n = 2 + S.mShop, g = []; while (g.length < n) g.push(rollOne(S, g)); S.goods = g; return true; }
function hire(S, id) { if (S.helpers.length >= slots(S)) return false; const m = { id, s: 0 }; S.helpers.push(m); if (HI[id].on) HI[id].on(S); if (HI[id].bring != null) for (let k = 0; k < 2; k++) gain(S, card(S, HI[id].bring)); return true; }
const worth = (S, m) => Math.max(1, Math.floor(HI[m.id].cost / 2));
function fire(S, at) { const m = S.helpers[at]; S.money += worth(S, m); S.helpers.splice(at, 1); if (HI[m.id].off) HI[m.id].off(S); }
function buy(S, at) { const g = S.goods[at]; if (!g || !can(S, g.c)) return 'money'; if (g.t === 'help') { if (!hire(S, g.k)) return 'full'; } else if (g.t === 'learn') S.lv[g.k]++; else { if (S.bag.length >= bagMax(S)) return 'bag'; S.bag.push(g.k); } S.money -= g.c; S.goods.splice(at, 1); S.bought++; return 'ok'; }
function buyVou(S) { const c = price(S, 10); if (!S.vouN || !can(S, c)) return false; S.money -= c; VOU[S.vouN].f(S); S.vou.push(S.vouN); S.vouN = null; S.vouGot = 1; return true; }
function openPack(S, at) {
  const p = S.packs[at]; if (!can(S, p.c)) return null; S.money -= p.c; S.packs.splice(at, 1); const K = PACK[p.k], o = []; for (let i = 0; i < K.n1; i++) {
    if (p.k === 'ing') { let g = ri(S, 26), t = 0; while (o.some(q => q.i === g) && t++ < 20) g = ri(S, 26); if (rnd(S) < .35) { const c = S.deck.length ? pickR(S, S.deck).i : g; if (!o.some(q => q.i === c)) g = c; } o.push(card(S, g, rnd(S) < .4 ? pickR(S, TK) : null)); } else if (p.k === 'item') o.push(rollItem(S, o)); else if (p.k === 'learn') o.push(rollLearn(S, o)); else o.push(rollHelper(S, o, i === 0)); }
  return { k: p.k, o, take: K.take };
}
/* 用佐料。cs 是选中的菜，按选的先后 */
function useItem(S, k, cs) {
  const q = ITEM[k]; if (q.pick && (cs.length < (q.min || 1) || cs.length > q.pick)) return false;
  if (q.tr) cs.forEach(c => { c.t = q.tr; }); else if (q.cat != null) cs.forEach(c => { if (c.c === q.cat) return; const g = pickR(S, ING.filter(z => z.c === q.cat && !z.x)); c.i = g.i; c.c = g.c; c.v = g.v; });
  else if (k === 'i_toss') lose(S, cs); else if (k === 'i_copy') { const c = card(S, cs[0].i, cs[0].t); gain(S, c); if (S.phase === 'play') S.hand.push(c); } else if (k === 'i_same') { const a = cs[0], b = cs[1]; a.i = b.i; a.c = b.c; a.v = b.v; a.t = a.t || b.t; }
  else if (k === 'i_money') S.money += Math.min(20, Math.max(0, S.money)); else if (k === 'i_help') { if (S.helpers.length >= slots(S)) return false; hire(S, rollHelper(S, [], true)); } else if (k === 'i_learn') { if (S.lastPat == null && !S.patN.some(Boolean)) return false; let p = S.lastPat; if (p == null) p = S.patN.indexOf(Math.max(...S.patN)); S.lv[p]++; }
  const j = S.bag.indexOf(k); if (j >= 0) S.bag.splice(j, 1); return true;
}
const relink = S => { const M = {}; S.deck.forEach(c => { M[c.id] = c; }); for (const k of ['hand', 'draw', 'used']) S[k] = S[k].map(c => M[c.id]).filter(Boolean); return S; };
const text = (S, m) => { const h = HI[m.id || m]; let d = typeof h.d === 'function' ? h.d(m.id ? m : { s: 0 }) : h.d; if (h.live && m.id) d += '。' + h.live(S); return d; };
const api = { CATS, ING, DISH, PAT, TR, TK, CUST, CI, BOSS, H, HI, RAR, ITEM, IK, VOU, VK, PACK, STALL, DIFF, BASE, PERN, goal, rnd, ri, pickR, shuf, card, newRun, startRound, has, handMax, slots, bagMax, custMax, fill, info, plv, cook, play, canBeg, beg, swap, lose, gain, settle, next, chooseBoss, wonRun, price, openShop, reroll, can, hire, worth, fire, buy, buyVou, openPack, useItem, text, rollBoss, lineup, relink };
if (typeof module !== 'undefined') module.exports = api; else root.G = api;
})(typeof window !== 'undefined' ? window : globalThis);
