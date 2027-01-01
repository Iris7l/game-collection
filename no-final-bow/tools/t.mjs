// node tools/t.mjs 脚本 —— 打开游戏，暴露 g(手动步进)
import{serve,browser}from'./shot.mjs';import{pathToFileURL}from'url';
const s=await serve(),b=await browser(),p=await b.newPage({viewport:{width:+process.env.VW||1280,height:+process.env.VH||720}});const err=[];p.on('console',m=>{if(m.type()==='error')err.push(m.text())});p.on('pageerror',e=>err.push('PAGEERR '+e.stack.slice(0,400)));
await p.goto(`http://localhost:${s.address().port}/index.html`);await p.waitForFunction('window.__ready',null,{timeout:60000});
await p.evaluate(()=>{window.__hold=1;const g=__g,W=g.W;window.run=(n,i={})=>{for(let k=0;k<n;k++){if(W.ui.open)break;g.step({...i},1/60)}};window.go=(id,x,y)=>{const r=g.world.BUILT[id];if(!W.S){W.ui.begin(1);g.close();W.cut=null;W.p.sit=0}W.S.bench={room:id,x,y:y+1};W.S.benches=[];g.close();W.tr=0;W.ui.spawn()};window.shot=()=>{g.render();W.ui.tick()}});
const dir=new URL('../.tmp/',import.meta.url).pathname;(await import('fs')).mkdirSync(dir,{recursive:true});
const m=await import(pathToFileURL(process.argv[2]));try{await m.default(p,async n=>{await p.screenshot({path:dir+n+'.png'})})}catch(e){console.log('FAIL',e.message.slice(0,600))}
console.log('errors:',err.slice(0,6));await b.close();s.close();process.exit(0);
