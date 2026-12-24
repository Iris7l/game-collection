// node tools/play.cjs script.js out [w h] — runs the real game under a scripted clock
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../dist'),mt={html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){console.log('404',q.url);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]||'application/octet-stream','content-length':b.length});r.end(b)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:+process.argv[4]||960,height:+process.argv[5]||540},deviceScaleFactor:+process.env.DSF||1});
 p.on('console',m=>{const t=m.text();if(process.env.V||/error|warn|LOG/i.test(m.type()+t)&&!/GPU stall|swiftshader|SpecularGloss/i.test(t))console.log(t.slice(0,1200))});p.on('pageerror',e=>console.log('PE',e.message,e.stack?.slice(0,700)));
 const Q=process.env.Q||'bot=1&shot=1&q=low';if(process.env.MAIN)await p.route('**/main.js*',r=>r.fulfill({path:process.env.MAIN,contentType:'text/javascript'}));await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?${Q}`);await p.waitForFunction('window.ready',null,{timeout:120000});
 const out=process.argv[3];let n=0;const shot=async(name)=>{await p.evaluate(()=>{S.draw=1;S.step(.001);S.step(.001);S.draw=0});await p.screenshot({path:`${out}${name??n++}.png`})};
 const run=(sec,dt=1/30)=>p.evaluate(([s,d])=>{const n=Math.round(s/d);for(let i=0;i<n;i++)S.step(d)},[sec,dt]);
 try{await require(path.resolve(process.argv[2]))({p,shot,run,ev:(f,a)=>p.evaluate(f,a),wait:t=>p.waitForTimeout(t)})}catch(e){console.log('FAIL',e.stack)}
 await b.close();srv.close()});
