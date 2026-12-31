/* 规则：不碰页面，可以在 Node 里跑 */
const T=60,R=Math.random,TAU=Math.PI*2,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[R()*a.length|0],hyp=Math.hypot,ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
/* 难度手感：fd 每层敌人伤害，cl 清房恢复生命上限的比例，iv 受伤后的无敌时间，nk 近身撞伤倍率 */
const TUNE={fd:[.6,.88,1.12],cl:.08,iv:1.1,nk:.8};
let G=null,SFX=()=>{},QDONE={},ONQ=()=>{};
const has=k=>G.it.find(i=>i.k==k);
const quest=q=>{if(!QDONE[q]){QDONE[q]=1;G.unl.push(q);ONQ(q)}};
function newRun(h,df){const H=HERO[h];G={h,df,fl:0,rm:0,t:0,it:[],w:H.w,wm:{},coin:(H.coin||0)+(QDONE.q7?20:0),hp:0,sh:0,p:{x:0,y:0,vx:0,vy:0,f:1,g:0,cy:0,jb:0,air:0,ds:0,dcd:0,inv:0,ph:0,sq:1,aim:0,dr:0},cd:0,cad:0,en:[],pb:[],eb:[],fx:[],num:[],mn:[],late:[],rg:{},best:0,kills:0,rr:2+(QDONE.q4?1:0),dmgBy:{},unl:[],seen:{},pend:[],doors:[],st8:'fight',stop:0,slow:0,shake:0,rt:0,rooms:0,hits:0,bossHit:0,lastBy:'',resT:-9};
 addItem(H.it);G.hp=G.s.hp;enter({k:'item',s:'any'});return G}
function stats(){const H=HERO[G.h],s={hp:H.hp+(QDONE.q8?10:0),healx:1,crit:.08,critx:1.8,dmg:1,rate:1,sp:H.sp,dcd:1,coinx:1,zapn:0,zapx:1,boomx:1,boomr:1,shmax:30,arm:0,minx:1,mint:0,pierce:0,bounce:0,chain:.12,rich:0,shdmg:0,twice:0};
 for(const i of G.it){const q=IT[i.k].st;if(q)for(const k in q){const flat=['pierce','bounce','zapn'].includes(k);if(k=='rich'||k=='shdmg'||k=='twice')s[k]=i.l;else s[k]+=flat?q[k]+(i.l>2?1:0):q[k]*LV(i.l)}}
 s.hp=Math.round(s.hp+(G.hpx||0));s.dcd=Math.max(.45,s.dcd);s.arm=Math.min(.55,s.arm+(WP[G.w].arm||0));if(G.s)G.hp+=Math.max(0,s.hp-G.s.hp);G.s=s;G.hp=Math.min(G.hp,s.hp)}
function addItem(k){let i=has(k);if(i)i.l=Math.min(3,i.l+1);else G.it.push(i={k,l:1,c:0,rd:0});stats();const n=G.it.filter(x=>IT[x.k].s==IT[k].s).length;if(n>=5&&IT[k].s!='yin')quest('q7');return i}
const dmgMul=()=>{let m=G.s.dmg;if(G.s.rich)m+=Math.min(.3+.1*G.s.rich,Math.floor(G.coin/10)*.02);if(G.s.shdmg&&G.sh>0)m+=.25;return m};
/* ---- 房间 ---- */
function enter(d){G.rm++;G.rooms++;G.rew=d;G.en=[];G.pb=[];G.eb=[];G.mn=[];G.doors=[];G.late=[];G.fx=[];G.num=[];G.rt=0;G.wave=0;G.bossHit=0;G.cp=null;
 const boss=G.rm==6,shop=d.k=='shop';const B=boss?RB:shop?RS:RM[(G.last=(()=>{let i;do i=R()*RM.length|0;while(i==G.last);return i})())];const flip=R()<.5;const W=B.w*T,H=14*T,fx=(x,w)=>flip?B.w-x-w:x;
 G.r={W,H,boss,shop,fl:G.fl,sol:[{x:-60,y:-400,w:90,h:H+800},{x:W-30,y:-400,w:90,h:H+800},{x:-60,y:13*T,w:W+120,h:300},{x:-60,y:-400,w:W+120,h:400},...(B.s||[]).map(a=>({x:fx(a[0],a[2])*T,y:a[1]*T,w:a[2]*T,h:a[3]*T,b:1}))],pl:(B.p||[]).map(a=>({x:fx(a[0],a[2])*T,y:a[1]*T,w:a[2]*T})),sp:(B.k||[]).map(a=>({x:fx(a[0],a[1])*T,y:13*T-16,w:a[1]*T})),seed:R()*1e6|0};
 const p=G.p;p.x=boss||shop?T*2.2:T*2;p.y=topAt(p.x)-26;p.vx=p.vy=0;p.f=1;p.ds=0;G.st8=shop?'shop':'fight';
 if(boss){spawnBoss()}else if(!shop){G.waves=(G.rm<2&&G.fl==0?2:3);nextWave()}else{G.stock=rollItems('any',3,1);G.buys={};mkDoors()}}
function topAt(x){let y=13*T;for(const s of G.r.sol)if(s.b&&x>s.x-14&&x<s.x+s.w+14)y=Math.min(y,s.y);return y}
function nextWave(){G.wave++;const el=G.rew.k=='elite'&&G.wave==G.waves;let b=4.6+G.fl*2.4+(G.rm-1)*1+(G.wave-1)*.8,pool=FLR[G.fl].pool.filter(k=>!(G.fl==0&&G.rm<3&&EN[k].c>2)),n=0;const L=[];if(el){const k=pick(pool.filter(k=>EN[k].c>=2));L.push([k,1]);b-=4}
 while(b>0&&n<10){const c=pool.filter(k=>EN[k].c<=b+1&&(k!='cond'||(L.length>1&&!L.find(q=>q[0]=='cond'))));if(!c.length)break;const k=pick(c);L.push([k,0]);b-=EN[k].c;n++}
 L.forEach(([k,e],i)=>{let x,y,t=0;do{x=rnd(T*1.5,G.r.W-T*1.5);t++}while(Math.abs(x-G.p.x)<330&&t<30);y=EN[k].fl?rnd(T*4,T*8):null;if(y==null){const c=G.r.pl.filter(q=>x>q.x+20&&x<q.x+q.w-20);y=(c.length&&R()<.6?pick(c).y:topAt(x))-EN[k].r;if(G.r.sp.some(s=>x>s.x-30&&x<s.x+s.w+30)&&y>12*T)x=s_shift(x)}
  G.late.push({t:.15+i*.12,spawn:[k,x,y,e]})})}
const s_shift=x=>{for(const s of G.r.sp)if(x>s.x-40&&x<s.x+s.w+40)return x<s.x+s.w/2?s.x-60:s.x+s.w+60;return x};
const hpS=()=>[1.05,2.6,5.4][G.fl]*(1+(G.rm-1)*.11)*DIFF[G.df].hp;
function mk(k,x,y,el){const d=EN[k],hp=d.hp*hpS()*(el?4.2:1),e={k,x,y,vx:0,vy:0,r:d.r*(el?1.35:1),hp,mx:hp,f:x>G.p.x?-1:1,t:rnd(.4,1.4),a:0,st:0,hit:0,stun:0,fl:d.fl,el,born:.35,s:R()*9,sh:0};if(el)e.y-=e.r-d.r+1;G.en.push(e);G.seen[k]=1;return e}
function spawnBoss(){const d=BOSS[G.fl],W=G.r.W;const hp=d.hp*DIFF[G.df].hp;G.boss={k:d.k,boss:1,x:W*.72,y:d.k=='jing'?T*7:d.k=='bell'?T*5:13*T-d.r,vx:0,vy:0,r:d.r,hp,mx:hp,f:-1,t:1.6,st:0,a:0,hit:0,stun:0,fl:1,born:1,s:0,ph:0,sh:0,n:d.n};G.en.push(G.boss);SFX('boss')}
/* ---- 连锁 ---- */
function emit(ev,x,y,c,tg){c=c||{n:0,u:{}};for(const i of G.it){const d=IT[i.k];if(d.on!=ev)continue;if((c.u[i.k]||0)>=(G.s.twice?2:1))continue;if(++i.c<(d.ev||1))continue;if(G.t<i.rd){i.c=(d.ev||1)-1;continue}i.c=0;i.rd=G.t+(d.cd||.12);c.u[i.k]=(c.u[i.k]||0)+1;c.n++;const n=c.n;G.late.push({t:.055,f:()=>{G.rg[i.k]={t:G.t,n};SFX('ring',n,IT[i.k].s);G.lastN=n;G.lastNT=G.t;if(n>G.best)G.best=n;if(n>=6)quest('q2');if(n>=9)quest('q4');for(const q of d.do)act(i,q,x,y,c,tg);
   if(n>=5&&(n-5)%3==0&&G.t-G.resT>3.5){G.resT=G.t;reson(n)}}})}
 return c}
