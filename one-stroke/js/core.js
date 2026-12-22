/* ---------- 存档与状态 ---------- */
const $=s=>document.querySelector(s),R=Math.random,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[R()*a.length|0];
const SKEY='yibi-fengyao-1';let SAVE={q:{},kills:0,seals:0,best:0,hero:0,diff:0,snd:3,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,num:1};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
if(!SAVE.q||typeof SAVE.q!='object')SAVE.q={};if(!HERO[SAVE.hero])SAVE.hero=0;if(!DIFF[SAVE.diff])SAVE.diff=0;if(!(SAVE.snd>=0&&SAVE.snd<4))SAVE.snd=3;for(const k of['kills','seals','best'])if(!Number.isFinite(SAVE[k]))SAVE[k]=0;
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(SAVE))}catch(e){}};
let G=null,state='menu',VW=960,VH=600; // VW/VH：可见世界尺寸
const HB=64,head=new Int32Array(4096),nxt=new Int32Array(1200);
const key=(x,y)=>(((Math.floor(x/HB))&63)<<6)|((Math.floor(y/HB))&63);
function rebuild(){head.fill(-1);const E=G.en;for(let i=0;i<E.length&&i<1200;i++){const k=key(E[i].x,E[i].y);nxt[i]=head[k];head[k]=i}}
function near(x,y,r,f){ // 遍历圆内敌人
 const E=G.en,R2=r+48,x0=Math.floor((x-R2)/HB),x1=Math.floor((x+R2)/HB),y0=Math.floor((y-R2)/HB),y1=Math.floor((y+R2)/HB);
 for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++)for(let i=head[((cx&63)<<6)|(cy&63)];i>=0;i=nxt[i]){const e=E[i];if(!e||e.dead)continue;const dx=e.x-x,dy=e.y-y,q=r+e.r;if(dx*dx+dy*dy<q*q)if(f(e,dx,dy)===false)return}}
function newGame(hero,diff,demo){
 const h=HERO[hero],D=DIFF[diff],Q=demo?{}:SAVE.q;
 G={demo,hero,diff,D,t:0,x:0,y:0,vx:0,vy:0,face:1,fx:1,fy:0,hp:h.hp,maxhp:h.hp,inv:0,lv:1,xp:0,kills:0,seals:0,maxSeal:0,shrines:0,evos:0,curse:0,
  en:[],gem:[],sh:[],eb:[],pud:[],orb:[],crane:[],fx1:[],num:[],drop:[],shr:[],tele:[],later:[],trail:[],tlen:0,w:{},p:{},dmgBy:{},seen:{},
  spawnT:0,ev:0,el:0,bi:0,shT:18,boss:null,rr:3+(Q.q5?2:0),bn:3+(Q.q6?2:0),doll:1+(Q.q7?1:0),ban:{},pend:[],chests:0,won:false,over:false,rel:{},relN:0,stop:0,crit:0,amt:0,min:[],mine:[],spl:[],cardN:0,haste:0,trT:0,shake:0,flash:0,taken:0,lastHit:'',combo:0,comboT:0,base:h,lenQ:Q.q8?1.1:1,mind:0,mv:{x:0,y:0}};
 addW(h.w);G.w[h.w].l=Math.max(h.sl||1,Q.q12?2:1);stats();G.hp=G.maxhp;rebuild();if(Q.q11)G.pend.push({k:'rel',free:1});return G}
function addW(k){G.w[k]={l:1,b:'',e:false,t:.3,a:0}}
function stats(){const p=k=>G.p[k]||0,h=G.base;const m=G.maxhp;
 G.might=1+.12*p('yan')+.04*G.mind+.04*p('xian')+.06*p('jiu')+(h.w=='hao'?.04*(G.lv/5|0):0);G.crit=.04+.07*p('xin')+(G.rel.hui?.12:0);G.amt=(p('xian')>=3?1:0)+(p('xian')>=5?1:0);G.arm=1.5*p('jia');G.area=1+.09*p('song');G.cdm=Math.pow(.93,p('jian'));G.mag=62*(1+.3*p('pei'));G.speed=h.sp*(1+.07*p('xie'));
 G.maxhp=(h.hp+18*p('hulu'))*(G.rel.fu?.6:1);G.hp=Math.min(G.hp,G.maxhp);G.regen=.3*p('hulu')+.1;if(G.maxhp>m)G.hp+=G.maxhp-m;G.sealM=h.seal*(1+.25*p('yin'));G.luck=1+.12*p('qian');G.grow=1+.06*p('qian')+.03*p('pei');
 const z=G.w.zhu;G.len=(700+Math.min(48,G.lv-1)*11)*h.len*G.lenQ*(1+.08*p('yin')+(z?WP.zhu.st(z.l,z.b,z.e).len:0))*(G.rel.xi?.6:1)}
// 奇物与状态带来的独立乘区
function relMul(){const r=G.rel;let m=1;if(r.xi)m*=1.35;if(r.fu)m*=1.5;if(r.zou)m*=(G.mv.x||G.mv.y)?1.28:.7;if(r.sha)m*=1+Math.min(.7,(G.kills/100|0)*.01);if(r.kong)m*=1+.3*(slotW()-Object.keys(G.w).length);if(G.p.jiu&&G.hp<G.maxhp*.4)m*=1+.12*G.p.jiu;return m}
const slotW=()=>SW+(G.base.sw||0);
const viewR=()=>Math.hypot(VW,VH)/2;
/* ---------- 刷怪 ---------- */
function spawn(k,x,y,o={}){const d=EN[k],m=G.t/60,hp=d.hp*hpScale(m)*G.D.hp*(1+G.curse*.12)*(o.elite?12+m*1.2:1);
 const e={k,x,y,r:d.r*(o.elite?1.75:1),hp,mhp:hp,sp:d.sp*(1+m*.014)*G.D.sp*(1+G.curse*.02)*rnd(.9,1.1)*(o.elite?.95:1),dmg:d.dmg*G.D.dmg*(1+m*.08+m*m*.002)*(o.elite?1.45:1),xp:d.xp,kx:0,ky:0,hit:0,ink:0,slow:0,stun:0,t:rnd(0,3),ph:R()*6,elite:o.elite,afx:o.afx,vx:o.vx,vy:o.vy,life:o.life,dead:false,ob:0,fi:0,boss:null,face:1,st:0};
 if(e.afx=='fast'){e.sp*=1.6;e.hp=e.mhp*=.8}if(e.afx=='tank'){e.hp=e.mhp*=1.7;e.sp*=.85}if(!G.demo)G.seen[k]=1;G.en.push(e);return e}
function ringPos(extra=40){const a=R()*TAU,r=viewR()+extra;return[G.x+Math.cos(a)*r,G.y+Math.sin(a)*r]}
function spawnPos(){ // 稍偏向移动方向，避免一直往前跑就没怪
 const s=(G.mv.x||G.mv.y)&&R()<.4,a=s?Math.atan2(G.mv.y,G.mv.x)+rnd(-.9,.9):R()*TAU,c=Math.cos(a),n=Math.sin(a),q=Math.min((VW/2+36)/Math.abs(c||1e-6),(VH/2+36)/Math.abs(n||1e-6));return[G.x+c*q,G.y+n*q]}
