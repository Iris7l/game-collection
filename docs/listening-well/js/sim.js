// 井下模拟：不依赖画面，可在 node 中运行。状态 S 全是普通数据，直接存档。
import {COLS,ROWS,SH,RES,SK,SKK,TRAITS,CAST,START,ROOMS,TECH,LAWS,ITEMS,RELICS,PAGES} from './data.js';
import {EVENTS,SITES,ARRIVE} from './events.js';
export let S=null;
export const MODE={kind:{n:'慈心',pt:.6,gap:1.3,adapt:.6,start:1.35},steady:{n:'稳当',pt:1,gap:1,adapt:1,start:1},wild:{n:'顽劣',pt:1.35,gap:.72,adapt:1.2,start:.85}};
const clamp=(v,a=0,b=100)=>v<a?a:v>b?b:v;
export function rnd(){let t=S.seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
export const pick=a=>a[Math.floor(rnd()*a.length)];export function ri(a,b){return a+Math.floor(rnd()*(b-a+1))}
export function chance(p){return rnd()<p}
export const day=()=>Math.floor(S.t/24)+1,hour=()=>S.t%24;
export const alive=()=>S.people.filter(p=>!p.dead&&!p.gone),home=()=>alive().filter(p=>!p.away),P=id=>S.people.find(p=>p.id===id),kid=p=>p.age<16;
export const has=(p,t)=>p.tr.includes(t),tv=(p,k,d=1)=>p.tr.reduce((v,t)=>TRAITS[t][k]!==undefined?v*TRAITS[t][k]:v,d);
export const law=k=>!!S.laws[k],tech=k=>!!S.tech[k];
export const rooms=k=>S.rooms.filter(r=>r.k===k&&r.done),room=id=>S.rooms.find(r=>r.id===id);
export const outq=[],errs={n:0,last:null};const emit=(k,o={})=>{if(outq.length<400)outq.push({k,...o})};
export const toast=(text,cls='',o={})=>emit('toast',{text,cls,...o}),sfx=n=>emit('sfx',{n});
export const cap=k=>{let c=RES[k][2];for(const r of S.rooms)if(r.done&&ROOMS[r.k].cap?.[k])c+=ROOMS[r.k].cap[k];if((k==='food'||k==='meal')&&tech('smoke'))c*=1.4;return Math.round(c)};
export function add(k,n,src){const o=S.res[k];S.res[k]=clamp(o+n,0,Math.max(cap(k),o));const d=S.res[k]-o;const f=S.flow[k]||=[0,0];if(d>0)f[0]+=d;else f[1]-=d;if(n<0&&src)S.use[src]=(S.use[src]||0)-n;return d}
export const can=c=>Object.entries(c).every(([k,v])=>S.res[k]>=v-1e-6);
export const pay=c=>{if(!can(c))return false;for(const k in c)add(k,-c[k]);return true};
export function hope(n,why){if(n>0)n*=clamp((112-S.hope)/62,.2,1);if(n<0&&S.storm?.on&&law('vigil'))n*=.3;S.hope=clamp(S.hope+n,law('proph')?30:0,100);if(why&&Math.abs(n)>=1)emit('meter',{m:'hope',n,why})}
export function disc(n,why){if(n>0&&law('oath'))n=0;S.disc=clamp(S.disc+n);if(why&&Math.abs(n)>=1)emit('meter',{m:'disc',n,why})}
export function mood(p,k,n,v,h){if(p==='all')return home().forEach(q=>mood(q,k,n,v,h));if(v<0)v*=tv(p,'calm');const e=p.th.find(t=>t.k===k);if(e){e.t=S.t+h;e.v=v;e.n=n}else p.th.push({k,n,v,t:S.t+h})}
export function chron(text,o={}){S.chron.push({d:day(),h:Math.floor(hour()),text,m:o.mural??null,p:o.p||null,big:o.big?1:0});if(o.mural!=null&&!S.scenes.some(s=>s.m===o.mural))S.scenes.push({m:o.mural,text,d:day()});emit('chron',{text})}
export function bio(p,text){p.log.push({d:day(),text});if(p.log.length>40)p.log.splice(1,1)}
export function relv(a,b){return S.rel[a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id]||0}
export function rel(a,b,n){if(a===b)return;const k=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id,o=S.rel[k]||0;S.rel[k]=clamp(o+n,-100,100);if(o<40&&S.rel[k]>=40){bio(a,`和${b.n}成了朋友。`);bio(b,`和${a.n}成了朋友。`)}if(o>-40&&S.rel[k]<=-40){bio(a,`和${b.n}结下了梁子。`);bio(b,`和${a.n}结下了梁子。`)}}
// ---------- 新局 ----------
export function mkPerson(id,o={}){const c=CAST[id],hp=100*Math.min(1.3,tv(c,'hp'));const p={id,n:c.n,age:c.age,sex:c.sex,job:c.job,body:c.body,tint:c.tint||null,ph:c.h||1,tr:[...c.tr],sk:{...c.sk},xp:{},pas:c.pas,r:0,x:SH-1+rnd()*2,yy:0,food:75,wet:85,rest:85,fun:60,warm:80,hp,mhp:hp,mood:55,th:[],ill:null,inj:0,eq:{},log:[{d:day(),text:c.bio}],act:null,post:null,brk:null,duty:c.sk.fight>=5&&c.age>=18,lover:null,face:1,join:S.t,done:{},preg:c.preg?S.t+24*ri(13,17):0,...o};for(const t of p.tr)if(TRAITS[t].sk)for(const k in TRAITS[t].sk)p.sk[k]=Math.min(10,p.sk[k]+TRAITS[t].sk[k]);return p}
export function newGame(o={}){S={v:3,seed:(o.seed??Math.random()*1e9)|0,mode:o.mode||'steady',t:7,hope:52,disc:14,res:{},flow:{},use:{},last:{},cells:[],rooms:[],people:[],rel:{},laws:{},lawT:0,tech:{},rs:null,rp:{},craft:[],items:{},relics:[],pages:0,pageQ:[],chron:[],scenes:[],painted:[],air:Array(ROWS).fill(92),storm:null,nstorm:0,forecast:null,ev:null,evq:[],evd:{},flags:{},enemies:[],alarm:false,exp:[],sites:{},goal:0,tell:{big:24*9.5,small:24*2.2,adapt:0,good:24*3},dead:0,maxp:0,rid:1,eid:1,over:null,gate:true,overtime:false,stat:{dug:0,meals:0,born:0,raids:0,storms:0,made:0},wish:[],arrive:[],nextArr:24*4.2,joinQ:[]};
 const M=MODE[S.mode].start;for(const[k,v]of Object.entries({water:46,food:44,meal:14,coal:52,stone:44,wood:62,iron:24,med:8}))S.res[k]=Math.round(Math.min(RES[k][2],v*M));
 for(let r=0;r<ROWS;r++){S.cells.push([]);for(let c=0;c<COLS;c++)S.cells[r].push({k:c===SH?'solid':'rock',f:null,hard:c===SH?11+r*1.25:5.5+r*1,dig:0,mark:0,hint:0,rid:0,y:1})}
 const put=(r,c,f,y=1,w=1)=>{for(let i=0;i<w;i++){const q=S.cells[r]?.[c+i];if(q){q.f=f;q.y=y}}};
 put(2,4,'vein',1,2);const flip=chance(.5),X=c=>flip?12-c:c,PV=(r,c,y)=>put(r,flip?11-c:c,'vein',y,2);PV(3,9,.9);PV(4,1,1.25);PV(6,8,1.4);PV(7,2,1.7);
 const free=(a,b)=>{for(let i=0;i<60;i++){const r=ri(a,b),c=ri(0,12);if(c!==SH&&!S.cells[r][c].f&&!(r<3&&c>3&&c<9))return S.cells[r][c]}return null};
 const F=(f,n,a,b,y)=>{for(let i=0;i<n;i++){const q=free(a,b);if(q){q.f=f;q.y=y||1}}};
 for(const[r]of[[1],[2],[3],[3],[4],[5],[5],[6],[7],[7],[8],[8]]){const q=free(r,r);if(q)q.f='page'}
 for(const r of[4,5,6,7]){const q=free(r,Math.min(8,r+1));if(q)q.f='relic'}
 F('coal',4,1,3);F('coal',7,3,8,1.6);F('iron',3,1,3);F('iron',6,3,8,1.5);F('sand',2,1,2);F('sand',5,3,7);F('old',2,1,3);F('old',4,4,8,1.5);F('nest',4,5,8);
 for(let r=0;r<3;r++){S.cells[r][SH].k='shaft'}
 const st=(k,r,c)=>{const R=mkRoom(k,r,c);R.done=1;R.prog=1;return R};st('gate',0,4);st('bunk',0,7);st('kitchen',1,4);st('store',1,7);st('well',2,4);
 for(const id of START)S.people.push(mkPerson(id,{}));S.people.forEach((p,i)=>{p.r=i%2;p.x=SH+.5+(i-3.5)*.42});
 rel(P('dig'),P('boy'),45);rel(P('boss'),P('gra'),42);rel(P('she'),P('boy'),30);rel(P('sur'),P('dig'),-18);rel(P('por'),P('gra'),32);
 assign('gra',rooms('kitchen')[0].id);assign('dig',rooms('well')[0].id);
 S.maxp=8;reveal();chron('一行八人躲进听风井。上头的风刮了一整夜，天亮的时候，入口已经埋掉了一半。',{mural:0,big:1});S.pageQ=[];return S}
export function load(j){S=j;outq.length=0;if(!S.enemies.length)S.alarm=false;S.people.forEach(p=>{if(p.act?.k==='stand')p.act=null});return S}
export const pump=()=>next();
export const save=()=>JSON.stringify(S);
export function mkRoom(k,r,c){const d=ROOMS[k],R={id:S.rid++,k,r,c,w:d.w,done:0,prog:0,need:0,slots:Array(d.slots||0).fill(null),sand:0,temp:16,on:1,fire:0,p:0,work:0};if(k==='well'){R.y=(S.cells[r][c].y+S.cells[r][c+1].y)/2;R.wear=1}if(k==='relic'){R.rel=null;R.q=50}if(k==='mural'){R.scene=null}if(k==='tomb')R.g=[];if(k==='goat')R.n=3;S.rooms.push(R);for(let i=0;i<d.w;i++){S.cells[r][c+i].rid=R.id;S.cells[r][c+i].k='room'}return R}
export function reveal(){for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const q=S.cells[r][c];if(q.k==='rock'){const n=[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>open(r+a,c+b)&&(a===0||c+b===SH||1));if(n)q.hint=1}}}
export const open=(r,c)=>{const q=S.cells[r]?.[c];return !!q&&(q.k==='open'||q.k==='room'||q.k==='shaft')};
export const depth=()=>{let d=0;while(d<ROWS&&S.cells[d][SH].k==='shaft')d++;return d};
const reach=(r,c)=>{if(r>=depth())return false;const s=c<SH?1:-1;for(let i=c+s;i!==SH;i+=s)if(!open(r,i))return false;return true};
// ---------- 指令 ----------
export function markDig(r,c){const q=S.cells[r]?.[c];if(!q)return'';if(c===SH){if(q.k!=='solid')return'';if(r!==depth())return'竖井要一层一层往下挖';if(q.mark){q.mark=0;add('wood',4);return'ok'}if(!pay({wood:4}))return'支护竖井需要四份木料';q.mark=1;return'ok'}if(q.k!=='rock')return'';if(q.mark){q.mark=0;return'ok'}if(r>=depth())return'竖井还没有挖到这一层';if(!chain(r,c))return'得从竖井边上一格一格挖过去';q.mark=1;return'ok'}
const chain=(r,c)=>{const s=c<SH?1:-1;for(let i=c+s;i!==SH;i+=s){const q=S.cells[r][i];if(!open(r,i)&&!q.mark)return false}return true};
export function canBuild(k,r,c){const d=ROOMS[k];if(d.tech&&!tech(d.tech))return'还没有掌握相应的技艺';if(!(r>=0))return'洞室要建在地面以下';if(r>=depth())return'竖井还没有挖到这一层';if(c<0||c+d.w>COLS)return'放不下';for(let i=0;i<d.w;i++){const q=S.cells[r][c+i];if(c+i===SH)return'竖井要留出来';if(q.k==='room')return'这里已经有洞室了';if(d.vein&&!(q.f==='vein'))return'水井房要建在水脉上'}
 const a=c<SH?c+d.w-1:c;if(!open(r,a)&&!chain(r,a))return'要和已经挖通的地方相连';if(!can(d.cost))return'材料不够';return''}
