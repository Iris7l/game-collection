// 全部数值与文案。规则核心（sim.js）只读这里，不碰画面。
// 伤害分两类：phys 物理惊吓（会被装备抵消），mind 精神惊吓（对黑衣人效果差）。

export const ENEMIES = {
  hiker:     { n:'徒步客',     hp:22,   sp:1.55, gold:5,  leak:1,  h:1.35, d:'普通游客，见到什么都想拍。' },
  jogger:    { n:'晨跑族',     hp:18,   sp:2.75, gold:5,  leak:1,  h:1.35, d:'跑得飞快，胆子不大，容易从火力的空当里溜过去。' },
  influencer:{ n:'网红',       hp:13,   sp:2.05, gold:3,  leak:1,  h:1.3,  d:'胆子很小，但总是成群结队地出现。' },
  kayaker:   { n:'皮划艇客',   hp:42,   sp:1.35, gold:9,  leak:2,  h:1.45, shield:60, d:'头顶的皮划艇能挡住大半物理惊吓，得先把船打掉。' },
  drone:     { n:'无人机',     hp:34,   sp:1.95, gold:8,  leak:2,  h:.95,  air:1, d:'从空中飞过，雪人和夜行裤够不着它。' },
  guide:     { n:'导游',       hp:95,   sp:1.4,  gold:14, leak:2,  h:1.6,  aura:1, d:'会催着身边的游客加快脚步，还不断给他们壮胆，应当优先吓跑。' },
  ghillie:   { n:'伪装摄影师', hp:72,   sp:1.45, gold:12, leak:3,  h:1.35, hidden:1, d:'平时看上去只是一丛灌木，只有能识破伪装的怪物才能攻击他。' },
  bbq:       { n:'烧烤大叔',   hp:290,  sp:.95,  gold:24, leak:4,  h:1.65, armor:.45, d:'烤炉盖子当盾牌，物理惊吓对他几乎不起作用。' },
  mib:       { n:'黑衣人',     hp:260,  sp:1.45, gold:26, leak:5,  h:1.7,  mres:.6, steady:1, d:'受过专门训练，精神惊吓效果很差，也不会减速或者掉头逃跑。' },
  cart:      { n:'高尔夫球车', hp:150,  sp:2.7,  gold:14, leak:4,  h:1.5,  veh:1, kids:['hiker','hiker'], d:'速度很快，车坏了以后乘客会下来接着走。' },
  rv:        { n:'房车',       hp:820,  sp:1.0,  gold:40, leak:10, h:2.1,  veh:1, armor:.2, kids:['hiker','jogger','kayaker','jogger','hiker'], d:'一整车的游客，打坏以后全都会涌出来。' },
  balloon:   { n:'热气球',     hp:900,  sp:.85,  gold:48, leak:10, h:2.9,  veh:1, air:1, kids:['drone','drone','drone'], d:'慢慢悠悠地飘在空中，坠落时会放出无人机。' },
  bus:       { n:'旅游大巴',   hp:3000, sp:.8,   gold:100,leak:20, h:2.7,  veh:1, armor:.3, kids:['influencer','influencer','influencer','influencer','kayaker','kayaker','mib','guide','bbq'], d:'旅行社的王牌线路，车上什么人都有。' },
  tvvan:     { n:'猎奇卫视采访车', hp:5200, sp:.72, gold:300, leak:60, h:2.7, veh:1, armor:.15, boss:1, kids:['drone','drone','mib','mib'], d:'每隔一阵就会亮起聚光灯，被照到的怪物会僵在原地。' },
  dozer:     { n:'开发商的推土机', hp:9500, sp:.6, gold:400, leak:80, h:2.6, veh:1, armor:.5, boss:1, kids:['bbq','bbq','bbq'], d:'想把整座公园推平建酒店。装甲极厚，受损过半以后会加速。' },
  blimp:     { n:'全球直播飞艇', hp:15000, sp:.6, gold:600, leak:100, h:3.2, veh:1, air:1, boss:1, kids:['drone','drone','drone','drone','balloon'], d:'一路飞一路空投网红，绝不能让它飞到营地上空。' },
};

