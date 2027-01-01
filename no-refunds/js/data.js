// All numbers and item text. Damage = base(level) × element match × affix multipliers × crit.
export const ELEM = {
  none: { n: '普通', c: '#f4ead8', hex: 0xfff0d0 },
  fire: { n: '辣酱', c: '#ff6a2b', hex: 0xff6a2b, good: 'plush', bad: 'metal', d: '点燃目标，持续造成伤害，克制绒布' },
  goo: { n: '酸浆', c: '#8be04e', hex: 0x8be04e, good: 'metal', bad: 'shield', d: '腐蚀外壳并减慢行动，克制铁皮' },
  zap: { n: '汽水', c: '#57c8ff', hex: 0x57c8ff, good: 'shield', bad: 'plush', d: '令目标受到的伤害提高，克制泡泡盾' },
};
export const LAYER = { plush: { n: '绒布', c: '#ff5b57' }, metal: { n: '铁皮', c: '#f0b429' }, shield: { n: '泡泡盾', c: '#57c8ff' } };
export const FUSE = { 'fire+goo': { n: '爆燃', c: '#ffb02b' }, 'fire+zap': { n: '串线', c: '#ff6ad5' }, 'goo+zap': { n: '毒雾', c: '#b6f05a' } };
export const RAR = [{ n: '普通', c: '#e9e2d2', m: 1, a: 1 }, { n: '精良', c: '#52d273', m: 1.12, a: 2 }, { n: '稀有', c: '#3fa9ff', m: 1.26, a: 3 }, { n: '史诗', c: '#c45cff', m: 1.42, a: 4 }, { n: '传奇', c: '#ffa21f', m: 1.6, a: 3 }];

