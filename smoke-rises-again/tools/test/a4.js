console.log(await p.evaluate(async()=>{const o=[];const S=M.S;S.day=6;S.h=11;S.em=S.e=120;S.inv[6]={id:'rod',n:1,q:0};S.inv[7]={id:'sword',n:1,q:0};M.applyDay();
let sp=null;for(let z=20;z<36&&!sp;z++){for(let x=W.riverX(z)+6;x>W.riverX(z);x-=.25)if(M.outWalk(x,z)&&W.waterAt(x-2,z)){sp=[x,z];break}}o.push('spot '+sp);
let ok=0;for(let i=0;i<3;i++){M.setArea(M.OUT,sp[0],sp[1],-Math.PI/2);UI.select(6);G.me.ty=G.me.yaw=-Math.PI/2;G.aim=null;G.lock=0;M.act();for(let t=0;t<900&&G.busy;t++){await new Promise(r=>setTimeout(r,16));step(.02,.02);if(!document.querySelector('#bite').hidden&&UI.onAct)UI.onAct();if(!document.querySelector('#cat').hidden&&UI.onAct)UI.onAct()}o.push('fish '+S.st.fish+' busy '+G.busy+' e '+S.e.toFixed(1))}
o.push(JSON.stringify(S.inv.filter(Boolean).map(s=>s.id+s.n)));
return o.join('\n')}));
