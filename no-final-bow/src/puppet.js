import*as G from'./gl.js';import META from'./atlas.json';
const pages={};export const M=META;
export const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('素材加载失败 '+u));i.src=u});
export async function page(n){if(!pages[n])pages[n]=loadImg(`a/${n}.webp`).then(i=>pages[n]=G.tex(i));return pages[n]}
export const tex=n=>pages[n]instanceof Promise?null:pages[n];
export function has(k){return META[k]&&tex(k.split('/')[0])}
/** 单张图，(x,y)=锚点(底中)，h=显示高度 */
export function spr(k,x,y,h,o={}){const m=META[k];if(!m)return;const t=tex(k.slice(0,k.indexOf('/')));if(!t)return;const s=h/m[3],w=m[2]*s*(o.sx||1),H=h*(o.sy||1),d=o.dir||1,ax=o.ax??.5,ay=o.ay??1,r=o.r||0,c=Math.cos(r),n=Math.sin(r),u0=m[0]/t.w,v0=m[1]/t.h,u1=(m[0]+m[2])/t.w,v1=(m[1]+m[3])/t.h,col=o.c??G.WHITE,e=o.e||0;
 const X0=-ax*w,X1=(1-ax)*w,Y0=-ay*H,Y1=(1-ay)*H;const f=(a,b)=>{a*=d;return[x+a*c-b*n,y+a*n+b*c]};
 if(!o.warp){const a=f(X0,Y0),b=f(X1,Y0),q=f(X1,Y1),z=f(X0,Y1);G.quad(t,...a,...b,...q,...z,u0,v0,u1,v1,col,e);return}
 const N=5,R=7;G.use(t,N*R*6);const P=[];for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/R,[dx,dy]=o.warp(u,v);P.push([...f(X0+(X1-X0)*u+dx,Y0+(Y1-Y0)*v+dy),u0+(u1-u0)*u,v0+(v1-v0)*v])}
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=P[j*(N+1)+i],b=P[j*(N+1)+i+1],q=P[(j+1)*(N+1)+i+1],z=P[(j+1)*(N+1)+i];for(const p of[a,b,q,a,q,z])G.vtx(...p,col,e)}}
const D=Math.PI/180;
/** 骨骼木偶。rig.parts:{img,p:[枢轴],par,at:[父件坐标],k,a}，坐标都是原图像素 */
export function puppet(rig,x,y,dir,pose,o={}){const K=rig.K*(o.k||1),W={},F=dir*(rig.face||1),e=o.e||0,c=o.c??G.WHITE;const rt=(pose.root||0)*D;const oy=(pose.y||0),ox=(pose.x||0);
 const solve=n=>{if(W[n])return W[n];const p=rig.parts[n];if(!p.par){return W[n]={x:ox,y:oy,r:rt+((pose[n]||0)+(p.a||0))*D,k:p.k||1}}
  const q=solve(p.par),pp=rig.parts[p.par],dx=(p.at[0]-pp.p[0])*q.k*K,dy=(p.at[1]-pp.p[1])*q.k*K,cc=Math.cos(q.r),s=Math.sin(q.r);return W[n]={x:q.x+dx*cc-dy*s,y:q.y+dx*s+dy*cc,r:q.r+((pose[n]||0)+(p.a||0))*D,k:p.k||1}};
 for(const n of rig.order){const p=rig.parts[n];if(pose.hide&&pose.hide.includes(n))continue;let im=p.img;if(pose.swap&&pose.swap[n])im=pose.swap[n];const m=META[im],t=tex(im.slice(0,im.indexOf('/')));if(!t||!m)continue;const w=solve(n),s=w.k*K,iw=m[2]/m[4]*s,ih=m[3]/m[4]*s,X0=-p.p[0]*s,Y0=-p.p[1]*s,cc=Math.cos(w.r),sn=Math.sin(w.r);
  const f=(a,b)=>[x+F*(w.x+a*cc-b*sn),y+w.y+a*sn+b*cc],u0=m[0]/t.w,v0=m[1]/t.h,u1=(m[0]+m[2])/t.w,v1=(m[1]+m[3])/t.h;
  G.quad(t,...f(X0,Y0),...f(X0+iw,Y0),...f(X0+iw,Y0+ih),...f(X0,Y0+ih),u0,v0,u1,v1,p.dark?G.rgba(.72,.72,.78,1):c,e)}
 const world=(n,a,b)=>{const w=solve(n),p=rig.parts[n],s=w.k*K,X=(a-p.p[0])*s,Y=(b-p.p[1])*s,cc=Math.cos(w.r),sn=Math.sin(w.r);return[x+F*(w.x+X*cc-Y*sn),y+w.y+X*sn+Y*cc]};return world}
