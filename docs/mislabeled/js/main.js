import {View} from './view.js';
import {parse,act,key,L,DX,DY,next,objAt,eff,toDef,TCODE,LCODE} from './engine.js';
import {INFO,drawLabel} from './labels.js';
import {FLOORS,ENDING,FINAL_ID} from './levels.js';
import * as A from './audio.js';
const $=q=>document.querySelector(q), el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const KEY='mislabeled.v1'; let save={solved:{},gold:{},seen:{},said:{},label:'',night:0,daily:{},mus:.55,sfx:.8,vo:1,q:'auto',warn:true,all:false};
try{ Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}};
const view=new View($('#c')); window.__g={view,get st(){return st;},get lv(){return lv;},save}; view.onSfx=A.sfx;
let mode='load',lv,st,start,hist=[],steps=0,cur=null,busy=0,queue=[],over=false,demo=null,bank=null,idle=0,deadAt=null,helpUsed=false;
const labCv={}; const lab=(l,cv)=>{ const s=labCv[l]||(labCv[l]=drawLabel(l,320)); const c=cv.getContext('2d'); c.clearRect(0,0,cv.width,cv.height); c.drawImage(s,0,0,cv.width,cv.height); };

/* ───── 求解 Worker ───── */
let wk,wid=0; const wcb=new Map(); try{ wk=new Worker('js/worker.js',{type:'module'}); wk.onmessage=e=>{const f=wcb.get(e.data.id);wcb.delete(e.data.id);f&&f(e.data);}; }catch(e){}
const ask=(l,s)=>new Promise(r=>{ if(!wk)return r({over:true}); const id=++wid; wcb.set(id,r); wk.postMessage({id,lv:{...l},st:s}); });

/* ───── 场景切换 ───── */
const iris=(col,cb)=>{ const e=$('#iris'),t0=performance.now(); const [x,y]=view.lv&&mode==='game'?view.heroScreen():[innerWidth/2,innerHeight/2]; const R=Math.hypot(innerWidth,innerHeight); let done=false; const f=n=>{ const k=(n-t0)/420; let r; if(k<1)r=R*(1-k)**2; else { if(!done){done=true;cb();} r=R*Math.min(1,(k-1.15))**2; if(k<1.15)r=0; } if(k>2.15){e.style.background='';return;} e.style.background=`radial-gradient(circle at ${x}px ${y}px,transparent ${r}px,${col} ${r+1.5}px)`; requestAnimationFrame(f); }; requestAnimationFrame(f); };
const show=id=>{ for(const s of['title','map','night','ed','hud'])$('#'+s).hidden=s!==id; hush(); };
function goTitle(){ mode='title'; show('title'); A.music('title'); demoStart(); $('#bPlay').textContent=Object.keys(save.solved).length?'继续':'开始'; }
function demoStart(){ const d=ENDING.demo; const p=parse(d); lv=p.lv; st=p.st; start=st; const n=innerWidth; view.offX=n>820?-lv.w*.30:0; view.pit=.86; view.zoom=n>820?1.0:1.35; view.build(lv,st,d.th,{seed:3}); view.zoom=1; demo={seq:d.sol,i:0,t:2.2}; }
const allLv=()=>FLOORS.flatMap((f,fi)=>f.levels.map((l,i)=>({...l,fi,i,f})));
const find=id=>allLv().find(l=>l.id===id);
const solvedIn=f=>f.levels.filter(l=>save.solved[l.id]).length;
const open=fi=>save.all||fi===0||solvedIn(FLOORS[fi-1])>=Math.min(5,FLOORS[fi-1].levels.length);
function goMap(){ mode='map'; view.pit=undefined; view.offX=0; show('map'); A.music('title'); const w=$('#floors'); w.innerHTML=''; const tot=allLv().length,n=Object.keys(save.solved).length; $('#mapStat').textContent=`已放行 ${n} / ${tot}　金章 ${Object.keys(save.gold).length}`;
  let fresh=false; [...FLOORS].reverse().forEach(f=>{ const fi=FLOORS.indexOf(f), ok=open(fi), r=el('div','fl'+(ok?'':' lock')); r.style.background=f.color; r.append(el('div','nm',`<b>${f.en}</b><strong>${f.zh}</strong><small>${ok?`${solvedIn(f)} / ${f.levels.length}`:'楼下再放行几件就开门'}</small>`)); const ws=el('div','wins');
    f.levels.forEach((l,i)=>{ const b=el('button','win'+(save.solved[l.id]?' on':'')+(l.extra?' x':''),`${i+1}${save.gold[l.id]?'<i>金</i>':''}`); b.title=l.title+(l.extra?'（选做，较难）':''); b.setAttribute('aria-label',`${f.zh} ${i+1} ${l.title}`); b.disabled=!ok; b.dataset.id=l.id; b.onclick=()=>{A.sfx('ui');enter(l.id);}; ws.append(b); }); r.append(ws); w.append(r); });
  const nx=allLv().find(l=>!save.solved[l.id]&&!l.extra&&open(l.fi)); if(nx){ const b=w.querySelector(`[data-id="${nx.id}"]`); b.classList.add('new'); setTimeout(()=>b.scrollIntoView({block:'center'}),30);} }
