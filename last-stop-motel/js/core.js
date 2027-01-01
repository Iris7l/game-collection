'use strict';
// ───────── 基础：画布、资源、输入、文字、音频、流程 ─────────
const W=960,H=540;
const cv=document.getElementById('game'),g=cv.getContext('2d');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const irnd=n=>Math.floor(Math.random()*n),pick=a=>a[irnd(a.length)],TAU=Math.PI*2;
const C={ink:'#120d1f',panel:'#1b1430',panel2:'#2b1f47',line:'#f2e6c9',txt:'#f6eeda',dim:'#a99cc0',pink:'#ff4f9a',teal:'#45e0c8',gold:'#ffc94a',red:'#ff5a4e',green:'#7dff6a',blue:'#7fb8ff'};
const VER=1;

// ── 资源 ──
const IMG={},SPR={};
function loadImg(n,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[n]=i;r()};i.onerror=()=>{console.warn('img',n);r()};i.src=src})}
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
const tintCache={};
function tinted(img,col,key){const k=key+col;if(tintCache[k])return tintCache[k];const c=canvas(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return tintCache[k]=c}

// ── 输入 ──
const Inp={d:{},p:{},ax:0,ay:0,touch:false};
const KEY={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',KeyZ:'a',Enter:'a',Space:'a',KeyJ:'a',KeyX:'b',ShiftLeft:'b',ShiftRight:'b',KeyK:'b',Escape:'e',Backspace:'e',KeyC:'m',KeyM:'m'};
function press(k){if(!Inp.d[k])Inp.p[k]=true;Inp.d[k]=true;Snd.unlock()}
function release(k){Inp.d[k]=false}
addEventListener('keydown',e=>{const k=KEY[e.code];if(k){e.preventDefault();if(!e.repeat)press(k)}});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)release(k)});
addEventListener('blur',()=>{for(const k in Inp.d)Inp.d[k]=false});
const hit=k=>{if(Inp.p[k]){Inp.p[k]=false;return true}return false};
// 返回：X、Shift、Esc、退格。返回后立刻松开，避免回到地图时误触装死
const back=()=>{const x=hit('b'),e=hit('e');if(x)Inp.d.b=false;return x||e};
// 当前界面能不能返回：决定手机按钮显示“返回”还是“装死”
const backable=()=>{const t=Eng.over[Eng.over.length-1];if(t)return t instanceof Choice?t.o.cancel!==undefined:!!t.canBack;return!!(Eng.scene&&Eng.scene.canBack)};
const hint=(s,x,y,a='center')=>T(s,x,y,{a,s:20,o:5,c:C.txt});
const held=k=>!!Inp.d[k];
function dirVec(){let x=(held('r')?1:0)-(held('l')?1:0)+Inp.ax,y=(held('d')?1:0)-(held('u')?1:0)+Inp.ay;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return[x,y]}
let padPrev={};
function pollPad(){const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!p)return;const b=i=>p.buttons[i]&&p.buttons[i].pressed;
 const st={a:b(0),b:b(1)||b(2),m:b(9)||b(3),u:b(12)||p.axes[1]<-.5,d:b(13)||p.axes[1]>.5,l:b(14)||p.axes[0]<-.5,r:b(15)||p.axes[0]>.5};
 for(const k in st){if(st[k]&&!padPrev[k])press(k);if(!st[k]&&padPrev[k])release(k)}padPrev=st}

// ── 文字 ──
let FONT_OK=false;
const F=s=>`${s}px ${s===20?'FP10':'FP12'},FP12,"PingFang SC","Microsoft YaHei",sans-serif`;
const tx=s=>!Inp.touch||typeof s!=='string'?s:s==='Z'?'●':s.replace(/方向键或 WASD/g,'左侧摇杆').replace(/(^|[^A-Za-z])Z( 键)?(?![A-Za-z])/g,'$1「确认」').replace(/(^|[^A-Za-z])X( 键)?(?![A-Za-z])/g,backable()?'$1「返回」':'$1「装死」').replace(/ \/ Esc/,'').replace(/C 关闭/,'「菜单」关闭');
function T(s,x,y,o={}){s=tx(s);const sz=o.s||24;g.font=F(sz);g.textAlign=o.a||'left';g.textBaseline='alphabetic';
 if(o.o!==0){g.lineJoin='round';g.lineWidth=o.o||4;g.strokeStyle=o.oc||C.ink;g.strokeText(s,x,y)}
 g.fillStyle=o.c||C.txt;g.fillText(s,x,y)}
