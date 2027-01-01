// 场上界面：标签、提示、计量条、解说
import {FOES,HEROES,OBJS,GOALS,BONUS,GIMS} from './data.js';
import {MOVES,finCost,canUse} from './moves.js';
import {CALL,VOICE} from './text.js';
import {goalDone,goalNow,bonusDone,bonusNow} from './run.js';
import {FOE_ORDER,foeDmg,grabbed,heroMv} from './sim.js';
import * as A from './audio.js';
export const $=(h,cls)=>{const e=document.createElement('div');if(cls)e.className=cls;e.innerHTML=h;return e};
export const el=id=>document.getElementById(id);
const ORD='chair elastic tacks bell cheap tables barrels kneepads music battery sparecam mouthguard boobox greased merch cooler snack boots drink steeltoe bruiser spotlight tagrope bumpers pyro dko hotmic chainletter encore momentum superball domino showtime afterparty agent loophole laststand glass cursed fanclub replay _match _elite _gym _shop _event _signal _heart haymaker charge stomp boulder landslide suplex whip bearhug frost avalanche splash tongue dropkick backflip frogsplash zap pulse overload defib storm swap boo possess draft seance lob shotgun plant lasso highnoon slap goo decoy bounce meltdown bomb rocket ignite smoke finale _move _undo _bell _star _fist _whistle _target _crate'.split(' ');
export const ic=(k,s)=>{const i=ORD.indexOf(k==='bell'?'_bell':k);return `<span class="ic" style="--x:${i%12};--yy:${i/12|0}${s?`;--s:${s}px`:''}"></span>`};
export const nm=u=>u.k==='hero'?HEROES[u.t].n:u.k==='foe'?FOES[u.t].n:OBJS[u.t].n;
export const short=t=>({moe:'莫伊',yetta:'耶塔',sapo:'萨波',volta:'沃尔塔',larry:'拉里',pete:'皮特',gloria:'格洛丽亚',fuse:'弗斯'})[t]||HEROES[t].n;
export const face=t=>`a/p/${t}.webp`;
const DIRN=['上','右','下','左'];
export const ATK={punch:['_fist','打面前一格'],wide:['_fist','横扫面前三格'],reach:['_fist','攻击面前两格'],both:['_fist','前后各横扫三格'],foul:['_whistle','朝面前一格吹犯规'],charge:['_fist','沿直线冲撞'],stampede:['_fist','冲过整条直线'],shot:['_target','直线射击第一个单位'],tongue:['_target','把直线上第一个单位拽到面前'],beam:['_target','射线贯穿整条直线'],cross:['_target','同时攻击四个方向的直线'],lob:['_crate','把箱子扔到指定的一格'],triple:['_crate','同时朝三个方向投掷'],spin:['_fist','攻击四周相邻的一圈'],slam:['_fist','跳起来砸一块 3×3 的区域'],diag:['_target','沿四条斜线喷火']};
export class UI{
  constructor(st){this.st=st;this.L=new Map();this.pops=[];this.barks=[];this.lab=el('lab');this.hud=el('hud');this.top=el('top');this.cq=[];this.used={}}
  // ---- 标签 ----
  label(u){if(u.k==='obj'&&!['cam','vip','decoy','cactus','rock'].includes(u.t))return;let o=this.L.get(u.id);if(!o){o={e:$('<div></div>','lb '+u.k+(FOES[u.t]?.boss?' boss':'')),id:u.id};this.lab.append(o.e);this.L.set(u.id,o)}o.hp=u.hp;o.max=u.max;o.u=u;this.draw(o)}
  draw(o){const u=o.u;const mx=Math.max(o.max,o.hp);let h='';
    if(o.pv)h+=`<span class="pv ${o.pv.k?'k':''}">${o.pv.t}</span>`;
    if(u.k==='foe'&&o.it){const a=ATK[o.it.a];h+=`<span class="it">${o.n?`<b>${o.n}</b>`:''}${ic(a[0])}${o.it.a==='foul'?'':o.dm}${o.two?'+':''}</span>`}
    if(o.st)h+=`<span class="st">${o.st}</span>`;
    if(u.k!=='obj'||o.hp<o.max||u.t==='cam'||u.t==='vip'){const cut=o.pv?.n||0;h+='<span class="pips">';for(let i=0;i<mx;i++)h+=`<i class="${i<o.hp?i>=o.hp-cut?'on cut':'on':''}"></i>`;h+='</span>'}
    o.e.firstChild.innerHTML=h}
  unlabel(id){const o=this.L.get(id);if(o){o.e.remove();this.L.delete(id)}}
  clearLabels(){for(const id of[...this.L.keys()])this.unlabel(id);for(const p of this.pops)p.e.remove();this.pops=[];for(const b of this.barks)b.e.remove();this.barks=[]}
  hp(id,v){const o=this.L.get(id);if(o){o.hp=v;this.draw(o)}this.onHp?.(id,v)}
  intent(id,it){const o=this.L.get(id);if(o){o.it=it;this.draw(o)}}
  labels(S){const ids=new Set(S.units.map(u=>u.id));for(const id of[...this.L.keys()])if(!ids.has(id))this.unlabel(id);let n=0;const ord=new Map(FOE_ORDER(S).filter(f=>f.it).map(f=>[f.id,++n]));
    for(const u of S.units){this.label(u);const o=this.L.get(u.id);if(!o)continue;o.it=u.it||null;o.it2=u.it2;o.two=!!u.it2;o.n=ord.get(u.id);o.dm=u.it?foeDmg(S,u,u.it.dm):0;o.pv=null;const s=[];if(u.champ)s.push('明星');if(u.k==='foe'&&!u.it&&!this.pre&&FOES[u.t].atk.length)s.push('招式中断');if(u.k==='hero'&&u.fouled)s.push('被判犯规');if(u.k==='hero'&&!u.moved&&grabbed(S,u))s.push('被缠住');if(u.st.guard)s.push('护齿');o.st=s.join('·');this.draw(o)}}
  preview(S,P){ // P 为预演后的局面
    for(const o of this.L.values()){const a=S.units.find(u=>u.id===o.id);if(!a){continue}let pv=null;if(P){const ev=P.ev;const out=ev.find(e=>e.t==='ringout'&&e.id===o.id),die=ev.some(e=>(e.t==='die'||e.t==='ko')&&e.id===o.id);const n=ev.filter(e=>e.t==='dmg'&&e.id===o.id).reduce((s,e)=>s+e.n,0);const can=ev.some(e=>e.t==='cancel'&&e.id===o.id);if(out)pv={t:'出界',k:a.k==='foe',n:9};else if(die)pv={t:a.k==='foe'?'打倒':'倒下',k:a.k==='foe',n:9};else if(n)pv={t:'-'+n,n};else if(can)pv={t:'中断',k:1,n:0}}
      if(pv||o.pv){o.pv=pv;this.draw(o)}}}
  pop(t,x,y,z,cls='',c){const e=$(`<span>${t}</span>`,'pop '+cls);if(c)e.style.color=c;this.lab.append(e);this.pops.push({e,x:x+(Math.random()-.5)*.2,y,z,t:cls.includes('big')?1.2:.9})}
  bark(id,t,key,txt){const V=VOICE[t];if(!txt){if(!V)return;const a=V[key];txt=Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:a}if(!txt)return;for(const b of this.barks)b.t=0;const e=$(`<span>${txt}</span>`,'bark');this.lab.append(e);this.barks.push({e,id,t:Math.max(2,txt.length*.13+.8)})}
  tick(dt){const st=this.st;for(const[id,o]of this.L){const v=st.units.get(id);if(!v){o.e.style.display='none';continue}const g=v.g.position;const h=v.c?v.c.size:({cam:1.08,vip:1.12,cactus:1.05,rock:.62,decoy:1.05})[v.t]||.9;const p=st.proj(g.x,Math.max(g.y,-.2)+h+.06,g.z);o.e.style.display='';o.e.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;o.e.style.zIndex=Math.round(g.z*10+50)}
    for(let i=this.pops.length-1;i>=0;i--){const q=this.pops[i];q.t-=dt;if(q.t<=0){q.e.remove();this.pops.splice(i,1);continue}const p=st.proj(q.x,q.y,q.z);q.e.style.transform=`translate(${p.x}px,${p.y}px)`}
    for(let i=this.barks.length-1;i>=0;i--){const q=this.barks[i];q.t-=dt;const v=st.units.get(q.id);if(q.t<=0||!v){q.e.remove();this.barks.splice(i,1);continue}const p=st.proj(v.g.position.x,(v.c?.size||1)+.5,v.g.position.z);q.e.style.transform=`translate(${Math.max(110,Math.min(st.w-110,p.x))}px,${Math.max(60,p.y)}px)`}
    if(this.cm){this.cm.t-=dt;if(this.cm.t<=0){this.cm.e.remove();this.cm=null}}if(!this.cm&&this.cq.length){const[w,t]=this.cq.shift();const e=$(`<img src="a/p/${w}.webp" alt=""><p>${t}</p>`,'cm '+w);this.hud.append(e);this.cm={e,t:Math.max(2.2,t.length*.11+.9)}}}
  // ---- 解说 ----
  say(L){this.cq.push(...L)}
  call(k){const L=CALL[k];if(!L)return;const now=performance.now();const big=['start','win','lose','boss'].includes(k);if(!big){if(this.cm||this.cq.length)return;if(this.lastC&&now-this.lastC<7000&&!['fin','many','double'].includes(k))return}this.lastC=now;const u=this.used[k]||(this.used[k]=[]);let f=L.map((_,i)=>i).filter(i=>!u.includes(i));if(!f.length){u.length=0;f=L.map((_,i)=>i)}const i=f[Math.floor(Math.random()*f.length)];u.push(i);this.cq.push(L[i])}
  hype(v,n){const b=this.hud.querySelector('.hype');if(!b)return;const w=this.w;w.S.hypeV=v;this.drawHype(v)}
  drawHype(v){const b=this.hud.querySelector('.hype');if(!b)return;b.classList.toggle('full',v>=10);b.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i<v));b.querySelector('span').textContent=v>=10?'观众沸腾，终结技随时可用':'观众人气 '+v+' / 10'}
  signal(v){this.drawSig(v)}
  drawSig(v,fc){const b=this.hud.querySelector('.sig');if(!b)return;const M=this.maxSig;let h='';for(let i=0;i<M;i++)h+=`<i class="${i<v?(fc!=null&&i>=fc?'on lose':'on'):''}" style="height:${7+i*(19/M)}px"></i>`;b.classList.toggle('low',v<=2);b.classList.toggle('cut',fc!=null&&fc<v);b.innerHTML=`<span>直播信号</span><div class="bs">${h}</div>`}
  glitch(f){const e=$('','gl'+(f?' f':''));this.top.append(e);setTimeout(()=>e.remove(),f?1200:400)}
  banner(t,c=''){const e=$(t,'bn '+c);this.top.append(e);setTimeout(()=>e.remove(),1000)}
  async phase(v){if(v==='foe'){this.banner('对手照剧本行动','foe');A.play('whistle',{v:.3});await this.st.wait(.55)}else{this.banner(this.phaseT||'轮到你们了');A.play('bell',{v:.5});this.st.wait(.2)}}
  toast(icon,t,d=''){const e=$(`${icon}<div>${t}<small>${d}</small></div>`,'ts box');this.tq=this.tq||[];this.tq.push(e);if(this.tq.length===1)this.nextToast()}
  nextToast(){const e=this.tq[0];if(!e)return;this.top.append(e);setTimeout(()=>{e.remove();this.tq.shift();this.nextToast()},this.tq.length>2?1500:2600)}
}
// ---- 预演摘要 ----
export function summarize(S,F){let cams=0;const O=[];const by=new Map(S.units.map(u=>[u.id,u]));for(const u of F.S.units)if(!by.has(u.id))by.set(u.id,u);const D=new Map();const g=id=>{if(!D.has(id))D.set(id,{n:0});return D.get(id)};
  for(const e of F.ev){if(e.t==='dmg')g(e.id).n+=e.n;if(e.t==='die')g(e.id).die=1;if(e.t==='ko')g(e.id).ko=1;if(e.t==='ringout')g(e.id).out=1;if(e.t==='foul')g(e.id).foul=1}
  for(const[id,d]of D){const u=by.get(id);if(!u)continue;const p=[];if(u.k==='hero'){if(d.n)p.push(`受到 ${d.n} 点伤害`);if(d.out)p.push('被打出场外');if(d.ko)p.push('倒下');if(d.foul)p.push('被判犯规，下回合不能出招');if(p.length)O.push({s:'bad',w:3+(d.ko?3:0),i:face(u.t),t:short(u.t)+p.join('，')})}
    else if(u.k==='foe'){if(d.out)p.push('自己冲出场外');else if(d.die)p.push('被打倒');else if(d.n)p.push(`受到 ${d.n} 点伤害`);if(p.length)O.push({s:'good',w:2,i:face(u.t),t:nm(u)+p.join('，')})}
    else if(u.t==='cam'){if(d.die)cams++}else if(u.t==='vip'){O.push({s:'bad',w:4,ic:'_signal',t:d.die?'解说台被砸烂':`解说台受到 ${d.n} 点伤害`})}
    else if(d.die&&u.t!=='bomb')O.push({s:'sub',w:0,ic:u.t==='table'?'cheap':u.t==='barrel'?'barrels':'decoy',t:OBJS[u.t].n+'被毁'})}
  if(cams)O.push({s:'bad',w:4,ic:'_signal',t:cams>1?'两台机位被毁':'一台机位被毁'});
  if(F.S.signal<S.signal)O.push({s:'bad',w:5,ic:'_signal',t:`信号减少 ${S.signal-F.S.signal} 格`});
  return O.sort((a,b)=>b.w-a.w)}