function enter(id,fromWin){ const l=find(id), go=()=>{ iris(l.f.color,()=>load(l.def,{...l,th:l.f.theme,mus:l.f.music,no:`${l.fi+1} - ${l.i+1}`})); };
  if(!save.seen['f'+l.fi]){ save.seen['f'+l.fi]=1; persist(); floorCard(l.f,l.fi,go); } else go(); }
function floorCard(f,fi,go){ const c=$('#card'); c.hidden=false; c.style.background=f.color; c.innerHTML=`<div class="rays"></div><div class="big">${fi+1}</div><div class="tx"><b>${f.en}</b><h2>${f.zh}</h2><p>${f.blurb}</p><canvas width="260" height="260"></canvas></div>`; lab(f.label,c.querySelector('canvas')); A.sfx('stamp'); if(f.vo)A.voice(f.vo); let once=0; c.onclick=()=>{ if(once++)return; c.hidden=true; go(); }; c.tabIndex=0; c.focus(); }
function load(def,info){ mode='game'; cur=info; const p=parse(def); lv=p.lv; st=p.st; start=st; hist=[]; steps=0; over=false; queue=[]; demo=null; deadAt=null; helpUsed=false; idle=0; demoTok++; doorTold=false; held.clear(); view.pit=undefined; view.offX=0; show('hud'); $('#hNo').textContent=info.no||''; $('#hT').textContent=info.title||''; view.build(lv,st,info.th??0,{seed:(info.seed||(info.no||'x').charCodeAt(0)*31+(info.i||0)*7+11)}); busy=1.0+lv.n*.05; A.music(info.mus||'title'); ui(); markDead(false);
  if(info.say&&!save.said[info.id]) setTimeout(()=>{ if(cur===info&&mode==='game'&&!over)say(info.say.map((t,k)=>({t,v:`${info.id}_${k}`})),()=>{save.said[info.id]=1;persist();}); },1300); }

/* ───── 台词 ───── */
let sayQ=[],sayT=0,sayEnd=null; function say(lines,end){ sayQ=lines.slice(); sayEnd=end; nextSay(); }
function nextSay(){ clearTimeout(sayT); const s=sayQ.shift(), b=$('#say'); if(!s){ b.classList.remove('on'); view.talking=false; A.stopVoice(); const e=sayEnd;sayEnd=null;e&&e(); return; } b.querySelector('p').textContent=s.t; b.classList.add('on'); view.talking=true; const hold=1700+s.t.length*135; const ok=A.voice(VO.has(s.v)?s.v:null,()=>{ clearTimeout(sayT); view.talking=false; sayT=setTimeout(nextSay,650); }); sayT=setTimeout(()=>{ view.talking=false; nextSay(); },ok?hold+9000:hold); }
function hush(){ sayQ=[]; sayEnd=null; clearTimeout(sayT); $('#say').classList.remove('on'); view.talking=false; A.stopVoice(); }
let VO=new Set();

/* ───── 操作 ───── */
const WHY={hands:'手里还拿着标签，不能离开。先把它贴到别的东西上。',water:'水太深，没有能踩的东西。',trap:'你现在太沉，活板门承受不住。',heavy:'这只箱子太沉，推不动。',door:'出口就在面前。再走一步就能离开，也可以把这张“出口”撕下来。',rivet:'这张标签是铆死的，撕不下来。',blank:'两边都是空白，没有标签可换。',unsafe:'在这里交换会有危险，请换个位置再试。',all:'还有空白箱子没有离开，让它们先走。',slippery:'脚下太滑，推不动东西。',fixed:'出口是固定的，推不动。',nothing:'',gate:'门关着。同色的踏板全部用沉重的东西压住，门才会开。',ice:'冰挡住了路，需要用“滚烫”融化。',dry:'纸墙挡住了路，只有“虚无”的东西才能穿过去。',blocked:'前面有东西挡着，推不动。'};
let toastT; const toast=(t,ms=2400)=>{ if(!t)return; const e=$('#toast'); e.textContent=t; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),ms); };
let demoTok=0,doorTold=false; const paused=()=>!$('#dlg').hidden||!$('#card').hidden;
function input(a){ if(mode!=='game'||over||paused())return; idle=0; demoTok++; if(busy>.05){ if(queue.length<3)queue.push(a); return; } doAct(a); }
function doAct(a,isDemo){ const r=act(lv,st,a); if(!r.s){ if(r.why==='wall'||r.why==='blocked'&&a<4){view.finish();view.bump(a,r.why);busy=.1;} else {view.refuse(r.why);busy=.12;} if(!isDemo)toast(WHY[r.why]); return false; }
  const turnOnly=r.ev.every(e=>e.k==='turn'||e.k==='bump'); if(!isDemo){ hist.push({st,steps}); if(hist.length>3000)hist.shift(); } const s0=st; st=r.s; steps++; if(r.why&&turnOnly&&!isDemo&&r.why!=='wall'&&!(r.why==='door'&&doorTold)){ toast(WHY[r.why]); if(r.why==='door')doorTold=true; } else if(turnOnly&&!isDemo&&!save.seen.turn&&r.ev[0].k==='turn'&&facing()>=0){ save.seen.turn=1; persist(); toast('碰到箱子会先转身，朝同一个方向再按一次才会推。',3600); }
  if(st.won){ view.play(s0,r,a); view.finish(); over=true; queue=[]; view.win(s0,r.ev,()=>isDemo?null:won()); return true; }
  busy=view.play(s0,r,a); if(turnOnly)busy=.05; if(!isDemo){ ui(); checkDead(); } return true; }