function reson(n){const p=G.p,d=(26+n*7)*[1,1.7,2.7][G.fl]*dmgMul();G.fx.push({k:'res',x:p.x,y:p.y,t:.7,m:.7,n});G.shake=Math.max(G.shake,9);G.slow=.22;SFX('res',n);G.eb.length&&(G.eb=G.eb.filter(b=>hyp(b.x-p.x,b.y-p.y)>520));for(const e of[...G.en])if(hyp(e.x-p.x,e.y-p.y)<620)hurt(e,d,null,'安可',{q:1})}
const near=(x,y,n,rg=9e9,ex)=>G.en.filter(e=>e.hp>0&&e.born<=0&&!e.hid&&e!==ex&&hyp(e.x-x,e.y-y)<rg).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y)).slice(0,n);
function act(i,q,x,y,c,tg){const k=q[0],[a,b]=valOf(q,i.l),p=G.p,s=G.s,M=(1+s.chain*(c.n-1))*dmgMul(),nm=IT[i.k].n;
 if(k=='heal')heal(a,c);else if(k=='coin')coin(a,c);else if(k=='shield')shield(a,c);
 else if(k=='note')for(let j=0;j<a;j++)note(p.x,p.y-14,b*M,c,nm,IT[i.k].s,j);
 else if(k=='spend'){if(G.coin>=a){G.coin-=a;for(let j=0;j<5;j++)note(p.x,p.y-14,b*M,c,nm,'qian',j)}}
 else if(k=='zap'){const L=near(p.x,p.y,a+s.zapn,680);if(L.length){for(const e of L)zapAt(e,b*M*s.zapx,c,nm);SFX('zap');emit('zap',L[0].x,L[0].y,c)}}
 else if(k=='boom')boom(['heal','hurt','dash','djump'].includes(IT[i.k].on)?p.x:x,['heal','hurt','dash','djump'].includes(IT[i.k].on)?p.y:y,a,b*M,c,nm);
 else if(k=='scatter'){for(let j=0;j<a;j++){const A=j/a*TAU+R(),X=x+Math.cos(A)*95,Y=y+Math.sin(A)*70;G.late.push({t:.09+j*.06,f:()=>boom(X,Y,80,b*M,c,nm,1)})}}
 else if(k=='rocket'){const e=near(p.x,p.y,1,800)[0];G.pb.push({x:p.x,y:p.y-20,vx:(e?Math.sign(e.x-p.x):p.f)*200,vy:-620,r:8,d:b*M,c,t:1.6,k:'rock',src:nm,hs:new Set,tg:e})}
 else if(k=='mini')for(let j=0;j<a;j++)mini(c);
 else if(k=='ring')for(let j=0;j<a;j++){const A=j/a*TAU;G.pb.push({x:p.x,y:p.y-8,vx:Math.cos(A)*560,vy:Math.sin(A)*560,r:7,d:b*M,c,t:.6,k:'shard',src:nm,hs:new Set,pi:1,item:1})}
 else if(k=='haste'){G.hst=Math.max(G.hstT>0?G.hst:0,a);G.hstT=b}
 else if(k=='stun'){for(const e of near(x,y,12,b))e.stun=Math.max(e.stun,e.boss?a*.3:a);G.fx.push({k:'ring',x,y,r:b,t:.35,m:.35,c:'#9fe3ff'})}}
function heal(v,c){v=Math.max(1,Math.round(v*G.s.healx));const b=G.hp;G.hp=Math.min(G.s.hp,G.hp+v);if(G.hp>b)num(G.p.x,G.p.y-46,'+'+Math.round(G.hp-b),'#ff9aa5');emit('heal',G.p.x,G.p.y,c)}
function coin(v,c,drop){G.cfr=(G.cfr||0)+v*G.s.coinx;const n=Math.floor(G.cfr);G.cfr-=n;if(n<1)return;G.coin+=n;G.got=(G.got||0)+n;if(G.coin>=100)quest('q3');SFX('coin');G.fx.push({k:'coin',x:G.p.x,y:G.p.y-34,t:.5,m:.5});emit('coin',G.p.x,G.p.y,c)}
function shield(v,c){G.sh=Math.min(G.s.shmax,G.sh+v);G.fx.push({k:'shd',t:.3,m:.3});emit('shield',G.p.x,G.p.y,c)}
function note(x,y,d,c,src,s,j){const A=-Math.PI/2+(j%2?1:-1)*(.3+.35*j);G.pb.push({x,y,vx:Math.cos(A)*380,vy:Math.sin(A)*380,r:8,d,c,t:2.2,k:'note',src,s,hs:new Set,home:1})}
function zapAt(e,d,c,src){G.fx.push({k:'zap',x:e.x,y:e.y,t:.24,m:.24,s:R()*99});hurt(e,d,c,src,{q:1,z:1})}
function boom(x,y,r,d,c,src,q){r*=G.s.boomr;d*=G.s.boomx;G.fx.push({k:'boom',x,y,r,t:.38,m:.38});SFX('boom');G.shake=Math.max(G.shake,3.5);for(const e of[...G.en])if(e.hp>0&&e.born<=0&&hyp(e.x-x,e.y-y)<r+e.r)hurt(e,d,c,src,{q:1,kx:Math.sign(e.x-x)*160});emit('boom',x,y,c)}
function mini(c){if(G.mn.length>=8){G.mn[0].t=Math.max(G.mn[0].t,5)}else G.mn.push({x:G.p.x-G.p.f*30,y:G.p.y-30,vx:0,vy:-200,t:8+G.s.mint,a:0,s:R()*9});SFX('paper');emit('mini',G.p.x,G.p.y,c)}
const num=(x,y,v,c,b)=>{if(G.num.length<60)G.num.push({x:x+rnd(-8,8),y,v,c:c||'#fff',t:.7,b})};
function hurt(e,d,c,src,o={}){if(e.hp<=0||e.born>0||e.hid)return;
 if(o.w&&e.k=='shd'&&!o.p&&e.stun<=0&&Math.sign(o.bx||0)==-e.f){SFX('tink');G.fx.push({k:'spark',x:e.x+e.f*e.r,y:e.y,t:.2,m:.2});d*=.15}
 if(e.sh>0){e.sh--;G.fx.push({k:'ring',x:e.x,y:e.y,r:e.r+14,t:.25,m:.25,c:'#d9b6ff'});SFX('tink');return}
 let cr=0;if(!o.q&&R()<G.s.crit){cr=1;d*=G.s.critx}
 d=Math.max(1,d);e.hp-=d;G.idl=0;e.hit=.1;G.dmgBy[src]=(G.dmgBy[src]||0)+Math.min(d,d+e.hp);num(e.x,e.y-e.r-6,Math.round(d),cr?'#ffd34d':o.z?'#9fe3ff':'#fff',cr);
 if(o.kx&&!e.boss)e.vx+=o.kx*(e.el?.4:1);
 if(!o.q){emit('hit',e.x,e.y,c,e);if(cr)emit('crit',e.x,e.y,c,e);SFX(cr?'crit':'hit')}
 if(e.hp<=0)die(e,c)}