export function build(k,r,c){const e=canBuild(k,r,c);if(e)return e;const d=ROOMS[k];pay(d.cost);const R={need:0};let dig=0;const cs=[];for(let i=0;i<d.w;i++){const q=S.cells[r][c+i];cs.push({k:q.k,f:q.f,hard:q.hard-q.dig});if(q.k==='rock')dig+=q.hard-q.dig}const Z=mkRoom(k,r,c);Z.need=dig+Object.values(d.cost).reduce((a,b)=>a+b,0)*.22+5;Z.digs=cs.filter(x=>x.k==='rock').map(x=>x.f);Z.cells=cs.map(x=>({k:x.k,f:x.f}));sfx('place');return'ok'}
export function demolish(id){const R=room(id);if(!R||ROOMS[R.k].fix)return'';if(R.done&&R.k==='kitchen'&&rooms('kitchen').length<2)return'只剩这一间灶房，拆了便没有地方做饭';const d=ROOMS[R.k];for(const k in d.cost)add(k,Math.floor(d.cost[k]*(R.done?.5:1)));if(R.rel)S.relics.push(R.rel);for(const s of R.slots)if(s)unassign(s);for(let i=0;i<R.w;i++){const q=S.cells[R.r][R.c+i];q.rid=0;const o=R.cells?.[i];if(!R.done&&o&&o.k==='rock'&&R.prog<.5){q.k='rock'}else{q.k='open';if(q.f!=='vein')q.f=null}}S.rooms=S.rooms.filter(x=>x!==R);home().forEach(p=>{if(p.act?.rid===id)p.act=null});return'ok'}
export function assign(pid,rid,slot){const p=P(pid),R=room(rid);if(!p||!R||p.away||!R.slots.length)return'';if(kid(p)&&!law('kids')&&R.k!=='school')return`${p.n}还是个孩子`;if(kid(p)&&law('nokids'))return'立过规矩，孩子不下力';unassign(pid);let i=slot??R.slots.indexOf(null);if(i<0)i=0;if(R.slots[i])unassign(R.slots[i]);R.slots[i]=pid;p.post=rid;p.act=null;return'ok'}
export function unassign(pid){for(const R of S.rooms)R.slots=R.slots.map(x=>x===pid?null:x);const p=P(pid);if(p){p.post=null;if(p.act?.k==='work')p.act=null}}
export function autoAssign(){const lowW=S.res.water<Math.max(30,home().length*4.5),lowF=S.res.food+S.res.meal<home().length*6,sickn=home().some(p=>p.ill||p.inj>35);const pr=[...(lowW?['well','well2']:[]),...(sickn?['clinic']:[]),'kitchen','well',...(lowF?['mush','mush2','garden']:[]),'mush','study','clinic','gate','garden','goat','bellows','shop','guard','mural','school','radio','relic'];const crew=Math.max(1,Math.round(home().length*.3));const pool=home().filter(p=>!kid(p)&&!p.ill&&p.inj<30);S.rooms.forEach(R=>R.slots.fill(null));home().forEach(p=>p.post=null);const take=(R,i)=>{const sk=ROOMS[R.k].sk;let b=null,bv=-1;for(const p of pool)if(!p.post){const v=p.sk[sk]+(p.pas.includes(sk)?2:0)-Math.max(...SKK.filter(k=>k!==sk).map(k=>p.sk[k]))*.35+(R.k==='relic'?(p.tr.some(t=>RELICS[R.rel]?.pref.includes(t))?4:-2):0);if(v>bv){bv=v;b=p}}if(b){R.slots[i]=b.id;b.post=R.id}};
 for(let rd=0;rd<2;rd++)for(const kk of pr)for(const R of rooms(kk.replace('2',''))){const k=R.k;const round=kk.endsWith('2')?1:rd;if(round>=R.slots.length||R.slots[round])continue;if(k==='bellows'&&!(S.storm?.on||S.air.some((a,i)=>i<depth()&&a<55)))continue;if(k==='relic'&&!R.rel)continue;if(k==='study'&&!S.rs)continue;if(k==='shop'&&!S.craft.length)continue;if(k==='gate'&&(S.storm?.on))continue;if(pool.filter(p=>!p.post).length<=crew)return;take(R,round)}}
export function enact(k){const L=LAWS[k];if(!canLaw(k))return false;S.laws[k]=S.t;S.lawT=S.t+36;if(L.hope)hope(L.hope,L.n);if(L.disc)disc(L.disc,L.n);chron(`井规新添一条：${L.n}。`,{big:1});sfx('law');for(const p of home()){const m={kids:-9,ash:-12,ration:-4,lash:-6,oath:-10,share:5,nokids:6,bury:5,light:6,proph:0}[k];if(m)mood(p,'law_'+k,m>0?`赞成“${L.n}”`:`“${L.n}”让人不痛快`,m,48);if(k==='proph'){if(has(p,'doubt'))mood(p,'law_proph','不肯听一根管子的话',-22,999);else if(has(p,'pious'))mood(p,'law_proph','终于有人听见了',15,999)}}return true}
export function canLaw(k){const L=LAWS[k];if(S.laws[k]||S.t<S.lawT)return false;if(L.not&&S.laws[L.not])return false;if(L.req&&!S.laws[L.req])return false;if(L.day&&day()<L.day)return false;return true}
export function research(k){if(S.tech[k])return;const T=TECH[k];if(T.req&&!tech(T.req))return;if(T.page&&S.pages<T.page)return;S.rs=k}
export function queue(k){const I=ITEMS[k];if(I.tech&&!tech(I.tech))return'还不会打造';if(!pay(I.cost))return'材料不够';S.craft.push({k,w:0});return'ok'}
export function unqueue(i){const q=S.craft.splice(i,1)[0];if(q)for(const k in ITEMS[q.k].cost)add(k,ITEMS[q.k].cost[k])}
export function equip(pid,k){const p=P(pid),s=ITEMS[k].s;if(!(S.items[k]>0)||!p)return;if(p.eq[s])S.items[p.eq[s]]=(S.items[p.eq[s]]||0)+1;S.items[k]--;p.eq[s]=k}
export function unequip(pid,s){const p=P(pid);if(p?.eq[s]){S.items[p.eq[s]]=(S.items[p.eq[s]]||0)+1;delete p.eq[s]}}
// 敲钟：有敌人时在“迎敌”和“避让”之间切换；太平时召集众人歇工三个钟头，到点自行散去，绝不会把人留在原地
export function ringBell(){const H=home(),free=()=>H.forEach(p=>{if(!p.brk&&!p.trap&&!['sleep','heal','douse'].includes(p.act?.k)){p.act=null;p.nt=0}});
 if(S.enemies.length){S.alarm=!S.alarm;sfx('bell');H.forEach(p=>{if(!p.brk&&!p.trap){p.act=null;p.nt=0}});toast(S.alarm?'钟响了，护井队上前迎敌':'钟声急促，众人都往底下避让',S.alarm?'good':'bad');return'ok'}
 if(S.rally>S.t){rallyEnd(1);return'ok'}
 if(S.rooms.some(R=>R.fire>0))return'正在救火，眼下不能歇工';
 if(nightT(hour()))return'众人都睡下了，天亮以后再敲吧';
 if(S.bellT>S.t)return'今天已经歇过工了，明天再敲';
 S.rally=S.t+3;S.bellT=S.t+20;sfx('bell');free();toast('钟响了，众人放下手里的活，聚到一处歇一会儿','good');return'ok'}
