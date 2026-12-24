console.log(await p.evaluate(async()=>{const o=[];M.S.day=8;M.S.h=10;M.S.coin=99999;for(const i of['wood','stone','coal','cu','fe','au','fiber','hardwood','herb','tulip','quartz','cloth'])M.give(i,600,0,1);M.npcSnap();
for(const p of ['luo','smith','post','inn','clinic','bai','qi','museum','school']){try{const w=M.doProject(p);await flush();await w;M.S.day=8;M.S.h=22;const s=M.sleep();await new Promise(r=>setTimeout(r,60));for(let i=0;i<500&&(G.sleeping||G.busy);i++){await flush(3);await nx()}
for(let i=0;i<700&&(G.busy||!M.S.npc[G.OWNER[p]].met);i++){await flush(2)}o.push(p+' proj '+M.S.proj[p]+' met '+M.S.npc[G.OWNER[p]].met+' chim '+M.chimneys()+' busy '+G.busy+' area '+G.area.id)}catch(e){o.push(p+' ERR '+e.stack.slice(0,300))}}
o.push('mail '+M.S.mail);return o.join('\n')}));