function wpick(o){let s=0;for(const k in o)s+=o[k];s*=R();for(const k in o)if((s-=o[k])<=0)return k}
function spawner(dt){
 let i=WAVES.length-1;while(WAVES[i][0]>G.t)i--;const[,min,iv,ty]=WAVES[i];G.spawnT-=dt;
 const cm=1+G.curse*.1,want=Math.min(300,min*cm*(G.boss?.6:1)*(G.won?1+ (G.t-RUN)/120:1));
 if(G.spawnT<=0){G.spawnT=iv/cm;let c=0;while((G.en.length<want&&c<14)||c<1){if(G.en.length>=330)break;let k=wpick(ty);if((k=='lantern'||k=='kite')&&G.en.reduce((a,e)=>a+(e.k=='lantern'||e.k=='kite'),0)>=1+G.t/80)k='wisp';if(k=='drum'&&G.en.reduce((a,e)=>a+(e.k=='drum'),0)>=3)k='wisp';const[x,y]=spawnPos();spawn(k,x,y);c++}}
 while(G.ev<EVENTS.length&&EVENTS[G.ev][0]<=G.t){const[,k,n]=EVENTS[G.ev++];event(k,n)}
 while(G.el<ELITES.length&&ELITES[G.el]<=G.t){const[x,y]=ringPos(20);spawn(G.el<2?['wisp','wisp'][G.el]:pick(Object.keys(ty).filter(k=>k!='fire'&&k!='drum')),x,y,{elite:1,afx:G.el>1?pick(Object.keys(AFX)):''});G.el++;const z=G.en[G.en.length-1];if(!G.demo)say((z.afx?AFX[z.afx].n+'':'')+'精怪现身，打倒它拿宝箱')}
 if(!G.demo&&!G.rl0&&G.t>=150){G.rl0=1;G.pend.push({k:'rel'})}
 if(G.won&&!G.boss&&G.t>=(G.nb||(G.nb=G.t+100))){G.nb=G.t+130;bossIn(['eye','tiger','dragon'][(G.nbi=(G.nbi||0)+1)%3])}
 if(G.won&&(G.elT=(G.elT||40)-dt)<0){G.elT=40;const[x,y]=ringPos(20);spawn('jar',x,y,{elite:1,afx:pick(Object.keys(AFX))})}
 const bk=['eye','tiger','dragon'][G.bi];if(bk&&G.t>=BOSS[bk].t){G.bi++;bossIn(bk)}
 // 远处的怪挪到前方
 const far=viewR()*1.7;for(const e of G.en){if(e.boss||e.seg||e.life)continue;if(Math.abs(e.x-G.x)>far||Math.abs(e.y-G.y)>far){[e.x,e.y]=spawnPos()}}
 G.shT-=dt;if(G.shT<=0&&G.shr.length<3){G.shT=34;const a=R()*TAU,r=rnd(430,620),ks=G.hp<G.maxhp*.45?['spring','spring','demon']:['demon','demon','spring','gather'];G.shr.push({k:pick(ks),x:G.x+Math.cos(a)*r,y:G.y+Math.sin(a)*r,t:0,life:75})}}
function event(k,n){const r=viewR();
 if(k=='swarm'){const a=R()*TAU,x=G.x-Math.cos(a)*(r+60),y=G.y-Math.sin(a)*(r+60);for(let i=0;i<n;i++)spawn('bat',x+rnd(-110,110),y+rnd(-110,110),{vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:9})}
 if(k=='ring')for(let i=0;i<n;i++){const a=i/n*TAU;spawn('wisp',G.x+Math.cos(a)*(VW/2+50),G.y+Math.sin(a)*(VH/2+50))}
 if(k=='wall'){const h=R()<.5?1:-1;for(let i=0;i<n;i++)spawn(G.t>300?'brolly':'wisp',G.x+h*(VW/2+60),G.y+(i-n/2)*36,{vx:-h*70,vy:0,life:22})}}
function bossIn(k){const b=BOSS[k],[x,y]=ringPos(-20),hp=b.hp*G.D.hp*(1+G.curse*.08)*(G.won?Math.max(1,150000/b.hp*hpScale(G.t/60)/hpScale(12)*.8):1);
 for(const e of G.en)if(!e.elite&&!e.seg&&!e.boss&&R()<.6)e.dead=2;
 const e={k,boss:b,x,y,r:b.r,hp,mhp:hp,sp:b.sp,dmg:b.dmg*G.D.dmg,xp:0,kx:0,ky:0,hit:0,ink:0,slow:0,stun:0,t:2,ph:0,dead:false,ob:0,fi:0,face:1,seal:3,st:0,mode:0,ang:0,hist:[]};G.en.push(e);G.boss=e;
 if(k=='dragon')for(let i=1;i<=13;i++)G.en.push({k:'seg',seg:i,par:e,x,y,r:20-i*.5,hp:1e9,mhp:1e9,sp:0,dmg:b.dmg*.7*G.D.dmg,xp:0,kx:0,ky:0,hit:0,ink:0,slow:0,stun:0,t:0,ph:0,dead:false,ob:0,fi:0,face:1});
 if(!G.demo){G.seen[k]=1;say('「'+b.n+'」来了，绕它画三圈可破封');snd('boss');G.later.push({at:G.t+1.6,f:()=>talk('boss')})}}
/* ---------- 伤害 ---------- */
function hurt(e,d,src,kb=0,ax=G.x,ay=G.y){if(e.dead)return;
 let t=e;if(e.seg){t=e.par;d*=.12;if(t.dead)return}
 if(src!='seal'&&src!='raw')d*=G.might*G.rm;d*=rnd(.9,1.1);let cr=0;if(R()<G.crit+(e.br>0?.35:0)){cr=1;d*=2;if(G.rel.hui)G.hp=Math.min(G.maxhp,G.hp+.4)}
 if(e.k=='brolly')d*=src=='seal'?2:.5;if(t.boss&&t.stun>0)d*=2;
 if(e.ink>0&&src=='lei'){d*=1.6;ring(e.x,e.y,30,'#4aa3d6',.2)}
 if(e.ink>0&&src=='zhu'&&e.fi<=0){e.fi=1.2;const q=d*1.5;ring(e.x,e.y,46,'#e2571b',.25);near(e.x,e.y,46,o=>{if(o!==e)hurt(o,q/G.might,'zhu2')})}
 t.hp-=d;e.hit=.09;const sk=src=='zhu2'?'zhu':src=='raw'?'rel':src;G.dmgBy[sk]=(G.dmgBy[sk]||0)+Math.min(d,Math.max(0,t.hp+d));
 if(kb&&!t.boss){const a=Math.atan2(e.y-ay,e.x-ax),k=kb*(e.elite?.25:e.k=='jar'?.4:1);e.kx+=Math.cos(a)*k;e.ky+=Math.sin(a)*k}
 if(SAVE.num&&G.num.length<30&&(cr||src=='seal'||R()<(G.en.length>120?.3:.8)))G.num.push({x:e.x+rnd(-8,8),y:e.y-e.r,v:Math.round(d),t:cr?.75:.5,b:cr,c:cr?'#d98200':src=='seal'?RED:e.ink>0&&(src=='lei'||src=='zhu')?'#e2571b':INK});
 if(t.hp<=0)kill(t,src)}
