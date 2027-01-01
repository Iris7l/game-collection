// 全局坐标无缝地图。ops: c 挖空 s 填实 p 单向平台 k 尖刺 h 吊环 e 敌人 o 物件
export const T=48;
const R=(id,r,name,x,y,w,h,ops)=>({id,r,name,x,y,w,h,ops});
export const ROOMS=[
R('K1','cellar','道具地窖',-62,40,40,17,'c:1,3,38,12 c:2,0,4,3 c:39,11,1,4 s:20,13,5,2 s:30,12,3,3 o:sign,15,14,move o:tortoise,34,14'),
R('K2','cellar','道具地窖',-22,40,44,17,'c:1,2,42,13 c:0,11,1,4 c:43,11,1,4 s:8,12,4,3 c:16,15,5,1 k:16,15,5 s:26,12,6,3 p:33,9,4 e:moth,20,8 e:trunk,29,11 e:rat,39,14 o:brk,36,15,3,2 o:sign,5,14,attack o:petal,34,8'),
R('K3','cellar','旧布景井',22,34,30,30,'c:1,2,28,25 c:0,17,1,4 s:1,21,8,1 c:29,23,1,4 c:0,24,1,3 o:cur,0,24,3 c:4,0,4,2 p:11,24,4 p:11,18,4 p:17,15,5 p:10,12,4 p:3,10,5 p:10,7,4 p:4,4,4 p:4,1,4 e:moth,20,10 e:trunk,20,26 e:rat,12,26 o:sign,24,26,down o:chest,20,14,petal40'),
R('K4','cellar','王座门前',52,48,30,17,'c:1,3,28,10 c:0,9,1,4 c:29,9,1,4 o:bench,9,12 o:sign,14,12,parry e:rat,22,12'),
R('KB','cellar','遗物王座',82,46,32,19,'c:1,3,30,12 c:0,11,1,4 o:boss,22,14,king'),
R('K5','cellar','铁栅井',22,20,30,14,'c:1,2,28,10 c:4,12,4,2 p:4,12,4 s:14,2,1,6 o:gate,14,8,4,g1 o:bell,17,9,g1 c:22,0,4,2 p:18,10,3 p:22,7,4 p:22,4,4 p:22,1,4 o:sign,10,11,bell'),
R('K6','cellar','被遗忘的箱底',-22,57,44,16,'c:1,2,42,11 c:36,0,3,2 c:43,1,1,3 s:40,4,3,9 p:36,7,3 p:36,4,3 p:36,1,3 p:32,10,3 k:14,12,6 p:16,8,3 e:coat,28,12 e:coat,9,12 o:shard,4,12,sh1 o:page,17,7,pg1'),
R('F1','foyer','前厅',0,0,56,20,'c:1,2,54,16 c:0,14,1,4 c:55,14,1,4 o:cur,54,14,4 c:44,18,4,2 p:44,18,4 c:40,0,4,2 p:33,13,5 p:40,8,4 p:40,4,4 p:40,1,4 s:1,8,10,1 p:12,13,4 o:tortoise,8,17 o:bench,15,17 o:mouse,21,17 o:spider,30,17 o:bear,39,17 o:piano,5,7'),
R('S1','sea','纸海码头',-44,0,44,20,'c:1,2,42,16 c:43,14,1,4 c:0,14,1,4 c:14,18,4,2 p:14,18,4 s:28,15,4,3 p:24,13,3 p:12,12,4 e:gull,12,8 e:crab,8,17 e:crab,36,17 o:sign,39,17,bow'),
R('S2','sea','木浪之间',-92,-4,48,24,'c:1,2,46,20 c:47,18,1,4 c:0,12,1,4 s:1,16,6,6 k:18,21,14 p:9,19,3 p:16,19,3 p:21,18,3 p:26,17,3 p:31,19,3 p:36,16,4 p:41,13,4 e:gull,24,10 e:sailor,38,21 e:jelly,12,10 o:charm,42,12,moth'),
R('S3','sea','断桅',-122,-10,30,30,'c:1,2,28,26 c:29,18,1,4 s:23,22,6,6 c:0,24,1,4 p:18,25,4 p:17,19,4 p:10,16,4 p:17,13,4 p:9,10,4 p:16,7,4 e:gull,12,12 e:sailor,8,27 e:jelly,22,8 o:shard,17,6,sh2 o:brk,12,28,3,2'),
R('S4','sea','船长室外',-152,4,30,16,'c:1,3,28,11 c:0,10,1,4 c:29,10,1,4 o:bench,14,13 e:crab,23,13'),
R('SB','sea','沉没的甲板',-186,0,34,20,'c:1,3,32,15 c:33,14,1,4 o:boss,10,17,captain'),
R('S5','sea','底舱',-70,20,48,20,'c:1,2,46,16 c:40,0,4,2 p:40,15,4 p:35,12,3 p:40,9,4 p:35,6,3 p:40,4,4 p:40,1,4 s:30,2,1,12 o:cur,30,14,4 k:16,17,6 o:shard,27,17,sh3 o:thread,3,17,t1 c:10,18,4,2 p:10,18,4 c:0,8,1,4 s:1,12,5,1 p:7,15,3 e:crab,36,17 e:jelly,20,10 e:sailor,7,17'),
R('S6','sea','没有写完的海',-122,20,52,14,'c:1,2,50,10 c:12,0,3,2 p:12,9,3 p:12,6,3 p:12,4,3 p:12,1,3 c:51,8,1,4 k:20,11,24 h:24,4 h:31,4 h:38,4 p:27,8,2 p:35,8,2 e:jelly,28,6 e:crab,7,11 o:page,4,11,pg2 o:charm,48,11,anchor'),
R('C1','carnival','嘉年华入口',56,0,50,20,'c:1,2,48,16 c:0,14,1,4 c:49,14,1,4 c:14,18,6,1 k:14,18,6 s:28,14,6,4 p:24,15,3 p:37,14,4 s:30,2,1,8 s:34,2,1,7 e:jack,9,17 e:balloon,20,10 e:juggler,42,17 o:shard,32,4,sh4'),
R('C2','carnival','大帐篷',106,-6,40,26,'c:1,2,38,22 c:0,20,1,4 c:39,8,1,4 s:32,12,7,1 c:14,24,4,2 p:14,24,4 p:22,21,4 p:28,18,4 p:23,15,4 p:28,12,4 e:bear2,31,23 e:balloon,15,12 e:jack,34,11 o:bench,6,23 o:charm,3,9,joker p:8,17,3 p:2,13,3 p:2,10,3 s:12,11,1,8'),
R('C3','carnival','空中飞人',146,-6,40,18,'c:1,2,38,14 c:0,8,1,4 s:1,12,5,4 c:39,12,1,4 k:6,15,28 p:9,12,3 p:16,12,2 p:22,10,3 p:28,13,3 p:17,7,2 e:balloon,14,7 e:balloon,26,6 e:juggler,37,15 o:chest,17,6,petal80'),
R('C4','carnival','化妆间',186,-6,26,18,'c:1,3,24,13 c:0,12,1,4 c:25,12,1,4 o:bench,12,15'),
R('CB','carnival','镜子马戏场',212,-8,34,20,'c:1,3,32,15 c:0,14,1,4 o:boss,24,17,harlequin'),
R('C5','carnival','看台底下',106,20,50,18,'c:1,2,48,14 c:14,0,4,2 p:9,13,3 p:14,10,4 p:9,7,3 p:14,4,4 p:14,1,4 c:49,12,1,4 s:28,2,1,10 o:cur,28,12,4 o:slam,4,15 p:31,11,3 s:36,8,6,1 e:jack,34,15 e:juggler,42,15 e:bear2,22,15 o:thread,39,7,t2'),
R('R1','frost','冰封的升降井',156,12,24,40,'c:1,2,22,34 c:0,20,1,4 s:1,24,22,1 c:19,24,3,1 p:19,24,3 s:9,4,2,16 s:15,4,2,16 c:23,4,1,4 s:17,8,6,1 c:23,32,1,4 p:14,33,3 p:10,30,3 p:15,27,3 o:gate,22,32,4,g2 e:owl,4,8 e:globe,8,35 o:charm,5,35,crystal'),
R('R2','frost','白桦舞厅',180,12,44,20,'c:1,2,42,16 c:0,4,1,4 s:1,8,6,1 c:43,14,1,4 s:24,14,4,4 p:9,12,3 p:30,11,3 p:36,8,4 e:dancer,18,17 e:owl,14,6 e:nut,34,17 o:charm,38,7,mirror'),
R('R3','frost','八音盒塔',224,12,30,34,'c:1,2,28,28 c:0,14,1,4 s:1,18,10,1 c:0,26,1,4 c:29,26,1,4 p:14,21,4 p:19,24,4 p:12,27,4 p:14,15,4 p:19,12,4 p:13,9,4 p:20,6,4 e:globe,20,29 e:owl,18,10 e:dancer,6,17 o:shard,21,5,sh5'),
R('R4','frost','候场的长廊',254,26,22,18,'c:1,3,20,13 c:0,12,1,4 c:21,12,1,4 o:bench,10,15'),
R('RB','frost','首席的舞台',276,24,34,20,'c:1,3,32,15 c:0,14,1,4 o:boss,24,17,prima'),
R('R5','frost','冰下回廊',180,32,44,20,'c:1,2,42,14 c:43,6,1,4 s:36,10,7,1 c:0,12,1,4 k:14,15,12 p:17,12,3 p:23,12,3 p:30,13,3 s:3,7,7,1 p:11,11,3 e:nut,9,15 e:dancer,32,15 e:owl,22,6 o:bell,3,13,g2 o:page,5,6,pg3 o:thread,40,15,t3'),
R('L1','loft','吊景天桥',30,-30,26,30,'c:1,2,24,26 c:10,28,4,2 p:10,28,4 c:0,4,1,4 s:1,8,5,1 c:25,10,1,4 s:19,14,6,1 p:16,23,4 p:9,18,4 p:9,13,4 e:bat,14,10 e:spider2,20,27 e:lamp,22,13'),
R('L2','loft','配重走廊',-14,-30,44,18,'c:1,2,42,12 c:43,4,1,4 s:36,8,7,1 c:0,10,1,4 p:30,11,3 k:16,13,10 p:17,10,2 p:23,9,2 e:spider2,8,13 e:lamp,28,13 e:bat,20,5 p:20,5,2 o:shard,20,4,sh6'),
R('L3','loft','值班角',-44,-30,30,16,'c:1,3,28,11 c:0,10,1,4 c:29,10,1,4 o:bench,14,13 e:brute,22,13'),
R('LB','loft','绞盘室',-80,-32,36,18,'c:1,2,34,14 c:35,12,1,4 o:boss,10,15,rigger'),
R('L4','loft','断索',56,-30,48,22,'c:1,2,46,18 c:0,10,1,4 s:1,14,8,6 c:47,10,1,4 s:39,14,8,6 k:9,19,30 h:15,7 h:22,6 h:29,7 h:36,6 p:25,12,2 p:42,9,4 e:bat,20,9 e:bat,31,10 o:thread,25,11,t4 o:page,43,8,pg4'),
R('L5','loft','天窗',104,-30,30,22,'c:1,2,28,12 c:0,10,1,4 c:12,0,4,2 p:5,10,4 p:12,7,4 p:12,4,4 p:12,1,4 o:bench,23,13 e:brute,14,13'),
R('G1','stage','大舞台侧翼',90,-52,50,22,'c:1,2,48,18 c:26,20,4,2 p:26,20,4 c:0,14,1,4 s:1,18,8,2 c:49,14,1,4 s:41,18,8,2 p:12,15,4 p:35,15,4 h:20,9 h:33,9 p:25,8,4 e:usher,16,19 e:usher,36,19 e:choir,20,7 e:choir,38,8 e:baton,10,9 o:shard,26,7,sh7'),
R('G2','stage','幕后',56,-52,34,22,'c:1,2,32,16 c:0,14,1,4 c:33,14,1,4 o:bench,20,17 e:baton,8,9 o:tortoise,12,17'),
R('GB','stage','大舞台',14,-54,42,24,'c:1,2,40,18 c:41,16,1,4 o:boss,16,19,director'),
R('G3','stage','评论家包厢',140,-52,36,22,'c:1,2,34,16 c:0,14,1,4 o:boss,24,17,critic'),
];
export const REG={
cellar:{n:'道具地窖',mus:'m_cellar',amb:[.50,.46,.50],tint:[.62,.5,.42],g0:[.05,.12,.16],g1:[.25,.14,.02],li:[1,.72,.38],fog:[.10,.16,.18],tex:'wood',part:'dust'},
foyer:{n:'前厅',mus:'m_foyer',amb:[.60,.58,.54],tint:[.5,.56,.48],g0:[.02,.12,.10],g1:[.22,.18,.06],li:[1,.78,.45],fog:[.10,.15,.13],tex:'stone',part:'dust'},
sea:{n:'纸海',mus:'m_sea',amb:[.46,.52,.72],tint:[.42,.52,.86],g0:[.02,.08,.28],g1:[.08,.14,.25],li:[.75,.85,1],fog:[.08,.14,.28],tex:'wood',part:'stars'},
carnival:{n:'嘉年华',mus:'m_carn',amb:[.62,.46,.50],tint:[.72,.38,.42],g0:[.16,.02,.12],g1:[.28,.14,.0],li:[1,.66,.36],fog:[.24,.10,.14],tex:'wood',part:'confetti'},
frost:{n:'冬日芭蕾',mus:'m_frost',amb:[.62,.62,.84],tint:[.66,.68,1],g0:[.10,.06,.26],g1:[.10,.16,.26],li:[.72,.82,1],fog:[.36,.34,.56],tex:'stone',part:'snow'},
loft:{n:'吊景天桥',mus:'m_loft',amb:[.46,.54,.46],tint:[.48,.56,.42],g0:[.0,.12,.07],g1:[.22,.18,.04],li:[.95,.85,.5],fog:[.09,.16,.12],tex:'wood',part:'dust'},
stage:{n:'大舞台',mus:'m_stage',amb:[.60,.46,.44],tint:[.70,.36,.30],g0:[.16,.0,.04],g1:[.32,.18,.02],li:[1,.7,.35],fog:[.18,.06,.05],tex:'stone',part:'petals'}};
export function build(r){const g=new Uint8Array(r.w*r.h).fill(1);const ob=[],hooks=[],plats=[],spikes=[];
 for(const t of r.ops.split(' ')){const k=t[0],a=t.slice(2).split(',');const n=a.map(Number);
  if(k==='c'||k==='s'){for(let y=n[1];y<n[1]+n[3];y++)for(let x=n[0];x<n[0]+n[2];x++)g[y*r.w+x]=k==='s'?1:0}
  else if(k==='p'){for(let i=0;i<n[2];i++)g[n[1]*r.w+n[0]+i]=2;plats.push({x:n[0],y:n[1],w:n[2]})}
  else if(k==='k'){for(let i=0;i<n[2];i++)g[n[1]*r.w+n[0]+i]=3;spikes.push({x:n[0],y:n[1],w:n[2]})}
  else if(k==='h')hooks.push({x:(n[0]+.5)*T+r.x*T,y:(n[1]+.5)*T+r.y*T});
  else if(k==='e')ob.push({k:'enemy',t:a[0],x:n[1],y:n[2]});
  else if(k==='o'){ob.push({k:a[0],x:n[1],y:n[2],a:a[3],b:a[4],raw:a});if(a[0]==='brk')for(let j=0;j<n[4];j++)for(let i=0;i<n[3];i++)g[(n[2]+j)*r.w+n[1]+i]=0}}
 return{...r,g,ob,hooks,plats,spikes}}