// kind: hit = instant, proj = projectile, beam, charge
export const GUN = {
  pistol: { n: '瓶盖手枪', d: '精准可靠，暴击伤害较高。', kind: 'hit', dmg: 34, rpm: 340, mag: 12, rel: 1.15, spread: .35, crit: 2.2, len: .5, kick: .9, snd: 'pistol', fov: 62, rng: 60, s: 'L' },
  smg: { n: '汽水冲锋枪', d: '射速快，适合贴近目标倾泻火力。', kind: 'hit', dmg: 13.5, rpm: 860, mag: 38, rel: 1.5, spread: 1.7, crit: 1.7, len: .62, kick: .38, snd: 'smg', auto: 1, fov: 64, rng: 34 },
  shotgun: { n: '爆米花霰弹枪', d: '一次喷出多颗弹丸，近距离威力惊人。', kind: 'hit', dmg: 14, pel: 10, rpm: 78, mag: 6, rel: 1.7, spread: 4.6, crit: 1.6, len: .8, kick: 2.6, snd: 'shotgun', fov: 66, rng: 20 },
  corndog: { n: '热狗榴弹枪', d: '发射会弹跳的热狗，落地后爆炸。', kind: 'proj', dmg: 112, rpm: 92, mag: 5, rel: 1.9, spread: .6, crit: 1, len: .82, kick: 1.8, snd: 'grenadel', fov: 68, pr: { v: 30, g: 16, r: .16, splash: 3.6, bounce: 1, fuse: 1.6, look: 'dog' } },
  ring: { n: '套圈发射器', d: '掷出会在敌人之间弹射的铁环。', kind: 'proj', dmg: 46, rpm: 205, mag: 10, rel: 1.35, spread: .5, crit: 1.6, len: .68, kick: .9, snd: 'ring', auto: 1, fov: 66, pr: { v: 46, g: 2, r: .3, ric: 3, look: 'ring' } },
  rocket: { n: '烟花火箭筒', d: '命中后绽开一大片烟花。', kind: 'proj', dmg: 178, rpm: 58, mag: 3, rel: 2.1, spread: .2, crit: 1, len: 1.05, kick: 3, snd: 'rocketl', fov: 68, pr: { v: 34, g: 0, r: .16, splash: 4.6, trail: 1, look: 'rocket' } },
  rail: { n: '大力士轨道炮', d: '按住蓄力，松开后贯穿一条直线上的所有目标。', kind: 'charge', dmg: 265, rpm: 80, mag: 4, rel: 1.8, spread: 0, crit: 2, len: 1, kick: 3, snd: 'rail', chg: .62, pierce: 99, fov: 45, rng: 90 },
  candy: { n: '棉花糖缠绕枪', d: '喷出持续的糖丝，被缠住的目标行动迟缓。', kind: 'beam', dmg: 12.5, rpm: 720, mag: 80, rel: 1.6, spread: 0, crit: 1.4, len: .74, kick: .08, snd: 'beam', auto: 1, fov: 68, rng: 17, slow: 1 },
  dart: { n: '气球飞镖枪', d: '命中三次后目标身上的气球会爆开。', kind: 'hit', dmg: 82, rpm: 150, mag: 9, rel: 1.5, spread: .06, crit: 2.5, len: .95, kick: 1.5, snd: 'dart', fov: 36, rng: 90, balloon: 1 },
  tshirt: { n: 'T 恤大炮', d: '把目标直接轰飞，撞到墙上会再受一次伤。', kind: 'proj', dmg: 98, rpm: 104, mag: 6, rel: 1.6, spread: .5, crit: 1.5, len: .9, kick: 2.2, snd: 'tcannon', fov: 66, pr: { v: 44, g: 6, r: .38, knock: 15, pierce: 1, look: 'shirt' } },
  minigun: { n: '旋转木马机炮', d: '需要预热，转起来之后火力不断，移动会变慢。', kind: 'hit', dmg: 15.5, rpm: 1150, mag: 130, rel: 2.6, spread: 1.9, crit: 1.6, len: .92, kick: .3, snd: 'minigun', auto: 1, spin: .7, heavy: .72, fov: 66, rng: 40 },
  bubble: { n: '泡泡机', d: '吹出会追踪敌人的泡泡，一个破裂时，旁边的泡泡也会跟着破裂。', kind: 'proj', dmg: 36, rpm: 330, mag: 26, rel: 1.5, spread: 5, crit: 1.3, len: .66, kick: .25, snd: 'bubble', auto: 1, fov: 68, pr: { v: 13, g: -.4, r: .34, splash: 1.7, home: 5, life: 3.4, drag: .5, look: 'bubble' } },
};
// starting guns must be unlocked or owned by default
export const GUN0 = ['pistol', 'smg', 'shotgun', 'corndog', 'ring', 'dart', 'tshirt'];