function kill(e,src){e.dead=1;G.kills++;G.spl.push({x:e.x,y:e.y,r:e.r*(e.boss?3:1.5),i:R()*4|0,t:9});if(G.spl.length>70)G.spl.shift();if(e.afx=='split')for(let i=0;i<3;i++)G.later.push([e.k,e.x+rnd(-40,40),e.y+rnd(-40,40)]);puff(e.x,e.y,e.boss?26:e.elite?14:4,src=='seal'?GOLD:INK);if(R()<.35)snd('kill');
 const m=G.t/60;
 if(e.k=='jar'&&!e.elite)for(let i=0;i<3;i++)G.later.push(['wisp',e.x+rnd(-16,16),e.y+rnd(-16,16)]);
 if(e.xp)gem(e.x,e.y,e.elite?25+m*8:e.xp*(1+m*.1));
 if(e.elite)G.drop.push({k:'chest',x:e.x,y:e.y,t:0});
 else if(!e.boss){const q=R()/G.luck;if(q<.0018)G.drop.push({k:'peach',x:e.x,y:e.y,t:0});else if(q<.0027)G.drop.push({k:'pearl',x:e.x,y:e.y,t:0});else if(q<.0033)G.drop.push({k:'bomb',x:e.x,y:e.y,t:0})}
 if(e.boss){for(const s of G.en)if(s.par==e){s.dead=2;puff(s.x,s.y,8,GOLD)}G.boss=G.en.find(b=>b.boss&&!b.dead)||null;G.stop=.3;if(!G.demo&&(!G.won||G.relN<6))G.pend.push({k:'rel'});G.eb.length=0;G.tele.length=0;G.shake=14;for(let i=0;i<30;i++)gem(e.x+rnd(-90,90),e.y+rnd(-90,90),4+m*2);
  G.drop.push({k:'chest',x:e.x,y:e.y,t:0,big:1});G.drop.push({k:'peach',x:e.x+50,y:e.y,t:0});snd('win');
  if(e.k=='dragon'){G.won=true;G.winT=2.2;quest('q3');if(G.diff>=1)quest('q4');if(G.relN>=3)quest('q11')}else if(!G.demo)say('「'+e.boss.n+'」已封')}}
function gem(x,y,v){if(G.gem.length>=240){let i=G.gem.findIndex(g=>!g.p);if(i<0)i=0;v+=G.gem[i].v;G.gem.splice(i,1)}G.gem.push({x,y,v,c:v>=12?2:v>=3?1:0,p:0,s:0})}
function damage(d,why){if(G.inv>0||G.over)return;d=Math.max(1,Math.round(d-(G.arm||0)));G.hp-=d;G.taken+=d;G.inv=.42+.06*(G.p.jia||0);if(G.rel.jie){near(G.x,G.y,150,e=>{hurt(e,20+G.lv*3,'raw',260)});ring(G.x,G.y,150,GOLD,.35);refire()}G.flash=.3;G.shake=Math.max(G.shake,6);G.lastHit=why;if(G.hp>0&&G.hp<G.maxhp*.3)talk('low');snd('hurt');
 if(G.hp<=0){if(G.doll>0){G.doll--;G.hp=G.maxhp*.5;G.inv=2.5;near(G.x,G.y,240,e=>{hurt(e,60,'seal',420)});ring(G.x,G.y,240,PALE,.6);G.eb.length=0;say('替身纸人挡下一劫')}else{G.hp=0;G.over=true;G.overT=1.1;snd('lose')}}}
/* ---------- 画圈封印：本作核心 ---------- */
function trailStep(){const T=G.trail,l=T[T.length-1];
 if(!l){T.push({x:G.x,y:G.y,d:0,t:G.t});return}
 const d=Math.hypot(G.x-l.x,G.y-l.y);if(d<7)return;const n={x:G.x,y:G.y,d:l.d+d,t:G.t};
 // 找最早的、能闭合的旧墨迹
 for(let i=0;i<T.length-1;i++){if(n.d-T[i].d<170)break;const a=T[i],b=T[i+1],near2=Math.hypot(n.x-a.x,n.y-a.y)<17;
  if(near2||cross(l,n,a,b)){const poly=T.slice(i);poly.push(n);if(seal(poly)){T.length=0;T.push(n);return}}}
 T.push(n);while(T.length&&(n.d-T[0].d>G.len))T.shift()}
function cross(p,q,a,b){const o=(u,v,w)=>(v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x);return o(p,q,a)*o(p,q,b)<0&&o(a,b,p)*o(a,b,q)<0}
const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>y)!=(p[j].y>y)&&x<(p[j].x-p[i].x)*(y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;return c};
function seal(p){let A=0,cx=0,cy=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){A+=p[j].x*p[i].y-p[i].x*p[j].y;cx+=p[i].x;cy+=p[i].y;x0=Math.min(x0,p[i].x);x1=Math.max(x1,p[i].x);y0=Math.min(y0,p[i].y);y1=Math.max(y1,p[i].y)}
 A=Math.abs(A/2);if(A<4200)return false;cx/=p.length;cy/=p.length;
 const L=[];for(const e of G.en)if(!e.dead&&e.x>x0-10&&e.x<x1+10&&e.y>y0-10&&e.y<y1+10&&inside(p,e.x,e.y))L.push(e);
 const n=L.length,d=(46+G.lv*8)*(1+hpScale(G.t/60)*.16)*G.sealM*(1+Math.min(n,40)*.025)*(1+(G.might*(G.rm||1)-1)*.6)*(G.rel.yiqi?1+.4*Math.min(10,G.combo):1);
 for(const e of L){if(e.boss){e.seal--;if(e.seal<=0&&e.stun<=0){e.stun=4.5;e.seal=3;e.mode=0;e.t=1.5;G.tele.length=0;say('破封！'+e.boss.n+'受伤加倍');snd('gong')}}if(G.rel.luo&&!e.boss&&!e.seg&&e.hp<e.mhp*.5)hurt(e,e.hp*1.3,'seal');else hurt(e,d,'seal');if(!e.dead&&!e.boss&&!e.seg)e.stun=Math.max(e.stun,.7)}
 for(const g of G.gem)if(inside(p,g.x,g.y))g.p=1;for(const b of G.eb)if(inside(p,b.x,b.y))b.dead=1;for(const q of G.drop)if(q.k!='chest'&&inside(p,q.x,q.y))q.p=1;
 for(const s of G.shr)if(!s.done&&inside(p,s.x,s.y))shrine(s);
 const z=G.w.zhu;if(z&&WP.zhu.st(z.l,z.b,z.e).ember)G.pud.push({x:cx,y:cy,r:Math.sqrt(A/Math.PI),t:3,m:3,fire:1,dmg:WP.zhu.st(z.l,z.b,z.e).dmg*1.3,iv:0});
 if(G.rel.po)G.pud.push({x:cx,y:cy,r:Math.min(150,Math.sqrt(A/Math.PI)),t:4,m:4,dmg:(8+G.lv*1.2),slow:.5,iv:0,sd:1});for(const q of G.mine)if(inside(p,q.x,q.y)){q.t=0;q.boost=1.5}
 G.fx1.push({k:'seal',p,x:cx,y:cy,n,t:.7,m:.7});
 if(n){G.seals++;G.maxSeal=Math.max(G.maxSeal,n);G.comboT=6;G.combo++;if(n>=3){G.haste=4;G.inv=Math.max(G.inv,.35)}{const h=Math.min(10,n*1.2);G.hp=Math.min(G.maxhp,G.hp+h);if(h>=3)G.num.push({x:G.x,y:G.y-46,v:'+'+Math.round(h),t:.9,c:'#1f8a4c'})}if(n>=8){G.shake=Math.max(G.shake,Math.min(12,n*.5))}if(n>=5){G.stop=Math.min(.11,.03+n*.006);if(G.rel.dian)refire()}if(n>=8)talk('seal');if(n>=12)quest('q2');if(!G.demo){SAVE.seals++;if(SAVE.seals>=100)quest('q8')}
  const bonus=n*(G.combo>1?.35:.2)*(1+G.t/240);gem(cx,cy,bonus);G.gem[G.gem.length-1].p=1}
 snd('seal',n);return true}
function shrine(s){s.done=1;s.t=0;ring(s.x,s.y,120,GOLD,.6);
 if(s.k=='spring'){G.hp=Math.min(G.maxhp,G.hp+G.maxhp*.4);say('灵泉：回复四成体力');snd('heal')}
 if(s.k=='gather'){for(const g of G.gem)g.p=1;say('聚宝坛：灵珠归来');snd('heal')}
 if(s.k=='demon'){G.shrines++;G.curse++;if(G.shrines>=3)quest('q6');say('妖坛醒了：妖怪更强，宝箱更多');snd('boss');for(let i=0;i<3+G.shrines;i++){const a=R()*TAU;spawn(pick(['boar','brolly','wisp']),s.x+Math.cos(a)*150,s.y+Math.sin(a)*150)}spawn(G.t>240?'brolly':'wisp',s.x,s.y-120,{elite:1})}}
