import * as G from './sim.js';import * as VW from './view.js';import * as UI from './ui.js';import * as A from './audio.js';
import {CAST,ROOMS,ITEMS,SH,COLS,ROWS} from './data.js';import {SITES} from './events.js';
const {U}=UI,cv=document.getElementById('c'),K='tfw-save',KS='tfw-set';const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return 1}catch(e){return 0}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
try{Object.assign(U.set,JSON.parse(store.get(KS)||'{}'))}catch(e){}if(!store.get(KS)&&matchMedia('(pointer:coarse)').matches)U.set.q=1;
U.onset=()=>{store.set(KS,JSON.stringify(U.set));A.set(U.set.vol,U.set.mus);VW.setQuality(U.set.q)};
const saved=()=>{try{const t=store.get(K);if(!t)return null;const j=JSON.parse(t);if(j.v!==3)return null;return{j,d:Math.floor(j.t/24)+1,n:j.people.filter(p=>!p.dead&&!p.gone).length}}catch(e){return null}};
let nextSave=0;function autosave(){if(!U.started||U.over||G.S.ev)return;store.set(K,G.save());nextSave=G.S.t+12}
UI.mount(document.getElementById('ui'));UI.loading(.02);
function begin(){VW.resetWorld();UI.clearTags();UI.open(null);UI.setMode(null);U.started=true;U.over=false;U.paused=false;U.speed=1;VW.view.ov=null;nextSave=G.S.t+12;UI.refresh()}
function cb(k,v){A.start().then(()=>{A.set(U.set.vol,U.set.mus);A.again()});
 if(k==='cont'){const s=saved();if(!s)return;G.load(s.j);begin();U.paused=true;home(30);UI.untitle();mood();}
 if(k==='new'){G.newGame({mode:v,seed:Math.random()*1e9|0});begin();UI.untitle();VW.view.x=VW.view.tx=0;VW.view.y=VW.view.ty=9;VW.view.d=VW.view.td=50;UI.intro(()=>setTimeout(()=>home(31),200));mood()}
 if(k==='save')autosave();
 if(k==='quit'){autosave();if(U.over)store.del(K);U.started=false;UI.clearTags();demo();UI.title(cb,saved());A.music('m_title')}}
const home=d=>VW.camFocus(0,-VW.LOW.home||-3.4,d);
function demo(){G.newGame({seed:77,mode:'kind'});VW.resetWorld()}
function mood(){if(!U.started)return;const s=G.S;const si=G.stormInfo();A.music(s.enemies.length?'m_fight':s.storm?.on||si&&si.left<3?'m_storm':'m_day');const up=Math.max(0,Math.min(1,(VW.view.y+3)/8)),z=Math.max(0,1-VW.view.d/80);A.amb(.55*z+.1,s.storm?.on?.5+.5*up:.1+.25*up)}
// ---------- 事件流 ----------
const pan=r=>{const w=VW.view;return Math.max(-.8,Math.min(.8,(r-w.x)/(w.d*.6)))};const near=(c,r)=>{const w=VW.view,x=VW.wx(c+.5),y=VW.wy(r);const d=Math.hypot(x-w.x,(y-w.y)*1.4)/(w.d*.75);return Math.max(0,1-d*.7)};
const ROW=['一','二','三','四','五','六','七','八','九','十'];
function onEv(e){const s=G.S;VW.actorsRef().ev(e);switch(e.k){
 case'toast':UI.toast(e.text,e.cls||'');break;
 case'sfx':if(e.n==='hum')VW.view.shake=Math.max(VW.view.shake||0,.12);A.sfx(e.n);break;
 case'meter':UI.meter(e);break;
 case'digfx':{const g=near(e.c,e.r);if(g>.05)A.sfx(['dig','dig1','dig2'][Math.random()*3|0],pan(VW.wx(e.c+.5)),g);break}
 case'dug':A.sfx('crumble',pan(VW.wx(e.c+.5)),.4+near(e.c,e.r));VW.view.shake=Math.max(VW.view.shake||0,.15*near(e.c,e.r));break;
 case'built':{A.sfx('built');const R=G.room(e.rid);if(R)UI.toast(`${ROOMS[R.k].n}建好了${ROOMS[R.k].slots?'，点进去派人':''}`,'good',{rid:e.rid});break}
 case'talk':{const a=s.people.find(p=>p.id===e.a),c=CAST[e.a];if(a&&c?.say&&Math.random()<.3&&VW.view.d<44){UI.say(e.a,line(a,c));}break}
 case'goal':A.sfx('tech');break;case'tech':A.sfx('tech');break;case'mural':A.sfx('win');break;case'join':A.sfx('find');break;
 case'page':UI.paper(e.i);break;case'die':A.sfx('die');break;case'over':U.over=true;U.paused=true;store.del(K);setTimeout(()=>UI.ending(e.e),900);break;
 case'raid':A.sfx('alarm');VW.camFocus(0,2,34);if(U.speed>1)U.speed=1;break;case'worm':A.sfx('worm');VW.view.shake=.6;VW.camFocus(VW.wx(e.c+.5),VW.wy(e.r)+1.8,30);if(U.speed>1)U.speed=1;break;
 case'hurt':A.sfx('hit');break;case'storm':mood();if(e.on){VW.view.shake=.5;UI.toast('黑风来了','bad')}break;case'return':A.sfx('bell');break;case'bury':A.sfx('smash');break}}
