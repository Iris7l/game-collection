'use strict';
// ───────── 地图与行走 ─────────
const R4=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const ell=(x,y,a,b,n=14)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*a,y+Math.sin(i/n*TAU)*b]);
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const MAPS={
 road:{name:'九号公路',h:92,z:1.02,wet:1,fog:'#2b8a94',rain:1,bgm:'bgm_title',walk:[[0,308],[740,308],[765,352],[1376,352],[1376,700],[0,700]],
  block:[R4(745,576,300,24),R4(1110,576,250,24),R4(712,622,22,14),R4(60,612,24,14),R4(1322,622,22,14)],
  occ:[[R4(716,408,16,230),635],[R4(65,430,12,200),625],[R4(1326,425,12,210),632],[[[738,585],[800,549],[1000,549],[1064,597],[1000,592],[1000,582],[800,582],[745,597]],598],[[[1108,597],[1190,552],[1358,548],[1358,580],[1200,582]],598]],
  gl:[[928,270,150,'#7ff0e0',.35,1],[830,170,120,'#ff9a5a',.3],[735,395,120,'#ff9a5a',.3],[105,430,110,'#ff9a5a',.3],[1310,410,120,'#ff9a5a',.3],[1207,245,150,'#ffd0d8',.14]]},
 motel:{name:'末路旅馆',h:76,z:1.14,wet:1,fog:'#2b8a94',rain:1,bgm:'bgm_motel',walk:[[255,520],[250,380],[330,240],[1262,218],[1575,545],[1505,520],[1440,505],[1165,552],[1120,610],[1175,785],[950,800],[945,822],[1672,893],[1672,935],[0,935],[0,780],[470,803],[505,782],[490,765],[300,722],[215,695],[200,520]],
  block:[[[295,290],[345,275],[470,262],[470,285],[350,322],[292,312]],[[1145,415],[1230,395],[1360,395],[1360,420],[1225,466],[1145,445]]],
  occ:[[[[290,295],[335,262],[375,241],[430,241],[470,262],[470,285],[350,322],[292,312]],305],[[[1143,405],[1195,397],[1235,373],[1290,373],[1360,397],[1360,420],[1225,466],[1145,445]],440],[R4(82,555,14,315),872]],
  gl:[[165,240,200,'#ff4f9a',.42,2],[612,180,110,'#ff4f9a',.35,1],[688,180,90,'#7fe8ff',.3],[375,160,90,'#ffb45a',.3],[500,165,70,'#ffb45a',.3],[850,130,90,'#ffb45a',.35],[1055,130,90,'#ffb45a',.35],[1250,145,80,'#ffb45a',.35],[1400,265,90,'#ffb45a',.25],[1520,410,80,'#ffb45a',.25],[848,655,110,'#ffa04a',.3],[150,565,80,'#ffd9a0',.35]]},
 office:{name:'旅馆前台',h:122,z:.8,bgm:'bgm_motel',walk:[[190,485],[250,462],[400,418],[500,414],[1000,414],[1075,480],[1160,507],[1245,520],[905,700],[530,700],[525,592],[420,562],[300,512],[215,492]],block:[],
  occ:[[[[455,280],[520,262],[875,283],[878,318],[870,405],[500,408],[465,375]],406],[[[400,590],[420,532],[445,518],[500,545],[505,605],[520,610],[515,690],[480,700],[400,662]],700],[[[185,500],[205,482],[260,480],[412,560],[412,600],[345,638],[190,560]],640],[R4(627,520,122,196),718]],
  gl:[[325,320,190,'#ff9af0',.28,1],[1135,380,170,'#ffc06a',.35],[1040,220,150,'#ff4f9a',.25,2]]},
 drivein:{name:'星光汽车影院',h:72,z:1.18,fog:'#4a8a9a',bgm:'bgm_drivein',walk:[[290,300],[500,235],[830,228],[1060,335],[1090,375],[1190,405],[1262,422],[1310,470],[1330,602],[805,604],[800,768],[578,768],[575,604],[105,604],[95,430],[140,365],[285,350]],
  block:[[[400,372],[470,350],[545,337],[548,355],[430,402],[400,395]],[[815,352],[860,347],[945,385],[940,402],[900,412],[820,372]],[[183,525],[250,502],[357,482],[357,500],[240,560],[185,545]],[[410,530],[480,512],[553,482],[553,505],[460,560],[410,550]],R4(712,502,78,46),[[940,452],[1000,447],[1098,492],[1095,515],[1045,525],[945,472]]],
  occ:[[[[400,372],[440,360],[480,328],[530,325],[546,345],[545,360],[430,404],[400,395]],385],[[[812,340],[850,332],[905,340],[945,377],[945,398],[900,410],[815,364]],392],[[[183,512],[230,500],[265,458],[350,452],[358,490],[240,560],[185,548]],535],[[[410,500],[470,460],[530,455],[553,478],[552,500],[462,560],[408,550]],535],[[[710,445],[725,431],[772,431],[785,445],[790,545],[712,547]],545],[[[938,440],[960,428],[1040,432],[1098,490],[1095,515],[1045,525],[945,472]],505]],
  gl:[[688,100,300,'#c8ffe8',.25,1],[1140,330,150,'#ffb06a',.3],[1140,245,100,'#ff6ad0',.3,2],[260,290,70,'#a8ffd0',.4]]},
 set:{name:'银幕后面的摄影棚',h:112,z:.82,bgm:'bgm_drivein',walk:[[345,405],[450,392],[900,392],[930,408],[1080,465],[1160,505],[1165,590],[1130,625],[1110,655],[950,690],[270,690],[270,605],[205,565],[300,455]],
  block:[R4(455,440,60,18),R4(435,612,75,24),R4(280,675,82,30),R4(882,640,82,24),R4(1045,635,60,18)],
  occ:[[[[452,362],[490,350],[518,385],[512,455],[455,455]],452],[[[430,518],[475,530],[510,545],[506,635],[437,638]],632],[[[300,518],[348,505],[360,520],[358,548],[326,560],[326,690],[314,690],[314,570],[300,560]],692],[[[884,525],[905,500],[950,505],[952,556],[925,562],[884,550]],660],[R4(635,566,110,200),770]],
  gl:[[400,292,160,'#ff8ad0',.3],[598,145,110,'#d8ffd0',.3],[690,320,260,'#58d8a8',.14],[1000,280,200,'#a0ffd0',.12]]},
 fair:{name:'废弃的县集市',h:78,z:1.16,wet:1,fog:'#2a6a78',bgm:'bgm_fair',walk:[[195,582],[285,512],[300,472],[395,427],[430,388],[520,347],[565,290],[900,286],[990,306],[1108,322],[1120,425],[1170,505],[1188,610],[782,612],[780,768],[580,768],[575,612],[190,612]],
  block:[ell(723,335,147,58),R4(1072,395,46,22),R4(514,600,14,14)],
  occ:[[[[590,185],[723,106],[857,190],[850,250],[865,320],[855,370],[723,392],[590,365],[580,310],[598,240]],388],[R4(516,450,11,268),716],[R4(831,450,11,268),716],[[[532,600],[575,570],[575,690],[532,718]],716],[[[782,580],[816,610],[816,718],[782,695]],716]],
  gl:[[723,250,210,'#ffa04a',.35,1],[1065,160,130,'#50ffe0',.35,2],[545,475,40,'#50ffe0',.4],[680,490,40,'#50ffe0',.4],[405,482,40,'#ff5a5a',.4],[770,483,40,'#ff8a4a',.4],[970,505,40,'#50ffe0',.4],[1080,512,40,'#ff5a5a',.4]]},
 arcade:{name:'幸运星游戏厅',h:104,z:.82,bgm:'bgm_fair',walk:[[500,378],[960,362],[1000,425],[1090,525],[1180,640],[1220,698],[880,700],[815,640],[565,640],[495,700],[125,698],[200,565],[262,475],[300,475],[370,468],[480,386]],block:[],
  occ:[[[[560,575],[690,590],[810,575],[885,705],[800,768],[580,768],[490,705]],768]],
  gl:[[690,140,260,'#40f0ff',.3,1],[1020,270,90,'#40f0ff',.3],[1115,340,90,'#ff5af0',.3],[1265,565,100,'#40ffd0',.3],[140,460,90,'#40f0e0',.3],[205,390,80,'#40f0e0',.3]]},
 lobby:{name:'亡故事务局·受理大厅',h:104,z:.86,wet:1,bgm:'bgm_dept',walk:[[60,520],[130,445],[300,405],[470,358],[610,316],[700,293],[830,254],[985,292],[1190,293],[1320,338],[1360,420],[1360,600],[1110,690],[1015,665],[1015,645],[620,645],[600,690],[275,690],[250,640],[130,592]],
  block:[[[290,520],[560,425],[650,505],[440,592],[320,578]],[[735,385],[860,335],[1020,370],[870,442],[740,402]],[[950,545],[1130,455],[1335,485],[1120,612],[960,565]]],
  occ:[[[[290,505],[385,460],[540,402],[600,430],[655,500],[450,590],[400,585],[350,552]],565],[[[733,370],[765,310],[880,280],[985,305],[1022,365],[880,425],[830,412],[740,385]],408],[[[945,540],[975,465],[1040,470],[1100,455],[1140,385],[1250,415],[1340,460],[1330,490],[1120,605],[1050,590]],565],[R4(624,522,392,246),768,.45]],
  gl:[[110,205,60,'#ff3a3a',.3,2],[270,178,60,'#ff3a3a',.3],[418,150,60,'#ff3a3a',.3],[550,120,60,'#ff3a3a',.3],[635,205,60,'#60ffe8',.3],[240,100,160,'#d0ffe8',.16,1],[580,50,160,'#d0ffe8',.16]]},
 archive:{name:'亡故事务局·档案层',h:88,z:1,fog:'#2c5a2c',bgm:'bgm_dept',walk:[[245,220],[600,212],[612,176],[770,176],[780,212],[1010,220],[1030,292],[1118,292],[1120,345],[1185,500],[1225,560],[1165,650],[1090,640],[960,632],[430,642],[430,716],[232,716],[190,600],[155,535],[205,472],[245,385]],
  block:[R4(348,248,258,107),R4(765,248,255,107),R4(303,415,275,120),R4(800,415,268,120),R4(663,400,62,38),R4(600,300,30,44)],
  occ:[[[[348,250],[372,224],[606,224],[606,357],[348,357]],352],[[[765,225],[1000,225],[1020,250],[1020,357],[765,357]],352],[[[303,430],[335,390],[578,395],[578,537],[303,537]],532],[[[798,395],[1040,390],[1068,430],[1068,537],[798,537]],532],[[[663,358],[710,354],[727,378],[712,438],[665,438]],436]],
  gl:[[690,400,120,'#40ff70',.35,1],[410,210,70,'#50ff80',.35],[540,210,70,'#50ff80',.35],[820,210,70,'#50ff80',.35],[952,210,70,'#50ff80',.35],[368,385,70,'#50ff80',.35],[524,385,70,'#50ff80',.35],[850,385,70,'#50ff80',.35],[990,385,70,'#50ff80',.35],[490,585,80,'#50ff80',.35],[838,585,80,'#50ff80',.35],[1046,585,80,'#50ff80',.35]]}};