/* ---------- 兵器 ---------- */
function beam(a,len,w,d,hs){const c=Math.cos(a),n=Math.sin(a);for(let q=10;q<len;q+=w*1.6)near(G.x+c*q,G.y+n*q,w,e=>{if(!hs.has(e)){hs.add(e);hurt(e,d,'jing',30)}})}
function frost(x,y,r,s){ring(x,y,r,'#5fc4ec',.35);G.fx1.push({k:'frost',x,y,r,t:.4,m:.4});near(x,y,r,e=>{hurt(e,s.dmg,'shuang');if(!e.boss&&!e.seg){e.stun=Math.max(e.stun,s.stun*(e.elite?.35:1));e.br=1.6}else e.br=1})}
function boom(q){const r=q.r;G.fx1.push({k:'boom',x:q.x,y:q.y,r,t:.28,m:.28});near(q.x,q.y,r,e=>{hurt(e,q.dmg*(q.boost||1),'bao',150,q.x,q.y)});snd('kill');if(q.e)for(let i=0;i<3;i++){const a=R()*TAU;G.later.push({at:G.t+.12+i*.09,f:()=>boom({x:q.x+Math.cos(a)*r*.8,y:q.y+Math.sin(a)*r*.8,r:r*.75,dmg:q.dmg*.55})})}}
function nearest(x,y,r,ex){let b=null,bd=1e9;near(x,y,r,(e,dx,dy)=>{if(ex&&ex.has(e))return;const d=dx*dx+dy*dy;if(d<bd){bd=d;b=e}});return b}
const refire=()=>{for(const k in G.w)G.w[k].t=0};
function weapons(dt){G.rm=relMul();G.beam=null;for(const k in G.w){const w=G.w[k],s=WP[k].st(w.l,w.b,w.e);if(s.n&&k!='jing')s.n+=G.amt;w.t-=dt*(G.haste>0?1.35:1);
 if(k=='huan'){w.a+=s.spin*dt;let c=0;G.orb.length=0;for(let q=0;q<s.rings;q++){const rr=(s.r+q*52)*G.area,m=s.n+q*2;for(let i=0;i<m;i++){const a=w.a*(q%2?-.8:1)+i/m*TAU,x=G.x+Math.cos(a)*rr,y=G.y+Math.sin(a)*rr;G.orb.push(x,y);near(x,y,12*G.area,e=>{if(e.ob<=0){e.ob=s.iv;hurt(e,s.dmg,'huan',w.e?170:70)}})}}continue}
 if(k=='zhu'){if(w.t<=0){w.t=.3;const hs=new Set;for(let i=0;i<G.trail.length;i+=3)near(G.trail[i].x,G.trail[i].y,s.w*G.area,e=>{if(!hs.has(e)){hs.add(e);hurt(e,s.dmg,'zhu')}})}continue}
 if(k=='mo'&&w.e){w.a-=dt;if(w.a<=0){w.a=.4;near(G.x,G.y,135*G.area,e=>{e.ink=2.5;e.slow=Math.max(e.slow,.5);hurt(e,s.dmg*.4,'mo')})}}
 if(k=='he'&&w.e){while(G.crane.length<s.n)G.crane.push({x:G.x,y:G.y,a:R()*TAU,perm:1,s:s.size,hs:new Map,tg:null});for(const c of G.crane){c.dmg=s.dmg;c.s=s.size}continue}
 if(k=='zhi'){while(G.min.length<s.n)G.min.push({x:G.x+rnd(-40,40),y:G.y+rnd(-40,40),cd:0,ph:R()*9});G.min.length=s.n;for(const c of G.min){c.sz=s.size;c.cd-=dt;if(!c.tg||c.tg.dead||R()<dt*.6||Math.hypot(c.tg.x-G.x,c.tg.y-G.y)>300){const L=[];near(G.x,G.y,230,e=>{if(!e.seg)L.push(e)});let b=null,bd=1e9;for(let q=0;q<5&&L.length;q++){const e=pick(L),d=Math.hypot(e.x-c.x,e.y-c.y);if(d<bd){bd=d;b=e}}c.tg=b}
   const t=c.tg,tx=(t?t.x:G.x+Math.cos(c.ph)*50)-c.x,ty=(t?t.y:G.y+Math.sin(c.ph)*50)-c.y,d=Math.hypot(tx,ty)||1,stp=t?t.r+14:8;if(d>stp){const v=Math.min(d,(d>400?700:250)*dt);c.x+=tx/d*v;c.y+=ty/d*v}c.f=tx>0?1:-1;
   if(t&&d<stp+14&&c.cd<=0){c.cd=s.iv*G.cdm;c.at=.18;const rr=s.r*G.area;near(c.x,c.y,rr,e=>{hurt(e,s.dmg,'zhi',120,c.x,c.y)});G.fx1.push({k:'slash',x:c.x,y:c.y,r:rr,a:Math.atan2(ty,tx),t:.16,m:.16})}if(c.at>0)c.at-=dt}continue}
 if(k=='jing'&&w.e){w.a+=1.9*dt;const n=s.n,len=s.r*.8*G.area;G.beam={n,a:w.a,len,w:s.w*G.area};if(w.t<=0){w.t=.22;const hs=new Set;for(let i=0;i<n;i++)beam(w.a+i/n*TAU,len,s.w*G.area,s.dmg,hs)}continue}
 if(w.t>0)continue;let cd=s.cd*G.cdm;if(G.rel.shuangg&&R()<.22)cd=.12;
 if(k=='jing'){const e=nearest(G.x,G.y,380);if(!e){w.t=.12;continue}w.t=cd;const a0=Math.atan2(e.y-G.y,e.x-G.x);for(let h=0;h<s.hits;h++)G.later.push({at:G.t+h*.13,f:()=>{const hs=new Set;for(let i=0;i<s.n;i++){const a=a0+(i-(s.n-1)/2)*.42;beam(a,s.r*G.area,s.w*G.area,s.dmg,hs);G.fx1.push({k:'beam',a,len:s.r*G.area,w:s.w*G.area,t:.2,m:.2})}}});snd('zap')}
 if(k=='bao'){w.t=cd;for(let i=0;i<s.n;i++){if(G.mine.length>46)G.mine.shift();const a=R()*TAU,q=i?rnd(30,90):0;G.mine.push({x:G.x+Math.cos(a)*q,y:G.y+Math.sin(a)*q,t:7,arm:.3,r:s.r*G.area,dmg:s.dmg,e:w.e})}}
 if(k=='shuang'){const e=nearest(G.x,G.y,400);if(!e){w.t=.12;continue}w.t=cd;const L=[];near(G.x,G.y,360,o=>{L.push(o)});for(let i=0;i<s.n;i++){const o=i?pick(L)||e:e,a=Math.atan2(o.y-G.y,o.x-G.x);G.sh.push({k:'ice',x:G.x,y:G.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,r:10,sz:1,t:Math.min(.95,Math.hypot(o.x-G.x,o.y-G.y)/420+.02),pi:0,hs:new Set,go:s})}if(w.e)frost(G.x,G.y,s.r*1.7*G.area,s);snd('dart')}
 if(k=='hao'){const e=nearest(G.x,G.y,430);if(!e){w.t=.12;continue}w.t=cd;const a=Math.atan2(e.y-G.y,e.x-G.x);for(let i=0;i<s.n;i++){const b=a+(i-(s.n-1)/2)*(w.e?.12:.1);G.sh.push({k:'hao',x:G.x,y:G.y,vx:Math.cos(b)*470,vy:Math.sin(b)*470,r:8*s.size*G.area,sz:s.size*G.area,dmg:s.dmg,pi:s.pierce,t:1.2,hs:new Set})}snd('dart')}
 if(k=='lei'){const c=[];near(G.x,G.y,Math.min(460,viewR()*.8),e=>{c.push(e)});if(!c.length){w.t=.15;continue}w.t=cd;for(let i=0;i<s.n;i++){const e=pick(c),x=e.x,y=e.y,rr=s.r*G.area;G.fx1.push({k:'bolt',x,y,r:rr,t:.26,m:.26,sd:R()*99});near(x,y,rr,o=>{hurt(o,s.dmg,'lei',40,x,y)});if(w.e)G.later.push(()=>{ring(x,y,rr*1.5,GOLD,.3);near(x,y,rr*1.5,o=>{hurt(o,s.dmg*.35,'lei')})});
   let f=e,hs=new Set([e]);for(let j=0;j<s.chain;j++){const g=nearest(f.x,f.y,130,hs);if(!g)break;hs.add(g);G.fx1.push({k:'chain',x:f.x,y:f.y,x2:g.x,y2:g.y,t:.2,m:.2});hurt(g,s.dmg*.6,'lei');f=g}}snd('zap')}
 if(k=='mo'){w.t=cd;for(let i=0;i<s.n;i++){const e=i%2?null:nearest(G.x+rnd(-120,120),G.y+rnd(-120,120),260);G.pud.push({x:e?e.x:G.x+rnd(-170,170),y:e?e.y:G.y+rnd(-130,130),r:s.r*G.area,t:s.dur,m:s.dur,dmg:s.dmg*.4,slow:s.slow,iv:0,sd:R()*9})}snd('splash')}
 if(k=='he'){w.t=cd;for(let i=0;i<s.n;i++){const e=i?null:nearest(G.x,G.y,400),a=e?Math.atan2(e.y-G.y,e.x-G.x):R()*TAU;G.crane.push({x:G.x,y:G.y,a,t:0,s:s.size,dmg:s.dmg,hs:new Map})}snd('dart')}
 if(k=='yu'){w.t=cd;for(let i=0;i<s.hits;i++)G.later.push({at:G.t+i*.35,f:()=>{const rr=s.r*G.area;ring(G.x,G.y,rr,'#c8621f',.32);near(G.x,G.y,rr,e=>{hurt(e,s.dmg,'yu',210);if(s.stun&&!e.boss)e.stun=Math.max(e.stun,s.stun)});if(w.e)for(const b of G.eb)if(Math.hypot(b.x-G.x,b.y-G.y)<rr)b.dead=1;snd('wood')}})}
 if(k=='shan'){const e=nearest(G.x,G.y,s.r*G.area+60);if(!e){w.t=.1;continue}w.t=cd;const a=Math.atan2(e.y-G.y,e.x-G.x);for(const o of s.back?[0,Math.PI]:[0]){const aa=a+o,rr=s.r*G.area;G.fx1.push({k:'fan',a:aa,arc:s.arc,r:rr,t:.24,m:.24});near(G.x,G.y,rr,(e,dx,dy)=>{let q=Math.atan2(dy,dx)-aa;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<s.arc/2+.12)hurt(e,s.dmg,'shan',160)})}
   if(s.wave)for(const o of w.e?[0,1.57,3.14,4.71]:[0])G.sh.push({k:'wind',x:G.x,y:G.y,vx:Math.cos(a+o)*330,vy:Math.sin(a+o)*330,r:26*G.area,sz:G.area,dmg:s.dmg*.55,pi:99,t:.95,hs:new Set});snd('fan')}
}}
/* ---------- 每帧推进 ---------- */
function step(dt,mv){G.t+=dt;G.mv=mv;if(G.talk&&(G.talk.t-=dt)<0)G.talk=null;G.inv-=dt;G.shake=Math.max(0,G.shake-dt*30);G.flash-=dt;G.comboT-=dt;G.haste-=dt;if(G.comboT<0)G.combo=0;
 if(G.over){G.overT-=dt;return}
 const m=Math.hypot(mv.x,mv.y);if(m>.12){const k=Math.min(1,m)/m;G.x+=mv.x*k*G.speed*dt;G.y+=mv.y*k*G.speed*dt;G.fx=mv.x/m;G.fy=mv.y/m;if(Math.abs(mv.x)>.15)G.face=mv.x>0?1:-1;G.walk=(G.walk||0)+dt*11;trailStep()}
 while(G.trail.length&&G.t-G.trail[0].t>G.len/G.speed+2.5)G.trail.shift();
 if(G.t>.1&&(G.trT-=dt)<0){G.trT=.15;for(let i=0;i<G.trail.length;i+=3)near(G.trail[i].x,G.trail[i].y,9,e=>{e.slow=Math.max(e.slow,.35);e.sl=G.rel.lao?.12:.5;if(G.rel.lao&&!(e.lt>G.t)){e.lt=G.t+.4;hurt(e,5+G.lv*.8,'raw')}})}
 G.hp=Math.min(G.maxhp,G.hp+G.regen*dt);
 spawner(dt);rebuild();weapons(dt);
 for(let i=G.later.length;i--;){const l=G.later[i];if(typeof l=='function'){G.later.splice(i,1);l()}else if(l.f){if(G.t>=l.at){G.later.splice(i,1);l.f()}}else{G.later.splice(i,1);spawn(...l)}}
 // 投射物
 for(const b of G.sh){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;near(b.x,b.y,b.r,e=>{if(b.pi<0||b.hs.has(e))return;b.hs.add(e);b.pi--;if(b.go){b.t=0;b.fz=1;frost(b.x,b.y,b.go.r*G.area,b.go);return false}hurt(e,b.dmg,b.k=='wind'?'shan':b.k=='pin'?'rel':'hao',60,b.x-b.vx,b.y-b.vy);if(b.pi<0){b.t=0;return false}});if(b.go&&b.t<=0&&!b.fz)frost(b.x,b.y,b.go.r*G.area,b.go)}
 for(const q of G.mine){q.t-=dt;q.arm-=dt;if(q.arm<0&&q.t>0)near(q.x,q.y,16,()=>{q.t=0;return false});if(q.t<=0){q.dead=1;boom(q)}}G.mine=G.mine.filter(q=>!q.dead);
 if(!G.w.zhi)G.min.length=0;for(const q of G.spl)q.t-=dt;while(G.spl.length&&G.spl[0].t<0)G.spl.shift();
 G.sh=G.sh.filter(b=>b.t>0);
 for(const c of G.crane){let ax,ay,v=330;if(c.perm){if(!c.tg||c.tg.dead||R()<dt*.8||Math.hypot(c.tg.x-G.x,c.tg.y-G.y)>420){const L=[];near(G.x,G.y,330,e=>{L.push(e)});c.tg=L.length?pick(L):null}const t=c.tg||G;ax=t.x-c.x;ay=t.y-c.y;v=390;let q=Math.atan2(ay,ax)-c.a;q=Math.atan2(Math.sin(q),Math.cos(q));c.a+=clamp(q,-6*dt,6*dt)}
  else{c.t+=dt;if(c.t>.75){ax=G.x-c.x;ay=G.y-c.y;c.a=Math.atan2(ay,ax);v=420;if(Math.hypot(ax,ay)<22)c.end=1}}
  c.x+=Math.cos(c.a)*v*dt;c.y+=Math.sin(c.a)*v*dt;near(c.x,c.y,15*c.s*G.area,e=>{const l=c.hs.get(e);if(l===undefined||G.t-l>.45){c.hs.set(e,G.t);hurt(e,c.dmg,'he',50,c.x,c.y)}});if(c.hs.size>250)c.hs.clear()}
 G.crane=G.crane.filter(c=>!c.end&&(c.perm||c.t<4));if(!(G.w.he&&G.w.he.e))G.crane=G.crane.filter(c=>!c.perm);else G.crane=G.crane.filter(c=>c.perm);
 for(const p of G.pud){p.t-=dt;p.iv-=dt;if(p.iv<=0){p.iv=.4;near(p.x,p.y,p.r,e=>{if(!p.fire){e.ink=2.5;e.slow=Math.max(e.slow,.5);e.sl=p.slow}hurt(e,p.dmg,p.fire?'zhu':'mo')})}}G.pud=G.pud.filter(p=>p.t>0);
 enemies(dt);
 // 敌弹与预警
 for(const b of G.eb){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-G.x,b.y-G.y)<b.r+7){damage(b.dmg,b.w);b.dead=1}}G.eb=G.eb.filter(b=>b.t>0&&!b.dead);
 for(const q of G.tele){q.t-=dt;if(q.t<=0){if(q.f)q.f();else if(!(q.own&&(q.own.dead||q.own.stun>0))){ring(q.x,q.y,q.r,DANGER,.3);if(Math.hypot(q.x-G.x,q.y-G.y)<q.r+6)damage(q.dmg,q.w)}}}G.tele=G.tele.filter(q=>q.t>0);
 // 拾取
 for(const g of G.gem){const dx=G.x-g.x,dy=G.y-g.y,d=Math.hypot(dx,dy)||1;if(!g.p&&d<G.mag)g.p=1;if(g.p){g.s=Math.min(900,g.s+1500*dt);g.x+=dx/d*Math.min(d,g.s*dt);g.y+=dy/d*Math.min(d,g.s*dt);if(d<18){g.dead=1;gain(g.v);if(G.rel.jin&&G.sh.length<120){const e=nearest(G.x,G.y,330);if(e){const a=Math.atan2(e.y-G.y,e.x-G.x);G.sh.push({k:'pin',x:G.x,y:G.y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,r:7,sz:1,dmg:9+G.lv*1.3,pi:1,t:.7,hs:new Set})}}}}}G.gem=G.gem.filter(g=>!g.dead);
 for(const q of G.drop){q.t+=dt;const dx=G.x-q.x,dy=G.y-q.y,d=Math.hypot(dx,dy)||1;if(q.p||(d<G.mag&&q.t>.4)){q.x+=dx/d*Math.min(d,420*dt);q.y+=dy/d*Math.min(d,420*dt)}if(d<24&&q.t>.3){q.dead=1;take(q)}}G.drop=G.drop.filter(q=>!q.dead);
 for(const s of G.shr){s.t+=dt;if(!s.done)s.life-=dt}G.shr=G.shr.filter(s=>s.done?s.t<1.2:s.life>0||Math.hypot(s.x-G.x,s.y-G.y)<viewR());
 for(const f of G.fx1)f.t-=dt;G.fx1=G.fx1.filter(f=>f.t>0);if(G.fx1.length>260)G.fx1.splice(0,G.fx1.length-260);for(const n of G.num){n.t-=dt;n.y-=38*dt}G.num=G.num.filter(n=>n.t>0);
 if(!G.demo){if(G.t>=480)quest('q9');if(G.t>=960)quest('q12');if(!G.seals&&!G.tip&&G.t>14){G.tip=1;say('走到虚线那头，圈就合上了')}if(G.t>=240)quest('q1');if(G.winT>0&&(G.winT-=dt)<=0)G.pend.push({k:'win'})}}
