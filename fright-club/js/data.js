// 装备、合同（强化）、经理人、今晚片单、回合表。
import {UNITS,GENRES,ROLES} from './units.js';
export {UNITS,NPC,GENRES,ROLES,BY_COST} from './units.js';
const once=(u,k)=>u[k]?false:(u[k]=1);
// ───────── 装备：八种道具两两合成，外加金星徽章
export const COMPS={
 c:{n:'电锯',d:'攻击力 +12%',s:{adP:.12}},t:{n:'特雷门琴',d:'法术强度 +12',s:{ap:12}},p:{n:'爆米花',d:'最大生命值 +150',s:{hp:150}},
 s:{n:'橡胶皮套',d:'护甲 +22',s:{arm:22}},f:{n:'锡纸帽',d:'魔抗 +22',s:{mr:22}},o:{n:'汽水',d:'攻速 +12%',s:{asP:.12}},
 r:{n:'胶片盘',d:'初始能量 +15',s:{mana:15}},m:{n:'冰球面具',d:'暴击率 +20%',s:{crit:.2}},x:{n:'金星徽章',d:'可合成片种徽章，本身没有属性',s:{}}};
const FULL={
 cc:{n:'双头电锯',d:'攻击力 +60%。',s:{adP:.6}},
 ct:{n:'电吉他',d:'攻击力 +20%，法术强度 +20，全能吸血 18%，溢出的部分分给生命最低的队友。',s:{adP:.2,ap:20,omni:.18},h:{hit(S,u,t,d){const a=S.lowest(u.team,u);a&&S.heal(u,a,d*.12)}}},
 cp:{n:'假血浆桶',d:'最大生命值 +200，攻击力 +15%。生命低于 60% 时获得 30% 最大生命值的护盾，攻击力再提高 35%。',s:{hp:200,adP:.15},h:{hurt(S,u){if(u.hp<u.max*.6&&once(u,'_cp')){S.shield(u,u,u.max*.3,6);u.b.adP+=.35}}}},
 cs:{n:'狼人手套',d:'护甲 +25，攻击力 +12%。每次攻击或受伤攻击力 +2%、法术强度 +2，最多 25 层，叠满时双抗 +25。',s:{arm:25,adP:.12},h:{attack:(S,u)=>rage(u),hurt:(S,u)=>rage(u)}},
 cf:{n:'吸血鬼假牙',d:'魔抗 +25，攻击力 +18%，全能吸血 22%。生命低于 40% 时获得 25% 最大生命值的护盾。',s:{mr:25,adP:.18,omni:.22},h:{hurt(S,u){if(u.hp<u.max*.4&&once(u,'_cf'))S.shield(u,u,u.max*.25,5)}}},
 co:{n:'钉枪',d:'攻击力 +20%，攻速 +20%。攻击最大生命值高于自己的敌人时，伤害提高 25%。',s:{adP:.2,asP:.2},h:{hit(S,u,t,d,ty,o){if(t.max>u.max&&!o.nr&&!o.dot)S.raw(u,t,d*.25,0,false,{dot:1})}}},
 cr:{n:'导演喇叭',d:'攻击力 +18%，初始能量 +15。每次攻击额外获得 6 点能量。',s:{adP:.18,mana:15},h:{attack:(S,u)=>S.mana(u,6)}},
 cm:{n:'消防斧',d:'攻击力 +35%，暴击率 +35%，技能可以暴击，暴击伤害 +15%。',s:{adP:.35,crit:.35,critd:.15},h:{start(S,u){u.abCrit=true}}},
 tt:{n:'特斯拉线圈',d:'法术强度 +65。',s:{ap:65}},
 tp:{n:'自燃胶片',d:'最大生命值 +200，法术强度 +20。技能命中后灼烧敌人，每秒损失 1.5% 最大生命值，治疗效果降低，持续 5 秒。',s:{hp:200,ap:20},h:{hit(S,u,t,d,ty,o){if(ty!=='a'&&!o.dot)S.burn(u,t,.015,5)}}},
 ts:{n:'水晶球',d:'护甲 +25，法术强度 +20。开场获得 30% 最大生命值的护盾，护盾消失时法术强度 +30。',s:{arm:25,ap:20},h:{start(S,u){S.shield(u,u,u.max*.3,8);S.after(8,()=>{if(!u.dead)u.b.ap+=30})}}},
 tf:{n:'激光枪',d:'魔抗 +30，法术强度 +18。身边 3 格内的敌人魔抗降低 30%，施放技能时受到电击。',s:{mr:30,ap:18},h:{start(S,u){S.after(1.2,()=>{for(const e of S.around(u,3.1,1-u.team))if(!e._tf){e._tf=1;e.b.mr-=e.mr*.3}})},sec(S,u){for(const e of S.around(u,3.1,1-u.team)){if(!e._tf){e._tf=1;e.b.mr-=e.mr*.3}if(e.casts&&e._tz!==e.casts){e._tz=e.casts;S.fx('bolt',{u,t:e,c:'#b0ff6a'});S.hit(u,e,e.mmax*1.8,'m',{nr:1})}}}}},
 to:{n:'失控座钟',d:'攻速 +18%，法术强度 +12。每次攻击攻速 +5%，无上限。',s:{asP:.18,ap:12},h:{attack(S,u){u.b.asP+=.05}}},
 tr:{n:'老放映机',d:'法术强度 +25，初始能量 +15。战斗中每 4 秒法术强度 +22。',s:{ap:25,mana:15},h:{sec(S,u,n){if(n%4===0)u.b.ap+=22}}},
 tm:{n:'催眠转盘',d:'法术强度 +30，暴击率 +25%，技能可以暴击，暴击伤害 +15%。',s:{ap:30,crit:.25,critd:.15},h:{start(S,u){u.abCrit=true}}},
 pp:{n:'家庭桶爆米花',d:'最大生命值 +500，并额外提高 12%。',s:{hp:500,hpP:.12}},
 ps:{n:'篝火堆',d:'最大生命值 +250，护甲 +25。每 2 秒灼烧 2 格内的一名敌人，持续 6 秒。',s:{hp:250,arm:25},h:{sec(S,u,n){if(n%2===0){const L=S.around(u,2.1,1-u.team).filter(e=>e.burn<1);L[0]&&S.burn(u,L[0],.012,6)}}}},
 pf:{n:'急救箱',d:'最大生命值 +200，魔抗 +25。每 5 秒为相邻队友恢复 12% 已损失生命，并使其 5 秒内受到的伤害降低 8%。',s:{hp:200,mr:25},h:{sec(S,u,n){if(n%5===0){S.fx('ring',{u,c:'#8fffb0',r:1.3});for(const a of S.around(u,1.3,u.team)){S.heal(u,a,(a.max-a.hp)*.12+30);S.buff(a,{dr:.08},5)}}}}},
 po:{n:'过期热狗',d:'最大生命值 +200，攻速 +15%。施放技能后 5 秒内攻速 +50%。',s:{hp:200,asP:.15},h:{cast:(S,u)=>S.buff(u,{asP:.5},5)}},
 pr:{n:'泡泡糖机',d:'最大生命值 +200，初始能量 +25。生命首次低于 50% 时获得 25 点能量和 25% 最大生命值的护盾。',s:{hp:200,mana:25},h:{hurt(S,u){if(u.hp<u.max*.5&&once(u,'_pr')){S.mana(u,25);S.shield(u,u,u.max*.25,5)}}}},
 pm:{n:'拳击手套',d:'最大生命值 +250，暴击率 +20%，增伤 12%，受到的伤害降低 10%。',s:{hp:250,crit:.2,amp:.12,dr:.1}},
 ss:{n:'仙人掌戏服',d:'护甲 +60，最大生命值 +100。受到攻击时反伤相邻敌人，每 1.5 秒最多一次。',s:{arm:60,hp:100},h:{hurt(S,u){if(S.t-(u._ss||-9)>1.5){u._ss=S.t;S.fx('spikes',{u,c:'#9ad06a',r:1.2});for(const e of S.around(u,1.3,1-u.team))S.hit(u,e,55+30*u.star,'m',{nr:1})}}}},
 sf:{n:'墓碑盾',d:'双抗 +25。每有一名敌人以自己为目标，双抗再提高 12 点。',s:{arm:25,mr:25},h:{sec(S,u){const k=S.units.filter(e=>!e.dead&&e.tgt===u&&e.team!==u.team).length*12,p=u._sf||0;u.b.arm+=k-p;u.b.mr+=k-p;u._sf=k}}},
 so:{n:'捕兽夹',d:'护甲 +30，攻速 +15%。前 3 名攻击自己的敌人被夹住，眩晕 1.5 秒。',s:{arm:30,asP:.15},h:{hurt(S,u,src){u._so=u._so||new Set();if(src&&src.team!==u.team&&u._so.size<3&&!u._so.has(src)){u._so.add(src);S.stun(u,src,1.5)}}}},
 sr:{n:'舞台雾机',d:'护甲 +35，初始能量 +15。2 格内的敌人攻速降低 25%。',s:{arm:35,mana:15},h:{sec(S,u){for(const e of S.around(u,2.1,1-u.team))S.buff(e,{asP:-.25},1)}}},
 sm:{n:'躲猫猫斗篷',d:'护甲 +20，暴击率 +20%，攻击力 +10%。生命首次低于 60% 时消失 1 秒，恢复 25% 生命，攻速 +40%。',s:{arm:20,crit:.2,adP:.1},h:{hurt(S,u){if(u.hp<u.max*.6&&u.hp>0&&once(u,'_sm')){u.untar=1;u.stun=0;u.burn=0;for(const e of S.units)if(e.tgt===u)e.tgt=null;S.heal(u,u,u.max*.25);u.b.asP+=.4;S.fx('smoke',{u,c:'#8a8fa8'})}}}},
 ff:{n:'铅皮冰箱',d:'魔抗 +75，最大生命值 +100。每 2 秒恢复 4% 最大生命值。',s:{mr:75,hp:100},h:{sec(S,u,n){if(n%2===0)S.heal(u,u,u.max*.04)}}},
 fo:{n:'静电手套',d:'魔抗 +20，攻速 +25%。每第三次攻击放出闪电，命中 4 名敌人并降低 25% 魔抗。',s:{mr:20,asP:.25},h:{attack(S,u,t){if(u.atkN%3===0)S.chain(u,t,4,2.6,e=>{S.hit(u,e,45,'m',{nr:1});if(!e._fo){e._fo=1;e.b.mr-=e.mr*.25}},{c:'#ffe96a'})}}},
 fr:{n:'通灵板',d:'魔抗 +25，法术强度 +15。每秒获得 4 点能量。',s:{mr:25,ap:15},h:{sec:(S,u)=>S.mana(u,4)}},
 fm:{n:'假胡子',d:'魔抗 +25，暴击率 +20%，攻速 +20%。前 14 秒免疫控制，期间每 2 秒攻速 +4%。',s:{mr:25,crit:.2,asP:.2},h:{sec(S,u,n){if(n<=14&&n%2===0)u.b.asP+=.04}}},
 oo:{n:'加特林汽水枪',d:'攻速 +50%，远程怪兽射程 +1。攻击灼烧敌人 4 秒。',s:{asP:.5,rng:1},h:{attack:(S,u,t)=>S.burn(u,t,.01,4)}},
 or:{n:'迪斯科球',d:'攻速 +20%，初始能量 +15。开场时自己和同排相邻队友攻速 +25%。',s:{asP:.2,mana:15},h:{start(S,u){for(const a of S.around(u,1.9,u.team))a.b.asP+=.25;S.fx('ring',{u,c:'#ffd0ff',r:1.8})}}},
 om:{n:'弹簧刀',d:'攻速 +25%，暴击率 +25%，攻击力 +15%。攻击和技能降低敌人 25% 护甲。',s:{asP:.25,crit:.25,adP:.15},h:{hit(S,u,t){if(!t._om){t._om=1;t.b.arm-=t.arm*.25}}}},
 rr:{n:'循环播放',d:'初始能量 +20，满能量需求降低 15 点，增伤 8%。',s:{mana:20,amp:.08},h:{start(S,u){if(u.mmax<900)u.mmax=Math.max(20,u.mmax-15)}}},
 rm:{n:'幸运硬币',d:'初始能量 +15，暴击率 +20%。每场战斗随机获得一组效果：要么攻击力 +40% 且法术强度 +40，要么获得 25% 全能吸血，攻击力 +12% 且法术强度 +12。',s:{mana:15,crit:.2},h:{start(S,u){if(S.R()<.5){u.b.adP+=.4;u.b.ap+=40}else{u.b.omni+=.25;u.b.adP+=.12;u.b.ap+=12}}}},
 mm:{n:'黑猫',d:'占满全部装备栏。每回合变成两件随机的完整装备。',s:{},cat:1},
};
function rage(u){u._r=(u._r||0)+1;if(u._r<=25){u.b.adP+=.02;u.b.ap+=2;if(u._r===25){u.b.arm+=25;u.b.mr+=25}}}
const EMB={c:'GRAVE',t:'ALIEN',p:'PET',s:'MECH',f:'MYTH',o:'MUTANT',r:'DEEP',m:'HELL'};
for(const k in EMB)FULL[k+'x']={n:GENRES[EMB[k]].n+'徽章',d:`佩戴者加入「${GENRES[EMB[k]].n}」。`+COMPS[k].d+'。',s:COMPS[k].s,emb:EMB[k]};
FULL.xx={n:'导演椅',d:'上场人数上限 +1，佩戴者增伤 15%。',s:{amp:.15},cap:1};
export const ITEMS={...COMPS,...FULL};
for(const k in ITEMS)ITEMS[k].k=k;
export const CK='ctpsformx';
export const combine=(a,b)=>{const k=[a,b].sort((x,y)=>CK.indexOf(x)-CK.indexOf(y)).join('');return FULL[k]?k:null};
export const isComp=k=>k.length===1;
export const FULLS=Object.keys(FULL).filter(k=>!k.includes('x')&&k!=='mm');
// ───────── 羁绊统计
export function traitsOf(units,T={}){const seen={},o={};const add=(k,u)=>{(seen[k]=seen[k]||new Set()).add(u)};
 for(const s of units){const d=UNITS[s.key];if(!d)continue;add(d.g,s.key);add(d.r,s.key);for(const i of s.items||[]){const e=ITEMS[i]?.emb;if(e&&e!==d.g)add(e,s.key+'#'+e)}}
 for(const k in T.traitBonus||{})for(let i=0;i<T.traitBonus[k];i++)if(seen[k])add(k,'+'+i);
 for(const k in seen){const D=GENRES[k]||ROLES[k],n=seen[k].size;let lv=0;for(const a of D.at)if(n>=a)lv++;o[k]={n,lv,at:D.at}}return o}
