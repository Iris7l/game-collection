// 各种窗口大小下，点两下、三下直轨后站台还在不在画面里
export default async k=>{await k.click('text=自由建造');await k.wait(400);await k.click('.panel .btn.pri');await k.wait(1500);
const Z=(process.env.SZ||'1000x450').split(',').map(s=>s.split('x').map(Number));
for(const[W,H]of Z){await k.p.setViewportSize({width:W,height:H});await k.wait(600);await k.ev(()=>{const t=G.tools;if(t.B)t.closeBuilder();G.sim.drafts=[];t.set(null);Object.assign(G.world.cam,{x:190,z:190,tx:190,tz:190,d:60,td:60,tyaw:.3,yaw:.3,pitch:.75,tpitch:.75});G.ui.closeDrawer?.()});await k.wait(300);
const r=await k.ev(async()=>{const TK=await import(location.href.replace(/[^/]*$/,'')+'src/track.js');const t=G.tools;t.set({t:'station',type:'wood',name:'木质过山车',pieces:[]});t.rot=0;const x=innerWidth*.4,y=innerHeight*.35;t.move(x,y);return[!!t.at?.ds,t.at?.err]});
if(!r[0]){console.log(W,H,'没放下',r);continue}
await k.ev(()=>{const t=G.tools,a=t.at;t.begin(a.ds,'木质过山车',-1)});await k.wait(900);
for(let i=1;i<=3;i++){const b=k.p.locator('#coaster .pcs button',{hasText:/^\s*直轨$/});try{await b.click({timeout:2500})}catch{console.log(W,H,'直轨按钮点不到');break}await k.wait(1100);
console.log(W+'x'+H,'第'+i+'下',await k.ev(()=>{const t=G.tools,C=G.world.C,v=C.position.clone(),q=p=>{v.set(...p).project(C);return[(v.x*.5+.5)*innerWidth|0,(-v.y*.5+.5)*innerHeight|0]},s=q(t.B.ds.station.p),e=document.elementFromPoint(...s),b=document.querySelector('#coaster').getBoundingClientRect();return'站台'+s+' 压在上面:'+(e?.id||e?.className||e?.tagName||'画面外')+' 距离'+(G.world.cam.d|0)+' 面板'+[b.left|0,b.top|0,b.right|0,b.bottom|0]}));if(i==2)await k.shot(W+'x'+H)}}}