function undo(){ if(mode!=='game'||over||!hist.length)return; demoTok++; const h=hist.pop(); st=h.st; steps=h.steps; helpUsed=helpUsed||!!h.help; queue=[]; view.reset(st); busy=0; A.sfx('undo'); ui(); checkDead(); }
function restart(){ if(mode!=='game'||over||st===start)return; demoTok++; hist.push({st,steps,help:helpUsed,re:1}); helpUsed=false; st=start; steps=0; queue=[]; view.reset(st); busy=0; A.sfx('undo'); ui(); checkDead(); }
let deadTok=0; async function checkDead(){ const tok=++deadTok, l=lv, s=st; markDead(false); if(!save.warn)return; await new Promise(r=>setTimeout(r,350)); if(tok!==deadTok)return; const r=await ask(l,s); if(tok!==deadTok||mode!=='game')return; deadAt=!r.sol&&!r.over; }
function markDead(v){ if(!v)deadAt=null; $('#hUndo').classList.toggle('dead',!!v); }
/* 面前是什么 */
function facing(){ const t=next(lv,st.hp,st.hd); return t<0?-1:objAt(lv,st,t); }
function ui(){ const h=$('#hand'); h.classList.toggle('off',!st.hl); if(st.hl){ lab(st.hl,h.querySelector('canvas')); h.querySelector('b').textContent=INFO[st.hl].zh; h.querySelector('p').textContent=INFO[st.hl].self; }
  const i=facing(), f=$('#face'), l=i>=0?st.ol[i]:0; f.classList.toggle('off',!l); if(l){ lab(l,f.querySelector('canvas')); f.querySelector('b').textContent=INFO[l].zh+(lv.fixed[i]?'（铆死）':''); f.querySelector('p').textContent=INFO[l].obj; }
  const can=i>=0&&!lv.fixed[i]&&(l||st.hl); const b=$('#swapB'); b.classList.toggle('off',!can); b.firstChild.textContent=can?(l&&st.hl?'交换':l?'撕下来':'贴上去'):'交换'; $('#hUndo').disabled=!hist.length; }

/* ───── 过关 ───── */
function won(){ if(cur.test){ dlg(`<div class="stampd">PASSED</div><h3>走得通</h3><p>用了 ${steps} 步。</p>`,[['回到编辑器',()=>{show('ed');mode='ed';}]]); return; }
  if(cur.night){ save.night=(save.night||0)+1; if(cur.daily){ const k=today(); if(save.daily.k!==k)save.daily={k,d:{}}; save.daily.d[cur.di]=1; } persist(); dlg(`<div class="stampd">CLEARED</div><h3>处理完毕</h3>`,[cur.daily?['回到夜班',goNight]:['再来一件',()=>rnd(cur.lvl)],...(cur.daily?[]:[['收工',goNight]])]); return; }
  const gold=steps<=cur.par&&!helpUsed, first=!save.solved[cur.id]; save.solved[cur.id]=Math.min(steps,save.solved[cur.id]||1e9); const newG=gold&&!save.gold[cur.id]; if(gold)save.gold[cur.id]=1; persist(); if(gold)setTimeout(()=>A.sfx('gold'),250);
  if(cur.id===FINAL_ID&&first){ ending(); return; }
  const n=nextId(); const after=cur.after&&first?`<p>${cur.after}</p>`:''; dlg(`<div class="stampd${gold?' g':''}">${gold?'FIRST CLASS':'RELEASED'}</div><h3>${cur.title}</h3>${after}<p>${gold?'这已经是最短的走法，盖金章。':`走了 ${steps} 步，最短的走法是 ${cur.par} 步。`}</p>`,[n?['下一件',()=>enter(n)]:['回到楼层',goMap],['回到楼层',goMap],['再走一遍',()=>enter(cur.id)]].slice(n?0:1)); if(after&&cur.vo2)A.voice(cur.vo2); }