export const BRAND = {
  toss: { n: '用完即弃', c: '#ff5b57', d: '换弹时把枪丢出去当炸弹，剩余子弹越多，爆炸越强。', m: { rel: .85 } },
  grand: { n: '连环中奖', c: '#ffd24a', d: '暴击的子弹会弹向附近的另一名敌人。', m: { crit: 1.1 } },
  over: { n: '加班工坊', c: '#ff8f2b', d: '持续开火时射速不断提高，停火后恢复。', m: { mag: 1.3, dmg: .94 } },
  loud: { n: '大嗓门', c: '#57c8ff', d: '所有子弹都带小范围爆炸，射速略低。', m: { rpm: .86 } },
  spark: { n: '闪亮亮', c: '#ff7ad9', d: '必定附带属性，触发属性效果的几率更高。', m: { dmg: .95 } },
};
// affixes: m = always-on multiplier, f(ctx) = conditional multiplier, e = behaviour flag read by the weapon code
export const AFFIX = {
  close: { n: '贴脸', d: '距离越近伤害越高，最多提高 40%。', f: c => 1 + .4 * Math.max(0, 1 - c.dist / 9) },
  far: { n: '远射', d: '距离越远伤害越高，最多提高 40%。', f: c => 1 + .4 * Math.min(1, Math.max(0, c.dist - 8) / 16) },
  first: { n: '见面礼', d: '对满血目标造成双倍伤害。', f: c => c.full ? 2 : 1 },
  last: { n: '压轴', d: '弹匣最后三分之一的子弹伤害提高 60%。', f: c => c.magLeft <= .34 ? 1.6 : 1 },
  air: { n: '腾空', d: '在空中时伤害提高 40%。', f: c => c.air ? 1.4 : 1 },
  slide: { n: '滑铲手', d: '滑铲期间伤害提高 50%，并且不消耗子弹。', f: c => c.slide ? 1.5 : 1, e: 'slidefree' },
  weak: { n: '落井下石', d: '对带有属性效果的目标伤害提高 35%。', f: c => c.status ? 1.35 : 1 },
  giant: { n: '巨人克星', d: '对精英和头目伤害提高 30%。', f: c => c.big ? 1.3 : 1 },
  alone: { n: '单挑', d: '目标附近没有同伴时伤害提高 40%。', f: c => c.alone ? 1.4 : 1 },
  rage: { n: '越挫越勇', d: '生命越低伤害越高，最多提高 60%。', f: c => 1 + .6 * (1 - c.hp) },
  pierce: { n: '穿透', d: '子弹能够穿过一名敌人。', e: 'pierce' },
  bounce: { n: '反弹', d: '子弹碰到墙壁后会弹开一次。', e: 'bounce' },
  twin: { n: '双黄蛋', d: '有 25% 的几率多射出一发子弹。', e: 'twin' },
  free: { n: '续杯', d: '暴击时有 40% 的几率不消耗子弹。', e: 'free' },
  leech: { n: '提神', d: '用这把枪击败敌人会恢复少量生命。', e: 'leech' },
  refill: { n: '顺手补弹', d: '击败敌人时补回 30% 弹匣。', e: 'refill' },
  boom: { n: '礼花', d: '击败的敌人会爆炸，波及周围。', e: 'boom' },
  chain: { n: '连电', d: '每第六发子弹会释放连锁电弧。', e: 'chain' },
  frenzy: { n: '手热', d: '击败敌人后短时间内射速提高。', e: 'frenzy' },
  kick: { n: '后坐推进', d: '在空中开火会把自己往后推。', e: 'kick', m: { dmg: 1.12 } },
  bigmag: { n: '加长弹匣', d: '弹匣容量提高 50%。', m: { mag: 1.5 } },
  quick: { n: '快手', d: '换弹速度提高 40%。', m: { rel: .6 } },
  fast: { n: '急性子', d: '射速提高 25%。', m: { rpm: 1.25 } },
  heavy: { n: '重弹头', d: '伤害提高 30%，射速略微降低。', m: { dmg: 1.36, rpm: .9 } },
  sharp: { n: '正中要害', d: '暴击伤害提高 40%。', m: { crit: 1.4 } },
};
export const LEGEND = {
  pistol: { n: '最后通牒', d: '每次暴击都会使下一发子弹的伤害翻倍，最高六倍，打空一发就清零。', e: 'double' },
  smg: { n: '摇晃十下', d: '弹匣打空时会喷出一圈汽水，震开并电击周围的敌人。', e: 'sodaburst', el: 'zap' },
  shotgun: { n: '整桶倒扣', d: '弹丸会在命中处留下爆米花，片刻后依次炸开。', e: 'kernels' },
  corndog: { n: '一锅端', d: '热狗爆炸后分裂成几根小热狗继续弹跳。', e: 'cluster' },
  ring: { n: '永不落地', d: '铁环会一直弹射，直到找不到新的目标。', e: 'endless' },
  rocket: { n: '闭园烟火', d: '爆炸后还有几枚小火箭自动飞向附近的敌人。', e: 'swarm', el: 'fire' },
  rail: { n: '一锤响铃', d: '蓄满力发射时，每多贯穿一个目标，伤害就会提高。', e: 'bell' },
  candy: { n: '甜到发齁', d: '被糖丝缠住的目标被击败后，糖丝会自动缠上旁边的敌人。', e: 'spreadcandy' },
  dart: { n: '百发百中', d: '瞄准时飞镖会自动修正到弱点。', e: 'aimhelp' },
  tshirt: { n: '撞衫', d: '被轰飞的敌人撞上同伴时，双方都会受到伤害。', e: 'pile' },
  minigun: { n: '停不下来', d: '停火后能长时间保持转速，持续射击时会逐渐补回子弹。', e: 'neverstop' },
  bubble: { n: '密不透风', d: '泡泡会先绕着你旋转，挡住飞来的子弹，随后再冲向敌人。', e: 'orbit' },
};

