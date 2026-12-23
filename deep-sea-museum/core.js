// 深海拾遗馆：规则与数值（不碰页面，方便单独跑模拟）
(function (root) {
'use strict';
const TAGS = {
  bio:  { n: '生灵', c: '#1fa37a', r3: '气泡概率 +8%，连击更不容易断', r5: '氧气 +25%，每 10 连击伤害 +9%' },
  tool: { n: '器物', c: '#d98a1b', r3: '打捞收入 ×1.1', r5: '展馆收入 ×1.4，箱子多一倍' },
  mech: { n: '机巧', c: '#3d78d6', r3: '多带 1 艘小艇', r5: '闪光频率 +20%，小艇伤害 ×2' },
  myst: { n: '秘仪', c: '#a24fc4', r3: '暴击伤害 +75%', r5: '暴击有 20% 概率引爆' }
};
const RAR = ['寻常', '稀有', '珍奇'];
// 海域：血量、单价、解锁守护者要捞的数量、守护者
const ZONES = [
  { n: '浅湾',     m: 20,   hp: 5, val: 1, need: 70,  boss: '寄居蟹王',   bhp: 620,    types: ['shell','crate','fish'] },
  { n: '海藻林',   m: 90,   hp: 90, val: 7, need: 130, boss: '打盹的老龟', bhp: 26000,  types: ['shell','crate','fish','puffer'], tip: '河豚一碰就炸，会带着周围一起炸。' },
  { n: '沉船墓场', m: 240,  hp: 3300, val: 50, need: 240, boss: '锚灵',       bhp: 1.9e+06,    types: ['shell','crate','fish','puffer','chest'], tip: '铁箱又硬又值钱，要多照一会儿。' },
  { n: '磷光谷',   m: 700,  hp: 240000, val: 360, need: 300, boss: '灯笼鱼女王', bhp: 2e+08,  types: ['shell','fish','puffer','chest','jelly'], tip: '水母碎掉会放电，电到附近的东西。' },
  { n: '黑烟囱',   m: 1900, hp: 8e+07, val: 2600, need: 340, boss: '熔炉海葵',   bhp: 8e+10,    types: ['shell','crate','puffer','chest','jelly','hot'], tip: '打碎熔岩石，提灯会短时间加速。' },
  { n: '失落之城', m: 4000, hp: 4.5e+10, val: 19000, need: 380, boss: '守城章鱼',   bhp: 4.5e+13,  types: ['shell','fish','chest','jelly','hot','rune'], tip: '连续打碎三块同色符石，有额外贝币。' },
  { n: '无底渊',   m: 6000, hp: 2.4e+13, val: 110000, need: 120, boss: '渊中回声',   bhp: 2e+16,  types: ['shell','crate','fish','puffer','chest','jelly','hot','rune'], tip: '每 5 层有一位守护者。' }
];
const AB_HP = 1.6, AB_VAL = 1.4;
const TYPES = {
  shell:  { hp: 1,   v: 1,   r: 17, w: 40, sp: 6 },
  crate:  { hp: 2.6, v: 3,   r: 22, w: 20, sp: 4 },
  fish:   { hp: .8,  v: 1.5, r: 17, w: 24, sp: 46 },
  puffer: { hp: 1.3, v: 1.4, r: 21, w: 11, sp: 12 },
  chest:  { hp: 7,   v: 11,  r: 25, w: 8,  sp: 2 },
  jelly:  { hp: 1.2, v: 1.8, r: 20, w: 11, sp: 14 },
  hot:    { hp: 2,   v: 2.4, r: 20, w: 9,  sp: 3 },
  rune:   { hp: 1.6, v: 2.2, r: 20, w: 16, sp: 5 },
  link:   { hp: 1,   v: 4,   r: 24, w: 0,  sp: 0 },
  gold:   { hp: .5,  v: 18,  r: 16, w: 0,  sp: 95 }
};
const KEYN = {
  dmg:'灯光伤害', rate:'闪光频率', rad:'灯光范围', o2:'氧气', crit:'暴击率', critD:'暴击伤害', chain:'放电概率', burst:'爆燃概率',
  den:'物品数量', val:'打捞收入', combo:'连击上限', luck:'文物几率', mus:'展馆收入', drone:'小艇伤害', gold:'金鱼出现率', boss:'对守护者伤害', nova:'大闪光威力'
};
// id, 名, 海域, 标签, 稀有度, 效果, 数值, 说明
const RELICS = [
  ['右脚拖鞋',0,'tool',0,'val',.1,'在浅湾捡到的旧拖鞋，鞋底都磨平了，另一只不知道漂到哪儿去了。'],
  ['漂流瓶',0,'myst',0,'luck',.15,'里面卷着一张信纸，字都泡花了，只认得出开头写的是你好。'],
  ['远航小黄鸭',0,'bio',0,'combo',.12,'从翻倒的货箱里漂出来的，一路漂到了这里，颜色都晒白了。'],
  ['生锈的闹钟',0,'mech',1,'rate',.07,'表盘锈得看不清了，可一到涨潮还是会响，吵得人睡不着觉。'],
  ['寄居蟹的旧居',0,'bio',2,'o2',2.5,'前后换过好几任住户，墙上还留着上一家给孩子量身高画的线。'],
  ['海带围巾',1,'bio',0,'o2',1.5,'用海带编的围巾，晾干以后有点扎脖子，泡回水里就又软了。'],
  ['渔夫的假牙',1,'tool',0,'val',.11,'大概是哪位渔夫打喷嚏的时候掉进海里的，门牙还缺了一颗。'],
  ['单筒望远镜',1,'tool',0,'rad',.06,'镜筒还能拉开，只是里面进了水，看什么都像隔着一层雾。'],
  ['发条海马',1,'mech',1,'drone',.35,'上紧发条还能游，就是总往左边偏，在缸里一圈一圈地转。'],
  ['会唱歌的海螺',1,'myst',2,'crit',.06,'凑近了能听见里面有人哼歌，调子有点跑，听久了倒也顺耳。'],
  ['船长的烟斗',2,'tool',0,'mus',.2,'从船长室的抽屉里找到的，凑近了闻，还有一点烟草味。'],
  ['走私账本',2,'tool',0,'val',.13,'封皮上写着菜谱，翻开来全是货名和价钱，字倒写得很工整。'],
  ['断掉的舵轮',2,'mech',0,'rate',.07,'从归期号上拆下来的，锈得很死，几个人一起也转不动它。'],
  ['铜潜水盔',2,'mech',1,'o2',3.5,'捞上来的时候里面住着一条小鱼，只好连水一起搬进馆里。'],
  ['船首人鱼像',2,'myst',2,'chain',.08,'晚上锁门的时候她望着窗户，早上开门，又好像望着门口。'],
  ['灯笼鱼台灯',3,'bio',0,'rad',.08,'它趴在灯座上不肯走，索性就当台灯用了，只是伸手会被咬。'],
  ['一罐荧光水母',3,'bio',0,'chain',.06,'白天看着像一罐清水，关了灯才看得见它们在里面慢慢地飘。'],
  ['瓶中闪电',3,'myst',0,'critD',.35,'暴风雨那天晚上收进瓶子里的，外面打雷的时候它也会跟着亮。'],
  ['深海收音机',3,'mech',1,'den',.12,'只收得到一个台，每天都播天气预报，照着它出门多半要淋雨。'],
  ['没有影子的鱼',3,'bio',2,'combo',.35,'灯照在它身上，后面什么影子也没有，看久了心里有点发毛。'],
  ['黑曜石匕首',4,'myst',0,'dmg',.25,'用火山玻璃磨成的，刃口到现在还很利，所以锁在玻璃柜里。'],
  ['耐热茶壶',4,'tool',0,'burst',.04,'放在热泉边上也烧不坏，不过要是拿来泡茶，茶叶会先糊掉。'],
  ['铁鳞蜗牛',4,'bio',0,'boss',.4,'住在热泉旁边的蜗牛，壳上裹着一层铁，放久了也会生锈。'],
  ['蒸汽心脏',4,'mech',1,'drone',.7,'说不清原来装在什么机器上，到现在还在一下一下地跳。'],
  ['火山之卵',4,'myst',2,'burst',.08,'摸着一直是温的，最近好像又热了一些，旁边最好别放纸。'],
  ['石板菜单',5,'tool',0,'mus',.4,'城里一家饭馆的菜单，刻在石板上，从头看到尾都是鱼。'],
  ['失语者面具',5,'myst',0,'crit',.07,'戴上以后就说不出话来，摘掉就好了，来参观的小孩都想试试。'],
  ['城门钥匙',5,'tool',0,'gold',.6,'拿在手里沉甸甸的，原来一直挂在城门里面，难怪外面的人打不开。'],
  ['沉没星盘',5,'mech',1,'rate',.12,'从前的人拿它在海上认星星，上面掉了一颗，留下一个小圆坑。'],
  ['最后的国王',5,'myst',2,'dmg',.7,'整副棋只找到这一颗，底下的绒布都磨没了，从前应该常有人下。'],
  ['倒流的沙漏',6,'mech',0,'o2',5,'沙子一直往上走，把它倒过来也还是往上走，没法拿来计时。'],
  ['空画框',6,'tool',0,'val',.35,'画不见了，框子背面贴着一张字条，说他出去写生，晚点回来。'],
  ['深渊来信',6,'myst',0,'luck',.4,'信封上写的是你的名字，邮戳上的日子却还没有到。'],
  ['鲸歌唱片',6,'bio',1,'combo',.5,'鲸鱼唱歌很慢，放了一整个下午，好像才刚唱完开头。'],
  ['祖父的怀表',6,'mech',1,'den',.2,'已经不走了，表盖里面贴着一张奶奶年轻时候的照片。'],
  ['最初的一滴海',6,'bio',2,'dmg',1.2,'瓶子里的水倒掉一点，过一会儿自己又满了，尝起来特别咸。'],
  ['深渊的牙',7,'myst',1,'dmg',1,'不知道是什么东西掉下来的牙，立起来比馆里的椅子还高。'],
  ['无声的钟',7,'mech',1,'rate',.14,'像是城里广场上的那一口，敲的时候手会发麻，就是听不见声音。'],
  ['黑珍珠母',7,'bio',1,'nova',.8,'黑得很彻底，把提灯凑到跟前，也看不见一点反光。'],
  ['第八片海的海图',7,'tool',1,'val',.7,'前面几片海都是印上去的，最后这片是后来有人用铅笔添的。'],
  ['会眨眼的石门',7,'tool',2,'mus',1,'看着只是一扇普通的石门，盯久了，会发现它悄悄眨了下眼。'],
  ['左脚拖鞋',7,'bio',2,'dmg',2.5,'和浅湾捡到的那只正好是一双，鞋底还看得出祖父写的名字。']
].map((a, i) => ({ id: i, n: a[0], z: a[1], tag: a[2], rar: a[3], k: a[4], v: a[5], d: a[6] }));

// 改装：x,y 是图上的格子；up 是父节点
const pct = x => (Math.round(x * 1000) / 10) + '%';
const UPS = [
  { id:'pw',  g:'芯', n:'灯芯',     x:0, y:0,  c:5,    k:1.4, max:Infinity, z:0, t:l=>`灯光伤害 ×1.15`, },
  { id:'rate',g:'频', n:'快闪',     x:0, y:-1, c:22,   k:1.62, max:12, z:0, p:'pw',  t:()=>'闪光频率 +7%' },
  { id:'rad', g:'罩', n:'大灯罩',   x:1, y:0,  c:28,   k:1.65, max:10, z:0, p:'pw',  t:()=>'灯光范围 +6%' },
  { id:'o2',  g:'瓶', n:'氧气瓶',   x:-1,y:0,  c:14,   k:1.6,  max:12, z:0, p:'pw',  t:()=>'氧气 +1.5 秒' },
  { id:'val', g:'秤', n:'鉴定秤',   x:0, y:1,  c:18,   k:1.7, max:Infinity, z:0, p:'pw', t:()=>'打捞收入 ×1.1' },
  { id:'den', g:'饵', n:'香饵',     x:-1,y:1,  c:70,   k:1.75, max:10, z:0, p:'o2',  t:()=>'海里的东西 +8%' },
  { id:'comb',g:'连', n:'手感',     x:1, y:1,  c:110,  k:1.75, max:10, z:0, p:'rad', t:()=>'连击加成上限 +10%' },
  { id:'crit',g:'焦', n:'聚焦',     x:1, y:-1, c:140,  k:1.8,  max:10, z:0, p:'rate',t:()=>'暴击率 +3%' },
  { id:'bub', g:'泡', n:'气泡网',   x:-2,y:0,  c:190,  k:1.85, max:8,  z:0, p:'o2',  t:()=>'捞起物品时 +1.5% 概率回氧' },
  { id:'mus', g:'报', n:'宣传海报', x:0, y:2,  c:90,   k:2, max:Infinity, z:0, p:'val', m:1, t:()=>'展馆收入 ×1.15' },
  { id:'slot',g:'台', n:'新展台',   x:1, y:2,  c:700,  k:14,   max:3,  z:0, p:'mus', m:1, t:()=>'展位 +1' },
  { id:'luck',g:'眼', n:'鉴宝眼',   x:-1,y:2,  c:600,  k:1.9,  max:8,  z:1, p:'mus', t:()=>'发现文物的几率 +12%' },
  { id:'auto',g:'舵', n:'自动舵',   x:-1,y:-1, c:1500, k:1,    max:1,  z:1, p:'rate',t:()=>'解锁自动驾驶：可以挂机连续下潜' },
  { id:'burst',g:'爆',n:'爆燃',     x:2, y:0,  c:1800, k:2,    max:8,  z:1, p:'rad', t:()=>'捞起物品时 +3% 概率爆炸' },
  { id:'critd',g:'棱',n:'棱镜',     x:2, y:-1, c:1400, k:1.9,  max:10, z:1, p:'crit',t:()=>'暴击伤害 +25%' },
  { id:'dron',g:'艇', n:'小艇',     x:0, y:-2, c:2500, k:26,   max:3,  z:1, p:'rate',t:()=>'小艇 +1，自动攻击' },
  { id:'gold',g:'金', n:'金鳞饵',   x:-2,y:1,  c:9e3,  k:1.9,  max:8,  z:1, p:'den', t:()=>'金鱼出现率 +20%' },
  { id:'drd', g:'桨', n:'艇载探灯', x:-1,y:-2, c:2.2e4,k:2,    max:12, z:2, p:'dron',t:()=>'小艇伤害 ×1.3' },
  { id:'boss',g:'叉', n:'鱼叉',     x:1, y:-2, c:1.6e4,k:1.9,  max:10, z:2, p:'dron',t:()=>'对守护者伤害 +20%' },
  { id:'chain',g:'电',n:'静电',     x:3, y:-1, c:4e4,  k:2.1,  max:8,  z:2, p:'critd',t:()=>'每次闪光命中 +2% 概率放电' },
  { id:'pw2', g:'双', n:'双芯',     x:3, y:0,  c:1.2e5,k:3.5,  max:8, z:2, p:'burst',t:()=>'灯光伤害 ×1.35' },
  { id:'val2',g:'拍', n:'拍卖行',   x:-2,y:2,  c:1.5e5,k:5,  max:6, z:2, p:'luck',t:()=>'打捞收入 ×1.25' },
  { id:'rate2',g:'疾',n:'疾闪',     x:2, y:-2, c:4e6,  k:2.6,  max:8,  z:3, p:'boss',t:()=>'闪光频率 +6%' },
  { id:'fren',g:'狂', n:'忘我',     x:2, y:1,  c:5e6,  k:4,    max:5,  z:3, p:'comb',t:()=>'连击满 30 后，伤害再 +20%' },
  { id:'mus2',g:'夜', n:'夜场',     x:2, y:2,  c:6e6,  k:4,    max:8,  z:3, p:'slot',t:()=>'展馆收入 ×1.5' },
  { id:'pw3', g:'日', n:'小太阳',   x:3, y:1,  c:2e8,  k:4.5,  max:12, z:4, p:'fren',t:()=>'灯光伤害 ×1.6' },
  { id:'val3',g:'冠', n:'皇家收藏', x:-3,y:1,  c:3e8,  k:7,  max:6, z:4, p:'gold',t:()=>'打捞收入 ×1.4' },
  { id:'tide',g:'潮', n:'听潮',     x:-3,y:0,  c:5e7,  k:6,    max:5,  z:4, p:'bub', t:()=>'涨潮时珍珠 +10%' },
  { id:'nova',g:'闪', n:'镁粉',     x:-3,y:-1, c:900,  k:2.1,  max:10, z:1, p:'f1',  t:()=>'大闪光威力 +30%' },
  { id:'f1',  g:'岔', n:'灯型',     x:-2,y:-1, c:260,  k:1, max:1, z:0, p:'bub', f:[['广角灯','范围 +35%，频率 -15%。适合清小东西'],['聚光灯','范围 -20%，伤害 +60%。适合打硬东西']] },
  { id:'f2',  g:'岔', n:'连锁',     x:3, y:-2, c:9e4,  k:1, max:1, z:2, p:'chain',f:[['烈性火药','爆炸范围 +45%，爆炸伤害 +50%'],['长臂电弧','放电多跳 4 下，放电伤害 +50%']] },
  { id:'f3',  g:'岔', n:'船队',     x:-2,y:-2, c:1.2e5,k:1, max:1, z:2, p:'drd', f:[['扩编','小艇多 2 艘，小艇伤害 +30%'],['归港','小艇全部收起，每艘让提灯伤害 +22%']] },
  { id:'f4',  g:'岔', n:'生意经',   x:-3,y:2,  c:4e5,  k:1, max:1, z:2, p:'val2',f:[['薄利多销','海里的东西 +40%，单价 -12%'],['只做精品','海里的东西 -30%，单价 +75%']] },
  { id:'f5',  g:'岔', n:'快门',     x:3, y:2,  c:2e7,  k:1, max:1, z:3, p:'mus2',f:[['连拍','大闪光充能快一倍，威力 -25%'],['长曝光','大闪光威力 ×2，范围 +25%']] }
];
for (const u of UPS) if (u.f) u.t = () => '二选一：' + u.f[0][0] + '，或' + u.f[1][0] + '。随时可以换';
const PUPS = [
  { id:'dmg',  g:'鲸', n:'鲸油灯芯', c:1, k:1.5, max:Infinity, t:()=>'灯光伤害 ×1.35' },
  { id:'val',  g:'客', n:'老主顾',   c:1, k:1.5, max:Infinity, t:()=>'所有收入 ×1.25' },
  { id:'start',g:'资', n:'启动资金', c:1, k:2,    max:8,  t:l=>'涨潮后的初始贝币增加' },
  { id:'auto', g:'舵', n:'老舵手',   c:2, k:1,    max:1,  t:()=>'永久解锁自动驾驶，移动更快' },
  { id:'slot', g:'厅', n:'扩建展厅', c:3, k:2.6,  max:5,  t:()=>'展位 +1，永久' },
  { id:'luck', g:'缘', n:'文物缘',   c:3, k:1.9,  max:6,  t:()=>'发现文物的几率 +25%' },
  { id:'off',  g:'夜', n:'夜班馆员', c:2, k:2,    max:4,  t:()=>'离线收入 +12.5%，时长 +4 小时' },
  { id:'warp', g:'航', n:'旧航线',   c:4, k:2,    max:5,  t:l=>'涨潮后，直接开放的海域 +1' },
  { id:'buy',  g:'管', n:'管家',     c:8, k:1,    max:1,  t:()=>'自动购买改装' },
  { id:'drone',g:'艇', n:'老伙计',   c:6, k:4,    max:2,  t:()=>'小艇 +1，永久' },
  { id:'show', g:'展', n:'策展名家', c:7, k:2,    max:6,  t:()=>'展品的能力效果 +15%' },
  { id:'boss', g:'识', n:'老相识',   c:6, k:2.2,  max:4,  t:()=>'守护者出现更快，对其伤害 +40%' },
  { id:'tide', g:'潮', n:'观潮台',   c:5, k:3,    max:2,  t:()=>'涨潮时可选潮汐 +1' },
  { id:'echo', g:'影', n:'余晖',     c:12,k:2,    max:5,  t:()=>'+7% 概率闪两次' },
  { id:'lamp', g:'副', n:'副灯',     c:20,k:5,    max:2,  t:l=>l?'副灯伤害提高到 100%':'多一盏副灯，跟在提灯对侧，伤害 50%' }
];
const TIDES = [
  { id:'calm', n:'平潮',   d:'没有变化。', f:{} },
  { id:'shoal',n:'鱼群潮', d:'海里的东西多 80%，每件便宜 25%。', f:{ den:1.8, val:.75 } },
  { id:'black',n:'黑潮',   d:'灯光范围 -25%，但这次珍珠 +40%。', f:{ rad:.75, pearl:1.4 } },
  { id:'rapid',n:'急潮',   d:'氧气减少四成，伤害 ×2.2。', f:{ o2:.6, dmg:2.2 } },
  { id:'gild', n:'金潮',   d:'收入 ×2，所有东西更硬（血量 ×1.5）。', f:{ val:2, hp:1.5 } },
  { id:'storm',n:'雷潮',   d:'放电概率 +20%，暴击率归零。', f:{ chain:.2, nocrit:1 } },
  { id:'hush', n:'静潮',   d:'连击没有加成，展馆收入 ×5。', f:{ nocombo:1, mus:5 } },
  { id:'relic',n:'遗潮',   d:'文物几率 ×2.5，打捞收入 -25%。', f:{ luck:2.5, val:.75 } },
  { id:'clock',n:'机潮',   d:'多 2 艘小艇，提灯伤害 -30%。', f:{ drones:2, dmg:.7 } }
];
const SETN = ZONES.map(z => z.n).concat('渊底');
// 深渊每 5 层换一条规则
const RULES = [
  { n:'静水', d:'没有变化。' },
  { n:'箱潮', d:'铁箱大量出现。', w:{ chest:5 } },
  { n:'磁暴', d:'水母大量出现。', w:{ jelly:5 } },
  { n:'河豚季', d:'河豚大量出现。', w:{ puffer:6 } },
  { n:'逆流', d:'物品移动加快，收入 +50%。', sp:4, val:1.5 },
  { n:'金雨', d:'金鱼大量出现。', gold:9 },
  { n:'永夜', d:'视野变暗，收入 +80%。', dark:1, rad:.85, val:1.8 },
  { n:'沸腾', d:'熔岩石大量出现。', w:{ hot:6 } },
  { n:'石语', d:'符石大量出现。', w:{ rune:6 } }
];
const ruleOf = (z, ab) => z === 6 ? RULES[Math.floor(ab / 5) % RULES.length] : null;
// 守护者的招式；深渊里的回声会轮流模仿前六位
const MOVES = [
  { n:'缩壳', t:'缩壳时无敌，大闪光可以打断' },
  { n:'横冲', t:'会突然冲到另一边' },
  { n:'锁链', t:'先打碎三条锁链' },
  { n:'熄灯', t:'视野变暗，弱点伤害 ×6' },
  { n:'喷发', t:'躲开红圈，被烫到会扣氧气' },
  { n:'石盾', t:'按 1、2、3 的顺序照亮符石' }
];
const moveOf = (z, ab) => z === 6 ? ab % 6 : z;
const SETB = [
  { k:'dmg', v:1.3, t:'灯光伤害 ×1.3' }, { k:'o2', v:4, t:'氧气 +4 秒' }, { k:'val', v:1.4, t:'打捞收入 ×1.4' },
  { k:'chain', v:.05, t:'放电概率 +5%' }, { k:'dmg', v:1.6, t:'灯光伤害 ×1.6' }, { k:'val', v:1.8, t:'打捞收入 ×1.8' }, { k:'dmg', v:2.5, t:'灯光伤害 ×2.5' }, { k:'dmg', v:3, t:'灯光伤害 ×3' }
];
const LETTERS = [
  ['第一封信','　　这封信我放在寄居蟹那里了。本来想压在馆里的抽屉底下，又怕受潮，想想还是交给它，它什么东西都往家里搬，倒没见它往外扔过。\n　　馆里你也看见了，没剩什么。头几年手头紧，我先是把楼上那几件卖了，想着缓过来再去捞，谁知道后来越卖越多，我自己的腿脚也不行了，就一直空到现在。说起来有点对不住你，交到你手里的是这么个空房子。不过灯还在，就是门后那盏，有人来问过价钱，我没有卖，你拿去用吧。\n　　浅湾外面是海藻林，水倒不深，就是海带长得密，我头一回进去转了半天才出来。你去的时候慢一点，沿着有光的地方走。'],
  ['第二封信','　　老龟没有撞着你吧？我应该早点跟你说的，它睡觉的时候不喜欢有人从旁边过，我开头不知道，吃过它几回亏。你奶奶说，你空着手到人家门口去，人家当然不高兴，就叫我去菜场要点白菜叶子带上。我当时还笑她，没想到真的有用，日子久了它见了我，就慢吞吞地往旁边让一让。\n　　再往下有一片沉船，东西比海藻林里多，馆里从前摆的那些，大半是从那里捞上来的。船舱可以进去，只是木头泡得太久，有的地方一碰就塌，你先拿灯照一照再往里走。\n　　这几天一直下雨，我的膝盖又疼起来了，先写到这里。'],
  ['第三封信','　　下面那条大船你应该看见了，它叫归期号。这件事我没怎么跟家里人提过，其实当年我也要坐那条船走的，票都买好了。头天晚上几个同船的人一起吃饭，大家都很高兴，有个姓周的还说，到了那边要请我去他家里住。结果第二天早上闹钟没有响，我跑到码头，船已经开了。我那时候年轻，气得不行，站在码头上就把闹钟扔进了海里。\n　　船出事的消息是过了些日子才传回来的。我也说不上来当时是什么心情，只是夜里总想起那顿饭。以后我下海，多少也是为了找那只闹钟，想把它好好收起来，可是一直没有找到，也许早就冲到别的地方去了。你要是碰上，就带回馆里放着吧。\n　　沉船下面那一段没有光，你把灯弄好了再去，不要急着赶路。'],
  ['第四封信','　　磷光谷好看吧？我以前常去，也不一定是去捞东西，有时候就是想去看看。你奶奶不会水，我跟她讲了好多遍，她都想象不出来，有一年夏天我就借了条船，晚上划到谷口上面，把灯关了让她自己看。那天风有点大，我一直催她回去，她总说再看一会儿，结果着了凉，在家里躺了好几天。不过以后一说起来，她还是说那回去得值。\n　　再往前水会慢慢热起来，那边有些石头柱子，一直往外冒黑烟，你离远一点，也不要拿手去扶。我手背上那块疤就是在那里烫的，你小时候还问过我是怎么弄的，我好像跟你说是炒菜溅的油。'],
  ['第五封信','　　热泉那边的气味不好闻，衣服回来要多洗两遍。我那时候嫌麻烦，随手往柜子里一塞，弄得一柜子的衣服都有味道，你奶奶跟我生了好大的气。\n　　下面就是那座城了。我最早是听码头上一个老水手说的，他爱喝酒，他的话大家都不大信，我起先也不信，可是听他讲得多了，连城门朝哪边开都说得清清楚楚，我就想，去看看也不要紧。这一找就找了好些年，中间有几回都不打算找了。真找到的时候城门关着，我推不动，就趴在门缝上往里看，看见广场上好像挂着一口大钟，再想看清楚一点，氧气已经不够了。\n　　我后来又去过，没有再找到那条路。你要是进得去，替我看看那口钟还在不在，说不定是我看错了。'],
  ['第六封信','　　城里你都走过了吧，真替你高兴。这些事我以前常讲给你爸听，他小时候睡觉前总要我讲，讲得跟上回不一样了，他还要纠正我。长大以后他就不爱听了，劝我不要再下海，说我这么大年纪，家里人要担心的。他说得也对，我嘴上不承认，那阵子我们两个话都少了。后来他去外地上班，我送他上了车回来，看见那件旧潜水服搭在椅子上，破了的地方都补过了，针脚粗得很，一看就是他自己缝的。\n　　城的后面有一道沟，很深，我放过绳子，家里能找到的绳子都接上了，还是没有到底。里面是什么样子我不知道，也没有办法告诉你。你要是想去，就自己拿主意，觉得不对就上来，不要逞强，这一点不要学我。'],
  ['最后一封信','　　这封信写好以后，我打算绑块石头，从沟口上面放下去。能不能到你手里，我也没有把握，要是你正在看，那就是收到了。\n　　下面我没有去过，没有什么可以教你的，就说说家里吧。馆里最里面那面墙，下午晒得到太阳，怕晒的东西不要往那里放，这个我以前忘了跟你说。大门的锁不大灵，要往上提一下才锁得住。从前礼拜天人多，都是你奶奶在门口卖票，她喜欢跟人说话，说着说着就忘了收钱，我还为这个说过她，现在想想也没有什么要紧。以后来的人多了，有小孩子在厅里跑来跑去，你就让他们跑吧。\n　　信写得有点长了，你奶奶在叫我吃饭。你也不要一直在下面待着，天黑了就上来。']
];

const has = (S, id) => (S.rel[id] || 0) > 0;
const NEED = [1, 3, 6, 10, 16]; while (NEED.length < 60) NEED.push(Math.ceil(NEED[NEED.length - 1] * 1.5));   // 每级所需总件数
const rlv = c => { let l = 0; while (l < 60 && c >= NEED[l]) l++; return l; };
const rneed = l => NEED[l];
const setDone = (S, z) => RELICS.every(r => r.z !== z || has(S, r.id));
const fk = (S, id) => S.up[id] ? (S.fk[id] === 2 ? 2 : 1) : 0;
const zval = (S, z) => ZONES[z].val * (z === 6 ? Math.pow(AB_VAL, S.abyss) : 1);
const zhp = (S, z) => ZONES[z].hp * (z === 6 ? Math.pow(AB_HP, S.abyss) : 1);
const bhp = (S, z) => ZONES[z].bhp * (z === 6 ? Math.pow(AB_HP, S.abyss) : 1);
const lv = (S, id) => S.up[id] || 0, plv = (S, id) => S.pu[id] || 0;
const COLS = 4;

function fresh() {
  return { v: 1, coins: 0, run: 0, life: 0, pearls: 0, ptot: 0, up: {}, pu: {}, rel: {}, hall: [], deep: 0, best: 0,
    kills: [0,0,0,0,0,0,0], abyss: 0, abBest: 0, tide: 'calm', tides: 0, pity: 0, ach: {}, letters: 0, zone: 0, fk: {}, q: [], qn: 0, name: '', pub: 1, title: '', skin: 'base', wall: 'base', day: { d: 0, best: 0, medal: 0, tries: 0, fd: 0, fg: 0 }, likes: [], fl: 0, got: 0, rt: 0, shown: 0,
    sold: {}, st: { dives: 0, breaks: 0, combo: 0, time: 0, gold: 0, rune: 0, boss: 0, chain: 0, best: 0, nova: 0, nvc: 0, quest: 0, clutch: 0, day: 0, silver: 0, goldm: 0 }, last: 0, opt: { snd: 1, mus: 0, fx: 1, auto: 0, buy: 1, song: 1, nv: 0 } };
}
function hallInfo(S, slots) {
  const cnt = { bio:0, tool:0, mech:0, myst:0 }, adj = [], h = S.hall;
  for (let i = 0; i < slots; i++) {
    const id = h[i]; if (id == null) { adj[i] = 0; continue; }
    const t = RELICS[id].tag; cnt[t]++; let a = 0;
    const nb = [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS];
    for (const j of nb) if (j >= 0 && j < slots && h[j] != null && RELICS[h[j]].tag === t) a++;
    adj[i] = a;
  }
  return { cnt, adj };
}
// 荣誉之路：成就攒够数量，解锁真正有用的东西
const HONOR = [
  [3,  'skin','bone',  '鲸骨灯',     '提灯外观'],
  [6,  'wall','coral', '珊瑚厅',     '展馆墙面'],
  [9,  'perk','charge','胸有成竹',   '下潜时大闪光已充能一半'],
  [12, 'title','diver','称号「拾遗人」','称号'],
  [15, 'perk','quest', '多接一单',   '同时接 3 个委托'],
  [18, 'skin','star',  '星光灯',     '提灯外观'],
  [21, 'perk','slot',  '名馆展台',   '展位 +1，永久'],
  [25, 'wall','star',  '星空厅',     '展馆墙面'],
  [28, 'title','keeper','称号「守灯人」','称号'],
  [31, 'perk','pearl', '潮汐亲缘',   '涨潮珍珠 +15%'],
  [35, 'skin','heart', '鲸心灯',     '提灯外观'],
  [39, 'perk','income','馆藏名录',   '全部收入 ×1.4'],
  [43, 'wall','gold',  '黄金厅',     '展馆墙面'],
  [45, 'title','sea',  '称号「海的馆长」','称号']
];
const achN = S => Object.keys(S.ach).length;
const hon = (S, id) => { const h = HONOR.find(x => x[2] === id && x[1] === 'perk'); return !!h && achN(S) >= h[0]; };
const owned = (S, kind) => HONOR.filter(h => h[1] === kind && achN(S) >= h[0]).map(h => h[2]);
const slotsOf = S => Math.min(16, 3 + (hon(S, 'slot') ? 1 : 0) + lv(S, 'slot') + plv(S, 'slot') + Math.min(5, S.best));
const relMul = l => 1 + .2 * (l - 1);
const appeal = (r, l) => [1, 2.2, 5][r.rar] * (1 + r.z * .6) * (1 + .3 * (l - 1));
const achMul = S => 1 + .02 * Object.keys(S.ach).length;

function calc(S) {
  const T = (TIDES.find(t => t.id === S.tide) || TIDES[0]).f, L = id => lv(S, id), P = id => plv(S, id);
  const slots = slotsOf(S), hi = hallInfo(S, slots), e = {};
  let ap = 0;
  const showm = 1 + .15 * P('show'), shown = new Set();
  for (let i = 0; i < slots; i++) {
    const id = S.hall[i]; if (id == null) continue;
    const r = RELICS[id], l = rlv(S.rel[id]), am = 1 + .15 * hi.adj[i];
    e[r.k] = (e[r.k] || 0) + r.v * relMul(l) * am * showm;
    ap += appeal(r, l) * am; shown.add(id);
  }
  for (const id in S.rel) if (!shown.has(+id)) ap += .15 * appeal(RELICS[id], rlv(S.rel[id]));
  const E = k => e[k] || 0, c = hi.cnt;
  let sd = 1, sv = 1, so = 0, sc = 0;
  for (let z = 0; z < 8; z++) if (setDone(S, z)) { const b = SETB[z]; if (b.k === 'dmg') sd *= b.v; else if (b.k === 'val') sv *= b.v; else if (b.k === 'o2') so += b.v; else sc += b.v; }
  const am = achMul(S) * (hon(S, 'income') ? 1.4 : 1), all = am * Math.pow(1.25, P('val')) ;
  const s = { slots, hi, ap, T }, F = id => fk(S, id), f1 = F('f1'), f2 = F('f2'), f3 = F('f3'), f4 = F('f4'), f5 = F('f5'), R = ruleOf(S.deep, S.abyss) || {};
  const boats = L('dron') + P('drone') + (c.mech >= 3 ? 1 : 0) + (T.drones || 0) + (f3 === 1 ? 2 : 0);
  s.dmg = 3 * Math.pow(1.15, L('pw')) * Math.pow(1.35, L('pw2')) * Math.pow(1.6, L('pw3')) * Math.pow(1.35, P('dmg')) * (1 + E('dmg')) * sd * (T.dmg || 1) * (f1 === 2 ? 1.6 : 1) * (f3 === 2 ? 1 + .22 * boats : 1);
  s.rate = Math.min(9, 1.8 * (1 + .07 * L('rate') + .06 * L('rate2') + E('rate') + (c.mech >= 5 ? .2 : 0)) * (f1 === 1 ? .85 : 1));
  s.rad = Math.min(210, 60 * (1 + .06 * L('rad') + E('rad')) * (T.rad || 1) * (f1 === 1 ? 1.35 : f1 === 2 ? .8 : 1));
  s.o2 = Math.min(60, (18 + 1.5 * L('o2') + E('o2') + so) * (c.bio >= 5 ? 1.25 : 1) * (T.o2 || 1));
  s.crit = T.nocrit ? 0 : Math.min(1, .02 + .03 * L('crit') + E('crit'));
  s.critD = 2 + .25 * L('critd') + E('critD') + (c.myst >= 3 ? .75 : 0);
  s.chain = Math.min(.6, .02 * L('chain') + E('chain') + sc + (T.chain || 0));
  s.burst = Math.min(.5, .03 * L('burst') + E('burst'));
  s.bub = Math.min(.3, .015 * L('bub') + (c.bio >= 3 ? .08 : 0));
  s.den = Math.min(3.2, (1 + .08 * L('den') + E('den')) * (T.den || 1) * (f4 === 1 ? 1.4 : f4 === 2 ? .7 : 1));
  s.val = Math.pow(1.1, L('val')) * Math.pow(1.25, L('val2')) * Math.pow(1.4, L('val3')) * (1 + E('val')) * (c.tool >= 3 ? 1.1 : 1) * sv * all * (T.val || 1) * (f4 === 1 ? .88 : f4 === 2 ? 1.75 : 1);
  s.cap = T.nocombo ? 0 : .5 + .1 * L('comb') + E('combo');
  s.luck = (1 + .12 * L('luck') + .25 * P('luck') + E('luck')) * (T.luck || 1);
  s.mus = Math.pow(1.15, L('mus')) * Math.pow(1.5, L('mus2')) * (1 + E('mus')) * (1 + .01 * Math.min(20, S.got || 0)) * (c.tool >= 5 ? 1.4 : 1) * all * (T.mus || 1);
  s.drones = f3 === 2 ? 0 : boats;
  s.drD = .45 * Math.pow(1.3, L('drd')) * (1 + E('drone')) * (c.mech >= 5 ? 2 : 1) * (f3 === 1 ? 1.3 : 1);
  s.gold = (1 + .2 * L('gold') + E('gold'));
  s.boss = (1 + .2 * L('boss') + E('boss')) * (1 + .4 * P('boss'));
  s.fren = 1 + .2 * L('fren');
  s.echo = .07 * P('echo');
  s.critB = c.myst >= 5 ? .2 : 0; s.hold = c.bio >= 3 ? 3.4 : 2.2; s.bioC = c.bio >= 5 ? .009 : 0; s.box = c.tool >= 5 ? 2 : 1;
  s.bR = f2 === 1 ? 1.45 : 1; s.bD = f2 === 1 ? 1.5 : 1; s.zN = f2 === 2 ? 4 : 0; s.zD = f2 === 2 ? 1.5 : 1;
  s.nova = S.best >= 1 ? (1 + .3 * L('nova') + E('nova')) * (f5 === 1 ? .75 : f5 === 2 ? 2 : 1) : 0; s.chg = f5 === 1 ? 2 : 1; s.nR = f5 === 2 ? 1.25 : 1;
  s.lamp2 = P('lamp') ? P('lamp') * .5 : 0;
  s.auto = L('auto') + P('auto');
  s.inc = ap * .035 * zval(S, S.deep) * s.mus;             // 每秒门票：看吸引力，也看这一潮潜得多深
  s.need = z => Math.ceil(ZONES[z].need * (1 - .15 * P('boss')) * (z < 6 && S.best > z ? .5 : 1));
  return s;
}
const cost = (u, l) => Math.ceil(u.c * Math.pow(u.k, l));
function visible(S, u) {
  if (lv(S, u.id)) return true;
  if (S.deep < u.z) return false;
  if (u.m && !Object.keys(S.rel).length) return false;
  return !u.p || lv(S, u.p) > 0;
}
function buy(S, u) {
  const l = lv(S, u.id), c = cost(u, l);
  if (l >= u.max || S.coins < c || !visible(S, u)) return false;
  S.coins -= c; S.up[u.id] = l + 1; return true;
}
function buyP(S, u) {
  const l = plv(S, u.id), c = cost(u, l);
  if (l >= u.max || S.pearls < c) return false;
  S.pearls -= c; S.pu[u.id] = l + 1; return true;
}
// 管家：先买相对便宜的，让曲线更平滑
function autobuy(S) {
  let n = 0;
  for (let g = 0; g < 60; g++) {
    let b = null, bc = Infinity;
    for (const u of UPS) { const l = lv(S, u.id); if (l < u.max && visible(S, u)) { const c = cost(u, l) * (u.id === 'pw' || u.id === 'val' ? .8 : u.id === 'mus' ? 1.5 : 1); if (c < bc) { bc = c; b = u; } } }
    if (!b || !buy(S, b)) break; n++;
  }
  return n;
}
function earn(S, c) { S.coins += c; S.run += c; S.life += c; }
const TIDE_MIN = 180, canTide = S => S.deep >= 3 && S.rt >= TIDE_MIN;      // 每轮至少下潜 3 分钟，免得开局就反复涨潮刷珍珠
function pearlGain(S, st) {
  if (!canTide(S)) return 0;
  st = st || calc(S);
  // 潜得越深珍珠越多；赚得多只是锦上添花
  const base = [0, 0, 0, 20, 40, 80, 150][S.deep] * Math.pow(1.1, S.abyss), rich = 1 + Math.max(0, Math.log10(S.run / 1e5)) / 25;
  return Math.floor(base * rich * (st.T.pearl || 1) * (1 + .1 * lv(S, 'tide')) * (hon(S, 'pearl') ? 1.15 : 1));
}
function rollTides(S, rnd) {
  const n = 3 + plv(S, 'tide'), pool = TIDES.slice(1), out = [TIDES[0]];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor((rnd || Math.random)() * pool.length), 1)[0]);
  return out;
}
function doTide(S, tid) {
  const g = pearlGain(S);
  S.pearls += g; S.ptot += g; S.tides++; S.tide = tid || 'calm';
  S.up = {}; S.run = 0; S.abyss = 0; S.kills = [0,0,0,0,0,0,0]; S.pity = 0; S.avg = 0; S.stuck = 0; S.rt = 0; S.q = [];
  S.coins = plv(S, 'start') ? 40 * Math.pow(9, plv(S, 'start') - 1) : 0;
  S.deep = S.zone = Math.min(plv(S, 'warp'), 5);
  return g;
}
function addRelic(S, id) {
  const a = rlv(S.rel[id] || 0); S.rel[id] = (S.rel[id] || 0) + 1; const b = rlv(S.rel[id]);
  const isNew = a === 0;
  if (isNew) { const n = slotsOf(S); for (let i = 0; i < n; i++) if (S.hall[i] == null) { S.hall[i] = id; break; } }
  return { id, isNew, up: b > a, lv: b };
}
function rollRelic(S, z, rnd) {
  const w = [10, 4, 1.3], list = RELICS.filter(r => r.z === z);
  let t = 0; const ws = list.map(r => { const x = w[r.rar] * (has(S, r.id) ? 1 : 1.6); t += x; return x; });
  let k = rnd() * t; for (let i = 0; i < list.length; i++) { k -= ws[i]; if (k <= 0) return list[i].id; }
  return list[0].id;
}
// 一键布展：同类相邻、吸引力优先；focus 指定主打标签
function arrange(S, focus) {
  const n = slotsOf(S), own = Object.keys(S.rel).map(Number);
  const score = id => { const r = RELICS[id]; return appeal(r, rlv(S.rel[id])) * (r.tag === focus ? 100 : 1); };
  const pick = own.sort((a, b) => score(b) - score(a)).slice(0, n);
  const by = {}; pick.forEach(id => (by[RELICS[id].tag] = by[RELICS[id].tag] || []).push(id));
  const order = Object.values(by).sort((a, b) => b.length - a.length).flat();
  const path = []; for (let r = 0; r * COLS < 16; r++) for (let c = 0; c < COLS; c++) path.push(r * COLS + (r % 2 ? COLS - 1 - c : c));
  S.hall = Array(16).fill(null); path.filter(i => i < n).forEach((p, i) => { if (order[i] != null) S.hall[p] = order[i]; });
}