const mul=(k,v)=>s=>{s[k]*=v}, add=(k,v)=>s=>{s[k]=(s[k]||0)+v}, set=(k,v)=>s=>{s[k]=v};
const all=(...f)=>s=>f.forEach(g=>g(s));

// 每座塔三条路线，每条四级。只能有一条升过二级，第三条路线锁死。
export const TOWERS = {
  jackalope:{ n:'鹿角兔', cost:180, key:'1', kind:'shot', role:'单体射手', h:1.75,
    d:'把橡皮筋绑在鹿角上弹松果，便宜又可靠，天上地上都能打。',
    base:{dmg:9,rate:1.1,range:4.3,type:'phys',air:1,multi:1,pspeed:15},
    paths:[
      {n:'硬松果',t:[
        {n:'冻硬的松果',c:140,d:'在雪人那儿冻了一夜，砸人更疼。',f:add('dmg',6)},
        {n:'铁皮松果',c:320,d:'裹上罐头皮，能打穿一半装备。',f:all(add('dmg',8),set('ap',.5))},
        {n:'石化松果',c:1000,d:'伤害大幅提高，命中时让目标愣住片刻。',f:all(mul('dmg',2.2),set('stun',.25))},
        {n:'陨石松果',c:4200,d:'不知道从哪颗星星上掉下来的，落地会炸开一片。',f:all(mul('dmg',2.7),set('splash',1.3),set('ap',1))}]},
      {n:'快手',t:[
        {n:'新橡皮筋',c:120,d:'弹得更快。',f:mul('rate',1.3)},
        {n:'左右开弓',c:380,d:'每次同时弹出两颗松果。',f:set('multi',2)},
        {n:'松果连发',c:1150,d:'攻击速度接近翻倍。',f:mul('rate',1.85)},
        {n:'松果风暴',c:4800,d:'每次弹出四颗，攻速再次提升。',f:all(set('multi',4),mul('rate',1.4))}]},
      {n:'好眼力',t:[
        {n:'胡萝卜便当',c:100,d:'射程更远。',f:mul('range',1.18)},
        {n:'夜视',c:240,d:'能识破伪装，射程略有提升。',f:all(set('see',1),mul('range',1.08))},
        {n:'弹射高手',c:950,d:'松果会在游客之间弹跳三次。',f:all(set('bounce',3),add('dmg',4))},
        {n:'神射手',c:3900,d:'有四分之一的机会正中脑门，造成五倍伤害。',f:all(set('crit',.25),mul('range',1.25),mul('dmg',1.7))}]}]},
  nessie:{ n:'尼斯水怪', cost:280, key:'2', kind:'spray', role:'减速控场', h:1.95, water:1,
    d:'泡在木桶里喷水，把游客淋湿并拖慢脚步，也可以放进水里。',
    base:{dmg:7,rate:.85,range:4.2,type:'phys',air:1,splash:.95,wet:3,slow:.3,slowT:1.6,multi:1},
    paths:[
      {n:'水压',t:[
        {n:'鼓起腮帮',c:180,d:'水柱能把游客冲退一小段。',f:all(set('knock',.35),add('dmg',5))},
        {n:'消防水管',c:420,d:'冲得更远，伤害翻倍。',f:all(set('knock',.6),mul('dmg',2))},
        {n:'拍岸大浪',c:1300,d:'水花范围大幅扩大，伤害更高。',f:all(mul('splash',1.6),mul('dmg',2.2))},
        {n:'海啸',c:4600,d:'每隔一阵掀起巨浪，把射程内的游客全部冲回去。',f:all(set('tsunami',9),mul('dmg',2))}]},
      {n:'冷湖水',t:[
        {n:'湖底的水',c:160,d:'减速效果更强。',f:set('slow',.42)},
        {n:'湿到袜子里',c:340,d:'潮湿和减速持续更久，水花范围更大。',f:all(set('wet',6),set('slowT',3),mul('splash',1.25))},
        {n:'浑身湿透',c:1100,d:'被淋湿的游客受到的一切伤害提高四分之一。',f:set('soak',.25)},
        {n:'深湖寒流',c:3600,d:'减速极强，连黑衣人和首领也逃不掉。',f:all(set('slow',.65),set('deep',1),mul('splash',1.2))}]},
      {n:'名气',t:[
        {n:'伸长脖子',c:120,d:'射程更远。',f:mul('range',1.2)},
        {n:'一心二用',c:380,d:'同时向两个目标喷水。',f:set('multi',2)},
        {n:'水锈',c:1000,d:'让装备生锈，命中的目标暂时失去护甲。',f:all(set('rust',4),mul('dmg',1.6))},
        {n:'湖上传说',c:4000,d:'攻速翻倍，能识破伪装，同时喷三个目标。',f:all(mul('rate',2),set('see',1),set('multi',3),mul('dmg',1.6))}]}]},
  mothman:{ n:'天蛾人', cost:320, key:'3', kind:'shot', role:'识破伪装', h:1.7,
    d:'红眼睛能看穿一切伪装，放出的飞蛾造成精神惊吓，无视护甲。',
    base:{dmg:13,rate:.85,range:5,type:'mind',air:1,see:1,multi:1,pspeed:8.5},
    paths:[
      {n:'红眼睛',t:[
        {n:'瞪大眼睛',c:180,d:'伤害提高。',f:add('dmg',8)},
        {n:'盯住不放',c:420,d:'伤害再次提高，射程略有提升。',f:all(mul('dmg',1.6),mul('range',1.08))},
        {n:'噩梦来电',c:1300,d:'对载具和首领造成双倍伤害。',f:all(mul('dmg',1.7),set('big',2))},
        {n:'灾厄化身',c:5000,d:'一眼就能让人把相机扔掉，伤害极高。',f:mul('dmg',3.2)}]},
      {n:'不祥之兆',t:[
        {n:'借个光',c:160,d:'射程内的其他怪物也能识破伪装。',f:set('lend',1)},
        {n:'鳞粉',c:380,d:'命中的目标受到的伤害提高一成半。',f:set('mark',.15)},
        {n:'乌鸦叫',c:1150,d:'飞蛾命中后会四散开来，波及周围的游客，“鳞粉”的增伤也会翻倍。',f:all(set('mark',.3),set('splash',1.2))},
        {n:'大桥预言',c:4200,d:'每隔一阵发出预言，射程内的游客吓得掉头就跑。',f:all(set('omen',10),mul('dmg',1.8))}]},
      {n:'振翅',t:[
        {n:'扑扇得更勤',c:150,d:'攻速提高。',f:mul('rate',1.3)},
        {n:'制空权',c:340,d:'对空中目标造成双倍伤害。',f:set('antiair',2)},
        {n:'三五成群',c:1200,d:'每次放出三只飞蛾。',f:set('multi',3)},
        {n:'遮天蔽月',c:4600,d:'每次放出六只，攻速更快。',f:all(set('multi',6),mul('rate',1.35))}]}]},
  yeti:{ n:'度假雪人', cost:360, key:'4', kind:'lob', role:'范围轰炸', h:1.95,
    d:'请了年假来晒太阳，顺手扔雪球，能砸到一大片，但打不到空中。',
    base:{dmg:17,rate:.52,range:4.7,type:'phys',splash:1.35,slow:.12,slowT:1,pspeed:9,multi:1},
    paths:[
      {n:'大雪球',t:[
        {n:'滚大一点',c:200,d:'爆炸范围更大。',f:mul('splash',1.25)},
        {n:'夹心冰块',c:460,d:'雪球里藏了冰，伤害提高七成。',f:mul('dmg',1.7)},
        {n:'小型雪崩',c:1400,d:'伤害翻倍，范围更大。',f:all(mul('dmg',2.1),mul('splash',1.2))},
        {n:'整座冰川',c:5200,d:'伤害极高，被砸中的人会愣上半天。',f:all(mul('dmg',2.8),set('stun',.7),mul('splash',1.15))}]},
      {n:'冷气',t:[
        {n:'冰镇汽水',c:160,d:'减速更明显。',f:all(set('slow',.3),set('slowT',1.6))},
        {n:'霜冻',c:380,d:'减速更强，持续更久。',f:all(set('slow',.45),set('slowT',2.4),mul('dmg',1.2))},
        {n:'急冻',c:1200,d:'每扔出三个雪球，就有一个能把游客冻在原地，淋湿的人会冻得更久。',f:all(set('freeze',1.1),mul('dmg',1.3))},
        {n:'绝对零度',c:4400,d:'每个雪球都能冻结，被冻住的目标受到的伤害提高四成。',f:all(set('freezeAll',1),set('brittle',.4),mul('dmg',1.5))}]},
      {n:'度假心情',t:[
        {n:'沙滩椅',c:170,d:'歇够了，扔得更快。',f:mul('rate',1.28)},
        {n:'墨镜',c:320,d:'射程更远，能识破伪装。',f:all(mul('range',1.18),set('see',1))},
        {n:'椰子炸弹',c:1300,d:'落地后迸出碎块，再炸一圈。',f:all(set('cluster',5),mul('dmg',1.2))},
        {n:'旅游旺季',c:4800,d:'攻速翻倍，碎块更多。',f:all(mul('rate',2),set('cluster',8))}]}]},
  den:{ n:'夜行裤小屋', cost:340, key:'5', kind:'den', role:'拦路', h:1.9,
    d:'屋里住着会走路的白裤子，它们会站到路上挡住游客。',
    base:{range:3.4,count:2,uhp:70,udmg:7,urate:1,respawn:9,ublock:1},
    paths:[
      {n:'人手',t:[
        {n:'多晾一条',c:240,d:'多一条裤子出来帮忙。',f:set('count',3)},
        {n:'快干面料',c:360,d:'倒下以后很快就能回来。',f:set('respawn',5)},
        {n:'双排扣',c:1100,d:'每条裤子能同时拦住两个人。',f:all(set('ublock',2),mul('uhp',1.4))},
        {n:'晾衣大队',c:4000,d:'六条裤子一起上路。',f:all(set('count',6),mul('udmg',1.8),mul('uhp',1.4))}]},
      {n:'面料',t:[
        {n:'加厚牛仔布',c:180,d:'更耐打。',f:mul('uhp',1.7)},
        {n:'铆钉',c:400,d:'更耐打，站着不动时会自行修补。',f:all(mul('uhp',1.6),set('regen',.08))},
        {n:'带刺的裤脚',c:1200,d:'每次挨打，都会让动手的游客也受到一些伤害。',f:all(mul('uhp',1.7),set('thorn',14))},
        {n:'不朽长裤',c:4200,d:'极其耐打，附近的游客会先冲着它来。',f:all(mul('uhp',2.8),set('ublock',3),set('thorn',40))}]},
      {n:'腿脚',t:[
        {n:'大步流星',c:180,d:'踢人的伤害更高，活动范围也更大。',f:all(mul('udmg',1.6),mul('range',1.2))},
        {n:'回旋踢',c:460,d:'伤害翻倍。',f:mul('udmg',2.1)},
        {n:'静电',c:1300,d:'踢人时带电，能让对方愣住，对淋湿的人伤害更高。',f:all(set('uzap',1),mul('udmg',1.8),mul('urate',1.2))},
        {n:'暗夜舞步',c:4600,d:'踢腿的速度和伤害都大幅提高，连载具也能攻击。',f:all(mul('udmg',2.6),mul('urate',1.5),set('uveh',1))}]}]},
  jersey:{ n:'泽西恶魔', cost:420, key:'6', kind:'cone', role:'近距离烧灼', h:1.75,
    d:'冲着游客喷火，距离很短，但能同时烧到一整片，着火后还会持续受伤。',
    base:{dmg:4.2,rate:5,range:2.9,type:'phys',air:1,arc:.55,burn:7,burnT:3,fire:1},
    paths:[
      {n:'大火',t:[
        {n:'添把干柴',c:200,d:'火焰伤害提高。',f:mul('dmg',1.4)},
        {n:'蓝色火焰',c:480,d:'伤害更高，能烧穿装备。',f:all(mul('dmg',1.5),set('ap',.7))},
        {n:'熔炉',c:1500,d:'伤害翻倍。',f:mul('dmg',2.1)},
        {n:'地狱开门',c:5400,d:'火焰伤害大幅提高，喷火的范围也更大。',f:all(mul('dmg',2.7),mul('range',1.2),mul('arc',1.3))}]},
      {n:'余烬',t:[
        {n:'粘糊糊的树脂',c:180,d:'燃烧持续更久。',f:set('burnT',6)},
        {n:'越烧越旺',c:420,d:'燃烧伤害翻倍。',f:mul('burn',2)},
        {n:'野火',c:1300,d:'着火的游客会把火传给身边的人。',f:all(set('spread',1),mul('burn',1.8))},
        {n:'山火警报',c:4600,d:'燃烧伤害极高，着火的人没法恢复胆量。',f:all(mul('burn',3),set('noheal',1))}]},
      {n:'恶名',t:[
        {n:'探出脖子',c:160,d:'射程更远。',f:mul('range',1.2)},
        {n:'张开翅膀',c:360,d:'喷火的角度更宽。',f:mul('arc',1.6)},
        {n:'尖叫',c:1200,d:'被烧到的人偶尔会吓得往回跑。',f:all(set('scare',.05),mul('dmg',1.3))},
        {n:'十三之子',c:4200,d:'转着圈喷火，四面八方都烧得到，还能识破伪装。',f:all(set('arc',3.2),set('see',1),mul('dmg',1.8),mul('range',1.12))}]}]},
  frogman:{ n:'蛙人魔术师', cost:460, key:'7', kind:'chain', role:'连锁电击', h:1.65,
    d:'从俄亥俄州的桥洞里钻出来的，魔杖放出的电会在人群里跳，淋湿的人最怕它。',
    base:{dmg:14,rate:.75,range:4,type:'mind',air:1,chain:3,hop:2,elec:1},
    paths:[
      {n:'电压',t:[
        {n:'换块新电池',c:200,d:'伤害提高。',f:mul('dmg',1.45)},
        {n:'铜线圈',c:480,d:'伤害再提高，射程更远。',f:all(mul('dmg',1.45),mul('range',1.1))},
        {n:'变电站',c:1500,d:'伤害翻倍，对载具尤其有效。',f:all(mul('dmg',2),set('big',1.6))},
        {n:'断路大师',c:5200,d:'伤害大幅提高，还能把目标电得愣在原地。',f:all(mul('dmg',2.6),set('stun',.3))}]},
      {n:'连锁',t:[
        {n:'再跳两下',c:200,d:'电流能多传给两个人。',f:add('chain',2)},
        {n:'手拉手',c:420,d:'电流能再多传给两个人，相隔更远也传得到。',f:all(add('chain',2),mul('hop',1.35))},
        {n:'导电人群',c:1350,d:'跳得越多伤害越高。',f:all(set('grow',.12),add('chain',2))},
        {n:'全场起立',c:4800,d:'能电遍二十个人，伤害更高。',f:all(set('chain',20),mul('dmg',1.7),mul('hop',1.3))}]},
      {n:'戏法',t:[
        {n:'快速洗牌',c:180,d:'攻速提高。',f:mul('rate',1.28)},
        {n:'障眼法',c:380,d:'能识破伪装，攻速略有提升。',f:all(set('see',1),mul('rate',1.12))},
        {n:'大变活人',c:1400,d:'偶尔会把目标变走，让他从后面的路上重新走一遍。',f:set('blink',.12)},
        {n:'压轴好戏',c:4600,d:'每隔几次出手召来一场雷雨，覆盖整个射程。',f:all(set('storm',6),mul('rate',1.4))}]}]},
  flatwoods:{ n:'平林怪', cost:680, key:'8', kind:'beam', role:'专打大目标', h:2.2,
    d:'一束光照住同一个目标，照得越久伤害越高，最适合对付房车和首领。',
    base:{dmg:26,rate:1,range:5.2,type:'mind',air:1,ramp:3,rampT:3.5,multi:1},
    paths:[
      {n:'光束',t:[
        {n:'擦亮头盔',c:280,d:'伤害提高。',f:mul('dmg',1.4)},
        {n:'迅速升温',c:600,d:'更快达到最大威力。',f:all(set('rampT',1.8),mul('dmg',1.25))},
        {n:'白热',c:1900,d:'持续照射时的最大威力翻倍。',f:set('ramp',6)},
        {n:'来自平林镇',c:6500,d:'伤害极高，专治各种首领。',f:all(mul('dmg',2.4),set('big',1.5))}]},
      {n:'毒雾',t:[
        {n:'怪味',c:220,d:'光束会留下毒雾，持续造成伤害。',f:set('spore',9)},
        {n:'越闻越晕',c:460,d:'毒雾更浓，中毒的人走得更慢。',f:all(set('spore',20),set('sporeSlow',.2))},
        {n:'浓雾',c:1500,d:'毒雾会扩散到周围的人。',f:all(set('sporeR',1.8),set('spore',34))},
        {n:'整片山谷',c:5000,d:'毒雾极浓，范围更大，遇火时的爆炸也更加猛烈。',f:all(set('spore',95),set('sporeR',2.4),set('boom',2))}]},
      {n:'仪器',t:[
        {n:'加长天线',c:220,d:'射程更远。',f:mul('range',1.2)},
        {n:'扫描仪',c:420,d:'能识破伪装，被照住的目标会失去一半护甲。',f:all(set('see',1),set('ap',.5))},
        {n:'双束',c:1700,d:'同时照住两个目标。',f:set('multi',2)},
        {n:'四面八方',c:5600,d:'同时照住五个目标。',f:all(set('multi',5),mul('dmg',1.35))}]}]},
  raccoon:{ n:'浣熊失物摊', cost:600, key:'9', kind:'bank', role:'赚钱', h:1.9, limit:5,
    d:'把游客吓掉的东西收起来卖钱，每波结束时结算收入。',
    base:{range:3.2,income:85},
    paths:[
      {n:'生意',t:[
        {n:'多摆两排',c:320,d:'收入提高。',f:add('income',50)},
        {n:'老主顾',c:700,d:'收入进一步提高。',f:add('income',105)},
        {n:'跳蚤市场',c:2200,d:'收入翻倍。',f:mul('income',2.1)},
        {n:'浣熊百货',c:8000,d:'生意越做越大，每波的收入大幅增加。',f:mul('income',2.8)}]},
      {n:'交情',t:[
        {n:'熟人价',c:260,d:'范围内的怪物升级便宜一成。',f:set('disc',.1)},
        {n:'热咖啡',c:480,d:'范围内的怪物攻速提高一成二。',f:set('haste',.12)},
        {n:'内部消息',c:1500,d:'范围内的怪物伤害提高两成，并能识破伪装。',f:all(set('buff',.2),set('lend',1))},
        {n:'地下工会',c:5000,d:'以上加成全部翻倍。',f:all(set('disc',.2),set('haste',.25),set('buff',.4))}]},
      {n:'顺手牵羊',t:[
        {n:'捡漏',c:240,d:'在范围内被吓跑的游客多掉三成零钱。',f:set('loot',.3)},
        {n:'磁铁钩子',c:460,d:'在范围内被吓跑的游客多掉六成零钱，范围也更大。',f:all(set('loot',.6),mul('range',1.3))},
        {n:'翻垃圾桶',c:1300,d:'收入提高，每波额外补回一点保密度。',f:all(add('income',120),set('mend',2))},
        {n:'偷梁换柱',c:4500,d:'在范围内被吓跑的游客掉落的零钱翻倍有余，每波补回的保密度也更多。',f:all(set('loot',1.4),set('mend',5),add('income',160))}]}]},
};
export const TOWER_IDS = Object.keys(TOWERS);
export const TARGETING = {first:'最靠前',last:'最靠后',strong:'最强壮',near:'最近的'};

