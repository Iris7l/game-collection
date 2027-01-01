'use strict';
// ───────── 小游戏 ─────────
const playMini=m=>new Promise(r=>{m.r=r;Eng.over.push(m)});
class CorpseGame{constructor(){this.t=-1.2;this.air=1;this.bad=0;this.i=0;this.on=false;this.next=1;this.plan=[2.2,1.1,2.8,.9,2.0,.7,3.3,1.0,1.6,.7,3.8];this.done=0;this.res=null}
 end(v){Eng.over.splice(Eng.over.indexOf(this),1);this.r(v)}
 update(dt){this.t+=dt;if(this.res!==null){this.rt=(this.rt||0)+dt;if(this.rt>1.1)this.end(this.res);return}const lie=held('b');this.lie=lie;if(this.t<0)return;
  this.next-=dt;if(this.next<=0){if(this.i>=this.plan.length){this.res=true;sfx('perfect');return}this.on=!this.on;this.grace=.42;this.next=this.plan[this.i++];sfx(this.on?'stamp':'good')}
  this.grace=(this.grace||0)-dt;if(lie)this.air-=dt*.17*(1+this.i*.02);else this.air=Math.min(1,this.air+dt*.75);if(this.air<=0){this.air=.3;this.bad+=.35;sfx('hurt');Eng.shake=6}
  if(this.on&&!lie&&this.grace<0)this.bad+=dt*.9;if(!this.on&&lie&&this.grace<0)this.bad+=dt*.12;if(this.bad>=1){this.res=false;sfx('no')}}
 draw(){g.drawImage(IMG.bb_drivein,0,-10,960,560);g.fillStyle='rgba(8,4,18,.25)';g.fillRect(0,0,W,H);const fx=IMG.w_flick,cw=fx.width/4,ch=fx.height/3;glow(480,150,170,'#d8ffd0',.4);g.drawImage(fx,0,0,cw,ch,480-cw*.55,60,cw*1.1,ch*1.1);
  if(this.lie){const im=IMG.b_moxie_dead;g.drawImage(im,480-im.width*.9,430-im.height*1.6,im.width*1.8,im.height*1.8)}else{const im=this.on?IMG.b_moxie_hurt:IMG.b_moxie_idle;g.drawImage(im,480-im.width*.6,430-im.height*1.25,im.width*1.25,im.height*1.25)}
  if(this.on){g.strokeStyle='#fff';g.lineWidth=4;for(const[x,y,a,b]of[[70,60,1,1],[890,60,-1,1],[70,430,1,-1],[890,430,-1,-1]]){g.beginPath();g.moveTo(x+a*50,y);g.lineTo(x,y);g.lineTo(x,y+b*40);g.stroke()}}
  panel(330,18,300,46);g.fillStyle=this.on?C.red:'#4a3a5a';g.beginPath();g.arc(362,41,11,0,TAU);g.fill();T(this.t<0?'准备……':this.on?'正在拍摄，别动':'暂停，快换气',384,49,{o:0,c:this.on?C.red:C.txt});
  T('憋气',250,484,{o:4});bar(312,466,300,20,this.air,this.air<.3?C.red:C.teal);T('穿帮',640,484,{o:4});bar(702,466,150,20,this.bad,C.red);T('按住 X 装死，松开换气',480,522,{a:'center',s:20});
  if(this.res!==null)T(this.res?'过！':'停！',480,270,{a:'center',s:96,o:12,c:this.res?C.gold:C.red})}}
class ClawGame{constructor(){this.x=300;this.y=0;this.st=0;this.t=0;this.v=1;this.toys=[['duck',330],['balloon',430],['heart',520],['photo',600],['duck',680]].map(([i,x])=>({i,x:x+rnd(-14,14),r:0}));this.res=null}
 end(v){Eng.over.splice(Eng.over.indexOf(this),1);this.r(v)}
 update(dt){this.t+=dt;if(this.st===0){const s=(held('r')?1:0)-(held('l')?1:0)+Inp.ax;this.x=clamp(this.x+s*190*dt+Math.sin(this.t*5)*26*dt,290,700);if(this.t>.3&&hit('a')){this.st=1;sfx('swing')}if(this.t>14)this.st=1}
  else if(this.st===1){this.y+=dt*230;if(this.y>=200){this.st=2;sfx('hit');const q=this.toys.map(o=>[Math.abs(o.x-this.x),o]).sort((a,b)=>a[0]-b[0])[0];if(q[0]<24){this.got=q[1];this.slip=q[0]>13;this.need=true;this.bal=0;this.bv=rnd(-.4,.4)}}}
  else if(this.st===2){this.y-=dt*95;if(this.got){this.bv+=(this.bal*2.1+Math.sin(this.t*3)*1.1)*dt;const s=(held('r')?1:0)-(held('l')?1:0)+Inp.ax;this.bv+=s*3.2*dt;this.bv*=.99;this.bal+=this.bv*dt;if(Math.abs(this.bal)>1){this.drop=this.got;this.got=null;sfx('no')}}if(this.drop)this.drop.r+=dt*240;if(this.y<=0){this.st=3;this.res=!!this.got;sfx(this.res?'perfect':'no');this.t=0}}
  else if(this.t>1)this.end(this.res)}
 draw(){g.drawImage(IMG.bb_fair,0,-10,960,560);g.fillStyle='rgba(8,4,18,.5)';g.fillRect(0,0,W,H);panel(250,40,460+40,430,{bg:'#23112f',line:C.pink});g.fillStyle='#120818';g.fillRect(270,96,460,330);glow(500,240,260,'#40e0ff',.18);T('幸运抓抓乐',500,80,{a:'center'});
  g.fillStyle='#9aa7bd';g.fillRect(this.x-3,96,6,60+this.y);const cl=IMG.i_claw;g.save();g.translate(this.x,166+this.y);g.rotate((this.bal||0)*.4);if(this.got){const im=IMG['i_'+this.got.i];g.drawImage(im,-30,14,60,60*im.height/im.width)}g.drawImage(cl,-36,-30,72,72*cl.height/cl.width);g.restore();
  for(const o of this.toys)if(o!==this.got){const im=IMG['i_'+o.i],y=o===this.drop?Math.min(366,180+this.y+o.r):366;g.drawImage(im,o.x-30,y,60,60*im.height/im.width)}
  T(this.st===0?'左右移动，对准之后按 Z 放下爪子':this.st===2&&this.got?'用左右键保持平衡，别让它滑下来':'',480,510,{a:'center',s:20});if(this.st===2&&this.got){g.fillStyle='#3a2b58';g.fillRect(400,446,200,10);g.fillStyle=Math.abs(this.bal)>.6?C.red:C.gold;g.fillRect(500+this.bal*95-5,440,10,22)}
  if(this.res!==null)T(this.res?'抓到了！':'滑掉了……',480,270,{a:'center',s:60,o:10,c:this.res?C.gold:C.dim})}}
