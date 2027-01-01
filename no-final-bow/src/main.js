import*as G from'./gl.js';import{W}from'./core.js';import*as Pp from'./puppet.js';import'./game.js';import{step,render}from'./game.js';import*as In from'./input.js';import{optLoad,close}from'./ui.js';import{start}from'./audio.js';import*as world from'./world.js';
const $=s=>document.querySelector(s);const cv=$('#c'),st=$('#stage');
function fit(){const w=innerWidth,h=innerHeight,k=Math.min(w/16,h/9);st.style.width=k*16+'px';st.style.height=k*9+'px';st.style.fontSize=k*16/1280*16+'px';G.resize()}
const fail=m=>{$('#load p').textContent=m};
(async()=>{try{G.init(cv)}catch(e){fail('这台设备的浏览器不支持 WebGL2，暂时无法运行游戏。');return}optLoad();fit();addEventListener('resize',fit);
 const pg=['core','cellar','foyer','sea','carnival','frost','loft','stage'];let n=0;const tot=pg.length*2+1;const tick=()=>{$('#load i').style.width=++n/tot*100+'%'};W.bg={};W.tx={};
 try{await Promise.all([...pg.map(p=>Pp.page(p).then(tick)),...pg.slice(1).map(r=>Pp.loadImg(`a/bg_${r}.webp`).then(i=>{W.bg[r]=G.tex(i);tick()})),...['wood','stone'].map(t=>Pp.loadImg(`a/tex_${t}.webp`).then(i=>{W.tx[t]=G.tex(i);tick()}))]);await (document.fonts?document.fonts.ready:0)}catch(e){fail(e.message+'，请刷新重试。');return}
 $('#load').remove();W.ui.title();addEventListener('pointerdown',()=>{start();window.focus()});
 // 触屏
 if(matchMedia('(pointer:coarse)').matches||'ontouchstart'in window){document.body.classList.add('touch');In.setLast('touch')}
 const joy=$('#joy');let jid=null,jx,jy;joy.addEventListener('pointerdown',e=>{In.setLast('touch');jid=e.pointerId;joy.setPointerCapture(jid);const r=joy.getBoundingClientRect();jx=r.x+r.width/2;jy=r.y+r.height/2;mv(e)});const mv=e=>{if(e.pointerId!==jid)return;const r=joy.getBoundingClientRect(),dx=(e.clientX-jx)/r.width*2,dy=(e.clientY-jy)/r.height*2;const t=In.touch;t.l=dx<-.25;t.r=dx>.25;const u=dy<-.5;if(u&&!t.u)In.tp.u=1;t.u=u;t.d=dy>.5;$('#joy i').style.transform=`translate(${Math.max(-1,Math.min(1,dx))*50}%,${Math.max(-1,Math.min(1,dy))*50}%)`};joy.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==jid)return;jid=null;for(const k of'lrud')In.touch[k]=false;$('#joy i').style.transform=''};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up);
 document.querySelectorAll('#pad button').forEach(b=>{const a=b.dataset.a;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);In.setLast('touch');In.touch[a]=true;In.tp[a]=1;if(a==='menu'||a==='map')In.hooks.key(a,'t')});const u=()=>In.touch[a]=false;b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)});$('#near').addEventListener('pointerdown',()=>In.tp.u=1);addEventListener('contextmenu',e=>e.preventDefault());
 let last=performance.now(),acc=0,slowN=0;const H=1/60;const loop=t=>{requestAnimationFrame(loop);let dt=Math.min(.1,(t-last)/1000);last=t;if(window.__hold)return;In.poll();
  // 画质自适应
  if(dt>.026){if(++slowN>90&&!W.lowq){W.lowq=1;G.resize(.7)}}else slowN=Math.max(0,slowN-1);
  if(W.mode==='play'){if(!W.ui.open){acc+=dt*W.opt.speed;let n=0;while(acc>=H&&n++<5){step(In.take(),H);acc-=H;if(W.ui.open)break}if(acc>.1)acc=0}else acc=0;if(W.mode==='play'){render();W.ui.tick()}}};requestAnimationFrame(loop);
 window.__g={W,In,step,render,world,close,G};window.__ready=1})();
