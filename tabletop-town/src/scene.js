import {T,A,prop,bake,wx,wz,CX,CZ,brass} from './gfx.js';import {CARDS} from './data.js';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),R0=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export const CW=2.08,CH=2.44,CT=.12;
const st=(c,m=0,r=.7)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
// —— 每种卡上的小模型
const put=(G,n,s=1,x=0,z=0,ry=0,y=0,rx=0,rz=0)=>{const o=n.isObject3D?n:prop(n);o.scale.multiplyScalar(s);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);G.add(o);return o};
const me=(G,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;G.add(o);return o};
const cop=st(0xc8733a,.6,.4),steel=st(0xc3cad3,.85,.32),straw=st(0xe3b23c,0,.8),strawD=st(0xb98526,0,.8),leaf=st(0x3f7f3a,0,.8);
const nug=(G,x,y,z,s)=>me(G,new T.IcosahedronGeometry(s,0),cop,x,y,z,x*3,z*4,0);
const sheaf=(G,x,z,s=1)=>{for(let i=0;i<13;i++){const a=i*2.4,r=.13*Math.sqrt(i/13)*s;const t=Math.cos(a)*.35,u=Math.sin(a)*.35;me(G,new T.CylinderGeometry(.012*s,.018*s,.62*s,4),strawD,x+Math.cos(a)*r,.3*s,z+Math.sin(a)*r,u*.5,0,-t*.5);me(G,new T.CapsuleGeometry(.032*s,.12*s,2,5),straw,x+Math.cos(a)*r*1.9,.66*s,z+Math.sin(a)*r*1.9,u*.7,0,-t*.7)}me(G,new T.TorusGeometry(.1*s,.03*s,5,12),st(0x9c4a2c),x,.28*s,z,Math.PI/2)};
const SP5=[[0,0],[-.48,.22],[.48,.2],[-.26,-.42],[.28,-.42]];
const pile=(G,n,f,lay=0)=>{for(let i=0;i<Math.min(n,lay?6:5);i++)f(i)};
const N={
 tree:g=>put(g,'trees_B_medium',.98),
 bush:g=>{[[-.45,-.25],[.4,-.35],[0,.2],[.5,.32],[-.5,.38]].forEach(([x,z],i)=>{for(let k=0;k<3;k++)put(g,'waterplant_A',3.4,x,z,i+k*2.1);for(const[a,b,h]of[[.14,.1,.3],[-.15,.06,.42],[.02,-.15,.52]])put(g,'food_ingredient_tomato',.23,x+a,z+b,i,h)})},
 rock:g=>{put(g,'rock_single_C',3.6,-.25,-.2,.3);put(g,'rock_single_D',3.2,.45,.1,1);put(g,'rock_single_E',2,-.1,.42,.2);put(g,'rock_single_A',2.2,-.6,.4,2)},
 vein:g=>{put(g,'mountain_B',.86,0,-.05);for(const[x,y,z,s]of[[-.35,.75,.45,.13],[.3,.5,.62,.15],[.1,1.05,.35,.12],[-.55,.35,.55,.12],[.55,.9,.2,.13],[-.1,.3,.8,.1]])nug(g,x,y,z,s)},
 wild:g=>put(g,'building_grain',.82),
 field:g=>{put(g,'building_grain',.9);put(g,'fence_wood_straight',.001)},
 garden:g=>{put(g,'building_dirt',.92);for(let i=0;i<9;i++)put(g,'food_ingredient_carrot',.3,(i%3-1)*.46,((i/3|0)-1)*.46,i,.06)},
 lumber:g=>put(g,'building_lumbermill_green',1.06),quarry:g=>{put(g,'building_mine_yellow',.92,0,0);put(g,'resource_stone',.9,.62,.7,.4);put(g,'resource_stone',.8,.25,.82,1)},mine:g=>{put(g,'building_mine_blue',.92);for(const[x,z]of[[.62,.72],[.42,.85],[.72,.52]])nug(g,x,.1,z,.12)},
 mill:g=>put(g,'building_windmill_red',1.22),bakery:g=>{put(g,'building_home_A_blue',1.28,-.18,-.2);put(g,'food_ingredient_bun',.32,.6,.58,.3,0);put(g,'food_ingredient_bun',.32,.62,.15,1,0);put(g,'food_ingredient_bun',.3,.6,.4,2,.18);put(g,'sack',2.6,-.7,.72,.5)},
 tavern:g=>put(g,'building_tavern_red',1.15),smith:g=>put(g,'building_blacksmith_blue',1.22),market:g=>put(g,'building_market_yellow',.98),home:g=>put(g,'building_home_B_yellow',1.2),well:g=>put(g,'building_well_blue',1.5),
 depot:g=>{put(g,'pallet',3.2,0,.1);put(g,'crate_A_big',3,-.35,-.25);put(g,'crate_B_big',3,.38,-.3,.1);put(g,'crate_A_big',2.6,.05,-.3,.4,.6);put(g,'barrel',2.7,.5,.42);put(g,'crate_open',2.3,-.35,.45,.3)},
 barracks:g=>put(g,'building_archeryrange_green',.98),tower:g=>put(g,'building_tower_B_blue',.86),church:g=>put(g,'building_church_blue',1.24),castle:g=>put(g,'building_castle_red',.82),
 wood:(g,n)=>pile(g,n,i=>put(g,'resource_lumber',1.7,i<2?(i-.5)*.5:i<4?(i-2.5)*.5:0,i<2?.25:i<4?-.35:-.05,i*.12,i<4?0:.34)),
 stone:(g,n)=>pile(g,n,i=>put(g,'resource_stone',1.75,SP5[i][0]*1.05,SP5[i][1],i*.9)),
 ore:(g,n)=>pile(g,n,i=>{const[x,z]=SP5[i];put(g,'rock_single_C',1.9,x,z,i*1.3);nug(g,x+.08,.3,z+.12,.11);nug(g,x-.14,.2,z+.1,.08);nug(g,x+.02,.38,z-.08,.08)}),
 iron:(g,n)=>pile(g,n,i=>{const o=new T.CylinderGeometry(.2,.3,.2,4,1);o.rotateY(Math.PI/4);o.scale(1.5,1,.72);me(g,o,steel,i<3?(i-1)*.56:(i-3.5)*.56,.1+(i<3?0:.2),i<3?.05:0,0,0,0)}),
 wheat:(g,n)=>pile(g,n,i=>sheaf(g,SP5[i][0]*1.05,SP5[i][1],1.1)),flour:(g,n)=>pile(g,n,i=>put(g,'sack',4.6,SP5[i][0],SP5[i][1],i*.4)),
 tomato:(g,n)=>pile(g,n,i=>put(g,'food_ingredient_tomato',.56,SP5[i][0],SP5[i][1],i)),carrot:(g,n)=>pile(g,n,i=>put(g,'food_ingredient_carrot',.62,SP5[i][0]*1.05,SP5[i][1],i*.5-.6,.16,1.45)),
 bread:(g,n)=>pile(g,n,i=>put(g,'food_ingredient_bun',.72,SP5[i][0],SP5[i][1],i)),stew:(g,n)=>pile(g,n,i=>put(g,'food_stew',n>1?.62:.95,n>1?SP5[i][0]:0,n>1?SP5[i][1]:0,i)),ham:(g,n)=>pile(g,n,i=>put(g,'food_ingredient_ham_cooked',.55,SP5[i][0],SP5[i][1],i*.7,.2)),beer:(g,n)=>pile(g,n,i=>put(g,'mug_full',1.05,SP5[i][0],SP5[i][1],i*.6-.5,.21)),
 sword:(g,n)=>pile(g,Math.min(n,3),i=>put(g,'sword_1handed',.85,-.25+i*.3,.35,0,.1+i*.04,-1.4,.25)),bow:(g,n)=>pile(g,Math.min(n,3),i=>put(g,'crossbow_1handed',.95,(i-(Math.min(n,3)-1)/2)*.6,0,.3,.18)),axe:(g,n)=>pile(g,Math.min(n,3),i=>put(g,'axe_2handed',.85,-.2+i*.32,.3,0,.12+i*.05,-1.4,.3)),
 _s0:g=>put(g,'building_stage_A',1.35),_s1:g=>put(g,'building_stage_B',1.35),_s2:g=>put(g,'building_stage_C',1.3),
};
const mc={};export function mini(k,n=1){const q=CARDS[k]&&CARDS[k].t=='r'?Math.min(n,5):1,key=k+q;if(!mc[key]){const g=new T.Group();N[k](g,q);mc[key]=bake(g)}return mc[key].clone()}
// —— 卡面
const TC={n:['#7fa35a','#5d7f3f'],r:['#d9b877','#b08d4c'],b:['#7f9fbe','#577a9c'],f:['#d98a5b','#b0633a'],s:['#c9bda4','#998a6c'],w:['#b56a62','#8b4740']},tx={};
function noise(x,w,h,a,n=2600,r=R0(7)){for(let i=0;i<n;i++){x.fillStyle=r()<.5?`rgba(255,255,255,${a})`:`rgba(40,20,0,${a})`;x.fillRect(r()*w,r()*h,1+r()*2.2,1+r()*2.2)}}
export function cardTex(k,site){const key=k+(site?'*':'');if(tx[key])return tx[key];const C=CARDS[k]||{n:'混合材料',t:'s'},c=document.createElement('canvas');c.width=256;c.height=300;const x=c.getContext('2d'),ty=site?'s':C.arm?'w':C.f?'f':C.t,[a,b]=TC[ty];
 x.fillStyle='#f4e8cb';x.fillRect(0,0,256,300);x.fillStyle=a;x.beginPath();x.roundRect(13,13,230,222,20);x.fill();const g=x.createRadialGradient(128,110,20,128,120,150);g.addColorStop(0,'rgba(255,255,240,.3)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fill();x.lineWidth=5;x.strokeStyle=b;x.stroke();
 if(ty=='n'){x.strokeStyle='rgba(255,255,220,.22)';x.lineWidth=3;for(let i=0;i<26;i++){const u=30+(i*61)%196,v=34+(i*97)%184;x.beginPath();x.moveTo(u,v);x.lineTo(u-3,v-9);x.moveTo(u,v);x.lineTo(u+4,v-8);x.stroke()}}
 noise(x,256,300,.045);x.fillStyle='#38220f';const nm=C.n+(site&&k!='mix'?'工地':'');x.font=`${nm.length>4?33:39}px HY,NS,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(nm,128,268);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return tx[key]=t}
const bg=new RoundedBoxGeometry(CW,CT,CH,3,.05),pg=new T.PlaneGeometry(CW-.05,CH-.05),side=st(0xeaddbd,0,.85),mt={};
export function cardMesh(k,site){const key=k+(site?'*':'');const m=mt[key]=mt[key]||new T.MeshStandardMaterial({map:cardTex(k,site),roughness:.72});const g=new T.Group(),b=new T.Mesh(bg,side);b.position.y=CT/2;b.castShadow=b.receiveShadow=true;const p=new T.Mesh(pg,m);p.rotation.x=-Math.PI/2;p.position.y=CT+.004;p.receiveShadow=true;g.add(b,p);return g}
export const layer=()=>{const b=new T.Mesh(bg,side);b.castShadow=b.receiveShadow=true;return b};
// —— 桌子
export function table(){const G=new T.Group(),W=9*CX+.9,H=5*CZ+.9,r=R0(11);const c=document.createElement('canvas');c.width=1536;c.height=Math.round(1536*H/W);const x=c.getContext('2d'),px=1536/W;
 x.fillStyle='#5f7d49';x.fillRect(0,0,c.width,c.height);for(let i=0;i<46;i++){const g=x.createRadialGradient(0,0,0,0,0,1);const X=r()*c.width,Y=r()*c.height,q=60+r()*170;const h=x.createRadialGradient(X,Y,0,X,Y,q);h.addColorStop(0,r()<.5?'rgba(150,175,95,.2)':'rgba(40,70,40,.18)');h.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=h;x.fillRect(X-q,Y-q,q*2,q*2)}
 for(let i=0;i<30000;i++){x.strokeStyle=r()<.5?'rgba(220,235,170,.07)':'rgba(20,40,15,.09)';const X=r()*c.width,Y=r()*c.height,a=r()*6.3;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*6,Y+Math.sin(a)*6);x.stroke()}
 x.setLineDash([11,8]);x.lineWidth=3;x.strokeStyle='rgba(240,232,190,.34)';for(let i=0;i<9;i++)for(let j=0;j<5;j++){x.beginPath();x.roundRect((.45+i*CX+(CX-CW)/2)*px,(.45+j*CZ+(CZ-CH)/2)*px,CW*px,CH*px,14);x.stroke()}x.strokeStyle='rgba(232,205,130,.85)';x.lineWidth=5;x.setLineDash([16,9]);x.beginPath();x.roundRect(17,17,c.width-34,c.height-34,22);x.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const mat=new T.Mesh(new RoundedBoxGeometry(W,.14,H,2,.06),st(0x3e5630,0,.95));mat.position.y=-.09;mat.receiveShadow=mat.castShadow=true;const f=new T.Mesh(new T.PlaneGeometry(W-.06,H-.06),new T.MeshStandardMaterial({map:t,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.y=-.012;f.receiveShadow=true;G.add(mat,f);
 // 木桌面
 const d=document.createElement('canvas');d.width=d.height=1024;const y=d.getContext('2d');for(let i=0;i<6;i++){const X=i*171,b=52+r()*12;y.fillStyle=`rgb(${b*1.75|0},${b*1.02|0},${b*.6|0})`;y.fillRect(X,0,171,1024);for(let k=0;k<70;k++){y.strokeStyle=r()<.6?`rgba(35,14,4,${.05+r()*.13})`:`rgba(255,200,140,${.03+r()*.05})`;y.lineWidth=.6+r()*2;const u=X+r()*171,w=r()*8;y.beginPath();y.moveTo(u,0);for(let q=0;q<=1024;q+=64)y.lineTo(Math.min(X+169,Math.max(X+2,u+Math.sin(q*.006+k)*w)),q);y.stroke()}for(let k=0;k<2;k++){const u=X+40+r()*90,v=r()*1024;for(let q=9;q>0;q--){y.strokeStyle=`rgba(30,12,4,${.12})`;y.lineWidth=1.6;y.beginPath();y.ellipse(u,v,q*1.9,q*4.4,0,0,7);y.stroke()}}y.fillStyle='rgba(18,7,2,.85)';y.fillRect(X,0,3,1024)}
 const tt=new T.CanvasTexture(d);tt.wrapS=tt.wrapT=T.RepeatWrapping;tt.repeat.set(4,3);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=8;const tb=new T.Mesh(new T.PlaneGeometry(78,58),new T.MeshStandardMaterial({map:tt,roughness:.55}));tb.rotation.x=-Math.PI/2;tb.position.y=-.17;tb.receiveShadow=true;G.add(tb);
 // 广场托盘
 const br=brass(),pl=new T.Mesh(new RoundedBoxGeometry(W-2,.26,1.4,2,.09),st(0x7a4a2a,0,.6));pl.position.set(0,-.05,wz(4)+CZ/2+1.4);pl.receiveShadow=pl.castShadow=true;G.add(pl);
 // 桌上的摆设
 const S=new T.Group();const P=(n,s,x,z,ry=0,y=-.17,rx=0)=>put(S,n,s,x,z,ry,y,rx);P('candle_triple',2.6,-14.2,-6.4);P('candle_triple',2.3,14.4,-6.8,1);P('mug_full',3.4,14.3,-3.2,-.6,.52);P('book_single',4.4,-14.4,-2.6,.5,.45,0);P('book_single',4.2,-14.1,-2.5,1.2,.52,-Math.PI/2*0);P('coin_stack_medium',1.1,-13.6,3.2,.4);P('coin_stack_small',1.1,-14.6,4.4,1);P('food_ingredient_bun',1.5,14,1.6,.4);P('food_ingredient_cheese',1.6,15.2,3,-.5);
 G.add(bake(S));G.userData={flames:[[-13.85,2.3,-6.55],[14.55,2.0,-7.05]]};return G}