function die(e,c){G.kills++;G.stop=Math.max(G.stop,e.boss?.25:.035);G.fx.push({k:'die',x:e.x,y:e.y,r:e.r,t:.45,m:.45});SFX('die');
 if(e.boss){G.shake=20;G.eb=[];for(const q of G.en)if(q!=e&&q.hp>0){q.hp=0;G.fx.push({k:'die',x:q.x,y:q.y,r:q.r,t:.45,m:.45})}G.boss=null;coin(18);if(!G.bossHit)quest('q8');if(G.fl==0)quest('q1');if(G.fl==2){quest('q5');if(G.df>0)quest('q6')}return}
 if(e.k=='fat')for(let j=0;j<3;j++){const m=mk('mote',e.x+(j-1)*24,e.y-10);m.vy=-420;m.vx=(j-1)*200;m.born=.05;m.hp=m.mx*=.6}
 if(R()<(e.el?1:.42))coin(e.el?6:1);emit('kill',e.x,e.y,c)}
function harm(d,src){const p=G.p;if(p.inv>0||p.ds>0||G.over||G.st8!='fight')return false;d=Math.round(d*(1-G.s.arm)*DIFF[G.df].dmg*(src=='舞台灯'?1:TUNE.fd[G.fl]));p.inv=TUNE.iv;G.shake=Math.max(G.shake,8);G.stop=Math.max(G.stop,.06);
 if(G.sh>0){const a=Math.min(G.sh,d);G.sh-=a;d-=a;SFX('soak');emit('soak',p.x,p.y)}
 if(d>0){G.hp-=d;G.hits++;G.bossHit=1;num(p.x,p.y-40,'-'+d,'#ff5a6e',1);SFX('hurt');G.lastBy=src;G.red=.35;if(G.hp<=0){G.hp=0;G.over=1;G.st8='over';SFX('lose');return true}emit('hurt',p.x,p.y)}
 return true}
/* ---- 出手 ---- */
const WD=()=>WP[G.w],WM=k=>G.wm[k];
function fire(a){const w=WD(),p=G.p,s=G.s,M=dmgMul();let cd=w.cd/(s.rate*(1+(G.hstT>0?G.hst:0)));G.shots=(G.shots||0)+1;p.rec=1;
 const W=G.w,mx=p.x+Math.cos(a)*26,my=p.y-12+Math.sin(a)*26,nm=w.n;
 if(w.k=='shot'){let n=w.n1,d=w.dmg*M,pi=s.pierce,r=w.r,life=w.life,sp=w.sp,spr=w.spr;
  if(W=='gong0'){if(WM('san')){n=3;d*=.65;spr=.13}if(WM('yun')){pi+=2;d*=1.15}if(WM('da')){r=13;d*=1.6;cd/=.85}}
  if(W=='drum'){if(WM('lei'))cd/=1.35;if(WM('yuan'))life*=1.6;if(WM('zhen')&&G.shots%4==0)G.late.push({t:.05,f:()=>boom(p.x+Math.cos(a)*130,p.y-12+Math.sin(a)*130,110,28*M,null,nm)})}
  if(W=='flute'){if(WM('shuang')){n=2;d*=.7}if(WM('ji')){G.ramp=Math.min(1,(G.rampT>0?G.ramp||0:0)+.03);G.rampT=.3;cd/=1+.6*G.ramp}if(WM('chang')){pi+=1;d*=1.15}}
  for(let j=0;j<n;j++){let A=a+(n>1&&W!='flute'?(j/(n-1)-.5)*2*spr:rnd(-spr,spr)),ox=0;if(W=='flute'&&n==2){A=a;ox=j?7:-7}const v=sp*(W=='drum'?rnd(.86,1.1):1);G.pb.push({x:mx-Math.sin(a)*ox,y:my+Math.cos(a)*ox,vx:Math.cos(A)*v,vy:Math.sin(A)*v,r,d,t:life,k:W,src:nm,w:1,hs:new Set,pi,bo:s.bounce,home:W=='flute'&&WM('gen')?.5:0,ret:W=='gong0'&&WM('hui'),kb:w.kb,ox:p.x,oy:p.y})}
 }else if(w.k=='arc'){let r=w.r*(WM('da')?1.3:1);if(WM('lian'))cd/=1.35;G.fx.push({k:'arc',a,r,t:.16,m:.16});for(const e of[...G.en])if(hyp(e.x-p.x,e.y-p.y)<r+e.r){const q=Math.abs(((Math.atan2(e.y-p.y,e.x-p.x)-a+Math.PI*3)%TAU)-Math.PI);if(q<1.5||hyp(e.x-p.x,e.y-p.y)<e.r+36)hurt(e,w.dmg*M,null,nm,{kx:Math.cos(a)*w.kb,w:1,p:1})}
  for(const b of G.eb)if(!b.big&&hyp(b.x-p.x,b.y-p.y)<r+14){b.t=0;G.fx.push({k:'spark',x:b.x,y:b.y,t:.2,m:.2});if(WM('fan')){const e=near(b.x,b.y,1)[0],A=e?ang(b,e):a;G.pb.push({x:b.x,y:b.y,vx:Math.cos(A)*900,vy:Math.sin(A)*900,r:9,d:30*M,t:1,k:'gong0',src:nm,hs:new Set})}}
  if(WM('lang'))G.pb.push({x:mx,y:my,vx:Math.cos(a)*640,vy:Math.sin(a)*640,r:26,d:16*M,t:.75,k:'wave',src:nm,hs:new Set,pi:99,w:1})
 }else{if(WM('kuai'))cd/=1.35;const A=WM('shuang')?[a-.09,a+.09]:[a];for(const q of A){const cx=Math.cos(q),sy=Math.sin(q);let L=w.len;for(const o of G.r.sol){const t=rayBox(mx,my,cx,sy,o);if(t>0&&t<L)L=t}G.fx.push({k:'beam',x:mx,y:my,x2:mx+cx*L,y2:my+sy*L,t:.2,m:.2});let n=0;const hitL=G.en.filter(e=>{const tx=e.x-mx,ty=e.y-my,al=tx*cx+ty*sy;return al>-e.r&&al<L+e.r&&Math.abs(tx*sy-ty*cx)<e.r+w.r}).sort((x,y)=>hyp(x.x-mx,x.y-my)-hyp(y.x-mx,y.y-my));for(const e of hitL){hurt(e,w.dmg*M*(A.length>1?.7:1)*(WM('gong')?1+.3*n:1),null,nm,{kx:cx*90,w:1,p:1});n++;if(WM('lei')&&n<4){zapAt(e,16*M*s.zapx,null,nm);emit('zap',e.x,e.y)}}}}
 G.cd=cd;SFX('fire',W);emit('shoot',p.x,p.y)}
function rayBox(x,y,dx,dy,b){let a=0,c=1e9;for(const[o,d,l,h]of[[x,dx,b.x,b.x+b.w],[y,dy,b.y,b.y+b.h]]){if(Math.abs(d)<1e-6){if(o<l||o>h)return -1;continue}let u=(l-o)/d,v=(h-o)/d;if(u>v)[u,v]=[v,u];a=Math.max(a,u);c=Math.min(c,v)}return a<=c?a:-1}
/* ---- 移动 ---- */
function moveBox(o,hw,hh,dt,drop){o.x+=o.vx*dt;for(const s of G.r.sol)if(o.x+hw>s.x&&o.x-hw<s.x+s.w&&o.y+hh>s.y+1&&o.y-hh<s.y+s.h-1){if(o==G.p&&s.b&&o.y+hh-s.y<16&&o.vy>=0){o.y=s.y-hh;continue}o.wall=1;if(o==G.p)o.wl=G.t;if(o.x<s.x+s.w/2)o.x=s.x-hw;else o.x=s.x+s.w+hw;o.vx=o.b?-o.vx:0}
 o.x=clamp(o.x,30+hw,G.r.W-30-hw);const py=o.y;o.y+=o.vy*dt;o.g=0;for(const s of G.r.sol)if(o.x+hw>s.x+1&&o.x-hw<s.x+s.w-1&&o.y+hh>s.y&&o.y-hh<s.y+s.h){if(py<s.y+s.h/2){o.y=s.y-hh;o.g=1}else o.y=s.y+s.h+hh;o.vy=0}
 if(o.vy>=0&&!drop)for(const s of G.r.pl)if(o.x+hw*.7>s.x&&o.x-hw*.7<s.x+s.w&&py+hh<=s.y+3&&o.y+hh>=s.y){o.y=s.y-hh;o.vy=0;o.g=1;o.on=s}}
