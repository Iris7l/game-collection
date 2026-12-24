import {T,G,W,HALF,N,clamp,lerp,ss,hyp,rng,noise2,fbm,patch} from './core.js';
// biomes: 0 meadow 1 pine 2 red hills 3 marsh 4 snow
export const BN=['南岸草甸','黑松林','红叶丘','芦苇泽','雪岭'];
export const LAY=['grass','forest','dirt','rock','sand','snow','mud','red'];
export const w={};
const TINT=[[.44,.50,.21],[.28,.37,.19],[.52,.37,.20],[.46,.45,.22],[.72,.77,.80]];
export function gen(seed){
 const R=rng(seed*7919+13),n1=noise2(seed+1),n2=noise2(seed+2),n3=noise2(seed+3),mx=seed%2?1:-1;w.seed=seed;w.mx=mx;
 const C=[[0,240,1.05],[-215*mx,30,1],[15*mx,30,.95],[232*mx,55,.9],[0,-205,1.15]];w.C=C;
 const H=w.H=new Float32Array(N*N),B=w.B=new Uint8Array(N*N*5),lake=[-95*mx,135];
 const poi=w.poi=[];const add=(k,x,z,r,y,o={})=>{const p={k,x,z,r,y,...o};poi.push(p);return p};
 const base=(x,z)=>{const a=Math.atan2(z,x),wx=x+fbm(n2,x*.008,z*.008,3)*70,wz=z+fbm(n2,x*.008+40,z*.008+9,3)*70;
  let ws=[],s=0;for(const c of C){const d=hyp(wx-c[0],wz-c[1])/c[2];const v=Math.exp(-d*d/5200);const q=Math.pow(v+1e-9,3);ws.push(q);s+=q}ws=ws.map(v=>v/s);
  const f1=fbm(n1,x*.011,z*.011,5),f2=fbm(n1,x*.03+7,z*.03,3),rg=1-Math.abs(fbm(n3,x*.0085,z*.0085,4))*2.3;
  const hs=[5.5+f1*9+f2*1.5,15+f1*26+f2*3,24+f1*24+Math.max(0,rg)*13+f2*3,1.25+f1*3.6+f2*1.6,30+Math.max(0,rg)*44+f1*26+f2*5];let h=0;for(let i=0;i<5;i++)h+=ws[i]*hs[i];
  const d=hyp(x,z)/372+fbm(n2,Math.cos(a)*1.6+3,Math.sin(a)*1.6,3)*.26+f2*.03,land=ss(1,.80,d);
  h=h*ss(.02,1,land)+lerp(-15,0,ss(0,.32,land));if(land<.62&&h>0)h*=ss(.2,.75,land);
  const l=hyp(x-lake[0]+f2*14,z-lake[1]+f1*18);h=lerp(-4.5,h,ss(14,44,l));return[h,ws,land]};
 const at=(x,z)=>base(x,z)[0];
 // points of interest. a slot is searched around a hint for dry and fairly even ground
 const find=(hx,hz,sp,lo,hi,rad)=>{let best=null,bs=1e9;for(let i=0;i<90;i++){const x=hx+(R()-.5)*2*sp,z=hz+(R()-.5)*2*sp;const h=at(x,z);if(h<lo||h>hi)continue;if(poi.some(p=>hyp(p.x-x,p.z-z)<p.r+rad+16))continue;let v=0;for(let k=0;k<8;k++){const a=k*.785;v+=Math.abs(at(x+Math.cos(a)*rad,z+Math.sin(a)*rad)-h)}v+=hyp(x-hx,z-hz)*.04*rad*.3;if(v<bs){bs=v;best=[x,z,h]}}return best||[hx,hz,Math.max(1.5,at(hx,hz))]};
 const put=(k,hx,hz,sp,lo,hi,r,o)=>{const[x,z,h]=find(hx,hz,sp,lo,hi,r);return add(k,x,z,r,Math.max(h,1.2),o)};
 let sx=0,sz=330;while(at(sx,sz)<1.1&&sz>200)sz-=2;w.spawn=[sx,sz];add('wreck',sx+15*mx,sz+9,0,-.2,{rot:.5*mx});
 const bc=[[25*mx,205],[-225*mx,20],[25*mx,15],[238*mx,40],[-25*mx,-175]];
 bc.forEach((c,i)=>put('beacon',c[0],c[1],26,i===3?1.2:3,90,13,{b:i}));
 let lz=-330;while(at(8*mx,lz)<4&&lz<-220)lz+=3;add('light',8*mx,lz+6,17,Math.max(6,Math.min(16,at(8*mx,lz+6))),{});
 put('camp',-40*mx,262,30,2.5,12,7,{});put('hut',-60*mx,215,40,3,14,6,{l:1});put('hut',-170*mx,85,40,3,40,6,{l:3});put('hut',170*mx,110,40,2,30,6,{l:6});
 put('ruin',90*mx,235,40,2.5,20,10,{l:2});put('ruin',-265*mx,-45,40,4,50,10,{l:4});put('ruin',-45*mx,-20,40,6,60,10,{l:5});put('ruin',105*mx,-40,40,6,60,10,{l:7});put('ruin',270*mx,85,36,1.2,20,9,{l:8});put('ruin',70*mx,-205,50,20,120,10,{l:10});put('ruin',-90*mx,-150,50,14,110,9,{l:9});
 put('stele',-10*mx,120,30,3,40,4,{});put('stele',-120*mx,-60,40,5,60,4,{});put('stele',150*mx,-15,40,3,50,4,{});
 for(const[x,z,b]of[[-150*mx,30,1],[-255*mx,70,1],[-200*mx,-80,1],[70*mx,70,2],[-20*mx,70,2],[85*mx,-90,2],[205*mx,-10,3],[215*mx,115,3],[40*mx,-150,4],[-60*mx,-230,4],[70*mx,-255,4]])put('altar',x,z,40,1.5,110,6,{b});
 let dz=290,dx=60*mx;for(let k=0;k<60;k++){if(at(dx,dz)<.2)break;dz+=2}add('dock',dx,dz+2,0,.75,{});
 // path polylines between the beacons
 const P=poi.filter(p=>p.k==='beacon'),li=poi.find(p=>p.k==='light'),seg=[];const link=(a,b)=>{let px=a.x,pz=a.z;const k=8;for(let i=1;i<=k;i++){const t=i/k,s=Math.sin(t*Math.PI)*26;const x=lerp(a.x,b.x,t)+n1(t*3+a.x,b.z*.1)*s*1.6,z=lerp(a.z,b.z,t)+n1(b.x*.1,t*3+a.z)*s*1.6;seg.push([px,pz,x,z]);px=x;pz=z}};
 link({x:sx,z:sz-6},P[0]);link(P[0],P[2]);link(P[0],P[1]);link(P[2],P[1]);link(P[2],P[3]);link(P[2],P[4]);link(P[4],li);link(P[0],P[3]);w.seg=seg;
 const pd=(x,z)=>{let m=99;for(const s of seg){const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz)),d=hyp(x-s[0]-dx*t,z-s[1]-dz*t);if(d<m)m=d}return m};
 w.path=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*2-HALF,z=j*2-HALF,k=j*N+i;let[h,ws]=base(x,z);const q=pd(x,z);if(q<9&&h>1){h=lerp(h,h*.97-.12,ss(4,1,q));w.path[k]=255*ss(3.4,1.2,q+n2(x*.2,z*.2)*1.4)}
  for(const p of poi)if(p.r){const d=hyp(x-p.x,z-p.z);if(d<p.r*2.1)h=lerp(p.y,h,ss(p.r*.85,p.r*2.1,d))}
  H[k]=h;for(let b=0;b<5;b++)B[k*5+b]=ws[b]*255}
 for(const p of poi)p.y=p.k==='wreck'||p.k==='dock'?p.y:height(p.x,p.z);
 // thermal softening of the steepest slopes
 for(let it=0;it<2;it++)for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i,a=(H[k-1]+H[k+1]+H[k-N]+H[k+N])/4;if(Math.abs(a-H[k])>1.1)H[k]=lerp(H[k],a,.5)}
 // splat weights
 const S0=w.S0=new Uint8Array(N*N*4),S1=w.S1=new Uint8Array(N*N*4),tint=w.tint=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=i*2-HALF,z=j*2-HALF,h=H[k],sl=slopeK(i,j),nn=n3(x*.05,z*.05),b=[0,1,2,3,4].map(q=>B[k*5+q]/255),l=[0,0,0,0,0,0,0,0];
  l[0]=b[0]+b[1]*.25*(nn>0?1:.3)+b[3]*.35;l[1]=b[1]*.9+b[3]*.35;l[7]=b[2];l[6]=b[3]*(.35+ss(1.3,.2,h)*2);const sn=b[4]*ss(13,24,h+nn*8)*ss(1.1,.65,sl);l[5]=b[4]*sn*1.4;l[1]+=b[4]*(1-sn)*.5;l[0]+=b[4]*(1-sn)*.2;
  if(h>62)l[5]+=ss(62,74,h)*ss(1.3,.7,sl)*2;
  const rk=ss(.62,.95,sl+nn*.12);const sd=ss(1.9,.9,h+nn*.7)*(1-b[3]*.75);let s=0;
  for(let q=0;q<8;q++)l[q]*=(1-rk)*(1-sd);l[3]=rk;l[4]=sd*(1-rk);const p=w.path[k]/255*(1-sd);for(let q=0;q<8;q++)l[q]*=1-p*.88;l[2]+=p*.88;for(const v of l)s+=v;s=255/(s||1);for(let q=0;q<4;q++){S0[k*4+q]=l[q]*s;S1[k*4+q]=l[q+4]*s}
  let r=0,g=0,u=0;for(let q=0;q<5;q++){r+=b[q]*TINT[q][0];g+=b[q]*TINT[q][1];u+=b[q]*TINT[q][2]}const v=1+n2(x*.03,z*.03)*.3+nn*.12;
  tint[k*4]=clamp(r*v)*255;tint[k*4+1]=clamp(g*v)*255;tint[k*4+2]=clamp(u*v)*255;tint[k*4+3]=255*clamp((1-p)*(1-rk*1.3)*(1-sd*1.2)*(1-l[5]*.96)*(b[1]>.5?.55:b[2]>.5?.62:1)*(.65+.6*n1(x*.045+9,z*.045)+.3)*ss(.5,1.1,h))}
 for(const p of poi)if(p.r)clearGrass(p.x,p.z,p.r*.55)}
