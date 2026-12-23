const fs=require('fs');const src=fs.readFileSync(__dirname+'/../js/data.js','utf8')+fs.readFileSync(__dirname+'/../js/core.js','utf8');
new Function('require','process',src+`
const N=+process.argv[2]||10,df=+process.argv[3]||0,sk=+process.argv[4]||.75;QDONE={};
function run(h,sch){newRun(h,df);let i=0,log=[];while(!G.over&&!G.won&&i<60*60*40){i++;step(1/60,bot(sk));if(G.pend.length){botPick(sch);mkDoors()}if(G.doors.length&&!G.pend.length){botDoor(sch)}if(G.r.boss&&!G.lg){G.lg=1;log.push((G.t/60).toFixed(1))}if(!G.r.boss)G.lg=0}
 const tot=Object.values(G.dmgBy).reduce((a,b)=>a+b,0),ws=(G.dmgBy[WP[G.w].n]||0)/tot;const D=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);return{ws,w:!!G.won,f:G.fl+1,r:G.rm,t:G.t/60,best:G.best,it:G.it.length,by:G.lastBy,log,D,to:i>=60*60*40}}
const mode=process.argv[5]||'hero';
const S=['tang','qian','lei','pao','ci','zhi','yin','rand'];
const rows=mode=='hero'?HERO.map((h,i)=>[h.n,()=>run(i,pick(S))]):S.map(s=>[s,()=>run(R()*5|0,s)]);
for(const[n,f]of rows){const L=[];for(let i=0;i<N;i++)L.push(f());const a=k=>(L.reduce((s,x)=>s+x[k],0)/N).toFixed(1);const by={};L.filter(x=>!x.w).forEach(x=>{const q=x.f+'-'+x.r+x.by;by[q]=(by[q]||0)+1});console.log(n,'win',L.filter(x=>x.w).length+'/'+N,'fl',a('f'),'t',a('t'),'best',a('best'),'it',a('it'),'武器占比',L.filter(x=>x.f==3).map(x=>x.ws*100|0).join(' '),L.some(x=>x.to)?'TIMEOUT':'',JSON.stringify(by).slice(0,170),L[0].D.join('/'))}
`)(require,process);