// ───────── 合同（强化）。tier 1 普通 2 大牌 3 传奇
const all=(M,f)=>M.forEach(f);
export const AUGS={
 // 经济
 adv:{t:1,n:'预支片酬',i:'money',d:'立即获得 10 金币。',get(g,P){P.gold+=10}},
 adv2:{t:2,n:'大额预支',i:'money',d:'立即获得 22 金币。',get(g,P){P.gold+=22}},
 rich:{t:2,n:'理财顾问',i:'graph',d:'利息上限提高到 8，并立即获得 6 金币。',get(g,P){P.intCap=Math.max(P.intCap,8);P.gold+=6}},
 hedge:{t:3,n:'对冲基金',i:'graph',d:'立即获得 25 金币，利息上限提高到 12。',get(g,P){P.intCap=12;P.gold+=25}},
 roll:{t:1,n:'换片狂人',i:'dice',d:'每回合第一次刷新免费。',get(g,P){P.freeRoll++}},
 roll2:{t:2,n:'会员卡',i:'dice',d:'每回合前两次刷新免费。',get(g,P){P.freeRoll+=2}},
 rollpile:{t:1,n:'试映场',i:'dice',d:'立即获得 9 次免费刷新，用完为止。',get(g,P){P.rollBank+=9}},
 xp:{t:1,n:'速成班',i:'up',d:'每回合额外获得 2 点经验。',get(g,P){P.xpPlus+=2}},
 xp2:{t:2,n:'破格提拔',i:'up',d:'立即升 1 级，并获得 4 金币。',get(g,P){g.levelUp(P);P.gold+=4}},
 crowd:{t:3,n:'群戏',i:'crowd',d:'上场人数上限 +1，并获得一只 3 费怪兽。',get(g,P){P.cap++;g.giveUnit(P,g.rndUnit(3),1)}},
 crowd2:{t:3,n:'加长片',i:'crowd',d:'上场人数上限 +1，立即获得 6 点经验。',get(g,P){P.cap++;g.addXp(P,6)}},
 scav:{t:2,n:'道具组',i:'box',d:'立即获得 3 个随机道具。',get(g,P){for(let i=0;i<3;i++)g.giveItem(P,g.rndComp())}},
 scav1:{t:1,n:'捡漏',i:'box',d:'立即获得 2 个随机道具。',get(g,P){for(let i=0;i<2;i++)g.giveItem(P,g.rndComp())}},
 full:{t:2,n:'现成的好货',i:'box',d:'从三件完整装备里挑选一件。',get(g,P){g.offerItems(P,3)}},
 full3:{t:3,n:'道具仓库钥匙',i:'box',d:'从五件完整装备里挑选一件，再获得 2 个随机道具。',get(g,P){for(let i=0;i<2;i++)g.giveItem(P,g.rndComp());g.offerItems(P,5)}},
 star:{t:2,n:'新星奖',i:'star',d:'获得一枚金星徽章和一个随机道具。',get(g,P){g.giveItem(P,'x');g.giveItem(P,g.rndComp())}},
 star2:{t:3,n:'影帝影后',i:'star',d:'获得一把导演椅，上场人数上限因此增加。',get(g,P){g.giveItem(P,'xx')}},
 dup:{t:2,n:'替身演员',i:'twins',d:'立即复制一只场上费用最高的一星怪兽。',get(g,P){const u=P.board.filter(u=>u.star===1).sort((a,b)=>UNITS[b.key].c-UNITS[a.key].c)[0]||P.board[0];u&&g.giveUnit(P,u.key,1)}},
 early:{t:1,n:'童星出道',i:'star',d:'获得一只二星的 1 费怪兽和一只 2 费怪兽。',get(g,P){g.giveUnit(P,g.rndUnit(1),2);g.giveUnit(P,g.rndUnit(2),1)}},
 four:{t:2,n:'挖角',i:'twins',d:'获得一只 4 费怪兽。',get(g,P){g.giveUnit(P,g.rndUnit(4),1)}},
 five:{t:3,n:'天价片酬',i:'twins',d:'获得一只 5 费怪兽，商店里 5 费怪兽的出现概率提高。',get(g,P){g.giveUnit(P,g.rndUnit(5),1);P.odds5=(P.odds5||0)+4}},
 streak:{t:1,n:'热搜体质',i:'flame',d:'连胜和连败奖励额外 +1 金币。',get(g,P){P.streakPlus++}},
 heal:{t:1,n:'危机公关',i:'heart',d:'恢复 15 点人气，此后每次对决获胜再恢复 2 点。',get(g,P){P.hp=Math.min(100,P.hp+15);P.winHeal=2}},
 script:{t:2,n:'两个结局都拍了',i:'reel',d:'怪兽改戏时两个选项同时生效。',get(g,P){P.bothMut=1;for(const u of [...P.board,...P.bench])if(u.mut!=null)u.mut=2}},
 script3:{t:3,n:'编剧室',i:'reel',d:'一星怪兽也能改戏。',get(g,P){P.earlyMut=1;P.gold+=8;g.refreshMut(P)}},
 // 战斗
 hp1:{t:1,n:'加厚戏服',i:'shield',d:'全队最大生命值 +90，每过一个大关再 +40。',fight(S,k,M,T){all(M,u=>{u.max+=90+40*(T.stage-1)})}},
 ad1:{t:1,n:'真家伙',i:'fist',d:'全队攻击力 +14%。',fight(S,k,M){all(M,u=>{u.b.adP+=.14})}},
 ap1:{t:1,n:'特效加班',i:'flask',d:'全队法术强度 +16。',fight(S,k,M){all(M,u=>{u.b.ap+=16})}},
 as1:{t:1,n:'快进键',i:'horn',d:'全队攻速 +13%，每 5 秒再 +5%。',fight(S,k,M){all(M,u=>{u.b.asP+=.13;u.hk.sec.push((S,u,n)=>{if(n%5===0)u.b.asP+=.05})})}},
 back:{t:1,n:'后排特写',i:'gun',d:'站在后两排的怪兽增伤 16%。',fight(S,k,M){all(M,u=>{if(k===0?u.r>=6:u.r<=1)u.b.amp+=.16})}},
 front:{t:1,n:'替补挡刀',i:'shield',d:'站在前两排的怪兽双抗 +22，受到的伤害降低 6%。',fight(S,k,M){all(M,u=>{if(k===0?u.r<=5:u.r>=2){u.arm+=22;u.mr+=22;u.b.dr+=.06}})}},
 burnA:{t:2,n:'胶片起火',i:'flame',d:'开战 5 秒后，敌方全体开始灼烧 6 秒。',fight(S,k,M){S.after(5,()=>{for(const e of S.team(1-k))S.burn(M.find(u=>!u.dead)||M[0],e,.016,6)})}},
 omni:{t:2,n:'吸血鬼合约',i:'fang',d:'全队全能吸血 13%。',fight(S,k,M){all(M,u=>{u.b.omni+=.13})}},
 crit:{t:2,n:'惊吓时刻',i:'fang',d:'全队暴击率 +18%，技能也能暴击。',fight(S,k,M){all(M,u=>{u.crit+=.18;u.abCrit=true})}},
 last:{t:2,n:'最后的幸存者',i:'heart',d:'只剩最后一只怪兽时，它恢复 60% 生命，攻速 +70%，增伤 35%。',death(S,k,t){const M=S.team(k);if(M.length===1&&!S.ts[k].last){S.ts[k].last=1;const u=M[0];S.heal(u,u,u.max*.6);u.b.asP+=.7;u.b.amp+=.35;S.fx('ring',{u,c:'#ffd84a',r:1.5})}}},
 sequel:{t:2,n:'续集必出',i:'tombstone',d:'每场第一只阵亡的怪兽以 45% 生命重返战场。',fight(S,k,M){all(M,u=>{u.deathSave=(S,t)=>{if(S.ts[k].seq)return false;S.ts[k].seq=1;t.hp=t.max*.45;t.untar=1.1;t.stun=1.1;t.burn=0;S.e('rise',{u:t});for(const e of S.units)if(e.tgt===t)e.tgt=null;return true}})}},
 manaA:{t:2,n:'剧透',i:'flask',d:'全队初始能量 +18。',fight(S,k,M){all(M,u=>{if(u.mmax<900)u.mana=Math.min(u.mmax,u.mana+18)})}},
 big:{t:2,n:'巨物恐惧',i:'foot',d:'三星怪兽和 4、5 费怪兽最大生命值 +22%，增伤 10%。',fight(S,k,M){all(M,u=>{if(u.star===3||u.u.c>3){u.max*=1.22;u.b.amp+=.1}})}},
 small:{t:1,n:'小人物列传',i:'crowd',d:'1、2 费怪兽最大生命值 +25%，增伤 14%。',fight(S,k,M){all(M,u=>{if(u.u.c<3){u.max*=1.25;u.b.amp+=.14}})}},
 colossal:{t:3,n:'哥斯级预算',i:'foot',d:'站位最靠前的怪兽变得巨大，最大生命值 +90%，攻击力 +45%，攻击带溅射。',fight(S,k,M){const u=M.slice().sort((a,b)=>k===0?a.y-b.y:b.y-a.y)[0];if(u){u.max*=1.9;u.b.adP+=.45;u.b.splash+=.5;u.giant=(u.giant||1)*1.35}}},
 cast2:{t:3,n:'返场加演',i:'reel',d:'怪兽施放技能后，有 40% 概率立刻再放一次。',cast(S,k,u){if(S.R()<.4)S.after(.45,()=>{if(!u.dead)u.u.cast(S,u,u.p)})}},
 snow:{t:3,n:'杀疯了',i:'cleaver',d:'每击杀一名敌人，全队攻击力 +7%，法术强度 +7，直到战斗结束。',killed(S,k){for(const a of S.team(k)){a.b.adP+=.07;a.b.ap+=7}}},
 legend:{t:3,n:'传奇班底',i:'crown',d:'全队最大生命值 +260，攻击力 +16%，法术强度 +16，攻速 +12%。',fight(S,k,M){all(M,u=>{u.max+=260;u.b.adP+=.16;u.b.ap+=16;u.b.asP+=.12})}},
};
for(const g in GENRES){const G=GENRES[g];AUGS['h_'+g]={t:1,g,n:G.n+'之心',i:G.i,d:`「${G.n}」怪兽数量视为 +1，并获得一只${G.n}怪兽。`,get(gm,P){P.traitBonus[g]=(P.traitBonus[g]||0)+1;gm.giveUnit(P,gm.rndUnit(2,g),1)}};
 AUGS['k_'+g]={t:2,g,n:G.n+'通行证',i:G.i,d:`获得一枚${G.n}徽章，以及一只 3 费的${G.n}怪兽。`,get(gm,P){gm.giveItem(P,Object.keys(EMB).find(k=>EMB[k]===g)+'x');gm.giveUnit(P,gm.rndUnit(3,g),1)}};
 AUGS['s_'+g]={t:3,g,n:G.n+'专场',i:G.i,d:`「${G.n}」怪兽数量视为 +2，全队${G.n}怪兽增伤 10%。`,get(gm,P){P.traitBonus[g]=(P.traitBonus[g]||0)+2},fight(S,k,M){all(M,u=>{if(S.is(u,g))u.b.amp+=.1})}}}