export function clearGrass(x,z,r,v=0){const c=[];for(let j=Math.ceil((z-r+HALF)/2);j<=(z+r+HALF)/2;j++)for(let i=Math.ceil((x-r+HALF)/2);i<=(x+r+HALF)/2;i++)if(i>=0&&j>=0&&i<N&&j<N&&hyp(i*2-HALF-x,j*2-HALF-z)<=r)w.tint[(j*N+i)*4+3]=v;if(w.tT)w.tT.needsUpdate=true}
const slopeK=(i,j)=>{const H=w.H,a=Math.max(i-1,0),b=Math.min(i+1,N-1),c=Math.max(j-1,0),d=Math.min(j+1,N-1);return hyp((H[j*N+b]-H[j*N+a])/((b-a)*2),(H[d*N+i]-H[c*N+i])/((d-c)*2))};
export function height(x,z){const u=(x+HALF)/2,v=(z+HALF)/2,i=clamp(Math.floor(u),0,N-2),j=clamp(Math.floor(v),0,N-2),fx=clamp(u-i),fz=clamp(v-j),H=w.H,k=j*N+i;
 // same diagonal as the rendered triangles
 const a=H[k],b=H[k+1],c=H[k+N],d=H[k+N+1];return fx+fz<1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz)}
export const slope=(x,z)=>hyp(height(x+1,z)-height(x-1,z),height(x,z+1)-height(x,z-1))/2;
export function normalAt(x,z,o){return o.set(height(x-1,z)-height(x+1,z),2,height(x,z-1)-height(x,z+1)).normalize()}
export function biome(x,z){const i=clamp(Math.round((x+HALF)/2),0,N-1),j=clamp(Math.round((z+HALF)/2),0,N-1),k=(j*N+i)*5;let m=0,b=0;for(let q=0;q<5;q++)if(w.B[k+q]>m){m=w.B[k+q];b=q}return b}
export function surface(x,z){const i=clamp(Math.round((x+HALF)/2),0,N-1),j=clamp(Math.round((z+HALF)/2),0,N-1),k=(j*N+i)*4;let m=0,b=0;for(let q=0;q<4;q++){if(w.S0[k+q]>m){m=w.S0[k+q];b=q}if(w.S1[k+q]>m){m=w.S1[k+q];b=q+4}}return b}
// ---------- mist
const MN=128;
export function mistInit(){w.mist=new Uint8Array(MN*MN);w.mT=new T.DataTexture(w.mist,MN,MN,T.RedFormat);w.mT.minFilter=w.mT.magFilter=T.LinearFilter;G.U.uMist.value=w.mT;w.clr=[0,0,0,0,0,0];mistUpdate()}
export function mistAt(x,z){return w.mist[clamp((z+HALF)/W*MN|0,0,MN-1)*MN+clamp((x+HALF)/W*MN|0,0,MN-1)]/255}
export function mistUpdate(){ // w.clr[b] is how far beacon b's clearing has spread, 0..1 (index 5 lighthouse)
 const n=w.mn??=noise2(5),bs=w.poi.filter(p=>p.k==='beacon');for(let j=0;j<MN;j++)for(let i=0;i<MN;i++){const x=(i+.5)/MN*W-HALF,z=(j+.5)/MN*W-HALF,r=hyp(x,z);
  const ci=clamp(Math.round((x+HALF)/2),0,N-1),cj=clamp(Math.round((z+HALF)/2),0,N-1),k=(cj*N+ci)*5;let m=0;for(let b=0;b<5;b++){let d=w.B[k+b]/255;const P=bs[b];if(w.clr[b]>0)d*=ss(w.clr[b]*420-60,w.clr[b]*420+10,hyp(x-P.x,z-P.z));if(b===0)d*=ss(30,95,hyp(x-w.spawn[0],z-w.spawn[1])+n(x*.02,z*.02)*24)*.82+0;m+=d}
  if(r>330){let lit=0;for(let b=0;b<5;b++)if(w.clr[b]>.99&&hyp(x-bs[b].x,z-bs[b].z)<190)lit=1;const sea=ss(330,430,r);m=Math.max(m*(1-sea),sea*(.95-lit*.0));if(z>w.spawn[1]-20&&r<405)m=Math.min(m,ss(380,440,r))}
  m*=.8+.35*n(x*.013,z*.013);if(w.clr[5]>0)m*=1-ss(0,1,(w.clr[5]*1400-hyp(x-w.lx,z-w.lz))/200);w.mist[j*MN+i]=clamp(m)*255}
 w.mT.needsUpdate=true}
