'use strict';
// ───────── 战斗 ─────────
const PPOS=[[205,300],[118,342],[262,372],[60,268]];
class Battle{
 constructor(id){const d=FIGHTS[id];this.id=id;this.d=d;this.bgImg=IMG[d.bg];this.t=0;this.turn=0;this.nerve=mag('route')?45:20;this.gotcha=0;this.fx=[];this.pops=[];this.msgS='';this.cmd=null;this.list=null;this.wv=null;this.widget=null;this.nerveLag=0;this.saved=mag('rabbit');this.noDead=false;
  this.E=d.e.map((k,i)=>{const b=FOES[k],n=d.e.length,x=n===1?775:n===2?[705,865][i]:[670,785,890][i],y=b.big?368:n===1?362:n===2?[346,366][i]:[326,366,332][i];
    return{k,b,name:b.name,x,y,hp:b.hp,mhp:b.hp,set:0,lagH:1,used:{},pat:0,alive:true,st:{},shake:0,flash:0,a:1,rise:0,bark:'',barkT:0,mem:0,ph:rnd(9),phase:0}});
  this.P=S.party.map((k,i)=>({k,i,x:PPOS[i][0],y:PPOS[i][1],ox:0,oy:0,pose:'idle',flash:0,shake:0,lag:1,def:false,st:{}}))}
 alive(){return this.P.filter(p=>S.hp[p.k]>0)} foes(){return this.E.filter(e=>e.alive)}
 addNerve(v){this.nerve=clamp(this.nerve+v,0,100)}
 pop(x,y,s,c=C.txt,z=28){this.pops.push({x,y,s,c,z,t:0,vx:rnd(-20,20)})}
 bg(dt){this.t+=dt;for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<1);for(const f of this.fx){f.t+=dt;if(f.u)f.u(f,dt)}this.fx=this.fx.filter(f=>f.t<f.d);
  for(const e of this.E){e.shake=Math.max(0,e.shake-dt*40);e.flash=Math.max(0,e.flash-dt*5);e.lagH=Math.max(e.hp/e.mhp,e.lagH-dt*.5);e.barkT-=dt}
  for(const p of this.P){p.flash=Math.max(0,p.flash-dt*4);p.shake=Math.max(0,p.shake-dt*40);p.lag=Math.max(S.hp[p.k]/stat(p.k).hp,p.lag-dt*.6)}this.nerveLag+=(this.nerve-this.nerveLag)*Math.min(1,dt*10)}
 update(dt){this.bg(dt);if(this.wv)this.updWave(dt);if(this.widget)this.widget.update(dt)}
 // ── 绘制 ──
 draw(){const s=Opt.calm?0:Math.sin(this.t*.5)*4;g.drawImage(this.bgImg,-10+s,-12,980,564);g.fillStyle='rgba(10,5,22,.28)';g.fillRect(0,0,W,H);
  const late=this.d.dawn;if(late){const k=1-this.foes().reduce((a,e)=>a+e.hp/e.mhp,0);g.save();g.globalCompositeOperation='lighter';const q=g.createLinearGradient(0,0,0,H*.75);q.addColorStop(0,`rgba(90,30,90,${.25*k+.1})`);q.addColorStop(1,`rgba(255,140,60,${.55*k})`);g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}
  const dim=this.wv?.wide?.25:1;
  const all=[...this.E.map(e=>({y:e.y,f:()=>this.drawFoe(e,dim)})),...this.P.map(p=>({y:p.y,f:()=>this.drawP(p)}))].sort((a,b)=>a.y-b.y);all.forEach(o=>o.f());
  for(const f of this.fx)f.f(f);
  if(this.wv)this.drawWave();
  this.hud();
  for(const p of this.pops){const k=p.t;g.globalAlpha=k>.7?(1-k)/.3:1;const y=p.y-Math.sin(Math.min(1,k*1.6)*Math.PI*.6)*46;T(p.s,p.x+p.vx*k,y,{a:'center',c:p.c,s:p.z,o:6});g.globalAlpha=1}
  if(this.widget)this.widget.draw();if(this.list)this.drawList();
  if(this.msgS){const w=tw(this.msgS)+50;panel(W/2-w/2,64,w,46,{bg:'#141021'});T(this.msgS,W/2,95,{a:'center',o:0});if(this.sel1)hint('← → 选择　Z 确认　X / Esc 返回',W/2,132)}}
 drawFoe(e,dim){const im=IMG['e_'+e.k];if(!im||e.a<=0)return;const k=e.b.big?1:.98,br=1+Math.sin(this.t*2.3+e.ph)*.018,fl=e.b.float?Math.sin(this.t*1.7+e.ph)*8:0;
  const w=im.width*k,h=im.height*k*br,x=e.x-w/2+(e.shake?rnd(-e.shake,e.shake):0),y=e.y-h+fl-e.rise;
  g.globalAlpha=.35*e.a*dim;g.fillStyle='#000';g.beginPath();g.ellipse(e.x,e.y+2,w*.38,11,0,0,TAU);g.fill();g.globalAlpha=e.a*dim;
  if(e.sel){g.globalAlpha=.6+.4*Math.sin(this.t*9);const o=tinted(im,C.gold,'e_'+e.k);for(const[a,b]of[[-4,0],[4,0],[0,-4],[0,4]])g.drawImage(o,x+a,y+b,w,h);g.globalAlpha=e.a}
  g.drawImage(im,x,y,w,h);if(e.flash>0&&!Opt.calm){g.globalAlpha=e.flash*e.a;g.drawImage(tinted(im,'#ffffff','e_'+e.k),x,y,w,h)}if(e.gold){g.globalAlpha=e.gold*e.a;g.drawImage(tinted(im,C.gold,'e_'+e.k),x,y,w,h)}g.globalAlpha=1;
  if(e.st.spot){glow(e.x,e.y-h*.5,h*.8,'#fff2b0',.35+.1*Math.sin(this.t*6))}
  if(e.alive&&!this.wv){const bw=e.b.big?190:104,by=e.y+12;bar(e.x-bw/2,by,bw,8,e.hp/e.mhp,C.red,{lag:e.lagH});bar(e.x-bw/2,by+13,bw,5,e.set/100,C.gold);
   let sx=e.x-bw/2;for(const s in e.st)if(e.st[s]>0){const z={spot:'照',pend:'缓',weak:'软',mark:'印'}[s];T(z,sx,by+38,{s:20,c:C.teal});sx+=24}}
  if(e.barkT>0&&e.bark){const L=wrap(e.bark,230,20),bw=Math.max(...L.map(l=>tw(l,20)))+30,bh=L.length*24+20,bx=636-bw,yy=Math.max(66,150-bh);g.globalAlpha=clamp(e.barkT*3,0,1);panel(bx,yy,bw,bh,{bg:'#f6eeda',line:C.ink,in:'#d8c9a0'});g.fillStyle='#f6eeda';g.beginPath();g.moveTo(bx+bw-2,yy+14);g.lineTo(bx+bw+20,yy+20);g.lineTo(bx+bw-2,yy+30);g.fill();L.forEach((l,i)=>T(l,bx+15,yy+27+i*24,{s:20,c:C.ink,o:0}));g.globalAlpha=1}}
 drawP(p){const dn=S.hp[p.k]<=0,wd=this.wv&&this.wv.dead,pose=dn||(wd&&p.k==='moxie')?'dead':p.pose,im=IMG[`b_${p.k}_${pose}`];if(!im)return;const br=pose==='dead'?1:1+Math.sin(this.t*2.8+p.i)*.015,k=.84;
  const w=im.width*k,h=im.height*k*br,x=p.x+p.ox-w/2+(p.shake?rnd(-p.shake,p.shake):0),y=p.y+p.oy-h;g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(p.x+p.ox,p.y+1,w*.36,9,0,0,TAU);g.fill();g.globalAlpha=dn?.6:1;
  if(this.act===p&&!this.widget){const o=tinted(im,'#fff',`b_${p.k}_${pose}`);for(const[a,b]of[[-3,0],[3,0],[0,-3]])g.drawImage(o,x+a,y+b,w,h)}
  g.drawImage(im,x,y,w,h);if(p.flash>0){g.globalAlpha=p.flash*.8;g.drawImage(tinted(im,C.red,`b_${p.k}_${pose}`),x,y,w,h)}g.globalAlpha=1;if(p.def&&!dn)T('防',p.x-40,p.y-h+16,{s:20,c:C.blue})}
 hud(){// 胆量
  const X=20,Y=16;panel(X,Y,300,42,{in:0});drawHeart(X+24,Y+21,1.1,this.nerve>=22?C.pink:'#6b5a80');T('胆量',X+40,Y+29,{s:20,o:0});bar(X+88,Y+14,150,14,this.nerveLag/100,this.nerve>25?C.pink:C.red);T(String(Math.round(this.nerve)),X+288,Y+29,{s:20,a:'right',o:0});
  for(let i=0;i<3;i++){const im=IMG.i_tag;g.globalAlpha=i<this.gotcha?1:.25;g.drawImage(im,328+i*28,Y+6+(i<this.gotcha?Math.sin(this.t*6+i)*3:0),28,28);g.globalAlpha=1}if(this.gotcha>=3)T('诈尸就绪',418,Y+29,{s:20,c:C.gold});
  const n=this.P.length,cw=Math.min(232,(W-24-(n-1)*8)/n),x0=W/2-(cw*n+8*(n-1))/2;
  this.P.forEach((p,i)=>{const x=x0+i*(cw+8),st=stat(p.k),hp=S.hp[p.k],on=this.act===p,y=(on?430:440)+(p.shake?rnd(-3,3):0),dn=hp<=0;panel(x,y,cw,88,{bg:on?'#3d2760':C.panel,line:on?C.gold:dn?'#6a5a80':C.line,in:0});
   const fi=dn?(p.k==='moxie'?5:p.k==='grace'?4:p.k==='flick'?5:4):p.flash>.2?(p.k==='moxie'?2:p.k==='grace'?1:p.k==='flick'?2:5):hp<st.hp*.3?1:0,f=IMG[`face_${p.k}${fi}`]||IMG[`face_${p.k}0`];
   if(f){g.save();g.beginPath();g.rect(x+4,y+4,82,80);g.clip();const fh=92,fw=f.width*fh/f.height;if(dn)g.filter='grayscale(1)';g.drawImage(f,x+45-fw/2,y+4,fw,fh);g.restore()}
   T(NAMES[p.k],x+92,y+30,{s:24,o:0});T(`${Math.max(0,hp)}`,x+cw-12,y+54,{s:20,a:'right',o:0,c:dn?C.red:C.txt});T('生命',x+92,y+54,{s:20,o:0,c:C.dim});bar(x+94,y+64,cw-110,9,hp/st.hp,hp<st.hp*.3?C.red:C.green,{lag:p.lag})});
  if(this.cmd){const c=this.cmd;const w=112,tot=CMDS.length*(w+6)-6,x=W/2-tot/2;CMDS.forEach((s,i)=>{const on=c.i===i,yy=on?386:392;panel(x+i*(w+6),yy,w,38,{bg:on?C.pink:C.panel2,line:on?'#fff':'#8d79b5',in:0});T(s,x+i*(w+6)+w/2,yy+27,{a:'center',o:on?4:0})});hint(this.act===this.alive()[0]?'Z 确认':'Z 确认　X / Esc 返回上一位',W/2,376)}}
 drawList(){const L=this.list,w=L.w||460,vis=L.o.slice(L.top,L.top+6),ds=L.o[L.i]?.d?wrap(L.o[L.i].d,w-48,20):[],h=vis.length*34+34+(ds.length?ds.length*25+14:0),x=W/2-w/2+20,y=Math.max(66,372-h);L.geo={x,y,w,n:vis.length};panel(x,y,w,h,{line:C.gold});
  vis.forEach((o,i)=>{const j=i+L.top,yy=y+40+i*34;if(j===L.i){g.fillStyle='#4a2f6e';g.fillRect(x+12,yy-24,w-24,32);drawHeart(x+28,yy-8)}T(o.t,x+46,yy,{o:0,c:o.off?'#75658c':j===L.i?C.gold:C.txt});if(o.r)T(o.r,x+w-22,yy,{s:20,a:'right',o:0,c:o.off?C.red:C.teal})});
  if(ds.length){g.fillStyle='#5b4a86';g.fillRect(x+16,y+vis.length*34+24,w-32,2);ds.forEach((l,i)=>T(l,x+24,y+vis.length*34+50+i*25,{s:20,o:0,c:C.dim}))}hint('Z 确认　X / Esc 返回',x+w/2,y+h+24)}
 get canBack(){return!!(this.list||this.sel1||(this.cmd&&this.act!==this.alive()[0]))}
 tap(px,py){if(this.list){const q=this.list.geo;if(q&&px>q.x&&px<q.x+q.w){const i=Math.floor((py-q.y-14)/34);if(i>=0&&i<q.n){this.list.i=i+this.list.top;press('a');setTimeout(()=>release('a'),30)}}return}
  if(this.cmd&&py>380&&py<434){const w=118,x=W/2-(CMDS.length*w-6)/2,i=Math.floor((px-x)/w);if(i>=0&&i<CMDS.length){this.cmd.i=i;press('a');setTimeout(()=>release('a'),30)}}}
 // ── 菜单 ──
 async menu(o,opt={}){this.list={o,i:opt.i||0,top:0,w:opt.w};let r=null;await until(()=>{const L=this.list;if(hit('u')){L.i=(L.i+o.length-1)%o.length;sfx('move')}if(hit('d')){L.i=(L.i+1)%o.length;sfx('move')}L.top=clamp(L.top,L.i-5,L.i);if(back()){r=-1;sfx('no');return true}if(hit('a')){if(o[L.i].off){sfx('no');return false}r=L.i;sfx('ok');return true}return false});this.list=null;return r}
 async pickFoe(){const f=this.foes();if(f.length===1)return f[0];let i=0;f[0].sel=true;this.sel1=true;let r;this.msgS=f[0].name;await until(()=>{const m=(hit('r')||hit('d'))?1:(hit('l')||hit('u'))?-1:0;if(m){f[i].sel=false;i=(i+m+f.length)%f.length;f[i].sel=true;this.msgS=f[i].name;sfx('move')}if(back()){r=null;return true}if(hit('a')){r=f[i];sfx('ok');return true}return false});f.forEach(e=>e.sel=false);this.sel1=false;this.msgS='';return r}
 async pickAlly(){const o=this.P.map(p=>({t:NAMES[p.k],r:`${Math.max(0,S.hp[p.k])}/${stat(p.k).hp}`}));const i=await this.menu(o,{w:360});return i<0?null:this.P[i]}
 async command(p){this.act=p;for(;;){this.cmd={i:p.last||0};let bk=false;await until(()=>{const c=this.cmd;if(hit('l')){c.i=(c.i+4)%5;sfx('move')}if(hit('r')){c.i=(c.i+1)%5;sfx('move')}if(back()){if(this.act===this.alive()[0]){sfx('no');return false}bk=true;return true}if(hit('a')){sfx('ok');return true}return false});if(bk)return null;const c=this.cmd.i;p.last=c;this.cmd=null;
   if(c===0){const e=await this.pickFoe();if(e)return{t:'atk',p,e}}
   if(c===1){const sk=SKILLS[p.k].filter(s=>S.lv>=s.lv),o=sk.map(s=>({t:s.n,r:`胆量 ${this.cost(s)}`,d:s.d,off:this.nerve<this.cost(s)}));const i=await this.menu(o);if(i>=0){const s=sk[i];let e=null;if(s.tg==='foe'){e=await this.pickFoe();if(!e)continue}if(s.tg==='ally'){e=await this.pickAlly();if(!e)continue}this.nerve-=this.cost(s);return{t:'skill',p,s,e,c:this.cost(s)}}}
   if(c===2){const e=await this.pickFoe();if(!e)continue;const o=e.b.talk.map((q,i)=>({t:q.t,i,off:false})).filter(q=>!e.used[q.i]);o.push({t:'仔细观察',i:-1,d:'看看它的底细。不增加「了结」进度，但会得到提示。'});o.push({t:'安静地听它说',i:-2,d:'少量增加「了结」进度，不会惹对方生气。'});const i=await this.menu(o,{w:600});if(i>=0)return{t:'talk',p,e,q:o[i].i}}
   if(c===3){const ks=Object.keys(S.items).filter(k=>S.items[k]>0);if(!ks.length){this.msgS='口袋里只有一团棉絮';sfx('no');await wait(.8);this.msgS='';continue}const o=ks.map(k=>({t:ITEMS[k].n,r:'×'+S.items[k],d:ITEMS[k].d}));const i=await this.menu(o);if(i>=0){let a=null;if(!ITEMS[ks[i]].all){a=await this.pickAlly();if(!a)continue}S.items[ks[i]]--;return{t:'item',p,it:ks[i],a}}}
   if(c===4)return{t:'def',p}}}
 cost(s){return Math.round(s.c*(mag('tape')?.8:1))}
 undo(a){if(a.t==='skill')this.nerve=Math.min(100,this.nerve+a.c);if(a.t==='item')S.items[a.it]++}
 // ── 执行 ──
 async hurtFoe(e,v,crit){v=Math.max(1,Math.round(v*(e.st.spot>0?1.4:1)*(e.st.mark>0?1.25:1)*(this.song>0?1.2:1)));e.hp=Math.max(e.b.keep&&!e.done?1:0,e.hp-v);e.shake=crit?16:9;e.flash=1;Eng.shake=crit?9:4;sfx(crit?'crit':'hit');this.pop(e.x,e.y-(IMG['e_'+e.k].height*.6),v,crit?C.gold:C.txt,crit?40:30);this.spark(e.x,e.y-IMG['e_'+e.k].height*.5,crit?C.gold:'#fff',crit?16:9);
  await wait(crit?.09:.04);if(e.hp<=0&&e.alive)await this.kill(e)}
 spark(x,y,c,n){for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(90,320);this.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:rnd(.25,.5),s:rnd(3,8),u(f,dt){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92},f(f){g.fillStyle=c;const s=f.s*(1-f.t/f.d);g.fillRect(f.x-s/2,f.y-s/2,s,s)}})}}
 async kill(e){e.alive=false;e.out='ko';sfx('down');if(e.b.big){for(let i=0;i<8;i++){this.spark(e.x+rnd(-70,70),e.y-rnd(40,240),pick(['#fff',C.gold,C.pink]),12);Eng.shake=8;sfx('hit');await wait(.12)}Eng.flash=1}await tween(.5,k=>{e.a=1-k;e.rise=-k*20;if(!Opt.calm)e.shake=6})}
 async settle(e){e.alive=false;e.out='settled';sfx('settle');for(let i=0;i<20;i++)this.fx.push({x:e.x+rnd(-60,60),y:e.y-rnd(0,130),t:-i*.03,d:1.1,u(f,dt){f.y-=60*dt},f(f){if(f.t<0)return;g.globalAlpha=1-f.t/f.d;g.fillStyle=C.gold;g.fillRect(f.x,f.y,5,5);g.globalAlpha=1}});await tween(.5,k=>e.gold=k);if(e.b.bye)await say(e.k,0,e.b.bye);await tween(.7,k=>{e.a=1-k;e.rise=k*70})}
 fitem(p,v){const m=stat(p.k).hp,o=S.hp[p.k];S.hp[p.k]=Math.min(m,Math.max(0,o)+Math.round(v));this.pop(p.x,p.y-120,'+'+Math.round(v),C.green);for(let i=0;i<8;i++)this.fx.push({x:p.x+rnd(-30,30),y:p.y-rnd(100),t:0,d:.8,u(f,dt){f.y-=50*dt},f(f){drawHeart(f.x,f.y,.6,C.green)}})}
 async lunge(p,e,f){const tx=e?e.x-(IMG['e_'+e.k].width*.45+70):p.x+60,ty=e?e.y-6:p.y;const x0=p.x,y0=p.y;await tween(.16,k=>{p.ox=(tx-x0)*k*k;p.oy=(ty-y0)*k});await f();await tween(.2,k=>{p.ox=(tx-x0)*(1-k);p.oy=(ty-y0)*(1-k)});p.ox=p.oy=0}
 async exec(a){const p=a.p;if(S.hp[p.k]<=0||!this.foes().length)return;if(a.e&&a.e.b&&!a.e.alive)a.e=this.foes()[0];this.act=p;const at=stat(p.k).atk;
  if(a.t==='atk'){p.pose='atk';const q=await this.timing(p.k);p.pose='idle';const m=q===2?(mag('dice')?1.85:1.5):q===1?1.1:.6;this.addNerve([1,4,8][q]);const dmg=()=>(at*2-a.e.b.def)*m*rnd(.95,1.05);
   if(p.k==='flick'){p.pose='atk';sfx('beam');this.beamFx(p,a.e);await wait(.18);await this.hurtFoe(a.e,dmg(),q===2);p.pose='idle'}
   else if(p.k==='buck'){p.pose='atk';sfx('strum');this.noteFx(p,a.e);await wait(.35);await this.hurtFoe(a.e,dmg(),q===2);p.pose='idle'}
   else await this.lunge(p,a.e,async()=>{p.pose='atk';sfx(p.k==='grace'?'stamp':'swing');await wait(.1);await this.hurtFoe(a.e,dmg(),q===2);await wait(.12);p.pose='idle'})}
  if(a.t==='skill'){this.msgS=`${NAMES[p.k]}：${a.s.n}`;p.pose='atk';await wait(.35);await a.s.f(this,p,a.e,at);p.pose='idle';await wait(.25);this.msgS=''}
  if(a.t==='item'){const it=ITEMS[a.it];this.msgS=`${NAMES[p.k]}拿出了${it.n}`;sfx('heal');await wait(.3);it.f(this,a.a);await wait(.6);this.msgS=''}
  if(a.t==='def'){p.def=true;this.addNerve(12);this.pop(p.x,p.y-120,'胆量',C.pink,24);sfx('good');await wait(.25)}
  if(a.t==='talk'){const e=a.e;
   if(a.q===-1){await narr(e.b.look);}
   else if(a.q===-2){await narr(pick(e.b.hush||['你没有插嘴，它反倒愿意多说几句。']));this.addSet(e,e.b.big?4:10);e.mem=Math.max(e.mem,2)}
   else{const q=e.b.talk[a.q];e.used[a.q]=true;await say(p.k,q.f||0,q.s||q.t);await say(e.k,0,q.r);if(q.p>0){const n=e.tk=(e.tkT===this.turn?e.tk+1:1);e.tkT=this.turn;const v=Math.round(q.p*(e.b.big?.45:.62)*[1,.5,.3,.3][n-1]);this.addSet(e,v);e.mem=Math.min(6,e.mem+Math.ceil(q.p/9))}else{e.angry=true;this.pop(e.x,e.y-120,'它生气了',C.red)}if(q.n)this.addNerve(q.n)}
   if(e.set>=100&&e.alive&&!e.b.keep)await this.settle(e)}
  this.act=null}
 addSet(e,v){e.set=Math.min(100,e.set+v);sfx('mem');this.pop(e.x,e.y-IMG['e_'+e.k].height*.7,'了结 +'+v,C.gold)}
 beamFx(p,e){this.fx.push({t:0,d:.35,u(){},f:f=>{const k=1-f.t/f.d,y1=p.y-78,y2=e.y-IMG['e_'+e.k].height*.5;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k*.8;g.fillStyle='#fff3b0';g.beginPath();g.moveTo(p.x+40,y1-5);g.lineTo(e.x,y2-46);g.lineTo(e.x,y2+46);g.lineTo(p.x+40,y1+5);g.fill();g.restore()}})}
 noteFx(p,e){for(let i=0;i<5;i++)this.fx.push({t:-i*.05,d:.42,u(){},f:f=>{if(f.t<0)return;const k=f.t/f.d;T('♪',lerp(p.x+30,e.x,k),lerp(p.y-110,e.y-90,k)+Math.sin(k*9+i)*22,{s:28,c:[C.pink,C.gold,C.teal][i%3]})}})}
 // 出手时机
 async timing(k){const w=new Widget(k);this.widget=w;await until(()=>w.done);const q=w.q;this.pop(480,250,['落空','不错','完美'][q],[C.dim,C.txt,C.gold][q],[24,28,38][q]);sfx(['no','good','perfect'][q]);await wait(.16);this.widget=null;return q}
 // ── 敌方弹幕 ──
 async wave(){const fs=this.foes();const w=this.wv={bul:[],t:0,dead:false,deadT:0,lock:0,inv:0,x:480,y:262,box:{x:480,y:262,w:300,h:190,W:300,H:190},gens:[],dur:6,open:0,mem:[],hitOnce:false,over:false,face:1,walk:0,said:''};
  let any=false;for(const e of fs){if(e.st.pend>0&&!e.b.big){this.pop(e.x,e.y-120,'审批中，暂停行动',C.teal,24);continue}const L=e.b.waves.filter(q=>!q.when||q.when(e,this)),q=L[e.pat++%L.length];any=true;const ctx=this.ctx(e,(e.st.pend>0?.55:1)/Math.pow(fs.length,.55));w.gens.push({g:q.f(ctx),w:ctx.lead||.35,e});w.dur=Math.max(w.dur,q.d||6);if(q.box){w.box.W=q.box[0];w.box.H=q.box[1]}if(q.wide)w.wide=true;
    e.bark=typeof q.say==='function'?q.say(e):q.say?pick(q.say):pick(e.b.bark||['']);e.barkT=e.bark&&!this.E.some(z=>z!==e&&z.barkT>0)?3.4:0}
  if(!any){this.wv=null;await wait(.5);return}
  const total=Math.min(6,fs.reduce((a,e)=>a+(e.mem>0?e.mem:0),0));fs.forEach(e=>{const n=Math.min(e.mem,Math.ceil(total*e.mem/Math.max(1,total)));for(let i=0;i<n;i++)w.mem.push({e,at:.9+(w.dur-2.2)*(i+rnd(.2,.8))/n})});
  if(Opt.help&&!S.flags.tut_dodge&&this.d.tut){S.flags.tut_dodge=1}
  await until(()=>w.over);const nh=!w.wasHit;this.wv=null;for(const e of this.E){for(const s in e.st)e.st[s]=Math.max(0,e.st[s]-1);if(e.angry)e.angry=false}for(const p of this.P)p.def=false;if(this.song>0)this.song--;
  if(nh){this.addNerve(8);this.pop(480,250,'毫发无伤',C.teal,30)}
  if(mag('piecup'))for(const p of this.alive()){const v=Math.ceil(stat(p.k).hp*.05);if(S.hp[p.k]<stat(p.k).hp)this.fitem(p,v)}
  for(const e of this.foes())if(e.set>=100&&!e.b.keep)await this.settle(e)}
 ctx(e,dn){const w=this.wv,B=this;return{e,w,B,dn,hard:(e.angry?1.15:1)*[.8,1,1.18][Opt.diff],get px(){return w.x},get py(){return w.y},get L(){return w.box.x-w.box.w/2},get R(){return w.box.x+w.box.w/2},get T(){return w.box.y-w.box.h/2},get B2(){return w.box.y+w.box.h/2},get cx(){return w.box.x},get cy(){return w.box.y},
   spb(){const b=Snd.beat();return b?clamp(b.spb,.3,.6):.4},
   b(o){const q=Object.assign({k:'w',r:8,vx:0,vy:0,rot:0,vr:0,t:0,life:9,m:1,s:28,e},o);const h=this.hard;q.vx*=h;q.vy*=h;w.bul.push(q);return q},
   aim(x,y,v,o={}){const a=Math.atan2(w.y-y,w.x-x)+(o.da||0);return this.b(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v},o))},
   beam(x,y,bw,bh,warn,act,o={}){return this.b(Object.assign({ty:'beam',x,y,w:bw,h:bh,warn,act,life:warn+act},o))},
   ring(x,y,v,o={}){return this.b(Object.assign({ty:'ring',x,y,R:4,v:v*this.hard,gap:rnd(TAU),gw:1.0,life:4},o))},
   text(s,x,y,vx,vy,o={}){return this.b(Object.assign({ty:'txt',s2:s,x,y,vx,vy,w:tw(s,24),h:20},o))}}}
 updWave(dt){const w=this.wv,b=w.box;w.t+=dt;w.open=Math.min(1,w.open+dt*5);b.w+=(b.W-b.w)*Math.min(1,dt*8);b.h+=(b.H-b.h)*Math.min(1,dt*8);
  if(w.t>w.dur){w.bul=[];w.close=(w.close||0)+dt;if(w.close>.18)w.over=true;return}
  for(const q of w.gens)if(!q.end){q.w-=dt;while(q.w<=0&&!q.end){const r=q.g.next();if(r.done)q.end=true;else q.w+=(r.value||.05)}}
  for(const m of w.mem)if(!m.done&&w.t>m.at){m.done=true;const sd=Math.random()<.5?-1:1;w.bul.push({k:'m',r:15,s:34,img:'photo',x:b.x+sd*(b.w/2+10),y:b.y+rnd(-.36,.36)*b.h,vx:-sd*rnd(62,85),vy:rnd(-14,14),rot:0,vr:0,t:0,life:6,e:m.e,mem:true})}
  // 装死
  const want=held('b')&&w.lock<=0&&this.nerve>0&&!this.noDead;w.lock-=dt;
  if(want&&!w.dead){w.dead=true;w.deadT=0;sfx('dead')}else if(!want&&w.dead){w.dead=false;w.up=.12;sfx('revive')}
  if(w.dead){w.deadT+=dt;this.nerve-=dt*22*(mag('bigfoot')?.66:1)*(this.d.cheapDead&&!this.late2?.4:1);if(this.nerve<=0){this.nerve=0;w.dead=false;w.lock=.7;this.pop(w.x,w.y-30,'憋不住了',C.red,24);sfx('no')}}
  else{const[dx,dy]=dirVec(),v=(mag('jackalope')?232:196);w.x+=dx*v*dt;w.y+=dy*v*dt;if(dx)w.face=dx>0?1:-1;w.walk+=Math.hypot(dx,dy)*dt}
  if(w.push&&!w.dead){w.x+=w.push[0]*dt;w.y+=w.push[1]*dt}
  w.x=clamp(w.x,b.x-b.w/2+12,b.x+b.w/2-12);w.y=clamp(w.y,b.y-b.h/2+15,b.y+b.h/2-13);w.inv-=dt;
  const gr=mag('flamingo')?34:23;
  for(const q of w.bul){q.t+=dt;if(q.up)q.up(q,dt);if(q.ax)q.vx+=q.ax*dt;if(q.ay)q.vy+=q.ay*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;let on=false,d=99;
   if(q.ty==='beam'){if(q.t>q.warn){if(!q.fired){q.fired=true;if(q.snd!==0)sfx(q.snd||'stamp');if(q.sh)Eng.shake=q.sh}const ix=Math.max(0,Math.abs(w.x-q.x)-q.w/2),iy=Math.max(0,Math.abs(w.y-q.y)-q.h/2);d=Math.hypot(ix,iy);on=d<4;d-=4}else if(!q.wd){q.wd=true;sfx('warn')}}
   else if(q.ty==='ring'){q.R+=q.v*dt;const a=Math.atan2(w.y-q.y,w.x-q.x),dd=Math.abs(((a-q.gap+Math.PI*3)%TAU)-Math.PI),r=Math.hypot(w.x-q.x,w.y-q.y);d=Math.abs(r-q.R)-6;on=d<4&&dd>q.gw/2}
   else if(q.ty==='txt'){const ix=Math.max(0,Math.abs(w.x-q.x)-q.w/2),iy=Math.max(0,Math.abs(w.y-q.y)-q.h/2);d=Math.hypot(ix,iy)-3;on=d<2}
   else{if(q.k==='m'&&mag('ufo')&&!w.dead){const a=Math.atan2(w.y-q.y,w.x-q.x),z=Math.hypot(w.x-q.x,w.y-q.y);if(z<120){q.x+=Math.cos(a)*130*dt;q.y+=Math.sin(a)*130*dt}}d=Math.hypot(q.x-w.x,q.y-w.y)-q.r-5;on=d<0}
   if(q.hush)on=false;
   if(q.k==='m'||q.k==='n'||q.k==='h'){if(on&&!w.dead){q.life=0;if(q.k==='m'){sfx('mem');this.addSet(q.e,q.e.b.big?3:9);q.e.mem=Math.max(0,q.e.mem-1)}else if(q.k==='n'){sfx('coin');this.addNerve(6)}else{sfx('heal');for(const p of this.alive())S.hp[p.k]=Math.min(stat(p.k).hp,S.hp[p.k]+3)}}continue}
   if(q.k==='w'){if(on){if(w.dead){if(w.deadT<(mag('alarm')?.34:.22)&&!q.par){q.par=true;if(!w.parT||w.t-w.parT>.25){w.parT=w.t;this.addNerve(9);this.gotcha=Math.min(3,this.gotcha+1);sfx('parry');this.pop(w.x,w.y-34,'装得真像',C.gold,26);this.spark(w.x,w.y,C.gold,10)}}q.pass=true}else this.hitP(q)}
    else if(!w.dead&&d<gr&&w.inv<=0&&!(q.ty==='beam'&&q.t<q.warn)){if(!q.gz){q.gz=true;this.addNerve(2.2);sfx('graze');w.gz=.12}else this.addNerve(dt*2.2)}}
   else if(q.k==='g'&&on&&w.dead)this.hitP(q)}
  w.gz=(w.gz||0)-dt;w.up=(w.up||0)-dt;const z=70;w.bul=w.bul.filter(q=>q.t<q.life&&(q.ty==='beam'||q.ty==='ring'||q.stay||(q.x>b.x-b.w/2-z-120&&q.x<b.x+b.w/2+z+120&&q.y>b.y-b.h/2-z-90&&q.y<b.y+b.h/2+z+90)))}
 hitP(q){const w=this.wv;if(w.inv>0)return;w.inv=1.0;const al=this.alive();if(!al.length)return;const first=!w.wasHit;w.wasHit=true;const wt=al.map(p=>p.k==='buck'?1.4:1),s=wt.reduce((a,b)=>a+b);let r=rnd(s),p=al[0];for(let i=0;i<al.length;i++){r-=wt[i];if(r<=0){p=al[i];break}}
  let v=(q.e.b.atk*(q.m||1)*(q.e.st.weak>0?.7:1)-stat(p.k).def*.6)*[.6,1,1.3][Opt.diff]*rnd(.92,1.08);if(p.def)v*=.5;if(first&&mag('lobster'))v*=.5;if(q.k==='g'&&mag('flytrap'))v*=.5;v=Math.max(1,Math.round(v));
  let nh=S.hp[p.k]-v;if(nh<=0&&this.saved){this.saved=false;nh=1;this.pop(p.x,p.y-140,'兔脚救了一命',C.gold,24)}S.hp[p.k]=Math.max(0,nh);p.flash=1;p.shake=12;p.pose='hurt';wait(.45).then(()=>{if(p.pose==='hurt')p.pose='idle'});this.pop(p.x,p.y-110,v,C.red,34);sfx('hurt');Eng.shake=9;
  if(S.hp[p.k]<=0){sfx('down');if(!this.alive().length){w.t=99;w.over=true}}}
 drawWave(){const w=this.wv,b=w.box,k=w.open*(w.close?1-w.close/.18:1),bw=b.w*k,bh=b.h*k,x=b.x-bw/2,y=b.y-bh/2;
  g.fillStyle='rgba(8,4,18,.9)';g.fillRect(x-4,y-4,bw+8,bh+8);g.lineWidth=5;g.strokeStyle=w.dead?'#8fa6c9':C.line;g.strokeRect(x-4,y-4,bw+8,bh+8);if(k<.9)return;
  g.save();g.beginPath();g.rect(x-1,y-1,bw+2,bh+2);g.clip();if(w.dead){g.fillStyle='rgba(110,150,210,.12)';g.fillRect(x,y,bw,bh)}
  for(const q of w.bul)this.drawB(q,w);
  const s=IMG.w_moxie,dead=IMG.b_moxie_dead;if(w.inv<=0||Math.floor(w.t*16)%2||Opt.calm){
   if(w.dead)g.drawImage(dead,w.x-24,w.y-12,48,30);else{const f=Math.floor(w.walk*9)%4,cw=s.width/4,ch=s.height/3,jy=w.up>0?-w.up*60:0;g.save();g.translate(w.x,w.y+21+jy);g.scale(w.face*.36,.36);g.drawImage(s,f*cw,0,cw,ch,-cw/2,-ch,cw,ch);g.restore()}}
  drawHeart(w.x,w.y,w.dead?.62:.8,w.dead?'#8fa6c9':C.red);if(w.gz>0){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.arc(w.x,w.y,20,0,TAU);g.stroke()}
  g.restore();
  T('按住 X 装死',b.x,b.y+b.h/2+26,{s:20,a:'center',c:this.noDead?'#6b5a80':w.dead?C.blue:C.dim});
  const L=clamp(1-w.t/w.dur,0,1);g.fillStyle='#4a3a6a';g.fillRect(b.x-b.w/2,b.y-b.h/2-13,b.w,4);g.fillStyle=C.teal;g.fillRect(b.x-b.w/2,b.y-b.h/2-13,b.w*L,4)}
 drawB(q,w){const col=q.k==='g'?C.green:q.k==='m'?C.gold:q.k==='n'?C.pink:'#ffffff',ghost=(q.k==='w'&&w.dead)||(q.k==='g'&&!w.dead);const al=q.k==='m'||q.k==='n'||q.k==='h'?1:ghost?.45:1;
  if(q.ty==='beam'){if(q.t<q.warn){g.globalAlpha=.18+.2*Math.abs(Math.sin(q.t*14));g.fillStyle=col;g.fillRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);g.globalAlpha=.8;g.lineWidth=2;g.strokeStyle=col;g.setLineDash([8,6]);g.strokeRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);g.setLineDash([])}
    else{const k=1-(q.t-q.warn)/q.act;g.globalAlpha=(.55+.45*k)*al;g.fillStyle=q.c||col;g.fillRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);if(q.img){const im=IMG['i_'+q.img],s=Math.min(q.w,q.h,110);g.globalAlpha=1;g.drawImage(im,q.x-s/2,q.y-s/2,s,s)}}g.globalAlpha=1;return}
  if(q.ty==='ring'){g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=7;g.beginPath();g.arc(q.x,q.y,q.R,q.gap+q.gw/2,q.gap+TAU-q.gw/2);g.stroke();g.globalAlpha=1;return}
  if(q.ty==='txt'){g.globalAlpha=al;T(q.s2,q.x,q.y+9,{a:'center',s:24,c:col});g.globalAlpha=1;return}
  const im=IMG['i_'+q.img];if(!im){g.globalAlpha=al;g.fillStyle=col;g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();g.globalAlpha=1;return}
  const s=q.s*(q.k==='m'?1+Math.sin(q.t*7)*.1:1),h=s*im.height/im.width,M=Math.max(1,h/s),ww=s/M,hh=h/M;g.save();g.translate(q.x,q.y);if(q.rot)g.rotate(q.rot);if(q.flip)g.scale(-1,1);g.globalAlpha=al;const o=tinted(im,col,'i_'+q.img);for(const[a,b]of[[-2.5,0],[2.5,0],[0,-2.5],[0,2.5]])g.drawImage(o,a-ww/2,b-hh/2,ww,hh);if(q.k!=='g'||q.img==='fly')g.drawImage(im,-ww/2,-hh/2,ww,hh);else{g.drawImage(im,-ww/2,-hh/2,ww,hh);g.globalAlpha=al*.45;g.drawImage(o,-ww/2,-hh/2,ww,hh)}g.restore();g.globalAlpha=1}
 // ── 主流程 ──
 async run(){const d=this.d;if(d.intro)await d.intro(this);
  for(;;){this.turn++;
   if(d.turn)await d.turn(this);if(!this.foes().length)break;
   if(this.gotcha>=3){this.gotcha=0;this.msgS='诈尸！';Eng.flash=.8;sfx('crit');const m=this.P[0];m.pose='atk';await wait(.4);for(const e of [...this.foes()]){await this.hurtFoe(e,(stat('moxie').atk*2-e.b.def)*1.7,true);await wait(.1)}for(const e of this.foes())e.st.weak=2;m.pose='idle';this.msgS='';if(!this.foes().length)break}
   const acts=[];const al=this.alive();for(let i=0;i<al.length;){const a=await this.command(al[i]);this.cmd=null;if(a){acts[i]=a;i++}else if(i>0){i--;this.undo(acts[i]);acts.length=i}}
   this.act=null;for(const a of acts){await this.exec(a);if(!this.foes().length)break;await wait(.1)}this.act=null;
   if(d.after)await d.after(this);if(!this.foes().length)break;
   await wait(.15);await this.wave();if(!this.alive().length)return'lose';if(d.end)await d.end(this);if(!this.foes().length)break}
  if(d.win)await d.win(this);return'win'}
}
const CMDS=['攻击','技能','交谈','道具','防守'];
// ── 出手小游戏：每人一种 ──
class Widget{constructor(k){this.k=k;this.t=0;this.q=0;this.done=false;this.h=0;this.hits=0;this.i=0;this.sp=rnd(.9,1.12);this.rel=false}
 end(q){this.q=q;this.done=true}
 update(dt){this.t+=dt;const t=this.t;
  if(this.k==='moxie'||!['grace','flick','buck'].includes(this.k)){const p=t*this.sp/.95;this.p=p;if(hit('a')){const d=Math.abs(p-.72);this.end(d<.055?2:d<.17?1:0)}else if(p>1.02)this.end(0)}
  else if(this.k==='grace'){this.p=1-t/(.95/this.sp);if(hit('a')){const d=Math.abs(this.p-.24);this.end(d<.06?2:d<.16?1:0)}else if(this.p<-.02)this.end(0)}
  else if(this.k==='flick'){if(!this.on){if(held('a')&&t>.06){this.on=true;sfx('tick')}else if(t>2.2)this.end(0)}else{this.h+=dt*1.02*this.sp;if(!held('a')||this.h>=1){const d=Math.abs(this.h-.8);this.end(this.h>=1?0:d<.07?2:d<.2?1:0)}}}
  else{const N=[.5,.86,1.22];if(hit('a')){const d=Math.abs(t-N[this.i]);if(this.i<3){if(d<.075){this.hits+=2;sfx('strum')}else if(d<.16){this.hits+=1;sfx('good')}else sfx('no');this.i++}}if(this.i<3&&t>N[this.i]+.16)this.i++;if(this.i>=3)this.end(this.hits>=5?2:this.hits>=2?1:0)}}
 draw(){const x=480,y=196;if(this.k==='grace'){panel(x-80,y-80,160,160);const c=C.txt;g.lineWidth=16;g.strokeStyle='#7a3d5a';g.beginPath();g.arc(x,y,20,0,TAU);g.stroke();g.lineWidth=6;g.strokeStyle=C.red;g.beginPath();g.arc(x,y,20,0,TAU);g.stroke();g.lineWidth=5;g.strokeStyle=c;g.beginPath();g.arc(x,y,Math.max(2,this.p*68+3),0,TAU);g.stroke();T('盖章',x,y-88,{a:'center',s:20});return}
  if(this.k==='flick'){panel(x-150,y-26,300,52);bar(x-130,y-10,260,20,this.h,'#fff2b0');g.fillStyle='rgba(255,201,74,.35)';g.fillRect(x-130+260*.6,y-10,260*.4,20);g.fillStyle=C.pink;g.fillRect(x-130+260*.73,y-14,260*.14,28);g.globalAlpha=.9;g.fillStyle='#fff';g.fillRect(x-132+260*Math.min(1,this.h),y-16,5,32);g.globalAlpha=1;T(this.on?'到粉色区域松手':'按住蓄光',x,y-36,{a:'center',s:20});return}
  if(this.k==='buck'){panel(x-170,y-30,340,60);const N=[.5,.86,1.22];g.fillStyle=C.pink;g.fillRect(x-112,y-24,8,48);N.forEach((n,i)=>{if(i>=this.i){const xx=x-108+(n-this.t)*250;if(xx<x+160)T('♪',xx,y+12,{a:'center',s:32,c:C.gold})}});T('音符到线时按键',x,y-40,{a:'center',s:20});return}
  panel(x-170,y-26,340,52);const X=x-150,w=300;g.fillStyle='#3a2b58';g.fillRect(X,y-10,w,20);g.fillStyle='#8d5f2c';g.fillRect(X+w*.55,y-10,w*.34,20);g.fillStyle=C.pink;g.fillRect(X+w*.665,y-14,w*.11,28);g.fillStyle='#fff';g.fillRect(X+w*Math.min(1,this.p||0)-3,y-18,6,36);T('指针到粉色时按下',x,y-36,{a:'center',s:20})}}
