import {createRequire} from 'module';const {chromium}=createRequire('/tmp/')('playwright');import fs from 'fs';
// node play.mjs script.js [w] [h] [mobile]
const [,,sc,w=1280,h=720,mob]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:!!mob,isMobile:!!mob,deviceScaleFactor:+(process.env.DSF||1)});const p=await c.newPage();let n=0;p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|GL Driver/i.test(m.text())&&n++<12)console.log('['+m.type()+']',m.text().slice(0,700))});p.on('pageerror',e=>n++<12&&console.log('[pageerror]',(e.stack||e.message).slice(0,500)));
await p.goto('http://127.0.0.1:8123/work/out/index.html?dev&noauto'+(process.env.Q||'&q=low'));await p.waitForFunction('window.__ready',null,{timeout:90000});
const shot=(f)=>p.screenshot({path:'work/rend/'+f+'.png'});
await (new (Object.getPrototypeOf(async()=>{}).constructor)('p','shot','wait',fs.readFileSync(sc,'utf8')))(p,shot,t=>p.waitForTimeout(t*1000));await b.close();
