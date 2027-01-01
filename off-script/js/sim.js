// 《脱稿》规则引擎：不依赖画面，全部确定性，Node 里也能跑。
import {FOES,OBJS} from './data.js';
export const W=8,H=8,DX=[0,1,0,-1],DY=[-1,0,1,0];
export const opp=d=>(d+2)%4;
const idx=(x,y)=>y*W+x;
export const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
export const rnd=S=>{let t=S.rng=(S.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];
export const clone=S=>({...S,tiles:S.tiles.slice(),units:S.units.map(u=>({...u,st:{...u.st},cd:u.cd&&{...u.cd},it:u.it&&{...u.it},it2:u.it2&&{...u.it2},up:u.up})),haz:S.haz.map(h=>({...h})),spawn:S.spawn.map(h=>({...h})),out:S.out.map(o=>({...o,u:{...o.u,st:{...o.u.st},cd:{...o.u.cd}}})),cnt:{...S.cnt},used:{...S.used},gim:S.gim,waves:S.waves&&S.waves.map(w=>w.slice()),ko:S.ko.slice()});
export const at=(S,x,y)=>{for(const u of S.units)if(u.x===x&&u.y===y)return u;return null};
export const byId=(S,id)=>S.units.find(u=>u.id===id);
export const tile=(S,x,y)=>S.tiles[idx(x,y)];
export const has=(S,g)=>S.gim.includes(g);
export const heroes=S=>S.units.filter(u=>u.k==='hero');
export const foes=S=>S.units.filter(u=>u.k==='foe');
const HOLE='h',OPEN=S=>S.goal==='clear'||S.goal==='cage'||S.goal==='boss';
export const flies=u=>u.k==='foe'&&FOES[u.t].fly;
// 场边：r 围绳  e 通电围绳  o 缺口  w 护栏
export function edge(S,x,y,d){const e=S.edges;return d===0?e.N[x]:d===2?e.S[x]:d===1?e.E[y]:e.W[y]}

function addHype(S,n,ev){if(n<=0||S.quiet)return;const b=S.hype;S.hype=Math.min(10,S.hype+n);const ov=b+n-S.hype;S.over+=ov;if(ov&&has(S,'fanclub')){S.fc=(S.fc||0)+ov;while(S.fc>=2){S.fc-=2;S.cash++}}ev.push({t:'hype',n,v:S.hype})}
export function addUnit(S,o){const u={id:S.nid++,st:{},...o};S.units.push(u);return u}
export function mkObj(S,t,x,y){const o=OBJS[t];return addUnit(S,{k:'obj',t,x,y,hp:t==='cam'&&has(S,'battery')?o.hp+1:o.hp,max:o.hp})}
export function mkFoe(S,t,x,y,champ){const f=FOES[t];const hp=f.hp+(champ?2:0)+(f.boss?S.bossHp||0:S.foeHp||0);return addUnit(S,{k:'foe',t,x,y,hp,max:hp,champ:champ?1:0,it:null,ord:S.nid})}
function remove(S,u){const i=S.units.indexOf(u);if(i>=0)S.units.splice(i,1);return i>=0}

export function explode(S,x,y,dmg,push,ev,src){
  ev.push({t:'boom',x,y});
  if(has(S,'pyro')&&src!=='puff'){dmg++;push=Math.max(1,push)}
  const L=[];for(let d=0;d<4;d++){const u=at(S,x+DX[d],y+DY[d]);if(u)L.push([u,d])}
  for(const[u,d]of L){if(!S.units.includes(u))continue;if(u.t==='fuse')continue;hurt(S,u,u.t==='cam'||u.t==='vip'?1:dmg,ev,'boom');if(push&&S.units.includes(u))shove(S,u,d,push,ev,{})}
}
export function hurt(S,u,n,ev,src){
  if(!S.units.includes(u)||n<=0)return;
  if(u.k==='hero'){
    if(src==='bump'&&(u.t==='moe'||has(S,'kneepads')))return ev.push({t:'block',id:u.id,x:u.x,y:u.y});
    if(src==='elec'&&u.t==='volta')return;
    if(u.st.guard){u.st.guard=0;return ev.push({t:'block',id:u.id,x:u.x,y:u.y})}
  }
  if(u.k==='foe'){const f=FOES[u.t];if(f.armor&&src==='hit'){n-=f.armor;if(n<=0)return ev.push({t:'block',id:u.id,x:u.x,y:u.y})}
    if(src==='foe'&&has(S,'boobox'))n++;
    if(u.st.marked){n++;}}
  if(u.t==='cam'&&has(S,'sparecam')&&!S.used.sparecam){S.used.sparecam=1;return ev.push({t:'block',id:u.id,x:u.x,y:u.y})}
  const real=Math.min(u.hp,n);u.hp-=n;ev.push({t:'dmg',id:u.id,n,hp:Math.max(0,u.hp),x:u.x,y:u.y,src});
  if(u.t==='cam'){S.signal-=real;S.cnt.cam+=real;ev.push({t:'signal',v:S.signal})}
  if(u.t==='vip')S.cnt.vip+=real;
  if(u.k==='foe'&&src==='foe'){S.cnt.friendly++;addHype(S,1,ev)}
  if(u.hp<=0)die(S,u,ev,src);
  else if(u.t==='mole'&&!u.st.dug)u.st.dug=1;
}
function die(S,u,ev,src){
  if(u.k==='hero'){
    if((u.t==='larry'&&!S.used.larry)){S.used.larry=1;u.hp=1;return ev.push({t:'revive',id:u.id,x:u.x,y:u.y})}
    if(has(S,'loophole')&&!S.used.loophole){S.used.loophole=1;u.hp=1;return ev.push({t:'revive',id:u.id,x:u.x,y:u.y})}
    remove(S,u);S.ko.push(u.t);return ev.push({t:'ko',id:u.id,x:u.x,y:u.y});
  }
  remove(S,u);ev.push({t:'die',id:u.id,x:u.x,y:u.y,k:u.k,ty:u.t,src});
  if(u.k==='foe')scored(S,u,ev,src);
  else if(u.t==='barrel')explode(S,u.x,u.y,2,0,ev,'barrel');
  else if(u.t==='bomb')explode(S,u.x,u.y,1+(u.p||0),1,ev,'bomb');
  else if(u.t==='table')S.cnt.tables++;
  if(u.t==='puff')explode(S,u.x,u.y,1,1,ev,'puff');
  if(u.k==='foe'&&has(S,'afterparty')&&!at(S,u.x,u.y)&&tile(S,u.x,u.y)!==HOLE){const o=mkObj(S,'table',u.x,u.y);ev.push({t:'new',id:o.id,x:u.x,y:u.y})}
}
function scored(S,u,ev,src){
  S.cnt.kills++;S.cnt.actK++;addHype(S,1,ev);
  if(FOES[u.t].boss)S.bossDead=1;
  if(has(S,'dko')&&src==='bump')addHype(S,1,ev);
  if(has(S,'snack')&&S.actor){const a=byId(S,S.actor);if(a&&a.hp<a.max){a.hp++;ev.push({t:'heal',id:a.id,n:1,x:a.x,y:a.y})}}
}
export function ringout(S,u,d,ev,hole){
  ev.push({t:'ringout',id:u.id,x:u.x,y:u.y,d,hole:!!hole,k:u.k});
  if(u.k==='hero'){
    u.hp-=1;if(u.hp<=0){u.hp=0;die(S,u,ev,'out');if(!S.units.includes(u))return;}
    // 从场边爬回来：下回合开始归位
    remove(S,u);S.out.push({u,x:u.x,y:u.y});return;
  }
  if(u.k==='foe'){
    if(FOES[u.t].boss){S.cnt.ring++;S.cnt.actR++;addHype(S,2,ev);hurt(S,u,3,ev,'out');
      if(S.units.includes(u)&&tile(S,u.x,u.y)===HOLE){let b=null,bd=99;for(const[x,y]of FREE(S)){const q=Math.abs(x-u.x)+Math.abs(y-u.y);if(q<bd){bd=q;b=[x,y]}}if(b){ev.push({t:'back',id:u.id,x:b[0],y:b[1]});u.x=b[0];u.y=b[1]}}return}
    remove(S,u);S.cnt.ring++;S.cnt.actR++;addHype(S,2,ev);scored(S,u,ev,'out');
    if(has(S,'greased'))S.cash=(S.cash||0)+1;
    if(has(S,'hotmic'))for(let q=0;q<4;q++){const v=at(S,u.x+DX[q],u.y+DY[q]);if(v&&v.k==='foe'&&v.it){v.it=null;v.it2=null;ev.push({t:'cancel',id:v.id,x:v.x,y:v.y})}}
    if(has(S,'encore')&&S.actor&&S.used.encore!==S.turn){const a=byId(S,S.actor);if(a){S.used.encore=S.turn;S.refund=1}}
    return;
  }
  if(u.t==='cam'){S.signal-=u.hp;S.cnt.cam+=u.hp;ev.push({t:'signal',v:S.signal})}
  if(u.t==='vip')S.cnt.vip+=u.hp;
  remove(S,u);
}
// 位移的核心：推、甩、撞绳、出场、撞桌都走这里
export function shove(S,u,d,n,ev,o={}){
  if(!S.units.includes(u))return;
  if(u.k==='obj'&&OBJS[u.t].fixed){return}
  const yet=S.actor&&(byId(S,S.actor)||{}).t==='yetta';
  if(u.st.rooted&&!o.force){ev.push({t:'stuck',id:u.id,x:u.x,y:u.y});return}
  if(u.k==='foe'){const f=FOES[u.t];if(f.heavy)n-=f.heavy;if(S.actor&&has(S,'steeltoe'))n++;}
  if(n<=0){ev.push({t:'stuck',id:u.id,x:u.x,y:u.y});return}
  let bounced=0,moved=0;const path=[[u.x,u.y]];
  const flush=()=>{if(path.length>1)ev.push({t:'push',id:u.id,path:path.map(p=>p.slice()),d});path.length=0;path.push([u.x,u.y])};
  const bump=n2=>{let b=n2+(o.bump||0)+(yet?1:0);if(u.k==='foe'&&S.actor&&has(S,'bruiser'))b++;return b};
  while(n>0){
    const nx=u.x+DX[d],ny=u.y+DY[d];
    if(!inb(nx,ny)){
      let e=edge(S,u.x,u.y,d);if(e==='o'&&u.k==='hero'&&has(S,'bumpers'))e='r';
      if(e==='o'){flush();ringout(S,u,d,ev);return}
      if(e==='w'){flush();ev.push({t:'wall',id:u.id,d,x:u.x,y:u.y});hurt(S,u,bump(1),ev,'bump');return}
      flush();ev.push({t:'rope',id:u.id,d,x:u.x,y:u.y,elec:e==='e'});
      if(e==='e')hurt(S,u,1,ev,'elec');
      if(u.k==='foe'){if(!bounced){S.cnt.rope++;addHype(S,1,ev)}if(has(S,'tacks'))hurt(S,u,1,ev,'rope')}
      if(!S.units.includes(u)||bounced>=(has(S,'superball')?3:1))return;
      bounced++;d=opp(d);n=has(S,'elastic')?3:2;if(u.k==='foe'&&FOES[u.t].heavy)n=1;continue;
    }
    const v=at(S,nx,ny);
    if(v){
      flush();
      if(v.t==='table'){remove(S,v);S.cnt.tables++;S.cnt.actT++;u.x=nx;u.y=ny;path.push([nx,ny]);flush();ev.push({t:'table',id:v.id,x:nx,y:ny,by:u.id});if(u.k==='foe')addHype(S,1,ev);
        hurt(S,u,(u.k==='hero'?1:2)+(u.k==='foe'&&has(S,'cheap')?1:0)+(u.k==='foe'?(o.bump||0):0),ev,'bump');if(S.units.includes(u))land(S,u,d,ev);return}
      ev.push({t:'bump',a:u.id,b:v.id,x:u.x,y:u.y,d});S.cnt.bump++;
      const both=u.k==='foe'&&v.k==='foe';
      hurt(S,u,(u.k==='hero'?1:bump(1))+(v.t==='cactus'?1:0)+(v.t==='pete'&&u.k==='foe'?1:0),ev,'bump');
      hurt(S,v,v.k==='foe'?1+(o.bump||0)+(yet?1:0)+(S.actor&&has(S,'bruiser')?1:0):1,ev,'bump');
      if(both)addHype(S,1,ev);
      if(both&&has(S,'domino')&&S.units.includes(v)&&(o.dom||0)<6)shove(S,v,d,1,ev,{...o,dom:(o.dom||0)+1});
      return;
    }
    u.x=nx;u.y=ny;moved++;path.push([nx,ny]);
    const t=tile(S,nx,ny);
    if(t===HOLE&&!flies(u)){flush();ringout(S,u,d,ev,true);return}
    if(t==='g'){flush();ev.push({t:'stuck',id:u.id,x:nx,y:ny});return}
    if(t==='i'){continue}          // 冰面不消耗推力
    n--;
  }
  flush();
  if(moved>=3&&u.k==='foe'&&has(S,'boots'))hurt(S,u,1,ev,'bump');
  land(S,u,d,ev);
}
function land(S,u,d,ev){ if(!S.units.includes(u))return;const t=tile(S,u.x,u.y);if(t===HOLE&&!flies(u))ringout(S,u,d,ev,true) }
// 抛到指定格（过顶摔、跳跃砸落）
export function toss(S,u,x,y,d,ev,o={}){
  if(!S.units.includes(u))return;
  if(u.k==='obj'&&OBJS[u.t].fixed)return;
  if(u.k==='foe'&&FOES[u.t].heavy>1){ev.push({t:'stuck',id:u.id,x:u.x,y:u.y});return}
  if(!inb(x,y)){
    // 落点在场外：缺口就出场，围绳就弹回原位并挨一下
    let ex=Math.max(0,Math.min(W-1,x)),ey=Math.max(0,Math.min(H-1,y));
    const e=edge(S,ex,ey,d);
    if(e==='o'){ev.push({t:'toss',id:u.id,fx:u.x,fy:u.y,x,y});ringout(S,u,d,ev);return}
    ev.push({t:'rope',id:u.id,d,x:u.x,y:u.y,elec:e==='e'});if(u.k==='foe'){S.cnt.rope++;addHype(S,1,ev);if(has(S,'tacks'))hurt(S,u,1,ev,'rope')}hurt(S,u,1,ev,e==='e'?'elec':'bump');return;
  }
  const v=at(S,x,y);
  if(v&&v!==u){
    if(v.t==='table'){remove(S,v);S.cnt.tables++;S.cnt.actT++;ev.push({t:'toss',id:u.id,fx:u.x,fy:u.y,x,y});u.x=x;u.y=y;ev.push({t:'table',id:v.id,x,y,by:u.id});if(u.k==='foe')addHype(S,1,ev);hurt(S,u,(u.k==='hero'?1:2)+(has(S,'cheap')?1:0)+(o.bump||0),ev,'bump');land(S,u,d,ev);return}
    ev.push({t:'bump',a:u.id,b:v.id,x:u.x,y:u.y,d});S.cnt.bump++;hurt(S,u,1+(o.bump||0),ev,'bump');hurt(S,v,1+(v.k==='foe'?(o.bump||0):0),ev,'bump');if(u.k==='foe'&&v.k==='foe')addHype(S,1,ev);return;
  }
  ev.push({t:'toss',id:u.id,fx:u.x,fy:u.y,x,y});u.x=x;u.y=y;land(S,u,d,ev);
}
export function cancel(S,u,ev){if(u.k==='foe'&&u.it&&!(FOES[u.t].boss&&FOES[u.t].stubborn)){u.it=null;u.it2=null;ev.push({t:'cancel',id:u.id,x:u.x,y:u.y})}else if(u.it)ev.push({t:'block',id:u.id,x:u.x,y:u.y})}

// ---- 移动 ----
export function reach(S,u,mv,opt={}){
  const res=new Map([[idx(u.x,u.y),[[u.x,u.y]]]]);let Q=[[u.x,u.y]];
  const ghost=opt.ghost;
  for(let s=0;s<mv;s++){const N=[];for(const[x,y]of Q)for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(!inb(nx,ny))continue;const k=idx(nx,ny);if(res.has(k))continue;
    if(S.tiles[k]===HOLE&&!opt.fly&&!ghost)continue;const v=at(S,nx,ny);if(v&&!ghost&&!(v.k===u.k))continue;
    res.set(k,res.get(idx(x,y)).concat([[nx,ny]]));N.push([nx,ny])}Q=N}
  const out=[];for(const[k,p]of res){const x=k%W,y=(k/W)|0;const v=at(S,x,y);if(v&&v!==u)continue;if(S.tiles[k]===HOLE&&!opt.fly)continue;out.push({x,y,p})}
  return out;
}
export const heroMv=(S,u)=>u.st.rooted||grabbed(S,u)?0:u.mv+(has(S,'drink')?1:0)+(S.turn===1&&has(S,'music')?2:0);
export const grabbed=(S,u)=>S.units.some(f=>f.k==='foe'&&FOES[f.t].grab&&Math.abs(f.x-u.x)+Math.abs(f.y-u.y)===1);
export const heroReach=(S,u)=>u.moved?[]:reach(S,u,heroMv(S,u),{ghost:u.t==='sapo'||u.t==='larry'}).filter(t=>t.x!==u.x||t.y!==u.y);
export function doMove(S,id,x,y){const u=byId(S,id),r=heroReach(S,u).find(t=>t.x===x&&t.y===y);if(!r)return null;const ev=[];
  if(u.t==='gloria'&&tile(S,u.x,u.y)==='.'){S.tiles[idx(u.x,u.y)]='g';ev.push({t:'tile',x:u.x,y:u.y,v:'g'})}
  u.x=x;u.y=y;u.moved=1;ev.unshift({t:'walk',id,path:r.p,fly:u.t==='sapo'||u.t==='larry'});return ev}