const SIT=[[p=>G.S.storm?.on,['听，管子在哼。','风声比昨夜又近了一些。','别往上看，看灯就好。']],[p=>p.food<30,['灶房今天还开不开火？','我梦见我娘蒸的馍了。']],[p=>p.warm<35,['手指头都不听使唤了。','再添一铲炭吧。']],[p=>p.mood>78,['今天的灯好像比昨天亮。','要是一直这样，也挺好。']],[p=>p.mood<30,['我不想说话。','让我一个人待一会儿。']]];
function line(p,c){for(const[f,l]of SIT)if(f(p)&&Math.random()<.55)return l[Math.random()*l.length|0];return c.say[Math.random()*c.say.length|0]}
// ---------- 输入 ----------
const pt=new Map();let drag=null,pinch=0,keys={},digSt=null;
function hit(x,y){const p=VW.pick(x,y,0);let best=null,bd=1e9;for(const q of G.S.people){if(q.dead||q.away||q.gone)continue;const o=VW.actorPos(q.id);if(!o)continue;const a=VW.project(o[0],o[1]+o[3]*.5,o[2]),h=VW.project(o[0],o[1]+o[3],o[2]);const s=Math.max(13,Math.abs(a[1]-h[1]));const dx=Math.abs(a[0]-x)/(s*.75),dy=Math.abs(a[1]-y)/(s*1.25);const d=Math.max(dx,dy);if(d<1&&d<bd){bd=d;best=q}}return{...p,p:best,R:p.r>=0&&p.r<ROWS&&p.c>=0&&p.c<COLS?G.roomAt(p.r,p.c):null}}
const cl=p=>Math.max(0,Math.min(COLS-ROOMS[U.build].w,Math.round(p.x-ROOMS[U.build].w/2)));
function hover(x,y){const w=VW.view;if(U.mode==='build'){const p=VW.pick(x,y,-2),c=cl(p),e=G.canBuild(U.build,p.r,c);if(p.r<0||p.r>=ROWS){VW.hoverCells(null);return}VW.hoverCells(p.r,c,ROOMS[U.build].w,!e);UI.hint(e||`在第${ROW[p.r]}层建${ROOMS[U.build].n}，点一下动工`)}
 else if(U.mode==='dig'){const p=VW.pick(x,y,-1);if(p.r<0||p.r>=ROWS||p.c<0||p.c>=COLS)return VW.hoverCells(null);const q=G.S.cells[p.r][p.c];VW.hoverCells(p.r,p.c,1,p.c===SH?p.r===G.depth():q.k==='rock'&&p.r<G.depth())}
 else{const h=hit(x,y);w.hover=h.p?0:h.R?.id||0;VW.actorsRef().hov=h.p?.id||null;cv.style.cursor=h.p||h.R?'pointer':'grab'}}