function gain(v){G.xp+=v*G.grow;snd('gem');while(G.xp>=xpNeed(G.lv)){G.xp-=xpNeed(G.lv);G.lv++;stats();if(!G.demo&&G.lv%10==0)say('墨迹更长了');if(options().length)G.pend.push({k:'lv'});else{G.mind++;stats();G.hp=Math.min(G.maxhp,G.hp+5);G.num.push({x:G.x,y:G.y-40,v:'心得 +4%',t:1,c:BLUE});snd('lv')}}}
function take(q){if(q.k=='chest')G.pend.push({k:'chest',big:q.big});if(q.k=='peach'){G.hp=Math.min(G.maxhp,G.hp+30);snd('heal')}if(q.k=='pearl'){for(const g of G.gem)g.p=1;snd('heal')}if(q.k=='bomb'){ring(G.x,G.y,viewR(),RED,.5);for(const e of G.en)if(!e.dead&&Math.abs(e.x-G.x)<VW/2&&Math.abs(e.y-G.y)<VH/2)hurt(e,120*hpScale(G.t/60)/G.might*.5,'seal');G.eb.length=0;G.shake=10;snd('gong')}}
const ring=(x,y,r,c,t)=>G.fx1.push({k:'ring',x,y,r,c,t,m:t}),puff=(x,y,n,c)=>{for(let i=0;i<n;i++){const a=R()*TAU,v=rnd(30,130);G.fx1.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,r:rnd(2,5),t:.4,m:.4})}};
const shot=(x,y,a,v,d,w,r=7)=>{if(G.eb.length<220)G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,dmg:d,w,t:6})};
function enemies(dt){const E=G.en,px=G.x,py=G.y;
 for(let i=0;i<E.length;i++){const e=E[i];if(e.dead)continue;e.hit-=dt;e.ink-=dt;e.slow-=dt;e.ob-=dt;e.fi-=dt;e.br-=dt;e.t-=dt;
  if(e.seg){const h=e.par.hist,p=h[Math.max(0,h.length-1-e.seg*8)];if(p){e.x=p.x;e.y=p.y}}
  else{const dx=px-e.x,dy=py-e.y,d=Math.hypot(dx,dy)||1;let vx=dx/d,vy=dy/d,sp=e.sp*(e.slow>0?(e.boss?.85:(e.sl||.6)):1)*(e.bf>G.t?1.45:1);e.face=dx>0?1:-1;
   if(e.stun>0){e.stun-=dt;sp=0}
   else if(e.boss){[vx,vy,sp]=boss(e,dt,vx,vy,sp,d)}
   else if(e.life!==undefined){e.life-=dt;vx=e.vx;vy=e.vy;sp=1;if(e.life<=0)e.dead=2}
   else if(e.k=='bat'){const q=Math.sin(G.t*4+e.ph)*.8;[vx,vy]=[vx-vy*q,vy+vx*q]}
   else if(e.k=='lantern'){if(d<230){vx=-vx*.7;vy=-vy*.7}else if(d<300)sp*=.15;if(e.t<=0&&d<430){e.t=rnd(2.6,3.6);const a=Math.atan2(dy,dx);if(e.elite)for(let j=-1;j<2;j++)shot(e.x,e.y,a+j*.25,130,e.dmg,EN.lantern.n);else shot(e.x,e.y,a,130,e.dmg,EN.lantern.n)}}
   else if(e.k=='kite'){const q=e.ph>3?1:-1,w=clamp((d-200)/80,-1,1);[vx,vy]=[vx*w-vy*q*.9,vy*w+vx*q*.9];if(e.t<=0&&d<330){e.t=rnd(3,4.2);const a=Math.atan2(dy,dx);for(let j=-1;j<2;j++)shot(e.x,e.y,a+j*.3,120,e.dmg,EN.kite.n,6)}}
   else if(e.k=='spider'){if(e.st==0&&d<240&&e.t<=0&&G.tele.length>=4)e.t=.5;else if(e.st==0&&d<240&&e.t<=0){e.st=1;e.t=.75;e.tx=px;e.ty=py;G.tele.push({x:px,y:py,r:44,t:.75,m:.75,dmg:e.dmg,w:EN.spider.n,own:e})}if(e.st==1){sp=0;if(e.t<=0){e.st=2;e.t=.12;e.sx=e.x;e.sy=e.y}}else if(e.st==2){sp=0;e.x+=(e.tx-e.x)*Math.min(1,dt*22);e.y+=(e.ty-e.y)*Math.min(1,dt*22);if(e.t<=0){e.st=0;e.t=rnd(2.4,3.8)}}}
   else if(e.k=='drum'){if(d<250){vx=-vx*.6;vy=-vy*.6}else if(d<320)sp*=.1;if(e.t<=0){e.t=.5;near(e.x,e.y,170,o=>{o.bf=G.t+.7})}}
   else if(e.k=='boar'){if(e.st==0&&d<260&&e.t<=0){e.st=1;e.t=.65;e.vx=vx;e.vy=vy}if(e.st==1){sp=0;if(e.t<=0){e.st=2;e.t=.6}}else if(e.st==2){vx=e.vx;vy=e.vy;sp=390;e.face=vx>0?1:-1;if(e.t<=0){e.st=0;e.t=rnd(2.2,3.5)}}}
   else if(e.k=='fire'){if(e.st==0&&d<64){e.st=1;const o=e;G.tele.push({x:e.x,y:e.y,r:62,t:.7,m:.7,f:()=>{if(o.dead)return;o.dead=2;puff(o.x,o.y,8,'#7a78ee');ring(o.x,o.y,62,DANGER,.3);if(Math.hypot(o.x-G.x,o.y-G.y)<68)damage(o.dmg,EN.fire.n)}})}if(e.st==1)sp=0}
   if(e.afx=='spit'&&(e.sp2=(e.sp2||2)-dt)<0&&d<420){e.sp2=2.8;for(let i=0;i<8;i++)shot(e.x,e.y,i/8*TAU+e.ph,110,e.dmg*.6,'吐珠精怪',6)}e.x+=(vx*sp+e.kx)*dt;e.y+=(vy*sp+e.ky)*dt;const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f;
   // 互相推开
   if(!e.boss){let c=0;for(let j=head[key(e.x,e.y)];j>=0&&c<7;j=nxt[j]){const o=E[j];if(o===e||!o||o.dead||o.seg)continue;c++;const ox=e.x-o.x,oy=e.y-o.y,q=(e.r+o.r)*.85,w=ox*ox+oy*oy;if(w<q*q&&w>.01){const z=Math.sqrt(w),k=(q-z)/z*.22;e.x+=ox*k;e.y+=oy*k}}}
   if(e.boss&&e.k=='dragon'){e.hist.push({x:e.x,y:e.y});if(e.hist.length>140)e.hist.shift()}}
  if(!(e.stun>0&&!e.seg)){const dx=px-e.x,dy=py-e.y,q=e.r*.8+7;if(dx*dx+dy*dy<q*q)damage(e.dmg,(e.boss||EN[e.k]||BOSS.dragon).n)}}
 G.en=E.filter(e=>!e.dead)}