function player(dt,I){const p=G.p,s=G.s,V=335*s.sp;p.inv-=dt;p.dcd-=dt;p.jb-=dt;p.cy-=dt;p.dr-=dt;p.rec=Math.max(0,(p.rec||0)-dt*8);p.sq+=(1-p.sq)*Math.min(1,dt*14);
 if(I.jump)p.jb=.13;if(I.dash&&p.dcd<=0&&p.ds<=0){p.ds=.17;p.dcd=.72*s.dcd;p.da=Math.abs(I.x)>.2?Math.sign(I.x):p.f;p.inv=Math.max(p.inv,.24);p.vy=0;SFX('dash');G.fx.push({k:'dust',x:p.x,y:p.y+24,t:.3,m:.3});emit('dash',p.x,p.y)}
 if(p.ds>0){p.ds-=dt;p.vx=p.da*900;p.vy=0;G.fx.push({k:'gho',x:p.x,y:p.y,f:p.f,t:.22,m:.22});moveBox(p,14,25,dt,1);p.g&&(p.cy=.1);if(p.ds<=0)p.vx=p.da*V;return}
 const tx=clamp(I.x,-1,1)*V;p.vx+=(tx-p.vx)*Math.min(1,dt*(p.g?18:12));if(Math.abs(I.x)>.2)p.f=Math.sign(I.x);
 if(p.g){p.cy=.1;p.air=1;p.ph+=Math.abs(p.vx)*dt*.045}
 if(p.jb>0){if(I.down&&p.g&&p.on){p.dr=.2;p.jb=0;p.on=null;p.y+=4}else if(p.cy>0){p.vy=-880;p.jb=0;p.cy=0;p.sq=1.25;SFX('jump')}else if(p.air>0){p.air--;p.vy=-820;p.jb=0;p.sq=1.22;SFX('jump');G.fx.push({k:'dust',x:p.x,y:p.y+26,t:.3,m:.3});emit('djump',p.x,p.y)}}
 if(p.vy<-300&&!I.held)p.vy+=2600*dt;p.vy=Math.min(1000,p.vy+(p.vy<0?2350:2900)*dt);const wg=p.g,v0=p.vy;p.on=null;moveBox(p,14,25,dt,p.dr>0);if(!wg&&p.g&&v0>500){p.sq=.76;SFX('land');G.fx.push({k:'dust',x:p.x,y:p.y+25,t:.25,m:.25})}
 for(const k of G.r.sp)if(p.x>k.x&&p.x<k.x+k.w&&p.y+25>k.y+4){if(harm(10,'钢钉')&&!G.over){p.vy=-760}}}
function target(){const p=G.p;let b=null,bd=1e9;for(const e of G.en){if(e.hp<=0||e.born>0||e.hid)continue;let d=hyp(e.x-p.x,e.y-p.y);if(d>1500)continue;if(blocked(p.x,p.y-12,e.x,e.y))d+=500;if(e.k=='cond')d-=120;if(d<bd){bd=d;b=e}}return b}
function blocked(x,y,X,Y){const d=hyp(X-x,Y-y)||1,cx=(X-x)/d,cy=(Y-y)/d;for(const s of G.r.sol)if(s.b){const t=rayBox(x,y,cx,cy,s);if(t>0&&t<d)return true}return false}
/* ---- 敌人 ---- */
/* 地面怪找路：台面连成图，一步步跳上去或落下来 */
function surfs(){const r=G.r;if(r.sf)return r.sf;const L=[{x:30,w:r.W-60,y:13*T,s:1},...r.sol.filter(s=>s.b).map(s=>({x:s.x,w:s.w,y:s.y,s:1})),...r.pl.map(s=>({x:s.x,w:s.w,y:s.y}))];const gap=(a,b)=>Math.max(0,b.x-(a.x+a.w),a.x-(b.x+b.w));
 L.forEach((a,i)=>a.to=L.map((b,j)=>j).filter(j=>{const b=L[j],h=a.y-b.y;return j!=i&&(h>4?h<=290&&gap(a,b)<=300:gap(a,b)<=360)}));return r.sf=L}
const surfOf=(x,y)=>{const L=surfs();let b=0,by=1e9;L.forEach((s,i)=>{if(x>s.x-16&&x<s.x+s.w+16&&s.y>=y-10&&s.y<by){by=s.y;b=i}});return b};
function hop(a,b){if(a==b)return-1;const L=surfs(),pv={[a]:a},q=[a];while(q.length){const i=q.shift();if(i==b){let k=b;while(pv[k]!=a)k=pv[k];return k}for(const j of L[i].to)if(pv[j]==null){pv[j]=i;q.push(j)}}return-1}
function climb(e,dt,v){const p=G.p,L=surfs();
 if(e.jp){const B=e.jp;e.jt-=dt;const up=e.y+e.r>B.y-2&&e.vy<0;e.vx=up&&B.s?0:clamp((e.jx-e.x)*7,-760,760);if(e.g&&e.jt<e.jm-.12||e.jt<=0){e.jp=null;e.nt=.35;e.vx=0;e.sq=.8}return 1}
 if(!e.g)return 0;e.nt=(e.nt||0)-dt;if(e.nq!=null){e.vx=0;e.nq-=dt;e.sq=.82;if(e.nq<=0){const B=L[e.nb];e.nq=null;const h=Math.max(0,e.y+e.r-B.y),m=Math.min(e.r+8,B.w/2);e.jx=clamp(e.x+(p.x-e.x)*.25,B.x+m,B.x+B.w-m);const ap=h+70+Math.abs(e.jx-e.x)*.16;e.vy=-Math.sqrt(2*2300*ap);e.jp=B;e.jt=e.jm=2;e.sq=1.3;e.g=0;SFX('jump')}return 1}
 const ps=surfOf(p.x,p.y+22);if(p.g)e.pp=ps;const tgt=p.g?ps:e.pp;if(tgt==null)return 0;const a=surfOf(e.x,e.y+e.r-6);if(a==tgt)return 0;const n=hop(a,tgt);if(n<0)return 0;const A=L[a],B=L[n];
 if(B.y>A.y+4){if(!A.s&&e.x>B.x+8&&e.x<B.x+B.w-8){e.drp=.25;return 1}const x=clamp(p.x,B.x+30,B.x+B.w-30),d=x>e.x?1:-1;e.vx=d*v*1.25;return 1}
 const lo=B.s?B.x-e.r-150:B.x-130,hi=B.s?B.x+B.w+e.r+150:B.x+B.w+130;let bad=e.x<lo||e.x>hi;let gx=clamp(e.x,Math.max(lo+20,A.x+e.r),Math.min(hi-20,A.x+A.w-e.r));if(B.s&&e.x>B.x-e.r&&e.x<B.x+B.w+e.r){bad=1;gx=e.x<B.x+B.w/2?B.x-e.r-14:B.x+B.w+e.r+14}
 if(bad&&Math.abs(gx-e.x)>10){e.vx=Math.sign(gx-e.x)*v*1.25;return 1}
 if(e.nt<=0){e.nb=n;e.nq=.3}e.vx=0;return 1}

