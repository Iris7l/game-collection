import {Run,Battle,LINES} from './src/core.js';import {SYMS,CK,PATHS,PARTS,lvOf,CLASSES} from './src/data.js';
export function playRun(m,diff,seed,opt={}){const smart=opt.smart??1,want=opt.want,mid=opt.mid;const R=new Run(m,diff,seed);let rr=(()=>{let s=seed*31+7;return()=>(s=(s*16807)%2147483647)/2147483647})();const tr=[];
 const val=E=>E.lines.reduce((a,l)=>a+(l.s=='bone'?.4:l.s=='coin'?.8:1+l.g*.9+l.f*.9+(want&&l.s==want?.6:0)),0);
 const useNudge=(b)=>{if(!smart)return;let g=0;while(R.nudges>0&&g++<5){const cur=val(R.eval(R.spin));let best=.5,bc=null;for(let c=0;c<3;c++)for(const d of[1,-1]){const v=val(R.peekNudge(R.spin,c,d))-cur;if(v>best){best=v;bc=[c,d]}}if(!bc)break;R.nudge(...bc)}};
 const paths=()=>{let u;while(u=R.needPath()){const o=PATHS[u.c];u.p=(opt.path&&opt.path[u.c])||o[rr()*2|0].k}};
 let guard=0;while(guard++<60){
  if(R.stage=='prep'){let extra=0;while(R.pullsLeft>0||(smart&&R.gold>=R.price+(R.wave<3?0:R.wave<10?10:0)&&extra++<(smart?3:0))){R.pull();useNudge();R.settle();
    // 合并
    if(smart){let ch=1;while(ch){ch=0;const b=R.bench();if(b.length){const u=b[0];const s=R.field().filter(v=>v.c==u.c).sort((a,b)=>b.xp-a.xp)[0]||(R.field().length<R.cap?null:R.field().sort((a,b)=>b.xp-a.xp)[0]);if(s){R.absorb(u,s);ch=1}else{const c=R.freeCell(u.c);if(c&&R.field().length<R.cap){R.drop(u,...c);ch=1}}}
      const f=R.field();if(!ch&&f.length>=R.cap){for(const u of f){const s=f.find(v=>v!=u&&v.c==u.c&&v.xp>=u.xp);if(s){R.absorb(u,s);ch=1;break}}}}}paths()}
   for(const u of R.bench()){const c=R.freeCell(u.c);if(R.field().length<R.cap)R.drop(u,...c)}
   const b=R.startBattle();let n=0;while(!b.over&&n++<2400){b.step(.05);b.ev.length=0;if(b.ready){b.pull();useNudge(1);R.settle()}}tr.push([R.wave,b.t|0,b.win?1:0]);const r=R.endBattle();if(r.won||R.stage=='lost'){return{won:!!r.won,wave:R.wave,hearts:R.hearts,tr,R}}}
  else if(R.stage=='reward'){if(R.partOffer){const o=R.partOffer;R.takePart(opt.part&&o.includes(opt.part)?opt.part:o[rr()*o.length|0])}if(R.symOffer){const o=R.symOffer;let i=rr()*3|0;if(smart&&!mid){let bs=-1;o.forEach((x,k)=>{let v=(SYMS[x.s].cls?1+R.count(x.s)*.35:1.6)+x.g*1.5+(want==x.s?4:0)+rr()*.8;if(x.s=='hat')v+=2;if(v>bs){bs=v;i=k}})}R.takeSym(i)}}
  else if(R.stage=='shop'){if(smart&&!mid){if(opt.part){const i=R.shop.findIndex(s=>s.k==opt.part);if(i>=0)R.buy(i)}for(let i=0;i<R.shop.length;i++)if(R.gold>=R.shop[i].c+4)R.buy(i);if(R.gold>12&&R.bag.length>11){const cnt=c=>R.count(c.s);const j=R.bag.filter(x=>!x.g&&x.s!='hat'&&x.s!=want).sort((a,b)=>(a.s=='bone'?-9:0)+cnt(a)-((b.s=='bone'?-9:0)+cnt(b)))[0];if(j)R.remove(j)}if(R.gold>18){const g=R.bag.filter(x=>SYMS[x.s].cls&&!x.g).sort((a,b)=>R.count(b.s)-R.count(a.s))[0];if(g)R.gildSym(g)}}else for(let i=0;i<3;i++)R.buy(i);R.next()}
 }return{won:false,wave:R.wave,tr,R}}
export function batch(n,m,d,o){let w=0,h=Array(17).fill(0),t=0,c=0,lost=Array(17).fill(0),pl=0,ln=0;for(let i=0;i<n;i++){const r=playRun(m,d,i*13+5,o);w+=r.won;if(!r.won)h[Math.min(16,r.wave)]++;for(const x of r.tr){t+=x[1];c++;if(!x[2])lost[Math.min(16,x[0])]++}pl+=r.R.stat.pulls;ln+=r.R.stat.lines}return{win:(w/n*100|0)+'%',avgT:(t/c).toFixed(1),lost:lost.slice(1).join(' '),dead:h.slice(1).join(' '),lpp:(ln/pl).toFixed(2)}}
if(process.argv[1].endsWith('sim.mjs')){const n=+process.argv[2]||60;console.log('smart',batch(n,'old',0,{}));console.log('naive',batch(n,'old',0,{smart:0}));}
