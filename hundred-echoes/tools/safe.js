const fs=require('fs');const src=fs.readFileSync(__dirname+'/../js/data.js','utf8')+fs.readFileSync(__dirname+'/../js/core.js','utf8');
new Function(src+`
const KS=['mote','fat','ram','shd','spit','lob','moth','lamp','blink'];const res={};let spots=0;const bad={};
for(let r=0;r<RM.length;r++){const n=RM[r].p.length+(RM[r].s||[]).length;for(let q=0;q<n;q++){spots++;for(const k of KS){let hit=0,first=null;for(let rep=0;rep<2;rep++){
 newRun(0,0);const save=RM.slice();const R0=RM[r];RM.length=0;RM.push(R0,R0);G.fl=1;enter({k:'item'});RM.length=0;RM.push(...save);G.late=[];G.en=[];G.waves=1;G.wave=1;
 const S=[...G.r.pl,...G.r.sol.filter(s=>s.b)][q];const p=G.p;p.x=S.x+S.w/2;p.y=S.y-25.5;p.vx=p.vy=0;
 for(const d of[-420,420]){let x=clamp(p.x+d,100,G.r.W-100);const e=mk(k,x,EN[k].fl?300:topAt(x)-EN[k].r,0);e.born=0;e.hp=e.mx=1e9}
 for(let i=0;i<60*20;i++){const h0=G.hp;step(1/60,{x:0});G.idl=0;if(G.hp<h0){hit++;if(first==null)first=i/60}G.hp=G.s.hp;G.over=0}}
 const o=res[k]=res[k]||{n:0,safe:0,hit:0,f:0,fn:0};o.n++;o.hit+=hit/2;if(!hit){o.safe++;(bad[k]=bad[k]||[]).push(r+':'+q)}else{o.f+=first;o.fn++}}}}
console.log('台子数',spots);for(const k in res){const o=res[k];console.log(EN[k].n,'打不到的台子',o.safe+'/'+o.n,'20秒命中',(o.hit/o.n).toFixed(1),'首次',(o.f/o.fn||0).toFixed(1)+'秒',(bad[k]||[]).slice(0,12).join(' '))}
`)();
