const{open}=require('./shot.js');
const skill=+(process.argv[2]||.8),talk=process.argv[3]==='talk',mode=process.argv[4]||'story',diff=+(process.argv[5]||1);
(async()=>{const{p,close}=await open();p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
const res=await p.evaluate(async([skill,talk,mode,diff])=>{
 const dt=1/30;let out=[];const seed=()=>Math.random();
 // 弹幕躲避
 function sim(B,w,vx,vy,dead){let c=0;const sp=196,b=w.box;let x=w.x,y=w.y;for(let t=.05;t<=.62;t+=.095){if(!dead){x=clamp(w.x+vx*sp*t,b.x-b.w/2+12,b.x+b.w/2-12);y=clamp(w.y+vy*sp*t,b.y-b.h/2+15,b.y+b.h/2-13)}for(const q of w.bul){if(q.hush)continue;const k=q.k;if(k==='m'||k==='n'||k==='h'){if(!dead){const d=Math.hypot(q.x+q.vx*t-x,q.y+q.vy*t-y);if(d<26)c-=2.2;else c+=Math.min(.3,d*.0006)}continue}if((k==='w')===dead)continue;const wt=1.4-t;let on=false;
   if(q.ty==='beam'){const tt=q.t+t;if(tt>q.warn-.04&&tt<q.life){const ix=Math.max(0,Math.abs(x-q.x)-q.w/2),iy=Math.max(0,Math.abs(y-q.y)-q.h/2);on=Math.hypot(ix,iy)<8}else if(tt<=q.warn){const ix=Math.max(0,Math.abs(x-q.x)-q.w/2),iy=Math.max(0,Math.abs(y-q.y)-q.h/2);if(Math.hypot(ix,iy)<8)c+=.4}}
   else if(q.ty==='ring'){const R=q.R+q.v*t,a=Math.atan2(y-q.y,x-q.x),dd=Math.abs(((a-q.gap+Math.PI*3)%TAU)-Math.PI);on=Math.abs(Math.hypot(x-q.x,y-q.y)-R)<14&&dd>q.gw/2-.08}
   else if(q.ty==='txt'){on=Math.abs(x-q.x-q.vx*t)<q.w/2+9&&Math.abs(y-q.y-q.vy*t)<q.h/2+9}
   else{const d=Math.hypot(q.x+q.vx*t-x,q.y+q.vy*t+(q.ay||0)*t*t/2-y);on=d<q.r+9;if(d<q.r+22)c+=.12}
   if(on)c+=7*wt}}if(dead)c+=1.1+(B.nerve<15?3:0);else c+=(Math.abs(x-b.x)/b.w+Math.abs(y-b.y)/b.h)*.35;return c}
 const DIR=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
 let think=0,cur=[0,0,false],last=null,hold={},stats={turn:0};
 const set=(k,v)=>{if(v&&!Inp.d[k])press(k);else if(!v&&Inp.d[k])release(k)};
 const tap=k=>{Inp.p[k]=true};let cd=0,wT=null;
 function bot(){const top=Eng.over[Eng.over.length-1];cd-=dt;
  if(top instanceof Dialog){if(top.n<3)return;tap('a');return}
  if(top instanceof Choice){if(cd>0||top.t<.2)return;cd=.3;top.i=window.pickC?window.pickC(top):0;tap('a');return}
  if(top instanceof CorpseGame){set('b',top.on||(top.next<.12&&!top.on));return}
  if(top instanceof ClawGame){if(top.st===0){const t=top.toys[2],d=t.x-top.x;Inp.ax=clamp(d/12,-1,1);if(Math.abs(d)<5&&top.t>.5)tap('a')}else if(top.st===2)Inp.ax=clamp(-(top.bal||0)*3-(top.bv||0)*2,-1,1);else Inp.ax=0;return}
  Inp.ax=Inp.ay=0;const B=Eng.scene;if(!(B instanceof Battle)){return}
  if(B.wv){const w=B.wv;think-=dt;if(think<=0){think=.1+Math.random()*.08*(2-skill);if(Math.random()<skill){let best=1e9;for(const d of DIR){const c=sim(B,w,d[0],d[1],false)+(d[0]===cur[0]&&d[1]===cur[1]?-.1:0);if(c<best){best=c;cur=[d[0],d[1],false]}}if(!B.noDead&&B.nerve>4){const c=sim(B,w,0,0,true);if(c<best-.2)cur=[0,0,true]}}else if(Math.random()<.4)cur=[...pick(DIR),false]}Inp.ax=cur[2]?0:cur[0];Inp.ay=cur[2]?0:cur[1];set('b',cur[2]);return}
  set('b',false);
  if(B.widget){const w=B.widget;if(w!==wT){wT=w;w.err=(Math.random()<skill?rnd(-.04,.04):rnd(-.14,.14))}
   if(w.k==='moxie'){if((w.p||0)>.72+w.err)tap('a')}else if(w.k==='grace'){if((w.p||1)<.24+w.err)tap('a')}else if(w.k==='flick'){set('a',w.h<.8+w.err)}else{const N=[.5,.86,1.22];if(w.i<3&&w.t>N[w.i]+w.err*.7)tap('a')}return}
  set('a',false);if(cd>0)return;cd=.12;
  if(B.list){tap('a');return}
  if(B.cmd){const p=B.act;const low=B.P.filter(q=>S.hp[q.k]>0&&S.hp[q.k]<stat(q.k).hp*.4),dn=B.P.filter(q=>S.hp[q.k]<=0);
   // 直接构造选择：绕开菜单按键，走同一执行逻辑
   const e=B.foes()[0],av=SKILLS[p.k].filter(s=>S.lv>=s.lv&&B.nerve-B.cost(s)>=18);let a=null;const has=n=>av.find(s=>s.n===n);
   const use=(it,t)=>{S.items[it]--;return{t:'item',p,it,a:t}};
   if(dn.length&&S.items.salts>0)a=use('salts',dn[0]);else if(dn.length&&has('安可')){a={s:has('安可')}}
   else if(low.length){const h=has('员工福利')||has('特写镜头')||has('安可')||has('垃圾桶盛宴');if(h)a={s:h,e:low[0]};else if(S.items.pie>0&&low.length>1)a=use('pie');else if(S.items.hotdog>0)a=use('hotdog',low[0]);else if(S.items.soda>0&&S.hp[low[0].k]<stat(low[0].k).hp*.3)a=use('soda',low[0])}
   if(!a&&talk&&e){const q=e.b.talk.findIndex((q,i)=>q.p>0&&!e.used[i]);if(q>=0&&B.P.indexOf(p)<2)a={t:'talk',p,e,q};else if(e.b.big&&e.set<100&&B.P.indexOf(p)<1)a={t:'talk',p,e,q:-2}}
   if(!a){if(p.k==='flick'&&has('聚光灯')&&!(e.st.spot>0)&&e.hp>60)a={s:has('聚光灯'),e};else if(p.k==='buck'&&has('乡村老歌')&&!(B.song>0)&&e.b.big)a={s:has('乡村老歌')};else{const s=has('全垒打')||has('加急处理')||has('最后一卷');if(s&&B.nerve>50)a={s,e}}}
   if(!a)a=B.nerve<12?{t:'def',p}:{t:'atk',p,e};if(a.s){a={t:'skill',p,s:a.s,e:a.e,c:B.cost(a.s)};B.nerve-=a.c}
   B._pick=a;tap('b')}}
 // 指令替换：机器人用 _pick
 const oc=Battle.prototype.command;Battle.prototype.command=async function(p){this.act=p;this.cmd={i:0};this._pick=null;await until(()=>this._pick);this.cmd=null;Inp.p={};return this._pick};
 const oh=Battle.prototype.hitP;Battle.prototype.hitP=function(q){const a=this.wv.inv;oh.call(this,q);if(a<=0&&this.wv)this.nh=(this.nh||0)+1};
 let clock=0,tries=0;Eng.auto=()=>{clock+=dt;bot()};
 const or=Battle.prototype.run;Battle.prototype.run=async function(){const t0=clock,h0=S.party.map(k=>S.hp[k]);const r=await or.call(this);out.push(`${this.id.padEnd(9)} ${r==='win'?'胜':'败'} 级${S.lv} 回合${this.turn} 中弹${this.nh||0} 用时${Math.round(clock-t0)}s 剩余血${S.party.map(k=>Math.round(S.hp[k]/stat(k).hp*100)).join('/')} ${this.E.map(e=>e.out||'-').join(',')} 硬币${S.coins}`);if(r!=='win')tries++;return r};
 const run=async(f,max=900)=>{let n=0;while(!f()){tick(dt);for(let i=0;i<8;i++)await null;if(++n>max/dt)throw new Error('超时 '+(Eng.scene&&Eng.scene.constructor.name)+' '+S.map+' busy'+(WLD&&WLD.busy)+' over'+Eng.over.map(o=>o.constructor.name+(o.lines||'')))}};
 if(mode==='story'){newGame();window.pickC=c=>{if(c.o.title&&c.o.title.includes('难度'))return diff;if(c.o.title&&c.o.title.includes('这是一个结局'))return 1;return 0};await run(()=>WLD&&S.map==='road'&&!WLD.busy&&!Eng.over.length);
  const reach=(tx,ty,r)=>{const st=10,k=(x,y)=>x+','+y,q=[[Math.round(S.x/st),Math.round(S.y/st)]],seen=new Set([k(...q[0])]);while(q.length){const[x,y]=q.shift();if(Math.hypot(x*st-tx,(y*st-ty)*1.25)<r)return[x*st,y*st];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+a,y+b];if(!seen.has(k(...n))&&(WLD.can(n[0]*st,n[1]*st))){seen.add(k(...n));q.push(n)}}}return null};
  const to=async(id,o={})=>{await run(()=>!WLD.busy&&!Eng.over.length);WLD.safe=2;const e=WLD.ents.find(e=>e.id===id&&WLD.vis(e));if(!e){out.push('!! 找不到 '+id+' @'+S.map);return}let[x,y]=e.zone?[e.zone[0]+e.zone[2]/2,e.zone[1]+e.zone[3]/2]:[e.x,e.y];const R=e.zone?14:(e.r||WLD.m.h*.8)*.75;const pos=reach(x,y,R);if(!pos){out.push('!! 走不到 '+id+' @'+S.map);if(e.zone)[S.x,S.y]=[x,y];else[S.x,S.y]=[x,y+10]}else[S.x,S.y]=pos;
   if(e.foe){WLD.safe=0;S.x=e.x;S.y=e.y+3;await run(()=>WLD.busy);await run(()=>!WLD.busy&&!Eng.over.length)}
   else if(e.zone){[S.x,S.y]=[clamp(S.x,e.zone[0]+1,e.zone[0]+e.zone[2]-1),clamp(S.y,e.zone[1]+1,e.zone[1]+e.zone[3]-1)];await run(()=>WLD.busy,5);await run(()=>!WLD.busy&&!Eng.over.length)}
   else if(o.dead){press('b');await run(()=>WLD.busy,5);release('b');await run(()=>!WLD.busy&&!Eng.over.length)}
   else{await run(()=>WLD.near,1).catch(()=>{});if(WLD.near&&WLD.near.id!==id)out.push(`!! ${id} 被 ${WLD.near.id||WLD.near.label} 抢了提示`);WLD.near=e;const bz=WLD.busy;WLD.run(()=>e.act(e));await run(()=>!WLD.busy&&!Eng.over.length)}};
  const healN=async()=>{for(const k of S.party)S.hp[k]=stat(k).hp;const buy=(k,c,n)=>{while((S.items[k]||0)<n&&S.coins>=c){S.items[k]=(S.items[k]||0)+1;S.coins-=c}};buy('salts',22,1);buy('hotdog',16,3)};
  const seqs=['r1','phone','r2','r3','xe','ice','office','madge','xo','xw','r4','xw','flick','heal','d1','teen','d2','teen','d3','d5','d6','m_dice','door','orson','xs','heal','d4','xs','xe','office','madge','jukebox?','xo','xe','buck','a1','a2','a3','a4','claw','heal','tent','lucky','xs','a5','xs','office','madge','xo','r104','l1','l2','heal','jan2','lift','v1','v2','v3','v4','heal','copier','bdoor','xw','truck','xe','office','madge'];
  try{for(let s of seqs){if(s.endsWith('?'))continue;if(S.flags.end)break;if(s==='lift')await to('lift',{dead:true});else if(s==='heal'||s==='ice'){await healN()}else await to(s);if(/^b|orson|lucky|truck|late/.test(s))await healN()}
   if(S.map==='dawn'){await to('late')}out.push('状态 '+JSON.stringify({map:S.map,sign:S.sign,end:S.flags.end,guest:Object.keys(S.flags).filter(k=>k.startsWith('g_')&&S.flags[k]).length,time:Math.round(S.time)}))}catch(e){out.push('ERR '+(e.message||e))}
  out.push('总时长(分) '+(clock/60).toFixed(1)+' 失败次数 '+tries)}
 return out},[skill,talk,mode,diff]);
console.log(res.join('\n'));console.log([...new Set(p.errs)].slice(0,6).join('\n')||'无报错');await close()})().catch(e=>{console.log(e.message.slice(0,600));process.exit(1)});