export const goalsHtml=S=>{const n=goalNow(S),gd=goalDone(S);const G=GOALS[S.goal];const live=['royal','tables','belt'].includes(S.goal);const ok=live&&gd||S.goal==='boss'&&gd;
  const open=['clear','cage','boss'].includes(S.goal);
  return `<h3><span>${G.n}</span><small>${open?`第 ${S.turn} 回合`:`第 ${Math.min(S.turn,S.maxTurn)} / ${S.maxTurn} 回合`}</small></h3><div class="goal main ${ok?'ok':''}"><i></i><div>${G.d(S.g)}${n!=null?`<em>${Math.min(n,S.g.n)} / ${S.g.n}</em>`:''}</div></div>`+S.bonus.map(b=>{const B=BONUS[b.b],v=bonusNow(S,b),d=bonusDone(S,b);const bad=B.max&&!d;return `<div class="goal ${d&&!B.max?'ok':''}" ${bad?'style="opacity:.45;text-decoration:line-through"':''}><i></i><div>${B.d(b.n)}${B.max||b.n<2?'':`<em>${Math.min(v,b.n)} / ${b.n}</em>`}</div></div>`}).join('')};
export const TILEINFO={h:['破洞','掉进去的普通对手直接淘汰，选手会受到 1 点伤害，下回合再爬上来。'],i:['冰面','在冰上被推动的单位会一直滑，直到离开冰面或撞上东西。'],g:['黏液','被推进来的单位会当场停住，站在里面的对手下回合无法移动。'],f:['火焰','回合结束时，站在上面的单位受到 1 点伤害。'],s:['烟雾','站在里面的对手无法出招。回合结束后散去。']};
