await wait(2);await shot('p0');
await p.click('#tm button');await wait(1);await shot('p1');
await p.click('.mk .big');await wait(4);await shot('p2');
await p.evaluate(()=>{UI.fast=1});for(let i=0;i<22;i++){await p.keyboard.press('KeyE');await wait(.35)}
await wait(2);await shot('p3');console.log(await p.evaluate(()=>JSON.stringify({busy:G.busy,h:M.S.h,x:G.me.x,z:G.me.z,npc:Object.keys(G.npc),objs:Object.keys(M.S.obj).length,mode:!!UI.onAct})));