export const DIFFS = {
  easy:  {n:'淡季', hp:.8,  gold:1.15, lives:120, d:'游客不多，适合先熟悉怪物们。'},
  normal:{n:'旺季', hp:1,   gold:1,    lives:100, d:'标准难度。'},
  hard:  {n:'黄金周末', hp:1.3, gold:.92, lives:50, d:'人山人海，保密度也只有一半。'},
};

// 特别玩法：通关一次后开放，每图每种各有一枚印章
export const MODES = {
  draft:{n:'临时班底',d:'只有随机五种怪物愿意上班，每次开局都不一样。',f:(g,s)=>{ let r=s.seed*7919%2147483647; const rnd=()=>(r=r*48271%2147483647)/2147483647; const must=rnd()<.5?'jackalope':'mothman'; const L=s.allowed.filter(k=>k!==must).sort(()=>rnd()-.5).slice(0,4); s.allowed=s.allowed.filter(k=>k===must||L.includes(k)); s.cash+=150; }},
  rush:{n:'闪电假期',d:'游客走得更快，两波之间也几乎没有喘息的时间，不过赚到的零钱会多一些。',f:(g,s)=>{ g.espeed*=1.3; g.gold*=1.06; s.cash+=200; }},
  solo:{n:'大脚请假',d:'大脚回老家过节去了，全靠其他怪物撑场面。',f:(g,s)=>{ s.hero.dead=1e9; s.cash+=250; }},
};
// 通关哪张图以后谁会加入
export const JOIN = {jersey:'pine',raccoon:'pine',frogman:'lake',flatwoods:'lake'};