// stickers (run upgrades). i = picture index in the sheet, t = tags, v = value per level
export const TAGS = { fire: '辣酱', zap: '汽水', goo: '酸浆', boom: '爆炸', bounce: '弹射', crit: '暴击', move: '机动', chomp: '撕咬', skill: '绝活', guard: '生存', rich: '财运' };
export const STK = {
  chili: { i: 0, n: '特辣酱包', t: ['fire'], d: v => `子弹有 ${v}% 的几率点燃目标。`, v: [18, 28, 40] },
  soda: { i: 1, n: '摇过的汽水', t: ['zap', 'crit'], d: v => `暴击时放出电弧，击中附近 ${v} 名敌人。`, v: [2, 3, 5] },
  slime: { i: 2, n: '过期酸浆', t: ['goo'], d: v => `击败敌人会留下一滩酸浆，踩到的敌人持续受伤。范围 ${v} 米。`, v: [2.5, 3.5, 4.5] },
  pop: { i: 3, n: '爆米花连锁', t: ['boom'], d: v => `被击败的敌人有 ${v}% 的几率爆炸，并可能引发连锁爆炸。`, v: [35, 55, 80] },
  cool: { i: 4, n: '墨镜鸭', t: ['crit'], d: v => `每次换弹后的前 ${v} 发子弹必定暴击。`, v: [1, 2, 3] },
  spring: { i: 5, n: '弹簧鞋垫', t: ['move', 'boom'], d: v => `多一次跳跃，落地时震开脚边的敌人，造成 ${v} 点伤害。`, v: [60, 110, 180], lvl: 1 },
  aim: { i: 6, n: '老顾客', t: ['crit'], d: v => `连续命中同一目标时伤害逐次提高，最多 ${v}%。`, v: [40, 65, 100] },
  coaster: { i: 7, n: '过山车惯性', t: ['move'], d: v => `移动得越快伤害越高，最多提高 ${v}%。`, v: [25, 40, 60] },
  jaws: { i: 8, n: '鳄鱼胃口', t: ['chomp', 'guard'], d: v => `敌人更早进入可撕咬状态，撕咬额外恢复 ${v} 点生命。`, v: [10, 18, 28] },
  magnet: { i: 9, n: '大磁铁', t: ['rich'], d: v => `掉落物会自动飞向你，捡起代币时补充 ${v}% 的弹匣。`, v: [4, 7, 12] },
  cotton: { i: 10, n: '黏手棉花糖', t: ['goo'], d: v => `子弹会减慢目标，叠满后将其定住 ${v} 秒。`, v: [1, 1.5, 2.2] },
  beach: { i: 11, n: '沙滩球', t: ['bounce'], d: v => `子弹命中后有 ${v}% 的几率弹向另一名敌人。`, v: [30, 50, 80] },
  ticket: { i: 12, n: '金色门票', t: ['rich'], d: v => `每次挑选奖励时多 ${v} 次刷新机会，稀有物品更常出现。`, v: [1, 2, 3] },
  angry: { i: 13, n: '气球脾气', t: ['guard'], d: v => `生命低于 40% 时，伤害提高 ${v}%。`, v: [35, 55, 80] },
  donut: { i: 14, n: '三层甜甜圈', t: ['guard'], d: v => `短时间内连续击败三名敌人，恢复 ${v} 点生命。`, v: [8, 14, 22] },
  skate: { i: 15, n: '火轮滑', t: ['fire', 'move'], d: v => `滑铲时留下一道火焰，每秒造成 ${v} 点伤害。`, v: [45, 80, 130] },
  snow: { i: 16, n: '彩虹刨冰', t: ['skill'], d: v => `使用绝活时冻住周围的敌人 ${v} 秒。`, v: [1.5, 2.2, 3] },
  pig: { i: 17, n: '存钱罐', t: ['rich'], d: v => `每持有 100 枚代币，伤害提高 ${v}%。`, v: [6, 9, 14] },
  glove: { i: 18, n: '拳击手套', t: ['chomp'], d: v => `甩尾会把敌人击飞，撞墙时受到 ${v} 点伤害。`, v: [90, 150, 240] },
  scope: { i: 19, n: '二手瞄准镜', t: ['crit'], d: v => `瞄准射击时暴击伤害提高 ${v}%。`, v: [30, 50, 80] },
  umbrella: { i: 20, n: '应急雨伞', t: ['guard'], d: v => `护盾破碎时撑开雨伞，弹开敌人并获得 ${v} 秒无敌。`, v: [1, 1.5, 2.2] },
  top: { i: 21, n: '陀螺', t: ['bounce', 'chomp'], d: v => `冲刺结束时原地甩尾一圈，造成 ${v} 点伤害。`, v: [60, 100, 160] },
  cone: { i: 22, n: '笑脸冰淇淋', t: ['guard'], d: v => `生命上限提高 ${v} 点，清完一个场地后恢复部分生命。`, v: [20, 35, 55] },
  wrench: { i: 23, n: '松动的扳手', t: ['boom'], d: v => `换弹之后的几秒内射速提高 ${v}%。`, v: [20, 32, 50] },
  horn: { i: 24, n: '扩音喇叭', t: ['boom'], d: v => `爆炸范围和爆炸伤害提高 ${v}%。`, v: [25, 40, 65] },
  cherry: { i: 25, n: '双子樱桃', t: ['bounce'], d: v => `开火时有 ${v}% 的几率多射一发。`, v: [14, 22, 34] },
  wing: { i: 26, n: '飞翼球鞋', t: ['move'], d: v => `在空中击败敌人会返还冲刺次数，空中伤害提高 ${v}%。`, v: [15, 25, 40] },
  vend: { i: 27, n: '踹一脚售货机', t: ['rich'], d: v => `商店商品降价 ${v}%，武器宝箱额外开出一把枪。`, v: [20, 32, 45] },
  tail: { i: 28, n: '强壮的尾巴', t: ['chomp', 'move'], d: v => `冲刺撞到的敌人受到 ${v} 点伤害。`, v: [70, 120, 190] },
  glass: { i: 29, n: '倒着走的沙漏', t: ['skill'], d: v => `每击败一名敌人，绝活冷却缩短 ${v}%。`, v: [5, 8, 12] },
  xl: { i: 30, n: '加大杯', t: ['zap'], d: v => `弹匣容量提高 ${v}%。`, v: [25, 45, 70] },
  smile: { i: 31, n: '微笑炸弹', t: ['boom'], d: v => `换弹时在脚边留下一颗炸弹，造成 ${v} 点伤害。`, v: [80, 140, 220] },
  pie: { i: 32, n: '奶油派', t: ['boom'], d: v => `爆炸命中的敌人有 ${v}% 的几率被糊住眼睛，暂时无法攻击。`, v: [25, 40, 60] },
  tomato: { i: 33, n: '烂番茄', t: ['fire', 'crit'], d: v => `对燃烧中的敌人打出暴击时，火焰会溅向周围，造成相当于武器伤害 ${v}% 的伤害。`, v: [45, 75, 120] },
  sour: { i: 34, n: '酸倒牙糖果', t: ['goo'], d: v => `子弹有 ${v}% 的几率附带酸浆，对铁皮伤害更高。`, v: [18, 28, 40] },
  duo: { i: 35, n: '左右开弓', t: ['crit'], d: v => `切换武器后的几秒内伤害提高 ${v}%。`, v: [25, 40, 65] },
  pinball: { i: 36, n: '弹珠台', t: ['bounce'], d: v => `子弹每弹射一次，伤害提高 ${v}%，并且可以多弹一次。`, v: [25, 40, 60] },
  bowl: { i: 37, n: '全倒', t: ['bounce', 'boom'], d: v => `被击败的敌人会飞出去，砸中同伴造成 ${v} 点伤害。`, v: [70, 120, 190] },
  jack: { i: 38, n: '玩偶盒', t: ['guard'], d: v => `受伤时有 ${v}% 的几率弹出一个小丑吸引火力。`, v: [15, 25, 40] },
  disco: { i: 39, n: '迪斯科灯球', t: ['fire', 'zap', 'goo'], d: v => `战斗中每隔几秒释放一次随机属性的光环，造成 ${v} 点伤害。`, v: [40, 70, 110] },
  clover: { i: 40, n: '四叶草', t: ['crit', 'rich'], d: v => `命中敌人的任何部位，都有 ${v}% 的几率打出暴击。`, v: [10, 16, 25] },
  chute: { i: 41, n: '降落伞', t: ['move'], d: v => `在空中按住跳跃键可以滑翔，滑翔时伤害提高 ${v}%。`, v: [25, 40, 65] },
  ball: { i: 42, n: '拆楼铁球', t: ['move', 'boom'], d: v => `在空中按滑铲键会重重砸向地面，造成 ${v} 点伤害。`, v: [110, 190, 300] },
  prism: { i: 43, n: '三棱镜', t: ['fire', 'zap', 'goo', 'crit'], d: v => `暴击有 ${v}% 的几率附带一种随机属性。`, v: [35, 55, 85] },
  gum: { i: 44, n: '泡泡糖', t: ['guard'], d: v => `护盾上限提高 ${v} 点，并且恢复得更快。`, v: [20, 35, 55] },
  crown: { i: 45, n: '当日之星', t: ['rich'], d: v => `对精英和头目的伤害提高 ${v}%。`, v: [20, 32, 50] },
  burger: { i: 46, n: '爱心汉堡', t: ['guard'], d: v => `倒下后会原地站起，并恢复 ${v}% 的生命。每个园区限一次。`, v: [30, 50, 75] },
  comet: { i: 47, n: '许愿彗星', t: ['boom', 'skill'], d: v => `每击败八名敌人，召来一颗彗星砸向敌人最密集的地方，造成 ${v} 点伤害。`, v: [150, 260, 420] },
};
// tag milestones: owning several stickers of one kind unlocks a bonus
export const SYN = {
  fire: [3, '火势蔓延', '燃烧的敌人会点燃靠近自己的同伴。'], zap: [3, '短路', '处于汽水效果中的敌人受到攻击时，有几率向附近的敌人释放电弧。'], goo: [3, '腐蚀殆尽', '踩在酸浆里的敌人，铁皮会持续减少。'],
  boom: [4, '余震', '每次爆炸后，原地会再发生一次威力较小的爆炸。'], bounce: [3, '弹弹命中', '弹射优先飞向弱点，弹射命中视为暴击。'], crit: [4, '全场欢呼', '暴击会让下一次换弹瞬间完成。'],
  move: [3, '园区飞人', '冲刺次数加一，移动速度提高。'], chomp: [2, '胃口大开', '撕咬之后的几秒内伤害大幅提高。'], skill: [2, '返场演出', '绝活冷却缩短 30%。'], guard: [4, '皮糙肉厚', '受到的伤害降低 20%。'], rich: [3, '阔绰', '获得的代币增加一半。'],
};