function rallyEnd(early){S.rally=0;home().forEach(p=>{if(p.act?.k==='gather'){if(!early)mood(p,'bellrest','钟响歇工，在一处说了会儿话',6,30);p.act=null;p.nt=0}});if(!early)toast('歇够了，众人各自回去干活','good');else toast('钟又响了一声，众人回去干活')}
export function depart(site,ids){const s=SITES[site],q=ids.map(P);if(S.storm?.on)return'黑风还在刮，谁也出不去';const c={water:Math.ceil(ids.length*2*s.d),meal:Math.ceil(ids.length*1.5*s.d)};if(!pay(c))return'水和干粮不够';ids.forEach(i=>{const post=P(i).post;unassign(i);const p=P(i);p.back=post;p.away=1;p.act=null});S.exp.push({id:S.eid++,site,ppl:ids,ph:'go',t:S.t,end:S.t+s.d*24*(q.some(p=>p.id==='bat')?.4:.5),loot:{}});chron(`${q.map(p=>p.n).join('、')}出发去了${s.n}。`);q.forEach(p=>bio(p,`去了一趟${s.n}。`));sfx('gate');return'ok'}
// ---------- 事件 ----------
export function fire(id,ctx={}){S.evq.push({id,ctx});next()}
function next(){if(S.ev||!S.evq.length)return;const e=S.evq.shift(),E=EVENTS[e.id];let c=null;try{c=E.init?E.init(e.ctx||{}):e.ctx||{}}catch(x){errs.n++;errs.last=x}if(c===null)return next();const f=v=>typeof v==='function'?v(c):v;S.evd[e.id]=S.t;S.ev={id:e.id,ctx:c,title:f(E.t),text:f(E.x),img:E.img,who:c.p||null,ch:E.ch.map((h,i)=>({i,n:f(h.n),d:h.d?f(h.d):'',cost:h.cost?f(h.cost):null,ok:h.if?!!h.if(c):true,why:h.why?f(h.why):''})).filter(h=>h.ok||h.why)};if(!S.ev.ch.some(h=>h.ok&&(!h.cost||can(h.cost))))S.ev.ch.push({i:-1,n:'眼下什么也拿不出来，只好作罢',d:'',cost:null,ok:true,why:''});emit('event',{})}
export function choose(i){const e=S.ev;if(!e)return'';if(i===-1){S.ev=null;next();return''}const h=EVENTS[e.id].ch[i];const cost=h.cost?(typeof h.cost==='function'?h.cost(e.ctx):h.cost):null;if(h.if&&!h.if(e.ctx))return'';if(cost&&!pay(cost))return'';S.ev=null;let r='';try{r=h.do?h.do(e.ctx):''}catch(x){errs.n++;errs.last=x}next();return r||''}
// ---------- 移动 ----------
const spd=p=>{let s=5.2*(p.inj>50?.55:1)*(p.age>60?.85:kid(p)?1.05:1)*(p.brk?.k==='hide'?1.2:1);const R=roomAt(p.r,p.x);if(R&&R.sand>40)s*=.55;return s};
export const roomAt=(r,x)=>{const q=S.cells[r]?.[Math.floor(x)];return q&&q.k==='room'?room(q.rid):null};
function go(p,r,x,dt){ // 返回是否到达；p.yy 为竖向实数层
 if(p.climb){const d=r-p.yy,v=(tech('lift')?7:3.4)*dt;if(Math.abs(d)<=v){p.yy=r;p.r=r;p.climb=0}else{p.yy+=Math.sign(d)*v;p.r=Math.round(p.yy);if(p.r>=0&&p.r<ROWS);}p.mv=2;return false}
 if(p.r!==r||Math.abs(p.yy-p.r)>.01){const d=SH+.5-p.x,v=spd(p)*dt;p.mv=1;if(Math.abs(d)<=v){p.x=SH+.5;p.climb=1}else{p.x+=Math.sign(d)*v;p.face=Math.sign(d)}return false}
 const d=x-p.x,v=spd(p)*dt;if(Math.abs(d)<=v){p.x=x;p.mv=0;return true}p.x+=Math.sign(d)*v;p.face=Math.sign(d);p.mv=1;return false}
// ---------- 能力 ----------
export function eff(p,sk,R){let e=(.45+.11*p.sk[sk])*tv(p,'w');e*=clamp(.72+p.mood/180,.7,1.25);e*=p.hp<50?.7:1;if(p.inj>25)e*=.75;if(p.ill)e*=law('triage')?.7:.55;const t=p.eq.tool&&ITEMS[p.eq.tool];if(t&&t.job===sk)e*=1+t.v;if(law('bell'))e*=1.05;if(law('shift'))e*=1.1;if(p.insp>S.t)e*=1.5;if(S.air[Math.max(0,p.r)]<35)e*=.7;if(p.warm<30)e*=.8;if(R&&R.sand>=40)e*=.65;if(has(p,'dark')&&!tech('lamp'))e*=.92;if(sk==='study'&&relicOn('study'))e*=1.4;return e}
const relicOn=g=>rooms('relic').some(R=>R.rel&&RELICS[R.rel].good===g&&R.q>=60);
function learn(p,sk,dt){const m=(p.pas.includes(sk)?1.6:1)*(tech('letters')?1.2:1);p.xp[sk]=(p.xp[sk]||0)+dt*m;const n=16+p.sk[sk]*11;if(p.sk[sk]<10&&p.xp[sk]>=n){p.xp[sk]-=n;p.sk[sk]++;toast(`${p.n}的${SK[sk]}长进到${p.sk[sk]}级`,'good',{p:p.id});bio(p,`${SK[sk]}的本事又长了一层。`)}}
export function hurt(p,n,why){if(p.dead)return;p.hp-=n;if(p.hp<=0){if(kid(p)){p.hp=6;if(!p.ill)sick(p,'chill');return}die(p,why)}}
export function injure(p,n){p.inj=clamp(p.inj+n);hurt(p,n*.35,'伤重不治');emit('hurt',{p:p.id})}
export const ILL={sandlung:{n:'沙肺',hp:-.55,d:'咳个不停，干不了重活'},chill:{n:'寒症',hp:-.5,d:'浑身发冷，要躺着'},gut:{n:'痢疾',hp:-.6,d:'吃坏了东西，会过给旁人'},fever:{n:'热病',hp:-.8,d:'高烧，说胡话'}};
export function sick(p,k){if(p.ill||p.dead)return;p.ill={k,c:0,t:S.t};p.act=null;toast(`${p.n}得了${ILL[k].n}`,'bad',{p:p.id});bio(p,`得了${ILL[k].n}。`)}
export function die(p,why){if(p.dead)return;p.dead={d:day(),why};p.r=Math.max(0,p.r);unassign(p.id);S.dead++;S.tell.adapt=Math.min(S.tell.adapt,-.12);const g=law('bury')?.7:1;hope(-7*g,`${p.n}走了`);disc(5,'有人死去');for(const q of home()){if(q===p)continue;const r=relv(p,q),v=(q.lover===p.id||q.kin===p.id?-26:r>40?-16:-8)*tv(q,'grief')*g;mood(q,'die_'+p.id,`${p.n}走了`,v,q.lover===p.id?240:110)}for(const i of Object.values(p.eq))S.items[i]=(S.items[i]||0)+1;p.eq={};chron(`${p.n}${why?'因'+why+'，':''}没能熬过去。终年${p.age}岁。`,{mural:2,p:p.id,big:1});bio(p,`死于第${day()}天。`);p.body0=S.t;emit('die',{p:p.id});sfx('die')}
export function join(id,o={}){if(S.people.some(p=>p.id===id))return null;const p=mkPerson(id,{r:0,x:5,food:40,rest:45,hp:70,...o});S.people.push(p);const k=CAST[id].kin;if(k&&P(k)&&!P(k).dead){p.kin=k;P(k).kin=id;S.rel[id<k?id+'|'+k:k+'|'+id]=85}S.maxp=Math.max(S.maxp,alive().length);chron(`${p.n}住进了听风井。`,{mural:9,p:id,big:1});emit('join',{p:id});return p}
export function relicFound(){const l=Object.keys(RELICS).filter(k=>!S.flags['rl_'+k]);if(!l.length)return null;const k=pick(l);S.flags['rl_'+k]=1;S.relics.push(k);return k}
export function pageFound(){if(S.pages>=PAGES.length)return;S.pages++;S.pageQ.push(S.pages-1);hope(2);emit('page',{i:S.pages-1});chron(`找到一页守井人的札记，落款是${PAGES[S.pages-1][0]}。`)}
// ---------- 思考 ----------
const nightT=h=>h>=22||h<6,workT=h=>h>=6.5&&h<18.5;
function bedFor(p){if(p.bed){const R=room(p.bed);if(R&&R.done&&R.sand<78&&S.people.filter(q=>q.bed===R.id&&!q.dead&&!q.gone).length<=(ROOMS[R.k].beds+(R.k==='cell'?1:0)))return R;p.bed=0}
 const use=R=>S.people.filter(q=>q.bed===R.id&&!q.dead&&!q.gone).length;const L=p.lover&&P(p.lover);if(L&&L.bed&&room(L.bed)?.k==='cell'){p.bed=L.bed;return room(L.bed)}
 for(const k of ['cell','bunk'])for(const R of rooms(k)){if(k==='cell'&&p.age<16)continue;if(use(R)<ROOMS[k].beds&&R.sand<78){p.bed=R.id;return R}}return null}
const spot=(R,i=0,n=1)=>R.c+ (R.w*(i+1))/(n+1);
function crewJob(p){let best=null,bv=-1e9;const n=(id,k)=>S.people.reduce((a,q)=>a+(q!==p&&q.act&&q.act.k===k&&q.act.rid===id?1:0),0);
 for(const R of S.rooms){const d=-Math.abs(R.r-p.r)*1.2-Math.abs(R.c-p.x)*.25;if(R.fire>0){const v=200+d-n(R.id,'douse')*20;if(v>bv){bv=v;best={k:'douse',rid:R.id,r:R.r,x:R.c+rnd()*R.w}}}
  if(R.sand>=100){const v=160+d-n(R.id,'clean')*12;if(v>bv){bv=v;best={k:'clean',rid:R.id,r:R.r,x:R.c+(R.c<SH?R.w-.2:.2)}}}
  else if(R.sand>=30){const v=90+R.sand*.3+d-n(R.id,'clean')*25;if(v>bv){bv=v;best={k:'clean',rid:R.id,r:R.r,x:R.c+.2+rnd()*(R.w-.4)}}}
  else if(R.sand>=6){const v=20+R.sand*.3+d-n(R.id,'clean')*30;if(v>bv){bv=v;best={k:'clean',rid:R.id,r:R.r,x:R.c+.2+rnd()*(R.w-.4)}}}
  if(!R.done){const v=74+d-n(R.id,'build')*(p.sk.craft>4?7:10)+(R.pri?40:0);if(n(R.id,'build')<4&&v>bv){bv=v;best={k:'build',rid:R.id,r:R.r,x:R.c+.25+rnd()*(R.w-.5)}}}}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const q=S.cells[r][c];if(!q.mark)continue;const id=-(r*20+c+1);const sh=c===SH;if(sh?r!==depth():!reach(r,c))continue;const m=n(id,'dig');if(m>=(sh?3:2))continue;const v=71-Math.abs(r-p.r)*1.2-m*9+(sh?4:0)+(p.sk.dig-3)*1.2+(q.pri?40:0);if(v>bv){bv=v;best={k:'dig',rid:id,r:sh?r-1:r,x:sh?SH+.5+(m-.6)*.35:c<SH?c+1.12+m*.15:c-.12-m*.15,cr:r,cc:c}}}
 return best}