// 传闻：每五波三选一，本局有效
export const RUMORS = [
  {id:'phys',n:'松果丰收',d:'所有物理惊吓提高两成。',f:g=>g.phys*=1.2},
  {id:'mind',n:'灵异热线',d:'所有精神惊吓提高两成。',f:g=>g.mind*=1.2},
  {id:'range',n:'天气晴朗',d:'所有怪物的射程提高一成。',f:g=>g.range*=1.1},
  {id:'rate',n:'浓缩咖啡',d:'所有怪物的攻速提高一成二。',f:g=>g.rate*=1.12},
  {id:'cheap',n:'二手市场',d:'建造和升级都便宜一成。',f:g=>g.cost*=.9},
  {id:'gold',n:'钱包没拉好',d:'游客掉落的零钱多两成。',f:g=>g.gold*=1.2},
  {id:'cash',n:'拾到一只手提箱',d:'立刻获得一大笔零钱。',f:(g,s)=>{s.cash+=300+s.wave*45}},
  {id:'slow',n:'路牌被人转了向',d:'所有游客的脚步慢了一成。',f:g=>g.espeed*=.9},
  {id:'veh',n:'图钉',d:'载具受到的伤害提高三成。',f:g=>g.veh*=1.3},
  {id:'air',n:'强风预警',d:'空中目标受到的伤害提高四成，飞得也更慢。',f:g=>{g.air*=1.4}},
  {id:'hero',n:'护林员的新靴子',d:'大脚的伤害和体力提高一半。',f:(g,s)=>{g.hero*=1.5;s.heroRefresh()}},
  {id:'cd',n:'早睡早起',d:'大脚的技能冷却缩短三成。',f:g=>g.cd*=.7},
  {id:'mend',n:'否认声明',d:'恢复一部分保密度。',f:(g,s)=>{s.lives=Math.min(s.maxLives,s.lives+Math.ceil(s.maxLives*.25))}},
  {id:'wet',n:'连日阴雨',d:'淋湿的游客触发导电或结冰时，效果提高一半。',f:g=>g.react*=1.5},
  {id:'fire',n:'干燥季节',d:'燃烧和毒雾伤害提高四成。',f:g=>g.dot*=1.4},
  {id:'pants',n:'洗衣店开业',d:'夜行裤的体力和伤害提高六成。',f:(g,s)=>{g.pants*=1.6}},
  {id:'early',n:'加班费',d:'提前叫来下一波的奖金翻倍。',f:g=>g.early*=2},
  {id:'crit',n:'月圆之夜',d:'所有攻击都有一成机会造成双倍伤害。',f:g=>g.crit+=.1},
];