export const lerpPose=(a,b,k)=>{const o={...b};for(const n in{...a,...b}){const p=a[n],q=b[n];if(typeof p==='number'||typeof q==='number')o[n]=(p||0)+((q||0)-(p||0))*k}return o};
const P=(img,p,par,at,x={})=>({img,p,par,at,...x});
export const HERO={K:.098,face:1,order:['armB','foreB','thighB','legB','thighF','legF','body','head','sword','armF','foreF'],parts:{
 body:P('core/h_body',[140,320],null,null),head:P('core/h_head',[285,640],'body',[165,45],{k:1.0}),
 thighB:P('core/h_thigh',[75,45],'body',[165,325],{dark:1,k:.9}),legB:P('core/h_leg',[133,38],'thighB',[35,200],{dark:1}),
 thighF:P('core/h_thigh',[75,45],'body',[125,330],{k:.9}),legF:P('core/h_leg',[133,38],'thighF',[35,200]),
 armF:P('core/h_arm',[125,50],'body',[70,110],{k:.8,a:-22}),foreF:P('core/h_fore',[42,35],'armF',[40,235],{k:.95,a:22}),sword:P('core/h_sword',[65,45],'foreF',[42,250],{k:1.05,a:-90}),
 armB:P('core/h_arm',[125,50],'body',[185,115],{k:.8,a:-22,dark:1}),foreB:P('core/h_fore',[42,35],'armB',[40,235],{k:.95,a:22,dark:1})}};