function boss(e,dt,vx,vy,sp,d){const w=e.boss.n,D=e.dmg*.8,rage=e.hp<e.mhp*.5;
 if(d>viewR()*1.5){[e.x,e.y]=ringPos(-40);if(e.hist)e.hist.length=0}
 if(e.k=='eye'){if(e.t<=0){e.mode=(e.mode+1)%3;e.t=rage?2.1:2.8;const a=Math.atan2(vy,vx);if(e.mode==0){const n=rage?20:14;for(let i=0;i<n;i++)shot(e.x,e.y,i/n*TAU+R(),105,D,w)}if(e.mode==1)for(let k=0;k<3;k++)G.later.push({at:G.t+k*.28,f:()=>{if(!e.dead&&e.stun<=0)for(let j=-1;j<2;j++)shot(e.x,e.y,Math.atan2(G.y-e.y,G.x-e.x)+j*.22,170,D,w)}});if(e.mode==2)for(let i=0;i<5;i++)G.later.push(['bat',e.x+rnd(-50,50),e.y+rnd(-50,50)])}return[vx,vy,sp]}
 if(e.k=='tiger'){if(e.mode==0&&e.t<=0){e.mode=R()<.62?1:3;e.t=.75;e.vx=vx;e.vy=vy;e.c=rage?3:2;if(e.mode==3){e.t=.9;G.tele.push({x:e.x,y:e.y,r:170,t:.9,m:.9,dmg:e.dmg,w})}}
  if(e.mode==1){e.vx=vx;e.vy=vy;if(e.t<=0){e.mode=2;e.t=.55}return[0,0,0]}
  if(e.mode==2){e.face=e.vx>0?1:-1;if(e.t<=0){if(--e.c>0){e.mode=1;e.t=.5}else{e.mode=0;e.t=rnd(1.6,2.4)}}return[e.vx,e.vy,560]}
  if(e.mode==3){if(e.t<=0){e.mode=0;e.t=1.8;G.shake=8;const n=16;for(let i=0;i<n;i++)shot(e.x,e.y,i/n*TAU,150,D,w)}return[0,0,0]}return[vx,vy,sp]}
 // 墨龙：盘绕、掠过、吐珠
 e.ang+=dt*.7;if(e.t<=0){e.mode=(e.mode+1)%3;e.t=e.mode==1?2.2:3.2;if(e.mode==1){e.vx=vx;e.vy=vy}if(e.mode==2)for(let k=0;k<(rage?16:10);k++)G.later.push({at:G.t+k*.16,f:()=>{if(!e.dead&&e.stun<=0)shot(e.x,e.y,Math.atan2(G.y-e.y,G.x-e.x)+Math.sin(k)*.5,190,D,w,8)}});if(rage&&e.mode==0)for(let i=0;i<5;i++)G.tele.push({x:G.x+rnd(-150,150),y:G.y+rnd(-150,150),r:60,t:1+i*.15,m:1+i*.15,dmg:e.dmg,w})}
 let tx,ty,s=sp;if(e.mode==1){tx=vx;ty=vy;s=250}else{const q=200,gx=G.x+Math.cos(e.ang)*q-e.x,gy=G.y+Math.sin(e.ang)*q-e.y,l=Math.hypot(gx,gy)||1;tx=gx/l;ty=gy/l}
 let a=Math.atan2(ty,tx),h=e.hd===undefined?a:e.hd,q=Math.atan2(Math.sin(a-h),Math.cos(a-h));e.hd=h+clamp(q,-2.3*dt,2.3*dt);e.face=Math.cos(e.hd)>0?1:-1;return[Math.cos(e.hd),Math.sin(e.hd),s]}
