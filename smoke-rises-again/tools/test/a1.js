console.log(await p.evaluate(async()=>{const o=[];const L=[];for(let x=-52;x<-34;x++)for(let z=-5;z<4;z++){const k=x+','+z;if(!M.S.obj[k]&&W.groundAt(x+.5,z+.5).path<60&&L.length<6)L.push([x+.5,z+.5])}
o.push('spots '+L.length);for(const[x,z]of L.slice(0,4)){await actAt(x,z,0)}o.push('tiles '+Object.keys(M.S.tiles).length+' goal '+M.S.goal);
for(const[x,z]of L.slice(0,4))await actAt(x,z,5);o.push('planted '+Object.values(M.S.tiles).filter(t=>t.c).length+' goal '+M.S.goal+' e'+M.S.e);
for(const[x,z]of L.slice(0,4))await actAt(x,z,1);o.push('wet '+Object.values(M.S.tiles).filter(t=>t.w).length+' water '+M.S.water+' goal '+M.S.goal);
const T=Object.entries(M.S.obj);for(const k of['tree','rock','weed','log','forage']){const e=T.find(q=>q[1].k===k&&W.groundAt(+q[0].split(',')[0],+q[0].split(',')[1]).path>=0);const[x,z]=e[0].split(',').map(Number);let n=0;while(M.S.obj[e[0]]===e[1]&&n<14){await actAt(x+.5,z+.5);n++}await new Promise(r=>setTimeout(r,900));step(3);o.push(k+' hits '+n+' now '+(M.S.obj[e[0]]?.k||'-'))}
o.push(JSON.stringify(M.S.inv.filter(Boolean).map(s=>s.id+s.n)));
M.S.bin.push({id:'wood',n:3,q:0});for(let d=0;d<5;d++){for(const k in M.S.tiles)M.S.tiles[k].w=1;const pr=M.sleep();for(let i=0;i<60&&(G.sleeping||G.busy);i++){await new Promise(r=>setTimeout(r,60));if(UI.onKeyAct)UI.onKeyAct();step(.1)}await flush();o.push('day '+M.S.day+' wx '+M.S.wx+' coin '+M.S.coin+' e '+M.S.e+' mail '+M.S.mail+' ready '+Object.values(M.S.tiles).filter(t=>t.ready).length)}
M.setArea(M.OUT,-44,0,0);for(const[x,z]of L.slice(0,4)){const k=Math.floor(x)+','+Math.floor(z);if(M.S.tiles[k]?.ready)await actAt(x,z)}step(2);o.push('potato '+M.has('potato'));o.push(M.save()+' '+localStorage.getItem('yanhui.v1.0').length);
await new Promise(r=>setTimeout(r,200));return o.join('\n')}));
await p.evaluate(()=>{window.__hold=0});await wait(3);await shot('a1');