function digAt(x,y,first){const p=VW.pick(x,y,-1);if(p.r<0||p.r>=ROWS||p.c<0||p.c>=COLS)return;const k=p.r+'_'+p.c;if(digSt.seen.has(k))return;digSt.seen.add(k);const q=G.S.cells[p.r][p.c];if(!first&&(p.c===SH||!!q.mark!==digSt.un))return;if(first)digSt.un=!!q.mark;const r=G.markDig(p.r,p.c);if(r==='ok')A.sfx('place');else if(r&&first)UI.toast(r,'bad')}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(!U.started)return;if(e.button===2)return;if(pt.size===2){const[a,b]=[...pt.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;digSt=null;return}drag={x:e.clientX,y:e.clientY,m:0};if(U.mode==='dig'&&e.button===0){digSt={seen:new Set(),un:false};digAt(e.clientX,e.clientY,true)}});
cv.addEventListener('pointermove',e=>{if(!U.started)return;const o=pt.get(e.pointerId);if(o){const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)VW.zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,pinch/d);pinch=d;VW.pan(dx/2,dy/2);return}if(digSt){digAt(e.clientX,e.clientY);hover(e.clientX,e.clientY);return}if(drag){drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>7){VW.pan(dx,dy);clampV();cv.style.cursor='grabbing'}}}else if(e.pointerType!=='touch')hover(e.clientX,e.clientY)});
const up=e=>{const had=pt.delete(e.pointerId);if(pt.size<2)pinch=0;if(!had||!U.started)return;if(digSt){digSt=null;return}if(drag&&drag.m<=7&&e.type==='pointerup'&&e.button===0)click(e.clientX,e.clientY);drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function click(x,y){if(U.mode==='build'){const p=VW.pick(x,y,-2),c=cl(p),k=U.build,r=G.build(k,p.r,c);if(r==='ok'||r===undefined||r===''||typeof r==='object'){A.sfx('place');if(!G.can(ROOMS[k].cost)||ROOMS[k].vein)UI.setMode(null);UI.draw(1)}else UI.toast(r,'bad');return}
 const h=hit(x,y);if(h.p)UI.openPerson(h.p.id);else if(h.R){UI.openRoom(h.R.id)}else UI.open(null)}
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(U.mode){UI.setMode(null);if(U.panel==='build')UI.open(null)}else UI.open(null)});
cv.addEventListener('wheel',e=>{e.preventDefault();if(!U.started)return;VW.zoomAt(e.clientX,e.clientY,Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0028));clampV()},{passive:false});
const clampV=()=>{const v=VW.view;v.tx=Math.max(-27,Math.min(27,v.tx));v.ty=Math.max(-40,Math.min(12,v.ty))};
addEventListener('keydown',e=>{if(!U.started||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(k==='escape'){if(document.getElementById('mask')){if(!G.S.ev&&!U.over)document.querySelector('[data-a=unmask]')?.click();return}if(U.mode||U.panel){UI.setMode(null);UI.open(null)}else UI.settings();return}if(UI.modal())return;if(k===' '){e.preventDefault();UI.speed(0);if(!U.mode)UI.hint('')}else if('12345678'.includes(k)&&k)UI.dock(['dig','build','people','law','tech','map','chron','bell'][k-1]);else if(k==='t'||k==='g'||k==='h'){const o={t:'temp',g:'air',h:'sand'}[k];VW.view.ov=VW.view.ov===o?null:o}else if(k==='='||k==='+')UI.speed(Math.min(4,U.speed*2));else if(k==='-')UI.speed(Math.max(1,U.speed/2));keys[k]=1});addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});addEventListener('blur',()=>{keys={}});
addEventListener('resize',()=>VW.resize());document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave()});
// ---------- 主循环 ----------
let last=performance.now(),slow=0,ui=0,md=0,fpsN=0,fpsT=0;U.fps=60;
function loop(){requestAnimationFrame(loop);const n=performance.now(),raw=(n-last)/1000;last=n;const dt=Math.min(.05,raw);const live=U.started&&!U.paused&&!G.S.ev&&!UI.modal();
 fpsN++;fpsT+=raw;if(fpsT>2){U.fps=fpsN/fpsT;if(U.fps<24&&!document.hidden&&U.started){if(++slow>3&&U.set.q>0){U.set.q--;slow=0;VW.setQuality(U.set.q);UI.toast('画质已自动调低，设置里可以改回')}}else slow=0;fpsN=fpsT=0}
 if(live){let h=dt/7.5*U.speed;while(h>0){const q=Math.min(h,.012);safe(q);h-=q;if(G.S.ev)break}}else if(!U.started){safe(dt/7.5*.7);G.S.ev=null;G.S.evq.length=0}
 for(const e of G.outq.splice(0)){if(U.started)onEv(e);else VW.actorsRef()?.ev(e)}
 if(U.started){if(!G.S.ev&&G.S.evq.length&&!UI.modal())G.pump();if(G.S.ev&&!U.over)UI.event();else UI.pump();const v=VW.view,s=v.d*.9*dt;if(keys.a||keys.arrowleft)v.tx-=s;if(keys.d||keys.arrowright)v.tx+=s;if(keys.w||keys.arrowup)v.ty+=s;if(keys.s||keys.arrowdown)v.ty-=s;clampV();VW.view.sel=U.sel;VW.actorsRef().sel=U.person;if(live&&G.S.t>nextSave)autosave();}
 VW.frame(dt,live||!U.started?U.speed:0);UI.tags();if(U.started&&(ui+=dt)>.25){ui=0;UI.refresh()}if((md+=dt)>1){md=0;mood()}}
// 万一某一步出错，记下来并让众人重新拿主意，不让整局停住
function safe(q){try{G.step(q)}catch(e){U.errs=(U.errs||0)+1;if(U.errs<20)console.error(e);G.S.people.forEach(p=>{p.act=null;p.nt=0})}}
window.TFW={G,VW,UI,U};
demo();VW.init(cv,p=>UI.loading(Math.min(.98,p))).then(()=>document.fonts?.load('20px wk').catch(()=>{})).then(()=>{VW.setQuality(U.set.q);UI.title(cb,saved());UI.loading(1);loop();window.ready=1;addEventListener('pointerdown',()=>{A.start().then(()=>{A.set(U.set.vol,U.set.mus);A.again()})},{once:true});A.music('m_title')}).catch(e=>{console.error(e);UI.loading(.5,'这台设备的浏览器打不开三维画面，请换一个支持 WebGL2 的浏览器再试')});