export const BUILT={};for(const r of ROOMS)BUILT[r.id]=build(r);
export const roomAt=(tx,ty)=>ROOMS.find(r=>tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h);
const ALL=Object.values(BUILT);
// 整个世界压成一张数组，查询 O(1)
const OX=Math.min(...ALL.map(r=>r.x))-2,OY=Math.min(...ALL.map(r=>r.y))-2,GW=Math.max(...ALL.map(r=>r.x+r.w))+2-OX,GH=Math.max(...ALL.map(r=>r.y+r.h))+2-OY;
const BASE=new Uint8Array(GW*GH).fill(1),GR=new Uint8Array(GW*GH);
for(const r of ALL)for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)BASE[(r.y+y-OY)*GW+r.x+x-OX]=r.g[y*r.w+x];
GR.set(BASE);
export const cell=(tx,ty)=>tx<OX||ty<OY||tx>=OX+GW||ty>=OY+GH?1:GR[(ty-OY)*GW+tx-OX];
export const setCell=(tx,ty,v)=>{GR[(ty-OY)*GW+tx-OX]=v};
/** 根据存档旗标刷新门/幕帘/木板。4 铁栅 5 幕帘 6 木板 */
export function setBlocks(flags){GR.set(BASE);for(const r of ALL)for(const o of r.ob){const X=r.x+o.x,Y=r.y+o.y;
 if(o.k==='cur')for(let i=0;i<o.a;i++)setCell(X,Y+i,5);
 if(o.k==='gate'&&!flags[o.b])for(let i=0;i<o.a;i++)setCell(X,Y+i,4);
 if(o.k==='brk'&&!flags['b_'+r.id+o.x])for(let i=0;i<o.a;i++)for(let j=0;j<o.b;j++)setCell(X+i,Y+j,6)}}