// ---- 对手的剧本 ----
export const foeDmg=(S,f,base)=>{let d=base+(f.champ?1:0)+(S.foeDmg||0);if(!FOES[f.t].aura&&S.units.some(m=>m.k==='foe'&&FOES[m.t].aura))d++;if(has(S,'cursed'))d=Math.max(1,d-1);return base?d:0};
// 返回这份剧本会打到哪些格子（按现在的站位算）
export function threat(S,f,it=f.it){
  if(!it)return[];const a=it.a,d=it.d,x=f.x,y=f.y,o=[],add=(X,Y)=>{if(inb(X,Y))o.push([X,Y])};
  const L=(d+3)%4,R=(d+1)%4;
  switch(a){
    case'punch':case'foul':add(x+DX[d],y+DY[d]);break;
    case'wide':for(const s of[-1,0,1])add(x+DX[d]+(DX[R]*s),y+DY[d]+(DY[R]*s));break;
    case'reach':for(let i=1;i<=it.n;i++)add(x+DX[d]*i,y+DY[d]*i);break;
    case'shot':case'tongue':case'charge':for(let i=1;;i++){const X=x+DX[d]*i,Y=y+DY[d]*i;if(!inb(X,Y))break;o.push([X,Y]);if(at(S,X,Y))break}break;
    case'beam':case'stampede':for(let i=1;;i++){const X=x+DX[d]*i,Y=y+DY[d]*i;if(!inb(X,Y))break;o.push([X,Y])}break;
    case'lob':add(x+DX[d]*it.n,y+DY[d]*it.n);break;
    case'triple':for(const q of[d,L,R])add(x+DX[q]*it.n,y+DY[q]*it.n);break;
    case'spin':for(let q=0;q<4;q++)add(x+DX[q],y+DY[q]);break;
    case'cross':for(let q=0;q<4;q++)for(let i=1;;i++){const X=x+DX[q]*i,Y=y+DY[q]*i;if(!inb(X,Y))break;o.push([X,Y]);if(at(S,X,Y))break}break;
    case'slam':for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)add(x+DX[d]*it.n+i,y+DY[d]*it.n+j);break;
    case'both':for(const q of[d,opp(d)])for(const s of[-1,0,1])add(x+DX[q]+DX[(q+1)%4]*s,y+DY[q]+DY[(q+1)%4]*s);break;
    case'diag':for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]])for(let n=1;n<=it.n;n++)add(x+i*n,y+j*n);break;
  }
  return o;
}
export function act(S,f,ev){
  const it=f.it;if(!it)return;f.it=null;
  if(tile(S,f.x,f.y)==='s'){ev.push({t:'cancel',id:f.id,x:f.x,y:f.y});return}
  const F=FOES[f.t],d=it.d,dm=foeDmg(S,f,it.dm),src='foe';
  ev.push({t:'atk',id:f.id,a:it.a,d,n:it.n,x:f.x,y:f.y,tiles:threat(S,f,it)});
  const hit=(u,dir,p)=>{if(!u||u===f)return;
    if(it.a==='foul'){if(u.k==='hero'){u.st.foul=1;ev.push({t:'foul',id:u.id,x:u.x,y:u.y})}return}
    if(u.t==='pete'&&['punch','spin','wide'].includes(it.a))hurt(S,f,1,ev,'thorn');
    if(u.k==='hero'&&F.steal&&S.hype>0){S.hype=Math.max(0,S.hype-2);ev.push({t:'hype',n:-2,v:S.hype})}
    hurt(S,u,dm,ev,src);if(p&&S.units.includes(u))shove(S,u,dir,p,ev)};
  const T=threat(S,f,it).map(([X,Y])=>[X,Y,at(S,X,Y)]).filter(t=>t[2]);
  switch(it.a){
    case'shot':case'punch':case'foul':case'lob':case'beam':case'reach':case'wide':case'triple':case'both':case'diag':for(const t of T.reverse())hit(t[2],d,it.p||0);break;
    case'cross':case'spin':for(const t of T){const q=t[0]>f.x?1:t[0]<f.x?3:t[1]>f.y?2:0;hit(t[2],q,it.p||0)}break;
    case'tongue':{const t=T[0];if(t){hurt(S,t[2],dm,ev,src);if(S.units.includes(t[2])){const n=Math.max(Math.abs(t[0]-f.x),Math.abs(t[1]-f.y))-1;if(n>0)shove(S,t[2],opp(d),n,ev)}}break}
    case'charge':{let path=[[f.x,f.y]];for(;;){const X=f.x+DX[d],Y=f.y+DY[d];
        if(!inb(X,Y)){ev.push({t:'walk',id:f.id,path,run:1});if(edge(S,f.x,f.y,d)==='o')ringout(S,f,d,ev);else ev.push({t:'rope',id:f.id,d,x:f.x,y:f.y});break}
        const v=at(S,X,Y);if(v){ev.push({t:'walk',id:f.id,path,run:1});hit(v,d,it.p||0);break}
        f.x=X;f.y=Y;path.push([X,Y]);if(tile(S,X,Y)===HOLE&&!F.fly){ev.push({t:'walk',id:f.id,path,run:1});ringout(S,f,d,ev,true);break}}break}
    case'stampede':{for(const t of T.slice().reverse())if(S.units.includes(t[2]))hit(t[2],d,3);
        let path=[[f.x,f.y]];for(;;){const X=f.x+DX[d],Y=f.y+DY[d];if(!inb(X,Y)||at(S,X,Y))break;f.x=X;f.y=Y;path.push([X,Y]);if(tile(S,X,Y)===HOLE)break}
        ev.push({t:'walk',id:f.id,path,run:1});land(S,f,d,ev);if(!inb(f.x+DX[d],f.y+DY[d])&&S.units.includes(f)&&edge(S,f.x,f.y,d)==='o')ringout(S,f,d,ev);break}
    case'slam':{const X=f.x+DX[d]*it.n,Y=f.y+DY[d]*it.n;if(inb(X,Y)){const c=at(S,X,Y);for(const t of T)if(t[2]!==c){hurt(S,t[2],dm,ev,src);if(S.units.includes(t[2])){const q=Math.abs(t[0]-X)>=Math.abs(t[1]-Y)?(t[0]>X?1:3):(t[1]>Y?2:0);shove(S,t[2],q,1,ev)}}if(c)hurt(S,c,dm+1,ev,src);
        if(S.units.includes(f)&&!at(S,X,Y)&&tile(S,X,Y)!==HOLE){ev.push({t:'toss',id:f.id,fx:f.x,fy:f.y,x:X,y:Y,slam:1});f.x=X;f.y=Y}}break}
  }
  if(F.trail&&S.units.includes(f)&&tile(S,f.x,f.y)==='.'){S.tiles[idx(f.x,f.y)]='f';ev.push({t:'tile',x:f.x,y:f.y,v:'f'})}
}
// 对手移动并定下新剧本
export function plan(S,f,ev,second){
  const F=FOES[f.t];if(f.st.rooted){f.st.rooted=0}
  const mv=f.st.dug?F.mv+2:F.mv;f.st.dug=0;f.st.marked=0;
  const stuck=tile(S,f.x,f.y)==='g'&&!F.fly;
  const R=second||stuck||f._hold?[{x:f.x,y:f.y,p:[[f.x,f.y]]}]:reach(S,f,mv,{fly:F.fly,ghost:F.fly});
  let best=null,bs=-1e9;const ox=f.x,oy=f.y;
  const T=S.units.filter(u=>u.k==='hero'||u.t==='cam'||u.t==='vip'||u.t==='decoy');
  for(const r of R){
    f.x=r.x;f.y=r.y;
    let base=rnd(S)*1.6;const k=idx(r.x,r.y);
    if(S.tiles[k]==='f')base-=3;if(S.haz.some(h=>h.x===r.x&&h.y===r.y))base-=6;if(S.spawn.some(h=>h.x===r.x&&h.y===r.y))base-=5;
    for(let d=0;d<4;d++)if(!inb(r.x+DX[d],r.y+DY[d]))base-=edge(S,r.x,r.y,d)==='o'?.35:.25;
    let near=99;for(const t of T)near=Math.min(near,Math.abs(t.x-r.x)+Math.abs(t.y-r.y));
    base-=F.shy?-Math.min(near,5)*.7:near*.12;
    const opts=[];
    for(const a of F.atk){if(second&&f.it&&a.a===second)continue;for(let d=0;d<4;d++){if((a.a==='spin'||a.a==='cross'||a.a==='diag')&&d)continue;const ns=a.ns||[a.n];for(const n of ns)opts.push({a:a.a,d,n,dm:a.dm,p:a.p||0})}}
    if(!opts.length){if(base>bs){bs=base;best={x:r.x,y:r.y,p:r.p,it:null}}continue}
    for(const o of opts){
      let s=base;const th=threat(S,f,o);if(!th.length)continue;
      if(o.a==='slam'&&!inb(f.x+DX[o.d]*o.n,f.y+DY[o.d]*o.n))continue;
      for(const[X,Y]of th){const u=at(S,X,Y);if(!u||u===f)continue;s+=u.k==='hero'?(u.st.guard?1:3.9)+(u.hp<=o.dm?1:0):u.t==='cam'?3.7:u.t==='vip'?4.5:u.t==='decoy'?4.2:u.k==='foe'?-3:.1}
      if(o.a==='foul')s-=.6;
      if(o.a==='charge'&&!th.some(([X,Y])=>at(S,X,Y)))s-=4;
      if(s>bs){bs=s;best={x:r.x,y:r.y,p:r.p,it:o}}
    }
  }
  f.x=ox;f.y=oy;if(!best)return;
  if(!second){f.x=best.x;f.y=best.y;if(best.p.length>1)ev.push({t:'walk',id:f.id,path:best.p,fly:F.fly})}
  f.it=best.it;if(f.it)ev.push({t:'intent',id:f.id});
}
export const FOE_ORDER=S=>foes(S).sort((a,b)=>a.ord-b.ord);