const ebul=(x,y,a,v,d,src,o)=>{if(G.eb.length<160)G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:8,d,t:5,src,...o})};
function foe(e,dt){const p=G.p,d=EN[e.k],dx=p.x-e.x,dy=p.y-e.y,D=hyp(dx,dy)||1,sl=e.el?1.15:1;e.a+=dt;
 if(e.k!='ram'||e.st!=2)if(e.st!=1)e.f=dx>0?1:-1;e.t-=dt;
 if(!e.fl){e.vy=Math.min(900,e.vy+2300*dt);const wv=e.vx;
  const cl=['mote','fat','ram','shd'].includes(e.k)&&(e.st==0||e.jp)&&!(e.lung>0)&&climb(e,dt,Math.max(d.sp,95)*sl);
  if(cl){}else if(e.k=='mote'||e.k=='fat'){if(e.g){e.vx*=.8;if(e.t<=0){e.t=rnd(.7,1.3);e.vy=-rnd(520,760);e.vx=clamp(dx,-1,1)*d.sp*2.3*sl;e.sq=1.3}}}
  else if(e.k=='spit'){if(e.st==0){e.vx=D>420?e.f*d.sp:D<220?-e.f*d.sp:0;if(e.t<=0&&D<760){e.st=1;e.t=.55}}else{e.vx=0;if(e.t<=0){const a=ang(e,p);for(let j=-1;j<=1;j++)ebul(e.x,e.y-6,a+j*.2,300+G.fl*30,d.dmg,d.n);SFX('spit');e.st=0;e.t=rnd(1.8,2.6)/sl}}}
  else if(e.k=='ram'){if(e.st==0){e.vx=e.f*d.sp;if(e.t<=0&&Math.abs(dy)<110&&Math.abs(dx)<560){e.st=1;e.t=.6;e.f=dx>0?1:-1}}else if(e.st==1){e.vx=-e.f*20;if(e.t<=0){e.st=2;e.t=.95;SFX('dash')}}else{e.vx=e.f*620*sl;if(e.t<=0||e.wall){e.st=3;e.t=.8;if(e.wall)G.shake=Math.max(G.shake,5)}if(e.st==3&&e.t>0);}if(e.st==3){e.vx*=.86;if(e.t<=0){e.st=0;e.t=rnd(.5,1.1)}}}
  else if(e.k=='lob'){if(e.st==0){e.vx=D>520?e.f*d.sp:D<260?-e.f*d.sp:0;if(e.t<=0&&D<820){e.st=1;e.t=.5}}else{e.vx=0;if(e.t<=0){const ft=.95,v0y=(dy-.5*1100*ft*ft)/ft;G.eb.push({x:e.x,y:e.y-20,vx:dx/ft*rnd(.9,1.1),vy:v0y,g:1100,r:12,d:d.dmg,t:3,src:d.n,k:'bag'});SFX('spit');e.st=0;e.t=rnd(1.5,2.3)/sl}}}
  else if(e.k=='shd'){e.vx=e.f*d.sp*sl;if(e.st==0&&D<130&&e.t<=0){e.st=1;e.t=.45}else if(e.st==1){e.vx=0;if(e.t<=0){e.vx=e.f*760;e.st=0;e.t=1.6;e.lung=.18}}if(e.lung>0){e.lung-=dt;e.vx=e.f*560}}
  const edge=!cl&&['spit','lob','shd'].includes(e.k)&&e.g;if(edge&&e.on&&(e.x+Math.sign(e.vx)*20<e.on.x||e.x+Math.sign(e.vx)*20>e.on.x+e.on.w))e.vx=0;
  if(['spit','lob'].includes(e.k)&&e.g&&Math.abs(dy)>120&&dy<0&&R()<dt*.5&&e.st==0)e.vy=-860;
  e.wall=0;const on=e.on;e.on=null;const dr=['spit','lob'].includes(e.k)&&e.g&&dy>90&&on&&R()<dt*1.5;if(dr)e.drp=.22;e.drp=(e.drp||0)-dt;moveBox(e,e.r*.8,e.r,dt,e.drp>0);
  for(const k of G.r.sp)if(e.x>k.x-8&&e.x<k.x+k.w+8&&e.y+e.r>k.y)e.vy=-650;
 }else{let ax=0,ay=0;
  if(e.k=='moth'){ax=dx/D*260;ay=(dy+Math.sin(e.a*4+e.s)*60)/D*260;const v=hyp(e.vx,e.vy),m=d.sp*(1+.12*G.fl)*sl;e.vx+=ax*dt*1.6;e.vy+=ay*dt*1.6;if(v>m){e.vx*=1-dt*3;e.vy*=1-dt*3}}
  else if(e.k=='lamp'||e.k=='cond'){const w=e.k=='lamp'?300:460;ax=(D>w?1:-1)*dx/D*d.sp;ay=(D>w?1:-1)*dy/D*d.sp+Math.sin(e.a*2+e.s)*30;e.vx+=(ax-e.vx)*dt*3;e.vy+=(ay-e.vy)*dt*3;if(e.t<=0){if(e.st==0){e.st=1;e.t=.65}else{e.st=0;if(e.k=='lamp'){const n=9+G.fl;for(let j=0;j<n;j++)ebul(e.x,e.y,j/n*TAU+e.s,210,d.dmg,d.n);SFX('spit');e.t=rnd(2.6,3.4)/sl;e.s+=.3}else{for(const q of near(e.x,e.y,3,520,e))if(!q.sh&&q.k!='cond'){q.sh=1;G.fx.push({k:'link',x:e.x,y:e.y,x2:q.x,y2:q.y,t:.4,m:.4})}e.t=4.2}}}}
  else if(e.k=='blink'){if(e.st==0){e.vx*=.9;e.vy*=.9;if(e.t<=0){e.st=1;e.t=.5;e.hid=1;e.tx=clamp(p.x+(R()<.5?-1:1)*130,60,G.r.W-60);e.ty=clamp(p.y-40,60,13*T-40);G.fx.push({k:'puff',x:e.x,y:e.y,t:.3,m:.3})}}else if(e.st==1){if(e.t<=0){e.hid=0;e.x=e.tx;e.y=e.ty;e.st=2;e.t=.42;G.fx.push({k:'puff',x:e.x,y:e.y,t:.3,m:.3})}}else if(e.st==2){if(e.t<=0){const a=ang(e,p);e.vx=Math.cos(a)*760;e.vy=Math.sin(a)*760;e.st=3;e.t=.3;SFX('dash')}}else if(e.t<=0){e.st=0;e.t=rnd(1.2,2)}}
  e.x=clamp(e.x+e.vx*dt,50,G.r.W-50);e.y=clamp(e.y+e.vy*dt,50,13*T-e.r)}
 if(!e.hid&&D<e.r+17&&!(e.k=='blink'&&e.st==2))harm(d.dmg*TUNE.nk*(e.el?1.2:1),d.n)}