MAPS.dawn={...MAPS.road,name:'日出前的九号公路',rain:0,fog:'#a06a9a',bgm:'bgm_title',gl:[[1376,460,420,'#ff9a4a',.3,1]]};

class World{
 constructor(){this.t=0;this.cam=[0,0];this.trail=[];this.parts=Array.from({length:70},()=>({x:rnd(W),y:rnd(H),v:rnd(.6,1.4)}));this.fogs=Array.from({length:7},(_,i)=>({x:rnd(-200,W),y:rnd(H*.1,H),r:rnd(160,300),v:rnd(6,16)}));this.busy=0;this.near=null;this.walk=0;this.dir='d';this.fl=1;this.dead=false;this.deadT=0;this.safe=0;this.nameT=0}
 enter(map,x,y,dir){S.map=map;S.x=x;S.y=y;this.m=MAPS[map];this.img=IMG['map_'+map];if(dir)this.dir=dir;this.trail=Array.from({length:120},()=>[x,y,this.dir,this.fl,0]);this.ents=ENTS[map].map(e=>({...e,hx:e.x,hy:e.y,src:e,t:rnd(9),dir:1}));this.nameT=3;this.safe=1.2;this.snap=true;Snd.play((map==='road'&&S.flags.ch4)?'bgm_title':this.m.bgm);this.camUpd(1);this.near=null}
 vis(e){return(!e.if||e.if())&&!(e.foe&&S.done[e.id])}
 can(x,y){if(!inPoly(this.m.walk,x,y))return false;for(const b of this.m.block)if(inPoly(b,x,y))return false;for(const e of this.ents)if(e.solid&&this.vis(e)&&Math.abs(x-e.x)<(e.solid)&&Math.abs(y-e.y)<e.solid*.42)return false;return true}
 update(dt){this.t+=dt;this.bg(dt);if(this.busy)return;S.time+=dt;
  if(hit('m')||hit('e')){sfx('ok');openMenu();return}
  this.dead=held('b');if(this.dead){if(this.deadT===0)sfx('dead');this.deadT+=dt;S.flags.pdT=(S.flags.pdT||0)+dt}else{if(this.deadT>0)sfx('revive');this.deadT=0}
  const[dx,dy]=this.dead?[0,0]:dirVec();const sp=this.m.h*2.35;
  if(dx||dy){const nx=S.x+dx*sp*dt,ny=S.y+dy*sp*.78*dt;let mv=false;if(this.can(nx,ny)){S.x=nx;S.y=ny;mv=true}else if(dx&&this.can(nx,S.y)){S.x=nx;mv=true}else if(dy&&this.can(S.x,ny)){S.y=ny;mv=true}else for(const s of[1,-1]){const ax=S.x+(dx?dx*sp*dt*.5:s*sp*dt*.6),ay=S.y+(dy?dy*sp*dt*.4:s*sp*dt*.6);if(this.can(ax,ay)){S.x=ax;S.y=ay;mv=true;break}}
   this.dir=Math.abs(dx)>Math.abs(dy)*.9?'s':dy<0?'u':'d';if(dx)this.fl=dx>0?1:-1;if(mv){this.walk+=dt;const l=this.trail[0];if(Math.hypot(S.x-l[0],S.y-l[1])>3){this.trail.unshift([S.x,S.y,this.dir,this.fl,this.walk]);this.trail.length=120}}this.moving=mv}else this.moving=false;
  this.safe-=dt;
  // 敌人
  for(const e of this.ents)if(e.foe&&this.vis(e)){const d=Math.hypot(e.x-S.x,(e.y-S.y)*1.3),R=this.m.h*2.3,sees=!this.dead&&d<R&&this.safe<=0;let tx,ty,v;
    if(sees){if(!e.al){e.al=1;e.ex=.7;sfx('warn')}tx=S.x;ty=S.y;v=this.m.h*1.25}else{if(e.al&&this.dead&&!e.q){e.q=1.4}e.al=0;tx=e.hx+Math.cos(e.t*.5)*this.m.h*.7;ty=e.hy+Math.sin(e.t*.7)*this.m.h*.2;v=this.m.h*.35}
    e.ex=(e.ex||0)-dt;e.q=Math.max(0,(e.q||0)-dt);const a=Math.atan2(ty-e.y,tx-e.x);if(!(e.ex>.3)&&Math.hypot(tx-e.x,ty-e.y)>4){const nx=e.x+Math.cos(a)*v*dt,ny=e.y+Math.sin(a)*v*.8*dt;if(this.can(nx,ny)){e.x=nx;e.y=ny}else if(this.can(nx,e.y))e.x=nx;else if(this.can(e.x,ny))e.y=ny;e.fl=Math.cos(a)<0?1:-1}
    if(d<this.m.h*.42&&!this.dead&&this.safe<=0){this.run(()=>meet(e));return}}
  // 触发区、可互动
  let bn=null,bd=1e9;for(const e of this.ents){if(!this.vis(e)||e.foe)continue;if(e.zone){const[x,y,w,h]=e.zone;if(S.x>x&&S.x<x+w&&S.y>y&&S.y<y+h){this.run(()=>e.act(e));return}continue}const d=Math.hypot(e.x-S.x,(e.y-S.y)*1.25);if(d<(e.r||this.m.h*.8)&&d-(e.mark?90:e.act&&(e.img||e.walkSpr)?40:0)<bd){bd=d-(e.mark?90:(e.img||e.walkSpr)?40:0);bn=e}}
  this.near=bn;
  if(this.dead){if(this.deadT>.8){for(const e of this.ents)if(e.pdAct&&this.vis(e)&&Math.hypot(e.x-S.x,e.y-S.y)<(e.r||this.m.h*1.1)&&this.deadT>1.6){this.run(()=>e.pdAct(e));return}
    if(bn&&bn.pd&&!S.flags['pd_'+(bn.id||bn.x)]){S.flags['pd_'+(bn.id||bn.x)]=1;S.flags.pdN=(S.flags.pdN||0)+1;this.run(async()=>{await bn.pd();if(S.flags.pdN===6){await narr('你忽然发现，今晚无论你躺在哪里，都有人过来看你一眼。\n捡到了冰箱贴「大脚怪目击地」。');give('bigfoot')}});return}}}
  else if(bn&&hit('a')){this.moving=false;this.run(()=>bn.act(bn))}}
 async run(f){this.busy++;this.near=null;try{await f()}catch(e){if(e!=='reload')throw e;return}this.busy=Math.max(0,this.busy-1);this.safe=Math.max(this.safe,.9);Inp.p={};S.map&&autosave()}
 bg(dt){for(const e of this.ents)e.t+=dt;this.nameT-=dt;this.t+=0;for(const p of this.parts){p.y+=p.v*620*dt;p.x-=p.v*90*dt;if(p.y>H){p.y=-20;p.x=rnd(W+80)}}for(const f of this.fogs){f.x+=f.v*dt;if(f.x>W+f.r)f.x=-f.r}this.camUpd(Math.min(1,dt*6))}
 camUpd(k){const z=this.m.z,vw=W/z,vh=H/z,mw=this.img.width,mh=this.img.height,f=this.focus||[S.x,S.y-this.m.h*.5];let cx=clamp(f[0]-vw/2,0,mw-vw),cy=clamp(f[1]-vh/2,0,mh-vh);if(vw>mw)cx=(mw-vw)/2;if(vh>mh)cy=(mh-vh)/2;if(this.snap){this.cam=[cx,cy];this.snap=false}else{this.cam[0]+=(cx-this.cam[0])*k;this.cam[1]+=(cy-this.cam[1])*k}}
 spr(who,x,y,dir,fl,wk,mv,o={}){const s=IMG['w_'+who];if(!s)return;const cw=s.width/4,ch=s.height/3,k=this.m.h*(who==='buck'?1.08:who==='flick'?1.02:1)/134,row=dir==='d'?0:dir==='s'?1:2,f=mv?Math.floor(wk*8)%4:0,b=mv?0:Math.sin(this.t*2.6+x*.01)*.012;
  if(this.m.wet&&!o.nr){g.save();g.globalAlpha=.16;g.translate(x,y+1);g.scale(k*(row===1?fl:1),-k*.8);g.drawImage(s,f*cw,row*ch,cw,ch,-cw/2,-ch,cw,ch);g.restore()}
  g.globalAlpha=.38;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,this.m.h*.24,this.m.h*.075,0,0,TAU);g.fill();g.globalAlpha=1;
  g.save();g.translate(x,y);g.scale(k*(row===1?fl:1),k*(1+b));g.drawImage(s,f*cw,row*ch,cw,ch,-cw/2,-ch+2,cw,ch);g.restore()}
 draw(){const m=this.m,z=m.z,[cx,cy]=this.cam;g.save();g.scale(z,z);g.translate(-Math.round(cx*z)/z,-Math.round(cy*z)/z);g.drawImage(this.img,0,0);
  if(MAPDRAW[S.map])MAPDRAW[S.map](this);
  const L=[];for(const o of m.occ)L.push({y:o[1],f:()=>{const X=o[0].map(p=>p[0]),Y=o[0].map(p=>p[1]),x=Math.min(...X)|0,y=Math.min(...Y)|0,w=Math.max(...X)-x|0,h=Math.min(this.img.height-y,Math.max(...Y)-y)|0;const k=S.map+o[0][0]+o[1];let c=this.oc?.[k];if(!c){this.oc=this.oc||{};c=canvas(w,h);const q=c.getContext('2d');q.beginPath();o[0].forEach((p,i)=>q[i?'lineTo':'moveTo'](p[0]-x,p[1]-y));q.clip();q.drawImage(this.img,-x,-y);this.oc[k]=c}g.globalAlpha=o[2]||1;g.drawImage(c,x,y);g.globalAlpha=1}});
  if(!this.hide){if(this.dead)L.push({y:S.y,f:()=>{const im=IMG.b_moxie_dead,h=m.h*.52,w=im.width*h/im.height;g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(S.x,S.y,w*.42,h*.16,0,0,TAU);g.fill();g.globalAlpha=1;g.drawImage(im,S.x-w/2,S.y-h+3,w,h)}});else L.push({y:S.y,f:()=>this.spr('moxie',S.x,S.y,this.dir,this.fl,this.walk,this.moving)});
   S.party.slice(1).forEach((k,i)=>{const q=this.trail[Math.min(119,(i+1)*Math.round(m.h*.26))]||this.trail[0];L.push({y:q[1]-.5-i,f:()=>this.spr(k,q[0],q[1],q[2],q[3],q[4]+this.walk,this.moving)})})}
  for(const e of this.ents)if(this.vis(e)&&(e.img||e.walkSpr))L.push({y:e.y+(e.dy||0),f:()=>this.drawEnt(e)});
  L.sort((a,b)=>a.y-b.y);for(const o of L)o.f();
  for(const l of m.gl){let a=l[4];if(l[5]===1)a*=.85+.15*Math.sin(this.t*3+l[0]);if(l[5]===2&&!Opt.calm)a*=Math.sin(this.t*1.3+l[0])>.96&&Math.sin(this.t*40)>0?.35:1;glow(l[0],l[1],l[2],l[3],a)}
  for(const e of this.ents)if(this.vis(e)&&!e.zone&&!e.foe&&!e.img&&!e.walkSpr&&!e.hid){const k=(this.t*.8+e.x*.01)%2;if(k<.5){const q=Math.sin(k*TAU);g.fillStyle='#fff';g.globalAlpha=q;const s=5*q;g.fillRect(e.x-1.5,e.y-m.h*.45-s,3,s*2);g.fillRect(e.x-s,e.y-m.h*.45-1.5,s*2,3);g.globalAlpha=1}}
  g.restore();
  if(m.fog){for(const f of this.fogs){g.globalAlpha=.1;g.drawImage(glowSpr(m.fog),f.x-f.r-cx*.2,f.y-f.r*.5,f.r*2,f.r);g.globalAlpha=1}}
  if(m.rain&&!(S.flags.ch4&&S.map==='road')){g.strokeStyle='rgba(170,215,235,.28)';g.lineWidth=1.5;g.beginPath();for(const p of this.parts){g.moveTo(p.x,p.y);g.lineTo(p.x-2.4*p.v,p.y+16*p.v)}g.stroke()}
  const q=vign();g.drawImage(q,0,0,W,H);
  if(this.near&&!this.busy&&!Eng.over.length){const e=this.near,x=(e.x-cx)*z,y=(e.y-cy)*z-(e.img||e.walkSpr?(e.h||m.h*1.2)*z:m.h*z*.9)-26+Math.sin(this.t*5)*3;const s=e.label||'查看',w=tw(s,20)+54;const yy=Math.max(74,y);panel(clamp(x-w/2,8,W-w-8),yy,w,34,{in:0});const px=clamp(x-w/2,8,W-w-8);g.fillStyle=C.pink;g.fillRect(px+9,yy+7,20,20);T('Z',px+19,yy+24,{s:20,a:'center',o:0});T(s,px+38,yy+24,{s:20,o:0})}
  if(!this.busy||this.nameT>0){const o=objective();if(o&&!this.busy){const w=tw(o,20)+44;panel(14,12,w,36,{in:0,bg:'rgba(27,20,48,.88)'});drawHeart(30,30,.7,C.gold);T(o,44,37,{s:20,o:0})}if(!this.busy&&!Eng.over.length&&!Inp.touch)hint('按住 X 装死　C / Esc 菜单',W-20,H-14,'right');
   if(this.nameT>0){const a=clamp(Math.min(this.nameT,3-this.nameT)*2,0,1);g.globalAlpha=a;T(m.name,W/2,150,{a:'center',s:48,o:8});g.fillStyle=C.pink;g.fillRect(W/2-90,166,180,4);g.globalAlpha=1}}}
 drawEnt(e){const m=this.m;if(e.walkSpr){this.spr(e.walkSpr,e.x,e.y,e.face||'d',e.fl||1,this.t,e.mv);return}const im=IMG[e.img];if(!im)return;const h=e.h||m.h*1.15,w=im.width*h/im.height,fl=e.float?Math.sin(e.t*1.7)*4-4:0,br=1+Math.sin(e.t*2.4)*.015;
  if(m.wet){g.save();g.globalAlpha=.13;g.translate(e.x,e.y+1);g.scale(e.fl===-1?-1:1,-.8);g.drawImage(im,-w/2,-h,w,h);g.restore()}
  g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(e.x,e.y,w*.36,w*.1,0,0,TAU);g.fill();g.globalAlpha=e.ghost||1;
  g.save();g.translate(e.x,e.y+fl);g.scale(e.fl===-1?-1:1,br);g.drawImage(im,-w/2,-h,w,h);g.restore();g.globalAlpha=1;
  if(e.foe){if(e.al&&e.ex>0)T('!',e.x,e.y-h-6-e.ex*10,{a:'center',s:40,c:C.red,o:7});if(e.q>0)T('?',e.x,e.y-h-8,{a:'center',s:40,c:C.blue,o:7})}
  else if(e.mark&&e.mark())T('!',e.x,e.y-h-8+Math.sin(this.t*5)*4,{a:'center',s:40,c:C.gold,o:7})}
 tap(){press('a');setTimeout(()=>release('a'),30)}
}
let VG=null;function vign(){if(VG)return VG;VG=canvas(480,270);const x=VG.getContext('2d'),q=x.createRadialGradient(240,135,120,240,135,290);q.addColorStop(0,'rgba(6,2,16,0)');q.addColorStop(1,'rgba(6,2,16,.62)');x.fillStyle=q;x.fillRect(0,0,480,270);return VG}
let WLD=null;
async function go(map,x,y,dir){sfx('door');await fadeOut(.28);WLD.enter(map,x,y,dir);Eng.scene=WLD;await wait(.05);await fadeIn(.3)}
async function meet(e){const lead=e.pre;if(lead&&!S.flags['pre_'+e.id]){S.flags['pre_'+e.id]=1;await lead()}const r=await battle(e.foe);S.done[e.id]=r.settled.length?2:1;for(const k of r.settled)if(!S.flags['g_'+k]){S.flags['g_'+k]=1;toast(`${FOES[k].name}搬进了末路旅馆`)}if(e.post)await e.post(r);return r}
function give(k){if(MAGS[k]){if(!S.mags.includes(k))S.mags.push(k);if(S.eq.length<slots()&&!S.eq.includes(k))S.eq.push(k)}else S.items[k]=(S.items[k]||0)+1;sfx('item')}
async function heal(){sfx('heal');for(const k of S.party)S.hp[k]=stat(k).hp;Eng.flashC='#bfffe8';Eng.flash=.5;await wait(.4);Eng.flashC='#fff';autosave()}
function join(k){if(!S.party.includes(k)){S.party.push(k);S.hp[k]=stat(k).hp}WLD.trail=WLD.trail.map(()=>[S.x,S.y,WLD.dir,WLD.fl,0]);sfx('lv');toast(`${NAMES[k]}加入了队伍`)}
// ───────── 存档 ─────────
const snapS=()=>JSON.parse(JSON.stringify({...S,at:Date.now()}));
function autosave(){if(S&&!S.noSave){MEM=snapS();store.set('possum_auto',MEM)}}
let MEM=null;
function restore(d){S=JSON.parse(JSON.stringify(d));Eng.over.length=0;Eng.waits.length=0;Eng.fadeV=0;WLD=new World();Eng.scene=WLD;WLD.enter(S.map,S.x,S.y)}
function loadGame(k){const d=k?store.get('possum_'+k):(MEM||store.get('possum_auto'));if(d)restore(d);return!!d}
// ───────── 暂停菜单 ─────────
const fmtT=s=>`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}`;
class Menu{constructor(){this.canBack=true;this.tab=0;this.i=0;this.in=false;this.t=0;this.top=0;this.tabs=['队伍','道具','冰箱贴','待办','设置','存档'];this.sel=null}
 rows(){const k=this.tab;if(k===0)return S.party;if(k===1)return Object.keys(S.items).filter(i=>S.items[i]>0);if(k===2)return S.mags;if(k===3)return notes();if(k===4)return['音乐音量','音效音量','文字速度','战斗难度','减少闪烁和震动','操作说明'];return['存到一号格','存到二号格','存到三号格','读取自动存档','读取一号格','读取二号格','读取三号格','回到标题画面']}
 close(){Eng.over.splice(Eng.over.indexOf(this),1);sfx('no');saveOpt()}
 update(dt){this.t+=dt;if(this.pick){const n=S.party.length;if(hit('u')){this.pick.i=(this.pick.i+n-1)%n;sfx('move')}if(hit('d')){this.pick.i=(this.pick.i+1)%n;sfx('move')}if(back()){this.pick=null;sfx('no');return}if(hit('a')){const it=this.pick.k,p=S.party[this.pick.i];if(it==='salts'?S.hp[p]>0:S.hp[p]>=stat(p).hp){sfx('no');toast(it==='salts'?'这位同伴很清醒，不需要嗅盐':'生命已满，不需要恢复');return}this.use(it,p);this.pick=null}return}
  if(hit('m')){this.close();return}if(this.help){if(back()||hit('a')){this.help=false;sfx('no')}return}const R=this.rows();if(!this.in){if(hit('u')||hit('l')){this.tab=(this.tab+5)%6;this.i=0;this.top=0;sfx('move')}if(hit('d')){this.tab=(this.tab+1)%6;this.i=0;this.top=0;sfx('move')}if((hit('a')||hit('r'))&&R.length){this.in=true;sfx('ok')}if(back())this.close();return}
  if(back()){this.in=false;sfx('no');return}const n=R.length;if(!n){this.in=false;return}if(hit('u')){this.i=(this.i+n-1)%n;sfx('move')}if(hit('d')){this.i=(this.i+1)%n;sfx('move')}const mx=this.tab===5||this.tab===4?8:this.tab===3?4:7;this.i=clamp(this.i,0,n-1);this.top=clamp(this.top,this.i-mx+1,this.i);
  const lr=hit('l')?-1:hit('r')?1:0;if(this.tab===4)this.opt(this.i,lr,hit('a'));else if(hit('a'))this.act(R)}
 opt(i,lr,a){if(!lr&&!a)return;sfx('move');if(i<2){const k=i?'sv':'mv';let v=Snd[k]+(lr||1)*.1;if(v>1.01)v=lr?1:0;Snd[k]=clamp(Math.round(v*10)/10,0,1);Snd.vol()}if(i===2)Opt.text=(Opt.text+(lr||1)+3)%3;if(i===3)Opt.diff=(Opt.diff+(lr||1)+3)%3;if(i===4)Opt.calm=!Opt.calm;if(i===5&&a)this.help=!this.help;saveOpt()}
 use(it,p){const st=stat(p).hp;const B={fitem:(q,v)=>{S.hp[q.k]=Math.min(st&&stat(q.k).hp,Math.max(0,S.hp[q.k])+Math.round(v))},P:S.party.map(k=>({k})),addNerve(){},pop(){}};ITEMS[it].f(B,{k:p});S.items[it]--;sfx('heal')}
 act(R){const x=R[this.i];if(this.tab===1){if(x==='coffee'){sfx('no');toast('咖啡只在战斗中有用');return}if(ITEMS[x].all){if(S.party.every(k=>S.hp[k]>=stat(k).hp)){sfx('no');toast('全队生命已满，不需要恢复');return}this.use(x,S.party[0])}else{this.pick={k:x,i:0};sfx('ok')}}
  if(this.tab===2){if(S.eq.includes(x)){S.eq=S.eq.filter(q=>q!==x);sfx('no')}else if(S.eq.length<slots()){S.eq.push(x);sfx('ok')}else{sfx('no');toast('栏位已满，请先取下一枚')}}
  if(this.tab===5){const i=this.i;if(i<3){const ok=store.set('possum_s'+(i+1),snapS());toast(ok?'已存档':'浏览器不允许保存，存档只在本次有效');sfx('item')}else if(i<7){const k=i===3?'auto':'s'+(i-3);if(store.get('possum_'+k)){loadGame(k);sfx('ok')}else{sfx('no');toast('这一格是空的')}}else{autosave();Eng.over.length=0;Eng.waits.length=0;toTitle()}}}
 draw(){g.fillStyle='rgba(8,4,18,.72)';g.fillRect(0,0,W,H);panel(30,30,190,430);this.tabs.forEach((s,i)=>{const y=80+i*62,on=i===this.tab;if(on){g.fillStyle=this.in?'#3a2b58':C.pink;g.fillRect(44,y-30,162,44)}if(on)drawHeart(62,y-8,1,this.in?C.pink:'#fff');T(s,84,y,{o:on?4:0})});
  drawHeart(52,434,.8,C.gold);T(`${S.coins} 硬币`,68,441,{s:20,o:0});
  panel(236,30,694,430,{line:C.gold});const R=this.rows(),X=262;
  if(this.help){['移动：方向键或 WASD','确认、对话、出手：Z、空格或回车','装死：按住 X 或 Shift','返回上一级：X 或 Esc','打开、关闭菜单：C','躲弹幕时按住装死，白色弹幕会穿过身体，','绿色弹幕只伤害装死的人。','白色弹幕将要命中的一瞬间装死，可以攒标签，','攒满三枚标签，下一回合全体敌人会被你吓一跳。','金色照片是对方的记忆，没有装死时才能捡起，','捡到的越多，越容易替对方了却心事。'].forEach((s,i)=>T(s,X,76+i*34,{s:i>4?20:24,o:0,c:i>4?C.dim:C.txt}));hint('X / Esc 返回设置　C 关闭菜单',W-34,500,'right');return}
  if(this.tab===0)R.forEach((k,i)=>{const y=44+i*102,st=stat(k),f=IMG[`face_${k}0`];if(this.in&&i===this.i){g.fillStyle='#3a2657';g.fillRect(X-12,y,668,96)}const fw=f.width*92/f.height;g.save();g.beginPath();g.rect(X-6,y+2,100,92);g.clip();g.drawImage(f,X+44-fw/2,y+4,fw,92);g.restore();T(NAMES[k],X+106,y+34,{o:0});T(`${S.lv} 级`,X+206,y+34,{s:20,o:0,c:C.gold});T('生命',X+106,y+64,{s:20,o:0,c:C.dim});bar(X+152,y+53,150,10,S.hp[k]/st.hp,C.green);T(`${S.hp[k]}/${st.hp}`,X+312,y+64,{s:20,o:0});T(`攻击 ${st.atk}　防御 ${st.def}`,X+106,y+88,{s:20,o:0,c:C.dim});
    T(BIO[k],X+650,y+34,{s:20,o:0,a:'right',c:C.teal});if(i===0)T(`距下一级 ${S.lv<10?XPT[S.lv]-S.xp:'—'}`,X+650,y+64,{s:20,o:0,a:'right',c:C.dim})});
  else if(this.tab===1){if(!R.length)T('口袋里只有一团棉絮。',X,90,{o:0,c:C.dim});R.slice(this.top,this.top+7).forEach((k,j)=>{const i=j+this.top,y=76+j*42;if(this.in&&i===this.i){g.fillStyle='#4a2f6e';g.fillRect(X-10,y-28,664,38)}{const im=IMG['i_'+ITEMS[k].i],q=34/Math.max(im.width,im.height);g.drawImage(im,X+17-im.width*q/2,y-9-im.height*q/2,im.width*q,im.height*q)};T(ITEMS[k].n,X+48,y,{o:0});T('×'+S.items[k],X+640,y,{o:0,a:'right'})});if(this.in&&R[this.i])wrap(ITEMS[R[this.i]].d,650).forEach((l,i)=>T(l,X,404+i*30,{o:0,c:C.dim}))}
  else if(this.tab===2){T(`已贴 ${S.eq.length} / ${slots()}`,X+650,70,{s:20,a:'right',o:0,c:C.gold});if(!R.length)T('冰箱门上还什么都没有。',X,90,{o:0,c:C.dim});R.slice(this.top,this.top+7).forEach((k,j)=>{const i=j+this.top,y=76+j*42,on=S.eq.includes(k);if(this.in&&i===this.i){g.fillStyle='#4a2f6e';g.fillRect(X-10,y-28,520,38)}g.fillStyle=on?C.pink:'#4b3b70';rr(X,y-22,26,26,6);g.fill();if(on)drawHeart(X+13,y-9,.8,'#fff');T(MAGS[k].n,X+44,y,{o:0,c:on?C.gold:C.txt})});if(this.in&&R[this.i])wrap(MAGS[R[this.i]].d,650).forEach((l,i)=>T(l,X,404+i*30,{o:0,c:C.dim}))}
  else if(this.tab===3){let y=74;R.slice(this.top,this.top+4).forEach((n,j)=>{const on=this.in&&j+this.top===this.i;T((n.done?'● ':'· ')+n.t,X,y,{o:0,c:n.done?C.dim:on?C.gold:C.txt});y+=30;for(const l of wrap(n.d,640,20)){T(l,X+22,y,{s:20,o:0,c:C.dim});y+=26}y+=14})}
  else if(this.tab===4){const v=[Math.round(Snd.mv*10),Math.round(Snd.sv*10),['慢','适中','快'][Opt.text],['轻松','标准','困难'][Opt.diff],Opt.calm?'开':'关','按确认键查看'];R.forEach((s,i)=>{const y=80+i*52;if(this.in&&i===this.i){g.fillStyle='#4a2f6e';g.fillRect(X-10,y-28,664,42)}T(s,X+8,y,{o:0});if(i<2)bar(X+440,y-14,190,14,v[i]/10,C.pink);else T(v[i],X+630,y,{a:'right',o:0,c:C.gold})})}
  else R.forEach((s,i)=>{const y=74+i*48;if(this.in&&i===this.i){g.fillStyle='#4a2f6e';g.fillRect(X-10,y-28,664,40)}T(s,X+8,y,{o:0});const k=i<3?'s'+(i+1):i===3?'auto':i<7?'s'+(i-3):null,d=k&&store.get('possum_'+k);if(k)T(d?`${MAPS[d.map].name}　${d.lv} 级　${fmtT(d.time)}`:'空',X+640,y,{s:20,a:'right',o:0,c:C.dim})});
  if(this.pick){panel(560,120,340,S.party.length*46+30,{line:C.pink});S.party.forEach((k,i)=>{const y=162+i*46;if(i===this.pick.i){g.fillStyle='#4a2f6e';g.fillRect(574,y-28,312,38)}T(NAMES[k],592,y,{o:0});T(`${S.hp[k]}/${stat(k).hp}`,876,y,{s:20,a:'right',o:0})})}
  hint(this.pick||this.in?'Z 确认　X / Esc 返回上一级　C 关闭菜单':'Z 进入　X / Esc 返回游戏　C 关闭菜单',W-34,500,'right')}
 tap(px,py){if(px<220&&py>50&&py<430){this.help=false;this.tab=clamp(Math.floor((py-50)/62),0,5);this.in=false;this.i=0;sfx('move')}else if(this.help){this.help=false}else if(px>236&&py>40&&py<460){const R=this.rows(),st=[102,42,42,90,52,48][this.tab],y0=[44,48,48,50,52,46][this.tab],i=Math.floor((py-y0)/st)+this.top;if(i>=0&&i<R.length){this.in=true;this.i=i;press('a');setTimeout(()=>release('a'),30)}}else this.close()}
}
const BIO={moxie:'负鼠，死亡情况待核实',grace:'乌鸦，实习办事员',flick:'月形天蚕蛾，放映员',buck:'鹿头标本，乡村歌手'};
function openMenu(){Eng.over.push(new Menu())}
// ───────── 商店 ─────────
class Shop{constructor(r,list){this.canBack=true;this.r=r;this.L=list;this.i=0;this.msg=pick(VLINE)}
 update(){if(hit('u')){this.i=(this.i+this.L.length-1)%this.L.length;sfx('move')}if(hit('d')){this.i=(this.i+1)%this.L.length;sfx('move')}if(back()||hit('m')){Eng.over.splice(Eng.over.indexOf(this),1);sfx('no');this.r();return}
  if(hit('a')){const x=this.L[this.i];if(x.mag&&S.mags.includes(x.k)){sfx('no');this.msg='这枚只有一个，已经归您了，朋友。';return}if(S.coins<x.c){sfx('no');this.msg='硬币不够？我理解，我肚子里全是硬币，可那都是别人的。';return}S.coins-=x.c;give(x.k);sfx('coin');this.msg=pick(['哐当！听听，多清脆的一声。','好眼光！我当年就是靠这一款出的名。','拿好，出货口有点紧，伸手的时候客气一点。'])}}
 draw(){g.fillStyle='rgba(8,4,18,.7)';g.fillRect(0,0,W,H);const f=IMG.n_vinnie;g.drawImage(f,40,150,f.width*340/f.height,340);panel(40,26,880,86);wrap(this.msg,830).forEach((l,i)=>T(l,66,64+i*30,{o:0}));panel(330,130,590,376,{line:C.gold});
  this.L.forEach((x,i)=>{const y=172+i*36,o=x.mag?MAGS[x.k]:ITEMS[x.k];if(i===this.i){g.fillStyle='#4a2f6e';g.fillRect(344,y-26,562,34)}T(o.n,364,y,{o:0,c:x.mag?C.pink:C.txt});T(x.mag&&S.mags.includes(x.k)?'售罄':x.c+'',890,y,{a:'right',o:0,c:S.coins>=x.c?C.gold:C.red})});const o=this.L[this.i];wrap((o.mag?MAGS:ITEMS)[o.k].d,540,20).forEach((l,i)=>T(l,356,454+i*25,{s:20,o:0,c:C.dim}));T(`${S.coins} 硬币`,890,494,{s:20,a:'right',o:0,c:C.gold});hint('Z 购买　X / Esc 离开',625,H-10)}
 tap(px,py){const i=Math.floor((py-146)/36);if(px>330&&i>=0&&i<this.L.length){this.i=i;press('a')}else press('b');setTimeout(()=>{release('a');release('b')},30)}}
const VLINE=['晚上好，朋友！投币，按键，弯腰，再也没有比这更痛快的事了！','就一位刚去世的客人来说，您这气色真是没得挑！来点什么？','别碰最底下那排，那排有脾气。其他的随便挑！'];
const shop=L=>new Promise(r=>Eng.over.push(new Shop(r,L)));
