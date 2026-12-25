// 建模工具：把基本形体按材质合并，全部设备都由它拼成。颜色写进顶点，换配色时重建即可。
import*as T3 from'three';import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{M}from'./mat.js';
const _c=new T3.Color(),V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);export{V};
export const PI=Math.PI,TAU=PI*2;
export const mx=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new T3.Matrix4().makeRotationFromEuler(new T3.Euler(rx,ry,rz,'YXZ'));if(s!==1){const q=Array.isArray(s)?s:[s,s,s];m.scale(V(...q))}m.setPosition(x,y,z);return m};
const cache=new Map(),memo=(k,f)=>{let g=cache.get(k);if(!g){g=f();cache.set(k,g)}return g};
// 倒角方块：24 个顶点，法线在棱上平滑过渡，边缘能接住高光
export const box=(w,h,d,r=.06)=>memo('b'+[w,h,d,r],()=>{r=Math.min(r,w/2.01,h/2.01,d/2.01);const S=[w/2,h/2,d/2],p=[],n=[],ix=[],sg=(c,a)=>c>>a&1?1:-1;
  for(let a=0;a<3;a++)for(let c=0;c<8;c++){const e=[0,1,2].map(k=>sg(c,k)*(S[k]-(k==a?0:r)));p.push(...e);n.push(...[0,1,2].map(k=>k==a?sg(c,k):0))}
  const P=i=>V(p[i*3],p[i*3+1],p[i*3+2]),T=(a,b,c)=>{const A=P(a),B=P(b),C=P(c),N=B.clone().sub(A).cross(C.clone().sub(A));N.dot(A.add(B).add(C))>0?ix.push(a,b,c):ix.push(a,c,b)};
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of[0,1]){const v=(x,y)=>a*8+(s<<a|x<<b|y<<c);T(v(0,0),v(1,0),v(1,1));T(v(0,0),v(1,1),v(0,1));for(const u of[0,1]){const q=(k,z)=>k*8+(s<<a|u<<b|z<<c);T(q(a,0),q(a,1),q(b,1));T(q(a,0),q(b,1),q(b,0))}}}
  for(let c=0;c<8;c++)T(c,8+c,16+c);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setIndex(ix);return g});