/* ---- 头目 ---- */
function bossAI(b,dt){const p=G.p,W=G.r.W,FL=13*T;b.a+=dt;b.t-=dt;const ph=b.hp<b.mx*.5?1:0;if(ph&&!b.ph){b.ph=1;b.st=0;b.t=1.1;b.q=0;G.shake=12;G.eb=[];SFX('boss');G.fx.push({k:'ring',x:b.x,y:b.y,r:320,t:.6,m:.6,c:'#ff7a8a'})}
 const n=b.n;
 if(b.k=='bell'){ // 悬吊摆动 / 砸地 / 环音
  if(b.st==0){const tx=W/2+Math.sin(b.a*(.8+.3*ph))*W*.32,ty=T*4.6+Math.abs(Math.cos(b.a*.8))*70;b.x+=(tx-b.x)*dt*2;b.y+=(ty-b.y)*dt*2;if(b.t<=0){b.q=(b.q||0)+1;b.st=b.q%3==0?3:b.q%3==1?1:4;b.t=b.st==1?.75:.6}}
  else if(b.st==1){b.x+=(p.x-b.x)*dt*5;b.y+=(T*3.4-b.y)*dt*4;if(b.t<=0){b.st=2;b.vy=0;b.tx=b.x}}
  else if(b.st==2){b.vy+=4200*dt;b.y+=b.vy*dt;if(b.y>FL-b.r){b.y=FL-b.r;b.st=5;b.t=ph?.8:1.25;G.shake=16;SFX('gong');for(const s of[-1,1])for(let j=0;j<(ph?2:1);j++)G.eb.push({x:b.x+s*50,y:FL-18,vx:s*(380-j*130),vy:0,r:17,d:14,t:3,src:n,k:'surf',big:1});if(ph)for(let j=0;j<6;j++)ebul(b.x,b.y-40,-Math.PI*(.15+.14*j),330,10,n,{g:300})}}
  else if(b.st==5){if(b.t<=0){b.sl=(b.sl||0)+1;if(ph&&b.sl%3){b.st=1;b.t=.5}else{b.st=0;b.t=1.1;b.sl=0}}}
  else if(b.st==3){if(b.t<=0){b.k2=(b.k2||0)+1;const m=14+ph*4;for(let j=0;j<m;j++)ebul(b.x,b.y,(j+(b.k2%2)*.5)/m*TAU,215+ph*25,10,n);SFX('gong');if(b.k2>=2+ph){b.st=0;b.k2=0;b.t=1.2}else b.t=.6}}
  else if(b.st==4){b.x+=(p.x>W/2?W*.25-b.x:W*.75-b.x)*dt*3;if(b.t<=0){b.k2=(b.k2||0)+1;const a=ang(b,p);for(let j=-1;j<=1;j++)ebul(b.x,b.y+30,a+j*.16,360,10,n);SFX('spit');if(b.k2>=4+ph*2){b.st=0;b.k2=0;b.t=1.3}else b.t=.26}}}
 else if(b.k=='phon'){ // 走动 / 吸 / 扫射光束 / 放蛾
  if(b.st==0){b.f=p.x>b.x?1:-1;b.x+=b.f*(70+ph*30)*dt;if(b.t<=0){b.q=(b.q||0)+1;const s=[1,3,4,5][b.q%4];b.st=s;b.t=s==1?1.7:s==3?.8:s==4?.5:.7;if(s==1)SFX('suck')}}
  else if(b.st==1){const s=Math.sign(b.x-p.x);if(p.ds<=0)p.vx+=s*dt*(1500+400*ph);if(R()<dt*14)G.fx.push({k:'suck',x:p.x+rnd(-300,300),y:p.y+rnd(-160,120),x2:b.x,y2:b.y-40,t:.4,m:.4});if(b.t<=0){const m=16+ph*6;for(let j=0;j<m;j++)ebul(b.x,b.y-40,-Math.PI*(j/(m-1)),rnd(260,440),11,n,{g:420});SFX('gong');b.st=0;b.t=1.4}}
  else if(b.st==3){b.la=b.la0=p.x>b.x?-.05:Math.PI+.05;b.ls=p.x>b.x?-1:1;if(b.t<=0){b.st=6;b.t=1.9;SFX('beam')}}
  else if(b.st==6){b.la+=b.ls*dt*(.62+ph*.18);const cx=Math.cos(b.la),sy=Math.sin(b.la),tx=p.x-b.x,ty=p.y-(b.y-40),al=tx*cx+ty*sy;if(al>0&&Math.abs(tx*sy-ty*cx)<26)harm(16,n);if(ph&&R()<dt*5)ebul(b.x,b.y-40,rnd(-Math.PI,0),260,10,n);if(b.t<=0){b.st=0;b.t=1.3}}
  else if(b.st==4){if(b.t<=0){if(near(b.x,b.y,9,9e9,b).length<4)for(let j=0;j<2+ph;j++){const m=mk('moth',b.x,b.y-70);m.vx=rnd(-200,200);m.vy=-220;m.hp=m.mx*=.7}b.st=0;b.t=1.2}}
  else if(b.st==5){if(b.t<=0){b.k2=(b.k2||0)+1;for(let j=0;j<5;j++){const tx=p.x+(j-2)*110,ft=1.1;G.eb.push({x:b.x,y:b.y-60,vx:(tx-b.x)/ft,vy:(FL-b.y+60-.5*1000*ft*ft)/ft,g:1000,r:13,d:12,t:3,src:n,k:'bag'})}SFX('spit');if(b.k2>1+ph){b.st=0;b.k2=0;b.t=1.4}else b.t=.75}}}
 else{ // 静先生：指挥棒
  const go=(x,y)=>{b.tx=x;b.ty=y};if(b.tx==null)go(b.x,b.y);b.x+=(b.tx-b.x)*dt*4;b.y+=(b.ty-b.y)*dt*4;b.f=p.x>b.x?1:-1;
  if(b.st==0){if(b.t<=0){b.q=(b.q||0)+1;const L=ph?[1,2,4,3,5]:[1,2,3,4];b.st=L[b.q%L.length];b.t=.65;b.k2=0;go(clamp(p.x+(R()<.5?-1:1)*rnd(280,420),120,W-120),rnd(T*4,T*7.5))}}
  else if(b.t<=0){b.k2++;
   if(b.st==1){const m=4+ph,off=b.k2*.21;for(let j=0;j<m;j++)ebul(b.x,b.y,j/m*TAU+off,245,11,n);SFX('tick');b.t=.13;if(b.k2>16+ph*6)b.st=9}
   else if(b.st==2){const g=1+(R()*3|0),row=5;for(let j=0;j<row+1;j++)if(j!=g&&j!=g+1)G.eb.push({x:p.x>W/2?40:W-40,y:FL-30-j*T*1.35,vx:p.x>W/2?330:-330,vy:0,r:15,d:12,t:6,src:n,k:'rest'});SFX('gong');b.t=1.05;if(b.k2>=3+ph)b.st=9}
   else if(b.st==3){G.late.push({t:0,tele:1});const x=clamp(p.x+p.vx*.25,60,W-60);G.fx.push({k:'tele',x,t:.55,m:.55});G.late.push({t:.55,f:()=>{if(G.boss!=b)return;G.fx.push({k:'pillar',x,t:.3,m:.3});G.shake=Math.max(G.shake,6);SFX('gong');if(Math.abs(G.p.x-x)<44)harm(17,n)}});b.t=ph?.36:.5;if(b.k2>=5+ph*3)b.st=9}
   else if(b.st==4){if(b.k2==1){go(p.x,clamp(p.y-20,T*3,FL-60));b.t=.35}else{const a=ang(b,p);for(let j=-2;j<=2;j++)ebul(b.x,b.y,a+j*.17,400,11,n);SFX('spit');b.t=.5;go(clamp(p.x+(R()<.5?-1:1)*260,120,W-120),rnd(T*5,T*9));if(b.k2>=4+ph)b.st=9}}
   else if(b.st==5){const m=near(b.x,b.y,9,9e9,b).length;if(m<3){mk('blink',W*.25,T*7).hp*=.6;mk('lamp',W*.75,T*5).hp*=.6}b.st=9}
   if(b.st==9){b.st=0;b.t=ph?.75:1.1}}}
 if(hyp(p.x-b.x,p.y-b.y)<b.r+12&&b.st!=6)harm(13,n)}
/* ---- 追光灯：战斗里赖在一个地方不动，灯光师会把舞台灯砸下来 ---- */
const CAMP={dx:135,dy:95,t:1.6,warn:.75,gap:1.15,r:62,dmg:25};
function camp(dt){const p=G.p,c=G.cp||(G.cp={x:p.x,y:p.y,t:0,n:0});const off=!G.en.some(e=>e.hp>0&&e.born<=0);
 if(Math.abs(p.x-c.x)>CAMP.dx||p.g&&Math.abs(p.y-c.y)>CAMP.dy){c.x=p.x;c.y=p.y;c.t=0;c.n=0;return}
 if(off||(c.t+=dt)<CAMP.t)return;c.t-=CAMP.gap;const x=p.x,y=p.y+25,d=CAMP.dmg+Math.min(5,c.n)*6;c.n++;SFX('spotl');G.fx.push({k:'spot',x,y,t:CAMP.warn,m:CAMP.warn});
 G.late.push({t:CAMP.warn,hz:1,f:()=>{G.fx.push({k:'crash',x,y,t:.45,m:.45});G.shake=Math.max(G.shake,7);SFX('crash');if(Math.abs(p.x-x)<CAMP.r&&Math.abs(p.y+25-y)<120)harm(d,'舞台灯')}})}
