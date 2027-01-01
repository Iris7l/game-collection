import{ROOMS,BUILT,cell,setBlocks,roomAt,T}from'../src/world.js';import{mkBody,step,onSpike}from'../src/phys.js';
// 重叠、边界开口检查
let bad=0;for(let i=0;i<ROOMS.length;i++)for(let j=i+1;j<ROOMS.length;j++){const a=ROOMS[i],b=ROOMS[j];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h){console.log('OVERLAP',a.id,b.id);bad++}}
setBlocks({});for(const r of ROOMS){const c=(x,y,nx,ny)=>{const a=BUILT[r.id].g[y*r.w+x],o=cell(r.x+nx,r.y+ny);if((a!==1)!==(o!==1)){console.log('EDGE',r.id,x,y,'mine',a,'other',o,(roomAt(r.x+nx,r.y+ny)||{}).id);bad++}};for(let x=0;x<r.w;x++){c(x,0,x,-1);c(x,r.h-1,x,r.h)}for(let y=0;y<r.h;y++){c(0,y,-1,y);c(r.w-1,y,r.w,y)}}
const hooks=Object.values(BUILT).flatMap(r=>r.hooks);const flags={},A={};
const DT=1/60;const M=[];for(const d of[-1,0,1]){for(const h of[4,12,24])M.push({d,j:h});M.push({d,j:0});M.push({d,j:0,dash:1});M.push({d,j:24,dashAt:14});M.push({d,j:14,dj:16});M.push({d,j:0,dn:1});M.push({d,j:0,hook:1})}
const ENV=process.env;for(const a of(ENV.A||'').split(',').filter(Boolean))A[a]=1;for(const f of(ENV.F||'').split(',').filter(Boolean))flags[f]=1;const S0=ENV.S||'K1',SX=+(ENV.X||12),SY=+(ENV.Y||15);function explore(){const seen=new Map(),q=[];const st=BUILT[S0],b0=mkBody((st.x+SX+.5)*T,(st.y+SY)*T-1);b0.g=true;
 const key=b=>(((Math.round(b.x/24)+8000)*16384+Math.round(b.y/24)+4000)*8+(b.g?7:Math.round(b.vy/500)+3))*8+(b.g?0:b.dj*2+b.air)+(b.hook?4:0);
 const push=b=>{const k=key(b);if(!seen.has(k)){seen.set(k,1);q.push(b)}};push(b0);let n=0;const ci=new Set();
 while(q.length){const b=q.pop();n++;for(const m of M){if(m.dash&&!A.dash||m.dashAt&&!A.dash||m.dj&&!A.dj||m.hook&&!A.hook)continue;if(m.j&&!b.g&&!b.wall&&!(A.claw)&&b.coy<=0)continue;
  const c={...b,ev:[]};let ok=true;const L=m.dashAt?26:m.dj?30:12;for(let t=0;t<L;t++){const i={l:m.d<0,r:m.d>0,d:!!m.dn,jump:t<m.j||(m.dj&&t>=m.dj),jumpP:(t===0&&(m.j>0||m.dn))||(m.dj&&t===m.dj),dashP:(m.dash&&t===0)||(m.dashAt&&t===m.dashAt),hookP:m.hook&&t===0};step(c,i,A,DT,hooks);if(onSpike(c)){ok=false;break}if(t%3===2){const X=(Math.floor(c.x/T)+1000)*4096+1000;ci.add(X+Math.floor((c.y-20)/T));ci.add(X+Math.floor((c.y-60)/T))}}
  if(ok&&(!ENV.ONLY||(roomAt(Math.floor(c.x/T),Math.floor((c.y-20)/T))||{r:''}).r.match(ENV.ONLY)))push(c)}
  if(n>45000){console.log('cap');break}}
 const cells=new Set();for(const k of ci)cells.add((Math.floor(k/4096)-1000)+','+(k%4096-1000));return{cells,n}}
const GIVE={king:'rose',captain:'dash',harlequin:'claw',prima:'dj',rigger:'hook',director:'END',critic:'critic'};const got=new Set();
for(let round=0;round<9;round++){setBlocks(flags);const{cells,n}=explore();const rooms=new Set();for(const c of cells){const[x,y]=c.split(',').map(Number);const r=roomAt(x,y);if(r)rooms.add(r.id)}
 const news=[];for(const r of Object.values(BUILT))for(const o of r.ob){const id=r.id+':'+o.raw?.slice(0).join(',');if(!o.raw||got.has(id))continue;const X=r.x+o.x,Y=r.y+o.y;const near=[0,-1,1].some(dx=>[0,-1].some(dy=>cells.has((X+dx)+','+(Y+dy))));
  if(o.k==='bell'){const rr=[...Array(9)].some((_,k)=>cells.has((X-k)+','+Y)||cells.has((X+k)+','+Y));if((A.rose&&rr)||near){flags[o.a]=1;got.add(id);news.push('BELL '+o.a)}continue}
  if(o.k==='brk'){if(A.slam&&cells.has(X+','+(Y-1))){flags['b_'+r.id+o.x]=1;got.add(id);news.push('BREAK '+r.id)}continue}
  if(!['boss','slam','page','shard','thread','charm','chest','bench'].includes(o.k)||!near)continue;got.add(id);news.push(id);if(o.k==='boss')A[GIVE[o.a]]=1;if(o.k==='slam')A.slam=1}
 console.log(`#${round} states ${n} rooms ${rooms.size}:`,[...rooms].join(' '));console.log('   +',news.join(' | '));if(!news.length)break}
const miss=[];for(const r of Object.values(BUILT))for(const o of r.ob)if((!ENV.ONLY||r.r.match(ENV.ONLY))&&o.raw&&!['sign','cur','gate','petal','tortoise','mouse','spider','bear','piano'].includes(o.k)&&!got.has(r.id+':'+o.raw.join(',')))miss.push(r.id+':'+o.raw.join(','));console.log('MISSING',miss.join('  '),'bad',bad);
if(process.argv[2]){const r=BUILT[process.argv[2]];setBlocks(flags);const{cells}=explore();for(let y=0;y<r.h;y++){let s='';for(let x=0;x<r.w;x++){const c=cell(r.x+x,r.y+y);s+=cells.has((r.x+x)+','+(r.y+y))?'*':' #=^GcB'[c]}console.log(String(y).padStart(2),s)}}
