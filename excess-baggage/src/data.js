// 《超重行李》物品、配方、旅客、纪念章、事件数据
// 形状：# 占格，* 星位。v 为 1/2/3 星数值。
export const TAG={food:'食物',elec:'电器',plant:'植物',cloth:'衣物',toy:'玩具',tool:'工具',heavy:'重物',frag:'易碎',gem:'贵重'};
export const ST={shield:'护盾',regen:'回复',burn:'烫伤',mold:'霉菌',slow:'黏糊',haste:'活力',luck:'幸运',thorn:'带刺'};
export const STDESC={
 shield:'抵挡等量伤害，战斗结束后消失。',
 regen:'每 2 秒恢复等同层数的生命。',
 burn:'每秒受到等同层数的伤害，随后减少 1 层。会先扣除护盾。',
 mold:'每 2 秒受到等同层数的伤害，无视护盾。',
 slow:'每层使全部物品减速 3%，最多 15 层；每 2 秒减少 1 层。',
 haste:'每层使全部物品加速 3%，最多 15 层。',
 luck:'每层使伤害的暴击率提高 5%，暴击造成双倍伤害。',
 thorn:'受到近战伤害时，对攻击方造成等同层数的伤害，最多为该次伤害的一半。'};
export const RAR=['普通','精良','稀有','珍品','典藏'];
const adjN=(I,t)=>I.adj.filter(j=>j.has(t)).length;
const I_=(name,shape,kg,price,rar,tags,cd,v,t,fn)=>({name,shape,kg,price,rar,tags:tags.split(' '),cd,v,t,...fn});
const M={melee:1};
export const ITEMS={
// ── 食物
sausage:I_('香肠',['##'],1,3,0,'food',2.8,{a:[5,9,15],b:[1,2,3]},'造成 {a} 点近战伤害。每有一件相邻的食物，伤害 +{b}。',{act:(I,B)=>B.hit(I,I.a+I.b*adjN(I,'food'),M)}),
baguette:I_('法棍',['###*'],1,3,0,'food',2.8,{a:[5,9,16],b:[.4,.6,.9]},'造成 {a} 点近战伤害，并使星位物品推进 {b} 秒。',{act:(I,B)=>{B.hit(I,I.a,M);I.star.forEach(j=>B.adv(j,I.b,I))}}),
egg:I_('鸡蛋',['#'],1,3,0,'food frag',3,{a:[6,11,19],b:[2,3,5]},'每场一次：第 {cd} 秒投出，造成 {a} 点伤害并施加 {b} 层黏糊。',{once:1,act:(I,B)=>{B.hit(I,I.a);B.give(I,I.E,'slow',I.b)}}),
banana:I_('香蕉',['#.','##'],1,3,0,'food',4,{a:[4,7,12],b:[1,1,2]},'恢复 {a} 点生命，获得 {b} 层活力。',{act:(I,B)=>{B.heal(I,I.a);B.give(I,I.S,'haste',I.b)}}),
milk:I_('牛奶',['#','#'],1,3,0,'food',4,{a:[7,12,20],b:[2,3,5]},'恢复 {a} 点生命，并清除自身 {b} 层霉菌。',{act:(I,B)=>{B.heal(I,I.a);B.cut(I.S,'mold',I.b)}}),
chili:I_('辣椒',['#'],1,4,1,'food plant',4,{a:[2,4,6],b:[12,18,26]},'施加 {a} 层烫伤。相邻的食物触发速度 +{b}%。',{aura:I=>I.adj.forEach(j=>j.has('food')&&(j.spd+=I.b/100)),act:(I,B)=>B.give(I,I.E,'burn',I.a)}),
honey:I_('蜂蜜',['#','#'],2,5,1,'food',5,{a:[4,7,12],b:[2,3,4]},'恢复 {a} 点生命，并施加 {b} 层黏糊。',{act:(I,B)=>{B.heal(I,I.a);B.give(I,I.E,'slow',I.b)}}),
cheese:I_('奶酪',['##','#.'],2,4,0,'food',0,{a:[32,58,98]},'战斗开始时，生命上限 +{a}。',{start:(I,B)=>B.maxhp(I,I.a)}),
soda:I_('汽水',['#','#'],1,4,0,'food',0,{a:[2,4,6]},'战斗开始时，获得 {a} 层活力。',{start:(I,B)=>B.give(I,I.S,'haste',I.a)}),
cake:I_('生日蛋糕',['##','##'],3,8,2,'food',4,{a:[9,16,28],b:[1,2,3]},'恢复 {a} 点生命，本场战斗内全部食物的伤害与恢复量 +{b}。',{act:(I,B)=>{B.heal(I,I.a);I.S.items.forEach(j=>j.has('food')&&(j.plus+=I.b))}}),
coffee:I_('咖啡豆',['#','#'],1,5,1,'food',0,{a:[22,33,48]},'相邻物品触发速度 +{a}%。',{aura:I=>I.adj.forEach(j=>j.spd+=I.a/100)}),
melon:I_('西瓜',['##','##'],6,6,1,'food plant heavy',5,{a:[14,26,44],b:[12,22,38]},'造成 {a} 点近战伤害。生命首次低于一半时，恢复 {b} 点生命。',{act:(I,B)=>B.hit(I,I.a,M),half:(I,B)=>B.heal(I,I.b)}),
// ── 工具与厨具
pan:I_('平底锅',['##','##'],3,5,0,'tool',3,{a:[8,14,24],b:[10,14,20]},'造成 {a} 点近战伤害。每有一件相邻的食物，触发速度 +{b}%。',{aura:I=>I.spd+=adjN(I,'food')*I.b/100,act:(I,B)=>B.hit(I,I.a,M)}),
toaster:I_('吐司机',['##','##'],2,6,1,'elec',3.8,{a:[5,9,15],b:[1,1,1]},'弹出 1 片吐司，造成 {a} 点伤害。每有一件相邻的食物，多弹出 1 片。',{act:(I,B)=>{let n=1+adjN(I,'food');while(n--)B.hit(I,I.a)}}),
kettle:I_('电热水壶',['##','##'],3,6,1,'elec',4,{a:[4,6,9]},'施加 {a} 层烫伤。',{act:(I,B)=>B.give(I,I.E,'burn',I.a)}),
pin:I_('擀面杖',['###'],2,4,0,'tool',3,{a:[8,14,24],b:[0.4,0.5,0.8]},'造成 {a} 点近战伤害。相邻的食物触发时，本件推进 {b} 秒。',{act:(I,B)=>B.hit(I,I.a,M),ally:(I,J,B)=>I.adj.includes(J)&&J.has('food')&&B.adv(I,I.b,J)}),
spatula:I_('锅铲',['*##'],1,3,0,'tool',2,{a:[3,6,10],b:[0.6,0.9,1.2]},'造成 {a} 点近战伤害，并使星位物品推进 {b} 秒。',{act:(I,B)=>{B.hit(I,I.a,M);I.star.forEach(j=>B.adv(j,I.b,I))}}),
hammer:I_('锤子',['##','#.'],3,5,0,'tool',3,{a:[9,16,28],b:[8,14,24]},'先击碎对方 {b} 点护盾，再造成 {a} 点近战伤害。',{act:(I,B)=>{I.E.shield=Math.max(0,I.E.shield-I.b);B.hit(I,I.a,M)}}),
golf:I_('高尔夫球杆',['#.','#.','##','.*'],3,7,1,'tool',4,{a:[10,18,31]},'造成 {a} 点近战伤害，并立即触发星位的玩具或食物。',{act:(I,B)=>{B.hit(I,I.a,M);I.star.forEach(j=>(j.has('toy')||j.has('food'))&&B.trig(j,I))}}),
anvil:I_('铁砧',['###','.#.'],9,9,3,'heavy tool',6,{a:[54,98,165],b:[35,45,55]},'战斗开始时获得 {a} 点护盾。每次触发造成当前护盾 {b}% 的近战伤害。',{start:(I,B)=>B.shield(I,I.a),act:(I,B)=>B.hit(I,Math.max(4,Math.round(I.S.shield*I.b/100)),M)}),
glue:I_('胶水',['#','#'],1,4,0,'tool',4.4,{a:[2,3,5],b:[1,1,2]},'施加 {a} 层黏糊。相邻的易碎品每场可多使用 {b} 次。',{aura:I=>I.adj.forEach(j=>j.def.once&&(j.uses+=I.b)),act:(I,B)=>B.give(I,I.E,'slow',I.a)}),
tape:I_('胶带',['#'],1,3,0,'tool',0,{a:[10,18,31],b:[6,9,15]},'战斗开始时获得 {a} 点护盾，每有一件相邻物品再 +{b}。',{start:(I,B)=>B.shield(I,I.a+I.b*I.adj.length)}),
lens:I_('放大镜',['*','#','#'],1,5,1,'tool',0,{a:[36,56,84],b:[25,40,60]},'星位物品伤害 +{a}%，暴击率 +{b}%。',{aura:I=>I.star.forEach(j=>{j.mul+=I.a/100;j.crit+=I.b/100})}),
wrench:I_('扳手',['##'],2,5,1,'tool',2.8,{a:[7,12,21],b:[.5,.7,1]},'造成 {a} 点近战伤害，并使相邻的电器推进 {b} 秒。',{act:(I,B)=>{B.hit(I,I.a,M);I.adj.forEach(j=>j.has('elec')&&B.adv(j,I.b,I))}}),
scissors:I_('剪刀',['#','#'],1,4,0,'tool',2.2,{a:[7,12,20]},'造成 {a} 点近战伤害，无视护盾。',{act:(I,B)=>B.hit(I,I.a,{melee:1,pierce:1})}),
dumbbell:I_('哑铃',['##'],8,4,0,'heavy tool',0,{a:[1,2,4]},'全部近战物品的伤害 +{a}。',{aura:I=>I.S.items.forEach(j=>j.def.mel&&(j.plus+=I.a))}),
extin:I_('灭火器',['#','#','#'],5,6,1,'tool heavy',4,{a:[13,24,41],b:[4,6,10]},'获得 {a} 点护盾，清除自身 {b} 层烫伤，并施加 1 层黏糊。',{act:(I,B)=>{B.shield(I,I.a);B.cut(I.S,'burn',I.b);B.give(I,I.E,'slow',1)}}),
thermos:I_('保温杯',['#','#'],2,5,1,'food',4,{a:[3,6,10]},'获得 {a} 层回复。',{act:(I,B)=>B.give(I,I.S,'regen',I.a)}),
book:I_('大辞典',['##','##'],6,7,2,'heavy',4.6,{a:[6,10,16],b:[2,3,5]},'造成 {a} 点近战伤害。行李箱内每有一种不同的标签，伤害 +{b}。',{act:(I,B)=>B.hit(I,I.a+I.b*I.S.kinds,M)}),
camera:I_('摄影机',['##*','##*'],2,9,3,'elec gem',5.6,{a:[1,2,3]},'施加 {a} 层黏糊，并立即触发星位物品一次。',{act:(I,B)=>{B.give(I,I.E,'slow',I.a);I.star.forEach(j=>B.trig(j,I))}}),
trumpet:I_('小号',['###'],2,6,1,'toy',4.2,{a:[0.4,0.6,0.8],b:[1,1,2]},'使同一行的其他物品推进 {a} 秒，并获得 {b} 层活力。',{act:(I,B)=>{I.row.forEach(j=>B.adv(j,I.a,I));B.give(I,I.S,'haste',I.b)}}),
// ── 电器
battery:I_('电池',['#','#'],2,4,0,'elec',0,{a:[36,54,80]},'相邻的电器触发速度 +{a}%。',{aura:I=>I.adj.forEach(j=>j.has('elec')&&(j.spd+=I.a/100))}),
clock:I_('闹钟',['##','##'],2,7,2,'elec toy',5.2,{a:[1,2,3]},'立即触发 {a} 件相邻物品，按顺序轮流。',{act:(I,B)=>{const l=I.adj.filter(j=>j.def.act&&!j.def.once);for(let k=0;k<Math.min(I.a,l.length);k++)B.trig(l[I.n++%l.length],I)}}),
torch:I_('手电筒',['##**'],2,6,1,'elec',3.8,{a:[3,5,9]},'造成 {a} 点伤害。星位物品的下一次伤害必定暴击。',{act:(I,B)=>{B.hit(I,I.a);I.star.forEach(j=>j.sure=1)}}),
dryer:I_('吹风机',['##','#.'],2,5,1,'elec',3,{a:[8,14,24],b:[2,3,5]},'造成 {a} 点伤害。若对方处于烫伤状态，再施加 {b} 层烫伤。',{act:(I,B)=>{B.hit(I,I.a);I.E.burn>0&&B.give(I,I.E,'burn',I.b)}}),
radio:I_('收音机',['##'],2,5,1,'elec',4,{a:[2,3,4],b:[7,12,20]},'随机播放：获得 {a} 层活力、{a} 层幸运或 {b} 点护盾。',{act:(I,B)=>{const r=B.rnd()*3|0;r==0?B.give(I,I.S,'haste',I.a):r==1?B.give(I,I.S,'luck',I.a):B.shield(I,I.b)}}),
fan:I_('电风扇',['##','##'],3,6,1,'elec',4.4,{a:[.3,.45,.65]},'使对方全部物品倒退 {a} 秒。',{act:(I,B)=>B.back(I,I.a)}),
bulb:I_('灯泡',['#'],1,4,0,'elec frag',0,{a:[5,9,14]},'相邻的电器每次触发时，造成 {a} 点伤害。',{ally:(I,J,B)=>I.adj.includes(J)&&J.has('elec')&&(B.hit(I,I.a),1)}),
strip:I_('插线板',['###'],1,6,1,'elec',0,{a:[10,16,24]},'相邻物品视为电器，触发速度 +{a}%。',{pre:I=>I.adj.forEach(j=>j.extra.add('elec')),aura:I=>I.adj.forEach(j=>j.spd+=I.a/100)}),
rocket:I_('烟花',['#','#','#'],1,6,1,'toy frag',5,{a:[28,50,84],b:[4,7,12]},'每场一次：第 {cd} 秒升空，造成 {a} 点伤害并施加 {b} 层烫伤。',{once:1,act:(I,B)=>{B.hit(I,I.a);B.give(I,I.E,'burn',I.b)}}),
// ── 玩具
duck:I_('橡皮鸭',['#'],1,3,0,'toy',4,{a:[1,2,3]},'获得 {a} 层幸运。',{act:(I,B)=>B.give(I,I.S,'luck',I.a)}),
glove:I_('拳击手套',['##','.#'],3,6,1,'toy cloth',1.8,{a:[6,11,19],b:[.6,.8,1]},'造成 {a} 点近战伤害。暴击后，本件推进 {b} 秒。',{act:(I,B)=>{B.hit(I,I.a,M)&&B.adv(I,I.b,I)}}),
dice:I_('骰子',['#'],1,4,1,'toy',3,{a:[10,18,30]},'造成 1 至 {a} 点伤害。掷出最大值时，再掷一次。',{act:(I,B)=>{let k=3,r;do{r=1+(B.rnd()*I.a|0);B.hit(I,r)}while(r==I.a&&--k)}}),
teddy:I_('泰迪熊',['#','#'],2,6,1,'toy cloth',0,{a:[20,36,60],b:[3,5,8]},'战斗开始时获得 {a} 点护盾。每次暴击再获得 {b} 点护盾。',{start:(I,B)=>B.shield(I,I.a),crit:(I,J,B)=>B.shield(I,I.b)}),
sling:I_('弹弓',['#*','#.'],1,4,0,'toy',3,{a:[6,11,19],b:[5,9,16]},'造成 {a} 点伤害。星位放有单格物品时，伤害 +{b}。',{act:(I,B)=>B.hit(I,I.a+(I.star.some(j=>j.cells.length==1)?I.b:0))}),
mouse:I_('发条老鼠',['#'],1,4,0,'toy',2.8,{a:[6,11,19],b:[7,9,12]},'造成 {a} 点近战伤害。每次触发后，本件触发速度 +{b}%。',{act:(I,B)=>{B.hit(I,I.a,M);I.spd=Math.min(2.5,I.spd+I.b/100)}}),
marble:I_('水晶球',['#'],1,3,0,'toy frag',0,{a:[2,3,4]},'战斗开始时，获得 {a} 层幸运。',{start:(I,B)=>B.give(I,I.S,'luck',I.a)}),
top:I_('陀螺',['#'],1,5,1,'toy',2.6,{a:[5,9,15],b:[.4,.5,.7]},'造成 {a} 点伤害，并使相邻的玩具推进 {b} 秒。',{act:(I,B)=>{B.hit(I,I.a);I.adj.forEach(j=>j.has('toy')&&B.adv(j,I.b,I))}}),
// ── 植物
cactus:I_('仙人掌',['#','#'],2,4,0,'plant',5,{a:[3,4,6],b:[1,1,2]},'战斗开始时获得 {a} 层带刺，每次触发再获得 {b} 层。',{start:(I,B)=>B.give(I,I.S,'thorn',I.a),act:(I,B)=>B.give(I,I.S,'thorn',I.b)}),
sprout:I_('幼苗',['#'],1,3,0,'plant',4,{a:[3,6,10],b:[1,2,3]},'恢复 {a} 点生命。每过一站成长一次，恢复量 +{b}（已成长 {g} 次，最多 20 次）。',{grow:20,act:(I,B)=>B.heal(I,I.a+I.b*I.g)}),
shroom:I_('蘑菇',['#'],1,3,0,'plant food',2.7,{a:[1,2,3]},'施加 {a} 层霉菌。',{act:(I,B)=>B.give(I,I.E,'mold',I.a)}),
flytrap:I_('捕蝇草',['#','#'],2,6,1,'plant',3.2,{a:[8,15,25],b:[1,2,3]},'造成 {a} 点近战伤害，并恢复实际伤害一半的生命。每过一站成长一次，伤害 +{b}（已成长 {g} 次，最多 8 次）。',{grow:8,act:(I,B)=>{B.hit(I,I.a+I.b*I.g,M);B.heal(I,Math.ceil(I.dealt/2))}}),
sunflower:I_('向日葵',['#','#'],2,6,1,'plant',3,{a:[3,5,8],b:[18,26,38]},'获得 {a} 层回复。相邻的植物触发速度 +{b}%，且每站多成长一次。',{aura:I=>I.adj.forEach(j=>j.has('plant')&&(j.spd+=I.b/100)),act:(I,B)=>B.give(I,I.S,'regen',I.a)}),
// ── 衣物
beanie:I_('毛线帽',['##','##','**'],1,4,0,'cloth',0,{a:[22,40,66],b:[3,6,10]},'战斗开始时获得 {a} 点护盾。下方星位物品每次触发，获得 {b} 点护盾。',{start:(I,B)=>B.shield(I,I.a),ally:(I,J,B)=>I.star.includes(J)&&B.shield(I,I.b)}),
scarf:I_('围巾',['##','.#'],1,4,0,'cloth',3.6,{a:[10,19,32]},'获得 {a} 点护盾。',{act:(I,B)=>B.shield(I,I.a)}),
jacket:I_('羽绒服',['##','##'],3,8,2,'cloth',0,{a:[32,58,98],b:[2,3,5]},'战斗开始时获得 {a} 点护盾。受到的每次物品伤害减少 {b} 点。',{start:(I,B)=>{B.shield(I,I.a);I.S.armor+=I.b}}),
boot:I_('皮靴',['#.','##'],3,5,1,'cloth',3.2,{a:[6,12,20],b:[4,7,12]},'造成 {a} 点近战伤害，获得 {b} 点护盾。',{act:(I,B)=>{B.hit(I,I.a,M);B.shield(I,I.b)}}),
pillow:I_('枕头',['##','##'],2,5,1,'cloth',4,{a:[8,15,25],b:[28,50,85]},'获得 {a} 点护盾。生命首次低于一半时，获得 {b} 点护盾。',{act:(I,B)=>B.shield(I,I.a),half:(I,B)=>B.shield(I,I.b)}),
yarn:I_('毛线球',['#'],1,3,0,'cloth toy',4,{a:[4,7,12],b:[1,1,2]},'获得 {a} 点护盾，施加 {b} 层黏糊。',{act:(I,B)=>{B.shield(I,I.a);B.give(I,I.E,'slow',I.b)}}),
// ── 贵重
piggy:I_('存钱罐',['##'],2,4,1,'gem frag',0,{a:[1,2,4]},'每到一站，获得 {a} 枚金币。',{coin:1}),
vase:I_('花瓶',['#','#'],2,6,2,'gem frag',0,{a:[11,20,33],b:[28,50,84]},'战斗开始时，四周每有一个空格，获得 {a} 点护盾，另外固定获得 {b} 点护盾。',{start:(I,B)=>B.shield(I,I.b+I.a*I.empty)}),
pearl:I_('珍珠项链',['#'],1,8,2,'gem cloth',0,{a:[1,2,3],b:[12,20,32]},'战斗开始时，每有一件贵重物品，获得 {a} 层幸运。暴击伤害 +{b}%。',{aura:I=>I.S.critMul+=I.b/100,start:(I,B)=>B.give(I,I.S,'luck',I.a*I.S.items.filter(j=>j.has('gem')).length)}),
gold:I_('金条',['##'],5,10,3,'gem heavy',0,{a:[3,4,6],b:[2,4,7],c:[55,98,165]},'战斗开始时，每持有 1 枚金币，获得 {a} 点护盾（最多 30 枚），另外固定获得 {c} 点护盾。每过一站，出售价 +{b}。',{grow:99,start:(I,B)=>B.shield(I,I.c+I.a*Math.min(30,I.S.gold||0))}),
perfume:I_('香水',['#'],1,7,2,'gem frag',5,{a:[2,4,7]},'每场一次：第 {cd} 秒夺走对方共 {a} 层活力、幸运与带刺。',{once:1,act:(I,B)=>{let n=I.a;for(const s of['luck','haste','thorn']){const k=Math.min(n,I.E[s]);if(k){B.cut(I.E,s,k);B.give(I,I.S,s,k);n-=k}}}}),
watch:I_('怀表',['#'],1,10,3,'gem',6.5,{a:[.7,1,1.5]},'使全部其他物品推进 {a} 秒。',{act:(I,B)=>I.S.items.forEach(j=>j!=I&&B.adv(j,I.a,I))}),
// ══ 合成品
hotdog:I_('热狗',['###'],2,0,4,'food',2.4,{a:[7,13,22],b:[2,4,6]},'造成 {a} 点近战伤害，恢复 {b} 点生命。每有一件相邻的食物，伤害 +2。',{act:(I,B)=>{B.hit(I,I.a+2*adjN(I,'food'),M);B.heal(I,I.b)}}),
friedegg:I_('煎蛋平底锅',['##','##'],3,0,4,'tool food',2.8,{a:[10,18,30],b:[2,3,5]},'造成 {a} 点近战伤害，并施加 {b} 层烫伤。每有一件相邻的食物，触发速度 +12%。',{aura:I=>I.spd+=adjN(I,'food')*.12,act:(I,B)=>{B.hit(I,I.a,M);B.give(I,I.E,'burn',I.b)}}),
pizza:I_('披萨',['##','##'],3,0,4,'food',3.6,{a:[9,16,27],b:[2,3,4]},'恢复 {a} 点生命，本场战斗内全部食物的伤害与恢复量 +{b}。',{act:(I,B)=>{B.heal(I,I.a);I.S.items.forEach(j=>j.has('food')&&(j.plus+=I.b))}}),
shake:I_('香蕉奶昔',['#','#'],2,0,4,'food',3.6,{a:[7,13,22],b:[1,2,3]},'恢复 {a} 点生命，获得 {b} 层活力。生命已满时，改为获得等量护盾。',{act:(I,B)=>{I.S.hp>=I.S.max?B.shield(I,I.a):B.heal(I,I.a);B.give(I,I.S,'haste',I.b)}}),
latte:I_('拿铁',['##'],2,0,4,'food',4,{a:[26,38,55],b:[5,9,15]},'相邻物品触发速度 +{a}%。每次触发恢复 {b} 点生命。',{aura:I=>I.adj.forEach(j=>j.spd+=I.a/100),act:(I,B)=>B.heal(I,I.b)}),
sodarocket:I_('汽水火箭',['#','#','#'],2,0,4,'food toy',5,{a:[15,27,46],b:[2,4,6]},'造成 {a} 点伤害，获得 {b} 层活力。',{act:(I,B)=>{B.hit(I,I.a);B.give(I,I.S,'haste',I.b)}}),
storm:I_('雷雨伞',['##','.#'],3,0,4,'elec cloth',3.4,{a:[9,17,29],b:[7,12,20]},'造成 {a} 点伤害，获得 {b} 点护盾，并使相邻的电器推进 0.6 秒。',{act:(I,B)=>{B.hit(I,I.a);B.shield(I,I.b);I.adj.forEach(j=>j.has('elec')&&B.adv(j,.6,I))}}),
spring:I_('弹簧拳套',['###'],3,0,4,'toy cloth',1.7,{a:[6,11,19],b:[1,1,2]},'造成 {a} 点近战伤害。暴击时获得 {b} 层幸运，并推进 0.8 秒。',{act:(I,B)=>{B.hit(I,I.a,M)&&(B.give(I,I.S,'luck',I.b),B.adv(I,.8,I))}}),
sledge:I_('大铁锤',['##','##','#.'],14,0,4,'heavy tool',5,{a:[26,46,78]},'击碎对方一半护盾，再造成 {a} 点近战伤害。每超重 1 千克，伤害 +2。',{act:(I,B)=>{I.E.shield=I.E.shield>>1;B.hit(I,I.a+2*I.S.over,M)}}),
spikeglove:I_('仙人掌拳套',['#','#'],4,0,4,'plant toy cloth',2,{a:[3,6,10],b:[1,1,2]},'造成 {a} 点近战伤害，自身每有 1 层带刺，伤害 +1，随后获得 {b} 层带刺。',{act:(I,B)=>{B.hit(I,I.a+I.S.thorn,M);B.give(I,I.S,'thorn',I.b)}}),
maneater:I_('巨型食人花',['##','##'],4,0,4,'plant',4,{a:[8,15,26],b:[2,3,5]},'造成 {a} 点近战伤害，并恢复等量生命。每过一站成长一次，伤害 +{b}（已成长 {g} 次，最多 10 次）。',{grow:10,act:(I,B)=>{B.hit(I,I.a+I.b*I.g,M);B.heal(I,I.dealt)}}),
shroomery:I_('蘑菇丛',['#','#'],2,0,4,'plant food',2.9,{a:[2,4,6],b:[.5,.5,1]},'施加 {a} 层霉菌。每过一站成长一次，每成长 4 次多施加 1 层（已成长 {g} 次，最多 12 次）。',{grow:12,act:(I,B)=>B.give(I,I.E,'mold',I.a+(I.g>>2))}),
bomb:I_('闹钟炸弹',['#','#'],3,0,4,'elec toy',6,{a:[18,32,54],b:[1,2,3]},'造成 {a} 点伤害，并立即触发 {b} 件相邻物品，按顺序轮流。',{act:(I,B)=>{B.hit(I,I.a);const l=I.adj.filter(j=>j.def.act&&!j.def.once);for(let k=0;k<Math.min(I.b,l.length);k++)B.trig(l[I.n++%l.length],I)}}),
dragon:I_('喷火吹风机',['##','#.'],3,0,4,'elec',3,{a:[8,14,24],b:[3,4,6]},'造成 {a} 点伤害并施加 {b} 层烫伤。对方每有 5 层烫伤，伤害 +2。',{act:(I,B)=>{B.hit(I,I.a+2*(I.E.burn/5|0));B.give(I,I.E,'burn',I.b)}}),
search:I_('探照灯',['**','##','##'],4,0,4,'elec',3,{a:[9,17,29],b:[25,35,50]},'造成 {a} 点伤害。星位物品暴击率 +{b}%，且下一次伤害必定暴击。',{aura:I=>I.star.forEach(j=>j.crit+=I.b/100),act:(I,B)=>{B.hit(I,I.a);I.star.forEach(j=>j.sure=1)}}),
boombox:I_('手提音响',['##','##'],4,0,4,'elec',3.8,{a:[.6,.9,1.3],b:[1,2,3]},'使全部电器推进 {a} 秒，获得 {b} 层活力与 {b} 层幸运。',{act:(I,B)=>{I.S.items.forEach(j=>j!=I&&j.has('elec')&&B.adv(j,I.a,I));B.give(I,I.S,'haste',I.b);B.give(I,I.S,'luck',I.b)}}),
bigfan:I_('工业风扇',['##','##'],6,0,4,'elec heavy',4,{a:[.3,.45,.65],b:[6,11,18]},'使对方全部物品倒退 {a} 秒，并造成 {b} 点伤害。',{act:(I,B)=>{B.back(I,I.a);B.hit(I,I.b)}}),
sweater:I_('毛衣',['##','##'],2,0,4,'cloth',3.4,{a:[21,38,65],b:[1,2,3]},'获得 {a} 点护盾与 {b} 层回复。每有一件相邻的衣物，护盾 +2。',{act:(I,B)=>{B.shield(I,I.a+2*adjN(I,'cloth'));B.give(I,I.S,'regen',I.b)}}),
knight:I_('泰迪骑士',['##','##'],5,0,4,'toy cloth',3,{a:[14,26,44],b:[6,10,17]},'造成 {a} 点近战伤害。每次暴击获得 {b} 点护盾。',{act:(I,B)=>B.hit(I,I.a,M),crit:(I,J,B)=>B.shield(I,I.b)}),
goldpig:I_('金猪',['##','##'],7,0,4,'gem heavy',4,{a:[3,6,10],b:[32,58,98]},'每到一站，获得 {a} 枚金币。每次触发获得 {b} 点护盾。',{coin:1,act:(I,B)=>B.shield(I,I.b)}),
kintsugi:I_('金缮花瓶',['#','#'],2,0,4,'gem',0,{a:[14,24,40],b:[2,3,5],c:[56,100,168]},'战斗开始时，四周每有一个空格，获得 {a} 点护盾与 {b} 层回复，另外固定获得 {c} 点护盾。',{start:(I,B)=>{B.shield(I,I.c+I.a*I.empty);B.give(I,I.S,'regen',I.b*I.empty)}}),
cannon:I_('西瓜炮',['###','###'],8,0,4,'food plant heavy',5,{a:[18,33,56],b:[4,6,10]},'造成 {a} 点伤害，并施加 {b} 层黏糊。',{act:(I,B)=>{B.hit(I,I.a);B.give(I,I.E,'slow',I.b)}}),
tiercake:I_('蜂蜜蛋糕塔',['##','##'],5,0,4,'food',4.4,{a:[10,18,31],b:[2,3,4]},'恢复 {a} 点生命，施加 {b} 层黏糊。本场战斗内全部食物的伤害与恢复量 +{b}。',{act:(I,B)=>{B.heal(I,I.a);B.give(I,I.E,'slow',I.b);I.S.items.forEach(j=>j.has('food')&&(j.plus+=I.b))}}),
queen:I_('鸭女王',['#'],2,0,4,'toy gem',3.6,{a:[2,3,5],b:[4,7,12]},'获得 {a} 层幸运，并造成 {b} 点伤害。全部玩具暴击率 +10%。',{aura:I=>I.S.items.forEach(j=>j.has('toy')&&(j.crit+=.1)),act:(I,B)=>{B.give(I,I.S,'luck',I.a);B.hit(I,I.b)}}),
mice:I_('老鼠大队',['##','#.'],3,0,4,'toy food',2.6,{a:[3,6,10],b:[10,12,16]},'造成 3 次 {a} 点近战伤害。每次触发后，本件触发速度 +{b}%。',{act:(I,B)=>{for(let k=3;k--;)B.hit(I,I.a,M);I.spd=Math.min(2.5,I.spd+I.b/100)}}),
golddice:I_('黄金骰子',['#'],3,0,4,'toy gem',2.8,{a:[21,38,64]},'造成 1 至 {a} 点伤害，掷两次取较大值。掷出最大值时，再掷一次。',{act:(I,B)=>{let k=3,r;do{r=1+Math.max(B.rnd()*I.a|0,B.rnd()*I.a|0);B.hit(I,r)}while(r==I.a&&--k)}}),
sunlamp:I_('太阳花灯',['#','#'],3,0,4,'plant elec',4,{a:[4,6,10],b:[10,18,30]},'获得 {a} 层回复，并造成 {b} 点伤害。相邻的植物触发速度 +25%，且每站多成长一次。',{aura:I=>I.adj.forEach(j=>j.has('plant')&&(j.spd+=.25)),act:(I,B)=>{B.give(I,I.S,'regen',I.a);B.hit(I,I.b)}}),
brick:I_('藏砧枕头',['##','##'],11,0,4,'cloth heavy',4.4,{a:[24,44,75],b:[14,25,42]},'造成 {a} 点近战伤害，获得 {b} 点护盾。',{act:(I,B)=>{B.hit(I,I.a,M);B.shield(I,I.b)}}),
umbrella:I_('雨伞',['##','.#'],2,5,1,'cloth tool',3.2,{a:[8,14,24],b:[8,14,24]},'造成 {a} 点近战伤害，获得 {b} 点护盾。',{act:(I,B)=>{B.hit(I,I.a,M);B.shield(I,I.b)}}),
hotpot:I_('麻辣火锅',['##','##'],5,0,4,'elec food',3.6,{a:[5,8,14],b:[4,7,12]},'施加 {a} 层烫伤，恢复 {b} 点生命。每有一件相邻的食物，烫伤 +1。',{act:(I,B)=>{B.give(I,I.E,'burn',I.a+adjN(I,'food'));B.heal(I,I.b)}}),
};
for(const k in ITEMS){const d=ITEMS[k];d.id=k;d.mel=!!d.act&&/近战/.test(d.t)&&!/全部近战/.test(d.t);d.cells=[];d.stars=[];
 d.shape.forEach((r,y)=>[...r].forEach((c,x)=>c=='#'?d.cells.push([x,y]):c=='*'&&d.stars.push([x,y])));}
