// 正式开局，在老树最密的地方放站台，连点直轨
export default async k=>{await k.click('text=自由建造');await k.wait(400);await k.click('.panel .btn.pri');await k.wait(3000);
const c=await k.ev(()=>{const s=G.sim;let b=null,bn=-1;for(let z=20;z<70;z++)for(let x=20;x<62;x++){let ok=1;for(let i=-2;i<=2&&ok;i++)for(let j=-3;j<=8;j++)if(!s.own(x+i,z+j)||s.kind[(z+j)*80+x+i]!==0){ok=0;break}if(!ok)continue;const n=s.scen.filter(o=>Math.abs(o.x/4-x)<4&&Math.abs(o.z/4-z)<7).length;if(n>bn){bn=n;b=[x,z,n]}}return b});console.log('位置',c);
await k.ev(c=>Object.assign(G.world.cam,{tx:c[0]*4,tz:c[1]*4,td:60,x:c[0]*4,z:c[1]*4,tyaw:0,tpitch:.8,slow:0}),c);await k.wait(1500);
await k.click('#bar [data-id=track]');await k.wait(500);await k.p.locator('.item:has-text("自己设计")').nth(0).click();const p=await k.at(c[0],c[1]);await k.p.mouse.move(...p);await k.wait(500);await k.p.mouse.click(...p);await k.wait(1200);
const st=l=>k.ev(l=>{const t=G.tools;if(!t.B)return l+' 没有进入设计 '+t.at?.err;const v=G.world.C.position.clone().set(...t.B.ds.station.p).project(G.world.C);return l+' 站台屏幕 '+[(v.x*.5+.5)*innerWidth|0,(-v.y*.5+.5)*innerHeight|0]+' 距离'+(G.world.cam.d|0)},l).then(console.log);await st('放下');await k.shot('0');
for(let i=1;i<4;i++){await k.p.locator('#coaster .pcs button',{hasText:/^\s*直轨$/}).click();await k.wait(1300);await st('直轨'+i);await k.shot(''+i)}}