// 一次下潜
const S_ = (S, k) => { S.st[k] = (S.st[k] || 0) + 1; };
const bossHere = (S, z) => z < 6 ? S.best <= z : (S.abyss + 1) % 5 === 0;
class Dive {
  constructor(S, st, z, o) {
    o = o || {}; this.S = S; this.s = st; this.z = z; this.W = o.W || 900; this.H = o.H || 560; this.rnd = o.rnd || Math.random;
    this.boss = null; this.demo = !!o.demo; this.e = []; this.q = []; this.ev = []; this.t = 0; this.o2 = this.max = st.o2 + (o.boss ? 4 : 0);
    this.lx = this.W / 2; this.ly = this.H / 2; this.pt = 0; this.sp = 0; this.combo = 0; this.ct = 0; this.top = 0; this.heat = 0;
    this.coins = 0; this.n = 0; this.found = []; this.over = false; this.win = false; this.rune = []; this.uid = 1; this.o2got = 0; this.chN = 26 / st.chg; this.ch = hon(S, 'charge') ? this.chN / 2 : 0; this.man = false; this.cnt = {}; this.nvBest = 0; this.hz = []; this.dark = 0; this.winT = 0; this.glow = 0; this.spring = null; this.pot = 0; this.up = 0; this.out = ''; this.risk = !o.boss && S.st.dives >= 2; this.line = st.o2 * .3;
    this.R = ruleOf(z, S.abyss) || {}; this.rad = st.rad * (this.R.rad || 1); this.evT = (S.st.dives < 2 ? 99 : 6) + this.rnd() * 6; this.first = bossHere(S, z);
    this.hpB = zhp(S, z) * (st.T.hp || 1); this.vB = zval(S, z) * st.val * (this.R.val || 1);
    this.target = Math.round(24 * st.den); this.dr = [];
    const ds = this.demo ? 0 : st.drones; for (let i = 0; i < ds; i++) this.dr.push({ x: this.W / 2 + i * 30, y: 40, t: i * .2, tg: null, a: 0 });
    for (let i = 0; i < this.target * .8; i++) this.spawn(true);
    if (o.boss) { const h = bhp(S, z) * (st.T.hp || 1); this.boss = { id: 0, k: 'boss', x: this.W / 2, y: this.H * .45, r: 105, hp: h, mx: h, a: 0, wx: 0, wy: 0, hit: 0, bx: 0, mv: moveOf(z, S.abyss), cd: 2, act: 0, stun: 0, ph: 0, pt: 0, gate: this.first, need: 0, done: 0, held: 0, off: 0, tof: 0, side: 1 }; }
  }
  spawn(init) {
    const r = this.rnd, zt = ZONES[this.z].types; let k;
    const wt = a => TYPES[a].w * (this.R.w && this.R.w[a] || 1) * (a === 'chest' || a === 'crate' ? this.s.box : 1);
    if (!init && !this.demo && r() < .006 * this.s.gold * (this.R.gold || 1)) k = 'gold';
    else { let t = 0; for (const a of zt) t += wt(a); let x = r() * t; for (const a of zt) { x -= wt(a); if (x <= 0) { k = a; break; } } }
    const T = TYPES[k], m = 34, side = r() < .5 ? -1 : 1, hp = this.hpB * T.hp * (.85 + r() * .3);
    const mov = k === 'fish' || k === 'gold';
    const e = { id: this.uid++, k, r: T.r, hp, mx: hp, v: T.v, x: m + r() * (this.W - 2 * m), y: 60 + r() * (this.H - 100), a: r() * 6.28, hit: 0, age: init ? 1 : 0, c: Math.floor(r() * 3) };
    if (mov) { e.vx = side * T.sp * (.7 + r() * .6); e.vy = 0; if (!init) e.x = side > 0 ? -20 : this.W + 20; e.age = 1; }
    else { const a = r() * 6.28; e.vx = Math.cos(a) * T.sp * (this.R.sp || 1); e.vy = Math.sin(a) * T.sp * (this.R.sp || 1); }
    this.e.push(e); if (k === 'gold') this.ev.push({ t: 'goldin', x: e.x, y: e.y }); return e;
  }
  hurt(e, d, src) {
    if (e.dead || e.age < .15) return;
    if (e === this.boss) {                                     // 防御、阶段：首战必须打完三段，不会被秒
      if (e.guard && src !== 'nova') d *= e.mv === 2 ? .2 : .06;
      if (e.gate) { const fl = Math.max(e.mx * (1 - (e.ph + 1) / 3), e.mx * .001); if (e.hp - d <= fl) { if (e.pt < (this.z ? 7 : 5) || !e.done) { d = Math.max(0, e.hp - fl); if (!e.held) { e.held = 1; this.ev.push({ t: 'held', x: e.x, y: e.y }); } } else if (e.ph < 2) { d = Math.max(0, e.hp - fl); e.ph++; e.pt = 0; e.cd = 0; e.done = e.held = e.mvd = 0; this.ev.push({ t: 'phase', x: e.x, y: e.y, ph: e.ph }); } } }
    }
    e.hp -= d; e.hit = 1;
    if (this.ev.length < 260) this.ev.push({ t: 'hit', x: e.x, y: e.y, d, src });
    if (e.hp <= 0) { e.dead = true; e === this.boss ? this.bossDown() : this.brk(e); }
  }
  brk(e) {
    const s = this.s, r = this.rnd, S = this.S;
    this.n++; this.combo++; this.ct = s.hold; if (this.combo > this.top) this.top = this.combo;
    this.cnt[e.k] = (this.cnt[e.k] || 0) + 1; if (s.nova && this.ch < this.chN) { this.ch++; if (this.ch >= this.chN) this.ev.push({ t: 'ready' }); }
    let v = this.vB * e.v * (1 + Math.min(s.cap, this.combo * .015)) * (this.man ? 1.25 : 1) * (this.glow > 0 ? 2 : 1);
    v *= this.danger(); this.pay(v); this.ev.push({ t: 'brk', k: e.k, x: e.x, y: e.y, v, combo: this.combo, c: e.c });
    if (r() < s.bub) this.air(1, e);
    if (e.k === 'puffer') this.q.push({ t: .09, x: e.x, y: e.y, R: 105 * s.bR, d: 4 * s.bD });
    else if (r() < s.burst) this.q.push({ t: .09, x: e.x, y: e.y, R: 85 * s.bR, d: 2.5 * s.bD });
    if (e.k === 'jelly') this.zap(e, 5, 3);
    if (e.k === 'hot') { this.heat = 2.6; this.ev.push({ t: 'heat', x: e.x, y: e.y }); }
    if (e.k === 'gold') { S.st.gold++; this.air(1.5, e); }
    if (e.k === 'rune') {
      if (this.rune.length && this.rune[0] !== e.c) this.rune = [];
      this.rune.push(e.c);
      if (this.rune.length >= 3) { const b = this.vB * 25; this.pay(b); this.rune = []; S.st.rune++; this.ev.push({ t: 'rune', x: e.x, y: e.y, v: b, c: e.c }); }
    }
    S.pity++;
    const first = !Object.keys(S.rel).length;
    if (first ? S.pity >= 12 : (r() < .0085 * s.luck * (e.k === 'chest' ? 4 : e.k === 'gold' ? 8 : 1) || S.pity > 170 / s.luck)) this.relic(rollRelic(S, this.z, r), e);
  }
  // 险区：氧气见底时收入最高 3 倍，但要自己上浮才带得走
  danger() { return this.risk && !this.win && this.o2 < this.line ? 1 + 2 * (1 - this.o2 / this.line) : 1; }
  pay(v) { if (this.risk && !this.win && this.o2 < this.line) this.pot += v; else this.coins += v; }
  surface() { if (this.up || this.over || this.win) return; if (this.boss) { this.end(); return; } this.up = 1.1; this.clutch = this.risk && this.o2 < 3.2; this.ev.push({ t: 'surface' }); }
  relic(id, e) { this.S.pity = 0; const g = addRelic(this.S, id); this.found.push(g); this.ev.push({ t: 'relic', x: e.x, y: e.y, g }); }
  air(x, e) { const cap = this.max * .6; if (this.o2got > cap) return; this.o2got += x; this.o2 = Math.min(this.max, this.o2 + x); this.ev.push({ t: 'air', x: e.x, y: e.y }); }
  zap(from, n, m) {
    n += this.s.zN; m *= this.s.zD; let c = from; const pts = [[from.x, from.y]], used = new Set([from.id]);
    this.S.st.chain++;
    for (let i = 0; i < n; i++) {
      let b = null, bd = 190 * 190;
      for (const o of this.e) if (!o.dead && !used.has(o.id)) { const d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2; if (d < bd) { bd = d; b = o; } }
      if (this.boss && !this.boss.dead && !used.has(0) && (this.boss.x - c.x) ** 2 + (this.boss.y - c.y) ** 2 < 260 * 260 && !b) b = this.boss;
      if (!b) break; used.add(b.id); pts.push([b.x, b.y]); this.q.push({ t: .04 * (i + 1), one: b, d: m }); c = b;
    }
    if (pts.length > 1) this.ev.push({ t: 'zap', pts });
  }
  dmg() { const s = this.s; return s.dmg * (this.combo >= 30 ? s.fren : 1) * (1 + Math.min(2, this.combo * s.bioC)); }
  flash(x, y, R, mul, src) {
    const s = this.s, D = this.dmg() * mul, R2 = l => (R + l) * (R + l);
    this.ev.push({ t: 'pulse', x, y, R, src });
    for (const e of this.e) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < R2(e.r * .6)) {
      const cr = this.rnd() < s.crit; this.hurt(e, D * (cr ? s.critD : 1), cr ? 'crit' : src);
      if (cr && this.rnd() < s.critB) this.q.push({ t: .06, x: e.x, y: e.y, R: 80 * s.bR, d: 2 * s.bD });
      if (src !== 'dr' && this.rnd() < s.chain) this.zap(e, 3, 1.5);
    }
    const b = this.boss;
    if (b && !b.dead && (b.x - x) ** 2 + (b.y - y) ** 2 < R2(b.r)) {
      const wk = !b.guard && (b.x + b.wx - x) ** 2 + (b.y + b.wy - y) ** 2 < (R * .75 + 14) ** 2, cr = this.rnd() < s.crit;
      this.hurt(b, D * s.boss * (wk ? (b.stun > 0 ? 5 : this.dark > 0 ? 6 : 3) : 1) * (cr ? s.critD : 1), wk ? 'weak' : cr ? 'crit' : src);
      if (wk) { this.ct = Math.max(this.ct, 1.2); if (src === 'lamp' && s.nova && this.ch < this.chN) { this.ch = Math.min(this.chN, this.ch + .8); if (this.ch >= this.chN) this.ev.push({ t: 'ready' }); } }
    }
    if (b && b.sh && src !== 'dr') { const p = this.stone(b.need); if ((p.x - x) ** 2 + (p.y - y) ** 2 < (R + 12) ** 2) { b.need++; this.ev.push({ t: 'stone', x: p.x, y: p.y, i: b.need }); if (b.need >= 3) this.crack(5); } }
  }
  stone(i) { const b = this.boss, a = b.a * .55 + i * 2.094 + b.sp; return { x: Math.max(30, Math.min(this.W - 30, b.x + Math.cos(a) * 170)), y: Math.max(70, Math.min(this.H - 40, b.y + Math.sin(a) * 135)) }; }
  crack(t) { const b = this.boss; b.guard = 0; b.sh = 0; b.act = 0; b.done = 1; b.stun = t; b.cd = t + 3.5; this.dark = 0; for (const e of this.e) if (e.k === 'link') e.dead = true; this.ev.push({ t: 'crack', x: b.x, y: b.y }); }
  // 大闪光：攒满后一次照亮一大片，还能破掉守护者的招式
  nova(mul) {
    const s = this.s; if (this.demo || this.over || !s.nova || this.ch < this.chN) return false; this.ch = 0; if (mul === 1) this.S.st.nvc = (this.S.st.nvc || 0) + 1;
    const R = Math.max(190, this.rad * 2.6) * s.nR, D = this.dmg() * 9 * s.nova * (mul || 1), n0 = this.n, x = this.lx, y = this.ly; this.ev.push({ t: 'nova', x, y, R });
    for (const e of this.e.slice()) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (R + e.r) ** 2) this.hurt(e, D, 'nova');
    const b = this.boss; if (b && !b.dead && (b.x - x) ** 2 + (b.y - y) ** 2 < (R + b.r) ** 2) { if (b.guard || this.dark > 0) this.crack(2.5); this.hurt(b, D * s.boss, 'nova'); }
    this.nvBest = Math.max(this.nvBest, this.n - n0); return true;
  }
  move(dt) {
    const b = this.boss, m = b.mv; b.pt += dt; if (b.stun > 0) { b.stun -= dt; return; }
    if (b.act > 0) { b.act -= dt; if (m === 2 && !this.e.some(e => e.k === 'link' && !e.dead)) { this.crack(2.5); return; } if (b.act <= 0) { b.done = 1; b.guard = 0; b.sh = 0; this.dark = 0; for (const e of this.e) if (e.k === 'link') e.dead = true; } return; }
    b.cd -= dt; if ((b.mv === 1 || b.mv === 4) && b.mvd && b.cd < 1.6) b.done = 1; if (b.cd > 0) return; b.mvd = 1; this.ev.push({ t: 'move', m, x: b.x, y: b.y });
    if (m === 0) { b.guard = 1; b.act = 2.2; b.cd = 5.5; }
    if (m === 1) { b.side *= -1; b.tof = b.side * this.W * .27; b.cd = 3.4; }
    if (m === 2) { b.guard = 1; b.act = 9; b.cd = 6; for (let i = 0; i < 3; i++) { const a = i * 2.094 + this.rnd(), h = Math.min(b.mx * .03, this.dmg() * 5); this.e.push({ id: this.uid++, k: 'link', r: 24, hp: h, mx: h, v: 4, x: Math.max(40, Math.min(this.W - 40, b.x + Math.cos(a) * 185)), y: Math.max(80, Math.min(this.H - 50, b.y + Math.sin(a) * 150)), vx: 0, vy: 0, a: 0, hit: 0, age: 1, c: 0 }); } }
    if (m === 3) { this.dark = 1; b.act = 4.5; b.cd = 5; }
    if (m === 4) { b.cd = 2.6; for (let i = 0; i < 2 + b.ph; i++) this.hz.push({ x: i ? Math.max(50, Math.min(this.W - 50, b.x + (this.rnd() - .5) * 420)) : this.lx, y: i ? Math.max(80, Math.min(this.H - 40, b.y + (this.rnd() - .5) * 300)) : this.ly, R: 78, t: 1.25, m: 1.25 }); }
    if (m === 5) { b.guard = 1; b.sh = 1; b.need = 0; b.sp = this.rnd() * 6; b.act = 13; b.cd = 5; }
  }
  // 下潜途中的小意外
  event() {
    const r = this.rnd, k = this.S.zone === 1 && this.S.kills[1] === 0 ? 0 : Math.floor(r() * 4); this.evT = 13 + r() * 9;
    if (k === 0) { const sd = r() < .5 ? -1 : 1, y0 = 120 + r() * (this.H - 260); for (let i = 0; i < 16; i++) { const e = this.spawn(true); e.k = 'fish'; e.r = 17; e.hp = e.mx = this.hpB * .5; e.v = 1.5; e.x = sd > 0 ? -20 - i * 22 : this.W + 20 + i * 22; e.y = y0 + Math.sin(i * 1.7) * 48; e.vx = sd * 120; e.vy = 0; e.tmp = 1; } this.ev.push({ t: 'event', n: '鱼群过境' }); }
    else if (k === 1) { const x0 = 80 + r() * (this.W - 260); for (let i = 0; i < 6; i++) { const e = this.spawn(true), c = this.z > 1 && i % 2; e.k = c ? 'chest' : 'crate'; e.r = TYPES[e.k].r; e.hp = e.mx = this.hpB * TYPES[e.k].hp * .7; e.v = TYPES[e.k].v; e.x = x0 + r() * 180; e.y = -20 - i * 42; e.vx = 0; e.vy = 62; e.tmp = 2; } this.ev.push({ t: 'event', n: '货箱掉落' }); }
    else if (k === 2) { this.spring = { x: 100 + r() * (this.W - 200), t: 7 }; this.ev.push({ t: 'event', n: '气泡泉：靠近恢复氧气' }); }
    else { this.glow = 7; this.ev.push({ t: 'event', n: '荧光潮：收入 ×2' }); }
  }
  bossDown() {
    const S = this.S, z = this.z, b = this.boss; this.win = true; this.winT = 1.7; this.hz = []; this.dark = 0; S.st.boss++; for (const e of this.e) if (!e.dead && e.x > 0 && e.x < this.W && e.y > 0) this.q.push({ t: .15 + this.rnd() * 1.1, one: e, d: 1, kill: 1 });
    const v = this.vB * 60; this.coins += v; this.ev.push({ t: 'bossdown', x: b.x, y: b.y, v });
    const l = RELICS.filter(r => r.z === z), un = l.filter(r => !has(S, r.id)); this.relic(un.length ? un[Math.floor(this.rnd() * un.length)].id : rollRelic(S, z, this.rnd), b);
    if (z === S.deep && z < 6) { S.deep = z + 1; S.kills[z + 1] = 0; } else if (z === 6) { S.abyss++; S.kills[6] = 0; S.abBest = Math.max(S.abBest, S.abyss);
      if (S.abyss % 10 === 0) this.relic(36 + (S.abyss / 10 - 1) % 6, b);
      if (S.abyss % 5 === 0) { const p = Math.max(1, Math.floor(pearlGain(S, this.s) * .06)); S.pearls += p; S.ptot += p; this.ev.push({ t: 'pearl', x: b.x, y: b.y, p }); } }
    S.best = Math.max(S.best, S.deep);
    if (S.letters <= z) { S.letters = z + 1; this.letter = z; }
  }
  step(dt) {
    if (this.over) return;
    const s = this.s; this.t += dt;
    for (const e of this.e) {
      if (e.age < 1) e.age = Math.min(1, e.age + dt * 3);
      e.x += e.vx * dt; e.y += e.vy * dt + (e.k === 'fish' || e.k === 'gold' ? Math.sin(this.t * 2 + e.a) * 10 * dt : 0); if (e.hit > 0) e.hit = Math.max(0, e.hit - dt * 6);
      if (e.k === 'gold') { if (e.x < -40 || e.x > this.W + 40) e.dead = true; }
      else if (e.tmp) { if (e.tmp === 1 ? (e.vx > 0 ? e.x > this.W + 30 : e.x < -30) : e.y > this.H + 30) e.dead = true; }
      else if (e.k === 'link') {}
      else if (e.k === 'fish') { if (e.x < -22) e.x = this.W + 20; else if (e.x > this.W + 22) e.x = -20; }
      else { if (e.x < 26) e.vx = Math.abs(e.vx); if (e.x > this.W - 26) e.vx = -Math.abs(e.vx); if (e.y < 50) e.vy = Math.abs(e.vy); if (e.y > this.H - 30) e.vy = -Math.abs(e.vy); }
    }
    const b = this.boss;
    if (b && !b.dead) {
      if (!this.demo) this.move(dt); if (!(b.stun > 0)) b.a += dt; { const g = b.tof - b.off, v = 780 * dt; b.off += Math.abs(g) < v ? g : Math.sign(g) * v; } b.x = this.W / 2 + b.off + Math.sin(b.a * .5) * this.W * (b.mv === 1 ? .05 : .16); b.y = this.H * .48 + Math.sin(b.a * .8) * this.H * .08; if (b.hit > 0) b.hit = Math.max(0, b.hit - dt * 6);
      const w = b.a * .9 + Math.sin(b.a * .37) * 2; b.wx = Math.cos(w) * b.r * .62; b.wy = Math.sin(w) * b.r * .55;
    }
    if (!this.demo) {
      if (this.win) this.winT -= dt; else this.o2 -= dt; if (this.heat > 0) this.heat -= dt; if (this.glow > 0) this.glow -= dt; this.rad = s.rad * (this.R.rad || 1) * (this.dark > 0 ? .7 : 1);
      if (!b) { this.evT -= dt; if (this.evT <= 0) this.event(); }
      if (this.spring) { this.spring.t -= dt; if (Math.abs(this.lx - this.spring.x) < 60) this.o2 = Math.min(this.max, this.o2 + 1.9 * dt); if (this.spring.t <= 0) this.spring = null; }
      for (const h of this.hz) { h.t -= dt; if (h.t <= 0) { const hit = (h.x - this.lx) ** 2 + (h.y - this.ly) ** 2 < h.R * h.R; this.ev.push({ t: 'erupt', x: h.x, y: h.y, R: h.R, hit }); if (hit) this.o2 = Math.max(.5, this.o2 - 2.5); } } this.hz = this.hz.filter(h => h.t > 0);
      if (this.ct > 0) { this.ct -= dt; if (this.ct <= 0) this.combo = 0; }
      this.pt += dt * s.rate * (this.heat > 0 ? 1.6 : 1);
      while (this.pt >= 1) {
        this.pt -= 1; this.flash(this.lx, this.ly, this.rad, 1, 'lamp');
        if (this.rnd() < s.echo) this.flash(this.lx, this.ly, this.rad, 1, 'lamp');
        if (s.lamp2) this.flash(this.W - this.lx, this.H - this.ly, this.rad * .8, s.lamp2, 'lamp2');
      }
      for (const d of this.dr) {
        if (!d.tg || d.tg.dead) { let bb = null, bd = 1e9; for (let i = 0; i < 5; i++) { const c = this.e[Math.floor(this.rnd() * this.e.length)]; if (c && !c.dead) { const q = (c.x - d.x) ** 2 + (c.y - d.y) ** 2; if (q < bd) { bd = q; bb = c; } } } d.tg = b && !b.dead ? b : bb; }
        if (d.tg) { const dx = d.tg.x - d.x, dy = d.tg.y - d.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, 190 * dt); if (l > 12) { d.x += dx / l * v; d.y += dy / l * v; } d.f = dx < 0 ? -1 : 1; }
        d.t += dt * s.rate * .8; if (d.t >= 1) { d.t = 0; this.flash(d.x, d.y, 38, s.drD, 'dr'); }
      }
      for (let i = this.q.length - 1; i >= 0; i--) { const q = this.q[i]; q.t -= dt; if (q.t <= 0) { this.q.splice(i, 1); const D = this.dmg() * q.d;
        if (q.kill) this.hurt(q.one, q.one.hp + 1, 'boom'); else if (q.one) this.hurt(q.one, D * (q.one === b ? s.boss : 1), 'zap');
        else { this.ev.push({ t: 'boom', x: q.x, y: q.y, R: q.R }); for (const e of this.e) if (!e.dead && (e.x - q.x) ** 2 + (e.y - q.y) ** 2 < (q.R + e.r) ** 2) this.hurt(e, D, 'boom'); if (b && !b.dead && (b.x - q.x) ** 2 + (b.y - q.y) ** 2 < (q.R + b.r) ** 2) this.hurt(b, D * s.boss, 'boom'); } } }
    }
    let k = 0; for (const e of this.e) if (!e.dead) this.e[k++] = e; this.e.length = k;
    if (this.win) this.sp = 0; else if (k < this.target) { this.sp += dt * this.target / 2.4; while (this.sp >= 1 && this.e.length < this.target) { this.sp--; this.spawn(); } } else this.sp = 0;
    if (this.up > 0 && !this.over) { this.up -= dt; if (this.up <= 0 && this.o2 > 0) { this.out = this.pot > 0 ? this.clutch ? 'clutch' : 'safe' : ''; if (this.clutch) { this.pot *= 1.25; S_(this.S, 'clutch'); } this.coins += this.pot; this.end(); return; } }
    if (this.o2 <= 0 && this.pot > 0 && !this.over) { this.out = 'lost'; }
    if (!this.demo && (this.o2 <= 0 || (this.win && this.winT <= 0))) this.end();
  }
  end() {
    if (this.over) return; this.over = true; const S = this.S;
    earn(S, this.coins); S.rt += this.t; S.st.dives++; S.st.breaks += this.n; S.st.combo = Math.max(S.st.combo, this.top); S.st.best = Math.max(S.st.best, this.coins); S.st.nova = Math.max(S.st.nova, this.nvBest); this.quests = quests(S, this);
    if (!this.win) { const z = this.z; S.kills[z] += this.n;          // 见过的守护者直接让路；深渊每 5 层才有一战
      if (z === S.deep && S.kills[z] >= this.s.need(z) && !bossHere(S, z)) { this.sunk = true; S.stuck = -1; S.kills[z] = 0; if (z < 6) { S.deep = z + 1; S.kills[z + 1] = 0; } else { S.abyss++; S.abBest = Math.max(S.abBest, S.abyss); } } } S.stuck = this.win ? 0 : (S.stuck || 0) + 1;
    S.avg = (S.avg || 0) * .7 + .3 * this.coins / (this.t + 4);
  }
  // 自动驾驶：找一团最值得照的
  novaTime() { const b = this.boss; return this.s.nova && this.ch >= this.chN && (!b || b.guard || this.dark > 0 || b.stun > 0 || b.pt > 3); }
  pilot(dt, sp) {
    if (this.risk && this.o2 < this.line + 1 && !this.up && !this.noSurf) this.surface();
    let bx = this.lx, by = this.ly, bs = -1; const b = this.boss; if (this.novaTime()) this.nova(.7);
    if (b && !b.dead) { bx = b.x + b.wx; by = b.y + b.wy; if (b.sh) { const p = this.stone(b.need); bx = p.x; by = p.y; } else if (b.mv === 2 && b.guard) { let bd = 1e9; for (const e of this.e) if (e.k === 'link' && !e.dead) { const q = (e.x - this.lx) ** 2 + (e.y - this.ly) ** 2; if (q < bd) { bd = q; bx = e.x; by = e.y; } } }
      for (const h of this.hz) { const q = Math.hypot(this.lx - h.x, this.ly - h.y); if (q < h.R * 1.2) { const u = q > 1 ? [(this.lx - h.x) / q, (this.ly - h.y) / q] : [1, 0]; bx = this.lx + u[0] * 120; by = this.ly + u[1] * 120; if (bx < 20 || bx > this.W - 20) bx = this.lx - u[0] * 200; break; } } bx = Math.max(10, Math.min(this.W - 10, bx)); by = Math.max(50, Math.min(this.H - 10, by)); }
    else { if (this.tx == null || (this.tk = (this.tk || 0) - dt) <= 0) { this.tk = .35; const R = this.rad;
        for (let i = 0; i < 14; i++) { const c = this.e[Math.floor(this.rnd() * this.e.length)]; if (!c) continue; let v = 0; for (const o of this.e) { const d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2; if (d < R * R) v += o.v / Math.max(1, Math.ceil(o.hp / this.dmg())); } v /= 1 + Math.hypot(c.x - this.lx, c.y - this.ly) / 260; if (v > bs) { bs = v; this.tx = c.x; this.ty = c.y; } } }
      bx = this.tx == null ? this.lx : this.tx; by = this.ty == null ? this.ly : this.ty; }
    const dx = bx - this.lx, dy = by - this.ly, l = Math.hypot(dx, dy) || 1, v = Math.min(l, sp * dt); this.lx += dx / l * v; this.ly += dy / l * v;
  }
}
const TN = { shell:'贝壳', crate:'木箱', fish:'小鱼', puffer:'河豚', chest:'铁箱', jelly:'水母', hot:'熔岩石', rune:'符石' };
function newQuest(S, rnd) {
  const r = rnd || Math.random, z = S.deep, zt = ZONES[z].types, i = S.qn++, has1 = S.q.filter(q => q), used = has1.map(q => q.k === 'type' ? 'type' + q.a : q.k), pool = ['combo', 'haul', 'nova', 'gold'].filter(k => !used.includes(k)).concat(zt.filter(a => !used.includes('type' + a)).map(a => 'type')); let k = pool[Math.floor(r() * pool.length)];
  const q = { k, p: 0, r: i % 4 === 3 && S.tides ? 'pearl' : i % 4 === 1 ? 'relic' : 'coin' };
  if (k === 'type') { const free = zt.filter(a => !used.includes('type' + a)); q.a = free[Math.floor(r() * free.length)]; q.n = Math.round((80 + z * 25) * Math.min(1, TYPES[q.a].w / 24) + 12); }
  if (k === 'combo') q.n = [30,45,60,80,100,125,150][z] + (S.qn % 4) * 8; if (k === 'haul') q.n = [60,80,100,120,140,150,160][z] + (S.qn % 5) * 10; if (k === 'nova') q.n = 10 + z * 2 + S.qn % 6; if (k === 'gold') q.n = 3;
  return q;
}
const qText = q => q.k === 'type' ? '捞 ' + q.n + ' 个' + TN[q.a] : q.k === 'combo' ? '一次下潜达到 ' + q.n + ' 连击' : q.k === 'haul' ? '一次下潜捞 ' + q.n + ' 件' : q.k === 'nova' ? '一次大闪光打碎 ' + q.n + ' 件' : '抓住 ' + q.n + ' 条金鱼';
function quests(S, d) {
  if (S.best < 1) return []; const out = [];
  for (let i = 0; i < 3; i++) { const q = S.q[i]; if (!q) continue;
    if (q.k === 'type') q.p += d.cnt[q.a] || 0; else if (q.k === 'gold') q.p += d.cnt.gold || 0; else q.p = Math.max(q.p, q.k === 'combo' ? d.top : q.k === 'haul' ? d.n : d.nvBest);
    if (q.p >= q.n) { const o = { t: qText(q), r: q.r }; S.st.quest++;
      if (q.r === 'relic') { o.g = addRelic(S, rollRelic(S, S.deep, d.rnd)); } else if (q.r === 'pearl') { o.v = Math.max(1, Math.floor(Math.max(8, S.ptot * .015))); S.pearls += o.v; S.ptot += o.v; } else { o.v = Math.max(25 * zval(S, S.deep), (S.avg || 0) * 45); earn(S, o.v); }
      out.push(o); S.q[i] = null; } }
  fillQ(S, d.rnd); return out;
}
function fillQ(S, rnd) { if (S.best < 1) return; const m = hon(S, 'quest') ? 3 : 2; S.q = [S.q[0], S.q[1], S.q[2]].slice(0, m).map(q => q || null); for (let i = 0; i < m; i++) if (!S.q[i]) S.q[i] = newQuest(S, rnd); }
const ACH = [
  ['初次下水','完成 1 次下潜',S=>S.st.dives>=1,S=>S.st.dives,1],['常客','完成 50 次下潜',S=>S.st.dives>=50,S=>S.st.dives,50],['住在海里','完成 500 次下潜',S=>S.st.dives>=500,S=>S.st.dives,500],
  ['顺手牵羊','捞起 100 件东西',S=>S.st.breaks>=100,S=>S.st.breaks,100],['清道夫','捞起 3,000 件',S=>S.st.breaks>=3000,S=>S.st.breaks,3000],['海底快空了','捞起 50,000 件',S=>S.st.breaks>=5e4,S=>S.st.breaks,5e4],
  ['手热了','连击达到 30',S=>S.st.combo>=30,S=>S.st.combo,30],['停不下来','连击达到 100',S=>S.st.combo>=100,S=>S.st.combo,100],['人灯合一','连击达到 300',S=>S.st.combo>=300,S=>S.st.combo,300],['千连','连击达到 1,000',S=>S.st.combo>=1000,S=>S.st.combo,1000],
  ['开馆','拥有 1 件文物',S=>Object.keys(S.rel).length>=1,S=>Object.keys(S.rel).length,1],['像样了','拥有 10 种文物',S=>Object.keys(S.rel).length>=10,S=>Object.keys(S.rel).length,10],['大馆气象','拥有 20 种文物',S=>Object.keys(S.rel).length>=20,S=>Object.keys(S.rel).length,20],['一件不少','集齐 36 种文物',S=>Object.keys(S.rel).length>=36,S=>Object.keys(S.rel).length,36],
  ['成双成对','集齐任意一套',S=>ZONES.some((z,i)=>setDone(S,i))],['四套通览','集齐 4 套',S=>ZONES.filter((z,i)=>setDone(S,i)).length>=4,S=>ZONES.filter((z,i)=>setDone(S,i)).length,4],
  ['镇馆之宝','有文物升到 5 级',S=>Object.values(S.rel).some(c=>rlv(c)>=5)],['传世孤品','有文物升到 10 级',S=>Object.values(S.rel).some(c=>rlv(c)>=10)],
  ['别跑','抓到 5 条金鱼',S=>S.st.gold>=5,S=>S.st.gold,5],['点鱼成金','抓到 60 条金鱼',S=>S.st.gold>=60,S=>S.st.gold,60],['三石连珠','凑成 1 次同色符石',S=>S.st.rune>=1,S=>S.st.rune,1],['读懂了','凑成 50 次同色符石',S=>S.st.rune>=50,S=>S.st.rune,50],
  ['接上电了','触发 100 次放电',S=>S.st.chain>=100,S=>S.st.chain,100],['人形闪电','触发 5,000 次放电',S=>S.st.chain>=5000,S=>S.st.chain,5000],
  ['第一位守护者','击败寄居蟹王',S=>S.best>=1,S=>S.best,1],['过了沉船','到达磷光谷',S=>S.best>=3,S=>S.best,3],['城门已开','到达失落之城',S=>S.best>=5,S=>S.best,5],['没有底','到达无底渊',S=>S.best>=6,S=>S.best,6],
  ['再深一点','无底渊第 5 层',S=>S.abBest>=5,S=>S.abBest,5],['深不可测','无底渊第 15 层',S=>S.abBest>=15,S=>S.abBest,15],['深渊常客','无底渊第 40 层',S=>S.abBest>=40,S=>S.abBest,40],
  ['第一次涨潮','经历 1 次涨潮',S=>S.tides>=1,S=>S.tides,1],['潮起潮落','经历 8 次涨潮',S=>S.tides>=8,S=>S.tides,8],['老水手','经历 30 次涨潮',S=>S.tides>=30,S=>S.tides,30],
  ['小有积蓄','累计赚 100 万',S=>S.life>=1e6,S=>S.life,1e6],['富可敌海','累计赚 1 兆',S=>S.life>=1e12,S=>S.life,1e12],
  ['快门声','一次大闪光打碎 15 件',S=>S.st.nova>=15,S=>S.st.nova,15],['过曝','一次大闪光打碎 40 件',S=>S.st.nova>=40,S=>S.st.nova,40],['有求必应','完成 10 个委托',S=>S.st.quest>=10,S=>S.st.quest,10],['金牌馆长','完成 100 个委托',S=>S.st.quest>=100,S=>S.st.quest,100],['千钧一发','极限上浮 10 次',S=>S.st.clutch>=10,S=>S.st.clutch,10],['深海赌徒','极限上浮 100 次',S=>S.st.clutch>=100,S=>S.st.clutch,100],['应战','完成 1 次今日海况',S=>S.st.day>=1,S=>S.st.day,1],['银牌潜水员','今日海况拿到银牌',S=>S.st.silver>=1,S=>S.st.silver,1],['金牌潜水员','今日海况拿到金牌',S=>S.st.goldm>=1,S=>S.st.goldm,1],['十面金牌','累计 10 面金牌',S=>S.st.goldm>=10,S=>S.st.goldm,10],['悬案告破','找到左脚拖鞋',S=>has(S,41)]
];
function checkAch(S) { const out = []; ACH.forEach((a, i) => { if (!S.ach[i] && a[2](S)) { S.ach[i] = 1; out.push(i); } }); return out; }
const offline = (S, sec, st) => { const p = plv(S, 'off'), h = 8 + 4 * p, t = Math.min(sec, h * 3600); return { t, c: t * (st.inc * (.5 + .125 * p) + (st.auto ? (S.avg || 0) * .1 : 0)) }; };   // 有自动舵时，再加平时打捞速度的一成