/* ---------- 升级选项 ---------- */
const MAXW=8,MAXP=5,SW=4,SP=6;
function options(){const L=[],nw=Object.keys(G.w).length,np=Object.keys(G.p).length;
 for(const k in WP){if(G.ban[k])continue;const w=G.w[k];if(w){if(w.l<MAXW)L.push({k,ty:'w',w:2})}else if(nw<slotW())L.push({k,ty:'w',w:G.p[WP[k].pair]?1.5:1})}
 for(const k in PS){if(G.ban[k])continue;const l=G.p[k]||0,own=Object.keys(G.w).some(q=>WP[q].pair==k);if(l){if(l<MAXP)L.push({k,ty:'p',w:1.3})}else if(np<SP)L.push({k,ty:'p',w:own?1.5:.8})}
 return L}
function draw(n){const L=options(),o=[];while(o.length<n&&L.length){let s=0;for(const q of L)s+=q.w;s*=R();let i=0;while(i<L.length-1&&(s-=L[i].w)>0)i++;o.push(L.splice(i,1)[0])}
 if(!o.length)o.push({k:'mind',ty:'x'},{k:'heart',ty:'x'});return o}
function apply(o){if(o.ty=='x'){if(o.k=='mind'){G.mind++;stats()}else G.hp=Math.min(G.maxhp,G.hp+40);return}
 if(o.ty=='w'){if(!G.w[o.k])addW(o.k);else{const w=G.w[o.k];w.l++;if(w.l==4&&!w.b)G.pend.unshift({k:'br',w:o.k})}}else G.p[o.k]=(G.p[o.k]||0)+1;stats()}
