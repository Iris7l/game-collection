const{open}=require('./shot.js');const{devices}=require('playwright');const S=require('./shot.js').OUT;(async()=>{
const{p,close}=await open();const sh=async(n,c)=>{await p.evaluate('(async()=>{'+c+';draw()})()');await p.locator('canvas').screenshot({path:S+n+'.png'})};
const W="st({party:['moxie','grace','flick','buck'],lv:6,coins:88,xp:300,items:{soda:3,hotdog:1,salts:1},mags:['flamingo','route','lobster'],eq:['route'],flags:{flick:1,ch1done:1,ch1rep:1,buck:1,w_film:1,frog1:1,g_cone:1}});WLD.enter('motel',700,420,'d');";
await sh('m0',W+"openMenu();await step(.3)");for(let i=1;i<6;i++)await sh('m'+i,"await key('d');await key('a');await step(.1)"+(i<5?"":"")+";draw();window.__=1");
await sh('m6',W+"WLD.busy=1;{const B=new Battle('b_lucky');Eng.scene=B;B.act=B.P[0];B.nerve=80;B.command(B.P[0]);await step(.1);await key('r');await key('a');await step(.2)}");
await sh('m7',W+"{const B=new Battle('b_still');Eng.scene=B;B.act=B.P[0];B.command(B.P[0]);await step(.1);await key('r');await key('r');await key('a');await step(.2)}");
await sh('m8',W+"{const B=new Battle('b_orson');Eng.scene=B;B.act=B.P[1];B.timing('buck');await step(.4)}");
await sh('m9',W+"say('grace',1,'您的脉搏……让我先核对一下。按规定，这一步应该放在最前面。');await step(3)");
// 真帧率
const fps=await p.evaluate(async()=>{Eng.over.length=0;const r={};for(const m of['motel','fair']){st({party:['moxie','grace','flick','buck'],lv:6,flags:Object.fromEntries(Object.keys(GUEST).map(k=>['g_'+k,1]))});WLD.enter(m,700,600,'d');let t=performance.now();for(let i=0;i<120;i++){tick(1/60);draw()}g.getImageData(0,0,1,1);r[m]=((performance.now()-t)/120).toFixed(1)+'ms'}return r});console.log('每帧耗时',JSON.stringify(fps));console.log(p.errs.slice(0,4).join('\n')||'无报错');await close();
for(const[n,d]of[['ph1','iPhone 13'],['ph2','iPhone 13 landscape']]){const o=await open({ctx:devices[d]});await o.p.evaluate("(async()=>{st({party:['moxie','grace']});WLD.enter('motel',700,420,'d');await step(3.2);draw()})()");await o.p.screenshot({path:S+n+'.png'});console.log(n,o.p.errs[0]||'ok');await o.close()}
})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)})