export const cyl=(a,b,h,s=16,open=false)=>memo('c'+[a,b,h,s,open],()=>new T3.CylinderGeometry(a,b,h,s,1,open));
export const sph=(r,a=16,b=12)=>memo('s'+[r,a,b],()=>new T3.SphereGeometry(r,a,b));
export const hemi=(r,a=20,b=8)=>memo('h'+[r,a,b],()=>new T3.SphereGeometry(r,a,b,0,TAU,0,PI/2));
export const tor=(R,r,a=32,b=8,arc=TAU)=>memo('t'+[R,r,a,b,arc],()=>new T3.TorusGeometry(R,r,b,a,arc));
export const lathe=(pts,s=24)=>new T3.LatheGeometry(pts.map(p=>new T3.Vector2(...p)),s);
export const tube=(pts,r,seg=24,rs=8,closed=false)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p)),closed,'centripetal'),seg,r,rs,closed);
export const ext=(pts,depth,b=.04)=>{const s=pts instanceof T3.Shape?pts:new T3.Shape(pts.map(p=>new T3.Vector2(...p)));const g=new T3.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:10});g.translate(0,0,-depth/2);return g};
export const starShape=(R,r,n=5)=>{const a=[];for(let i=0;i<n*2;i++){const q=i%2?r:R,t=i*PI/n+PI/2;a.push([Math.cos(t)*q,Math.sin(t)*q])}return a};
// 条纹锥顶：n 瓣，两色相间，边缘带一圈半圆垂檐
export function tent(R,h,n,ca,cb,o={}){const p=[],nn=[],c=[],ix=[],sub=o.sub||2,r0=o.r0||0,sag=o.sag??.12,drop=o.drop??.55,A=new T3.Color(ca),B=new T3.Color(cb),rows=5;
  for(let i=0;i<n;i++){const col=i%2?B:A,o0=p.length/3;for(let j=0;j<=rows;j++){const t=j/rows,r=r0+(R-r0)*t,y=h*(1-t)-Math.sin(t*PI)*sag*h;for(let k=0;k<=sub;k++){const a=(i+k/sub)/n*TAU,sc=1-(sub>1?Math.sin(k/sub*PI)*.012*(t):0);p.push(Math.sin(a)*r*sc,y,Math.cos(a)*r*sc);const ny=(R-r0)/Math.hypot(R,h),nr=h/Math.hypot(R,h);nn.push(Math.sin(a)*nr,ny,Math.cos(a)*nr);const sh=.9+.1*(1-Math.sin(k/sub*PI));c.push(col.r*sh,col.g*sh,col.b*sh)}}
    const w=sub+1;for(let j=0;j<rows;j++)for(let k=0;k<sub;k++){const q=o0+j*w+k;ix.push(q,q+w,q+w+1,q,q+w+1,q+1)}
    if(drop){const e=p.length/3,m=6;for(let k=0;k<=m;k++){const a=(i+k/m)/n*TAU,d=drop*(.45+.55*Math.sin(k/m*PI));for(const[y,rr]of[[0,1],[-d,1.004]]){p.push(Math.sin(a)*R*rr,y,Math.cos(a)*R*rr);nn.push(Math.sin(a),.1,Math.cos(a));const cc=i%2?A:B;c.push(cc.r,cc.g,cc.b)}}for(let k=0;k<m;k++){const q=e+k*2;ix.push(q,q+1,q+3,q,q+3,q+2)}}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nn,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
// 每个 Part 是一个可动的部件；add 收集形体，done 时按材质合并
export class Part extends T3.Group{
  constructor(parent,x=0,y=0,z=0){super();this.q={};this.kids=[];this.position.set(x,y,z);if(parent){parent.add_(this)}}
  add_(p){this.kids.push(p);super.add(p);return p}
  a(geo,col,kind='p',m){let g=geo.clone();if(!g.index){const n=g.attributes.position.count,ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i;g.setIndex(new T3.BufferAttribute(ix,1))}g.deleteAttribute('uv');if(m)g.applyMatrix4(m);if(m&&m.determinant()<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}}
    const n=g.attributes.position.count;if(!g.attributes.color||col){_c.set(col||'#fff');const c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=_c.r;c[i*3+1]=_c.g;c[i*3+2]=_c.b}g.setAttribute('color',new T3.BufferAttribute(c,3))}(this.q[kind]=this.q[kind]||[]).push(g);return this}
  // 沿线两端放一根圆杆
  rod(a,b,r,col,kind='p',s=8,r2){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();const q=new T3.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());return this.a(cyl(r2??r,r,l,s),col,kind,new T3.Matrix4().compose(A.lerp(B,.5),q,V(1,1,1)))}
  // 灯泡：ph 是流水灯相位
  bulb(x,y,z,r=.11,col='#ffe2a0',ph=0){const g=new T3.IcosahedronGeometry(r,1);const n=g.attributes.position.count;g.translate(x,y,z);g.setAttribute('aPh',new T3.BufferAttribute(new Float32Array(n).fill(ph),1));return this.a(g,col,'g')}
  ring(R,y,n,r=.11,col='#ffe2a0',chase=6){for(let i=0;i<n;i++){const a=i/n*TAU;this.bulb(Math.sin(a)*R,y,Math.cos(a)*R,r,Array.isArray(col)?col[i%col.length]:col,(i%chase)/chase)}return this}
  line(a,b,n,r=.1,col='#ffe2a0',ph=0,step=.13){for(let i=0;i<=n;i++){const t=i/n;this.bulb(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,Array.isArray(col)?col[i%col.length]:col,(ph+i*step)%1)}return this}
  done(){for(const k in this.q){for(const g of this.q[k])if(k=='g'&&!g.attributes.aPh)g.setAttribute('aPh',new T3.BufferAttribute(new Float32Array(g.attributes.position.count),1));const g=mergeGeometries(this.q[k],false);const m=new T3.Mesh(g,M[k]);m.castShadow=k!='g'&&k!='l';m.receiveShadow=true;super.add(m)}this.q={};for(const p of this.kids)p.done();return this}}
// 文字招牌（画布贴图），夜里自发光
const signs=new Map();
export function sign(txt,w,h,o={}){const k=txt+JSON.stringify([w,h,o]);let m=signs.get(k);if(!m){const H=o.px||160,W=Math.round(H*w/h),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle=o.bg||'#c8322c';g.fillRect(0,0,W,H);if(o.edge!==0){g.strokeStyle=o.edge||'#ffd35a';g.lineWidth=H*.07;g.strokeRect(H*.07,H*.07,W-H*.14,H-H*.14)}g.fillStyle=o.fg||'#fff6dd';g.textAlign='center';g.textBaseline='middle';let s=H*.62;do{g.font=s+'px "KuaiLe","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';s*=.95}while(g.measureText(txt).width>W-H*.35);g.fillText(txt,W/2,H*.53);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;m=M.sign(t);signs.set(k,m)}
  const q=new T3.Mesh(new T3.PlaneGeometry(w,h),m);return q}
export const shade=(c,k)=>'#'+_c.set(c).multiplyScalar(k).getHexString();
export const mixc=(a,b,t)=>'#'+new T3.Color(a).lerp(new T3.Color(b),t).getHexString();