function nextId(){ const a=allLv(), i=a.findIndex(l=>l.id===cur.id); for(let k=i+1;k<a.length;k++) if(!save.solved[a[k].id]&&open(a[k].fi)&&!a[k].extra) return a[k].id; for(const l of a) if(!save.solved[l.id]&&open(l.fi)) return l.id; return null; }
function dlg(html,btns,cls){ const d=$('#dlg'),b=d.querySelector('.box'); b.innerHTML=html; const r=el('div','row'); btns.forEach(([t,f],i)=>{ const x=el('button','btn'+(i===0?' red':''),t); x.onclick=()=>{A.sfx('ui');d.hidden=true;f&&f();}; r.append(x); }); b.append(r); d.hidden=false; r.firstChild.focus({preventScroll:true}); }

/* ───── 提示 ───── */
async function hint(){ if(mode!=='game'||over)return; const l=lv,s=st; const r=await ask(l,s); if(st!==s)return; const dead=!r.sol&&!r.over;
  if(dead){ dlg(`<h3>这个局面走不通了</h3><p>有东西丢了，或者被推到了没法再用的地方。可以直接退回到最后一个还能通关的时刻。</p>`,[['退回去',async()=>{ await rewind(); }],['我自己想',null]]); return; }
  const bt=[['演示下一步',()=>{helpUsed=true;showNext(r.sol);}],['我自己想',null]]; dlg(`<h3>提示</h3><p>${cur.hint||'从出口往回想：最后一步之前，你手里必须是空的。那么最后一张标签应该贴在哪里？'}</p><p>看演示的话，这一次就不盖金章了。</p>`,bt); }
async function rewind(){ if(!hist.length){ toast('这个布局从一开始就走不通。'); return; } let lo=0,hi=hist.length-1; for(let i=hi;i>=0;i--)if(hist[i].re){lo=Math.min(i+1,hi);break;} const ok=async i=>{const r=await ask(lv,hist[i].st);return !!r.sol||r.over;}; while(lo<hi){ const m=(lo+hi+1)>>1; if(await ok(m))lo=m; else hi=m-1; } hist.length=lo+1; undo(); toast('已退回到还有解的地方'); }
async function showNext(sol){ const tok=++demoTok, seq=[]; queue=[]; held.clear(); for(const a of sol){ seq.push(a); if(a===4||seq.length>=9)break; } for(const a of seq){ while(busy>.02&&tok===demoTok)await new Promise(r=>setTimeout(r,30)); if(tok!==demoTok||mode!=='game'||over||paused())return; hist.push({st,steps}); const s=st; doAct(a,true); if(st===s){hist.pop();} if(st.won){ over=true; setTimeout(won,900); return; } ui(); await new Promise(r=>setTimeout(r,190)); } checkDead(); }

/* ───── 点击走路 ───── */
function route(p){ const sig=s=>s.op.join()+'|'+s.ol.join()+'|'+s.hl+'|'+s.melt, g0=sig(st), q=[[st,[]]], seen=new Set([st.hp]); for(let h=0;h<q.length;h++){ const [s,pa]=q[h]; if(s.hp===p)return {s,pa}; for(let a=0;a<4;a++){ const r=act(lv,s,a); if(!r.s||r.s.won||sig(r.s)!==g0||seen.has(r.s.hp))continue; seen.add(r.s.hp); q.push([r.s,[...pa,a]]); } } return null; }
function go(pa){ if(!pa.length)return; demoTok++; if(busy>.05)queue=pa.slice(); else { queue=pa.slice(1); doAct(pa[0]); } }
/* 走到物体旁边并面向它；空着手点出口就直接走进去 */
function walkBeside(p,i){ let best=null; for(let d=0;d<4;d++){ const n=next(lv,p,d), r=n<0?null:route(n); if(r&&(!best||r.pa.length<best.pa.length))best={...r,f:(d+2)%4}; } if(!best){ toast('走不过去'); return; }
  const solid=eff(st,st.ol[i])!==L.GHOST&&st.hl!==L.GHOST, door=lv.fixed[i]&&!st.hl; go(solid&&(door||best.s.hd!==best.f)?[...best.pa,best.f]:best.pa); }
function tap(x,y){ if(paused())return; idle=0; const h=view.pick(x,y); if(!h)return; const p=h.p; for(let d=0;d<4;d++) if(next(lv,st.hp,d)===p){ const i=objAt(lv,st,p); if(i>=0&&!(lv.cell[p]===3)){ if(st.hd!==d){input(d);} else if(st.hl===0&&st.ol[i]===L.EXIT&&(lv.fixed[i]||h.i===undefined)) input(d); else if(lv.fixed[i]) input(d); else if(st.hl||st.ol[i]) input(4); else input(d); } else input(d); return; }
  if(h.hero)return; const i=objAt(lv,st,p); if(i>=0&&lv.cell[p]!==3)walkBeside(p,i); else { const r=route(p); if(r)go(r.pa); else toast('走不过去'); } }