function think(p){const h=hour(),H=home();
 if(p.brk)return;
 if(S.enemies.length){if(S.alarm&&p.duty&&p.hp>34&&p.inj<60&&!kid(p)){const e=near(p);if(e)return p.act={k:'fight',r:e.r,x:e.x,e:e.id}}
  else{const d=S.enemies.map(e=>e.r);let rr=depth()-1;if(S.enemies.some(e=>e.t==='worm'))rr=d.includes(0)?1:0;if(p.act?.k!=='flee')return p.act={k:'flee',r:rr,x:SH+.5+(rnd()-.5)*1.4};return}}
 if(p.ill&&(p.hp<55||!law('triage'))||p.inj>=35||p.hp<32){const C=rooms('clinic').filter(R=>R.sand<100);let R=null,i=0;for(const c of C){const u=H.filter(q=>q!==p&&q.act?.k==='heal'&&q.act.rid===c.id).length;if(u<2){R=c;i=u;break}}if(p.food<25&&(S.res.meal>=1||S.res.food>=1.2)&&!(p.noeat>S.t))return eatAct(p);if(R)return p.act={k:'heal',rid:R.id,r:R.r,x:R.c+(i?.82:.4)};const B=bedFor(p);if(B)return p.act={k:'sleep',rid:B.id,r:B.r,x:bedX(p,B),ill:1}}
 const meal=(h>=6&&h<9)||(h>=17&&h<21)||S.rally>S.t;if((p.food<30||(meal&&p.food<72))&&(S.res.meal>=1||S.res.food>=1.2)&&!(p.noeat>S.t))return eatAct(p);
 const nite=has(p,'night')?(h>=24.5-24&&h<8):nightT(h);const ot=S.overtime&&law('night');
 if(p.rest<9||(nite&&!ot&&p.rest<96)||(ot&&p.rest<22)){const B=bedFor(p);if(B)return p.act={k:'sleep',rid:B.id,r:B.r,x:bedX(p,B)};const R=S.rooms.filter(z=>z.done&&z.k!=='river').sort((a,b)=>(a.sand+(a.k==='hall'?-20:0)+a.r)-(b.sand+(b.k==='hall'?-20:0)+b.r))[0];return p.act={k:'sleep',floor:1,r:R.r,x:R.c+.4+rnd()*(R.w-.8)}}
 if(S.rally>S.t){const C=[...rooms('hall'),...rooms('kitchen'),...rooms('gate')].filter(R=>R.sand<80);if(C.length){const R=C[0];return p.act={k:'gather',rid:R.id,r:R.r,x:R.c+.35+rnd()*(R.w-.7)}}}
 const W=workT(h)||ot||(has(p,'driven')&&h<21&&h>5);
 if(W&&kid(p)&&!law('kids')){const C=rooms('school')[0];if(C&&C.slots[0]&&P(C.slots[0])&&!P(C.slots[0]).away)return p.act={k:'learn',rid:C.id,r:C.r,x:C.c+.9+rnd()*.8};return idle(p)}
 if(W){const R=p.post&&room(p.post);if(R&&R.done&&R.sand<100&&canWork(R)){const i=R.slots.indexOf(p.id);if(R.sand>=22)return p.act={k:'clean',rid:R.id,r:R.r,x:slotX(R,i)};return p.act={k:'work',rid:R.id,r:R.r,x:slotX(R,i),i}}
  if(!kid(p)||law('kids')){const j=crewJob(p);if(j)return p.act=j}}
 idle(p)}
const WX={kitchen:[.40,.68],well:[1.14,.55],mush:[.52,1.42],garden:[.5,1.25],bellows:[.5,1.16],shop:[.58,1.42],clinic:[1.58,1.1],study:[1.2,.5],gate:[1.15,.8],furnace:[.5],guard:[.72],mural:[.75],school:[.58],relic:[.5],radio:[.5],goat:[1.0]};
export const slotX=(R,i)=>R.c+(WX[R.k]?.[i]??(i+1)/(R.slots.length+1)*R.w);
const bedX=(p,B)=>{if(B.k==='cell')return B.c+(p.lover&&p.lover<p.id?.42:.34);const l=S.people.filter(q=>q.bed===B.id&&!q.dead&&!q.gone);const i=Math.max(0,l.indexOf(p));return B.c+(1.95+i*1.3)/4};
function eatAct(p){const H=rooms('hall').filter(R=>R.sand<80);const R=S.res.meal>=.5&&H.length?pick(H):rooms('kitchen').find(R=>R.sand<80)||rooms('gate')[0];p.act={k:'eat',rid:R.id,r:R.r,x:R.c+.45+rnd()*(R.w-.9),w:.45}}
function idle(p){const h=hour(),H=rooms('hall').filter(R=>R.sand<80);if(H.length&&(h>18||h<1||p.fun<35)&&!has(p,'lone')||has(p,'lone')&&H.length&&p.fun<12){const R=pick(H);p.act={k:'fun',rid:R.id,r:R.r,x:R.c+.4+rnd()*(R.w-.8),w:1.2+rnd()*2};return}
 const l=S.rooms.filter(R=>R.done&&R.sand<60);const M=rooms('mural').filter(R=>S.painted.some(q=>q.rid===R.id));const R=M.length&&chance(.3)?pick(M):l.length?pick(l):S.rooms.filter(R=>R.done).sort((a,b)=>a.sand-b.sand)[0];if(!R){p.act={k:'idle',rid:0,r:Math.max(0,p.r),x:SH+.5,w:1};return}p.act={k:'idle',rid:R.id,r:R.r,x:R.c+.3+rnd()*(R.w-.6),w:.6+rnd()*1.6}}
function canWork(R){switch(R.k){case'kitchen':return S.res.food>=1&&S.res.coal>=.2&&S.res.water>=1&&S.res.meal<Math.min(cap('meal'),alive().length*(S.stock||3.4))-.5;case'well':return S.res.water<cap('water')-.5;case'mush':return S.res.water>2&&S.res.food<cap('food')-.5;case'garden':return S.res.water>2&&S.res.coal>1&&S.res.food<cap('food')-.5;case'goat':return S.res.food<cap('food')-.5;case'shop':return S.craft.length>0;case'study':return !!S.rs;case'gate':return !S.storm?.on&&!S.enemies.length;case'mural':return R.scene!=null;case'relic':return !!R.rel;case'bellows':return S.air.slice(0,depth()).some(a=>a<88);case'clinic':return S.res.med<cap('med')-.5||home().some(p=>p.act?.k==='heal');case'radio':return !S.storm?.on;case'school':return true;default:return true}}
// ---------- 干活 ----------
function work(p,R,dt){const sk=ROOMS[R.k].sk,e=eff(p,sk,R)*dt;learn(p,sk,dt);p.done[sk]=(p.done[sk]||0)+dt;R.work=S.t;
 switch(R.k){
 case'kitchen':{let n=Math.min(3.1*e,S.res.meal<cap('meal')?99:0);const f=(law('ration')?.6:1)*tv(p,'thrift')*(has(p,'thrift')?.88:1);n=Math.min(n,S.res.food/f,S.res.coal/.13,S.res.water/.22);if(n>0){add('food',-n*f,'做饭');add('coal',-n*.13,'灶火');add('water',-n*.22,'做饭');add('meal',n);S.stat.meals+=n}break}
 case'well':{const y=2.15*e*(R.y||1)*R.wear*(tech('deep')?1.3:1)*(relicOn('water')?1.3:1);add('water',y);R.wear=Math.max(.6,R.wear-y*.00022);break}
 case'mush':{const w=tech('drip')?.5:1;const n=1.02*e*(tech('drip')?1.2:1)*(R.temp<8?.5:1);if(add('food',n)>0)add('water',-n*.24*w,'浇灌');break}
 case'garden':{const w=tech('drip')?.5:1;const n=1.35*e*(tech('drip')?1.2:1)*(R.temp<8?.4:1);if(add('food',n)>0){add('water',-n*.36*w,'浇灌');add('coal',-.16*dt,'绿房灯火')}S.green=S.t;break}
 case'goat':add('food',.34*R.n*e);break;
 case'gate':{const n=e*.95;const x=rnd();if(!R.pk||S.t>R.pk.t)R.pk={k:x<.42?'wood':x<.70?'coal':x<.86?'iron':'food',t:S.t+1.2};add(R.pk.k,n*{wood:1.7,coal:1.45,iron:.62,food:.9}[R.pk.k]);break}
 case'shop':{const q=S.craft[0];if(q){q.w+=e;R.p=q.w/ITEMS[q.k].w;if(q.w>=ITEMS[q.k].w){S.craft.shift();S.items[q.k]=(S.items[q.k]||0)+1;S.stat.made++;R.p=0;toast(`${p.n}打造好了一件${ITEMS[q.k].n}`,'good',{p:p.id});autoEquip(q.k);sfx('made')}}break}
 case'study':{if(S.rs){const k=S.rs;S.rp[k]=(S.rp[k]||0)+e*1.75;if(S.rp[k]>=TECH[k].c){S.tech[k]=S.t;S.rs=null;chron(`${p.n}弄通了“${TECH[k].n}”。`);toast(`习得技艺：${TECH[k].n}`,'gold');sfx('tech');emit('tech',{t:k});bio(p,`弄通了${TECH[k].n}。`)}}break}
 case'clinic':{const pt=home().filter(q=>q.act?.k==='heal'&&q.act.rid===R.id&&q.act.at);if(!pt.length){const n=.16*e*(tech('herbs')?2:1);if(S.res.food>5&&add('med',n)>0)add('food',-n*.8,'配药')}break}
 case'bellows':S.air[R.r]=clamp(S.air[R.r]+26*e);add('coal',0);break;
 case'mural':{R.p+=e/34;if(R.p>=1){const s=S.scenes[R.scene];S.painted.push({m:s.m,text:s.text,d:day(),by:p.n,rid:R.id});R.p=0;R.done2=s.m;R.scene=null;hope(9,'壁画落成');mood('all','mural'+s.m,'看过新画的壁画',9,72);chron(`${p.n}把“${s.text.slice(0,18)}${s.text.length>18?'……':''}”画在了墙上。`,{big:1,p:p.id});emit('mural',{m:s.m,rid:R.id});bio(p,'画成了一幅壁画。')}break}
 case'school':for(const q of home())if(q.act?.k==='learn'&&q.act.at){learn(q,q.pas[0]||'study',dt*1.4);q.fun=clamp(q.fun+dt*2)}break;
 case'relic':{const good=p.tr.some(t=>RELICS[R.rel].pref.includes(t));R.q=clamp(R.q+(good?7:-1.5)*dt);if(!good&&R.q<25&&chance(.05*dt))fire('relicbad',{rid:R.id,p:p.id});break}
 case'radio':R.p+=e*.045;if(R.p>=1){R.p=0;fire('radio')}break;
 case'guard':break}}
function autoEquip(k){const I=ITEMS[k];if(I.s==='toy'){const c=home().filter(p=>kid(p)&&!p.eq.toy)[0];if(c){equip(c.id,k);mood(c,'toy','有了自己的木马和书',20,240);mood('all','kidlaugh','孩子有了玩具，笑得很响',5,48)}return}
 let b=null,bv=0;for(const p of alive()){if(kid(p)||p.eq[I.s])continue;let v=1;if(I.s==='tool')v=p.sk[I.job]+(p.post&&ROOMS[room(p.post)?.k]?.sk===I.job?8:0)+(I.job==='dig'&&!p.post?4:0);if(I.s==='arm')v=p.duty?10+p.sk.fight:0;if(I.s==='wear')v=I.sand?(p.duty?2:1)+(room(p.post)?.k==='gate'?8:0):10-p.r+(has(p,'frail')?6:0);if(v>bv){bv=v;b=p}}if(b)equip(b.id,k)}
