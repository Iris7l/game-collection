// per-room walk grids joined at doorways
import {S,clamp} from './core.js';
const C=.3;const G={};let W;
function grid(id,inPit){const k=id+(inPit?'p':'');if(G[k])return G[k];W=S.W;const r=W.rooms[id],nx=Math.ceil((r.x1-r.x0)/C),nz=Math.ceil((r.z1-r.z0)/C),b=new Uint8Array(nx*nz);const p={x:0,z:0};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=r.x0+(i+.5)*C,z=r.z0+(j+.5)*C;const y=W.floor(x,z,id);let B=0;const pit=r.pit&&x>r.pit[0]&&x<r.pit[1]&&z>r.pit[2]&&z<r.pit[3];
    if(r.pit){if(inPit){const q=r.pit;B=!(x>q[0]+.3&&x<q[1]-.3&&z>q[2]+.3&&z<q[3]-.3)}else B=x>r.pit[0]-.35&&x<r.pit[1]+.35&&z>r.pit[2]-.35&&z<r.pit[3]+.35}
    if(!B&&!inPit)for(const c of r.col){if(c.door||c.y1<=y+.15||c.y0>=y+1.5)continue;const R=.27;if(c.obb){const dx=x-c.cx,dz=z-c.cz,lx=Math.abs(dx*c.c-dz*c.s)-c.hx,lz=Math.abs(dx*c.s+dz*c.c)-c.hz;if(Math.hypot(Math.max(lx,0),Math.max(lz,0))<R&&lx<R&&lz<R){B=1;break}}else{const ex=Math.max(c.x0-x,0,x-c.x1),ez=Math.max(c.z0-z,0,z-c.z1);if(ex*ex+ez*ez<R*R){B=1;break}}}
    b[j*nx+i]=B?1:0}
  return G[k]={id,nx,nz,b,x0:r.x0,z0:r.z0}}
export const resetNav=()=>{for(const k in G)delete G[k]};
const near=(g,x,z)=>{let i=clamp(Math.floor((x-g.x0)/C),0,g.nx-1),j=clamp(Math.floor((z-g.z0)/C),0,g.nz-1);if(!g.b[j*g.nx+i])return[i,j];for(let r=1;r<9;r++){let best=null,bd=1e9;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!=r)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=g.nx||v>=g.nz||g.b[v*g.nx+u])continue;const d=a*a+b*b;if(d<bd){bd=d;best=[u,v]}}if(best)return best}return[i,j]};
export function clear(id,x0,z0,x1,z1,pit){const g=grid(id,pit),d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/(C*.5));for(let k=1;k<n;k++){const t=k/n,i=Math.floor((x0+(x1-x0)*t-g.x0)/C),j=Math.floor((z0+(z1-z0)*t-g.z0)/C);if(i<0||j<0||i>=g.nx||j>=g.nz)continue;if(g.b[j*g.nx+i])return false}return true}
export function path(id,x0,z0,x1,z1,pit){const g=grid(id,pit),[si,sj]=near(g,x0,z0),[ti,tj]=near(g,x1,z1),n=g.nx*g.nz,s=sj*g.nx+si,t=tj*g.nx+ti;const D=new Float32Array(n).fill(1e9),F=new Int32Array(n).fill(-1),O=[[0,s]];D[s]=0;const h=k=>Math.hypot(k%g.nx-ti,(k/g.nx|0)-tj);
  const push=(f,k)=>{let i=O.length;O.push([f,k]);while(i){const p=(i-1)>>1;if(O[p][0]<=O[i][0])break;[O[p],O[i]]=[O[i],O[p]];i=p}},pop=()=>{const r=O[0],l=O.pop();if(O.length){O[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=O.length)break;if(a+1<O.length&&O[a+1][0]<O[a][0])a++;if(O[a][0]>=O[i][0])break;[O[a],O[i]]=[O[i],O[a]];i=a}}return r};
  let bk=s,bh=h(s);while(O.length){const[f,k]=pop();if(k==t){bk=t;break}if(f>D[k]+h(k)+.01)continue;const i=k%g.nx,j=k/g.nx|0;const hh=h(k);if(hh<bh){bh=hh;bk=k}for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=g.nx||v>=g.nz)continue;const m=v*g.nx+u;if(g.b[m]||(a&&b&&(g.b[j*g.nx+u]||g.b[v*g.nx+i])))continue;const d=D[k]+(a&&b?1.414:1);if(d<D[m]){D[m]=d;F[m]=k;push(d+h(m),m)}}}
  const P=[];for(let k=bk;k>=0;k=F[k])P.push([g.x0+(k%g.nx+.5)*C,g.z0+((k/g.nx|0)+.5)*C]);P.reverse();if(bk==t)P[P.length-1]=[x1,z1];
  const o=[];let a=[x0,z0],i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!clear(id,a[0],a[1],P[j][0],P[j][1],pit))j--;o.push(P[j]);a=P[j];i=j}if(!o.length)o.push(P[P.length-1]||[x1,z1]);return o}
// next doorway on the way from room a to room b; ok(link,nextRoom)
export function next(a,b,ok){if(a==b)return null;const Q=[a],F={[a]:null};while(Q.length){const r=Q.shift();for(const l of S.W.rooms[r].links){const o=l.a==r?l.b:l.a;if(o in F||!ok(l,o))continue;F[o]=[r,l];if(o==b){let c=o;while(F[c][0]!=a)c=F[c][0];return{room:c,link:F[c][1]}}Q.push(o)}}return null}
export function hops(a,b){if(a==b)return 0;const Q=[[a,0]],V=new Set([a]);while(Q.length){const[r,d]=Q.shift();for(const l of S.W.rooms[r].links){const o=l.a==r?l.b:l.a;if(V.has(o))continue;if(o==b)return d+1;V.add(o);Q.push([o,d+1])}}return 99}
export function randomPoint(id){const g=grid(id);for(let k=0;k<60;k++){const i=Math.random()*g.nx|0,j=Math.random()*g.nz|0;if(!g.b[j*g.nx+i])return[g.x0+(i+.5)*C,g.z0+(j+.5)*C]}return[g.x0+1,g.z0+1]}