export const BOSS={
king:{K:.27,face:-1,order:['foreB','armB','legB','legF','torso','head','fore','arm'],parts:{torso:P('cellar/b_king_torso',[260,600],null,null),head:P('cellar/b_king_head',[160,335],'torso',[190,75]),
 legF:P('cellar/b_king_leg',[79,30],'torso',[310,590]),legB:P('cellar/b_king_leg',[79,30],'torso',[130,590],{dark:1}),
 arm:P('cellar/b_king_arm',[90,60],'torso',[330,210],{a:28}),fore:P('cellar/b_king_fore',[440,470],'arm',[235,470],{a:-28}),armB:P('cellar/b_king_arm',[90,60],'torso',[110,220],{a:45,dark:1}),foreB:P('cellar/b_king_arm',[90,60],'armB',[235,470],{a:40,k:.7,dark:1})}},
captain:{K:.34,face:-1,order:['tail','armB','foreB','legB','legF','torso','head','fore','arm'],parts:{torso:P('sea/b_cap_torso',[200,520],null,null),head:P('sea/b_cap_head',[215,330],'torso',[165,70]),tail:P('sea/b_cap_tail',[28,55],'torso',[290,220]),
 legF:P('sea/b_cap_leg',[45,45],'torso',[255,500]),legB:P('sea/b_cap_leg',[45,45],'torso',[140,500],{dark:1}),
 arm:P('sea/b_cap_arm',[70,100],'torso',[300,130],{a:30}),fore:P('sea/b_cap_fore',[369,58],'arm',[225,350],{a:-10}),armB:P('sea/b_cap_arm',[70,100],'torso',[80,140],{a:50,dark:1}),foreB:P('sea/b_cap_arm',[70,100],'armB',[225,350],{k:.75,a:60,dark:1})}},
harlequin:{K:.2,face:-1,order:['armB','foreB','thighB','shinB','thighF','shinF','torso','head','fore','arm'],parts:{torso:P('carnival/b_harl_torso',[125,600],null,null),head:P('carnival/b_harl_head',[165,320],'torso',[127,90],{k:1.15}),
 thighF:P('carnival/b_harl_thigh',[80,40],'torso',[150,590],{k:.75}),shinF:P('carnival/b_harl_shin',[165,40],'thighF',[112,690],{k:.9}),thighB:P('carnival/b_harl_thigh',[80,40],'torso',[100,590],{k:.75,dark:1}),shinB:P('carnival/b_harl_shin',[165,40],'thighB',[112,690],{k:.9,dark:1}),
 arm:P('carnival/b_harl_arm',[95,40],'torso',[190,190],{k:.75}),fore:P('carnival/b_harl_fore',[230,30],'arm',[60,470],{k:1}),armB:P('carnival/b_harl_arm',[95,40],'torso',[75,190],{k:.75,dark:1}),foreB:P('carnival/b_harl_fore',[230,30],'armB',[60,470],{dark:1})}},
prima:{K:.21,face:-1,order:['armB','foreB','thighB','shinB','thighF','shinF','torso','head','arm','fore'],parts:{torso:P('frost/b_prima_torso',[345,470],null,null),head:P('frost/b_prima_head',[145,325],'torso',[360,45],{k:.85}),
 thighF:P('frost/b_prima_thigh',[80,45],'torso',[360,470],{k:.7}),shinF:P('frost/b_prima_shin',[65,35],'thighF',[75,690],{k:.75}),thighB:P('frost/b_prima_thigh',[80,45],'torso',[330,470],{k:.7,dark:1}),shinB:P('frost/b_prima_shin',[65,35],'thighB',[75,690],{k:.75,dark:1}),
 arm:P('frost/b_prima_arm',[75,45],'torso',[395,100],{k:.95}),fore:P('frost/b_prima_fore',[100,25],'arm',[35,295],{k:.85}),armB:P('frost/b_prima_arm',[75,45],'torso',[290,110],{k:.95,dark:1}),foreB:P('frost/b_prima_fore',[100,25],'armB',[35,295],{k:.85,dark:1})}},
rigger:{K:.25,face:-1,order:['armB','bag','legB','legF','torso','head','arm'],parts:{torso:P('loft/b_rig_torso',[290,740],null,null),head:P('loft/b_rig_head',[240,260],'torso',[120,190],{k:1.05}),
 legF:P('loft/b_rig_leg',[130,50],'torso',[360,730],{k:.75}),legB:P('loft/b_rig_leg',[130,50],'torso',[210,730],{k:.75,dark:1}),arm:P('loft/b_rig_arm',[460,60],'torso',[370,230],{k:.85}),armB:P('loft/b_rig_arm',[460,60],'torso',[170,260],{k:.85,dark:1}),bag:P('loft/b_rig_bag',[130,30],'torso',[430,300],{k:.6})}},
director:{K:.42,face:-1,order:['armB','glove','torso','arm','fore','head'],parts:{torso:P('stage/b_dir_torso',[300,500],null,null),head:P('stage/b_dir_head',[150,440],'torso',[300,60]),
 arm:P('stage/b_dir_arm',[60,60],'torso',[515,170],{a:-15}),fore:P('stage/b_dir_fore',[40,540],'arm',[175,320],{a:0}),armB:P('stage/b_dir_arm',[60,60],'torso',[75,170],{a:55}),glove:P('stage/b_dir_glove',[165,60],'armB',[175,320],{a:-55})}}};

/** 静止站姿时脚底到枢轴的高度 */
export function footY(rig){if(rig.fy)return rig.fy;let best=0;for(const n in rig.parts){if(!/leg|shin/.test(n))continue;let q=n,y=0,p=rig.parts[n];const m=META[p.img];y=(m[3]/m[4]-p.p[1])*(p.k||1);while(p.par){const o=rig.parts[p.par];y+=(p.at[1]-o.p[1])*(o.k||1);p=o}best=Math.max(best,y)}return rig.fy=best*rig.K||150}