const cv=$('#c'); let pd=null; cv.addEventListener('pointerdown',e=>{ A.unlock(); pd={x:e.clientX,y:e.clientY,t:performance.now(),m:0}; }); addEventListener('pointermove',e=>{ view.mx=e.clientX/innerWidth*2-1; view.my=e.clientY/innerHeight*2-1; if(pd&&mode==='game'){ const dx=e.clientX-pd.x,dy=e.clientY-pd.y,k=pd.m?46:28; if(Math.hypot(dx,dy)>k){ input(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)); pd.x=e.clientX;pd.y=e.clientY;pd.m=1; } } });
addEventListener('pointerup',e=>{ if(pd&&!pd.m&&mode==='game'&&performance.now()-pd.t<500&&e.target===cv&&!over)tap(e.clientX,e.clientY); pd=null; }); addEventListener('pointercancel',()=>pd=null);
const KM={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3,Space:4,KeyE:4,KeyX:4}; const held=new Map();
addEventListener('keydown',e=>{ A.unlock(); if(/TEXTAREA|INPUT/.test(e.target.tagName))return; const c=e.code; if(!$('#card').hidden){ if(['Space','Enter','Escape'].includes(c)){e.preventDefault();$('#card').click();} return; } if(!$('#dlg').hidden){ if(c==='Escape'){$('#dlg .row .btn:last-child')?.click();} return; } if(mode!=='game'){ if(c==='Escape'&&mode!=='title')goTitle(); return; }
  if(c==='Enter'&&e.target.tagName==='BUTTON')return; if(c in KM||c==='Enter'){ e.preventDefault(); if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur(); const a=c==='Enter'?4:KM[c]; if(!e.repeat){ input(a); if(a<4)held.set(c,{a,t:.26}); } } else if(c==='KeyZ'||c==='KeyU'||c==='Backspace'){e.preventDefault();undo();} else if(c==='KeyR'&&!e.ctrlKey&&!e.metaKey)restart(); else if(c==='KeyH')hint(); else if(c==='Escape')goMap(); });
addEventListener('keyup',e=>held.delete(e.code)); addEventListener('blur',()=>held.clear());
let padP={}; function pad(dt){ const g=[...(navigator.getGamepads?.()||[])].find(Boolean); if(!g)return; const b=i=>g.buttons[i]?.pressed, ax=g.axes;
  if(paused()||mode==='title'){ if(b(0)&&!padP[4]){ if(!$('#card').hidden)$('#card').click(); else if(!$('#dlg').hidden)$('#dlg .row .btn')?.click(); else $('#bPlay').click(); } if(b(1)&&!padP.u&&!$('#dlg').hidden)$('#dlg .row .btn:last-child')?.click(); padP[4]=b(0)?9:0; padP.u=b(1)?9:0; return; }
  if(mode!=='game'||over)return; const m={0:b(12)||ax[1]<-.6,1:b(15)||ax[0]>.6,2:b(13)||ax[1]>.6,3:b(14)||ax[0]<-.6,4:b(0),u:b(1),r:b(3),h:b(2)}; for(const k in m){ if(m[k]){ if(!padP[k]){padP[k]=.26; k==='u'?undo():k==='r'?restart():k==='h'?hint():input(+k);} else if(k<4||k==='u'){padP[k]-=dt;if(padP[k]<=0){padP[k]=.13;k==='u'?undo():input(+k);}} } else padP[k]=0; } }

/* ───── 夜班 ───── */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}; const hash=s=>{let h=7;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h;};
/* 旋转镜像，让同一布局看着是新的 */
function morph(d,k){ let m=d.map.map(r=>[...r]),W=m[0].length,H=m.length; let f=(x,y)=>[x,y],nw=W,nh=H; if(k&1)f=(x,y)=>[W-1-x,y]; const f1=f; if(k&2)f=(x,y)=>{const [a,b]=f1(x,y);return [a,H-1-b];}; const o=Array.from({length:nh},()=>Array(nw).fill(' ')); m.forEach((r,y)=>r.forEach((c,x)=>{const [a,b]=f(x,y);o[b][a]=c;})); const q=s=>{const p=s.split(',');const [a,b]=f(+p[0],+p[1]);p[0]=a;p[1]=b;return p.join(',');}; const hr=s=>{const p=q(s).split(',');let d=+(p[3]||2);if(k&1&&d%2)d=4-d;if(k&2&&!(d%2))d=2-d;p[3]=d;return p.join(',');}; return {...d,map:o.map(r=>r.join('')),objs:d.objs.map(q),hero:hr(d.hero)}; }
const getBank=async()=>bank||(bank=await(await fetch('assets/bank.json')).json());
const thOf=d=>{ const s=d.objs.map(o=>o.split(',')[2]).join(''); return d.all?7:s.includes('d')?5:s.includes('k')?5:s.includes('t')||s.includes('s')?4:s.includes('v')?3:s.includes('g')?2:s.includes('f')?1:0; };
const MUS=['title','dock','ghost','barn','boiler','barn','ghost','final']; const TN=['轻松','费神','棘手'];
async function nightLv(lvl,seed,x){ const b=(await getBank())[lvl], d=morph(b[seed%b.length],(seed>>>8)&3), th=thOf(d); iris('#2A2558',()=>load(d,{night:1,lvl,th,mus:MUS[th],title:TN[lvl],no:'NIGHT SHIFT',seed:(seed%997)+3,...x})); }
const rnd=l=>nightLv(l,Math.random()*4294967295>>>0);
function goNight(){ mode='night'; show('night'); A.music('ghost'); const k=today(), dn=save.daily.k===k?save.daily.d:{}; const w=$('#daily'); w.innerHTML=''; for(let i=0;i<3;i++){ const b=el('button','win'+(dn[i]?' on':''),String(i+1)); b.setAttribute('aria-label',`今日第 ${i+1} 件`); b.onclick=()=>nightLv(i,hash(k+'#'+i),{daily:1,di:i}); w.append(b); } $('#nStat').textContent=save.night?`一共处理过 ${save.night} 件。`:''; }
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{A.unlock();A.sfx('ui');rnd(+b.dataset.r);});