// 徽章：用通关得到的星星兑换，永久有效
export const BADGES = [
  {id:'cash1',n:'露营入门',c:1,d:'每局开场多一些零钱。',f:(g,s)=>{s.cash+=120}},
  {id:'jack',n:'松果收藏家',c:2,d:'鹿角兔的伤害提高一成半。',f:g=>{g.t.jackalope=1.15}},
  {id:'hero1',n:'大脚印',c:2,d:'大脚的体力和伤害提高两成半。',f:g=>{g.hero*=1.25}},
  {id:'early1',n:'夜猫子',c:2,d:'提前叫来下一波的奖金提高一半。',f:g=>{g.early*=1.5}},
  {id:'sell',n:'环保达人',c:1,d:'拆除怪物时返还九成零钱。',f:g=>{g.sell=.9}},
  {id:'mind1',n:'鬼故事大王',c:3,d:'精神惊吓提高一成。',f:g=>{g.mind*=1.1}},
  {id:'phys1',n:'劈柴能手',c:3,d:'物理惊吓提高一成。',f:g=>{g.phys*=1.1}},
  {id:'cd1',n:'野外急救',c:3,d:'技能冷却缩短一成半。',f:g=>{g.cd*=.85}},
  {id:'range1',n:'观鸟爱好者',c:3,d:'所有怪物的射程略有提高。',f:g=>{g.range*=1.06}},
  {id:'react1',n:'业余化学家',c:3,d:'导电、结冰和爆燃的效果提高三成。',f:g=>{g.react*=1.3}},
  {id:'cash2',n:'资深露营客',c:4,d:'每局开场再多一大笔零钱。',f:(g,s)=>{s.cash+=280}},
  {id:'rumor',n:'包打听',c:4,d:'每次挑选传闻时，可选的传闻多一条。',f:g=>{g.rumorN=4}},
];

export const HERO = {n:'大脚',hp:240,dmg:15,rate:1.15,range:1.35,speed:3.4,block:3,respawn:16,h:2.15,
  skills:{
    roar:{n:'怒吼',key:'Q',cd:24,r:3.8,d:'震住身边的所有游客，并造成精神惊吓。'},
    log: {n:'滚木',key:'W',cd:36,r:1.3,d:'在路上放下一根圆木，逆着人流一路碾过去。',aim:1},
    ufo: {n:'飞碟',key:'E',cd:70,r:2.4,d:'叫来一位老朋友，把一小块范围内的游客吸上天，再丢回他们来时的路上。',aim:1},
  }};

export const REACTIONS = [
  {n:'导电',d:'淋湿的游客被电到时，伤害大增并且会僵住。',a:'尼斯水怪',b:'蛙人魔术师'},
  {n:'结冰',d:'淋湿的游客被雪球击中，会直接冻在原地。',a:'尼斯水怪',b:'度假雪人'},
  {n:'爆燃',d:'毒雾遇到火焰会立刻炸开，波及周围的人。',a:'平林怪',b:'泽西恶魔'},
];