export const SKILL = {
  spin: { n: '鳄鱼翻滚', cd: 14, d: '原地高速旋转，弹开所有子弹，把周围的敌人卷起来甩飞。', i: 28 },
  cart: { n: '爆米花推车', cd: 22, d: '放下一辆自动开火的爆米花推车，敌人靠近时推车会爆炸。', i: 3 },
  cup: { n: '超大杯', cd: 24, d: '一手一把枪同时开火，几秒之内不消耗子弹。', i: 30 },
};

// enemies. lay = layers as share of hp. tok = attack token cost. cost = wave budget
export const FOE = {
  teeth: { n: '发条假牙', hp: 46, lay: { plush: 1 }, spd: 7.4, r: .42, h: .75, cost: 1, dmg: 9, ai: 'rush', zones: [0, 1, 2], fear: 1 },
  usher: { n: '检票员', hp: 110, lay: { plush: 1 }, spd: 4, r: .48, h: 1.95, cost: 2, dmg: 9, ai: 'shoot', zones: [0, 1], rng: [8, 20], shot: { v: 21, n: 3, gap: .16, look: 'ticket' }, cd: [2, 3.2], tell: .5 },
  popdrone: { n: '爆米花无人机', hp: 74, lay: { metal: .6, plush: .4 }, spd: 5, r: .6, h: 1.2, cost: 2, dmg: 8, ai: 'fly', zones: [0, 1, 2], rng: [6, 15], shot: { v: 16, n: 5, gap: .1, spread: 5, look: 'corn' }, cd: [2.4, 3.6], tell: .45, alt: 3.2 },
  walrus: { n: '海象吉祥物', hp: 265, lay: { plush: 1 }, spd: 4.4, r: .78, h: 2.15, cost: 4, dmg: 24, ai: 'charge', zones: [0, 1], cd: [3, 4.6], tell: .75 },
  flamingo: { n: '火烈鸟狙击手', hp: 105, lay: { plush: 1 }, spd: 3.6, r: .5, h: 2.5, cost: 3, dmg: 27, ai: 'snipe', zones: [0, 1, 2], rng: [16, 42], cd: [3, 4.4], tell: 1.35 },
  hippo: { n: '河马迫击炮', hp: 245, lay: { plush: .6, metal: .4 }, spd: 0, r: 1, h: 2.1, cost: 4, dmg: 20, ai: 'mortar', zones: [1, 2], rng: [7, 44], cd: [3.2, 4.4], tell: .7 },
  parrot: { n: '喇叭鹦鹉', hp: 92, lay: { plush: 1 }, spd: 5, r: .5, h: 1.15, cost: 3, dmg: 0, ai: 'support', zones: [1, 2], cd: [5, 7], tell: .6, alt: 2.6 },
  strong: { n: '铁皮大力士', hp: 520, lay: { metal: .75, plush: .25 }, spd: 3.1, r: .95, h: 2.7, cost: 7, dmg: 26, ai: 'heavy', zones: [0, 1, 2], rng: [0, 26], cd: [2.6, 3.8], tell: .8 },
  astro: { n: '太空馆保安', hp: 165, lay: { shield: .45, plush: .55 }, spd: 5, r: .52, h: 2.05, cost: 3, dmg: 10, ai: 'jet', zones: [2], rng: [7, 22], shot: { v: 27, n: 4, gap: .12, look: 'laser' }, cd: [2, 3], tell: .45 },
  duck: { n: '橡皮鸭船长', hp: 5200, lay: { plush: 1 }, spd: 5, r: 2, h: 4.6, dmg: 24, ai: 'duck', boss: 1 },
  gorilla: { n: '鼓手大猩猩', hp: 7600, lay: { metal: .35, plush: .65 }, spd: 6, r: 1.7, h: 4.4, dmg: 26, ai: 'gorilla', boss: 1 },
  manager: { n: '园长梅里', hp: 9800, lay: { shield: .3, metal: .25, plush: .45 }, spd: 6, r: 1, h: 3.1, dmg: 24, ai: 'manager', boss: 1 },
};
export const ELITE = { // elite modifiers
  armor: { n: '裹铁皮', d: '外面多包了一层铁皮', c: 0xf0b429 }, quick: { n: '赶时间', d: '行动迅速', c: 0xff5b57 }, bomb: { n: '揣着礼花', d: '被击败时爆炸', c: 0xff8f2b }, bubble: { n: '吹泡泡', d: '护盾会再生', c: 0x57c8ff }, boss: { n: '带班', d: '为同伴提供护盾', c: 0xc45cff },
};
// permanent upgrades at the prize counter. cost list = tickets per level
export const META = {
  hp: { i: 22, n: '加量早餐', d: v => `生命上限提高 ${v} 点`, v: [10, 20, 30, 45, 60], c: [30, 60, 110, 180, 280] },
  shield: { i: 44, n: '厚实腰包', d: v => `护盾上限提高 ${v} 点`, v: [10, 20, 30, 40], c: [40, 80, 150, 240] },
  dmg: { i: 8, n: '磨牙棒', d: v => `所有伤害提高 ${v}%`, v: [4, 8, 12, 16, 20], c: [40, 80, 150, 240, 360] },
  dash: { i: 15, n: '第二双鞋', d: v => `冲刺次数加 ${v}`, v: [1], c: [180] },
  coin: { i: 17, n: '零花钱', d: v => `出发时自带 ${v} 枚代币`, v: [40, 80, 130], c: [30, 70, 130] },
  reroll: { i: 21, n: '挑剔的眼光', d: v => `每局多 ${v} 次刷新机会`, v: [1, 2, 3], c: [50, 110, 200] },
  luck: { i: 40, n: '好运硬币', d: v => `高品质武器的出现几率提高 ${v}%`, v: [10, 20, 32], c: [70, 140, 260] },
  chomp: { i: 18, n: '口腔护理', d: v => `撕咬恢复的生命提高 ${v}%`, v: [25, 50, 80], c: [40, 90, 170] },
  start: { i: 35, n: '自带家伙', d: v => ['出发时可以从两把枪里挑一把', '出发时可以从三把枪里挑一把', '出发时挑选的枪至少是精良品质'][v - 1], v: [1, 2, 3], c: [60, 120, 220] },
  revive: { i: 46, n: '意外保险', d: v => `每局有 ${v} 次倒下后重新站起的机会`, v: [1], c: [400] },
  stk: { i: 45, n: '老会员', d: v => `出发时自带 ${v} 张随机贴纸`, v: [1, 2], c: [160, 340] },
  four: { i: 12, n: '多看一眼', d: () => '挑选贴纸时多一个选项', v: [1], c: [300] },
};
export const UNLOCK = { rail: 60, rocket: 70, candy: 80, minigun: 110, bubble: 110, cart: 90, cup: 150 };
export const VIP = [ // difficulty tiers; each adds to the ones below
  { n: '普通票', d: '标准难度。' }, { n: '银卡', d: '敌人生命提高 20%，奖券多得 20%。' }, { n: '金卡', d: '精英出现得更频繁，奖券多得 40%。' }, { n: '白金卡', d: '敌人伤害提高 30%，奖券多得 60%。' }, { n: '黑卡', d: '同时进攻的敌人更多，奖券多得 90%。' }, { n: '终身会员', d: '头目会使出全部招式，奖券多得一倍以上。' }];
