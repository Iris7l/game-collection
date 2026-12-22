import {inspectResidual,progressLabel,baseCleaningRadius} from './coverage.js';
// PT-MINI-002 V0.2: restoration workshop, five objects.
import {workshop,preload,makeAudio} from './workshop.js';
import {sprite,ready,makeFinish,sheen,bubble} from './finish.js';
import {economy,wallet,shopDraw,shopTap,wearTexture} from './economy.js';
import {jobFor,jobPay,jobStars,portrait,chemistryBar,chemistryTap,decorPanel,decorTap} from './tycoon.js';
import {toolOptions,toolName,toolImage,footprint,drawSpray,loadout,loadoutTap,studioBackdrop,studioPanel,studioTap,bestBrush,bestJet,isRotary,isFoam,toolSound,purchaseFX,toolRadius,toolCategory,equipAfterPurchase} from './equipment.js';
function run(mode){
 if(window.__restoreStop)window.__restoreStop();
 const canvas=document.getElementById('game'),c=canvas.getContext('2d'),W=720,H=1280;
 const config=window.gameConfig||{}, edit=mode==='edit';
 const media=preload(), audio=makeAudio(), fx=makeFinish();if(!edit)economy.load();let shop=false,studio=false,decor=false,firstPaid=false,assistClock=0,earlyPaid=false,equipped='brush',remainingSpot=null;
 let originalShell=null,coverMotion=0,coverOpening=false,assemblyMotion=0,snapPart=null,screwFlights=[];
 const stages=[
 ['WIPE THE SCREEN','Wipe','Swipe the dusty glass.','screen'],
 ['SCRUB THE SHELL','Brush','Brush away the grime.','shell'],
 ['UNSCREW THE BACK','Driver','Hold each screw or trace a circle.','unscrew'],
 ['LIFT THE BACK COVER','Lift','Drag the cover upward or tap it.','open'],
 ['DUST THE CIRCUIT BOARD','Air','Sweep across the electronics.','board'],
 ['REPLACE BROKEN PARTS','Repair','Drag each spare onto its matching slot.','repair'],
 ['CLOSE & REASSEMBLE','Driver','Hold each screw to secure the back.','assemble'],
 ['POLISH THE SHELL','Cloth','Buff the surface until it shines.','polish'],
 ['POWER IT ON','Power','Press the glowing power button.','power'],
 ['IT LIVES!','Play','Tap the screen to jump over obstacles.','play'],
 ['BEAUTIFULLY RESTORED','Replay','A second life for a forgotten treasure.','done']];
 const bx=184,by=285,bw=352,bh=562;
 const screws=[[220,328],[500,328],[220,804],[500,804]];
 const parts=[{x:300,y:450,w:120,h:90,sx:228,sy:924,label:'DISPLAY',color:'#54736e'},{x:360,y:665,w:100,h:84,sx:490,sy:924,label:'POWER',color:'#bd9b54'}];
 let step=0,progress=0,active=null,prev=null,pressed=false,hold=-1,turn=0,turned=[0,0,0,0],installed=[false,false],drag=-1,selected=-1,particles=[],lastTime=0,frame=0,alive=true,stageAge=0,completeAge=0,muted=false,ac=null,noise=null,lastSound=0,mini={t:0,y:0,vy:0,score:0,started:false,obstacles:[],next:0},complete=false,comparison=false;
 let mask=document.createElement('canvas');mask.width=W;mask.height=H;let mc=mask.getContext('2d',{willReadFrequently:true});let totalAlpha=1;
 const tools=['screen','shell','unscrew','open','board','repair','assemble','polish','power','play','done'];
 const rnd=(i)=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
 function fill(ctx,x,y,w,h,r,col){rr(ctx,x,y,w,h,r);ctx.fillStyle=col;ctx.fill();}
 function stroke(ctx,x,y,w,h,r,col,l=1){rr(ctx,x,y,w,h,r);ctx.strokeStyle=col;ctx.lineWidth=l;ctx.stroke();}
 function grad(ctx,x,y,x2,y2,stops){let g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(a=>g.addColorStop(a[0],a[1]));return g;}
 function text(t,x,y,s=24,color='#273d35',align='center',weight=600){c.font=weight+' '+s+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);}
 function circle(ctx,x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();}
 function line(ctx,x,y,x2,y2,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}
 function shadow(ctx,blur=18,y=10){ctx.shadowColor='#382c2460';ctx.shadowBlur=blur;ctx.shadowOffsetY=y;}
 function noshadow(ctx){ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;}
 function haptic(p){if(!edit&&window.lib)lib.haptics.play(p);}
 function sound(type='rub'){if(!muted&&!edit)audio.play(type);}
 const bg=document.createElement('canvas');bg.width=W;bg.height=H;const b=bg.getContext('2d');b.fillStyle=grad(b,0,0,720,1280,[[0,'#f1dfc3'],[.55,'#d6b792'],[1,'#b28a65']]);b.fillRect(0,0,W,H);
 for(let i=0;i<470;i++){let y=rnd(i+2)*H,x=rnd(i+3)*W;b.strokeStyle=i%2?'#74523512':'#fff4df24';b.lineWidth=1+rnd(i)*2;b.beginPath();b.moveTo(x,y);b.bezierCurveTo(x+70,y-8,x+150,y+10,x+260,y-2);b.stroke();}
 for(let x of [5,238,477,715]){line(b,x,0,x,H,'#8c68432c',2);line(b,x+3,0,x+3,H,'#fff4dd35',2);}
 function shell(back=false,broken=false,powered=false,ctx=c){
  ctx.save();shadow(ctx,28,16);fill(ctx,bx+4,by+10,bw,bh,42,'#38584c');noshadow(ctx);
  fill(ctx,bx,by,bw,bh,43,grad(ctx,bx,by,bx+bw,by+bh,[[0,'#d4e4c9'],[.28,'#a9c5a9'],[.66,'#8aaf97'],[1,'#618c79']]));
  stroke(ctx,bx+2,by+2,bw-4,bh-4,41,'#e7f2d3',2);stroke(ctx,bx+9,by+9,bw-18,bh-18,35,'#53756465',2);
  for(let i=0;i<1400;i++){let x=bx+14+rnd(i+98)*(bw-28),y=by+14+rnd(i+143)*(bh-28);if((x-bx<45||x>bx+bw-45)&&(y-by<42||y>by+bh-42))continue;circle(ctx,x,y,.45,i%2?'#304d3c18':'#ffffff26');}
  if(back){fill(ctx,bx+44,by+112,bw-88,177,17,'#92ad91');stroke(ctx,bx+44,by+112,bw-88,177,17,'#456b58',3);for(let i=0;i<8;i++)line(ctx,bx+77,by+138+i*15,bx+bw-77,by+138+i*15,'#6c917c',3);fill(ctx,bx+49,by+320,bw-98,156,13,'#7ea08a');stroke(ctx,bx+49,by+320,bw-98,156,13,'#4f7664',3);fill(ctx,bx+138,by+333,76,12,5,'#d0e0c3');ctx.fillStyle='#3d6456';ctx.font='600 15px system-ui';ctx.textAlign='center';ctx.fillText('PT POCKET • 1998',360,by+500);}
  else{
   fill(ctx,bx+22,by+27,bw-44,254,24,grad(ctx,bx,by,bx+bw,by+240,[[0,'#596a65'],[.35,'#283c3a'],[1,'#182b2a']]));
   stroke(ctx,bx+24,by+29,bw-48,250,22,'#d9e4cc60',2);
   fill(ctx,229,343,262,190,8,'#263c35');fill(ctx,236,350,248,176,5,grad(ctx,236,350,484,526,powered?[[0,'#d5ec9d'],[1,'#7fb45b']]:[[0,'#9faf91'],[.45,'#83967b'],[1,'#667b67']]));
   for(let i=0;i<32;i++)line(ctx,239,354+i*5.3,481,354+i*5.3,'#283e2920',.65);
   let glass=grad(ctx,236,350,484,526,[[0,'#ffffff55'],[.3,'#ffffff00'],[.65,'#ffffff00'],[1,'#e9f5d91c']]);fill(ctx,236,350,248,176,5,glass);
   if(broken){let paths=[[[365,351],[342,396],[376,419],[355,450],[386,485],[374,525]],[[376,419],[426,394],[484,401]],[[355,450],[310,467],[280,512]],[[342,396],[290,379],[240,386]],[[386,485],[445,470],[483,480]]];paths.forEach(p=>{for(let i=1;i<p.length;i++){line(ctx,...p[i-1],...p[i],'#263b37b0',2);line(ctx,p[i-1][0]+1,p[i-1][1]-1,p[i][0]+1,p[i][1]-1,'#e9f2d280',.8);}});}
   ctx.font='700 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#c7d4c5';ctx.fillText('P T   P O C K E T',360,552);
   circle(ctx,212,374,4,powered?'#a9ff92':'#554c3d');
   shadow(ctx,5,4);fill(ctx,242,614,96,32,8,'#354844');fill(ctx,274,582,32,96,8,'#354844');noshadow(ctx);fill(ctx,246,615,88,27,6,'#405650');fill(ctx,277,586,26,88,6,'#405650');circle(ctx,290,630,10,'#2d403c');
   [ [434,637],[480,603] ].forEach(([x,y])=>{circle(ctx,x,y+4,26,'#633b35');circle(ctx,x,y,25,grad(ctx,x-25,y-25,x+25,y+25,[[0,'#c78c7d'],[.45,'#a95d55'],[1,'#74443f']]));circle(ctx,x-6,y-8,5,'#e5b2a14d');});
   [320,368].forEach(x=>{ctx.save();ctx.translate(x,738);ctx.rotate(-.18);fill(ctx,-19,-6,38,12,6,'#506e63');ctx.restore();});
   for(let i=0;i<7;i++){line(ctx,436+i*9,766,436+i*9,802,'#4c7463',4);line(ctx,438+i*9,767,438+i*9,800,'#c4d8b340',1);}
   fill(ctx,310,811,100,18,9,'#54796a');fill(ctx,315,813,90,13,7,powered?'#c6f496':'#6f9280');
  }ctx.restore();
 }
 const shellCache=new Map();function drawShell(back=false,broken=false,powered=false){const im=back?media.consoleBack:media.consoleFront;if(ready(im)){c.save();shadow(c,26,14);sprite(c,im,bx,by,bw,bh,true);noshadow(c);if(!back&&broken){const paths=[[[365,351],[342,396],[376,419],[355,450],[386,485],[374,525]],[[376,419],[426,394],[484,401]],[[355,450],[310,467],[280,512]]];for(const a of paths)for(let i=1;i<a.length;i++)line(c,...a[i-1],...a[i],'#233b38a0',2);}c.restore();return;}const key=[back,broken,powered].join('/');if(!shellCache.has(key)){const s=document.createElement('canvas');s.width=W;s.height=H;shell(back,broken,powered,s.getContext('2d'));shellCache.set(key,s);}c.drawImage(shellCache.get(key),0,0);}
 function screw(x,y,a=0,removed=false){if(removed){circle(c,x,y,14,'#3f6755');circle(c,x,y,8,'#203f34');return;}circle(c,x,y+2,15,'#456556');circle(c,x,y,13,grad(c,x-10,y-10,x+10,y+10,[[0,'#e1e6de'],[.5,'#9daaa2'],[1,'#677872']]));c.save();c.translate(x,y);c.rotate(a);line(c,-6,0,6,0,'#45534f',3);line(c,0,-6,0,6,'#45534f',3);c.restore();}
 function board(){
  shadow(c,22,12);fill(c,bx,by,bw,bh,42,'#547764');noshadow(c);fill(c,bx+20,by+20,bw-40,bh-40,29,'#d0c5a6');fill(c,bx+33,by+39,bw-66,bh-78,15,grad(c,bx,by,bx+bw,by+bh,[[0,'#588c73'],[1,'#29574c']]));
  if(ready(media.board)){sprite(c,media.board,bx+33,by+39,bw-66,bh-78,true);}else{for(let i=0;i<46;i++){let x=bx+49+rnd(i)*244,y=by+60+rnd(i+4)*440;let x2=bx+51+rnd(i+77)*243,y2=by+64+rnd(i+53)*435;c.strokeStyle=i%2?'#c3ad6a88':'#a1c0a280';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y);c.lineTo(x2,y2);c.stroke();circle(c,x,y,3,'#d2c17f');circle(c,x,y,1.2,'#465d4b');}
  fill(c,266,555,105,83,7,'#253d39');stroke(c,266,555,105,83,7,'#a7b5a5',1);
  for(let i=0;i<9;i++){line(c,253,562+i*8,266,562+i*8,'#d5d1b5',3);line(c,371,562+i*8,383,562+i*8,'#d5d1b5',3);}
  text('PT-8',318,594,16,'#c0cbb9');for(let i=0;i<8;i++){let x=236+(i%4)*76,y=360+Math.floor(i/4)*382;fill(c,x,y,26,12,2,'#e5d0a3');fill(c,x+5,y+1,16,10,2,'#4c5f52');}}
  parts.forEach((p,i)=>{fill(c,p.x-p.w/2,p.y-p.h/2,p.w,p.h,8,'#1b3934');stroke(c,p.x-p.w/2,p.y-p.h/2,p.w,p.h,8,installed[i]?'#e5d6a0':'#d4a074',2);if((step<5||installed[i])&&snapPart?.i!==i)part(p.x,p.y,i,step<5);else{c.setLineDash([7,7]);stroke(c,p.x-p.w/2+5,p.y-p.h/2+5,p.w-10,p.h-10,6,'#e9d09e',2);c.setLineDash([]);text(i===0?'DISPLAY':'POWER',p.x,p.y,14,'#e5d5ae');}});
 }
 function part(x,y,i,old=false){let p=parts[i],im=i===0?media.display:media.power;if(ready(im)){c.save();shadow(c,7,3);sprite(c,im,x-p.w/2,y-p.h/2,p.w,p.h);noshadow(c);if(old){fill(c,x-p.w*.37,y-p.h*.31,p.w*.74,p.h*.62,5,'#59473340');if(i===0){line(c,x-32,y-27,x+10,y+6,'#3e514b',2);line(c,x+10,y+6,x-8,y+29,'#3e514b',2);}}c.restore();return;}shadow(c,9,4);fill(c,x-p.w/2,y-p.h/2,p.w,p.h,7,i===0?'#9ba9a0':'#c6b675');noshadow(c);fill(c,x-p.w/2+7,y-p.h/2+7,p.w-14,p.h-14,5,i===0?(old?'#6a7772':'#c2dcc0'):(old?'#8c7852':'#e4d69b'));if(i===0){for(let k=0;k<8;k++)line(c,x-47,y-30+k*8,x+47,y-30+k*8,'#506b6150',1);if(old){line(c,x-30,y-30,x+22,y+31,'#3e4b46',3);line(c,x+22,y+31,x+42,y-16,'#3e4b46',2);}}else{for(let k=0;k<3;k++)fill(c,x-38+k*27,y-24,20,48,3,old?'#7f684b':'#a18e53');}stroke(c,x-p.w/2,y-p.h/2,p.w,p.h,7,'#e8e5cf',1);}
 function surfacePath(ctx,k){if(k==='screen')rr(ctx,236,350,248,176,5);else if(k==='board')rr(ctx,bx+33,by+39,bw-66,bh-78,15);else rr(ctx,bx+10,by+10,bw-20,bh-20,35);}
 function makeMask(k){remainingSpot=null;mc.clearRect(0,0,W,H);mc.save();surfacePath(mc,k);mc.clip();
  let polish=k==='polish';let base=polish?'#d2c6a477':k==='board'?'#756b5199':'#66513ac2';mc.fillStyle=base;mc.fillRect(bx,by,bw,bh);
  for(let i=0;i<1700;i++){let x=bx+rnd(i+17)*bw,y=by+rnd(i+31)*bh,r=1+rnd(i+56)*(polish?7:17);mc.fillStyle=polish?(i%2?'#e8e0c33a':'#8b89762a'):(i%3===0?'#b7a17b80':i%3===1?'#49372855':'#82634780');mc.beginPath();mc.ellipse(x,y,r,r*(.3+rnd(i+4)*.8),rnd(i+99)*6,0,Math.PI*2);mc.fill();}
  for(let i=0;i<85;i++){let x=bx+rnd(i+900)*bw,y=by+rnd(i+950)*bh;line(mc,x,y,x+10+rnd(i)*24,y+2+rnd(i+1)*8,polish?'#f4f0d83a':'#d9c5a04b',1+rnd(i+40)*2);}
  wearTexture(mc,k==='polish'?media.scuff:media.grime,bx,by,bw,bh,k==='polish'?.44:.67);if(k==='screen'){wearTexture(mc,media.scuff,236,350,248,176,.24);let g=mc.createLinearGradient(236,350,484,526);g.addColorStop(0,'#eff8edc7');g.addColorStop(.5,'#e1efe4a0');g.addColorStop(1,'#f5f8eed0');mc.fillStyle=g;mc.fillRect(236,350,248,176);wearTexture(mc,media.foam,236,350,248,176,.74);for(let i=0;i<185;i++){let x=236+rnd(i+1290)*248,y=350+rnd(i+1720)*176,r=1.5+rnd(i+1830)*6;bubble(mc,x,y,r,.58+rnd(i+1930)*.35);}}if(k==='shell'){for(let i=0;i<240;i++){let x=bx+rnd(i+223)*bw,y=by+rnd(i+773)*bh;let r=3+rnd(i+91)*11;let a=mc.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'#483a2c90');a.addColorStop(1,'#67523b00');mc.fillStyle=a;mc.fillRect(x-r,y-r,2*r,2*r);}mc.globalCompositeOperation='destination-out';fill(mc,206,312,308,254,24,'#000');}mc.restore();mc.globalCompositeOperation='source-over';totalAlpha=alpha();progress=0;
 }
 const measure=document.createElement('canvas');measure.width=92;measure.height=145;const mx=measure.getContext('2d',{willReadFrequently:true});function alpha(){mx.clearRect(0,0,92,145);mx.drawImage(mask,176,277,368,578,0,0,92,145);let d=mx.getImageData(0,0,92,145).data,s=0;for(let i=3;i<d.length;i+=4)s+=d[i];return s;}
 function dustAt(x,y,r){let g=mc.createRadialGradient(x,y,r*.55,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');mc.globalCompositeOperation='destination-out';mc.fillStyle=g;mc.fillRect(x-r,y-r,r*2,r*2);mc.globalCompositeOperation='source-over';}
 function sparkle(x,y,col='#f7e7bd',n=6){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*150,vy:-30-Math.random()*120,life:.4+Math.random()*.35,col,r:1.5+Math.random()*3});if(particles.length>150)particles.splice(0,particles.length-150);}
 function stageTo(n){if(!edit&&n===1&&!firstPaid){firstPaid=true;economy.starterClaim(2,20);}fx.clear();coverOpening=false;coverMotion=0;assemblyMotion=n===6?.5:0;snapPart=null;screwFlights=[];step=n;equipped=n===1?bestBrush():'brush';stageAge=0;progress=0;active=null;prev=null;hold=-1;turn=0;selected=-1;drag=-1;const k=tools[step];if(['screen','shell','board','polish'].includes(k))makeMask(k);if(k==='unscrew'||k==='assemble')turned=[0,0,0,0];if(k==='play'){mini={t:0,y:0,vy:0,score:0,started:false,obstacles:[],next:0};}if(k==='done'){complete=true;completeAge=0;comparison=false;haptic('success');sound('win');if(!edit)economy.reward(0,45,false,5);}}
 function advance(){if(step>=10)return;audio.stop();sound('click');haptic('tick');stageTo(step+1);}
 function reset(){firstPaid=false;earlyPaid=false;installed=[false,false];turned=[0,0,0,0];particles=[];complete=false;comparison=false;pressed=false;stageTo(0);}
 function drawTool(k,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.22+(pressed&&active?Math.sin(stageAge*19)*.07:0)+(hold>=0?Math.sin(turned[hold]*Math.PI*10)*.16:0));shadow(c,7,5);const im=k==='screen'||k==='polish'?media.cloth:k==='shell'?toolImage(media,equipped):k==='board'?media.brush:k==='unscrew'||k==='assemble'?toolImage(media,economy.state.levels.power?'driver'+economy.state.levels.power:'driver'):null;if(ready(im)){sprite(c,im,-42,k==='unscrew'||k==='assemble'?-55:-43,84,k==='unscrew'||k==='assemble'?132:112);noshadow(c);c.restore();return;}
  if(k==='screen'||k==='polish'){fill(c,-35,-24,70,48,9,grad(c,-35,-24,35,24,[[0,'#e8d9b7'],[1,'#a8b6a0']]));for(let i=0;i<5;i++)line(c,-29,-16+i*8,29,-16+i*8,'#6f8d7b66',1);}
  else if(k==='shell'){fill(c,-12,-7,24,62,10,'#956c48');fill(c,-31,-26,62,29,8,'#dbb77c');for(let i=0;i<12;i++)line(c,-27+i*5,-26,-27+i*5,-44,'#a88b59',3);}
  else if(k==='unscrew'||k==='assemble'){fill(c,-12,0,24,58,9,'#a7704d');fill(c,-5,-48,10,54,3,'#b9c6c2');line(c,-6,-48,6,-48,'#455b55',4);for(let i=0;i<5;i++)line(c,-9,8+i*8,9,8+i*8,'#74503b',2);}
  else if(k==='board'){fill(c,-24,-20,48,76,18,'#658d7b');fill(c,-12,-44,24,28,5,'#b8c6b0');line(c,0,-42,0,-66,'#75918c',8);}
  else if(k==='repair'){line(c,-15,-38,0,33,'#b6c4bd',7);line(c,15,-38,0,33,'#dce4da',7);}
  else if(k==='open'){fill(c,-28,-24,56,48,8,'#9bb6a0');stroke(c,-28,-24,56,48,8,'#527562',2);line(c,-10,6,0,-8,'#f1efdb',4);line(c,0,-8,10,6,'#f1efdb',4);}
  else{circle(c,0,0,29,'#668d76');line(c,0,-18,0,1,'#eef5da',5);c.strokeStyle='#eef5da';c.lineWidth=4;c.beginPath();c.arc(0,0,17,-1.1,4.25);c.stroke();}noshadow(c);c.restore();}
 function header(){fill(c,27,28,666,176,27,'#f8f1e4ef');text('PT  /  RESTORE EVERYTHING!',49,60,19,'#6e7e6d','left',700);text(step===10?'RESTORED':'OBJECT 01 / 09',49,98,30,'#2c493d','left',800);
  fill(c,49,131,622,10,5,'#d9ddcd');fill(c,49,131,622*Math.min(1,(step+progress)/10),10,5,'#719f80');text('THE FORGOTTEN CONSOLE',49,165,18,'#69786a','left',600);
  text(String(Math.min(10,step+1)).padStart(2,'0')+' / 10',670,166,18,'#69786a','right',700);
 }
 function pill(x,y,w,h,label,primary=false){fill(c,x,y,w,h,Math.min(20,h/2),primary?'#375e4d':'#f7eddd');stroke(c,x,y,w,h,Math.min(20,h/2),primary?'#294c3d':'#c9b99e',1);text(label,x+w/2,y+h/2,23,primary?'#fff8e8':'#415849','center',700);}
 function drawMini(){let x=236,y=350,w=248,h=176;c.save();rr(c,x,y,w,h,5);c.clip();fill(c,x,y,w,h,0,'#b8d786');for(let k=0;k<9;k++)line(c,x,y+k*22,x+w,y+k*22,'#78985428',1);line(c,x,y+136,x+w,y+136,'#496c42',3);let py=y+116-mini.y;fill(c,x+35,py,19,20,2,'#426b43');fill(c,x+49,py+3,4,4,0,'#d7e99a');mini.obstacles.forEach(o=>fill(c,x+o.x,y+116,12,20,1,'#567548'));text('PT JUMP  '+mini.score,x+9,y+14,12,'#365a3d','left',800);if(!mini.started)text('TAP TO JUMP',x+w/2,y+78,18,'#365a3d');c.restore();}
 function render(){studioBackdrop(c,media,bg);header();let k=tools[step];text(stages[step][0],360,235,31,'#304b3e','center',800);text(step===0?'Swipe to reveal the screen':stages[step][2],360,269,19,'#635c4c');
  if(k==='unscrew'||k==='open'||k==='assemble'){if(coverOpening||assemblyMotion>0){board();c.save();let a=coverOpening?coverMotion:assemblyMotion/.5;c.translate(a*145,-a*245);c.globalAlpha=1-a*.40;drawShell(true);c.restore();}else{drawShell(true);screws.forEach(([x,y],i)=>screw(x,y,turned[i]*Math.PI*5,k==='open'||(k==='unscrew'&&turned[i]>=1)||(k==='assemble'&&turned[i]===0)));}if(k==='open'&&!coverOpening){text('↑',360,575+Math.sin(stageAge*4)*12,67,'#f0f5df','center',800);}if(k==='unscrew'||k==='assemble'){fill(c,213,925,294,60,14,'#394d41d9');screws.forEach((s,i)=>{let x=253+i*71,y=955;if((k==='unscrew'&&turned[i]>=1)||(k==='assemble'&&turned[i]<1))screw(x,y,0,false);else circle(c,x,y,11,'#20372e');});}}
  else if(k==='board'||k==='repair'){board();}
  else{drawShell(false,step<5,step>=9);if(k==='screen'&&originalShell)c.drawImage(originalShell,0,0);if(k==='power'){let pulse=1+Math.sin(stageAge*4)*.12;fill(c,310,804,100,32,16,'#355a46');text('POWER',360,820,15,'#e8f1d7');c.save();c.globalAlpha=.45;stroke(c,301,798,118,42,20,'#f4ffe0',4*pulse);c.restore();}if(k==='play'||k==='done'){drawMini();}}
  if(['screen','shell','board','polish'].includes(k)){c.drawImage(mask,0,0);}
  if(k==='repair'){parts.forEach((p,i)=>{if(!installed[i]&&drag!==i){part(p.sx,p.sy,i);text(p.label,p.sx,p.sy+63,15,'#3b594a');if(selected===i)stroke(c,p.sx-p.w/2-8,p.sy-p.h/2-8,p.w+16,p.h+16,12,'#f8efc6',4);}});if(drag>=0&&active)part(active.x,active.y,drag);if(snapPart){let q=snapPart,t=1-Math.pow(1-Math.min(1,q.age/.26),3),p=parts[q.i];part(q.x+(p.x-q.x)*t,q.y+(p.y-q.y)*t,q.i);}}
  if(k==='done'&&comparison){drawShell(false,true,false);c.save();surfacePath(c,'shell');c.clip();c.fillStyle='#69543eaa';c.fillRect(bx,by,bw,bh);for(let i=0;i<380;i++)circle(c,bx+rnd(i+3)*bw,by+rnd(i+8)*bh,2+rnd(i+19)*9,'#513c2f66');c.restore();}
  if(k!=='repair'&&k!=='done'){let p=['screen','shell','board','polish'].includes(k)?progressLabel(progress):Math.round(progress*100);if(k==='open'||k==='power')p=0;if(k==='play')p=Math.min(100,mini.score*25);fill(c,250,865,220,45,22,'#f5ecdbe6');text(p+'%  '+(k==='play'?'TESTED':'COMPLETE'),360,887,19,'#42604f','center',800);}
  screwFlights.forEach(q=>{let t=Math.min(1,q.age/.28),a=1-Math.pow(1-t,3);screw(q.x+(q.tx-q.x)*a,q.y+(q.ty-q.y)*a-Math.sin(t*Math.PI)*28,t*8,false);});if(k==='screen'){c.save();surfacePath(c,'screen');c.clip();fx.draw(c);c.restore();}else fx.draw(c);if(k==='done'&&!comparison)sheen(c,bx+12,by+12,bw-24,bh-24,stageAge);particles.forEach(p=>{c.globalAlpha=Math.min(1,p.life*2);circle(c,p.x,p.y,p.r,p.col);});c.globalAlpha=1;
  fill(c,25,1015,670,235,28,'#f6eee0f2');text(k==='done'?'SECOND LIFE UNLOCKED':'WORKBENCH',51,1046,17,'#758272','left',800);
  if(k==='done'){text('ORDER COMPLETE  +$45',360,990,23,'#355b44','center',800);pill(49,1076,300,100,'NEXT OBJECT',true);pill(371,1076,300,100,comparison?'SHOW AFTER':'SHOW BEFORE');}
  else if(k==='play'){pill(49,1076,300,100,'JUMP',true);pill(371,1076,300,100,'FINISH');}
  else{fill(c,49,1071,140,110,20,'#d5e3cd');stroke(c,49,1071,140,110,20,'#96b496',2);drawTool(k,119,1122,.83);text(k==='shell'?toolName(equipped):stages[step][1],214,1102,30,'#365747','left',750);text(k==='repair'?'Match the two spare parts':k==='unscrew'||k==='assemble'?'Hold to turn each screw':'Swipe the dirty surface',214,1143,17,'#687565','left',500);}
  pill(49,1180,130,65,muted?'SOUND OFF':'SOUND ON');pill(541,1180,130,65,'OBJECTS');wallet(c);
  if(pressed&&active&&['screen','shell','board','polish','unscrew','assemble'].includes(k))drawTool(k,active.x+32,active.y+20,.86);
  if(k==='shell')loadout(c,media,toolOptions(-1,0),equipped);if(k==='shell'&&pressed)drawSpray(c,equipped,active,stageAge);if(step===0&&progress>0&&progress<.975){text(economy.state.starter===3?'SCREEN RESTORATION':earlyPaid?'STARTER BONUS · $20 LEFT':'STARTER BONUS  +$15',360,966,20,'#355a46','center',800);}if(shop)shopDraw(c,media);if(studio)studioPanel(c,media);if(decor)decorPanel(c,media);purchaseFX(c,media);if(edit){fill(c,100,940,520,48,16,'#385e4d');text('EDIT MODE  •  Workshop settings',360,964,20,'#f6efdc');}
 }
 function update(dt){if(shop||studio||decor)return;stageAge+=dt;fx.update(dt);screwFlights=screwFlights.filter(q=>q.age<.28);screwFlights.forEach(q=>q.age+=dt);if(coverOpening){coverMotion=Math.min(1,coverMotion+dt*1.9);if(coverMotion>=1){advance();return;}}if(assemblyMotion>0)assemblyMotion=Math.max(0,assemblyMotion-dt);if(snapPart){snapPart.age+=dt;if(snapPart.age>=.26){snapPart=null;if(installed.every(Boolean)){advance();return;}}}particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;});
  let k=tools[step];if(pressed&&active&&prev&&(k==='shell'&&isRotary(equipped))&&['screen','shell','board','polish'].includes(k)){assistClock+=dt;if(assistClock>.15){assistClock=0;let a=stageAge*8,rad=equipped==='assist'?20+economy.assist()*18:22;scrub({x:active.x+Math.cos(a)*rad,y:active.y+Math.sin(a)*rad});if(tools[step]!==k)return;}}if(pressed&&hold>=0&&(k==='unscrew'||k==='assemble')){if(!active||Math.hypot(active.x-screws[hold][0],active.y-screws[hold][1])>75){hold=-1;audio.stop();}else{turned[hold]=Math.min(1,turned[hold]+dt*.85*economy.speed());progress=turned.reduce((a,b)=>a+b,0)/4;if(performance.now()-lastSound>100){sound('ratchet');lastSound=performance.now();}if(turned[hold]>=1){let n=hold,[x,y]=screws[n],tx=253+n*71,ty=955;screwFlights.push(k==='unscrew'?{x,y,tx,ty,age:0}:{x:tx,y:ty,tx:x,ty:y,age:0});audio.stop();sound('click');sparkle(x,y);haptic('tap');hold=-1;}}if(progress>=1&&screwFlights.length===0)advance();}
  if((k==='unscrew'||k==='assemble')&&progress>=1&&screwFlights.length===0){advance();return;}
  if(k==='play'&&mini.started){mini.t+=dt;mini.y+=mini.vy*dt;mini.vy-=420*dt;if(mini.y<0){mini.y=0;mini.vy=0;}if(mini.t>=mini.next){mini.obstacles.push({x:260,passed:false});mini.next=mini.t+2.0;}mini.obstacles.forEach(o=>{o.x-=100*dt;if(!o.passed&&o.x<21){o.passed=true;mini.score++;}if(o.x<53&&o.x>23&&mini.y<19&&!o.passed){mini.started=false;mini.obstacles=[];mini.y=0;mini.vy=0;mini.t=0;mini.next=0;mini.score=0;sound('click');}});mini.obstacles=mini.obstacles.filter(o=>o.x>-20);if(mini.score>=4)advance();}
 }
 function loop(t){if(!alive)return;let dt=Math.min(.11,(t-(lastTime||t))/1000);lastTime=t;if(!edit)update(dt);render();frame=requestAnimationFrame(loop);}
 function pos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
 function within(p,x,y,w,h){return p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;}
 function scrub(p){let k=tools[step],r=baseCleaningRadius(k==='shell'?equipped:k==='board'?'brush':'cloth')*toolRadius(k==='shell'?equipped:'cloth');let q=prev||p,dist=Math.hypot(p.x-q.x,p.y-q.y),count=Math.max(1,Math.ceil(dist/12));const contact=(v)=>k==='screen'?within(v,236-r,350-r,248+2*r,176+2*r):within(v,bx-r,by-r,bw+2*r,bh+2*r);if((contact(p)||contact(q))&&(dist>1||p===q||k==='shell'&&isRotary(equipped))){sound(k==='shell'&&isRotary(equipped)?'motor':k==='board'?'air':k==='polish'?'polish':k==='screen'?'wetWipe':'rub');lastSound=performance.now();}for(let i=0;i<=count;i++){let t=i/count;footprint(k==='shell'?equipped:'cloth',q.x+(p.x-q.x)*t,q.y+(p.y-q.y)*t,p.x-q.x,p.y-q.y,r,dustAt);}let before=progress;progress=Math.max(0,Math.min(1,1-alpha()/Math.max(1,totalAlpha)));if(!edit&&step===0&&!earlyPaid&&progress>=.20){earlyPaid=true;economy.starterClaim(1,15);haptic('tap');}if(progress>before+.0005){if(k==='screen'){if(within(p,236,350,248,176))fx.emit(p.x,p.y,'water',p.x-q.x,p.y-q.y);}else{sparkle(p.x,p.y,k==='polish'?'#fff9dc':'#a78d66',3);fx.emit(p.x,p.y,k==='polish'?'shine':'dust',p.x-q.x,p.y-q.y);}}if(progress>=.97){const check=inspectResidual([mc],0,0,W,H);if(check.done){progress=1;mc.clearRect(0,0,W,H);audio.stop();advance();return;}}progress=Math.min(.999,progress);prev=p;}
 function jump(){if(!mini.started){mini.started=true;mini.next=mini.t+.7;}if(mini.y===0){mini.vy=185;sound('click');}}
 function down(e){if(edit||pressed)return;e.preventDefault();let p=pos(e);if(decor){let result=decorTap(p);if(result==='close'){decor=false;studio=true;}if(result==='bought'){sound('click');haptic('success');}return;}if(studio){let result=studioTap(p);if(result==='decor'){studio=false;decor=true;}if(result==='close'){studio=false;shop=true;}if(result==='bought'){sound('click');haptic('success');}return;}if(shop){let result=shopTap(p);if(result==='studio'){shop=false;studio=true;}if(result==='close')shop=false;if(result==='bought'){if(tools[step]==='shell')equipped=equipAfterPurchase(-1,0,equipped);sound('click');haptic('success');}return;}if(tools[step]==='shell'){let pick=loadoutTap(p,toolOptions(-1,0));if(pick){equipped=pick;sound('click');haptic('tap');return;}}if(within(p,207,1180,306,65)){shop=true;audio.stop();return;}if(within(p,49,1180,130,65)){muted=!muted;audio.stop();return;}if(within(p,541,1180,130,65)){workshop(canvas,mode,()=>run(mode),-1,complete);return;}let k=tools[step];
  if(k==='done'){if(within(p,49,1076,300,100))workshop(canvas,mode,()=>run(mode),0,true);else if(within(p,371,1076,300,100))comparison=!comparison;return;}
  if(k==='play'){if(within(p,371,1076,300,100)){advance();return;}if(within(p,49,1076,300,100)||within(p,210,320,300,240))jump();return;}
  pressed=true;active=p;prev=p;try{canvas.setPointerCapture(e.pointerId);}catch(err){}if(!['screen','shell','board','polish'].includes(k))sound('click');
  if(['screen','shell','board','polish'].includes(k)){scrub(p);return;}
  if(k==='unscrew'||k==='assemble'){if(assemblyMotion>0)return;hold=screws.findIndex(([x,y],i)=>Math.hypot(x-p.x,y-p.y)<53&&turned[i]<1);return;}
  if(k==='open'&&within(p,bx,by,bw,bh)){if(!coverOpening){coverOpening=true;coverMotion=0;sound('click');haptic('tap');}return;}
  if(k==='power'&&within(p,278,762,164,100)){advance();return;}
  if(k==='repair'){if(snapPart)return;let i=parts.findIndex((a,j)=>!installed[j]&&Math.abs(p.x-a.sx)<80&&Math.abs(p.y-a.sy)<65);if(i>=0){drag=i;selected=i;}else if(selected>=0){let a=parts[selected];if(Math.hypot(p.x-a.x,p.y-a.y)<75)install(selected);}}
 }
 function install(i){if(snapPart||installed[i])return;let p=parts[i];snapPart={i,x:active?.x??p.sx,y:active?.y??p.sy,age:0};installed[i]=true;selected=-1;drag=-1;progress=installed.filter(Boolean).length/2;sparkle(parts[i].x,parts[i].y,'#f3edc8',12);sound('click');haptic('tap');}
 function move(e){if(!pressed||edit)return;e.preventDefault();active=pos(e);let k=tools[step];if(['screen','shell','board','polish'].includes(k)&&prev)scrub(active);}
 function up(e){audio.stop();if(!pressed)return;let p=pos(e);if(tools[step]==='repair'&&drag>=0){let a=parts[drag];if(Math.hypot(p.x-a.x,p.y-a.y)<82)install(drag);else drag=-1;}pressed=false;active=null;prev=null;hold=-1;try{canvas.releasePointerCapture(e.pointerId);}catch(err){}}
 function cancel(){audio.stop();pressed=false;active=null;prev=null;hold=-1;drag=-1;}
 function key(e){if(edit)return;if(e.code==='Space'&&step===9){e.preventDefault();jump();}if(e.key.toLowerCase()==='r')reset();}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);window.addEventListener('keydown',key);
 window.__restoreStop=()=>{audio.dispose();alive=false;cancelAnimationFrame(frame);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);window.removeEventListener('keydown',key);if(ac)ac.close().catch(()=>{});};
 makeMask('shell');originalShell=document.createElement('canvas');originalShell.width=W;originalShell.height=H;originalShell.getContext('2d').drawImage(mask,0,0);stageTo(0);frame=requestAnimationFrame(loop);
}
window.run=run;