// ---------- terrain meshes
const CQ=24;
export async function buildTerrain(scene,img){
 const c=document.createElement('canvas');c.width=512;c.height=4096;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,512,4096).data;
 const tex=new T.DataArrayTexture(new Uint8Array(d.buffer),512,512,8);tex.format=T.RGBAFormat;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=8;tex.needsUpdate=true;
 const hT=new T.DataTexture(w.H,N,N,T.RedFormat,T.FloatType);hT.needsUpdate=true;G.U.uH.value=hT;w.hT=hT;const tT=w.tT=new T.DataTexture(w.tint,N,N);tT.minFilter=tT.magFilter=T.LinearFilter;tT.needsUpdate=true;G.U.uTint.value=tT;
 const mat=w.mat=patch(new T.MeshLambertMaterial(),{key:'terrain',u:{uG:{value:tex}},vp:'attribute vec4 s0,s1;varying vec4 v0,v1;varying vec3 vNw;',vb:'v0=s0;v1=s1;vNw=normal;',
 fp:`precision highp sampler2DArray;uniform sampler2DArray uG;uniform float uWet;uniform sampler2D uTint;varying vec4 v0,v1;varying vec3 vNw;
 float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`,
 fm:`{vec2 uv=vW.xz*.22;vec2 dx=dFdx(uv),dy=dFdy(uv);vec2 u2=mat2(.8,.6,-.6,.8)*vW.xz*.061;vec2 ex=dFdx(u2),ey=dFdy(u2);float nn=vn(vW.xz*.9)*.6+vn(vW.xz*3.1)*.4;
 float ww[8];ww[0]=v0.x;ww[1]=v0.y;ww[2]=v0.z;ww[3]=v0.w;ww[4]=v1.x;ww[5]=v1.y;ww[6]=v1.z;ww[7]=v1.w;float s=0.;vec3 c=vec3(0.);vec2 us=(abs(vNw.x)>abs(vNw.z)?vW.zy:vW.xy)*.16;vec2 fx=dFdx(us),fy=dFdy(us);
 for(int i=0;i<8;i++){float a=ww[i];if(a<.02)continue;a=pow(a,1.4)*(i==3?1.6:.5+nn);vec3 t;if(i==3){t=mix(textureGrad(uG,vec3(us,3.),fx,fy).rgb,textureGrad(uG,vec3(us*.27,3.),fx*.27,fy*.27).rgb,.5)*(.75+.35*vn(vec2(vW.y*.9,vW.x*.1)));}else{t=textureGrad(uG,vec3(uv,float(i)),dx,dy).rgb;t=mix(t,textureGrad(uG,vec3(u2,float(i)),ex,ey).rgb,.45);}c+=t*a;s+=a;}
 c/=s;float big=vn(vW.xz*.035)*.6+vn(vW.xz*.11)*.4;c*=.8+.38*big;
 vec4 tt=texture2D(uTint,vW.xz/914.+.5);c=mix(c,tt.rgb*tt.rgb*1.35*(.75+.5*nn),tt.a*.45*(1.-ww[3]));
 float wet=smoothstep(1.1,.15,vW.y+.25*sin(uTime*.5+vW.x*.05));c*=1.-.42*max(wet,uWet*.6);diffuseColor.rgb*=c;}`});
 const g=w.chunks=[],M=CQ+1,nc=(N-1)/CQ;const idx=[1,2,4].map(st=>{const I=[];for(let j=0;j<CQ;j+=st)for(let i=0;i<CQ;i+=st){const a=j*M+i,b=a+st,c2=a+st*M,e=c2+st;I.push(a,c2,b,b,c2,e)}
  const sk=(f)=>{for(let i=0;i<CQ;i+=st){const[a,b,o1,o2]=f(i,i+st);I.push(a,b,o1,b,o2,o1)}};const S=M*M;sk((i,k)=>[k,i,S+k,S+i]);sk((i,k)=>[CQ*M+i,CQ*M+k,S+M+i,S+M+k]);sk((i,k)=>[i*M,k*M,S+2*M+i,S+2*M+k]);sk((i,k)=>[k*M+CQ,i*M+CQ,S+3*M+k,S+3*M+i]);return new T.BufferAttribute(new Uint16Array(I),1)});
 const nv=new T.Vector3();for(let cj=0;cj<nc;cj++)for(let ci=0;ci<nc;ci++){const V=M*M+M*4,p=new Float32Array(V*3),n=new Int8Array(V*3),a=new Uint8Array(V*4),b=new Uint8Array(V*4);let mi=1e9,ma=-1e9;
  const setv=(q,i,j,dy)=>{const I=ci*CQ+i,J=cj*CQ+j,k=J*N+I;p[q*3]=I*2-HALF;p[q*3+1]=w.H[k]-dy;p[q*3+2]=J*2-HALF;const l=w.H[J*N+Math.max(I-1,0)],r=w.H[J*N+Math.min(I+1,N-1)],u=w.H[Math.max(J-1,0)*N+I],dn=w.H[Math.min(J+1,N-1)*N+I];nv.set(l-r,4,u-dn).normalize();n[q*3]=nv.x*127;n[q*3+1]=nv.y*127;n[q*3+2]=nv.z*127;for(let e=0;e<4;e++){a[q*4+e]=w.S0[k*4+e];b[q*4+e]=w.S1[k*4+e]}mi=Math.min(mi,w.H[k]);ma=Math.max(ma,w.H[k])};
  for(let j=0;j<M;j++)for(let i=0;i<M;i++)setv(j*M+i,i,j,0);for(let i=0;i<M;i++){setv(M*M+i,i,0,4);setv(M*M+M+i,i,CQ,4);setv(M*M+2*M+i,0,i,4);setv(M*M+3*M+i,CQ,i,4)}
  if(ma<-13)continue;const at={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(n,3,true),s0:new T.BufferAttribute(a,4,true),s1:new T.BufferAttribute(b,4,true)};const cx=(ci+.5)*48-HALF,cz=(cj+.5)*48-HALF,sph=new T.Sphere(new T.Vector3(cx,(mi+ma)/2,cz),hyp(34,(ma-mi)/2+4));
  const gs=idx.map(I=>{const q=new T.BufferGeometry();for(const k in at)q.setAttribute(k,at[k]);q.setIndex(I);q.boundingSphere=sph;return q});const m=new T.Mesh(gs[2],mat);m.receiveShadow=true;m.castShadow=false;m.matrixAutoUpdate=false;scene.add(m);g.push({m,gs,cx,cz,ma})}}
export function terrainLOD(cam){for(const c of w.chunks){const d=hyp(c.cx-cam.x,c.cz-cam.z);const g=c.gs[d<110?0:d<230?1:2];if(c.m.geometry!==g)c.m.geometry=g;c.m.castShadow=d<90&&c.ma>12}}