for(const g in ROLES){const G=ROLES[g];AUGS['h_'+g]={t:1,g,n:G.n+'之心',i:G.i,d:`「${G.n}」怪兽数量视为 +1，并获得一只${G.n}怪兽。`,get(gm,P){P.traitBonus[g]=(P.traitBonus[g]||0)+1;gm.giveUnit(P,gm.rndUnit(1+gm.R()*2|0,g),1)}}}
for(const k in AUGS)AUGS[k].k=k;
// ───────── 经理人
export const MGRS=[
 {k:'kernel',n:'阿嘣',t:'被附身的爆米花桶',en:'Kernel',pw:'换片',d:'每回合第一次刷新商店免费。',init(P){P.freeRoll++},lock:0,
  s:{hi:'来来来，都坐好！今晚肯定有人尖叫，至于有没有人退票，那可不归我管！',win:'听见没有？那是掌声，还有我脑袋里爆开的声音。',lose:'等一下，我刚才在加黄油，没看清，能重放吗？',low:'我快见底了……我可没在打比方，你低头看看，桶里真没几颗了。',out:'行吧，把我倒进垃圾桶之前，记得把打折券撕下来。',vs:'你闻到了吗？那是你家前排快要糊掉的味道。'}},
 {k:'vivian',n:'薇薇安',t:'吸血鬼会计师',en:'Vivian',pw:'复利',d:'利息上限提高到 7，开局多 5 金币。',init(P){P.gold+=5;P.intCap=Math.max(P.intCap,7)},lock:0,
  s:{hi:'晚上好。我只在日落以后办公，咨询费按小时收，血型不限。',win:'这笔账算得很漂亮，承蒙惠顾。',lose:'先记在账上吧。我这个人最有耐心，房东都被我熬走好几任了。',low:'别慌，破产清算我办过很多次，只不过以前破产的都是别人。',out:'本公司即日起停止营业。请把棺材盖带上，谢谢。',vs:'我看过你的账本，亲爱的，你花钱的样子真让人心疼。'}},
 {k:'gil',n:'吉尔',t:'度假中的沼泽怪',en:'Gil',pw:'顺手牵羊',d:'开局多一个随机道具，每个大关开始时再得一个。',init(P,g){g.giveItem(P,g.rndComp())},stage(P,g){g.giveItem(P,g.rndComp())},lock:0,
  s:{hi:'嘿，朋友！我本来是来度假的，结果他们说停车场这边有热闹看。',win:'哈！今晚的虾我请了，反正也不是我付钱。',lose:'哎呀，没事没事，沼泽里比这糟的日子多了去了。',low:'说真的，这里是不是有点干？我有点喘不上气。',out:'那我回水里去了，衬衫送你，椰子树那面朝外穿。',vs:'你那件装备看着挺眼熟的，该不会是从我后备厢里拿的吧？'}},
 {k:'telly',n:'特莱',t:'停产的电视机器人',en:'Telly',pw:'重播',d:'每次自动刷新商店时，第一格必定与你场上某只怪兽同属一个片种。',init(P){P.rerun=1},lock:2,
  s:{hi:'观众朋友们晚上好！接下来的节目可能引起不适，请勿调台。',win:'精彩！导播，刚才那一下，换个机位用慢动作再放一遍！',lose:'信号不好，信号不好，刚才那段不算数。',low:'滋……请检查您的天线……滋……',out:'本台今日节目到此结束，感谢收看，请各位关灯睡觉。',vs:'下面插播一条广告：您的阵容，现已停产。'}},
 {k:'ankh',n:'安卡导演',t:'裹着绷带的老派导演',en:'Ankh',pw:'导演剪辑版',d:'三星怪兽的两种改戏同时生效。',init(P){P.cut3=1},lock:3,
  s:{hi:'灯光！雾再大一点！那边那只，对，说的就是你！死也要死得投入一点！',win:'卡！过了！全体休息，明天补拍你们哭的镜头。',lose:'这个镜头剪掉，谁也不许往外说。',low:'预算没了，绷带也快用完了，可这片子我一定要拍完！',out:'他们总有一天会懂的，伟大的作品都得埋上几千年才有人挖。',vs:'你的走位简直是灾难，坐下来，好好看看我怎么调度。'}},
 {k:'cortex',n:'皮层博士',t:'罐子里的大脑',en:'Dr. Cortex',pw:'多想一步',d:'签合同时多一个选项和一次重选机会，签完再得 5 金币。',init(P){P.augGold=5;P.augN=4;P.augRe=2},lock:4,
  s:{hi:'请不要敲玻璃。我听得见，而且我会记很久。',win:'完全在计算之内，不过我还是稍微冒了几个泡。',lose:'有意思，这种结果我以前只在噩梦里见过。',low:'营养液的温度在下降，我需要大家都安静一点，让我想想。',out:'把我放回架子上吧，标签朝外，谢谢。',vs:'我已经替你想好了这一局会怎么输，要听吗？挺短的。'}},
 {k:'wrench',n:'扳手',t:'满月也照常上班的狼人技师',en:'Wrench',pw:'原装零件',d:'可以随时拆下怪兽身上的装备，出售怪兽全额退款。',init(P){P.unequip=1;P.fullSell=1},lock:5,
  s:{hi:'先说好啊，今天满月，我要是突然开始嚎，你们接着打就行，不用管我。',win:'听听这动静，发动机没毛病，拳头也没毛病。',lose:'啧，哪个螺丝松了。你先别动，我回去拆开看看。',low:'漏油了，还在往外冒烟，不过还能开，我见过更破的。',out:'拖走吧拖走吧。轮胎别扔，我还有用。',vs:'你这队怪兽一上场我就听出来了，右前轮那边有异响。'}},
 {k:'stitches',n:'线头',t:'自己缝自己的布偶',en:'Stitches',pw:'越缝越勇',d:'战败时少损失 20% 人气，并额外获得 1 金币。',init(P){P.lossDr=.2;P.lossGold=1},lock:6,
  s:{hi:'你好呀，要不要跟我玩？上一个陪我玩的朋友，扣子现在还缝在我脸上呢。',win:'嘻嘻，你掉了一块布料，我捡走缝在身上啦。',lose:'没关系，掉下来的地方，我晚上自己会缝好的。',low:'棉花都露出来了，可是我一点都不疼，真的。',out:'把我放回阁楼吧，记得……别锁门。',vs:'你家的怪兽好可爱呀，我可以拆一只看看里面是什么吗？'}},
 {k:'grey',n:'灰先生',t:'星际并购部主管',en:'Mr. Grey',pw:'恶意收购',d:'购买经验只需 3 金币。',init(P){P.xpCost=3},lock:8,
  s:{hi:'幸会。贵星球我们已经评估过了，停车场这块地皮不错。',win:'合作愉快。后续的吞并事宜，我的助理会联系你。',lose:'小幅回调而已，董事会看不见的，他们没有眼睛。',low:'我得给总部打个长途电话，那边离这儿有好几光年，麻烦各位稍等。',out:'这笔投资就当交学费了。飞船在哪？我想在早高峰之前走。',vs:'我出个价吧，你现在认输，还能保留一部分地球。'}},
];
// ───────── 今晚片单：每局一条全场规则
export const FEATS=[
 {k:'std',n:'午夜正片',d:'没有特别规则，凭本事说话。',w:2},
 {k:'gold',n:'票房大卖',d:'每回合所有人多得 1 金币，野怪回合多得 4 金币。',round(g,P,pve){P.gold+=pve?4:1}},
 {k:'props',n:'道具大甩卖',d:'所有人开局多得两个随机道具。',start(g,P){g.giveItem(P,g.rndComp());g.giveItem(P,g.rndComp())}},
 {k:'gala',n:'赞助商之夜',d:'今晚所有合同的品级都不低于“大牌”。',augMin:2},
 {k:'opening',n:'先放大结局',d:'第一份合同必定是“传奇”品级。',first3:1},
 {k:'stars',n:'众星云集',d:'所有人开局带一只 3 费怪兽。',start(g,P){g.giveUnit(P,g.rndUnit(3),1)}},
 {k:'emblem',n:'影迷见面会',d:'所有人开局获得一枚随机片种徽章。',start(g,P){const e=Object.keys(EMB);g.giveItem(P,e[g.R()*e.length|0]+'x')}},
 {k:'xl',n:'宽银幕',d:'所有人的上场人数上限 +1。',start(g,P){P.cap++}},
 {k:'full',n:'满月之夜',d:'所有怪兽攻速 +20%。',fight(S,k,M){M.forEach(u=>u.b.asP+=.2)}},
 {k:'long',n:'三小时加长版',d:'所有怪兽最大生命值 +25%，战斗时间更长，施放技能的机会也更多。',fight(S,k,M){M.forEach(u=>u.max*=1.25)}},
];
export {EMB};
// ───────── 难度用美国电影分级命名。ai：对手经济加成；st：对手开局优势；dmg：玩家战败伤害倍率
export const DIFFS=[
 {k:'G',n:'老少皆宜',d:'对手很随和，适合第一次来的客人。',iq:.35,gold:-1,dmg:.7},
 {k:'PG',n:'家长陪同',d:'对手开始认真凑羁绊了。',iq:.6,gold:0,dmg:.85},
 {k:'PG-13',n:'慎重观看',d:'标准难度，对手会攒利息、会抢牌。',iq:.85,gold:0,dmg:1},
 {k:'R',n:'限制级',d:'对手针对你的站位布阵，每回合多得 1 金币。',iq:1,gold:1,dmg:1},
 {k:'NC-17',n:'禁止未成年',d:'对手开局多一个道具，每回合多得 2 金币。',iq:1,gold:2,dmg:1.1,item:1},
 {k:'BANNED',n:'禁映',d:'对手的金币、道具和生命都比你多，战败时损失的人气也更高。',iq:1,gold:3,dmg:1.25,item:2,hp:.06},
];
// ───────── 回合表
export const PVE={
 '1-1':{n:'停车场老鼠',u:[['rat',2,0],['rat',4,0]],drop:1},'1-2':{n:'后厨泔水',u:[['slime',2,0],['slime',4,0],['rat',3,1]],drop:1},'1-3':{n:'独眼观众',u:[['blob',1,1],['slime',3,0],['blob',5,1]],drop:2},
 '2-7':{n:'八脚夫人',boss:1,u:[['spider',3,1],['spiderling',1,0],['spiderling',5,0],['spiderling',2,0]],drop:2},
 '3-7':{n:'沙漠长虫',boss:1,u:[['snake',3,1],['slime',1,0,2],['slime',5,0,2]],drop:2},
 '4-7':{n:'龙卷鲨',boss:1,u:[['shark',3,1]],drop:3},
 '5-7':{n:'退役魔龙',boss:1,u:[['blackdragon',3,1],['spiderling',1,0,3],['spiderling',5,0,3]],drop:3},
 '6-7':{n:'午夜巨手',boss:1,u:[['colossus',3,1]],drop:3}};
export const ODDS=[null,[100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],[45,33,20,2,0],[30,40,25,5,0],[19,30,40,10,1],[15,20,32,30,3],[10,17,25,33,15],[5,10,20,40,25]];
export const POOL=[0,30,25,18,10,9];
export const XP=[0,0,2,6,10,20,36,56,72,84]; // 升到下一级所需：XP[当前级别]
export const STAGE_DMG=[0,0,3,6,9,12,16,20];
export const sellVal=(u)=>{const c=UNITS[u.key].c,n=3**(u.star-1);return u.star===1?c:c*n-1};
