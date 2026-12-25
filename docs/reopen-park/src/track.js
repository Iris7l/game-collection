// 过山车轨道：拼接、自动合拢、物理模拟、评分。只做计算，不依赖画面，可在 node 里测试。
export const G=9.81, DS=1;
const D=Math.PI/180, clamp=(x,a,b)=>x<a?a:x>b?b:x;
const v=(x=0,y=0,z=0)=>[x,y,z], add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// 约定：yaw=0 朝 +z，yaw 增大向 +x 转（俯视逆时针看为左）
export const fwd=(yaw,p)=>[Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)];
const rot=(a,k,t)=>{const c=Math.cos(t),s=Math.sin(t),d=dot(a,k),x=cross(k,a);return[0,1,2].map(i=>a[i]*c+x[i]*s+k[i]*d*(1-c))};

export const TYPES={
 mine:{name:'矿山小火车',maxPitch:30,inv:false,base:[1.7,1.5,1.0],perM:62,start:7000,car:4,cars:5,carLen:2.6,lift:3.6,minR:'s',station:4,friction:.013,drag:.0011,color:{rail:'#7a4a2c',spine:'#5a3820',support:'#8a5a36',car:'#b0552b'},desc:'坡度平缓，全家都能坐。造价低，适合绕着湖或山丘走。'},
 wood:{name:'木质过山车',maxPitch:60,inv:false,base:[2.2,2.4,1.5],perM:85,start:14000,car:4,cars:6,carLen:2.7,lift:4,station:5,friction:.012,drag:.0008,color:{rail:'#e9e1cf',spine:'#a87242',support:'#c89a63',car:'#c8352c'},desc:'老派的木架和轰隆声。没有倒转，靠连续起伏带来失重。'},
 steel:{name:'钢铁过山车',maxPitch:60,inv:true,base:[2.3,2.6,1.7],perM:118,start:22000,car:4,cars:6,carLen:2.7,lift:5,station:5,friction:.0085,drag:.0005,color:{rail:'#ffd23f',spine:'#e8463a',support:'#f4f1ea',car:'#1f6fd6'},desc:'可以做立环和螺旋，速度快，造价也高。'},
 flume:{name:'激流勇进',maxPitch:30,inv:false,base:[2.4,1.7,.9],perM:70,start:12000,car:6,cars:1,carLen:3.6,lift:3,station:4,friction:.03,drag:.004,flat:3.2,color:{rail:'#8b6a45',spine:'#6d4f31',support:'#8a6a48',car:'#9c5b2e'},desc:'最后一定要有一段陡坡冲进水里。天热的时候排队的人特别多。'},
};
// 单个轨道件。kind: s 直 / l r 转弯 / u d 抬头低头一级 / loop / cork
export const PIECES={
 s:{n:'直轨'},sl:{n:'长直轨'},l:{n:'左转'},r:{n:'右转'},lw:{n:'左转（大弯）'},rw:{n:'右转（大弯）'},u:{n:'抬升'},d:{n:'下压'},v:{n:'改平'},loop:{n:'立环',inv:1},corkl:{n:'左螺旋',inv:1},corkr:{n:'右螺旋',inv:1},hump:{n:'驼峰'},
};
export function newState(st){return{p:st.p.slice(),yaw:st.yaw,pitch:0}}
export function applyPiece(s,code){ // 返回 {pts:[{p,u}],end}
  const pts=[];let p=s.p.slice(),yaw=s.yaw,pitch=s.pitch;const up0=()=>{const f=fwd(yaw,pitch),r=cross([0,1,0],fwd(yaw,0));return norm(cross(f,r))};
  const run=(L,dy,dp)=>{const n=Math.max(2,Math.round(L/DS)),h=L/n;for(let i=0;i<n;i++){const t=(i+.5)/n,f=t<.25?t/.25*1.3333:t>.75?(1-t)/.25*1.3333:1.3333;
      const e=dp?f:1;pitch+=dp*e/n/2;yaw+=dy/n/2;p=add(p,fwd(yaw,pitch),h);pitch+=dp*e/n/2;yaw+=dy/n/2;pts.push({p:p.slice(),u:up0()})}};
  const lv=Math.round(pitch/D/30);
  switch(code){
   case's':run(6,0,0);break;case'sl':run(14,0,0);break;
   case'l':run(9.5,45*D,0);break;case'r':run(9.5,-45*D,0);break;
   case'lw':run(17,45*D,0);break;case'rw':run(17,-45*D,0);break;
   case'u':run(8,0,(lv+1)*30*D-pitch);pitch=(lv+1)*30*D;break;case'd':run(8,0,(lv-1)*30*D-pitch);pitch=(lv-1)*30*D;break;
   case'v':run(Math.max(7,Math.abs(pitch)/D/30*(Math.abs(pitch)>1?9.5:7.5)),0,-pitch);pitch=0;break;
   case'hump':run(9,0,30*D);run(14,0,-60*D);run(9,0,30*D);pitch=0;break;
   case'loop':{const f0=fwd(yaw,0),r=norm(cross(f0,[0,1,0])),n=44;let a=0,q=p.slice();const R=8.2,lat=4.2;let L=0;const base=[];
      for(let i=0;i<n;i++){const t=(i+.5)/n,rad=R*(1.38-.62*Math.sin(Math.PI*t));a=2*Math.PI*t;const st=2*Math.PI/n*rad;const d=add([0,0,0],f0,Math.cos(a));d[1]=Math.sin(a);q=add(q,d,st);L+=st;const t2=(i+1)/n,sm=t2*t2*(3-2*t2);const a2=2*Math.PI*t2;const u=add([0,Math.cos(a2),0],f0,-Math.sin(a2));base.push({p:add(q,r,lat*sm),u:norm(u)})}
      pts.push(...base);p=base[n-1].p.slice();break}
   case'corkl':case'corkr':{const sg=code=='corkl'?1:-1,f0=fwd(yaw,0),r=norm(cross([0,1,0],f0)),n=30,L=30,rad=3.1,p0=p;for(let i=1;i<=n;i++){const t=i/n,sm=t*t*(3-2*t),a=2*Math.PI*sm;const c=add(add(p0,f0,L*t),[0,1,0],rad*(1-Math.cos(a)));const q=add(c,r,sg*rad*Math.sin(a));const u=add([0,Math.cos(a),0],r,-sg*Math.sin(a));pts.push({p:q,u:norm(u)})}p=pts[n-1].p.slice();break}
  }
  return{pts,end:{p,yaw,pitch}};
}
export function canPiece(s,code,ty){
  const T=TYPES[ty],lv=Math.round(s.pitch/D/30);
  if(PIECES[code].inv)return T.inv&&lv==0;
  if(code=='hump')return lv==0;
  if(code=='u')return (lv+1)*30<=T.maxPitch;if(code=='d')return (lv-1)*30>=-T.maxPitch;
  if(code=='v')return lv!=0;
  if((code=='l'||code=='r')&&Math.abs(lv)>1)return false;if((code=='lw'||code=='rw')&&Math.abs(lv)>1)return false;
  return true;
}
// —— Dubins 平面路径，用来自动合拢 ——
function dubins(x0,z0,a0,x1,z1,a1,R){ // 角度为 yaw，前进 (sin,cos)
  const out=[];const C=(x,z,a,s)=>[x+R*s*Math.cos(a),z-R*s*Math.sin(a)]; // s=+1 左(yaw增)
  const m=x=>((x%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
  for(const s0 of[1,-1])for(const s1 of[1,-1]){
    const c0=C(x0,z0,a0,s0),c1=C(x1,z1,a1,s1),dx=c1[0]-c0[0],dz=c1[1]-c0[1],d=Math.hypot(dx,dz),th=Math.atan2(dx,dz);let hd,L;
    if(s0==s1){hd=th;L=d}else{if(d<2*R)continue;const b=Math.asin(2*R/d);hd=th+s0*b;L=Math.sqrt(d*d-4*R*R)}
    if(s0==s1&&d<1e-6)hd=a0;
    const A=m(s0*(hd-a0)),B=m(s1*(a1-hd));out.push({s0,s1,A,B,L,R,tot:(A+B)*R+L});
  }
  return out.sort((a,b)=>a.tot-b.tot);
}
export function closePath(s,target,minLen=0){ // 当前端点到站台入口；俯仰先归零再合拢
  const extra=[];let st={p:s.p.slice(),yaw:s.yaw,pitch:s.pitch};
  if(Math.abs(st.pitch)>.01){const r=applyPiece(st,'v');extra.push(...r.pts);st=r.end}
  const dh=target.p[1]-st.p[1];let best=null;
  for(const R of[13,16,20,10.5])for(const o of dubins(st.p[0],st.p[2],st.yaw,target.p[0],target.p[2],target.yaw,R)){
    const need=Math.abs(dh)/Math.tan(33*D)*1.5; if(o.tot<need)continue;const c=o.tot+(R<12?30:0);if(!best||c<best.c)best={...o,c}}
  if(!best){ // 高差太大：先绕一圈
    let q=st;const pts=[...extra];for(let i=0;i<8;i++){const pr=clamp(Math.sign(dh)*22*D,-22*D,22*D);const n=16;let p=q.p.slice(),yaw=q.yaw;for(let k=0;k<n;k++){yaw+=45*D/n;p=add(p,fwd(yaw,pr),17/n);pts.push({p:p.slice(),u:[0,1,0]})}q={p,yaw,pitch:0};if(Math.abs(target.p[1]-p[1])<4)break}
    const r=closePath(q,target);return r&&[...pts,...r]}
  const n=Math.round(best.tot/DS),pts=[...extra];let x=st.p[0],z=st.p[2],a=st.yaw;const h=best.tot/n;
  for(let i=0;i<n;i++){const l=(i+.5)*h;let k=0;if(l<best.A*best.R)k=best.s0/best.R;else if(l>best.A*best.R+best.L)k=best.s1/best.R;a+=k*h/2;x+=Math.sin(a)*h;z+=Math.cos(a)*h;a+=k*h/2;
    const t=(i+1)/n,sm=t<.14?t*t/(2*.14*.86):t>.86?1-(1-t)*(1-t)/(2*.14*.86):(t-.07)/.86;pts.push({p:[x,st.p[1]+dh*sm,z],u:[0,1,0]})}
  const e=pts[pts.length-1].p,err=sub(target.p,e),N=Math.min(n,20);for(let i=0;i<N;i++){const w=(i+1)/N;pts[pts.length-N+i].p=add(pts[pts.length-N+i].p,err,w*w*(3-2*w))}
  return pts;
}
// 组装整条轨道。design={type,station:{p,yaw},pieces:[{c,f}]}, f: 'lift'|'boost'|'brake'|undefined
export function assemble(ds,close=true){
  const T=TYPES[ds.type],SL=T.station*4,f0=fwd(ds.station.yaw,0),o=ds.station.p;
  const raw=[];const n0=SL/DS;for(let i=0;i<=n0;i++)raw.push({p:add(o,f0,i*DS),u:[0,1,0],f:'station',k:-1});
  let s={p:raw[raw.length-1].p.slice(),yaw:ds.station.yaw,pitch:0};const ends=[s];
  ds.pieces.forEach((pc,k)=>{const r=applyPiece(s,pc.c);for(const q of r.pts)raw.push({p:q.p,u:q.u,f:pc.f,k,inv:!!PIECES[pc.c].inv});s=r.end;ends.push(s)});
  let closed=false;
  if(close&&ds.pieces.length>2){const c=closePath(s,{p:o,yaw:ds.station.yaw});if(c){c.pop();c.forEach((q,i)=>raw.push({p:q.p,u:q.u,f:c.length-i<16?'brake':undefined,k:-2}));closed=true}}
  // 平滑
  const N=raw.length,fix=q=>q.f=='station';let P=raw.map(q=>q.p);
  for(let it=0;it<5;it++){const Q=P.slice();for(let i=0;i<N;i++){if(fix(raw[i]))continue;const a=closed?P[(i+N-1)%N]:P[i-1],b=closed?P[(i+1)%N]:P[i+1];if(!a||!b)continue;Q[i]=[0,1,2].map(j=>(a[j]+2*P[i][j]+b[j])/4)}P=Q}
  const S=[];let acc=0;for(let i=0;i<N;i++){const a=closed?P[(i+N-1)%N]:P[Math.max(0,i-1)],b=closed?P[(i+1)%N]:P[Math.min(N-1,i+1)];const t=norm(sub(b,a));if(i)acc+=len(sub(P[i],P[i-1]));S.push({p:P[i],t,u:raw[i].u,f:raw[i].f,k:raw[i].k,inv:raw[i].inv,s:acc})}
  const total=closed?acc+len(sub(P[0],P[N-1])):acc;
  // 曲率
  for(let i=0;i<N;i++){const a=S[closed?(i+N-1)%N:Math.max(0,i-1)],b=S[closed?(i+1)%N:Math.min(N-1,i+1)];const h=len(sub(b.p,a.p))||1;S[i].c=[0,1,2].map(j=>(b.t[j]-a.t[j])/h)}
  const tr={type:ds.type,pieces:ds.pieces,S,total,closed,ends,end:s,stationLen:SL};
  tr.sim=simulate(tr,false);bank(tr);tr.sim=simulate(tr,true);return tr;
}
function bank(tr){ // 按速度和弯道自动倾斜
  const S=tr.S,N=S.length;let b=S.map((q,i)=>{if(q.f=='station'||q.inv)return 0;const vv=tr.sim.vs[i]||4,h=[q.t[2],0,-q.t[0]],lat=dot(q.c,norm(h))*vv*vv/G;return clamp(Math.atan(lat)*.92,-62*D,62*D)});
  if(tr.type=='flume')b=b.map(x=>x*.25);
  for(let it=0;it<14;it++)b=b.map((x,i)=>S[i].f=='station'?0:(b[(i+N-1)%N]+2*x+b[(i+1)%N])/4);
  S.forEach((q,i)=>{let u=q.inv?q.u:[0,1,0];let d=dot(u,q.t);u=norm(add(u,q.t,-d));q.b=b[i];if(!q.inv)u=rot(u,q.t,-b[i]);q.u=u});
  for(let it=0;it<4;it++){const U=S.map((q,i)=>{if(q.f=='station')return q.u;const a=S[(i+N-1)%N].u,c=S[(i+1)%N].u;let u=[0,1,2].map(j=>a[j]+2*q.u[j]+c[j]);u=add(u,q.t,-dot(u,q.t));return norm(u)});S.forEach((q,i)=>q.u=U[i])}
}
const lerpS=(tr,s,key)=>{const S=tr.S,N=S.length;if(tr.closed)s=((s%tr.total)+tr.total)%tr.total;else s=clamp(s,0,tr.total);let i=Math.min(N-1,Math.floor(s/tr.total*N));while(i>0&&S[i].s>s)i--;while(i<N-1&&S[i+1].s<=s)i++;const a=S[i],b=S[(i+1)%N],h=(i==N-1?tr.total:b.s)-a.s||1,t=(s-a.s)/h;return[i,(i+1)%N,clamp(t,0,1),a,b]};
export function at(tr,s){const[,,t,a,b]=lerpS(tr,s);const p=[0,1,2].map(j=>a.p[j]+(b.p[j]-a.p[j])*t),f=norm([0,1,2].map(j=>a.t[j]+(b.t[j]-a.t[j])*t)),u=norm([0,1,2].map(j=>a.u[j]+(b.u[j]-a.u[j])*t));return{p,t:f,u}}
function simulate(tr,full){
  const T=TYPES[tr.type],S=tr.S,N=S.length,TL=T.cars*T.carLen,vs=new Float32Array(N),dt=.05;
  let s=TL/2+(tr.stationLen-TL)/2,vv=.5,time=0;const s0=s,rec=[s];let stall=false,lap=false,maxV=0;
  const flag=x=>{const i=lerpS(tr,x)[0];return S[i].f};const yAt=x=>{const[,,t,a,b]=lerpS(tr,x);return a.p[1]+(b.p[1]-a.p[1])*t};
  const endS=tr.closed?tr.total+s0:tr.total-TL/2;let still=0;
  while(time<400){
    let sl=0;for(const o of[-.38,-.12,.12,.38])sl+=(yAt(s+TL*o+.6)-yAt(s+TL*o-.6))/1.2;sl/=4;
    let a=-G*sl/Math.sqrt(1+sl*sl)-T.friction*G-T.drag*vv*vv;
    const ff=flag(s+TL*.45),fm=flag(s),fb=flag(s-TL*.45);
    if(ff=='lift'||fm=='lift'||fb=='lift'){if(vv<T.lift){a=Math.max(a,Math.min(4,(T.lift-vv)*4))}else if(vv>T.lift+1&&sl>0){}}
    if(fm=='boost'||ff=='boost'){if(vv<30)a+=11}
    if(fm=='brake'&&vv>6)a-=Math.min(9,(vv-6)*3);
    if(fm=='brake'&&vv<4)a=Math.max(a,1.2);
    if(fm=='station'){if(s<tr.stationLen+2){a=Math.max(a,vv<4?1.6:0)}else if(tr.closed){const rem=endS-s;const tgt=Math.sqrt(Math.max(.2,2*2.2*Math.max(0,rem)))+.4;if(vv>tgt)a=(tgt-vv)*8;else if(vv<1.4)a=1.5}}
    if(tr.type=='flume'&&Math.abs(sl)<.06&&fm!='station'){a+=(T.flat-vv)*.9}
    vv=vv+a*dt;if(vv<.25){if(fm!='station'){still+=dt;if(still>1){stall=true;break}}vv=Math.max(vv,.15)}else still=0;
    s+=vv*dt;time+=dt;maxV=Math.max(maxV,vv);if(vs)vs[lerpS(tr,s)[0]]=vv;rec.push(s);
    if(s>=endS){lap=true;break}
  }
  const stallAt=stall?s:null;
  // 填补未访问样本
  let last=vv;for(let i=0;i<N;i++){if(vs[i])last=vs[i];else vs[i]=last}
  const r={vs,rec,dt,time,maxV,lap:lap&&tr.closed,stall,stallAt};
  if(!full)return r;
  // G 力和统计
  const gv=new Float32Array(N),gl=new Float32Array(N);let air=0,drops=0,maxDrop=0,mg=1,ng=1,lg=0,inv=0,turns=0,top=S[0].p[1],lowest=1e9,high=0,wasUp=true,prevInv=false,yawAcc=0;
  for(let i=0;i<N;i++){const q=S[i],w=vs[i],R=cross(q.t,q.u);const A=[q.c[0]*w*w,q.c[1]*w*w+G,q.c[2]*w*w];gv[i]=dot(A,q.u)/G;gl[i]=dot(A,R)/G}
  const sm=x=>{const y=Float32Array.from(x);for(let k=0;k<4;k++)for(let i=0;i<N;i++)y[i]=(y[(i+N-1)%N]+2*y[i]+y[(i+1)%N])/4;return y};const GV=sm(gv),GL=sm(gl);
  let peak=S[0].p[1];const seen=stall?lerpS(tr,s)[0]:N;
  for(let i=1;i<seen;i++){const q=S[i],y=q.p[1],h=(q.s-S[i-1].s)/Math.max(vs[i],1);if(q.f!='station'){mg=Math.max(mg,GV[i]);ng=Math.min(ng,GV[i]);lg=Math.max(lg,Math.abs(GL[i]));if(GV[i]<.35)air+=h}
    high=Math.max(high,y-S[0].p[1]);if(y>S[i-1].p[1]){if(peak-S[i-1].p[1]>4){drops++;maxDrop=Math.max(maxDrop,peak-S[i-1].p[1])}peak=y}else if(q.f=='lift')peak=y;
    const iv=q.u[1]<-.2;if(iv&&!prevInv)inv++;prevInv=iv;yawAcc+=Math.abs(q.c[0]*q.t[2]-q.c[2]*q.t[0])*(q.s-S[i-1].s)}
  if(peak-S[N-1].p[1]>4){drops++;maxDrop=Math.max(maxDrop,peak-S[N-1].p[1])}
  turns=yawAcc/(Math.PI/4);
  Object.assign(r,{gv:GV,gl:GL,air,drops,maxDrop,maxG:mg,minG:ng,latG:lg,inversions:inv,turns,height:high});return r;
}
// 评分参考 OpenRCT2 的做法：基础值 + 速度、落差、失重、倒转等加成，再按条件扣减
export function rate(tr,scen=0,near=0){
  const m=tr.sim,T=TYPES[tr.type];if(!m.lap)return{exc:0,int:0,nau:0,ok:false,notes:[m.stall?'列车爬不过去，会停在半路':'轨道没有合拢']};
  const kmh=m.maxV*3.6,L=tr.total,notes=[];let[e,i,n]=T.base;
  e+=Math.min(1.5,L/520*1.5);e+=Math.min(1.9,kmh/88*1.35);i+=kmh/88*1.75;n+=kmh/88*.7;
  e+=Math.min(1.7,m.drops*.26)+Math.min(1.1,m.maxDrop/36);i+=Math.min(1.2,m.drops*.13)+m.maxDrop/34;n+=Math.min(.9,m.drops*.12);
  e+=Math.min(1.4,m.air*.3);i+=Math.min(.6,m.air*.07);n+=Math.min(1,m.air*.1);
  e+=Math.min(1,m.turns*.045);n+=Math.min(1.6,m.turns*.06);
  {const kinds=new Set(),ks=new Map();for(const p of tr.pieces||[]){if(PIECES[p.c].inv){const c=p.c.slice(0,4);kinds.add(c);ks.set(c,(ks.get(c)||0)+1)}}e+=Math.min(1.5,kinds.size*.6+Math.max(0,m.inversions-kinds.size)*.1);if([...ks.values()].some(x=>x>3)){e*=.86;notes.push('同一种倒转重复太多，后半程缺少新鲜感')}}i+=m.inversions*.42;n+=m.inversions*.36;
  if(m.maxG>3)i+=(m.maxG-3)*.9;if(m.minG<-.4)i+=(-.4-m.minG)*1.1;if(m.latG>1)i+=(m.latG-1)*1.2;
  e+=Math.min(1.3,scen*1.3)+Math.min(.8,near*.8);
  if(L<200){e*=.72;notes.push('轨道偏短，意犹未尽')}
  if(tr.type!='mine'&&tr.type!='flume'&&m.maxDrop<10){e*=.78;notes.push('最大落差不足 10 米，不够刺激')}
  if(tr.type=='flume'){if(m.maxDrop<7){e*=.75;notes.push('缺少一段冲进水里的陡坡')}else e+=.6}
  if(m.drops<2&&tr.type!='flume'){e*=.85;notes.push('起伏太少')}
  if(m.maxG>5.2){notes.push('垂直受力过大，乘客会难受');e*=.8}if(m.latG>1.9){notes.push('横向甩动过大，请放大弯道或降低速度');e*=.8}
  if(i>10)e*=.75;else if(i>8.6)e*=.9;if(i>8.6)notes.push('强度过高，敢坐的人不多');
  if(e>6)e=6+(e-6)*.7;
  if(!notes.length)notes.push(e>7.5?'这条线路会成为招牌':e>6?'整体很出色':'运行平稳，没有明显问题');
  return{exc:Math.round(e*100)/100,int:Math.round(i*100)/100,nau:Math.round(n*100)/100,ok:true,notes};
}
// 自身碰撞：返回冲突的采样点下标
export function selfHits(tr){const S=tr.S,N=S.length,cell=new Map(),out=new Set(),C=4;S.forEach((q,i)=>{const k=Math.floor(q.p[0]/C)*4096+Math.floor(q.p[2]/C);(cell.get(k)||cell.set(k,[]).get(k)).push(i)});
  for(let i=0;i<N;i++){const q=S[i],cx=Math.floor(q.p[0]/C),cz=Math.floor(q.p[2]/C);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of cell.get((cx+a)*4096+cz+b)||[]){if(j<=i)continue;const d=Math.min(Math.abs(S[j].s-q.s),tr.total-Math.abs(S[j].s-q.s));if(d<9)continue;const o=S[j].p,h=Math.hypot(o[0]-q.p[0],o[2]-q.p[2]);if(h<2.6&&Math.abs(o[1]-q.p[1])<3){out.add(i);out.add(j)}}}return out}
export const costOf=tr=>{const T=TYPES[tr.type];let c=T.start;const S=tr.S;let hs=0;for(const q of S)hs+=Math.max(0,q.p[1]-S[0].p[1]);c+=tr.total*T.perM+hs*T.perM*.045;for(const q of S)if(q.f=='boost')c+=260;return Math.round(c/100)*100};
export const parse=str=>str.trim().split(/\s+/).flatMap(t=>{const m=t.match(/^([a-z]+?)(\^|!|=)?(?:\*(\d+))?$/);const f={'^':'lift','!':'boost','=':'brake'}[m[2]];return Array.from({length:+(m[3]||1)},()=>({c:m[1],f}))});
export const BLUEPRINTS=[
 {id:'mine1',type:'mine',name:'小山坡',s:'s u^ s^ v^ lw lw lw d s v lw lw hump'},
 {id:'mine2',type:'mine',name:'绕湖小火车',s:'s l^ u^ lw^ s^ v^ lw l s d lw v lw hump lw lw lw hump'},
 {id:'flume1',type:'flume',name:'一路漂下去',s:'s lw l lw lw rw r rw s rw r r rw s r r r u^ r^ s^ r^ v^'},
 {id:'wood1',type:'wood',name:'老木架',s:'s l u^ l^ l^ l^ l^ v^ d l rw v lw hump l lw hump l l hump hump s lw l hump s'},
 {id:'wood2',type:'wood',name:'松林长坡',s:'s lw s s s lw s u^ l^ u^ v^ d s d v lw l l u v hump hump l hump lw l l hump hump r l s u'},
 {id:'steel1',type:'steel',name:'快燕',s:'s u^ l^ l^ s^ v^ d d v l loop l l hump loop'},
 {id:'steel2',type:'steel',name:'双环',s:'s u^ l^ s^ l^ s^ l^ v^ r d d s v loop lw l u d l loop'},
 {id:'steel3',type:'steel',name:'长风',s:'s u^ s^ l^ u^ s^ v^ l^ l d d v loop r loop hump loop'},
];