function tw(s,sz=24){g.font=F(sz);return g.measureText(s).width}
const NOSTART='，。！？、；：）」』”’…—~)!?,.';
function wrap(s,w,sz=24){s=tx(s);g.font=F(sz);const out=[];for(const para of String(s).split('\n')){let l='',lw=0;
  for(const tok of para.match(/[A-Za-z0-9.\-'%/]+|[\s\S]/g)||['']){const c=g.measureText(tok).width;if(lw+c>w&&!NOSTART.includes(tok)){out.push(l);l='';lw=0}l+=tok;lw+=c}out.push(l)}return out}

// ── 面板：粗描边、略歪的贴纸感边框 ──
function panel(x,y,w,h,o={}){g.save();g.fillStyle='rgba(8,4,18,.45)';rr(x+5,y+6,w,h,12);g.fill();
 g.fillStyle=o.bg||C.panel;rr(x,y,w,h,12);g.fill();g.lineWidth=4;g.strokeStyle=o.line||C.line;g.stroke();
 if(o.in!==0){g.lineWidth=2;g.strokeStyle=o.in||'#5b4a86';rr(x+6,y+6,w-12,h-12,8);g.stroke()}g.restore()}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.lineTo(x+w,y+r);g.lineTo(x+w,y+h-r);g.lineTo(x+w-r,y+h);g.lineTo(x+r,y+h);g.lineTo(x,y+h-r);g.lineTo(x,y+r);g.closePath()}
function bar(x,y,w,h,v,col,o={}){g.fillStyle=C.ink;g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=o.bg||'#3a2b58';g.fillRect(x,y,w,h);if(o.lag>v){g.fillStyle='#fff';g.fillRect(x,y,w*clamp(o.lag,0,1),h)}g.fillStyle=col;g.fillRect(x,y,Math.round(w*clamp(v,0,1)),h);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x,y,Math.round(w*clamp(v,0,1)),Math.max(2,h*.3|0))}
function glow(x,y,r,col,a){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;const s=glowSpr(col);g.drawImage(s,x-r,y-r,r*2,r*2);g.restore()}
const glowC={};function glowSpr(col){if(glowC[col])return glowC[col];const c=canvas(128,128),x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,col);q.addColorStop(.35,col+'88');q.addColorStop(1,col+'00');x.fillStyle=q;x.fillRect(0,0,128,128);return glowC[col]=c}

// ── 音频 ──
const Snd={ctx:null,mv:.55,sv:.7,buf:{},cur:null,want:null,t0:0,
 unlock(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
   this.mg=this.ctx.createGain();this.sg=this.ctx.createGain();this.cp=this.ctx.createDynamicsCompressor();this.mg.connect(this.cp);this.sg.connect(this.cp);this.cp.connect(this.ctx.destination);this.vol();if(this.want){const w=this.want;this.want=null;this.play(w)}}
  if(this.ctx.state==='suspended')this.ctx.resume()},
 vol(){if(this.ctx){this.mg.gain.value=this.mv*.8;this.sg.gain.value=this.sv}},
 async load(n){if(this.buf[n])return this.buf[n];return this.buf[n]=fetch(`assets/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>this.ctx.decodeAudioData(b)).catch(()=>null)},
 async play(n,fade=.8){if(this.want===n)return;this.want=n;if(!this.ctx)return;const old=this.cur;if(old){old.gn.gain.setTargetAtTime(0,this.ctx.currentTime,fade/3);setTimeout(()=>{try{old.s.stop()}catch(e){}},fade*1500)}this.cur=null;
  if(!n)return;const b=await this.load(n);if(!b||this.want!==n)return;const s=this.ctx.createBufferSource(),gn=this.ctx.createGain();s.buffer=b;s.loop=true;s.connect(gn);gn.connect(this.mg);gn.gain.value=0;gn.gain.setTargetAtTime(1,this.ctx.currentTime,fade/4);s.start();this.cur={s,gn,n};this.t0=this.ctx.currentTime},
 beat(){const m=BPM[this.cur&&this.cur.n];if(!m||!this.ctx)return null;const spb=60/m[0],t=this.ctx.currentTime-this.t0-m[1];return{spb,ph:((t%spb)+spb)%spb}},
 duck(v){if(this.ctx)this.mg.gain.setTargetAtTime(this.mv*.8*v,this.ctx.currentTime,.1)},
 tone(ty,f0,f1,d,v,at=0){const c=this.ctx;if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.005);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(this.sg);o.start(t);o.stop(t+d+.02)},
 noise(d,v,f0,f1,at=0){const c=this.ctx;if(!c)return;if(!this.nb){this.nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=this.nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=c.currentTime+at,s=c.createBufferSource(),q=c.createGain(),fl=c.createBiquadFilter();s.buffer=this.nb;fl.type='bandpass';fl.Q.value=.8;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(q);q.connect(this.sg);s.start(t);s.stop(t+d)}};
const SFX={
 move(){Snd.tone('square',520,560,.04,.08)},ok(){Snd.tone('square',440,440,.05,.1);Snd.tone('square',660,660,.09,.1,.05)},no(){Snd.tone('square',220,150,.13,.12)},
 perfect(){[784,988,1319].forEach((f,i)=>Snd.tone('triangle',f,f,.16,.2,i*.045))},good(){Snd.tone('triangle',660,700,.12,.18)},
 swing(){Snd.noise(.16,.3,600,2600)},hit(){Snd.noise(.16,.6,1400,180);Snd.tone('square',190,60,.16,.25)},crit(){Snd.noise(.3,.8,2400,120);Snd.tone('sawtooth',320,50,.3,.3);Snd.tone('square',900,200,.14,.15)},
 stamp(){Snd.noise(.09,.8,400,90);Snd.tone('sine',110,45,.2,.6)},beam(){Snd.tone('sawtooth',300,1500,.3,.12);Snd.tone('sine',600,2400,.3,.12)},strum(){[196,247,294,392].forEach((f,i)=>Snd.tone('triangle',f,f*.995,.5,.16,i*.028))},
 hurt(){Snd.tone('sawtooth',300,70,.25,.3);Snd.noise(.18,.4,900,200)},graze(){Snd.tone('sine',1500,1900,.04,.06)},
 dead(){Snd.tone('triangle',420,90,.22,.26);Snd.noise(.08,.25,200,80,.16)},revive(){Snd.tone('triangle',200,640,.12,.2)},parry(){Snd.tone('square',1200,1800,.07,.12);Snd.tone('triangle',1600,2400,.2,.2,.05)},
 mem(){[660,880,1175].forEach((f,i)=>Snd.tone('sine',f,f,.22,.16,i*.05))},heal(){[523,659,784,1047].forEach((f,i)=>Snd.tone('sine',f,f,.2,.16,i*.06))},
 coin(){Snd.tone('square',988,988,.06,.1);Snd.tone('square',1319,1319,.2,.1,.06)},item(){[523,659,784,1047,1319].forEach((f,i)=>Snd.tone('square',f,f,.14,.09,i*.07))},
 lv(){[392,523,659,784,659,784,1047].forEach((f,i)=>Snd.tone('square',f,f,.16,.1,i*.09))},settle(){[523,659,784,988,1175,1568].forEach((f,i)=>Snd.tone('sine',f,f,.5,.14,i*.1))},
 down(){Snd.tone('sawtooth',300,40,.7,.25)},door(){Snd.noise(.12,.3,300,120);Snd.tone('triangle',180,120,.12,.2,.1)},enc(){[220,277,330,440,554].forEach((f,i)=>Snd.tone('sawtooth',f,f*1.02,.12,.12,i*.05));Snd.noise(.4,.3,300,3000)},
 warn(){Snd.tone('square',880,880,.05,.07);Snd.tone('square',880,880,.05,.07,.09)},horn(){[233,277,349].forEach(f=>Snd.tone('sawtooth',f,f*.97,1.1,.16))},ring(){for(let i=0;i<8;i++)Snd.tone('square',i%2?950:750,i%2?950:750,.06,.07,i*.06)},tick(){Snd.tone('square',1400,1400,.02,.05)}};
const sfx=n=>{if(Snd.ctx&&SFX[n])SFX[n]()};
const VOICE={moxie:[330,'triangle'],grace:[520,'square'],flick:[740,'triangle'],buck:[150,'sawtooth'],madge:[260,'square'],vinnie:[410,'sawtooth'],orson:[190,'square'],lucky:[230,'triangle'],still:[120,'triangle'],late:[300,'sine'],n:[0]};
function blip(who){const v=VOICE[who]||[360,'square'];if(v[0])Snd.tone(v[1],v[0]*rnd(.93,1.08),v[0],.045,v[1]==='sine'||v[1]==='triangle'?.13:.05)}

// ── 主循环、流程控制 ──
const Eng={scene:null,over:[],time:0,speed:1,waits:[],shake:0,fadeV:0,fadeC:'#000',flash:0,flashC:'#fff',auto:null};
function tick(dt){dt*=Eng.speed;Eng.time+=dt;pollPad();if(Eng.auto)Eng.auto(dt);
 toastTick(dt);
 for(let i=Eng.waits.length-1;i>=0;i--){const w=Eng.waits[i];if(w.f(dt)){Eng.waits.splice(i,1);w.r()}}
 const top=Eng.over[Eng.over.length-1];
 if(top&&top.update)top.update(dt);else if(Eng.scene&&Eng.scene.update)Eng.scene.update(dt);
 for(const s of Eng.over)if(s!==top&&s.bg)s.bg(dt);
 if(top&&Eng.scene&&Eng.scene.bg)Eng.scene.bg(dt);
 Eng.shake=Math.max(0,Eng.shake-dt*28);Eng.flash=Math.max(0,Eng.flash-dt*3.2);Inp.p={}}
function draw(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;
 g.save();if(Eng.shake>0&&!Opt.calm)g.translate(rnd(-Eng.shake,Eng.shake)|0,rnd(-Eng.shake,Eng.shake)|0);
 if(Eng.scene)Eng.scene.draw();for(const s of Eng.over)s.draw&&s.draw();g.restore();
 if(Eng.flash>0){g.globalAlpha=Eng.flash*(Opt.calm?.25:.8);g.fillStyle=Eng.flashC;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(Eng.fadeV>0){g.globalAlpha=Eng.fadeV;g.fillStyle=Eng.fadeC;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(Toast.t>0)Toast.draw()}
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!Eng.manual){tick(dt);draw()}requestAnimationFrame(loop)}
const until=f=>new Promise(r=>Eng.waits.push({f,r}));
const wait=s=>{let t=0;return until(dt=>(t+=dt)>=s)};
const tween=(s,f)=>{let t=0;return until(dt=>{t=Math.min(s,t+dt);f(t/s);return t>=s})};
const fadeOut=(s=.35,c='#000')=>{Eng.fadeC=c;return tween(s,k=>Eng.fadeV=k)},fadeIn=(s=.35)=>tween(s,k=>Eng.fadeV=1-k);
const Toast={t:0,s:'',q:[],draw(){const a=clamp(Math.min(this.t,2.6-this.t)*5,0,1);g.globalAlpha=a;const w=tw(this.s)+48;panel(W/2-w/2,22,w,50,{line:C.gold});T(this.s,W/2,56,{a:'center',o:0});g.globalAlpha=1}};
function toast(s){Toast.q.push(s)}
const toastTick=dt=>{if(Toast.t>0)Toast.t-=dt;else if(Toast.q.length){Toast.s=Toast.q.shift();Toast.t=2.6;}};

// ── 设置与存档 ──
const Opt={calm:false,diff:1,text:1,help:true};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
Object.assign(Opt,store.get('possum_opt')||{});if(Opt.mv!==undefined){Snd.mv=Opt.mv;Snd.sv=Opt.sv}
function saveOpt(){Opt.mv=Snd.mv;Opt.sv=Snd.sv;store.set('possum_opt',Opt)}

// ── 对话框 ──
let FAST=false;
class Dialog{constructor(who,face,text,resolve,o={}){Object.assign(this,{who,face,resolve,o});this.lines=wrap(text,o.w||(faceImg(who,face)?690:850));this.pages=[];for(let i=0;i<this.lines.length;i+=4)this.pages.push(this.lines.slice(i,i+4));this.pg=0;this.n=0;this.t=0;this.pop=0}
 update(dt){this.pop=Math.min(1,this.pop+dt*7);const len=this.pages[this.pg].join('').length,sp=[24,42,90][Opt.text];
  if(this.n<len){const o=this.n|0;const ch=this.pages[this.pg].join('')[o];this.n+=dt*sp*('，。！？…—'.includes(ch)&&ch?.28:1);if((this.n|0)>o&&(this.n|0)%3===0)blip(this.who);if(hit('a')||(held('b')&&this.pop>=1))this.n=len}
  else{this.t+=dt;if(hit('a')||(held('b')&&this.t>.07)){this.t=0;if(++this.pg>=this.pages.length){Eng.over.splice(Eng.over.indexOf(this),1);this.resolve()}else this.n=0}}}
 draw(){const f=faceImg(this.who,this.face),e=1-Math.pow(1-this.pop,3),y=H-168+(1-e)*30;g.globalAlpha=e;
  const nm=NAMES[this.who];panel(24,y,W-48,150,{bg:this.who==='n'?'#141021':C.panel});let x=54;
  if(f){const fh=172,fw=f.width*fh/f.height;g.save();g.beginPath();g.rect(28,y-80,220,226);g.clip();const bob=this.n<this.pages[this.pg].join('').length?Math.abs(Math.sin(Eng.time*16))*2:0;g.drawImage(f,132-fw/2,y+146-fh+bob,fw,fh);g.restore();x=232}
  if(nm){const w=tw(nm)+32;panel(x-8,y-24,w,40,{bg:NCOL[this.who]||C.panel2,in:0});T(nm,x+8,y+4,{o:4})}
  let n=this.n|0,ly=y+(nm?48:40);for(const l of this.pages[this.pg]){if(n<=0)break;T(l.slice(0,n),x,ly,{o:0,c:this.who==='n'?'#d9cdf0':C.txt});n-=l.length;ly+=29}
  const full=this.n>=this.pages[this.pg].join('').length;if(full&&!Inp.touch)T('Z 继续',W-66,y+134,{a:'right',s:20,o:0,c:C.dim});if(full&&Math.sin(Eng.time*7)>-.3){g.fillStyle=C.pink;g.beginPath();g.moveTo(W-58,y+122);g.lineTo(W-42,y+122);g.lineTo(W-50,y+132);g.fill()}g.globalAlpha=1}
 bg(){}}
function say(who,face,text,o){if(text===undefined){text=face;face=0}G.log.push([who,text]);return new Promise(r=>Eng.over.push(new Dialog(who,face,text,r,o)))}
const narr=(t,o)=>say('n',0,t,o);
class Choice{constructor(opts,resolve,o={}){this.opts=opts;this.resolve=resolve;this.i=0;this.o=o;this.t=0}
 update(dt){this.t+=dt;if(hit('u')||hit('l')){this.i=(this.i+this.opts.length-1)%this.opts.length;sfx('move')}if(hit('d')||hit('r')){this.i=(this.i+1)%this.opts.length;sfx('move')}
  if(this.t>.15&&hit('a')){sfx('ok');this.done(this.i)}else if(this.o.cancel!==undefined&&back()){sfx('no');this.done(this.o.cancel)}}
 done(i){Eng.over.splice(Eng.over.indexOf(this),1);this.resolve(i)}
 geom(){const w=Math.min(880,Math.max(...this.opts.map(s=>tw(s)))+90),h=this.opts.length*40+26,x=(W-w)/2,y=H-h-30-(this.o.up||0);return{x,y,w,h}}
 draw(){const{x,y,w,h}=this.geom();if(this.o.title){const l=wrap(this.o.title,w>500?w-40:560);const ph=l.length*30+26,pw=Math.max(w,620);panel(W/2-pw/2,y-ph-14,pw,ph);l.forEach((s,i)=>T(s,W/2,y-ph+22+i*30,{a:'center',o:0}))}
  panel(x,y,w,h,{line:C.gold});this.opts.forEach((s,i)=>{const yy=y+40+i*40;if(i===this.i){g.fillStyle='#4a2f6e';g.fillRect(x+12,yy-27,w-24,36);drawHeart(x+30,yy-9,1+Math.sin(Eng.time*8)*.1)}T(s,x+52,yy,{o:0,c:i===this.i?C.gold:C.txt})});hint(this.o.cancel!==undefined?'Z 确认　X / Esc 返回':'Z 确认',W/2,H-10)}
 tap(px,py){const{x,y,w}=this.geom();if(px<x||px>x+w)return;const i=Math.floor((py-y-13)/40);if(i>=0&&i<this.opts.length){this.i=i;this.t=1;press('a');setTimeout(()=>release('a'),30)}}}
const choose=(opts,o)=>new Promise(r=>Eng.over.push(new Choice(opts,r,o)));
const HEART=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
function drawHeart(x,y,s=1,c=C.pink){const p=2.2*s;g.fillStyle=c;for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(HEART[j][i]==='X')g.fillRect(x+(i-3.5)*p,y+(j-3)*p,p+.4,p+.4)}
