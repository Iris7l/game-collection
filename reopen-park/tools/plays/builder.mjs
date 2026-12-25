// 设计轨道时点别的按钮、关面板、过夜，站台和轨道都不能丢
const vis=k=>k.ev(()=>{const t=G.tools;let r=t.gh;while(r.parent)r=r.parent;return JSON.stringify({设计中:!!t.B,节数:t.B?.ds.pieces.length,站台可见:r==G.world.root||r.type=='Scene'?t.gh.children.length>0:false,草稿:(G.sim.drafts||[]).length,面板:!!document.querySelector('#coaster')})});
export default async k=>{await k.click('text=自由建造');await k.wait(400);await k.click('.panel .btn.pri');await k.wait(400);await k.ev(()=>{G.sim.min=13*60});await k.cam({x:200,z:200,d:110,yaw:.3,pitch:.9});
await k.click('#bar [data-id=track]');await k.wait(600);await k.click('.item >> nth=0');let p=await k.at(38,46);await k.p.mouse.move(...p);await k.wait(400);await k.p.mouse.click(...p);await k.wait(600);console.log('放下站台',await vis(k));await k.shot('放下站台');
await k.click('#coaster .pcs button >> nth=1');await k.wait(200);console.log('接一节',await vis(k));
await k.click('#bar [data-id=track]');await k.wait(500);console.log('又点轨道',await vis(k));await k.shot('又点轨道');
if(await k.p.locator('.item.draft').count()){await k.click('.item.draft');await k.wait(500);console.log('接着设计',await vis(k));await k.shot('接着设计');for(const n of[1,2]){await k.click('#coaster .pcs button >> nth='+n);await k.wait(150)}
 await k.ev(()=>G.tools.set(null));console.log('过夜清工具',await vis(k));await k.click('#coaster .top button');await k.wait(400);await k.shot('关闭');await k.click('text=先留着');await k.wait(300);console.log('留着',await vis(k));
 const n=await k.ev(async()=>{const{Sim}=await import('./src/sim.js');return Sim.load(G.sim.save()).drafts.length});console.log('读档后草稿',n)}}