function dig(p,a,dt){const q=S.cells[a.cr][a.cc];if(!q||!q.mark){p.act=null;return}const e=eff(p,'dig')*(tech('pick')?1.3:1)*dt;learn(p,'dig',dt);p.done.dig=(p.done.dig||0)+dt;q.dig+=e*1.45;if(chance(dt*3))emit('digfx',{r:a.cr,c:a.cc});if(q.dig>=q.hard)dug(a.cr,a.cc,p)}
function dug(r,c,p){const q=S.cells[r][c];q.mark=0;S.stat.dug++;if(c===SH){q.k='shaft';add('stone',10);add('coal',10+r*2);S.air[r]=S.air[r-1];chron(`竖井挖到了第${r+1}层。`);toast(`竖井通到第${r+1}层`,'gold');if(r===ROWS-1){for(const i of[7,8,9]){const z=S.cells[r][i];z.f=null}const R=mkRoom('river',r,7);R.done=1;fire('river')}else if(r===5)fire('deepair')}else{q.k='open';loot(q.f,r,c,p);if(q.f!=='vein')q.f=null}reveal();sfx('crumble');emit('dug',{r,c});home().forEach(z=>{if(z.act?.k==='dig')z.act=null})}
function loot(f,r,c,p){const st=tech('pick')?9:7;add('stone',st);const y=S.cells[r][c].y||1;if(f==='coal'){const n=Math.round(26*y);add('coal',n);toast(`挖到煤线，得炭${n}`,'good',{r,c})}else if(f==='iron'){const n=Math.round(13*y);add('iron',n);toast(`挖到铁石，得铁${n}`,'good',{r,c})}else if(f==='vein'){if(!S.flags.v1&&r>2){S.flags.v1=1;chron('岩壁里渗出水来，水是凉的，也是甜的。',{mural:1,p:p?.id,big:1})}toast('岩壁上渗出水来，这里可以打井','good',{r,c})}else if(f==='page')pageFound();else if(f==='relic'){const k=relicFound();if(k)fire('relic',{k,p:p?.id})}else if(f==='old')fire('oldroom',{r,c,p:p?.id,y});else if(f==='sand')fire('sandfall',{r,c,p:p?.id});else if(f==='nest'){S.cells[r][c].nest=1;fire('nest',{r,c,p:p?.id})}}
function buildW(p,R,dt){const e=eff(p,'craft')*dt;learn(p,'craft',dt);p.done.craft=(p.done.craft||0)+dt;R.prog+=e*1.35/R.need;if(chance(dt*3))emit('digfx',{r:R.r,c:R.c+rnd()*R.w-.5});if(R.prog>=1){R.prog=1;R.done=1;if(R.digs)for(const[i,f]of R.digs.entries()){S.stat.dug++;if(f!=='vein')loot(f,R.r,R.c+i,p);else add('stone',7);const q=S.cells[R.r][R.c+i];if(R.k!=='well'&&f!=='vein')q.f=null}delete R.digs;chron(`${ROOMS[R.k].n}建成了，是${p.n}收的尾。`);sfx('built');emit('built',{rid:R.id});reveal();if(R.k==='relic'&&S.relics.length)R.rel=S.relics.shift();if(R.k==='mural')nextScene(R);home().forEach(q=>{if(q.act?.k==='build'&&q.act.rid===R.id)q.act=null});const sk=ROOMS[R.k].sk;if(sk&&R.k!=='bellows'){const free=home().filter(q=>!q.post&&!kid(q)&&!q.ill);if(free.length>2){free.sort((a,b)=>b.sk[sk]-a.sk[sk]);assign(free[0].id,R.id)}}}}
export function nextScene(R){const i=S.scenes.findIndex(s=>!S.painted.some(q=>q.m===s.m)&&!S.rooms.some(z=>z!==R&&z.k==='mural'&&z.scene!=null&&S.scenes[z.scene].m===s.m));R.scene=i<0?null:i}
// ---------- 战斗 ----------
function near(p){let b=null,bd=1e9;for(const e of S.enemies){const d=Math.abs(e.r-p.r)*2.5+Math.abs(e.x-p.x)-(e.t==='worm'?.5:0);if(d<bd){bd=d;b=e}}return b}
export function spawnRaid(n){S.stat.raids++;S.raid={n,loot:0,k:0,t:S.t};const g=chance(.3+day()*.01);for(let i=0;i<n;i++)S.enemies.push({id:S.eid++,t:'bandit',hp:58+day()*1.1,mhp:58+day()*1.1,r:0,yy:-.9-i*.75,x:SH+.5,climb:1,gun:g&&i===0?1:0,ph:'in',carry:0,face:1});S.alarm=true;emit('raid',{});sfx('horn')}
export function spawnWorm(n,r,c){S.raid={n,worm:1,k:0,t:S.t};for(let i=0;i<n;i++)S.enemies.push({id:S.eid++,t:'worm',hp:120+day()*3,mhp:120+day()*3,r,yy:r,x:c+.5+i*.4,ph:'in',face:c<SH?1:-1,rise:0});S.alarm=true;emit('worm',{r,c});sfx('worm')}
function enemies(dt){if(!S.enemies.length)return;for(const e of[...S.enemies]){const foes=home().filter(p=>p.r===e.r&&!p.climb&&Math.abs(p.x-e.x)<(e.gun?2.6:.75)&&p.hp>0&&!(p.down>S.t));const f=foes.filter(p=>!kid(p)).sort((a,b)=>(b.duty?1:0)-(a.duty?1:0))[0];e.atk=0;
  if(e.climb){const t=e.ph==='out'?-2:e.tr??1;const v=2.6*dt,d=t-e.yy;if(Math.abs(d)<=v){e.yy=t;e.r=Math.max(0,t);e.climb=0;if(e.ph==='out'){S.enemies.splice(S.enemies.indexOf(e),1);continue}}else{e.yy+=Math.sign(d)*v;e.r=clamp(Math.round(e.yy),0,ROWS-1)}continue}
  if(e.rise!==undefined&&e.rise<1){e.rise=Math.min(1,e.rise+dt*2);continue}
  if(f&&(f.duty||e.t==='worm'||chance(.2))){e.atk=1;e.face=Math.sign(f.x-e.x)||1;const d=(e.t==='worm'?26:e.gun?19:15)*dt*(f.eq.wear?.85:1)*(guardOn()?.85:1);if(f.hp-d<=0&&chance(MODE[S.mode].down??.7)){f.hp=9;f.inj=Math.max(f.inj,72);f.down=S.t+4;f.act=null;toast(`${f.n}倒下了，还有一口气`,'bad',{p:f.id});chron(`${f.n}在搏斗中倒下，被人拖了回来。`)}else hurt(f,d,e.t==='worm'?'沙蚕所伤':'沙匪所伤');f.inj=clamp(f.inj+d*.45);if(chance(dt*5))emit('blow',{p:f.id});continue}
  if(e.t==='worm'){const R=roomAt(e.r,e.x);const dir=e.x<SH+.5?1:-1;e.x+=dir*.55*dt;e.face=dir;if(R&&R.done){R.sand=clamp(R.sand+16*dt,0,120)}if(Math.abs(e.x-SH-.5)<.3||S.t-S.raid.t>14){S.enemies.splice(S.enemies.indexOf(e),1);toast('沙蚕钻回岩层里去了','');}continue}
  if(e.ph==='in'){const ST=[...rooms('store'),...rooms('kitchen')].filter(R=>R.sand<100);const T=ST[e.id%ST.length];if(!T){e.ph='out';e.climb=0}else if(T.r!==e.r){mvX(e,SH+.5,dt)&&(e.climb=1,e.tr=T.r)}else if(mvX(e,T.c+T.w/2,dt)){e.st=(e.st||0)+dt;if(e.st>.9){const k=pick(['food','meal','iron','coal','med','water'].filter(k=>S.res[k]>4));if(k){const n=Math.min(S.res[k],ri(7,13)+day()*.25);add(k,-n);e.carry=n;S.raid.loot+=n;e.ck=k}e.ph='out'}}}
  else if(mvX(e,SH+.5,dt)){e.climb=1}}
 for(const p of home()){if(p.act?.k!=='fight'||p.climb)continue;const e=S.enemies.find(z=>z.id===p.act.e);if(!e){p.act=null;continue}const w=p.eq.arm&&ITEMS[p.eq.arm],rng=w?.rng||.7;p.act.r=e.r;p.act.x=e.x+(p.x<e.x?-1:1)*Math.min(.45,rng*.6);if(e.r===p.r&&!e.climb&&Math.abs(e.x-p.x)<=rng+(e.t==='worm'?.3:0)){p.act.at=1;p.mv=0;p.face=Math.sign(e.x-p.x)||1;const d=(13+p.sk.fight*3.1+(w?.atk||0)*2.3)*tv(p,'fight')*dt*(guardOn()?1.15:1);e.hp-=d;learn(p,'fight',dt*2);if(chance(dt*5))emit(w?.rng?'shot':'blow',{e:e.id,p:p.id});if(e.hp<=0){S.enemies.splice(S.enemies.indexOf(e),1);S.raid.k++;p.kills=(p.kills||0)+1;emit('edie',{r:e.r,x:e.x,t:e.t});if(e.carry){add(e.ck,e.carry);S.raid.loot-=e.carry}if(e.t==='worm'){add('iron',4);add('food',10)}else if(chance(.5))add('iron',2);p.act=null}}else p.act.at=0}
 if(!S.enemies.length){S.alarm=false;const R=S.raid;S.raid=null;home().forEach(p=>p.act=null);if(R)fire(R.worm?'wormend':'raidend',R)}}