// ── 进入战斗 ──
async function battle(id){const keep=JSON.parse(JSON.stringify({hp:S.hp,items:S.items}));const bg0=Snd.want,world=Eng.scene;for(;;){sfx('enc');if(!Opt.calm)Eng.flash=.7;await tween(.3,k=>{Eng.fadeC='#000';Eng.fadeV=k});const B=new Battle(id);Eng.scene=B;G.B=B;Snd.play(FIGHTS[id].bgm||'bgm_battle',.3);await fadeIn(.3);
  const r=await B.run();if(r==='win'){const ko=B.E.filter(e=>e.out==='ko'),st=B.E.filter(e=>e.out==='settled');let xp=0,co=0;for(const e of B.E){xp+=e.b.xp;co+=Math.round(e.b.coin*(e.out==='settled'?.6:1));if(e.out==='settled'){S.settled[e.k]=(S.settled[e.k]||0)+1}else S.ko=(S.ko||0)+1}
    const out={res:'win',ko:ko.map(e=>e.k),settled:st.map(e=>e.k)};await reward(xp,co,st,B);for(const k of S.party)S.hp[k]=Math.max(S.hp[k],Math.ceil(stat(k).hp*.35));
    await fadeOut(.3);Eng.scene=world;Snd.play(bg0,.6);await fadeIn(.3);return out}
  await fadeOut(.6);Eng.scene={draw(){g.drawImage(IMG.title,0,0,W,H);g.fillStyle='rgba(8,4,18,.72)';g.fillRect(0,0,W,H);g.drawImage(IMG.b_moxie_dead,W/2-160,170,320,200);T('这回没装。',W/2,120,{a:'center',s:48})},update(){}};Snd.play(null);await fadeIn(.4);S.flags.deaths=(S.flags.deaths||0)+1;
  const o=['再打一次','调低难度再打一次','读取上次存档'];if(id==='b_late')o.push('就这样躺着吧');const c=await choose(o);S.hp=JSON.parse(JSON.stringify(keep.hp));S.items=JSON.parse(JSON.stringify(keep.items));for(const k of S.party)S.hp[k]=Math.max(S.hp[k],Math.ceil(stat(k).hp*.8));if(c===1){Opt.diff=Math.max(0,Opt.diff-1);saveOpt()}Eng.fadeV=0;if(c===3){Eng.scene=world;return'rest'}if(c===2){loadGame();throw'reload'}}}
async function reward(xp,co,st,B){S.coins+=co;S.xp+=xp;const up=[];while(S.lv<10&&S.xp>=XPT[S.lv]){S.lv++;up.push(S.lv)}sfx('item');
 const L=[`获得经验 ${xp}，硬币 ${co}。`];if(st.length)L.push(`${st.map(e=>e.name).join('、')}了却了心事。`);await narr(L.join('\n'));
 for(const l of up){sfx('lv');for(const k of S.party)S.hp[k]=stat(k).hp;const nw=S.party.flatMap(k=>SKILLS[k].filter(s=>s.lv===l).map(s=>`${NAMES[k]}学会了「${s.n}」。`));if([3,5,7,9].includes(l))nw.push('冰箱贴栏位增加一格。');await narr([`全队升到 ${l} 级，生命已回满。`,...nw].join('\n'))}}