// 今日海况：同一天所有人同一片海、同一套装备、同一颗种子。北京时间零点换题
const today = () => Math.floor((Date.now() + 288e5) / 864e5);
const mul32 = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CH = {};
function challenge(day) {
  if (CH[day]) return CH[day]; const r = mul32(day * 7919 + 13), S = fresh(), pick = a => a[Math.floor(r() * a.length)];
  const z = 1 + Math.floor(r() * 5), tag = pick(['bio', 'tool', 'mech', 'myst']), td = pick(TIDES.slice(1).filter(t => !['hush', 'relic'].includes(t.id)));
  S.deep = S.zone = z; S.best = 6; S.st.dives = 99; S.tide = td.id; S.pity = -1e9; S.ach = {};
  S.up = { rate: 6, rad: 5, o2: 6, val: 1, den: 4, comb: 6, crit: 5, bub: 3, slot: 3, burst: 4, critd: 4, chain: 3, dron: 1, drd: 2, f1: 1, f2: 1, f4: 1, nova: 3 }; S.fk = { f1: 1 + Math.floor(r() * 2), f2: 1 + Math.floor(r() * 2), f4: 1 + Math.floor(r() * 2) };
  RELICS.forEach(x => { if (x.z < 6 && (x.tag === tag || r() < .25)) S.rel[x.id] = 3; }); arrange(S, tag);
  let st = calc(S); while (st.dmg * 2.1 < ZONES[z].hp) { S.up.pw = (S.up.pw || 0) + 1; st = calc(S); }
  const seed = day * 104729 + 7, o = { day, z, tag, tide: td, S, st, seed };
  const run = k => { const T = JSON.parse(JSON.stringify(S)), g = mul32(seed + k), d = new Dive(T, calc(T), z, { rnd: g }); d.man = true; d.noSurf = 1; let n = 0; while (!d.over && n++ < 6000) { d.pilot(.05, 380); d.step(.05); d.ev.length = 0; if (d.o2 < 2.6) d.surface(); } return d.coins; };
  const m = (run(0) + run(1) + run(2)) / 3; o.med = [m * .55, m * .95, m * 1.3]; o.make = opt => { const T = JSON.parse(JSON.stringify(S)), d = new Dive(T, calc(T), z, Object.assign({}, opt, { rnd: mul32(seed) })); d.chal = o; return d; };
  return CH[day] = o;
}
const api = { HONOR, achN, hon, owned, today, challenge, bossHere, SETN, RULES, ruleOf, MOVES, moveOf, fk, qText, fillQ, TN, TAGS, RAR, ZONES, TYPES, KEYN, RELICS, UPS, PUPS, TIDES, SETB, LETTERS, ACH, COLS, has, rlv, rneed, relMul, appeal, setDone, zval, zhp, bhp, lv, plv, fresh, hallInfo, slotsOf, calc, cost, visible, buy, buyP, autobuy, earn, canTide, pearlGain, rollTides, doTide, addRelic, arrange, Dive, checkAch, achMul, offline, pct };
if (typeof module !== 'undefined') module.exports = api; else root.G = api;
})(this);