// 只跑到对手打完为止，用来预演
export function enemyPhase(S,ev){
  S.actor=0;S.quiet=0;
  for(const u of S.units.slice())if(u.t==='bomb'&&S.units.includes(u)){u.hp=0;die(S,u,ev,'boom')}
  for(const u of S.units.slice()){if(!S.units.includes(u)||u.k==='obj')continue;if(tile(S,u.x,u.y)==='f'&&!(u.k==='foe'&&FOES[u.t].fireproof)&&u.t!=='fuse')hurt(S,u,1,ev,'fire')}
  for(const h of S.haz){ev.push({t:'haz',x:h.x,y:h.y,k:h.k});const u=at(S,h.x,h.y);if(u&&!(u.k==='foe'&&FOES[u.t].boss))hurt(S,u,h.d,ev,'haz');
    if(h.k==='lava'&&tile(S,h.x,h.y)==='.'){S.tiles[idx(h.x,h.y)]='f';ev.push({t:'tile',x:h.x,y:h.y,v:'f'})}
    if(h.k==='icicle'&&tile(S,h.x,h.y)==='.'){S.tiles[idx(h.x,h.y)]='i';ev.push({t:'tile',x:h.x,y:h.y,v:'i'})}
    if(h.k==='scrap'&&!at(S,h.x,h.y)&&tile(S,h.x,h.y)==='.'){const o=mkObj(S,'barrel',h.x,h.y);ev.push({t:'new',id:o.id,x:h.x,y:h.y,drop:1})}
  }
  S.haz=[];
  for(const f of FOE_ORDER(S)){if(!S.units.includes(f)||S.signal<=0)continue;const two=f.it2;act(S,f,ev);if(two&&S.units.includes(f)){f.it=two;f.it2=null;act(S,f,ev)}f.it2=null}
}
export function forecast(S){const C=clone(S);const ev=[];enemyPhase(C,ev);return{S:C,ev}}