const guardOn=()=>rooms('guard').some(R=>R.slots[0]&&P(R.slots[0])&&!P(R.slots[0]).away);
export {guardOn};
function mvX(e,x,dt){const v=3.6*dt,d=x-e.x;if(Math.abs(d)<=v){e.x=x;return true}e.x+=Math.sign(d)*v;e.face=Math.sign(d);return false}
// ---------- 每步 ----------
export const surf=()=>{const h=hour(),d=day(),b=16-Math.min(26,d*.85),a=11*Math.cos((h-14)/24*6.283);return b+a-(S.storm?.on?4+S.storm.lv*2.6:0)};
const WT=[.5,.3,.16,.08,.03,0,0,0,0,0];
export function rowTemp(r){const base=13.5+(r>5&&!tech('deep')?(r-5)*3.2:Math.min(r,5)*.45)-Math.min(6,day()*.13)-(S.storm?.on?S.storm.lv*.5:0);let t=base*(1-WT[r])+surf()*WT[r];for(const R of rooms('furnace'))if(R.on&&S.res.coal>0){const d=Math.abs(R.r-r),h=12*(tech('kang')?1.5:1)*(R.sand<100?1:0);t+=d===0?h:d===1?h*.6:d===2?h*.25:0}if(relicOn('heat'))t+=5;return t}
export function step(dt){if(S.over||S.ev)return;const h0=hour(),d0=day();S.t+=dt;const h=hour(),D=day(),H=home();
 // 温度与空气
 S.rt=Array.from({length:ROWS},(_,r)=>rowTemp(r));const dp=depth();
 for(const R of S.rooms){if(!R.done)continue;const d=ROOMS[R.k];const t=S.rt[R.r]+(R.slots.some(x=>x)&&d.heat?d.heat:d.heat&&R.k==='hall'?3:0)-(d.cool||0)+(R.fire?R.fire*.3:0);R.temp+=(t-R.temp)*Math.min(1,dt*1.5);if(R.k==='furnace'&&R.on){const c=.34*(tech('kang')?.75:1)*clamp((20-surf())/22,.35,1.35);if(add('coal',-c*dt,'炉房')===0)R.on=S.res.coal>0?1:R.on;S.air[R.r]-=1.6*dt}if(R.k==='garden'&&R.slots.some(x=>x))S.air[R.r]+=5*dt;
  if(R.fire>0){R.fire+=11*dt;S.air[R.r]-=9*dt;if(chance(dt*.25)){const n=H.find(p=>roomAt(p.r,p.x)===R);if(n)injure(n,9)}if(R.fire>=100){R.fire=0;R.done=0;R.prog=.35;R.need=Math.max(18,Object.values(d.cost).reduce((a,b)=>a+b,0)*.4);R.slots.forEach(s=>s&&unassign(s));chron(`${d.n}烧毁了大半。`,{big:1});toast(`${d.n}被烧毁，需要重修`,'bad',{rid:R.id});hope(-4,'失火');sfx('crumble')}}
  if(R.k==='relic'&&R.rel&&!R.slots[0]){R.q=clamp(R.q-1.1*dt);if(R.q<=2&&chance(.02*dt))fire('relicbad',{rid:R.id})}
  if(law('ration'));}
 const sealed=S.storm?.on||S.seal;for(let r=0;r<dp;r++){const n=H.filter(p=>p.r===r).length;S.air[r]-=n*.46*dt+(r>4&&!tech('deep')?.7*dt:0);if(r===0)S.air[0]+=((sealed?42:100)-S.air[0])*(sealed?.035:1.1)*dt;if(r+1<dp){const f=(S.air[r]-S.air[r+1])*.95*dt;S.air[r]-=f;S.air[r+1]+=f}}for(let r=0;r<ROWS;r++)S.air[r]=clamp(S.air[r]);
 for(const R of rooms('kitchen'))if(R.work>S.t-.5)S.air[R.r]=clamp(S.air[R.r]-.8*dt);
 // 黑风
 storm(dt);
 if(S.rally){if(S.enemies.length||S.rooms.some(R=>R.fire>0))rallyEnd(1);else if(S.t>=S.rally)rallyEnd(0)}
 enemies(dt);
 for(const p of H)try{person(p,dt)}catch(e){errs.n++;errs.last=e;p.act=null;p.nt=S.t+.5}
 exped(dt);
 
 if(Math.floor(h)!==Math.floor(h0))hourly(Math.floor(h));
 if(D!==d0||(h0<6&&h>=6))if(h0<6&&h>=6)daily();
 fail(dt)}
function person(p,dt){
 // 需要
 const act=p.act?.k,slp=act==='sleep'&&p.act.at,wk=act==='work'||act==='dig'||act==='build'||act==='clean'||act==='fight';
 p.food=clamp(p.food-dt*(slp?1.5:wk?3.0:2.4)*tv(p,'eat'));p.rest=clamp(p.rest+dt*(slp?(p.act.floor?10.5:13):p.act?.k==='heal'&&p.act.at?6:wk?-4.6:-3.8)*(slp?1:tv(p,'rest')));p.fun=clamp(p.fun-dt*(act==='fun'?0:1.5));
 p.wet=clamp((p.wet??80)-dt*(slp?2:3.4));if(p.wet<62&&S.res.water>.35){add('water',-.42,'饮水');p.wet=clamp(p.wet+27)}if(p.wet<=0){hurt(p,1.5*dt,'干渴');mood(p,'thirst','嗓子像在冒烟',-18,4)}else if(p.wet<30)mood(p,'thirst','没有水喝',-9,3);
 const R=roomAt(p.r,p.x),T=(R?R.temp:S.rt?.[p.r]??12)+(ITEMS[p.eq.wear]?.cold||0);const wt=clamp((T-1)*6.6)*(has(p,'tough')?1.15:1);p.warm+=(Math.min(100,wt)-p.warm)*dt*.35;
 if(p.food<=0){hurt(p,1.7*dt,'饥饿');mood(p,'hunger','饿得发慌',-20,4)}else if(p.food<22)mood(p,'hunger','肚子空着',-9,3);
 if(p.warm<8)hurt(p,1.1*dt,'严寒');if(p.warm<14)mood(p,'cold','冻得睡不着',-14,3);else if(p.warm<34)mood(p,'cold','身上发冷',-7,3);else if(T>29)mood(p,'cold','闷热难当',-5,3);
 const a=S.air[p.r];if(a<14){hurt(p,1.6*dt,'窒息');mood(p,'air','喘不上气',-16,3)}else if(a<34)mood(p,'air','空气浑浊',-7,3);
 if(p.rest<14)mood(p,'tired','困得睁不开眼',-10,3);if(p.fun<16)mood(p,'bored','日子没有滋味',-7,3);
 if(R&&R.sand>=100&&!p.trap&&!(p.act?.k==='clean')&&!p.climb&&(p.act?.k==='sleep'||p.act?.k==='heal'||rnd()<dt*.12)){p.trap=R.id;p.act=null;toast(`${p.n}被埋在${ROOMS[R.k].n}里`,'bad',{p:p.id});sfx('alarm');if(!S.flags.tr){S.flags.tr=1;fire('buried',{p:p.id,rid:R.id})}}
 if(p.trap){const Z=room(p.trap);if(Z)Z.sand-=(7*eff(p,'dig')+3)*dt;if(!Z||Z.sand<82){p.trap=0;mood(p,'saved','被人从沙子里刨了出来',14,96);bio(p,'从沙子里被人刨了出来。');chron(`众人把${p.n}从沙子里刨了出来。`,{mural:10,p:p.id});hope(3,'救出一人')}else{hurt(p,1.5*dt,'被沙掩埋');p.mv=0;return}}
 // 伤病
 if(p.ill){const c=p.act?.k==='heal'&&p.act.at?room(p.act.rid):null;const doc=c&&c.slots[0]&&P(c.slots[0])?.act?.k==='work'?P(c.slots[0]):null;let v=.9+(p.act?.k==='sleep'?.8:0)+(has(p,'frail')?-.35:0);if(c)v+=.9;if(doc&&S.res.med>.05){v+=2.4*eff(doc,'heal')*(law('herbcare')?1.3:1)*(tech('herbs')?1.25:1);add('med',-.09*dt,'治病')}if(law('triage')&&p.act?.k==='work')v-=1;p.ill.c+=v*dt;hurt(p,-Math.min(0,ILL[p.ill.k].hp*(doc?.2:1)+(c?.2:0))*dt,ILL[p.ill.k].n);if(!p.dead&&p.ill.c>=62){toast(`${p.n}的${ILL[p.ill.k].n}好了`,'good',{p:p.id});bio(p,'病好了。');p.ill=null;p.act=null;p.imm=S.t+96}mood(p,'ill','身上有病',-8,3)}
 else if(p.hp<p.mhp&&p.food>10)p.hp=Math.min(p.mhp,p.hp+dt*(.55+(p.act?.k==='heal'?1.6:0)+(slp?.6:0)));
 if(p.dead)return;
 if(p.inj>0){p.inj=Math.max(0,p.inj-dt*(.35+(slp?.35:0)+(p.act?.k==='heal'&&p.act.at?1.5:0)));if(p.inj>20)mood(p,'inj','伤口疼',-6,3)}
 if(p.preg&&S.t>p.preg&&!S.ev)fire('birth',{p:p.id}),p.preg=0;
 // 失控
 if(p.brk)return brk(p,dt);
 if(!p.act||(p.act.k!=='fight'&&S.t>(p.nt||0))){const o=p.act;const late=nightT(hour())&&!has(p,'night')&&p.rest<90,keep=o&&(o.k==='eat'||o.k==='gather'&&S.rally>S.t&&p.food>30&&p.rest>9||(o.k==='fun'||o.k==='idle')&&!late&&p.rest>12||o.k==='heal'&&(p.ill||p.inj>18||p.hp<70)&&p.food>18||o.k==='sleep'&&p.rest<98&&(nightT(hour())||p.rest<60)&&p.food>12)&&!S.enemies.length;p.nt=S.t+.35+rnd()*.2;if(!keep){const b=o&&o.k+o.rid;p.act=null;think(p);if(o&&p.act&&b===p.act.k+p.act.rid&&o.k!=='idle'){p.act=o}}}
 const A=p.act;if(!A){p.mv=0;return}
 if(A.k==='fight'){if(!A.at)go(p,A.r,A.x,dt*1.25);return}
 if(!A.at||p.r!==A.r){if(go(p,A.r,A.x,dt)){A.at=1;A.t0=S.t}else return}
 const Z=A.rid>0?room(A.rid):null;p.mv=0;
 switch(A.k){
 case'work':if(!Z||!canWork(Z)||Z.sand>=100){p.act=null;break}work(p,Z,dt);break;
 case'dig':dig(p,A,dt);break;
 case'build':if(!Z||Z.done){p.act=null;break}buildW(p,Z,dt);break;
 case'clean':if(!Z||Z.sand<=.5){p.act=null;break}Z.sand=Math.max(0,Z.sand-21*eff(p,'dig')*dt);learn(p,'dig',dt*.4);if(chance(dt*2))emit('digfx',{r:Z.r,c:p.x-.5,s:1});break;
 case'douse':if(!Z||!Z.fire){p.act=null;break}Z.fire=Math.max(0,Z.fire-46*dt);add('water',-1.6*dt,'救火');if(!Z.fire){toast('火扑灭了','good',{rid:Z.id});mood(p,'hero','扑灭了一场火',6,48)}break;
 case'eat':if((A.w-=dt)<=0){const half=law('share')&&S.res.meal<H0()*.8,n=half?.5:1,wfirst=law('soup2')&&S.res.meal<H0()*.7&&!p.post;if(wfirst){p.noeat=S.t+4;mood(p,'nofood','饭先紧着别人吃',-9,12);disc(.6);p.act=null;break}if(S.res.meal>=n){add('meal',-n,'吃饭');p.food=clamp(p.food+(half?26:46));if(law('ration'))mood(p,'thin','粥稀得照见人影',-5,14);else if(S.green>S.t-20)mood(p,'green','碗里有绿叶菜',6,14);if(Z?.k==='hall')mood(p,'table','围着桌子吃饭',4,12)}else if(S.res.food>=1.2){add('food',-1.2,'生吃');p.food=clamp(p.food+34);mood(p,'raw','吃了一顿生的',-8,14);if(chance(.05)&&!(p.imm>S.t))sick(p,'gut')}p.act=null}break;
 case'sleep':if(A.floor)mood(p,'floor','没有铺位，睡在地上',-8,18);else if(Z?.k==='cell')mood(p,'cellok','有自己的屋子',7,24);if(p.rest>=99&&!nightT(hour()))p.act=null;break;
 case'heal':if(!p.ill&&p.inj<18&&p.hp>=70)p.act=null;break;
 case'learn':p.fun=clamp(p.fun+dt);break;
 case'fun':{const f=(Z?.k==='hall'?9:5)*(tech('brew')?1.35:1)*(law('tale')?1.25:1)*(home().some(q=>q.id==='she'&&q.act?.k==='fun'||q.id==='liu'&&q.act?.k==='fun')?1.3:1);p.fun=clamp(p.fun+f*dt);if(p.fun>70)mood(p,'joy','收工后歇得痛快',5,18);if((A.w-=dt)<=0||p.fun>=99)p.act=null;break}
 case'idle':p.fun=clamp(p.fun+dt*1.2);if((A.w-=dt)<=0)p.act=null;break;
 case'gather':p.fun=clamp(p.fun+8*dt);if(!(S.rally>S.t))p.act=null;break;
 case'flee':break;
 default:p.act=null}
 if((A.k==='fun'||A.k==='eat'||A.k==='idle'||A.k==='gather')&&chance(dt*.55))social(p)}