export const RECIPES=[['baguette','sausage','hotdog'],['pan','egg','friedegg'],['cheese','pin','pizza'],['milk','banana','shake'],['coffee','milk','latte'],['soda','rocket','sodarocket'],['umbrella','battery','storm'],['glove','sling','spring'],['anvil','hammer','sledge'],['cactus','glove','spikeglove'],['flytrap','sausage','maneater'],['shroom','sprout','shroomery'],['clock','rocket','bomb'],['dryer','chili','dragon'],['torch','lens','search'],['radio','battery','boombox'],['fan','strip','bigfan'],['yarn','scissors','sweater'],['teddy','pan','knight'],['piggy','gold','goldpig'],['vase','glue','kintsugi'],['melon','rocket','cannon'],['cake','honey','tiercake'],['duck','pearl','queen'],['mouse','cheese','mice'],['dice','gold','golddice'],['sunflower','bulb','sunlamp'],['pillow','anvil','brick'],['kettle','chili','hotpot']];
export const RMAP={};for(const[a,b,c]of RECIPES){RMAP[a+'+'+b]=RMAP[b+'+'+a]=c;ITEMS[c].from=[a,b];ITEMS[c].price=Math.round((ITEMS[a].price+ITEMS[b].price)*1.15)}
export const BASE=Object.keys(ITEMS).filter(k=>!ITEMS[k].from),CRAFT=RECIPES.map(r=>r[2]);
// 行李箱扩展
export const PIECES={p1:{name:'单格夹层',shape:['#'],price:2},p2:{name:'双格夹层',shape:['##'],price:3},p3:{name:'长条夹层',shape:['###'],price:4},p3l:{name:'转角夹层',shape:['##','#.'],price:4},p4:{name:'方形夹层',shape:['##','##'],price:5}};
for(const k in PIECES){const d=PIECES[k];d.id=k;d.cells=[];d.shape.forEach((r,y)=>[...r].forEach((c,x)=>c=='#'&&d.cells.push([x,y])))}
export const W=9,H=7;
const box=(x,y,w,h)=>{const o=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.push((y+j)*W+x+i);return o};
export const HEROES={
 bear:{name:'布鲁诺',job:'火车餐厨师',kind:'棕熊',desc:'全部食物的触发速度 +6%。',box:box(2,2,5,3),start:['pan','baguette'],mod:S=>S.items.forEach(j=>j.has('food')&&(j.spd+=.06)),like:'food'},
 raccoon:{name:'铆钉',job:'电器修理工',kind:'浣熊',desc:'每次合成获得 1 枚金币，全部电器的触发速度 +5%。',box:box(2,2,5,3),start:['wrench','torch','bulb'],craft:1,mod:S=>S.items.forEach(j=>j.has('elec')&&(j.spd+=.05)),like:'elec'},
 panda:{name:'小满',job:'植物园园丁',kind:'熊猫',desc:'植物每站多成长一次。战斗开始时获得 2 层回复，每过 3 站再 +1。',box:box(2,2,5,3),start:['cactus','sprout','shroom','shroom'],grow:1,st:(S,B)=>B.give(null,S,'regen',2+((S.stage-1)/3|0)),like:'plant'},
 croc:{name:'格斗王康康',job:'退役拳击手',kind:'鳄鱼',desc:'超重不会减速，每超重 1 千克，近战伤害 +2%。',box:box(2,2,5,3),start:['glove','dumbbell','sausage'],strong:1,like:'heavy'},
 fox:{name:'乔凡尼',job:'巡演魔术师',kind:'赤狐',desc:'每站首次刷新货架免费。战斗开始时获得 2 层幸运。',box:box(2,2,5,3),start:['dice','sling','duck'],free:1,st:(S,B)=>B.give(null,S,'luck',2),like:'toy'},
 hen:{name:'玛莎',job:'裁缝铺店主',kind:'母鸡',desc:'全部衣物的触发速度 +18%。战斗开始时，每有一件衣物，获得 8 点护盾，每过一站再 +2。',box:box(2,2,5,3),start:['boot','scarf','beanie'],mod:S=>S.items.forEach(j=>j.has('cloth')&&(j.spd+=.18)),st:(S,B)=>B.shieldS(S,(6+2*S.stage)*S.items.filter(j=>j.has('cloth')).length),like:'cloth'},
};
// 首领：只作为对手，规则写在 desc 里
Object.assign(HEROES,{
 badger:{boss:1,name:'格里高利',job:'检票员',kind:'獾',desc:'严查超重：我方每超重 1 千克，减速加倍。战斗开始时获得 24 点护盾。',st:(S,B)=>{B.shieldS(S,24);const E=S.foe;if(!E.strong)E.weight=Math.max(.3,1-.08*E.over)}},
 owl:{boss:1,name:'缪尔教授',job:'古董收藏家',kind:'猫头鹰',desc:'每有一件贵重物品或三星物品，全部物品触发速度 +4%。战斗开始时获得 3 层幸运。',mod:S=>{const n=S.items.filter(j=>j.has('gem')||j.lv==3).length;S.items.forEach(j=>j.spd+=.04*n)},st:(S,B)=>B.give(null,S,'luck',3)},
 walrus:{boss:1,name:'老海曼',job:'列车长',kind:'海象',desc:'每 6 秒鸣笛一次，使我方全部物品倒退 0.6 秒，自身获得 2 层活力。',tick:(S,B,s)=>{if(s%6==0){B.e({k:'horn',S});for(const j of S.foe.items)if(j.cd)j.t=Math.max(0,j.t-.6);B.give(null,S,'haste',2)}}},
});
export const PLAYABLE=['bear','fox','raccoon','panda','hen','croc'];
export const FOES={penguin:{name:'阿派',job:'行李搬运工',kind:'企鹅'}};
export const BADGES={
 spice:{name:'香料罐',t:'施加烫伤时，额外施加 1 层。战斗开始时，对对方施加 4 层烫伤。',ic:'fire',st:(S,B)=>B.give(null,S.foe,'burn',4)},
 clover:{name:'四叶草',t:'战斗开始时，获得 3 层幸运。',ic:'clover',st:(S,B)=>B.give(null,S,'luck',3)},
 whistle:{name:'发车哨',t:'战斗开始时，全部物品推进 0.8 秒。',ic:'whistle',st:(S,B)=>S.items.forEach(j=>j.cd&&(j.t+=.8))},
 wheels:{name:'行李轮',t:'行李箱承重 +15 千克。战斗开始时，每有一件重物，获得 8 点护盾，每过一站再 +1。',ic:'wheel',cap:15,st:(S,B)=>B.shieldS(S,(7+S.stage)*S.items.filter(j=>j.has('heavy')).length)},
 iron:{name:'铁皮箱角',t:'战斗开始时，获得 16 点护盾。每过一次首领站再 +14。',ic:'corner',st:(S,B)=>B.shieldS(S,16+14*(S.stage/4|0))},
 menu:{name:'餐车菜单',t:'每有一件食物，生命上限 +8。',ic:'menu',st:(S,B)=>B.maxhpS(S,8*S.items.filter(j=>j.has('food')).length)},
 volt:{name:'变压器',t:'每触发 5 次电器，造成 12 点伤害，每过一站再 +4。',ic:'volt',ally:(S,J,B)=>{if(J.has('elec')&&++S.voltN%5==0)B.hitS(S,8+4*S.stage)}},
 compost:{name:'腐叶土',t:'战斗开始时，对对方施加 2 层霉菌。霉菌每次造成的伤害 +2。',ic:'leaf',st:(S,B)=>B.give(null,S.foe,'mold',2)},
 sewing:{name:'顶针',t:'获得护盾时，额外获得 30%，至少 2 点。',ic:'needle'},
 puzzle:{name:'拼图证书',t:'行李箱空格不超过 3 个时，全部物品触发速度 +12%。',ic:'puzzle',mod:S=>S.free<=3&&S.items.forEach(j=>j.spd+=.12)},
 light:{name:'轻装徽章',t:'总重量不超过承重的六成时，全部物品触发速度 +18%。',ic:'feather',mod:S=>S.kg<=S.cap*.6&&S.items.forEach(j=>j.spd+=.18)},
 crown:{name:'头等舱徽章',t:'三星物品伤害 +30%，合成品伤害 +12%。',ic:'crown',mod:S=>S.items.forEach(j=>{j.lv==3&&(j.mul+=.3);j.def.from&&(j.mul+=.12)})},
 coupon:{name:'优惠券册',t:'货架上的物品便宜 1 枚金币。',ic:'coupon'},
 vip:{name:'会员卡',t:'货架多陈列 1 件物品。',ic:'card'},
 bank:{name:'旅行支票',t:'每到一站，每持有 5 枚金币获得 1 枚，最多 5 枚。',ic:'bank'},
 first:{name:'急救包',t:'每场一次，生命低于三成时，恢复 18% 生命。',ic:'medkit'},
 mirror:{name:'化妆镜',t:'易碎品每场可多使用 1 次。',ic:'mirror',mod:S=>S.items.forEach(j=>j.def.once&&j.uses++)},
 ruler:{name:'皮卷尺',t:'占 1 格的物品触发速度 +30%。',ic:'ruler',mod:S=>S.items.forEach(j=>j.cells.length==1&&(j.spd+=.3))},
 globe:{name:'地球仪',t:'每有一种不同的标签，全部物品触发速度 +1.2%。',ic:'globe',mod:S=>S.items.forEach(j=>j.spd+=.012*S.kinds)},
 thornb:{name:'玫瑰胸针',t:'战斗开始时，获得 3 层带刺。',ic:'rose',st:(S,B)=>B.give(null,S,'thorn',3)},
};
// 数值表：下标 = 站次-1
export const HP=[44,64,88,116,148,188,232,282,338,402,474,560];
export const GOLD=[13,11,12,13,14,15,16,17,18,19,20,22];
export const ODDS=[[90,10,0,0,0],[78,21,1,0,0],[62,30,8,0,0],[50,34,13,3,0],[38,36,20,6,0],[30,34,25,9,2],[24,31,29,12,4],[20,28,30,15,7],[17,26,30,17,10],[15,24,30,18,13],[14,22,30,19,15],[12,20,30,21,17]];
export const at=(T,s)=>T[Math.min(s,T.length)-1];
export const hpAt=s=>s<=12?HP[s-1]:Math.round(560*Math.pow(1.17,s-12));
export const STATIONS=['松果镇','老磨坊','雾桥','白鹭关','柑橘坡','双塔城','盐湖','冷杉岭','风车原','灯塔湾','雪线口','终点·海角'];