/* ---- 每步 ---- */
function step(dt,I){if(G.over)return;if(G.stop>0){G.stop-=dt;return}if(G.slow>0){G.slow-=dt;dt*=.35}G.t+=dt;G.rt+=dt;G.shake=Math.max(0,G.shake-dt*34);G.red=Math.max(0,(G.red||0)-dt);const p=G.p;
 G.hstT=(G.hstT||0)-dt;G.rampT=(G.rampT||0)-dt;
 for(let i=0;i<G.late.length;i++){const l=G.late[i];l.t-=dt;if(l.t<=0){G.late.splice(i--,1);if(l.f)l.f();else if(l.spawn){const e=mk(...l.spawn);e.born=.65;G.fx.push({k:'born',x:e.x,y:e.y,r:e.r,t:.65,m:.65})}}}
 player(dt,I);if(G.over)return;if(G.st8=='fight')camp(dt);const tg=target();if(I.aim!=null)p.aim=I.aim;else if(tg)p.aim=ang({x:p.x,y:p.y-12},tg);else p.aim=p.f>0?0:Math.PI;
 G.cd-=dt;if(I.fire&&G.cd<=0&&(tg||I.aim!=null)){if(Math.abs(I.x)<.2)p.f=Math.cos(p.aim)>=0?1:-1;fire(p.aim)}
 if(G.en.length)for(const i of G.it)if(IT[i.k].on=='tick'&&G.t>=i.rd)emit('tick',p.x,p.y);
 for(const b of G.pb){b.t-=dt;if(b.k=='rock'){b.vy+=500*dt;if(b.tg&&b.tg.hp>0&&b.t<1.25){const a=ang(b,b.tg);b.vx+=(Math.cos(a)*700-b.vx)*dt*6;b.vy+=(Math.sin(a)*700-b.vy)*dt*6}}
  if(b.home&&(b.k!='note'||b.t<2)){if(!b.tg||b.tg.hp<=0||b.tg.hid)b.tg=near(b.x,b.y,1,b.k=='note'?900:300)[0];if(b.tg){const a=ang(b,b.tg),v=b.k=='note'?660:hyp(b.vx,b.vy),q=Math.min(1,dt*(b.k=='note'?9:5));b.vx+=(Math.cos(a)*v-b.vx)*q;b.vy+=(Math.sin(a)*v-b.vy)*q}}
  if(b.ret&&b.t<.45&&!b.bk){b.bk=1;b.hs=new Set;b.t=.8}if(b.bk){const a=ang(b,p);b.vx+=(Math.cos(a)*1100-b.vx)*dt*8;b.vy+=(Math.sin(a)*1100-b.vy)*dt*8;if(hyp(b.x-p.x,b.y-p.y)<26)b.t=0}
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(const e of G.en){if(b.t<=0)break;if(e.hp<=0||e.born>0||e.hid||b.hs.has(e)||hyp(e.x-b.x,e.y-b.y)>e.r+b.r)continue;b.hs.add(e);let d=b.d;if(b.k=='drum'&&WM('tie')&&hyp(e.x-p.x,e.y-p.y)<e.r+130)d*=1.6;
   if(b.k=='rock'){boom(b.x,b.y,95,b.d,b.c,b.src);b.t=0;break}
   const c=b.c||(b.cc=b.cc||null);hurt(e,d,c,b.src,{kx:Math.sign(b.vx)*(b.kb||60),w:b.w,bx:b.vx});if(!(b.pi-->0))b.t=0}
  if(b.t>0&&b.k!='note'&&b.k!='wave'){for(const s of G.r.sol)if(b.x>s.x&&b.x<s.x+s.w&&b.y>s.y&&b.y<s.y+s.h){if(b.k=='rock'){boom(b.x,b.y,95,b.d,b.c,b.src);b.t=0}else if(b.bo>0){b.bo--;const ox=b.x-b.vx*dt;if(ox<=s.x||ox>=s.x+s.w)b.vx*=-1;else b.vy*=-1;b.x+=b.vx*dt*1.5;b.y+=b.vy*dt*1.5;b.hs=new Set;b.t+=.2}else if(!b.bk){b.t=0;G.fx.push({k:'spark',x:b.x,y:b.y,t:.14,m:.14})}break}}}
 G.pb=G.pb.filter(b=>b.t>0);
 for(const m of G.mn){m.t-=dt;m.a-=dt;let e=near(m.x,m.y,1,760)[0];const a=e?ang(m,e):ang(m,p),D=e?hyp(e.x-m.x,e.y-m.y):hyp(p.x-m.x,p.y-m.y),v=e?430:(D>70?300:0);if(m.a<.35){m.vx+=(Math.cos(a)*v-m.vx)*dt*6;m.vy+=(Math.sin(a)*v-m.vy)*dt*6}m.x+=m.vx*dt;m.y+=m.vy*dt;if(e&&D<e.r+20&&m.a<=0){m.a=.62;hurt(e,22*G.s.minx*dmgMul()*(1+.12*G.fl),null,'幽灵乐迷',{q:1});m.vx=-Math.cos(a)*300;m.vy=-Math.sin(a)*300-60;emit('mhit',m.x,m.y)}}
 G.mn=G.mn.filter(m=>m.t>0);
 for(const e of G.en){if(e.hp<=0)continue;e.hit-=dt;if(e.born>0){e.born-=dt;continue}if(e.sq)e.sq+=(1-e.sq)*dt*8;if(e.stun>0){e.jp=null;e.nq=null;e.stun-=dt;if(!e.fl){e.vx=0;e.vy+=2300*dt;moveBox(e,e.r*.8,e.r,dt)}continue}if(e.boss)bossAI(e,dt);else foe(e,dt);if(G.over)return}
 G.en=G.en.filter(e=>e.hp>0);
 if(G.en.length&&!G.boss&&(G.idl=(G.idl||0)+dt)>14){G.idl=6;const e=G.en[0];e.x=clamp(p.x+(p.x>G.r.W/2?-320:320),80,G.r.W-80);e.y=topAt(e.x)-e.r-4;e.vx=e.vy=0;e.born=.5;G.fx.push({k:'born',x:e.x,y:e.y,r:e.r,t:.5,m:.5})}
 for(const b of G.eb){b.t-=dt;if(b.g)b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(hyp(b.x-p.x,b.y-(p.y-2))<b.r+13){if(harm(b.d,b.src))b.t=b.big?b.t:0;if(G.over)return}
  if(b.k!='surf'&&b.k!='rest')for(const s of G.r.sol)if(b.x>s.x&&b.x<s.x+s.w&&b.y>s.y&&b.y<s.y+s.h){b.t=0;if(b.k=='bag')G.fx.push({k:'puff',x:b.x,y:b.y,t:.3,m:.3});break}if(b.x<-60||b.x>G.r.W+60)b.t=0}
 G.eb=G.eb.filter(b=>b.t>0);for(const f of G.fx)f.t-=dt;G.fx=G.fx.filter(f=>f.t>0);if(G.fx.length>220)G.fx.splice(0,G.fx.length-220);for(const n of G.num){n.t-=dt;n.y-=50*dt}G.num=G.num.filter(n=>n.t>0);
 if(G.st8=='fight'&&!G.en.length&&!G.late.some(l=>l.spawn)){if(!G.r.boss&&G.wave<G.waves)nextWave();else{G.st8='clear';G.eb=[];G.late=G.late.filter(l=>!l.hz);G.fx=G.fx.filter(f=>!['spot','tele','pillar'].includes(f.k));SFX('clear');emit('clear',p.x,p.y);if(TUNE.cl&&!G.r.boss){const h=Math.min(G.s.hp-G.hp,Math.round(G.s.hp*TUNE.cl));if(h>0){G.hp+=h;num(p.x,p.y-60,'+'+h,'#7dffb0',1)}}G.late.push({t:.75,f:reward})}}}
/* ---- 奖励与门 ---- */
function rollItems(s,n,rich){const L=[],own=G.it.map(i=>i.k),bias=k=>{let w=[10,5,rich?3:.8][IT[k].r||0];const i=has(k);if(i){if(i.l>=3)return 0;w*=.75}if(own.some(o=>IT[o].s==IT[k].s))w*=1.35;if(IT[k].on&&own.some(o=>outs(o).includes(IT[k].on)))w*=1.5;if(['heal','coin','shield','zap','boom','mini','mhit','soak'].includes(IT[k].on)&&!own.some(o=>outs(o).includes(IT[k].on)||(IT[k].on=='mhit'&&outs(o).includes('mini'))||(IT[k].on=='soak'&&outs(o).includes('shield'))))w*=.3;return w};
 for(let j=0;j<n;j++){let c=Object.keys(IT).filter(k=>!L.includes(k)&&bias(k)>0);const only=c.filter(k=>IT[k].s==s);if(s!='any'&&j<2&&only.length)c=only;let t=c.reduce((a,k)=>a+bias(k),0)*R(),k=c[0];for(const q of c){t-=bias(q);if(t<=0){k=q;break}}L.push(k)}return L}