/* ───── 编辑器 ───── */
const EW=9,EH=7, PAL=[['.','地板','#F6E7C6'],['#','墙','#7A4A36'],[' ','挖空','#24505A'],['~','水','#2FA3B5'],['_','活板门','#C98B4A'],['%','纸墙','#EFE3C2'],['*','冰','#BFE8EE'],['a','红踏板','#E0483A'],['A','红门','#A62B22'],['b','蓝踏板','#2F74D0'],['B','蓝门','#1F4F94']], OP=[['@','主角'],['X','铆死出口'],['o','空白箱'],...Object.entries({h:1,f:2,g:3,v:4,t:5,s:6,k:7,e:8,d:9,c:10}).map(([k,l])=>[k,INFO[l].zh,l])];
let ed={m:Array(EW*EH).fill('.'),o:{},h:EW*3+1},sel='#'; try{const s=JSON.parse(localStorage.getItem(KEY+'.ed'));if(s)ed=s;else ed.o[EW*3+7]='X';}catch(e){}
const edDef=()=>{ const m=[]; for(let y=0;y<EH;y++)m.push(ed.m.slice(y*EW,y*EW+EW).join('')); const all=Object.values(ed.o).includes('c'); return {map:m,...(all?{all:true}:{}),objs:Object.entries(ed.o).map(([p,l])=>`${p%EW},${p/EW|0},${l}`),hero:`${ed.h%EW},${ed.h/EW|0},o,2`}; };
const enc=d=>'MIS1.'+btoa([d.map.map(r=>r.replace(/ /g,'!')).join('/'),d.objs.join(';'),d.hero,d.all?1:0].join('|')), dec=s=>{ const t=atob(s.trim().replace(/^MIS1\./,'')).split('|'); const map=t[0].split('/').map(r=>r.replace(/!/g,' ')); if(!map.length||map.length>12||map.some(r=>r.length>12||/[^ .#~_%*abAB]/.test(r)))throw 0; const objs=t[1]?t[1].split(';'):[]; if(objs.length>12||objs.some(o=>!/^\d+,\d+,[oXhfgvtskedc]$/.test(o))||!/^\d+,\d+,o,\d$/.test(t[2]))throw 0; const w=map[0].length,inb=s=>{const[a,b]=s.split(',');return +a<w&&+b<map.length;}; if(![...objs,t[2]].every(inb))throw 0; if((map.join('').match(/\*/g)||[]).length>31)throw 0; const at=objs.map(o=>o.split(',').slice(0,2).join()); if(new Set(at).size<at.length||at.includes(t[2].split(',').slice(0,2).join()))throw 0; return {map,objs,hero:t[2],...(t[3]==='1'?{all:true}:{})}; };
function edDraw(){ const g=$('#edGrid'); g.innerHTML=''; for(let p=0;p<EW*EH;p++){ const c=el('div','ec'); c.dataset.p=p; const t=PAL.find(q=>q[0]===ed.m[p]); c.style.background=t[2]; const o=ed.o[p]; if(o){ if(o==='o')c.append(el('div','bx')); else { const k=document.createElement('canvas');k.width=k.height=96;lab(o==='X'?8:OP.find(q=>q[0]===o)[2],k);if(o==='X')c.style.boxShadow='inset 0 0 0 4px #8A8A92';c.append(k);} } if(ed.h===p){ const k=el('div','bx');k.style.cssText='background:#fff;border-color:#D43B2E;border-radius:40% 40% 20% 20%';c.append(k);} g.append(c); } $('#edCode').value=enc(edDef()); try{localStorage.setItem(KEY+'.ed',JSON.stringify(ed));}catch(e){} }
function edPut(p){ if(sel==='@'){ if(ed.m[p]!=='.')ed.m[p]='.'; delete ed.o[p]; ed.h=p; } else if(OP.some(o=>o[0]===sel)){ if(p===ed.h)return; if(ed.o[p]===sel){delete ed.o[p];} else { if(sel==='X')for(const k in ed.o)if(ed.o[k]==='X')delete ed.o[k]; if(!('.ab_'.includes(ed.m[p])||(ed.m[p]==='~'&&sel==='f')))ed.m[p]='.'; if(Object.keys(ed.o).length<9)ed.o[p]=sel; } } else { if(p===ed.h&&sel!=='.')return; if(sel==='*'&&ed.m.filter(c=>c==='*').length>=31){$('#edMsg').textContent='冰已经放满了。';return;} if(sel!=='.'&&!'ab'.includes(sel))delete ed.o[p]; ed.m[p]=sel; } edDraw(); }
function goEd(){ mode='ed'; show('ed'); A.music('title'); const w=$('#edPal'); w.innerHTML=''; for(const [k,n,c] of [...PAL,...OP]){ const b=el('button','pi'+(k===sel?' sel':''),`<span>${n}</span>`); if(typeof c==='number'||k==='X'){const q=document.createElement('canvas');q.width=q.height=96;lab(k==='X'?8:c,q);b.append(q);} else b.append(Object.assign(el('div','sw'),{style:`background:${c||(k==='@'?'#fff;border:3px solid #D43B2E':'#C99058;border:3px solid #8F5530')}`})); b.onclick=()=>{sel=k;w.querySelectorAll('.pi').forEach(x=>x.classList.toggle('sel',x===b));}; w.append(b);} edDraw(); }
let edD=false; $('#edGrid').addEventListener('pointerdown',e=>{const c=e.target.closest('.ec');if(c){edD=PAL.some(q=>q[0]===sel);edPut(+c.dataset.p);e.preventDefault();}}); addEventListener('pointermove',e=>{ if(edD&&mode==='ed'){const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.ec');if(c&&ed.m[+c.dataset.p]!==sel)edPut(+c.dataset.p);} }); addEventListener('pointerup',()=>edD=false);
const edOK=()=>{ if(!Object.values(ed.o).some(o=>o==='X'||o==='e')){$('#edMsg').textContent='还缺一个出口。';return false;} return true; };
$('#edTry').onclick=()=>{ if(edOK()){const d=edDef(),th=thOf(d);load(d,{test:1,th,mus:MUS[th],title:'试玩',no:'TEST'});} }; $('#edChk').onclick=async()=>{ if(!edOK())return; $('#edMsg').textContent='正在检查'; const p=parse(edDef()); const r=await ask(p.lv,p.st); $('#edMsg').textContent=r.sol?`可以通关，最短 ${r.sol.length} 步。`:r.over?'局面太多，没能检查完。可以先自己试玩。':'现在的布局无法通关。'; };
$('#edCopy').onclick=()=>{ const t=$('#edCode'); navigator.clipboard?.writeText(t.value).then(()=>$('#edMsg').textContent='已复制，可以发给别人。',()=>{t.select();$('#edMsg').textContent='请手动复制下面选中的代码。';}); }; $('#edClr').onclick=()=>{ ed={m:Array(EW*EH).fill('.'),o:{[EW*3+7]:'X'},h:EW*3+1}; edDraw(); };
$('#codeGo').onclick=()=>{ try{ const d=dec($('#codeIn').value),th=thOf(d); $('#codeMsg').textContent=''; load(d,{night:1,lvl:0,th,mus:MUS[th],title:'外来货单',no:'MAIL',daily:0}); }catch(e){ $('#codeMsg').textContent='这段代码读不出来，请检查有没有漏掉字符。'; } };

/* ───── 设置 / 结局 ───── */
function settings(){ dlg(`<h3>设置</h3><label><span>音乐</span><input id="sMus" type="range" min="0" max="1" step=".05" value="${save.mus}"></label><label><span>音效</span><input id="sSfx" type="range" min="0" max="1" step=".05" value="${save.sfx}"></label><label><span>广播语音</span><input id="sVo" type="range" min="0" max="1" step=".05" value="${save.vo}"></label><label><span>高画质</span><input id="sQ" type="checkbox" ${view.quality==='high'?'checked':''}></label><label><span>走进死局时，撤销按钮会提醒</span><input id="sW" type="checkbox" ${save.warn?'checked':''}></label><label><span>开放所有楼层</span><input id="sA" type="checkbox" ${save.all?'checked':''}></label>`,[['好',()=>{ if(mode==='map')goMap(); }]]);
  for(const [i,k] of[['sMus','mus'],['sSfx','sfx'],['sVo','vo']])$('#'+i).oninput=e=>{save[k]=+e.target.value;A.vol({[k]:save[k]});persist();}; $('#sQ').onchange=e=>{save.q=e.target.checked?'high':'low';view.setQuality(save.q);persist();}; $('#sW').onchange=e=>{save.warn=e.target.checked;persist();}; $('#sA').onchange=e=>{save.all=e.target.checked;persist();}; }
function ending(){ A.music('final'); const L_=ENDING.lines; let i=0; const c=$('#card'); c.hidden=false; c.style.background='#F3A77A'; const step=()=>{ if(i<L_.length){ c.innerHTML=`<div class="rays"></div><div class="big end">${L_[i].b}</div><div class="tx"><h2 style="font-size:clamp(24px,3.4vw,40px);line-height:1.5">${L_[i].t}</h2></div>`; A.stopVoice(); if(VO.has('end_'+i))A.voice('end_'+i); i++; } else { c.hidden=true; nameIt(); } }; c.onclick=step; step(); }
function nameIt(){ dlg(`<h3>${ENDING.ask}</h3><p>${ENDING.askSub}</p><input type="text" id="myL" maxlength="8" value="" aria-label="你的标签"><p>${ENDING.blank}</p>`,[['就这样',()=>{ save.label=($('#myL')?.value||'').trim(); view.myLabel=save.label; persist(); goTitle(); }]]); $('#myL').value=save.label; $('#myL').focus(); }

/* ───── 主循环 ───── */
let last=performance.now(),slow=0,frames=0; function loop(n){ const dt=Math.min(.1,(n-last)/1000); last=n; requestAnimationFrame(loop); if(mode==='map'||mode==='night'||mode==='ed'||mode==='load')return;
  if(busy>0)busy-=dt; if(paused()){ queue=[]; held.clear(); }
  if(mode==='game'&&!over&&!paused()){ if(busy<=.03&&queue.length)doAct(queue.shift()); else if(busy<=.03) for(const [,h] of held){ h.t-=dt; if(h.t<=0){doAct(h.a);h.t=.0;} break; } idle+=dt; if(idle>4&&deadAt&&!$('#hUndo').classList.contains('dead'))$('#hUndo').classList.add('dead'); }
  pad(dt);
  if(mode==='title'&&demo){ demo.t-=dt; if(demo.t<=0){ if(demo.i>=demo.seq.length){ demoStart(); } else { const s=demo.seq[demo.i++]; doAct('URDLX'.indexOf(s),true); demo.t=s==='X'?1.1:.36; if(st.won)demo.t=2.4; } } }
  view.frame(dt); view.render(); chip();
  if(save.q==='auto'&&view.quality==='high'&&mode==='game'){ frames++; if(dt>.040)slow++; if(frames>120){ if(slow>70)view.setQuality('low'); frames=slow=0; } } }
function chip(){ const c=$('#chip'); if(mode!=='game'||over){c.style.opacity=0;return;} const i=facing(); const can=i>=0&&!lv.fixed[i]&&(st.ol[i]||st.hl)&&busy<=0; c.style.opacity=can?1:0; if(can){ const o=view.objs[i].g.position; const a=view.screen(o.x-.5,o.y+.72,o.z-.5), b=view.screen(o.x+.5,o.y+.72,o.z+.5); const w=b[0]-a[0]+6,h=b[1]-a[1]+6; c.style.cssText+=`;width:${w}px;height:${h}px;margin:0;transform:translate(${a[0]-3}px,${a[1]-3}px)`; } }
addEventListener('resize',()=>view.fit());
for(const [i,f] of Object.entries({bPlay:()=>{ const n=allLv().find(l=>!save.solved[l.id]&&!l.extra&&open(l.fi)); n?enter(n.id):goMap(); },bMap:goMap,bNight:goNight,bEd:goEd,bSet:settings,hMap:()=>cur?.test?goEd():cur?.night?goNight():goMap(),hUndo:undo,hRe:restart,hHint:hint,hSet:settings,swapB:()=>input(4)})) $('#'+i).onclick=e=>{ A.unlock(); if(!/hUndo|swapB/.test(i))A.sfx('ui'); f(); if(mode==='game')e.currentTarget?.blur?.(); };
$('#say').onclick=nextSay; document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{A.sfx('ui');goTitle();}); addEventListener('pointerdown',()=>A.unlock(),{capture:true});
A.vol({mus:save.mus,sfx:save.sfx,vo:save.vo});
(async()=>{ try{ await Promise.race([Promise.all([document.fonts.load('40px "Bowlby One"'),document.fonts.load('900 40px "Noto Sans SC"','贴错标签')]),new Promise(r=>setTimeout(r,3500))]); }catch(e){}
  try{ VO=new Set(await(await fetch('assets/vo/list.json')).json()); }catch(e){}
  await view.load(p=>$('#ldb').style.width=(p*100|0)+'%'); $('#ldb').style.width='100%'; if(save.q==='low'||(save.q==='auto'&&innerWidth<820))view.setQuality('low'); if(save.label)view.myLabel=save.label; goTitle(); requestAnimationFrame(loop); $('#load').classList.add('off'); window.__g.ready=1;
  Object.assign(window.__g,{enter,load,goMap,goNight,goEd,input,FLOORS,floorCard,ending}); })().catch(e=>{ $('#ldt').textContent='没能打开：'+e.message; console.error(e); });
