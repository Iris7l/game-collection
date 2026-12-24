// node tools/shoot.js outprefix '[{...}]' [w h]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../dist');const mt={html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]||'application/octet-stream','content-length':b.length});r.end(b)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+process.argv[4]||960,height:+process.argv[5]||540}});
 p.on('console',m=>{const t=m.text();if(/error|warn|fail/i.test(m.type()+t)&&!/GPU stall|swiftshader/i.test(t))console.log(t.slice(0,900))});p.on('pageerror',e=>console.log('PE',e.message,e.stack?.slice(0,400)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/view.html?shot=1`);await p.waitForFunction('window.ready',null,{timeout:120000});await p.waitForLoadState('networkidle');
 const L=JSON.parse(process.argv[3]);for(let i=0;i<L.length;i++){await p.evaluate(o=>{shot(o)},L[i]);await p.waitForLoadState('networkidle');await p.waitForTimeout(500);const t=Date.now();if(process.env.DBG&&i)console.log(await p.evaluate('dbg()'));const inf=await p.evaluate(o=>{shot(o);const r=shot(o);return[r.calls,r.triangles]},L[i]);await p.screenshot({path:`${process.argv[2]}${i}.png`});console.log(i,L[i].room,inf,Date.now()-t+'ms')}
 await b.close();srv.close()});