function reward(){const d=G.rew;if(G.r.boss){if(G.fl==2){G.won=1;G.st8='win';SFX('win');return}G.pend.push({k:'item',rich:2,s:'any',boss:1});heal(Math.round(G.s.hp*.35));return}
 if(d.k=='tune')G.pend.push({k:'tune'});else if(d.k=='heal'){G.hpx=(G.hpx||0)+12;stats();heal(Math.round(G.s.hp*.25));mkDoors()}else if(d.k=='coin'){for(let j=0;j<4;j++)G.late.push({t:j*.12,f:()=>coin(6)});mkDoors()}else G.pend.push({k:'item',s:d.s||'any',rich:d.k=='elite'?1:0})}
/* 门只放在平地上：避开尖刺，不骑在箱子边上，互相不挤，优先放地面 */
function placeDoors(D,X){const r=G.r,L=[],used=[];for(let x=150;x<=r.W-150;x+=15){const y=topAt(x);if(r.sp.some(s=>x>s.x-95&&x<s.x+s.w+95))continue;let ok=1;for(const q of[-68,-34,34,68])if(topAt(x+q)!=y)ok=0;if(ok)L.push({x,y})}
 const gap=G.r.shop?200:170;D.forEach((d,i)=>{let b=null,bs=1e9;for(const q of L){if(used.some(u=>Math.abs(u-q.x)<gap))continue;const c=Math.abs(q.x-X[i])+(q.y<13*T-1?260:0)+(i&&q.x<used[i-1]?400:0);if(c<bs){bs=c;b=q}}b=b||{x:X[i],y:topAt(X[i])};d.x=b.x;d.y=b.y;used.push(b.x)})}
function mkDoors(){if(G.doors.length)return;const nb=G.rm+1,D=[];if(G.rm==5)D.push({k:'boss'});else if(G.rm==6){D.push({k:'item',s:'any',up:1})}else{const S=['tang','qian','lei','pao','ci','zhi'],own=S.filter(s=>G.it.some(i=>IT[i.k].s==s));const a=own.length&&R()<.75?pick(own):pick(S);D.push({k:'item',s:a});const o=[];if(nb==4||nb==5&&!G.shopd)o.push({k:'shop'});if(Object.keys(G.wm).length<4)o.push({k:'tune'});if(G.rm>1)o.push({k:'elite',s:pick(own.length?own:S)});if(G.hp<G.s.hp*.6)o.push({k:'heal'});o.push({k:'coin'});let b=pick(S.filter(s=>s!=a));o.push({k:'item',s:b},{k:'item',s:'yin'});
  if(o[0].k=='shop'){D.push(o.shift());G.shopd=1}while(D.length<3)D.push(o.splice(R()*o.length|0,1)[0])}
 const n=D.length,c=G.r.W/2;placeDoors(D,D.map((d,i)=>c+(i-(n-1)/2)*(G.r.shop?250:230)+(G.r.shop?T*3.2:0)));G.doors=D}
function goDoor(d){if(d.up){G.fl++;G.rm=0;G.shopd=0}enter(d)}
const nearDoor=()=>G.doors.find(d=>Math.abs(d.x-G.p.x)<58&&Math.abs(d.y-25-G.p.y)<70);
function offer(q){if(q.k=='tune'){const m=Object.keys(WD().m).filter(k=>!G.wm[k]);return m.sort(()=>R()-.5).slice(0,3)}return rollItems(q.s,3,q.rich)}
const linkOf=k=>{const d=IT[k],o=outs(k),pre=[],suf=[];for(const i of G.it){if(i.k==k)continue;const e=IT[i.k];if(d.on&&outs(i.k).includes(d.on))pre.push(i.k);if(e.on&&o.includes(e.on))suf.push(i.k)}return{pre,suf}};
const price=k=>[24,38,60][IT[k].r||0];
/* ---- 试玩机器人 ---- */
const SB={j:0};
function bot(sk=.75){const p=G.p,I={x:0,fire:1,held:1,aim:null};if(G.st8!='fight')return I;const melee=G.w=='luo'||G.w=='drum',want=melee?85:300;const e=target()||G.en.filter(q=>q.hp>0)[0];let dx=0;if(e){const d=e.x-p.x,D=Math.abs(d),bl=blocked(p.x,p.y-12,e.x,e.y)||(G.w=='drum'&&hyp(e.x-p.x,e.y-p.y)>280);if(bl){dx=Math.sign(d)||1;if((G.t-(p.wl||-9)<.1&&(p.g||p.vy>-60))||R()<.03)I.jump=1}else if(D>want+60)dx=Math.sign(d);else if(D<want-60&&!melee)dx=-Math.sign(d);else if(SB.w>0)dx=SB.d;else if(R()<.03){SB.w=20;SB.d=R()<.5?-1:1}SB.w--;if(p.x<120)dx=1;if(p.x>G.r.W-120)dx=-1;if(e.y<p.y-(melee?60:200)&&(p.g||p.vy>0)&&R()<.09)I.jump=1;if(e.y>p.y+110&&p.g&&R()<.08){I.down=1;I.jump=1}}
 let dan=0;for(const b of G.eb){const rx=p.x-b.x,ry=p.y-b.y,D=hyp(rx,ry);if(D<150&&rx*b.vx+ry*b.vy>0){dan=1;if(D<85)dan=2}}
 for(const q of G.en)if(q.born<=0&&!q.hid&&hyp(q.x-p.x,q.y-p.y)<q.r+58&&(q!=e||!melee)){dan=Math.max(dan,1);dx=-Math.sign(q.x-p.x)||1}
 if(G.boss&&G.boss.k=='bell'&&G.boss.st==1&&Math.abs(G.boss.x-p.x)<150&&G.boss.t<.35){dx=p.x>G.r.W/2?-1:1;if(p.dcd<=0)I.dash=1}
 for(const f of G.fx)if(f.k=='spot'&&Math.abs(f.x-p.x)<95&&R()<.4+sk*.6){dx=p.x>f.x?1:-1;if(p.x<170)dx=1;if(p.x>G.r.W-170)dx=-1}
 for(const f of G.fx)if(f.k=='tele'&&Math.abs(f.x-p.x)<70){dx=p.x>f.x?1:-1}
 if(dan&&R()<sk*.35){if(dan==2&&p.dcd<=0)I.dash=1;else if(p.g||p.air>0&&p.vy>-100)I.jump=1}
 for(const k of G.r.sp)if(p.g&&p.x+dx*70>k.x&&p.x+dx*70<k.x+k.w)I.jump=1;I.x=dx;return I}
function botPick(sch){while(G.pend.length){const q=G.pend.shift(),L=offer(q);if(!L.length)continue;if(q.k=='tune'){G.wm[L[0]]=1;continue}const sc=k=>{const l=linkOf(k);return (IT[k].s==sch?5:0)+l.pre.length*3+l.suf.length*2+(IT[k].r||0)*2+(has(k)?2:0)+(IT[k].on&&!l.pre.length&&!['hit','kill','dash','crit','shoot','hurt','tick','djump','clear'].includes(IT[k].on)?-4:0)+R()};addItem(sch=='rand'?pick(L):L.sort((a,b)=>sc(b)-sc(a))[0])}}
function botDoor(sch){const D=G.doors;if(!D.length)return;if(G.r.shop){for(const k of G.stock)if(G.coin>=price(k)&&!G.buys[k]){G.coin-=price(k);G.buys[k]=1;addItem(k)}if(G.coin>=20&&G.hp<G.s.hp*.7){G.coin-=20;heal(35)}}
 const s=d=>(d.s==sch?6:0)+(d.k=='heal'&&G.hp<G.s.hp*.5?9:0)+({elite:3,tune:4,shop:G.coin>40?5:1,item:3,coin:1}[d.k]||0)+R()*2;goDoor(sch=='rand'?pick(D):D.slice().sort((a,b)=>s(b)-s(a))[0])}
if(typeof module!='undefined')module.exports={};