const H0=()=>home().length;
function social(p){const o=home().filter(q=>q!==p&&q.r===p.r&&Math.abs(q.x-p.x)<1.8&&q.act&&q.act.at&&!['sleep','fight'].includes(q.act.k)&&!q.brk);if(!o.length)return;const q=pick(o),r=relv(p,q);let v=(tv(p,'soc')+tv(q,'soc'))*.5;const bad=(has(p,'doubt')&&has(q,'pious'))||(has(q,'doubt')&&has(p,'pious'))||(has(p,'clean')&&has(q,'greedy'));let n=2.2*v+(r>0?.8:-.8)+(rnd()-.42)*5-(bad?2.4:0);if(law('tale'))n+=1;rel(p,q,n);emit('talk',{a:p.id,b:q.id,g:n>0});p.fun=clamp(p.fun+3);q.fun=clamp(q.fun+3);if(n>0&&r>40)mood(p,'friend','和朋友说了会儿话',4,16);if(n<-1.5)mood(p,'spat',`和${q.n}拌了几句嘴`,-4,16);
 const R=relv(p,q);if(R>68&&!p.lover&&!q.lover&&p.age>=18&&q.age>=18&&Math.abs(p.age-q.age)<16&&p.sex!==q.sex&&p.kin!==q.id&&chance(.16)&&!S.flags.love){S.flags.love=1;p.lover=q.id;q.lover=p.id;bio(p,`和${q.n}走到了一起。`);bio(q,`和${p.n}走到了一起。`);fire('love',{p:p.id,q:q.id})}
 else if(R>68&&p.age>=18&&q.age>=18&&!p.lover&&!q.lover&&Math.abs(p.age-q.age)<16&&p.kin!==q.id&&p.sex!==q.sex&&chance(.05)&&S.flags.love){p.lover=q.id;q.lover=p.id;mood(p,'inlove','心里有了人',12,200);mood(q,'inlove','心里有了人',12,200);chron(`${p.n}和${q.n}走到了一起。`,{mural:3})}
 if(R<-55&&chance(.12)&&!kid(p)&&!kid(q)&&!(S.flags.brawl>S.t-60)){S.flags.brawl=S.t;fire('brawl',{p:p.id,q:q.id})}}
function brk(p,dt){const b=p.brk;b.t-=dt;p.mv=0;const done=()=>{p.brk=null;p.act=null;p.nt=0;mood(p,'cath','憋着的那口气出来了',26,60);if(law('lash')){disc(-5);hope(-2)}else disc(2.5)};
 switch(b.k){case'binge':{const K=rooms('kitchen')[0]||rooms('store')[0]||rooms('gate')[0];if(!K)break;if(!go(p,K.r,K.c+.8,dt))return;if(!b.d){b.d=1;const n=Math.min(6,S.res.meal);add('meal',-n);p.food=100;mood('all','stole',`${p.n}偷吃了存粮`,-3,20)}break}
 case'smash':{const l=S.rooms.filter(R=>R.done&&R.k!=='gate');const R=room(b.rid)||l[0]||rooms('gate')[0];if(!R)break;if(!go(p,R.r,R.c+R.w/2,dt))return;if(!b.d){b.d=1;add('wood',-6);add('iron',-2);sfx('smash');emit('blow',{p:p.id})}break}
 case'hide':case'cry':{const d=b.k==='hide'?depth()-1:p.r;if(!go(p,d,b.x??=SH+.5+(rnd()-.5)*1.2,dt))return;break}
 case'walk':if(go(p,b.r??0,b.x??5,dt)){b.r=ri(0,depth()-1);b.x=SH+.5+(rnd()-.5)*1.4}break;
 case'fight':{const q=P(b.q);if(!q||q.dead||q.away)break;if(!go(p,q.r,q.x+(p.x<q.x?-.3:.3),dt)&&(p.r!==q.r||Math.abs(p.x-q.x)>.5))return;p.mv=0;if(!b.d){b.d=1;injure(q,14);injure(p,8);rel(p,q,-14);emit('blow',{p:q.id});sfx('hit')}break}
 case'fire':{const l=S.rooms.filter(R=>R.done&&['store','bunk','shop','study','mush'].includes(R.k));const R=room(b.rid)||l[0];if(!R)break;b.rid=R.id;if(!go(p,R.r,R.c+R.w/2,dt))return;if(!b.d){b.d=1;R.fire=12;toast(`${p.n}在${ROOMS[R.k].n}点着了火`,'bad',{rid:R.id});sfx('alarm')}break}}
 if(b.t<=0)done()}
export const BRK={binge:'跑去灶房大吃了一顿',smash:'把手边的东西全砸了',hide:'躲到最底下去，谁叫也不应',cry:'蹲在竖井边上哭了很久',walk:'在井里走来走去，停不下来',fight:'找人动了手',fire:'点着了东西'};
export function snap(p){let k=null;for(const t of p.tr)if(TRAITS[t].br)k=TRAITS[t].br;if(!k||chance(.45))k=pick(['smash','hide','cry','walk','binge']);if(kid(p))k=pick(['hide','cry']);const f=S.people.filter(q=>q!==p&&!q.dead&&!q.gone&&!q.away&&!kid(q)).sort((a,b)=>relv(p,a)-relv(p,b))[0];if(k==='fight'&&!f)k='smash';p.brk={k,t:k==='hide'||k==='walk'?6:k==='cry'?3:1.6,q:f?.id,rid:k==='smash'?pick(S.rooms.filter(R=>R.done))?.id:0};p.act=null;chron(`${p.n}心里撑不住了，${BRK[k]}。`,{p:p.id});toast(`${p.n}失控：${BRK[k]}`,'bad',{p:p.id});bio(p,`有一天心里撑不住，${BRK[k]}。`);sfx('break')}
// ---------- 每小时 ----------
function hourly(h){for(const p of home()){
  p.th=p.th.filter(t=>t.t>S.t);let m=49+tv0(p,'m')-Math.min(11,day()*.42)+(S.hope-50)*.16-(S.disc-30)*.07;for(const t of p.th)m+=t.v;if(has(p,'dark')&&nightT(h)&&!tech('lamp'))m-=5;if(has(p,'clean')&&(roomAt(p.r,p.x)?.sand>15))m-=6;if(has(p,'lone')&&home().filter(q=>q.r===p.r&&Math.abs(q.x-p.x)<1.2).length>3)m-=5;if(law('patrol')&&nightT(h))m-=2;if(law('nokids')&&home().some(kid))m+=2;if(relicOn('mood'))m+=5;const G=S.painted.length;m+=Math.min(8,G*1.6);if(law('light')&&S.hope<40)m+=2;
  p.mood+=(clamp(m)-p.mood)*.28;
  if(!p.brk&&!p.away&&p.act?.k!=='sleep'&&!S.enemies.length&&!(p.lastb>S.t-48)){const q=p.mood<10?.13:p.mood<20?.055:p.mood<27?.014:0;if(q&&chance(q*(law('patrol')?.5:1))){p.lastb=S.t;snap(p)}}
  if(p.mood>78&&!kid(p)&&chance(.012)&&!(p.insp>S.t-72)){p.insp=S.t+20;toast(`${p.n}今天格外有精神`,'good',{p:p.id});bio(p,'有一天做什么都顺手，像是有人在旁边推着走。')}
  if(!p.ill&&!(p.imm>S.t)){const fr=has(p,'frail')?1.8:1;if(p.warm<22&&chance(.012*fr))sick(p,'chill');else if((roomAt(p.r,p.x)?.sand>30)&&!ITEMS[p.eq.wear]?.sand&&chance(.007*fr))sick(p,'sandlung');else if(home().some(q=>q.ill?.k==='gut'&&q.r===p.r&&Math.abs(q.x-p.x)<1)&&chance(.012))sick(p,'gut')}}
 // 灵柩
 for(const p of S.people)if(p.dead&&!p.bur&&S.t-p.body0>5){if(law('ash')){p.bur=2;add('food',14);mood('all','ash','吃的是谁，没有人敢问',-6,40)}else{const T=rooms('tomb').find(R=>R.g.length<4);if(T){T.g.push(p.id);p.bur=1;hope(law('bury')?6:3,`送${p.n}最后一程`);mood('all','bur','送别过了，心里安稳些',law('bury')?7:3,60);chron(`${p.n}葬在了龛墓里。`);emit('bury',{p:p.id,rid:T.id})}else{mood('all','corpse','死去的人还没有下葬',-6,4);if(!S.flags.nt){S.flags.nt=1;toast('需要一间龛墓来安葬死者','bad')}}}}
 // 怨气来源
 const H=home(),n=H.length||1,hu=H.filter(p=>p.food<15).length,co=H.filter(p=>p.warm<25).length,fl=H.filter(p=>p.th.some(t=>t.k==='floor')).length;const avg=H.reduce((a,p)=>a+p.mood,0)/n;S.avg=avg;const dr=H.filter(p=>p.wet<20).length;S.dt=clamp((66-avg)*1.05+day()*.25-(law('bell')?8:0)+(law('kids')?9:0)+(S.overtime?16:0)+fl/n*10+co/n*24+(hu*(law('share')?.5:1)+dr)/n*62);S.disc=clamp(S.disc+(S.dt>S.disc?(law('oath')?0:.028):.011)*(S.dt-S.disc));
 S.ht=clamp(50+(avg-52)*1.1+(law('light')?6:0)-(law('oath')?25:0)-(hu+dr)/n*50+Math.min(10,S.painted.length*2.5));S.hope=clamp(S.hope+(S.ht-S.hope)*(S.ht>S.hope?.006:.009),law('proph')?30:0,100);
 if(law('pilgrim')&&day()%10===0&&h===20&&S.res.water>=20&&S.res.meal>=20){add('water',-20);add('meal',-20);hope(12,'祭井');chron('今夜祭井。最好的一碗水，倒回了井里。')}
 if(tech('brew')&&h===20&&rooms('hall').length&&S.res.food>12)add('food',-2,'酿酒');
 if(S.relics.length)for(const R of rooms('relic'))if(!R.rel&&S.relics.length){R.rel=S.relics.shift();R.q=50}
 for(const R of rooms('mural'))if(R.scene==null)nextScene(R);
 goals();teller(h);emit('hour',{h})}