const FREE=S=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(tile(S,x,y)!==HOLE&&!at(S,x,y)&&!S.haz.some(h=>h.x===x&&h.y===y)&&!S.spawn.some(h=>h.x===x&&h.y===y))o.push([x,y]);return o};
export function script(S,ev){ // 对手走位、定剧本、标记机关与登场点
  for(const f of FOE_ORDER(S)){plan(S,f,ev);const F=FOES[f.t];
    if(F.boss&&f.it&&(F.twice||f.hp<=f.max/2&&F.rage)){const a=f.it;plan(S,f,[],a.a);if(f.it){f.it2=f.it}f.it=a}
  }
  const last=!OPEN(S)&&S.turn>=S.maxTurn;
  if(S.hazK){const n=S.hazN||1;for(let i=0;i<n;i++){const L=FREE(S).concat(heroes(S).map(u=>[u.x,u.y])).filter(([x,y])=>tile(S,x,y)==='.');if(L.length){const[x,y]=pick(S,L);S.haz.push({x,y,k:S.hazK,d:S.hazK==='zap'||S.hazK==='geyser'?1:2});ev.push({t:'hazmark',x,y})}}}
  if(!last){const w=S.waves[S.turn-1]||[];for(const t of w){if(foes(S).length+S.spawn.length>=S.cap)break;const L=FREE(S).filter(([x,y])=>tile(S,x,y)==='.'&&(S.spawnSide==null||y<=3));if(!L.length)break;const[x,y]=pick(S,L);S.spawn.push({x,y,t:t.replace('*',''),c:t.includes('*')});ev.push({t:'spawnmark',x,y})}}
}
export function endTurn(S){
  const ev=[{t:'phase',v:'foe'}];enemyPhase(S,ev);
  if(S.goal==='vip'&&!S.units.some(u=>u.t==='vip'))S.failed=1;
  for(const h of heroes(S)){if(S.goal==='belt'&&S.belt&&h.x===S.belt.x&&h.y===S.belt.y){S.cnt.belt++;ev.push({t:'belt',id:h.id,n:S.cnt.belt})}}
  check(S,ev);if(S.over2)return ev;
  // 登场
  const again=[];for(const s of S.spawn){const u=at(S,s.x,s.y);if(u){ev.push({t:'blockspawn',x:s.x,y:s.y,id:u.id});hurt(S,u,1,ev,'spawn');again.push(s.t+(s.c?'*':''));continue}const f=mkFoe(S,s.t,s.x,s.y,s.c);ev.push({t:'new',id:f.id,x:s.x,y:s.y,foe:1})}
  S.spawn=[];if(again.length&&S.waves[S.turn])S.waves[S.turn]=S.waves[S.turn].concat(again.slice(0,1));
  S.turn++;
  // 被扔出去的主角爬回来
  for(const o of S.out){let bx=null,bd=99;for(const[x,y]of FREE(S)){const q=Math.abs(x-o.x)+Math.abs(y-o.y);if(q<bd&&tile(S,x,y)!=='f'){bd=q;bx=[x,y]}}if(bx){o.u.x=bx[0];o.u.y=bx[1];S.units.push(o.u);ev.push({t:'back',id:o.u.id,x:bx[0],y:bx[1]})}}
  S.out=[];
  if((S.goal==='boss'&&S.turn>9)||((S.goal==='clear'||S.goal==='cage')&&S.turn>6)){S.signal--;S.cnt.cam++;ev.push({t:'signal',v:S.signal,late:1})}
  check(S,ev);if(S.over2)return ev;
  if(S.turn>S.maxTurn&&!OPEN(S)){S.over2='win';ev.push({t:'bell'});return ev}
  ev.push({t:'phase',v:'hero'});
  for(const h of heroes(S)){h.moved=0;h.acted=h.st.foul?1:0;h.fouled=h.st.foul?1:0;h.st={};for(const k in h.cd)if(h.cd[k]>0)h.cd[k]--;
    if(has(S,'cooler')&&S.turn===3&&h.hp<h.max){h.hp++;ev.push({t:'heal',id:h.id,n:1,x:h.x,y:h.y})}}
  // 临时烟雾散去
  for(let i=0;i<64;i++)if(S.tiles[i]==='s')S.tiles[i]='.';
  script(S,ev);check(S,ev);
  return ev;
}
export function check(S,ev){
  if(S.over2)return;
  if(S.signal<=0){S.signal=0;S.over2='dead';ev.push({t:'offair'});return}
  if(S.goal==='boss'&&S.bossDead){S.over2='win';ev.push({t:'bell'});return}
  if(!heroes(S).length&&!S.out.length){S.over2='lose';ev.push({t:'wipe'});return}
  if((S.goal==='clear'||S.goal==='cage')&&!foes(S).length&&!S.spawn.length&&!S.waves.slice(S.turn-1).some(w=>w&&w.length)){S.over2='win';ev.push({t:'bell'})}
}
export {idx,FREE,remove,die,addHype,land};