const talk=k=>{if(!G||G.demo||(G.tk0||{})[k]>G.t)return;(G.tk0=G.tk0||{})[k]=G.t+(k=='seal'?45:k=='low'?40:20);G.talk={s:HLOOK[G.hero].say[k],t:2.4}};
const evoReady=()=>G.t<EVOT?[]:Object.keys(G.w).filter(k=>G.w[k].l>=MAXW&&!G.w[k].e&&G.p[WP[k].pair]);
function openChest(big){const r=[];G.chests++;if(G.chests>=8)quest('q10');const ev=evoReady();if(ev.length){const k=ev[0];G.w[k].e=true;G.evos++;talk('evo');if(G.evos>=2)quest('q5');r.push({k,ty:'e'});stats()}
 let n=big?3:G.chests==1?3:R()<.06*G.luck?5:R()<.22*G.luck?3:1;if(ev.length)n=Math.max(0,n-1);
 for(let i=0;i<n;i++){const L=options().filter(o=>o.ty=='w'?G.w[o.k]:G.p[o.k]);const o=L.length?pick(L):{k:'mind',ty:'x'};apply(o);r.push(o)}return r}
const relDraw=()=>{const L=Object.keys(RL).filter(k=>!G.rel[k]&&!(k=='kong'&&Object.keys(G.w).length>=slotW())),o=[];while(o.length<3&&L.length)o.push(L.splice(R()*L.length|0,1)[0]);return o};
function takeRel(k){G.rel[k]=1;G.relN++;stats()}
/* 断点续玩：只存构筑和进度，怪潮按时间重新刷 */
const KEEP=['hero','diff','t','lv','xp','kills','seals','maxSeal','shrines','evos','curse','w','p','rel','relN','rl0','ban','rr','bn','doll','chests','bi','el','ev','mind','dmgBy','won','nb','nbi','taken','tk'];
function snapRun(){const o={hp:G.hp};for(const k of KEEP)o[k]=G[k];o.ban={...G.ban};if(G.boss&&!G.won)o.bi--;o.rq=G.pend.filter(q=>q.k=='rel').length;return JSON.parse(JSON.stringify(o))}
function loadRun(o){newGame(o.hero,o.diff,false);G.pend.length=0;for(const k of KEEP)if(o[k]!==undefined)G[k]=o[k];stats();G.hp=Math.min(G.maxhp,o.hp);G.inv=2;G.tip=1;for(let i=0;i<(o.rq||0);i++)G.pend.push({k:'rel'})}
const quest=q=>{if(G.demo||SAVE.q[q])return;SAVE.q[q]=1;save();const z=QUEST.find(a=>a[0]==q);G.got=(G.got||[]).concat(z[2]);say('委托完成，解锁'+z[2])};
/* ---------- 自动走位（主菜单演示与平衡测试共用） ---------- */
function bot(){let bx=0,by=0,bs=-1e9;const E=[];near(G.x,G.y,210,e=>{E.push(e)});const c=G.drop.find(q=>q.k=='chest')||G.drop[0]||G.shr.find(s=>!s.done&&s.k!='demon'),pa=Math.atan2(G.fy,G.fx),bo=G.boss,T=G.trail;let cl=null,cd=1e9;if(T.length>10){const L=T[T.length-1].d;for(let i=0;i<T.length;i+=2){if(L-T[i].d<430)break;const d=Math.hypot(T[i].x-G.x,T[i].y-G.y);if(d<cd){cd=d;cl=T[i]}}}if(cd>230||cd<5)cl=null;
 for(let i=0;i<20;i++){const a=i/20*TAU,ux=Math.cos(a),uy=Math.sin(a);let s=0;for(const q of[35,75,120]){const x=G.x+ux*q,y=G.y+uy*q;for(const e of E){const d=Math.hypot(e.x-x,e.y-y)-e.r;if(d<40)s-=(40-d)*(q<50?2:q<100?1:.5)*(e.stun>0?.3:1)}for(const t of G.tele)if(t.r&&Math.hypot(t.x-x,t.y-y)<t.r+12)s-=60}
  for(const b of G.eb){const rx=b.x-G.x,ry=b.y-G.y,wx=b.vx-ux*G.speed,wy=b.vy-uy*G.speed,tt=clamp(-(rx*wx+ry*wy)/(wx*wx+wy*wy+1),0,.9),d=Math.hypot(rx+wx*tt,ry+wy*tt);if(d<34)s-=(34-d)*4*(1.1-tt)}
  let q=a-pa;q=Math.atan2(Math.sin(q),Math.cos(q));s-=Math.abs(q-.3)*14; // 惯性加一点左转，自然成圈
  if(cl)s+=((cl.x-G.x)*ux+(cl.y-G.y)*uy)/(cd||1)*24;
  if(c){const l=Math.hypot(c.x-G.x,c.y-G.y)||1;s+=((c.x-G.x)*ux+(c.y-G.y)*uy)/l*26}
  else{let gx=0,gy=0;for(let j=0;j<G.gem.length;j+=3){const g=G.gem[j],l=Math.hypot(g.x-G.x,g.y-G.y)+30;if(l<330){gx+=(g.x-G.x)/l/l*g.v;gy+=(g.y-G.y)/l/l*g.v}}const l=Math.hypot(gx,gy);if(l)s+=(gx*ux+gy*uy)/l*13}
  if(bo){const l=Math.hypot(bo.x-G.x,bo.y-G.y);if(l>230)s+=((bo.x-G.x)*ux+(bo.y-G.y)*uy)/l*12}
  if(s>bs){bs=s;bx=ux;by=uy}}return{x:bx,y:by}}
function botPick(o){const sc=q=>q.ty=='w'?(G.w[q.k]?6+G.w[q.k].l*.4:Object.keys(G.w).length<3?7:4):q.ty=='p'?(Object.keys(G.w).some(w=>WP[w].pair==q.k)?(G.p[q.k]?4:6.5):G.p[q.k]?3.5:2):1;return o.slice().sort((a,b)=>sc(b)-sc(a))[0]}
function botPend(){while(G.pend.length){const q=G.pend.shift();if(q.k=='lv')apply(botPick(draw(3)));else if(q.k=='br')G.w[q.w].b=R()<.5?'A':'B';else if(q.k=='chest')openChest(q.big);else if(q.k=='rel'){const o=relDraw();if(o.length)takeRel(pick(o))}stats()}}

function bot2(){const m=bot(),r=118,w=G.speed/r;G.ba=(G.ba||0)+w*4/60;let dg=0;near(G.x,G.y,34,e=>{if(!(e.stun>0))dg++});for(const b of G.eb)if(Math.hypot(b.x+b.vx*.3-G.x,b.y+b.vy*.3-G.y)<55)dg++;for(const t of G.tele)if(t.r&&Math.hypot(t.x-G.x,t.y-G.y)<t.r+40)dg+=2;const k=Math.min(1,dg*.6);const x=Math.cos(G.ba)*(1-k)+m.x*k,y=Math.sin(G.ba)*(1-k)+m.y*k,l=Math.hypot(x,y)||1;if(k>.7)G.ba=Math.atan2(m.y,m.x);return{x:x/l,y:y/l}}