const tv0=(p,k)=>p.tr.reduce((v,t)=>v+(TRAITS[t][k]||0),0);
function daily(){S.last={};for(const k in S.flow)S.last[k]=[...S.flow[k]];S.lastUse=S.use;S.flow={};S.use={};
 // 晨记
 const H=home().filter(p=>p.age>8);if(H.length){const c=S.chron.filter(x=>x.d===day()-1);const p=pick(H);const l=DIARY(p,c);if(l)bio(p,l)}
 for(const b of S.babies||[])b.d++;emit('day',{d:day()})}
function DIARY(p,c){const b=c.filter(x=>x.big).pop();if(b&&b.p&&b.p!==p.id&&chance(.6))return`昨天的事一直在脑子里转。${b.text}`;if(S.res.meal<4)return'夜里听见好几个人的肚子在叫，没有人说话。';if(S.storm?.on)return'风在头顶上走了一整夜，我数着自己的心跳睡着的。';if(p.mood>70)return pick(['今天过得不错，灯下有说有笑，差点忘了头顶上是沙漠。','活干得顺手，晚饭也热。这样的日子，多几天就好了。']);if(p.mood<30)return pick(['不知道还能撑多久。','我想回家，可是想不起来家门朝哪边开了。']);return pick(['照常上工，照常吃饭，照常听了一会儿风管。','梦见了绿色的地方，醒来的时候嘴里有沙。','又记了一天。墙上的刻痕排得很整齐。'])}
// ---------- 黑风 ----------
const STD=[5,10,15.4,20.6,26],STL=[2,2.7,3.4,4,4.6];
function stormDay(i){return i<5?STD[i]:30.2}
function storm(dt){if(!S.nx&&!S.storm){const i=S.nstorm;if(i>5&&!S.endless)return;const e=i>5;S.nx={at:(e?S.t/24+ri(4,7):stormDay(i)+(i&&i<5?(rnd()-.5)*1:0))*24-14,lv:e?Math.min(6,3+(i-5)*.3+rnd()):i===5?5.6:STL[i]*(S.mode==='wild'?1.12:S.mode==='kind'?.85:1),dur:e?ri(16,34):i===5?62:[13,17,21,25,29][i],i}}
 const N=S.nx,lead=tech('listen')?60:i0(N)?96:34;if(N&&!N.told&&S.t>N.at-lead){N.told=1;S.forecast={at:N.at,lv:N.lv,dur:N.dur,i:N.i};fire(N.i===5?'forefinal':'forecast',{lv:N.lv,h:Math.round((N.at-S.t))});sfx('hum')}
 if(N&&!S.storm&&S.t>=N.at){S.storm={on:1,lv:N.lv,end:N.at+N.dur,t0:S.t,i:N.i};S.nx=null;S.forecast=null;S.stat.storms++;home().forEach(p=>{if(room(p.post)?.k==='gate')p.act=null});chron(N.i===5?'老黑风到了。':'黑风到了，井口封了起来。',{big:1,mural:6});emit('storm',{on:1});sfx('storm');if(law('vigil'))mood('all','vigil','众人围着灯守夜',8,N.dur)}
 const W=S.storm;if(!W?.on)return;const k=Math.min(1,(S.t-W.t0)/3)*Math.min(1,Math.max(0,W.end-S.t)/2);W.k=k;const pr=(tech('filter')?.6:1)*(tech('shore')?.85:1)*(S.items.x?1:1);for(const R of S.rooms){if(!R.done)continue;const f=[1,.34,.1,.02][R.r]||0;if(f&&R.sand<115)R.sand=Math.min(118,R.sand+W.lv*.78*f*k*pr*dt*(R.k==='gate'?1.5:1))}
 if(!W.mid&&S.t>W.t0+5){W.mid=1;if(W.i>=1&&W.i<5)fire(pick(['stormmid1','stormmid2','stormmid3']))}
 if(W.i===5){if(!W.a&&S.t>W.t0+18){W.a=1;fire('final1')}if(!W.b&&S.t>W.t0+36){W.b=1;fire('final2')}if(!W.c&&S.t>W.t0+52){W.c=1;fire('final3')}}
 if(S.t>=W.end){const i=W.i;S.storm=null;S.nstorm=i+1;emit('storm',{on:0});mood('all','after','风停了，都还在',9,30);hope(4,'挺过一场黑风');if(i===5)ending();else fire('after',{i})}}
const i0=N=>N?.i===5;
// ---------- 说书人 ----------
export function points(){const w=S.rooms.filter(R=>R.done).length*14+Object.values(S.res).reduce((a,b)=>a+b,0)*.18,n=alive().length*17,d=Math.min(2.2,.55+day()*.045);return(w*.5+n)*d*MODE[S.mode].pt*(1+clamp(S.tell.adapt,-.35,.6)*MODE[S.mode].adapt)}
function teller(h){S.tell.adapt+=.0009*(S.hope>45?1:.3);const T=S.tell,g=MODE[S.mode].gap,D=day();if(S.ev||S.evq.length||S.enemies.length)return;const last=S.nx&&S.nx.i===5&&S.t>S.nx.at-20;
 if(S.joinQ.length&&S.t>S.joinQ[0].t){const j=S.joinQ.shift();return fire('arrive',{id:j.id})}
 if(S.t>S.nextArr&&!S.storm&&!last){S.nextArr=S.t+24*(law('open')?1.9:law('shut')?3.4:2.6)*(.8+rnd()*.5)*(alive().length>17?1.7:1);const l=ARRIVE.filter(a=>D>=a.d&&!S.people.some(p=>p.id===a.id)&&!S.flags['ref_'+a.id]&&!(a.need&&!a.need()));if(l.length&&alive().length<21){const a=l[0];return fire('arrive',{id:a.id})}}
 if(S.t>T.big&&!S.storm&&!last&&h>=8&&h<=20){const c=E0('big');T.big=S.t+24*(3.1+rnd()*2.1)*g;if(c)return fire(c)}
 if(S.t>T.small&&h>=7&&h<=21){const pity=S.hope<30||S.disc>70;const c=E0(pity&&chance(.6)||S.t>T.good?'good':'small');if(S.t>T.good)T.good=S.t+24*(2.6+rnd()*2);T.small=S.t+24*(.95+rnd()*.95)*g;if(c)return fire(c)}}
function E0(cls){const l=Object.entries(EVENTS).filter(([k,e])=>e.c===cls&&day()>=(e.d||0)&&!(S.evd[k]>S.t-(e.cd||10)*24)&&!(e.once&&S.evd[k]!==undefined)&&(!e.if||e.if()));let s=l.reduce((a,[,e])=>a+(e.w||1),0)*rnd();for(const[k,e]of l){s-=e.w||1;if(s<=0)return k}return null}
// ---------- 远行 ----------
function exped(dt){for(const e of[...S.exp]){const ps=e.ppl.map(P).filter(p=>!p.dead);if(!ps.length){S.exp.splice(S.exp.indexOf(e),1);continue}if(S.storm?.on&&e.ph!=='at'){e.end+=dt*.8;if(chance(dt*.022*S.storm.lv/3)){const p=pick(ps);if(!e.hitT||S.t-e.hitT>6){e.hitT=S.t;p.hp=Math.max(5,p.hp-22);p.inj=clamp(p.inj+18);if(!ITEMS[p.eq.wear]?.sand&&chance(.4)&&!p.ill)p.ill={k:'sandlung',c:0,t:S.t}}}}
  if(S.t>=e.end){if(e.ph==='go'){e.ph='at';e.end=1e9;fire('site',{e:e.id})}else if(e.ph==='back'){S.exp.splice(S.exp.indexOf(e),1);for(const p of ps){p.away=0;p.r=0;p.yy=0;p.x=5;p.act=null;p.food=Math.min(p.food,45);p.rest=30;if(p.back&&room(p.back)&&room(p.back).slots.includes(null))assign(p.id,p.back)}for(const k in e.loot)add(k,e.loot[k]);emit('return',{e:e.id});const L=Object.entries(e.loot).filter(([,v])=>v>0).map(([k,v])=>RES[k][0]+Math.round(v)).join('、');chron(`${ps.map(p=>p.n).join('、')}从${SITES[e.site].n}回来了${L?`，带回${L}`:''}。`);toast(`远行的人回来了${L?'：'+L:''}`,'gold');mood('all','back','远行的人平安回来了',5,24);if(e.item)S.items[e.item]=(S.items[e.item]||0)+1;if(e.page)pageFound();if(e.join)S.joinQ.push({id:e.join,t:S.t+1})}}}}
export function sendBack(e,loot={},o={}){for(const k in loot)e.loot[k]=(e.loot[k]||0)+loot[k];Object.assign(e,o);e.ph='back';e.t=S.t;e.end=S.t+SITES[e.site].d*12;S.sites[e.site]=(S.sites[e.site]||0)+1}
// ---------- 目标与结局 ----------
import {GOALS} from './events.js';
function goals(){for(let i=0;i<3;i++){const g=GOALS[S.goal];if(!g||!g.ok())return;S.goal++;if(g.rw)for(const k in g.rw)k==='hope'?hope(g.rw[k]):add(k,g.rw[k]);emit('goal',{i:S.goal-1})}}
function fail(dt){const A=alive().filter(p=>!kid(p));if(!A.length)return end('dead');if(S.disc>=99.5){S.revolt=(S.revolt||0)+dt;if(S.revolt>24)return end('exile')}else S.revolt=0;if(S.hope<=.5){S.despair=(S.despair||0)+dt;if(S.despair>24)return end('empty')}else S.despair=0;if(S.disc>=80&&!(S.flags.d80>S.t-72)){S.flags.d80=S.t;fire('angry')}if(S.hope<=15&&!(S.flags.h15>S.t-72)){S.flags.h15=S.t;fire('hopeless')}}
export function end(k){S.over=k;emit('over',{e:k})}
function ending(){const n=alive().length;if(S.pages>=PAGES.length&&tech('organ')&&!law('oath')&&!law('proph'))return end('organ');if(S.flags.boat&&!law('oath'))return end('river');if(law('oath')||law('proph'))return end('dark');if(n<6)return end('few');return end('keep')}
export function goOn(){S.over=null;S.endless=1;S.nx=null;S.nstorm=6}
export const stormInfo=()=>S.storm?.on?{on:1,left:S.storm.end-S.t,lv:S.storm.lv}:S.forecast?{on:0,left:S.forecast.at-S.t,lv:S.forecast.lv,dur:S.forecast.dur,i:S.forecast.i}:null;
